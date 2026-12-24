// Bilder zu «Abwechslung Runde 2», Kapitel Getriebearten (g61, g63). Eigene Motive.
// Referenzen: K0325 (Schneckengetriebe, Vorderansicht), K0212 (Kegelradgetriebe).
import { C, blatt, el, line, mittellinie, strichpunkt, txt } from '../../../core/draw/svg';
import * as D from '../../mathe/diagramme/bilder';

const FS = 20;

/** Motor senkrecht, Kegelradpaar, Schneckenwelle waagrecht, Schneckenrad darunter (Achse zum Betrachter). */
export function kegelSchnecke(p: { zk: [number, number]; zs: [number, number] }) {
  const s = blatt(440, 'Getriebe mit Kegelradpaar und Schnecke von vorne');
  const X = 170, Y = 210, k = 64 / p.zk[1], r1 = p.zk[0] * k, r2 = p.zk[1] * k, i = 0.6, rw = 82, xs = 420, ys = Y + 20 + rw;
  const poly = (q: number[][], fill: string) => s.append(el('polygon', { points: q.map((a) => a.map((c) => c.toFixed(1)).join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }));
  const rect = (x: number, y: number, w: number, h: number, fill: string) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill);
  rect(X - 7, 70, 14, Y - r2 - 70, '#cfd6de'); // Motorwelle
  rect(X - 42, 14, 84, 56, '#eef1f5');
  txt(s, X, 49, 'Motor', { 'font-size': FS, 'text-anchor': 'middle' });
  rect(X + r1, Y - 7, 570 - X - r1, 14, '#cfd6de'); // Schneckenwelle
  poly([[X - r1, Y - r2], [X + r1, Y - r2], [X + i * r1, Y - i * r2], [X - i * r1, Y - i * r2]], '#cfe0f3');
  poly([[X + r1, Y - r2], [X + r1, Y + r2], [X + i * r1, Y + i * r2], [X + i * r1, Y - i * r2]], C.STAHL);
  // Schneckenrad zuerst, die Schnecke liegt davor
  s.append(el('circle', { cx: xs, cy: ys, r: rw + 6, fill: C.STAHL, stroke: C.INK, 'stroke-width': 1.8 }));
  s.append(el('circle', { cx: xs, cy: ys, r: rw, fill: 'none', stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': strichpunkt(2 * Math.PI * rw, { zu: true }) }));
  s.append(el('circle', { cx: xs, cy: ys, r: 13, fill: '#cfd6de', stroke: C.INK, 'stroke-width': 1.8 }));
  rect(xs - 62, Y - 22, 124, 44, '#f3e3b4'); // Schnecke
  for (let x = xs - 52; x < xs + 52; x += 17) line(s, x, Y + 22, x + 9, Y - 22, { 'stroke-width': 1.4 });
  mittellinie(s, X, 74, X, Y + 16); mittellinie(s, X - 16, Y, 590, Y);
  mittellinie(s, xs - 104, ys, xs + 104, ys); mittellinie(s, xs, Y + 34, xs, ys + 104);
  for (const x of [280, 530]) for (const q of [-1, 1]) line(s, x - 13, Y + q * 12, x + 13, Y + q * 12, { 'stroke-width': 2 }); // Lager
  txt(s, X - r1 - 10, Y - r2 + 6, `z_1 = ${p.zk[0]}`, { 'font-size': FS, 'text-anchor': 'end' });
  txt(s, X + r1 + 8, Y + r2 + 14, `z_2 = ${p.zk[1]}`, { 'font-size': FS });
  txt(s, xs, Y - 36, `Schnecke z_3 = ${p.zs[0]}`, { 'font-size': FS, 'text-anchor': 'middle' });
  txt(s, xs - 98, ys + 62, 'Schneckenrad', { 'font-size': FS, 'text-anchor': 'end' });
  txt(s, xs - 98, ys + 86, `z_4 = ${p.zs[1]}`, { 'font-size': FS, 'text-anchor': 'end' });
  return s;
}

/** Sägezahndiagramm: Motordrehzahl über der Fahrgeschwindigkeit. k = Drehzahl pro km/h je Gang, ns = Schaltdrehzahl. */
export function saegezahn(p: { k: number[]; ns: number; vmax: number; schritt: number }, ab?: number) {
  const v = p.k.map((k) => p.ns / k);
  return D.linien({
    x: { max: p.vmax, schritt: p.schritt, zeichen: 'v', einheit: 'km/h', teil: 2 },
    y: { max: 4000, schritt: 1000, zeichen: 'n', einheit: '1/min', teil: 5 },
    kurven: [
      ...p.k.map((k, i) => ({ pts: [[i ? v[i - 1] : 0, i ? v[i - 1] * k : 0], [v[i], p.ns]] as [number, number][], farbe: C.L, name: `${i + 1}. Gang` })),
      ...v.slice(0, -1).map((x, i) => ({ pts: [[x, p.ns], [x, x * p.k[i + 1]]] as [number, number][], farbe: C.GRAU, strich: true })),
    ],
    punkte: ab === undefined ? [] : [{ x: v[ab], y: p.ns, ablesen: true, farbe: C.V }, { x: v[ab], y: v[ab] * p.k[ab + 1], ablesen: true, farbe: C.V }],
    titel: 'Motordrehzahl über der Fahrgeschwindigkeit',
  });
}
