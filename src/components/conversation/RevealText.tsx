"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Conversation.module.css";

type Props = {
  text: string;
  /** False shows the whole answer at once (restored turns, reduced motion, "Show instantly"). */
  animate: boolean;
  onDone?: () => void;
};

/**
 * Reveals an answer in small groups of words over 0.4–1.2 seconds, with a
 * subtle cursor. The visible text is hidden from assistive technology while
 * it grows; the conversation announces the complete answer once instead.
 */
export function RevealText({ text, animate, onDone }: Props) {
  const words = text.split(/(\s+)/);
  const total = words.length;
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!animate) return;
    let cancelled = false;
    const wordCount = Math.ceil(total / 2);
    const duration = Math.min(1200, Math.max(400, wordCount * 28));
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      // Reveal in groups of about three words, so it reads as phrases.
      const groups = Math.ceil(total / 6);
      const visibleGroups = Math.ceil(progress * groups);
      if (cancelled) return;
      setShown(Math.min(total, visibleGroups * 6));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [animate, total]);

  // Stopping early (a new question, "Show instantly") shows the whole answer.
  // Derived rather than stored, so a frame that was already queued can't undo it.
  const done = !animate || shown >= total;
  // Report completion once per reveal, not on every render.
  const reported = useRef(!animate);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });
  useEffect(() => {
    if (!done || reported.current) return;
    reported.current = true;
    onDoneRef.current?.();
  }, [done]);

  return (
    <p className={styles.answerText} aria-hidden={done ? undefined : true}>
      {done
        ? text
        : // Each group fades in as it arrives; spans already shown keep their place.
          words.slice(0, shown).map((w, i) => (
            <span key={i} className={styles.word}>
              {w}
            </span>
          ))}
      {!done && <span className={styles.cursor} aria-hidden="true" />}
    </p>
  );
}
