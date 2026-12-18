// Zusammenstellung lesen: eigenes, vereinfachtes Winkelgetriebe (Kegelradgetriebe) im Schnitt
// und eine Welle mit Freistich, Passfedernut und Zentrierbohrung. Keine Buchbilder.
// Schnittregeln: Wellen, Passfeder, Schrauben und Wälzkörper werden längs nicht geschnitten.
// Angrenzende Teile haben verschiedene Schraffur (Richtung oder Abstand).
import { C, blatt, el, txt, strichpunkt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const K = 2; // breite Volllinie (sichtbare Kanten)

export type Pos = 'gehaeuse' | 'lager' | 'dichtung' | 'schraube' | 'kegelrad' | 'passfeder' | 'sicherungsring' | 'welle';
export const POS: Pos[] = ['gehaeuse', 'lager', 'dichtung', 'schraube', 'kegelrad', 'passfeder', 'sicherungsring', 'welle'];
export const POS_NAME: Record<Pos, string> = {
  gehaeuse: 'Gehäuse', lager: 'Wälzlager', dichtung: 'Dichtungsring', schraube: 'Zylinderschraube',
  kegelrad: 'Kegelrad', passfeder: 'Passfeder', sicherungsring: 'Sicherungsring', welle: 'Welle',
};

/** Schraffurmuster ins Blatt einfügen. Gibt die url() zurück. */
function schraffur(s: S, id: string, winkel: number, abstand: number): string {
  const defs = s.querySelector('defs')!;
  const full = `${s.getAttribute('data-mid')}${id}`;
  defs.append(el('pattern', { id: full, patternUnits: 'userSpaceOnUse', width: abstand, height: abstand, patternTransform: `rotate(${winkel})` },
    el('rect', { width: abstand, height: abstand, fill: '#fff' }),
    el('line', { x1: 0, y1: 0, x2: 0, y2: abstand, stroke: C.INK, 'stroke-width': 0.9 })));
  return `url(#${full})`;
}

const R = (s: S, x: number, y: number, w: number, h: number, fill: string, sw = K) =>
  s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': sw }));
const P = (s: S, pts: number[][], fill: string, sw = K) =>
  s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': sw }));
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': 0.8, 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) }));

/** Positionsnummer: Hinweislinie mit Punkt auf dem Teil, Zahl am Ende. */
function posNr(s: S, n: string, x: number, y: number, zx: number, zy: number) {
  s.append(el('line', { x1: x, y1: y, x2: zx, y2: zy, stroke: C.L, 'stroke-width': 1.2 }));
  s.append(el('circle', { cx: zx, cy: zy, r: 3, fill: C.L }));
  s.append(el('circle', { cx: x, cy: y, r: 14, fill: '#fff', stroke: C.L, 'stroke-width': 1.6 }));
  txt(s, x, y + 6, n, { 'font-size': 17, 'text-anchor': 'middle', 'font-weight': 700, fill: C.L });
}

/** Wälzlager im Schnitt: Ringe schraffiert, Wälzkörper nicht geschnitten. kegel = Kegelrollenlager. */
function lager(s: S, x: number, y: number, w: number, h: number, hat: string, kegel: boolean, kippen = 1) {
  R(s, x, y, w, h, '#fff', 1.4);
  R(s, x, y, w, 5, hat, 1); R(s, x, y + h - 5, w, 5, hat, 1);
  if (kegel) {
    const cx = x + w / 2, cy = y + h / 2, a = 6 * kippen;
    P(s, [[cx - 7, cy - 4 - a / 2], [cx + 7, cy - 4 + a / 2], [cx + 7, cy + 4 + a / 2], [cx - 7, cy + 4 - a / 2]], '#fff', 1.4);
  } else s.append(el('circle', { cx: x + w / 2, cy: y + h / 2, r: Math.min(w, h) / 2 - 6, fill: '#fff', stroke: C.INK, 'stroke-width': 1.4 }));
}

/** Radial-Wellendichtring im Schnitt (vereinfacht): Gehäuse mit Dichtlippe. */
function rwdr(s: S, x: number, y: number, w: number, h: number, lippeUnten: boolean) {
  R(s, x, y, w, h, '#fff', 1.4);
  const ly = lippeUnten ? y + h : y;
  P(s, [[x + 2, lippeUnten ? y + 3 : y + h - 3], [x + w - 2, lippeUnten ? y + 3 : y + h - 3], [x + w / 2 + 2, ly], [x + w / 2 - 2, ly]], '#222', 1);
}

/** Zylinderschraube längs (nicht geschnitten). Kopf bei (x, y), Richtung r = 'rechts' | 'unten'. */
function schraube(s: S, x: number, y: number, r: 'rechts' | 'unten', l = 46) {
  if (r === 'rechts') {
    R(s, x, y - 9, 14, 18, '#fff', 1.6);
    R(s, x + 14, y - 5, l, 10, '#fff', 1.4);
    for (let i = x + 30; i < x + 14 + l; i += 4) s.append(el('line', { x1: i, y1: y - 5, x2: i, y2: y + 5, stroke: C.INK, 'stroke-width': 0.5 }));
  } else {
    R(s, x - 9, y, 18, 14, '#fff', 1.6);
    R(s, x - 5, y + 14, 10, l, '#fff', 1.4);
    for (let i = y + 30; i < y + 14 + l; i += 4) s.append(el('line', { x1: x - 5, y1: i, x2: x + 5, y2: i, stroke: C.INK, 'stroke-width': 0.5 }));
  }
}

/** Winkelgetriebe im Schnitt. zeige = welche Positionen nummeriert werden (Reihenfolge = Nummer 1, 2, …). */
export function winkelgetriebe(zeige: Pos[] = POS, titel = 'Kegelradgetriebe im Schnitt'): S {
  const s = blatt(470, titel);
  const hG = schraffur(s, 'g', 45, 8);   // Gehäuse
  const hD = schraffur(s, 'd', -45, 8);  // Deckel
  const hR = schraffur(s, 'r', 45, 4);   // Kegelräder (enger)
  const hL = schraffur(s, 'l', -45, 3);  // Lagerringe
  const VX = 330, HY = 280;
  // Gehäuse: Wände
  R(s, 150, 110, 360, 16, hG); R(s, 150, 394, 360, 16, hG);
  R(s, 150, 126, 16, 268, hG); R(s, 494, 126, 16, 268, hG);
  R(s, 166, 230, 30, 100, hG); // Lagerbohrung links (Nabe)
  R(s, 286, 126, 88, 40, hG); R(s, 286, 356, 88, 38, hG); // Naben oben und unten
  // Bohrungen in den Naben freistellen
  R(s, 296, 110, 68, 56, '#fff', 0); R(s, 296, 356, 68, 54, '#fff', 0);
  R(s, 150, 244, 46, 72, '#fff', 0);
  // Linker Lagerdeckel (Hülse mit Flansch)
  R(s, 80, 208, 20, 144, hD);
  R(s, 100, 230, 66, 14, hD); R(s, 100, 316, 66, 14, hD);
  // Oberer Deckel
  R(s, 262, 84, 136, 18, hD); R(s, 296, 102, 18, 8, hD); R(s, 346, 102, 18, 8, hD);
  // Unterer Deckel
  R(s, 280, 410, 100, 14, hD);
  // Lager links: zwei Kegelrollenlager, oben und unten der Welle
  lager(s, 110, 244, 24, 22, hL, true, 1); lager(s, 110, 294, 24, 22, hL, true, -1);
  lager(s, 166, 244, 24, 22, hL, true, -1); lager(s, 166, 294, 24, 22, hL, true, 1);
  // Lager oben und unten: Rillenkugellager
  lager(s, 296, 128, 22, 30, hL, false); lager(s, 342, 128, 22, 30, hL, false);
  lager(s, 296, 360, 22, 28, hL, false); lager(s, 342, 360, 22, 28, hL, false);
  // Dichtungsringe
  rwdr(s, 84, 252, 14, 14, true); rwdr(s, 84, 294, 14, 14, false);
  rwdr(s, 298, 88, 18, 12, false); rwdr(s, 344, 88, 18, 12, false);
  // Grosses Kegelrad auf der senkrechten Welle (Nabe, Scheibe, Zahnkranz)
  R(s, 306, 172, 48, 54, hR, 1.6);
  R(s, 354, 204, 30, 22, hR, 1.6); R(s, 276, 204, 30, 22, hR, 1.6);
  P(s, [[384, 204], [418, 206], [436, 226], [384, 254]], hR, 1.6);
  P(s, [[276, 204], [242, 206], [224, 226], [276, 254]], hR, 1.6);
  // Ritzel (kleines Kegelrad) auf der waagrechten Welle
  P(s, [[228, 236], [276, 262], [276, 298], [228, 324]], hR, 1.6);
  R(s, 206, 254, 22, 52, hR, 1.6);
  // Wellen (nicht geschnitten)
  R(s, 30, HY - 14, 246, 28, '#fff');
  R(s, VX - 12, 20, 24, 372, '#fff');
  // Passfedern (nicht geschnitten) und Nuten an den Wellenenden
  R(s, VX + 6, 182, 6, 34, '#fff', 1.4);
  R(s, 214, HY - 14, 26, 6, '#fff', 1.4);
  s.append(el('rect', { x: 42, y: HY - 6, width: 30, height: 12, rx: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 1.2 }));
  s.append(el('rect', { x: VX - 6, y: 30, width: 12, height: 34, rx: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 1.2 }));
  // Sicherungsring unter dem unteren Lager
  R(s, VX - 15, 388, 7, 5, '#222', 1); R(s, VX + 8, 388, 7, 5, '#222', 1);
  // Zylinderschrauben
  schraube(s, 64, 220, 'rechts'); schraube(s, 64, 340, 'rechts');
  schraube(s, 384, 70, 'unten', 50); schraube(s, 276, 70, 'unten', 50);
  // Mittellinien und Kegelspitze
  mitte(s, 20, HY, 470, HY); mitte(s, VX, 10, VX, 440);
  s.append(el('line', { x1: VX, y1: HY, x2: 230, y2: 222, stroke: C.INK, 'stroke-width': 0.7, 'stroke-dasharray': '6 4' }));
  s.append(el('line', { x1: VX, y1: HY, x2: 430, y2: 222, stroke: C.INK, 'stroke-width': 0.7, 'stroke-dasharray': '6 4' }));
  // Positionsnummern
  const ORT: Record<Pos, [number, number, number, number]> = {
    gehaeuse: [560, 330, 502, 330],
    lager: [60, 400, 122, 307],
    dichtung: [200, 50, 307, 94],
    schraube: [40, 180, 72, 218],
    kegelrad: [560, 200, 420, 214],
    passfeder: [560, 140, VX + 9, 196],
    sicherungsring: [560, 440, VX + 12, 391],
    welle: [130, 440, 160, HY + 10],
  };
  zeige.forEach((p, i) => posNr(s, String(i + 1), ...ORT[p]));
  return s;
}

export type WellePos = 'freistich' | 'nut' | 'zentrier' | 'absatz';
export const WELLE_NAME: Record<WellePos, string> = { freistich: 'Freistich', nut: 'Passfedernut', zentrier: 'Zentrierbohrung', absatz: 'Wellenabsatz (Schulter)' };

/** Welle in der Ansicht mit Freistich, Passfedernut, Zentrierbohrung (Teilschnitt) und Absatz. */
export function welle(zeige: WellePos[] = ['freistich', 'nut', 'zentrier', 'absatz'], titel = 'Welle'): S {
  const s = blatt(300, titel);
  const cy = 150;
  // Abschnitte: links dünn mit Nut, dann Absatz, dann dick
  // Umriss mit Fase links und Freistich am Absatz (Rille in den kleinen Durchmesser)
  const f = (sg: number) => `L66,${cy + sg * 30} L284,${cy + sg * 30} C292,${cy + sg * 30} 294,${cy + sg * 20} 302,${cy + sg * 20} C309,${cy + sg * 20} 312,${cy + sg * 24} 312,${cy + sg * 26} L312,${cy + sg * 46}`;
  s.append(el('path', { d: `M60,${cy - 24} ${f(-1)} L590,${cy - 46} L590,${cy + 46} L312,${cy + 46} L312,${cy + 26} C312,${cy + 24} 309,${cy + 20} 302,${cy + 20} C294,${cy + 20} 292,${cy + 30} 284,${cy + 30} L66,${cy + 30} L60,${cy + 24} Z`, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
  // Fasen
  s.append(el('line', { x1: 66, y1: cy - 30, x2: 60, y2: cy - 24, stroke: C.INK, 'stroke-width': K }));
  s.append(el('line', { x1: 66, y1: cy + 30, x2: 60, y2: cy + 24, stroke: C.INK, 'stroke-width': K }));
  s.append(el('line', { x1: 66, y1: cy - 30, x2: 66, y2: cy + 30, stroke: C.INK, 'stroke-width': 1 }));
  // Passfedernut
  s.append(el('rect', { x: 120, y: cy - 9, width: 120, height: 18, rx: 9, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
  // Zentrierbohrung rechts, Teilschnitt mit Schraffur
  const hat = schraffur(s, 'w', 45, 6);
  s.append(el('path', { d: `M590,${cy - 26} L548,${cy - 26} Q540,${cy} 548,${cy + 26} L590,${cy + 26} Z`, fill: hat, stroke: C.INK, 'stroke-width': 1 }));
  P(s, [[590, cy - 10], [574, cy - 10], [562, cy - 3], [552, cy - 3], [552, cy + 3], [562, cy + 3], [574, cy + 10], [590, cy + 10]], '#fff', 1.6);
  s.append(el('path', { d: `M548,${cy - 26} Q540,${cy} 548,${cy + 26}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.2 }));
  mitte(s, 40, cy, 615, cy);
  const ORT: Record<WellePos, [number, number, number, number]> = {
    freistich: [300, 250, 302, cy + 22],
    nut: [180, 60, 180, cy - 8],
    zentrier: [600, 250, 566, cy + 4],
    absatz: [420, 40, 312, cy - 40],
  };
  zeige.forEach((p, i) => posNr(s, String(i + 1), ...ORT[p]));
  return s;
}
