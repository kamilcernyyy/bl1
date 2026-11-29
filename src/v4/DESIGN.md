# Blatec v4 – designový systém

Web má působit jako dobře vysázený stavební výkres: klid, přesnost, jasná fakta. Výrazný je jediný prvek, nápis BLATEC v úvodu. Všechno ostatní je tiché.

## Vzory z referencí
| Reference | Co přebíráme | Kde |
|---|---|---|
| Jurská | dům se po najetí zvýrazní a ukáže údaje, pod ním tabulka dostupnosti | Nabídka, zkráceně na úvodu |
| Jurská, mobil | řádek tabulky se na mobilu změní v čitelné dvojice údaj–hodnota | Nabídka na mobilu |
| Apple | jedna myšlenka na sekci, pevná lišta s jednou barevnou akcí | všechny stránky |
| Elyse | akce prohlídky stále v hlavičce; na konci fotka a vedle ní formulář | hlavička, stránka Kontakt, konec stránek |
| FIND | nápis ve vztahu k budově: střecha zasahuje do písma | úvod, varianta B |
| Mejuma | název přes celou mřížku; kroky jako řádky název – vysvětlení | úvod, postup koupě, harmonogram |

Nepřebíráme: patky a kurzívu (Jurská, Elyse, TREF, Mejuma), tmavé celé stránky (Jurská, Elyse, TREF), mraky a text dokreslovaný rolováním (FIND), karusely (Jurská, Apple), zaoblené karty (Apple). Z TREF nebereme nic navíc.

## Paleta
| Token | Hex | Materiál | Použití |
|---|---|---|---|
| `--omitka` | #EEEDEA | hladká omítka | základní plocha, hlavička |
| `--beton-s` | #D6D7D4 | světlý beton | druhá plocha, linky |
| `--beton-t` | #85898A | tmavší beton | prodané domy, hranice polí |
| `--drevo` | #A99D8E | šedé dřevo lamel | jen plocha: lamely, rezervace, zvýraznění řádku |
| `--grafit` | #24292B | rámy oken | text, nápis, volné domy |
| `--akcent` | #285C50 | zeleň zahrad | jen hlavní akce „Domluvit prohlídku“ a právě vybraný dům |

Doplňkový text: grafit 78 % na omítce (#51565A). Hlavní tlačítko má na celém webu jednu barvu a leží vždy na omítce nebo světlém betonu, nikdy na fotce nebo grafitu. Vedlejší akce jsou textové odkazy s podtržením.

## Typografie
Inter (proměnný, optická velikost 14–32, self-hosted, latin + latin-ext). Dvě váhy: 400 a 600. Bez kurzívy, bez verzálek kromě nápisu BLATEC a pečeti loga.

| Role | 1440 | 390 | Řádek | Prostrkání |
|---|---|---|---|---|
| display (jen BLATEC v úvodu) | 17,5 vw, nejvýš 29 % výšky okna | 92–103 | 0,8 | −0,045 em |
| h1 | 56 | 36 | 1,08 | −0,03 em |
| h2 | 40 | 30 | 1,12 | −0,025 em |
| h3 | 24 | 21 | 1,25 | −0,015 em |
| body | 18 | 17 | 1,55 | 0 |
| popisek | 15 | 15 | 1,4 | 0 |

Čísla v tabulkách `tabular-nums`.

## Mřížka
12 sloupců, mezera 24 px, okraj 64 px, šířka nejvýš 1472 px. Mobil: 4 sloupce, mezera 16, okraj 20. Svislý rytmus sekcí 144 / 80 px, uvnitř násobky 8. Rohy ostré, u ovládacích prvků 2 px.

## Fotky
Jen pravoúhlé: 16:9, 3:2, 4:3, 4:5. Bez oblouků, stínů a barevných filtrů. Popisek pod fotkou, nikdy v rohu. Pohled shora jen jako situace.

## Pohyb
GSAP + ScrollTrigger. Nejvýš 400 ms, jen fotky (měřítko 1,04 → 1) a odezva na akci. Text se nehýbe a nikdy není skrytý. Nativní rolování, bez zámků a čekání. `prefers-reduced-motion` pohyb vypíná.

## Cesta k prohlídce
Jedna akce, jeden název, jeden styl: hlavička, úvod, každý neprodaný řádek nabídky, detail, patička, mobilní spodní lišta. U domu nese číslo domu, které se předvyplní. V řádku tabulky zní krátce „Prohlídka“.

## Doplnění po kontrole

- **Hlavní akce:** plný akcent má jen „Domluvit prohlídku“ (hlavička, úvod, detail, patička, formulář, mobilní lišta) a tlačítko v kartě vybraného domu. „Prohlídka“ v řádku tabulky a v mobilní kartě je obrysová, 1 px grafit, při najetí a stisku vyplněná akcentem.
- **Stavy:** tečka 8 px a text. Volný akcent, rezervace dřevo, prodaný tmavší beton. Tečka je jediný kulatý prvek rozhraní.
- **Situace:** výkres shora podle leteckého snímku (`src/v4/situace.py`). Jen linie a plochy. Volný omítka s grafitovým obrysem, rezervace dřevo, prodaný šrafa z tmavšího betonu, vybraný akcent.
- **Úvod na počítači:** fotka je hlavní plocha, nápis BLATEC a „u Olomouce“ v omítce leží přes její spodní část na grafitovém závoji. Kontrast se měří proti nejsvětlejšímu místu pod písmem na všech fotkách střídání.
- **Půdorys:** linie 1,5 px grafit, podklad omítka, bez bílé plochy, vždy s popiskem, dokud je ilustrační.
- **Úvodní stránka:** každá fotka nejvýš jednou.
