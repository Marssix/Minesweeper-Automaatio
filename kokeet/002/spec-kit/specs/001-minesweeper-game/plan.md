# Implementation Plan: Minesweeper Game

**Branch**: `001-minesweeper-game` | **Date**: 2026-03-28 | **Spec**: [spec.md](./spec.md)

## Summary

Build a terminal-based Minesweeper game in Python with configurable grid, safe first-click
guarantee, flood-fill reveal, flagging, win/loss detection, timer, and mine counter.
Uses `rich` (already project dependency) for terminal display.

## Technical Context

**Language/Version**: Python 3.11+
**Primary Dependencies**: rich (display), readchar (keyboard input) — both already in project
**Storage**: N/A (no persistence required for v1)
**Testing**: pytest
**Target Platform**: Terminal (cross-platform)
**Project Type**: CLI game (library + CLI entry point)
**Performance Goals**: <100ms response to any player action
**Constraints**: Single-player, local, no persistence, no networking
**Scale/Scope**: Single session game; grids up to 30×24

## Constitution Check

- [x] Simplicity Gate: Single project, no future-proofing, ≤3 modules
- [x] Anti-Abstraction Gate: No wrapper layers; rich used directly
- [x] Integration-First Gate: Tests use real Board/Game instances (no mocks)

## Project Structure

### Documentation (this feature)

```text
specs/001-minesweeper-game/
├── plan.md              # This file
├── data-model.md
├── contracts/
│   └── cli-contract.md
└── tasks.md
```

### Source Code

```text
minesweeper/
├── __init__.py
├── board.py      # Cell, Board — grid state, mine placement, reveal, flood-fill
├── game.py       # Game — session state, timer, actions (click/flag/restart)
├── display.py    # Terminal rendering via rich
└── cli.py        # Entry point: difficulty menu, game loop

tests/minesweeper/
├── __init__.py
├── test_board.py
└── test_game.py
```

## Implementation Phases

### Phase 1: Core Logic (board.py, game.py)

1. `Cell` dataclass: `is_mine`, `is_revealed`, `is_flagged`, `adjacent_mines`
2. `Board`: place mines post-first-click with safe-zone, flood-fill reveal, flag toggle
3. `GameState` enum: WAITING, ACTIVE, WON, LOST
4. `Game`: orchestrates Board, tracks timer and flags, exposes `click / flag / restart`

### Phase 2: Display + CLI (display.py, cli.py)

1. `render_board()`: rich-based grid with coloured numbers, flag/mine symbols
2. Status bar: timer (HH:MM:SS), mine counter
3. Game loop: coordinate input (`r col row` / `f col row`), difficulty selection
4. Win/Loss end screen

### Phase 3: Tests

1. `test_board.py`: mine placement, safe-first-click, flood-fill, win detection
2. `test_game.py`: state transitions, flag counter, restart
