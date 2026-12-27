import Link from "next/link";
import { ProofLinks } from "../ProofLinks";
import { ProductShot } from "../work/ProductShot";
import { formatDay, type ResumeModel } from "@/content/resume-view";
import type { GitHubActivity } from "@/lib/github";
import { BackLink } from "./BackLink";
import { ContributionHeatmap } from "./ContributionHeatmap";
import { CopyText } from "./CopyText";
import { Disclosure } from "./Disclosure";
import { SkillExplorer } from "./SkillExplorer";
import styles from "./Resume.module.css";
import activity from "./Activity.module.css";
import exp from "./Experience.module.css";

type Props = { model: ResumeModel; github: GitHubActivity | null };

const pct = (share: number) => `${Math.round(share * 1000) / 10}%`;

const monthName = (ym: string, style: "short" | "long" = "short") =>
  new Date(`${ym}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: style, year: style === "long" ? "numeric" : "2-digit", timeZone: "UTC" });

const stamp = (iso: string) =>
  `${new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" })} UTC`;

function SectionHead({ index, title, kicker, id }: { index: string; title: string; kicker?: string; id: string }) {
  return (
    <div className={styles.sectionHead}>
      <p className={`label ${styles.index}`}>
        <span>{index}</span>
        {kicker && <span className={styles.kicker}>{kicker}</span>}
      </p>
      <h2 id={id} className={styles.sectionTitle} data-reveal="mask">
        <span>{title}</span>
      </h2>
    </div>
  );
}

function Intro({ model }: { model: ResumeModel }) {
  const [first, ...rest] = model.name.split(" ");
  const c = model.contacts;
  return (
    <header className={`graph-paper ${styles.intro}`} data-section="intro">
      <div className={styles.inner}>
        <div className={styles.introTop} data-print="hide">
          <BackLink className={`ink-link ${styles.back}`} />
          {c.pdf && (
            <a className={`btn ${styles.download}`} href={c.pdf} download="Varun-Chauhan-Resume.pdf" type="application/pdf">
              Download PDF <span className="arrow arrow-down" aria-hidden="true">↓</span>
            </a>
          )}
        </div>
        <p className={`label ${styles.introLabel}`}>Résumé · {model.focus}</p>
        <h1 className={styles.name}>
          <span data-reveal="mask">
            <span>{first}</span>
          </span>{" "}
          <span data-reveal="mask" style={{ "--i": 1 } as React.CSSProperties}>
            <span>
              <span className="marker" data-reveal="marker">
                {rest.join(" ")}
              </span>
            </span>
          </span>
        </h1>
        <div className={styles.introGrid}>
          <p className={styles.summary}>{model.summary}</p>
          <dl className={styles.facts}>
            <div>
              <dt className="label">Role</dt>
              <dd>{model.role}, with an interest in applied AI</dd>
            </div>
            <div>
              <dt className="label">Studying</dt>
              <dd>
                {model.education[0]?.field}, {model.education[0]?.institution}
              </dd>
            </div>
            <div>
              <dt className="label">Based in</dt>
              <dd>{model.location}</dd>
            </div>
            <div>
              <dt className="label">Exploring</dt>
              <dd>{model.currently.replace(/^Currently exploring /, "").replace(/^./, (c) => c.toUpperCase())}</dd>
            </div>
          </dl>
        </div>
        <ul className={styles.contacts} aria-label="Contact and profiles">
          {c.email && (
            <li className={styles.emailItem}>
              <a href={`mailto:${c.email}`} className="ink-link">
                {c.email}
              </a>
              <CopyText text={c.email} label="Copy email" />
            </li>
          )}
          {c.github && (
            <li>
              <a href={c.github} target="_blank" rel="noopener noreferrer" className="ink-link">
                GitHub<span className="visually-hidden"> (opens in a new tab)</span> <span aria-hidden="true">↗</span>
              </a>
            </li>
          )}
          {c.linkedin && (
            <li>
              <a href={c.linkedin} target="_blank" rel="noopener noreferrer" className="ink-link">
                LinkedIn<span className="visually-hidden"> (opens in a new tab)</span> <span aria-hidden="true">↗</span>
              </a>
            </li>
          )}
          {c.coding && (
            <li>
              <a href={c.coding} target="_blank" rel="noopener noreferrer" className="ink-link">
                Coding profile<span className="visually-hidden"> (opens in a new tab)</span> <span aria-hidden="true">↗</span>
              </a>
            </li>
          )}
        </ul>
      </div>
    </header>
  );
}

function Education({ model }: { model: ResumeModel }) {
  return (
    <section id="education" className={styles.section} aria-labelledby="education-title" data-section="education">
      <div className={styles.inner}>
        <SectionHead index="01" title="Education" id="education-title" />
        {model.education.map((e) => (
          <article key={e.institution} className={styles.education} data-reveal>
            <div>
              <p className="label">{e.period}</p>
              <h3 className={styles.eduName}>{e.institution}</h3>
              <p className={styles.eduDegree}>
                {e.degree}, {e.field}
              </p>
            </div>
            <dl className={styles.eduFacts}>
              {e.year && (
                <div>
                  <dt className="label">Year</dt>
                  <dd>{e.year}</dd>
                </div>
              )}
              {e.grade && (
                <div>
                  <dt className="label">CGPA</dt>
                  <dd>
                    {e.grade.value.replace(/^CGPA\s*/, "")}
                    {e.grade.note && <span className={styles.muted}> {e.grade.note}</span>}
                  </dd>
                </div>
              )}
              <div>
                <dt className="label">Location</dt>
                <dd>{e.location}</dd>
              </div>
            </dl>
            {e.coursework.length > 0 && (
              <ul className={styles.chips} aria-label="Relevant coursework">
                {e.coursework.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

function Stat({ value, label, note }: { value: string | number; label: string; note?: string }) {
  return (
    <div className={activity.stat}>
      <dt className="label">{label}</dt>
      <dd>
        <span className={activity.statValue}>{value}</span>
        {note && <span className={activity.statNote}>{note}</span>}
      </dd>
    </div>
  );
}

function GitHubSection({ github }: { github: GitHubActivity | null }) {
  const profile = github?.profileUrl;
  const cal = github?.calendar;
  const maxMonth = cal ? Math.max(1, ...cal.months.map((m) => m.count)) : 1;
  const hasData = Boolean(github?.overview || github?.recent || cal);

  return (
    <section id="activity" className={`on-dark ${activity.dark}`} aria-labelledby="activity-title" data-section="activity">
      <div className={styles.inner}>
        <SectionHead index="02" title="Engineering activity" kicker="Public GitHub data" id="activity-title" />
        <div className={activity.headRow}>
          <p className={activity.lede}>
            {hasData
              ? "What GitHub shows publicly about my repositories and activity."
              : "GitHub data couldn’t be loaded right now. The profile itself is always up to date."}
            {github?.fetchedAt && (
              <>
                {" "}
                <span className={activity.updated}>
                  Last updated <time dateTime={github.fetchedAt}>{stamp(github.fetchedAt)}</time>
                </span>
              </>
            )}
          </p>
          {profile && (
            <a className={`btn ${activity.ghButton}`} href={profile} target="_blank" rel="noopener noreferrer">
              Inspect my GitHub<span className="visually-hidden"> (opens in a new tab)</span>{" "}
              <span className="arrow arrow-out" aria-hidden="true">
                ↗
              </span>
            </a>
          )}
        </div>

        {github?.overview && (
          <dl className={activity.stats} data-reveal>
            <Stat value={github.overview.publicRepos} label="Public repositories" note={`${github.overview.forks} are forks`} />
            <Stat value={github.overview.originalRepos} label="Original repositories" note="Mine, not forked" />
            <Stat value={github.overview.stars} label="Stars received" note="Across my original repositories" />
            {cal && <Stat value={cal.total} label="Contributions" note="Last 12 months" />}
          </dl>
        )}

        {cal && (
          <div className={activity.calendarBlock} data-reveal="chart">
            <div className={activity.blockHead}>
              <h3 className={activity.blockTitle}>Contribution calendar</h3>
              <p className={activity.blockNote}>
                {formatDay(cal.from)} – {formatDay(cal.to)}. GitHub counts commits, pull requests, issues, reviews and new repositories as
                contributions, so this isn’t a commit count.
              </p>
            </div>
            <ContributionHeatmap calendar={cal} />
            <dl className={activity.streaks}>
              <Stat value={cal.activeDays} label="Active days" note="Days with at least one contribution" />
              <Stat value={cal.longestStreak} label="Longest streak" note="Consecutive days, in this period" />
              <Stat value={cal.currentStreak} label="Current streak" note="Up to the last update" />
            </dl>
            <div className={activity.twoCol}>
              <figure className={activity.figure}>
                <figcaption className={activity.blockTitle}>Contributions by month</figcaption>
                <ol className={activity.monthChart} aria-label="Contributions by month">
                  {cal.months.map((m, i) => (
                    <li key={m.month} style={{ "--v": m.count / maxMonth, "--i": i } as React.CSSProperties}>
                      <span className={activity.monthValue}>{m.count}</span>
                      <span className={activity.monthBar} aria-hidden="true" />
                      <span className={activity.monthLabel} aria-hidden="true">
                        {monthName(m.month)}
                      </span>
                      <span className="visually-hidden">{monthName(m.month, "long")}</span>
                    </li>
                  ))}
                </ol>
                <p className={activity.blockNote}>The first and last months are partial: the calendar covers the last 12 months to the day.</p>
              </figure>
              <figure className={activity.figure}>
                <figcaption className={activity.blockTitle}>By type</figcaption>
                <dl className={activity.types}>
                  {(
                    [
                      ["Commits", cal.byType.commits],
                      ["Pull requests", cal.byType.pullRequests],
                      ["Reviews", cal.byType.reviews],
                      ["Issues", cal.byType.issues],
                      ["New repositories", cal.byType.repositories],
                      ["Private (not itemised)", cal.byType.private],
                    ] as const
                  )
                    .filter(([, v]) => v > 0)
                    .map(([label, v]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                </dl>
              </figure>
            </div>
          </div>
        )}

        <div className={activity.twoCol}>
          {github?.languages && (
            <figure className={activity.figure} data-reveal="chart">
              <figcaption className={activity.blockTitle}>Languages</figcaption>
              <p className={activity.blockNote}>
                {github.languages.basis === "bytes"
                  ? `Share of code by size across ${github.languages.repoCount} original public repositories.`
                  : `Main language of each of my ${github.languages.repoCount} original public repositories (forks excluded).`}
              </p>
              <div className={activity.langBar} aria-hidden="true">
                {github.languages.items.map((l, i) => (
                  <span key={l.name} data-tone={i % 6} style={{ "--share": l.share, "--i": i } as React.CSSProperties} />
                ))}
              </div>
              <ul className={activity.langList}>
                {github.languages.items.map((l, i) => (
                  <li key={l.name}>
                    <span className={activity.swatch} data-tone={i % 6} aria-hidden="true" />
                    <span className={activity.langName}>{l.name}</span>
                    <span className={activity.langValue}>
                      {github.languages!.basis === "primary" ? `${l.value} repo${l.value === 1 ? "" : "s"} · ` : ""}
                      {pct(l.share)}
                    </span>
                  </li>
                ))}
              </ul>
            </figure>
          )}
          {github?.recent && (
            <div className={activity.figure} data-reveal>
              <h3 className={activity.blockTitle}>Recent public activity</h3>
              <p className={activity.blockNote}>The latest events from GitHub’s public feed, which only keeps the last 90 days.</p>
              <ol className={activity.feed}>
                {github.recent.map((e) => (
                  <li key={e.id}>
                    <time dateTime={e.date} className={activity.feedDate}>
                      {formatDay(e.date)}
                    </time>
                    <span className={activity.feedText}>
                      {e.summary} in{" "}
                      <a href={e.repoUrl} target="_blank" rel="noopener noreferrer" className="ink-link">
                        {e.repo.split("/")[1]}
                        <span className="visually-hidden"> (opens in a new tab)</span>
                      </a>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
        {!cal && hasData && profile && (
          <p className={activity.calendarLink}>
            <a href={profile} target="_blank" rel="noopener noreferrer" className="ink-link">
              See my full contribution graph on GitHub<span className="visually-hidden"> (opens in a new tab)</span>{" "}
              <span aria-hidden="true">↗</span>
            </a>
          </p>
        )}
      </div>
    </section>
  );
}

function CodingSection({ model }: { model: ResumeModel }) {
  const c = model.coding;
  const profile = model.contacts.coding;
  if (!c) {
    if (!profile) return null;
    return (
      <section id="coding" className={styles.section} aria-labelledby="coding-title" data-section="coding">
        <div className={styles.inner}>
          <SectionHead index="03" title="Problem solving" kicker="DSA and competitive programming" id="coding-title" />
          <p>
            <a href={profile} target="_blank" rel="noopener noreferrer" className="ink-link">
              See my coding profile <span aria-hidden="true">↗</span>
            </a>
          </p>
        </div>
      </section>
    );
  }
  const d = c.difficulty;
  const dsa = d ? d.easy + d.medium + d.hard : 0;
  const topMax = Math.max(1, ...(c.topics ?? []).map((t) => t.solved));
  return (
    <section id="coding" className={`${styles.section} ${activity.coding}`} aria-labelledby="coding-title" data-section="coding">
      <div className={styles.inner}>
        <SectionHead index="03" title="Problem solving" kicker="DSA and competitive programming" id="coding-title" />
        <p className={activity.asOf}>
          <span className={activity.asOfBadge}>Manual snapshot</span> As of <time dateTime={c.asOf}>{formatDay(c.asOf)}</time>. {c.method}{" "}
          <a href={c.profile.href} target="_blank" rel="noopener noreferrer" className="ink-link">
            Open the current profile<span className="visually-hidden"> (opens in a new tab)</span> <span aria-hidden="true">↗</span>
          </a>
        </p>
        <div className={activity.codingGrid}>
          <div className={activity.solved} data-reveal>
            <p className="label">Problems solved</p>
            <p className={activity.solvedValue}>{c.solved}</p>
            <p className={activity.blockNote}>Across {c.platforms.join(", ")}</p>
          </div>
          {d && (
            <figure className={activity.figure} data-reveal="chart">
              <figcaption className={activity.blockTitle}>DSA problems by difficulty · {dsa}</figcaption>
              <ul className={activity.difficulty}>
                {(
                  [
                    ["Easy", d.easy],
                    ["Medium", d.medium],
                    ["Hard", d.hard],
                  ] as const
                ).map(([label, v], i) => (
                  <li key={label} data-level={label.toLowerCase()} style={{ "--v": v / dsa, "--i": i } as React.CSSProperties}>
                    <span className={activity.diffLabel}>{label}</span>
                    <span className={activity.diffTrack} aria-hidden="true">
                      <span className={activity.diffBar} />
                    </span>
                    <span className={activity.diffValue}>
                      {v} <span className={activity.muted}>· {pct(v / dsa)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </figure>
          )}
          <dl className={activity.codingStats} data-reveal>
            {c.activeDays !== undefined && <Stat value={c.activeDays} label="Active days" />}
            {c.maxStreak !== undefined && <Stat value={c.maxStreak} label="Max streak" note="days" />}
            {c.submissions !== undefined && <Stat value={c.submissions} label="Submissions" />}
            {c.contests && <Stat value={c.contests.attended} label="Contests" note={c.contests.platforms.join(", ")} />}
            {c.competitive?.map((p) => <Stat key={p.platform} value={p.solved} label={`${p.platform} problems`} note="Competitive programming" />)}
          </dl>
        </div>
        {c.topics && c.topics.length > 0 && (
          <figure className={`${activity.figure} ${activity.topicsFigure}`} data-reveal="chart">
            <figcaption className={activity.blockTitle}>Most practised topics</figcaption>
            <ol className={activity.topics}>
              {c.topics.map((t, i) => (
                <li key={t.name} style={{ "--v": t.solved / topMax, "--i": i } as React.CSSProperties}>
                  <span className={activity.topicName}>{t.name}</span>
                  <span className={activity.topicTrack} aria-hidden="true">
                    <span className={activity.topicBar} />
                  </span>
                  <span className={activity.topicValue}>{t.solved}</span>
                </li>
              ))}
            </ol>
            <p className={activity.blockNote}>A problem can count towards more than one topic.</p>
          </figure>
        )}
      </div>
    </section>
  );
}

function Experience({ model }: { model: ResumeModel }) {
  return (
    <section id="experience" className={styles.section} aria-labelledby="experience-title" data-section="experience">
      <div className={styles.inner}>
        <SectionHead index="04" title="Project experience" kicker={`${model.projects.length} projects · personal and team`} id="experience-title" />
        <p className={styles.sectionLede}>
          Personal projects and hackathon team projects, not employment. Team results are shown apart from my own part in them.
        </p>
        <ol className={exp.list}>
          {model.projects.map((p, i) => (
            <li key={p.slug} className={`tone-${p.tone}`} data-reveal style={{ "--i": i % 3 } as React.CSSProperties}>
              <Disclosure
                summary={
                  <span className={exp.row}>
                    <span className={`label ${exp.num}`}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={exp.main}>
                      <span className={exp.name}>{p.name}</span>
                      <span className={exp.meta}>
                        <span className={exp.category}>{p.category}</span>
                        <span className={exp.owner} data-ownership={p.ownership}>
                          {p.ownershipLabel}
                        </span>
                        {p.period && <span>{p.period}</span>}
                      </span>
                      <span className={exp.contribution}>{p.contribution}</span>
                      <span className={exp.highlight}>{p.highlight.text}</span>
                      {p.technologies.length > 0 && (
                        <span className={exp.techs}>
                          {p.technologies.slice(0, 6).map((t) => (
                            <span key={t}>{t}</span>
                          ))}
                          {p.technologies.length > 6 && <span>+{p.technologies.length - 6}</span>}
                        </span>
                      )}
                    </span>
                  </span>
                }
              >
                <div className={exp.detail}>
                  <div className={exp.detailMain}>
                    <div>
                      <p className="label">The problem</p>
                      <p>{p.problem}</p>
                    </div>
                    {(p.responsibilities.length > 0 || p.recognition) && (
                      <div>
                        <p className="label">{p.ownership === "team" ? "My part in the team" : "What I handled"}</p>
                        {p.responsibilities.length > 0 && (
                          <ul className={exp.resp}>
                            {p.responsibilities.map((r) => (
                              <li key={r}>{r}</li>
                            ))}
                          </ul>
                        )}
                        {p.recognition && <p className={exp.team}>Team result: {p.recognition}</p>}
                      </div>
                    )}
                    {p.decision && (
                      <div>
                        <p className="label">Technical decision</p>
                        <p>{p.decision.text}</p>
                        {p.decision.answer && (
                          <Link className={`ink-link ${exp.source}`} href={p.decision.answer.href}>
                            From the interview: {p.decision.answer.question} <span aria-hidden="true">↗</span>
                          </Link>
                        )}
                      </div>
                    )}
                    {p.limitation && (
                      <div>
                        <p className="label">Limitation</p>
                        <p>{p.limitation.text}</p>
                        {p.limitation.answer && (
                          <Link className={`ink-link ${exp.source}`} href={p.limitation.answer.href}>
                            From the interview: {p.limitation.answer.question} <span aria-hidden="true">↗</span>
                          </Link>
                        )}
                      </div>
                    )}
                    {p.highlight.note && <p className={exp.note}>{p.highlight.note}</p>}
                  </div>
                  <div className={exp.evidence}>
                    <p className="label">Evidence</p>
                    {p.screenshot && <ProductShot shot={p.screenshot} projectName={p.name} sizes="(max-width: 60rem) 92vw, 30rem" />}
                    {p.proof.length > 0 && <ProofLinks proof={p.proof} projectName={p.name} />}
                    <p className={exp.actions}>
                      <Link className="btn btn-primary" href={p.caseHref}>
                        View case study <span className="arrow arrow-right" aria-hidden="true">→</span>
                      </Link>
                      <Link className="btn" href={p.interviewHref}>
                        Interview this project <span className="arrow arrow-out" aria-hidden="true">↗</span>
                      </Link>
                    </p>
                  </div>
                </div>
              </Disclosure>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Skills({ model }: { model: ResumeModel }) {
  return (
    <section id="skills" className={`${styles.section} ${styles.deep}`} aria-labelledby="skills-title" data-section="skills">
      <div className={styles.inner}>
        <SectionHead index="05" title="Technical experience" kicker="Choose a technology" id="skills-title" />
        <p className={styles.sectionLede}>Grouped from the technologies my projects actually use. Pick one to see where and how.</p>
        <SkillExplorer categories={model.skills} resumeOnly={model.resumeOnlySkills} />
      </div>
    </section>
  );
}

function Achievements({ model }: { model: ResumeModel }) {
  return (
    // Not id="achievements": the site header marks its own Achievements link (on the homepage) for that id.
    <section id="results" className={styles.section} aria-labelledby="achievements-title" data-section="achievements">
      <div className={styles.inner}>
        <SectionHead index="06" title="Achievements" id="achievements-title" />
        <ol className={exp.timeline}>
          {model.achievements.map((a, i) => (
            <li key={a.id} className={a.project ? `tone-${a.project.tone}` : "tone-lime"} data-reveal style={{ "--i": i % 3 } as React.CSSProperties}>
              <span className={exp.stop} aria-hidden="true" />
              <Disclosure
                summary={
                  <span className={exp.achRow}>
                    <span className={`label ${exp.achYear}`}>{a.year ?? (a.source === "coding profile" ? "Ongoing" : "")}</span>
                    <span className={exp.achTitle}>{a.title}</span>
                    <span className={exp.achResult}>{a.result}</span>
                  </span>
                }
              >
                <div className={exp.achDetail}>
                  {a.project && (
                    <div>
                      <p className="label">Problem statement</p>
                      <p>{a.project.problem}</p>
                    </div>
                  )}
                  <div>
                    <p className="label">{a.project ? "My contribution" : "What it was"}</p>
                    <p>{a.project?.contribution ?? a.detail}</p>
                  </div>
                  {a.source === "résumé" && <p className={exp.note}>From my résumé.</p>}
                  <p className={exp.achLinks}>
                    {a.project && (
                      <Link className="ink-link" href={a.project.caseHref}>
                        {a.project.name} case study <span aria-hidden="true">→</span>
                      </Link>
                    )}
                    {a.evidence.map((e) => (
                      <a key={e.href} className="ink-link" href={e.href} target="_blank" rel="noopener noreferrer">
                        {e.label}
                        <span className="visually-hidden"> (opens in a new tab)</span> <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                    {a.certificate && (
                      <a className="ink-link" href={a.certificate.href} target="_blank" rel="noopener noreferrer">
                        {a.certificate.label} <span aria-hidden="true">↗</span>
                      </a>
                    )}
                    {a.resultLink && (
                      <a className="ink-link" href={a.resultLink.href} target="_blank" rel="noopener noreferrer">
                        {a.resultLink.label} <span aria-hidden="true">↗</span>
                      </a>
                    )}
                    {a.source === "coding profile" && (
                      <a className="ink-link" href="#coding">
                        See the problem-solving numbers <span aria-hidden="true">↑</span>
                      </a>
                    )}
                    {a.link && (
                      <a className="ink-link" href={a.link.href} target="_blank" rel="noopener noreferrer">
                        {a.link.label}
                        <span className="visually-hidden"> (opens in a new tab)</span> <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </p>
                </div>
              </Disclosure>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Principles({ model }: { model: ResumeModel }) {
  return (
    <section id="principles" className={`on-dark ${styles.dark}`} aria-labelledby="principles-title" data-section="principles">
      <div className={styles.inner}>
        <SectionHead index="07" title="How I think" kicker="Shown by decisions in the projects" id="principles-title" />
        <ol className={styles.principles}>
          {model.principles.map((p, i) => (
            <li key={p.title} className={`tone-${p.project.tone}`} data-reveal style={{ "--i": i % 3 } as React.CSSProperties}>
              <span className={`label ${styles.pNum}`}>{String(i + 1).padStart(2, "0")}</span>
              <h3 className={styles.pTitle}>{p.title}</h3>
              <p className={styles.pText}>{p.decision}</p>
              <Link className={styles.pLink} href={p.href}>
                <span className={styles.pDot} aria-hidden="true" />
                <span>
                  {p.project.name}: {p.question}
                </span>
                <span className="arrow arrow-out" aria-hidden="true">
                  ↗
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Questions({ model }: { model: ResumeModel }) {
  return (
    <section id="questions" className={styles.questions} aria-labelledby="questions-title" data-section="questions">
      <div className={styles.inner}>
        <h2 id="questions-title" className={styles.qTitle} data-reveal="mask">
          <span>Still have questions?</span>
        </h2>
        <p className={styles.qLede}>
          Ask The Open Interview. Each answer is one I’ve written and reviewed, with the evidence beside it.
        </p>
        <ul className={styles.qList}>
          {model.questions.map((q, i) => (
            <li key={q.href} data-reveal style={{ "--i": i % 3 } as React.CSSProperties}>
              <Link href={q.href} className={styles.qLink}>
                <span className={`label ${styles.qSubject}`}>{q.subject}</span>
                <span className={styles.qText}>{q.label}</span>
                <span className="arrow arrow-out" aria-hidden="true">
                  ↗
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className={styles.qMore}>
          <Link className="btn" href="/interview">
            Ask your own question <span className="arrow arrow-right" aria-hidden="true">→</span>
          </Link>
          {model.contacts.email && (
            <a className="ink-link" href={`mailto:${model.contacts.email}`}>
              Or email me directly
            </a>
          )}
        </p>
      </div>
    </section>
  );
}

const Divider = () => <hr className={styles.divider} data-reveal="line" aria-hidden="true" />;

export function InteractiveResume({ model, github }: Props) {
  return (
    <>
      <Intro model={model} />
      <Education model={model} />
      <GitHubSection github={github} />
      <CodingSection model={model} />
      <Divider />
      <Experience model={model} />
      <Skills model={model} />
      <Achievements model={model} />
      <Principles model={model} />
      <Questions model={model} />
    </>
  );
}
