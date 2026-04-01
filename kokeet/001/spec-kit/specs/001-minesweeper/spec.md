# Feature Specification: Minesweeper

**Created**: 2026-03-27
**Status**: Draft

## Overview

Selainpohjainen Minesweeper-peli, joka toteutetaan pelkkänä HTML/CSS/JavaScript-sovelluksena ilman ulkoisia riippuvuuksia. Peli noudattaa klassisen Minesweeperin sääntöjä: pelaaja paljastaa ruutuja miniikenttäruudukolla ja yrittää löytää kaikki turvalliset ruudut laukaisematta miinoja.

## Requirements

- [ ] Pelaaja voi valita vaikeustasoista: Helppo (9×9, 10 miinaa), Keskivaikea (16×16, 40 miinaa), Vaikea (30×16, 99 miinaa)
- [ ] Ruudukko luodaan dynaamisesti valitun vaikeustason mukaan
- [ ] Ensimmäinen napsautus ei koskaan osu miinaan (miinat sijoitetaan vasta ensimmäisen napsautuksen jälkeen)
- [ ] Vasemmalla hiirenpainikkeella paljastetaan ruutu
- [ ] Oikealla hiirenpainikkeella asetetaan / poistetaan lippu epäillylle miinalle
- [ ] Tyhjä ruutu (0 naapurimiinaa) paljastaa automaattisesti kaikki vierekkäiset tyhjät ruudut (flood-fill)
- [ ] Numeroidut ruudut näyttävät naapurimiinalukeman (1–8) värikoodattuna
- [ ] Peli päättyy häviöön kun pelaaja paljastaa miinan — kaikki miinat paljastetaan
- [ ] Peli päättyy voittoon kun kaikki ei-miinainen ruudut on paljastettu
- [ ] Sekuntikello näyttää kuluneen ajan pelin alusta
- [ ] Miinalaskuri näyttää jäljellä olevien miinalippujen määrän
- [ ] Pelin voi käynnistää uudelleen nappia painamalla ilman sivun uudelleenlatausta
- [ ] Peli toimii modernilla desktop-selaimella (Chrome, Firefox, Edge)

## Acceptance Criteria

- [ ] Pelaaja voi valita vaikeustason ennen jokaista peliä
- [ ] Ensimmäinen napsautus ei koskaan johda häviöön
- [ ] Flood-fill-paljastus toimii oikein kaikilla reunatapauksilla (kulmat, reunat)
- [ ] Voitto- ja häviötilanteet tunnistetaan oikein ja ilmoitetaan pelaajalle
- [ ] Sekuntikello käynnistyy ensimmäisellä napsautuksella ja pysähtyy pelin päättyessä
- [ ] Lipun asettaminen/poistaminen toimii oikein eikä paljasta ruutua
- [ ] Kaikki UI-elementit ovat näkyviä ja käytettäviä ilman JavaScript-virheitä konsolissa
- [ ] Peli voidaan käynnistää uudelleen ilman sivun latausta ja tila nollautuu täysin
