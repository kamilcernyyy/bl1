# Blatec v5 – design

v5 přebírá **layout a vizuální jazyk šablony North** (northarch.framer.website) a plní ho obsahem, fotkami a fakty Blatce z v4. Generátor, data, mapa, formulář, galerie i pohyb (GSAP) jsou stejné jako ve v4; v5 mění úvodní stránku, hlavičku, patičku a vzhled (blok „V5 · NORTH SKIN“ na konci style.css).

## Jazyk
- Teplá bílá plocha #FAF8F5, okraje 40 px (mobil 16 px).
- Fotky a panely se zaoblením 20 px, karty uvnitř fotek 10 px.
- Světlé kamenné panely #EFEBE4 místo šedé, grafit #1F2224 pro text a hlavní tlačítko.
- Písmo Inter (zadání klienta), nadpisy řez 400, žádné verzálky ani kurzíva.
- Tlačítka s rohem 8 px: plné grafitové (hlavní akce) a obrysové (vedlejší).
- Olivová #3F5236 zůstává jen v mapě (vybraný dům) a u stavu „volný“.

## Úvodní stránka (pořadí jako North)
1. Zaoblená fotka (prolínačka 5 exteriérů) a bílá karta vlevo dole: 14 rodinných domů k prodeji, Blatec u Olomouce, věta, Domluvit prohlídku / Vybrat volný dům.
2. Výrok vlevo a karty s čísly vpravo: 14 domů, 10 volných, od 8,79 mil. Kč.
3. Dva typy domů: tři záložky (Patrový / Přízemní / Standardy), velká fotka s kartou údajů.
4. Situace s kartou domu (výběr kliknutím).
5. Jak probíhá prohlídka: text vlevo, tři kroky jako karty, na počítači se při scrollu skládají na sebe.
6. Volné domy: mřížka 2 × 2, fotka s bílým popiskem (dům, typ, pozemek, cena).
7. Lokalita: výrok a karty 15 min / 20 min / 8 km.
8. Formulář prohlídky (varianta 3 z v4), patička jako šedý zaoblený panel.
