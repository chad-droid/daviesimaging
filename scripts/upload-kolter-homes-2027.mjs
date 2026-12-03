#!/usr/bin/env node
/**
 * Upload the Kolter Homes presentation folder to Vercel Blob for /kolter-homes-2027
 * (see src/lib/kolterHomes.ts).
 *
 *   BLOB_READ_WRITE_TOKEN=... node scripts/upload-kolter-homes-2027.mjs "/path/to/Kolter Homes meeting site" [--clean]
 *
 * The folder also holds gigabytes of source files and other builders' samples, so only
 * the paths in PUBLISH are uploaded (a folder entry takes everything under it).
 * index.html and data.js go under one random prefix that only the route knows
 * (KOLTER_HOMES_2027_PRIVATE_BASE). Everything else goes under a second random prefix
 * that the browser loads from (KOLTER_HOMES_2027_MEDIA_BASE). Re-running uploads to new
 * prefixes; --clean removes every earlier kolter-homes-2027-* upload first.
 */
import { del, list, put } from "@vercel/blob";
import { randomBytes } from "crypto";
import { readdir, readFile, stat } from "fs/promises";
import path from "path";

const root = process.argv[2];
if (!root || !process.env.BLOB_READ_WRITE_TOKEN) {
  console.error('Usage: BLOB_READ_WRITE_TOKEN=... node scripts/upload-kolter-homes-2027.mjs "<presentation folder>" [--clean]');
  process.exit(1);
}
const PUBLISH = [
  "index.html",
  "data.js",
  "fonts/",
  "img/dig-paper.png",
  "img/kolter-logo.svg",
  "map/states.js",
  "photos/kolter/",
  "photos/specplus/",
  "photos/pm/",
  "video/cineflow-kolter-wide.mp4",
  "video/cineflow-kolter-wide-poster.jpg",
  "video/cineflow-kolter-social.mp4",
  "video/cineflow-kolter-social-poster.jpg",
  "video/web-actflow-kolter.mp4",
  "video/web-actflow-kolter-poster.jpg",
  "video/web-cineflow-wildrose.mp4",
  "video/web-cineflow-wildrose-poster.jpg",
  "video/listings.mp4",
  "video/listings-poster.webp",
];
const PRIVATE = new Set(["index.html", "data.js"]);
const SKIP = /(^|\/)\.|\.DS_Store$|\.md$/;
const rand = () => randomBytes(12).toString("hex");
const privatePrefix = `kolter-homes-2027-p-${rand()}`;
const mediaPrefix = `kolter-homes-2027-m-${rand()}`;

async function walk(dir, rel) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const r = `${rel}/${e.name}`;
    if (SKIP.test(r)) continue;
    if (e.isDirectory()) out.push(...(await walk(path.join(dir, e.name), r)));
    else out.push(r);
  }
  return out;
}

const files = [];
for (const p of PUBLISH) {
  const full = path.join(root, p);
  const s = await stat(full).catch(() => null);
  if (!s) { console.error(`Missing ${p}`); process.exit(1); }
  if (p.endsWith("/")) files.push(...(await walk(full, p.slice(0, -1))));
  else files.push(p);
}

if (process.argv.includes("--clean")) {
  let cursor, removed = 0;
  do {
    const page = await list({ prefix: "kolter-homes-2027-", cursor, limit: 1000 });
    if (page.blobs.length) { await del(page.blobs.map((b) => b.url)); removed += page.blobs.length; }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  console.log(`Removed ${removed} files from earlier uploads`);
}

const types = { ".html": "text/html", ".js": "text/javascript", ".jpg": "image/jpeg", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".woff2": "font/woff2" };
let done = 0, bytes = 0, privateBase = "", mediaBase = "";

async function upload(rel) {
  const full = path.join(root, rel);
  const isPrivate = PRIVATE.has(rel);
  const size = (await stat(full)).size;
  const pathname = `${isPrivate ? privatePrefix : mediaPrefix}/${rel}`;
  const blob = await put(pathname, await readFile(full), {
    access: "public",
    addRandomSuffix: false,
    contentType: types[path.extname(rel).toLowerCase()],
    multipart: size > 20 * 1024 * 1024,
    cacheControlMaxAge: isPrivate ? 60 : 60 * 60 * 24 * 30,
  });
  const base = blob.url.slice(0, blob.url.length - rel.length);
  if (isPrivate) privateBase = base; else mediaBase = base;
  done++; bytes += size;
  if (done % 10 === 0 || done === files.length) console.log(`${done}/${files.length} files, ${(bytes / 1e6).toFixed(0)} MB`);
}

const queue = [...files];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await upload(queue.shift()); }));

console.log("\nAdd these to Vercel (Settings > Environment Variables, Production and Preview):");
console.log(`KOLTER_HOMES_2027_PRIVATE_BASE=${privateBase}`);
console.log(`KOLTER_HOMES_2027_MEDIA_BASE=${mediaBase}`);
console.log("KOLTER_HOMES_2027_PASSWORD=<the password>");
