# claude-speckit-template — Toteutusanalyysi

**Analyysipäivämäärä**: 2026-03-30
**Haara**: `001-minesweeper`
**Työkansio**: `specs/001-minesweeper/`

---

## Yleiskatsaus

Repositorio on **spec-driven development -pohja** Claude Code -projekteille, joka käyttää GitHub Spec Kit -työnkulkua. Haara `001-minesweeper` on edennyt spesifikaatiovaiheeseen: constitution ja feature spec on kirjoitettu, mutta toteutussuunnitelma, tehtävät ja lähdekoodi puuttuvat vielä.

---

## 1. Teknologia

### Valittu teknologiapino

| Osa | Valinta | Perustelu |
|-----|---------|-----------|
| Kieli | Plain JavaScript (ES-moduulit) | Ei frameworkeja — Simplicity-periaate |
| UI | HTML + CSS + JS ilman kirjastoja | Riittää klassiselle Minesweeper-pelille |
| Testaus | TDD, headless (node/jsdom tai vastaava) | Testattavuus ilman selainta |
| Paketinhallinta | Ei määritelty (ei tarvita pakettiriippuvuuksia) | Max 1 ulkoinen riippuvuus per kerros |
| Buildaus | Ei buildvaihetta | Staattinen HTML/CSS/JS |
| Versionhallinta | Git + GitHub, feature-haarat | Spec-kit-työnkulku |

### Arkkitehtuuripäätökset (constitution v1.0.0, 2026-03-30)

1. **Plain HTML/CSS/JS** — ei frontend-frameworkia. Revisit-trigger: jos UI-renderointilogiikka kasvaa yli ~500 LOC.
2. **Pelilogiikka puhtaina JS-moduuleina** — ei luokkahierarkiaa. Revisit-trigger: jos tilanhallinnan hallinta muuttuu hankalaksi.
3. **Miinojen sijoitus deferrattu ensimmäisen klikkauksen jälkeen** — takaa first-click safety.
4. **Flood-fill** — yhteydessä olevien tyhjien ruutujen automaattinen paljastus yhdellä klikkauksella.

### Kokonpanon rajat (complexity-budget)

- Maksimi 1 ulkoinen runtime-riippuvuus per kerros (logiikka, UI, testaus)
- Abstraktiot sallittu vasta kun 3+ konkreettista kutsupistettä on olemassa
- YAGNI kaikilla tasoilla — ei spekulatiivisia ominaisuuksia

### Mitä EI OLE vielä toteutettu

- Lähdekoodia ei ole kirjoitettu
- `plan.md` (arkkitehtuurisuunnitelma) puuttuu
- `tasks.md` (tehtävälista) puuttuu
- `package.json` / konfiguraatiotiedostot puuttuvat

---

## 2. Dokumentaatio

### Rakenne

```
.specify/memory/
  constitution.md          ← Projektin periaatteet (v1.0.0) ✅
  project-tracker.md       ← Projektin tila, osoitin GitHub Issues:iin ✅
  complexity-budget.md     ← LOC- ja riippuvuuskynnykset ✅
  lessons-learned/README.md ← Opittujen asioiden hakemisto (tyhjä) ✅

.specify/templates/
  spec-template.md         ← Feature-spesifikaatiopohja ✅
  plan-template.md         ← Toteutussuunnitelmapohja ✅
  tasks-template.md        ← Tehtävälistapohja ✅
  checklist-template.md    ← Laadun tarkistuslistapohja ✅
  agent-file-template.md   ← Agenttitiedostopohja ✅

.specify/scripts/bash/
  create-new-feature.sh    ← Luo uusi haara + spec-tiedosto ✅
  setup-plan.sh            ← Luo suunnitelma specistä ✅
  check-prerequisites.sh   ← Validoi featureen status ✅
  update-agent-context.sh  ← Päivittää agentin kontekstin ✅
  common.sh                ← Jaetut apuohjelmat ✅

specs/001-minesweeper/
  spec.md                  ← Feature-spesifikaatio ✅ (uncommitted)
  checklists/requirements.md ← Vaatimusten tarkistuslista ✅ (uncommitted)
  plan.md                  ← PUUTTUU ❌
  tasks.md                 ← PUUTTUU ❌

CLAUDE.md                  ← Agentin ohjeet (sisältää placeholderit) ⚠️
AGENTS.md                  ← Agentin työnkulkuopas ✅
README.md                  ← Projektin kuvaus ihmisille ✅
```

### Feature-spesifikaatio (spec.md) — laatu

Spesifikaatio on valmis ja validoitu (`checklists/requirements.md` — kaikki kohdat hyväksytty).

| Osio | Sisältö |
|------|---------|
| User Stories | 4 kpl (P1–P4), jokainen Given/When/Then-skenaarioin |
| Functional Requirements | 14 kpl (FR-001–FR-014), kaikki mitattavia |
| Success Criteria | 6 kpl (SC-001–SC-006), kaikki verifiointikelpoisia |
| Edge Cases | 4 dokumentoitua reunatapausta |
| Key Entities | Board, Cell, GameConfig — selkeät määrittelyt |

**Vahvuudet**: Teknologiariippumaton, ei toteutusdetaljeja specissä, selkeä prioriteetti (P1–P4), kaikki hyväksymiskriteerit testattavia.

### CLAUDE.md — huomio

`CLAUDE.md` sisältää täyttämättömiä placeholder-kenttiä (`{{PROJECT_NAME}}`, `{{LANGUAGE}}`, `{{TEST_COMMAND}}` jne.). Nämä tulee täyttää kun teknologiapino on vahvistettu suunnitelmavaiheessa.

---

## 3. Testit

### Nykytilanne

**Testejä ei ole kirjoitettu.** Lähdekoodi puuttuu kokonaan — testit kirjoitetaan toteutusvaiheessa TDD-periaatteen mukaisesti.

### Testaustrofilosofia (constitution.md)

| Periaate | Vaatimus |
|----------|---------|
| TDD pakollinen | Testit kirjoitetaan ENNEN toteutuskoodia |
| Determinismi | Miinojen sijoitus siemenluvulla (seed), toistettava |
| Riippumattomuus | Kaikki testit toisistaan riippumattomia |
| Headless | Testit ajetaan ilman selainta (node/jsdom tai vastaava) |
| Kattavuus | Kaikki spec:n hyväksymiskriteerit katettu testeillä |
| Esto | Testivirheet estävät commitit ja mergeamiset |

### Testeillä katetuiksi suunnitellut ominaisuudet

Spesifikaation perusteella seuraavat ovat testattavia yksikkötestitasolla:

- **Laudan alustus**: Board luodaan oikeilla dimensioilla ja miinamäärällä
- **First-click safety**: Ensimmäinen klikkaus ei koskaan osu miinaan
- **Flood-fill**: Tyhjien ruutujen automaattinen paljastus leveys-/syvyyshaulla
- **Adjacency count**: Viereisten miinojen laskenta oikein kaikissa tapauksissa
- **Lippujen hallinta**: Lipun asetus/poisto, lippu estää paljastamisen
- **Voitto/häviö**: Ehdot arvioidaan jokaisen toiminnon jälkeen
- **Konfiguraatiovalidointi**: Virheelliset grid-dimensiot ja miinamäärät hylätään

### Laadun porttivartijat

| Vaihe | Portti | Pakollinen |
|-------|--------|-----------|
| Pre-commit | Testit läpi, lintteri puhdas, ei salaisuuksia | Kyllä |
| Pre-merge | Kaikki CI-tarkistukset vihreitä, PR katselmoitu specia vasten | Kyllä |
| Release | Kaikki hyväksymiskriteerit verifioidut, ei avoimia `bug`-issueja | Kyllä |

---

## 4. Yhteenveto

### Vahvuudet

- Constitution on selkeä ja kolme periaatetta (Simplicity, Correctness, Testability) ovat hyvin valittuja
- Feature spec on kattava, mitattava ja teknologiariippumaton
- Spec-kit-työnkulku on hyvin strukturoitu ja dokumentoitu
- Testauskulttuuri on vahva: TDD pakollinen, determinismi vaadittu, testit estävät mergeamiset
- Arkkitehtuuripäätökset on dokumentoitu perusteluineen ja revisit-triggereineen

### Puutteet / Seuraavat vaiheet

| Puute | Tila | Seuraava toimenpide |
|-------|------|---------------------|
| `plan.md` puuttuu | ❌ | `/speckit.plan` |
| `tasks.md` puuttuu | ❌ | `/speckit.tasks` |
| Lähdekoodi puuttuu | ❌ | `/speckit.implement` |
| Testit puuttuvat | ❌ | Kirjoitetaan TDD:nä toteutusvaiheessa |
| `CLAUDE.md` placeholderit | ⚠️ | Täytetään kun pino on vahvistettu |
| Uncommitted muutokset | ⚠️ | `constitution.md` ja `specs/` tulee committaa |

### Spec-kit-työnkulun eteneminen

```
✅ /speckit.constitution  — Minesweeper-periaatteet v1.0.0
✅ /speckit.specify       — spec.md valmis ja validoitu
❌ /speckit.plan          — seuraava vaihe
❌ /speckit.tasks         — riippuu planista
❌ /speckit.implement     — riippuu tasksista
```
