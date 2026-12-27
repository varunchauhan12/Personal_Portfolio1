"use client";

import Link from "next/link";
import { useState } from "react";
import type { SkillCategoryView } from "@/content/resume-view";
import styles from "./Skills.module.css";

type Props = {
  categories: SkillCategoryView[];
  resumeOnly: { name: string; group: string; note?: string }[];
};

/**
 * Technologies grouped by category. Choosing one shows what it was used for
 * in each project, with links to the case study and a matching interview
 * answer. No ratings: the projects are the evidence.
 */
export function SkillExplorer({ categories, resumeOnly }: Props) {
  const first = categories[0]?.technologies[0]?.name ?? "";
  const [selected, setSelected] = useState(first);
  const tech = categories.flatMap((c) => c.technologies).find((t) => t.name === selected);
  const category = categories.find((c) => c.technologies.some((t) => t.name === selected));

  return (
    <div className={styles.explorer}>
      <div className={styles.groups}>
        {categories.map((c) => (
          <div key={c.id} className={styles.group}>
            <h3 className={`label ${styles.groupTitle}`} id={`skills-${c.id}`}>
              {c.title}
            </h3>
            <ul className={styles.techs} aria-labelledby={`skills-${c.id}`}>
              {c.technologies.map((t) => (
                <li key={t.name}>
                  <button
                    type="button"
                    className={styles.tech}
                    aria-pressed={selected === t.name}
                    aria-controls="skill-detail"
                    onClick={() => setSelected(t.name)}
                  >
                    {t.name}
                    <span className={styles.techCount} aria-hidden="true">
                      {t.uses.length}
                    </span>
                    <span className="visually-hidden">, used in {t.uses.length} project{t.uses.length === 1 ? "" : "s"}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <section id="skill-detail" className={styles.detail} aria-labelledby="skill-detail-title">
        {tech && (
          <div key={tech.name} className={styles.detailInner}>
            <p className="label">{category?.title}</p>
            <h3 id="skill-detail-title" className={styles.detailTitle}>
              {tech.name}
            </h3>
            <p className={styles.detailMeta}>
              Used in {tech.uses.length} project{tech.uses.length === 1 ? "" : "s"}
            </p>
            <ul className={styles.uses}>
              {tech.uses.map((u, i) => (
                <li key={u.slug} className={`tone-${u.tone} ${styles.use}`} style={{ "--i": i } as React.CSSProperties}>
                  <p className={styles.useProject}>
                    <span className={styles.dot} aria-hidden="true" />
                    {u.name}
                  </p>
                  <p className={styles.useFor}>{u.usedFor}</p>
                  {u.decision && (
                    <p className={styles.useDecision}>
                      <span className="label">Decision</span> {u.decision}
                    </p>
                  )}
                  <p className={styles.useLinks}>
                    <Link href={u.caseHref} className="ink-link">
                      Case study<span className="visually-hidden">: {u.name}</span> <span aria-hidden="true">→</span>
                    </Link>
                    {u.question && (
                      <Link href={u.question.href} className="ink-link">
                        Ask: {u.question.text} <span aria-hidden="true">↗</span>
                      </Link>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {resumeOnly.length > 0 && (
        <div className={styles.extra}>
          <h3 className="label">Also on my résumé</h3>
          <p className={styles.extraNote}>Listed on my résumé but not shown in a portfolio project yet, so there’s nothing here to link to.</p>
          <ul className={styles.extraList}>
            {resumeOnly.map((s) => (
              <li key={s.name}>
                <span className={styles.extraName}>{s.name}</span>
                {s.note && <span className={styles.extraWhy}>{s.note}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
