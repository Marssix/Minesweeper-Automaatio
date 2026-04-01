# Tasks: Minesweeper

**Created**: 2026-03-27
**Branch**: 001-minesweeper

## Task List

- [ ] **T1** Luo `minesweeper/index.html` — perus HTML-runko (head, body, header, main)
- [ ] **T2** Lisää CSS — layout, ruudukon tyylit, solujen tilat (piilotettu, paljastettu, lippu, miina), numero-värit
- [ ] **T3** Toteuta `GameState`-objekti ja vaikeustasojen vakiot (`EASY`, `MEDIUM`, `HARD`)
- [ ] **T4** Toteuta `initGame(difficulty)` — nollaa tila, luo tyhjä board, kutsuu `renderBoard()`
- [ ] **T5** Toteuta `placeMines(firstRow, firstCol)` Fisher-Yates-sekoituksella + first-click-suoja
- [ ] **T6** Toteuta `calcNeighbors()` — laskee naapurimiinalukeman jokaiselle solulle
- [ ] **T7** Toteuta `revealCell(row, col)` — paljastaa solun, laukaisee flood-fill jos naapureita=0
- [ ] **T8** Toteuta `floodFill(row, col)` iteratiivisena BFS:nä
- [ ] **T9** Toteuta `toggleFlag(row, col)` + miinalaskurin päivitys
- [ ] **T10** Toteuta `checkWin()` ja `endGame(won)` — kello pysähtyy, viesti näytetään
- [ ] **T11** Toteuta sekuntikello (`startTimer`, `stopTimer`)
- [ ] **T12** Lisää vaikeustason valinta UI:hin (radio-napit tai select) ja uudelleenpeli-nappi
- [ ] **T13** Testaa manuaalisesti kaikki acceptance criteria selaimessa

## Estimation

| Tehtävä | Arvio |
|---------|-------|
| T1–T2 HTML + CSS | S |
| T3–T4 Tilan alustus | S |
| T5–T6 Miinat + naapurit | S |
| T7–T8 Paljastus + flood-fill | M |
| T9 Liput | S |
| T10–T11 Pelin päättyminen + kello | S |
| T12 UI-kontrollit | S |
| T13 Testaus | S |
