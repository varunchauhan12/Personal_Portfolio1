import type { Achievement } from "./types";

/**
 * Results and interests supplied by Varun. Project links point to the case
 * study, not to a repository, so nothing here reads as official verification.
 * No ratings, rankings or certificates until they're supplied.
 */
export const achievements: Achievement[] = [
  {
    kind: "award",
    title: "Smart India Hackathon 2026",
    result: "Winning team",
    project: "sentinel-forecast",
    detail:
      "Our team built Sentinel Forecast, a dashboard that forecasts which network hosts may need attention. I worked on the frontend, backend and integration.",
  },
  {
    kind: "award",
    title: "HackSmart",
    result: "Top 8 team finish",
    project: "voltix",
    detail:
      "Our team built VOLTIX, an operations copilot for EV charging and battery-swap stations. I worked on the frontend, backend and integration.",
  },
  {
    kind: "practice",
    title: "Problem solving and DSA",
    result: "Ongoing practice",
    detail: "I practise data structures and algorithms alongside project work. My coding profile collects it in one place.",
    link: { label: "View my coding profile", href: "https://codolio.com/profile/sapphireVarun" },
  },
  {
    kind: "interest",
    title: "Chess",
    result: "Away from the keyboard",
    detail: "I enjoy playing chess.",
  },
];
