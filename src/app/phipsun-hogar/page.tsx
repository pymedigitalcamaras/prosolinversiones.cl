import type { Metadata } from "next";
import PhipsunFunnelClient from "./PhipsunFunnelClient";

export const metadata: Metadata = {
  title: "Bomba de Calor PHIPSUN 150 L y 200 L | Prosol",
  description:
    "Desde $890.000 IVA inc. con despacho gratis en RM. Hasta 70% de ahorro frente al gas.",
  alternates: { canonical: "/phipsun-hogar" },
  openGraph: {
    type: "website",
    locale: "es_CL",
    url: "https://www.prosolinversiones.cl/phipsun-hogar",
    title: "Bomba de Calor PHIPSUN Hogar — 150 L ($890.000) y 200 L ($990.000)",
    description: "Despacho gratis en Santiago / RM. Ahorra hasta 70% frente al gas.",
    images: [
      {
        url: "https://www.prosolinversiones.cl/phipsun/equipo-estrella.png",
        width: 1200,
        height: 900,
        alt: "Bomba de Calor PHIPSUN 150 L y 200 L — Prosol Inversiones",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bomba de Calor PHIPSUN Hogar — 150 L y 200 L",
    description: "Desde $890.000 IVA inc. con despacho gratis en RM.",
    images: ["https://www.prosolinversiones.cl/phipsun/equipo-estrella.png"],
  },
};

const phipsunJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Bombas de Calor PHIPSUN Hogar ACS — Prosol Inversiones",
  url: "https://www.prosolinversiones.cl/phipsun-hogar",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      item: {
        "@type": "Product",
        name: "Bomba de Calor PHIPSUN Hogar 150 Litros (3 a 4 personas)",
        brand: { "@type": "Brand", name: "PHIPSUN" },
        description: "Bomba de calor ACS todo-en-uno de 150 litros, ahorro de hasta 70 % frente a gas y despacho gratis en Región Metropolitana.",
        offers: {
          "@type": "Offer",
          priceCurrency: "CLP",
          price: 890000,
          availability: "https://schema.org/InStock",
          url: "https://www.prosolinversiones.cl/phipsun-hogar",
          seller: { "@type": "Organization", name: "Prosol Inversiones SpA" },
        },
      },
    },
    {
      "@type": "ListItem",
      position: 2,
      item: {
        "@type": "Product",
        name: "Bomba de Calor PHIPSUN Hogar 200 Litros (4 a 6 personas)",
        brand: { "@type": "Brand", name: "PHIPSUN" },
        description: "Bomba de calor ACS todo-en-uno de 200 litros, ahorro de hasta 70 % frente a gas y despacho gratis en Región Metropolitana.",
        offers: {
          "@type": "Offer",
          priceCurrency: "CLP",
          price: 990000,
          availability: "https://schema.org/InStock",
          url: "https://www.prosolinversiones.cl/phipsun-hogar",
          seller: { "@type": "Organization", name: "Prosol Inversiones SpA" },
        },
      },
    },
  ],
};

export default function PhipsunHogarPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(phipsunJsonLd).replace(/</g, "\\u003c") }}
      />
      <PhipsunFunnelClient />
    </>
  );
}
