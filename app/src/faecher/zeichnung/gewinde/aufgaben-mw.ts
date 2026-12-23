// Abgleich Buchpaket P57 (12.12.2026): Machine World (MW) Kap. 2.1 «Gewinde», S. 10–20.
// Nur Lücken des Kapitels: Grundlagen, Gewindemasse, Gewindearten, Gangzahl, Drehsinn, Herstellung.
// Eigene Formulierungen und Bilder. Zahlenwerte aus dem Tabellenbuch (daten.ts), Bezeichnungen nach dem Normen-Auszug.
// Widersprüche zwischen den Büchern stehen bei der Aufgabe (Hinweis in der Lösung).
import { task, type Task } from '../../../core/types';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { innengewinde } from './bilder';
import * as B from './bilder-mw';
import { FEIN_MASSE, REGEL_MASSE, REGEL_TB, ROHR_G, gangzahl, gewindeMasse, steigungAusZoll, steigungsWinkel } from './daten';

const MW = (nr: string) => `nach Machine World, Aufgabe ${nr}`;
const reihen = (n = 4) => [...Array(n)].map(() => mische(5));
const N = (v: number, d = 2) => fmt(v, d);
const DS = [6, 8, 10, 12, 16, 20, 24, 30];

/** Gewinde der Tabelle MW 2.1.14 mit eigenen Grössen: Bezeichnung, Art, Nenn-⌀, Flankenwinkel, Steigung. */
type Zeile = { bez: string; art: B.ProfilArt; name: string; d: number; w: number; P: number };
function zeilen(d: 12 | 16 | 20 | 24): Zeile[] {
  const tr: Record<number, number> = { 12: 3, 16: 4, 20: 4, 24: 5 }; // TB S. 215
  const fein: Record<number, number> = { 12: 1.5, 16: 1.5, 20: 1.5, 24: 2 };
  const rd: Record<number, number> = { 12: 10, 16: 8, 20: 8, 24: 8 }; // Gänge je inch (Rd16 × 1/8 wie MW)
  return [
    { bez: `M${d}`, art: 'M', name: 'Metrisches ISO-Regelgewinde', d, w: 60, P: REGEL_MASSE[d].P },
    { bez: `M${d}×${fmt(fein[d])}`, art: 'MF', name: 'Metrisches ISO-Feingewinde', d, w: 60, P: fein[d] },
    { bez: `Tr${d}×${tr[d]}`, art: 'Tr', name: 'Metrisches ISO-Trapezgewinde', d, w: 30, P: tr[d] },
    { bez: `S${d}×${tr[d]}`, art: 'S', name: 'Metrisches Sägengewinde', d, w: 33, P: tr[d] },
    { bez: `Rd${d}×1/${rd[d]}`, art: 'Rd', name: 'Rundgewinde', d, w: 30, P: steigungAusZoll(rd[d]) },
  ];
}

export const AUFGABEN_MW: Task[] = [
  task({
    id: 'gw35', karte: 'grundlagen', stufe: 1, familie: 'rechnen', src: `${MW('2.1.1')}; TB S. 214`,
    title: 'Schraubenlinie und Steigungswinkel',
    gen: erst({ d: 16 }, () => ({ d: pick(DS) })),
    draw: () => B.schraubenlinie(),
    text: (p) => `Ein Punkt auf dem Flankendurchmesser eines Gewindes M${p.d} wandert bei einer Umdrehung um die Steigung P in Achsrichtung. Wickelt man den Zylinder ab, wird die Schraubenlinie zu einer schiefen Ebene. Werte aus dem Tabellenbuch S. 214: P = ${fmt(REGEL_MASSE[p.d].P)} mm, d₂ = ${N(REGEL_MASSE[p.d].d2)} mm.`,
    asks: (p) => {
      const g = REGEL_MASSE[p.d];
      return [
        { k: 'a) abgewickelter Umfang π · d₂', unit: 'mm', v: Math.PI * g.d2 },
        { k: 'b) Steigungswinkel α', unit: '°', v: steigungsWinkel(g.P, g.d2) },
      ];
    },
    fehler: (p) => {
      const g = REGEL_MASSE[p.d];
      return [
        { ask: 1, v: steigungsWinkel(g.P, p.d), msg: 'Mit dem Nenndurchmesser d gerechnet. Der Steigungswinkel gilt am Flankendurchmesser d₂.' },
        { ask: 1, v: (Math.atan((Math.PI * g.d2) / g.P) * 180) / Math.PI, msg: 'Bruch verkehrt: tan α = P : (π · d₂), nicht umgekehrt. Bei Befestigungsgewinden ist α klein.' },
      ];
    },
    tipps: () => ['Die Abwicklung ist ein rechtwinkliges Dreieck: unten der Umfang π · d₂, senkrecht die Steigung P.', 'tan α = Gegenkathete : Ankathete = P : (π · d₂)', 'α = tan⁻¹(…) mit dem Rechner.'],
    loesung: (p) => {
      const g = REGEL_MASSE[p.d], U = Math.PI * g.d2;
      return [
        `a) π · d₂ = π · ${N(g.d2)} mm = ${N(U)} mm`,
        `b) tan α = P : (π · d₂) = ${fmt(g.P)} : ${N(U)} = ${N(g.P / U, 4)} → α = ${N(steigungsWinkel(g.P, g.d2))}°`,
        'Kleiner Steigungswinkel = grosse Reibung = Selbsthemmung. Darum halten Befestigungsschrauben von selbst.',
        'Hinweis: Machine World und Fachkunde schreiben den Steigungswinkel α, das Tabellenbuch S. 231 (Anziehdrehmoment) schreibt φ. Gerechnet wird mit d₂ (MW, TB). Das Beispiel Tr20×4 in der Fachkunde S. 428 (α = 3,64°) ist mit d = 20 mm gerechnet; mit d₂ = 18 mm wären es 4,05°.',
      ];
    },
  }),

  task({
    id: 'gw36', karte: 'grundlagen', stufe: 1, familie: 'bild', src: `nach Machine World S. 12; TB S. 214`,
    title: 'Bezeichnungen am Gewinde',
    gen: () => {
      const alle: B.Mass[] = ['d', 'd2', 'd3', 'P', 'h3', 'winkel'];
      const z = mische(6).map((i) => alle[i]);
      return { z, o: reihen(3), f: mische(6).slice(0, 3) };
    },
    draw: (p) => B.bezeichnungen({ zeichen: p.z }),
    text: () => 'Das Bild zeigt eine Schraube (Aussengewinde) im Längsschnitt bis zur Achse. Die Masse sind mit Buchstaben bezeichnet. Wie heissen sie?',
    asks: (p) => (p.f as number[]).map((i, j) => {
      const m = p.z[i] as B.Mass;
      const rest = (p.z as B.Mass[]).filter((x) => x !== m).slice(0, 3);
      return wahl(`${'abc'[j]}) Buchstabe ${String.fromCharCode(65 + i)}`, p.o[j], B.MASS_NAME[m], rest.map((x) => [B.MASS_NAME[x], `${B.MASS_NAME[x]} ist Buchstabe ${String.fromCharCode(65 + (p.z as B.Mass[]).indexOf(x))}.`] as [string, string]));
    }),
    tipps: () => ['Aussen an den Spitzen: Nenndurchmesser d. Am Grund: Kerndurchmesser d₃.', 'Dazwischen, wo Zahn und Lücke gleich breit sind: Flankendurchmesser d₂.', 'Abstand von Zahn zu Zahn in Achsrichtung: Steigung P (eingängig).'],
    loesung: (p) => [
      ...(p.z as B.Mass[]).map((m, i) => `${String.fromCharCode(65 + i)} = ${B.MASS_NAME[m]}`),
      'Beim Innengewinde (Mutter) schreibt man gross: D, D₂, D₁, Gewindetiefe H₁ (TB S. 214).',
    ],
  }),

  task({
    id: 'gw37', karte: 'grundlagen', stufe: 2, familie: 'rechnen', src: 'Tabellenbuch S. 214 (Formeln Nennprofil)',
    title: 'Gewindemasse mit den Formeln rechnen',
    gen: erst({ d: 10 }, () => ({ d: pick(DS) })),
    draw: () => B.bezeichnungen(),
    text: (p) => `Berechne für M${p.d} (P = ${fmt(REGEL_MASSE[p.d].P)} mm) mit den Formeln aus dem Tabellenbuch S. 214: d₂ = d − 0,6495 · P, d₃ = d − 1,2269 · P, h₃ = 0,6134 · P. Vergleiche danach mit der Tabelle.`,
    asks: (p) => {
      const g = gewindeMasse(p.d, REGEL_MASSE[p.d].P);
      return [
        { k: 'a) Flankendurchmesser d₂', unit: 'mm', v: g.d2, d: 2 },
        { k: 'b) Kerndurchmesser d₃', unit: 'mm', v: g.d3, d: 2 },
        { k: 'c) Gewindetiefe h₃', unit: 'mm', v: g.h3, d: 2 },
      ];
    },
    fehler: (p) => [{ ask: 1, v: p.d - REGEL_MASSE[p.d].P, msg: 'd − P ist der Kernlochbohrer (Innengewinde), nicht der Kerndurchmesser d₃ der Schraube.' }],
    tipps: () => ['P aus der Tabelle, dann einsetzen.', 'd₃ der Schraube ist kleiner als das Kernloch d − P: Zwischen Schraube und Mutter bleibt Spiel am Grund.'],
    loesung: (p) => {
      const P = REGEL_MASSE[p.d].P, g = gewindeMasse(p.d, P), t = REGEL_MASSE[p.d];
      return [
        `a) d₂ = ${p.d} − 0,6495 · ${fmt(P)} = ${N(g.d2)} mm (Tabelle ${N(t.d2)})`,
        `b) d₃ = ${p.d} − 1,2269 · ${fmt(P)} = ${N(g.d3)} mm (Tabelle ${N(t.d3)})`,
        `c) h₃ = 0,6134 · ${fmt(P)} = ${N(g.h3)} mm (Tabelle ${N(t.h3)})`,
      ];
    },
  }),

  task({
    id: 'gw38', karte: 'grundlagen', stufe: 1, familie: 'begruenden', src: MW('2.1.3'),
    title: 'Passgrössen: was muss übereinstimmen?',
    gen: () => ({ o: reihen(2) }),
    draw: () => B.bezeichnungen(),
    text: () => 'Schraube und Mutter passen nur zusammen, wenn bestimmte Grössen innerhalb der Gewindetoleranzen genau übereinstimmen. Man nennt sie Passgrössen.',
    asks: (p) => [
      wahl('a) Welche drei Grössen sind die Passgrössen?', p.o[0], 'Flankendurchmesser, Steigung, Flankenwinkel', [
        ['Kerndurchmesser, Steigung, Gewindelänge', 'Am Kern bleibt Spiel (d₃ < D₁), und die Länge spielt fürs Zusammenpassen keine Rolle.'],
        ['Nenndurchmesser, Kerndurchmesser, Gewindetiefe', 'An Spitze und Grund liegen Schraube und Mutter nicht an. Getragen wird an den Flanken.'],
        ['Flankendurchmesser, Gewindelänge, Gewindetiefe', 'Die Steigung und der Flankenwinkel fehlen. Ohne gleiche Steigung lässt sich nichts einschrauben.'],
      ]),
      wahl('b) Wo berühren sich Schraube und Mutter?', p.o[1], 'an den Flanken', [
        ['an den Spitzen und am Grund', 'Dort ist bewusst Spiel. Sonst würde das Gewinde klemmen.'],
        ['nur am Gewindegrund', 'Am Grund ist Spiel. Die Kraft geht über die Flanken.'],
        ['nur an den Spitzen', 'An den Spitzen ist Spiel. Die Kraft geht über die Flanken.'],
      ]),
    ],
    tipps: () => ['Die Kraft geht über die schrägen Flächen der Zähne.', 'Was an den Flanken passen muss: wie weit aussen sie liegen, wie schräg sie sind und wie weit sie auseinander sind.'],
    loesung: () => ['a) Flankendurchmesser d₂ = D₂, Steigung P und Flankenwinkel.', 'b) Schraube und Mutter tragen an den Flanken. An Spitze und Grund ist Spiel.'],
  }),

  task({
    id: 'gw39', karte: 'grundlagen', stufe: 1, familie: 'begruenden', src: `${MW('2.1.4')}; ${MW('2.2.14')}`,
    title: 'Gewinde herstellen: spanend oder spanlos?',
    gen: () => {
      const SP = ['Gewinde drehen', 'Gewinde schneiden mit Gewindebohrer', 'Gewinde fräsen', 'Gewinde schleifen', 'Gewinde wirbeln'];
      const LOS = ['Gewinde rollen', 'Gewinde walzen', 'Gewinde pressen', 'Gewinde spritzgiessen (Kunststoff)', 'Gewinde formen (Gewindeformer)'];
      const los = pick(LOS);
      return { los, sp: mische(5).slice(0, 3).map((i) => SP[i]), o: reihen(2) };
    },
    draw: () => B.faser(['geschnitten', 'gerollt']),
    text: () => 'Gewinde kann man spanend oder spanlos herstellen. Das Bild zeigt den Faserverlauf im Werkstoff bei zwei Verfahren (A und B).',
    asks: (p) => [
      wahl('a) Welches Verfahren ist spanlos?', p.o[0], p.los, p.sp.map((x: string) => [x, `${x}: Hier entstehen Späne. Es ist ein spanendes Verfahren.`] as [string, string])),
      wahl('b) Warum sind gerollte Schrauben (Bild B) fester?', p.o[1], 'Die Fasern laufen ununterbrochen um den Zahn', [
        ['Der Werkstoff wird beim Rollen weicher gemacht', 'Im Gegenteil: Kaltumformen verfestigt den Werkstoff.'],
        ['Die Fasern werden am Zahngrund durchtrennt', 'Das ist beim Schneiden so (Bild A) und schwächt das Gewinde.'],
        ['Das Gewinde wird beim Rollen tiefer gemacht', 'Die Tiefe ist durch die Norm gleich. Entscheidend ist der Faserverlauf.'],
      ]),
    ],
    tipps: () => ['Spanlos = der Werkstoff wird nur umgeformt, es fällt nichts ab.', 'Bei A sind die Fasern abgeschnitten, bei B folgen sie der Zahnform.'],
    loesung: (p) => [`a) ${p.los} ist spanlos. Drehen, Schneiden, Fräsen, Schleifen und Wirbeln sind spanend.`, 'b) Beim Rollen (Walzen) werden die Fasern nicht durchtrennt, sie folgen der Zahnform. Dazu verfestigt das Kaltumformen den Werkstoff. Das Gewinde hält höhere und wechselnde Lasten aus und ist billig in grosser Stückzahl.'],
    loesungsbild: () => B.faser(['geschnitten', 'gerollt'], { namen: true }),
  }),

  task({
    id: 'gw40', karte: 'grundlagen', stufe: 1, familie: 'begruenden', src: `${MW('2.1.5')}; NA S. 234; TB S. 212`,
    title: 'Drehsinn: das linke Fahrradpedal',
    gen: () => ({ o: reihen(3), d: pick([10, 12, 16, 20]) }),
    draw: () => B.pedale(),
    text: () => 'Die Pedalachse ist in die Kurbel eingeschraubt. Im Gewinde ist etwas Spiel. Der Fuss drückt nach unten, die Kurbel dreht sich. So wandert die Druckstelle rund um das Gewinde. Die Achse rollt dabei im Gewindeloch ab und dreht sich ein klein wenig. Links geschieht das spiegelverkehrt zu rechts. Was wäre, wenn beide Pedale ein Rechtsgewinde hätten?',
    asks: (p) => [
      wahl('a) Welches Problem tritt auf?', p.o[0], 'Ein Pedal dreht sich mit der Zeit los', [
        ['Beide Pedale ziehen sich immer fester an', 'Das gilt nur für das rechte Pedal. Links dreht das Abrollen die Achse im Lösesinn.'],
        ['Das Gewinde bricht sofort beim Anziehen', 'Mit dem Anziehen hat das nichts zu tun. Es geht um das langsame Drehen beim Fahren.'],
        ['Die Kurbel kann sich nicht mehr drehen', 'Die Kurbel dreht frei. Das Problem ist die Gewindeverbindung des Pedals.'],
      ]),
      wahl('b) Wie löst man es?', p.o[1], 'Links ein Linksgewinde', [
        ['Links ein Feingewinde', 'Ein Feingewinde hält besser, dreht aber im gleichen Sinn los.'],
        ['Links ein Trapezgewinde', 'Ein Trapezgewinde ist ein Bewegungsgewinde und löst das Problem nicht.'],
        ['Links ein mehrgängiges Gewinde', 'Mehrgängig heisst: grössere Steigung. Es dreht sich noch leichter los.'],
      ]),
      wahl(`c) Wie bezeichnet man ein Linksgewinde M${p.d} nach Normen-Auszug?`, p.o[2], `M${p.d}-LH`, [
        [`M${p.d}-RH`, 'RH (right hand) steht nur beim Rechtsgewinde, wenn ein Teil beide Drehsinne hat.'],
        [`M${p.d}-L`, 'Das Kurzzeichen hat zwei Buchstaben: LH für left hand.'],
        [`LM${p.d}`, 'Das Kurzzeichen steht hinter der Gewindegrösse.'],
      ]),
    ],
    tipps: () => ['Das Standardgewinde ist rechtsgängig.', 'Das Abrollen dreht die rechte Achse im Uhrzeigersinn, von aussen gesehen. Links ist es umgekehrt.', 'Auch links muss das Abrollen das Gewinde anziehen, nicht lösen.'],
    loesung: (p) => [
      'a) Das linke Pedal löst sich. Seine Achse rollt im Gewindespiel ab und dreht sich dabei gegen den Uhrzeigersinn (von aussen gesehen). Ein Rechtsgewinde geht so auf.',
      'b) Das linke Pedal bekommt ein Linksgewinde. Dann zieht das Abrollen beide Pedale fest.',
      'Dieses Abrollen heisst Präzession. Die Reibung im Pedallager ist nicht der Grund: Sie wirkt umgekehrt und würde beide Pedale eher lösen. Machine World fragt nur nach Problem und Lösung und nennt keinen Grund.',
      `c) M${p.d}-LH (Normen-Auszug S. 234: «M10-LH»). Das Tabellenbuch S. 212 schreibt ohne Bindestrich «M 30 LH». An der Prüfung gilt der Normen-Auszug.`,
      'Kennzeichnung am Teil: «LH» auf dem Schraubenkopf, bei Muttern ohne Platz Kerben am Umfang. Weitere Beispiele: Schleifscheibenbefestigung, Gasflaschen für brennbare Gase.',
    ],
    loesungsbild: () => B.pedale({ loesung: true }),
  }),

  task({
    id: 'gw41', karte: 'grundlagen', stufe: 2, familie: 'rechnen', src: `${MW('2.1.6–2.1.8')}; NA S. 236; TB S. 212`,
    title: 'Mehrgängiges Gewinde: Gangzahl und Weg',
    gen: erst({ d: 40, P: 7, n: 2, u: 5 }, () => {
      const P = pick([3, 4, 5, 6, 7, 8]), n = pick([2, 3, 4]);
      return { d: pick([24, 32, 40, 48, 60]), P, n, u: rng(2, 12, 1) };
    }),
    draw: (p) => B.gaenge(p.n, { P: `P = ${p.P}`, Ph: `Ph = ${p.P * p.n}` }),
    text: (p) => `Eine Spindel hat das Gewinde <b>Tr${p.d}×${p.P * p.n} (P${p.P})</b>. Die Mutter steht fest, die Spindel dreht sich ${p.u}-mal.`,
    asks: (p) => [
      { k: 'a) Steigung Ph', unit: 'mm', v: p.P * p.n, exakt: true },
      { k: 'b) Gangzahl n', unit: '', v: gangzahl(p.P * p.n, p.P), exakt: true },
      { k: `c) Weg der Spindel bei ${p.u} Umdrehungen`, unit: 'mm', v: p.u * p.P * p.n },
    ],
    fehler: (p) => [{ ask: 2, v: p.u * p.P, msg: 'Mit der Teilung P gerechnet. Pro Umdrehung bewegt sich die Spindel um die Steigung Ph.' }],
    tipps: () => ['Die erste Zahl nach dem × ist die Steigung Ph, in der Klammer steht die Teilung P.', 'Gangzahl n = Ph : P', 'Weg = Umdrehungen · Ph'],
    loesung: (p) => [
      `a) Ph = ${p.P * p.n} mm (Weg pro Umdrehung)`,
      `b) n = Ph : P = ${p.P * p.n} : ${p.P} = ${p.n} → ${p.n}-gängig`,
      `c) s = ${p.u} · ${p.P * p.n} mm = ${p.u * p.P * p.n} mm`,
      'Mehrgängige Gewinde braucht man für grosse Wege pro Umdrehung: Spindelpressen, Schraubverschlüsse von Gläsern (weniger als eine Umdrehung zum Schliessen).',
      'Schreibweisen: Normen-Auszug S. 236 und Machine World «Tr48×16 (P8)». Fachkunde S. 429 ohne Klammer «Tr 32 x 18 P6». Tabellenbuch S. 212 mit Ph: «M 16 x Ph 3 P 1,5». Gilt: Normen-Auszug.',
    ],
  }),

  task({
    id: 'gw42', karte: 'grundlagen', stufe: 2, familie: 'bild', src: `${MW('2.1.14')}; FK S. 429; TB S. 212–216; NA S. 236–237`,
    title: 'Gewindearten: Tabelle ergänzen',
    gen: erst({ d: 16 as 12 | 16 | 20 | 24, i: 4, r: [0, 1, 2, 3, 4], o: reihen(2) }, () => ({ d: pick([12, 16, 20, 24]) as 12 | 16 | 20 | 24, i: rng(0, 4, 1), r: mische(5), o: reihen(2) })),
    draw: (p) => B.profile(p.r.map((k: number) => zeilen(p.d)[k].art)),
    text: (p) => `Auf einer Zeichnung steht <b>${zeilen(p.d)[p.i].bez}</b>. Die Bilder A bis E zeigen fünf Gewindeprofile mit Flankenwinkel.`,
    asks: (p) => {
      const z = zeilen(p.d), r = p.r as number[], x = z[p.i];
      const andere = z.filter((_, k) => k !== p.i);
      return [
        wahl('a) Gewindeart', p.o[0], x.name, andere.slice(0, 3).map((y) => [y.name, `${y.name}: Kurzzeichen ${y.bez.replace(/[0-9×/,]+.*$/, '')}.`] as [string, string])),
        { kind: 'choice' as const, k: 'b) Welches Profil?', opts: r.map((_, k) => String.fromCharCode(65 + k)), a: r.indexOf(p.i), why: r.map((k) => (k === p.i ? undefined : `${String.fromCharCode(65 + r.indexOf(k))} ist ${z[k].name}.`)) },
        { k: 'c) Nenndurchmesser', unit: 'mm', v: x.d, exakt: true },
        { k: 'd) Flankenwinkel', unit: '°', v: x.w, exakt: true },
        { k: 'e) Steigung P', unit: 'mm', v: x.P, d: 3 },
      ];
    },
    tipps: () => ['M = metrisch 60°, Tr = Trapez 30°, S = Säge 3° + 30° = 33°, Rd = rund 30°.', 'Regelgewinde ohne Steigung in der Bezeichnung: P aus dem Tabellenbuch S. 214.', 'Rundgewinde: 1/8 heisst 8 Gänge pro Zoll, P = 25,4 mm : 8.'],
    loesung: (p) => {
      const x = zeilen(p.d)[p.i];
      return [
        `${x.bez}: ${x.name}, Nenn-⌀ ${x.d} mm, Flankenwinkel ${x.w}°, Steigung ${N(x.P, 3)} mm.`,
        x.art === 'Rd' ? `P = 25,4 mm : ${Math.round(25.4 / x.P)} = ${N(x.P, 3)} mm (Normen-Auszug S. 237: Rd 40 × 1/6 → P = 4,233 mm).` : x.art === 'M' ? `Beim Regelgewinde steht P nicht in der Bezeichnung: P = ${fmt(x.P)} mm (TB S. 214).` : 'Die Zahl nach dem × ist die Steigung.',
        'Befestigung: M (Regel und Fein). Bewegung: Tr (Spindeln), S (einseitig grosse Kraft: Pressen, Spannzangen), Rd (rauer Betrieb, Bahnkupplungen).',
        'Hinweis Sägengewinde: Fachkunde S. 429 nennt 33° (Flanken 3° und 30°). Im Tabellenbuch steht nur das Profilbild.',
      ];
    },
    loesungsbild: (p) => B.profile((p.r as number[]).map((k) => zeilen(p.d)[k].art), { namen: (p.r as number[]).map((k) => zeilen(p.d)[k].bez) }),
  }),

  task({
    id: 'gw43', karte: 'grundlagen', stufe: 2, familie: 'rechnen', src: `${MW('2.1.11')}, ${MW('2.1.14')}; TB S. 212, 216; NA S. 235`,
    title: 'Rohrgewinde G, R und Rp',
    gen: erst({ g: '3/8', o: reihen(3) }, () => ({ g: pick(Object.keys(ROHR_G)), o: reihen(3) })),
    draw: () => B.profile(['G', 'M'], { namen: ['G (Rohr)', 'M (metrisch)'] }),
    text: (p) => `An einer Armatur steht <b>G ${p.g}</b>. Tabellenbuch S. 216: Aussen-⌀ d = ${fmt(ROHR_G[p.g].d, 3)} mm, ${ROHR_G[p.g].Z} Gänge auf 25,4 mm.`,
    asks: (p) => [
      { k: 'a) Steigung P = 25,4 mm : Gänge', unit: 'mm', v: steigungAusZoll(ROHR_G[p.g].Z), d: 3 },
      { k: 'b) Flankenwinkel', unit: '°', v: 55, exakt: true },
      wahl('c) Dichtet G im Gewinde?', p.o[0], 'Nein, Dichtung nötig (zylindrisch)', [
        ['Ja, das Gewinde ist kegelig', 'Kegelig ist R (Aussengewinde, im Gewinde dichtend). G ist zylindrisch.'],
        ['Ja, wegen der feinen Steigung', 'Die Steigung macht nicht dicht. G dichtet nie im Gewinde.'],
        ['Nur mit einem Linksgewinde', 'Der Drehsinn hat mit dem Dichten nichts zu tun.'],
      ]),
      wahl('d) Welche Paarung dichtet im Gewinde?', p.o[1], 'Aussen R (kegelig), innen Rp (zylindrisch)', [
        ['Aussen G (zylindrisch), innen G (zylindrisch)', 'G auf G dichtet nicht im Gewinde. Es braucht eine Flachdichtung.'],
        ['Aussen Rp (zylindrisch), innen R (kegelig)', 'Vertauscht: R ist immer das kegelige Aussengewinde.'],
        ['Aussen G (zylindrisch), innen R (kegelig)', 'R gibt es nur als Aussengewinde.'],
      ]),
    ],
    fehler: (p) => [{ ask: 0, v: 25.4 * ROHR_G[p.g].Z, msg: 'Umgekehrt: P = 25,4 mm geteilt durch die Anzahl Gänge.' }],
    tipps: () => ['1 inch = 25,4 mm.', 'Rohrgewinde haben einen Flankenwinkel von 55° wie Whitworth.', 'G = zylindrisch, nicht dichtend. R = kegelig aussen, Rp = zylindrisch innen, dichtend.'],
    loesung: (p) => [
      `a) P = 25,4 : ${ROHR_G[p.g].Z} = ${N(steigungAusZoll(ROHR_G[p.g].Z), 3)} mm (Tabelle ${fmt(ROHR_G[p.g].P, 3)} mm)`,
      'b) 55°',
      'c) Nein. Das zylindrische Rohrgewinde G ist nicht dicht.',
      'd) Kegeliges Aussengewinde R mit zylindrischem Innengewinde Rp: selbstdichtend.',
      `Achtung: Die Zahl ${p.g} ist nicht der Aussendurchmesser in Zoll. Sie kommt von der Rohr-Nennweite. G ${p.g} hat d = ${fmt(ROHR_G[p.g].d, 3)} mm.`,
    ],
  }),

  task({
    id: 'gw44', karte: 'grundlagen', stufe: 1, familie: 'begruenden', src: `${MW('2.1.10')}, ${MW('2.1.15')}; FK S. 428`,
    title: 'Befestigungs- oder Bewegungsgewinde?',
    gen: () => ({ o: reihen(3), a: pick(['Tr', 'S', 'Rd']) as B.ProfilArt }),
    draw: (p) => B.profile(['M', p.a], { namen: ['Befestigung', 'Bewegung'] }),
    text: () => 'Eine Schraube hält von selbst im Gewinde. Die Leitspindel einer Drehmaschine lässt sich dagegen leicht drehen und wandelt die Drehung in eine Längsbewegung um.',
    asks: (p) => [
      wahl('a) Welche Aussage stimmt für Befestigungsgewinde?', p.o[0], 'Flankenwinkel grösser, Steigung kleiner', [
        ['Flankenwinkel kleiner, Steigung grösser', 'Das beschreibt das Bewegungsgewinde (z. B. Trapez 30°).'],
        ['Flankenwinkel kleiner, Steigung kleiner', 'Der Flankenwinkel ist bei M mit 60° grösser als bei Tr (30°).'],
        ['Flankenwinkel grösser, Steigung grösser', 'Die Steigung ist beim Befestigungsgewinde klein (M16: 2 mm, Tr16: 4 mm).'],
      ]),
      wahl('b) Warum hält die Schraube von selbst?', p.o[1], 'Reibkraft F_R grösser als Hangabtriebskraft F_H', [
        ['Hangabtriebskraft F_H grösser als Reibkraft F_R', 'Dann würde sich die Schraube unter Last von selbst losdrehen.'],
        ['Normalkraft F_N kleiner als Reibkraft F_R', 'F_R = μ · F_N ist immer kleiner als F_N. Verglichen wird F_H mit F_R.'],
        ['Gewichtskraft F_G kleiner als Normalkraft F_N', 'Das ist bei jeder schiefen Ebene so. Entscheidend ist F_R > F_H.'],
      ]),
      wahl('c) Wie heisst diese Eigenschaft?', p.o[2], 'Selbsthemmung', [
        ['Selbstzentrierung', 'Selbstzentrierend ist zum Beispiel ein Senkkopf.'],
        ['Selbstdichtung', 'Selbstdichtend ist das kegelige Rohrgewinde.'],
        ['Selbstsicherung', 'Eine Sicherung ist ein zusätzliches Element gegen Losdrehen.'],
      ]),
    ],
    tipps: () => ['Abgewickelt ist das Gewinde eine schiefe Ebene.', 'Kleiner Steigungswinkel → kleine Hangabtriebskraft, grosse Normalkraft → grosse Reibung.', 'Grosser Flankenwinkel → Keilwirkung → noch mehr Reibung.'],
    loesung: () => [
      'a) Befestigungsgewinde (M): grosser Flankenwinkel (60°) und kleine Steigung. Bewegungsgewinde (Tr 30°): kleiner Flankenwinkel, grössere Steigung.',
      'b) Selbsthemmung, wenn F_R > F_H. Befestigungsgewinde sind immer selbsthemmend (FK S. 428).',
      'c) Selbsthemmung. Die Leitspindel wird angetrieben, darum stört die Reibung dort nicht. Ganz ohne Selbsthemmung: Kugelgewindetrieb.',
    ],
  }),

  task({
    id: 'gw45', karte: 'grundlagen', stufe: 2, familie: 'bild', src: `${MW('2.1.13')}; NA S. 237; FK S. 429`,
    title: 'Sägengewinde: welche Flanke trägt?',
    gen: () => ({ o: reihen(2) }),
    draw: () => B.saege(),
    text: () => 'Das Sägengewinde einer Spindelpresse muss in eine Richtung eine sehr grosse Axialkraft aufnehmen. Das Bild zeigt die Spindel mit den Flanken A und B.',
    asks: (p) => [
      wahl('a) Welche Flanke muss die Hauptlast tragen?', p.o[0], 'Flanke A (3°, fast senkrecht)', [
        ['Flanke B (30°, schräg)', 'Auf der schrägen Flanke entsteht eine grosse Radialkraft, die die Mutter aufweitet.'],
        ['Beide Flanken gleich viel', 'Das Sägengewinde ist absichtlich unsymmetrisch. Es trägt nur in eine Richtung viel.'],
      ]),
      wahl('b) Warum?', p.o[1], 'Die Kraft steht fast senkrecht auf der Flanke', [
        ['Die Flanke ist länger und hat mehr Fläche', 'Beide Flanken sind fast gleich lang. Entscheidend ist der Winkel.'],
        ['Die Reibung ist an dieser Flanke kleiner', 'Die Reibung ist auf beiden Flanken gleich gross. Es geht um die Kraftrichtung.'],
        ['Der Kerndurchmesser ist auf dieser Seite grösser', 'Der Kerndurchmesser ist ringsum gleich.'],
      ]),
    ],
    tipps: () => ['Flankenwinkel 33° = 3° + 30°.', 'Je steiler die Flanke, desto weniger drückt die Kraft die Mutter radial auseinander.'],
    loesung: () => ['a) Die steile Flanke A (3°) trägt die Hauptlast.', 'b) Die Axialkraft steht fast senkrecht auf ihr. Es entsteht kaum eine Radialkraft, die Mutter wird nicht aufgeweitet. So kann das Sägengewinde einseitig sehr hohe Kräfte aufnehmen (Pressen, Spannzangen).'],
    loesungsbild: () => B.saege({ loesung: true }),
  }),

  task({
    id: 'gw46', karte: 'grundlagen', stufe: 2, familie: 'begruenden', src: `${MW('2.1.9')}, ${MW('2.1.17')}; TB S. 214; NA Tab. 234/1`,
    title: 'Regelgewinde M10 und Feingewinde M10×1,25',
    gen: erst({ k: 1, o: reihen(4) }, () => ({ k: rng(0, FEIN_MASSE.length - 1, 1), o: reihen(4) })),
    draw: (p) => B.regelFein({ regel: `M${FEIN_MASSE[p.k][0]}`, fein: `M${FEIN_MASSE[p.k][0]}×${fmt(FEIN_MASSE[p.k][1])}` }),
    text: (p) => {
      const [d, P, , d3] = FEIN_MASSE[p.k];
      return `Vergleiche das Feingewinde M${d}×${fmt(P)} (d₃ = ${fmt(d3, 3)} mm, NA Tab. 234/1) mit dem Regelgewinde M${d} (P = ${fmt(REGEL_MASSE[d].P)} mm, d₃ = ${N(REGEL_MASSE[d].d3)} mm, TB S. 214). Wie ist es beim Feingewinde?`;
    },
    asks: (p) => {
      const g3 = (k: string, o: number[], r: 'kleiner' | 'gleich' | 'grösser', why: string) =>
        wahl(k, o.filter((i) => i < 3), r, (['kleiner', 'gleich', 'grösser'] as const).filter((x) => x !== r).map((x) => [x, why] as [string, string]));
      return [
        g3('a) Kerndurchmesser', p.o[0], 'grösser', 'Bei kleinerer Steigung ist das Gewinde weniger tief. Der Kern bleibt dicker.'),
        g3('b) Steigungswinkel', p.o[1], 'kleiner', 'tan α = P : (π · d₂): kleineres P, fast gleiches d₂ → kleinerer Winkel.'),
        g3('c) Selbsthemmung', p.o[2], 'grösser', 'Kleinerer Steigungswinkel → kleinere Hangabtriebskraft → bessere Selbsthemmung.'),
        g3('d) Flankenwinkel', p.o[3], 'gleich', 'Beide sind metrische ISO-Gewinde mit 60°.'),
      ];
    },
    tipps: () => ['Feingewinde: gleicher Nenndurchmesser, gleicher Flankenwinkel, kleinere Steigung (MW S. 15).', 'Kleinere Steigung = kleinere Gewindetiefe.'],
    loesung: (p) => {
      const [d, P, d2f, d3] = FEIN_MASSE[p.k], r = REGEL_MASSE[d];
      return [
        `Nenn-⌀ gleich (${d} mm), Flankenwinkel gleich (60°).`,
        `a) Kern-⌀: ${fmt(d3, 3)} mm statt ${N(r.d3)} mm → grösser. Die Schraube ist im Kern stärker.`,
        `b) α: ${N(steigungsWinkel(P, d2f))}° statt ${N(steigungsWinkel(r.P, r.d2))}° → kleiner.`,
        'c) Selbsthemmung grösser, Gewindetiefe kleiner, Feineinstellung besser. Einsatz: dünnwandige Teile, Einstellschrauben, Messschrauben.',
      ];
    },
  }),

  task({
    id: 'gw47', karte: 'bemassen', stufe: 2, familie: 'rechnen', src: `${MW('2.1.18')}; TB S. 214`,
    title: 'Gewindesackloch M24×33/46 lesen',
    gen: erst({ d: 24, b: 33, t: 46, o: reihen(1) }, () => {
      const d = pick([8, 10, 12, 16, 20, 24]), b = Math.round(d * pick([1, 1.25, 1.5])), t = b + Math.round(REGEL_TB[d].P * 4 + 2);
      return { d, b, t, o: reihen(1) };
    }),
    draw: (p) => innengewinde({ m: `M${p.d}`, b: String(p.b), t: String(p.t) }),
    text: (p) => `In einer Bauteilbeschreibung steht «Gewindesackloch <b>M${p.d}×${p.b}/${p.t}</b>».`,
    asks: (p) => [
      { k: 'a) Kernlochbohrer (TB S. 214)', unit: 'mm', v: REGEL_TB[p.d].bohrer },
      { k: 'b) nutzbare Gewindetiefe', unit: 'mm', v: p.b, exakt: true },
      { k: 'c) Bohrlochtiefe (ohne Spitze)', unit: 'mm', v: p.t, exakt: true },
      wahl('d) Was steht auf der Zeichnung für ein Durchgangsgewinde?', p.o[0], `nur M${p.d}`, [
        [`M${p.d}×${p.b}`, `Durchgangsgewinde gehen durch das ganze Teil. Eine Tiefe braucht es nicht. ×${p.b} könnte man mit der Steigung eines Feingewindes verwechseln.`],
        [`M${p.d}/${p.t}`, 'Eine Bohrtiefe gibt es nur beim Grundloch.'],
        [`⌀${fmt(REGEL_TB[p.d].bohrer)}`, 'Das ist nur das Kernloch. Das Gewinde wird mit M… bemasst.'],
      ]),
    ],
    tipps: () => ['Die erste Zahl nach dem × ist die Gewindetiefe, nach dem Schrägstrich kommt die Bohrtiefe.', 'Kernloch = d − P, gerundet auf den Bohrer aus der Tabelle.'],
    loesung: (p) => [
      `a) Kernloch ⌀${fmt(REGEL_TB[p.d].bohrer)} mm (M${p.d}: P = ${fmt(REGEL_TB[p.d].P)} mm)`,
      `b) Gewindetiefe ${p.b} mm, c) Bohrtiefe ${p.t} mm (zylindrischer Teil, die 120°-Spitze kommt dazu).`,
      `d) Durchgangsgewinde: nur M${p.d}.`,
      'Achtung: Die Kurzform «M24×33/46» ist eine Schreibweise für Texte und Stücklisten. Auf der Zeichnung stehen Gewindetiefe und Bohrtiefe als eigene Masse (siehe Karte «Bemassen und berechnen»).',
    ],
  }),
];
