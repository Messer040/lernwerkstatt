// Bilder zu al14–al19. Eigene Zeichnungen.
// Referenz: Automatiker-Lehrgang s065-2 und s065-4 (Potentiometer unbelastet, belastet), s066-1 (PTC im Teiler).
import { C, el, line, ref } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { diagramm } from '../leistung/bilder-ap';
import { plan, type Fuehler } from '../messen-quelle/lehrgang-bilder';

/** U2 am Potentiometer mit Last. x = Stellung 0…1, v = R_L : R (unendlich = ohne Last). */
export const potiU = (U: number, x: number, v = Infinity) => (v === Infinity ? U * x : (U * x) / (1 + (x * (1 - x)) / v));

/** Kennlinien U2 über der Stellung für verschiedene Lasten. */
export function potiKennlinien(U: number, vs: number[], o: { namen?: string[]; punkte?: { x: number; y: number; n?: string; lot?: boolean }[]; nur?: number } = {}) {
  const f = [C.L, C.R, C.F], lage = o.namen ? [[9, 0.42], [41.2, 0.25], [82, 0.28]] : [[36, 0.47], [60, 0.35], [71, 0.24]];
  return diagramm({
    titel: 'Spannung am Schleifer über der Stellung', x: [0, 100, 10, 2], y: [0, U * 1.0, U / 12, 2], xn: 'Stellung X in %', yn: 'U2 in V', h: 460,
    kurven: vs.slice(0, o.nur ?? 9).map((v, i) => ({ pts: Array.from({ length: 51 }, (_, j): [number, number] => [2 * j, potiU(U, j / 50, v)]), farbe: f[i], name: o.namen?.[i] ?? String(i + 1), nx: lage[i][0], ny: U * lage[i][1] })),
    punkte: o.punkte,
  });
}

/** Potentiometer (oben und unten getrennt beschriftet), am Schleifer eine Last oder ein Zeigermessgerät. */
export function potiLast(o: { U: string; R: string; x: number; last?: 'R' | 'V'; RL?: string; U2?: string; oben?: string; unten?: string; I?: string; IL?: string; I2?: string }) {
  const p = plan(400, 'Potentiometer mit Last am Schleifer'), yo = 50, yu = 370, x = 260, a = 90, b = 330, ys = b - o.x * (b - a), xl = 510;
  p.q(60, yo, yu, 'G', o.U); p.L([60, yo], [x, yo], [x, a]); p.L([x, b], [x, yu]); p.L([60, yu], [o.last ? xl : 440, yu]);
  p.s.append(el('rect', { x: x - 13, y: a, width: 26, height: b - a, rx: 2, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  line(p.s, x - 13, ys, x + 13, ys, { stroke: C.GRAU, 'stroke-dasharray': '4 3' });
  p.T(x - 22, a + 14, o.oben ?? `R = ${o.R}`, { 'text-anchor': 'end', ...p.fett });
  if (o.unten) p.T(x - 22, b - 6, o.unten, { 'text-anchor': 'end', ...p.fett });
  p.L([o.last ? xl : 440, ys], [x + 40, ys]); line(p.s, x + 40, ys, x + 14, ys, { 'stroke-width': 2, 'marker-end': ref(p.s, 'D') });
  p.T(x + 24, ys + 28, `X = ${fmt(100 * o.x)} %`, { fill: C.V, ...p.fett });
  if (o.last === 'V') p.mv(xl, ys, yu, 'V', 'P1', o.U2, 'r'); else if (o.last) p.rv(xl, ys, yu, 'RL', o.RL, 'r'); else { p.kl(440, ys); p.kl(440, yu); }
  p.k(x, yu);
  const ub = o.last === 'V' ? undefined : o.U2 ?? 'U2';
  if (ub) p.pf('L', 420, ys + 12, 420, yu - 12, ub, 410, (ys + yu) / 2 + 24, { 'text-anchor': 'end' });
  if (o.I) p.pf('M', 130, yo - 14, 200, yo - 14, o.I, 210, yo - 8);
  if (o.IL) p.pf('M', 400, ys - 14, 470, ys - 14, o.IL, 435, ys - 26, p.mitte);
  if (o.I2) p.T(x + 24, b - 6, o.I2, { fill: C.M, ...p.fett });
  return p.s;
}

/** Zwei Teiler nebeneinander: links Fühler unten, rechts Fühler oben. */
export function zweiTeiler(a: Fuehler, b: Fuehler, o: { ua?: string; ub?: string } = {}) {
  const p = plan(370, 'Zwei Spannungsteiler mit Temperaturfühler'), yo = 60, ym = 195, yu = 330;
  const eins = (x: number, n: string, typ: Fuehler, unten: boolean, u: string) => {
    p.L([x - 80, yo], [x, yo]); p.L([x - 80, yu], [x + 110, yu]); p.kl(x - 80, yo, '+'); p.kl(x - 80, yu, '−', 0, 32);
    p.rv(x, yo, ym, unten ? 'R1' : typ.toUpperCase(), undefined, 'l', unten ? {} : { fuehler: typ });
    p.rv(x, ym, yu, unten ? typ.toUpperCase() : 'R2', undefined, 'l', unten ? { fuehler: typ } : {});
    p.L([x, ym], [x + 110, ym]); p.k(x, ym); p.k(x, yu); p.kl(x + 110, ym); p.kl(x + 110, yu);
    p.pf('L', x + 80, ym + 12, x + 80, yu - 12, u, x + 90, (ym + yu) / 2 + 7);
    p.T(x + 20, 32, n, { ...p.mitte, ...p.fett, fill: C.V, 'font-size': 22 });
  };
  eins(120, 'Teiler A', a, true, o.ua ?? 'U_A'); eins(440, 'Teiler B', b, false, o.ub ?? 'U_B');
  return p.s;
}

/** Teiler mit NTC unten, für Lösung und Erklärung. */
export function ntcTeiler(o: { U: string; R1: string; Rt?: string; U2?: string }) {
  const p = plan(400, 'Spannungsteiler mit NTC'), yo = 50, ym = 205, yu = 360, x = 300;
  p.q(80, yo, yu, 'G', o.U); p.L([80, yo], [x, yo]); p.L([80, yu], [460, yu]);
  p.rv(x, yo, ym, 'R1', o.R1); p.rv(x, ym, yu, 'NTC', o.Rt, 'l', { fuehler: 'ntc' });
  p.L([x, ym], [460, ym]); p.k(x, ym); p.k(x, yu); p.kl(460, ym); p.kl(460, yu);
  p.pf('L', 430, ym + 12, 430, yu - 12, o.U2 ?? 'U2', 442, (ym + yu) / 2 + 7);
  return p.s;
}

/** Kennlinie des NTC: alle 20 °C halbiert sich R (gerundetes Musterbauteil). kΩ. */
export const ntcR = (t: number) => 16 * 2 ** (-t / 20);
export const ntcKennlinie = (punkte: { x: number; y: number; n?: string; lot?: boolean }[] = []) => diagramm({
  titel: 'Kennlinie des Heissleiters', x: [0, 100, 10, 2], y: [0, 16, 1, 2], xn: 'Temperatur in °C', yn: 'R in kΩ', h: 440,
  kurven: [{ pts: Array.from({ length: 51 }, (_, i): [number, number] => [2 * i, ntcR(2 * i)]), farbe: C.R }], punkte,
});

/** Strom durch den Varistor (Muster): 0,1 A bei 48 V, 1 A bei 60 V. */
export const vdrI = (U: number) => (U / 60) ** (Math.log(10) / Math.log(60 / 48));
export const vdrKennlinie = (punkte: { x: number; y: number; n?: string; lot?: boolean; links?: boolean }[]) => diagramm({
  titel: 'Kennlinie eines Varistors', x: [0, 72, 6, 2], y: [0, 2.4, 0.2, 2], xn: 'U in V', yn: 'I in A', h: 440,
  kurven: [{ pts: Array.from({ length: 65 }, (_, i): [number, number] => [i, vdrI(i)]), farbe: C.M }], punkte,
});

/** Magnetspule mit Varistor als Schutz. lage: parallel zur Spule (richtig) oder in Reihe. */
export function vdrSchutz() {
  const p = plan(360, 'Magnetspule mit parallelem Varistor'), yo = 60, yu = 320;
  p.q(70, yo, yu, 'G', '24 V'); p.L([70, yo], [180, yo]); p.L([180, yo], [236, yo - 26]); p.L([240, yo], [500, yo]); p.L([70, yu], [500, yu]);
  p.T(210, yo + 30, 'S', { ...p.mitte, ...p.fett });
  p.rv(340, yo, yu, '–MB1'); p.k(340, yo); p.k(340, yu); p.rv(500, yo, yu, 'VDR', undefined, 'r', { fuehler: 'vdr' });
  return p.s;
}
