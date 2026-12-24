// Abwechslung Runde 2 (22.12.2026): Krafteck am Keil selbst herleiten, Kranausleger zeichnerisch, Ringschraube aus dem Tabellenbuch, Messreihe.
// Basis: Tabellenbuch Metall S. 32–33 (Kräfte), S. 228 (Ringschrauben DIN 580). Aufgabenlogik nach Arbeitsbuch Physik 2018, S. 20 und 54.
// Test: tests/abwechslung2-a03-kraefte-buch.test.ts
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as A from './bilder-abwechslung';

const g = 9.81;
const AP = 'nach Arbeitsbuch Physik ';
const rad = (d: number) => (d * Math.PI) / 180;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- z32: Krafteck am Keil, Formel und Selbsthemmung herleiten (54/9, 54/10) ----------
type P32 = { F: number; be: number; o: number[][] };
const z32 = (p: P32) => { const FN = p.F / (2 * Math.sin(rad(p.be / 2))); return { FN, FQ: FN * Math.cos(rad(p.be / 2)), l: (FN * 1000) / 100 }; };
const Z32: Task = task<P32>({
  id: 'z32', karte: 'streben', stufe: 3, familie: 'begruenden', knobel: true, title: 'Krafteck am Keil: Leite die Formel selbst her', src: `${AP}54/9, 54/10`,
  gen: erst<P32>({ F: 6, be: 30, o: ord(4, 4) }, () => ({ F: pick([4, 5, 6, 7]), be: pick([30, 40, 50, 60]), o: ord(4, 4) })),
  text: (p) => `Ein symmetrischer Meissel mit dem Keilwinkel β = ${p.be}° wird senkrecht mit ${f(`F = ${fmt(p.F)} kN`)} in einen Spalt gedrückt. Links und rechts drückt das Material mit je einer Normalkraft F_N zurück, rechtwinklig zur Wange. Reibung vernachlässigen. Zeichne zuerst den Keil mit den drei Kräften, dann das geschlossene Krafteck mit dem Massstab M_k = 100 N/mm. a) Welche Formel für F_N liest du aus dem Krafteck? b) Wie lang ist der Pfeil von F_N? Miss ihn. c) Wie gross ist F_N? d) Wie gross ist der waagrechte Anteil von F_N, der das Material auseinanderdrückt? e) Jetzt lässt du los. Nur noch die Reibung hält den Keil. Wann bleibt er stecken?`,
  asks: (p) => {
    const w = z32(p);
    return [
      W('a) F_N =', p.o[0], 'F : (2 · sin(β : 2))', [
        ['F : (2 · cos(β : 2))', 'cos gehört zur waagrechten Seite im halben Krafteck. F : 2 liegt dem Winkel β : 2 gegenüber, also sin.'],
        ['F : (2 · sin β)', 'Die Mittellinie halbiert den Keil. Im rechtwinkligen Dreieck steht der halbe Winkel β : 2.'],
        ['F · 2 · sin(β : 2)', 'Das ist verkehrt umgestellt. Aus F : 2 = F_N · sin(β : 2) folgt eine Division.'],
      ]),
      { k: 'b) Länge F_N', unit: 'mm', v: w.l, tol: 0.03, d: 0 },
      { k: 'c) F_N', unit: 'kN', v: w.FN, tol: 0.03, d: 1 },
      { k: 'd) waagrechter Anteil', unit: 'kN', v: w.FQ, tol: 0.03, d: 1 },
      W('e) genaue Bedingung', p.o[1], 'tan(β : 2) < μ', [
        ['tan(β : 2) > μ', 'Dann ist der Keil zu stumpf. F_N drückt ihn heraus, die Reibung reicht nicht.'],
        ['tan β < μ', 'An jeder Wange zählt nur der halbe Keilwinkel, weil die Wange um β : 2 zur Mittellinie geneigt ist.'],
        ['cos(β : 2) < μ', 'Herausdrücken: F_N · sin(β : 2). Festhalten: F_R · cos(β : 2). Teile die zwei durcheinander: Das gibt tan.'],
      ]),
    ];
  },
  fehler: (p) => {
    const w = z32(p);
    return [
      { ask: 1, v: w.l / 10, msg: 'Das ist die Länge in cm. Gefragt ist mm.' },
      { ask: 2, v: p.F / 2, msg: 'F teilt sich nicht einfach auf. Die Normalkräfte stehen schräg und werden darum grösser.' },
      { ask: 2, v: p.F / (2 * Math.sin(rad(p.be))), msg: 'Im halben Krafteck steht β : 2, nicht β.' },
      { ask: 3, v: p.F / 2, msg: 'Das ist der senkrechte Anteil. Der waagrechte Anteil ist F_N · cos(β : 2).' },
    ];
  },
  tipps: () => [
    'F zeigt nach unten. Die zwei F_N zeigen schräg nach oben zur Mitte, um β : 2 zur Waagrechten geneigt.',
    'Das Krafteck ist ein gleichschenkliges Dreieck. Halbiere es: Es entsteht ein rechtwinkliges Dreieck mit F : 2 und dem Winkel β : 2.',
    'e) Der Keil will mit F_N · sin(β : 2) hinaus. Die Reibung hält mit F_R · cos(β : 2) dagegen, und F_R ist höchstens μ · F_N.',
  ],
  loesung: (p) => {
    const w = z32(p), h = p.be / 2;
    return [
      `Formel ohne Zahlen: im halben Krafteck ist ${eq('sin(β : 2) = (' + f('F') + ' : 2) : ' + f('F_N'))}, umgestellt a) ${eq(f('F_N') + ' = ' + f('F') + ' : (2 · sin(β : 2))')}`,
      `b) F wird ${eq(`${fmt(p.F * 1000, 0)} N : 100 N/mm = ` + l(`${fmt(p.F * 10, 0)} mm`))} lang. F_N misst du mit etwa <b>${fmt(w.l, 0)} mm</b>.`,
      `c) ${eq(f('F_N') + ` = ${fmt(p.F)} kN : (2 · sin ${h}°) = ` + f(`<b>${fmt(w.FN, 1)} kN</b>`))}`,
      `d) ${eq(f('F_N') + ` · cos ${h}° = ${fmt(w.FN, 1)} kN · ${fmt(Math.cos(rad(h)), 3)} = ` + f(`<b>${fmt(w.FQ, 1)} kN</b>`))}`,
      `e) Er bleibt stecken, wenn ${eq('F_N · sin(β : 2) < μ · F_N · cos(β : 2)')}. F_N kürzt sich weg: <b>tan(β : 2) &lt; μ</b>. Mit β = ${p.be}° müsste μ grösser als ${fmt(Math.tan(rad(h)), 2)} sein.`,
      'Merke: Die Kraft F kommt in der Bedingung nicht vor. Ob ein Keil hält, entscheiden nur Winkel und Reibung.',
    ];
  },
  loesungsbild: (p) => A.keilKrafteck(p.be, { F: `F = ${fmt(p.F)} kN`, FN: `F_N ≈ ${fmt(z32(p).FN, 1)} kN` }),
});

// ---------- z33: Gehäuse an zwei Ringschrauben, Tragfähigkeit aus dem Tabellenbuch ----------
// TB S. 228, Ringschrauben DIN 580, C15E: Tragfähigkeit in t, unter 45° zur Senkrechten (zweisträngig).
// Der Wert gilt je Ringschraube, nicht für das Paar. Das TB sagt das nicht ausdrücklich, Herstellertabellen nach DIN 580 schon (M20: 1200 kg senkrecht, 860 kg bis 45°).
// Kontrolle: 0,86 t : cos 45° = 1,2 t im Seil, gleich viel wie senkrecht.
const RING: [string, number][] = [['M12', 0.24], ['M16', 0.5], ['M20', 0.86], ['M24', 1.29], ['M30', 2.3], ['M36', 3.3]];
type P33 = { m: number; i: number; o: number[][] };
const Z33: Task = task<P33>({
  id: 'z33', karte: 'symmetrisch', stufe: 2, familie: 'kette', title: 'Gehäuse am Kran: Welche Ringschraube reicht?', src: 'Kreativ · Tragfähigkeit nach Tabellenbuch S. 228 (Ringschrauben)',
  gen: erst<P33>({ m: 1500, i: 2, o: ord(4) }, () => { const [m, i] = pick([[800, 1], [900, 1], [1400, 2], [1500, 2], [2200, 3], [2400, 3], [4000, 4], [4300, 4]]); return { m, i, o: ord(4) }; }),
  text: (p) => `Ein Maschinengehäuse mit m = ${fmt(p.m / 1000, 1)} t wird mit dem Kran gehoben. Oben sind zwei gleiche Ringschrauben eingeschraubt, der Schwerpunkt liegt genau in der Mitte. Von jeder Ringschraube geht ein Seil zum Haken, 45° zur Senkrechten geneigt. g = 9,81 m/s². Mach zuerst eine Skizze. a) Zugkraft in einem Seil? b) Such im Tabellenbuch die Ringschrauben und dort die Tragfähigkeit «unter 45°». Dieser Wert gilt für jede Ringschraube einzeln, nicht für beide zusammen. Vergleiche ihn mit dem Lastanteil einer Ringschraube (m : 2). Welches ist das kleinste Gewinde, das reicht? c) Welche Tragfähigkeit steht dort? d) Jemand hängt kürzere Seile ein. Jetzt sind sie 60° zur Senkrechten geneigt. Um wie viel Prozent steigt die Seilkraft?`,
  asks: (p) => {
    const F = (p.m * g) / 1000 / 2 / Math.cos(rad(45)), nr = [p.i - 1, p.i + 1, p.i === 1 ? 3 : p.i - 2];
    return [
      { k: 'a) F_S', unit: 'kN', v: F },
      W('b) kleinstes Gewinde', p.o[0], RING[p.i][0], nr.map((k) => [RING[k][0], RING[k][1] < p.m / 2000 ? `${RING[k][0]} trägt unter 45° nur ${fmt(RING[k][1], 2)} t. Jede Ringschraube bekommt aber ${fmt(p.m / 2000, 2)} t.` : `${RING[k][0]} hält auch, ist aber grösser als nötig. Gefragt ist das kleinste Gewinde.`] as [string, string])),
      { k: 'c) Tragfähigkeit', unit: 't', v: RING[p.i][1], exakt: true, d: 2 },
      { k: 'd) mehr Seilkraft', unit: '%', v: (Math.cos(rad(45)) / Math.cos(rad(60)) - 1) * 100, tol: 0.03, d: 1 },
    ];
  },
  fehler: (p) => {
    const G = (p.m * g) / 1000;
    return [
      { ask: 0, v: G / 2, msg: 'Das gilt nur für senkrechte Seile. Schräge Seile ziehen stärker: noch durch cos 45° teilen.' },
      { ask: 0, v: G / Math.cos(rad(45)), msg: 'Zwei Seile teilen sich die Last. Rechne mit F_G : 2.' },
      { ask: 0, v: (G / 2) * Math.cos(rad(45)), msg: 'Die Seilkraft ist die längste Seite im Kräftedreieck: teilen, nicht malnehmen.' },
      { ask: 3, v: (1 / Math.cos(rad(60)) - 1) * 100, msg: 'Vergleiche mit 45°, nicht mit senkrechten Seilen.' },
      { ask: 3, v: (Math.cos(rad(45)) / Math.cos(rad(60))) * 100, msg: 'Das ist die neue Kraft in Prozent der alten. Gefragt ist nur, was dazukommt.' },
    ];
  },
  tipps: () => [
    'Jedes Seil trägt senkrecht die halbe Last. Der senkrechte Anteil der Seilkraft ist F_S · cos 45°.',
    'Tabellenbuch: Abschnitt Schrauben, Ringschrauben. Nimm die Zeile «unter 45°» und vergleiche mit m : 2 in Tonnen.',
    'd) Setze 60° statt 45° ein und vergleiche: cos 45° : cos 60°.',
  ],
  loesung: (p) => {
    const G = (p.m * g) / 1000, F = G / 2 / Math.cos(rad(45)), F2 = G / 2 / Math.cos(rad(60));
    return [
      `Formel ohne Zahlen: ${eq(f('F_S') + ' = ' + f('F_G') + ' : (2 · cos 45°)')}`,
      `a) ${eq(f('F_G') + ` = ${fmt(p.m, 0)} kg · 9,81 m/s² = ${fmt(G, 2)} kN`)}, ${eq(f('F_S') + ` = ${fmt(G, 2)} kN : (2 · 0,707) = ` + f(`<b>${fmt(F, 2)} kN</b>`))}`,
      `b) Lastanteil pro Ringschraube: ${eq(`${fmt(p.m / 1000, 1)} t : 2 = ${fmt(p.m / 2000, 2)} t`)}. ${RING[p.i - 1][0]} trägt unter 45° nur ${fmt(RING[p.i - 1][1], 2)} t. Es braucht <b>${RING[p.i][0]}</b>.`,
      `c) Tabellenbuch, unter 45°: <b>${fmt(RING[p.i][1], 2)} t</b> pro Ringschraube. Beide zusammen tragen so 2 · ${fmt(RING[p.i][1], 2)} t = ${fmt(2 * RING[p.i][1], 2)} t.`,
      `d) Neu: ${eq(f('F_S') + ` = ${fmt(G, 2)} kN : (2 · cos 60°) = ${fmt(F2, 2)} kN`)}. Das sind <b>${fmt((F2 / F - 1) * 100, 1)} %</b> mehr.`,
      'Warnung: Für 60° gibt es im Tabellenbuch keinen Wert. So flach darf man mit Ringschrauben nicht anschlagen.',
    ];
  },
  loesungsbild: (p) => A.gehaeuse(45, { FG: `F_G = ${fmt((p.m * g) / 1000, 1)} kN`, FS: 'F_S' }),
});

// ---------- z34: Kranausleger zeichnerisch, nur Text (20/10) ----------
type P34 = { h: number; l: number; w: number; F: number; o: number[][] };
const z34 = (p: P34) => { const L2 = Math.sqrt(p.h ** 2 + p.l ** 2 - 2 * p.h * p.l * Math.cos(rad(p.w))); return { L2, F1: (p.F * p.l) / p.h, F2: (p.F * L2) / p.h }; };
const Z34: Task = task<P34>({
  id: 'z34', karte: 'streben', stufe: 3, familie: 'kette', title: 'Kranausleger: Lageplan und Krafteck selbst zeichnen', src: `${AP}20/10`,
  gen: erst<P34>({ h: 2500, l: 3000, w: 120, F: 6, o: ord(4) }, () => ({ h: pick([2000, 2400, 2500, 3000]), l: pick([2500, 2800, 3000, 3200]), w: pick([110, 115, 120, 125]), F: pick([4, 5, 6, 8]), o: ord(4) })),
  text: (p) => `Ein Kran hat eine senkrechte Säule. An der Säule sind zwei Stäbe gelenkig befestigt. Sie treffen sich an der Spitze, dort hängt die Last ${f(`F_G = ${p.F} kN`)}. Stab I (${l(`${p.l} mm`)} lang) ist oben befestigt und steigt nach rechts an. Er bildet mit der Säule darunter einen Winkel von ${p.w}°. Stab II ist ${l(`${p.h} mm`)} tiefer an der Säule befestigt. Zeichne zuerst den Lageplan im Massstab 1:50, dann das Krafteck mit 1 cm ≙ 1 kN. a) Wie lang ist Stab II wirklich? b) Kraft in Stab I? c) Kraft in Stab II? d) Welchen Stab könnte man durch ein Seil ersetzen?`,
  asks: (p) => {
    const w = z34(p);
    return [
      { k: 'a) Länge Stab II', unit: 'mm', v: w.L2, tol: 0.02, d: 0 },
      { k: 'b) F_I', unit: 'kN', v: w.F1, tol: 0.03, d: 1 },
      { k: 'c) F_II', unit: 'kN', v: w.F2, tol: 0.03, d: 1 },
      W('d) ersetzbar ist', p.o[0], 'nur Stab I, er wird gezogen', [
        ['nur Stab II, er wird gezogen', 'Stab II stützt die Spitze von unten. Er wird gedrückt. Ein Seil würde einknicken.'],
        ['nur Stab I, er wird gedrückt', 'Der Stab stimmt, der Grund nicht. Ein Seil kann keinen Druck aufnehmen. Stab I zieht die Spitze zurück.'],
        ['beide Stäbe, sie werden gezogen', 'Einer der Stäbe muss die Last nach oben stützen. Das kann nur Druck in Stab II.'],
      ]),
    ];
  },
  fehler: (p) => {
    const w = z34(p);
    return [
      { ask: 0, v: Math.hypot(p.h, p.l), msg: `Pythagoras gilt nur bei 90°. Hier ist der Winkel ${p.w}°.` },
      { ask: 0, v: w.L2 / 50, msg: 'Das ist die Länge in der Zeichnung. In Wirklichkeit ist sie 50-mal grösser.' },
      { ask: 1, v: w.F2, msg: 'Stab I und Stab II vertauscht. Der längste Pfeil gehört zum längsten Stab.' },
      { ask: 2, v: w.F1, msg: 'Stab I und Stab II vertauscht. Der längste Pfeil gehört zum längsten Stab.' },
      { ask: 1, v: (p.F * p.h) / p.l, msg: 'Verhältnis verkehrt: F_I : F_G = Länge Stab I : Säulenabstand.' },
    ];
  },
  tipps: () => [
    'Lageplan: Säule senkrecht, oben den Winkel abtragen, Stab I einzeichnen, Spitze mit dem unteren Punkt verbinden.',
    'Krafteck: F_G senkrecht zeichnen. Durch beide Enden Parallelen zu Stab I und Stab II legen. Sie schneiden sich.',
    'Das Krafteck hat die gleiche Form wie das Dreieck Säule – Stab I – Stab II. Darum gilt F_I : F_G = Stab I : Säule.',
  ],
  loesung: (p) => {
    const w = z34(p);
    return [
      `Formel ohne Zahlen (ähnliche Dreiecke): ${eq(f('F_I') + ' : ' + f('F_G') + ' = ' + l('l_I') + ' : ' + l('h'))} und ${eq(f('F_II') + ' : ' + f('F_G') + ' = ' + l('l_II') + ' : ' + l('h'))}`,
      `a) Gemessen etwa ${fmt(w.L2 / 50, 0)} mm, mal 50. Genau mit dem Kosinussatz: ${eq(l('l_II') + ` = √(${p.h}² + ${p.l}² − 2 · ${p.h} · ${p.l} · cos ${p.w}°) mm = ` + l(`<b>${fmt(w.L2, 0)} mm</b>`))}`,
      `b) ${eq(f('F_I') + ` = ${p.F} kN · ${p.l} mm : ${p.h} mm = ` + f(`<b>${fmt(w.F1, 1)} kN</b>`))}, im Krafteck ${fmt(w.F1, 1)} cm`,
      `c) ${eq(f('F_II') + ` = ${p.F} kN · ${fmt(w.L2, 0)} mm : ${p.h} mm = ` + f(`<b>${fmt(w.F2, 1)} kN</b>`))}, im Krafteck ${fmt(w.F2, 1)} cm`,
      'd) F_I zieht die Spitze zur Säule zurück: Zug. F_II stützt die Spitze schräg nach oben: Druck. Ein Seil kann nur ziehen, also <b>nur Stab I</b>.',
      'Merke: Hat das Bauteil ein Dreieck mit einer senkrechten Seite, ist das Krafteck oft gleich geformt. Dann reicht ein Verhältnis.',
    ];
  },
  loesungsbild: (p) => A.kranPlan({ h: p.h, l: p.l, w: p.w }),
});

// ---------- z35: Messreihe an der Rampe, Ausreisser finden ----------
const WI = [10, 20, 30, 40, 50];
type P35 = { FH: number[]; z: number };
const w35 = (p: P35) => { const q = p.FH.map((F, i) => F / Math.sin(rad(WI[i]))), gut = q.filter((_, i) => i !== p.z); return { q, G: gut.reduce((a, b) => a + b, 0) / gut.length }; };
const Z35: Task = task<P35>({
  id: 'z35', karte: 'rechtwinklig', stufe: 2, familie: 'fehler', title: 'Messreihe an der Rampe: Ein Wert ist falsch', src: 'Kreativ · Messreihe auswerten (Tabellenbuch S. 32, Schiefe Ebene)',
  gen: erst<P35>({ FH: [8.7, 17.1, 25.1, 38.3, 38.2], z: 3 }, () => {
    const G = pick([30, 40, 50, 60, 80]), z = pick([1, 2, 3, 4]);
    return { z, FH: WI.map((w, i) => Math.round(10 * G * (i === z ? pick([0.75, 1.25]) : pick([0.99, 1, 1.01])) * Math.sin(rad(w))) / 10) };
  }),
  draw: () => A.rampenVersuch(20),
  loesungsbild: () => A.rampenVersuch(30, { FH: 'F_H', FG: 'F_G', FN: 'F_N' }),
  text: (p) => `Ein leicht rollender Wagen steht auf einer Rampe. Eine Federwaage hält ihn parallel zur Rampe. Du stellst die Rampe immer steiler und liest die Haltekraft F_H ab. Reibung vernachlässigen.${tab(['α', 'F_H in N'], WI.map((w, i) => [`${w}°`, fmt(p.FH[i], 1)]))}Eine Ablesung ist falsch. a) Bei welchem Winkel? b) Welche Gewichtskraft hat der Wagen? Nimm den Mittelwert aus den vier guten Zeilen. c) Welchen Wert hätte die Federwaage in der falschen Zeile zeigen müssen? d) Mit welcher Normalkraft drückt der Wagen bei 50° auf die Rampe?`,
  asks: (p) => {
    const w = w35(p);
    return [
      { kind: 'choice', k: 'a) falsch bei α =', opts: WI.map((x) => `${x}°`), a: p.z, why: w.q.map((q, i) => (i === p.z ? undefined : `Dort ist F_H : sin α = ${fmt(p.FH[i], 1)} N : sin ${WI[i]}° = ${fmt(q, 1)} N. Das passt zu den meisten anderen Zeilen.`)) },
      { k: 'b) F_G Mittelwert', unit: 'N', v: w.G, tol: 0.02, d: 1 },
      { k: 'c) F_H richtig', unit: 'N', v: w.G * Math.sin(rad(WI[p.z])), tol: 0.03, d: 1 },
      { k: 'd) F_N bei 50°', unit: 'N', v: w.G * Math.cos(rad(50)), tol: 0.03, d: 1 },
    ];
  },
  fehler: (p) => {
    const w = w35(p);
    return [
      { ask: 1, v: w.q.reduce((a, b) => a + b, 0) / 5, msg: 'Du hast die falsche Zeile mitgerechnet.' },
      { ask: 1, v: p.FH.filter((_, i) => i !== p.z).reduce((a, b) => a + b, 0) / 4, msg: 'Das ist der Mittelwert der Haltekräfte. Rechne zuerst jede Zeile auf F_G um.' },
      { ask: 2, v: p.FH[p.z], msg: 'Das ist der falsche Messwert aus der Tabelle.' },
      { ask: 2, v: w.G * Math.cos(rad(WI[p.z])), msg: 'Das ist F_N. Die Federwaage misst F_H = F_G · sin α.' },
      { ask: 3, v: w.G * Math.sin(rad(50)), msg: 'Das ist F_H. Die Normalkraft ist F_G · cos α.' },
    ];
  },
  tipps: () => [
    'Alle Zeilen gehören zum gleichen Wagen. Rechne aus jeder Zeile die Gewichtskraft aus.',
    'F_H = F_G · sin α, umgestellt F_G = F_H : sin α. Vier Werte liegen nahe beieinander.',
    'c) F_G · sin α mit dem Winkel der falschen Zeile. d) F_N = F_G · cos 50°.',
  ],
  loesung: (p) => {
    const w = w35(p);
    return [
      `Formel ohne Zahlen: ${eq(f('F_G') + ' = ' + f('F_H') + ' : sin α')} und ${eq(f('F_N') + ' = ' + f('F_G') + ' · cos α')}`,
      tab(['α', 'F_H in N', 'F_G in N'], WI.map((x, i) => [`${x}°`, fmt(p.FH[i], 1), i === p.z ? `<b>${fmt(w.q[i], 1)}</b>` : fmt(w.q[i], 1)])),
      `a) Die Zeile <b>${WI[p.z]}°</b> passt nicht zu den anderen.`,
      `b) Mittelwert der vier anderen: ${eq(f('F_G') + ' = ' + f(`<b>${fmt(w.G, 1)} N</b>`))}`,
      `c) ${eq(f('F_H') + ` = ${fmt(w.G, 1)} N · sin ${WI[p.z]}° = ` + f(`<b>${fmt(w.G * Math.sin(rad(WI[p.z])), 1)} N</b>`))}`,
      `d) ${eq(f('F_N') + ` = ${fmt(w.G, 1)} N · cos 50° = ` + f(`<b>${fmt(w.G * Math.cos(rad(50)), 1)} N</b>`))}`,
      'Kopfkontrolle: Bei 30° ist sin α = 0,5. Dort muss die Federwaage etwa die halbe Gewichtskraft zeigen.',
    ];
  },
});

export const ABWECHSLUNG: Task[] = sauber([Z32, Z33, Z34, Z35]);
