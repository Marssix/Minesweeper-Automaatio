# Toteutuksen analyysi — kokeet/001 (claude-speckit-template)

**Kohde:** Minesweeper-peli (spekki 001-minesweeper)
**Haara:** `001-minesweeper`
**Analysoitu:** 2026-03-27

---

## 1. Teknologia

### Kieliympäristö ja build

| Komponentti | Valinta | Huomiot |
|------------|---------|---------|
| Kieli | TypeScript 5.4 | Strict-moodi käytössä (`tsconfig.json`) |
| Build | `tsc` (vanilla) | Ei bundleria; kääntyy `public/js/`-hakemistoon |
| Ajoympäristö | Selain, täysin client-side | Ei backend-riippuvuuksia, ei verkkoyhteyksiä |
| UI-viitekehys | Ei mitään — puhdas DOM-API | Noudattaa constitution-periaate I (Simplicity) |
| Persistointi | `localStorage` | Try/catch-fallback (FR-013) |

### Ajonaikaiset riippuvuudet

**Nolla.** `package.json`:ssa on vain `devDependencies` — TypeScript, Vitest, jsdom, ESLint ja niiden tyypitykset. Sovellus ei lataa yhtään ulkoista kirjastoa selaimessa.

### Arkkitehtuuri

Toteutus noudattaa suunnitelmassa (plan.md) määriteltyä kerrosjakoa:

```
UI (renderer.ts + events.ts)
        │  kutsuu
        ▼
GameService  ──käyttää──►  BoardService   (puhtaat funktiot, ei DOM-riippuvuuksia)
        │
        └──käyttää──► StorageService   (localStorage-wrapper + fallback)
```

**Tiedostorakenne toteutui suunnitelman mukaisesti:**

```
src/
├── models/     cell.ts · board.ts · game.ts · preset.ts · best-time.ts
├── services/   board-service.ts · game-service.ts · storage-service.ts
└── ui/         renderer.ts · events.ts
public/
├── index.html
└── style.css
tests/
├── unit/       board-service · game-service · storage-service
└── integration/ game-flow
```

### Keskeisiä teknisiä ratkaisuja

- **Seeded PRNG (mulberry32):** Inline-funktio `board-service.ts`:ssä, ei ulkoista kirjastoa. Mahdollistaa deterministiset testit.
- **Flood-fill:** Iteratiivinen BFS-jono (ei rekursio) — suojaa call-stack-ylivuodolta Expert-kokoisilla laudoilla.
- **First-click safety:** `placeMines()` saa `safeCells[]`-listan ja sulkee ne pois Fisher-Yates-shufflen piiristä.
- **Chord-click:** Toteutettu middle-click (`auxclick`-tapahtuma, `button === 1`) kautta.
- **Timer:** `setInterval` 100 ms, käynnistyy ensimmäisellä klikkauksella, pysähtyy win/loss-tilasiirtymässä.
- **Accessibility:** Soluilla `role="gridcell"`, `aria-label`-attribuutit eri tiloille (flagged, mine, numero).

---

## 2. Dokumentaatio

### .specify/ — agentin lähde

| Tiedosto | Sisältö | Tila |
|---------|---------|------|
| `memory/constitution.md` v1.0.0 | 3 periaatetta (Simplicity⚑, Correctness⚑, Playability), scope, testing philosophy, quality gates | Valmis |
| `memory/project-tracker.md` | Projektin tila ja viittaus GitHub Issues -seurantaan | Valmis |
| `memory/complexity-budget.md` | LOC- ja riippuvuusrajat | Valmis |
| `specs/001-minesweeper/spec.md` | 4 user storya, 13 FR:ää, success criteria, edge caset | Valmis |
| `specs/001-minesweeper/plan.md` | Arkkitehtuuripäätökset, tech stack, constitution-check | Valmis |
| `specs/001-minesweeper/data-model.md` | Entiteettimäärittelyt | Valmis |
| `specs/001-minesweeper/contracts/interfaces.ts` | TypeScript-rajapintasopimukset | Valmis |
| `specs/001-minesweeper/research.md` | Vaihtoehtojen vertailu (Phase 0) | Valmis |
| `specs/001-minesweeper/quickstart.md` | Pikakäynnistysohje | Valmis |
| `specs/001-minesweeper/checklists/requirements.md` | Vaatimuslista | Valmis |

**Huomio:** CLAUDE.md:n `{{PLACEHOLDER}}`-kentät (PROJECT_NAME, LANGUAGE jne.) jäivät täyttämättä. Ne ovat templateen kuuluvia paikkamerkkejä, jotka olisi pitänyt korvata projektikohtaisilla arvoilla constitution- tai plan-vaiheen jälkeen. Tämä on template-puutteen jälki, ei toiminnallinen ongelma.

### Ihmislukijalle

- `README.md` on olemassa (templatepohja).
- `docs/`-hakemistoa ei luotu — CLAUDE.md:n sääntöjen mukaisesti oikein, sillä käyttäjä ei erikseen pyytänyt.
- `AGENTS.md` on olemassa agentin työnkulkuoppaana.

---

## 3. Testit

### Tulokset

```
Test Files  4 passed (4)
     Tests  68 passed (68)
  Duration  1.36s
```

**Kaikki 68 testiä läpäisevät.** Epäonnistuneita tai ohitettuja testejä ei ole.

### Testikattavuus spesifikaation vaatimuksiin

| User Story / FR | Testitiedosto | Testejä | Katteessa |
|----------------|--------------|---------|-----------|
| US1 – koko pelikierto (win + loss) | `integration/game-flow.test.ts` | 3 | ✅ |
| US2 – vaikeustasot ja custom grid | `integration/game-flow.test.ts` | 6 | ✅ |
| US3 – chord-click | `unit/board-service.test.ts` + `unit/game-service.test.ts` | 5 | ✅ |
| US4 – parhaat ajat | `integration/game-flow.test.ts` + `unit/storage-service.test.ts` | 12 | ✅ |
| FR-002 first-click safety | `unit/game-service.test.ts` | 1 (20 siemenellä) | ✅ |
| FR-003 flood-fill | `unit/board-service.test.ts` | 4 | ✅ |
| FR-012/013 localStorage + fallback | `unit/storage-service.test.ts` | 9 | ✅ |
| Ajastin (tick) | `unit/game-service.test.ts` | 3 | ✅ |
| Mine placement determinismi | `unit/board-service.test.ts` | 5 | ✅ |
| Naapurilaskenta (adjacency) | `unit/board-service.test.ts` | 3 | ✅ |

### Testityypit

**Yksikkötestit (unit):**
- `board-service.test.ts` (26 testiä): createBoard, placeMines, calculateAdjacency, revealCell, isWon, chordReveal
- `game-service.test.ts` (24 testiä): newGame, handleFirstClick, handleReveal, handleFlag, handleChord, tick
- `storage-service.test.ts` (9 testiä): getBestTime, saveBestTimeIfBetter, getAllBestTimes — sisältää localStorage-virheiden käsittelyn (`vi.spyOn`)

**Integraatiotestit:**
- `game-flow.test.ts` (9 testiä): Täydet käyttäjäpolut US1–US4 GameService-tasolla

### Testausperiaatteiden noudattaminen

| Periaate (constitution.md) | Toteutunut |
|---------------------------|-----------|
| Seeded PRNG testeissä | ✅ mulberry32-siemen kaikissa mine-placement-testeissä |
| Deterministisyys | ✅ ei `Math.random()`-kutsuja testeissä |
| Kaikki acceptance criteria katettu | ✅ |
| TDD (testit ennen toteutusta) | Tarkistamaton git-historasta; lopputulos kuitenkin kattava |
| Testit estävät mergen epäonnistuessaan | ✅ (laadunportti määritelty constitution.md:ssä) |

### Puutteet ja huomiot

1. **UI-taso testaamatta:** `renderer.ts` ja `events.ts` eivät ole suoraan testattu. Tämä on tietoinen rajaus — plan.md:ssä UI-kerros jätettiin integraatiotestien ulkopuolelle ja testataan epäsuorasti GameServicen kautta. Selainpohjainen E2E-testi (esim. Playwright) puuttuu kokonaan.
2. **Chord-click win/loss integraatiotasolla:** `handleChord`-polku on yksikkötestattu, mutta täysi chord→loss/win-integraatiosiirtymä (käyttäjätarina US3) ei ole integraatiotestissä.
3. **Edge case — 1×1 board 0 miinalla:** Mainittu spesifikaatiossa, ei erillistä testiä.
4. **localStorage-kvota:** Testattu mock-virheellä (`vi.spyOn`), käyttäytyminen oikein.

---

## Yhteenveto

| Osa-alue | Arvio |
|---------|-------|
| Teknologia | Puhdas, kehyksettömän TypeScript-toteutuksen oppikirjaesimerkki. Nolla runtime-riippuvuutta. |
| Arkkitehtuuri | Selkeä kerrosjako; BoardService on täysin testattavissa ilman DOM:ia. |
| Dokumentaatio | Kattava .specify/-hierarkia; CLAUDE.md:n placeholderit jäivät täyttämättä. |
| Testit | 68/68 läpäisee; kattaa kaikki funktionaalliset vaatimukset; UI-taso ja muutama edge case testaamatta. |
| Constitution-vaatimustenmukaisuus | Simplicity⚑ ja Correctness⚑ täytetty; Playability täytetty. |
