/**
 * The four testimonial landing pages, one per cold-email audience.
 * Source: "Landing Pages - Build Brief 2026-12-05" (URLs approved by Chad, Dec 7).
 *
 * All four render through src/components/landing/TestimonialLanding.tsx. To
 * change a page, edit its entry here. Quotes are referenced by id from
 * src/data/testimonials.ts and are never retyped in this file.
 *
 * Copy rules for anything added here: plain short sentences, numerals and $
 * figures, no em dashes, no street addresses or community names, reach claim
 * is "30+ markets", carry math is "a $400,000 spec costs about $100 a day".
 */

/**
 * The 30 second digDesk screen recording (pick services, see the total, place
 * the order, track status, download). It does not exist yet. When Chad's
 * recording is uploaded, set `src` (and a `poster` frame) here and the "Show
 * it" section appears on all four pages, and /easy-ordering's hero button
 * becomes "Watch an order placed".
 */
export const DIGDESK_RECORDING: { src: string; poster?: string } | null = null;

/** Where each kind of call to action goes. */
export type LandingAction =
  /** Scrolls to the trial form embedded on the page. */
  | "trial"
  /** The demo request on /contact. */
  | "demo"
  /** Scrolls to the digDesk recording. */
  | "recording"
  /** digDesk sign-up. */
  | "register";

export interface LandingResult {
  heading: string;
  /** One plain sentence. Use this or `quoteId`. */
  body?: string;
  /** A second customer, by testimonial id. */
  quoteId?: string;
  /** The digDesk recording sits under this result (it moves into the "Show it" section). */
  recording?: boolean;
}

export interface LandingPageConfig {
  slug: string;
  /** Who the page is for. Used in analytics and the page title only. */
  audience: string;
  metaTitle: string;
  heroQuoteId: string;
  /** Vertical testimonial clip for the hero person, once approved and hosted. */
  heroClip?: { src: string; poster?: string };
  line: string;
  primary: { label: string; action: LandingAction };
  results: [LandingResult, LandingResult, LandingResult];
  /** What the action block at the bottom offers. */
  action: "trial" | "demo";
  secondary?: { label: string; action: LandingAction };
}

export const LANDING_PAGES: Record<string, LandingPageConfig> = {
  "sell-specs-faster": {
    slug: "sell-specs-faster",
    audience: "Executives",
    metaTitle: "Sell Specs Faster",
    heroQuoteId: "jaime-absorption",
    line: "Kolter moved inventory photos, video and staging to us in all of its markets.",
    primary: { label: "Stage my first home free", action: "trial" },
    results: [
      {
        heading: "Every day a spec sits costs you",
        body: "A $400,000 spec costs about $100 a day to carry. Photos and staging are live in days.",
      },
      { heading: "One partner in place of three", quoteId: "kim-three-vendors" },
      { heading: "The same standard in 30+ markets", quoteId: "linnea-quick" },
    ],
    action: "trial",
    secondary: { label: "Book 15 minutes", action: "demo" },
  },

  "sales-team-results": {
    slug: "sales-team-results",
    audience: "Sales leaders",
    metaTitle: "Results Your Sales Team Sees",
    heroQuoteId: "jordan-cost",
    line: "Jordan's team uses Spec+, our package of high-res photography and virtual staging for spec homes.",
    primary: { label: "Stage my first home free", action: "trial" },
    results: [
      {
        heading: "Buyers see a furnished home before they visit",
        body: "ModelMatch stages a vacant spec from your own model photos.",
      },
      { heading: "Your sales team will ask for the videos", quoteId: "carrie-when-videos" },
      { heading: "Assets arrive when we say", quoteId: "jordan-delivered" },
    ],
    action: "trial",
  },

  "hands-off-shoots": {
    slug: "hands-off-shoots",
    audience: "Marketing leaders",
    metaTitle: "Hands-Off Shoots",
    heroQuoteId: "sarah-handoff",
    line: "Sarah's team used to walk the homes and prep every model shoot themselves.",
    primary: { label: "Book 15 minutes", action: "demo" },
    results: [
      { heading: "You stop running the shoot", quoteId: "alexandra-micromanage" },
      { heading: "One brand standard across every asset", quoteId: "sarah-standards" },
      { heading: "Photos your sales team notices", quoteId: "angela-salespeople" },
    ],
    action: "demo",
    secondary: { label: "Stage my first home free", action: "trial" },
  },

  "easy-ordering": {
    slug: "easy-ordering",
    audience: "Coordinators",
    metaTitle: "Easy Ordering in digDesk",
    heroQuoteId: "bradley-portal-short",
    line: "Bradley orders photos, drone, Matterport and staging for every inventory home in one place.",
    primary: { label: "Watch an order placed", action: "recording" },
    results: [
      {
        heading: "Pick services, see the total, place the order",
        // Shown only until the recording exists.
        body: "You choose what each home needs, see the total before you order, then track status and download in the same place.",
        recording: true,
      },
      { heading: "One touch", quoteId: "angela-one-touch" },
      { heading: "No back and forth", quoteId: "linnea-portal" },
    ],
    action: "demo",
    secondary: { label: "Create a digDesk account", action: "register" },
  },
};
