#!/usr/bin/env node
/**
 * Crawl the running site and fail if any internal link returns an error.
 *
 * Usage:
 *   npm run dev            # in another terminal
 *   npm run check-links    # defaults to http://localhost:3000
 *   CHECK_LINKS_BASE=http://localhost:3000 npm run check-links
 *
 * The crawler only follows same-origin <a href> links. It checks the HTTP
 * status of every internal page once and reports any that are not OK.
 */

const base = (process.env.CHECK_LINKS_BASE || "http://localhost:3000").replace(
  /\/$/,
  "",
);

const MAX_PAGES = Number(process.env.CHECK_LINKS_MAX || 400);
const TIMEOUT_MS = 15000;

const seen = new Set();
const queue = ["/"];
const broken = [];
const redirects = [];

function normalize(href) {
  try {
    const url = new URL(href, base);
    if (url.origin !== new URL(base).origin) return null;
    url.hash = "";
    // Drop trailing slash except for the root.
    let pathname = url.pathname.replace(/\/+$/, "") || "/";
    return pathname;
  } catch {
    return null;
  }
}

function extractLinks(html) {
  const links = new Set();
  const anchorRe = /<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>/gi;
  let match;
  while ((match = anchorRe.exec(html))) {
    const href = match[1].trim();
    if (
      !href ||
      href.startsWith("#") ||
      /^(mailto:|tel:|javascript:|data:)/i.test(href)
    ) {
      continue;
    }
    links.add(href);
  }
  return links;
}

async function fetchPage(path) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${base}${path}`, {
      redirect: "follow",
      signal: controller.signal,
      headers: { "user-agent": "narmada-link-checker/1.0" },
    });
    const contentType = response.headers.get("content-type") || "";
    const html = contentType.includes("text/html")
      ? await response.text()
      : "";
    return { status: response.status, url: response.url, html };
  } finally {
    clearTimeout(timer);
  }
}

async function run() {
  console.log(`Checking internal links from ${base}\n`);

  while (queue.length > 0 && seen.size < MAX_PAGES) {
    const path = queue.shift();
    if (seen.has(path)) continue;
    seen.add(path);

    let result;
    try {
      result = await fetchPage(path);
    } catch (error) {
      broken.push({ path, reason: error?.message || "request failed" });
      continue;
    }

    if (result.status >= 400) {
      broken.push({ path, reason: `HTTP ${result.status}` });
      continue;
    }

    const finalPath = normalize(result.url);
    if (finalPath && finalPath !== path && !seen.has(finalPath)) {
      redirects.push({ from: path, to: finalPath });
    }

    for (const href of extractLinks(result.html)) {
      const next = normalize(href);
      if (next && !seen.has(next)) queue.push(next);
    }
  }

  console.log(`Checked ${seen.size} internal page(s).`);

  if (redirects.length > 0) {
    console.log(`\nRedirects followed (${redirects.length}):`);
    for (const redirect of redirects) {
      console.log(`  ${redirect.from} -> ${redirect.to}`);
    }
  }

  if (broken.length > 0) {
    console.error(`\nBroken internal links (${broken.length}):`);
    for (const entry of broken) {
      console.error(`  ${entry.path} — ${entry.reason}`);
    }
    process.exit(1);
  }

  console.log("\nNo broken internal links found.");
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
