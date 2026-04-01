# Implementation Plan: Minesweeper

**Created**: 2026-03-27
**Branch**: 001-minesweeper

## Approach

Yksitiedostoinen (single-file) vanilla web-sovellus: yksi `index.html` joka sisältää HTML-rakenteen, CSS-tyylit `<style>`-tagissa ja pelilogiikan `<script>`-tagissa. Ei rakennustyökaluja, ei riippuvuuksia.

**Teknologiat:**
- HTML5
- CSS3 (Grid layout ruudukolle, CSS-muuttujat väreille)
- Vanilla JavaScript (ES2020+)

## Arkkitehtuuri

### Tietorakenteet

```
GameState {
  rows: number
  cols: number
  mineCount: number
  board: Cell[][]    // 2D-taulukko
  gameOver: boolean
  won: boolean
  started: boolean   // onko ensimmäinen napsautus tehty
  flagCount: number
  timerInterval: id
}

Cell {
  isMine: boolean
  isRevealed: boolean
  isFlagged: boolean
  neighborCount: number  // 0–8
}
```

### Moduulit (funktiot)

| Funktio | Vastuu |
|---------|--------|
| `initGame(difficulty)` | Nollaa tilan, luo tyhjä board, piirtää UI:n |
| `placeMines(firstRow, firstCol)` | Sijoittaa miinat satunnaisesti, välttää first-cell |
| `calcNeighbors()` | Laskee jokaiselle solulle naapurimiinalukeman |
| `revealCell(row, col)` | Paljastaa solun; käynnistää flood-fill jos 0; tarkistaa voiton |
| `floodFill(row, col)` | BFS/rekursio tyhjien solujen paljastamiseen |
| `toggleFlag(row, col)` | Asettaa/poistaa lipun, päivittää laskurin |
| `checkWin()` | Tarkistaa voittoehdon |
| `endGame(won)` | Pysäyttää kellon, näyttää tulos-ilmoituksen |
| `renderBoard()` | Rakentaa DOM-ruudukon CSS Gridillä |
| `startTimer()` / `stopTimer()` | Hallinnoi sekuntikelloa |

## Steps

1. **HTML-rakenne** — header (laskuri, nappula, kello), vaikeustason valinta, ruudukko-container
2. **CSS** — Grid layout, solun tyylit (paljastettu/piilotettu/lippu/miina), numero-värit, responsiivisuus
3. **GameState-alustus** — `initGame(difficulty)` ja vaikeustasojen vakiot
4. **Miinojen sijoitus** — `placeMines()` first-click-suojalla, `calcNeighbors()`
5. **Solun paljastus** — `revealCell()` + `floodFill()` BFS:llä
6. **Lippu-toiminto** — `toggleFlag()` oikealla hiirenpainikkeella
7. **Pelin päättyminen** — häviö (miina paljastuu) ja voitto (kaikki turvalliset paljastettu)
8. **UI-palaute** — kello, miinalaskuri, voitto/häviö-viesti, uudelleenpeli-nappi

## Dependencies

- Ei ulkoisia riippuvuuksia
- Vaatii modernin selaimen (ES2020+ tuki)

## Risks

- **Flood-fill suorituskyky**: suurella kentällä (30×16) syvä rekursio voi aiheuttaa stack overflow → käytetään iteratiivista BFS:ää rekursion sijaan
- **Miinojen sijoitus first-click-suojalla**: jos miinoja on paljon suhteessa kenttäkokoon, sijoitusalgoritmilla voi olla vaikeuksia löytää vapaita soluja → käytetään shuffle-algoritmiä (Fisher-Yates) ja suodatetaan first-cell pois
