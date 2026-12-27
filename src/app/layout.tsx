import type { Metadata } from "next";
import { Anton, Caveat, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { MotionController } from "@/components/motion/MotionController";
import { MOTION_BOOT_SCRIPT } from "@/components/motion/preference";
import { profile } from "@/content/profile";
import { ogImages, siteUrl, twitterImages } from "@/content/site";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const plexSans = IBM_Plex_Sans({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-plex-sans",
});
const plexMono = IBM_Plex_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-plex-mono",
});
const caveat = Caveat({ weight: ["500", "700"], subsets: ["latin"], variable: "--font-caveat" });

const description = `${profile.headline} ${profile.currently}`;

export const metadata: Metadata = {
  // Absolute URLs for social previews and canonicals, only once the public address is known.
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  alternates: { canonical: "/" },
  title: `${profile.name} · ${profile.role}`,
  description,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: profile.links.github }],
  creator: profile.name,
  openGraph: {
    title: `${profile.name} · ${profile.role}`,
    description,
    type: "website",
    siteName: profile.name,
    locale: "en_IN",
    url: "/",
    ...ogImages,
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} · ${profile.role}`,
    description,
    ...twitterImages,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${plexSans.variable} ${plexMono.variable} ${caveat.variable}`}
      // The boot script below sets data-reduce-motion on <html> before first paint,
      // as Next.js documents for pre-paint client preferences. Only <html> is exempt.
      suppressHydrationWarning
      // Smooth scrolling is for in-page links only; Next.js skips it on route changes.
      data-scroll-behavior="smooth"
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_BOOT_SCRIPT }} />
      </head>
      <body>
        {/* Back to top lands here; it takes focus without scrolling or a visible ring. */}
        <span id="top" tabIndex={-1} className="top-anchor" />
        {children}
        <MotionController />
      </body>
    </html>
  );
}
