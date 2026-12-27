"use client";

import type { ReactNode } from "react";
import { flushSync } from "react-dom";
import { interviewSectionId } from "./ids";
import { scrollBehavior } from "./motion/preference";
import { currentQuestionId, hashFor, openerButtonId, type Selection } from "./interview-store";
import { useInterviewState, useInterviewStore } from "./InterviewScope";

type Props = {
  /** Open this project at its first question. Omit to open the current selection. */
  project?: string;
  /** With `project`, open this question instead of the first one. */
  question?: string;
  className?: string;
  /** Marks the link for the header's active-section marker. */
  navId?: string;
  children: ReactNode;
};

/** Scroll the interview into view and focus the question being shown. */
export function revealQuestion(selection: Selection) {
  const section = document.getElementById(interviewSectionId);
  const target =
    document.getElementById(openerButtonId(selection.project, selection.trail[0])) ??
    document.getElementById(currentQuestionId(selection.project));
  if (!section || !target) return;
  target.focus({ preventScroll: true });
  section.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
}

/**
 * Opens the page's interview at a project and question, then focuses it.
 * Without JavaScript it's still a plain link to the shareable answer URL.
 */
export function InterviewLink({ project, question, className, navId, children }: Props) {
  const store = useInterviewStore();
  const state = useInterviewState();
  const target = project
    ? question
      ? { project, question, trail: [question] }
      : store.firstSelection(project)
    : state.selection;
  if (!target) return null;

  return (
    <a
      href={hashFor(target)}
      className={className}
      data-nav={navId}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        // Render the chosen project synchronously so its question exists to focus.
        flushSync(() => store.select(target));
        revealQuestion(target);
      }}
    >
      {children}
    </a>
  );
}
