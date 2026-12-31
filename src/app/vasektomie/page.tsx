import type { Metadata } from "next";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  ChevronDown,
  Clock,
  Euro,
  HeartHandshake,
  Hospital,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import SubpageHeader from "@/components/SubpageHeader";
import SubpageFooter from "@/components/SubpageFooter";
import { facts, faqs, steps, unchanged } from "@/components/vasektomie/content";
import { NeueAdresseAb } from "@/components/Umzug";
import { adresseEinzeilig, openingHours, phoneE164, praxisAdresse, site, type Adresse } from "@/lib/site";

const description =
  "Vasektomie (Sterilisation beim Mann) im Vasektomie-Zentrum Oberberg in Wiehl: persönliche Beratung, ambulanter Eingriff in örtlicher Betäubung mit der No-Scalpel-Methode. Termine zeitnah möglich.";

export const metadata: Metadata = {
  title: "Vasektomie Oberberg – ambulant in Wiehl",
  description,
  alternates: { canonical: "/vasektomie" },
  openGraph: {
    title: "Vasektomie-Zentrum Oberberg – Urologie Oberberg, Wiehl",
    description,
    url: "/vasektomie",
  },
};

const mailHref = `mailto:${site.vasektomieEmail}?subject=${encodeURIComponent(
  "Anfrage Vasektomie"
)}`;

const factIcons = [Hospital, ShieldCheck, HeartHandshake] as const;

const jsonLd = (adresse: Adresse) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "MedicalWebPage",
      "@id": `${site.url}/vasektomie#seite`,
      url: `${site.url}/vasektomie`,
      name: "Vasektomie-Zentrum Oberberg",
      description,
      inLanguage: "de",
      about: {
        "@type": "MedicalProcedure",
        name: "Vasektomie",
        alternateName: ["Sterilisation beim Mann", "No-Scalpel-Vasektomie"],
        procedureType: "https://schema.org/SurgicalProcedure",
        bodyLocation: "Samenleiter",
      },
      provider: {
        "@type": "Physician",
        name: site.legalName,
        url: site.url,
        telephone: phoneE164,
        email: site.vasektomieEmail,
        address: {
          "@type": "PostalAddress",
          streetAddress: adresse.street,
          postalCode: adresse.zip,
          addressLocality: adresse.city,
          addressCountry: "DE",
        },
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: { "@type": "Answer", text: faq.a },
      })),
    },
  ],
});

export default function VasektomiePage() {
  const adresse = praxisAdresse();
  return (
    <>
      <SubpageHeader />
      <main id="main">
        {/* Einstieg */}
        <section className="relative overflow-hidden bg-primary-deep">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary/20 blob-shape blur-3xl" />
          <div className="relative max-w-5xl mx-auto px-5 sm:px-8 py-20 lg:py-28">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 mb-8">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-white/90 text-sm font-medium">
                Termine zeitnah möglich
              </span>
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.1] mb-6">
              Vasektomie-Zentrum Oberberg
            </h1>
            <p className="text-white/80 text-lg sm:text-xl max-w-2xl leading-relaxed mb-4">
              Die Vasektomie ist eine zuverlässige und dauerhafte
              Verhütungsmethode für Männer. Wir beraten Sie persönlich und
              führen den Eingriff ambulant in unserer Praxis in Wiehl durch –
              mit der No-Scalpel-Methode.
            </p>
            <p className="text-white/70 text-sm mb-10">
              {site.doctors.join(" & ")} · Fachärzte für Urologie
            </p>
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <a
                href={mailHref}
                className="group flex items-center gap-3 bg-white text-primary-deep font-semibold px-7 py-4 rounded-full text-sm transition-all duration-300 hover:shadow-2xl hover:shadow-white/20 hover:scale-[1.02]"
              >
                <Mail className="w-4 h-4" />
                Per E-Mail anfragen
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
              <a
                href={site.phoneHref}
                className="flex items-center gap-2 text-white/90 hover:text-white font-medium px-7 py-4 rounded-full text-sm border border-white/20 hover:border-white/40 transition-all duration-300"
              >
                <Phone className="w-4 h-4" />
                {site.phoneDisplay}
              </a>
            </div>
          </div>
        </section>

        {/* Auf einen Blick */}
        <section className="py-16 lg:py-20 bg-white">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <h2 className="sr-only">Auf einen Blick</h2>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {facts.map((fact, i) => {
                const Icon = factIcons[i];
                return (
                  <li
                    key={fact.title}
                    className="bg-cloud rounded-2xl border border-border-light p-6"
                  >
                    <div className="w-11 h-11 rounded-xl bg-sky flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5 text-primary" aria-hidden="true" />
                    </div>
                    <h3 className="font-semibold text-slate-dark mb-2">
                      {fact.title}
                    </h3>
                    <p className="text-muted text-sm leading-relaxed">
                      {fact.text}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Was ist eine Vasektomie? */}
        <section className="pb-16 lg:pb-24 bg-white">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-16">
            <div className="lg:col-span-3">
              <span className="inline-block text-primary-dark text-sm font-semibold tracking-wider uppercase mb-4">
                Sterilisation beim Mann
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl text-slate-dark leading-tight mb-6">
                Was ist eine Vasektomie?
              </h2>
              <div className="space-y-4 text-slate leading-relaxed">
                <p>
                  Bei der Vasektomie werden die beiden Samenleiter durchtrennt
                  und verschlossen. Danach gelangen keine Samenzellen mehr in
                  die Samenflüssigkeit. Die Methode ist für Männer gedacht,
                  deren Familienplanung abgeschlossen ist.
                </p>
                <p>
                  Bei der No-Scalpel-Methode erreichen wir die Samenleiter
                  über eine sehr kleine Öffnung der Haut statt über einen
                  Schnitt. Die Öffnung heilt in der Regel ohne Naht.
                </p>
              </div>
            </div>
            <div className="lg:col-span-2">
              <div className="bg-sky rounded-2xl p-6 sm:p-8">
                <h3 className="font-semibold text-slate-dark mb-4">
                  Das bleibt unverändert
                </h3>
                <ul className="space-y-3">
                  {unchanged.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-slate text-sm">
                      <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Ablauf */}
        <section className="py-16 lg:py-24 bg-cloud">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <div className="text-center mb-12">
              <span className="inline-block text-primary-dark text-sm font-semibold tracking-wider uppercase mb-4">
                Ablauf
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl text-slate-dark leading-tight">
                In vier Schritten zur Vasektomie
              </h2>
            </div>
            <ol className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {steps.map((step, i) => (
                <li
                  key={step.title}
                  className="bg-white rounded-2xl border border-border-light p-6 flex gap-5"
                >
                  <span
                    className="w-10 h-10 rounded-full bg-primary-deep text-white font-semibold flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold text-slate-dark mb-2">
                      <span className="sr-only">Schritt {i + 1}: </span>
                      {step.title}
                    </h3>
                    <p className="text-muted text-sm leading-relaxed">
                      {step.text}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Kosten */}
        <section className="pt-16 lg:pt-20 bg-white">
          <div className="max-w-3xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col sm:flex-row gap-6 items-start bg-cloud rounded-2xl border border-border-light p-6 sm:p-8">
              <div className="w-11 h-11 rounded-xl bg-sky flex items-center justify-center shrink-0">
                <Euro className="w-5 h-5 text-primary" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-heading text-2xl sm:text-3xl text-slate-dark mb-3">
                  Kosten
                </h2>
                <p className="text-slate leading-relaxed">
                  Die Vasektomie zur Verhütung ist eine Selbstzahlerleistung;
                  die gesetzlichen Krankenkassen übernehmen die Kosten nicht.
                  Die genauen Kosten nennen wir Ihnen im Beratungsgespräch.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Häufige Fragen */}
        <section className="py-16 lg:py-24 bg-white">
          <div className="max-w-3xl mx-auto px-5 sm:px-8">
            <div className="text-center mb-12">
              <span className="inline-block text-primary-dark text-sm font-semibold tracking-wider uppercase mb-4">
                FAQ
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl text-slate-dark leading-tight">
                Häufige Fragen zur Vasektomie
              </h2>
            </div>
            <div className="space-y-3">
              {faqs.map((faq) => (
                <details
                  key={faq.q}
                  className="group bg-cloud rounded-2xl border border-border-light overflow-hidden"
                >
                  <summary className="flex items-center justify-between gap-4 cursor-pointer list-none p-5 sm:p-6 font-semibold text-slate-dark text-sm sm:text-base [&::-webkit-details-marker]:hidden">
                    {faq.q}
                    <ChevronDown className="w-5 h-5 text-muted shrink-0 transition-transform duration-300 group-open:rotate-180" />
                  </summary>
                  <p className="px-5 sm:px-6 pb-5 sm:pb-6 text-muted text-sm leading-relaxed">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Kontakt */}
        <section className="py-16 lg:py-24 bg-primary-deep">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="font-heading text-3xl sm:text-4xl text-white leading-tight mb-4">
                Beratungstermin vereinbaren
              </h2>
              <p className="text-white/80 leading-relaxed mb-8">
                Schreiben Sie uns eine kurze E-Mail oder rufen Sie an. Wir
                melden uns und vereinbaren ein persönliches Vorgespräch.
              </p>
              <div className="flex flex-col sm:flex-row items-start gap-4">
                <a
                  href={mailHref}
                  className="group flex items-center gap-3 bg-white text-primary-deep font-semibold px-7 py-4 rounded-full text-sm transition-all duration-300 hover:shadow-2xl hover:shadow-white/20 hover:scale-[1.02]"
                >
                  <Mail className="w-4 h-4" />
                  Per E-Mail anfragen
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </a>
                <a
                  href={site.doctolibUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-white/90 hover:text-white font-medium px-7 py-4 rounded-full text-sm border border-white/20 hover:border-white/40 transition-all duration-300"
                >
                  <CalendarCheck className="w-4 h-4" />
                  Termin online buchen
                  <span className="sr-only"> (öffnet in neuem Tab)</span>
                </a>
              </div>
            </div>
            <div className="bg-white/5 border border-white/15 rounded-2xl p-6 sm:p-8">
              <p className="flex items-center gap-2 text-white font-semibold mb-4">
                <Clock className="w-4 h-4 text-primary-light" aria-hidden="true" />
                Sprechzeiten
              </p>
              <dl className="space-y-2 text-sm mb-6">
                {openingHours.map((row) => (
                  <div key={row.day} className="flex justify-between gap-4">
                    <dt className="text-white/70">{row.day}</dt>
                    <dd className="text-white">{row.time}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-4">
                  <dt className="text-white/70">und</dt>
                  <dd className="text-white">nach Vereinbarung</dd>
                </div>
              </dl>
              <p className="text-white/70 text-sm leading-relaxed">
                {site.legalName}
                <br />
                {adresseEinzeilig(adresse)}
                <NeueAdresseAb />
                <a href={site.phoneHref} className="text-white underline underline-offset-4 hover:text-primary-light">
                  {site.phoneDisplay}
                </a>
                <br />
                <a href={mailHref} className="text-white underline underline-offset-4 hover:text-primary-light break-all">
                  {site.vasektomieEmail}
                </a>
              </p>
            </div>
          </div>
        </section>
      </main>
      <SubpageFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(adresse)) }}
      />
    </>
  );
}
