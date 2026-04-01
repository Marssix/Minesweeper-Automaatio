"""CLI entry point for Minesweeper — difficulty selection and game loop."""
from __future__ import annotations

import sys

from rich.console import Console

from minesweeper.display import console, render, render_menu
from minesweeper.game import Game, GameState

_console = Console()


# ---------------------------------------------------------------------------
# Input parsing
# ---------------------------------------------------------------------------

def _parse_coords(parts: list[str], width: int, height: int) -> tuple[int, int] | None:
    """Parse ['col', 'row'] into 0-indexed (col, row), or return None on error."""
    if len(parts) < 2:
        return None
    try:
        col = int(parts[0]) - 1
        row = int(parts[1]) - 1
    except ValueError:
        return None
    if not (0 <= col < width and 0 <= row < height):
        return None
    return col, row


def _prompt(msg: str = "> ") -> str:
    try:
        return input(msg).strip().lower()
    except (EOFError, KeyboardInterrupt):
        return "q"


# ---------------------------------------------------------------------------
# Game loop
# ---------------------------------------------------------------------------

def _game_loop(game: Game) -> bool:
    """Run the game until it ends or the user quits.
    Returns True if the user wants a new game, False to quit."""
    while True:
        render(game)

        raw = _prompt()
        if not raw:
            continue

        tokens = raw.split()
        cmd = tokens[0]

        if cmd == "q":
            return False

        if cmd == "n":
            return True

        if cmd in ("r", "f"):
            coords = _parse_coords(tokens[1:], game.width, game.height)
            if coords is None:
                _show_error(f"Invalid coordinates — use: {cmd} <col> <row>  (1-indexed)")
                continue
            col, row = coords
            if cmd == "r":
                game.click(col, row)
            else:
                game.flag(col, row)

            if game.state in (GameState.WON, GameState.LOST):
                render(game)
                _prompt("Press Enter for a new game, or type q to quit: ")
                return True
        else:
            _show_error("Unknown command. Use r/f <col> <row>, n for new game, q to quit.")


def _show_error(msg: str) -> None:
    console.print(f"  [bold red]Error:[/] {msg}", highlight=False)
    _prompt("Press Enter to continue...")


# ---------------------------------------------------------------------------
# Difficulty / custom setup
# ---------------------------------------------------------------------------

def _choose_game() -> Game | None:
    """Show the difficulty menu and return a configured Game, or None to quit."""
    while True:
        render_menu()
        choice = _prompt("Select: ")

        if choice == "1":
            return Game.from_difficulty("beginner")
        if choice == "2":
            return Game.from_difficulty("intermediate")
        if choice == "3":
            return Game.from_difficulty("expert")
        if choice == "4":
            return _custom_game()
        if choice in ("q", "quit"):
            return None
        _show_error("Please enter 1, 2, 3, 4, or q.")


def _custom_game() -> Game | None:
    console.clear()
    console.print("[bold]Custom Game[/]\n")
    try:
        width = int(_prompt("Width  (2-50): "))
        height = int(_prompt("Height (2-30): "))
        mines = int(_prompt("Mines        : "))
    except ValueError:
        _show_error("Please enter whole numbers.")
        return _custom_game()

    try:
        return Game.custom(width, height, mines)
    except ValueError as exc:
        _show_error(str(exc))
        return _custom_game()


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main() -> None:
    while True:
        game = _choose_game()
        if game is None:
            console.print("Goodbye!")
            sys.exit(0)

        want_new = _game_loop(game)
        if not want_new:
            console.print("Goodbye!")
            sys.exit(0)


if __name__ == "__main__":
    main()
