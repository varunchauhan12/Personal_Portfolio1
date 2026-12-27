"use client";

import Link from "next/link";
import { previousPath } from "../motion/session";

/**
 * "Back to portfolio". If the visitor came from a page on this site, it goes
 * back in history, so they return to the same place on that page. Otherwise
 * (a direct visit or a shared link) it opens the homepage.
 */
export function BackLink({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        const from = previousPath();
        if (from && from !== window.location.pathname) {
          event.preventDefault();
          window.history.back();
        }
      }}
    >
      <span className="arrow arrow-left" aria-hidden="true">
        ←
      </span>{" "}
      Back to portfolio
    </Link>
  );
}
