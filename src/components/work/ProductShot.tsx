"use client";

import Image from "next/image";
import { useRef } from "react";
import { safeHref } from "@/content/links";
import type { Screenshot } from "@/content/types";
import styles from "./ProductShot.module.css";

type Props = { shot: Screenshot; projectName: string; sizes: string };

/**
 * A real product screenshot with its caption. Activating it (click, tap, Enter
 * or Space) opens the full image in a native modal dialog; Escape, the close
 * button or a tap on the backdrop closes it and returns focus.
 */
export function ProductShot({ shot, projectName, sizes }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sourceHref = safeHref(shot.source.href);

  return (
    <figure className={styles.figure}>
      <button
        type="button"
        className={styles.thumb}
        onClick={() => dialogRef.current?.showModal()}
        aria-haspopup="dialog"
      >
        <Image
          src={shot.src}
          alt={shot.alt}
          width={shot.width}
          height={shot.height}
          sizes={sizes}
          className={styles.image}
        />
        <span className={`label ${styles.enlarge}`} aria-hidden="true">
          ⤢ Enlarge
        </span>
        <span className="visually-hidden">Enlarge screenshot</span>
      </button>
      <figcaption className={styles.caption}>
        <span className={`label ${styles.kicker}`}>Product screenshot</span>
        {shot.caption}{" "}
        {sourceHref && (
          <a href={sourceHref} target="_blank" rel="noopener noreferrer" className={styles.source}>
            {shot.source.label}
            <span className="visually-hidden"> (opens in a new tab)</span>
            <span aria-hidden="true"> ↗</span>
          </a>
        )}
      </figcaption>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-label={`${projectName} screenshot`}
        onClick={(e) => {
          // A click on the backdrop (the dialog element itself) closes it.
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className={styles.dialogBody}>
          <div className={styles.dialogBar}>
            <p className="label">{projectName} · product screenshot</p>
            <button type="button" className={styles.close} onClick={() => dialogRef.current?.close()} autoFocus>
              Close <span aria-hidden="true">×</span>
            </button>
          </div>
          {/* On narrow screens the image opens larger than the screen and pans inside the dialog. */}
          <div className={styles.pan} tabIndex={0} aria-label="Screenshot, scroll to pan">
            <Image
              src={shot.src}
              alt={shot.alt}
              width={shot.width}
              height={shot.height}
              sizes="(max-width: 48rem) 220vw, 96vw"
              className={styles.full}
            />
          </div>
          <p className={`label ${styles.panHint}`}>Swipe or scroll sideways to pan</p>
          <p className={styles.dialogCaption}>{shot.caption}</p>
        </div>
      </dialog>
    </figure>
  );
}
