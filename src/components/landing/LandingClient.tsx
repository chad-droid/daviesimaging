"use client";

/**
 * The interactive pieces of the testimonial landing pages: links that keep
 * the visit's UTM tags, the trial form, and video that reports its plays.
 */
import { useEffect, useRef, useState } from "react";
import MMTrialEmbed from "@/components/lp/MMTrialEmbed";
import { readUtm, trackCampaignEvent, withUtm } from "@/lib/campaign";

/**
 * A link that carries utm_source, utm_medium, utm_campaign and utm_content
 * forward. "#id" links scroll smoothly and stay on the page.
 */
export function CampaignLink({
  href,
  className,
  children,
  external = false,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  const [resolved, setResolved] = useState(href);
  useEffect(() => {
    setResolved(withUtm(href, readUtm()));
  }, [href]);

  if (href.startsWith("#")) {
    return (
      <a
        href={href}
        className={className}
        onClick={(e) => {
          const target = document.getElementById(href.slice(1));
          if (!target) return;
          e.preventDefault();
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        }}
      >
        {children}
      </a>
    );
  }

  return (
    <a
      href={resolved}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}

/** The digDesk trial form. Reports the first click into it and a completed signup. */
export function TrialForm() {
  return (
    <MMTrialEmbed
      onStart={() => trackCampaignEvent("trial_form_start")}
      onSubmit={() => trackCampaignEvent("trial_form_submit")}
    />
  );
}

/**
 * Video for these pages. Shown full frame, never cropped.
 * - `ambient`: a testimonial clip. Plays muted on a loop (its captions are
 *   burned in), with a button to turn the sound on.
 * - otherwise: the screen recording. Waits for the visitor to press play.
 * A play is reported once, when the visitor chooses to watch or listen.
 */
export function TrackedVideo({
  src,
  poster,
  label,
  ambient = false,
  className = "",
}: {
  src: string;
  poster?: string;
  /** Names the video in analytics and for screen readers. */
  label: string;
  ambient?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const reported = useRef(false);
  const [muted, setMuted] = useState(true);

  function report() {
    if (reported.current) return;
    reported.current = true;
    trackCampaignEvent("video_play", { video: label });
  }

  if (!ambient) {
    return (
      <video
        ref={ref}
        src={src}
        poster={poster}
        controls
        playsInline
        preload="metadata"
        aria-label={label}
        onPlay={report}
        className={`block h-auto w-full ${className}`}
      />
    );
  }

  return (
    <div className={`relative ${className}`}>
      <video
        ref={ref}
        src={src}
        poster={poster}
        autoPlay
        muted={muted}
        loop
        playsInline
        preload="metadata"
        aria-label={label}
        className="block h-auto w-full"
      />
      <button
        type="button"
        onClick={() => {
          const next = !muted;
          setMuted(next);
          if (!next) {
            report();
            void ref.current?.play();
          }
        }}
        className="absolute bottom-3 right-3 rounded-full bg-black/70 px-4 py-2 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-black/85"
      >
        {muted ? "Turn sound on" : "Mute"}
      </button>
    </div>
  );
}
