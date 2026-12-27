"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { PanelOpenContext } from "./panel-context";
import styles from "./WorkAccordion.module.css";

export type WorkItem = {
  slug: string;
  tone: string;
  name: string;
  summary: string;
  category: string;
  tags: string[];
  /** Server-rendered panel content. */
  panel: ReactNode;
};

/**
 * Six full-width project rows. One opens at a time unless the visitor chooses
 * "Expand all". While a row above collapses, the scroll position is adjusted
 * every frame so the row the visitor chose stays exactly where it was.
 */
export function WorkAccordion({ items }: { items: WorkItem[] }) {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(items.slice(0, 1).map((i) => i.slug)));
  const [multi, setMulti] = useState(false);
  const [generation, setGeneration] = useState<Record<string, number>>({});
  const rowRefs = useRef(new Map<string, HTMLElement>());
  const stopHold = useRef<(() => void) | null>(null);

  /** Keep `slug`'s row visually still while panels above it change height. */
  const holdPosition = useCallback((slug: string) => {
    stopHold.current?.();
    const row = rowRefs.current.get(slug);
    if (!row) return () => {};
    const before = row.getBoundingClientRect().top;
    let frame = 0;
    let active = true;
    const end = performance.now() + 700;
    const stop = () => {
      active = false;
      cancelAnimationFrame(frame);
      for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) {
        window.removeEventListener(type, stop, true);
      }
      stopHold.current = null;
    };
    // Any real scrolling input from the visitor wins immediately.
    for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) {
      window.addEventListener(type, stop, { capture: true, passive: true });
    }
    const tick = () => {
      if (!active) return;
      const delta = row.getBoundingClientRect().top - before;
      if (Math.abs(delta) > 0.5) window.scrollBy({ top: delta, behavior: "instant" });
      if (performance.now() < end) frame = requestAnimationFrame(tick);
      else stop();
    };
    stopHold.current = stop;
    return () => {
      frame = requestAnimationFrame(tick);
    };
  }, []);

  const apply = useCallback(
    (next: Set<string>, anchor?: string) => {
      const start = anchor ? holdPosition(anchor) : undefined;
      const opened = [...next].filter((s) => !open.has(s));
      flushSync(() => {
        setOpen(next);
        if (opened.length) {
          setGeneration((g) => {
            const copy = { ...g };
            for (const s of opened) copy[s] = (copy[s] ?? 0) + 1;
            return copy;
          });
        }
      });
      start?.();
    },
    [holdPosition, open],
  );

  const toggle = (slug: string) => {
    const isOpen = open.has(slug);
    if (multi) {
      const next = new Set(open);
      if (isOpen) next.delete(slug);
      else next.add(slug);
      apply(next, slug);
    } else {
      apply(isOpen ? new Set() : new Set([slug]), slug);
    }
  };

  const allOpen = open.size === items.length;

  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        <p className={`label ${styles.count}`}>
          {String(open.size).padStart(2, "0")} of {String(items.length).padStart(2, "0")} open
        </p>
        <button
          type="button"
          className={styles.all}
          onClick={() => {
            if (allOpen) {
              setMulti(false);
              apply(new Set());
            } else {
              setMulti(true);
              apply(new Set(items.map((i) => i.slug)));
            }
          }}
        >
          <span className={styles.allIcon} data-open={allOpen || undefined} aria-hidden="true" />
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>

      <ol className={styles.list}>
        {items.map((item, index) => {
          const isOpen = open.has(item.slug);
          const buttonId = `work-${item.slug}-button`;
          const panelId = `work-${item.slug}-panel`;
          const descId = `work-${item.slug}-desc`;
          return (
            <li
              key={item.slug}
              ref={(el) => {
                if (el) rowRefs.current.set(item.slug, el);
                else rowRefs.current.delete(item.slug);
              }}
              className={`tone-${item.tone} ${styles.row}`}
              data-open={isOpen || undefined}
            >
              <div
                className={styles.head}
                onClick={(e) => {
                  // The whole row is a convenient target for a mouse; keyboards use the button.
                  if ((e.target as HTMLElement).closest("button, a")) return;
                  if (window.getSelection()?.toString()) return;
                  toggle(item.slug);
                }}
              >
                <span className={styles.num} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className={styles.title}>
                  <button
                    id={buttonId}
                    type="button"
                    className={styles.toggle}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    aria-describedby={descId}
                    onClick={() => toggle(item.slug)}
                  >
                    <span className={styles.name}>{item.name}</span>
                    <span className={styles.icon} aria-hidden="true" />
                  </button>
                </h3>
                <p id={descId} className={styles.summary}>
                  {item.summary}
                </p>
                <p className={styles.meta}>
                  <span className={`label ${styles.category}`}>{item.category}</span>
                  {item.tags.length > 0 && (
                    <span className={styles.tags}>
                      {item.tags.map((t) => (
                        <span key={t} className={`label ${styles.tag}`}>
                          {t}
                        </span>
                      ))}
                    </span>
                  )}
                </p>
              </div>

              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className={styles.panel}
                inert={!isOpen}
              >
                <div className={styles.panelClip}>
                  <PanelOpenContext.Provider value={isOpen}>
                    {/* A fresh mount on each opening replays the panel's arrival. */}
                    <div key={generation[item.slug] ?? 0} className={styles.panelBody}>
                      {item.panel}
                    </div>
                  </PanelOpenContext.Provider>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
