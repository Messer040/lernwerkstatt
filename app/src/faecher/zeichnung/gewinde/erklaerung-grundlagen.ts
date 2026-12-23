// Bild-Erklärung Karte «Gewindearten und Gewindemasse»: gw35–gw46.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el } from '../../../core/draw/svg';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder-mw';
import { FEIN_MASSE, REGEL_MASSE, ROHR_G, gewindeMasse, steigungAusZoll, steigungsWinkel } from './daten';
import { bild, flanke, gelb, gelbFeld, mitte, ring, schief, schraffur, tab, text, weg, wort } from './erklaerung-bilder';

const R1 = { resultat: true }, f2 = (x: number) => fmt(x, 2);
const AF = (i: number) => String.fromCharCode(65 + i);

/** Wo die Gewindemasse im Bild «Bezeichnungen» liegen: Linie und Erklärung. */
const Y0 = 70 + 0.54 * 54, YF = Y0 - 0.27 * 54;
const ORT: Record<B.Mass, [(b: Bild) => Bild, string]> = {
  d: [(b) => gelb(b, [106, 70, 576, 70]), 'Die Linie läuft ganz aussen über die Spitzen. Das ist der grösste Durchmesser, der <b>Nenndurchmesser d</b>. Er steht nach dem M.'],
  d2: [(b) => gelb(b, [80, YF, 526, YF]), 'Die Linie geht mitten durch die Flanken. Dort sind Zahn und Lücke gleich breit. Das ist der <b>Flankendurchmesser d₂</b>.'],
  d3: [(b) => gelb(b, [80, Y0, 476, Y0]), 'Die Linie liegt am Grund der Lücken. So dick ist der Bolzen noch ohne Zähne: <b>Kerndurchmesser d₃</b>.'],
  P: [(b) => gelb(b, [211.6, 42, 265.6, 42]), 'Das Mass geht von einer Spitze zur nächsten, längs zur Achse. So weit kommt die Mutter bei einer Umdrehung: <b>Steigung P</b>.'],
  h3: [(b) => gelb(b, [54, 70, 54, Y0]), 'Das Mass geht von der Spitze bis zum Grund, quer zur Achse. So tief ist die Lücke: <b>Gewindetiefe h₃</b>.'],
  winkel: [(b) => gelb(b, [272, 70, 257, 44], [320, 70, 335, 44]), 'Die zwei schrägen Linien verlängern die Flanken einer Lücke. Dazwischen liegt der <b>Flankenwinkel</b>, beim M-Gewinde 60°.'],
};

type G = { bez: string; art: B.ProfilArt; name: string; w: number; P: number; k: string };
/** Gleiche Zeilen wie in der Aufgabe gw42 (dort nicht exportiert). */
const zeilen = (d: number): G[] => {
  const tr = ({ 12: 3, 16: 4, 20: 4, 24: 5 } as Record<number, number>)[d], fein = d === 24 ? 2 : 1.5, rd = d === 12 ? 10 : 8;
  return [
    { bez: `M${d}`, art: 'M', name: 'Metrisches ISO-Regelgewinde', w: 60, P: REGEL_MASSE[d].P, k: 'M ohne weitere Zahl heisst Regelgewinde' },
    { bez: `M${d}×${fmt(fein)}`, art: 'MF', name: 'Metrisches ISO-Feingewinde', w: 60, P: fein, k: 'M mit einer Zahl nach dem × heisst Feingewinde' },
    { bez: `Tr${d}×${tr}`, art: 'Tr', name: 'Metrisches ISO-Trapezgewinde', w: 30, P: tr, k: 'Tr steht für Trapez' },
    { bez: `S${d}×${tr}`, art: 'S', name: 'Metrisches Sägengewinde', w: 33, P: tr, k: 'S steht für Säge' },
    { bez: `Rd${d}×1/${rd}`, art: 'Rd', name: 'Rundgewinde', w: 30, P: steigungAusZoll(rd), k: 'Rd steht für rund' },
  ];
};
const PROFIL_FORM: Record<B.ProfilArt, string> = {
  M: 'spitze Zähne mit 60°, eher grob', MF: 'spitze Zähne mit 60°, aber eng beieinander', Tr: 'Zähne wie ein Trapez, beide Seiten gleich schräg', S: 'Zähne wie eine Säge, eine Seite fast senkrecht', Rd: 'runde Zähne ohne Ecken', G: '',
};

const pedale = (o: { loesung?: boolean } = {}): Bild => () => B.pedale(o);
/** Pedalachse im Gewindeloch, Spiel übertrieben, je von aussen gesehen. Die Druckstelle wandert, die Achse rollt gegenläufig ab (Präzession). */
const abrollen = (nur?: 'links'): Bild => bild(290, 'Pedalachse rollt im Gewindeloch ab', (s) => {
  const cy = 146, R = 80, r = 60, ym = cy + R - r;
  const bogen = (cx: number, y: number, q: number, a0: number, a1: number, farbe: string, m: string) => {
    const p = (a: number) => [cx + q * Math.cos((a * Math.PI) / 180), y + q * Math.sin((a * Math.PI) / 180)];
    const [xa, ya] = p(a0), [xe, ye] = p(a1);
    s.append(el('path', { d: `M${xa},${ya} A${q},${q} 0 0 ${a1 > a0 ? 1 : 0} ${xe},${ye}`, fill: 'none', stroke: farbe, 'stroke-width': 3, 'marker-end': `url(#${s.getAttribute('data-mid')}${m})` }));
  };
  for (const [cx, links] of [[165, true], [475, false]] as const) {
    if (nur && !links) continue;
    s.append(el('rect', { x: cx - 118, y: 38, width: 236, height: 206, rx: 10, fill: '#c9ced6', stroke: C.INK, 'stroke-width': 2.2 }));
    s.append(el('circle', { cx, cy, r: R, fill: '#fff', stroke: C.INK, 'stroke-width': 2.2 }), el('circle', { cx, cy: ym, r, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2.2 }));
    s.append(el('circle', { cx, cy: cy + R, r: 7, fill: C.F }));
    // rechts wandert die Druckstelle gegen, die Achse dreht im Uhrzeigersinn; links umgekehrt
    if (links) { bogen(cx, cy, R + 14, 105, 165, C.F, 'F'); bogen(cx, ym, 40, -30, -150, C.V, 'V'); } else { bogen(cx, cy, R + 14, 75, 15, C.F, 'F'); bogen(cx, ym, 40, -150, -30, C.V, 'V'); }
    wort(s, cx, ym + 12, 'Achse', mitte);
    wort(s, cx, 24, links ? 'linkes Pedal' : 'rechtes Pedal', { ...mitte, 'font-weight': 700 });
  }
  wort(s, nur ? 200 : 320, 272, 'von aussen gesehen, Spiel stark übertrieben', { ...mitte, fill: C.GRAU });
});
/** Schrauben mit Rechts- und Linksgewinde: Gänge steigen verschieden an. */
export const drehsinnBild = (nur?: 'links'): Bild => bild(230, 'Rechtsgewinde und Linksgewinde', (s) => {
  for (const [x, r] of [[170, true], [470, false]] as const) {
    if (nur && r) continue;
    const id = `${s.getAttribute('data-mid')}dg${x}`;
    s.append(el('defs', {}, el('clipPath', { id }, el('rect', { x: x - 38, y: 60, width: 76, height: 120 }))));
    s.append(el('rect', { x: x - 38, y: 60, width: 76, height: 120, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2.4 }));
    const g = el('g', { 'clip-path': `url(#${id})` });
    for (let y = 40; y < 220; y += 20) g.append(el('line', { x1: x - 38, y1: r ? y + 9 : y - 9, x2: x + 38, y2: r ? y - 9 : y + 9, stroke: C.V, 'stroke-width': 3 }));
    s.append(g, el('rect', { x: x - 38, y: 60, width: 76, height: 120, fill: 'none', stroke: C.INK, 'stroke-width': 2.4 }));
    s.append(el('rect', { x: x - 58, y: 34, width: 116, height: 26, fill: '#dfe3e8', stroke: C.INK, 'stroke-width': 2.4 }));
    wort(s, x, 22, r ? 'rechtsgängig (normal)' : 'linksgängig: LH', { ...mitte, 'font-weight': 700 });
    wort(s, x, 208, r ? 'Gänge steigen nach rechts' : 'Gänge steigen nach links', mitte);
  }
});
/** Zahn von Schraube (unten) und Mutter (oben) im Eingriff: Spiel an Spitze und Grund, Berührung an den Flanken. */
const eingriff = (zeig: 'flanke' | 'spiel'): Bild => bild(250, 'Schraube und Mutter im Eingriff', (s) => {
  const p = 150, h1 = schraffur(s), h2 = schraffur(s, -45), x0 = 60;
  const u = (y: number) => (150 - y) * Math.tan(Math.PI / 6); // Lage der Flanke auf Höhe y
  let sch = 'M60,220 V185', mu = 'M60,30 V172', fl = '';
  const ys = 95, yg = 185, yG = 80, ySp = 172; // Schraube: Spitze ys, Grund yg. Mutter: Grund yG, Spitze ySp
  for (let i = 0; i < 3; i++) {
    const m = x0 + p * (i + 0.5) + 15, b = p / 4; // Zahnmitte der Schraube, halbe Breite auf Höhe 150
    const L = (y: number) => m - b + u(y), R = (y: number) => m + b - u(y);
    sch += ` L${L(yg)},${yg} L${L(ys)},${ys} L${R(ys)},${ys} L${R(yg)},${yg}`;
    mu += ` L${L(ySp)},${ySp} L${L(yG)},${yG} L${R(yG)},${yG} L${R(ySp)},${ySp}`;
    fl += `M${L(ySp)},${ySp} L${L(ys)},${ys} M${R(ys)},${ys} L${R(ySp)},${ySp} `;
  }
  s.append(el('path', { d: `${mu} L540,${ySp} V30 Z`, fill: h2, stroke: C.INK, 'stroke-width': 2 }), el('path', { d: `${sch} L540,${yg} V220 Z`, fill: h1, stroke: C.INK, 'stroke-width': 2 }));
  if (zeig === 'flanke') s.append(el('path', { d: fl, stroke: '#ffd84d', 'stroke-width': 11, fill: 'none', style: 'mix-blend-mode:multiply' }));
  else for (let i = 0; i < 3; i++) for (const [x, y] of [[x0 + p * (i + 0.5) + 15, 88], ...(i < 2 ? [[x0 + p * (i + 1) + 15, 179]] : [])]) s.append(el('ellipse', { cx: x, cy: y, rx: 32, ry: 14, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 }));
  wort(s, 550, 60, 'Mutter', { fill: C.INK }); wort(s, 550, 212, 'Schraube', { fill: C.INK });
});

/** Aussen- und Innengewinde an einem Rohr, Kegel übertrieben, auch für gw58. */
export const paarung = (kegel: boolean): Bild => bild(230, kegel ? 'R in Rp' : 'G in G mit Dichtung', (s) => {
  const h1 = schraffur(s), h2 = schraffur(s, -45), k = kegel ? 4 : 0, spiel = kegel ? 0 : 5;
  for (const v of [-1, 1]) {
    const y = (r: number) => 115 + v * r;
    s.append(el('path', { d: `M330,${y(90)} H560 V${y(48 + spiel)} H330 Z`, fill: h1, stroke: C.INK, 'stroke-width': 2.2 }));
    s.append(el('path', { d: kegel ? `M90,${y(52)} H330 L470,${y(48 - k)} V${y(26)} H90 Z` : `M90,${y(48)} H470 V${y(26)} H90 Z`, fill: h2, stroke: C.INK, 'stroke-width': 2.2 }));
    if (kegel) s.append(el('rect', { x: 326, y: Math.min(y(62), y(38)), width: 66, height: 24, fill: '#ffe98a', style: 'mix-blend-mode:multiply' }));
    else { s.append(el('rect', { x: 300, y: Math.min(y(48), y(90)), width: 30, height: 42, fill: C.M, stroke: C.INK, 'stroke-width': 1.6 })); s.append(el('path', { d: `M276,${y(48)} H300 V${y(90)} H276 Z`, fill: h2, stroke: C.INK, 'stroke-width': 2.2 })); }
  }
  wort(s, 180, 122, kegel ? 'R (kegelig)' : 'G', { ...mitte, 'font-weight': 700 }); wort(s, 585, 122, kegel ? 'Rp' : 'G', { ...mitte, 'font-weight': 700 });
  if (!kegel) wort(s, 180, 30, 'grün: Flachdichtung', { ...mitte, fill: C.M });
});

export const GRUNDLAGEN: SchrittMap = {
  gw35: (p) => {
    const g = REGEL_MASSE[p.d], U = f2(Math.PI * g.d2), P = fmt(g.P), d2 = f2(g.d2), tan = fmt(g.P / (Math.PI * g.d2), 4), a = f2(steigungsWinkel(g.P, g.d2));
    const b: Bild = () => B.schraubenlinie(), v: Bild = () => B.schraubenlinie({ P, U: `π · d₂ = ${U}`, alpha: 'α' });
    return E([
      [gegGes(`M${p.d}, P = ${P} mm, d₂ = ${d2} mm (Tabellenwert)`, 'abgewickelter Umfang und Steigungswinkel α'), b],
      ['Wickle ein schräges Papier um einen Stift. Seine Kante wird zur Schraubenlinie. Wickelst du es ab, liegt wieder ein rechtwinkliges Dreieck da.', gelb(b, [260, 230, 560, 120])],
      ['Unten liegt eine ganze Umdrehung, also der Umfang. Senkrecht steht der Weg nach oben, also die Steigung P. Der Winkel dazwischen ist α.', hebe(gelb(b, [260, 230, 560, 230], [560, 230, 560, 120]), 'α')],
      [`a) Umfang am Flankendurchmesser, dort tragen die Flanken: ${eq(`π · ${d2} mm = ${l(`${U} mm`)}`)}`, mitZeilen(gelb(v, [260, 230, 560, 230]), [`π · ${d2} = ${U} mm`], R1)],
      [`b) Tangens = Gegenkathete durch Ankathete. Gegenüber von α liegt P: ${eq(`tan α = ${P} : ${U} = ${tan}`)}`, mitZeilen(gelb(v, [560, 230, 560, 120]), ['tan α = P : (π · d₂)', `tan α = ${P} : ${U} = ${tan}`])],
      [`Den Winkel holst du mit tan⁻¹: ${eq(`α = tan⁻¹(${tan}) = <b>${a}°</b>`)}`, mitZeilen(v, [`α = ${a}°`], R1)],
      [`Kontrolle: ${a}° ist sehr flach. Das passt zur Befestigungsschraube. Sie hält durch Reibung von selbst. Kommt fast 90° heraus, hast du den Bruch verkehrt.`, schief(5)],
    ]);
  },
  gw36: (p) => {
    const z = p.z as B.Mass[], b: Bild = () => B.bezeichnungen({ zeichen: z });
    return E([
      ['Folge jedem Mass bis zu seinen Enden. Geht es bis zur Achse, ist es ein Durchmesser. Bleibt es bei einem Zahn, ist es P, h₃ oder der Winkel.', b],
      ...(p.f as number[]).map((i, j): [string, Bild] => [`${'abc'[j]}) Buchstabe ${AF(i)}: ${ORT[z[i]][1]}`, hebe(ORT[z[i]][0](b), AF(i))]),
      ['Nicht verwechseln: Von aussen nach innen kommen d, d₂ und d₃. Je grösser die kleine Zahl, desto weiter innen.', gelb(() => B.bezeichnungen(), [106, 70, 576, 70], [80, YF, 526, YF], [80, Y0, 476, Y0])],
    ]);
  },
  gw37: (p) => {
    const P = REGEL_MASSE[p.d].P, g = gewindeMasse(p.d, P), t = REGEL_MASSE[p.d], b: Bild = () => B.bezeichnungen(), Pt = fmt(P);
    const teil = (k: number, n: number) => fmt(k * P, n);
    return E([
      [gegGes(`M${p.d}, also d = ${p.d} mm, P = ${Pt} mm`, 'd₂, d₃ und h₃'), b],
      ['Alle drei Masse hängen an der Steigung. Grosse Steigung heisst grosse Zähne. Von d ziehst du also immer ein Stück ab, das zu P passt.', hebe(ORT.P[0](b), 'P')],
      [`a) Der Flankendurchmesser liegt in der Mitte der Zähne: ${eq(`${p.d} − 0,6495 · ${Pt} = ${p.d} − ${teil(0.6495, 3)} = ${l(`${f2(g.d2)} mm`)}`)}`, mitZeilen(hebe(ORT.d2[0](b), 'd₂'), [`d₂ = ${p.d} − ${teil(0.6495, 3)} = ${f2(g.d2)} mm`], R1)],
      [`b) Der Kerndurchmesser liegt am Grund. Es fällt fast doppelt so viel weg: ${eq(`${p.d} − 1,2269 · ${Pt} = ${p.d} − ${teil(1.2269, 3)} = ${l(`${f2(g.d3)} mm`)}`)}`, mitZeilen(hebe(ORT.d3[0](b), 'd₃'), [`d₃ = ${p.d} − ${teil(1.2269, 3)} = ${f2(g.d3)} mm`], R1)],
      [`c) Die Gewindetiefe gilt für eine Seite: ${eq(`0,6134 · ${Pt} = ${l(`${f2(g.h3)} mm`)}`)}`, mitZeilen(hebe(ORT.h3[0](b), 'h₃'), [`h₃ = 0,6134 · ${Pt} = ${f2(g.h3)} mm`], R1)],
      [`Kontrolle: Von d₃ auf d kommt oben und unten je eine Tiefe dazu. ${f2(g.d3)} + 2 · ${f2(g.h3)} = ${f2(+g.d3.toFixed(2) + 2 * +g.h3.toFixed(2))}. Das ist bis auf die Rundung d = ${p.d} mm.`, gelb(b, [106, 70, 576, 70], [80, Y0, 476, Y0])],
      [`Vergleiche mit der Tabelle: ${f2(t.d2)}, ${f2(t.d3)} und ${f2(t.h3)} mm. Achtung: d − P ist nicht d₃. Das ist der Bohrer für das Kernloch der Mutter.`, tab('Tabelle Regelgewinde', [['', 'd₂', 'd₃', 'h₃'], ['gerechnet', f2(g.d2), f2(g.d3), f2(g.h3)], ['Tabelle', f2(t.d2), f2(t.d3), f2(t.h3)]], [140, 130, 130, 130], 2)],
    ]);
  },
  gw38: () => {
    const b: Bild = () => B.bezeichnungen();
    return E([
      ['Stell dir vor, du schraubst eine Mutter auf. Welche Flächen drücken aufeinander, wenn du festziehst?', b],
      ['b) Die schrägen Seiten der Zähne liegen aufeinander. Schraube und Mutter berühren sich <b>an den Flanken</b>.', eingriff('flanke')],
      ['An Spitze und Grund ist absichtlich Spiel. Läge es dort auf, würde das Gewinde klemmen. Diese Masse müssen darum nicht genau übereinstimmen.', eingriff('spiel')],
      ['a) Was muss an den Flanken stimmen? Erstens, wie weit aussen sie liegen: der Flankendurchmesser.', hebe(ORT.d2[0](b), 'd₂')],
      ['Zweitens, wie weit sie auseinander sind: die Steigung. Drittens, wie schräg sie stehen: der Flankenwinkel.', hebe(ORT.winkel[0](ORT.P[0](b)), 'P', '60°')],
      ['Die Passgrössen sind also <b>Flankendurchmesser, Steigung, Flankenwinkel</b>. Der Kerndurchmesser gehört nicht dazu. Am Kern ist Spiel.', gelbFeld(tab('Passgrössen', [['Passgrösse', 'keine Passgrösse'], ['Flanken-⌀', 'Nenn-⌀, Kern-⌀'], ['Steigung', 'Gewindetiefe'], ['Flankenwinkel', 'Gewindelänge']], [220, 260]), [80, 52, 300, 172])],
    ]);
  },
  gw39: (p) => {
    const b: Bild = () => B.faser(['geschnitten', 'gerollt']), v: Bild = () => B.faser(['geschnitten', 'gerollt'], { namen: true });
    const kurz = (p.los as string).replace(/ \(.*/, ''), form = /spritz/.test(p.los) ? 'Flüssiger Kunststoff füllt eine Form. Das Gewinde ist gleich mit drin.' : 'Das Werkzeug drückt den Werkstoff in die Form der Zähne.';
    return E([
      ['Die grauen Linien sind die Fasern im Werkstoff, wie bei Holz. Folge einer Linie von links nach rechts. Was passiert an den Zähnen?', b],
      ['Bild A: Die Fasern laufen gerade und hören an der Flanke auf. Hier hat eine Schneide Material weggenommen. Es gab Späne: spanend.', gelbFeld(b, [30, 98, 300, 132])],
      ['Bild B: Die Fasern folgen den Zähnen. Hier wurde nichts weggenommen, nur verformt: spanlos.', gelbFeld(b, [340, 98, 610, 142])],
      [`a) Frag bei jedem Verfahren: Fallen Späne? Bei «${kurz}» nicht. ${form} Spanlos ist <b>${p.los}</b>.`, v],
      [`Die anderen drei nehmen Material weg: ${(p.sp as string[]).map((x) => x.replace(/^Gewinde /, '')).join(', ')}. Dort entstehen Späne.`, ring(v, [165, 34, 128, 22])],
      ['b) Beim Rollen gilt: <b>Die Fasern laufen ununterbrochen um den Zahn.</b> Eine ganze Faser reisst schwerer als eine durchgeschnittene. Der Werkstoff wird dabei auch nicht weicher. Kaltes Umformen macht ihn fester.', ring(v, [475, 126, 134, 34])],
    ]);
  },
  gw40: (p) => E([
    ['Ein Gewinde kann sich beim Fahren selber festdrehen oder selber lösen. Es kommt auf den Drehsinn an. Links und rechts am Velo sind spiegelverkehrt.', pedale()],
    ['Hier ist jede Pedalachse in die Kurbel geschraubt. Im Gewinde ist immer etwas Spiel. Das Loch ist also ein klein wenig grösser als die Achse.', gelbFeld(pedale(), [214, 100, 256, 160], [384, 100, 426, 160])],
    ['Der Fuss drückt nach unten, die Kurbel dreht sich. So wandert die Druckstelle (magenta) rund ums Loch. Die Achse rollt darin ab und dreht sich umgekehrt (orange). Rechts geht das im Uhrzeigersinn, links dagegen.', abrollen()],
    ['a) Ein Rechtsgewinde geht im Uhrzeigersinn zu. Rechts zieht das Abrollen also fest. Links dreht es ein Rechtsgewinde auf: <b>Ein Pedal dreht sich mit der Zeit los.</b>', abrollen('links')],
    ['b) Also braucht die linke Seite den umgekehrten Drehsinn: <b>Links ein Linksgewinde.</b> Ein Feingewinde hilft nicht. Es dreht im gleichen Sinn wie das Regelgewinde.', pedale({ loesung: true })],
    ['So erkennst du es am Teil: Halte die Schraube senkrecht. Beim Rechtsgewinde steigen die sichtbaren Gänge nach rechts, beim Linksgewinde nach links.', drehsinnBild()],
    [`c) Links heisst auf Englisch «left hand». Die zwei Buchstaben kommen mit Strich hinter die Grösse: <b>M${p.d}-LH</b>. RH wäre «right hand», also genau falsch.`, text(drehsinnBild('links'), 170, 130, `M${p.d}-LH`, { 'font-size': 34, fill: C.L })],
  ]),
  gw41: (p) => {
    const Ph = p.P * p.n, n = p.n as number, b: Bild = () => B.gaenge(n, { P: `P = ${p.P}`, Ph: `Ph = ${Ph}` }), frage: Bild = () => B.gaenge(n), x = (k: number) => 63 + 46 * k, W = p.u * Ph;
    return E([
      [gegGes(`Tr${p.d}×${Ph} (P${p.P}), ${p.u} Umdrehungen`, 'Steigung Ph, Gangzahl n, Weg s'), frage],
      ['Mehrere Gänge laufen nebeneinander um die Spindel, wie Streifen an einer Zuckerstange. Die Zahl im Zahn zeigt, zu welchem Gang er gehört.', gelbFeld(frage, ...[1, 1 + n].map((k): [number, number, number, number] => [x(k) - 20, 134, x(k) + 20, 164]))],
      [`a) Nach dem × steht die Steigung. Das ist der Weg bis zum nächsten Zahn vom <b>gleichen</b> Gang: Ph = ${l(`${Ph} mm`)}.`, gelb(hebe(b, `Ph = ${Ph}`), [x(1), 67, x(1 + n), 67])],
      [`In der Klammer steht die Teilung. Das ist der Weg zum nächsten Zahn, egal von welchem Gang: P = ${l(`${p.P} mm`)}.`, gelb(hebe(b, `P = ${p.P}`), [x(1), 107, x(2), 107])],
      [`b) Wie oft passt die Teilung in die Steigung? ${eq(`n = ${Ph} : ${p.P} = <b>${n}</b>`)} Das Gewinde ist ${n}-gängig.`, mitZeilen(b, ['n = Ph : P', `n = ${Ph} : ${p.P} = ${n}`], R1)],
      [`c) Eine Umdrehung bringt eine ganze Steigung, nicht nur eine Teilung. Bei ${p.u} Umdrehungen: ${eq(`s = ${p.u} · ${Ph} mm = ${l(`${W} mm`)}`)}`, mitZeilen(weg(p.u, `${Ph} mm`, `s = ${W} mm`), [`s = ${p.u} · ${Ph} = ${W} mm`], R1)],
      [`Kontrolle: Zähle im Bild die Zähne von einer 2 bis zur nächsten 2. Es sind ${n} Schritte zu ${p.P} mm. ${n} · ${p.P} = ${Ph} mm. Stimmt.`, gelb(b, ...[...Array(n)].map((_, k): [number, number, number, number] => [x(1 + k) + 14, 150, x(2 + k) - 14, 150]))],
    ]);
  },
  gw42: (p) => {
    const z = zeilen(p.d), r = p.r as number[], x = z[p.i], nr = r.indexOf(p.i), b: Bild = () => B.profile(r.map((k) => z[k].art)), v: Bild = () => B.profile(r.map((k) => z[k].art), { namen: r.map((k) => z[k].bez) });
    const X = (i: number) => 20 + i * 122.4, zelle = (q: Bild): Bild => gelbFeld(q, [X(nr), 46, X(nr) + 110.4, 176]);
    const zahn = 25.4 / x.P, P = fmt(x.P, 3);
    // naheliegende Verwechslung
    const nah = z[({ M: 1, MF: 0, Tr: 4, S: 2, Rd: 2, G: 0 } as Record<B.ProfilArt, number>)[x.art]];
    return E([
      [gegGes(`Bezeichnung ${x.bez}`, 'Art, Profil, Nenn-⌀, Flankenwinkel, Steigung'), b],
      [`a) Lies zuerst die Buchstaben. ${x.k}. Also: <b>${x.name}</b>.`, tab('Kurzzeichen', [['Zeichen', 'Gewindeart'], ['M', 'metrisch'], ['Tr', 'Trapez'], ['S', 'Säge'], ['Rd', 'rund']], [130, 220], ({ M: 1, MF: 1, Tr: 2, S: 3, Rd: 4, G: 1 } as Record<B.ProfilArt, number>)[x.art])],
      [`b) Such dazu die Form: ${PROFIL_FORM[x.art]}. Das zeigt <b>Profil ${AF(nr)}</b>.`, zelle(b)],
      [`c) Die erste Zahl nach den Buchstaben ist der Nenndurchmesser: ${l(`${p.d} mm`)}.`, text(bild(110, 'Bezeichnung', () => {}), 320, 66, `${x.bez}  →  ⌀ ${p.d} mm`, { 'font-size': 34, fill: C.L })],
      [`d) Der Flankenwinkel steht über der Lücke: ${x.art === 'S' ? '3° + 30° = <b>33°</b>. Die zwei Flanken sind verschieden schräg.' : `<b>${x.w}°</b>. Beide Flanken zusammen.`}`, zelle(v)],
      x.art === 'Rd'
        ? [`e) 1/${Math.round(zahn)} heisst: ${Math.round(zahn)} Gänge auf einem Zoll. Ein Zoll ist 25,4 mm. ${eq(`P = 25,4 mm : ${Math.round(zahn)} = ${l(`${P} mm`)}`)}`, mitZeilen(weg(Math.round(zahn), 'P', '1 Zoll = 25,4 mm'), [`P = 25,4 : ${Math.round(zahn)} = ${P} mm`], R1)]
        : x.art === 'M'
          ? [`e) Hinter M${p.d} steht nichts mehr. Beim Regelgewinde gehört zu jedem Durchmesser genau eine Steigung. Du nimmst sie aus der Tabelle: P = ${l(`${P} mm`)}.`, tab('Regelgewinde', [['Gewinde', 'P in mm'], ...[12, 16, 20, 24].map((d) => [`M${d}`, fmt(REGEL_MASSE[d].P)])], [150, 150], [12, 16, 20, 24].indexOf(p.d) + 1)]
          : [`e) Die Zahl nach dem × ist die Steigung: P = ${l(`${P} mm`)}.`, text(bild(110, 'Bezeichnung', () => {}), 320, 66, `${x.bez}  →  P = ${P} mm`, { 'font-size': 34, fill: C.L })],
      [`Verwechsle es nicht mit ${nah.bez}: Das ist die Art «${nah.name}». Dort sind es ${PROFIL_FORM[nah.art]}.`, gelbFeld(v, [X(r.indexOf(z.indexOf(nah))), 46, X(r.indexOf(z.indexOf(nah))) + 110.4, 176])],
    ]);
  },
  gw43: (p) => {
    const g = ROHR_G[p.g], P = fmt(steigungAusZoll(g.Z), 3), b: Bild = () => B.profile(['G', 'M'], { namen: ['G (Rohr)', 'M (metrisch)'] });
    return E([
      [gegGes(`G ${p.g}, ${g.Z} Gänge auf 25,4 mm, d = ${fmt(g.d, 3)} mm`, 'Steigung, Flankenwinkel, Dichtheit'), b],
      [`Rohrgewinde kommen aus dem Zoll-System. Man zählt, wie viele Gänge auf einen Zoll gehen: hier ${g.Z}. Die Steigung ist die Länge von einem Gang.`, weg(g.Z, 'P', `${g.Z} Gänge = 1 Zoll = 25,4 mm`)],
      [`a) Also teilen, nicht malnehmen: ${eq(`P = 25,4 mm : ${g.Z} = ${l(`${P} mm`)}`)}`, mitZeilen(weg(g.Z, 'P', '25,4 mm'), [`P = 25,4 : ${g.Z} = ${P} mm`], R1)],
      ['b) Metrische Gewinde haben 60°. Rohrgewinde haben <b>55°</b> und runde Spitzen.', hebe(gelbFeld(b, [164, 46, 314, 176]), '55°')],
      ['c) G ist aussen und innen zylindrisch. Zwischen den Gängen bleibt etwas Spiel, dort läuft Wasser durch. Dicht wird es erst mit einer Dichtung: <b>Nein, Dichtung nötig (zylindrisch).</b>', paarung(false)],
      ['d) Ein Kegel wird immer dicker. Drehst du ihn in ein zylindrisches Loch, klemmt er ringsum und dichtet: <b>Aussen R (kegelig), innen Rp (zylindrisch).</b> R gibt es nur aussen.', paarung(true)],
      [`Kontrolle: ${g.Z} Gänge zu ${P} mm müssen einen Zoll geben. ${g.Z} · ${P} ≈ ${fmt(g.Z * +steigungAusZoll(g.Z).toFixed(3), 1)} mm. Stimmt.`, mitZeilen(weg(g.Z, 'P', '25,4 mm'), [`${g.Z} · ${P} mm ≈ ${fmt(g.Z * +steigungAusZoll(g.Z).toFixed(3), 1)} mm`])],
    ]);
  },
  gw44: (p) => {
    const W: Record<string, string> = { Tr: '30° beim Trapezgewinde', S: '33° beim Sägengewinde', Rd: '30° beim Rundgewinde' };
    const b: Bild = () => B.profile(['M', p.a as B.ProfilArt], { namen: ['Befestigung', 'Bewegung'] });
    return E([
      ['Eine Schraube soll halten. Eine Spindel soll laufen. Vergleiche in den zwei Bildern den Winkel und wie steil die Gänge sind.', b],
      [`Zuerst der Flankenwinkel: 60° beim Befestigungsgewinde, ${W[p.a]}. Der grössere Winkel klemmt wie ein Keil. Das gibt mehr Reibung.`, hebe(b, '60°', p.a === 'S' ? '3° + 30°' : '30°')],
      ['Dann die Steigung. Abgewickelt ist jedes Gewinde eine Rampe. Beim Bewegungsgewinde ist sie steiler. So kommt die Mutter schneller vorwärts.', schief(20)],
      ['a) Die Schraube braucht eine flache Rampe und viel Reibung. Es stimmt: <b>Flankenwinkel grösser, Steigung kleiner.</b>', schief(6)],
      [`b) Die Last will die Mutter die Rampe hinunterschieben: ${f('F_H')}. Die Reibung hält dagegen: ${f('F_R')}. Auf der flachen Rampe gewinnt die Reibung: <b>Reibkraft F_R grösser als Hangabtriebskraft F_H.</b>`, schief(6, ['H', 'R'])],
      ['c) Die Schraube hemmt sich also selbst: <b>Selbsthemmung</b>. Eine Selbstsicherung wäre etwas anderes, nämlich ein zusätzliches Teil gegen Losdrehen.', schief(6, ['H', 'R'])],
    ]);
  },
  gw45: () => {
    const b: Bild = () => B.saege(), v: Bild = () => B.saege({ loesung: true });
    return E([
      ['Die Presse drückt längs zur Spindel. Welche Flanke stellt sich dieser Kraft wie eine Wand entgegen? Welche ist eher eine Rampe?', b],
      ['Flanke A steht nur 3° schräg. Sie ist fast eine Wand. Flanke B steht 30° schräg.', gelb(b, [283.2, 200, 286.7, 134])],
      ['Die Mutter drückt immer senkrecht auf die Flanke. Bei A zeigt diese Kraft fast genau längs. Fast alles geht in die Achsrichtung.', flanke('A')],
      ['Bei B zeigt die Kraft schräg. Ein Teil davon wirkt radial. Er drückt die Mutter auseinander. Man sagt: Sie wird aufgeweitet.', flanke('B')],
      ['a) Die Hauptlast gehört auf <b>Flanke A (3°, fast senkrecht)</b>.', v],
      ['b) Der Grund: <b>Die Kraft steht fast senkrecht auf der Flanke.</b> An der Länge der Flanke liegt es nicht. Die schräge Flanke B ist sogar etwas länger.', gelb(v, [283.2, 200, 286.7, 134], [308.7, 134, 346.8, 200])],
    ]);
  },
  gw46: (p) => {
    const [d, P, d2f, d3] = FEIN_MASSE[p.k], r = REGEL_MASSE[d], Pf = fmt(P), Pr = fmt(r.P), aF = f2(steigungsWinkel(P, d2f)), aR = f2(steigungsWinkel(r.P, r.d2));
    const b: Bild = () => B.regelFein({ regel: `M${d}`, fein: `M${d}×${Pf}` }), h = 0.54 * 60;
    return E([
      [`Beide Gewinde sind aussen gleich gross. Nur die Steigung ist anders: ${Pf} mm statt ${Pr} mm. Überlege, was sich dadurch noch ändert.`, b],
      ['Fange mit dem an, was gleich bleibt. d) Beide sind metrisch. Die Zähne haben die gleiche Form, nur kleiner. Der Flankenwinkel ist <b>gleich</b>, 60°.', () => B.profile(['M', 'MF'], { namen: [`M${d}`, `M${d}×${Pf}`] })],
      [`a) Kleinere Zähne sind weniger tief. Der Kern bleibt dicker: ${fmt(d3, 3)} mm statt ${f2(r.d3)} mm. Der Kerndurchmesser ist <b>grösser</b>.`, gelb(b, [130, 30 + h, 600, 30 + h], [130, 170 + 0.62 * h, 600, 170 + 0.62 * h])],
      [`b) Pro Umdrehung geht es weniger weit nach oben. Die Rampe ist flacher: ${aF}° statt ${aR}°. Der Steigungswinkel ist <b>kleiner</b>.`, bild(200, 'Zwei Rampen im Vergleich', (s) => {
        const k = 34 / r.P;
        for (const [y, q, t] of [[80, r.P, `M${d}: ${aR}°`], [170, P, `M${d}×${Pf}: ${aF}°`]] as const) { s.append(el('path', { d: `M40,${y} H400 V${y - q * k * 1.6} Z`, fill: '#fff3e6', stroke: C.INK, 'stroke-width': 2.2 })); wort(s, 414, y - 8, t, { fill: C.INK, 'font-weight': 600 }); }
      })],
      ['c) Auf einer flachen Rampe rutscht nichts herunter. Die Hangabtriebskraft ist kleiner. Die Schraube löst sich schwerer. Die Selbsthemmung ist <b>grösser</b>.', schief(4, ['H', 'R'])],
      [`Kontrolle für a): Rechne nach. ${d} − 1,2269 · ${Pf} = ${f2(d - 1.2269 * P)} mm. Das passt zur Tabelle mit ${fmt(d3, 3)} mm.`, mitZeilen(gelb(b, [130, 170 + 0.62 * h, 600, 170 + 0.62 * h]), [`d₃ = ${d} − 1,2269 · ${Pf} = ${f2(d - 1.2269 * P)} mm`])],
    ]);
  },
};
