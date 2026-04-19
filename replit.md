# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

- **Pipeline Hazard Simulator** (`artifacts/pipeline-hazard-simulator`, preview path `/`): React + Vite frontend-only educational simulator for CPU pipelining. It now has a GitHub-ready structure with separated components, hooks, utilities, styles, README, `.gitignore`, concrete package dependencies, and local/Vercel/Netlify-friendly scripts.
- **API Server** (`artifacts/api-server`, preview path `/api`): shared Express API scaffold.
- **Canvas** (`artifacts/mockup-sandbox`, preview path `/__mockup`): design/mockup sandbox.

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/pipeline-hazard-simulator run dev` — run Pipeline Hazard Simulator locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
