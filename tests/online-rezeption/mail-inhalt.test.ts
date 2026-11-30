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

test("Rezept-Mail: Betreff, Medikament, Versicherung, Fotos, Zeitpunkt", () => {
  const m = baueMailAnPraxis(rezept, "30.11.2026, 10:15:00 Uhr", 1);
  assert.equal(m.betreff, "Online-Rezeption: Rezept – Test, Erika");
  assert.match(m.text, /Medikament 1: Tamsulosin 0,4 mg · Packung: N3 · Anzahl: 2/);
  assert.match(m.text, /noch NICHT eingelesen/);
  assert.match(m.text, /Fotos: 1 im Anhang/);
  assert.match(m.text, /Eingegangen: 30\.11\.2026, 10:15:00 Uhr/);
});

test("Überweisungs-Mail: Betreff und Freitexte, keine Fotozeile", () => {
  const u: UeberweisungAnfrage = {
    anliegen: "ueberweisung",
    ueberweisungZiel: "Radiologie, MRT",
    beschwerden: "Kontrolle nach PSA-Anstieg",
    kontakt,
  };
  const m = baueMailAnPraxis(u, "jetzt", 0);
  assert.equal(m.betreff, "Online-Rezeption: Überweisung – Test, Erika");
  assert.match(m.text, /Überweisung: Radiologie, MRT/);
  assert.match(m.text, /Grund\/Beschwerden: Kontrolle nach PSA-Anstieg/);
  assert.doesNotMatch(m.text, /Fotos:/);
});

test("anfragende Person steht direkt nach dem Patienten", () => {
  const m = baueMailAnPraxis(
    { ...rezept, kontakt: { ...kontakt, fuerAnderePerson: true, anfragenderName: "Max Test" } },
    "jetzt",
    0
  );
  const zeilen = m.text.split("\n");
  const i = zeilen.findIndex((z) => z.startsWith("Patient/in:"));
  assert.equal(zeilen[i + 1], "Angefragt von: Max Test");
});

test("HTML-Mail maskiert Eingaben", () => {
  const m = baueMailAnPraxis(
    { ...rezept, kontakt: { ...kontakt, nachricht: "<script>alert(1)</script>" } },
    "jetzt",
    0
  );
  assert.doesNotMatch(m.html, /<script>/);
  assert.match(m.html, /&lt;script&gt;/);
  assert.equal(escapeHtml(`"'&<>`), "&quot;&#39;&amp;&lt;&gt;");
});

test("Bestätigung: Telefon ja, medizinischer Inhalt nein", () => {
  const b = baueBestaetigung({ name: "Urologie Oberberg", telefon: "02262 / 93081" });
  assert.equal(b.betreff, "Ihre Anfrage bei der Urologie Oberberg");
  assert.match(b.text, /Ihre Anfrage ist bei uns eingegangen/);
  assert.match(b.text, /02262 \/ 93081/);
  assert.doesNotMatch(b.text, /Medikament|Überweisung|Beschwerden/);
});
