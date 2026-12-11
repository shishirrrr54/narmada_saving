const attempts = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 3;

export function rateLimit(ip: string) {
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  const allowed = recent.length < MAX_ATTEMPTS;
  if (allowed) recent.push(now);
  attempts.set(ip, recent);
  return allowed;
}
