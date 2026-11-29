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
  const form = q('#visit'), sel = form && form.house;
  const pick = id => { if (sel && id && [...sel.options].some(o => o.value === String(id))) sel.value = id; };
  document.addEventListener('click', e => { const a = e.target.closest('a[href="#prohlidka"]'); if (!a) return; hide(); pick(a.dataset.house); });
  const m = location.hash.match(/^#dum-(\d+)$/); if (m && form && form.dataset.page === 'kontakt') { pick(m[1]); }
  if (form) {
    const today = new Date(); form.day.min = new Date(today - today.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    const bad = (el, msg) => { const f = el.closest('.f,.agree'); let s = q('small', f); f.classList.toggle('er', !!msg); el.toggleAttribute('aria-invalid', !!msg);
      if (msg) { if (!s) { s = document.createElement('small'); s.id = 'e-' + el.name; f.append(s); el.setAttribute('aria-describedby', s.id); } s.textContent = msg; } else if (s) { s.remove(); el.removeAttribute('aria-describedby'); } return !!msg; };
    form.addEventListener('submit', e => { e.preventDefault(); const v = n => form[n].value.trim();
      const errs = [['name', v('name').length < 2 && 'Vyplňte jméno'], ['tel', v('tel').replace(/\D/g, '').length < 9 && 'Zadejte telefon, alespoň 9 číslic'], ['email', v('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email')) && 'Zadejte e-mail ve tvaru jmeno@domena.cz'], ['day', v('day') && v('day') < form.day.min && 'Vyberte dnešní nebo pozdější den'], ['ok', !form.ok.checked && 'Bez souhlasu se vám prodejce nemůže ozvat']].filter(([n, msg]) => bad(form[n], msg));
      if (errs.length) return form[errs[0][0]].focus();
      /* MÍSTO PRO NAPOJENÍ: sem přijde odeslání na e-mail nebo CRM. Zatím se nikam nic neposílá. */
      const done = q('#done'), day = v('day') ? new Date(v('day') + 'T12:00').toLocaleDateString('cs-CZ', { weekday: 'long', day: 'numeric', month: 'long' }) : 'podle domluvy';
      q('[data-d-house]').textContent = v('house') ? 'Dům ' + v('house') : 'zatím nevybraný'; q('[data-d-day]').textContent = day; q('[data-d-part]').textContent = q('[name=part]:checked', form).value; q('[data-d-name]').textContent = v('name') + ', ' + v('tel');
      form.hidden = true; done.hidden = false; q('h2', done).focus(); });
  }
  /* situation + card + table */
  const card = q('[data-card]');
  if (card) {
    const go = id => { const h = H(id); qa('.sit .house,.tb tbody tr').forEach(e => e.classList.toggle('on', e.dataset.id == id)); qa('.sit .house').forEach(e => e.setAttribute('aria-pressed', e.dataset.id == id));
      const i = q('img', card), pic = card.dataset[h.type]; if (i.dataset.k !== pic) { i.dataset.k = pic; i.removeAttribute('srcset'); i.src = `img/${pic}-800.webp`; i.alt = D.alt[pic]; }
      const t = { n: 'Dům ' + id, c: price(h), t: h.label + ' ' + h.disp, a: num(h.area) + ' m²', p: h.plot + ' m²' }; for (const k in t) q(`[data-${k}]`, card).textContent = t[k];
      const s = q('[data-st]', card); s.className = 'st st--' + h.status; s.textContent = ST[h.status]; const b = q('.cta', card); b.hidden = h.status === 'prodany'; b.dataset.house = id; b.textContent = 'Domluvit prohlídku domu ' + id; q('.lnk', card).href = `dum-${id}.html`; };
    qa('.sit .house').forEach(g => { const id = g.dataset.id; g.addEventListener('mouseenter', () => touch || go(id)); g.addEventListener('focus', () => go(id)); g.addEventListener('click', () => go(id)); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); (q('.cta:not([hidden])', card) || q('.lnk', card)).focus(); } }); });
    go(q('.cta', card).dataset.house);
    const fr = q('.sit__f'); if (fr.scrollWidth <= fr.clientWidth) fr.removeAttribute('tabindex');
    qa('.tb tbody tr').forEach(r => r.addEventListener('mouseenter', () => touch || go(r.dataset.id)));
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
  const lb = q('#lbx'); let L = [], k = 0; const at = i => { k = (i + L.length) % L.length; const b = L[k], im = q('img', lb); im.src = b.dataset.src; im.alt = q('img', b).alt; q('[data-lc]').textContent = b.dataset.cap; q('[data-ln]').textContent = `${k + 1} / ${L.length}`; };
  qa('[data-zoom]').forEach(b => b.addEventListener('click', () => { L = qa('[data-zoom]').filter(x => x.offsetParent); at(L.indexOf(b)); show(lb); }));
  q('[data-lp]').addEventListener('click', () => at(k - 1)); q('[data-lx]').addEventListener('click', () => at(k + 1));
  addEventListener('keydown', e => { if (open !== lb) return; if (e.key === 'ArrowRight') at(k + 1); if (e.key === 'ArrowLeft') at(k - 1); });
  let tx; lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true }); lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) at(k + (d < 0 ? 1 : -1)); });
  qa('[data-wd]').forEach(w => { qa('[data-wt]', w).forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));
    w.addEventListener('submit', e => { e.preventDefault(); const T = qa('[data-wt][aria-pressed=true]', w), em = w.email.value.trim(); if (!T.length) return say('Vyberte, co máme hlídat'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { say('Zadejte e-mail ve tvaru jmeno@domena.cz'); return w.email.focus(); } if (!w.ok.checked) { say('Potvrďte prosím souhlas se zasíláním'); return w.ok.focus(); }
      q('[data-wm]', w).textContent = `Na ${em} vám napíšeme: ${T.map(t => t.textContent.toLowerCase()).join(', ')}.`; q('[data-wb]', w).hidden = true; q('[data-wdone]', w).hidden = false; }); });
  /* motion: loaded after the page, photographs only */
  const js = s => new Promise((r, x) => { const e = document.createElement('script'); e.src = s; e.onload = r; e.onerror = x; document.head.append(e); });
  const start = () => js('js/gsap.min.js').then(() => js('js/ScrollTrigger.min.js')).then(() => {
    gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
    qa('.seal__ring').forEach(r => gsap.to(r, { rotation: 120, transformOrigin: '50% 50%', ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } }));
    qa('.ph__b img').filter(i => i.getBoundingClientRect().top > innerHeight).forEach(i => gsap.fromTo(i, { scale: 1.04 }, { scale: 1, duration: .4, ease: 'power2.out', scrollTrigger: { trigger: i, start: 'top 92%', once: true } }));
    const reel = q('.reel'), btn = q('.reel__p'); if (!reel) return; const S = qa('img', reel); let c = 0, run = true, vis = true;
    const load = i => { const im = S[i]; if (im.dataset.srcset) { im.srcset = im.dataset.srcset; im.src = im.dataset.src; im.removeAttribute('data-srcset'); } return im.decode().catch(() => {}); };
    new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(reel); btn.hidden = false; btn.addEventListener('click', () => { run = !run; btn.setAttribute('aria-pressed', !run); btn.setAttribute('aria-label', run ? 'Zastavit střídání fotek' : 'Spustit střídání fotek'); });
    const next = () => { if (!run || !vis || document.hidden) return gsap.delayedCall(1, next); const n = (c + 1) % S.length; load(n).then(() => { gsap.set(S, { zIndex: 0 }); gsap.set(S[c], { zIndex: 1 }); gsap.set(S[n], { zIndex: 2, opacity: 0 }); gsap.to(S[n], { opacity: 1, duration: .4, ease: 'none', onComplete: () => { gsap.set(S[c], { opacity: 0 }); c = n; gsap.delayedCall(6, next); } }); }); };
    gsap.delayedCall(6, next);
  }).catch(() => {});
  if (!calm) { const later = () => setTimeout(() => (window.requestIdleCallback || setTimeout)(start), 1200); document.readyState === 'complete' ? later() : addEventListener('load', later); }
})();
