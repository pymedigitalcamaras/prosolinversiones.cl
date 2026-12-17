"use client";

import React, { useEffect, useRef, useState } from "react";

export default function PhipsunFunnelClient() {
  const [selectedKit, setSelectedKit] = useState<"150" | "200">("200");
  const [monthlyGas, setMonthlyGas] = useState<number>(90000);
  const [installMode, setInstallMode] = useState<string>(
    "Con instalación Prosol ($150.000–$200.000 ref., se paga al finalizar)"
  );
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [comuna, setComuna] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sentOk, setSentOk] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [mediaNotice, setMediaNotice] = useState("");
  const [activeIg, setActiveIg] = useState<number | null>(null);
  const activeIgRef = useRef<number | null>(null);
  const igIframeRefs = useRef<Array<HTMLIFrameElement | null>>([]);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function showMediaNotice(msg: string) {
    setMediaNotice(msg);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setMediaNotice(""), 3500);
  }

  function stopAllHtmlMedia(except?: HTMLMediaElement) {
    let stopped = false;
    document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((el) => {
      if (el !== except && !el.paused) {
        el.pause();
        stopped = true;
      }
    });
    return stopped;
  }

  function resetIgIframes(exceptIdx?: number) {
    let reset = false;
    igIframeRefs.current.forEach((frame, idx) => {
      if (frame && idx !== exceptIdx && activeIgRef.current === idx) {
        const src = frame.src;
        frame.src = src;
        reset = true;
      }
    });
    if (exceptIdx === undefined) {
      activeIgRef.current = null;
      setActiveIg(null);
    }
    return reset;
  }

  function activateIg(idx: number) {
    const stoppedHtml = stopAllHtmlMedia();
    const stoppedOtherIg = resetIgIframes(idx);
    activeIgRef.current = idx;
    setActiveIg(idx);
    if (stoppedHtml || stoppedOtherIg) {
      showMediaNotice("⏸ Se pausó la reproducción anterior para que no se acoplen.");
    }
  }

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    const rafId = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    });

    function handleMediaPlay(e: Event) {
      const target = e.target as HTMLMediaElement | null;
      if (!target || (target.tagName !== "AUDIO" && target.tagName !== "VIDEO")) return;
      const stoppedHtml = stopAllHtmlMedia(target);
      const stoppedIg = resetIgIframes();
      if (stoppedHtml || stoppedIg) {
        showMediaNotice("⏸ Se pausó la reproducción anterior para que no se acoplen los audios.");
      }
    }
    document.addEventListener("play", handleMediaPlay, true);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener("play", handleMediaPlay, true);
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const annualSaving = Math.round(monthlyGas * 0.7 * 12);
  const waText = encodeURIComponent(
    `Hola, estoy viendo la landing page de Bomba de Calor PHIPSUN Hogar y estoy interesado en ACS (${selectedKit} L - ${
      selectedKit === "150" ? "$890.000" : "$990.000"
    } IVA inc.). Quiero más información.`
  );
  const waHref = `https://wa.me/56966440037?text=${waText}`;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setSending(true);
    try {
      const kitLabel =
        selectedKit === "150"
          ? "PHIPSUN 150 Litros ($890.000 IVA incluido)"
          : "PHIPSUN 200 Litros ($990.000 IVA incluido)";
      const res = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || "sin-correo@prosolinversiones.cl",
          building: comuna.trim() || "Región Metropolitana",
          profile: "hogar",
          origin: "/phipsun-hogar",
          mode: "contacto",
          consent: "accepted",
          message: `SOLICITUD EMBUDO PHIPSUN HOGAR — Equipo: ${kitLabel} | Comuna: ${comuna.trim()} | Instalación: ${installMode}`,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data?.message || "Por favor revisa los datos ingresados.");
      } else {
        setSentOk(true);
      }
    } catch {
      setErrorMsg("No pudimos enviar el formulario. Escríbenos directo por WhatsApp.");
    } finally {
      setSending(false);
    }
  }

  return (
    <main style={{ background: "#FAF7F1", color: "#22201D", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
      {mediaNotice && (
        <div
          role="status"
          style={{
            position: "fixed",
            top: "16px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 9999,
            background: "#1D1B19",
            color: "#F3DA7B",
            border: "1.5px solid #C9A43B",
            borderRadius: "99px",
            padding: "9px 18px",
            fontSize: "13px",
            fontWeight: 800,
            boxShadow: "0 10px 25px rgba(0,0,0,0.35)",
            maxWidth: "92vw",
            textAlign: "center",
          }}
        >
          {mediaNotice}
        </div>
      )}
      {/* BARRA SUPERIOR DE IMPACTO */}
      <div
        style={{
          background: "#1D1B19",
          color: "#F3DA7B",
          textAlign: "center",
          fontSize: "12.5px",
          fontWeight: 800,
          letterSpacing: "0.5px",
          padding: "10px 14px",
          borderBottom: "1px solid rgba(201,164,59,0.4)",
        }}
      >
        🚚 DESPACHO A DOMICILIO GRATIS EN SANTIAGO Y REGIÓN METROPOLITANA · GARANTÍA OFICIAL 1 AÑO
      </div>

      {/* 1. HERO + CONTRASTE DE PRECIO VS DISTRIBUIDORES + VIDEO PRINCIPAL */}
      <section
        style={{
          background: "linear-gradient(135deg, #171513 0%, #2D2721 100%)",
          color: "#FFFFFF",
          padding: "46px 18px 64px",
          borderBottom: "4px solid #C9A43B",
        }}
      >
        <div
          style={{
            maxWidth: "1080px",
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "32px",
            alignItems: "center",
          }}
        >
          <div>
            <span
              style={{
                display: "inline-block",
                background: "rgba(201,164,59,0.18)",
                border: "1px solid #C9A43B",
                color: "#F3DA7B",
                fontSize: "11.5px",
                fontWeight: 800,
                letterSpacing: "1.1px",
                textTransform: "uppercase",
                padding: "5px 12px",
                borderRadius: "99px",
                marginBottom: "14px",
              }}
            >
              Oferta Directa de Importador · Solo Agua Caliente Sanitaria
            </span>

            <h1
              style={{
                fontFamily: "Georgia, serif",
                fontSize: "clamp(28px, 4vw, 42px)",
                lineHeight: 1.13,
                marginBottom: "14px",
                color: "#FFFFFF",
              }}
            >
              En Chile este equipo supera $1.500.000 — hoy llévalo directo desde{" "}
              <span style={{ color: "#F3DA7B" }}>$890.000 IVA inc.</span>
            </h1>

            <p style={{ color: "#E5DED2", fontSize: "15.5px", lineHeight: 1.6, marginBottom: "18px" }}>
              En distribuidores tradicionales chilenos, la bomba de calor de <strong>150 L</strong> supera el{" "}
              <strong>$1.500.000</strong> y la de <strong>200 L</strong> bordea los <strong>$1.800.000</strong>. Con{" "}
              <strong>Prosol Inversiones</strong> accedes a precio directo súper económico,{" "}
              <strong>instalación acotada ($150–$200 mil)</strong> y <strong>despacho a domicilio gratis en Santiago / RM</strong>.
            </p>

            <ul style={{ listStyle: "none", padding: 0, margin: "0 0 22px", fontSize: "14.5px", color: "#F5F0E6", lineHeight: 1.8 }}>
              <li>✓ Hasta <strong>70% de ahorro</strong> mensual frente a calefont a gas o termo eléctrico</li>
              <li>✓ Consume solo <strong>900 W</strong> (menos que un hervidor) y entrega 3,6 kW térmicos</li>
              <li>✓ Opera 24/7 todo el año desde <strong>-7 °C hasta +43 °C</strong> · Estanque <strong>SUS 304</strong></li>
            </ul>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
              <a
                href="#elegir-equipo"
                style={{
                  background: "#C9A43B",
                  color: "#1D1B19",
                  fontWeight: 800,
                  padding: "14px 22px",
                  borderRadius: "8px",
                  textDecoration: "none",
                  fontSize: "15px",
                }}
              >
                Ver Precios y Elegir Equipo ↓
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  background: "#16A34A",
                  color: "#FFFFFF",
                  fontWeight: 800,
                  padding: "14px 22px",
                  borderRadius: "8px",
                  textDecoration: "none",
                  fontSize: "15px",
                }}
              >
                💬 Comprar por WhatsApp
              </a>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "center" }}>
            <div
              style={{
                background: "#0B0A09",
                border: "2px solid #C9A43B",
                borderRadius: "16px",
                overflow: "hidden",
                width: "100%",
                maxWidth: "360px",
                boxShadow: "0 20px 45px rgba(0,0,0,0.5)",
              }}
            >
              <video
                src="/phipsun/1-promo-nae-casa.mp4"
                controls
                playsInline
                preload="metadata"
                style={{ width: "100%", display: "block", maxHeight: "460px", background: "#000" }}
              />
              <div style={{ padding: "10px 14px", textAlign: "center", fontSize: "12.5px", color: "#F3DA7B", fontWeight: 700 }}>
                ▶ Mira el equipo funcionando en hogar real
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BARRA DE 4 KPIS CLAVE */}
      <div style={{ maxWidth: "1080px", margin: "-28px auto 0", padding: "0 18px", position: "relative", zIndex: 5 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "14px" }}>
          {[
            ["Hasta 70%", "Ahorro real vs gas o termo"],
            ["900 W", "Consumo eléctrico nominal (4,2 A)"],
            ["-7 a +43 °C", "Agua caliente 24/7 todo clima"],
            ["SUS 304", "Estanque acero inox sanitario"],
          ].map(([val, lbl]) => (
            <div
              key={val}
              style={{
                background: "#FFFFFF",
                border: "1px solid #E5DFD3",
                borderRadius: "10px",
                padding: "16px 12px",
                textAlign: "center",
                boxShadow: "0 10px 24px rgba(0,0,0,0.07)",
              }}
            >
              <strong style={{ display: "block", fontFamily: "Georgia, serif", fontSize: "22px", color: "#1D1B19" }}>{val}</strong>
              <span style={{ fontSize: "12.5px", color: "#5F5A52" }}>{lbl}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. AFICHE Y GALERÍA REAL DEL PRODUCTO */}
      <section style={{ maxWidth: "1080px", margin: "48px auto 0", padding: "0 18px" }}>
        <div style={{ textAlign: "center", maxWidth: "740px", margin: "0 auto 24px" }}>
          <div style={{ fontSize: "11.5px", fontWeight: 800, letterSpacing: "1.3px", textTransform: "uppercase", color: "#9B771B" }}>
            Respaldo Visual Real
          </div>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: "clamp(24px, 3vw, 32px)", color: "#1D1B19", margin: "6px 0 8px" }}>
            Conoce los Equipos PHIPSUN por Dentro y por Fuera
          </h2>
          <p style={{ color: "#5F5A52", fontSize: "15px" }}>
            Diseño robusto para exterior, estanque de acero inoxidable sanitario SUS 304 y funcionamiento silencioso.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px" }}>
          {[
            { src: "/phipsun/afiche1.png", cap: "Bomba de Calor PHIPSUN · Oferta Prosol" },
            { src: "/phipsun/equipo-estrella.png", cap: "Integración limpia en vivienda" },
            { src: "/phipsun/IMG-20260819-WA0100.jpg", cap: "Unidad exterior + Estanque inox SUS 304" },
            { src: "/phipsun/IMG-20260819-WA0101.jpg", cap: "Equipo real listo para instalación" },
          ].map((item) => (
            <div
              key={item.src}
              style={{
                background: "#FFFFFF",
                border: "1px solid #E5DFD3",
                borderRadius: "12px",
                overflow: "hidden",
                boxShadow: "0 4px 14px rgba(0,0,0,0.04)",
              }}
            >
              <img src={item.src} alt={item.cap} style={{ width: "100%", height: "220px", objectFit: "cover", display: "block" }} />
              <div style={{ padding: "10px 14px", fontSize: "13px", fontWeight: 700, color: "#1D1B19" }}>{item.cap}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. VIDEOS EXPLICATIVOS QUE ENTUSIASMAN */}
      <section style={{ maxWidth: "1080px", margin: "48px auto 0", padding: "0 18px" }}>
        <div style={{ textAlign: "center", maxWidth: "740px", margin: "0 auto 24px" }}>
          <div style={{ fontSize: "11.5px", fontWeight: 800, letterSpacing: "1.3px", textTransform: "uppercase", color: "#9B771B" }}>
            Aprende en 60 Segundos
          </div>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: "clamp(24px, 3vw, 32px)", color: "#1D1B19", margin: "6px 0 8px" }}>
            ¿Por qué consume tan poca luz y reemplaza al gas?
          </h2>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "18px" }}>
          {[
            { src: "/phipsun/bomba-calor-150-200-1.mp4", title: "Diferencia entre 150 L y 200 L" },
            { src: "/phipsun/consume-menos-electricidad-2.mp4", title: "¿Por qué consume menos electricidad?" },
            { src: "/phipsun/bomba-calor-no-solo-sirve-para-calentar-robot.mp4", title: "Tecnología aerotérmica PHIPSUN" },
          ].map((vid) => (
            <div
              key={vid.src}
              style={{
                background: "#1D1B19",
                borderRadius: "12px",
                overflow: "hidden",
                border: "1px solid #C9A43B",
              }}
            >
              <video src={vid.src} controls playsInline preload="metadata" style={{ width: "100%", maxHeight: "340px", display: "block", background: "#000" }} />
              <div style={{ padding: "12px 14px", color: "#F3DA7B", fontWeight: 700, fontSize: "14px" }}>{vid.title}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 4B. PUBLICACIONES REALES EN INSTAGRAM (@naechile88) */}
      <section style={{ maxWidth: "1080px", margin: "44px auto 0", padding: "0 18px" }}>
        <div style={{ textAlign: "center", maxWidth: "740px", margin: "0 auto 22px" }}>
          <div style={{ fontSize: "11.5px", fontWeight: 800, letterSpacing: "1.3px", textTransform: "uppercase", color: "#9B771B" }}>
            Comunidad y Respaldo en Redes
          </div>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: "clamp(24px, 3vw, 30px)", color: "#1D1B19", margin: "6px 0 8px" }}>
            Publicaciones Oficiales en Instagram (@naechile88)
          </h2>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px", alignItems: "start" }}>
          {[
            { url: "https://www.instagram.com/p/DcmgYtFiQ2V/embed", link: "https://www.instagram.com/p/DcmgYtFiQ2V/", title: "Publicación Instagram · Bomba de Calor NAE / PHIPSUN" },
            { url: "https://www.instagram.com/reel/DdbxTBDRD8U/embed", link: "https://www.instagram.com/reel/DdbxTBDRD8U/", title: "Reel Instagram · Ahorro y Agua Caliente Hogar" },
          ].map((ig, idx) => (
            <div
              key={ig.url}
              style={{
                background: "#FFFFFF",
                border: "1.5px solid #C9A43B",
                borderRadius: "14px",
                overflow: "hidden",
                boxShadow: "0 6px 18px rgba(0,0,0,0.06)",
              }}
            >
              <div style={{ position: "relative" }}>
                <iframe
                  ref={(el) => { igIframeRefs.current[idx] = el; }}
                  src={ig.url}
                  title={ig.title}
                  loading="lazy"
                  allowTransparency
                  style={{ width: "100%", height: "490px", border: "none", display: "block", background: "#fff" }}
                />
                {activeIg !== idx && (
                  <button
                    type="button"
                    onClick={() => activateIg(idx)}
                    aria-label={`Activar ${ig.title}`}
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: "rgba(29,27,25,0.12)",
                      border: "none",
                      display: "flex",
                      alignItems: "flex-end",
                      justifyContent: "center",
                      paddingBottom: "18px",
                      cursor: "pointer",
                    }}
                  >
                    <span
                      style={{
                        background: "rgba(29,27,25,0.92)",
                        color: "#F3DA7B",
                        border: "1px solid #C9A43B",
                        borderRadius: "99px",
                        padding: "7px 14px",
                        fontSize: "12px",
                        fontWeight: 800,
                      }}
                    >
                      ▶ Tocar para activar este video
                    </span>
                  </button>
                )}
              </div>
              <div style={{ padding: "10px 14px", background: "#1D1B19", textAlign: "center" }}>
                <a
                  href={ig.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "#F3DA7B", fontSize: "13px", fontWeight: 700, textDecoration: "none" }}
                >
                  Ver publicación completa en Instagram →
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4C. TESTIMONIOS REALES EN AUDIO DE CLIENTES EN CHILE */}
      <section style={{ maxWidth: "1080px", margin: "48px auto 0", padding: "0 18px" }}>
        <div style={{ textAlign: "center", maxWidth: "740px", margin: "0 auto 24px" }}>
          <div style={{ fontSize: "11.5px", fontWeight: 800, letterSpacing: "1.3px", textTransform: "uppercase", color: "#9B771B" }}>
            Confirmaciones Reales en Chile
          </div>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: "clamp(24px, 3vw, 32px)", color: "#1D1B19", margin: "6px 0 8px" }}>
            Escucha a Nuestros Clientes (Audios Reales de WhatsApp)
          </h2>
          <p style={{ color: "#5F5A52", fontSize: "15px" }}>
            Familias chilenas que ya dejaron atrás el gasto alto en gas y disfrutan agua caliente 24/7.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "20px" }}>
          {[
            {
              name: "Carolina Muñoz",
              place: "Cliente verificada · La Florida",
              img: "/phipsun/cliente-mujer-1.jpg",
              audio: "/phipsun/AUD-20261216-WA0067.opus",
              quote: "“El equipo lo recomiendo 100%, nos ayudó a reducir el costo de agua caliente en un 80% aprox. y a regular el consumo.”",
            },
            {
              name: "Marcela Contreras",
              place: "Cliente verificada · Las Condes",
              img: "/phipsun/cliente-mujer-2.jpg",
              audio: "/phipsun/AUD-20261216-WA0068.opus",
              quote: "“Funciona súper bien, ya no he tenido que comprar más gas. El agua sale súper calentita, nunca ha fallado, está espectacular.”",
            },
            {
              name: "Rodrigo Valenzuela",
              place: "Cliente verificado · Maipú (3 años de uso)",
              img: "/phipsun/cliente-hombre-1.jpg",
              audio: "/phipsun/AUD-20261216-WA0073.opus",
              quote: "“El equipo impeque, lleva 3 años operativo sin problemas. Invierno o verano siempre alcanza el agua y el ahorro en gas fue increíble.”",
            },
          ].map((t) => (
            <div
              key={t.name}
              style={{
                background: "#FFFFFF",
                border: "1.5px solid #E5DFD3",
                borderTop: "4px solid #C9A43B",
                borderRadius: "14px",
                padding: "20px",
                boxShadow: "0 8px 20px rgba(0,0,0,0.05)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "12px",
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                  <img
                    src={t.img}
                    alt={t.name}
                    style={{
                      width: "60px",
                      height: "60px",
                      borderRadius: "50%",
                      objectFit: "cover",
                      border: "2px solid #C9A43B",
                      flexShrink: 0,
                    }}
                  />
                  <div>
                    <strong style={{ display: "block", fontSize: "16px", color: "#1D1B19" }}>{t.name}</strong>
                    <span style={{ fontSize: "12.5px", color: "#166534", fontWeight: 700 }}>{t.place}</span>
                    <div style={{ fontSize: "12px", color: "#C9A43B", marginTop: "2px" }}>★★★★★</div>
                  </div>
                </div>
                <p style={{ fontSize: "13.8px", color: "#3F3A34", lineHeight: 1.55, fontStyle: "italic", margin: 0 }}>{t.quote}</p>
              </div>
              <div style={{ background: "#FAF7F1", border: "1px solid #E5DFD3", borderRadius: "8px", padding: "8px 10px" }}>
                <div style={{ fontSize: "11px", fontWeight: 800, color: "#9B771B", marginBottom: "4px" }}>
                  🔊 Escuchar audio real del cliente:
                </div>
                <audio controls preload="metadata" src={t.audio} style={{ width: "100%", height: "36px" }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. CALCULADORA + COMPARATIVA VS DISTRIBUIDORES + SELECTOR DEL EMBUDO */}
      <section id="elegir-equipo" style={{ maxWidth: "1080px", margin: "52px auto 0", padding: "0 18px" }}>
        {/* Calculadora */}
        <div
          style={{
            background: "#1D1B19",
            color: "#FFFFFF",
            borderRadius: "14px",
            padding: "28px",
            borderTop: "4px solid #C9A43B",
            marginBottom: "28px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "24px",
            alignItems: "center",
          }}
        >
          <div>
            <h3 style={{ fontFamily: "Georgia, serif", fontSize: "24px", color: "#F3DA7B", marginBottom: "8px" }}>
              Calcula cuánto dinero te ahorras al año
            </h3>
            <p style={{ fontSize: "14px", color: "#E2DBD0", marginBottom: "14px" }}>
              Mueve la barra según lo que gastas hoy al mes en gas o termo eléctrico:
            </p>
            <div style={{ fontWeight: 800, fontSize: "15px", marginBottom: "8px" }}>
              Gasto actual: <span style={{ color: "#F3DA7B" }}>${monthlyGas.toLocaleString("es-CL")} / mes</span>
            </div>
            <input
              type="range"
              min={30000}
              max={200000}
              step={10000}
              value={monthlyGas}
              onChange={(e) => setMonthlyGas(Number(e.target.value))}
              style={{ width: "100%", accentColor: "#C9A43B" }}
            />
          </div>
          <div
            style={{
              background: "#292524",
              border: "1px solid #C9A43B",
              borderRadius: "12px",
              padding: "22px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px", color: "#D6CFC2" }}>
              Ahorro anual estimado (70%)
            </div>
            <div style={{ fontFamily: "Georgia, serif", fontSize: "38px", fontWeight: 800, color: "#F3DA7B", margin: "6px 0" }}>
              $ {annualSaving.toLocaleString("es-CL")} / año
            </div>
            <div style={{ fontSize: "13px", color: "#86EFAC" }}>El equipo se paga solo con el ahorro</div>
          </div>
        </div>

        {/* Selector 150 L vs 200 L con precio mercado tachado */}
        <div style={{ textAlign: "center", marginBottom: "22px" }}>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: "clamp(24px, 3vw, 32px)", color: "#1D1B19" }}>
            Elige tu Capacidad a Precio Directo Prosol
          </h2>
          <p style={{ color: "#5F5A52", fontSize: "15px", marginTop: "4px" }}>
            Haz clic en el equipo ideal para tu hogar y resérvalo abajo al instante.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "22px" }}>
          {[
            {
              kit: "150" as const,
              title: "PHIPSUN 150 Litros",
              cap: "3 a 4 Personas",
              market: "$ 1.500.000+",
              price: "$ 890.000",
              weight: "~190–200 kg lleno",
            },
            {
              kit: "200" as const,
              title: "PHIPSUN 200 Litros",
              cap: "4 a 6 Personas",
              market: "$ 1.800.000+",
              price: "$ 990.000",
              weight: "~250–260 kg lleno",
            },
          ].map((o) => {
            const isSel = selectedKit === o.kit;
            return (
              <div
                key={o.kit}
                onClick={() => setSelectedKit(o.kit)}
                style={{
                  background: "#FFFFFF",
                  border: isSel ? "2.5px solid #C9A43B" : "1px solid #E5DFD3",
                  borderRadius: "14px",
                  overflow: "hidden",
                  cursor: "pointer",
                  boxShadow: isSel ? "0 14px 30px rgba(201,164,59,0.2)" : "0 4px 12px rgba(0,0,0,0.04)",
                }}
              >
                <div
                  style={{
                    background: "#1D1B19",
                    color: "#FFFFFF",
                    padding: "16px 20px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderBottom: isSel ? "3px solid #C9A43B" : "none",
                  }}
                >
                  <strong style={{ fontSize: "18px" }}>{o.title}</strong>
                  <span style={{ background: "#C9A43B", color: "#1D1B19", fontSize: "11.5px", fontWeight: 800, padding: "4px 10px", borderRadius: "99px" }}>
                    {o.cap}
                  </span>
                </div>
                <div style={{ padding: "22px" }}>
                  <div style={{ fontSize: "13px", color: "#991B1B", textDecoration: "line-through", fontWeight: 700 }}>
                    Distribuidores en Chile: {o.market}
                  </div>
                  <div style={{ fontFamily: "Georgia, serif", fontSize: "36px", fontWeight: 800, color: "#1D1B19", margin: "4px 0 8px" }}>
                    {o.price} <span style={{ fontSize: "13px", fontWeight: 600, color: "#5F5A52" }}>IVA incluido</span>
                  </div>
                  <div style={{ display: "inline-block", background: "#E9F5EE", color: "#166534", fontSize: "12px", fontWeight: 800, padding: "4px 10px", borderRadius: "5px", marginBottom: "12px" }}>
                    ✓ Despacho a domicilio GRATIS en Santiago / RM
                  </div>
                  <ul style={{ listStyle: "none", padding: 0, margin: "0 0 16px", fontSize: "13.5px", lineHeight: 1.8, color: "#333" }}>
                    <li>✓ Estanque Acero Inoxidable SUS 304 ({o.kit} L · {o.weight})</li>
                    <li>✓ Consumo 900 W · Agua caliente 28–60 °C (rec. 55 °C)</li>
                    <li>✓ Instalación acotada aparte ($150–$200 mil ref.)</li>
                  </ul>
                  <a
                    href="#contacto-cierre"
                    onClick={() => setSelectedKit(o.kit)}
                    style={{
                      display: "block",
                      textAlign: "center",
                      background: isSel ? "#C9A43B" : "#1D1B19",
                      color: isSel ? "#1D1B19" : "#F3DA7B",
                      padding: "12px",
                      borderRadius: "8px",
                      fontWeight: 800,
                      textDecoration: "none",
                      fontSize: "14.5px",
                    }}
                  >
                    {isSel ? `✓ Seleccionado (${o.kit} L) — Ir a Comprar ↓` : `Elegir ${o.kit} Litros →`}
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. FORMULARIO DE CIERRE DIRECTO A SENKO ARM + FAQ + PDF */}
      <section id="contacto-cierre" style={{ maxWidth: "1080px", margin: "48px auto 0", padding: "0 18px 64px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px", alignItems: "start" }}>
          <div style={{ background: "#1D1B19", color: "#FFFFFF", borderRadius: "14px", padding: "28px", borderTop: "4px solid #C9A43B" }}>
            <h3 style={{ fontFamily: "Georgia, serif", fontSize: "24px", color: "#F3DA7B", marginBottom: "6px" }}>
              Reserva o Compra tu PHIPSUN {selectedKit} L
            </h3>
            <p style={{ fontSize: "13.5px", color: "#D8D1C5", marginBottom: "16px" }}>
              El pago del equipo habilita el despacho gratuito en RM y visita técnica. La instalación se paga posterior al montaje.
            </p>

            {sentOk ? (
              <div style={{ background: "#14532D", border: "1px solid #22C55E", borderRadius: "10px", padding: "20px", textAlign: "center" }}>
                <strong style={{ fontSize: "17px", display: "block", marginBottom: "8px" }}>✅ ¡Solicitud recibida!</strong>
                <p style={{ fontSize: "14px", color: "#DCFCE7", marginBottom: "14px" }}>
                  Ya quedó registrada para atención prioritaria. Si quieres avanzar de inmediato, escríbenos directo al WhatsApp:
                </p>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: "inline-block", background: "#22C55E", color: "#052E16", fontWeight: 800, padding: "12px 20px", borderRadius: "8px", textDecoration: "none" }}
                >
                  💬 Abrir WhatsApp (+56 9 6644 0037)
                </a>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#E5DED2", marginBottom: "4px" }}>Nombre completo</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Juan Pérez"
                  style={{ width: "100%", padding: "11px 12px", borderRadius: "7px", border: "1px solid #44403C", background: "#2A2521", color: "#fff", marginBottom: "12px" }}
                />
                <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#E5DED2", marginBottom: "4px" }}>WhatsApp</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+56 9 1234 5678"
                  style={{ width: "100%", padding: "11px 12px", borderRadius: "7px", border: "1px solid #44403C", background: "#2A2521", color: "#fff", marginBottom: "12px" }}
                />
                <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#E5DED2", marginBottom: "4px" }}>Comuna (para despacho gratis RM)</label>
                <input
                  type="text"
                  required
                  value={comuna}
                  onChange={(e) => setComuna(e.target.value)}
                  placeholder="Ej. Maipú, La Florida, Las Condes..."
                  style={{ width: "100%", padding: "11px 12px", borderRadius: "7px", border: "1px solid #44403C", background: "#2A2521", color: "#fff", marginBottom: "12px" }}
                />
                <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#E5DED2", marginBottom: "4px" }}>Correo electrónico</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.cl"
                  style={{ width: "100%", padding: "11px 12px", borderRadius: "7px", border: "1px solid #44403C", background: "#2A2521", color: "#fff", marginBottom: "12px" }}
                />
                <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#E5DED2", marginBottom: "4px" }}>Equipo seleccionado</label>
                <select
                  value={selectedKit}
                  onChange={(e) => setSelectedKit(e.target.value as "150" | "200")}
                  style={{ width: "100%", padding: "11px 12px", borderRadius: "7px", border: "1px solid #44403C", background: "#2A2521", color: "#fff", marginBottom: "12px" }}
                >
                  <option value="150">PHIPSUN 150 Litros — $890.000 IVA incluido</option>
                  <option value="200">PHIPSUN 200 Litros — $990.000 IVA incluido</option>
                </select>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#E5DED2", marginBottom: "4px" }}>Instalación</label>
                <select
                  value={installMode}
                  onChange={(e) => setInstallMode(e.target.value)}
                  style={{ width: "100%", padding: "11px 12px", borderRadius: "7px", border: "1px solid #44403C", background: "#2A2521", color: "#fff", marginBottom: "14px" }}
                >
                  <option value="Con instalación Prosol ($150.000–$200.000 ref., se paga al finalizar)">
                    Con instalación Prosol ($150–$200 mil pagado al finalizar)
                  </option>
                  <option value="Con mi propio gasfíter (asesoría Prosol sin costo)">
                    Con mi propio gasfíter (asesoría Prosol sin costo)
                  </option>
                </select>
                {errorMsg && (
                  <div style={{ background: "#7F1D1D", color: "#FECACA", padding: "8px 12px", borderRadius: "6px", fontSize: "13px", marginBottom: "10px" }}>
                    {errorMsg}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={sending}
                  style={{
                    width: "100%",
                    padding: "14px",
                    border: "none",
                    borderRadius: "8px",
                    background: "#C9A43B",
                    color: "#1D1B19",
                    fontWeight: 900,
                    fontSize: "15.5px",
                    cursor: "pointer",
                  }}
                >
                  {sending ? "Enviando..." : "🚀 QUIERO COMPRAR / QUE ME CONTACTEN"}
                </button>
              </form>
            )}

            <div style={{ marginTop: "12px" }}>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "block",
                  textAlign: "center",
                  background: "#16A34A",
                  color: "#FFFFFF",
                  fontWeight: 800,
                  padding: "13px",
                  borderRadius: "8px",
                  textDecoration: "none",
                }}
              >
                💬 Prefiero hablar directo por WhatsApp (+56 9 6644 0037)
              </a>
            </div>
          </div>

          <div style={{ background: "#FFFFFF", border: "1px solid #E5DFD3", borderRadius: "14px", padding: "24px" }}>
            <h3 style={{ fontFamily: "Georgia, serif", fontSize: "21px", color: "#1D1B19", marginBottom: "14px" }}>
              Preguntas Clave Antes de Comprar
            </h3>
            <div style={{ fontSize: "14px", lineHeight: 1.65, color: "#4B463E" }}>
              <p style={{ marginBottom: "12px" }}>
                <strong>¿Por qué es tan económica frente a otros distribuidores?</strong>
                <br />
                Porque importamos y comercializamos directo sin intermediarios, manteniendo exactamente la misma calidad en acero inoxidable SUS 304 y 1 año de garantía oficial.
              </p>
              <p style={{ marginBottom: "12px" }}>
                <strong>¿Sirve si llueve o hace frío?</strong>
                <br />
                Sí. Funciona 24/7 absorbiendo energía del aire ambiente entre -7 °C y +43 °C.
              </p>
              <p style={{ marginBottom: "12px" }}>
                <strong>¿Cómo es el pago y la instalación?</strong>
                <br />
                El equipo se paga previamente para coordinar el despacho gratis en Santiago/RM y la visita técnica. La instalación acotada ($150–$200 mil ref.) se paga al finalizar el montaje.
              </p>
              <p>
                <strong>¿Sirve para calefacción de radiadores o losa?</strong>
                <br />
                No. Esta oferta es exclusiva para Agua Caliente Sanitaria (duchas, baños y cocina).
              </p>
            </div>
            <div style={{ marginTop: "20px" }}>
              <a
                href="/docs/Propuesta_Comercial_PHIPSUN_150L_y_200L_Prosol.pdf"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "block",
                  textAlign: "center",
                  background: "#F2ECE0",
                  color: "#1D1B19",
                  border: "1px solid #C9A43B",
                  padding: "13px",
                  borderRadius: "8px",
                  fontWeight: 800,
                  textDecoration: "none",
                }}
              >
                📄 Descargar Presupuesto Formal + Ficha Técnica PDF
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
