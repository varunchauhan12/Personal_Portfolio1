import type { Diagram } from "@/content/types";
import styles from "./FlowDiagram.module.css";

function HandArrow() {
  return (
    <svg className={styles.arrow} viewBox="0 0 44 24" aria-hidden="true" focusable="false">
      <path d="M2 13c9-5 19 3 34-2" />
      <path d="M29 4.5l8 6.3-8.6 5.6" />
    </svg>
  );
}

export function FlowDiagram({ workflow, idPrefix }: { workflow: Diagram; idPrefix: string }) {
  const { steps } = workflow;
  const captionId = `${idPrefix}-flow-caption`;
  return (
    <figure className={styles.figure} aria-labelledby={captionId}>
      <div className={`label ${styles.head}`}>
        <span>Fig. 1</span>
        <span>{workflow.figureLabel}</span>
      </div>

      <p className={styles.scrawl} aria-hidden="true">
        {workflow.scrawl}
      </p>

      <ol className={styles.flow}>
        {steps.map((step, index) => (
          <li key={step.title} className={styles.step} style={{ "--i": index } as React.CSSProperties}>
            <div className={styles.node} data-tone={step.tone ?? "default"}>
              <span className={styles.code}>{step.code}</span>
              <span className={styles.title}>{step.title}</span>
              <span className={styles.detail}>
                {step.tone === "input" && <span className={styles.dot} aria-hidden="true" />}
                {step.detail}
              </span>
              {step.tone === "review" && (
                <svg className={styles.circle} viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                  <path d="M8 9C60 2 140 5 193 7c4 30 3 60 0 86-62 5-128 3-186 1C3 64 3 35 5 3" />
                </svg>
              )}
            </div>
            {index < steps.length - 1 && <HandArrow />}
            <p className={styles.note}>{step.note}</p>
          </li>
        ))}
      </ol>

      <figcaption id={captionId} className={styles.caption}>
        {workflow.caption}
      </figcaption>
    </figure>
  );
}
