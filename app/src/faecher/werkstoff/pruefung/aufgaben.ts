// Aufgaben zum Kapitel «Werkstoffprüfung» (Buchpaket P56, 12.12.2026)
// nach FK S. 397–408 (Wiederholungsfragen), RB S. 114–119 (Beispiele und Aufgaben), TB S. 203–209, NA S. 328–331 und eigene Aufgaben.
// Formelzeichen (Regel A5, 12.12.): TB/RB R (Spannung) und e (Dehnung) als Hauptzeichen, FK σ_z und ε als bisherige Zeichen daneben.
// σ_z zul bleibt für die zulässige Spannung eines Bauteils (Festigkeitslehre, TB S. 42).
import { task, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { buch, pos, wahl } from '../daten';
import { kerb, grad as gradC } from '../bezeichnung/daten';
import * as B from './bilder';
import {
  E_MODUL, GRAD, HV_KRAFT, UMWERTUNG, ZUGPROBEN, bruchdehnung, brinellGueltig, dLelast, dLp02, dLvonF, einschnuerung, fAusGrad, fUmlauf, fehlerTiefe, hAusHrc, hKugel,
  hbw, hm, hrbw, hrc, hv, hvZahl, liesHbw, liesHv, mittel, riemenSpannen, rmAusHb, s0, seilkraft90, sMin, spannung, vs, wBiege, woehlerN, type Kurve, type Woehler,
} from './rechnen';

const FK = 'nach FK';
const RB = 'nach RB';
const TB = 'nach TB';
const FOZ = 'Formel ohne Zahlen:';
const n2 = (x: number) => fmt(x, 2);
const Rp = 'R<sub>p0,2</sub>';

// ---------------------------------------------------------------- Werkstoffe für Zugversuche (eigene Werte, realistisch)
const ZUG_W = [
  { name: 'S235JR', re: [240, 300], rm: [380, 460], a: [26, 32] },
  { name: 'E295', re: [300, 340], rm: [490, 560], a: [20, 25] },
  { name: 'S355J2', re: [360, 420], rm: [500, 600], a: [22, 26] },
  { name: 'C45E (normalgeglüht)', re: [340, 400], rm: [620, 700], a: [16, 20] },
] as const;

/** Zufälliger Zugversuch mit runden Kräften in N und L_u auf 0,1 mm. */
function zugversuch() {
  const w = pick(ZUG_W);
  const pr = pick(ZUGPROBEN.filter((z) => z.d0 >= 6 && z.d0 <= 14));
  const S = s0(pr.d0);
  const Fe = Math.round((rng(w.re[0], w.re[1], 5) * S) / 10) * 10;
  const Fm = Math.round((rng(w.rm[0], w.rm[1], 5) * S) / 10) * 10;
  const Lu = Math.round(pr.L0 * (1 + rng(w.a[0], w.a[1], 1) / 100) * 10) / 10;
  return { w: w.name, d0: pr.d0, L0: pr.L0, Fe, Fm, Lu };
}

/** Eindringtiefe in µm (auf 0,01 gerundet) zu Kraft und gewünschter Martenshärte. */
const hMartens = (p: { F: number; HM: number }) => Math.round(Math.sqrt(p.F / (26.43 * p.HM)) * 1e5) / 100;

export const AUFGABEN: Task[] = [
  // ============================================================ Zugversuch
  task({
    id: 'wp1', karte: 'zug', stufe: 1, familie: 'begruenden', src: `${FK} S. 400, Wiederholung 1`,
    title: 'Was liefert der Zugversuch?',
    gen: () => ({ p: pos() }),
    draw: () => B.zugprobe({ d0: 10, L0: 50, Lu: 63, kraefte: true }),
    text: () => 'Ein Stahl mit ausgeprägter Streckgrenze wird im Zugversuch geprüft. Welche Kennwerte liefert der Versuch?',
    asks: (p) => [wahl('Kennwerte', [
      'Streckgrenze, Zugfestigkeit, Bruchdehnung, Einschnürung',
      'Streckgrenze, Zugfestigkeit, Brinellhärte, Kerbschlagarbeit',
      'Dauerfestigkeit, Zugfestigkeit, Bruchdehnung, Einschnürung',
      'Dehngrenze, Druckfestigkeit, Bruchdehnung, Scherfestigkeit',
    ], [
      '', 'Härte und Kerbschlagarbeit kommen aus eigenen Prüfungen (Eindringen, Pendelschlag).',
      'Die Dauerfestigkeit braucht viele Lastwechsel im Dauerschwingversuch.',
      'Druck- und Scherfestigkeit misst man im Druck- bzw. Scherversuch. Mit Streckgrenze braucht es keine Dehngrenze.',
    ], p.p)],
    tipps: () => ['Der Zugversuch zieht eine Probe langsam bis zum Bruch.', 'Gemessen werden Kraft und Verlängerung.', 'Kennwerte: R_e (oder R_p0,2), R_m, A, Z.'],
    loesung: () => ['Streckgrenze R<sub>e</sub> = F<sub>e</sub> : S<sub>0</sub>, Zugfestigkeit R<sub>m</sub> = F<sub>m</sub> : S<sub>0</sub>, Bruchdehnung A, Brucheinschnürung Z.', 'Dazu der E-Modul aus dem geraden Anfangsteil (Hooke).'],
  }),

  task({
    id: 'wp2', karte: 'zug', stufe: 2, familie: 'rechnen', src: `${RB} S. 115, Beispiel`,
    title: 'Zugversuch auswerten',
    gen: buch({ w: 'S235JR', d0: 8, L0: 40, Fe: 11815, Fm: 22620, Lu: 50.8 }, zugversuch),
    draw: (p) => B.zugprobe({ d0: p.d0, L0: p.L0, Lu: p.Lu }),
    text: (p) => `Eine Rundprobe aus ${p.w} mit ${l(`d_0 = ${p.d0} mm`)} und ${l(`L_0 = ${p.L0} mm`)} wird bis zum Bruch gezogen. Kraft an der Streckgrenze ${f(`F_e = ${fmt(p.Fe)} N`)}, Höchstkraft ${f(`F_m = ${fmt(p.Fm)} N`)}, Messlänge nach dem Bruch ${l(`L_u = ${fmt(p.Lu)} mm`)}. Berechne a) S<sub>0</sub>, b) R<sub>m</sub>, c) R<sub>e</sub>, d) A.`,
    asks: (p) => {
      const S = s0(p.d0);
      return [{ k: 'a) S_0', unit: 'mm²', v: S, d: 2 }, { k: 'b) R_m', unit: 'N/mm²', v: spannung(p.Fm, S), d: 0 }, { k: 'c) R_e', unit: 'N/mm²', v: spannung(p.Fe, S), d: 0 }, { k: 'd) A', unit: '%', v: bruchdehnung(p.L0, p.Lu), d: 1 }];
    },
    fehler: (p) => [
      { ask: 0, v: Math.PI * p.d0 * p.d0, msg: 'Das ist π · d². Die Kreisfläche ist π · d² : 4.' },
      { ask: 3, v: (p.Lu / p.L0) * 100, msg: 'Das ist L_u : L_0 · 100 %. Zuerst die Verlängerung L_u − L_0 bilden.' },
    ],
    tipps: () => ['S_0 = π · d_0² : 4. Spannung = Kraft : Anfangsquerschnitt.', 'R_m = F_m : S_0 und R_e = F_e : S_0 (immer S_0, nicht der Querschnitt nach dem Bruch).', 'A = (L_u − L_0) : L_0 · 100 %'],
    loesung: (p) => {
      const S = s0(p.d0);
      return [`${FOZ} S<sub>0</sub> = π · d<sub>0</sub>² : 4; R<sub>m</sub> = F<sub>m</sub> : S<sub>0</sub>; R<sub>e</sub> = F<sub>e</sub> : S<sub>0</sub>; A = (L<sub>u</sub> − L<sub>0</sub>) : L<sub>0</sub> · 100 %`,
        `a) S<sub>0</sub> = π · (${p.d0} mm)² : 4 = <b>${n2(S)} mm²</b>`,
        `b) R<sub>m</sub> = ${fmt(p.Fm)} N : ${n2(S)} mm² = <b>${fmt(spannung(p.Fm, S), 0)} N/mm²</b>`,
        `c) R<sub>e</sub> = ${fmt(p.Fe)} N : ${n2(S)} mm² = <b>${fmt(spannung(p.Fe, S), 0)} N/mm²</b>`,
        `d) A = (${fmt(p.Lu)} mm − ${p.L0} mm) : ${p.L0} mm · 100 % = <b>${fmt(bruchdehnung(p.L0, p.Lu), 1)} %</b>`];
    },
  }),

  task({
    id: 'wp3', karte: 'zug', stufe: 2, familie: 'rechnen', src: `${FK} S. 400, Wiederholung 4`,
    title: 'Streckgrenze, Zugfestigkeit, Bruchdehnung',
    gen: buch({ w: 'Stahl', d0: 16, L0: 80, Fe: 55292, Fm: 96510, Lu: 96.8 }, zugversuch),
    draw: (p) => B.zugprobe({ d0: p.d0, L0: p.L0, Lu: p.Lu, kraefte: false }),
    text: (p) => `Zugprobe ${l(`d_0 = ${p.d0} mm`)}, ${l(`L_0 = ${p.L0} mm`)}. Messwerte: ${f(`F_e = ${fmt(p.Fe)} N`)}, ${f(`F_m = ${fmt(p.Fm)} N`)}, ${l(`L_u = ${fmt(p.Lu)} mm`)}. Berechne Streckgrenze, Zugfestigkeit und Bruchdehnung.`,
    asks: (p) => [{ k: 'R_e', unit: 'N/mm²', v: spannung(p.Fe, s0(p.d0)), d: 0 }, { k: 'R_m', unit: 'N/mm²', v: spannung(p.Fm, s0(p.d0)), d: 0 }, { k: 'A', unit: '%', v: bruchdehnung(p.L0, p.Lu), d: 1 }],
    fehler: (p) => [{ ask: 0, v: p.Fe / (Math.PI * (p.d0 / 2)), msg: 'Der Radius gehört ins Quadrat: S_0 = π · r² = π · d² : 4.' }],
    tipps: () => ['Zuerst S_0 = π · d_0² : 4.', 'R_e = F_e : S_0, R_m = F_m : S_0.', 'A = (L_u − L_0) : L_0 · 100 %'],
    loesung: (p) => {
      const S = s0(p.d0);
      return [`S<sub>0</sub> = π · (${p.d0} mm)² : 4 = ${n2(S)} mm²`, eq('R_e = F_e : S_0') + ` = ${fmt(p.Fe)} N : ${n2(S)} mm² = <b>${fmt(spannung(p.Fe, S), 0)} N/mm²</b>`,
        eq('R_m = F_m : S_0') + ` = ${fmt(p.Fm)} N : ${n2(S)} mm² = <b>${fmt(spannung(p.Fm, S), 0)} N/mm²</b>`, `A = (${fmt(p.Lu)} − ${p.L0}) : ${p.L0} · 100 % = <b>${fmt(bruchdehnung(p.L0, p.Lu), 1)} %</b>`];
    },
  }),

  task({
    id: 'wp4', karte: 'zug', stufe: 2, familie: 'umgekehrt', src: 'eigene Aufgabe nach TB S. 205',
    title: 'Umgekehrt: Welche Höchstkraft und welche Länge?',
    gen: () => { const pr = pick(ZUGPROBEN.filter((z) => z.d0 >= 5)); return { d0: pr.d0, L0: pr.L0, Rm: rng(360, 900, 10), A: rng(10, 30, 1) }; },
    draw: (p) => B.zugprobe({ d0: p.d0, L0: p.L0 }),
    text: (p) => `Ein Stahl hat laut Datenblatt R<sub>m</sub> = ${p.Rm} N/mm² und A = ${p.A} %. Er wird mit einer Probe ${l(`d_0 = ${p.d0} mm`)}, ${l(`L_0 = ${p.L0} mm`)} geprüft. a) Welche Höchstkraft F<sub>m</sub> erwartest du? b) Wie lang ist die Messlänge L<sub>u</sub> nach dem Bruch?`,
    asks: (p) => [{ k: 'a) F_m', unit: 'kN', v: (p.Rm * s0(p.d0)) / 1000, d: 2 }, { k: 'b) L_u', unit: 'mm', v: p.L0 * (1 + p.A / 100), d: 1 }],
    fehler: (p) => [{ ask: 0, v: p.Rm * s0(p.d0), msg: 'Das sind Newton. Die Antwort ist in kN gefragt (: 1000).' }, { ask: 1, v: p.L0 * p.A / 100, msg: 'Das ist nur die Verlängerung ΔL_u. L_u = L_0 + ΔL_u.' }],
    tipps: () => ['R_m = F_m : S_0 umstellen.', 'F_m = R_m · S_0. A = ΔL_u : L_0 · 100 %.', 'L_u = L_0 + A · L_0 : 100 %'],
    loesung: (p) => [eq('F_m = R_m · S_0') + ` = ${p.Rm} N/mm² · ${n2(s0(p.d0))} mm² = ${fmt(p.Rm * s0(p.d0), 0)} N = <b>${fmt((p.Rm * s0(p.d0)) / 1000, 2)} kN</b>`,
      eq('L_u = L_0 + A · L_0 : 100 %') + ` = ${p.L0} mm + ${p.A} % · ${p.L0} mm : 100 % = <b>${fmt(p.L0 * (1 + p.A / 100), 1)} mm</b>`],
  }),

  task({
    id: 'wp5', karte: 'zug', stufe: 2, familie: 'rechnen', src: `${TB} S. 205`,
    title: 'Brucheinschnürung Z',
    gen: () => { const d0 = pick([6, 8, 10, 12]); return { d0, du: Math.round(d0 * rng(0.5, 0.8, 0.01) * 10) / 10 }; },
    draw: (p) => B.zugprobe({ d0: p.d0, L0: 5 * p.d0, Lu: 6 * p.d0, du: p.du, kraefte: false }),
    text: (p) => `Nach dem Bruch misst du an der dünnsten Stelle ${l(`d_u = ${fmt(p.du)} mm`)}. Vorher war ${l(`d_0 = ${p.d0} mm`)}. Berechne a) S<sub>u</sub> und b) die Brucheinschnürung Z.`,
    asks: (p) => [{ k: 'a) S_u', unit: 'mm²', v: s0(p.du), d: 2 }, { k: 'b) Z', unit: '%', v: einschnuerung(s0(p.d0), s0(p.du)), d: 1 }],
    fehler: (p) => [{ ask: 1, v: ((p.d0 - p.du) / p.d0) * 100, msg: 'Z rechnet mit den Flächen, nicht mit den Durchmessern.' }],
    tipps: () => ['Z = (S_0 − S_u) : S_0 · 100 %', 'Beide Flächen mit π · d² : 4 rechnen.', 'Nicht die Durchmesser vergleichen: Die Fläche hängt von d² ab.'],
    loesung: (p) => {
      const S = s0(p.d0), Su = s0(p.du);
      return [`S<sub>0</sub> = π · (${p.d0} mm)² : 4 = ${n2(S)} mm²; a) S<sub>u</sub> = π · (${fmt(p.du)} mm)² : 4 = <b>${n2(Su)} mm²</b>`,
        eq('Z = (S_0 − S_u) : S_0 · 100 %') + ` = (${n2(S)} − ${n2(Su)}) : ${n2(S)} · 100 % = <b>${fmt(einschnuerung(S, Su), 1)} %</b>`, 'Grosses Z = zäher Werkstoff.'];
    },
  }),

  task({
    id: 'wp6', karte: 'zug', stufe: 1, familie: 'bild', src: `${TB} S. 205`,
    title: 'Zugprobe DIN 50125 lesen',
    gen: () => { const z = pick(ZUGPROBEN.filter((x) => x.d0 >= 5)); return { ...z, form: pick(['A', 'B']) }; },
    draw: (p) => B.zugprobe({ d0: p.d0, L0: p.L0, frage: ['L0', 'd0'], kraefte: false }),
    text: (p) => `Auf dem Prüfauftrag steht «Zugprobe DIN 50125 – ${p.form}${p.d0}x${p.L0}». a) Wie gross ist der Anfangsdurchmesser d<sub>0</sub>? b) Wie gross ist L<sub>0</sub>? c) Wie viel mal d<sub>0</sub> ist L<sub>0</sub>?`,
    asks: (p) => [{ k: 'a) d_0', unit: 'mm', v: p.d0, exakt: true }, { k: 'b) L_0', unit: 'mm', v: p.L0, exakt: true }, { k: 'c) L_0 : d_0', unit: '', v: 5, exakt: true }],
    tipps: () => ['Nach der Form kommt d_0, nach dem «x» L_0.', 'Form A: glatte Köpfe für Spannkeile. Form B: Gewindeköpfe.', 'Proportionalstab: L_0 = 5 · d_0.'],
    loesung: (p) => [`${p.form} = Form ${p.form} (${p.form === 'A' ? 'Köpfe für Spannkeile' : 'Gewindeköpfe, genauere Messung der Verlängerung'}).`, `a) d<sub>0</sub> = <b>${p.d0} mm</b>, b) L<sub>0</sub> = <b>${p.L0} mm</b>`, `c) ${p.L0} : ${p.d0} = <b>5</b>: runder Proportionalstab L<sub>0</sub> = 5 · d<sub>0</sub>.`],
  }),

  task({
    id: 'wp7', karte: 'zug', stufe: 2, familie: 'fehler', src: 'eigene Aufgabe',
    title: 'Fehler finden: Zugfestigkeit',
    gen: () => { const z = zugversuch(); return { ...z, fall: pick([0, 1, 2]), p: pos() }; },
    text: (p) => {
      const S = s0(p.d0), r = p.d0 / 2;
      const z2 = p.fall === 0 ? `S<sub>0</sub> = π · ${r}² = ${n2(Math.PI * r * r)} mm²` : p.fall === 1 ? `S<sub>0</sub> = π · ${p.d0}² : 4 = ${n2(S)} mm²` : `S<sub>0</sub> = π · ${p.d0}² : 4 = ${n2(S)} mm²`;
      const z3 = p.fall === 1 ? `R<sub>m</sub> = ${fmt(p.Fe)} N : ${n2(S)} mm² = ${fmt(p.Fe / S, 0)} N/mm²` : `R<sub>m</sub> = ${fmt(p.Fm)} N : ${n2(S)} mm² = ${fmt(p.Fm / S, 0)} N/mm²`;
      const z4 = p.fall === 2 ? `A = ${fmt(p.Lu)} mm : ${p.L0} mm · 100 % = ${fmt((p.Lu / p.L0) * 100, 1)} %` : `A = (${fmt(p.Lu)} − ${p.L0}) mm : ${p.L0} mm · 100 % = ${fmt(bruchdehnung(p.L0, p.Lu), 1)} %`;
      return `Mia wertet einen Zugversuch aus: d<sub>0</sub> = ${p.d0} mm, L<sub>0</sub> = ${p.L0} mm, F<sub>e</sub> = ${fmt(p.Fe)} N, F<sub>m</sub> = ${fmt(p.Fm)} N, L<sub>u</sub> = ${fmt(p.Lu)} mm.<br>Zeile 1: ${z2}<br>Zeile 2: ${z3}<br>Zeile 3: ${z4}<br>Welche Zeile ist falsch?`;
    },
    asks: (p) => {
      const o = ['Zeile 1 ist falsch', 'Zeile 2 ist falsch', 'Zeile 3 ist falsch', 'Keine ist falsch'];
      const why = ['Zeile 1 stimmt: π · r² ist gleich π · d² : 4.', p.fall === 1 ? '' : 'Zeile 2 stimmt: R_m = F_m : S_0.', p.fall === 2 ? '' : 'Zeile 3 stimmt: A = (L_u − L_0) : L_0 · 100 %.', 'Eine Zeile hat einen Fehler.'];
      const r = p.fall === 0 ? 3 : p.fall;
      const idx = [r, ...[0, 1, 2, 3].filter((i) => i !== r)];
      return [wahl('Fehler', idx.map((i) => o[i]), idx.map((i, j) => (j === 0 ? '' : why[i])), p.p % 4)];
    },
    tipps: () => ['Prüfe jede Formel für sich.', 'π · r² und π · d² : 4 geben das Gleiche.', 'R_m gehört zu F_m. A braucht die Verlängerung.'],
    loesung: (p) => [p.fall === 0 ? 'Alle Zeilen stimmen. π · r² mit r = d : 2 ist dasselbe wie π · d² : 4.' : p.fall === 1 ? 'Zeile 2: Für R<sub>m</sub> gehört die Höchstkraft F<sub>m</sub> in die Formel.' : 'Zeile 3: A = (L<sub>u</sub> − L<sub>0</sub>) : L<sub>0</sub> · 100 %.',
      `Richtig: R<sub>m</sub> = ${fmt(p.Fm / s0(p.d0), 0)} N/mm², A = ${fmt(bruchdehnung(p.L0, p.Lu), 1)} %.`],
  }),

  task({
    id: 'wp8', karte: 'zug', stufe: 1, familie: 'waswaere', src: `${TB} S. 205, RB S. 114`,
    title: 'Was wäre, wenn L_0 kürzer ist?',
    gen: () => ({ p: pos() }),
    draw: () => B.zugprobe({ d0: 10, L0: 50, Lu: 62, kraefte: false }),
    text: () => 'Gleicher Werkstoff, gleicher Durchmesser d<sub>0</sub>. Probe 1 hat L<sub>0</sub> = 5 · d<sub>0</sub>, Probe 2 nur L<sub>0</sub> = 3 · d<sub>0</sub>. Was gilt für die Bruchdehnung A?',
    asks: (p) => [wahl('Bruchdehnung', [
      'Probe 2 zeigt eine grössere Bruchdehnung A',
      'Probe 2 zeigt eine kleinere Bruchdehnung A',
      'Beide Proben zeigen genau dieselbe Bruchdehnung',
      'Probe 2 zeigt eine grössere Zugfestigkeit R_m',
    ], [
      '', 'Umgekehrt: Die Einschnürung zählt bei kurzer Messlänge mehr.', 'A hängt von L_0 ab, darum normt man L_0 = 5 · d_0.', 'R_m = F_m : S_0 hängt nicht von der Messlänge ab.',
    ], p.p % 4)],
    tipps: () => ['Die Einschnürung ist eine örtliche Verlängerung.', 'Bei kurzer Messlänge ist ihr Anteil gross.', 'Kleinere L_0 → grössere A.'],
    loesung: () => ['Die starke Verlängerung an der Einschnürung verteilt sich bei kurzer Messlänge auf weniger Millimeter.', 'Darum: kleinere L<sub>0</sub> → grössere Bruchdehnung A. Werte nur bei gleicher Probenform vergleichen.'],
  }),

  task({
    id: 'wp9', karte: 'zug', stufe: 3, familie: 'kette', src: 'eigene Aufgabe, Sicherheit TB S. 42',
    title: 'Vom Zugversuch zur zulässigen Last',
    gen: () => { const z = zugversuch(); return { ...z, d: pick([12, 16, 20, 24]), nu: 1.5 }; },
    draw: (p) => B.zugstab({ L0: 'Zugstange', d: `d = ${p.d} mm`, F: 'F_zul = ?' }),
    text: (p) => `Ein Zugversuch an ${p.w} (d<sub>0</sub> = ${p.d0} mm) ergibt ${f(`F_e = ${fmt(p.Fe)} N`)}. Aus dem gleichen Stahl wird eine Zugstange ${l(`d = ${p.d} mm`)} gebaut. Sicherheitszahl ν = 1,5 gegen die Streckgrenze. a) R<sub>e</sub>, b) σ<sub>z zul</sub>, c) zulässige Zugkraft F<sub>zul</sub> der Stange.`,
    asks: (p) => {
      const Re = spannung(p.Fe, s0(p.d0));
      return [{ k: 'a) R_e', unit: 'N/mm²', v: Re, d: 0 }, { k: 'b) σ_z zul', unit: 'N/mm²', v: Re / p.nu, d: 0 }, { k: 'c) F_zul', unit: 'kN', v: (Re / p.nu) * s0(p.d) / 1000, d: 1 }];
    },
    fehler: (p) => { const Re = spannung(p.Fe, s0(p.d0)); return [{ ask: 2, v: Re * s0(p.d) / 1000, msg: 'Ohne Sicherheit. Mit σ_z zul = R_e : ν rechnen.' }]; },
    tipps: () => ['R_e = F_e : S_0 der Probe.', 'σ_z zul = R_e : ν (Kapitel Festigkeitslehre).', 'F_zul = σ_z zul · S der Stange.'],
    loesung: (p) => {
      const Re = spannung(p.Fe, s0(p.d0)), z = Re / p.nu;
      return [`a) R<sub>e</sub> = ${fmt(p.Fe)} N : ${n2(s0(p.d0))} mm² = <b>${fmt(Re, 0)} N/mm²</b>`, eq('σ_z zul = R_e : ν') + ` = ${fmt(Re, 0)} : 1,5 = <b>${fmt(z, 0)} N/mm²</b>`,
        eq('F_zul = σ_z zul · S') + ` = ${fmt(z, 1)} N/mm² · ${n2(s0(p.d))} mm² = <b>${fmt((z * s0(p.d)) / 1000, 1)} kN</b>`];
    },
  }),

  task({
    id: 'wp10', karte: 'zug', stufe: 1, familie: 'schaetzen', src: 'eigene Aufgabe (Kopfrechnen)',
    title: 'Kopfrechnen: Zugfestigkeit schätzen',
    gen: () => { const Rm = pick([300, 350, 400, 450, 500, 600]); return { Fm: Rm * 50 / 1000, Rm, p: pos() }; },
    text: (p) => `Eine Probe mit d<sub>0</sub> = 8 mm (S<sub>0</sub> ≈ 50 mm²) reisst bei ${f(`F_m = ${fmt(p.Fm)} kN`)}. Schätze R<sub>m</sub> ohne Taschenrechner.`,
    asks: (p) => {
      const o = [p.Rm, p.Rm / 10, p.Rm * 4, p.Rm * 10].map((x) => `etwa ${fmt(x)} N/mm²`);
      return [wahl('R_m', o, ['', 'Kilonewton in Newton umrechnen: · 1000.', 'S_0 ist 50 mm², nicht 12,5 mm².', 'Das wäre bei S_0 = 5 mm².'], p.p % 4)];
    },
    tipps: () => ['Kraft in N umrechnen.', `R_m = F : S_0, mit S_0 ≈ 50 mm².`, 'Durch 50 teilen = mal 2 und durch 100.'],
    loesung: (p) => [`R<sub>m</sub> ≈ ${fmt(p.Fm * 1000)} N : 50 mm² = <b>${p.Rm} N/mm²</b>`, 'Genau: S<sub>0</sub> = 50,27 mm², das ändert nur 0,5 %.'],
  }),

  task({
    id: 'wp11', karte: 'zug', stufe: 2, familie: 'begruenden', src: `${TB} S. 205`,
    title: 'Streckgrenzenverhältnis: normalgeglüht oder vergütet?',
    gen: () => { const verg = Math.random() < 0.5; const Rm = rng(verg ? 750 : 450, verg ? 1100 : 700, 10); const V = verg ? rng(0.75, 0.9, 0.01) : rng(0.52, 0.66, 0.01); return { Rm, Re: Math.round(Rm * V / 5) * 5, p: pos() }; },
    text: (p) => `Ein Stahl hat R<sub>e</sub> = ${p.Re} N/mm² und R<sub>m</sub> = ${p.Rm} N/mm². a) Berechne das Streckgrenzenverhältnis V<sub>s</sub>. b) In welchem Zustand ist der Stahl wahrscheinlich?`,
    asks: (p) => {
      const V = vs(p.Re, p.Rm), verg = V >= 0.7;
      return [{ k: 'a) V_s', unit: '', v: V, d: 2 }, wahl('b) Zustand', verg ? ['vergütet (gehärtet und hoch angelassen)', 'normalgeglüht (feinkörnig geglüht)', 'weichgeglüht (Zementit kugelig)'] : ['normalgeglüht (feinkörnig geglüht)', 'vergütet (gehärtet und hoch angelassen)', 'weichgeglüht (Zementit kugelig)'],
        verg ? ['', 'Normalgeglüht: V_s ≈ 0,5 … 0,7.', 'Weichgeglüht hat eine tiefe Streckgrenze, also ein kleines V_s.'] : ['', 'Vergütet: V_s ≈ 0,7 … 0,95.', 'Weichgeglüht hat eine tiefe Streckgrenze, also ein kleines V_s.'], p.p % 3)];
    },
    fehler: (p) => [{ ask: 0, v: p.Rm / p.Re, msg: 'Umgekehrt: V_s = R_e : R_m, also kleiner als 1.' }],
    tipps: () => ['V_s = R_e : R_m', 'TB: normalgeglüht 0,5 … 0,7, vergütet 0,7 … 0,95.', 'Vergüten hebt vor allem die Streckgrenze.'],
    loesung: (p) => { const V = vs(p.Re, p.Rm); return [eq('V_s = R_e : R_m') + ` = ${p.Re} : ${p.Rm} = <b>${n2(V)}</b>`, V >= 0.7 ? 'b) 0,7 … 0,95: <b>vergütet</b>.' : 'b) 0,5 … 0,7: <b>normalgeglüht</b>.']; },
  }),

  task({
    id: 'wp12', karte: 'zug', stufe: 1, familie: 'begruenden', src: `${FK} S. 397–398`,
    title: 'Statische oder dynamische Prüfung?',
    gen: () => ({ i: pick([0, 1, 2, 3, 4, 5]), p: pos() }),
    text: (p) => `Ist die Prüfung «${['Zugversuch', 'Kerbschlagbiegeversuch', 'Härteprüfung nach Vickers', 'Dauerschwingversuch', 'Druckversuch', 'Bauteil-Betriebslasten-Prüfung'][p.i]}» eine statische oder eine dynamische Prüfung?`,
    asks: (p) => {
      const stat = [0, 2, 4].includes(p.i);
      return [wahl('Art', stat ? ['statisch: Last langsam oder gleichbleibend', 'dynamisch: Last schlagartig oder wechselnd'] : ['dynamisch: Last schlagartig oder wechselnd', 'statisch: Last langsam oder gleichbleibend'],
        ['', stat ? 'Hier steigt die Kraft langsam an oder bleibt konstant.' : 'Hier wirkt die Last schlagartig oder wechselt sehr oft.'], p.p % 2)];
    },
    tipps: () => ['Wie schnell wird die Last aufgebracht?', 'Langsam oder konstant = statisch.', 'Schlag oder viele Lastwechsel = dynamisch.'],
    loesung: () => ['Statisch (FK): Zugversuch, Druckversuch, Scherversuch, Härteprüfungen.', 'Dynamisch: Kerbschlagbiegeversuch, Dauerfestigkeitsprüfung, Bauteil-Betriebslasten-Prüfung.'],
  }),

  // ============================================================ Spannungs-Dehnungs-Diagramm
  task({
    id: 'wp13', karte: 'diagramm', stufe: 2, familie: 'bild', src: `${FK} S. 398–399, RB S. 115`,
    title: 'Diagramm ablesen: R_e, R_m und A',
    gen: buch({ Re: 250, Rm: 450, A: 27 }, () => { const Re = rng(225, 375, 25); return { Re, Rm: Re + rng(125, 225, 25), A: rng(18, 32, 1) }; }),
    draw: (p) => B.sigmaEps({ k: kurveS(p), xMax: 35, yMax: 600, xMinor: 1, yMinor: 25, zeigen: ['Re', 'Rm', 'A'], name: 'Baustahl' }),
    text: () => 'Lies im Spannungs-Dehnungs-Diagramm die Streckgrenze R<sub>e</sub>, die Zugfestigkeit R<sub>m</sub> und die Bruchdehnung A ab.',
    asks: (p) => [{ k: 'R_e', unit: 'N/mm²', v: p.Re, tol: 0.04 }, { k: 'R_m', unit: 'N/mm²', v: p.Rm, tol: 0.04 }, { k: 'A', unit: '%', v: p.A, tol: 0.05 }],
    fehler: (p) => [{ ask: 2, v: bruchPunktE(p), msg: 'Das ist die Dehnung im Moment des Bruchs. A ist die bleibende Dehnung: Parallele zur Anfangsgeraden auf die Achse.' }].filter((x) => Math.abs(x.v - p.A) > p.A * 0.05),
    tipps: () => ['R_e: waagrechter Streckbereich. R_m: höchster Punkt der Kurve.', 'Feine Linien: 25 N/mm² und 1 %.', 'A: Fusspunkt der gestrichelten Linie (parallel zur Hooke-Geraden) auf der Dehnungsachse.'],
    loesung: (p) => [`R<sub>e</sub> = <b>${p.Re} N/mm²</b> (Streckbereich), R<sub>m</sub> = <b>${p.Rm} N/mm²</b> (höchster Punkt)`, `A = <b>${p.A} %</b>: Nach dem Bruch federt der elastische Anteil zurück, darum endet die Linie parallel zur Anfangsgeraden.`],
    loesungsbild: (p) => B.sigmaEps({ k: kurveS(p), xMax: 35, yMax: 600, xMinor: 1, yMinor: 25, zeigen: ['Re', 'Rm', 'A'], werte: true, name: 'Baustahl' }),
  }),

  task({
    id: 'wp14', karte: 'diagramm', stufe: 1, familie: 'bild', src: `${FK} S. 398–399`,
    title: 'Was passiert im Diagramm?',
    gen: () => ({ i: pick([0, 1, 2, 3]), p: pos() }),
    draw: () => B.sigmaEps({ k: kurveS({ Re: 300, Rm: 480, A: 25 }), xMax: 35, yMax: 600, zeigen: ['Re', 'Rm'], bereiche: true }),
    text: (p) => `Was geschieht mit der Probe ${['im geraden Anfangsteil der Kurve', 'im waagrechten Teil bei R<sub>e</sub>', 'zwischen R<sub>e</sub> und R<sub>m</sub>', 'nach dem höchsten Punkt R<sub>m</sub>'][p.i]}?`,
    asks: (p) => {
      const A = [
        'Sie dehnt sich elastisch und federt ganz zurück',
        'Sie verlängert sich ohne Anstieg der Kraft',
        'Sie verfestigt sich und dehnt sich gleichmässig',
        'Sie schnürt sich ein, die Kraft sinkt bis zum Bruch',
      ];
      const w = ['Elastisch gilt nur im geraden Anfangsteil.', 'Der Streckbereich ist waagrecht.', 'Bis R_m steigt die Kraft, die Probe verfestigt.', 'Die Einschnürung beginnt erst nach R_m.'];
      const o = [A[p.i], ...A.filter((_, i) => i !== p.i)];
      const why = ['', ...w.filter((_, i) => i !== p.i)];
      return [wahl('Vorgang', o, why, p.p % 4)];
    },
    tipps: () => ['Gerade = Hooke, elastisch.', 'Waagrecht = Strecken bei gleicher Kraft.', 'Nach dem Höchstwert: Einschnürung.'],
    loesung: () => ['Gerade: elastisch (R = E · e). Waagrecht bei R<sub>e</sub>: Die Probe wird «gestreckt».', 'Bis R<sub>m</sub>: gleichmässige Dehnung mit Verfestigung. Danach Einschnürung und Bruch.'],
  }),

  task({
    id: 'wp15', karte: 'diagramm', stufe: 2, familie: 'rechnen', src: `${RB} S. 116, Aufgabe 1`,
    title: 'Kraft-Verlängerungs-Diagramm einer Strebe',
    gen: buch({ d0: 8, L0: 40, Fm: 15, Fe: 9.5, dLu: 7.85 }, () => { const d0 = pick([6, 8, 10]); const S = s0(d0); return { d0, L0: 5 * d0, Fe: Math.round(rng(200, 320, 5) * S / 100) / 10, Fm: Math.round(rng(350, 500, 5) * S / 100) / 10, dLu: Math.round(5 * d0 * rng(0.18, 0.3, 0.01) * 100) / 100 }; }),
    text: (p) => `Strebe aus Baustahl, Zugprobe ${l(`d_0 = ${p.d0} mm`)}, ${l(`L_0 = ${p.L0} mm`)}. Aus dem Kraft-Verlängerungs-Diagramm liest du ab: ${f(`F_m = ${fmt(p.Fm)} kN`)}, ${f(`F_e = ${fmt(p.Fe)} kN`)}, bleibende Verlängerung ${l(`ΔL_u = ${fmt(p.dLu)} mm`)}. Berechne a) S<sub>0</sub>, b) R<sub>m</sub>, c) R<sub>e</sub>, d) A.`,
    draw: (p) => B.zugprobe({ d0: p.d0, L0: p.L0, Lu: p.L0 + p.dLu, kraefte: false }),
    asks: (p) => { const S = s0(p.d0); return [{ k: 'a) S_0', unit: 'mm²', v: S, d: 2 }, { k: 'b) R_m', unit: 'N/mm²', v: (p.Fm * 1000) / S, d: 0 }, { k: 'c) R_e', unit: 'N/mm²', v: (p.Fe * 1000) / S, d: 0 }, { k: 'd) A', unit: '%', v: (p.dLu / p.L0) * 100, d: 1 }]; },
    fehler: (p) => [{ ask: 1, v: p.Fm / s0(p.d0), msg: 'kN zuerst in N umrechnen (· 1000).' }],
    tipps: () => ['kN in N umrechnen.', 'R = F : S_0', 'A = ΔL_u : L_0 · 100 % (ΔL_u ist schon die bleibende Verlängerung).'],
    loesung: (p) => { const S = s0(p.d0); return [`a) S<sub>0</sub> = π · (${p.d0} mm)² : 4 = <b>${n2(S)} mm²</b>`, `b) R<sub>m</sub> = ${fmt(p.Fm * 1000)} N : ${n2(S)} mm² = <b>${fmt(p.Fm * 1000 / S, 0)} N/mm²</b>`, `c) R<sub>e</sub> = ${fmt(p.Fe * 1000)} N : ${n2(S)} mm² = <b>${fmt(p.Fe * 1000 / S, 0)} N/mm²</b>`, `d) A = ${fmt(p.dLu)} mm : ${p.L0} mm · 100 % = <b>${fmt(p.dLu / p.L0 * 100, 1)} %</b>`]; },
  }),

  task({
    id: 'wp16', karte: 'diagramm', stufe: 2, familie: 'bild', src: `${RB} S. 115–116, Beispiel`,
    title: 'Dehngrenze aus dem Diagramm ablesen',
    gen: buch({ d0: 10, L0: 50, Fp: 20, E: 205000 }, rpGen),
    draw: (p) => B.kvAusschnitt(kvOpt(p, { parallel: true, punkt: true, frageF: true })),
    text: (p) => `Ein Stahl ohne ausgeprägte Streckgrenze wird geprüft: ${l(`d_0 = ${p.d0} mm`)}, ${l(`L_0 = ${p.L0} mm`)}. Im Diagramm ist die Parallele schon gezeichnet. a) Berechne ΔL<sub>p0,2</sub>. b) Lies F<sub>p0,2</sub> ab. c) Berechne ${Rp}.`,
    asks: (p) => [{ k: 'a) ΔL_p0,2', unit: 'mm', v: dLp02(p.L0), d: 3 }, { k: 'b) F_p0,2', unit: 'kN', v: p.Fp, tol: 0.03 }, { k: 'c) R_p0,2', unit: 'N/mm²', v: (p.Fp * 1000) / s0(p.d0), tol: 0.03, d: 0 }],
    fehler: (p) => [{ ask: 0, v: 0.2 * p.L0, msg: '0,2 % heisst 0,2 : 100. ΔL_p0,2 = 0,2 % · L_0 : 100 %.' }],
    tipps: () => ['ΔL_p0,2 = 0,2 % · L_0 : 100 %', 'Die Parallele beginnt bei ΔL_p0,2. Ihr Schnittpunkt mit der Kurve gibt F_p0,2.', 'R_p0,2 = F_p0,2 : S_0'],
    loesung: (p) => [eq('ΔL_p0,2 = 0,2 % · L_0 : 100 %') + ` = 0,2 % · ${p.L0} mm : 100 % = <b>${fmt(dLp02(p.L0), 3)} mm</b>`, `b) Schnittpunkt der Parallelen mit der Kurve: F<sub>p0,2</sub> = <b>${fmt(p.Fp, 1)} kN</b>`,
      `c) ${Rp} = ${fmt(p.Fp * 1000)} N : ${n2(s0(p.d0))} mm² = <b>${fmt((p.Fp * 1000) / s0(p.d0), 0)} N/mm²</b>`],
    loesungsbild: (p) => B.kvAusschnitt(kvOpt(p, { parallel: true, punkt: true })),
  }),

  task({
    id: 'wp17', karte: 'diagramm', stufe: 3, familie: 'bild', src: `${RB} S. 116, Aufgabe 2`,
    title: 'Dehngrenze selber konstruieren',
    gen: rpGen,
    draw: (p) => B.kvAusschnitt(kvOpt(p, {})),
    text: (p) => `Dehnschraube, Probe ${l(`d_0 = ${p.d0} mm`)}, ${l(`L_0 = ${p.L0} mm`)}. Zeichne in Gedanken die Parallele zur Anfangsgeraden im Abstand ΔL<sub>p0,2</sub>. a) Wo beginnt die Parallele auf der ΔL-Achse? b) F<sub>p0,2</sub> am Schnittpunkt, c) ${Rp}.`,
    asks: (p) => [{ k: 'a) ΔL_p0,2', unit: 'mm', v: dLp02(p.L0), d: 3 }, { k: 'b) F_p0,2', unit: 'kN', v: p.Fp, tol: 0.05 }, { k: 'c) R_p0,2', unit: 'N/mm²', v: (p.Fp * 1000) / s0(p.d0), tol: 0.05, d: 0 }],
    tipps: () => ['Start der Parallelen: ΔL_p0,2 = 0,002 · L_0.', 'Die Parallele hat die gleiche Steigung wie der gerade Anfang der Kurve.', 'Schnittpunkt ablesen, dann durch S_0 teilen.'],
    loesung: (p) => [`a) ΔL<sub>p0,2</sub> = 0,002 · ${p.L0} mm = <b>${fmt(dLp02(p.L0), 3)} mm</b>`, `b) F<sub>p0,2</sub> ≈ <b>${fmt(p.Fp, 1)} kN</b>`, `c) ${Rp} = ${fmt(p.Fp * 1000)} N : ${n2(s0(p.d0))} mm² ≈ <b>${fmt((p.Fp * 1000) / s0(p.d0), 0)} N/mm²</b>`],
    loesungsbild: (p) => B.kvAusschnitt(kvOpt(p, { parallel: true, punkt: true })),
  }),

  task({
    id: 'wp18', karte: 'diagramm', stufe: 1, familie: 'begruenden', src: `${FK} S. 400, Wiederholung 2`,
    title: 'Was gibt die 0,2-%-Dehngrenze an?',
    gen: () => ({ p: pos() }),
    text: () => `Was gibt die 0,2-%-Dehngrenze ${Rp} an?`,
    asks: (p) => [wahl(`R_p0,2`, [
      'Spannung, bei der nach Entlastung 0,2 % Dehnung bleiben',
      'Spannung, bei der die Probe insgesamt 0,2 % gedehnt ist',
      'Spannung, bei der die Probe um 0,2 % dünner geworden ist',
      'Spannung, die 0,2 % unter der Zugfestigkeit R_m liegt',
    ], ['', 'Es zählt nur der bleibende (plastische) Anteil, darum die Parallele.', 'Das wäre eine Einschnürung, nicht die Dehngrenze.', 'R_p0,2 hat keinen festen Abstand zu R_m.'], p.p % 4)],
    tipps: () => ['Ersatz für die Streckgrenze R_e.', 'Für Werkstoffe ohne ausgeprägte Streckgrenze (Al, Cu, vergüteter Stahl).', 'Bleibende Dehnung 0,2 %.'],
    loesung: () => [`${Rp} ist die Spannung, bei der die Probe nach dem Entlasten eine bleibende Dehnung von 0,2 % hat.`, 'Man nimmt sie statt R<sub>e</sub> bei Werkstoffen ohne ausgeprägte Streckgrenze.'],
  }),

  task({
    id: 'wp19', karte: 'diagramm', stufe: 2, familie: 'bild', src: `${FK} S. 399, Bild 2`,
    title: 'Kurven vergleichen: Welcher Werkstoff?',
    gen: () => ({ ord: mischen([0, 1, 2, 3]), frage: pick([0, 1, 2, 3]), p: pos() }),
    draw: (p) => B.vergleich(p.ord.map((i) => ({ name: VGL[i].name, k: VGL[i].k }))),
    text: (p) => `Das Bild zeigt die Kurven von vier Werkstoffen: vergüteter Stahl, Baustahl S235, Kupfer (weich) und eine Al-Legierung. Welche Kurve gehört zu <b>${VGL[p.frage].name}</b>?`,
    asks: (p) => {
      const nr = p.ord.indexOf(p.frage);
      const o = [nr, ...[0, 1, 2, 3].filter((i) => i !== nr)];
      return [wahl('Kurve', o.map((i) => `Kurve ${i + 1}`), o.map((i, j) => (j === 0 ? '' : `Kurve ${i + 1}: ${VGL[p.ord[i]].typ}.`)), p.p % 4)];
    },
    tipps: () => ['Hoch = fest, weit rechts = dehnbar (zäh).', 'Nur Baustahl hat einen waagrechten Streckbereich.', 'Vergütet: sehr fest, wenig Dehnung. Kupfer: weich und sehr dehnbar.'],
    loesung: (p) => [`${VGL[p.frage].name}: <b>Kurve ${p.ord.indexOf(p.frage) + 1}</b>, ${VGL[p.frage].typ}.`, 'Jeder Werkstoff hat seine typische Kurve.'],
  }),

  // ============================================================ Hooke, E-Modul
  task({
    id: 'wp20', karte: 'hooke', stufe: 2, familie: 'rechnen', src: `${RB} S. 117, 1. Beispiel`,
    title: 'E-Modul aus dem Zugversuch',
    gen: buch({ d: 6, L0: 30, F: 5000, dL: 0.026, w: 'Stahl, Stahlguss' }, () => {
      const w = pick(['Stahl, Stahlguss', 'Aluminium', 'Kupfer', 'Titanlegierung'] as const); const d = pick([6, 8, 10]); const L0 = 5 * d;
      const sig = rng(80, 160, 10); const F = Math.round(sig * s0(d) / 100) * 100;
      return { d, L0, F, dL: Math.round(dLelast(F, L0, s0(d), E_MODUL.find((x) => x.w === w)!.E) * 1000) / 1000, w };
    }),
    draw: (p) => B.zugstab({ d: `d = ${p.d} mm`, L0: `L_0 = ${p.L0} mm`, dL: `ΔL = ${fmt(p.dL, 3)} mm`, F: `F = ${fmt(p.F / 1000, 1)} kN` }),
    text: (p) => `Rundprobe ${l(`d = ${p.d} mm`)}, ${l(`L_0 = ${p.L0} mm`)}. Im elastischen Bereich misst man bei ${f(`F = ${fmt(p.F / 1000, 1)} kN`)} die Verlängerung ${l(`ΔL = ${fmt(p.dL, 3)} mm`)}. Berechne a) die Spannung R (FK: σ<sub>z</sub>), b) die Dehnung e in % (FK: ε), c) den E-Modul.`,
    asks: (p) => { const sg = p.F / s0(p.d), e = p.dL / p.L0; return [{ k: 'a) R', unit: 'N/mm²', v: sg, d: 1 }, { k: 'b) e', unit: '%', v: e * 100, d: 4 }, { k: 'c) E', unit: 'N/mm²', v: sg / e, tol: 0.02, d: 0 }]; },
    fehler: (p) => { const sg = p.F / s0(p.d), e = p.dL / p.L0; return [{ ask: 2, v: sg / (e * 100), msg: 'e als Zahl einsetzen, nicht in %: 0,087 % = 0,00087.' }]; },
    tipps: () => ['R = F : S_0', 'e = ΔL : L_0 (als Zahl), · 100 % für Prozent.', 'E = R : e, e ohne % einsetzen.'],
    loesung: (p) => { const sg = p.F / s0(p.d), e = p.dL / p.L0; return [`a) R = ${fmt(p.F)} N : ${n2(s0(p.d))} mm² = <b>${fmt(sg, 1)} N/mm²</b>`, `b) e = ${fmt(p.dL, 3)} mm : ${p.L0} mm = ${fmt(e, 6)} = <b>${fmt(e * 100, 4)} %</b>`, eq('E = R : e') + ` = ${fmt(sg, 1)} N/mm² : ${fmt(e, 6)} = <b>${fmt(sg / e, 0)} N/mm²</b>`, `Tabelle RB S. 117: ${p.w} ≈ ${fmt(E_MODUL.find((x) => x.w === p.w)!.E)} N/mm². Das RB rundet e im Beispiel auf 0,00086 und erhält 205 628 N/mm².`]; },
  }),

  task({
    id: 'wp21', karte: 'hooke', stufe: 2, familie: 'rechnen', src: `${RB} S. 118, 2. Beispiel`,
    title: 'Elastische Verlängerung eines Zugstabs',
    gen: buch({ d: 8, L0: 950, F: 9, w: 'Stahl, Stahlguss' }, () => ({ d: pick([6, 8, 10, 12, 16]), L0: rng(500, 3000, 50), F: rng(3, 15, 0.5), w: pick(['Stahl, Stahlguss', 'Al-Legierung', 'Cu-Legierung', 'EN-GJL-150'] as const) })),
    draw: (p) => B.zugstab({ d: `d = ${p.d} mm`, L0: `L_0 = ${fmt(p.L0)} mm`, dL: 'ΔL = ?', F: `F = ${fmt(p.F)} kN`, name: p.w }),
    text: (p) => `Ein Zugstab aus ${p.w} (E nach Tabelle RB S. 117: ${fmt(E_MODUL.find((x) => x.w === p.w)!.E)} N/mm²) mit ${l(`d = ${p.d} mm`)} und ${l(`L_0 = ${fmt(p.L0)} mm`)} wird mit ${f(`F = ${fmt(p.F)} kN`)} belastet. Berechne a) S<sub>0</sub>, b) die elastische Verlängerung ΔL.`,
    asks: (p) => [{ k: 'a) S_0', unit: 'mm²', v: s0(p.d), d: 2 }, { k: 'b) ΔL', unit: 'mm', v: dLelast(p.F * 1000, p.L0, s0(p.d), E_MODUL.find((x) => x.w === p.w)!.E), d: 3 }],
    fehler: (p) => [{ ask: 1, v: dLelast(p.F, p.L0, s0(p.d), E_MODUL.find((x) => x.w === p.w)!.E), msg: 'F in N einsetzen (kN · 1000).' }],
    tipps: () => ['Hooke: R = E · e mit R = F : S_0 und e = ΔL : L_0 (FK: σ_z = E · ε).', 'Daraus ΔL = F · L_0 : (S_0 · E).', 'Einheiten: N, mm, mm², N/mm² → ΔL in mm.'],
    loesung: (p) => { const E = E_MODUL.find((x) => x.w === p.w)!.E; return [`a) S<sub>0</sub> = π · (${p.d} mm)² : 4 = <b>${n2(s0(p.d))} mm²</b>`, eq('ΔL = F · L_0 : (S_0 · E)') + ` = ${fmt(p.F * 1000)} N · ${fmt(p.L0)} mm : (${n2(s0(p.d))} mm² · ${fmt(E)} N/mm²) = <b>${fmt(dLelast(p.F * 1000, p.L0, s0(p.d), E), 3)} mm</b>`]; },
  }),

  task({
    id: 'wp22', karte: 'hooke', stufe: 2, familie: 'rechnen', src: `${RB} S. 118, Aufgabe 2`,
    title: 'Hubseil: Spannung und Verlängerung',
    gen: buch({ n: 86, dd: 1.2, F: 30, L: 24 }, () => ({ n: pick([42, 86, 114, 144, 222]), dd: pick([0.8, 1, 1.2, 1.5]), F: rng(10, 50, 5), L: rng(8, 40, 2) })),
    draw: (p) => B.zugstab({ L0: `L_0 = ${p.L} m`, dL: 'ΔL = ?', F: `F = ${p.F} kN`, d: `${p.n} Drähte ⌀${fmt(p.dd)} mm`, seil: true }),
    text: (p) => `Ein Brückenkran trägt ${f(`F = ${p.F} kN`)}. Das Hubseil hat ${p.n} Einzeldrähte mit je ${l(`${fmt(p.dd)} mm`)} Durchmesser, E = 210 000 N/mm². Berechne a) den tragenden Querschnitt S<sub>0</sub>, b) die Zugspannung R, c) die Verlängerung ΔL bei ${l(`L_0 = ${p.L} m`)}.`,
    asks: (p) => { const S = p.n * s0(p.dd); return [{ k: 'a) S_0', unit: 'mm²', v: S, d: 2 }, { k: 'b) R', unit: 'N/mm²', v: (p.F * 1000) / S, d: 1 }, { k: 'c) ΔL', unit: 'mm', v: dLelast(p.F * 1000, p.L * 1000, S, 210000), d: 2 }]; },
    fehler: (p) => { const S = p.n * s0(p.dd); return [{ ask: 0, v: s0(p.dd), msg: 'Das ist nur ein Draht. Mal die Anzahl Drähte.' }, { ask: 2, v: dLelast(p.F * 1000, p.L, S, 210000), msg: 'L_0 in mm einsetzen (m · 1000).' }]; },
    tipps: () => ['S_0 = Anzahl · π · d² : 4', 'R = F : S_0', 'ΔL = F · L_0 : (S_0 · E), L_0 in mm.'],
    loesung: (p) => { const S = p.n * s0(p.dd); return [`a) S<sub>0</sub> = ${p.n} · π · (${fmt(p.dd)} mm)² : 4 = <b>${n2(S)} mm²</b>`, `b) R = ${fmt(p.F * 1000)} N : ${n2(S)} mm² = <b>${fmt(p.F * 1000 / S, 1)} N/mm²</b>`, eq('ΔL = F · L_0 : (S_0 · E)') + ` = ${fmt(p.F * 1000)} N · ${fmt(p.L * 1000)} mm : (${n2(S)} mm² · 210 000 N/mm²) = <b>${fmt(dLelast(p.F * 1000, p.L * 1000, S, 210000), 2)} mm</b>`]; },
  }),

  task({
    id: 'wp23', karte: 'hooke', stufe: 2, familie: 'rechnen', src: `${RB} S. 119, Aufgabe 4`,
    title: 'Dehnungsmessung am Brückenträger',
    gen: buch({ dL: 0.06, L: 9.2 }, () => ({ dL: rng(0.02, 0.07, 0.005), L: rng(4, 15, 0.2) })),
    draw: (p) => B.zugstab({ L0: 'Messlänge L_0 = 100 mm', dL: `ΔL = ${fmt(p.dL, 3)} mm`, F: 'F', name: 'Brückenträger S235JR' }),
    text: (p) => `An einem Brückenträger aus S235JR (E = 210 000 N/mm²) zeigt das Messgerät für die Messlänge ${l('L_0 = 100 mm')} die elastische Verlängerung ${l(`ΔL = ${fmt(p.dL, 3)} mm`)}. Berechne a) die Dehnung e (als Zahl), b) die Zugspannung R, c) die Gesamtverlängerung ΔL<sub>g</sub> des Trägers bei ${l(`L = ${fmt(p.L)} m`)}.`,
    asks: (p) => { const e = p.dL / 100; return [{ k: 'a) e', unit: '', v: e, d: 5 }, { k: 'b) R', unit: 'N/mm²', v: 210000 * e, d: 0 }, { k: 'c) ΔL_g', unit: 'mm', v: e * p.L * 1000, d: 2 }]; },
    fehler: (p) => [{ ask: 1, v: 210000 * p.dL, msg: 'e = ΔL : L_0, nicht ΔL allein.' }],
    tipps: () => ['e = ΔL : L_0', 'R = E · e (Hooke; FK: σ_z = E · ε)', 'Die Dehnung ist im ganzen Träger gleich: ΔL_g = e · L.'],
    loesung: (p) => { const e = p.dL / 100; return [`a) e = ${fmt(p.dL, 3)} mm : 100 mm = <b>${fmt(e, 5)}</b>`, eq('R = E · e') + ` = 210 000 N/mm² · ${fmt(e, 5)} = <b>${fmt(210000 * e, 0)} N/mm²</b>`, `c) ΔL<sub>g</sub> = e · L = ${fmt(e, 5)} · ${fmt(p.L * 1000)} mm = <b>${fmt(e * p.L * 1000, 2)} mm</b>`]; },
  }),

  task({
    id: 'wp24', karte: 'hooke', stufe: 2, familie: 'rechnen', src: `${RB} S. 118, Aufgabe 1`,
    title: 'Gummipuffer: E-Modul im Druckversuch',
    gen: buch({ F: 850, dL: 1.2, L0: 28, d: 30 }, () => ({ F: rng(400, 1500, 50), dL: rng(0.6, 2.5, 0.1), L0: rng(20, 40, 2), d: pick([20, 25, 30, 40]) })),
    text: (p) => `Ein Gummipuffer ${l(`⌀${p.d} mm`)}, ${l(`L_0 = ${p.L0} mm`)} wird mit ${f(`F = ${p.F} N`)} auf Druck belastet und verkürzt sich um ${l(`ΔL = ${fmt(p.dL)} mm`)}. Berechne a) die elastische Dehnung e (als Zahl), b) die Spannung σ, c) den E-Modul.`,
    draw: (p) => B.zugstab({ L0: `L_0 = ${p.L0} mm`, dL: `ΔL = ${fmt(p.dL)} mm`, F: `F = ${p.F} N`, d: `⌀${p.d} mm`, name: 'Gummi (Druck)' }),
    asks: (p) => { const e = p.dL / p.L0, sg = p.F / s0(p.d); return [{ k: 'a) e', unit: '', v: e, d: 4 }, { k: 'b) σ', unit: 'N/mm²', v: sg, d: 3 }, { k: 'c) E', unit: 'N/mm²', v: sg / e, d: 2 }]; },
    tipps: () => ['Hooke gilt auch für Druck.', 'e = ΔL : L_0, σ = F : S', 'E = σ : e. Gummi hat einen sehr kleinen E-Modul.'],
    loesung: (p) => { const e = p.dL / p.L0, sg = p.F / s0(p.d); return [`a) e = ${fmt(p.dL)} : ${p.L0} = <b>${fmt(e, 4)}</b>`, `b) σ = ${p.F} N : ${n2(s0(p.d))} mm² = <b>${fmt(sg, 3)} N/mm²</b>`, eq('E = σ : e') + ` = <b>${fmt(sg / e, 2)} N/mm²</b>`, 'Rund 10 000-mal weicher als Stahl.']; },
  }),

  task({
    id: 'wp25', karte: 'hooke', stufe: 1, familie: 'waswaere', src: 'eigene Aufgabe, E-Werte RB S. 117',
    title: 'Was wäre, wenn der Stab aus Aluminium ist?',
    gen: () => ({ w: pick(['Aluminium', 'Kupfer', 'Titanlegierung', 'EN-GJL-150'] as const), dL: rng(0.3, 1.2, 0.1) }),
    text: (p) => `Ein Stahlstab (E = 210 000 N/mm²) verlängert sich unter Last elastisch um ${l(`ΔL = ${fmt(p.dL)} mm`)}. Wie gross wäre ΔL bei gleicher Last und gleichen Massen aus ${p.w} (E = ${fmt(E_MODUL.find((x) => x.w === p.w)!.E)} N/mm²)?`,
    asks: (p) => [{ k: 'ΔL_neu', unit: 'mm', v: p.dL * 210000 / E_MODUL.find((x) => x.w === p.w)!.E, d: 2 }],
    fehler: (p) => [{ ask: 0, v: p.dL * E_MODUL.find((x) => x.w === p.w)!.E / 210000, msg: 'Umgekehrt: Kleinerer E-Modul = weicher = grössere Verlängerung.' }],
    tipps: () => ['ΔL = F · L_0 : (S_0 · E)', 'Nur E ändert sich: ΔL ist umgekehrt proportional zu E.', 'ΔL_neu = ΔL · E_Stahl : E_neu'],
    loesung: (p) => { const E = E_MODUL.find((x) => x.w === p.w)!.E; return [eq('ΔL_neu = ΔL · E_Stahl : E_neu') + ` = ${fmt(p.dL)} mm · 210 000 : ${fmt(E)} = <b>${fmt(p.dL * 210000 / E, 2)} mm</b>`, 'Die Festigkeit spielt hier keine Rolle, nur die Steifigkeit E.']; },
  }),

  task({
    id: 'wp26', karte: 'hooke', stufe: 1, familie: 'begruenden', src: `${RB} S. 117, FK S. 399`,
    title: 'Elastisch oder plastisch?',
    gen: () => ({ i: pick([0, 1]), p: pos() }),
    draw: () => B.sigmaEps({ k: kurveS({ Re: 300, Rm: 480, A: 25 }), xMax: 35, yMax: 600, zeigen: ['Re'], bereiche: true }),
    text: (p) => p.i === 0 ? 'Ein Bauteil wird bis unter die Streckgrenze R<sub>e</sub> belastet und dann entlastet. Was bleibt?' : 'Ein Bauteil wird über die Streckgrenze R<sub>e</sub> hinaus belastet und dann entlastet. Was bleibt?',
    asks: (p) => [wahl('Verformung', p.i === 0
      ? ['keine bleibende Verformung, es federt ganz zurück', 'eine bleibende Verformung von genau 0,2 %', 'eine bleibende Verformung bis zur Bruchdehnung']
      : ['eine bleibende Verformung, sie federt nur zum Teil zurück', 'keine bleibende Verformung, es federt ganz zurück', 'eine Verformung, die nach einigen Tagen verschwindet'],
    p.i === 0 ? ['', '0,2 % gilt für die Dehngrenze, nicht unterhalb R_e.', 'Bruchdehnung bleibt nur nach dem Bruch.'] : ['', 'Über R_e beginnt das plastische Fliessen.', 'Stahl kriecht bei Raumtemperatur nicht zurück.'], p.p % 3)],
    tipps: () => ['Bis R_e: gerader Teil, Hooke.', 'Elastisch = geht ganz zurück.', 'Plastisch = bleibt.'],
    loesung: () => ['Bis R<sub>e</sub> verformt sich der Werkstoff elastisch: R = E · e, die Verformung geht zurück.', 'Darüber kommt eine bleibende (plastische) Verformung dazu. Darum rechnet man Bauteile mit σ<sub>zul</sub> = R<sub>e</sub> : ν.'],
  }),

  task({
    id: 'wp27', karte: 'hooke', stufe: 2, familie: 'kette', src: `${RB} S. 119, Aufgabe 6`,
    title: 'Pendelstange: von der Dehnung zur Seilkraft',
    gen: buch({ eps: 0.0012, L: 1.8 }, () => ({ eps: rng(0.0004, 0.0014, 0.0001), L: rng(0.8, 3, 0.1) })),
    draw: () => B.pendelstange({ F: 'F = ?', Fs: 'F_s = ?', rohr: 'Rohr 30 × 4' }),
    text: (p) => `Ein Zugseil wird an einer Rolle um 90° umgelenkt. Eine Pendelstange hält die Rolle. Sie steht genau in der Mitte zwischen den zwei Seilstücken (45°). Die Stange ist ein Rohr 30 × 4 (Aussen-⌀ 30 mm, Wand 4 mm, E = 210 000 N/mm²). Unter Last misst man die Dehnung e = ${fmt(p.eps, 4)}. Berechne a) die Spannung R in der Stange, b) die Zugkraft F in der Stange, c) die Verlängerung ΔL bei ${l(`L_0 = ${fmt(p.L)} m`)} und d) die Seilkraft F_s.`,
    asks: (p) => { const sg = 210000 * p.eps, S = (Math.PI / 4) * (30 ** 2 - 22 ** 2); return [{ k: 'a) R', unit: 'N/mm²', v: sg, d: 0 }, { k: 'b) F', unit: 'kN', v: (sg * S) / 1000, d: 2 }, { k: 'c) ΔL', unit: 'mm', v: p.eps * p.L * 1000, d: 2 }, { k: 'd) F_s', unit: 'kN', v: seilkraft90(sg * S) / 1000, d: 2 }]; },
    fehler: (p) => {
      const F = (210000 * p.eps * (Math.PI / 4) * (30 ** 2 - 22 ** 2)) / 1000;
      return [
        { ask: 1, v: 210000 * p.eps * s0(30) / 1000, msg: 'Das Rohr ist hohl: S = π : 4 · (D² − d²) mit d = 30 − 2 · 4 = 22 mm.' },
        { ask: 3, v: F / 2, msg: 'F : 2 gilt nur, wenn beide Seilstücke parallel zur Stange ziehen. Hier ziehen sie 45° schräg dazu.' },
        { ask: 3, v: F * Math.SQRT2, msg: 'Umgekehrt: Die Stange trägt mehr als ein Seilstück. F_s ist kleiner als F.' },
      ];
    },
    tipps: () => ['R = E · e', 'Rohrquerschnitt S = π : 4 · (D² − d²), d = D − 2 · s.', 'F = R · S, ΔL = e · L_0. Beide Seilstücke ziehen mit F_s, jedes 45° zur Stange: F = 2 · F_s · cos 45°.'],
    loesung: (p) => { const sg = 210000 * p.eps, S = (Math.PI / 4) * (30 ** 2 - 22 ** 2); return [eq('R = E · e') + ` = 210 000 N/mm² · ${fmt(p.eps, 4)} = <b>${fmt(sg, 0)} N/mm²</b>`, `S = π : 4 · (30² − 22²) mm² = ${n2(S)} mm²; F = ${fmt(sg, 0)} N/mm² · ${n2(S)} mm² = <b>${fmt(sg * S / 1000, 2)} kN</b>`, `c) ΔL = e · L<sub>0</sub> = ${fmt(p.eps, 4)} · ${fmt(p.L * 1000)} mm = <b>${fmt(p.eps * p.L * 1000, 2)} mm</b>`, `d) ${eq('F = 2 · F_s · cos 45°')} → ${eq('F_s = F : (2 · cos 45°)')} = ${fmt(sg * S / 1000, 2)} kN : 1,414 = <b>${fmt(seilkraft90(sg * S) / 1000, 2)} kN</b>`]; },
  }),

  task({
    id: 'wp57', karte: 'hooke', stufe: 3, familie: 'kette', knobel: true, src: `${RB} S. 119, Aufgabe 7`,
    title: 'Flachriemen spannen: wie gross ist die Vorspannkraft?',
    gen: buch({ a: 1800, d: 580, x: 35, b: 100, s: 5, E: 80 }, () => ({ a: rng(800, 2400, 50), d: rng(200, 600, 20), x: rng(10, 40, 5), b: pick([40, 50, 63, 80, 100]), s: pick([3, 4, 5]), E: pick([80, 100, 150]) })),
    draw: (p) => B.flachriemen({ a: `a = ${p.a}`, d: `d = ${p.d}`, x: String(p.x) }),
    text: (p) => `Ein Flachriemen läuft über zwei gleich grosse Scheiben (${l(`d = ${p.d} mm`)}). Der Achsabstand ist ${l(`a = ${p.a} mm`)}. Zum Spannen schiebt man eine Scheibe um ${l(`${p.x} mm`)} nach aussen. Riemen ${l(`${p.b} × ${p.s} mm`)}, E = ${p.E} N/mm², ohne Reibung zwischen Riemen und Scheiben. Berechne a) die Verlängerung ΔL der Innenseite, b) die Dehnung e in Prozent, c) die Zugspannung R und d) die Vorspannkraft F im Riemen.`,
    asks: (p) => { const q = riemenSpannen(p); return [{ k: 'a) ΔL', unit: 'mm', v: q.dL, d: 0 }, { k: 'b) e', unit: '%', v: q.e * 100, d: 3 }, { k: 'c) R', unit: 'N/mm²', v: q.R, d: 3 }, { k: 'd) F', unit: 'N', v: q.F, d: 0 }]; },
    fehler: (p) => {
      const q = riemenSpannen(p);
      return [
        { ask: 0, v: p.x, msg: 'Der Riemen hat oben und unten ein gerades Stück. Beide werden länger: ΔL = 2 · Verschiebung.' },
        { ask: 1, v: (q.dL / (2 * p.a)) * 100, msg: 'Zur Riemenlänge gehören auch die zwei Halbkreise: L_0 = 2 · a + π · d.' },
        { ask: 1, v: (q.dL / (2 * p.a + 2 * Math.PI * p.d)) * 100, msg: 'Zwei Halbkreise geben zusammen einen Kreis: nur einmal π · d.' },
        { ask: 3, v: 2 * q.F, msg: 'Gefragt ist die Kraft im Riemen, also an einer Schnittstelle. 2 · F wirkt auf die Achse.' },
      ];
    },
    tipps: () => ['Wie viele gerade Riemenstücke werden länger, wenn die Achse wegrückt?', 'Riemenlänge innen: L_0 = 2 · a + π · d.', 'e = ΔL : L_0, R = E · e, F = R · S mit S = b · s.'],
    loesung: (p) => { const q = riemenSpannen(p); return [
      `${FOZ} ${eq('F = E · ΔL : L_0 · S')}`,
      `a) ΔL = 2 · ${p.x} mm = <b>${q.dL} mm</b> (oben und unten)`,
      `b) L<sub>0</sub> = 2 · ${p.a} + π · ${p.d} = ${fmt(q.L0, 0)} mm; e = ${q.dL} : ${fmt(q.L0, 0)} = ${fmt(q.e, 5)} = <b>${fmt(q.e * 100, 3)} %</b>`,
      `c) R = E · e = ${p.E} N/mm² · ${fmt(q.e, 5)} = <b>${fmt(q.R, 3)} N/mm²</b>`,
      `d) S = ${p.b} · ${p.s} = ${p.b * p.s} mm²; F = ${fmt(q.R, 3)} · ${p.b * p.s} = <b>${fmt(q.F, 0)} N</b>`,
    ]; },
  }),
  task({
    id: 'wp58', karte: 'angabe', stufe: 2, familie: 'rechnen', src: `${TB} S. 209`,
    title: 'Martenshärte aus Kraft und Eindringtiefe',
    gen: () => ({ F: pick([0.5, 1, 2, 5, 10]), HM: pick([1200, 1800, 2400, 3500, 5000]) }),
    draw: (p) => B.martens({ F: `F = ${fmt(p.F)} N`, h: `h = ${fmt(hMartens(p), 2)} µm` }),
    text: (p) => `Eine dünne Schicht wird nach Martens geprüft. Bei der Prüfkraft ${f(`F = ${fmt(p.F)} N`)} dringt die Pyramide ${l(`h = ${fmt(hMartens(p), 2)} µm`)} tief ein. Berechne a) h in mm und b) die Martenshärte HM.`,
    asks: (p) => { const h = hMartens(p) / 1000; return [{ k: 'a) h', unit: 'mm', v: h, d: 5 }, { k: 'b) HM', unit: 'N/mm²', v: hm(p.F, h), d: 0 }]; },
    fehler: (p) => { const h = hMartens(p) / 1000; return [
      { ask: 0, v: h * 10, msg: '1 mm = 1000 µm. Teile durch 1000, nicht durch 100.' },
      { ask: 1, v: p.F / (26.43 * h), msg: 'Die Eindringtiefe steht im Quadrat: h².' },
      { ask: 1, v: p.F / (h * h), msg: 'Der Faktor 26,43 fehlt. 26,43 · h² ist die Oberfläche des Eindrucks.' },
    ]; },
    tipps: () => ['µm in mm: durch 1000.', 'HM = F : (26,43 · h²), h in mm.', 'Zuerst h² rechnen. Das ist eine sehr kleine Zahl.'],
    loesung: (p) => { const h = hMartens(p) / 1000; return [`${FOZ} ${eq('HM = F : (26,43 · h²)')}`, `a) h = ${fmt(hMartens(p), 2)} µm : 1000 = <b>${fmt(h, 5)} mm</b>`, `b) HM = ${fmt(p.F)} N : (26,43 · (${fmt(h, 5)} mm)²) = <b>${fmt(hm(p.F, h), 0)} N/mm²</b>`, 'Gemessen wird unter Last, während die Kraft wächst. Darum geht es auch bei sehr dünnen Schichten.']; },
  }),
  task({
    id: 'wp28', karte: 'hooke', stufe: 2, familie: 'kette', src: `${RB} S. 118–119, Aufgaben 3 und 5`,
    title: 'Hooke bei Federn: Niederhalter',
    gen: buch({ FN: 400, n: 8, R: 17.7, s: 14 }, () => ({ FN: rng(200, 800, 50), n: pick([4, 6, 8]), R: rng(8, 25, 0.5), s: rng(8, 20, 1) })),
    text: (p) => `Ein Niederhalter beim Tiefziehen braucht am Anfang ${f(`F_N = ${p.FN} N`)}. Sie kommt von ${p.n} gleichen Druckfedern mit der Federrate R = ${fmt(p.R)} N/mm (Hooke: F = R · s). Berechne a) den Vorspannweg s<sub>1</sub> je Feder, b) die Kraftänderung ΔF je Feder nach ${l(`s = ${p.s} mm`)} Hub, c) die Niederhalterkraft F<sub>N1</sub> nach dem Hub.`,
    asks: (p) => [{ k: 'a) s_1', unit: 'mm', v: p.FN / p.n / p.R, d: 2 }, { k: 'b) ΔF', unit: 'N', v: p.R * p.s, d: 1 }, { k: 'c) F_N1', unit: 'N', v: p.FN + p.n * p.R * p.s, d: 0 }],
    fehler: (p) => [{ ask: 0, v: p.FN / p.R, msg: 'Die Kraft verteilt sich auf alle Federn: zuerst durch die Anzahl teilen.' }, { ask: 2, v: p.FN + p.R * p.s, msg: 'Alle Federn werden weiter zusammengedrückt: ΔF mal Anzahl Federn.' }],
    tipps: () => ['Kraft je Feder = F_N : Anzahl.', 's_1 = F : R, ΔF = R · Δs.', 'F_N1 = F_N + Anzahl · ΔF'],
    loesung: (p) => [`a) Je Feder ${fmt(p.FN / p.n, 1)} N; s<sub>1</sub> = ${fmt(p.FN / p.n, 1)} N : ${fmt(p.R)} N/mm = <b>${fmt(p.FN / p.n / p.R, 2)} mm</b>`, eq('ΔF = R · Δs') + ` = ${fmt(p.R)} N/mm · ${p.s} mm = <b>${fmt(p.R * p.s, 1)} N</b>`, `c) F<sub>N1</sub> = ${p.FN} N + ${p.n} · ${fmt(p.R * p.s, 1)} N = <b>${fmt(p.FN + p.n * p.R * p.s, 0)} N</b>`, 'Mehr zu Federn: Physik «Arbeit, Energie» und Maschinen «Federn».'],
  }),

  task({
    id: 'wp29', karte: 'hooke', stufe: 2, familie: 'fehler', src: 'eigene Aufgabe',
    title: 'Fehler finden: E-Modul viel zu klein',
    gen: () => ({ sg: rng(100, 200, 10), e: rng(0.05, 0.09, 0.001), p: pos() }),
    text: (p) => `Leon rechnet: R = ${p.sg} N/mm², e = ${fmt(p.e, 3)} %. «E = ${p.sg} : ${fmt(p.e, 3)} = ${fmt(p.sg / p.e, 0)} N/mm².» Für Stahl erwartet er 210 000 N/mm². Was hat er falsch gemacht?`,
    asks: (p) => [wahl('Fehler', [
      'e in % eingesetzt statt als Zahl (: 100)',
      'R in N/m² statt in N/mm² eingesetzt',
      'E mit R · e statt mit R : e berechnet',
      'e mit L_u statt mit L_0 berechnet',
    ], ['', 'N/mm² ist richtig. Die Abweichung ist genau Faktor 100.', 'Er hat geteilt, das ist richtig.', 'Das würde nur wenig ändern, nicht Faktor 100.'], p.p % 4)],
    tipps: () => ['Vergleiche sein Resultat mit 210 000: Welcher Faktor fehlt?', 'Faktor 100 → Prozent.', `e = ${fmt(0.087, 3)} % = 0,00087.`],
    loesung: (p) => [`e = ${fmt(p.e, 3)} % = ${fmt(p.e / 100, 5)}`, eq('E = R : e') + ` = ${p.sg} : ${fmt(p.e / 100, 5)} = <b>${fmt(p.sg / (p.e / 100), 0)} N/mm²</b>`],
  }),

  // ============================================================ Kerbschlag und Dauerfestigkeit
  task({
    id: 'wp30', karte: 'kerb', stufe: 1, familie: 'begruenden', src: `${FK} S. 400, Wiederholung 3`,
    title: 'Wie läuft der Kerbschlagbiegeversuch?',
    gen: () => ({ p: pos() }),
    draw: () => B.pendel({ h1: 'h_1', h2: 'h_2', kerb: 'V' }),
    text: () => 'Welche Beschreibung des Kerbschlagbiegeversuchs nach Charpy stimmt?',
    asks: (p) => [wahl('Ablauf', [
      'Ein Pendelhammer schlägt eine gekerbte Probe mit einem Schlag durch',
      'Ein Pendelhammer drückt langsam auf eine gekerbte Probe bis zum Riss',
      'Eine gekerbte Probe wird viele Male hin und her gebogen bis zum Bruch',
      'Eine Kugel wird auf die Probe fallen gelassen, gemessen wird der Rückprall',
    ], ['', 'Der Versuch ist schlagartig (dynamisch), nicht langsam.', 'Das ist der Hin- und Herbiegeversuch.', 'Das ist das Rückprallverfahren der mobilen Härteprüfung.'], p.p % 4)],
    tipps: () => ['Gemessen wird die verbrauchte Schlagarbeit.', 'Je zäher der Werkstoff, desto mehr Arbeit braucht der Schlag.', 'Höhenunterschied Start – Umkehrpunkt = Mass für die Arbeit.'],
    loesung: () => ['Der Pendelhammer fällt aus der Höhe h<sub>1</sub>, trifft die Probe gegenüber der Kerbe und schwingt nur noch bis h<sub>2</sub>.', 'Die verbrauchte Kerbschlagarbeit (in J) zeigt die Zähigkeit, z. B. KU = 68 J.'],
  }),

  task({
    id: 'wp31', karte: 'kerb', stufe: 2, familie: 'rechnen', src: 'eigene Aufgabe nach FK S. 400',
    title: 'Kerbschlagarbeit aus den Pendelhöhen',
    gen: () => ({ m: pick([15, 20, 22, 25]), h1: rng(1.2, 1.6, 0.05), h2: rng(0.3, 1.1, 0.05) }),
    draw: (p) => B.pendel({ h1: `h_1 = ${fmt(p.h1)} m`, h2: `h_2 = ${fmt(p.h2)} m`, m: `m = ${p.m} kg` }),
    text: (p) => `Ein Pendelhammer mit ${v(`m = ${p.m} kg`)} startet auf ${l(`h_1 = ${fmt(p.h1)} m`)} über dem tiefsten Punkt. Nach dem Durchschlagen der Probe schwingt er noch bis ${l(`h_2 = ${fmt(p.h2)} m`)}. Berechne a) das Arbeitsvermögen W<sub>1</sub> am Start, b) die verbrauchte Kerbschlagarbeit (g = 9,81 m/s²).`,
    asks: (p) => [{ k: 'a) W_1', unit: 'J', v: p.m * 9.81 * p.h1, d: 1 }, { k: 'b) W_v', unit: 'J', v: p.m * 9.81 * (p.h1 - p.h2), d: 1 }],
    fehler: (p) => [{ ask: 1, v: p.m * 9.81 * p.h2, msg: 'Das ist die Energie, die übrig bleibt. Verbraucht ist die Differenz h_1 − h_2.' }].filter((x) => Math.abs(p.h1 - 2 * p.h2) > 0.05 * p.h1),
    tipps: () => ['Lageenergie W = m · g · h.', 'Verbraucht wird die Differenz der Lageenergien.', 'W_v = m · g · (h_1 − h_2)'],
    loesung: (p) => [`a) W<sub>1</sub> = ${p.m} kg · 9,81 m/s² · ${fmt(p.h1)} m = <b>${fmt(p.m * 9.81 * p.h1, 1)} J</b>`, eq('W_v = m · g · (h_1 − h_2)') + ` = ${p.m} · 9,81 · (${fmt(p.h1)} − ${fmt(p.h2)}) J = <b>${fmt(p.m * 9.81 * (p.h1 - p.h2), 1)} J</b>`],
  }),

  task({
    id: 'wp32', karte: 'kerb', stufe: 1, familie: 'bild', src: `${TB} S. 206`,
    title: 'Kerbschlag-Angabe lesen',
    gen: () => ({ i: pick([0, 1, 2, 3]), p: pos() }),
    text: (p) => `Im Prüfbericht steht «${KERB_ANG[p.i].t}». Was bedeutet das?`,
    asks: (p) => {
      const o = [p.i, ...[0, 1, 2, 3].filter((i) => i !== p.i)];
      return [wahl('Bedeutung', o.map((i) => KERB_ANG[i].b), o.map((i, j) => (j === 0 ? '' : `Das wäre «${KERB_ANG[i].t}».`)), p.p % 4)];
    },
    tipps: () => ['U oder V = Form der Kerbe.', 'Zahl danach = Radius der Hammerfinne in mm.', 'Zahl ohne Leerzeichen dahinter = Arbeitsvermögen des Pendels (fehlt sie: 300 J).'],
    loesung: (p) => [`«${KERB_ANG[p.i].t}»: ${KERB_ANG[p.i].b}.`, 'TB: KU 8 = 174 J heisst U-Kerb, Finne R = 8 mm, 174 J verbraucht, Pendel mit 300 J.'],
  }),

  task({
    id: 'wp33', karte: 'kerb', stufe: 3, familie: 'kette', src: 'eigene Aufgabe, Kerbschlag-Symbole TB S. 131',
    title: 'Erfüllt der Stahl seine Kerbschlag-Gütegruppe?',
    gen: () => {
      const z = pick(['JR', 'J0', 'J2', 'K2'] as const); const k = kerb(z)!;
      const gut = Math.random() < 0.5;
      const m = k.arbeit + (gut ? rng(2, 15, 1) : -rng(2, 8, 1));
      const w = [m + rng(-4, 4, 1), m + rng(-4, 4, 1)]; const w3 = 3 * m - w[0] - w[1];
      return { z, werte: [w[0], w[1], w3], p: pos() };
    },
    draw: (p) => B.pendel({ h1: 'h_1', h2: 'h_2', kerb: 'V' }),
    text: (p) => { const k = kerb(p.z)!; return `Ein Blech aus S355${p.z} wird bei ${gradC(k.temp)} mit drei V-Kerb-Proben geprüft: KV = ${p.werte.join(' J, ')} J. Annahme: Der Mittelwert muss die Mindest-Kerbschlagarbeit der Gütegruppe erreichen. a) Mittelwert? b) Erfüllt?`; },
    asks: (p) => { const k = kerb(p.z)!, mw = (p.werte[0] + p.werte[1] + p.werte[2]) / 3, ok = mw >= k.arbeit; return [{ k: 'a) Mittelwert', unit: 'J', v: mw, d: 1 }, wahl('b) Ergebnis', ok ? ['erfüllt: Mittelwert reicht aus', 'nicht erfüllt: Mittelwert zu klein'] : ['nicht erfüllt: Mittelwert zu klein', 'erfüllt: Mittelwert reicht aus'], ['', `${p.z} verlangt ${k.arbeit} J (J 27, K 40, L 60).`], p.p % 2)]; },
    tipps: () => ['J = 27 J, K = 40 J, L = 60 J.', 'Zweites Zeichen = Prüftemperatur: R +20 °C, 0 0 °C, 2 −20 °C.', 'Mittelwert = Summe : 3, dann vergleichen.'],
    loesung: (p) => { const k = kerb(p.z)!, mw = (p.werte[0] + p.werte[1] + p.werte[2]) / 3; return [`${p.z}: mindestens ${k.arbeit} J bei ${gradC(k.temp)} (Kapitel Stahlbezeichnungen).`, `a) (${p.werte.join(' + ')}) J : 3 = <b>${fmt(mw, 1)} J</b>`, `b) ${fmt(mw, 1)} J ${mw >= k.arbeit ? '≥' : '<'} ${k.arbeit} J: <b>${mw >= k.arbeit ? 'erfüllt' : 'nicht erfüllt'}</b>`]; },
  }),

  task({
    id: 'wp34', karte: 'kerb', stufe: 2, familie: 'bild', src: `${FK} S. 405, Bild 4`,
    title: 'Wöhlerkurve ablesen',
    gen: buch({ Re: 600, sD: 180, sA: 500 }, () => ({ Re: rng(500, 800, 50), sD: rng(150, 350, 10), sA: 0 })),
    draw: (p) => B.woehler(woe(p), { sMax: Math.ceil(p.Re / 100) * 100 }),
    text: (p) => `Die Wöhlerkurve gilt für einen legierten Stahl bei Wechselbelastung. a) Wie gross ist die Dauerschwingfestigkeit σ<sub>D</sub>? b) Nach etwa wie vielen Schwingspielen bricht eine Probe bei σ<sub>A</sub> = ${sA(p)} N/mm²?`,
    asks: (p) => [{ k: 'a) σ_D', unit: 'N/mm²', v: p.sD, tol: 0.04 }, { k: 'b) N', unit: '', v: woehlerN(woe(p), sA(p)), tol: 0.25, d: 0 }],
    tipps: () => ['σ_D: dort, wo die Kurve waagrecht wird.', 'Die N-Achse ist logarithmisch: 10³, 10⁴, 10⁵ …', `Von σ_A waagrecht zur Kurve, dann senkrecht nach unten.`],
    loesung: (p) => [`a) Waagrechter Teil: σ<sub>D</sub> = <b>${p.sD} N/mm²</b>. Darunter ist der Stahl dauerfest.`, `b) Bei ${sA(p)} N/mm² etwa <b>${fmt(Math.round(woehlerN(woe(p), sA(p)) / 100) * 100)}</b> Schwingspiele: zeitfest, dann Bruch.`, 'FK-Beispiel: 500 N/mm² → rund 5000 Schwingspiele.'],
    loesungsbild: (p) => B.woehler(woe(p), { sMax: Math.ceil(p.Re / 100) * 100, zeigeD: true, punkt: { N: woehlerN(woe(p), sA(p)), s: sA(p) } }),
  }),

  task({
    id: 'wp35', karte: 'kerb', stufe: 1, familie: 'begruenden', src: `${FK} S. 405`,
    title: 'Dauerfest oder zeitfest?',
    gen: () => { const w = { Re: 600, sD: rng(150, 300, 10), ND: 1e6 }; const ueber = Math.random() < 0.5; return { ...w, s: ueber ? w.sD + rng(30, 200, 10) : w.sD - rng(20, 80, 10), p: pos() }; },
    draw: (p) => B.woehler({ Re: p.Re, sD: p.sD, ND: p.ND }, { zeigeD: true }),
    text: (p) => `Eine Welle aus diesem Stahl wird wechselnd mit σ<sub>A</sub> = ${p.s} N/mm² belastet. Was gilt?`,
    asks: (p) => { const zeit = p.s > p.sD; return [wahl('Verhalten', zeit ? ['zeitfest: Bruch nach einer gewissen Zahl Lastwechsel', 'dauerfest: hält beliebig viele Lastwechsel aus', 'gewaltfest: bricht beim ersten Lastwechsel'] : ['dauerfest: hält beliebig viele Lastwechsel aus', 'zeitfest: Bruch nach einer gewissen Zahl Lastwechsel', 'gewaltfest: bricht beim ersten Lastwechsel'],
      zeit ? ['', `σ_A liegt über σ_D = ${p.sD} N/mm².`, 'Dafür müsste σ_A über der Zugfestigkeit liegen.'] : ['', `σ_A liegt unter σ_D = ${p.sD} N/mm².`, 'Dafür müsste σ_A über der Zugfestigkeit liegen.'], p.p % 3)]; },
    tipps: () => ['Vergleiche σ_A mit σ_D.', 'Unter σ_D: dauerfest.', 'Über σ_D: zeitfest, Dauerbruch nach N Schwingspielen.'],
    loesung: (p) => [`σ<sub>A</sub> = ${p.s} N/mm² ${p.s > p.sD ? '>' : '<'} σ<sub>D</sub> = ${p.sD} N/mm²: <b>${p.s > p.sD ? 'zeitfest' : 'dauerfest'}</b>.`, 'Achtung: Ein Dauerbruch kann weit unter der Streckgrenze entstehen.'],
  }),

  task({
    id: 'wp36', karte: 'kerb', stufe: 2, familie: 'rechnen', src: `${TB} S. 206, Beispiel`,
    title: 'Umlaufbiegeversuch: Biegekraft einstellen',
    gen: buch({ d: 10, l: 100, La: 150 }, () => ({ d: pick([6, 8, 10, 12]), l: rng(60, 150, 10), La: rng(100, 400, 10) })),
    draw: (p) => B.umlauf({ d: `d = ${p.d} mm`, l: `l = ${p.l} mm`, F: 'F = ?' }),
    text: (p) => `Eine Umlaufbiegeprobe ${l(`d = ${p.d} mm`)} soll mit der Lastamplitude L<sub>a</sub> = ${p.La} N/mm² wechselnd gebogen werden. Lagerabstand ${l(`l = ${p.l} mm`)}. Berechne a) das Widerstandsmoment W, b) die einzustellende Biegekraft F.`,
    asks: (p) => [{ k: 'a) W', unit: 'mm³', v: wBiege(p.d), d: 2 }, { k: 'b) F', unit: 'N', v: fUmlauf(p.La, p.d, p.l), d: 1 }],
    fehler: (p) => [{ ask: 0, v: (Math.PI * p.d ** 3) / 16, msg: 'Das ist W_p (Torsion). Für Biegung: W = π · d³ : 32.' }],
    tipps: () => ['W = π · d³ : 32', 'Biegemoment M = F · l = L_a · W', 'F = L_a · W : l'],
    loesung: (p) => [`a) W = π · (${p.d} mm)³ : 32 = <b>${n2(wBiege(p.d))} mm³</b>`, eq('F = L_a · W : l') + ` = ${p.La} N/mm² · ${n2(wBiege(p.d))} mm³ : ${p.l} mm = <b>${fmt(fUmlauf(p.La, p.d, p.l), 1)} N</b>`],
  }),

  task({
    id: 'wp37', karte: 'kerb', stufe: 1, familie: 'begruenden', src: `${FK} S. 405, 407 Wiederholung 1`,
    title: 'Wie sieht eine Dauerbruchfläche aus?',
    gen: () => ({ p: pos() }),
    text: () => 'Eine Welle ist nach langer Laufzeit gebrochen. Woran erkennst du an der Bruchfläche einen Dauerbruch (Ermüdungsbruch)?',
    asks: (p) => [wahl('Merkmale', [
      'Anriss, Rastlinien auf glatter Fläche, rauer Restbruch',
      'ganze Fläche rau und körnig, Probe stark eingeschnürt',
      'ganze Fläche glänzend glatt, ohne Linien und ohne Anriss',
      'Fläche schräg unter 45°, mit vielen kleinen Kratern',
    ], ['', 'Das passt zu einem zähen Gewaltbruch nach Überlast.', 'Ohne Rastlinien und Restbruch fehlt der Fortschritt des Risses.', 'Das ist ein Scher-/Torsionsbild eines Gewaltbruchs.'], p.p % 4)],
    tipps: () => ['Der Riss wächst bei jedem Lastwechsel ein wenig.', 'Dabei entstehen Linien wie Jahrringe.', 'Am Schluss bricht der Rest auf einmal (Gewaltbruch).'],
    loesung: () => ['Dauerbruch: Anriss (oft an einer Kerbe), Dauerbruchfläche mit Rastlinien, Gewaltbruch-Restfläche.', 'Gegenmittel: Kerben vermeiden (Radien), glatte Oberfläche, σ<sub>A</sub> unter σ<sub>D</sub>.'],
  }),

  // ============================================================ Härteprüfung rechnen
  task({
    id: 'wp38', karte: 'haerte', stufe: 2, familie: 'rechnen', src: `${FK} S. 402, Beispiel`,
    title: 'Brinellhärte berechnen',
    gen: buch({ D: 2.5, F: 1839, d1: 1.35, d2: 1.35 }, () => {
      const D = pick([2.5, 5, 10]); const F = fAusGrad(30, D);
      const d = Math.round(D * rng(0.28, 0.55, 0.01) * 100) / 100; const dd = Math.round(D * rng(-0.01, 0.01, 0.002) * 100) / 100;
      return { D, F: Math.round(F * 10) / 10, d1: Math.round((d + dd) * 100) / 100, d2: Math.round((d - dd) * 100) / 100 };
    }),
    draw: (p) => B.brinell({ D: `D = ${fmt(p.D)} mm`, d: 'd = ?', unten: [`d_1 = ${fmt(p.d1, 2)} mm`, `d_2 = ${fmt(p.d2, 2)} mm`], F: `F = ${fmt(p.F)} N` }),
    text: (p) => `Brinellprüfung mit Hartmetallkugel ${l(`D = ${fmt(p.D)} mm`)} und ${f(`F = ${fmt(p.F)} N`)}. Gemessen: ${l(`d_1 = ${fmt(p.d1, 2)} mm`)}, ${l(`d_2 = ${fmt(p.d2, 2)} mm`)}. Berechne a) den mittleren Eindruckdurchmesser d, b) die Brinellhärte.`,
    asks: (p) => [{ k: 'a) d', unit: 'mm', v: mittel(p.d1, p.d2), d: 3 }, { k: 'b) Härte', unit: 'HBW', v: hbw(p.F, p.D, mittel(p.d1, p.d2)), d: 0 }],
    fehler: (p) => [{ ask: 1, v: hbw(p.F, p.D, mittel(p.d1, p.d2)) / 2, msg: 'Faktor: 0,204 = 2 · 0,102. Du hast 0,102 genommen.' }],
    tipps: () => ['d = (d_1 + d_2) : 2', 'HBW = 0,204 · F : (π · D · (D − √(D² − d²)))', 'Zuerst die Wurzel, dann die Klammer, dann teilen.'],
    loesung: (p) => {
      const d = mittel(p.d1, p.d2), w = Math.sqrt(p.D ** 2 - d ** 2);
      return [`a) d = (${fmt(p.d1, 2)} + ${fmt(p.d2, 2)}) : 2 = <b>${fmt(d, 3)} mm</b>`, eq('HBW = 0,204 · F : (π · D · (D − √(D² − d²)))'),
        `√(${fmt(p.D)}² − ${fmt(d, 3)}²) = ${fmt(w, 4)} mm; D − √… = ${fmt(p.D - w, 4)} mm`, `HBW = 0,204 · ${fmt(p.F)} : (π · ${fmt(p.D)} · ${fmt(p.D - w, 4)}) = <b>${fmt(hbw(p.F, p.D, d), 0)} HBW</b>`,
        'FK-Beispiel: D = 2,5 mm, F = 1839 N, d = 1,35 mm → 121 HBW.'];
    },
  }),

  task({
    id: 'wp39', karte: 'haerte', stufe: 2, familie: 'rechnen', src: `${FK} S. 404, Wiederholung 5`,
    title: 'Vickershärte berechnen',
    gen: buch({ k: 'HV50', d1: 0.35, d2: 0.39 }, () => {
      const z = pick(HV_KRAFT.filter((x) => ['HV10', 'HV30', 'HV50', 'HV5', 'HV1'].includes(x.k))); const H = rng(150, 800, 10);
      const d = Math.sqrt(0.1891 * z.F / H); const dd = d * rng(-0.04, 0.04, 0.01);
      const r = (x: number) => Math.round(x * 1000) / 1000;
      return { k: z.k, d1: r(d + dd), d2: r(d - dd) };
    }),
    draw: (p) => B.vickers({ unten: [`d_1 = ${fmt(p.d1, 3)} mm`, `d_2 = ${fmt(p.d2, 3)} mm`], F: `F = ${fmt(HV_KRAFT.find((x) => x.k === p.k)!.F, 2)} N` }),
    text: (p) => `Vickersprüfung ${p.k} an einem Werkstück. Eindruckdiagonalen ${l(`d_1 = ${fmt(p.d1, 3)} mm`)} und ${l(`d_2 = ${fmt(p.d2, 3)} mm`)}. a) Prüfkraft F (TB S. 208), b) mittlere Diagonale d, c) Vickershärte.`,
    asks: (p) => { const F = HV_KRAFT.find((x) => x.k === p.k)!.F, d = mittel(p.d1, p.d2); return [{ k: 'a) F', unit: 'N', v: F, d: 2 }, { k: 'b) d', unit: 'mm', v: d, d: 4 }, { k: 'c) Härte', unit: 'HV', v: hv(F, d), d: 0 }]; },
    fehler: (p) => { const F = HV_KRAFT.find((x) => x.k === p.k)!.F, d = mittel(p.d1, p.d2); return [{ ask: 2, v: 0.1891 * F / d, msg: 'Die Diagonale gehört ins Quadrat: d².' }]; },
    tipps: () => ['Prüfkraft = Kraftzahl · 9,80665 N (HV50 → 490,3 N).', 'd = (d_1 + d_2) : 2', 'HV = 0,1891 · F : d² (FK: 0,189)'],
    loesung: (p) => { const F = HV_KRAFT.find((x) => x.k === p.k)!.F, d = mittel(p.d1, p.d2); return [`a) ${p.k}: F = ${fmt(hvZahl(p.k))} · 9,80665 N = <b>${fmt(F, 2)} N</b>`, `b) d = (${fmt(p.d1, 3)} + ${fmt(p.d2, 3)}) : 2 = <b>${fmt(d, 4)} mm</b>`, eq('HV = 0,1891 · F : d²') + ` = 0,1891 · ${fmt(F, 2)} : ${fmt(d, 4)}² = <b>${fmt(hv(F, d), 0)} HV</b>`, `Mit dem FK-Faktor 0,189: ${fmt((0.189 * F) / d ** 2, 0)} HV, praktisch gleich.`]; },
  }),

  task({
    id: 'wp40', karte: 'haerte', stufe: 2, familie: 'rechnen', src: `${TB} S. 208`,
    title: 'Rockwellhärte aus der Eindringtiefe',
    gen: () => { const c = Math.random() < 0.6; return { c, h: c ? rng(0.06, 0.15, 0.002) : rng(0.08, 0.2, 0.002) }; },
    draw: (p) => B.rockwell({ h: `h = ${fmt(p.h, 3)} mm` }),
    text: (p) => `Bei einer Rockwellprüfung ${p.c ? 'HRC (Diamantkegel)' : 'HRBW (Hartmetallkugel)'} bleibt die Eindringtiefe ${l(`h = ${fmt(p.h, 3)} mm`)}. Wie gross ist der Härtewert?`,
    asks: (p) => [{ k: 'Härte', unit: p.c ? 'HRC' : 'HRBW', v: p.c ? hrc(p.h) : hrbw(p.h), d: 1 }],
    fehler: (p) => [{ ask: 0, v: p.c ? hrbw(p.h) : hrc(p.h), msg: p.c ? 'Bei HRC rechnet man mit 100, 130 gilt für HRBW und HRFW.' : 'Bei HRBW rechnet man mit 130, 100 gilt für HRA und HRC.' }],
    tipps: () => ['Jede 0,002 mm Eindringtiefe = 1 Rockwell-Einheit.', 'HRA, HRC = 100 − h : 0,002 mm', 'HRBW, HRFW = 130 − h : 0,002 mm'],
    loesung: (p) => [p.c ? eq('HRC = 100 − h : 0,002 mm') : eq('HRBW = 130 − h : 0,002 mm'), `${p.c ? 100 : 130} − ${fmt(p.h, 3)} : 0,002 = ${p.c ? 100 : 130} − ${fmt(p.h / 0.002, 1)} = <b>${fmt(p.c ? hrc(p.h) : hrbw(p.h), 1)} ${p.c ? 'HRC' : 'HRBW'}</b>`, 'Tiefer Eindruck = weicher Werkstoff = kleinerer Wert.'],
  }),

  task({
    id: 'wp41', karte: 'haerte', stufe: 3, familie: 'umgekehrt', src: 'eigene Aufgabe nach TB S. 208',
    title: 'Umgekehrt: Welche Diagonale erwartest du?',
    gen: () => ({ H: rng(200, 750, 10), k: pick(['HV10', 'HV30', 'HV50', 'HV5']) }),
    draw: (p) => B.vickers({ unten: ['d = ?'], F: `F = ${fmt(HV_KRAFT.find((x) => x.k === p.k)!.F, 2)} N` }),
    text: (p) => `Ein Teil soll ${p.H} ${p.k.replace('HV', 'HV ')} haben. Wie gross muss die mittlere Eindruckdiagonale d sein? (HV = 0,1891 · F : d²)`,
    asks: (p) => [{ k: 'd', unit: 'mm', v: Math.sqrt(0.1891 * HV_KRAFT.find((x) => x.k === p.k)!.F / p.H), d: 4 }],
    fehler: (p) => [{ ask: 0, v: 0.1891 * HV_KRAFT.find((x) => x.k === p.k)!.F / p.H, msg: 'Das ist d². Noch die Wurzel ziehen.' }],
    tipps: () => ['Formel nach d² umstellen.', 'd² = 0,1891 · F : HV', 'd = √(0,1891 · F : HV)'],
    loesung: (p) => { const F = HV_KRAFT.find((x) => x.k === p.k)!.F; return [`${p.k}: F = ${fmt(F, 2)} N`, eq('d = √(0,1891 · F : HV)') + ` = √(0,1891 · ${fmt(F, 2)} : ${p.H}) = <b>${fmt(Math.sqrt(0.1891 * F / p.H), 4)} mm</b>`, 'Kontrolle: härter → kleinerer Eindruck.']; },
  }),

  task({
    id: 'wp42', karte: 'haerte', stufe: 2, familie: 'rechnen', src: `${TB} S. 207, FK S. 403`,
    title: 'Brinell: Prüfkraft aus dem Beanspruchungsgrad',
    gen: () => { const g = pick(GRAD); return { gi: GRAD.indexOf(g), D: pick(g.g === 2.5 || g.g === 1 ? [5, 10] : [2.5, 5, 10]) }; },
    draw: (p) => B.brinell({ D: `D = ${fmt(p.D)} mm`, F: 'F = ?' }),
    text: (p) => `Werkstoff: ${GRAD[p.gi].w}${GRAD[p.gi].bereich === 'alle' ? '' : ` (${GRAD[p.gi].bereich})`}. Kugel ${l(`D = ${fmt(p.D)} mm`)}. a) Welcher Beanspruchungsgrad 0,102 · F : D² gilt (TB S. 207)? b) Welche Prüfkraft F stellst du ein?`,
    asks: (p) => [{ k: 'a) Grad', unit: '', v: GRAD[p.gi].g, exakt: true }, { k: 'b) F', unit: 'N', v: fAusGrad(GRAD[p.gi].g, p.D), d: 1 }],
    fehler: (p) => [{ ask: 1, v: GRAD[p.gi].g * p.D * p.D, msg: 'Das sind kgf. Mal 9,80665 gibt Newton (oder durch 0,102).' }],
    tipps: () => ['Tabelle TB S. 207: Stahl 30, Gusseisen 10/30, Cu 5/10/30, Leichtmetall 2,5 …', 'Grad = 0,102 · F : D² umstellen.', 'F = Grad · D² : 0,102 ≈ Grad · D² · 9,80665 N'],
    loesung: (p) => [`a) ${GRAD[p.gi].w}: Grad <b>${fmt(GRAD[p.gi].g)}</b>`, eq('F = Grad · D² · 9,80665 N') + ` = ${fmt(GRAD[p.gi].g)} · ${fmt(p.D)}² · 9,80665 N = <b>${fmt(fAusGrad(GRAD[p.gi].g, p.D), 1)} N</b>`, 'Gleicher Grad → vergleichbare Härtewerte auch mit verschiedenen Kugeln.'],
  }),

  task({
    id: 'wp43', karte: 'haerte', stufe: 3, familie: 'kette', src: `${TB} S. 207`,
    title: 'Ist die Brinellprüfung gültig?',
    gen: buch({ D: 2.5, d: 1.2, s: 1.5, p: 0 }, () => { const D = pick([2.5, 5, 10]); return { D, d: Math.round(D * rng(0.2, 0.62, 0.01) * 100) / 100, s: pick([1, 1.5, 2, 3, 4, 6, 8]), p: pos() }; }),
    draw: (p) => B.brinell({ D: `D = ${fmt(p.D)} mm`, d: `d = ${fmt(p.d, 2)} mm` }),
    text: (p) => `Brinell mit ${l(`D = ${fmt(p.D)} mm`)} an einem Blech ${l(`s = ${fmt(p.s)} mm`)}. Eindruck ${l(`d = ${fmt(p.d, 2)} mm`)}. a) Eindrucktiefe h = (D − √(D² − d²)) : 2, b) Mindestdicke 8 · h, c) Ist die Prüfung gültig?`,
    asks: (p) => {
      const h = hKugel(p.D, p.d), ok1 = brinellGueltig(p.D, p.d), ok2 = p.s >= sMin(h);
      const opts = ['gültig: d im Prüfbereich, Blech dick genug', 'ungültig: d ausserhalb 0,24 · D … 0,6 · D', 'ungültig: Blechdicke s kleiner als 8 · h'];
      const r = !ok1 ? 1 : !ok2 ? 2 : 0;
      const o = [opts[r], ...opts.filter((_, i) => i !== r)];
      return [{ k: 'a) h', unit: 'mm', v: h, d: 3 }, { k: 'b) s_min', unit: 'mm', v: sMin(h), d: 3 }, wahl('c) Ergebnis', o, ['', ...o.slice(1).map(() => `Prüfe: 0,24 · D = ${fmt(0.24 * p.D, 2)} mm, 0,6 · D = ${fmt(0.6 * p.D, 2)} mm, s_min = ${fmt(sMin(h), 2)} mm.`)], p.p % 3)];
    },
    tipps: () => ['h = (D − √(D² − d²)) : 2', 'Mindestdicke s ≥ 8 · h', 'Prüfbereich 0,24 · D ≤ d ≤ 0,6 · D'],
    loesung: (p) => { const h = hKugel(p.D, p.d); return [`a) h = (${fmt(p.D)} − √(${fmt(p.D)}² − ${fmt(p.d, 2)}²)) : 2 = <b>${fmt(h, 3)} mm</b>`, `b) s<sub>min</sub> = 8 · ${fmt(h, 3)} = <b>${fmt(sMin(h), 2)} mm</b>`, `c) Bereich ${fmt(0.24 * p.D, 2)} … ${fmt(0.6 * p.D, 2)} mm: ${brinellGueltig(p.D, p.d) ? 'd passt' : 'd passt nicht'}. Blech ${fmt(p.s)} mm ${p.s >= sMin(h) ? '≥' : '<'} ${fmt(sMin(h), 2)} mm.`, 'TB-Beispiel: D = 2,5 mm, d = 1,2 mm → s = 1,23 mm.']; },
  }),

  task({
    id: 'wp44', karte: 'haerte', stufe: 1, familie: 'schaetzen', src: `${FK} S. 403`,
    title: 'Kopfrechnen: Zugfestigkeit aus der Brinellhärte',
    gen: () => ({ H: rng(120, 260, 10), p: pos() }),
    text: (p) => `Ein unlegierter Stahl hat ${p.H} HBW. Schätze die Zugfestigkeit mit der Faustformel R<sub>m</sub> ≈ 3,5 · HBW.`,
    asks: (p) => [{ k: 'R_m', unit: 'N/mm²', v: rmAusHb(p.H), tol: 0.03, d: 0 }],
    fehler: (p) => [{ ask: 0, v: p.H / 3.5, msg: 'Mal 3,5, nicht durch 3,5. R_m ist immer grösser als der HB-Wert.' }],
    tipps: () => ['3,5 · H = 3 · H + H : 2', `Beispiel: 200 HBW → 600 + 100 = 700 N/mm²`, 'Gilt nur ungefähr und nur für unlegierten Stahl.'],
    loesung: (p) => [`R<sub>m</sub> ≈ 3,5 · ${p.H} = ${3 * p.H} + ${p.H / 2} = <b>${fmt(rmAusHb(p.H), 0)} N/mm²</b>`, `Die Umwertungstabelle (TB S. 209) gibt genauere Werte.`],
  }),

  task({
    id: 'wp45', karte: 'haerte', stufe: 2, familie: 'fehler', src: 'eigene Aufgabe',
    title: 'Fehler finden: Vickers falsch gerechnet',
    gen: () => ({ d1: rng(0.3, 0.5, 0.01), d2: 0, fall: pick([0, 1]), p: pos() }),
    text: (p) => {
      const d2 = p.d1 + 0.04, d = mittel(p.d1, d2);
      const rech = p.fall === 0 ? `HV = 0,1891 · 294,2 : ${fmt(d, 3)} = ${fmt(0.1891 * 294.2 / d, 0)}` : `HV = 0,1891 · 294,2 : ${fmt(p.d1, 2)}² = ${fmt(hv(294.2, p.d1), 0)}`;
      return `HV 30, gemessen d<sub>1</sub> = ${fmt(p.d1, 2)} mm, d<sub>2</sub> = ${fmt(d2, 2)} mm. Nora schreibt: «${rech} HV». Was ist falsch?`;
    },
    asks: (p) => [wahl('Fehler', p.fall === 0
      ? ['Diagonale d nicht ins Quadrat gesetzt', 'nur d_1 statt des Mittelwerts genommen', 'Faktor 0,102 statt 0,1891 genommen', 'Prüfkraft in kgf statt in N eingesetzt']
      : ['nur d_1 statt des Mittelwerts genommen', 'Diagonale d nicht ins Quadrat gesetzt', 'Faktor 0,102 statt 0,1891 genommen', 'Prüfkraft in kgf statt in N eingesetzt'],
    ['', 'Prüfe, was im Nenner steht.', '0,1891 steht richtig in der Rechnung.', '294,2 N ist richtig für HV 30.'], p.p % 4)],
    tipps: () => ['HV = 0,1891 · F : d²', 'd = (d_1 + d_2) : 2', 'Vergleiche Schritt für Schritt.'],
    loesung: (p) => { const d = mittel(p.d1, p.d1 + 0.04); return [p.fall === 0 ? 'Die Diagonale muss ins Quadrat.' : 'Zuerst den Mittelwert beider Diagonalen bilden.', `Richtig: d = ${fmt(d, 3)} mm, HV = 0,1891 · 294,2 : ${fmt(d, 3)}² = <b>${fmt(hv(294.2, d), 0)} HV 30</b>`]; },
  }),

  // ============================================================ Härteangabe, Verfahren, Umwertung
  task({
    id: 'wp46', karte: 'angabe', stufe: 1, familie: 'bild', src: `${TB} S. 207–208, NA S. 328–329`,
    title: 'Härteangabe lesen',
    gen: () => ({ t: pick(['350 HBW 10/3000', '180 HBW 2,5/62,5', '600 HBW 1/30/20', '229 HBW 2,5/187,5/30', '540 HV 1/20', '650 HV5', '770 HV 30/20', '210 HV50/30']), p: pos() }),
    draw: (p) => B.haerteAngabe(p.t),
    text: (p) => `Was bedeutet die Angabe «${p.t}»? a) Prüfkraft in N, b) Welcher Prüfkörper?`,
    asks: (p) => {
      const br = /HBW/.test(p.t), F = br ? liesHbw(p.t).F : liesHv(p.t).F;
      return [{ k: 'a) F', unit: 'N', v: F, d: F >= 100 ? 1 : 2 }, wahl('b) Prüfkörper', br ? ['Hartmetallkugel', 'Diamantpyramide', 'Diamantkegel'] : ['Diamantpyramide', 'Hartmetallkugel', 'Diamantkegel'],
        br ? ['', 'Die Pyramide gehört zu Vickers (HV).', 'Der Kegel gehört zu Rockwell C (HRC).'] : ['', 'Die Kugel gehört zu Brinell (HBW).', 'Der Kegel gehört zu Rockwell C (HRC).'], p.p % 3)];
    },
    fehler: (p) => { const br = /HBW/.test(p.t), L = br ? liesHbw(p.t) : liesHv(p.t); return [{ ask: 0, v: L.kgf, msg: 'Die Zahl ist ein kgf-Wert. Mal 9,80665 gibt Newton.' }]; },
    tipps: () => ['Reihenfolge: Härtewert, Verfahren, (Kugel-⌀), Kraftzahl, (Einwirkdauer).', 'Kraftzahl · 9,80665 = Prüfkraft in N.', 'Einwirkdauer nur, wenn nicht 10 … 15 s.'],
    loesung: (p) => { const br = /HBW/.test(p.t); const L = br ? liesHbw(p.t) : liesHv(p.t); return [`${p.t}: Härtewert ${L.wert}, ${br ? `Brinell mit Hartmetallkugel D = ${fmt(liesHbw(p.t).D)} mm` : 'Vickers mit Diamantpyramide'}.`, `Prüfkraft ${fmt(L.kgf)} · 9,80665 N = <b>${fmt(L.F, L.F >= 100 ? 1 : 2)} N</b>${L.zeit ? `, Einwirkdauer ${L.zeit} s` : ', Einwirkdauer 10 … 15 s (ohne Angabe)'}.`]; },
  }),

  task({
    id: 'wp47', karte: 'angabe', stufe: 1, familie: 'begruenden', src: `${FK} S. 404, TB S. 203–204`,
    title: 'Welches Härteprüfverfahren passt?',
    gen: () => ({ i: pick([0, 1, 2, 3, 4]), p: pos() }),
    text: (p) => `Welches Verfahren wählst du? ${WAHL_HAERTE[p.i].fall}`,
    asks: (p) => { const o = [WAHL_HAERTE[p.i].a, ...WAHL_HAERTE[p.i].f]; return [wahl('Verfahren', o, ['', ...WAHL_HAERTE[p.i].w], p.p % 4)]; },
    tipps: () => ['Brinell: weich bis mittelhart, grosser Eindruck.', 'Vickers: universell, auch dünne Schichten. Rockwell: schnell, direkte Anzeige.', 'Grosse Teile vor Ort: mobil. Gummi und Kunststoff: Shore.'],
    loesung: (p) => [`<b>${WAHL_HAERTE[p.i].a}</b>: ${WAHL_HAERTE[p.i].warum}`],
  }),

  task({
    id: 'wp48', karte: 'angabe', stufe: 2, familie: 'bild', src: `${TB} S. 209, FK S. 404 Wiederholung 7, NA S. 330`,
    title: 'Härte umwerten mit der Tabelle',
    gen: buch({ i: UMWERTUNG.findIndex((z) => z[1] === 800), was: 3 }, () => { const i = rng(17, 41, 1); return { i, was: pick([0, 2, 3]) }; }),
    draw: (p) => B.umwertTabelle(UMWERTUNG.slice(Math.max(0, p.i - 2), p.i + 3), Math.min(2, p.i)),
    text: (p) => `Ein Stahl hat ${UMWERTUNG[p.i][1]} HV 10. Welche ${['Zugfestigkeit R<sub>m</sub>', '', 'Brinellhärte HBW', 'Rockwellhärte HRC'][p.was]} entspricht ungefähr diesem Wert?`,
    asks: (p) => [{ k: ['R_m', '', 'HBW', 'HRC'][p.was], unit: ['N/mm²', '', 'HBW', 'HRC'][p.was], v: UMWERTUNG[p.i][p.was], exakt: true }],
    tipps: () => ['Suche die Zeile mit dem HV-Wert.', 'Lies in der gleichen Zeile die gesuchte Spalte.', 'Umwerten nur als Näherung, wenn das richtige Verfahren nicht geht.'],
    loesung: (p) => [`Zeile ${UMWERTUNG[p.i][1]} HV: <b>${fmt(UMWERTUNG[p.i][p.was], p.was === 3 ? 1 : 0)} ${['N/mm²', '', 'HBW', 'HRC'][p.was]}</b>`, 'FK Wiederholung 7: 800 HV ≈ 64 HRC.'],
  }),

  task({
    id: 'wp49', karte: 'angabe', stufe: 1, familie: 'begruenden', src: `${FK} S. 404, Tabelle`,
    title: 'Was wird gemessen?',
    gen: () => ({ i: pick([0, 1, 2, 3]), p: pos() }),
    text: (p) => `Was misst man bei der Härteprüfung nach ${['Brinell', 'Vickers', 'Rockwell', 'Martens'][p.i]}?`,
    asks: (p) => {
      const A = ['den Durchmesser des runden Kugeleindrucks', 'die Diagonalen des Pyramideneindrucks', 'die bleibende Tiefe des Eindringkörpers', 'Prüfkraft und Eindringtiefe fortlaufend'];
      const o = [A[p.i], ...A.filter((_, i) => i !== p.i)];
      const N = ['Brinell', 'Vickers', 'Rockwell', 'Martens'];
      return [wahl('Messwert', o, ['', ...[0, 1, 2, 3].filter((i) => i !== p.i).map((i) => `Das gilt für ${N[i]}.`)], p.p % 4)];
    },
    tipps: () => ['Brinell: Kugel, Vickers: Pyramide.', 'Rockwell zeigt den Wert direkt an.', 'Martens zeichnet eine Kurve auf.'],
    loesung: (p) => [['Brinell: Eindruckdurchmesser d = (d₁ + d₂) : 2.', 'Vickers: Diagonale d = (d₁ + d₂) : 2.', 'Rockwell: bleibende Eindringtiefe h, Anzeige direkt.', 'Martens: F und h während der Belastung, HM = F : (26,43 · h²).'][p.i]],
  }),

  task({
    id: 'wp50', karte: 'angabe', stufe: 2, familie: 'kette', src: `${TB} S. 208–209`,
    title: 'Rockwell und Tabelle: Reicht die Härte?',
    gen: () => { const i = rng(30, 55, 1); return { i, soll: Math.round(UMWERTUNG[i][3] + rng(-4, 4, 1)) }; },
    draw: (p) => B.umwertTabelle(UMWERTUNG.slice(p.i - 2, p.i + 3), 2),
    text: (p) => `Eine Werkzeugschneide braucht mindestens ${p.soll} HRC. Die Kontrolle ergibt eine bleibende Eindringtiefe ${l(`h = ${fmt(hAusHrc(UMWERTUNG[p.i][3]), 4)} mm`)} (HRC-Verfahren). a) Welcher HRC-Wert? b) Welcher HV-Wert nach Tabelle?`,
    asks: (p) => [{ k: 'a) HRC', unit: 'HRC', v: UMWERTUNG[p.i][3], d: 1 }, { k: 'b) HV', unit: 'HV', v: UMWERTUNG[p.i][1], exakt: true }],
    tipps: () => ['HRC = 100 − h : 0,002 mm', 'Dann in der Tabelle die HRC-Spalte suchen.', 'Vergleiche mit der verlangten Härte.'],
    loesung: (p) => [eq('HRC = 100 − h : 0,002 mm') + ` = 100 − ${fmt(hAusHrc(UMWERTUNG[p.i][3]), 4)} : 0,002 = <b>${fmt(UMWERTUNG[p.i][3], 1)} HRC</b>`, `b) Tabelle: <b>${UMWERTUNG[p.i][1]} HV</b>`, `${fmt(UMWERTUNG[p.i][3], 1)} HRC ${UMWERTUNG[p.i][3] >= p.soll ? '≥' : '<'} ${p.soll} HRC: ${UMWERTUNG[p.i][3] >= p.soll ? 'genügt.' : 'zu weich.'}`],
  }),

  // ============================================================ Zerstörungsfreie und technologische Prüfung
  task({
    id: 'wp51', karte: 'zfp', stufe: 1, familie: 'bild', src: `${FK} S. 406–407`,
    title: 'Welches Prüfverfahren ist das?',
    gen: () => ({ a: pick(['eindring', 'magnet', 'roentgen', 'ultraschall'] as const), p: pos() }),
    draw: (p) => B.zfp(p.a),
    text: () => 'Welches zerstörungsfreie Prüfverfahren zeigt das Bild?',
    asks: (p) => {
      const N = { eindring: 'Farbeindringprüfung', magnet: 'Magnetpulverprüfung', roentgen: 'Röntgenstrahlprüfung', ultraschall: 'Ultraschallprüfung' } as const;
      const k = Object.keys(N) as (keyof typeof N)[];
      const o = [p.a, ...k.filter((x) => x !== p.a)];
      const W = { eindring: 'rote Farbe und weisser Entwickler', magnet: 'Eisenpulver an den Feldlinien', roentgen: 'Strahlen durch das Teil auf einen Film', ultraschall: 'Schallkopf und Echos auf dem Bildschirm' };
      return [wahl('Verfahren', o.map((x) => N[x]), o.map((x, i) => (i === 0 ? '' : `Daran erkennst du es: ${W[x]}.`)), p.p % 4)];
    },
    tipps: () => ['Farbe in Rissen → Eindringverfahren.', 'Feldlinien und Pulver → Magnetpulver.', 'Strahlen und Film → Röntgen. Echos → Ultraschall.'],
    loesung: (p) => [{ eindring: 'Eindringverfahren: Roter Farbstoff dringt in feine Risse, der weisse Entwickler zieht ihn heraus.', magnet: 'Magnetpulververfahren: Feldlinien verdichten sich am Riss, das Eisenpulver sammelt sich dort.', roentgen: 'Röntgenprüfung: Fehler erscheinen hell auf dem Durchstrahlungsbild.', ultraschall: 'Ultraschallprüfung: Fehler werfen ein eigenes Echo zwischen Sendeimpuls und Rückwand.' }[p.a]],
  }),

  task({
    id: 'wp52', karte: 'zfp', stufe: 1, familie: 'begruenden', src: `${FK} S. 406–407`,
    title: 'Prüfverfahren für den Fehler wählen',
    gen: () => ({ i: pick([0, 1, 2, 3]), p: pos() }),
    text: (p) => `Welches Verfahren passt am besten? ${ZFP_WAHL[p.i].fall}`,
    asks: (p) => { const o = [ZFP_WAHL[p.i].a, ...ZFP_WAHL[p.i].f]; return [wahl('Verfahren', o, ['', ...ZFP_WAHL[p.i].w], p.p % 4)]; },
    tipps: () => ['Fehler an der Oberfläche oder im Innern?', 'Eindring und Magnetpulver: nur an oder nahe der Oberfläche.', 'Röntgen: Stahl bis 80 mm, Gamma bis 200 mm. Ultraschall: tief im Innern, auch Lage und Grösse.'],
    loesung: (p) => [`<b>${ZFP_WAHL[p.i].a}</b>: ${ZFP_WAHL[p.i].warum}`],
  }),

  task({
    id: 'wp53', karte: 'zfp', stufe: 2, familie: 'rechnen', src: 'eigene Aufgabe nach FK S. 406, TB S. 204',
    title: 'Ultraschall: Wie tief liegt der Fehler?',
    gen: () => { const xr = pick([5, 6, 8, 10]); return { dicke: rng(20, 120, 5), xr, xf: rng(1, xr - 0.5, 0.5) }; },
    draw: (p) => B.ultraschall({ dicke: `${p.dicke} mm`, xRueck: p.xr, xFehler: p.xf, fehlerTiefe: p.xf / p.xr, frage: true }),
    text: (p) => `Ein Werkstück ist ${l(`${p.dicke} mm`)} dick. Auf dem Bildschirm steht das Rückwandecho bei ${p.xr} Skalenteilen, ein Fehlerecho bei ${fmt(p.xf)} Skalenteilen. Wie tief unter der Oberfläche liegt der Fehler?`,
    asks: (p) => [{ k: 'Tiefe', unit: 'mm', v: fehlerTiefe(p.dicke, p.xf, p.xr), d: 1 }],
    fehler: (p) => [{ ask: 0, v: p.dicke - fehlerTiefe(p.dicke, p.xf, p.xr), msg: 'Das ist der Abstand zur Rückwand. Gefragt ist die Tiefe ab der Oberfläche (Schallkopf).' }].filter((x) => Math.abs(x.v - fehlerTiefe(p.dicke, p.xf, p.xr)) > 0.05 * x.v),
    tipps: () => ['Die Laufzeit ist proportional zur Tiefe.', 'Rückwandecho = ganze Dicke.', 'Tiefe = Dicke · Skalenteil Fehler : Skalenteil Rückwand'],
    loesung: (p) => [eq('Tiefe = Dicke · x_F : x_R') + ` = ${p.dicke} mm · ${fmt(p.xf)} : ${p.xr} = <b>${fmt(fehlerTiefe(p.dicke, p.xf, p.xr), 1)} mm</b>`, 'Die Höhe des Echos sagt etwas über die Grösse des Fehlers.'],
  }),

  task({
    id: 'wp54', karte: 'zfp', stufe: 1, familie: 'begruenden', src: `${FK} S. 397`,
    title: 'Technologische Prüfungen',
    gen: () => ({ i: pick([0, 1, 2, 3, 4]), p: pos() }),
    text: (p) => `Was prüft man mit dem ${TECH[p.i].n}?`,
    asks: (p) => { const o = [p.i, ...[0, 1, 2, 3, 4].filter((i) => i !== p.i).slice(0, 3)]; return [wahl('Zweck', o.map((i) => TECH[i].z), o.map((i, j) => (j === 0 ? '' : `Das ist der Zweck des ${TECH[i].n}.`)), p.p % 4)]; },
    tipps: () => ['Technologische Prüfungen testen die Eignung für die Fertigung.', 'Tiefung: Bleche. Stauchen: Niete und Schrauben.', 'Ausbreiten: Schmieden. Biegen/Falten: Umformen, Schweissnähte.'],
    loesung: (p) => [`${TECH[p.i].n}: ${TECH[p.i].z}. ${TECH[p.i].wie}`],
  }),

  task({
    id: 'wp55', karte: 'zfp', stufe: 1, familie: 'rechnen', src: `${FK} S. 397`,
    title: 'Stauchversuch an einem Niet',
    gen: () => ({ h: rng(12, 45, 3) }),
    text: (p) => `Ein Nietwerkstoff muss sich ohne Riss bis auf 1/3 der Ausgangshöhe stauchen lassen. Die Probe ist ${l(`h_0 = ${p.h} mm`)} hoch. a) Auf welche Höhe wird gestaucht? b) Um wie viele Millimeter wird die Probe kürzer?`,
    asks: (p) => [{ k: 'a) h', unit: 'mm', v: p.h / 3, d: 1 }, { k: 'b) Δh', unit: 'mm', v: (2 * p.h) / 3, d: 1 }],
    fehler: (p) => [{ ask: 0, v: (2 * p.h) / 3, msg: 'Das ist die Verkürzung. Übrig bleibt 1/3.' }],
    tipps: () => ['Übrig bleibt ein Drittel.', 'h = h_0 : 3', 'Δh = h_0 − h'],
    loesung: (p) => [`a) h = ${p.h} mm : 3 = <b>${fmt(p.h / 3, 1)} mm</b>`, `b) Δh = ${p.h} − ${fmt(p.h / 3, 1)} = <b>${fmt((2 * p.h) / 3, 1)} mm</b>`, 'Warmstauchversuch: Prüft Niet- und Schraubenwerkstoffe.'],
  }),

  task({
    id: 'wp56', karte: 'zfp', stufe: 1, familie: 'begruenden', src: `${FK} S. 407, Wiederholung 4; TB S. 204`,
    title: 'Was zeigt ein Schliffbild?',
    gen: () => ({ i: pick([0, 1, 2]), p: pos() }),
    text: (p) => `Was zeigt ${['ein Schliffbild unter dem Metallmikroskop', 'ein geätzter Faserverlauf ohne Vergrösserung', 'ein Baumann-Abdruck auf Fotopapier'][p.i]}?`,
    asks: (p) => {
      const A = ['das Gefüge, z. B. nach einer Wärmebehandlung', 'die Ausrichtung der Körner in umgeformten Teilen', 'die Verteilung von Phosphor und Schwefel (Seigerung)'];
      const o = [A[p.i], ...A.filter((_, i) => i !== p.i), 'die Härte der Randschicht in HRC'];
      return [wahl('Inhalt', o, ['', ...A.filter((_, i) => i !== p.i).map(() => 'Das zeigt ein anderes metallografisches Verfahren.'), 'Härte misst man mit einer Härteprüfung, nicht mit einem Bild.'], p.p % 4)];
    },
    tipps: () => ['Metallografie macht das Gefüge sichtbar.', 'Schliff: schleifen, polieren, ätzen.', 'Baumann-Abdruck: Schwefelsäure-Fotopapier.'],
    loesung: (p) => [['Schliffbild: Gefüge (Körner, Phasen). Kontrolle von Wärmebehandlungen.', 'Faserverlauf: Richtung der Körner nach dem Umformen, z. B. bei geschmiedeten Teilen.', 'Baumann-Abdruck: Verteilung von P und S im Stahl, zeigt Seigerungen.'][p.i]],
  }),
];

// Formel ohne Zahlen für Aufgaben, deren Lösungsweg mit Zahlen beginnt
const FORMEL: Record<string, string> = {
  wp15: 'R = F : S<sub>0</sub>; A = ΔL<sub>u</sub> : L<sub>0</sub> · 100 %',
  wp16: 'ΔL<sub>p0,2</sub> = 0,2 % · L<sub>0</sub> : 100 %; R<sub>p0,2</sub> = F<sub>p0,2</sub> : S<sub>0</sub>',
  wp17: 'ΔL<sub>p0,2</sub> = 0,2 % · L<sub>0</sub> : 100 %; R<sub>p0,2</sub> = F<sub>p0,2</sub> : S<sub>0</sub>',
  wp33: 'Mittelwert = (KV<sub>1</sub> + KV<sub>2</sub> + KV<sub>3</sub>) : 3',
  wp38: 'd = (d<sub>1</sub> + d<sub>2</sub>) : 2; HBW = 0,204 · F : (π · D · (D − √(D² − d²)))',
  wp39: 'd = (d<sub>1</sub> + d<sub>2</sub>) : 2; HV = 0,1891 · F : d²',
  wp41: 'd = √(0,1891 · F : HV)',
  wp42: 'F = Grad · D² · 9,80665 N',
  wp43: 'h = (D − √(D² − d²)) : 2; s<sub>min</sub> = 8 · h; 0,24 · D ≤ d ≤ 0,6 · D',
  wp44: 'R<sub>m</sub> ≈ 3,5 · HBW',
  wp46: 'F = Kraftzahl · 9,80665 N',
  wp50: 'HRC = 100 − h : 0,002 mm',
  wp55: 'h = h<sub>0</sub> : 3; Δh = h<sub>0</sub> − h',
};
for (const t of AUFGABEN) {
  const fz = FORMEL[t.id];
  if (!fz) continue;
  const L = t.loesung;
  t.loesung = (p) => [`${FOZ} ${fz}`, ...L(p)];
}

// ---------------------------------------------------------------- Hilfen
function kurveS(p: { Re: number; Rm: number; A: number }): Kurve { return { Re: p.Re, Rm: p.Rm, A: p.A, eM: p.A * 0.62, E: 210000 }; }
function bruchPunktE(p: { Re: number; Rm: number; A: number }) { const k = kurveS(p); return k.A + (0.6 * k.Rm) / k.E * 100; }

function rpGen() {
  const d0 = pick([8, 10, 12]);
  const L0 = 5 * d0;
  const fMax0 = rng(320, 650, 10) * s0(d0) / 1000; // grob
  const fStep = fMax0 > 45 ? 10 : 5;
  const Fp = Math.round((fMax0 * 0.85) / (fStep / 2)) * (fStep / 2);
  return { d0, L0, Fp, E: rng(200000, 212000, 2000) };
}
function kvOpt(p: { d0: number; L0: number; Fp: number; E: number }, o: { parallel?: boolean; punkt?: boolean; frageF?: boolean }): B.KvOpt {
  const S = s0(p.d0), Rp = (p.Fp * 1000) / S;
  const fStep = p.Fp * 1.15 > 45 ? 10 : 5;
  const fMax = Math.ceil((p.Fp * 1.12) / fStep) * fStep;
  const xMax = p.L0 * 0.005;
  return { S0: S, L0: p.L0, E: p.E, Rp, n: 10, fMax, xMax, xStep: xMax / 5, fStep, ...o };
}
void dLvonF;

const VGL: { name: string; typ: string; k: Kurve }[] = [
  { name: 'vergüteter Stahl', typ: 'sehr fest, wenig Dehnung', k: { Rp: 820, Rm: 950, A: 9, eM: 4, E: 210000 } },
  { name: 'Baustahl S235', typ: 'mit waagrechtem Streckbereich', k: { Re: 260, Rm: 420, A: 26, eM: 16, E: 210000 } },
  { name: 'Kupfer (weich)', typ: 'wenig fest, sehr grosse Dehnung', k: { Rp: 70, Rm: 230, A: 38, eM: 26, E: 125000 } },
  { name: 'Al-Legierung', typ: 'wenig fest, kleine Dehnung', k: { Rp: 150, Rm: 210, A: 12, eM: 7, E: 70000 } },
];

const woe = (p: { Re: number; sD: number }): Woehler => ({ Re: p.Re, sD: p.sD, ND: 1e6 });
const sA = (p: { Re: number; sD: number; sA: number }) => p.sA || Math.round((p.sD + (p.Re - p.sD) * 0.5) / 10) * 10;

const KERB_ANG = [
  { t: 'KV 2 150 = 71 J', b: 'V-Kerb, Finne 2 mm, 71 J verbraucht, Pendel 150 J' },
  { t: 'KU 8 = 174 J', b: 'U-Kerb, Finne 8 mm, 174 J verbraucht, Pendel 300 J' },
  { t: 'KV 8 = 40 J', b: 'V-Kerb, Finne 8 mm, 40 J verbraucht, Pendel 300 J' },
  { t: 'KU 2 150 = 68 J', b: 'U-Kerb, Finne 2 mm, 68 J verbraucht, Pendel 150 J' },
];

const WAHL_HAERTE = [
  { fall: 'Ein gehärteter Fräser soll schnell in der Werkstatt geprüft werden, der Wert soll direkt angezeigt werden.', a: 'Rockwell HRC (Diamantkegel)', f: ['Brinell HBW (Hartmetallkugel)', 'Shore (Durometer mit Stift)', 'Rockwell HRBW (Kugel 1,6 mm)'], w: ['Brinell eignet sich nur für weiche bis mittelharte Werkstoffe.', 'Shore ist für Elastomere (Gummi).', 'HRBW mit Kugel ist für weichen Stahl und NE-Metalle.'], warum: 'Diamantkegel für gehärteten Stahl, Wert direkt am Gerät.' },
  { fall: 'Eine nur 0,3 mm dicke Nitrierschicht soll geprüft werden.', a: 'Vickers HV 1 (Diamantpyramide)', f: ['Brinell HBW 10/3000 (Kugel)', 'Rockwell HRC (Diamantkegel)', 'Shore (Durometer mit Stift)'], w: ['Die grosse Kugel drückt durch die dünne Schicht.', 'Die HRC-Kraft von 1373 N ist für dünne Schichten zu gross.', 'Shore ist für Gummi und Kunststoff.'], warum: 'Kleinlast-Vickers (HV 0,2 … HV 5) gibt kleine Eindrücke, ideal für dünne Schichten.' },
  { fall: 'Ein Gussblock aus Grauguss (weich, grobes Gefüge) soll geprüft werden.', a: 'Brinell HBW (Hartmetallkugel)', f: ['Vickers HV 0,2 (Kleinlast)', 'Rockwell HRC (Diamantkegel)', 'Shore (Durometer mit Stift)'], w: ['Die kleine Pyramide trifft nur einzelne Gefügeteile.', 'HRC ist für gehärteten Stahl.', 'Shore ist für Elastomere.'], warum: 'Die grosse Kugel mittelt über das grobe Gefüge (Kugel ≥ 2,5 mm bei Gusseisen).' },
  { fall: 'Eine 4 m lange Walze soll direkt in der Halle geprüft werden.', a: 'mobiles Gerät direkt an der Walze', f: ['Universal-Härteprüfmaschine', 'Brinell im Labor an einer Probe', 'Martens im Labor an einer Probe'], w: ['Die Walze passt nicht in die Maschine.', 'Dazu müsste man eine Probe herausschneiden.', 'Martens braucht ebenfalls eine Laborprobe.'], warum: 'UCI- oder Rückprallgerät aufsetzen und messen.' },
  { fall: 'Eine Gummidichtung soll auf ihre Härte geprüft werden.', a: 'Shore (Durometer mit Stift)', f: ['Brinell HBW (Hartmetallkugel)', 'Rockwell HRC (Diamantkegel)', 'Vickers HV 30 (Pyramide)'], w: ['Brinell ist für Metalle gedacht.', 'HRC ist für gehärteten Stahl.', 'Im Gummi bleibt kein messbarer Pyramideneindruck.'], warum: 'Durometer mit Federstift, Anzeige direkt (TB S. 204).' },
];

const ZFP_WAHL = [
  { fall: 'Feine Haarrisse an der Oberfläche eines Aluminiumgussteils (nicht magnetisierbar) sollen sichtbar werden.', a: 'Eindringverfahren', f: ['Magnetpulververfahren', 'Röntgenprüfung', 'Härteprüfung'], w: ['Aluminium lässt sich nicht magnetisieren.', 'Röntgen zeigt feine Oberflächenrisse schlecht.', 'Härte zeigt keine Risse.'], warum: 'Farbstoff dringt in die Risse, der Entwickler zieht ihn heraus.' },
  { fall: 'Eine Stahlschmiedewelle soll im Innern auf Lunker untersucht werden, Lage und Tiefe sind gefragt.', a: 'Ultraschallprüfung', f: ['Eindringverfahren', 'Magnetpulververfahren', 'Baumann-Abdruck'], w: ['Eindringfarbe findet nur offene Oberflächenrisse.', 'Magnetpulver zeigt nur Fehler nahe der Oberfläche.', 'Dafür müsste man die Welle aufschneiden.'], warum: 'Das Fehlerecho zeigt Lage und Grösse im Innern.' },
  { fall: 'Eine Schweissnaht an einem 150 mm dicken Stahlbehälter soll durchstrahlt werden.', a: 'Gammastrahlen', f: ['Röntgenstrahlen', 'Eindringverfahren', 'Magnetpulververfahren'], w: ['Röntgen durchdringt Stahl nur bis etwa 80 mm.', 'Eindringfarbe zeigt nur die Oberfläche.', 'Magnetpulver zeigt nur die Oberfläche.'], warum: 'Gammastrahlen (z. B. Cobalt 60) durchdringen Stahl bis etwa 200 mm.' },
  { fall: 'Eine Stahlwelle soll schnell auf Risse an und knapp unter der Oberfläche geprüft werden.', a: 'Magnetpulververfahren', f: ['Röntgenstrahlen', 'Kerbschlagbiegeversuch', 'Zugversuch'], w: ['Röntgen ist aufwendig und braucht Fachpersonal.', 'Dieser Versuch zerstört eine Probe.', 'Dieser Versuch zerstört eine Probe.'], warum: 'Stahl ist magnetisierbar, das Pulver zeigt die Risse.' },
];

const TECH = [
  { n: 'Tiefungsversuch nach Erichsen', z: 'die Tiefziehfähigkeit von Blechen', wie: 'Eine Kugel drückt das Blech bis zum Anriss, die Eindrücktiefe IE ist der Kennwert.' },
  { n: 'Stauchversuch', z: 'die Warmstauchfähigkeit von Nieten', wie: 'Ohne Riss bis auf 1/3 der Höhe stauchen.' },
  { n: 'Ausbreitversuch', z: 'die Schmiedbarkeit von Flachproben', wie: 'Bei Rotglut auf 1,5-fache Breite schmieden, ohne Riss.' },
  { n: 'Hin- und Herbiegeversuch', z: 'die Eignung zum mehrmaligen Biegen', wie: 'Anzahl Biegungen bis zum Riss zählen.' },
  { n: 'Biege- und Faltversuch', z: 'das Umformvermögen von Schweissnähten', wie: 'Biegewinkel beim ersten Riss messen, sonst bis 180° falten.' },
];
