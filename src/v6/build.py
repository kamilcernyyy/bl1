#!/usr/bin/env python3
"""Blatec v4. Data, texts, photos and SEO come from the v2 generator (data blocks only); templates and CSS are new.
Run: python3 src/v4/build.py (Pillow needed for image sizes)."""
import os, re, sys, json, html, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.dirname(HERE); ROOT = os.path.dirname(SRC)
OUT = os.path.join(ROOT, "v6"); V2 = os.path.join(ROOT, "v2"); BASE = "https://bl1.vercel.app/v6/"   # change to the final domain at launch
read = lambda *p: open(os.path.join(*p), encoding="utf-8").read()
# ---------- shared data (src/build.py) and v2 data blocks (src/v2/build.py), executed by name, never copied by hand
M = read(SRC, "build.py"); av = sys.argv; sys.argv = [av[0], "repo"]; D = {"__file__": os.path.join(SRC, "build.py")}
exec(M[:M.index("G_MARK =")], D); exec(M[M.index("_ONE = re.compile"):M.index("NAV = [")], D); sys.argv = av
TYPES, HOUSES, GEO, PLANS, GOOGLE, TRAVEL, STD_CATS, STATUS, FAQ = (D[k] for k in ("TYPES", "HOUSES", "GEO", "PLANS", "GOOGLE", "TRAVEL", "STD_CATS", "STATUS", "FAQ"))
cz_typo, esc = D["cz_typo"], html.escape
TYPES["patrovy"]["gal"] = ["hero", "entry", "carport", "street", "zahrada"]; TYPES["prizemni"]["gal"] = ["bungalow", "terasa", "bazen", "garden"]
V = read(SRC, "v2", "build.py"); N = {"TYPES": TYPES, "HOUSES": HOUSES, "GOOGLE": GOOGLE, "re": re, "os": os}
def block(a, b):
    i = V.index(a); exec(V[i:V.index(b, i)], N)
block("TEL, TEL_TXT", "FREE ="); block("FREE =", "cnt ="); block("cnt =", "# ---- assets"); block("CAPTION =", "def alt_of"); block("WD_TOPICS", "\n\ndef watchdog"); block("REASONS =", "\n\ndef type_slides"); block("KIT =", "std_items"); block("milestones =", "ms_cards"); block("spec_rows", "\n\ndef type_col")
block("amen =", "modes ="); block("steps_ch", "std = "); block("gtabs", "gal = phead"); block("buy =", "faq ="); block("GARDEN_TXT =", "for h in HOUSES"); block("REEL =", "\n\ndef hero_reel")
TEL, TEL_TXT, MAIL, FREE, area, price, MINP_TXT, cnt, CAPTION, WD_TOPICS, REASONS, TYPE_TXT, KIT, milestones, spec_rows, amen, pending, steps_ch, gtabs, GITEMS, buy, GARDEN_TXT, REEL = (N[k] for k in
    "TEL TEL_TXT MAIL FREE area price MINP_TXT cnt CAPTION WD_TOPICS REASONS TYPE_TXT KIT milestones spec_rows amen pending steps_ch gtabs GITEMS buy GARDEN_TXT REEL".split())
pv2 = read(V2, "index.html"); EMB = re.search(r'<svg class="emblem".*?</svg>', pv2, re.S).group(0)
meta = lambda f: (re.search(r"<title>(.*?)</title>", (t := read(V2, f))).group(1), re.search(r'name="description" content="(.*?)"', t).group(1), [x.replace("bl1.vercel.app/v2/", "bl1.vercel.app/v4/") for x in re.findall(r'<script type="application/ld\+json">(.*?)</script>', t, re.S)])
LMAP = re.search(r"LMAP = '''(.*?)'''", V, re.S).group(1)
for a, b in (("#ece3d6", "#E2E3E0"), ("#e3d6c6", "#D0D2CE"), ("#d4b37c", "#A99D8E"), ("#e8d6cc", "#BFC6C8"), ("#f4eee5", "#FFFFFF"), ("#8a7a72", "#51565A"), ("#6b1d31", "#51565A"), ("#2b1a1f", "#24292B"), ("#6f5f58", "#51565A"), ("#3b0f1e", "#24292B"), ('letter-spacing="1.2" fill="#A99D8E"', 'fill="#FFFFFF"'), ("14 NOVÝCH DOMŮ", "14 nových domů")): LMAP = LMAP.replace(a, b)
LMAP = re.sub(r"<animate .*?/>", "", re.sub(r' font-family="[^"]*"', "", LMAP)).replace('font-size="11"', 'font-size="13"').replace('font-size="10.5"', 'font-size="13"').replace('font-size="12"', 'font-size="13"')
LMAP = LMAP.replace('x="370" y="200"', 'x="262" y="462"').replace("rotate(80 370 200)", "rotate(-58 262 462)")
# ---------- assets
for d in ("img", "js", "fonts"): os.makedirs(os.path.join(OUT, d), exist_ok=True)
for f in os.listdir(os.path.join(V2, "img")):
    if not f.startswith("cloud") and "-thumb" not in f: shutil.copy2(os.path.join(V2, "img", f), os.path.join(OUT, "img", f))
for f in ("gsap.min.js", "ScrollTrigger.min.js"): shutil.copy2(os.path.join(V2, "js", f), os.path.join(OUT, "js", f))
for f in ("inter-cz-latin.woff2", "inter-cz-latin-ext.woff2", "archivo-x-latin-600.woff2", "archivo-x-latin-ext-600.woff2"): shutil.copy2(os.path.join(HERE, "fonts", f), os.path.join(OUT, "fonts", f))
for f in ("zrno.webp",): shutil.copy2(os.path.join(HERE, f), os.path.join(OUT, "img", f))   # textures: plaster grain, concrete
CSS = re.sub(r"\s*\n\s*", "", re.sub(r"/\*.*?\*/", "", read(HERE, "style.css"), flags=re.S))
alt = lambda n: f"HP DOMY Blatec – {CAPTION[n]}"
WS = {}
for f in os.listdir(os.path.join(OUT, "img")):
    if (m := re.fullmatch(r"(.+)-(\d+)\.webp", f)): WS.setdefault(m[1], []).append(int(m[2]))
def dims(n, c={}):
    from PIL import Image
    if n not in c:
        with Image.open(os.path.join(OUT, "img", f"{n}-{max(WS[n])}.webp")) as i: c[n] = i.size
    return c[n]
def img(n, sizes="100vw", eager=False, lazyset=False):
    ws = sorted(WS[n]); ss = ", ".join(f"img/{n}-{w}.webp {w}w" for w in ws); w, h = dims(n); mid = next((x for x in ws if x >= 1200), ws[-1])
    src = f'data-src="img/{n}-{mid}.webp" data-srcset="{ss}" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="' if lazyset else f'src="img/{n}-{mid}.webp" srcset="{ss}"'
    return f'<img {src} sizes="{sizes}" width="{w}" height="{h}" alt="{esc(alt(n))}" ' + ('fetchpriority="high"' if eager else '' if lazyset else 'loading="lazy"') + ' decoding="async">'
def ph(n, r, sizes="(min-width:1000px) 50vw, 100vw", cap=False, cls="", eager=False):
    return f'<figure class="ph r{r} {cls}{" ph--in" if eager else ""}"><button type="button" class="ph__b" data-zoom data-src="img/{n}-{max(WS[n])}.webp" data-cap="{esc(CAPTION[n])}" aria-label="Zvětšit: {esc(CAPTION[n])}">{img(n, sizes, eager)}</button>' + (f"<figcaption>{CAPTION[n]}</figcaption>" if cap else "") + "</figure>"
I = {"x": '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m2 2 12 12M14 2 2 14" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
     "heart": '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.6 2.6 8.3a3.3 3.3 0 0 1 4.7-4.7l.7.7.7-.7a3.3 3.3 0 0 1 4.7 4.7z" fill="var(--hf,none)" stroke="currentColor" stroke-width="1.4"/></svg>',
     "cmp": '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 3h4v10h-4zM9.500 3h4v10h-4z" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
     "doc": '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.500 1.800h6l3 3v9.400h-9zM9.500 1.800v3h3M5.500 8h5M5.500 10.800h5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
     "l": '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 2 4 8l6 6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>', "r": '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 2 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
     "grid": '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.700 2.700h5.600v4.600H1.700zM8.700 2.700h5.600v4.600H8.700zM1.700 8.700h5.600v4.600H1.700zM8.700 8.700h5.600v4.600H8.700z" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>'}
# ---------- shared parts
NAV = [("index.html", "Úvod"), ("o-projektu.html", "O projektu"), ("lokalita.html", "Lokalita"), ("nabidka.html", "Nabídka domů"), ("standardy.html", "Standardy"), ("galerie.html", "Galerie"), ("kontakt.html", "Kontakt")]
ACT = "Domluvit prohlídku"
def cta(h=None, text=ACT, cls=""): return f'<a class="cta {cls}" href="#prohlidka"' + (f' data-house="{h}"' if h else "") + (f' aria-label="Domluvit prohlídku domu {h}"' if h and text == "Prohlídka" else "") + f'>{text}</a>'
def seal(k, cls=""): return f'<span class="seal {cls}" aria-hidden="true"><svg class="seal__ring" viewBox="0 0 120 120"><defs><path id="seal-{k}" d="M60 60m-47 0a47 47 0 1 1 94 0a47 47 0 1 1-94 0"/></defs><text><textPath href="#seal-{k}" textLength="292" lengthAdjust="spacing">Blatec · Haná · HP DOMY · 14 domů ·</textPath></text></svg>{EMB}</span>'
st = lambda h: f'<span class="st st--{h["status"]}">{STATUS[h["status"]]}</span>'
sys.path.insert(0, HERE); import situace
def _lq():
    import io, base64
    from PIL import Image
    with Image.open(os.path.join(OUT, "img", "aerial-800.webp")) as im:
        o = io.BytesIO(); im.convert("RGB").resize((64, 36), Image.LANCZOS).save(o, "WEBP", quality=60)
    return "data:image/webp;base64," + base64.b64encode(o.getvalue()).decode()
situace.LQ = _lq()
plan = lambda hl=None: situace.plan(HOUSES, STATUS, price, hl)
def situ(pics=None):
    h = FREE[0]; pics = pics or {k: v["img"] for k, v in TYPES.items()}; pic = pics[h["type"]]; leg = "".join(f'<span class="st st--{k}">{v}</span>' for k, v in STATUS.items())
    return f'<div class="sit"><div class="sit__m"><div class="sit__f pl">{plan()}</div><p class="leg">{leg}<span class="s">Situace je ilustrační.</span></p></div><div class="card" data-card data-patrovy="{pics["patrovy"]}" data-prizemni="{pics["prizemni"]}">{img(pic, "(min-width:1180px) 392px, 100vw").replace("<img ", "<img data-k=" + chr(34) + pic + chr(34) + " ")}<div class="card__b"><p class="card__h"><b data-n>Dům {h["id"]}</b><span class="st st--volny" data-st>{STATUS["volny"]}</span></p><p class="card__c" data-c>{price(h)}</p><dl><div><dt class="s">Typ</dt><dd data-t>{h["label"]} {h["disp"]}</dd></div><div><dt class="s">Užitná plocha</dt><dd data-a>{area(h["area"])}</dd></div><div><dt class="s">Pozemek</dt><dd data-p>{area(h["plot"])}</dd></div></dl>{cta(h["id"], f"Domluvit prohlídku domu {h["id"]}")}<a class="lnk" href="dum-{h["id"]}.html">Detail domu</a></div></div></div>'
def table(hs, tools=False):
    C = ["Dům", "Typ", "Dispozice", "Užitná plocha", "Pozemek", "Stav", "Cena", "Detail"]; r = ""
    for h in hs:
        i = h["id"]; t = f'<button type="button" class="ib" data-cmp="{i}" aria-pressed="false" aria-label="Porovnat dům {i}">{I["cmp"]}</button><button type="button" class="ib" data-fav="{i}" aria-pressed="false" aria-label="Uložit dům {i}">{I["heart"]}</button>' if tools else ""
        r += f'<tr data-id="{i}" class="r--{h["status"]}"><th scope="row"><b>Dům {i}</b></th><td data-l="Typ">{h["label"]}</td><td data-l="Dispozice">{h["disp"]}</td><td data-l="Užitná plocha">{area(h["area"])}</td><td data-l="Pozemek">{area(h["plot"])}<span class="s zd">Zahrada na {h["garden"]}</span></td><td class="c-st" data-l="Stav">{st(h)}</td><td data-l="Cena"><b>{price(h)}</b></td><td class="c-de" data-l="Detail"><span class="dcell"><a class="lnk" href="dum-{i}.html">Detail<span class="sr"> domu {i}</span></a>{t}</span></td><td class="c-pr">{"" if h["status"] == "prodany" else cta(i, "Prohlídka", "row-cta").replace('class="cta row-cta"', 'class="row-cta"')}</td></tr>'
    return '<div class="tw"><table class="tb"><thead><tr>' + "".join(f'<th scope="col">{c}</th>' for c in C) + f'<th scope="col"><span class="sr">Prohlídka</span></th></tr></thead><tbody>{r}</tbody></table></div>'
def visit(house=None, page="", pic="carport"):
    """Visit form tied to one house: its picture and title block on the left, name, phone and time on the right.
    Without a house the left side shows the project and the house picker is open. Sold houses are not offered."""
    tag = "h1" if page == "kontakt" else "h2"
    by = {h["id"]: h for h in HOUSES}
    H = by.get(house) if house else None
    def tb(h):
        if not h: return [("Projekt", f"Blatec · {len(HOUSES)} domů"), ("Volných", str(len(FREE))), ("Cena od", f"{MINP_TXT}&nbsp;mil.&nbsp;Kč")]
        return [("Dům", f'{h["id"]} · {h["label"].lower()} {h["disp"]}'), ("Plocha", area(h["area"])), ("Pozemek", area(h["plot"])), ("Cena", price(h))]
    nb = lambda t: [(k, v.replace("&nbsp;", "\u00a0")) for k, v in t]
    pic_ = lambda n: {"s": f"img/{n}-{next((x for x in sorted(WS[n]) if x >= 1200), max(WS[n]))}.webp", "ss": ", ".join(f"img/{n}-{w}.webp {w}w" for w in sorted(WS[n])), "a": alt(n)}
    data = {h["id"]: {**pic_(h["img"]), "t": nb(tb(h))} for h in HOUSES if h["status"] != "prodany"}
    data[0] = {**pic_(pic), "t": nb(tb(None))}
    rows = lambda h: "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in tb(h))
    rad = lambda name, items, sel: "".join(f'<label><input type="radio" name="{name}" value="{v}"{" checked" if v == sel else ""}><span{c}>{t}</span></label>' for v, t, c in items)
    hs = [("", "Zatím nevím", ' class="any"')] + [(str(h["id"]), f'<i class="sr">Dům </i>{h["id"]}' + (f'<i class="sr">, {STATUS[h["status"]]}</i>' if h["status"] != "volny" else ""), f' class="h--{h["status"]}"') for h in HOUSES if h["status"] != "prodany"]
    crumb = crumbs([("Kontakt", None)]) if page == "kontakt" else ""
    n = H["id"] if H else ""
    title = f"Prohlídka domu&nbsp;{n}" if H else ("Kontakt a&nbsp;prohlídka" if page == "kontakt" else "Domluvte si prohlídku")
    return f'''<section class="vis{" vis--k" if page == "kontakt" else ""}" id="prohlidka" aria-labelledby="vis-t" data-vis="{esc(json.dumps(data, ensure_ascii=False, separators=(",", ":")))}" data-t0="{"Kontakt a prohlídka" if page == "kontakt" else "Domluvte si prohlídku"}">
<div class="vis__p">{img(H["img"] if H else pic, "(min-width:1001px) 58vw, 100vw")}<dl class="vtb" aria-live="polite">{rows(H)}</dl></div>
<div class="vis__f">{crumb}<{tag} id="vis-t">{title}</{tag}><p class="vis__chg"{"" if H else " hidden"}>Chcete vidět jiný dům? <button type="button" class="lnk" data-chg>Vybrat jiný</button></p>
<form class="fm" id="visit" novalidate data-page="{page}"><div class="fr" role="radiogroup" aria-labelledby="l-house"{" hidden" if H else ""}><span class="fr__l" id="l-house">Dům</span><div class="fr__c"><div class="pick">{rad("house", hs, str(house) if H else "")}</div><p class="s fr__n">Tečka: dům v&nbsp;rezervaci</p></div></div>
<label class="fr f"><span class="fr__l">Jméno</span><input name="name" autocomplete="name" placeholder="Jméno a příjmení" required></label><label class="fr f"><span class="fr__l">Telefon</span><input name="tel" type="tel" autocomplete="tel" placeholder="+420" required></label>
<div class="fr" role="radiogroup" aria-labelledby="l-part"><span class="fr__l" id="l-part">Kdy</span><div class="fr__c"><div class="pick">{rad("part", [(v, v, "") for v in ("kdykoli", "dopoledne", "odpoledne", "podvečer")], "kdykoli")}</div></div></div>
<button class="cta" type="submit" data-ct>{f"Domluvit prohlídku domu {n}" if H else ACT}</button><p class="s fm__n">E-mail nepotřebujeme, prodejce vám zavolá. Odesláním souhlasíte, aby vás kvůli prohlídce kontaktoval; údaje použijeme jen k&nbsp;domluvě prohlídky.</p></form>
<div class="done" id="done" hidden><h2 tabindex="-1">Děkujeme</h2><p>Prodejce se vám brzy ozve. Spěcháte? Volejte <a href="tel:{TEL}">{TEL_TXT}</a>.</p><dl class="kv"><div><dt>Dům</dt><dd data-d-house></dd></div><div><dt>Kdy</dt><dd data-d-part></dd></div><div><dt>Kontakt</dt><dd data-d-name></dd></div></dl><p class="s">Ukázka: formulář zatím nikam neodesílá</p></div>
<p class="vis__tel">Raději zavoláte? <a href="tel:{TEL}">{TEL_TXT}</a><span class="s">Pavel Čundrla, Impuls Reality</span></p></div></section>'''
def crumbs(items): return '<nav class="crumbs" aria-label="Drobečková navigace"><a href="index.html">Blatec</a>' + "".join(f'<span aria-hidden="true">/</span>' + (f'<a href="{u}">{t}</a>' if u else f"<span>{t}</span>") for t, u in items) + "</nav>"
def watch(preset, head, text, house=None):
    c = "".join(f'<button type="button" data-wt="{k}" aria-pressed="{str(k in preset).lower()}">{n if not (house and k == "dum") else f"Uvolnění domu {house}"}</button>' for k, n in WD_TOPICS)
    return f'<section class="sec sec--b w" id="hlidaci-pes" aria-labelledby="wd-t"><div class="split"><div class="split__t"><h2 id="wd-t">{head}</h2><p class="p">{text}</p></div><form class="wd" novalidate data-wd><div data-wb style="display:contents"><div class="chips" role="group" aria-label="Co chcete hlídat">{c}</div><div class="go"><label class="f"><span>E-mail</span><input name="email" type="email" autocomplete="email" placeholder="vas@email.cz" required></label><button class="btn2" type="submit">Hlídat</button></div><label class="agree"><input type="checkbox" name="ok" required><span>Souhlasím se zasíláním upozornění k&nbsp;projektu Blatec. Odhlásit se můžete jedním klikem v&nbsp;každém e-mailu.</span></label></div><div data-wdone hidden role="status"><h3>Hlídáme</h3><p data-wm></p><p class="s">Ukázka: formulář zatím nikam neodesílá</p></div></form></div></section>'
DATA = "window.BLATEC=" + json.dumps({"houses": HOUSES, "travel": TRAVEL, "status": STATUS, "alt": {k: alt(k) for k in ("entry", "bungalow", "carport")}}, ensure_ascii=False, separators=(",", ":")) + ";"
open(os.path.join(OUT, "js", "app.js"), "w", encoding="utf-8", newline="\n").write(DATA + "\n" + read(HERE, "app.js"))
INTRO = 'try{if(!sessionStorage.getItem("bl4i")){c.add("intro");sessionStorage.setItem("bl4i","1")}}catch(e){}'
def page(name, body, house=None, preload=None, extra="", bar=None, intro=False):
    t, d, ld = meta(name); cur = "nabidka.html" if name.startswith("dum-") else name
    nav = lambda c="": "".join(f'<a{c} href="{u}"{" aria-current=" + chr(34) + "page" + chr(34) if u == cur else ""}>{l}</a>' for u, l in NAV)
    top = "".join(f'<a class="opt" href="{u}"{" aria-current=" + chr(34) + "page" + chr(34) if u == cur else ""}>{l}</a>' for u, l in NAV[1:])
    pre = f'<link rel="preload" as="image" href="img/{preload[0]}-1200.webp" imagesrcset="{", ".join(f"img/{preload[0]}-{w}.webp {w}w" for w in sorted(WS[preload[0]]))}" imagesizes="{preload[1]}" fetchpriority="high">' if preload else ""
    c = cta(house)
    o = f'''<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>{t}</title><meta name="description" content="{d}"><meta name="robots" content="noindex, follow"><meta name="theme-color" content="#FAF8F5">
<link rel="canonical" href="{BASE}{"" if name == "index.html" else name}"><meta property="og:title" content="{t}"><meta property="og:description" content="{d}"><meta property="og:type" content="website"><meta property="og:locale" content="cs_CZ"><meta property="og:url" content="{BASE}{"" if name == "index.html" else name}"><meta property="og:image" content="{BASE}img/og-1200x630.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%231F2224'/%3E%3Cpath d='M32 54V20M32 20c-4-4-4-11 0-15 4 4 4 11 0 15zM32 30c-8 0-12-5-12-11 8 0 12 5 12 11zM32 30c8 0 12-5 12-11-8 0-12 5-12 11zM32 42c-8 0-12-5-12-11 8 0 12 5 12 11zM32 42c8 0 12-5 12-11-8 0-12 5-12 11z' fill='none' stroke='%23fff' stroke-width='2.4'/%3E%3C/svg%3E">
<link rel="preload" as="font" type="font/woff2" href="fonts/inter-cz-latin.woff2" crossorigin><link rel="preload" as="font" type="font/woff2" href="fonts/inter-cz-latin-ext.woff2" crossorigin>{pre}<style>{CSS}</style><script>(function(d){{var c=d.documentElement.classList;c.add("js");if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;c.add("mo");{INTRO if intro else ""}setTimeout(function(){{window.__bl4||c.remove("mo","intro")}},3500)}})(document)</script>{"".join(f'<script type="application/ld+json">{x}</script>' for x in ld)}</head><body><a class="skip" href="#main">Přeskočit na obsah</a>{f'<div class="intro-p" aria-hidden="true">{seal("i")}<span class="intro-p__l"><i></i></span></div>' if intro else ""}<div class="veil" aria-hidden="true"></div>
<header class="top w{" top--o" if intro else ""}"><a href="index.html" aria-label="Blatec · Haná · HP DOMY · 14 domů, úvod">{seal("h")}</a><nav class="nav" aria-label="Hlavní">{top}<a class="tel nw" href="tel:{TEL}">{TEL_TXT}</a>{cta(house, ACT, "cta--s")}<button class="burger" type="button" data-menu aria-label="Otevřít menu"><i></i></button></nav></header>
<main id="main">{body}</main>
<footer class="nf w"><div class="nf__p"><div class="nf__l"><a href="index.html" aria-label="Blatec · Haná · HP DOMY · 14 domů, úvod">{seal("f")}</a><p class="nf__n">Blatec u&nbsp;Olomouce · HP DOMY 2026</p><address><span>Pavel Čundrla, Impuls Reality</span><a href="tel:{TEL}">{TEL_TXT}</a><a href="mailto:{MAIL}">{MAIL}</a><span>HP DOMY s.r.o., I. P. Pavlova 692/143, 783 01 Olomouc</span></address></div><div class="nf__r"><nav aria-label="Stránky webu">{nav()}</nav><p class="s">Vizualizace jsou ilustrační · S&nbsp;láskou vytvořil Grafysta</p></div></div></footer>
<div class="mbar">{bar or c}<a class="tel" href="tel:{TEL}" aria-label="Zavolat prodejci {TEL_TXT}">Zavolat</a></div>
<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu"><div class="menu__t w">{seal("m")}<button class="x" type="button" data-close data-first aria-label="Zavřít menu">{I["x"]}</button></div><nav class="menu__l w" aria-label="Menu">{nav()}</nav><div class="menu__b w">{c}<a class="tel" href="tel:{TEL}">{TEL_TXT}</a></div></div>
<div class="lbx" id="lbx" role="dialog" aria-modal="true" aria-label="Zvětšená fotografie"><div class="lbx__t"><span></span><button class="x" type="button" data-close data-first aria-label="Zavřít">{I["x"]}</button></div><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="><div class="lbx__b"><span data-lc></span><span data-ln></span><div><button class="x" type="button" data-lp aria-label="Předchozí fotka">{I["l"]}</button><button class="x" type="button" data-lx aria-label="Další fotka">{I["r"]}</button></div></div></div>
{extra}<div class="toast" id="toast" role="status" aria-live="polite"></div><script src="js/gsap.min.js" defer></script><script src="js/ScrollTrigger.min.js" defer></script><script src="js/app.js" defer></script></body></html>'''
    open(os.path.join(OUT, name), "w", encoding="utf-8", newline="\n").write(cz_typo(o))
def head(crumb, h1, lead="", ex="", right=""): return f'<section class="ph1 g12 w">{crumbs([(crumb, None)])}<h1>{h1}</h1>{f"<p class=lead>{lead}</p>" if lead else ""}{right}{f"<div class=ex>{ex}</div>" if ex else ""}</section>'
def steps(items, state=False): return '<ol class="li li--n">' + "".join(f'<li><span>{k}</span><h3>{x[0]}</h3><p class="p">{x[1]}</p>' + (f'<span class="s">{x[2]}</span>' if state else "") + "</li>" for k, x in enumerate(items, 1)) + "</ol>"
def tlist(full=False): return "".join(f'<li data-t-row="{k}"><b>{t["place"]}</b><span class="s">{t["note"]} · {t["km"]}&nbsp;km</span><span><b data-min>{t["auto"]}</b> min</span></li>' for k, t in enumerate(TRAVEL))
# ---------- home
def typ(t, extra=False):
    T = TYPES[t]; hs = [h for h in HOUSES if h["type"] == t]; fr = [h for h in hs if h["status"] == "volny"]; w = "Patrové" if t == "patrovy" else "Přízemní"
    return f'<article>{ph(T["img"], "32")}<h3>{T["label"]} dům</h3><p class="p">{TYPE_TXT[t]}</p><dl class="kv"><div><dt>Dispozice</dt><dd>{T["disp"]}</dd></div><div><dt>Užitná plocha</dt><dd>{area(T["area"])}</dd></div>' + (f'<div><dt>Podlaží</dt><dd>{len(PLANS[t])}</dd></div>' if extra else "") + f'<div><dt>Volné</dt><dd>{len(fr)} z&nbsp;{len(hs)}</dd></div></dl><div class="links"><a class="lnk" href="nabidka.html#{"patrove" if t == "patrovy" else "prizemni"}">{w} domy v&nbsp;nabídce</a><a class="lnk" href="dum-{fr[0]["id"]}.html#pudorys">Půdorys</a></div></article>'
reel = img(REEL[0], "100vw", eager=True) + "".join(img(n, "100vw", lazyset=True) for n in REEL[1:])
def fact2(T_):
    T = TYPES[T_]; hs = [h for h in HOUSES if h["type"] == T_]; fr = [h for h in hs if h["status"] == "volny"]
    pic = {"patrovy": "street", "prizemni": "terasa"}[T_]
    return f'<article>{ph(pic, "32", "(min-width:1000px) 45vw, 100vw", cap=True)}<h3>{T["label"]} dům</h3><p class="p">{TYPE_TXT[T_]}</p><dl class="kv"><div><dt>Dispozice</dt><dd>{T["disp"]}</dd></div><div><dt>Užitná plocha</dt><dd>{area(T["area"])}</dd></div><div><dt>Volné</dt><dd>{len(fr)} z&nbsp;{len(hs)}</dd></div></dl><div class="links"><a class="lnk" href="nabidka.html#{"patrove" if T_ == "patrovy" else "prizemni"}">{"Patrové" if T_ == "patrovy" else "Přízemní"} domy v&nbsp;nabídce</a><a class="lnk" href="dum-{fr[0]["id"]}.html#pudorys">Půdorys</a></div></article>'
HERO = os.environ.get("V4_HERO", "b")
def ntab(k, t, on):
    return f'<button type="button" role="tab" id="tb-{k}" aria-controls="tp-{k}" aria-selected="{str(on).lower()}"{"" if on else " tabindex=-1"}>{t}</button>'
def npanel(k, pic, title, text, rows, link, on):
    return (f'<div class="nt__p" role="tabpanel" id="tp-{k}" aria-labelledby="tb-{k}"{"" if on else " hidden"}>{img(pic, "(min-width:1000px) 92vw, 100vw")}'
            f'<div class="nt__c"><h3>{title}</h3><p>{text}</p>' + (f'<dl>{"".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in rows)}</dl>' if rows else "") + f'{link}</div></div>')
def tpanel(t, k):
    T = TYPES[t]; hs = [h for h in HOUSES if h["type"] == t]; fr = [h for h in hs if h["status"] == "volny"]
    return npanel(k, {"patrovy": "street", "prizemni": "terasa"}[t], f'{T["label"]} dům', TYPE_TXT[t], [("Dispozice", T["disp"]), ("Užitná plocha", area(T["area"])), ("Volné", f'{len(fr)} z&nbsp;{len(hs)}')],
                  f'<a class="nb nb--o" href="nabidka.html#{"patrove" if t == "patrovy" else "prizemni"}">{"Patrové" if t == "patrovy" else "Přízemní"} domy v&nbsp;nabídce</a>', k == 0)
def ncard(h):
    return f'<a class="np" href="dum-{h["id"]}.html">{img(h["img"], "(min-width:760px) 46vw, 100vw")}<span class="np__c"><span><b>Dům {h["id"]}</b><span>{h["label"]} {h["disp"]} · pozemek {area(h["plot"])}</span></span><span class="np__p">{price(h)}</span></span></a>'
VSTEPS = [("Vyberete dům", "V&nbsp;situaci nebo v&nbsp;nabídce si vyberete dům a&nbsp;napíšete, kdy se vám prohlídka hodí."), ("Prodejce se ozve", "Pavel Čundrla z&nbsp;Impuls Reality vám zavolá a&nbsp;potvrdí čas."), ("Prohlídka na pozemku", "Sejdete se v&nbsp;Blatci přímo na místě. Projdete pozemek, půdorysy i&nbsp;financování.")]
home = f'''<section class="nh w"><div class="nh__i reel">{reel}<button class="reel__p" type="button" hidden aria-pressed="false" aria-label="Zastavit střídání fotek"><svg class="i-pause" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2h3v12H4zM9 2h3v12H9z" fill="currentColor"/></svg><svg class="i-play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg></button></div>
<div class="nh__c"><p class="nh__k">{len(HOUSES)} rodinných domů k&nbsp;prodeji</p><h1>Blatec<span>u&nbsp;Olomouce</span></h1><p class="nh__t">Nová ulice přízemních a&nbsp;patrových domů s&nbsp;vlastní zahradou, osm kilometrů od Olomouce.</p><div class="nh__a">{cta(cls="nb")}<a class="nb nb--o" href="nabidka.html">Vybrat volný dům</a></div></div></section>
<div class="home">
<section class="ni w" aria-labelledby="t1"><h2 id="t1" class="ni__t">Čtrnáct rodinných domů v&nbsp;klidné části Blatce. Zděné, s&nbsp;tepelným čerpadlem, podlahovým topením a&nbsp;dvěma stáními u&nbsp;domu.</h2>
<dl class="ns"><div><dd>{len(HOUSES)}</dd><dt>Domů v&nbsp;ulici</dt></div><div><dd>{len(FREE)}</dd><dt>Volných domů</dt></div><div class="ns__w"><dd>od {MINP_TXT}&nbsp;mil.&nbsp;Kč</dd><dt>Cena domu s&nbsp;pozemkem</dt></div></dl></section>
<section class="nsec w" id="typy" aria-labelledby="t5"><h2 id="t5">Dva typy domů</h2><div class="nt"><div class="nt__tabs" role="tablist" aria-label="Typy domů">{ntab(0, "Patrový dům", True)}{ntab(1, "Přízemní dům", False)}{ntab(2, "Standardy", False)}</div>
{tpanel("patrovy", 0)}{tpanel("prizemni", 1)}{npanel(2, "detail", "Standardy domů", "Zděná stavba, tepelné čerpadlo, podlahové topení a&nbsp;velká okna. Každý dům má vlastní zahradu a&nbsp;dvě stání.", [(n, d) for n, d, _ in KIT[:3]], '<a class="nb nb--o" href="standardy.html">Všechny standardy</a>', False)}</div></section>
<section class="nsec" aria-labelledby="t4"><div class="w nsec__h"><h2 id="t4">Vyberte si dům v&nbsp;ulici</h2><p>Klikněte na dům v&nbsp;situaci a&nbsp;ukáže se jeho karta. Právě teď je volných {len(FREE)} domů.</p></div>{situ({"patrovy": "carport", "prizemni": "bungalow"})}</section>
<section class="nsec w nproc" aria-labelledby="t2"><div class="nproc__l"><h2 id="t2">Jak probíhá prohlídka?</h2><p>Prodej domů zajišťuje Impuls Reality. Prohlídka je nezávazná a&nbsp;probíhá přímo na pozemku v&nbsp;Blatci, kde uvidíte ulici, orientaci zahrad i&nbsp;okolí.</p><a class="nb nb--o" href="o-projektu.html">O projektu</a></div><ol class="nproc__r">{"".join(f'<li><span>{k:02d}</span><h3>{t}</h3><p>{p}</p></li>' for k, (t, p) in enumerate(VSTEPS, 1))}</ol></section>
<section class="nsec w" aria-labelledby="t3"><div class="nsec__h nsec__h--r"><h2 id="t3">Volné domy</h2><a class="nb nb--o" href="nabidka.html#volne">Všech {len(FREE)} volných domů</a></div><div class="npg">{"".join(ncard(h) for h in FREE[:4])}</div></section>
<section class="nsec w" id="lokalita" aria-labelledby="t6"><div class="ni ni--l"><div><h2 id="t6" class="ni__t">Olomouc za patnáct minut. Klid vesnice na Hané, město na dosah.</h2><p class="more"><a class="nb nb--o" href="lokalita.html">Lokalita a&nbsp;vybavenost</a></p></div><dl class="ns"><div><dd>15</dd><dt>minut autem do centra</dt></div><div><dd>20</dd><dt>minut vlakem z&nbsp;obce</dt></div><div class="ns__w"><dd>8&nbsp;km</dd><dt>jižně od Olomouce</dt></div></dl></div></section>
</div>{visit(pic="zahrada")}'''
page("index.html", home, preload=(REEL[0], "100vw"))
# ---------- offer
CMP = f'<div class="tray" id="tray"><span></span><button class="btn2" type="button" data-cmp-go disabled>Porovnat</button><button class="x" type="button" data-cmp-x aria-label="Zrušit porovnání">{I["x"]}</button></div><div class="dlg" id="cmp" role="dialog" aria-modal="true" aria-labelledby="cmp-t"><div class="dlg__b"><button class="x" type="button" data-close data-first aria-label="Zavřít">{I["x"]}</button><h2 id="cmp-t">Domy vedle sebe</h2><div id="cmp-b" style="overflow-x:auto"></div><p class="s note">Zelená tečka označuje nejlepší hodnotu v řádku. Zástupné údaje.</p></div></div>'
su = '<dl class="sumh">' + "".join(f'<div><dt class="s">{l}</dt><dd>{v}</dd></div>' for v, l in ((len(HOUSES), "domů celkem"), (cnt(t="patrovy"), "patrových"), (cnt(t="prizemni"), "přízemních"), (len(FREE), "volných"))) + "</dl>"
F = [("all", "Všechny", len(HOUSES)), ("volny", "Volné", len(FREE)), ("prizemni", "Přízemní", cnt(t="prizemni")), ("patrovy", "Patrové", cnt(t="patrovy"))]
offer = head("Nabídka domů", "Nabídka domů", right=su) + situ() + f'''<section class="w" style="padding-block:64px var(--sec)" aria-label="Tabulka domů"><p style="margin-bottom:24px">{len(FREE)} volných · {cnt("rezervace")} v&nbsp;rezervaci · {cnt("prodany")} prodané · od {MINP_TXT} mil. Kč</p><div class="fbar"><div class="chips" role="group" aria-label="Filtr domů">{"".join(f'<button type="button" data-f="{f}" aria-pressed="{str(f == "all").lower()}">{l}<sup>{n}</sup></button>' for f, l, n in F)}<button type="button" data-f="fav" aria-pressed="false" hidden>Uložené<sup>0</sup></button></div><span class="s" data-count aria-live="polite">{len(HOUSES)} domů</span></div>{table(HOUSES, True)}<p class="s note">Každý dům má 2 stání u&nbsp;domu. Situace je ilustrační. Ikonou {I["cmp"]} přidáte dům do porovnání, srdíčkem si ho uložíte.</p></section>''' + watch(["prodej", "dum"], "Hlídací pes", "Nechte nám e-mail a&nbsp;dáme vám vědět, až zveřejníme ceny, nebo když se uvolní rezervovaný dům.") + visit()
page("nabidka.html", offer, extra=CMP)
# ---------- houses
def floor(f, k):
    s = f'<svg viewBox="-6 -6 {f["w"]+12} {f["h"]+12}" data-fl="{k}"{"" if k == 0 else " hidden"} role="img" aria-label="Půdorys: {f["name"]}">'
    for i, r in enumerate(f["rooms"], 1):
        if "r" in r: x, y, w, h = r["r"]; cx, cy = x+w/2, y+h/2; s += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="none" stroke="#24292B" stroke-width="1.5" vector-effect="non-scaling-stroke"/>'
        else: cx, cy = r["c"]; s += f'<polygon points="{" ".join(f"{a},{b}" for a, b in r["pts"])}" fill="none" stroke="#24292B" stroke-width="1.5" vector-effect="non-scaling-stroke"/>'
        s += f'<text x="{cx}" y="{cy}" text-anchor="middle" dominant-baseline="central" font-size="4.6" font-weight="400" fill="#24292B">{i}</text>'
    return s + f'<rect width="{f["w"]}" height="{f["h"]}" fill="none" stroke="#24292B" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>'
def dial(d):
    t = lambda x, y, c: f'<text x="{x}" y="{y}" text-anchor="middle" font-size="12" font-weight="600" fill="#6D6E71">{c}</text>'
    g = -40 if d == "sever" else 14
    return (f'<svg class="dial" viewBox="-64 -64 128 128" aria-hidden="true"><circle r="46" fill="none" stroke="#B9A78F"/><path d="M0-46v9M0 46v-9M46 0h-9M-46 0h9" stroke="#1F2224" stroke-width="1.4"/>'
            f'{t(0,-52,"S")}{t(0,61,"J")}{t(56,4,"V")}{t(-56,4,"Z")}<rect class="dial__g" x="-15" y="{g}" width="30" height="26" fill="#FF6700"/><rect x="-13" y="-13" width="26" height="26" fill="#1F2224"/></svg>')
PUD = os.path.join(HERE, "pudorysy")
def real(h, k):
    for base in (f"dum-{h['id']}-{k}", f"{h['type']}-{k}"):
        for e in ("svg", "webp", "png", "jpg"):
            if os.path.exists(os.path.join(PUD, f"{base}.{e}")):
                os.makedirs(os.path.join(OUT, "pudorysy"), exist_ok=True); shutil.copy2(os.path.join(PUD, f"{base}.{e}"), os.path.join(OUT, "pudorysy", f"{base}.{e}")); return f"pudorysy/{base}.{e}"
INTS = [g["src"] for g in GITEMS if "int" in g["tags"].split()]
INT = esc(json.dumps([{"src": f"img/{n}-{max(WS[n])}.webp", "cap": CAPTION[n], "alt": alt(n)} for n in INTS], ensure_ascii=False, separators=(",", ":")))
for h in HOUSES:
    i, T = h["id"], TYPES[h["type"]]; sold = h["status"] == "prodany"; fl = PLANS[h["type"]]; G = list(dict.fromkeys(T["gal"] + ["obyvak", "kuchyn", "ivory-4", "sand-4"]))
    main = '<a class="lnk" href="nabidka.html#volne">Zobrazit volné domy</a>' if sold else cta(i, f"Domluvit prohlídku domu {i}")
    sim = sorted([x for x in HOUSES if x["id"] != i and x["status"] == "volny"], key=lambda x: (x["type"] != h["type"], abs(x["plot"] - h["plot"])))[:3]
    df = [("Dispozice", h["disp"]), ("Užitná plocha", area(h["area"])), ("Pozemek", area(h["plot"])), ("Zahrada", "na " + h["garden"]), ("Parkování", h["parking"])]
    GP = [{"s": f"img/{n}-{next((x for x in sorted(WS[n]) if x >= 1200), max(WS[n]))}.webp", "ss": ", ".join(f"img/{n}-{w}.webp {w}w" for w in sorted(WS[n])), "a": alt(n), "c": CAPTION[n], "z": f"img/{n}-{max(WS[n])}.webp"} for n in T["gal"]]
    thumbs = "".join(f'<button type="button" data-k="{k}" aria-label="Fotka {k + 1}: {esc(CAPTION[n])}"{" aria-current=" + chr(34) + "true" + chr(34) if k == 0 else ""}>{img(n, "160px")}</button>' for k, n in enumerate(T["gal"]))
    gal = f'''<section class="dg w" aria-label="Dům {i} v obrazech" data-g="{esc(json.dumps(GP, ensure_ascii=False, separators=(",", ":")))}"><div class="dg__m">{img(T["gal"][0], "(min-width:1000px) 92vw, 100vw", eager=True)}<button type="button" class="dg__z" data-gz aria-label="Zvětšit fotku"></button><button type="button" class="dg__ar dg__ar--l" data-gs="-1" aria-label="Předchozí fotka">{I["l"]}</button><button type="button" class="dg__ar dg__ar--r" data-gs="1" aria-label="Další fotka">{I["r"]}</button><span class="dg__n" aria-live="polite">1 / {len(GP)}</span></div><div class="dg__t" role="group" aria-label="Náhledy fotek" style="--n:{len(GP)}">{thumbs}</div></section>'''
    tabs = '<div class="seg" role="group" aria-label="Podlaží">' + "".join(f'<button type="button" data-ft="{k}" aria-pressed="{str(k == 0).lower()}">{f["name"]}</button>' for k, f in enumerate(fl)) + "</div>" if len(fl) > 1 else ""
    rooms = "".join(f'<ul class="rooms" data-fl="{k}"{"" if k == 0 else " hidden"}>' + "".join(f'<li><span>{n}</span><b>{r["n"]}</b><span>{area(r["a"])}</span></li>' for n, r in enumerate(f["rooms"], 1)) + "</ul>" for k, f in enumerate(fl))
    SP = [("c12", "169"), ("c6", "32"), ("c6", "32"), ("c6", "32"), ("c6", "32")] if len(T["gal"]) == 5 else [("c12", "169"), ("c12", "169"), ("c6", "32"), ("c6", "32")]
    mos = "".join(ph(n, r, "100vw" if c == "c12" else "(min-width:1000px) 50vw, 100vw", cap=True, cls=c, eager=k == 0) for k, (n, (c, r)) in enumerate(zip(T["gal"], SP)))
    mos2 = ph("obyvak", "45", "(min-width:1000px) 50vw, 50vw", cap=True, cls="c6 half") + ph("kuchyn", "45", "(min-width:1000px) 50vw, 50vw", cap=True, cls="c6 half") + ph("ivory-4", "32", cap=True, cls="c6") + ph("sand-4", "32", cap=True, cls="c6")
    R = [real(h, k) for k in range(len(fl))]
    drawings = "".join(f'<div data-fl="{k}"{"" if k == 0 else " hidden"}><img src="{R[k]}" alt="HP DOMY Blatec – půdorys domu {i}, {f["name"].lower()}" loading="lazy" decoding="async"></div>' if R[k] else floor(f, k) for k, f in enumerate(fl))
    fpnote = "" if all(R) else '<p class="fp__n">Ilustrační půdorys. Skutečné půdorysy doplní HP DOMY.</p>'
    pv, nx = (i-2) % 14 + 1, i % 14 + 1
    ib = f'<button type="button" class="btn2 int" data-int="{INT}">{I["grid"]}<span><span class="sp-m">Prohlédnout interiérové vizualizace</span><span class="sp-o">Interiérové vizualizace</span></span><span class="int__n">{len(INTS)}</span></button>'
    body = gal + f'''<section class="dh w" aria-labelledby="dt">{crumbs([("Nabídka", "nabidka.html"), (f"Dům {i}", None)])}<div class="dh__t"><h1 id="dt">Dům {i}, {T["label"].lower()}</h1><p class="dh__p">{st(h)}<b>{price(h)}</b></p></div><dl class="df">{"".join(f'<div><dt class="s">{a}</dt><dd>{b}</dd></div>' for a, b in df)}</dl><div class="dh__a">{main}<div class="tools"><button class="tool" type="button" data-fav="{i}" aria-pressed="false">{I["heart"]}<span>Uložit dům</span></button><button class="tool" type="button" data-pdf="{i}">{I["doc"]}Karta domu v&nbsp;PDF</button></div></div></section>
<section class="sec w g12 st1" aria-labelledby="d2"><h2 id="d2">{"Prostorný dům na dvou podlažích s&nbsp;vlastní zahradou" if h["type"] == "patrovy" else "Celý domov na jednom podlaží, bez jediného schodu"}</h2><p class="p">{T["label"]} dům, {T["disp"]}. {TYPE_TXT[h["type"]]} Pozemek {area(h["plot"])}, dvě stání u&nbsp;domu.</p></section>
<section class="sec w" id="pudorys" aria-labelledby="d3" style="padding-top:0"><div class="hd"><h2 id="d3">Půdorys</h2></div><div class="split split--fp"><div>{tabs}{rooms}<p class="more">{ib}</p></div><div class="fp">{drawings}{fpnote}</div></div></section>
<section class="sec w" aria-labelledby="d4"><div class="hd hd--a"><h2 id="d4">Interiér domu {i}</h2>{ib}</div><div class="mos">{mos2}</div></section>
<section class="sec sec--b w" aria-labelledby="d5"><div class="split split--c"><div class="split__t"><h2 id="d5">Místo v&nbsp;ulici</h2><div class="ori">{dial(h["garden"])}<div><b>Zahrada na {h["garden"]}</b><p class="p">{GARDEN_TXT[h["garden"]]}</p></div></div><p class="s">Dům {i} je zvýrazněný v&nbsp;situaci. Ilustrační podklad.</p><a class="lnk" href="nabidka.html">Celá situace</a></div><div class="pl">{plan(i)}</div></div></section>
{watch(["dum"], f"Dům {i} je {'rezervovaný' if h['status'] == 'rezervace' else 'prodaný'}", "Rezervace někdy padnou. Dáme vám vědět e-mailem, kdyby se dům uvolnil, nebo když se objeví podobný.", i).replace("sec--b ", "") if h["status"] != "volny" else ""}
<section class="sec w" id="podobne" aria-labelledby="d6"><div class="hd"><h2 id="d6">Podobné volné domy</h2></div><div class="sim">{"".join(f'<a href="dum-{x["id"]}.html">{img(x["img"], "(min-width:760px) 33vw, 100vw")}<span><h3>Dům {x["id"]}</h3>{st(x)}</span><span class="s">{x["label"]} {x["disp"]} · pozemek {area(x["plot"])} · zahrada na {x["garden"]}</span><b>{price(x)}</b></a>' for x in sim)}</div><p class="more"><a class="lnk" href="nabidka.html#volne">Všechny volné domy</a></p></section>
{visit(None if sold else i)}<nav class="dn w" aria-label="Další domy"><a href="dum-{pv}.html"><span class="s">Předchozí</span>Dům {pv}</a><a href="dum-{nx}.html"><span class="s">Další</span>Dům {nx}</a></nav>'''
    page(f"dum-{i}.html", body, None if sold else i, preload=(T["gal"][0], "100vw"), bar='<a class="cta cta--o" href="nabidka.html#volne">Volné domy</a>' if sold else None)
# ---------- project, location, standards, gallery, contact
REFS = re.findall(r'<a class="ref" href="(.*?)".*?<span class="serif h4">(.*?)</span><span class="label label--reg">(.*?)</span>', V)
page("o-projektu.html", head("O projektu", "14 domů v&nbsp;Blatci", "Nová ulice s&nbsp;domy ve dvou typech. Ke každému patří vlastní pozemek se zahradou a&nbsp;dvě stání u&nbsp;domu.") + f'''<section class="w" aria-label="Nová ulice">{ph("street", "169", "100vw", eager=True)}<div class="scene__t" style="margin-top:20px"><p class="place">Čtrnáct domů, jedna klidná ulice a&nbsp;pole na dohled</p><p class="s">Blatec · nová ulice</p></div></section>
<section class="sec w" aria-labelledby="a1"><div class="hd"><h2 id="a1">Patrový, nebo přízemní</h2><p class="p">Stejný standard, jiný počet podlaží a&nbsp;pokojů.</p></div><div class="two">{typ("patrovy", True)}{typ("prizemni", True)}</div></section>
<section class="sec sec--b w" aria-labelledby="a2"><div class="hd"><h2 id="a2">Ke každému domu</h2></div><dl class="tri">{"".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in spec_rows)}</dl><p class="more"><a class="lnk" href="standardy.html">Všechny standardy</a></p></section>
<section class="sec w" aria-labelledby="a3"><div class="hd"><h2 id="a3">Harmonogram krok za krokem</h2><p class="p">Termíny zveřejníme se spuštěním prodeje.</p></div>{steps(milestones, True)}</section>
<section class="sec sec--b w" aria-labelledby="a4"><div class="hd"><h2 id="a4">HP DOMY</h2><p class="p">Developer z&nbsp;Olomouce. Předchozí projekty HP DOMY stojí v&nbsp;Olšanech a&nbsp;ve Slavoníně, můžete se na ně podívat.</p></div><div class="li">{"".join(f'<a href="{u}" target="_blank" rel="noopener"><b>{n}</b><span class="p">{d}</span></a>' for u, n, d in REFS)}</div></section>''' + visit(), preload=("street", "100vw"))
page("lokalita.html", head("Lokalita", "Lokalita Haná", "Blatec leží na Hané 8 km jižně od Olomouce. Cesta do města vede po rovině, takže dojedete i&nbsp;na kole.") + f'''<section class="w scene" aria-label="Olomouc na dosah">{ph("hana", "169", "100vw", eager=True)}<div class="scene__t" style="margin-top:20px"><p class="place">Olomouc na dosah</p><p class="s">Blatec · okres Olomouc</p></div></section>
<section class="sec sec--b w" aria-labelledby="l1"><div class="hd"><h2 id="l1">Dojezdy z&nbsp;Blatce</h2></div><div class="tv"><div class="seg" role="group" aria-label="Způsob dopravy"><button type="button" data-mode="auto" aria-pressed="true">Autem</button><button type="button" data-mode="vlak" aria-pressed="false">Vlakem</button><button type="button" data-mode="kolo" aria-pressed="false">Na kole</button></div><ul>{tlist()}</ul><p class="s note">Orientační časy ve špičce. Před spuštěním webu je ověříme.</p></div></section>
<section class="sec w" aria-labelledby="l2"><div class="split split--c"><div class="split__t"><h2 id="l2">Kde leží Blatec</h2><p class="p">Mezi Olomoucí a&nbsp;Prostějovem, na rovině kolem trati Olomouc – Nezamyslice. K&nbsp;dálnici D46 je to 6&nbsp;km.</p><a class="lnk" href="https://mapy.cz/zakladni?q=Blatec%2C%20okres%20Olomouc" target="_blank" rel="noopener">Otevřít v&nbsp;Mapy.cz</a></div><div class="map" role="img" aria-label="Schematická mapa: Blatec leží asi 8 km jižně od Olomouce, mezi Olomoucí a Prostějovem">{LMAP}</div></div></section>
<section class="sec sec--b w" aria-labelledby="l3"><div class="hd"><h2 id="l3">V&nbsp;obci a&nbsp;okolí</h2></div><ul class="tri">{"".join(f'<li><b>{a}</b><span class="s">{b}</span></li>' for a, b in amen + pending)}</ul><p class="more"><a class="lnk" href="https://www.blatec.cz/" target="_blank" rel="noopener">Web obce Blatec</a></p></section>
<section class="sec w" aria-labelledby="l4"><div class="split split--c"><div class="split__t"><h2 id="l4">Blatec od roku 1131</h2><p class="p">Blatec má kolem 650 obyvatel a&nbsp;první písemná zmínka o&nbsp;obci pochází z&nbsp;roku 1131. Uprostřed návsi stojí kaple sv. Markéty a&nbsp;obecní dům. Obcí prochází železniční trať Olomouc – Nezamyslice a&nbsp;silnice, která ji spojuje s&nbsp;Olomoucí a&nbsp;Prostějovem.</p></div>{ph("aerial", "32", cap=True)}</div></section>''' + visit(), preload=("hana", "100vw"))
TG = {"in": "V ceně", "prep": "Příprava v ceně", "plus": "Za příplatek"}
cats = "".join(f'<section class="sec{"" if k % 2 else " sec--b"} w std" id="{c}" aria-labelledby="s-{c}"><div class="split"><div class="split__t"><h2 id="s-{c}">{n}</h2><p class="p">{s}</p></div><ul class="li">{"".join(f"""<li><h3>{a}</h3><p class="p">{b}</p><span class="st st--{t}">{TG[t]}</span></li>""" for a, b, t in it)}</ul></div></section>' for k, (c, _, n, s, it) in enumerate(STD_CATS))
page("standardy.html", head("Standardy", "Standardy domů", "Co dostanete v&nbsp;ceně, co je připravené a&nbsp;co si můžete přiobjednat.", f'<div class="links">{"".join(f"""<span class="st st--{k}">{v}</span>""" for k, v in TG.items())}<button class="tool" type="button" data-pdf="standardy">{I["doc"]}Standardy v&nbsp;PDF</button></div>') + f'<section class="w scene" aria-label="Standard HP DOMY">{ph("entry", "169", "100vw", eager=True)}<div class="scene__t" style="margin-top:20px"><p class="place">Zděná stavba, tepelné čerpadlo a&nbsp;podlahové topení v&nbsp;celém domě</p><p class="s">Standard HP DOMY</p></div></section>{cats}<section class="sec w" aria-labelledby="s9"><div class="hd"><h2 id="s9">Klientské změny</h2><p class="p">Změny je potřeba zadat dřív, než stavba dojde do příslušné fáze. Vzorky vám ukáže prodejce.</p></div>{steps(steps_ch)}</section>' + visit(), preload=("entry", "100vw"))
page("galerie.html", head("Galerie", "Galerie z&nbsp;Blatce", "Vizualizace domů, zahrad a&nbsp;interiérů. Fotky ze stavby doplníme.", '<div class="chips" role="group" aria-label="Filtr galerie">' + "".join(f'<button type="button" data-g="{v}" aria-pressed="{str(k == 0).lower()}">{t}</button>' for k, (v, t) in enumerate(gtabs)) + "</div>") + '<section class="w scene" aria-label="Fotografie"><div class="gal">' + "".join(f'<div data-tags="{g["tags"]}">{ph(g["src"], "45" if dims(g["src"])[1] > dims(g["src"])[0] else "32", "(min-width:760px) 50vw, 100vw", cap=True, eager=k == 0)}</div>' for k, g in enumerate(GITEMS)) + "</div></section>" + visit())
page("kontakt.html", visit(page="kontakt") + f'''<section class="sec w" aria-label="Kontakty"><div class="ppl"><div><span class="s">Výhradní prodejce · Impuls Reality</span><b>Pavel Čundrla</b><a class="lnk" href="tel:{TEL}">{TEL_TXT}</a><a class="lnk" href="mailto:{MAIL}">{MAIL}</a></div><div><span class="s">Developer</span><b>HP DOMY s.r.o.</b><span>I. P. Pavlova 692/143, 783 01 Olomouc</span><a class="lnk" href="https://mapy.cz/zakladni?q=I.%20P.%20Pavlova%20692%2F143%20Olomouc" target="_blank" rel="noopener">Mapa</a></div></div></section>
<section class="sec sec--b w" aria-labelledby="k1"><div class="hd"><h2 id="k1">Postup koupě</h2><p class="p">Obvyklý postup u novostavby. Podmínky upřesní prodejce.</p></div>{steps(buy)}</section>
<section class="sec w" aria-labelledby="k2"><div class="hd"><h2 id="k2">Časté dotazy</h2></div><div class="faq">{"".join(f'<details><summary>{a}</summary><p class="p">{b}</p></details>' for a, b in FAQ)}</div></section>''')
# ---------- sitemap from what is really on each page
U = sorted(f for f in os.listdir(OUT) if f.endswith(".html"))
sm = lambda u: f"  <url><loc>{BASE}{'' if u == 'index.html' else u}</loc>" + "".join(f"<image:image><image:loc>{BASE}{s}</image:loc></image:image>" for s in dict.fromkeys(re.findall(r'data-zoom data-src="(img/[^"]+)"', read(OUT, u)))) + "</url>\n"
open(os.path.join(OUT, "sitemap.xml"), "w", encoding="utf-8", newline="\n").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + "".join(map(sm, U)) + "</urlset>\n")
print("v6 built:", len(U), "pages,", len(REFS), "refs")
