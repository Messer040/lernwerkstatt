// Bild-Erklärung Karte «Umformgerecht»: gt6–gt9. Im Bild: Strecken und Stauchen in der Biegezone, Fasern vom Walzen.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el } from '../../../core/draw/svg';
import { E, type Bild } from '../../../core/schritte';
import { M, WERKZEUG, R, WARM, ab, bild, gelb, linie, oval, paar, pf, riss, ring, schraffur, solo, strich, ton, weg, wort, type S } from './erklaerung-bilder';

const GR = Math.PI / 180;
/** Biegung gross: Innenradius ri, Blechdicke 60. Aussen orange (gestreckt), innen blau (gestaucht). */
const biegung = (ri: number, o: { risse?: boolean; faser?: boolean; text?: [string, string] } = {}): Bild => bild(270, 'Biegezone vergrössert', (s) => {
  const d = 60, ra = ri + d, rm = ri + d * 0.45, x0 = 190 - (ri > 30 ? 20 : 0), yu = 240, cx = x0 + ra, cy = yu - ra;
  const band = (a: number, b: number, f: string) => s.append(el('path', { d: `M${cx - a},${cy} A${a},${a} 0 0 0 ${cx},${cy + a} V${cy + b} A${b},${b} 0 0 1 ${cx - b},${cy} Z`, fill: f, stroke: 'none' }));
  band(ra, rm, '#ffd9ad'); band(rm, ri, '#cfe0f3');
  for (const a of [0, 22.5, 45, 67.5, 90]) { const c = Math.cos(a * GR), n = Math.sin(a * GR); linie(s, cx - ri * c, cy + ri * n, cx - ra * c, cy + ra * n, 1.4, { stroke: C.GRAU }); }
  weg(s, `M${cx - ra},20 V${cy} A${ra},${ra} 0 0 0 ${cx},${cy + ra} H600 V${cy + ri} H${cx} A${ri},${ri} 0 0 1 ${cx - ri},${cy} V20 Z`);
  if (o.faser) { strich(s, `M${cx - rm},20 V${cy} A${rm},${rm} 0 0 0 ${cx},${cy + rm} H600`, 'ink', 1.6, { 'stroke-dasharray': '16 4 2 4' }); wort(s, 596, cy + rm - 8, 'neutrale Faser', 'ink', R); }
  if (o.risse) for (const a of [30, 45, 60]) { const c = Math.cos(a * GR), n = Math.sin(a * GR), q = (r: number, v: number) => `${(cx - r * c + v * n).toFixed(1)},${(cy + r * n + v * c).toFixed(1)}`; riss(s, `M${q(ra + 1, -3)} L${q(ra - 9, 4)} L${q(ra - 17, -3)} L${q(ra - 25, 2)}`); }
  const [ti, ta] = o.text ?? ['innen: gestaucht', 'aussen: gestreckt'];
  wort(s, cx + 14, cy + ri - 16, ti, 'blau'); wort(s, x0 - 8, 262, ta, 'weg');
});
/** Blech nach dem Biegen mit Schraube im Loch. nah = Loch an der Biegung. */
const mitSchraube = (nah: boolean) => (g: S) => {
  const h = schraffur(g), x = nah ? 92 : 190, k = nah ? -14 : 0;
  g.append(el('path', { d: 'M40,20 H54 V92 A24,24 0 0 0 78,116 H270 V130 H78 A38,38 0 0 1 40,92 Z', fill: h, stroke: C.INK, 'stroke-width': 2.4 }));
  const s = el('g', { transform: `rotate(${k} ${x} 116)` });
  s.append(el('rect', { x: x - 7, y: 114, width: 14, height: 44, fill: WERKZEUG, stroke: C.INK, 'stroke-width': 2 }), el('rect', { x: x - 22, y: 98, width: 44, height: 16, fill: WERKZEUG, stroke: C.INK, 'stroke-width': 2 }));
  g.append(s);
  wort(g, 280, 70, nah ? 'Kopf liegt schief' : 'Kopf liegt eben', nah ? 'weg' : 'gut', R);
};
const RADIUS_ECK = (r: number, t: string) => (g: S) => {
  const d = 34, cx = 70 + r + d, cy = 130 - r - d;
  g.append(el('path', { d: `M70,16 H${70 + d} V${cy} A${r},${r} 0 0 0 ${cx},${130 - d} H280 V130 H${cx} A${r + d},${r + d} 0 0 1 70,${cy} Z`, fill: schraffur(g), stroke: C.INK, 'stroke-width': 2.4 }));
  wort(g, cx + 16, 76, t, 'blau');
};
const holz = (quer: boolean) => (g: S) => { // Zugpfeile am Blech
  if (quer) { pf(g, 470, 72, 560, 72, 'gut'); pf(g, 330, 72, 240, 72, 'gut'); pf(g, 470, 150, 560, 150, 'gut'); pf(g, 330, 150, 240, 150, 'gut'); }
  else for (const x of [230, 440]) { pf(g, x, 108, x, 64, 'weg'); pf(g, x, 128, x, 164, 'weg'); }
};

export const UMFORM: SchrittMap = {
  gt6: () => E([
    ['Ein flaches Blech wird zum Winkel gebogen, hier ganz scharf. Innen und aussen passiert nicht das Gleiche. Welche Seite wird dabei länger?', solo('biegeradius', false, { z: (g) => { wort(g, 180, 130, 'innen', 'blau'); wort(g, 140, 192, 'aussen', 'weg'); } })],
    ['Schau zuerst eine sanfte Biegung an. Innen wird der Werkstoff gestaucht, aussen gestreckt. Dazwischen liegt die neutrale Faser. Sie behält ihre Länge.', biegung(80, { faser: true })],
    ['Jetzt der scharfe Knick. Innen ist fast kein Bogen da. Aussen muss sich der Werkstoff auf kurzem Weg stark strecken. Das hält er nicht aus.', biegung(6, { risse: true })],
    ['Es gibt also <b>Risse aussen in der Biegezone</b>. Dicker wird das Blech dort nicht. Was man streckt, wird dünner, wie ein Kaugummi.', solo('biegeradius', false, { zeigen: true, u: true })],
    ['Besser: grösserer Radius. Die Streckung verteilt sich auf einen langen Bogen. Nimm mindestens den Mindestbiegeradius aus der Tabelle, passend zu Werkstoff und Blechdicke.', solo('biegeradius', true, { zeigen: true, u: true })],
  ]),
  gt7: (p) => {
    const v = ab('bohrungBiege', p), zone = (g: S) => ton(g, 'M316,40 H344 V170 H316 Z', WARM, 0.5);
    return E([
      ['Der farbige Streifen ist die Biegezone. Nur dort verformt sich das Blech. Links und rechts bleibt es eben. Vergleiche, wie weit die Bohrung davon weg ist.', v.frage(zone)],
      [`In ${v.S} berührt die Bohrung die Biegezone. Dort wird der Werkstoff gestreckt. Er zieht den Rand der Bohrung mit. Aus dem Kreis wird ein Langloch.`, v.schlecht((g) => {
        zone(g); pf(g, 326, 64, 292, 64, 'weg'); pf(g, 334, 64, 368, 64, 'weg'); oval(g, 352, 105, 20, 13, 'none', 1, { stroke: C.V, 'stroke-width': 3, 'stroke-dasharray': '6 4' }); wort(g, 392, 112, 'wird zum Langloch', 'weg');
      })],
      ['Nach dem Biegen siehst du noch ein Problem. Nahe am Bogen liegt der Schraubenkopf auf der Rundung. Er sitzt schief und klemmt schlecht.', paar({ t: 'nahe am Bogen', gut: false, z: mitSchraube(true) }, { t: 'mit Abstand', gut: true, z: mitSchraube(false) })],
      [`In ${v.G} liegt die Bohrung im ebenen Teil. Dort verschiebt sich beim Biegen nichts. Sie bleibt rund und am richtigen Ort.`, v.gut((g) => { zone(g); ring(g, 460, 105, 24, 'gut'); wort(g, 460, 72, 'bleibt rund', 'gut', M); })],
      [`Besser ist <b>${v.G}, weil die Bohrung ausserhalb der Biegezone liegt</b>. Die Bohrung soll das Biegen auch nicht erleichtern. Sie würde sich dabei nur verziehen.`, v.ende],
    ]);
  },
  gt8: (p) => {
    const v = ab('walzrichtung', p);
    return E([
      ['Beim Walzen wird das Blech in eine Richtung gestreckt. Sein Gefüge wird lang, wie Fasern im Holz. Vergleiche: Läuft die Biegelinie mit den Fasern oder quer dazu?', v.frage((g) => gelb(g, 'M144,118 H576'), (g) => gelb(g, 'M400,54 V166'))],
      ['Beim Biegen wird die Aussenseite gestreckt, und zwar quer zur Biegelinie. Das ist der Schlüssel. Die Pfeile zeigen diese Streckung.', v.frage((g) => holz(false)(g), (g) => holz(true)(g))],
      [`In ${v.S} zieht es quer an den Fasern. Sie gehen leicht auseinander, wie Holz beim Spalten. Entlang der Biegekante entstehen Risse.`, v.schlecht((g) => { holz(false)(g); riss(g, 'M270,117 L292,121 L310,115 L336,120 L356,116'); wort(g, 330, 98, 'Riss', 'weg', M); })],
      [`In ${v.G} zieht es längs an den Fasern. In dieser Richtung halten sie viel mehr aus. Die Kante bleibt ganz.`, v.gut((g) => { holz(true)(g); wort(g, 270, 118, 'Fasern halten', 'gut', M); })],
      ['Darum gibt das Tabellenbuch zwei Werte an. Beispiel S235JR, 4 mm dick: quer genügt ein Biegeradius von 5 mm. Längs braucht es 6 mm.', paar({ t: 'quer', z: RADIUS_ECK(28, 'r ≥ 5 mm') }, { t: 'längs', z: RADIUS_ECK(44, 'r ≥ 6 mm') }, 150)],
      [`Besser ist <b>${v.G}, weil quer zur Walzrichtung gebogen wird</b>. Dass die Walzrichtung keine Rolle spielt, stimmt nicht. Sonst gäbe es nicht zwei Werte.`, v.ende],
    ]);
  },
  gt9: (p) => {
    const v = ab('faserverlauf', p);
    return E([
      ['Beide Schrauben haben die gleiche Form. Die Linien sind Fasern vom Walzen, sichtbar im aufgeschnittenen Teil. Folge ihnen vom Schaft in den Kopf.', v.frage((g) => ring(g, 262, 110, 26, 'gelb', 54))],
      [`In ${v.S} startet man mit einem dicken Stab. Der Drehmeissel nimmt aussen alles weg (orange), bis der Schaft dünn genug ist. Die äusseren Fasern sind durchgeschnitten.`, v.schlecht((g) => {
        ton(g, 'M260,40 H570 V85 H260 Z M260,135 H570 V180 H260 Z', WARM, 0.35);
        for (const y of [52, 67, 82, 138, 153, 168]) linie(g, 262, y, 568, y, 1.3, { stroke: C.GRAU, 'stroke-dasharray': '6 5' });
        weg(g, 'M352,18 L380,18 L380,46 L352,84 Z', { fill: WERKZEUG, stroke: C.GRAU }); wort(g, 390, 34, 'Drehmeissel');
      })],
      ['Genau an diesem Übergang zieht später die Schraubenkraft. Die äusseren Fasern enden im Kopf. Sie helfen dem Schaft nicht. Der Kopf reisst dort leichter ab.', v.schlecht((g) => {
        ton(g, 'M160,40 H260 V88 H160 Z M160,132 H260 V180 H160 Z', WARM, 0.45); pf(g, 572, 110, 624, 110); wort(g, 598, 96, 'F', 'kraft', M); riss(g, 'M260,85 L252,97 L260,107 L251,120 L260,135'); wort(g, 290, 62, 'nur Kopf-Fasern', 'weg');
      })],
      [`In ${v.G} drückt ein Stempel das Stabende breit. Man nennt das Stauchen. Kein Span fällt. Die Fasern biegen aus dem Schaft in den Kopf ab.`, v.gut((g) => {
        weg(g, 'M112,50 H140 V170 H112 Z', { fill: WERKZEUG, stroke: C.GRAU }); pf(g, 84, 110, 156, 110, 'gut'); wort(g, 290, 62, 'Fasern laufen durch', 'gut'); wort(g, 104, 196, 'Stempel');
      })],
      [`Besser ist <b>${v.G}, weil die Fasern der Form folgen</b>. Gerade Fasern wären nur in einem geraden Stab gut. Hier werden sie am Kopf angeschnitten.`, v.ende],
    ]);
  },
};
