// Lösungsbilder zu «Abwechslung Runde 2», Kapitel Übersetzung (u55, u58): Getriebeschemas in der Seitenansicht. Eigene Motive.
// Darstellung wie bilder.ts/schema (Getriebeplan). Referenz: K0378 (Getriebeschema).
import { C, blatt, el, txt } from '../../../core/draw/svg';
import { lagerX, radSchnitt, welleBalken } from '../../../core/draw/getriebe';

const FS = 20;

/** Zwei Stufen, in der zweiten sitzt ein Zwischenrad. z = [z1, z2, z3, zZ, z4]. */
export function zwischenradSchema(z: [number, number, number, number, number], an: string, ab: string) {
  const [z1, z2, z3, zz, z4] = z, s = blatt(450, 'Getriebeschema mit Zwischenrad');
  const k = 370 / (z1 / 2 + (z1 + z2) / 2 + (z3 + zz) / 2 + (zz + z4) / 2 + z4 / 2 + 4), xa = 220, xb = 390;
  const Y = [30 + (z1 / 2 + 1) * k];
  Y.push(Y[0] + ((z1 + z2) / 2) * k); Y.push(Y[1] + ((z3 + zz) / 2) * k); Y.push(Y[2] + ((zz + z4) / 2) * k);
  const W: [number, number, number[]][] = [[60, 290, [150, 272]], [150, 470, [170, 450]], [320, 470, [338, 450]], [320, 620, [338, 450]]];
  W.forEach(([x1, x2, L], i) => { welleBalken(s, x1, x2, Y[i]); L.forEach((x) => lagerX(s, x, Y[i])); });
  // Motor an Welle 1
  s.append(el('rect', { x: 12, y: Y[0] - 20, width: 70, height: 40, fill: '#eef1f5', stroke: C.INK, 'stroke-width': 1.5 }));
  txt(s, 47, Y[0] + 7, 'Motor', { 'font-size': FS, 'text-anchor': 'middle' });
  const rad = (x: number, w: number, n: number, fill: string) => radSchnitt(s, x, Y[w], (n / 2) * k, { mod: k, b: 13, fill });
  rad(xa, 0, z1, '#cfe0f3'); rad(xa, 1, z2, C.STAHL); rad(xb, 1, z3, '#cfe0f3'); rad(xb, 2, zz, '#f3e3b4'); rad(xb, 3, z4, C.STAHL);
  txt(s, xa + 22, Y[0] - 14, `z_1 = ${z1}`, { 'font-size': FS });
  txt(s, xa - 24, Y[1] + 34, `z_2 = ${z2}`, { 'font-size': FS, 'text-anchor': 'end' });
  txt(s, xb + 24, Y[1] - 14, `z_3 = ${z3}`, { 'font-size': FS });
  txt(s, 480, Y[2] + 7, `z_Z = ${zz}`, { 'font-size': FS });
  txt(s, xb + 24, Y[3] + 34, `z_4 = ${z4}`, { 'font-size': FS });
  txt(s, 12, Y[0] + 48, an, { 'font-size': FS, fill: C.V, 'font-weight': 600 });
  txt(s, 628, Y[3] - 16, ab, { 'font-size': FS, fill: C.V, 'font-weight': 600, 'text-anchor': 'end' });
  return s;
}

/** Zeigerwerk: zwei Stufen, Stundenrad mit Rohr auf der Minutenwelle. z = [z1, z2, z3, z4]. */
export function zeigerwerk(z: [number, number, number, number]) {
  const [z1, z2, z3, z4] = z, s = blatt(370, 'Zeigerwerk einer Uhr von der Seite');
  const k = 270 / (z4 / 2 + (z1 + z2) / 2 + z2 / 2 + 3), xa = 190, xb = 320, y1 = 50 + (z4 / 2 + 1) * k, y2 = y1 + ((z1 + z2) / 2) * k;
  welleBalken(s, 60, 580, y1); welleBalken(s, xb, 510, y1, 11); welleBalken(s, 120, 400, y2);
  lagerX(s, 120, y1); lagerX(s, 440, y1, 11); lagerX(s, 145, y2); lagerX(s, 375, y2);
  const rad = (x: number, y: number, n: number, fill: string) => radSchnitt(s, x, y, (n / 2) * k, { mod: k, b: 12, fill });
  rad(xa, y1, z1, '#cfe0f3'); rad(xa, y2, z2, C.STAHL); rad(xb, y2, z3, '#cfe0f3'); rad(xb, y1, z4, C.STAHL);
  welleBalken(s, xb - 12, xb + 12, y1); // Minutenwelle läuft durch das Stundenrad
  // Zeiger (von der Seite nur Striche)
  for (const [x, l] of [[504, 62], [572, 100]]) s.append(el('rect', { x: x - 4, y: y1 - l, width: 8, height: l + 14, fill: C.INK }));
  txt(s, 496, y1 - 50, 'Stunden', { 'font-size': FS, 'text-anchor': 'end' });
  txt(s, 560, y1 - 84, 'Minuten', { 'font-size': FS, 'text-anchor': 'end' });
  txt(s, xa - 20, y1 - 18, `z_1 = ${z1}`, { 'font-size': FS, 'text-anchor': 'end' });
  txt(s, xa - 20, y2 + 34, `z_2 = ${z2}`, { 'font-size': FS, 'text-anchor': 'end' });
  txt(s, xb + 20, y2 + 34, `z_3 = ${z3}`, { 'font-size': FS });
  txt(s, xb + 20, y1 + 40, `z_4 = ${z4}`, { 'font-size': FS });
  txt(s, 20, y1 - 14, 'n_1', { 'font-size': FS, fill: C.V, 'font-weight': 600 });
  return s;
}
