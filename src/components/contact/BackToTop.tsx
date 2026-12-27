"use client";

import { scrollBehavior } from "../motion/preference";
import styles from "../ContactFooter.module.css";

/** Smooth unless the visitor prefers reduced motion; focus returns to the top of the page. */
export function BackToTop() {
  return (
    <a
      href="#top"
      className={styles.top}
      onClick={(event) => {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: scrollBehavior() });
        document.getElementById("top")?.focus({ preventScroll: true });
        history.replaceState(history.state, "", `${location.pathname}${location.search}`);
      }}
    >
      Back to top <span className="arrow" aria-hidden="true">↑</span>
    </a>
  );
}
