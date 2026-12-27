import fs from "node:fs";
import path from "node:path";
import { safeHref } from "./links";

/**
 * Server-only. Returns the link if it's an https URL, or a site path whose file
 * exists in /public. The page is static, so rebuild after adding the file.
 */
export function existingPublicHref(href: string | undefined): string | undefined {
  const safe = safeHref(href);
  if (!safe || !safe.startsWith("/")) return safe;
  const file = path.join(process.cwd(), "public", decodeURIComponent(safe.split(/[?#]/)[0]));
  return fs.existsSync(file) ? safe : undefined;
}
