// Bild-Erklärung Karte «Dreh-, fräs- und bohrgerecht»: gt10–gt19, gt42, gt43. Das Werkzeug steht mit im Bild:
// Schleifscheibe, Gewindestahl, Spiralbohrer, Gewindebohrer, Schaftfräser. Freistich E/F nach Normen-Auszug S. 226.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, txt } from '../../../core/draw/svg';
import { E, dazu, type Bild } from '../../../core/schritte';
import * as B from './bilder';
import { FARBE, M, R, WARM, WERKZEUG, ab, achse, bild, bogen, bohrer, dopp, gelb, linie, oval, paar, pf, pfBogen, ring, riss, schraffur, solo, strich, ton, weg, wort, type S } from './erklaerung-bilder';

const grauForm = { fill: WERKZEUG, stroke: C.GRAU, 'stroke-width': 2 };
const teilH = (g: S, d: string) => weg(g, d, { fill: schraffur(g) });

// ---------- Schleifen in die Ecke ----------
type Ecke = 'scharf' | 'E' | 'F';
/** Ecke gross im Schnitt: Planfläche bei x = 200, Zylinder bei y = 170. */
const ecke = (art: Ecke, z: (g: S) => void, h = 240): Bild => bild(h, 'Ecke am Absatz, vergrössert', (s) => {
  const p = { scharf: 'V170 H600', E: 'V172 Q200,190 218,190 H262 L300,170 H600', F: 'V100 L188,168 Q188,190 210,190 H262 L300,170 H600' }[art];
  teilH(s, `M60,20 H200 ${p} V224 H60 Z`);
  z(s);
});
const scheibe = (g: S, r = 28) => weg(g, `M202,24 H330 V${168} H${202 + r} Q202,168 202,${168 - r} Z`, grauForm);
/** Lagerring mit kleiner Kantenrundung, um dx von der Planfläche weg. */
const lagerring = (g: S, dx: number) => { teilH(g, `M${200 + dx},60 H${380 + dx} V170 H${214 + dx} Q${200 + dx},170 ${200 + dx},156 Z`); wort(g, 392 + dx, 116, 'Lager-Innenring'); };

// ---------- Bohren ----------
/** Bohrer an einer Fläche oben. steigung 0 = eben. */
const ansatz = (steigung: number, z: (g: S) => void, neig = 0): Bild => bild(250, 'Bohrer setzt an', (s) => {
  const y = (x: number) => 160 - (x - 320) * steigung;
  teilH(s, `M120,240 V${y(120)} L520,${y(520)} V240 Z`);
  bohrer(s, 320, 172, 80, 152, neig);
  z(s);
});
/** Bohrer tritt unten aus. */
const austritt = (steigung: number, z: (g: S) => void): Bild => bild(250, 'Bohrer tritt aus', (s) => {
  const y = (x: number) => 150 + (x - 320) * steigung;
  teilH(s, `M120,60 H280 V${y(280)} L120,${y(120)} Z`); teilH(s, `M360,60 H520 V${y(520)} L360,${y(360)} Z`);
  bohrer(s, 320, 176, 80, 172);
  z(s);
});
/** Sackloch gross: Grund spitz oder flach, tief bis y. */
const grund = (g: S, x: number, spitz: boolean, w = 80) => {
  teilH(g, spitz ? `M${x - 110},50 H${x - w / 2} V120 L${x},${120 + w * 0.29} L${x + w / 2},120 V50 H${x + 110} V170 H${x - 110} Z` : `M${x - 110},50 H${x - w / 2} V120 H${x + w / 2} V50 H${x + 110} V170 H${x - 110} Z`);
  linie(g, x - w / 2, 50, x + w / 2, 50, 2.4); if (spitz) linie(g, x - w / 2, 120, x + w / 2, 120, 2.4); achse(g, x, 36, x, 156);
};
/** Gewindebohrer im Sackloch: Anschnitt unten kegelig. yg = Lochgrund. */
const gewBohrer = (yg: number, z: (g: S) => void): Bild => bild(280, 'Gewindebohrer im Sackloch', (s) => {
  teilH(s, `M150,60 H276 V${yg} L320,${yg + 25} L364,${yg} V60 H490 V266 H150 Z`);
  const y1 = 190, y0 = 150; // Anschnitt von y0 bis y1
  weg(s, `M262,16 H378 V${y0} L352,${y1} H288 L262,${y0} Z`, grauForm);
  for (let y = 34; y < y0; y += 14) linie(s, 262, y + 5, 378, y - 5, 1.2, { stroke: C.GRAU });
  linie(s, 262, 60, 262, y0, 2.4); linie(s, 378, 60, 378, y0, 2.4);
  z(s);
});

// ---------- Fräsen ----------
const taschenEcke = (r: number, z: (g: S) => void): Bild => bild(250, 'Taschenecke von oben, vergrössert', (s) => {
  s.append(el('rect', { x: 80, y: 16, width: 480, height: 224, fill: '#fff', stroke: 'none' }));
  teilH(s, `M80,16 H560 V60 H${160 + r} ${r ? `A${r},${r} 0 0 0 160,${60 + r}` : 'H160'} V240 H80 Z`);
  z(s);
});
const fraeser = (g: S, x: number, y: number, r: number, t = 'Fräser') => { oval(g, x, y, r, r, WERKZEUG, 0.85, { stroke: C.L, 'stroke-width': 2.4, 'stroke-dasharray': '7 4' }); if (t) wort(g, x, y + 7, t, 'blau', M); };

// ---------- gt43 ----------
const ORT: Record<B.Fehler, [number, number]> = { fase: [114, 101], freistich: [198, 101], rundung: [334, 80], auslauf: [476, 98] };
const STELLEN: { k: B.Fehler; n: string; gut: string; weg: string }[] = [
  { k: 'fase', n: 'Wellenende links', gut: 'Die Kante ist abgeschrägt. Die Fase führt das Lager beim Aufschieben.', weg: 'Die Kante ist scharf. Das Lager hakt beim Aufschieben ein. Es fehlt eine Fase.' },
  { k: 'freistich', n: 'Absatz am geschliffenen Lagersitz', gut: 'In der Ecke ist eine Rille. Die Schleifscheibe kann auslaufen.', weg: 'Die Ecke ist einfach nur scharf. Die Schleifscheibe kommt nicht ganz hinein. Es fehlt ein Freistich.' },
  { k: 'rundung', n: 'Übergang vom Bund', gut: 'Der Übergang ist gerundet. Die Kerbwirkung bleibt klein.', weg: 'Der Übergang ist scharf. Dort drängen sich die Kraftlinien. Es fehlt eine Rundung.' },
  { k: 'auslauf', n: 'Gewinde rechts', gut: 'Vor dem Gewinde ist eine Rille. Der Gewindestahl kann auslaufen.', weg: 'Das Gewinde geht bis an den Absatz. Das Werkzeug kann nicht auslaufen. Es fehlt der Gewindeauslauf.' },
];
/** Welle mit allen Absatzkanten über den ganzen grösseren ⌀. n = so viele Stellen sind beurteilt. */
const welle = (ok: Record<B.Fehler, boolean>, n: number, hier = -1): Bild => dazu(() => B.welle(ok), (s) => {
  const k = (x: number, r: number) => linie(s, x, 130 - r, x, 130 + r, 2.4);
  if (ok.fase) k(122, 34);
  if (ok.freistich) { k(190, 34); k(206, 64); } else k(206, 64);
  k(330, 64); k(470, ok.auslauf ? 46 : 46); if (ok.auslauf) k(488, 22); k(578, 34);
  STELLEN.forEach((q, i) => {
    const [x, y] = ORT[q.k];
    if (i < n) ring(s, x, y, 16, ok[q.k] ? 'gut' : 'weg'); else if (i === hier || hier === 9) ring(s, x, y, 16);
    if (hier === 9) wort(s, i === 1 ? x - 8 : x, i === 0 || i === 1 ? 192 : 40, String(i + 1), 'ink', { ...M, 'font-weight': 700 });
  });
  if (n) wort(s, 24, 236, `Fehler bisher: ${STELLEN.slice(0, n).filter((q) => !ok[q.k]).length}`, 'weg', { 'font-size': 21 });
});

export const SPANEND: SchrittMap = {
  gt10: (p) => {
    const v = ab('freistich', p);
    return E([
      ['Der dünne Teil der Welle wird geschliffen (blau). Links steht der Absatz im Weg. Schau auf die Ecke: Kommt die Scheibe ganz hinein?', v.frage((g) => ring(g, 304, 112, 20))],
      [`So sieht die Ecke in ${v.S} gross aus. Jede Schleifscheibe hat eine kleine Rundung an der Kante. In der Ecke bleibt darum Werkstoff stehen (orange).`, ecke('scharf', (g) => { scheibe(g); ton(g, 'M200,140 Q202,168 230,170 H200 Z', FARBE.weg, 0.95); wort(g, 266, 96, 'Scheibe', 'grau', M); wort(g, 350, 150, 'Rest bleibt', 'weg'); pf(g, 346, 146, 224, 162, 'weg', 2); })],
      ['Später schiebst du ein Lager auf. Es stösst an diesen Rest. Zwischen Lager und Planfläche bleibt ein Spalt. Das Lager sitzt nicht richtig an.', ecke('scharf', (g) => { ton(g, 'M200,134 Q202,168 236,170 H200 Z', FARBE.weg, 0.95); lagerring(g, 18); pf(g, 160, 44, 206, 74, 'weg', 2.4); wort(g, 154, 44, 'Spalt', 'weg', R); })],
      [`In ${v.G} ist vorher eine kleine Rille gedreht: der <b>Freistich</b>. Die Scheibe läuft in die Rille aus. Der Sitz wird bis zum Ende sauber.`, ecke('E', (g) => { scheibe(g); wort(g, 266, 96, 'Scheibe', 'grau', M); wort(g, 350, 212, 'läuft frei aus', 'gut'); pf(g, 346, 204, 262, 182, 'gut', 2); })],
      ['Jetzt liegt das Lager satt an der Planfläche an. Die Rille ist im Grund gerundet, damit die Kerbe klein bleibt.', ecke('E', (g) => { lagerring(g, 0); ring(g, 200, 100, 16, 'gut', 46); wort(g, 166, 106, 'liegt an', 'gut', R); })],
      [`Besser ist <b>${v.G}, weil die Scheibe in den Freistich ausläuft</b>. Ganz scharf schleifen geht nicht: Die Rundung der Scheibe ist immer da.`, v.ende],
    ]);
  },
  gt11: () => {
    const stahl = (g: S, x: number, y: number) => weg(g, `M${x - 14},${y - 44} H${x + 14} V${y - 16} L${x},${y} L${x - 14},${y - 16} Z`, grauForm);
    const mutter = (g: S, x: number) => { for (const [a, b] of [[22, 78], [132, 188]]) teilH(g, `M${x},${a} H${x + 70} V${b} H${x} Z`); };
    return E([
      ['Links ist ein dicker Bund, rechts ein Gewinde bis ganz an den Bund. Stell dir das Werkzeug vor. Es schneidet von rechts nach links.', solo('gewindeauslauf', false, { z: (g) => { pf(g, 560, 30, 330, 30, 'blau'); } })],
      ['Der Gewindestahl läuft pro Umdrehung eine Steigung nach links. Am Ende muss er aus dem Werkstoff heraus. Hier ist kein Platz. Er fährt in den Bund.', solo('gewindeauslauf', false, { z: (g) => { stahl(g, 296, 76); pf(g, 400, 42, 318, 42, 'weg'); ring(g, 284, 66, 18, 'weg'); wort(g, 408, 48, 'Gewindestahl', 'grau'); } })],
      ['Hört man früher auf, sind die letzten Gänge nicht tief genug. Eine Mutter klemmt dort. Sie kommt nicht bis an den Bund.', solo('gewindeauslauf', false, { z: (g) => { ton(g, 'M281,70 H318 V140 H281 Z', FARBE.weg, 0.3); mutter(g, 320); wort(g, 402, 40, 'Mutter klemmt', 'weg'); } })],
      ['Eine Rille vor dem Bund löst beides. Der Stahl läuft frei in der Rille aus. Die Mutter liegt am Bund an. Das ist ein Gewindefreistich.', solo('gewindeauslauf', true, { u: true, z: (g) => { mutter(g, 282); wort(g, 364, 40, 'Mutter liegt am Bund an', 'gut'); } })],
      ['Verletzt ist also: <b>Gewinde braucht einen Auslauf oder Freistich</b>. Ein grösserer Bund hilft nicht. Das Werkzeug hätte immer noch keinen Platz.', solo('gewindeauslauf', false, { u: true, zeigen: true })],
    ]);
  },
  gt12: () => E([
    ['Die Fläche oben ist schräg. Der Spiralbohrer hat vorne zwei Schneiden. Überlege: Fangen beide gleichzeitig an zu schneiden?', solo('bohreransatz', false)],
    ['Gross siehst du es. Rechts liegt die Fläche höher. Dort steckt die Schneide schon im Werkstoff. Die linke ist noch fast ganz in der Luft.', ansatz(0.36, (g) => { ring(g, 344, 156, 22, 'weg'); wort(g, 376, 112, 'schneidet', 'weg'); wort(g, 266, 140, 'in der Luft', 'grau', R); })],
    ['Darum drückt die Kraft auch nur von einer Seite. Sie schiebt den Bohrer zur tiefen Seite weg. Er biegt sich, die Bohrung wird schief.', ansatz(0.36, (g) => { pf(g, 432, 108, 366, 146); wort(g, 440, 106, 'F', 'kraft'); pf(g, 262, 120, 210, 120, 'weg'); wort(g, 200, 126, 'weg', 'weg', R); }, 30)],
    ['Also: <b>Der Bohrer verläuft und kann brechen</b>. «Nur stumpfer» stimmt nicht. Schlimm ist der seitliche Druck, nicht die Abnützung.', solo('bohreransatz', false, { u: true, zeigen: true })],
    ['Besser ist eine ebene Fläche, senkrecht zum Bohrer. Beide Schneiden fassen gleichzeitig. Links und rechts drückt es gleich stark, der Bohrer bleibt gerade.', ansatz(0, (g) => { pf(g, 210, 128, 276, 152, 'gut'); pf(g, 430, 128, 364, 152, 'gut'); wort(g, 440, 122, 'gleich stark', 'gut'); })],
  ]),
  gt13: (p) => {
    const v = ab('bohraustritt', p);
    return E([
      ['Der Bohrer kommt von oben und tritt unten aus. Entscheidend ist der letzte Moment. Schau, wie die untere Fläche zum Bohrer steht.', v.frage((g) => ring(g, 330, 136, 40, 'gelb', 22))],
      [`In ${v.S} ist die Unterseite schräg. Links ist der Bohrer schon im Freien. Rechts steckt er noch im Werkstoff und schneidet weiter.`, austritt(0.3, (g) => { ring(g, 354, 158, 20, 'weg'); wort(g, 392, 226, 'schneidet noch', 'weg'); wort(g, 262, 206, 'schon frei', 'grau', R); })],
      ['Die Kraft wirkt nur noch rechts. Sie drückt den Bohrer nach links. Er kann einhaken und brechen. Am Rand bleibt viel Grat stehen.', austritt(0.3, (g) => { pf(g, 440, 206, 362, 172); wort(g, 450, 212, 'F', 'kraft'); pf(g, 268, 206, 210, 206, 'weg'); riss(g, 'M360,162 L364,174 L369,164 L374,177 L379,167'); wort(g, 200, 212, 'Druck nach links', 'weg', R); })],
      [`In ${v.G} ist die Austrittsfläche eben und senkrecht zum Bohrer. Beide Schneiden kommen gleichzeitig heraus. Nichts drückt zur Seite.`, austritt(0, (g) => { linie(g, 200, 150, 280, 150, 5, { stroke: C.M }); linie(g, 360, 150, 440, 150, 5, { stroke: C.M }); wort(g, 380, 206, 'beide gleichzeitig', 'gut'); })],
      [`Besser ist <b>${v.G}, weil die Bohrung eben austritt</b>. An der Länge liegt es nicht. Beide Bohrungen sind fast gleich lang.`, v.ende],
    ]);
  },
  gt14: () => E([
    ['Ein Sackloch hört mitten im Werkstück auf. Hier ist der Grund flach gezeichnet. Frage dich: Welches Werkzeug macht dieses Loch?', solo('sackloch', false, { z: (g) => ring(g, 325, 130, 26) })],
    ['Löcher bohrt man normal mit einem Spiralbohrer. Seine Spitze ist ein Kegel mit 118°.', bild(250, 'Spitze vom Spiralbohrer', (g) => { bohrer(g, 320, 170, 90, 164); bogen(g, 320, 170, 60, 31, 149, { stroke: C.M, 'stroke-width': 2.4 }); linie(g, 320, 170, 400, 122, 1.1); linie(g, 320, 170, 240, 122, 1.1); wort(g, 390, 104, '118°', 'gut'); wort(g, 320, 206, 'Spiralbohrer', 'grau', M); })],
    ['Diese Spitze bleibt im Grund zurück. In der Zeichnung stellt man den Kegel mit 120° dar. Die Kante am Übergang wird mitgezeichnet.', bild(220, 'Grund mit Bohrspitze', (g) => { grund(g, 320, true); bogen(g, 320, 143, 34, 30, 150, { stroke: C.M, 'stroke-width': 2.4 }); linie(g, 340, 114, 446, 28, 1.1, { stroke: C.M }); wort(g, 452, 30, '120°', 'gut'); wort(g, 320, 202, 'Form der Bohrspitze', 'gut', M); })],
    ['Ein flacher Grund braucht nach dem Bohren ein zweites Werkzeug, zum Beispiel einen Flachsenker. Das kostet Zeit. Hier bringt es nichts.', paar({ t: 'ein Werkzeug', gut: true, z: (g) => grund(g, 152, true, 60) }, { t: 'zwei Werkzeuge', gut: false, z: (g) => grund(g, 152, false, 60) }, 176)],
    ['Verbesserung: <b>Bohrungsgrund mit der Bohrspitze darstellen</b>. Eine Rundung im Grund macht der Spiralbohrer auch nicht. Auch dafür bräuchte es ein anderes Werkzeug.', solo('sackloch', true, { u: true, zeigen: true })],
  ]),
  gt15: () => E([
    ['Ein Gewinde im Sackloch entsteht in zwei Schritten. Zuerst bohrt man das Kernloch. Dann schneidet der Gewindebohrer das Gewinde. Schau, wo beide aufhören.', solo('sackgewinde', false, { z: (g) => gelb(g, 'M298,140 H352') })],
    ['Der Gewindebohrer ist vorne kegelig. Dieser Teil heisst Anschnitt. Er schneidet noch kein volles Gewinde.', gewBohrer(214, (g) => { ton(g, 'M262,150 H378 L352,190 H288 Z', WARM, 0.6); pf(g, 440, 40, 384, 168, 'weg', 2); wort(g, 446, 40, 'Anschnitt', 'weg'); })],
    ['Soll das Gewinde bis zum Grund voll sein, müsste der Bohrer tiefer. Er steht aber schon unten an. Auch die Späne haben keinen Platz. Er klemmt und bricht.', gewBohrer(184, (g) => { ring(g, 320, 190, 54, 'weg', 24); wort(g, 440, 206, 'stösst an', 'weg', M); })],
    ['Ist die Bohrung tiefer, bleibt unten Luft. Dort haben Anschnitt und Späne Platz. Oben ist das Gewinde voll geschnitten.', gewBohrer(226, (g) => { dopp(g, 398, 192, 398, 226); wort(g, 408, 216, 'Luft', 'gut'); linie(g, 356, 226, 404, 226, 1.1); linie(g, 356, 192, 404, 192, 1.1); })],
    ['Verletzt ist: <b>Die Bohrung muss tiefer als das Gewinde sein</b>. Gleich tief reicht nicht. Dann fehlt genau der Platz für den Anschnitt.', dazu(solo('sackgewinde', true, { u: true, zeigen: true }), () => undefined)],
  ]),
  gt16: (p) => {
    const v = ab('innenecke', p);
    return E([
      ['Die Tasche wird mit einem Schaftfräser gefräst. Von oben ist er ein Kreis (gestrichelt). Welche Eckform kann ein Kreis ganz ausfüllen?', v.frage((g) => ring(g, 232, 60, 26))],
      [`${v.S} verlangt eine scharfe Ecke. Der Fräser berührt beide Wände. In die Spitze der Ecke kommt er nicht. Dort bleibt Werkstoff stehen (orange).`, taschenEcke(0, (g) => { fraeser(g, 230, 130, 70); ton(g, 'M160,130 A70,70 0 0 1 230,60 H160 Z', FARBE.weg, 0.8); wort(g, 330, 100, 'Rest bleibt stehen', 'weg'); pf(g, 326, 94, 186, 78, 'weg', 2); })],
      ['Hilft ein kleinerer Fräser? Der Rest wird kleiner, verschwindet aber nie. Und ein dünner Fräser braucht viel länger.', taschenEcke(0, (g) => { fraeser(g, 230, 130, 70, ''); fraeser(g, 195, 95, 35, ''); fraeser(g, 175, 75, 15, ''); ton(g, 'M160,75 A15,15 0 0 1 175,60 H160 Z', FARBE.weg, 1); wort(g, 330, 100, 'Rest immer noch da', 'weg'); })],
      [`In ${v.G} hat die Ecke einen Radius. Er ist so gross wie der Fräserradius oder grösser. Der Fräser fährt durch, und die Ecke ist fertig.`, taschenEcke(84, (g) => { fraeser(g, 232.7, 132.7, 68, ''); pfBogen(g, 'M228,232 V144 A16,16 0 0 1 244,128 H400', 'gut'); wort(g, 410, 134, 'fährt durch', 'gut'); })],
      [`Besser ist <b>${v.G}, weil der Eckradius zum Fräser passt</b>. Ein Eckradius kleiner als der Fräser hilft nicht: Auch dann bleibt Werkstoff stehen.`, v.ende],
    ]);
  },
  gt17: () => {
    const ende = (bohrung: boolean, z: (g: S) => void): Bild => bild(230, 'Wellenende und Spitze im Schnitt', (s) => {
      teilH(s, bohrung ? 'M250,30 H560 V200 H250 V150 L311,115 L250,80 Z' : 'M250,30 H560 V200 H250 Z');
      const x = bohrung ? 306 : 249; weg(s, `M60,80 H${x - 60} L${x},115 L${x - 60},150 H60 Z`, grauForm);
      if (bohrung) linie(s, 250, 80, 250, 150, 2.4);
      achse(s, 40, 115, 590, 115); z(s);
    });
    return E([
      ['Die Welle hält nur an ihren zwei Enden. Links und rechts drückt je eine Spitze. Dazwischen dreht sie sich. Was gibt ihr seitlich Halt?', solo('zentrier', false)],
      ['Die Stirnflächen sind flach. Jede Spitze berührt sie nur in einem Punkt. Drückt der Drehmeissel von der Seite, rutscht die Welle weg.', solo('zentrier', false, { z: (g) => { pf(g, 320, 20, 320, 66); wort(g, 334, 40, 'F vom Drehmeissel', 'kraft'); ring(g, 190, 105, 16, 'weg'); ring(g, 450, 105, 16, 'weg'); strich(g, 'M190,84 H450 V154 H190 Z', 'weg', 2.2, { 'stroke-dasharray': '7 5' }); wort(g, 320, 182, 'rutscht weg', 'weg', M); } })],
      ['Eine Zentrierbohrung ist eine kleine Senkung mit 60°. Die Spitze hat den gleichen Kegel. So liegt sie rundherum an und kann nicht zur Seite.', ende(true, (g) => { gelb(g, 'M250,81 L306,113 M250,149 L306,117'); bogen(g, 311, 115, 84, 150, 210, { stroke: C.M, 'stroke-width': 2.4 }); wort(g, 150, 112, '60°', 'gut', M); wort(g, 400, 80, 'Welle im Schnitt', 'grau', M); })],
      ['Beide Enden brauchen diese Senkung. Dann liegt die Drehachse fest. Man kann die Welle ausspannen und zum Schleifen wieder genau gleich einspannen.', solo('zentrier', true, { u: true, zeigen: true })],
      ['Es fehlen also <b>Zentrierbohrungen an beiden Enden</b>. Fasen reichen nicht. Sie sitzen aussen am Umfang, die Spitze greift aber in der Mitte an.', solo('zentrier', false, { u: true, zeigen: true })],
    ]);
  },
  gt18: (p) => {
    const v = ab('gleicheFreistiche', p);
    const meissel = (g: S, x: number, r: number, t: string, art: 'weg' | 'gut') => { weg(g, `M${x},20 H${x + 56} V${92 - r} Q${x + 56},92 ${x + 56 - r},92 H${x + 26} L${x},66 Z`, grauForm); wort(g, x + 28, 122, t, art, M); };
    const zeit = (g: S, y: number, t: string, felder: [string, number, string][]) => { let x = 96; wort(g, 20, y + 26, t, 'ink'); for (const [n, w, f] of felder) { g.append(el('rect', { x, y, width: w, height: 40, fill: f, stroke: '#fff', 'stroke-width': 2 })); if (n) txt(g, x + w / 2, y + 27, n, { ...M, 'font-size': 18, fill: '#fff', 'font-weight': 600 }); x += w; } };
    return E([
      ['Die Welle hat drei Absätze mit je einem Freistich. Lies in A und in B die drei Radien. Was fällt dir auf?', v.frage((g) => { for (const [x, y] of [[222, 41], [342, 71], [462, 101]]) g.append(el('rect', { x: x - 2, y, width: 136, height: 26, rx: 5, fill: 'none', stroke: '#e0b400', 'stroke-width': 3 })); })],
      [`${v.S} verlangt drei verschiedene Radien. Der Drehmeissel formt den Radius mit seiner Schneidenecke. Für jede Grösse braucht es ein anderes Werkzeug.`, bild(150, 'Drei verschiedene Drehmeissel', (g) => { meissel(g, 130, 5, 'R 0,4', 'weg'); meissel(g, 292, 12, 'R 1', 'weg'); meissel(g, 454, 20, 'R 1,6', 'weg'); })],
      ['Zwischen den Freistichen muss man jedes Mal das Werkzeug wechseln. Diese Zeit bringt nichts. Und jeder Wechsel ist eine Gelegenheit für Fehler.', bild(150, 'Ablauf mit und ohne Werkzeugwechsel', (g) => {
        const d = C.L, w = C.V; zeit(g, 20, v.S, [['drehen', 90, d], ['wechseln', 120, w], ['drehen', 90, d], ['wechseln', 120, w], ['drehen', 90, d]]); zeit(g, 86, v.G, [['drehen', 90, d], ['drehen', 90, d], ['drehen', 90, d]]);
      })],
      [`In ${v.G} haben alle drei den Radius R 1. Ein Werkzeug dreht sie nacheinander. Auch die Kontrolle ist einfacher: überall das gleiche Mass.`, bild(150, 'Ein Drehmeissel für alle', (g) => { meissel(g, 292, 12, 'R 1, R 1, R 1', 'gut'); })],
      [`Besser ist <b>${v.G}, weil alle Freistiche gleich gross sind</b>. Kleine Absätze brauchen nicht zwingend kleine Radien. Der Normen-Auszug nennt gleiche Form und Grösse als zweckmässig.`, v.ende],
    ]);
  },
  gt19: (p) => {
    const v = ab('gleicheHoehe', p);
    return E([
      ['Zwei Flächen am Teil werden gefräst (blau). Der Fräser fährt waagrecht darüber. Vergleiche die Höhe der beiden Flächen.', v.frage((g) => linie(g, 144, 50, 570, 50, 2, { stroke: '#e0b400', 'stroke-dasharray': '8 5' }))],
      [`In ${v.S} liegt die rechte Fläche tiefer. Der Fräser läuft links über die Fläche und rechts durch die Luft. Rechts passiert nichts.`, v.schlecht((g) => { linie(g, 144, 50, 570, 50, 1.6, { stroke: C.V, 'stroke-dasharray': '8 5' }); dopp(g, 520, 50, 520, 74); linie(g, 482, 74, 526, 74, 1.1); wort(g, 532, 70, 'Luft', 'weg'); })],
      ['Man muss den Fräser für die zweite Fläche neu einstellen. Das kostet Zeit. Und der Höhenunterschied stimmt nur so gut, wie man einstellt.', v.schlecht((g) => { wort(g, 218, 142, '1. Durchgang', 'weg', M); wort(g, 440, 142, '2. Durchgang', 'weg', M); pf(g, 300, 44, 300, 70, 'weg'); })],
      [`In ${v.G} liegen beide gleich hoch. Der Fräser fährt einmal durch und trifft beide. Sie liegen dann automatisch in einer Ebene.`, v.gut((g) => { linie(g, 144, 50, 570, 50, 2, { stroke: C.M, 'stroke-dasharray': '8 5' }); wort(g, 350, 142, 'ein Durchgang', 'gut', M); })],
      [`Besser ist <b>${v.G}, weil beide Flächen gleich hoch liegen</b>. Der Platz zwischen den Flächen ist nicht der Grund. Er ist in A und B gleich.`, v.ende],
    ]);
  },
  gt42: (p) => {
    const F = p.f === 'F', b: Bild = dazu(() => B.freistichForm(p.f), (s) => linie(s, F ? 292 : 300, F ? 110 : 50, F ? 292 : 300, 178, 2.4)), blau = { stroke: C.L, 'stroke-width': 7 };
    const plan = (g: S) => weg(g, 'M206,24 V98', blau), zyl = (g: S) => weg(g, 'M304,164 H596', blau);
    return E([
      ['Blau heisst: Diese Fläche wird nach dem Drehen noch bearbeitet, zum Beispiel geschliffen. In der Ecke treffen sich zwei Flächen. Prüfe beide einzeln.', b],
      ['Die erste Fläche ist der Zylinder rechts. Er ist blau. Die Schleifscheibe fährt nach links und braucht am Ende Platz. Der Freistich muss also in den Zylinder gehen.', dazu(b, (s) => { gelb(s, 'M334,110 H576', 12); pf(s, 480, 84, 360, 84, 'gut'); })],
      [F ? 'Die zweite Fläche ist die Planfläche am Absatz. Auch sie ist blau. Der Freistich muss also zusätzlich in die Planfläche gehen.' : 'Die zweite Fläche ist die Planfläche am Absatz. Sie ist nicht blau. Dort wird nichts mehr geschliffen. Die Planfläche braucht keine Rille.', dazu(b, (s) => { gelb(s, `M${F ? 292 : 300},54 V104`, 12); wort(s, 276, 84, F ? 'auch blau' : 'nicht blau', F ? 'gut' : 'grau', R); })],
      ['Vergleiche die Formen vergrössert. Form E geht nur in den Zylinder. Form F geht in den Zylinder und in die Planfläche.', () => {
        const s = ecke('E', zyl)(), t = ecke('F', (g) => { zyl(g); plan(g); })(); s.setAttribute('viewBox', '0 0 640 484'); s.dataset.blatt = '640 484';
        s.querySelector('rect')!.setAttribute('height', '484');
        const g = el('g', { transform: 'translate(0,240)' }); t.querySelectorAll(':scope > *').forEach((e) => { if (e.tagName !== 'defs' || e.querySelector('pattern[patternTransform]')) g.append(e); }); s.append(g);
        wort(s, 420, 80, 'Form E', F ? 'grau' : 'gut', { 'font-size': 24, 'font-weight': 700 }); wort(s, 420, 320, 'Form F', F ? 'gut' : 'grau', { 'font-size': 24, 'font-weight': 700 });
        return s;
      }],
      [`${F ? 'Zylinder und Planfläche sind blau' : 'Nur der Zylinder ist blau'}: Du wählst <b>Form ${p.f}</b>. ${F ? 'Bei Form E bliebe an der Planfläche ein Rest stehen.' : 'Form F wäre hier eine Rille zu viel.'} Form A und Form R sind Zentrierbohrungen.`, dazu(() => B.freistichForm(p.f, false), (s) => linie(s, F ? 292 : 300, F ? 110 : 50, F ? 292 : 300, 178, 2.4))],
    ]);
  },
  gt43: (p: { ok: Record<B.Fehler, boolean> }) => {
    const n = STELLEN.filter((q) => !p.ok[q.k]).length, namen = STELLEN.filter((q) => !p.ok[q.k]).map((q) => B.FEHLER_NAME[q.k]);
    return E([
      ['Geh die Welle von links nach rechts ab. Frage an jeder Stelle: Was passiert hier beim Drehen, Schleifen, Montieren oder unter Last? Führe eine Strichliste.', welle(p.ok, 0, 9)],
      ...STELLEN.map((q, i): [string, Bild] => [`Stelle ${i + 1}, ${q.n}: ${p.ok[q.k] ? `${q.gut} Das ist gut, kein Strich.` : `${q.weg} Das gibt einen Strich.`}`, welle(p.ok, i + 1)]),
      [`Zusammen sind es <b>${n} Fehler</b>. Es fehlt: ${namen.join(', ')}. Kontrolle: ${n} Fehler und ${4 - n} gute ${4 - n === 1 ? 'Stelle' : 'Stellen'} ergeben 4 Stellen. Keine ist vergessen.`, dazu(() => B.welle({ fase: true, freistich: true, rundung: true, auslauf: true }), (s) => { for (const [x, r] of [[122, 34], [190, 34], [206, 64], [330, 64], [470, 46], [488, 22], [578, 34]]) linie(s, x, 130 - r, x, 130 + r, 2.4); wort(s, 24, 236, 'so wäre alles gut', 'gut'); })],
    ]);
  },
};
