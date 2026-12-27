"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import {
  getMotionChoice,
  MOTION_CHANGE_EVENT,
  REPLAY_INTRO_EVENT,
  REPLAY_ON_ARRIVAL_KEY,
  setMotionChoice,
  systemPrefersReduced,
  type MotionChoice,
} from "../motion/preference";
import styles from "../SiteHeader.module.css";

const OPTIONS: { value: MotionChoice; label: string }[] = [
  { value: "system", label: "System default" },
  { value: "full", label: "Full motion" },
  { value: "reduced", label: "Reduced motion" },
];

/**
 * A small disclosure in the navigation: choose System default, Full motion or
 * Reduced motion (remembered on this device), and replay the opening.
 */
export function MotionMenu({ onReplay }: { onReplay?: () => void }) {
  const router = useRouter();
  const id = useId();
  const panelId = `${id}-panel`;
  const [open, setOpen] = useState(false);
  // Server and first client render agree on "system"; the stored choice loads after.
  const [choice, setChoice] = useState<MotionChoice>("system");
  const [systemReduce, setSystemReduce] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sync = () => {
      setChoice(getMotionChoice());
      setSystemReduce(systemPrefersReduced());
    };
    // Read the stored choice once mounted (it isn't available on the server).
    const frame = requestAnimationFrame(sync);
    window.addEventListener(MOTION_CHANGE_EVENT, sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(MOTION_CHANGE_EVENT, sync);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const effectiveReduced = choice === "reduced" || (choice === "system" && systemReduce);
  const summary = choice === "system" ? `System (${systemReduce ? "reduced" : "full"})` : choice === "full" ? "Full" : "Reduced";

  return (
    <div ref={wrapRef} className={styles.motion} data-open={open || undefined}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.motionButton}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={styles.motionIcon} data-reduced={effectiveReduced || undefined} aria-hidden="true" />
        Motion
        <span className={styles.motionValue}>{summary}</span>
      </button>
      <div id={panelId} className={styles.motionPanel} inert={!open}>
        <fieldset className={styles.motionSet}>
          <legend className={`label ${styles.motionLegend}`}>Motion on this device</legend>
          {OPTIONS.map((o) => (
            <label key={o.value} className={styles.motionOption}>
              <input
                type="radio"
                name={`${id}-motion`}
                value={o.value}
                checked={choice === o.value}
                onChange={() => {
                  setMotionChoice(o.value);
                  setChoice(o.value);
                }}
              />
              <span>
                {o.label}
                {o.value === "system" && (
                  <span className={styles.motionHint}>
                    {" "}
                    · your system asks for {systemReduce ? "reduced" : "full"} motion
                  </span>
                )}
              </span>
            </label>
          ))}
        </fieldset>
        <button
          type="button"
          className={styles.replay}
          onClick={() => {
            setOpen(false);
            onReplay?.();
            if (document.querySelector("[data-entrance]")) {
              window.dispatchEvent(new CustomEvent(REPLAY_INTRO_EVENT));
            } else {
              // On a case study: go to the homepage and play the intro there.
              try {
                sessionStorage.setItem(REPLAY_ON_ARRIVAL_KEY, "1");
              } catch {
                // ignore
              }
              router.push("/");
            }
          }}
        >
          <span aria-hidden="true">↺</span> Replay intro
        </button>
        {effectiveReduced && (
          <p className={styles.motionHint}>Reduced motion is on, so the intro appears without animating.</p>
        )}
      </div>
    </div>
  );
}
