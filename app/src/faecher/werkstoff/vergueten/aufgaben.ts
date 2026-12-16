// Aufgaben zum Kapitel Vergüten und Oberflächenhärten (nach Buch 1–11 und eigene Aufgaben).
import { task, type Fehler, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import * as B from '../bilder';
import { haertetemp } from '../fe-c/diagramm';
import { ANLASS, anlassFuer, anlassRaster, ANLASS_HAERTEN, ANLASS_VERGUETEN, buch, GROESSE, hoechsteT, kalt, KALT, kurve, pos, RAND, STAEHLE, verg, VERG, wahl, wert, type Groesse, type Stahl } from '../daten';

const SRC = 'nach Buch Aufgabe';
const weit = (richtig: number, fe: Fehler[], rel = 0.06) => fe.filter((x) => Math.abs(x.v - richtig) > Math.abs(richtig) * rel);
/** Anlasstemperatur im Raster 25 °C innerhalb der Kurven des Stahls */
const ts = (s: Stahl) => pick(anlassRaster(s));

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
      'grösste Härte an der Oberfläche und ein weicher, zäher Kern',
      'weiches, gut spanbares Gefüge mit körnigem Zementit',
      'feines, gleichmässiges Korn ohne Steigerung der Festigkeit',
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
      `Es wird viel höher angelassen (${ANLASS_VERGUETEN.fk}).`,
      'Beim Vergüten wird nicht abgeschreckt.',
      'Beim Vergüten ist die Härtetemperatur viel höher.',
      'Beim Vergüten wird Kohlenstoff in den Rand gebracht.',
    ], [
      '', 'Doch, Vergüten beginnt mit einem normalen Härten mit Abschrecken.', 'Die Härtetemperatur ist gleich, rund 40 °C über GSK.', 'Das ist Aufkohlen beim Einsatzhärten.',
    ], p.p % 4)],
    tipps: () => ['Vergleiche die Höhe des Buckels am Schluss.', 'Höher anlassen = mehr Zähigkeit, weniger Härte.', 'Vergüten: Anlassen bei 500 °C bis 700 °C (FK).'],
    loesungsbild: () => B.anlassBereiche(),
    loesung: () => [`Vergüten = Härten + Anlassen bei hoher Temperatur: FK ${ANLASS_VERGUETEN.fk}, TB ${ANLASS_VERGUETEN.tb}.`, `Härten: Anlassen nur bei FK ${ANLASS_HAERTEN.fk}, TB ${ANLASS_HAERTEN.tb}, damit die Härte bleibt.`],
  }),

  task({
    id: 'v3', karte: 'schaubild', stufe: 2, familie: 'bild', src: `${SRC} 4`,
    title: 'Streckgrenze aus dem Vergütungsschaubild',
    gen: buch<{ s: Stahl; t: number; g: Groesse }>({ s: '34Cr4', t: 550, g: 're' }, () => { const s = pick(STAEHLE); return { s, t: ts(s), g: pick(['rm', 're', 'a'] as Groesse[]) }; }),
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
      const s = pick(STAEHLE), r = anlassRaster(s), t = pick(r.slice(1));
      return { s, t, min: Math.floor(kurve(s, 're', t) / 5) * 5 };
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
    text: (p) => `Ein Teil aus ${p.s} wird statt bei 550 °C bei 650 °C angelassen. Wie ändern sich die Werte?`,
    asks: (p) => [wahl('Änderung', [
      'R_m und R_e sinken, A steigt.',
      'R_m und R_e steigen, A sinkt.',
      'Alle drei Werte steigen an.',
      'R_m sinkt, R_e und A bleiben gleich.',
    ], [
      '', 'Umgekehrt: Höher anlassen macht weicher und zäher.', 'Mehr Festigkeit und mehr Dehnung zugleich gibt es durch höheres Anlassen nicht.', 'Im Schaubild fallen beide Festigkeitskurven.',
    ], p.p % 4)],
    tipps: () => ['Schau, in welche Richtung die Kurven laufen.', 'Festigkeitskurven fallen nach rechts.', 'A steigt nach rechts.'],
    loesung: (p) => [`${p.s} bei 550 °C: R_m ≈ ${wert(p.s, 'rm', 550)}, R_e ≈ ${wert(p.s, 're', 550)} N/mm², A ≈ ${fmt(wert(p.s, 'a', 550))} %.`, `Bei 650 °C: R_m ≈ ${wert(p.s, 'rm', 650)}, R_e ≈ ${wert(p.s, 're', 650)} N/mm², A ≈ ${fmt(wert(p.s, 'a', 650))} %.`],
  }),

  task({
    id: 'v6', karte: 'schaubild', stufe: 3, familie: 'kette',
    title: 'Zugstange: zulässige Kraft bis zur Streckgrenze',
    gen: () => { const s = pick(STAEHLE); return { s, t: ts(s), d: pick([12, 16, 20, 24]) }; },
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
    gen: () => { const s = pick(STAEHLE); return { s, t: pick(anlassRaster(s).filter((t) => t % 50 === 0)), p: pos() }; },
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
      return [`Härten bei ${k.von}…${k.bis} °C (TB S. 168), abschrecken in ${k.mittel}.`, `Anlassen auf ${t} °C: ${k.hrc[ANLASS.indexOf(t)]} HRC ≥ ${p.min} HRC.`, ...(p.st === 'C80U' ? ['Hinweis: Die FK-Lösung zu Aufgabe 11 nennt 780…820 °C (ältere Tabelle). Dein Tabellenbuch zeigt 780…800 °C.'] : [])];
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
      'Nur die Aussenschicht rasch erwärmen und sofort abschrecken.',
      'Kohlenstoff in den Rand einbringen, dann das Teil härten.',
      'Stickstoff bildet im Rand harte Nitride, ganz ohne Abschrecken.',
      'Das ganze Teil erwärmen und nur den Rand anlassen.',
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
      'Durch Nitrieren: Stickstoff bildet harte Nitride im Rand.',
      'Durch Normalglühen: Das Korn wird fein und gleichmässig.',
      'Durch schrofferes Abschrecken in Wasser statt in Öl.',
    ], [
      '', 'Nitrieren härtet ohne Abschrecken über Nitride. Mit Einsatzhärten ist Aufkohlen gemeint.', 'Feines Korn macht nicht härtbar.', 'Ohne genug Kohlenstoff bildet sich kein harter Martensit, egal wie schnell.',
    ], p.p % 4)],
    tipps: () => ['Was fehlt dem Stahl zum Härten?', 'Nur Stähle mit mehr als 0,2 % C sind härtbar (FK S. 375).', 'Mehr Kohlenstoff in den Rand bringen.'],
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
    id: 'v15', karte: 'rand', stufe: 2, familie: 'bild', src: `${SRC} 8, TB S. 167`,
    title: 'Einsatz-Härteverfahren erkennen',
    gen: () => ({ a: pick(['direkt', 'einfach', 'doppel', 'isotherm'] as const), p: pos() }),
    draw: (p) => B.verlauf(p.a, { ohneTitel: true }),
    text: () => 'Welches Einsatz-Härteverfahren zeigt der Temperaturverlauf?',
    asks: (p) => {
      const n = { direkt: 'Direkthärten', einfach: 'Einfachhärten', doppel: 'Doppelhärten', isotherm: 'Härten nach isothermischer Umwandlung' } as const;
      const why = {
        direkt: 'Direkthärten: aus der Aufkohlungswärme direkt abschrecken, ohne Zwischenabkühlen.',
        einfach: 'Einfachhärten: nach dem Aufkohlen ganz abkühlen, dann neu erwärmen und härten.',
        doppel: 'Doppelhärten: nach dem Aufkohlen zweimal härten, zuerst den Kern, dann den Rand.',
        isotherm: 'Isotherm: nach dem Aufkohlen in einem Salzbad halten, dann härten.',
      };
      const andere = (Object.keys(n) as (keyof typeof n)[]).filter((x) => x !== p.a);
      return [wahl('Verfahren', [n[p.a], ...andere.map((x) => n[x])], ['', ...andere.map((x) => why[x])], p.p % 4)];
    },
    tipps: () => ['Was passiert zwischen Aufkohlen und Abschrecken?', 'Kühlt das Teil ganz ab? Bleibt es auf einer Zwischenstufe?', 'Direkt: kein Umweg. Einfach: ganz abkühlen, einmal härten. Doppelt: zweimal härten. Isotherm: waagrechte Stufe im Salzbad.'],
    loesung: (p) => [{ direkt: 'Direkthärten: aus der Aufkohlungswärme abschrecken.', einfach: 'Einfachhärten: abkühlen, wieder erwärmen, abschrecken.', doppel: 'Doppelhärten: abkühlen, Kern härten (höhere Temperatur), dann Rand härten (tiefere Temperatur). Rand und Kern werden feinkörnig.', isotherm: 'Härten nach isothermischer Umwandlung im Warmbad (Salzbad).' }[p.a], 'Danach immer anlassen.'],
  }),

  task({
    id: 'v16', karte: 'rand', stufe: 1, familie: 'begruenden', src: `${SRC} 9`,
    title: 'Was ist Nitrieren?',
    gen: () => ({ p: pos() }),
    text: () => 'Was passiert beim Nitrieren?',
    asks: (p) => [wahl('Nitrieren', [
      'Stickstoff diffundiert in die Randzone und bildet Nitride.',
      'Kohlenstoff diffundiert in die Randzone, danach wird abgeschreckt.',
      'Die Randzone wird mit der Flamme erwärmt und dann abgeschreckt.',
      'Das Teil wird über G–S–K geglüht und langsam abgekühlt.',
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
        `Härten und tief anlassen (${ANLASS_HAERTEN.tb}) gibt die grösste Härte im ganzen Teil.`,
      ];
      const r = n[p.i];
      const idx = [0, 1, 2, 3].filter((x) => x !== p.i);
      return [wahl('Verfahren', [r, ...idx.map((x) => n[x])], ['', ...idx.map((x) => why[x])], p.p % 4)];
    },
    tipps: () => ['Wie viel Kohlenstoff hat der Stahl?', 'Soll nur die Oberfläche oder das ganze Teil behandelt werden?', 'Festigkeit + Zähigkeit = Vergüten. Wenig C + harter Rand = Einsatzhärten.'],
    loesung: (p) => [['Randschichthärten: C45 ist härtbar, nur der Rand wird heiss.', 'Einsatzhärten: 16MnCr5 hat wenig C. Aufkohlen, härten, anlassen.', `Vergüten: härten und bei ${ANLASS_VERGUETEN.fk} anlassen.`, `Härten bei ${kalt('C80U').von}…${kalt('C80U').bis} °C in Wasser, anlassen bei 200 °C.`][p.i]],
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
  // ------------------------------------------------------------ Abgleich P39 (FK S. 379–383, TB S. 167–170, NA S. 324–327)
  task({
    id: 'v20', karte: 'schaubild', stufe: 3, familie: 'kette', src: 'FK S. 383 (Spannpratze)',
    title: 'Spannpratze vergüten',
    gen: buch<{ rm: number; oel: boolean; p: number }>({ rm: 700, oel: true, p: 0 }, () => ({ rm: pick([690, 700, 710, 720, 730, 740]), oel: pick([true, false]), p: pos() })),
    draw: () => B.schaubild('C45E'),
    text: (p) => `Spannpratzen aus C45E sollen auf ${f(`R_m = ${p.rm} N/mm²`)} vergütet werden. Sie werden in ${p.oel ? 'Öl' : 'Wasser'} abgeschreckt. a) Welche Härtetemperatur nimmst du aus dem Tabellenbuch (${verg('C45E').von} … ${verg('C45E').bis} °C, unten Wasser, oben Öl)? b) Auf welche Temperatur lässt du an (Schaubild)?`,
    asks: (p) => {
      const v = verg('C45E');
      return [
        wahl('a) Härten', [`${p.oel ? v.bis : v.von} °C`, `${p.oel ? v.von : v.bis} °C`, `${haertetemp(0.45) - 40} °C`], ['', p.oel ? 'Der untere Wert gilt für Wasser.' : 'Der obere Wert gilt für Öl.', 'Das ist die Linie G–S. Dort ist C45E noch nicht ganz Austenit.'], p.p % 3),
        { k: 'b) ϑ_A', unit: '°C', v: hoechsteT('C45E', 'rm', p.rm), tol: 0.025 },
      ];
    },
    tipps: () => ['Tabelle: Wasser = unterer Wert, Öl = oberer Wert.', 'Schaubild: Wert links auf der Achse suchen, waagrecht zur Kurve R_m.', 'Dann senkrecht hinunter zur Anlasstemperatur.'],
    loesung: (p) => {
      const v = verg('C45E'), t = hoechsteT('C45E', 'rm', p.rm);
      return [`a) ${p.oel ? 'Öl' : 'Wasser'}: ${p.oel ? v.bis : v.von} °C. FK wählt Öl, weil Wasser mehr Härteverzug gibt.`, `b) R_m = ${p.rm} N/mm² liegt auf der Kurve bei rund ${t} °C.`, 'Buchbeispiel FK S. 383: 700 N/mm² → 630 °C. Anlassbereich laut Tabelle 550 … 660 °C.'];
    },
    loesungsbild: (p) => B.schaubild('C45E', { t: Math.round(hoechsteT('C45E', 'rm', p.rm) / 5) * 5 }),
  }),

  task({
    id: 'v21', karte: 'vergueten', stufe: 2, familie: 'umgekehrt', src: 'FK S. 380',
    title: 'Hart vergütet oder zäh vergütet?',
    gen: () => ({ zaeh: pick([true, false]), p: pos() }),
    draw: () => B.schaubild('34Cr4'),
    text: (p) => `Zwei Wellen aus 34Cr4 werden vergütet: eine bei 500 °C, eine bei 650 °C angelassen. Welche ist ${p.zaeh ? 'zähvergütet' : 'hartvergütet'}, und was hat sie?`,
    asks: (p) => {
      const hart = 'bei 500 °C: höhere Zugfestigkeit, kleinere Bruchdehnung';
      const zaeh = 'bei 650 °C: kleinere Zugfestigkeit, grössere Bruchdehnung';
      const r = p.zaeh ? zaeh : hart, a = p.zaeh ? hart : zaeh;
      return [wahl('Welle', [r, a, 'bei 500 °C: kleinere Zugfestigkeit, grössere Bruchdehnung', 'bei 650 °C: höhere Zugfestigkeit, kleinere Bruchdehnung'].filter((x, i, l) => l.indexOf(x) === i),
        ['', p.zaeh ? 'Das ist die hartvergütete Welle.' : 'Das ist die zähvergütete Welle.', 'Tiefer angelassen gibt mehr Festigkeit, nicht weniger.', 'Höher angelassen gibt weniger Festigkeit, nicht mehr.'], p.p % 4)];
    },
    tipps: () => ['Im Schaubild fällt R_m nach rechts, A steigt.', 'Hart vergütet = mehr auf Festigkeit angelassen.', 'Zäh vergütet = mehr auf Zähigkeit (Bruchdehnung) angelassen.'],
    loesung: () => [`500 °C: R_m ≈ ${wert('34Cr4', 'rm', 500)} N/mm², A ≈ ${fmt(wert('34Cr4', 'a', 500))} % → hartvergütet.`, `650 °C: R_m ≈ ${wert('34Cr4', 'rm', 650)} N/mm², A ≈ ${fmt(wert('34Cr4', 'a', 650))} % → zähvergütet.`, 'FK S. 380: Je nach Anlasstemperatur mehr auf Zugfestigkeit oder mehr auf Zähigkeit.'],
  }),

  task({
    id: 'v22', karte: 'vergueten', stufe: 2, familie: 'begruenden', src: 'FK S. 379, Bild 4',
    title: 'Gefüge nach dem Anlassen',
    gen: () => ({ i: pick([0, 1, 2, 3]), p: pos() }),
    draw: () => B.verlauf('vergueten'),
    text: (p) => `Ein Teil aus C45E wird ${['nur gehärtet (abgeschreckt, nicht angelassen)', 'gehärtet und bei 400 °C angelassen', 'gehärtet und bei 550 °C angelassen', 'gehärtet und bei 700 °C angelassen'][p.i]}. Welches Gefüge liegt vor?`,
    asks: (p) => {
      const n = ['nadeliger Martensit, hart und spröde, nicht zerfallen', 'Martensit, teils zerfallen in Ferrit und Zementitnadeln', 'Ferrit und Zementitnadeln, Martensit ganz zerfallen', 'Ferrit mit körnigem Zementit, Nadeln zu Körnern geballt'];
      const idx = [0, 1, 2, 3].filter((x) => x !== p.i);
      const w = ['Nadeliger Martensit liegt nur direkt nach dem Abschrecken vor.', 'Teilweiser Zerfall: bei rund 400 °C.', 'Vollständiger Zerfall in Ferrit und Nadeln: bei rund 550 °C.', 'Körner statt Nadeln: erst bei rund 700 °C.'];
      return [wahl('Gefüge', [n[p.i], ...idx.map((x) => n[x])], ['', ...idx.map((x) => w[x])], p.p % 4)];
    },
    tipps: () => ['Nach dem Abschrecken: nadeliger Martensit.', 'Mit steigender Anlasstemperatur zerfällt der Martensit immer mehr.', 'Bei der höchsten Temperatur ballen sich die Nadeln zu Körnern.'],
    loesung: () => ['FK S. 379: abgeschreckt 60 HRC, Martensit · 400 °C: 41 HRC, Martensit + Ferrit + Zementitnadeln · 550 °C: 23 HRC, Ferrit + Zementitnadeln · 700 °C: 14 HRC, körniger Zementit.', 'Je höher angelassen, desto weicher und zäher.'],
  }),

  task({
    id: 'v23', karte: 'tabelle', stufe: 2, familie: 'rechnen', src: 'TB S. 169',
    title: 'Vergütungsstahl: Werte aus der Tabelle',
    gen: () => ({ st: pick(VERG).name, oel: pick([true, false]) }),
    draw: (p) => B.tabelleVerg(p.st),
    text: (p) => {
      const v = verg(p.st);
      const mittel = v.mittel === 'Öl' ? 'Öl' : p.oel ? 'Öl' : 'Wasser';
      return `Eine Welle aus ${p.st} wird vergütet und in ${mittel} abgeschreckt. a) Auf welche Temperatur härtest du? b) Was ist die tiefste Anlasstemperatur laut Tabelle? c) Was die höchste?`;
    },
    asks: (p) => {
      const v = verg(p.st), oel = v.mittel === 'Öl' || p.oel;
      return [
        { k: 'a) Härten', unit: '°C', v: oel ? v.bis : v.von, tol: 0.001 },
        { k: 'b) Anlassen min', unit: '°C', v: v.anlassen[0], tol: 0.001 },
        { k: 'c) Anlassen max', unit: '°C', v: v.anlassen[1], tol: 0.001 },
      ];
    },
    fehler: (p) => {
      const v = verg(p.st), oel = v.mittel === 'Öl' || p.oel;
      return [{ ask: 0, v: oel ? v.von : v.bis, msg: oel ? 'Der untere Wert gilt für Wasser. In Öl nimmst du den oberen Wert.' : 'Der obere Wert gilt für Öl. In Wasser nimmst du den unteren Wert.' }];
    },
    tipps: (p) => [`Zeile ${p.st} suchen.`, 'Fussnote ¹⁾: unterer Wert Wasser, oberer Wert Öl.', 'Anlassen: linker Wert = tiefste, rechter Wert = höchste Temperatur.'],
    loesung: (p) => {
      const v = verg(p.st), oel = v.mittel === 'Öl' || p.oel;
      return [`a) ${oel ? 'Öl → oberer Wert' : 'Wasser → unterer Wert'}: ${oel ? v.bis : v.von} °C (Tabelle ${v.von} … ${v.bis} °C).`, `b) und c) Anlassen ${v.anlassen[0]} … ${v.anlassen[1]} °C.`, 'Die genaue Anlasstemperatur für eine Festigkeit liest man im Vergütungsschaubild ab.'];
    },
  }),

  task({
    id: 'v24', karte: 'rand', stufe: 3, familie: 'kette', src: 'FK S. 381–382, TB S. 166',
    title: 'Einsatzhärten: Rand und Kern im Diagramm',
    gen: () => ({ rand: pick([0.6, 0.7, 0.8]), kern: pick([0.1, 0.15, 0.2]) }),
    draw: (p) => B.fec({ baender: ['haerten'], c: p.rand }),
    text: (p) => `Ein Zahnrad aus Einsatzstahl (${l(`C = ${fmt(p.kern, 2)} %`)}) wird aufgekohlt. Der Rand hat danach ${l(`C = ${fmt(p.rand, 1)} %`)}. Beim Einfachhärten wird nur der Rand gehärtet. a) Welche Härtetemperatur braucht der Rand? b) Welche bräuchte der Kern, um ganz Austenit zu werden?`,
    asks: (p) => [
      { k: 'a) ϑ_Rand', unit: '°C', v: haertetemp(p.rand), tol: 0.025 },
      { k: 'b) ϑ_Kern', unit: '°C', v: haertetemp(p.kern), tol: 0.025 },
    ],
    fehler: (p) => [{ ask: 0, v: haertetemp(p.kern), msg: 'Das ist die Temperatur für den Kern. Der Rand hat mehr Kohlenstoff, die Linie G–S liegt tiefer.' }],
    tipps: () => ['Mehr Kohlenstoff: Die Linie G–S liegt tiefer.', 'Lies G–S beim C-Gehalt des Randes ab, dann beim C-Gehalt des Kerns.', 'Je 40 °C dazuzählen.'],
    loesung: (p) => [
      eq(`ϑ_Rand ≈ ${p.rand < 0.8 ? 'ϑ_GS' : 'ϑ_SK'} + 40 °C = ${haertetemp(p.rand) - 40} °C + 40 °C = ${haertetemp(p.rand)} °C`),
      eq(`ϑ_Kern ≈ ϑ_GS + 40 °C = ${haertetemp(p.kern) - 40} °C + 40 °C = ${haertetemp(p.kern)} °C`),
      'Beim Randhärten bei der tieferen Temperatur wird der Kern nicht ganz Austenit. Er bleibt zäh, der Rand wird feinkörnig und hart (TB S. 167).',
      `Aufkohlen selbst: ${RAND.aufkohlen[0]} … ${RAND.aufkohlen[1]} °C, Rand danach ${fmt(RAND.randC[0], 1)} … ${fmt(RAND.randC[1], 1)} % C (FK S. 381–382).`,
    ],
  }),

  task({
    id: 'v25', karte: 'rand', stufe: 2, familie: 'rechnen', src: 'FK S. 382, TB S. 170',
    title: 'Nitrieren: Temperaturen',
    gen: () => ({ gas: pick([true, false]) }),
    text: (p) => `Ein Nitrierstahl wird ${p.gas ? `im Gas (Ammoniak) bei ${RAND.nitrierGas[1]} °C` : `im Salzbad bei ${RAND.nitrierSalz[1]} °C`} nitriert. Vorher wird er vergütet. Das Tabellenbuch sagt: Die Anlasstemperatur soll mindestens ${RAND.nitrierAnlassPlus} °C über der Nitriertemperatur liegen. a) Wie hoch lässt du mindestens an? b) Wie hart wird die Nitrierschicht höchstens (in HV)?`,
    asks: (p) => [
      { k: 'a) ϑ_A min', unit: '°C', v: (p.gas ? RAND.nitrierGas[1] : RAND.nitrierSalz[1]) + RAND.nitrierAnlassPlus, tol: 0.005 },
      { k: 'b) Härte', unit: 'HV', v: RAND.nitrierHV, tol: 0.01 },
    ],
    fehler: (p) => [{ ask: 0, v: (p.gas ? RAND.nitrierGas[1] : RAND.nitrierSalz[1]) - RAND.nitrierAnlassPlus, msg: 'Die Anlasstemperatur liegt über der Nitriertemperatur, nicht darunter. Sonst wird das Teil beim Nitrieren weiter angelassen.' }],
    tipps: () => ['Anlassen über der Nitriertemperatur, damit das Nitrieren das Gefüge nicht mehr ändert.', 'ϑ_A = ϑ_N + 50 °C', 'FK S. 382: Nitrierschichten bis 1200 HV, die höchste Härte bei Stählen.'],
    loesung: (p) => {
      const n = p.gas ? RAND.nitrierGas[1] : RAND.nitrierSalz[1];
      return [eq(`ϑ_A = ϑ_N + 50 °C = ${n} °C + 50 °C = ${n + 50} °C`), `b) bis ${RAND.nitrierHV} HV, Einhärtetiefe nur wenige Zehntel Millimeter.`, `Nitriertemperaturen FK S. 382: Gas ${RAND.nitrierGas[0]} … ${RAND.nitrierGas[1]} °C, Salzbad ${RAND.nitrierSalz[0]} … ${RAND.nitrierSalz[1]} °C. Kein Abschrecken, darum fast kein Verzug.`];
    },
  }),

  task({
    id: 'v26', karte: 'rand', stufe: 2, familie: 'bild', src: 'NA S. 325–327 (ISO 15787)',
    title: 'Zeichnungsangabe: welches Kurzzeichen?',
    gen: () => ({ i: pick([0, 1, 2, 3]), p: pos() }),
    draw: (p) => B.waermeAngabe([
      ['randschichtgehärtet und ganzes Teil angelassen', '(58 ±3) HRC', '??? 475 = 1,5 ±0,5'],
      ['einsatzgehärtet und angelassen', '(62 ±2) HRC', '??? = 1 ±0,2'],
      ['plasmanitriert', '??? = 0,3 ±0,05', '≥ 950 HV10'],
      ['nitrocarburiert', '??? = (15 ±5) µm'],
    ][p.i]),
    text: () => 'Auf der Zeichnung steht beim Schriftfeld die Wärmebehandlung. Welches Kurzzeichen gehört an die Stelle «???»?',
    asks: (p) => {
      const n = ['SHD', 'CHD', 'NHD', 'CLT'];
      const w = ['SHD: Einhärtungstiefe nach Randschichthärten.', 'CHD: Einsatzhärtungs-Härtetiefe.', 'NHD: Nitrier-Härtetiefe.', 'CLT: Verbindungsschichtdicke beim Nitrocarburieren.'];
      const idx = [0, 1, 2, 3].filter((x) => x !== p.i);
      return [wahl('Kurzzeichen', [n[p.i], ...idx.map((x) => n[x])], ['', ...idx.map((x) => w[x])], p.p % 4)];
    },
    tipps: () => ['Lies die Wortangabe: Welches Verfahren?', 'S = surface (Rand), C = case (Einsatz), N = nitriding.', 'CLT ist eine Schichtdicke, keine Härtetiefe.'],
    loesung: (p) => [['SHD 475 = 1,5 ±0,5: In 1,5 mm Tiefe (± 0,5 mm) noch mindestens 475 HV10 (Grenzhärte, in der Regel 80 % der Oberflächen-Mindesthärte).', 'CHD = 1 ±0,2: Einsatzhärtungs-Härtetiefe 1 mm. Dazu gibt es CD = Aufkohlungstiefe.', 'NHD = 0,3 ±0,05: Nitrier-Härtetiefe 0,3 mm.', 'CLT = (15 ±5) µm: Verbindungsschichtdicke beim Nitrocarburieren.'][p.i], 'Die breite Strich-Punkt-Linie (Typ 04.2) ausserhalb der Kontur zeigt: Dieser Bereich muss wärmebehandelt sein (NA S. 325).'],
  }),

  task({
    id: 'v27', karte: 'rand', stufe: 2, familie: 'umgekehrt', src: 'FK S. 380–381',
    title: 'Härtetiefe einstellen',
    gen: () => ({ i: pick([0, 1, 2]), p: pos() }),
    text: (p) => `Beim ${['Induktionshärten', 'Flammhärten', 'Einsatzhärten'][p.i]} soll die gehärtete Schicht dicker werden. Was änderst du?`,
    asks: (p) => {
      const n = ['Durchlaufgeschwindigkeit oder Stromfrequenz', 'Vorschubgeschwindigkeit des Brenners', 'Temperatur und Dauer beim Aufkohlen', 'Anlasstemperatur nach dem Härten'];
      const w = ['Das gilt fürs Induktionshärten.', 'Das gilt fürs Flammhärten.', 'Das gilt fürs Aufkohlen beim Einsatzhärten.', 'Anlassen ändert die Härte, nicht die Tiefe der Schicht.'];
      const idx = [0, 1, 2, 3].filter((x) => x !== p.i);
      return [wahl('ändern', [n[p.i], ...idx.map((x) => n[x])], ['', ...idx.map((x) => w[x])], p.p % 4)];
    },
    tipps: () => ['Je länger die Wärme einwirkt, desto tiefer wird es heiss.', 'Induktion: Wirbelströme, hängen von der Frequenz ab.', 'Einsatzhärten: Wie tief dringt der Kohlenstoff ein?'],
    loesung: (p) => [['Induktionshärten: Einhärtetiefe über Durchlaufgeschwindigkeit und Stromfrequenz (FK S. 380).', 'Flammhärten: Tiefe über die Vorschubgeschwindigkeit des Brenners (FK S. 381).', 'Einsatzhärten: Aufkohlungstiefe hängt von Temperatur und Dauer ab (FK S. 381).'][p.i], 'Langsamer = tiefer.'],
  }),
];

