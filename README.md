# The Open Interview

Varun Chauhan's developer portfolio: six projects, a guided interview for each, and case studies at `/work/<project>`.

Built with Next.js 16 (App Router), TypeScript and CSS Modules. No database, and no API keys are required.

## Deploying (Netlify)

Netlify detects Next.js and uses its official adapter; `netlify.toml` only pins the settings.

- Build command: `npm run build`
- Publish directory: `.next`
- Node.js: 22 (set in `netlify.toml`; 20.9 or later works)
- Environment variables (all optional, see `.env.example`): `NEXT_PUBLIC_SITE_URL` for the public address, `GITHUB_TOKEN` for the full GitHub activity on `/resume`.

## Run it locally

You need Node.js 20.9 or later.

```sh
npm install
npm run dev
```

Open http://localhost:3000. Edits reload automatically.

## Run the production build

```sh
npm run build
npm start
```

Use `PORT=4000 npm start` to serve on another port.

## Checks

```sh
npm run typecheck
npm run lint
npm run build
```

## Editing content

- `src/content/profile.ts`: name, introduction, About text, links and contact details.
- `src/content/projects.ts`: projects, interview questions and answers, case-study content. Project slugs and question ids appear in shared links, so keep them stable.
- `src/content/achievements.ts`: achievements and interests.
- `src/content/resume.ts`: facts used only by the résumé page at `/resume` (education, résumé-listed skills, the coding-profile snapshot, "How I think" and the suggested interview questions). Everything else on that page is read from the files above.
- `public/resume.pdf`: optional. When it exists, `/resume` shows a “Download PDF” button. The page works without it. Rebuild after adding or removing it.

## GitHub data on /resume (optional token)

The résumé's engineering-activity section reads public GitHub data on the server and caches it for an hour, so visitors never trigger GitHub requests themselves.

- **Without a token** (the default): public repository count, stars on original repositories, languages by each repository's main language, and recent public events.
- **With a token**: the contribution calendar, monthly contributions, active days and streaks, and languages by code size are added. Create a fine-grained personal access token on GitHub with **no extra permissions** (public data needs none) and set it where the site is built and served:

  ```sh
  GITHUB_TOKEN=github_pat_... npm run build
  GITHUB_TOKEN=github_pat_... npm start
  ```

  For local use, put `GITHUB_TOKEN=...` in `.env.local` (ignored by git). The token is only read on the server; it is never sent to the browser or logged.

If GitHub is unreachable or rate-limited, the affected widgets are left out and the GitHub profile link stays.

The coding-profile numbers are a manual snapshot in `src/content/resume.ts` with an “as of” date; update them by hand from the public Codolio profile.
