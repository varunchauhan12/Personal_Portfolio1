"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { publicProof } from "@/content/proof";
import { FlowDiagram } from "./FlowDiagram";
import { interviewSectionId } from "./ids";
import { hashFor } from "./interview-store";
import { useInterviewState, useInterviewStore } from "./InterviewScope";
import { ProjectInterview } from "./ProjectInterview";
import { MaskHeading } from "./motion/MaskHeading";
import { ProofLinks } from "./ProofLinks";
import styles from "./OpenInterview.module.css";

type Props = { sectionClassName: string; headingClassName: string };

const selectorButtonId = (slug: string) => `select-${slug}`;
const PICKER_ID = "project-picker";

/** Restores focus if Back/Forward removed the focused element, and announces the change. */
export function useHistoryRestore(sectionRef: React.RefObject<HTMLElement | null>) {
  const state = useInterviewState();
  const store = useInterviewStore();
  const [announcement, setAnnouncement] = useState("");
  const focusInside = useRef(false);

  const project = store.projects.find((p) => p.slug === state.selection.project)!;
  const question = project.interview.questions.find((q) => q.id === state.selection.question)!;

  const key = `${project.slug}/${state.selection.trail.join("/")}`;
  const [announcedKey, setAnnouncedKey] = useState(key);
  if (announcedKey !== key) {
    setAnnouncedKey(key);
    if (state.source === "history") {
      setAnnouncement(`Showing ${project.name}: ${question.question} ${question.answer}`);
    }
  }

  // A pasted or refreshed answer link scrolls here once. Focus stays where the browser put it.
  useEffect(() => {
    if (store.consumeInitialHash()) sectionRef.current?.scrollIntoView({ block: "start" });
  }, [store, sectionRef]);

  // Back/Forward can remove the focused button. Put focus somewhere sensible
  // inside the interview instead of dropping it to the page.
  useEffect(() => {
    if (state.source !== "history" || !focusInside.current) return;
    if (document.activeElement !== document.body) return;
    const target =
      document.getElementById(selectorButtonId(project.slug)) ??
      document.getElementById(`current-${project.slug}`);
    target?.focus({ preventScroll: true });
  }, [key, project.slug, state.source]);

  const trackFocus = {
    onFocus: () => {
      focusInside.current = true;
    },
    onBlur: (event: React.FocusEvent<HTMLElement>) => {
      // relatedTarget is null when the focused element is removed; keep tracking then.
      const next = event.relatedTarget as Node | null;
      if (next && !event.currentTarget.contains(next)) focusInside.current = false;
    },
  };

  const announce = useCallback((message: string) => setAnnouncement(message), []);
  return { state, project, announcement, announce, trackFocus };
}

export function OpenInterview({ sectionClassName, headingClassName }: Props) {
  const store = useInterviewStore();
  const sectionRef = useRef<HTMLElement>(null);
  const { state, project, announcement, announce, trackFocus } = useHistoryRestore(sectionRef);

  const choose = (slug: string) => {
    if (slug === project.slug) return;
    const next = store.selectionForProject(slug);
    const p = store.projects.find((x) => x.slug === slug);
    if (!next || !p) return;
    store.select(next);
    const q = p.interview.questions.find((x) => x.id === next.question);
    if (q) announce(`Showing ${p.name}: ${q.question} ${q.answer}`);
  };

  const preferDecision = project.ownership === "solo" && project.decision;
  const highlight = project.contribution && !preferDecision
    ? { label: "My contribution", text: project.contribution }
    : project.decision
      ? {
          label: project.decision.kind === "decision" ? "Key decision" : "Limitation",
          text: project.decision.text,
        }
      : null;
  const proof = publicProof(project.links).slice(0, 1);

  return (
    <section
      id={interviewSectionId}
      ref={sectionRef}
      className={sectionClassName}
      aria-labelledby="open-interview-title"
      {...trackFocus}
    >
      <div className={styles.head}>
        <p className={`label ${styles.kicker}`} data-reveal>
          (03) Interview my work
        </p>
        <MaskHeading
          id="open-interview-title"
          className={headingClassName}
          lines={["The Open", "Interview."]}
          start={1}
        />
        <div className={styles.headIntro} data-reveal style={{ "--i": 3 } as React.CSSProperties}>
          <p>
            Pick a project and ask it questions. Every answer is prewritten from the project’s own
            evidence, and each one has a link you can share.
          </p>
          <Link className={styles.fullLink} href={`/interview${hashFor(state.selection)}`}>
            Open full interview <span className="arrow arrow-out" aria-hidden="true">↗</span>
            <span className="visually-hidden">: type your own questions</span>
          </Link>
        </div>
      </div>

      <div className={styles.selector}>
        <div className={styles.pills} role="group" aria-labelledby="project-selector-label">
          <span id="project-selector-label" className={`label ${styles.selectorLabel}`}>
            Choose a project
          </span>
          {store.projects.map((p) => (
            <button
              key={p.slug}
              id={selectorButtonId(p.slug)}
              type="button"
              className={`tone-${p.tone} ${styles.choice}`}
              aria-pressed={p.slug === project.slug}
              onClick={() => choose(p.slug)}
            >
              <span className={styles.choiceMark} aria-hidden="true" />
              {p.name}
            </button>
          ))}
        </div>
        {/* Phones get one compact control instead of six wrapping pills. */}
        <div className={styles.picker}>
          <label htmlFor={PICKER_ID} className={`label ${styles.selectorLabel}`}>
            Choose a project
          </label>
          <select
            id={PICKER_ID}
            className={styles.select}
            value={project.slug}
            onChange={(event) => choose(event.target.value)}
          >
            {store.projects.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <article
        className={`tone-${project.tone} ${styles.case}`}
        aria-labelledby={`overview-${project.slug}-title`}
      >
        <div key={`overview-${project.slug}`} className={styles.overview}>
          <h3 id={`overview-${project.slug}-title`} className={styles.name}>
            {project.name}
          </h3>
          <p className={styles.problem}>{project.problem}</p>
          {highlight && (
            <div className={styles.highlight}>
              <p className="label">{highlight.label}</p>
              <p>{highlight.text}</p>
            </div>
          )}
          <div className={styles.links}>
            <ProofLinks proof={proof} projectName={project.name} variant="compact" />
            <Link className={styles.caseLink} href={`/work/${project.slug}`}>
              View case study <span aria-hidden="true">→</span>
              <span className="visually-hidden">: {project.name}</span>
            </Link>
          </div>
        </div>

        <ProjectInterview
          key={project.slug}
          project={project}
          selection={state.selection}
          notice={state.notice}
          announce={announce}
        />

        {project.diagram && (
          <div className={styles.extra}>
            <details className={styles.workflow}>
              <summary className={styles.summary}>
                {project.diagram.label}
                <span aria-hidden="true" className={styles.chevron} />
              </summary>
              <div className={styles.workflowBody}>
                <FlowDiagram workflow={project.diagram} idPrefix={`home-${project.slug}`} />
              </div>
            </details>
          </div>
        )}
      </article>

      <p className="visually-hidden" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
