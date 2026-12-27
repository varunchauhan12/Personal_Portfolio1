import { formatDay, type ResumeModel } from "@/content/resume-view";
import type { GitHubActivity } from "@/lib/github";
import styles from "./Recruiter.module.css";

type Props = { model: ResumeModel; github: GitHubActivity | null };

const host = (href: string) => href.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "");

/**
 * The same résumé as a compact, single-column document: no charts, no
 * animation, everything visible. It's also what prints, in either view.
 */
export function RecruiterResume({ model, github }: Props) {
  const c = model.contacts;
  const code = model.coding;
  const sections = [
    { key: "education", title: "Education" },
    { key: "experience", title: "Projects" },
    { key: "achievements", title: "Achievements" },
    { key: "skills", title: "Skills" },
    { key: "coding", title: "Problem solving and GitHub" },
  ];
  const title = (key: string) => sections.find((s) => s.key === key)!.title;

  return (
    <article className={styles.doc} aria-labelledby="rv-name">
      <header className={styles.head} data-section="intro">
        <h1 id="rv-name" className={styles.name}>
          {model.name}
        </h1>
        <p className={styles.role}>
          {model.focus} · {model.location}
        </p>
        <ul className={styles.contact} aria-label="Contact">
          {c.email && (
            <li>
              <a href={`mailto:${c.email}`}>{c.email}</a>
            </li>
          )}
          {c.github && (
            <li>
              <a href={c.github}>{host(c.github)}</a>
            </li>
          )}
          {c.linkedin && (
            <li>
              <a href={c.linkedin}>{host(c.linkedin)}</a>
            </li>
          )}
          {c.coding && (
            <li>
              <a href={c.coding}>{host(c.coding)}</a>
            </li>
          )}
        </ul>
        <p className={styles.currently}>{model.currently}</p>
        <p className={styles.summary}>{model.summary}</p>
      </header>

      <section aria-labelledby="rv-education" data-section="education" className={styles.section}>
        <h2 id="rv-education" className={styles.h2}>
          {title("education")}
        </h2>
        {model.education.map((e) => (
          <div key={e.institution} className={styles.entry}>
            <p className={styles.entryHead}>
              <strong>{e.institution}</strong>
              <span>{e.period}</span>
            </p>
            <p>
              {e.degree}, {e.field} · {e.year}
              {e.grade && ` · ${e.grade.value}${e.grade.note ? ` (${e.grade.note})` : ""}`}
            </p>
          </div>
        ))}
      </section>

      <section aria-labelledby="rv-experience" data-section="experience" className={styles.section}>
        <h2 id="rv-experience" className={styles.h2}>
          {title("experience")}
        </h2>
        {model.projects.map((p) => (
          <div key={p.slug} className={styles.entry}>
            <p className={styles.entryHead}>
              <strong>{p.name}</strong>
              <span>
                {p.category} · {p.ownership === "team" ? "Team project" : "Personal project"}
                {p.period ? ` · ${p.period}` : ""}
              </span>
            </p>
            <ul className={styles.bullets}>
              <li>{p.summary}</li>
              <li>
                {p.ownership === "team" && p.responsibilities.length
                  ? `My part: ${p.responsibilities.join(", ").toLowerCase()}.`
                  : p.contribution}
                {p.recognition ? ` Team result: ${p.recognition}.` : ""}
              </li>
              {p.highlight.text !== p.summary && !p.highlight.text.startsWith("Team result") && (
                <li>
                  {p.highlight.text}
                  {p.highlight.note ? ` (${p.highlight.note})` : ""}
                </li>
              )}
              {p.decision && <li>{p.decision.text}</li>}
            </ul>
            {p.technologies.length > 0 && <p className={styles.tech}>{p.technologies.join(" · ")}</p>}
          </div>
        ))}
      </section>

      <section aria-labelledby="rv-achievements" data-section="achievements" className={styles.section}>
        <h2 id="rv-achievements" className={styles.h2}>
          {title("achievements")}
        </h2>
        <ul className={styles.lines}>
          {model.achievements.map((a) => (
            <li key={a.id}>
              <strong>{a.title}</strong> · {a.result}
              {a.project ? ` · ${a.project.name}` : ""}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="rv-skills" data-section="skills" className={styles.section}>
        <h2 id="rv-skills" className={styles.h2}>
          {title("skills")}
        </h2>
        <dl className={styles.skills}>
          {model.skills.map((s) => (
            <div key={s.id}>
              <dt>{s.title}</dt>
              <dd>{s.technologies.map((t) => t.name).join(", ")}</dd>
            </div>
          ))}
          {model.resumeOnlySkills.length > 0 && (
            <div>
              <dt>Also</dt>
              <dd>{model.resumeOnlySkills.map((s) => s.name).join(", ")}</dd>
            </div>
          )}
        </dl>
      </section>

      {(code || github?.overview) && (
        <section aria-labelledby="rv-coding" data-section="coding" className={styles.section}>
          <h2 id="rv-coding" className={styles.h2}>
            {title("coding")}
          </h2>
          <ul className={styles.lines}>
            {code && (
              <li>
                {code.solved} problems solved across {code.platforms.join(", ")}
                {code.difficulty ? ` (DSA: ${code.difficulty.easy} easy, ${code.difficulty.medium} medium, ${code.difficulty.hard} hard)` : ""}
                {code.maxStreak ? `; longest streak ${code.maxStreak} days` : ""}. Codolio, as of {formatDay(code.asOf)}.
              </li>
            )}
            {github?.overview && (
              <li>
                GitHub: {github.overview.originalRepos} original public repositories, {github.overview.stars} stars
                {github.calendar ? `, ${github.calendar.total} contributions in the last 12 months` : ""}
                {github.fetchedAt ? ` (as of ${formatDay(github.fetchedAt)})` : ""}.
              </li>
            )}
          </ul>
        </section>
      )}
    </article>
  );
}
