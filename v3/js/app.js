/* Blatec v3: interactions, no dependencies */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const motion = false, calm = root.classList.contains('rm');
  const D = window.BLATEC || { houses: [] };
  const IO = 'power4.inOut', OUT = 'expo.out';
  let favs = (() => { try { return JSON.parse(localStorage.getItem('blatec-favs') || '[]').filter(id => D.houses.some(h => h.id === id)); } catch (_) { return []; } })();
  let offerF = null;
  const scrollToEl = (el, off = 0) => { if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY + (off || -90), behavior: calm ? 'auto' : 'smooth' }); };
  const lock = on => { root.style.overflow = on ? 'hidden' : ''; };

  /* ---------- in-page anchors (first tap works, Lenis aware) ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="#"]');
    if (!a || a.origin !== location.origin || a.pathname !== location.pathname) return;
    const t = a.hash && document.getElementById(a.hash.slice(1));
    if (!t) return;
    e.preventDefault(); closeMenu(); scrollToEl(t);
    history.replaceState(null, '', a.hash);
  });

  /* ---------- header: clear over the hero photo, white below ---------- */
  const hdr = $('#hdr'), top = $('.hero, .dhero'), bar = $('.vbar, .dock'), end = $('.sec--end');
  let ticking = false;
  const paint = () => { ticking = false; hdr.classList.toggle('is-top', !!top && scrollY < 40);
    bar && bar.classList.toggle('is-off', (!!top && scrollY < innerHeight * .5) || (end && end.getBoundingClientRect().top < innerHeight * .6)); };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
  paint();

  /* ---------- hero photos: plain crossfade, only while visible ---------- */
  const reel = $('[data-reel]');
  if (reel && !calm) { const sl = $$('.hero__slide', reel); let c = 0, seen = true;
    new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(reel);
    const load = s => { if (s.dataset.srcset) { s.srcset = s.dataset.srcset; s.removeAttribute('data-srcset'); } return s.decode().catch(() => {}); };
    setInterval(() => { if (!seen || document.hidden) return; const n = (c + 1) % sl.length;
      load(sl[n]).then(() => { sl[c].classList.remove('is-on'); sl[n].classList.add('is-on'); c = n; }); }, 6000); }

  /* ---------- keep keyboard focus inside open dialogs ---------- */
  addEventListener('keydown', e => { if (e.key !== 'Tab') return; const d = $('.lbx.is-open, .modal.is-open, .menu.is-open'); if (!d) return;
    const f = $$('a[href]:not([tabindex="-1"]),button:not([disabled]),input,select,textarea', d).filter(x => x.offsetParent); if (!f.length) return;
    const a = f[0], z = f[f.length - 1];
    if (!d.contains(document.activeElement)) { e.preventDefault(); a.focus(); } else if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });

  /* ---------- menu ---------- */
  const menu = $('#menu');
  function openMenu() { menu.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false'); root.classList.add('menu-on'); $$('[data-menu]').forEach(b => b.setAttribute('aria-expanded', 'true')); lock(true);
    if (motion) { gsap.fromTo($$('.menu__nav a', menu), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .9, ease: OUT, stagger: .045, delay: .35, clearProps: 'transform,opacity' });
      gsap.fromTo($$('.menu__lab, .menu__bar', menu), { opacity: 0 }, { opacity: 1, duration: .9, ease: OUT, delay: .45, clearProps: 'opacity' }); }
    setTimeout(() => $('.menu__close', menu).focus(), 50); }
  function closeMenu() { if (!menu.classList.contains('is-open')) return; menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); root.classList.remove('menu-on'); $$('[data-menu]').forEach(b => b.setAttribute('aria-expanded', 'false')); lock(false); }
  $$('[data-menu]').forEach(b => b.addEventListener('click', openMenu));

  $('[data-menu-close]').addEventListener('click', closeMenu);

  /* ---------- booking modal ---------- */
  const modal = $('#book'), form = $('.bookf', modal), thanks = $('.thanks', modal);
  let lastFocus = null;
  const openBook = house => { closeMenu(); lastFocus = document.activeElement; modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false'); lock(true);
    form.hidden = false; thanks.hidden = true; if (house) form.house.value = house; setTimeout(() => form.name.focus(), 60); };
  const closeBook = () => { if (!modal.classList.contains('is-open')) return; modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true'); lock(false); lastFocus && lastFocus.focus(); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-book]'); if (b) { e.preventDefault(); openBook(b.dataset.house); } });
  $$('[data-close]', modal).forEach(b => b.addEventListener('click', closeBook));
  $$('.bookf').forEach(f0 => f0.addEventListener('submit', e => {
    e.preventDefault();
    const fm = e.currentTarget; let ok = true;
    [['name', v => v.trim().length > 1, 'Vyplňte jméno'], ['tel', v => v.replace(/\D/g, '').length >= 9, 'Zadejte telefon']].forEach(([n, test, msg]) => {
      const f = fm[n].closest('.field'); const good = test(fm[n].value);
      f.classList.toggle('is-err', !good); let sm = $('small', f);
      if (!good) { if (!sm) { sm = document.createElement('small'); f.appendChild(sm); } sm.textContent = msg; ok = false; } else sm && sm.remove();
    });
    if (!ok) { $('.is-err input', fm).focus(); return; }
    fm.hidden = true; fm.parentElement.querySelector('.thanks').hidden = false;
  }));
  // contact page: #dum-4 preselects the house
  const cf = $('.ct .bookf'); const hm = location.hash.match(/^#dum-(\d+)$/); if (cf && hm) cf.house.value = hm[1];

  /* ---------- lightbox: every zoomable photo ---------- */
  const lbx = $('#lbx'), lImg = $('img', lbx); let lGroup = [], lIdx = 0, lFrom = null;
  const lShow = i => { lIdx = (i + lGroup.length) % lGroup.length; const b = lGroup[lIdx];
    lImg.src = b.dataset.src; lImg.alt = b.dataset.alt || b.dataset.cap || ''; $('.lbx__cap', lbx).textContent = b.dataset.cap || '';
    $('.lbx__n', lbx).textContent = String(lIdx + 1).padStart(2, '0') + ' / ' + String(lGroup.length).padStart(2, '0');
    $$('.lbx__nav', lbx).forEach(n => n.hidden = lGroup.length < 2);
    if (motion) gsap.fromTo(lImg, { opacity: 0, scale: .96 }, { opacity: 1, scale: 1, duration: .7, ease: OUT }); };
  const lOpen = b => { lFrom = b; lGroup = $$(`[data-zoom="${b.dataset.zoom}"]`).filter(x => x.offsetParent !== null || x.closest('.gv')); lShow(lGroup.indexOf(b)); lbx.classList.add('is-open'); lbx.setAttribute('aria-hidden', 'false'); lock(true); setTimeout(() => $('.lbx__x', lbx).focus(), 50); };
  const lClose = () => { if (!lbx.classList.contains('is-open')) return; lbx.classList.remove('is-open'); lbx.setAttribute('aria-hidden', 'true'); lock(false); lFrom && lFrom.focus(); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-zoom]'); if (b) { e.preventDefault(); lOpen(b); } });
  /* ---------- gallery: one large photo + thumbnails, arrows, swipe ---------- */
  $$('[data-gv]').forEach(g => {
    const sec = g.closest('.gv'), slides = $$('[data-gv-slide]', g), thumbs = $$('[data-gv-go]', sec);
    const caps = (g.dataset.caps || '').split('|'), nEl = $('[data-gv-n]', g), capEl = $('[data-gv-cap]', g), strip = $('.gv__thumbs', sec);
    const n = slides.length; let i = 0;
    const go = k => {
      k = (k + n) % n; if (k === i) return;
      slides[i].classList.remove('is-on'); slides[i].setAttribute('aria-hidden', 'true');
      thumbs[i].classList.remove('is-on'); thumbs[i].removeAttribute('aria-current');
      slides[k].classList.add('is-on'); slides[k].removeAttribute('aria-hidden');
      thumbs[k].classList.add('is-on'); thumbs[k].setAttribute('aria-current', 'true');
      nEl.textContent = String(k + 1).padStart(2, '0'); capEl.textContent = caps[k] || '';
      if (motion) gsap.fromTo($('img', slides[k]), { scale: 1.06 }, { scale: 1, duration: 1.1, ease: OUT });
      if (strip.scrollWidth > strip.clientWidth + 2) { const t = thumbs[k].parentElement; strip.scrollTo({ left: t.offsetLeft - strip.clientWidth / 2 + t.offsetWidth / 2, behavior: motion ? 'smooth' : 'auto' }); }
      i = k;
    };
    $('[data-gv-prev]', g).addEventListener('click', () => go(i - 1));
    $('[data-gv-next]', g).addEventListener('click', () => go(i + 1));
    thumbs.forEach((t, k) => t.addEventListener('click', () => go(k)));
    sec.addEventListener('keydown', e => { if (e.target.closest('input,textarea')) return; if (e.key === 'ArrowRight') { go(i + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { go(i - 1); e.preventDefault(); } });
    let sx = null, sy = 0; const st = $('.gv__stage', g);
    st.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    st.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) go(i + (dx < 0 ? 1 : -1)); }, { passive: true });
  });
  $('[data-lbx-close]', lbx).addEventListener('click', lClose);
  $('[data-lbx-prev]', lbx).addEventListener('click', () => lShow(lIdx - 1));
  $('[data-lbx-next]', lbx).addEventListener('click', () => lShow(lIdx + 1));
  lbx.addEventListener('click', e => { if (e.target === lbx) lClose(); });
  addEventListener('keydown', e => { if (!lbx.classList.contains('is-open')) return; if (e.key === 'Escape') lClose(); if (e.key === 'ArrowRight') lShow(lIdx + 1); if (e.key === 'ArrowLeft') lShow(lIdx - 1); });
  let tx = null; lbx.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  lbx.addEventListener('touchend', e => { if (tx === null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) lShow(lIdx + (d < 0 ? 1 : -1)); tx = null; });

  /* ---------- FAQ ---------- */
  $$('.acc__b').forEach(b => b.addEventListener('click', () => { const open = b.getAttribute('aria-expanded') === 'true'; b.setAttribute('aria-expanded', !open); b.nextElementSibling.hidden = open; if (motion && !open) gsap.from(b.nextElementSibling, { opacity: 0, y: -10, duration: .5, ease: OUT }); }));

  /* ---------- gallery filter ---------- */
  $$('[data-g]').forEach(b => b.addEventListener('click', () => { const g = b.dataset.g;
    $$('[data-g]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.gal__i').forEach(i => { const v = g === 'all' || i.dataset.tags.split(' ').includes(g); i.hidden = !v; });
    if (motion) { gsap.fromTo($$('.gal__i:not([hidden]) .zf'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .8, ease: OUT, stagger: .05 }); ScrollTrigger.refresh(); } }));

  /* ---------- travel modes ---------- */
  const tv = $('[data-travel]');
  if (tv) $$('[data-mode]', tv).forEach(b => b.addEventListener('click', () => { const m = b.dataset.mode;
    $$('[data-mode]', tv).forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('[data-t]', tv).forEach(li => { const v = D.travel[li.dataset.t][m]; const el = $('[data-min]', li); li.classList.toggle('is-na', v == null);
      if (motion && v != null) gsap.fromTo(el, { innerText: +el.textContent || 0 }, { innerText: v, duration: .8, ease: 'power2.out', snap: { innerText: 1 } }); else el.textContent = v == null ? '–' : v; }); }));

  addEventListener('keydown', e => { if (e.key === 'Escape') { closeBook(); closeMenu(); } });

  /* ---------- house type slider ---------- */
  const ts = $('[data-tslider]');
  if (ts) {
    const slides = $$('.tslide', ts); let cur = 0;
    const show = n => {
      const next = (n + slides.length) % slides.length; if (next === cur) return;
      const a = slides[cur], b = slides[next];
      if (motion) {
        gsap.to(a, { opacity: 0, duration: .45, ease: 'power2.in', onComplete: () => { a.classList.remove('is-on'); b.classList.add('is-on');
          gsap.fromTo(b, { opacity: 0 }, { opacity: 1, duration: .6 });
          gsap.fromTo($('.tslide__name', b), { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, ease: OUT });
          gsap.fromTo($('.tslide__img img', b), { scale: 1.15 }, { scale: 1, duration: 1.4, ease: OUT });
          ScrollTrigger.refresh(); } });
      } else { a.classList.remove('is-on'); b.classList.add('is-on'); }
      cur = next; $('[data-tcur]', ts).textContent = cur + 1;
      $$('[data-ttab]', ts).forEach(t => t.setAttribute('aria-selected', +t.dataset.ttab === cur));
      $('.tpag__bar i', ts).style.inset = cur ? '0 0 0 50%' : '0 50% 0 0';
    };
    $('[data-tprev]', ts).addEventListener('click', () => show(cur - 1));
    $('[data-tnext]', ts).addEventListener('click', () => show(cur + 1));
    $$('[data-ttab]', ts).forEach(t => t.addEventListener('click', () => show(+t.dataset.ttab)));
    $('.ttabs', ts).addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { show(cur + (e.key === 'ArrowRight' ? 1 : -1)); $$('[data-ttab]', ts)[cur].focus(); } });
  }

  /* ---------- floor plan tabs ---------- */
  $$('[data-ftab]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.ftab;
    $$('[data-ftab]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('[data-floor-svg]').forEach(x => x.hidden = x.dataset.floorSvg !== k);
    $$('[data-floor-list]').forEach(x => x.hidden = x.dataset.floorList !== k);
  }));

  /* ---------- offer page: filters + plan <-> list ---------- */
  const offer = $('[data-offer]');
  if (offer) {
    const rows = $$('.hl__row', offer), plots = $$('.plot');
    const vis = (r, f) => f === 'all' || (f === 'fav' ? favs.includes(+r.dataset.id) : r.dataset.status === f || r.dataset.type === f);
    offerF = f => setF(f);
    const setF = f => {
      $$('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f));
      rows.forEach(r => { const v = vis(r, f); if (r.hidden !== !v) { r.hidden = !v; } });
      plots.forEach(p => { const r = rows.find(x => x.dataset.id === p.dataset.id); p.classList.toggle('is-dim', r.hidden); });
      const n = rows.filter(r => !r.hidden).length; $('[data-count]').textContent = n + (n === 1 ? ' dům' : n < 5 ? ' domy' : ' domů');
      if (motion) { gsap.fromTo(rows.filter(r => !r.hidden), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .7, ease: OUT, stagger: .03 }); ScrollTrigger.refresh(); }
    };
    $$('[data-f]').forEach(b => b.addEventListener('click', () => setF(b.dataset.f)));
    const m = { volne: 'volny', patrove: 'patrovy', prizemni: 'prizemni', oblibene: 'fav' }[location.hash.slice(1)]; if (m && (m !== 'fav' || favs.length)) setF(m);
    const sortSel = $('[data-sort]');
    sortSel && sortSel.addEventListener('change', () => { const k = sortSel.value;
      const val = r => { const p = +r.dataset.price; return k === 'plot' ? -r.dataset.plot : k === 'id' ? +r.dataset.id : k === 'price' ? (p || 9e9) : (p ? -p : 9e9); };
      rows.slice().sort((a, b) => val(a) - val(b)).forEach(r => offer.appendChild(r));
      if (motion) gsap.fromTo(rows.filter(r => !r.hidden), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .6, ease: OUT, stagger: .025 }); });
    const hl = (id, on) => { plots.forEach(p => p.classList.toggle('is-hl', on && p.dataset.id === id)); rows.forEach(r => r.classList.toggle('is-hl', on && r.dataset.id === id)); };
    rows.forEach(r => { r.addEventListener('mouseenter', () => hl(r.dataset.id, true)); r.addEventListener('mouseleave', () => hl(r.dataset.id, false)); });
    const pick = id => { const r = rows.find(x => x.dataset.id === id); if (r.hidden) setF('all'); scrollToEl(r, -140); r.classList.remove('is-flash'); void r.offsetWidth; r.classList.add('is-flash'); setTimeout(() => r.classList.remove('is-flash'), 1600); };
    plots.forEach(p => {
      p.addEventListener('mouseenter', () => hl(p.dataset.id, true)); p.addEventListener('mouseleave', () => hl(p.dataset.id, false));
      p.addEventListener('click', () => pick(p.dataset.id));
      p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); location.href = 'dum-' + p.dataset.id + '.html'; } });
    });
  }

  /* ---------- free houses: swipeable cards ---------- */
  $$('[data-hc]').forEach(hc => {
    const tr = $('[data-hc-track]', hc), prev = $('[data-hc-prev]', hc), next = $('[data-hc-next]', hc);
    const step = () => { const c = tr.firstElementChild; return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(tr).columnGap || 16) : 300; };
    const paint = () => {
      const im = $('.hc__img', tr); if (im) hc.style.setProperty('--hc-mid', (im.offsetHeight / 2) + 'px');   // arrows sit on the middle of the photos
      prev.disabled = tr.scrollLeft < 4; next.disabled = tr.scrollLeft + tr.clientWidth > tr.scrollWidth - 4;
    };
    prev.addEventListener('click', () => tr.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => tr.scrollBy({ left: step(), behavior: 'smooth' }));
    tr.addEventListener('scroll', paint, { passive: true }); addEventListener('resize', paint); paint();
  });

  /* ---------- toast ---------- */
  const toastEl = $('#toast'); let tt;
  function toast(msg) { if (!toastEl) return; toastEl.textContent = msg; toastEl.classList.add('is-on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('is-on'), 3200); }
  $$('[data-pdf]').forEach(b => b.addEventListener('click', () => toast(b.dataset.pdf === 'standardy' ? 'PDF se standardy doplníme po dodání podkladů' : `PDF karta domu ${b.dataset.pdf} bude k dispozici po dodání podkladů`)));

  /* ---------- favourites (this browser only) ---------- */
  const paintFavs = () => {
    $$('[data-fav]').forEach(b => { const on = favs.includes(+b.dataset.fav); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', `${on ? 'Odebrat' : 'Uložit'} dům ${b.dataset.fav}`); const t = $('span', b); if (t) t.textContent = on ? 'Uloženo' : 'Uložit dům'; });
    $$('.fav-n').forEach(n => n.textContent = favs.length);
    $$('.chip--fav').forEach(c => c.hidden = !favs.length);
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-fav]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const id = +b.dataset.fav, i = favs.indexOf(id);
    if (i > -1) favs.splice(i, 1); else favs.push(id);
    try { localStorage.setItem('blatec-favs', JSON.stringify(favs)); } catch (_) {}
    paintFavs();
    if (motion && i < 0) gsap.fromTo($('svg', b), { scale: .6 }, { scale: 1, duration: .7, ease: 'elastic.out(1, .4)' });
    toast(i > -1 ? `Dům ${id} odebrán z uložených` : `Dům ${id} uložen. Najdete ho v nabídce pod „Uložené“.`);
    if (offerF && $('[data-f="fav"][aria-pressed="true"]')) offerF(favs.length ? 'fav' : 'all');
  });
  paintFavs();

  /* ---------- compare up to 3 houses (offer page) ---------- */
  const tray = $('#tray'), cmpM = $('#cmp'); let cmp = [];
  if (tray && cmpM) {
    const H = id => D.houses.find(h => h.id === id);
    const fmt = n => Math.round(n).toLocaleString('cs-CZ');
    const upd = () => { tray.classList.toggle('is-on', cmp.length > 0); $('#tray-chips').innerHTML = cmp.map(id => `<span>Dům ${id}</span>`).join('');
      $('#tray-go').disabled = cmp.length < 2; $$('[data-cmp]').forEach(x => x.setAttribute('aria-pressed', cmp.includes(+x.dataset.cmp))); };
    document.addEventListener('click', e => { const b = e.target.closest('[data-cmp]'); if (!b) return; e.preventDefault(); e.stopPropagation();
      const id = +b.dataset.cmp, i = cmp.indexOf(id);
      if (i > -1) cmp.splice(i, 1); else if (cmp.length >= 3) { toast('Porovnat můžete nejvýš 3 domy'); return; } else cmp.push(id);
      upd(); });
    const ST = { volny: 'Volný', rezervace: 'Rezervace', prodany: 'Prodaný' };
    const openCmp = () => { const L = cmp.map(H);
      const rows = [['Typ', h => h.label], ['Dispozice', h => h.disp], ['Užitná plocha', h => String(h.area).replace('.', ',') + ' m²', h => h.area, 'max'],
        ['Pozemek', h => h.plot + ' m²', h => h.plot, 'max'], ['Zahrada', h => 'na ' + h.garden], ['Parkování', h => h.parking],
        ['Cena', h => h.price && h.status !== 'prodany' ? fmt(h.price) + ' Kč' : h.status === 'prodany' ? 'Prodáno' : 'Na dotaz', h => h.status === 'prodany' ? Infinity : (h.price || Infinity), 'min'],
        ['Stav', h => `<span class="st st--${h.status}">${ST[h.status]}</span>`]];
      $('#cmp-body').innerHTML = `<div style="overflow-x:auto"><table class="ctable"><thead><tr><th></th>${L.map(h => `<th scope="col">Dům ${h.id}</th>`).join('')}</tr></thead><tbody>${rows.map(([n, f, val, best]) => {
        let bi = -1; if (val) { const vs = L.map(val); const t = best === 'max' ? Math.max(...vs) : Math.min(...vs); if (isFinite(t) && vs.filter(v => v === t).length === 1) bi = vs.indexOf(t); }
        return `<tr><th scope="row">${n}</th>${L.map((h, k) => `<td class="${k === bi ? 'best' : ''}">${f(h)}</td>`).join('')}</tr>`; }).join('')}
        <tr><th></th>${L.map(h => `<td><a class="ulink label" href="dum-${h.id}.html">Detail domu ${h.id}</a></td>`).join('')}</tr></tbody></table></div><p class="label label--reg muted" style="margin-top:16px">Tečka označuje nejlepší hodnotu v řádku. Zástupné údaje.</p>`;
      cmpM.classList.add('is-open'); cmpM.setAttribute('aria-hidden', 'false'); lock(true); setTimeout(() => $('.modal__x', cmpM).focus(), 60); };
    const closeCmp = () => { if (!cmpM.classList.contains('is-open')) return; cmpM.classList.remove('is-open'); cmpM.setAttribute('aria-hidden', 'true'); lock(false); $('#tray-go').focus(); };
    $('#tray-go').addEventListener('click', openCmp);
    $('#tray-clear').addEventListener('click', () => { cmp = []; upd(); });
    $$('[data-cmp-close]', cmpM).forEach(b => b.addEventListener('click', closeCmp));
    addEventListener('keydown', e => { if (e.key === 'Escape') closeCmp(); });
  }

  /* ---------- watchdog ---------- */
  $$('[data-wd]').forEach(wd => {
    $$('[data-wd-topic]', wd).forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));
    wd.addEventListener('submit', e => { e.preventDefault();
      const em = wd.email, ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim()), topics = $$('[data-wd-topic][aria-pressed="true"]', wd);
      const f = em.closest('.field'); f.classList.toggle('is-err', !ok); let sm = $('small', f);
      if (!ok) { if (!sm) { sm = document.createElement('small'); f.appendChild(sm); } sm.textContent = 'Zadejte e-mail ve tvaru jmeno@domena.cz'; } else sm && sm.remove();
      wd.ok.closest('.consent').classList.toggle('is-err', !wd.ok.checked);
      if (!topics.length) { toast('Vyberte, co máme hlídat'); return; }
      if (!ok) { em.focus(); return; }
      if (!wd.ok.checked) { toast('Potvrďte prosím souhlas se zasíláním'); wd.ok.focus(); return; }
      $('[data-wd-msg]', wd).textContent = `Na ${em.value.trim()} vám napíšeme: ${topics.map(t => t.textContent.toLowerCase()).join(', ')}.`;
      $('.wd__body', wd).hidden = true; $('.wd__done', wd).hidden = false;
      if (motion) gsap.from($('.wd__done', wd).children, { y: 24, opacity: 0, duration: .9, ease: OUT, stagger: .08 }); });
  });

})();

/* house picker: hover, focus or tap a plot to see the house */
(() => {
  const box = document.querySelector('[data-pick]'), D = window.BLATEC; if (!box || !D) return;
  const ST = { volny: 'volný', rezervace: 'rezervace', prodany: 'prodaný' }, $ = s => box.querySelector(s);
  const photo = { 2: 'carport', 4: 'terasa', 6: 'entry', 7: 'terasa', 8: 'street', 9: 'bungalow', 11: 'entry', 12: 'bungalow', 13: 'street', 14: 'bazen' };
  const price = h => h.status === 'prodany' ? 'Prodáno' : h.price ? h.price.toLocaleString('cs-CZ') + ' Kč' : 'Na dotaz';
  $('[data-lots]').innerHTML = D.houses.map(h => { const g = D.geo[h.id], cx = g.x + g.w / 2, hh = h.type === 'patrovy' ? 64 : 52, y = g.north ? g.y + 110 : g.y + 196 - 110 - hh + 24;
    return `<g class="lot lot--${h.status}" data-lot="${h.id}" tabindex="0" role="button" aria-pressed="false" aria-label="Dům ${h.id}, ${ST[h.status]}, ${price(h)}"><rect class="g" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}"/><rect class="r" x="${g.x + 18}" y="${y}" width="${g.w - 36}" height="${hh}"/><text x="${cx}" y="${g.north ? g.y + 60 : g.y + 160}">${h.id}</text></g>`; }).join('');
  let cur = 0;
  const show = id => { if (id === cur) return; cur = id; const h = D.houses.find(x => x.id === id), im = photo[id] || h.img;
    box.querySelectorAll('.lot').forEach(l => { const on = +l.dataset.lot === id; l.classList.toggle('is-on', on); l.setAttribute('aria-pressed', on); });
    const i = $('[data-p-img]'); i.src = `img/${im}-800.webp`; i.alt = `HP DOMY Blatec – dům ${id}`;
    $('[data-p-name]').textContent = 'Dům ' + id; const s = $('[data-p-st]'); s.className = 'st st--' + h.status; s.textContent = ST[h.status];
    $('[data-p-price]').textContent = price(h); $('[data-p-type]').textContent = `${h.label} ${h.disp}`; $('[data-p-area]').textContent = String(h.area).replace('.', ',') + ' m²';
    $('[data-p-plot]').textContent = h.plot + ' m²'; $('[data-p-gar]').textContent = 'na ' + h.garden;
    const b = $('[data-p-book]'); b.hidden = h.status === 'prodany'; b.dataset.house = id; b.textContent = `Domluvit prohlídku domu ${id}`;
    $('[data-p-link]').href = `dum-${id}.html`; };
  const at = e => { const l = e.target.closest('[data-lot]'); return l && +l.dataset.lot; };
  const svg = $('.pick__map svg');
  if (matchMedia('(hover:hover)').matches) svg.addEventListener('mouseover', e => { const i = at(e); if (i) show(i); });
  svg.addEventListener('focusin', e => { const i = at(e); if (i) show(i); });
  svg.addEventListener('click', e => { const i = at(e); if (i) show(i); });
  svg.addEventListener('keydown', e => { const i = at(e); if (i && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); location.href = `dum-${i}.html`; } });
  show(2);
})();
