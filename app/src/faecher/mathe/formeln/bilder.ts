// Bilder für «Formeln umstellen, Grössen, Einheiten». Schrift mindestens 18 (am Handy etwa 0,53-fach: ≥ 9 px), Formeln 22.
// Farben: Kräfte magenta, Längen blau, Momente grün, Geschwindigkeit orange, gesuchte Grösse violett.
import { C, blatt, boden, drehsinn, el, geschw, kiste, kraft, line, massH, massV, mittellinie, moment, ref, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { formel } from '../formelsatz';
import { hervor } from '../term';

const GR = 18;
const t = (s: SVGSVGElement, x: number, y: number, text: string, o: Record<string, string | number> = {}) => txt(s, x, y, text, { 'font-size': GR, ...o });
/** Bemassung wie massH/massV aus core, aber mit Masszahl in Grösse GR (die Norm-Schrift wird am Handy zu klein). */
const gross = (s: SVGSVGElement) => [...s.querySelectorAll('text')].pop()?.setAttribute('font-size', String(GR));
const mH = (...a: Parameters<typeof massH>) => { massH(...a); gross(a[0]); };
const mV = (...a: Parameters<typeof massV>) => { massV(...a); gross(a[0]); };

// ---------- Vorsätze ----------
const LEISTE: [string, number][] = [['n', -9], ['µ', -6], ['m', -3], ['c', -2], ['d', -1], ['', 0], ['da', 1], ['h', 2], ['k', 3], ['M', 6], ['G', 9]];
const HOCH: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const zehn = (e: number) => `10${String(e).split('').map((c) => HOCH[c]).join('')}`;

/** Leiste der Vorsätze mit Zehnerpotenz. marken: Sprung von einem Vorsatz zum andern (Pfeil mit Text). */
export function vorsatzLeiste(marken: { von: string; nach: string; text: string; unten?: boolean }[], o: { einheit?: string } = {}) {
  const s = blatt(236, 'Vorsätze und Zehnerpotenzen');
  const x0 = 22, w = (640 - 2 * x0) / LEISTE.length, y0 = 88, h = 74;
  const xm = (v: string) => x0 + (LEISTE.findIndex(([p]) => p === v) + 0.5) * w;
  const farbe = (v: string) => (marken.some((m) => m.von === v) ? C.L : marken.some((m) => m.nach === v) ? C.R : '');
  LEISTE.forEach(([p, e], i) => {
    const x = x0 + i * w, f = farbe(p);
    s.append(el('rect', { x: x + 2, y: y0, width: w - 4, height: h, rx: 6, fill: f ? (f === C.L ? '#dbe8f6' : '#ebe3f7') : '#f4f6f8', stroke: f || '#c4ccd4', 'stroke-width': f ? 2.5 : 1 }));
    t(s, x + w / 2, y0 + 32, p === '' ? '–' : `${p}${o.einheit ?? ''}`, { 'text-anchor': 'middle', 'font-size': o.einheit && p.length + o.einheit.length > 2 ? 18 : 22, 'font-weight': 700, fill: f || C.INK });
    t(s, x + w / 2, y0 + 60, zehn(e), { 'text-anchor': 'middle', 'font-size': 18, fill: C.GRAU });
  });
  t(s, 22, 26, o.einheit ? `Vorsätze vor der Einheit ${o.einheit}` : 'Vorsätze und Zehnerpotenzen', { fill: C.GRAU, 'font-weight': 600 });
  for (const m of marken) {
    if (m.nach === '?' || !m.text) continue;
    const xa = xm(m.von), xb = xm(m.nach), oben = !m.unten;
    const y = oben ? y0 - 8 : y0 + h + 8, yk = oben ? y0 - 30 : y0 + h + 30;
    s.append(el('path', { d: `M${xa},${y} C${xa},${yk} ${xb},${yk} ${xb},${y}`, fill: 'none', stroke: C.R, 'stroke-width': 2.5, 'marker-end': ref(s, 'R') }));
    t(s, (xa + xb) / 2, oben ? y0 - 34 : y0 + h + 52, m.text, { 'text-anchor': 'middle', fill: C.R, 'font-weight': 700 });
  }
  return s;
}

// ---------- SI-Basiseinheiten ----------
const BASIS: [string, string, string][] = [
  ['Länge', 'l', 'm'], ['Masse', 'm', 'kg'], ['Zeit', 't', 's'], ['Stromstärke', 'I', 'A'],
  ['Temperatur', 'T', 'K'], ['Stoffmenge', 'n', 'mol'], ['Lichtstärke', 'I_v', 'cd'],
];
/** Tabelle der 7 Basisgrössen. frage = Zeile mit «?» (loesung: Einheit violett). */
export function basisTabelle(frage: number, loesung = false) {
  const zh = 32, y0 = 58, s = blatt(y0 + BASIS.length * zh + 20, 'SI-Basisgrössen');
  const xs = [40, 300, 440];
  ['Basisgrösse', 'Zeichen', 'Basiseinheit'].forEach((k, i) => t(s, xs[i], 40, k, { 'font-weight': 700 }));
  line(s, 30, 50, 610, 50, { stroke: C.INK, 'stroke-width': 1.5 });
  BASIS.forEach(([g, z, e], i) => {
    const y = y0 + i * zh;
    if (i === frage) s.append(el('rect', { x: 30, y: y - 2, width: 580, height: zh, fill: '#ebe3f7' }));
    t(s, xs[0], y + 22, g);
    t(s, xs[1], y + 22, z, { 'font-style': 'italic' });
    t(s, xs[2], y + 22, i === frage ? (loesung ? e : '?') : e, i === frage ? { fill: C.R, 'font-weight': 700 } : {});
    line(s, 30, y + zh - 2, 610, y + zh - 2, { stroke: '#d5dbe1' });
  });
  return s;
}

// ---------- Fläche und Volumen ----------
/** 1 cm² = 100 mm² (Raster) oder 1 dm³ = 1000 cm³ (Würfel). */
export function einheitQuadrat(art: 'flaeche' | 'volumen') {
  const s = blatt(300, art === 'flaeche' ? '1 cm² = 100 mm²' : '1 dm³ = 1000 cm³');
  if (art === 'flaeche') {
    const x = 70, y = 40, a = 210;
    s.append(el('rect', { x, y, width: a, height: a, fill: '#dbe8f6', stroke: C.L, 'stroke-width': 2 }));
    for (let i = 1; i < 10; i++) {
      line(s, x + (i * a) / 10, y, x + (i * a) / 10, y + a, { stroke: '#8fb3dc' });
      line(s, x, y + (i * a) / 10, x + a, y + (i * a) / 10, { stroke: '#8fb3dc' });
    }
    s.append(el('rect', { x, y, width: a / 10, height: a / 10, fill: C.R, opacity: 0.55 }));
    mH(s, x, x + a, y + a + 34, '1 cm = 10 mm', y + a);
    t(s, 330, 90, '1 cm² = 10 mm · 10 mm', { 'font-weight': 600 });
    t(s, 330, 122, '= 100 mm²', { 'font-weight': 700, fill: C.L });
    t(s, 330, 170, 'Fläche: 2 Stellen', { fill: C.GRAU });
    t(s, 330, 196, 'pro Stufe', { fill: C.GRAU });
    t(s, 330, 238, 'violett: 1 mm²', { fill: C.R });
  } else {
    const x = 80, y = 90, a = 150, d = 70;
    const fl = (pts: number[][], fill: string) => s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill, stroke: C.L, 'stroke-width': 2 }));
    fl([[x, y], [x + a, y], [x + a, y + a], [x, y + a]], '#dbe8f6');
    fl([[x, y], [x + d, y - d * 0.6], [x + a + d, y - d * 0.6], [x + a, y]], '#c4daf1');
    fl([[x + a, y], [x + a + d, y - d * 0.6], [x + a + d, y + a - d * 0.6], [x + a, y + a]], '#adcbea');
    for (let i = 1; i < 10; i++) {
      line(s, x + (i * a) / 10, y, x + (i * a) / 10, y + a, { stroke: '#8fb3dc' });
      line(s, x, y + (i * a) / 10, x + a, y + (i * a) / 10, { stroke: '#8fb3dc' });
    }
    s.append(el('rect', { x, y: y + a - a / 10, width: a / 10, height: a / 10, fill: C.R, opacity: 0.6 }));
    mH(s, x, x + a, y + a + 34, '1 dm = 10 cm', y + a);
    t(s, 340, 56, '1 dm³ =', { 'font-weight': 600 });
    t(s, 340, 82, '10 cm · 10 cm · 10 cm', { 'font-weight': 600 });
    t(s, 340, 114, '= 1000 cm³ = 1 l', { 'font-weight': 700, fill: C.L });
    t(s, 340, 160, 'Volumen: 3 Stellen', { fill: C.GRAU });
    t(s, 340, 186, 'pro Stufe', { fill: C.GRAU });
    t(s, 340, 228, 'violett: 1 cm³ = 1 ml', { fill: C.R });
  }
  return s;
}

// ---------- inch ----------
/** Massstab mit mm oben und inch unten. */
export function lineal(inch: number) {
  const s = blatt(236, 'Millimeter und inch');
  const x0 = 40, k = 5.4, y = 100; // 5,4 Bildeinheiten pro mm
  s.append(el('rect', { x: x0 - 14, y: y - 52, width: 108 * k + 28, height: 104, rx: 6, fill: '#f3e7c4', stroke: '#8a6a3a' }));
  line(s, x0 - 14, y, x0 + 108 * k + 14, y, { stroke: '#8a6a3a' });
  for (let mm = 0; mm <= 105; mm++) {
    const x = x0 + mm * k, lang = mm % 10 === 0 ? 22 : mm % 5 === 0 ? 15 : 9;
    line(s, x, y - lang, x, y, { stroke: C.INK });
    if (mm % 10 === 0) t(s, x, y - 28, String(mm / 10), { 'text-anchor': 'middle', 'font-size': 18 });
  }
  t(s, x0 + 108 * k + 14, y - 60, 'cm', { 'text-anchor': 'end', 'font-size': 18, fill: C.GRAU });
  for (let i = 0; i <= 4 * 8; i++) {
    const x = x0 + (i / 8) * 25.4 * k, lang = i % 8 === 0 ? 22 : i % 4 === 0 ? 15 : i % 2 === 0 ? 11 : 7;
    line(s, x, y, x, y + lang, { stroke: C.INK });
    if (i % 8 === 0) t(s, x, y + 42, String(i / 8), { 'text-anchor': 'middle', 'font-size': 18 });
  }
  t(s, x0 + 108 * k + 14, y + 74, 'inch', { 'text-anchor': 'end', 'font-size': 18, fill: C.GRAU });
  // 1 inch = 25,4 mm
  const x1 = x0 + 25.4 * k;
  line(s, x1, y - 50, x1, y + 24, { stroke: C.R, 'stroke-width': 2.5 }); // endet über der Zahl 1
  t(s, x1 + 8, 190, '1 inch = 25,4 mm', { fill: C.R, 'font-weight': 700 });
  const xi = x0 + Math.min(inch, 4) * 25.4 * k;
  if (inch <= 4) {
    s.append(el('path', { d: `M${xi},${y + 54} l-7,14 h14 z`, fill: C.L }));
    t(s, Math.min(xi, 560), 222, `${fmt(inch, 3)} inch = ? mm`, { 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  } else t(s, 600, 222, `${fmt(inch, 3)} inch = ? mm`, { 'text-anchor': 'end', fill: C.L, 'font-weight': 600 });
  return s;
}

// ---------- Ölbehälter ----------
export function tank(p: { l: number; b: number; h: number }) {
  const s = blatt(320, 'Ölbehälter');
  const k = Math.min(380 / (p.l + 0.5 * p.b), 190 / (p.h + 0.3 * p.b));
  const L = p.l * k, B = p.b * k * 0.5, H = p.h * k, x = L < 120 ? 150 : 90, y = 270 - H; // schräge Tiefe 45°, halb verkürzt
  const dx = B * 0.8, dy = B * 0.6;
  const fl = (pts: number[][], fill: string) => s.append(el('polygon', { points: pts.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' '), fill, stroke: '#4f5b66', 'stroke-width': 1.6 }));
  fl([[x, y], [x + dx, y - dy], [x + L + dx, y - dy], [x + L, y]], '#d9dee3');
  fl([[x + L, y], [x + L + dx, y - dy], [x + L + dx, y + H - dy], [x + L, y + H]], '#bcc4cc');
  fl([[x, y], [x + L, y], [x + L, y + H], [x, y + H]], '#cfd6dc');
  s.append(el('rect', { x, y: y + H * 0.25, width: L, height: H * 0.75, fill: '#e8b64c', opacity: 0.55 }));
  t(s, x + L / 2, y + H * 0.65, 'Öl', { 'text-anchor': 'middle', 'font-weight': 600 });
  // Schmaler Behälter: Masszahl links neben die Masslinie, sonst steht sie auf den Masshilfslinien
  mH(s, x, x + L, y + H + 34, L < 120 ? '' : `l = ${fmt(p.l)} mm`, y + H);
  if (L < 120) t(s, x - 10, y + H + 40, `l = ${fmt(p.l)} mm`, { fill: C.L, 'text-anchor': 'end' });
  mV(s, y, y + H, x - 30, `h = ${fmt(p.h)} mm`, x);
  // Tiefe schräg
  line(s, x + L + 10, y + H + 4, x + L + dx + 10, y + H - dy + 4, { stroke: C.L, 'stroke-width': 1.2 });
  t(s, x + L + dx / 2 + 22, y + H - dy / 2 + 26, `b = ${fmt(p.b)} mm`, { fill: C.L, 'font-size': 18 });
  return s;
}

// ---------- Formplatte ----------
export function formplatte(p: { A1: number; A2: number; A3: number }, umgerechnet = false) {
  const s = blatt(290, 'Formplatte');
  const x = 60, y = 40, w = 270, hh = 204, r = hh / 2;
  s.append(el('path', { d: `M${x},${y} h${w} a${r},${r} 0 0 1 0,${hh} h${-w} z`, fill: '#dbe8f6', stroke: C.STAHLRAND, 'stroke-width': 2 }));
  line(s, x + w, y, x + w, y + hh, { stroke: C.STAHLRAND, 'stroke-dasharray': '6 4' });
  s.append(el('circle', { cx: x + 80, cy: y + hh / 2, r: 30, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 2 }));
  mittellinie(s, x + 40, y + hh / 2, x + 120, y + hh / 2);
  mittellinie(s, x + 80, y + hh / 2 - 40, x + 80, y + hh / 2 + 40);
  t(s, x + 190, y + hh / 2 - 8, 'A_1', { 'text-anchor': 'middle', 'font-weight': 700 });
  t(s, x + 190, y + hh / 2 + 18, `${fmt(p.A1)} mm²`, { 'text-anchor': 'middle', 'font-size': 18 });
  t(s, x + w + 50, y + hh / 2 - 8, 'A_2', { 'text-anchor': 'middle', 'font-weight': 700 });
  t(s, x + w + 50, y + hh / 2 + 18, umgerechnet ? `${fmt(p.A2 * 100, 1)} mm²` : `${fmt(p.A2, 3)} cm²`, { 'text-anchor': 'middle', 'font-size': 18, fill: umgerechnet ? C.R : C.INK, 'font-weight': umgerechnet ? 700 : 400 });
  t(s, x + 80, y + hh + 34, `A_3 = ${fmt(p.A3, 1)} mm² (Bohrung)`, { 'text-anchor': 'middle', 'font-size': 18 });
  line(s, x + 80, y + hh / 2 + 30, x + 80, y + hh + 16, { stroke: C.GRAU });
  return s;
}

// ---------- Umlenkhebel ----------
export function winkelhebel(l: { F1: string; F2: string; l1: string; l2: string }) {
  const s = blatt(330, 'Umlenkhebel');
  const xD = 380, yD = 230, xA = 130, yB = 40;
  const arm = (x1: number, y1: number, x2: number, y2: number) => {
    line(s, x1, y1, x2, y2, { stroke: C.STAHLRAND, 'stroke-width': 18, 'stroke-linecap': 'round' });
    line(s, x1, y1, x2, y2, { stroke: C.STAHL, 'stroke-width': 13, 'stroke-linecap': 'round' });
  };
  arm(xA, yD, xD, yD);
  arm(xD, yD, xD, yB);
  s.append(el('circle', { cx: xD, cy: yD, r: 11, fill: '#fff', stroke: '#555', 'stroke-width': 2 }));
  s.append(el('circle', { cx: xD, cy: yD, r: 3, fill: '#555' }));
  s.append(el('path', { d: `M${xD - 22},${yD + 44} L${xD},${yD + 8} L${xD + 22},${yD + 44} Z`, fill: C.GESTELL, stroke: '#555' }));
  boden(s, xD - 40, yD + 44, 80, 10);
  kraft(s, xA, yD + 12, xA, yD + 86, l.F1, xA + 12, yD + 70, { 'font-size': GR });
  kraft(s, xD + 12, yB, xD + 110, yB, l.F2, xD + 30, yB - 16, { 'font-size': GR });
  mH(s, xA, xD, yD - 34, l.l1, yD - 12);
  mV(s, yB, yD, xD - 56, l.l2, xD - 12);
  t(s, xD + 22, yD + 6, 'Drehpunkt', { 'font-size': 18, fill: C.GRAU });
  return s;
}

// ---------- Gabelstapler ----------
export function stapler(l: { F: string; s: string; t: string }) {
  const s = blatt(330, 'Gabelstapler');
  const yB = 290;
  boden(s, 30, yB, 580, 12);
  // Fahrzeug
  s.append(el('rect', { x: 300, y: 190, width: 190, height: 80, rx: 10, fill: '#f2b43c', stroke: '#8a6a1a', 'stroke-width': 1.5 }));
  s.append(el('rect', { x: 380, y: 120, width: 90, height: 70, rx: 6, fill: 'none', stroke: '#555', 'stroke-width': 4 }));
  s.append(el('circle', { cx: 340, cy: 274, r: 18, fill: '#333' }));
  s.append(el('circle', { cx: 455, cy: 274, r: 18, fill: '#333' }));
  // Mast und Gabel oben
  s.append(el('rect', { x: 280, y: 60, width: 14, height: 222, fill: '#7d8791', stroke: '#444' }));
  const yG = 140;
  s.append(el('rect', { x: 170, y: yG, width: 118, height: 8, fill: '#555' }));
  kiste(s, 180, yG - 60, 96, 60);
  // Gabel unten (Start), gestrichelt
  s.append(el('rect', { x: 180, y: yB - 66, width: 96, height: 60, fill: 'none', stroke: '#8a6a3a', 'stroke-dasharray': '6 4' }));
  mV(s, yG, yB - 6, 70, l.s, 176);
  kraft(s, 228, yG - 50, 228, yG + 40, l.F, 220, yG + 34, { 'text-anchor': 'end', 'font-size': GR });
  geschw(s, 520, 220, 520, 130, 'v', 530, 172, { 'font-size': GR });
  t(s, 520, 46, l.t, { 'text-anchor': 'middle', 'font-weight': 600, fill: C.GRAU });
  return s;
}

// ---------- Drehen: Schnittkraft ----------
export function schnitt(l: { F: string; v: string }) {
  const s = blatt(320, 'Drehen: Schnittkraft und Schnittgeschwindigkeit');
  const cx = 230, cy = 160, r = 100;
  s.append(el('circle', { cx, cy, r, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  mittellinie(s, cx - r - 20, cy, cx + r + 20, cy);
  mittellinie(s, cx, cy - r - 20, cx, cy + r + 20);
  drehsinn(s, cx, cy, 60, true, -90, 110);
  t(s, cx - 5, cy + 27, 'Werkstück', { 'text-anchor': 'end', 'font-size': 18 });
  // Meissel rechts, Schneide am Punkt (cx + r, cy)
  const xs = cx + r;
  s.append(el('polygon', { points: `${xs},${cy} ${xs + 150},${cy - 18} ${xs + 150},${cy + 34} ${xs + 30},${cy + 34}`, fill: '#f3d98b', stroke: '#555', 'stroke-width': 1.5 }));
  t(s, xs + 100, cy + 26, 'Meissel', { 'text-anchor': 'middle', 'font-size': 18 });
  geschw(s, xs - 14, cy - 70, xs - 14, cy - 6, l.v, xs + 4, cy - 52, { 'font-size': GR }); // rechts neben dem Pfeil, ausserhalb des Werkstücks
  kraft(s, xs + 46, cy + 40, xs + 46, cy + 120, l.F, xs + 58, cy + 100, { 'font-size': GR });
  return s;
}

// ---------- Motor ----------
export function motor(l: { P: string; n: string; M: string }) {
  const s = blatt(290, 'Elektromotor');
  const x = 80, y = 80, w = 230, h = 130, cy = y + h / 2;
  s.append(el('rect', { x, y, width: w, height: h, rx: 12, fill: '#8fa3b5', stroke: '#3f4f5e', 'stroke-width': 2 }));
  for (let i = 1; i < 8; i++) line(s, x + (i * w) / 8, y + 8, x + (i * w) / 8, y + h - 8, { stroke: '#6e8296', 'stroke-width': 3 });
  s.append(el('rect', { x: x + 30, y: y + h, width: 40, height: 22, fill: '#6e8296' }));
  s.append(el('rect', { x: x + w - 70, y: y + h, width: 40, height: 22, fill: '#6e8296' }));
  boden(s, x - 10, y + h + 22, w + 20, 10);
  s.append(el('rect', { x: x + w, y: cy - 14, width: 150, height: 28, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  mittellinie(s, x + w - 20, cy, x + w + 180, cy);
  moment(s, x + w + 110, cy, 44, false);
  drehsinn(s, x + w + 110, cy, 62, false, 90, 100);
  t(s, x + w / 2, y - 18, l.P, { 'text-anchor': 'middle', 'font-weight': 600 });
  t(s, x + w + 110, cy - 56, l.M, { 'text-anchor': 'middle', fill: C.M, 'font-weight': 700 });
  t(s, x + w + 110, cy + 90, l.n, { 'text-anchor': 'middle', fill: C.V, 'font-weight': 700 });
  return s;
}

// ---------- Sicherungsblech ----------
/** Langloch-Form mit zwei Bohrungen. kontur: alle Schnittlinien blau. */
export function sicherungsblech(p: { B: number; e: number; d: number; s: number }, kontur = false) {
  const s = blatt(kontur ? 316 : 290, 'Sicherungsblech');
  const k = Math.min(330 / (p.e + p.B), 150 / p.B), R = (p.B / 2) * k, E = p.e * k, r = (p.d / 2) * k;
  const cx1 = 320 - E / 2, cx2 = 320 + E / 2, cy = 150;
  const st = kontur ? { stroke: C.L, 'stroke-width': 4 } : { stroke: C.STAHLRAND, 'stroke-width': 2 };
  s.append(el('path', { d: `M${cx1},${cy - R} H${cx2} A${R},${R} 0 0 1 ${cx2},${cy + R} H${cx1} A${R},${R} 0 0 1 ${cx1},${cy - R} Z`, fill: '#dbe8f6', ...st }));
  for (const cx of [cx1, cx2]) {
    s.append(el('circle', { cx, cy, r, fill: '#fff', ...st }));
    mittellinie(s, cx - r - 10, cy, cx + r + 10, cy);
    mittellinie(s, cx, cy - R - 10, cx, cy + R + 10);
  }
  mH(s, cx1, cx2, cy - R - 30, `${fmt(p.e)}`, cy - R - 10);
  mV(s, cy - R, cy + R, cx2 + R + 40, `${fmt(p.B)}`, cx2);
  t(s, cx1 - R - 8, cy + R + 36, `2 Bohrungen ⌀ ${fmt(p.d)}`, { 'font-size': 18, fill: C.L });
  t(s, cx2 + R + 60, cy + R + 36, `Blechdicke t = ${fmt(p.s)} mm`, { 'font-size': 18, 'text-anchor': 'end' });
  if (kontur) t(s, 320, cy + R + 72, 'blau: alle Schnittlinien', { 'text-anchor': 'middle', fill: C.L, 'font-weight': 700 });
  return s;
}

// ---------- Taschenrechner ----------
export function taschenrechner(p: { a: number; c: number; h: number; eingabe: string; anzeige: string; richtig?: boolean }) {
  const s = blatt(360, 'Trapez und Taschenrechner');
  // Trapez links
  const yB = 230, kw = Math.min(250 / p.a, 150 / p.h), A = p.a * kw, Cw = p.c * kw, H = p.h * kw, x0 = 40;
  const xc = x0 + (A - Cw) / 2;
  s.append(el('polygon', { points: `${x0},${yB} ${x0 + A},${yB} ${xc + Cw},${yB - H} ${xc},${yB - H}`, fill: '#dbe8f6', stroke: C.STAHLRAND, 'stroke-width': 2 }));
  mH(s, x0, x0 + A, yB + 36, `l_1 = ${fmt(p.a)}`, yB);
  mH(s, xc, xc + Cw, yB - H - 24, `l_2 = ${fmt(p.c)}`, yB - H);
  mV(s, yB - H, yB, x0 + A + 30, `b = ${fmt(p.h)}`, x0 + A);
  // Rechner rechts
  const xr = 380, yr = 58;
  s.append(el('rect', { x: xr, y: yr, width: 230, height: 280, rx: 16, fill: '#3b4550', stroke: '#222', 'stroke-width': 2 }));
  s.append(el('rect', { x: xr + 16, y: yr + 18, width: 198, height: 86, rx: 6, fill: '#d7e4c8', stroke: p.richtig === undefined ? '#555' : p.richtig ? C.M : C.F, 'stroke-width': p.richtig === undefined ? 1 : 3 }));
  t(s, xr + 26, yr + 46, p.eingabe, { 'font-size': p.eingabe.length > 17 ? 17 : 18, 'font-family': 'Geist Mono, monospace' });
  t(s, xr + 204, yr + 92, p.anzeige, { 'font-size': 28, 'text-anchor': 'end', 'font-weight': 700, 'font-family': 'Geist Mono, monospace' });
  const tasten = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '(', ')', '+'];
  tasten.forEach((k, i) => {
    const x = xr + 20 + (i % 4) * 50, y = yr + 122 + Math.floor(i / 4) * 38;
    s.append(el('rect', { x, y, width: 42, height: 30, rx: 5, fill: '+−×÷'.includes(k) ? '#f2b43c' : '#e4e8ec' }));
    t(s, x + 21, y + 22, k, { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 600 });
  });
  t(s, xr + 115, 40, p.richtig ? 'mit Klammer' : 'Eingabe von Mia', { 'text-anchor': 'middle', 'font-weight': 600, fill: p.richtig ? C.M : C.GRAU });
  return s;
}

// ---------- Was wäre wenn ----------
export function faktorBild(f: string, z: string, kwort: string, titel: string) {
  const s = blatt(220, titel);
  formel(s, 320, 96, hervor(f, z), { gr: 30, anker: 'middle' });
  t(s, 320, 170, `${z} wird ${kwort}.`, { 'text-anchor': 'middle', fill: C.R, 'font-weight': 700, 'font-size': 20 });
  t(s, 320, 200, 'Wie ändert sich das Resultat?', { 'text-anchor': 'middle', fill: C.GRAU });
  return s;
}

// ---------- Einheiten-Treppe (Wissen) ----------
/** Treppe: pro Stufe 1 Stelle (Länge), 2 Stellen (Fläche), 3 Stellen (Volumen). */
export function einheitenTreppe() {
  const s = blatt(300, 'Stellen pro Stufe');
  const stufen = [['km', 'km²', 'km³'], ['m', 'm²', 'm³'], ['dm', 'dm²', 'dm³ = l'], ['cm', 'cm²', 'cm³ = ml'], ['mm', 'mm²', 'mm³']];
  // Alles blau (Längen-Familie). Grün und Orange sind für Momente und Energie reserviert.
  const spalten = [['Länge', '· 10', C.L], ['Fläche', '· 100', C.L], ['Volumen', '· 1000', C.L]] as const;
  spalten.forEach(([name, f, farbe], j) => {
    const x0 = 24 + j * 202;
    t(s, x0 + 6, 32, name, { 'font-weight': 700, fill: farbe });
    t(s, x0 + 6, 54, `nach unten ${f}`, { 'font-size': 18, fill: C.GRAU });
    stufen.slice(1).forEach((st, i) => {
      const x = x0 + i * 30, y = 78 + i * 50;
      s.append(el('rect', { x, y, width: 116, height: 40, rx: 6, fill: '#f4f6f8', stroke: farbe, 'stroke-width': 1.6 }));
      t(s, x + 10, y + 27, st[j], { 'font-weight': 600 });
    });
  });
  t(s, 24, 290, 'Ausnahme Masse: t, kg, g, mg je 3 Stellen (Faktor 1000).', { 'font-size': 18, fill: C.GRAU });
  return s;
}

// ---------- Anatomie einer Grösse (Wissen) ----------
export function groesse() {
  const s = blatt(230, 'Aufbau einer Grösse');
  t(s, 120, 120, '12', { 'font-size': 64, 'font-weight': 700, fill: C.L });
  t(s, 220, 120, 'k', { 'font-size': 64, 'font-weight': 700, fill: C.R });
  t(s, 262, 120, 'N', { 'font-size': 64, 'font-weight': 700, fill: C.F });
  t(s, 160, 168, 'Zahlenwert', { 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  line(s, 160, 134, 160, 150, { stroke: C.L });
  t(s, 236, 200, 'Vorsatz (k = 10³)', { 'text-anchor': 'middle', fill: C.R, 'font-weight': 600 });
  t(s, 284, 36, 'Einheit (Newton)', { 'text-anchor': 'middle', fill: C.F, 'font-weight': 600 });
  line(s, 236, 132, 236, 180, { stroke: C.R });
  line(s, 284, 44, 284, 68, { stroke: C.F });
  t(s, 400, 120, '= 12 · 10³ N', { 'font-size': 26 });
  t(s, 400, 160, '= 12 000 N', { 'font-size': 26, 'font-weight': 700 });
  return s;
}
