import { servePresentation } from "@/lib/blobPresentation";

/**
 * /tollbrothers-carolinas-2027: the Toll Brothers Carolinas divisions presentation
 * (Chad, 2 Dec 2026). Open link, no password. Files are in Vercel Blob
 * (scripts/upload-toll-carolinas-2027.mjs prints TOLL_CAROLINAS_2027_BASE).
 * See src/lib/blobPresentation.ts. Keep out of the sitemap, nav and llms.txt.
 */
export const dynamic = "force-dynamic";

export function GET() {
  return servePresentation(process.env.TOLL_CAROLINAS_2027_BASE);
}
