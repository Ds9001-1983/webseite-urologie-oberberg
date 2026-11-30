"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";

const ITEMS = [
  "Vasektomie-Zentrum Oberberg",
  "Termine zeitnah möglich",
  "No-Scalpel-Methode",
  "Ambulant in Wiehl",
] as const;

// Jede Hälfte der Laufschrift wiederholt die Punkte, damit sie auch auf sehr
// breiten Bildschirmen (bis ca. 2.600 px) breiter ist als das Fenster — nur
// dann schließt die Schleife (translateX -50 %) nahtlos.
const REPEAT = 3;

function Sequence() {
  return (
    <span className="flex shrink-0 items-center">
      {Array.from({ length: REPEAT }, (_, r) => (
        <Fragment key={r}>
          {ITEMS.map((item, i) => (
            <span
              key={item}
              className={`flex items-center whitespace-nowrap ${
                i === 0 ? "font-semibold" : "text-white/85"
              }`}
            >
              {item}
              <span className="mx-4 text-primary-light" aria-hidden="true">
                ·
              </span>
            </span>
          ))}
          <span className="flex items-center gap-1.5 whitespace-nowrap font-semibold">
            Mehr erfahren
            <ArrowRight className="w-3.5 h-3.5" />
            <span className="mx-4 text-primary-light">·</span>
          </span>
        </Fragment>
      ))}
    </span>
  );
}

/**
 * Laufschrift „Vasektomie-Zentrum“ ganz oben auf der Startseite.
 * Barrierefreiheit (WCAG 2.2.2): Pause-Knopf, Stopp bei Hover/Fokus,
 * still bei „Bewegung reduzieren“, Screenreader lesen den Text nur einmal.
 */
export default function VasektomieTicker({ collapsed }: { collapsed: boolean }) {
  const [paused, setPaused] = useState(false);

  return (
    <div
      inert={collapsed}
      className={`grid transition-[grid-template-rows] duration-500 ease-out ${
        collapsed ? "grid-rows-[0fr]" : "grid-rows-[1fr]"
      }`}
    >
      <div className="overflow-hidden">
        <div
          data-ticker
          data-paused={paused ? "" : undefined}
          className="flex h-9 items-stretch bg-primary-deep text-white text-xs sm:text-sm"
        >
          <Link
            href="/vasektomie"
            className="ticker-link flex min-w-0 flex-1 items-center overflow-hidden focus-visible:outline-offset-[-3px]"
          >
            <span className="sr-only">
              Vasektomie-Zentrum Oberberg: Termine zeitnah möglich,
              No-Scalpel-Methode, ambulant in Wiehl. Mehr erfahren
            </span>
            <span aria-hidden="true" className="ticker-track flex shrink-0">
              <Sequence />
              <Sequence />
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            aria-label="Laufschrift anhalten"
            className="flex w-10 shrink-0 items-center justify-center border-l border-white/15 bg-primary-deep text-white/85 hover:text-white transition-colors focus-visible:outline-offset-[-3px]"
          >
            {paused ? (
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
