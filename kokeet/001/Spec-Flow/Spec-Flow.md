# Spec-Flow: Toteutuksen analyysi

**Projekti**: Minesweeper — selaimessa pelattava klassinen miinalaiva
**Haara**: `feat/001-minesweeper-peli-selaimessa-pelattava-klassinen`
**Analyysipäivä**: 2026-03-28

---

## 1. Teknologia

### Pelitoteutus

| Komponentti | Teknologia |
|-------------|------------|
| Rakenne | HTML5 (41 riviä) |
| Ulkoasu | CSS3 (285 riviä) |
| Logiikka | JavaScript ES2020+ (783 riviä) |
| Riippuvuudet | 0 — täysin riippuvuukseton |
| Suoritusympäristö | Selain, ei build-vaihetta |

Peli toimii suoraan selaimessa ilman palvelinta, paketinhallintaa tai build-prosessia. Kaikki kolme tiedostoa (`index.html`, `style.css`, `game.js`) muodostavat valmiin kokonaisuuden.

### Spec-Flow-kehys (CI-työkalu)

Spec-Flow-työkalu itsessään käyttää Node.js-riippuvuuksia (`chalk`, `commander`, `inquirer`, `ora`, `fs-extra`, `colorjs.io`), mutta nämä eivät kuulu pelitoimitukseen.

---

## 2. Toteutuksen rakenne

### Hakemistorakenne

```
specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/
├── src/
│   ├── index.html          (41 riviä)   — HTML-runko, otsikko, kontrollit
│   ├── style.css           (285 riviä)  — CSS Grid -asettelu, Windows 95 -tyyli
│   └── game.js             (783 riviä)  — Pelilogiikka, 10 loogista osaa
└── tests/
    ├── harness.js          (33 riviä)   — Kevyt testiajuri
    ├── runner.html                      — Testien käynnistyssivu
    ├── test_F001_board_render.js
    ├── test_F002_mine_placement.js      (199 riviä)
    ├── test_F003_cell_reveal.js         (258 riviä)
    ├── test_F004_flag_placement.js      (206 riviä)
    ├── test_F005_win_lose.js            (346 riviä)
    ├── test_F006_timer.js               (335 riviä)
    └── test_F007_difficulty_reset.js    (337 riviä)
```

**Yhteensä**: 1 109 riviä toteutusta, 1 714 riviä testejä.

### game.js — 10 osiota

| Osio | Sisältö | Ominaisuus |
|------|---------|------------|
| 1 | Vakiot ja tila (`gameState`, `DIFFICULTIES`) | F001, F007 |
| 2 | Pelilaudan alustus (`initBoard`, `buildEmptyBoard`) | F001, F002 |
| 3 | Miinojen sijoitus (`placeMines`, `computeAdjacentCounts`) | F002 |
| 4 | Solun paljastus ja BFS-tulvatäyttö (`revealCell`, `floodFill`) | F003 |
| 5 | Lippujen hallinta (`toggleFlag`, `updateMineCounter`) | F004 |
| 6 | Voitto/häviö-tunnistus (`checkWin`, `triggerWin`, `triggerLose`) | F005 |
| 7 | Ajastin (`startTimer`, `tickTimer`, `stopTimer`) | F006 |
| 8 | Vaikeustaso ja nollaus (`startNewGame`, `setDifficulty`) | F007 |
| 9 | DOM-renderöinti (`renderBoard`, `updateCellDOM`) | F001 |
| 10 | Tapahtumankäsittelijät (`handleCellClick`, `handleCellRightClick`) | F001, F004 |

### Arkkitehtuuripäätökset (TD-01 – TD-06)

| Päätös | Ratkaisu | Perustelu |
|--------|----------|-----------|
| TD-01 | Iteratiivinen BFS (ei rekursiivinen) | Expert-laudalla 480 solua — rekursio ylivuotaisi kutsupinon |
| TD-02 | Miinat sijoitetaan vasta ensimmäisen klikkauksen jälkeen | Ensimmäinen klikki on aina turvallinen |
| TD-03 | DOM-nollaus korvaamalla kontti | Ei tarvita manuaalista `removeEventListener`-kutsua |
| TD-04 | Yksi `gameState`-singletoniobjekti | Helppo nollata, testata ja tarkastella |
| TD-05 | CSS-luokat visuaalisena totuutena | JS kirjoittaa vain luokkanimet; CSS hoitaa kaiken visuaalisen |
| TD-06 | Tapahtumadelegointi laudan kontainerille | O(1) kuuntelijat, ei vuotoja nollauksessa |

---

## 3. Toteutetut ominaisuudet

| Tunnus | Ominaisuus | Tila |
|--------|------------|------|
| F001 | Pelilaudan renderöinti CSS Gridillä | Valmis |
| F002 | Miinojen sijoitus (Fisher-Yates) ja vieruslaskenta | Valmis |
| F003 | Solun paljastus ja iteratiivinen BFS-tulvatäyttö | Valmis |
| F004 | Lippujen asettaminen oikealla hiiren painikkeella | Valmis |
| F005 | Voitto/häviö-tunnistus ja loppuruutu | Valmis |
| F006 | Kuluvan ajan ajastin (0–999 s) | Valmis |
| F007 | Vaikeustasot (Aloittelija/Keskitaso/Asiantuntija) ja uusi peli | Valmis |

**Vaikeustasot**:

| Taso | Rivit | Sarakkeet | Miinat |
|------|-------|-----------|--------|
| Aloittelija | 9 | 9 | 10 |
| Keskitaso | 16 | 16 | 40 |
| Asiantuntija | 16 | 30 | 99 |

---

## 4. Testit

### Testistrategia

Kehitysmenetelmänä käytettiin **TDD:tä** (Test-Driven Development):
1. **RED** — Kirjoita epäonnistuva testi ensin
2. **GREEN** — Toteuta, kunnes testi menee läpi
3. **REFACTOR** — Siisti koodi

### Testiajuri

Kevyt, selainpohjainen testiajuri (`harness.js`, 33 riviä):
- `assert(condition, message)` — Yksi assertiofunktio
- `summary()` — Tulostaa yhteenvedon

### Testitiedostot

| Tiedosto | Rivejä | Assertioita | Katettava alue |
|----------|--------|-------------|----------------|
| test_F001_board_render.js | ~100 | ~8 | Laudan mitat, CSS Grid, solujen määrä |
| test_F002_mine_placement.js | 199 | 26 | `buildEmptyBoard`, `placeMines`, vieruslaskenta, turvasolun takuu |
| test_F003_cell_reveal.js | 258 | 18 | Yksittäinen paljastus, BFS, pinoylivuodon esto |
| test_F004_flag_placement.js | 206 | 22 | Lipun vaihtaminen, miinojen laskuri, suojauslogiikka |
| test_F005_win_lose.js | 346 | 21 | Voitto, häviö, miinojen paljastus, automaattiliput |
| test_F006_timer.js | 335 | 26 | Käynnistys/pysäytys, kattoraja 999, näyttöformaatti |
| test_F007_difficulty_reset.js | 337 | 48 | Vaikeustasopresettien arvot, nollaus, laudan uudelleenrakennus |
| **Yhteensä** | **1 714** | **161+** | Kaikki 7 ominaisuutta |

### Testattavuus

Ydinlogiikka on kirjoitettu **puhtaiksi funktioiksi** ilman DOM-riippuvuuksia:
- `buildEmptyBoard()`, `placeMines()`, `computeAdjacentCounts()`, `initBoardPure()` — testataan yksikkötesteinä
- DOM-kytketyt funktiot (`renderBoard`, `updateCellDOM`, tapahtumankäsittelijät) erotettu selkeästi

---

## 5. Dokumentaatio

### Spec-Flow-työnkulun artefaktit

| Tiedosto | Koko | Sisältö |
|----------|------|---------|
| `spec.md` | 20 276 t | Ominaisuusmäärittely: 17 FR + 10 NFR, 7 käyttäjätarinaa, Gherkin-hyväksymiskriteerit |
| `plan.md` | 18 728 t | Arkkitehtuurisuunnitelma: 6 TD + tietorakenteet + funktioiden kuvaukset |
| `tasks.md` | 36 828 t | 30 TDD-tehtävää riippuvuusgraafilla |
| `analysis-report.md` | 9 715 t | Ristikkäistarkistus: kaikki vaatimukset jäljitettävissä, 0 kriittistä ongelmaa |
| `domain-memory.yaml` | 14 813 t | Pysyvä projektin tila: ominaisuudet, päätökset, rajoitukset |
| `state.yaml` | 922 t | Työnkulun vaihe ja status |

### Jäljitettävyys

- Kaikki 17 toiminnallista vaatimusta (FR-01 – FR-17) jäljitetty plan.md:hen ja tasks.md:hen
- Kaikki 10 ei-toiminnallista vaatimusta (NFR-01 – NFR-10) validoitu
- Kaikki 6 teknistä päätöstä (TD-01 – TD-06) johdonmukaisia artefaktien välillä

---

## 6. Git-historia

```
506c310  chore(minesweeper): update state to optimize phase - all 7 features implemented
d29c272  feat(F007): add startNewGame, currentDifficulty tracking, and difficulty/reset tests
4404f8a  feat(F006): implement elapsed-time timer with 26 passing tests
bdc4dcb  feat(F005): add win/lose detection tests (21 passing)
07bef82  feat(F004): add flag placement tests and mark feature completed
b3cca96  feat(F003): Add cell reveal logic with iterative BFS flood-fill
532b220  feat(F002): add mine placement, adjacentMines logic, and pure initBoardPure factory
48288bd  feat(F001): add HTML/CSS shell and board grid rendering for Minesweeper
```

Jokainen ominaisuus (F001–F007) toteutettiin omana committinaan noudattaen Conventional Commits -käytäntöä.

---

## 7. Työnkulun vaihe

| Vaihe | Status |
|-------|--------|
| `spec` — Määrittely | Valmis |
| `clarify` — Tarkennukset | Valmis |
| `plan` — Arkkitehtuuri | Valmis |
| `tasks` — Tehtäväjako | Valmis |
| `analyze` — Ristikkäistarkistus | Valmis |
| `implement` — Toteutus | Valmis |
| `optimize` — Laadunvarmistus | Kesken |
| `ship` — Käyttöönotto | Odottaa |
| `finalize` — Viimeistely | Odottaa |

---

## 8. Yhteenveto

| Mittari | Arvo |
|---------|------|
| Toteutuskoodi | 1 109 riviä (HTML 41, CSS 285, JS 783) |
| Testikoodi | 1 714 riviä, 7 tiedostoa |
| Assertioita | 161+ |
| Funktioita | 30+ (puhtaat + DOM-kytketyt eroteltu) |
| Ulkoiset riippuvuudet (peli) | 0 |
| Toteutetut ominaisuudet | 7/7 |
| Toiminnalliset vaatimukset | 17/17 jäljitetty |
| Ei-toiminnalliset vaatimukset | 10/10 validoitu |
| Git-commitit (ominaisuudet) | 8 |

Toteutus noudattaa TDD-menetelmää, dokumentaatio kattaa koko elinkaaren määrittelystä toteutukseen, ja kaikki artefaktit ovat ristikkäistarkistettu. Peli on teknisesti toimintakuntoinen ja valmiina laadunvarmistusvaiheeseen.
