"""Game module: session state, timer, and high-level player actions."""
from __future__ import annotations

import time
from dataclasses import dataclass
from enum import Enum, auto

from minesweeper.board import Board


class GameState(Enum):
    WAITING = auto()   # before first click
    ACTIVE = auto()    # in progress
    WON = auto()
    LOST = auto()


@dataclass
class Difficulty:
    name: str
    width: int
    height: int
    mines: int


DIFFICULTIES = {
    "beginner": Difficulty("Beginner", 9, 9, 10),
    "intermediate": Difficulty("Intermediate", 16, 16, 40),
    "expert": Difficulty("Expert", 30, 16, 99),
}


class Game:
    def __init__(self, width: int, height: int, mines: int) -> None:
        self.width = width
        self.height = height
        self.mines = mines
        self._board = Board(width, height, mines)
        self._state = GameState.WAITING
        self._start_time: float | None = None
        self._end_time: float | None = None

    # ------------------------------------------------------------------
    # Properties
    # ------------------------------------------------------------------

    @property
    def board(self) -> Board:
        return self._board

    @property
    def state(self) -> GameState:
        return self._state

    @property
    def elapsed_seconds(self) -> int:
        if self._start_time is None:
            return 0
        end = self._end_time if self._end_time is not None else time.monotonic()
        return int(end - self._start_time)

    @property
    def mines_remaining(self) -> int:
        """Total mines minus number of placed flags."""
        return self.mines - self._board.flag_count()

    # ------------------------------------------------------------------
    # Player actions
    # ------------------------------------------------------------------

    def click(self, col: int, row: int) -> None:
        """Reveal cell at (col, row). No-op if game is not active/waiting."""
        if self._state not in (GameState.WAITING, GameState.ACTIVE):
            return

        if self._state == GameState.WAITING:
            self._board.place_mines(col, row)
            self._start_time = time.monotonic()
            self._state = GameState.ACTIVE

        hit_mine = self._board.reveal(col, row)

        if hit_mine:
            self._board.reveal_all_mines()
            self._end_time = time.monotonic()
            self._state = GameState.LOST
        elif self._board.is_won():
            self._end_time = time.monotonic()
            self._state = GameState.WON

    def flag(self, col: int, row: int) -> None:
        """Toggle flag on cell. No-op if game is over."""
        if self._state not in (GameState.WAITING, GameState.ACTIVE):
            return
        self._board.toggle_flag(col, row)

    def restart(self) -> None:
        """Reset to a fresh game with the same configuration."""
        self._board = Board(self.width, self.height, self.mines)
        self._state = GameState.WAITING
        self._start_time = None
        self._end_time = None

    # ------------------------------------------------------------------
    # Factory helpers
    # ------------------------------------------------------------------

    @classmethod
    def from_difficulty(cls, key: str) -> "Game":
        d = DIFFICULTIES[key.lower()]
        return cls(d.width, d.height, d.mines)

    @classmethod
    def custom(cls, width: int, height: int, mines: int) -> "Game":
        return cls(width, height, mines)
