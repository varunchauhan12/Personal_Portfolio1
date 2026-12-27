"use client";

import { useRef } from "react";
import { interviewSectionId } from "./ids";
import { useHistoryRestore } from "./OpenInterview";
import { ProjectInterview } from "./ProjectInterview";
import styles from "./CaseInterview.module.css";

type Props = { className: string; headingClassName: string };

/** The shared interview, scoped to the one project on a case-study page. */
export function CaseInterview({ className, headingClassName }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const { state, project, announcement, announce, trackFocus } = useHistoryRestore(sectionRef);

  return (
    <section
      id={interviewSectionId}
      ref={sectionRef}
      className={className}
      aria-labelledby="case-interview-title"
      {...trackFocus}
    >
      <h2 id="case-interview-title" className={headingClassName}>
        Ask about {project.name}
      </h2>
      <div className={styles.frame}>
        <ProjectInterview
          project={project}
          selection={state.selection}
          notice={state.notice}
          announce={announce}
        />
      </div>
      <p className="visually-hidden" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
