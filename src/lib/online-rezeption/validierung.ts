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

export const TELEFON_REGEX = /^[+(0-9][0-9 ()\/\-.]{5,19}$/;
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

/**
 * Zerlegt ein Geburtsdatum in Tag, Monat, Jahr. Erlaubt TT.MM.JJJJ mit einstelligen Tagen/Monaten,
 * die Trennzeichen . / - , und Leerzeichen sowie 8 Ziffern ohne Trennzeichen (TTMMJJJJ) – die
 * Zahlentastatur am iPhone hat keinen Punkt.
 */
function zerlegeGeburtsdatum(wert: string): [string, string, string] | null {
  const mitTrenner = /^(\d{1,2})[./\-, ](\d{1,2})[./\-, ](\d{4})$/.exec(wert);
  if (mitTrenner) return [mitTrenner[1], mitTrenner[2], mitTrenner[3]];
  const ohneTrenner = /^(\d{2})(\d{2})(\d{4})$/.exec(wert);
  if (ohneTrenner) return [ohneTrenner[1], ohneTrenner[2], ohneTrenner[3]];
  return null;
}

/** Prüft das Geburtsdatum (Formate siehe zerlegeGeburtsdatum). Liefert die Fehlermeldung oder null. */
export function pruefeGeburtsdatum(wert: string, heute: Date = new Date()): string | null {
  const teile = zerlegeGeburtsdatum(wert);
  if (!teile) return MELDUNG.geburtsdatumFormat;
  const tag = Number(teile[0]);
  const monat = Number(teile[1]);
  const jahr = Number(teile[2]);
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
  const teile = zerlegeGeburtsdatum(wert);
  if (!teile) return wert;
  const [tag, monat, jahr] = teile;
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
