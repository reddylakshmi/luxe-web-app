# Luxe — Commerce Frontend

Next.js 14 storefront for the Luxe fashion brand. Built with Clean Architecture, Atomic Design, and a full test pyramid (unit → integration → contract → e2e).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router, RSC-first) |
| Language | TypeScript 5.6 (strict) |
| Styling | Tailwind CSS 3 + design tokens |
| Server state | TanStack React Query 5 |
| Client state | Zustand 4 (persist middleware) |
| Validation | Zod 3 |
| Testing | Vitest · Testing Library · MSW · Pact · Playwright |
| Package manager | pnpm 9 |

---

## Architecture

The project follows **Clean Architecture** layered with **Atomic Design** for the UI:

```
app/                   Next.js App Router (RSC pages, layouts, loading/error boundaries)
src/
  entities/            Domain models + Zod schemas (zero framework imports)
  use-cases/           Pure business logic (no React, no fetch)
  adapters/            I/O boundaries — GraphQL client, storage shims
  ui/
    atoms/             Smallest reusable components (Button, Price, StarRating…)
    molecules/         Composed components (ProductCard, NavSearch, SizeGuideModal…)
    organisms/         Feature-complete sections (PDPOrganism, PLPOrganism, CartDrawer…)
    hooks/             React hooks (useAuth, useCart, useProductList…)
  lib/                 Shared utilities (cn, gqlFetch, JWT helpers, logger)
  config/              Environment config + feature flags
tokens/                Design token source → generated Tailwind theme mapping
tests/
  unit/                Entity schemas, use-cases, utilities
  integration/         Organism tests with Testing Library + MSW
  contract/            Pact consumer contracts (frontend → graphql-api boundary)
  e2e/                 Playwright critical user journeys
```

### Key design decisions

- **Organisms are the DDD aggregate boundary.** Only organisms call adapters directly; atoms and molecules receive data as props.
- **Zod at the adapter boundary.** Every API response is parsed with a Zod schema before reaching UI code, so type errors surface at the network boundary, not in the component tree.
- **RSC-first.** Pages and layouts are React Server Components by default; the `"use client"` directive is applied only where interactivity is required (state, effects, browser APIs).

---

## Getting Started

### Prerequisites

- Node.js ≥ 20
- pnpm ≥ 9 (`npm install -g pnpm`)
- The [graphql-api](../graphql-api) server running on port 4000

### Install

```bash
pnpm install
```

### Environment

Copy the example and fill in values:

```bash
cp .env.example .env.local
```

| Variable | Description | Default |
|---|---|---|
| `NEXT_PUBLIC_GRAPHQL_ENDPOINT` | GraphQL API URL | `http://localhost:4000/graphql` |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL | `http://localhost:3000` |

### Run locally

```bash
pnpm dev          # http://localhost:3000
```

---

## Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start development server |
| `pnpm dev:staging` | Start with staging env (`APP_ENV=staging`) |
| `pnpm build` | Production build |
| `pnpm build:staging` | Staging build |
| `pnpm start` | Start production server |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript type check (no emit) |
| `pnpm format` | Prettier write |
| `pnpm format:check` | Prettier check |
| `pnpm test` | Vitest watch mode |
| `pnpm test:unit` | Unit tests only |
| `pnpm test:integration` | Integration tests only |
| `pnpm test:contract` | Pact consumer contract tests |
| `pnpm test:e2e` | Playwright end-to-end tests |
| `pnpm lhci` | Lighthouse CI audit |

---

## Multi-Environment Setup

Next.js standard environments (`development`, `test`, `production`) are loaded automatically. Non-standard environments use `APP_ENV`:

| Invocation | Env files loaded |
|---|---|
| `pnpm dev` | `.env` + `.env.development` + `.env.local` |
| `pnpm test` | `.env` + `.env.test` |
| `pnpm build` | `.env` + `.env.production` + `.env.local` |
| `APP_ENV=staging pnpm dev` | `.env` + `.env.staging` + `.env.local` |

---

## Testing

The project uses a four-layer test pyramid:

### Unit — `tests/unit/`
Vitest tests for entities, use-cases, adapters, and utilities. No DOM, no network.

```bash
pnpm test:unit
```

### Integration — `tests/integration/`
Testing Library + MSW tests for organisms and complex hooks. Renders components in jsdom with mocked GraphQL responses.

```bash
pnpm test:integration
```

### Contract — `tests/contract/`
Pact consumer contract tests that verify the frontend's GraphQL queries against the API schema. Generates a pact file in `pacts/`.

```bash
pnpm test:contract
```

### End-to-end — `tests/e2e/`
Playwright tests covering critical user journeys (browse → PDP → add to cart → checkout).

```bash
pnpm test:e2e
```

### Coverage

Vitest v8 coverage with thresholds enforced at 70% (branches/functions/lines) and 65% (statements):

```bash
pnpm test -- --coverage
```

---

## UI Component Library

Follows [Atomic Design](https://atomicdesign.bradfrost.com/):

| Layer | Components |
|---|---|
| **Atoms** | `Button`, `Price`, `ProductImage`, `StarRating`, `ColorSwatch`, `QuickAddButton` |
| **Molecules** | `ProductCard`, `ProductGrid`, `NavSearch`, `ProductAccordion`, `SizeGuideModal`, `StorePickup` |
| **Organisms** | `SiteNav`, `PLPOrganism`, `PDPOrganism`, `CartDrawer`, `ReviewSection`, `CustomerPhotosSection`, `ProductRecommendations`, `AccountOrganism`, `CheckoutOrganism` |

---

## Design Tokens

Tokens live in `tokens/` and are compiled into the Tailwind theme (`tailwind.config.ts`). The palette includes brand-specific colours (`obsidian`, `bone`, `merlot`, `sage`, `ash`, `warmWhite`, `goldMist`, `slate`) and spacing/typography scales (`text-micro`, `text-ui`, `text-heading`, `text-title`).

---

## Pages

| Route | Description |
|---|---|
| `/` | Home — hero banners, featured categories, new arrivals |
| `/products` | PLP — filterable/paginated product grid |
| `/products/[slug]` | PDP — full product detail with reviews, recommendations |
| `/cart` | Cart review |
| `/checkout` | Checkout flow |
| `/account` | User profile, order history, loyalty points |
| `/search` | Full-text product search |
