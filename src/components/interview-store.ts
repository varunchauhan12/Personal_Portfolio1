import { interviewSubjects } from "@/content/portfolio-subject";
import type { Project } from "@/content/types";

/**
 * Which project and question an interview shows, plus the follow-up trail that
 * led there. The URL hash (#interview/<project>/<question>) and browser history
 * mirror this state, so a link, refresh, or Back/Forward reopens the same answer.
 *
 * Each page gets its own store (the homepage covers every project, a case study
 * covers one) and only reacts to history changes on its own pathname.
 */

export type Selection = {
  project: string;
  question: string;
  /** Questions asked in this conversation, ending with `question`. */
  trail: string[];
};

export type InterviewState = {
  selection: Selection;
  /** Shown when a link pointed at a project or question that isn't available. */
  notice: string | null;
  /** "history": restored by Back/Forward or a pasted link; "user": a click here. */
  source: "initial" | "user" | "history";
};

export type InterviewStore = {
  projects: Project[];
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => InterviewState;
  getServerSnapshot: () => InterviewState;
  select: (selection: Selection) => void;
  /** The last conversation viewed in a project this visit, or its first opener. */
  selectionForProject: (slug: string) => Selection | null;
  firstSelection: (slug: string) => Selection | null;
  /** True once if the page was opened from an interview link, so it scrolls there. */
  consumeInitialHash: () => boolean;
  /** Drop the answer from the address bar ("Start over"), without a history entry. */
  clear: () => void;
};

const HASH_PREFIX = "#interview/";

export const hashFor = (s: Pick<Selection, "project" | "question">) =>
  `${HASH_PREFIX}${s.project}/${s.question}`;

/** Ids of the elements that receive focus when an interview is opened from a link. */
export const openerButtonId = (project: string, question: string) => `q-${project}-${question}`;
export const currentQuestionId = (project: string) => `current-${project}`;

const sameSelection = (a: Selection, b: Selection) =>
  a.project === b.project && a.question === b.question && a.trail.join("/") === b.trail.join("/");

function createInterviewStore(scope: Project[]): InterviewStore {
  const find = (slug: string) => scope.find((p) => p.slug === slug);
  const hasQuestion = (p: Project, id: string) => p.interview.questions.some((q) => q.id === id);

  const firstSelection = (slug: string): Selection | null => {
    const p = find(slug);
    if (!p) return null;
    const id = p.interview.openers[0];
    return { project: slug, question: id, trail: [id] };
  };

  const DEFAULT = firstSelection(scope[0].slug)!;
  const SERVER_STATE: InterviewState = { selection: DEFAULT, notice: null, source: "initial" };

  let state = SERVER_STATE;
  const listeners = new Set<() => void>();
  const memory = new Map<string, Selection>();
  let boundPath: string | null = null;
  let lastSyncedHref = "";
  let initialHashMatched = false;

  function emit(next: InterviewState) {
    if (
      sameSelection(state.selection, next.selection) &&
      state.notice === next.notice &&
      state.source === next.source
    ) {
      return;
    }
    state = next;
    memory.set(next.selection.project, next.selection);
    for (const listener of listeners) listener();
  }

  function parseHash(hash: string): { selection: Selection; notice: string | null } | null {
    if (!hash.startsWith(HASH_PREFIX)) return null;
    let parts: string[];
    try {
      parts = decodeURIComponent(hash.slice(HASH_PREFIX.length)).split("/");
    } catch {
      parts = [];
    }
    const [slug = "", questionId = ""] = parts;
    const project = find(slug);
    if (!project) {
      const shown = state.selection;
      return {
        selection: shown,
        notice: `That link points to a project that isn’t in this interview. Showing ${
          find(shown.project)?.name ?? "the first project"
        } instead.`,
      };
    }
    if (questionId && hasQuestion(project, questionId)) {
      return { selection: { project: slug, question: questionId, trail: [questionId] }, notice: null };
    }
    return {
      selection: firstSelection(slug)!,
      notice: questionId
        ? `That link points to a question that isn’t here any more, so here’s the first question about ${project.name}.`
        : null,
    };
  }

  function isSelection(value: unknown): value is Selection {
    if (!value || typeof value !== "object") return false;
    const s = value as Selection;
    const p = find(s.project);
    return Boolean(
      p &&
        Array.isArray(s.trail) &&
        s.trail.length > 0 &&
        s.trail[s.trail.length - 1] === s.question &&
        s.trail.every((id) => hasQuestion(p, id)),
    );
  }

  /** Write the selection into the history entry so Back/Forward can restore it. */
  function writeHistory(selection: Selection, mode: "push" | "replace") {
    const url = `${location.pathname}${location.search}${hashFor(selection)}`;
    const data = { interview: selection };
    if (mode === "push") history.pushState(data, "", url);
    else history.replaceState(data, "", url);
    lastSyncedHref = location.href;
  }

  /** Restore state from the current URL or history entry (refresh, paste, Back/Forward). */
  function syncFromLocation(source: InterviewState["source"]) {
    // Only the page that owns this store reacts, and one navigation is handled once
    // even though it fires both popstate and hashchange.
    if (location.pathname !== boundPath || location.href === lastSyncedHref) return;
    lastSyncedHref = location.href;
    const saved = (history.state as { interview?: unknown } | null)?.interview;
    const parsed = parseHash(location.hash);
    if (parsed) {
      // Prefer the saved trail when the history entry matches the URL.
      if (isSelection(saved) && saved.project === parsed.selection.project && saved.question === parsed.selection.question && !parsed.notice) {
        emit({ selection: saved, notice: null, source });
        return;
      }
      if (parsed.notice || location.hash !== hashFor(parsed.selection)) {
        writeHistory(parsed.selection, "replace");
      }
      emit({ selection: parsed.selection, notice: parsed.notice, source });
      return;
    }
    if (isSelection(saved)) {
      emit({ selection: saved, notice: null, source });
      return;
    }
    // Plain in-page links (#work, #contact) create entries with no state. Leave
    // those alone: Next.js reloads the page when it meets a state object it didn't
    // write. The current selection simply carries over, so it never resets.
    // Entries Next.js owns (such as the first page load) get the selection stamped in.
    const current = history.state as { __NA?: boolean } | null;
    if (current?.__NA) history.replaceState({ ...current, interview: state.selection }, "");
  }

  const onHistory = () => syncFromLocation("history");

  return {
    projects: scope,
    subscribe(listener) {
      if (listeners.size === 0 && typeof window !== "undefined") {
        // (Re)attach whenever this page mounts. Read the URL only if it isn't the
        // one this store already handled, so a remount keeps the current state
        // (including any notice about a broken link).
        boundPath = location.pathname;
        if (location.href !== lastSyncedHref) {
          initialHashMatched = location.hash.startsWith(HASH_PREFIX);
          syncFromLocation("initial");
        }
        window.addEventListener("popstate", onHistory);
        window.addEventListener("hashchange", onHistory);
      }
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          window.removeEventListener("popstate", onHistory);
          window.removeEventListener("hashchange", onHistory);
          boundPath = null;
        }
      };
    },
    getSnapshot: () => state,
    getServerSnapshot: () => SERVER_STATE,
    select(selection) {
      // Same answer already showing and already in the URL: nothing to do.
      if (sameSelection(selection, state.selection) && !state.notice && location.hash === hashFor(selection)) return;
      if (sameSelection(selection, state.selection)) {
        writeHistory(selection, "replace");
        emit({ selection, notice: null, source: "user" });
        return;
      }
      writeHistory(selection, "push");
      emit({ selection, notice: null, source: "user" });
    },
    selectionForProject: (slug) => memory.get(slug) ?? firstSelection(slug),
    firstSelection,
    clear() {
      const url = `${location.pathname}${location.search}`;
      history.replaceState({ interview: null }, "", url);
      lastSyncedHref = location.href;
    },
    consumeInitialHash() {
      const matched = initialHashMatched;
      initialHashMatched = false;
      return matched;
    },
  };
}

const stores = new Map<string, InterviewStore>();

/** One store per scope key, kept for the whole visit so selections aren't reset. */
export function getInterviewStore(scopeKey: string, slugs: readonly string[]): InterviewStore {
  let store = stores.get(scopeKey);
  if (!store) {
    const scope = slugs
      .map((slug) => interviewSubjects.find((p) => p.slug === slug))
      .filter((p): p is Project => Boolean(p));
    if (scope.length === 0) throw new Error(`Interview scope "${scopeKey}" has no projects`);
    store = createInterviewStore(scope);
    stores.set(scopeKey, store);
  }
  return store;
}
