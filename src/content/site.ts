/**
 * The public address of the site, for canonical URLs, social previews, the
 * sitemap and robots.txt. Never localhost:
 *
 * 1. NEXT_PUBLIC_SITE_URL, set to the production domain once it exists.
 * 2. URL, which Netlify sets to the site's main address during its builds.
 * 3. Otherwise undefined: absolute URLs are left out rather than guessed.
 */
function clean(value: string | undefined): string | undefined {
  const raw = value?.trim();
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || ["localhost", "127.0.0.1"].includes(url.hostname)) return undefined;
    return url.origin + url.pathname.replace(/\/+$/, "");
  } catch {
    return undefined;
  }
}

export const siteUrl: string | undefined = clean(process.env.NEXT_PUBLIC_SITE_URL) ?? clean(process.env.URL);

/** Public routes, for the sitemap. Case studies are added from projects.ts. */
export const STATIC_ROUTES = ["/", "/interview", "/resume"] as const;

/**
 * The social preview (public/og-image.png). Only referenced once the site's
 * address is known, so a preview never points at localhost. Pages that set
 * their own openGraph block replace the inherited one, so they spread this in.
 */
const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Varun Chauhan, full-stack developer and applied AI. Name in large type on cream with a lime highlight.",
};

export const ogImages = siteUrl ? { images: [OG_IMAGE] } : {};
export const twitterImages = siteUrl ? { images: [OG_IMAGE.url] } : {};
