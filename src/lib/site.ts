// Zentrale Praxis-Daten — einzige Quelle für Kontaktdaten, Navigation und Öffnungszeiten.
export const site = {
  name: "Urologie Oberberg",
  // Offizieller Praxisname laut Impressum der Live-Website (urologie-oberberg.de/94-2/)
  legalName: "Urologische Gemeinschaftspraxis Dr. A. Antonyan",
  url: "https://urologie-oberberg.de",
  phoneDisplay: "02262 / 93081",
  // Verifiziert gegen die Live-Website (dort als "0226293081" angegeben)
  phoneHref: "tel:+49226293081",
  email: "info@urologie-oberberg.de",
  vasektomieEmail: "vasektomie@urologie-oberberg.de",
  // Die Praxisadresse steht unten in „umzug“ und kommt über praxisAdresse(),
  // weil sie am 1. April 2027 automatisch wechselt.
  // Echtes Doctolib-Praxisprofil (samt UTM-Tracking) von der Live-Website übernommen.
  // Der URL-Slug nennt weiterhin "peter-g-nelles" — das ist Doctolibs eigene,
  // von der Praxis nicht kurzfristig änderbare Profil-Adresse.
  doctolibUrl:
    "https://www.doctolib.de/gemeinschaftspraxis/wiehl/urologische-gemeinschaftspraxis-peter-g-nelles-dr-albert-antonyan?utm_campaign=website-button&utm_source=urologische-gemeinschaftspraxis-peter-g-nelles-dr-albert-antonyan-website-button&utm_medium=referral&utm_content=option-8&utm_term=urologische-gemeinschaftspraxis-peter-g-nelles-dr-albert-antonyan",
  doctors: [
    "Dr. med. Albert Antonyan",
    "Aleksejs Gulans",
  ],
  // Anfahrt über die A4 (Startseite, Skizze im Kontakt-Bereich + Hero-Hinweis).
  // Fahrzeiten am 08.12.2026 per Routenplaner geprüft: ohne Verkehr ab Köln 38,
  // ab Bergisch Gladbach 34, ab Olpe 27, ab Siegen 34 Minuten (A45 bis Olpe, dann A4).
  // Die Angaben runden mit Verkehr auf. Reihenfolge der Routen = Skizze (West, Olpe, Siegen).
  // Ausfahrt bewusst nicht genannt: Aus Köln und aus Olpe führt die Route über
  // unterschiedliche Ausfahrten. Nach dem Umzug nur anpassen, wenn die Praxis Wiehl verlässt.
  anfahrt: {
    autobahn: "A4",
    routen: [
      { von: ["Köln", "Bergisch Gladbach"], minuten: 45 },
      { von: ["Olpe"], minuten: 30 },
      { von: ["Siegen"], minuten: 40 },
    ],
  },
} as const;

// E.164 für strukturierte Daten (JSON-LD) — aus phoneHref abgeleitet, damit
// nicht noch eine dritte, unabhängig gepflegte Nummernvariante entsteht.
export const phoneE164 = site.phoneHref.replace(/^tel:/, "");

export const navLinks = [
  { href: "#online-rezeption", label: "Online-Rezeption" },
  { href: "#praxis", label: "Praxis" },
  { href: "#team", label: "Team" },
  { href: "#leistungen", label: "Leistungen" },
  { href: "#sprechzeiten", label: "Sprechzeiten" },
  { href: "#kontakt", label: "Kontakt" },
] as const;

export const openingHours = [
  { day: "Montag – Freitag", time: "07:45 – 12:00" },
  { day: "Montag (Nachmittag)", time: "14:30 – 16:00" },
] as const;

// Für schema.org openingHoursSpecification
export const openingHoursSpec = [
  {
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "07:45",
    closes: "12:00",
  },
  { days: ["Monday"], opens: "14:30", closes: "16:00" },
] as const;

// Online-Rezeption (Rezept/Überweisung anfordern). Für den Praxisurlaub: aktiv auf false setzen,
// pausenhinweis füllen (z. B. "Die Online-Rezeption ist bis zum 08.01.2027 pausiert.") und deployen.
export const onlineRezeption: { aktiv: boolean; pausenhinweis: string } = {
  aktiv: true,
  pausenhinweis: "",
};

export type Adresse = {
  readonly zusatz: string | null;
  readonly street: string;
  readonly zip: string;
  readonly city: string;
};

// Praxisumzug zum 1. April 2027. Bis zum Stichtag gilt überall die alte Adresse mit Hinweis
// auf die neue, ab dem Stichtag schaltet die Website von selbst auf die neue Adresse um
// (die Seiten werden stündlich neu erzeugt, siehe revalidate in src/app/layout.tsx).
// Der Hinweis bleibt danach als „Wir sind umgezogen“ stehen, bis hinweisAktiv auf false steht.
export const umzug: {
  readonly hinweisAktiv: boolean;
  readonly stichtag: string;
  readonly stichtagText: string;
  readonly alt: Adresse;
  readonly neu: Adresse;
} = {
  hinweisAktiv: true,
  stichtag: "2027-04-01T00:00:00+02:00", // Mitternacht in Wiehl (Sommerzeit)
  stichtagText: "1. April 2027",
  alt: { zusatz: null, street: "Hauptstraße 15", zip: "51674", city: "Wiehl" },
  neu: {
    zusatz: "MediCenter am Wiehlpark",
    street: "Homburger Straße 9",
    zip: "51674",
    city: "Wiehl",
  },
};

export function istUmgezogen(jetzt: Date = new Date()): boolean {
  return jetzt.getTime() >= Date.parse(umzug.stichtag);
}

/** Die heute gültige Praxisadresse. Immer beim Rendern aufrufen, nie auf Modulebene ablegen. */
export function praxisAdresse(jetzt: Date = new Date()): Adresse {
  return istUmgezogen(jetzt) ? umzug.neu : umzug.alt;
}

/** „MediCenter am Wiehlpark, Homburger Straße 9, 51674 Wiehl“ */
export function adresseEinzeilig(a: Adresse): string {
  return [a.zusatz, a.street, `${a.zip} ${a.city}`].filter(Boolean).join(", ");
}

/** Google-Maps-Link, öffnet die Adresse direkt zur Navigation. */
export function mapsUrl(a: Adresse): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(adresseEinzeilig(a))}`;
}
