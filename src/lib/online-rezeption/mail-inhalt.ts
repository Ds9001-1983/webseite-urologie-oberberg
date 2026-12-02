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
