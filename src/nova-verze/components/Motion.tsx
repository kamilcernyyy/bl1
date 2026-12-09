"use client";
// Veškerý pohyb a interakce nové verze: Lenis + GSAP (ScrollTrigger, SplitText).
// Bez JS nebo s omezeným pohybem zůstává stránka kompletní a statická.
import { useEffect } from "react";

type DumData = { id: number; typ: string; disp: string; plocha: string; pozemek: number; cena: string; zahrada: string; stav: string };

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll(s)) as T[];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export default function Motion() {
  useEffect(() => {
    const html = document.documentElement;
    const calm = html.classList.contains("calm");
    const off: (() => void)[] = [];
    const on = (el: EventTarget | null, ev: string, fn: (e: never) => void, opt?: AddEventListenerOptions) => {
      if (!el) return;
      el.addEventListener(ev, fn as EventListener, opt);
      off.push(() => el.removeEventListener(ev, fn as EventListener, opt));
    };

    /* ---------- interakce, které fungují i bez animací ---------- */
    // mobilní menu – plynule se vysune, Esc a klik na odkaz ho zavřou
    const mb = $<HTMLButtonElement>(".hd__m"), menu = $("#menu");
    const menuStav = (open: boolean) => {
      if (!menu || !mb) return;
      menu.classList.toggle("is-open", open);
      menu.toggleAttribute("inert", !open);
      mb.setAttribute("aria-expanded", String(open));
      mb.textContent = open ? "ZAVŘÍT" : "MENU";
    };
    on(mb, "click", () => menuStav(!menu?.classList.contains("is-open")));
    $$("a", menu || document.createElement("div")).forEach((a) => on(a, "click", () => menuStav(false)));
    on(document, "keydown", (e: KeyboardEvent) => { if (e.key === "Escape" && menu?.classList.contains("is-open")) { menuStav(false); mb?.focus(); } });
    on(window, "resize", () => { if (innerWidth > 1023) menuStav(false); });

    // standardy – šipky posouvají pás (na dotyk jde i táhnout)
    const kl = $(".kit__l");
    $$<HTMLButtonElement>("[data-kit]").forEach((b) => on(b, "click", () => {
      if (!kl) return;
      const krok = ($(".kit__i", kl)?.getBoundingClientRect().width || 120) * 2;
      kl.scrollBy({ left: Number(b.dataset.kit) * krok, behavior: calm ? "auto" : "smooth" });
    }));

    // stav, který animace jen vyhlazují: úvod (náčrt ↔ vizualizace) a posuvník ve vizualizaci
    const ha = $("[data-reveal]"), hi = ha ? $(".hero__img", ha) : null;
    const H = { p: 100, o: 0 };
    const kresliH = () => { ha?.style.setProperty("--hx", H.p.toFixed(2) + "%"); ha?.style.setProperty("--ho", String(H.o)); };
    let hTo = (p: number, o: number) => { H.p = p; H.o = o; kresliH(); };
    let mysNaUvodu = false;
    on(ha, "pointermove", (e: PointerEvent) => {
      if (!hi) return;
      mysNaUvodu = true;
      const r = hi.getBoundingClientRect();
      hTo(clamp(((e.clientX - r.left) / r.width) * 100, 0, 100), 1);
    });
    on(ha, "pointerleave", () => { mysNaUvodu = false; hTo(100, 0); });

    const vw = $("[data-split]"), vr = $<HTMLInputElement>(".viz__r"), ve = $(".scan--v em");
    const X = { p: 48 };
    const kresliX = () => { vw?.style.setProperty("--x", X.p.toFixed(2) + "%"); if (ve) ve.textContent = Math.round(X.p) + " %"; if (vr) vr.value = String(Math.round(X.p)); };
    let xTo = (p: number) => { X.p = clamp(p, 5, 95); kresliX(); };
    on(vr, "input", () => xTo(Number(vr!.value)));
    let tah = false;
    const poz = (e: PointerEvent) => { const r = vw!.getBoundingClientRect(); xTo(((e.clientX - r.left) / r.width) * 100); };
    on(vw, "pointerdown", (e: PointerEvent) => { tah = true; poz(e); });
    on(window, "pointerup", () => { tah = false; });
    on(vw, "pointermove", (e: PointerEvent) => { if (tah || e.pointerType === "mouse") poz(e); });

    // situace – karta domu po kliknutí na značku
    const data: DumData[] = JSON.parse($("#domy-data")?.textContent || "[]");
    const nS = $(".note__s"), nD = $(".note__d");
    let karta: ((el: HTMLElement) => void) | null = null;
    const zavriKartu = () => { if (!nS || !nD) return; nD.hidden = true; nS.hidden = false; $$(".situ .mk.is-on").forEach((m) => m.classList.remove("is-on")); };
    const ukaz = (id: number) => {
      const d = data.find((x) => x.id === id);
      if (!d || !nS || !nD) return;
      $$(".situ .mk.is-on").forEach((m) => m.classList.remove("is-on"));
      $$(`.situ .mk[data-id="${id}"]`).forEach((m) => m.classList.add("is-on"));
      nD.innerHTML = `<p class="hc__h"><span>DŮM Č. ${String(id).padStart(2, "0")}</span><button class="note__x" type="button" aria-label="Zavřít kartu domu">✕</button></p>
        <dl><div><dt>Typ</dt><dd>${d.typ} ${d.disp} · ${d.plocha} m²</dd></div><div><dt>Pozemek</dt><dd>${d.pozemek} m²</dd></div><div><dt>Cena s pozemkem</dt><dd>${d.cena}</dd></div><div><dt>Zahrada</dt><dd>${d.zahrada}</dd></div></dl>
        <div class="row"><a href="/v6/dum-${id}.html">DETAIL <span aria-hidden="true">→</span></a><a class="o" href="#prohlidka">PROHLÍDKA <span aria-hidden="true">→</span></a></div>`;
      nS.hidden = true; nD.hidden = false;
      $(".note__x", nD)?.addEventListener("click", zavriKartu);
      karta?.(nD);
    };
    $$<SVGGElement>(".situ .mk[role=button]").forEach((m) => {
      const id = Number(m.dataset.id);
      on(m, "click", () => ukaz(id));
      on(m, "keydown", (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ukaz(id); } });
    });

    if (calm) { html.classList.remove("ld-on"); return () => off.forEach((f) => f()); }

    /* ---------- pohyb ---------- */
    let zrus = () => {};
    let zruseno = false;
    const start = async () => {
      const [{ gsap }, { ScrollTrigger }, { SplitText }, { default: Lenis }] = await Promise.all([
        import("gsap"), import("gsap/ScrollTrigger"), import("gsap/SplitText"), import("lenis"),
      ]);
      if (zruseno) return;
      gsap.registerPlugin(ScrollTrigger, SplitText);
      const E = "power3.out", IO = "power2.inOut";
      html.classList.add("mo");

      // plynulý scroll napojený na ScrollTrigger
      const lenis = new Lenis({ duration: 1.15, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), anchors: { offset: -58 } });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
      const mm = gsap.matchMedia();

      // vyhlazené sledování myši (úvod a posuvník)
      const hp = gsap.quickTo(H, "p", { duration: 0.55, ease: "power3.out", onUpdate: kresliH });
      const ho = gsap.quickTo(H, "o", { duration: 0.3, ease: "power2.out", onUpdate: kresliH });
      hTo = (p, o) => { hp(p); ho(o); };
      const xp = gsap.quickTo(X, "p", { duration: 0.5, ease: "power3.out", onUpdate: kresliX });
      xTo = (p) => xp(clamp(p, 5, 95));
      karta = (el) => gsap.fromTo(el, { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, ease: E, overwrite: true });

      // úvodní kreslení běží v CSS; náčrt → vizualizace projede jednou po něm (když na obrázku není myš)
      const poLoaderu = html.classList.contains("ld-on") ? Math.max(0, 3 - performance.now() / 1000) : 0.4;
      const stopLd = setTimeout(() => html.classList.remove("ld-on"), Math.max(0, 3100 - performance.now()));
      const sweep = gsap.timeline({ delay: poLoaderu, onStart: () => { if (mysNaUvodu) sweep.kill(); } })
        .to(H, { o: 1, duration: 0.2, onUpdate: kresliH }, 0)
        .to(H, { p: 34, duration: 1.2, ease: IO, onUpdate: kresliH }, 0)
        .to(H, { p: 100, duration: 1.1, ease: IO, onUpdate: kresliH }, 1.9)
        .to(H, { o: 0, duration: 0.2, onUpdate: kresliH }, 2.9);
      on(ha, "pointerenter", () => sweep.kill());

      // nadpisy po řádcích – při změně šířky se řádky přepočítají
      $$(".sp").forEach((h) => {
        SplitText.create(h, {
          type: "lines", mask: "lines", linesClass: "ln", autoSplit: true,
          onSplit: (s) => gsap.from(s.lines, { yPercent: 105, duration: 0.95, ease: E, stagger: 0.08, scrollTrigger: { trigger: h, start: "top 88%", once: true } }),
        });
      });

      // „Od náčrtu k vašemu domu" – při scrollu ztmavne řádek po řádku
      $$(".big__h span").forEach((s, i) => {
        gsap.fromTo(s, { color: "#BDBBB6" }, { color: "#1F2224", ease: "none", scrollTrigger: { trigger: ".big", start: `top ${72 - i * 10}%`, end: `center ${55 - i * 6}%`, scrub: 0.4 } });
      });

      // axonometrie se kreslí čarou
      $$(".iso").forEach((s) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: s, start: "top 85%", once: true } });
        tl.fromTo($$(".vs, circle", s), { strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.5, ease: IO, stagger: 0.1 })
          .from($$(".hd", s), { opacity: 0, duration: 0.6 }, 0.9);
      });

      // situace: kusy se sjedou na místo, dokreslí se kóty, naskočí volné domy
      const skladej = (svg: SVGSVGElement | null, scrub: boolean) => {
        if (!svg) return null;
        const tl = gsap.timeline();
        $$<SVGGElement>(".pc", svg).forEach((g, i) => {
          tl.from(g, { x: Number(g.dataset.dx), y: Number(g.dataset.dy), rotation: Number(g.dataset.r), opacity: 0.15, svgOrigin: "485 285", duration: 1, ease: scrub ? "power2.out" : E }, (i % 7) * 0.035);
        });
        tl.from($$(".plot", svg), { opacity: 0, duration: 0.5, stagger: 0.02, ease: "none" }, 0.35)
          .from($$(".dims > *", svg), { opacity: 0, duration: 0.4, stagger: 0.015, ease: "none" }, 1.15)
          .from($$(".mks > g", svg), { scale: 0, transformOrigin: "50% 50%", duration: 0.35, stagger: 0.035, ease: "back.out(2.2)" }, 1.55);
        return tl;
      };
      const pocty = (tl: gsap.core.Timeline, at: number) => {
        $$(".srows b").forEach((b) => {
          const t = b.textContent || "";
          if (!/^\d+$/.test(t)) return;
          const o = { v: 0 }, cil = Number(t);
          b.textContent = "0";
          tl.to(o, { v: cil, duration: 0.5, ease: "none", onUpdate: () => { b.textContent = String(Math.round(o.v)); } }, at);
        });
      };
      const obnovPocty = () => $$(".srows li").forEach((li) => { const b = $("b", li); if (b && li.dataset.v) b.textContent = li.dataset.v; });
      const kroky = (tl: gsap.core.Timeline) => {
        const b = $(".note__b"); const texty: string[] = JSON.parse(b?.dataset.steps || "[]");
        if (!b || texty.length < 3) return;
        let k = 0; b.textContent = texty[0];
        tl.eventCallback("onUpdate", () => {
          const t = tl.time(), n = t < 1.1 ? 0 : t < 1.55 ? 1 : 2;
          if (n !== k) { k = n; gsap.fromTo(b, { opacity: 0.25 }, { opacity: 1, duration: 0.3, overwrite: true }); b.textContent = texty[n]; }
        });
      };
      mm.add("(min-width: 1024px)", () => {
        const tl = skladej($<SVGSVGElement>("#s1"), true);
        if (!tl) return;
        kroky(tl);
        tl.from($$(".srows li"), { x: 40, opacity: 0, duration: 0.3, stagger: 0.06, ease: E }, 1.6);
        pocty(tl, 1.7);
        tl.to({}, { duration: 0.25 }); // krátké zastavení na konci, než se sekce odepne
        ScrollTrigger.create({ animation: tl, trigger: ".map", start: "top 58px", end: "+=1400", pin: true, scrub: 0.8 });
        return obnovPocty;
      });
      const jednou = (sel: string) => {
        const tl = skladej($<SVGSVGElement>(sel), false);
        if (!tl) return;
        pocty(tl, 1.6);
        tl.timeScale(1.15).pause();
        ScrollTrigger.create({ trigger: sel, start: "top 78%", once: true, onEnter: () => tl.play() });
        return obnovPocty;
      };
      mm.add("(min-width: 721px) and (max-width: 1023px)", () => jednou("#s1"));
      mm.add("(max-width: 720px)", () => jednou("#s2"));

      // půdorysy: obývák se „vylije", karta přijede
      $$(".hs__row").forEach((r) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: r, start: "top 72%", once: true } });
        tl.from($(".sheet", r), { y: 30, opacity: 0, duration: 0.8, ease: E })
          .from($$(".pour", r), { scaleY: 0, transformOrigin: "50% 0%", duration: 1.2, ease: "power2.inOut" }, 0.35)
          .from($$(".hc, .chk", r), { x: 50, opacity: 0, duration: 0.8, ease: E }, 0.75);
      });

      // kroky prohlídky: oranžová linka, kresba, lišta
      $$(".step").forEach((s, i) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: s, start: "top 72%", once: true } });
        tl.from($(".step__a > *", s), { y: 24, opacity: 0, duration: 0.85, ease: E }, 0)
          .from($(".step__ln", s), { scaleX: 0, transformOrigin: i % 2 ? "100% 50%" : "0% 50%", duration: 1, ease: IO }, 0.1)
          .from($(".step__bar", s), { xPercent: i % 2 ? -8 : 8, opacity: 0, duration: 0.8, ease: E }, 0.4);
        const rt = $<SVGPathElement>(".route", s);
        if (rt) tl.fromTo(rt, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: "none" }, 0.3);
      });

      // koláže: tvary se objeví (vnitřní prvek) a jemně plují (obal) – každá vlastnost má jen jeden tween
      gsap.from(".intro .sun i", { scale: 0.55, opacity: 0, transformOrigin: "50% 60%", duration: 1.1, ease: E, scrollTrigger: { trigger: ".intro", start: "top 75%", once: true } });
      gsap.from(".intro .sun b", { y: -14, opacity: 0, duration: 0.6, stagger: 0.05, delay: 0.6, ease: "power2.in", scrollTrigger: { trigger: ".intro", start: "top 75%", once: true } });
      gsap.from(".lok .cir", { scale: 0.5, opacity: 0, duration: 1.1, ease: E, scrollTrigger: { trigger: ".lok", start: "top 75%", once: true } });
      gsap.from(".lok .bar", { scaleY: 0, transformOrigin: "50% 0%", duration: 1.1, ease: E, scrollTrigger: { trigger: ".lok", start: "top 75%", once: true } });
      mm.add("(min-width: 721px)", () => {
        gsap.to(".intro .sun", { yPercent: 16, ease: "none", scrollTrigger: { trigger: ".intro", start: "top bottom", end: "bottom top", scrub: true } });
        gsap.to(".lok .cir", { y: 60, ease: "none", scrollTrigger: { trigger: ".lok", start: "top bottom", end: "bottom top", scrub: true } });
        gsap.to(".lok .bar", { y: -40, ease: "none", scrollTrigger: { trigger: ".lok", start: "top bottom", end: "bottom top", scrub: true } });
      });

      // vizualizace: posuvník při příjezdu jednou projede
      if (vw) ScrollTrigger.create({ trigger: vw, start: "top 65%", once: true, onEnter: () => { X.p = 88; kresliX(); gsap.to(X, { p: 48, duration: 1.5, ease: IO, onUpdate: kresliX }); } });

      // patička: obrysové BLATEC se dokreslí
      const wt = $<SVGTextElement>(".wmt");
      if (wt) {
        const tl = gsap.timeline({ scrollTrigger: { trigger: ".ft__wm", start: "top 88%", once: true } });
        tl.from(".wm .cross", { opacity: 0, duration: 0.5 })
          .fromTo(wt, { strokeDasharray: 2600, strokeDashoffset: 2600 }, { strokeDashoffset: 0, duration: 2.4, ease: IO }, 0.1);
      }

      // hlavička: oranžové Prohlídka ustoupí, když je na obrazovce velké CTA
      const cta = $("#prohlidka"), mo = $(".hd__mo");
      if (cta && mo) ScrollTrigger.create({ trigger: cta, start: "top bottom", end: "bottom top", onToggle: (s) => gsap.to(mo, { autoAlpha: s.isActive ? 0 : 1, duration: 0.25, overwrite: true }) });

      // kotvy a menu jdou přes Lenis, ať je i skok plynulý
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      zrus = () => { clearTimeout(stopLd); mm.revert(); gsap.ticker.remove(tick); lenis.destroy(); ScrollTrigger.getAll().forEach((t) => t.kill()); };
    };
    // GSAP a Lenis se načtou až po načtení stránky, aby nebrzdily první vykreslení
    const idle = () => ("requestIdleCallback" in window ? window.requestIdleCallback(() => start(), { timeout: 1200 }) : setTimeout(start, 300));
    if (document.readyState === "complete") idle(); else on(window, "load", idle, { once: true });
    return () => { zruseno = true; zrus(); off.forEach((f) => f()); };
  }, []);
  return null;
}
