import { test } from "node:test";
import assert from "node:assert/strict";
import { anfahrtText, minutenKurz, orteText } from "../src/lib/anfahrt.ts";
import { site } from "../src/lib/site.ts";

test("orteText verbindet Orte mit Komma und „und“", () => {
  assert.equal(orteText(["Olpe"]), "Olpe");
  assert.equal(orteText(["Köln", "Bergisch Gladbach"]), "Köln und Bergisch Gladbach");
  assert.equal(orteText(["A", "B", "C"]), "A, B und C");
});

test("Anfahrtstext der Praxis nennt alle Orte, Zeiten und die A4", () => {
  assert.equal(
    anfahrtText(site.anfahrt),
    "Sie erreichen uns bequem über die A4: aus Köln und Bergisch Gladbach in etwa 45 Minuten und aus Olpe in etwa 30 Minuten, je nach Verkehr."
  );
});

test("Skizze und Hero greifen auf dieselben Zeiten zu", () => {
  const [westen, osten] = site.anfahrt.routen;
  assert.deepEqual(westen.von, ["Köln", "Bergisch Gladbach"]);
  assert.deepEqual(osten.von, ["Olpe"]);
  assert.equal(minutenKurz(westen.minuten), "ca. 45 Min.");
  assert.equal(minutenKurz(osten.minuten), "ca. 30 Min.");
});
