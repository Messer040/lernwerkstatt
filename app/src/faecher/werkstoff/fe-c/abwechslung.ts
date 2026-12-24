// Abwechslung Runde 2 (22.12.2026): Diagramm selbst skizzieren, Messreihe auswerten, Wert aus dem Tabellenbuch.
// Basis: Stahlecke TB S. 166 (diagramm.ts), Stoffwerte TB S. 124–125. Messwerte sind Werte der Aufgabe (vereinfacht).
import { task, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';
import { diagramm, type Pkt } from './bilder-abwechslung';
import { gs, T_G, T_PSK } from './diagramm';

/** Zwei Messreihen-Hälften nebeneinander: schmal genug für das Handy. */
const messTab = (a: string, b: string, z: Pkt[]) => {
  const n = Math.ceil(z.length / 2), zelle = (p?: Pkt) => (p ? `<td>${fmt(p[0])}</td><td>${fmt(p[1])}</td>` : '<td></td><td></td>');
  return `<table class="tabelle"><tr><th>${a}</th><th>${b}</th><th>${a}</th><th>${b}</th></tr>${z.slice(0, n).map((p, i) => `<tr>${zelle(p)}${zelle(z[n + i])}</tr>`).join('')}</table>`;
};

// ---------- fc46: Stahlecke selbst zeichnen, Gerade statt Kurve ----------
type P46 = { c: number; t: number; o: number[][] };
const gerade = (c: number) => T_G - ((T_G - T_PSK) * c) / 0.8;
const FC46: Task = task<P46>({
  id: 'fc46', karte: 'diagramm', stufe: 2, familie: 'schaetzen', title: 'Stahlecke aus dem Kopf zeichnen', src: 'Werte nach TB S. 165–166',
  gen: erst<P46>({ c: 0.4, t: 755, o: [[1, 0, 2, 3]] }, () => { const [c, t] = pick([[0.2, 780], [0.4, 755], [0.6, 735]] as Pkt[]); return { c, t, o: ord(4) }; }),
  text: (p) => `Ohne Bild. Zeichne ein Achsenkreuz: nach rechts 0 … 2 % Kohlenstoff, nach oben 600 … 1000 °C. Trage zwei Punkte ein: G bei 0 % C und 911 °C, S bei 0,8 % C und 723 °C. Verbinde G und S mit dem Lineal. Zeichne durch S eine waagrechte Linie (P–S–K). Ein unlegierter Stahl hat ${l(`${fmt(p.c, 1)} % C`)}. a) Welche Temperatur gibt deine gerade Linie G–S bei diesem C-Gehalt? (rechnen) b) In Wirklichkeit ist G–S gebogen. Lies den richtigen Wert in der Stahlecke im Tabellenbuch ab. c) Der Stahl kühlt langsam ab und hat jetzt ${p.t} °C. Welches Gefüge hat er?`,
  asks: (p) => [
    { k: 'a) ϑ auf der Geraden', unit: '°C', v: gerade(p.c), tol: 0.006, d: 0 },
    { k: 'b) ϑ_GS im Diagramm', unit: '°C', v: gs(p.c), tol: 0.02, d: 0 },
    W('c) Gefüge', p.o[0], 'Austenit und Ferrit', [
      ['Ferrit und Perlit', 'Perlit gibt es erst unter 723 °C, also unter der waagrechten Linie P–S–K.'],
      ['Austenit und Zementit', 'Zementit neben Austenit gibt es rechts von S, über 0,8 % C.'],
      ['nur Austenit', 'Dafür müsste der Punkt über der Linie G–S liegen.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: T_PSK + ((T_G - T_PSK) * p.c) / 0.8, msg: 'Verkehrte Richtung: Bei 0 % C liegt die Linie oben (911 °C), bei 0,8 % C unten (723 °C).' },
    { ask: 0, v: T_G - (T_G - T_PSK) * p.c, msg: 'Die Linie endet bei 0,8 % C, nicht bei 1 %. Teile den C-Gehalt durch 0,8.' },
    { ask: 1, v: gerade(p.c), msg: 'Das ist der Wert der geraden Linie. Die Kurve im Tabellenbuch hängt nach unten durch.' },
    { ask: 1, v: T_PSK, msg: 'Das ist die waagrechte Linie P–S–K. Gesucht ist die schräge Linie G–S.' },
  ],
  tipps: () => ['G–S fällt von 911 °C auf 723 °C, während der C-Gehalt von 0 auf 0,8 % steigt.', 'Gerade: Das Gefälle ist (911 − 723) °C auf 0,8 % C. Nimm den passenden Anteil davon weg.', 'Liegt der Punkt zwischen den beiden Linien, sind zwei Gefügearten da: Ein Teil ist noch Austenit.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('ϑ = ϑ_G − (ϑ_G − ϑ_S) · C : C_S')}`,
    `a) ${eq(`ϑ = 911 °C − 188 °C · ${fmt(p.c, 1)} : 0,8 = <b>${fmt(gerade(p.c), 0)} °C</b>`)}`,
    `b) Im Diagramm: <b>etwa ${fmt(gs(p.c), 0)} °C</b>. Die echte Linie hängt nach unten durch. Die Gerade ist hier ${fmt(gerade(p.c) - gs(p.c), 0)} °C zu hoch.`,
    `c) ${p.t} °C liegt über 723 °C und unter G–S. Der Stahl besteht aus <b>Austenit und Ferrit</b>.`,
  ],
  loesungsbild: (p) => B.stahlecke({ mark: { c: p.c, t: p.t } }),
});

// ---------- fc47: Abkühlung gemessen, Knick und Haltepunkt ----------
type P47 = { c: number; o: number[][] };
/** Messreihe: 40 °C pro Minute bis zur Linie G–S, dann 4 Minuten langsamer bis 723 °C, Halt, dann wieder schnell. */
export const abkuehlreihe = (c: number): Pkt[] => {
  const g = Math.round(gs(c)), z = [g + 120, g + 80, g + 40, g];
  for (let i = 1; i <= 4; i++) z.push(Math.round(g - ((g - T_PSK) * i) / 4));
  z.push(T_PSK, T_PSK, T_PSK - 40, T_PSK - 80);
  return z.map((t, i) => [i, t]);
};
const FC47: Task = task<P47>({
  id: 'fc47', karte: 'umwandlung', stufe: 3, familie: 'umgekehrt', title: 'Messreihe: Welcher Stahl kühlt da ab?',
  gen: erst<P47>({ c: 0.4, o: [[2, 0, 1, 3]] }, () => ({ c: pick([0.3, 0.4, 0.5, 0.6]), o: ord(4) })),
  text: (p) => `Eine glühende Probe aus unlegiertem Stahl kühlt sehr langsam ab. Ein Thermoelement misst jede Minute (Werte vereinfacht):${messTab('t in min', 'ϑ in °C', abkuehlreihe(p.c))}Zeichne die Kurve: Zeit nach rechts, Temperatur nach oben. a) Bei welcher Temperatur knickt die Kurve zum ersten Mal, wird also flacher? b) Dort beginnt die Umwandlung (Linie G–S). Wie viel Kohlenstoff hat der Stahl ungefähr? Nimm die Stahlecke im Tabellenbuch. c) Später bleibt die Temperatur zwei Minuten stehen. Was geschieht dort?`,
  asks: (p) => [
    { k: 'a) ϑ am Knick', unit: '°C', v: Math.round(gs(p.c)), exakt: true, d: 0 },
    { k: 'b) C', unit: '%', v: p.c, tol: 0.05 / p.c, d: 1 },
    W('c) Bei 723 °C', p.o[0], 'Der restliche Austenit wird zu Perlit.', [
      ['Der restliche Ferrit wird zu Austenit.', 'Das geschieht beim Erwärmen. Hier kühlt der Stahl ab.'],
      ['Der restliche Perlit wird zu Martensit.', 'Martensit entsteht aus Austenit, und nur beim schnellen Abschrecken.'],
      ['Die restliche Schmelze wird zu Austenit.', 'Schmelze gibt es erst weit über 1100 °C. Hier ist alles schon fest.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: T_PSK, msg: 'Das ist der Haltepunkt. Der erste Knick liegt höher: Dort wird die Kurve flacher.' },
    { ask: 0, v: Math.round(gs(p.c)) + 40, msg: 'Bis hierher und noch eine Minute länger fällt die Temperatur gleich schnell. Der Knick kommt danach.' },
    { ask: 1, v: 0.8, msg: '0,8 % C gehört zu Punkt S bei 723 °C. Nimm die Temperatur vom ersten Knick.' },
  ],
  tipps: () => ['Rechne von Zeile zu Zeile: Um wie viel Grad fällt die Temperatur pro Minute?', 'Am Anfang sind es 40 °C pro Minute. Wo werden es weniger?', 'Geh mit der Knick-Temperatur in der Stahlecke waagrecht bis zur Linie G–S, dann senkrecht nach unten.'],
  loesung: (p) => {
    const g = Math.round(gs(p.c)), z = abkuehlreihe(p.c);
    return [
      `Formel ohne Zahlen: ${eq('Abkühlung pro Minute = Δϑ : Δt')}`,
      `a) Bis Minute 3 fällt die Temperatur um 40 °C pro Minute, danach nur noch um etwa ${fmt((g - T_PSK) / 4, 0)} °C. Der Knick liegt bei <b>${g} °C</b>.`,
      `b) Linie G–S bei ${g} °C: <b>etwa ${fmt(p.c, 1)} % C</b>.`,
      `c) Bei ${z[7][1]} °C (P–S–K) steht die Temperatur still. <b>Der restliche Austenit wird zu Perlit.</b> Dabei wird Wärme frei, darum kühlt die Probe nicht weiter ab.`,
      'In Wirklichkeit liegen Knick und Haltepunkt etwas tiefer, weil nichts unendlich langsam abkühlt.',
    ];
  },
  loesungsbild: (p) => {
    const z = abkuehlreihe(p.c), g = z[3][1];
    return diagramm({
      titel: 'Abkühlungskurve der Stahlprobe', x: { von: 0, bis: 12, schritt: 2, text: 't in min' }, y: { von: 600, bis: 950, schritt: 50, text: 'ϑ in °C' },
      serien: [{ pts: z, punkte: true }],
      marken: [{ x: 3, y: g, t: `Knick ${g} °C`, dx: 12, dy: -12 }, { x: 8, y: T_PSK, t: 'Haltepunkt 723 °C', dy: -14, dx: 0, punkt: false }],
    });
  },
});

// ---------- fc48: Perlitanteil auszählen ----------
type P48 = { n: number; o: number[][] };
const STAHL48: [string, number][] = [['C25', 0.25], ['C35', 0.35], ['C45', 0.45], ['C60', 0.6]];
const naechster = (c: number) => STAHL48.reduce((a, b) => (Math.abs(b[1] - c) < Math.abs(a[1] - c) ? b : a));
const FC48: Task = task<P48>({
  id: 'fc48', karte: 'gefuege', stufe: 2, familie: 'umgekehrt', title: 'Stange ohne Etikett: Perlit auszählen',
  gen: erst<P48>({ n: 110, o: [[3, 1, 0, 2]] }, () => { const [, c] = pick(STAHL48); return { n: Math.round((c / 0.8) * 200) + rng(-4, 4, 1), o: ord(4) }; }),
  text: (p) => `Im Lager liegt eine unlegierte, normalgeglühte Stange ohne Etikett. Du schleifst, polierst und ätzt ein Stück. Unter dem Mikroskop siehst du helle Körner (Ferrit) und gestreifte Körner (Perlit). Über das Bild legst du ein Raster mit 200 Punkten. ${p.n} Punkte treffen Perlit. Annahmen: Ferrit enthält fast keinen Kohlenstoff, Perlit 0,8 %. Zeichne zuerst eine Gerade: C-Gehalt nach rechts (0 … 0,8 %), Perlitanteil nach oben (0 … 100 %). a) Wie gross ist der Perlitanteil? b) Wie viel Kohlenstoff hat der Stahl? c) Welcher Stahl ist es wahrscheinlich?`,
  asks: (p) => {
    const c = (p.n / 200) * 0.8, r = naechster(c);
    return [
      { k: 'a) Perlitanteil', unit: '%', v: p.n / 2, tol: 0.005, d: 1 },
      { k: 'b) C', unit: '%', v: c, tol: 0.02, d: 2 },
      W('c) Stahl', p.o[0], r[0], STAHL48.filter((x) => x !== r).map(([n, x]) => [n, `${n} hat ${fmt(x, 2)} % C. Dafür müsste der Perlitanteil etwa ${fmt((x / 0.8) * 100, 0)} % sein.`])),
    ];
  },
  fehler: (p) => [
    { ask: 0, v: 100 - p.n / 2, msg: 'Das ist der Ferritanteil. Gezählt sind die Treffer auf Perlit.' },
    { ask: 1, v: (1 - p.n / 200) * 0.8, msg: 'Der Kohlenstoff steckt im Perlit, nicht im Ferrit.' },
    { ask: 1, v: p.n / 200, msg: 'Perlit enthält nicht 1 %, sondern 0,8 % C. Noch mit 0,8 malnehmen.' },
  ],
  tipps: () => ['Perlitanteil = Treffer : alle Punkte.', '0 % Perlit heisst 0 % C, 100 % Perlit heisst 0,8 % C. Dazwischen steigt es gleichmässig.', 'C = Perlitanteil · 0,8 %. Die Zahl im Namen (C45) ist der C-Gehalt mal 100.'],
  loesung: (p) => {
    const c = (p.n / 200) * 0.8;
    return [
      `Formel ohne Zahlen: ${eq('C = Anteil_Perlit · C_Perlit')}`,
      `a) ${eq(`Anteil = ${p.n} : 200 = <b>${fmt(p.n / 2, 1)} %</b>`)}`,
      `b) ${eq(`C = ${fmt(p.n / 200, 3)} · 0,8 % = <b>${fmt(c, 2)} %</b>`)}`,
      `c) Am nächsten liegt <b>${naechster(c)[0]}</b>. Die Methode gilt nur für unlegierten, langsam abgekühlten Stahl unter 0,8 % C.`,
    ];
  },
  loesungsbild: (p) => {
    const c = (p.n / 200) * 0.8;
    return diagramm({
      titel: 'Perlitanteil und Kohlenstoffgehalt', x: { von: 0, bis: 0.8, schritt: 0.2, text: 'C in %' }, y: { von: 0, bis: 100, schritt: 20, text: 'Perlit in %' },
      serien: [{ pts: [[0, 0], [0.8, 100]], f: '#18212b' }, { pts: [[0, p.n / 2], [c, p.n / 2], [c, 0]], f: '#1d5a9e', dash: true }],
      marken: [{ x: c, y: p.n / 2, t: `${fmt(c, 2)} % C`, f: '#1d5a9e', dx: 14, dy: 20 }],
    });
  },
});

// ---------- fc49: Schmelztemperatur aus dem Tabellenbuch ----------
type P49 = { hoch: boolean; o: number[][] };
const FC49: Task = task<P49>({
  id: 'fc49', karte: 'diagramm', stufe: 2, familie: 'begruenden', title: 'Warum giesst man lieber Gusseisen?', src: 'Werte nach TB S. 124–125 und S. 165',
  gen: erst<P49>({ hoch: false, o: [[1, 2, 0, 3]] }, () => ({ hoch: pick([true, false]), o: ord(4) })),
  text: (p) => `Eine Giesserei stellt Maschinenfüsse her. Gusseisen braucht beim Schmelzen weniger Hitze als Stahl. Wie viel weniger? Hol die Schmelztemperaturen im Tabellenbuch (Tabelle «Stoffwerte von festen Stoffen»). Bei Gusseisen steht ein Bereich: Nimm den <b>${p.hoch ? 'oberen' : 'unteren'}</b> Wert. a) Schmelztemperatur Gusseisen? b) Schmelztemperatur von unlegiertem Stahl? c) Unterschied? d) Gusseisen hat meist 3 … 4 % C. Was sagt das Fe-C-Diagramm dazu?`,
  asks: (p) => {
    const g = p.hoch ? 1200 : 1150;
    return [
      { k: 'a) ϑ Gusseisen', unit: '°C', v: g, exakt: true, d: 0 },
      { k: 'b) ϑ Stahl', unit: '°C', v: 1500, exakt: true, d: 0 },
      { k: 'c) Unterschied', unit: '°C', v: 1500 - g, exakt: true, d: 0 },
      W('d) Gusseisen liegt nahe bei …', p.o[0], 'Punkt C mit 1147 °C', [
        ['Punkt G mit 911 °C', 'G gehört zu reinem Eisen: Dort klappt das Gitter um, das Eisen ist längst fest.'],
        ['Punkt S mit 723 °C', 'S liegt bei 0,8 % C. Dort wird fester Austenit zu Perlit.'],
        ['Punkt A mit 1536 °C', 'A ist der Schmelzpunkt von reinem Eisen ohne Kohlenstoff.'],
      ]),
    ];
  },
  fehler: (p) => [
    { ask: 0, v: p.hoch ? 1150 : 1200, msg: 'Der Bereich ist 1150 … 1200 °C. Verlangt ist der andere Wert.' },
    { ask: 0, v: 2500, msg: 'Das ist die Siedetemperatur, eine Spalte weiter rechts.' },
    { ask: 1, v: 1536, msg: '1536 °C gilt für reines Eisen. In der Tabelle steht für unlegierten Stahl ein gerundeter Wert.' },
  ],
  tipps: () => ['Stoffwerte sind im Tabellenbuch nach dem Alphabet geordnet. Suche «Gusseisen» und «Stahl, unlegiert».', 'Die Schmelztemperatur steht gleich nach der Dichte.', 'Suche im Fe-C-Diagramm den tiefsten Punkt der Linie, über der alles flüssig ist.'],
  loesung: (p) => {
    const g = p.hoch ? 1200 : 1150;
    return [
      `Formel ohne Zahlen: ${eq('Δϑ = ϑ_Stahl − ϑ_Gusseisen')}`,
      `a) Gusseisen: 1150 … 1200 °C, ${p.hoch ? 'oberer' : 'unterer'} Wert <b>${g} °C</b>. b) Stahl, unlegiert: etwa <b>1500 °C</b>.`,
      `c) ${eq(`Δϑ = 1500 °C − ${g} °C = <b>${1500 - g} °C</b>`)}`,
      'd) Die Schmelzlinie hat ihr Tal bei <b>Punkt C</b> (4,3 % C, 1147 °C). Nahe bei C bleibt das Eisen am längsten flüssig. Es füllt darum auch dünne Rippen gut.',
    ];
  },
  loesungsbild: () => B.fecGanz({ linie: 'AC' }),
});

export const ABWECHSLUNG: Task[] = sauber([FC46, FC47, FC48, FC49]);
