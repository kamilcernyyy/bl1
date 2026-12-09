import type { Metadata, Viewport } from "next";
import { MAIL, MIN_CENA, SITE, TEL, TYPY, VOLNE } from "@/lib/data";
import { preload } from "react-dom";
import "./globals.css";

const POPIS = `14 rodinných domů v Blatci, 8 km od Olomouce. Patrové 5+kk a přízemní 4+kk domy s vlastní zahradou a dvěma stáními, ${VOLNE.length} volných, od ${MIN_CENA} mil. Kč s pozemkem.`;

export const metadata: Metadata = {
  metadataBase: new URL("https://bl1.vercel.app"),
  title: "Blatec · 14 rodinných domů u Olomouce | HP DOMY",
  description: POPIS,
  alternates: { canonical: SITE },
  robots: { index: false, follow: true }, // náhled – před spuštěním přepnout na index
  openGraph: {
    type: "website", locale: "cs_CZ", url: SITE, siteName: "Blatec · HP DOMY",
    title: "Blatec · 14 rodinných domů u Olomouce", description: POPIS,
    images: [{ url: "/nova-verze/img/og-1200x630.jpg", width: 1200, height: 630, alt: "Nová ulice rodinných domů v Blatci" }],
  },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = { themeColor: "#EEEDEA", width: "device-width", initialScale: 1 };

const ld = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE}#hpdomy`, name: "HP DOMY", url: SITE },
    {
      "@type": "RealEstateAgent", name: "Impuls Reality", telephone: TEL, email: MAIL,
      employee: { "@type": "Person", name: "Pavel Čundrla", jobTitle: "Prodejce" },
    },
    {
      "@type": "Place", "@id": `${SITE}#blatec`, name: "Blatec – 14 rodinných domů",
      address: { "@type": "PostalAddress", addressLocality: "Blatec", addressRegion: "Olomoucký kraj", addressCountry: "CZ" },
      description: POPIS,
    },
    {
      "@type": "ItemList", name: "Volné domy v Blatci", numberOfItems: VOLNE.length,
      itemListElement: VOLNE.map((d, i) => ({
        "@type": "ListItem", position: i + 1,
        item: {
          "@type": "SingleFamilyResidence", name: `Dům č. ${d.id} – ${TYPY[d.typ].label.toLowerCase()} ${TYPY[d.typ].disp}`,
          floorSize: { "@type": "QuantitativeValue", value: TYPY[d.typ].plocha, unitCode: "MTK" },
          numberOfRooms: d.typ === "patrovy" ? 5 : 4, containedInPlace: { "@id": `${SITE}#blatec` },
          url: `https://bl1.vercel.app/v6/dum-${d.id}.html`,
          ...(d.cena ? { offers: { "@type": "Offer", price: d.cena, priceCurrency: "CZK", availability: "https://schema.org/InStock" } } : {}),
        },
      })),
    },
  ],
};

// Před prvním vykreslením: označí, že běží JS, a jestli pustit úvodní kreslení (jen na počítači, poprvé v relaci, ne při omezeném pohybu).
const boot = `(function(d){var h=d.documentElement;h.classList.add('js');var r=matchMedia('(prefers-reduced-motion: reduce)').matches;if(r){h.classList.add('calm');return}try{if(matchMedia('(min-width: 721px)').matches&&!sessionStorage.getItem('blatec-ld')){h.classList.add('ld-on');sessionStorage.setItem('blatec-ld','1')}}catch(e){}})(document)`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // náčrt v úvodu je LCP – stáhne se hned na začátku
  preload("/nova-verze/img/uvod-sk-1600.webp", { as: "image", fetchPriority: "high", imageSrcSet: "/nova-verze/img/uvod-sk-800.webp 800w, /nova-verze/img/uvod-sk-1600.webp 1600w", imageSizes: "(max-width:720px) 800px, 1240px" });
  return (
    <html lang="cs">
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <link rel="preload" href="/nova-verze/fonts/archivo-x-latin-600.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/nova-verze/fonts/inter-cz-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
