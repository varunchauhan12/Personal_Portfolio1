import { About } from "@/components/About";
import { Achievements } from "@/components/Achievements";
import { ContactFooter } from "@/components/ContactFooter";
import { Hero } from "@/components/Hero";
import { InterviewScope } from "@/components/InterviewScope";
import { OpenInterview } from "@/components/OpenInterview";
import { SelectedWork } from "@/components/SelectedWork";
import { SiteHeader } from "@/components/SiteHeader";
import { TechToolkit } from "@/components/TechToolkit";
import { achievements } from "@/content/achievements";
import { safeHref, validEmail } from "@/content/links";
import { profile } from "@/content/profile";
import { getProject, projects, workOrder } from "@/content/projects";
import { existingPublicHref } from "@/content/public-files";
import type { Project } from "@/content/types";
import styles from "./page.module.css";

const ordered = workOrder.map(getProject).filter((p): p is Project => Boolean(p));

export default function Home() {
  const email = validEmail(profile.contact.email);
  const resumeHref = existingPublicHref(profile.resumeUrl);

  return (
    <InterviewScope scopeKey="home" slugs={workOrder}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader
        name={profile.name}
        base=""
        hasInterview
        resumeHref={resumeHref}
        hasContact={Boolean(email)}
      />
      <main id="main">
        <Hero profile={profile} />
        <About profile={profile} resumeHref={resumeHref} />
        <SelectedWork projects={ordered} githubUrl={safeHref(profile.links.github)} />
        <OpenInterview sectionClassName={styles.section} headingClassName={styles.heading} />
        <TechToolkit />
        <Achievements achievements={achievements} projects={projects} />
      </main>
      <ContactFooter profile={profile} email={email} />
    </InterviewScope>
  );
}
