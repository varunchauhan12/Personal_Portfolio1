import { safeHref } from "./links";
import type { ProofKind, ProofLink } from "./types";

const DEFAULT_LABELS: Record<ProofKind, string> = {
  video: "Watch demo",
  live: "Open live app",
  report: "Read the run report",
  repo: "View source",
};

export type PublicProof = { kind: ProofKind; label: string; href: string; embed?: string };

/** Build a player URL from a supplied video link. Returns undefined for unknown hosts. */
export function embedUrlFor(href: string): string | undefined {
  try {
    const url = new URL(href);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtube.com" && url.searchParams.get("v")) {
      return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(url.searchParams.get("v")!)}`;
    }
    if (host === "youtu.be" && url.pathname.length > 1) {
      return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(url.pathname.slice(1))}`;
    }
    const loom = url.pathname.match(/^\/share\/([a-f0-9]+)$/);
    if (host === "loom.com" && loom) return `https://www.loom.com/embed/${loom[1]}`;
  } catch {
    // fall through
  }
  return undefined;
}

/** Only links that are valid and publicly reachable, in the order given. */
export function publicProof(links: ProofLink[]): PublicProof[] {
  return links.flatMap((link) => {
    const href = safeHref(link.href);
    if (!href || link.hidden || !href.startsWith("https://")) return [];
    return [
      {
        kind: link.kind,
        label: link.label ?? DEFAULT_LABELS[link.kind],
        href,
        embed: link.kind === "video" ? embedUrlFor(href) : undefined,
      },
    ];
  });
}
