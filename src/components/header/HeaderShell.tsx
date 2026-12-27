"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { REPLAY_INTRO_EVENT } from "../motion/preference";
import { MotionMenu } from "./MotionMenu";
import styles from "../SiteHeader.module.css";

type Props = { brand: ReactNode; nav: ReactNode; cta: ReactNode };

/** The header settles in once per visit, on the first page. */
let headerSettled = false;

/**
 * Behaviour for the server-rendered header: compact state after the hero,
 * a marker under the section currently in view, and the small-screen menu.
 * The header's layout height never changes, so nothing on the page shifts.
 */
export function HeaderShell({ brand, nav, cta }: Props) {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  const [compact, setCompact] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [settle, setSettle] = useState(() => !headerSettled);

  useEffect(() => {
    headerSettled = true;
    // "Replay intro" settles the header in again with the hero.
    const onReplay = () => {
      setSettle(false);
      requestAnimationFrame(() => requestAnimationFrame(() => setSettle(true)));
    };
    window.addEventListener(REPLAY_INTRO_EVENT, onReplay);
    return () => window.removeEventListener(REPLAY_INTRO_EVENT, onReplay);
  }, []);

  // Compact once the hero (or a case study's intro) has scrolled under the header.
  useEffect(() => {
    const sentinel = document.querySelector("[data-header-sentinel]");
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      ([entry]) => setCompact(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [pathname]);

  // Marker under the link for the section in the middle of the screen.
  useEffect(() => {
    const list = listRef.current;
    const marker = markerRef.current;
    if (!list || !marker) return;
    const links = Array.from(list.querySelectorAll<HTMLElement>("[data-nav]"));
    const byId = new Map(links.map((l) => [l.dataset.nav!, l]));
    const sections = [...byId.keys()]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    let active: string | null = null;
    const place = () => {
      for (const link of links) link.removeAttribute("aria-current");
      const link = active ? byId.get(active) : undefined;
      if (!link || link.offsetParent === null) {
        marker.style.opacity = "0";
        return;
      }
      link.setAttribute("aria-current", "location");
      marker.style.opacity = "1";
      marker.style.transform = `translateX(${link.offsetLeft}px) scaleX(${link.offsetWidth})`;
    };

    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        // The first section in page order that crosses the reading line wins.
        active = sections.find((s) => visible.has(s.id))?.id ?? null;
        place();
      },
      { rootMargin: "-38% 0px -58% 0px", threshold: 0 },
    );
    sections.forEach((s) => observer.observe(s));
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [pathname]);

  // Close the small-screen menu on navigation, Escape, or a click outside it.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenuOpen(false);
  }
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      headerRef.current?.querySelector<HTMLButtonElement>("[data-menu-button]")?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen]);

  return (
    <header
      ref={headerRef}
      className={styles.header}
      data-compact={compact || undefined}
      data-menu={menuOpen ? "open" : undefined}
      data-settle={settle || undefined}
    >
      <span className={styles.backdrop} aria-hidden="true">
        <span className={styles.progress} />
      </span>
      <div className={styles.bar}>
        <span className={styles.brandWrap}>{brand}</span>
        <nav
          id="primary-nav"
          aria-label="Primary"
          className={styles.nav}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) setMenuOpen(false);
          }}
        >
          <div ref={listRef} className={styles.listWrap}>
            {nav}
            <span ref={markerRef} className={styles.marker} aria-hidden="true" />
          </div>
          <MotionMenu onReplay={() => setMenuOpen(false)} />
        </nav>
        <span className={styles.actions}>
          {cta}
          <button
            type="button"
            data-menu-button
            className={styles.menuButton}
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className={styles.menuIcon} aria-hidden="true" />
            Menu
          </button>
        </span>
      </div>
    </header>
  );
}
