import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { buildNotificationHtml, sendGmailNotification } from "@/lib/mailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Honeypot: si completó el campo "website", es un bot
    if (body.website && String(body.website).trim().length > 0) {
      return NextResponse.json(
        { message: "Solicitud procesada correctamente." },
        { status: 200 }
      );
    }

    // Validación básica
    const errors: Record<string, string> = {};
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const profile = String(body.profile || "").trim();
    const building = String(body.building || "").trim();
    const message = String(body.message || "").trim();
    const origin = String(body.origin || "/contacto").trim();
    const mode = String(body.mode || "contacto").trim();
    const consent = body.consent === "accepted";

    if (!name) errors.name = "Ingrese su nombre y apellido.";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Ingrese un correo electrónico válido.";
    if (mode === "contacto" && !phone) errors.phone = "Ingrese su número de teléfono.";
    if (!message) errors.message = "Describa qué necesita evaluar.";
    if (!consent) errors.consent = "Debe aceptar el aviso de privacidad para continuar.";

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ message: "Revise los campos indicados.", errors }, { status: 422 });
    }

    // 1) Intentar guardar en Supabase (no bloquea el envío por correo si Supabase está pausado)
    let savedInDb = false;
    try {
      const { error } = await supabaseAdmin.from("contacts").insert({
        full_name: name,
        email,
        phone: phone || null,
        company: building || null,
        profile: profile || "otro",
        building_name: building || null,
        message,
        source_path: origin,
        status: "nuevo",
        legal_hold: false,
      });
      if (error) {
        console.error("Supabase insert error:", error);
      } else {
        savedInDb = true;
      }
    } catch (dbError) {
      console.error("Supabase connection error:", dbError);
    }

    // 2) Enviar notificación por correo vía Gmail SMTP
    let emailSent = false;
    try {
      const to = (process.env.NOTIFY_TO || "prosol.aguacaliente@gmail.com")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const cc = (process.env.NOTIFY_CC || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const isArsop = mode === "arsop";
      const subject = isArsop
        ? `[Prosol Inversiones · ARSOP] Solicitud de ${name}`
        : `[Prosol Inversiones] Nueva solicitud web de ${name}`;
      const html = buildNotificationHtml(
        isArsop ? "Nueva solicitud de derechos ARSOP" : "Nueva solicitud de contacto",
        "www.prosolinversiones.cl",
        [
          ["Nombre", name],
          ["Correo", email],
          ["Teléfono", phone || "No indicado"],
          ["Perfil", profile || "otro"],
          ["Edificio / Comunidad", building || "No indicado"],
          ["Página de origen", origin],
          ["Mensaje", message],
        ]
      );
      emailSent = await sendGmailNotification({
        to,
        cc,
        replyTo: email,
        fromName: "Prosol Inversiones Web",
        subject,
        html,
      });
    } catch (mailError) {
      console.error("Error enviando correo de notificación (Prosol):", mailError);
    }

    if (!savedInDb && !emailSent) {
      return NextResponse.json(
        { message: "No fue posible registrar la solicitud en este momento. Intente nuevamente o contacte por WhatsApp." },
        { status: 500 }
      );
    }

    // Enviar lead automáticamente a Senko ARM
    try {
      await fetch(process.env.ARM_WEBHOOK_URL || "https://arm.77.216.168.126.sslip.io/api/webhooks/webform/grupo-senko", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-arm-secret": process.env.ARM_WEBHOOK_SECRET || "senko-arm-web-2026",
        },
        body: JSON.stringify({
          company_slug: "prosol",
          name,
          email,
          phone,
          organization_name: building,
          service: profile ? `Perfil: ${profile}` : "Evaluación Prosol Inversiones",
          message,
          source_url: `https://www.prosolinversiones.cl${origin}`,
        }),
        signal: AbortSignal.timeout(6000),
      });
    } catch (armErr) {
      console.error("[ARM webhook prosol]", armErr);
    }

    return NextResponse.json(
      { message: "Solicitud recibida correctamente. Nos contactaremos con usted dentro de 24 horas hábiles.", emailed: emailSent },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { message: "Error al procesar la solicitud. Intente nuevamente o contacte por WhatsApp." },
      { status: 400 }
    );
  }
}
