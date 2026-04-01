# Research: Minesweeper Browser Game

**Branch**: `001-minesweeper-game` | **Date**: 2026-03-29
**Phase**: 0 — Technology Decisions

---

## Decision 1: Language — TypeScript over plain JavaScript

- **Decision**: TypeScript (strict mode)
- **Rationale**: The game has a well-defined Cell state machine (covered / revealed / flagged) and numeric invariants (adjacentMineCount 0–8, mineCount bounds). TypeScript catches category errors at compile time (e.g., passing a row index where a col index is expected) that would otherwise surface only at runtime. The overhead is minimal — no additional runtime library, just a compile step.
- **Alternatives considered**:
  - Plain JavaScript: simpler toolchain but loses type safety on Cell state transitions and grid indexing; ruled out because the correctness risk outweighs the toolchain cost.
  - JSDoc + VS Code type checking: achieves some benefits without a build step but is less ergonomic and not enforced at build time.

---

## Decision 2: Build Tool — Vite

- **Decision**: Vite (latest stable)
- **Rationale**: Vite requires near-zero configuration for a pure TypeScript browser app. It provides native ES module serving during development (instant reload), optimised bundling via Rollup for production, and native TypeScript support without a separate `ts-loader` setup. It pairs natively with Vitest, keeping toolchain cohesion.
- **Alternatives considered**:
  - Webpack: significantly more configuration; appropriate for large monorepos but overkill here.
  - esbuild alone: very fast but lacks a dev server and HMR out of the box.
  - No build tool (CDN TypeScript): requires `<script type="module">` with raw `.ts` URLs, not supported by browsers natively; ruled out.

---

## Decision 3: Test Runner — Vitest

- **Decision**: Vitest
- **Rationale**: Vitest shares Vite's config and transform pipeline, meaning tests run against the same TypeScript settings as the application. It is Jest-compatible (same assertion API), fast (native ESM, parallelised workers), and requires no separate Babel/ts-jest configuration. The game's core logic (mine placement, flood-fill, win detection) is pure functions — ideal for fast unit testing.
- **Alternatives considered**:
  - Jest + ts-jest: works but requires separate tsconfig for Jest; extra config surface area.
  - Playwright / Cypress only: appropriate for E2E but too slow for unit-testing pure logic; used as supplement, not replacement.

---

## Decision 4: UI Approach — Vanilla DOM (no UI framework)

- **Decision**: Vanilla TypeScript + DOM APIs
- **Rationale**: Minesweeper is a grid of cells with three interactive states. Its UI has no complex derived state, no routing, and no component sharing across views. Introducing React/Vue/Svelte would add ~50–150 KB of runtime and an abstraction layer that provides no benefit for this use case. The DOM API directly (querySelector, classList, dataset) is sufficient and keeps the bundle minimal.
- **Alternatives considered**:
  - React: adds significant bundle weight and a component model whose benefits (virtual DOM diffing, state propagation) are irrelevant for a static grid that re-renders rarely.
  - Svelte: smaller runtime, but still an additional compilation step and mental model for a simple grid.
  - Web Components: appropriate for reusable design systems, not for a single-page game.

---

## Decision 5: No Backend / No Persistence

- **Decision**: Client-only, no server-side component
- **Rationale**: The specification explicitly scopes out user accounts, leaderboards, and score persistence for v1. All game state is ephemeral (lives in the browser session). Introducing a backend would contradict the Simplicity principle and add infra complexity with no user value.
- **Alternatives considered**:
  - localStorage for best-time persistence: desirable feature but out of scope for v1; can be added later without architectural change.
  - IndexedDB: even heavier than localStorage; ruled out for v1.

---

## Decision 6: Algorithm — Flood-Fill via Iterative BFS

- **Decision**: Iterative Breadth-First Search (queue-based) for auto-reveal of zero-count cells
- **Rationale**: Recursive flood-fill risks stack overflow on large grids (30×24 = 720 cells; worst case the whole grid is zero-count). An iterative BFS/DFS using a queue or stack avoids call-stack limits and is equally simple to implement.
- **Alternatives considered**:
  - Recursive DFS: intuitive but risks stack overflow on large boards; ruled out.
  - Recursive with memoization: no benefit over iterative; ruled out.

---

## Decision 7: Safe-First-Click Strategy — Deferred Mine Placement

- **Decision**: Mines are placed *after* the player's first click, excluding the clicked cell (and optionally its 8 neighbours) from mine candidates.
- **Rationale**: Classic Minesweeper implementations guarantee the first click is never a mine. The simplest correct implementation defers random mine placement until the first click, using the clicked cell's coordinates as an exclusion set. This avoids the need for complex pre-generation and post-swap logic.
- **Alternatives considered**:
  - Pre-generate grid, regenerate if first click is a mine: non-deterministic loop; rare but possible repeated collision on small grids.
  - Mark first cell safe before placement, allow neighbours to be mines: simpler exclusion set (1 cell) but slightly worse UX (first click can reveal a 1-surrounded by mines with nothing to explore).

---

## Decision 8: Project Type — Single Frontend App (no library split for v1)

- **Decision**: Single Vite project with game logic in `src/game/` and UI in `src/ui/`; no separate npm package for the game engine.
- **Rationale**: The spec-driven constitution prefers Library-First (Article I), but splitting into a separate npm package before the library interface is stable adds premature complexity. The game logic modules (`src/game/`) are written as pure functions with no DOM dependencies, making future extraction trivial. This satisfies the spirit of Article I (clear module boundary, independently testable) without the overhead of a multi-package repo.
- **Complexity Tracking**: Article I technically calls for a standalone library. Deviation justified: v1 scope is exploratory; extraction into a package would be Phase 2 once the API stabilises.

---

## Summary of Technical Stack

| Concern         | Choice            | Version       |
|-----------------|-------------------|---------------|
| Language        | TypeScript        | 5.x (strict)  |
| Build           | Vite              | 6.x           |
| Test runner     | Vitest            | 2.x           |
| UI              | Vanilla DOM       | —             |
| Backend         | None              | —             |
| Package manager | npm               | 10.x          |
