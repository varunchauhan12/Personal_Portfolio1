import type { Metadata } from "next";
import { Conversation } from "@/components/conversation/Conversation";
import { ContactFooter } from "@/components/ContactFooter";
import { InterviewScope } from "@/components/InterviewScope";
import { SiteHeader } from "@/components/SiteHeader";
import { validEmail } from "@/content/links";
import { interviewSubjects } from "@/content/portfolio-subject";
import { profile } from "@/content/profile";
import { existingPublicHref } from "@/content/public-files";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: `The Open Interview · ${profile.name}`,
  description: "Ask about Varun’s projects, role, skills and availability. Answers are matched from his reviewed portfolio, with the evidence beside each one.",
  openGraph: {
    title: `The Open Interview · ${profile.name}`,
    description: "Ask about Varun’s work and see the evidence beside each answer.",
  },
};

const SCOPE = interviewSubjects.map((s) => s.slug);

export default function InterviewPage() {
  const email = validEmail(profile.contact.email);
  const resumeHref = existingPublicHref(profile.resumeUrl);
  return (
    <InterviewScope scopeKey="full" slugs={SCOPE}>
      <a className="skip-link" href="#interview-input">
        Skip to the question box
      </a>
      <SiteHeader name={profile.name} base="/" hasInterview={false} resumeHref={resumeHref} hasContact={Boolean(email)} />
      <main id="main" className={styles.main}>
        <Conversation email={email} />
      </main>
      <ContactFooter profile={profile} email={email} />
    </InterviewScope>
  );
}
