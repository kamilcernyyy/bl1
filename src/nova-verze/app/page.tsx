import { Logo, Pudorys, Sipka, Situace, Wordmark } from "@/components/Draw";
import Motion from "@/components/Motion";
import { html } from "@/lib/staticky";
import {
  CESTY, DOMY, KIT, MAIL, MIN_CENA, POZEMKY, PUDORYS_A, PUDORYS_B, TEL, TEL_TXT, TYPY, V6, VOLNE,
  kc, nb, typPocet, typRozsah, zahrada, type Dum,
} from "@/lib/data";

const BASE = "/nova-verze";
const img = (n: string) => `${BASE}/img/${n}`;
const srcset = (n: string) => `${img(`${n}-800.webp`)} 800w, ${img(`${n}-1600.webp`)} 1600w`;
const nr = (id: number) => String(id).padStart(2, "0");
const STAV = { volny: "Volný", rezervace: "Rezervace", prodany: "Prodáno" } as const;

// Data pro klientskou část (detail domu, poptávka)
const DATA_DOMU = DOMY.map((d) => ({
  id: d.id, typ: d.typ, label: TYPY[d.typ].label, disp: TYPY[d.typ].disp, plocha: String(TYPY[d.typ].plocha).replace(".", ","),
  pozemek: d.pozemek, cena: d.cena ? kc(d.cena) : "Cena na dotaz", zahrada: zahrada(d.id), stav: d.stav,
}));

// Náčrt, který se po příjezdu plynule promění ve vizualizaci
function Promena({ n, alt, sizes, eager = false, className = "" }: { n: string; alt: string; sizes: string; eager?: boolean; className?: string }) {
  return (
    <div className={`pm ${className}`} data-pm>
      <img className="pm__sk" src={img(`${n}-sk-1600.webp`)} srcSet={srcset(`${n}-sk`)} sizes={sizes} width={1600} height={900} alt="" aria-hidden="true"
        {...(eager ? { fetchPriority: "high" as const } : { loading: "lazy" as const, decoding: "async" as const })} />
      <img className="pm__ph" src={img(`${n}-1600.webp`)} srcSet={srcset(n)} sizes={sizes} width={1600} height={900} alt={alt} decoding="async"
        {...(eager ? {} : { loading: "lazy" as const })} />
      <span className="pm__tag" aria-hidden="true"><b>NÁČRT</b><b>VIZUALIZACE</b></span>
    </div>
  );
}

function Karta({ d }: { d: Dum }) {
  const t = TYPY[d.typ];
  const volny = d.stav === "volny";
  return (
    <li className={`hk hk--${d.stav}`} data-id={d.id} data-typ={d.typ} data-stav={d.stav}>
      <span className="hk__n">{nr(d.id)}</span>
      <div className="hk__b">
        <p className="hk__t"><b>{t.label} {t.disp}</b><span>{String(t.plocha).replace(".", ",")} m²</span></p>
        <p className="hk__m">Pozemek {d.pozemek} m² · zahrada na {zahrada(d.id)}</p>
        <p className="hk__c">{d.cena ? kc(d.cena) : "Cena na dotaz"}</p>
      </div>
      <span className={`hk__s hk__s--${d.stav}`}>{STAV[d.stav]}</span>
      <div className="hk__a">
        <button type="button" className="hk__d" data-detail={d.id}>Detail domu<Sipka /></button>
        {volny && (
          <button type="button" className="hk__p" data-pridat={d.id} aria-pressed="false" aria-label={`Přidat dům č. ${d.id} do poptávky`}>
            <span className="hk__p-off">+ Do poptávky</span><span className="hk__p-on">✓ V poptávce</span>
          </button>
        )}
      </div>
    </li>
  );
}

export default async function Page() {
  const V = {
    s1: await html(<Situace id="s1" />),
    s2: await html(<Situace rot id="s2" />),
    pa: await html(<Pudorys mistnosti={PUDORYS_A} w={115} h={90} hot={0} sc={4.4} popis="Půdorys přízemí patrového domu. Obývací pokoj s kuchyní má 42,8 m²." fid="ink1" />),
    pb: await html(<Pudorys mistnosti={PUDORYS_B} w={140} h={90} hot={0} sc={3.4} popis="Půdorys přízemního domu. Obývací pokoj s kuchyní má 44,6 m²." fid="ink2" />),
    pa2: await html(<Pudorys mistnosti={PUDORYS_A} w={115} h={90} hot={0} sc={4.4} popis="Půdorys přízemí patrového domu. Obývací pokoj s kuchyní má 42,8 m²." fid="ink3" />),
    pb2: await html(<Pudorys mistnosti={PUDORYS_B} w={140} h={90} hot={0} sc={3.4} popis="Půdorys přízemního domu. Obývací pokoj s kuchyní má 44,6 m²." fid="ink4" />),
    wm: await html(<Wordmark />),
  };
  const Vykres = ({ k, className }: { k: keyof typeof V; className?: string }) => <div className={className} dangerouslySetInnerHTML={{ __html: V[k] }} />;
  const volnePatrove = VOLNE.filter((d) => d.typ === "patrovy").length;
  const volnePrizemni = VOLNE.filter((d) => d.typ === "prizemni").length;
  const typy = [
    { k: "patrovy" as const, n: "ulice", alt: "Vizualizace patrového domu s krytým stáním", pl: "pa" as const, vol: volnePatrove,
      txt: "Obytné přízemí s obývacím pokojem, kuchyní a pracovnou. V patře ložnice se šatnou, dva pokoje a koupelna.",
      fakta: [["Dispozice", "5+kk"], ["Užitná plocha", "142,6 m²"], ["Pozemky", typRozsah("patrovy")], ["Domů v ulici", String(typPocet("patrovy"))]] },
    { k: "prizemni" as const, n: "typb", alt: "Vizualizace přízemního domu s dřevěným obkladem", pl: "pb" as const, vol: volnePrizemni,
      txt: "Všechny místnosti na jednom podlaží, bez schodů. Obývací pokoj s kuchyní 44,6 m², ložnice se šatnou a dva pokoje.",
      fakta: [["Dispozice", "4+kk"], ["Užitná plocha", "118,4 m²"], ["Pozemky", typRozsah("prizemni")], ["Domů v ulici", String(typPocet("prizemni"))]] },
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
        <header className="hd">
          <a className="hd__logo" href={`${BASE}/`}><Logo /><b>BLATEC</b><small>HP DOMY</small></a>
          <nav className="hd__nav" aria-label="Hlavní">
            <a href="#domy">Domy</a><a href="#typy">Typy domů</a><a href="#lokalita">Lokalita</a><a href="#poptavka">Prohlídka</a>
          </nav>
          <a className="hd__pop" href="#poptavka"><span>POPTÁVKA</span><b className="pocet" data-pocet aria-label="vybraných domů">0</b></a>
          <button className="hd__m" type="button" aria-expanded="false" aria-controls="menu">MENU</button>
        </header>
        <nav className="menu" id="menu" aria-label="Menu" inert>
          <a href="#domy">Vybrat dům</a><a href="#typy">Typy domů</a><a href="#lokalita">Lokalita</a><a href="#poptavka" className="o">Poptávka a prohlídka</a>
          <p className="lbl">PRODEJ · PAVEL ČUNDRLA, IMPULS REALITY</p><a className="menu__t" href={`tel:${TEL}`}>{TEL_TXT}</a>
        </nav>

        <main id="obsah">
          {/* 1 · ÚVOD – co to je a jak koupit */}
          <section className="hero">
            <div className="hero__art">
              <span className="cr cr--tl" /><span className="cr cr--tr" /><span className="cr cr--bl" /><span className="cr cr--br" />
              <Promena n="uvod" eager className="pm--hero" sizes="(max-width:720px) 800px, 1240px" alt="Vizualizace patrového domu v nové ulici v Blatci" />
              <p className="meta meta--tl">LIST 01 · NOVÁ ULICE V BLATCI</p>
            </div>
            <div className="hero__in">
              <div className="hero__l">
                <p className="lbl">BLATEC · 8 KM OD OLOMOUCE</p>
                <h1 className="d hero__h">14 rodinných domů v&nbsp;Blatci</h1>
              </div>
              <div className="hero__r">
                <p className="hero__t">{nb(`Patrové a přízemní domy s vlastní zahradou a dvěma stáními u domu. Volných je ${VOLNE.length}, ceny s pozemkem od ${MIN_CENA} mil. Kč.`)}</p>
                <div className="hero__a">
                  <a className="btnO" href="#domy"><span>VYBRAT DŮM</span><i /><Sipka /></a>
                  <a className="btn" href="#poptavka"><span>DOMLUVIT PROHLÍDKU</span><i /><Sipka /></a>
                </div>
              </div>
            </div>
            <ol className="jak" aria-label="Jak koupit dům v Blatci">
              <li><a href="#domy"><span className="jak__n">01</span><b>Vyberte dům</b><span>{nb("Projděte volné domy v ulici a otevřete si jejich detail.")}</span></a></li>
              <li><a href="#domy"><span className="jak__n">02</span><b>Přidejte do poptávky</b><span>{nb("Jeden dům nebo víc. Výběr vám tu zůstane.")}</span></a></li>
              <li><a href="#poptavka"><span className="jak__n">03</span><b>Domluvte prohlídku</b><span>{nb("Prodejce se ozve a ukáže vám domy přímo na místě.")}</span></a></li>
            </ol>
          </section>

          {/* 2 · KATALOG – situace + seznam domů */}
          <section className="kat" id="domy" aria-labelledby="t-domy">
            <div className="sh">
              <div><p className="lbl">KROK 01 · VÝBĚR DOMU</p><h2 id="t-domy" className="d sp">Vyberte si dům v&nbsp;ulici</h2></div>
              <p className="sh__t">{nb("Na situaci vidíte všech čtrnáct pozemků, volné domy jsou oranžové. Klikněte na dům nebo na kartu a otevře se detail s cenou a půdorysem.")}</p>
            </div>
            <div className="fl" role="group" aria-label="Filtr domů">
              <div className="fl__g">
                <button type="button" className="fl__b is-on" data-typ="vse" aria-pressed="true">Všechny typy</button>
                <button type="button" className="fl__b" data-typ="patrovy" aria-pressed="false">Patrové 5+kk</button>
                <button type="button" className="fl__b" data-typ="prizemni" aria-pressed="false">Přízemní 4+kk</button>
              </div>
              <label className="fl__v"><input type="checkbox" data-jen-volne defaultChecked /><span>Jen volné domy</span></label>
              <p className="fl__n" aria-live="polite"><span data-zobrazeno>{VOLNE.length}</span> z&nbsp;14 domů</p>
            </div>
            <div className="kat__in">
              <div className="kat__map">
                <div className="kat__st">
                  <Vykres className="map__svg" k="s1" />
                  <details className="map__m">
                    <summary>Zobrazit situaci ulice</summary>
                    <Vykres k="s2" />
                  </details>
                  <div className="legend"><span><i className="lg lg--v" />Volný</span><span><i className="lg lg--r" />Rezervace</span><span><i className="lg lg--s" />Prodáno</span></div>
                </div>
              </div>
              <ul className="kat__l" aria-label="Domy v ulici">
                {DOMY.map((d) => <Karta key={d.id} d={d} />)}
              </ul>
            </div>
          </section>

          {/* 3 · TYPY DOMŮ */}
          <section className="typy" id="typy" aria-labelledby="t-typy">
            <div className="sh">
              <div><p className="lbl">DVA TYPY DOMŮ</p><h2 id="t-typy" className="d sp">Patro, nebo všechno v&nbsp;přízemí</h2></div>
              <p className="sh__t">{nb("Domy jsou zděné, s tepelným čerpadlem, podlahovým topením a trojskly. Liší se dispozicí a velikostí.")}</p>
            </div>
            {typy.map((t, i) => (
              <article className={`typ${i % 2 ? " typ--r" : ""}`} key={t.k}>
                <Promena n={t.n} sizes="(max-width:1023px) 100vw, 58vw" alt={t.alt} className="typ__img" />
                <div className="typ__b">
                  <p className="lbl lbl--g">[0{i + 1}]</p>
                  <h3 className="d">{TYPY[t.k].label} dům</h3>
                  <p className="typ__t">{nb(t.txt)}</p>
                  <dl className="typ__f">{t.fakta.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
                  <button type="button" className="btnO" data-filtr={t.k}><span>ZOBRAZIT VOLNÉ ({t.vol})</span><i /><Sipka /></button>
                </div>
                <div className="typ__pl">
                  <Vykres k={t.pl} />
                  <p className="tb"><b>{i ? "PŮDORYS" : "PŮDORYS PŘÍZEMÍ"}</b><span>TYP {i ? "B" : "A"}</span><span>{TYPY[t.k].plocha.toString().replace(".", ",")} M²</span><span>M 1:100</span></p>
                </div>
              </article>
            ))}
          </section>

          {/* 4 · STANDARD */}
          <section className="std" aria-labelledby="t-std">
            <div className="std__art">
              <div className="sun" aria-hidden="true"><i />{[[22, 74, 5], [41, 71, 3], [57, 77, 6], [66, 72, 3], [80, 75, 2], [33, 78, 4]].map(([l, t, w]) => <b key={l} style={{ left: `${l}%`, top: `${t}%`, width: w, height: w }} />)}</div>
              <img src={img("vstup-sk-800.webp")} srcSet={srcset("vstup-sk")} sizes="(max-width:1023px) 130vw, 60vw" width={1600} height={900} alt="Náčrt vstupu do patrového domu" loading="lazy" decoding="async" />
            </div>
            <div className="std__b">
              <p className="lbl">STANDARD KAŽDÉHO DOMU</p>
              <h2 id="t-std" className="d sp">Co dostanete v&nbsp;ceně</h2>
              <ul className="kit">
                {KIT.map(([n, p]) => (
                  <li key={n}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={p} fill="none" stroke="currentColor" strokeWidth="1.1" /></svg><span>{n}</span></li>
                ))}
              </ul>
              <a className="lnk" href={`${V6}standardy.html`}><span>VŠECHNY STANDARDY</span><Sipka /></a>
            </div>
          </section>

          {/* 5 · LOKALITA */}
          <section className="lok" id="lokalita" aria-labelledby="t-lok">
            <div className="lok__b">
              <p className="lbl">LOKALITA</p>
              <h2 id="t-lok" className="d sp">Olomouc za patnáct minut</h2>
              <p className="lok__t">{nb("Klid vesnice na Hané, město na dosah. Blatec leží osm kilometrů jižně od Olomouce, vlakem jste v centru za dvacet minut.")}</p>
              <ul className="acc">
                {CESTY.map((c, i) => (
                  <li key={c.misto}>
                    <details open={i === 0}>
                      <summary><b>{c.misto}</b><span>{c.km} km</span><i aria-hidden="true" /></summary>
                      <div><span>{c.pozn}</span><span>autem {c.auto} min</span>{c.vlak ? <span>vlakem {c.vlak} min</span> : null}</div>
                    </details>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lok__art">
              <span className="cir" aria-hidden="true" /><span className="bar" aria-hidden="true" />
              <img src={img("terasa-sk-800.webp")} srcSet={srcset("terasa-sk")} sizes="(max-width:1023px) 140vw, 60vw" width={1600} height={900} alt="Náčrt zahrady s terasou u přízemního domu" loading="lazy" decoding="async" />
            </div>
          </section>

          {/* 6 · POPTÁVKA */}
          <section className="pop" id="poptavka" aria-labelledby="t-pop">
            <div className="pop__l">
              <p className="lbl">KROK 03 · PROHLÍDKA</p>
              <h2 id="t-pop" className="d sp">Domluvte si prohlídku</h2>
              <ol className="pop__k">
                <li><span>01</span><p><b>Pošlete poptávku</b>{nb("Vyberte domy a napište, kdy se vám prohlídka hodí.")}</p></li>
                <li><span>02</span><p><b>Prodejce se ozve</b>{nb("Pavel Čundrla z Impuls Reality vám zavolá a potvrdí čas.")}</p></li>
                <li><span>03</span><p><b>Prohlídka na pozemku</b>{nb("Sejdete se v Blatci přímo na místě. Projdete pozemek, půdorysy i financování.")}</p></li>
              </ol>
              <div className="pop__kontakt">
                <p className="lbl">RADŠI HNED ZAVOLAT?</p>
                <p><b>Pavel Čundrla</b> · Impuls Reality</p>
                <a className="tel" href={`tel:${TEL}`}>{TEL_TXT}</a>
                <a className="mail" href={`mailto:${MAIL}`}>{MAIL}</a>
              </div>
            </div>
            <form className="fm" noValidate data-form>
              <fieldset className="fm__vyber">
                <legend>Domy, o které máte zájem</legend>
                <ul className="fm__chips" data-chips />
                <p className="fm__prazdne" data-prazdne>{nb("Zatím nemáte vybraný žádný dům. Přidejte ho v seznamu domů, nebo pošlete dotaz obecně.")} <a href="#domy">Vybrat domy</a></p>
                <input type="hidden" name="domy" />
              </fieldset>
              <div className="fm__r">
                <label className="fm__f"><span>Jméno a příjmení</span><input name="jmeno" autoComplete="name" required /></label>
                <label className="fm__f"><span>Telefon</span><input name="telefon" type="tel" autoComplete="tel" inputMode="tel" required /></label>
              </div>
              <label className="fm__f"><span>E-mail</span><input name="email" type="email" autoComplete="email" required /></label>
              <fieldset className="fm__kdy">
                <legend>Kdy se vám prohlídka hodí</legend>
                {["Všední den", "Víkend", "Je mi to jedno"].map((k, i) => (
                  <label key={k}><input type="radio" name="kdy" value={k} defaultChecked={i === 2} /><span>{k}</span></label>
                ))}
              </fieldset>
              <label className="fm__f"><span>Zpráva (nepovinné)</span><textarea name="zprava" rows={3} /></label>
              <p className="fm__err" role="alert" hidden data-err>Vyplňte prosím jméno, telefon a platný e-mail.</p>
              <button className="btnO fm__s" type="submit"><span>ODESLAT POPTÁVKU</span><i /><Sipka /></button>
              <p className="fm__gdpr">{nb("Údaje použijeme jen k domluvě prohlídky.")}</p>
              <div className="fm__ok" hidden data-ok tabIndex={-1}>
                <p className="d">Děkujeme</p>
                <p>{nb("Prodejce se vám ozve a domluví s vámi termín prohlídky. Spěcháte? Volejte")} <a href={`tel:${TEL}`}>{TEL_TXT}</a>.</p>
                <p className="lbl lbl--g">UKÁZKA: FORMULÁŘ ZATÍM NIKAM NEODESÍLÁ</p>
              </div>
            </form>
          </section>
        </main>

        <footer className="ft">
          <div className="ft__g">
            <div className="ft__s"><p className="d">14 rodinných domů v&nbsp;Blatci u&nbsp;Olomouce</p></div>
            <div><p className="lbl">PROJEKT</p><a href="#domy">Domy</a><a href="#typy">Typy domů</a><a href="#lokalita">Lokalita</a><a href={`${V6}standardy.html`}>Standardy</a><a href={`${V6}galerie.html`}>Galerie</a></div>
            <div><p className="lbl">PRODEJ</p><span>Pavel Čundrla</span><span>Impuls Reality</span><a href={`tel:${TEL}`}>{TEL_TXT}</a><a href={`mailto:${MAIL}`}>{MAIL}</a></div>
            <div><p className="lbl">STAVÍ</p><span>HP DOMY</span><span>Blatec, okres Olomouc</span></div>
          </div>
          <Vykres className="ft__wm" k="wm" />
          <div className="ft__b"><span className="lbl">© 2026 HP DOMY · BLATEC</span><a href="#obsah">Nahoru ↑</a></div>
        </footer>
      </div>

      {/* lišta s výběrem – objeví se, když je v poptávce aspoň jeden dům */}
      <aside className="tray" aria-label="Vybrané domy" data-tray hidden>
        <p><span className="lbl">VAŠE POPTÁVKA</span><b data-tray-domy /></p>
        <a className="btnO" href="#poptavka"><span>POPTAT (<b data-pocet>0</b>)</span><i /><Sipka /></a>
      </aside>

      {/* detail domu */}
      <dialog className="dd" aria-labelledby="dd-t" data-dd>
        <div className="dd__in">
          <header className="dd__h">
            <div><p className="lbl" data-dd-stav /><h2 id="dd-t" className="d" data-dd-t /></div>
            <div className="dd__nav">
              <button type="button" data-dd-krok="-1" aria-label="Předchozí dům">←</button>
              <button type="button" data-dd-krok="1" aria-label="Další dům">→</button>
              <button type="button" className="dd__x" data-dd-zavrit aria-label="Zavřít detail">✕</button>
            </div>
          </header>
          <div className="dd__img" data-dd-img />
          <div className="dd__thumbs" data-dd-thumbs />
          <div className="dd__body">
            <dl className="dd__f" data-dd-f />
            <div className="dd__pl" data-dd-pl />
          </div>
          <div className="dd__a">
            <button type="button" className="btnO dd__p" data-dd-pridat aria-pressed="false"><span data-dd-pridat-t>+ PŘIDAT DO POPTÁVKY</span></button>
            <a className="btn" href="#poptavka" data-dd-poptat><span>DOMLUVIT PROHLÍDKU</span><i /><Sipka /></a>
            <a className="lnk" data-dd-v6 href={`${V6}dum-8.html`}><span>CELÝ DETAIL DOMU</span><Sipka /></a>
          </div>
        </div>
      </dialog>
      <template id="pl-patrovy" dangerouslySetInnerHTML={{ __html: V.pa2 }} />
      <template id="pl-prizemni" dangerouslySetInnerHTML={{ __html: V.pb2 }} />
      <script type="application/json" id="domy-data" dangerouslySetInnerHTML={{ __html: JSON.stringify(DATA_DOMU) }} />
      <Motion />
    </>
  );
}
