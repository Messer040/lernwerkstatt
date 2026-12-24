// Abwechslung Runde 2 (22.12.2026): Getriebetabelle ergänzen, Getriebe aus dem Text zeichnen, Wirkungsgrade aus dem Tabellenbuch,
// Sägezahndiagramm, Getriebemotor aus einer Angebotsliste. Tabellenbuch Metall S. 37 (Wirkungsgrade, Richtwerte).
import { task, type Task } from '../../../core/types';
import { eq, f, l, m, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../hilfe';
import { schieberad } from './schaltgetriebe';
import * as A from './bilder-abwechslung';

const PI = Math.PI;
const rpm = (n: number, d?: number) => fmt(n, d) + ' /min';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- g60: Tabelle zum Schieberad-Getriebe ergänzen ----------
type P60 = { zs: [number, number][]; n1: number };
const G60: Task = task<P60>({
  id: 'g60', karte: 'schalt', stufe: 3, familie: 'umgekehrt', title: 'Getriebetabelle mit Lücken', src: 'Kreativ · Tabelle ergänzen',
  gen: erst<P60>({ zs: [[18, 72], [36, 54], [54, 36]], n1: 1440 }, () => ({ zs: pick([[[18, 72], [36, 54], [54, 36]], [[20, 80], [40, 60], [60, 40]], [[16, 64], [32, 48], [48, 32]]]), n1: pick([960, 1440, 1200]) })),
  text: ({ zs, n1 }) => `Bei einem Schieberad-Getriebe ist die Tabelle vom Datenblatt voller Öl. Drei Radpaare sitzen zwischen denselben zwei parallelen Wellen. Alle Räder haben gerade Zähne und den gleichen Modul. Die Antriebswelle dreht mit ${v(`n_1 = ${rpm(n1)}`)}. Mit «?» sind die unlesbaren Stellen gemeint. «Nr.» ist die Stufe, «n ab» ist die Drehzahl am Abtrieb.` +
    tab(['Nr.', 'z<br>treibend', 'z<br>getrieben', 'i', 'n ab in<br>1/min'], [
      ['1', String(zs[0][0]), String(zs[0][1]), '?', '?'],
      ['2', String(zs[1][0]), '?', '?', '?'],
      ['3', '?', '?', '?', fmt((n1 * zs[2][0]) / zs[2][1])],
    ]) +
    'a) Welche Drehzahl gibt Stufe 1? b) Wie viele Zähne hat das getriebene Rad der Stufe 2? c) Welche Drehzahl gibt Stufe 2? d) Welche Übersetzung hat Stufe 3? e) Wie viele Zähne hat das treibende Rad der Stufe 3?',
  asks: ({ zs, n1 }) => [
    { k: 'a) n Stufe 1', unit: '1/min', v: (n1 * zs[0][0]) / zs[0][1] },
    { k: 'b) z getrieben, Stufe 2', unit: '', v: zs[1][1], exakt: true },
    { k: 'c) n Stufe 2', unit: '1/min', v: (n1 * zs[1][0]) / zs[1][1] },
    { k: 'd) i Stufe 3', unit: '', v: zs[2][1] / zs[2][0], d: 2 },
    { k: 'e) z treibend, Stufe 3', unit: '', v: zs[2][0], exakt: true },
  ],
  fehler: ({ zs, n1 }) => [
    { ask: 0, v: (n1 * zs[0][1]) / zs[0][0], msg: 'Verkehrt herum. Das kleine Rad treibt, also geht es ins Langsame.' },
    { ask: 1, v: zs[0][1], msg: 'Nicht das gleiche Rad. Gleich bleibt die Summe der Zähnezahlen, denn der Achsabstand ist gleich.' },
    { ask: 3, v: zs[2][0] / zs[2][1], msg: 'Umgekehrt: i = n_1 : n_2. Stufe 3 geht ins Schnelle, i ist kleiner als 1.' },
    { ask: 4, v: zs[2][1], msg: 'Das ist das getriebene Rad. Stufe 3 geht ins Schnelle, also treibt das grössere Rad.' },
  ],
  tipps: () => [
    'Der Achsabstand ist für alle drei Paare gleich. Was folgt daraus für die Zähnezahlen?',
    'z_1 + z_2 = z_3 + z_4 = z_5 + z_6. Die Summe kennst du aus Stufe 1.',
    'Stufe 3: z_6 = i · z_5 und z_5 + z_6 = Summe. Also z_5 · (1 + i) = Summe.',
  ],
  loesung: ({ zs, n1 }) => {
    const S = zs[0][0] + zs[0][1], n = zs.map(([a, b]) => (n1 * a) / b), i = zs.map(([a, b]) => b / a);
    return [
      `Formel ohne Zahlen: ${eq('i = z_2 : z_1 = n_1 : n_2')} und ${eq('z_1 + z_2 = z_3 + z_4 = z_5 + z_6')}`,
      `a) ${eq(`i = ${zs[0][1]} : ${zs[0][0]} = ${fmt(i[0])}`)}, ${eq(`n = ${rpm(n1)} : ${fmt(i[0])} = ${v(`<b>${rpm(n[0])}</b>`)}`)}`,
      `b) Summe aus Stufe 1: ${eq(`${zs[0][0]} + ${zs[0][1]} = ${S}`)}. Stufe 2: ${eq(`z_4 = ${S} − ${zs[1][0]} = <b>${zs[1][1]}</b>`)}`,
      `c) ${eq(`n = ${rpm(n1)} · ${zs[1][0]} : ${zs[1][1]} = ${v(`<b>${rpm(n[1])}</b>`)}`)}`,
      `d) ${eq(`i = ${rpm(n1)} : ${rpm(n[2])} = <b>${fmt(i[2], 2)}</b>`)} (ins Schnelle)`,
      `e) ${eq(`z_5 = Summe : (1 + i) = ${S} : (1 + ${fmt(i[2], 3)}) = <b>${zs[2][0]}</b>`)}, dazu ${eq(`z_6 = ${S} − ${zs[2][0]} = ${zs[2][1]}`)}`,
      tab(['Nr.', 'z<br>treibt', 'z<br>getrieben', 'i', 'n ab in<br>1/min'], zs.map(([a, b], j) => [String(j + 1), String(a), String(b), fmt(i[j], 2), fmt(n[j])])),
    ];
  },
  loesungsbild: ({ zs }) => schieberad(1, { zs, zahlen: true }),
});

// ---------- g61: Kegelradpaar und Schnecke aus dem Text ----------
type P61 = { zk: [number, number]; zs: [number, number]; n1: number; o: number[][] };
const i61 = (p: P61) => (p.zk[1] / p.zk[0]) * (p.zs[1] / p.zs[0]);
const G61: Task = task<P61>({
  id: 'g61', karte: 'lage', stufe: 2, familie: 'kette', title: 'Rührwerk: Lage der Wellen im Kopf', src: 'Kreativ · Text und eigene Skizze',
  gen: erst<P61>({ zk: [20, 40], zs: [2, 50], n1: 1400, o: ord(3, 3) }, () => ({ zk: pick([[20, 40], [16, 24], [18, 45], [20, 30]]), zs: pick([[1, 40], [2, 50], [2, 60], [3, 60]]), n1: pick([1400, 1440, 950]), o: ord(3, 3) })),
  text: (p) => `Ein Motor steht senkrecht auf einem Getriebe. Seine Welle zeigt nach unten und dreht mit ${v(`n_1 = ${rpm(p.n1)}`)}. Am unteren Ende sitzt ein Kegelrad mit ${p.zk[0]} Zähnen. Es treibt ein zweites Kegelrad mit ${p.zk[1]} Zähnen. Dieses sitzt auf einer waagrechten Welle. Auf der gleichen waagrechten Welle ist eine Schnecke mit ${p.zs[0] === 1 ? 'einem Gang' : `${p.zs[0]} Gängen`}. Unter der Schnecke liegt das Schneckenrad mit ${p.zs[1]} Zähnen. Seine Welle ist auch waagrecht, aber um 90° gedreht. Sie treibt den Abtrieb. Mach zuerst eine Skizze von vorne. a) Wie liegen Motorwelle und Schneckenwelle zueinander? b) Wie liegen Schneckenwelle und Abtriebswelle zueinander? c) Wie gross ist die Gesamtübersetzung? d) Wie schnell dreht der Abtrieb?`,
  asks: (p) => [
    W('a) Motor / Schnecke', p.o[0], 'die Achsen schneiden sich', [
      ['die Achsen kreuzen sich', 'Kreuzen heisst: Die Achsen gehen aneinander vorbei. Beim Kegelradpaar treffen sie sich aber in einem Punkt.'],
      ['die Achsen liegen parallel', 'Eine Welle ist senkrecht, die andere waagrecht. Das ist nicht parallel.'],
    ]),
    W('b) Schnecke / Abtrieb', p.o[1], 'die Achsen kreuzen sich', [
      ['die Achsen schneiden sich', 'Das Schneckenrad liegt unter der Schnecke. Die zwei Achsen gehen mit Abstand aneinander vorbei.'],
      ['die Achsen liegen parallel', 'Beide sind waagrecht, aber um 90° gedreht. Das ist nicht parallel.'],
    ]),
    { k: 'c) i_ges', unit: '', v: i61(p) },
    { k: 'd) n Abtrieb', unit: '1/min', v: p.n1 / i61(p) },
  ],
  fehler: (p) => [
    { ask: 2, v: p.zk[1] / p.zk[0] + p.zs[1] / p.zs[0], msg: 'Stufen werden multipliziert, nicht addiert.' },
    { ask: 2, v: p.zs[1] / p.zs[0], msg: 'Das ist nur die Schnecke. Das Kegelradpaar übersetzt auch.' },
    ...(p.zs[0] > 1 ? [{ ask: 2, v: (p.zk[1] / p.zk[0]) * p.zs[1], msg: 'Die Gangzahl der Schnecke zählt wie eine Zähnezahl: Teile durch die Anzahl Gänge.' }] : []),
    { ask: 3, v: p.n1 * i61(p), msg: 'Es geht ins Langsame: durch i teilen.' },
  ],
  tipps: () => [
    'Zeichne die Motorwelle als senkrechten Strich, die Schneckenwelle als waagrechten Strich. Die Abtriebswelle siehst du nur als Punkt.',
    'Haben die Achsen einen gemeinsamen Punkt? Dann schneiden sie sich. Gehen sie aneinander vorbei, kreuzen sie sich.',
    'i Schnecke = Zähne vom Schneckenrad : Gänge der Schnecke',
  ],
  loesung: (p) => {
    const a = p.zk[1] / p.zk[0], b = p.zs[1] / p.zs[0];
    return [
      `Formel ohne Zahlen: ${eq('i_ges = (z_2 : z_1) · (z_4 : z_3)')} und ${eq(v('n_ab') + ' = ' + v('n_1') + ' : i_ges')}`,
      'a) Kegelräder: Die Achsen <b>schneiden sich</b> in einem Punkt, hier unter 90°.',
      'b) Schnecke und Schneckenrad: Die Achsen <b>kreuzen sich</b>. Sie liegen auf verschiedener Höhe.',
      `c) ${eq(`i_1 = ${p.zk[1]} : ${p.zk[0]} = ${fmt(a)}`)}, ${eq(`i_2 = ${p.zs[1]} : ${p.zs[0]} = ${fmt(b)}`)}, ${eq(`i_ges = ${fmt(a)} · ${fmt(b)} = <b>${fmt(a * b)}</b>`)}`,
      `d) ${eq(`n_ab = ${rpm(p.n1)} : ${fmt(a * b)} = ${v(`<b>${rpm(p.n1 / (a * b))}</b>`)}`)}`,
    ];
  },
  loesungsbild: (p) => A.kegelSchnecke(p),
});

// ---------- g62: Wirkungsgrad aus dem Tabellenbuch, zwei Varianten ----------
const ES = 0.65, EZ = 0.97; // TB S. 37: Schneckengetriebe i = 40, Zahnradgetriebe
type P62 = { P: number; n: number };
const G62: Task = task<P62>({
  id: 'g62', karte: 'wahl', stufe: 3, familie: 'waswaere', title: 'Schnecke oder drei Stirnradstufen?', src: 'Tabellenbuch Metall S. 37, Wirkungsgrade · eigene Werte',
  gen: erst<P62>({ P: 1.5, n: 1400 }, () => ({ P: pick([0.75, 1.1, 1.5, 2.2, 3]), n: pick([950, 1400, 1440]) })),
  text: (p) => `Ein Förderer braucht die Übersetzung i = 40. Der Motor gibt ${v(`P_1 = ${fmt(p.P)} kW`)} bei ${v(rpm(p.n))} an das Getriebe ab. Zwei Varianten sind möglich. Variante S: ein Schneckengetriebe mit i = 40. Variante Z: drei Stirnradstufen hintereinander, zusammen auch i = 40. Die Wirkungsgrade stehen hier nicht. Such sie im Tabellenbuch bei «Leistung und Wirkungsgrad», Tabelle «Wirkungsgrade (Richtwerte)». Rechne bei Variante Z jede Stufe als ein Zahnradgetriebe. a) η von Variante S? b) η von Variante Z, alle drei Stufen zusammen? c) Welches Drehmoment gibt Variante S am Abtrieb? d) Wie viel Leistung wird bei Variante S zu Wärme? e) Wie viel Leistung sparst du mit Variante Z?`,
  asks: (p) => [
    { k: 'a) η Schnecke', unit: '', v: ES, d: 2, exakt: true },
    { k: 'b) η drei Stufen', unit: '', v: EZ ** 3, d: 3, tol: 0.006 },
    { k: 'c) M_2 Schnecke', unit: 'Nm', v: ((p.P * 1000 * 60) / (2 * PI * p.n)) * 40 * ES },
    { k: 'd) P_V Schnecke', unit: 'W', v: p.P * 1000 * (1 - ES) },
    { k: 'e) weniger Verlust', unit: 'W', v: p.P * 1000 * (EZ ** 3 - ES), d: 0, tol: 0.03 },
  ],
  fehler: (p) => [
    { ask: 0, v: EZ, msg: 'Das ist das Zahnradgetriebe. Such die Zeile Schneckengetriebe i = 40.' },
    { ask: 1, v: EZ, msg: 'Das gilt für eine Stufe. Drei Stufen: η dreimal malnehmen.' },
    { ask: 1, v: 3 * EZ, msg: 'Wirkungsgrade werden multipliziert. Ein η über 1 gibt es nicht.' },
    { ask: 2, v: ((p.P * 1000 * 60) / (2 * PI * p.n)) * 40, msg: 'Das wäre ohne Verlust. Es fehlt noch η.' },
    { ask: 3, v: p.P * 1000 * ES, msg: 'Das ist die Leistung am Abtrieb. Zu Wärme wird der Rest.' },
  ],
  tipps: () => [
    'In der Tabelle steht beim Schneckengetriebe die Übersetzung dabei.',
    'η_ges = η_1 · η_2 · η_3. Alle drei Stufen haben den gleichen Wert.',
    'M_1 = P_1 : (2 · π · n_1), dann M_2 = M_1 · i · η. Verlust = P_1 · (1 − η).',
  ],
  loesung: (p) => {
    const M1 = (p.P * 60000) / (2 * PI * p.n), z = EZ ** 3;
    return [
      `Formel ohne Zahlen: ${eq(m('M_2') + ' = ' + v('P_1') + ' : (2 · π · ' + v('n_1') + ') · i · η')} und ${eq(v('P_V') + ' = ' + v('P_1') + ' − ' + v('P_1') + ' · η')}`,
      `a) TB S. 37, Schneckengetriebe i = 40: <b>η = ${fmt(ES)}</b>`,
      `b) TB S. 37, Zahnradgetriebe: η = ${fmt(EZ)}. ${eq(`η_ges = ${fmt(EZ)} · ${fmt(EZ)} · ${fmt(EZ)} = <b>${fmt(z, 3)}</b>`)}`,
      `c) ${eq(`M_1 = ${fmt(p.P * 1000)} W : (2 · π · ${p.n} : 60 s) = ${m(`${fmt(M1)} Nm`)}`)}, ${eq(`M_2 = ${fmt(M1)} Nm · 40 · ${fmt(ES)} = ${m(`<b>${fmt(M1 * 40 * ES)} Nm</b>`)}`)}`,
      `d) ${eq(`P_V = ${fmt(p.P * 1000)} W − ${fmt(p.P * 1000)} W · ${fmt(ES)} = ${v(`<b>${fmt(p.P * 1000 * (1 - ES))} W</b>`)}`)}`,
      `e) Variante Z verliert ${eq(`${fmt(p.P * 1000)} W · (1 − ${fmt(z, 3)}) = ${fmt(p.P * 1000 * (1 - z), 0)} W`)}. Unterschied: ${v(`<b>${fmt(p.P * 1000 * (z - ES), 0)} W</b>`)}`,
      'Die Schnecke ist klein und leise und braucht nur eine Stufe. Läuft der Förderer aber den ganzen Tag, kostet die Reibung viel Strom.',
    ];
  },
});

// ---------- g63: Sägezahndiagramm ----------
type P63 = { s: number; g: number; o: number[][] };
const SAEGE = [
  { t: 'eines Lieferwagens', k: [120, 60, 40, 30], ns: 3600, vmax: 120, schritt: 20 },
  { t: 'eines Traktors', k: [300, 150, 100, 75], ns: 3000, vmax: 50, schritt: 10 },
];
const r63 = (p: P63) => { const q = SAEGE[p.s], va = q.ns / q.k[p.g]; return { q, va, nn: va * q.k[p.g + 1] }; };
const G63: Task = task<P63>({
  id: 'g63', karte: 'schalt', stufe: 3, familie: 'bild', title: 'Diagramm: Was macht der Motor beim Schalten?', src: 'Kreativ · Diagramm lesen',
  gen: erst<P63>({ s: 0, g: 1, o: ord(3) }, () => ({ s: pick([0, 1]), g: pick([0, 1]), o: ord(3) })),
  draw: (p) => A.saegezahn(SAEGE[p.s]),
  loesungsbild: (p) => A.saegezahn(SAEGE[p.s], p.g),
  text: (p) => `Das Diagramm zeigt die Motordrehzahl ${SAEGE[p.s].t} mit 4 Gängen beim Beschleunigen. Der Fahrer schaltet immer bei der gleichen Motordrehzahl. Während des Schaltens bleibt die Fahrgeschwindigkeit gleich (gestrichelte Linien). a) Bei welcher Geschwindigkeit schaltet er vom ${p.g + 1}. in den ${p.g + 2}. Gang? b) Mit welcher Drehzahl läuft der Motor direkt danach? c) Um welchen Faktor ist die Übersetzung im ${p.g + 1}. Gang grösser als im ${p.g + 2}. Gang? d) Der Motor gibt vor und nach dem Schalten das gleiche Drehmoment ab. Was passiert mit dem Drehmoment an den Rädern?`,
  asks: (p) => {
    const { va, nn, q } = r63(p);
    return [
      { k: 'a) v', unit: 'km/h', v: va, d: 0, tol: 0.04 },
      { k: 'b) n danach', unit: '1/min', v: nn, d: 0, tol: 0.04 },
      { k: 'c) Faktor', unit: '', v: q.ns / nn, d: 2, tol: 0.05 },
      W('d) M an den Rädern', p.o[0], 'Es wird kleiner.', [
        ['Es wird grösser.', 'Im höheren Gang ist i kleiner. M_2 = M_1 · i wird also auch kleiner.'],
        ['Es bleibt gleich.', 'Nur das Motormoment bleibt gleich. An den Rädern zählt noch die Übersetzung.'],
      ]),
    ];
  },
  fehler: (p) => {
    const { va, nn, q } = r63(p);
    return [
      { ask: 0, v: q.ns / q.k[p.g + 1], msg: 'Das ist das Ende des nächsten Gangs. Nimm die Stelle, wo die Linie zum ersten Mal abfällt.' },
      { ask: 1, v: q.ns, msg: 'Das ist die Drehzahl vor dem Schalten. Folge der gestrichelten Linie nach unten.' },
      { ask: 2, v: nn / q.ns, msg: 'Umgekehrt. Im tieferen Gang ist die Übersetzung grösser, der Faktor ist über 1.' },
      { ask: 0, v: va / 3.6, msg: 'Gefragt ist km/h, so wie an der Achse.' },
    ];
  },
  tipps: () => [
    'Jede schräge Linie ist ein Gang. Oben an der Spitze wird geschaltet.',
    'Beim Schalten bleibt v gleich, also dreht auch das Rad gleich schnell. Nur der Motor wird langsamer.',
    'Gleiches n am Rad: i vorher : i nachher = n vorher : n nachher.',
  ],
  loesung: (p) => {
    const { va, nn, q } = r63(p);
    return [
      `Formel ohne Zahlen: ${eq('i_a : i_b = n_a : n_b')} und ${eq(m('M_2') + ' = ' + m('M_1') + ' · i')} (a = vor, b = nach dem Schalten)`,
      `a) Die Spitze des ${p.g + 1}. Gangs liegt bei ${v(`<b>${fmt(va)} km/h</b>`)}.`,
      `b) Gestrichelt nach unten bis zur Linie des ${p.g + 2}. Gangs: ${v(`<b>${rpm(nn)}</b>`)}`,
      `c) ${eq(`${rpm(q.ns)} : ${rpm(nn)} = <b>${fmt(q.ns / nn, 2)}</b>`)}`,
      `d) i wird um den Faktor ${fmt(q.ns / nn, 2)} kleiner. Also wird auch das Drehmoment an den Rädern <b>kleiner</b>. Darum zieht das Fahrzeug im höheren Gang schwächer.`,
    ];
  },
});

// ---------- g64: Getriebemotor aus einer Angebotsliste ----------
// Index 0 passt. 1: parallel, 2: zu wenig Moment, 3: zu schnell. Alle Angebote sind erfunden.
const LISTE = [
  { D: 200, F: 1100, v: 21, o: [['Schnecke', 0.45, 33], ['Stirnrad', 0.55, 33], ['Kegelrad', 0.37, 33], ['Schnecke', 0.75, 63]] },
  { D: 160, F: 1500, v: 24, o: [['Kegelrad', 0.75, 48], ['Stirnrad', 0.75, 48], ['Schnecke', 0.55, 48], ['Kegelrad', 1.5, 95]] },
] as { D: number; F: number; v: number; o: [string, number, number][] }[];
const mAn = (a: [string, number, number]) => (a[1] * 60000) / (2 * PI * a[2]);
type P64 = { i: number; r: number[] };
const G64: Task = task<P64>({
  id: 'g64', karte: 'wahl', stufe: 3, familie: 'kette', title: 'Getriebemotor aus der Liste wählen', src: 'Kreativ · erfundene Angebotsliste',
  gen: erst<P64>({ i: 0, r: [1, 2, 0, 3] }, () => ({ i: pick([0, 1]), r: ord(4)[0] })),
  text: (p) => { const q = LISTE[p.i]; return `Eine Trommel zieht ein Förderband. Sie hat ${l(`D = ${q.D} mm`)} Durchmesser. Das Band soll mit ungefähr ${v(`v = ${q.v} m/min`)} laufen und braucht dafür die Zugkraft ${f(`F = ${fmt(q.F)} N`)}. Das Band ist 6 m lang. Neben der Trommel ist wenig Platz. Darum muss die Motorwelle im rechten Winkel zur Trommelwelle stehen. Zur Auswahl stehen vier Getriebemotoren. P_2 und n_2 gelten am Abtrieb.` +
    tab(['Angebot', 'Getriebe', 'P_2<br>in kW', 'n_2<br>in 1/min'], p.r.map((j, k) => ['ABCD'[k], q.o[j][0], fmt(q.o[j][1]), fmt(q.o[j][2])])) +
    'a) Welche Drehzahl braucht die Trommel? b) Welches Drehmoment braucht sie? c) Welches Angebot passt? d) Welches Drehmoment liefert dieses Angebot?'; },
  asks: (p) => {
    const q = LISTE[p.i], M = (q.F * q.D) / 2000;
    const why = [undefined, 'Beim Stirnradgetriebe liegen Motorwelle und Abtriebswelle parallel. Verlangt ist ein rechter Winkel.', `Das Drehmoment ist zu klein: nur ${fmt(mAn(q.o[2]))} Nm. Nötig sind ${fmt(M)} Nm.`, 'Die Drehzahl ist fast doppelt so gross wie nötig. Das Band wäre viel zu schnell.'];
    return [
      { k: 'a) n Trommel', unit: '1/min', v: (q.v * 1000) / (PI * q.D) },
      { k: 'b) M Trommel', unit: 'Nm', v: M },
      { kind: 'choice' as const, k: 'c) Es passt', opts: ['Angebot A', 'Angebot B', 'Angebot C', 'Angebot D'], a: p.r.indexOf(0), why: p.r.map((j) => why[j]) },
      { k: 'd) M_2 Angebot', unit: 'Nm', v: mAn(q.o[0]) },
    ];
  },
  fehler: (p) => {
    const q = LISTE[p.i];
    return [
      { ask: 0, v: (q.v * 1000 * 60) / (PI * q.D), msg: 'v ist schon in m/min. Das Mal 60 ist zu viel.' },
      { ask: 0, v: (q.v * 1000) / (2 * PI * q.D), msg: 'Der Umfang ist π · D, nicht 2 · π · D.' },
      { ask: 1, v: (q.F * q.D) / 1000, msg: 'Der Hebelarm ist der halbe Durchmesser.' },
      { ask: 3, v: (q.o[0][1] * 1000) / (2 * PI * q.o[0][2]), msg: 'Setze n in 1/s ein: durch 60 teilen.' },
    ];
  },
  tipps: () => [
    'Es gibt drei Bedingungen: rechter Winkel, passende Drehzahl, genug Drehmoment. Die Bandlänge brauchst du nicht.',
    'n = v : (π · D) und M = F · D : 2',
    'Für jedes Angebot, das noch übrig ist: M_2 = P_2 : (2 · π · n_2).',
  ],
  loesung: (p) => {
    const q = LISTE[p.i], a = q.o[0], w = 'ABCD'[p.r.indexOf(0)];
    return [
      `Formel ohne Zahlen: ${eq(v('n') + ' = ' + v('v') + ' : (π · ' + l('D') + ')')}, ${eq(m('M') + ' = ' + f('F') + ' · ' + l('D') + ' : 2')} und ${eq(m('M_2') + ' = ' + v('P_2') + ' : (2 · π · ' + v('n_2') + ')')}`,
      `a) ${eq(`n = ${q.v} m/min : (π · ${fmt(q.D / 1000)} m) = ${v(`<b>${rpm((q.v * 1000) / (PI * q.D))}</b>`)}`)}`,
      `b) ${eq(`M = ${fmt(q.F)} N · ${fmt(q.D / 2000)} m = ${m(`<b>${fmt((q.F * q.D) / 2000)} Nm</b>`)}`)}`,
      tab(['Nr.', 'Wellen', 'n_2<br>in 1/min', 'M_2<br>in Nm'], p.r.map((j, k) => { const o = q.o[j], z = ['ABCD'[k], o[0] === 'Stirnrad' ? 'parallel' : '90°', fmt(o[2]), fmt(mAn(o), 0)]; return j === 0 ? z.map((x) => `<b>${x}</b>`) : z; })),
      `c) Nur <b>Angebot ${w}</b> (${a[0]}) erfüllt alle drei Bedingungen.`,
      `d) ${eq(`M_2 = ${fmt(a[1] * 1000)} W : (2 · π · ${a[2]} : 60 s) = ${m(`<b>${fmt(mAn(a))} Nm</b>`)}`)}`,
    ];
  },
});

export const ABWECHSLUNG: Task[] = sauber([G60, G61, G62, G63, G64]);
