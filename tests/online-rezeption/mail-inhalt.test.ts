import { test } from "node:test";
import assert from "node:assert/strict";
import {
  baueBestaetigung,
  baueMailAnPraxis,
  escapeHtml,
} from "../../src/lib/online-rezeption/mail-inhalt.ts";
import type {
  Kontakt,
  RezeptAnfrage,
  UeberweisungAnfrage,
} from "../../src/lib/online-rezeption/validierung.ts";

const LOGO = "https://www.urologie-oberberg.de/mail/logo-u-weiss.png";

const kontakt: Kontakt = {
  fuerAnderePerson: false,
  anfragenderName: "",
  vorname: "Erika",
  nachname: "Test",
  geburtsdatum: "01.02.1960",
  telefon: "02262 12345",
  email: "erika@test.local",
  nachricht: "",
};

const rezept: RezeptAnfrage = {
  anliegen: "rezept",
  versicherung: "gkv-nicht-eingelesen",
  medikamente: [{ name: "Tamsulosin 0,4 mg", packungsgroesse: "N3", anzahl: 2 }],
  kontakt,
};

const ueberweisung: UeberweisungAnfrage = {
  anliegen: "ueberweisung",
  ueberweisungZiel: "Radiologie, MRT",
  beschwerden: "Kontrolle nach PSA-Anstieg",
  kontakt,
};

test("Rezept-Mail: Betreff, Medikament, Versicherung, Fotos, Zeitpunkt im Text", () => {
  const m = baueMailAnPraxis(rezept, "30.11.2026, 10:15:00 Uhr", [0], LOGO);
  assert.equal(m.betreff, "Online-Rezeption: Rezept – Test, Erika");
  assert.match(m.text, /Medikament 1: Tamsulosin 0,4 mg · Packung: N3 · Anzahl: 2/);
  assert.match(m.text, /noch NICHT eingelesen/);
  assert.match(m.text, /Fotos: 1 im Anhang/);
  assert.match(m.text, /Eingegangen: 30\.11\.2026, 10:15:00 Uhr/);
});

test("Überweisungs-Mail: Betreff und Freitexte, keine Fotozeile", () => {
  const m = baueMailAnPraxis(ueberweisung, "jetzt", [], LOGO);
  assert.equal(m.betreff, "Online-Rezeption: Überweisung – Test, Erika");
  assert.match(m.text, /Überweisung: Radiologie, MRT/);
  assert.match(m.text, /Grund\/Beschwerden: Kontrolle nach PSA-Anstieg/);
  assert.doesNotMatch(m.text, /Fotos:/);
});

test("anfragende Person steht direkt nach dem Patienten", () => {
  const m = baueMailAnPraxis(
    { ...rezept, kontakt: { ...kontakt, fuerAnderePerson: true, anfragenderName: "Max Test" } },
    "jetzt",
    [],
    LOGO
  );
  const zeilen = m.text.split("\n");
  const i = zeilen.findIndex((z) => z.startsWith("Patient/in:"));
  assert.equal(zeilen[i + 1], "Angefragt von: Max Test");
  assert.match(m.html, /Anfrage durch Angehörige/);
  assert.match(m.html, /Max Test/);
});

test("HTML-Mail maskiert Eingaben", () => {
  const m = baueMailAnPraxis(
    { ...rezept, kontakt: { ...kontakt, nachricht: "<script>alert(1)</script>" } },
    "jetzt",
    [],
    LOGO
  );
  assert.doesNotMatch(m.html, /<script>/);
  assert.match(m.html, /&lt;script&gt;/);
  assert.equal(escapeHtml(`"'&<>`), "&quot;&#39;&amp;&lt;&gt;");
});

test("Praxis-Mail im CI: Logo, Schriftzug, Überschrift je Anliegen", () => {
  const r = baueMailAnPraxis(rezept, "jetzt", [], LOGO);
  assert.ok(r.html.includes(`src="${LOGO}"`));
  assert.match(r.html, /UROLOGIE/);
  assert.match(r.html, /#12332F/i);
  assert.match(r.html, />Rezept-Anfrage</);
  assert.match(baueMailAnPraxis(ueberweisung, "jetzt", [], LOGO).html, />Überweisungs-Anfrage</);
});

test("„Nächster Schritt“ passt zur Versicherung bzw. zur Überweisung – in HTML und Text", () => {
  const mit = (versicherung: RezeptAnfrage["versicherung"]) =>
    baueMailAnPraxis({ ...rezept, versicherung }, "jetzt", [], LOGO);
  assert.match(mit("gkv-eingelesen").html, /E-Rezept auf die Gesundheitskarte ausstellen/);
  assert.match(mit("gkv-nicht-eingelesen").html, /noch nicht eingelesen/);
  assert.match(mit("privat").html, /Privatrezept ausstellen/);
  const u = baueMailAnPraxis(ueberweisung, "jetzt", [], LOGO);
  assert.match(u.html, /Überweisung ausstellen und zur Abholung bereitlegen/);
  assert.match(u.text, /^Nächster Schritt: Überweisung ausstellen/m);
});

test("Foto-Hinweis steht nur beim Medikament mit Foto", () => {
  const zwei: RezeptAnfrage = {
    ...rezept,
    medikamente: [
      { name: "Tamsulosin 0,4 mg", packungsgroesse: "", anzahl: 1 },
      { name: "Solifenacin 5 mg", packungsgroesse: "", anzahl: 1 },
    ],
  };
  const m = baueMailAnPraxis(zwei, "jetzt", [1], LOGO);
  assert.match(m.html, /Foto im Anhang \(Medikament-2\.jpg\)/);
  assert.doesNotMatch(m.html, /Medikament-1\.jpg/);
});

test("Telefon ist als tel-Link mit reinen Ziffern hinterlegt", () => {
  const m = baueMailAnPraxis({ ...rezept, kontakt: { ...kontakt, telefon: "(02262) 12-345" } }, "jetzt", [], LOGO);
  assert.match(m.html, /href="tel:0226212345"/);
});

test("Bestätigung: Telefon und Logo ja, medizinischer Inhalt nein – in Text und HTML", () => {
  const b = baueBestaetigung({ name: "Urologie Oberberg", telefon: "02262 / 93081" }, LOGO);
  assert.equal(b.betreff, "Ihre Anfrage bei der Urologie Oberberg");
  assert.match(b.text, /Ihre Anfrage ist bei uns eingegangen/);
  assert.match(b.text, /02262 \/ 93081/);
  assert.match(b.html, /02262 \/ 93081/);
  assert.match(b.html, /href="tel:\+49226293081"/);
  assert.ok(b.html.includes(`src="${LOGO}"`));
  for (const teil of [b.text, b.html]) assert.doesNotMatch(teil, /Medikament|Überweisung|Beschwerden/);
});
