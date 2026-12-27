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
  availability: "Open to remote internships, part-time engineering roles and hourly freelance work.",
  // Shown in the header only when public/resume.pdf exists.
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
      "I’m most interested in full-stack engineering, AI-powered developer tools and [[the decisions that make software dependable]]. I like understanding how a product works beyond its interface: from the first thing a user does, through the backend logic, to the way failures are handled.",
      "I’m looking for remote opportunities where I can contribute to real products, learn from experienced engineers and [[take responsibility for features]].",
    ],
    facts: [
      { label: "Studying", value: "Mathematics and Computing" },
      { label: "University", value: "Delhi Technological University" },
      { label: "Year", value: "Third-year student" },
      { label: "Based in", value: "New Delhi, India" },
      { label: "Open to", value: "Remote internships and hourly contracts" },
      { label: "Focus", value: "Full-stack development and applied AI" },
    ],
  },
  contact: {
    heading: "Let’s work together.",
    offers: [
      {
        title: "Internships",
        detail: "Remote software engineering and applied AI internships.",
      },
      {
        title: "Freelance",
        detail: "Hourly freelance development and ongoing contracts.",
      },
      {
        title: "Projects",
        detail: "Scoped web applications, course platforms and developer tools.",
      },
    ],
    email: "varun.chauhan.workspace@gmail.com",
  },
};
