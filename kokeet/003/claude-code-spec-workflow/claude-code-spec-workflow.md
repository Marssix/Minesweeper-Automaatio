# Miinaharava-toteutuksen analyysi — claude-code-spec-workflow

Toteutus: `src/minesweeper/` + `tests/minesweeper/`
Analyysipäivä: 2026-03-29

---

## 1. Teknologia

| Osa-alue | Ratkaisu |
|---|---|
| Kieli | TypeScript 5.7 (strict mode) |
| Frontend | Vanilla HTML + CSS + TypeScript, ei frameworkia |
| Testauskirjasto | Jest 29 + ts-jest |
| Build | esbuild (frontend), tsc (backend/CLI) |
| Ajonaikainen ympäristö | Node.js >=16, selain |
| Paketti | `@pimzino/claude-code-spec-workflow` v1.5.9 (MIT) |

### Arkkitehtuuri

Sovellus noudattaa selkeää nelitasoista kerrosta:

```
types.ts        ← tyyppimäärittelyt (Cell, GameState, GameConfig, DIFFICULTIES)
game.ts         ← pelilogiikka (puhtaat funktiot, immutable state)
renderer.ts     ← DOM-renderöinti (Renderer-luokka)
index.ts        ← koordinaattori (timer, event handlerit, sovelluksen elinkaari)
```

### Pelilogiikan keskeiset ratkaisut

- **Immutable state**: jokainen operaatio (`revealCell`, `toggleFlag`, `tickTimer`) palauttaa uuden tila-objektin, ei mutoi vanhaa. Board deep-kopioidaan ennen muutoksia.
- **First-click safety**: miinat sijoitetaan vasta ensimmäisen klikkauksen jälkeen. Klikattu solu ja sen 8 naapuria merkitään turvavyöhykkeeksi.
- **Fisher-Yates shuffle**: miinojen satunnainen sijoittelu kandidaattisoluihin.
- **Flood reveal**: rekursiivinen paljastus tyhjille soluille (adjacentMines === 0).
- **80 % katto**: miinojen määrä rajataan enintään 80 %:iin kokonaissoluista ylikonfiguraatioiden varalta.

---

## 2. Tiedostorakenne

```
src/minesweeper/
├── types.ts       (31 riviä)   — tyypit ja vaikeustasokonstantit
├── game.ts        (198 riviä)  — koko pelilogiikka
├── renderer.ts    (104 riviä)  — DOM-renderöinti
├── index.ts       (77 riviä)   — entry point, timer, käyttöliittymän hallinta
├── index.html     (35 riviä)   — HTML-rakenne (lang="fi")
└── styles.css     (159 riviä)  — Windows 95 -henkinen retro-tyyli

tests/minesweeper/
└── game.test.ts   (126 riviä)  — yksikkötestit pelilogiikalle
```

---

## 3. Testit

### Tulokset

```
Test Suites: 1 passed, 1 total
Tests:       15 passed, 15 total
Time:        ~1.7 s
```

### Kattavuus (toiminnallisuuksittain)

| Describe-lohko | Testejä | Testatut skenaariot |
|---|---|---|
| `createGame` | 3 | oikeat dimensiot, mine-katto, kaikki solut hidden |
| `revealCell` | 5 | idle→playing-siirtymä, first-click safety (20 toistoa), ei paljasta jo paljastettua/liputettua, ei toimi pelin päätyttyä |
| `toggleFlag` | 4 | liputtaa hidden-solun, poistaa lipun, ei liputa paljastettua, ei toimi won/lost-tilassa |
| `tickTimer` | 3 | kasvattaa playing-tilassa, ei kasva idle/won/lost-tilassa |

### Huomiot testeistä

- Testataan ainoastaan `game.ts`:n puhtaita funktioita — `renderer.ts` ja `index.ts` jäävät testien ulkopuolelle (DOM-riippuvuus).
- `revealCell / first clicked cell is never a mine` ajetaan 20 kertaa satunnaisuuden takia — hyvä käytäntö.
- Testit käyttävät suoraa state-mutaatiota (`{ ...state, status: 'lost' as const }`) simuloidakseen tiloja, joita on vaikea saavuttaa deterministisesti.

---

## 4. Dokumentaatio

### Mitä löytyy

- `README.md` — paketin yleisdokumentaatio (koskee koko claude-code-spec-workflow -työkalua, ei miinaharavaa)
- `CHANGELOG.md` — versiohistoria
- `docs/tunnel-feature.md` — dashboard-tunnelointiominaisuuden dokumentaatio
- Koodissa lyhyet kommentit kolmessa kohdassa (`game.ts`): Safe zone, Cap mines, Fisher-Yates shuffle

### Mitä puuttuu

- Ei erillisiä spec-tiedostoja miinaharavan toteutukselle (`.claude/specs/minesweeper/` ei ole olemassa — spec-työnkulku ei siis toteutunut täysimääräisenä tässä kokeilussa)
- Ei JSDoc-kommentteja julkisille funktioille
- Ei erillistä käyttöohjedokumenttia miinaharavan käynnistämiseen/buildaukseen

### Koodin itsedokumentoituvuus

TypeScript-tyypit (`Cell`, `GameState`, `GameConfig`, `CellState`, `GameStatus`) tekevät koodista suurelta osin itsedokumentoituvaa. Funktioiden nimet (`revealCell`, `toggleFlag`, `floodReveal`, `checkWin`) ovat kuvaavia.

---

## 5. Yhteenveto

| Osa-alue | Arvio |
|---|---|
| Teknologiavalinnat | Perusteltuja: TypeScript + vanilla DOM pitää riippuvuudet minimissä, puhtaat funktiot helpottavat testausta |
| Arkkitehtuuri | Selkeä kerrosrakenne, immutable state erottaa logiikan renderöinnistä siististi |
| Testit | 15/15 läpäisee, kattavat pelilogiikan kriittiset polut; renderer-taso testaamatta |
| Dokumentaatio | Heikoin osa-alue: spec-tiedostoja ei luotu, julkiset funktiot ilman JSDoc:ia |
| Koodi yleisesti | Siisti, TypeScript strict -yhteensopiva, ei ilmeisiä tietoturvaongelmia |
