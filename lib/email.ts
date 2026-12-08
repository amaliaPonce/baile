import "server-only";

import nodemailer from "nodemailer";

export type BookingEmailPayload = {
  bookingId: string;
  studentEmail: string;
  studentName: string;
  studentPhone?: string;
  studentDanceStyle?: string;
  studentLevel?: string;
  professorEmail: string;
  professorName: string;
  date: string;
  startTime: string;
  endTime: string;
  notes?: string;
};

function escapeHtml(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function emailShell(title: string, body: string) {
  return `
    <div style="background:#f8fafc;padding:32px;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:32px;">
        <h1 style="margin:0 0 16px;font-size:24px;line-height:32px;">${title}</h1>
        <div style="font-size:14px;line-height:22px;color:#334155;">${body}</div>
      </div>
    </div>
  `;
}

export async function sendBookingEmails(payload: BookingEmailPayload) {
  const { SMTP_HOST: host, SMTP_FROM_EMAIL: from, SMTP_USER: user, SMTP_PASSWORD: pass } = process.env;
  const port = Number(process.env.SMTP_PORT);
  if (!host || !from || !user || !pass || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Missing or invalid booking SMTP configuration.");
  }

  const secure = port === 465;
  const mailer = nodemailer.createTransport({
    host,
    port,
    secure,
    requireTLS: !secure,
    auth: { user, pass },
    dnsTimeout: 5000,
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 10000,
  });

  const studentHtml = emailShell(
    "Reserva confirmada",
    `
      <p style="margin:0 0 12px;">Hola ${escapeHtml(payload.studentName)},</p>
      <p style="margin:0 0 12px;">Tu clase de baile con ${escapeHtml(payload.professorName)} ha quedado confirmada.</p>
      <p style="margin:0 0 12px;"><strong>Fecha:</strong> ${payload.date}</p>
      <p style="margin:0 0 12px;"><strong>Hora:</strong> ${payload.startTime} - ${payload.endTime}</p>
    `,
  );

  const professorHtml = emailShell(
    "Nueva reserva recibida",
    `
      <p style="margin:0 0 12px;">Has recibido una nueva reserva.</p>
      <p style="margin:0 0 12px;"><strong>Alumno:</strong> ${escapeHtml(payload.studentName)}</p>
      <p style="margin:0 0 12px;"><strong>Teléfono:</strong> ${escapeHtml(payload.studentPhone || "-")}</p>
      <p style="margin:0 0 12px;"><strong>Email:</strong> ${escapeHtml(payload.studentEmail)}</p>
      <p style="margin:0 0 12px;"><strong>Estilo:</strong> ${escapeHtml(payload.studentDanceStyle || "-")}</p>
      <p style="margin:0 0 12px;"><strong>Nivel:</strong> ${escapeHtml(payload.studentLevel || "-")}</p>
      <p style="margin:0 0 12px;"><strong>Fecha:</strong> ${payload.date}</p>
      <p style="margin:0 0 12px;"><strong>Hora:</strong> ${payload.startTime} - ${payload.endTime}</p>
      <p style="margin:0;"><strong>Notas:</strong> ${escapeHtml(payload.notes || "Sin notas.")}</p>
    `,
  );

  async function sendEmail(recipient: "student" | "professor", to: string, subject: string, html: string) {
    try {
      const { accepted, messageId } = await mailer.sendMail({ from, to, subject, html });
      if (accepted.length === 0) {
        console.error("Booking email recipient rejected", { bookingId: payload.bookingId, recipient });
        return false;
      }

      console.info("Booking email accepted", { bookingId: payload.bookingId, recipient, messageId });
      return true;
    } catch (error) {
      const smtpError = error as { code?: string; responseCode?: number };
      console.error("Booking email rejected", {
        bookingId: payload.bookingId,
        recipient,
        code: smtpError?.code,
        status: smtpError?.responseCode,
      });
      return false;
    }
  }

  const [studentSent, professorSent] = await Promise.all([
    sendEmail("student", payload.studentEmail, `Reserva confirmada con ${payload.professorName}`, studentHtml),
    sendEmail("professor", payload.professorEmail, `Nueva reserva de ${payload.studentName}`, professorHtml),
  ]);
  return { studentSent, professorSent };
}
