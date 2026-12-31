/**
 * E2E der Online-Rezeption im echten Chrome (playwright-core), Handy-Ansicht.
 * Voraussetzung (eigenes Terminal):
 *   npm run build && SMTP_HOST=127.0.0.1 SMTP_PORT=2527 SMTP_SECURE=false SMTP_USER= \
 *     REZEPTION_TO=praxis@test.local npx next start -p 3100 > .smtp-falle/server.log 2>&1
 * Aufruf: node scripts/online-rezeption-e2e.mjs http://localhost:3100 2527
 */
import { createRequire } from "node:module";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { starteSmtpFalle } from "./smtp-falle.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");

const BASE = process.argv[2] ?? "http://localhost:3100";
const PORT = Number(process.argv[3] ?? 2527);
const ORDNER = ".smtp-falle/e2e";
let fehler = 0;
const ok = (m) => console.log(`✓ ${m}`);
const fail = (m) => {
  fehler += 1;
  console.error(`✗ ${m}`);
};
const dekodiere = (roh) =>
  roh.replace(/=\r\n/g, "").replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
const mails = () => {
  try {
    return readdirSync(ORDNER)
      .filter((f) => f.endsWith(".eml"))
      .map((f) => readFileSync(`${ORDNER}/${f}`, "latin1"));
  } catch {
    return [];
  }
};
const leeren = () => rmSync(ORDNER, { recursive: true, force: true });
const an = (mail, adresse) => mail.split("\r\n")[0].includes(adresse);
function anhangBytes(roh, dateiname) {
  const start = roh.search(new RegExp(`filename="?${dateiname.replace(".", "\\.")}`));
  if (start < 0) return -1;
  const koerper = roh.indexOf("\r\n\r\n", start) + 4;
  const ende = roh.indexOf("\r\n--", koerper);
  return Buffer.from(roh.slice(koerper, ende).replace(/\s+/g, ""), "base64").length;
}

// Testfoto wie vom Handy: 4.000 × 3.000 px mit Bildrauschen (mehrere MB)
const tmp = mkdtempSync(join(tmpdir(), "rezeption-"));
const grossesFoto = join(tmp, "packung.jpg");
await sharp({
  create: { width: 4000, height: 3000, channels: 3, noise: { type: "gaussian", mean: 128, sigma: 50 } },
})
  .jpeg({ quality: 95 })
  .toFile(grossesFoto);

let falle = await starteSmtpFalle(PORT, ORDNER);
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const knopf = (name) => page.getByRole("button", { name, exact: typeof name === "string" });

// Nicht auf "networkidle" warten: Chrome meldet gecachte Prefetches (stale-while-revalidate) nicht
// als fertig, das liefe in den Timeout. Stattdessen warten, bis React die Knöpfe übernommen hat.
async function oeffne(url) {
  await page.goto(url, { waitUntil: "load" });
  await page.waitForFunction(() =>
    Object.keys(document.querySelector("#main button") ?? {}).some((k) => k.startsWith("__react"))
  );
}

async function rezeptBisKontakt() {
  await oeffne(`${BASE}/online-rezeption?anliegen=rezept`);
  await knopf(/ich war schon bei Ihnen/).click();
  await knopf(/wurde mir hier verordnet/).click();
  await knopf(/in diesem Quartal bei Ihnen eingelesen/).click();
  await page.locator("#medikamente-0-name").fill("Tamsulosin 0,4 mg");
  await page.locator("#medikamente-0-packungsgroesse").fill("N3");
  await page.locator('input[type="file"]').first().setInputFiles(grossesFoto);
  await page.getByAltText("Foto zu Medikament 1").waitFor({ timeout: 20000 });
  await knopf(/weiteres Medikament/).click();
  await page.locator("#medikamente-1-name").fill("Solifenacin 5 mg");
  await knopf("Weiter").click();
}
async function kontaktAusfuellen() {
  await page.locator("#kontakt-vorname").fill("Erika");
  await page.locator("#kontakt-nachname").fill("Test");
  await page.locator("#kontakt-geburtsdatum").fill("1.2.1960");
  await page.locator("#kontakt-telefon").fill("02262 12345");
  await page.locator("#kontakt-email").fill("erika@test.local");
  await page.locator("#einwilligung").check();
}
async function sichtbar(rolle, name) {
  return page.getByRole(rolle, { name }).isVisible();
}

// 1) Stopps für Neupatienten und neue Medikamente
await oeffne(`${BASE}/online-rezeption?anliegen=rezept`);
await knopf(/zum ersten Mal/).click();
(await sichtbar("heading", /nur für Bestandspatienten/)) ? ok("Stopp: Neupatient") : fail("Stopp Neupatient fehlt");
await knopf("Zurück").click();
await knopf(/ich war schon bei Ihnen/).click();
await knopf(/neues Medikament/).click();
(await sichtbar("heading", /neues Medikament brauchen wir einen Termin/)) ? ok("Stopp: neues Medikament") : fail("Stopp neues Medikament fehlt");

// 2) Pflichtfelder: Fehler und Fokus auf dem ersten Feld
leeren();
await rezeptBisKontakt();
await knopf("Weiter").click();
await page.waitForTimeout(200); // Fokus wird per requestAnimationFrame gesetzt
const fokus = await page.evaluate(() => document.activeElement?.id);
fokus === "kontakt-vorname" ? ok("Fehler: Fokus auf erstem Pflichtfeld") : fail(`Fokus war auf: ${fokus}`);
await page.locator("#kontakt-geburtsdatum").fill("31.02.1980");
await knopf("Weiter").click();
await page.waitForFunction(() => document.activeElement?.id === "kontakt-vorname"); // Fokus-Sprung abwarten, sonst Race mit fill()
(await page.getByText("Bitte geben Sie das Geburtsdatum im Format TT.MM.JJJJ an.").isVisible())
  ? ok("Fehler: ungültiges Geburtsdatum")
  : fail("Geburtsdatum-Meldung fehlt");

// 3) Zurück behält Daten inklusive Foto
await kontaktAusfuellen();
await knopf("Zurück").click();
(await page.locator("#medikamente-1-name").inputValue()) === "Solifenacin 5 mg"
  ? ok("Zurück behält Medikamente")
  : fail("Medikament nach Zurück verloren");
(await page.getByAltText("Foto zu Medikament 1").isVisible()) ? ok("Zurück behält Foto") : fail("Foto nach Zurück verloren");
await knopf("Weiter").click();
{
  const vorname = await page.locator("#kontakt-vorname").inputValue();
  vorname === "Erika"
    ? ok("Kontaktdaten bleiben")
    : fail(`Kontaktdaten verloren (Vorname: "${vorname}", Überschrift: "${await page.locator("h2").first().textContent()}")`);
}

// 3b) Zurück-Geste (Browser/Handy) bleibt im Funnel und behält die Daten
await page.goBack();
await page.waitForTimeout(400);
{
  const imFunnel = page.url().includes("/online-rezeption");
  const ueberschrift = await page.locator("h2").first().textContent();
  const med = imFunnel && /Medikamente/.test(ueberschrift ?? "") ? await page.locator("#medikamente-1-name").inputValue() : "";
  imFunnel && med === "Solifenacin 5 mg"
    ? ok("Zurück-Geste: einen Schritt zurück, Daten bleiben")
    : fail(`Zurück-Geste: URL ${page.url()}, Überschrift "${ueberschrift}", Medikament 2 "${med}"`);
}
if (!page.url().includes("/online-rezeption")) await page.goForward();
await knopf("Weiter").click();

// 4) Absenden per Doppelklick → genau eine Praxis-Mail, Foto verkleinert, Bestätigung neutral
await knopf("Weiter").click();
await page.waitForTimeout(5500); // Mindestdauer des Spam-Schutzes
await knopf(/Anfrage absenden/).dblclick();
await page.getByRole("heading", { name: /Ihre Anfrage ist bei uns eingegangen/ }).waitFor({ timeout: 20000 });
await page.waitForTimeout(500);
{
  const m = mails();
  const praxis = m.filter((x) => an(x, "praxis@test.local"));
  praxis.length === 1 ? ok("Doppelklick: genau eine Praxis-Mail") : fail(`Praxis-Mails: ${praxis.length}`);
  const bytes = praxis[0] ? anhangBytes(praxis[0], "Medikament-1.jpg") : -1;
  bytes > 0 && bytes <= 1.5 * 1024 * 1024 ? ok(`Foto verkleinert: ${Math.round(bytes / 1024)} KB`) : fail(`Foto-Anhang: ${bytes} Bytes`);
  praxis[0] && dekodiere(praxis[0]).includes("Solifenacin") ? ok("Praxis-Mail enthält beide Medikamente") : fail("zweites Medikament fehlt");
  const best = m.filter((x) => an(x, "erika@test.local"));
  best.length === 1 && !dekodiere(best[0]).includes("Tamsulosin")
    ? ok("Bestätigung ohne medizinischen Inhalt")
    : fail("Bestätigung fehlt oder enthält Medikament");
  (await page.getByText(/E-Rezept liegt ab dem nächsten Werktag/).isVisible())
    ? ok("Danke-Hinweis passend zur Versicherung")
    : fail("Danke-Hinweis fehlt");
}

// 5) Überweisung über die Auswahl ohne Parameter
leeren();
await oeffne(`${BASE}/online-rezeption`);
await knopf(/Überweisung anfordern/).click();
await knopf(/ich war schon bei Ihnen/).click();
await page.locator("#ueberweisungZiel").fill("Radiologie, MRT der Prostata");
await knopf("Weiter").click();
await page.locator("#beschwerden").fill("Kontrolle");
await knopf("Weiter").click();
await kontaktAusfuellen();
await knopf("Weiter").click();
await page.waitForTimeout(5500);
await knopf(/Anfrage absenden/).click();
await page.getByRole("heading", { name: /Ihre Anfrage ist bei uns eingegangen/ }).waitFor({ timeout: 20000 });
await page.waitForTimeout(500);
mails().length === 2 ? ok("Überweisung: 2 Mails") : fail(`Überweisung: ${mails().length} Mails`);
(await page.getByText(/Versichertenkarte mit/).isVisible()) ? ok("Danke-Hinweis Überweisung") : fail("Danke-Hinweis Überweisung fehlt");

// 6) SMTP-Ausfall → Fehleransicht mit Telefon, Daten bleiben, zweiter Versuch klappt
leeren();
await falle.close();
await rezeptBisKontakt();
await kontaktAusfuellen();
await knopf("Weiter").click();
await page.waitForTimeout(5500);
await knopf(/Anfrage absenden/).click();
await page.getByRole("heading", { name: /nicht geklappt/ }).waitFor({ timeout: 20000 });
(await page.getByRole("link", { name: /02262/ }).first().isVisible()) ? ok("Fehler: Telefonnummer sichtbar") : fail("Telefon fehlt");
falle = await starteSmtpFalle(PORT, ORDNER);
await knopf("Nochmal versuchen").click();
(await sichtbar("heading", /Bitte prüfen Sie Ihre Angaben/)) ? ok("Fehler: Daten bleiben erhalten") : fail("Prüfansicht fehlt");
await knopf(/Anfrage absenden/).click();
await page.getByRole("heading", { name: /Ihre Anfrage ist bei uns eingegangen/ }).waitFor({ timeout: 20000 });
ok("zweiter Versuch erfolgreich");

await browser.close();
await falle.close();
rmSync(tmp, { recursive: true, force: true });
console.log(fehler === 0 ? "\nE2E BESTANDEN" : `\nE2E FEHLGESCHLAGEN: ${fehler}`);
process.exit(fehler === 0 ? 0 : 1);
