# DIG 2026 — daviesimaging.com Rebuild
### Claude Code Project Brief

---

## Project Overview

Davies Imaging Group (DIG) rebuilt `daviesimaging.com` from scratch as a Next.js site deployed on Vercel. This was a complete clean-slate build — nothing was carried over from the old Webflow site structurally. All decisions, architecture, copy direction, and design patterns are documented in this file.

**This site is LIVE in production.** The Next.js/Vercel build serves `daviesimaging.com` today. Webflow is no longer in the picture. Changes merged to `main` deploy straight to the production site, so treat every merge as a public change.

**Canonical host is `https://www.daviesimaging.com`.** The apex (`daviesimaging.com`) 307-redirects to `www` at the Vercel domain layer. Anything that emits an absolute URL must use the `www` host or it will point at a redirect. `SITE_URL` in `src/lib/seo.ts` is the single source of truth and `metadataBase` derives from it — never hardcode the domain anywhere else.

**Platform:** Next.js 14+ (App Router) + Tailwind CSS + Framer Motion + Vercel
**Builder:** Claude Code — sole implementer, no other developer involved
**Design reference:** Terminal Industries (`https://terminal-industries.com`) — analyzed in detail below

---

## Current Build Status

> Most entries below were written in April 2026 and describe the state at that
> time. Items added later carry their own date. Verify against the code before
> relying on any specific claim here.

### Done
- Full homepage: HeroVideo (parallax + placeholder tiles), StatsStrip (animated counters), all sections with RevealOnScroll
- `EditableContent` inline editing system — slot-based, persists to Neon Postgres
- `DynamicImage` and `ParallaxBackground` — pull images from `site_assets` table
- Admin panel (`/admin`) — media library, gallery curation, digital assets, image slot assignment
- Contact form pipeline — Slack + Resend email + Mailchimp, all live and tested
- Email capture modal — 30-second timer, Mailchimp subscribe (correct endpoint: `us17.list-manage.com/subscribe/post`)
- Footer — Mailchimp subscribe form (same correct endpoint), social links, mobile accordion columns
- Sanity blog — live at `/blog`
- All routes scaffolded and live on main (production)
- Nav renamed and restructured (see Nav section below)
- StatsStrip rebuilt with editorial Cormorant numerals (see StatsStrip section below)
- All service, program, gallery, about, and markets pages complete with consistent styling
- Eyebrow breadcrumb hierarchy implemented across all child pages
- `DarkSection` + `DarkSectionBg` — animated radial glow with scroll-linked drift and scale pulse; applied site-wide
- `EditableTextContent` eyebrow support — `eyebrowDefault` prop adds an editable Eyebrow field to admin panel
- Gallery context sections — all 4 pages refactored: eyebrow + body now editable; single-column `max-w-3xl` layout
- Homepage module order — DigDeskPlatform appears before HowItWorks
- Homepage hero CTAs — "Book a Strategy Call" → `/contact` + "See Our Work" → `/gallery`
- RegionMap hover card — sticky 160ms hide timer; card is clickable; `/markets/region` links
- Button alignment — `sm:items-center` added to all service, program, and hero flex rows
- StatsStrip — eyebrow is `text-accent`; H2 "Spec+ Listing Media Package" added
- BuilderLogoStrip marquee — removed `loading="lazy"` to fix seam gap in looping animation
- Sitemap — `src/app/sitemap.ts` generates `/sitemap.xml` at build time; static routes + dynamic Sanity blog posts
- ModelMatch showcase — password-gated static app at `/modelmatch-demo` (see ModelMatch Showcase section below)
- **DNS cutover complete** — `daviesimaging.com` serves the Next.js/Vercel build; Webflow retired
- **SEO + AI indexing foundations (August 2026)** — robots.txt, JSON-LD structured data, per-post canonicals, `/llms.txt`, RSS feed (see SEO and AI Indexing section below)

### In Progress / Pending
- Hero video tiles — placeholder gradients, needs real MP4 footage from DIG shoots
- `RevealOnScroll` — currently uses IntersectionObserver; upgrade to Framer Motion `useInView` for smoother WAAPI animations
- Image slots — most sections have `DynamicImage` / `ParallaxBackground` wired up but no images assigned yet
- Gallery curation — admin tool built, actual image ingestion from Dropbox pending
- Phoenix, AZ geo-targeted landing page (listing + ModelMatch virtual staging, for paid ad campaigns)
- Market pages exist (see Removed/Notes below); pins on Our Markets link to them. Next: local photos, builder names and testimonials per market.
- Resources and Education section
- digDojo photography training platform (see full spec below)
- `ADMIN_PASSWORD` env var — set in Vercel dashboard (currently only in `.env.local`)

### Removed
- **FrameFlow Studio page (`/programs/frameflow`) removed 13 November 2026 at Chad's direction.** It and every old URL that pointed to it redirect to `/programs/digdesk`. Sections below that describe it are historical. The name still appears as plain text on Contact, Get Started, Careers and the capabilities deck.
- **Pricing page (13 Nov 2026):** `/pricing` publishes the 2026 rate sheet (source: "DIG Homebuilder Rates 2026" PDF from Chad). All figures live in `src/app/pricing/page.tsx`; when rates change, update the tables, the FAQ answers and the schema offers together. Linked from the footer, the Programs index, digDesk, sitemap and llms.txt.
- **Removed 12 November 2026 at Chad's direction**, each with a redirect in `next.config.ts`: Builder Types (`/markets/type`), Regional Partnerships (`/programs/regional-partnerships`), the Gallery index (`/gallery`, now goes to `/gallery/models`), `/welcome-back`, and the campaign pages `frameflow-demo`, `frameflow-sell-faster` and `modelmatch-trial-info`. Sections below that describe them are historical. `/privacy` was on the same list but is held: it is the full privacy policy that ad lead forms point to.
- **Market pages (12 Nov 2026):** one page per market at `/markets/{slug}`, 29 in all (Nashville, Lehigh Valley and Gettysburg added 13 Nov 2026), built by `src/components/MarketPage.tsx` from `src/lib/markets.ts` (also the source for the map pins, `MarketDirectory`, sitemap and llms.txt). Each page is the homepage told for one metro: film hero with a local headline, a Coverage section, the Lead/Launch/List chapters, local FAQ and Service/FAQ schema with `areaServed` set to the city. `areas` (submarkets) in the data file are Claude's lists and need Chad's confirmation. Image slot per market: `markets-{slug}-hero-img`. To rank, each page still needs local proof: photos shot there, builder and community names, a local testimonial.
- **Customer stories in Sanity (12 Nov 2026):** document type `customerStory` (`src/sanity/schemas/customerStory.ts`): person, builder, market, topics, video (YouTube ID, short cuts), interview questions and answers, and pull quotes with stable ids. Queries in `src/sanity/queries.ts` only return stories with `approved == true` and drop quotes marked `hold`. Not done yet: no documents exist, the pages still read `src/data/testimonials.ts`, there is no story page, and the hosted studio needs `npx sanity deploy` to show the type.
- **Coming-soon markets (13 Nov 2026):** `comingSoonMarkets` in `src/lib/markets.ts` (Spokane, Bend, Eugene, Missoula, Chattanooga, Blairsville, Asheville, Greenville). Hollow dashed pins on the map and unlinked "Coming soon" rows in `MarketDirectory`. Not counted in the 29, no pages, not in the sitemap. They are there because Hayden Homes and Brown Haven Homes are being onboarded; do not name those two builders on the site until DIG has shot for them.
- **Navbar (12 Nov 2026):** charcoal to match the footer. `theme-dark` on the header and mobile drawer, with `--bg-surface` overridden to `#18181A` so the dropdowns match. Light logo.
- **Footer (12 Nov 2026):** charcoal `#18181A` with `theme-dark`, newsletter form inside the brand column. No Careers, FrameFlow Studio or Premium Video links. Links column has "Try ModelMatch Free" to `/modelmatch-datalibrary`.
- **Who We Help (`/markets/role`) and its four role pages** were removed in November 2026 at Chad's direction. The URLs redirect to `/about`. Sections below that still describe By Role or persona pages are historical.

- **Testimonial landing pages (8 Dec 2026):** `/sell-specs-faster`, `/sales-team-results`, `/hands-off-shoots` and `/easy-ordering`, one per cold-email audience, all rendered by `src/components/landing/TestimonialLanding.tsx` from `src/data/landingPages.ts` (brief: "Landing Pages - Build Brief 2026-12-05"). No site nav or footer (`CHROMELESS_PREFIXES`), `noindex`, not in the sitemap. Quotes come from `src/data/testimonials.ts` by id. `src/lib/campaign.ts` keeps the four UTM tags on every link, passes them to the trial embed URL and the `/contact` demo request, and fires `video_play`, `trial_form_start`, `trial_form_submit` and `demo_request_submit`. Still waiting on: the 30 second digDesk recording (set `DIGDESK_RECORDING`) and Chad's OK plus hosting for the vertical testimonial clips (`heroClip`). On these pages: no street addresses or community names, reach claim is "30+ markets", staging price is "$25 an image".

### Do Not Touch
- `main` is production. Merging deploys to the live public site. Branch and open a PR; Chad merges.
- Never hardcode the domain. Import `SITE_URL` from `src/lib/seo.ts`.

---

## Webflow Sites (retired — historical reference only)

Webflow no longer serves any DIG traffic. These sites are kept only as a
content archive. Do not modify them and do not treat them as production.

| Site | ID | Status |
|---|---|---|
| DIG 2025 | `68596ef61365cb1c678a0e7f` | Retired — was production until the Vercel cutover |
| DIG 2026 (copy) | `69c2fb1c74ba5d998f92ab1c` | Abandoned — Next.js replaced this |

---

## Team Context

| Person | Role | Notes |
|---|---|---|
| Chad Davies | CEO / Owner | Decision maker, based in Texas |
| Nicole | Marketing Director | Content strategy lead (via House of Influence LLC) |
| Andrew Brouillard | Web Designer | Assigned on Asana tasks; currently slow to execute |
| Hoang | Zoho Analytics Dev | Mexico team — not involved in this project |
| Dani Martinelli | Director of Accounts | Not involved in this project |
| Thomas Brigantino | Director of Production Ops | Not involved in this project |

**No em dashes in any written content.** This is a standing preference from Chad.

---

## Design Decisions and Styling Rules

These are resolved decisions. Do not re-litigate them without explicit instruction from Chad.

---

### Navigation

> **November 2026: Solutions menu is organised by stage (on the `homepage-rebuild`
> branch, not yet live).** Three columns answer "what am I trying to do":
> **Lead** (pre-sell before it is built: PlanMatch, CineFlow, ActFlow),
> **Launch** (model homes and amenities: Premium Photography, Premium Video,
> CineFlow, ActFlow, Moments), **List** (spec homes for sale: Spec+, Listing
> Photography, ModelMatch, FrameFlow). Stage placement is Chad's (Nov 2026). A
> product that serves two stages is listed under both; there is no separate
> Flow column. Each
> product keeps a single page. The service lines
> (Production, Flow, Match, and "+" hybrids) live in the product names, not in
> a menu. Matterport has no page of its own: it is part of Premium and Listing,
> and `/services/matterport` redirects to `/services/premium`. Not public yet,
> so keep off the site: digDAM, the BuildPro partnership. Market count is 29
> (Chad, 13 Nov 2026: added Nashville, TN (Toll Brothers, Franklin; East region, along with all of
> Tennessee, Mississippi and Alabama on the map), Lehigh
> Valley, PA (Tuskes Homes) and Gettysburg, PA (S&A Homes, Biglerville). It was
> 26 the day before).

| Label | Slug | Notes |
|---|---|---|
| Gallery | (dropdown) | Renamed from "Results" / was "Work" |
| Gallery > Models | `/gallery/models` | Nav label: "Models" |
| Gallery > Listings | `/gallery/listings` | Nav label: "Listings" |
| Gallery > Amenities | `/gallery/amenities` | — |
| Gallery > Lifestyle | `/gallery/lifestyle` | — |
| Services | (dropdown) | Unchanged |
| Programs | (dropdown) | Renamed from "Offerings" |
| Markets | (dropdown) | Unchanged |

**Mobile nav rules:**
- "Get Started" pill is always visible in the header (beside the hamburger), never hidden behind the drawer
- "Log In to digDesk" is NOT in the mobile drawer — digDesk is not mobile optimized
- Footer CTA text is "Get in Touch" (links to `/contact`), NOT "Book a Strategy Call"
- Footer columns collapse to accordions on mobile (Framer Motion AnimatePresence)

---

### Eyebrow Component (`Eyebrow.tsx`)

The `Eyebrow` component detects a "Parent / Child" pattern and renders with visual hierarchy automatically. No page-level changes needed — just pass the string.

```tsx
<Eyebrow dark>Gallery / Model Homes</Eyebrow>
<Eyebrow>Services / Premium Photography</Eyebrow>
```

**Rendering rules:**
- Parent: `text-white/60` (dark) or `text-text-muted` (light). Was `text-white/35`, which failed contrast (November 2026)
- Separator " / ": `text-white/35` (dark) or `text-border-light` (light)
- Child: `text-accent-dark-hover` (dark) or `text-accent` (light)
- Same line — do NOT stack parent and child vertically

**Every child page hero must use this format.** Mapping:
- Gallery pages: `Gallery / [Page Name]`
- Services pages: `Services / [Page Name]`
  *(Note: nav label is "Services" but user prefers "Solutions" as eyebrow — use `Solutions / [Page Name]`)*
- Programs pages: `Programs / [Page Name]`
- About sub-pages: `About / [Page Name]`
- Markets sub-pages: `Markets / [Page Name]`

---

### Page Hero Sections

**ALL heroes are LEFT-JUSTIFIED.** No centered heroes anywhere on the site. This was a firm decision made April 2026 — do not re-introduce `text-center`, `mx-auto` on subheads, or `justify-center` on CTA rows in hero sections under any circumstances.

**Standard hero container:**
```tsx
<section className="bg-bg-dark py-28 text-text-light">
  <div className="mx-auto max-w-4xl px-6">
    <RevealOnScroll>
      <Eyebrow dark>Parent / Page Name</Eyebrow>
      <EditableHero
        slotId="page-slug-hero"
        headlineDefault="Headline with <strong>bold word</strong>."
        subheadDefault="Subhead copy as plain text."
      />
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link href="/contact" className="rounded-full bg-accent px-8 py-3 text-sm font-semibold text-white ...">
          Primary CTA
        </Link>
        <Link href="..." className="text-sm font-medium text-text-muted ...">
          Secondary link &rarr;
        </Link>
      </div>
    </RevealOnScroll>
  </div>
</section>
```

**Hero subhead standard:** Always `text-xl leading-relaxed text-text-muted` with `max-w-2xl` — never `text-lg`, never `mx-auto`, never Cormorant italic `lead-text`.

**Hero background:** Always `bg-bg-dark` with `text-text-light`. Hero sections are never white/light.

**Hero height:** no forced minimum. Use `py-28` and let the content set the height. The old `min-h-[60vh]` left an empty band under short heroes and was removed site-wide (November 2026).

---

### Dark-primary pages (November 2026, `homepage-rebuild` branch)

Chad's direction: dark is the primary look. Contact, Get Started and FAQ are
fully dark. Wrap a page in `<div className="theme-dark">` and the light tokens
flip (rules at the end of `globals.css`), so the page keeps its normal classes.
Put `theme-light` on one element inside to flip it back, for a featured card.
Chad's rule (12 Nov 2026): short pages are fully dark, so a dark/light/dark
sandwich never shows on one screen. Long pages keep light body sections so
readers have white space to take in more. Fully dark now: Contact, Get Started,
FAQ, Markets index, Builder Types, Our Markets (`<RegionMap dark />`), Careers,
Programs index, Gallery index, and the two careers application forms. Rough cutoff used: under about 2.5 screens tall.
Light backgrounds are `--bg-surface` #FFFFFF (pure white) and `--bg-light`
#F8F6F3 (warm off-white, alternating sections and the footer).

---

### Final CTA Sections

All "final CTA" closing sections (bottom of every page) must use `bg-bg-dark`. Never white, never `bg-bg-light`. The dark treatment creates a consistent visual bookend across all pages.

```tsx
<section className="bg-bg-dark py-24 text-text-light">
  <div className="mx-auto max-w-3xl px-6 text-center">
    <Eyebrow dark>Label</Eyebrow>
    <h2 className="text-text-light">Headline with <strong>emphasis</strong>.</h2>
    <p className="mx-auto mt-5 max-w-xl text-text-muted">Supporting copy.</p>
    <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
      <Link href="/contact" className="rounded-full bg-accent px-8 py-3 text-sm font-semibold text-white ...">
        Primary CTA
      </Link>
    </div>
  </div>
</section>
```

---

### H4 / H5 Global Styles

H4 and H5 are **not** uppercase or accent-colored in `globals.css`. They are neutral card-heading defaults. The old uppercase/bold/accent treatment was visually aggressive and competed with the Eyebrow component.

```css
h4 { font-family: var(--font-body); font-size: 1.0625rem; font-weight: 600; line-height: 1.4; color: var(--text-dark); }
h5 { font-family: var(--font-body); font-size: 0.9375rem; font-weight: 600; line-height: 1.4; color: var(--text-dark); }
```

Do not add `uppercase`, `tracking-wider`, or accent color to h4/h5 in globals.css.

---

### Dark Cards (on `bg-bg-dark` sections)

```tsx
<div className="rounded-xl border border-white/10 bg-white/5 p-6">
  <h4 className="text-text-light">Card Title</h4>
  <p className="mt-2 text-sm leading-relaxed text-text-muted">Card body.</p>
</div>
```

Use `border-white/10 bg-white/5` — not opaque dark colors. The subtle transparency maintains visual depth.

**Contrast on dark (November 2026):** `text-text-muted` and `text-accent` are re-pointed to lighter values inside any `bg-bg-dark` section by rules at the end of `globals.css`, so the same classes stay readable on both backgrounds. Do not use `text-white/30` to `/50` for text anyone needs to read; `text-white/60` is the floor.

---

### StatsStrip

**Current stats (as of April 2026):**
| Value | Label | Sublabel |
|---|---|---|
| 48 hrs | Spec+ Delivery | Shoot to published assets |
| 14 days | Faster to Sold | Avg. DOM reduction with DIG assets |
| $600 | Complete Package | Photography, staging, and video |

**Treatment:** Large editorial Cormorant numerals (`text-[5.5rem]` on desktop), `h-px w-12 bg-accent` rule below each number, Noto Bold uppercase label, muted descriptor. Three columns with `divide-x divide-white/8` hairlines. No circles, no rings, no SVG progress indicators.

**Animation:** IntersectionObserver + `requestAnimationFrame` count-up. Ease-out cubic (`1 - (1-progress)^3`). Duration 1800ms. Triggers once on scroll-enter.

---

### Product pages built on `ProductPage` (November 2026, `homepage-rebuild` branch)

PlanMatch, Moments, CineFlow and ActFlow each have a page at `/services/{slug}`,
all rendered by `src/components/ProductPage.tsx` from a plain config object in
the page file. Add or change a product there, not by copying a page.

- Slot ids derive from the slug: `services-{slug}-hero`, `-intro`, `-cta` for
  text and `services-{slug}-{id}-img` for images.
- `DynamicImage` takes `defaultSrc` (a local image shown until an admin assigns
  one) and `hideWhenEmpty` (visitors see nothing for an empty slot; admins see
  the placeholder so they can fill it). The stills section on a product page
  hides itself until at least one slot has an image.
- Nav, footer and homepage link to these pages, not to `/services/showcase#...`.

---

### Premium Photography

Premium Photography is an **umbrella** covering three distinct shoot types ordered separately. It is NOT a bundled package with deliverables. Do not list deliverables as a grid.

The three shoot types are:
1. **Model Home Photography** — room-by-room coverage, architectural detail, twilight exteriors, finish work
2. **Amenity Photography** — pools, clubhouses, fitness centers, trails — scheduled independently from model home shoots
3. **Lifestyle Photography** — talent-driven, casting/styling/art direction by DIG production team

Each shoot type gets its own card with a link to the relevant gallery page.

---

### Landing Pages (Geo-Targeted)

Geo-targeted ad landing pages live at `/lp/[market-slug]` (e.g. `/lp/phoenix-az`). These are outside the main nav and designed for paid traffic. They should not appear in the site navigation.

**Phoenix, AZ page:** Push listing photography services and ModelMatch virtual staging. Conversion goal is contact form / strategy call.

---

### Eyebrow Naming Conventions (resolved)

These are the exact eyebrow strings to use on each page. Do not deviate.

| Page | Eyebrow string | dark prop |
|---|---|---|
| `/about` | `About / Why We Exist` | yes |
| `/about/how-we-do-it` | `About / How We Do It` | yes |
| `/markets/role` | `About / Who We Help` | yes |
| `/markets/region` | `About / Our Markets` | no (light bg) |
| `/markets/type` | `About / Builder Types` | yes |
| `/gallery/models` | `Gallery / Models` | yes |
| `/gallery/listings` | `Gallery / Listings` | yes |
| `/gallery/amenities` | `Gallery / Amenities` | yes |
| `/gallery/lifestyle` | `Gallery / Lifestyle` | yes |
| `/services/premium` | `Solutions / Premium Photography` | yes |
| `/services/listing` | `Solutions / Listing Photography` | yes |
| `/services/video-production` | `Solutions / Premium Video` | yes |
| `/services/virtual-staging` | `Solutions / ModelMatch` | yes |
| `/services/virtual-video` | `Solutions / FrameFlow` | yes |
| `/services/planmatch` | `Solutions / PlanMatch` | yes |
| `/services/moments` | `Solutions / Moments` | yes |
| `/services/cineflow` | `Solutions / CineFlow` | yes |
| `/services/actflow` | `Solutions / ActFlow` | yes |
| `/programs/frameflow` | `Programs / FrameFlow Studio` | yes |
| `/programs/spec-plus` | `Programs / Spec+` | yes |
| `/programs/digdesk` | `Programs / digDesk` | yes |
| `/programs/regional-partnerships` | `Programs / Regional Partnerships` | yes |

**Note:** The nav label is "Solutions" but the top-level section is `src/app/services/`. Eyebrows use "Solutions" (the user-facing label), not "Services" (the directory name).

---

### Product and Feature Naming (resolved)

Consistent capitalization and formatting across all copy and UI:

| Name | Correct format | Notes |
|---|---|---|
| digDesk | `digDesk` | lowercase "d", capital "D" — never "DigDesk" or "Digdesk" |
| FrameFlow Studio | `FrameFlow Studio` | two words, both capitalized — never "Frameflow" |
| ModelMatch | `ModelMatch` | one word, camel case — never "Model Match" |
| Spec+ | `Spec+` | capital S, plus sign — never "Spec Plus" or "spec+" |
| CineFlow | `CineFlow` | one word, camel case. Was "Cinematic" until November 2026 — do not use the old name |
| ActFlow | `ActFlow` | one word, camel case. Virtual talent video. Was "TalentMatch" — never "Active Flow" or "ActiFlow" |
| PlanMatch | `PlanMatch` | one word, camel case |
| Moments | `Moments` | keeps its name |
| Premium Video | `Premium Video` | nav label for the Video Production page (`/services/video-production`) |
| DIG | `DIG` | always all-caps — never "Dig" |
| Davies Imaging Group | full name on first reference per page, then "DIG" |

**No em dashes** anywhere in copy or UI. Use commas, colons, or line breaks instead.

---

## Architectural Decisions

These are resolved engineering decisions. Do not change the pattern without explicit instruction.

---

### Server / Client Component Boundary

Next.js App Router enforces a hard rule: **functions cannot be passed from Server Components to Client Components**. Only serializable values (strings, numbers, plain objects, arrays) can cross the boundary.

**Problem this caused:** The agent-generated `EditableContent` hero pattern used a render prop (`children` as a function), which broke prerendering on all 16 pages that had `export const metadata`.

**Resolved pattern — `EditableHero` wrapper:**

```tsx
// src/components/EditableHero.tsx — "use client"
// Contains the render function client-side.
// Server Component pages import this and pass only plain strings.

<EditableHero
  slotId="page-slug-hero"
  headlineDefault="Headline with <strong>bold</strong>."
  subheadDefault="Plain text subhead."
/>
```

**Rule:** Any component that uses a render prop or passes a function as a prop MUST be a Client Component and must be wrapped so that Server Component pages only pass serializable props. Never add render props directly to components used from Server Component pages.

**Admin editing components and their correct usage:**

| Component | Type | Usage |
|---|---|---|
| `EditableContent` | `"use client"` | Used directly in Client Component pages, or wrapped |
| `EditableHero` | `"use client"` | Wrapper for hero sections — safe from Server Components |
| `DynamicImage` | `"use client"` | Safe to import from Server Components (props are serializable) |
| `AdminSiteOverlay` | `"use client"` | Mounted once in root layout |

---

### Admin Editing System

Two separate systems for admin editing:

**1. Text editing (`EditableContent` / `EditableHero`)**
- Slot-based. Each editable section has a unique `slotId`.
- Content stored in Neon Postgres via `/api/site-content`.
- Admin sees edit UI when logged in via `sessionStorage` key `dig-admin-auth`.
- Hero sections use `EditableHero` (Server Component safe).
- Other sections can use `EditableContent` directly if the page is a Client Component.

**2. Image editing (`DynamicImage` + `AdminSiteOverlay`)**
- Each image slot has a unique `slotId` via `data-slot` attribute.
- `AdminSiteOverlay` (mounted in root layout) detects clicks on `[data-slot]` elements when admin mode is enabled.
- Images stored in Neon Postgres `site_assets` table, files in Vercel Blob.
- Slot naming convention: `{page-prefix}-{description}` e.g. `services-premium-hero-img`

**Server-side auth (November 2026):** The `/admin` login gate is client-only, so every API route that writes data or returns admin-only data must authenticate the request itself.
- Server: call `requireAdmin(req)` from `src/lib/adminAuth.ts` at the top of the handler (`const denied = requireAdmin(req); if (denied) return denied;`). It checks the `x-admin-key` header against `ADMIN_PASSWORD` and fails closed (503) when the env var is unset.
- Client: call admin routes with `adminFetch` from `src/lib/adminClient.ts`, which adds the header from the tab's sessionStorage. For `@vercel/blob` client uploads, pass `clientPayload: getAdminKey()`.
- Public on purpose: the GET handlers the live site reads (`site-content`, `site-assets`, `gallery`, `gallery/batch`, `gallery/curate`, `media/metadata`, `event-gallery`) and `POST /api/contact`.
- `POST /api/subscribe` (newsletter signup, 16 Nov 2026) is also public, and is guarded by the invisible captcha instead: Vercel BotID (`checkBotId()` in the route, the route listed in `initBotId` in `src/instrumentation-client.ts`, `withBotId` in `next.config.ts`), plus a honeypot and a timing check. The footer form and `EmailCaptureModal` post to it through `src/lib/useSubscribe.ts`. They no longer post to Mailchimp's `list-manage.com` URL; do not put that URL back in a form. A route that calls `checkBotId()` must be listed in `initBotId` or real visitors get blocked.
- Any new route under `src/app/api` that is not one of those public reads must use `requireAdmin`.
- `POST /dreamfinders-2027/log` (3 Dec 2026) is gated by the presentation's sign-in cookie instead of `requireAdmin`: it records what Sarah does in her version of the Dream Finders deck (slide views, numbers changed, Excel downloads) in the `dreamfinders_2027_activity` table. Its `GET` is admin only (`x-admin-key`, `?format=csv`).

**Slot ID naming convention:**
- Hero text: `{section}-{page}-hero` (e.g. `services-premium-hero`)
- Hero image: `{section}-{page}-hero-img`
- Content images: `{section}-{page}-{description}-img`

---

### Commit and Deploy Protocol

**Every change must be committed and pushed immediately after being made.** Do not batch uncommitted changes. The TEST branch auto-deploys to Vercel on every push — the user is reviewing the live TEST URL, not local files.

Workflow:
1. Make edit
2. `git add [file]`
3. `git commit -m "..."`
4. `git push origin TEST`

Never leave changes sitting uncommitted while asking the user to check the site.

---

### Directory Structure (current — do not rename without updating all references)

```
src/app/
  gallery/          # Was "work/", then "results/" — now "gallery/" — FINAL
    models/         # Was "model-homes/" — FINAL slug
    listings/       # Was "spec-homes/" — FINAL slug
    amenities/
    lifestyle/
  services/         # Directory name. Nav label = "Solutions". Eyebrow = "Solutions / X"
  programs/         # Was "offerings/" — FINAL
    frameflow/
    spec-plus/
    digdesk/
    regional-partnerships/
  markets/
    role/           # Eyebrow: "About / Who We Help"
    region/         # Eyebrow: "About / Our Markets"
    type/           # Eyebrow: "About / Builder Types"
  about/
    how-we-do-it/
  lp/               # Geo-targeted landing pages — NOT in nav
    phoenix-az/     # Pending build
```

**When renaming any slug:** Update (1) the directory, (2) all internal links via grep, (3) Nav.tsx, (4) Footer.tsx, (5) this file.

---

## digDojo — Photography Training Platform

### Overview

digDojo is DIG's free photography training platform. It serves as both an educational resource and a photographer acquisition funnel. The brand name is **digDojo** — one word, lowercase "d", capital "D" and "J".

**Goals:**
1. Train DIG's own field photographers on builder photography standards
2. Attract homebuilder marketing teams who want to improve in-house photography
3. Acquire new photographers into DIG's network
4. Position DIG as a thought leader in builder photography

---

### URLs

| Surface | URL |
|---|---|
| Main site entry point | `daviesimaging.com/education` |
| Dedicated subdomain | `dojo.daviesimaging.com` |

Both URLs should resolve to the same content. The subdomain is for direct traffic and ad campaigns targeting photographers.

---

### Access Model

| Content tier | Who sees it | Auth required |
|---|---|---|
| Module previews / teasers | Anyone | None |
| Full module content | Registered digDojo users | digDojo account (free) |
| digDojo bonus content | digDojo registered users | digDojo account |
| digDesk integration | Existing DIG clients | digDesk login (shared auth) |

**Registration is free.** No payment, no trial. Email + name to create an account.

**digDesk logins work on digDojo.** Existing DIG clients should be able to log into digDojo with their digDesk credentials. This requires shared auth against the same Neon DB — users table needs a `dojo_access` flag or role field. Do NOT build two separate user tables. Extend the existing users table.

---

### CMS

Sanity — same project as the blog (`5xi4v6mr`, dataset `production`). Add a new document type `dojoModule` to the Sanity schema. Do not create a separate Sanity project.

**`dojoModule` schema fields:**

| Field | Type | Notes |
|---|---|---|
| `title` | string | Module title |
| `slug` | slug | URL slug |
| `moduleNumber` | number | 1-6, controls sort order |
| `category` | string (enum) | `gear`, `camera-setup`, `photography`, `video`, `editing-photo`, `editing-video` |
| `excerpt` | text | Short description for index card |
| `coverImage` | image | Card thumbnail |
| `isFree` | boolean | If true, full content visible without login. If false, gated. |
| `body` | Portable Text | Full lesson content — supports H2-H4, bold, italic, images with captions, callout blocks |
| `exampleImages` | array of images | Gallery of example photos for this module |
| `publishedAt` | datetime | Sort + display |

---

### The 6 Modules

| # | Title | Slug | Category | Content status |
|---|---|---|---|---|
| 1 | Picking a Camera | `picking-a-camera` | `gear` | Not yet written |
| 2 | Setting Up Your Camera | `setting-up-your-camera` | `camera-setup` | Not yet written |
| 3 | Builder Photography 101 | `builder-photography-101` | `photography` | **TRANSCRIPT + FULL WRITTEN COURSE READY** — Google Doc |
| 4 | Builder Video 101 | `builder-video-101` | `video` | Not yet written |
| 5 | Editing Photos | `editing-photos` | `editing-photo` | Not yet written |
| 6 | Editing Videos | `editing-videos` | `editing-video` | Not yet written |

**Source doc:** `https://docs.google.com/document/d/1i85icbRb6J_KtIddS6gmUJ86109yqPTJc4pAOrjsjLo`
Google Doc ID: `1i85icbRb6J_KtIddS6gmUJ86109yqPTJc4pAOrjsjLo`

---

### Module 3: Builder Photography 101 — Content Outline

This module is fully written and ready to build. Source is Chad's recorded transcript, polished into a 5-part course. Content below is the complete outline — full text is in the Google Doc above.

**Course philosophy:** Homebuilder photography is not about artistic expression. It is about helping buyers understand the architecture, plan, flow, scale, and lifestyle promise of the home. Every decision supports clarity.

**5 parts:**

#### Part 1: Compression
- Stand back — middle of the street or across the street
- Reduces distortion, honors architecture, makes rooflines cleaner
- Foreground trees feel smaller, front elevation reads better
- "Compression is your best friend for exteriors. When in doubt, back up."
- Practice: shoot same home from 3 distances, compare

#### Part 2: Finding Center
- Not just the literal middle — visual balance of the composition
- Anchor on a center line: sink, island, fireplace, bathtub, front door, range hood
- Keep camera plumb and level — vertical lines stay vertical
- Asymmetrical rooms require interpretive balance (design skill, not just photography)
- "First find the axis, then build the frame."
- Practice: shoot kitchen 3 times — left of sink, on sink, right of sink

#### Part 3: Camera Height
- Sweet spot: between belly button and eye level
- Too low: lose visibility into room and adjacent spaces
- Too high: viewer feels like looking at a floor plan
- Kitchens: go slightly higher to see over countertop
- Lower angle = room feels bigger/taller, but blocks flow through furniture
- "Camera height should help the viewer understand the room, not just dramatize it."
- Practice: 3 shots of one kitchen at low / mid / elevated height

#### Part 4: Styling
- Often more than half the work on a model home shoot
- Spec homes: straighten faucets, open/close doors fully, tidy counters, align seating
- Model homes: move furniture and accessories, fluff pillows, restyle blankets, simplify tabletops
- 25 minutes preparing / 5 minutes shooting is normal — the magic is in the setup
- Style for clarity of plan, not artistic flourish
- "Style for clarity, not clutter. Style for plan, not props."
- Practice: 60-second pre-shoot scan (what's crooked, distracting, blocking, competing?)

#### Part 5: Time of Day
- Shoot front elevation when sunlight hits it evenly and attractively
- Avoid: backlit (sun behind house), midday overhead, too-late twilight (blue cast)
- Twilight sweet spot: 10-minute window after sunset — glow in sky, accurate colors, windows warm
- Street planning: shoot homes facing the sun first, come back for opposite side later
- "Do not just shoot when you arrive. Shoot when the light is right."
- Practice: scout neighborhood at different times, build routing plan

---

### daviesimaging.com/education — Philosophy Page

This page lives at `daviesimaging.com/education` on the main site. It is NOT the full digDojo platform — it is the entry/marketing page that explains what digDojo is and drives registration to `dojo.daviesimaging.com`.

**Page purpose:** Introduce digDojo, establish credibility, drive free registration.

**Page structure:**
1. Hero — "Learn to shoot homes the way builders want them shot." + registration CTA
2. What digDojo is — free training, written by DIG photographers, for anyone who shoots homes
3. Who it's for — DIG photographers, builder marketing teams, independent photographers
4. The 6 modules — preview cards (title + short description, locked icon on gated content)
5. Philosophy statement — builder photography is not art for art's sake; it is about clarity, plan, and buyer understanding
6. CTA — "Create your free digDojo account" → links to `dojo.daviesimaging.com/register`

This page uses the standard site design system (same nav, footer, Eyebrow, etc.).

---

### Site Structure

```
/education                          # digDojo index — module cards, registration CTA
/education/[slug]                   # Individual module page
/education/login                    # digDojo login (accepts digDesk credentials too)
/education/register                 # Free registration form
/education/account                  # User dashboard (progress, saved modules)
```

---

### Auth Architecture

- digDojo users stored in existing Neon DB — add `dojo_users` table or extend existing `users` table with `dojo_access boolean default true`
- digDesk users: check existing `users` table first — if found, grant dojo access without re-registration
- Session: JWT stored in cookie (not sessionStorage — needs to persist across dojo.daviesimaging.com subdomain)
- Registration flow: email + name + password → verify email → full access
- Login flow: email + password → check `users` table → if digDesk user, grant access → set cookie

**Cookie domain:** Set to `.daviesimaging.com` so the same session works on both `daviesimaging.com/education` and `dojo.daviesimaging.com`.

---

### Content Format (Phase 1 — written guides)

Each module page:
1. Hero with module number, title, cover image
2. What you'll learn (3-4 bullet points)
3. Body content via Sanity Portable Text (written guide)
4. Example photo gallery (DIG shoot examples)
5. Key takeaways
6. Next module CTA

Video content is Phase 2 — placeholder sections in the schema now, populate later.

---

### Photographer Acquisition Hook

At the bottom of every module, after the content:
- "Shoot for DIG" CTA — links to `/careers` or a dedicated photographer application form
- Copy: "Ready to put these skills to work? DIG is always looking for photographers in our 29 markets."
- This is the primary acquisition mechanism — people who complete the training are warm leads

---

## Typography System

**Source:** The Cormorant & Novo System (PDF framework, March 2026)
**Implemented** via inline site script `dig_2026_typography` (v2.0.0) in the DIG 2026 site header. Do not remove or duplicate this script.

> **Confirmed fonts:** Cormorant Garamond (Google Fonts) for major headings, Noto Sans (Google Fonts) for body and UI. Both are loaded via the site header script.

### Full type hierarchy

| Level | Element | Font | Size | Weight | Notes |
|---|---|---|---|---|---|
| H1 (Hero) | `h1` | Cormorant Garamond | 3rem / 48px | 600 SemiBold | line-height 1.1, letter-spacing -0.01em |
| H2 (Section) | `h2` | Cormorant Garamond | 2.25rem / 36px | 500 Medium | line-height 1.2 |
| H3 (Sub-heading) | `h3` | Cormorant Garamond | 1.75rem / 28px | 400 Regular | line-height 1.3 |
| Lead / Subheading | `.lead-text` | Cormorant Garamond | 1.25rem / 20px | 400 Italic | line-height 1.5 — short intro statements only, never full paragraphs |
| H4 (Card heading) | `h4` | Noto Sans | 1.0625rem / 17px | 600 SemiBold | NO uppercase, neutral `var(--text-dark)` — see Design Decisions |
| H5 | `h5` | Noto Sans | 0.9375rem / 15px | 600 SemiBold | NO uppercase, neutral `var(--text-dark)` — see Design Decisions |
| H6 | `h6` | Noto Sans | 1rem / 16px | 500 Medium | UPPERCASE, letter-spacing 0.05em, color #555 |
| Body / Paragraph | `p` | Noto Sans | 1rem / 16px | 400 Regular | line-height 1.6 |
| Caption / Meta | `.meta-text` | Noto Sans | 0.875rem / 14px | 400 Regular | color #666 |
| Button / CTA | `.cta-button` | Noto Sans | 0.875rem / 14px | 700 Bold | UPPERCASE, letter-spacing 0.1em |

### Pairing rules (from framework)
1. Cormorant Garamond is for large-scale impact only (H1-H3 and `.lead-text`). Never use it below H3 size (28px).
2. Noto Sans handles all communication, interfaces, and reading (H4-H6, body, buttons, nav, captions).
3. Cormorant italic (`.lead-text`) is for short introductory phrases only — never full paragraphs.
4. Do not mix fonts within the same button or nav label.
5. Always use semantic HTML tags (`h1`, `h2`, etc.) on headings in Webflow components — not just size classes — so CSS overrides apply automatically.
6. Do not override `line-height: 1.6` on body or `color: #666` on `.meta-text` without checking contrast on dark backgrounds.

---

## Design Inspiration: Terminal Industries

Reference site: `https://terminal-industries.com`
Pages analyzed: Homepage, YOS product page, Executive Leadership persona page, Agentic AI page

Study every pattern below before making any design decisions. This is a deep framework, not a surface reference.

---

### Brand positioning comparison

| | Terminal Industries | DIG 2026 |
|---|---|---|
| Tone | Dark, technical, cinematic, inevitable | Editorial, premium, effortless, trustworthy |
| Core claim | AI-native yard operating system | Revenue-driving visual assets for homebuilders |
| Trust mechanism | Specificity (exact stats, named clients, Gartner badge) | Visual proof (gallery depth, builder logos, ROI data) |
| Primary emotion | Confidence through technology | Confidence through craft |

---

### Interactive video patterns

**01 — Hero video tile grid**
Terminal uses 6 short looping MP4 clips in a masonry/grid layout in the hero. Each tile is a different operational context. All autoplay, muted, loop. Creates a "living" hero without a single dominant video.

DIG implementation: 6 tiles showing — lifestyle shoot BTS, virtual staging before/after, FrameFlow sequence, model home reveal, aerial exterior, community street. Mix portrait and landscape orientations. Source clips from existing shoot footage. Use `<video autoplay muted loop playsinline>` per tile. No play button.

**02 — Benefit section paired videos**
Each numbered benefit section (01, 02, 03) has two video versions: wide for desktop, vertical for mobile. Plays inline as the user scrolls to it. No controls, no play button. Ambient evidence, not a demo.

DIG implementation: Spec+ benefit uses a before/after virtual staging video. FrameFlow benefit shows a photo sequence scrolling through a community. Premium benefit uses a lifestyle shoot highlight reel. Two versions each (wide + vertical). Swap via CSS `display` on breakpoint.

**03 — Ambient background video on dark sections**
Full-bleed video plays behind text in high-contrast dark sections at very low opacity or desaturated. Text is always white and legible. Video never competes with copy.

DIG implementation: Final CTA section ("Let's Build Assets That Move Homes.") uses a slow aerial community video as a darkened full-bleed background. Dark overlay at 60-70% opacity on top. White Cormorant Garamond headline. One button CTA.

---

### White space philosophy

**01 — Viewport-height section breaks**
Multiple Terminal sections use 100vh or near-100vh height. One idea per screen. The visitor cannot miss the message because it fills the entire viewport.

DIG rule: Hero is full viewport (100vh). The Spec+ lead section is 80vh minimum. The "One shoot. Multiple outcomes." line deserves its own screen. No section under 60vh on desktop.

**02 — Minimal copy per section**
Terminal rarely has more than 3-4 lines of body copy per section. The headline carries the message. Details live on product subpages. The homepage is a trailer, not a brochure.

DIG rule: Every homepage section has exactly one H2 (Cormorant Garamond), one 2-sentence body paragraph (Noto Sans), and one CTA. No bulleted lists on the homepage. Lists live on service pages only.

**03 — Content isolation**
Sections are either visual-dominant (video/image with minimal text) or text-dominant (large typography on white/light background). Never both equally weighted at the same time.

DIG rule: Gallery sections are image-dominant with minimal text overlay. Copy sections (persona callout, asset vs content narrative) are text-dominant with no competing imagery. Keep them clearly separated.

---

### Parallax elements

**01 — Staggered headline reveal**
The Terminal hero has 4-5 headline lines that scroll at slightly different speeds. Achieved via CSS `transform: translateY` at different rates on each layer. Creates depth without real 3D.

DIG implementation (Webflow): Two-layer hero headline. "We help homebuilder marketing teams" on layer 1, "sell faster." on layer 2 with 0.8x scroll speed. Use Webflow Interactions with scroll-based movement. Cormorant Garamond at 3rem makes this dramatic.

**02 — Scroll-pinned text over moving imagery**
A text block stays fixed (CSS `position: sticky`) while imagery scrolls behind it. Used in "How it Works" — the label stays centered while the visual behind it moves.

DIG implementation: Premium gallery teaser section. "Built for builders who demand the best." pinned center-left while a horizontal strip of photography scrolls behind. Webflow: sticky container + overflow:hidden parent + scroll interaction on the image track.

**03 — Full-bleed photo at parallax depth**
Photography sections where the image scrolls at 60-70% of page speed, creating a "looking through a window" sensation as you pass the section.

DIG implementation: Builder testimonial/pull quote section. Quote text over a full-bleed lifestyle shoot photo. Photo scrolls slower than page. Webflow: `background-attachment: fixed` on the section, or a Webflow scroll interaction with reduced movement speed on the image element.

---

### Interactivity patterns

**01 — Rolling number counters**
Digits 0-9 animate like a slot machine on scroll-enter. Implemented as a column of stacked digit divs that translate upward via CSS. Each stat has its own column.

DIG implementation: Stats strip in or near hero. "24 markets" / "420+ projects" / "48hr turnaround on Spec+". Trigger on scroll-enter. Noto Sans Bold, large (2.5-3rem). Place as a horizontal strip between the hero and the first content section. Use a lightweight custom script or Webflow IX2 with scroll trigger.

**02 — Scroll-triggered section reveals**
Every section fades/slides up on scroll-enter. 0.4-0.6s ease-out. Staggered within sections: H2 appears first (0s delay), body copy second (0.1s), CTA third (0.2s). Nothing animates on load except the hero.

DIG implementation: Webflow native Interactions. "Scroll into view" trigger on each section wrapper div. Initial state: opacity 0, translateY 20px. Final state: opacity 1, translateY 0. Duration 0.5s ease. Apply to all 7 homepage sections and all service pages.

**03 — Tabbed platform explorer**
"AT THE GATE / IN THE YARD / AT THE DOCK / ACROSS OPERATIONS" horizontal pill tabs. Click to swap the image and copy below. Tabs persist as you scroll within the section. Webflow Tabs component.

DIG implementation: Service explorer on homepage. Pills: "Spec+" / "Virtual Staging" / "Virtual Video" / "Premium" / "FrameFlow." Each tab shows: short 2-sentence description + one sample image + one CTA ("Order via FrameFlow" or "Explore gallery"). This is a teaser only — tabs link to full service pages.

**04 — Pain point / builder type switcher**
Terminal's technology hurdles section uses horizontal pill buttons to swap body copy. Instant swap, no animation. One pain point visible at a time.

DIG implementation: "What's holding your marketing back?" section. Builder type pills: "National Builder" / "Regional Builder" / "BTR Division" / "Spec Builder." Each surfaces the most relevant DIG service (Spec+, Premium, FrameFlow) with tailored copy. Webflow Tabs or conditional visibility with Interactions.

**05 — Multi-step contact form**
Terminal contact section opens with a numbered intent chooser (5 options). User selects their intent, then the form appears below. Reduces friction, qualifies leads before they fill out the form.

DIG implementation: "What brings you here?" — options: Book a strategy call / Order via FrameFlow / Explore Spec+ / Request a quote / Something else. After selection, form fields appear. Primary form placement: bottom of homepage. Full contact page at /contact. Webflow: conditional visibility toggled by radio/tab selection.

**06 — Inline CTA repetition**
Every Terminal section ends with a small text link or minimal button CTA. Not always a large button — sometimes just "Learn More →" or "Take a closer look." The page never goes more than one viewport scroll without an action available.

DIG implementation: Each of the 7 homepage sections ends with a small CTA. Alternate between "Order via FrameFlow →" / "Explore the gallery →" / "Book a strategy call →" based on section context. Style: Noto Sans Bold, 14px, no button box, just text + arrow. Underline on hover.

---

### Design element system

**01 — Eyebrow labels**
Small all-caps labels appear above H2 section headlines: "BUILT BY THE INDUSTRY" / "HOW IT WORKS." Sets context before the headline lands. 11-12px, letter-spacing 0.1em, muted color.

DIG equivalent: "SPEC+ BY DIG" / "VIRTUAL STAGING + VIDEO" / "PREMIUM PHOTOGRAPHY" / "BUILT FOR BUILDERS." Noto Sans, uppercase, 0.1em tracking, `--color-text-tertiary`. Pairs with Cormorant Garamond H2 below.

**02 — Selective bold within headlines**
Terminal bolds specific words inside body-weight headlines: "A single **solution** for maximum, automated throughput." The bold word is the payoff. Creates scannable hierarchy within a single line.

DIG equivalent: "Your spec homes need to move. **Spec+** delivers **everything.**" / "One shoot. **Multiple outcomes.**" Works especially well in Cormorant Garamond where weight contrast is dramatic.

**03 — Dual-tier logo strip**
"Built by" (founders/investors) AND "Trusted by" (clients/operators) — two separate greyscale logo rows placed mid-page, not just in the footer. No labels under logos. Logos at full width, evenly spaced.

DIG equivalent: Single tier "Trusted by builders across 24 markets." — greyscale logos of Toll Brothers, Kolter Homes, Beazer, Perry Homes, M/I Homes. Place after persona callout section. Auto-scrolling marquee on mobile.

**04 — Full-bleed testimonial with photo**
One section uses a full-bleed photograph as the background for a single pull quote. White text, large Cormorant Garamond quote text, Noto Sans attribution. Dark overlay on photo. No card, no box.

DIG equivalent: Quote from a builder marketing director over a full-bleed lifestyle shoot photo. "DIG doesn't just take photos. They build assets." Attribution: Name, Title, Builder. Photo should be from a DIG shoot. Dark overlay at 55-65% opacity.

**05 — Credential badge**
Gartner badge in the footer — understated but credible. Not in the hero where it could feel like bragging. In the footer where serious buyers look.

DIG equivalent: Small badge or credential callout above the footer: "Serving 24 markets nationwide" with a stat from the M/I Homes Zillow analysis, or a press mention if available.

**06 — Numbered benefit sequencing**
Benefits labeled "Benefit 01 / 02 / 03" with the number in small muted type. Tells the visitor how many benefits there are. Creates a reading contract — they know when they're done.

DIG equivalent: In the Spec+ section: "01 Photography / 02 Virtual Staging / 03 Virtual Video" as small muted eyebrow labels above each benefit block. Or in the service overview: "01 Spec+ / 02 FrameFlow / 03 Premium." Noto Sans, 11px, muted.

---

### Homepage section framework (Terminal pattern → DIG equivalent)

| Section | Terminal pattern | DIG 2026 implementation |
|---|---|---|
| Hero | Rotating parallax headlines + video grid + stat counters + one CTA | Staggered Cormorant headline + 6 video tiles + stats strip + "Try FrameFlow Challenge" |
| Positioning | Bold claim + 6 proof bullets | "Stop creating content. Start building assets." + 5 deployment channels |
| Primary product | Named product hero + inline video + numbered benefits | Spec+ section + staging/video demo + 3 numbered outputs |
| Secondary product | Modular/use case toggle | "Already have photos?" standalone staging+video tab |
| Persona callout | Markets dropdown → persona pages | Builder type switcher → persona landing pages |
| Social proof | Dual logo strip + full-bleed testimonial | Builder logo marquee + builder quote over lifestyle photo |
| Service explorer | Tabbed platform (Gate/Yard/Dock/Ops) | Service tabs (Spec+/Staging/Video/Premium/FrameFlow) |
| Gallery teaser | "Take a closer look" single CTA | Premium gallery masonry strip + "Explore the gallery →" |
| Product CTA | ROI calculator link | FrameFlow Challenge block — "Before you overhaul everything, test it." |
| Contact section | Intent chooser (5 options) → form | "What brings you here?" (5 options) → form |
| Final CTA | Full-width dark section, one H2, one button | "Let's Build Assets That Move Homes." — dark video background, one button |

---

### Persona page framework (Terminal's market pages translated)

Each persona page follows this exact structure. Use this as the template for all DIG per-persona landing pages.

1. **Eyebrow label** — small caps, persona name (e.g. "FOR MARKETING DIRECTORS")
2. **Hero H1** — addresses their specific pain (e.g. "Your content budget is working harder than your content.")
3. **Pain points section** — 3 named problems specific to this persona. H4 label + 2-sentence description each.
4. **Why now section** — 3 reasons to act now. Not product features — business reasons. Urgency without pressure.
5. **Solution section** — 3-4 DIG outputs that solve their specific problem. Each with a small image, H4, and 2-sentence description.
6. **Service explorer tabs** — same tabbed component from homepage, but pre-filtered to most relevant service for this persona.
7. **Contact form** — same multi-step intent chooser, pre-selected to most relevant option for this persona.
8. **Footer CTA** — same final CTA as homepage.

---

## Asana Task Backlog (DIG Website Project)

**Project ID:** `1202851468499364`
**Asana workspace:** `daviesimaging.com`

### Ready (priority queue — build these)

#### 1. Asset vs Content Narrative Section
**Task GID:** `1213402375906138`
**Tag:** Content
**Priority:** Medium
**Location:** Directly under the hero on the homepage

Copy to implement:
```
Stop Creating Content. Start Building Assets.

Most builder marketing teams invest in photography that lives in one place.
DIG builds assets designed for:

• Website conversion
• Paid ad performance
• Sales center storytelling
• Email engagement
• Listing refresh velocity

This reframes DIG as downstream-thinking.
```

---

#### 2. Clear Builder Persona Callout
**Task GID:** `1213402375906145`
**Tag:** Update, Content
**Location:** Homepage section — after the asset/content narrative

Copy to implement:
```
Built for:
• Marketing Directors at regional & national builders
• Builders doing 300+ homes annually
• Teams that need consistency across communities
• Sales leaders who want assets that help close
```

Purpose: Repels tire-kickers, elevates positioning.

---

#### 3. Fully Structured Homepage Draft
**Task GID:** `1213402375906147`
**Tag:** Structure, Update, Content
**This is the full homepage blueprint — implement all sections in order:**

**HERO**
- Headline: `We help homebuilder marketing teams sell faster.`
- Subheadline: `DIG builds revenue-driving marketing assets designed for website conversion, sales center storytelling, paid media performance, and buyer connection. One shoot. Multiple outcomes.`
- Primary CTA: `Try the FrameFlow Challenge Risk Free`
- Secondary CTA: `Book a Strategy Call`

**SECTION 1 — Asset vs Content**
*(See task 1 above for full copy)*

**SECTION 2 — Spec+ : The Complete Spec Home Asset Package**
This section should be a prominent, high-visual feature block. Spec+ is the primary product to push on the homepage.

Positioning: Spec+ is the most streamlined way for a builder to receive a complete set of marketing assets for spec homes and standing inventory. One order, complete output.

Copy direction:
```
Your spec homes need to move. Spec+ delivers everything.

Virtual staging. Virtual video. Photography. All in one package, built for standing inventory.

Stop managing multiple vendors. Start moving homes faster.

CTA: Order via FrameFlow
```

Key callout: Both Spec+ AND standalone virtual staging/video can be ordered through the FrameFlow application. Make this clear in the UI — FrameFlow is the ordering platform, not just a photography product.

**SECTION 3 — Virtual Staging + Virtual Video (Standalone)**
Some builders don't need photography. They need staging and video only. DIG can serve them.

Copy direction:
```
Already have photos? We can work with that.

DIG's virtual staging and virtual video services are available without photography.
Order staging, video, or both through the FrameFlow app.

No shoot required. Fast turnaround. Assets ready to deploy.

CTA: Get Started in FrameFlow
```

This section should make it visually clear that FrameFlow is the gateway to ordering these services, with a direct link to the FrameFlow app/form.

**SECTION 4 — Built for Builders Who Want Results**
```
We partner with marketing directors and sales leaders at growing homebuilders.

DIG was Built for:
• Marketing Directors at regional & national builders
• Builders doing 300+ homes annually
• Teams that need consistency across communities
• Sales leaders who want assets that help close

We understand:
Launch pressure / Spec inventory timelines / Brand consistency challenges / Sales team alignment

Our job is simple: Make your marketing work harder.
```

**SECTION 5 — Designed for the Full Marketing Ecosystem**
```
Every DIG shoot is built for downstream use:
• Website conversion
• Email campaigns
• Paid media
• Sales center storytelling
• Listing refreshes

Because modern builder marketing requires velocity, not just visuals.
```

**SECTION 6 — Premium Photography (Gallery Teaser)**
Premium services should NOT be a feature list — they should be a gallery experience. This section is a visual teaser that invites visitors to explore DIG's photography across different regions and community types. Use a masonry or horizontal scroll gallery format.

Copy:
```
Built for builders who demand the best.

DIG Premium delivers full-service lifestyle and model home photography across markets nationwide.

[Explore the gallery →]
```

The gallery should be filterable or browsable by region (West, Mountain, Central, East — matching the Markets > By Region structure). This links to a dedicated Premium gallery page, not a service spec page.

**SECTION 7 — Try FrameFlow**
```
Before you overhaul everything, test it.
The FrameFlow Challenge lets you see how strategic visual sequencing can increase engagement and drive faster buyer decisions.
Risk-free. Built for builders. Focused on outcomes.

CTA: Start the FrameFlow Challenge
```

**FINAL CTA**
```
Let's Build Assets That Move Homes.

If your content isn't driving momentum, it's time to rethink the strategy.

Primary CTA: Book a Strategy Call
Secondary CTA: Explore FrameFlow
```

---

#### 4. About Us Page Refresh
**Task GID:** `1213402375906149`
**Tag:** Update, Content
**Page:** `/about`

**Header:**
```
We Don't Just Capture Homes. We Help Builders Win.

Davies Imaging Group was built inside the homebuilding industry — not outside of it.
```

**Origin Story:**
```
Chad Davies founded DIG with a clear conviction: homebuilder marketing deserves better.
Better storytelling. Better strategy. Better alignment between creative and conversion.

Under his leadership, DIG has grown from a production-focused company into a strategic partner helping builders maximize every shoot and every marketing opportunity.
```

**We Understand Section:**
```
We understand:
Launch timelines. Spec pressure. Marketing budgets. Sales alignment. Community rollouts.

We've worked alongside some of the most respected builders in the country.
But what sets DIG apart isn't just production quality. It's perspective.

We think like marketers.
We think like sales leaders.
We think about what happens after the shoot.
Because beautiful work means nothing if it doesn't move homes.
```

**Experience the Difference Section:**
```
Our proven five-step asset strategy reduces the time it takes to plan, produce, and deploy marketing visuals that actually perform.

From pre-shoot alignment to post-production delivery, every step is built to support your marketing team and sales goals.

Discover why homebuilders are choosing DIG not just for photography, but for strategic partnership.
```

**Ending CTA:**
```
Let's Build Assets That Move Homes.

If you're looking for a vendor, there are plenty.
If you're looking for a partner who understands how builder marketing actually works — let's talk.

CTA: Book a Strategy Call
Secondary CTA: Explore FrameFlow
```

---

### In Review (nearly done — check with Andrew/Nicole before touching)

#### 5. Email Capture Modal — DONE
**Task GID:** `1213427029547065`
Implemented as `EmailCaptureModal.tsx`. 30-second timer, session-dismissed. Mailchimp endpoint: `https://daviesimaging.us17.list-manage.com/subscribe/post?u=de0da4eedef3becab5eb4e4ab&id=418d6a179b`

#### 6. Footer Mailchimp Form — DONE
**Task GID:** `1213427029547059`
Implemented in `Footer.tsx`. Same Mailchimp endpoint as modal above.

#### 7. Homepage Tagline Update
**Task GID:** `1213422658455181`
**Tag:** Content
**Priority:** Medium

Current tagline: `"We make content for the world's best homebuilders."`
Problem: Positions DIG as a content creator, not a growth lever.

Recommended replacement (confirm with Nicole before implementing):
`We help homebuilder marketing teams sell faster.`

Alternatives on the table:
- `Marketing assets that move homes.`
- `Stop creating content. Start creating assets.`
- `Built for builders who want results, not just visuals.`

---

## Landing Page System

### Goal
Build a reusable Webflow template that can be cloned for any campaign, service, or client pitch without rebuilding from scratch. Think of it like a cookie cutter — one master mold, infinite cookies.

### Page types needed:
1. **Campaign pages** — e.g., FrameFlow Sell Faster Challenge, QMI Close Kit
2. **Service pages** — FrameFlow, Premium, Spec+
3. **Client-specific pages** — Kolter Homes, Beazer, SouthSix, Robert Thomas Homes
4. **Persona pages** — Marketing Directors, Sales Leaders, Regional Builders

### Template structure (each landing page should include):
- Hero with headline, subhead, and primary CTA
- Social proof / logo strip (builder client logos)
- Pain point section (what problem this solves)
- Solution section (what DIG delivers)
- Proof section (results, case study, or stat)
- CTA section (book a call or start a challenge)

### Implementation approach:
Create a Webflow page called `LP-TEMPLATE` with all sections built as Webflow Components so they can be swapped or reordered per campaign. Use CMS or symbols where content repeats across pages.

---

## Site Architecture (DIG 2026 — Current Structure)

The site is organized into four distinct navigation pillars, each answering a different buyer question.

| Nav label | Buyer question | Directory | Old equivalent |
|---|---|---|---|
| Gallery | "What do you shoot?" | `src/app/gallery/` | `src/app/work/` |
| Services | "How do you do it?" | `src/app/services/` | same |
| Programs | "How do I buy it?" | `src/app/programs/` | `src/app/offerings/` |
| Markets | "Is this for me?" | `src/app/markets/` | same |

**Nav label history:** "Results" was renamed to "Gallery", "Offerings" was renamed to "Programs". All slugs and directories updated to match. Do not use old paths anywhere.

---

### Gallery — gallery-driven, what DIG shoots

| Page | Path | Description |
|---|---|---|
| Models | `/gallery/models` | Furnished interiors, architectural detail, finished spaces. DIG's highest-craft output. |
| Amenities | `/gallery/amenities` | Pools, clubhouses, fitness, parks. Community infrastructure photography. |
| Listings | `/gallery/listings` | Move-in ready homes. Listing photography and virtual staging output. |
| Lifestyle | `/gallery/lifestyle` | Talent-driven photography and video. People, community, aspiration. Both lifestyle photo (Premium service) and lifestyle video (Video Production service) output live here. |

All Gallery pages are gallery-first. Minimal copy. Photography does the selling. Hero sections are LEFT-JUSTIFIED (editorial feel, not centered). Each page links to relevant Services and Programs.

---

### Services — how DIG does the work (7 services across 4 types)

**Service tier symmetry — video mirrors photography:**

| | Photography | Video |
|---|---|---|
| High-craft, full-service (incl. lifestyle) | Premium | Video Production |
| Fast-turn, spec/listing | Listing | Virtual Video |
| Digital, no shoot | Virtual Staging | Virtual Video |
| 3D scan | — | Matterport |

Note: Virtual Video covers both the digital-only and the listing video use case. DIG does NOT offer listing video created with real cameras. Clients who need fast-turn video for spec or listing homes use Virtual Video via FrameFlow.

**Lifestyle photography and lifestyle video placement:** Lifestyle is a use case of Premium (photo) and Video Production (video), not a separate service. Both service pages must call out lifestyle explicitly as a primary use case. Work > Lifestyle is the gallery page showing combined lifestyle photo and video output.

#### Photography
| Service | Path | What it is | Status |
|---|---|---|---|
| Premium | `/services/premium` | Slow, methodical, full-setup photography for model homes and lifestyle shoots. DIG's signature service. Lifestyle photography is a primary use case — call it out explicitly on this page. Gallery-first with regional filterable portfolio. | Rebuild |
| Listing | `/services/listing` | HDR photography for spec homes and active inventory. Fast-turn, MLS-ready. Renamed from "Standard" — the term every builder coordinator already uses. | Renamed + new |

#### Video
| Service | Path | What it is | Status |
|---|---|---|---|
| Video Production | `/services/video-production` | On-site, crew-based video. Community walkthroughs, lifestyle video, amenity showcases, brand films. Lifestyle video is a primary use case — call it out explicitly. The video counterpart to Premium photography. For high-craft, full-service video only. | New page |

#### Digital
| Service | Path | What it is | Status |
|---|---|---|---|
| Virtual Staging | `/services/virtual-staging` | Reference-based virtual staging using approved model home images as design references. Not generic room swaps — produces branded, on-spec results. Works standalone or bundled in Spec+. The reference-based approach is a genuine differentiator — lead with it. | Evolving |
| Virtual Video | `/services/virtual-video` | Digital video from existing photos or staging outputs. No shoot, no crew. This is also the listing video solution — for clients who need video for spec or listing homes without a production crew. DIG does NOT create listing video with real cameras. Ordered standalone via FrameFlow or bundled in Spec+. | New standalone |

#### 3D / Virtual Tours
| Service | Path | What it is | Status |
|---|---|---|---|
| Matterport | `/services/matterport` | 3D virtual tour scanning. Some DIG clients use it, some don't — DIG offers it as an option alongside FrameFlow. Positioning: Matterport = immersive 3D walkthrough scan. FrameFlow = platform for ordering virtual staging and virtual video. Not competitors — different tools for different needs. | New page |

---

### Programs — how buyers purchase (conversion landing pages)

**Directory:** `src/app/programs/` (renamed from `src/app/offerings/` — do not use `/offerings/` paths anywhere)

| Program | Path | What it is | Status |
|---|---|---|---|
| FrameFlow | `/programs/frameflow` | The digital ordering platform. Entry point for virtual staging, virtual video, and Spec+ orders. Not a photography product — a platform. Home of the FrameFlow Challenge. | Live |
| FrameFlow Premium | `/programs/frameflow-premium` | Higher-cost, more specific digital work. Pilot in progress. Build as draft now, password-protect until pilot concludes. | Stealth pilot — draft only |
| Spec+ | `/programs/spec-plus` | All-in-one package: Listing photography + Virtual Staging + Virtual Video. One order, complete output. Ordered via FrameFlow. Primary product to promote on homepage. | Live |
| Regional Partnerships | `/programs/regional-partnerships` | Volume commitment program. Two large states live in 2026. Price discounts in exchange for volume guarantees. Target audience is VP and C-Suite level — lead with commercial benefit: predictable coverage, discounted rates, dedicated capacity. | Live |
| digDesk | `/programs/digdesk` | The DIG client portal. Order every service, track every job, manage ModelMatch brand library, download finished assets. | Live |

**Campaign pages:**
| Page | Path |
|---|---|
| Beazer x FrameFlow | `/campaigns/beazer-frameflow` |
| FrameFlow Sell Faster Challenge | `/campaigns/frameflow-sell-faster` |
| FrameFlow v2.0 Demo | `/campaigns/frameflow-demo` |

---

### Markets — who DIG serves (3 independent dimensions)

| Page | Path | What it is |
|---|---|---|
| By Type | `/markets/type` | Detached, Attached, Luxury, BTR, Multifamily. Small gallery of DIG work in each segment. Routes to relevant Work + Offerings. |
| By Role | `/markets/role` | Coordinators, Directors, Executive, C-Suite. Different pitch per buyer type. Mirrors Terminal Industries' Markets nav exactly. Each role gets its own persona page. |
| By Region | `/markets/region` | West, Mountain, Central, East. Interactive map with project location pins across DIG's 24 markets. M/I Homes DFW Zillow analysis feeds into this as a proof point. |

**Persona pages under By Role** (each follows the Terminal persona page template):
- Coordinators: `/markets/role/coordinators`
- Directors: `/markets/role/directors`
- Executive: `/markets/role/executive`
- C-Suite: `/markets/role/c-suite`

---

### Retained pages (unchanged structure)

| Page | Path | Status |
|---|---|---|
| Home | `/` | Full refresh per homepage brief |
| About Us | `/about` | Copy rewrite per Asana task |
| Contact | `/contact` | Multi-step flow redesign |
| Blog | `/blog` | Keep, CMS-driven |
| Blog Posts Template | `/blog/[slug]` | Keep |
| M/I Homes DFW Zillow Analysis | `/mi-dfw-analysis` | Keep as research/proof page, link from Markets > By Region |
| Style Guide | `/style-guide` | Reference only — do not modify |

---

## Key Products (for context when writing copy)

| Product | Type | Description |
|---|---|---|
| **FrameFlow** | Offering (platform) | The digital ordering platform. Builders order Spec+, standalone virtual staging, and virtual video through FrameFlow. Also home of the FrameFlow Challenge. FrameFlow is a gateway, not a photography product. |
| **FrameFlow Premium** | Offering (stealth pilot) | Higher-cost, more specific digital work. Pilot in progress — do not promote publicly yet. Build the page as a password-protected draft. |
| **Spec+** | Offering (package) | All-in-one package: Listing photography + Virtual Staging + Virtual Video. Primary homepage product push. Ordered via FrameFlow. |
| **Regional Partnerships** | Offering (program) | Volume commitment program. Two states live in 2026. Price discounts for volume guarantees. Target: VP and C-Suite buyers. |
| **Premium** | Service (photography) | Slow, methodical, full-setup photography. Model homes and lifestyle. DIG's signature and brand anchor. Gallery-first presentation. |
| **Listing** | Service (photography) | HDR photography for spec homes. Fast-turn, MLS-ready. Formerly implied as "Standard" — renamed to the industry-standard term. |
| **Virtual Staging** | Service (digital) | Reference-based staging using approved model home images. Not generic room swaps. Evolving service. |
| **Virtual Video** | Service (digital) | Digital video from existing photos or staging outputs. No shoot required. Also the listing video solution — for clients who need fast-turn video for spec or listing homes without a production crew. DIG does NOT create listing video with real cameras. |
| **QMI Close Kit** | Campaign offering | 48-hour photography, staging, and video for move-in-ready homes. Targets carry cost reduction. |

---

## Tech Stack

This is a Next.js project deployed on Vercel. There is no Webflow, no external CMS, no visual editor, no Andrew. Claude Code is the sole builder.

| Layer | Tool | Notes |
|---|---|---|
| Framework | Next.js 16 (App Router) | File-based routing, React Server Components |
| Styling | Tailwind CSS v4 | Utility-first, no CSS modules |
| Animation | Framer Motion | Scroll interactions, section reveals, counter animations, parallax |
| Database | Neon PostgreSQL | Stores site_content (editable copy), site_assets (image slots), media library, gallery curation |
| File storage | Vercel Blob | Stores uploaded images and media files |
| Blog CMS | Sanity | Powers `/blog` and blog post pages — do not remove |
| Inline editing | `EditableContent` component | Slot-based copy editor for admins; persists to Neon via `/api/site-content` |
| Dynamic images | `DynamicImage` / `ParallaxBackground` | Pull from `site_assets` table via `/api/site-assets`; admin-assignable per slot |
| Admin panel | `/admin` routes + `AdminSiteOverlay` | Password-protected; manages media, gallery curation, digital assets |
| Contact form | Custom API route + Resend + Slack + Mailchimp | `/api/contact` — all three integrations live and tested |
| Email capture | `EmailCaptureModal` | 30-second timer, session-dismissed, Mailchimp embed |
| Deployment | Vercel | Auto-deploy on push; `npx vercel --prod` for manual production deploy |
| Domain | `www.daviesimaging.com` | LIVE on Vercel. Apex `daviesimaging.com` 307-redirects to `www`. Canonical host lives in `SITE_URL` (`src/lib/seo.ts`) |
| SEO / structured data | `src/lib/seo.ts` + `JsonLd.tsx` | Organization + WebSite schema sitewide, BlogPosting + BreadcrumbList per post |
| Crawler directives | `src/app/robots.ts`, `src/app/llms.txt/route.ts` | Generates `/robots.txt` and `/llms.txt`; AI crawlers explicitly allowed |
| Analytics | Vercel Analytics + Speed Insights | Both installed in root layout |

### Key environment variables (all set in `.env.local` and Vercel dashboard)
- `DATABASE_URL` / `POSTGRES_*` — Neon PostgreSQL connection (pooled + unpooled)
- `BLOB_READ_WRITE_TOKEN` — Vercel Blob for media uploads
- `SLACK_WEBHOOK_URL` — Contact form Slack notifications
- `RESEND_API_KEY` — Transactional email via Resend (domain: `daviesimaging.com`)
- `NOTIFICATION_EMAIL` — `info@daviesimaging.com`
- `MAILCHIMP_API_KEY` / `MAILCHIMP_LIST_ID` / `MAILCHIMP_SERVER` — Audience `418d6a179b`, server `us17`
- `MODELMATCH_PASSWORD` — Basic Auth password for the `/modelmatch-demo` showcase (username `dig`); middleware fails closed if unset

---

## ModelMatch Showcase (`/modelmatch-demo`)

Self-contained static single-page app (Pretty / Powerful / Platform) served from `public/modelmatch-demo/`,
gated by HTTP Basic Auth in `src/middleware.ts` (username `dig`, password = `MODELMATCH_PASSWORD`).
`/modelmatch-demo` rewrites to `/modelmatch-demo/index.html` in `next.config.ts`. Not in nav or sitemap.

Source project: `/Users/chadh/Claude/Projects/ModelMatch Before & After Demonstration/` (see its
`INTEGRATION_PLAN.md`). When re-copying a regenerated `_showcase-deploy/` build over `public/modelmatch-demo/`,
re-apply three local patches or images will 404 / load unscoped:
1. `<base href="/modelmatch-demo/">` tag in `index.html` head
2. The `u()` URL encoder in `index.html` must also encode commas: `.replace(/,/g,"%2C")` (Next 404s raw commas in static paths)
3. Filenames must not contain apostrophes or parens — rename on disk AND in `manifest.js` (Geneva/Myrtle and Beazer Stonewood files were normalized this way)

The 8 landing-page before/after images used by `MMPrimitives.tsx` (`/sarahpod`, `/services/virtual-staging`)
live at `public/mm/` — they were moved out of `public/modelmatch-demo/` so the showcase could own that path.
Do not put public assets under `public/modelmatch-demo/`; everything there is behind the password gate.

---

## Project Setup

```bash
npx create-next-app@latest daviesimaging --typescript --tailwind --app --src-dir
cd daviesimaging
npm install framer-motion mapbox-gl react-hook-form resend @mailchimp/mailchimp_marketing
```

### Font setup (matches confirmed typography system)
Load Cormorant Garamond and Noto Sans via `next/font/google` in the root layout:

```tsx
import { Cormorant_Garamond, Noto_Sans } from 'next/font/google'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
})

const noto = Noto_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-noto',
})
```

Apply in `tailwind.config.ts`:
```ts
fontFamily: {
  serif: ['var(--font-cormorant)', 'Georgia', 'serif'],
  sans: ['var(--font-noto)', 'sans-serif'],
}
```

### Typography classes (Tailwind)
```
h1: font-serif font-semibold text-5xl leading-tight tracking-tight   (Cormorant, 48px, 600)
h2: font-serif font-medium text-4xl leading-snug                      (Cormorant, 36px, 500)
h3: font-serif font-normal text-3xl leading-snug                      (Cormorant, 28px, 400)
.lead: font-serif italic text-xl leading-relaxed                      (Cormorant italic, 20px)
h4: font-sans font-bold text-xl uppercase tracking-wider              (Noto Sans, 20px, 700)
h5: font-sans font-bold text-lg uppercase tracking-wider              (Noto Sans, 18px, 700)
h6: font-sans font-medium text-base uppercase tracking-wider          (Noto Sans, 16px, 500)
p:  font-sans font-normal text-base leading-relaxed                   (Noto Sans, 16px, 400)
.meta: font-sans text-sm text-gray-500                                (Noto Sans, 14px, 400)
.cta: font-sans font-bold text-sm uppercase tracking-widest           (Noto Sans, 14px, 700)
```

---

## File Structure (actual — as built)

```
src/
  app/
    page.tsx                          # Homepage
    layout.tsx                        # Root layout — fonts, Nav, Footer, EmailCaptureModal
    about/page.tsx
    contact/page.tsx
    admin/
      layout.tsx                      # Admin auth gate
      assets/page.tsx                 # Manage site image slots
      digital/page.tsx                # Digital asset management
      media/page.tsx                  # Media library browser
    api/
      contact/route.ts                # POST: Slack + Resend + Mailchimp pipeline (LIVE)
      site-content/route.ts           # GET/POST: editable copy slots (Neon)
      site-assets/route.ts            # GET/POST: image slot assignments (Neon)
      media/
        list/route.ts                 # List media from Vercel Blob
        upload/route.ts               # Upload to Vercel Blob
        import/route.ts               # Import from external URL
        describe/route.ts             # AI describe image
        metadata/route.ts             # Update media metadata
      gallery/
        route.ts                      # Curated gallery query
        curate/route.ts               # Admin: curate gallery selection
      deals/status|sync               # CRM deal tracking
      digital/status|sync             # Digital asset sync
      db/migrate|setup                # Database schema management
    blog/
      page.tsx                        # Sanity-powered blog index
      [slug]/page.tsx                 # Sanity-powered blog post
    campaigns/
      beazer-frameflow/page.tsx
      frameflow-sell-faster/page.tsx
      frameflow-demo/page.tsx
      page.tsx
    markets/
      page.tsx
      type/page.tsx
      region/page.tsx
      role/page.tsx + coordinators|directors|executive|c-suite/page.tsx
    offerings/
      page.tsx
      frameflow/page.tsx
      frameflow-premium/page.tsx
      spec-plus/page.tsx
      regional-partnerships/page.tsx
    services/
      page.tsx
      premium|listing|video-production|virtual-staging|virtual-video|matterport/page.tsx
    work/
      page.tsx + layout.tsx
      model-homes|amenities|spec-homes|lifestyle/page.tsx
    studio/[[...tool]]/page.tsx       # Sanity Studio (blog CMS)

  components/
    # Layout
    Nav.tsx                           # Top nav
    Footer.tsx                        # Footer + Mailchimp subscribe form
    EmailCaptureModal.tsx             # 30-second timed modal, Mailchimp embed

    # Animation / scroll
    RevealOnScroll.tsx                # IntersectionObserver scroll reveal wrapper
    PageTransition.tsx                # Page-to-page transition

    # Content system
    EditableContent.tsx               # Slot-based inline copy editor (admin-only edit mode)
    EditableSection.tsx               # Section-level editable wrapper
    DynamicImage.tsx                  # Image slot — pulls from site_assets, hover before/after
    ParallaxBackground.tsx            # Parallax section bg — pulls from site_assets
    DynamicGallery.tsx                # Curated gallery with lightbox
    GalleryGrid.tsx                   # Static gallery grid
    ImageShowcase.tsx                 # Feature image display
    ProjectLightbox.tsx               # Full-screen image lightbox

    # Admin
    AdminAuth.tsx                     # Admin session auth
    AdminSiteOverlay.tsx              # Site-wide admin overlay (click slots to assign images)
    AdminGalleryCurator.tsx           # Curate gallery selections
    AdminGalleryPicker.tsx            # Pick images for gallery
    AdminMediaPicker.tsx              # Pick from media library

    # Homepage sections
    HeroVideo.tsx                     # Parallax video tile hero (EditableContent-powered)
    StatsStrip.tsx                    # Animated counters: 24 markets, 14 days DOM, 258 communities
    sections/
      AssetVsContent.tsx              # "Stop creating content. Start building assets."
      SpecPlus.tsx                    # Spec+ feature block (DynamicImage + EditableContent)
      VirtualServices.tsx             # "Already have photos?"
      BuiltForBuilders.tsx            # Persona callout
      MarketingEcosystem.tsx          # "Designed for the full marketing ecosystem"
      PremiumGallery.tsx              # Premium gallery teaser
      TryFrameFlow.tsx                # FrameFlow challenge CTA
      FinalCta.tsx                    # Dark closing CTA (ParallaxBackground + EditableContent)

    # Shared UI
    Eyebrow.tsx                       # Small caps label above H2
    StatsStrip.tsx                    # Animated counters
    RegionMap.tsx                     # Interactive region map

    # LP system
    lp/LPHero|LPCta|LogoStrip|PainPoints|Proof|Solution.tsx

    # Sanity
    PortableTextComponents.tsx        # Blog content renderer
```
      TestimonialBand.tsx             # Full-bleed photo + quote
      RegionMap.tsx                   # Mapbox interactive map
      EyebrowLabel.tsx                # Small all-caps section labels
  content/
    blog/                             # MDX blog posts
  lib/
    fonts.ts
    mapbox.ts
    mailchimp.ts
  styles/
    globals.css
```

---

## Key Component Specs

### HeroVideo.tsx — scroll-scrubbed video
```tsx
// Single video, progress controlled by scroll position
// As user scrolls through the hero section, currentTime advances
// Divided into 6 "chapters" matching 6 content moments
// Implementation: useScroll from Framer Motion + useTransform to map
// scrollYProgress (0-1) to video.currentTime (0 to duration)
// Video: autoplay=false, muted, playsInline, preload="auto"
// No play button. No controls. Ambient and automatic.
```

### ScrollReveal.tsx — universal section reveal
```tsx
// Wraps any section. On scroll-enter: opacity 0→1, y 20→0, duration 0.5s ease-out
// Stagger children: headline 0s, body 0.1s, CTA 0.2s
// Use on every page section universally
```

### StatsStrip.tsx — animated counters
```tsx
// Three stats: "24 Markets" / "420+ Projects" / "48hr Spec+ Turnaround"
// On scroll-enter: count up from 0 to final value over 1.5s
// Font: Noto Sans Bold, 3rem. Label: Noto Sans Regular, 14px below
// Horizontal strip between hero and first content section
```

### GalleryGrid.tsx — filterable gallery
```tsx
// Props: images[], filters[] (e.g. ["West", "Mountain", "Central", "East"])
// Active filter highlights, inactive dims. Framer Motion layout animation on filter change.
// Masonry layout using CSS columns or a lightweight masonry lib
// Each image: hover overlay with project name + location
// Used on: Work pages, Services > Premium
```

### RegionMap.tsx — interactive Mapbox map
```tsx
// Mapbox GL JS embedded in React via react-map-gl
// Custom markers for each of DIG's 24 markets
// Click marker: popup with market name + number of projects + "View work →" link
// Regions: West (teal), Mountain (amber), Central (purple), East (coral)
// Style: light, minimal, monochrome base
// MAPBOX_PUBLIC_TOKEN in .env.local
```

### ContactForm.tsx — multi-step intent chooser
```tsx
// Step 1: "What brings you here?" — 5 radio options shown as large pill buttons
//   Book a strategy call / Order via FrameFlow / Explore Spec+ / Request a quote / Something else
// Step 2: Form fields appear below after selection (animated in with Framer Motion)
//   Name, Email, Company, Message (pre-populated based on intent selection)
// Submission: Resend API or Formspree fallback
// Used on: Homepage bottom section + /contact page
```

### ParallaxLayer.tsx
```tsx
// Props: speed (0.5 = half scroll speed, 1.2 = faster than scroll)
// Uses Framer Motion useScroll + useTransform on the parent container
// Used for: hero headline layers, full-bleed testimonial photo, Premium gallery teaser
```

---

### DarkSectionBg.tsx + DarkSection.tsx — animated atmospheric background

Every `bg-bg-dark` section that has no photo or video background uses an animated radial glow powered by these two components.

**DarkSection** is the drop-in wrapper for new or existing dark sections:
```tsx
// BEFORE
<section className="bg-bg-dark py-24 text-text-light relative overflow-hidden">
  <div className="relative mx-auto max-w-7xl px-6">...</div>
</section>

// AFTER — add DarkSection import, remove bg-bg-dark / relative / overflow-hidden from className
import { DarkSection } from "@/components/DarkSection";

<DarkSection className="py-24 text-text-light">
  <div className="mx-auto max-w-7xl px-6">...</div>
</DarkSection>
// DarkSection adds: bg-bg-dark, relative, overflow-hidden, DarkSectionBg, and a relative z-[1] content wrapper
```

**DarkSectionBg** is the raw component used when you need direct control (e.g., inside a section that is already a client component with its own ref):
```tsx
import { DarkSectionBg } from "@/components/DarkSectionBg";

// Drop as first child of any `relative overflow-hidden bg-bg-dark` section
// Inner content divs must have `relative` to stack above the background
<section className="relative overflow-hidden bg-bg-dark py-24">
  <DarkSectionBg />
  <div className="relative mx-auto ...">content</div>
</section>
```

**Props (DarkSectionBg):**
| Prop | Default | Notes |
|---|---|---|
| `glowIntensity` | `20` | Accent color opacity %. Higher = more visible glow. |
| `glowSize` | `650` | Source circle diameter (px) before blur. |
| `glowBlur` | `130` | CSS blur radius (px). |
| `showGlow` | `true` | Toggle the animated radial glow. |
| `showGrid` | `false` | Toggle the hairline grid texture (off site-wide by default). |
| `gridSize` | `80` | Grid cell size (px). Only relevant if showGrid=true. |
| `gridOpacity` | `0.025` | Grid opacity. Only relevant if showGrid=true. |

**How the animation works:**
- **Random start position** — `useEffect` sets origin to a random point (15–85% from each edge) after mount, avoiding SSR hydration mismatch. Each section and each page load gets a unique starting position.
- **Continuous pulse** — `motion.div` animates `scale: [0.75, 1.3, 0.75]` on a 4–7 second cycle. Each instance gets a random phase offset so adjacent sections breathe out of sync.
- **Scroll-linked drift** — `useScroll({ target: containerRef, offset: ["start end", "end start"] })` tracks the section through the viewport. `useTransform` maps scroll progress to ±22% horizontal and ±14% vertical drift, creating a slow diagonal parallax.
- **Color** — `color-mix(in srgb, var(--accent) ${glowIntensity}%, transparent)` ties the glow to the CSS accent variable automatically.

**Applied to:** all 29+ `bg-bg-dark` sections site-wide via `<DarkSection>`. Sections that use `DarkSectionBg` directly: `StatsStrip`, `HowItWorks`, `DigDeskPlatform`.

---

### EditableTextContent.tsx — eyebrow support

`EditableTextContent` accepts an optional `eyebrowDefault` prop. When provided, an **Eyebrow** field appears at the top of the admin edit panel and renders the `<Eyebrow>` component above the headline.

```tsx
// Without eyebrow (original behavior — headline + body only)
<EditableTextContent
  slotId="services-listing-whatyouget"
  headlineDefault="Every listing, same <strong>standard</strong>."
  bodyDefault="Whether it's the first home or the fiftieth..."
/>

// With eyebrow (eyebrow + headline + body — all three editable)
<EditableTextContent
  slotId="gallery-listings-context"
  eyebrowDefault="Spec+ Output"
  headlineDefault="What a <strong>Spec+ delivery</strong> looks like."
  bodyDefault="Every image and video..."
  // dark={true} for dark-bg sections — passes dark prop to Eyebrow too
/>
```

**DB slot key:** `eyebrow` (string). Added as the FIRST field in the fields array when `eyebrowDefault` is provided, so it appears first in the edit modal.

**Rule:** Any page section that has a hardcoded `<Eyebrow>` above an `EditableTextContent` should be migrated to use `eyebrowDefault` instead. This makes the eyebrow editable without code changes.

**Gallery context sections** (all 4 completed April 2026): `/gallery/listings`, `/gallery/amenities`, `/gallery/models`, `/gallery/lifestyle` — all use `eyebrowDefault` + `bodyDefault` in a single `max-w-3xl` single-column layout. The old 2-column `[1fr_2fr]` grid with hardcoded adjacent body div has been removed from all four.

---

### sitemap.ts — SEO sitemap

`src/app/sitemap.ts` — Next.js App Router native sitemap. Generates `/sitemap.xml` at build time.

- Static routes: all public pages with appropriate `priority` (1.0 homepage → 0.3 legal) and `changeFrequency`
- Dynamic routes: blog posts fetched from Sanity via `postSitemapQuery`, which also supplies `_updatedAt` for `<lastmod>` so edited posts get re-crawled
- **Excluded intentionally:** `/admin/*`, `/studio/*`, `/programs/frameflow-premium` (password-protected pilot), `/campaigns/*`
- Base URL: imported from `SITE_URL` in `src/lib/seo.ts` — do not hardcode
- Regenerates hourly (`revalidate = 3600`) so new Sanity posts appear without a redeploy

**When deleting a page, remove its sitemap entry in the same commit.** A sitemap
that lists a 404 erodes crawl trust. `/careers/apply/digital-production-specialist`
sat in the sitemap for months after the page was deleted.

---

### SEO and AI Indexing (August 2026)

The machine-readable layer that makes the site legible to search engines and to
AI answer engines (ChatGPT, Claude, Perplexity, Google AI Overviews).

| File | Generates | Purpose |
|---|---|---|
| `src/lib/seo.ts` | — | Single source of truth: `SITE_URL`, `SITE_NAME`, stable `@id`s, `organizationSchema`, `authorNode()` |
| `src/components/JsonLd.tsx` | `<script type="application/ld+json">` | Server component; escapes `<` so string fields cannot break out of the script tag |
| `src/app/robots.ts` | `/robots.txt` | Declares the sitemap, explicitly allows AI crawlers, blocks `/admin`, `/api`, `/studio`, `/modelmatch-demo` |
| `src/app/llms.txt/route.ts` | `/llms.txt` | Curated markdown site map per the llmstxt.org convention; blog section built from Sanity |
| `src/app/blog/rss.xml/route.ts` | `/blog/rss.xml` | RSS 2.0 feed, 50 most recent posts |

**Structured data currently emitted:**
- `Organization` + `WebSite` — sitewide, from the root layout, under stable `@id`s
- `BlogPosting` + `BreadcrumbList` — every blog post
- `Blog` with full post list — blog index

Other schemas reference the Organization by `@id` (`{"@id": ORG_ID}`) instead of
duplicating it. Keep that pattern.

**Rules:**
1. **Never set `alternates.canonical` in the root layout.** Next merges metadata
   into child segments, so a root canonical makes every page that does not define
   its own canonicalize to `/`. Set canonicals per route.
2. **Titles that already include the brand must use `title: { absolute: ... }`.**
   The root layout sets `template: "%s | Davies Imaging Group"`, so a plain string
   title containing the brand renders it twice.
3. **Import `SITE_URL`; never hardcode the domain.** It must be the `www` host.
4. Route handlers with dots in the segment name (`llms.txt`, `rss.xml`) work fine
   in the App Router. The static `rss.xml` segment wins over the sibling
   `[slug]` dynamic route.

**Known gaps (not yet done):**
- Only the blog routes set canonicals. The other ~35 routes have none.
- Sanity `post` schema has no `seoTitle` / `seoDescription` override, `excerpt` is
  optional despite being used as the meta description, and `coverImage` has no
  `alt` field (falls back to the post title).
- `author` is a plain string. `authorNode()` already routes company names to the
  Organization and anything else to a `Person`, so named authors only need the
  schema change.
- Blog posts have no outbound internal links into `/services/*` or `/programs/*`.
- Vercel Bot Management can block AI crawlers at the edge regardless of
  robots.txt. Verify in the Vercel project settings.

---

### BuilderLogoStrip.tsx — marquee notes

Two-row auto-scrolling logo marquee. Row 1 scrolls left (speed 50s), Row 2 scrolls right (speed 44s).

**Critical:** Logo `<img>` elements must NOT have `loading="lazy"`. Lazy-loaded images off-screen in the doubled array report `width: 0` during initial layout, causing `w-max` to calculate incorrectly. `translateX(-50%)` then lands at the wrong position and a gap appears at the loop seam. Always use eager (default) loading on marquee images.

**Adding logos:** Add to `row1` or `row2` arrays. Files must be uploaded to Vercel Blob under the `/DIG%20Website%202026%20Client%20Logos/` path. Tune `h` (display height in px) and `maxW` (max-width in px) per logo to normalize visual weight.

---

## Build Phases

### Phase 1 — Foundation (start here)
1. Project init, fonts, Tailwind config, global styles
2. Nav component with all 4 dropdown pillars (Work / Services / Offerings / Markets)
3. Footer with logo, nav links, Mailchimp embed, social links
4. ScrollReveal wrapper component
5. Homepage shell with all 7 sections blocked out (no content yet)

### Phase 2 — Homepage
6. HeroVideo component with scroll-scrubbed video
7. StatsStrip with animated counters
8. Spec+ section with copy and virtual staging/video callout
9. Persona callout section with builder type switcher
10. Premium gallery teaser with pinned text + scrolling photo strip
11. FrameFlow Challenge CTA block
12. Final CTA with dark background video
13. EmailModal (timed, on load)

### Phase 3 — Work pages
14. Work index page (4 tiles linking to sub-pages)
15. Model Homes gallery page
16. Amenities gallery page
17. Spec Homes gallery page
18. Lifestyle gallery page (photo + video combined)
19. GalleryGrid component with regional filtering

### Phase 4 — Services pages
20. Services index page (7 services in grid)
21. Premium page (gallery-first, regional filter)
22. Listing page
23. Video Production page
24. Virtual Staging page
25. Virtual Video page
26. Matterport page

### Phase 5 — Offerings pages
27. Offerings index
28. FrameFlow LP (platform, ordering entry point, Challenge)
29. Spec+ LP (package, primary product push)
30. Regional Partnerships LP (VP/C-Suite audience)
31. FrameFlow Premium (password-protected draft)

### Phase 6 — Markets
32. Markets index (3 dimension tiles)
33. By Type page (5 segments with small galleries)
34. By Role index + 4 persona pages (Coordinators, Directors, Executive, C-Suite)
35. By Region page with Mapbox interactive map

### Phase 7 — Supporting pages
36. About Us (full rewrite per brief)
37. Contact page (multi-step form)
38. Blog index + MDX post template
39. Campaign pages (Beazer, Sell Faster Challenge, Demo)
40. 404 page

### Phase 8 — Polish
41. Mobile responsiveness pass on all pages
42. Scroll interactions + parallax tuning
43. Page transition animations
44. SEO metadata on all pages (title, description, OG tags)
45. Vercel Analytics + Google Analytics setup
46. Performance audit (Lighthouse target: 90+ on all metrics)

---

## Blog / CMS (Sanity)

**Platform:** Sanity CMS (headless)
**Project ID:** `5xi4v6mr`
**Dataset:** `production`
**Hosted Studio:** `dig-blog.sanity.studio`
**Embedded Studio:** `/studio` (inside the Next.js app)

### Architecture

| File/Dir | Purpose |
|---|---|
| `src/sanity/env.ts` | Project ID, dataset, API version |
| `src/sanity/client.ts` | Sanity client for server-side data fetching |
| `src/sanity/image.ts` | Image URL builder helper (`urlFor()`) |
| `src/sanity/queries.ts` | GROQ queries (`postsQuery`, `postBySlugQuery`, `postSlugsQuery`) |
| `src/sanity/schemas/post.ts` | Blog post document schema |
| `src/sanity/schemas/index.ts` | Schema registry |
| `sanity.config.ts` | Studio config (uses relative imports, not `@/` aliases, for Vite compatibility) |
| `sanity.cli.ts` | CLI config for `npx sanity deploy` |
| `src/app/studio/layout.tsx` | Studio layout (full-screen fixed overlay, no Nav/Footer) |
| `src/app/studio/[[...tool]]/page.tsx` | Studio catch-all route |
| `src/app/blog/page.tsx` | Blog index, fetches all posts from Sanity |
| `src/app/blog/[slug]/page.tsx` | Individual post page with Portable Text rendering |
| `src/components/PortableTextComponents.tsx` | Custom renderers for rich text (images, links, headings, blockquotes) |

### Blog post schema fields

| Field | Type | Notes |
|---|---|---|
| `title` | string | Required |
| `slug` | slug | Auto-generates from title |
| `excerpt` | text | Short summary for blog index cards |
| `coverImage` | image | With hotspot support |
| `author` | string | Defaults to "DIG Team" |
| `category` | string (enum) | Strategy, Case Study, Trends, Product Updates, Behind the Scenes |
| `publishedAt` | datetime | Required, used for sort order |
| `body` | Portable Text array | Supports H2-H4, bold, italic, links, inline images with alt/caption |

### How Nicole creates blog posts

1. Go to `dig-blog.sanity.studio` (or `/studio` on the live site)
2. Click "Blog Post" in the sidebar
3. Fill in title, click Generate on slug, add excerpt, cover image, category, author, body content
4. Hit Publish

### Migration from Webflow

All 24 blog posts were migrated from the Webflow DIG 2025 CMS (collection ID `6938ca3982ba4928bf350693`) using `scripts/migrate-webflow-to-sanity.mjs`. The script converted Webflow's HTML rich text to Sanity Portable Text and uploaded all cover/inline images to Sanity's asset CDN. Each post's original slug was preserved. The migration data source is saved at `webflow-blog-posts.json` (do not commit to production).

### Important notes

- `sanity.config.ts` must use relative imports (`./src/sanity/...`) not `@/` path aliases, because the Sanity CLI uses Vite (not Next.js) for builds.
- `basePath: "/studio"` is set in the Sanity config so the embedded studio routes correctly.
- `next.config.ts` includes `cdn.sanity.io` in `images.remotePatterns` for Next.js Image optimization.
- `styled-components` is installed as a peer dependency required by Sanity Studio.
- CORS origin `http://localhost:3000` must be added in the Sanity project dashboard (sanity.io/manage > API > CORS origins) for local dev.

---

## Notes and Constraints

- **No em dashes** anywhere in copy or UI text. Use commas, colons, or line breaks instead.
- **No SAG talent agencies** for any lifestyle shoot casting (cost constraint).
- Primary CTAs always point to: `Book a Strategy Call` or `Start the FrameFlow Challenge`.
- `daviesimaging.com` is LIVE on Vercel. Merging to `main` publishes to the public site. Webflow is retired.
- Canonical host is `https://www.daviesimaging.com` (the apex 307-redirects to it). Import `SITE_URL` from `src/lib/seo.ts` rather than writing the domain by hand.
- FrameFlow Premium page (`/offerings/frameflow-premium`) is built but password-protected via Next.js middleware until the pilot concludes.
- Virtual Video is also the listing video solution. DIG does NOT create listing video with real cameras. Do not refer to a separate "listing video" service anywhere on the site.
- Blog content lives in Sanity CMS (see Blog/CMS section below). Nicole can create and edit posts at `/studio` or `dig-blog.sanity.studio` without touching code.
- All images served from a CDN (Sanity CDN for blog, Cloudinary or Vercel Blob for other assets). No large images committed to the repo.
- Environment variables needed: `MAPBOX_PUBLIC_TOKEN`, `RESEND_API_KEY`, `MAILCHIMP_API_KEY`, `FRAMEFLOW_PREMIUM_PASSWORD`
