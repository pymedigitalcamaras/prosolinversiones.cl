import tls from "node:tls";

export interface MailOptions {
  to: string[];
  cc?: string[];
  replyTo?: string;
  fromName: string;
  subject: string;
  html: string;
}

function sanitizeHeader(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function encodeHeaderUtf8(value: string): string {
  const clean = sanitizeHeader(value);
  return `=?UTF-8?B?${Buffer.from(clean, "utf8").toString("base64")}?=`;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function readResponse(socket: tls.TLSSocket): Promise<{ code: number; text: string }> {
  return new Promise((resolve, reject) => {
    let buffer = "";
    const onData = (chunk: Buffer) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split("\r\n");
      for (let i = 0; i < lines.length - 1; i++) {
        if (/^\d{3} /.test(lines[i])) {
          cleanup();
          resolve({ code: parseInt(lines[i].slice(0, 3), 10), text: buffer.trim() });
          return;
        }
      }
    };
    const onError = (err: Error) => {
      cleanup();
      reject(err);
    };
    const onClose = () => {
      cleanup();
      reject(new Error("SMTP connection closed unexpectedly"));
    };
    const onTimeout = () => {
      cleanup();
      reject(new Error("SMTP timeout"));
    };
    const cleanup = () => {
      socket.off("data", onData);
      socket.off("error", onError);
      socket.off("close", onClose);
      socket.off("timeout", onTimeout);
    };
    socket.on("data", onData);
    socket.on("error", onError);
    socket.on("close", onClose);
    socket.on("timeout", onTimeout);
  });
}

async function smtpCommand(
  socket: tls.TLSSocket,
  cmd: string | null,
  expectedCodes: number[]
): Promise<{ code: number; text: string }> {
  if (cmd !== null) socket.write(`${cmd}\r\n`);
  const resp = await readResponse(socket);
  if (!expectedCodes.includes(resp.code)) {
    throw new Error(`SMTP error (${resp.code}): ${resp.text}`);
  }
  return resp;
}

export async function sendGmailNotification(options: MailOptions): Promise<boolean> {
  const user = (process.env.SMTP_USER || "").trim();
  const pass = (process.env.SMTP_PASS || "").replace(/\s+/g, "").trim();
  if (!user || !pass) {
    console.warn("SMTP_USER o SMTP_PASS no configurados; se omite envío de correo.");
    return false;
  }

  const toList = options.to.map(sanitizeHeader).filter((v) => v.includes("@"));
  const ccList = (options.cc || [])
    .map(sanitizeHeader)
    .filter((v) => v.includes("@") && !toList.some((t) => t.toLowerCase() === v.toLowerCase()));
  const allRecipients = [...toList, ...ccList];
  if (allRecipients.length === 0) return false;

  const replyTo = options.replyTo ? sanitizeHeader(options.replyTo) : "";
  const validReplyTo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyTo) ? replyTo : "";

  const headers: string[] = [
    `From: ${encodeHeaderUtf8(options.fromName)} <${user}>`,
    `To: ${toList.join(", ")}`,
  ];
  if (ccList.length > 0) headers.push(`Cc: ${ccList.join(", ")}`);
  if (validReplyTo) headers.push(`Reply-To: ${validReplyTo}`);
  headers.push(
    `Subject: ${encodeHeaderUtf8(options.subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${Date.now()}.${Math.random().toString(36).slice(2)}@prosolinversiones.cl>`,
    "MIME-Version: 1.0",
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64"
  );

  const b64Body = Buffer.from(options.html, "utf8")
    .toString("base64")
    .replace(/.{1,76}/g, "$&\r\n");
  const rawMessage = `${headers.join("\r\n")}\r\n\r\n${b64Body}\r\n.`;

  const socket = tls.connect({ host: "smtp.gmail.com", port: 465, servername: "smtp.gmail.com" });
  socket.setTimeout(10000);

  try {
    await smtpCommand(socket, null, [220]);
    await smtpCommand(socket, "EHLO vercel.app", [250]);
    await smtpCommand(socket, "AUTH LOGIN", [334]);
    await smtpCommand(socket, Buffer.from(user, "utf8").toString("base64"), [334]);
    await smtpCommand(socket, Buffer.from(pass, "utf8").toString("base64"), [235]);
    await smtpCommand(socket, `MAIL FROM:<${user}>`, [250]);
    for (const rcpt of allRecipients) {
      await smtpCommand(socket, `RCPT TO:<${rcpt}>`, [250, 251]);
    }
    await smtpCommand(socket, "DATA", [354]);
    await smtpCommand(socket, rawMessage, [250]);
    await smtpCommand(socket, "QUIT", [221]).catch(() => {});
    return true;
  } finally {
    socket.end();
  }
}

export function buildNotificationHtml(title: string, siteLabel: string, rows: Array<[string, string]>): string {
  const fecha = new Intl.DateTimeFormat("es-CL", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Santiago",
  }).format(new Date());

  const rowsHtml = rows
    .filter(([, val]) => val && val.trim().length > 0)
    .map(
      ([label, val]) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;font-weight:600;color:#374151;width:170px;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#111827;white-space:pre-wrap;">${escapeHtml(val)}</td></tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="es">
<body style="margin:0;padding:24px;background:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
    <div style="background:#0f172a;color:#ffffff;padding:20px 24px;">
      <div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.8;">${escapeHtml(siteLabel)}</div>
      <h1 style="margin:6px 0 0;font-size:20px;font-weight:700;">${escapeHtml(title)}</h1>
    </div>
    <div style="padding:20px 24px;">
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        ${rowsHtml}
      </table>
      <p style="margin:18px 0 0;font-size:12px;color:#6b7280;">Recibido el ${escapeHtml(fecha)} (hora Chile) desde ${escapeHtml(siteLabel)}. Puedes responder directamente a este correo para contactar al solicitante.</p>
    </div>
  </div>
</body>
</html>`;
}
