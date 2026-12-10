# Hand-off: Hashem Buzer portfolio

Live: TODO: live URL after the first Vercel deploy (for example https://<project>.vercel.app or the custom domain)

Fill every TODO before you hand this over. Each account belongs to the site owner, not to the developer.

## Accounts, all in the owner's name

| Account | Where | Owner | Renews | Who else has access |
|---|---|---|---|---|
| Domain | TODO: registrar, or "none yet, using the vercel.app address" | TODO: owner name | TODO: YYYY-MM-DD | Nobody |
| Hosting | Vercel, TODO: plan (Hobby is free) | TODO: owner name | TODO: YYYY-MM-DD, or "free plan, no renewal" | TODO: member access to deploy |
| Code | GitHub, `Hashem-Buzer/portfolio-2026` | TODO: owner name | Free, no renewal | TODO: collaborators |
| Fonts | Google Fonts and Fontshare, loaded from their servers | No account needed | None | None |

## Logins

- Admin: the site has no admin panel or login. All text is in `src/content.js`; change it in a pull request.
- Vercel and GitHub: the owner sets the passwords and turns on two-factor sign-in. Nobody else keeps them.

## How it deploys

- Vercel builds it with `bun install` and `bun run build` (see `vercel.json`). TODO: confirm the Vercel project is connected to the GitHub repo, so a merge deploys on its own.
- TODO: production branch on Vercel (the repo's default branch is `astro-redesign`).
- After each deploy, run `bun run smoke <live URL>` and `BASE_URL=<live URL> bun run test:e2e`.

## When it breaks

- TODO: who to call, how to reach them, and how fast they answer (for example "message me; I answer in 1 working day").
- TODO: a second contact if the first one does not answer.
