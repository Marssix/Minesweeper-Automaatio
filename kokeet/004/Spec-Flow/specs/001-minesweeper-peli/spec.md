# Minesweeper Peli (Miinaharava) — Feature Specification

**Feature ID**: 001-minesweeper-peli
**Branch**: feature/001-minesweeper-peli
**Status**: Spec phase
**Date**: 2026-03-30

---

## Feature overview

Build a fully playable classic Minesweeper game that runs directly in any modern browser using
only vanilla HTML, CSS, and JavaScript — no frameworks, no build tools, no external dependencies.
The deliverable is a self-contained set of static files (index.html, style.css, game.js)
that can be opened via the file:// protocol without a server.

The game replicates the canonical Minesweeper experience: a rectangular grid of hidden cells
that may conceal mines, a left-click reveal mechanic with recursive flood-fill for empty areas,
right-click flagging, a live mine counter, an elapsed-time timer, win/loss detection, and a
new-game reset button. Three difficulty presets (Beginner, Intermediate, Expert) control board
size and mine density.

---