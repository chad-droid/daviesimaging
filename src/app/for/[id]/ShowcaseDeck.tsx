"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { DarkSectionBg } from "@/components/DarkSectionBg";
import { Nav } from "@/components/Nav";
import MMSlider from "@/components/lp/MMSlider";
import {
  LINE_TAGLINES,
  SHOWCASE_MODULES,
  STAGE_LINES,
  type Line,
  type ModuleKey,
  type Stage,
  type ShowcaseModule,
} from "@/lib/showcaseModules";
import {
  ACTFLOW_FILMS,
  CINEFLOW_FILMS,
  DIGDESK_SHOT,
  LISTING_STILLS,
  MODELMATCH_PAIRS,
  MOMENTS_STILLS,
  PLANMATCH_BUILDERS,
  PREMIUM_SETS,
  SPEC_HOMES,
  type Film,
  type Still,
} from "./showcaseContent";

/**
 * /for/[id]: client product showcase. Full-screen deck (arrow keys, swipe, #n
 * deep links) under the site's own navbar, so a client can move from the deck
 * to any page on the site. Personalized per client with their name, logo, and
 * the people it was prepared for.
 *
 * Brand rules applied: ink + paper + one violet; builder logos keep their own
 * colors and sit on a white tile (or an ink tile when the admin picks a
 * reversed logo); staged images are labeled as virtual staging.
 *
 * Swipe navigation ignores touches that start inside [data-noswipe] (the
 * ModelMatch slider), so dragging the slider does not change slides.
 */

export type ShowcaseClient = {
  builderName: string;
  logoUrl: string | null;
  logoBg: "light" | "dark";
  attendees: { name: string; title?: string }[];
  meetingDate: string | null;
  openingLine: string | null;
  preparedBy: string | null;
  modules: ModuleKey[]; // already filtered to available modules, any order
};

type Lightbox = { stills: Still[]; index: number } | null;

type SlideCtx = {
  client: ShowcaseClient;
  active: boolean;
  go: (n: number) => void;
  openLightbox: (stills: Still[], index: number) => void;
  /** Modules in this deck, in order (lineup cards). */
  modules: ShowcaseModule[];
  /** This slide's product number ("02") and how many products the deck has. */
  n: string;
  of: string;
  /** The product this slide shows (product slides only). */
  mod?: ShowcaseModule;
};

type SlideDef = { key: string; dark: boolean; render: (ctx: SlideCtx) => React.ReactNode };

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function ShowcaseDeck({ client }: { client: ShowcaseClient }) {
  const [current, setCurrent] = useState(0);
  const [lightbox, setLightbox] = useState<Lightbox>(null);
  const [showHint, setShowHint] = useState(false);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);

  // Cover, lineup, the chosen product modules in catalog order, then the close.
  const modules = useMemo(
    () => SHOWCASE_MODULES.filter((m) => m.available && client.modules.includes(m.key)),
    [client.modules],
  );
  const slides = useMemo<SlideDef[]>(
    () => [COVER, ...(modules.length > 1 ? [LINEUP] : []), ...modules.map((m) => MODULE_SLIDES[m.key]), CLOSE],
    [modules],
  );
  const total = slides.length;
  const firstModuleSlide = modules.length > 1 ? 2 : 1;

  const show = useCallback(
    (n: number) => {
      const clamped = Math.max(0, Math.min(total - 1, n));
      setCurrent(clamped);
      const hash = `#${clamped + 1}`;
      if (window.location.hash !== hash) window.history.replaceState(null, "", hash);
    },
    [total],
  );

  useEffect(() => {
    const el = slideRefs.current[current];
    if (el) el.scrollTop = 0;
  }, [current]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (lightbox) {
        if (e.key === "Escape") setLightbox(null);
        else if (e.key === "ArrowRight")
          setLightbox((lb) => lb && { ...lb, index: (lb.index + 1) % lb.stills.length });
        else if (e.key === "ArrowLeft")
          setLightbox((lb) => lb && { ...lb, index: (lb.index - 1 + lb.stills.length) % lb.stills.length });
        return;
      }
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        show(current + 1);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        show(current - 1);
      } else if (e.key === "Home") show(0);
      else if (e.key === "End") show(total - 1);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [current, show, total, lightbox]);

  useEffect(() => {
    let x: number | null = null;
    function onStart(e: TouchEvent) {
      const t = e.target as HTMLElement | null;
      x = t?.closest("[data-noswipe]") ? null : e.changedTouches[0].clientX;
    }
    function onEnd(e: TouchEvent) {
      if (x === null) return;
      const dx = e.changedTouches[0].clientX - x;
      x = null;
      if (Math.abs(dx) < 60) return;
      if (lightbox) {
        setLightbox((lb) =>
          lb && { ...lb, index: (lb.index + (dx < 0 ? 1 : -1) + lb.stills.length) % lb.stills.length },
        );
      } else show(current + (dx < 0 ? 1 : -1));
    }
    document.addEventListener("touchstart", onStart);
    document.addEventListener("touchend", onEnd);
    return () => {
      document.removeEventListener("touchstart", onStart);
      document.removeEventListener("touchend", onEnd);
    };
  }, [current, show, lightbox]);

  useEffect(() => {
    const n = parseInt(window.location.hash.slice(1), 10);
    if (!isNaN(n)) show(n - 1);
    const t1 = window.setTimeout(() => setShowHint(true), 900);
    const t2 = window.setTimeout(() => setShowHint(false), 5200);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onDark = slides[current].dark;
  const openLightbox = useCallback((stills: Still[], index: number) => setLightbox({ stills, index }), []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-bg-dark text-text-body">
      {/* The site's navbar, so clients can reach the rest of the site from the deck. */}
      <Nav />

      <main className="relative h-full w-full">
        {slides.map((s, i) => (
          <div
            key={s.key}
            ref={(el) => {
              slideRefs.current[i] = el;
            }}
            className={`absolute inset-0 overflow-auto transition-opacity duration-500 ease-out ${
              i === current ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
            }`}
            aria-hidden={i !== current}
          >
            {s.render({
              client,
              active: i === current,
              go: show,
              openLightbox,
              modules,
              n: pad(i - firstModuleSlide + 1),
              of: pad(modules.length),
              mod: modules[i - firstModuleSlide],
            })}
          </div>
        ))}
      </main>

      <footer
        className={`fixed inset-x-0 bottom-0 z-20 flex items-center gap-4 px-6 py-4 sm:px-10 ${
          onDark ? "text-white" : "text-text-body"
        }`}
      >
        <NavButton dark={onDark} disabled={current === 0} onClick={() => show(current - 1)} label="Previous slide">
          &larr; Prev
        </NavButton>
        <div className={`relative h-px flex-1 overflow-hidden ${onDark ? "bg-white/20" : "bg-border-light"}`}>
          <div
            className="absolute inset-y-0 left-0 bg-accent transition-[width] duration-500 ease-out"
            style={{ width: `${((current + 1) / total) * 100}%` }}
          />
        </div>
        <span
          className={`hidden text-[0.65rem] font-medium uppercase tracking-[0.25em] tabular-nums sm:inline ${
            onDark ? "text-white/60" : "text-text-muted"
          }`}
        >
          {pad(current + 1)} / {pad(total)}
        </span>
        <NavButton dark={onDark} disabled={current === total - 1} onClick={() => show(current + 1)} label="Next slide">
          Next &rarr;
        </NavButton>
      </footer>

      <div
        className={`pointer-events-none fixed bottom-20 left-1/2 z-30 hidden -translate-x-1/2 rounded bg-bg-dark/85 px-3 py-2 text-[0.7rem] font-medium uppercase tracking-[0.15em] text-text-light transition-opacity duration-500 sm:block ${
          showHint ? "opacity-100" : "opacity-0"
        }`}
      >
        Use <kbd className="mx-0.5 rounded bg-accent px-1.5 py-0.5 text-[0.65rem] text-white">&larr;</kbd>{" "}
        <kbd className="mx-0.5 rounded bg-accent px-1.5 py-0.5 text-[0.65rem] text-white">&rarr;</kbd> to navigate
      </div>

      {lightbox && <LightboxView lb={lightbox} setLb={setLightbox} />}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Building blocks
// ─────────────────────────────────────────────────────────────────────────────

function NavButton({
  dark,
  disabled,
  onClick,
  label,
  children,
}: {
  dark: boolean;
  disabled: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`rounded-full border px-4 py-2 text-[0.65rem] font-bold uppercase tracking-[0.18em] transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
        dark
          ? "border-white/30 text-white/90 enabled:hover:border-accent-dark-hover enabled:hover:text-accent-dark-hover"
          : "border-border-light text-text-body enabled:hover:border-accent enabled:hover:text-accent"
      }`}
    >
      {children}
    </button>
  );
}

function Shell({ dark, children, wide }: { dark?: boolean; children: React.ReactNode; wide?: boolean }) {
  return (
    <div
      className={`relative min-h-full px-6 pb-24 pt-24 sm:px-12 sm:pt-24 ${
        dark ? "bg-bg-dark text-text-light" : "bg-bg-light text-text-body"
      }`}
    >
      {dark && <DarkSectionBg glowIntensity={12} />}
      <div
        className={`relative z-[1] mx-auto flex min-h-[calc(100vh-12rem)] flex-col justify-center ${
          wide ? "max-w-7xl" : "max-w-6xl"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

function Kicker({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <p
      className={`mb-3 text-xs font-bold uppercase tracking-[0.15em] ${
        dark ? "text-accent-dark-hover" : "text-accent"
      }`}
    >
      {children}
    </p>
  );
}

function ProductHead({
  n,
  of,
  mod,
  name,
  sub,
  dark,
  children,
}: {
  n: string;
  of: string;
  mod?: ShowcaseModule;
  name: string;
  sub: string;
  dark?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.15em]">
        <span className={dark ? "text-white/60" : "text-text-muted"}>
          {n} of {of}
        </span>
        {mod && (
          <>
            <span className={dark ? "text-white/35" : "text-border-light"}> / </span>
            <span className={dark ? "text-accent-dark-hover" : "text-accent"}>
              {mod.stages.join(" + ")} &middot; {mod.line}
            </span>
          </>
        )}
      </p>
      <h2
        className={`font-heading text-[clamp(2.4rem,5vw,4.25rem)] font-medium leading-[1.02] tracking-tight ${
          dark ? "text-text-light" : "text-text-dark"
        }`}
      >
        {name}
      </h2>
      <p
        className={`mt-4 text-[1.05rem] font-semibold leading-snug sm:text-lg ${
          dark ? "text-text-light" : "text-text-dark"
        }`}
      >
        {sub}
      </p>
      {children && (
        <div className={`mt-3 max-w-[46ch] text-[0.95rem] leading-relaxed ${dark ? "text-white/70" : "text-text-muted"}`}>
          {children}
        </div>
      )}
      {mod && (
        <Link
          href={mod.href}
          className={`mt-5 inline-block text-sm font-semibold transition-colors ${
            dark ? "text-accent-dark-hover hover:text-white" : "text-accent hover:text-text-dark"
          }`}
        >
          {`See the ${mod.name} page →`}
        </Link>
      )}
    </div>
  );
}

function BuilderLogo({ client, size = "md" }: { client: ShowcaseClient; size?: "md" | "lg" }) {
  if (!client.logoUrl) return null;
  // A reversed (white) logo sits directly on the ink slides with no tile or
  // border. A standard logo keeps its own colors on a white tile.
  const tile = client.logoBg === "dark" ? "" : "rounded-xl bg-white px-6 py-4 shadow-sm";
  const h = size === "lg" ? "h-14 sm:h-16" : "h-10 sm:h-12";
  return (
    <div className={`inline-flex items-center justify-center ${tile}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={client.logoUrl} alt={`${client.builderName} logo`} className={`${h} w-auto max-w-[220px] object-contain`} />
    </div>
  );
}

function formatDate(s: string | null): string | null {
  if (!s) return null;
  const d = /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(`${s}T12:00:00`) : new Date(s);
  if (isNaN(d.getTime())) return s;
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

/** Autoplays muted while its slide is showing; pauses when it isn't. */
function FilmPlayer({ film, active, className = "" }: { film: Film; active: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const sync = () => setMuted(v.muted);
    v.addEventListener("volumechange", sync);
    if (active) {
      v.play().catch(() => {});
    } else {
      v.pause();
      v.muted = true;
    }
    return () => v.removeEventListener("volumechange", sync);
  }, [active, film.video]);

  return (
    <div className={`group relative overflow-hidden rounded-2xl bg-black shadow-2xl ring-1 ring-white/10 ${className}`}>
      <video
        ref={ref}
        key={film.video}
        src={film.video}
        poster={film.poster}
        muted
        loop
        playsInline
        preload={active ? "auto" : "none"}
        className="aspect-video h-full w-full object-cover"
      />
      <button
        type="button"
        onClick={() => {
          const v = ref.current;
          if (!v) return;
          v.muted = !v.muted;
          if (v.paused) v.play().catch(() => {});
        }}
        className="absolute bottom-3 right-3 rounded-full bg-black/55 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-white/90 backdrop-blur transition-colors hover:bg-accent"
        aria-label={muted ? "Turn sound on" : "Turn sound off"}
      >
        {muted ? "Sound on" : "Sound off"}
      </button>
    </div>
  );
}

function Tabs({
  items,
  value,
  onChange,
  dark,
}: {
  items: string[];
  value: number;
  onChange: (i: number) => void;
  dark?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((label, i) => (
        <button
          key={label}
          type="button"
          onClick={() => onChange(i)}
          className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
            i === value
              ? "border-accent bg-accent text-white"
              : dark
                ? "border-white/20 text-white/70 hover:border-white/50 hover:text-white"
                : "border-border-light text-text-muted hover:border-accent hover:text-accent"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function StillGrid({
  stills,
  onOpen,
  cols = 3,
  label,
  vertical,
}: {
  stills: Still[];
  onOpen: (i: number) => void;
  cols?: 3 | 4 | 5;
  label?: string;
  vertical?: boolean;
}) {
  const colClass = cols === 5 ? "grid-cols-3 md:grid-cols-5" : cols === 4 ? "grid-cols-2 md:grid-cols-4" : "grid-cols-2 md:grid-cols-3";
  return (
    <div className={`grid gap-2 sm:gap-3 ${colClass}`}>
      {stills.map((s, i) => (
        <button
          key={s.src}
          type="button"
          onClick={() => onOpen(i)}
          className="group relative overflow-hidden rounded-xl bg-black/5"
          aria-label={`Enlarge: ${s.alt}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={s.thumb}
            alt={s.alt}
            loading="lazy"
            className={`${vertical ? "aspect-[9/16]" : "aspect-[3/2]"} w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]`}
          />
          {label && (
            <span className="absolute left-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-[0.15em] text-white/90 backdrop-blur">
              {label}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

function LightboxView({ lb, setLb }: { lb: NonNullable<Lightbox>; setLb: (l: Lightbox) => void }) {
  const s = lb.stills[lb.index];
  const step = (d: number) => setLb({ ...lb, index: (lb.index + d + lb.stills.length) % lb.stills.length });
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 sm:p-10"
      onClick={() => setLb(null)}
      role="dialog"
      aria-label="Image viewer"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={s.src}
        alt={s.alt}
        className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      />
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          step(-1);
        }}
        className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-4 py-3 text-white hover:bg-accent sm:left-6"
        aria-label="Previous image"
      >
        &larr;
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          step(1);
        }}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-4 py-3 text-white hover:bg-accent sm:right-6"
        aria-label="Next image"
      >
        &rarr;
      </button>
      <button
        type="button"
        onClick={() => setLb(null)}
        className="absolute right-4 top-4 rounded-full bg-white/10 px-3 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-white hover:bg-accent"
      >
        Close
      </button>
      <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-xs text-white/60">
        {s.alt} &middot; {lb.index + 1} / {lb.stills.length}
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Slides
// ─────────────────────────────────────────────────────────────────────────────

function CoverSlide({ client }: SlideCtx) {
  const date = formatDate(client.meetingDate);
  const names = client.attendees.map((a) => a.name);
  return (
    <div className="relative min-h-full overflow-hidden bg-bg-dark px-6 pb-28 pt-24 text-text-light sm:px-12">
      <DarkSectionBg glowIntensity={16} />
      <div className="relative z-[1] mx-auto flex min-h-[calc(100vh-13rem)] max-w-6xl flex-col justify-center">
        <div className="mb-10">
          <BuilderLogo client={client} size="lg" />
        </div>
        <p className="mb-4 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.15em] text-accent-dark-hover">
          <span className="h-px w-10 bg-accent-dark-hover" />
          Davies Imaging Group &middot; {client.builderName}
        </p>
        <h1 className="max-w-[16ch] font-heading text-[clamp(2.8rem,7vw,5.75rem)] font-medium leading-[1.02] tracking-[-0.01em] text-text-light">
          Marketing assets that <strong className="font-semibold">move homes.</strong>
        </h1>
        <p className="lead-text mt-6 max-w-[48ch] text-white/75">
          {client.openingLine || `A look at what else DIG can take on for ${client.builderName}.`}
        </p>
        {(names.length > 0 || date || client.preparedBy) && (
          <div className="mt-14 grid max-w-3xl gap-6 border-t border-white/10 pt-6 text-sm sm:grid-cols-[1fr_auto]">
            {names.length > 0 && (
              <div>
                <p className="mb-2 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-white/40">Prepared for</p>
                <ul className="flex flex-wrap gap-x-6 gap-y-1.5">
                  {client.attendees.map((a) => (
                    <li key={a.name} className="text-white/85">
                      {a.name}
                      {a.title && <span className="text-white/45"> &middot; {a.title}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {(date || client.preparedBy) && (
              <div className="sm:text-right">
                <p className="mb-2 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-white/40">
                  {date ? "Date" : "From"}
                </p>
                <p className="text-white/85">{[date, client.preparedBy].filter(Boolean).join(" · ")}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const COUNT_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const LINEUP_COLS: Record<number, string> = {
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-3 xl:grid-cols-6",
  7: "lg:grid-cols-4 xl:grid-cols-7",
  8: "lg:grid-cols-4",
};
const STAGE_COLS: Record<number, string> = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3" };

function LineupSlide({ go, modules }: SlideCtx) {
  const lines = (["Production", "Flow", "Match"] as Line[]).filter((l) => modules.some((m) => m.line === l));
  const stages = (["Lead", "Launch", "List"] as Stage[]).filter((st) => modules.some((m) => m.stages.includes(st)));
  return (
    <Shell wide>
      <Kicker>The lineup</Kicker>
      {/* The site's own framing (homepage hero eyebrow), cut to the stages this deck covers. */}
      <h2 className="max-w-[24ch] font-heading text-[clamp(2.2rem,4.5vw,3.75rem)] font-medium leading-[1.05] tracking-tight text-text-dark">
        {stages.length > 1 ? (
          <>
            From {stages.slice(0, -1).map((st) => st.toLowerCase()).join(" to ")} to{" "}
            <strong className="font-semibold">{stages[stages.length - 1].toLowerCase()}</strong>.
          </>
        ) : (
          <>
            Built for <strong className="font-semibold">{stages[0]}</strong>.
          </>
        )}
      </h2>
      <p className="mt-4 max-w-[72ch] text-text-muted">
        {COUNT_WORDS[modules.length] ?? modules.length} services, in the order you need them. Order, track, revise, and
        pay for every one of them in digDesk.
      </p>
      <div className={`mt-6 grid max-w-6xl gap-x-8 gap-y-3 text-sm leading-relaxed text-text-body ${STAGE_COLS[stages.length] ?? ""}`}>
        {stages.map((st) => (
          <p key={st} className="border-l-2 border-accent pl-3">
            <strong className="block font-semibold text-text-dark">{st}</strong>
            {STAGE_LINES[st]}
          </p>
        ))}
      </div>
      <div className={`mt-8 grid gap-3 sm:grid-cols-2 ${LINEUP_COLS[modules.length] ?? "lg:grid-cols-3"}`}>
        {modules.map((p, i) => (
          <button
            key={p.key}
            type="button"
            onClick={() => go(i + 2)}
            className="group flex flex-col rounded-2xl border border-border-light bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-lg"
          >
            <span className="font-heading text-2xl italic text-accent">{pad(i + 1)}</span>
            <span className="mt-3 font-heading text-[1.75rem] font-medium leading-none text-text-dark">{p.name}</span>
            <span className="mt-2 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-text-muted">
              {p.stages.join(" + ")} &middot; {p.line}
            </span>
            <span className="mt-3 flex-1 text-sm leading-relaxed text-text-body">{p.blurb}</span>
            <span className="mt-4 text-xs font-bold text-accent opacity-0 transition-opacity group-hover:opacity-100">
              See it &rarr;
            </span>
          </button>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2 border-t border-border-light pt-5 text-sm text-text-muted">
        {lines.map((l) => (
          <span key={l}>
            <strong className="mr-2 text-text-dark">{l}</strong>
            {LINE_TAGLINES[l].charAt(0).toLowerCase() + LINE_TAGLINES[l].slice(1)}
          </span>
        ))}
      </div>
    </Shell>
  );
}

function PlanMatchSlide({ openLightbox, n, of, mod }: SlideCtx) {
  const [b, setB] = useState(0);
  const [p, setP] = useState(0);
  const builder = PLANMATCH_BUILDERS[b];
  const plan = builder.plans[Math.min(p, builder.plans.length - 1)];
  return (
    <Shell wide>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-center">
        <div>
          <ProductHead n={n} of={of} mod={mod} name="PlanMatch" sub="Don't call it rendering.">
            Photorealistic images of your homes before they are built, made from your construction plans and
            finishes. Days, not months, so you can pre-sell a plan before a model exists.
          </ProductHead>
          <div className="mt-8">
            <Tabs
              items={PLANMATCH_BUILDERS.map((x) => x.label)}
              value={b}
              onChange={(k) => {
                setB(k);
                setP(0);
              }}
            />
          </div>
          {builder.note && <p className="mt-4 max-w-[42ch] text-sm text-text-muted">{builder.note}</p>}
        </div>
        <div className="space-y-4">
          {builder.plans.length > 1 && (
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold">
              {builder.plans.map((x, k) => (
                <button
                  key={x.label}
                  type="button"
                  onClick={() => setP(k)}
                  className={`border-b-2 pb-1 transition-colors ${
                    k === p ? "border-accent text-text-dark" : "border-transparent text-text-muted hover:text-accent"
                  }`}
                >
                  {x.label}
                </button>
              ))}
            </div>
          )}
          <StillGrid stills={plan.stills} cols={4} onOpen={(k) => openLightbox(plan.stills, k)} />
        </div>
      </div>
    </Shell>
  );
}

function CineFlowSlide({ active, n, of, mod }: SlideCtx) {
  const [i, setI] = useState(0);
  return (
    <Shell dark wide>
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <div>
          <ProductHead n={n} of={of} mod={mod} name="CineFlow" sub="Cinematic video, without another shoot." dark>
            CineFlow relights each of your spaces, adds new angles, and gives you lifelike cinematic sequences from
            your existing model photography. Ready for your website, social, and the sales center screen.
          </ProductHead>
          <div className="mt-8">
            <Tabs items={CINEFLOW_FILMS.map((f) => f.label)} value={i} onChange={setI} dark />
          </div>
        </div>
        <FilmPlayer film={CINEFLOW_FILMS[i]} active={active} />
      </div>
    </Shell>
  );
}

function ActFlowSlide({ active, n, of, mod }: SlideCtx) {
  const [i, setI] = useState(0);
  return (
    <Shell dark wide>
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <div>
          <ProductHead n={n} of={of} mod={mod} name="ActFlow" sub="What life looks like in your homes." dark>
            ActFlow introduces virtual talent to your spaces, so your buyers can picture life in your homes and
            amenities. Lifestyle video without a production crew.
          </ProductHead>
          <div className="mt-8">
            <Tabs items={ACTFLOW_FILMS.map((f) => f.label)} value={i} onChange={setI} dark />
          </div>
        </div>
        <FilmPlayer film={ACTFLOW_FILMS[i]} active={active} />
      </div>
    </Shell>
  );
}

function PremiumSlide({ openLightbox, n, of, mod }: SlideCtx) {
  const [i, setI] = useState(0);
  const set = PREMIUM_SETS[i];
  if (!set) return null;
  return (
    <Shell wide>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-center">
        <div>
          <ProductHead n={n} of={of} mod={mod} name="Premium Photography" sub="Showcase your model park at its best.">
            A national network of highly trained photographers for your model homes, amenities and lifestyle shoots.
            Each shoot type is ordered on its own.
          </ProductHead>
          {PREMIUM_SETS.length > 1 && (
            <div className="mt-8">
              <Tabs items={PREMIUM_SETS.map((x) => x.label)} value={i} onChange={setI} />
            </div>
          )}
          {set.note && <p className="mt-4 max-w-[42ch] text-sm text-text-muted">{set.note}</p>}
        </div>
        <StillGrid stills={set.stills} cols={4} onOpen={(k) => openLightbox(set.stills, k)} />
      </div>
    </Shell>
  );
}

function MomentsSlide({ openLightbox, n, of, mod }: SlideCtx) {
  return (
    <Shell dark wide>
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <ProductHead n={n} of={of} mod={mod} name="Moments" sub="Your best features, up close." dark>
          Vertical close ups of the cabinetry, stone, fixtures and appliances built into your homes, sized for social
          so you can post them without cropping.
        </ProductHead>
        <StillGrid stills={MOMENTS_STILLS} cols={5} vertical onOpen={(k) => openLightbox(MOMENTS_STILLS, k)} />
      </div>
    </Shell>
  );
}

function ListingSlide({ openLightbox, n, of, mod }: SlideCtx) {
  return (
    <Shell wide>
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <ProductHead n={n} of={of} mod={mod} name="Listing Photography" sub="Get your new listings online.">
          HDR photography of your spec homes and standing inventory within 48 hours of the shoot, ready for MLS,
          your website, email and paid channels.
        </ProductHead>
        <StillGrid stills={LISTING_STILLS} onOpen={(k) => openLightbox(LISTING_STILLS, k)} />
      </div>
    </Shell>
  );
}

function ModelMatchSlide({ n, of, mod }: SlideCtx) {
  const [i, setI] = useState(0);
  const p = MODELMATCH_PAIRS[i];
  return (
    <Shell wide>
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div>
          <ProductHead n={n} of={of} mod={mod} name="ModelMatch" sub="Virtual staging that matches your model homes.">
            Your model home merchandising becomes furniture and accessory galleries you can reuse across your vacant
            inventory. Order it on its own, or bundled in Spec+.
          </ProductHead>
          <div className="mt-8">
            <Tabs items={MODELMATCH_PAIRS.map((x) => x.label)} value={i} onChange={setI} />
          </div>
          <p className="mt-4 max-w-[42ch] text-sm text-text-muted">{p.credit}</p>
        </div>
        <div data-noswipe>
          <MMSlider key={p.after} before={p.before} after={p.after} label="Virtually staged" />
        </div>
      </div>
    </Shell>
  );
}

function SpecPlusSlide({ active, openLightbox, n, of, mod }: SlideCtx) {
  const [h, setH] = useState(0);
  const home = SPEC_HOMES[h];
  return (
    <Shell dark wide>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-start">
        <div className="lg:pt-6">
          <ProductHead n={n} of={of} mod={mod} name="Spec+" sub="Photography, staging, and video, $600 flat." dark />
          <ul className="mt-5 space-y-3 text-[0.95rem] leading-relaxed text-white/70">
            <li>
              <strong className="text-text-light">Listing Photography:</strong> photos of the spec home
            </li>
            <li>
              <strong className="text-text-light">ModelMatch:</strong> the vacant rooms staged from your own model
              home photos
            </li>
            <li>
              <strong className="text-text-light">FrameFlow:</strong> lifelike video made from the photos
            </li>
          </ul>
          <div className="mt-8">
            <Tabs items={SPEC_HOMES.map((x) => x.label)} value={h} onChange={setH} dark />
          </div>
        </div>
        <div className="space-y-3">
          <FilmPlayer film={home.film} active={active} />
          <StillGrid stills={home.stills} onOpen={(k) => openLightbox(home.stills, k)} label="Virtually staged" />
        </div>
      </div>
    </Shell>
  );
}

function CloseSlide({ client }: SlideCtx) {
  const first = client.attendees.map((a) => a.name.split(/\s+/)[0]).filter(Boolean);
  const who =
    first.length === 0
      ? `Your team`
      : first.length === 1
        ? first[0]
        : `${first.slice(0, -1).join(", ")} and ${first[first.length - 1]}`;
  return (
    <div className="relative min-h-full overflow-hidden bg-bg-dark px-6 pb-28 pt-24 text-text-light sm:px-12">
      <DarkSectionBg glowIntensity={16} />
      <div className="relative z-[1] mx-auto grid min-h-[calc(100vh-13rem)] max-w-6xl items-center gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div>
          <Kicker dark>
            <Link href="/programs/digdesk" className="hover:text-white">
              digDesk
            </Link>
          </Kicker>
          <h2 className="font-heading text-[clamp(2.6rem,6vw,5rem)] font-medium leading-[1.02] tracking-tight text-text-light">
            Order everything in <strong className="font-semibold">one place.</strong>
          </h2>
          <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-white/70">
            {who} can order every service here in digDesk, track each job, and download the finished assets.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/get-started"
              className="inline-flex items-center justify-center rounded-full bg-accent px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-dark-hover"
            >
              Next step: start a trial
            </Link>
            <Link href="/contact" className="text-sm font-medium text-white/70 transition-colors hover:text-white">
              Talk to DIG &rarr;
            </Link>
          </div>
          {client.logoUrl && (
            <div className="mt-14 flex items-center gap-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/dig-logo-light.png" alt="DIG" className="h-8 w-auto opacity-90" />
              <span className="text-white/30">&times;</span>
              <BuilderLogo client={client} />
            </div>
          )}
        </div>
        <div className="overflow-hidden rounded-2xl shadow-2xl ring-1 ring-white/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={DIGDESK_SHOT} alt="The digDesk dashboard" className="w-full" />
        </div>
      </div>
    </div>
  );
}

const COVER: SlideDef = { key: "cover", dark: true, render: (c) => <CoverSlide {...c} /> };
const LINEUP: SlideDef = { key: "lineup", dark: false, render: (c) => <LineupSlide {...c} /> };
const CLOSE: SlideDef = { key: "close", dark: true, render: (c) => <CloseSlide {...c} /> };

const MODULE_SLIDES: Record<ModuleKey, SlideDef> = {
  premium: { key: "premium", dark: false, render: (c) => <PremiumSlide {...c} /> },
  moments: { key: "moments", dark: true, render: (c) => <MomentsSlide {...c} /> },
  cineflow: { key: "cineflow", dark: true, render: (c) => <CineFlowSlide {...c} /> },
  actflow: { key: "actflow", dark: true, render: (c) => <ActFlowSlide {...c} /> },
  listing: { key: "listing", dark: false, render: (c) => <ListingSlide {...c} /> },
  modelmatch: { key: "modelmatch", dark: false, render: (c) => <ModelMatchSlide {...c} /> },
  specplus: { key: "specplus", dark: true, render: (c) => <SpecPlusSlide {...c} /> },
  planmatch: { key: "planmatch", dark: false, render: (c) => <PlanMatchSlide {...c} /> },
};
