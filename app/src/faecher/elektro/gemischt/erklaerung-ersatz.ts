// Bild-Erklärung im Prüfungsstil: Ersatzwiderstand (gm4, gm6–gm8, gm28, gm31).
import type { SchrittMap } from '../../../core/erklaerung';
import { gegGes, hebe } from '../../../core/schritte';
import { eq } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { EF, nz, om, plan, rz, zus, type Zeile } from './erklaerung-hilfe';
import { P, R, S, par, vereinfache, type El } from './netz';

export const ERSATZ: SchrittMap = {
  gm4: (p) => {
    const r34 = p.c + p.e, n = P(R('R_2', p.b), S(R('R_3', p.c), R('R_4', p.e))), v = vereinfache(n);
    const b2 = S(R('R_3', p.c2), R('R_4', undefined, { w: '?' }));
    const r4 = p.r34 - p.c2;
    return EF([
      [gegGes(`a) R_3 = ${om(p.c)}, R_4 = ${om(p.e)}. b) R_3 = ${om(p.c2)}, R_34 = ${om(p.r34)}. c) R_2 = ${om(p.b)}`, 'a) R_34, b) R_4, c) R_234'), plan(n)],
      ['a) Schau auf den unteren Zweig. Zwischen R_3 und R_4 ist kein Knoten. Der Strom kann nirgends weg. Also liegen beide <b>in Reihe</b>.', plan(v[0].vorher)],
      [`a) In Reihe zählst du zusammen: ${eq(`R_34 = R_3 + R_4 = ${om(p.c)} + ${om(p.e)} = ${om(r34)}`)}`, rz(plan(v[0].nachher), 'R_34 = R_3 + R_4', `R_34 = ${om(p.c)} + ${om(p.e)} = ${om(r34)}`)],
      ['b) Jetzt andere Werte, aber derselbe Zweig. Die Summe ist bekannt, ein Teil fehlt. Zieh den bekannten Teil auf beiden Seiten ab.', hebe(plan(b2), '?')],
      [`b) ${eq(`R_4 = R_34 − R_3 = ${om(p.r34)} − ${om(p.c2)} = ${om(r4)}`)}. Kontrolle: ${om(p.c2)} + ${om(r4)} = ${om(p.r34)}.`, rz(plan(S(R('R_3', p.c2), R('R_4', r4))), 'R_4 = R_34 − R_3', `R_4 = ${om(p.r34)} − ${om(p.c2)} = ${om(r4)}`)],
      ['c) Zurück zu den Werten von a). R_34 und R_2 hängen links und rechts an denselben zwei Knoten. Das ist <b>parallel</b>.', plan(v[1].vorher)],
      [`c) Zwei parallele: Produkt durch Summe. ${eq(`R_234 = R_2 · R_34 : (R_2 + R_34) = ${om(p.b)} · ${om(r34)} : ${om(p.b + r34)} = ${om(par(p.b, r34))}`)}`, rz(plan(R('R_234', par(p.b, r34), { typ: 'ersatz' })), 'R_234 = R_2 · R_34 : (R_2 + R_34)', `= ${om(p.b)} · ${om(r34)} : ${om(p.b + r34)} = ${om(par(p.b, r34))}`)],
      [`Kontrolle: Parallel wird es immer kleiner. ${om(par(p.b, r34))} ist kleiner als ${om(p.b)} und kleiner als ${om(r34)}. Passt.`, plan(v[1].vorher)],
    ]);
  },

  gm6: (p) => {
    const x = (n: string) => R(n, p.r), r = p.r;
    const n = [P(S(x('R_1'), x('R_2')), S(x('R_3'), x('R_4'))), S(x('R_1'), P(x('R_2'), x('R_3'))), S(P(x('R_1'), x('R_2')), P(x('R_3'), x('R_4'))), P(x('R_1'), S(x('R_2'), x('R_3')))][p.typ] as El;
    const v = vereinfache(n);
    const R0 = r * [1, 1.5, 1, 2 / 3][p.typ];
    const kopf: Zeile[] = [
      [gegGes(`alle Widerstände gleich gross: ${om(r)}`, 'R im Kopf'), plan(n)],
      [`Zwei Regeln genügen. Zwei gleiche in Reihe: das Doppelte, also ${om(2 * r)}. Zwei gleiche parallel: die Hälfte, also ${om(r / 2)}.`, plan(n)],
    ];
    const T: (() => Zeile[])[] = [
      () => [
        ['Beginne innen. Im oberen Zweig liegen R_1 und R_2 hintereinander, ohne Knoten dazwischen: in Reihe.', plan(v[0].vorher)],
        [`Das Doppelte: ${eq(`R_12 = 2 · ${om(r)} = ${om(2 * r)}`)}. Der untere Zweig ist gleich gebaut: ${eq(`R_34 = ${om(2 * r)}`)}.`, rz(plan(v[1].nachher), `R_12 = R_34 = 2 · ${om(r)} = ${om(2 * r)}`)],
        [`Jetzt sind zwei gleiche Zweige parallel. Also die Hälfte: ${eq(`R = ${om(2 * r)} : 2 = ${om(r)}`)}`, rz(plan(v[2].nachher), `R = ${om(2 * r)} : 2 = ${om(r)}`)],
      ],
      () => [
        ['Beginne bei der Gruppe rechts. R_2 und R_3 hängen an denselben zwei Knoten: parallel.', plan(v[0].vorher)],
        [`Die Hälfte: ${eq(`R_23 = ${om(r)} : 2 = ${om(r / 2)}`)}`, rz(plan(v[0].nachher), `R_23 = ${om(r)} : 2 = ${om(r / 2)}`)],
        ['R_1 liegt in der Zuleitung. Nach ihm kommt nur noch R_23. Jetzt ist es eine einfache Reihe.', plan(v[1].vorher)],
        [`Zusammenzählen: ${eq(`R = ${om(r)} + ${om(r / 2)} = ${om(R0)}`)}`, rz(plan(v[1].nachher), `R = ${om(r)} + ${om(r / 2)} = ${om(R0)}`)],
      ],
      () => [
        ['Zuerst die linke Gruppe. R_1 und R_2 hängen an denselben zwei Knoten: parallel.', plan(v[0].vorher)],
        [`Die Hälfte: ${eq(`R_12 = ${om(r)} : 2 = ${om(r / 2)}`)}. Die rechte Gruppe ist gleich: ${eq(`R_34 = ${om(r / 2)}`)}.`, rz(plan(v[1].nachher), `R_12 = R_34 = ${om(r)} : 2 = ${om(r / 2)}`)],
        [`Beide Gruppen liegen hintereinander, also in Reihe. Zwei Hälften geben ein Ganzes: ${eq(`R = ${om(r / 2)} + ${om(r / 2)} = ${om(r)}`)}`, rz(plan(v[2].nachher), `R = ${om(r / 2)} + ${om(r / 2)} = ${om(r)}`)],
      ],
      () => [
        ['Beginne im unteren Zweig. R_2 und R_3 liegen ohne Knoten hintereinander: in Reihe.', plan(v[0].vorher)],
        [`Das Doppelte: ${eq(`R_23 = 2 · ${om(r)} = ${om(2 * r)}`)}`, rz(plan(v[0].nachher), `R_23 = 2 · ${om(r)} = ${om(2 * r)}`)],
        ['R_1 und R_23 sind parallel, aber nicht gleich gross. Hier gilt «die Hälfte» nicht. Denk in Teilen: R mal 2R durch 3R gibt zwei Drittel von R.', plan(v[1].vorher)],
        [`${eq(`R = 2/3 · ${om(r)} = ${om(R0)}`)}. Mit der Formel: ${om(r)} · ${om(2 * r)} : ${om(3 * r)} = ${om(R0)}.`, rz(plan(v[1].nachher), `R = 2/3 · ${om(r)} = ${om(R0)}`)],
      ],
    ];
    const kon = [
      `Kontrolle: R muss kleiner sein als ein Zweig (${om(2 * r)}). ${om(r)} passt.`,
      `Kontrolle: R muss grösser sein als R_1 (${om(r)}), aber kleiner als alle drei in Reihe (${om(3 * r)}). ${om(R0)} passt.`,
      `Kontrolle: Jede Gruppe ist kleiner als ${om(r)}. Zwei davon in Reihe geben ${om(r)}. Passt.`,
      `Kontrolle: R muss kleiner sein als der kleinste Zweig (${om(r)}). ${om(R0)} passt.`,
    ][p.typ];
    return EF([...kopf, ...T[p.typ](), [kon, plan(n)]]);
  },

  gm7: (p) => {
    const n = S(R('R_1', p.a), P(R('R_2', p.b), S(R('R_3', p.c), R('R_4', p.e))));
    const mia = S(R('R_1', p.a), R('R_2', p.b), P(R('R_3', p.c), R('R_4', p.e)));
    const rm = p.a + p.b + par(p.c, p.e), R0 = p.a + par(p.b, p.c + p.e);
    return EF([
      [gegGes(`Schaltung mit R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)}, R_4 = ${om(p.e)}. Mia bekommt ${om(rm)}.`, 'der Fehler und das richtige R'), plan(n)],
      ['Übersetze Mias Rechnung in ein Bild. «R_1 + R_2» heisst in Reihe. «R_3 · R_4 : (R_3 + R_4)» heisst parallel. Sie rechnet also <b>diese</b> Schaltung.', plan(mia)],
      ['Vergleiche mit der echten Schaltung. Nach R_1 kommt ein Knoten. Dort teilt sich der Strom auf R_2 und den unteren Zweig. R_2 liegt also nicht in Reihe zu R_1.', hebe(plan(n), 'R_2')],
      ...zus(n, [
        'a) Im unteren Zweig zweigt zwischen R_3 und R_4 nichts ab. Sie liegen <b>in Reihe</b>. Das ist Mias Fehler: Sie nahm sie parallel.',
        'R_34 und R_2 hängen an denselben zwei Knoten. Erst jetzt kommt «Produkt durch Summe».',
        'Übrig bleiben R_1 und R_234 hintereinander. Diese zwei darfst du addieren.',
      ]),
      [`Kontrolle: Die Gruppe muss kleiner sein als R_2. ${om(par(p.b, p.c + p.e))} ist kleiner als ${om(p.b)}. Mit ${om(R0)} liegt R zwischen ${om(p.a)} und ${om(p.a + p.b)}. Mias ${om(rm)} liegen darüber.`, plan(n)],
    ]);
  },

  gm8: (p) => {
    const q = p.R - p.a, x = (p.b * q) / (p.b - q);
    const n = (w: string) => S(R('R_1', p.a), P(R('R_2', p.b), R('R_x', undefined, { w })));
    const zu = (w: string) => S(R('R_1', p.a), R('R_2x', undefined, { typ: 'ersatz', w }));
    const o1 = (z: number) => om(z, 1);
    return EF([
      [gegGes(`R = ${o1(p.R)}, R_1 = ${om(p.a)}, R_2 = ${om(p.b)}`, 'a) R_2x, b) R_x'), plan(n('?'))],
      ['Hier geht es rückwärts: Das Ergebnis R ist bekannt, ein Teil fehlt. Denk dir die Parallelgruppe als <b>einen</b> Widerstand R_2x.', plan(n('?'))],
      ['Dann ist es nur noch eine Reihe: R = R_1 + R_2x. Zieh R_1 auf beiden Seiten ab. Übrig bleibt die Gruppe.', hebe(plan(zu('?')), '?')],
      [`a) ${eq(`R_2x = R − R_1 = ${o1(p.R)} − ${om(p.a)} = ${o1(q)}`)}`, rz(plan(zu(o1(q))), 'R_2x = R − R_1', `R_2x = ${o1(p.R)} − ${om(p.a)} = ${o1(q)}`)],
      [`b) Klapp die Gruppe wieder auf. R_x liegt parallel zu R_2. Abziehen darfst du hier nur die Kehrwerte: ${eq('1 : R_x = 1 : R_2x − 1 : R_2')}.`, hebe(plan(n('?')), 'R_x', '?')],
      [`Umgestellt ist das «Produkt durch <b>Differenz</b>»: ${eq('R_x = R_2 · R_2x : (R_2 − R_2x)')}. Im Nenner steht ${om(p.b)} − ${o1(q)} = ${o1(p.b - q)}.`, nz(plan(n('?')), 'R_x = R_2 · R_2x : (R_2 − R_2x)')],
      [`${eq(`R_x = ${om(p.b)} · ${o1(q)} : ${o1(p.b - q)} = ${om(x)}`)}`, rz(plan(n(om(x))), 'R_x = R_2 · R_2x : (R_2 − R_2x)', `= ${om(p.b)} · ${o1(q)} : ${o1(p.b - q)} = ${om(x)}`)],
      [`Kontrolle vorwärts: ${eq(`${om(p.a)} + ${om(p.b)} · ${om(x)} : ${om(p.b + x)} = ${o1(p.a + par(p.b, x))}`)}. Das ist wieder R.`, plan(S(R('R_1', p.a), P(R('R_2', p.b), R('R_x', x))))],
    ]);
  },

  gm28: (p) => {
    const n = S(R('R_1', p.a), P(R('R_2', p.b), R('R_3', p.c))), r23 = par(p.b, p.c), k = Math.min(p.b, p.c), v = vereinfache(n);
    return EF([
      [gegGes(`R_1 = ${om(p.a)}, R_2 = ${om(p.b)}, R_3 = ${om(p.c)}`, 'a) Bereich für R ohne Rechnen, b) R genau'), plan(n)],
      [`a) Untere Grenze: Durch R_1 muss der ganze Strom. R_1 zählt also immer voll. R ist sicher grösser als ${om(p.a)}.`, hebe(plan(n), 'R_1', om(p.a))],
      [`a) Obere Grenze: Ein zweiter Weg macht es dem Strom leichter. Darum ist die Gruppe kleiner als ihr kleinster Widerstand, hier ${om(k)}.`, hebe(plan(n), 'R_3', om(p.c))],
      [`a) Also liegt R zwischen ${om(p.a)} und ${om(p.a)} + ${om(k)} = ${om(p.a + k)}.`, rz(plan(n), `${om(p.a)} < R < ${om(p.a + k)}`)],
      [`b) Jetzt genau. R_2 und R_3 sind parallel: ${eq(`R_23 = ${om(p.b)} · ${om(p.c)} : ${om(p.b + p.c)} = ${om(r23)}`)}`, rz(plan(v[0].nachher), 'R_23 = R_2 · R_3 : (R_2 + R_3)', `= ${om(p.b)} · ${om(p.c)} : ${om(p.b + p.c)} = ${om(r23)}`)],
      [`b) R_1 kommt in Reihe dazu: ${eq(`R = ${om(p.a)} + ${om(r23)} = ${om(p.a + r23)}`)}`, rz(plan(v[1].nachher), 'R = R_1 + R_23', `R = ${om(p.a)} + ${om(r23)} = ${om(p.a + r23)}`)],
      [`Kontrolle mit der Schätzung: ${om(p.a + r23)} liegt zwischen ${om(p.a)} und ${om(p.a + k)}. So findest du an der Prüfung Tippfehler sofort.`, plan(n)],
    ]);
  },

  gm31: (p) => {
    const [a, b, c] = p.r as [number, number, number];
    const x = [R('R_1', a), R('R_2', b), R('R_3', c)] as const;
    const reihe = S(...x), alle = P(...x), cc = P(S(x[0], x[1]), x[2]), dd = S(x[0], P(x[1], x[2]));
    const rp = par(a, b, c), r12 = a + b, rc = par(r12, c), r23 = par(b, c), rd = a + r23, vc = vereinfache(cc);
    return EF([
      [gegGes(`R_1 = ${om(a)}, R_2 = ${om(b)}, R_3 = ${om(c)}, immer alle drei`, 'a) grösstes R, b) kleinstes R, c) R, d) die passende Schaltung'), plan(reihe)],
      [`a) In Reihe muss der Strom durch jeden Widerstand. So wird R am grössten: ${eq(`R = ${a} Ω + ${b} Ω + ${c} Ω = ${om(a + b + c)}`)}`, rz(plan(reihe), 'R = R_1 + R_2 + R_3', `R = ${a} Ω + ${b} Ω + ${c} Ω = ${om(a + b + c)}`)],
      ['b) Parallel hat der Strom drei Wege gleichzeitig. So wird R am kleinsten. Bei drei Widerständen addierst du die Kehrwerte.', plan(alle)],
      [`b) ${eq(`1 : R = 1 : ${a} Ω + 1 : ${b} Ω + 1 : ${c} Ω = ${fmt(1 / rp, 4)} 1/Ω`)}. Kehrwert nicht vergessen: ${eq(`R = ${om(rp)}`)}`, rz(plan(alle), '1 : R = 1 : R_1 + 1 : R_2 + 1 : R_3', `R = 1 : ${fmt(1 / rp, 4)} 1/Ω = ${om(rp)}`)],
      ['c) Zeichne den Text: R_1 und R_2 in <b>einem</b> Zweig, R_3 im zweiten. Fasse zuerst die Reihe zusammen.', plan(vc[0].vorher)],
      [`c) ${eq(`R_12 = ${a} Ω + ${b} Ω = ${om(r12)}`)}. Dazu liegt R_3 parallel.`, rz(plan(vc[0].nachher), `R_12 = ${a} Ω + ${b} Ω = ${om(r12)}`)],
      [`c) ${eq(`R = R_12 · R_3 : (R_12 + R_3) = ${om(r12)} · ${om(c)} : ${om(r12 + c)} = ${om(rc)}`)}`, rz(plan(vc[1].nachher), 'R = R_12 · R_3 : (R_12 + R_3)', `= ${om(r12)} · ${om(c)} : ${om(r12 + c)} = ${om(rc)}`)],
      [`d) Ziel: ${om(rd)}. Probiere R_1 in der Zuleitung. Dann bleiben ${om(rd)} − ${om(a)} = ${om(rd - a)} für die anderen zwei. Parallel geben sie ${om(b)} · ${om(c)} : ${om(b + c)} = ${om(r23)}. Das passt.`, rz(plan(dd), `R = ${om(a)} + ${om(r23)} = ${om(rd)}`)],
      [`Kontrolle: Alle Ergebnisse müssen zwischen dem kleinsten (${om(rp)}) und dem grössten (${om(a + b + c)}) liegen. ${om(rc)} und ${om(rd)} tun das.`, plan(dd)],
    ]);
  },
};
