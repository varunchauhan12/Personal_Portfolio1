/** A link to supporting material, shown with a short label, never as a raw URL. */
export type EvidenceLink = {
  label: string;
  /** Absolute https:// URL or a site path. */
  href: string;
};

export type InterviewQuestion = {
  /**
   * Stable and URL-safe: it appears in shareable links such as
   * #interview/tywin/duplicate-jobs. Changing it breaks links already shared.
   */
  id: string;
  question: string;
  /** Lead with the short answer. Keep it to two or three sentences. */
  answer: string;
  /** Optional small label beside the question, e.g. "SQLite". */
  topic?: string;
  /** Optional supporting link for this answer. */
  evidence?: EvidenceLink;
  /** Related questions offered as "Ask next" after this answer. */
  followUps?: string[];
  /**
   * Other ways visitors phrase this question, used by the full interview's
   * local matcher. Plain lowercase phrases; whole words are matched.
   */
  aliases?: string[];
  /** The artifact shown beside this answer in the full interview. */
  artifact?: EvidenceArtifact;
  /**
   * Kept so old shared links and typed questions still get an answer, but not
   * listed in "Browse all questions" or offered as a suggestion.
   */
  retired?: boolean;
};

/**
 * Evidence shown next to an answer. Every kind is built from facts already
 * on the site; "screenshot", "video" and "contribution" read the project's
 * own fields, so there is one source for each fact.
 */
export type EvidenceArtifact =
  | {
      kind: "test-result";
      title: string;
      rows: { label: string; before: string; after: string }[];
      note?: string;
      link?: EvidenceLink;
    }
  | {
      kind: "figures";
      title: string;
      figures: { value: string; label: string }[];
      note?: string;
      link?: EvidenceLink;
    }
  | {
      kind: "steps";
      title: string;
      /** e.g. "Separate recovery test" or "Proposed design". */
      badge?: string;
      steps: { title: string; detail?: string }[];
      note?: string;
      link?: EvidenceLink;
    }
  | { kind: "screenshot"; title: string; note?: string }
  | { kind: "video"; title: string; note?: string }
  | { kind: "contribution"; title: string; note?: string }
  | { kind: "facts"; title: string; facts: { label: string; value: string }[]; note?: string; link?: EvidenceLink }
  | { kind: "link"; title: string; body: string; link: EvidenceLink };

export type ProjectInterview = {
  /** Two to four question ids shown first. The first opens by default. */
  openers: [string, ...string[]];
  questions: InterviewQuestion[];
};

export type WorkflowStep = {
  code: string;
  title: string;
  detail: string;
  /** Handwritten annotation beside the step. */
  note: string;
  tone?: "input" | "review";
};

/** Hand-annotated diagram, used for Tywin. */
export type Diagram = {
  label: string;
  figureLabel: string;
  scrawl: string;
  steps: WorkflowStep[];
  caption: string;
};

export type ProofKind = "video" | "live" | "report" | "repo";

/** Real, owner-supplied destinations only. Order them strongest first. */
export type ProofLink = {
  kind: ProofKind;
  href: string;
  /** Overrides the default label, e.g. "View the team’s source". */
  label?: string;
  /**
   * Set when the URL doesn't open publicly yet (e.g. a private repository).
   * The link is kept here but not rendered until it's fixed.
   */
  hidden?: "not-public";
};

/**
 * A simple workflow drawing built from verified facts. Never a mock-up of the
 * product: the label says what it is ("Conceptual diagram", "Proposed design").
 */
export type ProjectVisual = {
  label: string;
  /** One or two lanes of steps, e.g. creator and learner journeys. Omit when the project has a hand-drawn diagram. */
  lanes?: { title?: string; steps: { title: string; detail?: string }[] }[];
  /** A recorded result, only where a report supports it. */
  result?: {
    label: string;
    figures: { value: string; label: string }[];
    evidence: EvidenceLink;
  };
  /** A caveat shown under the drawing. */
  note?: string;
};

export type Screenshot = {
  /** A file in /public. */
  src: string;
  width: number;
  height: number;
  alt: string;
  /** What to look at, in one or two sentences. */
  caption: string;
  source: EvidenceLink;
};

export type ProjectTone = "lime" | "mint" | "sunflower" | "sky" | "coral" | "lilac";

export type Project = {
  /**
   * Stable and URL-safe: used in /work/<slug> and #interview/<slug>/<question>.
   * Changing it breaks links already shared.
   */
  slug: string;
  name: string;
  tone: ProjectTone;
  /** One sentence for cards and the project list. */
  summary: string;
  /** Short plain category, e.g. "AI developer tool". */
  category: string;
  /** Owner-supplied result linked to this project, e.g. "Smart India Hackathon 2026 · Winning team". */
  recognition?: string;
  /** Original, clearly labelled visual for the Selected work panel. */
  visual: ProjectVisual;
  /** A real product screenshot from the project's own public repository. */
  screenshot?: Screenshot;
  /** One sentence on the problem, opening the case study. */
  problem: string;
  /**
   * "solo": my own project. "team": a confirmed team project.
   * "unconfirmed": don't describe ownership either way.
   */
  ownership: "solo" | "team" | "unconfirmed";
  /** Only what the owner has confirmed, in first person. Omit when unconfirmed. */
  contribution?: string;
  /** Specific responsibilities, shown as a list under "My contribution". */
  responsibilities?: string[];
  links: ProofLink[];
  /** The main workflow, in order. */
  workflow: { title: string; detail: string }[];
  /** One engineering decision or one limitation. Omit if none is confirmed. */
  decision?: { kind: "decision" | "limitation"; text: string; evidence?: EvidenceLink };
  /** Only technologies backed by the source material. */
  technologies: string[];
  /** Words visitors use for this project, e.g. "sih" for Sentinel Forecast. */
  aliases?: string[];
  interview: ProjectInterview;
  diagram?: Diagram;
};

export type Achievement = {
  /** Event or area, e.g. "Smart India Hackathon 2026". */
  title: string;
  /** The result, e.g. "Winning team". */
  result: string;
  /** Short explanation in first person. */
  detail: string;
  /** Project slug this result is linked to. */
  project?: string;
  link?: { label: string; href: string };
  kind: "award" | "practice" | "interest";
  /** Year of the result, only when confirmed. */
  year?: string;
  /** Optional certificate or official result page. Hidden when absent. */
  certificate?: EvidenceLink;
  resultLink?: EvidenceLink;
};

export type ProfileLink = {
  label: string;
  href: string;
};

export type Profile = {
  name: string;
  /** Used in "I'm Varun" and other informal copy. */
  firstName: string;
  role: string;
  location: string;
  headline: string;
  intro: string;
  /** One line on what I'm exploring now, shown under the hero introduction. */
  currently: string;
  /** Site path inside /public (shown only if the file exists) or a full https:// URL. */
  resumeUrl?: string;
  /** Public profiles. Only real, supplied URLs. LinkedIn stays out until supplied. */
  links: { github?: string; codingProfile?: string; linkedin?: string };
  about: {
    /** Paragraphs. Wrap phrases in [[double brackets]] to give them a lime marker. */
    paragraphs: string[];
    facts: { label: string; value: string }[];
  };
  contact: {
    heading: string;
    /** A short, personal invitation under the heading. */
    message: string;
    email?: string;
  };
};
