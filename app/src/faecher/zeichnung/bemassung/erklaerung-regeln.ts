// Bild-Erklärung Karte «Grundregeln»: bm1–bm4, bm22–bm24, bm29, bm30, bm32.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, ref } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { GRAD, achse, bild, bogen, faseGross, feld, kante, kreis, linie, massAussen, massS, massW, nr, paar, pfeil, ring, schraffur, strich, wort, zahl, type S } from './erklaerung-bilder';

// ---------- kleine Formen ----------
export const vierkant = (s: S, t: string, x = 110, y = 40) => {
  kante(s, `M${x},${y} H${x + 100} V${y + 100} H${x} Z`); linie(s, x, y, x + 100, y + 100); linie(s, x + 100, y, x, y + 100);
  massS(s, y, y + 100, x - 36, t, x);
};
export const sechskant = (s: S, sw: string) => {
  const p = [0, 1, 2, 3, 4, 5].map((i) => [170 + 58 * Math.cos(i * 60 * GRAD), 82 + 58 * Math.sin(i * 60 * GRAD)].map((v) => v.toFixed(1)).join(','));
  kante(s, `M${p.join(' L')} Z`); const h = 58 * Math.sin(60 * GRAD); massS(s, 82 - h, 82 + h, 76, sw, 141);
};
export const kugel = (s: S, t: string, radius = false) => {
  kreis(s, 130, 90, 52, '#eef2f7'); s.append(el('ellipse', { cx: 130, cy: 90, rx: 52, ry: 16, fill: 'none', stroke: C.INK, 'stroke-width': 1.1 }));
  const c = 52 * Math.SQRT1_2;
  if (radius) pfeil(s, 130, 90, 130 + c, 90 - c); else linie(s, 130 - c, 90 + c, 130 + c, 90 - c, 1.1, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  linie(s, 130 + c, 90 - c, 192, 28); linie(s, 192, 28, 250, 28); zahl(s, 222, 22, t);
};
const radius = (zwei: boolean) => (s: S) => {
  kante(s, 'M60,150 V40 H140 A80 80 0 0 1 220,120 V150 Z');
  const x = 140 + 80 * Math.SQRT1_2, y = 120 - 80 * Math.SQRT1_2;
  linie(s, 140, 120, x, y, 1.1, { 'marker-end': ref(s, 'D'), ...(zwei ? { 'marker-start': ref(s, 'D') } : {}) });
  linie(s, x, y, x + 24, y - 24); zahl(s, x + 46, y - 26, 'R20');
};
const loch = (t: string) => (s: S) => {
  kante(s, 'M30,20 H190 V150 H30 Z'); kreis(s, 110, 85, 34);
  const c = 34 * Math.SQRT1_2; linie(s, 110 - c, 85 + c, 110 + c, 85 - c, 1.1, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  linie(s, 110 + c, 85 - c, 214, 5); linie(s, 214, 5, 270, 5); zahl(s, 244, -1 + 24, t);
};
const platte = (s: S) => kante(s, 'M60,70 H250 V140 H60 Z');
/** Ecke eines Werkstücks gross: Grat (steht vor) oder Abtrag (fehlt). */
const eckeGross = (grat: boolean, t = '') => (s: S) => {
  if (grat) kante(s, 'M30,60 H190 Q200,58 208,40 Q214,58 210,72 V150 H30 Z');
  else { kante(s, 'M30,60 H176 L210,94 V150 H30 Z'); linie(s, 176, 60, 210, 60, 1.1, { 'stroke-dasharray': '6 4' }); linie(s, 210, 60, 210, 94, 1.1, { 'stroke-dasharray': '6 4' }); }
  if (t) zahl(s, 226, 50, t, { 'text-anchor': 'start' });
};

/** Masslinienbegrenzung gross, 200 Einheiten = h. */
const gross = (was: 'pfeil' | 'punkt' | 'kreis' | 'ueber' | 'winkel', t: string): Bild => bild(230, 'Masslinienbegrenzung vergrössert', (s) => {
  if (was === 'pfeil' || was === 'winkel') {
    linie(s, 340, 130, 600, 130, 3);
    s.append(el('path', { d: 'M140,130 L340,76.4 V183.6 Z', fill: was === 'winkel' ? '#cfd6de' : C.INK }));
    linie(s, 140, 70, 140, 215);
    if (was === 'pfeil') massW(s, 140, 340, 36, t, 124, 76);
    else { linie(s, 140, 130, 360, 71); linie(s, 140, 130, 360, 189); bogen(s, 140, 130, 150, -15, 15, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); zahl(s, 258, 137, t, { fill: C.INK, 'font-weight': 700 }); }
  } else if (was === 'ueber') {
    linie(s, 320, 215, 320, 40, 3); linie(s, 320, 150, 600, 150, 3);
    s.append(el('path', { d: 'M320,150 L460,112.5 V187.5 Z', fill: C.INK }));
    massS(s, 40, 150, 240, t, 316, 316); wort(s, 340, 60, 'Masshilfslinie'); wort(s, 500, 140, 'Masslinie');
  } else {
    const r = was === 'punkt' ? 50 : 80;
    linie(s, 60, 120, was === 'punkt' ? 580 : 320 - r, 120, 3); if (was === 'kreis') linie(s, 320 + r, 120, 580, 120, 3);
    s.append(el('circle', { cx: 320, cy: 120, r, fill: was === 'punkt' ? C.INK : '#fff', stroke: C.INK, 'stroke-width': 3 }));
    massW(s, 320 - r, 320 + r, 26, t, 120);
  }
});

/** Platte mit Senkung im Schnitt, gross: ⌀11 × 6 und ⌀6,6 durch. */
const stufenloch: Bild = bild(270, 'Gestuftes Loch im Schnitt', (s) => {
  const h = schraffur(s);
  kante(s, 'M120,90 H254 V150 H284 V230 H120 Z', h); kante(s, 'M520,90 H386 V150 H356 V230 H520 Z', h);
  for (const [a, b, y] of [[254, 386, 90], [254, 386, 150], [284, 356, 230]]) linie(s, a, y, b, y, 2.6);
  achse(s, 320, 72, 320, 246);
  massW(s, 254, 386, 46, '⌀11', 90); massW(s, 284, 356, 264, '⌀6,6', 230); massS(s, 90, 150, 80, '6', 254);
});
const lochgrund = (spitz: boolean) => (s: S) => {
  const h = schraffur(s);
  kante(s, spitz ? 'M50,30 H112 V104 L152,127 L192,104 V30 H254 V160 H50 Z' : 'M50,30 H112 V112 H192 V30 H254 V160 H50 Z', h);
  linie(s, 112, 30, 192, 30, 2.6); if (spitz) linie(s, 112, 104, 192, 104, 2.6); achse(s, 152, 14, 152, 144);
};

export const REGELN: SchrittMap = {
  bm1: (p) => {
    const b: Bild = () => B.hilfsmass(p.a, p.b), k = `(${p.a + p.b})`, xa = 110 + (420 * p.a) / (p.a + p.b);
    return E([
      [`Lies zuerst alle Masse. Die linke Stufe ist ${l(String(p.a))} lang, die rechte ${l(String(p.b))}. Damit ist die ganze Länge schon bestimmt.`, hebe(b, String(p.a), String(p.b))],
      [`a) Rechne nach: ${p.a} + ${p.b} = ${p.a + p.b}. Die dritte Zahl folgt aus den anderen zwei. Darum steht sie in runden Klammern: <b>Hilfsmass, nur zur Information</b>.`, hebe(b, k)],
      ['b) Die Werkstatt muss wissen, wie das Teil am Schluss aussieht. Die Zugabe plant sie selbst. Also zeigt die Zeichnung <b>die Masse des fertigen Teils</b>.', paar(
        { t: 'Rohteil', gut: false, z: (s) => { kante(s, 'M40,50 H264 V130 H40 Z', '#e3e6ea'); wort(s, 152, 96, 'mit Zugabe', { 'text-anchor': 'middle' }); } },
        { t: 'Fertigteil', gut: true, z: (s) => { kante(s, 'M50,60 H150 V84 H254 V124 H50 Z'); massW(s, 50, 254, 30, k.slice(1, -1), 60, 84); } }, 150)],
      [`c) Neben ${p.a} und ${p.b} steht kein «mm». Millimeter sind der Standard. Hinter der Zahl steht darum <b>keine Einheit</b>.`, strich(hebe(b, String(p.a), String(p.b)), [110, 85, xa, 85], [xa, 85, 530, 85])],
      ['d) Im Teil stören Masslinien die Kanten. Zieh Masshilfslinien heraus und setze die Masslinie <b>ausserhalb der Körperkanten</b>.', paar(
        { t: 'im Teil', gut: false, z: (s) => { platte(s); kreis(s, 100, 105, 14); linie(s, 60, 120, 250, 120, 1.1, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); zahl(s, 170, 114, '95'); } },
        { t: 'ausserhalb', gut: true, z: (s) => { platte(s); kreis(s, 100, 105, 14); massW(s, 60, 250, 34, '95', 70); } }, 150)],
      ['e) Die Masshilfslinien liegen fest, die Schrift auch. Verschieben kannst du nur die Pfeile: <b>Pfeile von aussen ansetzen</b>.', bild(170, 'Schmales Mass mit Pfeilen von aussen', (s) => { kante(s, 'M180,90 H300 V74 H322 V90 H460 V150 H180 Z'); massAussen(s, 300, 322, 40, '4', 74); })],
    ]);
  },
  bm2: () => {
    const b: Bild = () => B.formsymbole(), f = (i: number) => feld(b, [22 + i * 124, 20, 116, 190]);
    return E([
      ['Das Symbol steht vor der Zahl. Es sagt, <b>welche Form</b> gemeint ist. Die Zahl sagt nur, wie gross. Such also zu jedem Symbol die Form.', b],
      ['a) □ ist ein kleines Quadrat. Es steht für einen quadratischen Querschnitt. □17 heisst: <b>Vierkant mit 17 mm Seitenlänge</b>. Beide Seiten sind gleich.', bild(170, 'Vierkant 17', (s) => vierkant(s, '□17', 260, 40))],
      ['b) S steht für Kugel (sphärisch), ⌀ für Durchmesser. Zusammen: <b>Kugel mit 30 mm Durchmesser</b>. Der Kugelradius wäre SR15.', bild(170, 'Kugel mit Durchmesser', (s) => kugel(s, 'S⌀30'))],
      ['c) SW ist die Schlüsselweite. Der Schlüssel greift an zwei parallelen Flächen. SW19 ist also der <b>Abstand zweier Flächen: 19 mm</b>, nicht das Eckenmass.', bild(170, 'Sechskant mit Schlüsselweite', (s) => sechskant(s, 'SW19'))],
      ['d) Ein Radius geht vom Mittelpunkt bis zum Bogen. Gemessen wird am Bogen. Darum <b>ein Pfeil, am Kreisbogen</b>. Zwei Pfeile hat nur der Durchmesser.', paar({ t: 'zwei Pfeile', gut: false, z: radius(true) }, { t: 'ein Pfeil', gut: true, z: radius(false) }, 160)],
      ['e) Eine Zahl allein kann vieles heissen. Das ⌀ macht sie eindeutig. Es steht <b>immer, auch in der Kreisansicht</b>.', paar({ t: 'ohne ⌀', gut: false, z: loch('20') }, { t: 'mit ⌀', gut: true, z: loch('⌀20') }, 160)],
      ['Kontrolle: Lies jedes Mass laut als Form plus Grösse. «Radius 20», «Kugeldurchmesser 30», «Schlüsselweite 19». Klingt es komplett, stimmt das Symbol.', f(3)],
    ]);
  },
  bm3: (p) => {
    const b: Bild = () => B.faseSenkung(fmt(p.f), p.d), tf = `${fmt(p.f)} × 45°`, ts = `⌀${p.d} × 90°`;
    return E([
      ['Links ist eine Welle mit einer Fase. Rechts ist eine Platte mit einer Senkung. Beide Angaben haben den gleichen Bau: zuerst eine Länge, dann ein Winkel.', b],
      [`a) Vorn steht ${l(fmt(p.f))}, das sind mm. Hinten steht 45°, das ist der Winkel. Also: <b>Fasenbreite ${fmt(p.f)} mm unter 45°</b>.`, hebe(b, tf)],
      ['Vergrössert siehst du es genau. Bei 45° ist die Fase in beide Richtungen gleich gross. Darum reicht eine einzige Breite.', faseGross(45, fmt(p.f))],
      [`b) Vor der ${p.d} steht ⌀, also ein Durchmesser. Bemasst ist der grosse Kreis an der Oberfläche. 90° ist der ganze Kegelwinkel: <b>Senkung aussen ⌀${p.d}, Winkel 90°</b>.`, strich(hebe(b, ts), [434, 110, 526, 110])],
      ['c) Bei 30° sind die zwei Seiten der Fase verschieden lang. «Breite × 30°» wäre nicht eindeutig. Darum bemasst du <b>Breite und Winkel getrennt</b>.', faseGross(30, fmt(p.f))],
    ]);
  },
  bm4: (p) => {
    const g = `+${fmt(p.gp)}`, m1 = `−${fmt(p.m1)}`, m2 = `−${fmt(p.m2)}`, b: Bild = () => B.kanten(g, [m1, m2]);
    return E([
      ['Schau zuerst nur auf das <b>Vorzeichen</b>. Plus: Es darf mehr Werkstoff da sein. Minus: Es muss Werkstoff weg.', paar({ t: 'plus: Grat', z: eckeGross(true, '+') }, { t: 'minus: Abtrag', z: eckeGross(false, '−') }, 160)],
      [`a) An Kante 1 steht ${g}. Plus heisst: Ein kleiner Überstand ist erlaubt. Die Zahl ist die Grenze: <b>Grat bis ${fmt(p.gp)} mm erlaubt</b>.`, hebe(b, g)],
      [`b) An Kante 2 stehen zwei Zahlen mit Minus. Minus heisst: kein Grat, Werkstoff weg. Zwei Zahlen sind ein Bereich.`, hebe(b, m1, m2)],
      [`Die Kante muss zwischen den zwei gestrichelten Grenzen liegen. Also: <b>gratfrei, Abtrag ${fmt(p.m1)} bis ${fmt(p.m2)} mm</b>.`, bild(230, 'Abtrag zwischen zwei Grenzen', (s) => {
        const k = 200, c = 450, x1 = p.m1 * k, x2 = p.m2 * k, xm = (x1 + x2) / 2, st = { 'stroke-dasharray': '7 4', stroke: C.L };
        kante(s, `M170,80 H${c - xm} L${c},${80 + xm} V220 H170 Z`);
        linie(s, c - x1, 80, c, 80 + x1, 1.8, st); linie(s, c - x2, 80, c, 80 + x2, 1.8, st); linie(s, c - xm, 80, c, 80); linie(s, c, 80, c, 80 + xm);
        massW(s, c - x2, c, 30, fmt(p.m2), 80); zahl(s, c + 12, 80 + x1 + 6, m1, { 'text-anchor': 'start' }); zahl(s, c + 12, 80 + x2 + 6, m2, { 'text-anchor': 'start' });
      })],
      ['c) Ein Grat entsteht dort, wo eine Schneide Werkstoff wegdrückt oder abreisst. Das passiert beim <b>Fräsen, Bohren, Stanzen</b>. Schleifen und Bürsten nehmen ihn wieder weg.', paar(
        { t: 'gebohrt: Grat', z: (s) => { const h = schraffur(s); kante(s, 'M30,40 H110 V110 L104,124 L98,110 H30 Z', h); kante(s, 'M274,40 H190 V110 L196,124 L202,110 H274 Z', h); linie(s, 110, 40, 190, 40, 2.6); linie(s, 110, 110, 190, 110, 2.6); achse(s, 150, 24, 150, 136); } },
        { t: 'entgratet', z: (s) => { const h = schraffur(s); kante(s, 'M30,40 H110 V102 L102,110 H30 Z', h); kante(s, 'M274,40 H190 V102 L198,110 H274 Z', h); linie(s, 110, 40, 190, 40, 2.6); linie(s, 110, 102, 190, 102, 2.6); linie(s, 102, 110, 198, 110, 2.6); achse(s, 150, 24, 150, 136); } }, 150)],
    ]);
  },
  bm22: (p) => {
    const b: Bild = () => B.begrenzungen(), h = p.h, d = h / 10;
    return E([
      [gegGes(`h = ${fmt(h)} mm (Schrifthöhe), d = ${fmt(d)} mm (Linienbreite)`, 'Pfeillänge, Punkt, Ursprungskreis, Überstand, Pfeilwinkel'), b],
      ['Pfeil, Punkt und Kreis gehören zur Masszahl. Darum richten sie sich nach der <b>Schrifthöhe h</b>. Der Überstand gehört zur Linie. Er richtet sich nach <b>d</b>.', dazu(b, (s) => [[60, 84], [124, 232], [380, 232]].forEach(([x, y]) => s.append(el('circle', { cx: x, cy: y, r: y > 200 && x < 200 ? 6 : 11, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 }))))],
      [`a) Der Pfeil ist genau so lang wie die Zahl hoch ist: ${eq(`l = h = ${l(`${fmt(h)} mm`)}`)}`, gross('pfeil', `h = ${fmt(h)}`)],
      [`b) Der Punkt ist halb so gross. ${eq(`0,5 · ${fmt(h)} = ${l(`${fmt(0.5 * h, 2)} mm`)}`)}`, gross('punkt', `⌀ ${fmt(0.5 * h, 2)}`)],
      [`c) Der Kreis am Ursprung muss offen und sichtbar bleiben. Er ist grösser als der Punkt. ${eq(`0,8 · ${fmt(h)} = ${l(`${fmt(0.8 * h, 2)} mm`)}`)}`, gross('kreis', `⌀ ${fmt(0.8 * h, 2)}`)],
      [`d) Die Masshilfslinie geht etwas über die Masslinie hinaus. Hier zählt die Linienbreite: ${eq(`8 · ${fmt(d)} = ${l(`${fmt(8 * d, 2)} mm`)}`)}`, gross('ueber', fmt(8 * d, 2))],
      ['e) Die Pfeilspitze öffnet sich um 15° nach oben und 15° nach unten. Zusammen sind das <b>30°</b>.', gross('winkel', '30°')],
      [`Kontrolle: Ordne nach Grösse. Pfeil ${fmt(h)} mm, Kreis ${fmt(0.8 * h, 2)} mm, Punkt ${fmt(0.5 * h, 2)} mm. Der Pfeil ist am längsten, der Punkt am kleinsten.`, mitZeilen(b, [`Pfeil ${fmt(h)} · Kreis ${fmt(0.8 * h, 2)} · Punkt ${fmt(0.5 * h, 2)} mm`], { resultat: true })],
    ]);
  },
  bm23: () => {
    const b: Bild = () => B.lesbarkeit();
    const dreh = (t: string) => (s: S) => { kante(s, 'M170,30 H270 V140 H170 Z'); massS(s, 30, 140, 120, t, 170); };
    return E([
      ['Eine Zeichnung liest man nur von zwei Seiten: von unten und von rechts. Prüf damit jede Zahl.', b],
      ['a) Die 66 steht senkrecht. Stell dich rechts neben das Blatt, dann liest du sie normal. Also liest man sie <b>von rechts</b>.', nr(hebe(b, '66.'), 1)],
      ['b) 66 auf dem Kopf sieht aus wie 99. Der Punkt zeigt, wo unten ist. Er steht da, <b>damit man sie nicht als 99 liest</b>.', paar({ t: 'unklar: 66 oder 99?', gut: false, z: dreh('66') }, { t: 'klar: 66', gut: true, z: dreh('66.') }, 156)],
      ['c) Bei Nr. 2 hat die 3 keinen Platz zwischen den Linien. Kleiner schreiben darf man nicht. Sie steht darum <b>über der verlängerten Masslinie</b>.', strich(nr(b, 2), [432, 60, 500, 60])],
      ['d) In der Mitte läuft die Mittellinie durch. Keine Linie darf eine Zahl kreuzen. Die 120 rückt zur Seite, <b>damit sie die Mittellinie nicht kreuzt</b>.', strich(nr(hebe(b, '120'), 3), [320, 212, 320, 270])],
      ['e) Zahlen müssen auch auf einer verkleinerten Kopie lesbar sein. Das Tabellenbuch verlangt mindestens <b>3,5 mm</b> Höhe. 2,5 mm ist zu klein.', paar(
        { t: '2,5 mm hoch', gut: false, z: (s) => { kante(s, 'M50,100 H250 V140 H50 Z'); massW(s, 50, 250, 70, '', 100); zahl(s, 150, 62, '120', { 'font-size': 18 }); } },
        { t: '3,5 mm hoch', gut: true, z: (s) => { kante(s, 'M50,100 H250 V140 H50 Z'); massW(s, 50, 250, 70, '', 100); zahl(s, 150, 62, '120', { 'font-size': 25 }); } }, 150)],
      ['f) Stehen alle Zahlen genau übereinander, verwechselt man sie leicht. Setz sie <b>versetzt untereinander</b>. Dann gehört jede Zahl klar zu ihrer Linie.', paar(...([false, true] as const).map((gut) => ({ t: gut ? 'versetzt' : 'übereinander', gut, z: (s: S) => {
        kante(s, 'M40,120 H264 V150 H40 Z');
        [30, 60, 90].forEach((y, i) => { massW(s, 40, 264, y, '', 120); zahl(s, gut ? 110 + i * 45 : 152, y - 5, ['80', '70', '60'][i], { 'font-size': 18 }); });
      } })) as [Parameters<typeof paar>[0], Parameters<typeof paar>[1]], 160)],
    ]);
  },
  bm24: (p) => {
    const b: Bild = () => B.symbole2(p.r, p.bo, fmt(p.t), p.q);
    return E([
      ['Zerlege jedes Mass: Das Symbol sagt, <b>was</b> gemessen ist. Die Zahl sagt, <b>wie gross</b> es ist.', b],
      [`a) S heisst Kugel, R heisst Radius. Das Ende vom Zapfen ist ein Stück einer Kugel. SR${p.r} ist der <b>Kugelradius ${p.r} mm</b>.`, nr(hebe(b, `SR${p.r}`), 1)],
      [`b) Vor der ${p.bo} steht ein kleiner Bogen. Auch die Masslinie ist gebogen. Gemessen ist der Weg entlang der Rundung: <b>Bogenlänge ${p.bo} mm</b>.`, nr(hebe(b, String(p.bo)), 2)],
      [`c) Vom Blech gibt es nur eine Ansicht. Die Dicke sieht man nicht. Darum steht sie als Text: t=${fmt(p.t)} heisst <b>Dicke ${fmt(p.t)} mm</b>.`, nr(hebe(b, `t=${fmt(p.t)}`), 3)],
      [`d) □ steht für das Quadrat. Nur eine Seite ist bemasst. Das reicht, denn ${p.q} ist die <b>Seitenlänge und gilt für beide Seiten</b>.`, nr(hebe(b, `□${p.q}`), 4)],
      ['e) Vergleiche alle vier Masse. Das Symbol steht jedes Mal zuerst, <b>unmittelbar vor der Masszahl</b>. So weisst du die Form, bevor du die Grösse liest.', hebe(b, `SR${p.r}`, `t=${fmt(p.t)}`, `□${p.q}`)],
    ]);
  },
  bm29: () => {
    const b: Bild = () => B.lochVereinfacht();
    return E([
      ['Hier ist kein Loch richtig gezeichnet. Kreuz oder Mittellinie sagen <b>wo</b>. Der Text an der Hinweislinie sagt <b>was</b>.', b],
      ['a) Nr. 1 hat zwei Zeilen, also zwei Stufen. Der Bohrer sieht von aussen zuerst die grosse Stufe. Darum steht der <b>grösste Durchmesser zuerst</b>.', nr(hebe(b, '⌀11 × 6', '⌀6,6'), 1)],
      ['b) Im Schnitt siehst du beide Stufen. Die 6 hinter dem × ist eine Länge nach unten: <b>Tiefe der Senkung 6 mm</b>. Eine Anzahl stünde vor dem ⌀.', stufenloch],
      ['c) Bei ⌀10H7 steht keine Tiefe. Es gibt nichts, wo der Bohrer anhalten soll. Also ist das Loch <b>durch das ganze Teil gebohrt</b>.', nr(hebe(b, '⌀10H7'), 2)],
      ['d) Von oben ist jedes Loch nur ein Kreuz. Es ersetzt die sichtbaren Kanten vom Kreis. Darum ist es breit: <b>Kreuz aus breiten Volllinien</b>.', ring(ring(b, 90, 170, 22), 220, 230, 22)],
      ['e) Von der Seite bleibt nur die Achse vom Loch übrig. Achsen zeichnet man als <b>schmale Strichpunktlinie</b>.', strich(nr(b, 3), [495, 114, 495, 216])],
      ['f) Bei einem Gewindeloch gibt es zwei Tiefen. Das Gewinde ist kürzer, das Bohrloch tiefer. Man schreibt <b>Gewindelänge / Bohrlochtiefe</b>, hier 16 und 22.', hebe(() => B.lochAngaben({ m: 8, l: 16, t: 22, D: 12, d: 10, ml: 8, ll: 12 }, true), 'M8 × 16/22')],
      ['g) Denk an die Form vom Buchstaben. V läuft spitz zu wie der Bohrer. U ist unten breit: <b>flacher Lochgrund</b>.', paar({ t: 'V: Bohrerspitze', z: lochgrund(true) }, { t: 'U: flach', z: lochgrund(false) }, 172)],
    ]);
  },
  bm32: (p) => {
    const b: Bild = () => B.lochAngaben(p), v: Bild = () => B.lochAngaben(p, true), k = 3.2, yo = 120, c = (p.D - p.d) / 2;
    const t1 = `M${p.m} × ${p.l}/${p.t}`, t2 = `⌀${p.D} × 90°`, t3 = `M${p.ml}-LH × ${p.ll}`;
    const r1 = (p.m / 2) * k, tief = (s: S, y: number) => s.append(el('line', { x1: 110 + r1 + 16, y1: yo, x2: 110 + r1 + 16, y2: yo + y * k, stroke: '#e0b400', 'stroke-width': 7, opacity: 0.8 }));
    return E([
      [gegGes(`Platte 40 mm dick, Angaben ${t1}, ${t2} mit ⌀${p.d}H7, ${t3}`, 'Tiefen und Bedeutung der Angaben'), b],
      [`a) Nr. 1: Vorn steht das Gewinde M${p.m}. Nach dem × kommt zuerst das Gewinde, denn das ist wichtig: Gewindelänge ${l(`${p.l} mm`)}.`, dazu(nr(hebe(v, t1), 1), (s) => tief(s, p.l))],
      [`b) Nach dem Schrägstrich steht, wie tief gebohrt wird: ${l(`${p.t} mm`)}. Der Gewindebohrer braucht unten Platz. Darum ist diese Zahl immer grösser.`, dazu(nr(hebe(v, t1), 1), (s) => tief(s, p.t))],
      [`c) Nr. 2: Die Senkung ist oben ⌀${p.D} und unten ⌀${p.d}. Der Unterschied verteilt sich auf <b>zwei</b> Seiten. Darum wird durch 2 geteilt.`, ring(nr(hebe(v, t2, `⌀${p.d}H7`), 2), 300, yo + 4, 34, 20)],
      [`90° in der Spitze heisst: Jede Wand steht unter 45°. Dann ist die Tiefe gleich gross wie die Breite. ${eq(`(${p.D} − ${p.d}) : 2 = ${l(`${fmt(c)} mm`)}`)}`, mitZeilen(faseGross(45, fmt(c)), [`Tiefe = (${p.D} − ${p.d}) : 2 = ${fmt(c)} mm`], { resultat: true })],
      [`d) Nr. 3: Hier steht nur ${p.ll}, das ist die Gewindelänge. Der Schrägstrich fehlt. Ohne Tiefe wird gebohrt bis zum Ende: <b>durch die ganze Platte</b>.`, dazu(nr(hebe(v, t3), 3), (s) => s.append(el('line', { x1: 490, y1: yo, x2: 490, y2: yo + 40 * k, stroke: '#e0b400', 'stroke-width': 7, opacity: 0.6 })))],
      ['e) LH kommt vom englischen «left hand», linke Hand. Es ist ein <b>Linksgewinde</b>. Ohne Zusatz ist ein Gewinde immer rechts.', nr(hebe(b, t3), 3)],
      [`Kontrolle: Gewinde ${p.l} mm, Bohrloch ${p.t} mm, Platte 40 mm. ${p.l} &lt; ${p.t} &lt; 40. Das Loch Nr. 1 ist also ein Sackloch.`, v],
    ]);
  },
  bm30: (p) => {
    const b: Bild = () => B.hinweisBereich(p.a, p.l);
    return E([
      ['Schau bei jeder Hinweislinie auf ihr Ende am Teil. Das Zeichen dort sagt, <b>was gemeint ist</b>: Kante, Fläche oder Linie.', ring(ring(ring(b, 470, 186, 14), 180, 182, 14), 380, 160, 14)],
      ['a) Linie 1 trifft die rechte Stirnkante. Sie zeigt also von aussen auf eine Kante. Dafür nimmt man den Pfeil, weil sie <b>auf eine Körperkante zeigt</b>.', strich(nr(b, 1), [470, 122, 470, 198])],
      ['b) Linie 2 endet mitten im Teil. Dort ist keine Kante. Der Punkt sagt: Gemeint ist die Fläche. Sie endet so, weil sie <b>in eine Fläche zeigt</b>.', feld(nr(b, 2), [82, 122, 386, 76])],
      ['c) Linie 3 endet genau auf der Mittellinie. Ein Pfeil oder Punkt wäre dort falsch. Sie endet ohne Zeichen, weil sie <b>auf eine andere Linie zeigt</b>.', strich(nr(b, 3), [66, 160, 484, 160])],
      [`d) Linie 4 ist breit und liegt neben der Oberfläche. Sie grenzt ein Stück ab: Es beginnt bei ${p.a} mm und ist ${p.l} mm lang. Das ist ein <b>Bereich mit besonderer Anforderung</b>.`, hebe(strich(nr(b, 4), [262, 110, 398, 110]), String(p.a), String(p.l))],
      ['e) Die Mittellinie zeigt: Das Teil ist rund. Was oben gilt, gilt rundherum. Darum: <b>Drehteil, eine Seite genügt</b>.', strich(nr(b, 4), [262, 110, 398, 110], [66, 160, 484, 160])],
      ['f) Von vorn siehst du die Höhe. Dort steht eine offene Spitze mit 90°. Von oben siehst du keine Höhe. Dort steht das Zeichen auf der Fläche: <b>ein Kreuz ×</b>.', paar(
        { t: 'Vorderansicht', z: (s) => { kante(s, 'M40,90 H200 V145 H40 Z'); linie(s, 200, 90, 280, 90); linie(s, 225, 90, 211, 76, 1.4); linie(s, 225, 90, 239, 76, 1.4); linie(s, 225, 90, 225, 54); linie(s, 225, 54, 280, 54); zahl(s, 254, 48, '+20'); } },
        { t: 'Draufsicht', z: (s) => { kante(s, 'M60,40 H240 V145 H60 Z'); linie(s, 116, 86, 130, 100, 1.8); linie(s, 130, 86, 116, 100, 1.8); zahl(s, 164, 99, '+20'); } }, 156)],
      ['g) Läuft die Hinweislinie wie die Schraffur, sieht man sie nicht. Leg sie <b>schräg, anders als die Schraffur</b>.', paar(...([false, true] as const).map((gut) => ({ t: gut ? 'andere Richtung' : 'gleich wie Schraffur', gut, z: (s: S) => {
        kante(s, 'M40,70 H190 V150 H40 Z', schraffur(s)); s.append(el('circle', { cx: 116, cy: 116, r: 4, fill: C.INK }));
        if (gut) { linie(s, 116, 116, 156, 30, 1.6); linie(s, 156, 30, 230, 30, 1.6); } else { linie(s, 116, 116, 202, 30, 1.6); linie(s, 202, 30, 270, 30, 1.6); }
      } })) as [Parameters<typeof paar>[0], Parameters<typeof paar>[1]], 160)],
    ]);
  },
};
