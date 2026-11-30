import type { RefObject } from "react";
import { Check } from "lucide-react";
import type { Option } from "./texte";

export default function AuswahlSchritt<W extends string>({
  id,
  frage,
  beschreibung,
  optionen,
  gewaehlt,
  onWahl,
  ueberschriftRef,
}: {
  id: string;
  frage: string;
  beschreibung?: string;
  optionen: Option<W>[];
  gewaehlt: W | null;
  onWahl: (wert: W) => void;
  ueberschriftRef: RefObject<HTMLHeadingElement | null>;
}) {
  return (
    <>
      <h2
        ref={ueberschriftRef}
        tabIndex={-1}
        id={`frage-${id}`}
        className="font-heading text-xl sm:text-2xl text-slate-dark mb-2 outline-none"
      >
        {frage}
      </h2>
      {beschreibung && <p className="text-muted text-sm mb-6">{beschreibung}</p>}
      <div
        role="group"
        aria-labelledby={`frage-${id}`}
        className={`space-y-3 ${beschreibung ? "" : "mt-6"}`}
      >
        {optionen.map((option) => {
          const aktiv = gewaehlt === option.wert;
          return (
            <button
              key={option.wert}
              type="button"
              aria-pressed={aktiv}
              onClick={() => onWahl(option.wert)}
              className={`w-full min-h-[64px] flex items-center gap-4 rounded-2xl border-2 p-4 sm:p-5 text-left transition-all duration-200 active:scale-[0.99] ${
                aktiv
                  ? "border-primary bg-ice"
                  : "border-border bg-white hover:border-primary/50 hover:bg-ice/60"
              }`}
            >
              <span className="flex-1">
                <span className="block font-semibold text-slate-dark text-sm sm:text-base">
                  {option.label}
                </span>
                {option.hinweis && (
                  <span className="block text-muted text-xs sm:text-sm mt-0.5">{option.hinweis}</span>
                )}
              </span>
              <span
                aria-hidden="true"
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                  aktiv ? "bg-primary text-white" : "border-2 border-border"
                }`}
              >
                {aktiv && <Check className="w-3.5 h-3.5" />}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
