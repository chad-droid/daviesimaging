"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { Eyebrow } from "@/components/Eyebrow";
import { DarkSection } from "@/components/DarkSection";
import { track } from "@vercel/analytics";
import posthog from "posthog-js";
import { useSpamGuard } from "@/components/SpamGuard";
import { readUtm, trackCampaignEvent } from "@/lib/campaign";

/** Same calendar the podcast page books on. */
const CALENDLY_URL = "https://calendly.com/chaddavies/dig-disco-with-chad";

/** Intents that end in a conversation, so the visitor can pick a time at once. */
const BOOKABLE = new Set(["demo", "strategy", "sarah-podcast"]);

type TrackWindow = Window & {
  gtag?: (command: string, event: string, params?: Record<string, unknown>) => void;
  clarity?: (action: string, ...args: unknown[]) => void;
};

/** One lead event per successful submit, so form leads are countable. */
function trackLead(intent: string) {
  try {
    track("contact_lead", { intent });
    const w = window as TrackWindow;
    w.gtag?.("event", "generate_lead", { method: "contact_form", intent });
    w.clarity?.("event", "contact_lead");
  } catch {
    // Analytics must never break the thank-you screen.
  }
}

/** The three tiles on the picker, in display order. */
const TILES = ["trial", "demo", "other"];

const options = [
  {
    id: "demo",
    title: "Schedule Demo",
    description: "Fifteen minutes. You see digDesk and how your homes get ordered, tracked, and delivered.",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
      </svg>
    ),
  },
  {
    id: "trial",
    title: "Start Free Trial",
    description: "Send us one of your spec homes. You get eight staged photos back, free.",
    href: "/modelmatch-datalibrary",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
      </svg>
    ),
  },
  {
    id: "strategy",
    title: "Book a Strategy Call",
    description: "Talk through your marketing goals and see where DIG fits.",
    // Not a tile. Reached from CTAs across the site (?intent=strategy).
    hidden: true,
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
      </svg>
    ),
  },
  {
    id: "other",
    title: "Something Else",
    description: "A question, a partnership, press. Tell us what you need.",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  // Hidden option reached only via /sarahpod's CTAs (?intent=sarah-podcast).
  // Filtered out of the visible picker below; exists so selectedOpt resolves
  // and the form submits with a distinct intent value that Chad can tag on
  // in Slack / Resend.
  {
    id: "sarah-podcast",
    title: "Just Make It Pretty Podcast",
    description:
      "You heard Chad on Just Make It Pretty with Sarah Haynes. Let's get your sample room staged.",
    hidden: true,
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
      </svg>
    ),
  },
];

/**
 * Reads ?intent= and lifts it into ContactContent's state.
 *
 * useSearchParams() opts its whole subtree out of server rendering. When
 * ContactContent called it directly, the entire page — H1, intro copy, and all
 * the intent tiles — was missing from the served HTML, so crawlers that do
 * not execute JavaScript saw an empty page. Isolating the hook in this
 * null-rendering child keeps everything else server-rendered.
 */
function IntentParam({ onIntent }: { onIntent: (intent: string) => void }) {
  const searchParams = useSearchParams();
  const intentParam = searchParams.get("intent");
  useEffect(() => {
    // Only intents that open the form. An unknown value, or one that belongs
    // to an option that links away (trial), falls back to the picker
    // instead of rendering an empty page.
    const opt = options.find((o) => o.id === intentParam);
    if (opt && !("href" in opt && opt.href)) onIntent(opt.id);
  }, [intentParam, onIntent]);
  return null;
}

function ContactContent() {
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { HoneypotField, getSpamFields } = useSpamGuard();
  const router = useRouter();

  if (submitted) {
    const bookable = selected !== null && BOOKABLE.has(selected);
    return (
      <section className="flex min-h-screen items-center bg-bg-surface py-24">
        <div className="mx-auto max-w-2xl px-6 text-center">
          <RevealOnScroll>
            <Eyebrow>Thank You</Eyebrow>
            <h1>
              {bookable ? (
                <>Got it. Now pick a <strong>time</strong>.</>
              ) : (
                <>We&rsquo;ll be in <strong>touch</strong>.</>
              )}
            </h1>
            <p className="mt-5 text-text-body">
              {bookable
                ? "Grab a slot on the calendar and you are booked. If nothing fits, we will reach out within 1 business day."
                : "Someone from the DIG team will reach out within 1 business day."}
            </p>
            {bookable && (
              <a
                href={CALENDLY_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  try {
                    track("contact_calendar_click", { intent: selected ?? "" });
                    posthog.capture("calendar_booking_started", {
                      contact_intent: selected ?? "unknown",
                    });
                  } catch {}
                }}
                className="cta-button mt-8 inline-flex rounded-full bg-accent px-8 py-3.5 text-text-light transition-colors hover:bg-accent-hover"
              >
                Pick a Time
              </a>
            )}
            <div className="mt-10 rounded-lg border border-border-light bg-bg-light p-6 text-left">
              <p className="text-sm font-semibold text-text-dark">What happens next</p>
              <ul className="mt-3 space-y-2 text-sm text-text-body">
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 block h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {bookable
                    ? "Choose a time above and the call is on your calendar"
                    : "We review your submission within 1 business day"}
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 block h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {selected === "signup"
                    ? "We activate your digDesk account and send login details"
                    : selected === "demo"
                    ? "We walk you through digDesk and FrameFlow Studio in 15 minutes"
                    : selected === "sarah-podcast"
                    ? "Bring a listing photo and a couple of model home references to your 20-minute call"
                    : selected === "strategy"
                    ? "We come to the call with a plan tailored to your homes"
                    : "We reply to your message directly"}
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 block h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  You can also create your account directly at{" "}
                  <a href="https://desk.daviesimaging.com/register" target="_blank" rel="noopener noreferrer" className="font-medium text-accent hover:underline">
                    desk.daviesimaging.com
                  </a>
                </li>
              </ul>
            </div>
            <Link href="/" className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-text-body hover:text-accent">
              &larr; Back to home
            </Link>
          </RevealOnScroll>
        </div>
      </section>
    );
  }

  const selectedOpt = options.find((o) => o.id === selected);

  return (
    <div className="theme-dark">
    {/* Hero: only on the picker. The form view opens straight on the form. */}
    {!selected && (
      <DarkSection fadeBottom className="pb-20 pt-28 text-text-light">
        <div className="mx-auto max-w-5xl px-6">
          <RevealOnScroll>
            <Eyebrow dark>Get in Touch</Eyebrow>
            <h1 className="text-text-light">
              What brings you <strong>here</strong>?
            </h1>
            <p className="mt-6 max-w-2xl text-xl leading-relaxed text-text-muted">
              Pick one and we&rsquo;ll take it from there.
            </p>
          </RevealOnScroll>
        </div>
      </DarkSection>
    )}
    <section className={`bg-bg-surface ${selected ? "min-h-screen py-24" : "pb-24 pt-4"}`}>
      <Suspense fallback={null}>
        <IntentParam onIntent={setSelected} />
      </Suspense>
      <div className={`mx-auto px-6 ${selected ? "max-w-2xl" : "max-w-5xl"}`}>

        {/* Step 1: Choose */}
        {!selected && (
          <RevealOnScroll>
            <div className="mx-auto grid max-w-sm gap-4 lg:max-w-none lg:grid-cols-3 lg:gap-6">
              {TILES.map((id) => options.find((o) => o.id === id)!).map((opt, i) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    posthog.capture("contact_intent_selected", {
                      contact_intent: opt.id,
                    });
                    if ("href" in opt && opt.href) router.push(opt.href);
                    else setSelected(opt.id);
                  }}
                  className={`group flex aspect-square w-full flex-col justify-between rounded-2xl border p-7 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg lg:p-8 ${
                    i === 0
                      ? "theme-light border-bg-surface bg-bg-surface"
                      : "border-border-light bg-bg-light hover:border-accent"
                  }`}
                >
                  <span className="text-accent">
                    {opt.icon}
                  </span>
                  <div>
                    <h2 className="text-[2rem] leading-[1.1]">
                      {opt.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-text-body">
                      {opt.description}
                    </p>
                    <span className={`mt-5 inline-flex items-center gap-1.5 text-sm font-semibold transition-transform group-hover:translate-x-1 ${i === 0 ? "text-text-dark" : "text-accent"}`}>
                      {opt.id === "trial" ? "Start now" : opt.id === "demo" ? "Pick a time" : "Send a message"}
                      <span aria-hidden="true">&rarr;</span>
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <p className="mt-8 text-center text-xs text-text-muted">
              Already have an account?{" "}
              <a href="https://desk.daviesimaging.com" target="_blank" rel="noopener noreferrer" className="font-medium text-text-dark hover:text-accent">
                Log in to digDesk &rarr;
              </a>
            </p>
          </RevealOnScroll>
        )}

        {/* Step 2: Form */}
        {selected && selectedOpt && (
          <RevealOnScroll>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-text-muted transition-colors hover:text-text-dark"
            >
              <span aria-hidden="true">&larr;</span> Back
            </button>

            <Eyebrow>{selectedOpt.title}</Eyebrow>
            <h2>
              {selected === "demo" && <>Let&rsquo;s book your <strong>walkthrough</strong>.</>}
              {selected === "strategy" && <>Tell us about your <strong>goals</strong>.</>}
              {selected === "other" && <>How can we <strong>help</strong>?</>}
              {selected === "sarah-podcast" && <>Let&rsquo;s stage your <strong>sample room</strong>.</>}
            </h2>
            <p className="mt-4 text-text-body">
              {selected === "demo"
                ? "Leave your details, then pick a time on the next screen. 15 minutes, no deck, no pressure."
                : selected === "sarah-podcast"
                ? "Leave your details, then pick a time for a 20-minute call with Chad. Bring a listing photo and a couple of model home references. He'll stage one room on us."
                : selected === "strategy"
                ? "Leave your details, then pick a time on the next screen. No long sales process."
                : "No long sales process. Just tell us what you need."}
            </p>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setLoading(true);
                setError(null);
                const fd = new FormData(e.currentTarget);
                try {
                  const res = await fetch("/api/contact", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      firstName: fd.get("firstName"),
                      lastName: fd.get("lastName"),
                      email: fd.get("email"),
                      company: fd.get("company"),
                      message: fd.get("message"),
                      intent: selectedOpt.title,
                      // Campaign tags carried from an email landing page.
                      utm: readUtm(),
                      ...getSpamFields(fd),
                    }),
                  });
                  if (!res.ok) throw new Error("Submission failed");
                  trackLead(selectedOpt.id);
                  posthog.capture("contact_form_submitted", {
                    contact_intent: selectedOpt.id,
                  });
                  if (selectedOpt.id === "demo") trackCampaignEvent("demo_request_submit");
                  setSubmitted(true);
                } catch {
                  setError("Something went wrong. Please try again or email us directly at info@daviesimaging.com.");
                } finally {
                  setLoading(false);
                }
              }}
              className="mt-10 space-y-6"
            >
              <HoneypotField />
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="firstName" className="meta-text mb-1.5 block">First Name</label>
                  <input
                    id="firstName" name="firstName" type="text" required
                    className="w-full rounded-lg border border-border-light px-4 py-3 text-sm text-text-dark outline-none transition-colors focus:border-accent"
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="meta-text mb-1.5 block">Last Name</label>
                  <input
                    id="lastName" name="lastName" type="text" required
                    className="w-full rounded-lg border border-border-light px-4 py-3 text-sm text-text-dark outline-none transition-colors focus:border-accent"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="meta-text mb-1.5 block">Email</label>
                <input
                  id="email" name="email" type="email" required
                  className="w-full rounded-lg border border-border-light px-4 py-3 text-sm text-text-dark outline-none transition-colors focus:border-accent"
                />
              </div>

              <div>
                <label htmlFor="company" className="meta-text mb-1.5 block">Company / Builder</label>
                <input
                  id="company" name="company" type="text"
                  className="w-full rounded-lg border border-border-light px-4 py-3 text-sm text-text-dark outline-none transition-colors focus:border-accent"
                />
              </div>

              <div>
                <label htmlFor="message" className="meta-text mb-1.5 block">
                  {selected === "demo"
                    ? "Anything we should know before the call?"
                    : selected === "sarah-podcast"
                    ? "Anything we should know before Chad calls?"
                    : selected === "other"
                    ? "How can we help?"
                    : "Tell us about your homes"}
                </label>
                <textarea
                  id="message" name="message" rows={4}
                  placeholder={
                    selected === "demo"
                      ? "Markets, volume, specific questions about FrameFlow or Spec+..."
                      : selected === "sarah-podcast"
                      ? "Which episode hit? How many specs are you staging right now? Which model home would you want to reference first?"
                      : selected === "other"
                      ? "Tell us what you are looking for."
                      : "How many specs are you sitting on? What markets? What's your biggest challenge right now?"
                  }
                  className="w-full rounded-lg border border-border-light px-4 py-3 text-sm text-text-dark placeholder:text-text-muted outline-none transition-colors focus:border-accent"
                />
              </div>

              {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="cta-button w-full rounded-full bg-accent px-8 py-3.5 text-text-light transition-colors hover:bg-accent-hover disabled:opacity-50"
              >
                {loading
                  ? "Sending..."
                  : selected === "demo"
                  ? "Continue to Scheduling"
                  : selected === "sarah-podcast" || selected === "strategy"
                  ? "Continue to Scheduling"
                  : "Send Message"}
              </button>
            </form>

            {/* Shortcut to self-serve signup */}
            {selected !== "signup" && (
              <div className="mt-8 rounded-xl border border-border-light bg-bg-light p-5">
                <p className="text-sm font-semibold text-text-dark">Want to skip ahead?</p>
                <p className="mt-1 text-sm text-text-body">
                  You can create your digDesk account directly. Our team reviews and activates all new accounts within 1 business day.
                </p>
                <a
                  href="https://desk.daviesimaging.com/register"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                >
                  Create your account at digDesk &rarr;
                </a>
              </div>
            )}
          </RevealOnScroll>
        )}

      </div>
    </section>
    </div>
  );
}

export default function ContactPage() {
  return <ContactContent />;
}
