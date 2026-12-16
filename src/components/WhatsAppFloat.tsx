"use client";

import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { whatsappUrl } from "@/lib/site";

export function WhatsAppFloat() {
  const pathname = usePathname();
  const isPhipsun = pathname?.startsWith("/phipsun-hogar");
  const href = isPhipsun
    ? "https://wa.me/56966440037?text=Hola%2C%20estoy%20viendo%20la%20landing%20page%20de%20Bomba%20de%20Calor%20PHIPSUN%20Hogar%20y%20estoy%20interesado%20en%20ACS.%20Quiero%20m%C3%A1s%20informaci%C3%B3n."
    : whatsappUrl();

  return (
    <a
      className="whatsapp-float"
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Conversar con Prosol por WhatsApp"
    >
      <MessageCircle size={22} aria-hidden="true" />
      <span>{isPhipsun ? "WhatsApp ACS" : "WhatsApp Directo"}</span>
    </a>
  );
}
