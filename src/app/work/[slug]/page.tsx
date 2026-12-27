import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseInterview } from "@/components/CaseInterview";
import { ContactFooter } from "@/components/ContactFooter";
import { InterviewScope } from "@/components/InterviewScope";
import { ProofLinks } from "@/components/ProofLinks";
import { ProductShot } from "@/components/work/ProductShot";
import { ProjectVisual } from "@/components/work/ProjectVisual";
import { SiteHeader } from "@/components/SiteHeader";
import { safeHref, validEmail } from "@/content/links";
import { profile } from "@/content/profile";
import { publicProof } from "@/content/proof";
import { getProject, projects, workOrder } from "@/content/projects";
import { existingPublicHref } from "@/content/public-files";
import type { Project } from "@/content/types";
import styles from "./page.module.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: `${project.name} · ${profile.name}`,
    description: project.summary,
    openGraph: { title: `${project.name} · ${profile.name}`, description: project.summary },
  };
}

/** Same order as the homepage. */
const ORDER = workOrder;

function nextProject(slug: string): Project {
  const index = ORDER.indexOf(slug as (typeof ORDER)[number]);
  return getProject(ORDER[(index + 1) % ORDER.length])!;
}

function workflowTitle(project: Project) {
  if (project.ownership === "team") return "How the team’s project works";
  if (project.contribution && project.ownership !== "solo") return "How the project works";
  return "How it works";
}

export default async function CaseStudy(props: Props) {
  const { slug } = await props.params;
  const project = getProject(slug);
  if (!project) notFound();

  const email = validEmail(profile.contact.email);
  const resumeHref = existingPublicHref(profile.resumeUrl);
  const proof = publicProof(project.links);
  const next = nextProject(project.slug);
  const decisionHref = safeHref(project.decision?.evidence?.href);

  return (
    <InterviewScope scopeKey={`work:${project.slug}`} slugs={[project.slug]}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader
        name={profile.name}
        base="/"
        hasInterview
        resumeHref={resumeHref}
        hasContact={Boolean(email)}
      />
      <main id="main">
        <article aria-labelledby="case-title">
          <header className={`tone-${project.tone} ${styles.intro}`}>
            <div className={styles.inner}>
              <p className={`${styles.back} ${styles.seq}`} style={{ "--seq": 0 } as React.CSSProperties}>
                <Link href="/#work">
                  <span className="arrow arrow-left" aria-hidden="true">←</span> All work
                </Link>
              </p>
              <p className={`label ${styles.kicker} ${styles.seq}`} style={{ "--seq": 1 } as React.CSSProperties}>
                Case study · {project.category}
                {project.ownership === "team" ? " · Team project" : ""}
              </p>
              <h1 id="case-title" className={styles.title}>
                <span className={styles.titleMask}>
                  <span className={styles.titleLine}>{project.name}</span>
                </span>
              </h1>
              {project.recognition && (
                <p className={`label ${styles.recognition} ${styles.seq}`} style={{ "--seq": 2 } as React.CSSProperties}>
                  <span aria-hidden="true">★</span> {project.recognition}
                </p>
              )}
              <p className={`${styles.problem} ${styles.seq}`} style={{ "--seq": 3 } as React.CSSProperties}>
                {project.problem}
              </p>
              <div className={styles.seq} style={{ "--seq": 4 } as React.CSSProperties}>
                <ProofLinks proof={proof} projectName={project.name} />
              </div>
            </div>
            <span data-header-sentinel aria-hidden="true" className={styles.sentinel} />
          </header>

          <div className={styles.inner}>
            {project.screenshot && (
              <section className={styles.block} aria-labelledby="product-title" data-reveal>
                <h2 id="product-title" className={styles.blockTitle}>
                  The product
                </h2>
                <div className={styles.shot}>
                  <ProductShot shot={project.screenshot} projectName={project.name} sizes="(max-width: 92rem) 92vw, 84rem" />
                </div>
              </section>
            )}
            <div className={styles.columns}>
              {project.contribution && (
                <section className={styles.block} aria-labelledby="contribution-title" data-reveal>
                  <h2 id="contribution-title" className={styles.blockTitle}>
                    My contribution
                  </h2>
                  <p className={styles.lede}>{project.contribution}</p>
                  {project.responsibilities && project.responsibilities.length > 0 && (
                    <ul className={styles.chips} aria-label="Responsibilities">
                      {project.responsibilities.map((r) => (
                        <li key={r} className="label">
                          {r}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}

              {project.decision && (
                <section className={styles.block} aria-labelledby="decision-title" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
                  <h2 id="decision-title" className={styles.blockTitle}>
                    {project.decision.kind === "decision" ? "Engineering decision" : "Limitation"}
                  </h2>
                  <p className={styles.lede}>{project.decision.text}</p>
                  {project.decision.evidence && decisionHref && (
                    <p className={styles.evidence}>
                      <a href={decisionHref} target="_blank" rel="noopener noreferrer">
                        {project.decision.evidence.label}
                        <span className="visually-hidden"> (opens in a new tab)</span>
                        <span aria-hidden="true"> ↗</span>
                      </a>
                    </p>
                  )}
                </section>
              )}
            </div>

            <section className={styles.block} aria-labelledby="workflow-title">
              <h2 id="workflow-title" className={styles.blockTitle} data-reveal>
                {workflowTitle(project)}
              </h2>
              <div className={styles.workflowGrid}>
              <ol className={styles.steps}>
                {project.workflow.map((step, i) => (
                  <li key={step.title} className={styles.step} data-reveal style={{ "--i": i } as React.CSSProperties}>
                    <p className={styles.stepTitle}>{step.title}</p>
                    <p>{step.detail}</p>
                  </li>
                ))}
              </ol>
              <div className={styles.visual} data-reveal>
                <ProjectVisual project={project} idPrefix={`case-${project.slug}`} />
              </div>
              </div>
            </section>

            {project.technologies.length > 0 && (
              <section className={styles.block} aria-labelledby="tech-title" data-reveal>
                <h2 id="tech-title" className={styles.blockTitle}>
                  Technologies
                </h2>
                <ul className={styles.chips}>
                  {project.technologies.map((t) => (
                    <li key={t} className="label">
                      {t}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <CaseInterview className={`${styles.inner} ${styles.interview}`} headingClassName={styles.blockTitle} />

          <nav className={styles.inner} aria-label="More work">
            <div className={styles.nextRow}>
              <Link href={`/work/${next.slug}`} className={`tone-${next.tone} ${styles.next}`}>
                <span className="label">Next project</span>
                <span className={styles.nextName}>
                  {next.name} <span className="arrow arrow-right" aria-hidden="true">→</span>
                </span>
              </Link>
              <p className={styles.allWork}>
                <Link href="/#work">See all work</Link>
                {email && (
                  <>
                    {" · "}
                    <a href="#contact">Get in touch</a>
                  </>
                )}
              </p>
            </div>
          </nav>
        </article>
      </main>
      <ContactFooter profile={profile} email={email} />
    </InterviewScope>
  );
}
