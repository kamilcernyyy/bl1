window.BLATEC={"houses":[{"id":1,"type":"patrovy","plot":612,"price":9890000,"status":"prodany","label":"Patrový","disp":"5+kk","area":142.6,"img":"entry","parking":"2 stání u domu","garden":"sever"},{"id":2,"type":"patrovy","plot":548,"price":9490000,"status":"volny","label":"Patrový","disp":"5+kk","area":142.6,"img":"entry","parking":"2 stání u domu","garden":"sever"},{"id":3,"type":"prizemni","plot":701,"price":8990000,"status":"rezervace","label":"Přízemní","disp":"4+kk","area":118.4,"img":"bungalow","parking":"2 stání u domu","garden":"sever"},{"id":4,"type":"prizemni","plot":655,"price":8790000,"status":"volny","label":"Přízemní","disp":"4+kk","area":118.4,"img":"bungalow","parking":"2 stání u domu","garden":"sever"},{"id":5,"type":"patrovy","plot":532,"price":9390000,"status":"prodany","label":"Patrový","disp":"5+kk","area":142.6,"img":"entry","parking":"2 stání u domu","garden":"sever"},{"id":6,"type":"patrovy","plot":529,"price":null,"status":"volny","label":"Patrový","disp":"5+kk","area":142.6,"img":"entry","parking":"2 stání u domu","garden":"sever"},{"id":7,"type":"prizemni","plot":640,"price":null,"status":"volny","label":"Přízemní","disp":"4+kk","area":118.4,"img":"bungalow","parking":"2 stání u domu","garden":"sever"},{"id":8,"type":"patrovy","plot":590,"price":9690000,"status":"volny","label":"Patrový","disp":"5+kk","area":142.6,"img":"entry","parking":"2 stání u domu","garden":"jih"},{"id":9,"type":"prizemni","plot":684,"price":8990000,"status":"volny","label":"Přízemní","disp":"4+kk","area":118.4,"img":"bungalow","parking":"2 stání u domu","garden":"jih"},{"id":10,"type":"patrovy","plot":541,"price":9490000,"status":"rezervace","label":"Patrový","disp":"5+kk","area":142.6,"img":"entry","parking":"2 stání u domu","garden":"jih"},{"id":11,"type":"patrovy","plot":538,"price":9490000,"status":"volny","label":"Patrový","disp":"5+kk","area":142.6,"img":"entry","parking":"2 stání u domu","garden":"jih"},{"id":12,"type":"prizemni","plot":662,"price":null,"status":"volny","label":"Přízemní","disp":"4+kk","area":118.4,"img":"bungalow","parking":"2 stání u domu","garden":"jih"},{"id":13,"type":"patrovy","plot":575,"price":null,"status":"volny","label":"Patrový","disp":"5+kk","area":142.6,"img":"entry","parking":"2 stání u domu","garden":"jih"},{"id":14,"type":"prizemni","plot":728,"price":9190000,"status":"volny","label":"Přízemní","disp":"4+kk","area":118.4,"img":"bungalow","parking":"2 stání u domu","garden":"jih"}],"travel":[{"place":"Centrum Olomouce","note":"práce, úřady, kultura","km":8,"auto":15,"vlak":20,"kolo":30},{"place":"Fakultní nemocnice Olomouc","note":"nejbližší velká nemocnice","km":9,"auto":15,"vlak":30,"kolo":35},{"place":"Olomouc, hlavní nádraží","note":"rychlíky do Prahy a Brna","km":9,"auto":15,"vlak":12,"kolo":35},{"place":"Prostějov","note":"druhé nejbližší město","km":14,"auto":20,"vlak":15,"kolo":50},{"place":"Dálnice D46","note":"směr Prostějov a Brno","km":6,"auto":10,"vlak":null,"kolo":null}],"status":{"volny":"volný","rezervace":"rezervace","prodany":"prodaný"},"alt":{"entry":"HP DOMY Blatec – Vstup s kamenným obkladem","bungalow":"HP DOMY Blatec – Přízemní dům s dřevěným obkladem","carport":"HP DOMY Blatec – Patrový dům a kryté stání"}};
/* Blatec v4. Everything works without animation; GSAP + ScrollTrigger only move photographs. */
(() => {
  const q = (s, r = document) => r.querySelector(s), qa = (s, r = document) => [...r.querySelectorAll(s)];
  const D = window.BLATEC, root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover:none)').matches;
  const ST = D.status, H = id => D.houses.find(h => h.id === +id), num = v => String(v).replace('.', ',');
  const price = h => h.status === 'prodany' ? 'Prodáno' : h.price ? h.price.toLocaleString('cs-CZ') + ' Kč' : 'Na dotaz';
  /* dialogs: focus stays inside, Escape closes, focus returns */
  let open = null, back = null;
  const show = el => { back = document.activeElement; open = el; el.classList.add('on'); root.style.overflow = 'hidden'; (q('[data-first]', el) || q('button,a', el)).focus(); };
  const hide = () => { if (!open) return; open.classList.remove('on'); open = null; root.style.overflow = ''; back && back.focus({ preventScroll: true }); };
  addEventListener('keydown', e => { if (!open) return; if (e.key === 'Escape') return hide(); if (e.key !== 'Tab') return;
    const f = qa('a[href],button:not([disabled])', open).filter(x => x.offsetParent), a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
  qa('[data-close]').forEach(b => b.addEventListener('click', hide));
  q('[data-menu]').addEventListener('click', () => show(q('#menu')));
  /* visit: every action leads to the form on the same page and carries the house number */
  const form = q('#visit'), vis = q('[data-vis]'), VD = vis ? JSON.parse(vis.dataset.vis) : {};
  /* the visit block follows the chosen house: picture, title block, heading and button */
  const showH = id => { if (!vis) return; const d = VD[id] || VD[0], im = q('.vis__p img', vis), hr = q('[role=radiogroup][aria-labelledby=l-house]', vis);
    if (im.getAttribute('src') !== d.s) { im.style.opacity = 0; const n = new Image(); n.srcset = d.ss; n.sizes = im.sizes; n.src = d.s; const sw = () => { im.srcset = d.ss; im.src = d.s; im.alt = d.a; im.style.opacity = ''; }; n.decode ? n.decode().then(sw, sw) : (n.onload = sw); }
    q('.vtb', vis).innerHTML = d.t.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    q('#vis-t').textContent = id ? `Prohlídka domu ${id}` : vis.dataset.t0; q('[data-ct]', vis).textContent = id ? `Domluvit prohlídku domu ${id}` : 'Domluvit prohlídku';
    q('.vis__chg', vis).hidden = !id; if (id) hr.hidden = true; };
  const pick = id => { const r = form && id && q(`input[name=house][value="${id}"]`, form); if (r) { r.checked = true; showH(id); } };
  if (form) { qa('input[name=house]', form).forEach(r => r.addEventListener('change', () => { if (r.value) showH(r.value); })); const ch = q('[data-chg]'); ch && ch.addEventListener('click', () => { const hr = q('[role=radiogroup][aria-labelledby=l-house]', form); hr.hidden = false; (q('input[name=house]:checked', hr) || q('input', hr)).focus(); }); }
  document.addEventListener('click', e => { const a = e.target.closest('a[href="#prohlidka"]'); if (!a) return; hide(); pick(a.dataset.house); });
  const m = location.hash.match(/^#dum-(\d+)$/); if (m && form && form.dataset.page === 'kontakt') { pick(m[1]); }
  if (form) {
    const bad = (el, msg) => { const f = el.closest('.f,.agree'); let s = q('small', f); f.classList.toggle('er', !!msg); el.toggleAttribute('aria-invalid', !!msg);
      if (msg) { if (!s) { s = document.createElement('small'); s.id = 'e-' + el.name; f.append(s); el.setAttribute('aria-describedby', s.id); } s.textContent = msg; } else if (s) { s.remove(); el.removeAttribute('aria-describedby'); } return !!msg; };
    form.addEventListener('submit', e => { e.preventDefault(); const v = n => form[n].value.trim();
      const errs = [['name', v('name').length < 2 && 'Vyplňte jméno'], ['tel', v('tel').replace(/\D/g, '').length < 9 && 'Zadejte telefon, alespoň 9 číslic'],].filter(([n, msg]) => bad(form[n], msg));
      if (errs.length) return form[errs[0][0]].focus();
      /* MÍSTO PRO NAPOJENÍ: sem přijde odeslání na e-mail nebo CRM. Zatím se nikam nic neposílá. */
      const done = q('#done');
      q('[data-d-house]').textContent = v('house') ? 'Dům ' + v('house') : 'zatím nevybraný'; q('[data-d-part]').textContent = q('[name=part]:checked', form).value; q('[data-d-name]').textContent = v('name') + ', ' + v('tel');
      form.hidden = true; done.hidden = false; q('h2', done).focus(); });
  }
  /* situation + card + table */
  const card = q('[data-card]');
  if (card) {
    const go = id => { const h = H(id); qa('.sit .house,.tb tbody tr').forEach(e => e.classList.toggle('on', e.dataset.id == id)); qa('.sit .house').forEach(e => e.setAttribute('aria-pressed', e.dataset.id == id));
      const i = q('img', card), pic = card.dataset[h.type]; if (i.dataset.k !== pic) { i.dataset.k = pic; i.removeAttribute('srcset'); i.src = `img/${pic}-800.webp`; i.alt = D.alt[pic]; }
      const t = { n: 'Dům ' + id, c: price(h), t: h.label + ' ' + h.disp, a: num(h.area) + ' m²', p: h.plot + ' m²' }; for (const k in t) q(`[data-${k}]`, card).textContent = t[k];
      const s = q('[data-st]', card); s.className = 'st st--' + h.status; s.textContent = ST[h.status]; const b = q('.cta', card); b.hidden = h.status === 'prodany'; b.dataset.house = id; b.textContent = 'Domluvit prohlídku domu ' + id; q('.lnk', card).href = `dum-${id}.html`; };
    qa('.sit .house').forEach(g => { const id = g.dataset.id; g.addEventListener('focus', () => go(id)); g.addEventListener('click', () => go(id)); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); (q('.cta:not([hidden])', card) || q('.lnk', card)).focus(); } }); });
    go(q('.cta', card).dataset.house);
    
    /* phones: while the plan is on screen its card is the bottom sheet, the action bar steps aside */
  }
  const hdr = q('.top'), solid = () => hdr.classList.toggle('sc', scrollY > 8); addEventListener('scroll', solid, { passive: true }); solid();
  /* phones: the plan is turned a quarter; its numbers are turned back with an SVG rotation (CSS transforms on SVG groups are unreliable in Safari) */
  const mq = matchMedia('(max-width:760px)'), up = () => qa('.pl .pin').forEach(g => { const c = q('circle', g), t = q('text', g); mq.matches ? t.setAttribute('transform', `rotate(-90 ${c.getAttribute('cx')} ${c.getAttribute('cy')})`) : t.removeAttribute('transform'); });
  up(); mq.addEventListener ? mq.addEventListener('change', up) : mq.addListener(up);
  /* home tabs (types of houses): arrow keys move, click selects */
  qa('.nt').forEach(t => { const B = qa('[role=tab]', t), P = qa('[role=tabpanel]', t); const sel = k => { B.forEach((b, j) => { b.setAttribute('aria-selected', j === k); b.tabIndex = j === k ? 0 : -1; }); P.forEach((p, j) => p.hidden = j !== k); };
    B.forEach((b, k) => { b.addEventListener('click', () => sel(k)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = (k + d + B.length) % B.length; sel(n); B[n].focus(); } }); }); });
  /* the map is there at once as a small blurred copy; the sharp photograph fades in over it as soon as it is decoded */
  qa('.plan').forEach(p => { const pic = new Image(), ok = () => p.classList.add('ok'); pic.src = q('.aer', p).getAttribute('href'); (pic.decode ? pic.decode() : Promise.reject()).then(ok, () => { pic.complete ? ok() : (pic.onload = pic.onerror = ok); }); });
  /* never two identical calls to action on screen: while a block with its own „Domluvit prohlídku“ is in view,
     the phone action bar slides away and the header button steps back */
  if (window.IntersectionObserver) {
    const watch = (sel, cls, margin) => { const els = qa(sel); if (!els.length) return; const on = new Set();
      const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? on.add(e.target) : on.delete(e.target)); root.classList.toggle(cls, on.size > 0); }, { rootMargin: margin });
      els.forEach(el => io.observe(el)); };
    watch('.nh__a, .dh__a, .sit, .vis, .menu__b, .ph1 .act, .hero .act', 'cta-in', '0px 0px -60px 0px');
    watch('.nh__a, .dh__a, .vis__f .cta, .card .cta', 'cta-top', '-80px 0px 0px 0px');
  }
  /* toast, favourites, compare, filters */
  const toast = q('#toast'); let tt; const say = t => { toast.textContent = t; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 3500); };
  qa('[data-pdf]').forEach(b => b.addEventListener('click', () => say(b.dataset.pdf === 'standardy' ? 'PDF se standardy doplníme po dodání podkladů' : `PDF karta domu ${b.dataset.pdf} bude k dispozici po dodání podkladů`)));
  let fav = []; try { fav = JSON.parse(localStorage.getItem('blatec-favs') || '[]').filter(H); } catch (_) {}
  const paint = () => { qa('[data-fav]').forEach(b => { const on = fav.includes(+b.dataset.fav); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', `${on ? 'Odebrat' : 'Uložit'} dům ${b.dataset.fav}`); const t = q('span', b); if (t) t.textContent = on ? 'Uloženo' : 'Uložit dům'; }); qa('[data-f=fav]').forEach(c => { c.hidden = !fav.length; q('sup', c).textContent = fav.length; }); };
  const flt = f => { qa('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f)); let n = 0; qa('.tb tbody tr').forEach(r => { const h = H(r.dataset.id), v = f === 'all' || (f === 'fav' ? fav.includes(h.id) : h.status === f || h.type === f); r.hidden = !v; n += v; const g = q(`.sit .house[data-id="${h.id}"]`); g && g.classList.toggle('dim', !v); }); q('[data-count]').textContent = n + (n === 1 ? ' dům' : n > 1 && n < 5 ? ' domy' : ' domů'); };
  qa('[data-f]').forEach(b => b.addEventListener('click', () => flt(b.dataset.f)));
  qa('[data-fav]').forEach(b => b.addEventListener('click', () => { const id = +b.dataset.fav, i = fav.indexOf(id); i < 0 ? fav.push(id) : fav.splice(i, 1); try { localStorage.setItem('blatec-favs', JSON.stringify(fav)); } catch (_) {} paint(); const on = q('[data-f=fav][aria-pressed=true]'); if (on) flt(fav.length ? 'fav' : 'all'); say(i < 0 ? `Dům ${id} uložen. Najdete ho v nabídce pod „Uložené“.` : `Dům ${id} odebrán z uložených`); }));
  paint(); if (q('[data-f]')) { const f = { '#volne': 'volny', '#patrove': 'patrovy', '#prizemni': 'prizemni', '#oblibene': 'fav' }[location.hash]; if (f && (f !== 'fav' || fav.length)) flt(f); }
  const tray = q('#tray'); let cmp = [];
  if (tray) { const upd = () => { tray.classList.toggle('on', !!cmp.length); q('span', tray).textContent = cmp.map(i => 'Dům ' + i).join(', '); q('[data-cmp-go]').disabled = cmp.length < 2; qa('[data-cmp]').forEach(b => b.setAttribute('aria-pressed', cmp.includes(+b.dataset.cmp))); };
    qa('[data-cmp]').forEach(b => b.addEventListener('click', () => { const id = +b.dataset.cmp, i = cmp.indexOf(id); if (i > -1) cmp.splice(i, 1); else if (cmp.length > 2) return say('Porovnat můžete nejvýš 3 domy'); else cmp.push(id); upd(); }));
    q('[data-cmp-x]').addEventListener('click', () => { cmp = []; upd(); });
    q('[data-cmp-go]').addEventListener('click', () => { const L = cmp.map(H), R = [['Typ', h => h.label], ['Dispozice', h => h.disp], ['Užitná plocha', h => num(h.area) + ' m²', h => h.area], ['Pozemek', h => h.plot + ' m²', h => h.plot], ['Zahrada', h => 'na ' + h.garden], ['Parkování', h => h.parking], ['Cena', price, h => h.status !== 'prodany' && h.price ? -h.price : -Infinity], ['Stav', h => `<span class="st st--${h.status}">${ST[h.status]}</span>`]];
      q('#cmp-b').innerHTML = `<table class="cmp"><thead><tr><th></th>${L.map(h => `<th scope="col">Dům ${h.id}</th>`).join('')}</tr></thead><tbody>${R.map(([n, f, v]) => { const x = v && L.map(v), t = x && Math.max(...x), k = x && isFinite(t) && x.filter(y => y === t).length === 1 ? x.indexOf(t) : -1; return `<tr><th scope="row">${n}</th>${L.map((h, i) => `<td${i === k ? ' class="best"' : ''}>${f(h)}</td>`).join('')}</tr>`; }).join('')}<tr><th></th>${L.map(h => `<td><a class="lnk" href="dum-${h.id}.html">Detail domu ${h.id}</a></td>`).join('')}</tr></tbody></table>`; show(q('#cmp')); }); }
  /* tabs, travel modes, gallery filter, lightbox, watch form */
  qa('[data-ft]').forEach(b => b.addEventListener('click', () => { qa('[data-ft]').forEach(x => x.setAttribute('aria-pressed', x === b)); qa('[data-fl]').forEach(x => x.toggleAttribute('hidden', x.dataset.fl !== b.dataset.ft)); }));
  qa('[data-mode]').forEach(b => b.addEventListener('click', () => { qa('[data-mode]').forEach(x => x.setAttribute('aria-pressed', x === b)); qa('[data-t-row]').forEach(li => { const v = D.travel[li.dataset.tRow][b.dataset.mode]; q('b[data-min]', li).textContent = v == null ? '–' : v; }); }));
  qa('[data-g]').forEach(b => b.addEventListener('click', () => { qa('[data-g]').forEach(x => x.setAttribute('aria-pressed', x === b)); qa('[data-tags]').forEach(i => { i.hidden = b.dataset.g !== 'all' && !i.dataset.tags.split(' ').includes(b.dataset.g); }); window.ScrollTrigger && ScrollTrigger.refresh(); }));
  const lb = q('#lbx'); let L = [], k = 0; const at = i => { k = (i + L.length) % L.length; const b = L[k], im = q('img', lb); im.src = b.src; im.alt = b.alt; q('[data-lc]').textContent = b.cap; q('[data-ln]').textContent = `${k + 1} / ${L.length}`; };
  qa('[data-zoom]').forEach(b => b.addEventListener('click', () => { const V = qa('[data-zoom]').filter(x => x.offsetParent); L = V.map(x => ({ src: x.dataset.src, cap: x.dataset.cap, alt: q('img', x).alt })); at(V.indexOf(b)); show(lb); }));
  qa('[data-int]').forEach(b => b.addEventListener('click', () => { L = JSON.parse(b.dataset.int); at(0); show(lb); }));
  /* house gallery: one large picture, arrows, thumbnails, swipe; the picture opens the lightbox at the same photo */
  qa('.dg').forEach(g => { const P = JSON.parse(g.dataset.g), im = q('.dg__m img', g), n = q('.dg__n', g), T = qa('.dg__t button', g); let c = 0;
    const set = j => { c = (j + P.length) % P.length; const d = P[c]; im.style.opacity = .35; const pre = new Image(); pre.srcset = d.ss; pre.sizes = im.sizes; pre.src = d.s; const sw = () => { im.srcset = d.ss; im.src = d.s; im.alt = d.a; im.style.opacity = ''; }; pre.decode ? pre.decode().then(sw, sw) : (pre.onload = sw);
      n.textContent = `${c + 1} / ${P.length}`; T.forEach((t, k) => t.setAttribute('aria-current', k === c)); };
    qa('[data-gs]', g).forEach(b => b.addEventListener('click', () => set(c + +b.dataset.gs))); T.forEach(t => t.addEventListener('click', () => set(+t.dataset.k)));
    q('[data-gz]', g).addEventListener('click', () => { L = P.map(d => ({ src: d.z, cap: d.c, alt: d.a })); at(c); show(lb); });
    let x0 = null; const m = q('.dg__m', g); m.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') x0 = e.clientX; }); m.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) { set(c + (dx < 0 ? 1 : -1)); m.dataset.sw = 1; setTimeout(() => delete m.dataset.sw, 50); } });
    q('[data-gz]', g).addEventListener('click', e => { if (m.dataset.sw) e.stopImmediatePropagation(); }, true); });
  q('[data-lp]').addEventListener('click', () => at(k - 1)); q('[data-lx]').addEventListener('click', () => at(k + 1));
  addEventListener('keydown', e => { if (open !== lb) return; if (e.key === 'ArrowRight') at(k + 1); if (e.key === 'ArrowLeft') at(k - 1); });
  let tx; lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true }); lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) at(k + (d < 0 ? 1 : -1)); });
  qa('[data-wd]').forEach(w => { qa('[data-wt]', w).forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));
    w.addEventListener('submit', e => { e.preventDefault(); const T = qa('[data-wt][aria-pressed=true]', w), em = w.email.value.trim(); if (!T.length) return say('Vyberte, co máme hlídat'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { say('Zadejte e-mail ve tvaru jmeno@domena.cz'); return w.email.focus(); } if (!w.ok.checked) { say('Potvrďte prosím souhlas se zasíláním'); return w.ok.focus(); }
      q('[data-wm]', w).textContent = `Na ${em} vám napíšeme: ${T.map(t => t.textContent.toLowerCase()).join(', ')}.`; q('[data-wb]', w).hidden = true; q('[data-wdone]', w).hidden = false; }); });
  /* ---------- motion: architectural, calm, short. GSAP + ScrollTrigger. Content never waits for it. ---------- */
  window.__bl4 = 1;
  const mo = root.classList.contains('mo') && window.gsap && window.ScrollTrigger;
  if (!mo) { root.classList.remove('mo', 'intro'); return; }
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  const E = 'power3.out', IO = 'power3.inOut', T0 = root.classList.contains('intro') ? 1.05 : 0, desk = matchMedia('(min-width:761px)').matches;
  const below = el => el.getBoundingClientRect().top > innerHeight * .94;
  /* page transitions: a short veil, then the next page lifts it */
  document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href); if (u.origin !== location.origin || !/\.html$/.test(u.pathname) || u.pathname === location.pathname) return;
    e.preventDefault(); root.classList.add('leaving'); setTimeout(() => { location.href = u.href; }, 300); });
  addEventListener('pageshow', e => { if (e.persisted) root.classList.remove('leaving'); });
  /* header steps aside while reading down, returns on the way up */
  const top = q('.top'); let ly = scrollY;
  addEventListener('scroll', () => { const y = scrollY; top.classList.toggle('sc', y > 8);
    if (y < 300 || y < ly - 4 || open) top.classList.remove('hid'); else if (y > ly + 4) top.classList.add('hid'); ly = y; }, { passive: true });
  qa('.seal__ring', top).forEach(r => gsap.to(r, { rotation: 120, transformOrigin: '50% 50%', ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } }));
  /* numbers count up; the box keeps its final width so nothing moves */
  const count = (el, d = 1.4, delay = 0) => { const t = el.textContent, m = t.match(/^(\d+)(?:,(\d+))?/); if (!m) return; const dec = (m[2] || '').length, end = parseFloat(m[1] + '.' + (m[2] || '0')), rest = t.slice(m[0].length), o = { v: 0 };
    el.style.display = 'inline-block'; el.style.minWidth = el.getBoundingClientRect().width + 'px';
    const out = v => v.toFixed(dec).replace('.', ',') + rest; el.textContent = out(0);
    gsap.to(o, { v: end, duration: d, delay, ease: 'power2.out', onUpdate: () => { el.textContent = out(o.v); }, onComplete: () => { el.textContent = t; } }); };
  qa('.hero .facts dd').forEach((el, k) => count(el, 1.5, T0 + .75 + k * .08));
  qa('.ph1 .sumh dd').forEach((el, k) => below(el) || count(el, 1.3, .35 + k * .06));
  qa('main .nums b, main .sumh dd').filter(below).forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => count(el) }));
  /* photographs: a clean wipe from below, the picture settles; big ones drift slowly */
  qa('main .ph__b').forEach(b => { const i = q('img', b), big = desk && b.closest('.c12, .scene, .r169') && !b.closest('.ph--in');
    if (big) gsap.fromTo(i, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: b, start: 'top bottom', end: 'bottom top', scrub: true } });
    if (b.closest('.ph--in') || !below(b)) { if (big) gsap.set(i, { scale: 1.09 }); return; }
    gsap.set(b, { clipPath: 'inset(100% 0% 0% 0%)' }); gsap.set(i, { scale: big ? 1.26 : 1.18 });
    ScrollTrigger.create({ trigger: b, start: 'top 90%', once: true, onEnter: () => { gsap.to(b, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.out', clearProps: 'clipPath' });
      gsap.to(i, { scale: big ? 1.09 : 1, duration: 1.8, ease: 'expo.out', onComplete: () => big || gsap.set(i, { clearProps: 'transform' }) }); } }); });
  /* lines draw from the left */
  qa('main .kv, main .li, main .rooms, main .steps, main .faq, main .nums > div, main .tri > *, main .ppl > div, .ft__c, .ft__b').filter(below).forEach(el => {
    const cs = getComputedStyle(el); if (parseFloat(cs.borderTopWidth) < .5) return; el.style.setProperty('--lc', cs.borderTopColor); el.style.setProperty('--s', 0); el.classList.add('ln');
    gsap.to(el, { '--s': 1, duration: 1.4, ease: IO, scrollTrigger: { trigger: el, start: 'top 94%', once: true } }); });
  /* rows and lists follow one after another */
  const ROWS = 'main .kv > div, main .li > *, main .rooms li, main .steps li, main .faq details, main .tri > *, main .tb tbody tr, main .tv li, main .sim > a, main .nums > div, main .ppl > div, main .rea3 article, main .two article, main .fm > *, main .wd > *, main .gal > div, main .mos > .ph, main .scene__t, .ft__n, .ft__c > div';
  const R = qa(ROWS).filter(el => below(el) && !el.closest('[hidden]'));
  gsap.set(R, { y: 26, opacity: 0 });
  ScrollTrigger.batch(R, { start: 'top 94%', once: true, onEnter: b => gsap.to(b, { y: 0, opacity: 1, duration: 1, ease: E, stagger: .06, overwrite: true, clearProps: 'transform,opacity' }) });
  /* headings and text that stand alone */
  const C = '.kv, .li, .rooms, .steps, .faq, .tri, .tb, .tv, .sim, .nums, .ppl, .rea3, .two, .fm, .wd, .gal, .mos, .card, .done, .scene__t, .ph1, .dh, .vis--k .vis__l, [hidden]';
  const TX = qa('main h2, main h3, main .p, main .lead, main .more, main .links, main .leg, main .fbar, main .split__t > *, main .sit__h > *, main .hd > *, main .st1 > *, main .vis__l > *, main .sit__m, main .dn').filter(el => below(el) && !(el.parentElement && el.parentElement.closest(C)) && !el.closest('.ph1, .dh, .vis--k .vis__l'));
  const TXu = TX.filter(el => !TX.some(o => o !== el && o.contains(el)));
  gsap.set(TXu, { y: 30, opacity: 0 });
  ScrollTrigger.batch(TXu, { start: 'top 94%', once: true, onEnter: b => gsap.to(b, { y: 0, opacity: 1, duration: 1.1, ease: E, stagger: .08, overwrite: true, clearProps: 'transform,opacity' }) });
  /* the site plan draws itself like a drawing */
  /* the footer word rises out of the page edge as you reach the end */
  const fw = q('.ft__m span'); if (fw) gsap.fromTo(fw, { yPercent: 40 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.ft__m', start: 'top bottom', end: 'bottom bottom', scrub: .6 } });
  qa('.plan').forEach(p => { const run = () => gsap.timeline({ onComplete: () => { p.classList.add('drawn'); gsap.set(qa('.lot, .pin circle, .pin text', p), { clearProps: 'all' }); } })
        .fromTo(qa('.lot', p), { opacity: 0, fillOpacity: 0 }, { opacity: 1, fillOpacity: 1, duration: .6, ease: 'none', stagger: .03 })
        .fromTo(qa('.pin circle, .pin text', p), { opacity: 0 }, { opacity: 1, duration: .45, ease: 'none', stagger: .025 }, .2);
    below(p) ? ScrollTrigger.create({ trigger: p.closest('.pl') || p, start: 'top 85%', once: true, onEnter: run }) : gsap.delayedCall(T0 + .3, run); });
  /* situation card: a quiet change */
  if (card) { const ci = q('img', card); let first = true;
    new MutationObserver(() => { if (first) return; gsap.fromTo(qa('.card__b > *', card), { opacity: .25, y: 6 }, { opacity: 1, y: 0, duration: .45, ease: E, stagger: .03, overwrite: true }); }).observe(q('[data-n]', card), { childList: true, characterData: true, subtree: true });
    new MutationObserver(() => { ci.style.opacity = 0; const show = () => { ci.style.opacity = 1; }; ci.complete ? requestAnimationFrame(show) : ci.addEventListener('load', show, { once: true }); }).observe(ci, { attributes: true, attributeFilter: ['src'] });
    setTimeout(() => { first = false; }, 50); }
  /* ---------- v6: the North layout set in motion ---------- */
  const nh = q('.nh');
  if (nh) { const pic = q('.nh__i', nh), cardEl = q('.nh__c', nh);
    gsap.fromTo(pic, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', delay: .15, clearProps: 'clipPath' });
    gsap.fromTo(qa('img', pic)[0], { scale: 1.18 }, { scale: 1, duration: 2.2, ease: 'expo.out', delay: .15 });
    gsap.fromTo(cardEl, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: E, delay: .95, clearProps: 'transform,opacity' });
    gsap.fromTo(qa('.nh__k, h1, .nh__t, .nh__a', cardEl), { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: E, stagger: .08, delay: 1.1, clearProps: 'transform,opacity' });
    if (desk) gsap.to(pic, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: nh, start: 'top top', end: 'bottom top', scrub: true } }); }
  /* figures count up (keeps prefixes like „od“ and units) */
  const cnt = el => { const t = el.textContent, m = t.match(/^(\D*?)(\d+)(?:,(\d+))?/); if (!m) return; const dec = (m[3] || '').length, end = parseFloat(m[2] + '.' + (m[3] || '0')), pre = m[1], rest = t.slice(m[0].length), o = { v: 0 };
    el.style.minWidth = el.getBoundingClientRect().width + 'px'; const out = v => pre + v.toFixed(dec).replace('.', ',') + rest; el.textContent = out(0);
    gsap.to(o, { v: end, duration: 1.4, ease: 'power2.out', onUpdate: () => { el.textContent = out(o.v); }, onComplete: () => { el.textContent = t; } }); };
  qa('main .ns').forEach(n => ScrollTrigger.create({ trigger: n, start: 'top 88%', once: true, onEnter: () => qa('dd', n).forEach(cnt) }));
  /* hairlines draw from the left */
  qa('main .ns, main .ns > div, main .nt__tabs, main .nproc__r, main .nproc__r li, main .vis, .nf__p').filter(below).forEach(el => {
    const cs = getComputedStyle(el), w = parseFloat(cs.borderTopWidth); if (w < .5) return; el.style.setProperty('--lc', cs.borderTopColor); el.style.setProperty('--s', 0); el.classList.add('ln');
    gsap.to(el, { '--s': 1, duration: 1.4, ease: IO, scrollTrigger: { trigger: el, start: 'top 94%', once: true } }); });
  /* cells, steps, houses and the footer follow one after another */
  const NR = qa('main .ns > div, main .nproc__r li, main .nt__tabs button').filter(below);
  if (NR.length) gsap.set(NR, { y: 28, opacity: 0 });
  ScrollTrigger.batch(NR, { start: 'top 94%', once: true, onEnter: b => gsap.to(b, { y: 0, opacity: 1, duration: 1, ease: E, stagger: .08, overwrite: true, clearProps: 'transform,opacity' }) });
  /* big photographs: a wipe from below, then a slow drift */
  qa('main .np, main .nt__p').forEach(b => { const i = q('img', b); if (desk) gsap.fromTo(i, { yPercent: -5, scale: 1.1 }, { yPercent: 5, scale: 1.1, ease: 'none', scrollTrigger: { trigger: b, start: 'top bottom', end: 'bottom top', scrub: true } });
    if (!below(b)) return; gsap.set(b, { clipPath: 'inset(100% 0% 0% 0%)' });
    ScrollTrigger.create({ trigger: b, start: 'top 90%', once: true, onEnter: () => gsap.to(b, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.out', clearProps: 'clipPath' }) }); });
  /* switching a tab wipes the new picture in and lifts its card */
  qa('.nt [role=tab]').forEach(t => t.addEventListener('click', () => { const p = q('#' + t.getAttribute('aria-controls')); if (!p) return;
    gsap.fromTo(p, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut', clearProps: 'clipPath' });
    gsap.fromTo(q('.nt__c', p), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: E, delay: .35, clearProps: 'transform,opacity' }); }));
  /* homepage: five exteriors, each slowly pushes in, soft crossfades */
  const reel = q('.reel'), btn = q('.reel__p');
  if (reel) { const S = qa('img', reel); let c = 0, run = true, vis = true, kb = null;
    const load = i => { const im = S[i]; if (im.dataset.srcset) { im.srcset = im.dataset.srcset; im.src = im.dataset.src; im.removeAttribute('data-srcset'); } return im.decode().catch(() => {}); };
    const push = im => { kb && kb.kill(); kb = gsap.fromTo(im, { scale: 1 }, { scale: 1.075, duration: 8.5, ease: 'none' }); };
    new IntersectionObserver(e => { vis = e[0].isIntersecting; kb && (vis && run ? kb.resume() : kb.pause()); }).observe(reel);
    btn.hidden = false; btn.addEventListener('click', () => { run = !run; btn.setAttribute('aria-pressed', !run); btn.setAttribute('aria-label', run ? 'Zastavit střídání fotek' : 'Spustit střídání fotek'); kb && (run ? kb.resume() : kb.pause()); });
    const next = () => { if (!run || !vis || document.hidden) return gsap.delayedCall(1, next); const n = (c + 1) % S.length;
      load(n).then(() => { gsap.set(S, { zIndex: 0 }); gsap.set(S[c], { zIndex: 1 }); gsap.set(S[n], { zIndex: 2, opacity: 0 }); push(S[n]);
        gsap.to(S[n], { opacity: 1, duration: 1.6, ease: 'power1.inOut', onComplete: () => { gsap.set(S[c], { opacity: 0 }); c = n; load((n + 1) % S.length); gsap.delayedCall(5, next); } }); }); };
    gsap.delayedCall(T0 + 2.6, () => push(S[0])); gsap.delayedCall(T0 + 6, next); }
})();
