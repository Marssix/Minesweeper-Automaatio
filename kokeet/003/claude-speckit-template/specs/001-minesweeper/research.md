# Research: Minesweeper Browser Game

**Branch**: `001-minesweeper` | **Date**: 2026-03-29

## Technology Stack

**Decision**: Vanilla HTML5 / CSS3 / JavaScript ES2020 — no framework, no build tool.

**Rationale**: The spec explicitly requires no server-side component and no build step (`open index.html` must work). The game logic is self-contained and small enough (~300–400 LOC) that a framework would add overhead with no benefit. ES2020 features (optional chaining, nullish coalescing, `Array.from`) are supported in all target browsers without transpilation.

**Alternatives considered**:
- React/Preact — rejected; requires build tooling and adds 30+ kB for zero UX gain
- TypeScript — rejected; requires build step; const enums and JSDoc types give sufficient safety for this scope
- Web Components — considered; rejected for simplicity; plain JS class + DOM manipulation is clearer for a ~400 LOC project

---

## Game Logic Architecture

**Decision**: Three plain JavaScript classes — `Cell`, `Board`, `GameSession` — with a thin DOM controller (`UI`) that connects events to game state.

**Rationale**: Separates testable pure logic (Cell, Board) from DOM side-effects (UI). GameSession owns the timer and state machine. This makes unit testing the logic layer straightforward without a jsdom dependency.

**Alternatives considered**:
- Functional (pure functions + plain objects) — valid but harder to encapsulate timer lifecycle
- Single monolithic function — rejected; untestable and hard to maintain

---

## First-Click Safety Implementation

**Decision**: Defer mine placement until after the first cell click. On first click, place 10 mines randomly, excluding the clicked cell and all 8 of its neighbors (up to 9 excluded positions). Then immediately process the reveal.

**Rationale**: Standard modern Minesweeper convention. Guarantees the first click is always safe (FR-002). Easy to implement — mine placement is a separate step from board construction.

**Edge case**: On a 9×9 grid with the click in the corner, only 4 cells are excluded; plenty of room for 10 mines in the remaining 77 cells.

---

## Flood Fill (Reveal Propagation)

**Decision**: Iterative BFS (queue-based) rather than recursive DFS.

**Rationale**: A 9×9 grid has at most 81 cells. Recursion depth is negligible, but BFS is slightly easier to reason about and avoids any stack concerns on constrained environments. Both approaches are equivalent for this scale.

---

## CSS Layout for Grid

**Decision**: CSS Grid with `display: grid; grid-template-columns: repeat(9, [cell-size])`.

**Rationale**: Native grid layout maps directly to the 2D board. Cell size set in a CSS custom property (`--cell-size: 36px`) for easy tuning. No JS layout calculations needed.

---

## Testing Approach

**Decision**: A single `test.html` file that loads `src/game.js` and runs assertions in the browser console / on-page output. No external test runner.

**Rationale**: The spec requires no build step. A self-contained HTML test harness means tests can be run by opening the file in a browser. Covers:
- Unit tests: Cell state transitions, Board mine placement, flood-fill, win/loss detection
- Acceptance tests: Mapped directly to spec scenarios (FR-001 through FR-014)

**Alternatives considered**:
- Jest — rejected; requires Node.js and build step
- Playwright — useful for E2E but overkill for a single-page static game at this scope

---

## No NEEDS CLARIFICATION Items

All unknowns from the spec were resolved by the spec itself or by standard Minesweeper conventions:
- Grid size: 9×9, 10 mines (spec-defined)
- First-click safety: post-first-click mine placement (spec edge case)
- Flag cap: 0 minimum on counter (spec edge case)
- Right-click context menu: suppressed over grid only (spec FR-006)
