"use client";

import { safeHref } from "@/content/links";
import { publicProof } from "@/content/proof";
import type { EvidenceArtifact, InterviewQuestion, Project } from "@/content/types";
import { ProofLinks } from "../ProofLinks";
import { ProductShot } from "../work/ProductShot";
import styles from "./EvidenceView.module.css";

/** The artifact for a question, or the project's strongest general evidence. */
export function artifactFor(project: Project, question: InterviewQuestion): EvidenceArtifact {
  if (question.artifact) return question.artifact;
  if (project.screenshot) return { kind: "screenshot", title: "Product screenshot" };
  if (project.contribution) return { kind: "contribution", title: "My contribution" };
  return { kind: "link", title: project.name, body: project.summary, link: { label: "Read the case study", href: `/work/${project.slug}` } };
}

function ExternalLink({ href, label, className }: { href: string; label: string; className?: string }) {
  const safe = safeHref(href);
  if (!safe) return null;
  const external = /^https?:|^mailto:/.test(safe);
  return (
    <a className={className ?? styles.link} href={safe} {...(external && !safe.startsWith("mailto:") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {label}
      {external && !safe.startsWith("mailto:") && <span className="visually-hidden"> (opens in a new tab)</span>}
      <span aria-hidden="true">{external ? " ↗" : " →"}</span>
    </a>
  );
}

/** Renders one evidence artifact. Every fact comes from the project's own data. */
export function EvidenceView({ project, question }: { project: Project; question: InterviewQuestion }) {
  const artifact = artifactFor(project, question);
  const video = publicProof(project.links).filter((p) => p.kind === "video");
  const live = publicProof(project.links).find((p) => p.kind === "live" || p.kind === "report");

  let body: React.ReactNode = null;
  switch (artifact.kind) {
    case "test-result":
      body = (
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col" className="visually-hidden">
                Check
              </th>
              <th scope="col">Before repair</th>
              <th scope="col">After repair</th>
            </tr>
          </thead>
          <tbody>
            {artifact.rows.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                <td className={styles.before}>{r.before}</td>
                <td className={styles.after}>{r.after}</td>
              </tr>
            ))}
          </tbody>
        </table>
      );
      break;
    case "figures":
      body = (
        <dl className={styles.figures}>
          {artifact.figures.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      );
      break;
    case "steps":
      body = (
        <>
          {artifact.badge && <p className={`label ${styles.badge}`}>{artifact.badge}</p>}
          <ol className={styles.steps}>
            {artifact.steps.map((s, i) => (
              <li key={s.title} style={{ "--i": i } as React.CSSProperties}>
                <span className={styles.stepNum} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={styles.stepTitle}>{s.title}</span>
                {s.detail && <span className={styles.stepDetail}>{s.detail}</span>}
              </li>
            ))}
          </ol>
        </>
      );
      break;
    case "screenshot":
      body = project.screenshot ? (
        <ProductShot shot={project.screenshot} projectName={project.name} sizes="(max-width: 60rem) 92vw, 34vw" />
      ) : null;
      break;
    case "video":
      body = video.length ? <ProofLinks proof={video} projectName={project.name} /> : null;
      break;
    case "contribution":
      body = (
        <>
          {project.contribution && <p className={styles.lede}>{project.contribution}</p>}
          {project.responsibilities && (
            <ul className={styles.chips} aria-label="Responsibilities">
              {project.responsibilities.map((r) => (
                <li key={r} className="label">
                  {r}
                </li>
              ))}
            </ul>
          )}
          {project.recognition && <p className={`label ${styles.badge}`}>★ {project.recognition}</p>}
          {(live || video[0]) && <ProofLinks proof={[live ?? video[0]]} projectName={project.name} variant="compact" />}
        </>
      );
      break;
    case "facts":
      body = (
        <dl className={styles.facts}>
          {artifact.facts.map((f) => (
            <div key={f.label}>
              <dt className="label">{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      );
      break;
    case "link":
      body = <p className={styles.lede}>{artifact.body}</p>;
      break;
  }

  const link = "link" in artifact ? artifact.link : undefined;
  const note = "note" in artifact ? artifact.note : undefined;

  return (
    <div className={styles.evidence} key={`${project.slug}/${question.id}`}>
      <p className={`label ${styles.kicker}`}>
        Evidence · {project.name}
      </p>
      <h3 className={styles.title}>{artifact.title}</h3>
      {body}
      {note && <p className={styles.note}>{note}</p>}
      {link && <ExternalLink href={link.href} label={link.label} />}
    </div>
  );
}
