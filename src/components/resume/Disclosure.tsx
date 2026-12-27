"use client";

import { useId, useState, type ReactNode } from "react";
import { PanelOpenContext } from "../work/panel-context";
import styles from "./Disclosure.module.css";

type Props = {
  /** The always-visible row. Rendered inside the toggle button: use spans only, no links. */
  summary: ReactNode;
  children: ReactNode;
  className?: string;
  /** Extra content beside the button that stays interactive (links). */
  aside?: ReactNode;
  defaultOpen?: boolean;
  /** Heading level for the row, so the list reads as a set of headings. */
  level?: 3 | 4;
};

/**
 * An expandable row. The body animates its height with a grid-rows
 * transition and is removed from the tab order while closed. Embedded
 * players inside it stop when it closes (PanelOpenContext).
 */
export function Disclosure({ summary, children, className, aside, defaultOpen = false, level = 3 }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const Heading = level === 3 ? "h3" : "h4";
  return (
    <div className={`${styles.item} ${className ?? ""}`} data-open={open || undefined}>
      <div className={styles.head}>
        <Heading className={styles.heading}>
          <button type="button" className={styles.toggle} aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
            {summary}
            <span className={styles.icon} aria-hidden="true" />
          </button>
        </Heading>
        {aside}
      </div>
      <div id={id} className={styles.body} inert={!open} data-print="expand">
        <div className={styles.bodyInner}>
          <PanelOpenContext.Provider value={open}>{children}</PanelOpenContext.Provider>
        </div>
      </div>
    </div>
  );
}
