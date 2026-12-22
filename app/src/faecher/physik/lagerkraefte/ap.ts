// Abgleich mit dem Arbeitsbuch Physik 2018, 3.1.1 (22.12.2026): was nach «Abwechslung» (l37–l42) noch fehlte.
// Ersatzkraft paralleler Kräfte, Schwerpunkt mit Schneide und Waage, Kippen des Drehkrans, Fest- und Loslager bei schräger Last.
// Basis: Tabellenbuch Metall S. 34 (Lagerkräfte). Eigene Texte und Bilder. Test: tests/beschleunigung-lager-ap-buch.test.ts
import { task, type Task } from '../../../core/types';
import { eq, f, l, r as res } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder-ap';

const AP = 'nach Arbeitsbuch Physik ', OHNE = 'Formel ohne Zahlen: ', g = 9.81;

// ---------- l43: ein Zylinder statt zwei (nur Text) ----------
interface P43 { F1: number; F2: number; l: number; o: number[][] }
const L43: Task = task<P43>({
  id: 'l43', karte: 'zwei', stufe: 2, familie: 'umgekehrt', title: 'Ein Zylinder statt zwei: Ersatzkraft (ohne Bild)', src: `${AP}73/16`,
  gen: erst<P43>({ F1: 3.5, F2: 6.8, l: 2400, o: ord(5) }, () => ({ F1: pick([2.5, 3.2, 4, 4.5]), F2: pick([5.5, 6, 7.5, 9]), l: pick([600, 800, 1200, 1500]), o: ord(5) })),
  text: (p) => `Zwei Hydraulikzylinder drücken senkrecht auf eine Pressplatte: links mit ${f(`F_1 = ${fmt(p.F1)} kN`)}, rechts mit ${f(`F_2 = ${fmt(p.F2)} kN`)}. Sie stehen ${l(`${p.l} mm`)} auseinander. Du sollst sie durch <b>einen</b> Zylinder mit genau gleicher Wirkung ersetzen. Mach zuerst eine Skizze. a) Wie gross muss seine Kraft sein? b) Wie weit rechts von F_1 muss er drücken? c) Welche Regel stimmt immer für zwei parallele Kräfte in gleicher Richtung?`,
  loesungsbild: (p) => { const s = p.F1 + p.F2, a = (p.F2 * p.l) / s; return B.ersatzkraft(a / p.l, { F1: `F_1 = ${fmt(p.F1)} kN`, F2: `${fmt(p.F2)} kN`, F: `F_r = ${fmt(s)} kN`, l: String(p.l), a: `a = ${fmt(a, 0)}` }); },
  asks: (p) => [
    { k: 'a) F_r', unit: 'kN', v: p.F1 + p.F2, d: 1, tol: 0.005 },
    { k: 'b) Abstand a', unit: 'mm', v: (p.F2 * p.l) / (p.F1 + p.F2) },
    W('c) Die Ersatzkraft liegt', p.o[0], 'näher bei der grösseren Kraft', [
      ['näher bei der kleineren Kraft', 'Dann wäre ihr Moment falsch. Die grössere Kraft zieht die Wirkungslinie zu sich.'],
      ['genau in der Mitte dazwischen', 'Das gilt nur, wenn beide Kräfte gleich gross sind.'],
      ['ausserhalb der beiden Kräfte', 'Das gibt es nur bei Kräften in Gegenrichtung.'],
      ['genau auf der grösseren Kraft', 'Das gilt nur, wenn die andere Kraft null ist.'],
    ]),
  ],
  fehler: (p) => {
    const s = p.F1 + p.F2;
    return [
      { ask: 0, v: p.F2 - p.F1, msg: 'Beide drücken nach unten. Gleiche Richtung heisst addieren.' },
      { ask: 0, v: s / 2, msg: 'Kein Mittelwert. Der neue Zylinder ersetzt beide zusammen.' },
      { ask: 1, v: (p.F1 * p.l) / s, msg: 'Das ist der Abstand von F_2. Gefragt ist der Abstand von F_1.' },
      { ask: 1, v: (p.F1 * p.l) / p.F2, msg: 'Teile durch die ganze Ersatzkraft F_r, nicht durch F_2.' },
    ];
  },
  tipps: () => ['Gleiche Wirkung heisst: gleiche Kraft und gleiches Moment.', 'Drehpunkt auf F_1 legen. Dann hat F_1 kein Moment.', 'F_r · a = F_2 · l, also a = F_2 · l : F_r.'],
  loesung: (p) => {
    const s = p.F1 + p.F2, a = (p.F2 * p.l) / s;
    return [
      `${OHNE}${eq(`${res('F_r')} = ${f('F_1')} + ${f('F_2')}`)}, ${eq(`${res('F_r')} · ${l('a')} = ${f('F_2')} · ${l('l')}`)}`,
      `a) ${eq(`${res('F_r')} = ${fmt(p.F1)} kN + ${fmt(p.F2)} kN = ${res(`<b>${fmt(s, 1)} kN</b>`)}`)}`,
      `b) ${eq(`${l('a')} = ${fmt(p.F2)} kN · ${p.l} mm : ${fmt(s, 1)} kN = ${l(`<b>${fmt(a, 0)} mm</b>`)}`)}`,
      `c) <b>Näher bei der grösseren Kraft.</b> Kontrolle: ${eq(`${fmt(p.F1)} kN · ${fmt(a, 0)} mm ≈ ${fmt(p.F2)} kN · ${fmt(p.l - a, 0)} mm`)}.`,
      'Ein Lager genau unter F_r würde die Platte allein im Gleichgewicht halten.',
    ];
  },
});

// ---------- l44: Pleuelstange, Schneide und Waage ----------
interface P44 { m: number; w: number; l: number }
const L44: Task = task<P44>({
  id: 'l44', karte: 'zwei', stufe: 2, familie: 'umgekehrt', title: 'Pleuelstange: Schwerpunkt mit einer Waage suchen', src: `${AP}73/17 (eigene Werte)`,
  gen: () => { const m = pick([1.6, 2.4, 3.2, 4.8]); return { m, w: Math.round(m * pick([0.62, 0.66, 0.7, 0.74]) * 100) / 100, l: pick([200, 240, 280, 320]) }; },
  draw: (p) => B.pleuelwaage({ l: `l = ${p.l}`, w: `${fmt(p.w, 2)} kg` }),
  loesungsbild: (p) => B.pleuelwaage({ l: `l = ${p.l}`, w: `${fmt(p.w, 2)} kg`, xs: p.w / p.m, lab: `x_s = ${fmt((p.w / p.m) * p.l, 0)}`, FG: 'F_G', FA: `${fmt((p.m - p.w) * g)} N`, FB: `${fmt(p.w * g)} N` }),
  text: (p) => `Du suchst den Schwerpunkt einer Pleuelstange. Das kleine Auge liegt auf der festen Schneide A, das grosse Auge auf der Schneide B einer Waage (Mass in mm). Die Waage zeigt ${fmt(p.w, 2)} kg. Vorher hast du die ganze Stange gewogen: m = ${fmt(p.m)} kg. a) Wie weit ist der Schwerpunkt vom kleinen Auge A entfernt? b) Welche Kraft in N trägt die Schneide A? c) Du drehst die Stange um: Jetzt liegt das kleine Auge auf der Waage. Was zeigt sie an? (g = 9,81 m/s²)`,
  asks: (p) => [
    { k: 'a) x_s', unit: 'mm', v: (p.w * p.l) / p.m },
    { k: 'b) F_A', unit: 'N', v: (p.m - p.w) * g },
    { k: 'c) Anzeige', unit: 'kg', v: p.m - p.w, d: 2 },
  ],
  fehler: (p) => [
    { ask: 0, v: ((p.m - p.w) * p.l) / p.m, msg: 'Das ist der Abstand vom grossen Auge B. Drehpunkt in A: F_G · x_s = F_B · l.' },
    { ask: 0, v: p.l / 2, msg: 'In der Mitte läge er nur bei gleich schweren Enden. Dann würde die Waage die Hälfte zeigen.' },
    { ask: 1, v: p.w * g, msg: 'Das ist die Kraft bei B auf der Waage. A trägt den Rest.' },
    { ask: 1, v: p.m - p.w, msg: 'Das sind kg. Für N noch mal g.' },
    { ask: 1, v: p.m * g, msg: 'Das ist die ganze Gewichtskraft. Einen Teil trägt die Waage.' },
    { ask: 2, v: p.w, msg: 'Die Stange ist nicht symmetrisch. Das kleine Auge trägt weniger.' },
  ],
  tipps: () => ['Die Stange ist ein Träger auf zwei Lagern. Die Waage misst die Lagerkraft in B.', 'Drehpunkt in A: m · g · x_s = Anzeige · g · l. g kürzt sich.', 'A trägt, was die Waage nicht zeigt.'],
  loesung: (p) => [
    `${OHNE}${eq(`${f('F_G')} · ${l('x_s')} = ${f('F_B')} · ${l('l')}`)}, ${eq(`${f('F_A')} = ${f('F_G')} − ${f('F_B')}`)}`,
    `a) g kürzt sich: ${eq(`${l('x_s')} = ${fmt(p.w, 2)} kg · ${p.l} mm : ${fmt(p.m)} kg = ${l(`<b>${fmt((p.w * p.l) / p.m)} mm</b>`)}`)}`,
    `b) ${eq(`${f('F_A')} = (${fmt(p.m)} kg − ${fmt(p.w, 2)} kg) · 9,81 m/s² = ${f(`<b>${fmt((p.m - p.w) * g)} N</b>`)}`)}`,
    `c) Die Waage misst jetzt, was vorher A getragen hat: ${eq(`${fmt(p.m)} kg − ${fmt(p.w, 2)} kg = <b>${fmt(p.m - p.w, 2)} kg</b>`)}`,
    'Kontrolle: Der Schwerpunkt liegt näher beim grossen, schweren Auge.',
  ],
});

// ---------- l45: Drehkran, Kippen ----------
interface P45 { F: number; G1: number; G2: number; G3: number; G4: number; o: number[][] }
/** Lage ab A in m (nach rechts positiv): Ausleger 4, Drehwerk −0,3, Gegengewicht −1,2, Fahrgestell 1,5, Last 7; B bei 3. */
const r45 = (p: P45) => { const halt = p.G2 * 3.3 + p.G3 * 4.2 + p.G4 * 1.5 - p.G1, s = p.F + p.G1 + p.G2 + p.G3 + p.G4, FA = (halt - p.F * 4) / 3; return { halt, s, FA, FB: s - FA, Fk: halt / 4 }; };
const L45: Task = task<P45>({
  id: 'l45', karte: 'kragarm', stufe: 3, familie: 'kette', title: 'Fahrbarer Drehkran: Wann kippt er?', src: `${AP}72/11 und 73/p1`,
  gen: erst<P45>({ F: 30, G1: 9, G2: 13, G3: 26, G4: 20, o: ord(5) }, () => ({ F: pick([15, 20, 25, 30]), G1: pick([8, 9, 10]), G2: pick([12, 13, 15]), G3: pick([24, 28, 30]), G4: pick([18, 20, 24]), o: ord(5) })),
  draw: (p) => B.drehkran({ F: `${p.F} kN` }),
  loesungsbild: (p) => { const q = r45(p); return B.drehkran({ F: `${p.F} kN`, FA: `${fmt(q.FA)} kN`, FB: `${fmt(q.FB)} kN` }); },
  text: (p) => `Ein fahrbarer Drehkran steht auf den Achsen A und B und hält eine Last (Masse in m). Gewichtskräfte:<table class="tabelle"><tr><th>Teil</th><th>F in kN</th></tr><tr><td>Ausleger F_G1</td><td>${p.G1}</td></tr><tr><td>Drehwerk F_G2</td><td>${p.G2}</td></tr><tr><td>Gegengewicht F_G3</td><td>${p.G3}</td></tr><tr><td>Fahrgestell F_G4</td><td>${p.G4}</td></tr><tr><td>Last F</td><td>${p.F}</td></tr></table>a) Wie gross ist F_A? Lege den Drehpunkt in B. b) Wie gross ist F_B? c) Bei welcher Last beginnt der Kran zu kippen? d) Was macht das Kippen über B wahrscheinlicher?`,
  asks: (p) => {
    const q = r45(p);
    return [
      { k: 'a) F_A', unit: 'kN', v: q.FA, tol: 0.02 },
      { k: 'b) F_B', unit: 'kN', v: q.FB },
      { k: 'c) Kipplast', unit: 'kN', v: q.Fk },
      W('d) Gefährlich ist', p.o[0], 'ein leichteres Gegengewicht', [
        ['ein schwereres Gegengewicht', 'Es liegt links von B und hält den Kran unten. Mehr davon hilft.'],
        ['ein steilerer Ausleger', 'Steiler heisst: Die Last hängt näher bei B. Ihr Hebelarm wird kleiner.'],
        ['ein schwereres Fahrgestell', 'Sein Gewicht wirkt links von B. Es hält den Kran unten.'],
        ['ein grösserer Achsabstand', 'Rückt B weiter nach aussen, wird der Hebelarm der Last kleiner.'],
      ]),
    ];
  },
  fehler: (p) => {
    const q = r45(p);
    return [
      { ask: 0, v: (q.halt - 4 * p.F + 2 * p.G1) / 3, msg: 'Der Ausleger F_G1 liegt rechts von B. Er kippt mit der Last mit, also abziehen.' },
      { ask: 0, v: (q.halt - 7 * p.F) / 3, msg: 'Der Hebelarm der Last beginnt bei B, nicht bei A: 4 m.' },
      { ask: 0, v: (p.G2 * 0.3 + p.G3 * 1.2 + p.G4 * 1.5 - p.G1 - 4 * p.F) / 3, msg: 'Miss alle Hebelarme ab B: F_G2 3,3 m, F_G3 4,2 m.' },
      { ask: 0, v: q.halt / 3, msg: 'So gross ist F_A ohne Last. Die Last F entlastet die Achse A.' },
      { ask: 1, v: q.FA, msg: 'Das ist F_A. F_B ist der Rest aller Gewichte.' },
      { ask: 2, v: q.Fk - p.F, msg: 'So viel darf noch dazukommen. Gefragt ist die ganze Last beim Kippen.' },
      { ask: 2, v: q.halt / 7, msg: 'Der Kran kippt um B. Der Hebelarm der Last ab B ist 4 m.' },
    ];
  },
  tipps: () => ['Drehpunkt in B. Links von B: F_G2, F_G3 und F_G4 halten. Rechts von B: F_G1 und die Last kippen.', 'Hebelarme ab B: F_G4 1,5 m, F_G2 3,3 m, F_G3 4,2 m, F_G1 1 m, Last 4 m.', 'Beim Kippen hebt A ab: F_A = 0. Dann gilt F · 4 m = haltende Momente − F_G1 · 1 m.'],
  loesung: (p) => {
    const q = r45(p);
    return [
      `${OHNE}${eq(`${f('F_A')} · ${l('l')} + ${f('F_G1')} · ${l('l_1')} + ${f('F')} · ${l('l_F')} = ${f('F_G2')} · ${l('l_2')} + ${f('F_G3')} · ${l('l_3')} + ${f('F_G4')} · ${l('l_4')}`)}`,
      `a) ${eq(`${f('F_A')} = (${p.G2} · 3,3 + ${p.G3} · 4,2 + ${p.G4} · 1,5 − ${p.G1} · 1 − ${p.F} · 4) kN·m : 3 m = ${f(`<b>${fmt(q.FA)} kN</b>`)}`)}`,
      `b) ${eq(`${f('F_B')} = ${q.s} kN − ${fmt(q.FA)} kN = ${f(`<b>${fmt(q.FB)} kN</b>`)}`)}`,
      `c) ${eq(`${f('F_A')} = 0`)}: ${eq(`${f('F')} = (${p.G2} · 3,3 + ${p.G3} · 4,2 + ${p.G4} · 1,5 − ${p.G1} · 1) kN·m : 4 m = ${f(`<b>${fmt(q.Fk)} kN</b>`)}`)}`,
      'd) <b>Ein leichteres Gegengewicht.</b> Alles, was links von B wirkt, hält den Kran unten.',
      'Warnung: Die Kipplast darf nie erreicht werden. Die erlaubte Last steht in der Traglasttabelle und ist viel kleiner.',
    ];
  },
});

// ---------- l46: Festlager und Loslager bei schräger Last ----------
interface P46 { F: number; al: number; l: number; a: number; o: number[][] }
const r46 = (p: P46) => { const t = (p.al * Math.PI) / 180, Fx = p.F * Math.cos(t), Fy = p.F * Math.sin(t), FB = (Fy * p.a) / p.l, Ay = Fy - FB; return { Fx, Fy, FB, Ay, FA: Math.hypot(Fx, Ay) }; };
const L46: Task = task<P46>({
  id: 'l46', karte: 'eine', stufe: 3, familie: 'kette', title: 'Schräge Last: Festlager und Loslager', src: `${AP}75/p1 (als Rechenaufgabe)`,
  gen: () => { const [L, a] = pick<[number, number]>([[1200, 800], [1500, 900], [2000, 1200], [1800, 1200]]); return { F: pick([4, 6, 8, 10]), al: pick([45, 50, 60]), l: L, a, o: ord(5) }; },
  draw: (p) => B.schraeglast(p, { F: `F = ${p.F} kN` }),
  loesungsbild: (p) => { const q = r46(p), n = (x: number) => `${fmt(x, 2)} kN`; return B.schraeglast(p, { F: `${p.F} kN`, Fx: n(q.Fx), Fy: n(q.Fy), Ax: n(q.Fx), Ay: `F_Ay = ${n(q.Ay)}`, B: n(q.FB) }); },
  text: (p) => `Auf einen Träger drückt eine Stange schräg mit ${f(`F = ${p.F} kN`)} unter ${p.al}° zur Waagrechten (Masse in mm). A ist ein Festlager. B ist ein Loslager auf Rollen. a) Welche Kraft kann B aufnehmen? b) Wie gross ist F_B? c) Wie gross ist der senkrechte Anteil F_Ay in A? d) Wie gross ist die ganze Lagerkraft F_A?`,
  asks: (p) => {
    const q = r46(p);
    return [
      W('a) Lager B', p.o[0], 'nur senkrecht zur Rollbahn', [
        ['nur längs zum Träger', 'In dieser Richtung rollt das Lager weg. Dort hält es nichts.'],
        ['in jeder Richtung gleich gut', 'Das kann nur ein Festlager. B steht auf Rollen.'],
        ['nur in Richtung der Last F', 'Die Richtung bestimmt das Lager, nicht die Last. Rollen drücken nur senkrecht zur Bahn.'],
        ['gar keine Kraft, es rollt frei', 'Längs rollt es frei. Senkrecht trägt es ganz normal.'],
      ]),
      { k: 'b) F_B', unit: 'kN', v: q.FB, d: 2 },
      { k: 'c) F_Ay', unit: 'kN', v: q.Ay, d: 2 },
      { k: 'd) F_A', unit: 'kN', v: q.FA, d: 2 },
    ];
  },
  fehler: (p) => {
    const q = r46(p);
    return [
      { ask: 1, v: (p.F * p.a) / p.l, msg: 'Nur der senkrechte Anteil F · sin α biegt den Träger durch. Zerlege F zuerst.' },
      { ask: 1, v: (q.Fx * p.a) / p.l, msg: 'cos α gibt den Anteil längs zum Träger. Der hat um A keinen Hebelarm. Nimm sin α.' },
      { ask: 1, v: q.Ay, msg: 'Das ist F_Ay. Drehpunkt in A gibt F_B.' },
      { ask: 2, v: q.FB, msg: 'Das ist F_B. F_Ay ist der Rest von F_y.' },
      { ask: 3, v: q.Fx + q.Ay, msg: 'Die Teilkräfte stehen rechtwinklig. Nicht addieren, sondern Pythagoras.' },
      { ask: 3, v: q.Ay, msg: 'A muss auch die ganze Längskraft F · cos α halten. B kann das nicht.' },
      { ask: 3, v: p.F - q.FB, msg: 'F und F_B haben verschiedene Richtungen. So darfst du nicht abziehen.' },
    ];
  },
  tipps: () => ['Zerlege F: längs zum Träger F_x = F · cos α, quer dazu F_y = F · sin α.', 'Mit F_y rechnest du wie immer: Drehpunkt in A, F_B · l = F_y · a.', 'Die Längskraft F_x geht ganz in das Festlager A. Dann F_A = √(F_x² + F_Ay²).'],
  loesung: (p) => {
    const q = r46(p);
    return [
      `${OHNE}${eq(`${f('F_y')} = ${f('F')} · sin α`)}, ${eq(`${f('F_B')} = ${f('F_y')} · ${l('a')} : ${l('l')}`)}, ${eq(`${f('F_A')} = √(${f('F_Ax')}² + ${f('F_Ay')}²)`)}`,
      'a) <b>Nur senkrecht zur Rollbahn.</b> Längs kann der Träger wandern, zum Beispiel wenn er warm wird.',
      `b) ${eq(`${f('F_y')} = ${p.F} kN · sin ${p.al}° = ${fmt(q.Fy, 2)} kN`)}, ${eq(`${f('F_B')} = ${fmt(q.Fy, 2)} kN · ${p.a} mm : ${p.l} mm = ${f(`<b>${fmt(q.FB, 2)} kN</b>`)}`)}`,
      `c) ${eq(`${f('F_Ay')} = ${fmt(q.Fy, 2)} kN − ${fmt(q.FB, 2)} kN = ${f(`<b>${fmt(q.Ay, 2)} kN</b>`)}`)}`,
      `d) ${eq(`${f('F_Ax')} = ${p.F} kN · cos ${p.al}° = ${fmt(q.Fx, 2)} kN`)}, ${eq(`${f('F_A')} = √(${fmt(q.Fx, 2)}² + ${fmt(q.Ay, 2)}²) kN = ${f(`<b>${fmt(q.FA, 2)} kN</b>`)}`)}`,
      'Zwei Festlager wären falsch: Dehnt sich der Träger bei Wärme, würde er klemmen.',
    ];
  },
});

export const AP_ABGLEICH: Task[] = sauber([L43, L44, L45, L46]);
