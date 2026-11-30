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

      {kontakt.fuerAnderePerson && (
        <p className="text-slate-dark text-sm font-semibold pt-1">Angaben zur Patientin bzw. zum Patienten</p>
      )}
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
        hinweis="z. B. 01.02.1960 oder 01021960"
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
