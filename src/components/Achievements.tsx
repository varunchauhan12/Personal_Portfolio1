import Link from "next/link";
import { safeHref } from "@/content/links";
import type { Achievement, Project } from "@/content/types";
import { MaskHeading } from "./motion/MaskHeading";
import styles from "./Achievements.module.css";

type Props = { achievements: Achievement[]; projects: Project[] };

/** Results and interests as an editorial list. Figures never count up. */
export function Achievements({ achievements, projects }: Props) {
  if (achievements.length === 0) return null;
  return (
    <section id="achievements" className={`graph-paper ${styles.section}`} aria-labelledby="achievements-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <p className={`label ${styles.kicker}`} data-reveal>
            (05) Achievements and interests
          </p>
          <MaskHeading
            id="achievements-title"
            className={styles.heading}
            lines={["Beyond", "the code."]}
            start={1}
          />
        </div>

        <ol className={styles.list}>
          {achievements.map((item, index) => {
            const project = item.project ? projects.find((p) => p.slug === item.project) : undefined;
            const href = safeHref(item.link?.href);
            const tone = project?.tone ?? (item.kind === "interest" ? "paper" : "lime");
            return (
              <li key={item.title} className={`${styles.item} ${tone === "paper" ? "" : `tone-${tone}`}`} data-reveal>
                <span className={styles.rule} data-reveal="line" aria-hidden="true" />
                <span className={`label ${styles.num}`}>{String(index + 1).padStart(2, "0")}</span>
                <span className={styles.accent} data-kind={item.kind} aria-hidden="true" />
                <div className={styles.titleBlock}>
                  <h3 className={styles.title}>{item.title}</h3>
                  <p className={`label ${styles.result}`}>
                    {item.result}
                    {project ? ` · ${project.name}` : ""}
                  </p>
                </div>
                <div className={styles.body}>
                  <p>{item.detail}</p>
                  {(project || (item.link && href)) && (
                    <p className={styles.links}>
                      {project && (
                        <Link href={`/work/${project.slug}`} className={styles.link}>
                          See {project.name} <span className="arrow arrow-right" aria-hidden="true">→</span>
                        </Link>
                      )}
                      {item.link && href && (
                        <a href={href} target="_blank" rel="noopener noreferrer" className={styles.link}>
                          {item.link.label}
                          <span className="visually-hidden"> (opens in a new tab)</span>
                          <span className="arrow arrow-out" aria-hidden="true">↗</span>
                        </a>
                      )}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
