// Bild-Erklärung Geometrische Tolerierung, Karten «Prüfverfahren» (p1, p2, p7–p9) und «Rundheit, Rundlauf, Koaxialität» (p3–p6, p10–p12).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, mittellinie } from '../../../core/draw/svg';
import type { SymId } from '../../../core/gps';
import { E, dazu, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l, r, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { hs } from '../gps-werkstatt/aufgaben';
import { ERSATZ, ersatzTabelle, symbolTafel } from './bilder';
import * as P from './pruefbilder';
import { ZONE_SATZ, tafel } from './erklaerung-arten';
import { minus } from './erklaerung-pruefen';
import { bezugL, bild, dp, dreieck, einPfeil, feld, haken, kasten, kr, lin, liste, messBild, paar, poly, profil, ringZone, t, zonenBild, type S, type ZArt } from './erklaerung-bilder';

const mm = (h: number) => fmt(h / 100, 3);
const mx = (w: number[]) => Math.max(...w), mn = (w: number[]) => Math.min(...w), sp = (w: number[]) => mx(w) - mn(w);
const fk = (x: string) => `f<sub>${x}</sub>`, tk = (x: string) => `t<sub>${x}</sub>`;
const urteilT = (f: number, tol: number) => `${mm(f)} mm ${f <= tol ? '≤' : '>'} ${mm(tol)} mm`;

/** Reihenfolge und Zeichen wie KZ in pruefung.ts. */
const KZ: [string, SymId][] = [['P', 'parallelitaet'], ['R', 'rechtwinkligkeit'], ['N', 'neigung'], ['PS', 'position'], ['KO', 'koaxialitaet'], ['S', 'symmetrie'], ['G', 'geradheit'], ['E', 'ebenheit'], ['K', 'rundheit'], ['Z', 'zylinderform']];
const NAME: Record<string, string> = { P: 'Parallelität', R: 'Rechtwinkligkeit', N: 'Neigungswinkel', PS: 'Position', KO: 'Koaxialität', S: 'Symmetrie', G: 'Geradheit', E: 'Ebenheit', K: 'Rundheit', Z: 'Zylindrizität' };
/** Rundheit: erlaubte Zone t und wirklich gebrauchte Breite f. */
const tUndF = (f: boolean): Bild => bild(250, 'Toleranz t und Abweichung f', (s) => {
  ringZone(s, 210, 125, 104, 66); profil(s, 210, 125, 85, 9, 5); dp(s, 276, 125, 314, 125); t(s, 326, 131, 't = erlaubt (Zeichnung)', { fill: C.V });
  if (!f) return;
  for (const q of [94, 76]) kr(s, 210, 125, q, { stroke: C.L, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' });
  lin(s, 268, 199, 330, 210, { stroke: C.L }); t(s, 336, 216, 'f = gemessen', { fill: C.L });
});

/** Gleichdick zwischen zwei parallelen Messflächen, zwei Drehlagen. */
const zweiPunkt = (): Bild => {
  const z = (phi: number) => (s: S) => {
    profil(s, 150, 95, 58, 7, 3, phi, { fill: '#eef2f7' });
    const o = phi ? 95 - 51 : 95 - 65, u = phi ? 95 + 65 : 95 + 51;
    lin(s, 70, o, 230, o, { 'stroke-width': 3 }); lin(s, 70, u, 230, u, { 'stroke-width': 3 }); dp(s, 244, o, 244, u, 'L'); t(s, 256, 101, 'D', { fill: C.L });
  };
  return paar({ t: 'Lage 1', z: z(0) }, { t: 'Lage 2: gleiches D', z: z(60) }, 180);
};
/** Prisma 90°, Gleichdick in zwei Drehlagen: der oberste Punkt steigt und fällt. */
const dreiPunkt = (): Bild => {
  const R = 50, a = 7, r = (g: number, phi: number) => R + a * Math.cos((3 * (g - 90 - phi) * Math.PI) / 180);
  // Mitte so legen, dass das Profil beide Flächen (Normalen 45° und 135° nach unten) berührt
  const st = (phi: number, w: number) => { let m = 0; for (let g = 0; g < 360; g++) m = Math.max(m, r(g, phi) * Math.cos(((g - w) * Math.PI) / 180)); return m; };
  const z = (phi: number) => (s: S) => {
    const h1 = st(phi, 225), h2 = st(phi, 315), ax = 150, ay = 178, cy = ay - (h1 + h2) / Math.SQRT2, cx = ax + (h1 - h2) / Math.SQRT2;
    s.append(el('path', { d: 'M50,100 L72,100 L150,178 L228,100 L250,100 L250,196 L50,196Z', fill: '#c9ced6', stroke: C.INK, 'stroke-width': 1.6 }));
    profil(s, cx, cy, R, a, 3, phi, { fill: '#eef2f7' });
    let o = 1e9; for (let g = 60; g <= 120; g++) o = Math.min(o, cy - r(g, phi) * Math.sin((g * Math.PI) / 180));
    lin(s, 40, 40, 270, 40, { stroke: C.GRAU, 'stroke-dasharray': '4 4' }); lin(s, 90, o, 210, o, { stroke: C.L, 'stroke-width': 2 }); einPfeil(s, 150, 8, 150, o - 1, 'M');
  };
  return paar({ t: 'Bogen oben', z: z(0) }, { t: 'Lücke oben: tiefer', z: z(60) }, 200);
};
/** Bogen des Gleichdicks nummerieren. */
const bogenZahl = (n: number): Bild => bild(250, 'Höchstwerte zählen', (s) => {
  profil(s, 230, 128, 86, 10, n, 0, { fill: '#eef2f7' });
  for (let i = 0; i < n; i++) { const w = ((90 + (i * 360) / n) * Math.PI) / 180, x = 230 + 74 * Math.cos(w), y = 128 - 74 * Math.sin(w); kr(s, x, y, 13, { fill: '#ffd84d', stroke: '#e0b400' }); t(s, x, y + 6, String(i + 1), { 'text-anchor': 'middle', 'font-size': 18 }); }
  t(s, 370, 120, 'Eine Umdrehung:', { fill: C.L }); t(s, 370, 146, `${n} Höchstwerte, n = ${n}`, { fill: C.L });
});

/** Planglas: Abstände zwischen den Streifen nummerieren (Lage wie in P.planglas). */
const planAb = (n: number): Bild => dazu(() => P.planglas(n), (s) => {
  const d = 208 / (n + 1);
  for (let k = 1; k <= n; k++) { const x = 248 - 104 + k * d; kr(s, x, 72, n > 5 ? 10 : 12, { fill: '#fff', stroke: C.L }); t(s, x, 78, String(k), { 'text-anchor': 'middle', 'font-size': 18, fill: C.L }); }
});
const planLuecken = (n: number): Bild => bild(150, 'Abstände zwischen Streifen', (s) => {
  const d = 520 / (n - 1);
  for (let k = 0; k < n; k++) { lin(s, 60 + k * d, 20, 60 + k * d, 84, { 'stroke-width': 5 }); if (k) { dp(s, 60 + (k - 1) * d + 3, 104, 60 + k * d - 3, 104, 'L'); t(s, 60 + (k - 0.5) * d, 130, '0,3', { 'text-anchor': 'middle', fill: C.L }); } }
});

/** Achse kreist um A-B: Lage oben und unten, Zone ⌀t. f = Rundlauf, tol = Koaxialität (Hundertstel). */
const kreisen = (f: number, tol: number, o: { zone?: boolean; e?: boolean }): Bild => bild(280, 'Versetzte Achse kreist um die Bezugsachse', (s) => {
  const k = 70 / Math.max(f, tol) * 1.0, e = (f / 2) * k, R = 74;
  if (o.zone) kr(s, 200, 140, (tol / 2) * k, { fill: '#fde7d9', stroke: C.V, 'stroke-width': 1.8 });
  kr(s, 200, 140 - e, R, { 'stroke-width': 2.6 }); kr(s, 200, 140 + e, R, { stroke: C.GRAU, 'stroke-width': 1.8, 'stroke-dasharray': '7 5' });
  mittellinie(s, 80, 140, 320, 140); mittellinie(s, 200, 20, 200, 262);
  kr(s, 200, 140, 5, { fill: C.R, stroke: C.R }); kr(s, 200, 140 - e, 5, { fill: C.INK }); kr(s, 200, 140 + e, 5, { fill: C.GRAU, stroke: C.GRAU });
  for (const y of [140 - e - R, 140 + e - R]) lin(s, 200, y, 350, y, { stroke: C.L });
  dp(s, 340, 140 - e - R, 340, 140 + e - R, 'L'); t(s, 354, 146 - R, `Uhr: f_L = ${mm(f)}`, { fill: C.L });
  if (o.e) { lin(s, 200, 140 - e, 420, 140 - e, { stroke: C.GRAU }); lin(s, 200, 140, 420, 140, { stroke: C.GRAU }); t(s, 354, 140 - e / 2 + 34, 'Versatz = f_L : 2', { fill: C.L }); }
  if (o.zone) t(s, 354, 200, `Zone ⌀${mm(tol)}`, { fill: C.V });
  t(s, 354, 232, 'violett: Achse A-B', { fill: C.R });
});
/** Rechteckige Marken im Rundlaufbild (px): Mittelteil und Zapfen A, B. */
const MITTE: [number, number, number, number] = [172, 178, 272, 108], ZA: [number, number, number, number] = [60, 196, 112, 72], ZB: [number, number, number, number] = [444, 196, 136, 72];
const lauf = (art: 'spitzen' | 'prismen', sym: 'lauf' | 'koaxialitaet', tol: string, w: number): Bild => () => P.rundlaufBild(art, sym, tol, w);

/** Schiefe Planfläche: aussen grosser, innen kleiner Ausschlag. */
const planRadius = (): Bild => bild(260, 'Planlauf am grössten Radius', (s) => {
  poly(s, [[60, 100], [330, 100], [330, 160], [60, 160]]); poly(s, [[330, 30], [396, 30], [424, 230], [330, 230]]);
  bezugL(s, 40, 130, 560, 130); t(s, 50, 90, 'Achse A-B', { fill: C.R });
  lin(s, 424, 30, 396, 230, { stroke: C.GRAU, 'stroke-width': 1.8, 'stroke-dasharray': '7 5' });
  dp(s, 390, 44, 430, 44, 'L'); t(s, 442, 50, 'aussen: gross', { fill: C.L }); dp(s, 400, 104, 418, 104, 'L'); t(s, 442, 112, 'innen: klein', { fill: C.L });
  t(s, 442, 220, 'halbe Drehung später', { fill: C.GRAU, 'font-size': 18 });
});
/** Ausrichten auf dem Formmessgerät in drei Bildern. */
const ausrichten = (): Bild => bild(230, 'Kippen, dann zentrieren', (s) => {
  [['gespannt', 24, 14], ['gekippt', 24, 0], ['zentriert', 0, 0]].forEach(([n, dx, w], i) => {
    const x = 110 + i * 210, g = el('g', { transform: `translate(${x + Number(dx)} 170) rotate(${w})` }) as unknown as S;
    g.append(el('rect', { x: -26, y: -120, width: 52, height: 120, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4 }), el('line', { x1: 0, y1: -132, x2: 0, y2: 8, stroke: C.INK, 'stroke-width': 1.4, 'stroke-dasharray': '14 4 2 4' }));
    s.append(g); bezugL(s, x, 30, x, 190); t(s, x, 22, String(n), { 'text-anchor': 'middle', 'font-weight': 600 });
    lin(s, x - 60, 172, x + 60, 172, { 'stroke-width': 2.4 });
    if (i) einPfeil(s, x - 118, 100, x - 84, 100, 'L');
  });
  t(s, 320, 216, 'violett: Drehachse des Geräts', { 'text-anchor': 'middle', fill: C.R });
});
/** Ein Profil mit einzelner Spitze: Ausgleichskreis und Hüllkreis. */
const ausgleich = (welche: 'lsci' | 'mcci'): Bild => bild(260, 'Kreis durch das Profil', (s) => {
  const p: string[] = [];
  for (let i = 0; i < 180; i++) { const g = (i / 180) * 2 * Math.PI, d = Math.abs(i - 22), rr = 80 + 4 * Math.sin(5 * g) + (d < 6 ? 22 * (1 - d / 6) : 0); p.push(`${230 + rr * Math.cos(g)},${130 - rr * Math.sin(g)}`); }
  s.append(el('path', { d: `M${p.join('L')}Z`, fill: 'none', stroke: C.V, 'stroke-width': 2.8 }));
  if (welche === 'lsci') { kr(s, 231, 129, 81, { stroke: C.L, 'stroke-dasharray': '7 4' }); t(s, 370, 100, 'Spitze: nur wenige', { fill: C.V }); t(s, 370, 126, 'von vielen Punkten', { fill: C.V }); t(s, 370, 170, 'LSCI-Kreis bleibt', { fill: C.L }); t(s, 370, 196, 'fast unverändert', { fill: C.L }); }
  else { kr(s, 236, 124, 94.5, { stroke: C.L, 'stroke-dasharray': '7 4' }); t(s, 370, 110, 'kleinster Kreis,', { fill: C.L }); t(s, 370, 136, 'der alles umschliesst', { fill: C.L }); }
});
const zeile = (i: number): [number, number, number, number] => [8, 64 + i * 50, 624, 50];

export const VERFAHREN: SchrittMap = {
  p1: (p: { k: number }) => {
    const b: Bild = () => symbolTafel(), [z, sym] = KZ[p.k];
    return E([
      ['Trenne die zwei Buchstaben. Der erste Buchstabe sagt: Vorgabe oder Messung? Der tiefgestellte Index sagt: Welche Toleranzart?', b],
      [`${v('t')} steht in der Zeichnung: So breit <b>darf</b> die Zone sein.`, tUndF(false)],
      [`${l('f')} misst du am Teil: So breit <b>ist</b> die Abweichung wirklich. Gut heisst: f ≤ t.`, tUndF(true)],
      [`a) K steht für Kreisform, also Rundheit. ${fk('K')} ist <b>die gemessene Rundheitsabweichung</b>. Verwechsle K nicht mit KO (Koaxialität).`, tafel(b, 'rundheit')],
      [`b) Der Index ${z} gehört zu ${NAME[z]}. t ist die Vorgabe. Also ist ${tk(z)} die <b>Toleranz für ${NAME[z]}</b>. ${ZONE_SATZ[sym]}`, zonenBild(sym as ZArt, { st: 2 })],
      ['c) Gerade und Ebene sind flach. Darum heissen Geradheit und Ebenheit <b>Flachformtoleranzen</b>. Rundheit und Zylindrizität sind Rundform.', tafel(b, 'geradheit', 'ebenheit')],
      ['d) «Lage» heisst: Lage zu etwas anderem. Es braucht einen Bezug. Das sind <b>Richtung, Ort und Lauf</b>. Form hat keinen Bezug und gehört nicht dazu.', tafel(b, 'parallelitaet', 'rechtwinkligkeit', 'neigung', 'position', 'koaxialitaet', 'symmetrie', 'lauf', 'gesamtlauf')],
    ]);
  },

  p2: () => {
    const b: Bild = () => P.dreibacken();
    return E([
      ['Schau, an wie vielen Stellen gedrückt wird. Überlege dann, was beim Loslassen passiert.', b],
      ['a) Drei Backen drücken an drei Stellen. Der Ring wird so gedreht. Beim Lösen federt er zurück. Es bleiben drei Bogen: <b>ein 3-Bogen-Gleichdick</b>.', kasten(b, [40, 40, 256, 256])],
      ['b) Leg ihn zwischen zwei parallele Flächen und drehe ihn. <b>Der Durchmesser ist überall gleich.</b> Die Bügelmessschraube merkt nichts, auch wenn sie noch so genau ist.', zweiPunkt()],
      ['c) Im Prisma liegt er auf zwei Punkten. Die Uhr ist der dritte. Jetzt steigt und fällt der oberste Punkt. Also <b>Dreipunktmessung im Prisma</b>.', dreiPunkt()],
      ['d) Jeder Bogen hebt den Zeiger einmal. <b>Höchstwerte bei einer Umdrehung zählen</b> gibt die Bogenzahl n.', bogenZahl(3)],
      ['e) Lage heisst: Achsen oder Flächen stehen falsch zueinander. <b>Abdrängkräfte beim Spanen</b> biegen Werkzeug oder Teil weg. Die Bohrung wird schief.', zonenBild('parallelAchse', { raus: false, st: 3 })],
      ['Eigenspannungen passen nicht zu e). Sie verziehen das Teil in sich selbst, wie den Ring hier. Das ist eine Formabweichung.', kasten(b, [420, 100, 136, 136])],
    ]);
  },

  p7: (p: { w: number[]; s: number; bow: number[]; tol: number }) => {
    const f = mx(p.bow), S0 = sp(p.w), D = (o?: { a: number; b: number; f: number }): Bild => () => P.geradheitDiagramm(p.w, o), i = p.bow.indexOf(f), z = { a: p.w[0], b: p.s, f };
    return E([
      [gegGes(`${v(`${tk('G')} = ${mm(p.tol)} mm`)}, fünf Anzeigen`, `Spannweite, ${fk('G')} nach der Minimumbedingung, Urteil`), D()],
      [`a) Die Spannweite misst von ganz unten bis ganz oben: ${eq(`${hs(mx(p.w))} − ${minus(mn(p.w))} = ${l(`${mm(S0)} mm`)}`)}`, mitZeilen(D({ a: mn(p.w), b: 0, f: S0 }), [`${hs(mx(p.w))} − ${minus(mn(p.w))} = ${mm(S0)} mm`], { resultat: true })],
      ['Diese waagrechte Zone ist unnötig breit. Die Leiste liegt ja schräg auf den Auflagen. Geradheit hat keinen Bezug. Die Zone darf also mitkippen.', D({ a: mn(p.w), b: 0, f: S0 })],
      [`Lege die untere Gerade durch Stelle 1 und Stelle 5. Sie ${p.s > 0 ? 'steigt' : 'fällt'} pro Stelle um ${mm(Math.abs(p.s))} mm. An den Stellen 2 bis 4 liegt sie bei ${[1, 2, 3].map((k) => hs(p.w[0] + p.s * k)).join(', ')} mm.`, D({ ...z, f: 0 })],
      [`b) Abstände der Punkte zur Geraden: ${p.bow.slice(1, 4).map(mm).join(', ')} mm. Am weitesten weg ist Stelle ${i + 1}: ${l(`${fk('G')} = ${mm(f)} mm`)}.`, mitZeilen(D(z), [`f_G = ${hs(p.w[i])} − ${minus(p.w[i] - f)} = ${mm(f)} mm`], { resultat: true })],
      [`c) ${urteilT(f, p.tol)}. ${f <= p.tol ? 'Die Leiste passt in die erlaubte Zone. Sie ist <b>gut</b>.' : 'Die Leiste braucht mehr Platz als erlaubt. Sie ist <b>Ausschuss</b>.'}`, D({ ...z, f: p.tol })],
      [`Kontrolle: Zieh von jeder Anzeige die Gerade ab. Das ist wie Ausrichten. Beide Enden werden 0, der höchste Wert ist ${mm(f)} mm. Gleiches Resultat.`, messBild([{ n: 'Anzeigen ohne Schieflage', w: p.bow, f: true, tol: p.tol }])],
    ]);
  },

  p8: (p: { n: number }) => {
    const b: Bild = () => P.planglas(p.n), D = fmt((p.n - 1) * 0.3, 1);
    return E([
      [gegGes('Streifen im Bild, pro Streifen 0,3 µm Abstandsänderung', 'Anzahl Streifen, Abstandsänderung vom ersten bis zum letzten'), b],
      [`a) Zähle nur die dunklen Linien im Kreis, von links nach rechts: ${l(`${p.n} Streifen`)}.`, planAb(p.n)],
      [`Zwischen Glas und Messfläche ist ein feiner Luftspalt. Von Streifen zu Streifen ändert er sich um 0,3 µm. Zähle also die <b>Abstände</b>: ${p.n} − 1 = ${p.n - 1}.`, planLuecken(p.n)],
      [`b) Einsetzen: ${eq(`Δ = ${p.n - 1} · 0,3 µm = ${l(`${D} µm`)}`)}`, mitZeilen(planLuecken(p.n), [`Δ = (${p.n} − 1) · 0,3 µm = ${D} µm`], { resultat: true })],
      [`Kontrolle: ${D} µm sind ${fmt((p.n - 1) * 0.0003, 4)} mm. Eine Messuhr mit 0,01-mm-Teilung sieht das nicht. Darum prüft man mit Licht.`, mitZeilen(b, [`${D} µm = ${fmt((p.n - 1) * 0.0003, 4)} mm`])],
      ['c) Das Glas ist klein und sehr eben. Es passt für die <b>Ebenheit sehr kleiner Messflächen</b>, zum Beispiel am Endmass. Für lange Führungsbahnen ist es zu klein.', zonenBild('ebenheit')],
    ]);
  },

  p9: (p: { n: number; L: number }) => {
    const b: Bild = () => P.richtwaage(p.n, `${fmt(p.L, 1)} m`), N = fmt(p.n * 0.01, 2), H = fmt(p.n * 0.01 * p.L, 3), blase = (s: S) => { for (let k = 1; k <= p.n; k++) dp(s, 320 + (k - 1) * 24 + 1, 50, 320 + k * 24 - 1, 50, 'L'); };
    return E([
      [gegGes(`Blase ${p.n} Teilstrich${p.n > 1 ? 'e' : ''} neben der Mitte, 1 Teilstrich = 0,01 mm/m, ${l(`L = ${fmt(p.L, 1)} m`)}`, 'Neigung in mm/m, Höhenunterschied h'), b],
      ['Lies die Libelle: Von der Mitte (langer Strich) bis zur Mitte der Blase zählst du die Teilstriche.', dazu(b, blase)],
      [`a) Neigung: ${eq(`${p.n} · 0,01 mm/m = ${l(`${N} mm/m`)}`)} Das heisst: Auf 1 m Länge steigt das Bett um ${N} mm.`, mitZeilen(dreieck({ L: '1 m', a: '', f: `${N} mm` }), [`${p.n} · 0,01 mm/m = ${N} mm/m`], { resultat: true })],
      [`Das Bett ist ${fmt(p.L, 1)} m lang. Jeder Meter bringt gleich viel dazu. Darum rechnest du Neigung mal Länge in <b>Meter</b>.`, dreieck({ L: `L = ${fmt(p.L, 1)} m`, a: '', f: 'h = ?' })],
      [`b) Einsetzen: ${eq(`h = ${N} mm/m · ${fmt(p.L, 1)} m = ${l(`${H} mm`)}`)}`, mitZeilen(dreieck({ L: `L = ${fmt(p.L, 1)} m`, a: '', f: `${H} mm` }), [`h = ${N} mm/m · ${fmt(p.L, 1)} m = ${H} mm`], { resultat: true })],
      [`Kontrolle der Einheit: mm/m mal m gibt mm. Und rückwärts: ${H} mm : ${fmt(p.L, 1)} m = ${N} mm/m.`, mitZeilen(b, [`${H} mm : ${fmt(p.L, 1)} m = ${N} mm/m`])],
      ['c) Die Libelle zeigt nur eines: waagrecht oder nicht. Man will damit <b>Maschinen waagrecht ausrichten</b>. Rundlauf misst man mit der Messuhr.', hebe(b, 'Libelle vergrössert, Mitte = langer Strich')],
    ]);
  },

  p3: (p: { f: number; w: number[]; tol: number }) => {
    const F = [{ a: 90 as const, n: 2 as const, k: 1, o: 'Oval', wo: 'im 90°-Prisma' }, { a: 90 as const, n: 3 as const, k: 2, o: '3-Bogen-Gleichdick', wo: 'im 90°-Prisma' }, { a: 180 as const, n: 2 as const, k: 2, o: 'Oval', wo: 'auf der Messplatte' }][p.f];
    const b: Bild = () => P.prismaRundheit(F.a, F.n, p.w[0]), A = sp(p.w), f = A / F.k, st = ['0°', '60°', '120°', '180°', '240°', '300°'];
    const ringB = (tol: boolean): Bild => bild(250, 'Rundheitszone', (s) => {
      const d = Math.min(28, (56 * f) / p.tol), tb = (p.tol / f) * d, m = 88;
      if (tol) ringZone(s, 220, 125, m + tb / 2, m - tb / 2);
      profil(s, 220, 125, m, d / 2, F.n);
      kr(s, 220, 125, m + d / 2, { stroke: C.L, 'stroke-width': 1.4, 'stroke-dasharray': '6 4' }); kr(s, 220, 125, m - d / 2, { stroke: C.L, 'stroke-width': 1.4, 'stroke-dasharray': '6 4' });
      t(s, 370, 100, 'blau: f_K, gemessen', { fill: C.L }); if (tol) t(s, 370, 130, 'orange: t_K, erlaubt', { fill: C.V });
    });
    const grund = [
      'Beim Oval im 90°-Prisma zeigt die Uhr gerade die Rundheitsabweichung. Es gibt nichts umzurechnen: k = 1.',
      'Beim 3-Bogen-Gleichdick im 90°-Prisma sinkt die Welle in die V-Nut, wenn eine Lücke oben ist. Die Anzeige verdoppelt sich: k = 2.',
      'Auf der Platte misst du den Durchmesser. Das Oval wächst oben und unten gleichzeitig. Die Anzeige verdoppelt sich: k = 2.'][p.f];
    return E([
      [gegGes(`${v(`${tk('K')} = ${mm(p.tol)} mm`)}, ${F.o} (n = ${F.n}) ${F.wo}, sechs Anzeigen`, `Korrekturwert k, Rundheitsabweichung ${fk('K')}, Urteil`), b],
      [`Die Rundheitszone ist ein Ring aus zwei Kreisen mit gleicher Mitte. ${l(fk('K'))} ist die Breite des Rings, der gerade um das Profil passt.`, ringB(false)],
      [`a) ${grund} In der Liste steht dasselbe.`, p.f === 1 ? dreiPunkt() : hebe(b, p.f ? 'Messplatte' : 'Prisma 90°')],
      [`Suche den höchsten und den tiefsten Wert: A<sub>max</sub> = ${l(hs(mx(p.w)))}, A<sub>min</sub> = ${l(hs(mn(p.w)))} mm.`, messBild([{ w: p.w, f: true, st }])],
      [`b) Einsetzen: ${eq(`${fk('K')} = (${hs(mx(p.w))} − ${minus(mn(p.w))}) : ${F.k} = ${l(`${mm(f)} mm`)}`)}`, mitZeilen(messBild([{ w: p.w, f: true, st }]), [`f_K = ${mm(A)} : ${F.k} = ${mm(f)} mm`], { resultat: true })],
      [`c) ${urteilT(f, p.tol)}. ${f <= p.tol ? 'Das Profil passt in den erlaubten Ring. Die Welle ist <b>gut</b>.' : 'Das Profil braucht einen breiteren Ring als erlaubt. Die Welle ist <b>Ausschuss</b>.'}`, ringB(true)],
      [F.k === 1 ? `Kontrolle rückwärts: ${mm(f)} mm · 1 = ${mm(A)} mm Ausschlag. Stimmt. Auf der Messplatte wäre der Ausschlag doppelt so gross.` : `Kontrolle rückwärts: ${mm(f)} mm · ${F.k} = ${mm(A)} mm Ausschlag. Stimmt. Ohne k hättest du die Welle doppelt so unrund eingeschätzt.`, mitZeilen(b, [`${mm(f)} · ${F.k} = ${mm(A)} mm Ausschlag`])],
    ]);
  },

  p4: (p: { e: [number, number][]; tol: number; k: number }) => {
    const b = lauf('prismen', 'lauf', mm(p.tol), p.e[2][1]), f = p.e.map(([a, c]) => c - a), m = mx(f), [lo, hi] = p.e[p.k], i = f.indexOf(m), W = ([a, c]: [number, number]) => [a, c, a];
    const st = ['0°', '180°', '360°'], alle = (tol: boolean): Bild => messBild(p.e.map((x, k) => ({ n: `Ebene ${k + 1}`, w: W(x), f: true, st, ...(tol ? { tol: p.tol, gut: f[k] <= p.tol } : {}), fuss: `${mm(f[k])} mm` })), tol ? { tolText: `Orange = Zone, Breite t_L = ${mm(p.tol)} mm` } : {});
    return E([
      [gegGes(`${v(`${tk('L')} = ${mm(p.tol)} mm`)} zu A-B, A<sub>max</sub> und A<sub>min</sub> in drei Messebenen`, `${fk('L')} in Ebene ${p.k + 1}, massgebender Wert, Urteil`), b],
      [`Die Zapfen A und B liegen in Prismen. Die Welle dreht so um die ${r('Achse A-B')}, wie später in den Lagern.`, dazu(b, (s) => bezugL(s, 30, 232, 610, 232))],
      [`In jeder Messebene ist die Zone ein ${v('Ring')} um A-B. Der ganze Kreis muss beim Drehen darin bleiben. Jede Ebene zählt für sich.`, dazu(zonenBild('lauf'), (s) => { Array.from(s.querySelectorAll('text')).find((e) => e.textContent === 'Achse A')!.textContent = 'Achse A-B'; })],
      [`a) Ebene ${p.k + 1}: ${eq(`${fk('L')} = ${hs(hi)} − ${minus(lo)} = ${l(`${mm(hi - lo)} mm`)}`)}`, mitZeilen(messBild([{ n: `Ebene ${p.k + 1} (Verlauf vereinfacht)`, w: W(p.e[p.k]), f: true, st }]), [`f_L = ${hs(hi)} − ${minus(lo)} = ${mm(hi - lo)} mm`], { resultat: true })],
      [`b) Alle drei Ebenen: ${f.map(mm).join(' · ')} mm. Nicht mitteln! Die schlechteste Stelle zählt: ${l(`${mm(m)} mm`)} in Ebene ${i + 1}.`, alle(false)],
      [`c) ${urteilT(m, p.tol)}. ${m <= p.tol ? 'Alle Ebenen bleiben in der Zone. Die Welle ist <b>gut</b>.' : 'Mindestens eine Ebene ragt aus der Zone. Die Welle ist <b>Ausschuss</b>.'}`, alle(true)],
      [`Kontrolle: Zähle rückwärts vom kleinsten Wert in Ebene ${i + 1}: ${hs(p.e[i][0])} + ${mm(m)} = ${hs(p.e[i][1])} mm. Das ist A<sub>max</sub> aus der Tabelle.`, messBild([{ n: `Ebene ${i + 1}`, w: W(p.e[i]), tol: p.tol, f: true, st }])],
    ]);
  },

  p5: (p: { tol: number; f: number }) => {
    const b = lauf('prismen', 'koaxialitaet', mm(p.tol), p.f), gut = p.f <= p.tol;
    return E([
      [gegGes(`${v(`${tk('KO')} = ⌀${mm(p.tol)} mm`)} zu A-B, Rundlauf ${l(`${fk('L')} = ${mm(p.f)} mm`)}, Rundheit gut`, 'Achsenversatz, erlaubter Versatz, Entscheid'), b],
      [`Koaxialität toleriert die <b>Achse</b> des Mittelteils. Ihre Zone ist ein ${v('Zylinder')} um die ${r('Achse A-B')}. Eine Achse kann die Uhr aber nicht berühren.`, tausche(zonenBild('koaxialitaet', { w: `⌀${mm(p.tol)}` }), ['Bezug A', 'Bezug A-B'])],
      ['Darum misst du den Mantel. Beim Drehen kreist die versetzte Achse um A-B. Einmal steht der Mantel hoch, eine halbe Drehung später tief.', kreisen(p.f, p.tol, {})],
      [`a) Die Uhr sieht den Versatz zweimal, oben und unten: ${eq(`Versatz ≈ ${mm(p.f)} : 2 = ${l(`${mm(p.f / 2)} mm`)}`)}`, mitZeilen(kreisen(p.f, p.tol, { e: true }), [`Versatz ≈ ${mm(p.f)} : 2 = ${mm(p.f / 2)} mm`], { resultat: true })],
      [`b) ⌀${mm(p.tol)} ist ein Durchmesser. Von der Mitte weg bleibt nur der Radius: ${eq(`${mm(p.tol)} : 2 = ${l(`${mm(p.tol / 2)} mm`)}`)}`, mitZeilen(kreisen(p.f, p.tol, { zone: true }), [`erlaubt: ${mm(p.tol)} : 2 = ${mm(p.tol / 2)} mm`], { resultat: true })],
      [gut ? `c) ${mm(p.f / 2)} mm ≤ ${mm(p.tol / 2)} mm. Die Achse bleibt in der Zone: <b>Gut, keine weitere Messung nötig</b>.` : `c) ${mm(p.f / 2)} mm > ${mm(p.tol / 2)} mm. Die Achse liegt wohl ausserhalb. Die Methode ist aber nur eine Näherung. Also <b>genauer messen, z. B. Formmessgerät</b>.`, kreisen(p.f, p.tol, { zone: true, e: true })],
      [`Kontrolle ohne Halbieren: ${fk('L')} = ${mm(p.f)} mm und ${tk('KO')} = ${mm(p.tol)} mm direkt vergleichen. ${mm(p.f)} ${gut ? '≤' : '>'} ${mm(p.tol)}. Gleicher Entscheid.${gut ? '' : ' Sofort Ausschuss wäre zu schnell: Auch Unrundheit steckt in der Anzeige.'}`, mitZeilen(b, [`f_L = ${mm(p.f)} ${gut ? '≤' : '>'} t_KO = ${mm(p.tol)}`])],
    ]);
  },

  p6: () => {
    const S = lauf('spitzen', 'lauf', '0,03', 2), R = lauf('prismen', 'lauf', '0,03', 2);
    return E([
      ['Frag bei jeder Aufnahme: Um welche Achse dreht das Teil beim Messen? Und um welche Achse dreht es später in der Maschine?', S],
      ['a) Der Rahmen sagt A-B. Also <b>hält</b> man an A und B und <b>misst</b> am Mittelteil.', kasten(R, ZA, ZB)],
      ['Der Kollege macht es umgekehrt: Er hält das Mittelteil und misst an A. <b>Bezug und toleriertes Element sind vertauscht.</b>', dazu(kasten(R, MITTE), (s) => haken(s, 308, 164, false))],
      ['b) Später laufen A und B in Wälzlagern. <b>In Prismen an den Lagerzapfen A und B</b> dreht die Welle um dieselbe Achse. Das ist funktionsgerecht.', dazu(kasten(R, [84, 258, 72, 114], [480, 258, 82, 114]), (s) => bezugL(s, 30, 232, 610, 232))],
      ['Zwischen Spitzen dreht sie um die Zentrierbohrungen. Das ist die Achse der Fertigung. Ein Fehler zwischen Bohrungen und Zapfen bleibt so verborgen.', kasten(S, [12, 200, 58, 64], [570, 200, 58, 64])],
      ['c) Bei einer Lageprüfung geht alles vom Bezug aus. Darum richtet man <b>das Bezugselement</b> aus. Nur bei der Formprüfung richtet man das tolerierte Element aus.', kasten(R, ZA, ZB)],
      ['d) Eine schiefe Stirnfläche taumelt. Auf der Achse bewegt sie sich gar nicht, aussen am meisten. Darum misst man <b>möglichst am grössten Radius</b>.', planRadius()],
    ]);
  },

  p10: () => {
    const b: Bild = () => P.rundheitsprofil();
    return E([
      [`Im Bild siehst du drei Dinge: das ${v('gemessene Profil')}, einen Kreis aussen und einen Kreis innen. Beide Kreise haben dieselbe Mitte.`, b],
      [`a) Die zwei Kreise schliessen das Profil ganz ein. Der <b>Abstand der beiden Kreise</b> ist ${fk('K')}. Der Radius sagt nur, wie gross die Welle ist.`, dazu(b, (s) => { const q = Array.from(s.querySelectorAll('circle')).slice(0, 2).map((c) => Number(c.getAttribute('r'))), g = Math.PI / 4; dp(s, 224 + q[1] * Math.cos(g), 184 - q[1] * Math.sin(g), 224 + q[0] * Math.cos(g), 184 - q[0] * Math.sin(g), 'L'); t(s, 340, 76, 'f_K', { fill: C.L, 'font-weight': 700 }); })],
      ['b) Wo liegt die gemeinsame Mitte? Standard ist <b>LSCI: Kreis der kleinsten Quadrate</b>. Er läuft mitten durch das Profil.', ausgleich('lsci')],
      ['c) <b>Es berücksichtigt alle Profilpunkte.</b> Bis 3600 Punkte ziehen am Kreis. Eine einzelne Spitze, etwa ein Staubkorn, verschiebt ihn kaum.', ausgleich('lsci')],
      ['d) <b>Zuerst kippen, dann zentrieren.</b> Kippen verschiebt die Mitte wieder. Wer zuerst zentriert, muss danach nochmals zentrieren.', ausrichten()],
      ['e) MCCI ist der Hüllkreis. Er liegt aussen um das Profil und ist so klein wie möglich. Beim Grössenmass heisst das <b>kleinstes umschriebenes Element</b>.', ausgleich('mcci')],
      ['Das grösste einbeschriebene Element liegt innen. Es gehört zum Pferchkreis MICI. Merke: «um» ist aussen, «ein» ist innen.', liste(['Kreis', 'Grössenmass'], [['LSCI', 'kleinste Abweichungsquadrate'], ['MCCI, Hüllkreis', 'kleinstes umschriebenes Element'], ['MICI, Pferchkreis', 'grösstes einbeschriebenes Element'], ['MZCI, engster Ring', 'Minimax-Kriterium']], [1, 2])],
    ]);
  },

  p11: () => {
    const T: Bild = () => ersatzTabelle(), b = lauf('prismen', 'koaxialitaet', '0,04', 3);
    return E([
      ['Ein Formmessgerät tastet alles auf einmal ab. In der Werkstatt zerlegst du die Aufgabe: Welche einfachen Fehler stecken in der Toleranz?', b],
      [`a) Die Zone der Zylindrizität liegt zwischen zwei Zylindern. Der Querschnitt darf unrund sein, die Mantellinie krumm, die Linien nicht parallel. Also <b>Rundheit, Geradheit und Parallelität</b>.`, zonenBild('zylinderform')],
      ['b) Genau diese drei prüfst du ersatzweise: <b>Geradheit, Rundheit und Parallelität</b>. Rundlauf passt nicht. Er braucht einen Bezug, Zylindrizität hat keinen.', feld(T, zeile(2))],
      [`c) Koaxialität betrifft die Achse. Beim Drehen um ${r('A-B')} zeigt sich ihr Versatz am Mantel. Also <b>Rundlauf und Gesamtrundlauf</b>.`, feld(T, zeile(3))],
      ['Rundheit hilft bei c) nicht: Ein Mantel kann genau rund sein und trotzdem neben der Achse sitzen.', zonenBild('koaxialitaet')],
      [`d) Der Gesamtplanlauf prüft die ganze Stirnfläche zur ${r('Achse')}. Sie kann schief, uneben oder taumelnd sein. Also <b>Rechtwinkligkeit, Planlauf und Ebenheit</b>.`, zonenBild('gesamtAxial')],
      ['e) Die Ersatzprüfung ist nur eine Näherung. Zeigt sie zu viel, dann <b>mit dem genaueren Verfahren nachmessen</b>. Wiederholen bringt nichts: Es ist dieselbe Näherung.', liste(['Ersatzprüfung', 'Was tun?'], [['innerhalb', 'gut, fertig'], ['Überschreitung', 'genauer messen, dann urteilen']], [1])],
    ]);
  },

  p12: (p: { i: number; falsch: string[][] }) => {
    const z = ERSATZ[p.i], b: Bild = () => ersatzTabelle(p.i), L = (k: string[]) => (k.length === 1 ? k[0] : `${k.slice(0, -1).join(', ')} und ${k[k.length - 1]}`);
    const art = (['ebenheit', 'parallelitaet', 'zylinderform', 'koaxialitaet', 'gesamtlauf', 'gesamtAxial'] as ZArt[])[p.i];
    const T: [string, string][] = [
      ['Toleriert ist eine ganze Fläche ohne Bezug. Eine Fläche besteht aus vielen Linien.', 'Prüfe die Linien einzeln, zum Beispiel mit dem Haarlineal. Jede muss gerade sein.'],
      ['Toleriert ist eine Fläche zum Bezug A. Sie darf nicht krumm und nicht hohl sein.', 'Ist jede Linie gerade und die Fläche eben, fehlt nur noch der gleiche Abstand zu A.'],
      ['Toleriert ist der ganze Mantel ohne Bezug.', 'Quer prüfst du den Kreis, längs die Mantellinie. Dazu müssen die Mantellinien parallel sein.'],
      ['Toleriert ist eine Achse zur Bezugsachse. Die Achse selbst kann man nicht antasten.', 'Beim Drehen zeigt der Mantel den Versatz: an einzelnen Stellen und über die ganze Länge.'],
      ['Toleriert ist der ganze Mantel zur Drehachse.', 'Längs prüfst du die Mantellinie, quer den Kreis. Beim Drehen kommt der Versatz dazu.'],
      ['Toleriert ist die ganze Stirnfläche zur Drehachse.', 'Die Fläche muss unter 90° zur Achse stehen, beim Drehen ruhig laufen und eben sein.']];
    const fremd = p.falsch[0].find((x) => !z.komp.includes(x))!;
    const W: Record<string, string> = { Geradheit: 'prüft nur eine Linie', Ebenheit: 'gehört zu ebenen Flächen', Rundheit: 'gehört zum Querschnitt eines Mantels', Parallelität: 'vergleicht zwei Richtungen', Rundlauf: 'gehört zum Mantel mit Drehachse', Planlauf: 'gehört zur Stirnfläche mit Drehachse', Rechtwinkligkeit: 'braucht einen Bezug unter 90°', Gesamtrundlauf: 'gehört zum ganzen Mantel mit Drehachse' };
    return E([
      [`Frag bei «${z.name}»: Was ist toleriert, Fläche, Mantel oder Achse? Gibt es eine Drehachse?`, b],
      [T[p.i][0], zonenBild(art)],
      [T[p.i][1], kasten(b, zeile(p.i))],
      [`Darum gehört in die Zeile: <b>${L(z.komp)}</b>.`, feld(() => ersatzTabelle(), zeile(p.i))],
      [`«${L(p.falsch[0])}» passt nicht: ${fremd} ${W[fremd]}. In der Fachkunde steht ${fremd} nicht bei ${z.name}.`, feld(() => ersatzTabelle(), zeile(p.i))],
    ]);
  },
};
