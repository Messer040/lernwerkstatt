// Abgleich mit Rechenbuch Metall S. 139, 267 und 293 (P30, 11.12.2026): Aufgaben r23 und r24.
// Bezeichnungen wie RB S. 139 und FK S. 498: Gesamtstrom I, Gesamtspannung U, Gesamtwiderstand (Ersatzwiderstand) R.
// Farben im Text: Gesamtspannung blau (l), Teilspannung magenta (f), Strom grün (m).
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { versuchsTabelle } from '../grundgroessen/bilder';
import { reihe } from './bilder';

const RB = 'nach Rechenbuch Metall, S. ';

/** Versuchsreihe RB S. 267, Tabelle 1: Spalten U, R1, R2, I. Zeile 1 sucht I, 2 sucht R2, 3 sucht R1, 4 sucht U. */
interface Reihe4 { U: number[]; R1: number[]; R2: number[]; I: number[] }
const BUCH: Reihe4 = { U: [24, 24, 24, 230], R1: [10, 120, 500, 40], R2: [20, 120, 1000, 60], I: [0.8, 0.1, 0.016, 2.3] };
function zufall(): Reihe4 {
  const r = { U: [] as number[], R1: [] as number[], R2: [] as number[], I: [] as number[] };
  const zeile = (U: number, R1: number, R2: number) => { r.U.push(U); r.R1.push(R1); r.R2.push(R2); r.I.push(U / (R1 + R2)); };
  zeile(pick([12, 24]), pick([10, 20, 30]), pick([30, 50, 90]));
  const [R1b, Rb] = pick([[80, 240], [100, 240], [40, 120], [200, 480]]);
  zeile(24, R1b, Rb - R1b);
  const [R1c, R2c] = pick([[500, 1000], [200, 1000], [400, 2000], [1000, 2000], [800, 1600]]);
  zeile(24, R1c, R2c);
  const [R1d, R2d, Id] = pick([[40, 60, 2.3], [30, 70, 1.2], [15, 45, 0.4], [100, 120, 0.5]]);
  zeile(Id * (R1d + R2d), R1d, R2d);
  return r;
}
const iTxt = (i: number) => (i < 0.1 ? `${fmt(i * 1000)} mA` : `${fmt(i)} A`);
const rTxt = (r: number) => (r >= 1000 ? `${fmt(r / 1000)} kΩ` : `${fmt(r)} Ω`);

/** Zahl mit 3 gültigen Ziffern, auch für kleine Ströme in A (0,016 statt 0,02). */
const g3 = (x: number) => (x === 0 ? '0' : fmt(x, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x))))));

export const AUFGABEN_RB: Task[] = sauber([
  task({
    id: 'r23', karte: 'ersatz', stufe: 2, familie: 'rechnen', src: RB + '267, Simulationsaufgabe 2',
    title: 'Versuchsreihe Reihenschaltung: Tabelle ergänzen',
    gen: erst(BUCH, zufall),
    draw: (p) => versuchsTabelle(['U', 'R1', 'R2', 'I'], [0, 1, 2, 3].map((i) => [
      i === 3 ? '?' : `${fmt(p.U[i])} V`, i === 2 ? '?' : rTxt(p.R1[i]), i === 1 ? '?' : rTxt(p.R2[i]), i === 0 ? '?' : iTxt(p.I[i]),
    ]), 'Versuchsreihe Reihenschaltung'),
    text: () => `Zwei Widerstände R1 und R2 liegen in Reihe. In jeder Zeile der Versuchsreihe fehlt ein Wert. Berechne ihn. 1 kΩ = 1000 Ω, 1 mA = 0,001 A.`,
    asks: (p) => [
      { k: 'Zeile 1: I', unit: 'A', v: p.I[0] },
      { k: 'Zeile 2: R2', unit: 'Ω', v: p.R2[1] },
      { k: 'Zeile 3: R1', unit: 'Ω', v: p.R1[2] },
      { k: 'Zeile 4: U', unit: 'V', v: p.U[3] },
    ],
    fehler: (p) => [
      { ask: 0, v: p.U[0] / p.R1[0] + p.U[0] / p.R2[0], msg: 'Das wäre parallel. In Reihe zuerst R = R1 + R2, dann I = U : R.' },
      { ask: 1, v: p.U[1] / p.I[1], msg: 'Das ist der Gesamtwiderstand R. Zieh noch R1 ab: R2 = R − R1.' },
      { ask: 2, v: p.U[2] / p.I[2], msg: 'Das ist der Gesamtwiderstand R. Zieh noch R2 ab: R1 = R − R2.' },
      { ask: 2, v: p.U[2] / (p.I[2] * 1000) - p.R2[2], msg: 'Rechne mA zuerst in A um.' },
      { ask: 3, v: p.I[3] * p.R1[3], msg: 'Das ist nur die Teilspannung U1. U = I · (R1 + R2).' },
    ],
    tipps: () => ['In Reihe: R = R1 + R2 und I ist überall gleich.', 'Zuerst R = U : I oder R = R1 + R2, je nachdem was bekannt ist.', 'Fehlt ein Teilwiderstand: R2 = R − R1.'],
    loesung: (p) => {
      const R = (i: number) => p.R1[i] + p.R2[i];
      return [
        `Zeile 1: ${eq(`R = ${fmt(p.R1[0])} Ω + ${fmt(p.R2[0])} Ω = ${fmt(R(0))} Ω`)}, ${eq(`${m('I')} = ${l('U')} : R = ${fmt(p.U[0])} V : ${fmt(R(0))} Ω = ${m(g3(p.I[0]) + ' A')}`)}`,
        `Zeile 2: ${eq(`R = ${l('U')} : ${m('I')} = ${fmt(p.U[1])} V : ${g3(p.I[1])} A = ${fmt(R(1))} Ω`)}, ${eq(`R2 = R − R1 = ${fmt(R(1))} Ω − ${fmt(p.R1[1])} Ω = ${fmt(p.R2[1])} Ω`)}`,
        `Zeile 3: ${eq(`R = ${fmt(p.U[2])} V : ${g3(p.I[2])} A = ${fmt(R(2))} Ω`)}, ${eq(`R1 = R − R2 = ${fmt(R(2))} Ω − ${fmt(p.R2[2])} Ω = ${fmt(p.R1[2])} Ω`)}`,
        `Zeile 4: ${eq(`${l('U')} = ${m('I')} · (R1 + R2) = ${g3(p.I[3])} A · ${fmt(R(3))} Ω = ${l(fmt(p.U[3]) + ' V')}`)}`,
      ];
    },
  }),

  task({
    id: 'r24', karte: 'vorwid', stufe: 2, familie: 'rechnen', src: RB + '293, Vertiefung 3 (Prüfungsstil)',
    title: 'Kontrolllampe mit Vorwiderstand an 12 V',
    gen: erst({ UL: 4, IL: 20, U: 12, o: ord(4, 4) }, () => ({ ...pick([{ UL: 4, IL: 20 }, { UL: 6, IL: 50 }, { UL: 3.2, IL: 20 }, { UL: 2, IL: 25 }]), U: pick([12, 24]), o: ord(4, 4) })),
    draw: (p) => reihe([{ name: 'Rv', u: 'U_Rv = ?' }, { name: 'H1', typ: 'lampe', wert: `${fmt(p.UL)} V / ${p.IL} mA`, u: `U_L = ${fmt(p.UL)} V` }], { U: `U = ${p.U} V`, I: `I = ${p.IL} mA`, gross: true }),
    text: (p) => `Eine Kontrolllampe ist für ${fmt(p.UL)} V ausgelegt und nimmt dabei ${m(p.IL + ' mA')} auf. Sie soll an ${l(p.U + ' V')} Gleichspannung. Dafür schaltest du einen Vorwiderstand Rv vor. a) Wie heisst diese Anordnung? b) Was gilt für Strom und Spannung? c) Wie gross muss Rv sein?`,
    asks: (p) => [
      W('a) Anordnung', p.o[0], 'Reihenschaltung', [
        ['Parallelschaltung', 'Bei der Parallelschaltung läge an der Lampe die volle Spannung. Der Vorwiderstand muss Spannung übernehmen.'],
        ['Gemischte Schaltung', 'Gemischt heisst: Reihe und parallel zusammen. Hier liegen nur zwei Bauteile hintereinander.'],
        ['Brückenschaltung', 'Eine Brücke hat zwei Zweige mit einer Querverbindung. Hier gibt es nur einen Stromweg.'],
      ]),
      W('b) Gesetze', p.o[1], 'Strom überall gleich, Spannungen addieren sich', [
        ['Spannung überall gleich, Ströme addieren sich', 'Das gilt für die Parallelschaltung.'],
        ['Strom überall gleich, Spannung überall gleich', 'Dann bräuchte es keinen Vorwiderstand. Die Spannung teilt sich auf.'],
        ['Ströme addieren sich, Spannungen addieren sich', 'Ohne Verzweigung kann sich der Strom nicht aufteilen.'],
      ]),
      { k: 'c) Rv', unit: 'Ω', v: (p.U - p.UL) / (p.IL / 1000) },
    ],
    fehler: (p) => [
      { ask: 2, v: p.U / (p.IL / 1000), msg: 'Das ist der Gesamtwiderstand. Am Vorwiderstand liegt nur U − U_L.' },
      { ask: 2, v: p.UL / (p.IL / 1000), msg: 'Das ist der Widerstand der Lampe. Gesucht ist Rv.' },
      { ask: 2, v: (p.U - p.UL) / p.IL, msg: 'Rechne mA in A um: 1 mA = 0,001 A.' },
    ],
    tipps: () => ['Durch Rv und Lampe fliesst derselbe Strom.', 'Rv übernimmt den Rest der Spannung: U_Rv = U − U_L.', 'Rv = U_Rv : I, Strom in A.'],
    loesung: (p) => {
      const Uv = p.U - p.UL, Rv = Uv / (p.IL / 1000);
      return [
        'a) Vorwiderstand und Lampe liegen hintereinander: Reihenschaltung.',
        'b) Der Strom ist überall gleich: I = I1 = I2. Die Teilspannungen ergeben zusammen die Gesamtspannung: U = U1 + U2.',
        `c) <b>geg.:</b> U = ${p.U} V, U_L = ${fmt(p.UL)} V, I = ${p.IL} mA = ${g3(p.IL / 1000)} A · <b>ges.:</b> Rv`,
        `${eq(`${f('U_Rv')} = ${l('U')} − U_L = ${p.U} V − ${fmt(p.UL)} V = ${f(fmt(Uv) + ' V')}`)}`,
        `${eq(`Rv = ${f('U_Rv')} : ${m('I')} = ${fmt(Uv)} V : ${g3(p.IL / 1000)} A = ${fmt(Rv)} Ω`)}`,
      ];
    },
  }),
]);
