# Benihime agent guide

Read `README.md` first. Key rules:

- Monorepo: `apps/web` (Next.js 16, see `apps/web/AGENTS.md`: read the bundled docs in `node_modules/next/dist/docs/` before writing Next.js code, because APIs differ from older versions) and `apps/api` (FastAPI, run everything through `uv run`).
- Cache Components is on: reading cookies, headers or uncached data must sit behind `<Suspense>`; `dynamicParams` is not available.
- Never invent prices, metrics, users or sample creations. Use empty states.
- Use the Sakura Noir tokens from `globals.css` (`bg-ivory`, `text-crimson`, `font-display`, `text-meta`…), not raw hex values.
- Engines are defined once in `apps/web/src/lib/engines.ts`; navigation in `apps/web/src/lib/navigation.ts`.
- Before pushing: `pnpm lint && pnpm typecheck && pnpm build` and `cd apps/api && uv run ruff check . && uv run pytest`.
- The owner develops on Windows with Git Bash: keep scripts POSIX-shell friendly and paths forward-slashed.
