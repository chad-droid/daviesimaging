/**
 * Campaign plumbing for the email landing pages: keep the incoming UTM tags
 * on every link, hand them to the trial form and the demo request, and send
 * one named event to each analytics tool the site already runs.
 *
 * Browser only. Every function is a no-op on the server.
 */
import { track } from "@vercel/analytics";
import posthog from "posthog-js";

export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;
export type Utm = Partial<Record<(typeof UTM_KEYS)[number], string>>;

const STORE_KEY = "dig-utm";

/** Letters, digits and the few marks a campaign tag uses. Nothing else gets through. */
export function cleanUtmValue(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim().slice(0, 100);
  return /^[\w.\-+ ]+$/.test(t) ? t : null;
}

/**
 * The UTM tags on this visit. Read from the URL; remembered for the tab so
 * they survive the hop to /contact even if a link drops them.
 */
export function readUtm(): Utm {
  if (typeof window === "undefined") return {};
  const out: Utm = {};
  const params = new URLSearchParams(window.location.search);
  for (const k of UTM_KEYS) {
    const v = cleanUtmValue(params.get(k));
    if (v) out[k] = v;
  }
  try {
    if (Object.keys(out).length > 0) {
      window.sessionStorage.setItem(STORE_KEY, JSON.stringify(out));
    } else {
      const saved = JSON.parse(window.sessionStorage.getItem(STORE_KEY) ?? "{}");
      for (const k of UTM_KEYS) {
        const v = cleanUtmValue(saved?.[k]);
        if (v) out[k] = v;
      }
    }
  } catch {
    // Storage can be blocked. The URL is still the source of truth.
  }
  return out;
}

/** `href` with the UTM tags appended. Hash and existing query are kept. */
export function withUtm(href: string, utm: Utm): string {
  const entries = Object.entries(utm).filter(([, v]) => !!v) as [string, string][];
  if (entries.length === 0 || href.startsWith("#") || href.startsWith("mailto:")) return href;
  const hashAt = href.indexOf("#");
  const hash = hashAt >= 0 ? href.slice(hashAt) : "";
  const base = hashAt >= 0 ? href.slice(0, hashAt) : href;
  const qAt = base.indexOf("?");
  const params = new URLSearchParams(qAt >= 0 ? base.slice(qAt + 1) : "");
  for (const [k, v] of entries) if (!params.has(k)) params.set(k, v);
  return `${qAt >= 0 ? base.slice(0, qAt) : base}?${params.toString()}${hash}`;
}

type TrackWindow = Window & {
  gtag?: (command: string, event: string, params?: Record<string, unknown>) => void;
  clarity?: (action: string, ...args: unknown[]) => void;
};

/**
 * One event, sent to Vercel Analytics, GA4, PostHog and Clarity, with the
 * page path and the visit's UTM tags attached so reports can split by
 * utm_campaign.
 */
export function trackCampaignEvent(name: string, props: Record<string, string> = {}) {
  if (typeof window === "undefined") return;
  const payload: Record<string, string> = {
    page: window.location.pathname,
    ...readUtm(),
    ...props,
  };
  try {
    track(name, payload);
    const w = window as TrackWindow;
    w.gtag?.("event", name, payload);
    w.clarity?.("event", name);
    posthog.capture(name, payload);
  } catch {
    // A blocked tag must never break the page.
  }
}
