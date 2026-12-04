// Eigene Bilder zu Beanspruchung und Festigkeit (keine Buchbilder).
// Wiederverwendbar: beanspruchung, belastungsfall, kerbe, zugstab.
import { blatt, C, el, kraft, line, moment, txt } from '../../../core/draw/svg';

/** Kraftpfeil; Beschriftung relativ zur Pfeilspitze (dx, dy). */
const kr = (s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number, label: string, dx: number, dy: number) =>
  kraft(s, x1, y1, x2, y2, label, x2 + dx, y2 + dy, x2 < x1 ? { 'text-anchor': 'end' } : {});
import { fmt } from '../../../core/zahl';

export type BArt = 'zug' | 'druck' | 'abscher' | 'biege' | 'torsion' | 'knick' | 'flaeche';
export const BART: Record<BArt, { name: string; beispiel: string }> = {
  zug: { name: 'Zug', beispiel: 'Kranhaken, Zugstange, Seil' },
  druck: { name: 'Druck', beispiel: 'Säule, Pressenstempel, Stütze' },
  abscher: { name: 'Abscherung', beispiel: 'Passstift, Niet, Scherstift' },
  biege: { name: 'Biegung', beispiel: 'Kragträger, Achse zwischen zwei Lagern' },
  torsion: { name: 'Verdrehung (Torsion)', beispiel: 'Antriebswelle, Schraubendreher, Bohrer' },
  knick: { name: 'Knickung', beispiel: 'dünner Stempel, schlanke Kolbenstange' },
  flaeche: { name: 'Flächenpressung', beispiel: 'Lagerzapfen in der Lagerschale' },
};
export const BART_LISTE = Object.keys(BART) as BArt[];

/** Bauteil mit Kräften für eine Beanspruchungsart. frage = Titel «Welche Beanspruchung?» */
export function beanspruchung(a: BArt, o: { frage?: boolean } = {}) {
  const s = blatt(260, BART[a].name);
  txt(s, 320, 26, o.frage ? 'Welche Beanspruchung?' : BART[a].name, { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle' });
  const stab = (x: number, y: number, w: number, h: number) => s.append(el('rect', { x, y, width: w, height: h, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  switch (a) {
    case 'zug':
      stab(200, 110, 240, 40);
      kr(s, 200, 130, 100, 130, 'F', -6, -10);
      kr(s, 440, 130, 540, 130, 'F', 6, -10);
      break;
    case 'druck':
      stab(200, 110, 240, 40);
      kr(s, 100, 130, 198, 130, 'F', -60, -10);
      kr(s, 540, 130, 442, 130, 'F', 60, -10);
      break;
    case 'knick': {
      s.append(el('path', { d: 'M180,130 Q320,90 460,130', fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 10 }));
      s.append(el('path', { d: 'M180,130 Q320,90 460,130', fill: 'none', stroke: C.STAHL, 'stroke-width': 7 }));
      line(s, 180, 130, 460, 130, { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
      kr(s, 90, 130, 176, 130, 'F', -60, -10);
      kr(s, 550, 130, 464, 130, 'F', 60, -10);
      txt(s, 320, 200, 'langer, dünner Stab weicht seitlich aus', { 'font-size': 12.5, 'text-anchor': 'middle', fill: C.GRAU });
      break;
    }
    case 'abscher': {
      // zwei Laschen mit Stift
      s.append(el('rect', { x: 120, y: 90, width: 220, height: 30, fill: C.GESTELL, stroke: C.INK }));
      s.append(el('rect', { x: 300, y: 120, width: 220, height: 30, fill: C.GESTELL, stroke: C.INK }));
      s.append(el('rect', { x: 310, y: 80, width: 22, height: 80, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
      line(s, 300, 120, 345, 120, { stroke: C.F, 'stroke-width': 2, 'stroke-dasharray': '4 3' });
      kr(s, 120, 105, 50, 105, 'F', -4, -10);
      kr(s, 520, 135, 590, 135, 'F', 4, -10);
      txt(s, 360, 200, 'Stift wird in der Trennfuge abgeschert', { 'font-size': 12.5, 'text-anchor': 'middle', fill: C.GRAU });
      break;
    }
    case 'biege': {
      s.append(el('rect', { x: 80, y: 70, width: 30, height: 130, fill: C.GESTELL, stroke: C.INK }));
      s.append(el('path', { d: 'M110,115 L470,115 Q480,128 470,135 L110,135 Z', fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
      s.append(el('path', { d: 'M110,125 Q300,135 470,165', fill: 'none', stroke: C.GRAU, 'stroke-dasharray': '6 4' }));
      kr(s, 460, 60, 460, 112, 'F', 10, -20);
      txt(s, 320, 220, 'Kragträger biegt sich durch', { 'font-size': 12.5, 'text-anchor': 'middle', fill: C.GRAU });
      break;
    }
    case 'torsion': {
      s.append(el('rect', { x: 150, y: 115, width: 340, height: 30, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
      for (let x = 180; x < 480; x += 40) line(s, x, 115, x + 20, 145, { stroke: C.STAHLRAND, 'stroke-width': 1 });
      moment(s, 150, 130, 38, true);
      moment(s, 490, 130, 38, false);
      txt(s, 102, 82, 'M', { 'font-size': 16, 'font-weight': 700, fill: C.M });
      txt(s, 530, 82, 'M', { 'font-size': 16, 'font-weight': 700, fill: C.M });
      txt(s, 320, 210, 'Welle wird verdreht', { 'font-size': 12.5, 'text-anchor': 'middle', fill: C.GRAU });
      break;
    }
    case 'flaeche': {
      s.append(el('path', { d: 'M180,150 A140,70 0 0 0 460,150 L480,150 L480,215 L160,215 L160,150 Z', fill: C.GESTELL, stroke: C.INK }));
      s.append(el('circle', { cx: 320, cy: 156, r: 62, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
      kr(s, 320, 36, 320, 92, 'F', 10, -8);
      txt(s, 320, 252, 'Zapfen drückt auf die Lagerschale', { 'font-size': 12.5, 'text-anchor': 'middle', fill: C.GRAU });
      break;
    }
  }
  return s;
}

// ---------------------------------------------------------------- Belastungsfälle
export type Fall = 'statisch' | 'schwellend' | 'wechselnd' | 'allgemein';
export const FALL: Record<Fall, { name: string; kurz: string; beispiel: string }> = {
  statisch: { name: 'statische Belastung (Fall I)', kurz: 'steigt von null auf einen Höchstwert und bleibt dann gleich', beispiel: 'Torsion in der Ventilatorwelle nach dem Einschalten' },
  schwellend: { name: 'dynamisch-schwellende Belastung (Fall II)', kurz: 'schwankt zwischen null und einem Höchstwert', beispiel: 'Biegung im Kipphebel beim Öffnen eines Motorventils' },
  wechselnd: { name: 'dynamisch-wechselnde Belastung (Fall III)', kurz: 'wechselt dauernd zwischen einem positiven und einem negativen Höchstwert', beispiel: 'Biegung in einer drehenden Achse' },
  allgemein: { name: 'allgemein-dynamische Belastung', kurz: 'schwankt ungleichmässig zwischen einem Höchst- und einem Tiefstwert', beispiel: 'Torsion in einer Frässpindel bei schwankender Schnittkraft' },
};
export const FAELLE = Object.keys(FALL) as Fall[];

/** Spannung über Zeit für einen Belastungsfall. */
export function belastungsfall(f: Fall, o: { frage?: boolean } = {}) {
  const s = blatt(260, FALL[f].name);
  txt(s, 320, 26, o.frage ? 'Welcher Belastungsfall?' : FALL[f].name, { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle' });
  const y0 = 150, x0 = 90;
  line(s, x0, 230, x0, 50, { stroke: C.INK, 'stroke-width': 1.5 });
  line(s, x0, y0, 590, y0, { stroke: C.INK, 'stroke-width': 1.5 });
  txt(s, 586, y0 + 20, 'Zeit', { 'font-size': 12.5, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, 80, 58, 'Spannung', { 'font-size': 12.5, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, 80, y0 + 5, '0', { 'font-size': 12.5, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, 80, 85, 'Zug +', { 'font-size': 11.5, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, 80, 220, 'Druck −', { 'font-size': 11.5, 'text-anchor': 'end', fill: C.GRAU });
  const pts: string[] = [];
  for (let i = 0; i <= 200; i++) {
    const t = i / 200, x = x0 + t * 480;
    let y = 0;
    if (f === 'statisch') y = t < 0.12 ? 70 * (1 - Math.exp(-t * 40)) : 70 * (1 - Math.exp(-4.8));
    if (f === 'schwellend') y = 35 * (1 - Math.cos(t * Math.PI * 8));
    if (f === 'wechselnd') y = 65 * Math.sin(t * Math.PI * 8);
    if (f === 'allgemein') y = 35 + 25 * Math.sin(t * Math.PI * 7) + 12 * Math.sin(t * Math.PI * 19 + 1);
    pts.push(`${x.toFixed(1)},${(y0 - y).toFixed(1)}`);
  }
  s.append(el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.F, 'stroke-width': 2.8 }));
  return s;
}

// ---------------------------------------------------------------- Kerbwirkung
/** Zugstab mit Kraftlinien. form: ohne Kerbe, eckige Kerbe, runde Kerbe. */
export function kerbe(form: 'ohne' | 'eckig' | 'rund') {
  const s = blatt(250, 'Kraftlinien im Zugstab');
  const titel = { ohne: 'ohne Kerbe: Kraftlinien gleichmässig', eckig: 'eckige Kerbe: Kraftlinien stark verdichtet', rund: 'gerundete Kerbe: Kraftlinien weniger dicht' }[form];
  txt(s, 320, 26, titel, { 'font-size': 14.5, 'font-weight': 600, 'text-anchor': 'middle' });
  const top = 80, bot = 180, cx = 320;
  const tiefe = form === 'ohne' ? 0 : 28;
  const kontur = (oben: boolean) => {
    const y = oben ? top : bot, d = oben ? 1 : -1;
    if (form === 'ohne') return `M120,${y} L520,${y}`;
    if (form === 'eckig') return `M120,${y} L${cx - 14},${y} L${cx - 14},${y + d * tiefe} L${cx + 14},${y + d * tiefe} L${cx + 14},${y} L520,${y}`;
    return `M120,${y} L${cx - 40},${y} Q${cx},${y + d * tiefe * 1.9} ${cx + 40},${y} L520,${y}`;
  };
  s.append(el('rect', { x: 120, y: top, width: 400, height: bot - top, fill: C.STAHL }));
  if (form !== 'ohne') {
    if (form === 'eckig') {
      s.append(el('rect', { x: cx - 14, y: top - 1, width: 28, height: tiefe + 1, fill: '#fff' }));
      s.append(el('rect', { x: cx - 14, y: bot - tiefe, width: 28, height: tiefe + 1, fill: '#fff' }));
    } else {
      s.append(el('path', { d: `M${cx - 40},${top - 1} Q${cx},${top + tiefe * 1.9} ${cx + 40},${top - 1} Z`, fill: '#fff' }));
      s.append(el('path', { d: `M${cx - 40},${bot + 1} Q${cx},${bot - tiefe * 1.9} ${cx + 40},${bot + 1} Z`, fill: '#fff' }));
    }
  }
  s.append(el('path', { d: kontur(true), fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
  s.append(el('path', { d: kontur(false), fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
  // Kraftlinien
  const n = 7;
  for (let i = 0; i < n; i++) {
    const y = top + 8 + (i * (bot - top - 16)) / (n - 1);
    const rel = (y - (top + bot) / 2) / ((bot - top) / 2 - 8);
    const yk = (top + bot) / 2 + rel * ((bot - top) / 2 - tiefe - 6);
    const breite = form === 'eckig' ? 24 : 70;
    const d = form === 'ohne' ? `M125,${y} L515,${y}` : `M125,${y} L${cx - breite - 20},${y} C${cx - breite / 2},${y} ${cx - breite / 2},${yk} ${cx},${yk} C${cx + breite / 2},${yk} ${cx + breite / 2},${y} ${cx + breite + 20},${y} L515,${y}`;
    s.append(el('path', { d, fill: 'none', stroke: C.L, 'stroke-width': 1.3 }));
  }
  kr(s, 120, 130, 50, 130, 'F', -4, -10);
  kr(s, 520, 130, 590, 130, 'F', 4, -10);
  if (form !== 'ohne') txt(s, cx, bot + 42, form === 'eckig' ? 'hohe Spannungsspitze' : 'kleinere Spannungsspitze', { 'font-size': 12.5, 'text-anchor': 'middle', fill: C.F });
  return s;
}

// ---------------------------------------------------------------- Zugstab
/** Rundstab mit Durchmesser d und Zugkraft F. */
export function zugstab(d: number | '?', F: string, o: { kerbe?: boolean } = {}) {
  const s = blatt(210, 'Zugstab');
  const h = 50;
  s.append(el('rect', { x: 170, y: 105 - h / 2, width: 300, height: h, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  if (o.kerbe) {
    s.append(el('path', { d: `M305,${80 - 1} Q320,98 335,${80 - 1} Z`, fill: '#fff', stroke: C.STAHLRAND }));
    s.append(el('path', { d: `M305,${130 + 1} Q320,112 335,${130 + 1} Z`, fill: '#fff', stroke: C.STAHLRAND }));
    txt(s, 320, 66, 'Kerbe', { 'font-size': 12, 'text-anchor': 'middle', fill: C.GRAU });
  }
  kr(s, 170, 105, 100, 105, F, -10, -12);
  kr(s, 470, 105, 540, 105, F, 10, -12);
  // Durchmesser
  line(s, 230, 80, 230, 130, { stroke: C.L, 'stroke-width': 1.2, 'marker-start': `url(#${s.getAttribute('data-mid')}D)`, 'marker-end': `url(#${s.getAttribute('data-mid')}D)` });
  txt(s, 238, 160, d === '?' ? 'd = ?' : `d = ${fmt(d)} mm`, { 'font-size': 14, fill: C.L });
  return s;
}
