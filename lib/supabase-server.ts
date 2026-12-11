import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-only Supabase client.
 *
 * The publishable key is not enough to read private vendor submissions, so
 * vendor writes/reads use the service-role key. Until that key is configured,
 * `getSupabaseAdmin()` returns null and the vendor store falls back to the
 * local `.data` JSON store.
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    "";
  if (!url || !key) return null;

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export const VENDOR_BUCKET = "vendor-documents";
export const VENDOR_TABLE = "vendor_submissions";
export const SITE_MEDIA_BUCKET = "site-media";
export const SITE_CONTENT_TABLE = "site_content";

export function isSupabaseConfigured() {
  return getSupabaseAdmin() !== null;
}
