"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { MOTION_CHANGE_EVENT, prefersReducedMotion, watchSystemPreference } from "./preference";
import { installScrollMemory, settleScroll } from "./scroll-memory";
import { markRouteChange, revealsAllowed } from "./session";

/**
 * Runs scroll reveals for the whole site with one IntersectionObserver.
 *
 * Content is server-rendered visible. On mount this marks everything already
 * on screen (or above it) as shown, then sets html[data-motion="ready"], which
 * hides only the content further down until it scrolls in. Each element is
 * revealed once per visit.
 *
 * - Reduced motion: nothing is hidden.
 * - A link with a hash (#work, #interview/…): wait for the jump to land first,
 *   so the target is simply there, and content below it still reveals.
 * - Switching to Full motion re-arms everything below the current screen.
 */
export function MotionController() {
  const pathname = usePathname();
  const observerRef = useRef<IntersectionObserver | null>(null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const all = () => Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const showAll = () => all().forEach((el) => el.setAttribute("data-shown", ""));

    if (!("IntersectionObserver" in window)) {
      showAll();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-shown", "");
          observer.unobserve(entry.target);
        }
      },
      // Start slightly before the element is fully in view, so it never feels late.
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
    );
    observerRef.current = observer;

    /** Show what's on screen or above it; hide and observe everything below. */
    const arm = (candidates: HTMLElement[]) => {
      const viewport = window.innerHeight;
      for (const el of candidates) {
        if (el.getBoundingClientRect().top < viewport) {
          el.setAttribute("data-shown", "");
        } else {
          el.removeAttribute("data-shown");
          observer.observe(el);
        }
      }
      root.setAttribute("data-motion", "ready");
    };

    let frame = 0;
    if (prefersReducedMotion() || !revealsAllowed(pathname)) {
      showAll();
    } else if (window.location.hash) {
      // Show everything until the anchor jump (native or the interview's) has landed.
      showAll();
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => arm(all()));
      });
    } else {
      arm(all().filter((el) => !el.hasAttribute("data-shown")));
    }

    const onPreference = (event: Event) => {
      const { reduce } = (event as CustomEvent<{ reduce: boolean }>).detail;
      if (reduce) {
        observer.disconnect();
        showAll();
      } else {
        arm(all());
      }
    };
    window.addEventListener(MOTION_CHANGE_EVENT, onPreference);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(MOTION_CHANGE_EVENT, onPreference);
      observer.disconnect();
      observerRef.current = null;
    };
  }, [pathname]);

  useEffect(() => markRouteChange(pathname), [pathname]);
  useEffect(() => watchSystemPreference(), []);

  // Scroll memory across client-side page changes (not the first page load,
  // which the browser handles itself).
  const memory = useRef<ReturnType<typeof installScrollMemory> | null>(null);
  const firstRoute = useRef(true);
  useEffect(() => {
    const m = installScrollMemory();
    memory.current = m;
    return () => m.dispose();
  }, []);
  useEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false;
      return;
    }
    settleScroll();
    memory.current?.routeChanged();
  }, [pathname]);

  return null;
}
