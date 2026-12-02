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
