# Spec-Kit — Toteutusanalyysi

**Päivämäärä**: 2026-03-27
**Koe**: 001 — Minesweeper (Spec-Driven Development)

---

## 1. Teknologia

### Spec-Kit / Specify CLI

| Osa | Teknologia |
|-----|-----------|
| Kieli | Python 3.11+ |
| CLI-kehys | Typer + Click 8.1+ |
| HTTP | httpx (SOCKS-tuki) |
| Tuloste | Rich (värikoodit, taulukot) |
| Konfiguraatio | PyYAML, json5, platformdirs |
| Pakkaus | Hatchling (pyproject.toml) |
| Testit | pytest + pytest-cov |
| Versio | 0.4.3 |

**Lähdekoodin rakenne:**

```
src/specify_cli/
  __init__.py     (4 575 rivi) — CLI:n päälogiikka
  extensions.py   (2 354 rivi) — laajennusjärjestelmä
  presets.py      (1 842 rivi) — esiasetukset
  agents.py         (620 rivi) — AI-agenttikohtaiset asetukset
```

Päälogiikka on hyvin suuri yksi tiedosto (4 575 riviä). Muut moduulit on eriytetty toiminnallisesti järkevästi.

**Bundlaus:** Templatet, skriptit ja release-skriptit paketoidaan suoraan wheel-pakettiin (`pyproject.toml` → `tool.hatch.build.targets.wheel.force-include`), joten `specify init` toimii ilman verkkoyhteyttä (air-gapped / enterprise).

### Minesweeper-toteutus (koe 001)

| Osa | Teknologia |
|-----|-----------|
| Rakenne | Single-file HTML (`minesweeper/index.html`, 607 riviä) |
| Layout | CSS Grid, CSS-muuttujat |
| Logiikka | Vanilla JavaScript (ES2020+) |
| Riippuvuudet | Ei ulkoisia — selain riittää |

**Arkkitehtuuri:**

- `GameState`-objekti sisältää kaiken pelitilan (`rows`, `cols`, `mines`, `board[][]`, `gameOver`, `won`, `started`, `flagCount`, `elapsed`, `timerInterval`)
- `Cell`-rakenne: `isMine`, `isRevealed`, `isFlagged`, `neighborCount`
- Flood-fill toteutettu iteratiivisena BFS:nä (ei rekursiota → ei stack overflow -riskiä suurilla kentillä)
- Miinojen sijoitus Fisher-Yates-sekoituksella first-click-suojan kanssa (ensimmäinen solu + naapurit suojattu)
- Event delegation: yksi click- ja contextmenu-kuuntelija koko laudalle

---

## 2. Dokumentaatio

### Spec-Driven Development -tiedostot (specs/001-minesweeper/)

| Tiedosto | Sisältö |
|----------|---------|
| `spec.md` | 13 toiminnallista vaatimusta, 8 hyväksymiskriteeriä |
| `plan.md` | Tekninen toteutussuunnitelma: teknologia, tietorakenteet, 8+ moduulifunktiota, toteutusvaiheet, riskit ja ratkaisut |
| `tasks.md` | 13 konkreettista tehtävää (T1–T13) kokoarvioineen |

Spec-tiedostot on kirjoitettu suomeksi ja noudattavat Spec-Kit:n virallisia mallipohjia. Vaatimukset ja tehtävät ovat jäljitettävissä toisiinsa.

### Projektin oma dokumentaatio

| Tiedosto | Sisältö |
|----------|---------|
| `README.md` | Laaja (61 709 tavua) — asennusohjeet, käyttö, agenttituki |
| `CONTRIBUTING.md` | Osallistumisohjeet |
| `TESTING.md` | Manuaalinen testausohje, raportointipohja, testivalintalogikka |
| `CHANGELOG.md` | Versiohistoria |
| `AGENTS.md` | AI-agenttikohtaiset ohjeet |
| `spec-driven.md` | SDD-metodologian kuvaus (25 320 tavua) |
| `docs/` | Täysi dokumentaatiosivusto (DocFX): quickstart, asennus, päivitys, paikallinen kehitys |
| `extensions/docs/` | Laajennusjärjestelmän viitedokumentaatio (API, kehitys, julkaisu, käyttö, RFC) |

Dokumentaatio on kattavaa ja monitasoista: loppukäyttäjälle, osallistujalle ja laajennuskehittäjälle.

---

## 3. Testit

### Automaattitestit (pytest)

| Tiedosto | Rivimäärä | Alue |
|----------|-----------|------|
| `test_extensions.py` | 3 490 | Laajennusjärjestelmä |
| `test_presets.py` | 2 764 | Esiasetukset |
| `test_core_pack_scaffold.py` | 613 | Ydinpakkauksen scaffolding |
| `test_agent_config_consistency.py` | — | Agenttikonfiguraatioiden yhteensopivuus |
| `test_ai_skills.py` | — | AI-taidot |
| `test_branch_numbering.py` | — | Haaranumerointi |
| `test_cursor_frontmatter.py` | — | Cursor-frontmatter |
| `test_extension_skills.py` | — | Laajennustaidot |
| `test_merge.py` | — | Yhdistämislogiikka |
| `test_timestamp_branches.py` | — | Aikaleimahaarot |
| **Yht.** | **~7 000+** | 10 testitiedostoa |

Konfiguraatio (`pyproject.toml`): `--strict-markers`, `--tb=short`, kattavuusraportti `show_missing=true`.

### Manuaalinen testaus (Minesweeper)

- `tasks.md` T13: manuaalinen testaus kaikkien hyväksymiskriteerien osalta selaimessa
- `TESTING.md` määrittelee prosessin: muutosten vaikuttamat komennot → testiprojekti → komento ajetaan agentissa → tulokset PR:ään

### Testikattavuuden puutteet

- Minesweeper-logiikalle ei ole automaattitestejä (JavaScript-yksikkötestit puuttuvat)
- Testaus T13 on manuaalinen, ei toistettavasti automatisoitu
- Specify CLI:n integraatiotestit ajetaan manuaalisesti agentin kautta, ei CI:ssä automaattisesti

---

## 4. Yhteenveto

| Osa-alue | Arvio |
|----------|-------|
| Teknologia (CLI) | Hyvä — selkeä jako moduuleihin, bundlaus toimii offline-käyttöön |
| Teknologia (Minesweeper) | Hyvä — yksitiedostoinen, ei riippuvuuksia, algoritmit oikein |
| SDD-tiedostot | Erinomainen — spec, plan ja tasks kattavat ja jäljitettävät |
| Projektin dokumentaatio | Erinomainen — monitasoinen, kattaa loppukäyttäjän ja kehittäjän |
| Automaattitestit (CLI) | Hyvä — laajat testit, 10 tiedostoa, ~7 000+ riviä |
| Testit (Minesweeper) | Puuttuu — JavaScript-yksikkötestit puuttuvat kokonaan |
| Manuaalinen testaus | Dokumentoitu prosessi, mutta ei CI-automatiikkaa |
