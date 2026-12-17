// Kapitel «Schweissnähte» (Tabellenbuch S. 127–130, DIN EN ISO 2553), neu 04.12.2026.
// Heilige Bibliothek: Begriffe und Symbole genau wie im Buch.
import { task, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { FUEGE, fuegeBild, fuegeTafel, type Fuege } from './fuegen';
import { BEGRIFFE, STOSS_NAME, SYM, gabelBild, grundbegriffe, hvNaht, kehlnaht, oberflaeche, stoesse, symbolGross, symbolTafel, tstoss, unterbrochen, type StossArt, type Sym } from './bilder';

const o5 = (n = 8) => [...Array(n)].map(() => mische(5));
const W2 = Math.SQRT2;
const r1 = (x: number) => Math.round(x * 10) / 10;

/** Verwandte Nahtarten: falsche Antworten aus der gleichen Familie. */
const FAMILIE: Record<Sym, Sym[]> = {
  I: ['V', 'Y', 'stirn'], V: ['Y', 'HV', 'U'], Y: ['V', 'HY', 'U'], HV: ['HY', 'V', 'halbsteil'], HY: ['HV', 'Y', 'HU'],
  U: ['HU', 'Y', 'V'], HU: ['U', 'HY', 'HV'], kehl: ['HV', 'V', 'halbsteil'], boerdel: ['auftrag', 'U', 'stirn'], loch: ['stirn', 'punktS', 'I'],
  stirn: ['loch', 'I', 'boerdel'], steil: ['halbsteil', 'V', 'I'], halbsteil: ['steil', 'HV', 'I'], punktW: ['punktS', 'rolleW', 'bolzen'],
  punktS: ['punktW', 'linieS', 'bolzen'], rolleW: ['linieS', 'punktW', 'punktS'], linieS: ['rolleW', 'punktS', 'punktW'],
  auftrag: ['boerdel', 'U', 'linieS'], bolzen: ['punktS', 'punktW', 'loch'],
};
/** Kurze Merkhilfe pro Symbol (für die Erklärung bei falscher Antwort). */
const MERK: Record<Sym, string> = {
  I: 'zwei senkrechte Striche: Blechkanten gerade, ohne Fugenform',
  V: 'V offen nach oben: beide Kanten angeschrägt',
  Y: 'V mit Steg: angeschrägt, unten ein gerader Steg',
  HV: 'ein senkrechter Strich und ein schräger: nur ein Blech angeschrägt',
  HY: 'wie HV, aber mit Steg: der schräge Strich beginnt erst in der Mitte',
  U: 'runder Kelch mit Steg',
  HU: 'senkrechter Strich mit Viertelbogen',
  kehl: 'Dreieck: Naht in der Ecke zweier Bleche',
  boerdel: 'zwei aufgebogene Bogen: Blechränder hochgebördelt',
  loch: 'Rechteck: Naht in einem Loch oder Schlitz',
  stirn: 'Rechteck mit Mittelstrich: Naht über die Stirnseiten',
  steil: 'zwei steile Striche: Fuge fast parallel',
  halbsteil: 'ein senkrechter, ein steiler Strich',
  punktW: 'Kreis mitten auf der Linie: Widerstand, Punkt',
  punktS: 'Kreis auf der Linie stehend: Schmelzschweissen, Punkt',
  rolleW: 'Kreis mitten auf der Linie mit zwei Strichen: Widerstand, Linie',
  linieS: 'Kreis auf der Linie stehend mit zwei Strichen: Schmelzschweissen, Linie',
  auftrag: 'zwei Bogen nebeneinander: Schicht aufgetragen',
  bolzen: 'Kreis mit Kreuz: Bolzen aufgeschweisst',
};
const ALLE: Sym[] = Object.keys(SYM) as Sym[];

export const AUFGABEN: Task[] = [
  // ---------------- Karte «begriffe»: Grundbegriffe, Pfeil- und Gegenseite ----------------
  task({
    id: 'sw1', karte: 'begriffe', stufe: 1, familie: 'bild', title: 'Grundbegriffe am Schweisssymbol', src: 'Buch S. 127',
    gen: () => ({ reihe: mische(6), o: o5() }),
    draw: (p) => grundbegriffe({ nummern: true, reihe: p.reihe }),
    text: () => 'Die blauen Nummern zeigen auf Teile der Schweissangabe. Benenne sie mit den Begriffen aus dem Tabellenbuch.',
    asks: (p) => {
      const nr = (i: number) => p.reihe.indexOf(i) + 1;
      const gleich: Record<number, number[]> = { 0: [2, 5, 3], 1: [4, 0, 5], 2: [3, 0, 4], 3: [2, 4, 0], 4: [1, 3, 2], 5: [0, 2, 1] };
      return [0, 1, 2, 3, 4, 5].sort((a, b) => nr(a) - nr(b)).map((i, j) =>
        wahl(`${'abcdef'[j]}) Nummer ${nr(i)}`, p.o[j], BEGRIFFE[i], gleich[i].map((g) => [BEGRIFFE[g], `${BEGRIFFE[g]} ist Nummer ${nr(g)}.`] as [string, string])));
    },
    tipps: () => ['Die Pfeillinie zeigt auf den Stoss. Sie verbindet den Stoss mit der Bezugslinie.', 'Die Bezugslinie besteht aus der Bezugs-Volllinie und der Bezugs-Strichlinie.', 'Die Gabel steht am Ende. Darin stehen Verfahren, Bewertungsgruppe, Arbeitsposition, Zusatzwerkstoff.'],
    loesung: (p) => [BEGRIFFE.map((b, i) => `${p.reihe.indexOf(i) + 1}: ${b}`).join(' · '), 'Stoss = Lage der zu verbindenden Teile zueinander (hier Stumpfstoss).'],
  }),

  task({
    id: 'sw2', karte: 'begriffe', stufe: 2, familie: 'bild', title: 'Wo liegt die Kehlnaht?', src: 'Buch S. 127',
    gen: () => ({ pfeil: pick(['links', 'rechts'] as const), seite: pick(['pfeil', 'gegen'] as const), a: pick([3, 4, 5]), o: o5() }),
    draw: (p) => tstoss({ pfeil: p.pfeil, sym: p.seite, a: p.a, frage: true }),
    text: (p) => `Der Steg steht auf der Grundplatte. Das Kehlnaht-Symbol a${p.a} steht ${p.seite === 'pfeil' ? 'auf der Bezugs-Volllinie' : 'an der Bezugs-Strichlinie'}. Auf welcher Seite des Stegs liegt die Naht?`,
    asks: (p) => {
      const naht = p.seite === 'pfeil' ? p.pfeil : p.pfeil === 'links' ? 'rechts' : 'links';
      const andere = naht === 'links' ? 'rechts' : 'links';
      return [
        wahl('a) Die Naht liegt …', p.o[0], `${naht} vom Steg`, [[`${andere} vom Steg`, p.seite === 'pfeil' ? 'Volllinie = Pfeilseite. Die Naht liegt dort, wohin der Pfeil zeigt.' : 'Strichlinie = Gegenseite. Die Naht liegt gegenüber dem Pfeil.'], ['auf beiden Seiten', 'Beidseitig stünde ein Symbol über und eines unter der Volllinie.']]),
        wahl('b) Diese Seite heisst …', p.o[1], p.seite === 'pfeil' ? 'Pfeilseite' : 'Gegenseite', [[p.seite === 'pfeil' ? 'Gegenseite' : 'Pfeilseite', p.seite === 'pfeil' ? 'Gegenseite wäre das Symbol an der Strichlinie.' : 'Pfeilseite wäre das Symbol auf der Volllinie.'], ['Wurzelseite', 'Den Begriff gibt es hier nicht. Das Buch kennt Pfeilseite und Gegenseite.']]),
        { k: 'c) Nahtdicke a', unit: 'mm', v: p.a, d: 0 },
      ];
    },
    tipps: () => ['Pfeilseite = die Seite des Stosses, auf die die Pfeillinie hinweist.', 'Symbol auf der Bezugs-Volllinie → Naht auf der Pfeilseite.', 'Symbol an der Bezugs-Strichlinie → Naht auf der Gegenseite.'],
    loesung: (p) => {
      const naht = p.seite === 'pfeil' ? p.pfeil : p.pfeil === 'links' ? 'rechts' : 'links';
      return [`Der Pfeil zeigt auf die ${p.pfeil} Ecke: Das ist die Pfeilseite.`, `Symbol ${p.seite === 'pfeil' ? 'auf der Volllinie → Pfeilseite' : 'an der Strichlinie → Gegenseite'}: Die Naht liegt <b>${naht} vom Steg</b>.`, `a${p.a} = Nahtdicke a = ${p.a} mm.`];
    },
  }),

  task({
    id: 'sw3', karte: 'begriffe', stufe: 2, familie: 'umgekehrt', title: 'Naht ist gezeichnet: wo kommt das Symbol hin?', src: 'Buch S. 127',
    gen: () => ({ pfeil: pick(['links', 'rechts'] as const), naht: pick(['links', 'rechts', 'beide'] as const), o: o5() }),
    draw: (p) => tstoss({ pfeil: p.pfeil, naht: p.naht }),
    text: () => 'Die Kehlnaht ist bildlich gezeichnet (schwarz). Die Pfeillinie und die Bezugslinie sind schon da. Wo muss das Kehlnaht-Symbol stehen?',
    asks: (p) => {
      const R = p.naht === 'beide' ? 'über und unter der Volllinie' : p.naht === p.pfeil ? 'auf der Bezugs-Volllinie' : 'an der Bezugs-Strichlinie';
      const alle = ['auf der Bezugs-Volllinie', 'an der Bezugs-Strichlinie', 'über und unter der Volllinie'];
      const why: Record<string, string> = {
        'auf der Bezugs-Volllinie': 'Volllinie heisst Pfeilseite. Prüfe, ob die Naht dort liegt, wohin der Pfeil zeigt.',
        'an der Bezugs-Strichlinie': 'Strichlinie heisst Gegenseite. Prüfe, ob die Naht gegenüber dem Pfeil liegt.',
        'über und unter der Volllinie': 'So zeichnet man eine Naht auf beiden Seiten. Hier ist nur eine Seite geschweisst.',
      };
      return [wahl('Das Symbol steht …', p.o[0], R, alle.filter((x) => x !== R).map((x) => [x, why[x]] as [string, string]))];
    },
    tipps: () => ['Zuerst: Auf welche Ecke zeigt der Pfeil? Das ist die Pfeilseite.', 'Liegt die Naht dort: Symbol auf die Volllinie. Liegt sie gegenüber: an die Strichlinie.', 'Beidseitig: Symbol über und unter der Volllinie. Die Strichlinie entfällt dann.'],
    loesung: (p) => [p.naht === 'beide' ? 'Naht auf beiden Seiten: Symbol <b>über und unter der Volllinie</b>, ohne Strichlinie (symmetrische Naht).' : p.naht === p.pfeil ? 'Die Naht liegt auf der Pfeilseite: Symbol <b>auf der Bezugs-Volllinie</b>.' : 'Die Naht liegt auf der Gegenseite: Symbol <b>an der Bezugs-Strichlinie</b>.'],
  }),

  task({
    id: 'sw4', karte: 'begriffe', stufe: 2, familie: 'bild', title: 'HV-Naht: Wohin zeigt der Pfeil?', src: 'Buch S. 127',
    gen: () => ({ fase: pick(['links', 'rechts'] as const), o: o5() }),
    draw: (p) => hvNaht({ fase: p.fase, pfeil: null }),
    text: (p) => `Blech ${p.fase === 'links' ? 1 : 2} ist für die HV-Naht angeschrägt, das andere Blech nicht. Die HV-Naht ist unsymmetrisch.`,
    asks: (p) => {
      const b = p.fase === 'links' ? 1 : 2, nb = 3 - b;
      return [
        wahl('a) Die Pfeillinie zeigt auf …', p.o[0], `Blech ${b} (angeschrägt)`, [[`Blech ${nb} (gerade Kante)`, 'Bei unsymmetrischen Nähten zeigt der Pfeil auf das Teil mit der Nahtvorbereitung.'], ['die Mitte der Fuge', 'Die Mitte sagt nicht, welches Blech angeschrägt wird. Darum zeigt der Pfeil auf das angeschrägte.']]),
        wahl('b) Welche Naht hat auch eine Vorbereitung nur an einem Teil?', p.o[1], 'HY-Naht', [['V-Naht', 'Bei der V-Naht sind beide Bleche angeschrägt.'], ['I-Naht', 'Bei der I-Naht ist kein Blech angeschrägt.'], ['U-Naht', 'Bei der U-Naht sind beide Bleche bearbeitet.']]),
      ];
    },
    tipps: () => ['HV = halbe V-Naht: nur ein Blech wird angeschrägt.', 'Das Buch sagt: Bei unsymmetrischen Nähten zeigt die Pfeillinie auf das Teil, an dem die Nahtvorbereitung gemacht wird.', 'Halb-Nähte: HV, HY, HU.'],
    loesung: (p) => [`Die Pfeillinie zeigt auf <b>Blech ${p.fase === 'links' ? 1 : 2}</b>, das angeschrägte Blech.`, 'Unsymmetrisch sind die «Halb-Nähte» HV, HY und HU.'],
    loesungsbild: (p) => hvNaht({ fase: p.fase, pfeil: p.fase }),
  }),

  // ---------------- Karte «symbole»: Grundsymbole und kombinierte Symbole ----------------
  task({
    id: 'sw5', karte: 'symbole', stufe: 1, familie: 'bild', title: 'Wie heisst diese Naht?', src: 'Buch S. 127–128',
    gen: () => ({ sym: pick(ALLE), o: o5() }),
    draw: (p) => symbolGross(p.sym),
    text: () => 'Benenne das Grundsymbol auf der Bezugslinie.',
    asks: (p) => [wahl('Nahtart', p.o[0], SYM[p.sym], FAMILIE[p.sym].map((f) => [SYM[f], `${SYM[f]}: ${MERK[f]}.`] as [string, string]))],
    tipps: (p) => ['Schau zuerst die Grundform an: Striche, Dreieck, Kreis oder Bogen?', 'Hat das Symbol einen Steg (senkrechten Strich unten)? Dann Y, U, HY oder HU.', `Hier: ${MERK[p.sym]}.`],
    loesung: (p) => [`<b>${SYM[p.sym]}</b>: ${MERK[p.sym]}.`],
  }),

  task({
    id: 'sw6', karte: 'symbole', stufe: 2, familie: 'umgekehrt', title: 'Welches Symbol gehört zur Naht?', src: 'Buch S. 127–128',
    gen: () => {
      const sym = pick(ALLE);
      const fam = [...FAMILIE[sym]];
      const reihe = mische(4);
      const syms = reihe.map((i) => (i === 0 ? sym : fam[i - 1]));
      return { sym, syms };
    },
    draw: (p) => symbolTafel(p.syms.map((x) => ({ sym: x }))),
    text: (p) => `Welches Symbol zeichnest du für die <b>${SYM[p.sym]}</b>?`,
    asks: (p) => [{ kind: 'choice' as const, k: 'Symbol', opts: ['A', 'B', 'C', 'D'], a: p.syms.indexOf(p.sym), why: p.syms.map((x, i) => (x === p.sym ? undefined : `${'ABCD'[i]} ist die ${SYM[x]}: ${MERK[x]}.`)) }],
    tipps: () => ['Stumpfnähte (I, V, Y, HV, HY, U, HU) zeigen die Form der Fuge im Schnitt.', 'Punkt- und Liniennähte zeigen einen Kreis. Mitten auf der Linie = Widerstand.', 'Kehlnaht = Dreieck.'],
    loesung: (p) => [`Richtig ist <b>${'ABCD'[p.syms.indexOf(p.sym)]}</b>: ${MERK[p.sym]}.`],
  }),

  task({
    id: 'sw7', karte: 'symbole', stufe: 2, familie: 'begruenden', title: 'Symmetrische Nähte: DV, DHV, DU', src: 'Buch S. 127, 129',
    gen: () => ({ sym: pick(['V', 'HV', 'U'] as const), o: o5() }),
    draw: (p) => symbolGross(p.sym, { seite: 'beide' }),
    text: () => 'Das gleiche Symbol steht über und unter der Bezugs-Volllinie. Eine Strichlinie fehlt.',
    asks: (p) => {
      const N: Record<string, string> = { V: 'Doppel-V-Naht (DV-Naht)', HV: 'Doppel-HV-Naht (DHV-Naht)', U: 'Doppel-U-Naht (DU-Naht)' };
      const andere = (['V', 'HV', 'U'] as const).filter((x) => x !== p.sym);
      return [
        wahl('a) Nahtart', p.o[0], N[p.sym], andere.map((x) => [N[x], `Die ${N[x]} zeigt oben und unten das Symbol der ${SYM[x]}.`] as [string, string])),
        wahl('b) Warum fehlt die Bezugs-Strichlinie?', p.o[1], 'symmetrische Naht, beide Seiten gleich', [['Naht liegt nur auf der Gegenseite', 'Dann stünde das Symbol an der Strichlinie, und die Strichlinie wäre da.'], ['Strichlinie ist nur bei Kehlnähten', 'Die Strichlinie gibt es bei allen Nahtarten, ausser bei symmetrischen Nähten.']]),
      ];
    },
    tipps: () => ['Symbol oben und unten = Naht auf beiden Seiten.', 'Das Buch: Bei symmetrischen Nähten entfällt die Bezugs-Strichlinie.', 'Doppel-V heisst auch X-Naht, Doppel-HV auch K-Naht.'],
    loesung: (p) => [`a) ${({ V: 'Doppel-V-Naht (DV)', HV: 'Doppel-HV-Naht (DHV)', U: 'Doppel-U-Naht (DU)' } as Record<string, string>)[p.sym]}.`, 'b) Die Naht ist symmetrisch, beide Seiten sind gleich. Die Bezugs-Strichlinie entfällt.'],
  }),

  task({
    id: 'sw8', karte: 'symbole', stufe: 2, familie: 'waswaere', title: 'Welche Naht passt zur Aufgabe?', src: 'Buch S. 128',
    gen: () => ({ fall: pick([0, 1, 2, 3, 4]), o: o5() }),
    text: (p) => ['Ein Gewindebolzen wird stumpf auf eine Platte geschweisst.', 'Eine Punktschweisszange verbindet zwei Bleche mit einzelnen Punkten.', 'Ein Tank aus dünnem Blech wird mit zwei Rollen-Elektroden dicht verschweisst.', 'Zwei dünne Blechränder werden hochgebogen und oben zusammengeschmolzen.', 'Auf eine verschlissene Welle wird eine harte Schicht aufgeschweisst.'][p.fall],
    draw: (p) => symbolTafel((['bolzen', 'punktW', 'rolleW', 'boerdel', 'auftrag'] as Sym[]).filter((_, i) => i !== (p.fall + 2) % 5).map((x) => ({ sym: x }))),
    asks: (p) => {
      const S: Sym[] = ['bolzen', 'punktW', 'rolleW', 'boerdel', 'auftrag'];
      const syms = S.filter((_, i) => i !== (p.fall + 2) % 5);
      return [{ kind: 'choice' as const, k: 'Symbol', opts: ['A', 'B', 'C', 'D'], a: syms.indexOf(S[p.fall]), why: syms.map((x, i) => (x === S[p.fall] ? undefined : `${'ABCD'[i]} ist die ${SYM[x]}.`)) }];
    },
    tipps: () => ['Kreis mitten auf der Linie = Widerstandsschweissen (Zange oder Rollen).', 'Kreis mit zwei Strichen = Linie statt Punkt.', 'Kreis mit Kreuz = Bolzen, zwei Bogen nebeneinander = Auftrag.'],
    loesung: (p) => [`Richtig: <b>${SYM[(['bolzen', 'punktW', 'rolleW', 'boerdel', 'auftrag'] as Sym[])[p.fall]]}</b>.`],
  }),

  // ---------------- Karte «zusatz»: Zusatzsymbole ----------------
  task({
    id: 'sw9', karte: 'zusatz', stufe: 1, familie: 'bild', title: 'Nahtoberfläche: flach, konvex, konkav', src: 'Buch S. 129',
    gen: () => ({ art: pick(['flach', 'konvex', 'konkav'] as const), o: o5() }),
    draw: (p) => symbolGross(p.art === 'konkav' ? 'kehl' : 'V', { zusatz: p.art }),
    text: (p) => `Über dem Symbol der ${p.art === 'konkav' ? 'Kehlnaht' : 'V-Naht'} steht ein Zusatzsymbol. Was verlangt es?`,
    asks: (p) => {
      const T = { flach: 'Naht flach nachbearbeitet', konvex: 'Naht konvex (gewölbt)', konkav: 'Naht konkav (hohl)' };
      const W = { flach: 'Flach = gerader Strich über dem Symbol.', konvex: 'Konvex = Bogen nach oben, wie ein Hügel.', konkav: 'Konkav = Bogen nach unten, wie eine Schale.' };
      return [
        wahl('a) Bedeutung', p.o[0], T[p.art], (['flach', 'konvex', 'konkav'] as const).filter((x) => x !== p.art).map((x) => [T[x], W[x]] as [string, string])),
      ];
    },
    tipps: () => ['Das Zusatzsymbol zeigt die Form der Nahtoberfläche.', 'Strich = flach, Bogen nach oben = gewölbt, Bogen nach unten = hohl.', 'Denk an die Form der Naht im Schnitt: gerade, Hügel oder Schale.'],
    loesung: (p) => [{ flach: 'Strich: <b>flach nachbearbeitet</b> (z. B. geschliffen).', konvex: 'Bogen nach oben: <b>konvex, gewölbt</b>.', konkav: 'Bogen nach unten: <b>konkav, hohl</b>.' }[p.art], 'Das Lösungsbild zeigt die Naht im Schnitt.'],
    loesungsbild: (p) => oberflaeche(p.art),
  }),

  task({
    id: 'sw10', karte: 'zusatz', stufe: 2, familie: 'bild', title: 'Ringsum und Baustelle', src: 'Buch S. 128–129',
    gen: () => ({ a: pick([3, 4, 5, 6]), ring: pick([true, false]), bau: pick([true, false]), o: o5() }),
    draw: (p) => {
      // mindestens ein Zusatz
      const ring = p.ring || !p.bau;
      return symbolGross('kehl', { ringsum: ring, baustelle: p.bau, mass: `a${p.a}` });
    },
    text: () => 'Lies die Schweissangabe vollständig.',
    asks: (p) => {
      const ring = p.ring || !p.bau;
      return [
        { k: 'a) Nahtdicke a', unit: 'mm', v: p.a, d: 0 },
        wahl('b) Der Kreis an der Ecke der Pfeillinie', p.o[0], ring ? 'ist da: Naht läuft ringsum' : 'fehlt: Naht nur an einer Stelle', [[ring ? 'fehlt: Naht nur an einer Stelle' : 'ist da: Naht läuft ringsum', ring ? 'Schau genau: Der kleine Kreis am Knick bedeutet «ringsum verlaufend».' : 'Ohne Kreis gilt die Naht nur für die Stelle, auf die der Pfeil zeigt.'], ['ist da: Naht ist eine Punktnaht', 'Eine Punktnaht hätte einen Kreis auf der Bezugslinie, nicht am Knick.']]),
        wahl('c) Die Fahne', p.o[1], p.bau ? 'ist da: Baustellennaht' : 'fehlt: Naht in der Werkstatt', [[p.bau ? 'fehlt: Naht in der Werkstatt' : 'ist da: Baustellennaht', p.bau ? 'Die Fahne am Knick heisst: Diese Naht wird auf der Baustelle geschweisst.' : 'Ohne Fahne wird in der Werkstatt geschweisst.'], ['ist da: Naht wird geprüft', 'Die Fahne sagt nichts über die Prüfung. Sie steht für die Baustelle.']]),
      ];
    },
    tipps: () => ['Zuerst das Symbol und die Zahl davor: a = Nahtdicke.', 'Kleiner Kreis am Knick von Pfeillinie und Bezugslinie = ringsum verlaufend.', 'Fahne am Knick = Baustellennaht.'],
    loesung: (p) => {
      const ring = p.ring || !p.bau;
      return [`Kehlnaht, Nahtdicke a = ${p.a} mm${ring ? ', ringsum verlaufend' : ''}${p.bau ? ', auf der Baustelle geschweisst' : ''}.`];
    },
  }),

  task({
    id: 'sw11', karte: 'zusatz', stufe: 2, familie: 'bild', title: 'Gegenlage und Wurzelüberhöhung', src: 'Buch S. 129',
    gen: () => ({ art: pick(['gegenlage', 'wurzel'] as const), sym: pick(['V', 'I'] as const), o: o5() }),
    draw: (p) => symbolGross(p.sym, { gegenlage: p.art === 'gegenlage', wurzel: p.art === 'wurzel' }),
    text: (p) => `Unter dem Symbol der ${SYM[p.sym]} steht ein Zusatzsymbol.`,
    asks: (p) => {
      const R = p.art === 'gegenlage' ? 'Gegenlage' : 'Wurzelüberhöhung';
      return [
        wahl('a) Zusatzsymbol', p.o[0], R, [[p.art === 'gegenlage' ? 'Wurzelüberhöhung' : 'Gegenlage', p.art === 'gegenlage' ? 'Die Wurzelüberhöhung ist ein gefüllter Halbkreis.' : 'Die Gegenlage ist ein offener Halbkreis (Schale).'], ['konvex (gewölbt)', 'Konvex steht über dem Symbol und betrifft die Oberfläche der Decklage.'], ['ringsum verlaufend', 'Ringsum ist ein kleiner Kreis am Knick der Pfeillinie.']]),
        wahl('b) Wo ist das auf dem Werkstück?', p.o[1], 'auf der Unterseite der Naht', [['auf der Oberseite der Naht', 'Die Oberseite ist die Decklage, die das Grundsymbol zeigt.'], ['neben der Naht im Blech', 'Zusatzsymbole beschreiben die Naht, nicht das Blech daneben.']]),
      ];
    },
    tipps: () => ['Halbkreis unter dem Symbol = etwas an der Unterseite der Naht.', 'Offen (Schale) = Gegenlage: eine zusätzliche Lage von unten.', 'Gefüllt = Wurzelüberhöhung: die Wurzel steht unten vor.'],
    loesung: (p) => [p.art === 'gegenlage' ? 'Offener Halbkreis: <b>Gegenlage</b>. Von der Unterseite wird eine Lage gegengeschweisst.' : 'Gefüllter Halbkreis: <b>Wurzelüberhöhung</b>. Die Wurzel steht unten über das Blech vor.'],
  }),

  task({
    id: 'sw12', karte: 'zusatz', stufe: 3, familie: 'bild', title: 'Angaben in der Gabel lesen', src: 'Buch S. 129',
    gen: () => ({ proz: pick([['111', 'Lichtbogenhandschweissen'], ['135', 'Metall-Aktivgasschweissen (MAG)'], ['141', 'Wolfram-Inertgasschweissen (WIG)']] as const), gr: pick(['B', 'C', 'D']), pos: pick(['PA', 'PB']), o: o5() }),
    draw: (p) => gabelBild([`${p.proz[0]}/ISO 5817-${p.gr}/`, `ISO 6947-${p.pos}`]),
    text: (p) => `In der Gabel steht: <b>${p.proz[0]}/ISO 5817-${p.gr}/ISO 6947-${p.pos}</b>. Die Kennzahl ${p.proz[0]} bedeutet ${p.proz[1]}.`,
    asks: (p) => [
      wahl(`a) ${p.proz[0]} ist …`, p.o[0], 'das Schweissverfahren (Prozess)', [['die Bewertungsgruppe', `Die Bewertungsgruppe ist der Buchstabe ${p.gr} nach ISO 5817.`], ['die Arbeitsposition', `Die Arbeitsposition ist ${p.pos} nach ISO 6947.`], ['der Zusatzwerkstoff', 'Den Zusatzwerkstoff gibt man mit einer eigenen Bezeichnung an.']]),
      wahl(`b) ISO 5817-${p.gr} ist …`, p.o[1], 'die Bewertungsgruppe', [['das Schweissverfahren', `Das Verfahren ist die Kennzahl ${p.proz[0]}.`], ['der Zusatzwerkstoff', 'Den Zusatzwerkstoff gibt man z. B. mit ISO 2560 an.']]),
      wahl(`c) ISO 6947-${p.pos} ist …`, p.o[2], 'die Arbeitsposition', [['die Bewertungsgruppe', `Die Bewertungsgruppe ist ${p.gr}.`], ['das Schweissverfahren', `Das Verfahren ist ${p.proz[0]}.`], ['der Zusatzwerkstoff', 'Den Zusatzwerkstoff gibt man mit einer eigenen Bezeichnung an.']]),
      wahl('d) Das Halbkreis-Symbol unter dem V bedeutet …', p.o[3], 'Gegenlage', [['Wurzelüberhöhung', 'Die Wurzelüberhöhung ist ein gefüllter Halbkreis.'], ['ringsum verlaufend', 'Ringsum ist ein kleiner Kreis am Knick der Pfeillinie.'], ['konvex (gewölbt)', 'Konvex ist ein Bogen über dem Symbol und betrifft die Decklage.']]),
    ],
    tipps: () => ['In der Gabel stehen: Verfahren, Bewertungsgruppe, Arbeitsposition, Zusatzwerkstoff.', 'Zahl vorne = Prozess-Kennzahl (ISO 4063). ISO 5817 = Bewertungsgruppe (B, C, D).', 'ISO 6947 = Arbeitsposition (PA = Wannenposition).'],
    loesung: (p) => [`${p.proz[0]} = ${p.proz[1]} (Kennzahl nach ISO 4063).`, `ISO 5817-${p.gr} = Bewertungsgruppe ${p.gr}. ISO 6947-${p.pos} = Arbeitsposition ${p.pos}${p.pos === 'PA' ? ' (Wannenposition)' : ''}.`, 'Halbkreis unter dem V = Gegenlage.'],
  }),

  // ---------------- Karte «bemassung»: Kehlnaht a/z, unterbrochene Nähte ----------------
  task({
    id: 'sw13', karte: 'bemassung', stufe: 2, familie: 'rechnen', title: 'Kehlnaht: a aus z', src: 'Buch S. 130',
    gen: () => ({ z: pick([4, 5, 6, 7, 8, 10, 12]) }),
    draw: (p) => kehlnaht({ z: `${p.z} mm`, a: '?' }),
    text: (p) => `Auf der Zeichnung steht <b>z${p.z}</b> an einer Kehlnaht. Die Kehlnaht ist ein gleichschenkliges, rechtwinkliges Dreieck. Wie gross ist die Nahtdicke a?`,
    asks: (p) => [{ k: 'Nahtdicke a', unit: 'mm', v: p.z / W2, d: 1, tol: 0.02 }],
    fehler: (p) => [{ ask: 0, v: p.z * W2, msg: 'Du hast mit √2 multipliziert. a ist die Höhe und damit kleiner als z: a = z : √2.' }, { ask: 0, v: p.z / 2, msg: 'z : 2 ist zu klein. Die Höhe im gleichschenkligen Dreieck ist z : √2 ≈ 0,7 · z.' }],
    tipps: () => ['z = Schenkellänge, a = Höhe des Dreiecks (vom rechten Winkel zur Nahtoberfläche).', 'Im halben Quadrat gilt: z = a · √2.', 'Umgestellt: a = z : √2 ≈ 0,7 · z.'],
    loesung: (p) => ['a = z : √2', `a = ${p.z} mm : 1,414 = <b>${fmt(p.z / W2, 1)} mm</b>`, `Kontrolle: 0,7 · ${p.z} = ${fmt(0.7 * p.z, 1)} mm ✓`],
  }),

  task({
    id: 'sw14', karte: 'bemassung', stufe: 2, familie: 'umgekehrt', title: 'Kehlnaht: z aus a', src: 'Buch S. 130',
    gen: () => ({ a: pick([3, 4, 5, 6, 7, 8]) }),
    draw: (p) => kehlnaht({ a: `${p.a} mm`, z: '?' }),
    text: (p) => `Die Zeichnung verlangt <b>a${p.a}</b>. Der Schweisser misst mit der Lehre aber die Schenkellänge z. Welches z muss er erreichen?`,
    asks: (p) => [{ k: 'Schenkellänge z', unit: 'mm', v: p.a * W2, d: 1, tol: 0.02 }],
    fehler: (p) => [{ ask: 0, v: p.a / W2, msg: 'Du hast durch √2 geteilt. z ist die Schenkellänge und grösser als a: z = a · √2.' }, { ask: 0, v: p.a * 2, msg: 'a · 2 ist zu gross. Richtig ist a · √2 ≈ a · 1,4.' }],
    tipps: () => ['a ist die Höhe, z die Schenkellänge. z ist immer grösser.', 'z = a · √2.', '√2 ≈ 1,414.'],
    loesung: (p) => ['z = a · √2', `z = ${p.a} mm · 1,414 = <b>${fmt(p.a * W2, 1)} mm</b>`],
  }),

  task({
    id: 'sw15', karte: 'bemassung', stufe: 1, familie: 'schaetzen', title: 'Kopfrechnen: a ≈ 0,7 · z', src: 'Buch S. 130',
    gen: () => ({ z: pick([5, 6, 7, 8, 9, 10, 14, 20]), o: o5() }),
    draw: (p) => kehlnaht({ z: `${p.z} mm`, a: '?', zeige: 'beide' }),
    text: (p) => `Ohne Rechner: Eine Kehlnaht hat z = ${p.z} mm. Welcher Wert für a liegt am nächsten?`,
    asks: (p) => {
      const a = p.z / W2;
      return [wahl('a ≈', p.o[0], `${fmt(r1(a), 1)} mm`, [[`${fmt(r1(p.z * W2), 1)} mm`, 'Das ist z · 1,4. a ist kleiner als z.'], [`${fmt(r1(p.z / 2), 1)} mm`, 'Das ist z : 2. a ist etwa 0,7 · z.']])];
    },
    tipps: () => ['Faustregel: a ≈ 0,7 · z.', '0,7 · 10 = 7, also 0,7 · z = z − 3 Zehntel von z.', 'Umgekehrt: z ≈ 1,4 · a.'],
    loesung: (p) => [`0,7 · ${p.z} mm ≈ <b>${fmt(r1(p.z / W2), 1)} mm</b>`],
  }),

  task({
    id: 'sw16', karte: 'bemassung', stufe: 2, familie: 'rechnen', title: 'Unterbrochene Kehlnaht lesen', src: 'Buch S. 130',
    gen: () => {
      const n = pick([2, 3, 4]), l = pick([20, 25, 30, 40]), e = pick([10, 15, 20, 30]), v = pick([20, 25, 30]), a = pick([3, 4, 5]);
      return { n, l, e, v, a, o: o5() };
    },
    draw: (p) => unterbrochen({ ...p, bildlich: true, symbolisch: true, zeigeMasse: false }),
    text: (p) => `Die Angabe heisst <b>a${p.a} ◺ ${p.n}×${p.l} (${p.e})</b>. Das Vormass ist v = ${p.v} mm. Lies die Angabe und rechne.`,
    asks: (p) => [
      { k: 'a) Anzahl Einzelnähte n', unit: '', v: p.n, d: 0 },
      { k: 'b) Einzelnahtlänge l', unit: 'mm', v: p.l, d: 0 },
      { k: 'c) Nahtabstand e', unit: 'mm', v: p.e, d: 0 },
      { k: 'd) Vom Blechanfang bis zum Ende der letzten Naht', unit: 'mm', v: p.v + p.n * p.l + (p.n - 1) * p.e, d: 0 },
      { k: 'e) Geschweisste Länge gesamt', unit: 'mm', v: p.n * p.l, d: 0 },
    ],
    fehler: (p) => [
      { ask: 3, v: p.v + p.n * p.l + p.n * p.e, msg: `Es gibt nur ${p.n - 1} Abstände zwischen ${p.n} Nähten, nicht ${p.n}.` },
      { ask: 3, v: p.n * p.l + (p.n - 1) * p.e, msg: 'Das Vormass v fehlt. Die erste Naht beginnt erst nach v.' },
      { ask: 4, v: p.n * p.l + (p.n - 1) * p.e, msg: 'Die Abstände e sind nicht geschweisst. Nur n · l zählt.' },
    ],
    tipps: () => ['Reihenfolge: Nahtdicke, Symbol, n × l, (e) in Klammern.', 'Zwischen n Nähten liegen n − 1 Abstände.', 'Länge bis Nahtende = v + n · l + (n − 1) · e.'],
    loesung: (p) => [`a${p.a}: Nahtdicke a = ${p.a} mm · ${p.n}×${p.l}: n = ${p.n} Nähte, je l = ${p.l} mm · (${p.e}): Abstand e = ${p.e} mm.`, 'L = v + n · l + (n − 1) · e', `L = ${p.v} + ${p.n} · ${p.l} + ${p.n - 1} · ${p.e} = <b>${p.v + p.n * p.l + (p.n - 1) * p.e} mm</b>`, `Geschweisst: n · l = ${p.n} · ${p.l} = <b>${p.n * p.l} mm</b>`],
  }),

  task({
    id: 'sw17', karte: 'bemassung', stufe: 2, familie: 'umgekehrt', title: 'Bildlich → symbolisch: richtige Angabe', src: 'Buch S. 130',
    gen: () => {
      let l = pick([20, 30, 40]), e = pick([10, 15, 20]);
      if (l === e) e = 10;
      return { n: pick([2, 3, 4]), l, e, v: pick([20, 30]), a: pick([3, 4, 5]), o: o5() };
    },
    draw: (p) => unterbrochen({ ...p, bildlich: true }),
    text: (p) => `Die unterbrochene Kehlnaht ist bildlich bemasst. Die Nahtdicke ist a = ${p.a} mm. Welche symbolische Angabe stimmt?`,
    asks: (p) => [wahl('Angabe rechts vom Symbol', p.o[0], `a${p.a} ◺ ${p.n}×${p.l} (${p.e})`, [
      [`a${p.a} ◺ ${p.n}×${p.e} (${p.l})`, 'Länge und Abstand vertauscht. Ohne Klammer steht die Nahtlänge l, in Klammern der Abstand e.'],
      [`a${p.a} ◺ ${p.l}×${p.n} (${p.e})`, 'Zuerst kommt die Anzahl n, dann die Länge l.'],
      [`z${p.a} ◺ ${p.n}×${p.l} (${p.e})`, 'z ist die Schenkellänge. Hier ist die Nahtdicke a gegeben.'],
    ])],
    tipps: () => ['Zähle die Einzelnähte: das ist n.', 'Ohne Klammer: Länge einer Naht l. In Klammern: Abstand e.', 'Schreibweise: a ◺ n × l (e).'],
    loesung: (p) => [`${p.n} Nähte, je ${p.l} mm lang, Abstand ${p.e} mm: <b>a${p.a} ◺ ${p.n}×${p.l} (${p.e})</b>. Das Vormass v = ${p.v} mm steht als normales Mass.`],
  }),

  task({
    id: 'sw18', karte: 'bemassung', stufe: 3, familie: 'kette', title: 'Wie viel Schweissgut braucht die Doppelkehlnaht?', src: 'eigene Aufgabe, Buch S. 130', knobel: true,
    gen: () => ({ a: pick([3, 4, 5]), n: pick([2, 3, 4]), l: pick([30, 40, 50, 60]) }),
    draw: (p) => kehlnaht({ a: `${p.a} mm`, zeige: 'a' }),
    text: (p) => `Eine Doppel-Kehlnaht ist angegeben mit <b>a${p.a} ◺ ${p.n}×${p.l}</b> auf beiden Seiten. Annahme: Die Nahtoberfläche ist flach, ohne Überhöhung. Dichte Stahl ρ = 7,85 g/cm³.`,
    asks: (p) => {
      const A = p.a * p.a, L = 2 * p.n * p.l, V = A * L;
      return [
        { k: 'a) Querschnitt einer Naht A', unit: 'mm²', v: A, d: 0 },
        { k: 'b) Geschweisste Länge beide Seiten', unit: 'mm', v: L, d: 0 },
        { k: 'c) Volumen V', unit: 'cm³', v: V / 1000, d: 2 },
        { k: 'd) Masse m', unit: 'g', v: (V / 1000) * 7.85, d: 1 },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: (p.a * p.a) / 2, msg: 'a ist die Höhe, nicht der Schenkel. A = z² : 2 = (a · √2)² : 2 = a².' },
      { ask: 1, v: p.n * p.l, msg: 'Doppel-Kehlnaht: Die Nähte liegen auf beiden Seiten. Mal 2.' },
    ],
    tipps: () => ['Querschnitt = halbes Quadrat mit Seite z: A = z² : 2.', 'Mit z = a · √2 wird A = a².', 'V = A · L, dann mm³ : 1000 = cm³ und m = ρ · V.'],
    loesung: (p) => {
      const A = p.a * p.a, L = 2 * p.n * p.l, V = A * L;
      return ['A = a²', `A = ${p.a}² = <b>${A} mm²</b>`, `L = 2 · ${p.n} · ${p.l} mm = <b>${L} mm</b>`, `V = A · L = ${A} · ${L} = ${V} mm³ = <b>${fmt(V / 1000, 2)} cm³</b>`, `m = ρ · V = 7,85 g/cm³ · ${fmt(V / 1000, 2)} cm³ = <b>${fmt((V / 1000) * 7.85, 1)} g</b>`];
    },
  }),

  task({
    id: 'sw19', karte: 'bemassung', stufe: 3, familie: 'fehler', title: 'Fehler finden: Aussagen zur Angabe', src: 'Buch S. 129–130',
    gen: () => ({ a: pick([3, 4, 5]), n: pick([2, 3]), l: pick([20, 30]), e: pick([10, 30]), falsch: pick([0, 1, 2, 3]), o: o5() }),
    draw: (p) => unterbrochen({ n: p.n, l: p.l, e: p.e, v: 25, a: p.a, bildlich: false, symbolisch: true }),
    text: (p) => {
      const A = [
        [`«a${p.a} heisst: Die Höhe des Dreiecks ist ${p.a} mm.»`, `«a${p.a} heisst: Die Schenkellänge ist ${p.a} mm.»`],
        [`«Es gibt ${p.n} Einzelnähte.»`, `«Es gibt ${p.n + 1} Einzelnähte.»`],
        [`«Zwischen den Nähten sind ${p.e} mm frei.»`, `«Jede Naht ist ${p.e} mm lang.»`],
        ['«Das Symbol auf der Volllinie heisst: Naht auf der Pfeilseite.»', '«Das Symbol auf der Volllinie heisst: Naht auf der Gegenseite.»'],
      ];
      return `Lena erklärt die Angabe. Welche Aussage ist <b>falsch</b>?<br>${A.map((x, i) => `${i + 1}. ${x[i === p.falsch ? 1 : 0]}`).join('<br>')}`;
    },
    asks: (p) => {
      const W = ['a ist die Höhe. Die Schenkellänge wäre z.', `n × l: ${p.n} Nähte.`, `In Klammern steht der Abstand e = ${p.e} mm, die Länge ist l = ${p.l} mm.`, 'Volllinie = Pfeilseite.'];
      return [{ kind: 'choice' as const, k: 'Falsche Aussage', opts: ['1', '2', '3', '4'], a: p.falsch, why: W.map((_, i) => (i === p.falsch ? undefined : `Aussage ${i + 1} stimmt.`)) }];
    },
    tipps: () => ['Prüfe jede Aussage einzeln mit dem Bild.', 'a = Höhe, z = Schenkel. n × l (e).', 'Volllinie = Pfeilseite, Strichlinie = Gegenseite.'],
    loesung: (p) => [`Falsch ist Aussage <b>${p.falsch + 1}</b>. ${['a ist die Höhe des Dreiecks. Die Schenkellänge heisst z.', `Die Zahl vor dem × ist n = ${p.n}.`, `Die Zahl in Klammern ist der Abstand e. Die Nahtlänge ist l = ${p.l} mm.`, 'Symbol auf der Volllinie = Pfeilseite.'][p.falsch]}`],
  }),

  // ---------------- Klebe-, Falz-, Druckfügeverbindungen (Buch S. 130) ----------------
  task({
    id: 'sw20', karte: 'symbole', stufe: 1, familie: 'umgekehrt', title: 'Kleben, Falzen, Druckfügen: welches Symbol?', src: 'Buch S. 130',
    gen: () => {
      const alle: Fuege[] = ['flaeche', 'schraeg', 'falz', 'druck'];
      const reihe = mische(4).map((i) => alle[i]);
      return { reihe, ziel: pick(alle) };
    },
    draw: (p) => fuegeTafel({ reihe: p.reihe, namen: false }),
    text: (p) => `Welches Symbol zeichnest du für die <b>${FUEGE[p.ziel as Fuege].name}</b>?`,
    asks: (p) => [{ kind: 'choice' as const, k: 'Symbol', opts: ['A', 'B', 'C', 'D'], a: p.reihe.indexOf(p.ziel), why: p.reihe.map((x: Fuege, i: number) => (x === p.ziel ? undefined : `${'ABCD'[i]} ist die ${FUEGE[x].name}.`)) }],
    tipps: () => ['Die Symbole zeigen die Form der Verbindung.', 'Gefalzt = zwei ineinander gehakte Bogen.', 'Klebeverbindungen: Flächennaht = zwei waagrechte Striche, Schrägnaht = zwei schräge Striche.'],
    loesung: (p) => [`Richtig ist <b>${'ABCD'[p.reihe.indexOf(p.ziel)]}</b>: ${FUEGE[p.ziel as Fuege].name} (${FUEGE[p.ziel as Fuege].art}).`],
  }),

  task({
    id: 'sw21', karte: 'symbole', stufe: 2, familie: 'bild', title: 'Zeichnungsangabe lesen: Fügeverbindung', src: 'Buch S. 130',
    gen: () => ({ art: pick(['flaeche', 'schraeg', 'falz', 'druck'] as Fuege[]), o: o5() }),
    draw: (p) => fuegeBild(p.art, { name: false }),
    text: () => 'Oben siehst du die Bedeutung, unten die Zeichnungsangabe. Links steht das Symbol. Wie heisst die Nahtart, und zu welcher Verbindungsart gehört sie?',
    asks: (p) => {
      const art = p.art as Fuege;
      const namen = (['flaeche', 'schraeg', 'falz', 'druck'] as Fuege[]).filter((x) => x !== art);
      const ARTEN = ['Klebeverbindung', 'Falzverbindung', 'Druckfügeverbindung'];
      return [
        wahl('a) Nahtart', p.o[0], FUEGE[art].name, namen.map((x) => [FUEGE[x].name, `Das ist ein anderes Symbol: ${FUEGE[x].name}.`] as [string, string])),
        wahl('b) Verbindungsart', p.o[1], FUEGE[art].art, ARTEN.filter((x) => x !== FUEGE[art].art).map((x) => [x, `Schau das Bild «Bedeutung» an: Sind die Teile verklebt, gefalzt oder zusammengedrückt?`] as [string, string])),
      ];
    },
    tipps: () => ['Vergleiche das Symbol mit der Form im Bild «Bedeutung».', 'Zwei Striche = Klebeverbindung (waagrecht: Fläche, schräg: Schrägnaht).', 'Gehakte Bogen = Falz. Offenes Trapez = Druckfügen.'],
    loesung: (p) => [`<b>${FUEGE[p.art as Fuege].name}</b>, Verbindungsart <b>${FUEGE[p.art as Fuege].art}</b>.`, p.art === 'flaeche' ? 'Angabe 5×20: Masse aus dem Bild «Bedeutung» (5 und 20).' : p.art === 'falz' ? 'Angabe 6×7: Höhe 6, Falzbreite 7.' : p.art === 'druck' ? 'Angabe 5×4: Ø5 des Stempelabdrucks, Höhe 4.' : 'Die Schrägnaht hat im Buch nur das Symbol, ohne Masse.'],
  }),

  // ---------------- Machine World 3.5 (P59): Nahtarten und Schweissstösse ----------------
  task({
    id: 'sw22', karte: 'symbole', stufe: 2, familie: 'umgekehrt', title: 'Nahtart nach Machine World: welches Sinnbild?', src: 'nach Machine World S. 93, 106 (Aufgabe 3.5.10), Buch S. 127–129',
    gen: () => ({ i: pick([0, 1, 2, 3, 4, 5, 6]), r: mische(4) }),
    draw: (p) => symbolTafel(p.r.map((j) => MW_NAHT[p.i].tafel[j])),
    text: (p) => `Machine World nennt diese Naht <b>${MW_NAHT[p.i].mw}</b>. Welches Sinnbild zeichnest du?`,
    asks: (p) => {
      const n = MW_NAHT[p.i];
      return [{ kind: 'choice' as const, k: 'Sinnbild', opts: ['A', 'B', 'C', 'D'], a: p.r.indexOf(0), why: p.r.map((j, i) => (j === 0 ? undefined : `${'ABCD'[i]} ist die ${tafelName(n.tafel[j])}.`)) }];
    },
    tipps: () => ['Zeichne zuerst den Nahtquerschnitt: Wie sind die Kanten vorbereitet?', 'Das Sinnbild zeigt die Form der Fuge. Symbol oben und unten = beidseitige Naht.'],
    loesung: (p) => [`Richtig ist ${'ABCD'[p.r.indexOf(0)]}: ${tafelName(MW_NAHT[p.i].tafel[0])}.`, MW_NAHT[p.i].hinweis],
  }),

  task({
    id: 'sw23', karte: 'begriffe', stufe: 1, familie: 'bild', title: 'Schweissstösse erkennen', src: 'nach Machine World S. 93',
    gen: () => {
      const r = mische(4).map((i) => STOSS_ARTEN[i]);
      return { r, f: pick(STOSS_ARTEN) };
    },
    draw: (p) => stoesse(p.r),
    loesungsbild: (p) => stoesse(p.r, { namen: true }),
    text: (p) => `Werden Teile durch Schweissen verbunden, entsteht ein Schweissstoss. Welches Bild zeigt den <b>${STOSS_NAME[p.f]}</b>?`,
    asks: (p) => [{ kind: 'choice' as const, k: STOSS_NAME[p.f], opts: ['A', 'B', 'C', 'D'], a: p.r.indexOf(p.f), why: p.r.map((x, i) => (x === p.f ? undefined : `${'ABCD'[i]} ist der ${STOSS_NAME[x]}.`)) }],
    tipps: () => ['Stoss = Lage der Teile zueinander (Buch S. 127).', 'Stumpf: Kante an Kante in einer Ebene. Überlapp: übereinander. T: senkrecht auf die Fläche. Mehrfach: mehr als zwei Teile.'],
    loesung: (p) => [`${STOSS_NAME[p.f]}: Bild ${'ABCD'[p.r.indexOf(p.f)]}.`, 'Stumpfstoss: Teile in einer Ebene, Kante an Kante. Überlappstoss: Teile liegen übereinander. T-Stoss: ein Teil steht senkrecht auf dem anderen. Mehrfachstoss: drei oder mehr Teile treffen zusammen.'],
  }),
];

/** Nahtarten mit Namen nach Machine World S. 93; Sinnbild nach Tabellenbuch S. 127–129. tafel[0] ist richtig. */
type Taf = { sym: Sym; beide?: boolean };
const MW_NAHT: { mw: string; tafel: Taf[]; hinweis: string }[] = [
  { mw: 'V-Naht', tafel: [{ sym: 'V' }, { sym: 'Y' }, { sym: 'U' }, { sym: 'V', beide: true }], hinweis: 'Beide Kanten angeschrägt, ohne Steg. Mehrere Lagen: gleiches Sinnbild.' },
  { mw: 'X-Naht', tafel: [{ sym: 'V', beide: true }, { sym: 'V' }, { sym: 'U', beide: true }, { sym: 'HV', beide: true }], hinweis: 'Machine World sagt X-Naht. Das Tabellenbuch nennt sie Doppel-V-Naht (DV-Naht): Symbol V oben und unten, ohne Strichlinie.' },
  { mw: 'U-Naht', tafel: [{ sym: 'U' }, { sym: 'Y' }, { sym: 'V' }, { sym: 'U', beide: true }], hinweis: 'Runder Kelch mit Steg. Beidseitig: Doppel-U-Naht (DU-Naht).' },
  { mw: 'I-Naht', tafel: [{ sym: 'I' }, { sym: 'V' }, { sym: 'Y' }, { sym: 'stirn' }], hinweis: 'Gerade Kanten, keine Nahtvorbereitung (dünne Bleche).' },
  { mw: 'Bördelnaht', tafel: [{ sym: 'boerdel' }, { sym: 'auftrag' }, { sym: 'U' }, { sym: 'stirn' }], hinweis: 'Die Blechränder sind hochgebogen und werden oben zusammengeschmolzen.' },
  { mw: 'Kehlnaht', tafel: [{ sym: 'kehl' }, { sym: 'HV' }, { sym: 'V' }, { sym: 'halbsteil' }], hinweis: 'Eck- und T-Stösse: Dreieck. Nahtdicke a vor das Symbol, z. B. a5.' },
  { mw: 'Y-Naht', tafel: [{ sym: 'Y' }, { sym: 'V' }, { sym: 'HY' }, { sym: 'U' }], hinweis: 'V mit Steg: Die Kanten sind nur teilweise angeschrägt.' },
];
const tafelName = (t: Taf) => (t.beide ? ({ V: 'Doppel-V-Naht (DV-Naht)', U: 'Doppel-U-Naht (DU-Naht)', HV: 'Doppel-HV-Naht (DHV-Naht)' } as Record<string, string>)[t.sym] ?? SYM[t.sym] : SYM[t.sym]);
const STOSS_ARTEN: StossArt[] = ['stumpf', 'ueberlapp', 't', 'mehrfach'];
