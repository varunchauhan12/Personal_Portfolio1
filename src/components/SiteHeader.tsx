import Link from "next/link";
import { HeaderShell } from "./header/HeaderShell";
import styles from "./SiteHeader.module.css";

type Props = {
  name: string;
  /** "" on the homepage (plain #anchors); "/" on case studies (links back home). */
  base: "" | "/";
  /** The page this header is on, marked as the current page in the nav. */
  current?: "interview" | "resume";
  hasContact: boolean;
};

const SECTIONS = [
  { label: "Work", id: "work" },
  { label: "About", id: "about" },
] as const;

export function SiteHeader({ name, base, current, hasContact }: Props) {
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
          <li>
            {/* Always the full interview page: one short, shareable URL. Its marker shows there (id="interview"). */}
            <Link className={styles.link} href="/interview" data-nav="interview" aria-current={current === "interview" ? "page" : undefined}>
              Interview
            </Link>
          </li>
          <li>
            <Link className={styles.link} href={href("achievements")} data-nav="achievements">
              Achievements
            </Link>
          </li>
          <li>
            {/* The résumé page; its marker shows while it's open (the page has id="resume"). */}
            <Link className={styles.link} href="/resume" data-nav="resume" aria-current={current === "resume" ? "page" : undefined}>
              Résumé
            </Link>
          </li>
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
