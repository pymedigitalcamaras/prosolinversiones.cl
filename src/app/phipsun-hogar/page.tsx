import type { Metadata } from "next";
import PhipsunFunnelClient from "./PhipsunFunnelClient";

export const metadata: Metadata = {
  title: "Bomba de Calor PHIPSUN 150 L y 200 L | Oferta Directa Prosol",
  description:
    "En distribuidores supera $1.500.000 — hoy llévala desde $890.000 IVA incluido con despacho gratis en Santiago / RM e instalación acotada.",
  alternates: { canonical: "/phipsun-hogar" },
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
