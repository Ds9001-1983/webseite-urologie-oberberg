import { Car } from "lucide-react";
import { site } from "@/lib/site";
import { anfahrtText, minutenKurz, orteText } from "@/lib/anfahrt";

/**
 * Anfahrtsskizze im Liniennetz-Stil: Köln und Bergisch Gladbach im Westen,
 * Olpe im Osten, Wiehl dazwischen an der A4. Siegen mündet über die A45 bei Olpe ein.
 * Desktop waagerecht, mobil senkrecht. Die Strecken zeichnen sich über
 * ScrollFX ein (data-route-map / data-draw / data-draw-after); ohne JS oder
 * mit reduzierter Bewegung steht die Skizze sofort vollständig da.
 */

const C = {
  linie: "var(--color-primary)",
  ziel: "var(--color-primary-deep)",
  text: "var(--color-slate-dark)",
  leise: "var(--color-muted)",
  pill: "var(--color-sky)",
  pillText: "var(--color-primary-dark)",
  autobahn: "#1F5AA6",
};

const LINIE = {
  fill: "none",
  stroke: C.linie,
  strokeWidth: 8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  pathLength: 1,
};

function Station({ x, y, klein = false }: { x: number; y: number; klein?: boolean }) {
  return (
    <circle
      data-draw-after
      cx={x}
      cy={y}
      r={klein ? 6 : 10}
      fill="#fff"
      stroke={C.linie}
      strokeWidth={klein ? 3 : 4}
    />
  );
}

function Autobahnschild({
  x,
  y,
  nummer = site.anfahrt.autobahn,
}: {
  x: number;
  y: number;
  nummer?: string;
}) {
  const breite = nummer.length > 2 ? 62 : 52;
  return (
    <g data-draw-after>
      <rect x={x - breite / 2} y={y - 16} width={breite} height={32} rx={7} fill={C.autobahn} />
      <rect
        x={x - breite / 2 + 4}
        y={y - 12}
        width={breite - 8}
        height={24}
        rx={4}
        fill="none"
        stroke="#fff"
        strokeWidth={1.5}
      />
      <text
        x={x}
        y={y + 6}
        textAnchor="middle"
        fontSize={17}
        fontWeight={700}
        fill="#fff"
      >
        {nummer.replace(/^A/, "A ")}
      </text>
    </g>
  );
}

function Pill({
  x,
  y,
  text,
  anchor = "middle",
}: {
  x: number;
  y: number;
  text: string;
  anchor?: "middle" | "start";
}) {
  const breite = 118;
  const links = anchor === "middle" ? x - breite / 2 : x;
  return (
    <g data-draw-after>
      <rect x={links} y={y - 18} width={breite} height={36} rx={18} fill={C.pill} />
      <text
        x={links + breite / 2}
        y={y + 6}
        textAnchor="middle"
        fontSize={16}
        fontWeight={700}
        fill={C.pillText}
      >
        {text}
      </text>
    </g>
  );
}

function Ziel({ x, y }: { x: number; y: number }) {
  return (
    <g data-draw-after>
      <circle cx={x} cy={y} r={30} fill={C.linie} opacity={0.15} />
      <circle cx={x} cy={y} r={17} fill={C.ziel} stroke="#fff" strokeWidth={4} />
      <circle cx={x} cy={y} r={5} fill="#fff" />
    </g>
  );
}

export default function Anfahrt() {
  const [westen, olpe, siegen] = site.anfahrt.routen;
  const label = `Skizze: ${orteText(westen.von)} im Westen, ${orteText([...olpe.von, ...siegen.von])} im Osten, dazwischen Wiehl an der ${site.anfahrt.autobahn}. ${siegen.von[0]} ist über die A45 bei ${olpe.von[0]} angebunden.`;
  const ort = { fontSize: 18, fontWeight: 600, fill: C.text };

  return (
    <div
      id="anfahrt"
      data-reveal
      className="bg-cloud rounded-3xl border border-border-light p-6 sm:p-10 mt-6"
    >
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Car className="w-5 h-5 text-primary" aria-hidden="true" />
            </div>
            <h3 className="text-primary text-sm font-semibold tracking-wider uppercase">
              Anfahrt
            </h3>
          </div>
          <p className="font-heading text-2xl sm:text-3xl text-slate-dark leading-tight">
            Direkt an der {site.anfahrt.autobahn}
          </p>
        </div>
        <p className="text-muted leading-relaxed md:max-w-md md:text-right">
          {anfahrtText(site.anfahrt)}
        </p>
      </div>

      {/* Desktop/Tablet: waagerecht */}
      <svg
        data-route-map
        viewBox="0 0 1000 350"
        role="img"
        aria-label={label}
        className="hidden md:block w-full h-auto overflow-visible"
      >
        {/* Bergisch Gladbach → Einfädeln auf die A4 */}
        <path data-draw d="M70 80 H160 L270 190" {...LINIE} />
        {/* Köln → Wiehl */}
        <path data-draw d="M70 190 H560" {...LINIE} />
        {/* Olpe → Wiehl (von außen nach innen gezeichnet) */}
        <path data-draw d="M830 190 H560" {...LINIE} />
        {/* Siegen → Olpe (A45) */}
        <path data-draw d="M940 300 L830 190" {...LINIE} />

        <Station x={70} y={80} />
        <Station x={70} y={190} />
        <Station x={270} y={190} klein />
        <Station x={830} y={190} />
        <Station x={940} y={300} />

        <text x={52} y={50} {...ort}>{westen.von[1]}</text>
        <text x={52} y={232} {...ort}>{westen.von[0]}</text>
        <text x={830} y={160} textAnchor="middle" {...ort}>{olpe.von[0]}</text>
        <text x={958} y={342} textAnchor="end" {...ort}>{siegen.von[0]}</text>

        <Autobahnschild x={415} y={190} />
        <Autobahnschild x={695} y={190} />
        <Autobahnschild x={885} y={245} nummer="A45" />
        <Pill x={415} y={135} text={minutenKurz(westen.minuten)} />
        <Pill x={695} y={135} text={minutenKurz(olpe.minuten)} />
        <Pill x={800} y={300} text={minutenKurz(siegen.minuten)} />

        <Ziel x={560} y={190} />
        <text x={560} y={252} textAnchor="middle" fontSize={24} fontWeight={700} fill={C.ziel}>
          Wiehl
        </text>
        <text x={560} y={276} textAnchor="middle" fontSize={15} fill={C.leise}>
          {site.name}
        </text>
      </svg>

      {/* Mobil: senkrecht */}
      <svg
        data-route-map
        viewBox="0 0 340 610"
        role="img"
        aria-label={label}
        className="md:hidden block w-full max-w-[340px] mx-auto h-auto overflow-visible"
      >
        <path data-draw d="M100 50 V70 L160 130" {...LINIE} />
        <path data-draw d="M220 50 V70 L160 130" {...LINIE} />
        <path data-draw d="M160 130 V300" {...LINIE} />
        <path data-draw d="M160 470 V300" {...LINIE} />
        <path data-draw d="M250 560 L160 470" {...LINIE} />

        <Station x={100} y={50} />
        <Station x={220} y={50} />
        <Station x={160} y={130} klein />
        <Station x={160} y={470} />
        <Station x={250} y={560} />

        <text x={100} y={26} textAnchor="middle" {...ort}>{westen.von[0]}</text>
        <text x={232} y={26} textAnchor="middle" {...ort}>{westen.von[1]}</text>
        <text x={138} y={476} textAnchor="end" {...ort}>{olpe.von[0]}</text>
        <text x={250} y={598} textAnchor="middle" {...ort}>{siegen.von[0]}</text>

        <Autobahnschild x={160} y={215} />
        <Autobahnschild x={160} y={390} />
        <Autobahnschild x={205} y={515} nummer="A45" />
        <Pill x={198} y={215} text={minutenKurz(westen.minuten)} anchor="start" />
        <Pill x={198} y={390} text={minutenKurz(olpe.minuten)} anchor="start" />
        <Pill x={60} y={560} text={minutenKurz(siegen.minuten)} anchor="start" />

        <Ziel x={160} y={300} />
        <text x={198} y={298} fontSize={24} fontWeight={700} fill={C.ziel}>
          Wiehl
        </text>
        <text x={198} y={320} fontSize={15} fill={C.leise}>
          {site.name}
        </text>
      </svg>
    </div>
  );
}
