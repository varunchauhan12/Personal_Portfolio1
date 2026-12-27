"use client";

import { useEffect, useState } from "react";
import styles from "./Resume.module.css";

/** Copies text; reports success only once the clipboard confirms it, and shows the text to copy by hand if it can't. */
export function CopyText({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state !== "copied") return;
    const t = window.setTimeout(() => setState("idle"), 2500);
    return () => window.clearTimeout(t);
  }, [state]);

  return (
    <span className={styles.copyWrap} data-print="hide">
      <button
        type="button"
        className={styles.copy}
        data-state={state}
        onClick={async () => {
          try {
            if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
            await navigator.clipboard.writeText(text);
            setState("copied");
          } catch {
            setState("failed");
          }
        }}
      >
        {state === "copied" ? "✓ Copied" : label}
      </button>
      <span className="visually-hidden" aria-live="polite">
        {state === "copied" ? "Copied to the clipboard." : state === "failed" ? "Couldn’t copy. Select the address to copy it." : ""}
      </span>
    </span>
  );
}
