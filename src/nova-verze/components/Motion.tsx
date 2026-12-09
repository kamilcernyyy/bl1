"use client";
// Veškerý pohyb a interakce nové verze: Lenis + GSAP (ScrollTrigger, SplitText).
// Bez JS nebo s omezeným pohybem zůstává stránka kompletní a statická.
import { useEffect } from "react";

type DumData = { id: number; typ: string; disp: string; plocha: string; pozemek: number; cena: string; zahrada: string; stav: string };

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll(s)) as T[];

export default function Motion() {
  useEffect(() => {
    const html = document.documentElement;
    const calm = html.classList.contains("calm");
    const off: (() => void)[] = [];
    const on = <K extends keyof HTMLElementEventMap>(el: EventTarget | null, ev: K | string, fn: (e: never) => void, opt?: AddEventListenerOptions) => {
      if (!el) return;
      el.addEventListener(ev, fn as EventListener, opt);
      off.push(() => el.removeEventListener(ev, fn as EventListener, opt));
    };

    /* ---------- interakce, které fungují i bez animací ---------- */
    // mobilní menu
    const mb = $<HTMLButtonElement>(".hd__m"), menu = $("#menu");
    const zavri = () => { if (menu) menu.hidden = true; mb?.setAttribute("aria-expanded", "false"); };
    on(mb, "click", () => { if (!menu) return; menu.hidden = !menu.hidden; mb!.setAttribute("aria-expanded", String(!menu.hidden)); });
    $$("a", menu || document.createElement("div")).forEach((a) => on(a, "click", zavri));
    on(document, "keydown", (e: KeyboardEvent) => { if (e.key === "Escape") zavri(); });

    // standardy – šipky
    const kl = $(".kit__l");
    $$<HTMLButtonElement>("[data-kit]").forEach((b) => on(b, "click", () => kl?.scrollBy({ left: Number(b.dataset.kit) * (kl.clientWidth / 2), behavior: calm ? "auto" : "smooth" })));

    // situace – karta domu po kliknutí na značku
    const data: DumData[] = JSON.parse($("#domy-data")?.textContent || "[]");
    const nS = $(".note__s"), nD = $(".note__d");
    const ukaz = (id: number) => {
      const d = data.find((x) => x.id === id);
      if (!d || !nS || !nD) return;
      $$(".situ .mk.is-on").forEach((m) => m.classList.remove("is-on"));
      $$(`.situ .mk[data-id="${id}"]`).forEach((m) => m.classList.add("is-on"));
      nD.innerHTML = `<p class="hc__h"><span>DŮM Č. ${String(id).padStart(2, "0")}</span><button class="note__x" type="button" aria-label="Zavřít kartu domu">✕</button></p>
        <dl><div><dt>Typ</dt><dd>${d.typ} ${d.disp} · ${d.plocha} m²</dd></div><div><dt>Pozemek</dt><dd>${d.pozemek} m²</dd></div><div><dt>Cena s pozemkem</dt><dd>${d.cena}</dd></div><div><dt>Zahrada</dt><dd>${d.zahrada}</dd></div></dl>
        <div class="row"><a href="/v6/dum-${id}.html">DETAIL <span aria-hidden="true">→</span></a><a class="o" href="#prohlidka">PROHLÍDKA <span aria-hidden="true">→</span></a></div>`;
      nS.hidden = true; nD.hidden = false;
      on($(".note__x", nD), "click", () => { nD.hidden = true; nS.hidden = false; $$(".situ .mk.is-on").forEach((m) => m.classList.remove("is-on")); });
      if (!calm) import("gsap").then(({ gsap }) => gsap.from(nD, { y: 12, opacity: 0, duration: 0.35, ease: "power2.out" }));
    };
    $$<SVGGElement>(".situ .mk[role=button]").forEach((m) => {
      const id = Number(m.dataset.id);
      on(m, "click", () => ukaz(id));
      on(m, "keydown", (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ukaz(id); } });
    });

    // vizualizace – posuvník náčrt / vizualizace
    const vw = $("[data-split]"), vr = $<HTMLInputElement>(".viz__r"), ve = $(".scan--v em");
    const nastav = (p: number) => { p = Math.max(5, Math.min(95, p)); vw?.style.setProperty("--x", p + "%"); if (ve) ve.textContent = Math.round(p) + " %"; if (vr) vr.value = String(Math.round(p)); };
    on(vr, "input", () => nastav(Number(vr!.value)));
    let tah = false;
    const poz = (e: PointerEvent) => { const r = vw!.getBoundingClientRect(); nastav(((e.clientX - r.left) / r.width) * 100); };
    on(vw, "pointerdown", (e: PointerEvent) => { tah = true; poz(e); });
    on(window, "pointerup", () => { tah = false; });
    on(vw, "pointermove", (e: PointerEvent) => { if (tah || e.pointerType === "mouse") poz(e); });

    // úvod – najetí na dům mění náčrt ve vizualizaci
    const ha = $("[data-reveal]");
    const hx = (p: number, o = 1) => { ha?.style.setProperty("--hx", p + "%"); ha?.style.setProperty("--ho", String(o)); };
    on(ha, "pointermove", (e: PointerEvent) => { const r = $(".hero__img", ha!)!.getBoundingClientRect(); hx(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100))); });
    on(ha, "pointerleave", () => hx(100, 0));

    if (calm) { html.classList.remove("ld-on"); return () => off.forEach((f) => f()); }

    /* ---------- pohyb ---------- */
    let zrus = () => {};
    const start = async () => {
      const [{ gsap }, { ScrollTrigger }, { SplitText }, { default: Lenis }] = await Promise.all([
        import("gsap"), import("gsap/ScrollTrigger"), import("gsap/SplitText"), import("lenis"),
      ]);
      gsap.registerPlugin(ScrollTrigger, SplitText);
      const E = "power3.out", IO = "power2.inOut";
      html.classList.add("mo");
      const lenis = new Lenis({ duration: 1.1, anchors: { offset: -60 } });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
      const mm = gsap.matchMedia();

      // úvodní kreslení běží v CSS; náčrt → vizualizace projede až po něm
      const uvod = gsap.timeline({ paused: true, delay: html.classList.contains("ld-on") ? Math.max(0, 3 - performance.now() / 1000) : 0.3 });
      setTimeout(() => html.classList.remove("ld-on"), Math.max(0, 3100 - performance.now()));
      // úvod stránky: krátké projetí náčrt → vizualizace, ať je jasné, že to jde
      uvod.add(() => {
        if (!ha) return;
        const st = { p: 100 };
        gsap.timeline()
          .to(st, { p: 34, duration: 1.1, ease: IO, onUpdate: () => hx(st.p) }, 0.2)
          .to(st, { p: 100, duration: 1, ease: IO, onUpdate: () => hx(st.p, st.p > 99 ? 0 : 1) }, 1.9);
      });
      uvod.play();


      // nadpisy po řádcích
      $$(".sp").forEach((h) => {
        const s = SplitText.create(h, { type: "lines", mask: "lines", linesClass: "ln" });
        gsap.from(s.lines, { yPercent: 105, duration: 0.9, ease: E, stagger: 0.08, scrollTrigger: { trigger: h, start: "top 88%", once: true } });
      });

      // velké „Od náčrtu k vašemu domu" – při scrollu ztmavne a zase zesvětlá
      $$(".big__h span").forEach((s, i) => {
        gsap.fromTo(s, { color: "#B9B7B2" }, { color: "#1F2224", ease: "none", scrollTrigger: { trigger: ".big", start: `top ${70 - i * 8}%`, end: "center 50%", scrub: true } });
      });

      // axonometrie se kreslí
      $$(".iso").forEach((s) => {
        const p = $$<SVGPathElement>(".vs, circle", s);
        gsap.fromTo(p, { strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: IO, stagger: 0.1, scrollTrigger: { trigger: s, start: "top 85%", once: true } });
        gsap.from($$(".hd", s), { opacity: 0, duration: 0.6, delay: 0.9, scrollTrigger: { trigger: s, start: "top 85%", once: true } });
      });

      // situace: kusy se sjedou, pak kóty, pak značky (desktop připnuté, mobil jednorázově)
      const skladej = (svg: SVGSVGElement | null, scrub: boolean) => {
        if (!svg) return null;
        const tl = gsap.timeline({ defaults: { ease: scrub ? "none" : E } });
        $$<SVGGElement>(".pc", svg).forEach((g) => {
          tl.from(g, { x: Number(g.dataset.dx), y: Number(g.dataset.dy), rotation: Number(g.dataset.r), opacity: 0.2, svgOrigin: "485 285", duration: 1 }, Math.random() * 0.25);
        });
        tl.from($$(".plot", svg), { opacity: 0, duration: 0.5, stagger: 0.02 }, 0.4)
          .from($$(".dims > *", svg), { opacity: 0, duration: 0.4, stagger: 0.02 }, 1.2)
          .from($$(".mks > g", svg), { scale: 0, transformOrigin: "50% 50%", duration: 0.35, stagger: 0.04, ease: "back.out(2)" }, 1.6);
        return tl;
      };
      const kroky = (tl: gsap.core.Timeline) => {
        const b = $(".note__b"); const texty: string[] = JSON.parse(b?.dataset.steps || "[]");
        if (!b || texty.length < 3) return;
        let k = -1;
        tl.eventCallback("onUpdate", () => {
          const t = tl.time(), n = t < 1.1 ? 0 : t < 1.6 ? 1 : 2;
          if (n !== k) { k = n; b.textContent = texty[n]; }
        });
      };
      mm.add("(min-width: 721px)", () => {
        const tl = skladej($<SVGSVGElement>("#s1"), true);
        if (!tl) return;
        kroky(tl);
        tl.from($$(".srows li"), { x: 40, opacity: 0, duration: 0.3, stagger: 0.06 }, 1.7);
        ScrollTrigger.create({ animation: tl, trigger: ".map", start: "top 58px", end: "+=1300", pin: true, scrub: 0.6, anticipatePin: 1 });
      });
      mm.add("(max-width: 720px)", () => {
        const tl = skladej($<SVGSVGElement>("#s2"), false);
        if (!tl) return;
        tl.duration(2.2).pause();
        ScrollTrigger.create({ trigger: "#s2", start: "top 75%", once: true, onEnter: () => tl.play() });
      });

      // půdorysy: obývák se „vylije", karta přijede
      $$(".hs__row").forEach((r) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: r, start: "top 70%", once: true } });
        tl.from($(".sheet", r), { y: 30, opacity: 0, duration: 0.7, ease: E })
          .from($$(".pour", r), { scaleY: 0, duration: 1.1, ease: "power2.inOut" }, 0.3)
          .from($$(".hc, .chk", r), { x: 60, opacity: 0, duration: 0.7, ease: E }, 0.7);
      });

      // kroky prohlídky: oranžová linka se natáhne, lišta vyjede
      $$(".step").forEach((s, i) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: s, start: "top 72%", once: true } });
        tl.from($(".step__ln", s), { scaleX: 0, duration: 0.9, ease: IO })
          .from($(".step__bar", s), { xPercent: i % 2 ? -12 : 12, opacity: 0, duration: 0.7, ease: E }, 0.35)
          .from($(".step__a > *", s), { y: 24, opacity: 0, duration: 0.8, ease: E }, 0);
        const rt = $<SVGPathElement>(".route", s);
        if (rt) tl.fromTo(rt, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: "none" }, 0.3);
      });

      // lokalita: tvary koláže se posouvají s náčrtem
      mm.add("(min-width: 721px)", () => {
        gsap.to(".lok .cir", { yPercent: 18, ease: "none", scrollTrigger: { trigger: ".lok", start: "top bottom", end: "bottom top", scrub: true } });
        gsap.to(".lok .bar", { yPercent: -10, ease: "none", scrollTrigger: { trigger: ".lok", start: "top bottom", end: "bottom top", scrub: true } });
        gsap.to(".intro .sun", { yPercent: 14, ease: "none", scrollTrigger: { trigger: ".intro", start: "top bottom", end: "bottom top", scrub: true } });
      });
      gsap.from(".lok .cir", { scale: 0.4, opacity: 0, duration: 1, ease: E, scrollTrigger: { trigger: ".lok", start: "top 75%", once: true } });
      gsap.from(".lok .bar", { scaleY: 0, transformOrigin: "50% 0%", duration: 1, ease: E, scrollTrigger: { trigger: ".lok", start: "top 75%", once: true } });
      gsap.from(".intro .sun", { yPercent: 40, opacity: 0, duration: 1.1, ease: E, scrollTrigger: { trigger: ".intro", start: "top 75%", once: true } });

      // vizualizace: posuvník při příjezdu jednou projede
      if (vw) {
        const st = { p: 90 };
        gsap.to(st, { p: 48, duration: 1.4, ease: IO, onUpdate: () => nastav(st.p), scrollTrigger: { trigger: vw, start: "top 65%", once: true } });
      }

      // počty v panelu situace
      $$(".srows b").forEach((b) => {
        const t = b.textContent || ""; const m = /^\d+$/.test(t) ? Number(t) : null;
        if (m === null) return;
        const o = { v: 0 };
        gsap.to(o, { v: m, duration: 1, ease: E, onUpdate: () => { b.textContent = String(Math.round(o.v)); }, scrollTrigger: { trigger: b, start: "top 90%", once: true } });
      });

      // patička: obrysové BLATEC se dokreslí
      const wt = $<SVGTextElement>(".wmt");
      if (wt) gsap.fromTo(wt, { strokeDasharray: 2600, strokeDashoffset: 2600 }, { strokeDashoffset: 0, duration: 2.4, ease: IO, scrollTrigger: { trigger: ".ft__wm", start: "top 85%", once: true } });
      gsap.from(".wm .cross", { opacity: 0, duration: 0.6, delay: 0.4, scrollTrigger: { trigger: ".ft__wm", start: "top 85%", once: true } });

      // hlavička: tlačítko Prohlídka v hlavičce ustoupí, když je na obrazovce velké CTA
      const cta = $("#prohlidka"), mo = $(".hd__mo");
      if (cta && mo) ScrollTrigger.create({ trigger: cta, start: "top bottom", end: "bottom top", onToggle: (s) => gsap.to(mo, { autoAlpha: s.isActive ? 0 : 1, duration: 0.25 }) });

      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      zrus = () => { mm.revert(); gsap.ticker.remove(tick); lenis.destroy(); ScrollTrigger.getAll().forEach((t) => t.kill()); };
    };
    // GSAP a Lenis se načtou až po načtení stránky, aby nebrzdily první vykreslení
    const idle = () => ("requestIdleCallback" in window ? (window as Window & typeof globalThis).requestIdleCallback(() => start(), { timeout: 1200 }) : setTimeout(start, 300));
    if (document.readyState === "complete") idle(); else window.addEventListener("load", idle, { once: true });
    return () => { zrus(); off.forEach((f) => f()); };
  }, []);
  return null;
}
