# Hashem Buzer: portfolio

A one-page bilingual portfolio with a résumé page for each role, built with Astro, React islands and Three.js. English is at `/`, Arabic (right to left) at `/ar/`, and the résumés at `/resume/<role>/` and `/ar/resume/<role>/`.

Live: TODO: add the live URL after the first Vercel deploy.

## How do I run it?

You need [Bun](https://bun.sh) 1.4 or newer and Git.

```bash
git clone https://github.com/Hashem-Buzer/portfolio-2026.git
cd portfolio-2026
bun install
bun run dev        # http://localhost:4321
```

Other commands:

| Command | What it does |
|---|---|
| `bun run build` | Type-checks (`astro check`), then builds the static site into `dist/` |
| `bun run preview` | Serves the build at http://localhost:4321 |
| `bun run test` | Unit tests for the content and résumé data (`bun test`) |
| `bun run smoke [URL]` | Opens every built page and checks status 200, a title and no broken local links. Default URL: http://localhost:4321 |
| `bun run test:e2e` | Day 7 axe tests (WCAG 2.2 A and AA) on every built page. Needs `bunx playwright install chromium` once. Set `BASE_URL` to test a live site |
| `bun run check` | Biome lint and format, plus the design-token check |

## What does it need?

- No environment variables and no secrets. The site is fully static and has no server code.
- Fonts load from Google Fonts and Fontshare at runtime.
- All text lives in `src/content.js`. Lines marked TODO need real details.
- A Git hook (Lefthook) runs Biome on staged files before each commit.

## How does it deploy?

- Vercel builds it with `bun install` and `bun run build`, as set in `vercel.json`. The same file sets the security headers.
- With the Vercel project connected to this GitHub repo, a merge into the production branch deploys it, and each pull request gets its own preview URL. TODO: confirm the project is connected and which branch is production (the repo's default branch is `astro-redesign`).
- Check the deploy on the Vercel dashboard, then run `bun run smoke <live URL>` and `BASE_URL=<live URL> bun run test:e2e`.
- Accounts, owners and renewal dates are in `HANDOFF.md`.

## How the code is laid out

- `src/pages/index.astro` and `src/pages/ar/index.astro` pick the language; `src/layouts/Page.astro` renders the page.
- `src/pages/resume/[role].astro` (and the Arabic copy) build one résumé per role in `src/data/roles.ts`.
- Interactive parts are React islands in `src/islands.jsx`. They share the place lit on the map, so hovering a work or experience row flies the map in the hero.
- Everything is pre-rendered to HTML. The header, status bar and hero hydrate on load; other sections hydrate when scrolled into view. The Three.js scene loads lazily, pauses when off-screen, and shows a still frame for users who prefer reduced motion.
- The map dots come from Natural Earth land data (`world-atlas`). To rebuild `src/map.js`, run `node scripts/make-map.mjs`.
