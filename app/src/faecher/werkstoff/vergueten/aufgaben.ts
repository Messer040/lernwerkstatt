// Aufgaben zum Kapitel Vergüten und Oberflächenhärten (nach Buch 1–11 und eigene Aufgaben).
import { task, type Fehler, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import * as B from '../bilder';
import { ANLASS, anlassFuer, buch, GROESSE, hoechsteT, kalt, KALT, pos, STAEHLE, wahl, wert, type Groesse, type Stahl } from '../daten';

const SRC = 'nach Buch Aufgabe';
const weit = (richtig: number, fe: Fehler[], rel = 0.06) => fe.filter((x) => Math.abs(x.v - richtig) > Math.abs(richtig) * rel);
const ts = () => rng(450, 700, 25);

export const AUFGABEN: Task[] = [
  // ------------------------------------------------------------ Vergüten
  task({
    id: 'v1', karte: 'vergueten', stufe: 1, familie: 'begruenden', src: `${SRC} 1`,
    title: 'Ziel des Vergütens',
    gen: () => ({ p: pos() }),
    draw: () => B.verlauf('vergueten'),
    text: () => 'Welche Eigenschaften soll ein Stahlteil durch das Vergüten bekommen?',
    asks: (p) => [wahl('Eigenschaften', [
      'hohe Festigkeit, hohe Streckgrenze und genügend Zähigkeit',
      'grösste Härte an der Oberfläche, weicher Kern',
      'weiches, gut spanbares Gefüge',
      'feines Korn ohne Härtesteigerung',
    ], [
      '', 'Harter Rand und zäher Kern: Das ist Einsatz- oder Randschichthärten.', 'Das ist Weichglühen.', 'Das ist Normalglühen.',
    ], p.p % 4)],
    tipps: () => ['Vergütete Teile sind z. B. Wellen und Schrauben mit hoher Last.', 'Sie müssen viel tragen und dürfen nicht brechen.', 'Festigkeit + Zähigkeit.'],
    loesung: () => ['Hohe Festigkeit und hohe Streckgrenze, dazu ausreichende Zähigkeit.'],
  }),

  task({
    id: 'v2', karte: 'vergueten', stufe: 1, familie: 'begruenden', src: `${SRC} 2`,
    title: 'Vergüten oder Härten?',
    gen: () => ({ p: pos() }),
    draw: () => B.verlauf('vergueten'),
    text: () => 'Vergüten besteht aus Härten und anschliessendem Anlassen. Worin unterscheidet es sich vom Härten mit Anlassen?',
    asks: (p) => [wahl('Unterschied', [
      'Die Anlasstemperatur ist viel höher (ca. 450–700 °C statt ca. 100–300 °C).',
      'Beim Vergüten wird nicht abgeschreckt.',
      'Beim Vergüten ist die Härtetemperatur viel höher.',
      'Beim Vergüten wird Kohlenstoff in den Rand gebracht.',
    ], [
      '', 'Doch, Vergüten beginnt mit einem normalen Härten mit Abschrecken.', 'Die Härtetemperatur ist gleich, rund 40 °C über GSK.', 'Das ist Aufkohlen beim Einsatzhärten.',
    ], p.p % 4)],
    tipps: () => ['Vergleiche die Höhe des Buckels am Schluss.', 'Höher anlassen = mehr Zähigkeit, weniger Härte.', 'Vergüten: Anlassen bei 450 °C bis 700 °C.'],
    loesung: () => ['Vergüten = Härten + Anlassen bei hoher Temperatur (ca. 450–700 °C).', 'Härten: Anlassen nur bei ca. 100–300 °C, damit die Härte bleibt.'],
  }),

  task({
    id: 'v3', karte: 'schaubild', stufe: 2, familie: 'bild', src: `${SRC} 4`,
    title: 'Streckgrenze aus dem Vergütungsschaubild',
    gen: buch<{ s: Stahl; t: number; g: Groesse }>({ s: '34Cr4', t: 550, g: 're' }, () => ({ s: pick(STAEHLE), t: ts(), g: pick(['rm', 're', 'a'] as Groesse[]) })),
    draw: (p) => B.schaubild(p.s),
    text: (p) => `Ein Werkstück aus ${p.s} wird beim Vergüten auf ${l(`${p.t} °C`)} angelassen. Lies die ${GROESSE[p.g].name} ${GROESSE[p.g].zeichen} ab.`,
    asks: (p) => [{ k: GROESSE[p.g].zeichen, unit: GROESSE[p.g].unit, v: wert(p.s, p.g, p.t), tol: p.g === 'a' ? 0.08 : 0.04 }],
    fehler: (p) => {
      const r = wert(p.s, p.g, p.t);
      if (p.g === 'a') return [];
      const anders: Groesse = p.g === 're' ? 'rm' : 're';
      return weit(r, [{ ask: 0, v: wert(p.s, anders, p.t), msg: `Das ist ${GROESSE[anders].zeichen}. Gesucht ist ${GROESSE[p.g].zeichen} (${p.g === 're' ? 'gestrichelte' : 'ausgezogene'} Linie).` }]);
    },
    tipps: (p) => [`Suche ${p.t} °C unten auf der Achse.`, 'Geh senkrecht hoch bis zur richtigen Kurve.', p.g === 'a' ? 'A liest du rechts auf der Achse in % ab.' : 'Lies links in N/mm² ab.'],
    loesung: (p) => [`Bei ${p.t} °C: ${GROESSE[p.g].zeichen} ≈ ${fmt(wert(p.s, p.g, p.t))} ${GROESSE[p.g].unit}.`, 'Abgelesene Werte dürfen etwas abweichen.'],
    loesungsbild: (p) => B.schaubild(p.s, { t: p.t }),
  }),

  task({
    id: 'v4', karte: 'schaubild', stufe: 2, familie: 'umgekehrt',
    title: 'Mindest-Streckgrenze gegeben',
    gen: () => {
      const s = pick(STAEHLE), t = rng(475, 675, 25);
      return { s, t, min: wert(s, 're', t) };
    },
    draw: (p) => B.schaubild(p.s),
    text: (p) => `Ein Bolzen aus ${p.s} braucht mindestens ${f(`R_e = ${p.min} N/mm²`)}. Er soll möglichst zäh sein. Auf welche Anlasstemperatur lässt du höchstens an?`,
    asks: (p) => [{ k: 'ϑ_A', unit: '°C', v: hoechsteT(p.s, 're', p.min), tol: 0.04 }],
    fehler: (p) => weit(hoechsteT(p.s, 're', p.min), [{ ask: 0, v: hoechsteT(p.s, 'rm', p.min), msg: 'Du hast die Kurve R_m genommen. Gesucht ist die gestrichelte Kurve R_e.' }]),
    tipps: () => ['Suche den Wert links auf der Achse.', 'Geh waagrecht bis zur gestrichelten Kurve R_e.', 'Geh senkrecht hinunter. Höher anlassen gäbe zu wenig R_e.'],
    loesung: (p) => [`R_e = ${p.min} N/mm² erreicht ${p.s} bei ca. ${hoechsteT(p.s, 're', p.min)} °C.`, 'Höhere Anlasstemperatur: R_e zu klein. Tiefere: R_e grösser, aber weniger zäh.'],
    loesungsbild: (p) => B.schaubild(p.s, { t: hoechsteT(p.s, 're', p.min) }),
  }),

  task({
    id: 'v5', karte: 'schaubild', stufe: 1, familie: 'waswaere',
    title: 'Höher anlassen: was ändert sich?',
    gen: () => ({ s: pick(STAEHLE), p: pos() }),
    draw: (p) => B.schaubild(p.s),
    text: (p) => `Ein Teil aus ${p.s} wird statt bei 500 °C bei 650 °C angelassen. Wie ändern sich die Werte?`,
    asks: (p) => [wahl('Änderung', [
      'R_m und R_e sinken, die Bruchdehnung A steigt.',
      'R_m und R_e steigen, A sinkt.',
      'Alle drei Werte steigen.',
      'R_m sinkt, R_e und A bleiben gleich.',
    ], [
      '', 'Umgekehrt: Höher anlassen macht weicher und zäher.', 'Mehr Festigkeit und mehr Dehnung zugleich gibt es durch höheres Anlassen nicht.', 'Im Schaubild fallen beide Festigkeitskurven.',
    ], p.p % 4)],
    tipps: () => ['Schau, in welche Richtung die Kurven laufen.', 'Festigkeitskurven fallen nach rechts.', 'A steigt nach rechts.'],
    loesung: (p) => [`${p.s} bei 500 °C: R_m ≈ ${wert(p.s, 'rm', 500)}, R_e ≈ ${wert(p.s, 're', 500)} N/mm², A ≈ ${fmt(wert(p.s, 'a', 500))} %.`, `Bei 650 °C: R_m ≈ ${wert(p.s, 'rm', 650)}, R_e ≈ ${wert(p.s, 're', 650)} N/mm², A ≈ ${fmt(wert(p.s, 'a', 650))} %.`],
  }),

  task({
    id: 'v6', karte: 'schaubild', stufe: 3, familie: 'kette',
    title: 'Zugstange: zulässige Kraft bis zur Streckgrenze',
    gen: () => ({ s: pick(STAEHLE), t: ts(), d: pick([12, 16, 20, 24]) }),
    draw: (p) => B.schaubild(p.s),
    text: (p) => `Eine Zugstange aus ${p.s} (Durchmesser ${l(`d = ${p.d} mm`)}) wird auf ${p.t} °C angelassen. a) Lies R_e ab. b) Welche Zugkraft F hält sie, bis sie zu fliessen beginnt?`,
    asks: (p) => {
      const re = wert(p.s, 're', p.t), S = (Math.PI * p.d * p.d) / 4;
      return [{ k: 'a) R_e', unit: 'N/mm²', v: re, tol: 0.04 }, { k: 'b) F', unit: 'kN', v: (re * S) / 1000, tol: 0.05 }];
    },
    fehler: (p) => {
      const re = wert(p.s, 're', p.t), S = (Math.PI * p.d * p.d) / 4;
      return weit((re * S) / 1000, [
        { ask: 1, v: (re * Math.PI * p.d * p.d) / 1000, msg: 'Fläche falsch: S = π · d² : 4, nicht π · d².' },
        { ask: 1, v: (wert(p.s, 'rm', p.t) * S) / 1000, msg: 'Du hast R_m genommen. Fliessen beginnt bei R_e.' },
      ]);
    },
    tipps: () => ['R_e aus dem Schaubild.', 'Querschnitt S = π · d² : 4.', 'F = R_e · S, dann durch 1000 für kN.'],
    loesung: (p) => {
      const re = wert(p.s, 're', p.t), S = (Math.PI * p.d * p.d) / 4;
      return [`a) R_e ≈ ${re} N/mm²`, eq(`S = π · (${p.d} mm)² : 4 = ${fmt(S, 1)} mm²`), eq(`F = R_e · S = ${re} N/mm² · ${fmt(S, 1)} mm² = ${fmt(re * S, 0)} N ≈ ${fmt((re * S) / 1000)} kN`)];
    },
  }),

  task({
    id: 'v7', karte: 'schaubild', stufe: 2, familie: 'fehler',
    title: 'Fehler finden: falsche Kurve abgelesen',
    gen: () => ({ s: pick(STAEHLE), t: rng(500, 650, 50), p: pos() }),
    draw: (p) => B.schaubild(p.s, { t: p.t }),
    text: (p) => `Eine Kollegin liest für ${p.s} bei ${p.t} °C ab: «R_e = ${wert(p.s, 'rm', p.t)} N/mm²». Was ist falsch?`,
    asks: (p) => [wahl('Fehler', [
      'Sie hat die Kurve R_m abgelesen statt R_e.',
      'Sie hat die Bruchdehnung abgelesen.',
      'Sie hat bei der falschen Temperatur abgelesen.',
      'Es ist alles richtig.',
    ], [
      '', `Die Bruchdehnung liegt bei ca. ${fmt(wert(p.s, 'a', p.t))} %, nicht bei mehreren hundert.`, 'Die blaue Linie steht bei der richtigen Temperatur.', `R_e ist kleiner: ca. ${wert(p.s, 're', p.t)} N/mm².`,
    ], p.p % 4)],
    tipps: () => ['Welche Kurve ist ausgezogen, welche gestrichelt?', 'R_e liegt immer unter R_m.', 'R_m ausgezogen, R_e gestrichelt.'],
    loesung: (p) => [`Abgelesen wurde R_m ≈ ${wert(p.s, 'rm', p.t)} N/mm².`, `Richtig: R_e ≈ ${wert(p.s, 're', p.t)} N/mm² (gestrichelte Kurve).`],
  }),

  // ------------------------------------------------------------ Tabelle Kaltarbeitsstähle
  task({
    id: 'v8', karte: 'tabelle', stufe: 2, familie: 'rechnen', src: `${SRC} 11`,
    title: 'Härtebedingungen für einen Hammer',
    gen: buch<{ st: string; min: number; p: number }>({ st: 'C80U', min: 60, p: 1 }, () => {
      const k = pick(KALT);
      const moeglich = [...new Set(k.hrc.slice(1))].filter((h) => h > 50);
      return { st: k.name, min: pick(moeglich), p: pos() };
    }),
    draw: (p) => B.tabelle(p.st),
    text: (p) => `Ein Hammer aus ${p.st} soll nach dem Anlassen mindestens ${p.min} HRC haben. Er soll möglichst zäh sein. Ermittle die Härtebedingungen.`,
    asks: (p) => {
      const k = kalt(p.st);
      const andere = KALT.filter((x) => x.name !== p.st && `${x.von}…${x.bis}` !== `${k.von}…${k.bis}`).slice(0, 3);
      return [
        wahl('a) Härtetemperatur', [`${k.von}…${k.bis} °C`, ...andere.map((x) => `${x.von}…${x.bis} °C`)], ['', ...andere.map((x) => `Das gilt für ${x.name}.`)], p.p % 4),
        wahl('b) Abschreckmittel', ['Wasser', 'Öl', 'bewegte Luft'], ['', 'Unlegierte Werkzeugstähle brauchen schroffes Abschrecken in Wasser.', 'Luft ist viel zu mild für unlegierten Stahl.'], p.p % 3),
        { k: 'c) Anlasstemperatur', unit: '°C', v: anlassFuer(k, p.min), tol: 0.02 },
      ];
    },
    fehler: (p) => {
      const k = kalt(p.st), r = anlassFuer(k, p.min);
      return ANLASS.filter((t) => t > 0 && t !== r).map((t) => ({
        ask: 2, v: t,
        msg: t > r ? `Bei ${t} °C hat ${p.st} nur noch ${k.hrc[ANLASS.indexOf(t)]} HRC. Zu wenig.` : `Bei ${t} °C ist die Härte gross genug, aber der Hammer ist spröder. Nimm die höchste Temperatur, die noch reicht.`,
      }));
    },
    tipps: (p) => [`Suche die Zeile ${p.st} in der Tabelle.`, 'Härtetemperatur und Mittel stehen links.', `Geh rechts zur höchsten Anlasstemperatur mit mindestens ${p.min} HRC.`],
    loesung: (p) => {
      const k = kalt(p.st), t = anlassFuer(k, p.min);
      return [`Härten bei ${k.von}…${k.bis} °C, abschrecken in ${k.mittel}.`, `Anlassen auf ${t} °C: ${k.hrc[ANLASS.indexOf(t)]} HRC ≥ ${p.min} HRC.`];
    },
  }),

  task({
    id: 'v9', karte: 'tabelle', stufe: 1, familie: 'rechnen',
    title: 'Härte nach dem Anlassen ablesen',
    gen: () => ({ st: pick(KALT).name, i: pick([0, 1, 2, 3]) }),
    draw: (p) => B.tabelle(p.st),
    text: (p) => `Ein Meissel aus ${p.st} wird gehärtet${p.i === 0 ? ' und nicht angelassen' : ` und bei ${ANLASS[p.i]} °C angelassen`}. Welche Oberflächenhärte hat er?`,
    asks: (p) => [{ k: 'Härte', unit: 'HRC', v: kalt(p.st).hrc[p.i], tol: 0.01 }],
    tipps: (p) => [`Zeile ${p.st}.`, p.i === 0 ? 'Spalte «nach Härten».' : `Spalte «${ANLASS[p.i]} °C».`, 'Wert ablesen.'],
    loesung: (p) => [`${kalt(p.st).hrc[p.i]} HRC.`],
  }),

  task({
    id: 'v10', karte: 'tabelle', stufe: 2, familie: 'waswaere',
    title: 'Zu heiss angelassen',
    gen: () => ({ st: pick(KALT).name }),
    draw: (p) => B.tabelle(p.st),
    text: (p) => `Ein Teil aus ${p.st} sollte bei 200 °C angelassen werden. Der Ofen war falsch eingestellt: 300 °C. Um wie viel HRC ist das Teil weicher?`,
    asks: (p) => [{ k: 'Δ', unit: 'HRC', v: kalt(p.st).hrc[2] - kalt(p.st).hrc[3], tol: 0.01 }],
    fehler: (p) => {
      const k = kalt(p.st), r = k.hrc[2] - k.hrc[3];
      return weit(r, [{ ask: 0, v: k.hrc[0] - k.hrc[3], msg: 'Du hast mit dem Wert nach dem Härten verglichen. Vergleiche 200 °C mit 300 °C.' }], 0.1);
    },
    tipps: () => ['Lies die Härte bei 200 °C und bei 300 °C.', 'Bilde die Differenz.', 'Δ = HRC(200 °C) − HRC(300 °C)'],
    loesung: (p) => { const k = kalt(p.st); return [eq(`Δ = ${k.hrc[2]} HRC − ${k.hrc[3]} HRC = ${k.hrc[2] - k.hrc[3]} HRC`), 'Höher anlassen: weicher, aber zäher.']; },
  }),

  // ------------------------------------------------------------ Randschicht, Einsatz, Nitrieren
  task({
    id: 'v11', karte: 'rand', stufe: 1, familie: 'bild', src: `${SRC} 5`,
    title: 'Flammhärten: Teile benennen',
    gen: () => ({ n: pick([1, 2, 3, 4]), p: pos() }),
    draw: () => B.flamm(),
    text: (p) => `Eine Führungsbahn wird randschichtgehärtet. Was ist Nummer ${p.n}?`,
    asks: (p) => {
      const r = B.FLAMM_TEILE[p.n - 1];
      const andere = B.FLAMM_TEILE.filter((x) => x !== r);
      const why: Record<string, string> = {
        Brenner: 'Der Brenner ist vorne in Fahrtrichtung. Er erwärmt die Oberfläche.',
        Wasserbrause: 'Die Brause folgt hinter dem Brenner. Sie schreckt ab.',
        'gehärtete Randschicht': 'Die gehärtete Schicht liegt hinten, wo schon abgeschreckt wurde.',
        'glühende Randzone': 'Die glühende Zone liegt direkt unter den Flammen.',
      };
      return [wahl(`Nummer ${p.n}`, [r, ...andere], ['', ...andere.map((x) => why[x])], p.p % 4)];
    },
    tipps: () => ['Der Brennerkopf fährt nach rechts.', 'Vorne erwärmen, gleich dahinter abschrecken.', 'Was schon vorbei ist, ist gehärtet.'],
    loesung: () => B.FLAMM_TEILE.map((t, i) => `${i + 1}) ${t}`),
  }),

  task({
    id: 'v12', karte: 'rand', stufe: 1, familie: 'begruenden', src: `${SRC} 5`,
    title: 'Wie funktioniert Randschichthärten?',
    gen: () => ({ p: pos() }),
    text: () => 'Wie wird beim Randschichthärten nur die Oberfläche hart?',
    asks: (p) => [wahl('Ablauf', [
      'Eine dünne Aussenschicht wird rasch stark erwärmt und sofort abgeschreckt. Der Kern bleibt kalt.',
      'Kohlenstoff wird in den Rand eingebracht, dann wird gehärtet.',
      'Stickstoff bildet im Rand harte Nitride.',
      'Das ganze Teil wird erwärmt und nur der Rand angelassen.',
    ], [
      '', 'Das ist Einsatzhärten (Aufkohlen).', 'Das ist Nitrieren.', 'Dann würde das ganze Teil hart. Anlassen macht nicht hart.',
    ], p.p % 4)],
    tipps: () => ['Der Stahl muss schon genug Kohlenstoff haben.', 'Die Wärme darf nicht tief eindringen.', 'Schnell erwärmen, sofort abschrecken.'],
    loesung: () => ['Rasche, starke Wärmezufuhr an der Oberfläche, gleich danach abschrecken.', 'Wärmequellen: Flamme, Induktion oder Tauchen in ein Warmbad.'],
  }),

  task({
    id: 'v13', karte: 'rand', stufe: 1, familie: 'begruenden', src: `${SRC} 6`,
    title: 'Einsatzstahl härtbar machen',
    gen: () => ({ p: pos() }),
    text: () => 'Einsatzstähle haben nur 0,1 bis 0,2 % Kohlenstoff. Wie wird ihre Randschicht härtbar?',
    asks: (p) => [wahl('Verfahren', [
      'Durch Aufkohlen: Kohlenstoff diffundiert in die Randzone.',
      'Durch Nitrieren: Stickstoff bildet Nitride.',
      'Durch Normalglühen: das Korn wird fein.',
      'Durch Abschrecken in Wasser statt Öl.',
    ], [
      '', 'Nitrieren härtet ohne Abschrecken über Nitride. Mit Einsatzhärten ist Aufkohlen gemeint.', 'Feines Korn macht nicht härtbar.', 'Ohne genug Kohlenstoff bildet sich kein harter Martensit, egal wie schnell.',
    ], p.p % 4)],
    tipps: () => ['Was fehlt dem Stahl zum Härten?', 'Unter ca. 0,3 % C wird Stahl kaum hart.', 'Mehr Kohlenstoff in den Rand bringen.'],
    loesung: () => ['Aufkohlen: Kohlenstoff diffundiert in die Randzone und lagert sich ins Kristallgitter ein.', 'Danach härten: harte Randzone, zäher Kern.'],
  }),

  task({
    id: 'v14', karte: 'rand', stufe: 1, familie: 'umgekehrt', src: `${SRC} 7`,
    title: 'Aufkohlungsverfahren zuordnen',
    gen: () => ({ i: pick([0, 1, 2]), p: pos() }),
    text: (p) => `Ein Werkstück wird ${['in einer Kiste mit Koks-Kohle-Packung im Glühofen', 'in einem kohlenstoffabgebenden Salzbad', 'in einem Ofen mit kohlenstoffhaltigem Gas'][p.i]} aufgekohlt. Wie heisst das Verfahren?`,
    asks: (p) => {
      const n = ['Pulveraufkohlen (festes Einsatzmittel)', 'Salzbadaufkohlen (flüssiges Einsatzmittel)', 'Gasaufkohlen (gasförmiges Einsatzmittel)', 'Nitrieren (Stickstoff)'];
      const r = n[p.i];
      const andere = n.filter((x) => x !== r);
      return [wahl('Verfahren', [r, ...andere], ['', ...andere.map((x) => (x.startsWith('Nitrieren') ? 'Beim Nitrieren geht Stickstoff in den Rand, kein Kohlenstoff.' : 'Das Einsatzmittel passt nicht: fest, flüssig oder gasförmig?'))], p.p % 4)];
    },
    tipps: () => ['In welchem Zustand ist das Einsatzmittel?', 'Koks = fest, Salzbad = flüssig, Ofenatmosphäre = Gas.', 'Der Name sagt den Zustand.'],
    loesung: (p) => [['Pulveraufkohlen: festes Einsatzmittel.', 'Salzbadaufkohlen: flüssiges Einsatzmittel.', 'Gasaufkohlen: gasförmiges Einsatzmittel.'][p.i]],
  }),

  task({
    id: 'v15', karte: 'rand', stufe: 2, familie: 'bild', src: `${SRC} 8`,
    title: 'Einsatz-Härteverfahren erkennen',
    gen: () => ({ a: pick(['direkt', 'einfach', 'isotherm'] as const), p: pos() }),
    draw: (p) => B.verlauf(p.a, { ohneTitel: true }),
    text: () => 'Welches Einsatz-Härteverfahren zeigt der Temperaturverlauf?',
    asks: (p) => {
      const n = { direkt: 'Direkthärten', einfach: 'Einfachhärten', isotherm: 'Härten nach isothermischer Umwandlung' } as const;
      const why = {
        direkt: 'Direkthärten: aus der Aufkohlungswärme direkt abschrecken, ohne Zwischenabkühlen.',
        einfach: 'Einfachhärten: nach dem Aufkohlen ganz abkühlen, dann neu erwärmen und härten.',
        isotherm: 'Isotherm: nach dem Aufkohlen in einem Salzbad halten, dann härten.',
      };
      const andere = (Object.keys(n) as (keyof typeof n)[]).filter((x) => x !== p.a);
      return [wahl('Verfahren', [n[p.a], ...andere.map((x) => n[x]), 'Vergüten'], ['', ...andere.map((x) => why[x]), 'Beim Vergüten gibt es kein Aufkohlen. Es wird hoch angelassen.'], p.p % 4)];
    },
    tipps: () => ['Was passiert zwischen Aufkohlen und Abschrecken?', 'Kühlt das Teil ganz ab? Bleibt es auf einer Zwischenstufe?', 'Direkt: kein Umweg. Einfach: ganz abkühlen. Isotherm: waagrechte Stufe im Salzbad.'],
    loesung: (p) => [{ direkt: 'Direkthärten: aus der Aufkohlungswärme abschrecken.', einfach: 'Einfachhärten: abkühlen, wieder erwärmen, abschrecken.', isotherm: 'Härten nach isothermischer Umwandlung im Warmbad (Salzbad).' }[p.a], 'Danach immer anlassen.'],
  }),

  task({
    id: 'v16', karte: 'rand', stufe: 1, familie: 'begruenden', src: `${SRC} 9`,
    title: 'Was ist Nitrieren?',
    gen: () => ({ p: pos() }),
    text: () => 'Was passiert beim Nitrieren?',
    asks: (p) => [wahl('Nitrieren', [
      'Stickstoff diffundiert in die Randzone und bildet sehr harte Nitride.',
      'Kohlenstoff diffundiert in die Randzone, danach wird abgeschreckt.',
      'Die Randzone wird mit der Flamme erwärmt und abgeschreckt.',
      'Das Teil wird über GSK geglüht und langsam abgekühlt.',
    ], ['', 'Das ist Aufkohlen.', 'Das ist Flammhärten (Randschichthärten).', 'Das ist Normalglühen.'], p.p % 4)],
    tipps: () => ['«Nitr-» kommt von Nitrogenium.', 'Nitrogenium = Stickstoff.', 'Stickstoffverbindungen heissen Nitride.'],
    loesung: () => ['Anreichern der Randzone mit Stickstoff.', 'Der Stickstoff bildet sehr harte Nitride (Stickstoffverbindungen).'],
  }),

  task({
    id: 'v17', karte: 'rand', stufe: 2, familie: 'waswaere', src: `${SRC} 10`,
    title: 'Nitrierschicht unter Wärme und Druck',
    gen: () => ({ t: pick([200, 300, 400, 450]), p: pos() }),
    text: (p) => `Ein nitriertes Teil läuft in einer Maschine und wird ${v(`${p.t} °C`)} warm. Was passiert mit der Härte der Nitrierschicht?`,
    asks: (p) => [wahl('Härte', [
      'Sie bleibt erhalten (bis rund 500 °C).',
      'Sie fällt stark ab, wie bei zu hohem Anlassen.',
      'Sie steigt weiter an.',
      'Die Schicht löst sich sofort auf.',
    ], [
      '', 'Nitride sind sehr wärmebeständig. Erst über ca. 500 °C sinkt die Härte.', 'Wärme macht eine Härteschicht nicht härter.', 'Die Gefahr ist Abplatzen bei hoher Flächenpressung, nicht Wärme.',
    ], p.p % 4)],
    tipps: () => ['Nitrierschichten sind wärmebeständig.', 'Grenze: ca. 500 °C.', 'Unter 500 °C bleibt die Härte.'],
    loesung: () => ['Die Härte bleibt bis rund 500 °C erhalten.', 'Nachteil: geringe Verklammerung mit dem Grundwerkstoff. Bei hoher Flächenpressung kann die Schicht abplatzen.'],
  }),

  task({
    id: 'v18', karte: 'rand', stufe: 3, familie: 'umgekehrt',
    title: 'Welche Wärmebehandlung passt?',
    gen: () => ({ i: pick([0, 1, 2, 3]), p: pos() }),
    text: (p) => [
      'Eine lange Führungsbahn aus C45 soll nur an der Oberfläche hart werden. Das Bett darf sich nicht verziehen.',
      'Ein Zahnrad aus dem Einsatzstahl 16MnCr5 braucht harte Zahnflanken und einen zähen Kern.',
      'Eine Antriebswelle aus 34Cr4 braucht hohe Festigkeit und hohe Zähigkeit im ganzen Querschnitt.',
      'Ein Hammerkopf aus C80U soll sehr hart sein (mindestens 60 HRC).',
    ][p.i] + ' Welches Verfahren wählst du?',
    asks: (p) => {
      const n = ['Randschichthärten', 'Einsatzhärten', 'Vergüten', 'Härten und tief anlassen'];
      const why = [
        'Randschichthärten: nur die Oberfläche eines härtbaren Stahls wird erwärmt und abgeschreckt.',
        'Einsatzhärten: für Stähle mit wenig C. Erst aufkohlen, dann härten.',
        'Vergüten: Härten und hoch anlassen gibt Festigkeit und Zähigkeit im ganzen Teil.',
        'Härten und tief anlassen (100–300 °C) gibt die grösste Härte im ganzen Teil.',
      ];
      const r = n[p.i];
      const idx = [0, 1, 2, 3].filter((x) => x !== p.i);
      return [wahl('Verfahren', [r, ...idx.map((x) => n[x])], ['', ...idx.map((x) => why[x])], p.p % 4)];
    },
    tipps: () => ['Wie viel Kohlenstoff hat der Stahl?', 'Soll nur die Oberfläche oder das ganze Teil behandelt werden?', 'Festigkeit + Zähigkeit = Vergüten. Wenig C + harter Rand = Einsatzhärten.'],
    loesung: (p) => [['Randschichthärten: C45 ist härtbar, nur der Rand wird heiss.', 'Einsatzhärten: 16MnCr5 hat wenig C. Aufkohlen, härten, anlassen.', 'Vergüten: härten und bei 450–700 °C anlassen.', 'Härten bei 780…820 °C in Wasser, anlassen bei 200 °C.'][p.i]],
  }),

  task({
    id: 'v19', karte: 'rand', stufe: 2, familie: 'fehler',
    title: 'Fehler finden: Oberflächenhärten',
    gen: () => ({ p: pos() }),
    text: () => 'Welche Aussage ist falsch?',
    asks: (p) => [wahl('Falsch', [
      'Nitrierte Teile müssen nach dem Nitrieren in Wasser abgeschreckt werden.',
      'Einsatzgehärtete Teile haben eine harte Randzone und einen zähen Kern.',
      'Beim Randschichthärten bleiben tiefere Bereiche ungehärtet.',
      'Nitrierschichten sind verschleissfest und haben gute Gleiteigenschaften.',
    ], [
      '', 'Stimmt: Das ist das Ziel des Einsatzhärtens.', 'Stimmt: Nur die dünne Aussenschicht wird erwärmt.', 'Stimmt: Das ist ein Vorteil der Nitrierschicht.',
    ], p.p % 4)],
    tipps: () => ['Woher kommt die Härte beim Nitrieren?', 'Die Nitride sind schon hart.', 'Nitrieren braucht kein Abschrecken.'],
    loesung: () => ['Falsch: Nitrieren braucht kein Abschrecken. Die Härte kommt von den Nitriden.', 'Darum ist der Verzug beim Nitrieren klein.'],
  }),
];

