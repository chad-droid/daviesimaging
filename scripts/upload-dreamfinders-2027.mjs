#!/usr/bin/env node
/**
 * Upload the Dream Finders 2027 presentation to Vercel Blob for /dreamfinders-2027 (Sarah)
 * and /dreamfinders-2027-dig (Chad). See src/lib/dreamFinders2027.ts.
 *
 *   BLOB_READ_WRITE_TOKEN=... node scripts/upload-dreamfinders-2027.mjs "/path/to/Dream Finders 2027 meeting site" [--clean] [--no-media]
 *
 * The site folder is the one build.mjs writes to: build/client and build/dig each hold
 * index.html and data.js, and media/ holds the photos, video, fonts and logo for both.
 * Run `node build.mjs` in that folder first; it refuses to finish if anything internal is
 * in Sarah's files.
 *
 * Three random prefixes:
 *   dreamfinders-2027-p-*    Sarah's index.html and data.js (DREAM_FINDERS_2027_PRIVATE_BASE)
 *   dreamfinders-2027-dig-*  Chad's index.html and data.js  (DREAM_FINDERS_2027_DIG_PRIVATE_BASE)
 *   dreamfinders-2027-m-*    media, shared (both *_MEDIA_BASE)
 * Only the routes know the private prefixes. --no-media re-uploads just the two builds
 * (after "Copy numbers" and a rebuild) and prints the two private bases; keep the media
 * bases as they are. --clean removes every earlier dreamfinders-2027-* upload first, so
 * do not combine it with --no-media.
 */
import { del, list, put } from "@vercel/blob";
import { randomBytes } from "crypto";
import { readdir, readFile, stat } from "fs/promises";
import path from "path";

const root = process.argv[2];
const noMedia = process.argv.includes("--no-media");
if (!root || !process.env.BLOB_READ_WRITE_TOKEN) {
  console.error('Usage: BLOB_READ_WRITE_TOKEN=... node scripts/upload-dreamfinders-2027.mjs "<site folder>" [--clean] [--no-media]');
  process.exit(1);
}
if (noMedia && process.argv.includes("--clean")) {
  console.error("--clean would delete the media that --no-media keeps. Use one or the other.");
  process.exit(1);
}
for (const f of ["build/client/index.html", "build/client/data.js", "build/dig/index.html", "build/dig/data.js", "media/img/dig-paper.png"]) {
  await stat(path.join(root, f)).catch(() => { console.error(`Missing ${f}. Run node build.mjs in the site folder first.`); process.exit(1); });
}
// Last line of defense: Sarah's files must not carry the presenter build
const clientData = await readFile(path.join(root, "build/client/data.js"), "utf8");
const clientPage = await readFile(path.join(root, "build/client/index.html"), "utf8");
// Sarah can change numbers now (inputs are allowed); notes, the panel and the copy button are not
if (/"notes"\s*:|"panel"\s*:|CONFIRM|contenteditable|Copy numbers/.test(clientData + clientPage)) {
  console.error("build/client contains presenter content. Rebuild with node build.mjs and do not upload.");
  process.exit(1);
}

const rand = () => randomBytes(12).toString("hex");
const prefix = { client: `dreamfinders-2027-p-${rand()}`, dig: `dreamfinders-2027-dig-${rand()}`, media: `dreamfinders-2027-m-${rand()}` };
const SKIP = /(^|\/)\.|\.DS_Store$/;
const types = { ".html": "text/html", ".js": "text/javascript", ".jpg": "image/jpeg", ".png": "image/png", ".mp4": "video/mp4", ".woff2": "font/woff2" };

async function walk(dir, rel = "") {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (SKIP.test(r)) continue;
    if (e.isDirectory()) out.push(...(await walk(path.join(dir, e.name), r)));
    else out.push(r);
  }
  return out;
}

if (process.argv.includes("--clean")) {
  let cursor, removed = 0;
  do {
    const page = await list({ prefix: "dreamfinders-2027-", cursor, limit: 1000 });
    if (page.blobs.length) { await del(page.blobs.map((b) => b.url)); removed += page.blobs.length; }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  console.log(`Removed ${removed} files from earlier uploads`);
}

// [local path, blob pathname, which base it sets, is private]
const jobs = [
  ...["index.html", "data.js"].map((f) => [`build/client/${f}`, `${prefix.client}/${f}`, "client", true]),
  ...["index.html", "data.js"].map((f) => [`build/dig/${f}`, `${prefix.dig}/${f}`, "dig", true]),
];
if (!noMedia) for (const f of await walk(path.join(root, "media"))) jobs.push([`media/${f}`, `${prefix.media}/${f}`, "media", false]);

const base = {};
let done = 0, bytes = 0;
async function upload([local, pathname, which, isPrivate]) {
  const full = path.join(root, local);
  const size = (await stat(full)).size;
  const blob = await put(pathname, await readFile(full), {
    access: "public",
    addRandomSuffix: false,
    contentType: types[path.extname(local).toLowerCase()],
    multipart: size > 20 * 1024 * 1024,
    cacheControlMaxAge: isPrivate ? 60 : 60 * 60 * 24 * 30,
  });
  const rel = pathname.slice(pathname.indexOf("/") + 1);
  base[which] = blob.url.slice(0, blob.url.length - rel.length);
  done++; bytes += size;
  if (done % 10 === 0 || done === jobs.length) console.log(`${done}/${jobs.length} files, ${(bytes / 1e6).toFixed(0)} MB`);
}
const queue = [...jobs];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await upload(queue.shift()); }));

console.log("\nAdd these to Vercel (Settings > Environment Variables, Production and Preview):");
console.log(`DREAM_FINDERS_2027_PRIVATE_BASE=${base.client}`);
console.log(`DREAM_FINDERS_2027_DIG_PRIVATE_BASE=${base.dig}`);
if (!noMedia) {
  console.log(`DREAM_FINDERS_2027_MEDIA_BASE=${base.media}`);
  console.log(`DREAM_FINDERS_2027_DIG_MEDIA_BASE=${base.media}`);
  console.log("DREAM_FINDERS_2027_PASSWORD=<the password shared with Sarah>");
  console.log("DREAM_FINDERS_2027_DIG_PASSWORD=<Chad's own password, different from Sarah's>");
}
