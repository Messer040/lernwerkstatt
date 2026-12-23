// Bild-Erklärung Karte «Probeklausur»: fgk1–fgk10.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, gross, massH } from '../../../core/draw/svg';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { BR } from './erklaerung-schweissen';
import { KLEBER, R1, bild, box, farbtafel, gasRichtung, haftung, klebTab, laser, loetWaerme, loetvorgang, paar, pf, punkt, richtig, ring, rohrMuffe, schrumpf, spaltSkala, t, tab, tempSkala, tm } from './erklaerung-bilder';

const kleb: Bild = () => B.ueberlapp({ art: 'kleben' });
const schael: Bild = () => B.ueberlapp({ art: 'kleben', schaelen: true });
const eigenschaft = (...g: number[]): Bild => tab([6, 170, 400, 634], ['Zusatz', 'Strom', 'Wärme'], [['Klebstoff', 'isoliert', 'wird bald weich'], ['Lot', 'leitet', 'schmilzt später'], ['Schweissgut', 'leitet', 'hält sehr viel aus']], g);
const klebbar = (g: [number, number][]): Bild => tab([6, 320, 634], ['Klebstoff haftet kaum', 'gut klebbar'], [['PTFE', 'Metall'], ['PE und PP', 'Glas'], ['', 'PVC, PA']], [], g);
/** Passend zur Liste KLEBEN in klausur.ts (gleiche Reihenfolge). */
const K1: [string, Bild][] = [
  ['Was hält die Teile zusammen? Ein fremder Stoff dazwischen, also Stoffschluss. Klemmen wäre Kraftschluss, Einhaken wäre Formschluss.', kleb],
  ['Klebstoff ist ein Kunststoff, wie die Hülle eines Kabels. Er isoliert. Lot ist ein Metall und leitet den Strom.', eigenschaft(0, 1)],
  ['Beim Kleben schmilzt kein Teil. Darum müssen die Werkstoffe nicht zusammenpassen. Glas auf Metall geht.', klebbar([[0, 1], [1, 1]])],
  ['Eine dicke Schicht muss sich selbst zusammenhalten. Klebstoff ist aber wenig fest. Darum hält eine dünne Schicht besser.', haftung('k', true)],
  ['Finger lassen Fett zurück. Dann berührt der Klebstoff nur das Fett, nicht das Metall. Er haftet schlecht.', haftung('a')],
  ['Klebstoff wird bei Wärme weich. Die meisten halten nur 40 bis 170 °C aus. Eine Schweissnaht aus Stahl hält viel mehr.', klebTab(['Cyanacrylat', 'Epoxidharz', 'Polyurethan', 'Polyesterharz'], [], [[0, 2], [1, 2], [2, 2], [3, 2]])],
  ['Schau auf die Grenze zum Werkstück. Dort haftet der Klebstoff: Adhäsion. Kohäsion ist in der Mitte der Schicht.', haftung('a')],
  ['PTFE kennst du von der beschichteten Pfanne. Daran klebt nichts, auch kein Klebstoff.', klebbar([[0, 0]])],
];
const VERGL = ['Kleben', 'Löten', 'Schweissen'];
const schmilzt = (...g: number[]): Bild => tab([6, 180, 400, 634], ['Verfahren', 'Teile', 'Zusatz'], [['Kleben', 'bleiben fest', 'Klebstoff härtet'], ['Löten', 'bleiben fest', 'Lot schmilzt'], ['Schweissen', 'schmelzen', 'schmilzt mit']], g);
/** Passend zur Liste MERKMAL in klausur.ts: Hinweis, Bild, Ergebnis, warum nicht das andere. */
const K6: [string, Bild, number, string][] = [
  ['«Grundwerkstoff» heisst: die Teile selbst. Sie schmelzen nur bei einem Verfahren.', schmilzt(2), 2, 'Beim Löten schmilzt nur das Lot.'],
  ['Metall ist flüssig, aber die Teile bleiben fest. Das flüssige Metall ist also ein Zusatz.', loetvorgang(1), 1, 'Beim Schweissen würden auch die Teile schmelzen.'],
  ['Das Wort «isoliert» entscheidet. Metall leitet immer. Der Zusatz ist also kein Metall.', eigenschaft(0), 0, 'Lot und Schweissgut leiten beide.'],
  ['Viel Wärme gibt viel Verzug. Wo ist die Wärme am grössten? Dort, wo sogar die Teile schmelzen.', schrumpf(), 2, 'Beim Löten bleibt das Teil kühler, beim Kleben oft ganz kalt.'],
  ['Zwei Forderungen: dicht und leitend. Dazu ein Rohr in einer Muffe, also ein enger Spalt.', rohrMuffe('d', 'D', 'Lot', true), 1, 'Klebstoff wäre auch dicht, aber er leitet nicht.'],
  ['Die Wörter «ohne Hitze» entscheiden. Glas springt, wenn eine Stelle plötzlich heiss wird.', klebbar([[1, 1]]), 0, 'Löten und Schweissen brauchen beide Hitze.'],
];
/** Schild an der Wand mit zwei Klebestreifen: Rückseite und Seitenansicht. */
const schild = (o: { F?: string; b?: string; L?: string; gelb?: boolean } = {}): Bild => bild(280, 'Schild mit zwei Klebestreifen', (s) => {
  box(s, 40, 40, 300, 150, '#e3e7ec'); for (const x of [90, 254]) box(s, x, 62, 36, 106, o.gelb ? '#ffb000' : KLEBER, { 'stroke-width': 1.4 });
  t(s, 40, 26, 'Rückseite'); massH(s, 90, 126, 222, o.b ?? 'b', 168, 168); if (o.L) t(s, 136, 122, o.L, { fill: C.L });
  box(s, 440, 20, 40, 220, '#d7dade'); box(s, 480, 62, 8, 106, o.gelb ? '#ffb000' : KLEBER, { 'stroke-width': 1 }); box(s, 488, 40, 14, 150, '#e3e7ec');
  t(s, 428, 130, 'Wand', { 'text-anchor': 'end', x: 432 }); pf(s, 495, 116, 495, 236, 'F'); t(s, 508, 230, o.F ?? 'F_G', { fill: C.F, 'font-weight': 700 }); gross(s, 18);
});
const stossTab = (g: number): Bild => tab([6, 200, 634], ['Stoss', 'So liegen die Bleche'], [['Stumpfstoss', 'in einer Ebene, Kante an Kante'], ['Überlappstoss', 'ein Stück weit aufeinander'], ['T-Stoss', 'eines steht auf dem anderen']], [g]);
const K8 = [
  { sieh: 'Die Fuge ist oben breit und unten schmal. Dreh das Bild nicht: Welcher Buchstabe hat diese Form?', nah: 'Die X-Naht hat die gleiche Form auch von unten. Hier ist unten nur ein schmaler Spalt.', n: 'X' },
  { sieh: 'Die Fuge ist oben und unten breit. In der Mitte ist sie schmal. Welcher Buchstabe hat diese Form?', nah: 'Die V-Naht ist nur von oben offen. Hier ist die Fuge auch unten breit.', n: 'V' },
  { sieh: 'Die Kanten sind gerade und gleich weit auseinander. Nichts ist abgeschrägt. Welcher Buchstabe ist nur ein Strich?', nah: 'Bei der V-Naht wären die Kanten schräg. Das braucht es erst bei dickeren Blechen.', n: 'V' },
  { sieh: 'Hier ist keine Fuge zwischen zwei Kanten. Die Naht liegt in der Ecke und füllt sie wie eine Hohlkehle.', nah: 'Eine V-Naht liegt zwischen zwei Blechkanten. Hier steht ein Blech auf dem anderen.', n: 'V' },
] as const;
/** Schweissgerät: hohe Netzspannung hinein, kleine Spannung und grosser Strom heraus. */
const geraet = (g?: 'ein' | 'aus'): Bild => bild(170, 'Schweissgerät wandelt Spannung und Strom', (s) => {
  const k = (x: number, a: string, b: string, y: boolean) => { box(s, x, 40, 170, 90, y ? '#ffe98a' : '#f8fafc', { rx: 8 }); tm(s, x + 85, 80, a, { 'font-weight': 700 }); tm(s, x + 85, 112, b); };
  k(16, 'Netz: 230 V', 'kleiner Strom', g === 'ein'); k(235, 'Schweissgerät', 'wandelt um', false); k(454, 'kleine Spannung', 'grosser Strom', g === 'aus'); pf(s, 190, 85, 230, 85, 'V'); pf(s, 409, 85, 449, 85, 'V');
});
const strahlung = (haut: boolean): Bild => bild(220, 'UV-Strahlung vom Lichtbogen trifft den Arm', (s) => {
  box(s, 30, 170, 260, 24, '#d7dade'); punkt(s, 160, 156, 14, '#7fb4ff', { stroke: C.INK, 'stroke-width': 1 });
  for (const y of [60, 100, 140]) pf(s, 182, 150 - (150 - y) * 0.14, 420, y, 'V');
  box(s, 430, 36, 60, 134, haut ? '#f2c9a8' : '#5b6b7d', { rx: 10 }); t(s, 200, 36, 'UV-Strahlung', { fill: C.V }); t(s, 500, 96, haut ? 'blosse Haut' : 'Schutz-'); t(s, 500, 120, haut ? 'verbrennt' : 'kleidung'); t(s, 40, 134, 'Lichtbogen');
});
/** Flasche an der Wand mit Kette und Flasche, die umfällt. */
const kette: Bild = paar(
  { t: 'mit Kette', gut: true, z: (s) => { box(s, 40, 40, 14, 130, '#d7dade'); s.append(el('path', { d: 'M80,170 V76 Q80,56 104,56 Q128,56 128,76 V170 Z', fill: '#8a8d91', stroke: C.INK, 'stroke-width': 2 }), el('path', { d: 'M54,110 H128', stroke: '#b45309', 'stroke-width': 5, 'stroke-dasharray': '8 4' })); } },
  { t: 'frei', gut: false, z: (s) => { s.append(el('path', { d: 'M80,170 V76 Q80,56 104,56 Q128,56 128,76 V170 Z', fill: '#8a8d91', stroke: C.INK, 'stroke-width': 2, transform: 'rotate(24 128 170)' })); } }, 180);

export const KLAUSUR_SCHRITTE: SchrittMap = {
  fgk1: (p) => E([
    ['Zwei Gedanken lösen fast jede Aussage. Klebstoff ist ein Kunststoff, kein Metall. Und er braucht Halt am Werkstück und Halt in sich selbst.', haftung()],
    ...(p.i as number[]).map((i, n): [string, Bild] => [`${'abcd'[n]}) ${K1[i][0]} Die Aussage ist <b>${richtig('fgk1', p, n)}</b>.`, K1[i][1]]),
    ['Merk dir: Stärken sind verschiedene Werkstoffe, dicht und ohne Hitze. Schwächen sind Wärme, Schälen und das Warten beim Aushärten.', kleb],
  ]),
  fgk2: () => E([
    ['Schau zuerst, wohin die Kraft zeigt. Zieht sie längs zur gelben Schicht, oder hebt sie das Blech ab?', schael],
    ['a) Der Pfeil zieht das Blech am Rand weg, wie beim Abreissen eines Klebebands. Die Klebung wird <b>auf Schälen</b> beansprucht.', ring(schael, 336, 122, 30)],
    ['Bei Abscheren würde die Kraft längs zur Schicht zeigen. Genau das willst du beim besseren Entwurf erreichen.', kleb],
    ['b) Dann trägt die ganze Fläche. Also: <b>Bleche überlappen, Kraft längs zur Fläche, grosse Fläche</b>.', hebe(kleb, 'b')],
    ['Kraft quer zur Fläche wäre falsch. Dann hebt sie die Bleche wieder voneinander ab.', schael],
    ['c) Zuerst Schmutz weg, dann Fett weg. Danach rau machen. Zuletzt muss alles trocken sein: <b>reinigen, entfetten, aufrauen, trocknen</b>.', haftung('a')],
    ['Einölen und polieren wäre genau das Gegenteil. Öl trennt den Klebstoff vom Metall, und glatte Flächen geben wenig Halt.', haftung('a')],
  ]),
  fgk3: (p) => {
    const F = p.m * 9.81, A = F / p.tau, L = A / (2 * p.b), b = schild({ b: `${p.b}` });
    return E([
      [gegGes(`${eq(`m = ${p.m} kg`)}; ${l(`b = ${p.b} mm`)}; 2 Streifen; τ_zul = ${fmt(p.tau, 2)} N/mm²; g = 9,81 m/s²`, `${f('F_G')} in N, A in mm², Länge in mm`), b],
      ['Das Schild will nach unten rutschen, die Wand hält. Der Klebstoff dazwischen wird abgeschert. Zwei Streifen teilen sich die Last.', schild({ gelb: true, b: `${p.b}` })],
      [`a) Aus der Masse wird eine Kraft: ${eq(`${f('F_G')} = ${p.m} kg · 9,81 m/s² = ${f(`${fmt(F, 2)} N`)}`)}`, mitZeilen(schild({ b: `${p.b}`, F: `${fmt(F, 2)} N` }), [`F_G = ${p.m} · 9,81 = ${fmt(F, 2)} N`], R1)],
      [`b) Jeder mm² darf ${fmt(p.tau, 2)} N tragen. ${eq(`A = ${fmt(F, 2)} N : ${fmt(p.tau, 2)} N/mm² = ${fmt(A, 0)} mm²`)}. Das gilt für beide Streifen zusammen.`, mitZeilen(schild({ gelb: true, b: `${p.b}` }), [`A = ${fmt(F, 2)} : ${fmt(p.tau, 2)} = ${fmt(A, 0)} mm²`], R1)],
      [`c) Zwei Streifen sind zusammen ${2 * p.b} mm breit: ${eq(`Länge = ${fmt(A, 0)} mm² : ${2 * p.b} mm = ${fmt(L, 1)} mm`)}`, mitZeilen(schild({ b: `${p.b}`, L: `${fmt(L, 1)} mm` }), [`Länge = ${fmt(A, 0)} : (2 · ${p.b})`, `Länge = ${fmt(L, 1)} mm`], R1)],
      [`Kontrolle: Ein Streifen hat ${fmt(p.b * L, 0)} mm² und trägt ${fmt(F / 2, 2)} N. Das ist die Hälfte von ${fmt(F, 2)} N. Mit nur einem Streifen wäre er doppelt so lang.`, schild({ b: `${p.b}`, F: `${fmt(F, 2)} N`, L: `${fmt(L, 1)} mm` })],
    ]);
  },
  fgk4: (p) => {
    const T = [230, 720, 1050][p.i];
    return E([
      ['Teil a) entscheidest du nur mit der Temperatur. Merk dir die Grenzen 450 °C und 900 °C.', tempSkala()],
      [`a) ${T} °C ${['liegt unter 450 °C', 'liegt zwischen 450 °C und 900 °C', 'liegt über 900 °C'][p.i]}. Das ist <b>${richtig('fgk4', p)}</b>. ${p.i === 1 ? 'Hochtemperaturlöten beginnt erst über 900 °C.' : p.i === 0 ? 'Hartlöten beginnt erst über 450 °C.' : 'Hartlöten geht nur bis 900 °C.'}`, tempSkala(T, p.i)],
      ['b) Auf Oxid haftet kein Lot. Das Flussmittel macht die Fläche blank und hält sie blank: <b>Es löst Oxide und verhindert neue Oxide.</b>', loetvorgang(0)],
      ['Den Spalt füllt das Lot, nicht das Flussmittel. Es kommt durch die Kapillarwirkung hinein.', loetvorgang(1)],
      ['c) Was Oxid auflöst, greift auch das Metall an. Bleibt es liegen, rostet die Stelle. Also Reste <b>entfernen, denn sie sind aggressiv und fördern Rost</b>.', loetWaerme('flamme')],
      ['Als Schutz taugen die Reste nicht. Und nie von Hand verreiben: Flussmittel ätzt auch die Haut.', loetWaerme('flamme')],
    ]);
  },
  fgk5: (p) => {
    const D = p.d + 2 * p.s, k: Bild = () => B.kapillar(), m = (x: string, g = false) => rohrMuffe(`⌀${p.d}`, x, `s = ${fmt(p.s, 2)}`, g);
    return E([
      [gegGes(`${l(`d = ${p.d} mm`)}; ${l(`s = ${fmt(p.s, 2)} mm`)} rundum`, 'Ursache für das Steigen, Durchmesser D der Muffe in mm, Folge von 0,5 mm Spalt'), k],
      ['a) Im engen Spalt steigt das Lot, obwohl die Schwerkraft nach unten zieht. Das macht <b>die Kapillarwirkung</b>. So steigt auch Wasser in einem dünnen Röhrchen.', ring(k, 183, 175, 44, 118)],
      ['b) Die Muffe ist aussen herum. Sie muss also grösser sein als das Rohr. Der Spalt kommt oben und unten dazu.', m('D = ?', true)],
      [`Darum zweimal s: ${eq(`2 · ${fmt(p.s, 2)} mm = ${fmt(2 * p.s, 2)} mm`)}`, m('D = ?', true)],
      [`${eq(`D = ${p.d} mm + ${fmt(2 * p.s, 2)} mm = ${fmt(D, 2)} mm`)}`, mitZeilen(m(`⌀${fmt(D, 2)}`), [`D = ${p.d} + 2 · ${fmt(p.s, 2)} = ${fmt(D, 2)} mm`], R1)],
      [`Kontrolle: ${eq(`(${fmt(D, 2)} mm − ${p.d} mm) : 2 = ${fmt(p.s, 2)} mm`)}. Der Wert liegt zwischen 0,05 und 0,2 mm. Dieser Spalt ist gut.`, spaltSkala(p.s, `${fmt(p.s, 2)} mm`)],
      ['c) 0,5 mm ist weit über 0,2 mm. Die Kapillarwirkung ist dort zu klein. <b>Das Lot füllt den Spalt nicht, die Lötung wird schwach.</b>', ring(k, 455, 175, 44, 118)],
    ]);
  },
  fgk6: (p) => E([
    ['Stell bei jeder Aussage zwei Fragen. Was schmilzt: nichts, nur der Zusatz oder auch die Teile? Und ist der Zusatz ein Metall?', schmilzt()],
    ...(p.i as number[]).map((i, n): [string, Bild] => [`${'abc'[n]}) ${K6[i][0]} Das ist <b>${VERGL[K6[i][2]]}</b>. ${K6[i][3]}`, K6[i][1]]),
    ['Die Übersicht zum Merken: Nur beim Schweissen schmelzen die Teile. Nur beim Löten schmilzt allein der Zusatz.', schmilzt(1, 2)],
  ]),
  fgk7: (p) => {
    const a = p.a as B.Brenner, z = BR[a], voll: Bild = () => B.brenner({ art: a, namen: true });
    const w = { MAG: 'c) Der Draht kommt von einer Rolle und hört nicht auf. Darum geht es schnell.', WIG: 'c) Der Lichtbogen ist ruhig, der Zusatz kommt fein dosiert von Hand. Das ist langsam, aber sauber.', E: 'c) Wind bläst ein Schutzgas weg. Hier entsteht der Schutz aus der Umhüllung. Es braucht auch keine Flasche.' }[a];
    const n = { MAG: 'Für dünne Cr-Ni-Bleche nimmt man lieber WIG. Dort ist die Wärme besser dosierbar.', WIG: 'Für lange Nähte im Stahlbau wäre das zu langsam. Dort nimmt man MIG/MAG.', E: 'MIG/MAG wäre schneller. Im Wind ist dort aber das Schutzgas weg.' }[a];
    return E([
      ['Such im Bild zwei Dinge: Gibt es eine Gasdüse? Und schmilzt das, was in der Mitte ist, oder kommt ein Stab von der Seite?', () => B.brenner({ art: a })],
      [z.duese, z.dB],
      [`a) ${z.el} Richtig: <b>${richtig('fgk7', p)}</b>`, z.eB],
      [`b) Das Verfahren heisst <b>${richtig('fgk7', p, 1)}</b>.`, voll],
      [`${w} Einsatz: <b>${richtig('fgk7', p, 2)}</b>.`, voll],
      [n, () => B.brenner({ art: z.nah, namen: true })],
    ]);
  },
  fgk8: (p) => {
    const z = K8[p.i], art = (['V', 'X', 'I', 'kehl'] as const)[p.i], q = (a: 'V' | 'X' | 'I' | 'kehl', ohneName = true): Bild => () => B.nahtQuer({ art: a, t: a === 'I' ? 4 : a === 'X' ? 16 : 10, s: 2, alpha: 60, a: 5, lab: {}, ohneName }), k = p.i === 3;
    return E([
      ['Schau nur auf die braune Fläche und auf die Kanten der Bleche. Der Name einer Naht beschreibt ihre Form.', q(art)],
      [z.sieh, q(art)],
      [`a) Das ist eine <b>${richtig('fgk8', p)}</b>.`, q(art, false)],
      [z.nah, q(z.n, false)],
      [`b) Jetzt nur noch die Bleche: ${k ? 'Eines liegt, das andere steht darauf. Das sieht aus wie ein umgekehrtes T.' : 'Beide liegen in einer Ebene und stossen mit den Kanten zusammen.'} Das ist ein <b>${richtig('fgk8', p, 1)}</b>.`, stossTab(k ? 2 : 0)],
      [k ? 'Stumpfstoss wäre es, wenn beide Bleche in einer Ebene liegen.' : 'Beim Überlappstoss läge ein Blech auf dem anderen. Dann gäbe es hier keine Fuge.', stossTab(k ? 0 : 1)],
    ]);
  },
  fgk9: () => E([
    ['Überleg bei jeder Frage: Was genau ist hier die Gefahr? Aus der Gefahr folgt die Regel.', strahlung(true)],
    ['a) Der Lichtbogen ist wie eine sehr starke Sonne ganz nahe. <b>Der Lichtbogen sendet UV-Strahlung aus. Sie verbrennt die Haut.</b>', strahlung(true)],
    ['Am Schutzgas liegt es nicht. Argon und CO₂ ätzen nicht. Gegen die Strahlung helfen Schild, Handschuhe und geschlossene Kleidung.', strahlung(false)],
    ['b) In der Flasche sind bis 200 bar. Bricht das Ventil ab, schiesst sie davon. Darum: <b>gegen Umfallen sichern, vor Stoss und Wärme schützen</b>.', kette],
    ['Ventile ölen ist gefährlich. Sauerstoff und Öl entzünden sich von selbst.', farbtafel('sauerstoff')],
    ['c) Du hältst die Elektrode in der Hand. <b>230 V sind lebensgefährlich. Schweissgeräte liefern eine kleine Spannung.</b>', geraet('ein')],
    ['Zu schwach ist das Netz nicht. Zum Schmelzen braucht es viel Strom, nicht viel Spannung. Genau das liefert das Gerät.', geraet('aus')],
  ]),
  fgk10: () => E([
    ['Alle drei Fragen haben den gleichen Kern: Heisses Metall wird beim Abkühlen kleiner. Wo ist am meisten heisses Metall?', schrumpf()],
    ['a) Die V-Naht ist oben breit. Dort zieht sie sich stärker zusammen. <b>Die Naht schrumpft oben stärker. Die Enden heben sich.</b>', schrumpf(false, true)],
    ['Eben bleiben die Bleche nur, wenn die Naht oben und unten gleich breit ist. Bei der V-Naht ist sie das nicht.', ring(() => B.verzug({ reihe: ['innen', 'aussen', 'gerade'], namen: true }), 110, 156, 98, 40)],
    ['b) Mach die Naht auf beiden Seiten gleich. Dann ziehen beide Seiten gleich stark. <b>X-Naht: abwechselnd von beiden Seiten schweissen</b>.', schrumpf(true)],
    ['Mehr Schweissgut oder alle Lagen von oben macht es schlimmer. Dann zieht die obere Seite noch stärker.', schrumpf(false, true)],
    ['c) Wenig warmes Metall gibt wenig Verzug. Der Strahl ist fein, die Naht schmal: <b>Laserstrahlschweissen</b>.', laser],
    ['Am schlechtesten ist die Gasflamme. Sie wärmt einen breiten Bereich und ist langsam.', gasRichtung(true)],
  ]),
};
