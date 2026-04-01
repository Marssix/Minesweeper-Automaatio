# Toteutusanalyysi: spec-kit — koe 004

**Analysoitu**: 2026-03-29
**Haara**: `001-minesweeper-game`
**Projekti**: Minesweeper-selainpeli

---

## 1. Teknologia

### Tuotantokoodi

| Teknologia | Versio / tiedosto | Rooli |
|---|---|---|
| JavaScript (ES2020 modules) | `src/engine.js`, `src/ui.js` | Sovelluslogiikka ja UI |
| HTML5 | `index.html` | Sisääntulopiste, ei build-steppiä |
| CSS3 | `style.css` (3 879 t) | Ruudukko, solun tilat, värikoodatut numerot |

**Arkkitehtuuripäätökset:**

- **Engine / UI -erottelu**: `engine.js` (229 riviä) sisältää vain puhtaan pelilogiikan ilman DOM-riippuvuuksia. Kaikki funktiot palauttavat uuden tilaolion (immutable) — ei sivuvaikutuksia.
- **Ei build-steppiä**: Peli käynnistyy avaamalla `index.html` suoraan selaimessa. Ei Webpackia, Vitea tai muuta paketinhallintaa tuotannossa.
- **Vanilla JS**: Ei framework-riippuvuuksia. ES-moduulit (`import`/`export`) käytössä sekä lähdekoodeissa että testeissä.

**Algoritmit:**

| Algoritmi | Sijainti | Perustelu |
|---|---|---|
| Fisher-Yates osittaissekoitus | `engine.js:136–141` | O(n) tasainen jakautuma, first-click-turvallisuus |
| BFS flood-fill (iteratiivinen) | `engine.js:185–208` | Välttää stack overflown Expert-ruudukolla (480 solua) |
| Vierekkäiset miinat | `engine.js:152–167` | Esilasku miinojen sijoituksen yhteydessä, ei toistuvia hakuja |

**Tila-arkkitehtuuri:**

```
GameSession
  ├── difficulty: 'beginner' | 'intermediate' | 'expert'
  ├── status: 'idle' | 'active' | 'won' | 'lost'
  ├── firstClickDone: boolean
  ├── flagsPlaced: number
  ├── elapsedSeconds: number (max 999)
  └── grid:
        ├── rows, cols, mineCount
        └── cells[][]: { row, col, isMine, adjacentMines, state }
                                                  state: 'covered' | 'revealed' | 'flagged'
```

**Julkinen API (5 funktiota):**

| Funktio | Kuvaus |
|---|---|
| `createGame(difficulty)` | Luo uuden idle-pelin |
| `revealCell(game, row, col)` | Paljastaa solun; ensimmäisellä klikkauksella asettaa miinat |
| `toggleFlag(game, row, col)` | Asettaa / poistaa lipun |
| `restartGame(game)` | Palauttaa uuden pelin samalla vaikeustasolla |
| `tickTimer(game)` | Kasvattaa ajastinta 1 s (vain aktiivinen peli) |

---

## 2. Dokumentaatio

Dokumentaatio sijaitsee hakemistossa `specs/001-minesweeper-game/`. Kaikki tiedostot kirjoitettiin ennen toteutusta (spec-driven development).

| Tiedosto | Sisältö | Laajuus |
|---|---|---|
| `spec.md` | 5 käyttäjätarinaa (P1–P5), 12 FR-vaatimusta, 5 onnistumiskriteeriä, reunatapaukset, oletukset | 136 riviä |
| `research.md` | Teknologiavalintojen perustelut: Vanilla JS vs. framework, Vitest vs. Jest, Fisher-Yates, BFS | erillinen tiedosto |
| `data-model.md` | `Cell`, `Grid`, `GameSession` -entiteetit: kentät, validointisäännöt, tilasiirtymät | erillinen tiedosto |
| `contracts/game-engine.md` | Moduuliraja­pinta: funktioiden signaturerit, käyttäytymissäännöt, virhetilanteet | erillinen tiedosto |
| `quickstart.md` | 8 validointiskenaariota (V-01–V-08) manuaali- ja automaattitestaukseen | erillinen tiedosto |
| `plan.md` | Toteutussuunnitelma: constitution check, projektirakenne, vaiheet, jäljitettävyysmatriisi FR → koodi | 132 riviä |

**Jäljitettävyys:** `plan.md` sisältää traceability-matriisin, joka yhdistää jokaisen FR-vaatimuksen (FR-001–FR-012) toteuttavaan kooditiedostoon ja funktioon.

**Puutteet:**
- `tasks.md`-tiedostoa ei luotu (plan.md:ssa mainitaan se `/speckit.tasks`-komennon tuotoksena, mutta tiedosto puuttuu `specs/`-hakemistosta).
- UI-kerrokselle (`ui.js`) ei ole automaattitestejä — quickstart.md:n manuaaliskenaariot kattavat sen.

---

## 3. Testit

### Testirakenne

```
minesweeper/tests/
├── engine.test.js            — 33 yksikkötestiä
└── integration/
    └── game-flow.test.js     — 5 integraatiotestiä
```

**Yhteensä: 38 testiä — kaikki läpäisty (38/38).**

### Testiympäristö

| Työkalu | Versio | Rooli |
|---|---|---|
| Vitest | ^2.0.0 | Testikehys |
| @vitest/coverage-v8 | ^2.0.0 | Kattavuusraportointi |

Ajetaan komennolla `npm test` (`vitest run`).

### Yksikkötestit — `engine.test.js`

| `describe`-lohko | Testejä | Mitä testataan |
|---|---|---|
| `createGame` | 8 | Ruudukon mitat, tila, miinojen puuttuminen alussa, virheellinen vaikeustaso |
| `revealCell – first click` | 4 | Miinojen sijoitus, first-click-turvallisuus (20 toistoa), tilamuutos idle→active |
| `revealCell – normal play` | 4 | Paljastettu/liputettu solu ei muutu, väärät koordinaatit heittävät `RangeError`, vierekkäisten miinojen laskenta |
| `revealCell – game over` | 2 | Status → 'lost', kaikki miinat paljastetaan |
| `revealCell – BFS flood-fill` | 1 | Tyhjä solu paljastaa useamman solun |
| `revealCell – win detection` | 1 | Kaikki turvalliset solut paljastettu → status 'won' |
| `toggleFlag` | 4 | Lipun asetus/poisto, lipputettu/paljastettu solu suojattu, idle-tila estää |
| `restartGame` | 4 | Tila, vaikeustaso, ajastin, liput, solut, miinat nollataan |
| `tickTimer` | 4 | Kasvaa active-tilassa, ei muutu muissa tiloissa, 999 s katto |

### Integraatiotestit — `game-flow.test.js`

| Testi | Mitä testataan |
|---|---|
| `completes a win scenario on all difficulties` | Täydellinen voittokulku kaikilla kolmella vaikeustasolla |
| `mine counter reflects flags placed and removed` | Laskurin johdonmukaisuus liputusten aikana |
| `timer starts on first click, stops on win` | Ajastimen elinkaari alusta loppuun |
| `restart after loss resets everything` | Kaikki kentät nollataan häviön jälkeen |
| `first click is never a mine across many games` | First-click-turvallisuus 50 satunnaisella sijainnilla |

### Testikattavuuden huomiot

- **Engine-kerros**: Kattava. Jokainen julkinen funktio ja merkittävä haaraehto on katettu.
- **UI-kerros (`ui.js`)**: Ei automaattitestejä. DOM-vuorovaikutus jätetty quickstart.md:n manuaaliskenaarioiden varaan.
- **Reunatapaukset koodissa**: `RangeError` koordinaateille, virhe tuntemattomalle vaikeustasolla — molemmat testattu.

---

## 4. Yhteenveto

| Osa-alue | Arvio |
|---|---|
| Teknologia | Tarkoituksenmukainen: Vanilla JS pitää ratkaisun yksinkertaisena, BFS ja Fisher-Yates ovat perusteltuja algoritmivalintoja |
| Arkkitehtuuri | Engine/UI-erottelu mahdollistaa engine-testauksen ilman DOM:ia; immutable state helpottaa debuggausta |
| Dokumentaatio | Kattava ennen toteutusta: spec, data-model, contracts, plan, quickstart kaikki kirjoitettu; jäljitettävyysmatriisi löytyy |
| Testit | 38/38 läpäisty; yksikkötestit kattavat enginen hyvin; integraatiotestit varmistavat koko pelisyklin; UI-kerros testaamatta automaattisesti |
| Puutteet | `tasks.md` puuttuu; UI-testit puuttuvat; touch-tuki ei toteutettu (spec mainitsee out-of-scope v1:lle) |
