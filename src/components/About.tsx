import { safeHref } from "@/content/links";
import type { Profile } from "@/content/types";
import { MaskHeading, withMarkers } from "./motion/MaskHeading";
import styles from "./About.module.css";

type Props = { profile: Profile; resumeHref?: string };

export function About({ profile, resumeHref }: Props) {
  const links = [
    { label: "GitHub", href: safeHref(profile.links.github) },
    { label: "Coding profile", href: safeHref(profile.links.codingProfile) },
    { label: "LinkedIn", href: safeHref(profile.links.linkedin) },
    { label: "Résumé", href: resumeHref },
  ].filter((l): l is { label: string; href: string } => Boolean(l.href));
  const [lead, ...rest] = profile.about.paragraphs;

  return (
    <section id="about" className={`graph-paper ${styles.about}`} aria-labelledby="about-title">
      <div className={styles.inner}>
        <div className={styles.side}>
          <p className={`label ${styles.kicker}`} data-reveal>
            (01) About
          </p>
          <MaskHeading
            id="about-title"
            className={styles.heading}
            lines={["Behind", "the work."]}
            start={1}
          />
        </div>

        <div className={styles.body}>
          <p className={styles.lead} data-reveal style={{ "--i": 2 } as React.CSSProperties}>
            {withMarkers(lead)}
          </p>
          {rest.map((p, i) => (
            <p key={i} className={styles.paragraph} data-reveal style={{ "--i": 3 + i } as React.CSSProperties}>
              {withMarkers(p)}
            </p>
          ))}

          <dl className={styles.facts}>
            {profile.about.facts.map((fact, i) => (
              <div key={fact.label} className={styles.fact} data-reveal style={{ "--i": i } as React.CSSProperties}>
                <dt className="label">{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>

          {links.length > 0 && (
            <ul className={styles.links} data-reveal>
              {links.map((l) => (
                <li key={l.label}>
                  <a className={styles.link} href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label}
                    <span className="visually-hidden"> (opens in a new tab)</span>
                    <span className="arrow arrow-out" aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
