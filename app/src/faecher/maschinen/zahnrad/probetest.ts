// Probetest «Angewandte Fachkenntnisse»: eine Baugruppe, mehrere Teilfragen. Fragearten nach den Projekten in
// Machine World Kap. 5. Eigene Baugruppe, eigene Werte, eigenes Bild.
import { task, type Task } from '../../../core/types';
import { C, blatt, el, line, txt, zahnrad } from '../../../core/draw/svg';
import { eq, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../hilfe';

const SRC = 'Probetest «Angewandte Fachkenntnisse» (Stil der Projekte in Machine World)';

/** Umfangsgeschwindigkeit in m/s aus Durchmesser in mm und Drehzahl in 1/min. */
export const umfang = (d: number, n: number) => (Math.PI * d * n) / 60000;
export const kopfkreis = (m: number, z: number) => m * (z + 2);

export function ventilator(o: { z1: number; D: number; m: number }): SVGSVGElement {
  const s = blatt(400, 'Ventilator mit Zahnradstufe: kleines Ritzel am Motor, grosses Rad an der Flügelwelle'), x = 210, y = 200, R = 74, r1 = 19;
  for (let i = 0; i < 4; i++) {
    const a = 45 + i * 90;
    s.append(el('path', { d: `M${x - 13},${y} C${x - 34},${y - 90} ${x - 26},${y - 150} ${x},${y - 166} C${x + 26},${y - 150} ${x + 16},${y - 80} ${x + 13},${y} Z`, fill: '#e6ebf1', stroke: C.GRAU, 'stroke-width': 1.6, transform: `rotate(${a} ${x} ${y})` }));
  }
  s.append(el('circle', { cx: x, cy: y, r: 167, fill: 'none', stroke: C.L, 'stroke-width': 1.2, 'stroke-dasharray': '10 5' }));
  zahnrad(s, x, y, R, 46, { zahnAn: 0, h: 8 });
  zahnrad(s, x + R + r1, y, r1, 12, { lueckeAn: Math.PI, h: 8, nabe: false, fill: '#f3d98b' });
  line(s, x + R + r1 + 6, y - 10, 420, 120); txt(s, 426, 112, `Ritzel z_1 = ${o.z1}`, { 'font-size': 20 }); txt(s, 426, 138, '(Motor)', { 'font-size': 20 });
  line(s, x + 40, y + 46, 420, 262); txt(s, 426, 262, 'Rad z_2 = ?', { 'font-size': 20 }); txt(s, 426, 288, '(Flügelwelle)', { 'font-size': 20 });
  line(s, x + 118, y - 118, 420, 46); txt(s, 426, 52, `Flügel ⌀${o.D} mm`, { 'font-size': 20, fill: C.L });
  txt(s, 426, 356, `Modul m = ${fmt(o.m)} mm`, { 'font-size': 20, fill: C.L });
  return s;
}

export const PROBETEST: Task[] = sauber([
  task({
    id: 'z46', karte: 'paar', stufe: 3, familie: 'kette', src: SRC,
    title: 'Ventilator: vom Ritzel bis zur Flügelspitze',
    gen: () => ({ z1: pick([12, 14, 15, 16, 18]), i: pick([3.6, 4.2, 4.7, 5.3, 6.4]), m: pick([1, 1.5, 2]), n1: pick([1450, 2850, 3600, 4800]), D: pick([400, 500, 630]), o: ord(4) }),
    draw: (p) => ventilator(p),
    text: (p) => `Ein Motor mit ${v(`n_1 = ${fmt(p.n1)} min⁻¹`)} treibt über eine Zahnradstufe einen Ventilator. Die Übersetzung soll möglichst nahe bei i = ${fmt(p.i)} liegen. a) Wie viele Zähne hat das grosse Rad? b) Wie gross ist sein Kopfkreis d_a2? c) Wie schnell dreht der Ventilator mit dieser Zähnezahl? d) Welche Geschwindigkeit hat die Flügelspitze? e) Das Ritzel ist aus Stahl, das grosse Rad aus Kunststoff (POM). Warum?`,
    asks: (p) => {
      const z2 = Math.round(p.i * p.z1), n2 = (p.n1 * p.z1) / z2;
      return [
        { k: 'a) z_2', unit: '', v: z2, exakt: true }, { k: 'b) d_a2', unit: 'mm', v: kopfkreis(p.m, z2) }, { k: 'c) n_2', unit: 'min⁻¹', v: n2 }, { k: 'd) v', unit: 'm/s', v: umfang(p.D, n2) },
        W('e) Werkstoffe', p.o[0], 'Die Ritzelzähne greifen öfter ein. Das Kunststoffrad läuft leise und ist leicht.', [
          ['Die Ritzelzähne greifen seltener ein. Das Kunststoffrad läuft leise und ist leicht.', 'Das Ritzel dreht schneller. Jeder Zahn greift öfter ein.'],
          ['Das Ritzel hat den grösseren Modul. Das Kunststoffrad gleicht den Unterschied aus.', 'Beide Räder müssen den gleichen Modul haben.'],
          ['Das Ritzel muss warm werden können. Das Kunststoffrad leitet die Wärme gut ab.', 'Kunststoff leitet Wärme schlecht.'],
        ]),
      ];
    },
    fehler: (p) => {
      const z2 = Math.round(p.i * p.z1), n2 = (p.n1 * p.z1) / z2;
      return [
        { ask: 1, v: p.m * z2, msg: 'Das ist der Teilkreis d. Aussen gilt d_a = m · (z + 2).' },
        { ask: 2, v: (p.n1 * z2) / p.z1, msg: 'Das grosse Rad dreht langsamer, nicht schneller.' },
        { ask: 3, v: umfang(p.D, p.n1), msg: 'An der Flügelwelle gilt n_2, nicht die Motordrehzahl.' },
        { ask: 3, v: umfang(2 * p.D, n2), msg: 'v = π · d · n. Der Durchmesser wird nicht verdoppelt.' },
      ];
    },
    tipps: () => ['z_2 = i · z_1, auf eine ganze Zahl runden.', 'd_a = m · (z + 2). n_2 = n_1 · z_1 : z_2.', 'v = π · d · n_2. d in Metern, n in Umdrehungen pro Sekunde.'],
    loesung: (p) => {
      const z2 = Math.round(p.i * p.z1), n2 = (p.n1 * p.z1) / z2;
      return [
        `a) ${eq(`z_2 = i · z_1 = ${fmt(p.i)} · ${p.z1} = ${fmt(p.i * p.z1, 1)}`)} → z_2 = ${z2}. Wirklich ist ${eq(`i = ${z2} : ${p.z1} = ${fmt(z2 / p.z1, 3)}`)}`,
        `b) ${eq(`${l('d_a2')} = m · (z_2 + 2) = ${fmt(p.m)} mm · ${z2 + 2} = ${fmt(kopfkreis(p.m, z2))} mm`)}`,
        `c) ${eq(`${v('n_2')} = ${v('n_1')} · z_1 : z_2 = ${fmt(p.n1)} min⁻¹ · ${p.z1} : ${z2} = ${fmt(n2, 1)} min⁻¹`)}`,
        `d) ${eq(`${v('v')} = π · ${l('d')} · ${v('n_2')} = π · ${fmt(p.D / 1000)} m · ${fmt(n2, 1)} : 60 s = ${fmt(umfang(p.D, n2), 2)} m/s`)}`,
        'e) Das Ritzel dreht schneller, seine Zähne verschleissen mehr: harter Werkstoff. POM oder PA laufen leise und brauchen wenig Schmierung.',
      ];
    },
  }),
]);
