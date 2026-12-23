// Paket «Gruppenzeichnung: Getriebe und Explosionsdarstellung» (ids mzl1 …). Vorlage: Normen-Auszug 2022, Kap. 8
// (S. 526 Kammgetriebe, S. 528 Stückliste, S. 558–559 Schwenkhebel). Eigene Motive, nichts 1:1. Referenz: K1093–K1096.
import { task, type Begriff, type Formel, type Karte, type Task } from '../../../core/types';
import { exaktNum } from '../../../core/pruefen';
import { mischen, pick, fmt } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import * as B from './gruppen-bilder';

export const GRUPPEN_KARTE: Karte = { id: 'gruppen', title: 'Gruppenzeichnung: Getriebe und Explosionsdarstellung', ziel: 'Du liest eine Getriebezeichnung mit geknicktem Schnitt, Lagerung und Stückliste und ordnest Teile der Explosionsdarstellung zu.' };
export const GRUPPEN_FORMELN: Formel[] = [
  { name: 'Achsabstand aus zwei Koordinaten', f: 'a = √(b² + h²)', g: 'b waagrechter, h senkrechter Abstand der Achsen in mm. Im gestreckten Schnitt liegt a in wahrer Länge.' },
  { name: 'Wand zwischen zwei Lagerbohrungen', f: 's = a − D_1 / 2 − D_2 / 2', g: 'a Achsabstand, D_1 und D_2 Aussendurchmesser der Lager in mm' },
  { name: 'Hub am Exzenter', f: 'H = 2 · e', g: 'e Exzentrizität: Abstand der Zapfenachse von der Wellenachse in mm' },
];
export const GRUPPEN_BEGRIFFE: Begriff[] = [
  { wort: 'Gestreckt gezeichneter Schnitt', erkl: 'Die Schnittebene ist geknickt. Alle Stücke sind in eine Ebene geklappt und hintereinander gezeichnet.', frage: 'Wie heisst ein geknickter Schnitt, bei dem jedes Stück in wahrer Länge gezeichnet ist?', merk: 'Schräge Abstände werden im Schnitt länger als in der Vorderansicht.' },
  { wort: 'Exzenterwelle', erkl: 'Welle mit einem Zapfen, dessen Achse um e neben der Drehachse liegt. Der Zapfen läuft auf einem Kreis.', frage: 'Welche Welle macht mit einem versetzten Zapfen aus Drehen ein Hin und Her?', merk: 'Hub = 2 · e' },
  { wort: 'Koppel', erkl: 'Stange mit zwei Gelenken. Sie verbindet den Exzenterzapfen mit dem Schwinghebel.', frage: 'Wie heisst die Stange zwischen Exzenterzapfen und Schwinghebel?' },
];

// ================================================================= Daten

/** b, h, a in mm: ganzzahlige Achsabstände, alle im Getriebe zeichenbar. */
export const ACHSEN: [number, number, number][] = [[48, 64, 80], [51, 68, 85], [36, 77, 85], [40, 75, 85], [54, 72, 90], [60, 63, 87], [39, 80, 89]];
/** Zylinderrollenlager Reihe NU 2 (TB S. 276): Kurzzeichen und Aussendurchmesser. */
export const NU2: [string, number][] = [['NU 208', 80], ['NU 209', 85], ['NU 210', 90], ['NU 211', 100], ['NU 212', 110]];
/** Rillenkugellager (TB S. 275) mit passenden Sicherungsringen (TB S. 279). falsch: nahe Lager mit einem gleichen Mass. */
export const RINGE: { kz: string; d: number; D: number; B: number; sw: number; sb: number; falsch: [string, number, number][] }[] = [
  { kz: '6207', d: 35, D: 72, B: 17, sw: 1.5, sb: 2.5, falsch: [['6307', 35, 80], ['6007', 35, 62], ['6306', 30, 72]] },
  { kz: '6208', d: 40, D: 80, B: 18, sw: 1.75, sb: 2.5, falsch: [['6308', 40, 90], ['6008', 40, 68], ['6010', 50, 80]] },
  { kz: '6010', d: 50, D: 80, B: 16, sw: 2, sb: 2.5, falsch: [['6210', 50, 90], ['6208', 40, 80], ['6307', 35, 80]] },
  { kz: '6004', d: 20, D: 42, B: 12, sw: 1.2, sb: 1.75, falsch: [['6204', 20, 47], ['6304', 20, 52], ['6302', 15, 42]] },
  { kz: '6202', d: 15, D: 35, B: 11, sw: 1, sb: 1.5, falsch: [['6302', 15, 42], ['6002', 15, 32], ['6003', 17, 35]] },
];
/** Nadellager NA 49 (TB S. 278): Bohrung d des Innenrings, Innenmass F der Nadeln. */
export const NADEL: [string, number, number][] = [['4904', 20, 25], ['4907', 35, 42], ['4908', 40, 48]];
/** Riementrieb: Motordrehzahl, wirksame Durchmesser, Exzentrizität. */
export const ANTRIEB: { n1: number; d1: number; d2: number; e: number }[] = [
  { n1: 1440, d1: 90, d2: 180, e: 8 }, { n1: 1400, d1: 100, d2: 200, e: 6 }, { n1: 900, d1: 100, d2: 150, e: 5 }, { n1: 960, d1: 100, d2: 160, e: 9 }, { n1: 1450, d1: 90, d2: 150, e: 4 },
];

export const KURZ: Record<B.APos, [name: string, merk: string]> = {
  1: ['Gehäuse', 'Das grosse, weit schraffierte Teil links: Rückwand und Boden.'], 2: ['Gehäusedeckel', 'Er schliesst das Gehäuse rechts und trägt die rechten Lager.'],
  3: ['Lagerdeckel', 'Der kleine Deckel mit Schraube und Filzring aussen am Gehäusedeckel.'], 4: ['Exzenterwelle', 'Die untere Welle, ungeschnitten. Ihr Zapfen links liegt tiefer als die Wellenachse.'],
  5: ['Koppel', 'Das schraffierte Auge um den Zapfen, aussen am Nadellager.'], 6: ['Schwinghebel', 'Die Nabe auf der oberen Welle, zwischen den zwei Lagern.'],
  8: ['Schwingwelle', 'Die obere Welle, ungeschnitten. Sie ragt links aus dem Gehäuse.'], 9: ['Siebarm', 'Die Nabe links aussen, ausserhalb des Gehäuses.'],
  10: ['Riemenscheibe', 'Rechts aussen, mit der Rille für den Keilriemen.'], 11: ['Zylinderrollenlager NU', 'Rolle im Schnitt als Rechteck, Innenring ganz ohne Bord.'],
  12: ['Zylinderrollenlager NJ', 'Rolle im Schnitt als Rechteck, Innenring mit einem Bord.'], 13: ['Rillenkugellager', 'Zwischen den Ringen sitzt eine Kugel.'],
  15: ['Nadellager', 'Sehr flaches Lager mit dünnen Rollen im Auge der Koppel.'], 16: ['Sicherungsring für Bohrungen', 'Er sitzt in einer Nut des Gehäusedeckels, am Aussenring.'],
  17: ['Sicherungsring für Wellen', 'Er sitzt in einer Nut der Welle, am Innenring.'], 18: ['Passfeder', 'Liegt halb in der Welle, halb in der Nabe. Nicht geschnitten.'],
  19: ['Filzring', 'Füllt die Trapeznut zwischen Gehäuse und Welle.'], 20: ['Filzring', 'Füllt die Trapeznut zwischen Lagerdeckel und Welle.'], 23: ['Zylinderschraube', 'Kopf versenkt im Lagerdeckel, Gewinde im Gehäusedeckel.'],
};
/** Nahe Verwandte für die falschen Antworten. */
const NAH: B.APos[][] = [[1, 2, 3], [4, 8, 5, 6, 9], [11, 12, 13, 15], [16, 17, 19, 18], [10, 9, 3]];
const verwandt = (n: B.APos): B.APos[] => {
  const g = NAH.find((x) => x.includes(n)) ?? [];
  const r = [...g, ...B.A_POS].filter((x, i, a) => a.indexOf(x) === i && x !== n && KURZ[x][0] !== KURZ[n][0]);
  return r.slice(0, 3);
};
const FRAGBAR: B.APos[] = [1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 13, 15, 16, 17, 18, 23];

const reihen = (n = 6) => [...Array(n)].map(() => mische(5));
const NA_K = 'nach NA 2022 S. 526 (eigene Zeichnung)', NA_S = 'nach NA 2022 S. 528 (eigene Zeichnung)', NA_H = 'nach NA 2022 S. 558–559 (eigene Zeichnung)';
const mm = (k: string, v: number, d = 0) => exaktNum({ k, unit: 'mm', v, d });

// ================================================================= Schwinggetriebe

const mzl1 = task({
  id: 'mzl1', karte: 'gruppen', stufe: 1, familie: 'bild', src: NA_K,
  title: 'Schwinggetriebe: Überblick',
  gen: () => ({ o: reihen() }),
  draw: () => B.vorderansicht({ schnitt: true, masse: { b: '(48)', h: '(64)' } }),
  text: () => 'Das Getriebe bewegt ein Rüttelsieb hin und her. Die Vorderansicht zeigt es ohne Gehäusedeckel und ohne Riemenscheibe. Der Schnitt A-A liegt auf dem Blatt daneben.',
  asks: (p) => [
    wahl('a) Art der Zeichnung', p.o[0], 'Gruppenzeichnung', [['Einzelteilzeichnung', 'Eine Einzelteilzeichnung zeigt nur ein Teil. Hier sind Gehäuse, Wellen und Hebel zusammengebaut.'], ['Rohteilzeichnung', 'Eine Rohteilzeichnung zeigt ein Teil vor der Bearbeitung.'], ['Abwicklungszeichnung', 'Eine Abwicklung gibt es bei gebogenen Blechteilen.']]),
    wahl('b) Bedeutung von (48) und (64)', p.o[1], 'Hilfsmasse, nur zur Information', [['Prüfmasse, werden kontrolliert', 'Prüfmasse stehen in einem Rahmen mit runden Enden.'], ['Rohmasse, vor der Bearbeitung', 'Rohmasse stehen in eckigen Klammern.'], ['Nennmasse, ohne Abweichung', 'Theoretisch genaue Masse stehen in einem rechteckigen Rahmen.']]),
    wahl('c) Wo steht die Toleranz der Lagerbohrung?', p.o[2], 'auf der Zeichnung des Gehäuses', [['auf der Zeichnung des Getriebes', 'Die Gruppenzeichnung zeigt den Zusammenbau. Sie enthält kaum Fertigungsmasse.'], ['auf der Stückliste des Getriebes', 'Die Stückliste nennt Menge, Sachnummer und Benennung.'], ['auf dem Datenblatt des Lagers', 'Dort stehen die Masse des Lagers, nicht die der Bohrung.']]),
    wahl('d) Schnittlinie A-A', p.o[3], 'zweimal geknickt, durch beide Wellen', [['einmal geknickt, durch eine Welle', 'Zähle die kurzen breiten Striche mit Knick: Es sind zwei, je einer in jeder Wellenmitte.'], ['zweimal geknickt, durch das Gelenk', 'Die Linie geht am Gelenk links unten vorbei.'], ['gerade, durch beide Wellen', 'Die Linie ändert in beiden Wellenmitten die Richtung.']]),
  ],
  tipps: () => ['Zeigt das Bild ein Teil oder mehrere?', 'Masse in runden Klammern: Was passiert, wenn man sie weglässt?', 'Folge der Strichpunktlinie von A oben bis A unten.'],
  loesung: () => ['a) Mehrere Teile zusammengebaut: Gruppenzeichnung.', 'b) Masse in runden Klammern sind Hilfsmasse. Gefertigt wird nach den Einzelteilzeichnungen.', 'c) Toleranzen und Oberflächen stehen auf der Einzelteilzeichnung, hier auf der des Gehäuses.', 'd) Die Schnittlinie knickt in der Mitte der oberen und der unteren Welle.'],
});

const mzl2 = task({
  id: 'mzl2', karte: 'gruppen', stufe: 2, familie: 'bild', src: `${NA_K}; Schnittlinie nach NA, Abschnitt Schnitte`,
  title: 'Dem Schnittverlauf A-A folgen',
  gen: () => ({ i: pick([0, 1, 4]), o: reihen() }),
  draw: (p) => B.vorderansicht({ bx: ACHSEN[p.i][0], hy: ACHSEN[p.i][1], schnitt: true, punkte: true }),
  text: () => 'Folge der Schnittlinie von oben nach unten. Im Schnitt A-A steht «gestreckt gezeichnet».',
  asks: (p) => [
    wahl('a) Welche Stelle erscheint nicht im Schnitt?', p.o[0], 'U', [['P', 'P liegt auf dem senkrechten Stück oben.'], ['R', 'R liegt auf dem schrägen Stück zwischen den Wellen.'], ['T', 'T liegt auf dem senkrechten Stück unten.']]),
    wahl('b) Reihenfolge im Schnitt von oben nach unten', p.o[1], 'P – Q – R – T', [['P – R – Q – T', 'Zuerst kommt die Mitte der oberen Welle (Q), dann das schräge Stück (R).'], ['Q – P – R – T', 'P liegt auf der Nabe oberhalb der Welle, also vor Q.'], ['P – Q – T – R', 'R liegt zwischen den zwei Wellen, T unterhalb der unteren Welle.']]),
    wahl('c) «Gestreckt gezeichnet» bedeutet', p.o[2], 'Jedes Stück ist in seiner wahren Länge gezeichnet.', [['Jedes Stück ist auf die Senkrechte projiziert.', 'Dann wäre das schräge Stück verkürzt. Gerade das vermeidet man.'], ['Jedes Stück ist auf dieselbe Länge gestreckt.', 'Die Stücke sind verschieden lang und bleiben es.'], ['Jedes Stück ist in einem grösseren Massstab gezeichnet.', 'Der Massstab bleibt gleich wie in der Vorderansicht.']]),
    wahl('d) So zeichnet man die Knicke der Schnittlinie', p.o[3], 'mit kurzen breiten Volllinien', [['mit kurzen schmalen Volllinien', 'Schmal ist nur die Strichpunktlinie dazwischen.'], ['mit kurzen breiten Strichlinien', 'Strichlinien zeigen verdeckte Kanten.'], ['mit einem Pfeil und Buchstaben', 'Pfeil und Buchstabe stehen nur an den zwei Enden.']]),
  ],
  tipps: () => ['Nur was auf der Linie liegt, wird geschnitten.', 'Stell dir vor, du klappst die drei Stücke zu einer geraden Linie auf.'],
  loesung: () => ['a) U ist das Gelenk. Es liegt neben der Schnittlinie. Dafür gibt es einen eigenen Schnitt B-B.', 'b) Nabe (P), Schwingwelle (Q), Zwischenraum (R), Koppel unter der Exzenterwelle (T).', 'c) Das schräge Stück wird in die Zeichenebene geklappt. Der Abstand der Wellen erscheint in wahrer Länge.', 'd) Schnittenden und Umlenkstellen sind kurze breite Volllinien, dazwischen läuft eine schmale Strichpunktlinie.'],
  loesungsbild: () => B.schnittAA({ nummern: [6, 8, 1, 4, 5] }),
});

const mzl3 = task({
  id: 'mzl3', karte: 'gruppen', stufe: 2, familie: 'rechnen', src: NA_K,
  title: 'Achsabstand für den gestreckten Schnitt',
  gen: () => ({ i: pick([0, 1, 2, 3, 4, 5, 6]) }),
  draw: (p) => { const [b, h] = ACHSEN[p.i]; return B.vorderansicht({ bx: b, hy: h, masse: { b: `(${b})`, h: `(${h})`, a: 'a = ?' } }); },
  text: (p) => { const [b, h] = ACHSEN[p.i]; return `geg.: Abstand der zwei Wellen waagrecht b = ${b} mm, senkrecht h = ${h} mm.<br>ges.: a) Achsabstand a im gestreckten Schnitt A-A, b) Wie viel weiter liegen die Achsen im Schnitt auseinander als senkrecht in der Vorderansicht?`; },
  asks: (p) => { const [, h, a] = ACHSEN[p.i]; return [mm('a) a', a), mm('b) Unterschied', a - h)]; },
  fehler: (p) => { const [b, h] = ACHSEN[p.i]; return [{ ask: 0, v: b + h, msg: 'b und h stehen rechtwinklig zueinander. Rechne mit Pythagoras, nicht mit der Summe.' }, { ask: 0, v: h, msg: 'Das ist nur der senkrechte Abstand. Im gestreckten Schnitt erscheint der wahre, schräge Abstand.' }]; },
  tipps: () => ['b, h und a bilden ein rechtwinkliges Dreieck.', 'a ist die längste Seite.', 'a = √(b² + h²)'],
  loesung: (p) => { const [b, h, a] = ACHSEN[p.i]; return [`a) a = √(b² + h²) = √(${b}² + ${h}²) = √${b * b + h * h} = ${a} mm`, `b) ${a} − ${h} = ${a - h} mm. Darum passen die Höhen im gestreckten Schnitt nicht zur Vorderansicht daneben.`]; },
  loesungsbild: (p) => B.schnittAA({ a: ACHSEN[p.i][2], achse: `(${ACHSEN[p.i][2]})` }),
});

/** Grösstes Lager NU 2.., dessen Aussendurchmesser höchstens max ist. */
export const groesstesNU = (max: number) => [...NU2].reverse().find(([, D]) => D <= max)!;
const mzl4 = task({
  id: 'mzl4', karte: 'gruppen', stufe: 3, familie: 'umgekehrt', src: `${NA_K}; Lager TB S. 276`,
  title: 'Platz für ein grösseres Lager (Prüfungsstil)',
  gen: () => ({ i: pick([0, 1, 3, 4, 5, 6]), o: reihen() }),
  draw: (p) => B.schnittAA({ a: ACHSEN[p.i][2], achse: `(${ACHSEN[p.i][2]})`, nummern: [11, 12] }),
  text: (p) => { const [b, , a] = ACHSEN[p.i]; return `geg.: Achsabstand im gestreckten Schnitt a = ${a} mm, waagrechter Abstand in der Vorderansicht b = ${b} mm. Lager 12: NJ 205 mit D = 52 mm. Lager 11: NU 208 mit D = 80 mm.<br>Auszug Lagerreihe NU 2: ${NU2.map(([n, D]) => `${n} → D = ${D}`).join(' · ')} (mm).<br>ges.: a) senkrechter Abstand h in der Vorderansicht, b) Wand s zwischen den zwei Lagerbohrungen, c) grösster Aussendurchmesser D für Lager 11, wenn mindestens 10 mm Wand bleiben müssen, d) grösstes mögliches Lager.`; },
  asks: (p) => {
    const [, h, a] = ACHSEN[p.i], max = 2 * (a - 26 - 10), [r, D] = groesstesNU(max);
    return [mm('a) h', h), mm('b) s', a - 66), mm('c) D höchstens', max),
      wahl('d) Lager', p.o[0], r, NU2.filter(([n]) => n !== r).sort((x, y) => Math.abs(x[1] - D) - Math.abs(y[1] - D)).slice(0, 3).map(([n, x]) => [n, x > max ? `D = ${x} mm ist grösser als ${max} mm. Die Wand würde zu dünn.` : `${n} passt zwar, aber ${r} mit D = ${D} mm ist grösser und passt auch noch.`] as [string, string]))];
  },
  fehler: (p) => { const [b, , a] = ACHSEN[p.i]; return [{ ask: 0, v: a - b, msg: 'Nicht einfach abziehen: a, b und h bilden ein rechtwinkliges Dreieck.' }, { ask: 1, v: a - 132, msg: 'Von der Achse aus zählt nur der halbe Aussendurchmesser jedes Lagers.' }, { ask: 2, v: a - 36, msg: 'Das ist der Radius. Gesucht ist der Durchmesser.' }]; },
  tipps: () => ['Pythagoras umstellen: h = √(a² − b²)', 'Auf der Linie zwischen den Achsen liegen: halbes D oben, Wand, halbes D unten.', 'c) Zuerst den Radius rechnen, dann verdoppeln.'],
  loesung: (p) => { const [b, h, a] = ACHSEN[p.i], max = 2 * (a - 36), [r, D] = groesstesNU(max); return [
    `a) h = √(a² − b²) = √(${a}² − ${b}²) = ${h} mm`, `b) s = a − D_1 / 2 − D_2 / 2 = ${a} − 26 − 40 = ${a - 66} mm`,
    `c) D / 2 = a − 26 − 10 = ${a - 36} mm, also D = ${max} mm`, `d) ${r} mit D = ${D} mm ist das grösste Lager unter ${max} mm. Achtung: Mit dem Lager ändert auch die Bohrung, also der Wellendurchmesser.`]; },
});

interface P5 { n: B.APos[]; o: number[][] }
const mzl5 = task<P5>({
  id: 'mzl5', karte: 'gruppen', stufe: 2, familie: 'bild', src: NA_K,
  title: 'Positionen im Schnitt A-A finden',
  gen: () => ({ n: mischen(FRAGBAR).slice(0, 4), o: reihen() }),
  draw: () => B.schnittAA({ nummern: B.A_POS }),
  text: () => 'Schnitt durch das Schwinggetriebe. Oben liegt die Schwingwelle, unten die Exzenterwelle mit der Riemenscheibe.',
  asks: (p) => [
    ...p.n.slice(0, 2).map((n, i) => wahl(`${'ab'[i]}) Position ${n}`, p.o[i], KURZ[n][0], verwandt(n).map((x) => [KURZ[x][0], KURZ[n][1]] as [string, string]))),
    ...p.n.slice(2).map((n, i) => wahl(`${'cd'[i]}) Welche Nummer hat das Teil «${KURZ[n][0]}»?`, p.o[i + 2], String(n), verwandt(n).map((x) => [String(x), `${x}: ${KURZ[x][0]}. ${KURZ[x][1]}`] as [string, string]))),
    wahl('e) Wozu dienen 19 und 20?', p.o[4], 'Sie halten Fett im Getriebe und Staub draussen.', [['Sie halten die Wellen axial in ihrer Lage.', 'Axial halten die Lager mit Sicherungsringen, Schultern und Deckel.'], ['Sie führen die Wellen genau in der Mitte.', 'Das machen die Wälzlager. Filz ist dafür zu weich.'], ['Sie dämpfen die Stösse vom Rüttelsieb.', 'Filzringe tragen keine Last. Sie dichten nur.']]),
  ],
  tipps: () => ['Wellen, Passfedern, Schrauben und Wälzkörper sind nicht geschnitten.', 'Gleiche Schraffur = gleiches Teil, auch über und unter der Achse.', 'Rolle oder Kugel? Bord am Innenring oder nicht?'],
  loesung: (p) => [...p.n.map((n) => `${n}: ${KURZ[n][0]}. ${KURZ[n][1]}`), 'e) Filzringe sind einfache schleifende Dichtungen für fettgeschmierte Lager.'],
});

/** Kraftweg im Festlager je Richtung. */
export const WEG = {
  l: 'Sicherungsring 17 → Innenring → Kugeln → Aussenring → Sicherungsring 16',
  r: 'Wellenschulter → Innenring → Kugeln → Aussenring → Lagerdeckel 3',
};
const mzl6 = task<{ k: 'l' | 'r'; o: number[][] }>({
  id: 'mzl6', karte: 'gruppen', stufe: 3, familie: 'kette', src: NA_K,
  title: 'Weg der Axialkraft im Festlager',
  gen: () => ({ k: pick(['l', 'r'] as const), o: reihen() }),
  draw: (p) => B.lagerungExzenter({ kraft: p.k, nummern: [2, 3, 4, 11, 13, 16, 17] }),
  text: (p) => `Lagerung der Exzenterwelle 4, gezeichnet ist nur die Hälfte über der Achse. Eine axiale Kraft F_a zieht die Welle nach ${p.k === 'l' ? 'links' : 'rechts'}.`,
  asks: (p) => [
    wahl('a) Welches Lager nimmt F_a auf?', p.o[0], 'Lager 13, es ist das Festlager', [['Lager 11, es ist das Festlager', 'Bei Lager 11 hat der Innenring keinen Bord. Er rutscht unter den Rollen durch.'], ['Lager 13, es ist das Loslager', 'Ein Loslager kann keine Axialkraft aufnehmen.'], ['beide Lager je zur Hälfte', 'Die Aufgaben sind getrennt: Nur eines der Lager hält die Welle axial.']]),
    wahl('b) Weg der Kraft ab der Welle', p.o[1], WEG[p.k], [
      [WEG[p.k === 'l' ? 'r' : 'l'], `Dieser Weg gilt für die andere Richtung. Bei Zug nach ${p.k === 'l' ? 'links nimmt der Ring in der Wellennut' : 'rechts nimmt die Schulter'} den Innenring mit.`],
      [p.k === 'l' ? 'Sicherungsring 17 → Innenring → Kugeln → Aussenring → Lagerdeckel 3' : 'Wellenschulter → Innenring → Kugeln → Aussenring → Sicherungsring 16', `Der Aussenring drückt nach ${p.k === 'l' ? 'links. Dort liegt Ring 16.' : 'rechts. Dort liegt der Deckel 3.'}`],
      [p.k === 'l' ? 'Wellenschulter → Innenring → Kugeln → Aussenring → Sicherungsring 16' : 'Sicherungsring 17 → Innenring → Kugeln → Aussenring → Lagerdeckel 3', `Welche Fläche der Welle drückt bei dieser Richtung auf den Innenring? ${p.k === 'l' ? 'Die Schulter liegt links vom Ring und geht von ihm weg.' : 'Ring 17 liegt rechts vom Innenring und geht von ihm weg.'}`],
    ]),
    wahl('c) Ring 17 wurde bei der Montage vergessen. Folge', p.o[2], 'Die Welle kann nach links wandern.', [['Die Welle kann nach rechts wandern.', 'Nach rechts hält die Wellenschulter am Innenring.'], ['Die Welle kann nicht mehr drehen.', 'Der Ring sichert nur axial. Das Drehen bleibt möglich.'], ['Der Aussenring kann nach links wandern.', 'Den Aussenring hält links der Ring 16.']]),
    wahl('d) Was gleicht Lager 11 aus?', p.o[3], 'die Längenänderung der Welle', [['die Durchbiegung der Welle', 'Zylinderrollenlager vertragen kaum Schiefstellung.'], ['die Unwucht der Welle', 'Eine Unwucht belastet beide Lager radial.'], ['die Schwingung der Welle', 'Das Lager hat keine Dämpfung.']]),
  ],
  tipps: () => ['Kugel in Rillen: kann axial halten. Rolle auf glattem Ring: kann axial rutschen.', 'Frage bei jedem Teil: Was liegt in Kraftrichtung dahinter?'],
  loesung: (p) => ['a) Rillenkugellager 13: Beide Ringe sind beidseitig gehalten. Es ist das Festlager.', `b) ${WEG[p.k]}. ${p.k === 'l' ? 'Ring 16 stützt sich in der Nut des Gehäusedeckels 2 ab.' : 'Der Lagerdeckel ist mit dem Gehäusedeckel 2 verschraubt.'}`, 'c) Ring 17 ist der einzige Halt nach links. Nach rechts hält die Schulter.', 'd) Lager 11 ist ein NU-Lager (Loslager). Der glatte Innenring verschiebt sich mit der Welle, wenn sie warm und länger wird.'],
  loesungsbild: (p) => B.lagerungExzenter({ kraft: p.k, weg: true, nummern: [2, 3, 16, 17] }),
});

const mzl7 = task<{ k: 'l' | 'r'; o: number[][] }>({
  id: 'mzl7', karte: 'gruppen', stufe: 3, familie: 'begruenden', src: `${NA_K}; Lageranordnung Fachkunde Metall S. 453`,
  title: 'Schwingwelle mit zwei NJ-Lagern',
  gen: () => ({ k: pick(['l', 'r'] as const), o: reihen() }),
  draw: (p) => B.lagerungSchwing({ kraft: p.k, nummern: [6, 8] }),
  text: () => 'Die kurze Schwingwelle 8 läuft in zwei gleichen Zylinderrollenlagern NJ 205. Schau dir die Borde an den Innenringen genau an.',
  asks: (p) => {
    const ja = p.k === 'r' ? 'B' : 'A', nein = ja === 'A' ? 'B' : 'A';
    return [
      wahl('a) Unterschied zwischen NJ und NU', p.o[0], 'NJ hat am Innenring einen Bord, NU keinen.', [['NJ hat am Innenring zwei Borde, NU einen.', 'Zähle im Bild: Der Innenring hat nur auf einer Seite einen Bord.'], ['NJ hat am Aussenring einen Bord, NU keinen.', 'Der Aussenring hat bei beiden Bauformen zwei Borde.'], ['NJ hat am Innenring keinen Bord, NU einen.', 'Vertauscht. NU ist die Bauform mit dem glatten Innenring.']]),
      wahl('b) Welches Lager nimmt F_a auf?', p.o[1], `Lager ${ja}`, [[`Lager ${nein}`, `Der Bord von Lager ${nein} geht bei dieser Richtung von den Rollen weg.`], ['beide Lager', 'Jeder Bord stützt nur in einer Richtung.'], ['keines der Lager', `Bei Lager ${ja} drückt der Bord gegen die Rollen.`]]),
      wahl('c) Diese Lageranordnung heisst', p.o[2], 'gegenseitige Führung', [['Fest- und Loslager', 'Dort hält ein einziges Lager die Welle in beiden Richtungen.'], ['schwimmende Lagerung', 'Dort hat die Welle absichtlich 0,5 bis 1 mm axiales Spiel.'], ['fliegende Lagerung', 'So nennt man eine Last, die ausserhalb der Lager sitzt.']]),
      wahl('d) Warum geht das hier ohne Loslager?', p.o[3], 'Die Welle ist kurz und dehnt sich kaum.', [['Die Welle ist dick und biegt sich kaum.', 'Es geht um die Länge bei Erwärmung, nicht um die Durchbiegung.'], ['Die Welle ist leicht und wiegt kaum etwas.', 'Das Gewicht wirkt radial. Hier geht es um die axiale Richtung.'], ['Die Welle ist hart und nützt sich kaum ab.', 'Verschleiss ist nicht der Grund für ein Loslager.']]),
    ];
  },
  tipps: () => ['Die Nabe 6 drückt auf den Innenring. Drückt dessen Bord dann gegen die Rollen?', 'Je Lager eine Richtung: Wie nennt man das?'],
  loesung: (p) => ['a) Aussenring: bei NJ und NU zwei Borde. Innenring: NJ ein Bord, NU glatt.', `b) F_a nach ${p.k === 'r' ? 'rechts' : 'links'}: Die Nabe drückt den Innenring von Lager ${p.k === 'r' ? 'B' : 'A'} mit dem Bord gegen die Rollen, diese gegen den Aussenring.`, 'c) Jedes Lager führt in einer Richtung, zusammen in beiden: gegenseitige Führung.', 'd) Bei kurzen Wellen ist die Wärmedehnung sehr klein. Bei langen Wellen würden die Rollen verspannen.'],
  loesungsbild: (p) => B.lagerungSchwing({ kraft: p.k, weg: true, nummern: [6, 8, 19] }),
});

const mzl8 = task<{ i: number; o: number[][] }>({
  id: 'mzl8', karte: 'gruppen', stufe: 2, familie: 'umgekehrt', src: `${NA_K}; TB S. 275 und 279`,
  title: 'Vom Sicherungsring zum Lager',
  gen: () => ({ i: pick([0, 1, 2, 3, 4]), o: reihen() }),
  draw: () => B.lagerungExzenter({ nummern: [13, 16, 17] }),
  text: (p) => { const r = RINGE[p.i]; const tab = [[r.kz, r.d, r.D] as [string, number, number], ...r.falsch].sort((a, b) => a[0].localeCompare(b[0])); return `Eine Baureihe des Getriebes hat gleiche Bilder, aber andere Grössen. In der Stückliste steht: 16 = Si-Ring DIN 472-${r.D}×${fmt(r.sb)}, 17 = Si-Ring DIN 471-${r.d}×${fmt(r.sw)}. Die Zeile von Lager 13 ist unleserlich.<br>Auszug Rillenkugellager (d × D in mm): ${tab.map(([k, d, D]) => `${k}: ${d} × ${D}`).join(' · ')}`; },
  asks: (p) => { const r = RINGE[p.i]; return [
    mm('a) Bohrung d des Lagers', r.d), mm('b) Aussendurchmesser D des Lagers', r.D),
    wahl('c) Lager 13', p.o[0], `Rillenkugellager DIN 625-${r.kz}`, r.falsch.map(([k, d, D]) => [`Rillenkugellager DIN 625-${k}`, `${k} hat d = ${d} mm und D = ${D} mm. Beide Masse müssen zu den Ringen passen.`] as [string, string])),
    wahl('d) Die Zahl nach dem × ist', p.o[1], 'die Dicke des Rings', [['die Breite der Nut', 'Die Nut ist etwas breiter als der Ring, damit er hineinpasst.'], ['die Tiefe der Nut', 'Die Nuttiefe folgt aus dem Nutdurchmesser in der Tabelle.'], ['die Höhe des Rings', 'Die radiale Höhe steht nicht in der Bezeichnung.']]),
  ]; },
  fehler: (p) => { const r = RINGE[p.i]; return [{ ask: 0, v: r.D, msg: 'DIN 472 ist für Bohrungen. Dieser Ring sitzt am Aussenring.' }, { ask: 1, v: r.d, msg: 'DIN 471 ist für Wellen. Dieser Ring sitzt am Innenring.' }]; },
  tipps: () => ['DIN 471: für Wellen. DIN 472: für Bohrungen.', 'Der Ring auf der Welle hat denselben Nenndurchmesser wie die Welle, also wie die Lagerbohrung.'],
  loesung: (p) => { const r = RINGE[p.i]; return ['Formel ohne Zahlen: d (Lager) = ⌀ der Welle und D (Lager) = ⌀ der Bohrung', `a) Ring 17 (DIN 471) sitzt auf der Welle ⌀${r.d}: d = ${r.d} mm`, `b) Ring 16 (DIN 472) sitzt in der Bohrung ⌀${r.D}: D = ${r.D} mm`, `c) ${r.d} × ${r.D} gehört zum Lager ${r.kz} (Breite ${r.B} mm).`, 'd) Bezeichnung: Norm – Nenndurchmesser × Dicke.']; },
});

const mzl9 = task<{ i: number; o: number[][] }>({
  id: 'mzl9', karte: 'gruppen', stufe: 2, familie: 'bild', src: `${NA_K}; TB S. 278`,
  title: 'Schnitt B-B: zwei Nadellager',
  gen: () => ({ i: pick([0, 1, 2]), o: reihen() }),
  draw: () => B.schnittBB({ stellen: true, masse: { d: '⌀?', F: '⌀?' } }),
  text: (p) => { const [n, d, F] = NADEL[p.i]; return `Schnitt durch die Koppel: links der Gelenkbolzen, rechts der Zapfen der Exzenterwelle. Ein Lager heisst NA ${n}, das andere RNA ${n}.<br>Tabelle für NA ${n}: Bohrung des Innenrings d = ${d} mm, Durchmesser unter den Nadeln F = ${F} mm. Das Bild ist nicht massstäblich.`; },
  asks: (p) => { const [n, d, F] = NADEL[p.i]; return [
    wahl('a) Lager B ist', p.o[0], `RNA ${n}, ohne Innenring`, [[`RNA ${n}, ohne Aussenring`, 'Der Aussenring ist da: Er sitzt im Auge der Koppel.'], [`NA ${n}, mit Innenring`, 'Bei B liegen die Nadeln direkt auf dem Zapfen.'], [`NA ${n}, ohne Innenring`, 'NA hat einen Innenring. Ohne Innenring heisst es RNA.']]),
    mm('b) Durchmesser des Gelenkbolzens (bei A)', d), mm('c) Durchmesser des Zapfens (bei B)', F),
    wahl('d) Die Oberfläche des Zapfens muss sein', p.o[1], 'gehärtet und geschliffen', [['verzinkt und gebeizt', 'Eine Schicht wird von den Nadeln zerdrückt.'], ['geschruppt und gefettet', 'Eine raue Fläche zerstört die Nadeln schnell.'], ['gerändelt und gebläut', 'Ein Rändel ist für die Hand, nicht für eine Laufbahn.']]),
  ]; },
  fehler: (p) => { const [, d, F] = NADEL[p.i]; return [{ ask: 1, v: F, msg: 'Bei A sitzt noch der Innenring auf dem Bolzen. Es zählt seine Bohrung d.' }, { ask: 2, v: d, msg: 'Bei B fehlt der Innenring. Die Nadeln laufen auf dem Zapfen: Es zählt F.' }]; },
  tipps: () => ['Zähle die schraffierten Ringe zwischen Koppel und Bolzen.', 'Ohne Innenring ist der Zapfen selbst die Laufbahn.'],
  loesung: (p) => { const [n, d, F] = NADEL[p.i]; return ['Formel ohne Zahlen: ⌀ Bolzen = d und ⌀ Zapfen = F', `a) B hat nur einen Aussenring und Nadeln: RNA ${n}. Bei A gibt es einen Innenring: NA ${n}.`, `b) Der Bolzen steckt im Innenring: d = ${d} mm`, `c) Der Zapfen läuft direkt unter den Nadeln: F = ${F} mm`, 'd) Der Zapfen ersetzt den Innenring. Er braucht eine harte, glatte Laufbahn.']; },
  loesungsbild: () => B.schnittBB({ nummern: true }),
});

const mzl10 = task<{ i: number; o: number[][] }>({
  id: 'mzl10', karte: 'gruppen', stufe: 3, familie: 'kette', src: NA_K,
  title: 'Vom Riemen zum Sieb (Prüfungsstil)',
  gen: () => ({ i: pick([0, 1, 2, 3, 4]), o: reihen() }),
  draw: (p) => { const a = ANTRIEB[p.i]; return B.schema({ d1: `⌀${a.d1}`, n1: `${fmt(a.n1)}/min`, d2: `⌀${a.d2}`, e: `e = ${a.e} mm`, endlagen: true, hub: '?' }); },
  text: (p) => { const a = ANTRIEB[p.i]; return `geg.: Motordrehzahl n_1 = ${fmt(a.n1)}/min, wirksame Durchmesser d_1 = ${a.d1} mm (Motor) und d_2 = ${a.d2} mm (Riemenscheibe), Exzentrizität e = ${a.e} mm. Schlupf vernachlässigen. Das Bild ist ein Schema und nicht massstäblich.<br>ges.: a) Drehzahl n_2 der Exzenterwelle, b) Hin- und Herbewegungen des Siebarms pro Minute (1 Mal hin und her = 1), c) Unterschied zwischen grösstem und kleinstem Abstand Exzenterwelle – Hebelgelenk.`; },
  asks: (p) => { const a = ANTRIEB[p.i], n2 = (a.n1 * a.d1) / a.d2; return [
    { k: 'a) n_2', unit: '1/min', v: n2, d: 0 }, { k: 'b) Bewegungen', unit: '1/min', v: n2, d: 0 }, mm('c) Unterschied', 2 * a.e),
    wahl('d) Reihenfolge der Bewegung ab der Riemenscheibe', p.o[0], 'Passfeder – Exzenterwelle – Koppel – Schwinghebel', [['Passfeder – Koppel – Exzenterwelle – Schwinghebel', 'Die Koppel sitzt auf dem Zapfen der Exzenterwelle. Sie kommt danach.'], ['Exzenterwelle – Passfeder – Schwinghebel – Koppel', 'Zuerst nimmt die Riemenscheibe über die Passfeder die Welle mit.'], ['Passfeder – Exzenterwelle – Schwinghebel – Koppel', 'Die Koppel verbindet Zapfen und Hebel. Sie liegt dazwischen.']]),
    wahl('e) Bewegung der Schwingwelle', p.o[1], 'Sie dreht hin und her.', [['Sie dreht ganz herum.', 'Der Hebel erreicht nur zwei Endlagen und kehrt dort um.'], ['Sie gleitet hin und her.', 'Die Welle ist gelagert und axial geführt. Sie verschiebt sich nicht.'], ['Sie steht immer still.', 'Der Schwinghebel ist mit einer Passfeder auf ihr befestigt.']]),
  ]; },
  fehler: (p) => { const a = ANTRIEB[p.i], n2 = (a.n1 * a.d1) / a.d2; return [{ ask: 0, v: (a.n1 * a.d2) / a.d1, msg: 'Die grosse Scheibe dreht langsamer als die kleine, nicht schneller.' }, { ask: 1, v: 2 * n2, msg: 'Eine Umdrehung ergibt einmal hin und einmal her. Das zählt zusammen als 1.' }, { ask: 2, v: a.e, msg: 'Der Zapfen steht einmal um e näher und einmal um e weiter weg. Das gibt 2 · e.' }]; },
  tipps: () => ['Riemen: n_1 · d_1 = n_2 · d_2', 'Eine Umdrehung der Exzenterwelle = einmal hin und her.', 'Der Zapfen läuft auf einem Kreis mit dem Radius e.'],
  loesung: (p) => { const a = ANTRIEB[p.i], n2 = (a.n1 * a.d1) / a.d2; return [`a) n_2 = n_1 · d_1 / d_2 = ${fmt(a.n1)}/min · ${a.d1} mm / ${a.d2} mm = ${fmt(n2)}/min`, `b) Pro Umdrehung einmal hin und her: ${fmt(n2)} pro Minute`, `c) 2 · e = 2 · ${a.e} mm = ${2 * a.e} mm`, 'd) Keilriemen → Riemenscheibe → Passfeder → Exzenterwelle → Koppel → Schwinghebel → Passfeder → Schwingwelle → Siebarm', 'e) Der Hebel pendelt zwischen zwei Endlagen. Die Schwingwelle dreht hin und her.']; },
});

/** Auszüge aus der Stückliste mit je 9 Zeilen. */
export const AUSZUG: number[][] = [[4, 5, 8, 11, 12, 13, 15, 16, 21], [2, 3, 6, 9, 12, 13, 14, 15, 18], [1, 4, 7, 10, 11, 12, 14, 17, 22]];
export const lagerImAuszug = (i: number) => AUSZUG[i].map(B.zeile).filter((z) => /lager DIN/.test(z.ben));
const KREUZ = ['auf der Zeichnung, oberhalb des Schriftfelds', 'auf eigenem Blatt mit gleicher Nummer', 'auf eigenem Blatt mit anderer Nummer'];
const mzl11 = task<{ i: number; g: number; kr: 1 | 2; o: number[][] }>({
  id: 'mzl11', karte: 'gruppen', stufe: 2, familie: 'kette', src: `${NA_S}; NA, Abschnitt Stücklisten`,
  title: 'Separate Stückliste auswerten (Prüfungsstil)',
  gen: () => ({ i: pick([0, 1, 2]), g: pick([3, 4, 5, 6]), kr: pick([1, 2] as const), o: reihen() }),
  draw: (p) => B.stueckliste(AUSZUG[p.i].map(B.zeile), { kreuz: p.kr, kopf: p.kr === 1 ? 'Schwinggetriebe|310 100|Blatt 2 von 2' : 'Schwinggetriebe|310 200|Blatt 1 von 1' }),
  text: (p) => `Auszug aus der Stückliste zum Schwinggetriebe. Die Gruppenzeichnung hat die Nummer 310 100. Es sollen ${p.g} Getriebe gebaut werden.`,
  asks: (p) => {
    const z = AUSZUG[p.i].map(B.zeile), e = z.filter((x) => !x.norm).length, l = lagerImAuszug(p.i).reduce((s, x) => s + x.menge, 0);
    return [
      exaktNum({ k: 'a) Anzahl Positionen mit Eigenteilen', unit: 'Positionen', v: e, d: 0 }),
      exaktNum({ k: `b) Wälzlager für ${p.g} Getriebe`, unit: 'Stück', v: l * p.g, d: 0 }),
      wahl('c) Wo steht diese Stückliste?', p.o[0], KREUZ[p.kr], KREUZ.filter((_, i) => i !== p.kr).map((t) => [t, 'Lies die drei Felder unten links und vergleiche die Zeichnungsnummer mit 310 100.'] as [string, string])),
      wahl('d) Warum zählt man von unten nach oben?', p.o[1], 'Oben lassen sich Positionen ergänzen.', [['Oben stehen die wichtigsten Positionen.', 'Die Eigenteile stehen unten, ab Position 1.'], ['Unten montiert man die ersten Teile.', 'Die Positionsnummern sind keine Montagereihenfolge.'], ['Unten stehen die schwersten Teile.', 'Die Masse spielt für die Reihenfolge keine Rolle.']]),
      wahl('e) Für welche Position zeichnest du kein eigenes Blatt?', p.o[2], String(z.find((x) => x.norm)!.pos), z.filter((x) => !x.norm).slice(0, 3).map((x) => [String(x.pos), `${x.ben} ist ein Eigenteil: keine Norm in der Benennung. Es braucht eine Einzelteilzeichnung.`] as [string, string])),
    ];
  },
  fehler: (p) => { const L = lagerImAuszug(p.i); return [{ ask: 1, v: L.length * p.g, msg: 'Achte auf die Spalte «Menge». Eine Position kann mehrere Stück haben.' }, { ask: 1, v: L.reduce((s, x) => s + x.menge, 0), msg: 'Das ist die Menge für ein Getriebe. Die Stückliste gilt immer für 1 Stück.' }]; },
  tipps: () => ['Normteile haben eine Norm in der Benennung.', 'Eine Stückliste gilt immer für ein Stück der Baugruppe.', 'Gleiche Nummer oder andere Nummer? Vergleiche mit 310 100.'],
  loesung: (p) => { const z = AUSZUG[p.i].map(B.zeile), L = lagerImAuszug(p.i), l = L.reduce((s, x) => s + x.menge, 0); return [
    'Formel ohne Zahlen: Stückzahl = Menge · Anzahl Getriebe',
    `a) ${z.filter((x) => !x.norm).map((x) => `${x.pos} ${x.ben}`).join(', ')}: ${z.filter((x) => !x.norm).length} Positionen`,
    `b) ${L.map((x) => `Pos. ${x.pos}: ${x.menge}`).join(', ')}. Zusammen ${l} pro Getriebe, ${l} · ${p.g} = ${l * p.g} Stück`,
    `c) ${p.kr === 1 ? 'Angekreuzt ist «gleicher Nr.». Sie ist Blatt 2 der Zeichnung 310 100.' : 'Angekreuzt ist «anderer Nr.». Sie hat die eigene Nummer 310 200.'} In der Regel verwendet man eine getrennte Stückliste. Bei kleinen Gruppen steht sie direkt auf der Zeichnung.`,
    'd) Kommt ein Teil dazu, schreibt man es einfach oben an.', 'e) Normteile kauft man nach ihrer Bezeichnung. Hinweis: Zylinderrollenlager dieser Reihen gibt es nach Tabellenbuch nur noch verstärkt, mit dem Zusatz E (NU 208 E).']; },
});

const mzl12 = task({
  id: 'mzl12', karte: 'gruppen', stufe: 2, familie: 'begruenden', src: NA_K,
  title: 'Kegelstifte: zusammen gebohrt',
  gen: () => ({ o: reihen() }),
  draw: () => B.stiftDetail(),
  text: () => 'Zwei Kegelstifte 22 sitzen in der Trennfuge von Gehäuse 1 und Gehäusedeckel 2. Zum Verschrauben dienen die Zylinderschrauben 23. (Die Verjüngung ist übertrieben gezeichnet.)',
  asks: (p) => [
    wahl('a) Aufgabe der Kegelstifte', p.o[0], 'Sie legen die genaue Lage des Deckels fest.', [['Sie pressen den Deckel auf das Gehäuse.', 'Das machen die Schrauben 23.'], ['Sie dichten die Fuge gegen Fett ab.', 'Stifte dichten keine Fuge.'], ['Sie schützen die Schrauben vor Rost.', 'Stifte und Schrauben sitzen in getrennten Löchern.']]),
    wahl('b) Warum bohrt man 1 und 2 gemeinsam?', p.o[1], 'Nur so fluchten die beiden Löcher genau.', [['Nur so werden die beiden Löcher gleich hart.', 'Bohren ändert die Härte nicht.'], ['Nur so passt der Bohrer in beide Löcher.', 'Der Bohrer passt auch in einzelne Teile.'], ['Nur so bleiben die beiden Löcher zylindrisch.', 'Die Löcher werden danach kegelig ausgerieben.']]),
    wahl('c) Reihenfolge in der Werkstatt', p.o[2], 'ausrichten, verschrauben, bohren, ausreiben', [['bohren, ausreiben, ausrichten, verschrauben', 'Einzeln gebohrte Löcher würden beim Zusammenbau nicht fluchten.'], ['ausrichten, bohren, verschrauben, ausreiben', 'Ohne Schrauben kann sich der Deckel beim Bohren verschieben.'], ['verschrauben, ausrichten, ausreiben, bohren', 'Zuerst ausrichten, dann festschrauben. Ausreiben kommt nach dem Bohren.']]),
    wahl('d) Warum genügen die Schrauben nicht?', p.o[3], 'Ihre Durchgangslöcher haben Spiel.', [['Ihre Gewindelöcher haben kein Spiel.', 'Entscheidend ist das Durchgangsloch im Deckel. Es ist grösser als die Schraube.'], ['Ihre Köpfe sind nicht versenkt.', 'Ob der Kopf versenkt ist, ändert die Lage nicht.'], ['Ihre Festigkeit ist zu klein.', 'Die Kraft halten sie. Es geht um die genaue Lage.']]),
  ],
  tipps: () => ['Im Deckel ist um die Schraube ein schmaler Spalt. Beim Stift nicht.', 'Im Gehäusedeckel sitzen Lager. Sie müssen nach jeder Montage wieder fluchten.'],
  loesung: () => ['a) Stifte legen die Lage fest, Schrauben pressen zusammen.', 'b) Beim gemeinsamen Bohren liegt der Deckel schon richtig. Die Löcher passen genau zusammen.', 'c) Deckel ausrichten, mit Schrauben festziehen, ⌀6 bohren, mit der Kegelreibahle ausreiben, Stift eintreiben.', 'd) Das Durchgangsloch ist grösser als das Gewinde. Der Deckel könnte sich um dieses Spiel verschieben. Darum steht die Angabe auf der Gruppenzeichnung: Gebohrt wird erst beim Zusammenbau.'],
});

// ================================================================= Laufrolle: Explosionsdarstellung und Stückliste auf der Zeichnung

type R = B.RTeil;
const BUCH = 'ABCD';
const R_FRAG: R[] = ['scheibe', 'ringW', 'ringB', 'lager', 'huelse', 'kappe', 'achse', 'mutter'];
/** Leicht zu verwechselnde Teile. */
const R_NAH: Record<R, R[]> = {
  ringW: ['ringB', 'scheibe', 'lager'], ringB: ['ringW', 'kappe', 'scheibe'], scheibe: ['ringW', 'mutter', 'huelse'], mutter: ['scheibe', 'huelse', 'achse'],
  lager: ['scheibe', 'huelse', 'ringB'], huelse: ['achse', 'scheibe', 'rolle'], kappe: ['ringB', 'scheibe', 'rolle'], achse: ['huelse', 'mutter', 'rolle'], rolle: ['huelse', 'kappe', 'achse'],
};
const mzl13 = task<{ t: R[]; o: number[][] }>({
  id: 'mzl13', karte: 'gruppen', stufe: 2, familie: 'umgekehrt', src: NA_H,
  title: 'Explosionsdarstellung: Nummer aus der Stückliste',
  gen: () => { const r = mischen(['ringW', 'ringB'] as R[])[0]; return { t: mischen([r, ...mischen(R_FRAG.filter((x) => x !== r)).slice(0, 3)]), o: reihen() }; },
  draw: (p) => B.laufrolle({ texte: Object.fromEntries(p.t.map((t, i) => [t, BUCH[i]])), farbe: B.ORANGE }),
  text: () => 'Laufrolle komplett. Die Stückliste steht hier direkt auf der Zeichnung. Welche Positionsnummer gehört zu den Teilen A bis D?',
  asks: (p) => p.t.map((t, i) => wahl(`Teil ${BUCH[i]}`, p.o[i], `Position ${B.RTEIL[t].pos}`, R_NAH[t].map((x) => [`Position ${B.RTEIL[x].pos}`, `Das ist: ${B.RTEIL[x].name}. ${B.RTEIL[x].merk}`] as [string, string]))),
  tipps: () => ['Zuerst die Form erkennen: offen oder geschlossen, dick oder dünn, Kugeln, Gewinde.', 'Dann die Menge vergleichen: Welches Teil kommt zweimal vor?', 'Ring mit Augen aussen: für Wellen. Ring mit Augen innen: für Bohrungen.'],
  loesung: (p) => p.t.map((t, i) => `${BUCH[i]}: Position ${B.RTEIL[t].pos}, ${B.RTEIL[t].name}. ${B.RTEIL[t].merk}`),
  loesungsbild: () => B.laufrolle({ texte: Object.fromEntries(B.RTEILE.map((t) => [t, String(B.RTEIL[t].pos)])) }),
});

/** Je drei Teile, deren Nummern im Kreis vertauscht sind (Art des Fehlers wie bei einer nachträglich geänderten Stückliste). */
export const TAUSCH: R[][] = [['scheibe', 'ringW', 'ringB'], ['mutter', 'huelse', 'ringB'], ['kappe', 'scheibe', 'lager'], ['ringW', 'huelse', 'kappe'], ['ringB', 'ringW', 'mutter']];
export const falscheNummern = (i: number): Record<R, number> => {
  const m = Object.fromEntries(B.RTEILE.map((t) => [t, B.RTEIL[t].pos])) as Record<R, number>, k = TAUSCH[i];
  k.forEach((t, j) => { m[t] = B.RTEIL[k[(j + 1) % k.length]].pos; });
  return m;
};
const mzl14 = task<{ i: number; n: number; o: number[][] }>({
  id: 'mzl14', karte: 'gruppen', stufe: 3, familie: 'fehler', src: NA_H,
  title: 'Position und Stückliste vergleichen',
  gen: () => ({ i: pick([0, 1, 2, 3, 4]), n: pick([6, 8, 12]), o: reihen() }),
  text: () => 'Die Stückliste stimmt. In der Explosionsdarstellung sind aber <b>3 Nummern falsch</b>. Vergleiche Bild und Stückliste und tippe die falschen Nummern an.',
  asks: (p) => {
    const m = falscheNummern(p.i), bild = (z: Record<R, number>) => B.laufrolle({ texte: Object.fromEntries(B.RTEILE.map((t) => [t, String(z[t])])) });
    const richtig = Object.fromEntries(B.RTEILE.map((t) => [t, B.RTEIL[t].pos])) as Record<R, number>;
    return [
      { kind: 'fehlerbild' as const, k: 'a) Falsche Nummern antippen', basis: () => bild(m), korrigiert: () => bild(richtig),
        stellen: B.RTEILE.map((t) => {
          const f = TAUSCH[p.i].includes(t), [x, y, zx, zy] = B.RORT[t];
          return { id: t, name: `Nummer ${m[t]}`, x, y, auch: [[zx, zy]] as [number, number][], ...(f ? { fehler: true } : {}), msg: f ? `Die ${m[t]} zeigt auf: ${B.RTEIL[t].name}. In der Stückliste ist das Position ${B.RTEIL[t].pos}.` : `Stimmt: Position ${m[t]} ist ${B.RTEIL[t].name}.` };
        }) },
      exaktNum({ k: `b) Rillenkugellager für ${p.n} Laufrollen`, unit: 'Stück', v: 2 * p.n, d: 0 }),
      wahl('c) Was machst du mit so einem Blatt?', p.o[0], 'den Fehler melden und das Blatt ändern lassen', [['die Teile nach den Nummern im Bild bestellen', 'Dann kommen falsche Teile. Zuerst muss klar sein, was stimmt.'], ['die Stückliste an das Bild anpassen lassen', 'Die Stückliste stimmt hier. Falsch sind die Nummern im Bild.'], ['die Nummern im Bild einfach nicht beachten', 'Der Nächste macht sonst denselben Fehler.']]),
    ];
  },
  fehler: (p) => [{ ask: 1, v: p.n, msg: 'In der Spalte «Menge» steht bei Position 5 eine 2.' }],
  tipps: () => ['Geh Nummer für Nummer durch: Was zeigt das Bild? Was steht in der Stückliste?', 'Prüfe Form und Menge. Beides muss passen.', 'DIN 471 gehört auf die Welle, DIN 472 in die Bohrung.'],
  loesung: (p) => { const m = falscheNummern(p.i); return ['Formel ohne Zahlen: Stückzahl = Menge · Anzahl Laufrollen', ...TAUSCH[p.i].map((t) => `Nummer ${m[t]} zeigt auf: ${B.RTEIL[t].name}. Richtig ist Position ${B.RTEIL[t].pos}. ${B.RTEIL[t].merk}`), `b) 2 Lager je Rolle: 2 · ${p.n} = ${2 * p.n} Stück`, 'c) Fehler melden. Zeichnung und Stückliste gehören zusammen, die Positionsnummer verbindet sie. Solche Fehler gibt es auch in gedruckten Unterlagen.']; },
});

export const GRUPPEN_TASKS: Task[] = [mzl1, mzl2, mzl3, mzl4, mzl5, mzl6, mzl7, mzl8, mzl9, mzl10, mzl11, mzl12, mzl13, mzl14] as Task[];
