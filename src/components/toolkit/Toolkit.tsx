"use client";

import Link from "next/link";
import { useState } from "react";
import type { ToolkitCategory } from "@/content/toolkit";
import { InterviewLink } from "../InterviewLink";
import styles from "./Toolkit.module.css";

type Choice = { name: string; open: boolean };

/**
 * Category rows of outlined technology labels. Choosing a label shows which
 * projects use it, with a link to the case study and, where one exists, the
 * interview answer that mentions it.
 */
export function Toolkit({ categories }: { categories: ToolkitCategory[] }) {
  // The last choice stays rendered while its detail collapses.
  const [choice, setChoice] = useState<Record<string, Choice>>({});

  return (
    <ol className={styles.rows}>
      {categories.map((category, index) => {
        const c = choice[category.id];
        const tech = c ? category.technologies.find((t) => t.name === c.name) : undefined;
        const open = Boolean(c?.open && tech);
        const detailId = `toolkit-${category.id}-detail`;
        const projectCount = new Set(category.technologies.flatMap((t) => t.uses.map((u) => u.slug))).size;
        return (
          <li key={category.id} className={styles.row} data-reveal>
            <span className={styles.rule} data-reveal="line" aria-hidden="true" />
            <div className={styles.side}>
              <span className={`label ${styles.num}`}>{String(index + 1).padStart(2, "0")}</span>
              <h3 className={styles.title}>{category.title}</h3>
            </div>
            <div className={styles.body}>
              <p className={styles.blurb}>{category.blurb}</p>
              <p className={`label ${styles.count}`}>
                {category.technologies.length} technologies · {projectCount}{" "}
                {projectCount === 1 ? "project" : "projects"}
              </p>
              <ul className={styles.chips} aria-label={`${category.title} technologies`}>
                {category.technologies.map((t, i) => {
                  const active = open && t.name === c?.name;
                  return (
                    <li key={t.name} data-reveal style={{ "--i": i } as React.CSSProperties}>
                      <button
                        type="button"
                        className={styles.chip}
                        aria-expanded={active}
                        aria-controls={detailId}
                        onClick={() =>
                          setChoice((s) => ({ ...s, [category.id]: { name: t.name, open: !active } }))
                        }
                      >
                        {t.name}
                        <span className={styles.chipCount}>
                          <span className="visually-hidden">, used in </span>
                          {t.uses.length}
                          <span className="visually-hidden"> {t.uses.length === 1 ? "project" : "projects"}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div id={detailId} className={styles.detail} data-open={open || undefined} inert={!open}>
                <div className={styles.detailClip}>
                  {tech && (
                    <div key={tech.name} className={styles.detailBody}>
                      <p className={`label ${styles.detailLabel}`}>{tech.name} is used in</p>
                      <ul className={styles.uses}>
                        {tech.uses.map((use) => (
                          <li key={use.slug} className={`tone-${use.tone} ${styles.use}`}>
                            <span className={styles.swatch} aria-hidden="true" />
                            <span className={styles.useName}>{use.name}</span>
                            <span className={styles.useLinks}>
                              <Link href={`/work/${use.slug}`} className={styles.useLink}>
                                Case study <span className="arrow arrow-right" aria-hidden="true">→</span>
                                <span className="visually-hidden">: {use.name}</span>
                              </Link>
                              {use.question && (
                                <InterviewLink
                                  project={use.slug}
                                  question={use.question.id}
                                  className={styles.useLink}
                                >
                                  Ask: “{use.question.text}”
                                </InterviewLink>
                              )}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
