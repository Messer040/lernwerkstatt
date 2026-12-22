// eh23: gleichartige Grössen sortieren und zusammenfassen. Abgleich mit dem Arbeitsbuch Physik 2018 (8/5b), 22.12.2026.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { erst } from '../../../core/erst';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { sauber } from '../../maschinen/hilfe';

type Z = [number, string, 'A' | 'm' | 'kg', number]; // Zahl, Einheit, Basis, Faktor
interface P { z: Z[] }
const summe = (z: Z[], b: Z[2]) => +z.filter((x) => x[2] === b).reduce((a, x) => a + x[0] * x[3], 0).toFixed(6);
const EH23 = task<P>({
  id: 'eh23', karte: 'regeln', stufe: 2, familie: 'kette', title: 'Zettelwirtschaft: Was darf man zusammenzählen?', src: 'nach Arbeitsbuch Physik 8/5',
  gen: erst<P>({ z: [[4400, 'mA', 'A', 0.001], [200, 'cm', 'm', 0.01], [4.8, 'A', 'A', 1], [3.7, 'm', 'm', 1], [4.8, 'kg', 'kg', 1], [5000, 'g', 'kg', 0.001], [8, 'm', 'm', 1], [4.4, 'A', 'A', 1], [2200, 'mm', 'm', 0.001]] }, () => ({
    z: mischen<Z>([
      [rng(200, 900, 100), 'mA', 'A', 0.001], [rng(1.5, 6, 0.1), 'A', 'A', 1], [pick([0.002, 0.003, 0.005]), 'kA', 'A', 1000],
      [rng(20, 95, 5), 'cm', 'm', 0.01], [rng(1.2, 4, 0.1), 'm', 'm', 1], [rng(300, 900, 50), 'mm', 'm', 0.001],
      [rng(1.5, 6, 0.1), 'kg', 'kg', 1], [rng(300, 900, 50), 'g', 'kg', 0.001],
    ]),
  })),
  text: (p) => `Auf einem Notizzettel stehen Messwerte durcheinander: <b>${p.z.map((x) => `${fmt(x[0], 3)} ${x[1]}`).join(' · ')}</b>. Sortiere sie. Zähle nur zusammen, was man zusammenzählen darf. Wie gross ist die Summe a) der Stromstärken in A, b) der Längen in m und c) der Massen in kg?`,
  asks: (p) => [{ k: 'a) I', unit: 'A', v: summe(p.z, 'A'), d: 3 }, { k: 'b) l', unit: 'm', v: summe(p.z, 'm'), d: 3 }, { k: 'c) m', unit: 'kg', v: summe(p.z, 'kg'), d: 3 }],
  fehler: (p) => (['A', 'm', 'kg'] as const).map((b, i) => ({ ask: i, v: p.z.filter((x) => x[2] === b).reduce((a, x) => a + x[0], 0), msg: 'Du hast die Zahlen ohne Umrechnen addiert. Zuerst alle in die gleiche Einheit.' })),
  tipps: () => ['Man darf nur gleichartige Grössen addieren: Strom zu Strom, Länge zu Länge, Masse zu Masse.', 'Drei Listen machen. Vorsicht: m allein heisst Meter, vor einer Einheit heisst es Milli (mA).', 'Vor dem Addieren alles in A, m und kg umrechnen.'],
  loesung: (p) => [
    'Formel ohne Zahlen: gleiche Grösse, gleiche Einheit, dann addieren.',
    ...([['a) I', 'A'], ['b) l', 'm'], ['c) m', 'kg']] as const).map(([k, b]) => `${k.slice(0, 3)}${eq(`${k.slice(3)} = ${p.z.filter((x) => x[2] === b).map((x) => `${fmt(x[0] * x[3], 3)} ${b}`).join(' + ')} = <b>${fmt(summe(p.z, b), 3)} ${b}</b>`)}`),
  ],
});
export const ABGLEICH_AP: Task[] = sauber([EH23]);
