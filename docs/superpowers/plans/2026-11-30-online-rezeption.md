# Online-Rezeption Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bestandspatienten fordern auf `/online-rezeption` Folgerezepte und Überweisungen an. Jede Anfrage geht als E-Mail an info@urologie-oberberg.de, der Patient bekommt eine neutrale Bestätigung.

**Architecture:**
- Reine Prüf- und Mailtext-Bausteine liegen unter `src/lib/online-rezeption/`. Sie sind mit `node --test` getestet, ohne neue Pakete.
- Eine Route `POST /api/online-rezeption` nimmt `multipart/form-data` entgegen, prüft serverseitig mit denselben Regeln und verschickt über die bestehende SMTP-Anbindung (Alfahosting). Gespeichert wird nichts.
- Die Seite `/online-rezeption` führt in Schritten wie der Bewerbungs-Funnel. Fotos verkleinert der Browser per Canvas.

**Tech Stack:** Next.js 16.4.3 (App Router), React 19, TypeScript, Tailwind 4, nodemailer 9, Node 24 (`node --test` mit Type-Stripping), playwright-core (vorhanden) für E2E und Barrierefreiheit.

**Spec:** `docs/superpowers/specs/2026-11-30-online-rezeption-design.md`

## Global Constraints

- **Pakete:** Keine neuen npm-Pakete. Tests laufen mit `node --test`, E2E mit `playwright-core`, Testbilder mit `sharp`. Beides ist schon in `node_modules` vorhanden.
- **Texte:** alle Texte deutsch, Patienten in der Sie-Form. Wortlaute aus der Spezifikation werden wörtlich übernommen.
- **Gesundheitsdaten:**
  - Nie in Logs: kein Name, kein Inhalt, keine Adresse. Nur `[online-rezeption] <anliegen> versendet` bzw. `… fehlgeschlagen: <code>`.
  - Nie in `localStorage` oder `sessionStorage`.
- **Grenzen** (aus der Spezifikation):
  - Medikamente: 1–3; Name 120 Zeichen; Packungsgröße 40; Anzahl 1–3
  - Überweisung 500; Beschwerden 1.000; Nachricht 500
  - Foto: nur JPG, ≤ 1,5 MB, 1 pro Medikament, ≤ 4 MB gesamt
  - Mindestdauer 5 s
- **Region:** Die Vercel-Funktionen laufen in `fra1`.
- **Mails:** kein Reply-To auf den Patienten. Die Bestätigung enthält keinen medizinischen Inhalt.
- **Pausenschalter:** `onlineRezeption.aktiv` in `src/lib/site.ts`.
- **Reine Module unter `src/lib/online-rezeption/`** dürfen andere Module nur per `import type` einbinden, damit `node --test` sie direkt laden kann. Tests importieren mit `.ts`-Endung.
- **Commits:**
  - Nachrichten auf Deutsch, ohne `Co-Authored-By`.
  - Autor immer per `git -c user.name="Ds9001-1983" -c user.email="213779051+Ds9001-1983@users.noreply.github.com" commit …`
- **Pushen:** Der Branch `claude/redesign-urologie-oberberg-deIzS` geht bei jedem Push live. Erst pushen, wenn `npm run verify` grün ist (ab Task 1 vorhanden).

## Review Focus

1. **Sehr große Handyfotos (4.000 × 3.000 px, 5 MB)** müssen als JPG ≤ 1,5 MB ankommen, das Formular bleibt bedienbar. Test: Task 5, E2E „Foto verkleinert“. HEIC lässt sich nur manuell auf einem iPhone prüfen (Task 8).
2. **Doppeltippen auf „Anfrage absenden“** darf nur eine Mail an die Praxis erzeugen. Test: Task 5, E2E „Doppelklick“.
3. **„Zurück“ im Funnel** behält alle Eingaben inklusive Foto. Test: Task 5, E2E „Zurück behält Daten“.
4. **Bei einem SMTP-Ausfall** sieht der Patient die Telefonnummer, seine Daten bleiben, ein zweiter Versuch klappt, und im Server-Log steht kein Name. Test: Task 4 (API 502 und Log-Grep) und Task 5 (E2E „SMTP-Ausfall“).
5. **Pausenschalter über ein altes Lesezeichen:** Die Seite zeigt den Hinweis statt des Formulars, die API antwortet mit 503. Test: Task 8, manueller Prüfschritt mit `aktiv: false`.

---

## Dateistruktur

| Datei | Aufgabe |
|---|---|
| `src/lib/online-rezeption/validierung.ts` (neu) | Typen, Grenzen, Fehlermeldungen, Prüffunktionen für Browser und Server |
| `src/lib/online-rezeption/mail-inhalt.ts` (neu) | Betreff, Text und HTML der Praxis-Mail, Text der Bestätigung |
| `src/lib/mail.ts` (neu) | gemeinsamer SMTP-Transport, `istSmtpKonfiguriert`, `ersterWert` |
| `src/app/api/bewerbung/route.ts` (ändern) | nutzt `src/lib/mail.ts`, Verhalten unverändert |
| `src/app/api/online-rezeption/route.ts` (neu) | POST-Route: Pause, Spam-Schutz, Prüfung, Versand |
| `src/lib/site.ts` (ändern) | `onlineRezeption`-Schalter, Nav-Eintrag |
| `vercel.json` (neu) | `regions: ["fra1"]` |
| `scripts/smtp-falle.mjs` (neu) | Mini-SMTP-Server für lokale Tests, legt `.eml` ab |
| `scripts/online-rezeption-api-test.mjs` (neu) | API-Test gegen den laufenden Server |
| `scripts/online-rezeption-e2e.mjs` (neu) | Browser-Test des kompletten Funnels |
| `src/components/online-rezeption/texte.ts` (neu) | Auswahloptionen und Hinweistexte für Patienten |
| `src/components/online-rezeption/foto.ts` (neu) | Foto im Browser verkleinern |
| `src/components/online-rezeption/Feld.tsx` (neu) | Label, Eingabe, Hinweis und Fehler mit ARIA-Verknüpfung |
| `src/components/online-rezeption/AuswahlSchritt.tsx` (neu) | Frage mit großen Auswahlknöpfen |
| `src/components/online-rezeption/MedikamenteSchritt.tsx` (neu) | 1–3 Medikamente mit Foto |
| `src/components/online-rezeption/KontaktSchritt.tsx` (neu) | Kontaktdaten, Einwilligung, Fallenfeld |
| `src/components/online-rezeption/PruefenSchritt.tsx` (neu) | Zusammenfassung mit „Ändern“ |
| `src/components/online-rezeption/RezeptionFunnel.tsx` (neu) | Schrittsteuerung, Absenden, Danke-, Fehler- und Stopp-Ansicht |
| `src/app/online-rezeption/page.tsx` (neu) | Seite mit Kopf, Fuß und Funnel bzw. Pausenhinweis |
| `src/components/OnlineRezeptionTeaser.tsx` (neu) | Abschnitt auf der Startseite unter dem Hero |
| `src/app/page.tsx`, `src/app/sitemap.ts` (ändern) | Abschnitt einbinden, Sitemap |
| `src/app/datenschutz/page.tsx` (ändern) | Hosting und Online-Rezeption neu, Kontaktformular raus |
| `scripts/a11y-audit.mjs` (ändern) | neue Seite und Fokus-Prüfungen |
| `tests/online-rezeption/*.test.ts` (neu) | Unit-Tests |
| `package.json`, `tsconfig.json`, `.gitignore` (ändern) | `test`/`verify`, `.ts`-Importe in Tests, `.smtp-falle/` |

---

### Task 1: Test-Grundlage und Prüfregeln

**Files:**
- Modify: `package.json` (scripts), `tsconfig.json` (compilerOptions), `.gitignore`
- Create: `src/lib/online-rezeption/validierung.ts`
- Test: `tests/online-rezeption/validierung.test.ts`

**Interfaces:**
- Produces:
  - Typen: `Anliegen`, `Versicherung`, `Medikament`, `Kontakt`, `RezeptAnfrage`, `UeberweisungAnfrage`, `RezeptionAnfrage`, `Fehler`, `Pruefergebnis`, `FotoInfo`
  - Konstanten: `VERSICHERUNGEN`, `GRENZEN`, `MELDUNG`, `TELEFON_REGEX`, `EMAIL_REGEX`
  - Funktionen: `pruefeGeburtsdatum(wert, heute?) → string|null`, `normiereGeburtsdatum(wert) → string`, `pruefeMedikamente(meds) → Fehler`, `pruefeUeberweisung(ziel, beschwerden) → Fehler`, `pruefeKontakt(kontakt, heute?) → Fehler`, `validiereAnfrage(eingabe, heute?) → Pruefergebnis`, `pruefeFotos(fotos, medikamentAnzahl) → string|null`
  - Fehlerschlüssel: `"kontakt.<feld>"`, `"medikamente.<i>.<feld>"`, `"medikamente"`, `"ueberweisungZiel"`, `"beschwerden"`, `"einwilligung"`, `"versicherung"`, `"anliegen"`, `"allgemein"`

- [ ] **Step 1: Skripte und Einstellungen anlegen**

In `package.json` unter `"scripts"` nach `"a11y"` ergänzen:

```json
    "a11y": "node scripts/a11y-audit.mjs",
    "test": "node --test \"tests/**/*.test.ts\"",
    "verify": "tsc --noEmit && npm run lint && npm test && npm run build"
```

In `tsconfig.json` in `compilerOptions` nach `"noEmit": true,` einfügen:

```json
    "allowImportingTsExtensions": true,
```

An `.gitignore` anhängen:

```
# lokale Test-Mails (scripts/smtp-falle.mjs)
.smtp-falle/
```

- [ ] **Step 2: Fehlschlagenden Test schreiben**

`tests/online-rezeption/validierung.test.ts`:

```ts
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
```

- [ ] **Step 3: Test laufen lassen, er muss fehlschlagen**

Run: `npm test`
Expected: FAIL mit `ERR_MODULE_NOT_FOUND` für `validierung.ts`

- [ ] **Step 4: Prüfregeln implementieren**

`src/lib/online-rezeption/validierung.ts`:

```ts
// Prüfregeln der Online-Rezeption – eine Quelle für Browser (Fehlermeldungen) und Server.
// Bewusst ohne Imports, damit `node --test` die Datei direkt laden kann.

export type Anliegen = "rezept" | "ueberweisung";
export type Versicherung = "gkv-eingelesen" | "gkv-nicht-eingelesen" | "privat";

export const VERSICHERUNGEN: readonly Versicherung[] = [
  "gkv-eingelesen",
  "gkv-nicht-eingelesen",
  "privat",
];

export interface Medikament {
  name: string;
  packungsgroesse: string;
  anzahl: number;
}

export interface Kontakt {
  fuerAnderePerson: boolean;
  anfragenderName: string;
  vorname: string;
  nachname: string;
  geburtsdatum: string;
  telefon: string;
  email: string;
  nachricht: string;
}

export interface RezeptAnfrage {
  anliegen: "rezept";
  versicherung: Versicherung;
  medikamente: Medikament[];
  kontakt: Kontakt;
}

export interface UeberweisungAnfrage {
  anliegen: "ueberweisung";
  ueberweisungZiel: string;
  beschwerden: string;
  kontakt: Kontakt;
}

export type RezeptionAnfrage = RezeptAnfrage | UeberweisungAnfrage;

/** Feldschlüssel → Fehlermeldung, z. B. "kontakt.telefon" oder "medikamente.0.name". */
export type Fehler = Record<string, string>;

export type Pruefergebnis =
  | { ok: true; anfrage: RezeptionAnfrage }
  | { ok: false; fehler: Fehler };

export interface FotoInfo {
  /** "foto-0" … "foto-2" – der Index ist das zugehörige Medikament. */
  feld: string;
  typ: string;
  /** Bytes */
  groesse: number;
}

export const GRENZEN = {
  medikamenteMax: 3,
  medikamentName: 120,
  packungsgroesse: 40,
  anzahlMax: 3,
  ueberweisungZiel: 500,
  beschwerden: 1000,
  name: 60,
  anfragenderName: 100,
  email: 200,
  nachricht: 500,
  fotoBytes: 1.5 * 1024 * 1024,
  fotosGesamtBytes: 4 * 1024 * 1024,
  mindestDauerMs: 5000,
} as const;

export const TELEFON_REGEX = /^[+0-9][0-9 ()\/\-.]{5,19}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MELDUNG = {
  medikamentFehlt: "Bitte geben Sie mindestens ein Medikament an.",
  zuVieleMedikamente: `Pro Anfrage sind höchstens ${GRENZEN.medikamenteMax} Medikamente möglich.`,
  medikamentName: "Bitte geben Sie den Namen des Medikaments mit Wirkstärke an.",
  anzahl: "Bitte wählen Sie 1 bis 3 Packungen.",
  ueberweisungZiel: "Bitte beschreiben Sie, welche Überweisung Sie brauchen.",
  beschwerden: "Bitte nennen Sie kurz den Grund oder Ihre Beschwerden.",
  anfragenderName: "Bitte geben Sie Ihren Namen an.",
  vorname: "Bitte geben Sie den Vornamen an.",
  nachname: "Bitte geben Sie den Nachnamen an.",
  geburtsdatumFormat: "Bitte geben Sie das Geburtsdatum im Format TT.MM.JJJJ an.",
  geburtsdatumZukunft: "Das Geburtsdatum darf nicht in der Zukunft liegen.",
  telefon: "Bitte geben Sie eine gültige Telefonnummer an.",
  email: "Bitte geben Sie eine gültige E-Mail-Adresse an.",
  einwilligung: "Bitte stimmen Sie der Übermittlung zu, damit wir Ihre Anfrage bearbeiten können.",
  versicherung: "Bitte wählen Sie aus, wie Sie versichert sind.",
  anliegen: "Unbekanntes Anliegen.",
  ungueltig: "Die Anfrage ist unvollständig.",
  zuLang: (max: number) => `Bitte kürzen Sie auf höchstens ${max} Zeichen.`,
} as const;

// Steuerzeichen sind in einzeiligen Feldern verboten (schützt u. a. den Mail-Betreff vor
// eingeschleusten Kopfzeilen). In Freitexten sind Zeilenumbruch und Tab erlaubt.
function hatSteuerzeichen(wert: string, freitext: boolean): boolean {
  for (const zeichen of wert) {
    const code = zeichen.charCodeAt(0);
    if (freitext && (code === 9 || code === 10 || code === 13)) continue;
    if (code < 32 || code === 127) return true;
  }
  return false;
}

function pruefeText(
  wert: string,
  max: number,
  pflichtMeldung: string | null,
  freitext = false
): string | null {
  if (pflichtMeldung && wert.length === 0) return pflichtMeldung;
  if (wert.length > max) return MELDUNG.zuLang(max);
  if (hatSteuerzeichen(wert, freitext)) return pflichtMeldung ?? MELDUNG.ungueltig;
  return null;
}

/** Prüft TT.MM.JJJJ (einstellige Tage/Monate erlaubt). Liefert die Fehlermeldung oder null. */
export function pruefeGeburtsdatum(wert: string, heute: Date = new Date()): string | null {
  const treffer = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(wert);
  if (!treffer) return MELDUNG.geburtsdatumFormat;
  const tag = Number(treffer[1]);
  const monat = Number(treffer[2]);
  const jahr = Number(treffer[3]);
  const datum = new Date(Date.UTC(jahr, monat - 1, tag));
  const gueltig =
    jahr >= 1900 &&
    datum.getUTCFullYear() === jahr &&
    datum.getUTCMonth() === monat - 1 &&
    datum.getUTCDate() === tag;
  if (!gueltig) return MELDUNG.geburtsdatumFormat;
  const heuteUtc = Date.UTC(heute.getFullYear(), heute.getMonth(), heute.getDate());
  if (datum.getTime() > heuteUtc) return MELDUNG.geburtsdatumZukunft;
  return null;
}

/** Normiert auf TT.MM.JJJJ mit führenden Nullen. Nur nach erfolgreicher Prüfung aufrufen. */
export function normiereGeburtsdatum(wert: string): string {
  const [tag, monat, jahr] = wert.split(".");
  return `${tag.padStart(2, "0")}.${monat.padStart(2, "0")}.${jahr}`;
}

export function pruefeMedikamente(medikamente: Medikament[]): Fehler {
  const fehler: Fehler = {};
  if (medikamente.length === 0) fehler.medikamente = MELDUNG.medikamentFehlt;
  if (medikamente.length > GRENZEN.medikamenteMax) fehler.medikamente = MELDUNG.zuVieleMedikamente;
  medikamente.forEach((m, i) => {
    const name = pruefeText(m.name.trim(), GRENZEN.medikamentName, MELDUNG.medikamentName);
    if (name) fehler[`medikamente.${i}.name`] = name;
    const packung = pruefeText(m.packungsgroesse.trim(), GRENZEN.packungsgroesse, null);
    if (packung) fehler[`medikamente.${i}.packungsgroesse`] = packung;
    if (!Number.isInteger(m.anzahl) || m.anzahl < 1 || m.anzahl > GRENZEN.anzahlMax) {
      fehler[`medikamente.${i}.anzahl`] = MELDUNG.anzahl;
    }
  });
  return fehler;
}

export function pruefeUeberweisung(ueberweisungZiel: string, beschwerden: string): Fehler {
  const fehler: Fehler = {};
  const ziel = pruefeText(
    ueberweisungZiel.trim(),
    GRENZEN.ueberweisungZiel,
    MELDUNG.ueberweisungZiel,
    true
  );
  if (ziel) fehler.ueberweisungZiel = ziel;
  const grund = pruefeText(beschwerden.trim(), GRENZEN.beschwerden, MELDUNG.beschwerden, true);
  if (grund) fehler.beschwerden = grund;
  return fehler;
}

export function pruefeKontakt(kontakt: Kontakt, heute: Date = new Date()): Fehler {
  const fehler: Fehler = {};
  const setze = (feld: keyof Kontakt, meldung: string | null) => {
    if (meldung) fehler[`kontakt.${feld}`] = meldung;
  };
  if (kontakt.fuerAnderePerson) {
    setze(
      "anfragenderName",
      pruefeText(kontakt.anfragenderName.trim(), GRENZEN.anfragenderName, MELDUNG.anfragenderName)
    );
  }
  setze("vorname", pruefeText(kontakt.vorname.trim(), GRENZEN.name, MELDUNG.vorname));
  setze("nachname", pruefeText(kontakt.nachname.trim(), GRENZEN.name, MELDUNG.nachname));
  setze("geburtsdatum", pruefeGeburtsdatum(kontakt.geburtsdatum.trim(), heute));
  setze("telefon", TELEFON_REGEX.test(kontakt.telefon.trim()) ? null : MELDUNG.telefon);
  const email = kontakt.email.trim();
  setze(
    "email",
    email.length <= GRENZEN.email && EMAIL_REGEX.test(email) && !hatSteuerzeichen(email, false)
      ? null
      : MELDUNG.email
  );
  setze("nachricht", pruefeText(kontakt.nachricht.trim(), GRENZEN.nachricht, null, true));
  return fehler;
}

function istObjekt(wert: unknown): wert is Record<string, unknown> {
  return typeof wert === "object" && wert !== null && !Array.isArray(wert);
}

const text = (wert: unknown): string => (typeof wert === "string" ? wert.trim() : "");

function leseKontakt(wert: unknown): Kontakt | null {
  if (!istObjekt(wert)) return null;
  const fuerAnderePerson = wert.fuerAnderePerson === true;
  return {
    fuerAnderePerson,
    anfragenderName: fuerAnderePerson ? text(wert.anfragenderName) : "",
    vorname: text(wert.vorname),
    nachname: text(wert.nachname),
    geburtsdatum: text(wert.geburtsdatum),
    telefon: text(wert.telefon),
    email: text(wert.email),
    nachricht: text(wert.nachricht),
  };
}

function leseMedikamente(wert: unknown): Medikament[] {
  if (!Array.isArray(wert)) return [];
  return wert.map((m) =>
    istObjekt(m)
      ? {
          name: text(m.name),
          packungsgroesse: text(m.packungsgroesse),
          anzahl: typeof m.anzahl === "number" ? m.anzahl : Number.NaN,
        }
      : { name: "", packungsgroesse: "", anzahl: Number.NaN }
  );
}

/** Serverseitige Gesamtprüfung. Liefert die bereinigte Anfrage (getrimmt, Datum normiert). */
export function validiereAnfrage(eingabe: unknown, heute: Date = new Date()): Pruefergebnis {
  if (!istObjekt(eingabe)) return { ok: false, fehler: { allgemein: MELDUNG.ungueltig } };
  const kontakt = leseKontakt(eingabe.kontakt);
  if (!kontakt) return { ok: false, fehler: { allgemein: MELDUNG.ungueltig } };

  const fehler: Fehler = pruefeKontakt(kontakt, heute);
  if (eingabe.einwilligung !== true) fehler.einwilligung = MELDUNG.einwilligung;
  const bereinigterKontakt: Kontakt = fehler["kontakt.geburtsdatum"]
    ? kontakt
    : { ...kontakt, geburtsdatum: normiereGeburtsdatum(kontakt.geburtsdatum) };

  if (eingabe.anliegen === "rezept") {
    const versicherung = VERSICHERUNGEN.find((v) => v === eingabe.versicherung);
    if (!versicherung) fehler.versicherung = MELDUNG.versicherung;
    const medikamente = leseMedikamente(eingabe.medikamente);
    Object.assign(fehler, pruefeMedikamente(medikamente));
    if (!versicherung || Object.keys(fehler).length > 0) return { ok: false, fehler };
    return {
      ok: true,
      anfrage: { anliegen: "rezept", versicherung, medikamente, kontakt: bereinigterKontakt },
    };
  }

  if (eingabe.anliegen === "ueberweisung") {
    const ueberweisungZiel = text(eingabe.ueberweisungZiel);
    const beschwerden = text(eingabe.beschwerden);
    Object.assign(fehler, pruefeUeberweisung(ueberweisungZiel, beschwerden));
    if (Object.keys(fehler).length > 0) return { ok: false, fehler };
    return {
      ok: true,
      anfrage: { anliegen: "ueberweisung", ueberweisungZiel, beschwerden, kontakt: bereinigterKontakt },
    };
  }

  fehler.anliegen = MELDUNG.anliegen;
  return { ok: false, fehler };
}

/** Prüft die hochgeladenen Fotos. Liefert eine Fehlermeldung oder null. */
export function pruefeFotos(fotos: FotoInfo[], medikamentAnzahl: number): string | null {
  const gesehen = new Set<string>();
  let gesamt = 0;
  for (const foto of fotos) {
    const treffer = /^foto-(\d)$/.exec(foto.feld);
    if (!treffer || Number(treffer[1]) >= medikamentAnzahl || gesehen.has(foto.feld)) {
      return "Die Fotos passen nicht zu den Medikamenten.";
    }
    gesehen.add(foto.feld);
    if (foto.typ !== "image/jpeg") return "Fotos bitte als JPG senden.";
    if (foto.groesse === 0) return "Ein Foto ist leer.";
    if (foto.groesse > GRENZEN.fotoBytes) return "Ein Foto ist zu groß.";
    gesamt += foto.groesse;
  }
  if (gesamt > GRENZEN.fotosGesamtBytes) return "Die Fotos sind zusammen zu groß.";
  return null;
}
```

- [ ] **Step 5: Tests laufen lassen, sie müssen bestehen**

Run: `npm test`
Expected: PASS, 15 Tests, 0 fehlgeschlagen

- [ ] **Step 6: Typen und Lint prüfen**

Run: `npx tsc --noEmit && npm run lint`
Expected: kein Typfehler. Lint mit 0 Fehlern; die bekannten Warnungen im Prüfskript `scripts/a11y-audit.mjs` dürfen bleiben.

- [ ] **Step 7: Commit**

```bash
git add package.json tsconfig.json .gitignore src/lib/online-rezeption/validierung.ts tests/online-rezeption/validierung.test.ts
git -c user.name="Ds9001-1983" -c user.email="213779051+Ds9001-1983@users.noreply.github.com" commit -m "Online-Rezeption: Prüfregeln mit Tests (node --test)"
```

---

### Task 2: Mailtexte

**Files:**
- Create: `src/lib/online-rezeption/mail-inhalt.ts`
- Test: `tests/online-rezeption/mail-inhalt.test.ts`

**Interfaces:**
- Consumes: Typen `RezeptionAnfrage`, `Versicherung` aus Task 1 (nur `import type`)
- Produces:
  - `VERSICHERUNG_FUER_PRAXIS: Record<Versicherung, string>`
  - `escapeHtml(wert: string): string`
  - `anfrageZeilen(anfrage, fotoAnzahl): [string, string][]`
  - `baueMailAnPraxis(anfrage: RezeptionAnfrage, empfangenAm: string, fotoAnzahl: number): { betreff; text; html }`
  - `baueBestaetigung(praxis: { name: string; telefon: string }): { betreff; text }`

- [ ] **Step 1: Fehlschlagenden Test schreiben**

`tests/online-rezeption/mail-inhalt.test.ts`:

```ts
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
```

- [ ] **Step 2: Test laufen lassen, er muss fehlschlagen**

Run: `npm test`
Expected: FAIL mit `ERR_MODULE_NOT_FOUND` für `mail-inhalt.ts` (die Tests aus Task 1 bestehen weiter)

- [ ] **Step 3: Mailtexte implementieren**

`src/lib/online-rezeption/mail-inhalt.ts`:

```ts
// Inhalt der Mails der Online-Rezeption. Rein und ohne Laufzeit-Imports (nur `import type`),
// damit `node --test` die Datei direkt laden kann.
import type { RezeptionAnfrage, Versicherung } from "./validierung";

export const VERSICHERUNG_FUER_PRAXIS: Record<Versicherung, string> = {
  "gkv-eingelesen": "Gesetzlich – Karte in diesem Quartal eingelesen → E-Rezept auf die Karte",
  "gkv-nicht-eingelesen":
    "Gesetzlich – Karte in diesem Quartal noch NICHT eingelesen → kommt mit Karte in die Praxis",
  privat: "Privat versichert → Privatrezept zur Abholung in der Praxis",
};

export function escapeHtml(wert: string): string {
  return wert
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export type Zeile = [label: string, wert: string];

export function anfrageZeilen(anfrage: RezeptionAnfrage, fotoAnzahl: number): Zeile[] {
  const k = anfrage.kontakt;
  const zeilen: Zeile[] = [
    ["Anliegen", anfrage.anliegen === "rezept" ? "Rezept (Folgerezept)" : "Überweisung"],
    ["Patient/in", `${k.vorname} ${k.nachname}`],
  ];
  if (k.fuerAnderePerson) zeilen.push(["Angefragt von", k.anfragenderName]);
  zeilen.push(["Geburtsdatum", k.geburtsdatum], ["Telefon", k.telefon], ["E-Mail", k.email]);

  if (anfrage.anliegen === "rezept") {
    zeilen.push(["Versicherung", VERSICHERUNG_FUER_PRAXIS[anfrage.versicherung]]);
    anfrage.medikamente.forEach((m, i) => {
      const teile = [m.name, m.packungsgroesse && `Packung: ${m.packungsgroesse}`, `Anzahl: ${m.anzahl}`];
      zeilen.push([`Medikament ${i + 1}`, teile.filter(Boolean).join(" · ")]);
    });
    if (fotoAnzahl > 0) zeilen.push(["Fotos", `${fotoAnzahl} im Anhang`]);
  } else {
    zeilen.push(["Überweisung", anfrage.ueberweisungZiel], ["Grund/Beschwerden", anfrage.beschwerden]);
  }

  if (k.nachricht) zeilen.push(["Nachricht", k.nachricht]);
  zeilen.push(["Einwilligung", "erteilt (Übermittlung per E-Mail inkl. Gesundheitsdaten)"]);
  return zeilen;
}

export function baueMailAnPraxis(
  anfrage: RezeptionAnfrage,
  empfangenAm: string,
  fotoAnzahl: number
): { betreff: string; text: string; html: string } {
  const art = anfrage.anliegen === "rezept" ? "Rezept" : "Überweisung";
  const { vorname, nachname } = anfrage.kontakt;
  const betreff = `Online-Rezeption: ${art} – ${nachname}, ${vorname}`;
  const zeilen = anfrageZeilen(anfrage, fotoAnzahl);
  const hinweis =
    "Bitte nicht per E-Mail an die Patientin bzw. den Patienten antworten – Rückfragen telefonisch.";

  const text = [
    "Neue Anfrage über die Online-Rezeption (urologie-oberberg.de/online-rezeption)",
    "",
    ...zeilen.map(([label, wert]) => `${label}: ${wert}`),
    "",
    `Eingegangen: ${empfangenAm}`,
    hinweis,
  ].join("\n");

  const zeilenHtml = zeilen
    .map(
      ([label, wert]) =>
        `<tr><td style="padding:6px 16px 6px 0;color:#5c6f6b;white-space:nowrap;vertical-align:top">${escapeHtml(label)}</td>` +
        `<td style="padding:6px 0;color:#12332f;white-space:pre-wrap">${escapeHtml(wert)}</td></tr>`
    )
    .join("");
  const html = `<div style="font-family:system-ui,-apple-system,'Segoe UI',sans-serif;max-width:600px">
<h2 style="color:#12332f;margin:0 0 4px">${escapeHtml(art)}-Anfrage</h2>
<p style="color:#5c6f6b;margin:0 0 16px">über die Online-Rezeption auf urologie-oberberg.de</p>
<table style="border-collapse:collapse;font-size:15px">${zeilenHtml}</table>
<p style="color:#5c6f6b;font-size:13px;margin-top:20px">Eingegangen: ${escapeHtml(empfangenAm)}<br>${escapeHtml(hinweis)}</p>
</div>`;

  return { betreff, text, html };
}

/** Neutrale Eingangsbestätigung an den Patienten – bewusst ohne medizinischen Inhalt. */
export function baueBestaetigung(praxis: { name: string; telefon: string }): {
  betreff: string;
  text: string;
} {
  return {
    betreff: `Ihre Anfrage bei der ${praxis.name}`,
    text: [
      "Guten Tag,",
      "",
      "vielen Dank, Ihre Anfrage ist bei uns eingegangen. Bei Rückfragen melden wir uns telefonisch.",
      "",
      `Bitte antworten Sie nicht auf diese E-Mail. Bei Fragen erreichen Sie uns unter ${praxis.telefon}.`,
      "",
      "Freundliche Grüße",
      `Ihre ${praxis.name}`,
      "",
      "Diese E-Mail wurde automatisch versendet.",
    ].join("\n"),
  };
}
```

- [ ] **Step 4: Tests laufen lassen, sie müssen bestehen**

Run: `npm test`
Expected: PASS, 20 Tests, 0 fehlgeschlagen

- [ ] **Step 5: Commit**

```bash
git add src/lib/online-rezeption/mail-inhalt.ts tests/online-rezeption/mail-inhalt.test.ts
git -c user.name="Ds9001-1983" -c user.email="213779051+Ds9001-1983@users.noreply.github.com" commit -m "Online-Rezeption: Mailtexte für Praxis und Bestätigung"
```

---

### Task 3: Gemeinsamer SMTP-Baustein

**Files:**
- Create: `src/lib/mail.ts`
- Modify: `src/app/api/bewerbung/route.ts` (Import von nodemailer, Funktion `sendViaSmtp` Zeilen 87–106, Bedingung `if (process.env.SMTP_HOST)` Zeile 191)

**Interfaces:**
- Produces:
  - `istSmtpKonfiguriert(): boolean`
  - `erstelleSmtpTransport(): nodemailer.Transporter`
  - `ersterWert(...werte: (string | undefined)[]): string`

- [ ] **Step 1: Baustein anlegen**

`src/lib/mail.ts`:

```ts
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
```

- [ ] **Step 2: Bewerbungsroute umstellen**

In `src/app/api/bewerbung/route.ts`:

Ersetze `import nodemailer from "nodemailer";` durch:

```ts
import { erstelleSmtpTransport, istSmtpKonfiguriert } from "@/lib/mail";
```

Ersetze in `sendViaSmtp` den Block von `const port = Number(process.env.SMTP_PORT ?? 587);` bis einschließlich `});` (das Ende von `nodemailer.createTransport({ … })`) durch:

```ts
  const transporter = erstelleSmtpTransport();
```

Ersetze in `POST` die Zeile `if (process.env.SMTP_HOST) {` durch:

```ts
  if (istSmtpKonfiguriert()) {
```

Sonst nichts ändern. Absender, Empfänger, Texte und Logs der Bewerbung bleiben genau wie bisher.

- [ ] **Step 3: Prüfen**

Run: `npx tsc --noEmit && npm run lint && npm test && npm run build`
Expected:
- `tsc` und `lint` ohne Fehler
- 20 Tests bestanden
- Build listet `ƒ /api/bewerbung`

Run: `grep -n "nodemailer" src/app/api/bewerbung/route.ts`
Expected: keine Ausgabe

- [ ] **Step 4: Commit**

```bash
git add src/lib/mail.ts src/app/api/bewerbung/route.ts
git -c user.name="Ds9001-1983" -c user.email="213779051+Ds9001-1983@users.noreply.github.com" commit -m "Gemeinsamer SMTP-Baustein für Bewerbung und Online-Rezeption"
```

---

### Task 4: API-Route, Pausenschalter, Region und Test-Mailserver

**Files:**
- Create: `scripts/smtp-falle.mjs`, `scripts/online-rezeption-api-test.mjs`, `src/app/api/online-rezeption/route.ts`, `vercel.json`
- Modify: `src/lib/site.ts` (am Dateiende ergänzen)

**Interfaces:**
- Consumes:
  - aus Task 1: `validiereAnfrage`, `pruefeFotos`, `GRENZEN`
  - aus Task 2: `baueMailAnPraxis`, `baueBestaetigung`
  - aus Task 3: `erstelleSmtpTransport`, `istSmtpKonfiguriert`, `ersterWert`
- Produces:
  - `POST /api/online-rezeption`
    - Body: `multipart/form-data` mit `daten` (JSON-String: Anfrage-Felder plus `einwilligung`, `website`, `dauerMs`), optional `foto-0` … `foto-2` (JPEG)
    - Antworten: `200 {ok:true}`; `400 {ok:false,error:"ungueltig"|"validierung"|"fotos", fehler?}`; `502 {ok:false,error:"zustellung"}`; `503 {ok:false,error:"pausiert"}`
  - `export const onlineRezeption: { aktiv: boolean; pausenhinweis: string }` in `src/lib/site.ts`
  - `starteSmtpFalle(port: number, ordner: string): Promise<{ close(): Promise<void> }>` in `scripts/smtp-falle.mjs`. Jede Mail landet als `.eml`, erste Zeile `X-Rcpt: <empfaenger>`.

- [ ] **Step 1: Test-Mailserver schreiben**

`scripts/smtp-falle.mjs`:

```js
/**
 * Mini-SMTP-Server für lokale Tests: nimmt jede Mail an und legt sie als .eml ab.
 * Kein TLS, keine Anmeldung – nur für 127.0.0.1.
 *   CLI:    node scripts/smtp-falle.mjs [port=2525] [ordner=.smtp-falle]
 *   Modul:  const falle = await starteSmtpFalle(2526, ".smtp-falle/x"); … await falle.close();
 * Erste Zeile jeder Datei: "X-Rcpt: <empfaenger>" (Komma-getrennt).
 */
import net from "node:net";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export function starteSmtpFalle(port, ordner) {
  mkdirSync(ordner, { recursive: true });
  let zaehler = 0;
  const verbindungen = new Set();
  const server = net.createServer((sock) => {
    verbindungen.add(sock);
    sock.on("close", () => verbindungen.delete(sock));
    sock.setEncoding("latin1");
    let puffer = "";
    let imData = false;
    let daten = "";
    let empfaenger = [];
    const sende = (zeile) => sock.write(`${zeile}\r\n`);
    sende("220 smtp-falle bereit");
    sock.on("data", (stueck) => {
      puffer += stueck;
      let ende;
      while ((ende = puffer.indexOf("\r\n")) >= 0) {
        const zeile = puffer.slice(0, ende);
        puffer = puffer.slice(ende + 2);
        if (imData) {
          if (zeile === ".") {
            imData = false;
            zaehler += 1;
            writeFileSync(
              join(ordner, `${Date.now()}-${zaehler}.eml`),
              `X-Rcpt: ${empfaenger.join(",")}\r\n${daten}`,
              "latin1"
            );
            daten = "";
            empfaenger = [];
            sende("250 OK");
          } else {
            daten += `${zeile.startsWith("..") ? zeile.slice(1) : zeile}\r\n`;
          }
          continue;
        }
        const befehl = zeile.slice(0, 4).toUpperCase();
        if (befehl === "EHLO") {
          sende("250-smtp-falle");
          sende("250 8BITMIME");
        } else if (befehl === "HELO") sende("250 smtp-falle");
        else if (befehl === "MAIL" || befehl === "RSET" || befehl === "NOOP") sende("250 OK");
        else if (befehl === "RCPT") {
          empfaenger.push(zeile.slice(8).trim());
          sende("250 OK");
        } else if (befehl === "DATA") {
          imData = true;
          sende("354 Ende mit <CRLF>.<CRLF>");
        } else if (befehl === "QUIT") {
          sende("221 Tschuess");
          sock.end();
        } else sende("502 nicht unterstuetzt");
      }
    });
  });
  return new Promise((resolve) => {
    server.listen(port, "127.0.0.1", () =>
      resolve({
        close: () =>
          new Promise((fertig) => {
            for (const s of verbindungen) s.destroy();
            server.close(() => fertig());
          }),
      })
    );
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.argv[2] ?? 2525);
  const ordner = process.argv[3] ?? ".smtp-falle";
  await starteSmtpFalle(port, ordner);
  console.log(`smtp-falle auf 127.0.0.1:${port} → ${ordner}`);
}
```

- [ ] **Step 2: Fehlschlagenden API-Test schreiben**

`scripts/online-rezeption-api-test.mjs`:

```js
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

// 7) SMTP-Ausfall → 502
await falle.close();
{
  const r = await senden(REZEPT);
  r.status === 502 && r.body?.error === "zustellung" ? ok("SMTP-Ausfall: 502") : fail(`SMTP-Ausfall: ${r.status}`);
}

console.log(fehler === 0 ? "\nAPI-TEST BESTANDEN" : `\nAPI-TEST FEHLGESCHLAGEN: ${fehler}`);
process.exit(fehler === 0 ? 0 : 1);
```

- [ ] **Step 3: Test laufen lassen, er muss fehlschlagen**

Run (Terminal 1):
```bash
mkdir -p .smtp-falle && npm run build && SMTP_HOST=127.0.0.1 SMTP_PORT=2526 SMTP_SECURE=false SMTP_USER= REZEPTION_TO=praxis@test.local npx next start -p 3100 > .smtp-falle/server.log 2>&1 &
```
Run (Terminal 2): `node scripts/online-rezeption-api-test.mjs http://localhost:3100 2526`
Expected: FAIL. „Rezept: 404 …“, die Route gibt es noch nicht. Danach den Server stoppen: `pkill -f "next start -p 3100"`

- [ ] **Step 4: Pausenschalter und Region**

An `src/lib/site.ts` anhängen:

```ts
// Online-Rezeption (Rezept/Überweisung anfordern). Für den Praxisurlaub: aktiv auf false setzen,
// pausenhinweis füllen (z. B. "Die Online-Rezeption ist bis zum 08.01.2027 pausiert.") und deployen.
export const onlineRezeption: { aktiv: boolean; pausenhinweis: string } = {
  aktiv: true,
  pausenhinweis: "",
};
```

`vercel.json` anlegen:

```json
{
  "regions": ["fra1"]
}
```

- [ ] **Step 5: Route implementieren**

`src/app/api/online-rezeption/route.ts`:

```ts
import { NextResponse } from "next/server";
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
  const mail = baueMailAnPraxis(anfrage, empfangenAm, fotos.length);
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

  // Bestätigung an den Patienten: neutral, ohne medizinischen Inhalt. Ein Fehler hier ändert nichts
  // daran, dass die Anfrage bei der Praxis angekommen ist.
  const bestaetigung = baueBestaetigung({ name: site.name, telefon: site.phoneDisplay });
  try {
    await transport.sendMail({
      from: { name: site.name, address: absender },
      to: anfrage.kontakt.email,
      subject: bestaetigung.betreff,
      text: bestaetigung.text,
    });
  } catch (err) {
    console.error(`${LOG} bestaetigung fehlgeschlagen: ${fehlerCode(err)}`);
  }

  return antwort(200, { ok: true });
}
```

- [ ] **Step 6: Test laufen lassen, er muss bestehen**

Run (Terminal 1, `.next` neu bauen):
```bash
npm run build && SMTP_HOST=127.0.0.1 SMTP_PORT=2526 SMTP_SECURE=false SMTP_USER= REZEPTION_TO=praxis@test.local npx next start -p 3100 > .smtp-falle/server.log 2>&1 &
```
Run (Terminal 2): `node scripts/online-rezeption-api-test.mjs http://localhost:3100 2526`
Expected: `API-TEST BESTANDEN`, alle Zeilen mit ✓

- [ ] **Step 7: Prüfen, dass das Server-Log nichts Persönliches enthält**

Run: `grep -c -E "Erika|Tamsulosin|erika@test|02262 12345" .smtp-falle/server.log`
Expected: `0`

Run: `grep "\[online-rezeption\]" .smtp-falle/server.log`
Expected: nur Zeilen wie `rezept versendet`, `ueberweisung versendet`, `abgelehnt (Prüfung)`, `verworfen (Spam-Schutz)`, `abgelehnt (Fotos)`, `rezept fehlgeschlagen: ECONNREFUSED`

Danach: `pkill -f "next start -p 3100"`

- [ ] **Step 8: Commit**

```bash
git add scripts/smtp-falle.mjs scripts/online-rezeption-api-test.mjs src/app/api/online-rezeption/route.ts src/lib/site.ts vercel.json
git -c user.name="Ds9001-1983" -c user.email="213779051+Ds9001-1983@users.noreply.github.com" commit -m "Online-Rezeption: API-Route mit Mailversand, Pausenschalter, Region Frankfurt"
```

---

### Task 5: Funnel-Seite `/online-rezeption`

**Files:**
- Create: `scripts/online-rezeption-e2e.mjs`
- Create: `src/components/online-rezeption/texte.ts`, `foto.ts`, `Feld.tsx`, `AuswahlSchritt.tsx`, `MedikamenteSchritt.tsx`, `KontaktSchritt.tsx`, `PruefenSchritt.tsx`, `RezeptionFunnel.tsx`
- Create: `src/app/online-rezeption/page.tsx`
- Modify: `src/app/sitemap.ts`

**Interfaces:**
- Consumes:
  - aus Task 1: `GRENZEN`, `MELDUNG`, `pruefeKontakt`, `pruefeMedikamente`, `pruefeUeberweisung` sowie die Typen
  - aus Task 4: die Route und `onlineRezeption`
- Produces:
  - Seite `/online-rezeption`, Einstieg mit `?anliegen=rezept|ueberweisung`
  - **Feld-IDs = Fehlerschlüssel mit `-` statt `.`**: `kontakt-vorname`, `kontakt-nachname`, `kontakt-geburtsdatum`, `kontakt-telefon`, `kontakt-email`, `kontakt-nachricht`, `kontakt-anfragenderName`, `medikamente-<i>-name`, `medikamente-<i>-packungsgroesse`, `medikamente-<i>-anzahl`, `ueberweisungZiel`, `beschwerden`, `einwilligung`. Die E2E- und die Barrierefreiheits-Prüfung greifen über diese IDs zu.

- [ ] **Step 1: Fehlschlagenden E2E-Test schreiben**

`scripts/online-rezeption-e2e.mjs`:

```js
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

async function rezeptBisKontakt() {
  await page.goto(`${BASE}/online-rezeption?anliegen=rezept`, { waitUntil: "networkidle" });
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
await page.goto(`${BASE}/online-rezeption?anliegen=rezept`, { waitUntil: "networkidle" });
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
(await page.locator("#kontakt-vorname").inputValue()) === "Erika" ? ok("Kontaktdaten bleiben") : fail("Kontaktdaten verloren");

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
await page.goto(`${BASE}/online-rezeption`, { waitUntil: "networkidle" });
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
```

- [ ] **Step 2: E2E laufen lassen, er muss fehlschlagen**

Run (Terminal 1): `npm run build && SMTP_HOST=127.0.0.1 SMTP_PORT=2527 SMTP_SECURE=false SMTP_USER= REZEPTION_TO=praxis@test.local npx next start -p 3100 > .smtp-falle/server.log 2>&1 &`
Run (Terminal 2): `node scripts/online-rezeption-e2e.mjs http://localhost:3100 2527`
Expected: FAIL. Die Seite gibt 404, der erste `click` läuft in einen Timeout.
Danach: `pkill -f "next start -p 3100"`

- [ ] **Step 3: Texte für Patienten**

`src/components/online-rezeption/texte.ts`:

```ts
import type { Anliegen, Versicherung } from "@/lib/online-rezeption/validierung";

export interface Option<W extends string> {
  wert: W;
  label: string;
  hinweis?: string;
}

export const ANLIEGEN_OPTIONEN: Option<Anliegen>[] = [
  {
    wert: "rezept",
    label: "Rezept anfordern",
    hinweis: "Folgerezept für ein Medikament, das wir Ihnen bereits verordnet haben",
  },
  {
    wert: "ueberweisung",
    label: "Überweisung anfordern",
    hinweis: "zu einer Fachpraxis oder Klinik, z. B. zur Radiologie",
  },
];

export const BESTAND_OPTIONEN: Option<"ja" | "nein">[] = [
  { wert: "ja", label: "Ja, ich war schon bei Ihnen in Behandlung" },
  { wert: "nein", label: "Nein, ich bin zum ersten Mal hier" },
];

export const FOLGEREZEPT_OPTIONEN: Option<"ja" | "nein">[] = [
  { wert: "ja", label: "Ja, das Medikament wurde mir hier verordnet" },
  { wert: "nein", label: "Nein, es ist ein neues Medikament" },
];

export const VERSICHERUNG_OPTIONEN: Option<Versicherung>[] = [
  {
    wert: "gkv-eingelesen",
    label: "Gesetzlich versichert",
    hinweis: "Meine Karte wurde in diesem Quartal bei Ihnen eingelesen.",
  },
  {
    wert: "gkv-nicht-eingelesen",
    label: "Gesetzlich versichert",
    hinweis: "Meine Karte wurde in diesem Quartal noch nicht eingelesen.",
  },
  { wert: "privat", label: "Privat versichert", hinweis: "Ich bekomme ein Privatrezept." },
];

export const DANKE_REZEPT: Record<Versicherung, string> = {
  "gkv-eingelesen":
    "Ihr E-Rezept liegt ab dem nächsten Werktag auf Ihrer Gesundheitskarte. Sie können es in jeder Apotheke einlösen.",
  "gkv-nicht-eingelesen":
    "Bitte kommen Sie ab dem nächsten Werktag mit Ihrer Gesundheitskarte in die Praxis.",
  privat: "Ihr Privatrezept liegt ab dem nächsten Werktag in der Praxis zur Abholung bereit.",
};

export const DANKE_UEBERWEISUNG =
  "Sie können die Überweisung ab dem nächsten Werktag in der Praxis abholen. Bitte bringen Sie Ihre Versichertenkarte mit.";

export const TEXTE = {
  notfall:
    "Bei akuten Beschwerden rufen Sie uns bitte an. Außerhalb der Sprechzeiten: 116117, im Notfall: 112.",
  bearbeitung:
    "Wir bearbeiten Anfragen während der Sprechzeiten. Anfragen vom Wochenende bearbeiten wir am Montag.",
  keinErsatz:
    "Über die Ausstellung eines Rezepts entscheidet die Ärztin oder der Arzt. Die Online-Anfrage ersetzt keinen Arztbesuch.",
  stoppKeinBestand: {
    titel: "Dieser Service gilt nur für Bestandspatienten",
    text: "Die Online-Rezeption gilt nur für Patientinnen und Patienten, die bereits bei uns in Behandlung waren. Für einen ersten Termin rufen Sie uns bitte an oder buchen Sie online.",
  },
  stoppNeuesMedikament: {
    titel: "Für ein neues Medikament brauchen wir einen Termin",
    text: "Ein neues Medikament verordnen wir nach einem Gespräch in der Praxis. Bitte vereinbaren Sie einen Termin.",
  },
  fotoFehler: "Bitte ein Foto im Format JPG oder PNG wählen.",
  sendeFehler: {
    titel: "Das hat leider nicht geklappt",
    text: "Ihre Anfrage konnte gerade nicht übertragen werden. Ihre Angaben bleiben erhalten. Versuchen Sie es bitte noch einmal oder rufen Sie uns an.",
  },
  pausiert: "Die Online-Rezeption ist derzeit pausiert.",
} as const;
```

- [ ] **Step 4: Foto verkleinern**

`src/components/online-rezeption/foto.ts`:

```ts
import { GRENZEN } from "@/lib/online-rezeption/validierung";

const MAX_KANTE = 1600;

/**
 * Verkleinert ein Foto im Browser auf höchstens 1.600 px (lange Seite) als JPG.
 * Das Original verlässt das Gerät nicht. Beim Neuzeichnen fallen EXIF-Daten (z. B. GPS) weg.
 * Wirft, wenn der Browser das Bild nicht lesen kann (z. B. HEIC am Desktop).
 */
export async function verkleinereFoto(datei: File): Promise<Blob> {
  if (!datei.type.startsWith("image/") && datei.type !== "") throw new Error("kein Bild");
  const bild = await ladeBild(datei);
  const breite0 = "naturalWidth" in bild ? bild.naturalWidth : bild.width;
  const hoehe0 = "naturalHeight" in bild ? bild.naturalHeight : bild.height;
  if (!breite0 || !hoehe0) throw new Error("leeres Bild");
  const faktor = Math.min(1, MAX_KANTE / Math.max(breite0, hoehe0));
  const breite = Math.round(breite0 * faktor);
  const hoehe = Math.round(hoehe0 * faktor);

  const canvas = document.createElement("canvas");
  canvas.width = breite;
  canvas.height = hoehe;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("kein Canvas");
  ctx.fillStyle = "#ffffff"; // transparente PNGs auf Weiß
  ctx.fillRect(0, 0, breite, hoehe);
  ctx.drawImage(bild, 0, 0, breite, hoehe);
  if ("close" in bild) bild.close();

  for (const qualitaet of [0.8, 0.65, 0.5]) {
    const blob = await new Promise<Blob | null>((fertig) => canvas.toBlob(fertig, "image/jpeg", qualitaet));
    if (blob && blob.size <= GRENZEN.fotoBytes) return blob;
  }
  throw new Error("zu groß");
}

async function ladeBild(datei: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(datei, { imageOrientation: "from-image" });
    } catch {
      // weiter mit <img>
    }
  }
  const url = URL.createObjectURL(datei);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}
```

- [ ] **Step 5: Feld und Auswahlschritt**

`src/components/online-rezeption/Feld.tsx`:

```tsx
import type { ReactNode } from "react";

export const EINGABE_KLASSE =
  "w-full px-4 py-3 rounded-xl border border-border bg-white focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all text-sm";

export interface FeldAria {
  id: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
  "aria-required"?: true;
}

/** Fehlerschlüssel → Feld-ID, z. B. "kontakt.vorname" → "kontakt-vorname". */
export const feldId = (schluessel: string) => schluessel.replaceAll(".", "-");

export default function Feld({
  id,
  label,
  pflicht = false,
  freiwillig = false,
  fehler,
  hinweis,
  children,
}: {
  id: string;
  label: string;
  pflicht?: boolean;
  freiwillig?: boolean;
  fehler?: string;
  hinweis?: string;
  children: (aria: FeldAria) => ReactNode;
}) {
  const beschrieben = [hinweis ? `${id}-hinweis` : "", fehler ? `${id}-fehler` : ""]
    .filter(Boolean)
    .join(" ");
  return (
    <div>
      <label htmlFor={id} className="block text-slate-dark text-sm font-medium mb-1.5">
        {label}
        {pflicht && " *"}
        {freiwillig && <span className="text-muted font-normal"> (freiwillig)</span>}
      </label>
      {hinweis && (
        <p id={`${id}-hinweis`} className="text-muted text-xs mb-1.5">
          {hinweis}
        </p>
      )}
      {children({
        id,
        ...(fehler ? { "aria-invalid": true as const } : {}),
        ...(beschrieben ? { "aria-describedby": beschrieben } : {}),
        ...(pflicht ? { "aria-required": true as const } : {}),
      })}
      {fehler && (
        <p id={`${id}-fehler`} className="text-red-700 text-xs mt-1.5">
          {fehler}
        </p>
      )}
    </div>
  );
}
```

`src/components/online-rezeption/AuswahlSchritt.tsx`:

```tsx
import type { RefObject } from "react";
import { Check } from "lucide-react";
import type { Option } from "./texte";

export default function AuswahlSchritt<W extends string>({
  id,
  frage,
  beschreibung,
  optionen,
  gewaehlt,
  onWahl,
  ueberschriftRef,
}: {
  id: string;
  frage: string;
  beschreibung?: string;
  optionen: Option<W>[];
  gewaehlt: W | null;
  onWahl: (wert: W) => void;
  ueberschriftRef: RefObject<HTMLHeadingElement | null>;
}) {
  return (
    <>
      <h2
        ref={ueberschriftRef}
        tabIndex={-1}
        id={`frage-${id}`}
        className="font-heading text-xl sm:text-2xl text-slate-dark mb-2 outline-none"
      >
        {frage}
      </h2>
      {beschreibung && <p className="text-muted text-sm mb-6">{beschreibung}</p>}
      <div
        role="group"
        aria-labelledby={`frage-${id}`}
        className={`space-y-3 ${beschreibung ? "" : "mt-6"}`}
      >
        {optionen.map((option) => {
          const aktiv = gewaehlt === option.wert;
          return (
            <button
              key={option.wert}
              type="button"
              aria-pressed={aktiv}
              onClick={() => onWahl(option.wert)}
              className={`w-full min-h-[64px] flex items-center gap-4 rounded-2xl border-2 p-4 sm:p-5 text-left transition-all duration-200 active:scale-[0.99] ${
                aktiv
                  ? "border-primary bg-ice"
                  : "border-border bg-white hover:border-primary/50 hover:bg-ice/60"
              }`}
            >
              <span className="flex-1">
                <span className="block font-semibold text-slate-dark text-sm sm:text-base">
                  {option.label}
                </span>
                {option.hinweis && (
                  <span className="block text-muted text-xs sm:text-sm mt-0.5">{option.hinweis}</span>
                )}
              </span>
              <span
                aria-hidden="true"
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                  aktiv ? "bg-primary text-white" : "border-2 border-border"
                }`}
              >
                {aktiv && <Check className="w-3.5 h-3.5" />}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
```

- [ ] **Step 6: Medikamente, Kontakt, Prüfen**

`src/components/online-rezeption/MedikamenteSchritt.tsx`:

```tsx
"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import { Camera, Plus, Trash2 } from "lucide-react";
import Feld, { EINGABE_KLASSE } from "./Feld";
import { verkleinereFoto } from "./foto";
import { TEXTE } from "./texte";
import { GRENZEN, type Fehler, type Medikament } from "@/lib/online-rezeption/validierung";

export interface MedikamentEntwurf extends Medikament {
  foto: Blob | null;
  vorschau: string | null;
}

export function leeresMedikament(): MedikamentEntwurf {
  return { name: "", packungsgroesse: "", anzahl: 1, foto: null, vorschau: null };
}

export default function MedikamenteSchritt({
  medikamente,
  setMedikamente,
  fehler,
  setFotoFehler,
}: {
  medikamente: MedikamentEntwurf[];
  setMedikamente: Dispatch<SetStateAction<MedikamentEntwurf[]>>;
  fehler: Fehler;
  setFotoFehler: (index: number, meldung: string | null) => void;
}) {
  const [inArbeit, setInArbeit] = useState<number | null>(null);

  const setze = (i: number, teil: Partial<MedikamentEntwurf>) =>
    setMedikamente((alt) => alt.map((m, j) => (j === i ? { ...m, ...teil } : m)));

  async function fotoGewaehlt(i: number, datei: File | undefined) {
    if (!datei) return;
    setInArbeit(i);
    setFotoFehler(i, null);
    try {
      const blob = await verkleinereFoto(datei);
      setze(i, { foto: blob, vorschau: URL.createObjectURL(blob) });
    } catch {
      setFotoFehler(i, TEXTE.fotoFehler);
    } finally {
      setInArbeit(null);
    }
  }

  function fotoEntfernen(i: number) {
    const url = medikamente[i]?.vorschau;
    if (url) URL.revokeObjectURL(url);
    setze(i, { foto: null, vorschau: null });
  }

  function entfernen(i: number) {
    const url = medikamente[i]?.vorschau;
    if (url) URL.revokeObjectURL(url);
    setMedikamente((alt) => alt.filter((_, j) => j !== i));
  }

  return (
    <div className="space-y-5">
      {medikamente.map((m, i) => {
        const fotoFehler = fehler[`medikamente.${i}.foto`];
        return (
          <fieldset key={i} className="rounded-2xl border border-border-light bg-cloud p-4 sm:p-5 space-y-4">
            <legend className="sr-only">Medikament {i + 1}</legend>
            <div className="flex items-center justify-between">
              <p aria-hidden="true" className="font-semibold text-slate-dark text-sm">
                Medikament {i + 1}
              </p>
              {medikamente.length > 1 && (
                <button
                  type="button"
                  onClick={() => entfernen(i)}
                  className="inline-flex items-center gap-1 text-muted hover:text-red-700 text-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Entfernen<span className="sr-only"> (Medikament {i + 1})</span>
                </button>
              )}
            </div>
            <Feld
              id={`medikamente-${i}-name`}
              label="Name und Wirkstärke"
              pflicht
              hinweis="z. B. Tamsulosin 0,4 mg"
              fehler={fehler[`medikamente.${i}.name`]}
            >
              {(aria) => (
                <input
                  {...aria}
                  type="text"
                  maxLength={GRENZEN.medikamentName}
                  value={m.name}
                  onChange={(e) => setze(i, { name: e.target.value })}
                  className={EINGABE_KLASSE}
                />
              )}
            </Feld>
            <div className="grid grid-cols-[1fr_auto] gap-3">
              <Feld
                id={`medikamente-${i}-packungsgroesse`}
                label="Packungsgröße"
                freiwillig
                fehler={fehler[`medikamente.${i}.packungsgroesse`]}
              >
                {(aria) => (
                  <input
                    {...aria}
                    type="text"
                    maxLength={GRENZEN.packungsgroesse}
                    placeholder="z. B. N3 oder 100 Stück"
                    value={m.packungsgroesse}
                    onChange={(e) => setze(i, { packungsgroesse: e.target.value })}
                    className={EINGABE_KLASSE}
                  />
                )}
              </Feld>
              <Feld id={`medikamente-${i}-anzahl`} label="Anzahl" fehler={fehler[`medikamente.${i}.anzahl`]}>
                {(aria) => (
                  <select
                    {...aria}
                    value={m.anzahl}
                    onChange={(e) => setze(i, { anzahl: Number(e.target.value) })}
                    className={EINGABE_KLASSE}
                  >
                    {[1, 2, 3].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                )}
              </Feld>
            </div>
            <div>
              <p className="text-slate-dark text-sm font-medium mb-1.5">
                Foto der Packung oder des alten Rezepts{" "}
                <span className="text-muted font-normal">(freiwillig)</span>
              </p>
              {m.vorschau ? (
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- lokale Blob-Vorschau */}
                  <img
                    src={m.vorschau}
                    alt={`Foto zu Medikament ${i + 1}`}
                    className="w-20 h-20 rounded-xl object-cover border border-border"
                  />
                  <button
                    type="button"
                    onClick={() => fotoEntfernen(i)}
                    className="text-primary-dark text-sm font-semibold underline underline-offset-4"
                  >
                    Foto entfernen<span className="sr-only"> (Medikament {i + 1})</span>
                  </button>
                </div>
              ) : (
                <label className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2.5 text-sm font-semibold text-slate-dark cursor-pointer hover:border-primary/50 focus-within:ring-2 focus-within:ring-primary">
                  <Camera className="w-4 h-4 text-primary" aria-hidden="true" />
                  {inArbeit === i ? "Foto wird vorbereitet …" : "Foto hinzufügen"}
                  <span className="sr-only"> zu Medikament {i + 1}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    aria-describedby={fotoFehler ? `medikamente-${i}-foto-fehler` : undefined}
                    onChange={(e) => {
                      void fotoGewaehlt(i, e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
              {fotoFehler && (
                <p id={`medikamente-${i}-foto-fehler`} className="text-red-700 text-xs mt-1.5">
                  {fotoFehler}
                </p>
              )}
            </div>
          </fieldset>
        );
      })}
      {medikamente.length < GRENZEN.medikamenteMax && (
        <button
          type="button"
          onClick={() => setMedikamente((alt) => [...alt, leeresMedikament()])}
          className="inline-flex items-center gap-2 text-primary-dark font-semibold text-sm"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          weiteres Medikament
        </button>
      )}
      {fehler.medikamente && <p className="text-red-700 text-xs">{fehler.medikamente}</p>}
    </div>
  );
}
```

`src/components/online-rezeption/KontaktSchritt.tsx`:

```tsx
import Link from "next/link";
import Feld, { EINGABE_KLASSE } from "./Feld";
import { TEXTE } from "./texte";
import { GRENZEN, type Fehler, type Kontakt } from "@/lib/online-rezeption/validierung";

export default function KontaktSchritt({
  kontakt,
  setKontakt,
  einwilligung,
  setEinwilligung,
  website,
  setWebsite,
  fehler,
}: {
  kontakt: Kontakt;
  setKontakt: (k: Kontakt) => void;
  einwilligung: boolean;
  setEinwilligung: (wert: boolean) => void;
  website: string;
  setWebsite: (wert: string) => void;
  fehler: Fehler;
}) {
  const setze = (teil: Partial<Kontakt>) => setKontakt({ ...kontakt, ...teil });
  // Bei Anfragen für andere Personen nicht die eigenen Daten des Browsers vorschlagen
  const auto = (wert: string) => (kontakt.fuerAnderePerson ? "off" : wert);

  return (
    <div className="space-y-4">
      <label className="flex items-start gap-3 rounded-xl bg-cloud p-4 cursor-pointer">
        <input
          type="checkbox"
          checked={kontakt.fuerAnderePerson}
          onChange={(e) => setze({ fuerAnderePerson: e.target.checked })}
          className="mt-0.5 w-4 h-4 shrink-0 accent-[#2F7E78]"
        />
        <span className="text-sm text-slate">Ich frage für eine andere Person an (z. B. mein Kind)</span>
      </label>

      {kontakt.fuerAnderePerson && (
        <Feld id="kontakt-anfragenderName" label="Ihr Name" pflicht fehler={fehler["kontakt.anfragenderName"]}>
          {(aria) => (
            <input
              {...aria}
              type="text"
              autoComplete="name"
              maxLength={GRENZEN.anfragenderName}
              value={kontakt.anfragenderName}
              onChange={(e) => setze({ anfragenderName: e.target.value })}
              className={EINGABE_KLASSE}
            />
          )}
        </Feld>
      )}

      <p className="text-slate-dark text-sm font-semibold pt-1">
        {kontakt.fuerAnderePerson ? "Angaben zur Patientin bzw. zum Patienten" : "Ihre Angaben"}
      </p>
      <div className="grid sm:grid-cols-2 gap-4">
        <Feld id="kontakt-vorname" label="Vorname" pflicht fehler={fehler["kontakt.vorname"]}>
          {(aria) => (
            <input
              {...aria}
              type="text"
              autoComplete={auto("given-name")}
              maxLength={GRENZEN.name}
              value={kontakt.vorname}
              onChange={(e) => setze({ vorname: e.target.value })}
              className={EINGABE_KLASSE}
            />
          )}
        </Feld>
        <Feld id="kontakt-nachname" label="Nachname" pflicht fehler={fehler["kontakt.nachname"]}>
          {(aria) => (
            <input
              {...aria}
              type="text"
              autoComplete={auto("family-name")}
              maxLength={GRENZEN.name}
              value={kontakt.nachname}
              onChange={(e) => setze({ nachname: e.target.value })}
              className={EINGABE_KLASSE}
            />
          )}
        </Feld>
      </div>
      <Feld
        id="kontakt-geburtsdatum"
        label="Geburtsdatum"
        pflicht
        hinweis="Format: TT.MM.JJJJ"
        fehler={fehler["kontakt.geburtsdatum"]}
      >
        {(aria) => (
          <input
            {...aria}
            type="text"
            inputMode="numeric"
            autoComplete={auto("bday")}
            maxLength={10}
            placeholder="TT.MM.JJJJ"
            value={kontakt.geburtsdatum}
            onChange={(e) => setze({ geburtsdatum: e.target.value })}
            className={EINGABE_KLASSE}
          />
        )}
      </Feld>
      <Feld id="kontakt-telefon" label="Telefon für Rückfragen" pflicht fehler={fehler["kontakt.telefon"]}>
        {(aria) => (
          <input
            {...aria}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={kontakt.telefon}
            onChange={(e) => setze({ telefon: e.target.value })}
            className={EINGABE_KLASSE}
          />
        )}
      </Feld>
      <Feld
        id="kontakt-email"
        label="E-Mail für die Eingangsbestätigung"
        pflicht
        fehler={fehler["kontakt.email"]}
      >
        {(aria) => (
          <input
            {...aria}
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={GRENZEN.email}
            value={kontakt.email}
            onChange={(e) => setze({ email: e.target.value })}
            className={EINGABE_KLASSE}
          />
        )}
      </Feld>
      <Feld id="kontakt-nachricht" label="Nachricht an die Praxis" freiwillig fehler={fehler["kontakt.nachricht"]}>
        {(aria) => (
          <textarea
            {...aria}
            rows={3}
            maxLength={GRENZEN.nachricht}
            value={kontakt.nachricht}
            onChange={(e) => setze({ nachricht: e.target.value })}
            className={EINGABE_KLASSE}
          />
        )}
      </Feld>

      {/* Fallenfeld für Bots – für Menschen unsichtbar (gleiches Muster wie im Bewerbungs-Funnel) */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        autoComplete="off"
        tabIndex={-1}
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px opacity-0"
      />

      <div>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            id="einwilligung"
            type="checkbox"
            checked={einwilligung}
            onChange={(e) => setEinwilligung(e.target.checked)}
            aria-invalid={fehler.einwilligung ? true : undefined}
            aria-describedby={fehler.einwilligung ? "einwilligung-fehler" : undefined}
            className="mt-1 w-4 h-4 shrink-0 accent-[#2F7E78]"
          />
          <span className="text-sm text-slate leading-relaxed">
            Ich willige ein, dass meine Angaben einschließlich Gesundheitsdaten zur Bearbeitung meiner
            Anfrage per E-Mail an die Praxis übermittelt und dort verarbeitet werden. Die Einwilligung
            kann ich jederzeit widerrufen. Mehr in der{" "}
            <Link
              href="/datenschutz#online-rezeption"
              target="_blank"
              className="underline underline-offset-4 text-primary-dark"
            >
              Datenschutzerklärung<span className="sr-only"> (öffnet in neuem Tab)</span>
            </Link>
            . *
          </span>
        </label>
        {fehler.einwilligung && (
          <p id="einwilligung-fehler" className="text-red-700 text-xs mt-1.5">
            {fehler.einwilligung}
          </p>
        )}
      </div>

      <ul className="text-muted text-xs space-y-1 pt-2">
        <li>{TEXTE.bearbeitung}</li>
        <li>{TEXTE.keinErsatz}</li>
      </ul>
    </div>
  );
}
```

`src/components/online-rezeption/PruefenSchritt.tsx`:

```tsx
import type { ReactNode } from "react";
import { Pencil } from "lucide-react";
import type { Anliegen, Kontakt, Versicherung } from "@/lib/online-rezeption/validierung";
import type { MedikamentEntwurf } from "./MedikamenteSchritt";
import { VERSICHERUNG_OPTIONEN } from "./texte";

export type AenderZiel = "versicherung" | "medikamente" | "ueberweisung-ziel" | "beschwerden" | "kontakt";

export default function PruefenSchritt({
  anliegen,
  versicherung,
  medikamente,
  ueberweisungZiel,
  beschwerden,
  kontakt,
  onAendern,
}: {
  anliegen: Anliegen;
  versicherung: Versicherung | null;
  medikamente: MedikamentEntwurf[];
  ueberweisungZiel: string;
  beschwerden: string;
  kontakt: Kontakt;
  onAendern: (ziel: AenderZiel) => void;
}) {
  const v = VERSICHERUNG_OPTIONEN.find((o) => o.wert === versicherung);
  return (
    <div className="space-y-4">
      {anliegen === "rezept" ? (
        <>
          <Block titel="Versicherung" onAendern={() => onAendern("versicherung")}>
            <p>{v ? `${v.label} – ${v.hinweis}` : "–"}</p>
          </Block>
          <Block titel="Medikamente" onAendern={() => onAendern("medikamente")}>
            <ul className="space-y-1">
              {medikamente.map((m, i) => (
                <li key={i}>
                  {m.name}
                  {m.packungsgroesse && `, ${m.packungsgroesse}`} · {m.anzahl}{" "}
                  {m.anzahl === 1 ? "Packung" : "Packungen"}
                  {m.foto && " · mit Foto"}
                </li>
              ))}
            </ul>
          </Block>
        </>
      ) : (
        <>
          <Block titel="Überweisung" onAendern={() => onAendern("ueberweisung-ziel")}>
            <p className="whitespace-pre-wrap">{ueberweisungZiel}</p>
          </Block>
          <Block titel="Grund bzw. Beschwerden" onAendern={() => onAendern("beschwerden")}>
            <p className="whitespace-pre-wrap">{beschwerden}</p>
          </Block>
        </>
      )}
      <Block titel="Kontakt" onAendern={() => onAendern("kontakt")}>
        {kontakt.fuerAnderePerson && <p>Angefragt von: {kontakt.anfragenderName}</p>}
        <p>
          {kontakt.vorname} {kontakt.nachname}, geb. {kontakt.geburtsdatum}
        </p>
        <p>
          {kontakt.telefon} · {kontakt.email}
        </p>
        {kontakt.nachricht && <p className="whitespace-pre-wrap">Nachricht: {kontakt.nachricht}</p>}
      </Block>
    </div>
  );
}

function Block({ titel, onAendern, children }: { titel: string; onAendern: () => void; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-border-light p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3 mb-2">
        <h3 className="font-semibold text-slate-dark text-sm">{titel}</h3>
        <button
          type="button"
          onClick={onAendern}
          className="inline-flex items-center gap-1 text-primary-dark text-xs font-semibold underline underline-offset-4"
        >
          <Pencil className="w-3 h-3" aria-hidden="true" />
          Ändern<span className="sr-only"> ({titel})</span>
        </button>
      </div>
      <div className="text-slate text-sm space-y-1">{children}</div>
    </section>
  );
}
```

- [ ] **Step 7: Funnel zusammensetzen**

`src/components/online-rezeption/RezeptionFunnel.tsx`:

```tsx
"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CircleCheck,
  LoaderCircle,
  Phone,
  Send,
  TriangleAlert,
} from "lucide-react";
import AuswahlSchritt from "./AuswahlSchritt";
import Feld, { EINGABE_KLASSE, feldId } from "./Feld";
import KontaktSchritt from "./KontaktSchritt";
import MedikamenteSchritt, { leeresMedikament, type MedikamentEntwurf } from "./MedikamenteSchritt";
import PruefenSchritt from "./PruefenSchritt";
import {
  ANLIEGEN_OPTIONEN,
  BESTAND_OPTIONEN,
  DANKE_REZEPT,
  DANKE_UEBERWEISUNG,
  FOLGEREZEPT_OPTIONEN,
  TEXTE,
  VERSICHERUNG_OPTIONEN,
} from "./texte";
import {
  GRENZEN,
  MELDUNG,
  pruefeKontakt,
  pruefeMedikamente,
  pruefeUeberweisung,
  type Anliegen,
  type Fehler,
  type Kontakt,
  type Versicherung,
} from "@/lib/online-rezeption/validierung";
import { site } from "@/lib/site";

type SchrittId =
  | "anliegen"
  | "bestand"
  | "folgerezept"
  | "versicherung"
  | "medikamente"
  | "ueberweisung-ziel"
  | "beschwerden"
  | "kontakt"
  | "pruefen";
type Stopp = "kein-bestand" | "neues-medikament";
type Status = "bearbeiten" | "senden" | "erfolg" | "fehler";

const FOLGE: Record<Anliegen, SchrittId[]> = {
  rezept: ["bestand", "folgerezept", "versicherung", "medikamente", "kontakt", "pruefen"],
  ueberweisung: ["bestand", "ueberweisung-ziel", "beschwerden", "kontakt", "pruefen"],
};

const LEERER_KONTAKT: Kontakt = {
  fuerAnderePerson: false,
  anfragenderName: "",
  vorname: "",
  nachname: "",
  geburtsdatum: "",
  telefon: "",
  email: "",
  nachricht: "",
};

const KNOPF_PRIMAER =
  "inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3.5 rounded-full text-sm transition-all duration-300 disabled:opacity-60";
const KNOPF_SEKUNDAER =
  "inline-flex items-center justify-center gap-2 border border-border hover:border-primary/50 text-slate-dark font-semibold px-6 py-3.5 rounded-full text-sm transition-all duration-300";

function liesAnliegen(wert: string | null): Anliegen | null {
  return wert === "rezept" || wert === "ueberweisung" ? wert : null;
}

const ohneFoto = (m: MedikamentEntwurf) => ({ name: m.name, packungsgroesse: m.packungsgroesse, anzahl: m.anzahl });

function nur(fehler: Fehler, schluessel: string): Fehler {
  return fehler[schluessel] ? { [schluessel]: fehler[schluessel] } : {};
}

export default function RezeptionFunnel() {
  const params = useSearchParams();
  const startAnliegen = liesAnliegen(params.get("anliegen"));
  const [anliegen, setAnliegen] = useState<Anliegen | null>(startAnliegen);
  const [schritt, setSchritt] = useState<SchrittId>(startAnliegen ? "bestand" : "anliegen");
  const [stopp, setStopp] = useState<Stopp | null>(null);
  const [status, setStatus] = useState<Status>("bearbeiten");
  const [richtung, setRichtung] = useState<"forward" | "back">("forward");
  const [versicherung, setVersicherung] = useState<Versicherung | null>(null);
  const [medikamente, setMedikamente] = useState<MedikamentEntwurf[]>(() => [leeresMedikament()]);
  const [ueberweisungZiel, setUeberweisungZiel] = useState("");
  const [beschwerden, setBeschwerden] = useState("");
  const [kontakt, setKontakt] = useState<Kontakt>(LEERER_KONTAKT);
  const [einwilligung, setEinwilligung] = useState(false);
  const [website, setWebsite] = useState("");
  const [fehler, setFehler] = useState<Fehler>({});
  const gestartetRef = useRef(Date.now());
  const sendetRef = useRef(false);
  const ueberschriftRef = useRef<HTMLHeadingElement>(null);
  const karteRef = useRef<HTMLDivElement>(null);
  const ersterRenderRef = useRef(true);

  // Nach jedem Wechsel: Karte in den Blick holen, Überschrift für Screenreader fokussieren
  useEffect(() => {
    if (ersterRenderRef.current) {
      ersterRenderRef.current = false;
      return;
    }
    if (status === "senden") return; // Fokus bleibt beim Absenden-Knopf
    const karte = karteRef.current;
    if (karte && karte.getBoundingClientRect().top < 0) karte.scrollIntoView({ block: "start" });
    ueberschriftRef.current?.focus({ preventScroll: true });
  }, [schritt, stopp, status]);

  const folge: SchrittId[] = anliegen ? FOLGE[anliegen] : ["anliegen"];
  const index = folge.indexOf(schritt);

  function gehe(ziel: SchrittId, dir: "forward" | "back") {
    setFehler({});
    setRichtung(dir);
    setSchritt(ziel);
  }
  function weiter() {
    const naechster = folge[index + 1];
    if (naechster) gehe(naechster, "forward");
  }
  function zurueck() {
    if (stopp) {
      setRichtung("back");
      setStopp(null);
      return;
    }
    if (index > 0) gehe(folge[index - 1], "back");
    else {
      setAnliegen(null);
      gehe("anliegen", "back");
    }
  }
  function zeigeFehler(f: Fehler) {
    setFehler(f);
    const erster = Object.keys(f)[0];
    if (erster) requestAnimationFrame(() => document.getElementById(feldId(erster))?.focus());
  }
  function pruefeUndWeiter() {
    let f: Fehler = {};
    if (schritt === "medikamente") f = pruefeMedikamente(medikamente.map(ohneFoto));
    if (schritt === "ueberweisung-ziel") f = nur(pruefeUeberweisung(ueberweisungZiel, beschwerden), "ueberweisungZiel");
    if (schritt === "beschwerden") f = nur(pruefeUeberweisung(ueberweisungZiel, beschwerden), "beschwerden");
    if (schritt === "kontakt") {
      f = pruefeKontakt(kontakt);
      if (!einwilligung) f.einwilligung = MELDUNG.einwilligung;
    }
    if (Object.keys(f).length > 0) {
      zeigeFehler(f);
      return;
    }
    weiter();
  }
  function setFotoFehler(i: number, meldung: string | null) {
    setFehler((alt) => {
      const neu = { ...alt };
      if (meldung) neu[`medikamente.${i}.foto`] = meldung;
      else delete neu[`medikamente.${i}.foto`];
      return neu;
    });
  }

  async function absenden() {
    if (sendetRef.current || !anliegen) return;
    sendetRef.current = true;
    setStatus("senden");
    const basis = { kontakt, einwilligung, website, dauerMs: Date.now() - gestartetRef.current };
    const daten =
      anliegen === "rezept"
        ? { ...basis, anliegen, versicherung, medikamente: medikamente.map(ohneFoto) }
        : { ...basis, anliegen, ueberweisungZiel, beschwerden };
    const form = new FormData();
    form.append("daten", JSON.stringify(daten));
    if (anliegen === "rezept") {
      medikamente.forEach((m, i) => {
        if (m.foto) form.append(`foto-${i}`, m.foto, `foto-${i}.jpg`);
      });
    }
    const abbruch = new AbortController();
    const timer = setTimeout(() => abbruch.abort(), 25000);
    try {
      const res = await fetch("/api/online-rezeption", { method: "POST", body: form, signal: abbruch.signal });
      const antwort = (await res.json().catch(() => null)) as { ok?: boolean } | null;
      setStatus(res.ok && antwort?.ok ? "erfolg" : "fehler");
    } catch {
      setStatus("fehler");
    } finally {
      clearTimeout(timer);
      sendetRef.current = false;
    }
  }

  function inhalt(): ReactNode {
    switch (schritt) {
      case "anliegen":
        return (
          <AuswahlSchritt
            id="anliegen"
            frage="Was möchten Sie anfordern?"
            optionen={ANLIEGEN_OPTIONEN}
            gewaehlt={anliegen}
            onWahl={(wert) => {
              setAnliegen(wert);
              gehe("bestand", "forward");
            }}
            ueberschriftRef={ueberschriftRef}
          />
        );
      case "bestand":
        return (
          <AuswahlSchritt
            id="bestand"
            frage="Waren Sie schon bei uns in Behandlung?"
            optionen={BESTAND_OPTIONEN}
            gewaehlt={null}
            onWahl={(wert) => (wert === "ja" ? weiter() : setStopp("kein-bestand"))}
            ueberschriftRef={ueberschriftRef}
          />
        );
      case "folgerezept":
        return (
          <AuswahlSchritt
            id="folgerezept"
            frage="Wurde Ihnen das Medikament bereits von uns verordnet?"
            optionen={FOLGEREZEPT_OPTIONEN}
            gewaehlt={null}
            onWahl={(wert) => (wert === "ja" ? weiter() : setStopp("neues-medikament"))}
            ueberschriftRef={ueberschriftRef}
          />
        );
      case "versicherung":
        return (
          <AuswahlSchritt
            id="versicherung"
            frage="Wie sind Sie versichert?"
            beschreibung="Davon hängt ab, wie Sie Ihr Rezept bekommen."
            optionen={VERSICHERUNG_OPTIONEN}
            gewaehlt={versicherung}
            onWahl={(wert) => {
              setVersicherung(wert);
              weiter();
            }}
            ueberschriftRef={ueberschriftRef}
          />
        );
      case "medikamente":
        return (
          <Formularschritt titel="Welche Medikamente benötigen Sie?" ueberschriftRef={ueberschriftRef} fehler={fehler} onWeiter={pruefeUndWeiter} onZurueck={zurueck}>
            <MedikamenteSchritt
              medikamente={medikamente}
              setMedikamente={setMedikamente}
              fehler={fehler}
              setFotoFehler={setFotoFehler}
            />
          </Formularschritt>
        );
      case "ueberweisung-ziel":
        return (
          <Formularschritt titel="Welche Überweisung brauchen Sie?" ueberschriftRef={ueberschriftRef} fehler={fehler} onWeiter={pruefeUndWeiter} onZurueck={zurueck}>
            <Feld id="ueberweisungZiel" label="Überweisung zu" pflicht hinweis="z. B. Radiologie, MRT der Prostata" fehler={fehler.ueberweisungZiel}>
              {(aria) => (
                <textarea
                  {...aria}
                  rows={3}
                  maxLength={GRENZEN.ueberweisungZiel}
                  value={ueberweisungZiel}
                  onChange={(e) => setUeberweisungZiel(e.target.value)}
                  className={EINGABE_KLASSE}
                />
              )}
            </Feld>
          </Formularschritt>
        );
      case "beschwerden":
        return (
          <Formularschritt titel="Was ist der Grund für die Überweisung?" ueberschriftRef={ueberschriftRef} fehler={fehler} onWeiter={pruefeUndWeiter} onZurueck={zurueck}>
            <Feld id="beschwerden" label="Grund bzw. Beschwerden" pflicht fehler={fehler.beschwerden}>
              {(aria) => (
                <textarea
                  {...aria}
                  rows={5}
                  maxLength={GRENZEN.beschwerden}
                  value={beschwerden}
                  onChange={(e) => setBeschwerden(e.target.value)}
                  className={EINGABE_KLASSE}
                />
              )}
            </Feld>
          </Formularschritt>
        );
      case "kontakt":
        return (
          <Formularschritt titel="Ihre Angaben" ueberschriftRef={ueberschriftRef} fehler={fehler} onWeiter={pruefeUndWeiter} onZurueck={zurueck}>
            <KontaktSchritt
              kontakt={kontakt}
              setKontakt={setKontakt}
              einwilligung={einwilligung}
              setEinwilligung={setEinwilligung}
              website={website}
              setWebsite={setWebsite}
              fehler={fehler}
            />
          </Formularschritt>
        );
      case "pruefen":
        return (
          <>
            <h2 ref={ueberschriftRef} tabIndex={-1} className="font-heading text-xl sm:text-2xl text-slate-dark mb-6 outline-none">
              Bitte prüfen Sie Ihre Angaben
            </h2>
            {anliegen && (
              <PruefenSchritt
                anliegen={anliegen}
                versicherung={versicherung}
                medikamente={medikamente}
                ueberweisungZiel={ueberweisungZiel}
                beschwerden={beschwerden}
                kontakt={kontakt}
                onAendern={(ziel) => gehe(ziel, "back")}
              />
            )}
            <div className="mt-8 flex items-center justify-between gap-3">
              <ZurueckKnopf onClick={zurueck} />
              <button
                type="button"
                onClick={() => void absenden()}
                disabled={status === "senden"}
                aria-busy={status === "senden"}
                className={KNOPF_PRIMAER}
              >
                {status === "senden" ? (
                  <>
                    <LoaderCircle className="w-4 h-4 animate-spin" aria-hidden="true" /> Wird gesendet …
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" aria-hidden="true" /> Anfrage absenden
                  </>
                )}
              </button>
            </div>
          </>
        );
    }
  }

  const stoppText = stopp === "kein-bestand" ? TEXTE.stoppKeinBestand : TEXTE.stoppNeuesMedikament;
  const ansichtsSchluessel = status === "erfolg" || status === "fehler" ? status : `${schritt}-${stopp ?? ""}`;

  return (
    <div className="max-w-xl mx-auto px-5 sm:px-8">
      <div
        ref={karteRef}
        className="bg-white rounded-3xl border border-border-light shadow-[0_20px_60px_-15px_rgba(18,51,47,0.15)] p-6 sm:p-10 scroll-mt-24"
      >
        <div className="flex items-center justify-between gap-4 mb-6">
          <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary-dark text-xs font-semibold rounded-full px-3 py-1.5">
            {anliegen === "rezept" ? "Rezept anfordern" : anliegen === "ueberweisung" ? "Überweisung anfordern" : "Online-Rezeption"}
          </span>
          {anliegen && !stopp && status !== "erfolg" && status !== "fehler" && (
            <span className="text-muted text-xs font-medium shrink-0">
              Schritt {index + 1} von {folge.length}
            </span>
          )}
        </div>

        <div key={ansichtsSchluessel} data-dir={richtung} className="funnel-step">
          {status === "erfolg" ? (
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-6">
                <CircleCheck className="w-8 h-8 text-emerald-600" aria-hidden="true" />
              </div>
              <h2 ref={ueberschriftRef} tabIndex={-1} className="font-heading text-2xl text-slate-dark mb-3 outline-none">
                Vielen Dank! Ihre Anfrage ist bei uns eingegangen.
              </h2>
              <p className="text-slate leading-relaxed mb-4">
                {anliegen === "rezept" && versicherung ? DANKE_REZEPT[versicherung] : DANKE_UEBERWEISUNG}
              </p>
              <p className="text-muted text-sm leading-relaxed mb-8">
                Sie erhalten zusätzlich eine kurze Bestätigung per E-Mail. Bei Rückfragen melden wir uns telefonisch.
              </p>
              <a href="/" className={KNOPF_SEKUNDAER}>
                Zur Startseite
              </a>
            </div>
          ) : status === "fehler" ? (
            <div className="text-center py-4">
              <h2 ref={ueberschriftRef} tabIndex={-1} className="font-heading text-2xl text-slate-dark mb-3 outline-none">
                {TEXTE.sendeFehler.titel}
              </h2>
              <p className="text-muted leading-relaxed mb-8">{TEXTE.sendeFehler.text}</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button type="button" onClick={() => setStatus("bearbeiten")} className={KNOPF_PRIMAER}>
                  Nochmal versuchen
                </button>
                <a href={site.phoneHref} className={KNOPF_SEKUNDAER}>
                  <Phone className="w-4 h-4" aria-hidden="true" /> {site.phoneDisplay}
                </a>
              </div>
            </div>
          ) : stopp ? (
            <div className="py-2">
              <h2 ref={ueberschriftRef} tabIndex={-1} className="font-heading text-xl sm:text-2xl text-slate-dark mb-3 outline-none">
                {stoppText.titel}
              </h2>
              <p className="text-muted leading-relaxed mb-8">{stoppText.text}</p>
              <div className="flex flex-col sm:flex-row gap-3">
                <a href={site.phoneHref} className={KNOPF_PRIMAER}>
                  <Phone className="w-4 h-4" aria-hidden="true" /> {site.phoneDisplay}
                </a>
                <a href={site.doctolibUrl} target="_blank" rel="noopener noreferrer" className={KNOPF_SEKUNDAER}>
                  <CalendarCheck className="w-4 h-4" aria-hidden="true" /> Termin online buchen
                  <span className="sr-only"> (öffnet in neuem Tab)</span>
                </a>
              </div>
              <div className="mt-8">
                <ZurueckKnopf onClick={zurueck} />
              </div>
            </div>
          ) : (
            <>
              {inhalt()}
              {schritt !== "anliegen" && schritt !== "pruefen" && ["bestand", "folgerezept", "versicherung"].includes(schritt) && (
                <div className="mt-8">
                  <ZurueckKnopf onClick={zurueck} />
                </div>
              )}
            </>
          )}
        </div>

        {status !== "erfolg" && (
          <p className="mt-8 flex items-start gap-2 text-xs text-muted leading-relaxed">
            <TriangleAlert className="w-4 h-4 shrink-0 text-amber-600" aria-hidden="true" />
            {TEXTE.notfall}
          </p>
        )}
      </div>
    </div>
  );
}

function ZurueckKnopf({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1.5 text-muted hover:text-slate-dark text-sm font-medium">
      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
      Zurück
    </button>
  );
}

function Formularschritt({
  titel,
  ueberschriftRef,
  fehler,
  onWeiter,
  onZurueck,
  children,
}: {
  titel: string;
  ueberschriftRef: RefObject<HTMLHeadingElement | null>;
  fehler: Fehler;
  onWeiter: () => void;
  onZurueck: () => void;
  children: ReactNode;
}) {
  const anzahl = Object.keys(fehler).filter((k) => !k.endsWith(".foto")).length;
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onWeiter();
      }}
      className="flex flex-col"
    >
      <h2 ref={ueberschriftRef} tabIndex={-1} className="font-heading text-xl sm:text-2xl text-slate-dark mb-6 outline-none">
        {titel}
      </h2>
      <p aria-live="polite" className="sr-only">
        {anzahl > 0 ? `Bitte prüfen Sie ${anzahl === 1 ? "das markierte Feld" : `die ${anzahl} markierten Felder`}.` : ""}
      </p>
      {children}
      <div className="mt-8 flex items-center justify-between gap-3">
        <ZurueckKnopf onClick={onZurueck} />
        <button type="submit" className={KNOPF_PRIMAER}>
          Weiter <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
```

- [ ] **Step 8: Seite und Sitemap**

`src/app/online-rezeption/page.tsx`:

```tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import { Phone } from "lucide-react";
import SubpageHeader from "@/components/SubpageHeader";
import SubpageFooter from "@/components/SubpageFooter";
import RezeptionFunnel from "@/components/online-rezeption/RezeptionFunnel";
import { TEXTE } from "@/components/online-rezeption/texte";
import { onlineRezeption, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Online-Rezeption – Rezept oder Überweisung anfordern",
  description:
    "Folgerezept oder Überweisung online anfordern – für Patientinnen und Patienten der Urologie Oberberg in Wiehl, die bereits bei uns in Behandlung sind.",
  alternates: { canonical: "/online-rezeption" },
};

export default function OnlineRezeptionPage() {
  return (
    <>
      <SubpageHeader />
      <main id="main" className="bg-cloud pb-20">
        <section className="bg-primary-deep pt-14 pb-24">
          <div className="max-w-xl mx-auto px-5 sm:px-8">
            <h1 className="font-heading text-3xl sm:text-4xl text-white leading-tight mb-3">Online-Rezeption</h1>
            <p className="text-white/80 leading-relaxed">
              Folgerezept oder Überweisung bequem online anfordern – für Patientinnen und Patienten, die bereits bei
              uns in Behandlung sind.
            </p>
          </div>
        </section>
        <div className="-mt-14">
          {onlineRezeption.aktiv ? (
            <Suspense fallback={<div className="max-w-xl mx-auto px-5 sm:px-8"><div className="bg-white rounded-3xl border border-border-light p-10 text-muted text-sm">Wird geladen …</div></div>}>
              <RezeptionFunnel />
            </Suspense>
          ) : (
            <div className="max-w-xl mx-auto px-5 sm:px-8">
              <div className="bg-white rounded-3xl border border-border-light p-6 sm:p-10">
                <h2 className="font-heading text-2xl text-slate-dark mb-3">
                  {onlineRezeption.pausenhinweis || TEXTE.pausiert}
                </h2>
                <p className="text-muted leading-relaxed mb-6">Bitte rufen Sie uns an.</p>
                <a
                  href={site.phoneHref}
                  className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3.5 rounded-full text-sm"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" /> {site.phoneDisplay}
                </a>
              </div>
            </div>
          )}
        </div>
      </main>
      <SubpageFooter />
    </>
  );
}
```

In `src/app/sitemap.ts` nach dem Eintrag für `/vasektomie` einfügen:

```ts
    {
      url: `${site.url}/online-rezeption`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
```

- [ ] **Step 9: Typen, Lint, Build**

Run: `npx tsc --noEmit && npm run lint && npm test && npm run build`
Expected:
- kein Fehler
- Build listet `○ /online-rezeption` und `ƒ /api/online-rezeption`

- [ ] **Step 10: E2E laufen lassen, er muss bestehen**

Run (Terminal 1): `SMTP_HOST=127.0.0.1 SMTP_PORT=2527 SMTP_SECURE=false SMTP_USER= REZEPTION_TO=praxis@test.local npx next start -p 3100 > .smtp-falle/server.log 2>&1 &`
Run (Terminal 2): `node scripts/online-rezeption-e2e.mjs http://localhost:3100 2527`
Expected: `E2E BESTANDEN`, darunter „Foto verkleinert: … KB“ mit einem Wert ≤ 1536

Run: `grep -c -E "Erika|Tamsulosin|Solifenacin|erika@test" .smtp-falle/server.log`
Expected: `0`

Danach: `pkill -f "next start -p 3100"`

- [ ] **Step 11: Sichtprüfung**

Screenshots der Seite in 390 px und 1440 px Breite: Auswahl, Medikamente mit Fotovorschau, Kontakt mit Fehlern, Prüfen, Danke. Prüfen:
- Nichts überlappt.
- Der Notfallhinweis steht unten.
- Die Knöpfe „Zurück“ und „Weiter“ stehen in einer Zeile.

- [ ] **Step 12: Commit**

```bash
git add scripts/online-rezeption-e2e.mjs src/components/online-rezeption src/app/online-rezeption src/app/sitemap.ts
git -c user.name="Ds9001-1983" -c user.email="213779051+Ds9001-1983@users.noreply.github.com" commit -m "Online-Rezeption: Seite mit Rezept- und Überweisungs-Funnel, Fotos im Browser verkleinert"
```

---

### Task 6: Abschnitt auf der Startseite und Navigation

**Files:**
- Create: `src/components/OnlineRezeptionTeaser.tsx`
- Modify: `src/app/page.tsx` (Import und `<OnlineRezeptionTeaser />` direkt nach `<Hero />`), `src/lib/site.ts` (`navLinks`)

**Interfaces:**
- Consumes: `onlineRezeption`, `site` aus `src/lib/site.ts` (Task 4); die Route `/online-rezeption` (Task 5)
- Produces: Abschnitt mit `id="online-rezeption"` als Ziel des Nav-Eintrags `#online-rezeption`

- [ ] **Step 1: Abschnitt anlegen**

`src/components/OnlineRezeptionTeaser.tsx`:

```tsx
import Link from "next/link";
import { ArrowRight, FileText, Phone, Pill } from "lucide-react";
import { onlineRezeption, site } from "@/lib/site";

const KARTEN = [
  {
    href: "/online-rezeption?anliegen=rezept",
    Icon: Pill,
    titel: "Rezept anfordern",
    text: "Folgerezept für ein Medikament, das wir Ihnen bereits verordnet haben.",
  },
  {
    href: "/online-rezeption?anliegen=ueberweisung",
    Icon: FileText,
    titel: "Überweisung anfordern",
    text: "Überweisung zu einer Fachpraxis oder Klinik, z. B. zur Radiologie.",
  },
] as const;

export default function OnlineRezeptionTeaser() {
  return (
    <section id="online-rezeption" aria-labelledby="online-rezeption-titel" className="scroll-mt-24 py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
        <div data-reveal>
          <span className="inline-block text-primary-dark text-sm font-semibold tracking-wider uppercase mb-4">
            Online-Rezeption
          </span>
          <h2 id="online-rezeption-titel" className="font-heading text-3xl sm:text-4xl text-slate-dark leading-tight mb-4">
            Rezept oder Überweisung online anfordern
          </h2>
          <p className="text-muted leading-relaxed">
            Folgerezept oder Überweisung bequem online anfordern – für Patientinnen und Patienten, die bereits bei uns
            in Behandlung sind.
          </p>
        </div>
        {onlineRezeption.aktiv ? (
          <div data-stagger className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {KARTEN.map(({ href, Icon, titel, text }) => (
              <Link
                key={href}
                href={href}
                className="group card-hover flex flex-col rounded-3xl border border-border bg-cloud p-7 hover:border-primary/30"
              >
                <span className="w-12 h-12 rounded-2xl bg-sky group-hover:bg-primary flex items-center justify-center mb-5 transition-colors duration-300">
                  <Icon className="w-5 h-5 text-primary group-hover:text-white transition-colors duration-300" aria-hidden="true" />
                </span>
                <span className="font-heading text-xl text-slate-dark mb-2">{titel}</span>
                <span className="text-muted text-sm leading-relaxed mb-6">{text}</span>
                <span className="mt-auto inline-flex items-center gap-1.5 text-primary-dark text-sm font-semibold">
                  Jetzt anfordern
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="lg:col-span-2 rounded-3xl bg-sky p-7">
            <p className="font-semibold text-slate-dark mb-2">
              {onlineRezeption.pausenhinweis || "Die Online-Rezeption ist derzeit pausiert."}
            </p>
            <p className="text-slate text-sm mb-4">Bitte rufen Sie uns an.</p>
            <a href={site.phoneHref} className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3 rounded-full text-sm">
              <Phone className="w-4 h-4" aria-hidden="true" /> {site.phoneDisplay}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Einbinden**

In `src/app/page.tsx`:
- Import ergänzen: `import OnlineRezeptionTeaser from "@/components/OnlineRezeptionTeaser";`
- Direkt nach `<Hero />` einfügen: `<OnlineRezeptionTeaser />`

In `src/lib/site.ts` als ersten Eintrag von `navLinks` einfügen:

```ts
  { href: "#online-rezeption", label: "Online-Rezeption" },
```

- [ ] **Step 3: Prüfen**

Run: `npx tsc --noEmit && npm run lint && npm run build`
Expected: kein Fehler

Run (mit `npx next start -p 3100` im Hintergrund):
```bash
curl -s http://localhost:3100/ | grep -o 'href="/online-rezeption?anliegen=[a-z]*"' | sort -u
```
Expected: genau die zwei Zeilen `…anliegen=rezept"` und `…anliegen=ueberweisung"`

Screenshot der Startseite in 1440 px und 390 px: Der Abschnitt steht direkt unter dem Hero, die Navigation zeigt „Online-Rezeption“, ein Klick auf den Menüpunkt scrollt zum Abschnitt. Danach: `pkill -f "next start -p 3100"`

- [ ] **Step 4: Commit**

```bash
git add src/components/OnlineRezeptionTeaser.tsx src/app/page.tsx src/lib/site.ts
git -c user.name="Ds9001-1983" -c user.email="213779051+Ds9001-1983@users.noreply.github.com" commit -m "Startseite: Abschnitt Online-Rezeption unter dem Hero und Menüpunkt"
```

---

### Task 7: Datenschutzerklärung

**Files:**
- Modify: `src/app/datenschutz/page.tsx`. Der Block „Kontaktformular“ in Abschnitt 3 (das `<h3>` mit „Kontaktformular“ und der folgende `<p>`) wird ersetzt.

**Interfaces:**
- Produces: Anker `#online-rezeption` auf `/datenschutz`. Den Link setzt die Einwilligung aus Task 5.

- [ ] **Step 1: Angaben vor dem Schreiben prüfen**

Im Browser prüfen und die Fundstelle notieren:
- Anschrift der Vercel Inc. auf vercel.com/legal/privacy-policy
- ob Vercel unter dataprivacyframework.gov gelistet ist
- Anschrift der Alfahosting GmbH im Impressum von alfahosting.de

Weichen die Angaben ab, im Text unten anpassen.

- [ ] **Step 2: Block ersetzen**

In `src/app/datenschutz/page.tsx` den Block

```tsx
            <h3 className="font-semibold text-slate-dark text-sm mb-2">
              Kontaktformular
            </h3>
            <p className="text-muted leading-relaxed text-sm">
              Wenn Sie uns per Kontaktformular Anfragen zukommen lassen, …
              Grundlage Ihrer Einwilligung (Art. 6 Abs. 1 lit. a DSGVO).
            </p>
```

vollständig ersetzen durch:

```tsx
            <h3 className="font-semibold text-slate-dark text-sm mb-2">
              Hosting
            </h3>
            <p className="text-muted leading-relaxed text-sm">
              Diese Website wird bei der Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA,
              betrieben. Beim Aufruf der Website verarbeitet Vercel technisch notwendige Daten (u.&nbsp;a.
              IP-Adresse, Zeitpunkt und aufgerufene Seite), um die Website auszuliefern. Rechtsgrundlage ist
              unser berechtigtes Interesse an einer sicheren und zuverlässigen Bereitstellung (Art. 6 Abs. 1
              lit. f DSGVO). Mit Vercel besteht ein Vertrag zur Auftragsverarbeitung (Art. 28 DSGVO).
              Übermittlungen in die USA stützen sich auf den Angemessenheitsbeschluss der EU-Kommission zum
              EU-U.S. Data Privacy Framework sowie auf Standardvertragsklauseln.
            </p>

            <h3
              id="online-rezeption"
              className="font-semibold text-slate-dark text-sm mb-2 mt-4 scroll-mt-24"
            >
              Online-Rezeption (Rezept und Überweisung anfordern)
            </h3>
            <p className="text-muted leading-relaxed text-sm">
              Über unsere Online-Rezeption können Patientinnen und Patienten, die bereits bei uns in
              Behandlung sind, ein Folgerezept oder eine Überweisung anfordern. Dabei verarbeiten wir die
              Angaben aus dem Formular: Name, Geburtsdatum, Telefonnummer, E-Mail-Adresse, gegebenenfalls den
              Namen der anfragenden Person, die Versicherungsart, die gewünschten Medikamente bzw. die
              gewünschte Überweisung mit Grund oder Beschwerden, eine freiwillige Nachricht sowie freiwillig
              hochgeladene Fotos. Dazu gehören Gesundheitsdaten im Sinne von Art. 9 DSGVO.
            </p>
            <p className="text-muted leading-relaxed text-sm mt-2">
              Rechtsgrundlage ist Ihre ausdrückliche Einwilligung (Art. 9 Abs. 2 lit. a DSGVO) sowie die
              Erforderlichkeit für Ihre ärztliche Versorgung (Art. 9 Abs. 2 lit. h DSGVO i.&nbsp;V.&nbsp;m.
              § 22 Abs. 1 Nr. 1 lit. b BDSG).
            </p>
            <p className="text-muted leading-relaxed text-sm mt-2">
              Ihre Angaben werden verschlüsselt (HTTPS) an unseren Webserver übertragen, dort nicht
              gespeichert, sondern unmittelbar über eine verschlüsselte Verbindung als E-Mail an das Postfach
              unserer Praxis weitergeleitet. Die Weiterleitung erfolgt über Server der Vercel Inc. in
              Frankfurt am Main; das Praxispostfach betreibt die Alfahosting GmbH, Ankerstraße 3b, 06108 Halle
              (Saale). Mit beiden Dienstleistern bestehen Verträge zur Auftragsverarbeitung (Art. 28 DSGVO).
              Fotos werden bereits auf Ihrem Gerät verkleinert; dabei werden eingebettete Zusatzdaten wie der
              Aufnahmeort entfernt.
            </p>
            <p className="text-muted leading-relaxed text-sm mt-2">
              An die angegebene E-Mail-Adresse senden wir eine kurze Eingangsbestätigung ohne medizinische
              Inhalte. In der Praxis wird Ihre Anfrage wie andere Behandlungsunterlagen behandelt und nach der
              ärztlichen Dokumentationspflicht aufbewahrt (§ 630f BGB). Ihre Einwilligung können Sie jederzeit
              mit Wirkung für die Zukunft widerrufen, z.&nbsp;B. per E-Mail an {site.email} oder telefonisch
              unter {site.phoneDisplay}.
            </p>
```

Im folgenden Block „Online-Bewerbungsformular“ bleibt `mt-4` am `<h3>` erhalten, sonst nichts ändern.

- [ ] **Step 3: Prüfen**

Run: `npx tsc --noEmit && npm run lint && npm run build`
Expected: kein Fehler

Run (mit `npx next start -p 3100` im Hintergrund):
```bash
curl -s http://localhost:3100/datenschutz > /tmp/ds.html
grep -o 'id="online-rezeption"' /tmp/ds.html | wc -l   # Expected: 1
grep -o "Kontaktformular" /tmp/ds.html | wc -l         # Expected: 0
```
Danach: `pkill -f "next start -p 3100"`

- [ ] **Step 4: Commit**

```bash
git add src/app/datenschutz/page.tsx
git -c user.name="Ds9001-1983" -c user.email="213779051+Ds9001-1983@users.noreply.github.com" commit -m "Datenschutz: Online-Rezeption und Hosting ergänzt, veraltetes Kontaktformular entfernt"
```

---

### Task 8: Barrierefreiheit, Gesamtprüfung und Livegang

**Files:**
- Modify: `scripts/a11y-audit.mjs` (`PAGES` in Zeile 20, neuer Block vor `// ---- 3) Zugängliche Namen`)

- [ ] **Step 1: Barrierefreiheits-Prüfung erweitern**

In `scripts/a11y-audit.mjs` die Zeile mit `const PAGES = [` ersetzen durch:

```js
const PAGES = ["/", "/vasektomie", "/online-rezeption", "/online-rezeption?anliegen=rezept", "/bewerbung", "/barrierefreiheit", "/impressum", "/datenschutz"];
```

Vor der Zeile `// ---- 3) Zugängliche Namen` einfügen:

```js
// ---- 2c) Online-Rezeption: Fokus beim Schrittwechsel und Bedienung per Tastatur
await page.goto(BASE + "/online-rezeption?anliegen=rezept", { waitUntil: "networkidle" });
await page.getByRole("button", { name: /ich war schon bei Ihnen/ }).click();
await page.waitForTimeout(300); // Fokus setzt ein useEffect nach dem Rendern
(await page.evaluate(() => document.activeElement?.tagName)) === "H2"
  ? ok("Online-Rezeption: Fokus springt auf die Überschrift des neuen Schritts")
  : fail("Online-Rezeption: Fokus bleibt nach dem Schrittwechsel nicht auf der Überschrift");
await page.goto(BASE + "/online-rezeption?anliegen=rezept", { waitUntil: "networkidle" });
let erreicht = false;
for (let i = 0; i < 40 && !erreicht; i++) {
  await page.keyboard.press("Tab");
  erreicht = await page.evaluate(() => (document.activeElement?.textContent ?? "").includes("ich war schon bei Ihnen"));
}
if (erreicht) await page.keyboard.press("Enter");
await page.waitForTimeout(300);
(await page.evaluate(() => document.activeElement?.textContent ?? "")).includes("bereits von uns verordnet")
  ? ok("Online-Rezeption: Auswahl per Tab und Enter")
  : fail("Online-Rezeption: Auswahl per Tastatur nicht möglich");
```

- [ ] **Step 2: Gesamtprüfung**

Run: `npm run verify`
Expected:
- `tsc` und `lint` ohne Fehler
- 20 Tests bestanden
- Build grün

Run (Terminal 1): `SMTP_HOST=127.0.0.1 SMTP_PORT=2527 SMTP_SECURE=false SMTP_USER= REZEPTION_TO=praxis@test.local npx next start -p 3100 > .smtp-falle/server.log 2>&1 &`
Run nacheinander:
```bash
node scripts/a11y-audit.mjs http://localhost:3100
node scripts/online-rezeption-api-test.mjs http://localhost:3100 2527
node scripts/online-rezeption-e2e.mjs http://localhost:3100 2527
grep -c -E "Erika|Tamsulosin|Solifenacin|erika@test" .smtp-falle/server.log
```
Expected:
- `AUDIT BESTANDEN` (8 Seiten ohne Befund)
- `API-TEST BESTANDEN`
- `E2E BESTANDEN`
- Log-Zählung: `0`

Danach: `pkill -f "next start -p 3100"`

- [ ] **Step 3: Pausenschalter prüfen (manuell, nicht committen)**

1. In `src/lib/site.ts` `aktiv: false` und `pausenhinweis: "Die Online-Rezeption ist bis zum 08.01.2027 pausiert."` setzen.
2. `npm run build && npx next start -p 3100 &`
3. Prüfen:
   - Die Startseite zeigt im Abschnitt den Hinweis mit Telefon.
   - `/online-rezeption?anliegen=rezept` zeigt den Hinweis statt des Formulars.
   - `curl -s -o /dev/null -w "%{http_code}" -X POST -F 'daten={}' http://localhost:3100/api/online-rezeption` liefert `503`.
4. Zurück auf `aktiv: true` und `pausenhinweis: ""`, dann `git diff --stat src/lib/site.ts`. Expected: keine Änderung.

- [ ] **Step 4: Commit und Push (geht live)**

```bash
git add scripts/a11y-audit.mjs
git -c user.name="Ds9001-1983" -c user.email="213779051+Ds9001-1983@users.noreply.github.com" commit -m "Barrierefreiheits-Check prüft die Online-Rezeption"
git push
```

Im Bericht an Dennis nennen: Befehl, Ergebnis und Dauer von `npm run verify`, `npm run a11y`, API-Test und E2E.

- [ ] **Step 5: Live prüfen**

Nachdem das Vercel-Deployment fertig ist:
```bash
curl -s -o /dev/null -w "%{http_code}\n" https://www.urologie-oberberg.de/online-rezeption
curl -s https://www.urologie-oberberg.de/sitemap.xml | grep -c online-rezeption
curl -s -D - -o /dev/null -X POST -F 'daten={}' https://www.urologie-oberberg.de/api/online-rezeption | grep -i -E "^HTTP|x-vercel-id"
```
Expected:
- Seite liefert `200`, Sitemap-Zählung `1`
- Die API antwortet mit `HTTP/2 400` ohne Mailversand, `daten={}` ist ungültig.
- `x-vercel-id` enthält `fra1` als Funktionsregion (z. B. `fra1::fra1::…`).

Wenn statt `fra1` eine US-Region erscheint, Dennis Bescheid geben und die Region in den Vercel-Projekteinstellungen (Functions → Region) auf Frankfurt stellen.

- [ ] **Step 6: Echte Testanfrage – nur nach Dennis' Okay**

STOPP: Dennis fragen, ob jetzt eine Testanfrage an info@urologie-oberberg.de gehen darf, und an welche E-Mail-Adresse die Bestätigung gehen soll. Erst nach seinem Ja:
1. Auf https://www.urologie-oberberg.de/online-rezeption ein Rezept anfordern:
   - Vorname „Test“, Nachname „TEST – bitte ignorieren“
   - Geburtsdatum 01.01.1970, Telefon 02262 93081
   - Medikament „TEST – bitte ignorieren“, ein Foto
   - E-Mail laut Dennis
2. Dennis bzw. die Rezeption bestätigen lassen:
   - Die Mail ist im Postfach angekommen.
   - Das Foto ist lesbar.
   - Die Bestätigung ist angekommen.
3. **HEIC-Prüfung (Review Focus 1):** Dennis wählt am iPhone ein Foto aus der Mediathek. Die Vorschau muss erscheinen, die Mail einen JPG-Anhang haben.

- [ ] **Step 7: Vault und Logbuch**

Logbuch-Eintrag mit Commits, Prüfergebnissen und dem Ergebnis der Testanfrage. Die Notiz `20-Entscheidungen/2026-11-30 Online-Rezeption Urologie Oberberg.md` um „Live seit …“ ergänzen.
