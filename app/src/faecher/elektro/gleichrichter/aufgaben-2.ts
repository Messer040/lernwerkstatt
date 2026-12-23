// Glätten, Relaisspule schützen, Spannung stabilisieren (gl13 bis gl24). Nach Automatiker-Lehrgang S. 71–82.
import { task, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { eq, l, m, v } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ausw, ord, rfListe, rfLoesung, sauber, W, type Aussage } from '../../maschinen/hilfe';
import * as B from './bilder';
import { elko, mA, NENN, spitze, UF, welle } from './rechnen';
import { AL } from './aufgaben';

/** Last-Messreihe: Leerlaufspannung U0 und Innenwiderstand, Anzeige auf 0,1 V. */
export const reiheAus = (U0: number, Ri: number) => LAST.map((r) => +((U0 * r) / (r + Ri)).toFixed(1));
export const LAST = [2000, 1000, 680];
export const punkte = (u: number[]): [number, number][] => u.map((x, i) => [mA(x, LAST[i]), x]);
export const innen = (u: number[]) => (u[0] - u[2]) / (u[2] / LAST[2] - u[0] / LAST[0]);

export const GERAET = ['Spannungsmesser, Bereich V~', 'Spannungsmesser, Bereich V⎓', 'Strommesser, Bereich A⎓', 'Strommesser, Bereich A~'];
const SCHUTZTEXT: Record<'gut' | 'verpolt' | 'reihe', string> = {
  gut: 'Kathode an plus: Im Betrieb sperrt die Diode. Nach dem Ausschalten kann der Spulenstrom durch sie weiterfliessen.',
  verpolt: 'Kathode an 0 V: Die Diode leitet sofort, wenn 24 V anliegen. Das ist ein Kurzschluss an der Spule vorbei.',
  reihe: 'Die Diode liegt in Reihe. Das Relais zieht an, aber der Spulenstrom hat nach dem Ausschalten keinen Weg.',
};
export const schutzText = SCHUTZTEXT;

export const AUSSAGEN: Aussage[] = [
  ['Eine Freilaufdiode gehört nur an Spulen mit Gleichspannung.', true, 'Bei Wechselspannung würde sie in jeder zweiten Halbwelle leiten: Kurzschluss.'],
  ['Einen Varistor kann man nicht verpolen.', true, 'Er ist ein spannungsabhängiger Widerstand und wirkt in beiden Richtungen gleich.'],
  ['Mit Freilaufdiode fällt das Relais etwas später ab als ohne Schutz.', true, 'Der Strom kreist noch kurz durch Spule und Diode und hält das Magnetfeld. Meist sind es nur Millisekunden.'],
  ['Der Schutz schont vor allem den Kontakt, der die Spule ausschaltet.', true, 'Ohne Schutz entsteht am öffnenden Kontakt ein Lichtbogen. Er brennt den Kontakt ab.'],
  ['Im Betrieb fliesst durch die Freilaufdiode ein Teil des Spulenstroms.', false, 'Im Betrieb liegt sie in Sperrrichtung. Sie leitet erst nach dem Ausschalten.'],
  ['Ein Varistor begrenzt die Spannung an der Spule auf 0,7 V.', false, '0,7 V gilt für die Diode. Der Varistor leitet erst deutlich über der Betriebsspannung.'],
  ['Nach dem Ausschalten kehrt der Strom in der Spule seine Richtung um.', false, 'Der Strom fliesst in der Spule gleich weiter. Umgekehrt ist nur die Spannung an der Spule.'],
  ['Ein Varistor hat bei normaler Betriebsspannung einen kleinen Widerstand.', false, 'Sehr gross ist er dann, es fliesst fast nichts. Klein wird er erst bei Überspannung.'],
];

/** Vorwiderstand: U_E, U_Z, I_L, I_Z, gewählter Wert (E12), nächster grösserer Wert, Belastbarkeit. */
export const RV_WERTE = [
  { UE: 24, UZ: 12, IL: 20, IZ: 5, e: 470, g: 560, p: '0,5 W' }, { UE: 12, UZ: 5.1, IL: 20, IZ: 5, e: 270, g: 330, p: '0,25 W' },
  { UE: 24, UZ: 10, IL: 30, IZ: 5, e: 390, g: 470, p: '1 W' }, { UE: 12, UZ: 9.1, IL: 10, IZ: 5, e: 180, g: 220, p: '0,25 W' }, { UE: 15, UZ: 10, IL: 25, IZ: 5, e: 150, g: 180, p: '0,25 W' },
];
export const KENN = [{ UE: 15, UZ: 10, RV: 500 }, { UE: 20, UZ: 10, RV: 500 }, { UE: 18, UZ: 12, RV: 600 }, { UE: 24, UZ: 12, RV: 600 }, { UE: 15, UZ: 10, RV: 250 }];
const BLOCKWHY = ['Er macht aus der Netzspannung eine kleine Wechselspannung. Die Kurve bleibt eine Sinuskurve.', 'Er klappt die unteren Halbwellen nach oben. Die Spannung fällt noch bis auf 0 V.', 'Er füllt die Täler. Die Spannung ist fast glatt, aber noch wellig.', 'Er schneidet die Welligkeit ab und hält die Spannung genau konstant.'];
export const blockText = BLOCKWHY;

export const AUFGABEN_2: Task[] = sauber([
  task({
    id: 'gl13', karte: 'glaetten', stufe: 2, familie: 'kette', src: AL + '71–73, Aufgabe 14 (100 µF und 470 µF)',
    title: 'Glättungskondensator: Wie wellig?',
    gen: erst({ I: 36, C1: 100, C2: 470, z: 1, o: [[0, 1], [0, 1, 2]] }, () => { const [C1, C2] = pick([[100, 470], [220, 1000], [470, 2200], [1000, 4700]]); return { I: pick([20, 40, 50, 80]) * (C1 >= 470 ? 5 : 1), C1, C2, z: pick([0.5, 1, 2]), o: ord(2, 3) }; }),
    draw: () => B.verlaufBild('C', { du: 'ΔU', phasen: 'nr' }),
    text: (p) => `Eine Brücke B2 mit Kondensator speist eine Last mit ${m(`I_L = ${p.I} mA`)}. Zwischen zwei Spitzen vergehen 10 ms. So lange liefert nur der Kondensator (Näherung: ${eq('ΔU = I_L · t : C')}). a) In welcher Phase entlädt er sich? b) Wie gross ist die Welligkeit ΔU mit ${p.C1} µF? c) Und mit ${fmt(p.C2)} µF? d) Welche Kapazität brauchst du für ${fmt(p.z)} V Welligkeit? e) Der Laststrom verdoppelt sich. Was passiert mit ΔU?`,
    asks: (p) => [
      W('a) Entladen', p.o[0], 'Phase 2', [['Phase 1', 'In Phase 1 steigt die Spannung. Dort lädt der Gleichrichter den Kondensator nach.']]),
      { k: `b) ΔU mit ${p.C1} µF`, unit: 'V', v: welle(p.I, 10, p.C1) }, { k: `c) ΔU mit ${p.C2} µF`, unit: 'V', v: welle(p.I, 10, p.C2) },
      { k: 'd) C', unit: 'µF', v: (p.I * 10) / p.z },
      W('e) ΔU', p.o[1], 'wird doppelt so gross', [['wird halb so gross', 'Mehr Strom entlädt den Kondensator schneller. Die Spannung sinkt weiter ab.'], ['bleibt gleich gross', 'I_L steht in der Formel. Mehr Last heisst mehr Welligkeit.']]),
    ],
    fehler: (p) => [
      { ask: 1, v: p.C1 / (p.I * 10), msg: 'Bruch verkehrt: Oben steht I_L · t, unten C. Ein grosser Kondensator gibt wenig Welligkeit.' },
      { ask: 1, v: welle(p.I, 20, p.C1), msg: 'Bei B2 kommt alle 10 ms eine Spitze, nicht alle 20 ms.' },
      { ask: 1, v: welle(p.I, 10, p.C1) * 1000, msg: 'Einheiten prüfen: mA · ms gibt µAs. Durch µF gibt direkt Volt.' },
      { ask: 2, v: (welle(p.I, 10, p.C1) * p.C2) / p.C1, msg: 'Mehr Kapazität gibt weniger Welligkeit, nicht mehr.' },
      { ask: 3, v: p.I * 10 * p.z, msg: 'Umstellen: C = I_L · t : ΔU. Durch die Welligkeit teilen.' },
    ],
    tipps: () => ['Ein Kondensator ist wie ein Wassertank: Er wird kurz gefüllt und läuft dann langsam aus.', 'mA · ms = µAs, und µAs : µF = V. So brauchst du keine Zehnerpotenzen.', 'b) I_L · 10 ms : C. d) Umstellen: C = I_L · t : ΔU.'],
    loesung: (p) => [
      'a) Phase 2: Die Spannung sinkt langsam, der Kondensator gibt Ladung ab. In Phase 1 wird er geladen.',
      `b) ${eq(`${v('ΔU')} = ${m('I_L')} · t : C = ${p.I} mA · 10 ms : ${p.C1} µF = ${v(fmt(welle(p.I, 10, p.C1), welle(p.I, 10, p.C1) < 1 ? 3 : 2) + ' V')}`)}`,
      `c) ${eq(`${v('ΔU')} = ${p.I} mA · 10 ms : ${p.C2} µF = ${v(fmt(welle(p.I, 10, p.C2), welle(p.I, 10, p.C2) < 1 ? 3 : 2) + ' V')}`)}`,
      `d) ${eq(`C = ${m('I_L')} · t : ${v('ΔU')} = ${p.I} mA · 10 ms : ${fmt(p.z)} V = ${fmt((p.I * 10) / p.z)} µF`)}`,
      'e) Doppelter Strom, doppelte Welligkeit. In Wirklichkeit ist sie etwas kleiner, weil die nächste Halbwelle schon vor der Spitze wieder lädt.',
    ],
    loesungsbild: () => B.verlaufBild('C', { du: 'ΔU', phasen: 'name' }),
  }),

  task({
    id: 'gl14', karte: 'glaetten', stufe: 3, familie: 'kette', src: AL + '71–74 (Auswahl des Kondensators)',
    title: 'Kondensator auswählen',
    gen: erst({ us: 24, o: [[0, 1], [1, 0, 2]] }, () => ({ us: pick([6, 9, 12, 15, 18, 24]), o: ord(2, 3) })),
    draw: (p) => B.b2Bild({ us: `U_S = ${p.us} V`, ul: 'U_C', c: '–C1', cplus: 'o', titel: 'Brücke mit Glättungskondensator' }),
    text: (p) => `Hinter die Brücke kommt ein gepolter Kondensator (Elko). Der Transformator liefert ${l(`U_S = ${p.us} V`)}. a) Wie gross ist der Scheitelwert Û von U_S? b) Bis auf welche Spannung ${l('U_C')} lädt sich der Kondensator, wenn zwei Dioden je 0,7 V brauchen? c) Die Nennspannung soll mindestens 20 % höher sein. Welches ist der kleinste passende Elko? d) Was passiert, wenn er verkehrt eingebaut wird?`,
    asks: (p) => {
      const n = elko(spitze(p.us)), i = NENN.indexOf(n), um = [i - 1, i - 2, i + 1, i + 2].filter((k) => k >= 0 && k < NENN.length).slice(0, 2).map((k) => NENN[k]);
      return [
        { k: 'a) Û', unit: 'V', v: Math.SQRT2 * p.us }, { k: 'b) U_C', unit: 'V', v: spitze(p.us) },
        W('c) Nennspannung', p.o[1], `${n} V`, um.map((x): [string, string] => [`${x} V`, x < n ? `Nötig sind mindestens ${fmt(1.2 * spitze(p.us))} V. ${x} V ist zu wenig.` : `Geht auch, ist aber nicht der kleinste. ${n} V reicht schon.`])),
        W('d) Verpolt', p.o[0], 'er wird heiss und kann platzen', [['er lädt sich einfach nicht auf', 'Leider nicht so harmlos: Durch einen verpolten Elko fliesst ein grosser Strom.']]),
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.us / Math.SQRT2, msg: 'Der Scheitelwert ist grösser als der Effektivwert. Mal √2, nicht geteilt.' },
      { ask: 0, v: 0.9 * p.us, msg: 'Das ist der Mittelwert ohne Kondensator. Gefragt ist die Spitze.' },
      { ask: 1, v: 0.9 * p.us, msg: 'Der Kondensator lädt sich bis zur Spitze auf, nicht nur bis zum Mittelwert.' },
      { ask: 1, v: Math.SQRT2 * p.us - UF, msg: 'Der Strom geht durch zwei Dioden: 2 · 0,7 V abziehen.' },
      { ask: 1, v: Math.SQRT2 * p.us + 2 * UF, msg: 'An den Dioden geht Spannung verloren. Abziehen.' },
    ],
    tipps: () => ['U_S ist ein Effektivwert. Die Spitze ist √2-mal so hoch.', 'Vom Scheitelwert zwei Diodenspannungen abziehen.', 'c) U_C mal 1,2 und dann den nächsten grösseren Wert nehmen.'],
    loesung: (p) => [
      `a) ${eq(`Û = √2 · ${l('U_S')} = √2 · ${p.us} V = ${l(fmt(Math.SQRT2 * p.us) + ' V')}`)}`,
      `b) ${eq(`${l('U_C')} = Û − 2 · ${l('U_F')} = ${fmt(Math.SQRT2 * p.us)} V − 1,4 V = ${l(fmt(spitze(p.us)) + ' V')}`)}`,
      `c) ${eq(`1,2 · ${fmt(spitze(p.us))} V = ${fmt(1.2 * spitze(p.us))} V`)}. Der nächste passende Wert ist <b>${elko(spitze(p.us))} V</b>. Reserve braucht es, weil ein Transformator ohne Last mehr Spannung liefert.`,
      'd) Warnung: Ein verpolter Elko wird heiss, kann platzen und heisse Flüssigkeit verspritzen. Plus gehört an plus.',
    ],
  }),

  task({
    id: 'gl15', karte: 'glaetten', stufe: 3, familie: 'kette', src: AL + '74–76, Aufgabe 15',
    title: 'Belastungskennlinie aus Messwerten',
    gen: erst({ u: [36.8, 36.3, 36.0], o: [0, 1, 2] }, () => ({ u: reiheAus(pick([17.4, 21.8, 25.5, 33.5]), pick([22, 27, 33, 40])), o: ord(3)[0] })),
    text: (p) => `Eine Brücke mit Kondensator wird mit drei Widerständen belastet. Messwerte:<br>R_L = 2 kΩ: ${l(`${fmt(p.u[0], 1)} V`)} · R_L = 1 kΩ: ${l(`${fmt(p.u[1], 1)} V`)} · R_L = 680 Ω: ${l(`${fmt(p.u[2], 1)} V`)}<br>a) Berechne den Strom bei 2 kΩ. b) Berechne den Strom bei 680 Ω. c) Die Kennlinie ist fast eine Gerade. Wie gross ist der Innenwiderstand R_i der ganzen Quelle? d) Welche Leistung nimmt der 680-Ω-Widerstand auf? e) Skizziere die Kennlinie. Wie verläuft sie?`,
    asks: (p) => [
      { k: 'a) I bei 2 kΩ', unit: 'mA', v: mA(p.u[0], LAST[0]) }, { k: 'b) I bei 680 Ω', unit: 'mA', v: mA(p.u[2], LAST[2]) },
      { k: 'c) R_i', unit: 'Ω', v: innen(p.u), tol: 0.05 }, { k: 'd) P', unit: 'W', v: p.u[2] ** 2 / LAST[2], tol: 0.02 },
      W('e) Kennlinie U_L über I_L', p.o, 'fällt mit mehr Strom leicht ab', [['steigt mit mehr Strom leicht an', 'Schau die Messwerte an: Beim grössten Strom ist die Spannung am kleinsten.'], ['geht als Gerade durch null', 'So sieht die Kennlinie eines Widerstands aus. Eine Quelle hat ohne Strom die höchste Spannung.']]),
    ],
    fehler: (p) => [
      { ask: 0, v: p.u[0] / LAST[0], msg: 'Das ist der Strom in A. Mal 1000 gibt mA.' }, { ask: 0, v: p.u[0] * 2, msg: 'Teilen, nicht multiplizieren: I = U : R.' },
      { ask: 1, v: p.u[2] / LAST[2], msg: 'Das ist der Strom in A. Mal 1000 gibt mA.' },
      { ask: 2, v: innen(p.u) / 1000, msg: 'Den Stromunterschied in A einsetzen, nicht in mA.' },
      { ask: 2, v: p.u[2] / (p.u[2] / LAST[2]), msg: 'Das ist der Lastwiderstand. Für R_i brauchst du die Unterschiede ΔU und ΔI.' },
      { ask: 3, v: p.u[2] / LAST[2], msg: 'Das ist der Strom in A. Die Leistung ist U · I oder U² : R.' },
    ],
    tipps: () => ['Zu jeder Zeile gehört ein Punkt der Kennlinie. Strom mit I = U : R.', 'R_i ist die Steigung: Unterschied der Spannung durch Unterschied des Stroms.', 'c) (U bei 2 kΩ − U bei 680 Ω) : (I bei 680 Ω − I bei 2 kΩ), Ströme in A.'],
    loesung: (p) => {
      const a = mA(p.u[0], LAST[0]), b = mA(p.u[2], LAST[2]);
      return [
        `a) ${eq(`${m('I_L')} = ${l('U_L')} : R_L = ${fmt(p.u[0], 1)} V : 2000 Ω = ${fmt(a / 1000, 4)} A = ${m(fmt(a, 1) + ' mA')}`)}`,
        `b) ${eq(`${m('I_L')} = ${fmt(p.u[2], 1)} V : 680 Ω = ${fmt(b / 1000, 4)} A = ${m(fmt(b, 1) + ' mA')}`)}`,
        `c) ${eq(`R_i = ΔU : ΔI = (${fmt(p.u[0], 1)} V − ${fmt(p.u[2], 1)} V) : (${fmt(b / 1000, 4)} A − ${fmt(a / 1000, 4)} A) = ${fmt(innen(p.u))} Ω`)}`,
        `d) ${eq(`${v('P')} = ${l('U_L')}² : R_L = (${fmt(p.u[2], 1)} V)² : 680 Ω = ${v(fmt(p.u[2] ** 2 / LAST[2], 3) + ' W')}`)}. Der Widerstand im Versuch hält 2 W aus.`,
        'e) Die Kennlinie beginnt oben bei der Leerlaufspannung und fällt leicht ab. Schuld sind Transformator, Dioden und die grössere Welligkeit. Achtung beim Lesen: Die Spannungsachse beginnt hier nicht bei 0 V.',
      ];
    },
    loesungsbild: (p) => B.lastlinie(punkte(p.u)),
  }),

  task({
    id: 'gl16', karte: 'glaetten', stufe: 2, familie: 'bild', src: AL + '72 und 75, Messschaltungen',
    title: 'Messgeräte richtig einsetzen',
    gen: () => ({ o: ord(3) }),
    draw: () => B.b2Bild({ stellen: true, titel: 'Messschaltung mit drei leeren Messstellen' }),
    text: () => 'In dieser Schaltung sind drei Messstellen leer. Welches Messgerät und welcher Bereich gehören a) an Stelle 1, b) an Stelle 2 und c) an Stelle 3? d) Was passiert, wenn du an Stelle 3 aus Versehen einen Strommesser anschliesst?',
    asks: (p) => [
      { kind: 'choice', k: 'a) Stelle 1', opts: GERAET, a: 0, why: [undefined, 'Vor dem Gleichrichter ist es noch Wechselspannung: Bereich V~.', 'Stelle 1 liegt parallel zum Transformator. Ein Strommesser wäre dort ein Kurzschluss.', 'Stelle 1 liegt parallel zum Transformator. Ein Strommesser wäre dort ein Kurzschluss.'] },
      { kind: 'choice', k: 'b) Stelle 2', opts: GERAET, a: 2, why: ['Stelle 2 liegt in der Leitung zur Last, also in Reihe. Dort misst man Strom.', 'Stelle 2 liegt in Reihe. Ein Spannungsmesser hat einen sehr grossen Widerstand und würde den Stromkreis sperren.', undefined, 'Nach dem Gleichrichter fliesst der Strom nur noch in eine Richtung: Bereich A⎓.'] },
      { kind: 'choice', k: 'c) Stelle 3', opts: GERAET, a: 1, why: ['Nach dem Gleichrichter ist es Gleichspannung. Im Bereich V~ stimmt die Anzeige nicht.', undefined, 'Stelle 3 liegt parallel zur Last. Dort misst man Spannung.', 'Stelle 3 liegt parallel zur Last. Dort misst man Spannung.'] },
      W('d) Strommesser an Stelle 3', p.o[0], 'er schliesst die Quelle kurz', [['er zeigt den Laststrom an', 'Der Strom geht dann am Lastwiderstand vorbei, direkt durch das Messgerät.'], ['er zeigt einfach null an', 'Im Gegenteil: Sein Widerstand ist fast null, der Strom wird sehr gross.']]),
    ],
    tipps: () => ['In Reihe misst man Strom, parallel misst man Spannung.', 'Vor den Dioden ist es Wechselspannung (~), nach den Dioden Gleichspannung (⎓).', 'Ein Strommesser hat fast keinen Widerstand. Parallel zur Quelle wirkt er wie ein Draht.'],
    loesung: () => ['a) Parallel zum Transformator, vor den Dioden: Spannungsmesser, V~.', 'b) In der Leitung zur Last: Strommesser, A⎓.', 'c) Parallel zur Last, nach den Dioden: Spannungsmesser, V⎓. Er zeigt den Mittelwert.', 'd) Warnung: Ein Strommesser parallel zur Quelle ist ein Kurzschluss. Die Sicherung im Messgerät löst aus, Messgerät und Dioden können kaputtgehen.'],
    loesungsbild: () => B.b2Bild({ stellen: true, geraete: ['V', 'A', 'V'] }),
  }),

  // ---------- Relaisspule ----------
  task<{ a: ('gut' | 'verpolt' | 'reihe')[]; o: number[][] }>({
    id: 'gl17', karte: 'spule', stufe: 1, familie: 'bild', src: AL + '77, Spulenbeschaltung',
    title: 'Freilaufdiode richtig einbauen',
    gen: () => ({ a: mischen(['gut', 'verpolt', 'reihe'] as const), o: ord(3, 3) }),
    draw: (p) => B.schutzReihe(p.a),
    text: (p) => `Ein Taster (Öffner) schaltet eine Relaisspule an 24 V aus. Eine Diode soll den Taster vor der Spannungsspitze schützen. a) In welchem Schema ist sie richtig eingebaut? b) Was passiert in Schema ${'ABC'[p.a.indexOf('verpolt')]}, sobald 24 V anliegen? c) Wohin fliesst der Strom in der Spule kurz nach dem Ausschalten?<br><small>Kennzeichen in der App: –SF1 Taster, –KF1 Relais, –R1 Diode. Im Lehrgang: S1, K1, R1.</small>`,
    asks: (p) => [
      { kind: 'choice', k: 'a) Richtig ist', opts: ['A', 'B', 'C'], a: p.a.indexOf('gut'), why: p.a.map((x) => (x === 'gut' ? undefined : SCHUTZTEXT[x])) },
      W(`b) Schema ${'ABC'[p.a.indexOf('verpolt')]}`, p.o[0], 'Kurzschluss durch die Diode', [['Das Relais zieht normal an', 'Der Strom nimmt den leichten Weg durch die leitende Diode. An der Spule bleiben nur etwa 0,7 V.'], ['Das Relais zieht verzögert an', 'Eine Diode verzögert das Anziehen nicht. Sie leitet hier sofort.']]),
      W('c) In der Spule', p.o[1], 'gleich weiter wie vorher', [['umgekehrt wie vorher', 'Eine Spule hält ihren Strom fest. Er fliesst in gleicher Richtung weiter, bis das Magnetfeld weg ist.'], ['er ist sofort null', 'Das geht bei einer Spule nicht. Das Magnetfeld treibt den Strom noch kurz weiter.']]),
    ],
    tipps: () => ['Im normalen Betrieb darf durch die Schutzdiode kein Strom fliessen.', 'Sie muss also parallel zur Spule liegen, mit der Spitze nach oben zu +24 V.', 'Eine Spule will ihren Strom behalten. Die Diode gibt ihm nach dem Ausschalten einen Kreis.'],
    loesung: (p) => [...p.a.map((x, i) => `${'ABC'[i]}: ${SCHUTZTEXT[x]}`), `a) Richtig ist <b>${'ABC'[p.a.indexOf('gut')]}</b>.`, 'c) Der Strom fliesst in der Spule gleich weiter: unten heraus, durch die Diode nach oben und wieder in die Spule.'],
    loesungsbild: () => B.schutzBild('gut', { zustand: 'aus' }),
  }),

  task({
    id: 'gl18', karte: 'spule', stufe: 3, familie: 'kette', src: AL + '77, Aufgabe 17 (eigene Werte)',
    title: 'Warum blitzt die Leuchte auf?',
    gen: () => ({ rs: pick([120, 160, 192, 240]), rl: pick([480, 600, 800]), o: ord(3) }),
    draw: (p) => B.leuchteBild({ rs: `${p.rs} Ω`, rl: `${p.rl} Ω`, zustand: 'ein' }),
    text: (p) => `Parallel zur Relaisspule (${p.rs} Ω) liegt eine Leuchte (${p.rl} Ω) an 24 V Gleichspannung. Beim Öffnen von –SF1 blitzt sie hell auf. a) Welcher Strom fliesst vorher durch die Spule? b) Im ersten Moment fliesst dieser Strom weiter, jetzt durch die Leuchte. Welche Spannung entsteht an ihr? c) Wie gross ist dann die Spannung am offenen Taster? d) Wie gross wäre die Spannung am Taster mit einer Freilaufdiode (0,7 V)? e) Wie verhält sich die Leuchte dann? (Widerstand der Leuchte als konstant annehmen.)`,
    asks: (p) => { const I = 24 / p.rs, U = I * p.rl; return [
      { k: 'a) I_Spule', unit: 'mA', v: I * 1000 }, { k: 'b) U an der Leuchte', unit: 'V', v: U }, { k: 'c) U am Taster', unit: 'V', v: 24 + U }, { k: 'd) mit Diode', unit: 'V', v: 24.7, tol: 0.005 },
      W('e) Leuchte mit Freilaufdiode', p.o[0], 'sie geht sofort aus', [['sie blitzt gleich hell auf', 'An ihr liegen dann nur noch 0,7 V. Der Strom geht durch die Diode.'], ['sie leuchtet normal weiter', 'Dafür bräuchte sie 24 V. Es sind nur noch 0,7 V.']]),
    ]; },
    fehler: (p) => { const I = 24 / p.rs, U = I * p.rl; return [
      { ask: 0, v: I, msg: 'Das ist der Strom in A. Gefragt sind mA.' }, { ask: 0, v: 24000 / p.rl, msg: 'Das ist der Strom der Leuchte. Rechne mit dem Widerstand der Spule.' },
      { ask: 1, v: 24, msg: '24 V waren es vorher. Jetzt bestimmt der Spulenstrom die Spannung: U = I · R.' },
      { ask: 2, v: U, msg: 'Dazu kommen noch die 24 V der Quelle: Die Spannung an der Spule hat sich umgekehrt.' }, { ask: 2, v: U - 24, msg: 'Die Spannungen addieren sich, weil unten an der Spule jetzt plus ist.' },
      { ask: 3, v: 23.3, msg: 'Addieren: Oben am Taster 24 V, unten −0,7 V. Der Unterschied ist grösser als 24 V.' },
    ]; },
    tipps: () => ['Eine Spule hält ihren Strom im ersten Moment fest. Er sucht sich einen anderen Weg.', 'Spannung an der Leuchte: Spulenstrom mal Widerstand der Leuchte.', 'c) Oben am Taster liegen +24 V, unten ist die Spannung negativ. Der Unterschied ist die Summe.'],
    loesung: (p) => { const I = 24 / p.rs, U = I * p.rl; return [
      `a) ${eq(`${m('I')} = ${l('U')} : R_Spule = 24 V : ${p.rs} Ω = ${fmt(I, 3)} A = ${m(fmt(I * 1000) + ' mA')}`)}`,
      `b) ${eq(`${l('U_PF')} = ${m('I')} · R_PF = ${fmt(I, 3)} A · ${p.rl} Ω = ${l(fmt(U) + ' V')}`)}. Das ist mehr als 24 V, darum blitzt sie auf.`,
      `c) ${eq(`${l('U_SF')} = 24 V + ${fmt(U)} V = ${l(fmt(24 + U) + ' V')}`)}`,
      `d) ${eq(`${l('U_SF')} = 24 V + 0,7 V = ${l('24,7 V')}`)}. Der Taster ist geschont.`,
      'e) Mit Freilaufdiode bleiben an der Leuchte nur 0,7 V. Sie geht sofort aus.',
      'Ganz ohne Leuchte und Diode würde die Spannung noch viel höher: Am Taster entsteht ein Lichtbogen.',
    ]; },
    loesungsbild: (p) => B.leuchteBild({ zustand: 'aus', rs: `${p.rs} Ω`, rl: `${p.rl} Ω`, ul: `${fmt((24 / p.rs) * p.rl)} V`, uk: `${fmt(24 + (24 / p.rs) * p.rl)} V` }),
  }),

  task({
    id: 'gl19', karte: 'spule', stufe: 2, familie: 'begruenden', src: AL + '77 (eigene Aussagen)',
    title: 'Diode oder Varistor?',
    gen: () => ({ a: ausw(AUSSAGEN, 4) }),
    draw: () => B.schutzReihe(['gut', 'varistor'], { titel: ['Diode', 'Varistor'] }),
    text: () => 'Zwei Arten, eine Relaisspule zu schützen: links mit Freilaufdiode, rechts mit Varistor (spannungsabhängiger Widerstand). Richtig oder falsch?',
    asks: (p) => rfListe(AUSSAGEN, p.a),
    tipps: () => ['Eine Diode hat eine Richtung, ein Varistor nicht.', 'Die Diode leitet ab etwa 0,7 V, der Varistor erst bei Überspannung.', 'Je kleiner die Spannung an der Spule nach dem Ausschalten, desto länger kreist der Strom.'],
    loesung: (p) => rfLoesung(AUSSAGEN, p.a),
    loesungsbild: () => B.schutzReihe(['gut', 'varistor'], { zustand: 'aus', titel: ['Diode', 'Varistor'] }),
  }),

  // ---------- Stabilisieren ----------
  task({
    id: 'gl20', karte: 'stabil', stufe: 2, familie: 'kette', src: AL + '78, Z-Diode',
    title: 'Z-Diode mit Vorwiderstand',
    gen: erst({ UE: 12, UZ: 9.1, RV: 1000, RL: 5000 }, () => pick([{ UE: 15, UZ: 10, RV: 470, RL: 2200 }, { UE: 12, UZ: 5.1, RV: 330, RL: 680 }, { UE: 24, UZ: 12, RV: 680, RL: 1500 }, { UE: 12, UZ: 9.1, RV: 220, RL: 1000 }])),
    draw: (p) => B.zBild({ UE: `${p.UE} V`, RV: `${p.RV} Ω`, UZ: `${fmt(p.UZ, 1)} V`, RL: `${p.RL} Ω`, last: true, I: 'I', IZ: 'I_Z', IL: 'I_L' }),
    text: (p) => `Eine Z-Diode hält die Ausgangsspannung auf ${l(`U_Z = ${fmt(p.UZ, 1)} V`)}. a) Wie gross ist der Strom ${m('I')} durch den Vorwiderstand? b) Welche Leistung nimmt die Z-Diode auf, wenn die Last <b>nicht</b> angeschlossen ist? c) Jetzt wird R_L = ${p.RL} Ω angeschlossen. Welcher Strom ${m('I_L')} fliesst durch die Last? d) Wie viel Strom ${m('I_Z')} bleibt für die Z-Diode?`,
    asks: (p) => { const I = mA(p.UE - p.UZ, p.RV), L = mA(p.UZ, p.RL); return [{ k: 'a) I', unit: 'mA', v: I }, { k: 'b) P_Z ohne Last', unit: 'mW', v: I * p.UZ }, { k: 'c) I_L', unit: 'mA', v: L }, { k: 'd) I_Z', unit: 'mA', v: I - L, tol: 0.03 }]; },
    fehler: (p) => { const I = mA(p.UE - p.UZ, p.RV), L = mA(p.UZ, p.RL); return [
      { ask: 0, v: mA(p.UE, p.RV), msg: 'Am Vorwiderstand liegt nicht die ganze Spannung U_E, sondern nur U_E − U_Z.' }, { ask: 0, v: mA(p.UZ, p.RV), msg: 'U_Z liegt an der Z-Diode. Am Vorwiderstand liegt der Rest: U_E − U_Z.' },
      { ask: 1, v: I * (p.UE - p.UZ), msg: 'Das ist die Leistung am Vorwiderstand. Bei der Z-Diode mit U_Z rechnen.' }, { ask: 1, v: (I * p.UZ) / 1000, msg: 'Das sind W. Gefragt sind mW.' },
      { ask: 2, v: mA(p.UE, p.RL), msg: 'An der Last liegt U_Z, nicht U_E.' }, { ask: 3, v: I + L, msg: 'Der Strom teilt sich auf: I = I_Z + I_L. Also abziehen.' },
    ]; },
    tipps: () => ['Die Z-Diode hält U_Z fest. Der Rest der Eingangsspannung liegt am Vorwiderstand.', 'I = (U_E − U_Z) : R_V. Dieser Strom bleibt gleich, ob mit oder ohne Last.', 'Knoten: I = I_Z + I_L. Was die Last braucht, fehlt der Z-Diode.'],
    loesung: (p) => { const I = mA(p.UE - p.UZ, p.RV), L = mA(p.UZ, p.RL); return [
      `a) ${eq(`${m('I')} = (${l('U_E')} − ${l('U_Z')}) : R_V = (${p.UE} V − ${fmt(p.UZ, 1)} V) : ${p.RV} Ω = ${m(fmt(I) + ' mA')}`)}`,
      `b) Ohne Last fliesst alles durch die Z-Diode: ${eq(`${v('P_Z')} = ${l('U_Z')} · ${m('I')} = ${fmt(p.UZ, 1)} V · ${fmt(I)} mA = ${v(fmt(I * p.UZ) + ' mW')}`)}`,
      `c) ${eq(`${m('I_L')} = ${l('U_Z')} : R_L = ${fmt(p.UZ, 1)} V : ${p.RL} Ω = ${m(fmt(L) + ' mA')}`)}`,
      `d) ${eq(`${m('I_Z')} = ${m('I')} − ${m('I_L')} = ${fmt(I)} mA − ${fmt(L)} mA = ${m(fmt(I - L) + ' mA')}`)}. Sie leitet noch, also wird geregelt.`,
    ]; },
  }),

  task({
    id: 'gl21', karte: 'stabil', stufe: 3, familie: 'umgekehrt', src: AL + '78 (Vorwiderstand auslegen, eigene Werte)',
    title: 'Vorwiderstand auslegen',
    gen: () => ({ ...pick(RV_WERTE), o: ord(3, 3) }),
    text: (p) => `Ein Sensor braucht ${l(`${fmt(p.UZ, 1)} V`)} und ${m(`${p.IL} mA`)}. Vorhanden sind ${l(`${p.UE} V`)} Gleichspannung und eine Z-Diode mit U_Z = ${fmt(p.UZ, 1)} V. Damit sie sicher regelt, sollen mindestens ${m(`${p.IZ} mA`)} durch sie fliessen. a) Skizziere die Schaltung und rechne den grösstmöglichen Vorwiderstand R_V. b) Welchen Wert der Reihe E12 nimmst du? c) Welche Leistung nimmt dieser Widerstand auf? d) Welche Belastbarkeit wählst du?`,
    asks: (p) => {
      const P = (p.UE - p.UZ) ** 2 / p.e, st = ['0,25 W', '0,5 W', '1 W'];
      return [
        { k: 'a) R_V', unit: 'Ω', v: ((p.UE - p.UZ) / (p.IL + p.IZ)) * 1000 },
        W('b) E12-Wert', p.o[0], `${p.e} Ω`, [[`${p.g} Ω`, 'Zu gross: Dann fliesst zu wenig Strom, und für die Z-Diode bleibt nicht genug übrig.'], [`${p.e / 10} Ω`, 'Zehnmal zu klein: Der Strom wird riesig, Z-Diode und Widerstand werden zu heiss.']]),
        { k: 'c) P', unit: 'W', v: P, tol: 0.03, d: 3 },
        { kind: 'choice', k: 'd) Belastbarkeit', opts: st, a: st.indexOf(p.p), why: st.map((x) => (x === p.p ? undefined : +x.replace(',', '.').split(' ')[0] < P ? 'Zu klein. Der Widerstand wird zu heiss und geht kaputt.' : 'Geht, ist aber grösser als nötig. Nimm den kleinsten Wert, der sicher über P liegt.')) },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: (p.UE / (p.IL + p.IZ)) * 1000, msg: 'Am Vorwiderstand liegt nur der Rest: U_E − U_Z.' },
      { ask: 0, v: ((p.UE - p.UZ) / p.IL) * 1000, msg: 'Durch R_V fliesst auch der Strom der Z-Diode: I_L + I_Z.' },
      { ask: 0, v: (p.UE - p.UZ) / (p.IL + p.IZ), msg: 'Das sind kΩ. Den Strom in A einsetzen oder mal 1000.' },
      { ask: 2, v: p.UE ** 2 / p.e, msg: 'Am Widerstand liegt U_E − U_Z, nicht U_E.' },
    ],
    tipps: () => ['Zeichne die Quelle, R_V und darunter die Z-Diode. Die Last liegt parallel zur Z-Diode.', 'Durch R_V fliessen beide Ströme: I_L + I_Z. An R_V liegt U_E − U_Z.', 'Den nächsten kleineren Normwert nehmen, damit genug Strom fliesst. Dann P = U² : R.'],
    loesung: (p) => { const u = p.UE - p.UZ; return [
      `a) ${eq(`R_V = (${l('U_E')} − ${l('U_Z')}) : (${m('I_L')} + ${m('I_Z')}) = ${fmt(u, 1)} V : ${fmt((p.IL + p.IZ) / 1000, 3)} A = ${fmt((u / (p.IL + p.IZ)) * 1000)} Ω`)}`,
      `b) Der nächste kleinere oder gleiche Wert: <b>${p.e} Ω</b>. So fliesst etwas mehr als nötig.`,
      `c) ${eq(`${v('P')} = (${l('U_E')} − ${l('U_Z')})² : R_V = (${fmt(u, 1)} V)² : ${p.e} Ω = ${v(fmt(u * u / p.e, 3) + ' W')}`)}`,
      `d) Der nächste grössere Wert ist <b>${p.p}</b>.`,
    ]; },
    loesungsbild: (p) => { const I = mA(p.UE - p.UZ, p.e); return B.zBild({ UE: `${p.UE} V`, RV: `${p.e} Ω`, UZ: `${fmt(p.UZ, 1)} V`, last: true, I: `${fmt(I, 1)} mA`, IZ: `${fmt(I - p.IL, 1)} mA`, IL: `${p.IL} mA` }); }, // Ströme mit dem gewählten Normwert
  }),

  task({
    id: 'gl22', karte: 'stabil', stufe: 3, familie: 'bild', src: AL + '78–81, Aufgabe 18 (eigene Kennlinie, umgekehrt gefragt)',
    title: 'Wann regelt die Z-Diode nicht mehr?',
    gen: () => ({ ...pick(KENN), o: ord(3) }),
    draw: (p) => B.zKennlinie(p),
    text: (p) => `Die Belastungskennlinie einer Schaltung mit Z-Diode ist vereinfacht gezeichnet. Die Eingangsspannung ist ${l(`U_E = ${p.UE} V`)}. Lies ab: a) die Zenerspannung ${l('U_Z')}, b) den grössten Laststrom, bei dem die Spannung noch stabil ist, c) den Strom bei Kurzschluss am Ausgang. d) Wie gross ist der Vorwiderstand R_V? e) Was tut die Z-Diode rechts vom Knick?`,
    asks: (p) => [
      { k: 'a) U_Z', unit: 'V', v: p.UZ, tol: 0.03 }, { k: 'b) I_L max', unit: 'mA', v: mA(p.UE - p.UZ, p.RV), tol: 0.05 }, { k: 'c) I bei Kurzschluss', unit: 'mA', v: mA(p.UE, p.RV), tol: 0.03 }, { k: 'd) R_V', unit: 'Ω', v: p.RV, tol: 0.03 },
      W('e) Rechts vom Knick', p.o[0], 'sie sperrt, es wirkt nur noch R_V', [['sie leitet und wird sehr heiss', 'Am heissesten ist sie ganz links, ohne Last. Rechts bekommt sie keinen Strom mehr.'], ['sie leitet in Durchlassrichtung', 'Dann lägen am Ausgang nur etwa 0,7 V. Sie sperrt, weil die Spannung unter U_Z liegt.']]),
    ],
    fehler: (p) => [
      { ask: 0, v: p.UE, msg: 'Das ist die Eingangsspannung. U_Z ist die Höhe des waagrechten Stücks.' },
      { ask: 1, v: mA(p.UE, p.RV), msg: 'Dort ist die Spannung schon null. Gesucht ist der Knick.' }, { ask: 2, v: mA(p.UE - p.UZ, p.RV), msg: 'Das ist der Knick. Kurzschluss heisst U_A = 0 V: ganz unten rechts.' },
      { ask: 3, v: (p.UZ / mA(p.UE, p.RV)) * 1000, msg: 'Bei Kurzschluss liegt die ganze Eingangsspannung U_E am Vorwiderstand.' }, { ask: 3, v: p.RV / 1000, msg: 'Das sind kΩ. Gefragt sind Ω.' },
    ],
    tipps: () => ['Solange die Z-Diode noch Strom bekommt, bleibt die Spannung konstant: waagrechtes Stück.', 'Der Knick zeigt den grössten Laststrom. Danach bekommt die Last alles, die Z-Diode nichts.', 'Bei Kurzschluss liegt U_E ganz an R_V: R_V = U_E : I_K.'],
    loesung: (p) => { const a = mA(p.UE - p.UZ, p.RV), k = mA(p.UE, p.RV); return [
      `a) Waagrechtes Stück: ${eq(`${l('U_Z')} = ${p.UZ} V`)}`, `b) Knick: ${eq(`${m('I_L max')} = ${fmt(a)} mA`)}`, `c) Schnitt mit der Stromachse: ${eq(`${m('I_K')} = ${fmt(k)} mA`)}`,
      `d) ${eq(`R_V = ${l('U_E')} : ${m('I_K')} = ${p.UE} V : ${fmt(k / 1000, 3)} A = ${p.RV} Ω`)}`,
      `Kontrolle am Knick: ${eq(`(${p.UE} V − ${p.UZ} V) : ${p.RV} Ω = ${fmt(a)} mA`)}. Passt.`,
      'e) Rechts vom Knick ist die Spannung kleiner als U_Z. Die Z-Diode sperrt. Nur noch R_V und die Last bestimmen die Spannung.',
    ]; },
    loesungsbild: (p) => B.zKennlinie(p, { knick: true, ik: true }),
  }),

  task({
    id: 'gl23', karte: 'stabil', stufe: 2, familie: 'rechnen', src: AL + '82, Festspannungsregler (eigene Werte)',
    title: 'Festspannungsregler: Wohin mit der Wärme?',
    gen: () => { const UA = pick([5, 12]); return { UA, UE: UA === 5 ? pick([9, 12, 15]) : pick([18, 20, 24]), IL: pick([0.2, 0.4, 0.5, 0.8]), o: ord(3) }; },
    draw: (p) => B.reglerBild({ typ: p.UA === 5 ? '7805' : '7812', UE: `${p.UE} V`, UA: `${p.UA} V`, IL: `${fmt(p.IL, 1)} A` }),
    text: (p) => `Ein Festspannungsregler macht aus ${l(`${p.UE} V`)} genau ${l(`${p.UA} V`)}. Die Last braucht ${m(`${fmt(p.IL, 1)} A`)}. Der Regler lässt den gleichen Strom durch und verheizt die überschüssige Spannung. a) Wie gross ist seine Verlustleistung ${v('P_V')}? b) Welcher Wirkungsgrad ergibt sich? c) Der Regler braucht mindestens 2 V mehr am Eingang als am Ausgang. Welche Eingangsspannung wäre am besten?`,
    asks: (p) => [
      { k: 'a) P_V', unit: 'W', v: (p.UE - p.UA) * p.IL }, { k: 'b) η', unit: '%', v: (p.UA / p.UE) * 100 },
      W('c) Am besten', p.o[0], `${p.UA + 3} V`, [[`${p.UA + 1} V`, `Zu wenig: Nötig sind mindestens ${p.UA + 2} V. Der Regler kann ${p.UA} V sonst nicht halten.`], [`${p.UE + 6} V`, 'Geht, aber der Regler wird noch heisser. Jedes Volt zu viel wird zu Wärme.']]),
    ],
    fehler: (p) => [
      { ask: 0, v: p.UE * p.IL, msg: 'Das ist die ganze aufgenommene Leistung. Am Regler liegt nur U_E − U_A.' }, { ask: 0, v: p.UA * p.IL, msg: 'Das ist die Nutzleistung an der Last. Am Regler liegt U_E − U_A.' },
      { ask: 1, v: p.UA / p.UE, msg: 'Als Zahl richtig, gefragt ist es in Prozent (mal 100).' }, { ask: 1, v: ((p.UE - p.UA) / p.UE) * 100, msg: 'Das ist der Anteil, der verloren geht. Nutzen durch Aufwand: U_A : U_E.' },
    ],
    tipps: () => ['Der Regler verhält sich wie ein Vorwiderstand, der sich selbst einstellt.', 'Am Regler liegt die Differenz U_E − U_A. Leistung = Spannung mal Strom.', 'η = P_ab : P_zu. Der Strom ist gleich, darum bleibt U_A : U_E.'],
    loesung: (p) => [
      `a) ${eq(`${v('P_V')} = (${l('U_E')} − ${l('U_A')}) · ${m('I_L')} = (${p.UE} V − ${p.UA} V) · ${fmt(p.IL, 1)} A = ${v(fmt((p.UE - p.UA) * p.IL) + ' W')}`)}. Ab etwa 1 W braucht er einen Kühlkörper.`,
      `b) ${eq(`η = ${l('U_A')} : ${l('U_E')} = ${p.UA} V : ${p.UE} V = ${fmt(p.UA / p.UE, 3)} = ${fmt((p.UA / p.UE) * 100, 1)} %`)}`,
      `c) Mindestens ${p.UA + 2} V, aber nicht viel mehr: <b>${p.UA + 3} V</b>. So bleibt wenig Wärme und etwas Reserve.`,
    ],
    loesungsbild: (p) => B.reglerBild({ typ: p.UA === 5 ? '7805' : '7812', UE: `${p.UE} V`, UA: `${p.UA} V`, IL: `${fmt(p.IL, 1)} A`, PV: `P_V = ${fmt((p.UE - p.UA) * p.IL)} W` }),
  }),

  task<{ o: number[][]; f: 0 | 1 }>({
    id: 'gl24', karte: 'stabil', stufe: 2, familie: 'begruenden', src: AL + '70–82 (Überblick)',
    title: 'Netzteil: vier Blöcke',
    gen: () => ({ o: ord(4, 4, 4, 4), f: pick([0, 1] as const) }),
    draw: () => B.netzteilBild(),
    text: (p) => `So ist ein einfaches Netzteil aufgebaut. Hinter jedem Block siehst du die Spannung. Benenne a) bis d) die Blöcke 1 bis 4. e) ${p.f ? 'Hinter Block 3 fällt die Spannung plötzlich 100-mal pro Sekunde auf 0 V. Welcher Block ist defekt?' : 'Hinter Block 2 fehlt plötzlich jede zweite Halbwelle. Welcher Block ist defekt?'}`,
    asks: (p) => [
      ...B.BLOECKE.map((b, i) => W(`${'abcd'[i]}) Block ${i + 1}`, p.o[i], b, B.BLOECKE.flatMap((x, j): [string, string][] => (j === i ? [] : [[x, `${x}: ${BLOCKWHY[j]} Hinter Block ${i + 1} sieht die Kurve anders aus.`]])))),
      { kind: 'choice', k: 'e) Defekt', opts: ['Block 1', 'Block 2', 'Block 3', 'Block 4'], a: p.f ? 2 : 1, why: [0, 1, 2, 3].map((i) => (i === (p.f ? 2 : 1) ? undefined : p.f ? 'Die Täler füllt nur der Glättungskondensator, Block 3. Die Blöcke davor arbeiten noch, sonst fehlten Halbwellen.' : 'Beide Halbwellen liefert nur ein gesunder Gleichrichter, Block 2. Fehlt eine Diode, fehlt jede zweite.')) },
    ],
    tipps: () => ['Vergleiche die Kurve vor und nach jedem Block: Was hat der Block verändert?', 'Sinuskurve → alles oben → Täler gefüllt → ganz glatt.', 'Reihenfolge: umspannen, gleichrichten, glätten, regeln.'],
    loesung: (p) => [...B.BLOECKE.map((b, i) => `${'abcd'[i]}) Block ${i + 1}: <b>${b}</b>. ${BLOCKWHY[i]}`), p.f ? 'e) Block 3: Der Kondensator wirkt nicht mehr (ausgetrocknet oder Anschluss gebrochen). Die Kurve sieht wieder aus wie hinter Block 2.' : 'e) Block 2: Eine Diode ist unterbrochen. Die Brücke arbeitet nur noch wie die Einwegschaltung E1.'],
    loesungsbild: () => B.netzteilBild({ namen: true }),
  }),
]);
