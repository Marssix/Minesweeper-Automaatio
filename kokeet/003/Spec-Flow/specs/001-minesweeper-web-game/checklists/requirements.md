# Requirements Checklist

**Feature**: Minesweeper Web Game (001)
**Spec version**: 2026-03-29
**Purpose**: Implementation-time verification checklist. Mark each item [x] when confirmed.
All items must be checked before moving to the optimize phase.

---

## F001 -- Game Board and Cell Rendering

- [ ] Board renders as a CSS grid with programmatically set grid-template-columns
- [ ] Hidden cell shows raised 3-D border style
- [ ] Revealed blank cell shows flat background with no number
- [ ] Revealed numbered cells (1-8) show coloured digits using the classic palette
- [ ] Flagged cell shows hidden style plus a flag icon
- [ ] Mine cell (normal reveal) shows dark background and mine icon
- [ ] Fatal mine cell shows red/highlighted background
- [ ] Header contains mines counter (left), reset button (centre), timer (right)
- [ ] All three header displays use a 7-segment LCD digit aesthetic

---

## F002 -- Difficulty Selection and Board Initialisation

- [ ] Easy preset: 9x9, 10 mines
- [ ] Medium preset: 16x16, 40 mines
- [ ] Hard preset: 30x16, 99 mines
- [ ] Custom option reveals width, height, and mine-count inputs
- [ ] Custom ranges clamped: width 5-50, height 5-30, mines 1 to (w*h-9)
- [ ] Selecting any difficulty resets the board, timer, and mines counter
- [ ] Active difficulty button is visually highlighted
- [ ] Board data model is a 2-D array with correct cell properties

---

## F003 -- Mine Placement with First-Click Safety

- [ ] No mines placed until the first left-click
- [ ] Clicked cell is never a mine
- [ ] Up to 8 neighbours of clicked cell also excluded from mine placement
- [ ] Fisher-Yates shuffle used for random placement
- [ ] neighbourCount computed for every non-mine cell after placement
- [ ] Fallback: only clicked cell excluded when board too small for 9-cell safe zone

---

## F004 -- Cell Reveal Logic with Flood-Fill

- [ ] Left-click on hidden unflagged cell reveals it
- [ ] First left-click triggers mine placement before reveal
- [ ] Clicking a mine cell triggers lose state
- [ ] Cells with 0 neighbours trigger BFS flood-fill
- [ ] Flood-fill stops at numbered cells and board edges
- [ ] Flood-fill does not reveal flagged cells
- [ ] Left-click on revealed cell has no effect
- [ ] Left-click on flagged cell has no effect
- [ ] Win condition checked after every reveal

---

## F005 -- Flag and Unflag Cells

- [ ] Right-click on hidden unflagged cell places flag
- [ ] Right-click on flagged cell removes flag
- [ ] Mines counter decrements on flag placement
- [ ] Mines counter increments on flag removal
- [ ] Mines counter can display negative values
- [ ] Flagged cell cannot be revealed by left-click
- [ ] Browser context menu suppressed on board right-click
- [ ] Long-press (>= 500 ms) on touch device triggers flag/unflag

---

## F006 -- Win and Lose Detection

- [ ] Revealing a mine triggers lose state immediately
- [ ] Timer stops on lose
- [ ] All mines revealed on lose
- [ ] Fatal mine shown with red/highlighted style
- [ ] Board interactions disabled on lose
- [ ] Game Over banner displayed with New Game button
- [ ] All non-mine cells revealed triggers win state
- [ ] Timer stops on win
- [ ] Remaining mines auto-flagged on win
- [ ] Board interactions disabled on win
- [ ] You Win\! banner displays elapsed time with New Game button
- [ ] Win check: revealedCount === (totalCells - mineCount)

---

## F007 -- Timer Display

- [ ] Timer shows 000 before first click
- [ ] Timer starts on first left-click
- [ ] Timer increments by 1 each second
- [ ] Timer is capped at 999
- [ ] Timer stops on win or lose
- [ ] Timer resets to 000 on difficulty change or reset
- [ ] Timer uses Date.now() for drift-free counting

---

## Technical Requirements

- [ ] TR-01: All code in single index.html -- no external files or CDN links
- [ ] TR-02: File opens and works at file:// without a local server
- [ ] TR-03: Tested in Chrome, Firefox, Edge, and Safari
- [ ] TR-04: Game logic encapsulated in IIFE or module pattern
- [ ] TR-05: Board scrollable on small screens; header usable at viewport >= 320 px
- [ ] TR-06: Context menu suppressed on right-click within board
- [ ] TR-07: Flood-fill completes without lag on 30x16 board
- [ ] TR-08: Timer uses Date.now() to prevent setInterval drift

---

## User Story Acceptance

- [ ] US-01: Page loads with Easy board, 010 counter, 000 timer, all cells hidden
- [ ] US-02: Hard button renders 30x16 grid with 099 counter and 000 timer
- [ ] US-03: First left-click is safe; clicked cell and neighbours never contain mines
- [ ] US-04: Zero-neighbour click cascades to reveal all connected empty/numbered cells
- [ ] US-05: Right-click places flag, decrements counter, blocks reveal
- [ ] US-06: Second right-click removes flag, increments counter, re-enables reveal
- [ ] US-07: Mine click shows game-over banner, reveals all mines, highlights fatal mine
- [ ] US-08: Last safe cell revealed shows win banner with elapsed time
- [ ] US-09: Timer counts seconds up to 999, stops on win or lose
- [ ] US-10: Reset restores fully-hidden board with zeroed timer and counter
- [ ] US-11: Custom 20x10/30-mine board renders correctly
- [ ] US-12: 500 ms long-press places or removes flag on touch device

---

## Final Sign-Off

- [ ] All feature items checked above
- [ ] All technical requirement items checked above
- [ ] All user story items checked above
- [ ] No console errors in Chrome, Firefox, or Edge
- [ ] File opens and plays correctly from file:// without a local server
