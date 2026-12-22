// Bild-Erklärung Karte «Gussgerecht»: gt1–gt5, gt47, gt49. Der Vorgang steht im Bild: erstarren, schwinden, Sand abheben.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, txt } from '../../../core/draw/svg';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { FS_H, FS_SPALTEN, FS_T, formschraege } from '../../fertigung/urformen/rechnen';
import { KALT, M, R, WARM, WERKZEUG, ab, bild, bogen, dopp, gelb, kante, linie, linien, lunker, massS, massW, oval, paar, pf, ring, sand, solo, ton, wort, type S } from './erklaerung-bilder';

// ---------- Sand am Modell ----------
/** Sandblock mit Hohlraum, um dy nach oben abgehoben. */
const sandAussen = (g: S, gut: boolean, dy = 0) => {
  const y = (v: number) => v - dy;
  sand(g, `M120,${y(44)} H500 V${y(160)} H440 ${gut ? `L422,${y(60)} H218 L200,${y(160)}` : `V${y(60)} H200 V${y(160)}`} H120 Z`);
};
const BALLEN = {
  s: (y: number) => `M260,${165 + y} V${130 + y} H204 L208,${78 + y} H452 L456,${130 + y} H400 V${165 + y} Z`,
  g: (y: number) => `M198,${165 + y} L208,${78 + y} H452 L462,${165 + y} Z`,
};
const inkreis = (g: S, x: number, y: number, r: number, t: string, tx: number, ty: number, art: 'weg' | 'gut' | 'blau') => {
  g.append(el('circle', { cx: x, cy: y, r, fill: 'none', stroke: { weg: C.V, gut: C.M, blau: C.L }[art], 'stroke-width': 3.4 }));
  if (t) wort(g, tx, ty, t, art, M);
};

const tabelle = (p: { H: number; sp: number }, zeile: boolean, spalte: boolean): Bild => bild(262, 'Tabelle Formschrägen', (s) => {
  const hoch = p.sp > 2, x = [20, 170, 316, 480, 620], iz = FS_H.findIndex((h) => p.H <= h), js = p.sp % 3;
  txt(s, 320, 24, hoch ? 'Tabelle: hohe Aushebeflächen' : 'Tabelle: kleine Aushebeflächen', { ...M, 'font-size': 20, 'font-weight': 700 });
  if (zeile) s.append(el('rect', { x: 20, y: 90 + iz * 40, width: 600, height: 40, fill: '#ffe98a' }));
  if (spalte) s.append(el('rect', { x: x[js + 1], y: 38, width: x[js + 2] - x[js + 1], height: 212, fill: '#ffd84d', opacity: 0.45 }));
  [['Höhe H', 'in mm'], ['Hand,', 'tongeb.'], ['Hand,', 'chem. geb.'], ['Maschine', '']].forEach((z, i) => z.forEach((t, k) => { if (t) txt(s, (x[i] + x[i + 1]) / 2, 60 + k * 22, t, { ...M, 'font-size': 18, 'font-weight': 600 }); }));
  FS_H.forEach((h, i) => {
    txt(s, 95, 117 + i * 40, `bis ${h}`, { ...M, 'font-size': 20, fill: C.L });
    [0, 1, 2].forEach((j) => txt(s, (x[j + 1] + x[j + 2]) / 2, 117 + i * 40, fmt(FS_T[i][j + (hoch ? 3 : 0)], 1), { ...M, 'font-size': 20, 'font-weight': zeile && spalte && i === iz && j === js ? 700 : 400 }));
  });
  for (let i = 0; i <= 4; i++) linie(s, 20, 90 + i * 40, 620, 90 + i * 40, i ? 0.8 : 2);
  s.append(el('rect', { x: 20, y: 38, width: 600, height: 212, fill: 'none', stroke: C.INK, 'stroke-width': 1.6 }));
});
/** Dreieck an der Wand, T stark übertrieben. */
const dreieck = (H: string, T: string, al: string): Bild => bild(270, 'Dreieck aus T und H (T übertrieben)', (s) => {
  kante(s, 'M130,230 L190,50 H470 L530,230 Z');
  s.append(el('path', { d: 'M130,230 L190,50 H130 Z', fill: '#dcebfa', stroke: C.L, 'stroke-width': 2.4 }));
  bogen(s, 130, 230, 90, 90, 71.6, { stroke: C.M, 'stroke-width': 2.4 });
  linie(s, 146, 142, 236, 142, 1.2, { stroke: C.M }); wort(s, 242, 149, al, 'gut');
  massW(s, 130, 190, 26, T, 50); massS(s, 50, 230, 96, H, 130);
  wort(s, 330, 215, 'Modell, T übertrieben', 'grau', M);
});

export const GUSS: SchrittMap = {
  gt1: (p) => {
    const v = ab('wanddicke', p);
    return E([
      ['Beide Teile sind gegossen und im Schnitt gezeichnet. Die Frage dahinter: Welche Stelle wird zuletzt fest? Vergleiche dafür den Boden mit den Wänden.', v.frage(
        (g) => { dopp(g, 240, 118, 240, 178); gelb(g, 'M150,60 H168'); }, (g) => { dopp(g, 240, 150, 240, 172); gelb(g, 'M150,60 H172'); })],
      [`Metall kühlt von aussen nach innen ab. In ${v.S} sind die dünnen Wände schon fest. Der dicke Boden ist im Kern noch flüssig (orange).`, v.schlecht((g) => {
        ton(g, 'M150,40 H168 V118 H432 V40 H450 V178 H150 Z', KALT, 0.4); oval(g, 300, 148, 118, 17, WARM); wort(g, 300, 100, 'Kern noch flüssig', 'weg', M); wort(g, 180, 60, 'Wand schon fest');
      })],
      ['Beim Erstarren schwindet das Metall: Es braucht weniger Platz. Der Kern bräuchte Nachschub. Rundherum ist aber alles zu. Es bleibt ein Hohlraum, ein <b>Lunker</b>.', v.schlecht((g) => {
        ton(g, 'M150,40 H168 V118 H432 V40 H450 V178 H150 Z', KALT, 0.4); pf(g, 268, 148, 210, 148, 'weg'); pf(g, 332, 148, 390, 148, 'weg'); lunker(g, 300, 149, 20); wort(g, 300, 100, 'Lunker', 'weg', M);
      })],
      [`In ${v.G} sind Wände und Boden gleich dick. Der flüssige Rest ist überall gleich schmal. Alles wird fast gleichzeitig fest. Keine Stelle bleibt allein zurück.`, v.gut((g) => {
        g.append(el('path', { d: 'M161,48 V130 Q161,161 192,161 H408 Q439,161 439,130 V48', fill: 'none', stroke: WARM, 'stroke-width': 7 })); wort(g, 300, 105, 'überall gleich weit erstarrt', 'gut', M);
      })],
      [`Besser ist <b>${v.G}, weil alle Wände gleich dick sind</b>. «Möglichst dünn» ist nicht das Ziel: Sehr dünne Wände füllt das Metall schlecht. Es zählt die gleiche Dicke.`, v.ende],
    ]);
  },
  gt2: () => E([
    ['Der Winkel ist gegossen. Zwei Wände treffen in einer scharfen Innenecke aufeinander. Überlege: Was macht jede Wand beim Abkühlen?', solo('ecken', false, { z: (g) => ring(g, 180, 135, 22) })],
    ['Jede Wand schwindet, sie wird kürzer. Die stehende Wand zieht nach unten, die liegende nach links. In der Ecke behindern sie sich gegenseitig.', solo('ecken', false, { z: (g) => { pf(g, 212, 40, 212, 104, 'weg'); pf(g, 520, 116, 300, 116, 'weg'); wort(g, 226, 66, 'schwindet', 'weg'); wort(g, 340, 100, 'schwindet', 'weg'); } })],
    ['Zeichne die Spannung als Linien. An der scharfen Ecke müssen sie eng um einen Punkt herum. Eng heisst: hohe Spannung. Die Ecke wirkt wie eine Kerbe.', solo('ecken', false, { z: (g) => {
      linien(g, [0, 1, 2, 3].map((i) => `M${174 - i * 9},34 V${128 + i * 5} Q${176 - i * 8},${139 + i * 7} ${186 + i * 3},${140 + i * 9} H556`)); ring(g, 182, 137, 20, 'weg'); wort(g, 214, 112, 'Linien gedrängt', 'weg');
    } })],
    ['Darum gibt es <b>Gussspannungen und Risse in der Ecke</b>. Ein Lunker in der dünnen Wand ist es nicht. Ein Lunker braucht eine dicke Stelle, die zuletzt fest wird.', solo('ecken', false, { zeigen: true, u: true })],
    ['Besser: Ecke innen und aussen runden. Die Linien laufen im Bogen herum und bleiben gleich weit auseinander. Kein Punkt trägt alles allein.', solo('ecken', true, { u: true, z: (g) => {
      linien(g, [0, 1, 2, 3].map((i) => `M${174 - i * 9},34 V${108 + i * 3} Q${174 - i * 9},${141 + i * 9} ${208 - i * 2},${141 + i * 9} H556`)); wort(g, 232, 112, 'Bogen verteilt die Spannung', 'gut');
    } })],
  ]),
  gt3: (p) => {
    const v = ab('formschraege', p);
    return E([
      ['Das Modell ist von Formsand umgeben (Punkte). Vor dem Giessen muss es heraus. Man trennt Sand und Modell in Pfeilrichtung. Schau auf die seitlichen Wände.', v.frage(
        (g) => { sandAussen(g, false); gelb(g, 'M200,66 V154 M440,66 V154'); }, (g) => { sandAussen(g, true); gelb(g, 'M217,66 L201,154 M423,66 L439,154'); })],
      [`In ${v.S} stehen die Wände genau in Pfeilrichtung. Der Sand reibt auf der ganzen Höhe an der Wand. Er bröckelt ab, und die Form ist beschädigt.`, v.schlecht((g) => {
        sandAussen(g, false, 34);
        for (const x of [200, 440]) { pf(g, x - 9, 120, x - 9, 84, 'weg', 2.6); pf(g, x + 9, 84, x + 9, 120, 'weg', 2.6); }
        for (const [x, y] of [[190, 138], [183, 150], [193, 152], [449, 140], [456, 152], [446, 153]]) oval(g, x, y, 4, 3.4, '#a9853f');
        wort(g, 320, 112, 'reibt ganz lang', 'weg', M);
      })],
      [`In ${v.G} sind die Wände schräg. Schon nach dem ersten kleinen Stück entsteht rundherum ein Spalt. Danach berührt der Sand das Modell nicht mehr.`, v.gut((g) => {
        sandAussen(g, true, 34); pf(g, 160, 100, 199, 112, 'gut', 2.6); pf(g, 480, 100, 441, 112, 'gut', 2.6); wort(g, 320, 112, 'Spalt: frei', 'gut', M);
      })],
      ['Diese Neigung heisst <b>Formschräge</b>. Ihre Grösse T ist die Verschiebung zur Seite über die Höhe H. T liest du im Tabellenbuch ab, je nach H und Formverfahren.', v.gut((g) => {
        linie(g, 200, 160, 200, 34); linie(g, 218, 60, 218, 34); pf(g, 172, 40, 200, 40, 'blau', 1.4); pf(g, 246, 40, 218, 40, 'blau', 1.4); wort(g, 252, 46, 'T', 'blau'); massS(g, 60, 160, 150, 'H', 218, 200);
      })],
      [`Besser ist <b>${v.G}, weil die Wände eine Formschräge haben</b>. An der Teilungsebene liegt es nicht: Sie ist in A und B am gleichen Ort.`, v.ende],
    ]);
  },
  gt4: () => E([
    ['Du siehst vier Rippen von oben. Alle sind gleich dick. Such die Stelle, an der am meisten Metall beisammen ist.', solo('knoten', false)],
    ['So misst du es: Zeichne den grössten Kreis, der ganz ins Metall passt. In der Rippe ist er so breit wie die Rippe. Im Kreuz passt ein grösserer hinein.', solo('knoten', false, { z: (g) => { inkreis(g, 190, 104, 12, 'klein', 190, 80, 'blau'); inkreis(g, 340, 104, 17, 'gross', 392, 80, 'weg'); } })],
    ['Ein grosser Kreis heisst: viel Metall und wenig Oberfläche zum Kühlen. Das Kreuz bleibt am längsten flüssig. Es schwindet ohne Nachschub, es droht ein Lunker.', solo('knoten', false, { z: (g) => {
      ton(g, 'M120,92 H328 V25 H352 V92 H560 V116 H352 V185 H328 V116 H120 Z', KALT, 0.45); oval(g, 340, 104, 17, 17, WARM); lunker(g, 340, 105, 9); wort(g, 372, 70, 'zuletzt fest', 'weg');
    } })],
    ['Verschiebe die Rippen gegeneinander. Aus dem Kreuz werden zwei T-Stösse. Der Kreis ist dort kleiner. Also: <b>Rippen versetzt anordnen (T-Stösse)</b>.', solo('knoten', true, { u: true, z: (g) => { inkreis(g, 262, 101, 15, '', 0, 0, 'gut'); inkreis(g, 402, 107, 15, '', 0, 0, 'gut'); wort(g, 370, 160, 'zwei kleinere Kreise', 'gut', R); } })],
    ['Eine grosse Rundung im Kreuz klingt gut, hilft aber nicht. Sie bringt noch mehr Metall an die heisse Stelle. Der Kreis wächst, der Lunker auch.', solo('knoten', false, { u: true, z: (g) => {
      const e = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([sx, sy]) => [`M${340 + sx * 36},${104 + sy * 12} A24 24 0 0 ${sx * sy > 0 ? 0 : 1} ${340 + sx * 12},${104 + sy * 36}`, ` L${340 + sx * 12},${104 + sy * 12} Z`]);
      for (const [b, zu] of e) g.append(el('path', { d: b + zu, fill: '#e3e8ee', stroke: '#e3e8ee', 'stroke-width': 3 }), el('path', { d: b, fill: 'none', stroke: C.INK, 'stroke-width': 2.4 }));
      inkreis(g, 340, 104, 26, 'noch grösser', 440, 70, 'weg');
    } })],
  ]),
  gt5: (p) => {
    const v = ab('arbeitsleisten', p);
    const fraes = (g: S, x: number) => { g.append(el('rect', { x, y: 180, width: 74, height: 20, rx: 3, fill: WERKZEUG, stroke: C.GRAU, 'stroke-width': 1.6 })); };
    const teil = (g: S, d: string) => g.append(el('path', { d, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }));
    return E([
      ['Das Gussteil soll unten sauber aufliegen. Eine rohe Gussfläche ist uneben. Darum wird die Auflage gefräst (blau). Vergleiche, wie viel blau ist.', v.frage((g) => gelb(g, 'M140,180 H560'), (g) => gelb(g, 'M180,182 H240 M460,182 H520'))],
      [`In ${v.S} muss der Fräser über die ganze Unterseite. Das dauert lange. Und eine grosse Fläche wird schwer ganz eben.`, v.schlecht((g) => { fraes(g, 140); pf(g, 222, 191, 555, 191, 'weg'); wort(g, 350, 125, 'langer Weg', 'weg', M); })],
      [`In ${v.G} stehen zwei Leisten vor. Der Fräser berührt nur sie. Der rohe Guss dazwischen bleibt stehen und stört nicht.`, v.gut((g) => { fraes(g, 173); fraes(g, 453); wort(g, 350, 125, 'fräst nur an den Leisten', 'gut', M); })],
      ['Auch beim Aufliegen hilft das. Steht eine volle Fläche in der Mitte etwas vor, wackelt das Teil. Zwei Leisten aussen stehen sicher.', paar(
        { t: 'volle Fläche', gut: false, z: (g) => { linie(g, 14, 140, 290, 140, 3); teil(g, 'M40,60 L264,52 L266,128 Q150,150 42,136 Z'); wort(g, 152, 98, 'wackelt', 'weg', M); } },
        { t: 'zwei Leisten', gut: true, z: (g) => { linie(g, 14, 140, 290, 140, 3); teil(g, 'M40,54 H264 V126 H244 V140 H204 V126 H100 V140 H60 V126 H40 Z'); wort(g, 152, 98, 'steht', 'gut', M); } })],
      [`Besser ist <b>${v.G}, weil nur kleine Leisten bearbeitet werden</b>. Dass das Teil schwerer wird, wäre kein Vorteil. Mehr Gewicht kostet nur Metall.`, v.ende],
    ]);
  },
  gt49: (p) => {
    const v = ab('hinterschnitt', p);
    return E([
      ['Die Haube ist innen hohl. In der Form füllt Sand diesen Hohlraum. Das Modell muss nach oben weg, der Sandballen bleibt stehen. Kommt es am Ballen vorbei?', v.frage((g) => sand(g, BALLEN.s(0), 0.6), (g) => sand(g, BALLEN.g(0), 0.6))],
      [`In ${v.S} springt der Rand unten nach innen vor. Der Ballen ist oben breiter als die Öffnung unten. Der Rand bleibt am Ballen hängen.`, v.schlecht((g) => {
        sand(g, BALLEN.s(0), 1); pf(g, 232, 164, 232, 134, 'weg'); pf(g, 428, 164, 428, 134, 'weg'); dopp(g, 206, 122, 454, 122); wort(g, 264, 108, 'Ballen breit', 'blau', M); dopp(g, 260, 170, 400, 170); wort(g, 330, 194, 'Öffnung eng', 'blau', M);
      })],
      ['Eine solche Stelle heisst <b>Hinterschnitt</b>. Giessen geht nur noch mit einem Kern. Das ist ein eigenes Sandteil. Man legt es ein und zerstört es nach dem Giessen. Das kostet Zeit und Geld.', v.schlecht((g) => {
        sand(g, BALLEN.s(0), 1); g.append(el('path', { d: BALLEN.s(0), fill: '#f2b56b', opacity: 0.6, stroke: C.V, 'stroke-width': 3 })); wort(g, 266, 114, 'Kern', 'weg', M);
      })],
      [`In ${v.G} wird der Hohlraum nach unten weiter. Modell und Ballen lösen sich sofort. Rundherum entsteht ein Spalt.`, v.gut((g) => {
        g.append(el('path', { d: BALLEN.g(0), fill: '#fff' })); sand(g, BALLEN.g(32), 0.9); pf(g, 330, 160, 330, 88, 'gut'); wort(g, 346, 135, 'löst sich', 'gut');
      })],
      [`Besser ist <b>${v.G}, weil die Form ohne Kern auskommt</b>. Der Rand in ${v.S} versteift die Haube zwar etwas. Dafür braucht jedes Stück einen neuen Kern.`, v.ende],
    ]);
  },
  gt47: (p) => {
    const T = formschraege(p.H, p.sp), t = `${fmt(T, 1)} mm`, al = (Math.atan(T / p.H) * 180) / Math.PI, a = `${fmt(al, 2)}°`, i = FS_H.findIndex((h) => p.H <= h);
    const d = (T1: string, a1: string) => dreieck(`${p.H} mm`, T1, a1);
    return E([
      [gegGes(`${l(`H = ${p.H} mm`)}, ${FS_SPALTEN[p.sp]}`, 'Formschräge T in mm, Winkel α in Grad'), solo('formschraege', true, { z: (g) => massS(g, 60, 160, 150, `${p.H}`, 218, 200) })],
      [`a) Suche im Tabellenbuch S. 175 die Tabelle «Formschrägen». Zuerst die Zeile: ${p.H} mm liegt im Bereich «bis ${FS_H[i]}».`, tabelle(p, true, false)],
      [`Dann die Spalte: ${FS_SPALTEN[p.sp]}. Wo sich Zeile und Spalte kreuzen, steht ${l(`T = ${t}`)}.`, tabelle(p, true, true)],
      ['b) Die schräge Wand, H und T bilden ein rechtwinkliges Dreieck. H liegt am Winkel α an, T liegt gegenüber. Gegenkathete durch Ankathete ist der Tangens.', d(t, 'α')],
      [`Einsetzen: ${eq(`tan α = ${t} : ${p.H} mm = ${fmt(T / p.H, 4)}`)}. Beide Längen sind in mm. Die Einheit kürzt sich weg.`, mitZeilen(d(t, 'α'), [`tan α = ${t} : ${p.H} mm`])],
      [`Mit der Umkehrtaste tan⁻¹: ${eq(`α = arctan(${fmt(T, 1)} : ${p.H}) = ${a}`)}.`, mitZeilen(d(t, a), [`α = ${a}`], { resultat: true })],
      [`Kontrolle rückwärts: ${eq(`T = H · tan α = ${p.H} mm · tan ${a} = ${fmt(p.H * Math.tan((+al.toFixed(2) * Math.PI) / 180), 1)} mm`)}. Das ist wieder der Tabellenwert. Ein so kleiner Winkel genügt, damit der Sand frei wird.`, solo('formschraege', true, { u: true, zeigen: true })],
    ]);
  },
};
