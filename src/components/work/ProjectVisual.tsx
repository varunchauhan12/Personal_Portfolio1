import { safeHref } from "@/content/links";
import type { Project } from "@/content/types";
import { FlowDiagram } from "../FlowDiagram";
import styles from "./ProjectVisual.module.css";

/**
 * The visual for a project: its hand-drawn diagram, or a simple labelled
 * workflow built from verified steps, plus a recorded result where a report
 * supports one. Never a mock-up of the product.
 */
type Props = {
  project: Project;
  idPrefix: string;
  /** Beside a real screenshot: show only the recorded result and the caveat, not the drawing. */
  resultOnly?: boolean;
};

export function ProjectVisual({ project, idPrefix, resultOnly = false }: Props) {
  const { visual } = project;
  const evidenceHref = safeHref(visual.result?.evidence.href);
  if (resultOnly && !visual.result && !visual.note) return null;

  return (
    <figure className={styles.visual} aria-label={`${project.name}: ${visual.label}`}>
      {(!resultOnly || visual.result) && (
        <figcaption className={`label ${styles.label}`}>{visual.label}</figcaption>
      )}

      {resultOnly ? null : project.diagram && !visual.lanes ? (
        <FlowDiagram workflow={project.diagram} idPrefix={idPrefix} />
      ) : (
        <div className={styles.lanes}>
          {visual.lanes?.map((lane, laneIndex) => (
            <div key={laneIndex} className={styles.lane}>
              {lane.title && <p className={`label ${styles.laneTitle}`}>{lane.title}</p>}
              <ol className={styles.steps}>
                {lane.steps.map((step, i) => (
                  <li
                    key={step.title}
                    className={styles.step}
                    style={{ "--i": laneIndex * 2 + i } as React.CSSProperties}
                  >
                    <span className={styles.num} aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={styles.stepTitle}>{step.title}</span>
                    {step.detail && <span className={styles.stepDetail}>{step.detail}</span>}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      )}

      {visual.result && (
        <div className={styles.result}>
          <p className={`label ${styles.resultLabel}`}>{visual.result.label}</p>
          <dl className={styles.figures}>
            {visual.result.figures.map((f, i) => (
              <div key={f.label} className={styles.figure} style={{ "--i": i } as React.CSSProperties}>
                <dt className={styles.figureLabel}>{f.label}</dt>
                <dd className={styles.figureValue}>{f.value}</dd>
              </div>
            ))}
          </dl>
          {evidenceHref && (
            <a className={styles.evidence} href={evidenceHref} target="_blank" rel="noopener noreferrer">
              {visual.result.evidence.label}
              <span className="visually-hidden"> (opens in a new tab)</span>
              <span className="arrow arrow-out" aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      )}

      {visual.note && <p className={styles.note}>{visual.note}</p>}
    </figure>
  );
}
