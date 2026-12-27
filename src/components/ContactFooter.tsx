import { Fragment } from "react";
import { safeHref } from "@/content/links";
import type { Profile } from "@/content/types";
import { BackToTop } from "./contact/BackToTop";
import { CopyEmail } from "./contact/CopyEmail";
import { MaskHeading } from "./motion/MaskHeading";
import styles from "./ContactFooter.module.css";

type Props = { profile: Profile; email?: string };

/** Offer line-break points after "." and "@" so a long address wraps cleanly on phones. */
function breakableEmail(email: string) {
  return email.split(/(?<=[.@])/).map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {part}
    </Fragment>
  ));
}

export function ContactFooter({ profile, email }: Props) {
  const links = [
    { label: "GitHub", href: safeHref(profile.links.github) },
    { label: "Coding profile", href: safeHref(profile.links.codingProfile) },
    { label: "LinkedIn", href: safeHref(profile.links.linkedin) },
  ].filter((l): l is { label: string; href: string } => Boolean(l.href));
  const words = profile.contact.heading.split(" ");
  const half = Math.ceil(words.length / 2);

  return (
    <footer id="contact" className={`on-dark ${styles.footer}`} aria-labelledby="contact-title">
      <div className={styles.inner}>
        <p className={`label ${styles.kicker}`} data-reveal>
          (06) Contact
        </p>
        <MaskHeading
          id="contact-title"
          className={styles.heading}
          lines={[words.slice(0, half).join(" "), words.slice(half).join(" ")]}
          start={1}
        />

        <ul className={styles.offers}>
          {profile.contact.offers.map((offer, i) => (
            <li key={offer.title} className={styles.offer} data-reveal style={{ "--i": i } as React.CSSProperties}>
              <span className={`label ${styles.offerNum}`}>{String(i + 1).padStart(2, "0")}</span>
              <h3 className={styles.offerTitle}>{offer.title}</h3>
              <p>{offer.detail}</p>
            </li>
          ))}
        </ul>

        {email && (
          <div className={styles.emailBlock} data-reveal>
            <p className={`label ${styles.emailLabel}`}>Write to me</p>
            <a className={styles.email} href={`mailto:${email}`}>
              {breakableEmail(email)}
            </a>
            <CopyEmail email={email} />
          </div>
        )}

        <div className={styles.bottom}>
          {links.length > 0 && (
            <ul className={styles.links}>
              {links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className={styles.link}>
                    {l.label}
                    <span className="visually-hidden"> (opens in a new tab)</span>
                    <span className="arrow arrow-out" aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          <BackToTop />
        </div>
        <p className={`label ${styles.meta}`}>{profile.name} · The Open Interview</p>
      </div>
    </footer>
  );
}
