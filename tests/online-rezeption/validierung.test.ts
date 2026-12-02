import { test } from "node:test";
import assert from "node:assert/strict";
import {
  GRENZEN,
  MELDUNG,
  pruefeFotos,
  pruefeGeburtsdatum,
  pruefeKontakt,
  validiereAnfrage,
} from "../../src/lib/online-rezeption/validierung.ts";
import type { Kontakt } from "../../src/lib/online-rezeption/validierung.ts";

const HEUTE = new Date(2026, 10, 30); // 30.11.2026

const kontakt = (teil: Partial<Kontakt> = {}): Kontakt => ({
  fuerAnderePerson: false,
  anfragenderName: "",
  vorname: "Erika",
  nachname: "Test",
  geburtsdatum: "01.02.1960",
  telefon: "02262 12345",
  email: "erika@test.local",
  nachricht: "",
  ...teil,
});

const rezept = (teil: Record<string, unknown> = {}) => ({
  anliegen: "rezept",
  versicherung: "gkv-eingelesen",
  medikamente: [{ name: "Tamsulosin 0,4 mg", packungsgroesse: "N3", anzahl: 1 }],
  kontakt: kontakt(),
  einwilligung: true,
  ...teil,
});

test("gültige Rezeptanfrage wird angenommen, getrimmt und das Datum normiert", () => {
  const e = validiereAnfrage(
    rezept({ kontakt: kontakt({ vorname: "  Erika  ", geburtsdatum: "1.2.1960" }) }),
    HEUTE
  );
  assert.equal(e.ok, true);
  if (!e.ok) return;
  assert.equal(e.anfrage.kontakt.vorname, "Erika");
  assert.equal(e.anfrage.kontakt.geburtsdatum, "01.02.1960");
});

test("ohne Einwilligung wird abgelehnt", () => {
  const e = validiereAnfrage(rezept({ einwilligung: false }), HEUTE);
  assert.equal(e.ok, false);
  if (e.ok) return;
  assert.equal(e.fehler.einwilligung, MELDUNG.einwilligung);
});

test("höchstens drei Medikamente", () => {
  const med = { name: "A 1 mg", packungsgroesse: "", anzahl: 1 };
  const e = validiereAnfrage(rezept({ medikamente: [med, med, med, med] }), HEUTE);
  assert.equal(e.ok, false);
  if (e.ok) return;
  assert.equal(e.fehler.medikamente, MELDUNG.zuVieleMedikamente);
});

test("leerer Medikamentname und ungültige Anzahl werden gemeldet", () => {
  const e = validiereAnfrage(
    rezept({ medikamente: [{ name: " ", packungsgroesse: "", anzahl: 4 }] }),
    HEUTE
  );
  assert.equal(e.ok, false);
  if (e.ok) return;
  assert.equal(e.fehler["medikamente.0.name"], MELDUNG.medikamentName);
  assert.equal(e.fehler["medikamente.0.anzahl"], MELDUNG.anzahl);
});

test("unbekannte Versicherung wird abgelehnt", () => {
  const e = validiereAnfrage(rezept({ versicherung: "gesetzlich" }), HEUTE);
  assert.equal(e.ok, false);
  if (e.ok) return;
  assert.equal(e.fehler.versicherung, MELDUNG.versicherung);
});

test("Geburtsdatum: Format, Kalender und Zukunft", () => {
  assert.equal(pruefeGeburtsdatum("01.02.1960", HEUTE), null);
  assert.equal(pruefeGeburtsdatum("1.2.1960", HEUTE), null);
  assert.equal(pruefeGeburtsdatum("30.11.2026", HEUTE), null);
  assert.equal(pruefeGeburtsdatum("31.02.1980", HEUTE), MELDUNG.geburtsdatumFormat);
  assert.equal(pruefeGeburtsdatum("1960-02-01", HEUTE), MELDUNG.geburtsdatumFormat);
  assert.equal(pruefeGeburtsdatum("01.01.1850", HEUTE), MELDUNG.geburtsdatumFormat);
  assert.equal(pruefeGeburtsdatum("01.12.2026", HEUTE), MELDUNG.geburtsdatumZukunft);
});

test("Anfrage für andere Person braucht den Namen der anfragenden Person", () => {
  assert.equal(
    pruefeKontakt(kontakt({ fuerAnderePerson: true }), HEUTE)["kontakt.anfragenderName"],
    MELDUNG.anfragenderName
  );
  assert.deepEqual(
    pruefeKontakt(kontakt({ fuerAnderePerson: true, anfragenderName: "Max Test" }), HEUTE),
    {}
  );
});

test("anfragender Name wird verworfen, wenn nicht für andere Person angefragt", () => {
  const e = validiereAnfrage(rezept({ kontakt: kontakt({ anfragenderName: "Max" }) }), HEUTE);
  assert.equal(e.ok, true);
  if (!e.ok) return;
  assert.equal(e.anfrage.kontakt.anfragenderName, "");
});

test("Zeilenumbruch im Namen wird abgelehnt (Schutz des Mail-Betreffs)", () => {
  const f = pruefeKontakt(kontakt({ nachname: "Test\nBcc: x@y.z" }), HEUTE);
  assert.equal(f["kontakt.nachname"], MELDUNG.nachname);
});

test("Telefon und E-Mail werden geprüft", () => {
  const f = pruefeKontakt(kontakt({ telefon: "abc", email: "keine-mail" }), HEUTE);
  assert.equal(f["kontakt.telefon"], MELDUNG.telefon);
  assert.equal(f["kontakt.email"], MELDUNG.email);
});

test("Überweisung: gültig, leeres Ziel und zu lange Beschwerden", () => {
  const basis = { anliegen: "ueberweisung", kontakt: kontakt(), einwilligung: true };
  assert.equal(
    validiereAnfrage({ ...basis, ueberweisungZiel: "Radiologie, MRT", beschwerden: "Kontrolle" }, HEUTE).ok,
    true
  );
  const e = validiereAnfrage(
    { ...basis, ueberweisungZiel: "", beschwerden: "x".repeat(GRENZEN.beschwerden + 1) },
    HEUTE
  );
  assert.equal(e.ok, false);
  if (e.ok) return;
  assert.equal(e.fehler.ueberweisungZiel, MELDUNG.ueberweisungZiel);
  assert.equal(e.fehler.beschwerden, MELDUNG.zuLang(GRENZEN.beschwerden));
});

test("Zeilenumbrüche in Freitexten sind erlaubt", () => {
  const e = validiereAnfrage(
    {
      anliegen: "ueberweisung",
      kontakt: kontakt({ nachricht: "Bitte\nzurückrufen" }),
      einwilligung: true,
      ueberweisungZiel: "Radiologie\nMRT",
      beschwerden: "Zeile 1\nZeile 2",
    },
    HEUTE
  );
  assert.equal(e.ok, true);
});

test("unbekanntes Anliegen und kaputte Eingaben werden abgelehnt", () => {
  const a = validiereAnfrage({ ...rezept(), anliegen: "termin" }, HEUTE);
  assert.equal(a.ok, false);
  if (a.ok) return;
  assert.equal(a.fehler.anliegen, MELDUNG.anliegen);
  assert.equal(validiereAnfrage(null, HEUTE).ok, false);
  assert.equal(validiereAnfrage({ anliegen: "rezept" }, HEUTE).ok, false);
});

test("Fotos: JPG passend zu den Medikamenten wird angenommen", () => {
  assert.equal(
    pruefeFotos(
      [
        { feld: "foto-0", typ: "image/jpeg", groesse: 400_000 },
        { feld: "foto-1", typ: "image/jpeg", groesse: 300_000 },
      ],
      2
    ),
    null
  );
});

test("Fotos: falscher Typ, zu groß, ohne Medikament, doppelt, leer, Gesamtgröße", () => {
  const jpg = (feld: string, groesse: number) => ({ feld, typ: "image/jpeg", groesse });
  assert.notEqual(pruefeFotos([{ feld: "foto-0", typ: "image/png", groesse: 1000 }], 1), null);
  assert.notEqual(pruefeFotos([jpg("foto-0", GRENZEN.fotoBytes + 1)], 1), null);
  assert.notEqual(pruefeFotos([jpg("foto-1", 1000)], 1), null);
  assert.notEqual(pruefeFotos([jpg("foto-0", 1000), jpg("foto-0", 1000)], 1), null);
  assert.notEqual(pruefeFotos([jpg("foto-0", 0)], 1), null);
  const knapp = GRENZEN.fotoBytes - 1;
  assert.notEqual(pruefeFotos([jpg("foto-0", knapp), jpg("foto-1", knapp), jpg("foto-2", knapp)], 3), null);
});

test("Geburtsdatum ohne Punkte (iPhone-Zahlentastatur) und mit anderen Trennzeichen", () => {
  assert.equal(pruefeGeburtsdatum("01021960", HEUTE), null);
  assert.equal(pruefeGeburtsdatum("01/02/1960", HEUTE), null);
  assert.equal(pruefeGeburtsdatum("1-2-1960", HEUTE), null);
  assert.equal(pruefeGeburtsdatum("01,02,1960", HEUTE), null);
  assert.equal(pruefeGeburtsdatum("01 02 1960", HEUTE), null);
  assert.equal(pruefeGeburtsdatum("0102196", HEUTE), MELDUNG.geburtsdatumFormat);
  const e = validiereAnfrage(rezept({ kontakt: kontakt({ geburtsdatum: "01021960" }) }), HEUTE);
  assert.equal(e.ok, true);
  if (!e.ok) return;
  assert.equal(e.anfrage.kontakt.geburtsdatum, "01.02.1960");
});

test("Telefonnummer mit Klammer am Anfang wird angenommen", () => {
  assert.deepEqual(pruefeKontakt(kontakt({ telefon: "(02262) 12345" }), HEUTE), {});
});
