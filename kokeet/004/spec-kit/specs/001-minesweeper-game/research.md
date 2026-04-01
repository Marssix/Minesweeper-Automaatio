# Research: Minesweeper Game

**Branch**: `001-minesweeper-game` | **Date**: 2026-03-29
**Input**: Feature spec `/specs/001-minesweeper-game/spec.md`

## Technology Stack Decision

- **Decision**: Vanilla HTML + CSS + JavaScript (no framework)
- **Rationale**: Minesweeper is a self-contained single-page game with no backend, no routing, and no complex state management. A framework would add build tooling overhead with zero benefit. Vanilla JS keeps the project dependency-free and immediately runnable in any browser by opening `index.html`.
- **Alternatives considered**:
  - *React/Vue*: Overkill for a single interactive widget; adds npm, bundler, build step.
  - *TypeScript*: Beneficial for larger projects; acceptable here but adds compilation step for minimal gain in a well-scoped game.

## Testing Framework Decision

- **Decision**: Vitest (with jsdom) for unit and integration tests; plain HTML for manual/E2E validation
- **Rationale**: Vitest is fast, zero-config for vanilla JS projects, and supports jsdom for DOM-based game logic tests. It does not require a bundler.
- **Alternatives considered**:
  - *Jest*: Equally viable but heavier setup; Vitest is faster and modern.
  - *No framework (manual testing only)*: Insufficient for verifying algorithmic correctness of mine placement and flood-fill logic.

## Mine Placement Algorithm

- **Decision**: Fisher-Yates shuffle on the list of all non-first-click cells, then take the first N as mines
- **Rationale**: Guarantees exactly N mines, uniform distribution, O(n) time. First click safety is guaranteed by excluding the clicked cell (and optionally its neighbours) from the candidate pool.
- **Alternatives considered**:
  - *Rejection sampling*: Simple but can loop; not preferred.
  - *Knuth shuffle variant*: Same algorithm, different name.

## Flood-Fill (Blank Expansion) Algorithm

- **Decision**: Iterative BFS (queue-based) starting from the clicked blank cell
- **Rationale**: Avoids call-stack overflow that recursive DFS can trigger on large blank areas in Expert grids (~480 cells). Iterative BFS is equally simple to implement.
- **Alternatives considered**:
  - *Recursive DFS*: Simpler code but risks stack overflow on large grids.

## Adjacent-Mine Counting

- **Decision**: Pre-compute counts for all cells once after mine placement
- **Rationale**: O(n) pre-computation avoids repeated 8-neighbour lookups during reveal. Results stored in the cell data structure.

## Timer Implementation

- **Decision**: `setInterval` with 1-second ticks, capped at 999 seconds (classic Minesweeper cap)
- **Rationale**: Matches classic Windows Minesweeper behaviour. Simple, accurate enough for a game timer.

## Project Structure

- **Decision**: Single-project (one directory, no build step)
- **Rationale**: No server, no modules requiring bundling, no multi-package concerns. Constitution Article VII (Simplicity) satisfied: ≤3 projects, no future-proofing.

## Resolved Clarifications

| Topic | Resolution |
|-------|-----------|
| First-click safety | Mines placed after first click, excluding clicked cell |
| Touch support | Out of scope for v1 (assumption in spec) |
| Persistent scores | Out of scope for v1 |
| Difficulty presets | Beginner 9x9/10, Intermediate 16x16/40, Expert 30x16/99 (from spec) |
