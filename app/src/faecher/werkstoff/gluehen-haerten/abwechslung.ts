// Abwechslung Runde 2 (22.12.2026): Ofenprogramm selbst skizzieren, Härtereihe auswerten, Werte aus dem Tabellenbuch, Arbeitsplan.
// Basis: TB S. 166–169 (Seitenbilder angesehen). Heizraten, Haltezeiten und Messreihen sind Werte der Aufgabe.
import { task, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { diagramm, type Pkt } from '../fe-c/bilder-abwechslung';
import { gsk } from '../daten';
import { bereiche } from './bilder-abwechslung';

const tab = (kopf: string[], z: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${z.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- h27: Ofenprogramm für einen legierten Kaltarbeitsstahl ----------
/** TB S. 168: Härtetemperatur, Abkühlmittel, HRC nach dem Härten und nach Anlassen bei 200 °C. */
export const KALT_LEG = [
  { k: '90MnCrV8', von: 780, bis: 800, m: 'Öl', h0: 65, h200: 62 },
  { k: '102Cr6', von: 830, bis: 850, m: 'Öl', h0: 65, h200: 62 },
  { k: 'X210CrW12', von: 960, bis: 980, m: 'Öl', h0: 64, h200: 62 },
  { k: 'X153CrMoV12', von: 1010, bis: 1030, m: 'Luft', h0: 63, h200: 61 },
] as const;
type P27 = { i: number; r: number; o: number[][] };
const w27 = (p: P27) => { const z = KALT_LEG[p.i], th = (z.von + z.bis) / 2; return { z, th, te: (th - 20) / p.r, ta: (th - 20) / p.r + 25 }; };
const H27: Task = task<P27>({
  id: 'h27', karte: 'haerten', stufe: 3, familie: 'kette', title: 'Ofenprogramm für einen Schneidstempel', src: 'Werte nach TB S. 168',
  gen: erst<P27>({ i: 0, r: 7, o: [[1, 0, 2]] }, () => ({ i: pick([0, 1, 2, 3]), r: pick([5, 7, 8, 10]), o: ord(3) })),
  text: (p) => `Ein Schneidstempel aus ${KALT_LEG[p.i].k} wird gehärtet. Härtetemperatur und Abkühlmittel fehlen im Auftrag. Hol sie im Tabellenbuch (Tabelle «Wärmebehandlung von legierten Kaltarbeitsstählen»). Nimm die Mitte des Temperaturbereichs. Ablauf: Der Ofen erwärmt von 20 °C aus gleichmässig mit ${p.r} °C pro Minute (vereinfacht, sonst in Stufen). Dann 25 min halten, abschrecken, bei 200 °C anlassen. Skizziere zuerst den Temperaturverlauf: Zeit nach rechts, Temperatur nach oben. Warnung: Beim Abschrecken Schutzbrille, Handschuhe und Schürze tragen. a) Härtetemperatur (Mitte)? b) Wie viele Minuten nach dem Start wird abgeschreckt? c) Womit wird abgekühlt? d) Welche Härte bleibt nach dem Anlassen?`,
  asks: (p) => {
    const w = w27(p), M: Record<string, string> = { Wasser: 'Wasser ist viel zu schroff: Der legierte Stahl reisst.', Öl: 'Dieser Stahl ist so hoch legiert, dass schon Luft genügt.', Luft: 'Luft kühlt für diesen Stahl zu langsam. Im Tabellenbuch steht Öl.' };
    return [
      { k: 'a) ϑ_H', unit: '°C', v: w.th, exakt: true, d: 0 },
      { k: 'b) Zeit bis zum Abschrecken', unit: 'min', v: w.ta, d: 0 },
      W('c) Abkühlmittel', p.o[0], w.z.m, ['Wasser', 'Öl', 'Luft'].filter((x) => x !== w.z.m).map((x) => [x, M[x]])),
      { k: 'd) Härte', unit: 'HRC', v: w.z.h200, exakt: true, d: 0 },
    ];
  },
  fehler: (p) => {
    const w = w27(p);
    return [
      { ask: 0, v: w.z.von, msg: 'Das ist der untere Wert. Verlangt ist die Mitte des Bereichs.' },
      { ask: 0, v: w.z.bis, msg: 'Das ist der obere Wert. Verlangt ist die Mitte des Bereichs.' },
      { ask: 1, v: w.te, msg: 'So lange dauert nur das Erwärmen. Die Haltezeit kommt noch dazu.' },
      { ask: 1, v: w.th / p.r + 25, msg: 'Der Ofen startet bei 20 °C, nicht bei 0 °C.' },
      { ask: 3, v: w.z.h0, msg: 'Das ist die Härte direkt nach dem Härten. Beim Anlassen sinkt sie.' },
    ];
  },
  tipps: () => ['Deine Kurve steigt schräg an, läuft waagrecht, fällt fast senkrecht und macht zum Schluss einen kleinen Buckel.', 'Zeit zum Erwärmen = Temperaturunterschied : Heizrate. Der Start liegt bei 20 °C.', 'Abgeschreckt wird am Ende der waagrechten Strecke: Erwärmen + 25 min.'],
  loesung: (p) => {
    const w = w27(p);
    return [
      `Formel ohne Zahlen: ${eq('t = (ϑ_H − ϑ_Start) : Heizrate + t_Halten')}`,
      `a) TB S. 168, ${w.z.k}: ${w.z.von} … ${w.z.bis} °C, Mitte <b>${w.th} °C</b>.`,
      `b) ${eq(`t = (${w.th} − 20) °C : ${p.r} °C/min + 25 min = ${fmt(w.te, 0)} min + 25 min = <b>${fmt(w.ta, 0)} min</b>`)}`,
      `c) Abkühlmittel: <b>${w.z.m}</b>.`,
      `d) Nach dem Härten etwa ${w.z.h0} HRC, nach dem Anlassen bei 200 °C etwa <b>${w.z.h200} HRC</b>. Der Stempel wird dafür zäher und bricht nicht so leicht aus.`,
    ];
  },
  loesungsbild: (p) => {
    const w = w27(p), a = w.ta, pts: Pkt[] = [[0, 20], [w.te, w.th], [a, w.th], [a + 6, 40], [a + 20, 40], [a + 32, 200], [a + 82, 200], [a + 100, 20]];
    const bis = Math.ceil((a + 100) / 50) * 50;
    return diagramm({
      titel: 'Temperaturverlauf beim Härten', x: { von: 0, bis, schritt: 50, text: 't in min' }, y: { von: 0, bis: 1200, schritt: 200, text: 'ϑ in °C' }, serien: [{ pts }],
      marken: [{ x: a, y: w.th, t: 'Abschrecken', dx: 12, dy: 6 }, { x: w.te, y: w.th, t: `${w.th} °C`, dx: -8, dy: -12, anker: 'end', punkt: false }, { x: a + 57, y: 200, t: 'Anlassen', dx: 0, dy: -14, anker: 'middle', punkt: false }],
    });
  },
});

// ---------- h28: Härtereihe ----------
const REIHE: { k: string; c: number; z: Pkt[]; opt: number; tb: [number, number]; tief: number; hoch: number }[] = [
  { k: 'C45E', c: 0.45, z: [[740, 36], [770, 48], [800, 56], [830, 58], [860, 58], [950, 58]], opt: 830, tb: [820, 860], tief: 740, hoch: 950 },
  { k: 'C60E', c: 0.6, z: [[730, 40], [750, 54], [780, 61], [810, 63], [840, 63], [930, 63]], opt: 810, tb: [800, 840], tief: 730, hoch: 930 },
];
type P28 = { i: number; o: number[][] };
const H28: Task = task<P28>({
  id: 'h28', karte: 'haerten', stufe: 3, familie: 'begruenden', title: 'Versuch: Bei welcher Temperatur härten?', src: 'Tabellenwert nach TB S. 169',
  gen: erst<P28>({ i: 0, o: [[1, 0, 2, 3], [2, 0, 1, 3]] }, () => ({ i: pick([0, 1]), o: ord(4, 4) })),
  text: (p) => { const r = REIHE[p.i]; return `Sechs gleiche Proben aus ${r.k} werden verschieden heiss gemacht und in Wasser abgeschreckt. Danach misst man die Härte (Messwerte der Aufgabe):${tab(['ϑ in °C', 'Härte in HRC'], r.z.map((x) => x.map(String)))}Zeichne die Kurve: Temperatur nach rechts, Härte nach oben. a) Welche Temperatur würdest du wählen: die tiefste, bei der die grösste Härte erreicht ist? b) Warum ist die Probe von ${r.tief} °C so viel weicher? c) Die Probe von ${r.hoch} °C ist gleich hart. Warum nimmst du diese Temperatur trotzdem nicht? d) Kontrolle: Welchen Wert nennt das Tabellenbuch zum Härten von ${r.k} in Wasser? (Tabelle «Wärmebehandlung von unlegierten Vergütungsstählen», Spalte Härten, Fussnote beachten)`; },
  asks: (p) => {
    const r = REIHE[p.i];
    return [
      { k: 'a) ϑ', unit: '°C', v: r.opt, exakt: true, d: 0 },
      W(`b) Bei ${r.tief} °C`, p.o[0], 'war noch Ferrit da, er bleibt weich', [
        ['war noch Zementit da, er bleibt weich', 'Zementit ist sehr hart. Weich bleibt der Ferrit.'],
        ['war schon Martensit da, er bleibt weich', 'Martensit ist hart. Er entsteht erst beim Abschrecken aus Austenit.'],
        ['war schon Schmelze da, sie bleibt weich', 'Geschmolzen wird Stahl erst weit über 1100 °C.'],
      ]),
      W(`c) Bei ${r.hoch} °C`, p.o[1], 'wird das Korn grob und der Stahl spröde', [
        ['wird das Korn fein und der Stahl weich', 'Hitze lässt Körner wachsen. Und die Härte ist laut Tabelle gleich.'],
        ['wird der Perlit grob und der Stahl zäh', 'Bei dieser Temperatur gibt es keinen Perlit mehr, nur Austenit.'],
        ['wird der Ferrit hart und der Stahl spröde', 'Über G–S gibt es keinen Ferrit mehr, nur Austenit.'],
      ]),
      { k: 'd) ϑ nach Tabellenbuch', unit: '°C', v: r.tb[0], exakt: true, d: 0 },
    ];
  },
  fehler: (p) => {
    const r = REIHE[p.i];
    return [
      { ask: 0, v: r.hoch, msg: 'Die Härte ist dort nicht grösser als bei tieferer Temperatur. Suche die tiefste mit voller Härte.' },
      { ask: 0, v: r.z[2][0], msg: 'Hier fehlen noch ein paar HRC bis zur grössten Härte.' },
      { ask: 3, v: r.tb[1], msg: 'Der obere Wert gilt für Öl. Die Fussnote sagt: unterer Wert für Wasser.' },
    ];
  },
  tipps: (p) => ['Die Kurve steigt zuerst und wird dann waagrecht. Wo beginnt der waagrechte Teil?', `Bei ${fmt(REIHE[p.i].c, 2)} % C liegt die Linie G–S bei etwa ${gsk(REIHE[p.i].c)} °C. Darunter ist noch nicht alles Austenit.`, 'Nur Austenit wird beim Abschrecken zu Martensit. Unnötig heiss heisst: Körner wachsen, Verzug steigt.'],
  loesung: (p) => {
    const r = REIHE[p.i];
    return [
      `Formel ohne Zahlen: ${eq('ϑ_H ≈ ϑ_GS + 40 °C')} (zur Kontrolle)`,
      `a) Ab <b>${r.opt} °C</b> steigt die Härte nicht mehr. Kontrolle: ${gsk(r.c)} °C + 40 °C = ${gsk(r.c) + 40} °C, das passt gut.`,
      `b) ${r.tief} °C liegt zwischen P–S–K und G–S. <b>Der Ferrit ist noch da und bleibt weich.</b> Das nennt man Weichfleckigkeit.`,
      'c) <b>Das Korn wird grob, der Stahl spröde.</b> Die Härte allein zeigt diesen Fehler nicht.',
      `d) Tabelle: ${r.tb[0]} … ${r.tb[1]} °C. Für Wasser gilt der untere Wert: <b>${r.tb[0]} °C</b>. Dein Versuch liegt nur 10 °C daneben.`,
    ];
  },
  loesungsbild: (p) => { const r = REIHE[p.i]; return diagramm({ titel: 'Härte und Härtetemperatur', x: { von: 700, bis: 1000, schritt: 50, text: 'ϑ in °C' }, y: { von: 30, bis: 70, schritt: 10, text: 'Härte in HRC' }, serien: [{ pts: r.z, punkte: true }], marken: [{ x: r.opt, y: r.z[3][1], t: `${r.opt} °C`, dx: 0, dy: -14, anker: 'middle' }] }); },
});

// ---------- h29: Einhärtung, Stirnabschreckversuch ----------
/** Härte HRC in 5 mm Tiefe, TB S. 169 (Stirnabschreckversuch). */
export const TIEFE5: Record<string, [number, number]> = { C35E: [22, 49], C45E: [28, 57], C60E: [35, 62], '34Cr4': [45, 56], '41Cr4': [50, 60], '42CrMo4': [52, 61], '50CrMo4': [57, 64] };
type P29 = { u: string; g: string; x: number; o: number[][] };
const H29: Task = task<P29>({
  id: 'h29', karte: 'abschrecken', stufe: 2, familie: 'begruenden', title: 'Welcher Stahl ist auch innen hart?', src: 'Werte nach TB S. 169',
  gen: erst<P29>({ u: 'C45E', g: '42CrMo4', x: 45, o: [[1, 0, 2, 3]] }, () => ({ u: pick(['C35E', 'C45E', 'C60E']), g: pick(['34Cr4', '41Cr4', '42CrMo4', '50CrMo4']), x: pick([40, 45]), o: ord(4) })),
  text: (p) => `Beim Stirnabschreckversuch wird eine Probe nur an der Stirnfläche mit Wasser gekühlt. Dann misst man, wie hart der Stahl in verschiedener Tiefe ist. Ein Bolzen braucht 5 mm unter der Oberfläche sicher mindestens ${p.x} HRC. Zur Wahl stehen ${p.u} und ${p.g}. Hol die Härte bei 5 mm im Tabellenbuch (Tabellen «Wärmebehandlung von Vergütungsstählen», unlegiert und legiert). Es steht immer ein Bereich. a) Kleinster Wert bei ${p.u}? b) Kleinster Wert bei ${p.g}? c) Wie viele HRC liegen dazwischen? d) Welcher Stahl erfüllt die Forderung sicher?`,
  asks: (p) => {
    const a = TIEFE5[p.u], b = TIEFE5[p.g];
    return [
      { k: `a) ${p.u}`, unit: 'HRC', v: a[0], exakt: true, d: 0 },
      { k: `b) ${p.g}`, unit: 'HRC', v: b[0], exakt: true, d: 0 },
      { k: 'c) Unterschied', unit: 'HRC', v: b[0] - a[0], exakt: true, d: 0 },
      W('d) sicher', p.o[0], `nur ${p.g}`, [
        [`nur ${p.u}`, `${p.u} kann im schlechten Fall nur ${a[0]} HRC haben.`],
        ['beide Stähle', `${p.u} erreicht ${p.x} HRC nur, wenn die Stange zufällig gut härtet. «Sicher» heisst: Der kleinste Wert zählt.`],
        ['keiner von beiden', `${p.g} hat in 5 mm Tiefe mindestens ${b[0]} HRC. Das genügt.`],
      ]),
    ];
  },
  fehler: (p) => [
    { ask: 0, v: TIEFE5[p.u][1], msg: 'Das ist der grösste Wert. Für «sicher» zählt der kleinste.' },
    { ask: 1, v: TIEFE5[p.g][1], msg: 'Das ist der grösste Wert. Für «sicher» zählt der kleinste.' },
  ],
  tipps: () => ['Bei unlegierten Stählen gibt es Spalten für 1, 3 und 5 mm. Bei legierten für 1,5, 5 und 15 mm.', '28 … 57 heisst: Jede Lieferung liegt irgendwo dazwischen.', 'Vergleiche den kleinsten Wert mit der Forderung.'],
  loesung: (p) => {
    const a = TIEFE5[p.u], b = TIEFE5[p.g];
    return [
      `Formel ohne Zahlen: ${eq('Unterschied = HRC_legiert − HRC_unlegiert')}`,
      `a) ${p.u}, 5 mm: ${a[0]} … ${a[1]} HRC, kleinster Wert <b>${a[0]} HRC</b>.`,
      `b) ${p.g}, 5 mm: ${b[0]} … ${b[1]} HRC, kleinster Wert <b>${b[0]} HRC</b>.`,
      `c) ${eq(`${b[0]} − ${a[0]} = <b>${b[0] - a[0]} HRC</b>`)}`,
      `d) <b>Nur ${p.g}.</b> Cr und Mo bremsen die Umwandlung in Perlit. Darum entsteht auch in der Tiefe noch Martensit, obwohl es dort langsamer abkühlt.`,
    ];
  },
  loesungsbild: (p) => bereiche('Härte in 5 mm Tiefe', [p.u, p.g].map((n) => ({ n, von: TIEFE5[n][0], bis: TIEFE5[n][1] })), p.x, 'HRC'),
});

// ---------- h30: Arbeitsplan mit Spannungsarmglühen ----------
type P30 = { th: number; he: number; ha: number; ab: number; aus: number; o: number[][] };
const w30 = (p: P30) => { const t1 = (p.th - 20) / p.he, t3 = (p.th - p.aus) / p.ab; return { t1, t3, t: t1 + p.ha + t3 }; };
const H30: Task = task<P30>({
  id: 'h30', karte: 'gluehen', stufe: 2, familie: 'kette', title: 'Schweissgestell: Wann glühen, wie lange?',
  gen: erst<P30>({ th: 600, he: 100, ha: 2, ab: 50, aus: 300, o: [[1, 0, 2, 3], [2, 0, 1, 3]] }, () => ({ th: pick([580, 600, 620]), he: pick([80, 100, 120]), ha: pick([1, 1.5, 2]), ab: pick([40, 50, 60]), aus: pick([200, 250, 300]), o: ord(4, 4) })),
  text: (p) => `Ein Maschinengestell wird aus Stahlprofilen geschweisst. Es hat eine Führungsfläche, die genau eben sein muss. Nach dem Schweissen stecken Eigenspannungen im Gestell. Darum wird es spannungsarm geglüht. a) In welcher Reihenfolge arbeitest du? Ofenprogramm: von 20 °C mit ${p.he} °C pro Stunde auf ${l(`${p.th} °C`)}, ${fmt(p.ha)} h halten, dann im Ofen mit ${p.ab} °C pro Stunde auf ${p.aus} °C abkühlen. Danach kommt das Gestell heraus. Skizziere den Verlauf. b) Wie lange dauert das Erwärmen? c) Wie lange ist das Gestell im Ofen? d) Was geschieht mit dem Gefüge?`,
  asks: (p) => {
    const w = w30(p);
    return [
      W('a) Reihenfolge', p.o[0], 'Sägen → Schweissen → Glühen → Fräsen', [
        ['Sägen → Schweissen → Fräsen → Glühen', 'Beim Glühen verzieht sich das Gestell. Die fertig gefräste Fläche wäre danach krumm.'],
        ['Sägen → Glühen → Schweissen → Fräsen', 'Die Spannungen entstehen erst beim Schweissen. Vorher zu glühen bringt nichts.'],
        ['Sägen → Fräsen → Schweissen → Glühen', 'Schweissen und Glühen verziehen die gefräste Fläche. Genaue Flächen kommen zuletzt.'],
      ]),
      { k: 'b) t Erwärmen', unit: 'h', v: w.t1, d: 2 },
      { k: 'c) t im Ofen', unit: 'h', v: w.t, d: 1 },
      W('d) Gefüge', p.o[1], 'Es bleibt gleich, die Temperatur liegt unter 723 °C.', [
        ['Es wird feiner, die Temperatur liegt über G–S–K.', 'Das wäre Normalglühen. Dieses Ofenprogramm bleibt unter P–S–K.'],
        ['Es wird Martensit, weil man zu rasch abkühlt.', 'Im Ofen kühlt das Gestell sehr langsam ab. Und Austenit war nie da.'],
        ['Es wird Austenit, die Temperatur liegt über S–E.', 'S–E liegt viel höher und gilt für mehr als 0,8 % C.'],
      ]),
    ];
  },
  fehler: (p) => {
    const w = w30(p);
    return [
      { ask: 1, v: p.th / p.he, msg: 'Der Start liegt bei 20 °C. Rechne mit dem Temperaturunterschied.' },
      { ask: 2, v: w.t1 + p.ha, msg: 'Das langsame Abkühlen im Ofen fehlt noch.' },
      { ask: 2, v: w.t1 + p.ha + (p.th - 20) / p.ab, msg: `Im Ofen kühlt das Gestell nur bis ${p.aus} °C ab, dann kommt es heraus.` },
    ];
  },
  tipps: () => ['Frag dich bei jedem Schritt: Verzieht er das Gestell? Was genau sein muss, kommt am Schluss.', 'Der Verlauf ist ein Trapez: steigen, halten, fallen. Rechne die drei Zeiten einzeln.', 'Zeit = Temperaturunterschied : Grad pro Stunde.'],
  loesung: (p) => {
    const w = w30(p);
    return [
      `Formel ohne Zahlen: ${eq('t = Δϑ_auf : v_auf + t_Halten + Δϑ_ab : v_ab')}`,
      'a) <b>Sägen → Schweissen → Glühen → Fräsen.</b> Zuerst müssen die Spannungen weg, dann erst wird genau bearbeitet.',
      `b) ${eq(`(${p.th} − 20) °C : ${p.he} °C/h = <b>${fmt(w.t1, 2)} h</b>`)}`,
      `c) Abkühlen: ${eq(`(${p.th} − ${p.aus}) °C : ${p.ab} °C/h = ${fmt(w.t3, 2)} h`)}. Zusammen: ${eq(`${fmt(w.t1, 2)} + ${fmt(p.ha)} + ${fmt(w.t3, 2)} = <b>${fmt(w.t, 1)} h</b>`)}`,
      'd) <b>Das Gefüge bleibt gleich.</b> Unter 723 °C wandelt es nicht um. Der heisse Stahl gibt nur nach, so bauen sich die Spannungen ab. Zu schnelles Abkühlen würde neue Spannungen erzeugen.',
    ];
  },
  loesungsbild: (p) => {
    const w = w30(p), bis = Math.ceil((w.t + 1) / 2) * 2;
    return diagramm({ titel: 'Spannungsarmglühen: Ofenprogramm', x: { von: 0, bis, schritt: 2, text: 't in h' }, y: { von: 0, bis: 800, schritt: 200, text: 'ϑ in °C' }, linien: [{ y: 723, t: 'P–S–K 723 °C' }], serien: [{ pts: [[0, 20], [w.t1, p.th], [w.t1 + p.ha, p.th], [w.t, p.aus]] }], marken: [{ x: w.t, y: p.aus, t: 'aus dem Ofen', dx: -14, dy: 14, anker: 'end' }] });
  },
});

export const ABWECHSLUNG: Task[] = sauber([H27, H28, H29, H30]);
