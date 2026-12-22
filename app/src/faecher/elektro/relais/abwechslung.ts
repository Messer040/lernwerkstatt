// Abwechslung Runde 2 (22.12.2026): Ablauf als Tabelle, Stromlaufplan selbst zeichnen, warme Spule, Datenblatt, Versuchsreihe.
// Tabellenbuch Metall (Ausgabe 2022): Temperaturkoeffizient S. 53, Anschlussbezeichnungen und Stromlaufpläne S. 447.
// Nachgerechnet in tests/abwechslung2-a02-leistung-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { selbsthaltung, stromweg } from './bilder';
import { stromlauf, zeitlinien } from './bilder-abwechslung';

const EIGEN = 'Eigene Aufgabe';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const mA = (a: number) => fmt(a * 1000, 1);

// ---------- re21: Ablauf als Tabelle, Zeitlinien selbst zeichnen ----------
/** Handlung, S1 gedrückt, S2 gedrückt */
type Zug = [string, boolean, boolean];
export const ABLAUF: Zug[][] = [
  [['nichts gedrückt', false, false], ['S2 drücken und halten', false, true], ['S2 loslassen', false, false], ['S2 nochmals drücken und halten', false, true], ['S1 zusätzlich drücken und halten', true, true], ['S1 loslassen, S2 bleibt gedrückt', false, true], ['S2 loslassen', false, false]],
  [['S1 drücken und halten', true, false], ['S2 zusätzlich drücken und halten', true, true], ['S2 loslassen, S1 bleibt gedrückt', true, false], ['S1 loslassen', false, false], ['S2 drücken und halten', false, true], ['S2 loslassen', false, false], ['S1 drücken und halten', true, false]],
  [['S2 drücken und halten', false, true], ['S1 zusätzlich drücken und halten', true, true], ['S2 loslassen, S1 bleibt gedrückt', true, false], ['S1 loslassen', false, false], ['S2 drücken und halten', false, true], ['S2 loslassen', false, false], ['immer noch nichts gedrückt', false, false]],
];
/** Zustand nach jedem Schritt: Relais angezogen und Stromweg. */
export const spiele = (zs: Zug[]) => { let k = false; return zs.map(([, s1, s2]) => { const weg = stromweg({ s1, s2, k1: k }); k = weg !== 'aus'; return { s1, s2, k1: k, weg }; }); };
type P21 = { n: number; Rs: number; Rv: number; o: number[][] };
const WEG = { S2: 'über S2 direkt zur Spule', Rv: 'über K1 und Rv zur Spule', aus: 'es fliesst kein Strom' };
/** Schritte für b) und c): b) = Halten, c) = heikler Schritt */
const FRAGE = [[2, 4], [5, 3], [6, 3]];
const RE21: Task = task<P21>({
  id: 're21', karte: 'selbst', stufe: 2, familie: 'kette', title: 'Tastenspiel: Wann zieht das Relais an?', src: EIGEN,
  gen: erst<P21>({ n: 0, Rs: 480, Rv: 720, o: ord(3, 3) }, () => { const [Rs, Rv] = pick([[480, 720], [600, 600], [400, 560], [800, 700]]); return { n: pick([0, 1, 2]), Rs, Rv, o: ord(3, 3) }; }),
  text: (p) => `Selbsthaltung an ${l('U = 24 V')}: Der Strom fliesst zuerst durch S1 (Aus, Öffner). Danach teilt sich der Weg: links S2 (Ein, Schliesser), rechts der Kontakt K1 (Schliesser) und der Sparwiderstand Rv in Reihe. Beide Wege kommen wieder zusammen und führen zur Spule K1. R_Sp = ${p.Rs} Ω, Rv = ${p.Rv} Ω. Ganz am Anfang ist das Relais abgefallen. Jemand drückt nun diese Folge:${tab(['Schritt', 'Handlung'], ABLAUF[p.n].map((z, i) => [String(i + 1), z[0]]))}Zeichne zuerst drei Zeitlinien untereinander: S1, S2 und Relais K1. a) In wie vielen der 7 Schritte ist das Relais angezogen? b) Welchen Weg nimmt der Strom in Schritt ${FRAGE[p.n][0] + 1}? c) Und in Schritt ${FRAGE[p.n][1] + 1}? d) Wie gross ist der Strom in Schritt ${FRAGE[p.n][0] + 1}?`,
  asks: (p) => {
    const z = spiele(ABLAUF[p.n]);
    const weg = (k: string, o: number[], i: number) => { const w = z[i].weg; return W(k, o, WEG[w], (Object.keys(WEG) as (keyof typeof WEG)[]).filter((x) => x !== w).map((x) => [WEG[x],
      w === 'aus' ? (z[i].s1 ? 'S1 ist gedrückt. Der Öffner trennt den ganzen Kreis, egal was S2 macht.' : 'Das Relais ist vorher abgefallen. K1 ist offen und S2 ist nicht gedrückt.')
        : x === 'aus' ? 'Gehe die Folge nochmals durch: Das Relais ist vorher angezogen und S1 ist zu.' : w === 'Rv' ? 'S2 ist in diesem Schritt nicht gedrückt.' : 'S2 überbrückt K1 und Rv. Der Strom nimmt den Weg ohne Widerstand.'] as [string, string])); };
    return [
      { k: 'a) Schritte mit angezogenem Relais', unit: '', v: z.filter((x) => x.k1).length, exakt: true, d: 0 },
      weg(`b) Weg in Schritt ${FRAGE[p.n][0] + 1}`, p.o[0], FRAGE[p.n][0]),
      weg(`c) Weg in Schritt ${FRAGE[p.n][1] + 1}`, p.o[1], FRAGE[p.n][1]),
      { k: `d) I in Schritt ${FRAGE[p.n][0] + 1}`, unit: 'mA', v: 24000 / (p.Rs + p.Rv) },
    ];
  },
  fehler: (p) => [
    { ask: 0, v: ABLAUF[p.n].filter((z) => z[2] && !z[1]).length, msg: 'Das sind nur die Schritte mit gedrücktem S2. Die Selbsthaltung hält das Relais auch nach dem Loslassen.' },
    { ask: 3, v: 24000 / p.Rs, msg: 'Das ist der Anzugstrom ohne Rv. Beim Halten liegt Rv in Reihe zur Spule.' },
    { ask: 3, v: 24 / (p.Rs + p.Rv), msg: 'Das ist der Strom in A. Gefragt sind mA.' },
  ],
  tipps: () => ['Gehe Schritt für Schritt vor. Merke dir nach jedem Schritt, ob K1 geschlossen ist.', 'S1 gedrückt: immer aus. S2 gedrückt (S1 nicht): immer an. Nichts gedrückt: bleibt wie vorher.', 'Beim Halten: I = U : (R_Sp + Rv).'],
  loesung: (p) => { const z = spiele(ABLAUF[p.n]), [b, c] = FRAGE[p.n]; return [
    `Formel ohne Zahlen: ${eq(`${m('I_h')} = ${l('U')} : (R_Sp + Rv)`)}`,
    `Drei Regeln: S1 gedrückt = aus. Nur S2 gedrückt = an. Nichts gedrückt = bleibt wie vorher.${tab(['Schritt', 'Relais', 'Stromweg'], z.map((x, i) => [String(i + 1), x.k1 ? '<b>an</b>' : 'aus', x.weg === 'aus' ? '–' : x.weg === 'S2' ? 'S2' : 'K1 und Rv']))}`,
    `a) Angezogen in <b>${z.filter((x) => x.k1).length}</b> Schritten.`,
    `b) Schritt ${b + 1}: <b>${WEG[z[b].weg]}</b>`,
    `c) Schritt ${c + 1}: <b>${WEG[z[c].weg]}</b>`,
    `d) ${eq(`I_h = 24 V : (${p.Rs} + ${p.Rv}) Ω = <b>${fmt(24000 / (p.Rs + p.Rv), 1)} mA</b>`)}`,
    'Merke: Aus geht vor. Sind beide Taster gedrückt, gewinnt S1. Das ist sicherer.',
  ]; },
  loesungsbild: (p) => zeitlinien(spiele(ABLAUF[p.n]).map((x) => [x.s1, x.s2, x.k1])),
});

// ---------- re22: Stromlaufplan selbst zeichnen, Kontaktnummern aus dem Tabellenbuch ----------
type P22 = { g: string; an: string; aus: string; ausZuerst: boolean; o: number[][] };
const LAMPE: Record<string, string> = { 'grün': '#a5d6a7', 'weiss': '#ffffff', 'rot': '#ef9a9a', 'gelb': '#fff176' };
const l22 = (p: P22) => {
  const an = { f: p.an, css: LAMPE[p.an], oeffner: false }, aus = { f: p.aus, css: LAMPE[p.aus], oeffner: true };
  return (p.ausZuerst ? [aus, an] : [an, aus]).map((x, i) => ({ ...x, nr: [`${i + 2}${x.oeffner ? 1 : 3}`, `${i + 2}${x.oeffner ? 2 : 4}`] as [string, string] }));
};
const RE22: Task = task<P22>({
  id: 're22', karte: 'selbst', stufe: 3, familie: 'begruenden', title: 'Stromlaufplan selbst zeichnen', src: `${EIGEN}, Darstellung nach Tabellenbuch Metall, S. 447`,
  gen: erst<P22>({ g: 'eine Absauganlage', an: 'grün', aus: 'rot', ausZuerst: false, o: ord(4, 4, 4, 4) }, () => ({ g: pick(['eine Absauganlage', 'ein Förderband', 'eine Kühlmittelpumpe']), an: pick(['grün', 'weiss']), aus: pick(['rot', 'gelb']), ausZuerst: pick([true, false]), o: ord(4, 4, 4, 4) })),
  text: (p) => { const q = l22(p); return `Du planst die Steuerung für ${p.g} (24 V). Taster S2 schaltet ein, Taster S1 schaltet aus, das Relais K1 hält sich selbst (ohne Sparwiderstand). Lampe P1 leuchtet <b>${q[0].f}</b>, wenn das Relais ${q[0].oeffner ? 'abgefallen' : 'angezogen'} ist. Lampe P2 leuchtet <b>${q[1].f}</b>, wenn das Relais ${q[1].oeffner ? 'abgefallen' : 'angezogen'} ist. Zeichne den Stromlaufplan: oben 24 V, unten 0 V, von links nach rechts zuerst Taster und Spule, dann die Selbsthaltung, dann P1, dann P2. Jeder Kontakt des Relais bekommt eine eigene Nummer: 1. Ziffer = der wievielte Kontakt von links, 2. Ziffer = Art des Kontakts. Die Ziffern für die Art stehen im Tabellenbuch (Stromlaufpläne, Anschlussbezeichnungen an Relais). Dort heisst K1 «KF1». a) Wo liegt der Kontakt für die Selbsthaltung? b) Welche Art Kontakt ist S1, und wo liegt er? c) Welche Nummern hat der Kontakt vor P1? d) Welche Nummern hat der Kontakt vor P2?`; },
  asks: (p) => {
    const q = l22(p), nr = (k: string, o: number[], i: number) => { const x = q[i], z = i + 2, r = `${z}${x.oeffner ? 1 : 3}–${z}${x.oeffner ? 2 : 4}`; return W(k, o, r, [
      [`${z}${x.oeffner ? 3 : 1}–${z}${x.oeffner ? 4 : 2}`, x.oeffner ? '3 und 4 sind ein Schliesser. Diese Lampe muss aber leuchten, wenn das Relais abgefallen ist.' : '1 und 2 sind ein Öffner. Diese Lampe muss aber leuchten, wenn das Relais angezogen ist.'],
      [`${5 - z}${x.oeffner ? 1 : 3}–${5 - z}${x.oeffner ? 2 : 4}`, `Die Art stimmt. Aber es ist der ${z}. Kontakt von links, also beginnt die Nummer mit ${z}.`],
      [`1${x.oeffner ? 1 : 3}–1${x.oeffner ? 2 : 4}`, 'Die 1 vorne hat schon der erste Kontakt, die Selbsthaltung.'],
    ]); };
    return [
      W('a) Selbsthaltekontakt', p.o[0], 'parallel zu S2', [
        ['parallel zu S1', 'Dann könnte man mit S1 nicht mehr ausschalten.'],
        ['in Reihe zu S2', 'Dann käme nie Strom zur Spule: K1 schliesst erst, wenn sie schon Strom hat.'],
        ['parallel zur Spule', 'Beim Anziehen gäbe das einen Kurzschluss: Der Kontakt überbrückt die Spule.'],
      ]),
      W('b) Taster S1', p.o[1], 'Öffner in Reihe zur Spule', [
        ['Schliesser in Reihe zur Spule', 'Dann müsste man S1 dauernd drücken, damit das Relais angezogen bleibt.'],
        ['Öffner parallel zur Spule', 'Ein geschlossener Kontakt parallel zur Spule ist ein Kurzschluss.'],
        ['Schliesser parallel zur Spule', 'Beim Drücken gäbe es einen Kurzschluss. Zum Ausschalten muss man den Kreis öffnen.'],
      ]),
      nr('c) Kontakt vor P1', p.o[2], 0),
      nr('d) Kontakt vor P2', p.o[3], 1),
    ];
  },
  tipps: () => ['Kontakte zeichnest du immer in Ruhelage: Spule ohne Strom.', 'Leuchtet die Lampe ohne Strom in der Spule, braucht sie einen Öffner. Sonst einen Schliesser.', 'Zweite Ziffern nach Tabellenbuch: 1 und 2 = Öffner, 3 und 4 = Schliesser. Der Selbsthaltekontakt ist der erste.'],
  loesung: (p) => { const q = l22(p); return [
    'a) K1 liegt <b>parallel zu S2</b>. Er ersetzt den Finger auf dem Taster.',
    'b) S1 ist ein <b>Öffner in Reihe zur Spule</b>. Er unterbricht den Kreis, auch wenn eine Leitung bricht.',
    'Nummern nach Tabellenbuch: 1. Ziffer = Kontakt von links, 2. Ziffer = Art (1/2 Öffner, 3/4 Schliesser). Die Selbsthaltung hat 13–14.',
    ...q.map((x, i) => `${'cd'[i]}) P${i + 1} (${x.f}) leuchtet bei ${x.oeffner ? 'abgefallenem' : 'angezogenem'} Relais: ${x.oeffner ? 'Öffner' : 'Schliesser'} <b>${x.nr[0]}–${x.nr[1]}</b>`),
    'Vergleiche deinen Plan mit dem Bild: vier senkrechte Strompfade, alle Kontakte in Ruhelage.',
  ]; },
  loesungsbild: (p) => stromlauf(l22(p)),
});

// ---------- re23: Spule wird warm, α aus dem Tabellenbuch ----------
const ALPHA_CU = 0.0039;
type P23 = { R: number; t: number; ia: number; o: number[][] };
const w23 = (p: P23) => { const Rt = p.R * (1 + ALPHA_CU * (p.t - 20)), I = 24 / Rt; return { Rt, I, ok: I * 1000 > p.ia, Umin: (p.ia / 1000) * Rt, kalt: 24 / p.R }; };
const RE23: Task = task<P23>({
  id: 're23', karte: 'strom', stufe: 3, familie: 'waswaere', title: 'Am Morgen zieht es an, am Nachmittag nicht', src: `${EIGEN}, α nach Tabellenbuch Metall, S. 53`,
  gen: erst<P23>({ R: 480, t: 75, ia: 44, o: ord(3) }, () => { for (;;) { const p = { R: pick([400, 480, 600, 750]), t: pick([65, 75, 85, 95]), ia: 0, o: ord(3) }, w = w23(p); const ia = Math.round(w.I * 1000 * pick([0.88, 1.07])); if (ia < w.kalt * 1000 * 0.95 && Math.abs(w.I * 1000 / ia - 1) > 0.03) return { ...p, ia }; } }),
  text: (p) => `Ein Relais an ${l('U = 24 V')} steuert einen Härteofen. Seine Spule aus Kupferdraht hat bei 20 °C den Widerstand R_20 = ${p.R} Ω. Es zieht ab ${m('I_an = ' + p.ia + ' mA')} sicher an. Am Morgen klappt das immer. Am Nachmittag ist es im Schaltschrank heiss, die Spule hat dann ${p.t} °C. Ein Bild gibt es nicht. Den Temperaturkoeffizienten α von Kupfer holst du aus dem Tabellenbuch (Widerstand und Temperatur). a) Welchen Wert hat α? b) Wie gross ist der Widerstand der heissen Spule? c) Welcher Strom fliesst durch die heisse Spule? d) Was bedeutet das? e) Welche Spannung braucht es mindestens, damit das heisse Relais anzieht?`,
  asks: (p) => { const w = w23(p); return [
    { k: 'a) α', unit: '1/K', v: ALPHA_CU, exakt: true, d: 4 },
    { k: 'b) R_t', unit: 'Ω', v: w.Rt },
    { k: 'c) I', unit: 'mA', v: w.I * 1000, d: 1 },
    w.ok ? W('d) Das heisse Relais', p.o[0], 'zieht sicher an, der Strom ist grösser als I_an', [
      ['zieht nicht sicher an, der Strom ist kleiner als I_an', `Vergleiche: ${mA(w.I)} mA und ${p.ia} mA.`],
      ['zieht sicher an, der Strom ist grösser als am Morgen', 'Die heisse Spule hat mehr Widerstand. Der Strom ist kleiner als am Morgen.'],
    ]) : W('d) Das heisse Relais', p.o[0], 'zieht nicht sicher an, der Strom ist kleiner als I_an', [
      ['zieht sicher an, der Strom ist grösser als I_an', `Vergleiche: ${mA(w.I)} mA und ${p.ia} mA.`],
      ['zieht sicher an, der Strom ist grösser als am Morgen', 'Die heisse Spule hat mehr Widerstand. Der Strom ist kleiner als am Morgen.'],
    ]),
    { k: 'e) U_min', unit: 'V', v: w.Umin, d: 1 },
  ]; },
  fehler: (p) => { const w = w23(p); return [
    { ask: 1, v: p.R * (1 + ALPHA_CU * p.t), msg: 'Es zählt der Unterschied zu 20 °C: Δt = t − 20 °C.' },
    { ask: 1, v: p.R * ALPHA_CU * (p.t - 20), msg: 'Das ist nur die Zunahme ΔR. Dazu kommt noch R_20.' },
    { ask: 2, v: w.kalt * 1000, msg: 'Das ist der Strom am Morgen bei 20 °C. Rechne mit R_t.' },
    { ask: 2, v: w.I, msg: 'Das ist der Strom in A. Gefragt sind mA.' },
    { ask: 4, v: (p.ia / 1000) * p.R, msg: 'Das reicht für die kalte Spule. Die heisse hat R_t.' },
  ]; },
  tipps: () => ['Warmes Kupfer hat mehr Widerstand. Bei gleicher Spannung fliesst dann weniger Strom.', 'R_t = R_20 · (1 + α · Δt) mit Δt = t − 20 °C.', 'I = U : R_t mit I_an vergleichen. Für e) U = I_an · R_t.'],
  loesung: (p) => { const w = w23(p); return [
    `Formel ohne Zahlen: ${eq('R_t = R_20 · (1 + α · Δt)')} und ${eq(`${m('I')} = ${l('U')} : R_t`)}`,
    'a) Tabellenbuch, Kupfer: <b>α = 0,0039 1/K</b>',
    `b) ${eq(`R_t = ${p.R} Ω · (1 + 0,0039 1/K · ${p.t - 20} K) = <b>${fmt(w.Rt, 0)} Ω</b>`)}`,
    `c) ${eq(`I = 24 V : ${fmt(w.Rt, 1)} Ω = <b>${mA(w.I)} mA</b>`)}, am Morgen waren es ${mA(w.kalt)} mA`,
    `d) ${mA(w.I)} mA ist ${w.ok ? 'grösser' : 'kleiner'} als ${p.ia} mA. Das Relais <b>zieht ${w.ok ? 'sicher' : 'nicht sicher'} an</b>.`,
    `e) ${eq(`U_min = ${fmt(p.ia / 1000, 3)} A · ${fmt(w.Rt, 1)} Ω = <b>${fmt(w.Umin, 1)} V</b>`)}. ${w.ok ? 'Das ist weniger als 24 V, es bleibt eine Reserve.' : 'Das ist mehr als 24 V. Hier hilft Kühlung oder ein anderes Relais.'}`,
  ]; },
});

// ---------- re24: Relais aus dem Datenblatt wählen ----------
/** R_Sp in Ω, sicher anziehen ab U in V, Kontakt in A (eigenes Datenblatt) */
const DB = { gut: [960, 18, 10], kontakt: [1150, 17.5, 5], strom: [370, 17, 10], spannung: [1050, 21.5, 10] } as const;
type R4 = keyof typeof DB;
type P24 = { r: R4[]; P: number; g: string };
const RE24: Task = task<P24>({
  id: 're24', karte: 'strom', stufe: 2, familie: 'umgekehrt', title: 'Datenblatt: Welches Relais passt?', src: `${EIGEN}, eigenes Datenblatt`,
  gen: erst<P24>({ r: ['kontakt', 'strom', 'gut', 'spannung'], P: 1.6, g: 'Heizstab' }, () => ({ r: mischen(['gut', 'kontakt', 'strom', 'spannung'] as R4[]), P: pick([1.4, 1.6, 1.8, 2]), g: pick(['Heizstab', 'Heizlüfter', 'Trockenofen']) })),
  text: (p) => `Eine Maschinensteuerung soll über ein Relais einen ${p.g} mit ${fmt(p.P)} kW an 230 V schalten. Der Ausgang der Steuerung liefert normal 24 V, im schlechtesten Fall nur ${l('20 V')}. Er darf höchstens mit ${m('40 mA')} belastet werden. Im Lager gibt es vier Relais mit einer Spule für 24 V. U_an = ab hier zieht es sicher an. I_Kontakt = so viel darf höchstens durch den Kontakt fliessen.${tab(['Typ', 'R<sub>Sp</sub>', 'U<sub>an</sub>', 'I<sub>Kontakt</sub>'], p.r.map((r, i) => ['ABCD'[i], `${DB[r][0]} Ω`, `${fmt(DB[r][1])} V`, `${DB[r][2]} A`]))}a) Welcher Strom fliesst durch den Kontakt? b) Welchen Strom braucht die Spule von Typ ${'ABCD'[p.r.indexOf('strom')]} bei 24 V? c) Welches Relais passt? d) Welche Leistung nimmt die Spule dieses Relais bei 24 V auf?`,
  asks: (p) => [
    { k: 'a) I Kontakt', unit: 'A', v: (p.P * 1000) / 230 },
    { k: `b) I Spule Typ ${'ABCD'[p.r.indexOf('strom')]}`, unit: 'mA', v: 24000 / DB.strom[0], d: 1 },
    { kind: 'choice', k: 'c) passend', opts: ['Typ A', 'Typ B', 'Typ C', 'Typ D'], a: p.r.indexOf('gut'), why: p.r.map((r) => ({
      gut: undefined, kontakt: `Der Kontakt darf nur 5 A führen. Es fliessen ${fmt((p.P * 1000) / 230)} A.`,
      strom: 'Die Spule braucht bei 24 V mehr als 40 mA. Das überlastet den Ausgang der Steuerung.',
      spannung: 'Dieses Relais braucht 21,5 V. Im schlechtesten Fall kommen nur 20 V.',
    })[r]) },
    { k: 'd) P Spule', unit: 'W', v: (24 * 24) / DB.gut[0] },
  ],
  fehler: (p) => [
    { ask: 0, v: p.P / 230, msg: 'Leistung in W einsetzen: 1 kW = 1000 W.' },
    { ask: 0, v: (p.P * 1000) / 24, msg: 'Der Kontakt schaltet 230 V, nicht 24 V. Nur die Spule liegt an 24 V.' },
    { ask: 1, v: 24 / DB.strom[0], msg: 'Das ist der Strom in A. Gefragt sind mA.' },
    { ask: 1, v: 20000 / DB.strom[0], msg: 'Der grösste Strom fliesst bei der grössten Spannung, also bei 24 V.' },
  ],
  tipps: () => ['Trenne zwei Stromkreise: Spule (24 V, kleiner Strom) und Kontakt (230 V, grosser Strom).', 'Drei Prüfungen: Kontaktstrom, Spulenstrom bei 24 V, Anzugspannung bei 20 V.', 'Streiche jeden Typ, der bei einer Prüfung durchfällt.'],
  loesung: (p) => { const t = (r: R4) => 'ABCD'[p.r.indexOf(r)], I = (p.P * 1000) / 230; return [
    `Formel ohne Zahlen: ${eq(`${m('I_Kontakt')} = P : U`)} und ${eq(`${m('I_Spule')} = ${l('U')} : R_Sp`)}`,
    `a) ${eq(`I = ${fmt(p.P * 1000, 0)} W : 230 V = <b>${fmt(I)} A</b>`)}`,
    `b) ${eq(`I = 24 V : 370 Ω = 0,0649 A = <b>64,9 mA</b>`)}, zu viel für den Ausgang`,
    `c) Typ ${t('kontakt')} fällt weg (Kontakt 5 A), Typ ${t('strom')} fällt weg (Spulenstrom), Typ ${t('spannung')} fällt weg (braucht 21,5 V). Es bleibt <b>Typ ${t('gut')}</b>: 10 A, ${eq('24 V : 960 Ω = 25 mA')}, zieht ab 18 V an.`,
    `d) ${eq('P = U² : R = (24 V)² : 960 Ω = <b>0,6 W</b>')}`,
    `Mit 0,6 W schaltest du ${fmt(p.P)} kW. Dafür ist ein Relais da.`,
  ]; },
});

// ---------- re25: Versuchsreihe Anziehen und Abfallen ----------
type P25 = { R: number; an: number; h: number; o: number[][] };
const AUF = [0, 6, 10, 12, 14, 16, 18, 24], AB = [18, 14, 12, 10, 8, 6, 4, 2];
const w25 = (p: P25) => ({ Ian: p.an / p.R, Ih: p.h / p.R, Rv: (24 * p.R) / p.h - p.R });
const RE25: Task = task<P25>({
  id: 're25', karte: 'sparen', stufe: 3, familie: 'kette', knobel: true, title: 'Versuch: Wann zieht es an, wann fällt es ab?', src: `${EIGEN}, eigene Messwerte`,
  gen: erst<P25>({ R: 480, an: 16, h: 8, o: ord(3) }, () => ({ R: pick([400, 480, 600]), an: pick([14, 16, 18]), h: pick([6, 8, 10]), o: ord(3) })),
  text: (p) => `Du hast ein 24-V-Relais ohne Datenblatt. Die Spule hat R_Sp = ${p.R} Ω. Am Netzgerät drehst du die Spannung an der Spule langsam hoch und danach wieder zurück. Ein Prüfgerät zeigt, ob der Schliesser zu ist. Alle Spannungen in V, links beim Hochdrehen, rechts beim Zurückdrehen:${tab(['U hoch', 'Kontakt', 'U zurück', 'Kontakt'], AUF.map((u, i) => [String(u), u >= p.an ? 'zu' : 'offen', String(AB[i]), AB[i] >= p.h ? 'zu' : 'offen']))}a) Welcher Strom fliesst beim ersten Anziehen? b) Bei welcher kleinsten gemessenen Spannung hält das Relais noch? c) Welcher Haltestrom I_h gehört dazu? d) Jetzt baust du eine Selbsthaltung an 24 V. Wie gross darf der Sparwiderstand Rv höchstens sein, damit I_h noch fliesst? e) Warum braucht das Halten weniger Strom als das Anziehen?`,
  asks: (p) => { const w = w25(p); return [
    { k: 'a) I_an', unit: 'mA', v: w.Ian * 1000, d: 1 },
    { k: 'b) U zum Halten', unit: 'V', v: p.h, exakt: true, d: 0 },
    { k: 'c) I_h', unit: 'mA', v: w.Ih * 1000, d: 1 },
    { k: 'd) Rv', unit: 'Ω', v: w.Rv, tol: 0.02 },
    W('e) Grund', p.o[0], 'Der Anker liegt am Kern an, der Luftspalt ist fast weg', [
      ['Der Anker liegt am Kern an, die Spule hat weniger Windungen', 'Die Zahl der Windungen ändert sich nie. Es ändert sich der Abstand zwischen Anker und Kern.'],
      ['Der Anker ist vom Kern weg, die Feder hilft beim Halten', 'Umgekehrt: Der Anker ist angezogen, und die Feder zieht ihn vom Kern weg.'],
    ]),
  ]; },
  fehler: (p) => { const w = w25(p), vor = AUF[AUF.indexOf(p.an) - 1]; return [
    { ask: 0, v: (vor / p.R) * 1000, msg: `Bei ${vor} V ist der Kontakt noch offen. Nimm die erste Zeile mit «zu».` },
    { ask: 0, v: 24000 / p.R, msg: 'Das ist der Strom bei 24 V. Das Relais zieht aber schon früher an.' },
    { ask: 1, v: p.h - 2, msg: 'Dort ist der Kontakt schon offen. Gesucht ist die letzte Zeile mit «zu».' },
    { ask: 1, v: p.an, msg: 'Das ist die Anzugspannung. Schau die rechte Hälfte der Tabelle an.' },
    { ask: 3, v: w.Rv + p.R, msg: 'Das ist der Widerstand des ganzen Kreises. Die Spule noch abziehen.' },
  ]; },
  tipps: () => ['Linke Hälfte: erste Zeile mit «zu». Rechte Hälfte: letzte Zeile mit «zu».', 'Strom durch die Spule: I = U : R_Sp.', 'An 24 V: R_ges = 24 V : I_h, dann Rv = R_ges − R_Sp.'],
  loesung: (p) => { const w = w25(p); return [
    `Formel ohne Zahlen: ${eq(`${m('I')} = ${l('U')} : R_Sp`)} und ${eq(`Rv = ${l('U')} : ${m('I_h')} − R_Sp`)}`,
    `a) Erste Zeile mit «zu»: ${p.an} V. ${eq(`I_an = ${p.an} V : ${p.R} Ω = <b>${mA(w.Ian)} mA</b>`)}`,
    `b) Letzte Zeile mit «zu» beim Zurückdrehen: <b>${p.h} V</b>`,
    `c) ${eq(`I_h = ${p.h} V : ${p.R} Ω = <b>${mA(w.Ih)} mA</b>`)}`,
    `d) ${eq(`R_ges = 24 V : ${fmt(w.Ih, 5)} A = ${fmt(w.Rv + p.R, 0)} Ω`)}, ${eq(`Rv = ${fmt(w.Rv + p.R, 0)} Ω − ${p.R} Ω = <b>${fmt(w.Rv, 0)} Ω</b>`)}. In der Praxis nimmt man etwas weniger, damit es sicher hält.`,
    `e) Ist das Relais angezogen, <b>liegt der Anker am Kern an</b>. Ohne Luftspalt ist die Magnetkraft viel grösser. Darum reicht weniger Strom.`,
    `Kontrolle: Beim Halten liegen an der Spule genau ${f(p.h + ' V')}, an Rv die restlichen ${24 - p.h} V.`,
  ]; },
  loesungsbild: (p) => { const w = w25(p); return selbsthaltung({ k1: true, U: '24 V', Rv: `${fmt(w.Rv, 0)} Ω`, Usp: `U_Sp = ${p.h} V`, I: `${mA(w.Ih)} mA`, zustand: 'S2 losgelassen, K1 hält' }); },
});

export const ABWECHSLUNG: Task[] = sauber([RE21, RE22, RE23, RE24, RE25]);
