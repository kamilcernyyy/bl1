// Data projektu Blatec – stejný zdroj pravdy jako src/build.py (v2–v6).
export type Typ = "patrovy" | "prizemni";
export type Stav = "volny" | "rezervace" | "prodany";
export type Dum = { id: number; typ: Typ; pozemek: number; cena: number | null; stav: Stav };

export const TYPY = {
  patrovy: { label: "Patrový", disp: "5+kk", plocha: 142.6 },
  prizemni: { label: "Přízemní", disp: "4+kk", plocha: 118.4 },
} as const;

const RAW: [number, Typ, number, number | null, Stav][] = [
  [1, "patrovy", 612, 9890000, "prodany"], [2, "patrovy", 548, 9490000, "volny"], [3, "prizemni", 701, 8990000, "rezervace"],
  [4, "prizemni", 655, 8790000, "volny"], [5, "patrovy", 532, 9390000, "prodany"], [6, "patrovy", 529, null, "volny"],
  [7, "prizemni", 640, null, "volny"], [8, "patrovy", 590, 9690000, "volny"], [9, "prizemni", 684, 8990000, "volny"],
  [10, "patrovy", 541, 9490000, "rezervace"], [11, "patrovy", 538, 9490000, "volny"], [12, "prizemni", 662, null, "volny"],
  [13, "patrovy", 575, null, "volny"], [14, "prizemni", 728, 9190000, "volny"],
];
export const DOMY: Dum[] = RAW.map(([id, typ, pozemek, cena, stav]) => ({ id, typ, pozemek, cena, stav }));
export const VOLNE = DOMY.filter((d) => d.stav === "volny");
export const REZERVACE = DOMY.filter((d) => d.stav === "rezervace");

// Geometrie situace (stejné jednotky jako GEO v src/build.py)
export type Geo = { x: number; y: number; w: number; h: number; sever: boolean };
export const GEO: Record<number, Geo> = {};
{
  let x = 60;
  [118, 112, 128, 124, 110, 112, 126].forEach((w, i) => { GEO[i + 1] = { x, y: 54, w, h: 196, sever: true }; x += w + 6; });
  x = 60;
  [124, 110, 112, 120, 116, 118, 132].forEach((w, i) => { GEO[i + 8] = { x, y: 318, w, h: 196, sever: false }; x += w + 6; });
}

export const zahrada = (id: number) => (GEO[id].sever ? "sever" : "jih");
const minCena = Math.min(...DOMY.filter((d) => d.cena && d.stav !== "prodany").map((d) => d.cena as number));
export const MIN_CENA = (minCena / 1e6).toFixed(2).replace(".", ",").replace(/0+$/, "").replace(/,$/, "");
export const kc = (n: number) => n.toLocaleString("cs-CZ").replace(/\s/g, " ") + " Kč";
export const typRozsah = (t: Typ) => {
  const p = DOMY.filter((d) => d.typ === t).map((d) => d.pozemek);
  return `${Math.min(...p)}–${Math.max(...p)} m²`;
};
export const typPocet = (t: Typ) => DOMY.filter((d) => d.typ === t).length;
export const POZEMKY = `${Math.min(...DOMY.map((d) => d.pozemek))}–${Math.max(...DOMY.map((d) => d.pozemek))} m²`;

export type Mistnost = { n: string; a: number; r: [number, number, number, number] };
export const PUDORYS_A: Mistnost[] = [
  { n: "Obývací pokoj s kuchyní", a: 42.8, r: [0, 0, 70, 52] }, { n: "Pracovna", a: 11.4, r: [70, 0, 45, 40] },
  { n: "Spíž", a: 2.6, r: [70, 40, 18, 12] }, { n: "Zádveří", a: 5.2, r: [0, 52, 26, 38] },
  { n: "WC", a: 1.8, r: [26, 52, 14, 18] }, { n: "Technická m.", a: 5.6, r: [40, 52, 30, 18] },
  { n: "Koupelna", a: 4.6, r: [26, 70, 44, 20] }, { n: "Schodiště", a: 7.4, r: [70, 52, 45, 38] },
];
export const PUDORYS_B: Mistnost[] = [
  { n: "Obývací pokoj s kuchyní", a: 44.6, r: [0, 0, 64, 56] }, { n: "Zádveří", a: 4.6, r: [0, 56, 24, 34] },
  { n: "Technická", a: 5.2, r: [24, 56, 20, 34] }, { n: "Spíž", a: 2.4, r: [44, 56, 20, 16] },
  { n: "WC", a: 1.8, r: [44, 72, 20, 18] }, { n: "Chodba", a: 9.8, r: [64, 0, 16, 58] },
  { n: "Koupelna", a: 7.6, r: [64, 58, 16, 32] }, { n: "Ložnice", a: 14.6, r: [80, 0, 40, 44] },
  { n: "Šatna", a: 4.4, r: [120, 0, 20, 44] }, { n: "Pokoj", a: 11.8, r: [80, 44, 30, 46] },
  { n: "Pokoj", a: 11.6, r: [110, 44, 30, 46] },
];

export const KIT: [string, string][] = [
  ["Zděná stavba", "M3 6h18v12H3zM3 10h18M3 14h18M8 6v4M15 6v4M11.5 10v4M6 14v4M17 14v4"],
  ["Železobetonový strop", "M3 9l9-4 9 4-9 4zM3 13l9 4 9-4M3 17l9 4 9-4"],
  ["Plochá střecha", "M4 20V11h16v9M2 11h20M6 8l2-3h8l2 3M10 5l-.6 3M14 5l.6 3M10 20v-5h4v5"],
  ["Tepelné čerpadlo", "M3 6h18v12H3zM15 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 1 0 0-7M15 9v6M12 12h6M5.5 9h3M5.5 12h3M5.5 15h3"],
  ["Podlahové topení", "M3 19h18M4 15c2-2 4 2 6 0s4 2 6 0 3 1 4 0M4 10.5c2-2 4 2 6 0s4 2 6 0 3 1 4 0M4 6c2-2 4 2 6 0s4 2 6 0 3 1 4 0"],
  ["Okna s trojsklem", "M5 3h14v18H5zM5 12h14M12 3v18M7.5 5.5l2.5-.01M14.5 14.5h2.5"],
];

export const CESTY: { misto: string; pozn: string; km: number; auto: number; vlak: number | null }[] = [
  { misto: "Centrum Olomouce", pozn: "práce, úřady, kultura", km: 8, auto: 15, vlak: 20 },
  { misto: "Fakultní nemocnice", pozn: "nejbližší velká nemocnice", km: 9, auto: 15, vlak: 30 },
  { misto: "Olomouc hl. n.", pozn: "rychlíky do Prahy a Brna", km: 9, auto: 15, vlak: 12 },
  { misto: "Prostějov", pozn: "druhé nejbližší město", km: 14, auto: 20, vlak: 15 },
  { misto: "Dálnice D46", pozn: "směr Prostějov a Brno", km: 6, auto: 10, vlak: null },
];

export const KROKY: [string, string][] = [
  ["Vyberete dům", "V situaci nebo v nabídce si vyberete dům a napíšete, kdy se vám prohlídka hodí."],
  ["Prodejce se ozve", "Pavel Čundrla z Impuls Reality vám zavolá a potvrdí čas."],
  ["Prohlídka na pozemku", "Sejdete se v Blatci přímo na místě. Projdete pozemek, půdorysy i financování."],
];

export const TEL = "+420776294498";
export const TEL_TXT = "+420 776 294 498";
export const MAIL = "info@impulsreality.com";
export const SITE = "https://bl1.vercel.app/nova-verze/";
export const V6 = "/v6/"; // podstránky domů, standardů a kontaktu bere nová verze zatím z v6

// pevné spojky – nezlomitelná mezera za jednopísmennými předložkami
export const nb = (s: string) => s.replace(/(^|\s)([aiouksvzAIOUKSVZ])\s/g, "$1$2 ");
