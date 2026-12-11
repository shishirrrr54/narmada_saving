import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import {
  getSupabaseAdmin,
  VENDOR_BUCKET,
  VENDOR_TABLE,
} from "./supabase-server";
export { rateLimit } from "./rate-limit";

/**
 * Server-only vendor store.
 *
 * Primary storage is Supabase (private `vendor_submissions` table and a
 * private `vendor-documents` storage bucket). When the service-role key is not
 * configured — or Supabase rejects a write — submissions fall back to `.data/`
 * so the form still works (that folder is gitignored and never served
 * publicly).
 */

export const DATA_DIR = path.join(process.cwd(), ".data");
export const VENDOR_DIR = path.join(DATA_DIR, "vendors");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const STORE_FILE = path.join(DATA_DIR, "vendors.json");

export const VENDOR_CATEGORIES = [
  "goods",
  "furniture",
  "it",
  "construction",
  "printing",
  "transport",
  "services",
  "other",
] as const;

export type VendorCategory = (typeof VENDOR_CATEGORIES)[number];

export type VendorFile = {
  field: string;
  originalName: string;
  storedName: string;
  mimeType: string;
  size: number;
};

export type VendorSubmission = {
  reference: string;
  submittedAt: string;
  businessName: string;
  contactPerson: string;
  phone: string;
  email: string;
  panVat: string;
  address: string;
  category: VendorCategory;
  experience: string;
  files: VendorFile[];
  ip?: string;
  userAgent?: string;
  storage?: "supabase" | "local";
};

export type VendorInput = {
  businessName: string;
  contactPerson: string;
  phone: string;
  email: string;
  panVat: string;
  address: string;
  category: string;
  experience: string;
  files: VendorFile[];
};

export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/jpg"];
export const REQUIRED_FILE_FIELDS = [
  "registrationCert",
  "panCert",
  "companyProfile",
] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
const PHONE_RE = /^\+?[0-9][0-9\s-]{6,19}$/;
const PAN_RE = /^\d{9}$/;

export type ValidationError =
  | "businessName"
  | "contactPerson"
  | "phone"
  | "email"
  | "panVat"
  | "address"
  | "category"
  | "experience"
  | "files";

export function validateVendorInput(
  input: Omit<VendorInput, "files">,
): ValidationError[] {
  const errors: ValidationError[] = [];
  if (!input.businessName.trim()) errors.push("businessName");
  if (!input.contactPerson.trim()) errors.push("contactPerson");
  if (!PHONE_RE.test(input.phone.trim())) errors.push("phone");
  if (!EMAIL_RE.test(input.email.trim())) errors.push("email");
  if (!PAN_RE.test(input.panVat.replace(/[\s-]/g, ""))) errors.push("panVat");
  if (!input.address.trim()) errors.push("address");
  if (!VENDOR_CATEGORIES.includes(input.category as VendorCategory)) {
    errors.push("category");
  }
  if (!input.experience.trim()) errors.push("experience");
  return errors;
}

export function isAcceptedFile(file: { type: string; size: number }) {
  return ACCEPTED_TYPES.includes(file.type) && file.size <= MAX_FILE_BYTES;
}

function makeReference() {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate(),
  ).padStart(2, "0")}`;
  return `VEN-${stamp}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

function safeExtension(name: string, mimeType: string) {
  const fromName = path.extname(name).toLowerCase();
  if (fromName === ".pdf" || fromName === ".jpg" || fromName === ".jpeg") {
    return fromName;
  }
  return mimeType === "application/pdf" ? ".pdf" : ".jpg";
}

export async function ensureDataDirs() {
  await fs.mkdir(VENDOR_DIR, { recursive: true });
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}

/* -------------------------------------------------------------------------- */
/* Local JSON fallback                                                        */
/* -------------------------------------------------------------------------- */

async function readLocalVendors(): Promise<VendorSubmission[]> {
  try {
    const raw = await fs.readFile(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw) as { submissions?: VendorSubmission[] };
    return Array.isArray(parsed.submissions) ? parsed.submissions : [];
  } catch {
    return [];
  }
}

async function writeLocalVendors(submissions: VendorSubmission[]) {
  await ensureDataDirs();
  await fs.writeFile(
    STORE_FILE,
    JSON.stringify({ submissions }, null, 2),
    "utf8",
  );
}

async function saveLocal(
  submission: VendorSubmission,
  files: { field: string; buffer: Buffer; storedName: string }[],
) {
  await ensureDataDirs();
  const folder = path.join(UPLOAD_DIR, submission.reference);
  await fs.mkdir(folder, { recursive: true });
  for (const file of files) {
    await fs.writeFile(path.join(folder, file.storedName), file.buffer);
  }
  const existing = await readLocalVendors();
  existing.unshift({ ...submission, storage: "local" });
  await writeLocalVendors(existing);
  return { ...submission, storage: "local" as const };
}

/* -------------------------------------------------------------------------- */
/* Supabase                                                                   */
/* -------------------------------------------------------------------------- */

type VendorRow = {
  reference: string;
  submitted_at: string;
  business_name: string;
  contact_person: string;
  phone: string;
  email: string;
  pan_vat: string;
  address: string;
  category: VendorCategory;
  experience: string;
  files: VendorFile[] | null;
  ip: string | null;
  user_agent: string | null;
};

function rowToSubmission(row: VendorRow): VendorSubmission {
  return {
    reference: row.reference,
    submittedAt: row.submitted_at,
    businessName: row.business_name,
    contactPerson: row.contact_person,
    phone: row.phone,
    email: row.email,
    panVat: row.pan_vat,
    address: row.address,
    category: row.category,
    experience: row.experience,
    files: Array.isArray(row.files) ? row.files : [],
    ip: row.ip ?? undefined,
    userAgent: row.user_agent ?? undefined,
    storage: "supabase",
  };
}

async function saveToSupabase(
  submission: VendorSubmission,
  files: {
    field: string;
    originalName: string;
    storedName: string;
    mimeType: string;
    buffer: Buffer;
  }[],
) {
  const client = getSupabaseAdmin();
  if (!client) return null;

  for (const file of files) {
    const { error } = await client.storage
      .from(VENDOR_BUCKET)
      .upload(
        `${submission.reference}/${file.storedName}`,
        file.buffer,
        { contentType: file.mimeType, upsert: false },
      );
    if (error) throw new Error(`Supabase upload failed: ${error.message}`);
  }

  const { error } = await client.from(VENDOR_TABLE).insert({
    reference: submission.reference,
    submitted_at: submission.submittedAt,
    business_name: submission.businessName,
    contact_person: submission.contactPerson,
    phone: submission.phone,
    email: submission.email,
    pan_vat: submission.panVat,
    address: submission.address,
    category: submission.category,
    experience: submission.experience,
    files: submission.files,
    ip: submission.ip ?? null,
    user_agent: submission.userAgent ?? null,
  });
  if (error) throw new Error(`Supabase insert failed: ${error.message}`);

  return { ...submission, storage: "supabase" as const };
}

/* -------------------------------------------------------------------------- */
/* Public API                                                                 */
/* -------------------------------------------------------------------------- */

export async function readVendors(): Promise<VendorSubmission[]> {
  const client = getSupabaseAdmin();
  if (client) {
    const { data, error } = await client
      .from(VENDOR_TABLE)
      .select("*")
      .order("submitted_at", { ascending: false });
    if (!error && Array.isArray(data)) {
      return (data as VendorRow[]).map(rowToSubmission);
    }
    if (error) {
      console.warn(`[vendors] Supabase read failed: ${error.message}`);
    }
  }
  return readLocalVendors();
}

export async function saveVendorSubmission(input: {
  fields: Omit<VendorInput, "files">;
  files: { field: string; file: File }[];
  ip?: string;
  userAgent?: string;
}): Promise<VendorSubmission> {
  const ref = makeReference();
  const prepared = await Promise.all(
    input.files.map(async ({ field, file }) => {
      const ext = safeExtension(file.name, file.type);
      return {
        field,
        originalName: file.name,
        storedName: `${field}${ext}`,
        mimeType:
          file.type ||
          (ext === ".pdf" ? "application/pdf" : "image/jpeg"),
        size: file.size,
        buffer: Buffer.from(await file.arrayBuffer()),
      };
    }),
  );

  const submission: VendorSubmission = {
    reference: ref,
    submittedAt: new Date().toISOString(),
    businessName: input.fields.businessName.trim(),
    contactPerson: input.fields.contactPerson.trim(),
    phone: input.fields.phone.trim(),
    email: input.fields.email.trim(),
    panVat: input.fields.panVat.replace(/[\s-]/g, ""),
    address: input.fields.address.trim(),
    category: input.fields.category as VendorCategory,
    experience: input.fields.experience.trim(),
    files: prepared.map((file) => ({
      field: file.field,
      originalName: file.originalName,
      storedName: file.storedName,
      mimeType: file.mimeType,
      size: file.size,
    })),
    ip: input.ip,
    userAgent: input.userAgent,
  };

  if (getSupabaseAdmin()) {
    try {
      const saved = await saveToSupabase(submission, prepared);
      if (saved) return saved;
    } catch (error) {
      console.warn(
        `[vendors] Supabase save failed, using local fallback: ${
          error instanceof Error ? error.message : "unknown error"
        }`,
      );
    }
  }

  return saveLocal(
    submission,
    prepared.map(({ field, buffer, storedName }) => ({
      field,
      buffer,
      storedName,
    })),
  );
}

/** Resolve a stored file for the protected admin download route. */
export async function getVendorFile(
  reference: string,
  storedName: string,
): Promise<
  | { kind: "redirect"; url: string }
  | { kind: "file"; path: string }
  | null
> {
  const client = getSupabaseAdmin();
  if (client) {
    const { data, error } = await client.storage
      .from(VENDOR_BUCKET)
      .createSignedUrl(`${reference}/${storedName}`, 60 * 10);
    if (!error && data?.signedUrl) {
      return { kind: "redirect", url: data.signedUrl };
    }
  }

  const local = vendorFilePath(reference, storedName);
  if (!local) return null;
  try {
    await fs.access(local);
    return { kind: "file", path: local };
  } catch {
    return null;
  }
}

export function vendorFilePath(reference: string, storedName: string) {
  if (!/^VEN-\d{8}-[A-F0-9]{6}$/.test(reference)) return null;
  if (!/^[a-zA-Z]+\.(pdf|jpg|jpeg)$/.test(storedName)) return null;
  const file = path.join(UPLOAD_DIR, reference, storedName);
  const resolved = path.resolve(file);
  if (!resolved.startsWith(path.resolve(UPLOAD_DIR))) return null;
  return resolved;
}

