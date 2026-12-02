/**
 * API-Test der Online-Rezeption gegen einen laufenden Server. Startet selbst die SMTP-Falle.
 * Voraussetzung (eigenes Terminal):
 *   npm run build && SMTP_HOST=127.0.0.1 SMTP_PORT=2526 SMTP_SECURE=false SMTP_USER= \
 *     REZEPTION_TO=praxis@test.local npx next start -p 3100 > .smtp-falle/server.log 2>&1
 * Aufruf: node scripts/online-rezeption-api-test.mjs http://localhost:3100 2526
 */
import { readdirSync, readFileSync, rmSync } from "node:fs";
import { starteSmtpFalle } from "./smtp-falle.mjs";

const BASE = process.argv[2] ?? "http://localhost:3100";
const PORT = Number(process.argv[3] ?? 2526);
const ORDNER = ".smtp-falle/api-test";
let fehler = 0;
const ok = (m) => console.log(`✓ ${m}`);
const fail = (m) => {
  fehler += 1;
  console.error(`✗ ${m}`);
};
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const dekodiere = (roh) =>
  roh.replace(/=\r\n/g, "").replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
const mails = () => {
  try {
    return readdirSync(ORDNER)
      .filter((f) => f.endsWith(".eml"))
      .map((f) => dekodiere(readFileSync(`${ORDNER}/${f}`, "latin1")));
  } catch {
    return [];
  }
};
const leeren = () => rmSync(ORDNER, { recursive: true, force: true });
const an = (mail, adresse) => mail.split("\r\n")[0].includes(adresse);

const KONTAKT = {
  fuerAnderePerson: false,
  anfragenderName: "",
  vorname: "Erika",
  nachname: "Test",
  geburtsdatum: "1.2.1960",
  telefon: "02262 12345",
  email: "erika@test.local",
  nachricht: "",
};
const REZEPT = {
  anliegen: "rezept",
  versicherung: "gkv-eingelesen",
  medikamente: [{ name: "Tamsulosin 0,4 mg", packungsgroesse: "N3", anzahl: 1 }],
  kontakt: KONTAKT,
  einwilligung: true,
  website: "",
  dauerMs: 9000,
};
const UEBERWEISUNG = {
  anliegen: "ueberweisung",
  ueberweisungZiel: "Radiologie, MRT der Prostata",
  beschwerden: "Kontrolle",
  kontakt: KONTAKT,
  einwilligung: true,
  website: "",
  dauerMs: 9000,
};
// Kleinstes gültiges JPEG (1×1 px) reicht für den Weg durch die Route
const JPEG = Buffer.from(
  "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==",
  "base64"
);

async function senden(daten, fotos = []) {
  const form = new FormData();
  form.append("daten", JSON.stringify(daten));
  for (const [feld, typ] of fotos) form.append(feld, new Blob([JPEG], { type: typ }), `${feld}.jpg`);
  const res = await fetch(`${BASE}/api/online-rezeption`, { method: "POST", body: form });
  return { status: res.status, body: await res.json().catch(() => null) };
}

let falle = await starteSmtpFalle(PORT, ORDNER);

// 1) Gültiges Rezept mit Foto → 200, Praxis-Mail mit Anhang, Bestätigung ohne Medikament
leeren();
{
  const r = await senden(REZEPT, [["foto-0", "image/jpeg"]]);
  await warte(400);
  const m = mails();
  const praxis = m.find((x) => an(x, "praxis@test.local"));
  const best = m.find((x) => an(x, "erika@test.local"));
  r.status === 200 && r.body?.ok ? ok("Rezept: 200") : fail(`Rezept: ${r.status} ${JSON.stringify(r.body)}`);
  praxis?.includes("Tamsulosin") && /filename="?Medikament-1\.jpg/.test(praxis)
    ? ok("Praxis-Mail mit Medikament und Foto")
    : fail("Praxis-Mail fehlt oder unvollständig");
  !/^Reply-To:/im.test(praxis ?? "") ? ok("kein Reply-To") : fail("Reply-To gesetzt");
  best && !best.includes("Tamsulosin") ? ok("Bestätigung ohne Medikament") : fail("Bestätigung fehlt oder enthält Medikament");
  praxis?.includes("/mail/logo-u-weiss.png") && praxis.includes("Rezept-Anfrage") && /Content-Type: text\/html/i.test(praxis)
    ? ok("Praxis-Mail im CI (HTML mit Logo)")
    : fail("Praxis-Mail ohne CI-Gestaltung");
  best && /Content-Type: text\/html/i.test(best) && best.includes("/mail/logo-u-weiss.png")
    ? ok("Bestätigung im CI (HTML mit Logo)")
    : fail("Bestätigung ohne CI-Gestaltung");
}

// 2) Überweisung → 200, 2 Mails
leeren();
{
  const r = await senden(UEBERWEISUNG);
  await warte(400);
  r.status === 200 && mails().length === 2 ? ok("Überweisung: 200 und 2 Mails") : fail(`Überweisung: ${r.status}, Mails=${mails().length}`);
}

// 3) Ohne Einwilligung → 400, keine Mail
leeren();
{
  const r = await senden({ ...REZEPT, einwilligung: false });
  r.status === 400 && r.body?.fehler?.einwilligung && mails().length === 0
    ? ok("ohne Einwilligung: 400, keine Mail")
    : fail(`ohne Einwilligung: ${r.status}`);
}

// 4) Fallenfeld gefüllt und zu schnell → still 200, keine Mail
leeren();
{
  const a = await senden({ ...REZEPT, website: "http://spam.example" });
  const b = await senden({ ...REZEPT, dauerMs: 100 });
  await warte(300);
  a.status === 200 && b.status === 200 && mails().length === 0
    ? ok("Spam-Schutz: still verworfen")
    : fail(`Spam-Schutz: ${a.status}/${b.status}, Mails=${mails().length}`);
}

// 5) PNG und Foto ohne Medikament → 400
{
  const png = await senden(REZEPT, [["foto-0", "image/png"]]);
  const ohne = await senden(REZEPT, [["foto-1", "image/jpeg"]]);
  png.status === 400 && ohne.status === 400 ? ok("falsche Fotos: 400") : fail(`falsche Fotos: ${png.status}/${ohne.status}`);
}

// 6) Kaputter Body → 400
{
  const res = await fetch(`${BASE}/api/online-rezeption`, { method: "POST", body: "kein formular" });
  res.status === 400 ? ok("kaputter Body: 400") : fail(`kaputter Body: ${res.status}`);
}

// 6b) Träge Bestätigung darf die Antwort nicht aufhalten (sonst Timeout → Fehleransicht → Doppelanfrage)
leeren();
{
  const start = Date.now();
  const r = await senden({ ...REZEPT, kontakt: { ...KONTAKT, email: "langsam@test.local" } });
  const dauer = Date.now() - start;
  await warte(400);
  const praxis = mails().filter((x) => an(x, "praxis@test.local"));
  r.status === 200 && dauer < 5000 && praxis.length === 1
    ? ok(`träge Bestätigung: Antwort nach ${dauer} ms, Praxis-Mail da`)
    : fail(`träge Bestätigung: ${r.status} nach ${dauer} ms, Praxis-Mails=${praxis.length}`);
}

// 7) SMTP-Ausfall → 502
await falle.close();
{
  const r = await senden(REZEPT);
  r.status === 502 && r.body?.error === "zustellung" ? ok("SMTP-Ausfall: 502") : fail(`SMTP-Ausfall: ${r.status}`);
}

console.log(fehler === 0 ? "\nAPI-TEST BESTANDEN" : `\nAPI-TEST FEHLGESCHLAGEN: ${fehler}`);
process.exit(fehler === 0 ? 0 : 1);
