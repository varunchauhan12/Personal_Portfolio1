"use client";

import { useState } from "react";
import type { PublicProof } from "@/content/proof";
import { usePanelOpen } from "./work/panel-context";
import styles from "./ProofLinks.module.css";

type Props = {
  proof: PublicProof[];
  projectName: string;
  /** "full" adds a play-here option for videos; "compact" is links only. */
  variant?: "full" | "compact";
};

/**
 * Plain links first. A video player is only loaded after the visitor asks for
 * it, and it's removed (stopping playback) when its project panel closes.
 */
/** The visitor pressed Play, so the embedded player should start, not just load. */
function withAutoplay(src: string) {
  const url = new URL(src);
  url.searchParams.set("autoplay", "1");
  if (url.hostname.includes("youtube")) url.searchParams.set("rel", "0");
  return url.toString();
}

export function ProofLinks({ proof, projectName, variant = "full" }: Props) {
  const panelOpen = usePanelOpen();
  const [playing, setPlaying] = useState(false);
  const [wasOpen, setWasOpen] = useState(panelOpen);
  if (wasOpen !== panelOpen) {
    setWasOpen(panelOpen);
    if (!panelOpen) setPlaying(false);
  }
  if (proof.length === 0) return null;
  const video = variant === "full" ? proof.find((p) => p.kind === "video" && p.embed) : undefined;
  const showPlayer = Boolean(video && playing && panelOpen);

  return (
    <div className={styles.wrap}>
      <ul className={styles.list}>
        {proof.map((p, index) => (
          <li key={p.href}>
            <a
              className={`${styles.link} ${index === 0 ? styles.primary : ""}`}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {p.label}
              <span className="visually-hidden"> for {projectName} (opens in a new tab)</span>
              <span className="arrow arrow-out" aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
        {video && (
          <li>
            <button
              type="button"
              className={styles.play}
              aria-expanded={showPlayer}
              onClick={() => setPlaying((v) => !v)}
            >
              <span className={styles.playIcon} data-playing={showPlayer || undefined} aria-hidden="true" />
              {showPlayer ? "Close video" : "Play video here"}
            </button>
          </li>
        )}
      </ul>
      {video && showPlayer && (
        <div className={styles.player}>
          <iframe
            src={withAutoplay(video.embed!)}
            title={`${projectName} demo video`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      )}
    </div>
  );
}
