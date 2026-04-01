# Feature Specification: Minesweeper-peli

**Branch**: `feat/001-minesweeper-peli`
**Created**: 2026-03-28
**Owner**: Developer
**Status**: Draft

---

## 1) Problem & Goal

**Problem:** Tarvitaan klassinen Minesweeper-peli, joka toimii suoraan selaimessa ilman asennuksia tai riippuvuuksia. Peli toteutetaan puhtaalla HTML/CSS/JS:llä.

**Goal:** Pelaaja voi pelata täysin toimivaa Minesweeper-peliä selaimessa — valita vaikeustason, paljastaa ruutuja, merkitä miinoja lipuilla, ja nähdä voiton/häviön selkeästi.

**Out of Scope:** Tietokanta, käyttäjätilit, pistetaulukko, moninpeli, mobiilioptimointi.

**Assumptions:** Moderni selain (Chrome/Firefox/Edge), desktop-käyttö hiirellä.

**Dependencies:** Ei ulkoisia riippuvuuksia — pelkkä HTML + CSS + JavaScript.

---

## 2) Users & JTBD

**Primary user:** Satunnainen pelaaja haluaa pikaisen ajanvietteen selaimessa.

**Jobs to be done:**

- Kun haluan rentoutua hetken, haluan pelata Minesweeperia, jotta saan miellyttävän haasteen ilman asennusvaivaa.

---

## 3) User Scenarios

### Primary Flow

Pelaaja avaa `index.html` selaimessa. Ruudukko ilmestyy. Pelaaja klikkaa ruutua — ensimmäinen klikkaus ei koskaan osu miinaan. Numerot paljastuvat. Pelaaja merkitsee epäillyt miinat oikealla klikkauksella (lippu). Kun kaikki turvalliset ruudut on avattu, peli päättyy voittoon.

### Acceptance Scenarios

1. **Given** peli käynnistyy **When** pelaaja klikkaa ruutua **Then** ruutu paljastuu ja vierekkäiset tyhjät ruudut avautuvat automaattisesti (flood-fill)
2. **Given** ruutu on peitetty **When** pelaaja oikeaklikkaa **Then** lippu ilmestyy/poistuu
3. **Given** pelaaja klikkaa miinaa **Then** kaikki miinat paljastetaan ja "Hävisit!"-viesti näytetään
4. **Given** kaikki ei-miinaRuudut on avattu **Then** "Voitit!"-viesti ja aika näytetään

### Edge Cases

- Ensimmäinen klikkaus: miinat generoidaan klikkauksen JÄLKEEN, jottei ensimmäinen klikkaus osu miinaan
- Tyhjä ruutu (0 naapurimiinaa): avaa rekursiivisesti kaikki naapurit
- Kaikki liput käytetty: uusia lippuja ei voi lisätä ennen kuin poistaa jonkin

---

## 4) User Stories (Prioritized)

**P1 (MVP)**

- **US1 [P1]**: Pelaajana haluan nähdä Minesweeper-ruudukon jotta voin aloittaa pelin
  - **Acceptance:** Ruudukko renderöityy oikein valitussa koossa
  - **Effort:** S

- **US2 [P1]**: Pelaajana haluan paljastaa ruutuja klikkaamalla jotta näen numerovihjeet
  - **Acceptance:** Vasen klikkaus paljastaa ruudun, flood-fill toimii tyhjillä ruuduilla
  - **Effort:** M

- **US3 [P1]**: Pelaajana haluan merkitä epäillyt miinat lipuilla jotta muistan mitkä ovat vaarallisia
  - **Acceptance:** Oikea klikkaus asettaa/poistaa lipun
  - **Effort:** S

- **US4 [P1]**: Pelaajana haluan tietää voitinko vai hävisinko jotta peli tuntuu merkitykselliseltä
  - **Acceptance:** Häviö paljastaa kaikki miinat, voitto näyttää onnitumisviestin
  - **Effort:** S

**P2**

- **US5 [P2]**: Pelaajana haluan valita vaikeustason (helppo/keski/vaikea) jotta voin säätää haasteen tason
  - **Acceptance:** 3 esiasetetua tasoa: 9×9/10 miinaa, 16×16/40 miinaa, 30×16/99 miinaa
  - **Effort:** S

- **US6 [P2]**: Pelaajana haluan nähdä kuluvan ajan jotta tiedän kuinka kauan peli kesti
  - **Acceptance:** Ajastin käynnistyy ensimmäisellä klikkauksella, pysähtyy pelin päättyessä
  - **Effort:** XS

- **US7 [P2]**: Pelaajana haluan aloittaa uuden pelin "Uusi peli"-napista jotta en tarvitse ladata sivua uudelleen
  - **Acceptance:** Nappi resetoi ruudukon ja ajastimen
  - **Effort:** XS

**P3**

- **US8 [P3]**: Pelaajana haluan nähdä jäljellä olevien miinojen laskurin jotta tiedän montako lippua on jäljellä
  - **Effort:** XS

---

## 5) Requirements

### Functional

- **FR-001:** Peli MUST generoida miinat vasta ensimmäisen klikkauksen jälkeen (safe first click)
- **FR-002:** Peli MUST toteuttaa flood-fill-algoritmi tyhjien ruutujen automaattiseen avaamiseen
- **FR-003:** Peli MUST tunnistaa voiton (kaikki ei-miinaRuudut avattu) ja häviön (miinaan osuminen)
- **FR-004:** Peli MUST tukea lippumerkintää oikealla klikkauksella
- **FR-005:** Peli MUST tarjota vähintään 3 vaikeustasoa
- **FR-006:** Peli MUST toimia ilman ulkoisia kirjastoja tai build-työkaluja

### Non-Functional

- **NFR-001 Performance:** Peli latautuu ja on interaktiivinen alle 1 sekunnissa (pelkkä staattinen HTML)
- **NFR-002 Accessibility:** Perusvärikontrasti WCAG AA; ei vaadi täyttä WCAG-yhteensopivuutta (peli-UI)
- **NFR-003 Compatibility:** Toimii Chrome, Firefox, Edge — uusimmissa versioissa
- **NFR-004 Code:** Yksitiedostototeutus (index.html) tai selkeästi eroteltu HTML/CSS/JS

---

## 6) Success Criteria

- [ ] Pelaaja voi pelata täydellisen pelin alusta loppuun (voitto ja häviö molemmat toimivat)
- [ ] Ensimmäinen klikkaus ei koskaan osu miinaan
- [ ] Flood-fill avaa oikeat naapurit
- [ ] Kaikki 3 vaikeustasoa toimivat
- [ ] Peli toimii ilman konsolivirheitä modernissa selaimessa

---

## 7) Screens

1. **game-board** — Pääpelinäkymä — Ruudukko + vaikeustasovalikko + ajastin + "Uusi peli"-nappi
2. **game-over-overlay** — Häviöviesti + "Pelaa uudelleen"-nappi
3. **game-win-overlay** — Voittoviesti + aika + "Pelaa uudelleen"-nappi

---

## 12) Open Questions

1. Toteutetaanko yhtenä `index.html`-tiedostona vai erillisiin `style.css` + `game.js`-tiedostoihin jaettuna?

---

## 13) Implementation Status

- ❌ Ei aloitettu
