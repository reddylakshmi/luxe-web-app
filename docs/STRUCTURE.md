# Folder Structure (Clean Architecture + Atomic Design)

`/app` — Next.js App Router routes/layouts (RSC-first, SSR/ISR at the route level).

`/src/entities` — Pure domain models + Zod schemas (no framework imports).

`/src/use-cases` — Pure business logic functions (no React, no fetch).

`/src/adapters` — I/O boundaries (HTTP clients, service wrappers, persistence shims).

`/src/ui` — React UI layer (Atomic Design + DDD aggregates only at Organism level).

`/src/lib` — Shared utilities (cn, logger, otel helpers).

`/src/config` — Environment + feature flags + governance (tag budgets, security).

`/tokens` — Design token source + generated Tailwind mapping.

`/tests/unit` — Vitest unit tests (entities/use-cases/adapters).

`/tests/integration` — Testing Library integration tests (Organisms).

`/tests/contract` — Pact consumer contracts (service boundaries).

`/tests/e2e` — Playwright critical user journeys.

