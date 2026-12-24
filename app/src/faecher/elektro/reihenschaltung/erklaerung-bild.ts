// Zeichenhilfen für die Bild-Erklärung der Reihenschaltung (auch für Spannungsteiler und Masche).
// Alle bauen auf reihe() aus bilder.ts auf und zeichnen nur Zusätze dazu.
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import { fmt, parseZahl } from '../../../core/zahl';
import { reihe, type Teil } from './bilder';

type O = NonNullable<Parameters<typeof reihe>[1]>;
const YT = 100;
/** Mitte des Bauteils i von n in reihe(). */
export const mitte = (n: number, i: number) => 205 + ((i + 0.5) * 375) / n;

/** Schaltplan der Reihenschaltung als Bild. */
export const plan = (teile: Teil[], o: O = {}): Bild => () => reihe(teile, { gross: teile.length < 4, ...o });
/** Widerstände R1, R2 … mit Werten und Teilspannungen («» = keine Angabe). */
export const wid = (wert: string[], u: string[] = []): Teil[] => wert.map((w, i) => ({ name: `R${i + 1}`, wert: w || undefined, u: u[i] || undefined }));
/** Ein einziger Ersatzwiderstand an der Quelle. */
export const ersatz = (wert: string, o: O = {}, u?: string): Bild => plan([{ name: 'R', wert, u }], { titel: 'Ersatzschaltung', ...o });

/** Direkt über dem weissen Blatt einfügen (hinter der Zeichnung). */
export const hinten = (s: SVGSVGElement, e: SVGElement) => { const b = Array.from(s.children).find((k) => k.tagName === 'rect'); if (b) b.after(e); else s.prepend(e); };

/** Bauteile i, j … von n gelb hinterlegen: «hier schaust du jetzt hin». */
export const fokus = (bild: Bild, n: number, ...i: number[]): Bild => dazu(bild, (s) => {
  const b = Math.min(108, 375 / n - 6);
  for (const k of i) hinten(s, el('rect', { x: mitte(n, k) - b / 2, y: YT - 19, width: b, height: 38, rx: 9, fill: '#ffe680' }));
});

/** Grüne Strompfeile auf der Leitung rechts und unten: überall derselbe Strom. */
export const stromweg = (bild: Bild): Bild => dazu(bild, (s) => {
  const o = { stroke: C.M, 'stroke-width': 3.4, 'marker-end': ref(s, 'M') };
  line(s, 590, 148, 590, 200, o);
  line(s, 420, 250, 360, 250, o);
  line(s, 130, 142, 130, 112, o);
});

/** Umlaufpfeil in der Mitte der Masche (Uhrzeigersinn). */
export const umlauf = (bild: Bild, x = 182, y = 184): Bild => dazu(bild, (s) => {
  s.append(el('path', { d: `M${x - 13},${y + 13} A18,18 0 1 1 ${x + 13},${y + 13}`, fill: 'none', stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') }));
});

/** Drahtbrücke über Bauteil i. */
export const drahtbruecke = (bild: Bild, n: number, ...i: number[]): Bild => dazu(bild, (s) => {
  for (const k of i) {
    const x = mitte(n, k), b = Math.min(42, 187 / n - 4), o = { stroke: C.M, 'stroke-width': 3.4 };
    line(s, x - b, YT, x - b, 56, o); line(s, x - b, 56, x + b, 56, o); line(s, x + b, 56, x + b, YT, o);
  }
});

/** Unterbruch im Bauteil i: Leitung offen. */
export const unterbruch = (bild: Bild, n: number, i: number, text = 'offen'): Bild => dazu(bild, (s) => {
  const x = mitte(n, i), o = { stroke: C.V, 'stroke-width': 5 };
  // Name im Kasten (z. B. R2) über den Kasten setzen, sonst streicht ihn das Kreuz durch
  Array.from(s.querySelectorAll('text')).filter((t) => Math.abs(Number(t.getAttribute('x')) - x) < 1 && Math.abs(Number(t.getAttribute('y')) - YT) < 12).forEach((t) => t.setAttribute('y', String(YT - 27)));
  line(s, x - 21, YT - 21, x + 21, YT + 21, o); line(s, x - 21, YT + 21, x + 21, YT - 21, o);
  txt(s, x, YT - 46, text, { 'text-anchor': 'middle', fill: C.V, 'font-weight': 700, 'font-size': 17 });
});

/** Schalter über Bauteil i schliessen: Strom nimmt den Weg über den Schalter. */
export const schalterZu = (bild: Bild, n: number, ...i: number[]): Bild => dazu(bild, (s) => {
  for (const k of i) {
    const x = mitte(n, k), o = { stroke: C.M, 'stroke-width': 3.4 };
    Array.from(s.querySelectorAll('line')).find((e) => Number(e.getAttribute('y2')) === YT - 54 && Math.abs(Number(e.getAttribute('x1')) - (x - 12)) < 0.1)?.remove();
    line(s, x - 38, YT, x - 38, YT - 40, o); line(s, x - 38, YT - 40, x + 38, YT - 40, o); line(s, x + 38, YT - 40, x + 38, YT, o);
  }
});

/** Text frei ins Bild schreiben. */
export const notiz = (bild: Bild, x: number, y: number, t: string, farbe: string = C.V): Bild => dazu(bild, (s) => { txt(s, x, y, t, { 'text-anchor': 'middle', fill: farbe, 'font-weight': 700, 'font-size': 17 }); });

/** Schaltplan im Aufbau: erst k der n Bauteile sind gezeichnet, der Rückweg fehlt noch. */
export const bisTeil = (bild: Bild, n: number, k: number): Bild => dazu(bild, (s) => {
  if (k >= n) return;
  hinten(s, el('rect', { x: 100, y: 50, width: 495, height: 205, fill: 'none' })); // gleicher Massstab wie der fertige Plan
  const grenze = mitte(n, k) - 34;
  for (const e of Array.from(s.children)) {
    if (e.tagName === 'defs' || e.getAttribute('width') === '640' || e.getAttribute('fill') === 'none') continue;
    const z = (a: string) => Number(e.getAttribute(a));
    const t = e.tagName;
    const x = t === 'line' ? Math.max(z('x1'), z('x2')) - 0.01 : t === 'circle' ? z('cx') : t === 'polygon' ? parseFloat(e.getAttribute('points')!) : z('x');
    if (x > grenze || (t === 'line' && z('y1') === z('y2') && z('y1') > 200)) e.remove();
  }
});

/** Balken der Gesamtspannung unter dem Bild: Teile im Verhältnis der Spannungen. oben = Text im Balken, unten = Wert darunter. */
export const balken = (bild: Bild | null, teile: { a: number; oben: string; unten?: string; hell?: boolean }[], gesamt: string, farbe?: string): Bild => () => {
  const s = bild ? bild() : blatt(24, 'Aufteilung der Spannung');
  const [x0, y0, w, h] = (s.getAttribute('viewBox') ?? '0 0 640 300').split(/\s+/).map(Number);
  s.setAttribute('viewBox', `${x0} ${y0} ${w} ${h + 116}`);
  s.dataset.blatt = `${w} ${h + 116}`;
  if (!bild) s.querySelector('rect[width="640"]')?.setAttribute('height', String(h + 116));
  const S = teile.reduce((a, t) => a + t.a, 0), y = h + 22;
  txt(s, 320, y - 4, gesamt, { 'text-anchor': 'middle', fill: farbe ?? C.L, 'font-weight': 600, 'font-size': 18 });
  let x = 50;
  for (const t of teile) {
    const b = (540 * t.a) / S;
    s.append(el('rect', { x, y: y + 6, width: b, height: 36, fill: t.hell ? '#ffe680' : '#fbe3ec', stroke: farbe ?? C.F, 'stroke-width': 1.8 }));
    txt(s, x + b / 2, y + 30, t.oben, { 'text-anchor': 'middle', 'font-weight': 600, 'font-size': 17 });
    if (t.unten) txt(s, x + b / 2, y + 63, t.unten, { 'text-anchor': 'middle', fill: farbe ?? C.F, 'font-weight': 600, 'font-size': 17 });
    x += b;
  }
  return s;
};

/** Zahlen aus gerundeten Texten: «=» wenn es genau aufgeht, sonst «≈». */
const zahl = (t: string) => parseZahl(t.replace(/[^\d,'−-]/g, ''));
const zeichen = (a: number, b: number) => (Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)) ? '=' : '≈');
/** «3,56 V + 9,1 V ≈ 12,7 V» aus schon gerundeten Texten. */
export const summe = (teile: string[], soll: string) => `${teile.join(' + ')} ${zeichen(teile.reduce((a, t) => a + zahl(t), 0), zahl(soll))} ${soll}`;
/** Produkt mit gerundeten Faktoren: f rechnet die Einheiten um (z. B. 1000). */
export const produkt = (a: string, b: string, soll: string, f = 1) => `${a} · ${b} ${zeichen(zahl(a) * zahl(b) * f, zahl(soll))} ${soll}`;
export const quotient = (a: string, b: string, soll: string, f = 1) => `${a} : ${b} ${zeichen((zahl(a) / zahl(b)) * f, zahl(soll))} ${soll}`;
export const V = (x: number) => `${fmt(x)} V`;
export const O_ = (x: number) => `${fmt(x)} Ω`;
export const kO = (x: number) => `${fmt(x)} kΩ`;

/** Zellen (Batterien) in Reihe mit Motor. falsch = Nummer der verkehrt eingesetzten Zelle. */
export const zellen = (n: number, u0: string, o: { falsch?: number; summe?: string; I?: string; R: string }): Bild => () => {
  const s = blatt(270, 'Zellen in Reihe'), x0 = 60, x1 = 580, YB = 225, d = (x1 - x0) / n, D = { 'stroke-width': 2 };
  let von = x0;
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * d, f = o.falsch === i, r = f ? -1 : 1;
    if (f) s.append(el('rect', { x: x - d / 2 + 3, y: 28, width: d - 6, height: 104, rx: 9, fill: '#ffe680' }));
    line(s, von, YT, x - 5, YT, D); von = x + 5;
    line(s, x - 5 * r, YT - 22, x - 5 * r, YT + 22, D);
    line(s, x + 5 * r, YT - 11, x + 5 * r, YT + 11, { 'stroke-width': 5 });
    txt(s, x - 20 * r, YT - 12, '+', { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 600 });
    txt(s, x + 20 * r, YT - 12, '−', { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 600 });
    line(s, x - 28 * r, 60, x + 28 * r, 60, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
    txt(s, x, 48, `${f ? '−' : '+'}${u0}`, { 'text-anchor': 'middle', fill: C.L, 'font-weight': 600, 'font-size': 17 });
  }
  line(s, von, YT, x1, YT, D); line(s, x1, YT, x1, YB, D); line(s, x0, YT, x0, YB, D);
  line(s, x0, YB, 285, YB, D); line(s, 355, YB, x1, YB, D);
  s.append(el('rect', { x: 285, y: YB - 15, width: 70, height: 30, rx: 3, fill: '#d7dbe2', stroke: C.INK, 'stroke-width': 1.6 }));
  txt(s, 320, YB + 6, 'Motor', { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 600 });
  txt(s, 320, YB - 26, o.R, { 'text-anchor': 'middle', 'font-size': 17 });
  if (o.I) { line(s, 80, YB - 12, 150, YB - 12, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') }); txt(s, 80, YB - 24, o.I, { fill: C.M, 'font-weight': 600, 'font-size': 17 }); }
  if (o.summe) txt(s, 320, 158, o.summe, { 'text-anchor': 'middle', fill: C.L, 'font-weight': 600, 'font-size': 18 });
  return s;
};

/** Strommesser rechts in der Leitung (aufgetrennt, in Reihe). */
export const strommesser = (bild: Bild): Bild => dazu(bild, (s) => {
  s.append(el('circle', { cx: 590, cy: 175, r: 19, fill: '#fff', stroke: C.M, 'stroke-width': 2.6 }));
  txt(s, 590, 181, 'A', { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 18, fill: C.M });
});

/** Gelbe Fläche hinter eine beliebige Stelle legen (Mitte x, y, Breite, Höhe). */
export const licht = (bild: Bild, x: number, y: number, b: number, h: number): Bild => dazu(bild, (s) => { hinten(s, el('rect', { x: x - b / 2, y: y - h / 2, width: b, height: h, rx: 9, fill: '#ffe680' })); });
