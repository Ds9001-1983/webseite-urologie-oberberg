import type { Metadata } from "next";
import { Suspense } from "react";
import { Phone } from "lucide-react";
import SubpageHeader from "@/components/SubpageHeader";
import SubpageFooter from "@/components/SubpageFooter";
import RezeptionFunnel from "@/components/online-rezeption/RezeptionFunnel";
import { TEXTE } from "@/components/online-rezeption/texte";
import { onlineRezeption, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Online-Rezeption – Rezept oder Überweisung anfordern",
  description:
    "Folgerezept oder Überweisung online anfordern – für Patientinnen und Patienten der Urologie Oberberg in Wiehl, die bereits bei uns in Behandlung sind.",
  alternates: { canonical: "/online-rezeption" },
};

export default function OnlineRezeptionPage() {
  return (
    <>
      <SubpageHeader />
      <main id="main" className="bg-cloud pb-20">
        <section className="bg-primary-deep pt-14 pb-24">
          <div className="max-w-xl mx-auto px-5 sm:px-8">
            <h1 className="font-heading text-3xl sm:text-4xl text-white leading-tight mb-3">Online-Rezeption</h1>
            <p className="text-white/80 leading-relaxed">
              Folgerezept oder Überweisung bequem online anfordern – für Patientinnen und Patienten, die bereits bei
              uns in Behandlung sind.
            </p>
          </div>
        </section>
        <div className="-mt-14">
          {onlineRezeption.aktiv ? (
            <Suspense fallback={<div className="max-w-xl mx-auto px-5 sm:px-8"><div className="bg-white rounded-3xl border border-border-light p-10 text-muted text-sm">Wird geladen …</div></div>}>
              <RezeptionFunnel />
            </Suspense>
          ) : (
            <div className="max-w-xl mx-auto px-5 sm:px-8">
              <div className="bg-white rounded-3xl border border-border-light p-6 sm:p-10">
                <h2 className="font-heading text-2xl text-slate-dark mb-3">
                  {onlineRezeption.pausenhinweis || TEXTE.pausiert}
                </h2>
                <p className="text-muted leading-relaxed mb-6">Bitte rufen Sie uns an.</p>
                <a
                  href={site.phoneHref}
                  className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3.5 rounded-full text-sm"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" /> {site.phoneDisplay}
                </a>
              </div>
            </div>
          )}
        </div>
      </main>
      <SubpageFooter />
    </>
  );
}
