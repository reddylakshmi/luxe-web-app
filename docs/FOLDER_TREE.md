```text
/app                      → Next.js App Router routes/layouts (RSC-first; ISR/SSR by segment)
/docs                     → Architecture notes and governance docs
/src                      → Application source (Clean Architecture)
  /entities               → Domain models + Zod schemas (no framework imports)
  /use-cases              → Pure business logic (no React, no fetch)
  /adapters               → I/O boundaries (HTTP clients, service wrappers)
  /ui                     → React UI layer (Atomic Design; Organisms own side effects)
    /atoms                → Presentational primitives
    /molecules            → Composed UI pieces, local state allowed
    /organisms            → Feature aggregates w/ error boundaries + data hooks
    /hooks                → Custom UI hooks (Query/Zustand)
    /providers            → App-wide providers (QueryClient, flags)
  /lib                    → Shared utilities (cn, logger, formatting)
  /config                 → Runtime config (env, tag budgets, flags)
/tokens                   → Design token sources + generated Tailwind mapping
/tests                    → Test suites by scope
  /unit                   → Vitest unit tests (entities/use-cases/adapters)
  /integration            → Testing Library integration tests (Organisms)
  /contract               → Pact consumer contracts (service boundaries)
  /e2e                    → Playwright E2E (critical journeys)
```

