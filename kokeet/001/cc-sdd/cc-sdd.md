# cc-sdd — Toteutuksen analyysi

**Päivämäärä:** 2026-03-28
**Versio:** 2.1.1

---

## 1. Teknologia

### Kieli ja suoritusympäristö
- **TypeScript 5.9.3** — strict mode, target ES2022, ModuleResolution NodeNext
- **Node.js CLI** — ESM-paketti (`"type": "module"`), ajettavissa `npx cc-sdd@latest`
- Shebang lisätään postbuild-scriptillä (`#!/usr/bin/env node`)

### Riippuvuudet
| Paketti | Versio | Käyttötarkoitus |
|---------|--------|-----------------|
| TypeScript | 5.9.3 | Kääntäjä |
| Vitest | 4.0.18 | Testauskehys |
| @types/node | 25.1.0 | Node.js-tyypit |

Ulkoiset ajonaikaiset riippuvuudet: **ei yhtään** — pelkkä TypeScript + Node.js vakiokirjasto.

### Build-prosessi
```
tsc → dist/ → postbuild (shebang) → npm publish
```

### Tuetut AI-agentit (9 kpl)
Claude Code, Claude Code Agents, Cursor, GitHub Copilot, Gemini CLI, Codex CLI, Qwen Code, OpenCode, Windsurf

### Tuetut kielet (13 kpl)
fi, en, ja, zh-TW, zh, es, pt, de, fr, ru, it, ko, ar, el

---

## 2. Projektirakenne

```
cc-sdd/
├── tools/cc-sdd/
│   ├── src/                    # TypeScript-lähdekoodi (~1 578 riviä)
│   │   ├── agents/             # Agenttimääritykset ja registry
│   │   ├── cli/                # CLI-argumentit, konfiguraatio, UI
│   │   ├── manifest/           # Manifestin lataus, prosessointi, suunnittelu
│   │   ├── plan/               # Suorituslogiikka, tiedosto-operaatiot
│   │   ├── resolvers/          # Ympäristön resoluutio (OS, agenttidir)
│   │   ├── template/           # Mustache-renderöinti
│   │   ├── constants/          # Kielimääritykset
│   │   └── index.ts / cli.ts   # Sisääntulopisteet
│   ├── test/                   # Testit (~2 732 riviä, 29 tiedostoa)
│   ├── templates/              # Agentti- ja kielikohtaiset mallipohjat (41 hakemistoa)
│   └── scripts/                # Build-apuskriptit
├── .kiro/specs/                # Esimerkkispesifikaatiot (photo-albums, minesweeper jne.)
├── docs/                       # Käyttöohjeet (en + ja)
│   └── guides/                 # Command Reference, SDD Guide, Customization, Migration, Subagents
├── .github/workflows/          # CI/CD (publish, Claude Actions, stale)
└── CHANGELOG.md / README.md
```

### Arkkitehtuurikerrokset
```
CLI (args + config) → Manifest (load + process + plan) → Template (render) → Plan (execute) → Tiedostojärjestelmä
```

---

## 3. Dokumentaatio

### Käyttäjädokumentaatio (docs/guides/)
| Opas | Kuvaus |
|------|--------|
| Command Reference | Kaikki `/kiro:*`-komennot selityksineen |
| Spec-Driven Development Guide | SDD-työnkulku ja metodologia |
| Customization Guide | 7 käytännön esimerkkiä tiimin räätälöintiin |
| Claude Subagents Guide | Moniagenttirakenteet |
| Migration Guide | Päivityspolku v1.x → v2.0.0 |

Kaikki oppaat saatavilla sekä englanniksi että japaniksi.

### Koodidokumentaatio
- JSDoc-kommentit keskeisillä funktioilla ja tyypeillä
- TypeScript-tyypit toimivat rakenteen dokumentaationa
- `README.md` pakettijuuressa: quick-start, featurelistaus

### SDD-esimerkkispesifikaatiot (.kiro/specs/)
- `photo-albums-en/` — requirements, design, tasks (täydellinen esimerkki)
- `customer-support-rag-backend-en/` — laaja backend-esimerkki
- `minesweeper/` — projektin omalla työkalulla generoitu (ks. alla)

---

## 4. Testit

### Testikattavuus
- **29 testitiedostoa**, ~2 732 riviä
- Testikehys: **Vitest 4.0.18** (globals-moodilla)
- Komennot: `npm test` (kertasuoritus) / `npm run test:watch`

### Testityypit

**Yksikkötestit — CLI-kerros:**
- `args.test.ts` — argumenttiparsinta ja validointi
- `configStore.test.ts` / `configStoreEdgeCases.test.ts` — konfiguraation tallennus
- `configMerge.test.ts` — konfiguuraatioiden yhdistäminen
- `cliEntry.test.ts` / `cliEntryEdgeCases.test.ts` — sisääntulologiikka

**Yksikkötestit — komponenttikerros:**
- `manifestLoader.test.ts`, `manifestProcessor.test.ts`, `manifestPlanner.test.ts`
- `planExecutor.test.ts`, `planPrinter.test.ts`
- `renderer.test.ts` / `rendererEdgeCases.test.ts`
- `templateContext.test.ts`, `templateFromResolved.test.ts`

**Integraatiotestit:**
- `agentLayout.test.ts`, `kiroDir.test.ts`, `os.test.ts`, `osFiltering.test.ts`
- `cliApplyManifest.test.ts`, `cliDryRunManifest.test.ts`

**Realistisen manifesti-integraatiotestit (9 kpl, yksi per agentti):**
- `realManifestClaudeCode.test.ts`, `realManifestCursor.test.ts`,
  `realManifestCodex.test.ts`, `realManifestGeminiCli.test.ts`,
  `realManifestGithubCopilot.test.ts`, `realManifestWindsurf.test.ts`,
  `realManifestOpencode.test.ts`, `realManifestOpencodeAgent.test.ts`,
  `realManifestClaudeCodeAgent.test.ts`

Nämä testit suorittavat koko putkilinjan oikeilla manifesteilla kullekin agentille.

---

## 5. CI/CD

| Workflow | Triggerit | Toiminta |
|----------|-----------|----------|
| `publish.yml` | git-tag `v*.*.*` | `npm test` → `tsc` → `npm publish` |
| `claude.yml` | `@claude`-maininta PR/issue | Claude Code Actions |
| `claude-dispatch.yml` | workflow_dispatch | Manuaaliajo |
| `stale.yml` | aikataulu | Vanhojen issueiden sulkeminen |

---

## 6. Käytännön esimerkki: Minesweeper-spesifikaatio

Projektin omalla työkalulla generoitu `.kiro/specs/minesweeper/` sisältää:

- **`requirements.md`** — 8 vaatimusta EARS-formaatissa (vaikeustaset, flood-fill, first-click safety, liput, ajastin, localStorage, chord reveal)
- **`design.md`** — tekninen arkkitehtuuri React 18 + TypeScript + Vite, Mermaid-kaaviot, tyypitetyt rajapinnat
- **`tasks.md`** — 7 päätehtävää (P0/P1/P2), 17 alitehtävää

Toteutuksen tulos (`cc-sdd_toteutus.txt`): **24/24 testiä läpi, 0 TypeScript-virhettä, build onnistuu.**

---

## 7. Yhteenveto

| Osa-alue | Arvio |
|----------|-------|
| Teknologia | Moderni TypeScript/ESM-toolchain, nolla ajonaikaisia ulkoisriippuvuuksia |
| Arkkitehtuuri | Selkeä kerrosrakenne CLI → Manifest → Template → Plan |
| Dokumentaatio | Kattava, kaksikielinen (en/ja), sisältää esimerkkispesifikaatiot |
| Testit | 29 tiedostoa, realistiset integraatiotestit kaikille 9 agentille |
| CI/CD | Automatisoitu publish, testattu ennen julkaisua |
