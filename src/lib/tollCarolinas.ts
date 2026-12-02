import { createGate } from "@/lib/gatedPresentation";

/**
 * /tollbrothers-carolinas-2027: the Toll Brothers Carolinas divisions presentation
 * (Chad, 2 Dec 2026). Password-gated. Files are in Vercel Blob; run
 * scripts/upload-toll-carolinas-2027.mjs and set the three TOLL_CAROLINAS_2027_*
 * env vars it prints. See src/lib/gatedPresentation.ts.
 */
export const tollCarolinasGate = createGate({
  path: "/tollbrothers-carolinas-2027",
  envPrefix: "TOLL_CAROLINAS_2027",
  cookie: "tollcarolinas2027",
  title: "Toll Brothers Carolinas",
  eyebrow: ["Toll Brothers", "The Carolinas"],
  headline: ["Regional Partnerships,", "2027"],
  lead: "Prepared for the Toll Brothers North Carolina and South Carolina divisions. Enter the password to view the presentation.",
});
