"use client";

import Link from "next/link";
import { useRef } from "react";
import { hashFor } from "./interview-store";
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
      <div className={styles.head}>
        <h2 id="case-interview-title" className={headingClassName}>
          Ask about {project.name}
        </h2>
        <Link className={styles.fullLink} href={`/interview?project=${project.slug}${hashFor(state.selection)}`}>
          Open full interview <span className="arrow arrow-out" aria-hidden="true">↗</span>
          <span className="visually-hidden">: ask your own questions about {project.name}</span>
        </Link>
      </div>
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
