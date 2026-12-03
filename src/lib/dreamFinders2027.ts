import { createGate } from "@/lib/gatedPresentation";

/**
 * Dream Finders 2027 presentation (Chad, 3 Dec 2026). Two password-gated versions built
 * from one source folder on Chad's Mac ("Dream Finders 2027 meeting site", build.mjs):
 *
 *   /dreamfinders-2027      Sarah Shay and her team. She can change the numbers on the
 *                           numbers and offer slides and in the calculator, and download
 *                           Excel. No notes, no internal panel: built without that content,
 *                           not hidden. Her activity is logged by ./log (src/app/dreamfinders-2027/log).
 *   /dreamfinders-2027-dig  Chad only. Click any live number to change it; presenter
 *                           notes and the internal panel.
 *
 * Files are in Vercel Blob; run scripts/upload-dreamfinders-2027.mjs and set the env vars
 * it prints. Both versions share one media prefix. Different passwords. Talks about the
 * BuildPro partnership, so it must stay behind a password. noindex; keep both out of the
 * sitemap, nav and llms.txt. See src/lib/gatedPresentation.ts.
 */
export const dreamFindersGate = createGate({
  path: "/dreamfinders-2027",
  envPrefix: "DREAM_FINDERS_2027",
  cookie: "dreamfinders2027",
  title: "Dream Finders Homes 2027",
  eyebrow: ["DIG", "2027 Program"],
  headline: ["The easy button for", "your entire marketing team"],
  lead: "Prepared for Dream Finders Homes. Enter the password to view the presentation.",
});

export const dreamFindersDigGate = createGate({
  path: "/dreamfinders-2027-dig",
  envPrefix: "DREAM_FINDERS_2027_DIG",
  cookie: "dreamfinders2027dig",
  title: "Dream Finders Homes 2027, presenter",
  eyebrow: ["DIG", "Presenter version"],
  headline: ["Dream Finders 2027,", "presenter"],
  lead: "The presenter version, with live numbers and notes. Enter the presenter password.",
});
