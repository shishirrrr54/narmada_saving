import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { DEFAULT_SITE_CONTENT, type SiteContent } from "@/lib/site-content";
import { getSupabaseAdmin, SITE_CONTENT_TABLE } from "@/lib/supabase-server";

const STORE_FILE = path.join(process.cwd(), ".data", "site-content.json");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSiteContent(value: unknown): value is SiteContent {
  return (
    isRecord(value) &&
    isRecord(value.site) &&
    Array.isArray(value.schemes) &&
    Array.isArray(value.gallery) &&
    isRecord(value.rates)
  );
}

async function readLocal(): Promise<SiteContent | null> {
  try {
    const raw = await fs.readFile(STORE_FILE, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!isSiteContent(parsed)) {
      throw new Error("Site content store has an invalid format");
    }
    return parsed;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return null;
    }
    console.error("[site-content] local read failed", error);
    throw new Error("Unable to read site content");
  }
}

export async function readSiteContent(): Promise<SiteContent> {
  const client = getSupabaseAdmin();
  if (client) {
    const { data, error } = await client
      .from(SITE_CONTENT_TABLE)
      .select("content")
      .eq("id", "main")
      .maybeSingle();
    if (!error && data && isSiteContent(data.content)) {
      return data.content;
    }
    if (error) {
      console.warn(`[site-content] Supabase read failed, using local/default content: ${error.message}`);
    } else if (data && !isSiteContent(data.content)) {
      console.error("[site-content] Supabase content has an invalid format");
    }
  }
  return (await readLocal()) ?? DEFAULT_SITE_CONTENT;
}

export async function saveSiteContent(content: SiteContent): Promise<SiteContent> {
  const client = getSupabaseAdmin();
  if (!client && process.env.NODE_ENV === "production") {
    throw new Error("Supabase is required for durable website content");
  }
  if (client) {
    const { error } = await client.from(SITE_CONTENT_TABLE).upsert({
      id: "main",
      content,
      updated_at: new Date().toISOString(),
    });
    if (!error) return content;
    if (process.env.NODE_ENV === "production") {
      throw new Error(`Supabase content save failed: ${error.message}`);
    }
    console.warn(`[site-content] Supabase save failed, using local fallback: ${error.message}`);
  }

  await fs.mkdir(path.dirname(STORE_FILE), { recursive: true });
  await fs.writeFile(STORE_FILE, JSON.stringify(content, null, 2), "utf8");
  return content;
}
