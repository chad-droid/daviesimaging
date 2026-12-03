import { createGate } from "@/lib/gatedPresentation";

/**
 * /kolter-homes-2027: the Kolter Homes presentation for Jaime Godwin (Chad, 4 Dec 2026).
 * Password-gated. Files are in Vercel Blob; run scripts/upload-kolter-homes-2027.mjs and
 * set the three KOLTER_HOMES_2027_* env vars it prints. See src/lib/gatedPresentation.ts.
 */
export const kolterHomesGate = createGate({
  path: "/kolter-homes-2027",
  envPrefix: "KOLTER_HOMES_2027",
  cookie: "kolterhomes2027",
  title: "Kolter Homes",
  eyebrow: ["Kolter Homes", "Presentation"],
  headline: ["Marketing assets that", "move homes."],
  lead: "Prepared for the Kolter Homes marketing team. Enter the password to view the presentation.",
});
