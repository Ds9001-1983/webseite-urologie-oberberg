import Link from "next/link";
import { site } from "@/lib/site";

// Mini-Footer für Unterseiten (Bewerbung, Vasektomie) — bewusst ohne die
// Section-Anker der Startseite, die dort ins Leere laufen würden.
export default function SubpageFooter() {
  return (
    <footer className="bg-primary-deep py-10">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/70 text-xs text-center sm:text-left">
            {site.legalName} · {site.address.street} · {site.address.zip}{" "}
            {site.address.city}
          </p>
          <div className="flex items-center gap-5 text-xs">
            <Link
              href="/impressum"
              className="text-white/70 hover:text-white transition-colors"
            >
              Impressum
            </Link>
            <Link
              href="/datenschutz"
              className="text-white/70 hover:text-white transition-colors"
            >
              Datenschutz
            </Link>
            <Link
              href="/barrierefreiheit"
              className="text-white/70 hover:text-white transition-colors"
            >
              Barrierefreiheit
            </Link>
            <Link
              href="/"
              className="text-white/70 hover:text-white transition-colors"
            >
              Zur Startseite
            </Link>
          </div>
        </div>
        {/* Transparenzhinweis KI-Bilder (EU AI Act Art. 50) */}
        <p className="text-white/70 text-[11px] text-center sm:text-left">
          Einzelne Bilder auf dieser Website sind Symbolbilder und wurden mit
          Unterstützung künstlicher Intelligenz erstellt.
        </p>
      </div>
    </footer>
  );
}
