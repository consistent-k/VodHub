# AGENTS.md

Compact guidance for working in this repo. Prefer the current source and package scripts over old documentation or screenshots.

## Overview

pnpm monorepo (Node `>=24`; use the pnpm version pinned in the root `package.json`).

- `apps/backend` — Hono REST API (ESM, tsup): config status, CMS proxy, TMDB, cross-source matching and AI summaries.
- `apps/frontend` — Vite + React 19 + React Router + Ant Design 6 + Zustand.
- `packages/shared` — shared TypeScript types (`@vodhub/shared`), bundled into both apps.

## Commands and verification

```bash
pnpm install
pnpm dev             # frontend :3000 + backend :8888
pnpm dev:backend     # tsx watch
pnpm dev:frontend    # Vite
pnpm lint:fix
pnpm format
pnpm typecheck       # currently frontend only
pnpm lint            # frontend and backend
pnpm format:check
pnpm build
```

No test runner is configured. For backend changes, include `pnpm --filter @vodhub/backend build`; for UI changes, smoke-test the affected routes on desktop and mobile, in both themes. Do not call paid AI providers in checks by default; mock the stream when testing cancellation or retry. For docs screenshots, use the running app without exposing saved source URLs, viewing history, or credentials.

## Backend gotchas

- Routes are registered explicitly in `apps/backend/src/app.tsx` under `/api/vodhub`: `/config`, `/cms`, `/tmdb`, `/match`, `/ai`. Config reports TMDB status, never the token.
- `GET /api/vodhub/cms/proxy` requires `x-proxy-target` (CMS API URL) and `x-proxy-action` (`home`, `homeVod`, `category`, `detail`, `play`, `search`); action is not a query parameter. No per-source routes.
- CMS upstream success is `res.code === 1`. For normalized `ApiResponse<T>` responses, use constants in `apps/backend/src/constant/code.ts`: `0` success, `-1` business failure, `-2` system failure. Use an empty list or null detail as appropriate on failure.
- Backend application logs use the existing Winston logger at `@/utils/logger`; do not add a separate logger or log credentials.
- CMS cache keys include query, target and action. Preserve `Cache-Control: no-cache` for `category`, `play`, `search` and failures so they are not stored.
- `POST /api/vodhub/ai/summarize` validates input and returns JSON on HTTP-level errors. Successful HTTP streaming uses SSE `chunk`, `done` and `error` events. Do not report a truncated stream as complete or lose upstream cancellation. Provider configuration stays backend-only.

## Frontend gotchas

- Routes are in `apps/frontend/src/routes/index.tsx`. `BasicLayout` owns the main scroll area; `CmsPageLayout` is the exception: it keeps `VodTypes` above a dedicated scroll area shared by `/cms` and `/cms/category`. Keep category/filter/page changes scrolling that area back to the top.
- The top and side search links both open `/search`. Default mode queries all enabled CMS sources; CMS-only links explicitly set `scope=current` with `site`. `mode=tmdb` queries the catalog, not play results. Do not request TMDB suggestions in CMS mode.
- `UtilityPage` is the shared compact shell for search, favorites, history and settings. Reuse its heading, toolbar/switcher and empty-state styles there; avoid restyling the home hero, cards or player for a utility-page change.
- Theme IDs are exactly `light` and `dark`; unknown values resolve to `light`. Theme values belong in `themes/index.ts`; UI components use CSS variables and Ant Design tokens. Keep disabled inputs visually distinct from editable ones.
- Video sources and remote subscriptions are browser-persisted (`useVideoSourcesStore` and `useSubscriptionStore`). No built-in sources. Subscriptions fetch JSON directly from the browser and require CORS; local lists and settings are backed up through `localBackup.ts`, not arbitrary storage keys.
- Vite proxies `/api/vodhub` to `API_BASE_URL` or `http://127.0.0.1:8888`. `BaseRequest` defaults to `/api/vodhub/cms`; services outside CMS set their own prefix. The AI summary uses a relative streaming fetch.
- AI summary is offered only next to a non-empty CMS synopsis. Keep it user-triggered, reuse completed output in the same detail view, and cancel an active request when the drawer closes or the detail unmounts.
- Heavy components (e.g. `VodPalyer`) use `React.lazy` + `Suspense`.

## Conventions and commits

- For contributions and PR scope, see [CONTRIBUTING.md](./CONTRIBUTING.md). CI for `main` runs `lint`, `typecheck` and `format:check`; PRs also run Commitlint. CI does not replace the backend build and targeted runtime smoke tests.
- Type imports use `import type`. Keep imports grouped and alphabetized (builtin, external, internal). Component props use an interface; use project-standard `createStyles` for scoped styles.
- Prettier: single quotes, no trailing commas, 4-space indent, `printWidth: 200`, semicolons on. Run `pnpm lint:fix` and `pnpm format` after code changes.
- Commit messages are in Chinese using Conventional Commits; list changes per file in the body as `- path：description`, ≤ 100 characters per line. Use `pnpm commit` and commit only already-staged files. Do not stage additional changes automatically.

## Environment

- Leave the workspace registry override in `.npmrc`. DevContainer is available in `.devcontainer/`.
- Local backend loads `apps/backend/.env`. Do not commit keys. Compose files bind localhost and explicitly forward TMDB variables; production adds Redis and a log mount. Inject AI environment variables into the backend container explicitly if needed.
