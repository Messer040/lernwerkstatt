// Aufgaben nach Rechenbuch Metall S. 72–75 und S. 277 (Teil C) und QN «Kräfte, Drehmoment und Hebelgesetz», Nr. 6
// (Abgleich P27, 11.12.2026). Eigene Texte, Werte und Bilder. Formelzeichen wie RB: F_r Resultierende, M_k Kräftemassstab.
import { task, type Task } from '../../../core/types';
import { eq, f, l, r } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { C, blatt, el, kraft as kraft0, line, massH, resultierende as res0, txt, strichpunkt } from '../../../core/draw/svg';
import { W, dreh } from '../rb-hilfe';

type S = SVGSVGElement;
const rad = (a: number) => (a * Math.PI) / 180;
const deg = (x: number) => (x * 180) / Math.PI;
// Pfeil-Beschriftung 18: die Bilder werden am Handy verkleinert
const kraft = (s: S, x1: number, y1: number, x2: number, y2: number, lab?: string, lx = 0, ly = 0, o: Record<string, string | number> = {}) =>
  kraft0(s, x1, y1, x2, y2, lab, lx, ly, { 'font-size': 18, ...o });
const resultierende = (s: S, x1: number, y1: number, x2: number, y2: number, lab?: string, lx = 0, ly = 0) => {
  res0(s, x1, y1, x2, y2);
  if (lab) txt(s, lx, ly, lab, { fill: C.R, 'font-weight': 600, 'font-size': 18 });
};

/** Einstechdrehen: Werkstück, Stechdrehmeissel, Schnittkraft F_c nach unten, Vorschubkraft F_f nach rechts. */
function zerspanen(p: { Fc: number; Ff: number }, res: boolean) {
  const s = blatt(300, 'Kräfte am Stechdrehmeissel');
  const cx = 170, cy = 130, R = 95, tx = cx + R, ty = cy;
  s.append(el('circle', { cx, cy, r: R, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
  line(s, cx - R - 15, cy, cx + R + 15, cy, { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(2 * R + 30) });
  line(s, cx, cy - R - 15, cx, cy + R + 15, { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(2 * R + 30) });
  // Meissel von rechts
  s.append(el('polygon', { points: `${tx},${ty - 10} ${tx + 190},${ty - 10} ${tx + 190},${ty + 26} ${tx + 26},${ty + 26} ${tx},${ty + 4}`, fill: C.HOLZ, stroke: '#555' }));
  const k = 120 / Math.max(p.Fc, p.Ff);
  const ex = tx + p.Ff * k, ey = ty + p.Fc * k;
  kraft(s, tx, ty, tx, ey, `F_c = ${fmt(p.Fc)} N`, tx - 10, ey + 8, { 'text-anchor': 'end' });
  kraft(s, tx, ty, ex, ty, '', 0, 0);
  txt(s, tx + 26, ty - 22, `F_f = ${fmt(p.Ff)} N`, { fill: C.F, 'font-weight': 600, 'font-size': 18 });
  if (res) {
    line(s, ex, ty, ex, ey, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
    line(s, tx, ey, ex, ey, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
    resultierende(s, tx, ty, ex, ey, 'F_r', ex + 10, ey + 6);
    const a = Math.atan2(p.Fc, p.Ff), ra = 50;
    s.append(el('path', { d: `M${tx + ra},${ty} A${ra},${ra} 0 0 1 ${tx + ra * Math.cos(a)},${ty + ra * Math.sin(a)}`, fill: 'none', stroke: C.INK }));
    txt(s, tx + 34 * Math.cos(a / 2), ty + 34 * Math.sin(a / 2) + 5, 'α', { 'font-size': 17, 'text-anchor': 'middle' });
  }
  txt(s, 20, 285, 'Werkstück dreht, Meissel sticht ein', { 'font-size': 17 });
  return s;
}

/** Baum mit zwei Traktoren: F_1 unter, F_2 über der Waagrechten. */
function traktoren(p: { F1: number; F2: number; g1: number; g2: number }, o: { lab1: string; lab2: string; res?: string }) {
  const s = blatt(340, 'Zwei Traktoren ziehen an einem Baum');
  const bx = 540, by = 170;
  s.append(el('circle', { cx: bx, cy: by, r: 22, fill: '#b98b52', stroke: '#6b4f1d', 'stroke-width': 2 }));
  txt(s, bx, by + 50, 'Baum', { 'text-anchor': 'middle', 'font-size': 17 });
  const zieh = (g: number, F: number, lab: string, oben: boolean) => {
    const a = rad(g), ux = -Math.cos(a), uy = oben ? -Math.sin(a) : Math.sin(a);
    const L = Math.min(380, 130 / Math.sin(a)), tx = bx + ux * L, ty = by + uy * L;
    line(s, bx, by, tx, ty, { stroke: '#555', 'stroke-width': 2 });
    // Traktor als Kasten mit zwei Rädern, quer zum Seil
    s.append(el('rect', { x: tx - 34, y: ty - 18, width: 52, height: 36, rx: 5, fill: '#cfe0f3', stroke: C.STAHLRAND, transform: `rotate(${deg(Math.atan2(uy, ux)) + 180} ${tx} ${ty})` }));
    const kL = 60 + (F / Math.max(p.F1, p.F2)) * 110;
    kraft(s, bx + ux * 26, by + uy * 26, bx + ux * (26 + kL), by + uy * (26 + kL), lab, bx + ux * (26 + kL * 0.6) + Math.sin(a) * 14, by + uy * (26 + kL * 0.6) + Math.cos(a) * (oben ? -14 : 28)); // neben dem Seil, aussen
  };
  zieh(p.g2, p.F2, o.lab2, true);
  zieh(p.g1, p.F1, o.lab1, false);
  // Winkel zur Waagrechten
  const d2 = Math.max(78, 27 / Math.tan(rad(p.g2))); // kleiner Winkel: Zahl weiter aussen, wo zwischen den Linien Platz ist
  line(s, bx - Math.max(130, d2 + 34), by, bx - 26, by, { stroke: C.GRAU, 'stroke-dasharray': '4 4' });
  txt(s, bx - d2 - 30, by - 9, `${p.g2}°`, { 'font-size': 17 });
  if (!o.res) txt(s, bx - 108, by + 26, `${p.g1}°`, { 'font-size': 17 });
  if (o.res) {
    const F1x = -p.F1 * Math.cos(rad(p.g1)), F1y = p.F1 * Math.sin(rad(p.g1)), F2x = -p.F2 * Math.cos(rad(p.g2)), F2y = -p.F2 * Math.sin(rad(p.g2));
    const Rx = F1x + F2x, Ry = F1y + F2y, k = 230 / Math.hypot(Rx, Ry);
    resultierende(s, bx - 26, by, bx - 26 + Rx * k, by + Ry * k, o.res, bx - 26 + Rx * k - 10, by + Ry * k + (Ry > 0 ? 30 : -12));
    // Winkel unten zwischen F_r und F_1, damit F_r nicht durch die Zahl läuft
    const w = (rad(p.g1) + Math.max(0, Math.atan2(Ry, -Rx))) / 2;
    txt(s, bx - 128 * Math.cos(w), by + 128 * Math.sin(w) + 6, `${p.g1}°`, { 'font-size': 17, 'text-anchor': 'middle' });
  }
  return s;
}

/** Kraftpfeil mit Masslinie, Länge gesucht. Ohne Lineal: der Pfeil ist nur skizziert, nicht massstäblich. */
function pfeilMass(o: { F: string; Mk: string }) {
  const s = blatt(220, 'Kraftpfeil im Kräftemassstab');
  const x0 = 80, y = 110, L = 360;
  kraft(s, x0, y, x0 + L, y, o.F, x0, y - 18);
  massH(s, x0, x0 + L, y + 50, '', y + 10);
  txt(s, x0 + L / 2, y + 42, 'l = ? (Skizze)', { fill: C.L, 'font-weight': 600, 'font-size': 18, 'text-anchor': 'middle' });
  txt(s, 360, 40, o.Mk, { 'font-size': 18 });
  return s;
}

export const RB: Task[] = [
  task({
    id: 'a28', karte: 'rechtwinklig', stufe: 2, familie: 'rechnen', src: 'Rechenbuch S. 277, Teil C Nr. 1',
    title: 'Kräfte beim Zerspanen: Resultierende am Meissel',
    gen: erst({ Fc: 1600, Ff: 550 }, () => ({ Fc: pick([1200, 1400, 1600, 1800, 2000]), Ff: pick([400, 450, 550, 650, 750]) })),
    draw: (p) => zerspanen(p, false),
    text: (p) => `Beim Einstechdrehen wirken auf den Stechdrehmeissel die Schnittkraft ${f('F_c = ' + fmt(p.Fc) + ' N')} und die Vorschubkraft ${f('F_f = ' + fmt(p.Ff) + ' N')}. Die beiden Kräfte stehen rechtwinklig zueinander. Berechne a) die Resultierende F_r und b) den Winkel α zwischen F_r und der Vorschubkraft F_f.`,
    asks: (p) => [
      { k: 'a) F_r', unit: 'N', v: Math.hypot(p.Fc, p.Ff) },
      { k: 'b) α', unit: '°', v: deg(Math.atan(p.Fc / p.Ff)) },
    ],
    fehler: (p) => [
      { ask: 0, v: p.Fc + p.Ff, msg: 'Die Kräfte stehen rechtwinklig. Du darfst sie nicht einfach addieren. Nimm Pythagoras.' },
      { ask: 1, v: deg(Math.atan(p.Ff / p.Fc)), msg: 'Das ist der Winkel zu F_c. Zu F_f gilt tan α = F_c : F_f (Gegenkathete durch Ankathete).' },
    ],
    tipps: () => ['Zeichne das Kräfteparallelogramm: ein Rechteck.', 'F_r = √(F_c² + F_f²).', 'tan α = F_c : F_f. F_f liegt am Winkel an, F_c gegenüber.'],
    loesung: (p) => {
      const Fr = Math.hypot(p.Fc, p.Ff);
      return [
        `geg: ${f('F_c = ' + fmt(p.Fc) + ' N')}, ${f('F_f = ' + fmt(p.Ff) + ' N')}, rechtwinklig. ges: F_r, α`,
        `Formel: ${eq(r('F_r') + ' = √(' + f('F_c') + '² + ' + f('F_f') + '²)')} und ${eq('tan α = ' + f('F_c') + ' : ' + f('F_f'))}`,
        `a) ${eq(r('F_r') + ' = √((' + fmt(p.Fc) + ' N)² + (' + fmt(p.Ff) + ' N)²) = ' + r(fmt(Fr) + ' N'))}`,
        `b) ${eq('tan α = ' + fmt(p.Fc) + ' N : ' + fmt(p.Ff) + ' N = ' + fmt(p.Fc / p.Ff, 3))}, ${eq('α = ' + fmt(deg(Math.atan(p.Fc / p.Ff)), 1) + '°')}`,
      ];
    },
    loesungsbild: (p) => zerspanen(p, true),
  }),

  task({
    id: 'a29', karte: 'plan', stufe: 2, familie: 'rechnen', src: 'nach QN «Kräfte, Drehmoment und Hebelgesetz», Nr. 6',
    title: 'Zwei Traktoren ziehen einen Baum um (1 cm ≙ 10 kN)',
    gen: erst({ F1: 35, F2: 25, g1: 25, g2: 20, MF: 10 }, () => {
      const g = pick([40, 50, 60]), d = pick([0, 5, 10]); // g gerade: g1, g2 ganze Grad
      return { F1: pick([30, 35, 40, 45]), F2: pick([20, 25, 30]), g1: g / 2 + d, g2: g / 2 - d, MF: pick([5, 10]) };
    }),
    draw: (p) => traktoren(p, { lab1: `F_1 = ${p.F1} kN`, lab2: `F_2 = ${p.F2} kN` }),
    text: (p) => `Zwei Traktoren sollen einen Baum umziehen: ${f('F_1 = ' + p.F1 + ' kN')} und ${f('F_2 = ' + p.F2 + ' kN')}. F_1 zieht ${p.g1}° unter, F_2 ${p.g2}° über der Waagrechten. Kräftemassstab wie an der Tafel: ${'M_F: 1 cm ≙ ' + p.MF + ' kN'}. a) Wie lang zeichnest du l_1 und b) l_2 in cm? c) Wie gross ist die Resultierende F_r? (Rechne mit dem Kosinussatz nach, so wie du es im Plan messen würdest.) d) Unter welchem Winkel δ zu F_1 wirkt F_r?`,
    asks: (p) => {
      const g = rad(p.g1 + p.g2), Fr = Math.sqrt(p.F1 ** 2 + p.F2 ** 2 + 2 * p.F1 * p.F2 * Math.cos(g));
      return [
        { k: 'a) l_1', unit: 'cm', v: p.F1 / p.MF },
        { k: 'b) l_2', unit: 'cm', v: p.F2 / p.MF },
        { k: 'c) F_r', unit: 'kN', v: Fr },
        { k: 'd) δ', unit: '°', v: deg(Math.asin((p.F2 * Math.sin(g)) / Fr)) },
      ];
    },
    fehler: (p) => {
      const g = rad(p.g1 + p.g2);
      return [
        { ask: 0, v: p.F1 * p.MF, msg: 'Verkehrt. Pfeillänge = Kraft : Kräftemassstab. 1 cm steht für ' + p.MF + ' kN.' },
        { ask: 2, v: p.F1 + p.F2, msg: 'Die Traktoren ziehen schräg zueinander. F_r ist kleiner als F_1 + F_2.' },
        { ask: 2, v: Math.sqrt(p.F1 ** 2 + p.F2 ** 2 - 2 * p.F1 * p.F2 * Math.cos(g)), msg: 'Mit «−» im Kosinussatz rechnest du die dritte Seite im Dreieck mit dem Winkel γ. Im Krafteck liegt zwischen F_1 und F_2 aber 180° − γ. Darum «+»: F_r² = F_1² + F_2² + 2 · F_1 · F_2 · cos γ.' },
      ];
    },
    tipps: (p) => [
      `Massstab: 1 cm ≙ ${p.MF} kN. Pfeillänge l = F : M_F.`,
      'Kräfteplan: F_1 zeichnen, an die Spitze F_2 anhängen. F_r geht vom Anfang A zum Ende E.',
      'Rechnerisch: F_r² = F_1² + F_2² + 2 · F_1 · F_2 · cos γ mit γ = Winkel zwischen den Seilen. δ mit dem Sinussatz.',
    ],
    loesung: (p) => {
      const gg = p.g1 + p.g2, g = rad(gg), Fr = Math.sqrt(p.F1 ** 2 + p.F2 ** 2 + 2 * p.F1 * p.F2 * Math.cos(g));
      const de = deg(Math.asin((p.F2 * Math.sin(g)) / Fr));
      return [
        `geg: ${f('F_1 = ' + p.F1 + ' kN')}, ${f('F_2 = ' + p.F2 + ' kN')}, γ = ${p.g1}° + ${p.g2}° = ${gg}°, M_F = ${p.MF} kN/cm. ges: l_1, l_2, F_r, δ`,
        `Formel: ${eq(l('l') + ' = ' + f('F') + ' : M_F')}`,
        `a) ${eq(l('l_1') + ' = ' + p.F1 + ' kN : ' + p.MF + ' kN/cm = ' + l(fmt(p.F1 / p.MF, 2) + ' cm'))}`,
        `b) ${eq(l('l_2') + ' = ' + p.F2 + ' kN : ' + p.MF + ' kN/cm = ' + l(fmt(p.F2 / p.MF, 2) + ' cm'))}`,
        `c) ${eq(r('F_r') + ' = √(' + p.F1 + '² + ' + p.F2 + '² + 2 · ' + p.F1 + ' · ' + p.F2 + ' · cos ' + gg + '°) kN = ' + r(fmt(Fr, 1) + ' kN'))}. Im Plan: ${eq(l('l_r') + ' = ' + fmt(Fr / p.MF, 2) + ' cm')}`,
        `d) ${eq('sin δ = ' + f('F_2') + ' · sin γ : ' + r('F_r') + ' = ' + p.F2 + ' · sin ' + gg + '° : ' + fmt(Fr, 1) + ' = ' + fmt(Math.sin(rad(de)), 3))}, ${eq('δ = ' + fmt(de, 1) + '°')}`,
        `Wie im Rechenbuch (Krafteck, Winkel im Dreieck 180° − γ = ${180 - gg}°): ${eq(r('F_r') + '² = ' + f('F_1') + '² + ' + f('F_2') + '² − 2 · ' + f('F_1') + ' · ' + f('F_2') + ' · cos ' + (180 - gg) + '°')} gibt dasselbe.`,
        `An der Tafel: M_F = 1 cm ≙ ${p.MF} kN. Im Rechenbuch heisst der Kräftemassstab M_k und steht in N/mm. Beides meint dasselbe.`,
      ];
    },
    loesungsbild: (p) => {
      const g = rad(p.g1 + p.g2), Fr = Math.sqrt(p.F1 ** 2 + p.F2 ** 2 + 2 * p.F1 * p.F2 * Math.cos(g));
      return traktoren(p, { lab1: 'F_1', lab2: 'F_2', res: `F_r = ${fmt(Fr, 1)} kN` });
    },
  }),

  task({
    id: 'a30', karte: 'plan', stufe: 1, familie: 'fehler', src: 'Kreativ · Fehler finden (Rechenbuch S. 72, Kräftemassstab)',
    title: 'Fehler finden: Pfeillänge im Kräftemassstab',
    gen: () => ({ Mk: pick([10, 20, 25, 50]), n: pick([8, 12, 14, 16]), o: dreh() }),
    draw: (p) => pfeilMass({ F: `F = ${fmt(p.Mk * p.n * 10)} N`, Mk: `M_k = ${p.Mk} N/mm` }),
    text: (p) => {
      const F = p.Mk * p.n * 10;
      return `Tom soll die Kraft ${f('F = ' + fmt(F) + ' N')} als Pfeil zeichnen. Der Kräftemassstab ist M_k = ${p.Mk} N/mm. Er schreibt: «l = F · M_k = ${fmt(F)} N · ${p.Mk} N/mm = ${fmt(F * p.Mk)} mm». a) Was hat Tom falsch gemacht? b) Wie lang ist der Pfeil richtig in mm? c) An der Tafel schreibt der Lehrer den Massstab in N/cm. Wie viele N stehen für 1 cm?`;
    },
    asks: (p) => {
      const F = p.Mk * p.n * 10;
      return [
        W('a) Toms Fehler', p.o, 'Er multipliziert statt durch M_k zu teilen', [
          ['Er hätte den Massstab in N/cm nehmen müssen', 'N/mm ist erlaubt (Rechenbuch). Der Fehler liegt in der Rechenart.'],
          ['Er hätte F zuerst in kN umrechnen müssen', 'Mit kN und N/mm passen die Einheiten nicht zusammen. F in N ist richtig.'],
          ['Die Rechnung stimmt, nur der Pfeil ist zu lang', `${fmt(F * p.Mk)} mm passt auf kein Blatt. Das zeigt schon, dass die Rechnung falsch ist.`],
        ]),
        { k: 'b) l', unit: 'mm', v: F / p.Mk },
        { k: 'c) M_F', unit: 'N/cm', v: p.Mk * 10, exakt: true },
      ];
    },
    fehler: (p) => [
      { ask: 1, v: p.Mk * p.n * 10 * p.Mk, msg: 'Das ist Toms Fehler. Pfeillänge = Kraft : Kräftemassstab.' },
      { ask: 2, v: p.Mk / 10, msg: '1 cm = 10 mm. In 1 cm stecken 10-mal so viele N wie in 1 mm: mal 10.' },
    ],
    tipps: () => ['Der Massstab sagt, wie viele N ein Millimeter Pfeil bedeutet.', 'l = F : M_k. Prüfe die Einheiten: N : (N/mm) = mm.', '1 cm = 10 mm. N/mm mal 10 gibt N/cm.'],
    loesung: (p) => {
      const F = p.Mk * p.n * 10;
      return [
        'a) Tom multipliziert. Die Einheiten zeigen den Fehler: N · N/mm gibt keine Länge.',
        `Formel: ${eq(l('l') + ' = ' + f('F') + ' : M_k')}`,
        `b) ${eq(l('l') + ' = ' + fmt(F) + ' N : ' + p.Mk + ' N/mm = ' + l(fmt(F / p.Mk) + ' mm'))} = ${fmt(F / p.Mk / 10, 1)} cm`,
        `c) ${eq('M_F = ' + p.Mk + ' N/mm · 10 mm/cm = ' + p.Mk * 10 + ' N/cm')}, also 1 cm ≙ ${p.Mk * 10} N.`,
      ];
    },
  }),
];
