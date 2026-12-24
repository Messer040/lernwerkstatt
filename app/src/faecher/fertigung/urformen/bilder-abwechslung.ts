// Lösungsbilder zu «Abwechslung Runde 2», Kapitel Urformen (ur49, ur50, ur52). Eigene Motive.
// Längen blau, Kraft magenta. Fertigteil im Rohteil: Strich-Zweipunktlinie.
import { C, blatt, el, gross, kraft, line, massH, massV, mittellinie, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { linien } from '../../mathe/diagramme/bilder';

const r = (s: SVGSVGElement, x: number, y: number, w: number, h: number, a: Record<string, string | number> = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2, ...a }));

/** Buchse im Schnitt: Rohteil schraffiert, Fertigteil als Strich-Zweipunktlinie (ur49). Zugabe vergrössert gezeichnet. */
export function buchse(o: { D: number; d: number; l: number; Dr: number; dr: number; lr: number }) {
  const s = blatt(470, 'Buchse im Schnitt, Rohteil und Fertigteil');
  const y = 210, k = Math.min(240 / o.D, 250 / o.l), R = (o.D / 2) * k, q = Math.max(18, (o.d / 2) * k), z = 11, w = o.l * k, x = 320 - w / 2;
  const xa = x - z, wa = w + 2 * z, Ra = R + z, qa = q - z;
  r(s, xa, y - Ra, wa, Ra - qa, { fill: ref(s, 'hat') }); r(s, xa, y + qa, wa, Ra - qa, { fill: ref(s, 'hat') });
  r(s, xa, y - qa, wa, 2 * qa, { fill: '#fff' });
  const g = (l: number) => ({ stroke: C.INK, 'stroke-width': 1.2, 'stroke-dasharray': strichpunkt(l, { punkte: 2 }) });
  for (const v of [-R, -q, q, R]) line(s, x, y + v, x + w, y + v, g(w));
  for (const xx of [x, x + w]) { line(s, xx, y - R, xx, y - q, g(R - q)); line(s, xx, y + q, xx, y + R, g(R - q)); }
  mittellinie(s, xa - 22, y, xa + wa + 22, y);
  massV(s, y - Ra, y + Ra, xa - 70, `⌀${o.Dr}`, xa);
  // kurzes Mass: Zahl waagrecht daneben
  const kurz = 2 * qa < 56;
  massV(s, y - qa, y + qa, xa + wa + 60, kurz ? '' : `⌀${o.dr}`, xa + wa);
  if (kurz) txt(s, xa + wa + 70, y + 7, `⌀${o.dr}`, { fill: C.L });
  massH(s, xa, xa + wa, y + Ra + 44, `${o.lr}`, y + Ra);
  txt(s, 320, 420, 'Masse: Rohteil. Strich-Zweipunktlinie: Fertigteil', { 'text-anchor': 'middle' });
  txt(s, 320, 448, `Fertig: ⌀${o.D} / ⌀${o.d} × ${o.l}`, { 'text-anchor': 'middle', fill: C.L });
  return gross(s, 19);
}

/** Kosten zweier Giessverfahren über der Stückzahl (ur50). Kosten in 1000 Fr. */
export function kosten(o: { f1: number; k1: number; f2: number; k2: number; n: number }) {
  const xm = o.n * 2, ym0 = (o.f1 + o.k1 * xm) / 1000, sch = [10, 20, 25, 50, 100].find((q) => ym0 / q <= 6)!, ymax = Math.ceil(ym0 / sch) * sch;
  return linien({
    x: { max: xm, schritt: xm / 4, zeichen: 'n', einheit: 'Stück' },
    y: { max: ymax, schritt: sch, zeichen: 'K', einheit: '1000 Fr.' },
    kurven: [
      { pts: [[0, o.f1 / 1000], [xm, (o.f1 + o.k1 * xm) / 1000]], farbe: C.L },
      { pts: [[0, o.f2 / 1000], [xm, (o.f2 + o.k2 * xm) / 1000]], farbe: C.V, strich: true },
    ],
    punkte: [{ x: o.n, y: (o.f1 + o.k1 * o.n) / 1000, ablesen: true, farbe: C.R }],
    titel: 'Kosten über der Stückzahl',
  });
}

/** Prüfstab stehend und liegend auf der Bauplattform, Schichten vergrössert, Zugkraft längs (ur52). */
export function bauteilLage(o: { l: number; h: number; ns: number; nl: number }) {
  const s = blatt(420, 'Stab stehend und liegend auf der Bauplattform');
  const k = 230 / o.l, L = 230, H = Math.max(o.h * k, 28), yB = 330;
  const lagen = (x: number, y: number, w: number, h: number, n: number) => { r(s, x, y, w, h); for (let i = 1; i < n; i++) line(s, x, y + (i * h) / n, x + w, y + (i * h) / n, { stroke: C.GRAU, 'stroke-width': 1 }); };
  r(s, 70, yB, 170, 14, { fill: '#c8ccd2' }); r(s, 290, yB, 320, 14, { fill: '#c8ccd2' });
  lagen(155 - H / 2, yB - L, H, L, 22); lagen(335, yB - H, L, H, 4);
  massV(s, yB - L, yB, 60, `${o.l}`, 155 - H / 2); massV(s, yB - H, yB, 306, `${o.h}`, 335);
  kraft(s, 155, yB - L, 155, yB - L - 50, 'F', 168, yB - L - 28);
  kraft(s, 335 + L, yB - H / 2, 335 + L + 50, yB - H / 2, 'F', 335 + L + 20, yB - H / 2 - 16);
  txt(s, 155, 376, 'stehend', { 'text-anchor': 'middle', 'font-weight': 600 }); txt(s, 450, 376, 'liegend', { 'text-anchor': 'middle', 'font-weight': 600 });
  txt(s, 155, 402, `${o.ns} Schichten`, { 'text-anchor': 'middle', fill: C.L }); txt(s, 450, 402, `${o.nl} Schichten`, { 'text-anchor': 'middle', fill: C.L });
  return gross(s, 19);
}
