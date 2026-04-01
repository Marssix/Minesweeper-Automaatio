# Quickstart: Minesweeper Browser Game

**Branch**: `001-minesweeper`

## Play the Game

No installation required.

```bash
# Option 1: Open directly in browser
open src/index.html          # macOS
start src/index.html         # Windows
xdg-open src/index.html      # Linux

# Option 2: Serve with any static file server (optional)
npx serve src
python3 -m http.server 8080 --directory src
```

## Run Tests

```bash
open test.html      # macOS
start test.html     # Windows
```

Open `test.html` in any modern browser. Test results appear on the page.

## File Structure

```
src/
├── index.html   ← Open this to play
├── style.css    ← Styles
└── game.js      ← All game logic

test.html        ← Open this to run tests
```

## How to Play

- **Left-click** a cell to reveal it
- **Right-click** a cell to place/remove a flag
- Reveal all 71 safe cells to win
- Click a mine and you lose
- Click the smiley button (or the restart button) to start a new game
