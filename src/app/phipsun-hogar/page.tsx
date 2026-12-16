import type { Metadata } from "next";
import PhipsunFunnelClient from "./PhipsunFunnelClient";

export const metadata: Metadata = {
  title: "Bomba de Calor PHIPSUN 150 L y 200 L | Oferta Directa Prosol",
  description:
    "En distribuidores supera $1.500.000 — hoy llévala desde $890.000 IVA incluido con despacho gratis en Santiago / RM e instalación acotada.",
};

export default function PhipsunHogarPage() {
  return <PhipsunFunnelClient />;
}
