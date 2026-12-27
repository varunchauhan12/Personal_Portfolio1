import { achievements } from "./achievements";
import { safeHref, validEmail } from "./links";
import { interviewSubjects } from "./portfolio-subject";
import { profile } from "./profile";
import { getProject, workOrder } from "./projects";
import { publicProof, type PublicProof } from "./proof";
import { interviewHref, resume, type AnswerRef, type CodingSnapshot, type Education } from "./resume";
import { toolkit } from "./toolkit";
import type { Project, ProjectTone, Screenshot } from "./types";

/**
 * One serializable model of the résumé, assembled from the shared content.
 * The interactive and recruiter views both render this, so they can't drift.
 * Broken references (a removed question id, an unknown project) fail the build.
 */

export type Sourced = { text: string; answer?: AnswerRef & { href: string; question: string } };

export type ResumeProjectView = {
  slug: string;
  name: string;
  tone: ProjectTone;
  category: string;
  summary: string;
  problem: string;
  ownership: Project["ownership"];
  /** "Built on my own" or "Team project". */
  ownershipLabel: string;
  contribution?: string;
  responsibilities: string[];
  recognition?: string;
  technologies: string[];
  highlight: { text: string; note?: string };
  decision?: Sourced;
  limitation?: Sourced;
  proof: PublicProof[];
  screenshot?: Screenshot;
  period?: string;
  caseHref: string;
  interviewHref: string;
};

export type SkillUse = {
  slug: string;
  name: string;
  tone: ProjectTone;
  usedFor: string;
  caseHref: string;
  question?: { text: string; answer: string; href: string };
  decision?: string;
};

export type SkillView = { name: string; uses: SkillUse[] };
export type SkillCategoryView = { id: string; title: string; blurb: string; technologies: SkillView[] };

export type AchievementView = {
  id: string;
  title: string;
  result: string;
  detail: string;
  year?: string;
  source: "portfolio" | "résumé" | "coding profile";
  project?: { slug: string; name: string; tone: ProjectTone; problem: string; contribution?: string; caseHref: string; interviewHref?: string };
  evidence: PublicProof[];
  certificate?: { label: string; href: string };
  resultLink?: { label: string; href: string };
  link?: { label: string; href: string };
};

export type ResumeModel = {
  name: string;
  role: string;
  focus: string;
  location: string;
  /** What I'm exploring now. */
  currently: string;
  summary: string;
  contacts: { email?: string; github?: string; linkedin?: string; coding?: string; pdf?: string };
  education: Education[];
  projects: ResumeProjectView[];
  skills: SkillCategoryView[];
  /** Skills on the résumé that no portfolio project shows yet. */
  resumeOnlySkills: { name: string; group: string; note?: string }[];
  achievements: AchievementView[];
  coding?: CodingSnapshot;
  principles: { title: string; decision: string; project: { slug: string; name: string; tone: ProjectTone }; href: string; question: string }[];
  questions: { label: string; href: string; subject: string; tone: ProjectTone }[];
};

function answerOf(ref: AnswerRef) {
  const subject = interviewSubjects.find((s) => s.slug === ref.project);
  const q = subject?.interview.questions.find((x) => x.id === ref.question);
  if (!subject || !q) throw new Error(`Résumé refers to a missing interview answer: ${ref.project}/${ref.question}`);
  return { subject, q };
}

function sourced(ref: AnswerRef): Sourced {
  const { q } = answerOf(ref);
  // Answers open with "Yes." or "No." for their question; the question is linked beside the text instead.
  return { text: q.answer.replace(/^(Yes|No)\.\s+/, ""), answer: { ...ref, href: interviewHref(ref), question: q.question } };
}

const projectInterviewHref = (p: Project) =>
  `/interview?project=${p.slug}#interview/${p.slug}/${p.interview.openers[0]}`;

function highlightOf(p: Project, h: (typeof resume.projects)[number]["highlight"]): ResumeProjectView["highlight"] {
  if (h.from === "result" && p.visual.result) {
    return { text: p.visual.result.figures.map((f) => `${f.value} ${f.label}`).join(" · "), note: p.visual.result.label };
  }
  if (h.from === "recognition" && p.recognition) return { text: `Team result: ${p.recognition}` };
  if (h.from === "answer") return { text: answerOf({ project: p.slug, question: h.question }).q.answer };
  return { text: p.summary };
}

function slotOf(p: Project, slot: { from: "project" } | { from: "answer"; question: string } | undefined, kind: "decision" | "limitation") {
  if (!slot) return undefined;
  if (slot.from === "answer") return sourced({ project: p.slug, question: slot.question });
  if (!p.decision || p.decision.kind !== kind) throw new Error(`${p.slug} has no project ${kind} to show on the résumé`);
  return { text: p.decision.text };
}

function projectsView(): ResumeProjectView[] {
  const order = new Map<string, number>(workOrder.map((slug, i) => [slug, i]));
  return [...resume.projects]
    .sort((a, b) => (order.get(a.slug) ?? 99) - (order.get(b.slug) ?? 99))
    .map((r) => {
      const p = getProject(r.slug);
      if (!p) throw new Error(`Résumé lists an unknown project: ${r.slug}`);
      return {
        slug: p.slug,
        name: p.name,
        tone: p.tone,
        category: p.category,
        summary: p.summary,
        problem: p.problem,
        ownership: p.ownership,
        ownershipLabel: p.ownership === "solo" ? "Built on my own" : p.ownership === "team" ? "Team project" : "Project",
        contribution: p.contribution,
        responsibilities: p.responsibilities ?? [],
        recognition: p.recognition,
        technologies: p.technologies,
        highlight: highlightOf(p, r.highlight),
        decision: slotOf(p, r.decision, "decision"),
        limitation: slotOf(p, r.limitation, "limitation"),
        proof: publicProof(p.links),
        screenshot: p.screenshot,
        period: r.period,
        caseHref: `/work/${p.slug}`,
        interviewHref: projectInterviewHref(p),
      };
    });
}

const mentions = (text: string, tech: string) => text.toLowerCase().includes(tech.toLowerCase());

function skillsView(): SkillCategoryView[] {
  return toolkit.map((c) => ({
    id: c.id,
    title: c.title,
    blurb: c.blurb,
    technologies: c.technologies.map((t) => ({
      name: t.name,
      uses: t.uses.map((u) => {
        const p = getProject(u.slug)!;
        const step = p.workflow.find((w) => mentions(`${w.title} ${w.detail}`, t.name));
        const q = u.question ? p.interview.questions.find((x) => x.id === u.question!.id) : undefined;
        return {
          slug: p.slug,
          name: p.name,
          tone: p.tone,
          usedFor: step ? `${step.title}: ${step.detail}` : p.summary,
          caseHref: `/work/${p.slug}`,
          question: q && { text: q.question, answer: q.answer, href: interviewHref({ project: p.slug, question: q.id }) },
          decision: p.decision && mentions(p.decision.text, t.name) ? p.decision.text : undefined,
        };
      }),
    })),
  }));
}

/** Résumé spellings that mean the same technology as a portfolio entry. */
const SAME: Record<string, string> = { "Express.js": "Express" };

function resumeOnlySkills() {
  const shown = new Set(toolkit.flatMap((c) => c.technologies.map((t) => t.name.toLowerCase())));
  return resume.resumeSkills.flatMap((g) =>
    g.skills
      .filter((s) => !shown.has((SAME[s] ?? s).toLowerCase()))
      .map((name) => ({ name, group: g.title, note: resume.skillNotes[name] })),
  );
}

function achievementsView(): AchievementView[] {
  const projectOf = (slug?: string) => {
    const p = slug ? getProject(slug) : undefined;
    if (slug && !p) throw new Error(`Achievement refers to an unknown project: ${slug}`);
    return p;
  };
  const awards: AchievementView[] = [...achievements.filter((a) => a.kind === "award"), ...resume.extraAchievements].map((a, i) => {
    const p = projectOf(a.project);
    return {
      id: `achievement-${i + 1}`,
      title: a.title,
      result: a.result,
      detail: a.detail,
      year: a.year ?? a.title.match(/\b(20\d\d)\b/)?.[1],
      source: "source" in a ? (a.source as "résumé") : "portfolio",
      project: p && {
        slug: p.slug,
        name: p.name,
        tone: p.tone,
        problem: p.problem,
        contribution: p.contribution,
        caseHref: `/work/${p.slug}`,
        interviewHref: projectInterviewHref(p),
      },
      // A live app or a demo is the clearest evidence of what the team shipped.
      evidence: p ? publicProof(p.links).filter((l) => l.kind === "live" || l.kind === "video") : [],
      certificate: a.certificate && safeHref(a.certificate.href) ? { label: a.certificate.label, href: safeHref(a.certificate.href)! } : undefined,
      resultLink: a.resultLink && safeHref(a.resultLink.href) ? { label: a.resultLink.label, href: safeHref(a.resultLink.href)! } : undefined,
      link: a.link && safeHref(a.link.href) ? { label: a.link.label, href: safeHref(a.link.href)! } : undefined,
    };
  });
  const practice = achievements.find((a) => a.kind === "practice");
  const coding = resume.coding;
  if (practice) {
    awards.push({
      id: "achievement-dsa",
      title: "Data structures and algorithms",
      result: coding ? `${coding.solved} problems solved` : practice.result,
      detail: coding
        ? `Practice across ${coding.platforms.join(", ")}, tracked on my coding profile (as of ${formatDay(coding.asOf)}).`
        : practice.detail,
      source: coding ? "coding profile" : "portfolio",
      evidence: [],
      link: practice.link && safeHref(practice.link.href) ? { label: practice.link.label, href: safeHref(practice.link.href)! } : undefined,
    });
  }
  return awards;
}

export function formatDay(iso: string) {
  return new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function buildResume(pdfHref: string | undefined): ResumeModel {
  return {
    name: profile.name,
    role: profile.role,
    focus: resume.focus,
    location: profile.location,
    currently: profile.currently,
    summary: resume.summary,
    contacts: {
      email: validEmail(profile.contact.email),
      github: safeHref(profile.links.github),
      linkedin: safeHref(profile.links.linkedin),
      coding: safeHref(profile.links.codingProfile),
      pdf: pdfHref,
    },
    education: resume.education,
    projects: projectsView(),
    skills: skillsView(),
    resumeOnlySkills: resumeOnlySkills(),
    achievements: achievementsView(),
    coding: resume.coding,
    principles: resume.principles.map((pr) => {
      const p = getProject(pr.project);
      if (!p) throw new Error(`Principle refers to an unknown project: ${pr.project}`);
      const { q } = answerOf(pr.answer);
      return { title: pr.title, decision: pr.decision, project: { slug: p.slug, name: p.name, tone: p.tone }, href: interviewHref(pr.answer), question: q.question };
    }),
    questions: resume.questions.map((rq) => {
      const { subject } = answerOf(rq);
      return { label: rq.label, href: interviewHref(rq), subject: subject.name, tone: subject.tone };
    }),
  };
}
