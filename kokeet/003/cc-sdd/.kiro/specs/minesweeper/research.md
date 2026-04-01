# Research & Design Decisions

---
**Purpose**: Capture discovery findings, architectural investigations, and rationale that inform the technical design.

---

## Summary
- **Feature**: `minesweeper`
- **Discovery Scope**: New Feature (greenfield browser game)
- **Key Findings**:
  - Vanilla HTML/CSS/JS satisfies all requirements without external dependencies; no build tooling needed.
  - MVC-style layering (Model / Controller / View) cleanly separates game logic from rendering, enabling unit-testable core logic.
  - First-click safety and flood-fill are the two algorithmically non-trivial behaviours; both are well-understood and bounded in complexity.

## Research Log

### Technology Choice: Vanilla JS vs. Framework
- **Context**: Deciding whether to use a JS framework (React, Vue) or plain browser APIs.
- **Sources Consulted**: Classic Minesweeper implementations, MDN Web Docs
- **Findings**:
  - The game has no routing, no async data fetching, and minimal state — a framework adds cost without benefit.
  - A single HTML file with embedded `<script>` and `<style>` tags is fully self-contained and portable.
- **Implications**: No build step, no package manager, zero external dependencies. The entire deliverable is one `.html` file (or optionally three separate files: `index.html`, `style.css`, `game.js`).

### First-Click Safety Algorithm
- **Context**: Requirement 1.4 mandates that mines be placed after the first click, excluding the clicked cell and its neighbours.
- **Findings**:
  - Mine placement is deferred to the first `reveal` event. At that point, 9 cells (centre + 8 neighbours, clamped to board edges) are excluded from mine placement.
  - Fisher-Yates shuffle over all eligible cell indices produces uniform distribution.
- **Implications**: `GameState` must not place mines on construction; placement is triggered by the first reveal action in `GameController`.

### Flood-Fill (Auto-reveal) Strategy
- **Context**: Requirement 2.2 specifies recursive auto-reveal for zero-neighbour cells.
- **Findings**:
  - Recursive DFS risks stack overflow on large boards (30×16 = 480 cells); iterative BFS using a queue is safer.
  - BFS visits each cell at most once if a "visited" check guards the queue push.
- **Implications**: `GameController.revealCell` uses an iterative queue (array with `push`/`shift`) rather than recursion.

## Architecture Pattern Evaluation

| Option | Description | Strengths | Risks / Limitations | Notes |
|--------|-------------|-----------|---------------------|-------|
| MVC (selected) | Model holds game state; Controller handles logic; View renders DOM | Clear separation, testable Model, View is a pure function of state | Slight verbosity | Best fit for a self-contained browser game |
| Single giant function | All logic in one script | Quick prototype | Untestable, fragile | Rejected |
| Web Components | Custom elements per cell | Encapsulation | Overkill, extra complexity | Rejected |

## Design Decisions

### Decision: Deferred mine placement
- **Context**: Requirement 1.4 — first click must never hit a mine.
- **Alternatives Considered**:
  1. Place mines upfront, relocate if first click hits one.
  2. Place mines only after first click, excluding the click zone.
- **Selected Approach**: Option 2 — defer placement to first reveal.
- **Rationale**: Simpler and guarantees safety without relocation edge cases.
- **Trade-offs**: `GameState` distinguishes "mines-not-placed" phase from "mines-placed" phase.
- **Follow-up**: Verify exclusion zone clamps correctly at board corners and edges.

### Decision: Iterative BFS for flood-fill
- **Context**: Requirement 2.2 — auto-reveal connected zero-count cells.
- **Selected Approach**: Iterative BFS with a queue and a visited set.
- **Rationale**: Avoids call-stack limits on large boards; performance is O(cells).
- **Trade-offs**: Slightly more code than recursion; no meaningful downside.

### Decision: File structure — three separate files
- **Context**: Maintainability vs. portability.
- **Selected Approach**: `index.html`, `style.css`, `game.js` as separate files in one directory.
- **Rationale**: Easier to read, test, and extend while still requiring no build tooling.

## Risks & Mitigations
- Edge-corner exclusion zone off-by-one — mitigate with explicit bounds checks and unit tests for corner cells.
- Timer `setInterval` leak if reset during active game — mitigate by always calling `clearInterval` before setting a new timer.
- Right-click default browser menu interfering with flagging — mitigate with `event.preventDefault()` on `contextmenu`.

## References
- MDN Web Docs: `contextmenu` event — preventDefault for right-click interception
- Fisher-Yates shuffle (Knuth, Vol. 2) — uniform random mine placement
- Classic Minesweeper rules (Microsoft Entertainment Pack, 1990) — authoritative rule source
