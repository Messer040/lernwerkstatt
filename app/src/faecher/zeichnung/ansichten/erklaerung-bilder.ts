// Bausteine für die Bild-Erklärungen Ansichten und Schnitte: Blickrichtung, Klappen, Fluchtlinien, Halb- und Vollschnitt gross.
// Alle Ansichten kommen aus denselben Körpern wie die Aufgaben (koerper.ts, drehteil.ts). Gelb = davon spricht der Satz.
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import { bild, feld, ring, wort, zahl, type S } from '../bemassung/erklaerung-bilder';
import { linienTafel } from '../grundlagen/bilder';
import type { LinieId } from '../grundlagen/daten';
import { anordnung, buchstabe, sinnbild } from './bilder';
import { LAGE, type AnsichtId } from './daten';
import { dMax, drehteil, laenge, type DArt, type DFehler, type Drehteil } from './drehteil';
import { aussenmasse, ansicht, iso, isoRahmen, isometrie, kennung, zeichne, type Koerper } from './koerper';

export type Drei = 'V' | 'D' | 'SL';
export const ROT = '#d32f2f', GRAU = { stroke: C.GRAU, 'stroke-dasharray': '4 4', 'stroke-width': 1.3 }, BLAU = { stroke: C.L, 'stroke-width': 1.6 };
const GELB = { stroke: '#e0b400', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0.75, fill: 'none' };

/** Was man in der Ansicht sieht. Zum Vergleichen Kante für Kante. */
export const SEH: Record<string, Record<Drei, string>> = {
  winkel: {
    V: 'Von vorn siehst du ein L: links die hohe Wand, unten die Platte. Die Bohrung steckt in der Platte. Darum zwei Strichlinien.',
    D: 'Von oben siehst du ein Rechteck. Die Wand gibt links einen Streifen. Daneben ist die Bohrung ein Kreis.',
    SL: 'Von links steht die Wand vor dir, ein volles Rechteck. Platte und Bohrung liegen dahinter. Darum nur Strichlinien.',
  },
  stufe: {
    V: 'Von vorn siehst du eine Treppe: links hoch, rechts niedrig.',
    D: 'Von oben siehst du ein Rechteck. Die Kante der Stufe teilt es senkrecht in zwei Felder.',
    SL: 'Von links steht die hohe Seite vor dir, ein volles Rechteck. Die niedrige Stufe liegt dahinter: eine waagrechte Strichlinie.',
  },
  nut: {
    V: 'Von vorn schaust du in die Nut hinein. Du siehst ein U, oben offen.',
    D: 'Von oben siehst du ein Rechteck. Die zwei Ränder der Nut sind zwei senkrechte Linien.',
    SL: 'Von links steht die Seitenwand vor dir, ein volles Rechteck. Der Nutgrund liegt dahinter: eine waagrechte Strichlinie.',
  },
  absatz: {
    V: 'Von vorn siehst du unten die niedrige Stufe, oben die Wand dahinter. Dazwischen liegt eine waagrechte Kante. Die Bohrung steckt in der Stufe: zwei Strichlinien.',
    D: 'Von oben teilt eine waagrechte Kante das Rechteck. Unten liegt die Stufe, denn unten ist vorn. Dort ist die Bohrung ein Kreis.',
    SL: 'Von links siehst du die Stufe von der Seite: links hoch, rechts niedrig, denn vorn ist rechts. Die Bohrung ist verdeckt.',
  },
  lagerbock: {
    V: 'Von vorn siehst du ein umgekehrtes T: unten die Platte, in der Mitte der Steg. Die Bohrung geht nach hinten, also ein Kreis.',
    D: 'Von oben siehst du ein Rechteck. Der Steg gibt zwei senkrechte Kanten. Die Bohrung liegt darin verdeckt: zwei Strichlinien.',
    SL: 'Von links siehst du unten die Platte, darüber den Steg. Dazwischen liegt eine Kante. Die Bohrung läuft quer: zwei waagrechte Strichlinien.',
  },
  gabel: {
    V: 'Von vorn siehst du ein Rechteck. Der Schlitz hat zwei senkrechte Ränder. Dazwischen siehst du weiter hinten den Grund.',
    D: 'Von oben siehst du ein U. Es ist unten offen, denn der Schlitz beginnt vorn.',
    SL: 'Von links siehst du ein volles Rechteck. Der Schlitz ist verdeckt. Sein Grund gibt eine senkrechte Strichlinie.',
  },
  ecke: {
    V: 'Von vorn siehst du ein Rechteck. Oben rechts gibt die Ausklinkung ein kleines Feld.',
    D: 'Von oben siehst du ein Rechteck. Das kleine Feld liegt unten rechts, denn die Ausklinkung ist vorn rechts.',
    SL: 'Von links siehst du ein volles Rechteck. Die Ausklinkung liegt rechts dahinter. Darum zwei Strichlinien, oben rechts im Bild.',
  },
  platte: {
    V: 'Von vorn siehst du unten die Platte und rechts darauf den Zapfen. Links steckt die Bohrung: zwei Strichlinien.',
    D: 'Von oben siehst du ein Rechteck. Rechts ist der Zapfen ein Quadrat, links die Bohrung ein Kreis.',
    SL: 'Von links siehst du unten die Platte, darüber in der Mitte den Zapfen. Die Bohrung in der Platte ist verdeckt.',
  },
};

// ================================================================= Marken
// letzter Treffer: «D» kann auch der Name der Draufsicht sein, die Antworten stehen darunter
const blauText = (s: S, t: string) => {
  const e = Array.from(s.querySelectorAll('text')).reverse().find((x) => x.textContent === t && x.getAttribute('fill') === C.L);
  if (!e) throw new Error(`marke: Buchstabe ${t} fehlt im Bild`);
  return { x: Number(e.getAttribute('x')), y: Number(e.getAttribute('y')) };
};
/** Grüner Haken oder rotes Kreuz neben dem blauen Buchstaben A–D. */
export const marke = (b: Bild, t: string, gut: boolean, dx = 28, dy = 0): Bild => dazu(b, (s) => {
  const p = blauText(s, t), x = p.x + dx, y = p.y - 7 + dy;
  s.append(el('path', {
    d: gut ? `M${x - 11},${y} L${x - 4},${y + 9} L${x + 12},${y - 10}` : `M${x - 9},${y - 9} L${x + 9},${y + 9} M${x + 9},${y - 9} L${x - 9},${y + 9}`,
    fill: 'none', stroke: gut ? C.M : ROT, 'stroke-width': 5, 'stroke-linecap': 'round',
  }));
});
/** Gewählte Linienarten untereinander, eine hervorgehoben. */
export const linien = (ids: LinieId[], hervor?: LinieId): Bild => () => {
  const s = linienTafel({ ids, hervor });
  s.querySelectorAll('text').forEach((t) => { t.setAttribute('font-size', '19'); t.textContent = t.textContent!.replace('Strich-Punkt', 'Strichpunkt'); }); // Schreibweise Normen-Auszug
  return s;
};
export const strecke = (s: S, x1: number, y1: number, x2: number, y2: number, o: Record<string, string | number> = GELB) => line(s, x1, y1, x2, y2, o);

// ================================================================= Körper im Raum
const PFEIL_RAND = 56;
/** Körper räumlich mit Blickpfeilen. masse: Richtungen Breite, Tiefe, Höhe blau dazu. */
export const raum = (k: Koerper, pfeile: Partial<Record<AnsichtId, string>>, masse: ('B' | 'T' | 'H')[] = []): Bild => () => {
  const m = 2.5, r = isoRahmen(k, m), s = blatt(r.y1 - r.y0 + 2 * PFEIL_RAND + 40, 'Körper im Raum mit Blickrichtung');
  const ox = 320 - (r.x0 + r.x1) / 2, oy = 20 + PFEIL_RAND - r.y0, [B, T, H] = aussenmasse(k);
  isometrie(s, k, ox, oy, m, { pfeile });
  const P = (x: number, y: number, z: number): [number, number] => { const [a, b] = iso(x, y, z); return [ox + a * m, oy + b * m]; };
  const w = { B: [[0, -7, 0], [B, -7, 0], 'Breite', 38, 26], T: [[-7, 0, 0], [-7, T, 0], 'Tiefe', -30, 30], H: [[B, -7, 0], [B, -7, H], 'Höhe', 32, 6] } as const;
  for (const q of masse) {
    const [a, b, t, dx, dy] = w[q], p1 = P(...(a as unknown as [number, number, number])), p2 = P(...(b as unknown as [number, number, number]));
    line(s, ...p1, ...p2, { stroke: C.L, 'stroke-width': 2, 'marker-start': ref(s, 'L'), 'marker-end': ref(s, 'L') });
    const q1 = q === 'B' ? 0.85 : q === 'T' ? (p2[1] > p1[1] ? 0.9 : 0.1) : 0.5;
    zahl(s, p1[0] + (p2[0] - p1[0]) * q1 + dx, p1[1] + (p2[1] - p1[1]) * q1 + dy, t, { 'font-size': 19 });
  }
  return s;
};
/** Links der Körper mit Blickpfeil, rechts was man von dort sieht. */
export const raumUndAnsicht = (k: Koerper, id: AnsichtId, name: string = id, o: { gelb?: boolean } = {}): Bild => () => {
  const m = 1.9, r = isoRahmen(k, m), hoch = r.y1 - r.y0 + 2 * 48 + 24, s = blatt(hoch, 'Körper und seine Ansicht');
  isometrie(s, k, 180 - (r.x0 + r.x1) / 2, 14 + 48 - r.y0, m, { pfeile: { [id]: name } });
  const a = ansicht(k, id), mv = 2.7, w = (a.box.u1 - a.box.u0) * mv, h = (a.box.v1 - a.box.v0) * mv, y = (hoch - h) / 2 + 8;
  if (o.gelb) s.append(el('rect', { x: 490 - w / 2 - 14, y: y - 14, width: w + 28, height: h + 28, rx: 8, fill: '#fff6cf', stroke: '#e0b400', 'stroke-width': 2 }));
  zeichne(s, a, 490 - w / 2, y, mv, { ds: 1.2 });
  buchstabe(s, 490, y - 22, name, 20);
  return s;
};

// ================================================================= Blick und Lage (Methode 1 und 3)
/**
 * V mit Blickpfeil. stufe 1: nur Pfeil, 2: dazu der leere Platz der Ansicht, 3: Ansicht mit Fluchtlinien.
 * Methode 1: gestrichelter Weg durch das Teil auf die Gegenseite.
 */
export const blick = (k: Koerper, meth: 1 | 3, id: Exclude<AnsichtId, 'V' | 'R'>, stufe: 1 | 2 | 3, name: string = id): Bild => () => {
  const m = 2.2, g = 88, [B, T, H] = aussenmasse(k), w = B * m, h = H * m, d = T * m, lage = LAGE[meth][id];
  const seite = LAGE[3][id]; // Seite, von der man schaut
  const platz = (l: string) => (stufe > 1 && lage === l ? d + g + 40 : seite === l ? 92 : 40);
  const oben = platz('oben'), s = blatt(oben + h + platz('unten'), `Blick auf das Teil und Lage der Ansicht nach Methode ${meth}`);
  const x = 320 - w / 2, y = oben, cx = 320, cy = y + h / 2;
  const ri: Record<string, [number, number]> = { oben: [0, -1], unten: [0, 1], links: [-1, 0], rechts: [1, 0] };
  const rand = (l: string): [number, number] => [cx + ri[l][0] * (w / 2), cy + ri[l][1] * (h / 2)];
  if (stufe > 1) {
    const quer = lage === 'oben' || lage === 'unten', a = ansicht(k, id), e = rand(lage), u = ri[lage];
    const vx = quer ? x : lage === 'links' ? x - g - d : x + w + g, vy = quer ? (lage === 'oben' ? y - g - d : y + h + g) : y, vw = quer ? w : d, vh = quer ? d : h;
    for (const t of [-1, 1]) {
      const p: [number, number] = quer ? [cx + (t * w) / 2, e[1]] : [e[0], cy + (t * h) / 2];
      line(s, p[0] + u[0] * 4, p[1] + u[1] * 4, p[0] + u[0] * (g - 4), p[1] + u[1] * (g - 4), GRAU);
    }
    s.append(el('rect', { x: vx - 8, y: vy - 8, width: vw + 16, height: vh + 16, rx: 6, fill: '#fff6cf', stroke: '#e0b400', 'stroke-width': 1.8, 'stroke-dasharray': stufe === 2 ? '6 5' : 'none' }));
    if (stufe === 3) zeichne(s, a, vx, vy, m, { ds: 1.1 });
    else buchstabe(s, vx + vw / 2, vy + vh / 2 + 10, '?', 28);
    if (stufe === 3) buchstabe(s, quer ? vx - 34 : vx + vw / 2, quer ? vy + vh / 2 + 7 : vy + vh + 32, name, 20);
    if (meth === 1) line(s, cx + u[0] * (quer ? h : w) * 0.5, cy + u[1] * (quer ? h : w) * 0.5, e[0] + u[0] * (g - 14), e[1] + u[1] * (g - 14), { stroke: C.L, 'stroke-width': 2.2, 'stroke-dasharray': '7 5', 'marker-end': ref(s, 'L') });
  }
  zeichne(s, ansicht(k, 'V'), x, y, m, { ds: 1.1 });
  buchstabe(s, x + w + (seite === 'rechts' || lage === 'rechts' ? -w - 24 : 24), y + h - 6, 'V', 20);
  // Blickpfeil
  const e = rand(seite), u = ri[seite];
  const p2 = [e[0] + u[0] * 10, e[1] + u[1] * 10], p1 = [e[0] + u[0] * 58, e[1] + u[1] * 58];
  line(s, p1[0], p1[1], p2[0], p2[1], { stroke: C.L, 'stroke-width': 4, 'marker-end': ref(s, 'L') });
  zahl(s, p1[0] - u[1] * 40 + (u[0] ? 14 * -u[0] : 0), p1[1] + (u[1] ? 6 : -14), 'Blick', { 'font-size': 19 });
  return s;
};

// ================================================================= Sinnbild
/** Sinnbild gross. stufe 1: nur der Kegelstumpf mit Blickpfeil, 2: ganzes Sinnbild mit Weg zur Ansicht. */
export const sinnWeg = (meth: 1 | 3, stufe: 1 | 2): Bild => bild(210, `Sinnbild der Projektionsmethode ${meth}`, (s) => {
  const h = 60, x = meth === 1 ? 210 : 190, cy = 115;
  sinnbild(s, meth, x, cy, h);
  const xf = meth === 1 ? x : x + 2 * h + 18, xk = meth === 1 ? x + 2 * h + 18 + h : x + h;
  if (stufe === 1) s.append(el('rect', { x: xk - h - 4, y: cy - h - 14, width: 2 * h + 14, height: 2 * h + 28, fill: '#fff' }));
  const xp = xf - 14;
  if (stufe === 1 || meth === 1) { line(s, xp - 66, cy, xp, cy, { stroke: C.L, 'stroke-width': 4, 'marker-end': ref(s, 'L') }); zahl(s, xp - 46, cy - 16, 'Blick', { 'font-size': 19 }); }
  if (stufe === 2) {
    const y = cy + h + 22;
    line(s, xf + (meth === 1 ? 10 : 40), y, xk + (meth === 1 ? 20 : 10), y, { stroke: C.L, 'stroke-width': 2.2, 'stroke-dasharray': '7 5', 'marker-end': ref(s, 'L') });
  }
});
/** Sinnbild mit Masszahlen H und d, daneben ein Schriftzeichen der Höhe h. */
export const sinnMass = (t: { h: string; H: string; d?: string }, gelb: ('h' | 'H' | 'd')[] = []): Bild => bild(230, 'Sinnbild und Schrifthöhe', (s) => {
  const h = 60, cy = 120, x = 190;
  sinnbild(s, 1, x, cy, h);
  txt(s, 74, cy + h, 'A', { 'font-size': h / 0.71, 'text-anchor': 'middle', 'font-weight': 500 });
  const mass = (y1: number, y2: number, xm: number, z: string, xa: number, an: boolean) => {
    if (an) strecke(s, xm, y1, xm, y2);
    line(s, xa, y1, xm + 6 * Math.sign(xm - xa), y1); line(s, xa, y2, xm + 6 * Math.sign(xm - xa), y2);
    line(s, xm, y1, xm, y2, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    if (z.startsWith('h')) zahl(s, xm - 6, y1 - 12, z);
    else zahl(s, xm - 8, (y1 + y2) / 2, z, { transform: `rotate(-90 ${xm - 8} ${(y1 + y2) / 2})` });
  };
  mass(cy, cy + h, 130, t.h, 96, gelb.includes('h'));
  mass(cy - h, cy + h, 496, t.H, 190 + 2 * h + 18 + 2 * h, gelb.includes('H'));
  if (t.d) { line(s, 262, 32, 250, cy - h * 0.75 - 0, { stroke: C.L, 'stroke-width': 1.5, 'marker-end': ref(s, 'L') }); zahl(s, 270, 26, t.d, { 'text-anchor': 'start' }); }
});
/** Zeichnungsblatt mit Schriftfeld unten rechts, das Sinnbild im gelben Feld. */
export const blattMitSinnbild = (meth: 1 | 3): Bild => bild(300, 'Sinnbild im Schriftfeld', (s) => {
  s.append(el('rect', { x: 100, y: 16, width: 440, height: 268, fill: '#fff', stroke: C.INK, 'stroke-width': 1.2 }), el('rect', { x: 118, y: 28, width: 410, height: 244, fill: 'none', stroke: C.INK, 'stroke-width': 2.4 }));
  s.append(el('rect', { x: 160, y: 60, width: 130, height: 70, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2 }), el('rect', { x: 330, y: 60, width: 60, height: 70, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: 268, y: 196, width: 260, height: 76, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }), el('rect', { x: 268, y: 196, width: 104, height: 76, fill: '#fff6cf', stroke: '#e0b400', 'stroke-width': 3 }));
  line(s, 372, 234, 528, 234); line(s, 450, 234, 450, 272);
  sinnbild(s, meth, 288, 234, 14);
  zahl(s, 450, 222, 'Schriftfeld', { fill: C.INK, 'font-size': 19 });
});

// ================================================================= Drei Ansichten: Fluchtlinien und 45°-Linie
export const lay3 = (k: Koerper, m: number, gap: number, dx = 0, y0 = 36) => {
  const L = anordnung(k, 1, ['V', 'D', 'SL'], m, gap), x0 = 320 - L.breite / 2 + dx;
  const P = (id: Drei) => ({ x: x0 + L.pos[id]!.x, y: y0 + L.pos[id]!.y });
  return { P, m, hoehe: L.hoehe, y0 };
};
/** Bildpunkt von (u, v) der Ansicht id im Layout von dreiAnsichten(). */
export const punktIn = (k: Koerper, id: Drei, u: number, v: number, m = 2.3, gap = 40): [number, number] => {
  const p = lay3(k, m, gap).P(id), b = ansicht(k, id).box;
  return [p.x + (u - b.u0) * m, p.y + (b.v1 - v) * m];
};
const werte = (x: number[]) => [...new Set(x.map((v) => Math.round(v * 100) / 100))];
/** V und D nach Methode 1, daneben entsteht SL. 1: Höhen aus V, 2: Tiefen aus D über die 45°-Linie, 3: SL fertig. */
export const konstruktion = (k: Koerper, stufe: 0 | 1 | 2 | 3): Bild => () => {
  const m = 2.3, L = lay3(k, m, 40), s = blatt(L.y0 + L.hoehe + 44, 'Seitenansicht von links konstruieren'), [, T, H] = aussenmasse(k);
  const V = ansicht(k, 'V'), D = ansicht(k, 'D'), pV = L.P('V'), pD = L.P('D'), pS = L.P('SL');
  const xr = pS.x + T * m, blass = { ...BLAU, 'stroke-width': 1.1, opacity: 0.75 };
  if (stufe >= 1) for (const v of werte([...V.linien.flatMap((l) => [l.v1, l.v2]), ...V.kreise.flatMap((c) => [c.v - c.r, c.v + c.r])])) {
    const y = pV.y + (V.box.v1 - v) * m; line(s, pV.x + (V.box.u1 - V.box.u0) * m + 3, y, xr + 8, y, blass);
  }
  if (stufe >= 2) {
    line(s, pS.x - 12, pD.y - 12, pS.x + T * m + 14, pD.y + T * m + 14, { stroke: C.GRAU, 'stroke-width': 1.8 });
    wort(s, pS.x + T * m + 18, pD.y + T * m + 6, '45°');
    for (const v of werte([...D.linien.flatMap((l) => [l.v1, l.v2]), ...D.kreise.flatMap((c) => [c.v - c.r, c.v + c.r])])) {
      const t = (D.box.v1 - v) * m;
      line(s, pD.x + (D.box.u1 - D.box.u0) * m + 3, pD.y + t, pS.x + t, pD.y + t, blass); line(s, pS.x + t, pD.y + t, pS.x + t, pS.y - 6, blass);
    }
  }
  zeichne(s, V, pV.x, pV.y, m, { ds: 1.1 }); zeichne(s, D, pD.x, pD.y, m, { ds: 1.1 });
  const wV = (V.box.u1 - V.box.u0) * m;
  buchstabe(s, pV.x + wV / 2, pV.y - 10, 'V', 18); buchstabe(s, pD.x + wV / 2, pD.y + T * m + 26, 'D', 18);
  if (stufe < 3) {
    s.append(el('rect', { x: pS.x, y: pS.y, width: T * m, height: H * m, fill: 'none', stroke: C.L, 'stroke-width': 1.3, 'stroke-dasharray': '5 4' }));
    buchstabe(s, pS.x + (T * m) / 2, pS.y - 12, '?', 24);
  } else { zeichne(s, ansicht(k, 'SL'), pS.x, pS.y, m, { ds: 1.1 }); buchstabe(s, pS.x + (T * m) / 2, pS.y - 12, 'SL', 18); }
  return s;
};
/** Gelbes Feld hinter einer der drei Ansichten (Layout dreiAnsichten). */
export const dreiGelb = (b: Bild, k: Koerper, ...ids: Drei[]): Bild => feld(b, ...ids.map((id): [number, number, number, number] => {
  const [B, T, H] = aussenmasse(k), p = lay3(k, 2.3, 40).P(id);
  return [p.x - 8, p.y - 8, (id === 'SL' ? T : B) * 2.3 + 16, (id === 'D' ? T : H) * 2.3 + 16];
}));
/** Gleiche Ansicht von zwei Körpern nebeneinander: links die Zeichnung, rechts der falsche Körper. */
export const vergleich = (a: Koerper, b: Koerper, id: Drei, titel: [string, string]): Bild => () => {
  const m = 3, A = ansicht(a, id), Q = ansicht(b, id), h = (A.box.v1 - A.box.v0) * m, s = blatt(h + 80, 'Zwei Körper in der gleichen Ansicht');
  [A, Q].forEach((q, i) => { const w = (q.box.u1 - q.box.u0) * m, cx = 170 + i * 300; zahl(s, cx, 28, titel[i], { fill: i ? ROT : C.M, 'font-weight': 600 }); zeichne(s, q, cx - w / 2, 50, m, { ds: 1.2 }); });
  return s;
};
export const ersteAbweichung = (a: Koerper, b: Koerper): Drei => (['V', 'D', 'SL'] as Drei[]).find((id) => kennung(ansicht(a, id)) !== kennung(ansicht(b, id)))!;

// ================================================================= Drehteil gross
/** Drehteil gross. o.ring: Stelle [x in mm, y in mm] gelb einkreisen (y nach oben). */
export const teilGross = (t: Drehteil, art: DArt, o: { fehler?: DFehler | null; ringe?: [number, number, number?][]; verdeckt?: boolean; bis?: number; gelbHaelfte?: 'oben' | 'unten'; text?: [string, string] } = {}): Bild => () => {
  const D = dMax(t), L = laenge(t), m = Math.min(4.4, 240 / D, 400 / L), ya = 34 + (D / 2) * m, x0 = (o.text ? 250 : 320) - (L * m) / 2;
  const s = blatt(D * m + 68, 'Drehteil gross gezeichnet');
  if (o.gelbHaelfte) s.append(el('rect', { x: x0 - 18, y: o.gelbHaelfte === 'oben' ? ya - (D / 2) * m - 14 : ya, width: L * m + 36, height: (D / 2) * m + 14, fill: '#fff6cf' }));
  drehteil(s, t, x0, ya, m, art, { ds: 1.3, fehler: o.fehler ?? null, verdeckt: o.verdeckt, bis: o.bis, abstand: 11 });
  if (o.text) { zahl(s, x0 + L * m + 34, ya - (D / 4) * m + 6, o.text[0], { 'text-anchor': 'start' }); zahl(s, x0 + L * m + 34, ya + (D / 4) * m + 6, o.text[1], { 'text-anchor': 'start' }); }
  for (const [x, y, r] of o.ringe ?? []) ring(() => s, x0 + x * m, ya - y * m, r ?? 24)();
  return s;
};
/** Name, Buchstabe der falschen Bilder usw.: kleine Helfer für die Texte. */
export const ABC = 'ABCD';
/** Drehteil: Stelle eines Zeichenfehlers [x, y] in mm (geschnittene Hälfte unten). */
export const fehlerOrt = (t: Drehteil, f: DFehler): [number, number, number?][] => {
  const I = t.innen!, [l1, d1] = I[0], d2 = I[1][1], L = laenge(t), RL = t.aussen[t.aussen.length - 1][1] / 2;
  if (f === 'verdeckt') return [[l1, Math.max(d1, d2) / 2 - 2, 34]];
  if (f === 'umlaufFehlt') return [[l1, -Math.min(d1, d2) / 4]];
  if (f === 'stirnFehlt') return [[0, -d1 / 4], [L, -d2 / 4]];
  if (f === 'bohrungSchraffiert') return [[l1, -Math.min(d1, d2) / 4, 34]];
  const y = (RL + d2 / 2) / 2; return [[L - 5, y], [L - 5, -y]];
};
