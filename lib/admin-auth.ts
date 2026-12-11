import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Minimal signed-cookie admin session. Credentials come from environment
 * variables, never from source. This is deliberately small; replace with a
 * full auth provider if the cooperative needs multiple admin accounts.
 */

export const ADMIN_COOKIE = "vendor_admin";
export const ADMIN_MAX_AGE = 60 * 60 * 8; // 8 hours

function sessionSecret() {
  return (
    process.env.VENDOR_ADMIN_SESSION_SECRET ||
    process.env.VENDOR_ADMIN_PASSWORD ||
    "vendor-admin-dev-secret"
  );
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function adminConfigured() {
  return Boolean(process.env.VENDOR_ADMIN_PASSWORD);
}

export function verifyAdminCredentials(username: string, password: string) {
  const expectedUser = process.env.VENDOR_ADMIN_USER || "admin";
  const expectedPassword = process.env.VENDOR_ADMIN_PASSWORD || "";
  if (!expectedPassword) return false;
  return (
    safeEqual(username.trim(), expectedUser) &&
    safeEqual(password, expectedPassword)
  );
}

export function createAdminToken() {
  const expires = Date.now() + ADMIN_MAX_AGE * 1000;
  const payload = `admin.${expires}`;
  const signature = createHmac("sha256", sessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

export function verifyAdminToken(token: string | undefined | null) {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [role, expires, signature] = parts;
  if (role !== "admin") return false;
  if (!/^\d+$/.test(expires)) return false;
  if (Number(expires) < Date.now()) return false;
  const payload = `${role}.${expires}`;
  const expected = createHmac("sha256", sessionSecret())
    .update(payload)
    .digest("base64url");
  return safeEqual(signature, expected);
}
