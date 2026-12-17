// Static content for the client showcase deck (/for/[id]). Every client deck
// shows the same products and assets; only the cover/close personalize.
//
// Product names follow the Product Name Hardening sheet (Nov 2026):
// Cinematic -> CineFlow, TalentMatch -> ActFlow. Module order, stages and
// one-liners live in src/lib/showcaseModules.ts and follow the site menu.
//
// Assets live in /public/client-showcase (web-encoded from the "Library Dig"
// Drive folder). Public route, so never point at gated paths.

const A = (f: string) => `/client-showcase/${f}`;

export type Film = { label: string; video: string; poster: string };
export type Still = { src: string; thumb: string; alt: string };

const still = (name: string, alt: string): Still => ({
  src: A(`${name}.webp`),
  thumb: A(`${name}-sm.webp`),
  alt,
});

const film = (name: string, label: string): Film => ({
  label,
  video: A(`${name}.mp4`),
  poster: A(`${name}-poster.webp`),
});

export const CINEFLOW_FILMS: Film[] = [
  film("cineflow-wildrose", "Wildrose"),
  film("cineflow-crestmont", "Crestmont"),
];

export const ACTFLOW_FILMS: Film[] = [
  film("actflow-blueheron", "Blue Heron"),
  film("actflow-kolter", "Kolter Homes"),
];

export const LISTING_STILLS: Still[] = [
  still("listing-22", "Townhome exterior and front walk"),
  still("listing-06", "Kitchen with island and pendant lights"),
  still("listing-11", "Open living area into the kitchen"),
  still("listing-07", "Kitchen with stainless appliances"),
  still("listing-10", "Living room with balcony doors"),
  still("listing-17", "Primary bathroom with double vanity"),
];

export type SpecHome = { label: string; film: Film; stills: Still[] };

export const SPEC_HOMES: SpecHome[] = [
  {
    label: "Artisan Circle",
    film: film("specplus-artisan", "Artisan Circle"),
    stills: [
      still("spec-artisan-01", "Kitchen, virtually staged"),
      still("spec-artisan-02", "Great room, virtually staged"),
      still("spec-artisan-03", "Dining, virtually staged"),
      still("spec-artisan-05", "Breakfast nook, virtually staged"),
      still("spec-artisan-06", "Primary bedroom, virtually staged"),
      still("spec-artisan-08", "Covered patio, virtually staged"),
    ],
  },
  {
    label: "Palatka Street",
    film: film("specplus-palatka", "Palatka Street"),
    stills: [
      still("spec-palatka-01", "Kitchen, virtually staged"),
      still("spec-palatka-02", "Living room, virtually staged"),
      still("spec-palatka-03", "Dining and kitchen, virtually staged"),
      still("spec-palatka-05", "Office, virtually staged"),
      still("spec-palatka-06", "Primary bedroom, virtually staged"),
      still("spec-palatka-08", "Covered patio, virtually staged"),
    ],
  },
  {
    label: "Cresswind DeLand",
    film: film("specplus-cresswind", "Cresswind DeLand"),
    stills: [
      still("spec-cresswind-01", "Living room, virtually staged"),
      still("spec-cresswind-03", "Kitchen, virtually staged"),
      still("spec-cresswind-04", "Kitchen and living, virtually staged"),
      still("spec-cresswind-05", "Family room, virtually staged"),
      still("spec-cresswind-06", "Office, virtually staged"),
      still("spec-cresswind-07", "Primary bedroom, virtually staged"),
    ],
  },
];

// PlanMatch: one tab per builder. The second builder asked not to be named,
// so its tab, plan labels, and file names stay generic ("cc" = confidential
// client). Do not add the builder or plan names anywhere in this repo.
export type PlanSet = { label: string; stills: Still[] };
export type PlanBuilder = { label: string; note?: string; plans: PlanSet[] };

const COVENTRY_STILLS: Still[] = [
  still("planmatch-coventry-ext-twilight", "Front exterior at twilight"),
  still("planmatch-coventry-ext-sunset", "Front exterior at sunset"),
  still("planmatch-coventry-ext-corner", "Corner exterior at sunset"),
  still("planmatch-coventry-ext-day", "Front exterior in daylight"),
  still("planmatch-02-living-dining", "Living and dining"),
  still("planmatch-04-kitchen", "Kitchen"),
  still("planmatch-04-living-dining-kitchen", "Living, dining, and kitchen"),
  still("planmatch-03-kitchen-dining", "Kitchen and dining"),
  still("planmatch-05-master-bedroom", "Primary bedroom"),
  still("planmatch-06-secondary-bedroom", "Secondary bedroom"),
  still("planmatch-07-office", "Office"),
  still("planmatch-08-bathroom", "Bathroom"),
];

const ccPlan = (n: number): PlanSet => ({
  label: `Plan ${n}`,
  stills: [
    still(`planmatch-cc-p${n}-ext`, `Plan ${n} front exterior`),
    ...["01", "02", "03", "04", "05", "06", "07"].map((k, i) =>
      still(`planmatch-cc-p${n}-${k}`, `Plan ${n} interior ${i + 1}`),
    ),
  ],
});

export const PLANMATCH_BUILDERS: PlanBuilder[] = [
  { label: "Coventry", plans: [{ label: "Coventry", stills: COVENTRY_STILLS }] },
  {
    label: "Confidential client",
    note: "Five plans with no model, built in 3D and delivered staged. Builder name withheld.",
    plans: [1, 2, 3, 4, 5].map(ccPlan),
  },
];

// Premium Photography: Toll Brothers model homes, one tab per region. Picked
// from the Toll Brothers Dec 15, 2026 meeting site (its curated photos/toll
// set plus three frames from the Carolinas and Tennessee galleries), encoded
// at 1600px with a 960px thumb. Labels name the model and city only.
export type PremiumSet = { label: string; note?: string; stills: Still[] };

const TOLL_NOTE = "Model homes photographed for Toll Brothers.";

export const PREMIUM_SETS: PremiumSet[] = [
  {
    label: "Texas",
    note: TOLL_NOTE,
    stills: [
      still("premium-texas-01", "Twilight exterior, Vivia model, Austin"),
      still("premium-texas-02", "Twilight exterior, Heidelberg model, Dallas-Fort Worth"),
      still("premium-texas-03", "Great room into the kitchen, Florian model, Dallas-Fort Worth"),
      still("premium-texas-04", "Living room with a view, Vivia model, Austin"),
      still("premium-texas-05", "Two story living room, Vanquish model, Houston"),
      still("premium-texas-06", "Dining room, Stelvio model, Houston"),
      still("premium-texas-07", "Curved staircase, Pampa model, Dallas-Fort Worth"),
      still("premium-texas-08", "Family room, Caitlin model, Houston"),
    ],
  },
  {
    label: "Florida",
    note: TOLL_NOTE,
    stills: [
      still("premium-florida-01", "Twilight exterior, Seaglass model, Boca Raton"),
      still("premium-florida-02", "Twilight exterior, Killian model, Jacksonville"),
      still("premium-florida-03", "Great room with loft, Seaglass model, Boca Raton"),
      still("premium-florida-04", "Living room into the kitchen, Killian model, Jacksonville"),
      still("premium-florida-05", "Two story living and dining, Nautilus model, South Florida"),
      still("premium-florida-06", "Dining room, Bianca Elite model, Lakewood Ranch"),
      still("premium-florida-07", "Kitchen and dining, Hutchinson model, North Florida"),
      still("premium-florida-08", "Living room, Bianca Elite model, Lakewood Ranch"),
    ],
  },
  {
    label: "Carolinas and Tennessee",
    note: TOLL_NOTE,
    stills: [
      still("premium-carolinas-01", "Twilight exterior, Liora model, Franklin"),
      still("premium-carolinas-02", "Twilight exterior, Halstead model, Raleigh"),
      still("premium-carolinas-03", "Two story great room, Kendrick model, Raleigh"),
      still("premium-carolinas-04", "Living room into the kitchen, Liora model, Franklin"),
      still("premium-carolinas-05", "Dining room, Halstead model, Raleigh"),
      still("premium-carolinas-06", "Kitchen, Dilworth model, Raleigh"),
      still("premium-carolinas-07", "Bedroom, Kendrick model, Raleigh"),
      still("premium-carolinas-08", "Outdoor living at twilight, Liora model, Franklin"),
    ],
  },
];

// ModelMatch: the vacant and staged pairs from the Toll Brothers Dec 15
// meeting site, 1920x1080 so the slider halves line up. The staged frames
// carry the virtual staging disclaimer. Only Perry Homes is named.
export type StagingPair = { label: string; credit: string; before: string; after: string };

const pair = (name: string, label: string, credit: string): StagingPair => ({
  label,
  credit,
  before: A(`modelmatch-${name}-before.webp`),
  after: A(`modelmatch-${name}-after.webp`),
});

export const MODELMATCH_PAIRS: StagingPair[] = [
  pair("greatroom", "Great room", "Perry Homes, Texas."),
  pair("living", "Living and kitchen", "DIG sample."),
  pair("bedroom", "Bedroom", "DIG sample."),
];

// Moments: the vertical close ups shown on /services/moments (already public).
export const MOMENTS_STILLS: Still[] = [
  { src: "/showcase/moments-hood-2.webp", thumb: "/showcase/moments-hood-2.webp", alt: "Range hood close up" },
  { src: "/showcase/moments-faucet-1.webp", thumb: "/showcase/moments-faucet-1.webp", alt: "Kitchen faucet close up" },
  { src: "/showcase/moments-fireplace-1.webp", thumb: "/showcase/moments-fireplace-1.webp", alt: "Fireplace close up" },
  { src: "/showcase/moments-fridge-1.webp", thumb: "/showcase/moments-fridge-1.webp", alt: "Refrigerator close up" },
  { src: "/showcase/moments-bath-1.webp", thumb: "/showcase/moments-bath-1.webp", alt: "Bathroom close up" },
];

export const DIGDESK_SHOT = "/mm-deck/digdesk-dashboard.jpg";
