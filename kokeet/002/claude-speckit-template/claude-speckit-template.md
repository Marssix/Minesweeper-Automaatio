# Claude Spec-Kit Template — Toteutusanalyysi

**Analyysipäivä:** 2026-03-28
**Projekti:** Minesweeper (selainpeli)
**Haara:** `001-minesweeper-game`
**Vaihe:** Spesifikaatiovaihe (ei vielä toteutuskoodia)

---

## 1. Teknologia

### Teknologiapino

| Osa-alue | Valinta | Perustelu |
|----------|---------|-----------|
| Kieli | TypeScript (vanilla) | Ei UI-frameworkeja — yksinkertaisuusperiaate |
| Build-työkalu | Vite | Nopea dev-palvelin ja tuotantobuildi |
| Testikehys | Vitest | Jakaa Vite-konfiguraation, nopea HMR |
| Pakettienhallinta | npm | Standardi Node.js-ekosysteemi |
| UI | Vanilla TS + Browser DOM API | Ei React/Vue/Angular — vahvistettu arkkitehtuuripäätös |
| Kohdeympäristö | Modernit selaimet (Chrome, Firefox, Edge, Safari) | Puhdas selainsovellus, ei backendia |

### Arkkitehtuuriperiaatteet (constitution.md v1.0.0)

Ratifioitu 2026-03-28. Kolme ei-neuvoteltavaa periaatetta:

1. **Yksinkertaisuus** — Ei UI-frameworkeja. Vanilla TS + DOM. Revisiokynnys: jos UI kasvaa yli 500 LOC.
2. **Test-Driven Development** — Testit kirjoitetaan ennen toteutusta (Red → Green → Refactor). Vitest pakollinen.
3. **Separation of Concerns** — Pelilogiikka (puhdas TS, ei DOM-importeja) erillään UI-kerroksesta.

### Suunniteltu hakemistorakenne (toteutuksen alkaessa)

```
src/
├── core/           # Puhdas pelilogiikka — ei DOM-riippuvuuksia
│   ├── board.ts
│   ├── cell.ts
│   ├── game.ts
│   └── difficulty.ts
└── ui/             # Ohut renderöintikerros
    ├── board-renderer.ts
    ├── cell-renderer.ts
    ├── game-display.ts
    └── event-handler.ts

tests/
├── unit/           # Pelilogiikkatestit (ei selainta)
└── integration/    # DOM + interaktiotestit
```

### Arkkitehtuuripäätökset (ADR-taulukko)

| # | Päätös | Revisiokynnys |
|---|--------|---------------|
| 1 | Ei UI-frameworkia — vanilla TS + DOM | UI > 500 LOC |
| 2 | Vite dev/build-työkaluna | Build-vaatimukset muuttuvat |
| 3 | Vitest testiajurina | Siirrytään pois Vitestä |
| 4 | First-click safety: lauta regeneroidaan | Regenerointi liian hidas Expert-tasolla |

---

## 2. Dokumentaatio

### Dokumentaatiorakenne

Projekti noudattaa kahden yleisön strategiaa: **agentit** (.specify/) ja **ihmiset** (docs/, README.md).

#### Agenttikohtainen dokumentaatio (.specify/)

| Tiedosto | Tarkoitus | Tila |
|----------|-----------|------|
| `.specify/memory/constitution.md` | Projektiperiaatteet, testausfilosofia, quality gates | Valmis v1.0.0 |
| `.specify/memory/project-tracker.md` | Projektin tila, osoitin GitHub Issuesiin | Template — täyttämättä |
| `.specify/memory/complexity-budget.md` | LOC-kynnykset ja riippuvuusrajat | Valmis |
| `.specify/memory/lessons-learned/` | Opittujen asioiden arkisto | Tyhjä (populoidaan toteutuksen aikana) |
| `.specify/templates/` | 5 markdown-templatea spec-kit-komennoille | Valmiit |
| `.specify/scripts/bash/` | 5 automaatioskriptiä | Valmiit |

#### Spec-Kit-spesifikaatiot (specs/)

| Tiedosto | Tarkoitus | Tila |
|----------|-----------|------|
| `specs/001-minesweeper-game/spec.md` | Käyttäjätarinat (P1–P3), 12 toiminnallista vaatimusta, 6 onnistumiskriteeriä | Valmis ja validoitu |
| `specs/001-minesweeper-game/checklists/requirements.md` | Spesifikaation laadun tarkistuslista | Valmis — kaikki kohteet OK |

#### Ihmislukijoille

| Tiedosto | Tarkoitus | Tila |
|----------|-----------|------|
| `README.md` | Quick-start, työnkulku | Valmis (template) |
| `CLAUDE.md` | Agentin ohjeet: haaroitus, testaus, spec-kit-työnkulku | Template — sisältää täyttämättömiä placeholder-kenttiä |
| `AGENTS.md` | Agentin lukujärjestys, työsäännöt | Valmis |

#### Täyttämättömät placeholder-kentät (CLAUDE.md)

Seuraavat kentät vaativat täyttämistä ennen toteutusvaiheen aloitusta:

- `{{PROJECT_NAME}}` → "Minesweeper"
- `{{PROJECT_DESCRIPTION}}` → "Classic Minesweeper playable in a web browser"
- `{{LANGUAGE}}` → "TypeScript"
- `{{PACKAGE_MANAGER}}` → "npm"
- `{{INSTALL_COMMAND}}` → `npm install`
- `{{TEST_COMMAND}}` → `npm test`
- `{{LINT_COMMAND}}` → `npm run lint`
- `{{BUILD_COMMAND}}` → `npm run build`
- `{{DEV_COMMAND}}` → `npm run dev`

### Claude Code -konfiguraatio (.claude/)

9 slash-komentoa spec-kit-työnkulkua varten:

```
speckit.constitution  → Projektiperiaatteiden luonti/päivitys
speckit.specify       → Ominaisuuden spesifikaatio
speckit.clarify       → Epäselvyyksien ratkaisu
speckit.plan          → Toteutussuunnitelma
speckit.tasks         → Tehtävähierarkia
speckit.analyze       → Artefaktien ristiriitaisuusanalyysi
speckit.checklist     → Vaatimusten tarkistuslista
speckit.implement     → Tehtävien suoritus
speckit.taskstoissues → Tehtävien muunto GitHub Issueiksi
```

**Oikeudet (settings.local.json):**
- Sallittu: Bash, Read, Edit, Write, Glob, Grep, WebSearch, WebFetch, kaikki .specify/scripts/bash/*-skriptit
- Kielletty: `rm -rf`, `git push --force`, `git reset --hard`, `git checkout --`, `git clean -f`, `git branch -D`

---

## 3. Testit

### Nykytila

**Testejä ei ole kirjoitettu** — projekti on spesifikaatiovaiheessa. Testikehys (Vitest) konfiguroidaan `/speckit.plan`-vaiheen aikana.

### Testausstrategia (constitution.md)

**Testausfilosofia:**
- TDD pakollinen: testit ennen toteutusta
- Kaikki hyväksymiskriteerit kattettava testeillä ennen committia tai mergeä
- Satunnaisuus (miinojen sijoitus) tulee olla seedattavissa/injektoitavissa testikontrollia varten
- Deterministisyys: sama syöte → sama tulos aina

**Testiluokat (suunniteltu):**

| Luokka | Sijainti | Tarkoitus |
|--------|----------|-----------|
| Yksikkötestit | `tests/unit/` | Pelilogiikka ilman selainta (board, cell, game) |
| Integraatiotestit | `tests/integration/` | DOM + käyttäjäinteraktio |

### Quality Gates

| Portti | Vaatimus |
|--------|----------|
| Pre-commit | `npm test` läpäistään, `npm run lint` puhdas, ei salaisuuksia diffissä |
| Pre-merge | Kaikki CI-tarkastukset vihreät, PR tarkastettu spesifikaatiota vasten |
| Release | Kaikki hyväksymiskriteerit vahvistettu, ei avoimia `bug`-issueita milestonessa |

---

## 4. Spec-Kit-työnkulku ja projektin tila

### Toteutetut vaiheet

```
[✅] /speckit.constitution  — Periaatteet ratifioitu (v1.0.0, 2026-03-28)
[✅] /speckit.specify       — Spesifikaatio kirjoitettu ja validoitu
[⏳] /speckit.plan          — SEURAAVA VAIHE
[ ] /speckit.tasks
[ ] /speckit.implement
```

### Miinaharava-spesifikaation sisältö

**Käyttäjätarinat (prioriteettijärjestys):**

- **P1 — Peruspelattavuus:** Solujen paljastaminen, flood-fill, liputus, miinan klikkaus = häviö, kaikki ei-miinat paljastettu = voitto, first-click-turvallisuus
- **P2 — Konfigurointi:** Beginner (9×9, 10 miinaa), Intermediate (16×16, 40 miinaa), Expert (30×16, 99 miinaa), mukautettu konfiguraatio
- **P3 — Tilanäyttö:** Miinalaskuri (yhteensä − liputettu), aikanäyttö, voitto/häviö-ilmaisin, uusi peli -painike

**Toiminnalliset vaatimukset:** FR-001–FR-012

**Onnistumiskriteeria:** SC-001–SC-006
- Beginner-peli suoritettavissa yhdessä sessiossa
- Flood-fill 30×16-laudalla alle 100 ms
- Miinalaskuri ja ajastin aina johdonmukaisia
- 100 % hyväksymisskenaarion läpäisyprosentti
- Virheellinen konfiguraatio hylätään virheellä
- Uusi peli yhdellä klikkauksella ilman sivun latausta

**Rajaukset:**
- Mukana: selainpeli, vaikeustasopreset, mukautettu konfiguraatio, flood-fill, liputus, miinalaskuri, ajastin
- Ulkopuolella: backend-API, moninpeli, mobiili-native, UI-frameworkit, edistynyt saavutettavuus

---

## 5. Versiohistoria ja git-tila

| Commit | Kuvaus |
|--------|--------|
| `2b5d29e` | Päivitetty settings.local.json: laaja salli, kielletty destruktiiviset ops |
| `8169942` | Template v2: testausfilosofia, quality gates, GH Issues -seuranta, agentin ohjeet |
| `cf67ddb` | Lisätty starter settings.local.json yleisillä oikeuksilla |
| `00bb374` | Alkuperäinen template: Claude Code + Spec Kit -perusta |

**Muutokset staging-alueen ulkopuolella:**
- `.specify/memory/constitution.md` — muokattu (ei stageätty)
- `claude-speckit-template_toteutus.txt` — uusi tiedosto (ei seurattu)
- `specs/001-minesweeper-game/` — uudet spesifikaatiotiedostot (ei seurattu)

---

## 6. Yhteenveto

| Osa-alue | Tila | Huomiot |
|----------|------|---------|
| Projektiperiaatteet | Valmis | Constitution v1.0.0 ratifioitu |
| Teknologiapäätökset | Valmis | TypeScript + Vite + Vitest, vanilla DOM |
| Spesifikaatio | Valmis | Kolme käyttäjätarinaa, 12 vaatimusta, validoitu |
| Toteutussuunnitelma | Tekemättä | Seuraava vaihe: `/speckit.plan` |
| Tehtävälista | Tekemättä | Generoidaan `/speckit.tasks`-komennolla |
| Lähdekoodi | Tekemättä | Ei `src/`, ei `package.json` |
| Testit | Tekemättä | Kehys valittu (Vitest), strategia dokumentoitu |
| CLAUDE.md-placeholderit | Täyttämättä | 9 placeholder-kenttää vaatii arvot |

**Johtopäätös:** Projekti on rakenteellisesti vankka ja prosessi hyvin dokumentoitu. Spec-Kit-työnkulku on seurannut määrittelyä tarkasti: constitution ensin, sitten spesifikaatio. Seuraava askel on toteutussuunnitelman luonti (`/speckit.plan`), jonka jälkeen voidaan edetä tehtäviin ja toteutukseen. Lähdekoodi ja testit puuttuvat kokonaan — tämä on odotettua, koska projekti on tahallisesti spesifikaatiovaiheessa.
