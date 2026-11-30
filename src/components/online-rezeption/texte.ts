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
