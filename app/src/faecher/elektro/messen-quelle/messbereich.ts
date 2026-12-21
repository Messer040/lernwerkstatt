// Lernkarte «Messbereich erweitern» (Niveau-Check N3, 21.12.2026).
// Basis: Fachkunde Elektrotechnik S. 48 (Vorwiderstand R_V = (U − U_2) : I, Infokasten Messbereichserweiterung).
// Formelzeichen Messwerk R_m, I_m, Nebenwiderstand R_p und Skalenkonstante c nach Arbeitsbuch Physik 7.2.1–7.4.1
// (Beispiel S. 134 und 136, Aufgaben 135/9–12, 137/15–16, 145/1–10). Eigene Aufgaben und Werte, Buchwerte beim ersten Aufruf.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { buch, ord, sauber, W } from '../../maschinen/hilfe';
import { mehrbereich, messbereich } from './bilder';

const AP = 'nach Arbeitsbuch Physik ';
const FKE = 'Fachkunde Elektrotechnik S. 48';
const r4 = (x: number) => Math.round(x * 1e4) / 1e4;

// ---------- mb1: Vorwiderstand für den Spannungsmesser ----------
type V1 = { Rm: number; Um: number; U: number };
const MESSWERK_V = [
  { Rm: 15, Um: 1.5 }, { Rm: 1, Um: 0.1 }, { Rm: 2, Um: 0.1 }, { Rm: 0.1, Um: 0.1 }, { Rm: 10, Um: 1 }, { Rm: 5, Um: 0.5 },
];
const MB1: Task = task({
  id: 'mb1', karte: 'messbereich', stufe: 1, familie: 'rechnen', title: 'Spannungsmesser: Vorwiderstand berechnen', src: `${FKE}; ${AP}134 Beispiel 2`,
  gen: buch<V1>({ Rm: 15, Um: 1.5, U: 250 }, () => {
    const m = pick(MESSWERK_V);
    return { ...m, U: pick([3, 6, 10, 30, 60, 100, 250].filter((u) => u >= 3 * m.Um)) };
  }),
  draw: (p) => messbereich('spannung', { Rm: `R_m = ${fmt(p.Rm, 1)} kΩ`, Rv: 'R_V = ?', Um: `U_m = ${fmt(p.Um, 2)} V`, U: `U = ${fmt(p.U, 0)} V` }),
  text: (p) => `Ein Messwerk hat den Widerstand R_m = ${fmt(p.Rm, 1)} kΩ und den Messbereich U_m = ${fmt(p.Um, 2)} V (Vollausschlag). Mit einem Vorwiderstand soll es bis U = ${fmt(p.U, 0)} V messen. a) Strom I_m bei Vollausschlag? b) Spannung U_V am Vorwiderstand? c) Vorwiderstand R_V?`,
  asks: (p) => {
    const Im = p.Um / p.Rm, Uv = p.U - p.Um;
    return [
      { k: 'a) I_m', unit: 'mA', v: r4(Im), d: 3 },
      { k: 'b) U_V', unit: 'V', v: Uv, d: 2 },
      { k: 'c) R_V', unit: 'kΩ', v: Uv / Im, d: 1 },
    ];
  },
  fehler: (p) => {
    const Im = p.Um / p.Rm, f: { ask: number; v: number; msg: string }[] = [];
    if (p.Um / p.U > 0.03) f.push({ ask: 2, v: p.U / Im, msg: 'Am Vorwiderstand liegt nur U − U_m. Das Messwerk nimmt U_m selbst auf.' });
    f.push({ ask: 0, v: p.Rm / p.Um, msg: 'I_m = U_m : R_m, nicht umgekehrt.' });
    if (p.Rm / ((p.U - p.Um) / Im) > 0.03) f.push({ ask: 2, v: (p.U - p.Um) / Im - p.Rm, msg: 'R_m nicht abziehen: R_V = U_V : I_m ist schon nur der Vorwiderstand.' });
    return f;
  },
  tipps: () => ['Beim Vollausschlag fliesst durch Messwerk und Vorwiderstand derselbe Strom I_m (Reihenschaltung).', 'I_m = U_m : R_m. Am Vorwiderstand: U_V = U − U_m.', 'R_V = U_V : I_m (V : mA = kΩ).'],
  loesung: (p) => {
    const Im = p.Um / p.Rm, Uv = p.U - p.Um;
    return [
      `Formel ohne Zahlen: ${eq('I_m = U_m : R_m')}, ${eq('R_V = (U − U_m) : I_m')}`,
      `a) ${eq(`I_m = ${fmt(p.Um, 2)} V : ${fmt(p.Rm, 1)} kΩ = ${fmt(Im, 3)} mA`)}`,
      `b) ${eq(`U_V = ${fmt(p.U, 0)} V − ${fmt(p.Um, 2)} V = ${fmt(Uv, 2)} V`)}`,
      `c) ${eq(`R_V = ${fmt(Uv, 2)} V : ${fmt(Im, 3)} mA = ${fmt(Uv / Im, 1)} kΩ`)}`,
      'Der Vorwiderstand nimmt den grössten Teil der Spannung auf. Das Messwerk bleibt bei Vollausschlag.',
    ];
  },
});

// ---------- mb2: umgekehrt, neuer Messbereich aus R_V (ohne Bild) ----------
const MB2: Task = task({
  id: 'mb2', karte: 'messbereich', stufe: 2, familie: 'umgekehrt', title: 'Welchen Messbereich gibt der Vorwiderstand?', src: `${AP}135/9–12 (umgekehrt)`,
  gen: () => pick([
    { Im: 0.05, Rm: 2, Rv: 18 }, { Im: 0.05, Rm: 2, Rv: 58 }, { Im: 0.1, Rm: 1, Rv: 9 }, { Im: 0.1, Rm: 1, Rv: 29 },
    { Im: 1, Rm: 0.5, Rv: 9.5 }, { Im: 1, Rm: 0.5, Rv: 29.5 }, { Im: 0.1, Rm: 5, Rv: 95 },
  ]),
  text: (p) => `Ein Messwerk schlägt bei I_m = ${fmt(p.Im, 2)} mA voll aus und hat R_m = ${fmt(p.Rm, 1)} kΩ. Vor das Messwerk ist ein Vorwiderstand R_V = ${fmt(p.Rv, 1)} kΩ geschaltet. Zeichne zuerst die Schaltung. a) Wie gross ist der Innenwiderstand R_i des ganzen Spannungsmessers? b) Bis zu welcher Spannung U misst er jetzt? c) Welche Spannung U_m liegt dann am Messwerk?`,
  asks: (p) => [
    { k: 'a) R_i', unit: 'kΩ', v: p.Rm + p.Rv, d: 1 },
    { k: 'b) U', unit: 'V', v: p.Im * (p.Rm + p.Rv), d: 2 },
    { k: 'c) U_m', unit: 'V', v: p.Im * p.Rm, d: 3 },
  ],
  fehler: (p) => {
    const f = [{ ask: 0, v: (p.Rm * p.Rv) / (p.Rm + p.Rv), msg: 'Vorwiderstand und Messwerk liegen in Reihe: addieren.' }];
    if (p.Rm / (p.Rm + p.Rv) > 0.03) f.push({ ask: 1, v: p.Im * p.Rv, msg: 'Der Strom fliesst durch R_V und R_m. Mit R_i = R_m + R_V rechnen.' });
    return f;
  },
  tipps: () => ['Skizze: Messwerk und R_V hintereinander, dieselbe Stromstärke.', 'R_i = R_m + R_V.', 'U = I_m · R_i (mA · kΩ = V).'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('R_i = R_m + R_V')}, ${eq('U = I_m · R_i')}`,
    `a) ${eq(`R_i = ${fmt(p.Rm, 1)} kΩ + ${fmt(p.Rv, 1)} kΩ = ${fmt(p.Rm + p.Rv, 1)} kΩ`)}`,
    `b) ${eq(`U = ${fmt(p.Im, 2)} mA · ${fmt(p.Rm + p.Rv, 1)} kΩ = ${fmt(p.Im * (p.Rm + p.Rv), 2)} V`)}`,
    `c) ${eq(`U_m = ${fmt(p.Im, 2)} mA · ${fmt(p.Rm, 1)} kΩ = ${fmt(p.Im * p.Rm, 3)} V`)} — das Messwerk sieht immer nur seine kleine Spannung.`,
  ],
});

// ---------- mb3: Nebenwiderstand (Shunt) für den Strommesser ----------
type S3 = { Im: number; Rm: number; I: number };
const MB3: Task = task({
  id: 'mb3', karte: 'messbereich', stufe: 2, familie: 'rechnen', title: 'Strommesser: Nebenwiderstand (Shunt)', src: `${AP}136 Beispiel 2, 137/15–16`,
  gen: buch<S3>({ Im: 2.5, Rm: 24, I: 50 }, () => {
    const m = pick([{ Im: 1, Rm: 50 }, { Im: 2.5, Rm: 24 }, { Im: 5, Rm: 20 }, { Im: 10, Rm: 6 }, { Im: 40, Rm: 4.8 }]);
    return { ...m, I: pick([50, 100, 250, 500, 1000, 5000].filter((i) => i >= 5 * m.Im)) };
  }),
  draw: (p) => messbereich('strom', { Rm: `R_m = ${fmt(p.Rm, 1)} Ω`, Rp: 'R_p = ?', I: `I = ${fmtI(p.I)}`, Im: `I_m = ${fmt(p.Im, 1)} mA`, Ip: 'I_p' }),
  text: (p) => `Ein Messwerk mit R_m = ${fmt(p.Rm, 1)} Ω schlägt bei I_m = ${fmt(p.Im, 1)} mA voll aus. Es soll Ströme bis I = ${fmtI(p.I)} messen. a) Spannung U_m am Messwerk bei Vollausschlag? b) Strom I_p durch den Nebenwiderstand? c) Nebenwiderstand R_p?`,
  asks: (p) => {
    const Um = p.Im * p.Rm, Ip = p.I - p.Im;
    return [
      { k: 'a) U_m', unit: 'mV', v: Um, d: 1 },
      { k: 'b) I_p', unit: 'mA', v: Ip, d: 1 },
      { k: 'c) R_p', unit: 'Ω', v: Um / Ip, d: 4 },
    ];
  },
  fehler: (p) => {
    const Um = p.Im * p.Rm, f = [{ ask: 2, v: Ip0(p) * 1000, msg: 'mV : mA ergibt Ω, nicht mΩ. Nicht mal 1000 rechnen.' }];
    if (p.Im / p.I > 0.03) f.push({ ask: 2, v: Um / p.I, msg: 'Durch den Shunt fliesst nur I_p = I − I_m, nicht der ganze Strom.' });
    f.push({ ask: 1, v: p.I, msg: 'Ein Teil des Stroms (I_m) fliesst durch das Messwerk: I_p = I − I_m.' });
    return f;
  },
  tipps: () => ['Messwerk und Shunt liegen parallel: gleiche Spannung U_m.', 'U_m = I_m · R_m (mA · Ω = mV). I_p = I − I_m.', 'R_p = U_m : I_p (mV : mA = Ω).'],
  loesung: (p) => {
    const Um = p.Im * p.Rm, Ip = p.I - p.Im;
    return [
      `Formel ohne Zahlen: ${eq('U_m = I_m · R_m')}, ${eq('I_p = I − I_m')}, ${eq('R_p = U_m : I_p')}`,
      `a) ${eq(`U_m = ${fmt(p.Im, 1)} mA · ${fmt(p.Rm, 1)} Ω = ${fmt(Um, 1)} mV`)}`,
      `b) ${eq(`I_p = ${fmt(p.I, 0)} mA − ${fmt(p.Im, 1)} mA = ${fmt(Ip, 1)} mA`)}`,
      `c) ${eq(`R_p = ${fmt(Um, 1)} mV : ${fmt(Ip, 1)} mA = ${fmt(Um / Ip, 4)} Ω`)}${Um / Ip < 1 ? ` = ${fmt((Um / Ip) * 1000, 1)} mΩ` : ''}`,
      'Der Shunt ist viel kleiner als R_m: Fast der ganze Strom fliesst an der Spule vorbei.',
    ];
  },
});
const fmtI = (mA: number) => (mA >= 1000 ? `${fmt(mA / 1000, 0)} A` : `${fmt(mA, 0)} mA`);
const Ip0 = (p: S3) => (p.Im * p.Rm) / (p.I - p.Im);

// ---------- mb4: Mehrbereich-Spannungsmesser (Stufe 3) ----------
const MB4: Task = task({
  id: 'mb4', karte: 'messbereich', stufe: 3, familie: 'kette', title: 'Drei Messbereiche: R_1, R_2, R_3', src: `${AP}135/10–12, p5 (eigene Werte)`,
  gen: () => {
    const b = pick([[1, 10, 100], [3, 30, 300], [2, 20, 200], [6, 60, 600]]);
    const m = pick([{ Im: 0.1, Rm: 1 }, { Im: 0.05, Rm: 2 }, { Im: 1, Rm: 0.2 }]);
    return { b, ...m, k: pick([0, 1, 2]), o: ord(4) };
  },
  draw: (p) => mehrbereich({ bereiche: p.b.map((u: number) => `${u} V`), Rm: `R_m = ${fmt(p.Rm, 1)} kΩ`, aktiv: p.k }),
  text: (p) => `Das Messwerk (I_m = ${fmt(p.Im, 2)} mA, R_m = ${fmt(p.Rm, 1)} kΩ) soll die Messbereiche ${p.b.join(' V, ')} V bekommen. Die Vorwiderstände liegen wie im Bild in Reihe. a) R_1? b) R_2? c) R_3? d) Der Stecker steckt im roten Anschluss (${p.b[p.k]} V). Durch welche Teile fliesst der Messstrom?`,
  asks: (p) => {
    const [u1, u2, u3] = p.b, R1 = u1 / p.Im - p.Rm, R2 = (u2 - u1) / p.Im, R3 = (u3 - u2) / p.Im;
    const teile = ['Messwerk und R_1', 'Messwerk, R_1 und R_2', 'Messwerk, R_1, R_2 und R_3'];
    return [
      { k: 'a) R_1', unit: 'kΩ', v: R1, d: 1 },
      { k: 'b) R_2', unit: 'kΩ', v: R2, d: 1 },
      { k: 'c) R_3', unit: 'kΩ', v: R3, d: 1 },
      W('d) Messstrom fliesst durch', p.o[0], teile[p.k], [
        ...teile.filter((_, i) => i !== p.k).map((t) => [t, `Der Strom fliesst vom Anschluss ${p.b[p.k]} V bis COM durch alle Teile dazwischen.`] as [string, string]),
        ['nur durch das Messwerk', 'Ohne Vorwiderstand würde das Messwerk bei jeder höheren Spannung überlastet.'],
      ]),
    ];
  },
  fehler: (p) => {
    const [u1, u2, u3] = p.b;
    return [
      { ask: 0, v: u1 / p.Im, msg: 'R_m gehört schon zum Kreis: R_1 = U_1 : I_m − R_m.' },
      { ask: 1, v: u2 / p.Im - p.Rm, msg: 'Für 2 Bereiche liegen R_m und R_1 schon im Kreis. R_2 muss nur noch (U_2 − U_1) aufnehmen.' },
      { ask: 2, v: u3 / p.Im - p.Rm, msg: 'R_m, R_1 und R_2 liegen schon im Kreis. R_3 = (U_3 − U_2) : I_m.' },
    ];
  },
  tipps: () => ['Bei jedem Bereich fliesst bei Vollausschlag I_m. Gesamtwiderstand bis zum Anschluss = U_Bereich : I_m.', 'R_1 = U_1 : I_m − R_m.', 'R_2 = (U_2 − U_1) : I_m, R_3 = (U_3 − U_2) : I_m.'],
  loesung: (p) => {
    const [u1, u2, u3] = p.b;
    return [
      `Formel ohne Zahlen: ${eq('R_1 = U_1 : I_m − R_m')}, ${eq('R_2 = (U_2 − U_1) : I_m')}, ${eq('R_3 = (U_3 − U_2) : I_m')}`,
      `a) ${eq(`R_1 = ${u1} V : ${fmt(p.Im, 2)} mA − ${fmt(p.Rm, 1)} kΩ = ${fmt(u1 / p.Im - p.Rm, 1)} kΩ`)}`,
      `b) ${eq(`R_2 = (${u2} V − ${u1} V) : ${fmt(p.Im, 2)} mA = ${fmt((u2 - u1) / p.Im, 1)} kΩ`)}`,
      `c) ${eq(`R_3 = (${u3} V − ${u2} V) : ${fmt(p.Im, 2)} mA = ${fmt((u3 - u2) / p.Im, 1)} kΩ`)}`,
      `d) Beim Anschluss ${p.b[p.k]} V: <b>${['Messwerk und R_1', 'Messwerk, R_1 und R_2', 'Messwerk, R_1, R_2 und R_3'][p.k]}</b>.`,
    ];
  },
});

// ---------- mb5: Begründen (ohne Bild) ----------
const MB5: Task = task({
  id: 'mb5', karte: 'messbereich', stufe: 1, familie: 'begruenden', title: 'Vorwiderstand oder Shunt?', src: `${FKE} (Infokasten); ${AP}135 p4, 137 p`,
  gen: () => ({ o: ord(4, 4, 4), c: pick([0, 1]) }),
  text: () => 'Beantworte ohne zu rechnen.',
  asks: (p) => [
    W('a) Messbereich eines Spannungsmessers erweitern', p.o[0], 'Vorwiderstand in Reihe zum Messwerk', [
      ['Vorwiderstand parallel zum Messwerk', 'Parallel würde er den Strom am Messwerk vorbeiführen. Für Spannung in Reihe schalten.'],
      ['Nebenwiderstand parallel zum Messwerk', 'Ein Nebenwiderstand erweitert den Strommesser, nicht den Spannungsmesser.'],
      ['Nebenwiderstand in Reihe zum Messwerk', 'In Reihe nimmt ein Widerstand Spannung auf. Das heisst dann Vorwiderstand.'],
    ]),
    W('b) Messbereich eines Strommessers erweitern', p.o[1], 'Nebenwiderstand (Shunt) parallel zum Messwerk', [
      ['Nebenwiderstand (Shunt) in Reihe zum Messwerk', 'In Reihe fliesst trotzdem der ganze Strom durch das Messwerk.'],
      ['Vorwiderstand in Reihe zum Messwerk', 'Der Vorwiderstand erweitert den Spannungsmesser.'],
      ['Vorwiderstand parallel zum Messwerk', 'Parallel heisst der Widerstand Nebenwiderstand oder Shunt.'],
    ]),
    p.c === 0
      ? W('c) Ein guter Spannungsmesser hat …', p.o[2], 'einen grossen Innenwiderstand, damit er kaum Strom aufnimmt', [
        ['einen kleinen Innenwiderstand, damit er kaum Strom aufnimmt', 'Ein kleiner Widerstand nimmt viel Strom auf. Er würde die Schaltung verändern.'],
        ['einen grossen Innenwiderstand, damit an ihm kaum Spannung abfällt', 'Er liegt parallel und hat die volle Spannung. Er soll wenig Strom ziehen.'],
        ['einen kleinen Innenwiderstand, damit an ihm kaum Spannung abfällt', 'Das gilt für den Strommesser, nicht für den Spannungsmesser.'],
      ])
      : W('c) Ein guter Strommesser hat …', p.o[2], 'einen kleinen Innenwiderstand, damit an ihm kaum Spannung abfällt', [
        ['einen grossen Innenwiderstand, damit an ihm kaum Spannung abfällt', 'Ein grosser Widerstand in Reihe nimmt viel Spannung weg.'],
        ['einen kleinen Innenwiderstand, damit er kaum Strom aufnimmt', 'Durch den Strommesser fliesst der ganze Strom. Er soll wenig Spannung wegnehmen.'],
        ['einen grossen Innenwiderstand, damit er kaum Strom aufnimmt', 'Das gilt für den Spannungsmesser.'],
      ]),
  ],
  tipps: () => ['Spannungsmesser liegt parallel zum Verbraucher, Strommesser in Reihe.', 'Vor-Widerstand = in Reihe davor. Neben-Widerstand = parallel daneben.'],
  loesung: () => [
    'a) Spannung erweitern: <b>Vorwiderstand in Reihe</b>. Er nimmt die Spannung über U_m auf.',
    'b) Strom erweitern: <b>Nebenwiderstand (Shunt) parallel</b>. Er führt den Strom über I_m am Messwerk vorbei.',
    'c) Spannungsmesser: grosser Innenwiderstand (wenig Strom). Strommesser: kleiner Innenwiderstand (wenig Spannungsfall).',
  ],
});

// ---------- mb6: Fehler finden im Lösungsweg (Shunt) ----------
const MB6: Task = task({
  id: 'mb6', karte: 'messbereich', stufe: 2, familie: 'fehler', title: 'Fehler finden: Shunt falsch gerechnet', src: 'eigene Aufgabe (nach Arbeitsbuch Physik 136 Beispiel 2)',
  gen: () => ({ art: pick([0, 1, 2]), Im: 10, Rm: pick([6, 10, 20]), I: pick([50, 100]), o: ord(3) }),
  draw: (p) => messbereich('strom', { Rm: `R_m = ${p.Rm} Ω`, Rp: 'R_p = ?', I: `I = ${p.I} mA`, Im: `I_m = ${p.Im} mA` }),
  text: (p) => `Tim rechnet den Shunt für das Messwerk im Bild (Vollausschlag bei ${p.Im} mA, neuer Messbereich ${p.I} mA):<br>${zeilen(p).map((z, i) => `Zeile ${i + 1}: ${z.t}`).join('<br>')}<br>a) In welcher Zeile ist der erste Fehler? b) Wie gross ist R_p richtig?`,
  asks: (p) => {
    const f = zeilen(p).findIndex((z) => !z.ok), Um = p.Im * p.Rm, Ip = p.I - p.Im;
    return [
      W('a) Fehler in', p.o[0], `Zeile ${f + 1}`, [0, 1, 2].filter((i) => i !== f).map((i) => [`Zeile ${i + 1}`, `Zeile ${i + 1} stimmt. Prüfe Zeile ${f + 1}.`] as [string, string])),
      { k: 'b) R_p', unit: 'Ω', v: Um / Ip, d: 3 },
    ];
  },
  fehler: (p) => [{ ask: 1, v: (p.Im * p.Rm) / p.I, msg: 'Das ist Tims Fehler: Durch den Shunt fliesst nur I − I_m.' }],
  tipps: () => ['U_m = I_m · R_m.', 'I_p = I − I_m.', 'R_p = U_m : I_p. Prüfe jede Zeile mit der Einheit.'],
  loesung: (p) => {
    const f = zeilen(p).findIndex((z) => !z.ok), Um = p.Im * p.Rm, Ip = p.I - p.Im;
    return [
      `Formel ohne Zahlen: ${eq('R_p = U_m : (I − I_m)')}`,
      `a) <b>Zeile ${f + 1}</b>: ${['U_m = I_m · R_m (mal, nicht geteilt).', 'Durch den Shunt fliesst nur I_p = I − I_m.', 'R_p = U_m : I_p, nicht umgekehrt.'][p.art]}`,
      `b) ${eq(`U_m = ${p.Im} mA · ${p.Rm} Ω = ${Um} mV`)}, ${eq(`I_p = ${p.I} − ${p.Im} = ${Ip} mA`)}, ${eq(`R_p = ${Um} mV : ${Ip} mA = ${fmt(Um / Ip, 3)} Ω`)}`,
    ];
  },
});
function zeilen(p: { art: number; Im: number; Rm: number; I: number }) {
  const Um = p.Im * p.Rm, Ip = p.I - p.Im;
  if (p.art === 0) {
    const Uf = p.Rm / p.Im;
    return [
      { t: `U_m = R_m : I_m = ${p.Rm} Ω : ${p.Im} mA = ${fmt(Uf, 2)} mV`, ok: false },
      { t: `I_p = I − I_m = ${p.I} mA − ${p.Im} mA = ${Ip} mA`, ok: true },
      { t: `R_p = U_m : I_p = ${fmt(Uf, 2)} mV : ${Ip} mA = ${fmt(Uf / Ip, 4)} Ω`, ok: true },
    ];
  }
  if (p.art === 1) {
    return [
      { t: `U_m = I_m · R_m = ${p.Im} mA · ${p.Rm} Ω = ${Um} mV`, ok: true },
      { t: `I_p = I = ${p.I} mA`, ok: false },
      { t: `R_p = U_m : I_p = ${Um} mV : ${p.I} mA = ${fmt(Um / p.I, 3)} Ω`, ok: true },
    ];
  }
  return [
    { t: `U_m = I_m · R_m = ${p.Im} mA · ${p.Rm} Ω = ${Um} mV`, ok: true },
    { t: `I_p = I − I_m = ${p.I} mA − ${p.Im} mA = ${Ip} mA`, ok: true },
    { t: `R_p = I_p : U_m = ${Ip} mA : ${Um} mV = ${fmt(Ip / Um, 3)} Ω`, ok: false },
  ];
}

// ---------- mb7: Skalenkonstante am Mehrbereichs-Messgerät (ohne Bild) ----------
const MB7: Task = task({
  id: 'mb7', karte: 'messbereich', stufe: 2, familie: 'rechnen', title: 'Mehrbereichs-Messgerät ablesen: c = M_E : S_E', src: `${AP}145 Beispiel, 145/8–10`,
  gen: buch({ ME: 3, SE: 30, a: 24, ME2: 10, gr: 'V' }, () => {
    for (;;) {
      const SE = pick([30, 100]), gr = pick(['V', 'mA']);
      const reihe = SE === 30 ? [3, 10, 30, 100, 300] : [1, 3, 10, 30, 100];
      const ME = pick(reihe.slice(0, 4));
      const a = SE === 30 ? pick([6, 12, 18, 24, 27]) : pick([20, 35, 50, 65, 80]);
      const Mg = (ME / SE) * a;
      const moegl = reihe.filter((x) => x !== ME && x >= Mg && (Mg * SE) / x >= 3);
      if (moegl.length) return { ME, SE, a, ME2: pick(moegl), gr };
    }
  }),
  text: (p) => `Ein Mehrbereichs-Messgerät hat eine Skala mit ${p.SE} Teilen (Skalen-Endwert S_E = ${p.SE}). Eingestellt ist der Messbereich M_E = ${p.ME} ${p.gr}. Der Zeiger steht auf a = ${p.a}. a) Skalenkonstante c? b) Gemessener Wert M_g? c) Du schaltest auf ${p.ME2} ${p.gr} um. Auf welchem Skalenwert a_2 steht der Zeiger jetzt beim gleichen Wert?`,
  asks: (p) => {
    const c = p.ME / p.SE, Mg = c * p.a, c2 = p.ME2 / p.SE;
    return [
      { k: 'a) c', unit: `${p.gr}/Teil`, v: c, d: 3 },
      { k: 'b) M_g', unit: p.gr, v: Mg, d: 2 },
      { k: 'c) a_2', unit: 'Teile', v: Mg / c2, d: 2 },
    ];
  },
  fehler: (p) => [
    { ask: 0, v: p.SE / p.ME, msg: 'c = Messbereich : Skalen-Endwert (Wert pro Teilstrich).' },
    { ask: 1, v: p.a, msg: 'Die Skalenzahl ist nicht der Messwert. Mal c rechnen.' },
  ],
  tipps: () => ['c sagt, wie viel ein Teilstrich wert ist.', 'c = M_E : S_E, dann M_g = c · a.', 'Im neuen Bereich: a_2 = M_g : c_2.'],
  loesung: (p) => {
    const c = p.ME / p.SE, Mg = c * p.a, c2 = p.ME2 / p.SE;
    return [
      `Formel ohne Zahlen: ${eq('c = M_E : S_E')}, ${eq('M_g = c · a')}`,
      `a) ${eq(`c = ${p.ME} ${p.gr} : ${p.SE} = ${fmt(c, 3)} ${p.gr}`)} pro Teil`,
      `b) ${eq(`M_g = ${fmt(c, 3)} ${p.gr} · ${p.a} = ${fmt(Mg, 2)} ${p.gr}`)}`,
      `c) ${eq(`c_2 = ${p.ME2} : ${p.SE} = ${fmt(c2, 3)}`)}, ${eq(`a_2 = ${fmt(Mg, 2)} : ${fmt(c2, 3)} = ${fmt(Mg / c2, 2)}`)} — kleiner Ausschlag, darum ablesen im passenden (kleineren) Bereich.`,
    ];
  },
});

export const AUFGABEN_MESSBEREICH: Task[] = sauber([MB5, MB1, MB2, MB3, MB7, MB6, MB4]);
