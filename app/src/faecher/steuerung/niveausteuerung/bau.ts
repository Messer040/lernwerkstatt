// Karten «Klemmen, Kabel, Leiter» (nv13–nv17), «Montageplatte und Stückliste» (nv18–nv21), «Prüfen und in Betrieb nehmen» (nv22–nv24).
import { erst } from '../../../core/erst';
import { task, type NumAsk, type Task } from '../../../core/types';
import { mischen, pick, rng, fmt } from '../../../core/zahl';
import { l, v } from '../../../core/text';
import * as B from './bilder';
import { ganz, wahl } from './lesen';
import { ACHSEN, KANAL, KLEMME, LG_QUER, RELAIS, SCHUTZ, TB_B2_3, XG1, achsabstand, adern, schein, type Geraet } from './anlage';

// ---------- nv13 ----------

export const KLEMMFRAGE: { t: string; nr: number; stelle: string }[] = [
  { t: 'die Ader von –SF2, Anschluss 14', nr: 3, stelle: 'SF2' }, { t: 'die Ader von –SF1, Anschluss 21', nr: 1, stelle: 'SF1' },
  { t: 'die Ader von –BL2, Anschluss 4', nr: 6, stelle: 'BL2' }, { t: 'die Ader von –BL1, Anschluss 3', nr: 4, stelle: 'BL1' },
  { t: 'die gemeinsame Ader zwischen –BL1 und –BL2', nr: 5, stelle: 'BL1' }, { t: 'die Ader zur Leuchte «Störung» (24-V-Seite)', nr: 8, stelle: 'PF2' },
  { t: 'die Ader zur Leuchte «Pumpe läuft» (24-V-Seite)', nr: 7, stelle: 'PF1' }, { t: 'der gemeinsame 0-V-Leiter der beiden Leuchten', nr: 9, stelle: 'PF2' },
];

// ---------- nv14 ----------

export const LEITER: { t: string; farbe: string; warum: string }[] = [
  { t: 'Aussenleiter L1 zum Motorschutzschalter', farbe: 'schwarz', warum: 'Der Hauptstromkreis ist schwarz.' },
  { t: 'Neutralleiter N zum Netzteil', farbe: 'hellblau', warum: 'Hellblau ist der Neutralleiter.' },
  { t: 'Schutzleiter zur Montageplatte', farbe: 'grün-gelb', warum: 'Grün-gelb ist nur für den Schutzleiter erlaubt.' },
  { t: '+24 V zum Hilfskontakt –FC1 13', farbe: 'blau', warum: 'Dunkelblau ist hier die Steuerung mit 24 V DC.' },
  { t: '0 V zur Relaisspule –KF1 A2', farbe: 'weiss-blau', warum: 'Weiss-blau ist hier 0 V DC.' },
];
export interface P14 { i: number; o: number[]; In: 10 | 16 | 20; aussen: 10 | 16 | 20 }
const QUER = [1, 1.5, 2.5, 4];

// ---------- nv17 ----------

export const MESSPUNKTE = ['–XG1:1', '–XG1:2', '–XG1:3', '–KF1:A1'];
export const STRECKEN: { t: string; stelle: string }[] = [
  { t: '–SF1, Kontakt 21–22', stelle: 'SF1' }, { t: '–SF2, Kontakt 13–14', stelle: 'SF2' }, { t: 'Draht von –XG1:3 zur Spule', stelle: 'K3' },
  { t: '–FC1, Kontakt 13–14', stelle: 'FC1a' },
];
/** Spannung an den Messpunkten, wenn die Strecke i unterbrochen ist (EIN gedrückt). */
export const spannungen = (i: number) => (i === 3 ? [0, 0, 0, 0] : MESSPUNKTE.map((_, j) => (j <= i ? 24 : 0)));

// ---------- nv18–nv20 ----------

export interface P18 { g: Geraet[]; luft: number; res: number }
export const summe = (g: Geraet[], luft: number) => g.reduce((s, q) => s + q.b, 0) + luft * (g.length - 1);
export interface P19 { frei: number; h: number; n: string }
export const SCHRANK = [155, 210, 250, 300] as const;
export interface P20 { g: [string, number][]; schiene: number; luft: number; tuer: number }
export const tiefe = (p: P20) => p.schiene + Math.max(...p.g.map((x) => x[1])) + p.luft + p.tuer;
export const kleinster = (T: number) => SCHRANK.find((s) => s - 20 >= T)!; // Innenmass = Tiefe − 20 mm

// ---------- nv21 ----------

export const MENGEN: { name: string; kz: string; n: number; wo: string }[] = [
  { name: 'Relais 24 V DC, 2 Wechsler', kz: '–KF1, –KF2', n: 2, wo: 'Spulen –KF1 und –KF2 auf Blatt 2' },
  { name: 'Drucktaste mit Rahmen', kz: '–SF1, –SF2', n: 2, wo: '–SF1 und –SF2 am Bediengerät' },
  { name: 'Kontaktelement, Öffner', kz: 'zu den Tasten', n: 1, wo: 'nur –SF1 (AUS)' },
  { name: 'Kontaktelement, Schliesser', kz: 'zu den Tasten', n: 1, wo: 'nur –SF2 (EIN)' },
  { name: 'Leuchtmelder mit LED', kz: '–PF1, –PF2', n: 2, wo: '–PF1 und –PF2 auf Blatt 3' },
  { name: 'Klemme 2,5 mm², grau', kz: '–XG1', n: 12, wo: 'Klemmen 1 bis 12 im Klemmenplan, mit Reserve' },
];
export interface P21 { n: number; q: number[] }

// ---------- nv22, nv23 ----------

export const PRUEFUNG: { t: string; spannung?: boolean; warum: string }[] = [
  { t: 'Sichtkontrolle', warum: 'Zuerst schauen: Geräte, Klemmen, Beschriftung, Einstellwerte.' },
  { t: 'Schutzleiter messen', warum: 'Der Schutzleiter muss verbunden sein, bevor Spannung kommt.' },
  { t: 'Auf Kurzschluss prüfen', warum: 'Ein Kurzschluss muss gefunden sein, bevor Spannung kommt.' },
  { t: 'Spannungen messen', spannung: true, warum: 'Erst einschalten und messen, dann die Funktion prüfen.' },
  { t: 'Funktionen durchspielen', spannung: true, warum: 'Zum Schluss: EIN, AUS, Schwimmer, Motorschutz auslösen.' },
];
export const MESSUNG: { wo: string; gut: string; schlecht: string; g: string; s: string }[] = [
  { wo: 'PE-Klemme → Montageplatte', gut: '0,1 Ω', schlecht: 'O.L', g: 'Fast 0 Ω: Die Platte ist mit dem Schutzleiter verbunden.', s: 'O.L heisst unendlich: Der Schutzleiter ist nicht verbunden. Bei einem Fehler stünde die Platte unter Spannung.' },
  { wo: 'L1 → PE, spannungsfrei', gut: 'O.L', schlecht: '0,3 Ω', g: 'O.L heisst unendlich: L1 ist vom Schutzleiter getrennt.', s: 'Fast 0 Ω: L1 berührt den Schutzleiter. Beim Einschalten gäbe es einen Kurzschluss.' },
  { wo: '+24 V → 0 V, eingeschaltet', gut: '24,1 V', schlecht: '0,0 V', g: 'Das Netzteil liefert 24 V DC.', s: 'Keine Steuerspannung: –FC2 oder –TB1 prüfen.' },
  { wo: 'L1 → N, eingeschaltet', gut: '231 V', schlecht: '402 V', g: '230 V zwischen Aussenleiter und Neutralleiter stimmt.', s: '400 V misst man zwischen zwei Aussenleitern. Hier ist N mit einem Aussenleiter vertauscht.' },
];
export interface P23 { q: number[]; gut: boolean[] }

const mm2 = (x: number) => `${fmt(x)} mm²`;

export const BAU: Task[] = [
  task<{ q: number[] }>({
    id: 'nv13', karte: 'klemmen', stufe: 1, familie: 'bild', src: 'nach Automatiker-Lehrgang S. 104–110', title: 'Auf welche Klemme?',
    gen: erst({ q: [0, 2, 5] }, () => ({ q: mischen(KLEMMFRAGE.map((_, i) => i)).slice(0, 3) })),
    draw: () => B.beide({ ohneSpiegel: true }),
    text: () => 'Bediengerät (+B1) und Tank (+T1) sind mit Kabeln am Schaltschrank angeschlossen. Jede Ader kommt auf eine Klemme der Leiste <b>–XG1</b> (Kreis mit Nummer). Suche die Klemmennummer.',
    asks: (p) => p.q.map((i, j) => ganz(`${'abc'[j]}) ${KLEMMFRAGE[i].t[0].toUpperCase()}${KLEMMFRAGE[i].t.slice(1)}: Klemme`, KLEMMFRAGE[i].nr)),
    tipps: () => ['Suche zuerst das Betriebsmittel auf Blatt 2 oder 3.', 'Folge der Leitung vom Anschluss bis zum nächsten Kreis mit Nummer.', 'Der Kreis kann auch in einem Abzweig zum Haltekontakt sitzen.'],
    loesung: (p) => p.q.map((i, j) => { const k = XG1[KLEMMFRAGE[i].nr - 1]; return `${'abc'[j]}) Klemme ${k.nr} auf Blatt ${k.blatt}. Im Schrank geht es weiter zu ${k.innen}.`; }),
    loesungsbild: (p) => B.klemmenplan({ marke: p.q.map((i) => KLEMMFRAGE[i].nr) }),
  }),
  task<P14>({
    id: 'nv14', karte: 'klemmen', stufe: 2, familie: 'begruenden', src: 'nach Automatiker-Lehrgang S. 111', title: 'Farbe und Querschnitt wählen',
    gen: erst<P14>({ i: 4, o: [0, 1, 3], In: 10, aussen: 16 }, () => { const [i, ...o] = mischen([0, 1, 2, 3, 4]); return { i, o: o.slice(0, 3), In: pick([10, 16, 20] as const), aussen: pick([10, 16] as const) }; }),
    text: (p) => `Für die Verdrahtung <b>im Schaltschrank</b> gilt in deinem Betrieb (wie im Lehrgang): Vorsicherung bis 10 A → 1 mm², bis 16 A → 1,5 mm², bis 20 A → 2,5 mm², Steuerung 24 V DC → 0,5 mm². Farben: Hauptstromkreis, N und PE nach Tabellenbuch, 24 V DC blau, 0 V DC weiss-blau.<br>Für <b>verlegte Leitungen</b> gilt das Tabellenbuch (S. 465). Verlegeart B2 (mehradrige Leitung im Rohr), 3 belastete Adern: 10 A → 1,5 mm², 16 A → 2,5 mm², 20 A → 2,5 mm².`,
    asks: (p) => [
      wahl(`a) Farbe: ${LEITER[p.i].t}`, LEITER[p.i].farbe, ...p.o.map((j): [string, string] => [LEITER[j].farbe, LEITER[j].warum])),
      wahl(`b) Hauptstromkreis im Schrank, Vorsicherung ${p.In} A`, mm2(LG_QUER[p.In]), ...QUER.filter((x) => x !== LG_QUER[p.In]).map((x): [string, string] => [mm2(x), x < LG_QUER[p.In] ? 'Zu dünn: Der Leiter wird zu warm, bevor die Sicherung auslöst.' : 'Hält zwar, ist aber dicker als verlangt. Gesucht ist der Wert der Regel.'])),
      wahl(`c) Pumpenkabel im Rohr auf der Wand (B2, 3 belastete Adern), Sicherung ${p.aussen} A`, mm2(TB_B2_3[p.aussen]), ...QUER.filter((x) => x !== TB_B2_3[p.aussen]).map((x): [string, string] => [mm2(x), x < TB_B2_3[p.aussen] ? 'Zu dünn. Im Rohr wird die Wärme schlecht abgegeben, darum gilt die Tabelle für verlegte Leitungen.' : 'Dicker als die Tabelle verlangt. Gesucht ist der Mindestquerschnitt.'])),
    ],
    tipps: () => ['Entscheide zuerst: im Schrank oder draussen verlegt?', 'Dann den Strom der Vorsicherung suchen.', 'Grün-gelb nur für PE, hellblau für N, schwarz für L1, L2, L3. Die Steuerfarben stehen im Text.'],
    loesung: (p) => [`a) ${LEITER[p.i].t}: ${LEITER[p.i].farbe}. ${LEITER[p.i].warum}`, `b) Im Schrank bei ${p.In} A: ${mm2(LG_QUER[p.In])}.`, `c) Im Rohr bei ${p.aussen} A nach Tabellenbuch: ${mm2(TB_B2_3[p.aussen])}.`, 'Verlegte Leitungen sind lang und geben die Wärme schlechter ab. Darum verlangt das Tabellenbuch dort mindestens 1,5 mm².'],
    loesungsbild: (p) => B.leiterbild({ marke: p.i }),
  }),
  task<{ ort: '+B1' | '+T1'; res: number }>({
    id: 'nv15', karte: 'klemmen', stufe: 2, familie: 'rechnen', src: 'nach Automatiker-Lehrgang S. 104, 109', title: 'Wie viele Adern braucht das Kabel?',
    gen: erst<{ ort: '+B1' | '+T1'; res: number }>({ ort: '+B1', res: 2 }, () => ({ ort: pick(['+B1', '+T1'] as const), res: pick([1, 2, 3]) })),
    draw: () => B.klemmenplan(),
    text: (p) => `Du bestellst das Kabel vom Schaltschrank ${p.ort === '+B1' ? 'zum Bediengerät (+B1) mit –SF1, –SF2, –PF1 und –PF2' : 'zum Tank (+T1) mit den Schwimmern –BL1 und –BL2'}. Jede benutzte Klemme ist eine Ader. Dazu kommen <b>${p.res} Reserveader${p.res > 1 ? 'n' : ''}</b>. Lieferbar sind Kabel mit 3, 4, 5, 7, 10 oder 12 Adern (je 0,5 mm²).`,
    asks: (p) => {
      const n = adern(p.ort), g = n + p.res, K = [3, 4, 5, 7, 10, 12], k = K.find((x) => x >= g)!, i = K.indexOf(k);
      const falsch = [i - 1, i + 1, i - 2, i + 2].filter((x) => x >= 0 && x < K.length).slice(0, 3);
      return [ganz('a) Belegte Adern', n), wahl('b) Kleinstes passendes Kabel', `${k} × 0,5 mm²`, ...falsch.map((x): [string, string] => [`${K[x]} × 0,5 mm²`, K[x] < g ? `Zu wenig: Es braucht ${g} Adern mit Reserve.` : 'Passt, ist aber nicht das kleinste.']))];
    },
    fehler: (p) => [{ ask: 0, v: 12, msg: 'Zähle nur die Klemmen, die zu diesem Ort führen. Reserveklemmen haben keine Ader.' }],
    tipps: (p) => ['Unten im Klemmenplan stehen die Geräte draussen.', `Zähle nur Klemmen, deren Kabel nach ${p.ort} geht.`, 'Reserve dazuzählen, dann das nächstgrössere Kabel nehmen.'],
    loesung: (p) => { const n = adern(p.ort), g = n + p.res, k = [3, 4, 5, 7, 10, 12].find((x) => x >= g)!; return ['n_ges = n + n_R', `Klemmen für ${p.ort}: ${XG1.filter((x) => x.ziel === p.ort).map((x) => x.nr).join(', ')}, also n = <b>${n}</b>.`, `n_ges = ${n} + ${p.res} = <b>${g} Adern</b>`, `Nächstgrösseres Kabel: <b>${k} × 0,5 mm²</b>.`]; },
    loesungsbild: (p) => B.klemmenplan({ marke: XG1.filter((x) => x.ziel === p.ort).map((x) => x.nr) }),
  }),
  task<{ na: number; nb: number }>({
    id: 'nv16', karte: 'klemmen', stufe: 2, familie: 'rechnen', src: 'nach Automatiker-Lehrgang S. 104–105', title: 'Länge der Klemmenleiste',
    gen: erst({ na: 9, nb: 9 }, () => ({ na: rng(7, 14, 1), nb: rng(8, 25, 1) })),
    draw: () => B.leiste({ L: 'L = ?', za: '–XD1', zb: '–XG1' }),
    text: (p) => `Zwei Klemmenleisten sitzen auf einer Tragschiene. –XD1 hat <b>${p.na} Klemmen</b> zu je ${l(`${fmt(KLEMME.gross)} mm`)}. Auf –XG1 sind <b>${p.nb} Klemmen</b> zu je ${l(`${fmt(KLEMME.klein)} mm`)} belegt, dazu kommen <b>20 % Reserve</b> (aufrunden). Links, in der Mitte und rechts sitzt je ein Endhalter mit ${l(`${KLEMME.halter} mm`)}. Das Bild ist nicht massstäblich.`,
    asks: (p) => { const n = Math.ceil(p.nb * 1.2 - 1e-9); return [ganz('a) Klemmen auf –XG1 mit Reserve', n), { k: 'b) Gesamtlänge L', unit: 'mm', v: p.na * KLEMME.gross + n * KLEMME.klein + 3 * KLEMME.halter, tol: 0.005 }]; },
    fehler: (p) => { const n = Math.ceil(p.nb * 1.2 - 1e-9), L = p.na * KLEMME.gross + n * KLEMME.klein; return [{ ask: 1, v: L, msg: 'Die drei Endhalter fehlen.' }, { ask: 1, v: L + 3 * KLEMME.halter - (n - p.nb) * KLEMME.klein, msg: 'Die Reserveklemmen brauchen auch Platz.' }]; },
    tipps: () => ['Erst die Stückzahlen, dann die Längen.', '20 % von der belegten Anzahl, auf ganze Klemmen aufrunden.', 'L = n_1 · b_1 + n_2 · b_2 + 3 · b_H'],
    loesung: (p) => { const r = p.nb * 0.2, n = Math.ceil(p.nb * 1.2 - 1e-9), L = p.na * KLEMME.gross + n * KLEMME.klein + 3 * KLEMME.halter; return ['L = n_1 · b_1 + n_2 · b_2 + 3 · b_H', `Reserve: 20 % von ${p.nb} = ${fmt(r)}, aufgerundet ${n - p.nb}. n_2 = ${p.nb} + ${n - p.nb} = <b>${n}</b>`, `L = ${p.na} · ${fmt(KLEMME.gross)} mm + ${n} · ${fmt(KLEMME.klein)} mm + 3 · ${KLEMME.halter} mm`, `L = <b>${fmt(L, 1)} mm</b>`]; },
  }),
  task<{ i: number }>({
    id: 'nv17', karte: 'klemmen', stufe: 3, familie: 'fehler', src: 'nach Automatiker-Lehrgang S. 122', title: 'Mit dem Voltmeter zum Fehler',
    gen: erst({ i: 1 }, () => ({ i: rng(0, 3, 1) })),
    draw: () => B.blatt2({ ohneSpiegel: true }),
    text: (p) => { const u = spannungen(p.i); return `–KF1 zieht nicht an. Der Motorschutzschalter –FC1 ist eingeschaltet, das Netzteil liefert 24 V. Eine Person hält EIN gedrückt, du misst die Spannung gegen 0 V:<br><b>${MESSPUNKTE.map((m, j) => `${m}: ${u[j]} V`).join(' · ')}</b><br>Wo ist die Unterbrechung?`; },
    asks: (p) => {
      const u = spannungen(p.i);
      return [
        wahl('a) Unterbrochen ist', STRECKEN[p.i].t, ...STRECKEN.filter((_, j) => j !== p.i).map((x): [string, string] => [x.t, 'Vergleiche die Spannung davor und danach. Beim Fehler ist davor 24 V und danach 0 V.'])),
        { k: 'b) Spannung direkt über der Unterbrechung', unit: 'V', v: 24, exakt: true, d: 0 } as NumAsk,
        wahl('c) An der Spule liegen jetzt', `${u[3]} V`, ['12 V', 'Eine Unterbrechung teilt die Spannung nicht. Es fliesst kein Strom.'], ['24 V', 'Dann würde –KF1 anziehen. Die 24 V kommen nicht bis zur Spule.']),
      ];
    },
    tipps: () => ['Die 24 V kommen von oben. Bis zur Unterbrechung misst du 24 V.', 'Suche den Sprung von 24 V auf 0 V.', 'Zwischen den zwei Messpunkten mit dem Sprung liegt der Fehler. Sind alle 0 V, liegt er vor dem ersten Messpunkt.'],
    loesung: (p) => [`Der Sprung von 24 V auf 0 V liegt ${p.i === 3 ? 'vor' : 'nach'} ${MESSPUNKTE[p.i === 3 ? 0 : p.i]}.`, `Dort liegt: <b>${STRECKEN[p.i].t}</b>.`, 'Es fliesst kein Strom, darum fällt an der Spule keine Spannung ab. Die ganzen <b>24 V</b> liegen über der Unterbrechung.', 'An der Spule liegen 0 V. Sie kann nicht anziehen.'],
    loesungsbild: (p) => B.blatt2({ marke: [STRECKEN[p.i].stelle], ohneSpiegel: true }),
  }),

  // ---------- Montageplatte ----------
  task<P18>({
    id: 'nv18', karte: 'platte', stufe: 2, familie: 'rechnen', src: 'nach Automatiker-Lehrgang S. 101', title: 'Passt alles auf die Tragschiene?',
    gen: erst<P18>({ g: SCHUTZ, luft: 5, res: 30 }, () => ({ g: [{ n: '–FC1', b: pick([54, 63]), h: 90 }, { n: '–FC2', b: pick([18, 36]), h: 85 }, { n: '–TB1', b: pick([40, 60, 75]), h: 100 }], luft: pick([5, 10]), res: pick([20, 25, 30]) })),
    draw: (p) => B.platte({ schutz: p.g, masse: false }),
    text: (p) => `Auf die obere Tragschiene (auch: Hutschiene) kommen ${p.g.map((x) => `${x.n} mit ${l(`${x.b} mm`)}`).join(', ')} Breite. Zwischen den Geräten bleiben je ${l(`${p.luft} mm`)} Luft. Für spätere Geräte soll die Schiene <b>${p.res} % länger</b> sein als der belegte Teil. Die Platte lässt höchstens 310 mm Schiene zu.`,
    asks: (p) => { const s = summe(p.g, p.luft); return [{ k: 'a) Belegte Länge', unit: 'mm', v: s, exakt: true, d: 0 }, { k: 'b) Nötige Schienenlänge', unit: 'mm', v: s * (1 + p.res / 100), tol: 0.008, d: 1 }]; },
    fehler: (p) => { const s = summe(p.g, 0); return [{ ask: 0, v: s, msg: `Die Luft zwischen den Geräten fehlt: 2 Lücken zu ${p.luft} mm.` }, { ask: 0, v: s + 3 * p.luft, msg: 'Drei Geräte haben nur zwei Lücken dazwischen.' }]; },
    tipps: () => ['Zähle die Lücken, nicht die Geräte.', 'Belegt = alle Breiten + 2 Lücken.', 'Länge mit Reserve = belegt · (1 + Reserve in % : 100).'],
    loesung: (p) => { const s = summe(p.g, p.luft), L = s * (1 + p.res / 100); return ['L = l_b · (1 + r)', `l_b = ${p.g.map((x) => x.b).join(' + ')} + 2 · ${p.luft} = <b>${s} mm</b>`, `L = ${s} mm · ${fmt(1 + p.res / 100)} = <b>${fmt(L, 1)} mm</b>`, `Kontrolle: ${fmt(L, 1)} mm ist kleiner als 310 mm. Es passt.`]; },
    loesungsbild: (p) => B.platte({ schutz: p.g, masse: false, marke: p.g.map((x) => x.n) }),
  }),
  task<P19>({
    id: 'nv19', karte: 'platte', stufe: 2, familie: 'rechnen', src: 'nach Automatiker-Lehrgang S. 101', title: 'Höhe der Tragschiene festlegen',
    gen: erst<P19>({ frei: 20, h: 100, n: '–TB1' }, () => ({ frei: pick([15, 20, 25, 30]), h: pick([80, 90, 100, 110]), n: '–TB1' })),
    draw: (p) => B.abstandsbild({ kanal: String(KANAL), frei: String(p.frei), h: String(p.h), a: 'a = ?' }),
    text: (p) => `Die Mitte des Kabelkanals liegt ${l(`${ACHSEN.kanal1} mm`)} über der Unterkante der Montageplatte. Der Kanal ist ${l(`${KANAL} mm`)} breit. Darüber kommt eine Tragschiene mit dem Netzteil (${l(`${p.h} mm`)} hoch, mittig auf der Schiene). Zum Verdrahten bleiben ${l(`${p.frei} mm`)} frei. Auf der Platte ist steigend bemasst: Alle Masse beginnen an der Unterkante.`,
    asks: (p) => { const a = achsabstand(KANAL, p.frei, p.h); return [{ k: 'a) Achsabstand a', unit: 'mm', v: a, exakt: true, d: 0 }, { k: 'b) Mass der Schienenachse ab Unterkante', unit: 'mm', v: ACHSEN.kanal1 + a, exakt: true, d: 0 }]; },
    fehler: (p) => [{ ask: 0, v: KANAL + p.frei + p.h, msg: 'Vom Kanal und vom Gerät zählt nur je die Hälfte: Du misst von Mitte zu Mitte.' }, { ask: 0, v: p.frei + p.h / 2, msg: 'Die halbe Breite des Kabelkanals fehlt.' }],
    tipps: () => ['Gemessen wird von Achse zu Achse.', 'Zwischen den Achsen liegen: halber Kanal, freier Platz, halbes Gerät.', 'Steigende Bemassung: Mass des Kanals + Achsabstand.'],
    loesung: (p) => { const a = achsabstand(KANAL, p.frei, p.h); return ['a = b_K : 2 + f + h : 2', `a = ${KANAL} mm : 2 + ${p.frei} mm + ${p.h} mm : 2 = <b>${a} mm</b>`, `Mass ab Unterkante: y = ${ACHSEN.kanal1} mm + ${a} mm = <b>${ACHSEN.kanal1 + a} mm</b>`]; },
    loesungsbild: (p) => B.abstandsbild({ kanal: String(KANAL), frei: String(p.frei), h: String(p.h), a: `a = ${achsabstand(KANAL, p.frei, p.h)}` }),
  }),
  task<P20>({
    id: 'nv20', karte: 'platte', stufe: 3, familie: 'rechnen', title: 'Wie tief muss der Schrank sein?',
    gen: erst<P20>({ g: [['–FC1', 85], ['–QA1', 72], ['–TB1', 117]], schiene: 7.5, luft: 20, tuer: 45 }, () => ({ g: [['–FC1', pick([76, 85])], ['–QA1', pick([72, 95])], ['–TB1', pick([90, 117, 125])]], schiene: 7.5, luft: pick([15, 20, 30]), tuer: pick([35, 45, 60, 70]) })),
    draw: (p) => B.tiefenbild({ schiene: fmt(p.schiene), geraet: 't = ?', luft: String(p.luft), tuer: String(p.tuer), T: 'T = ?' }),
    text: (p) => `Der Hauptschalter –QB1 sitzt in der Tür und ragt ${l(`${p.tuer} mm`)} nach innen. Er liegt genau vor dem tiefsten Gerät. Gerätetiefen: ${p.g.map(([n, t]) => `${n} ${l(`${t} mm`)}`).join(', ')}. Die Tragschiene ist ${l(`${fmt(p.schiene)} mm`)} hoch, dazu ${l(`${p.luft} mm`)} Luft. Lieferbare Schranktiefen: 155, 210, 250, 300 mm. Von der Schranktiefe gehen <b>20 mm</b> für Rückwand, Montageplatte und Tür verloren.`,
    asks: (p) => { const T = tiefe(p), k = kleinster(T); return [{ k: 'a) Nötige Innentiefe T', unit: 'mm', v: T, tol: 0.004, d: 1 }, wahl('b) Kleinster passender Schrank', `${k} mm tief`, ...SCHRANK.filter((x) => x !== k).map((x): [string, string] => [`${x} mm tief`, x < k ? `Innen bleiben nur ${x - 20} mm.` : 'Passt, ist aber grösser als nötig.']))]; },
    fehler: (p) => { const s = p.g.reduce((a, x) => a + x[1], 0) + p.schiene + p.luft + p.tuer; return [{ ask: 0, v: s, msg: 'Die Geräte sitzen nebeneinander, nicht hintereinander. Nur das tiefste zählt.' }, { ask: 0, v: tiefe(p) - p.schiene, msg: 'Die Tragschiene hebt das Gerät an. Sie zählt mit.' }]; },
    tipps: () => ['Denke in einer Kette von der Platte bis zur Tür.', 'Nur das tiefste Gerät bestimmt die Tiefe.', 'T = Schiene + tiefstes Gerät + Luft + Hauptschalter. Danach 20 mm dazu und den nächsten Schrank wählen.'],
    loesung: (p) => { const T = tiefe(p), t = Math.max(...p.g.map((x) => x[1])); return ['T = s + t + f + q', `Tiefstes Gerät: ${p.g.find((x) => x[1] === t)![0]} mit t = ${t} mm.`, `T = ${fmt(p.schiene)} + ${t} + ${p.luft} + ${p.tuer} = <b>${fmt(T, 1)} mm</b>`, `Mit 20 mm Verlust: ${fmt(T + 20, 1)} mm. Kleinster passender Schrank: <b>${kleinster(T)} mm</b>.`]; },
    loesungsbild: (p) => B.tiefenbild({ schiene: fmt(p.schiene), geraet: String(Math.max(...p.g.map((x) => x[1]))), luft: String(p.luft), tuer: String(p.tuer), T: `T = ${fmt(tiefe(p), 1)}` }),
  }),
  task<P21>({
    id: 'nv21', karte: 'platte', stufe: 2, familie: 'umgekehrt', src: 'nach Automatiker-Lehrgang S. 103–107', title: 'Mengen in der Stückliste ergänzen',
    gen: erst<P21>({ n: 1, q: [0, 2, 4] }, () => ({ n: rng(2, 6, 1), q: mischen([0, 1, 2, 3, 4, 5]).slice(0, 3).sort((a, b) => a - b) })),
    draw: (p) => B.stapel(B.stueckliste(MENGEN.map((x, i) => ({ pos: i + 1, menge: p.q.includes(i) ? `? ${'abc'[p.q.indexOf(i)]}` : String(x.n * p.n), name: x.name, kz: x.kz }))), B.bediengeraet({}), B.blatt2({ ohneSpiegel: true })),
    text: (p) => `Die Stückliste für <b>${p.n === 1 ? 'eine Hebestation' : `${p.n} gleiche Hebestationen`}</b> ist nicht fertig. Hole die Mengen a, b und c aus dem Bediengerät und dem Schema. Die Leiste –XG1 hat zu den 9 belegten Klemmen noch 3 Reserveklemmen. Ein Kontaktelement enthält genau einen Kontakt. Gelesen wird die Stückliste von unten nach oben.`,
    asks: (p) => p.q.map((i, j) => ganz(`${'abc'[j]}) ${MENGEN[i].name}: Menge`, MENGEN[i].n * p.n, 'Stück')),
    tipps: () => ['Zähle die Geräte, nicht die Kontakte: Ein Relais mit zwei Kontakten ist ein Stück.', 'AUS hat einen Öffner, EIN einen Schliesser.', 'Zähle für eine Station, dann mal die Anzahl Stationen.'],
    loesung: (p) => ['N = n · z', ...p.q.map((i, j) => `${'abc'[j]}) ${MENGEN[i].wo}: ${MENGEN[i].n} Stück${p.n > 1 ? ` · ${p.n} Stationen` : ''} = <b>${MENGEN[i].n * p.n} Stück</b>`)],
    loesungsbild: (p) => B.stueckliste(MENGEN.map((x, i) => ({ pos: i + 1, menge: String(x.n * p.n), name: x.name, kz: x.kz, an: p.q.includes(i) }))),
  }),

  // ---------- Prüfen ----------
  task<{ i: number; o: number[] }>({
    id: 'nv22', karte: 'platte', stufe: 1, familie: 'begruenden', src: 'nach Automatiker-Lehrgang S. 112–113', title: 'In welcher Reihenfolge prüfen?',
    gen: erst({ i: 1, o: [3, 0, 4] }, () => { const i = rng(0, 3, 1); return { i, o: mischen([0, 1, 2, 3, 4].filter((x) => x !== i + 1)).slice(0, 3) }; }),
    text: () => `Der Schaltschrank ist fertig verdrahtet. Fünf Prüfungen stehen an, hier durcheinander: <b>${[4, 2, 0, 3, 1].map((i) => PRUEFUNG[i].t).join(', ')}</b>.<br><b>Warnung:</b> Unter Spannung prüft nur eine Elektrofachperson. Ein Stromschlag mit 230 oder 400 V kann tödlich sein.`,
    asks: (p) => [
      wahl(`a) Direkt nach «${PRUEFUNG[p.i].t}» kommt`, PRUEFUNG[p.i + 1].t, ...p.o.map((j): [string, string] => [PRUEFUNG[j].t, PRUEFUNG[j].warum])),
      wahl('b) Unter Spannung sind', 'die letzten zwei Prüfungen', ['alle fünf Prüfungen', 'Sichtkontrolle und Widerstandsmessungen macht man spannungsfrei.'], ['nur die letzte Prüfung', 'Auch um Spannungen zu messen, muss eingeschaltet sein.'], ['die letzten drei Prüfungen', 'Die Kurzschlussprüfung geschieht vor dem Einschalten.']),
      wahl('c) Der Schutzleiter wird vor dem Einschalten geprüft, weil', 'bei einem Fehler sonst das Gehäuse unter Spannung steht', ['sonst die Relais nicht anziehen können', 'Die Relais arbeiten auch ohne PE. Genau darum merkt man den Fehler nicht.'], ['sonst das Netzteil keine 24 V DC liefern kann', 'Das Netzteil braucht für die 24 V nur L und N.'], ['sonst der Motor in die falsche Richtung dreht', 'Die Drehrichtung hängt von der Reihenfolge L1, L2, L3 ab.']),
    ],
    tipps: () => ['Erst schauen, dann spannungsfrei messen, dann einschalten.', 'Gefährliches zuerst ausschliessen: Schutzleiter und Kurzschluss.', 'Ganz am Schluss kommt die Funktion.'],
    loesung: (p) => [`Reihenfolge: ${PRUEFUNG.map((x, i) => `${i + 1}. ${x.t}`).join(', ')}.`, `Nach «${PRUEFUNG[p.i].t}» kommt «${PRUEFUNG[p.i + 1].t}». ${PRUEFUNG[p.i + 1].warum}`, 'Die ersten drei Prüfungen macht man spannungsfrei, die letzten zwei unter Spannung.'],
    loesungsbild: (p) => B.pruefkette(PRUEFUNG, { an: p.i + 1 }),
  }),
  task<P23>({
    id: 'nv23', karte: 'platte', stufe: 2, familie: 'fehler', src: 'nach Automatiker-Lehrgang S. 112', title: 'Messwerte beurteilen',
    gen: erst<P23>({ q: [0, 1, 2], gut: [false, true, true] }, () => { const gut = mischen([true, false, Math.random() < 0.5]); return { q: mischen([0, 1, 2, 3]).slice(0, 3).sort((a, b) => a - b), gut }; }),
    draw: (p) => B.messwerte(p.q.map((i, j) => ({ wo: MESSUNG[i].wo, wert: p.gut[j] ? MESSUNG[i].gut : MESSUNG[i].schlecht }))),
    text: () => 'Eine Elektrofachperson prüft drei Schaltschränke der gleichen Bauart (3 × 400 V, Steuerung 24 V DC). Von jedem liest sie dir einen Messwert vor. Du führst das Prüfprotokoll. «O.L» heisst: Widerstand unendlich gross. Ist der Wert in Ordnung?',
    asks: (p) => p.q.map((i, j) => wahl(`${'abc'[j]}) ${MESSUNG[i].wo}`, p.gut[j] ? 'in Ordnung' : 'nicht in Ordnung', [p.gut[j] ? 'nicht in Ordnung' : 'in Ordnung', p.gut[j] ? MESSUNG[i].g : MESSUNG[i].s])),
    tipps: () => ['Frage bei jedem Wert: Sollen diese zwei Punkte verbunden sein?', 'Verbunden: fast 0 Ω. Getrennt: O.L.', 'L gegen N: 230 V. Zwei Aussenleiter: 400 V. Steuerung: 24 V.'],
    loesung: (p) => p.q.map((i, j) => `${'abc'[j]}) ${p.gut[j] ? `In Ordnung. ${MESSUNG[i].g}` : `Nicht in Ordnung. ${MESSUNG[i].s}`}`),
    loesungsbild: (p) => B.messwerte(p.q.map((i, j) => ({ wo: MESSUNG[i].wo, wert: p.gut[j] ? MESSUNG[i].gut : MESSUNG[i].schlecht, gut: p.gut[j] }))),
  }),
  task<{ P: number; I: number }>({
    id: 'nv24', karte: 'platte', stufe: 3, familie: 'schaetzen', src: 'nach Automatiker-Lehrgang S. 108', title: 'Kann dieses Typenschild stimmen?',
    gen: erst({ P: 525, I: 0.75 }, () => pick([{ P: 370, I: 1.1 }, { P: 550, I: 1.5 }, { P: 750, I: 1.9 }, { P: 1100, I: 2.6 }, { P: 750, I: 0.9 }, { P: 1100, I: 1.4 }, { P: 370, I: 0.5 }])),
    draw: (p) => B.schild({ P: `${p.P} W`, U: '400 V', I: `${fmt(p.I)} A`, n: '1420 1/min' }),
    text: (p) => `Bevor du den Motorschutzschalter einstellst, prüfst du die Angaben im Schema: Pumpenmotor ${v(`P = ${p.P} W`)} (Abgabeleistung), ${v('U = 3 × 400 V')}, ${v(`I = ${fmt(p.I)} A`)}. Mit cos φ = 1 und ohne Verluste wäre die Leistung am grössten. Rechne diese Obergrenze P_max und vergleiche.`,
    asks: (p) => { const S = schein(400, p.I), ok = S > p.P; return [{ k: 'a) Obergrenze P_max', unit: 'W', v: S }, wahl('b) Die Angaben sind', ok ? 'möglich' : 'unmöglich', [ok ? 'unmöglich' : 'möglich', ok ? 'P liegt unter der Obergrenze. Der Rest geht auf cos φ und Verluste.' : 'Der Motor kann nicht mehr abgeben, als er höchstens aufnehmen kann.'])]; },
    fehler: (p) => [{ ask: 0, v: 400 * p.I, msg: 'Bei Drehstrom gehört der Faktor √3 dazu.' }, { ask: 0, v: 3 * 400 * p.I, msg: 'Der Faktor ist √3, nicht 3 (400 V ist die Spannung zwischen zwei Aussenleitern).' }],
    tipps: () => ['Drehstrom: P = √3 · U · I · cos φ.', 'Obergrenze: cos φ = 1 einsetzen.', 'Vergleiche mit P auf dem Schild. Abgabe grösser als Obergrenze geht nicht.'],
    loesung: (p) => { const S = schein(400, p.I); return ['P_max = √3 · U · I', `P_max = √3 · 400 V · ${fmt(p.I)} A = <b>${fmt(S)} W</b>`, S > p.P ? `${p.P} W ist kleiner als ${fmt(S)} W: <b>möglich</b>. Den Motorschutzschalter stellt man auf den Nennstrom ${fmt(p.I)} A ein.` : `${p.P} W ist grösser als ${fmt(S)} W: <b>unmöglich</b>. Strom oder Leistung ist falsch angegeben. Zuerst das echte Typenschild am Motor ablesen.`]; },
  }),
];
export { RELAIS };
