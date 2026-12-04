// Eigene Bilder zur Korrosion (keine Buchbilder).
// Wiederverwendbar: spannungsreihe, element, tropfen, korrArt, kathodisch, bestaendigkeit.
import { blatt, C, el, line, ref, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { ARTEN, BESTAENDIG, metall, REIHE, STUFE_NAME, type Art, type Stufe } from './daten';

const ROT = '#e5533d';
const ROST = '#b5651d';
const WASSER = '#cfe6f7';
const ZINK = '#b9c2cc';
const KUPFER = '#e3a27a';
const STAHL = C.STAHL;

const farbe = (sym: string) => (sym === 'Cu' ? KUPFER : sym === 'Zn' ? ZINK : sym === 'Au' ? '#f2d16b' : sym === 'Ag' ? '#e4e7ea' : sym === 'Mg' ? '#d9dde2' : sym === 'Al' ? '#cdd6df' : STAHL);

// ---------------------------------------------------------------- Spannungsreihe
/**
 * Spannungsreihe als Zahlengerade. hervor = Symbole, die farbig markiert werden.
 * ohneWerte versteckt die Zahlen unter den hervorgehobenen Metallen.
 */
export function spannungsreihe(o: { hervor?: string[]; ohneWerte?: boolean } = {}) {
  const s = blatt(270, 'Spannungsreihe der Metalle');
  const X = (e: number) => 50 + ((e + 3) / 4.5) * 540;
  const ya = 150;
  txt(s, 320, 26, 'Spannungsreihe der Metalle', { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle' });
  // Achse
  line(s, X(-3), ya, X(1.5), ya, { stroke: C.INK, 'stroke-width': 2 });
  for (let e = -3; e <= 1.5001; e += 0.5) {
    line(s, X(e), ya, X(e), ya + 8, { stroke: C.INK });
    txt(s, X(e), ya + 24, e === 0 ? '0' : (e > 0 ? '+' : '−') + fmt(Math.abs(e), 1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.GRAU });
  }
  txt(s, 320, ya + 44, 'Normalpotenzial in V', { 'font-size': 15.5, 'text-anchor': 'middle', fill: C.GRAU });
  // Beschriftungen fächerförmig, gleichmässig verteilt
  const n = REIHE.length;
  const hv = new Set(o.hervor ?? []);
  REIHE.forEach((m, i) => {
    const lx = 62 + (i * 516) / (n - 1);
    const h = hv.has(m.sym);
    line(s, X(m.e), ya, X(m.e), ya - 18, { stroke: h ? C.F : C.GRAU });
    line(s, X(m.e), ya - 18, lx, ya - 58, { stroke: h ? C.F : C.GRAU });
    line(s, lx, ya - 58, lx, ya - 64, { stroke: h ? C.F : C.GRAU });
    txt(s, lx, ya - 70, m.sym, { 'font-size': h ? 17 : 15, 'font-weight': h ? 700 : 400, 'text-anchor': 'middle', fill: h ? C.F : C.INK });
    if (h && !o.ohneWerte) txt(s, lx, ya - 88, `${m.e > 0 ? '+' : m.e < 0 ? '−' : ''}${fmt(Math.abs(m.e), 2)}`, { 'font-size': 15, 'text-anchor': 'middle', fill: C.F });
  });
  // Pfeile unedel / edel
  const y2 = 232;
  line(s, X(0) - 10, y2, X(-3), y2, { stroke: ROT, 'stroke-width': 5, 'marker-end': ref(s, 'D') });
  line(s, X(0) + 10, y2, X(1.5), y2, { stroke: C.M, 'stroke-width': 5, 'marker-end': ref(s, 'D') });
  txt(s, X(-1.5), y2 + 22, 'zunehmend unedel', { 'font-size': 15.5, 'text-anchor': 'middle', fill: ROT });
  txt(s, X(0.75), y2 + 22, 'zunehmend edel', { 'font-size': 15.5, 'text-anchor': 'middle', fill: C.M });
  return s;
}

// ---------------------------------------------------------------- Galvanisches Element
/**
 * Becher mit Elektrolyt und zwei Elektroden. Links steht a, rechts b.
 * rollen = Anode/Katode anschreiben und Ionen zeichnen. U = Anzeige am Messgerät.
 */
export function element(a: string, b: string, o: { rollen?: boolean; U?: number } = {}) {
  const s = blatt(330, `Galvanisches Element ${a}/${b}`);
  const ea = metall(a).e, eb = metall(b).e;
  const anodeLinks = ea < eb;
  // Becher
  s.append(el('rect', { x: 170, y: 150, width: 300, height: 150, fill: WASSER, stroke: 'none' }));
  s.append(el('path', { d: 'M160,110 L160,305 L480,305 L480,110', fill: 'none', stroke: C.INK, 'stroke-width': 2.5 }));
  txt(s, 320, 290, 'Elektrolyt', { 'font-size': 16, 'text-anchor': 'middle', fill: C.L });
  // Elektroden
  const elek = (x: number, sym: string, rolle: 'Anode' | 'Katode') => {
    s.append(el('rect', { x: x - 14, y: 90, width: 28, height: 175, fill: farbe(sym), stroke: C.INK, 'stroke-width': 1.5 }));
    txt(s, x, 180, sym, { 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle' });
    const lx = x < 320 ? x - 24 : x + 24;
    const an = x < 320 ? 'end' : 'start';
    txt(s, lx, 110, `${metall(sym).name}`, { 'font-size': 16, 'text-anchor': an });
    if (o.rollen) {
      txt(s, lx, 128, `${rolle} (${rolle === 'Anode' ? '−' : '+'})`, { 'font-size': 16, 'font-weight': 600, 'text-anchor': an, fill: rolle === 'Anode' ? ROT : C.M });
      if (rolle === 'Anode') {
        for (let k = 0; k < 3; k++) {
          const ix = x + (x < 320 ? 34 : -34) + (x < 320 ? 1 : -1) * k * 10, iy = 205 + k * 26;
          txt(s, ix, iy, `${sym}⁺`, { 'font-size': 15, 'text-anchor': 'middle', fill: ROT });
        }
        txt(s, lx, 146, 'löst sich auf', { 'font-size': 15, 'text-anchor': an, fill: ROT });
      }
    }
  };
  elek(230, a, anodeLinks ? 'Anode' : 'Katode');
  elek(410, b, anodeLinks ? 'Katode' : 'Anode');
  // Leitung und Messgerät
  s.append(el('path', { d: 'M230,90 L230,50 L300,50 M340,50 L410,50 L410,90', fill: 'none', stroke: C.INK, 'stroke-width': 1.8 }));
  s.append(el('circle', { cx: 320, cy: 50, r: 20, fill: '#fff', stroke: C.INK, 'stroke-width': 1.8 }));
  txt(s, 320, 56, 'V', { 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle' });
  if (o.U !== undefined) txt(s, 352, 30, `U = ${o.U === 0 ? '?' : fmt(o.U, 2) + ' V'}`, { 'font-size': 14, 'font-weight': 600, fill: C.V });
  if (o.rollen) {
    const [x1, x2] = anodeLinks ? [250, 290] : [390, 350];
    line(s, x1, 70, x2, 70, { stroke: C.V, 'stroke-width': 2.5, 'marker-end': ref(s, 'V') });
    txt(s, anodeLinks ? 250 : 390, 84, 'Elektronen', { 'font-size': 14.5, fill: C.V, 'text-anchor': anodeLinks ? 'start' : 'end' });
  }
  return s;
}

// ---------------------------------------------------------------- Wassertropfen auf Stahl
/** Sauerstoffkorrosion unter einem Wassertropfen. frage = Mitte mit «?» statt «Lokalanode». */
export function tropfen(o: { frage?: boolean } = {}) {
  const s = blatt(300, 'Sauerstoffkorrosion unter einem Wassertropfen');
  // Stahl
  s.append(el('rect', { x: 60, y: 210, width: 520, height: 50, fill: STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  txt(s, 320, 245, 'Stahlbauteil (Fe)', { 'font-size': 16.5, 'text-anchor': 'middle' });
  // Tropfen
  s.append(el('path', { d: 'M130,210 C150,90 490,90 510,210 Z', fill: WASSER, stroke: C.L, 'stroke-width': 1.5 }));
  txt(s, 320, 82, 'Wassertropfen', { 'font-size': 16, 'text-anchor': 'middle', fill: C.L });
  // Rostring am Rand
  for (const x of [165, 475]) s.append(el('ellipse', { cx: x, cy: 206, rx: 30, ry: 6, fill: ROST }));
  txt(s, 165, 196, 'Rost', { 'font-size': 15, 'text-anchor': 'middle', fill: ROST, 'font-weight': 600 });
  txt(s, 475, 196, 'Rost', { 'font-size': 15, 'text-anchor': 'middle', fill: ROST, 'font-weight': 600 });
  // Sauerstoff von aussen
  for (const [x1, y1, x2, y2] of [[95, 120, 150, 170], [545, 120, 490, 170]]) {
    line(s, x1, y1, x2, y2, { stroke: C.L, 'stroke-width': 2, 'marker-end': ref(s, 'L') });
  }
  txt(s, 80, 112, 'O₂ aus der Luft', { 'font-size': 15.5, fill: C.L });
  txt(s, 560, 112, 'O₂', { 'font-size': 15.5, fill: C.L, 'text-anchor': 'end' });
  // Mitte: Eisen geht in Lösung
  s.append(el('rect', { x: 290, y: 205, width: 60, height: 7, fill: ROT }));
  for (const [x, y] of [[305, 185], [335, 170], [320, 150]]) txt(s, x, y, 'Fe²⁺', { 'font-size': 15, 'text-anchor': 'middle', fill: ROT });
  // Rand: OH-
  txt(s, 215, 180, 'OH⁻', { 'font-size': 15, 'text-anchor': 'middle', fill: C.L });
  txt(s, 425, 180, 'OH⁻', { 'font-size': 15, 'text-anchor': 'middle', fill: C.L });
  // Beschriftung unten
  txt(s, 320, 284, o.frage ? '?' : 'Lokalanode (Mitte)', { 'font-size': o.frage ? 20 : 13, 'font-weight': 700, 'text-anchor': 'middle', fill: o.frage ? C.F : ROT });
  txt(s, 140, 284, 'Lokalkatode (Rand)', { 'font-size': 15.5, 'text-anchor': 'middle', fill: C.L });
  txt(s, 500, 284, 'Lokalkatode (Rand)', { 'font-size': 15.5, 'text-anchor': 'middle', fill: C.L });
  return s;
}

// ---------------------------------------------------------------- Korrosionsarten
/** Schnittbild einer Korrosionsart. frage = Titel «Welche Korrosionsart?» */
export function korrArt(a: Art, o: { frage?: boolean } = {}) {
  const s = blatt(260, ARTEN[a].name);
  txt(s, 320, 28, o.frage ? 'Welche Korrosionsart?' : ARTEN[a].name, { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle' });
  const bauteil = (x: number, y: number, w: number, h: number, fill: string = STAHL) =>
    s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.STAHLRAND, 'stroke-width': 1.3 }));
  const fleck = (d: string) => s.append(el('path', { d, fill: ROST, stroke: 'none' }));
  switch (a) {
    case 'flaeche': {
      bauteil(100, 140, 440, 70);
      fleck('M100,140 L540,140 L540,128 C480,124 430,132 380,127 C320,122 260,131 200,126 C160,123 130,129 100,127 Z');
      txt(s, 320, 182, 'Bauteil', { 'font-size': 16, 'text-anchor': 'middle' });
      txt(s, 320, 110, 'gleichmässig dünne Schicht', { 'font-size': 15.5, 'text-anchor': 'middle', fill: ROST });
      break;
    }
    case 'mulde':
    case 'loch': {
      bauteil(100, 110, 440, 100);
      if (a === 'mulde') {
        for (const [x, w, t] of [[140, 60, 22], [260, 80, 30], [400, 50, 18]]) fleck(`M${x},110 Q${x + w / 2},${110 + 2 * t} ${x + w},110 Z`);
        txt(s, 320, 95, 'flache Mulden, ungleichmässig', { 'font-size': 15.5, 'text-anchor': 'middle', fill: ROST });
      } else {
        for (const [x, t] of [[180, 70], [300, 85], [420, 60]]) {
          fleck(`M${x - 7},110 L${x + 7},110 L${x + 2},${110 + t * 0.6} L${x + 6},${110 + t} L${x - 2},${110 + t * 0.7} Z`);
          line(s, x, 110 + t, x + 4, 110 + t + 10, { stroke: ROST, 'stroke-width': 1.5 });
        }
        txt(s, 320, 95, 'kleine Öffnung, tief und nadelartig', { 'font-size': 15.5, 'text-anchor': 'middle', fill: ROST });
      }
      txt(s, 320, 235, 'Bauteil im Schnitt', { 'font-size': 16, 'text-anchor': 'middle' });
      break;
    }
    case 'kontakt': {
      bauteil(100, 120, 260, 90);
      bauteil(360, 120, 180, 90, KUPFER);
      txt(s, 230, 172, 'Stahl', { 'font-size': 16.5, 'text-anchor': 'middle' });
      txt(s, 450, 172, 'Kupfer', { 'font-size': 16.5, 'text-anchor': 'middle' });
      s.append(el('path', { d: 'M300,120 C320,90 400,90 420,120 Z', fill: WASSER, stroke: C.L }));
      fleck('M310,120 Q335,140 360,120 Z');
      txt(s, 360, 82, 'Feuchtigkeit', { 'font-size': 15.5, 'text-anchor': 'middle', fill: C.L });
      txt(s, 230, 240, 'zwei Metalle berühren sich', { 'font-size': 15.5, 'text-anchor': 'middle', fill: C.GRAU });
      break;
    }
    case 'spalt': {
      bauteil(100, 90, 440, 50);
      bauteil(100, 146, 440, 50);
      s.append(el('rect', { x: 100, y: 140, width: 440, height: 6, fill: WASSER }));
      fleck('M330,140 L540,140 L540,146 L330,146 Z');
      fleck('M330,140 Q430,132 540,136 L540,140 Z');
      fleck('M330,146 Q430,154 540,150 L540,146 Z');
      txt(s, 220, 120, 'Blech 1', { 'font-size': 16, 'text-anchor': 'middle' });
      txt(s, 220, 176, 'Blech 2', { 'font-size': 16, 'text-anchor': 'middle' });
      line(s, 60, 143, 94, 143, { stroke: C.L, 'stroke-width': 2, 'marker-end': ref(s, 'L') });
      txt(s, 60, 132, 'Spalt', { 'font-size': 15.5, fill: C.L });
      txt(s, 440, 225, 'Angriff tief im Spalt', { 'font-size': 15.5, 'text-anchor': 'middle', fill: ROST });
      break;
    }
    case 'belueftung': {
      s.append(el('path', { d: 'M180,60 L180,220 L460,220 L460,60', fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 10 }));
      s.append(el('rect', { x: 185, y: 110, width: 270, height: 105, fill: WASSER }));
      line(s, 185, 110, 455, 110, { stroke: C.L, 'stroke-width': 1.5 });
      for (const x of [176, 464]) fleck(`M${x - 4},114 L${x + 4},114 L${x + 4},138 L${x - 4},138 Z`);
      txt(s, 320, 165, 'Flüssigkeit', { 'font-size': 16, 'text-anchor': 'middle', fill: C.L });
      txt(s, 320, 245, 'Behälterwand', { 'font-size': 16, 'text-anchor': 'middle' });
      line(s, 500, 126, 470, 126, { stroke: ROST, 'stroke-width': 2, 'marker-end': ref(s, 'D') });
      txt(s, 506, 130, 'Angriff knapp', { 'font-size': 15, fill: ROST });
      txt(s, 506, 146, 'unter dem Spiegel', { 'font-size': 15, fill: ROST });
      break;
    }
    case 'inter':
    case 'trans': {
      // Körner als Sechsecke
      const r = 26;
      for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) {
        const cx = 140 + i * r * 1.5, cy = 80 + j * r * 1.73 + (i % 2 ? r * 0.87 : 0);
        const pts = [0, 60, 120, 180, 240, 300].map((w) => `${(cx + r * Math.cos((w * Math.PI) / 180)).toFixed(1)},${(cy + r * Math.sin((w * Math.PI) / 180)).toFixed(1)}`).join(' ');
        s.append(el('polygon', { points: pts, fill: STAHL, stroke: C.STAHLRAND, 'stroke-width': 1 }));
      }
      if (a === 'inter') {
        // Angriff entlang der Korngrenzen
        s.append(el('polyline', { points: '166,57 179,80 166,102 179,125 166,147 179,170', fill: 'none', stroke: ROST, 'stroke-width': 4 }));
        s.append(el('polyline', { points: '257,80 270,102 257,125 270,147', fill: 'none', stroke: ROST, 'stroke-width': 4 }));
        s.append(el('polyline', { points: '374,57 387,80 374,102 387,125', fill: 'none', stroke: ROST, 'stroke-width': 4 }));
        txt(s, 320, 245, 'Riss folgt den Korngrenzen', { 'font-size': 15.5, 'text-anchor': 'middle', fill: ROST });
      } else {
        for (const [x1, y1, x2, y2] of [[150, 60, 200, 170], [280, 60, 320, 160], [400, 60, 430, 150]]) {
          line(s, x1, y1, x2, y2, { stroke: ROST, 'stroke-width': 4 });
        }
        txt(s, 320, 245, 'Riss geht quer durch die Körner', { 'font-size': 15.5, 'text-anchor': 'middle', fill: ROST });
      }
      txt(s, 590, 140, 'Gefüge', { 'font-size': 15.5, 'text-anchor': 'end', fill: C.GRAU });
      break;
    }
  }
  return s;
}

// ---------------------------------------------------------------- Katodischer Schutz
/** Erdverlegter Tank mit Opferanode (opfer) oder Fremdstrom (fremd). frage = Anode mit «?». */
export function kathodisch(art: 'opfer' | 'fremd', o: { frage?: boolean } = {}) {
  const s = blatt(300, art === 'opfer' ? 'Katodischer Schutz mit Opferanode' : 'Katodischer Schutz mit Fremdstrom');
  txt(s, art === 'opfer' ? 320 : 470, 26, art === 'opfer' ? 'Schutz mit Opferanode' : 'Schutz mit Fremdstrom', { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle' });
  // Erdreich
  s.append(el('rect', { x: 40, y: 90, width: 560, height: 190, fill: '#efe3cf' }));
  line(s, 40, 90, 600, 90, { stroke: '#8a6d3b', 'stroke-width': 2 });
  txt(s, 590, 272, 'feuchtes Erdreich (Elektrolyt)', { 'font-size': 15, 'text-anchor': 'end', fill: '#7a5a28' });
  // Tank
  s.append(el('rect', { x: 230, y: 150, width: 300, height: 80, rx: 40, fill: STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  txt(s, 380, 186, 'Stahltank', { 'font-size': 16.5, 'text-anchor': 'middle' });
  txt(s, 380, 204, '= Katode, geschützt', { 'font-size': 15.5, 'text-anchor': 'middle', fill: C.M });
  // Anode
  const ax = 120;
  s.append(el('rect', { x: ax - 18, y: 170, width: 36, height: 70, fill: art === 'opfer' ? '#d9dde2' : '#555b63', stroke: C.INK }));
  txt(s, ax, 258, o.frage ? '?' : art === 'opfer' ? 'Mg-Opferanode' : 'Grafitanode', { 'font-size': o.frage ? 20 : 12.5, 'font-weight': o.frage ? 700 : 600, 'text-anchor': 'middle', fill: o.frage ? C.F : ROT });
  if (art === 'opfer') {
    s.append(el('path', { d: `M${ax},170 L${ax},60 L380,60 L380,150`, fill: 'none', stroke: C.INK, 'stroke-width': 1.8 }));
    txt(s, 250, 52, 'leitende Verbindung', { 'font-size': 15, 'text-anchor': 'middle', fill: C.GRAU });
    if (!o.frage) txt(s, ax + 24, 210, 'löst sich auf', { 'font-size': 15, fill: ROT });
  } else {
    // Batterie
    s.append(el('rect', { x: 210, y: 40, width: 80, height: 34, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
    txt(s, 225, 63, '+', { 'font-size': 18, 'font-weight': 700, 'text-anchor': 'middle' });
    txt(s, 275, 63, '−', { 'font-size': 18, 'font-weight': 700, 'text-anchor': 'middle' });
    txt(s, 250, 30, 'Gleichstromquelle', { 'font-size': 15, 'text-anchor': 'middle', fill: C.GRAU });
    s.append(el('path', { d: `M210,57 L${ax},57 L${ax},170`, fill: 'none', stroke: C.INK, 'stroke-width': 1.8 }));
    s.append(el('path', { d: 'M290,57 L380,57 L380,150', fill: 'none', stroke: C.INK, 'stroke-width': 1.8 }));
  }
  return s;
}

// ---------------------------------------------------------------- Beständigkeit
/** Kreis mit 0 bis 3 gefüllten Vierteln (3 = voll). */
function symbol(s: SVGSVGElement, cx: number, cy: number, st: Stufe, farbe: string = C.INK, r = 9) {
  s.append(el('circle', { cx, cy, r, fill: st === 3 ? farbe : '#fff', stroke: farbe, 'stroke-width': 1.6 }));
  if (st === 2) s.append(el('path', { d: `M${cx},${cy - r} A${r},${r} 0 0 0 ${cx},${cy + r} Z`, fill: farbe }));
  if (st === 1) s.append(el('path', { d: `M${cx},${cy} L${cx},${cy - r} A${r},${r} 0 0 0 ${cx - r},${cy} Z`, fill: farbe }));
}

/** Tabelle Korrosionsverhalten (vereinfacht). hervor = [Werkstoff-Index, Medium-Index] wird markiert. */
export function bestaendigkeit(o: { hervor?: [number, number] } = {}) {
  const s = blatt(470, 'Korrosionsverhalten der Metalle');
  txt(s, 320, 26, 'Korrosionsverhalten (vereinfacht)', { 'font-size': 19, 'font-weight': 600, 'text-anchor': 'middle' });
  const x0 = 170, w = 92, y0 = 92, h = 56;
  // Spaltenköpfe kurz, zweizeilig, gross (Handy)
  const kopf: [string, string][] = [['trockene', 'Raumluft'], ['Land-', 'luft'], ['Industrie-', 'luft'], ['Meer-', 'luft'], ['Meer-', 'wasser']];
  kopf.forEach(([a, b], j) => {
    txt(s, x0 + j * w + w / 2, y0 - 30, a, { 'font-size': 16, 'text-anchor': 'middle', fill: C.GRAU });
    txt(s, x0 + j * w + w / 2, y0 - 10, b, { 'font-size': 16, 'text-anchor': 'middle', fill: C.GRAU });
  });
  BESTAENDIG.forEach((ws, i) => {
    const y = y0 + i * h;
    s.append(el('rect', { x: 10, y, width: 620, height: h, fill: i % 2 ? '#f6f7f9' : '#fff', stroke: '#d5dae0' }));
    const [z1, ...rest] = ws.kurz.split(' ');
    txt(s, 18, y + (rest.length ? 24 : 35), z1, { 'font-size': 17 });
    if (rest.length) txt(s, 18, y + 45, rest.join(' '), { 'font-size': 17 });
    ws.s.forEach((st, j) => {
      const mark = o.hervor && o.hervor[0] === i && o.hervor[1] === j;
      const cx = x0 + j * w + w / 2, cy = y + h / 2;
      if (mark) s.append(el('rect', { x: x0 + j * w + 6, y: y + 5, width: w - 12, height: h - 10, fill: 'none', stroke: C.F, 'stroke-width': 3, rx: 6 }));
      symbol(s, cx, cy, st, C.INK, 12);
    });
  });
  // Legende 2 × 2
  const ly = y0 + BESTAENDIG.length * h + 34;
  ([3, 2, 1, 0] as Stufe[]).forEach((st, k) => {
    const lx = 40 + (k % 2) * 300, yy = ly + Math.floor(k / 2) * 34;
    symbol(s, lx, yy, st, C.INK, 12);
    txt(s, lx + 20, yy + 6, STUFE_NAME[st], { 'font-size': 16 });
  });
  txt(s, 320, ly + 80, 'Al und Cu in Meerwasser: je nach Legierung', { 'font-size': 15, 'text-anchor': 'middle', fill: C.GRAU });
  txt(s, 320, ly + 100, 'besser, hier der ungünstige Fall.', { 'font-size': 15, 'text-anchor': 'middle', fill: C.GRAU });
  return s;
}
