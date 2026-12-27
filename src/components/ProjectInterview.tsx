"use client";

import { useEffect, useRef, useState } from "react";
import { safeHref } from "@/content/links";
import type { Project } from "@/content/types";
import {
  currentQuestionId,
  hashFor,
  openerButtonId,
  type Selection,
} from "./interview-store";
import { useInterviewStore } from "./InterviewScope";
import styles from "./ProjectInterview.module.css";

type Props = {
  project: Project;
  selection: Selection;
  notice: string | null;
  announce: (message: string) => void;
};

type CopyState = "idle" | "copied" | "failed";

/**
 * A guided conversation about one project: opening questions, the current
 * answer with follow-ups, a trail to step back through, and every question
 * under "All questions". Only one answer is expanded at a time.
 */
export function ProjectInterview({ project, selection, notice, announce }: Props) {
  const store = useInterviewStore();
  const { questions, openers } = project.interview;
  const byId = (id: string) => questions.find((q) => q.id === id);
  const current = byId(selection.question) ?? questions[0];
  const trail = selection.trail;

  const [copy, setCopy] = useState<CopyState>("idle");
  const [copiedUrl, setCopiedUrl] = useState("");
  const [shownKey, setShownKey] = useState(trail.join("/"));
  const focusCurrent = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Any change of answer clears the copy status, so it never refers to another answer.
  const key = trail.join("/");
  if (shownKey !== key) {
    setShownKey(key);
    setCopy("idle");
  }

  // Follow-up and Back buttons disappear once used, so focus moves to the new answer.
  useEffect(() => {
    if (focusCurrent.current) headingRef.current?.focus();
    focusCurrent.current = false;
  }, [key]);

  useEffect(() => {
    if (copy !== "copied") return;
    const timer = window.setTimeout(() => setCopy("idle"), 4000);
    return () => window.clearTimeout(timer);
  }, [copy]);

  const go = (next: Selection, { focus }: { focus: boolean }) => {
    focusCurrent.current = focus;
    store.select(next);
  };

  const ask = (id: string) => {
    const q = byId(id);
    if (!q) return;
    go({ project: project.slug, question: id, trail: [id] }, { focus: false });
    announce(`${q.question} ${q.answer}`);
  };

  async function copyLink() {
    const url = `${location.origin}${location.pathname}${location.search}${hashFor(selection)}`;
    setCopiedUrl(url);
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(url);
      setCopy("copied");
      announce("Link to this answer copied.");
    } catch {
      setCopy("failed");
      announce("Couldn’t copy automatically. The link is shown below the answer.");
    }
  }

  const followUps = (current.followUps ?? [])
    .filter((id) => !trail.includes(id))
    .map(byId)
    .filter((q): q is NonNullable<typeof q> => Boolean(q));
  const previous = trail.length > 1 ? byId(trail[trail.length - 2]) : undefined;
  const evidenceHref = safeHref(current.evidence?.href);
  const panelId = `interview-${project.slug}`;

  return (
    <div className={`on-dark ${styles.panel}`} id={panelId}>
      <p className={`label ${styles.disclosure}`}>Guided interview · Prewritten answers</p>
      {notice && (
        <p className={styles.notice} role="note">
          {notice}
        </p>
      )}

      <p className={`label ${styles.groupLabel}`} id={`${panelId}-start`}>
        Start with
      </p>
      <ul className={styles.openers} aria-labelledby={`${panelId}-start`}>
        {openers.map((id, index) => {
          const q = byId(id);
          if (!q) return null;
          const active = trail[0] === id;
          return (
            <li key={id} className={styles.openerItem} style={{ "--i": index } as React.CSSProperties}>
              <button
                id={openerButtonId(project.slug, id)}
                type="button"
                className={styles.opener}
                aria-pressed={active}
                onClick={() => {
                  if (active && trail.length === 1) return;
                  ask(id);
                }}
              >
                <span className={styles.mark} aria-hidden="true" />
                <span className={styles.openerText}>{q.question}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className={styles.thread}>
        {trail.length > 1 && (
          <ol className={styles.trail} aria-label="Earlier in this conversation">
            {trail.slice(0, -1).map((id, index) => {
              const q = byId(id);
              if (!q) return null;
              return (
                <li key={`${id}-${index}`}>
                  <button
                    type="button"
                    className={styles.trailStep}
                    onClick={() =>
                      go(
                        { project: project.slug, question: id, trail: trail.slice(0, index + 1) },
                        { focus: true },
                      )
                    }
                  >
                    <span className="visually-hidden">Return to: </span>
                    {q.question}
                  </button>
                </li>
              );
            })}
          </ol>
        )}

        {/* Keyed by the conversation, so each new answer arrives rather than snapping in. */}
        <div key={key} className={styles.current}>
          {current.topic && <p className={`label ${styles.topic}`}>{current.topic}</p>}
          <h4
            id={currentQuestionId(project.slug)}
            ref={headingRef}
            tabIndex={-1}
            className={styles.question}
          >
            {current.question}
          </h4>
          <p className={styles.answer}>{current.answer}</p>
          {current.evidence && evidenceHref && (
            <p className={styles.evidence}>
              <a href={evidenceHref} target="_blank" rel="noopener noreferrer">
                {current.evidence.label}
                <span className="visually-hidden"> (opens in a new tab)</span>
                <span aria-hidden="true"> ↗</span>
              </a>
            </p>
          )}

          {followUps.length > 0 && (
            <div className={styles.next}>
              <p className={`label ${styles.groupLabel}`}>Ask next</p>
              <ul className={styles.followUps}>
                {followUps.map((q, index) => (
                  <li key={q.id} className={styles.followUpItem} style={{ "--i": index } as React.CSSProperties}>
                    <button
                      type="button"
                      className={styles.action}
                      onClick={() =>
                        go(
                          { project: project.slug, question: q.id, trail: [...trail, q.id] },
                          { focus: true },
                        )
                      }
                    >
                      <span>{q.question}</span>
                      <span aria-hidden="true">↓</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className={styles.actions}>
            {previous && (
              <button
                type="button"
                className={styles.back}
                onClick={() =>
                  go(
                    {
                      project: project.slug,
                      question: previous.id,
                      trail: trail.slice(0, -1),
                    },
                    { focus: true },
                  )
                }
              >
                <span aria-hidden="true">←</span> Back
                <span className="visually-hidden"> to: {previous.question}</span>
              </button>
            )}
            <button type="button" className={styles.copy} onClick={copyLink} data-state={copy}>
              {copy === "copied" ? (
                <>
                  <span aria-hidden="true">✓</span> Link copied
                </>
              ) : (
                <>
                  <span aria-hidden="true">⧉</span> Copy link to this answer
                </>
              )}
            </button>
          </div>

          {copy === "failed" && (
            <p className={styles.fallback}>
              <label htmlFor={`${panelId}-url`} className="label">
                Copy this link
              </label>
              <input
                id={`${panelId}-url`}
                className={styles.url}
                type="text"
                readOnly
                value={copiedUrl}
                onFocus={(event) => event.currentTarget.select()}
              />
            </p>
          )}
        </div>
      </div>

      <details className={styles.all}>
        <summary className={styles.allSummary}>
          All questions <span className={styles.count}>({questions.length})</span>
          <span aria-hidden="true" className={styles.chevron} />
        </summary>
        <ul className={styles.allList}>
          {questions.map((q) => {
            const isCurrent = q.id === current.id;
            return (
              <li key={q.id}>
                <button
                  type="button"
                  className={styles.allItem}
                  aria-current={isCurrent ? "true" : undefined}
                  onClick={() => {
                    if (isCurrent) return;
                    ask(q.id);
                  }}
                >
                  <span className={styles.allText}>{q.question}</span>
                  {q.topic && <span className={`label ${styles.allTopic}`}>{q.topic}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </details>
    </div>
  );
}
