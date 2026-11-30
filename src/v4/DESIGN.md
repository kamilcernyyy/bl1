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

## Paleta (30. 11.: barvy odečtené z vizualizací domů)
| Token | Hex | Materiál | Použití |
|---|---|---|---|
| `--omitka` | #ECE7DF | omítka fasády | základní plocha, hlavička, jemné zrno (`img/zrno.webp`) |
| `--beton-s` | #E2DBD0 | omítka ve stínu | druhá plocha, řádek tabulky |
| `--kamen` | #B9A78F | kámen, dlažba | stav rezervace, linky u čísel sekcí |
| `--modrin` | #8A5A3B | modřínový obklad | jen detail: tečka rezervace v čipech; text čísla sekce #7A4E31 |
| `--grafit` | #1F2224 | rámy oken | text, atika, pás lokality, situace, patička |
| `--akcent` | #3F5236 | trávník zahrad | jen hlavní akce „Domluvit prohlídku“, vybraný dům, stav volný |
| `--panel` | #F4F0EA | světlá omítka | karta domu, formulář, razítko |

Doplňkový text #57524B (6,3 : 1 na omítce). Na grafitu #B9B3A9. Poměr na stránce zhruba 80 % omítka a kámen, 15 % grafit, 5 % zelená.

## Prvky značky
- **Atika:** silná grafitová hrana nahoře (4–5 px, bez zaoblení) u karty domu v situaci, razítka v úvodu, údajů domu a formuláře. Odkazuje na atiku plochých střech.
- **Razítko:** fakta v úvodu jako razítko výkresu (domů v ulici, volných, cena od).
- **Ořezové značky:** jen u velkých fotek 16 : 9 a u fotky vedle formuláře.
- **Linkové ikony:** standardy na úvodu (tah 1,3 px, jedna rodina).
- **Kompas zahrady:** detail domu, zahrada na sever / na jih zeleně.
- **Grafitový pás:** sekce Lokalita na úvodu, velká čísla dojezdů.
- **Situace:** vizualizace ulice z ptačí perspektivy, pozemky obtažené, čísla v kolečkách (volný bílé se zeleným okrajem, rezervace kámen, prodaný šedé). Na mobilu se celá otočí o 90° a vejde se na šířku, čísla zůstanou vzpřímená, karta domu jede přichycená u spodního okraje a lišta s akcemi zatím uhne.
- **Formulář prohlídky (varianta 3):** vlevo fotka vybraného domu s razítkem údajů (dům, plocha, pozemek, cena), vpravo nadpis „Prohlídka domu N“, jméno, telefon, kdy a tlačítko „Domluvit prohlídku domu N“. Bez vybraného domu je vlevo fotka projektu s fakty a vpravo otevřený výběr domu. Dům se mění odkazem „Vybrat jiný“, kliknutím na Prohlídka v tabulce, kartě nebo mapě. E-mail ani zaškrtávací souhlas nejsou, souhlas je větou pod tlačítkem.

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
Klidný a přesný, jako když se kreslí výkres: krátké pohyby, jedna křivka, nic neskáče. GSAP + ScrollTrigger, načtené s&nbsp;dokumentem (defer). Obsah nikdy nečeká: skrývá se jen to, co je ještě pod okrajem obrazovky, a objeví se, jakmile k&nbsp;němu návštěvník dojede. Bez skriptu, při chybě nebo s&nbsp;`prefers-reduced-motion` je všechno hned vidět (třída `mo` na `<html>` se vůbec nenastaví, nebo ji pojistka po 3,5 s odebere).

| Kde | Co | Délka |
|---|---|---|
| první návštěva úvodu v relaci | krémová plocha s pečetí a linkou průběhu, pak se zvedne | 1,05 s + 0,9 s |
| každá stránka | závoj z omítky odejde; při přechodu na jinou stránku se zase zatáhne | 0,55 s / 0,3 s |
| úvod | BLATEC vyjede po písmenech z linky, fotka se usadí (1,16 → 1), fakta se odpočítají | 1,25 s, 2,8 s, 1,5 s |
| střídání fotek v úvodu | každá fotka se pomalu přibližuje (1 → 1,075), měkké prolnutí | 8,5 s, 1,6 s |
| hlavička | při čtení dolů ustoupí, při posunu nahoru se vrátí | 0,6 s |
| hlavičky podstránek, první fotka | text vyjede, fotku odkryje opona zespodu | 1 s, 1,3 s |
| fotky při rolování | čisté odkrytí zespodu, fotka se usadí; velké fotky jemně plují (±4 %) | 1,3–1,8 s |
| linky tabulek a seznamů | dokreslí se zleva | 1,4 s |
| řádky, karty, nadpisy | vyjedou o 26–30 px jeden po druhém | 1–1,1 s, odstup 0,06–0,08 s |
| čísla (14, 10, 8,79…) | odpočítají se, šířka se nemění | 1,3–1,5 s |
| situace domů | ulice a parcely se dokreslí, střechy se usadí, čísla naskočí | ~2 s |
| najetí myší | hlavní akce se zalije zleva tmavší zelení, obrysová tlačítka zespodu, linka pod odkazem se překreslí, fotka se přiblíží o 3,5 % a ukáže „+“ | 0,5–0,75 s |
| menu, galerie, porovnání | menu se rozevře shora a položky vyjedou, ostatní se jemně objeví | 0,3–0,75 s |

Křivky: `cubic-bezier(.16,1,.3,1)` pro vyjetí, `cubic-bezier(.76,0,.24,1)` pro opony a linky. Nikdy nic nepřetéká ani neposouvá obsah (CLS 0).

## Cesta k prohlídce
Jedna akce, jeden název, jeden styl: hlavička, úvod, každý neprodaný řádek nabídky, detail, patička, mobilní spodní lišta. U domu nese číslo domu, které se předvyplní. V řádku tabulky zní krátce „Prohlídka“.

## Doplnění po kontrole

- **Hlavní akce:** plný akcent má jen „Domluvit prohlídku“ (hlavička, úvod, detail, patička, formulář, mobilní lišta) a tlačítko v kartě vybraného domu. „Prohlídka“ v řádku tabulky a v mobilní kartě je obrysová, 1 px grafit, při najetí a stisku vyplněná akcentem.
- **Stavy:** tečka 8 px a text. Volný akcent, rezervace dřevo, prodaný tmavší beton. Tečka je jediný kulatý prvek rozhraní.
- **Situace:** výkres shora podle leteckého snímku (`src/v4/situace.py`). Jen linie a plochy. Volný omítka s grafitovým obrysem, rezervace dřevo, prodaný šrafa z tmavšího betonu, vybraný akcent.
- **Úvod na počítači:** fotka je hlavní plocha, nápis BLATEC a „u Olomouce“ v omítce leží přes její spodní část na grafitovém závoji. Kontrast se měří proti nejsvětlejšímu místu pod písmem na všech fotkách střídání.
- **Půdorys:** linie 1,5 px grafit, podklad omítka, bez bílé plochy, vždy s popiskem, dokud je ilustrační.
- **Úvodní stránka:** každá fotka nejvýš jednou.

## Úpravy 30. 11. odpoledne
- **Úvod:** fotka jde až k hornímu okraji, hlavička leží na fotce (světlé písmo, jemný přechod nahoře) a po prvním posunu stránky dostane omítkovou plochu. Na mobilu leží nápis BLATEC na fotce stejně jako na počítači.
- **Pauza střídání fotek:** tlačítko není vidět; objeví se jen při ovládání klávesnicí (kvůli přístupnosti, WCAG 2.2.2). Při omezeném pohybu se fotky nestřídají vůbec.
- **Situace:** v HTML je vložená malá rozmazaná kopie vizualizace (necelý 1 kB), takže mapa je vidět okamžitě; ostrá fotka se přes ni prolne, jakmile se načte. Nákres na prázdné ploše se nikdy neukáže. Čísla na mobilu otáčí skript atributem SVG (spolehlivé i v Safari).
- **Detail domu:** tlačítko „Prohlédnout interiérové vizualizace“ (u místností v půdorysu a u sekce Interiér) otevře prohlížeč se všemi 20 interiérovými vizualizacemi.

## Patička (30. 11., podle v2)
Grafitová. Nahoře vycentrovaná mapa webu ve větším písmu s kamennými tečkami, pod ní tři sloupce mezi tenkými linkami (Prodej, Developer, Místo), řádek s copyrightem a podpisem a na konci velké slovo BLATEC oříznuté spodní hranou stránky. Při dojetí na konec stránky se slovo zvedne (GSAP, scrub). Čísla sekcí byla na přání zrušena.

## Úvod a situace (30. 11. odpoledne)
- **Věta nad BLATEC:** „14 rodinných domů k prodeji“, velikost 0,275 em slova (u ≤ 370 px 0,265 em), takže je přesně tak široká jako BLATEC a nikdy se nezalomí. Ověřeno na šířkách 320–1920 px.
- **Situace – reflektor:** všechno kromě volných a rezervovaných pozemků je ztmavené (maska SVG). Volné pozemky mají bílý obrys, rezervace kamennou plochu s čárkovaným okrajem, prodané domy splývají s tmou. Vybraný dům je zelený s bílou hranou 5 px. Cenovky v mapě nejsou.
- **Detail domu (30. 11., varianta 2 „Galerie nahoře“):** stránka začíná galerií domu – velká fotka (na počítači max. 56 % výšky okna, na mobilu 4 : 3 přes celou šířku), šipky, počítadlo, řada náhledů; na mobilu se listuje prstem. Klik na fotku otevře prohlížeč na stejné fotce. Pod galerií drobečková navigace, název, stav a cena vpravo, řádek údajů (dispozice, plocha, pozemek, zahrada, parkování), tlačítko prohlídky a nástroje. Fotka se neanimuje (kvůli LCP).
