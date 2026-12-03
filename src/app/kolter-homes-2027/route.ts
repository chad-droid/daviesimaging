import { servePresentation } from "@/lib/blobPresentation";

/**
 * /kolter-homes-2027: the Kolter Homes presentation for Jaime Godwin. Open link, no password
 * (Chad, 3 Dec 2026). Files are in Vercel Blob (scripts/upload-kolter-homes-2027.mjs prints
 * KOLTER_HOMES_2027_BASE). See src/lib/blobPresentation.ts.
 */
export const dynamic = "force-dynamic";

export function GET() {
  return servePresentation(process.env.KOLTER_HOMES_2027_BASE);
}
