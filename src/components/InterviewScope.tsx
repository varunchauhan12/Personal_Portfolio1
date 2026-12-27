"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { getInterviewStore, type InterviewStore } from "./interview-store";

const InterviewContext = createContext<InterviewStore | null>(null);

type Props = {
  /** Stable key, e.g. "home" or "work:tywin". */
  scopeKey: string;
  /** Projects this page's interview can show, in selector order. */
  slugs: readonly string[];
  children: ReactNode;
};

/** Gives every interview control on a page (header, hero, cards, panel) one shared store. */
export function InterviewScope({ scopeKey, slugs, children }: Props) {
  const store = getInterviewStore(scopeKey, slugs);
  return <InterviewContext.Provider value={store}>{children}</InterviewContext.Provider>;
}

export function useInterviewStore() {
  const store = useContext(InterviewContext);
  if (!store) throw new Error("Interview controls must be inside <InterviewScope>");
  return store;
}

export function useInterviewState() {
  const store = useInterviewStore();
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}
