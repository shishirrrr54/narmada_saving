import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/supabase-server";

const STORE_FILE = path.join(process.cwd(), ".data", "contact-messages.json");
const TABLE = "contact_messages";

function allowLocalFallback() {
  return process.env.NODE_ENV !== "production";
}

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  submittedAt: string;
  readAt: string | null;
};

type ContactRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  submitted_at: string;
  read_at: string | null;
};

async function readLocal(): Promise<ContactMessage[]> {
  try {
    const raw = await fs.readFile(STORE_FILE, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("messages" in parsed) ||
      !Array.isArray(parsed.messages)
    ) {
      throw new Error("Contact message store has an invalid format");
    }
    return parsed.messages as ContactMessage[];
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return [];
    }
    console.error("[contact] local message read failed", error);
    throw new Error("Unable to read contact messages");
  }
}

async function writeLocal(messages: ContactMessage[]) {
  await fs.mkdir(path.dirname(STORE_FILE), { recursive: true });
  await fs.writeFile(STORE_FILE, JSON.stringify({ messages }, null, 2), "utf8");
}

function rowToMessage(row: ContactRow): ContactMessage {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone ?? "",
    subject: row.subject ?? "",
    message: row.message,
    submittedAt: row.submitted_at,
    readAt: row.read_at,
  };
}

export async function saveContactMessage(
  input: Omit<ContactMessage, "id" | "submittedAt" | "readAt">,
): Promise<ContactMessage> {
  const submittedAt = new Date().toISOString();
  const client = getSupabaseAdmin();
  if (!client && !allowLocalFallback()) {
    throw new Error("Supabase is required for durable contact message storage");
  }
  if (client) {
    const { data, error } = await client
      .from(TABLE)
      .insert({
        name: input.name,
        email: input.email,
        phone: input.phone || null,
        subject: input.subject || null,
        message: input.message,
        submitted_at: submittedAt,
      })
      .select("*")
      .single();
    if (!error && data) return rowToMessage(data as ContactRow);
    if (!allowLocalFallback()) {
      throw new Error(`Supabase contact save failed: ${error?.message ?? "no row returned"}`);
    }
    console.warn(`[contact] Supabase save failed, using local fallback: ${error?.message ?? "no row returned"}`);
  }

  const message: ContactMessage = {
    ...input,
    id: randomUUID(),
    submittedAt,
    readAt: null,
  };
  const messages = await readLocal();
  messages.unshift(message);
  await writeLocal(messages);
  return message;
}

export async function readContactMessages(): Promise<ContactMessage[]> {
  const client = getSupabaseAdmin();
  if (!client && !allowLocalFallback()) {
    throw new Error("Supabase is required for the contact inbox");
  }
  if (client) {
    const { data, error } = await client
      .from(TABLE)
      .select("*")
      .order("submitted_at", { ascending: false });
    if (!error && Array.isArray(data)) {
      return (data as ContactRow[]).map(rowToMessage);
    }
    if (!allowLocalFallback()) {
      throw new Error(`Supabase contact read failed: ${error?.message ?? "no rows returned"}`);
    }
    console.warn(`[contact] Supabase read failed, using local fallback: ${error?.message ?? "no rows returned"}`);
  }
  return readLocal();
}

export async function markContactMessageRead(id: string) {
  const client = getSupabaseAdmin();
  if (!client && !allowLocalFallback()) {
    throw new Error("Supabase is required for the contact inbox");
  }
  if (client) {
    const readAt = new Date().toISOString();
    const { data, error } = await client
      .from(TABLE)
      .update({ read_at: readAt })
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (!error && data) return readAt;
    if (!allowLocalFallback()) {
      throw new Error(`Supabase contact update failed: ${error?.message ?? "message not found"}`);
    }
    console.warn(`[contact] Supabase update failed, using local fallback: ${error?.message ?? "message not found"}`);
  }

  const messages = await readLocal();
  const message = messages.find((item) => item.id === id);
  if (!message) return null;
  const readAt = new Date().toISOString();
  message.readAt = readAt;
  await writeLocal(messages);
  return readAt;
}
