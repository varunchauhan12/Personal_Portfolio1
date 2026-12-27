import "server-only";

/**
 * Public GitHub data for /resume, fetched on the server and cached.
 *
 * - Without a token: the REST API (60 requests an hour per IP) gives the
 *   profile, the public repositories and the recent public events feed.
 * - With GITHUB_TOKEN set: the GraphQL API also gives the contribution
 *   calendar for the last year. A token with no extra scopes is enough for
 *   public contributions. It is read here only and never sent to the browser.
 *
 * Every successful response is cached for an hour (Next.js stores only 200
 * responses), so visitors never trigger a request each. Each widget is
 * loaded on its own: if one call fails, only that widget is left out.
 */

const REVALIDATE_SECONDS = 3600;
const TIMEOUT_MS = 8000;

const API = "https://api.github.com";

function token() {
  const value = process.env.GITHUB_TOKEN?.trim();
  return value ? value : undefined;
}

export type LanguageShare = { name: string; value: number; share: number };

export type RecentEvent = {
  id: string;
  kind: "push" | "pull-request" | "create" | "release" | "issue" | "review" | "public" | "fork";
  summary: string;
  repo: string;
  repoUrl: string;
  date: string;
};

export type ContributionDay = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };

export type ContributionCalendar = {
  total: number;
  from: string;
  to: string;
  /** Weeks start on Sunday, as GitHub draws them. */
  weeks: ContributionDay[][];
  months: { month: string; count: number }[];
  activeDays: number;
  longestStreak: number;
  currentStreak: number;
  byType: { commits: number; pullRequests: number; reviews: number; issues: number; repositories: number; private: number };
};

export type GitHubActivity = {
  login: string;
  profileUrl: string;
  /** When the newest data in this set was fetched from GitHub (ISO). */
  fetchedAt?: string;
  overview?: { publicRepos: number; originalRepos: number; forks: number; stars: number };
  languages?: { basis: "bytes" | "primary"; repoCount: number; items: LanguageShare[] };
  recent?: RecentEvent[];
  calendar?: ContributionCalendar;
};

type Fetched<T> = { data: T; date: number };

class GitHubError extends Error {
  constructor(
    readonly status: number,
    readonly rateLimited: boolean,
  ) {
    super(`GitHub responded ${status}${rateLimited ? " (rate limited)" : ""}`);
  }
}

async function request<T>(path: string, init: { method?: "GET" | "POST"; body?: string; auth: boolean }): Promise<Fetched<T>> {
  const auth = init.auth ? token() : undefined;
  const res = await fetch(`${API}${path}`, {
    method: init.method ?? "GET",
    body: init.body,
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "varun-chauhan-portfolio",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(auth ? { Authorization: `Bearer ${auth}` } : {}),
    },
    cache: "force-cache",
    next: { revalidate: REVALIDATE_SECONDS, tags: ["github"] },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) {
    const limited = (res.status === 403 || res.status === 429) && res.headers.get("x-ratelimit-remaining") === "0";
    throw new GitHubError(res.status, limited || res.status === 429);
  }
  const date = Date.parse(res.headers.get("date") ?? "");
  return { data: (await res.json()) as T, date: Number.isFinite(date) ? date : Date.now() };
}

/** Never log the token or response bodies; the status is enough to diagnose. */
function warn(what: string, error: unknown) {
  const reason = error instanceof GitHubError ? error.message : error instanceof Error ? error.name : "unknown error";
  console.warn(`[resume] GitHub ${what} unavailable: ${reason}`);
}

type RestUser = { login: string; html_url: string; public_repos: number };
type RestRepo = { name: string; fork: boolean; archived: boolean; stargazers_count: number; language: string | null; html_url: string };
type RestEvent = {
  id: string;
  type: string;
  created_at: string;
  repo: { name: string };
  payload: {
    action?: string;
    ref?: string | null;
    ref_type?: string;
    pull_request?: { merged?: boolean; number?: number; title?: string };
    issue?: { number?: number };
    release?: { name?: string | null; tag_name?: string };
  };
};

export function loginFrom(profileUrl: string | undefined): string | undefined {
  if (!profileUrl) return undefined;
  try {
    const url = new URL(profileUrl);
    if (url.hostname !== "github.com") return undefined;
    const login = url.pathname.split("/").filter(Boolean)[0];
    return login && /^[A-Za-z0-9-]{1,39}$/.test(login) ? login : undefined;
  } catch {
    return undefined;
  }
}

function summarize(e: RestEvent): RecentEvent | null {
  const repo = e.repo.name;
  const base = { id: e.id, repo, repoUrl: `https://github.com/${repo}`, date: e.created_at };
  const branch = e.payload.ref?.replace(/^refs\/heads\//, "");
  switch (e.type) {
    case "PushEvent":
      return { ...base, kind: "push", summary: branch ? `Pushed to ${branch}` : "Pushed code" };
    case "PullRequestEvent": {
      const n = e.payload.pull_request?.number;
      const action =
        e.payload.action === "closed" ? (e.payload.pull_request?.merged ? "Merged" : "Closed") : e.payload.action === "opened" ? "Opened" : "Updated";
      return { ...base, kind: "pull-request", summary: `${action} pull request${n ? ` #${n}` : ""}` };
    }
    case "CreateEvent":
      if (e.payload.ref_type === "repository") return { ...base, kind: "create", summary: "Created the repository" };
      if (e.payload.ref_type === "branch") return { ...base, kind: "create", summary: `Created branch ${e.payload.ref ?? ""}`.trim() };
      return null;
    case "ReleaseEvent":
      return { ...base, kind: "release", summary: `Published ${e.payload.release?.name || e.payload.release?.tag_name || "a release"}` };
    case "IssuesEvent":
      return { ...base, kind: "issue", summary: `${e.payload.action === "opened" ? "Opened" : "Updated"} an issue` };
    case "PullRequestReviewEvent":
      return { ...base, kind: "review", summary: "Reviewed a pull request" };
    case "PublicEvent":
      return { ...base, kind: "public", summary: "Made the repository public" };
    case "ForkEvent":
      return { ...base, kind: "fork", summary: "Forked the repository" };
    default:
      // Stars and other non-engineering events are left out.
      return null;
  }
}

async function repositories(login: string): Promise<Fetched<RestRepo[]>> {
  const all: RestRepo[] = [];
  let date = 0;
  for (let page = 1; page <= 3; page++) {
    const res = await request<RestRepo[]>(`/users/${login}/repos?type=owner&per_page=100&page=${page}`, { auth: true });
    all.push(...res.data);
    date = Math.max(date, res.date);
    if (res.data.length < 100) break;
  }
  return { data: all, date };
}

const CALENDAR_QUERY = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      startedAt
      endedAt
      totalCommitContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      totalIssueContributions
      totalRepositoryContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
    repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false) {
      totalCount
      nodes { languages(first: 10, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name } } } }
    }
  }
}`;

type GraphResponse = {
  data?: {
    user: {
      contributionsCollection: {
        startedAt: string;
        endedAt: string;
        totalCommitContributions: number;
        totalPullRequestContributions: number;
        totalPullRequestReviewContributions: number;
        totalIssueContributions: number;
        totalRepositoryContributions: number;
        restrictedContributionsCount: number;
        contributionCalendar: {
          totalContributions: number;
          weeks: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }[];
        };
      };
      repositories: { totalCount: number; nodes: { languages: { edges: { size: number; node: { name: string } }[] } }[] };
    } | null;
  };
  errors?: unknown[];
};

const LEVELS: Record<string, ContributionDay["level"]> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

/** Streaks and active days, computed only from the calendar's own days. */
export function streaks(days: ContributionDay[]) {
  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  // The current streak may continue today even if today has no contributions yet.
  let i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i--;
  let current = 0;
  for (; i >= 0 && days[i].count > 0; i--) current++;
  return { longest, current, active: days.filter((d) => d.count > 0).length };
}

type Collection = NonNullable<NonNullable<GraphResponse["data"]>["user"]>["contributionsCollection"];

function toCalendar(c: Collection): ContributionCalendar {
  const weeks = c.contributionCalendar.weeks.map((w) =>
    w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, level: LEVELS[d.contributionLevel] ?? 0 })),
  );
  const days = weeks.flat();
  const monthMap = new Map<string, number>();
  for (const d of days) monthMap.set(d.date.slice(0, 7), (monthMap.get(d.date.slice(0, 7)) ?? 0) + d.count);
  const s = streaks(days);
  return {
    total: c.contributionCalendar.totalContributions,
    from: days[0]?.date ?? c.startedAt.slice(0, 10),
    to: days.at(-1)?.date ?? c.endedAt.slice(0, 10),
    weeks,
    months: [...monthMap].map(([month, count]) => ({ month, count })),
    activeDays: s.active,
    longestStreak: s.longest,
    currentStreak: s.current,
    byType: {
      commits: c.totalCommitContributions,
      pullRequests: c.totalPullRequestContributions,
      reviews: c.totalPullRequestReviewContributions,
      issues: c.totalIssueContributions,
      repositories: c.totalRepositoryContributions,
      private: c.restrictedContributionsCount,
    },
  };
}

function shares(counts: Map<string, number>): LanguageShare[] {
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  if (!total) return [];
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value, share: value / total }));
}

export async function getGitHubActivity(profileUrl: string | undefined): Promise<GitHubActivity | null> {
  const login = loginFrom(profileUrl);
  if (!login) return null;
  const result: GitHubActivity = { login, profileUrl: `https://github.com/${login}` };
  const dates: number[] = [];

  const [user, repos, events, graph] = await Promise.allSettled([
    request<RestUser>(`/users/${login}`, { auth: true }),
    repositories(login),
    request<RestEvent[]>(`/users/${login}/events/public?per_page=100`, { auth: true }),
    token()
      ? request<GraphResponse>("/graphql", { method: "POST", body: JSON.stringify({ query: CALENDAR_QUERY, variables: { login } }), auth: true })
      : Promise.reject(new Error("no token")),
  ]);

  if (repos.status === "fulfilled") {
    const own = repos.value.data;
    const original = own.filter((r) => !r.fork);
    dates.push(repos.value.date);
    result.overview = {
      publicRepos: user.status === "fulfilled" ? user.value.data.public_repos : own.length,
      originalRepos: original.length,
      forks: own.length - original.length,
      stars: original.reduce((sum, r) => sum + r.stargazers_count, 0),
    };
    const primary = new Map<string, number>();
    for (const r of original) if (r.language) primary.set(r.language, (primary.get(r.language) ?? 0) + 1);
    const items = shares(primary);
    if (items.length) result.languages = { basis: "primary", repoCount: original.filter((r) => r.language).length, items };
  } else warn("repositories", repos.reason);
  if (user.status === "fulfilled") dates.push(user.value.date);
  else warn("profile", user.reason);

  if (events.status === "fulfilled") {
    dates.push(events.value.date);
    const items = events.value.data.map(summarize).filter((e): e is RecentEvent => e !== null);
    if (items.length) result.recent = items.slice(0, 8);
  } else warn("events", events.reason);

  if (graph.status === "fulfilled") {
    const u = graph.value.data.data?.user;
    if (u && !graph.value.data.errors?.length) {
      dates.push(graph.value.date);
      result.calendar = toCalendar(u.contributionsCollection);
      // With a token, measure languages by code size instead of one language per repository.
      const bytes = new Map<string, number>();
      for (const node of u.repositories.nodes) for (const e of node.languages.edges) bytes.set(e.node.name, (bytes.get(e.node.name) ?? 0) + e.size);
      const items = shares(bytes);
      if (items.length) result.languages = { basis: "bytes", repoCount: u.repositories.totalCount, items };
    } else console.warn("[resume] GitHub contribution calendar unavailable: GraphQL returned errors");
  } else if (token()) warn("contribution calendar", graph.reason);

  if (dates.length) result.fetchedAt = new Date(Math.max(...dates)).toISOString();
  return result.overview || result.recent || result.calendar ? result : { login, profileUrl: result.profileUrl };
}
