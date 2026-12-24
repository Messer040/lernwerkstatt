// Bilder zu «Abwechslung Runde 2», Kapitel Umfangskraft (u26–u29). Eigene Motive.
// Referenzen Bildkatalog: K0484 (Scheibenbremse), K0281 (Riemenantrieb Bohrmaschine), TB S. 266 (Stirnräder, Teilkreis als Strichpunktlinie).
import { C, LB, blatt, boden, bolzen, el, geschw, kraft, line, massV, mittellinie, moment, strichpunkt, txt, zahnrad } from '../../../core/draw/svg';
import * as D from '../../mathe/diagramme/bilder';

const T = { 'font-size': 20 };

/** Ritzel und Rad im Eingriff mit Teilkreisen und Kopfkreismass (Lösungsbild u26). */
export function ritzelRad(p: { z1: number; z2: number }, o: { da: string; d: string; Fu: string; M1: string; M2: string }) {
  const s = blatt(430, 'Ritzel und Rad mit Teilkreisen');
  const m = 370 / (p.z1 + p.z2 + 4), r1 = (p.z1 * m) / 2, r2 = (p.z2 * m) / 2, x1 = 130 + r1, cy = 210, x2 = x1 + r1 + r2;
  zahnrad(s, x1, cy, r1, p.z1, { h: m, nabe: false, zahnAn: 0 });
  zahnrad(s, x2, cy, r2, p.z2, { h: m, nabe: false, lueckeAn: Math.PI, fill: '#cfe0f3' });
  [[x1, r1], [x2, r2]].forEach(([x, r]) => {
    s.append(el('circle', { cx: x, cy, r, fill: 'none', stroke: C.GRAU, 'stroke-dasharray': strichpunkt(2 * Math.PI * r, { zu: true }) }));
    mittellinie(s, x, cy - r - 20, x, cy + r + 20);
    bolzen(s, x, cy);
  });
  mittellinie(s, x1 - r1 - 18, cy, x2 + r2 + 18, cy);
  massV(s, cy - r1 - m, cy + r1 + m, 36, o.da, x1);
  massV(s, cy - r1, cy + r1, 84, o.d, x1);
  moment(s, x1, cy, Math.min(26, r1 * 0.55), true); moment(s, x2, cy, 40, false);
  const g = { ...T, fill: C.M, 'font-weight': 600, 'text-anchor': 'middle' };
  txt(s, x1, cy - r1 - 36, o.M1, g); txt(s, x2 + 34, cy + 74, o.M2, g);
  kraft(s, x1 + r1, cy + 4, x1 + r1, cy + 104, '', 0, 0);
  txt(s, x1 + r1 - 10, cy + 124, o.Fu, { ...T, fill: C.F, 'font-weight': 600, 'text-anchor': 'end' });
  return s;
}

/** Hinterrad mit Bremsscheibe von der Seite (Lösungsbild u27). */
export function radBremse(p: { D: number; d: number }, o: { FR: string; FB: string }) {
  const s = blatt(430, 'Rad mit Bremsscheibe');
  const cx = 290, cy = 200, R = 165, r = (R * p.d) / p.D;
  boden(s, 70, cy + R + 3, 500, 14);
  s.append(el('circle', { cx, cy, r: R, fill: 'none', stroke: '#444', 'stroke-width': 10 }));
  for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8 + 0.2; line(s, cx + 14 * Math.cos(a), cy + 14 * Math.sin(a), cx + (R - 6) * Math.cos(a), cy + (R - 6) * Math.sin(a), { stroke: '#b5bcc6' }); }
  s.append(el('circle', { cx, cy, r: r + 7, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  s.append(el('circle', { cx, cy, r: r - 7, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  s.append(el('circle', { cx, cy, r: 13, fill: C.GESTELL, stroke: C.INK, 'stroke-width': LB.breit }));
  s.append(el('rect', { x: cx - 20, y: cy - r - 13, width: 40, height: 24, rx: 4, fill: '#9aa3b0', stroke: C.INK }));
  // Rad rollt nach rechts (oben nach rechts): Klotz bremst die Scheibe oben nach links, Strasse drückt das Rad nach links
  const h = { ...T, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' };
  kraft(s, cx, cy - r, cx - 120, cy - r, o.FR, cx - 124, cy - r - 14, h);
  kraft(s, cx, cy + R, cx - 90, cy + R, o.FB, cx - 100, cy + R + 44, { ...T, 'text-anchor': 'middle' });
  geschw(s, 470, 60, 570, 60, 'v', 580, 66, T);
  bolzen(s, cx, cy);
  return s;
}

/** Drehmoment-Kennlinie eines Motors (eigene Werte). MA = Anlauf, MK = Kippmoment, MN = Nennpunkt bei nN. */
export const KENN = { nS: 300, nK: 1100, nN: 1450, n0: 1500 };
export function motorM(k: number) {
  const q: [number, number][] = [[0, 30], [KENN.nS, 26], [KENN.nK, 45], [KENN.nN, 15], [KENN.n0, 0]];
  return (n: number) => {
    const i = Math.max(0, q.findIndex((x, j) => j > 0 && n <= x[0]) - 1), [a, u] = q[i], [b, v] = q[i + 1], t = (n - a) / (b - a);
    // Bogen ohne Knick an Sattel und Kippmoment, am Schluss steil auf null
    const e = i === 2 ? 1 - Math.cos((t * Math.PI) / 2) : i === 3 ? t : (1 - Math.cos(t * Math.PI)) / 2;
    return k * (u + (v - u) * e);
  };
}
export function motorKennlinie(k: number, grenze?: number) {
  const M = motorM(k);
  const s = D.linien({
    x: { max: 1600, schritt: 400, zeichen: 'n', einheit: '1/min', teil: 2 },
    y: { max: 50 * k, schritt: 10 * k, zeichen: 'M', einheit: 'N·m', teil: 2 },
    kurven: [
      { pts: Array.from({ length: 301 }, (_, i) => [i * 5, M(i * 5)]), farbe: C.M },
      ...(grenze ? [{ pts: [[0, grenze], [1600, grenze]] as [number, number][], farbe: C.F, strich: true, name: 'Rutschgrenze' }] : []),
    ],
    punkte: grenze ? [{ x: 0, y: 30 * k, t: 'Anlauf', lage: 'or' }, { x: KENN.nK, y: 45 * k, t: 'Kippmoment', lage: 'o' }, { x: KENN.nN, y: 15 * k, t: 'Betrieb', lage: 'ol' }] : [],
    titel: 'Drehmoment-Kennlinie des Motors',
  });
  // Name unter die Linie: am rechten Ende läuft die Kennlinie durch die Schrift
  const setze = (name: string, o: { x?: number; dy: number }) => {
    const t = Array.from(s.querySelectorAll('text')).find((e) => e.textContent === name);
    if (!t) return;
    if (o.x) { t.setAttribute('x', String(o.x)); t.setAttribute('text-anchor', 'middle'); }
    t.setAttribute('y', String(Number(t.getAttribute('y')) + o.dy));
  };
  // zwischen Sattel und Kippmoment steht der Name über der Linie, sonst darunter
  setze('Rutschgrenze', { x: 240, dy: grenze && grenze > 26 * k && grenze < 45 * k ? 0 : 30 });
  if (grenze && grenze > 45 * k) setze('Kippmoment', { dy: 46 }); // Grenze liegt knapp über dem Kippmoment
  return s;
}

/** Zwei Stufenscheiben mit Riemen auf Stufe st (0 = oben), Seitenansicht. */
export function stufen(d1: number[], d2: number[], st?: number) {
  const s = blatt(400, 'Stufenscheiben mit Riemen');
  const k = 170 / Math.max(...d1, ...d2), x1 = 180, x2 = 440, y0 = 90, hh = 48;
  const seite = (x: number, d: number[], t: string) => {
    s.append(el('rect', { x: x - 9, y: y0 - 34, width: 18, height: hh * d.length + 68, fill: C.GESTELL, stroke: C.INK, 'stroke-width': LB.breit }));
    d.forEach((q, i) => s.append(el('rect', { x: x - (q * k) / 2, y: y0 + i * hh, width: q * k, height: hh, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit })));
    mittellinie(s, x, y0 - 50, x, y0 + hh * d.length + 48);
    txt(s, x, y0 + hh * d.length + 74, t, { ...T, 'text-anchor': 'middle' });
  };
  seite(x1, d1, 'Motor'); seite(x2, d2, 'Bohrspindel');
  d1.forEach((_, i) => txt(s, 30, y0 + i * hh + 31, `Stufe ${i + 1}`, { ...T, ...(i === st ? { 'font-weight': 700 } : {}) }));
  if (st !== undefined) {
    const y = y0 + st * hh + 14;
    s.append(el('rect', { x: x1 - (d1[st] * k) / 2 - 4, y, width: x2 - x1 + ((d1[st] + d2[st]) * k) / 2 + 8, height: 20, fill: '#555', 'fill-opacity': 0.75, stroke: C.INK }));
  }
  return s;
}
