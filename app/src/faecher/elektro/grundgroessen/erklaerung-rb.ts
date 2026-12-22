// Bild-Erklärungen g35 bis g39 (Aufgaben in aufgaben-rb.ts), Schritt für Schritt wie an der Prüfung.
import type { SchrittMap } from '../../../core/erklaerung';
import { dazu, gegGes, hebe, type Bild } from '../../../core/schritte';
import { C, line, ref, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { reihe } from '../reihenschaltung/bilder';
import * as B from './bilder';
import { EF, gross, nz, rz, zeileV, type Zeile } from './erklaerung-hilfe';

const fett = { 'font-weight': 600 };
const g3 = (x: number) => (x === 0 ? '0' : fmt(x, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x))))));
const iTxt = (i: number) => (i < 0.1 ? `${fmt(i * 1000)} mA` : `${fmt(i)} A`);
const rTxt = (r: number) => (r >= 1000 ? `${fmt(r / 1000)} kΩ` : `${fmt(r)} Ω`);

const GERAET = [
  { kurz: 'Messschieber', art: 'Knopfzelle', i: '0,1 A', wo: 'Er hat nur eine kleine Batterie und eine kleine Anzeige.' },
  { kurz: 'Glühlampe', art: 'nur Licht', i: '0,5 A', wo: 'Sie braucht mehr als ein Batteriegerät, aber viel weniger als eine Maschine.' },
  { kurz: 'Motor 10 kW', art: 'Maschine', i: '18 A', wo: 'Er treibt eine Maschine an. 10 kW sind 10\'000 W, also hundertmal mehr als eine Lampe.' },
  { kurz: 'Schweisstrafo', art: 'schmilzt Stahl', i: '300 A', wo: 'Der Lichtbogen muss Stahl schmelzen. Dafür braucht es sehr viel Strom.' },
];

export const RB_TEIL: SchrittMap = {
  g35: (p) => {
    const b: Bild = gross(() => B.messkreis({ reiheIst: p.r })), z: Bild = gross(() => B.messkreis({ reiheIst: p.r, zeige: true }));
    const pf = (b0: Bild): Bild => dazu(b0, (s) => line(s, 130, 32, 212, 32, { stroke: C.M, 'stroke-width': 3.4, 'marker-end': ref(s, 'M') }));
    const kurz = (b0: Bild): Bild => dazu(b0, (s) => {
      for (const [x1, y1, x2, y2] of [[384, 80, 526, 80], [530, 84, 530, 106], [530, 154, 530, 176], [526, 180, 388, 180]]) line(s, x1, y1, x2, y2, { stroke: '#c62828', 'stroke-width': 5 });
      txt(s, 420, 70, 'viel Strom', { fill: '#c62828', ...fett, 'font-size': 19 });
    });
    return EF([
      [`Fahr mit dem Finger dem Strom nach. Er kommt vom Plus und muss durch Gerät ${p.r} hindurch. Gerät ${3 - p.r} liegt auf einem Nebenweg.`, pf(b)],
      [`a) Den Strom misst man wie Wasser in einem Rohr: Er muss durch das Messgerät fliessen. Darum ist Gerät ${p.r} der <b>Strommesser (A)</b>.`, hebe(pf(b), String(p.r))],
      ['b) Die Spannung ist ein Unterschied zwischen zwei Punkten. Das Gerät berührt also beide Seiten der Lampe. Es liegt <b>parallel zum Verbraucher</b>.', hebe(z, 'V', 'parallel')],
      ['b) In Reihe wäre der Spannungsmesser falsch. Er hat einen sehr grossen Widerstand und würde den Strom fast ganz sperren.', hebe(z, 'A', 'in Reihe')],
      ['c) Der Strommesser hat fast keinen Widerstand. Parallel zur Lampe nimmt der Strom diesen leichten Weg: <b>Kurzschluss, der Strom fliesst durchs Messgerät</b>.', kurz(b)],
      ['c) Das ist kein Unterbruch, im Gegenteil. Der Strom wird sehr gross. Die Lampe geht aus und die Sicherung im Messgerät brennt durch.', hebe(kurz(b), 'viel Strom', 'Lampe')],
    ]);
  },

  g36: (p) => {
    type Z = (typeof p.z)[number];
    const zelle = (z: Z, da: boolean) => [z.frage === 'U' && !da ? '?' : `${fmt(z.U)} V`, z.frage === 'I' && !da ? '?' : iTxt(z.I), z.frage === 'R' && !da ? '?' : rTxt(z.R)];
    const tab = (fertig: number): Bild => () => B.versuchsTabelle(['Spannung U', 'Strom I', 'Widerstand R'], p.z.map((z: Z, i: number) => zelle(z, i < fertig)));
    const schritte = p.z.map((z: Z, i: number): Zeile => {
      const bild = zeileV(tab(i + 1), i), n = `Zeile ${i + 1}: `;
      if (z.frage === 'R') {
        const um = z.I < 0.1 ? `Zuerst ${iTxt(z.I)} : 1000 = ${g3(z.I)} A. ` : 'U und I sind bekannt. ';
        return [`${n}${um}R = U : I = ${fmt(z.U)} V : ${g3(z.I)} A = ${fmt(z.R)} Ω`, rz(bild, `R = ${fmt(z.U)} V : ${g3(z.I)} A = ${fmt(z.R)} Ω`)];
      }
      if (z.frage === 'I') return [`${n}Jetzt fehlt der Strom. I = U : R = ${fmt(z.U)} V : ${fmt(z.R)} Ω = ${g3(z.I)} A`, rz(bild, `I = ${fmt(z.U)} V : ${fmt(z.R)} Ω = ${g3(z.I)} A`)];
      const um = [z.R >= 1000 ? `${rTxt(z.R)} = ${fmt(z.R)} Ω` : '', z.I < 0.1 ? `${iTxt(z.I)} = ${g3(z.I)} A` : ''].filter(Boolean).join(' und ');
      return [`${n}Jetzt fehlt die Spannung. ${um ? `Zuerst umrechnen: ${um}. ` : ''}U = R · I = ${fmt(z.R)} Ω · ${g3(z.I)} A = ${fmt(z.U)} V`, rz(bild, `U = ${fmt(z.R)} Ω · ${g3(z.I)} A = ${fmt(z.U)} V`)];
    });
    const z2 = p.z[1] as Z;
    return EF([
      [gegGes('in jeder Zeile zwei Werte', 'in jeder Zeile der dritte Wert'), tab(0)],
      ['Es ist immer dieselbe Formel, nur umgestellt. Frag dich pro Zeile: Welcher Wert fehlt? Danach wählst du die Form.', nz(hebe(tab(0), '?'), 'I = U : R  |  U = R · I  |  R = U : I')],
      ...schritte,
      [`Kontrolle: Setz einen Wert zurück ein. Zeile 2: U = R · I = ${fmt(z2.R)} Ω · ${g3(z2.I)} A = ${fmt(z2.U)} V. Das steht auch in der Tabelle.`, nz(zeileV(tab(4), 1), `${fmt(z2.R)} Ω · ${g3(z2.I)} A = ${fmt(z2.U)} V`)],
    ]);
  },

  g37: (p) => {
    const b: Bild = () => B.rlSchaubild(p.k), P: Bild = () => B.rlSchaubild(p.k, { punkt: p.L });
    const R = fmt(p.k * p.L), A = fmt(1.37 / p.k), hoch: Bild = dazu(b, (s) => { const x = 80 + (p.L / 5) * 450; line(s, x, 290, x, 290 - ((p.k * p.L) / 3) * 240, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') }); });
    const L2 = p.L === 2 ? 4 : 2;
    return EF([
      [gegGes(`l = ${fmt(p.L)} m, ρ = 1,37 Ω · mm²/m, Schaubild`, 'a) R, b) A'), b],
      [`a) Such unten die Länge ${fmt(p.L)} m. Geh senkrecht hoch bis zur Linie.`, hebe(hoch, 'l in m')],
      [`a) Von dort waagrecht nach links zur R-Achse. Du liest R = ${R} Ω ab.`, rz(hebe(P, 'R in Ω'), `R = ${R} Ω`)],
      ['b) Umstellen: In R = ρ · l : A steht A unten. Tausche A und R. Dann steht A allein.', nz(P, 'R = ρ · l : A', 'A = ρ · l : R')],
      [`b) Einsetzen: A = 1,37 Ω · mm²/m · ${fmt(p.L)} m : ${R} Ω = ${A} mm²`, rz(P, `A = 1,37 Ω · mm²/m · ${fmt(p.L)} m : ${R} Ω`, `A = ${A} mm²`)],
      [`Kontrolle mit einem zweiten Punkt: Bei ${L2} m sind es ${fmt(p.k * L2)} Ω. A = 1,37 · ${L2} : ${fmt(p.k * L2)} = ${A} mm². Der Draht ist überall gleich dick, passt.`, nz(() => B.rlSchaubild(p.k, { punkt: L2 }), `bei ${L2} m: R = ${fmt(p.k * L2)} Ω`)],
    ]);
  },

  g38: (p) => {
    const R = p.U / (p.I / 1000), I = (p.F / R) * 1000, r = fmt(R), i = fmt(I), x = fmt(p.F / p.U);
    const b = (U: number, wert: string, It: string): Bild => gross(() => reihe([{ name: 'K1', typ: 'spule', wert }], { U: `U = ${U} V`, I: It, titel: 'Relaisspule am Netzgerät', gross: true }));
    return EF([
      [gegGes(`Relais ${p.U} V / ${p.I} mA, falsche Spannung ${p.F} V`, 'a) R, b) I bei der falschen Spannung, c) Folge'), b(p.F, `${p.U} V / ${p.I} mA`, 'I = ?')],
      [`Die Aufschrift gehört zusammen: Bei ${p.U} V fliessen genau ${p.I} mA. Aus diesem Paar findest du den Widerstand der Spule.`, hebe(b(p.U, `${p.U} V / ${p.I} mA`, `I = ${p.I} mA`), `U = ${p.U} V`, `I = ${p.I} mA`)],
      [`Einheiten: Strom in A. I = ${p.I} mA : 1000 = ${g3(p.I / 1000)} A`, nz(b(p.U, 'R = ?', `I = ${g3(p.I / 1000)} A`), `${p.I} mA = ${g3(p.I / 1000)} A`)],
      [`a) R = U : I = ${p.U} V : ${g3(p.I / 1000)} A = ${r} Ω`, rz(b(p.U, `R = ${r} Ω`, `I = ${g3(p.I / 1000)} A`), `R = ${p.U} V : ${g3(p.I / 1000)} A = ${r} Ω`)],
      ['b) Jetzt liegt die falsche Spannung an. Der Draht in der Spule ist noch derselbe. Also bleibt R gleich, und der Strom ändert sich.', hebe(b(p.F, `R = ${r} Ω`, 'I = ?'), `U = ${p.F} V`, `R = ${r} Ω`)],
      [`b) I = U : R = ${p.F} V : ${r} Ω = ${g3(I / 1000)} A = ${i} mA`, rz(b(p.F, `R = ${r} Ω`, `I = ${i} mA`), `I = ${p.F} V : ${r} Ω = ${g3(I / 1000)} A`, `I = ${i} mA`)],
      [`Kontrolle: Die Spannung ist ${x}-mal so gross. Dann muss auch der Strom ${x}-mal so gross sein: ${p.I} mA · ${x} = ${i} mA. Passt.`, nz(b(p.F, `R = ${r} Ω`, `I = ${i} mA`), `${p.I} mA · ${x} = ${i} mA`)],
      ['c) Der Widerstand begrenzt den Strom also nicht auf den alten Wert. Mehr Strom heisst mehr Wärme. <b>Die Spule wird zu heiss und kann durchbrennen.</b>', hebe(b(p.F, 'zu heiss!', `I = ${i} mA`), 'zu heiss!')],
    ]);
  },

  g39: (p) => {
    const v = p.v as number, G = GERAET[v], n = v === 0 ? 1 : v === 3 ? 2 : v + (v === 1 ? -1 : 1);
    const tab = (zeig: (i: number) => boolean): Bild => () => B.versuchsTabelle(['Verbraucher', 'Aufgabe', 'Strom'], GERAET.map((g, i) => [g.kurz, g.art, zeig(i) ? g.i : '?']), 'Verbraucher nach Strom geordnet');
    return EF([
      ['Du musst nicht rechnen, nur vergleichen. Frag dich: Wie viel Arbeit leistet das Gerät? Viel Leistung heisst viel Strom.', () => B.kreis({ last: G.kurz, titel: 'Verbraucher im Stromkreis' })],
      ['Ordne die Geräte von schwach nach stark. Oben steht das Batteriegerät, unten das Schweissen.', tab(() => false)],
      [`${G.kurz}: ${G.wo}`, zeileV(tab(() => false), v)],
      [`Die vier Ströme ordnest du genauso von klein nach gross. Zu diesem Gerät passt <b>${G.i}</b>.`, zeileV(tab((i) => i === v), v)],
      [`Der nächste Wert ${GERAET[n].i} gehört zu: ${GERAET[n].kurz}. Merke dir die Grössenordnung, nicht jede Zahl. Warnung: Schon 50 mA durch den Körper sind lebensgefährlich.`, zeileV(tab(() => true), n)],
    ]);
  },
};
