"""Terminal display for Minesweeper using rich."""
from __future__ import annotations

from rich.console import Console
from rich.style import Style
from rich.table import Table
from rich import box

from minesweeper.board import Cell
from minesweeper.game import Game, GameState

console = Console()

# Number colours (1-8)
_NUM_STYLES = [
    None,
    Style(color="blue", bold=True),        # 1
    Style(color="green", bold=True),        # 2
    Style(color="red", bold=True),          # 3
    Style(color="dark_blue", bold=True),    # 4
    Style(color="dark_red", bold=True),     # 5
    Style(color="cyan", bold=True),         # 6
    Style(color="magenta", bold=True),      # 7
    Style(color="bright_black", bold=True), # 8
]


def _cell_text(cell: Cell, game_over: bool) -> tuple[str, Style | None]:
    """Return (text, style) for a cell."""
    if cell.is_revealed:
        if cell.is_mine:
            return "💣", Style(bold=True)
        if cell.adjacent_mines == 0:
            return " ", None
        return str(cell.adjacent_mines), _NUM_STYLES[cell.adjacent_mines]
    if cell.is_flagged:
        return "🚩", Style(bold=True)
    if game_over and cell.is_mine:
        # unrevealed mine after loss (shouldn't happen — board reveals all mines)
        return "💣", None
    return "·", Style(color="bright_black")


def _fmt_time(seconds: int) -> str:
    m, s = divmod(seconds, 60)
    h, m = divmod(m, 60)
    if h:
        return f"{h:02d}:{m:02d}:{s:02d}"
    return f"{m:02d}:{s:02d}"


def render(game: Game) -> None:
    """Clear screen and draw the full game board."""
    console.clear()

    board = game.board
    game_over = game.state in (GameState.WON, GameState.LOST)

    # --- Status bar ---
    if game.state == GameState.WON:
        status = "[bold green]YOU WIN! 🎉[/]"
    elif game.state == GameState.LOST:
        status = "[bold red]GAME OVER 💥[/]"
    elif game.state == GameState.WAITING:
        status = "[bold]Minesweeper[/] — click to start"
    else:
        status = f"[bold]Time:[/] {_fmt_time(game.elapsed_seconds)}  [bold]Mines:[/] {game.mines_remaining}"

    console.print(
        f"  {status}",
        highlight=False,
    )
    console.print()

    # --- Column header ---
    col_header = "     " + "  ".join(f"{c + 1:2d}" for c in range(board.width))
    console.print(col_header, style="dim")

    # --- Grid ---
    for row in range(board.height):
        row_label = f"{row + 1:3d}  "
        parts: list[str] = []
        for col in range(board.width):
            cell = board.cell(col, row)
            text, style = _cell_text(cell, game_over)
            if style:
                parts.append(f"[{style}]{text}[/]")
            else:
                parts.append(text)
        console.print(row_label + "  ".join(parts), highlight=False)

    console.print()

    # --- Command help ---
    if game.state in (GameState.WAITING, GameState.ACTIVE):
        console.print(
            "  [dim]r <col> <row>[/]  reveal    "
            "[dim]f <col> <row>[/]  flag/unflag    "
            "[dim]n[/]  new game    [dim]q[/]  quit",
            highlight=False,
        )
    else:
        console.print(
            "  [dim]n[/]  new game    [dim]q[/]  quit",
            highlight=False,
        )


def render_menu() -> None:
    """Print difficulty selection menu."""
    console.clear()
    console.print("[bold]Minesweeper[/]\n")
    console.print("  [bold]1[/]  Beginner      (9×9,   10 mines)")
    console.print("  [bold]2[/]  Intermediate  (16×16, 40 mines)")
    console.print("  [bold]3[/]  Expert        (30×16, 99 mines)")
    console.print("  [bold]4[/]  Custom")
    console.print("  [bold]q[/]  Quit\n")
