import nodemailer from "nodemailer";

/** SMTP-Versand ist eingerichtet, sobald SMTP_HOST gesetzt ist (Vercel-Env bzw. .env.local). */
export function istSmtpKonfiguriert(): boolean {
  return Boolean(process.env.SMTP_HOST);
}

/**
 * Gemeinsamer SMTP-Transport für Bewerbungen und Online-Rezeption.
 * Env: SMTP_HOST, SMTP_PORT (587 = STARTTLS, 465 = SSL), SMTP_SECURE, SMTP_USER, SMTP_PASS.
 * Ohne SMTP_USER wird ohne Anmeldung versendet – nur für lokale Tests mit scripts/smtp-falle.mjs.
 */
export function erstelleSmtpTransport() {
  const port = Number(process.env.SMTP_PORT ?? 587);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    ...(process.env.SMTP_USER && {
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS ?? "" },
    }),
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
  });
}

/** Erster nicht leerer Wert – für Absender und Empfänger mit Rückfallwerten. */
export function ersterWert(...werte: (string | undefined)[]): string {
  return werte.find((w) => typeof w === "string" && w.trim() !== "")?.trim() ?? "";
}
