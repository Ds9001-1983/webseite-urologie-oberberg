"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CircleCheck,
  LoaderCircle,
  Phone,
  Send,
  TriangleAlert,
} from "lucide-react";
import AuswahlSchritt from "./AuswahlSchritt";
import Feld, { EINGABE_KLASSE, feldId } from "./Feld";
import KontaktSchritt from "./KontaktSchritt";
import MedikamenteSchritt, { leeresMedikament, type MedikamentEntwurf } from "./MedikamenteSchritt";
import PruefenSchritt from "./PruefenSchritt";
import {
  ANLIEGEN_OPTIONEN,
  BESTAND_OPTIONEN,
  DANKE_REZEPT,
  DANKE_UEBERWEISUNG,
  FOLGEREZEPT_OPTIONEN,
  TEXTE,
  VERSICHERUNG_OPTIONEN,
} from "./texte";
import {
  GRENZEN,
  MELDUNG,
  pruefeKontakt,
  pruefeMedikamente,
  pruefeUeberweisung,
  type Anliegen,
  type Fehler,
  type Kontakt,
  type Versicherung,
} from "@/lib/online-rezeption/validierung";
import { site } from "@/lib/site";

type SchrittId =
  | "anliegen"
  | "bestand"
  | "folgerezept"
  | "versicherung"
  | "medikamente"
  | "ueberweisung-ziel"
  | "beschwerden"
  | "kontakt"
  | "pruefen";
type Stopp = "kein-bestand" | "neues-medikament";
type Status = "bearbeiten" | "senden" | "erfolg" | "fehler";

const FOLGE: Record<Anliegen, SchrittId[]> = {
  rezept: ["bestand", "folgerezept", "versicherung", "medikamente", "kontakt", "pruefen"],
  ueberweisung: ["bestand", "ueberweisung-ziel", "beschwerden", "kontakt", "pruefen"],
};

const LEERER_KONTAKT: Kontakt = {
  fuerAnderePerson: false,
  anfragenderName: "",
  vorname: "",
  nachname: "",
  geburtsdatum: "",
  telefon: "",
  email: "",
  nachricht: "",
};

const KNOPF_PRIMAER =
  "inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3.5 rounded-full text-sm transition-all duration-300 disabled:opacity-60";
const KNOPF_SEKUNDAER =
  "inline-flex items-center justify-center gap-2 border border-border hover:border-primary/50 text-slate-dark font-semibold px-6 py-3.5 rounded-full text-sm transition-all duration-300";

function liesAnliegen(wert: string | null): Anliegen | null {
  return wert === "rezept" || wert === "ueberweisung" ? wert : null;
}

const ohneFoto = (m: MedikamentEntwurf) => ({ name: m.name, packungsgroesse: m.packungsgroesse, anzahl: m.anzahl });

function nur(fehler: Fehler, schluessel: string): Fehler {
  return fehler[schluessel] ? { [schluessel]: fehler[schluessel] } : {};
}

export default function RezeptionFunnel() {
  const params = useSearchParams();
  const startAnliegen = liesAnliegen(params.get("anliegen"));
  const [anliegen, setAnliegen] = useState<Anliegen | null>(startAnliegen);
  const [schritt, setSchritt] = useState<SchrittId>(startAnliegen ? "bestand" : "anliegen");
  const [stopp, setStopp] = useState<Stopp | null>(null);
  const [status, setStatus] = useState<Status>("bearbeiten");
  const [richtung, setRichtung] = useState<"forward" | "back">("forward");
  const [versicherung, setVersicherung] = useState<Versicherung | null>(null);
  const [medikamente, setMedikamente] = useState<MedikamentEntwurf[]>(() => [leeresMedikament()]);
  const [ueberweisungZiel, setUeberweisungZiel] = useState("");
  const [beschwerden, setBeschwerden] = useState("");
  const [kontakt, setKontakt] = useState<Kontakt>(LEERER_KONTAKT);
  const [einwilligung, setEinwilligung] = useState(false);
  const [website, setWebsite] = useState("");
  const [fehler, setFehler] = useState<Fehler>({});
  const gestartetRef = useRef(Date.now());
  const sendetRef = useRef(false);
  const ueberschriftRef = useRef<HTMLHeadingElement>(null);
  const karteRef = useRef<HTMLDivElement>(null);
  const ersterRenderRef = useRef(true);

  // Nach jedem Wechsel: Karte in den Blick holen, Überschrift für Screenreader fokussieren
  useEffect(() => {
    if (ersterRenderRef.current) {
      ersterRenderRef.current = false;
      return;
    }
    if (status === "senden") return; // Fokus bleibt beim Absenden-Knopf
    const karte = karteRef.current;
    if (karte && karte.getBoundingClientRect().top < 0) karte.scrollIntoView({ block: "start" });
    ueberschriftRef.current?.focus({ preventScroll: true });
  }, [schritt, stopp, status]);

  const folge: SchrittId[] = anliegen ? FOLGE[anliegen] : ["anliegen"];
  const index = folge.indexOf(schritt);

  // Zurück-Geste des Browsers bzw. Handys: Ein einzelner Platzhalter-Eintrag im Verlauf fängt sie ab
  // und wirkt wie „Zurück“ im Funnel, statt die Seite samt aller Eingaben zu verlassen.
  // Im Verlauf steht nur eine Markierung, nie Gesundheitsdaten.
  const istStart = (schritt === "anliegen" && !stopp) || status === "erfolg";
  const platzhalterRef = useRef(false);
  const browserZurueckRef = useRef<() => void>(() => {});
  useEffect(() => {
    browserZurueckRef.current = () => {
      if (status === "senden") return;
      if (status === "fehler") {
        setStatus("bearbeiten");
        return;
      }
      zurueck();
    };
  });
  useEffect(() => {
    if (!istStart && !platzhalterRef.current) {
      window.history.pushState({ onlineRezeption: true }, "");
      platzhalterRef.current = true;
    }
  }, [istStart, schritt, stopp, status]);
  useEffect(() => {
    const beiZurueck = () => {
      if (!platzhalterRef.current) return;
      platzhalterRef.current = false;
      browserZurueckRef.current();
    };
    window.addEventListener("popstate", beiZurueck);
    return () => window.removeEventListener("popstate", beiZurueck);
  }, []);

  function gehe(ziel: SchrittId, dir: "forward" | "back") {
    setFehler({});
    setRichtung(dir);
    setSchritt(ziel);
  }
  function weiter() {
    const naechster = folge[index + 1];
    if (naechster) gehe(naechster, "forward");
  }
  function zurueck() {
    if (stopp) {
      setRichtung("back");
      setStopp(null);
      return;
    }
    if (index > 0) gehe(folge[index - 1], "back");
    else {
      setAnliegen(null);
      gehe("anliegen", "back");
    }
  }
  function zeigeFehler(f: Fehler) {
    setFehler(f);
    const erster = Object.keys(f)[0];
    if (erster) requestAnimationFrame(() => document.getElementById(feldId(erster))?.focus());
  }
  function pruefeUndWeiter() {
    let f: Fehler = {};
    if (schritt === "medikamente") f = pruefeMedikamente(medikamente.map(ohneFoto));
    if (schritt === "ueberweisung-ziel") f = nur(pruefeUeberweisung(ueberweisungZiel, beschwerden), "ueberweisungZiel");
    if (schritt === "beschwerden") f = nur(pruefeUeberweisung(ueberweisungZiel, beschwerden), "beschwerden");
    if (schritt === "kontakt") {
      f = pruefeKontakt(kontakt);
      if (!einwilligung) f.einwilligung = MELDUNG.einwilligung;
    }
    if (Object.keys(f).length > 0) {
      zeigeFehler(f);
      return;
    }
    weiter();
  }
  function setFotoFehler(i: number, meldung: string | null) {
    setFehler((alt) => {
      const neu = { ...alt };
      if (meldung) neu[`medikamente.${i}.foto`] = meldung;
      else delete neu[`medikamente.${i}.foto`];
      return neu;
    });
  }

  async function absenden() {
    if (sendetRef.current || !anliegen) return;
    sendetRef.current = true;
    setStatus("senden");
    const basis = { kontakt, einwilligung, website, dauerMs: Date.now() - gestartetRef.current };
    const daten =
      anliegen === "rezept"
        ? { ...basis, anliegen, versicherung, medikamente: medikamente.map(ohneFoto) }
        : { ...basis, anliegen, ueberweisungZiel, beschwerden };
    const form = new FormData();
    form.append("daten", JSON.stringify(daten));
    if (anliegen === "rezept") {
      medikamente.forEach((m, i) => {
        if (m.foto) form.append(`foto-${i}`, m.foto, `foto-${i}.jpg`);
      });
    }
    const abbruch = new AbortController();
    const timer = setTimeout(() => abbruch.abort(), 25000);
    try {
      const res = await fetch("/api/online-rezeption", { method: "POST", body: form, signal: abbruch.signal });
      const antwort = (await res.json().catch(() => null)) as { ok?: boolean } | null;
      setStatus(res.ok && antwort?.ok ? "erfolg" : "fehler");
    } catch {
      setStatus("fehler");
    } finally {
      clearTimeout(timer);
      sendetRef.current = false;
    }
  }

  function inhalt(): ReactNode {
    switch (schritt) {
      case "anliegen":
        return (
          <AuswahlSchritt
            id="anliegen"
            frage="Was möchten Sie anfordern?"
            optionen={ANLIEGEN_OPTIONEN}
            gewaehlt={anliegen}
            onWahl={(wert) => {
              setAnliegen(wert);
              gehe("bestand", "forward");
            }}
            ueberschriftRef={ueberschriftRef}
          />
        );
      case "bestand":
        return (
          <AuswahlSchritt
            id="bestand"
            frage="Waren Sie schon bei uns in Behandlung?"
            optionen={BESTAND_OPTIONEN}
            gewaehlt={null}
            onWahl={(wert) => (wert === "ja" ? weiter() : setStopp("kein-bestand"))}
            ueberschriftRef={ueberschriftRef}
          />
        );
      case "folgerezept":
        return (
          <AuswahlSchritt
            id="folgerezept"
            frage="Wurde Ihnen das Medikament bereits von uns verordnet?"
            optionen={FOLGEREZEPT_OPTIONEN}
            gewaehlt={null}
            onWahl={(wert) => (wert === "ja" ? weiter() : setStopp("neues-medikament"))}
            ueberschriftRef={ueberschriftRef}
          />
        );
      case "versicherung":
        return (
          <AuswahlSchritt
            id="versicherung"
            frage="Wie sind Sie versichert?"
            beschreibung="Davon hängt ab, wie Sie Ihr Rezept bekommen."
            optionen={VERSICHERUNG_OPTIONEN}
            gewaehlt={versicherung}
            onWahl={(wert) => {
              setVersicherung(wert);
              weiter();
            }}
            ueberschriftRef={ueberschriftRef}
          />
        );
      case "medikamente":
        return (
          <Formularschritt titel="Welche Medikamente benötigen Sie?" ueberschriftRef={ueberschriftRef} fehler={fehler} onWeiter={pruefeUndWeiter} onZurueck={zurueck}>
            <MedikamenteSchritt
              medikamente={medikamente}
              setMedikamente={setMedikamente}
              fehler={fehler}
              setFotoFehler={setFotoFehler}
            />
          </Formularschritt>
        );
      case "ueberweisung-ziel":
        return (
          <Formularschritt titel="Welche Überweisung brauchen Sie?" ueberschriftRef={ueberschriftRef} fehler={fehler} onWeiter={pruefeUndWeiter} onZurueck={zurueck}>
            <Feld id="ueberweisungZiel" label="Überweisung zu" pflicht hinweis="z. B. Radiologie, MRT der Prostata" fehler={fehler.ueberweisungZiel}>
              {(aria) => (
                <textarea
                  {...aria}
                  rows={3}
                  maxLength={GRENZEN.ueberweisungZiel}
                  value={ueberweisungZiel}
                  onChange={(e) => setUeberweisungZiel(e.target.value)}
                  className={EINGABE_KLASSE}
                />
              )}
            </Feld>
          </Formularschritt>
        );
      case "beschwerden":
        return (
          <Formularschritt titel="Was ist der Grund für die Überweisung?" ueberschriftRef={ueberschriftRef} fehler={fehler} onWeiter={pruefeUndWeiter} onZurueck={zurueck}>
            <Feld id="beschwerden" label="Grund bzw. Beschwerden" pflicht fehler={fehler.beschwerden}>
              {(aria) => (
                <textarea
                  {...aria}
                  rows={5}
                  maxLength={GRENZEN.beschwerden}
                  value={beschwerden}
                  onChange={(e) => setBeschwerden(e.target.value)}
                  className={EINGABE_KLASSE}
                />
              )}
            </Feld>
          </Formularschritt>
        );
      case "kontakt":
        return (
          <Formularschritt titel="Ihre Angaben" ueberschriftRef={ueberschriftRef} fehler={fehler} onWeiter={pruefeUndWeiter} onZurueck={zurueck}>
            <KontaktSchritt
              kontakt={kontakt}
              setKontakt={setKontakt}
              einwilligung={einwilligung}
              setEinwilligung={setEinwilligung}
              website={website}
              setWebsite={setWebsite}
              fehler={fehler}
            />
          </Formularschritt>
        );
      case "pruefen":
        return (
          <>
            <h2 ref={ueberschriftRef} tabIndex={-1} className="font-heading text-xl sm:text-2xl text-slate-dark mb-6 outline-none">
              Bitte prüfen Sie Ihre Angaben
            </h2>
            {anliegen && (
              <PruefenSchritt
                anliegen={anliegen}
                versicherung={versicherung}
                medikamente={medikamente}
                ueberweisungZiel={ueberweisungZiel}
                beschwerden={beschwerden}
                kontakt={kontakt}
                onAendern={(ziel) => gehe(ziel, "back")}
              />
            )}
            <div className="mt-8 flex items-center justify-between gap-3">
              <ZurueckKnopf onClick={zurueck} />
              <button
                type="button"
                onClick={() => void absenden()}
                disabled={status === "senden"}
                aria-busy={status === "senden"}
                className={KNOPF_PRIMAER}
              >
                {status === "senden" ? (
                  <>
                    <LoaderCircle className="w-4 h-4 animate-spin" aria-hidden="true" /> Wird gesendet …
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" aria-hidden="true" /> Anfrage absenden
                  </>
                )}
              </button>
            </div>
          </>
        );
    }
  }

  const stoppText = stopp === "kein-bestand" ? TEXTE.stoppKeinBestand : TEXTE.stoppNeuesMedikament;
  const ansichtsSchluessel = status === "erfolg" || status === "fehler" ? status : `${schritt}-${stopp ?? ""}`;

  return (
    <div className="max-w-xl mx-auto px-5 sm:px-8">
      <div
        ref={karteRef}
        className="bg-white rounded-3xl border border-border-light shadow-[0_20px_60px_-15px_rgba(18,51,47,0.15)] p-6 sm:p-10 scroll-mt-24"
      >
        <div className="flex items-center justify-between gap-4 mb-6">
          <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary-dark text-xs font-semibold rounded-full px-3 py-1.5">
            {anliegen === "rezept" ? "Rezept anfordern" : anliegen === "ueberweisung" ? "Überweisung anfordern" : "Online-Rezeption"}
          </span>
          {anliegen && !stopp && status !== "erfolg" && status !== "fehler" && (
            <span className="text-muted text-xs font-medium shrink-0">
              Schritt {index + 1} von {folge.length}
            </span>
          )}
        </div>

        <div key={ansichtsSchluessel} data-dir={richtung} className="funnel-step">
          {status === "erfolg" ? (
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-6">
                <CircleCheck className="w-8 h-8 text-emerald-600" aria-hidden="true" />
              </div>
              <h2 ref={ueberschriftRef} tabIndex={-1} className="font-heading text-2xl text-slate-dark mb-3 outline-none">
                Vielen Dank! Ihre Anfrage ist bei uns eingegangen.
              </h2>
              <p className="text-slate leading-relaxed mb-4">
                {anliegen === "rezept" && versicherung ? DANKE_REZEPT[versicherung] : DANKE_UEBERWEISUNG}
              </p>
              <p className="text-muted text-sm leading-relaxed mb-8">
                Sie erhalten zusätzlich eine kurze Bestätigung per E-Mail. Bei Rückfragen melden wir uns telefonisch.
              </p>
              <Link href="/" className={KNOPF_SEKUNDAER}>
                Zur Startseite
              </Link>
            </div>
          ) : status === "fehler" ? (
            <div className="text-center py-4">
              <h2 ref={ueberschriftRef} tabIndex={-1} className="font-heading text-2xl text-slate-dark mb-3 outline-none">
                {TEXTE.sendeFehler.titel}
              </h2>
              <p className="text-muted leading-relaxed mb-8">{TEXTE.sendeFehler.text}</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button type="button" onClick={() => setStatus("bearbeiten")} className={KNOPF_PRIMAER}>
                  Nochmal versuchen
                </button>
                <a href={site.phoneHref} className={KNOPF_SEKUNDAER}>
                  <Phone className="w-4 h-4" aria-hidden="true" /> {site.phoneDisplay}
                </a>
              </div>
            </div>
          ) : stopp ? (
            <div className="py-2">
              <h2 ref={ueberschriftRef} tabIndex={-1} className="font-heading text-xl sm:text-2xl text-slate-dark mb-3 outline-none">
                {stoppText.titel}
              </h2>
              <p className="text-muted leading-relaxed mb-8">{stoppText.text}</p>
              <div className="flex flex-col sm:flex-row gap-3">
                <a href={site.phoneHref} className={KNOPF_PRIMAER}>
                  <Phone className="w-4 h-4" aria-hidden="true" /> {site.phoneDisplay}
                </a>
                <a href={site.doctolibUrl} target="_blank" rel="noopener noreferrer" className={KNOPF_SEKUNDAER}>
                  <CalendarCheck className="w-4 h-4" aria-hidden="true" /> Termin online buchen
                  <span className="sr-only"> (öffnet in neuem Tab)</span>
                </a>
              </div>
              <div className="mt-8">
                <ZurueckKnopf onClick={zurueck} />
              </div>
            </div>
          ) : (
            <>
              {inhalt()}
              {schritt !== "anliegen" && schritt !== "pruefen" && ["bestand", "folgerezept", "versicherung"].includes(schritt) && (
                <div className="mt-8">
                  <ZurueckKnopf onClick={zurueck} />
                </div>
              )}
            </>
          )}
        </div>

        {status !== "erfolg" && (
          <p className="mt-8 flex items-start gap-2 text-xs text-muted leading-relaxed">
            <TriangleAlert className="w-4 h-4 shrink-0 text-amber-600" aria-hidden="true" />
            {TEXTE.notfall}
          </p>
        )}
      </div>
    </div>
  );
}

function ZurueckKnopf({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1.5 text-muted hover:text-slate-dark text-sm font-medium">
      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
      Zurück
    </button>
  );
}

function Formularschritt({
  titel,
  ueberschriftRef,
  fehler,
  onWeiter,
  onZurueck,
  children,
}: {
  titel: string;
  ueberschriftRef: RefObject<HTMLHeadingElement | null>;
  fehler: Fehler;
  onWeiter: () => void;
  onZurueck: () => void;
  children: ReactNode;
}) {
  const anzahl = Object.keys(fehler).filter((k) => !k.endsWith(".foto")).length;
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onWeiter();
      }}
      className="flex flex-col"
    >
      <h2 ref={ueberschriftRef} tabIndex={-1} className="font-heading text-xl sm:text-2xl text-slate-dark mb-6 outline-none">
        {titel}
      </h2>
      <p aria-live="polite" className="sr-only">
        {anzahl > 0 ? `Bitte prüfen Sie ${anzahl === 1 ? "das markierte Feld" : `die ${anzahl} markierten Felder`}.` : ""}
      </p>
      {children}
      <div className="mt-8 flex items-center justify-between gap-3">
        <ZurueckKnopf onClick={onZurueck} />
        <button type="submit" className={KNOPF_PRIMAER}>
          Weiter <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
