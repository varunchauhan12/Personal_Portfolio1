import type { Metadata } from "next";
import { ContactFooter } from "@/components/ContactFooter";
import { InteractiveResume } from "@/components/resume/InteractiveResume";
import { RecruiterResume } from "@/components/resume/RecruiterResume";
import { RESUME_VIEW_BOOT, ResumeShell, type SectionLink } from "@/components/resume/ResumeShell";
import { SiteHeader } from "@/components/SiteHeader";
import { validEmail } from "@/content/links";
import { profile } from "@/content/profile";
import { ogImages } from "@/content/site";
import { existingPublicHref } from "@/content/public-files";
import { buildResume } from "@/content/resume-view";
import { getGitHubActivity } from "@/lib/github";
import styles from "./page.module.css";

/** Regenerate at most once an hour, so GitHub is asked at most hourly, never per visitor. */
export const revalidate = 3600;

export const metadata: Metadata = {
  alternates: { canonical: "/resume" },
  title: `Résumé · ${profile.name}`,
  description: `${profile.name}: ${profile.role}, Mathematics and Computing at Delhi Technological University. Projects, engineering activity, skills and achievements.`,
  openGraph: {
    title: `Résumé · ${profile.name}`,
    description: `${profile.role}. Projects, engineering activity, skills and achievements.`,
    url: "/resume",
    ...ogImages,
  },
};

export default async function ResumePage() {
  const email = validEmail(profile.contact.email);
  // The interactive page works without the PDF; the download only appears when the file exists.
  const pdf = existingPublicHref(profile.resumeUrl);
  const model = buildResume(pdf);
  const github = await getGitHubActivity(profile.links.github).catch(() => null);

  const sections: SectionLink[] = [
    { id: "education", label: "Education" },
    { id: "activity", label: "Activity" },
    ...(model.coding || model.contacts.coding ? [{ id: "coding", label: "Problem solving" }] : []),
    { id: "experience", label: "Projects" },
    { id: "skills", label: "Skills" },
    { id: "results", label: "Achievements" },
    { id: "principles", label: "How I think" },
    { id: "questions", label: "Questions" },
  ];

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: RESUME_VIEW_BOOT }} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader name={profile.name} base="/" current="resume" hasContact={Boolean(email)} />
      <main id="main" className={styles.main}>
        <div id="resume" data-resume-root>
          <ResumeShell
            sections={sections}
            interactive={<InteractiveResume model={model} github={github} />}
            recruiter={<RecruiterResume model={model} github={github} />}
          />
        </div>
      </main>
      <div data-print="hide">
        <ContactFooter profile={profile} email={email} />
      </div>
    </>
  );
}
