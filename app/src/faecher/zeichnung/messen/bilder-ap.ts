// Bilder zu «Messen», Aufgaben nach Arbeitsbuch Physik (22.12.2026). Eigene Zeichnungen im weissen Stil, Längen blau.
// Referenz: K0395 (abgesetzter Zapfen auf Endmassen).
import { C, blatt, boden, el, gross, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const VOLL = { stroke: C.INK, 'stroke-width': 2 };

/**
 * Exzenterbolzen auf der Messplatte: Der grosse Zylinder liegt auf, der Zapfen steht auf einem Endmass-Stapel.
 * D, d, x in mm bestimmen die Lage (massstäblich), tD, td, tx, th sind die Texte. teile = Höhen der Endmasse von unten.
 */
export function exzenter(o: { D: number; d: number; x: number; teile: number[]; tD: string; td: string; tx: string; th?: string }): S {
  const s = blatt(330, 'Exzenterbolzen auf Messplatte und Endmassen');
  const k = 210 / o.D, yP = 286, xa = 130, xb = 330, xc = 490;
  const yD = yP - (o.D / 2) * k, yd = yD - o.x * k, r = (o.d / 2) * k;
  boden(s, 60, yP, 540, 22);
  line(s, 60, yP, 600, yP, VOLL);
  s.append(el('rect', { x: xa, y: yd - r, width: xb - xa, height: 2 * r, fill: C.STAHL, ...VOLL }));
  s.append(el('rect', { x: xb, y: yP - o.D * k, width: xc - xb, height: o.D * k, fill: C.STAHL, ...VOLL }));
  // Endmass-Stapel unter dem Zapfen
  let y = yP;
  const sum = o.teile.reduce((a, b) => a + b, 0), hP = yP - (yd + r);
  for (const t of o.teile) {
    const h = (t / sum) * hP;
    y -= h;
    s.append(el('rect', { x: 236, y, width: 56, height: h, fill: '#eceff3', stroke: C.INK, 'stroke-width': 1.4 }));
  }
  txt(s, 226, yP - 12, 'Endmasse', { 'font-size': 18, 'text-anchor': 'end', fill: C.INK });
  if (o.th) { txt(s, 226, yP - 36, o.th, { 'font-size': 18, 'text-anchor': 'end', fill: C.L, 'font-weight': 600 }); }
  mittellinie(s, xa - 16, yd, xb + 14, yd);
  mittellinie(s, xb - 14, yD, 546, yD);
  // Verlängerung der Zapfenachse als Masshilfslinie bis zum Mass x
  line(s, xb + 14, yd, 546, yd);
  // kleines Mass: Pfeile von aussen
  line(s, 532, yd - 30, 532, yd, { 'marker-end': ref(s, 'D') });
  line(s, 532, yD + 30, 532, yD, { 'marker-end': ref(s, 'D') });
  line(s, 532, yd, 532, yD);
  txt(s, 541, yd - 12, o.tx, { 'font-size': 17, fill: C.L, 'font-weight': 600 });
  massV(s, yd - r, yd + r, 88, o.td, xa);
  massV(s, yP - o.D * k, yP, 622, o.tD, xc);
  return gross(s, 18);
}

/** Rechteck mit Grenzlinien: innen A_min, aussen A_max (Unterschied stark übertrieben gezeichnet). */
export function grenzRechteck(o: { l: string; b: string; loesung?: { min: string; max: string } }): S {
  const s = blatt(330, 'Rechteck mit kleinstem und grösstem Mass');
  const x = 150, y = 60, w = 380, h = 190, u = 26;
  s.append(el('rect', { x, y, width: w, height: h, fill: o.loesung ? '#d9c9f2' : '#e6eef8', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x, y: y + u, width: w - u, height: h - u, fill: C.STAHL, stroke: C.INK, 'stroke-width': 1, 'stroke-dasharray': '8 5' }));
  if (o.loesung) {
    txt(s, x + (w - u) / 2, y + 100, 'innen: A_min', { 'font-size': 19, 'text-anchor': 'middle' });
    txt(s, x + (w - u) / 2, y + 128, o.loesung.min, { 'font-size': 20, 'text-anchor': 'middle', 'font-weight': 600 });
    txt(s, x + w / 2, y - 14, `ganz aussen: A_max = ${o.loesung.max}`, { 'font-size': 19, 'text-anchor': 'middle', fill: C.R, 'font-weight': 600 });
  } else {
    txt(s, x + (w - u) / 2, y + 100, 'kleinste Platte', { 'font-size': 19, 'text-anchor': 'middle' });
    txt(s, x + (w - u) / 2, y + 128, 'gestrichelt', { 'font-size': 18, 'text-anchor': 'middle', fill: C.GRAU });
    txt(s, x + w / 2, y - 14, 'aussen: grösste Platte (übertrieben)', { 'font-size': 18, 'text-anchor': 'middle', fill: C.GRAU });
  }
  massH(s, x, x + w, y + h + 44, o.l, y + h);
  massV(s, y, y + h, x - 44, o.b, x);
  return s;
}
