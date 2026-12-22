// Bilder zur Karte «Fehler antippen: Darstellung». Eigene Motive, keine Buchbilder.
// Jede Funktion zeichnet das Teil richtig. Steht eine Fehler-id in `f`, wird genau diese Stelle falsch gezeichnet.
// Regeln: NA S. 40/41 (Linien), S. 45 (Projektionsmethode 1), S. 50–53 (Schnitte, Schraffur), S. 82/83 (Gewinde),
// TB S. 68 (Linien), S. 71 (Sinnbild), S. 74/75 (Schnittdarstellung, Umlaufkanten, nicht geschnittene Teile), S. 124 (Wälzlager).
import { C, blatt, el, line, strichpunkt, txt } from '../../../core/draw/svg';
import { kennPfeil } from '../ansichten/bilder-schnitt';
import { sinnbild } from '../ansichten/bilder';

type S = SVGSVGElement;
type P = [number, number];
export type Fehler = ReadonlySet<string>;

const B = 2.4, N = 1;

/** Zeichenstift mit Linienarten. spiegel: Bild links/rechts vertauscht (x → 640 − x). */
class Stift {
  readonly s: S;
  private hats = new Map<string, string>();
  constructor(h: number, titel: string, readonly spiegel = false) { this.s = blatt(h, titel); }
  X(x: number) { return this.spiegel ? 640 - x : x; }
  private l(x1: number, y1: number, x2: number, y2: number, w: number, dash?: string) {
    line(this.s, this.X(x1), y1, this.X(x2), y2, { 'stroke-width': w, 'stroke-linecap': dash ? 'butt' : 'square', ...(dash ? { 'stroke-dasharray': dash } : {}) });
  }
  breit(x1: number, y1: number, x2: number, y2: number) { this.l(x1, y1, x2, y2, B); }
  schmal(x1: number, y1: number, x2: number, y2: number) { this.l(x1, y1, x2, y2, N); }
  /** Verdeckte Kante: Strichlinie schmal, Strich 12 d, Lücke 3 d (TB S. 68) */
  strich(x1: number, y1: number, x2: number, y2: number) { this.l(x1, y1, x2, y2, N * 1.1, '12 4'); }
  achse(x1: number, y1: number, x2: number, y2: number) { this.l(x1, y1, x2, y2, N, strichpunkt(Math.hypot(x2 - x1, y2 - y1))); }
  /** Ende der Schnittlinie: Strichpunktlinie breit, 35 lang (NA S. 50) */
  schnittlinie(x1: number, y1: number, x2: number, y2: number) { this.l(x1, y1, x2, y2, B, '12 4 3 4'); }
  zug(...p: P[]) { p.slice(1).forEach((q, i) => this.breit(...p[i], ...q)); }
  /** Schraffur als schmale Volllinien */
  hat(winkel: number, abstand = 11) {
    const k = `${winkel}_${abstand}`.replace('-', 'm');
    if (!this.hats.has(k)) {
      const id = `${this.s.getAttribute('data-mid')}fd${k}`;
      this.s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: abstand, height: abstand, patternTransform: `rotate(${winkel})` },
        el('rect', { width: abstand, height: abstand, fill: '#fff' }), el('line', { x1: abstand / 2, y1: 0, x2: abstand / 2, y2: abstand, stroke: C.INK, 'stroke-width': 0.9 })));
      this.hats.set(k, `url(#${id})`);
    }
    return this.hats.get(k)!;
  }
  /** Fläche ohne Rand */
  fl(fill: string, ...p: P[]) { this.s.append(el('path', { d: 'M' + p.map(([x, y]) => `${this.X(x)},${y}`).join('L') + 'Z', fill, stroke: 'none' })); }
  recht(fill: string, x1: number, y1: number, x2: number, y2: number) { this.fl(fill, [x1, y1], [x2, y1], [x2, y2], [x1, y2]); }
  kreis(x: number, y: number, r: number, w = B, fill = 'none') { this.s.append(el('circle', { cx: this.X(x), cy: y, r, fill, stroke: C.INK, 'stroke-width': w })); }
  /** ¾-Kreis, offen oben rechts (NA S. 82) */
  dreiviertel(x: number, y: number, r: number, w = N) {
    const a = 0.12, c = r * Math.cos(a), d = r * Math.sin(a);
    this.s.append(el('path', { d: `M${x + c},${y + d}A${r},${r} 0 1 1 ${x - d},${y - c}`, fill: 'none', stroke: C.INK, 'stroke-width': w }));
  }
  kreuz(x: number, y: number, r: number) { this.achse(x - r, y, x + r, y); this.achse(x, y - r, x, y + r); }
  text(x: number, y: number, t: string) { txt(this.s, this.X(x), y, t, { 'font-size': 22, 'font-weight': 600, 'text-anchor': 'middle' }); }
  /** Bezugspfeil: Spitze (x2, y2) an der Schnittlinie */
  pfeil(x1: number, y1: number, x2: number, y2: number) { kennPfeil(this.s, this.X(x1), y1, this.X(x2), y2, 15); }
}

/** Bundbuchse mit abgesetzter Bohrung im Vollschnitt. Achse y = 160. Referenz: K0470 (Darstellung), TB S. 74/75. */
export function buchse(f: Fehler, spiegel = false): S {
  const z = new Stift(320, 'Buchse im Vollschnitt', spiegel), y = 160, h = z.hat(45);
  z.fl(h, [130, y - 100], [190, y - 100], [190, y - 72], [450, y - 72], [450, y - 48], [330, y - 48], [330, y - 26], [130, y - 26]);
  z.fl(f.has('winkel') ? z.hat(90) : h, [130, y + 100], [190, y + 100], [190, y + 72], [450, y + 72], [450, y + 48], [330, y + 48], [330, y + 26], [130, y + 26]);
  if (f.has('hohl')) z.recht(h, 330, y - 48, 450, y + 48);
  for (const v of [-1, 1]) {
    z.zug([130, y + v * 26], [130, y + v * 100], [190, y + v * 100], [190, y + v * 72], [450, y + v * 72], [450, y + v * 48], [330, y + v * 48], [330, y + v * 26], [130, y + v * 26]);
  }
  z.breit(130, y - 26, 130, y + 26);
  if (!f.has('stufe')) z.breit(330, y - 26, 330, y + 26);
  if (!f.has('stirn')) z.breit(450, y - 48, 450, y + 48);
  if (f.has('bund')) z.breit(190, y - 72, 190, y - 26);
  if (!f.has('achse')) z.achse(108, y, 472, y);
  return z.s;
}

/** Hülse mit Bund im Halbschnitt: oben Ansicht, unten Schnitt (TB S. 74/75). Achse y = 170. Referenz: K0354, K0072. */
export function huelse(f: Fehler, spiegel = false): S {
  const z = new Stift(340, 'Hülse im Halbschnitt', spiegel), y = 170, h = z.hat(45);
  if (f.has('ansicht')) z.recht(h, 130, y - 116, 200, y);
  z.fl(h, [130, y + 116], [200, y + 116], [200, y + 84], [430, y + 84], [430, y + 60], [320, y + 60], [320, y + 38], [130, y + 38]);
  if (f.has('leer')) z.recht(C.BLATT, 130, y + 38, 200, y + 116);
  z.zug([130, y], [130, y - 116], [200, y - 116], [200, y - 84], [430, y - 84], [430, y]);
  z.zug([130, y], [130, y + 116], [200, y + 116], [200, y + 84], [430, y + 84], [430, y]);
  z.breit(130, y + 38, 320, y + 38); z.breit(320, y + 38, 320, y + 60); z.breit(320, y + 60, 430, y + 60);
  if (!f.has('absatz')) z.breit(200, y - 84, 200, y);
  if (!f.has('stufe')) z.breit(320, y, 320, y + 38);
  if (f.has('verdeckt')) { z.strich(130, y - 38, 320, y - 38); z.strich(320, y - 60, 320, y); z.strich(320, y - 60, 430, y - 60); }
  if (f.has('trenn')) { z.breit(130, y, 430, y); z.achse(108, y, 130, y); z.achse(430, y, 452, y); } else z.achse(108, y, 452, y);
  return z.s;
}

/** Deckel mit Zylinderschraube auf Grundplatte mit Grundgewinde. Achse x = 300. Referenz: K0136, NA Fig. 83/1, TB S. 75. */
export function schraube(f: Fehler): S {
  const z = new Stift(410, 'Schraubenverbindung im Schnitt'), x = 300, ra = 27, rk = 22, rd = 35;
  const grund = z.hat(45, 12), deckel = f.has('gleich') ? grund : z.hat(-45, 12), re = f.has('spiel') ? ra : rd;
  z.recht(deckel, 150, 110, x - rd, 200); z.recht(deckel, x + re, 110, 450, 200);
  z.recht(grund, 125, 200, 475, 380);
  z.fl('#fff', [x - rk, 200], [x + rk, 200], [x + rk, 340], [x, 353], [x - rk, 340]);
  // Deckel und Platte. Die Trennfuge läuft bis zur Schraube (im Spalt sieht man die Oberfläche der Platte).
  z.zug([x - rd, 110], [150, 110], [150, 200]); z.zug([x + re, 110], [450, 110], [450, 200]);
  z.breit(x - rd, 110, x - rd, 200); z.breit(x + re, 110, x + re, 200);
  z.zug([125, 200], [475, 200], [475, 380], [125, 380], [125, 200]);
  // Freies Innengewinde unter der Schraube
  for (const v of [-1, 1]) { z.breit(x + v * rk, 300, x + v * rk, 340); z.schmal(x + v * ra, 296, x + v * ra, 324); }
  z.breit(x - ra, 324, x + ra, 324); z.breit(x - rk, 340, x + rk, 340); z.zug([x - rk, 340], [x, 353], [x + rk, 340]);
  // Schraube: nicht geschnitten, verdeckt das Innengewinde
  const w = f.has('voll') ? z.hat(45, 7) : '#fff';
  z.recht(w, x - 41, 56, x + 41, 110); z.fl(w, [x - ra, 110], [x + ra, 110], [x + ra, 297], [x + rk, 302], [x - rk, 302], [x - ra, 297]);
  z.zug([x - 41, 110], [x - 41, 61], [x - 36, 56], [x + 36, 56], [x + 41, 61], [x + 41, 110], [x - 41, 110]);
  z.zug([x - ra, 110], [x - ra, 297], [x - rk, 302], [x + rk, 302], [x + ra, 297], [x + ra, 110]);
  z.breit(x - ra, 297, x + ra, 297);
  if (!f.has('ende')) z.breit(x - ra, 150, x + ra, 150);
  z.schmal(x - rk, 150, x - rk, 302);
  if (f.has('kern')) z.breit(x + rk, 150, x + rk, 302); else z.schmal(x + rk, 150, x + rk, 302);
  if (f.has('fuge')) z.breit(x - ra, 200, x + ra, 200);
  z.achse(x, 20, x, 370);
  return z.s;
}

/** Grundgewinde: links Schnitt A–A, rechts Ansicht. Anordnung wie NA Fig. 82/3 (Pfeile nach links, Schnitt links). */
export function innengewinde(f: Fehler): S {
  const z = new Stift(342, 'Block mit Grundgewinde: Schnitt A–A und Ansicht'), y = 170, ra = 48, rk = 38, h = z.hat(45), xm = 475;
  const ru = f.has('schraffur') ? ra : rk;
  z.fl(h, [130, 70], [330, 70], [330, 270], [130, 270], [130, y + ru], [235, y + ru], [235, y + rk], [270, y + rk], [292, y], [270, y - rk], [130, y - rk]);
  z.zug([130, 70], [330, 70], [330, 270], [130, 270], [130, 70]);
  z.breit(235, y - rk, 270, y - rk); z.breit(130, y + rk, 270, y + rk);
  z.zug([270, y - rk], [292, y], [270, y + rk]);
  if (f.has('linien')) { z.schmal(130, y - rk, 235, y - rk); z.breit(130, y - ra, 235, y - ra); } else { z.breit(130, y - rk, 235, y - rk); z.schmal(130, y - ra, 235, y - ra); }
  z.schmal(130, y + ra, 235, y + ra);
  if (!f.has('ende')) z.breit(235, y - ra, 235, y + ra);
  if (!f.has('kegel')) z.breit(270, y - rk, 270, y + rk);
  z.achse(110, y, 350, y);
  z.text(230, 48, 'A–A');
  // Ansicht
  z.zug([xm - 95, 70], [xm + 95, 70], [xm + 95, 270], [xm - 95, 270], [xm - 95, 70]);
  if (f.has('tausch')) { z.kreis(xm, y, rk, N); z.dreiviertel(xm, y, ra, B); }
  else { z.kreis(xm, y, rk); if (f.has('kreis')) z.kreis(xm, y, ra, N); else z.dreiviertel(xm, y, ra); }
  z.kreuz(xm, y, ra + 14);
  z.schnittlinie(xm, 40, xm, 75); z.schnittlinie(xm, 300, xm, 265);
  z.pfeil(xm + 34, 50, xm, 50);
  if (f.has('pfeil')) z.pfeil(xm - 34, 290, xm, 290); else z.pfeil(xm + 34, 290, xm, 290);
  z.text(xm, 30, 'A'); z.text(xm, 326, 'A');
  return z.s;
}

/** Winkelblock 160 × 100 × 110 mit Absatz (Höhe 50) und Durchgangsbohrung ⌀36 in drei Ansichten nach Methode 1 (NA S. 45, TB S. 71). */
export function dreiAnsichten(f: Fehler): S {
  const k = 1.3, z = new Stift(430, 'Winkelblock in drei Ansichten'), oben = f.has('lage');
  const xv = 110, dz = 110 * k, dt = 100 * k, yv = oben ? 40 + dt + 55 + dz : 40 + dz, yd = oben ? 40 : yv + 55, xs = xv + 160 * k + 55;
  const X = (x: number) => xv + x * k, Z = (q: number) => yv - q * k, Y = (t: number) => yd + dt - t * k, T = (t: number) => xs + dt - t * k;
  // Vorderansicht
  z.zug([X(0), Z(0)], [X(160), Z(0)], [X(160), Z(50)], [X(90), Z(50)], [X(90), Z(110)], [X(0), Z(110)], [X(0), Z(0)]);
  for (const x of [107, 143]) if (f.has('bohrung')) z.breit(X(x), Z(0), X(x), Z(50)); else z.strich(X(x), Z(50), X(x), Z(0));
  z.achse(X(125), Z(58), X(125), Z(-8));
  // Seitenansicht von links: die hohe Stufe steht vorne, der Absatz dahinter ist verdeckt
  z.zug([xs, Z(0)], [xs + dt, Z(0)], [xs + dt, Z(110)], [xs, Z(110)], [xs, Z(0)]);
  if (f.has('absatz')) z.breit(xs, Z(50), xs + dt, Z(50)); else z.strich(xs, Z(50), xs + dt, Z(50));
  for (const t of [32, 68]) z.strich(T(t), Z(50), T(t), Z(0));
  z.achse(T(50), Z(58), T(50), Z(-8));
  // Draufsicht
  z.zug([X(0), Y(0)], [X(160), Y(0)], [X(160), Y(100)], [X(0), Y(100)], [X(0), Y(0)]);
  if (!f.has('stufe')) z.breit(X(90), Y(0), X(90), Y(100));
  z.kreis(X(125), Y(50), 18 * k);
  if (!f.has('mitte')) z.kreuz(X(125), Y(50), 26 * k);
  sinnbild(z.s, f.has('sinn') ? 3 : 1, 418, oben ? 105 : 325, 18);
  return z.s;
}

/** Raumbild zum Winkelblock (Kabinettprojektion). */
export function winkelblockRaum(): S {
  const z = new Stift(270, 'Raumbild des Winkelblocks'), k = 1.2;
  const p = (x: number, t: number, q: number): P => [190 + (x + t * 0.42) * k, 235 - (q + t * 0.42) * k];
  z.fl('#e9eef4', p(0, 0, 0), p(160, 0, 0), p(160, 0, 50), p(90, 0, 50), p(90, 0, 110), p(0, 0, 110));
  z.fl('#f6f8fb', p(90, 0, 50), p(160, 0, 50), p(160, 100, 50), p(90, 100, 50));
  z.fl('#f6f8fb', p(0, 0, 110), p(90, 0, 110), p(90, 100, 110), p(0, 100, 110));
  z.fl('#cfd8e3', p(160, 0, 0), p(160, 100, 0), p(160, 100, 50), p(160, 0, 50));
  z.fl('#cfd8e3', p(90, 0, 50), p(90, 100, 50), p(90, 100, 110), p(90, 0, 110));
  z.zug(p(0, 0, 0), p(160, 0, 0), p(160, 0, 50), p(90, 0, 50), p(90, 0, 110), p(0, 0, 110), p(0, 0, 0));
  z.zug(p(0, 0, 110), p(0, 100, 110), p(90, 100, 110), p(90, 0, 110)); z.zug(p(90, 100, 110), p(90, 100, 50), p(90, 0, 50));
  z.zug(p(90, 100, 50), p(160, 100, 50), p(160, 0, 50)); z.zug(p(160, 100, 50), p(160, 100, 0), p(160, 0, 0));
  const kreis = Array.from({ length: 40 }, (_, i) => p(125 + 18 * Math.cos((i * Math.PI) / 20), 50 + 18 * Math.sin((i * Math.PI) / 20), 50));
  z.s.append(el('path', { d: 'M' + kreis.map((q) => q.join(',')).join('L') + 'Z', fill: '#7d8896', stroke: C.INK, 'stroke-width': B }));
  z.pfeil(135, 262, 178, 228); txt(z.s, 62, 262, 'vorne', { 'font-size': 20 });
  return z.s;
}

/** Konsole: Wand mit Querbohrung, Grundplatte und Rippe. Oben Schnitt A–A, unten Draufsicht. Darstellung der Rippe wie TB S. 75. Referenz: K0231, K0241. */
export function konsole(f: Fehler): S {
  const z = new Stift(520, 'Konsole mit Rippe: Schnitt A–A und Draufsicht'), h = z.hat(45), yb = 122, cy = 410;
  z.fl(h, [150, 70], [200, 70], [200, 240], [450, 240], [450, 280], [150, 280]);
  z.recht('#fff', 150, yb - 22, 200, yb + 22);
  if (!f.has('loch')) z.recht('#fff', 401, 240, 429, 280);
  if (f.has('rippe')) z.fl(h, [200, 155], [370, 240], [200, 240]);
  z.zug([150, yb - 22], [150, 70], [200, 70], [200, 240], [450, 240], [450, 280], [150, 280], [150, yb + 22]);
  if (!f.has('stirn')) z.breit(150, yb - 22, 150, yb + 22);
  for (const v of [-22, 22]) z.breit(150, yb + v, 200, yb + v);
  for (const x of [401, 429]) z.breit(x, 240, x, 280);
  z.breit(200, 155, 370, 240);
  if (f.has('fuge')) z.breit(200, 240, 200, 280);
  z.achse(132, yb, 218, yb); z.achse(415, 226, 415, 294);
  z.text(300, 44, 'A–A');
  // Draufsicht
  z.zug([150, cy - 65], [450, cy - 65], [450, cy + 65], [150, cy + 65], [150, cy - 65]);
  z.breit(200, cy - 65, 200, cy + 65);
  z.zug([200, cy - 15], [370, cy - 15], [370, cy + 15], [200, cy + 15]);
  for (const v of [-22, 22]) if (f.has('quer')) z.breit(150, cy + v, 200, cy + v); else z.strich(150, cy + v, 200, cy + v);
  z.kreis(415, cy, 14);
  if (!f.has('mitte')) z.kreuz(415, cy, 26);
  z.schnittlinie(113, cy, 148, cy); z.schnittlinie(487, cy, 452, cy);
  z.achse(152, cy, 212, cy);
  z.pfeil(123, cy + 36, 123, cy); z.pfeil(477, cy + 36, 477, cy);
  z.text(98, cy + 8, 'A'); z.text(502, cy + 8, 'A');
  return z.s;
}

/** Platte mit Senkung und Bohrung, Schnitt durch zwei parallele Ebenen (Regeln NA S. 50 mit Fig. 50/1, TB S. 74). Schnitt unter der Ansicht = Blick von oben (Methode 1). */
export function schnittverlauf(f: Fehler): S {
  const z = new Stift(420, 'Platte mit Schnittverlauf A–A'), h = z.hat(45), y1 = 115, y2 = 190;
  z.zug([170, 60], [470, 60], [470, 240], [170, 240], [170, 60]);
  z.kreis(235, y1, 34); z.kreis(235, y1, 20); z.kreuz(235, y1, 44);
  z.kreis(400, y2, 22); z.kreuz(400, y2, 32);
  z.schnittlinie(135, y1, 170, y1); z.schnittlinie(505, y2, 470, y2);
  if (!f.has('knick')) { z.zug([302, y1], [320, y1], [320, y1 + 18]); z.zug([320, y2 - 18], [320, y2], [338, y2]); }
  z.pfeil(145, y1 - 36, 145, y1);
  if (f.has('pfeil')) z.pfeil(495, y2 + 36, 495, y2); else z.pfeil(495, y2 - 36, 495, y2);
  z.text(120, y1 + 8, 'A'); z.text(521, y2 + 8, 'A');
  // Schnitt: Senkung auf der Vorderseite, darum unten
  const o = 330, u = 390, s = 366;
  z.fl(h, [170, o], [215, o], [215, s], [201, s], [201, u], [170, u]);
  z.fl(h, [255, o], [378, o], [378, u], [269, u], [269, s], [255, s]);
  z.recht(f.has('schraffur') ? z.hat(-45) : h, 422, o, 470, u);
  z.zug([170, o], [470, o], [470, u], [170, u], [170, o]);
  for (const x of [215, 255]) z.breit(x, o, x, s);
  for (const x of [201, 269]) z.breit(x, s, x, u);
  z.breit(201, s, 215, s); z.breit(255, s, 269, s);
  if (!f.has('senkung')) z.breit(215, s, 255, s);
  for (const x of [378, 422]) z.breit(x, o, x, u);
  if (f.has('ebene')) z.breit(320, o, 320, u);
  z.achse(235, o - 12, 235, u + 12); z.achse(400, o - 12, 400, u + 12);
  z.text(320, 310, f.has('name') ? 'A–B' : 'A–A');
  return z.s;
}

/** Rillenkugellager auf abgesetzter Welle im Gehäuse. Achse y = 190. Referenz: K0062, K0260, TB S. 124 (bildliche Darstellung, beide Ringe gleich schraffiert). */
export function lagerung(f: Fehler, spiegel = false): S {
  const z = new Stift(380, 'Kugellager auf einer Welle im Gehäuse', spiegel), y = 190, ring = z.hat(45, 8), geh = f.has('gleich') ? ring : z.hat(-45, 12);
  for (const v of [-1, 1]) {
    // Gehäuse
    z.fl(geh, [180, y + v * 145], [300, y + v * 145], [300, y + v * 100], [205, y + v * 100], [205, y + v * 86], [180, y + v * 86]);
    z.zug([180, y + v * 59], [180, y + v * 145], [300, y + v * 145], [300, y + v * 100], [205, y + v * 100], [205, y + v * 86], [180, y + v * 86]);
    if (v > 0 || !f.has('rand')) z.breit(300, y + v * 100, 300, y + v * 38);
    // Lager: Ringe geschnitten, Kugel nicht
    z.recht('#fff', 205, y + v * 50, 250, y + v * 100);
    z.recht(ring, 205, y + v * 84, 250, y + v * 100); z.recht(ring, 205, y + v * 50, 250, y + v * 66);
    z.zug([205, y + v * 50], [205, y + v * 100], [250, y + v * 100], [250, y + v * 50]);
    z.breit(205, y + v * 84, 250, y + v * 84); z.breit(205, y + v * 66, 250, y + v * 66);
    z.kreis(227.5, y + v * 75, 15.5, B, v < 0 && f.has('kugel') ? z.hat(-45, 6) : '#fff');
    z.achse(214, y + v * 75, 241, y + v * 75); z.achse(227.5, y + v * 61, 227.5, y + v * 89);
  }
  // Welle: nicht geschnitten
  const w: P[] = [[130, y - 59], [205, y - 59], [205, y - 50], [290, y - 50], [290, y - 38], [464, y - 38], [470, y - 32], [470, y + 32], [464, y + 38], [290, y + 38], [290, y + 50], [205, y + 50], [205, y + 59], [130, y + 59]];
  z.fl(f.has('welle') ? z.hat(45, 14) : '#fff', ...w);
  z.zug(...w);
  z.s.append(el('path', { d: `M${z.X(130)},${y - 59}C${z.X(120)},${y - 38} ${z.X(120)},${y - 18} ${z.X(130)},${y}C${z.X(140)},${y + 18} ${z.X(140)},${y + 38} ${z.X(130)},${y + 59}`, fill: 'none', stroke: C.INK, 'stroke-width': N }));
  z.breit(205, y - 50, 205, y + 50); z.breit(464, y - 38, 464, y + 38);
  if (!f.has('absatz')) z.breit(290, y - 38, 290, y + 38);
  if (f.has('durch')) z.breit(250, y - 50, 250, y + 50);
  // Passfedernut von vorne gesehen
  const x1 = 340, x2 = 440, r = 12;
  const [a, b] = [Math.min(z.X(x1), z.X(x2)), Math.max(z.X(x1), z.X(x2))];
  z.s.append(el('rect', { x: a, y: y - r, width: b - a, height: 2 * r, rx: r, fill: '#fff', stroke: C.INK, 'stroke-width': f.has('nut') ? 1.1 : B, ...(f.has('nut') ? { 'stroke-dasharray': '12 4' } : {}) }));
  z.achse(108, y, 492, y);
  return z.s;
}
