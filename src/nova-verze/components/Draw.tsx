// Výkresy jako SVG: situace, půdorys, axonometrie, obrysové logo. Vše se vyrenderuje při buildu (žádný JS navíc).
import { DOMY, GEO, type Mistnost } from "@/lib/data";

// deterministický pseudonáhodný generátor, aby rozházené kusy situace byly při každém buildu stejné
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

export function Situace({ rot = false, prvky = true, mini = false, vyber = 8, id = "s" }: { rot?: boolean; prvky?: boolean; mini?: boolean; vyber?: number; id?: string }) {
  if (mini) prvky = false;
  const r = rng(7);
  const W = 970, H = 570;
  const T = (x: number, y: number, s: string, cls: string, key: string) => (
    <text key={key} x={x} y={y} className={cls} textAnchor="middle" transform={rot ? `rotate(-90 ${x} ${y})` : undefined}>{s}</text>
  );
  const kusy: React.ReactNode[] = [];
  const popisky: React.ReactNode[] = [];
  const znacky: React.ReactNode[] = [];
  for (const d of DOMY) {
    const g = GEO[d.id];
    const { x, y, w, h } = g;
    const [fw, fh] = d.typ === "patrovy" ? [66, 58] : [84, 50];
    const fx = x + (w - fw) / 2;
    const fy = g.sever ? y + h - fh - 22 : y + 22;
    const py = g.sever ? y + h - 18 : y + 4;
    const gy0 = g.sever ? y + 10 : fy + fh + 12;
    const gy1 = g.sever ? fy - 12 : y + h - 10;
    const lawn: string[] = [];
    for (let yy = gy0; yy <= gy1; yy += 14) lawn.push(`M${x + 10} ${yy}h${w - 20}`);
    const dx = Math.round((r() * 2 - 1) * 260), dy = Math.round((r() * 2 - 1) * 160), rr = Math.round((r() * 2 - 1) * 35);
    kusy.push(
      <g key={`p${d.id}`} className="pc" data-dx={dx} data-dy={dy} data-r={rr}>
        {prvky && <path d={lawn.join("")} className="lawn" />}
        {prvky && <path d={`M${fx + 4} ${py}h28v14h-28zM${fx + 36} ${py}h28v14h-28z`} className="park" />}
        <path d={`M${fx} ${fy}h${fw}v${fh}h-${fw}z`} className="wall" />
        <path d={`M${Math.round(fx + fw * 0.35)} ${fy}v${Math.round(fh * 0.55)}M${fx} ${Math.round(fy + fh * 0.55)}h${Math.round(fw * 0.6)}${d.typ === "prizemni" ? `M${Math.round(fx + fw * 0.62)} ${Math.round(fy + fh * 0.55)}V${fy + fh}` : ""}`} className="wall wall--in" />
        {d.stav === "prodany" && <path d={`M${fx} ${fy}l${fw} ${fh}M${fx + fw} ${fy}l-${fw} ${fh}`} className="sold" />}
      </g>,
    );
    if (!mini) popisky.push(T(x + w / 2, g.sever ? y - 8 : y + h + 16, `${d.pozemek} m²`, "lab lab--dim dm", `l${d.id}`));
    const cx = fx + fw / 2, cy = fy + fh / 2;
    const nr = String(d.id).padStart(2, "0");
    if (mini) {
      if (d.stav === "volny") znacky.push(<rect key={`m${d.id}`} x={cx - 9} y={cy - 9} width="18" height="18" className="sq" />);
    } else if (d.stav === "volny") {
      const s = d.id === vyber ? 26 : 20;
      znacky.push(
        <g key={`m${d.id}`} className={`mk${d.id === vyber ? " mk--sel" : ""}`} data-id={d.id} role="button" tabIndex={0} aria-label={`${nr} – dům č. ${d.id}, volný, pozemek ${d.pozemek} m²`}>
          <rect x={cx - 22} y={cy - 22} width="44" height="44" className="hit" />
          <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} className="sq" />
          {T(cx, cy + 4, nr, "lab lab--mk", `t${d.id}`)}
        </g>,
      );
    } else if (d.stav === "rezervace") {
      znacky.push(
        <g key={`m${d.id}`} className="mk mk--r">
          <rect x={cx - 10} y={cy - 10} width="20" height="20" className="mk-r" />
          {T(cx, cy + 4, nr, "lab lab--mr", `t${d.id}`)}
        </g>,
      );
    } else {
      znacky.push(<g key={`m${d.id}`} className="mk mk--s">{T(cx, cy + 4, nr, "lab lab--ms", `t${d.id}`)}</g>);
    }
  }
  if (mini)
    return (
      <svg className="situ situ--mini" viewBox="30 40 920 490" aria-hidden="true">
        <rect x="40" y="256" width="910" height="56" className="road" />
        {DOMY.map((d) => { const g = GEO[d.id]; return <rect key={d.id} x={g.x} y={g.y} width={g.w} height={g.h} className="plot" />; })}
        {kusy}{znacky}
      </svg>
    );
  const body = (
    <>
      <rect x="40" y="256" width="910" height="56" className="road pc0" />
      <path d="M40 284H950" className="axis pc0" />
      <g className="plots">{DOMY.map((d) => { const g = GEO[d.id]; return <rect key={d.id} x={g.x} y={g.y} width={g.w} height={g.h} className="plot" />; })}</g>
      <g className="kusy">{kusy}</g>
      {!mini && <g className="dims">
        {popisky}
        <path d="M60 30H926M60 24v12M926 24v12M60 540H928M60 534v12M928 534v12" className="dim" />
        {!rot && T(493, 22, "ŘADA A · DOMY 01–07 · ZAHRADY NA SEVER", "lab lab--dim", "ra")}
        {!rot && T(494, 558, "ŘADA B · DOMY 08–14 · ZAHRADY NA JIH", "lab lab--dim", "rb")}
        {!rot && T(495, 276, "ULICE · NOVÁ KOMUNIKACE", "lab lab--road", "ul")}
        <g className="north"><circle cx="24" cy="60" r="12" /><path d="M24 50l5 14-5-3-5 3z" /></g>
        {T(24, 88, "S", "lab lab--dim", "n")}
      </g>}
      <g className="mks">{znacky}</g>
    </>
  );
  if (rot)
    return (
      <svg className="situ situ--rot" viewBox={`0 0 ${H} ${W}`} role="group" aria-label="Situace 14 domů v ulici, volné domy jsou oranžové" id={id}>
        <g transform={`translate(${H} 0) rotate(90)`}>{body}</g>
      </svg>
    );
  return (
    <svg className="situ" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Situace 14 domů v ulici, volné domy jsou oranžové" id={id}>
      {body}
    </svg>
  );
}

export function Pudorys({ mistnosti, w, h, hot, sc, popis, fid }: { mistnosti: Mistnost[]; w: number; h: number; hot: number; sc: number; popis: string; fid: string }) {
  const pad = 60;
  const W = w * sc, H = h * sc;
  const r = mistnosti[hot].r;
  const grid: string[] = [];
  for (let gx = 0; gx <= W; gx += 50) grid.push(`M${gx} -30V${H + 30}`);
  for (let gy = 0; gy <= H; gy += 50) grid.push(`M-30 ${gy}H${W + 30}`);
  const win = [0.12, 0.42, 0.7].map((wx) => `M${Math.round(W * wx)} 0h${Math.round(W * 0.14)}M${Math.round(W * (wx + 0.04))} ${H}h${Math.round(W * 0.12)}`).join("");
  return (
    <svg className="fp" viewBox={`0 0 ${W + pad * 2} ${H + pad * 2}`} role="img" aria-label={popis}>
      <defs>
        <filter id={fid} x="-10%" y="-10%" width="120%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves={3} seed={4} />
          <feDisplacementMap in="SourceGraphic" scale={14} />
        </filter>
        <clipPath id={`${fid}c`}><rect x={r[0] * sc + 4} y={r[1] * sc + 4} width={r[2] * sc - 8} height={r[3] * sc - 8} /></clipPath>
      </defs>
      <g transform={`translate(${pad} ${pad})`}>
        <path d={grid.join("")} className="grid" />
        <g clipPath={`url(#${fid}c)`}>
          <g className="pour" style={{ transformOrigin: `${r[0] * sc}px ${r[1] * sc}px` }}>
            <rect x={r[0] * sc + 6} y={r[1] * sc + 6} width={r[2] * sc - 12} height={Math.round(r[3] * sc * 0.78)} className="hot" filter={`url(#${fid})`} />
            <rect x={r[0] * sc + 6} y={r[1] * sc + 6} width={r[2] * sc - 12} height={Math.round(r[3] * sc * 0.55)} className="hot" />
          </g>
        </g>
        {mistnosti.map((m, i) => {
          const [x, y, ww, hh] = m.r.map((v) => v * sc);
          const cls = i === hot ? "rl rl--w" : "rl";
          return (
            <g key={i}>
              <rect x={x} y={y} width={ww} height={hh} className="rm" />
              {ww > 70 && hh > 50 && (
                <>
                  <text x={x + 10} y={y + 20} className={cls}>{m.n.toUpperCase()}</text>
                  <text x={x + 10} y={y + 34} className={`${cls} rl--a`}>{String(m.a).replace(".", ",")} m²</text>
                </>
              )}
            </g>
          );
        })}
        <rect x="0" y="0" width={W} height={H} className="ow" />
        <path d={win} className="win" />
        <path d={`M0 -34H${W}M0 -40v12M${W} -40v12M-34 0V${H}M-40 0h12M-40 ${H}h12`} className="dm" />
        <text x={W / 2} y={-42} className="dt">{(w * 100).toLocaleString("cs-CZ")}</text>
        <text x={-42} y={H / 2} className="dt" transform={`rotate(-90 -42 ${H / 2})`}>{(h * 100).toLocaleString("cs-CZ")}</text>
      </g>
    </svg>
  );
}

export function Axo({ druh }: { druh: "patrovy" | "prizemni" | "pozemek" | "zahrada" }) {
  const c30 = Math.cos(Math.PI / 6);
  const P = (x: number, y: number, z: number): [number, number] => [130 + (x - y) * c30, 150 + (x + y) * 0.5 - z];
  const seg = (a: [number, number], b: [number, number]) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  const vis: string[] = [], hid: string[] = [];
  const box = (x: number, y: number, z: number, w: number, d: number, h: number, skryte = true) => {
    const p = {
      a: P(x, y, z), b: P(x + w, y, z), c: P(x + w, y + d, z), d: P(x, y + d, z),
      e: P(x, y, z + h), f: P(x + w, y, z + h), g: P(x + w, y + d, z + h), hh: P(x, y + d, z + h),
    };
    for (const [m, n] of [["b", "c"], ["c", "d"], ["b", "f"], ["c", "g"], ["d", "hh"], ["e", "f"], ["f", "g"], ["g", "hh"], ["hh", "e"]] as const) vis.push(seg(p[m], p[n]));
    if (skryte) for (const [m, n] of [["a", "b"], ["a", "d"], ["a", "e"]] as const) hid.push(seg(p[m], p[n]));
  };
  let kruh = false;
  if (druh === "patrovy") { box(-40, -30, 0, 80, 60, 46); box(-40, -30, 46, 80, 46, 40); }
  else if (druh === "prizemni") { box(-60, -30, 0, 70, 60, 40); box(10, -30, 0, 50, 34, 40); }
  else if (druh === "pozemek") {
    box(-80, -60, 0, 160, 120, 0, false); box(-30, -40, 0, 56, 44, 30);
    for (let k = 0; k < 9; k++) hid.push(seg(P(-80 + k * 20, 20, 0), P(-80 + k * 20, 60, 0)));
  } else { kruh = true; box(-36, -26, 0, 72, 52, 40); }
  return (
    <svg className="iso" viewBox="0 0 260 230" aria-hidden="true">
      {kruh && <circle cx="130" cy="108" r="74" className="hd" pathLength={1} />}
      <path d={vis.join("")} className="vs" pathLength={1} />
      <path d={hid.join("")} className="hd" />
    </svg>
  );
}

export function Logo({ tenky = false }: { tenky?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M6 30V16l14-8 14 8v14L20 38zM6 16l14 8 14-8M20 24v14M13 20v12M27 20v12" fill="none" stroke="currentColor" strokeWidth={tenky ? 0.6 : 1.4} />
    </svg>
  );
}

export function Wordmark() {
  const ticks = [50, 262, 478, 706, 930, 1146, 1350];
  return (
    <svg className="wm" viewBox="0 0 1400 300" role="img" aria-label="Blatec">
      <defs>
        <pattern id="tk" width="12" height="300" patternUnits="userSpaceOnUse"><path d="M0 0v6M0 294v6" className="tick" /></pattern>
      </defs>
      <rect width="1400" height="300" fill="url(#tk)" />
      <path d="M0 46H1400M0 254H1400M0 150H1400" className="guide" />
      <text x="700" y="254" textAnchor="middle" className="wmt" textLength={1300} lengthAdjust="spacingAndGlyphs">BLATEC</text>
      <path d={ticks.map((x) => `M${x} 40v12M${x} 248v12`).join("")} className="cross" />
    </svg>
  );
}

export const Sipka = () => (
  <svg className="ar" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
);
