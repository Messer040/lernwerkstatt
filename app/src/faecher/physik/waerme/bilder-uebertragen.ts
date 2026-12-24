// Bilder zu den Karten «Wärme übertragen» und «Temperatur messen» (Kapitel Wärme). Eigene Motive.
// Erklärbilder von Geräten und Abläufen im Blueprint-Stil (docs/STIL_BLUEPRINT.md),
// Rechenbilder mit Längen und Diagramme im weissen Stil.
// Referenzen im Bildkatalog: K0631 (Wärmeweg Sperrschicht–Gehäuse–Kühlkörper–Luft), K0630 (Diagramm Kühlkörper).
// Bimetall nach Fachkunde Metall S. 396 (Bimetall-Spirale), Thermoelement nach Fachkunde Metall S. 582 (Bild 4).
import { C, el, line, ref } from '../../../core/draw/svg';
import { BP, bpBlatt, e, glanz, hilfslinie, mass, medium, metall, strahl, titel } from '../../../core/draw/blueprint';
import { FETT, HEISS, TEMP, bild, flamme, kr, mH, mV, mitte, mu, pfeil, pkt, re, text } from './bilder';

type S = SVGSVGElement;
type P = [number, number];

/** Punkte einer Wellenlinie von a nach b (für Strahlung und aufsteigende Luft). */
function welle(a: P, b: P, amp = 6, n = 4): P[] {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, out: P[] = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48, w = amp * Math.sin(t * n * 2 * Math.PI);
    out.push([a[0] + dx * t + nx * w, a[1] + dy * t + ny * w]);
  }
  return out;
}
/** Pfeilspitze im Blueprint-Stil am Punkt b, Richtung von a nach b. */
function spitze(s: S, a: P, b: P, farbe: string, g = 12) {
  const w = Math.atan2(b[1] - a[1], b[0] - a[0]), q = (d: number): P => [b[0] - g * Math.cos(w + d), b[1] - g * Math.sin(w + d)];
  s.append(e('polygon', { points: pkt([b, q(0.45), q(-0.45)]), fill: farbe }));
}
/** Nummer im Kreis (Blueprint). */
function nummer(s: S, x: number, y: number, t: string) {
  s.append(e('circle', { cx: x, cy: y, r: 15, fill: BP.GRUND_RAND, stroke: BP.TEXT, 'stroke-width': 2 }));
  titel(s, x, y + 7, t, { 'font-size': 19 });
}
/** Glühendes Werkstück (Verlauf hell in der Mitte). */
function gluehend(s: S, x: number, y: number, w: number, h: number) {
  const id = `${s.getAttribute('data-mid')}glut${x}`;
  s.querySelector('defs')!.append(e('radialGradient', { id, cx: '50%', cy: '45%', r: '70%' },
    e('stop', { offset: '0%', 'stop-color': '#fff3c4' }), e('stop', { offset: '40%', 'stop-color': '#ffb05c' }), e('stop', { offset: '100%', 'stop-color': '#c4321f' })));
  s.append(e('rect', { x: x - 6, y: y - 6, width: w + 12, height: h + 12, fill: '#ff6b3a', opacity: 0.35, filter: `url(#${s.getAttribute('data-mid')}weich)` }));
  s.append(e('rect', { x, y, width: w, height: h, rx: 4, fill: `url(#${id})` }));
}

// ---------- Wärme übertragen ----------
/** Drei Wege der Wärme an einem glühenden Schmiedestück. nr: Nummern statt Namen. */
export function wege(o: { nr?: boolean } = {}): S {
  const s = bpBlatt(380, 'Drei Wege der Wärme');
  titel(s, 320, 36, 'Glühendes Schmiedestück', { 'font-size': 19 });
  metall(s, 210, 300, 220, 30, 'guss'); metall(s, 250, 330, 140, 34, 'guss');
  gluehend(s, 250, 200, 140, 100);
  // Stange (Zange) mit Verlauf von heiss nach kalt: Leitung
  const id = `${s.getAttribute('data-mid')}stange`;
  s.querySelector('defs')!.append(e('linearGradient', { id, x1: 0, y1: 0, x2: 1, y2: 0 },
    e('stop', { offset: '0%', 'stop-color': '#ff7a3a' }), e('stop', { offset: '45%', 'stop-color': '#8a4a3a' }), e('stop', { offset: '100%', 'stop-color': '#3a3d44' })));
  s.append(e('rect', { x: 380, y: 236, width: 230, height: 18, fill: `url(#${id})` }));
  strahl(s, [[420, 272], [560, 272]], BP.V, 2); spitze(s, [420, 272], [574, 272], BP.V);
  // aufsteigende Luft: Konvektion
  for (const x of [278, 320, 362]) { const p = welle([x, 186], [x, 92], 6, 2); strahl(s, p, BP.V, 2); spitze(s, p[p.length - 2], [x, 80], BP.V); }
  // Strahlung zum Schutzschild links
  for (const y of [214, 250, 286]) { const p = welle([240, y], [96, y], 5, 5); strahl(s, p, BP.STRAHL_ROT, 2); spitze(s, [110, y], [86, y], BP.STRAHL_ROT); }
  metall(s, 54, 186, 22, 130, 'silber');
  if (o.nr) { nummer(s, 500, 210, '1'); nummer(s, 410, 120, '2'); nummer(s, 160, 180, '3'); }
  else {
    titel(s, 500, 222, 'Leitung', { 'font-size': 18 }); titel(s, 460, 126, 'Konvektion', { 'font-size': 18 }); titel(s, 160, 186, 'Strahlung', { 'font-size': 18 });
  }
  titel(s, 70, 348, 'Schild', { 'font-size': 18, fill: BP.TEXT2 });
  titel(s, 560, 312, 'Zange', { 'font-size': 18, fill: BP.TEXT2 });
  return s;
}

/** Thermoskanne im Schnitt. namen: Namen statt Buchstaben. */
export function thermoskanne(o: { namen?: boolean } = {}): S {
  const s = bpBlatt(380, 'Thermoskanne im Schnitt');
  titel(s, 320, 34, 'Thermoskanne im Schnitt', { 'font-size': 19 });
  metall(s, 200, 82, 200, 270, 'silber', { rx: 14 });
  s.append(e('rect', { x: 214, y: 96, width: 172, height: 242, rx: 10, fill: '#05080f' }));
  metall(s, 226, 108, 148, 218, 'silber', { rx: 8 });
  medium(s, 234, 150, 132, 168, 'oel');
  titel(s, 300, 240, 'Kaffee', { 'font-size': 19 });
  s.append(e('rect', { x: 246, y: 62, width: 108, height: 58, rx: 6, fill: '#a8784a' }));
  s.append(e('rect', { x: 246, y: 62, width: 108, height: 10, rx: 4, fill: '#c99a68' }));
  glanz(s, 236, 132, 10, '#ffffff');
  const lab = (x: number, y: number, xl: number, yl: number, b: string, n: string) => {
    s.append(e('line', { x1: x, y1: y, x2: xl - 10, y2: yl - 6, stroke: BP.TEXT, 'stroke-width': 1.5 }));
    s.append(e('circle', { cx: x, cy: y, r: 4, fill: BP.TEXT }));
    titel(s, xl, yl, o.namen ? `${b} ${n}` : b, { 'font-size': 18, 'text-anchor': 'start' });
  };
  lab(380, 200, 440, 190, 'A', 'Vakuum');
  lab(370, 300, 440, 300, 'B', 'Spiegel');
  lab(330, 80, 440, 80, 'C', 'Stopfen');
  return s;
}

/** Heizplatte (weisser Stil): Heizwendel unten, Wärmestrom nach oben durch die Platte. */
export function platte(o: { stoff: string; s: string; A?: string; t1: string; t2: string; phi: string; P?: string }): S {
  const s = bild('Heizplatte mit Wärmestrom', 340), x1 = 150, x2 = 470, y1 = 120, y2 = 178;
  re(s, x1, x2, y1, y2, mu(s, 'W'));
  mitte(s, (x1 + x2) / 2, y2 - 20, o.stoff, FETT);
  // Heizwendel
  const z: P[] = []; for (let i = 0; i <= 16; i++) z.push([x1 + 20 + i * 17.5, i % 2 ? 214 : 196]);
  s.append(el('polyline', { points: pkt(z), fill: 'none', stroke: HEISS, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
  if (o.P) mitte(s, (x1 + x2) / 2, 246, o.P, { fill: C.V, ...FETT });
  for (const x of [220, 310, 400]) pfeil(s, x, 104, x, 52, 5);
  text(s, 420, 40, o.phi, { fill: C.V, ...FETT });
  text(s, x1 - 12, y2 + 6, o.t1, { fill: TEMP, 'text-anchor': 'end', ...FETT });
  text(s, x1 - 12, y1 + 8, o.t2, { fill: TEMP, 'text-anchor': 'end', ...FETT });
  kr(s, x1, y2, 5, TEMP, 1); kr(s, x1, y1, 5, TEMP, 1);
  mV(s, y1, y2, 506, '', x2);
  text(s, 516, (y1 + y2) / 2 + 7, o.s, { fill: C.L, ...FETT }); // dünne Platte: Zahl neben dem Mass
  if (o.A) text(s, x1, 300, o.A, { fill: C.L, ...FETT });
  return s;
}

/** Drei Stäbe aus verschiedenen Stoffen, links im Heizblock, mit Wachskugeln. */
export function staebe(o: { namen: string[]; fallen?: number }): S {
  const s = bild('Drei Stäbe, Wachskugeln', 340);
  const farbe: Record<string, string> = { Kupfer: '#e3a77a', Aluminium: '#d5dde6', 'Stahl, legiert': '#a9b4c2', Gusseisen: '#8f99a6', 'CuZn-Legierung': '#ead08a' };
  re(s, 80, 140, 50, 270, HEISS);
  for (const x of [96, 124]) flamme(s, x, 318, 1);
  mitte(s, 110, 40, 'heiss', FETT);
  o.namen.forEach((n, i) => {
    const y = 90 + i * 80;
    re(s, 140, 560, y, y + 16, farbe[n] ?? '#d5dde6');
    text(s, 156, y - 10, n, FETT);
    const fiel = o.fallen === i;
    line(s, 470, y + 16, 470, y + 30, { stroke: fiel ? '#b0b8c2' : C.INK, 'stroke-dasharray': fiel ? '3 3' : '' });
    kr(s, 470, fiel ? y + 54 : y + 38, 9, fiel ? '#f7e3a0' : '#f3e7b0', 1.6);
  });
  mH(s, 140, 470, 30, 'gleicher Abstand', 82);
  return s;
}

// ---------- Temperatur messen ----------
/** Messgerät-Kasten mit Anzeige. */
function anzeige(s: S, x: number, y: number, t: string) {
  metall(s, x, y, 80, 60, 'silber');
  s.append(e('rect', { x: x + 10, y: y + 10, width: 60, height: 30, rx: 3, fill: '#0e2a1c' }));
  titel(s, x + 40, y + 33, t, { 'font-size': 20, roh: 1, fill: BP.STRAHL_GRUEN });
}
/** Vier Temperatur-Messgeräte A–D. namen: Namen dazuschreiben (Lösung). */
export function messgeraete(o: { namen?: boolean } = {}): S {
  const s = bpBlatt(440, 'Vier Temperatur-Messgeräte');
  s.append(e('line', { x1: 320, y1: 20, x2: 320, y2: 420, stroke: BP.RAHMEN, 'stroke-width': 1, opacity: 0.6 }));
  s.append(e('line', { x1: 20, y1: 220, x2: 620, y2: 220, stroke: BP.RAHMEN, 'stroke-width': 1, opacity: 0.6 }));
  const buch = (x: number, y: number, b: string) => titel(s, x, y, b, { 'font-size': 24 });
  const name = (x: number, y: number, n: string) => { if (o.namen) titel(s, x, y, n, { 'font-size': 18, fill: BP.TEXT2 }); };
  // A: Flüssigkeitsthermometer
  buch(36, 52, 'A');
  s.append(e('rect', { x: 150, y: 40, width: 18, height: 130, rx: 9, fill: '#cfe2f5', opacity: 0.35, stroke: BP.TEXT2, 'stroke-width': 1.5 }));
  s.append(e('rect', { x: 156, y: 96, width: 6, height: 80, fill: BP.STRAHL_ROT }));
  s.append(e('circle', { cx: 159, cy: 180, r: 15, fill: BP.STRAHL_ROT, stroke: BP.TEXT2, 'stroke-width': 1.5 }));
  for (let i = 0; i < 9; i++) s.append(e('line', { x1: 174, y1: 50 + i * 13, x2: i % 2 ? 182 : 190, y2: 50 + i * 13, stroke: BP.TEXT, 'stroke-width': 1.5 }));
  name(160, 212, 'Flüssigkeit');
  // B: Bimetall-Spirale mit Zeiger
  buch(356, 52, 'B');
  const cx = 470, cy = 124;
  s.append(e('path', { d: `M${cx - 76},${cy} A76,76 0 0 1 ${cx + 76},${cy}`, fill: 'none', stroke: BP.TEXT2, 'stroke-width': 2 }));
  for (let i = 0; i <= 8; i++) { const w = Math.PI + (i * Math.PI) / 8; s.append(e('line', { x1: cx + 76 * Math.cos(w), y1: cy + 76 * Math.sin(w), x2: cx + 86 * Math.cos(w), y2: cy + 86 * Math.sin(w), stroke: BP.TEXT, 'stroke-width': 1.5 })); }
  const sp: P[] = []; for (let i = 0; i <= 120; i++) { const t = (i / 120) * 4 * Math.PI, r = 4 + 3.2 * t; sp.push([cx + r * Math.cos(t), cy + 6 + r * Math.sin(t)]); }
  s.append(e('polyline', { points: pkt(sp), fill: 'none', stroke: '#c49a3a', 'stroke-width': 6 }));
  s.append(e('polyline', { points: pkt(sp), fill: 'none', stroke: '#9aa0aa', 'stroke-width': 2.5 }));
  strahl(s, [[cx, cy + 6], [cx + 46, cy - 50]], BP.STRAHL_GELB, 2);
  name(470, 212, 'Bimetall');
  // C: Thermoelement, zwei Drähte, Messstelle im Ofen
  buch(36, 258, 'C');
  glanz(s, 70, 370, 22, BP.STRAHL_ROT);
  strahl(s, [[70, 370], [160, 330], [214, 330]], BP.STRAHL_ROT, 2);
  strahl(s, [[70, 370], [160, 350], [214, 350]], BP.STRAHL_BLAU, 2);
  anzeige(s, 214, 306, 'mV');
  name(160, 410, 'Thermoelement');
  // D: Widerstandsthermometer, Fühler mit Messwiderstand
  buch(356, 258, 'D');
  metall(s, 360, 344, 140, 22, 'metall');
  const z: P[] = []; for (let i = 0; i <= 10; i++) z.push([372 + i * 6, i % 2 ? 360 : 350]);
  s.append(e('polyline', { points: pkt(z), fill: 'none', stroke: BP.STRAHL_GELB, 'stroke-width': 2 }));
  strahl(s, [[500, 355], [530, 355], [530, 336], [540, 336]], BP.TEXT2, 2);
  anzeige(s, 540, 306, 'Ω');
  name(470, 410, 'Widerstand');
  return s;
}

/** Bimetall-Streifen, links eingespannt. zeige: kalt, warm oder beide. oben/unten: Werkstoffe. */
export function bimetall(o: { oben: string; unten: string; zeige: 'kalt' | 'warm' | 'beide'; l?: string; dt?: string }): S {
  const s = bpBlatt(340, 'Bimetall-Streifen');
  titel(s, 320, 34, 'Bimetall-Streifen', { 'font-size': 19 });
  metall(s, 60, 110, 52, 110, 'guss');
  const x0 = 112, y0 = 160, L = 400, R = 520;
  const kalt = (dy: number, f: string, w: number) => s.append(e('line', { x1: x0, y1: y0 + dy, x2: x0 + L, y2: y0 + dy, stroke: f, 'stroke-width': w }));
  const bogen = (r: number, f: string, w: number) => {
    const p: P[] = []; for (let i = 0; i <= 40; i++) { const phi = ((i / 40) * L) / R; p.push([x0 + r * Math.sin(phi), y0 + R - r * Math.cos(phi)]); }
    s.append(e('polyline', { points: pkt(p), fill: 'none', stroke: f, 'stroke-width': w }));
  };
  if (o.zeige !== 'warm') {
    const dim = o.zeige === 'beide' ? 0.35 : 1;
    s.append(e('g', { opacity: dim }, ...[e('line', { x1: x0, y1: y0 - 7, x2: x0 + L, y2: y0 - 7, stroke: '#d9b560', 'stroke-width': 14 }), e('line', { x1: x0, y1: y0 + 7, x2: x0 + L, y2: y0 + 7, stroke: '#8a9099', 'stroke-width': 14 })]));
    if (o.zeige === 'kalt') { kalt(0, '#1a1c20', 1); }
  }
  if (o.zeige !== 'kalt') {
    bogen(R + 7, '#d9b560', 14); bogen(R - 7, '#8a9099', 14); bogen(R, '#1a1c20', 1);
    titel(s, 300, 290, 'warm', { 'font-size': 19, fill: BP.STRAHL_ROT });
  }
  titel(s, 140, y0 - 24, o.oben, { 'font-size': 19, 'text-anchor': 'start', roh: 1 });
  titel(s, 140, y0 + 42, o.unten, { 'font-size': 19, 'text-anchor': 'start', roh: 1 });
  if (o.l) { hilfslinie(s, x0 + L, y0 - 20, x0 + L, y0 - 60); mass(s, x0, y0 - 52, x0 + L, y0 - 52, undefined, { farbe: BP.L }); titel(s, 330, y0 - 62, o.l, { 'font-size': 19, fill: BP.L, roh: 1, 'font-style': 'italic' }); }
  if (o.dt) titel(s, 600, 320, o.dt, { 'font-size': 19, roh: 1, 'text-anchor': 'end', fill: BP.V });
  return s;
}

/** Kennlinie eines Thermoelements: Thermospannung U über dem Temperaturunterschied Δt (linear vereinfacht). */
export function kennlinie(o: { k: number; U?: number; zeige?: boolean }): S {
  const s = bild('Kennlinie Thermoelement', 380), x0 = 96, y0 = 320, sx = 500 / 800, sy = 250 / 40;
  for (let t = 100; t <= 800; t += 100) line(s, x0 + t * sx, y0, x0 + t * sx, y0 - 250, { stroke: '#d3d9e0' });
  for (let u = 5; u <= 40; u += 5) line(s, x0, y0 - u * sy, x0 + 500, y0 - u * sy, { stroke: '#d3d9e0' });
  line(s, x0, y0, x0 + 520, y0, { 'stroke-width': 2, 'marker-end': ref(s, 'D') }); line(s, x0, y0, x0, y0 - 272, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  for (let t = 0; t <= 800; t += 200) mitte(s, x0 + t * sx, y0 + 26, String(t));
  for (let u = 0; u <= 40; u += 10) text(s, x0 - 10, y0 - u * sy + 7, String(u), { 'text-anchor': 'end' });
  text(s, x0 + 10, 40, 'U in mV', FETT); text(s, x0 + 520, y0 + 54, 'Δt in K', { 'text-anchor': 'end', ...FETT });
  const tm = 40 / o.k;
  s.append(el('line', { x1: x0, y1: y0, x2: x0 + Math.min(tm, 800) * sx, y2: y0 - Math.min(40, 800 * o.k) * sy, stroke: TEMP, 'stroke-width': 4 }));
  if (o.U !== undefined) {
    const y = y0 - o.U * sy, x = x0 + (o.U / o.k) * sx;
    line(s, x0, y, x, y, { stroke: C.V, 'stroke-width': 2.5, 'stroke-dasharray': '8 5' });
    kr(s, x0, y, 5, C.V, 1);
    if (o.zeige) { line(s, x, y, x, y0, { stroke: C.V, 'stroke-width': 2.5, 'stroke-dasharray': '8 5' }); kr(s, x, y0, 5, C.V, 1); }
  }
  return s;
}

/** Flüssigkeitsthermometer: Kugel mit Volumen V, Kapillare mit Durchmesser d, Anstieg Δh. */
export function thermometer(o: { V: string; d: string; dh?: string }): S {
  const s = bild('Flüssigkeitsthermometer', 380), xa = 304, xb = 324, yk = 306, ys = 210, yn = 150;
  s.append(el('rect', { x: xa - 8, y: 56, width: xb - xa + 16, height: yk - 60, rx: 14, fill: '#eef4fa', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('circle', { cx: (xa + xb) / 2, cy: yk + 10, r: 36, fill: '#eef4fa', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('circle', { cx: (xa + xb) / 2, cy: yk + 10, r: 28, fill: '#d9534f' }));
  s.append(el('rect', { x: xa + 6, y: ys, width: xb - xa - 12, height: yk - ys, fill: '#d9534f' }));
  if (o.dh) s.append(el('rect', { x: xa + 6, y: yn, width: xb - xa - 12, height: ys - yn, fill: '#f0b3b0' }));
  for (let i = 0; i < 11; i++) line(s, xb + 10, 70 + i * 20, xb + (i % 5 ? 20 : 30), 70 + i * 20, { 'stroke-width': 1.6 });
  text(s, (xa + xb) / 2 - 50, yk + 18, o.V, { fill: C.L, 'text-anchor': 'end', ...FETT });
  mH(s, xa + 6, xb - 6, 44, '', 60);
  mitte(s, (xa + xb) / 2, 28, o.d, { fill: C.L, ...FETT });
  if (o.dh) { mV(s, yn, ys, 250, '', xa + 6); text(s, 240, (yn + ys) / 2 + 7, o.dh, { fill: C.L, 'text-anchor': 'end', ...FETT }); }
  return s;
}
