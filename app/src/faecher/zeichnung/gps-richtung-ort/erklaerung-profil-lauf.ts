// Bild-Erklärung «Richtung und Ort», Karten «Profil» und «Lauf»: ro6–ro10.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, txt } from '../../../core/draw/svg';
import { z } from '../../../core/gps';
import { E, dazu, gegGes, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l, r, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { hs } from '../gps-werkstatt/aufgaben';
import { band, bezugL, bild, dp, einPfeil, haken, kasten, kr, lin, messBild, paar, poly, rahmenListe, ring, strich, t, zonenBild, type S, type ZArt } from '../geometrische-tolerierung/erklaerung-bilder';
import * as B from './bilder';
import { einfacherLauf, gesamtLauf, spann } from './rechnen';

const um = (n: number) => (n / 1000).toFixed(3).replace('.', ',').replace('-', '−');
const h2 = (n: number) => fmt(n / 100, 2);
const ja = (g: boolean) => (g ? '<b>gut</b>' : '<b>Ausschuss</b>');
const pfad = (s: S, d: string, o: Record<string, string | number> = {}) => s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 2.6, ...o }));

// ---------- ro6: Tonne und Banane mit Zone ----------
/** Tonne: Mantellinie krumm, Achse gerade. f/t = Verhältnis zur Zone. */
const tonne = (o: { mantel?: number; achse?: boolean; masse?: [string, string]; f?: string }): Bild => bild(o.f || o.masse ? 262 : 230, 'Tonne', (s) => {
  const f = 30, yo = 80, yu = 190; // Enden 80 … 190, Mitte 50 … 220
  if (o.mantel) { const h = f / o.mantel; poly(s, [[80, 80 - h], [560, 80 - h], [560, 80], [80, 80]], { fill: '#fde7d9', stroke: C.V, 'stroke-width': 1.6 }); }
  pfad(s, `M110,${yo} Q320,${yo - 2 * f} 530,${yo} L530,${yu} Q320,${yu + 2 * f} 110,${yu}Z`, { fill: '#eef2f7', 'fill-opacity': 0.75 });
  if (o.achse) band(s, 90, 135, 550, 135, 26);
  lin(s, 90, 135, 550, 135, { stroke: o.achse ? C.V : C.GRAU, 'stroke-width': o.achse ? 2.6 : 1.2, 'stroke-dasharray': '16 4 2 4' });
  if (o.masse) { dp(s, 320, 51, 320, 219, 'L'); t(s, 330, 116, o.masse[0], { fill: C.L }); dp(s, 140, 73, 140, 197, 'L'); t(s, 150, 116, o.masse[1], { fill: C.L }); }
  if (o.f) { lin(s, 110, 80, 590, 80, { stroke: C.L, 'stroke-dasharray': '6 4' }); lin(s, 320, 50, 590, 50, { stroke: C.L, 'stroke-dasharray': '6 4' }); dp(s, 575, 50, 575, 80, 'L'); t(s, 584, 71, o.f, { fill: C.L, 'font-size': 18 }); }
});
/** Krummer Bolzen mit Zone der Achse. k = f : t. */
const banane = (k: number): Bild => bild(230, 'Krummer Bolzen', (s) => {
  const h = 34 / k, b = 34;
  pfad(s, `M110,95 Q320,${95 - 2 * b} 530,95 L530,175 Q320,${175 - 2 * b} 110,175Z`, { fill: '#eef2f7' });
  band(s, 90, 135 - b / 2, 550, 135 - b / 2, h); pfad(s, `M110,135 Q320,${135 - 2 * b} 530,135`, { stroke: C.INK, 'stroke-width': 2.8, 'stroke-dasharray': '16 4 2 4' });
  t(s, 90, 216, 'orange: Zone für die Achse', { fill: C.V });
});

// ---------- ro7: Wölbung ----------
const wahr = (dh: number, t0: number) => Math.min(42, (dh / (t0 / 2)) * 11);
/** Zone um die ideale Wölbung, vergrössert. */
const halb = (w: string): Bild => bild(230, 'Zone um die ideale Fläche', (s) => {
  const P = (d: number) => `M90,${150 - d} Q320,${50 - d} 550,${150 - d}`;
  pfad(s, `${P(30)} L550,180 Q320,80 90,180Z`, { fill: '#fde7d9', stroke: C.V, 'stroke-width': 1.6 }); pfad(s, P(0), { stroke: C.V, 'stroke-dasharray': '9 5', 'stroke-width': 2 });
  dp(s, 320, 100, 320, 70, 'L'); dp(s, 320, 100, 320, 130, 'L'); t(s, 334, 92, w, { fill: C.L }); t(s, 334, 122, w, { fill: C.L }); t(s, 90, 216, 'gestrichelt: theoretisch genaue Fläche', { fill: C.V });
});
const linieFlaeche = (): Bild => {
  const B0 = (s: S, i: number) => pfad(s, `M${30 + i * 26},${150 - i * 26} q75,-60 150,0 l0,-12 q-75,-60 -150,0Z`, { fill: '#fde7d9', stroke: C.V, 'stroke-width': 1.4 });
  const L = (s: S, i: number) => pfad(s, `M${30 + i * 26},${144 - i * 26} q75,-60 150,0`, { 'stroke-width': 2.6 });
  return paar({ t: '⌒ jede Linie einzeln', z: (s) => [3, 2, 1, 0].forEach((i) => { B0(s, i); L(s, i); }) }, { t: '⌓ ganze Fläche', z: (s) => { pfad(s, 'M30,150 q75,-60 150,0 l78,-78 l0,-12 q-75,-60 -150,0 l-78,78Z', { fill: '#fde7d9', stroke: C.V, 'stroke-width': 1.4 }); pfad(s, 'M30,144 q75,-60 150,0 l78,-78 q-75,-60 -150,0Z', { fill: '#d6dde6', 'fill-opacity': 0.8 }); } }, 180);
};

// ---------- ro8: Messuhr an der Bundwelle (Lage wie bundwelle: Bund x 304 … 368, y 112 … 312) ----------
/** Masszahlen wieder über die hervorgehobene Achse legen. */
const zahlenVorne = (s: S) => s.querySelectorAll('text[data-mass]').forEach((n) => s.append(n));
const uhrAn = (axial: boolean, gesamt: boolean): Bild => dazu(() => B.bundwelle({ axial }), (s) => {
  bezugL(s, 64, 212, 576, 212); zahlenVorne(s);
  const uhr = (cx: number, cy: number, x: number, y: number) => { lin(s, cx, cy, x, y, { 'stroke-width': 3 }); kr(s, cx, cy, 24, { fill: '#fff' }); lin(s, cx, cy, cx + 9, cy - 13, { stroke: C.M, 'stroke-width': 2.4 }); kr(s, x, y, 4, { fill: C.INK }); };
  if (axial) { uhr(232, 126, 302, 126); if (gesamt) einPfeil(s, 288, 132, 288, 166, 'M'); } else { uhr(320, 48, 320, 110); if (gesamt) einPfeil(s, 326, 98, 366, 98, 'M'); }
  s.append(el('path', { d: 'M596,190 A22 22 0 1 1 596,234', fill: 'none', stroke: C.M, 'stroke-width': 2.2 })); einPfeil(s, 598, 234, 592, 234, 'M');
});
const L8 = [
  { n: 'Einfacher Lauf radial', sym: 'lauf' as const, ax: false, ges: false, art: 'lauf' as ZArt, zone: (w: string) => `zwei Kreise in jedem Querschnitt, Abstand ${w}`, satz: 'Die Uhr steht still. Jeder Querschnitt hat seine eigene Zone.', nah: 'Zwei Zylinder wären falsch: Dafür müsste die Uhr über die ganze Breite fahren.' },
  { n: 'Gesamtlauf radial', sym: 'gesamtlauf' as const, ax: false, ges: true, art: 'gesamtlauf' as ZArt, zone: (w: string) => `zwei Zylinder um die Achse, Abstand ${w}`, satz: 'Die Uhr fährt über die ganze Breite. Alle Punkte teilen sich eine Zone.', nah: 'Zwei Kreise wären falsch: So prüft man nur einzelne Querschnitte.' },
  { n: 'Einfacher Lauf axial', sym: 'lauf' as const, ax: true, ges: false, art: 'laufAxial' as ZArt, zone: (w: string) => `zwei Kreise auf jedem Radius, axialer Abstand ${w}`, satz: 'Die Uhr steht still. Jeder Radius hat seine eigene Zone.', nah: 'Zwei Ebenen wären falsch: Dafür müsste die Uhr von aussen nach innen fahren.' },
  { n: 'Gesamtlauf axial', sym: 'gesamtlauf' as const, ax: true, ges: true, art: 'gesamtAxial' as ZArt, zone: (w: string) => `zwei Ebenen senkrecht zur Achse, Abstand ${w}`, satz: 'Die Uhr fährt über die ganze Planfläche. Alle Punkte teilen sich eine Zone.', nah: 'Zwei Kreise wären falsch: So prüft man nur einzelne Radien.' },
];

// ---------- ro9: Formen der Planfläche ----------
/** hohl = Anzeige wird nach innen kleiner, die Fläche weicht von der Uhr zurück. */
const kegel = (hohl: boolean): Bild => paar({ t: hohl ? 'kegelig, innen tiefer' : 'kegelig, innen höher', gut: true, z: (s) => flaeche(s, false, hohl) }, { t: 'schief', gut: false, z: (s) => flaeche(s, true) }, 200);
function flaeche(s: S, schief: boolean, hohl = false) {
  poly(s, [[20, 80], [120, 80], [120, 120], [20, 120]]); poly(s, schief ? [[120, 20], [150, 20], [184, 180], [120, 180]] : hohl ? [[120, 20], [178, 20], [150, 100], [178, 180], [120, 180]] : [[120, 20], [150, 20], [178, 100], [150, 180], [120, 180]]);
  bezugL(s, 6, 100, 290, 100);
  for (const [y, x] of schief ? [[36, 154], [164, 180]] : hohl ? [[36, 172], [164, 172]] : [[36, 156], [164, 156]]) kr(s, x, y, 5, { fill: C.L, stroke: C.L });
  t(s, 196, 34, 'ein Radius:', { 'font-size': 18, fill: C.L }); t(s, 196, 58, schief ? 'ungleich' : 'gleich', { 'font-size': 18, fill: C.L });
}

// ---------- ro10 ----------
const WI = ['0°', '90°', '180°', '270°'];
/** Querschnitt mit Drehachse und vier Anzeigen; hell = diese zwei Werte. */
const quer = (w: number[], hell: number[] = []): Bild => bild(330, 'Vier Anzeigen am Querschnitt', (s) => {
  const cx = 320, cy = 165, R = 84;
  kr(s, cx, cy, R, { fill: '#eef2f7' }); lin(s, cx - 120, cy, cx + 120, cy, { stroke: C.GRAU, 'stroke-dasharray': '14 4 2 4' }); lin(s, cx, cy - 110, cx, cy + 110, { stroke: C.GRAU, 'stroke-dasharray': '14 4 2 4' });
  kr(s, cx, cy, 5, { fill: C.R, stroke: C.R }); t(s, cx + 10, cy + 26, 'A-B', { fill: C.R });
  const O = [[cx + 128, cy - 6, 'start'], [cx, 24, 'middle'], [cx - 128, cy - 6, 'end'], [cx, 296, 'middle']] as const;
  w.forEach((x, i) => {
    const an = hell.includes(i), [X, Y, a] = O[i], p = [[cx + R, cy], [cx, cy - R], [cx - R, cy], [cx, cy + R]][i];
    kr(s, p[0], p[1], 7, { fill: an ? '#e0b400' : C.L, stroke: C.L });
    const senk = i % 2 === 1;
    t(s, X, Y, senk ? `${WI[i]}: ${x > 0 ? '+' : ''}${um(x)}` : WI[i], { 'text-anchor': a, fill: an || !hell.length ? C.L : C.GRAU, 'font-weight': an ? 700 : 500 });
    if (!senk) t(s, X, Y + 26, `${x > 0 ? '+' : ''}${um(x)}`, { 'text-anchor': a, fill: an || !hell.length ? C.L : C.GRAU, 'font-weight': an ? 700 : 500 });
  });
});
const eDreieck = (a: string, b: string, e: string, ax: number, ay: number): Bild => bild(270, 'Versatz als Dreieck', (s) => {
  const k = 170 / Math.max(ax, ay), X = 200 + ax * k, y0 = 210;
  lin(s, 200, y0, X, y0, { stroke: C.L, 'stroke-width': 4 }); lin(s, X, y0, X, y0 - ay * k, { stroke: C.L, 'stroke-width': 4 }); lin(s, 200, y0, X, y0 - ay * k, { stroke: C.R, 'stroke-width': 4 });
  kr(s, 200, y0, 6, { fill: C.INK }); kr(s, X, y0 - ay * k, 6, { fill: C.R, stroke: C.R });
  t(s, (200 + X) / 2, y0 + 28, a, { 'text-anchor': 'middle', fill: C.L }); t(s, X + 14, y0 - (ay * k) / 2 + 6, b, { fill: C.L }); t(s, (200 + X) / 2 - 16, y0 - (ay * k) / 2 - 8, e, { 'text-anchor': 'end', fill: C.R, 'font-weight': 600 });
});
/** Zone ⌀t um A-B, wirkliche Achse im Abstand e. */
const koaxZone = (e: number, T: number, o: { d?: boolean; gut?: boolean }): Bild => bild(260, 'Zone um A-B', (s) => {
  const k = 95 / Math.max(e, T / 2), cx = 220, cy = 130, x = cx + e * k * 0.8, y = cy - e * k * 0.6;
  kr(s, cx, cy, (T / 2) * k, { fill: '#fde7d9', stroke: C.V, 'stroke-width': 1.8 }); if (o.d) kr(s, cx, cy, e * k, { stroke: C.L, 'stroke-dasharray': '7 5', 'stroke-width': 1.8 });
  lin(s, cx - 115, cy, cx + 115, cy, { stroke: C.GRAU, 'stroke-dasharray': '14 4 2 4' }); lin(s, cx, cy, x, y, { stroke: C.L, 'stroke-width': 3 });
  kr(s, cx, cy, 6, { fill: C.R, stroke: C.R }); kr(s, x, y, 6, { fill: C.INK });
  t(s, 370, 50, `orange: Zone ⌀${um(T)}`, { fill: C.V }); t(s, 370, 80, `blau: e = ${um(e)}`, { fill: C.L }); if (o.d) t(s, 370, 110, `Kreis: ⌀${um(2 * e)}`, { fill: C.L }); t(s, 370, 150, 'violett: Achse A-B', { fill: C.R }); t(s, 370, 180, 'schwarz: Ist-Achse');
  if (o.gut !== undefined) haken(s, 384, 212, o.gut);
});
/** Anzeige über eine Umdrehung mit den vier Messpunkten. */
const kurve = (ex: number, ey: number, c: number): Bild => bild(300, 'Anzeige bei einer Umdrehung', (s) => {
  const e = Math.hypot(ex, ey), X = (g: number) => 60 + (g / 360) * 430, Y = (w: number) => 140 - ((w - c) / e) * 90, f = (g: number) => c + ex * Math.cos((g * Math.PI) / 180) + ey * Math.sin((g * Math.PI) / 180), p: string[] = [];
  for (let g = 0; g <= 360; g += 4) p.push(`${X(g)},${Y(f(g)).toFixed(1)}`);
  s.append(el('polyline', { points: p.join(' '), fill: 'none', stroke: C.INK, 'stroke-width': 2.6 }));
  for (const y of [50, 230]) lin(s, 50, y, 560, y, { stroke: C.V, 'stroke-dasharray': '6 4' }); dp(s, 540, 50, 540, 230); t(s, 552, 146, '2 · e', { fill: C.V });
  [0, 90, 180, 270].forEach((g) => { kr(s, X(g), Y(f(g)), 7, { fill: C.L, stroke: C.L }); t(s, X(g), 262, `${g}°`, { 'text-anchor': 'middle', fill: C.L }); });
  const gm = ((Math.atan2(ey, ex) * 180) / Math.PI + 360) % 360; for (const g of [gm, (gm + 180) % 360]) kr(s, X(g), Y(f(g)), 9, { stroke: '#e0b400', 'stroke-width': 4 });
  txt(s, 60, 290, 'blau: gemessen, gelb: höchster und tiefster Punkt', { 'font-size': 19 });
});

export const PROFIL_LAUF: SchrittMap = {
  ro6: (p: { t: number; du: number; f: number }) => {
    const T = h2(p.t), b: Bild = () => B.zweiBolzen(T), dm = (11.9 + p.du / 100).toFixed(2).replace('.', ','), F = fmt(p.du / 200, 3), g1 = p.du / 2 <= p.t, g3 = p.f <= p.t;
    return E([
      [gegGes(`Geradheit ${v(T)} und ${v(`⌀${T}`)}, Tonne ${l(`d<sub>Mitte</sub> = ${dm}`)}, ${l('d<sub>Ende</sub> = 11,90')}, Banane ${l(`f = ${h2(p.f)} mm`)}`, 'was toleriert ist, Abweichung der Tonne, drei Urteile'), b],
      ['a) Schau, wohin der Pfeil zeigt. Bei 1 trifft er den Mantel, weit weg von der Masslinie. Toleriert ist <b>jede Mantellinie für sich</b>.', strich(b, [120, 112, 504, 112])],
      [`b) Bei 2 steht der Pfeil in Verlängerung der Masslinie. Das meint die Achse. Mit ⌀ ist die Zone <b>ein Zylinder ⌀${T} um die gerade Achse</b>.`, dazu(b, (s) => band(s, 100, 376, 524, 376, 18))],
      ['Teil T ist in der Mitte dicker. Der Unterschied verteilt sich auf oben und unten. Eine Mantellinie bekommt nur die Hälfte.', tonne({ masse: [dm, '11,90'] })],
      [`c) Einsetzen: ${eq(`f = (${dm} − 11,90) : 2 = ${l(`${F} mm`)}`)}`, mitZeilen(tonne({ f: F }), [`f = (${dm} − 11,90) : 2 = ${F} mm`], { resultat: true })],
      [`d) Zone am Mantel: ${F} mm ${g1 ? '≤' : '>'} ${T} mm. ${g1 ? 'Die krumme Mantellinie hat Platz' : 'Die Mantellinie ragt heraus'}: ${ja(g1)}.`, tonne({ mantel: p.du / 2 / p.t })],
      ['e) Zeichnung 2 schaut nur auf die Achse. Die Tonne ist überall gleich um die Achse herum dicker. Die Achse bleibt gerade: <b>gut</b>.', tonne({ achse: true })],
      [`f) Bei Teil K ist die Achse selbst krumm: ${h2(p.f)} mm ${g3 ? '≤' : '>'} ${T} mm. ${g3 ? 'Sie bleibt im Zylinder' : 'Sie ragt aus dem Zylinder'}: ${ja(g3)}.`, banane(p.f / p.t)],
      [`Kontrolle zu c): Rechne zurück. 11,90 + 2 · ${F} = ${dm} mm. Das ist der Durchmesser in der Mitte.`, mitZeilen(tonne({ masse: [dm, '11,90'] }), [`11,90 + 2 · ${F} = ${dm} mm`])],
    ]);
  },

  ro7: (p: { R: number; H: number; t: number; dh: number }) => {
    const T = h2(p.t), e = fmt(p.t / 200, 3), D = h2(p.dh), gut = p.dh * 2 <= p.t, mit = [z('flaechenprofil', T, ['A', 'B'])], ohne = [z('flaechenprofil', T, [])], ist = wahr(p.dh, p.t);
    const zb = (i: number, fest: boolean): Bild => () => B.druckstueck({ R: p.R, H: p.H, zeilen: fest ? mit : ohne, zone: { ist: i, fest } });
    return E([
      [gegGes(`R ${p.R}, Höhe ${p.H}, Zonenweite ${v(`t = ${T} mm`)}, Wölbung ${l(`${D} mm`)} zu hoch`, 'Rahmen, grösste Abweichung e nach oben, Urteil mit und ohne Bezug'), () => B.druckstueck({ R: p.R, H: p.H })],
      [`Die Masse im Rechteck ergeben die perfekte Wölbung. Gezählt wird ab ${r('A')} und ${r('B')}. Darum herum liegt die ${v('Zone')}.`, dazu(zb(0, true), (s) => { bezugL(s, 150, 310, 430, 310, true); lin(s, 150, 160, 150, 310, { stroke: C.R, 'stroke-width': 5 }); })],
      [`a) Es geht um die ganze Fläche, also Flächenprofil ⌓. Kein ⌀. Richtig: <b>Flächenprofil | ${T} | A | B</b>.`, rahmenListe([mit, 'Form und Lage zu A, B', true])],
      [`b) Die Zone liegt zur Hälfte aussen, zur Hälfte innen: ${eq(`e = ${T} : 2 = ${l(`${e} mm`)}`)}`, mitZeilen(halb(e), [`e = ${T} : 2 = ${e} mm`], { resultat: true })],
      [`c) Mit A und B steht die Zone fest. Lege die Wölbung ${D} mm höher hinein: ${D} mm ${gut ? '≤' : '>'} ${e} mm, also ${ja(gut)}.`, dazu(zb(ist, true), (s) => haken(s, 80, 120, gut))],
      ['d) Ohne Bezug zählt nur die Form. Die Zone wandert mit der Wölbung nach oben. Der Radius stimmt: <b>gut</b>.', dazu(zb(ist, false), (s) => haken(s, 80, 120, true))],
      [`Kontrolle zu c): Der höchste erlaubte Scheitel liegt bei ${p.H} + ${e} = ${fmt(p.H + p.t / 200, 3)} mm. Gemessen sind ${p.H} + ${D} = ${fmt(p.H + p.dh / 100, 3)} mm. ${gut ? 'Das ist tiefer' : 'Das ist höher'}. Gleiches Urteil.`, dazu(zb(ist, true), (s) => { kr(s, 290, 130 - ist, 12, { stroke: '#e0b400', 'stroke-width': 4 }); })],
      ['e) Beim Linienprofil gilt: <b>Jede Schnittlinie wird einzeln geprüft.</b> Die Zone wird dabei nicht breiter. Das Flächenprofil prüft alles zusammen und ist strenger.', linieFlaeche()],
    ]);
  },

  ro8: (p: { v: number; t: string }) => {
    const L = L8[p.v], b: Bild = () => B.bundwelle({ axial: L.ax }), zl = [z(L.sym, p.t, ['A-B'])], alt = p.v < 2 ? 'Achse A' : 'Bezugsachse A';
    return E([
      ['Hol zwei Dinge aus dem Text: Wie steht die Uhr, quer oder längs zur Achse? Und fährt sie mit oder bleibt sie stehen?', b],
      [`Die Welle dreht um die ${r('gemeinsame Achse A-B')}. ${L.ax ? 'Die Uhr steht längs zur Achse auf der Planfläche: axial.' : 'Die Uhr steht quer zur Achse auf dem Mantel: radial.'} ${L.ges ? 'Der grüne Pfeil zeigt: Sie fährt mit.' : 'Sie fährt nicht mit.'}`, uhrAn(L.ax, L.ges)],
      [`a) ${L.ges ? 'Mitfahren heisst Gesamtlauf, Symbol mit zwei Pfeilen' : 'Stehen bleiben heisst Einfacher Lauf, Symbol mit einem Pfeil'}. Rahmen: <b>${L.ges ? 'Gesamtlauf' : 'Einfacher Lauf'} | ${p.t} | A-B</b>. Nie mit ⌀, denn toleriert ist eine Fläche.`, () => B.bundwelle({ axial: L.ax, zeilen: zl })],
      [`b) Beides zusammen gibt den Namen: <b>${L.n}</b>. Im Rahmen steht ${L.ax ? '«axial»' : '«radial»'} nicht. Das zeigt nur der Pfeil am Teil.`, ring(() => B.bundwelle({ axial: L.ax, zeilen: zl }), L.ax ? 296 : 336, L.ax ? 140 : 108, 26)],
      [`c) ${L.satz} Die Zone: <b>${L.zone(p.t)}</b>.`, tausche(zonenBild(L.art, { w: p.v === 0 ? 't' : p.t, links: L.ax }), [alt, `${alt}-B`])],
      [L.nah, uhrAn(L.ax, !L.ges)],
      ['d) A-B in einem Feld: beide Sitze bilden eine Achse. A | B in zwei Feldern ist eine Rangordnung: <b>A ist Primärbezug, B richtet nur noch den Rest aus.</b>', rahmenListe([zl, 'eine gemeinsame Achse', true], [[z(L.sym, p.t, ['A', 'B'])], 'zuerst A, dann B', false])],
    ]);
  },

  ro9: (p: { w: number[][]; te: number; tg: number }) => {
    const b: Bild = () => B.planPruefen(p.w[0][0] / 100), S0 = p.w.map(spann), e = einfacherLauf(p.w), g = gesamtLauf(p.w), al = p.w.flat(), mx = Math.max(...al), mn = Math.min(...al), i = S0.indexOf(e), ge = e <= p.te, gg = g <= p.tg, w0 = p.w[0];
    const m0 = Math.max(...w0), n0 = Math.min(...w0), mit = p.w.map((x) => fmt(x.reduce((a, c) => a + c, 0) / 400, 4).replace('-', '−')), st = ['0°', '90°', '180°', '270°'], st3 = ['', '', '', ''];
    return E([
      [gegGes(`Einfacher Lauf ${v(`${h2(p.te)} mm`)}, Gesamtlauf ${v(`${h2(p.tg)} mm`)} zu A, 12 Anzeigen auf drei Radien`, 'Ausschlag Stelle 1, beide Laufabweichungen, zwei Urteile, Form'), b],
      [`Die Welle dreht um ${r('A')}. Die Uhr steht längs zur Achse: axial. Drei Kreise werden abgetastet. Die Uhr wird dazwischen nicht neu auf 0 gestellt.`, dazu(b, (s) => { bezugL(s, 32, 216, 392, 216); zahlenVorne(s); })],
      [`a) Stelle 1: ${eq(`${hs(m0)} − (${hs(n0)}) = ${l(`${h2(S0[0])} mm`)}`)}`, mitZeilen(messBild([{ n: 'Stelle 1', w: w0, f: true, st }]), [`${hs(m0)} − (${hs(n0)}) = ${h2(S0[0])} mm`], { resultat: true })],
      [`b) Einfacher Lauf: jede Stelle für sich. Ausschläge: ${S0.map(h2).join(' · ')} mm. Der grösste zählt: ${l(`${h2(e)} mm`)} (Stelle ${i + 1}).`, messBild(p.w.map((x, k) => ({ n: `Stelle ${k + 1}`, w: x, f: true, st: st3, fuss: `${h2(S0[k])} mm` })))],
      [`c) Gesamtlauf: alle zwölf Werte zusammen: ${eq(`${hs(mx)} − (${hs(mn)}) = ${l(`${h2(g)} mm`)}`)}`, messBild(p.w.map((x, k) => ({ n: `Stelle ${k + 1}`, w: x, st: st3, tol: g, ab: mn })), { tolText: `gemeinsames Band: ${h2(g)} mm` })],
      [`d) Beim Einfachen Lauf bekommt jede Stelle ihre eigene Zone: ${h2(e)} mm ${ge ? '≤' : '>'} ${h2(p.te)} mm. Urteil: ${ja(ge)}.`, messBild(p.w.map((x, k) => ({ n: `Stelle ${k + 1}`, w: x, st: st3, tol: p.te, gut: S0[k] <= p.te, fuss: `${h2(S0[k])} mm` })), { tolText: `eigene Zone je ${h2(p.te)} mm` })],
      [`e) Beim Gesamtlauf teilen sich alle Stellen eine Zone: ${h2(g)} mm ${gg ? '≤' : '>'} ${h2(p.tg)} mm. Urteil: ${ja(gg)}.`, messBild(p.w.map((x, k) => ({ n: `Stelle ${k + 1}`, w: x, st: st3, tol: p.tg, ab: mn })), { tolText: `eine Zone für alle: ${h2(p.tg)} mm` })],
      [`Kontrolle: Der Gesamtlauf kann nie kleiner sein als der Einfache Lauf. ${h2(g)} ≥ ${h2(e)} mm: Das stimmt.`, kasten(messBild(p.w.map((x, k) => ({ n: `Stelle ${k + 1}`, w: x, st: st3, tol: g, ab: mn, f: true }))), [216 - 208 + i * 208, 34, 208, 220])],
      [`f) Mittelwerte von aussen nach innen: ${mit.join(' · ')} mm. Jeder Kreis läuft ruhig, liegt aber anders tief. <b>Sie ist leicht kegelig.</b> Eine schiefe Fläche schlägt auf jedem Kreis aus.`, kegel(p.w[2].reduce((a, c) => a + c, 0) < p.w[0].reduce((a, c) => a + c, 0))],
    ]);
  },

  ro10: (p: { ex: number; ey: number; c: number; t: number }) => {
    const w = [p.c + p.ex, p.c + p.ey, p.c - p.ex, p.c - p.ey], A = (n: number) => um(Math.abs(n)), e = Math.hypot(p.ex, p.ey), gut = 2 * e <= p.t, sw = Math.max(...w) - Math.min(...w), n = (x: number) => (x < 0 ? `(${um(x)})` : um(x));
    const L: Bild = () => B.versatzBild({ ex: p.ex, ey: p.ey, e: um(e), exT: A(p.ex), eyT: A(p.ey) }), dr = (x: string) => eDreieck(A(p.ex), A(p.ey), x, Math.abs(p.ex), Math.abs(p.ey));
    return E([
      [gegGes(`Koaxialität ${v(`⌀${um(p.t)} mm`)} zu A-B, vier Anzeigen am runden Sitz`, 'Versatz in zwei Richtungen, e, Abweichung f, Urteil, Ausschlag'), quer(w)],
      [`Die Welle dreht um ${r('A-B')}. Ist der Sitz versetzt, zeigt die Uhr auf einer Seite mehr und gegenüber gleich viel weniger. Vergleiche darum gegenüberliegende Werte.`, quer(w, [0, 2])],
      [`a) 0° gegen 180°: ${eq(`e<sub>x</sub> = (${um(w[0])} − ${n(w[2])}) : 2 = ${um(p.ex)} mm`)} Betrag: ${eq(l(`${A(p.ex)} mm`))}`, mitZeilen(quer(w, [0, 2]), [`e_x = (${um(w[0])} − ${n(w[2])}) : 2 = ${um(p.ex)} mm`], { resultat: true })],
      [`b) 90° gegen 270°: ${eq(`e<sub>y</sub> = (${um(w[1])} − ${n(w[3])}) : 2 = ${um(p.ey)} mm`)} Betrag: ${eq(l(`${A(p.ey)} mm`))}`, mitZeilen(quer(w, [1, 3]), [`e_y = (${um(w[1])} − ${n(w[3])}) : 2 = ${um(p.ey)} mm`], { resultat: true })],
      ['Die zwei Richtungen stehen rechtwinklig. Der wirkliche Versatz e ist die schräge Seite. Das Bild zeigt die Beträge, stark vergrössert.', dr('e = ?')],
      [`c) Einsetzen: ${eq(`e = √(${A(p.ex)}² + ${A(p.ey)}²) = ${l(`${um(e)} mm`)}`)}`, mitZeilen(dr(um(e)), [`e = √(${A(p.ex)}² + ${A(p.ey)}²) = ${um(e)} mm`], { resultat: true })],
      [`d) Die Zone ist ein ${v('Zylinder')} um A-B. Ihr Mass ist ein Durchmesser, e ist nur ein Radius. Darum doppelt: ${eq(`f = 2 · ${um(e)} = ${l(`${um(2 * e)} mm`)}`)}`, mitZeilen(koaxZone(e, p.t, { d: true }), [`f = 2 · ${um(e)} = ${um(2 * e)} mm`], { resultat: true })],
      [`e) ${um(2 * e)} mm ${gut ? '≤' : '>'} ${um(p.t)} mm. ${gut ? 'Die Achse liegt in der Zone' : 'Die Achse liegt ausserhalb'}: ${ja(gut)}.`, koaxZone(e, p.t, { gut })],
      [`f) Beim Drehen kreist die Achse um A-B. Der Mantel geht um e hoch und um e tief. Ausschlag: ${eq(`2 · ${um(e)} = ${l(`${um(2 * e)} mm`)}`)}`, L],
      [`g) Die vier Werte haben nur ${um(sw)} mm Spannweite. <b>Der höchste Punkt liegt zwischen zwei Messwinkeln.</b> Darum immer eine ganze Umdrehung ablesen.`, kurve(p.ex, p.ey, p.c)],
      [`Kontrolle: Gegenüberliegende Werte haben bei einem runden Sitz dieselbe Mitte. (${um(w[0])} + ${n(w[2])}) : 2 = ${um(p.c)} und (${um(w[1])} + ${n(w[3])}) : 2 = ${um(p.c)}. Die Messung passt.`, quer(w, [0, 1, 2, 3])],
    ]);
  },
};
