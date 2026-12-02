import Link from "next/link";
import { ArrowRight, FileText, Phone, Pill } from "lucide-react";
import { onlineRezeption, site } from "@/lib/site";

const KARTEN = [
  {
    href: "/online-rezeption?anliegen=rezept",
    Icon: Pill,
    titel: "Rezept anfordern",
    text: "Folgerezept für ein Medikament, das wir Ihnen bereits verordnet haben.",
  },
  {
    href: "/online-rezeption?anliegen=ueberweisung",
    Icon: FileText,
    titel: "Überweisung anfordern",
    text: "Überweisung zu einer Fachpraxis oder Klinik, z. B. zur Radiologie.",
  },
] as const;

export default function OnlineRezeptionTeaser() {
  return (
    <section id="online-rezeption" aria-labelledby="online-rezeption-titel" className="py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
        <div data-reveal>
          <span className="inline-block text-primary-dark text-sm font-semibold tracking-wider uppercase mb-4">
            Online-Rezeption
          </span>
          <h2 id="online-rezeption-titel" className="font-heading text-3xl sm:text-4xl text-slate-dark leading-tight mb-4">
            Rezept oder Überweisung online anfordern
          </h2>
          <p className="text-muted leading-relaxed">
            Folgerezept oder Überweisung bequem online anfordern – für Patientinnen und Patienten, die bereits bei uns
            in Behandlung sind.
          </p>
        </div>
        {onlineRezeption.aktiv ? (
          <div data-stagger className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {KARTEN.map(({ href, Icon, titel, text }) => (
              <Link
                key={href}
                href={href}
                className="group card-hover flex flex-col rounded-3xl border border-border bg-cloud p-7 hover:border-primary/30"
              >
                <span className="w-12 h-12 rounded-2xl bg-sky group-hover:bg-primary flex items-center justify-center mb-5 transition-colors duration-300">
                  <Icon className="w-5 h-5 text-primary group-hover:text-white transition-colors duration-300" aria-hidden="true" />
                </span>
                <span className="font-heading text-xl text-slate-dark mb-2">{titel}</span>
                <span className="text-muted text-sm leading-relaxed mb-6">{text}</span>
                <span className="mt-auto inline-flex items-center gap-1.5 text-primary-dark text-sm font-semibold">
                  Jetzt anfordern
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="lg:col-span-2 rounded-3xl bg-sky p-7">
            <p className="font-semibold text-slate-dark mb-2">
              {onlineRezeption.pausenhinweis || "Die Online-Rezeption ist derzeit pausiert."}
            </p>
            <p className="text-slate text-sm mb-4">Bitte rufen Sie uns an.</p>
            <a href={site.phoneHref} className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3 rounded-full text-sm">
              <Phone className="w-4 h-4" aria-hidden="true" /> {site.phoneDisplay}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
