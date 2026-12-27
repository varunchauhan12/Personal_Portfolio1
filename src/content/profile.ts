import type { Profile } from "./types";

/** Your details live here and only here. Empty fields hide their link or section. */
export const profile: Profile = {
  name: "Varun Chauhan",
  firstName: "Varun",
  role: "Full-stack developer",
  location: "New Delhi, India",
  headline: "I build web apps and AI tools.",
  intro:
    "I’m a third-year Mathematics and Computing student at Delhi Technological University. I build full-stack web applications and AI tools, from learning platforms to developer tools that investigate and repair failing software checks.",
  // What I'm working on and curious about. Shown under the hero introduction.
  currently: "Currently exploring AI agents, developer tooling and reliable full-stack systems.",
  // Offered as “Download PDF” on /resume (and in About) only when public/resume.pdf exists.
  resumeUrl: "/resume.pdf",
  links: {
    github: "https://github.com/varunchauhan12",
    codingProfile: "https://codolio.com/profile/sapphireVarun",
    linkedin: "https://www.linkedin.com/in/varun-chauhan-72ab20332/",
  },
  about: {
    paragraphs: [
      "I’m Varun, a third-year Mathematics and Computing student at Delhi Technological University, based in New Delhi.",
      "I enjoy building software that [[solves a specific problem]]. Sometimes that means helping someone sell their first course. Other times it means investigating why a pull request failed, or helping a reviewer compare footage across videos.",
      "I’m most interested in full-stack engineering, AI-powered developer tools and [[the decisions that make software dependable]]. I like understanding how a product works beyond its interface, from the first thing a user does to the backend logic behind it.",
      "I’m especially curious about what happens when software meets [[the unexpected]]. How does a system recover from an interrupted task? How do you validate a change an AI wrote? How do you design an interface that helps someone make a better decision? These are the questions I enjoy working through.",
    ],
    facts: [
      { label: "Studying", value: "Mathematics and Computing" },
      { label: "University", value: "Delhi Technological University" },
      { label: "Year", value: "Third-year student" },
      { label: "Based in", value: "New Delhi, India" },
      { label: "Exploring", value: "AI agents, developer tooling and reliable full-stack systems" },
      { label: "Focus", value: "Full-stack development and applied AI" },
    ],
  },
  contact: {
    heading: "Let’s talk.",
    message:
      "Have a question about something I’ve built, an interesting engineering problem, or an idea you’d like to explore? I’d love to hear from you.",
    email: "varun.chauhan.workspace@gmail.com",
  },
};
