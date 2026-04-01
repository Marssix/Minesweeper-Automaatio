# Toteutusanalyysi: spec-kit — Minesweeper-demo (feature `001-minesweeper-game`)

**Päivämäärä**: 2026-03-29
**Haara**: `001-minesweeper-game`

---

## 1. Teknologia

### Teknologiapino

| Osa-alue        | Valinta         | Versio        |
|-----------------|-----------------|---------------|
| Kieli           | TypeScript      | 5.x (strict)  |
| Build-työkalu   | Vite            | 6.x           |
| Testaustyökalu  | Vitest          | 2.x           |
| UI              | Vanilla DOM     | —             |
| Backend         | Ei ole          | —             |
| Paketinhallinta | npm             | 10.x          |

### Arkkitehtuuriset ratkaisut

- **Puhtaasti funktionaalinen pelimoottori** (`src/game/`): kaikki pelimekaniikka on DOM-riippumattomia puhtaita funktioita, mikä mahdollistaa helposti testattavan ja irrotettavan pelilogiikan.
- **Immutable game state**: jokainen moottoritoiminto palauttaa uuden `Game`-objektin — ei sivuvaikutuksia, ei setup/teardown-tarvetta testeissä.
- **Laakerillinen rakenne**: `src/game/` (logiikka) ja `src/ui/` (DOM-adapteri) ovat selkeästi erotettu toisistaan.
- **Iteratiivinen BFS flood-fill** (`flood-fill.ts`): rekursiivinen toteutus hylätty pinoylivuotoriskin vuoksi suurilla kentillä (30×24).
- **Lykätty miinaysijoittelu** (`mine-placement.ts`): miinat sijoitetaan vasta ensimmäisen klikkauksen jälkeen, jolloin ensimmäinen klikki on aina turvallinen (Fisher-Yates shuffle, poissulkujoukko).
- **Täysi uudelleenrenderöinti** per tilamuutos: 720-solun kenttä pysyy alle 16 ms budjetissa ilman diff-logiikkaa.

### Hakemistorakenne

```
minesweeper/
├── index.html
├── package.json / tsconfig.json / vite.config.ts
├── src/
│   ├── main.ts
│   ├── style.css
│   ├── game/
│   │   ├── types.ts          — CellState, GameStatus, Cell, GameConfig, Game
│   │   ├── validation.ts     — validateConfig
│   │   ├── mine-placement.ts — placeMines (Fisher-Yates, safe first click)
│   │   ├── adjacency.ts      — computeAdjacency
│   │   ├── flood-fill.ts     — iteratiivinen BFS-täyttö
│   │   └── engine.ts         — createGame, revealCell, toggleFlag, restartGame
│   └── ui/
│       ├── screens.ts        — showConfig / showGame
│       ├── timer.ts          — startTimer / stopTimer
│       ├── render.ts         — pelin renderöinti DOM:iin
│       └── events.ts         — DOM-tapahtumien kytkentä
└── tests/unit/
    ├── validation.test.ts    (13 testiä)
    ├── mine-placement.test.ts (7 testiä)
    ├── flood-fill.test.ts    (6 testiä)
    └── engine.test.ts        (29 testiä)
```

---

## 2. Dokumentaatio

Kaikki dokumentaatio sijaitsee hakemistossa `specs/001-minesweeper-game/`.

### Tuotetut artefaktit

| Tiedosto                       | Sisältö                                                                                      |
|-------------------------------|----------------------------------------------------------------------------------------------|
| `spec.md`                     | Feature-spesifikaatio: 4 user storya (P1–P4), 12 FR-vaatimusta, edge caset, success criteria |
| `research.md`                 | Phase 0: 8 teknistä päätöstä perusteluineen (TypeScript, Vite, Vitest, vanilla DOM jne.)     |
| `data-model.md`               | Entiteetit (Cell, Game, GameConfig), state-transitiot, validointisäännöt                     |
| `contracts/game-api.md`       | TypeScript-moduulirajapiinta: `createGame`, `revealCell`, `toggleFlag`, `restartGame`        |
| `contracts/ui-events.md`      | DOM-tapahtumakontratti: click, contextmenu, render-sopimus                                   |
| `quickstart.md`               | 5 validointiskenaariota manuaaliseen testaukseen                                             |
| `plan.md`                     | 7-vaiheinen toteutussuunnitelma, hakemistorakenne, constitution check, riskikirjanpito       |
| `checklists/requirements.md`  | Laaduntarkistuslista — kaikki kohdat läpäisty                                                |

### Dokumentaation laatu

- **Kattavuus**: kaikki vaatimusvaiheet (research → spec → data model → contracts → plan) on katettu.
- **Jäljitettävyys**: FR-vaatimukset (FR-001–FR-012) linkittyvät user storeihin ja testeihin.
- **Constitution check** (`plan.md`): Simplicity (Art. VII), Anti-Abstraction (Art. VIII), Integration-First (Art. IX) ja Library-First (Art. I) on tarkistettu. Yksi hyväksytty poikkeama: pelilogiikka ei ole erillinen npm-paketti (perusteltu API:n stabiloitumistarpeella).
- **Riskikirjanpito**: 4 riskiä tunnistettu ja mitigoitu (context menu, ajastinajautuminen, renderöintiviive suurilla kentillä, miinakollisio pienillä kentillä).

---

## 3. Testit

### Testitulokset

```
Test Files  4 passed (4)
      Tests  55 passed (55)
   Duration  574ms
```

Kaikki 55 testiä läpäisty. Ei epäonnistuneita tai ohitettuja testejä.

### Testijakauma

| Tiedosto                     | Testejä | Kattaa                                              |
|-----------------------------|---------|-----------------------------------------------------|
| `validation.test.ts`        | 13      | Konfiguraation reunaehdot, virheviestit             |
| `mine-placement.test.ts`    | 7       | Turvallinen ensimmäinen klikki, jakauma, reunaehdot |
| `flood-fill.test.ts`        | 6       | BFS-täyttö, reunatarkistukset, tyhjä kenttä         |
| `engine.test.ts`            | 29      | Täysi game-api.md-kontrakti: createGame, revealCell (kaikki haarat), toggleFlag, restartGame, voitto/häviö |

### Testauksen kattavuus (laadullinen arvio)

- **Pelimoottori**: kaikki julkiset funktiot testattu useilla haaroilla (miinan osuma, nollasolu, voitto, ei-operaatio -tapaukset).
- **Reunatapaukset**: ensimmäinen klikki miinalla, kenttä kokonaan nollilla, hyvin pieni kenttä (5×5, 1 miina).
- **Ei integraatiotestejä**: UI-kerros testataan ainoastaan manuaalisesti (`quickstart.md`-skenaarioilla); automatisoidut E2E-testit on rajattu v1:n ulkopuolelle.
- **Testausstrategia**: puhtaiden funktioiden yksikkötestaus Vitestillä — nopea (37 ms testiajoaika), ei mock-tarvetta DOM:ille.

---

## Yhteenveto

| Ulottuvuus      | Tila                  | Huomiot                                                    |
|----------------|-----------------------|------------------------------------------------------------|
| Teknologia      | Valmis                | Hyvin perusteltu, minimaalinen pino ilman turhuuksia       |
| Dokumentaatio   | Valmis                | Kattava spec-kit kaikilla vaadittuilla artefakteilla       |
| Testit          | 55/55 läpäisty        | Yksikkötestit kattavat, E2E jätetty manuaaliseksi          |
| Toteutus        | Toimiva               | `npm run dev` ja `npm test` toimivat, kaikki FR:t katettu  |
