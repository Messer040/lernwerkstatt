// Bild-Erklärung Karte «Maschinenelemente einbauen»: gt24–gt26, gt46, gt50, gt51.
// Werte: Tabellenbuch S. 277–280, Klemmlänge Fall I–IV Normen-Auszug S. 248.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, txt } from '../../../core/draw/svg';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { M, R, WARM, ab, bild, dopp, gelb, linie, oval, paar, pf, pfBogen, ring, riss, schraffur, solo, strich, ton, weg, wort, type S } from './erklaerung-bilder';

const teilH = (g: S, d: string) => weg(g, d, { fill: schraffur(g) });

// ---------- gt24: Hohlkehle gross, Planfläche x = 240, Sitz y = 190 ----------
const kehle = (rW: number, dx: number | null, z: (g: S) => void): Bild => bild(230, 'Wellenschulter und Ringkante, vergrössert', (s) => {
  weg(s, `M60,30 H240 V${190 - rW} A${rW},${rW} 0 0 0 ${240 + rW},190 H600`); wort(s, 130, 150, 'Welle', 'grau', M);
  if (dx !== null) { const x = 240 + dx; teilH(s, `M${x},60 H${x + 190} V190 H${x + 34} A34,34 0 0 1 ${x},156 Z`); wort(s, x + 110, 122, 'Innenring', 'ink', M); }
  z(s);
});
// ---------- gt25: Dichtlippe gross, Wellenoberkante y = 120 ----------
const lippe = (x: number, gut: boolean, hoch: number, z: (g: S) => void): Bild => bild(230, 'Welle fährt gegen die Dichtlippe', (s) => {
  teilH(s, 'M330,14 H560 V48 H330 Z');
  weg(s, `M370,48 H480 V84 L440,${142 - hoch} L418,${138 - hoch} L408,84 H370 Z`, { fill: '#3c4650', 'stroke-width': 1.5 }); wort(s, 492, 104, 'Dichtlippe');
  weg(s, gut ? `M40,216 V120 H${x - 84} L${x},160 V216` : `M40,216 V120 H${x} V216`, { fill: '#fff' }); if (gut) linie(s, x - 84, 120, x - 84, 216, 2.4);
  wort(s, 90, 176, 'Welle'); z(s);
});
// ---------- gt26: Kraft über Dehnung ----------
const kennlinie = (g: S, lang: boolean, setzen: boolean) => {
  const x0 = 40, y0 = 176, X = lang ? 200 : 40, F = 110, s = 20, v = setzen ? F * (s / X) : 0;
  linie(g, x0, y0, 286, y0, 1.6, { 'marker-end': `url(#${g.getAttribute('data-mid')}L)` }); linie(g, x0, y0, x0, 44, 1.6, { 'marker-end': `url(#${g.getAttribute('data-mid')}L)` });
  wort(g, 48, 58, 'F', 'kraft'); wort(g, 286, 200, 'Dehnung', 'grau', R);
  linie(g, x0, y0, x0 + X, y0 - F, 3, { stroke: C.L });
  linie(g, x0, y0 - F, x0 + X, y0 - F, 1.2, { 'stroke-dasharray': '5 4' });
  if (setzen) { linie(g, x0, y0 - F + v, x0 + X - s, y0 - F + v, 1.2, { 'stroke-dasharray': '5 4' }); linie(g, x0 + X, y0 - F, x0 + X, y0, 1.1, { 'stroke-dasharray': '5 4' }); linie(g, x0 + X - s, y0 - F + v, x0 + X - s, y0, 1.1, { 'stroke-dasharray': '5 4' }); strich(g, `M${x0},${y0 - F} V${y0 - F + v}`, 'weg', 7); }
};
export const feder = (setzen: boolean): Bild => paar({ t: 'kurze Schraube', gut: false, z: (g) => { kennlinie(g, false, setzen); if (setzen) wort(g, 100, 100, 'halbe Kraft weg', 'weg'); } }, { t: 'lange Schraube', gut: true, z: (g) => { kennlinie(g, true, setzen); if (setzen) wort(g, 60, 100, 'fast alles da', 'gut'); } }, 226);
// ---------- gt46: Strahl L_k in Vielfachen von d ----------
const strahl = (d: number, o: { mm?: boolean; k?: number; vier?: boolean }): Bild => bild(210, 'Fälle nach der Klemmlänge', (s) => {
  const X = (k: number) => 40 + k * 80, y = 110;
  for (const [a, b, t, f] of [[0, 2, 'Fall I', '#fbd9c4'], [2, 5, 'Fall II / III', '#fdf0cf'], [5, 7, 'Fall IV', '#d5ecdb']] as const) {
    s.append(el('rect', { x: X(a), y: y - 40, width: (b - a) * 80, height: 40, fill: f, stroke: C.INK, 'stroke-width': 1.2 })); txt(s, X((a + b) / 2), y - 13, t, { ...M, 'font-size': 20, 'font-weight': 600 });
  }
  for (const k of [0, 2, 5]) { linie(s, X(k), y, X(k), y + 10, 2); txt(s, X(k), y + 32, k ? `${k}d` : '0', { ...M, 'font-size': 20 }); if (o.mm && k) txt(s, X(k), y + 56, `${k * d} mm`, { ...M, 'font-size': 20, fill: C.L, 'font-weight': 700 }); }
  txt(s, 620, y + 32, 'L_k', { ...R, 'font-size': 20 });
  if (o.vier) gelb(s, `M${X(5)},${y - 44} H${X(7)}`, 7);
  if (o.k) { pf(s, X(o.k), 30, X(o.k), y - 42, 'weg'); wort(s, X(o.k) + 12, 42, `${fmt(o.k * d)} mm`, 'weg'); }
});
// ---------- gt50: Bund gross ----------
const bund = (n: number, bruch: boolean, z: (g: S) => void): Bild => bild(240, 'Nut und Bund am Wellenende, vergrössert', (s) => {
  const x = 300, xe = x + 40 + n; // Nut x … x+40, Nutgrund y = 150
  weg(s, `M60,90 H${x} V150 H${x + 40} V${bruch ? 150 : 90} ${bruch ? `L${xe},158` : `H${xe - 10} L${xe},100`} V226 H60 Z`, { fill: '#fff' });
  linie(s, x, 150, x, 226, 2.4); linie(s, x + 40, 150, x + 40, 226, 2.4);
  if (!bruch) linie(s, xe - 10, 90, xe - 10, 226, 2.4);
  s.append(el('rect', { x: x + 2, y: 44, width: 36, height: 100, fill: '#d5dbe3', stroke: C.INK, 'stroke-width': 2, ...(bruch ? { transform: 'rotate(14 320 144)' } : {}) }));
  teilH(s, `M110,24 H${x} V84 H110 Z`); wort(s, 146, 204, 'Welle'); z(s);
});
const bruchLinie = (g: S, n: number) => strich(g, `M340,150 H${340 + n}`, 'weg', 5);

export const ELEMENTE: SchrittMap = {
  gt24: () => E([
    ['Im Eck der Welle ist eine Rundung. Auch der Innenring hat unten eine gerundete Kante. Vergleiche die beiden Radien. Welcher ist grösser?', solo('lagerKehle', false, { z: (g) => { gelb(g, 'M300,96 A24,24 0 0 0 324,120', 6); gelb(g, 'M312,108 A12,12 0 0 0 324,120', 6); } })],
    ['Schieb den Ring in Gedanken nach links. Er stösst an die grosse Rundung der Welle. Weiter kommt er nicht. Zur Schulter bleibt ein Spalt.', kehle(76, 42, (g) => { ring(g, 288, 168, 26, 'weg'); dopp(g, 240, 52, 282, 52); linie(g, 282, 42, 282, 60, 1.1); wort(g, 294, 46, 'Spalt', 'weg'); pf(g, 590, 92, 484, 92, 'blau'); })],
    ['Der Ring liegt nur auf der Rundung auf. Er steht nicht sicher und kann schief sitzen. Die Axialkraft drückt dann auf eine schmale Kante statt auf die ganze Schulter.', kehle(76, 42, (g) => { pf(g, 590, 92, 484, 92); wort(g, 500, 80, 'F axial', 'kraft'); pf(g, 296, 150, 272, 168); })],
    ['Richtig ist es umgekehrt. Die Rundung der Welle ist kleiner als die Ringkante. Dann hat sie unter der Kante Platz. Der Ring liegt flach an der Schulter an.', kehle(18, 0, (g) => { strich(g, 'M240,64 V150', 'gut', 6); wort(g, 228, 100, 'liegt an', 'gut', R); ring(g, 252, 178, 22, 'gut'); })],
    ['Falsch ist also: <b>Der Übergangsradius ist grösser als die Ringkante</b>. Kleiner wäre genau richtig. Das Tabellenbuch nennt den grössten erlaubten Radius r_as max.', solo('lagerKehle', false, { u: true, zeigen: true })],
  ]),
  gt25: (p) => {
    const v = ab('rwdr', p);
    return E([
      ['Die Welle wird von links durch den Dichtring geschoben. Die Lippe ist aus Gummi und etwas enger als die Welle. Welche Kante der Welle trifft sie zuerst?', v.frage((g) => ring(g, 330, 122, 20))],
      [`In ${v.S} ist die Kante scharf. Die Lippe hängt tiefer als die Oberseite der Welle. Die Welle trifft sie von vorn.`, lippe(416, false, 0, (g) => { ring(g, 418, 130, 20, 'weg'); pf(g, 180, 146, 300, 146, 'blau'); })],
      ['Beim Weiterschieben schneidet die Kante in das Gummi oder klappt die Lippe um. Der Schaden ist klein. Später läuft genau dort das Öl aus.', lippe(416, false, 0, (g) => { riss(g, 'M414,116 L424,120 L418,126 L430,131'); wort(g, 448, 168, 'Lippe verletzt', 'weg'); pf(g, 480, 154, 434, 132, 'weg', 2); })],
      [`In ${v.G} beginnt die Welle kleiner. Die Schräge hat 15° bis 30°. Sie schiebt sich unter die Lippe und hebt sie langsam an. Die Lippe wird nur gedehnt.`, lippe(486, true, 10, (g) => { pf(g, 180, 146, 300, 146, 'blau'); strich(g, 'M402,120 L486,160', 'gut', 5); wort(g, 500, 176, 'hebt sie an', 'gut'); })],
      [`Besser ist <b>${v.G}, weil die Einführschräge die Lippe schont</b>. Die scharfe Kante dichtet nicht. Gedichtet wird auf der glatten, runden Fläche dahinter.`, v.ende],
    ]);
  },
  gt26: (p) => {
    const v = ab('klemmlaenge', p);
    return E([
      ['L_k ist die Klemmlänge: vom Schraubenkopf bis zum ersten tragenden Gewindegang. Dieses Stück der Schraube wird beim Anziehen gedehnt. Vergleiche die Länge.', v.frage((g) => gelb(g, 'M330,76 V98', 14), (g) => gelb(g, 'M330,27 V121', 14))],
      ['Eine angezogene Schraube wirkt wie eine gespannte Feder. Beide haben hier die gleiche Kraft. Die kurze ist steif und dehnt sich nur wenig. Die lange dehnt sich viel mehr.', feder(false)],
      ['Beim Rütteln drücken sich raue Stellen flach. Das heisst Setzen. Beide verlieren gleich viel Dehnung. Bei der kurzen ist das viel, sie verliert viel Kraft. Bei der langen macht es wenig aus.', feder(true)],
      [`${v.G} nutzt das: Hülse unter dem Kopf und ein tiefer beginnendes Gewinde. So wird L_k mindestens 5d lang. Die Klemmkraft bleibt, die Schraube dreht sich schwerer los.`, v.gut((g) => { gelb(g, 'M330,27 V121', 14); pf(g, 236, 88, 314, 125, 'gut', 2); wort(g, 228, 90, 'Gewinde tiefer', 'gut', R); })],
      [`Besser ist <b>${v.G}, weil die Klemmlänge mindestens 5d beträgt</b>. Die Hülse ersetzt kein Gewinde. Sie macht nur das gedehnte Stück länger.`, v.ende],
    ]);
  },
  gt46: (p) => {
    const d = p.d, L = p.k * d, fall = p.k < 2 ? 'Fall I: L_k < 2d' : p.k < 5 ? 'Fall II/III: 2d ≤ L_k < 5d' : 'Fall IV: L_k ≥ 5d', g = p.k < 2 ? `${fmt(L)} mm ist kleiner als ${2 * d} mm` : p.k < 5 ? `${fmt(L)} mm liegt zwischen ${2 * d} mm und ${5 * d} mm` : `${fmt(L)} mm ist grösser als ${5 * d} mm`;
    return E([
      [gegGes(`Gewinde M${d}, a) Fall IV, b) ${l(`L_k = ${fmt(L)} mm`)}`, 'a) L<sub>k,min</sub> in mm, b) der Fall'), solo('klemmlaenge', true)],
      [`M${d} heisst: Der Nenndurchmesser d ist ${d} mm. Die Klemmlänge wird immer mit d verglichen. Eine dicke Schraube braucht darum auch eine längere Klemmlänge.`, bild(200, 'Nenndurchmesser der Schraube', (s) => { weg(s, 'M120,60 H180 V140 H120 Z M180,78 H520 V122 H180 Z', { fill: '#fff' }); linie(s, 330, 84, 520, 84, 1.2); linie(s, 330, 116, 520, 116, 1.2); linie(s, 330, 78, 330, 122, 2.4); linie(s, 524, 78, 566, 78, 1.1); linie(s, 524, 122, 566, 122, 1.1); dopp(s, 560, 78, 560, 122); wort(s, 572, 107, `d = ${d}`, 'blau', { 'font-size': 18 }); wort(s, 425, 160, `M${d}`, 'blau', M); })],
      ['a) Fall IV ist am sichersten gegen Losdrehen. Er beginnt bei 5d.', strahl(d, { vier: true })],
      [`${eq(`L<sub>k,min</sub> = 5 · ${d} mm = ${5 * d} mm`)}.`, mitZeilen(solo('klemmlaenge', true, { z: (g2) => gelb(g2, 'M330,27 V121', 14) }), [`L_k,min = ${5 * d} mm`], { resultat: true })],
      [`b) Rechne die Grenzen in mm: 2d = 2 · ${d} mm = ${2 * d} mm und 5d = ${5 * d} mm.`, strahl(d, { mm: true })],
      [`Trag ${fmt(L)} mm ein: ${g}. Das ist <b>${fall}</b>.`, strahl(d, { mm: true, k: p.k })],
      [`Kontrolle: Teile durch d. ${eq(`${fmt(L)} mm : ${d} mm = ${fmt(p.k, 1)}`)}. Die Klemmlänge ist also ${fmt(p.k, 1)}-mal d. ${p.k < 2 ? 'Das ist weniger als 2.' : p.k < 5 ? 'Das liegt zwischen 2 und 5.' : 'Das ist mehr als 5.'}`, strahl(d, { k: p.k })],
    ]);
  },
  gt50: () => E([
    ['Die Nabe drückt nach rechts auf den Sicherungsring. Verfolge die Kraft weiter. Welches Stück der Welle hält am Schluss dagegen?', solo('ringRand', false, { z: (g) => ring(g, 530, 64, 24) })],
    ['Gross siehst du den Weg: Nabe, Ring, rechte Nutwand. Dahinter liegt nur der schmale Bund. Er muss die ganze Kraft aufnehmen.', bund(34, false, (g) => { pf(g, 140, 54, 288, 54); wort(g, 206, 46, 'F', 'kraft', M); pf(g, 322, 118, 354, 118); ton(g, 'M340,90 H364 L374,100 V150 H340 Z', WARM, 0.7); wort(g, 400, 126, 'schmaler Bund', 'weg'); })],
    ['Der Bund hängt nur unten an der Welle, auf der kurzen Breite n. Ist n zu klein, reisst er dort ab. Ring und Nabe rutschen von der Welle.', bund(34, true, (g) => { bruchLinie(g, 34); weg(g, 'M392,84 H416 L426,94 V146 L392,142 Z', { fill: '#fff' }); pf(g, 434, 118, 480, 118, 'weg'); wort(g, 488, 124, 'bricht aus', 'weg'); })],
    ['Sitzt die Nut weiter innen, wird der Bund breiter. Die Fläche, die hält, wird grösser. Im Tabellenbuch steht das kleinste erlaubte n. Für eine 30er Welle: n min = 2,1 mm.', bund(150, false, (g) => { strich(g, 'M340,150 H490', 'gut', 5); dopp(g, 340, 76, 490, 76); linie(g, 490, 66, 490, 96, 1.1); wort(g, 415, 68, 'n', 'blau', M); wort(g, 415, 180, 'hält', 'gut', M); })],
    ['Also: <b>Nut weiter vom Wellenende wegsetzen</b>. Eine tiefere Nut hilft nicht. Der Bund bleibt gleich schmal, und die Welle wird erst noch dünner.', solo('ringRand', true, { u: true, zeigen: true })],
  ]),
  gt51: (p) => {
    const v = ab('oringNut', p);
    return E([
      ['Der O-Ring liegt in der Nut. Oben ist das zweite Teil, dazwischen ein feiner Spalt. Durch ihn will das Öl hindurch. Wo berührt der Ring die beiden Teile?', v.frage((g) => { gelb(g, 'M290,60 H370', 7); })],
      [`In ${v.S} ist die Nut tiefer als der Ring dick ist. Oben berührt er nichts. Das Öl läuft einfach über ihn hinweg.`, v.schlecht((g) => { pfBogen(g, 'M130,62 H250 Q330,56 410,62 H520', 'blau'); wort(g, 132, 50, 'Öl', 'blau'); wort(g, 330, 48, 'Lücke', 'weg', M); })],
      [`In ${v.G} ist die Nut flacher als der Ring dick ist. Beim Zusammenbau wird er platt gedrückt. Er will zurück in die runde Form und drückt darum gegen beide Teile.`, v.gut((g) => { pf(g, 330, 88, 330, 62, 'gut'); pf(g, 330, 98, 330, 124, 'gut'); strich(g, 'M300,60 H360 M300,126 H360', 'gut', 6); pf(g, 130, 62, 230, 62, 'blau'); wort(g, 132, 50, 'Öl', 'blau'); wort(g, 384, 50, 'dicht', 'gut'); })],
      [`Ein Beispiel aus dem Tabellenbuch: Schnur d₂ = 3,53 mm, Nuttiefe h = 2,7 mm. ${eq('3,53 mm − 2,7 mm = 0,83 mm')}. Um so viel wird der Ring gepresst. Zur Seite hat er in der breiteren Nut Platz.`, bild(200, 'Schnurdicke und Nuttiefe', (s) => {
        linie(s, 40, 168, 600, 168, 2.4); oval(s, 170, 98, 70, 70, '#3c4650'); dopp(s, 262, 28, 262, 168); linie(s, 170, 28, 270, 28, 1.1); wort(s, 272, 104, '3,53', 'blau');
        s.append(el('rect', { x: 382, y: 61, width: 124, height: 107, rx: 34, fill: '#3c4650' })); dopp(s, 528, 61, 528, 168); linie(s, 360, 61, 538, 61, 2.4); wort(s, 540, 120, '2,7', 'blau'); wort(s, 444, 48, 'gepresst', 'gut', M); wort(s, 170, 194, 'lose', 'grau', M); wort(s, 444, 194, 'eingebaut', 'grau', M);
      })],
      [`Besser ist <b>${v.G}, weil die Nut den Ring zusammenpresst</b>. Frei rollen darf er nicht. Ein loser Ring dichtet nirgends.`, v.ende],
    ]);
  },
};
