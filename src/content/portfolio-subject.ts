import { achievements } from "./achievements";
import { profile } from "./profile";
import { getProject, workOrder } from "./projects";
import { toolkit } from "./toolkit";
import type { InterviewQuestion, Project } from "./types";

/**
 * "About Varun" as an interview subject for the full interview. Every answer
 * is assembled from profile.ts, achievements.ts and the toolkit (itself derived
 * from projects.ts), so nothing here is a second copy of a fact.
 */

const plain = (text: string) => text.replace(/\[\[([^\]]+)\]\]/g, "$1");
const email = profile.contact.email;
const awards = achievements.filter((a) => a.kind === "award");
const practice = achievements.find((a) => a.kind === "practice");
const interest = achievements.find((a) => a.kind === "interest");

const questions: InterviewQuestion[] = [
  {
    id: "who",
    topic: "About",
    question: "Who is Varun?",
    aliases: ["who are you", "tell me about yourself", "about you", "introduce yourself", "background", "education", "where do you study", "university"],
    answer: `${plain(profile.about.paragraphs[0])} ${profile.headline}`,
    artifact: { kind: "facts", title: "At a glance", facts: profile.about.facts },
    followUps: ["availability", "skills"],
  },
  {
    id: "availability",
    topic: "Work availability",
    question: "What work are you open to?",
    aliases: ["are you available", "availability", "can i hire you", "hire you", "freelance", "internship", "part time", "contract work", "hourly work", "open to work"],
    answer: `${profile.availability} ${profile.contact.offers.map((o) => o.detail).join(" ")}`,
    artifact: {
      kind: "facts",
      title: "Open to",
      facts: profile.contact.offers.map((o) => ({ label: o.title, value: o.detail })),
      link: email ? { label: "Email me", href: `mailto:${email}` } : undefined,
    },
    followUps: ["contact", "skills"],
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
          answer: `Email me at ${email}. It’s the quickest way to reach me about internships, contracts or a project.`,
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
  interview: { openers: ["who", "availability", "skills"], questions },
};

/** Every subject the full interview can answer about: the six projects, then About. */
export const interviewSubjects: Project[] = [
  ...workOrder.map((slug) => getProject(slug)!),
  portfolioSubject,
];
