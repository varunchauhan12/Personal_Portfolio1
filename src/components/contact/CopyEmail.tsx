"use client";

import { useEffect, useState } from "react";
import styles from "../ContactFooter.module.css";

/** Copies the address; reports success only once the clipboard confirms it. */
export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state !== "copied") return;
    const t = window.setTimeout(() => setState("idle"), 3000);
    return () => window.clearTimeout(t);
  }, [state]);

  return (
    <span className={styles.copyWrap}>
      <button
        type="button"
        className={styles.copy}
        data-state={state}
        onClick={async () => {
          try {
            if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
            await navigator.clipboard.writeText(email);
            setState("copied");
          } catch {
            setState("failed");
          }
        }}
      >
        <span className={styles.copyIcon} aria-hidden="true">
          {state === "copied" ? "✓" : "⧉"}
        </span>
        {state === "copied" ? "Email copied" : "Copy email"}
      </button>
      <span className={styles.copyStatus} role="status">
        {state === "copied" && "Email address copied."}
        {state === "failed" && "Couldn’t copy automatically. Select the address above to copy it."}
      </span>
    </span>
  );
}
