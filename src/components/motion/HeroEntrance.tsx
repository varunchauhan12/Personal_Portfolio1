"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { REPLAY_INTRO_EVENT, REPLAY_ON_ARRIVAL_KEY } from "./preference";
import { heroShouldPlay, markHeroPlayed } from "./session";

type Props = { className?: string; labelledBy: string; children: ReactNode };
type Mode = "play" | "skip" | "rest";

/**
 * Wraps the hero and decides whether its CSS entrance plays. The choreography
 * itself is pure CSS, so it runs from the first paint and always finishes
 * visible, even if JavaScript fails.
 *
 * - First homepage visit: play.
 * - Returning from a case study or restoring history: start in the final state.
 * - Opened from a direct link (#work, #interview/…): finish at once.
 * - Loaded in a background tab: play when the tab is first shown, not unseen.
 * - "Replay intro": scroll to the top and play it again, on request only.
 */
export function HeroEntrance({ className, labelledBy, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<Mode>(() => (heroShouldPlay() ? "play" : "skip"));
  const [run, setRun] = useState(0);

  const restart = () => {
    // Drop the animation for one frame, then apply it again from the start.
    setMode("rest");
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setMode("play");
        setRun((n) => n + 1);
      }),
    );
  };

  useEffect(() => {
    markHeroPlayed();
    if (mode !== "play" || run !== 0) return;
    if (window.location.hash && ref.current) {
      for (const animation of ref.current.getAnimations({ subtree: true })) animation.finish();
      return;
    }
    if (document.visibilityState === "hidden") {
      const onVisible = () => {
        if (document.visibilityState !== "visible") return;
        document.removeEventListener("visibilitychange", onVisible);
        if (window.scrollY < window.innerHeight) restart();
      };
      document.addEventListener("visibilitychange", onVisible);
      return () => document.removeEventListener("visibilitychange", onVisible);
    }
    // Runs once for the initial mount only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let requested = false;
    try {
      requested = sessionStorage.getItem(REPLAY_ON_ARRIVAL_KEY) === "1";
      sessionStorage.removeItem(REPLAY_ON_ARRIVAL_KEY);
    } catch {
      // ignore
    }
    let frame = 0;
    if (requested) {
      window.scrollTo({ top: 0, behavior: "instant" });
      frame = requestAnimationFrame(restart);
    }
    const onReplay = () => {
      window.scrollTo({ top: 0, behavior: "instant" });
      restart();
    };
    window.addEventListener(REPLAY_INTRO_EVENT, onReplay);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(REPLAY_INTRO_EVENT, onReplay);
    };
  }, []);

  return (
    <section ref={ref} className={className} aria-labelledby={labelledBy} data-entrance={mode}>
      {children}
    </section>
  );
}
