import type { Achievement, EvidenceLink } from "./types";

/**
 * Résumé-only facts. Everything else on /resume (name, links, availability,
 * projects, toolkit, achievements, interview answers) is read from the shared
 * content files, so each fact still has one source.
 *
 * Source for this file: public/resume.pdf (Varun's résumé), plus the public
 * Codolio profile for the coding snapshot. Where the résumé and the portfolio
 * word something differently, the portfolio wording is used.
 */

/** A reference to a reviewed interview answer: /interview#interview/<project>/<question>. */
export type AnswerRef = { project: string; question: string };

export type Education = {
  institution: string;
  degree: string;
  field: string;
  location: string;
  /** e.g. "2024 – 2028". Only when confirmed. */
  period?: string;
  /** e.g. "Third year". */
  year?: string;
  /** Only when confirmed, with the point it was measured at. */
  grade?: { value: string; note?: string };
  /** Only confirmed courses. Empty hides the list. */
  coursework: string[];
  source: string;
};

/**
 * Per-project résumé details. Text comes from projects.ts; these fields only
 * choose which existing answer to show for each slot.
 */
export type ResumeProject = {
  slug: string;
  /** One result or engineering detail. "result" reads project.visual.result, "recognition" the team result. */
  highlight: { from: "result" | "recognition" | "summary" } | { from: "answer"; question: string };
  /** A major technical decision: project.decision when it's a decision, or an interview answer. */
  decision?: { from: "project" } | { from: "answer"; question: string };
  /** A challenge or limitation: project.decision when it's a limitation, or an interview answer. */
  limitation?: { from: "project" } | { from: "answer"; question: string };
  /** Only confirmed dates. */
  period?: string;
};

/** A manually copied coding-profile snapshot. Never generated. */
export type CodingSnapshot = {
  /** ISO date the numbers were read. */
  asOf: string;
  profile: EvidenceLink;
  /** How the numbers were collected, shown beside them. */
  method: string;
  solved: number;
  activeDays?: number;
  submissions?: number;
  maxStreak?: number;
  contests?: { attended: number; platforms: string[] };
  /** Data structures and algorithms problems by difficulty. */
  difficulty?: { easy: number; medium: number; hard: number };
  /** Competitive programming problems, by platform. */
  competitive?: { platform: string; solved: number }[];
  /** Platforms the profile tracks. */
  platforms: string[];
  /** Most practised topics, as listed on the profile. */
  topics?: { name: string; solved: number }[];
};

export type Principle = {
  title: string;
  /** The decision, stated as what the project does. */
  decision: string;
  project: string;
  answer: AnswerRef;
};

export type ResumeQuestion = AnswerRef & { label: string };

export type ResumeSkillGroup = { title: string; skills: string[] };

export type ResumeContent = {
  summary: string;
  /** Short line under the name. */
  focus: string;
  education: Education[];
  projects: ResumeProject[];
  /** Skills as listed on the résumé. Ones no project shows are listed separately on the page. */
  resumeSkills: ResumeSkillGroup[];
  /** Short notes for résumé-listed skills that no portfolio project shows. */
  skillNotes: Record<string, string>;
  /** Achievements that appear on the résumé but not (yet) on the homepage. */
  extraAchievements: (Achievement & { source: "résumé" })[];
  coding?: CodingSnapshot;
  principles: Principle[];
  questions: ResumeQuestion[];
};

export const resume: ResumeContent = {
  focus: "Full-stack developer · Applied AI",
  summary:
    "Third-year Mathematics and Computing student at Delhi Technological University who builds full-stack web applications and applied AI tools end to end. My own projects include a course platform taken from requirements to deployment and handoff, a developer tool that only counts a repair once the original tests pass, and a video-verification tool that packages evidence for a human reviewer. In hackathon teams I’ve worked across the frontend, backend and integration.",
  education: [
    {
      institution: "Delhi Technological University",
      degree: "B.Tech",
      field: "Mathematics and Computing",
      location: "New Delhi",
      period: "2024 – 2028",
      year: "Third year",
      grade: { value: "CGPA 7.85 / 10", note: "through Semester 4" },
      coursework: [],
      source: "Résumé",
    },
  ],
  projects: [
    { slug: "tywin", highlight: { from: "result" }, decision: { from: "project" }, limitation: { from: "answer", question: "scope" } },
    {
      slug: "sentinel-forecast",
      highlight: { from: "recognition" },
      decision: { from: "answer", question: "audit" },
      limitation: { from: "project" },
    },
    // No technical decision or limitation has been confirmed for the Course Platform yet.
    { slug: "course-platform", highlight: { from: "summary" } },
    {
      slug: "fixproof",
      highlight: { from: "answer", question: "takeaways" },
      decision: { from: "answer", question: "filter" },
      limitation: { from: "project" },
    },
    {
      slug: "voltix",
      highlight: { from: "recognition" },
      decision: { from: "answer", question: "station-state" },
      limitation: { from: "project" },
    },
    { slug: "clarna", highlight: { from: "summary" }, decision: { from: "answer", question: "runtime" }, limitation: { from: "project" } },
  ],
  resumeSkills: [
    { title: "Languages", skills: ["C++", "JavaScript", "TypeScript", "Python", "Go"] },
    { title: "Frameworks", skills: ["React", "Next.js", "Express.js", "FastAPI", "React Native"] },
    { title: "Backend and databases", skills: ["Node.js", "PostgreSQL", "MongoDB", "Prisma", "Redis"] },
    { title: "Tools and cloud", skills: ["Git", "Docker", "AWS", "VS Code"] },
  ],
  skillNotes: {
    "C++": "My language for data structures and algorithms practice.",
  },
  extraAchievements: [
    {
      kind: "award",
      source: "résumé",
      title: "Finivesta IGDTUW × OSEN Hackathon",
      result: "2nd place · Quant Track",
      detail:
        "A 3-person team building and presenting a quantitative solution under hackathon time limits. I contributed to the system architecture and technical implementation.",
    },
  ],
  coding: {
    asOf: "2026-12-27",
    profile: { label: "Codolio profile", href: "https://codolio.com/profile/sapphireVarun" },
    method: "Copied by hand from the public Codolio profile. The profile has the current numbers.",
    solved: 251,
    activeDays: 124,
    submissions: 380,
    maxStreak: 28,
    contests: { attended: 1, platforms: ["LeetCode"] },
    difficulty: { easy: 81, medium: 139, hard: 14 },
    competitive: [{ platform: "Codeforces", solved: 17 }],
    platforms: ["LeetCode", "CodeStudio", "Codeforces"],
    topics: [
      { name: "Arrays", solved: 103 },
      { name: "DFS", solved: 37 },
      { name: "BFS", solved: 31 },
      { name: "Dynamic programming", solved: 28 },
      { name: "HashMap and Set", solved: 28 },
      { name: "String", solved: 24 },
      { name: "Math", solved: 23 },
      { name: "Trees", solved: 23 },
      { name: "Binary search", solved: 22 },
      { name: "Matrix", solved: 21 },
    ],
  },
  principles: [
    {
      title: "Verify the fix",
      decision:
        "Tywin only counts a repair once the repository’s original tests pass on the patched copy, with the same set of tests as before.",
      project: "tywin",
      answer: { project: "tywin", question: "tests" },
    },
    {
      title: "Keep people in control",
      decision: "A validated repair stays as an unapplied patch on the developer’s machine. Applying it and merging are separate steps a person takes.",
      project: "tywin",
      answer: { project: "tywin", question: "merge" },
    },
    {
      title: "Show the evidence",
      decision: "FixProof presents similar frames as leads for an investigator to inspect in context, never as proof that footage was copied.",
      project: "fixproof",
      answer: { project: "fixproof", question: "proof" },
    },
    {
      title: "Design for interrupted work",
      decision:
        "Tywin checkpoints each stage. In a separate recovery test, a killed run resumed at repair instead of repeating the investigation.",
      project: "tywin",
      answer: { project: "tywin", question: "interrupted-runs" },
    },
    {
      title: "Explain the warning",
      decision:
        "Sentinel Forecast, a team project, shows the features behind each forecast and writes it to an audit record that can be checked offline.",
      project: "sentinel-forecast",
      answer: { project: "sentinel-forecast", question: "audit" },
    },
  ],
  questions: [
    { label: "What have you built independently?", project: "about", question: "built" },
    { label: "Which project best represents your engineering abilities?", project: "about", question: "best-project" },
    { label: "What was your contribution to the SIH winning project?", project: "sentinel-forecast", question: "contribution" },
    { label: "What engineering decisions are you most proud of?", project: "about", question: "decisions" },
    { label: "What kind of problems do you enjoy solving?", project: "about", question: "problems" },
    { label: "What are you currently exploring?", project: "about", question: "exploring" },
  ],
};

export const interviewHref = (ref: AnswerRef) => `/interview#interview/${ref.project}/${ref.question}`;
