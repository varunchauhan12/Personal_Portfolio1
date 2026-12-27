import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { siteUrl, STATIC_ROUTES } from "@/content/site";

/** Every public page. Empty until the site's address is known (see src/content/site.ts). */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return [];
  const paths = [...STATIC_ROUTES, ...projects.map((p) => `/work/${p.slug}`)];
  return paths.map((path) => ({
    url: `${siteUrl}${path === "/" ? "" : path}`,
    changeFrequency: path === "/resume" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
