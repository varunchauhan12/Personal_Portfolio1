import type { Project } from "@/content/types";
import { MaskHeading } from "./motion/MaskHeading";
import { WorkAccordion } from "./work/WorkAccordion";
import { WorkPanel } from "./work/WorkPanel";
import styles from "./SelectedWork.module.css";

type Props = { projects: Project[]; githubUrl?: string };

/** All six projects as one vertical collection on a dark ground. */
export function SelectedWork({ projects, githubUrl }: Props) {
  return (
    <section id="work" className={`on-dark ${styles.section}`} aria-labelledby="work-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <p className={`label ${styles.kicker}`} data-reveal>
            (02) Selected work
          </p>
          <MaskHeading id="work-title" className={styles.heading} lines={["Things", "I’ve built."]} start={1} />
          <p className={styles.intro} data-reveal style={{ "--i": 3 } as React.CSSProperties}>
            Six projects, from developer tools to hackathon wins. Open one for the problem, my part and
            the evidence, or interview it below.
          </p>
        </div>

        <WorkAccordion
          items={projects.map((p) => ({
            slug: p.slug,
            tone: p.tone,
            name: p.name,
            summary: p.summary,
            category: p.category,
            tags: p.technologies.slice(0, 3),
            panel: <WorkPanel project={p} />,
          }))}
        />

        {githubUrl && (
          <p className={styles.github}>
            <a href={githubUrl} target="_blank" rel="noopener noreferrer">
              More of my code on GitHub
              <span className="visually-hidden"> (opens in a new tab)</span>
              <span className="arrow arrow-out" aria-hidden="true">↗</span>
            </a>
          </p>
        )}
      </div>
    </section>
  );
}
