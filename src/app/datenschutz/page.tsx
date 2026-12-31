import Link from "next/link";
import type { Metadata } from "next";
import { NeueAdresseAb } from "@/components/Umzug";
import { LogoLockup } from "@/components/Logo";
import { praxisAdresse, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Datenschutz",
  alternates: { canonical: "/datenschutz" },
};

export default function Datenschutz() {
  const adresse = praxisAdresse();
  return (
    <div className="min-h-screen bg-cloud">
      {/* Header */}
      <div className="bg-primary-deep py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 flex flex-col items-center text-center">
          <Link href="/" aria-label="Zur Startseite">
            <LogoLockup
              markClassName="text-primary-light"
              primaryTextClassName="text-white"
              secondaryTextClassName="text-primary-light"
            />
          </Link>
          <h1 className="font-heading text-3xl sm:text-4xl text-white mt-6">
            Datenschutzerklärung
          </h1>
        </div>
      </div>

      {/* Content */}
      <main id="main" className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="prose prose-sm max-w-none text-slate space-y-8">
          <section>
            <h2 className="font-heading text-xl text-slate-dark mb-3">
              1. Datenschutz auf einen Blick
            </h2>
            <h3 className="font-semibold text-slate-dark text-sm mb-2">
              Allgemeine Hinweise
            </h3>
            <p className="text-muted leading-relaxed text-sm">
              Die folgenden Hinweise geben einen einfachen Überblick darüber,
              was mit Ihren personenbezogenen Daten passiert, wenn Sie unsere
              Website besuchen. Personenbezogene Daten sind alle Daten, mit
              denen Sie persönlich identifiziert werden können.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl text-slate-dark mb-3">
              2. Verantwortliche Stelle
            </h2>
            <p className="text-muted leading-relaxed text-sm">
              Verantwortlich für die Datenverarbeitung auf dieser Website ist:
            </p>
            <p className="text-muted leading-relaxed text-sm mt-2">
              {site.legalName}
              <br />
              {adresse.zusatz && (
                <>
                  {adresse.zusatz}
                  <br />
                </>
              )}
              {adresse.street}
              <br />
              {adresse.zip} {adresse.city}
              <NeueAdresseAb />
              <br />
              Telefon: {site.phoneDisplay}
              <br />
              E-Mail: {site.email}
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl text-slate-dark mb-3">
              3. Datenerfassung auf unserer Website
            </h2>
            <h3 className="font-semibold text-slate-dark text-sm mb-2">
              Hosting
            </h3>
            <p className="text-muted leading-relaxed text-sm">
              Diese Website wird bei der Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, USA,
              betrieben. Beim Aufruf der Website verarbeitet Vercel technisch notwendige Daten (u.&nbsp;a.
              IP-Adresse, Zeitpunkt und aufgerufene Seite), um die Website auszuliefern. Rechtsgrundlage ist
              unser berechtigtes Interesse an einer sicheren und zuverlässigen Bereitstellung (Art. 6 Abs. 1
              lit. f DSGVO). Mit Vercel besteht ein Vertrag zur Auftragsverarbeitung (Art. 28 DSGVO).
              Übermittlungen in die USA stützen sich auf den Angemessenheitsbeschluss der EU-Kommission zum
              EU-U.S. Data Privacy Framework sowie auf Standardvertragsklauseln.
            </p>

            <h3
              id="online-rezeption"
              className="font-semibold text-slate-dark text-sm mb-2 mt-4 scroll-mt-24"
            >
              Online-Rezeption (Rezept und Überweisung anfordern)
            </h3>
            <p className="text-muted leading-relaxed text-sm">
              Über unsere Online-Rezeption können Patientinnen und Patienten, die bereits bei uns in
              Behandlung sind, ein Folgerezept oder eine Überweisung anfordern. Dabei verarbeiten wir die
              Angaben aus dem Formular: Name, Geburtsdatum, Telefonnummer, E-Mail-Adresse, gegebenenfalls den
              Namen der anfragenden Person, die Versicherungsart, die gewünschten Medikamente bzw. die
              gewünschte Überweisung mit Grund oder Beschwerden, eine freiwillige Nachricht sowie freiwillig
              hochgeladene Fotos. Dazu gehören Gesundheitsdaten im Sinne von Art. 9 DSGVO.
            </p>
            <p className="text-muted leading-relaxed text-sm mt-2">
              Rechtsgrundlage ist Ihre ausdrückliche Einwilligung (Art. 9 Abs. 2 lit. a DSGVO) sowie die
              Erforderlichkeit für Ihre ärztliche Versorgung (Art. 9 Abs. 2 lit. h DSGVO i.&nbsp;V.&nbsp;m.
              § 22 Abs. 1 Nr. 1 lit. b BDSG).
            </p>
            <p className="text-muted leading-relaxed text-sm mt-2">
              Ihre Angaben werden verschlüsselt (HTTPS) an unseren Webserver übertragen, dort nicht
              gespeichert, sondern unmittelbar über eine verschlüsselte Verbindung als E-Mail an das Postfach
              unserer Praxis weitergeleitet. Die Weiterleitung erfolgt über Server der Vercel Inc. in
              Frankfurt am Main; das Praxispostfach betreibt die Alfahosting GmbH, Edmund-von-Lippmann-Straße 13-15,
              06112 Halle (Saale). Mit beiden Dienstleistern bestehen Verträge zur Auftragsverarbeitung (Art. 28 DSGVO).
              Fotos werden bereits auf Ihrem Gerät verkleinert; dabei werden eingebettete Zusatzdaten wie der
              Aufnahmeort entfernt.
            </p>
            <p className="text-muted leading-relaxed text-sm mt-2">
              An die angegebene E-Mail-Adresse senden wir eine kurze Eingangsbestätigung ohne medizinische
              Inhalte. In der Praxis wird Ihre Anfrage wie andere Behandlungsunterlagen behandelt und nach der
              ärztlichen Dokumentationspflicht aufbewahrt (§ 630f BGB). Ihre Einwilligung können Sie jederzeit
              mit Wirkung für die Zukunft widerrufen, z.&nbsp;B. per E-Mail an {site.email} oder telefonisch
              unter {site.phoneDisplay}.
            </p>

            <h3 className="font-semibold text-slate-dark text-sm mb-2 mt-4">
              Online-Bewerbungsformular
            </h3>
            <p className="text-muted leading-relaxed text-sm">
              Wenn Sie sich über unser Online-Bewerbungsformular bewerben,
              verarbeiten wir die von Ihnen angegebenen Daten (z.&nbsp;B. Name,
              Telefonnummer, E-Mail-Adresse sowie Ihre Angaben zu Position,
              Berufserfahrung und Verfügbarkeit) ausschließlich zur Bearbeitung
              Ihrer Bewerbung. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO
              i.&nbsp;V.&nbsp;m. § 26 BDSG (Anbahnung eines
              Beschäftigungsverhältnisses) sowie Ihre Einwilligung (Art. 6
              Abs. 1 lit. a DSGVO). Ihre Bewerbungsdaten werden vertraulich
              behandelt und gelöscht, sobald sie für das Bewerbungsverfahren
              nicht mehr erforderlich sind, spätestens jedoch sechs Monate nach
              Abschluss des Verfahrens, sofern keine gesetzlichen
              Aufbewahrungspflichten bestehen. Zur technischen Bearbeitung
              können wir uns eines Dienstleisters (Auftragsverarbeiter im
              Sinne von Art. 28 DSGVO) bedienen, mit dem ein entsprechender
              Vertrag besteht; eine Weitergabe an sonstige Dritte findet nicht
              statt.
            </p>

            <h3 className="font-semibold text-slate-dark text-sm mb-2 mt-4">
              Server-Log-Dateien
            </h3>
            <p className="text-muted leading-relaxed text-sm">
              Der Provider der Seiten erhebt und speichert automatisch
              Informationen in sogenannten Server-Log-Dateien, die Ihr Browser
              automatisch an uns übermittelt. Dies sind: Browsertyp und
              Browserversion, verwendetes Betriebssystem, Referrer URL, Hostname
              des zugreifenden Rechners, Uhrzeit der Serveranfrage und
              IP-Adresse.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl text-slate-dark mb-3">
              4. Ihre Rechte
            </h2>
            <p className="text-muted leading-relaxed text-sm">
              Sie haben jederzeit das Recht unentgeltlich Auskunft über Herkunft,
              Empfänger und Zweck Ihrer gespeicherten personenbezogenen Daten zu
              erhalten. Sie haben außerdem das Recht, die Berichtigung, Sperrung
              oder Löschung dieser Daten zu verlangen. Hierzu sowie zu weiteren
              Fragen zum Thema Datenschutz können Sie sich jederzeit unter der
              im Impressum angegebenen Adresse an uns wenden. Des Weiteren steht
              Ihnen ein Beschwerderecht bei der zuständigen Aufsichtsbehörde zu.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl text-slate-dark mb-3">
              5. SSL-Verschlüsselung
            </h2>
            <p className="text-muted leading-relaxed text-sm">
              Diese Seite nutzt aus Sicherheitsgründen und zum Schutz der
              Übertragung vertraulicher Inhalte eine SSL-Verschlüsselung. Eine
              verschlüsselte Verbindung erkennen Sie daran, dass die
              Adresszeile des Browsers von &quot;http://&quot; auf
              &quot;https://&quot; wechselt und an dem Schloss-Symbol in Ihrer
              Browserzeile.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl text-slate-dark mb-3">
              6. Cookies
            </h2>
            <p className="text-muted leading-relaxed text-sm">
              Diese Website verwendet keine Tracking-Cookies. Es werden
              lediglich technisch notwendige Cookies eingesetzt, die für den
              Betrieb der Website erforderlich sind.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-border">
          <Link
            href="/"
            className="text-primary hover:text-primary-dark text-sm transition-colors"
          >
            ← Zurück zur Startseite
          </Link>
        </div>
      </main>
    </div>
  );
}
