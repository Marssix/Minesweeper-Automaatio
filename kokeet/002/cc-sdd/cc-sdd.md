# cc-sdd — Toteutusanalyysi

**Päivämäärä:** 2026-03-29
**Projekti:** [gotalab/cc-sdd](https://github.com/gotalab/cc-sdd) v2.1.1
**Tarkoitus:** Spec-Driven Development (SDD) -työkalu 8 AI-koodausagentille

---

## 1. Teknologia

### Ydinteknologiat

| Teknologia | Versio | Käyttötarkoitus |
|---|---|---|
| TypeScript | 5.9.3 | Pääkieli, strict-moodi |
| Node.js | ES2022 + ESM | Suoritusympäristö |
| Vitest | 4.0.18 | Testikehys (tietoturvapaikattu v4) |
| Vite | — | Build-työkalu esimerkkiprojekteissa |
| npm | ≥11.5.1 | Paketinhallinta (pakotettu CI:ssä) |

### Arkkitehtuuri

CLI-työkalu (`cc-sdd`), julkaistu NPM-rekisteriin. Ei runtime-riippuvuuksia — kaikki deps ovat dev-only.

**Moduulirakenne (`tools/cc-sdd/src/`, 26 tiedostoa, 1 578 LOC):**

```
src/
├── index.ts          # CLI-pääpiste (226 riviä), argumenttien käsittely
├── cli.ts            # Ajettava skripti
├── cli/              # Args-parsinta, config, IO, UI-promptit, värit
├── agents/           # Agenttirekisteri (10 agenttia)
├── manifest/         # Manifestilataaja ja suunnittelija
├── plan/             # Suoritussuunnittelu ja tiedosto-operaatiot
├── template/         # Templatejen renderöinti ja konteksti
├── resolvers/        # Polkuresolveri (kiroDir, agentLayout, OS)
├── constants/        # Kielivakiot
└── utils/            # Tiedostojärjestelmäutiliteetit
```

### Tuetut agentit (10 kpl)

`--claude-code`, `--claude-code-agent`, `--cursor`, `--gemini`, `--codex`, `--copilot`, `--qwen`, `--opencode`, `--opencode-agent`, `--windsurf`

### Kielituki

13 kieltä: en, ja, zh, zh-TW, es, pt, de, fr, ru, it, ko, ar, el

---

## 2. Dokumentaatio

**Arvio: Erinomainen**

### Rakenne

```
docs/
├── guides/
│   ├── command-reference.md    (1 744 riviä) — 11 slash-komennon täysi referenssi
│   ├── customization-guide.md  (2 113 riviä) — 7 käytännön esimerkkiä
│   ├── migration-guide.md      (113 riviä)   — v1.x → v2.0.0
│   ├── claude-subagents.md     (81 riviä)    — Subagent-workflow
│   └── spec-driven.md          (51 riviä)    — SDD-metodologian kuvaus
├── RELEASE_NOTES/              — Versiokohtaiset julkaisutiedot (en, ja)
└── README/                     — Arkistoidut README-käännökset (en, ja, zh-TW)
CHANGELOG.md                    (557 riviä)  — Versiohistoria PR-linkkeineen
README.md                       (8 058 tavua) — Pääsivu, pika-aloitus
```

### Laatu

- **Monikielinen README**: englanti, japani, kiina (perinteinen)
- **Komentoviite**: 1 744 riviä, kattaa kaikki 11 slash-komentoa parametreineen
- **Mukautusopas**: 7 reaalielämän esimerkkiä (PRD-vaatimukset, API/DB-skeemat, JIRA-integraatio)
- **TypeScript strict-tyypit** toimivat sisäisenä dokumentaationa — ei JSDoc:ia mutta tyypit ovat itsedokumentoivia
- **CHANGELOG** kattaa v2.1.1 → v1.x asti PR-linkkeineen

### Esimerkkispeksit (`.kiro/specs/`)

Repossa on 5 valmista esimerkkispeksiä SDD-metodologian demonstraatioon:

- `minesweeper-en/` — käyttäjän luoma, käsitelty alla
- `customer-support-rag-backend-en/` ja `-ja/`
- `photo-albums-en/`
- `vercel-ai-chatui-research-agent-ja/`

---

## 3. Testit

**Testikehys:** Vitest 4.0.18

### Mittarit

| Mittari | Arvo |
|---|---|
| Testitiedostoja | 30 |
| Testikoodia yhteensä | 2 732 LOC |
| Lähdekoodia | 1 578 LOC |
| Testi/lähde-suhde | ~1,7× |

### Testityypit ja kattavuus

| Kategoria | Tiedostot |
|---|---|
| CLI-argumenttien parsinta | `args.test.ts`, `cliEntry.test.ts`, `cliEntryEdgeCases.test.ts` |
| CLI-suoritus | `cliApplyManifest.test.ts`, `cliDryRunManifest.test.ts` |
| Konfiguraatio | `configStore.test.ts`, `configMerge.test.ts`, `configStoreEdgeCases.test.ts` |
| Manifestinkäsittely | `manifestLoader.test.ts`, `manifestPlanner.test.ts`, `manifestProcessor.test.ts` |
| Tiedosto-operaatiot | `planExecutor.test.ts` (271 riviä, suurin) |
| Template-renderöinti | `renderer.test.ts`, `rendererEdgeCases.test.ts` |
| Agenttikohtaiset (integraatio) | `realManifestClaudeCode.test.ts`, `realManifestCursor.test.ts`, ... (8 agenttia) |
| OS-kohtainen logiikka | `os.test.ts`, `osFiltering.test.ts` |

**Vahvuudet:**
- Reuna-tapaukset katettu erikoistiedostoilla (`*EdgeCases.test.ts`)
- Jokainen agentti testattu omalla integraatiotestillä oikeilla manifesteilla
- OS-kohtainen suodatuslogiikka testattu erikseen

**Puuttuu:** Ei eksplisiittistä kattavuusraportointia (`coverage`-konfiguraatiota ei ole).

---

## 4. CI/CD

**GitHub Actions (4 workflowtia):**

| Workflow | Triggerit | Toiminta |
|---|---|---|
| `claude.yml` | PR-kommentit `@claude`, issue-luonti | Claude Code Action — AI-avustaja PR/issue-työnkulkuihin |
| `claude-dispatch.yml` | Manuaalinen dispatch | Claude Code -workflow manuaalisesti |
| `publish.yml` | Tag `v*.*.*` tai manuaalinen | Build → test → `npm publish` OIDC-autentikaatiolla |
| `stale.yml` | Ajastettu | Stale-issueiden/PR:ien automaattisulku |

**Julkaisuprosessi (`publish.yml`):**
1. Checkout
2. Node 20 + npm päivitys uusimpaan
3. `npm ci` — deterministinen asennus
4. `npm run build` — TypeScript-käännös
5. `npm test` — testit ennen julkaisua
6. `npm publish` — OIDC-pohjainen tunnistautuminen (ei secrets-hallintaa)

---

## 5. Kokeen toteutus: Minesweeper SDD

Kokeessa cc-sdd-työkalua käytettiin Minesweeper-pelin Spec-Driven Development -työnkulkuun.

### Luodut speksitiedostot (`.kiro/specs/minesweeper-en/`)

**`requirements.md`** — 7 EARS-muotoista vaatimusta:

| # | Aihe |
|---|---|
| 1 | Pelilauta (9×9 / 16×16 / 16×30 / custom) |
| 2 | Miinasijoutus (turvallinen ensimmäinen klikkaus) |
| 3 | Solutoiminnot (paljasta, liputa, chord-klikkaus) |
| 4 | Paljastuslogiikka (BFS-ketjupaljastus, numerosolut) |
| 5 | Voitto- ja häviöehdot |
| 6 | Ajastin ja miinalaskuri |
| 7 | Uusi peli -nappi |

**`design.md`** — Tekninen arkkitehtuuri:
- **Stack**: React 18 + TypeScript, Vite, Zustand, CSS Modules, Vitest
- **Tietomalli**: Tasainen `Cell[]`-taulukko indeksoituna `row * cols + col`
- **Loogiset funktiot**: `placeMines`, `computeAdjacency`, `revealFrom` (BFS), `chordReveal`, `checkWin`, `revealAllMines` — kaikki puhtaita funktioita, ei sivuvaikutuksia
- **Zustand store**: yksi `GameStore` kaikelle tilalle

**`tasks.md`** — 17 tehtävää, 7 ryhmässä:
1. Projektin perustus (Vite + tyypit)
2. Pelilogiikka — puhtaat funktiot **(P0, rinnakkain)**
3. Zustand-store **(P0)**
4. UI-komponentit **(P1)**
5. Tyylittely **(P1, rinnakkain task 4:n kanssa)**
6. Esteettömyys **(P2)**
7. Testit ja build **(P2)**

### Toteutuksen tulokset

| Mittari | Tulos |
|---|---|
| Testejä | **43 testiä läpi** |
| TypeScript-virheitä | **0** |
| Build-koko | **201 kB** |
| Sijainti | `kokeet/002/minesweeper/` |

**Toteutettu rakenne:**

| Kerros | Tiedostot |
|---|---|
| Tyypit | `types/game.ts` — Cell, GameStatus, DifficultyConfig, PRESETS |
| Logiikka (puhtaat funktiot) | `logic/board.ts`, `logic/reveal.ts`, `logic/gameStatus.ts` |
| Testit (43 kpl) | `logic/*.test.ts` |
| Store | `store/gameStore.ts` — Zustand, tilanh allinta, ajastin |
| Komponentit | Cell, Board, Header, DifficultySelector + CSS Modules |

**Toteutetut ominaisuudet (suunnitelman mukaan):**
- Turvallinen ensimmäinen klikkaus (miinat asetetaan vasta klikin jälkeen)
- BFS-ketjupaljastus tyhjille soluille
- Chord-klikkaus numeroituille soluille
- Liputtaminen + miinalaskuri
- Ajastin
- 3 vaikeustasoa + oma mukautus
- Näppäimistötuki (Enter/Space/F) + ARIA-tunnisteet

---

## 6. Yhteenveto

cc-sdd on kypsä, hyvin dokumentoitu TypeScript CLI -työkalu SDD-työnkulkuihin. Projektin laatu on korkea:

- **Koodi**: Strict TypeScript, modulaarinen arkkitehtuuri, 1 578 LOC
- **Testit**: 30 testitiedostoa, 2 732 LOC, testi/lähde-suhde 1,7×, reuna-tapaukset katettu
- **Dokumentaatio**: 4 102+ riviä oppaita, monikielinen tuki, esimerkkispeksit
- **CI/CD**: Automatisoitu julkaisu OIDC:llä, Claude Code -integraatio PR-työnkulkuihin

Kokeen SDD-työnkulku tuotti toimivan Minesweeper-toteutuksen: vaatimukset → arkkitehtuurisuunnitelma → tehtäväjako → toteutus (43 testiä, 0 virheitä, 201 kB build).
