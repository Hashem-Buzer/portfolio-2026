# Hand-off: Hashem Buzer portfolio

Live: https://hashem-buzer.vercel.app

Site owner: Hashem Buzer, who owns every account: domain, hosting and code.

## Accounts, all in the owner's name

| Account | Where | Owner | Renews | Who else has access |
|---|---|---|---|---|
| Domain | None yet, using the vercel.app address. No registrar | Hashem Buzer | No renewal | Nobody |
| Hosting | Vercel, Hobby plan (free), project `hashem-buzer` | Hashem Buzer | Free plan, no renewal | Nobody. Only the owner can deploy |
| Code | GitHub, `Hashem-Buzer/portfolio-2026`, public | Hashem Buzer | Free, no renewal | Nobody. No collaborators |
| Fonts | Google Fonts and Fontshare, loaded from their servers | No account needed | None | None |

## Logins

- Admin: the site has no admin panel or login. All text is in `src/content.js`; change it in a pull request.
- Vercel and GitHub: the owner sets the passwords and turns on two-factor sign-in. Nobody else keeps them.

## How it deploys

- Vercel builds it with `bun install` and `bun run build` (see `vercel.json`). The Vercel project `hashem-buzer` is connected to the GitHub repo, so a merge deploys on its own.
- The production branch on Vercel is `astro-redesign`, the repo's default branch.
- After each deploy, run `bun run smoke <live URL>` and `BASE_URL=<live URL> bun run test:e2e`.

## When it breaks

- Reach the owner, Hashem Buzer, through the contact section of the live site: https://hashem-buzer.vercel.app/#contact
- Second contact: none yet. The owner is the only maintainer.
