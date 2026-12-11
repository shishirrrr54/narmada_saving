import { NextResponse } from "next/server";
import { rateLimit } from "../../../lib/rate-limit";
import { validateEmail } from "../../../lib/utils";
import { saveContactMessage } from "@/lib/contact-store";
import { readSiteContent } from "@/lib/site-content-store";
import { isSupabaseConfigured } from "@/lib/supabase-server";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 16 * 1024;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return null;
  const text = value.trim();
  return text.length <= maxLength ? text : null;
}

function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: Request) {
  if (!rateLimit(`contact:${clientIp(request)}`)) {
    return NextResponse.json(
      { ok: false, code: "rateLimited" },
      { status: 429 },
    );
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, code: "tooLarge" }, { status: 413 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false, code: "invalidForm" }, { status: 400 });
  }

  if (!isRecord(payload)) {
    return NextResponse.json({ ok: false, code: "invalidForm" }, { status: 400 });
  }
  if (typeof payload.website === "string" && payload.website.trim()) {
    return NextResponse.json({ ok: false, code: "spam" }, { status: 400 });
  }

  const name = readText(payload.name, 120);
  const email = readText(payload.email, 254);
  const phone =
    payload.phone === undefined || payload.phone === null
      ? ""
      : readText(payload.phone, 50);
  const subject =
    payload.subject === undefined || payload.subject === null
      ? ""
      : readText(payload.subject, 160);
  const message = readText(payload.message, 5000);
  const fieldErrors: Record<string, string> = {};

  if (!name) fieldErrors.name = "required";
  if (!email || !validateEmail(email)) fieldErrors.email = "invalid";
  if (phone === null) fieldErrors.phone = "invalid";
  if (subject === null) fieldErrors.subject = "invalid";
  if (!message) fieldErrors.message = "required";
  if (payload.consent !== true) fieldErrors.consent = "required";

  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      { ok: false, code: "validation", fieldErrors },
      { status: 400 },
    );
  }
  if (
    name === null ||
    email === null ||
    phone === null ||
    subject === null ||
    message === null
  ) {
    return NextResponse.json({ ok: false, code: "invalidForm" }, { status: 400 });
  }

  let savedMessage;
  try {
    savedMessage = await saveContactMessage({
      name,
      email,
      phone,
      subject,
      message,
    });
  } catch (error) {
    console.error("[contact] message persistence failed", error);
    return NextResponse.json(
      {
        ok: false,
        code: isSupabaseConfigured()
          ? "storageUnavailable"
          : "storageNotConfigured",
      },
      { status: 503 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.VENDOR_NOTIFY_FROM;
  if (!apiKey || !from) {
    return NextResponse.json({ ok: true, id: savedMessage.id }, { status: 202 });
  }

  let recipient = "narmadasaving1@gmail.com";
  try {
    const siteContent = await readSiteContent();
    recipient = siteContent.site.contact.email || recipient;
  } catch (error) {
    console.warn("[contact] unable to load notification recipient", error);
  }

  const text = [
    `Name: ${name}`,
    `Email: ${email}`,
    phone ? `Phone: ${phone}` : "",
    subject ? `Subject: ${subject}` : "",
    "",
    message,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [recipient],
        reply_to: email,
        subject: "Website contact form message",
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      console.error(`[contact] email provider returned HTTP ${response.status} for message ${savedMessage.id}`);
    }
  } catch (error) {
    console.error(
      `[contact] email notification failed for message ${savedMessage.id}: ${
        error instanceof Error ? error.message : "unknown error"
      }`,
    );
  }

  return NextResponse.json({ ok: true, id: savedMessage.id }, { status: 202 });
}
