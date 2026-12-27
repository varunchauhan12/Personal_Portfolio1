"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import styles from "./Resume.module.css";

export type ResumeView = "interactive" | "recruiter";

const ATTR = "data-resume-view";
const EVENT = "oi:resume-view";

/**
 * Runs before the résumé paints on a full page load, so a shared
 * ?view=recruiter link never flashes the interactive view first.
 * Client-side navigation is covered by the effect in ResumeShell.
 */
export const RESUME_VIEW_BOOT = `(function(){try{var v=new URLSearchParams(location.search).get("view");document.documentElement.setAttribute(${JSON.stringify(
  ATTR,
)},v==="recruiter"?"recruiter":"interactive");}catch(e){}})();`;

const readView = (): ResumeView => (document.documentElement.getAttribute(ATTR) === "recruiter" ? "recruiter" : "interactive");

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

function applyView(view: ResumeView) {
  document.documentElement.setAttribute(ATTR, view);
  window.dispatchEvent(new Event(EVENT));
}

export type SectionLink = { id: string; label: string };

type Props = {
  sections: SectionLink[];
  /** Server-rendered content for each view. */
  interactive: ReactNode;
  recruiter: ReactNode;
};

/** Where a section of one view lives in the other, when the names differ. */
const SAME_PLACE: Record<string, string> = { activity: "coding" };

const VIEWS: { value: ResumeView; label: string }[] = [
  { value: "interactive", label: "Interactive" },
  { value: "recruiter", label: "Recruiter" },
];

/**
 * Holds both views of the résumé and switches between them. Switching keeps
 * the visitor on the same section, writes ?view= into the URL (replacing the
 * entry, so Back still leaves the page) and never reloads anything.
 */
export function ResumeShell({ sections, interactive, recruiter }: Props) {
  const view = useSyncExternalStore(subscribe, readView, () => "interactive" as const);
  const [announcement, setAnnouncement] = useState("");
  const [active, setActive] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLUListElement>(null);

  // Client-side navigation skips the boot script: read ?view= here too, and
  // clear the attribute when leaving the page.
  useEffect(() => {
    applyView(new URLSearchParams(window.location.search).get("view") === "recruiter" ? "recruiter" : "interactive");
    return () => document.documentElement.removeAttribute(ATTR);
  }, []);

  // Mark the section being read in the interactive view's section nav.
  useEffect(() => {
    if (view !== "interactive") return;
    const targets = sections.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => Boolean(el));
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        setActive(targets.find((t) => visible.has(t.id))?.id ?? null);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, [sections, view]);

  // Keep the active link visible in the horizontally scrolling nav.
  useEffect(() => {
    if (!active) return;
    const link = navRef.current?.querySelector<HTMLElement>(`a[href="#${active}"]`);
    const list = navRef.current;
    if (!link || !list) return;
    const left = link.offsetLeft - list.clientWidth / 2 + link.offsetWidth / 2;
    list.scrollTo({ left, behavior: "smooth" });
  }, [active]);

  const switchTo = (next: ResumeView) => {
    if (next === view) return;
    const offset = (barRef.current?.getBoundingClientRect().bottom ?? 0) + 8;
    // The section the visitor is reading now, and how far down the screen it sits.
    const current = Array.from(document.querySelectorAll<HTMLElement>(`[data-view="${view}"] [data-section]`));
    const anchor = window.scrollY > 40 ? current.find((el) => el.getBoundingClientRect().bottom > offset) : undefined;
    const key = anchor?.dataset.section;

    applyView(next);
    const url = new URL(window.location.href);
    if (next === "recruiter") url.searchParams.set("view", "recruiter");
    else url.searchParams.delete("view");
    url.hash = "";
    window.history.replaceState(window.history.state, "", url);
    setAnnouncement(next === "recruiter" ? "Showing the recruiter view." : "Showing the interactive view.");

    requestAnimationFrame(() => {
      const find = (k: string) => document.querySelector<HTMLElement>(`[data-view="${next}"] [data-section="${k}"]`);
      // The recruiter view folds GitHub activity into its coding line.
      const target = key ? (find(key) ?? (SAME_PLACE[key] ? find(SAME_PLACE[key]) : null)) : null;
      if (target) window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset, behavior: "instant" });
    });
  };

  return (
    <>
      <div ref={barRef} className={styles.bar} data-print="hide">
        <div className={styles.barInner}>
          <div className={styles.switch} role="group" aria-label="Résumé view" data-value={view}>
            <span className={styles.switchThumb} aria-hidden="true" />
            {VIEWS.map((v) => (
              <button
                key={v.value}
                type="button"
                className={styles.switchOption}
                aria-pressed={view === v.value}
                onClick={() => switchTo(v.value)}
              >
                {v.label}
                <span className={styles.viewWord}> view</span>
              </button>
            ))}
          </div>
          {view === "interactive" ? (
            <nav className={styles.sectionNav} aria-label="Résumé sections">
              <ul ref={navRef}>
                {sections.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} aria-current={active === s.id ? "location" : undefined}>
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : (
            <div className={styles.printWrap}>
              <button type="button" className={styles.print} onClick={() => window.print()}>
                Print or save as PDF
              </button>
            </div>
          )}
        </div>
      </div>
      <p className="visually-hidden" aria-live="polite">
        {announcement}
      </p>
      <div className={styles.interactive} data-view="interactive">
        {interactive}
      </div>
      <div className={styles.recruiter} data-view="recruiter">
        {recruiter}
      </div>
    </>
  );
}
