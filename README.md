# The Open Interview

Varun Chauhan's developer portfolio: six projects, a guided interview for each, and case studies at `/work/<project>`.

Built with Next.js 16 (App Router), TypeScript and CSS Modules. No backend, database or API keys.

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
- `public/resume.pdf`: the Résumé link appears only when this file exists.
