import { achievements } from "./achievements";
import { profile } from "./profile";
import { resume } from "./resume";
import { getProject, workOrder } from "./projects";
import { toolkit } from "./toolkit";
import type { InterviewQuestion, Project } from "./types";

/**
 * "About Varun" as an interview subject for the full interview. Every answer
 * is assembled from profile.ts, achievements.ts, resume.ts and the toolkit
 * (itself derived from projects.ts), so nothing here is a second copy of a fact.
 */

const plain = (text: string) => text.replace(/\[\[([^\]]+)\]\]/g, "$1");
const email = profile.contact.email;
const awards = achievements.filter((a) => a.kind === "award");
const practice = achievements.find((a) => a.kind === "practice");
const interest = achievements.find((a) => a.kind === "interest");

const ordered = workOrder.map((slug) => getProject(slug)!);
const solo = ordered.filter((p) => p.ownership === "solo");
const team = ordered.filter((p) => p.ownership === "team");
const listOf = (names: string[]) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
/** Technologies that appear in two or more projects, most used first. */
export const sharedTechnologies = [...new Set(ordered.flatMap((p) => p.technologies))]
  .map((name) => ({ name, projects: ordered.filter((p) => p.technologies.includes(name)) }))
  .filter((t) => t.projects.length > 1)
  .sort((a, b) => b.projects.length - a.projects.length);

const tywin = getProject("tywin");
/** The About paragraph about software meeting the unexpected. */
const curious = profile.about.paragraphs.find((p) => p.includes("unexpected")) ?? profile.about.paragraphs.at(-1)!;

const questions: InterviewQuestion[] = [
  {
    id: "who",
    topic: "About",
    question: "Who is Varun?",
    aliases: ["who are you", "tell me about yourself", "about you", "introduce yourself", "background", "education", "where do you study", "university"],
    answer: `${plain(profile.about.paragraphs[0])} ${profile.headline}`,
    artifact: { kind: "facts", title: "At a glance", facts: profile.about.facts },
    followUps: ["exploring", "built"],
  },
  {
    id: "exploring",
    topic: "Right now",
    question: "What are you currently exploring?",
    aliases: ["what are you exploring", "what are you learning", "what are you working on", "currently working on", "what interests you", "what's next", "what are you into"],
    answer: profile.currently.replace(/^Currently/, "I’m currently"),
    followUps: ["problems", "best-project"],
  },
  {
    id: "problems",
    topic: "What I enjoy",
    question: "What kind of problems do you enjoy solving?",
    aliases: ["problems you enjoy", "what do you enjoy", "enjoy solving", "what motivates you", "favourite problems", "kind of problems"],
    answer: plain(curious),
    followUps: ["decisions", "best-project"],
  },
  ...(tywin?.visual.result
    ? [
        {
          id: "best-project",
          topic: "Projects",
          question: "Which project best represents your engineering abilities?",
          aliases: ["best project", "strongest project", "favourite project", "most impressive project", "proudest project", "represents your abilities", "best represents"],
          answer: `${tywin.name}. I built it on my own, end to end, and its recorded demo run is public: ${tywin.visual.result.figures
            .slice(1, 3)
            .map((f) => `${f.value} ${f.label}`)
            .join(" and ")}. A repair only counts once the original tests pass, and the patch stays local until a person decides.`,
          artifact: {
            kind: "figures",
            title: tywin.visual.result.label,
            figures: tywin.visual.result.figures,
            link: { label: "Read the Tywin case study", href: `/work/${tywin.slug}` },
          },
          followUps: ["decisions", "built"],
        } satisfies InterviewQuestion,
      ]
    : []),
  {
    id: "decisions",
    topic: "Engineering decisions",
    question: "What engineering decisions are you most proud of?",
    aliases: ["engineering decisions", "proud of", "design decisions", "technical decisions", "decisions you made", "trade-offs", "tradeoffs"],
    answer: `${resume.principles
      .slice(0, 3)
      .map((pr) => `${pr.title}: ${pr.decision.split(". ")[0].replace(/\.$/, "")}.`)
      .join(" ")}`,
    artifact: {
      kind: "facts",
      title: "Decisions in the projects",
      facts: resume.principles.map((pr) => ({ label: pr.title, value: pr.decision })),
      link: { label: "See how I think", href: "/resume#principles" },
    },
    followUps: ["best-project", "problems"],
  },
  {
    // Kept so links to the old “What work are you open to?” answer still open.
    // It no longer advertises availability; it points to direct contact.
    id: "availability",
    topic: "Contact",
    question: "Are you available for work or collaboration?",
    aliases: [
      "are you available", "availability", "can i hire you", "hire you", "hiring", "freelance", "internship", "part time",
      "contract work", "hourly work", "open to work", "opportunities", "collaborate", "collaboration", "work with you", "work together", "job",
    ],
    answer: "For current availability and potential opportunities, you can reach Varun directly.",
    retired: true,
    artifact: email
      ? { kind: "link", title: "Contact", body: email, link: { label: "Email Varun", href: `mailto:${email}` } }
      : undefined,
  },
  {
    id: "skills",
    topic: "Skills",
    question: "What technologies do you work with?",
    aliases: ["what technologies do you use", "what do you work with", "skills", "your tech stack", "technologies", "what languages", "programming languages", "frameworks", "toolkit", "what do you use"],
    answer: `Only what my projects use: ${toolkit
      .map((c) => `${c.title}: ${c.technologies.slice(0, 3).map((t) => t.name).join(", ")}`)
      .join("; ")}.`,
    artifact: {
      kind: "facts",
      title: "Toolkit, from the projects",
      facts: toolkit.map((c) => ({ label: c.title, value: c.technologies.map((t) => t.name).join(", ") })),
      link: { label: "See where each one is used", href: "/#toolkit" },
    },
    followUps: ["who"],
  },
  {
    id: "built",
    topic: "What I built",
    question: "What did you personally build?",
    aliases: ["what did you personally build", "what have you built", "built independently", "what have you built independently", "independent projects", "what did you make", "which projects are yours", "your own projects", "solo projects"],
    answer: `On my own, end to end: ${listOf(solo.map((p) => p.name))}. In teams: ${team
      .map((p) => `${p.name}${p.recognition ? ` (${p.recognition.split(" · ")[0]})` : ""}, where I worked on ${listOf((p.responsibilities ?? []).map((r) => r.toLowerCase()))}`)
      .join("; ")}.`,
    artifact: {
      kind: "facts",
      title: "Who built what",
      facts: [
        ...solo.map((p) => ({ label: p.name, value: "Built on my own" })),
        ...team.map((p) => ({ label: p.name, value: `Team project · ${(p.responsibilities ?? []).join(", ")}` })),
      ],
    },
    followUps: ["across-projects", "achievements"],
  },
  ...(sharedTechnologies.length
    ? [
        {
          id: "across-projects",
          topic: "Skills",
          question: "Which technologies have you used across multiple projects?",
          aliases: ["across multiple projects", "used in more than one project", "technologies you use most", "most used technologies", "repeated technologies"],
          answer: `${sharedTechnologies
            .map((t) => `${t.name} in ${listOf(t.projects.map((p) => p.name))}`)
            .join("; ")}.`,
          artifact: {
            kind: "facts",
            title: "Used in more than one project",
            facts: sharedTechnologies.map((t) => ({ label: t.name, value: t.projects.map((p) => p.name).join(", ") })),
            link: { label: "See every technology", href: "/resume#skills" },
          },
          followUps: ["skills"],
        } satisfies InterviewQuestion,
      ]
    : []),
  {
    id: "achievements",
    topic: "Achievements",
    question: "What have you achieved?",
    aliases: ["achievements", "awards", "hackathons", "wins", "did you win", "competitions"],
    answer: `${awards
      .map((a) => `${a.title}: ${a.result.toLowerCase()}${a.project ? ` with ${getProject(a.project)?.name}` : ""}`)
      .join(". ")}. These were team results; my own part is described in each project.`,
    artifact: {
      kind: "facts",
      title: "Team results",
      facts: awards.map((a) => ({ label: a.title, value: `${a.result}${a.project ? ` · ${getProject(a.project)?.name}` : ""}` })),
      link: { label: "See the achievements", href: "/#achievements" },
    },
    followUps: ["problem-solving"],
  },
  ...(practice?.link
    ? [
        {
          id: "problem-solving",
          topic: "Problem solving",
          question: "Do you practise problem solving and DSA?",
          aliases: ["dsa", "data structures", "algorithms", "leetcode", "competitive programming", "problem solving", "coding profile"],
          answer: `Yes. ${practice.detail}`,
          artifact: {
            kind: "link",
            title: "Coding profile",
            body: "Live statistics are kept on the profile itself, not copied here.",
            link: { label: practice.link.label, href: practice.link.href },
          },
          followUps: interest ? ["interests"] : undefined,
        } satisfies InterviewQuestion,
      ]
    : []),
  ...(interest
    ? [
        {
          id: "interests",
          topic: "Interests",
          question: "What do you do outside of coding?",
          aliases: ["hobbies", "interests", "outside of coding", "chess", "free time", "for fun", "outside work"],
          answer: interest.detail,
        } satisfies InterviewQuestion,
      ]
    : []),
  ...(email
    ? [
        {
          id: "contact",
          topic: "Contact",
          question: "How can I contact you?",
          aliases: ["contact", "email", "get in touch", "reach you", "talk to you", "message you"],
          answer: `Email me at ${email}. It’s the quickest way to reach me about something I’ve built, a question or an idea.`,
          artifact: { kind: "link", title: "Email", body: email, link: { label: "Write an email", href: `mailto:${email}` } },
        } satisfies InterviewQuestion,
      ]
    : []),
];

export const portfolioSubject: Project = {
  slug: "about",
  name: "About Varun",
  tone: "lime",
  summary: profile.headline,
  category: "Portfolio",
  problem: plain(profile.about.paragraphs[1] ?? profile.intro),
  ownership: "solo",
  links: [],
  workflow: [],
  technologies: [],
  visual: { label: "About" },
  aliases: ["varun", "varun chauhan"],
  interview: { openers: ["who", "exploring", "skills"], questions },
};

/** Every subject the full interview can answer about: the six projects, then About. */
export const interviewSubjects: Project[] = [
  ...workOrder.map((slug) => getProject(slug)!),
  portfolioSubject,
];
