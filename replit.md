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

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### Court Piece - Rang Card Game (`artifacts/court-piece`)
Mobile app (Expo/React Native) implementing the Court Piece (Rang/Hokm) card game.

**Features (MVP v1.0):**
- Single Sir variant with 4 players (2 fixed teams)
- 1 human player vs 3 AI bots
- Complete dealing flow: 5 cards → trump selection → batches of 4
- Follow-suit enforcement, trump resolution
- Court and Goon Court detection (first 7 tricks in a row / dealer's team)
- Running score tracker (tricks per round + cumulative rounds won)
- Green felt table UI with player avatars at compass points
- Card dealing animation, trick-playing animations
- AI heuristics: plays high of suit, trumps if can't follow, discards lowest

**Architecture:**
- State: Zustand store (`store/gameStore.ts`)
- Game logic: Pure TS engine (`engine/gameEngine.ts`)
- AI: Heuristic bots (`engine/aiPlayer.ts`)
- All local — no backend or database used
- Components in `components/`

**Roadmap (v1.1):**
- Double Sir mode
- Hidden Rung
- Local/Online multiplayer
