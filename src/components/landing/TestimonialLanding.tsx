/**
 * The shared template behind the four testimonial landing pages
 * (/sell-specs-faster, /sales-team-results, /hands-off-shoots, /easy-ordering).
 *
 * Top to bottom: the customer's quote, one line and one button, the digDesk
 * recording, three results, proof, the action block, a footer. There is no
 * site navigation (see CHROMELESS_PREFIXES in SiteShell), so the page has one
 * way forward. Content comes from src/data/landingPages.ts.
 */
import Image from "next/image";
import { DarkSection } from "@/components/DarkSection";
import { Eyebrow } from "@/components/Eyebrow";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { BuilderLogoStrip } from "@/components/BuilderLogoStrip";
import { getTestimonials, type Testimonial } from "@/data/testimonials";
import { CASE_STUDIES, type CaseStudy } from "@/app/modelmatch-datalibrary/caseStudies";
import {
  DIGDESK_RECORDING,
  type LandingAction,
  type LandingPageConfig,
  type LandingResult,
} from "@/data/landingPages";
import { CampaignLink, TrackedVideo, TrialForm } from "./LandingClient";

const BUTTON =
  "inline-flex items-center justify-center rounded-full bg-accent px-8 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover";
const TEXT_LINK = "text-sm font-medium text-text-muted transition-colors hover:text-text-light";

const ORDER_STEPS = ["Pick services", "See the total", "Place the order", "Track status", "Download"];

/** Six wins from six builders: three that sat unstaged first, three brand-new listings. */
const PROOF_SLUGS = [
  "3737-selborne-dr",
  "3067-miller-farm-ct",
  "282-laurel-hike",
  "3511-riley-st",
  "712-country-club-dr",
  "1100-mazzini-rd",
];
const PROOF_CASES: CaseStudy[] = PROOF_SLUGS.map((slug) => CASE_STUDIES.find((c) => c.slug === slug)).filter(
  (c): c is CaseStudy => !!c,
);

function one(id: string): Testimonial | undefined {
  return getTestimonials([id])[0];
}

/** Where a call to action leads on this page. */
function target(action: LandingAction, page: LandingPageConfig): { href: string; external?: boolean } {
  switch (action) {
    case "trial":
      // Pages without the form send trial traffic to the page that has it.
      return { href: page.action === "trial" ? "#start" : "/modelmatch-datalibrary#start" };
    case "demo":
      return { href: "/contact?intent=demo" };
    case "recording":
      return { href: "#recording" };
    case "register":
      return { href: "https://desk.daviesimaging.com/register", external: true };
  }
}

function Attribution({ t, dark = false }: { t: Testimonial; dark?: boolean }) {
  return (
    <footer className="mt-5">
      <p className={`text-sm font-semibold ${dark ? "text-text-light" : "text-text-dark"}`}>{t.name}</p>
      <p className="mt-0.5 text-sm text-text-muted">{[t.title, t.company].filter(Boolean).join(", ")}</p>
    </footer>
  );
}

/** Long quotes step down a size so the quote and the button share a phone's first screen. */
function heroQuoteSize(quote: string): string {
  if (quote.length <= 130) return "text-[2.125rem] leading-[1.12] sm:text-[3rem] lg:text-[3.75rem]";
  if (quote.length <= 200) return "text-[1.875rem] leading-[1.15] sm:text-[2.5rem] lg:text-[3rem]";
  return "text-[1.75rem] leading-[1.18] sm:text-[2.125rem] lg:text-[2.5rem]";
}

function Result({ result, index }: { result: LandingResult; index: number }) {
  const t = result.quoteId ? one(result.quoteId) : undefined;
  return (
    <div className="border-t border-border-light pt-6">
      <p className="text-xs font-bold uppercase tracking-[0.15em] text-accent">0{index + 1}</p>
      <h3 className="mt-3 text-[1.75rem] leading-[1.2]">{result.heading}</h3>
      {t ? (
        <blockquote className="mt-4">
          <p className="leading-relaxed text-text-body">&ldquo;{t.quote}&rdquo;</p>
          <Attribution t={t} />
        </blockquote>
      ) : (
        result.body && <p className="mt-4 leading-relaxed text-text-body">{result.body}</p>
      )}
    </div>
  );
}

function ProofCard({ c }: { c: CaseStudy }) {
  const days = c.afterApprox ? `~${c.after}` : `${c.after}`;
  return (
    <div className="w-[78%] flex-shrink-0 snap-start overflow-hidden rounded-xl border border-border-light bg-bg-surface sm:w-[46%] lg:w-auto">
      {/* Full frame: the photo keeps its own shape and is never cropped. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/mm-library/${c.images[0]}`}
        alt={`A ${c.builder} home in ${c.city}, staged with ModelMatch`}
        loading="lazy"
        className="block h-auto w-full"
      />
      <div className="p-5">
        <p className="flex items-baseline gap-2">
          <span
            className="text-[2.75rem] font-semibold leading-none text-accent"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {days}
          </span>
          <span className="text-sm text-text-muted">days to {c.closed ? "a buyer" : "contract"}</span>
        </p>
        <p className="mt-2 text-sm text-text-body">
          {c.story === "rescue" ? `After ${c.unstaged} days on the market unstaged` : "Brand-new listing"}
        </p>
        <p className="mt-3 text-sm font-semibold text-text-dark">{c.builder}</p>
        <p className="text-sm text-text-muted">{c.city}</p>
      </div>
    </div>
  );
}

export function TestimonialLanding({ page }: { page: LandingPageConfig }) {
  const hero = one(page.heroQuoteId);
  if (!hero) throw new Error(`Landing page "${page.slug}" has no approved hero quote.`);

  const recording = DIGDESK_RECORDING;
  // The recording carries its result's heading, so that result leaves the list.
  const results = page.results.filter((r) => !(r.recording && recording));
  const recordingResult = page.results.find((r) => r.recording);

  // Until the recording exists, a "watch" button has nothing to show: the
  // page falls back to its action block.
  const primary =
    page.primary.action === "recording" && !recording
      ? { label: page.action === "demo" ? "Book 15 minutes" : "Stage my first home free", action: page.action }
      : page.primary;
  const primaryTarget = target(primary.action, page);
  const secondaryTarget = page.secondary ? target(page.secondary.action, page) : null;

  return (
    <div data-landing={page.slug}>
      {/* 1 + 2. The quote, one line, one button */}
      <DarkSection className="text-text-light">
        <header className="mx-auto flex max-w-6xl items-center px-6 pt-6">
          <Image
            src="/dig-logo-light.png"
            alt="Davies Imaging Group"
            width={120}
            height={73}
            priority
            className="h-7 w-auto"
          />
        </header>
        <div
          className={`mx-auto grid max-w-6xl gap-10 px-6 pb-14 pt-10 lg:items-center lg:gap-16 lg:pb-24 lg:pt-20 ${
            page.heroClip ? "lg:grid-cols-[1fr_300px]" : ""
          }`}
        >
          <div className={page.heroClip ? "" : "max-w-4xl"}>
            <blockquote>
              <h1 className={`text-balance font-medium text-text-light ${heroQuoteSize(hero.quote)}`}>
                &ldquo;{hero.quote}&rdquo;
              </h1>
              <Attribution t={hero} dark />
            </blockquote>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-text-muted lg:text-xl">{page.line}</p>
            <div className="mt-7">
              <CampaignLink href={primaryTarget.href} external={primaryTarget.external} className={`${BUTTON} w-full sm:w-auto`}>
                {primary.label}
              </CampaignLink>
            </div>
          </div>
          {page.heroClip && (
            <TrackedVideo
              ambient
              src={page.heroClip.src}
              poster={page.heroClip.poster}
              label={`${hero.name}, ${hero.company}`}
              className="mx-auto w-full max-w-[300px] overflow-hidden rounded-2xl ring-1 ring-white/10"
            />
          )}
        </div>
      </DarkSection>

      {/* 3. Show it: an order placed in digDesk. Waits for the recording. */}
      {recording && (
        <section id="recording" className="scroll-mt-6 bg-bg-surface py-20 lg:py-24">
          <div className="mx-auto max-w-5xl px-6">
            <RevealOnScroll>
              <Eyebrow>digDesk</Eyebrow>
              <h2>{recordingResult ? recordingResult.heading : "An order in digDesk, start to finish"}</h2>
              <ol className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-text-muted">
                {ORDER_STEPS.map((step, i) => (
                  <li key={step}>
                    <span className="font-semibold text-accent">{i + 1}</span> {step}
                  </li>
                ))}
              </ol>
              <TrackedVideo
                src={recording.src}
                poster={recording.poster}
                label="digDesk order recording"
                className="mt-8 rounded-2xl ring-1 ring-border-light"
              />
            </RevealOnScroll>
          </div>
        </section>
      )}

      {/* 4. Three results */}
      <section className="bg-bg-surface py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <RevealOnScroll>
            <div className={`grid gap-12 lg:gap-10 ${results.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
              {results.map((r) => (
                <Result key={r.heading} result={r} index={page.results.indexOf(r)} />
              ))}
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* 5. Proof strip */}
      <section className="bg-bg-light py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <RevealOnScroll>
            <Eyebrow>Proof</Eyebrow>
            <h2>
              Homes that found a buyer <strong>after ModelMatch</strong>.
            </h2>
            <p className="mt-4 max-w-2xl text-text-body">
              Each number is the days from staged photos going live to a buyer. Timelines come from MLS and portal records. We
              report the sequence, not the cause.
            </p>
          </RevealOnScroll>
          {/* Swipe row on phones, grid from desktop up. */}
          <div className="-mx-6 mt-10 flex snap-x snap-mandatory items-start gap-4 overflow-x-auto px-6 pb-4 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0">
            {PROOF_CASES.map((c) => (
              <ProofCard key={c.slug} c={c} />
            ))}
          </div>
        </div>
      </section>
      <BuilderLogoStrip headline="Trusted by homebuilders in 30+ markets" />

      {/* 6. Action block */}
      {page.action === "trial" ? (
        <DarkSection id="start" className="scroll-mt-6 py-20 text-text-light lg:py-24">
          <div className="mx-auto max-w-3xl px-6">
            <RevealOnScroll>
              <Eyebrow dark>Free trial</Eyebrow>
              <h2 className="text-text-light">
                Your First Home is <strong>Free</strong>.
              </h2>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-text-muted">
                The first 8 staged images are on us. You get them back in one business day. No card. After that,
                staging is $25 an image.
              </p>
            </RevealOnScroll>
            <div className="theme-light mt-10 overflow-hidden rounded-2xl bg-white ring-1 ring-white/10">
              <TrialForm />
            </div>
            {page.secondary && secondaryTarget && (
              <p className="mt-8 text-sm text-text-muted">
                Want to talk first?{" "}
                <CampaignLink
                  href={secondaryTarget.href}
                  external={secondaryTarget.external}
                  className="font-medium text-text-light underline-offset-4 transition-colors hover:underline"
                >
                  {page.secondary.label} &rarr;
                </CampaignLink>
              </p>
            )}
          </div>
        </DarkSection>
      ) : (
        <DarkSection id="start" className="scroll-mt-6 py-20 text-text-light lg:py-24">
          <div className="mx-auto max-w-3xl px-6">
            <RevealOnScroll>
              <Eyebrow dark>15 minutes</Eyebrow>
              <h2 className="text-text-light">
                See it on a <strong>15 minute call</strong>.
              </h2>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-text-muted">
                Leave your details, then pick a time. We show you digDesk and answer questions about your markets.
                Virtual staging is $25 an image, and the first 8 are on us.
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                <CampaignLink href="/contact?intent=demo" className={`${BUTTON} w-full sm:w-auto`}>
                  Book 15 minutes
                </CampaignLink>
                {page.secondary && secondaryTarget && (
                  <CampaignLink href={secondaryTarget.href} external={secondaryTarget.external} className={TEXT_LINK}>
                    {page.secondary.label} &rarr;
                  </CampaignLink>
                )}
              </div>
            </RevealOnScroll>
          </div>
        </DarkSection>
      )}

      {/* 7. Footer. No navigation. */}
      <footer className="border-t border-white/10 bg-bg-dark px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <a href="mailto:support@daviesimaging.com" className="transition-colors hover:text-white">
            support@daviesimaging.com
          </a>
          <p>&copy; {new Date().getFullYear()} Davies Imaging Group</p>
        </div>
      </footer>
    </div>
  );
}

/** Metadata shared by the four pages. They are for email traffic, so search engines are told to skip them. */
export function landingMetadata(page: LandingPageConfig) {
  const t = one(page.heroQuoteId);
  return {
    title: page.metaTitle,
    description: t ? `${t.name}, ${t.title ? `${t.title}, ` : ""}${t.company}: "${t.quote}"` : undefined,
    alternates: { canonical: `/${page.slug}` },
    robots: { index: false, follow: false },
  };
}
