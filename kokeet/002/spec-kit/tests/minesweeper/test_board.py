"""Tests for minesweeper.board — Board and Cell logic."""
import pytest
from minesweeper.board import Board, Cell


# ---------------------------------------------------------------------------
# Board construction
# ---------------------------------------------------------------------------

class TestBoardConstruction:
    def test_valid_board_created(self):
        b = Board(9, 9, 10)
        assert b.width == 9
        assert b.height == 9
        assert b.mine_count == 10

    def test_rejects_too_small_grid(self):
        with pytest.raises(ValueError):
            Board(1, 9, 5)

    def test_rejects_mines_equal_to_cells(self):
        with pytest.raises(ValueError):
            Board(3, 3, 9)

    def test_rejects_mines_exceeding_cells(self):
        with pytest.raises(ValueError):
            Board(3, 3, 100)

    def test_all_cells_start_unrevealed(self):
        b = Board(5, 5, 3)
        for _, _, cell in b.all_cells():
            assert not cell.is_revealed
            assert not cell.is_flagged
            assert not cell.is_mine


# ---------------------------------------------------------------------------
# Mine placement & safe-first-click
# ---------------------------------------------------------------------------

class TestMinePlacement:
    def test_correct_mine_count_after_placement(self):
        b = Board(9, 9, 10)
        b.place_mines(4, 4)
        mines = sum(1 for _, _, c in b.all_cells() if c.is_mine)
        assert mines == 10

    def test_safe_first_click_cell_not_mine(self):
        for _ in range(20):
            b = Board(9, 9, 10)
            b.place_mines(4, 4)
            assert not b.cell(4, 4).is_mine

    def test_safe_first_click_neighbours_not_mine(self):
        for _ in range(20):
            b = Board(9, 9, 10)
            b.place_mines(0, 0)
            assert not b.cell(0, 0).is_mine
            assert not b.cell(1, 0).is_mine
            assert not b.cell(0, 1).is_mine
            assert not b.cell(1, 1).is_mine

    def test_adjacent_counts_correct(self):
        b = Board(3, 3, 1)
        # Force mine at (0, 0)
        b.place_mines(2, 2)  # safe zone is bottom-right corner
        # Count mines
        mine_positions = {(c, r) for c, r, cell in b.all_cells() if cell.is_mine}
        for col, row, cell in b.all_cells():
            if not cell.is_mine:
                expected = sum(
                    1
                    for dc in (-1, 0, 1)
                    for dr in (-1, 0, 1)
                    if not (dc == 0 and dr == 0)
                    and (col + dc, row + dr) in mine_positions
                )
                assert cell.adjacent_mines == expected

    def test_place_mines_idempotent(self):
        b = Board(9, 9, 10)
        b.place_mines(4, 4)
        positions_1 = {(c, r) for c, r, cell in b.all_cells() if cell.is_mine}
        b.place_mines(4, 4)  # second call — should be no-op
        positions_2 = {(c, r) for c, r, cell in b.all_cells() if cell.is_mine}
        assert positions_1 == positions_2


# ---------------------------------------------------------------------------
# Reveal & flood-fill
# ---------------------------------------------------------------------------

class TestReveal:
    def _board_no_mines(self):
        """3x3 board with 1 mine forced away from centre via safe zone."""
        b = Board(3, 3, 1)
        b.place_mines(1, 1)  # safe zone = whole 3x3 board, mine ends up somewhere else
        return b

    def test_reveal_returns_false_for_safe_cell(self):
        b = Board(9, 9, 10)
        b.place_mines(4, 4)
        hit = b.reveal(4, 4)
        assert hit is False
        assert b.cell(4, 4).is_revealed

    def test_reveal_mine_returns_true(self):
        b = Board(9, 9, 10)
        b.place_mines(4, 4)
        mine_col, mine_row = next(
            (c, r) for c, r, cell in b.all_cells() if cell.is_mine
        )
        hit = b.reveal(mine_col, mine_row)
        assert hit is True

    def test_flagged_cell_not_revealed(self):
        b = Board(9, 9, 10)
        b.place_mines(0, 0)
        b.toggle_flag(4, 4)
        b.reveal(4, 4)
        assert not b.cell(4, 4).is_revealed

    def test_already_revealed_cell_noop(self):
        b = Board(9, 9, 10)
        b.place_mines(4, 4)
        b.reveal(4, 4)
        # Calling again should not raise or change state
        b.reveal(4, 4)
        assert b.cell(4, 4).is_revealed

    def test_flood_fill_expands_empty_region(self):
        # Build a board where first click is on an isolated empty region
        # Use a big board with few mines so most cells are empty (adj=0)
        b = Board(9, 9, 1)
        b.place_mines(8, 8)  # mine in corner, safe zone covers top-left area
        # Reveal top-left corner — should cascade
        b.reveal(0, 0)
        assert b.revealed_count() > 1


# ---------------------------------------------------------------------------
# Flag toggle
# ---------------------------------------------------------------------------

class TestFlag:
    def test_flag_unrevealed_cell(self):
        b = Board(9, 9, 10)
        b.toggle_flag(3, 3)
        assert b.cell(3, 3).is_flagged

    def test_unflag_flagged_cell(self):
        b = Board(9, 9, 10)
        b.toggle_flag(3, 3)
        b.toggle_flag(3, 3)
        assert not b.cell(3, 3).is_flagged

    def test_cannot_flag_revealed_cell(self):
        b = Board(9, 9, 10)
        b.place_mines(3, 3)
        b.reveal(3, 3)
        b.toggle_flag(3, 3)
        assert not b.cell(3, 3).is_flagged

    def test_flag_count(self):
        b = Board(9, 9, 10)
        b.toggle_flag(0, 0)
        b.toggle_flag(1, 1)
        assert b.flag_count() == 2


# ---------------------------------------------------------------------------
# Win detection
# ---------------------------------------------------------------------------

class TestWinDetection:
    def test_not_won_at_start(self):
        b = Board(3, 3, 1)
        assert not b.is_won()

    def test_won_when_all_safe_cells_revealed(self):
        b = Board(3, 3, 1)
        b.place_mines(0, 0)
        mine_pos = next((c, r) for c, r, cell in b.all_cells() if cell.is_mine)
        for col, row, cell in b.all_cells():
            if (col, row) != mine_pos:
                b._cells[row][col].is_revealed = True
        assert b.is_won()


# ---------------------------------------------------------------------------
# reveal_all_mines
# ---------------------------------------------------------------------------

class TestRevealAllMines:
    def test_all_mines_revealed(self):
        b = Board(9, 9, 10)
        b.place_mines(4, 4)
        b.reveal_all_mines()
        for _, _, cell in b.all_cells():
            if cell.is_mine:
                assert cell.is_revealed
