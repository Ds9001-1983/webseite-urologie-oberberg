import Link from "next/link";
import { ArrowRight, MapPin, Navigation } from "lucide-react";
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

/** Ausführliche Karte im Kontakt-Bereich der Startseite. */
export function UmzugKarte() {
  if (!umzug.hinweisAktiv) return null;
  const umgezogen = istUmgezogen();
  return (
    <div
      id="umzug"
      className="bg-primary-deep text-white rounded-3xl p-8 sm:p-10 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-8"
    >
      <div>
        <h3 className="font-heading text-2xl sm:text-3xl mb-3">
          {umgezogen ? "Wir sind umgezogen!" : "Wir ziehen um!"}
        </h3>
        <p className="text-white/80 leading-relaxed mb-5">
          {umgezogen
            ? `Seit dem ${umzug.stichtagText} finden Sie unsere Praxis an unserem neuen Standort:`
            : `Ab dem ${umzug.stichtagText} finden Sie unsere Praxis an einem neuen Standort:`}
        </p>
        <address className="not-italic leading-relaxed">
          <strong className="font-semibold">{umzug.neu.zusatz}</strong>
          <br />
          {umzug.neu.street}
          <br />
          {umzug.neu.zip} {umzug.neu.city}
        </address>
        {!umgezogen && (
          <p className="text-white/80 text-sm leading-relaxed mt-5">
            Bis dahin sind wir wie gewohnt in der {umzug.alt.street} in {umzug.alt.city} für Sie da.
          </p>
        )}
      </div>
      <a
        href={mapsUrl(umzug.neu)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 bg-white hover:bg-cloud text-primary-deep font-semibold px-7 py-3.5 rounded-full text-sm transition-all duration-300 hover:shadow-lg shrink-0"
      >
        <Navigation className="w-4 h-4" aria-hidden="true" />
        Neuen Standort ansehen
        <span className="sr-only"> (Google Maps, öffnet in neuem Tab)</span>
      </a>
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
