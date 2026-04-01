# Contract: UI Events and Rendering

**Branch**: `001-minesweeper-game` | **Date**: 2026-03-29
**Module**: `src/ui/`
**Type**: DOM event contract and render contract

---

## Overview

The UI layer is a thin adapter between the game engine and the browser DOM. It:
1. Listens for user input events and translates them to engine calls
2. Reads the resulting `Game` state and updates the DOM

The UI has **no game logic** — all decisions (win, loss, flood-fill) happen inside the engine.

---

## Input Events

### Left Click on Cell — Reveal

| Attribute        | Value                                                  |
|------------------|--------------------------------------------------------|
| DOM event        | `click` on `.cell` element                             |
| Data carried     | `data-row` and `data-col` attributes on the element    |
| Handler action   | Call `revealCell(game, row, col)`; re-render           |
| Guard            | Ignore if `game.status` is `won` or `lost`             |

---

### Right Click on Cell — Toggle Flag

| Attribute        | Value                                                  |
|------------------|--------------------------------------------------------|
| DOM event        | `contextmenu` on `.cell` element                       |
| Data carried     | `data-row` and `data-col` attributes on the element    |
| Handler action   | Call `toggleFlag(game, row, col)`; re-render           |
| Guard            | Ignore if `game.status` is `won` or `lost`             |
| Default prevented| `event.preventDefault()` to suppress browser context menu |

---

### Restart Button Click

| Attribute        | Value                                                  |
|------------------|--------------------------------------------------------|
| DOM event        | `click` on `#btn-restart`                              |
| Handler action   | Call `restartGame(game)`; re-render                    |
| Available        | Always visible; functional in all game states          |

---

### New Game Button Click

| Attribute        | Value                                                  |
|------------------|--------------------------------------------------------|
| DOM event        | `click` on `#btn-new-game`                             |
| Handler action   | Show configuration screen; discard current game        |
| Available        | Always visible                                         |

---

### Start Game (Config Screen)

| Attribute        | Value                                                  |
|------------------|--------------------------------------------------------|
| DOM event        | `click` on `#btn-start`                                |
| Handler action   | Read selected difficulty or custom inputs; call `validateConfig`; if valid call `createGame`; switch to game screen; re-render |
| Error display    | Show inline error message if `validateConfig` returns errors |

---

## Rendering Contract

### Cell Element Structure

Each cell is rendered as:
```html
<div class="cell [state-class]"
     data-row="0"
     data-col="0"
     aria-label="Row 1, Column 1, covered">
  <!-- content injected by renderer -->
</div>
```

State classes:

| `CellState` | CSS class       | Content                                       |
|-------------|-----------------|-----------------------------------------------|
| `covered`   | `cell--covered` | Empty                                         |
| `flagged`   | `cell--flagged` | Flag icon (🚩 or CSS pseudo-element)          |
| `revealed`  | `cell--revealed cell--count-N` | Number 1–8, or empty for 0     |
| mine (on game end) | `cell--mine` | Mine icon (💣 or CSS pseudo-element)    |

`N` in `cell--count-N` corresponds to `adjacentMineCount` (1–8); used for colour coding via CSS.

---

### HUD Elements

| Element ID        | Content                                        | Update trigger               |
|-------------------|------------------------------------------------|------------------------------|
| `#hud-mines`      | `remainingMines(game)` (integer, may be negative) | After every `toggleFlag`  |
| `#hud-timer`      | `elapsedSeconds(game)` (integer seconds)       | Every 1 s via `setInterval`; stops on game end |
| `#hud-status`     | Empty, "You Won! 🎉", or "Game Over 💥"        | After every engine call      |

---

### Screen States

| Screen              | Visible when                          |
|---------------------|---------------------------------------|
| `#screen-config`    | Before game starts / after "New Game" |
| `#screen-game`      | Game in progress or ended             |

Screens are toggled by adding/removing a `hidden` CSS class.

---

## Accessibility Notes (v1 advisory, not blocking)

- `aria-label` on each cell should reflect its state for screen readers
- `role="grid"` on the grid container with `role="gridcell"` on cells
- These are not required for v1 but are pre-wired in the HTML structure
