import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import OnlineRezeptionTeaser from "@/components/OnlineRezeptionTeaser";
import About from "@/components/About";
import Team from "@/components/Team";
import Services from "@/components/Services";
import Hours from "@/components/Hours";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import ScrollFX from "@/components/ScrollFX";
import { UmzugLeiste } from "@/components/Umzug";
import { openingHoursSpec, phoneE164, praxisAdresse, site, type Adresse } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: "Urologie Oberberg – Urologische Gemeinschaftspraxis Wiehl",
    description:
      "Kinderurologie, Urologie der Frau, Männergesundheit, Diagnostik und ambulante Operationen in Wiehl.",
    url: "/",
  },
};

const physicianJsonLd = (adresse: Adresse) => ({
  "@context": "https://schema.org",
  "@type": "Physician",
  name: site.legalName,
  url: site.url,
  image: `${site.url}/images/aerzte-gulans-antonyan-full.jpg`,
  telephone: phoneE164,
  email: site.email,
  medicalSpecialty: "Urologic",
  address: {
    "@type": "PostalAddress",
    streetAddress: adresse.street,
    postalCode: adresse.zip,
    addressLocality: adresse.city,
    addressCountry: "DE",
  },
  openingHoursSpecification: openingHoursSpec.map((spec) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: [...spec.days],
    opens: spec.opens,
    closes: spec.closes,
  })),
});

export default function Home() {
  return (
    <>
      <Navbar hinweis={<UmzugLeiste href="#umzug" />} />
      <main id="main">
        <Hero />
        <OnlineRezeptionTeaser />
        <About />
        <Team />
        <Services />
        <Hours />
        {/* Karriere-Sektion deaktiviert (Kundenwunsch 30.11.2026). Reaktivieren: Import von
            Karriere zurück, <Karriere /> hier einsetzen, Nav-Eintrag in src/lib/site.ts ergänzen. */}
        <Contact />
      </main>
      <Footer />
      <ScrollFX />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(physicianJsonLd(praxisAdresse())) }}
      />
    </>
  );
}
