import { test } from "node:test";
import assert from "node:assert/strict";
import { adresseEinzeilig, istUmgezogen, mapsUrl, praxisAdresse, umzug } from "../src/lib/site.ts";

test("Adresse wechselt genau um Mitternacht deutscher Zeit am 1. April 2027", () => {
  const davor = new Date("2027-03-31T23:59:59+02:00");
  const danach = new Date("2027-04-01T00:00:00+02:00");
  assert.equal(istUmgezogen(davor), false);
  assert.equal(istUmgezogen(danach), true);
  assert.equal(adresseEinzeilig(praxisAdresse(davor)), "Hauptstraße 15, 51674 Wiehl");
  assert.equal(
    adresseEinzeilig(praxisAdresse(danach)),
    "MediCenter am Wiehlpark, Homburger Straße 9, 51674 Wiehl"
  );
});

test("Stichtag und sichtbarer Text meinen denselben Tag", () => {
  const text = new Intl.DateTimeFormat("de-DE", { dateStyle: "long", timeZone: "Europe/Berlin" }).format(
    new Date(umzug.stichtag)
  );
  assert.equal(text, umzug.stichtagText);
});

test("Maps-Link enthält die neue Adresse", () => {
  assert.equal(
    new URL(mapsUrl(umzug.neu)).searchParams.get("query"),
    "MediCenter am Wiehlpark, Homburger Straße 9, 51674 Wiehl"
  );
});
