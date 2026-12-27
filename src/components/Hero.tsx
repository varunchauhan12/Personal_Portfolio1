import type { Profile } from "@/content/types";
import { InterviewLink } from "./InterviewLink";
import { HeroEntrance } from "./motion/HeroEntrance";
import styles from "./Hero.module.css";

type Props = { profile: Profile };

export function Hero({ profile }: Props) {
  const words = profile.name.trim().split(/\s+/);
  const last = words.length > 1 ? words.pop() : undefined;
  // The last word is indented by about one character, so count that space too.
  const longest = Math.max(4, ...words.map((w) => w.length), last ? last.length + 1 : 0);

  return (
    <HeroEntrance className={`graph-paper ${styles.hero}`} labelledBy="hero-name">
      <div className={styles.inner}>
        <div className={styles.nameBox}>
          <h1
            id="hero-name"
            className={styles.name}
            style={{ "--chars": longest } as React.CSSProperties}
          >
            <span className={styles.mask}>
              <span className={`${styles.line} ${styles.line1}`}>{words.join(" ")}</span>
            </span>
            {last && (
              <span className={`${styles.mask} ${styles.offset}`}>
                {" "}
                <span className={`${styles.line} ${styles.line2}`}>
                  <span className={styles.highlight}>{last}</span>
                </span>
              </span>
            )}
          </h1>
        </div>

        <div className={styles.copy}>
          <p className={`label ${styles.role} ${styles.seq}`} style={{ "--seq": 0 } as React.CSSProperties}>
            {profile.role} · {profile.location}
          </p>
          <p className={`${styles.headline} ${styles.seq}`} style={{ "--seq": 1 } as React.CSSProperties}>
            {profile.headline}
          </p>
          <p className={`${styles.intro} ${styles.seq}`} style={{ "--seq": 2 } as React.CSSProperties}>
            {profile.intro}
          </p>
          <p className={`${styles.availability} ${styles.late}`} style={{ "--seq": 0 } as React.CSSProperties}>
            <span className={styles.dot} aria-hidden="true" />
            {profile.availability}
          </p>
          <div className={`${styles.actions} ${styles.late}`} style={{ "--seq": 1 } as React.CSSProperties}>
            <a className="btn btn-primary" href="#work">
              View my work <span className="arrow arrow-down" aria-hidden="true">↓</span>
            </a>
            <InterviewLink className="btn">
              Interview my work <span className="arrow arrow-diag" aria-hidden="true">↘</span>
            </InterviewLink>
          </div>
        </div>
      </div>

      <div className={styles.foot}>
        <a className={styles.scroll} href="#about">
          <span className="label">Scroll</span>
          <span className={styles.scrollLine} aria-hidden="true" />
          <span className={`arrow arrow-down ${styles.scrollArrow}`} aria-hidden="true">↓</span>
          <span className="visually-hidden"> to About</span>
        </a>
      </div>
      {/* The header turns compact once this scrolls past it. */}
      <span data-header-sentinel aria-hidden="true" className={styles.sentinel} />
    </HeroEntrance>
  );
}
