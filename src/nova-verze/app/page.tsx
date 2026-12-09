import { Axo, Logo, Pudorys, Sipka, Situace, Wordmark } from "@/components/Draw";
import Motion from "@/components/Motion";
import { html } from "@/lib/staticky";
import {
  CESTY, DOMY, KIT, KROKY, MAIL, MIN_CENA, POZEMKY, PUDORYS_A, PUDORYS_B, REZERVACE, TEL, TEL_TXT, TYPY, V6, VOLNE,
  kc, nb, typPocet, typRozsah, zahrada,
} from "@/lib/data";

const BASE = "/nova-verze";
const img = (n: string) => `${BASE}/img/${n}`;
const srcset = (n: string) => `${img(`${n}-800.webp`)} 800w, ${img(`${n}-1600.webp`)} 1600w`;
const H8 = DOMY[7];
const H4 = DOMY[3];

const DATA_DOMU = DOMY.map((d) => ({
  id: d.id, typ: TYPY[d.typ].label, disp: TYPY[d.typ].disp, plocha: String(TYPY[d.typ].plocha).replace(".", ","),
  pozemek: d.pozemek, cena: d.cena ? kc(d.cena) : "na dotaz", zahrada: zahrada(d.id), stav: d.stav,
}));

function Ticker() {
  const t = [`${VOLNE.length} volných domů`, `od ${MIN_CENA} mil. Kč`, `pozemky ${POZEMKY}`, "15 minut do Olomouce", "2 stání u každého domu", "zděné domy, tepelné čerpadlo"];
  const jedna = t.map((s, i) => (
    <span key={i} className="tk__i"><span>{s.toUpperCase()}</span><i /></span>
  ));
  return (
    <div className="tk">
      <p className="vh">{t.join(", ")}</p>
      <div className="tk__t" aria-hidden="true">{jedna}{jedna}</div>
    </div>
  );
}

function Vykres({ k, className }: { k: string; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: V[k] }} />;
}
let V: Record<string, string> = {};

export default async function Page() {
  V = {
    s1: await html(<Situace id="s1" />), s2: await html(<Situace rot id="s2" />), s3: await html(<Situace mini id="s3" />),
    pa: await html(<Pudorys mistnosti={PUDORYS_A} w={115} h={90} hot={0} sc={4.4} popis="Půdorys přízemí patrového domu. Obývací pokoj s kuchyní má 42,8 m²." fid="ink1" />),
    pb: await html(<Pudorys mistnosti={PUDORYS_B} w={140} h={90} hot={7} sc={3.4} popis="Půdorys přízemního domu. Ložnice má 14,6 m², obývací pokoj s kuchyní 44,6 m²." fid="ink2" />),
    wm: await html(<Wordmark />),
    patrovy: await html(<Axo druh="patrovy" />), prizemni: await html(<Axo druh="prizemni" />), pozemek: await html(<Axo druh="pozemek" />), zahrada: await html(<Axo druh="zahrada" />),
  };
  const bunky: [string, string, "patrovy" | "prizemni" | "pozemek" | "zahrada", string, string][] = [
    ["PATROVÝ", "01", "patrovy", "5+kk · 142,6 m²", `Obytné přízemí s pracovnou, ložnice v patře. ${typPocet("patrovy")} domů, pozemky ${typRozsah("patrovy")}.`],
    ["PŘÍZEMNÍ", "02", "prizemni", "4+kk · 118,4 m²", `Všechno na jednom podlaží, bez schodů. ${typPocet("prizemni")} domů, pozemky ${typRozsah("prizemni")}.`],
    ["POZEMKY", "03", "pozemek", POZEMKY, "Každý dům má vlastní zahradu a dvě parkovací stání přímo u domu."],
    ["ZAHRADA", "04", "zahrada", "zahrady na jih", "Domy 08–14 mají zahradu na jih, domy 01–07 na sever. Vyberte si podle toho, kde chcete mít slunce."],
  ];
  const radky: [string, string, string][] = [
    ["Volných domů", String(VOLNE.length), "M4 20V10l8-6 8 6v10zM9 20v-6h6v6"],
    ["V rezervaci", String(REZERVACE.length), "M6 3h12v18l-6-4-6 4z"],
    ["Zahrady na jih", "08–14", "M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8"],
    ["Stání u domu", "2", "M3 16V11l2-5h14l2 5v5zM3 16v3h3v-3M18 16v3h3v-3M6.5 13h1M16.5 13h1"],
  ];
  const kresby = [
    <Vykres className="sa" key="a" k="s3" />,
    <div className="sa sa--ph" key="b">
      <img src={img("vstup-sk-800.webp")} srcSet={srcset("vstup-sk")} sizes="(max-width:720px) 92vw, 520px" width={800} height={450} alt="Náčrt vstupu patrového domu s dřevěným obkladem" loading="lazy" decoding="async" />
      <span className="tag"><b>PAVEL ČUNDRLA</b>IMPULS REALITY · PRODEJCE</span>
    </div>,
    <div className="sa sa--rt" key="c">
      <svg viewBox="0 0 400 260" aria-hidden="true">
        <rect x="40" y="30" width="320" height="200" className="plot" />
        <path d="M120 70h120v90H120z" className="wall" />
        <path d="M60 210l60-50 90 20 70-120 50 40" className="route" pathLength={1} />
        {[[60, 210], [120, 160], [210, 180], [280, 60], [330, 100]].map(([x, y]) => <rect key={x} x={x - 7} y={y - 7} width="14" height="14" className="node" />)}
      </svg>
      <div className="lp"><p>NA POZEMKU PROJDETE</p><ul><li>pozemek a orientaci</li><li>půdorysy domů</li><li>financování</li><li>termíny stavby</li></ul></div>
    </div>,
  ];

  return (
    <>
      <a className="skip" href="#obsah">Přeskočit na obsah</a>
      <div className="ld" aria-hidden="true">
        <div className="ld__w">
          <div className="ld__art"><img src={img("uvod-sk-1600.webp")} srcSet={srcset("uvod-sk")} sizes="(max-width:720px) 800px, 1250px" width={1600} height={900} alt="" /></div>
          <span className="ld__l"><b className="ld__n" /></span>
        </div>
        <div className="ld__b">
          <p className="d">14 RODINNÝCH DOMŮ<br />V BLATCI</p>
          <dl><div><dt>PROJEKT</dt><dd>Blatec · Haná</dd></div><div><dt>STAVÍ</dt><dd>HP DOMY</dd></div><div><dt>DOMŮ</dt><dd>14 · volných {VOLNE.length}</dd></div><div><dt>DO OLOMOUCE</dt><dd>8 km · 15 min</dd></div></dl>
          <ol><li>001 NAČÍTÁM SITUACI</li><li>002 KRESLÍM ULICI</li><li>003 POZEMKY {POZEMKY.toUpperCase()}</li><li>004 STAV DOMŮ: {VOLNE.length} VOLNÝCH</li><li className="o">005 PŘIPRAVENO_</li></ol>
        </div>
      </div>

      <div className="frame">
        <span className="rul rul--l" aria-hidden="true" /><span className="rul rul--r" aria-hidden="true" />
        <header className="hd row">
          <a className="hd__logo c" href={`${BASE}/`} aria-label="BLATEC HP DOMY – úvod"><Logo /><b>BLATEC</b><small>HP DOMY</small></a>
          <nav className="hd__nav" aria-label="Hlavní">
            <a className="c" href="#domy">DOMY<i /></a><a className="c" href="#situace">SITUACE<i /></a><a className="c" href="#lokalita">LOKALITA<i /></a>
            <a className="c" href={`${V6}standardy.html`}>STANDARDY<i /></a><a className="c c--o" href="#prohlidka">PROHLÍDKA<Sipka /></a>
          </nav>
          <button className="hd__m c" type="button" aria-expanded="false" aria-controls="menu">MENU</button>
          <a className="hd__mo c c--o" href="#prohlidka">PROHLÍDKA</a>
        </header>
        <nav className="menu" id="menu" aria-label="Menu" hidden>
          <a href="#domy">Domy</a><a href="#situace">Situace</a><a href="#lokalita">Lokalita</a><a href={`${V6}standardy.html`}>Standardy</a><a href={`${V6}galerie.html`}>Galerie</a><a className="o" href="#prohlidka">Domluvit prohlídku</a>
          <p className="lbl">PRODEJ · PAVEL ČUNDRLA</p><a className="menu__t" href={`tel:${TEL}`}>{TEL_TXT}</a>
        </nav>

        <main id="obsah">
          <section className="hero">
            <div className="hero__art c" data-reveal>
              <span className="cr cr--tl" /><span className="cr cr--tr" /><span className="cr cr--bl" /><span className="cr cr--br" />
              <div className="hero__img">
                <img className="sk" src={img("uvod-sk-1600.webp")} srcSet={srcset("uvod-sk")} sizes="(max-width:720px) 800px, 1240px" width={1600} height={900} alt="Náčrt patrového domu v nové ulici v Blatci" fetchPriority="high" />
                <img className="ph" src={img("uvod-1600.webp")} srcSet={srcset("uvod")} sizes="(max-width:720px) 800px, 1240px" width={1600} height={900} alt="" aria-hidden="true" decoding="async" loading="lazy" />
                <span className="scan" aria-hidden="true"><b>NÁČRT</b><b>VIZUALIZACE</b></span>
              </div>
              <p className="meta meta--tl">LIST 01 · ULICE S PATROVÝMI DOMY</p>
              <p className="meta meta--tr">[NAJEĎTE NA DŮM]</p>
              <a className="pin" href={`${V6}dum-8.html`} style={{ left: "55%", top: "42%" }}>
                <span className="call"><b>DŮM Č. 08</b>VOLNÝ · {H8.pozemek} M² · 5+KK</span>
              </a>
            </div>
            <div className="hero__bar row">
              <h1 className="c d hero__h">14 rodinných domů v&nbsp;Blatci u&nbsp;Olomouce</h1>
              <div className="hero__side">
                <div className="row">
                  <p className="c hero__t">{nb("Patrové a přízemní domy s vlastní zahradou, osm kilometrů od Olomouce. Zděné, s tepelným čerpadlem a dvěma stáními u domu. Stavíme my, HP DOMY.")}</p>
                  <a className="c hero__cta" href="#situace"><span>VYBRAT DŮM</span><Sipka /></a>
                </div>
                <Ticker />
              </div>
            </div>
          </section>

          <section className="intro row" aria-labelledby="t-intro">
            <div className="intro__art c">
              <div className="sun" aria-hidden="true"><i />{[[22, 74, 5], [41, 71, 3], [57, 77, 6], [66, 72, 3], [80, 75, 2], [33, 78, 4]].map(([l, t, w]) => <b key={l} style={{ left: `${l}%`, top: `${t}%`, width: w, height: w }} />)}</div>
              <img src={img("typb-sk-800.webp")} srcSet={srcset("typb-sk")} sizes="(max-width:720px) 160vw, 66vw" width={1600} height={900} alt="Náčrt přízemního domu s dřevěným obkladem" loading="lazy" decoding="async" />
              <span className="meta meta--bl">TYP B · PŘÍZEMNÍ 4+KK</span>
            </div>
            <div className="intro__r">
              <div className="intro__txt c">
                <h2 id="t-intro" className="d d--m sp">{nb("Ulice čtrnácti domů na kraji Blatce. Zahrada za domem, dvě stání před ním a Olomouc za patnáct minut.")}</h2>
                <a className="btn" href={`${V6}o-projektu.html`}><span>O PROJEKTU</span><i /><Sipka /></a>
              </div>
              <div className="kit">
                <div className="kit__h row"><span className="c lbl">STANDARD KAŽDÉHO DOMU</span><button className="c kit__a" type="button" aria-label="Předchozí" data-kit="-1">←</button><button className="c kit__a" type="button" aria-label="Další" data-kit="1">→</button></div>
                <ul className="kit__l row">
                  {KIT.map(([n, p]) => (
                    <li className="kit__i c" key={n}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={p} fill="none" stroke="currentColor" strokeWidth="1.1" /></svg><span>{n.toUpperCase()}</span></li>
                  ))}
                </ul>
                <p className="c lbl lbl--s">ZDĚNÁ STAVBA · ŽELEZOBETONOVÝ STROP · TEPELNÉ ČERPADLO · PODLAHOVÉ TOPENÍ · TROJSKLA</p>
              </div>
            </div>
          </section>

          <section className="types" id="domy" aria-labelledby="t-domy">
            <div className="sh row">
              <div className="c sh__l"><p className="lbl">DOMY</p><h2 id="t-domy" className="d sp">Dva typy domů, čtrnáct pozemků</h2></div>
              <p className="c sh__r">{nb("Domy stojí v jedné nové ulici. Patrové mají pět pokojů, přízemní čtyři. Ceny jsou uvedené včetně pozemku.")}</p>
            </div>
            <div className="cells row">
              {bunky.map(([a, n, k, t, p]) => (
                <article className="cell c" key={n}>
                  <header><span className="lbl">{a}</span><span className="lbl lbl--g">[{n}]</span></header>
                  <Vykres k={k} className="iso-w" />
                  <div className="cell__b"><h3 className="d d--s">{nb(t).toUpperCase()}</h3><p>{nb(p)}</p></div>
                </article>
              ))}
            </div>
          </section>

          <section className="big c" aria-hidden="true">
            <span className="cr cr--tl" /><span className="cr cr--tr" /><span className="cr cr--bl" /><span className="cr cr--br" />
            <p className="big__h d"><span>Od náčrtu</span><br /><span>k&nbsp;vašemu domu</span></p>
          </section>

          <section className="map row" id="situace" aria-labelledby="t-situ">
            <div className="map__l c">
              <Vykres className="map__svg" k="s1" />
              <Vykres className="map__svg map__svg--m" k="s2" />
              <div className="note" aria-live="polite">
                <div className="note__s">
                  <p className="note__h">SITUACE</p>
                  <p className="note__b" data-steps={JSON.stringify(["Čtrnáct pozemků ve dvou řadách. Mezi nimi nová ulice.", "Plochy pozemků od 529 do 728 m². Řada B má zahrady na jih.", "Oranžové domy jsou volné. Klikněte na dům a ukáže se jeho karta."])}>
                    {nb("Oranžové domy jsou volné. Klikněte na dům a ukáže se jeho karta s cenou a půdorysem.")}
                  </p>
                  <p className="note__f">[KLIKNĚTE NA DŮM]</p>
                </div>
                <div className="note__d" hidden />
                <span className="note__bar" />
              </div>
              <div className="legend"><span><i className="lg lg--v" />VOLNÝ</span><span><i className="lg lg--r" />REZERVACE</span><span><i className="lg lg--s" />PRODANÝ</span></div>
            </div>
            <div className="map__r">
              <p className="c lbl map__k">VAŠE ULICE.<br />VÁŠ POZEMEK.<br />VÁŠ DŮM.</p>
              <div className="c map__t"><h2 id="t-situ" className="d sp">Vyberte si dům v&nbsp;ulici</h2><p>{nb("Situace ukazuje všech čtrnáct pozemků, orientaci zahrad i to, kde budete parkovat.")}</p></div>
              <ul className="srows">
                {radky.map(([t, v, p]) => (
                  <li className="row" key={t}><span className="c">{t}<b>{v}</b></span><span className="c ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={p} fill="none" stroke="currentColor" strokeWidth="1.2" /></svg></span></li>
                ))}
              </ul>
            </div>
          </section>

          <section className="hs" aria-label="Typy domů a půdorysy">
            <div className="hs__row row">
              <div className="c hs__l"><span className="lbl lbl--g">[01]</span><h2 className="d sp">Patrový dům</h2></div>
              <div className="c hs__m">
                <div className="sheet">
                  <Vykres k="pa" />
                  <p className="tb"><b>PŮDORYS PŘÍZEMÍ</b><span>TYP A · 5+KK</span><span>142,6 M²</span><span>M 1:100</span></p>
                </div>
                <div className="hc">
                  <p className="hc__h"><span>DŮM Č. 08</span><span className="st">VOLNÝ</span></p>
                  <dl><div><dt>Cena s pozemkem</dt><dd>{kc(H8.cena as number)}</dd></div><div><dt>Pozemek</dt><dd>{H8.pozemek} m²</dd></div><div><dt>Dispozice</dt><dd>5+kk · 142,6 m²</dd></div><div><dt>Zahrada</dt><dd>{zahrada(8)}</dd></div></dl>
                  <a className="hc__b" href="#prohlidka">DOMLUVIT PROHLÍDKU<Sipka /></a>
                </div>
              </div>
              <div className="c hs__r"><p>{nb("Obývací pokoj s kuchyní má 42,8 m². V přízemí je i pracovna, v patře ložnice se šatnou, dva pokoje a koupelna.")}</p><a className="lnk" href={`${V6}dum-8.html`}><span>DETAIL DOMU Č. 08</span><Sipka /></a></div>
            </div>
            <div className="hs__row row">
              <div className="c hs__l"><span className="lbl lbl--g">[02]</span><h2 className="d sp">Přízemní dům</h2></div>
              <div className="c hs__m hs__m--b">
                <div className="sheet sheet--s">
                  <Vykres k="pb" />
                  <p className="tb"><b>PŮDORYS</b><span>TYP B · 4+KK</span><span>118,4 M²</span><span>M 1:100</span></p>
                </div>
                <div className="chk">
                  <p className="chk__h">DŮM Č. 04 · OD {MIN_CENA} MIL. KČ</p>
                  <ul><li>Ložnice se šatnou 14,6 + 4,4 m²</li><li>Dva pokoje 11,8 a 11,6 m²</li><li>Pozemek {H4.pozemek} m², zahrada na {zahrada(4)}</li></ul>
                </div>
              </div>
              <div className="c hs__r"><p>{nb("Všechny místnosti na jednom podlaží, bez schodů. Ložnice se šatnou, dva pokoje a obývací pokoj s kuchyní 44,6 m².")}</p><a className="lnk" href={`${V6}dum-4.html`}><span>DETAIL DOMU Č. 04</span><Sipka /></a></div>
            </div>
          </section>

          <section className="proc" aria-labelledby="t-proc">
            <div className="sh row">
              <div className="c sh__l"><p className="lbl">PROHLÍDKA</p><h2 id="t-proc" className="d sp">Jak probíhá prohlídka</h2></div>
              <div className="c sh__r"><p>{nb("Prodej domů zajišťuje Impuls Reality. Prohlídka je nezávazná a probíhá přímo na pozemku v Blatci, kde uvidíte ulici, orientaci zahrad i okolí.")}</p><p className="lbl lbl--g">[POKRAČUJTE DOLŮ]</p></div>
            </div>
            <ol className="steps">
              {KROKY.map(([t, p], i) => (
                <li className={`step row${i % 2 ? " step--r" : ""}`} key={t}>
                  <div className="c step__a">{kresby[i]}</div><div className="c step__e" />
                  <div className="step__bar"><span className="step__n">0{i + 1}</span><h3 className="d">{t.toUpperCase()}</h3><p>{nb(p)}</p><i /></div>
                  <span className="step__ln" aria-hidden="true" />
                </li>
              ))}
            </ol>
          </section>

          <section className="lok row" id="lokalita" aria-labelledby="t-lok">
            <div className="c lok__art">
              <span className="cir" aria-hidden="true" /><span className="bar" aria-hidden="true" />
              <img src={img("terasa-sk-800.webp")} srcSet={srcset("terasa-sk")} sizes="(max-width:720px) 150vw, 64vw" width={1600} height={900} alt="Náčrt zahrady s terasou a bazénem u přízemního domu" loading="lazy" decoding="async" />
            </div>
            <div className="c lok__r">
              <p className="lbl">LOKALITA</p>
              <h2 id="t-lok" className="d sp">Olomouc za patnáct minut</h2>
              <p className="lok__t">{nb("Klid vesnice na Hané, město na dosah. Blatec leží osm kilometrů jižně od Olomouce, vlakem jste v centru za dvacet minut.")}</p>
              <ul className="acc">
                {CESTY.map((c, i) => (
                  <li key={c.misto}>
                    <details open={i === 0}>
                      <summary><b>{c.misto.toUpperCase()}</b><span>{c.km} km</span><i aria-hidden="true" /></summary>
                      <div><span>{c.pozn}</span><span>autem {c.auto} min</span>{c.vlak ? <span>vlakem {c.vlak} min</span> : null}</div>
                    </details>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="viz c" aria-labelledby="t-viz">
            <h2 id="t-viz" className="vh">Vizualizace patrového domu</h2>
            <div className="viz__w" data-split>
              <img className="ph" src={img("ulice-1600.webp")} srcSet={srcset("ulice")} sizes="100vw" width={1600} height={900} alt="Vizualizace patrového domu s krytým stáním v Blatci" loading="lazy" decoding="async" />
              <img className="sk" src={img("ulice-sk-1600.webp")} srcSet={srcset("ulice-sk")} sizes="100vw" width={1600} height={900} alt="" aria-hidden="true" loading="lazy" decoding="async" />
              <span className="scan scan--v"><b>NÁČRT</b><b>VIZUALIZACE</b>
                <input className="viz__r" type="range" min={5} max={95} defaultValue={48} aria-label="Poměr náčrtu a vizualizace" />
                <em aria-hidden="true">48 %</em>
              </span>
            </div>
            <p className="viz__cap row"><span className="c lbl">VIZUALIZACE · PATROVÝ DŮM S KRYTÝM STÁNÍM</span><span className="c lbl lbl--g">TÁHNĚTE ←→</span><a className="c lbl lnk" href={`${V6}galerie.html`}>GALERIE <Sipka /></a></p>
          </section>

          <section className="cta c" id="prohlidka" aria-labelledby="t-cta">
            <span className="cd cd--1">[POZEMEK {H8.pozemek} M²]</span><span className="cd cd--2">[DŮM Č. 08]</span><span className="cd cd--3">[ZAHRADA · JIH]</span><span className="cd cd--4">[2 STÁNÍ]</span>
            <h2 id="t-cta" className="d sp">Přijďte se podívat do Blatce</h2>
            <p>{nb("Prohlídka je nezávazná a probíhá přímo na pozemku. Projdete ulici, půdorysy i financování.")}</p>
            <div className="cta__b">
              <a className="btnO" href={`${V6}kontakt.html`}><span>DOMLUVIT PROHLÍDKU</span><i /><Sipka /></a>
              <a className="tel" href={`tel:${TEL}`}>{TEL_TXT}</a>
            </div>
          </section>
        </main>

        <footer className="ft">
          <div className="row ft__g">
            <div className="c ft__s"><p className="d d--s">14 RODINNÝCH DOMŮ V&nbsp;BLATCI U&nbsp;OLOMOUCE</p></div>
            <div className="c"><p className="lbl">PROJEKT</p><a className="on" href={`${BASE}/`}>Úvod</a><a href="#domy">Domy</a><a href="#situace">Situace</a><a href="#lokalita">Lokalita</a><a href={`${V6}standardy.html`}>Standardy</a></div>
            <div className="c"><p className="lbl">PRODEJ</p><span>Pavel Čundrla</span><span>Impuls Reality</span><a href={`tel:${TEL}`}>{TEL_TXT}</a><a href={`mailto:${MAIL}`}>{MAIL}</a></div>
            <div className="c"><p className="lbl">STAVÍ</p><span>HP DOMY</span><span>Blatec, okres Olomouc</span><p className="lbl ft__w">NABÍDKA DOMŮ</p><a className="in" href={`${V6}nabidka.html`}>Všech {VOLNE.length} volných domů <i>→</i></a></div>
            <div className="c ft__logo"><Logo tenky /></div>
          </div>
          <Vykres className="ft__wm" k="wm" />
          <div className="row ft__b"><span className="c lbl">© 2026 HP DOMY · BLATEC</span><a className="c" href={`${V6}kontakt.html`}>Kontakt</a><a className="c" href="#obsah">Nahoru ↑</a></div>
        </footer>
      </div>
      <script type="application/json" id="domy-data" dangerouslySetInnerHTML={{ __html: JSON.stringify(DATA_DOMU) }} />
      <Motion />
    </>
  );
}
