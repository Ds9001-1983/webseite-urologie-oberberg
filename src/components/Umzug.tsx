import Link from "next/link";
import { Accessibility, ArrowRight, MapPin, Navigation, ParkingSquare, Phone } from "lucide-react";
import MediCenterBild from "./MediCenterBild";
import { adresseEinzeilig, istUmgezogen, mapsUrl, umzug } from "@/lib/site";

// Hinweise zum Praxisumzug. Bewusst Server-Komponenten: Das Datum wird beim
// Erzeugen der Seite geprüft, Texte und Adressen wechseln am Stichtag gemeinsam.

/** Schmale Leiste ganz oben. Auf der Startseite href="#umzug", auf Unterseiten "/#umzug". */
export function UmzugLeiste({ href }: { href: string }) {
  if (!umzug.hinweisAktiv) return null;
  const umgezogen = istUmgezogen();
  const klasse =
    "group flex min-h-10 items-center justify-center gap-x-2 bg-primary px-4 py-2 text-center text-xs sm:text-sm text-white focus-visible:outline-offset-[-3px]";
  const inhalt = (
    <>
      <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>
        <strong className="font-semibold">
          {umgezogen ? "Wir sind umgezogen!" : "Wir ziehen um!"}
        </strong>{" "}
        {umgezogen ? "Neue Adresse:" : `Ab dem ${umzug.stichtagText}:`} {umzug.neu.street.replaceAll(" ", "\u00a0")},{" "}
        {umzug.neu.city}
      </span>
      <ArrowRight
        className="w-3.5 h-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1"
        aria-hidden="true"
      />
    </>
  );
  return href.startsWith("#") ? (
    <a href={href} className={klasse}>
      {inhalt}
    </a>
  ) : (
    <Link href={href} className={klasse}>
      {inhalt}
    </Link>
  );
}

/** Umzugs-Sektion im Kontakt-Bereich der Startseite, gestaltet wie der gedruckte Umzugsflyer. */
export function UmzugKarte() {
  if (!umzug.hinweisAktiv) return null;
  const umgezogen = istUmgezogen();
  return (
    <div
      id="umzug"
      className="rounded-3xl overflow-hidden border border-border shadow-xl shadow-primary-deep/10 mb-6"
    >
      {/* Oben wie auf dem Flyer: Petrol, große Headline, gezeichnetes MediCenter */}
      <div className="relative bg-primary-deep text-white lg:min-h-[27rem]">
        <div className="relative z-10 px-6 pt-8 sm:px-10 sm:pt-10 lg:max-w-lg">
          <h3 className="font-heading text-4xl sm:text-5xl leading-none mb-4">
            {umgezogen ? "Wir sind umgezogen!" : "Wir ziehen um!"}
          </h3>
          <p className="text-base sm:text-lg leading-relaxed lg:max-w-sm">
            <strong className="font-bold">
              {umgezogen ? "Seit dem" : "Ab dem"} {umzug.stichtagText.replaceAll(" ", "\u00a0")}
            </strong>{" "}
            finden Sie unsere urologische Praxis an {umgezogen ? "unserem" : "einem"} neuen Standort.
          </p>
        </div>
        <MediCenterBild className="block w-full aspect-[1387/700] mt-4 -mb-px lg:m-0 lg:absolute lg:inset-x-0 lg:-bottom-px lg:aspect-[2025/700]" />
      </div>

      {/* Unten wie auf dem Flyer: Weiß mit der neuen Adresse */}
      <div className="bg-white px-6 py-8 sm:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <address className="not-italic text-primary-deep">
            <span className="block text-primary-dark text-sm font-bold tracking-[0.13em] uppercase mb-2">
              Neue Adresse
            </span>
            <span className="block font-heading text-[clamp(1.25rem,6.4vw,2.25rem)] leading-tight mb-1">
              {umzug.neu.zusatz}
            </span>
            <span className="block text-lg font-semibold">
              {umzug.neu.street}, {umzug.neu.zip} {umzug.neu.city}
            </span>
          </address>
          <a
            href={mapsUrl(umzug.neu)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-5 sm:px-7 py-3.5 rounded-full text-sm whitespace-nowrap transition-all duration-300 hover:shadow-lg hover:shadow-primary/25 shrink-0 sm:self-start lg:self-auto"
          >
            <Navigation className="w-4 h-4" aria-hidden="true" />
            In Google Maps öffnen
            <span className="sr-only"> (neuer Tab)</span>
          </a>
        </div>
        {/* Angaben zum Gebäude laut medicenter-wiehl.de/kontakt-und-anfahrt (31.12.2026) */}
        <ul className="flex flex-col sm:flex-row sm:flex-wrap gap-x-8 gap-y-3 border-t border-border mt-6 pt-6 text-sm font-semibold text-primary-dark">
          <li className="flex items-center gap-2.5">
            <ParkingSquare className="w-5 h-5 shrink-0" aria-hidden="true" />
            Parkplätze am MediCenter
          </li>
          <li className="flex items-center gap-2.5">
            <Accessibility className="w-5 h-5 shrink-0" aria-hidden="true" />
            Barrierefrei, mit Aufzug
          </li>
          {!umgezogen && (
            <li className="flex items-center gap-2.5">
              <Phone className="w-5 h-5 shrink-0" aria-hidden="true" />
              Telefon und Sprechzeiten bleiben gleich
            </li>
          )}
        </ul>
        {!umgezogen && (
          <p className="text-muted text-sm leading-relaxed mt-5">
            Bis zum Umzug sind wir wie gewohnt in der {umzug.alt.street} in {umzug.alt.city} für Sie da.
          </p>
        )}
      </div>
    </div>
  );
}

/** Einzeiler unter einer Adressangabe, nur bis zum Umzug (danach gilt die Adresse selbst). */
export function NeueAdresseAb({ className }: { className?: string }) {
  if (!umzug.hinweisAktiv || istUmgezogen()) return null;
  return (
    <span className={`block ${className ?? ""}`}>
      Ab dem {umzug.stichtagText}: {adresseEinzeilig(umzug.neu)}
    </span>
  );
}
