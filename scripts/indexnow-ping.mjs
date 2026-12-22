#!/usr/bin/env node
// IndexNow ping for tradeconvert.pro — run AFTER a deploy is live.
//
// Fetches the live sitemap, extracts its URLs, and submits them to the
// shared IndexNow endpoint (Bing/Yandex/Naver/Seznam/Amazon share
// submissions; Google does not participate). This is a crawl hint, not an
// indexing guarantee.
//
// Usage:
//   node scripts/indexnow-ping.mjs            submit sitemap URLs
//   node scripts/indexnow-ping.mjs --dry-run  print what would be sent
//
// No dependencies; requires Node 18+ (global fetch).
// The key below is public by design: the matching key file must stay
// served at https://tradeconvert.pro/<key>.txt (see .eleventy.js
// passthrough copy) so IndexNow can verify ownership.

const HOST = "tradeconvert.pro";
const KEY = "e805d2d098f04e6f9d18431a2f3329f1";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_URL = `https://${HOST}/sitemap.xml`;
const ENDPOINT = "https://api.indexnow.org/indexnow";
const MAX_URLS_PER_REQUEST = 10000; // IndexNow protocol limit per POST.

const dryRun = process.argv.includes("--dry-run");
if (process.argv.includes("--help") || process.argv.includes("-h")) {
  console.log("Usage: node scripts/indexnow-ping.mjs [--dry-run]");
  process.exit(0);
}

function decodeXmlEntities(text) {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

async function fetchSitemapUrls() {
  const res = await fetch(SITEMAP_URL);
  if (!res.ok) {
    throw new Error(`Fetching ${SITEMAP_URL} failed: HTTP ${res.status}`);
  }
  const xml = await res.text();
  const urls = [];
  for (const match of xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)) {
    const url = decodeXmlEntities(match[1].trim());
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      continue; // Skip malformed entries rather than failing the run.
    }
    if (parsed.hostname === HOST) urls.push(parsed.href);
  }
  return [...new Set(urls)];
}

async function verifyKeyFile() {
  const res = await fetch(KEY_LOCATION);
  if (!res.ok) {
    throw new Error(
      `Key file ${KEY_LOCATION} returned HTTP ${res.status}. ` +
        "Deploy first so the key file is live at the site root, then re-run."
    );
  }
  const body = (await res.text()).trim();
  if (body !== KEY) {
    throw new Error(`Key file ${KEY_LOCATION} does not contain the expected key.`);
  }
}

async function submit(urlList) {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList,
    }),
  });
  // IndexNow returns 200 (accepted) or 202 (accepted, key validation pending).
  if (res.status !== 200 && res.status !== 202) {
    const text = await res.text().catch(() => "");
    throw new Error(`IndexNow submission failed: HTTP ${res.status} ${text}`.trim());
  }
  return res.status;
}

const urls = await fetchSitemapUrls();
if (urls.length === 0) {
  throw new Error(`No ${HOST} URLs found in ${SITEMAP_URL}; nothing to submit.`);
}

if (dryRun) {
  console.log(`[dry-run] Would POST ${urls.length} URL(s) to ${ENDPOINT}`);
  console.log(`[dry-run] host=${HOST} keyLocation=${KEY_LOCATION}`);
  for (const url of urls.slice(0, 10)) console.log(`  ${url}`);
  if (urls.length > 10) console.log(`  … and ${urls.length - 10} more`);
  process.exit(0);
}

await verifyKeyFile();
for (let i = 0; i < urls.length; i += MAX_URLS_PER_REQUEST) {
  const chunk = urls.slice(i, i + MAX_URLS_PER_REQUEST);
  const status = await submit(chunk);
  console.log(`Submitted ${chunk.length} URL(s) to IndexNow (HTTP ${status}).`);
}
