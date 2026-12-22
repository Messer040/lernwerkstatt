// Bilder zu «Abwechslung Runde 2» (22.12.2026). Eigene Zeichnungen, weisser Stil.
// Referenz Darstellung: Tabellenbuch S. 74 (Schnitt), S. 275 (Einbaumasse Rillenkugellager), Normen-Auszug S. 50–51.
import { C, blatt, el, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const B = 2.4;
const pfad = (s: S, d: string, fill = 'none') => s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': B, 'stroke-linejoin': 'round' }));
const mitte = { 'text-anchor': 'middle', 'font-size': 20 } as const;

/** Gegossener Lagerbock im Schnitt: links Entwurf (dicker Fuss, scharfe Ecken, volle Auflage), rechts verbessert. */
export function gussBock(): S {
  const s = blatt(300, 'Lagerbock aus Gusseisen im Schnitt: Entwurf und Verbesserung');
  const hat = ref(s, 'hat'), yu = 232;
  txt(s, 160, 28, 'Entwurf', { ...mitte, 'font-weight': 700, fill: C.V });
  txt(s, 480, 28, 'verbessert', { ...mitte, 'font-weight': 700, fill: C.M });
  // Entwurf: Fuss 240 × 56, Wand 20 dick, alles scharfkantig
  pfad(s, `M40,${yu} L40,${yu - 56} L150,${yu - 56} L150,50 L170,50 L170,${yu - 56} L280,${yu - 56} L280,${yu} Z`, hat);
  line(s, 40, yu + 4, 280, yu + 4, { stroke: C.L, 'stroke-width': 5 });
  // Lunker im dicken Fuss unter der Wand
  s.append(el('path', { d: `M146,${yu - 34} l8,-7 l9,4 l8,-5 l6,8 l-5,7 l-10,-1 l-9,4 Z`, fill: '#fff', stroke: C.V, 'stroke-width': 2 }));
  // Verbessert: Fuss 20 dick, zwei Arbeitsleisten, Wand mit Formschräge, Radien
  pfad(s, `M360,${yu} L360,${yu - 24} Q360,${yu - 32} 368,${yu - 32} L452,${yu - 32} Q467,${yu - 32} 468,${yu - 47} L471,55 Q472,50 476,50 L484,50 Q488,50 489,55 L492,${yu - 47} Q493,${yu - 32} 508,${yu - 32} L592,${yu - 32} Q600,${yu - 32} 600,${yu - 24} L600,${yu} L556,${yu} L556,${yu - 10} L404,${yu - 10} L404,${yu} Z`, hat);
  line(s, 360, yu + 4, 404, yu + 4, { stroke: C.L, 'stroke-width': 5 });
  line(s, 556, yu + 4, 600, yu + 4, { stroke: C.L, 'stroke-width': 5 });
  txt(s, 200, yu - 72, 'Lunker', { 'font-size': 19, fill: C.V });
  line(s, 200, yu - 68, 172, yu - 34, { stroke: C.V });
  txt(s, 506, 104, 'Schräge', { 'font-size': 19, fill: C.M });
  txt(s, 506, 168, 'Radius', { 'font-size': 19, fill: C.M });
  txt(s, 320, 278, 'blau = bearbeitete Auflage', { ...mitte, 'font-size': 19, fill: C.L });
  return s;
}

/** Balken σ = β_k · σ_b je Stelle. Grösster Balken orange. */
export function kerbBalken(z: { name: string; sb: number; sk: number }[]): S {
  const s = blatt(64 + z.length * 62, 'Spannung mit und ohne Kerbwirkung');
  const max = Math.max(...z.map((r) => r.sk)), k = 330 / max;
  txt(s, 20, 28, 'grau: σ_b    farbig: β_k · σ_b (in N/mm²)', { 'font-size': 19 });
  z.forEach((r, i) => {
    const y = 48 + i * 62, gross = r.sk === max;
    txt(s, 20, y + 28, r.name, { 'font-size': 20, 'font-weight': 700 });
    s.append(el('rect', { x: 190, y, width: r.sb * k, height: 18, fill: '#b9c3ce' }));
    s.append(el('rect', { x: 190, y: y + 20, width: r.sk * k, height: 22, fill: gross ? C.V : '#6f9bd1' }));
    txt(s, 198 + r.sk * k, y + 38, String(+r.sk.toFixed(1)).replace('.', ','), { 'font-size': 20, fill: gross ? C.V : C.INK, 'font-weight': gross ? 700 : 400 });
  });
  return s;
}

/** Rillenkugellager auf dem Zapfen, Innenring an der Schulter. Masse in mm: d, D, B des Lagers, ds Schulter-⌀. */
export function lagerSchulter(o: { d: number; D: number; B: number; ds: number }): S {
  const m = 250 / o.D, h = 330, ya = 160;
  const s = blatt(h, 'Rillenkugellager an der Wellenschulter');
  const xl = 250, xr = xl + o.B * m, r = (o.d / 2) * m, R = (o.D / 2) * m, rs = (o.ds / 2) * m;
  const hr = (R - r), ring = hr * 0.27, hat = ref(s, 'hat');
  // Welle (Ansicht): Zapfen links mit Fase, Schulter rechts, Körperkante über den ganzen grösseren ⌀
  pfad(s, `M170,${ya - r + 5} L175,${ya - r} L${xr},${ya - r} L${xr},${ya - rs} L470,${ya - rs} L470,${ya + rs} L${xr},${ya + rs} L${xr},${ya + r} L175,${ya + r} L170,${ya + r - 5} Z`, '#fff');
  line(s, 175, ya - r, 175, ya + r, { 'stroke-width': B });
  line(s, xr, ya - rs, xr, ya + rs, { 'stroke-width': B });
  for (const v of [-1, 1]) {
    const y = (q: number) => ya + v * q, rect = (a: number, b: number) => s.append(el('rect', { x: xl, y: Math.min(y(a), y(b)), width: xr - xl, height: Math.abs(b - a), rx: 3, fill: hat, stroke: C.INK, 'stroke-width': B }));
    // Seitenkanten der Ringe hinter der Schnittebene (offener Raum zwischen den Ringen)
    for (const x of [xl, xr]) line(s, x, y(r + ring), x, y(R - ring), { 'stroke-width': B });
    rect(r, r + ring); rect(R - ring, R);
    s.append(el('circle', { cx: (xl + xr) / 2, cy: y(r + hr / 2), r: hr * 0.3, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
  }
  mittellinie(s, 150, ya, 490, ya);
  massV(s, ya - r, ya + r, 120, `⌀${o.d}`, 170);
  massV(s, ya - rs, ya + rs, 540, `⌀${String(o.ds).replace('.', ',')} min.`, 470);
  massH(s, xl, xr, ya + R + 32, `${o.B}`, ya + R);
  txt(s, xr + 12, ya - R + 16, 'Lager', { 'font-size': 20 });
  txt(s, 478 - 80, ya + rs + 28, 'Schulter', { 'font-size': 20 });
  return s;
}
