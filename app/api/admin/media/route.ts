import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE,
  verifyAdminToken,
} from "@/lib/admin-auth";
import {
  getSupabaseAdmin,
  SITE_MEDIA_BUCKET,
} from "@/lib/supabase-server";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const TYPES = new Map([
  ["image/jpeg", { extension: "jpg", signature: (bytes: Buffer) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff }],
  ["image/png", { extension: "png", signature: (bytes: Buffer) => bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) }],
  ["image/webp", { extension: "webp", signature: (bytes: Buffer) => bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP" }],
]);

export async function POST(request: Request) {
  const store = await cookies();
  if (!verifyAdminToken(store.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ ok: false, code: "unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, code: "invalidUpload" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0 || file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ ok: false, code: "invalidFile" }, { status: 400 });
  }

  const type = TYPES.get(file.type);
  const buffer = Buffer.from(await file.arrayBuffer());
  if (!type || !type.signature(buffer)) {
    return NextResponse.json({ ok: false, code: "invalidFileType" }, { status: 415 });
  }

  const filename = `${randomUUID()}.${type.extension}`;
  const client = getSupabaseAdmin();
  if (!client && process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { ok: false, code: "storageNotConfigured" },
      { status: 503 },
    );
  }
  if (client) {
    const { error } = await client.storage
      .from(SITE_MEDIA_BUCKET)
      .upload(filename, buffer, {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: false,
      });
    if (error) {
      console.error(`[admin/media] Supabase upload failed: ${error.message}`);
      return NextResponse.json({ ok: false, code: "uploadFailed" }, { status: 502 });
    }
    const { data } = client.storage.from(SITE_MEDIA_BUCKET).getPublicUrl(filename);
    return NextResponse.json({ ok: true, url: data.publicUrl }, { status: 201 });
  }

  const uploadDirectory = path.join(process.cwd(), "public", "uploads", "site-media");
  try {
    await fs.mkdir(uploadDirectory, { recursive: true });
    await fs.writeFile(path.join(uploadDirectory, filename), buffer, { flag: "wx" });
    return NextResponse.json(
      { ok: true, url: `/uploads/site-media/${filename}` },
      { status: 201 },
    );
  } catch (error) {
    console.error("[admin/media] local upload failed", error);
    return NextResponse.json({ ok: false, code: "uploadFailed" }, { status: 500 });
  }
}
