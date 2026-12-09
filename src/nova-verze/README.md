# Blatec – nová verze

Prodejní landing page podle studie heronaiapp.com: web jako technický výkres, vizualizace převedené do náčrtu perem,
jediná oranžová (#FF6700) jako signál. Next.js (static export) + GSAP (ScrollTrigger, SplitText) + Lenis.

- `npm install && npm run build` → `next build` a zkopírování `out/` do `/nova-verze/` v kořeni repa
  (Vercel projekt bl1 servíruje statické soubory, nic se nebuildí na Vercelu).
- Data domů: `lib/data.ts` (stejná jako `src/build.py`). Výkresy (situace, půdorysy, axonometrie, logo): `components/Draw.tsx`.
- Pohyb a interakce: `components/Motion.tsx`. Úvodní kreslení je čisté CSS, jen na počítači a jen poprvé v relaci.
  GSAP a Lenis se načítají až po `load`. Při `prefers-reduced-motion` je stránka statická a kompletní.
- Náčrty: `public/img/*-sk-*.webp` vznikly z Klintových vizualizací ve v6 (`v6/img`) skriptem (XDoG linky + tečkování),
  ukládané jako bezztrátové WebP se 4 úrovněmi průhlednosti.
- Detaily domů, standardy, galerie a kontakt zatím odkazují do `/v6/`.
- Před spuštěním: v `app/layout.tsx` přepnout `robots` na `index: true`.

## Prodejní tok
Úvod (kroky 01–03) → katalog domů (situace + karty, filtr typ / jen volné) → detail domu v dialogu
(galerie náčrt → vizualizace, fakta, půdorys) → výběr do poptávky (počet v hlavičce, lišta dole, uloženo v localStorage)
→ poptávkový formulář s vybranými domy. Odeslání formuláře zatím není napojené (zobrazí poděkování s poznámkou „Ukázka“).

Náčrt → vizualizace: `.pm` – fotka se odkrývá měkkou maskou přes CSS proměnnou `--pm` (registrovaná přes @property),
spouští se IntersectionObserverem; bez JS a při omezeném pohybu je rovnou vidět vizualizace.
