import { toolkit } from "@/content/toolkit";
import { MaskHeading } from "./motion/MaskHeading";
import { Toolkit } from "./toolkit/Toolkit";
import styles from "./TechToolkit.module.css";

export function TechToolkit() {
  return (
    <section id="toolkit" className={styles.section} aria-labelledby="toolkit-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <p className={`label ${styles.kicker}`} data-reveal>
            (04) Toolkit
          </p>
          <MaskHeading id="toolkit-title" className={styles.heading} lines={["What I", "work with."]} start={1} />
          <p className={styles.intro} data-reveal style={{ "--i": 3 } as React.CSSProperties}>
            Only what appears in the projects above. Choose a technology to see where it was used.
          </p>
        </div>
        <Toolkit categories={toolkit} />
      </div>
    </section>
  );
}
