# Analyysi: Spec-Flow — Minesweeper-toteutus

**Kohde:** `kokeet/002/Spec-Flow`
**Feature:** `001-minesweeper-peli`
**Analysoitu:** 2026-03-28

---

## 1. Teknologia

### Pinon valinta

| Kerros | Teknologia | Perustelu |
|--------|-----------|-----------|
| Rakenne | HTML5 (semanttiset elementit) | Ei frameworkia — suora `file://`-avaus ilman build-askelta |
| Tyyli | CSS3 (CSS Grid, Flexbox) | Ruudukko toteutettu `inline-grid` + `repeat(cols, 32px)` JS:stä asetettuna |
| Logiikka | Vanilla JavaScript (ES6+, `'use strict'`) | Ei ulkoisia riippuvuuksia, ei npm-paketteja |
| Kääntäminen | Ei tarvita | Staattiset tiedostot, selain suorittaa suoraan |

**Kolme tiedostoa:**
```
minesweeper/
├── index.html   (~60 riviä)  — rakenne, overlay-elementit, vaikeustasovalikko
├── style.css   (~270 riviä)  — CSS Grid, solutilat, numerovärit, overlayt
└── game.js     (~509 riviä)  — koko pelilogiikka
```

### Arkkitehtuuri (game.js)

Koodi on jaettu neljään vastuualueeseen yhden tiedoston sisällä:

**GameState** — Yhtenäinen tietorakenne, ei DOM-pääsyä.
Kentät: `board`, `mineLocations` (Set), `gameStatus`, `timerInterval`, `elapsedSeconds`, `flagCount`, `revealedCount`, `difficulty`, `firstClick`.

**GameLogic** — Puhtaat funktiot, ei sivuvaikutuksia.
- `buildEmptyBoard(rows, cols)` — luo tyhjan 2D-taulukon
- `getNeighbors(row, col, rows, cols)` — palauttaa voimassa olevat naapurit
- `generateMines(rows, cols, mineCount, excludeCell)` — **Fisher-Yates shuffle**, poissulkee klikatun ruudun + 8 naapuria (safe first click)
- `stampMines(board, mineLocations, rows, cols)` — sijoittaa miinat ja laskee naapuriluvut
- `floodFill(board, startRow, startCol, rows, cols)` — **BFS-leveyshaku**, avaa tyhjien ruutujen ketjut
- `checkWin(revealedCount, rows, cols, totalMines)` — O(1) voittotarkistus `revealedCount`-laskurin avulla

**BoardRenderer** — Kaikki DOM-kirjoitukset. Lukee GameStatesta, kirjoittaa elementteihin.

**EventHandlers** — Yhdistää DOM-tapahtumat logiikkaan. Käyttää tapahtumadelegointia (`boardEl.onclick`) yksittäisten kuuntelijoiden sijaan.

### Algoritmit

| Algoritmi | Toteutus | Sijainti |
|-----------|----------|----------|
| Safe first click | Fisher-Yates shuffle poissuljentaluettelolla | `generateMines()` rivi 86 |
| Flood-fill | BFS-jono `Set`-vierailtujen seurantaan | `floodFill()` rivi 148 |
| Voittotarkistus | O(1) juokseva laskuri `revealedCount` | `checkWin()` rivi 180 |

### CSS-tekniikka

- CSS Grid: `grid-template-columns: repeat(${cols}, 32px)` asetetaan JS:stä — sama koodi toimii kaikille kolmelle vaikeustasolle
- Solutilat CSS-luokkina: `.cell`, `.revealed`, `.flagged`, `.mine`, `.mine-hit`, `.wrong-flag`, `.n1`–`.n8`
- Klassiset Minesweeper-värit: sininen (#0000ff) = 1, vihreä (#007b00) = 2, punainen (#ff0000) = 3 jne.
- Overlayt: `position: fixed; display: none` → `display: flex` luokkaa poistamalla

### Tietoturva

- Ei `eval()`, ei `innerHTML` käyttäjädatalla — solut asetetaan `textContent`-attribuutilla
- Ei ulkoisia verkkopyyntöjä
- Ei `localStorage`-tallennusta (rajattu scopesta ulos)
- `DEBUG = false` — kehityslokitus oletuksena pois päältä

---

## 2. Dokumentaatio

### Spec-Flow-työnkulun artefaktit

| Tiedosto | Sisältö | Vaihe |
|----------|---------|-------|
| `specs/001-minesweeper-peli/spec.md` | Täydellinen vaatimusmäärittely: US1–US8, FR-001–006, NFR-001–004, hyväksymiskriteerit, reunatapaukset | spec ✓ |
| `specs/001-minesweeper-peli/plan.md` | Arkkitehtuurisuunnitelma: komponenttisuunnittelu, datamallit, algoritmikuvaukset, visuaalisuunnitelma, työmääräarvio (~5–6 h) | plan ✓ |
| `specs/001-minesweeper-peli/state.yaml` | Työnkulun tilatiedosto: vaiheiden status, luokittelu, current_phase | jatkuva |
| `Spec-Flow_toteutus.txt` | Automaattinen yhteenveto spec- ja implement-vaiheen tuloksista | automaattinen |

### Työnkulun vaiheiden tila

```
spec       ✓ completed
clarify    ○ pending   (ohitettu — ei avoimia kysymyksiä)
plan       ✓ completed
tasks      ○ pending   (tasks.md puuttuu — /tasks-komento ajamatta)
implement  ✓ completed
optimize   ○ pending   (current_phase)
ship       ○ pending
```

**Huomio:** `tasks`-vaihe ohitettiin — `tasks.md`-tiedostoa ei luotu. Toteutus tehtiin suoraan `plan.md`:n pohjalta ilman virallista TDD-tehtäväluetteloa.

### Koodin sisäinen dokumentaatio

- JSDoc-tyyppiset kommentit jokaiselle funktiokohteelle (`game.js`)
- Osiojakajat `// ---` selkiyttävät arkkitehtuurin neljä kerrosta
- `plan.md` kuvaa visuaalisen suunnitelman (solutilat, numerovärit) taulukoina

### Puutteet

- `research.md` mainitaan `plan.md`:ssä mutta tiedostoa ei löydy hakemistosta
- `tasks.md` puuttuu — TDD-tehtäväluettelo jäi generoimatta
- Koodissa ei ole erillisiä README-tiedostoja `minesweeper/`-kansiossa

---

## 3. Testit

### Nykytila: ei automaattitestejä

Projektissa ei ole yhtään testitiedostoa. `minesweeper/`-kansiossa on vain kolme tuotantotiedostoa.

### Suunniteltu testaustapa (plan.md)

`plan.md` tunnistaa testattavuuden arkkitehtuuripäätöksenä:

> "Pure functions in GameLogic (generateMines, buildBoard, floodFill, checkWin, getNeighbors) can be unit tested without a DOM. Suggested: add a tests.js with manual assertions runnable in browser console as a P3 enhancement. MVP relies on manual browser testing against acceptance scenarios in spec.md."

Eli testit luokiteltiin **P3-parannuksiksi**, ei MVP:n osaksi.

### Testattavuuden arviointi

Arkkitehtuuri on suunniteltu testattavuus mielessä:

| Komponentti | Testattavuus | Syy |
|-------------|-------------|-----|
| `GameLogic` | Korkea | Puhtaat funktiot, ei DOM-riippuvuuksia |
| `GameState` | Korkea | Pelkkä dataobjekti |
| `BoardRenderer` | Matala | Vaatii DOM:in |
| `EventHandlers` | Keskitaso | DOM + logiikka yhdistettynä |

### Hyväksymistestaus (manuaalinen)

`spec.md` määrittelee 4 hyväksymisskenaariota:
1. Ruudun klikkaus paljastaa ruudun ja flood-fill toimii
2. Oikeaklikkaus asettaa/poistaa lipun
3. Miinaan osuminen paljastaa kaikki miinat ja näyttää häviöviestin
4. Kaikki ei-miinaRuudut avattu → voittoviesti + aika

Nämä ovat manuaalisia selaintestitapauksia, ei automatisoituja.

### Reunatapausten kattavuus

`spec.md` dokumentoi kolme reunatapausta:
- Ensimmäinen klikkaus ei osu miinaan (toteutettu `generateMines`-funktiossa)
- Tyhjä ruutu avaa naapurit rekursiivisesti (toteutettu BFS-flood-fillissä)
- Lippurajoitus: uusia lippuja ei lisätä kun `flagCount >= mines` (toteutettu `handleRightClick`-funktiossa)

---

## Yhteenveto

| Osa-alue | Arvio |
|----------|-------|
| Teknologiavalinta | Sopiva tehtävään — ei ylikompleksisuutta, toimii suoraan selaimessa |
| Arkkitehtuuri | Selkeä vastuunjako neljään kerrokseen, testattavat puhtaat funktiot |
| Dokumentaatio | Kattava spec + plan, workflow-tila seurattu; tasks.md ja research.md puuttuvat |
| Testit | Ei automaattitestejä — arkkitehtuuri sallii ne, mutta niitä ei toteutettu |
| Spec-Flow-workflow | 3/7 vaihetta suoritettu (spec, plan, implement); optimize ja ship ajoittamatta |
