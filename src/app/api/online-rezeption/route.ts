import { NextResponse, after } from "next/server";
import { erstelleSmtpTransport, ersterWert, istSmtpKonfiguriert } from "@/lib/mail";
import { baueBestaetigung, baueMailAnPraxis } from "@/lib/online-rezeption/mail-inhalt";
import { GRENZEN, pruefeFotos, validiereAnfrage } from "@/lib/online-rezeption/validierung";
import { onlineRezeption, site } from "@/lib/site";

/**
 * Online-Rezeption: nimmt Rezept- und Überweisungsanfragen entgegen und schickt sie per E-Mail
 * an die Praxis. Speichert nichts. Logs enthalten NIE Namen oder Inhalte (Gesundheitsdaten).
 *
 * Env (zusätzlich zu SMTP_* aus src/lib/mail.ts):
 *   REZEPTION_TO    Empfänger, Standard info@urologie-oberberg.de (Komma-getrennt möglich)
 *   REZEPTION_FROM  Absender, Standard BEWERBUNG_FROM bzw. SMTP_USER bzw. info@urologie-oberberg.de
 */

export const runtime = "nodejs";
export const maxDuration = 20;

const LOG = "[online-rezeption]";
// Logo im Mailkopf: gehostet auf der Website (public/mail/), damit es nicht als Anhang erscheint.
const LOGO_URL = "https://www.urologie-oberberg.de/mail/logo-u-weiss.png";
const MAX_DATEN_ZEICHEN = 20_000;

function antwort(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status });
}

function fehlerCode(err: unknown): string {
  if (err && typeof err === "object") {
    const e = err as { code?: unknown; responseCode?: unknown };
    const teile = [e.code, e.responseCode].filter((t) => typeof t === "string" || typeof t === "number");
    if (teile.length > 0) return teile.join(" ");
  }
  return "unbekannt";
}

export async function POST(req: Request) {
  if (!onlineRezeption.aktiv) return antwort(503, { ok: false, error: "pausiert" });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return antwort(400, { ok: false, error: "ungueltig" });
  }

  const roh = form.get("daten");
  if (typeof roh !== "string" || roh.length > MAX_DATEN_ZEICHEN) {
    return antwort(400, { ok: false, error: "ungueltig" });
  }
  let daten: unknown;
  try {
    daten = JSON.parse(roh);
  } catch {
    return antwort(400, { ok: false, error: "ungueltig" });
  }

  // Spam-Schutz: Fallenfeld gefüllt oder verdächtig schnell → still annehmen, nichts senden.
  // dauerMs misst der Browser selbst (eine Uhr), damit falsch gestellte Geräteuhren nicht stören.
  const { website, dauerMs } = (daten ?? {}) as { website?: unknown; dauerMs?: unknown };
  if ((typeof website === "string" && website !== "") || typeof dauerMs !== "number" || dauerMs < GRENZEN.mindestDauerMs) {
    console.log(`${LOG} verworfen (Spam-Schutz)`);
    return antwort(200, { ok: true });
  }

  const ergebnis = validiereAnfrage(daten);
  if (!ergebnis.ok) {
    console.log(`${LOG} abgelehnt (Prüfung)`);
    return antwort(400, { ok: false, error: "validierung", fehler: ergebnis.fehler });
  }
  const anfrage = ergebnis.anfrage;

  const fotos: { feld: string; datei: File }[] = [];
  for (const [feld, wert] of form.entries()) {
    if (feld.startsWith("foto-") && wert instanceof File) fotos.push({ feld, datei: wert });
  }
  const medikamentAnzahl = anfrage.anliegen === "rezept" ? anfrage.medikamente.length : 0;
  const fotoFehler = pruefeFotos(
    fotos.map((f) => ({ feld: f.feld, typ: f.datei.type, groesse: f.datei.size })),
    medikamentAnzahl
  );
  if (fotoFehler) {
    console.log(`${LOG} abgelehnt (Fotos)`);
    return antwort(400, { ok: false, error: "fotos", meldung: fotoFehler });
  }

  if (!istSmtpKonfiguriert()) {
    console.error(`${LOG} kein SMTP konfiguriert`);
    return antwort(502, { ok: false, error: "zustellung" });
  }

  const empfangenAm = `${new Date().toLocaleString("de-DE", { timeZone: "Europe/Berlin" })} Uhr`;
  const fotoIndizes = fotos.map((f) => Number(f.feld.slice("foto-".length)));
  const mail = baueMailAnPraxis(anfrage, empfangenAm, fotoIndizes, LOGO_URL);
  const absender = ersterWert(
    process.env.REZEPTION_FROM,
    process.env.BEWERBUNG_FROM,
    process.env.SMTP_USER,
    site.email
  );
  const empfaenger = ersterWert(process.env.REZEPTION_TO, site.email)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const transport = erstelleSmtpTransport();

  try {
    const anhaenge = await Promise.all(
      fotos.map(async (f) => ({
        filename: `Medikament-${Number(f.feld.slice("foto-".length)) + 1}.jpg`,
        content: Buffer.from(await f.datei.arrayBuffer()),
        contentType: "image/jpeg",
      }))
    );
    await transport.sendMail({
      from: { name: "Online-Rezeption Urologie Oberberg", address: absender },
      to: empfaenger,
      subject: mail.betreff,
      text: mail.text,
      html: mail.html,
      attachments: anhaenge,
    });
  } catch (err) {
    console.error(`${LOG} ${anfrage.anliegen} fehlgeschlagen: ${fehlerCode(err)}`);
    return antwort(502, { ok: false, error: "zustellung" });
  }
  console.log(`${LOG} ${anfrage.anliegen} versendet`);

  // Bestätigung an den Patienten: neutral, ohne medizinischen Inhalt. Läuft erst NACH der Antwort
  // (after), damit ein träger Mailserver die Bestätigung an den Patienten nicht verzögert – sonst
  // droht ein Timeout, der Patient sähe einen Fehler und schickte die Anfrage doppelt.
  const bestaetigung = baueBestaetigung({ name: site.name, telefon: site.phoneDisplay }, LOGO_URL);
  const patientenAdresse = anfrage.kontakt.email;
  after(async () => {
    try {
      await transport.sendMail({
        from: { name: site.name, address: absender },
        to: patientenAdresse,
        subject: bestaetigung.betreff,
        text: bestaetigung.text,
        html: bestaetigung.html,
      });
    } catch (err) {
      console.error(`${LOG} bestaetigung fehlgeschlagen: ${fehlerCode(err)}`);
    }
  });

  return antwort(200, { ok: true });
}
