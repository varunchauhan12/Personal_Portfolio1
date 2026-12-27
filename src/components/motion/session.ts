/**
 * Per-visit motion memory. Module state lives for the whole document, so it
 * survives client-side navigation and resets on a full reload.
 */

const visitedPaths = new Set<string>();
let firstPath: string | null = null;
let heroPlayed = false;

let currentPath: string | null = null;
let lastPath: string | null = null;

/** Called on every route render. */
export function markRouteChange(pathname: string) {
  if (firstPath === null) firstPath = pathname;
  if (pathname !== currentPath) {
    lastPath = currentPath;
    currentPath = pathname;
  }
  // Record after reveals for this render have been decided.
  queueMicrotask(() => visitedPaths.add(pathname));
}

/**
 * Reveals play once: on a page's first appearance in this visit. Deep links
 * still get reveals below their target (see MotionController).
 */
export function revealsAllowed(pathname: string) {
  return !visitedPaths.has(pathname);
}

/**
 * The homepage entrance plays only on the first page of the visit, and only
 * once. Returning from a case study or restoring history shows the final state.
 */
export function heroShouldPlay(): boolean {
  if (heroPlayed) return false;
  if (firstPath !== null && firstPath !== "/") return false;
  return true;
}

export function markHeroPlayed() {
  heroPlayed = true;
}

/** The page shown before this one in this visit, if the visitor came from inside the site. */
export function previousPath(): string | null {
  return lastPath;
}
