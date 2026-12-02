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
