"use client";

import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { Camera, Plus, Trash2 } from "lucide-react";
import Feld, { EINGABE_KLASSE } from "./Feld";
import { verkleinereFoto } from "./foto";
import { TEXTE } from "./texte";
import { GRENZEN, type Fehler, type Medikament } from "@/lib/online-rezeption/validierung";

export interface MedikamentEntwurf extends Medikament {
  foto: Blob | null;
  vorschau: string | null;
}

export function leeresMedikament(): MedikamentEntwurf {
  return { name: "", packungsgroesse: "", anzahl: 1, foto: null, vorschau: null };
}

export default function MedikamenteSchritt({
  medikamente,
  setMedikamente,
  fehler,
  setFotoFehler,
}: {
  medikamente: MedikamentEntwurf[];
  setMedikamente: Dispatch<SetStateAction<MedikamentEntwurf[]>>;
  fehler: Fehler;
  setFotoFehler: (index: number, meldung: string | null) => void;
}) {
  const [inArbeit, setInArbeit] = useState<number | null>(null);
  const [fertig, setFertig] = useState<number | null>(null);
  // Nach Aktionen, die das fokussierte Element entfernen, den Fokus gezielt weitergeben (WCAG 2.4.3).
  // Ref statt State: wird im nächsten Effekt nach dem Rendern eingelöst.
  const fokusZielRef = useRef<string | null>(null);
  useEffect(() => {
    const ziel = fokusZielRef.current;
    if (!ziel) return;
    fokusZielRef.current = null;
    document.getElementById(ziel)?.focus();
  });

  const setze = (i: number, teil: Partial<MedikamentEntwurf>) =>
    setMedikamente((alt) => alt.map((m, j) => (j === i ? { ...m, ...teil } : m)));

  async function fotoGewaehlt(i: number, datei: File | undefined) {
    if (!datei) return;
    setInArbeit(i);
    setFertig(null);
    setFotoFehler(i, null);
    try {
      const blob = await verkleinereFoto(datei);
      fokusZielRef.current = `medikamente-${i}-foto-entfernen`;
      setze(i, { foto: blob, vorschau: URL.createObjectURL(blob) });
      setFertig(i);
    } catch {
      setFotoFehler(i, TEXTE.fotoFehler);
    } finally {
      setInArbeit(null);
    }
  }

  function fotoEntfernen(i: number) {
    const url = medikamente[i]?.vorschau;
    if (url) URL.revokeObjectURL(url);
    fokusZielRef.current = `medikamente-${i}-foto`;
    setFertig(null);
    setze(i, { foto: null, vorschau: null });
  }

  function entfernen(i: number) {
    const url = medikamente[i]?.vorschau;
    if (url) URL.revokeObjectURL(url);
    fokusZielRef.current = `medikamente-${Math.min(i, medikamente.length - 2)}-name`;
    setFertig(null);
    setMedikamente((alt) => alt.filter((_, j) => j !== i));
  }

  return (
    <div className="space-y-5">
      {medikamente.map((m, i) => {
        const fotoFehler = fehler[`medikamente.${i}.foto`];
        return (
          <fieldset key={i} className="rounded-2xl border border-border-light bg-cloud p-4 sm:p-5 space-y-4">
            <legend className="sr-only">Medikament {i + 1}</legend>
            <div className="flex items-center justify-between">
              <p aria-hidden="true" className="font-semibold text-slate-dark text-sm">
                Medikament {i + 1}
              </p>
              {medikamente.length > 1 && (
                <button
                  type="button"
                  onClick={() => entfernen(i)}
                  className="inline-flex items-center gap-1 text-muted hover:text-red-700 text-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Entfernen<span className="sr-only"> (Medikament {i + 1})</span>
                </button>
              )}
            </div>
            <Feld
              id={`medikamente-${i}-name`}
              label="Name und Wirkstärke"
              pflicht
              hinweis="z. B. Tamsulosin 0,4 mg"
              fehler={fehler[`medikamente.${i}.name`]}
            >
              {(aria) => (
                <input
                  {...aria}
                  type="text"
                  maxLength={GRENZEN.medikamentName}
                  value={m.name}
                  onChange={(e) => setze(i, { name: e.target.value })}
                  className={EINGABE_KLASSE}
                />
              )}
            </Feld>
            <div className="grid grid-cols-[1fr_auto] gap-3">
              <Feld
                id={`medikamente-${i}-packungsgroesse`}
                label="Packungsgröße"
                freiwillig
                fehler={fehler[`medikamente.${i}.packungsgroesse`]}
              >
                {(aria) => (
                  <input
                    {...aria}
                    type="text"
                    maxLength={GRENZEN.packungsgroesse}
                    placeholder="z. B. N3 oder 100 Stück"
                    value={m.packungsgroesse}
                    onChange={(e) => setze(i, { packungsgroesse: e.target.value })}
                    className={EINGABE_KLASSE}
                  />
                )}
              </Feld>
              <Feld id={`medikamente-${i}-anzahl`} label="Anzahl" fehler={fehler[`medikamente.${i}.anzahl`]}>
                {(aria) => (
                  <select
                    {...aria}
                    value={m.anzahl}
                    onChange={(e) => setze(i, { anzahl: Number(e.target.value) })}
                    className={EINGABE_KLASSE}
                  >
                    {[1, 2, 3].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                )}
              </Feld>
            </div>
            <div>
              <p className="text-slate-dark text-sm font-medium mb-1.5">
                Foto der Packung oder des alten Rezepts{" "}
                <span className="text-muted font-normal">(freiwillig)</span>
              </p>
              {m.vorschau ? (
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- lokale Blob-Vorschau */}
                  <img
                    src={m.vorschau}
                    alt={`Foto zu Medikament ${i + 1}`}
                    className="w-20 h-20 rounded-xl object-cover border border-border"
                  />
                  <button
                    id={`medikamente-${i}-foto-entfernen`}
                    type="button"
                    onClick={() => fotoEntfernen(i)}
                    className="text-primary-dark text-sm font-semibold underline underline-offset-4"
                  >
                    Foto entfernen<span className="sr-only"> (Medikament {i + 1})</span>
                  </button>
                </div>
              ) : (
                <label className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2.5 text-sm font-semibold text-slate-dark cursor-pointer hover:border-primary/50 focus-within:ring-2 focus-within:ring-primary">
                  <Camera className="w-4 h-4 text-primary" aria-hidden="true" />
                  {inArbeit === i ? "Foto wird vorbereitet …" : "Foto hinzufügen"}
                  <span className="sr-only"> zu Medikament {i + 1}</span>
                  <input
                    id={`medikamente-${i}-foto`}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    aria-describedby={fotoFehler ? `medikamente-${i}-foto-fehler` : undefined}
                    onChange={(e) => {
                      void fotoGewaehlt(i, e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
              {/* Status für Screenreader: Vorbereitung und Erfolg werden angesagt (WCAG 4.1.3) */}
              <p role="status" className="sr-only">
                {inArbeit === i ? "Foto wird vorbereitet …" : fertig === i ? "Foto hinzugefügt" : ""}
              </p>
              {fotoFehler && (
                <p id={`medikamente-${i}-foto-fehler`} role="alert" className="text-red-700 text-xs mt-1.5">
                  {fotoFehler}
                </p>
              )}
            </div>
          </fieldset>
        );
      })}
      {medikamente.length < GRENZEN.medikamenteMax && (
        <button
          type="button"
          onClick={() => {
            fokusZielRef.current = `medikamente-${medikamente.length}-name`;
            setMedikamente((alt) => [...alt, leeresMedikament()]);
          }}
          className="inline-flex items-center gap-2 text-primary-dark font-semibold text-sm"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          weiteres Medikament
        </button>
      )}
      {fehler.medikamente && <p className="text-red-700 text-xs">{fehler.medikamente}</p>}
    </div>
  );
}
