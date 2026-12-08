// Textbausteine zur Anfahrt. Die Daten kommen aus site.anfahrt (src/lib/site.ts).

export type Route = { readonly von: readonly string[]; readonly minuten: number };
export type Anfahrt = { readonly autobahn: string; readonly routen: readonly Route[] };

/** „Köln und Bergisch Gladbach“, „Köln, Bonn und Siegburg“ */
export function orteText(orte: readonly string[]): string {
  if (orte.length <= 1) return orte[0] ?? "";
  return `${orte.slice(0, -1).join(", ")} und ${orte[orte.length - 1]}`;
}

/** Fließtext unter der Skizze, zugleich die Textfassung der Grafik. */
export function anfahrtText(anfahrt: Anfahrt): string {
  const teile = anfahrt.routen.map(
    (r) => `aus ${orteText(r.von)} in etwa ${r.minuten} Minuten`
  );
  return `Sie erreichen uns bequem über die ${anfahrt.autobahn}: ${orteText(teile)}, je nach Verkehr.`;
}

/** Kurzform für die Zeit-Pills der Skizze: „ca. 45 Min.“ */
export function minutenKurz(minuten: number): string {
  return `ca. ${minuten} Min.`;
}
