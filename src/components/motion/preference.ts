/**
 * Motion preference: "system" follows prefers-reduced-motion; "full" and
 * "reduced" are explicit choices stored in localStorage on this device.
 *
 * The effective result is written to <html data-reduce-motion="true|false">
 * by an inline script before first paint (see MOTION_BOOT_SCRIPT), so CSS
 * animations, JavaScript motion and smooth scrolling all follow one switch.
 */

export type MotionChoice = "system" | "full" | "reduced";

export const MOTION_STORAGE_KEY = "oi-motion";
export const MOTION_CHANGE_EVENT = "oi:motion-change";
export const REPLAY_INTRO_EVENT = "oi:replay-intro";
/** Set when "Replay intro" is chosen on another page; read once by the homepage. */
export const REPLAY_ON_ARRIVAL_KEY = "oi-replay-intro";

const SYSTEM_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Runs in <head> before the page paints. Keep it tiny and dependency-free.
 * There is no on-page motion control any more, so motion follows the device
 * setting only; a choice saved by the old Motion menu is cleared so no one is
 * stuck with it.
 */
export const MOTION_BOOT_SCRIPT = `(function(){try{localStorage.removeItem(${JSON.stringify(
  MOTION_STORAGE_KEY,
)});}catch(e){}try{var r=window.matchMedia(${JSON.stringify(
  SYSTEM_QUERY,
)}).matches;document.documentElement.setAttribute("data-reduce-motion",r?"true":"false");}catch(e){}})();`;

export function getMotionChoice(): MotionChoice {
  try {
    const value = localStorage.getItem(MOTION_STORAGE_KEY);
    return value === "full" || value === "reduced" ? value : "system";
  } catch {
    return "system";
  }
}

export function systemPrefersReduced(): boolean {
  return typeof window !== "undefined" && window.matchMedia(SYSTEM_QUERY).matches;
}

/** The single question every animation asks. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  const attr = document.documentElement.getAttribute("data-reduce-motion");
  if (attr === "true") return true;
  if (attr === "false") return false;
  return systemPrefersReduced();
}

function applyEffective() {
  const choice = getMotionChoice();
  const reduce = choice === "reduced" || (choice === "system" && systemPrefersReduced());
  document.documentElement.setAttribute("data-reduce-motion", reduce ? "true" : "false");
  window.dispatchEvent(new CustomEvent(MOTION_CHANGE_EVENT, { detail: { reduce, choice } }));
}

export function setMotionChoice(choice: MotionChoice) {
  try {
    if (choice === "system") localStorage.removeItem(MOTION_STORAGE_KEY);
    else localStorage.setItem(MOTION_STORAGE_KEY, choice);
  } catch {
    // Storage blocked: the choice still applies for this page view.
  }
  applyEffective();
}

/** Keep "System default" in sync if the OS setting changes while the page is open. */
export function watchSystemPreference() {
  const media = window.matchMedia(SYSTEM_QUERY);
  const onChange = () => {
    if (getMotionChoice() === "system") applyEffective();
  };
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? "auto" : "smooth";
}
