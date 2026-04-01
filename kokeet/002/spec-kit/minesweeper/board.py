"""Board module: Cell and Board — grid state, mine placement, reveal, flood-fill."""
from __future__ import annotations

import random
from dataclasses import dataclass, field
from typing import Iterator


@dataclass
class Cell:
    is_mine: bool = False
    is_revealed: bool = False
    is_flagged: bool = False
    adjacent_mines: int = 0


class Board:
    def __init__(self, width: int, height: int, mine_count: int) -> None:
        if width < 2 or height < 2:
            raise ValueError("Grid must be at least 2x2")
        if mine_count < 1:
            raise ValueError("Must have at least 1 mine")
        if mine_count >= width * height:
            raise ValueError("Mine count must be less than total cell count")

        self.width = width
        self.height = height
        self.mine_count = mine_count
        self._cells: list[list[Cell]] = [
            [Cell() for _ in range(width)] for _ in range(height)
        ]
        self._mines_placed = False

    # ------------------------------------------------------------------
    # Public accessors
    # ------------------------------------------------------------------

    def cell(self, col: int, row: int) -> Cell:
        """Return cell at (col, row) — both 0-indexed."""
        return self._cells[row][col]

    def all_cells(self) -> Iterator[tuple[int, int, Cell]]:
        """Yield (col, row, cell) for every cell."""
        for row in range(self.height):
            for col in range(self.width):
                yield col, row, self._cells[row][col]

    def flag_count(self) -> int:
        return sum(1 for _, _, c in self.all_cells() if c.is_flagged)

    def revealed_count(self) -> int:
        return sum(1 for _, _, c in self.all_cells() if c.is_revealed)

    # ------------------------------------------------------------------
    # Mine placement (deferred until first click)
    # ------------------------------------------------------------------

    def place_mines(self, safe_col: int, safe_row: int) -> None:
        """Place mines randomly, guaranteeing safe_col/row and all neighbours are mine-free."""
        if self._mines_placed:
            return

        safe_zone = set(self._neighbours(safe_col, safe_row))
        safe_zone.add((safe_col, safe_row))

        candidates = [
            (c, r)
            for r in range(self.height)
            for c in range(self.width)
            if (c, r) not in safe_zone
        ]

        # If there are not enough candidates outside the safe zone, expand the pool
        # by allowing some safe-zone cells (last resort for very dense grids)
        if len(candidates) < self.mine_count:
            candidates = [
                (c, r)
                for r in range(self.height)
                for c in range(self.width)
                if (c, r) != (safe_col, safe_row)
            ]

        mine_positions = set(random.sample(candidates, self.mine_count))

        for col, row, cell in self.all_cells():
            cell.is_mine = (col, row) in mine_positions

        for col, row, cell in self.all_cells():
            if not cell.is_mine:
                cell.adjacent_mines = sum(
                    1
                    for nc, nr in self._neighbours(col, row)
                    if self._cells[nr][nc].is_mine
                )

        self._mines_placed = True

    # ------------------------------------------------------------------
    # Player actions
    # ------------------------------------------------------------------

    def reveal(self, col: int, row: int) -> bool:
        """Reveal cell. Returns True if a mine was hit, False otherwise."""
        cell = self.cell(col, row)
        if cell.is_revealed or cell.is_flagged:
            return False

        if cell.is_mine:
            cell.is_revealed = True
            return True

        self._flood_fill(col, row)
        return False

    def toggle_flag(self, col: int, row: int) -> None:
        cell = self.cell(col, row)
        if not cell.is_revealed:
            cell.is_flagged = not cell.is_flagged

    def is_won(self) -> bool:
        """True when every non-mine cell has been revealed."""
        return all(
            cell.is_revealed
            for _, _, cell in self.all_cells()
            if not cell.is_mine
        )

    def reveal_all_mines(self) -> None:
        """Reveal all mine cells (called on loss)."""
        for _, _, cell in self.all_cells():
            if cell.is_mine:
                cell.is_revealed = True

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------

    def _neighbours(self, col: int, row: int) -> list[tuple[int, int]]:
        result = []
        for dc in (-1, 0, 1):
            for dr in (-1, 0, 1):
                if dc == 0 and dr == 0:
                    continue
                nc, nr = col + dc, row + dr
                if 0 <= nc < self.width and 0 <= nr < self.height:
                    result.append((nc, nr))
        return result

    def _flood_fill(self, col: int, row: int) -> None:
        """Reveal cell and recursively reveal empty neighbours."""
        stack = [(col, row)]
        while stack:
            c, r = stack.pop()
            cell = self._cells[r][c]
            if cell.is_revealed or cell.is_flagged or cell.is_mine:
                continue
            cell.is_revealed = True
            if cell.adjacent_mines == 0:
                stack.extend(self._neighbours(c, r))
