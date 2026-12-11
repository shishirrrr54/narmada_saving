import { NextResponse } from "next/server";
import {
  REQUIRED_FILE_FIELDS,
  isAcceptedFile,
  rateLimit,
  saveVendorSubmission,
  validateVendorInput,
} from "@/lib/vendor-store";
import { notifyVendorSubmission } from "@/lib/vendor-notify";

export const runtime = "nodejs";

function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}

function isFile(value: FormDataEntryValue | null): value is File {
  return (
    typeof value === "object" &&
    value !== null &&
    "arrayBuffer" in value &&
    "size" in value
  );
}

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`vendor:${ip}`)) {
    return NextResponse.json(
      { ok: false, code: "rateLimited" },
      { status: 429 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, code: "invalidForm" }, { status: 400 });
  }

  // Honeypot: real users never see this field.
  if (String(form.get("website") ?? "").trim() !== "") {
    return NextResponse.json({ ok: false, code: "spam" }, { status: 400 });
  }

  const fields = {
    businessName: String(form.get("businessName") ?? ""),
    contactPerson: String(form.get("contactPerson") ?? ""),
    phone: String(form.get("phone") ?? ""),
    email: String(form.get("email") ?? ""),
    panVat: String(form.get("panVat") ?? ""),
    address: String(form.get("address") ?? ""),
    category: String(form.get("category") ?? ""),
    experience: String(form.get("experience") ?? ""),
  };

  const fieldErrors = validateVendorInput(fields);

  const files: { field: string; file: File }[] = [];
  const fileErrors: Record<string, string> = {};
  for (const field of REQUIRED_FILE_FIELDS) {
    const value = form.get(field);
    if (!isFile(value) || value.size === 0) {
      fileErrors[field] = "required";
      continue;
    }
    if (!isAcceptedFile(value)) {
      fileErrors[field] = "invalid";
      continue;
    }
    files.push({ field, file: value });
  }

  if (fieldErrors.length > 0 || Object.keys(fileErrors).length > 0) {
    return NextResponse.json(
      { ok: false, code: "validation", fieldErrors, fileErrors },
      { status: 400 },
    );
  }

  try {
    const submission = await saveVendorSubmission({
      fields,
      files,
      ip,
      userAgent: request.headers.get("user-agent") ?? undefined,
    });

    // Fire-and-forget notification; await with allSettled internally so a
    // failure never changes the success response.
    void notifyVendorSubmission(submission);

    return NextResponse.json(
      { ok: true, reference: submission.reference },
      { status: 201 },
    );
  } catch (error) {
    console.error(
      `[vendors] submission failed: ${
        error instanceof Error ? error.message : "unknown error"
      }`,
    );
    return NextResponse.json({ ok: false, code: "server" }, { status: 500 });
  }
}
