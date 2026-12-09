"use client";
// Interakce a pohyb nové verze. Prodejní část (filtr, detail, poptávka) funguje hned a bez animací;
// GSAP, ScrollTrigger, SplitText a Lenis se načtou až po načtení stránky.
import { useEffect } from "react";

type DumData = { id: number; typ: "patrovy" | "prizemni"; label: string; disp: string; plocha: string; pozemek: number; cena: string; zahrada: string; stav: "volny" | "rezervace" | "prodany" };

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll(s)) as T[];
const nr = (id: number) => String(id).padStart(2, "0");
const IMG = "/nova-verze/img/";
const GAL: Record<string, [string, string][]> = {
  patrovy: [["ulice", "Patrový dům s krytým stáním"], ["vstup", "Vstup do patrového domu"]],
  prizemni: [["typb", "Přízemní dům s dřevěným obkladem"], ["terasa", "Zahrada s terasou u přízemního domu"]],
};
const KLIC = "blatec-poptavka";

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
    const data: DumData[] = JSON.parse($("#domy-data")?.textContent || "[]");
    const dum = (id: number) => data.find((d) => d.id === id);
    let lenis: { scrollTo: (t: Element | number, o?: object) => void; stop: () => void; start: () => void } | null = null;
    const jedNa = (sel: string) => {
      const t = $(sel);
      if (!t) return;
      if (lenis) lenis.scrollTo(t, { offset: -64, duration: 1.2 });
      else window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 64, behavior: calm ? "auto" : "smooth" });
    };

    /* ---------- náčrt → vizualizace: spustí se, když je obrázek na obrazovce ---------- */
    const zapni = (el: Element) => el.classList.add("is-on");
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); zapni(e.target); } }), { threshold: 0.35 });
    const hero = $(".pm--hero");
    $$("[data-pm]").forEach((p) => { if (p !== hero) io.observe(p); });
    if (hero) {
      const cekej = html.classList.contains("ld-on") ? Math.max(0, 2700 - performance.now()) : 450;
      const t = setTimeout(() => zapni(hero), cekej);
      off.push(() => clearTimeout(t));
    }
    off.push(() => io.disconnect());

    /* ---------- mobilní menu ---------- */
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
    on(window, "resize", () => { if (innerWidth > 1023) menuStav(false); });

    /* ---------- výběr do poptávky ---------- */
    let vyber: number[] = [];
    try { vyber = JSON.parse(localStorage.getItem(KLIC) || "[]").filter((id: number) => dum(id)?.stav === "volny"); } catch { /* bez úložiště */ }
    const uloz = () => { try { localStorage.setItem(KLIC, JSON.stringify(vyber)); } catch { /* nic */ } };
    const tray = $("[data-tray]");
    let trayT = 0;
    const dd = $<HTMLDialogElement>("[data-dd]");
    let ddId = 0, ddVraceni: HTMLElement | null = null;
    const ddTlacitko = () => {
      if (!dd || !ddId) return;
      const b = $<HTMLButtonElement>("[data-dd-pridat]", dd), t = $("[data-dd-pridat-t]", dd), d = dum(ddId)!;
      if (!b || !t) return;
      const volny = d.stav === "volny", je = vyber.includes(ddId);
      b.disabled = !volny;
      b.setAttribute("aria-pressed", String(je));
      t.textContent = !volny ? (d.stav === "rezervace" ? "DŮM JE V REZERVACI" : "DŮM JE PRODANÝ") : je ? "✓ V POPTÁVCE" : "+ PŘIDAT DO POPTÁVKY";
    };
    const vykresli = (bump = false) => {
      vyber.sort((a, b) => a - b);
      $$<HTMLButtonElement>("[data-pridat]").forEach((b) => b.setAttribute("aria-pressed", String(vyber.includes(Number(b.dataset.pridat)))));
      $$(".situ .mk[data-id]").forEach((m) => m.classList.toggle("is-vyb", vyber.includes(Number(m.dataset.id))));
      $$("[data-pocet]").forEach((p) => { p.textContent = String(vyber.length); if (bump) { p.classList.remove("is-bump"); void p.offsetWidth; p.classList.add("is-bump"); } });
      const td = $("[data-tray-domy]");
      if (td) td.textContent = vyber.length ? (vyber.length === 1 ? "Dům " : "Domy ") + vyber.map(nr).join(", ") : "";
      if (tray) {
        clearTimeout(trayT);
        if (vyber.length) { tray.hidden = false; tray.classList.remove("is-out"); }
        else if (!tray.hidden) { tray.classList.add("is-out"); trayT = window.setTimeout(() => { tray.hidden = true; tray.classList.remove("is-out"); }, 320); }
      }
      const chips = $("[data-chips]"), prazdne = $("[data-prazdne]"), inp = $<HTMLInputElement>('.fm input[name="domy"]');
      if (chips) chips.innerHTML = vyber.map((id) => { const d = dum(id)!; return `<li>Dům ${nr(id)} · ${d.label} ${d.disp}<button type="button" data-odebrat="${id}" aria-label="Odebrat dům č. ${id} z poptávky">✕</button></li>`; }).join("");
      if (prazdne) prazdne.hidden = vyber.length > 0;
      if (inp) inp.value = vyber.join(",");
      ddTlacitko();
    };
    const prepni = (id: number, chci?: boolean) => {
      if (dum(id)?.stav !== "volny") return;
      const je = vyber.includes(id);
      const nove = chci ?? !je;
      if (nove === je) return;
      vyber = nove ? [...vyber, id] : vyber.filter((x) => x !== id);
      uloz(); vykresli(true);
    };

    /* ---------- filtr domů ---------- */
    let typ = "vse";
    const jenVolne = $<HTMLInputElement>("[data-jen-volne]");
    const filtruj = () => {
      let n = 0;
      $$<HTMLLIElement>(".hk").forEach((k) => {
        const ok = (typ === "vse" || k.dataset.typ === typ) && (!jenVolne?.checked || k.dataset.stav === "volny");
        k.hidden = !ok; if (ok) n++;
        $$(`.situ .mk[data-id="${k.dataset.id}"]`).forEach((m) => m.classList.toggle("is-dim", !ok));
      });
      const z = $("[data-zobrazeno]"); if (z) z.textContent = String(n);
      $$<HTMLButtonElement>(".fl__b").forEach((b) => { const a = b.dataset.typ === typ; b.classList.toggle("is-on", a); b.setAttribute("aria-pressed", String(a)); });
    };
    const nastavFiltr = (t: string, volne = false) => { typ = t; if (volne && jenVolne) jenVolne.checked = true; filtruj(); };
    $$<HTMLButtonElement>(".fl__b").forEach((b) => on(b, "click", () => nastavFiltr(b.dataset.typ || "vse")));
    on(jenVolne, "change", filtruj);

    /* ---------- detail domu ---------- */
    const pmHtml = (n: string, alt: string) => `<div class="pm" data-pm><img class="pm__sk" src="${IMG}${n}-sk-1600.webp" srcset="${IMG}${n}-sk-800.webp 800w, ${IMG}${n}-sk-1600.webp 1600w" sizes="(max-width:780px) 100vw, 780px" width="1600" height="900" alt="" aria-hidden="true"><img class="pm__ph" src="${IMG}${n}-1600.webp" srcset="${IMG}${n}-800.webp 800w, ${IMG}${n}-1600.webp 1600w" sizes="(max-width:780px) 100vw, 780px" width="1600" height="900" alt="${alt}"><span class="pm__tag" aria-hidden="true"><b>NÁČRT</b><b>VIZUALIZACE</b></span></div>`;
    const ukazObr = (n: string, alt: string) => {
      const box = dd ? $("[data-dd-img]", dd) : null;
      if (!box) return;
      box.innerHTML = pmHtml(n, alt);
      const pm = $(".pm", box)!;
      const ph = $<HTMLImageElement>(".pm__ph", pm)!;
      const spust = () => setTimeout(() => zapni(pm), 120);
      if (ph.complete) spust(); else ph.addEventListener("load", spust, { once: true });
      $$<HTMLButtonElement>("[data-dd-thumbs] button", dd!).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.n === n)));
    };
    const vypln = (id: number) => {
      const d = dum(id);
      if (!d || !dd) return;
      ddId = id;
      $("[data-dd-stav]", dd)!.textContent = `${d.stav === "volny" ? "VOLNÝ" : d.stav === "rezervace" ? "REZERVACE" : "PRODÁNO"} · ${d.label.toUpperCase()} ${d.disp.toUpperCase()}`;
      $("[data-dd-t]", dd)!.textContent = `Dům č. ${nr(id)}`;
      const g = GAL[d.typ];
      $("[data-dd-thumbs]", dd)!.innerHTML = g.map(([n, a]) => `<button type="button" data-n="${n}" aria-label="${a}" aria-pressed="false"><img src="${IMG}${n}-800.webp" width="800" height="450" alt="" loading="lazy"></button>`).join("");
      $$<HTMLButtonElement>("[data-dd-thumbs] button", dd).forEach((b, i) => b.addEventListener("click", () => ukazObr(g[i][0], g[i][1])));
      ukazObr(g[0][0], g[0][1]);
      $("[data-dd-f]", dd)!.innerHTML = [
        ["Cena s pozemkem", d.cena, "dd__cena"], ["Dispozice", `${d.label} ${d.disp}`], ["Užitná plocha", `${d.plocha} m²`],
        ["Pozemek", `${d.pozemek} m²`], ["Zahrada", `na ${d.zahrada}`], ["Parkování", "2 stání u domu"],
      ].map(([a, b, c]) => `<div${c ? ` class="${c}"` : ""}><dt>${a}</dt><dd>${b}</dd></div>`).join("");
      const pl = $("[data-dd-pl]", dd)!, tpl = $<HTMLTemplateElement>(`#pl-${d.typ}`);
      pl.innerHTML = ""; if (tpl) pl.appendChild(tpl.content.cloneNode(true));
      pl.insertAdjacentHTML("beforeend", `<p class="tb"><b>${d.typ === "patrovy" ? "PŮDORYS PŘÍZEMÍ" : "PŮDORYS"}</b><span>${d.disp.toUpperCase()}</span><span>${d.plocha} M²</span><span>M 1:100</span></p>`);
      $<HTMLAnchorElement>("[data-dd-v6]", dd)!.href = `/v6/dum-${id}.html`;
      ddTlacitko();
    };
    const otevri = (id: number) => {
      if (!dd) return;
      vypln(id);
      if (!dd.open) {
        ddVraceni = document.activeElement as HTMLElement;
        dd.classList.remove("is-out");
        dd.showModal();
        lenis?.stop();
        dd.scrollTop = 0;
      }
    };
    const zavri = () => {
      if (!dd?.open) return;
      if (calm) { dd.close(); return; }
      dd.classList.add("is-out");
      setTimeout(() => { dd.close(); dd.classList.remove("is-out"); }, 300);
    };
    on(dd, "close", () => { lenis?.start(); ddVraceni?.focus?.({ preventScroll: true }); });
    on(dd, "cancel", (e: Event) => { e.preventDefault(); zavri(); });
    on(dd, "click", (e: MouseEvent) => { if (e.target === dd) zavri(); });
    on($("[data-dd-zavrit]"), "click", zavri);
    $$<HTMLButtonElement>("[data-dd-krok]").forEach((b) => on(b, "click", () => {
      const vid = $$<HTMLLIElement>(".hk:not([hidden])").map((k) => Number(k.dataset.id));
      const seznam = vid.includes(ddId) ? vid : data.map((d) => d.id);
      const i = seznam.indexOf(ddId), n = seznam[(i + Number(b.dataset.ddKrok) + seznam.length) % seznam.length];
      vypln(n); dd!.scrollTop = 0;
    }));
    on($("[data-dd-pridat]"), "click", () => prepni(ddId));
    on($("[data-dd-poptat]"), "click", (e: MouseEvent) => { e.preventDefault(); prepni(ddId, true); zavri(); setTimeout(() => jedNa("#poptavka"), 320); });

    /* ---------- kliknutí: přidat, odebrat, detail, filtr z typů ---------- */
    on(document, "click", (e: MouseEvent) => {
      const t = e.target as Element;
      const p = t.closest<HTMLElement>("[data-pridat]"); if (p) { prepni(Number(p.dataset.pridat)); return; }
      const o = t.closest<HTMLElement>("[data-odebrat]"); if (o) { prepni(Number(o.dataset.odebrat), false); return; }
      const d = t.closest<HTMLElement>("[data-detail]"); if (d) { otevri(Number(d.dataset.detail)); return; }
      const f = t.closest<HTMLElement>("[data-filtr]"); if (f) { nastavFiltr(f.dataset.filtr as string, true); jedNa("#domy"); }
    });

    /* ---------- situace ↔ karty ---------- */
    const zvyrazni = (id: number, ano: boolean) => {
      $$(`.situ .mk[data-id="${id}"]`).forEach((m) => m.classList.toggle("is-hl", ano));
      $(`.hk[data-id="${id}"]`)?.classList.toggle("is-hl", ano);
    };
    $$<HTMLLIElement>(".hk").forEach((k) => { const id = Number(k.dataset.id); on(k, "pointerenter", () => zvyrazni(id, true)); on(k, "pointerleave", () => zvyrazni(id, false)); });
    $$<SVGGElement>(".situ .mk[data-id]").forEach((m) => {
      const id = Number(m.dataset.id);
      on(m, "pointerenter", () => zvyrazni(id, true)); on(m, "pointerleave", () => zvyrazni(id, false));
      if (m.getAttribute("role") === "button") {
        on(m, "click", () => otevri(id));
        on(m, "keydown", (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); otevri(id); } });
      }
    });

    /* ---------- poptávkový formulář ---------- */
    const fm = $<HTMLFormElement>("[data-form]");
    on(fm, "submit", (e: SubmitEvent) => {
      e.preventDefault();
      if (!fm) return;
      const pole = ["jmeno", "telefon", "email"].map((n) => fm.elements.namedItem(n) as HTMLInputElement);
      let chyba = false;
      pole.forEach((p) => {
        const v = p.value.trim();
        const ok = v !== "" && (p.type !== "email" || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) && (p.name !== "telefon" || v.replace(/\D/g, "").length >= 9);
        p.setAttribute("aria-invalid", String(!ok)); if (!ok) chyba = true;
      });
      const err = $("[data-err]", fm);
      if (err) err.hidden = !chyba;
      if (chyba) { pole.find((p) => p.getAttribute("aria-invalid") === "true")?.focus(); return; }
      const ok = $("[data-ok]", fm);
      if (ok) { ok.hidden = false; ok.focus(); }
    });
    $$<HTMLInputElement>(".fm input").forEach((i) => on(i, "input", () => i.removeAttribute("aria-invalid")));

    // lišta s výběrem ustoupí, když je na obrazovce samotný formulář
    const popSek = $("#poptavka");
    if (popSek && tray) {
      const io2 = new IntersectionObserver(([e]) => tray.classList.toggle("is-skryto", e.isIntersecting), { rootMargin: "0px 0px -35% 0px" });
      io2.observe(popSek); off.push(() => io2.disconnect());
    }

    filtruj();
    vykresli();

    if (calm) { html.classList.remove("ld-on"); return () => off.forEach((f) => f()); }

    /* ---------- pohyb (GSAP) ---------- */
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

      const ln = new Lenis({ duration: 1.15, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), anchors: { offset: -64 } });
      lenis = ln;
      ln.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => ln.raf(t * 1000);
      gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
      if (dd?.open) ln.stop();
      const mm = gsap.matchMedia();
      const poLd = html.classList.contains("ld-on") ? Math.max(0, 2.9 - performance.now() / 1000) : 0.15;
      const stopLd = setTimeout(() => html.classList.remove("ld-on"), Math.max(0, 3100 - performance.now()));

      // nadpisy po řádcích
      $$(".sp").forEach((h) => {
        SplitText.create(h, {
          type: "lines", mask: "lines", linesClass: "ln", autoSplit: true,
          onSplit: (s) => gsap.from(s.lines, { yPercent: 105, duration: 1, ease: E, stagger: 0.08, scrollTrigger: { trigger: h, start: "top 88%", once: true } }),
        });
      });

      // kroky nákupu v úvodu najedou po náčrtu
      if (scrollY < 200) gsap.from(".jak li", { y: 24, opacity: 0, duration: 0.9, ease: E, stagger: 0.1, delay: poLd });

      // situace se složí z kusů, když k ní dojedete
      const skladej = (svg: SVGSVGElement | null) => {
        if (!svg) return null;
        const tl = gsap.timeline({ paused: true });
        $$<SVGGElement>(".pc", svg).forEach((g, i) => {
          tl.from(g, { x: Number(g.dataset.dx), y: Number(g.dataset.dy), rotation: Number(g.dataset.r), opacity: 0.15, svgOrigin: "485 285", duration: 1.1, ease: E }, (i % 7) * 0.04);
        });
        tl.from($$(".plot", svg), { opacity: 0, duration: 0.5, stagger: 0.02, ease: "none" }, 0.3)
          .from($$(".dims > *", svg), { opacity: 0, duration: 0.4, stagger: 0.012, ease: "none" }, 0.9)
          .from($$(".mks > g", svg), { scale: 0, transformOrigin: "50% 50%", duration: 0.4, stagger: 0.03, ease: "back.out(2.2)" }, 1.1);
        return tl;
      };
      mm.add("(min-width: 721px)", () => {
        const tl = skladej($<SVGSVGElement>("#s1"));
        if (tl) ScrollTrigger.create({ trigger: "#s1", start: "top 80%", once: true, onEnter: () => tl.play() });
        return () => { tl?.progress(1).kill(); };
      });
      mm.add("(max-width: 720px)", () => {
        const tl = skladej($<SVGSVGElement>("#s2"));
        const det = $<HTMLDetailsElement>(".map__m");
        const hraj = () => { if (det?.open) setTimeout(() => tl?.play(), 150); };
        det?.addEventListener("toggle", hraj);
        return () => { det?.removeEventListener("toggle", hraj); tl?.progress(1).kill(); };
      });

      // karty domů najíždějí postupně
      ScrollTrigger.batch(".hk", { start: "top 94%", once: true, onEnter: (els) => { gsap.from(els, { y: 26, opacity: 0, duration: 0.8, ease: E, stagger: 0.06 }); } });

      // typy domů: půdorys přijede a obývák se „vylije"
      $$(".typ").forEach((t) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: $(".typ__pl", t), start: "top 88%", once: true } });
        tl.from($(".typ__pl", t), { y: 30, opacity: 0, duration: 0.8, ease: E })
          .from($$(".pour", t), { scaleY: 0, transformOrigin: "50% 0%", duration: 1.2, ease: "power2.inOut" }, 0.3);
        gsap.from($$(".typ__f div", t), { y: 14, opacity: 0, duration: 0.6, ease: E, stagger: 0.05, scrollTrigger: { trigger: $(".typ__f", t), start: "top 90%", once: true } });
      });

      // koláže: tvar se objeví, obal jemně pluje
      gsap.from(".std .sun i", { scale: 0.55, opacity: 0, transformOrigin: "50% 60%", duration: 1.2, ease: E, scrollTrigger: { trigger: ".std", start: "top 75%", once: true } });
      gsap.from(".std .sun b", { y: -14, opacity: 0, duration: 0.6, stagger: 0.05, delay: 0.7, ease: "power2.in", scrollTrigger: { trigger: ".std", start: "top 75%", once: true } });
      gsap.from(".lok .cir", { scale: 0.5, opacity: 0, duration: 1.2, ease: E, scrollTrigger: { trigger: ".lok__art", start: "top 78%", once: true } });
      gsap.from(".lok .bar", { scaleY: 0, transformOrigin: "50% 0%", duration: 1.2, ease: E, scrollTrigger: { trigger: ".lok__art", start: "top 78%", once: true } });
      gsap.from(".kit li", { y: 16, opacity: 0, duration: 0.6, ease: E, stagger: 0.05, scrollTrigger: { trigger: ".kit", start: "top 88%", once: true } });
      gsap.from(".pop__k li", { y: 18, opacity: 0, duration: 0.7, ease: E, stagger: 0.08, scrollTrigger: { trigger: ".pop__k", start: "top 88%", once: true } });
      mm.add("(min-width: 1024px)", () => {
        gsap.to(".std .sun", { yPercent: 16, ease: "none", scrollTrigger: { trigger: ".std", start: "top bottom", end: "bottom top", scrub: true } });
        gsap.to(".lok .cir", { y: 60, ease: "none", scrollTrigger: { trigger: ".lok", start: "top bottom", end: "bottom top", scrub: true } });
        gsap.to(".lok .bar", { y: -40, ease: "none", scrollTrigger: { trigger: ".lok", start: "top bottom", end: "bottom top", scrub: true } });
      });

      // patička: obrysové BLATEC se dokreslí
      if ($(".wmt")) gsap.timeline({ scrollTrigger: { trigger: ".ft__wm", start: "top 88%", once: true } })
        .from(".wm .cross", { opacity: 0, duration: 0.5 })
        .fromTo(".wmt", { strokeDasharray: 2600, strokeDashoffset: 2600 }, { strokeDashoffset: 0, duration: 2.4, ease: IO }, 0.1);

      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      zrus = () => { clearTimeout(stopLd); mm.revert(); gsap.ticker.remove(tick); ln.destroy(); lenis = null; ScrollTrigger.getAll().forEach((t) => t.kill()); };
    };
    const idle = () => ("requestIdleCallback" in window ? window.requestIdleCallback(() => start(), { timeout: 1200 }) : setTimeout(start, 300));
    if (document.readyState === "complete") idle(); else on(window, "load", idle, { once: true });
    return () => { zruseno = true; zrus(); off.forEach((f) => f()); };
  }, []);
  return null;
}
