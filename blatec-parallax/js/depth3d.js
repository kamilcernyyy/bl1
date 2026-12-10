/* Blatec – vizualizace v hloubce.
   Každá vizualizace má k sobě hloubkovou mapu (img/d/<klíč>.webp). Shader posouvá body
   podle jejich vzdálenosti od kamery a hledá, co je v daném místě nejblíž, takže popředí
   překrývá pozadí a nic se netrhá. Velký nápis v úvodu stojí v hloubce mezi oblohou a domem. */
(() => {
  const imgs = [...document.querySelectorAll('img[data-3d]')];
  if (!imgs.length) return;
  const probe = document.createElement('canvas').getContext('webgl');
  if (!probe) return;
  /* a software renderer (no graphics card in use) would draw on the processor: keep the plain photos */
  const dbg = probe.getExtension('WEBGL_debug_renderer_info');
  const gpu = String(dbg ? probe.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : probe.getParameter(probe.RENDERER));
  probe.getExtension('WEBGL_lose_context')?.loseContext();
  if (/swiftshader|llvmpipe|software|softpipe|basic render/i.test(gpu) && !/[?&]d3=force/.test(location.search)) return;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(pointer: fine)').matches;
  const DPR = Math.min(Math.max(devicePixelRatio || 1, 1.25), 1.5);
  document.documentElement.classList.add('d3on');

  const VS = 'attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;varying vec2 p;
uniform sampler2D uI,uD,uT;uniform vec2 uFit,uPos,uO,uTS;uniform float uF,uZ,uTD,uHasT,uFade;uniform vec3 uTC;
vec2 cv(vec2 s){vec2 st=uPos*(1.-uFit);vec2 c=st+uFit*.5;vec2 u=st+s*uFit;return clamp(c+(u-c)/uZ,.001,.999);}
float D(vec2 s){return texture2D(uD,cv(s)).r;}
void main(){
  vec2 sp=p-uO*(1.-uF);float zp=D(sp),hp=1.,dp=zp-1.,hh=0.;vec2 sh=p+uO*uF;
  for(int i=1;i<=48;i++){float h=1.-float(i)/48.;vec2 s=p-uO*(h-uF);float z=D(s),df=z-h;
    if(df>=0.){
      if(z-zp>.06){sh=sp;hh=zp;}            /* stepped onto a nearer object: show what lies behind its edge */
      else{float t=dp/(dp-df);hh=mix(hp,h,t);sh=p-uO*(hh-uF);}
      break;}
    sp=s;zp=z;hp=h;dp=df;}
  vec3 col=texture2D(uI,cv(sh)).rgb;
  if(uHasT>.5){vec2 tu=p-uO*(uTD-uF)-uTS;float a=texture2D(uT,tu).a*step(0.,tu.y)*step(tu.y,1.);
    col=mix(col,uTC,a*smoothstep(uTD+.035,uTD-.005,hh));}
  gl_FragColor=vec4(col,uFade);}`;

  const depthCache = {};
  const loadDepth = k => depthCache[k] || (depthCache[k] = new Promise(r => { const i = new Image(); i.decoding = 'async'; i.onload = () => r(i); i.onerror = () => r(null); i.src = (window.D3_BASE || '') + 'img/d/' + k + '.webp'; }));
  const keyOf = img => ((img.getAttribute('src') || '').match(/img\/([a-z]+(?:-\d)?)-\d+\.webp/) || [])[1] || img.dataset['3d'];
  const ready = img => img.complete && img.naturalWidth > 1 ? Promise.resolve() : new Promise(r => img.addEventListener('load', r, { once: true }));

  const mouse = { x: 0, y: 0 };
  if (FINE && !RM) addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  const S = imgs.map(img => ({ img, hero: img.closest('.p3h'), title: img.parentElement.querySelector('.p3t'), on: false, cv: null, gl: null, o: { x: 0, y: 0 }, zoom: 1, t0: 0, ty: 0 }));
  const live = new Set();

  function texture(gl, unit, src, lum) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    const f = lum ? gl.LUMINANCE : gl.RGBA; gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, src);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(w => gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  }

  function place(s) {
    const { img, cv } = s; const par = img.parentElement;
    if (getComputedStyle(par).position === 'static') par.style.position = 'relative';
    const w = img.offsetWidth, h = img.offsetHeight; if (!w || !h) return false;
    Object.assign(cv.style, { left: img.offsetLeft + 'px', top: img.offsetTop + 'px', width: w + 'px', height: h + 'px' });
    const W = Math.min(2048, Math.round(w * DPR)), H = Math.min(2048, Math.round(h * DPR));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; s.dirty = true; }
    return true;
  }

  async function start(s) {
    if (s.on) return; s.on = true;
    const key = keyOf(s.img); if (!key || (s.img.offsetWidth && s.img.offsetWidth < 160)) { s.on = false; return; }
    const [dep] = await Promise.all([loadDepth(key), ready(s.img)]);
    if (!s.on || !dep) { s.on = false; return; }
    const cv = document.createElement('canvas'); cv.className = 'd3'; cv.setAttribute('aria-hidden', 'true');
    s.img.after(cv); s.cv = cv;
    if (!place(s)) { cv.remove(); s.on = false; return; }
    const gl = cv.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: false });
    if (!gl) { cv.remove(); s.on = false; return; }
    const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['uI', 'uD', 'uT', 'uFit', 'uPos', 'uO', 'uTS', 'uF', 'uZ', 'uTD', 'uHasT', 'uFade', 'uTC'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
    texture(gl, 0, s.img, false); texture(gl, 1, dep, true);
    gl.uniform1i(U.uI, 0); gl.uniform1i(U.uD, 1); gl.uniform1i(U.uT, 2);
    Object.assign(s, { gl, U, key, iw: s.img.naturalWidth, ih: s.img.naturalHeight, fade: 0, t0: performance.now() });
    s.focus = parseFloat(s.img.dataset.focus || (s.hero ? .42 : .5));
    s.amp = parseFloat(s.img.dataset.amp || (s.hero ? .034 : .022));
    if (s.title) await titleTex(s); else gl.uniform1f(U.uHasT, 0);
    const op = getComputedStyle(s.img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    s.pos = [isNaN(op[0]) ? .5 : op[0], isNaN(op[1]) ? .5 : op[1]];
    s.dirty = true; live.add(s); kick();
  }

  async function titleTex(s) {
    const t = s.title, { gl, U, cv } = s, word = t.textContent.trim().toLocaleUpperCase('cs');
    try { await document.fonts.load('600 200px "Archivo X"'); } catch (e) {}
    const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
    const x = c.getContext('2d'), r = t.getBoundingClientRect(), R = cv.getBoundingClientRect(), cs = getComputedStyle(t);
    const k = cv.width / R.width, fs = parseFloat(cs.fontSize) * k;
    x.font = `600 ${fs}px "Archivo X", Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    if ('letterSpacing' in x) x.letterSpacing = (parseFloat(cs.letterSpacing) || 0) * k + 'px';
    x.fillStyle = '#fff';
    const m = x.measureText(word); const top = (r.top - R.top) * k;
    x.fillText(word, c.width / 2, top + m.actualBoundingBoxAscent);
    texture(gl, 2, c, false); gl.uniform1f(U.uHasT, 1); gl.uniform3f(U.uTC, 236 / 255, 231 / 255, 223 / 255);
    s.tdepth = parseFloat(s.img.dataset.td || .2);
  }

  function stop(s) {
    if (!s.on) return; s.on = false; live.delete(s);
    s.gl?.getExtension('WEBGL_lose_context')?.loseContext(); s.cv?.remove(); s.cv = s.gl = null;
  }

  const io = new IntersectionObserver(es => es.forEach(e => { const s = S.find(o => o.img === e.target); e.isIntersecting ? start(s) : stop(s); }), { rootMargin: '300px 0px' });
  S.forEach(s => io.observe(s.img));

  /* the page may swap a picture (house picker): reload its textures */
  S.forEach(s => new MutationObserver(() => { if (!s.on) return; stop(s); requestAnimationFrame(() => start(s)); }).observe(s.img, { attributes: true, attributeFilter: ['src'] }));

  let raf = 0, resized = false;
  addEventListener('resize', () => { resized = true; kick(); }, { passive: true });
  addEventListener('scroll', kick, { passive: true });
  if (FINE && !RM) addEventListener('pointermove', kick, { passive: true });
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  const ease = t => 1 - Math.pow(1 - t, 4);

  function frame(now) {
    raf = 0; let again = false; const vh = innerHeight;
    live.forEach(s => {
      if (resized) { place(s); if (s.title && s.dirty && s.gl) titleTex(s); }
      if (!s.gl) return;
      const r = s.cv.getBoundingClientRect();
      let tx = 0, ty = 0, zoom = 1 + s.amp * 1.9, tsy = 0;
      if (!RM) {
        if (s.hero) {
          const k = Math.min(1, Math.max(0, -r.top / r.height));
          const it = ease(Math.min(1, (now - s.t0) / 2200));
          ty = -k * s.amp * 1.4 + (1 - it) * s.amp * 1.6;
          zoom += (1 - it) * .1;
          tsy = (1 - ease(Math.min(1, Math.max(0, (now - s.t0 - 500) / 1900)))) * .3 + k * .12;
          if (it < 1) again = true;
        } else {
          const pr = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2)));
          ty = pr * s.amp; if (s.title) tsy = pr * .07;
        }
        tx = mouse.x * s.amp * .8; ty += mouse.y * s.amp * .35;
      }
      const L = RM ? 1 : .12;
      s.o.x += (tx - s.o.x) * L; s.o.y += (ty - s.o.y) * L; s.zoom += (zoom - s.zoom) * (RM ? 1 : .2); s.ty += (tsy - s.ty) * (RM ? 1 : .2);
      if (Math.abs(tx - s.o.x) + Math.abs(ty - s.o.y) > 1e-5 || Math.abs(zoom - s.zoom) > 1e-5 || Math.abs(tsy - s.ty) > 1e-5) again = true;
      s.fade = Math.min(1, s.fade + (RM ? 1 : .09)); if (s.fade < 1) again = true;
      const { gl, U, cv } = s, ca = cv.width / cv.height, ia = s.iw / s.ih;
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(U.uFit, ca > ia ? 1 : ca / ia, ca > ia ? ia / ca : 1);
      gl.uniform2f(U.uPos, s.pos[0], s.pos[1]); gl.uniform2f(U.uO, s.o.x, s.o.y);
      gl.uniform1f(U.uF, s.focus); gl.uniform1f(U.uZ, s.zoom); gl.uniform1f(U.uTD, s.tdepth || .2);
      gl.uniform2f(U.uTS, 0, s.ty); gl.uniform1f(U.uFade, s.fade);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      s.dirty = false;
    });
    resized = false;
    if (again) kick();
  }
  if (location.search.includes('screenshot=1')) document.body.id = 'screenshot-ready';
})();
