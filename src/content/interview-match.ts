import type { Project } from "./types";

/**
 * Local matching for the full interview. A typed question is compared with
 * each reviewed question's title, curated aliases and topic, using whole
 * words and phrases (never arbitrary substrings). Small spelling mistakes are
 * corrected against the site's own vocabulary. Nothing leaves the browser.
 *
 * The matcher only ever returns a reviewed answer, a clarifying question,
 * "did you mean" suggestions, or an honest "no answer yet".
 */

export type Ref = { project: string; question: string };

export type MatchContext = {
  /** The previous answered turn, for "Why?" and "How did you test it?". */
  last?: Ref;
  /** Project chosen in the interview (or the case study it came from). */
  scope?: string;
  /** Answers already shown, so follow-ups don't repeat. */
  asked: ReadonlySet<string>;
};

export type MatchResult =
  | { kind: "answer"; ref: Ref; confidence: number; via: "match" | "follow-up" }
  | { kind: "clarify"; prompt: string; options: Ref[] }
  | { kind: "suggest"; options: Ref[] }
  | { kind: "missing"; reason: "unknown" | "rates"; options: Ref[] };

const CONFIDENT = 0.55;
const WEAK = 0.3;

const STOP = new Set(
  (
    "a an the is are was were be been am do does did doing done have has had i me my mine we our you your yours " +
    "he she it its they them this that these those of to in on at for from by with about as into over and or but " +
    "if so than then there here can could would should will shall may might must please tell show give let know " +
    "what which who whom whose when where how why any some all just really also very much more most such own " +
    "project projects work thing things one get got make made see look"
  ).split(" "),
);

// Words that mark a question about money, which the site never answers.
const RATE_WORDS = new Set(["rate", "rates", "salary", "price", "pricing", "cost", "charge", "fee", "fees", "compensation", "budget", "quote"]);

const GENERIC_FOLLOW_UP =
  /^(why|why not|how so|how come|really|and then|then what|what next|what else|tell me more|more|go deeper|deeper|explain|elaborate|details|go on|continue|and|ok|okay)$/;
const VERIFY_FOLLOW_UP = /\b(test|tested|testing|tests|verify|verified|verification|validate|validated|validation|prove|proved|proof|sure|know)\b/;

export function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/'/g, "")
    .replace(/[^a-z0-9#+.]+/g, " ")
    .replace(/(^|\s)[.]+|[.]+(\s|$)/g, " ")
    .trim();
}

function stem(token: string) {
  if (token.length <= 4) return token;
  for (const suffix of ["ing", "ed", "es", "s"]) {
    if (token.endsWith(suffix) && token.length - suffix.length >= 3) return token.slice(0, -suffix.length);
  }
  return token;
}

const words = (text: string) => normalize(text).split(" ").filter(Boolean);
const content = (tokens: string[]) => tokens.filter((t) => !STOP.has(t)).map(stem);

/** Damerau–Levenshtein distance, capped for speed. */
function distance(a: string, b: string, cap: number) {
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      rowMin = Math.min(rowMin, d[i][j]);
    }
    if (rowMin > cap) return cap + 1;
  }
  return d[a.length][b.length];
}

type Phrase = { tokens: string[]; set: Set<string>; text: string };
type Entry = { ref: Ref; phrases: Phrase[]; answer: Set<string> };

export type MatchIndex = {
  subjects: Project[];
  entries: Entry[];
  byKey: Map<string, Entry>;
  vocabulary: string[];
  weight: (token: string) => number;
  projectPhrases: { slug: string; tokens: string[] }[];
};

const keyOf = (r: Ref) => `${r.project}/${r.question}`;

const phrase = (text: string): Phrase => {
  const raw = words(text);
  const tokens = content(raw);
  return { tokens, set: new Set(tokens), text: raw.join(" ") };
};

export function buildIndex(subjects: Project[]): MatchIndex {
  const entries: Entry[] = [];
  for (const s of subjects) {
    for (const q of s.interview.questions) {
      // Phrases made only of common words ("who are you") still count for exact matches.
      const phrases = [q.question, ...(q.aliases ?? []), ...(q.topic ? [q.topic] : [])].map(phrase).filter((p) => p.text);
      entries.push({ ref: { project: s.slug, question: q.id }, phrases, answer: new Set(content(words(q.answer))) });
    }
  }
  // Rarer words carry more weight: "sqlite" says more than "build".
  const df = new Map<string, number>();
  for (const e of entries) {
    const seen = new Set(e.phrases.flatMap((p) => p.tokens));
    for (const t of seen) df.set(t, (df.get(t) ?? 0) + 1);
  }
  const n = entries.length;
  const weight = (t: string) => 1 + Math.log((n + 1) / ((df.get(t) ?? 0) + 1));

  const projectPhrases = subjects.flatMap((s) =>
    [s.name, ...(s.aliases ?? [])].map((p) => ({ slug: s.slug, tokens: words(p) })).filter((p) => p.tokens.length),
  );
  const vocabulary = [
    ...new Set([...entries.flatMap((e) => e.phrases.flatMap((p) => p.tokens)), ...projectPhrases.flatMap((p) => p.tokens.map(stem))]),
  ];
  return { subjects, entries, byKey: new Map(entries.map((e) => [keyOf(e.ref), e])), vocabulary, weight, projectPhrases };
}

/** Correct small typos against the site's own words; leave everything else alone. */
function correct(raw: string[], index: MatchIndex) {
  const known = new Set(index.vocabulary);
  return raw.map((token) => {
    if (token.length < 4 || STOP.has(token) || known.has(stem(token)) || /\d/.test(token)) return token;
    const cap = token.length >= 8 ? 2 : 1;
    let best: string | null = null;
    let bestD = cap + 1;
    for (const v of index.vocabulary) {
      if (v.length < 3) continue;
      const d = distance(stem(token), v, cap);
      if (d < bestD || (d === bestD && best && v[0] === token[0] && best[0] !== token[0])) {
        best = v;
        bestD = d;
      }
    }
    return best && bestD <= cap ? best : token;
  });
}

/** Project names and aliases mentioned as whole words or phrases, in order of appearance. */
function mentionedProjects(raw: string[], index: MatchIndex) {
  const text = ` ${raw.join(" ")} `;
  const stemmed = ` ${raw.map(stem).join(" ")} `;
  const found = new Map<string, number>();
  const nameWords = new Set<string>();
  for (const p of index.projectPhrases) {
    const needle = ` ${p.tokens.join(" ")} `;
    const needleStem = ` ${p.tokens.map(stem).join(" ")} `;
    const at = text.indexOf(needle) >= 0 ? text.indexOf(needle) : stemmed.indexOf(needleStem);
    if (at < 0) continue;
    for (const t of p.tokens) nameWords.add(stem(t));
    if (!found.has(p.slug) || at < found.get(p.slug)!) found.set(p.slug, at);
  }
  return { slugs: [...found.entries()].sort((a, b) => a[1] - b[1]).map(([slug]) => slug), nameWords };
}

function scoreEntry(entry: Entry, query: string[], queryText: string, index: MatchIndex) {
  const q = new Set(query);
  const qWeight = [...q].reduce((sum, t) => sum + index.weight(t), 0) || 1;
  let best = 0;
  for (const p of entry.phrases) {
    let overlap = 0;
    for (const t of p.set) if (q.has(t)) overlap += index.weight(t);
    const pWeight = [...p.set].reduce((sum, t) => sum + index.weight(t), 0) || 1;
    const coverP = overlap / pWeight;
    const coverQ = overlap / qWeight;
    let score = coverP + coverQ > 0 ? (2 * coverP * coverQ) / (coverP + coverQ) : 0;
    // A curated phrase appearing whole in the question is strong evidence.
    if (p.tokens.length >= 2 && ` ${queryText} `.includes(` ${p.text} `)) score = Math.max(score, 0.92);
    else if (p.tokens.length === 1 && p.text.split(" ").length === 1 && ` ${queryText} `.includes(` ${p.text} `)) score = Math.max(score, Math.min(0.85, score + 0.15));
    best = Math.max(best, score);
  }
  // Words shared with the answer itself only break ties.
  let answerOverlap = 0;
  for (const t of q) if (entry.answer.has(t)) answerOverlap += index.weight(t);
  return Math.min(1, best + 0.08 * (answerOverlap / qWeight));
}

const projectOf = (index: MatchIndex, slug: string) => index.subjects.find((s) => s.slug === slug);

/** Openers not yet shown, used for suggestions. */
function freshOpeners(index: MatchIndex, slug: string | undefined, asked: ReadonlySet<string>, count = 2): Ref[] {
  const pool = slug ? [projectOf(index, slug)].filter(Boolean) : index.subjects;
  const refs = pool.flatMap((s) => s!.interview.openers.map((q) => ({ project: s!.slug, question: q })));
  const fresh = refs.filter((r) => !asked.has(keyOf(r)));
  return (fresh.length >= count ? fresh : refs).slice(0, count);
}

export function match(input: string, index: MatchIndex, ctx: MatchContext): MatchResult {
  const raw = correct(words(input), index);
  const text = raw.join(" ");
  const { slugs: mentioned, nameWords } = mentionedProjects(raw, index);
  // A project's name says which project, not which question: score without it.
  const allContent = content(raw);
  const withoutNames = allContent.filter((t) => !nameWords.has(t));
  const query = withoutNames.length ? withoutNames : allContent;
  const norm = normalize(input);

  if (raw.some((t) => RATE_WORDS.has(t))) {
    return { kind: "missing", reason: "rates", options: freshOpeners(index, "about", ctx.asked).filter((r) => r.question !== "who").slice(0, 2) };
  }

  const last = ctx.last;
  const contextProject = ctx.scope ?? last?.project;
  const isFollowUpish = GENERIC_FOLLOW_UP.test(text) || (query.length <= 2 && VERIFY_FOLLOW_UP.test(text));

  // Only a project name plus common words ("how does Clarna work?"): give that project's overview.
  if (mentioned.length && !withoutNames.length) {
    const slug = mentioned[0];
    const overview =
      index.entries.find((e) => e.ref.project === slug && e.phrases.some((p) => p.text === "how does it work")) ??
      index.entries.find((e) => e.ref.project === slug && e.ref.question === projectOf(index, slug)?.interview.openers[0]);
    if (overview) return { kind: "answer", ref: overview.ref, confidence: 0.75, via: "match" };
  }

  // Exact reviewed question or curated alias (prompt buttons, common phrasings).
  const exact = index.entries.filter((e) => e.phrases.some((p) => p.text === norm.replace(/[.?!]+$/, "")));
  if (exact.length) {
    let pool = mentioned.length ? exact.filter((e) => mentioned.includes(e.ref.project)) : exact;
    if (!mentioned.length && contextProject) {
      const inContext = pool.filter((e) => e.ref.project === contextProject);
      if (inContext.length) pool = inContext;
      // "How did you test it?" means the project being discussed, not whichever project owns the phrase.
      else if (ctx.scope || isFollowUpish) pool = [];
    }
    if (pool.length === 1) return { kind: "answer", ref: pool[0].ref, confidence: 1, via: "match" };
    if (pool.length > 1) {
      const options = pool.slice(0, 4).map((e) => e.ref);
      const several = new Set(options.map((o) => o.project)).size > 1;
      return { kind: "clarify", prompt: several ? "Which project do you mean?" : "Which of these did you mean?", options };
    }
  }

  // Short follow-ups lean on the project being discussed, unless another project is named.
  const focus = !mentioned.length ? contextProject : undefined;
  if (focus && query.length <= 2 && VERIFY_FOLLOW_UP.test(text)) {
    // "How did you test it?": only that project's own evidence counts.
    const scored = index.entries
      .filter((e) => e.ref.project === focus && !(last && e.ref.question === last.question))
      .map((e) => ({ e, s: scoreEntry(e, [...query, "verifi", "test", "validation"], `${text} verified tested validation`, index) }))
      .sort((a, b) => b.s - a.s);
    if (scored[0] && scored[0].s >= CONFIDENT) return { kind: "answer", ref: scored[0].e.ref, confidence: scored[0].s, via: "follow-up" };
    return { kind: "missing", reason: "unknown", options: freshOpeners(index, focus, ctx.asked) };
  }
  if (last && !mentioned.length && GENERIC_FOLLOW_UP.test(text)) {
    const lastQ = projectOf(index, last.project)?.interview.questions.find((q) => q.id === last.question);
    const next = (lastQ?.followUps ?? []).find((id) => !ctx.asked.has(`${last.project}/${id}`)) ?? lastQ?.followUps?.[0];
    if (next) return { kind: "answer", ref: { project: last.project, question: next }, confidence: 0.8, via: "follow-up" };
    return { kind: "suggest", options: freshOpeners(index, last.project, ctx.asked) };
  }

  if (!query.length) {
    return { kind: "missing", reason: "unknown", options: freshOpeners(index, ctx.scope ?? last?.project, ctx.asked) };
  }

  // Score every reviewed question. A named project wins over earlier context.
  const preferred = mentioned.length ? mentioned : [];
  const scored = index.entries
    .map((e) => {
      let s = scoreEntry(e, query, text, index);
      if (preferred.length) s *= preferred.includes(e.ref.project) ? 1 : 0.45;
      else if (ctx.scope) s = e.ref.project === ctx.scope ? Math.min(1, s + 0.1) : s * 0.45;
      else if (last && e.ref.project === last.project) s = Math.min(1, s + 0.06);
      return { ref: e.ref, s };
    })
    .sort((a, b) => b.s - a.s);

  const [top, second] = scored;
  if (!top || top.s < WEAK) {
    return { kind: "missing", reason: "unknown", options: freshOpeners(index, preferred[0] ?? ctx.scope ?? last?.project, ctx.asked) };
  }

  // Several plausible readings: ask rather than guess.
  if (second && second.s >= top.s - 0.06 && second.s >= WEAK) {
    const distinct: Ref[] = [];
    for (const c of scored) {
      if (c.s < top.s - 0.08 || distinct.length === 3) break;
      if (!distinct.some((d) => d.project === c.ref.project && d.question === c.ref.question)) distinct.push(c.ref);
    }
    const projectsInPlay = new Set(distinct.map((d) => d.project));
    if (distinct.length > 1) {
      return {
        kind: "clarify",
        prompt: projectsInPlay.size > 1 ? "Which project do you mean?" : "Which of these did you mean?",
        options: distinct,
      };
    }
  }

  if (top.s < CONFIDENT) {
    const options = scored.filter((c) => c.s >= WEAK).slice(0, 2).map((c) => c.ref);
    return { kind: "suggest", options };
  }
  return { kind: "answer", ref: top.ref, confidence: top.s, via: "match" };
}
