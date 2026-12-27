import Link from "next/link";
import { HeaderShell } from "./header/HeaderShell";
import { InterviewLink } from "./InterviewLink";
import styles from "./SiteHeader.module.css";

type Props = {
  name: string;
  /** "" on the homepage (plain #anchors); "/" on case studies (links back home). */
  base: "" | "/";
  hasInterview: boolean;
  resumeHref?: string;
  hasContact: boolean;
};

const SECTIONS = [
  { label: "Work", id: "work" },
  { label: "About", id: "about" },
] as const;

export function SiteHeader({ name, base, hasInterview, resumeHref, hasContact }: Props) {
  const href = (id: string) => `${base}#${id}`;
  return (
    <HeaderShell
      brand={
        <Link className={styles.brand} href="/">
          {name}
        </Link>
      }
      nav={
        <ul className={styles.list}>
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <Link className={styles.link} href={href(s.id)} data-nav={s.id}>
                {s.label}
              </Link>
            </li>
          ))}
          {hasInterview && (
            <li>
              <InterviewLink className={styles.link} navId="the-open-interview">
                Interview
              </InterviewLink>
            </li>
          )}
          <li>
            <Link className={styles.link} href={href("achievements")} data-nav="achievements">
              Achievements
            </Link>
          </li>
          {resumeHref && (
            <li>
              <a className={styles.link} href={resumeHref} target="_blank" rel="noopener noreferrer">
                Résumé<span className="visually-hidden"> (PDF, opens in a new tab)</span>
              </a>
            </li>
          )}
        </ul>
      }
      cta={
        hasContact ? (
          <a className={styles.cta} href="#contact">
            <span className={styles.ctaLong}>Get in touch</span>
            <span className={styles.ctaShort}>Contact</span>
            <span className="arrow arrow-out" aria-hidden="true">↗</span>
          </a>
        ) : null
      }
    />
  );
}
