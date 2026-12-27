"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildIndex, match, normalize, type MatchResult, type Ref } from "@/content/interview-match";
import { publicProof } from "@/content/proof";
import type { InterviewQuestion, Project } from "@/content/types";
import { hashFor } from "../interview-store";
import { useInterviewState, useInterviewStore } from "../InterviewScope";
import { prefersReducedMotion } from "../motion/preference";
import { artifactFor, EvidenceView } from "./EvidenceView";
import { RevealText } from "./RevealText";
import styles from "./Conversation.module.css";

const STARTERS: (Ref & { label: string })[] = [
  { project: "sentinel-forecast", question: "contribution", label: "What did you personally build on the SIH project?" },
  { project: "tywin", question: "example-repair", label: "Show me a bug Tywin fixed." },
  { project: "course-platform", question: "demo", label: "Can I see the course platform you built?" },
];

type Turn = {
  id: number;
  /** What the visitor typed, or the reviewed question they chose. Kept in memory only. */
  asked: string | null;
  result: MatchResult | { kind: "switch"; project: string } | { kind: "notice"; text: string };
  animate: boolean;
  /** Brief "pulling up the answer" phase before an animated reply appears. */
  loading?: boolean;
  restored?: boolean;
};

/** How long the loading phase lasts. Skipped by "Show instantly", reduced motion and restored links. */
const LOAD_MS = 650;

/** Stop every animation in progress: loading phases and reveals. */
const settle = (t: Turn): Turn => (t.animate || t.loading ? { ...t, animate: false, loading: false } : t);

type CopyState = { turn: number; state: "copied" | "failed"; url: string } | null;

/** Reply to questions about rates, hiring or availability: no terms are published here. */
const CONTACT_REPLY = "For current availability and potential opportunities, you can reach Varun directly.";

const keyOf = (r: Ref) => `${r.project}/${r.question}`;

export function Conversation({ email }: { email?: string }) {
  const store = useInterviewStore();
  const state = useInterviewState();
  const subjects = store.projects;
  const index = useMemo(() => buildIndex(subjects), [subjects]);
  const subjectOf = useCallback((slug: string) => subjects.find((s) => s.slug === slug), [subjects]);
  const questionOf = useCallback(
    (r: Ref): [Project, InterviewQuestion] | null => {
      const p = subjectOf(r.project);
      const q = p?.interview.questions.find((x) => x.id === r.question);
      return p && q ? [p, q] : null;
    },
    [subjectOf],
  );

  const [turns, setTurns] = useState<Turn[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [scope, setScope] = useState<string | undefined>(undefined);
  const [instant, setInstant] = useState(false);
  const [draft, setDraft] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [openEvidence, setOpenEvidence] = useState<ReadonlySet<number>>(new Set());
  const [copy, setCopy] = useState<CopyState>(null);
  const [browseOpen, setBrowseOpen] = useState(false);
  const [browseQuery, setBrowseQuery] = useState("");
  const [newBelow, setNewBelow] = useState(false);
  const nextId = useRef(1);
  const pendingScroll = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const turnRefs = useRef(new Map<number, HTMLElement>());
  const loadTimers = useRef(new Map<number, number>());
  useEffect(() => {
    const timers = loadTimers.current;
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  const answeredTurns = turns.filter((t) => t.result.kind === "answer");
  const lastAnswer = answeredTurns.at(-1);
  const lastRef = lastAnswer && lastAnswer.result.kind === "answer" ? lastAnswer.result.ref : undefined;
  const askedKeys = answeredTurns.map((t) => (t.result.kind === "answer" ? keyOf(t.result.ref) : "")).join("|");
  const activeTurn = turns.find((t) => t.id === activeId && t.result.kind === "answer") ?? lastAnswer;
  const activeRef = activeTurn && activeTurn.result.kind === "answer" ? activeTurn.result.ref : undefined;
  const activePair = activeRef ? questionOf(activeRef) : null;

  /** Is the visitor reading the end of the conversation? Only then do we follow new answers. */
  const nearBottom = () =>
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 240 ||
    document.activeElement === inputRef.current;

  const append = useCallback(
    (turn: Omit<Turn, "id" | "animate">, opts: { animate: boolean; follow: boolean }) => {
      const id = nextId.current++;
      const loading = opts.animate && turn.result.kind !== "switch" && turn.result.kind !== "notice";
      setTurns((list) => [
        // A new question finishes any answer still loading or appearing.
        ...(list.some((t) => t.animate || t.loading) ? list.map(settle) : list),
        { ...turn, id, animate: opts.animate, loading },
      ]);
      if (loading) {
        loadTimers.current.set(
          id,
          window.setTimeout(() => {
            loadTimers.current.delete(id);
            setTurns((list) =>
              list.some((t) => t.id === id && t.loading) ? list.map((t) => (t.id === id ? { ...t, loading: false } : t)) : list,
            );
          }, LOAD_MS),
        );
      }
      if (turn.result.kind === "answer") setActiveId(id);
      if (opts.follow) {
        pendingScroll.current = id;
        setNewBelow(false);
      } else {
        setNewBelow(true);
      }
      return id;
    },
    [],
  );

  const announceResult = useCallback(
    (result: Turn["result"]) => {
      if (result.kind === "answer") {
        const pair = questionOf(result.ref);
        if (pair) setAnnouncement(`${pair[0].name}. ${pair[1].question} ${pair[1].answer}`);
      } else if (result.kind === "clarify") setAnnouncement(result.prompt);
      else if (result.kind === "suggest") setAnnouncement("I’m not sure I have that exact answer. Here are close questions.");
      else if (result.kind === "missing")
        setAnnouncement(result.reason === "rates" ? CONTACT_REPLY : "I don’t have a reviewed answer for that yet.");
    },
    [questionOf],
  );

  /** Ask a question: typed text goes through the matcher; a chosen question is answered directly. */
  const ask = useCallback(
    (input: { text: string } | { ref: Ref; label?: string }, from: "latest" | "earlier" = "latest") => {
      // Follow the new answer unless the visitor asked from an earlier turn they're reading.
      const follow = from === "latest" || nearBottom();
      const animate = !instant && !prefersReducedMotion();
      let result: MatchResult;
      let shown: string;
      if ("ref" in input) {
        const pair = questionOf(input.ref);
        if (!pair) return;
        shown = input.label ?? pair[1].question;
        result = { kind: "answer", ref: input.ref, confidence: 1, via: "match" };
      } else {
        shown = input.text.trim();
        if (!shown) return;
        result = match(shown, index, { last: lastRef, scope, asked: new Set(askedKeys.split("|")) });
      }
      append({ asked: shown, result }, { animate, follow });
      announceResult(result);
      if (result.kind === "answer") store.select({ ...result.ref, trail: [result.ref.question] });
    },
    [append, announceResult, askedKeys, index, instant, lastRef, questionOf, scope, store],
  );

  // Arriving from a shared link, a refresh, or Back/Forward: show that answer at once.
  // Our own questions change the selection too ("user"); those are already on screen.
  const lastSelection = useRef<string | null>(null);
  const pendingRestore = useRef<number | null>(null);
  const firstPending = useRef(false);
  const turnsRef = useRef(turns);
  useEffect(() => {
    turnsRef.current = turns;
  });
  useEffect(() => {
    const sel = state.selection;
    // The notice is part of the key: a broken link can resolve to the default
    // selection, which may already be showing without its explanation.
    const key = keyOf(sel);
    const seenKey = `${key}|${state.notice ?? ""}`;
    if (lastSelection.current === seenKey) return;
    // Before the store has read the URL, the selection is only the default.
    if (state.source === "initial" && window.location.hash !== hashFor(sel)) return;
    const first = lastSelection.current === null || (pendingRestore.current !== null && firstPending.current);
    firstPending.current = first;
    lastSelection.current = seenKey;
    if (state.source === "user") return;
    const restore = () => {
      const existing = [...turnsRef.current].reverse().find((t) => t.result.kind === "answer" && keyOf(t.result.ref) === key);
      if (existing) {
        setActiveId(existing.id);
        turnRefs.current.get(existing.id)?.scrollIntoView({ block: "nearest" });
        if (state.notice && !turnsRef.current.some((t) => t.result.kind === "notice" && t.result.text === state.notice)) {
          append({ asked: null, result: { kind: "notice", text: state.notice } }, { animate: false, follow: false });
        }
      } else {
        append(
          { asked: questionOf(sel)?.[1].question ?? null, result: { kind: "answer", ref: sel, confidence: 1, via: "match" }, restored: true },
          { animate: false, follow: !first },
        );
        if (first && state.notice) append({ asked: null, result: { kind: "notice", text: state.notice } }, { animate: false, follow: false });
        if (first) setNewBelow(false);
      }
      if (!first) announceResult({ kind: "answer", ref: sel, confidence: 1, via: "match" });
    };
    // Scheduled, not run inline: the restore renders new turns. Only the newest
    // state is restored, so two updates in one frame can't add the answer twice.
    // (Not cancelled on cleanup: a later, deduplicated run would never reschedule it.)
    if (pendingRestore.current !== null) cancelAnimationFrame(pendingRestore.current);
    pendingRestore.current = requestAnimationFrame(() => {
      pendingRestore.current = null;
      restore();
    });
  }, [state, append, announceResult, questionOf]);

  // A case study can open the interview scoped to its project (?project=slug).
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("project");
    if (!slug || !subjects.some((s) => s.slug === slug)) return;
    const frame = requestAnimationFrame(() => setScope(slug));
    return () => cancelAnimationFrame(frame);
  }, [subjects]);

  // Follow the new turn only if the visitor was already at the end.
  useEffect(() => {
    const id = pendingScroll.current;
    if (id === null) return;
    pendingScroll.current = null;
    const el = turnRefs.current.get(id);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const composer = document.getElementById("interview-composer")?.getBoundingClientRect().height ?? 0;
    if (rect.top < 80 || rect.bottom > window.innerHeight - composer - 16) {
      el.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  }, [turns]);

  useEffect(() => {
    if (!newBelow) return;
    const onScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 240) setNewBelow(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [newBelow]);

  const finishAll = () => setTurns((list) => (list.some((t) => t.animate || t.loading) ? list.map(settle) : list));

  const switchScope = (slug: string | undefined) => {
    setScope(slug);
    if (slug) append({ asked: null, result: { kind: "switch", project: slug } }, { animate: false, follow: nearBottom() });
  };

  const startOver = () => {
    setTurns([]);
    setActiveId(null);
    setOpenEvidence(new Set());
    setCopy(null);
    setScope(undefined);
    lastSelection.current = null;
    store.clear();
    window.scrollTo({ top: 0, behavior: "instant" });
    inputRef.current?.focus({ preventScroll: true });
  };

  const copyLink = async (turnId: number, ref: Ref) => {
    // Only the canonical, reviewed question goes into a link; never the visitor's wording.
    const url = `${location.origin}/interview${hashFor(ref)}`;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(url);
      setCopy({ turn: turnId, state: "copied", url });
      setAnnouncement("Link to this answer copied.");
    } catch {
      setCopy({ turn: turnId, state: "failed", url });
      setAnnouncement("Couldn’t copy automatically. The link is shown below the answer.");
    }
  };

  const browseList = useMemo(() => {
    const terms = normalize(browseQuery).split(" ").filter(Boolean);
    return subjects
      .map((s) => ({
        subject: s,
        questions: s.interview.questions.filter((q) => {
          if (q.retired) return false;
          if (!terms.length) return true;
          const hay = normalize([s.name, ...(s.aliases ?? []), q.question, q.topic ?? "", ...(q.aliases ?? [])].join(" ")).split(" ");
          // Every typed word must start a word in the question, its aliases or its project.
          return terms.every((t) => hay.some((w) => w.startsWith(t)));
        }),
      }))
      .filter((g) => g.questions.length);
  }, [browseQuery, subjects]);

  const refButton = (r: Ref, label?: string) => {
    const pair = questionOf(r);
    if (!pair) return null;
    return (
      <button
        type="button"
        className={styles.prompt}
        onClick={() => {
          ask({ ref: r, label });
          // The welcome (and this button) disappears; keep keyboard users in the question box.
          inputRef.current?.focus({ preventScroll: true });
        }}
      >
        <span className={`tone-${pair[0].tone} ${styles.promptDot}`} aria-hidden="true" />
        <span>{label ?? pair[1].question}</span>
        <span className={`label ${styles.promptProject}`}>{pair[0].name}</span>
      </button>
    );
  };

  return (
    <div className={styles.layout} data-has-evidence={activePair ? "" : undefined}>
      <section className={`on-dark ${styles.conversation}`} aria-labelledby="interview-title">
        <div className={styles.top}>
          <Link href="/" className={styles.back}>
            <span className="arrow arrow-left" aria-hidden="true">←</span> Back to portfolio
          </Link>
          <p className={`label ${styles.mechanism}`}>Guided interview · Answers matched from Varun’s portfolio</p>
        </div>

        <div className={styles.intro}>
          <h1 id="interview-title" className={styles.title}>
            What would you like to know about my work?
          </h1>
          <p className={styles.explain}>
            Type a question or pick one. Answers are written by me in advance and matched to your question on this page;
            nothing you type is sent anywhere.
          </p>
          <ul className={styles.starters} aria-label="Suggested questions">
            {STARTERS.map((r) => (
              <li key={keyOf(r)}>{refButton(r, r.label)}</li>
            ))}
          </ul>
        </div>

        <div className={styles.tools}>
          <div className={styles.scopes} role="group" aria-label="Ask about">
            <button type="button" className={styles.scope} aria-pressed={!scope} onClick={() => switchScope(undefined)}>
              All
            </button>
            {subjects.map((s) => (
              <button
                key={s.slug}
                type="button"
                className={`tone-${s.tone} ${styles.scope}`}
                aria-pressed={scope === s.slug}
                onClick={() => switchScope(scope === s.slug ? undefined : s.slug)}
              >
                <span className={styles.scopeDot} aria-hidden="true" />
                {s.name}
              </button>
            ))}
          </div>
          <div className={styles.toolActions}>
            <button
              type="button"
              className={styles.tool}
              aria-expanded={browseOpen}
              aria-controls="browse-questions"
              id="browse-toggle"
              onClick={() => {
                const opening = !browseOpen;
                setBrowseOpen(opening);
                if (opening) requestAnimationFrame(() => document.getElementById("browse-search")?.focus());
              }}
            >
              Browse all questions
            </button>
            {turns.length > 0 && (
              <button type="button" className={styles.tool} onClick={startOver}>
                Start over
              </button>
            )}
          </div>
        </div>

        <div
          id="browse-questions"
          className={styles.browse}
          hidden={!browseOpen}
          onKeyDown={(e) => {
            if (e.key !== "Escape") return;
            setBrowseOpen(false);
            document.getElementById("browse-toggle")?.focus();
          }}
        >
          <label className={`label ${styles.browseLabel}`} htmlFor="browse-search">
            Search questions
          </label>
          <input
            id="browse-search"
            className={styles.browseInput}
            type="search"
            value={browseQuery}
            onChange={(e) => setBrowseQuery(e.target.value)}
            placeholder="e.g. tests, SIH, demo"
            autoComplete="off"
          />
          <div className={styles.browseGroups}>
            {browseList.map((g) => (
              <div key={g.subject.slug} className={styles.browseGroup}>
                <p className={`label ${styles.browseProject}`}>{g.subject.name}</p>
                <ul>
                  {g.questions.map((q) => (
                    <li key={q.id}>
                      <button
                        type="button"
                        className={styles.browseItem}
                        onClick={() => {
                          setBrowseOpen(false);
                          ask({ ref: { project: g.subject.slug, question: q.id } });
                          inputRef.current?.focus({ preventScroll: true });
                        }}
                      >
                        {q.question}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {browseList.length === 0 && <p className={styles.browseEmpty}>No questions match those words.</p>}
          </div>
        </div>

        <ol className={styles.turns} aria-label="Conversation">
          {turns.map((turn) => {
            const register = (el: HTMLElement | null) => {
              if (el) turnRefs.current.set(turn.id, el);
              else turnRefs.current.delete(turn.id);
            };
            const r = turn.result;
            if (r.kind === "switch" || r.kind === "notice") {
              const s = r.kind === "switch" ? subjectOf(r.project) : undefined;
              return (
                <li key={turn.id} ref={register} className={styles.system}>
                  <p className="label">{s ? `Now asking about ${s.name}` : r.kind === "notice" ? r.text : ""}</p>
                  {s && (
                    <ul className={styles.options}>
                      {s.interview.openers.map((id) => (
                        <li key={id}>{refButton({ project: s.slug, question: id })}</li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            }
            return (
              <li key={turn.id} ref={register} className={styles.turn}>
                {turn.asked && (
                  <p className={styles.visitor}>
                    <span className="visually-hidden">You asked: </span>
                    {turn.asked}
                  </p>
                )}
                {turn.loading ? (
                  <LoadingTurn
                    project={r.kind === "answer" ? questionOf(r.ref)?.[0] : undefined}
                    onFinish={() => setTurns((list) => list.map((t) => (t.id === turn.id ? settle(t) : t)))}
                  />
                ) : r.kind === "answer" ? (
                  <AnswerTurn
                    turn={turn}
                    ref_={r.ref}
                    active={activeTurn?.id === turn.id}
                    pair={questionOf(r.ref)}
                    evidenceOpen={openEvidence.has(turn.id)}
                    onToggleEvidence={() =>
                      setOpenEvidence((set) => {
                        const next = new Set(set);
                        if (next.has(turn.id)) next.delete(turn.id);
                        else next.add(turn.id);
                        return next;
                      })
                    }
                    onActivate={() => {
                      setActiveId(turn.id);
                      if (state.selection.project !== r.ref.project || state.selection.question !== r.ref.question) {
                        store.select({ ...r.ref, trail: [r.ref.question] });
                      }
                    }}
                    onFinish={() =>
                      setTurns((list) =>
                        list.some((t) => t.id === turn.id && (t.animate || t.loading))
                          ? list.map((t) => (t.id === turn.id ? settle(t) : t))
                          : list,
                      )
                    }
                    onAsk={(ref) => ask({ ref }, turn.id === turns.at(-1)?.id ? "latest" : "earlier")}
                    onCopy={() => copyLink(turn.id, r.ref)}
                    copy={copy?.turn === turn.id ? copy : null}
                  />
                ) : (
                  <div className={styles.reply}>
                    {r.kind === "clarify" && <p className={styles.replyText}>{r.prompt}</p>}
                    {r.kind === "suggest" && (
                      <p className={styles.replyText}>
                        I’m not sure I have that exact answer, so I won’t guess. Did you mean one of these?
                      </p>
                    )}
                    {r.kind === "missing" && (
                      <p className={styles.replyText}>
                        {r.reason === "rates"
                          ? CONTACT_REPLY
                          : "I don’t have a reviewed answer for that yet. Try one of these, or ask me directly."}
                      </p>
                    )}
                    {r.options.length > 0 && (
                      <ul className={styles.options}>
                        {r.options.map((o) => (
                          <li key={keyOf(o)}>{refButton(o)}</li>
                        ))}
                      </ul>
                    )}
                    {r.kind === "missing" && email && (
                      <a className={styles.action} href={`mailto:${email}`}>
                        Email Varun <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        {newBelow && (
          <button
            type="button"
            className={styles.newBelow}
            onClick={() => {
              setNewBelow(false);
              const last = turns.at(-1);
              if (last) turnRefs.current.get(last.id)?.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "auto" : "smooth" });
            }}
          >
            New answer below <span aria-hidden="true">↓</span>
          </button>
        )}

        <form
          id="interview-composer"
          className={styles.composer}
          onSubmit={(e) => {
            e.preventDefault();
            const text = draft;
            setDraft("");
            ask({ text });
          }}
        >
          <label htmlFor="interview-input" className="visually-hidden">
            Ask a question about Varun’s work
          </label>
          <input
            id="interview-input"
            ref={inputRef}
            className={styles.input}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={scope ? `Ask about ${subjectOf(scope)?.name}…` : "Ask about a project, my role, skills or decisions…"}
            autoComplete="off"
            enterKeyHint="send"
            maxLength={200}
          />
          <button type="submit" className={styles.send} disabled={!draft.trim()}>
            Send <span aria-hidden="true">↵</span>
          </button>
          <label className={styles.instant}>
            <input
              type="checkbox"
              checked={instant}
              onChange={(e) => {
                setInstant(e.target.checked);
                if (e.target.checked) finishAll();
              }}
            />
            Show answers instantly
          </label>
        </form>

        <p className="visually-hidden" aria-live="polite">
          {announcement}
        </p>
      </section>

      <aside className={`${activePair ? `tone-${activePair[0].tone}` : ""} ${styles.evidencePanel}`} aria-label="Evidence">
        <div className={styles.evidenceSticky}>
          {activePair && activeTurn?.loading ? (
            <EvidenceSkeleton name={activePair[0].name} />
          ) : activePair ? (
            <EvidenceView key={keyOf(activeRef!)} project={activePair[0]} question={activePair[1]} />
          ) : (
            <div className={styles.evidenceEmpty}>
              <p className="label">Evidence</p>
              <p>The report, screenshot, demo or diagram behind each answer appears here.</p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

type AnswerProps = {
  turn: Turn;
  ref_: Ref;
  active: boolean;
  pair: [Project, InterviewQuestion] | null;
  evidenceOpen: boolean;
  onToggleEvidence: () => void;
  onActivate: () => void;
  onFinish: () => void;
  onAsk: (ref: Ref) => void;
  onCopy: () => void;
  copy: CopyState;
};

function AnswerTurn({ turn, ref_, active, pair, evidenceOpen, onToggleEvidence, onActivate, onFinish, onAsk, onCopy, copy }: AnswerProps) {
  if (!pair) return null;
  const [project, question] = pair;
  const artifact = artifactFor(project, question);
  const video = publicProof(project.links).find((p) => p.kind === "video");
  const reportLink = "link" in artifact && artifact.link ? artifact.link : question.evidence;
  const followUps = (question.followUps ?? []).slice(0, 2);
  const evidenceId = `evidence-${turn.id}`;
  const showVideoLink = video && artifact.kind !== "video";

  return (
    <article
      className={`tone-${project.tone} ${styles.answer}`}
      data-active={active || undefined}
      data-revealing={turn.animate || undefined}
      aria-label={`${project.name}: ${question.question}`}
    >
      <p className={styles.answerMeta}>
        <span className={styles.answerDot} aria-hidden="true" />
        <span className="label">{project.name}</span>
        {question.topic && <span className={`label ${styles.answerTopic}`}>{question.topic}</span>}
        {turn.restored && <span className={`label ${styles.answerTopic}`}>From a shared link</span>}
      </p>
      <RevealText text={question.answer} animate={turn.animate} onDone={onFinish} />
      {turn.animate && (
        <button type="button" className={styles.instantButton} onClick={onFinish}>
          Show instantly
        </button>
      )}

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.evidenceToggle}
          aria-expanded={evidenceOpen}
          aria-controls={evidenceId}
          onClick={onToggleEvidence}
        >
          Evidence: {artifact.title}
          <span aria-hidden="true" className={styles.chevron} />
        </button>
        {!active && (
          <button type="button" className={`${styles.action} ${styles.showEvidence}`} onClick={onActivate}>
            Show evidence
          </button>
        )}
        {reportLink && (
          <a className={styles.action} href={reportLink.href} target="_blank" rel="noopener noreferrer">
            {/report|brief/i.test(reportLink.href) ? "Show the report" : reportLink.label}
            <span className="visually-hidden"> (opens in a new tab)</span>
            <span aria-hidden="true"> ↗</span>
          </a>
        )}
        {showVideoLink && (
          <a className={styles.action} href={video.href} target="_blank" rel="noopener noreferrer">
            Watch the demo<span className="visually-hidden"> (opens in a new tab)</span>
            <span aria-hidden="true"> ↗</span>
          </a>
        )}
        {project.slug !== "about" && (
          <Link className={styles.action} href={`/work/${project.slug}`}>
            Go deeper <span aria-hidden="true">→</span>
            <span className="visually-hidden">: {project.name} case study</span>
          </Link>
        )}
        <button type="button" className={styles.action} onClick={onCopy} data-state={copy?.state}>
          {copy?.state === "copied" ? "✓ Link copied" : "Copy link to this answer"}
        </button>
      </div>
      {copy?.state === "failed" && (
        <p className={styles.fallback}>
          <label className="label" htmlFor={`copy-${turn.id}`}>
            Copy this link
          </label>
          <input id={`copy-${turn.id}`} readOnly value={copy.url} onFocus={(e) => e.currentTarget.select()} />
        </p>
      )}

      {/* On small screens the evidence sits directly below its answer. */}
      <div id={evidenceId} className={styles.inlineEvidence} hidden={!evidenceOpen}>
        {evidenceOpen && <EvidenceView project={project} question={question} />}
      </div>

      {followUps.length > 0 && !turn.animate && (
        <div className={styles.next}>
          <p className={`label ${styles.nextLabel}`}>Ask next</p>
          <ul className={styles.options}>
            {followUps.map((id) => {
              const q = project.interview.questions.find((x) => x.id === id);
              return q ? (
                <li key={id}>
                  <button type="button" className={styles.prompt} onClick={() => onAsk({ project: ref_.project, question: id })}>
                    <span>{q.question}</span>
                    <span aria-hidden="true">↓</span>
                  </button>
                </li>
              ) : null;
            })}
          </ul>
        </div>
      )}
    </article>
  );
}

/** Shown for a moment before an animated reply: a tinted card with shimmering lines. */
function LoadingTurn({ project, onFinish }: { project?: Project; onFinish: () => void }) {
  return (
    <div className={`${project ? `tone-${project.tone}` : ""} ${styles.loading}`}>
      <p className={styles.loadingMeta} aria-hidden="true">
        <span className={styles.loadingDot} />
        <span className="label">{project ? `Pulling up the answer · ${project.name}` : "Pulling up the answer"}</span>
      </p>
      <div className={styles.loadingLines} aria-hidden="true">
        <span style={{ width: "94%" }} />
        <span style={{ width: "81%" }} />
        <span style={{ width: "58%" }} />
      </div>
      <span className={styles.loadingBar} aria-hidden="true" />
      <button type="button" className={styles.instantButton} onClick={onFinish}>
        Show instantly
      </button>
    </div>
  );
}

function EvidenceSkeleton({ name }: { name: string }) {
  return (
    <div className={styles.evidenceSkeleton} aria-hidden="true">
      <p className="label">Evidence · {name}</p>
      <span className={styles.skeletonTitle} />
      <span className={styles.skeletonBlock} />
      <span className={styles.skeletonLine} />
      <span className={styles.skeletonLine} style={{ width: "62%" }} />
    </div>
  );
}
