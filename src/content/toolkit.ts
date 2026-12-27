import { projects, workOrder } from "./projects";
import type { Project } from "./types";

/**
 * Categories only. Which projects use each technology is derived from
 * projects.ts, and the build fails if the two ever disagree.
 */
const CATEGORIES = [
  {
    id: "frontend",
    title: "Frontend",
    blurb: "Interfaces for the people using the product: dashboards, previews and review screens.",
    technologies: ["Next.js", "React"],
  },
  {
    id: "backend",
    title: "Backend and APIs",
    blurb: "The services behind the interface, from Node.js servers to a Python API.",
    technologies: ["Node.js", "Express", "FastAPI", "tRPC", "Socket.IO"],
  },
  {
    id: "data",
    title: "Databases and storage",
    blurb: "Where state lives: job queues, projects and messages, station snapshots and evidence files.",
    technologies: ["SQLite", "PostgreSQL", "Prisma", "MongoDB", "Redis", "Supabase"],
  },
  {
    id: "ai",
    title: "Applied AI and automation",
    blurb: "Models, search indexes and sandboxes used inside larger workflows, with their output treated as something to check.",
    technologies: ["OpenCV", "MobileNetV3-Small", "FAISS", "Inngest", "E2B"],
  },
  {
    id: "testing",
    title: "Testing and developer tools",
    blurb: "Tooling that proves a change works or makes it reproducible.",
    technologies: ["Vitest", "Docker", "macOS sandbox"],
  },
  {
    id: "integrity",
    title: "Reports and integrity",
    blurb: "Turning findings into reports and files someone can check later.",
    technologies: ["ReportLab", "SHA-256", "Ed25519"],
  },
  {
    id: "languages",
    title: "Languages",
    blurb: "The languages these projects are written in.",
    technologies: ["TypeScript", "Python"],
  },
] as const;

export type ToolkitUse = {
  slug: string;
  name: string;
  tone: Project["tone"];
  /** An interview answer that mentions the technology, if there is one. */
  question?: { id: string; text: string };
};

export type ToolkitCategory = {
  id: string;
  title: string;
  blurb: string;
  technologies: { name: string; uses: ToolkitUse[] }[];
};

const ordered = workOrder.map((slug) => projects.find((p) => p.slug === slug)!);

function usesOf(tech: string): ToolkitUse[] {
  const needle = tech.toLowerCase();
  return ordered
    .filter((p) => p.technologies.includes(tech))
    .map((p) => {
      const q = p.interview.questions.find((x) =>
        `${x.topic ?? ""} ${x.question} ${x.answer}`.toLowerCase().includes(needle),
      );
      return { slug: p.slug, name: p.name, tone: p.tone, question: q && { id: q.id, text: q.question } };
    });
}

export const toolkit: ToolkitCategory[] = CATEGORIES.map((c) => ({
  id: c.id,
  title: c.title,
  blurb: c.blurb,
  technologies: c.technologies.map((name) => ({ name, uses: usesOf(name) })),
}));

// Every project technology has exactly one category, and every category entry is used.
const categorised = new Map<string, string>();
for (const c of CATEGORIES) {
  for (const t of c.technologies) {
    if (categorised.has(t)) throw new Error(`"${t}" is in two toolkit categories`);
    categorised.set(t, c.id);
  }
}
for (const p of projects) {
  for (const t of p.technologies) {
    if (!categorised.has(t)) throw new Error(`Add "${t}" (from ${p.slug}) to a toolkit category`);
  }
}
for (const [t] of categorised) {
  if (!projects.some((p) => p.technologies.includes(t))) {
    throw new Error(`Toolkit lists "${t}", but no project uses it`);
  }
}
