import Link from "next/link";
import { safeHref } from "@/content/links";
import { publicProof } from "@/content/proof";
import type { Project } from "@/content/types";
import { InterviewLink } from "../InterviewLink";
import { ProofLinks } from "../ProofLinks";
import { ProductShot } from "./ProductShot";
import { ProjectVisual } from "./ProjectVisual";
import styles from "./WorkPanel.module.css";

/** Enough of each project to be interested; the case study has the full story. */
export function WorkPanel({ project }: { project: Project }) {
  const proof = publicProof(project.links);
  const decisionHref = safeHref(project.decision?.evidence?.href);
  let i = 0;
  const step = () => ({ "--i": i++ }) as React.CSSProperties;

  return (
    <div className={styles.panel}>
      <div className={styles.text}>
        <div className={styles.item} style={step()}>
          <p className={`label ${styles.label}`}>The problem</p>
          <p className={styles.lede}>{project.problem}</p>
        </div>

        {project.recognition && (
          <p className={`label ${styles.recognition}`} style={step()}>
            <span aria-hidden="true">★</span> {project.recognition}
          </p>
        )}

        {project.contribution && (
          <div className={styles.item} style={step()}>
            <p className={`label ${styles.label}`}>
              My contribution{project.ownership === "team" ? " · team project" : ""}
            </p>
            <p>{project.contribution}</p>
          </div>
        )}

        {project.decision && (
          <div className={styles.item} style={step()}>
            <p className={`label ${styles.label}`}>
              {project.decision.kind === "decision" ? "Engineering decision" : "Limitation"}
            </p>
            <p>{project.decision.text}</p>
            {project.decision.evidence && decisionHref && (
              <a className={styles.evidence} href={decisionHref} target="_blank" rel="noopener noreferrer">
                {project.decision.evidence.label}
                <span className="visually-hidden"> (opens in a new tab)</span>
                <span className="arrow arrow-out" aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        )}

        {project.technologies.length > 0 && (
          <div className={styles.item} style={step()}>
            <p className={`label ${styles.label}`}>Verified stack</p>
            <ul className={styles.stack}>
              {project.technologies.map((t) => (
                <li key={t} className="label">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className={styles.actions} style={step()}>
          <ProofLinks proof={proof} projectName={project.name} />
          <div className={styles.more}>
            <Link className={styles.caseLink} href={`/work/${project.slug}`}>
              View case study <span className="arrow arrow-right" aria-hidden="true">→</span>
              <span className="visually-hidden">: {project.name}</span>
            </Link>
            <InterviewLink project={project.slug} className={styles.caseLink}>
              Interview this project <span className="arrow arrow-diag" aria-hidden="true">↘</span>
              <span className="visually-hidden">: {project.name}</span>
            </InterviewLink>
          </div>
        </div>
      </div>

      <div className={styles.visual} style={step()}>
        {project.screenshot && (
          <ProductShot
            shot={project.screenshot}
            projectName={project.name}
            sizes="(max-width: 60rem) 92vw, 46vw"
          />
        )}
        <ProjectVisual
          project={project}
          idPrefix={`work-${project.slug}`}
          resultOnly={Boolean(project.screenshot)}
        />
      </div>
    </div>
  );
}
