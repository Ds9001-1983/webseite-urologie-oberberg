// Inhalt der Mails der Online-Rezeption im CI der Praxis. Rein und ohne Laufzeit-Imports
// (nur `import type`), damit `node --test` die Datei direkt laden kann.
// Mailtauglich gebaut: Tabellen-Layout, Inline-Stile, Schriften mit Rückfall auf Georgia/Arial,
// Logo als gehostetes PNG (Alt-Text, falls das Mailprogramm Bilder erst nach Klick lädt).
import type { RezeptionAnfrage, Versicherung } from "./validierung";

export const VERSICHERUNG_FUER_PRAXIS: Record<Versicherung, string> = {
  "gkv-eingelesen": "Gesetzlich – Karte in diesem Quartal eingelesen → E-Rezept auf die Karte",
  "gkv-nicht-eingelesen":
    "Gesetzlich – Karte in diesem Quartal noch NICHT eingelesen → kommt mit Karte in die Praxis",
  privat: "Privat versichert → Privatrezept zur Abholung in der Praxis",
};

/** Was die Rezeption als Nächstes tun muss – steht hervorgehoben oben in der Mail. */
const NAECHSTER_SCHRITT: Record<Versicherung | "ueberweisung", string> = {
  "gkv-eingelesen": "E-Rezept auf die Gesundheitskarte ausstellen. Die Karte wurde in diesem Quartal eingelesen.",
  "gkv-nicht-eingelesen":
    "Karte in diesem Quartal noch nicht eingelesen. Die Patientin bzw. der Patient kommt mit der Karte in die Praxis.",
  privat: "Privatrezept ausstellen und zur Abholung bereitlegen.",
  ueberweisung:
    "Überweisung ausstellen und zur Abholung bereitlegen. Die Versichertenkarte bringt die Patientin bzw. der Patient mit.",
};

const HINWEIS_ANTWORT =
  "Bitte nicht per E-Mail an die Patientin bzw. den Patienten antworten – Rückfragen telefonisch.";

const F = {
  petrol: "#12332F",
  teal: "#2F7E78",
  tealDunkel: "#26655F",
  hell: "#6EA1A3",
  sky: "#E7F2F0",
  eis: "#F1F8F6",
  text: "#17302C",
  grau: "#5C6F6B",
  linie: "#DCE7E4",
  etikett: "#1E4A44",
} as const;
const SERIF = "'DM Serif Display',Georgia,'Times New Roman',serif";
const SANS = "'Plus Jakarta Sans',Arial,Helvetica,sans-serif";

export function escapeHtml(wert: string): string {
  return wert
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Maskiert und übernimmt Zeilenumbrüche aus Freitexten. */
const mehrzeilig = (wert: string) => escapeHtml(wert).replace(/\r?\n/g, "<br>");
const telLink = (nummer: string) => nummer.replace(/[^+0-9]/g, "");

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

// ---------- HTML-Bausteine (mailtauglich) ----------

function rahmen(logoUrl: string, etikett: string, inhalt: string, fuss: string): string {
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:${F.eis};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${F.eis}" style="background:${F.eis};">
<tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid ${F.linie};">
<tr><td bgcolor="${F.petrol}" style="background:${F.petrol};padding:22px 28px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
    <td valign="middle" width="48" style="width:48px;"><img src="${escapeHtml(logoUrl)}" width="40" height="40" alt="U" style="display:block;border:0;width:40px;height:40px;"></td>
    <td valign="middle" style="padding-left:10px;font-family:${SANS};">
      <div style="color:#ffffff;font-size:15px;font-weight:700;letter-spacing:4px;line-height:1.2;">UROLOGIE</div>
      <div style="color:${F.hell};font-size:10px;letter-spacing:5px;line-height:1.4;">OBERBERG</div>
    </td>
    <td valign="middle" align="right" style="font-family:${SANS};"><span style="display:inline-block;background:${F.etikett};color:#ffffff;font-size:12px;font-weight:700;padding:6px 12px;border-radius:99px;">${escapeHtml(etikett)}</span></td>
  </tr></table>
</td></tr>
${inhalt}
<tr><td style="padding:18px 28px 24px;border-top:1px solid ${F.linie};font-family:${SANS};font-size:12px;line-height:1.6;color:${F.grau};">${fuss}</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

const abschnitt = (titel: string, html: string) => `<tr><td style="padding:0 28px 22px;font-family:${SANS};">
  <div style="font-size:13px;font-weight:700;color:${F.teal};padding-bottom:8px;border-bottom:1px solid ${F.linie};margin-bottom:6px;">${escapeHtml(titel)}</div>${html}</td></tr>`;

/** Zwei-Spalten-Zeilen; die Werte müssen bereits maskiert sein. */
const zeilenTabelle = (paare: [string, string][]) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${paare
    .map(
      ([label, wert]) =>
        `<tr><td valign="top" width="130" style="width:130px;padding:6px 12px 6px 0;font-size:14px;color:${F.grau};">${escapeHtml(label)}</td><td valign="top" style="padding:6px 0;font-size:15px;color:${F.text};">${wert}</td></tr>`
    )
    .join("")}</table>`;

function praxisHtml(
  anfrage: RezeptionAnfrage,
  empfangenAm: string,
  fotoIndizes: number[],
  logoUrl: string,
  naechsterSchritt: string
): string {
  const k = anfrage.kontakt;
  const rezept = anfrage.anliegen === "rezept";
  const name = `${escapeHtml(k.vorname)} ${escapeHtml(k.nachname)}`;

  const kopf = `<tr><td style="padding:26px 28px 6px;">
    <div style="font-family:${SERIF};font-size:28px;line-height:1.15;color:${F.petrol};">${rezept ? "Rezept-Anfrage" : "Überweisungs-Anfrage"}</div>
    <div style="font-family:${SANS};font-size:14px;color:${F.grau};padding-top:6px;">${name} · eingegangen am ${escapeHtml(empfangenAm)}</div>
  </td></tr>
  <tr><td style="padding:16px 28px 24px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${F.sky}" style="background:${F.sky};border-left:4px solid ${F.teal};border-radius:8px;padding:14px 16px;font-family:${SANS};">
      <div style="font-size:13px;font-weight:700;color:${F.tealDunkel};padding-bottom:4px;">Nächster Schritt</div>
      <div style="font-size:15px;line-height:1.5;color:${F.text};">${escapeHtml(naechsterSchritt)}</div>
    </td></tr></table>
  </td></tr>`;

  const patient: [string, string][] = [
    ["Name", `<b>${name}</b>`],
    ["Geburtsdatum", escapeHtml(k.geburtsdatum)],
  ];
  if (k.fuerAnderePerson) patient.push(["Angefragt von", escapeHtml(k.anfragenderName)]);
  patient.push(
    [
      "Telefon",
      `<a href="tel:${telLink(k.telefon)}" style="color:${F.tealDunkel};font-weight:700;text-decoration:none;">${escapeHtml(k.telefon)}</a>`,
    ],
    ["E-Mail", escapeHtml(k.email)]
  );

  let fach: string;
  if (anfrage.anliegen === "rezept") {
    const zeilen = anfrage.medikamente
      .map((m, i) => {
        const details = [
          m.packungsgroesse && `Packung ${m.packungsgroesse}`,
          `${m.anzahl} ${m.anzahl === 1 ? "Packung" : "Packungen"}`,
        ]
          .filter(Boolean)
          .join(" · ");
        const foto = fotoIndizes.includes(i)
          ? ` · <span style="color:${F.tealDunkel};font-weight:700;">Foto im Anhang (Medikament-${i + 1}.jpg)</span>`
          : "";
        return `<tr><td valign="top" width="34" style="width:34px;padding:10px 0;"><div style="width:26px;height:26px;line-height:26px;border-radius:13px;background:${F.petrol};color:#ffffff;text-align:center;font-family:${SANS};font-size:13px;font-weight:700;">${i + 1}</div></td>
        <td valign="top" style="padding:10px 0;border-bottom:1px solid ${F.linie};font-family:${SANS};"><div style="font-size:16px;font-weight:700;color:${F.text};">${escapeHtml(m.name)}</div><div style="font-size:14px;color:${F.grau};padding-top:2px;">${escapeHtml(details)}${foto}</div></td></tr>`;
      })
      .join("");
    fach = abschnitt(
      "Medikamente",
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${zeilen}</table>`
    );
  } else {
    fach = abschnitt(
      "Überweisung",
      zeilenTabelle([
        ["Überweisung zu", `<b>${mehrzeilig(anfrage.ueberweisungZiel)}</b>`],
        ["Grund", mehrzeilig(anfrage.beschwerden)],
      ])
    );
  }

  const nachricht = k.nachricht
    ? abschnitt(
        "Nachricht",
        `<div style="font-size:15px;line-height:1.55;color:${F.text};padding-top:6px;">${mehrzeilig(k.nachricht)}</div>`
      )
    : "";

  const inhalt =
    kopf +
    abschnitt(k.fuerAnderePerson ? "Patient/in (Anfrage durch Angehörige)" : "Patient/in", zeilenTabelle(patient)) +
    fach +
    nachricht;
  const fuss = `Die Einwilligung zur Übermittlung per E-Mail einschließlich Gesundheitsdaten liegt vor.<br>
<b style="color:${F.text};">Bitte nicht per E-Mail an die Patientin bzw. den Patienten antworten, Rückfragen bitte telefonisch.</b><br>
Gesendet über urologie-oberberg.de/online-rezeption`;
  return rahmen(logoUrl, "Online-Rezeption", inhalt, fuss);
}

// ---------- Öffentliche Bausteine ----------

export function baueMailAnPraxis(
  anfrage: RezeptionAnfrage,
  empfangenAm: string,
  fotoIndizes: number[],
  logoUrl: string
): { betreff: string; text: string; html: string } {
  const art = anfrage.anliegen === "rezept" ? "Rezept" : "Überweisung";
  const { vorname, nachname } = anfrage.kontakt;
  const betreff = `Online-Rezeption: ${art} – ${nachname}, ${vorname}`;
  const naechsterSchritt =
    NAECHSTER_SCHRITT[anfrage.anliegen === "rezept" ? anfrage.versicherung : "ueberweisung"];
  const zeilen = anfrageZeilen(anfrage, fotoIndizes.length);

  const text = [
    "Neue Anfrage über die Online-Rezeption (urologie-oberberg.de/online-rezeption)",
    "",
    `Nächster Schritt: ${naechsterSchritt}`,
    "",
    ...zeilen.map(([label, wert]) => `${label}: ${wert}`),
    "",
    `Eingegangen: ${empfangenAm}`,
    HINWEIS_ANTWORT,
  ].join("\n");

  return {
    betreff,
    text,
    html: praxisHtml(anfrage, empfangenAm, fotoIndizes, logoUrl, naechsterSchritt),
  };
}

/** Neutrale Eingangsbestätigung an den Patienten – bewusst ohne medizinischen Inhalt. */
export function baueBestaetigung(
  praxis: { name: string; telefon: string },
  logoUrl: string
): { betreff: string; text: string; html: string } {
  const telefonLink = telLink(praxis.telefon).replace(/^0/, "+49");
  const text = [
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
  ].join("\n");

  const inhalt = `<tr><td style="padding:30px 28px 8px;">
    <div style="font-family:${SERIF};font-size:28px;line-height:1.15;color:${F.petrol};">Vielen Dank für Ihre Anfrage</div>
  </td></tr>
  <tr><td style="padding:8px 28px 22px;font-family:${SANS};font-size:16px;line-height:1.6;color:${F.text};">
    Ihre Anfrage ist bei uns eingegangen. Wir bearbeiten sie während unserer Sprechzeiten. Bei Rückfragen melden wir uns telefonisch.
  </td></tr>
  <tr><td style="padding:0 28px 28px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${F.sky}" style="background:${F.sky};border-radius:10px;padding:16px 18px;font-family:${SANS};">
      <div style="font-size:14px;color:${F.grau};padding-bottom:4px;">Fragen? Rufen Sie uns gern an.</div>
      <a href="tel:${telefonLink}" style="font-size:20px;font-weight:700;color:${F.tealDunkel};text-decoration:none;">${escapeHtml(praxis.telefon)}</a>
    </td></tr></table>
  </td></tr>`;
  const fuss = `Urologische Gemeinschaftspraxis Dr. A. Antonyan · urologie-oberberg.de<br>
Bitte antworten Sie nicht auf diese E-Mail. Sie wurde automatisch versendet.`;

  return {
    betreff: `Ihre Anfrage bei der ${praxis.name}`,
    text,
    html: rahmen(logoUrl, "Eingangsbestätigung", inhalt, fuss),
  };
}
