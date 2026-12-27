/**
 * Scroll positions per history entry, so Back and Forward between the homepage
 * and a case study return the visitor to where they were, and a refresh keeps
 * its place. New pages open at the top (or at their #anchor).
 *
 * The browser's automatic restoration is switched off because, with client-side
 * routing, it restores before the page has its final height and lands in the
 * wrong place. Positions are saved when leaving a page, never on every scroll.
 */

type NavigationLike = { currentEntry?: { key?: string } | null };
const STORAGE_KEY = "oi-scroll";

const positions = new Map<string, number>();
let traversing = false;

function entryKey() {
  const nav = (window as unknown as { navigation?: NavigationLike }).navigation;
  return nav?.currentEntry?.key ?? `${location.pathname}${location.search}`;
}

function load() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) for (const [k, v] of Object.entries(JSON.parse(raw) as Record<string, number>)) positions.set(k, v);
  } catch {
    // Storage can be unavailable (private mode); memory still works.
  }
}

function save() {
  positions.set(entryKey(), window.scrollY);
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries([...positions].slice(-30))));
  } catch {
    // ignore
  }
}

/** Call once on the client. */
export function installScrollMemory() {
  load();
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  // A reload without a hash returns to where the visitor was.
  const navEntry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const saved = positions.get(entryKey());
  if (navEntry?.type === "reload" && !location.hash && saved !== undefined) {
    requestAnimationFrame(() => window.scrollTo({ top: saved, behavior: "instant" }));
  }

  // Record where we are just before a link takes us to another page.
  const onClick = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!link || link.target === "_blank") return;
    const url = new URL(link.href, location.href);
    if (url.origin === location.origin && url.pathname !== location.pathname) save();
  };

  let lastPath = location.pathname;
  let lastKey = entryKey();
  // Back/Forward that changes page: save the page being left, then restore.
  const onPop = () => {
    if (location.pathname !== lastPath) {
      traversing = true;
      positions.set(lastKey, window.scrollY);
    }
  };
  const remember = () => {
    lastKey = entryKey();
  };
  const onHide = () => save();

  document.addEventListener("click", onClick, true);
  window.addEventListener("popstate", onPop);
  window.addEventListener("hashchange", remember);
  window.addEventListener("pagehide", onHide);
  return {
    routeChanged() {
      lastPath = location.pathname;
      lastKey = entryKey();
    },
    dispose() {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("hashchange", remember);
      window.removeEventListener("pagehide", onHide);
    },
  };
}

/**
 * After a route change has rendered: restore the saved position for a
 * Back/Forward traversal, otherwise start a new page at the top.
 */
export function settleScroll() {
  const wasTraversal = traversing;
  traversing = false;
  const saved = positions.get(entryKey());
  const apply = () => {
    if (wasTraversal && saved !== undefined) {
      window.scrollTo({ top: saved, behavior: "instant" });
    } else if (!wasTraversal && !location.hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  };
  // After React commits and Next.js has applied its own scroll handling.
  requestAnimationFrame(() => requestAnimationFrame(apply));
}
