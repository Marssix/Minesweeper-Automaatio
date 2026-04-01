# Research: Minesweeper Web Game

**Feature ID**: 001
**Date**: 2026-03-29

---

## Technical Findings

### Single-file vanilla JS architecture

The IIFE (Immediately Invoked Function Expression) pattern is the standard approach for
encapsulating a self-contained JS application in a single HTML file without polluting the
global window object. All identifiers are scoped inside the IIFE closure.

Plain objects used as module namespaces (GameState, BoardRenderer, GameController) give
clear separation of concerns while remaining compatible with ES5+ and all target browsers.
No class syntax is required, though ES6 class syntax is equally valid and also supported.

### CSS Grid for game board

CSS Grid with grid-template-columns: repeat(N, fixed-size) is the simplest and most
performant approach for a Minesweeper board. Setting the column count via JavaScript at
render time allows any board dimensions without rewriting CSS.

Alternative considered: HTML table. Rejected because CSS Grid is cleaner, avoids table
semantics for a non-tabular layout, and is supported in all target browsers (Chrome 57+,
Firefox 52+, Edge 16+, Safari 10.1+).

### BFS vs DFS for flood-fill

BFS (iterative, array-as-queue): avoids call-stack overflow for large empty boards,
predictable memory usage, natural wave-expansion order.

DFS (recursive): simpler code but risks call-stack overflow on a 30x16 board where
all cells are empty (480 recursive calls). Some browsers have call-stack limits
around 10,000-15,000 frames, so 480 is safe in practice, but the spec explicitly
requests BFS for this reason.

DFS (iterative, array-as-stack): equivalent safety to BFS, slightly different expansion
order. Either is acceptable; BFS chosen to match spec wording.

### Fisher-Yates shuffle

The modern Fisher-Yates (Knuth) shuffle runs in O(n) time and produces a uniformly
random permutation. It is the canonical algorithm for unbiased random sampling without
replacement. Implementation iterates from the last element down to index 1, swapping
each element with a randomly chosen element at or before its position.

### Timer drift prevention

Using setInterval with a raw counter variable accumulates drift because setInterval
callbacks are not fired at exactly 1000ms intervals (browser throttling, tab
switching, system load). The Date.now() snapshot approach records the absolute start
time and computes elapsed seconds as Math.floor((Date.now() - startTime) / 1000),
giving the accurate elapsed time regardless of interval jitter.

### Touch long-press

The recommended approach for long-press flagging on touch devices:
1. touchstart: record touch start, begin setTimeout(fn, 500)
2. touchend / touchmove: clearTimeout to cancel
3. Use { passive: false } on touchstart listener and call preventDefault() to prevent
   the browser from generating a synthetic click event after the long press.

### Context menu suppression

The contextmenu event fires on right-click (desktop) and long-press (some browsers/OS).
Calling e.preventDefault() in the contextmenu handler suppresses the browser context
menu. The event must be attached to the board container or a parent element.

### Browser compatibility notes

All APIs used are fully supported in the target browsers (Chrome 120+, Firefox 120+,
Edge 120+, Safari 17+):
- CSS Grid: all targets
- CSS custom properties: all targets
- ES6 const/let/arrow functions/template literals: all targets
- Set (for visited tracking): all targets
- Element.closest(): all targets
- Date.now(): all targets
- touch events: all targets (mobile)

No polyfills required.

---

## Decision Log

| Decision | Chosen | Rationale |
|---|---|---|
| Board rendering | CSS Grid | Cleaner than table; programmatic column count |
| Flood-fill algorithm | BFS iterative | No recursion risk; matches spec requirement |
| Mine placement | Fisher-Yates shuffle then slice | O(n), unbiased, simple implementation |
| Timer | Date.now() snapshots | Prevents setInterval drift (spec TR-08) |
| JS encapsulation | IIFE with plain object modules | No build tools; prevents window pollution |
| Cell state | CSS classes only | Decouples state from presentation |
| Touch flag | 500ms setTimeout on touchstart | Standard pattern for long-press on web |
