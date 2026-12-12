// Aufgaben zum Kapitel «Festigkeitslehre rechnen»: Zug, Druck, Flächenpressung, Abscherung, Biegung, Torsion.
// Quellen: Rechenbuch Metall S. 120–129 (Musterbeispiele und Aufgaben, früher altes Artifact «Festigkeitslehre
// Repetition»), Tabellenbuch Metall S. 42–45 (Formelzeichen, Grenzspannungen, Sicherheitszahlen, Beispiele) und QN
// «Druckfestigkeit, Flächenpressung» (3. Sem.). Schwäche aus dem QN: Kreisfläche (d nicht quadriert).
// Jede Aufgabe hat eine eigene Bild-Erklärung im Prüfungsstil:
// Gegeben/Gesucht → Formel → Umstellen → Einsetzen mit Einheiten → Resultat → Kontrolle.
// Farben im Text: Kräfte magenta (f), Masse blau (l), Momente grün (m).
import { task, type ErklEigen, type Fehler, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import * as B from './bilder';
import { erst } from '../../../core/erst';

type Bild = () => SVGSVGElement;
const E = (...s: [string, Bild][]): ErklEigen => ({ schritte: s.map(([cap, bild]) => ({ cap, bild })) });
const gg = (geg: string, ges: string) => `<b>Gegeben:</b> ${geg}<br><b>Gesucht:</b> ${ges}`;

/** Auswahl mit wechselnder Stelle der richtigen Antwort. opts[0] und why[0] gehören zur richtigen Antwort. */
function wahl(k: string, opts: string[], why: string[], pos: number) {
  const n = opts.length, s = pos % n;
  const o = opts.map((_, i) => opts[(i - s + n) % n]);
  const w = why.map((_, i) => why[(i - s + n) % n]);
  return { kind: 'choice' as const, k, opts: o, a: s, why: w.map((x, i) => (i === s ? undefined : x)) };
}
const pos = () => pick([0, 1, 2, 3]);

/** Zufall mit Bedingung (z. B. sinnvolle Sicherheit). */
function bis<P>(z: () => P, ok: (p: P) => boolean): () => P {
  return () => {
    for (let i = 0; i < 200; i++) {
      const p = z();
      if (ok(p)) return p;
    }
    return z();
  };
}

// ---------- Rechenwege (auch für tests/festigkeit-buch.test.ts) ----------
/** Kreisfläche S = π · d² : 4 */
export const kreis = (d: number) => (Math.PI * d * d) / 4;
/** Durchmesser aus der Kreisfläche: d = √(4 · S : π) */
export const dAus = (S: number) => Math.sqrt((4 * S) / Math.PI);
/** Axiales Widerstandsmoment Rechteck W = b · h² : 6 (h in Kraftrichtung), RB S. 127 */
export const wRechteck = (b: number, h: number) => (b * h * h) / 6;
/** Axiales Widerstandsmoment Kreis W = π · d³ : 32, RB S. 127 */
export const wKreis = (d: number) => (Math.PI * d ** 3) / 32;
/** Polares Widerstandsmoment Kreis W_p = π · d³ : 16, TB S. 44, RB S. 128 */
export const wpKreis = (d: number) => (Math.PI * d ** 3) / 16;
/** Polares Widerstandsmoment Kreisring W_p = π · (D⁴ − d⁴) : (16 · D), RB S. 128 Tabelle 1 */
export const wpRohr = (D: number, d: number) => (Math.PI * (D ** 4 - d ** 4)) / (16 * D);

// ---------- Buchwerte ----------
// Sicherheitszahlen statisch (TB S. 42, Richtwerte): zäh gegen Fliessen 1,5 (Spannungsnachweis) / 1,7 (Vordimensionierung).
export const NU_NACHWEIS = 1.5;
export const NU_VORDIM = 1.7;
// spröde gegen Bruch: 2,0 (Spannungsnachweis) / 2,1 (Vordimensionierung), TB S. 42.
export const NU_BRUCH_VORDIM = 2.1;
// Grenzspannungen für Stahl (TB S. 42, auch S. 43–44): σ_dF ≈ R_e, σ_bF ≈ 1,2 · R_e, τ_tF ≈ 0,7 · R_e, τ_aF ≈ 0,6 · R_e.
export const GRENZ_STAHL = { druck: 1, biegung: 1.2, torsion: 0.7, scher: 0.6 } as const;
// Druckfestigkeit spröder Werkstoffe (TB S. 42): σ_dB = 2,5 · R_m (GJL), 1,5 · R_m (GJM), 1,3 · R_m (GJS).
// R_m = Zahl im Kurznamen (TB S. 43 Beispiel: EN-GJS-400 → R_m = 400 N/mm²).
const GUSS = [
  { w: 'EN-GJL-200', art: 'GJL', Rm: 200, k: 2.5 },
  { w: 'EN-GJL-300', art: 'GJL', Rm: 300, k: 2.5 },
  { w: 'EN-GJMW-350-4', art: 'GJM', Rm: 350, k: 1.5 },
  { w: 'EN-GJS-400', art: 'GJS', Rm: 400, k: 1.3 },
  { w: 'EN-GJS-500-7', art: 'GJS', Rm: 500, k: 1.3 },
];
// Baustähle mit Nennstreckgrenze R_e = Zahl im Kurznamen (TB S. 42 Beispiel: S275JR → 275 N/mm², S. 43: S235JR → 235 N/mm²).
const STAEHLE = [{ w: 'S235JR', Re: 235 }, { w: 'S275JR', Re: 275 }, { w: 'E295', Re: 295 }, { w: 'E335', Re: 335 }, { w: 'S355J2', Re: 355 }];

const N = (x: number) => `${fmt(x)} N`;
const kN = (x: number) => `${fmt(x / 1000)} kN`;
/** Länge in mm als m anzeigen (wie im QN: 1,5 m) */
const meter = (x: number) => `${fmt(x / 1000)} m`;
const Nmm = (x: number) => `${fmt(x)} N·mm`;
const BUCH = 'nach Rechenbuch S. 120–122';
const QN = 'nach QN Druckfestigkeit, Flächenpressung';
const KREATIV = 'Kreativ';
const TB = 'nach Tabellenbuch';
const RB = 'nach Rechenbuch';
const KREIS_TIPP = 'Kreisfläche: S = π · d² : 4. Zuerst d mal d, dann mal π, dann durch 4.';
const WERK = [{ w: 'S235', Re: 235 }, { w: 'E295', Re: 295 }, { w: 'E335', Re: 335 }];
/** Typische Fehler nur behalten, wenn sie deutlich neben der richtigen Lösung liegen (v = richtige Werte je Teilfrage). */
const weg = (v: number[], fe: Fehler[]) => fe.filter((x) => Math.abs(x.v - v[x.ask]) > Math.abs(v[x.ask]) * 0.03);
const cbrt = Math.cbrt;

export const AUFGABEN: Task[] = [
  // ================= Zug =================

  task({
    id: 'f1', karte: 'zug', stufe: 1, familie: 'rechnen', src: BUCH + ', Musterbeispiel',
    title: 'Zugstab: Spannung und Sicherheit',
    gen: erst({ d: 20, F: 40000, w: 'E295', Re: 295 }, bis(() => ({ d: pick([12, 16, 20, 24]), F: pick([20000, 30000, 40000, 50000]), ...pick(WERK) }), (p) => p.F / kreis(p.d) < 0.75 * p.Re && p.F / kreis(p.d) > 0.2 * p.Re)),
    draw: (p) => B.stab({ d: `d = ${p.d} mm`, F: `F = ${N(p.F)}`, art: 'zug', werk: `${p.w}: R_e = ${p.Re} N/mm²` }),
    text: (p) => `Ein Rundstab aus ${p.w} mit ${l('d = ' + p.d + ' mm')} wird mit ${f('F = ' + N(p.F))} auf Zug belastet. R_e = ${p.Re} N/mm². Berechne a) den Querschnitt S, b) die Zugspannung σ_z und c) die Sicherheit ν gegen bleibende Verformung.`,
    asks: (p) => {
      const S = kreis(p.d), sg = p.F / S;
      return [{ k: 'a) S', unit: 'mm²', v: S, d: 1 }, { k: 'b) σ_z', unit: 'N/mm²', v: sg, d: 1 }, { k: 'c) ν', unit: '', v: p.Re / sg }];
    },
    fehler: (p) => {
      const sg = p.F / kreis(p.d);
      return [
        { ask: 0, v: (Math.PI * p.d) / 4, msg: 'Du hast d nicht quadriert. S = π · d² : 4.' },
        { ask: 0, v: Math.PI * p.d * p.d, msg: 'Du hast «: 4» vergessen. S = π · d² : 4.' },
        { ask: 2, v: sg / p.Re, msg: 'Umgekehrt geteilt. ν = R_e : σ_z. Die Sicherheit ist meist grösser als 1.' },
      ];
    },
    tipps: () => [KREIS_TIPP, 'σ_z = F : S', 'ν = R_e : σ_z'],
    loesung: (p) => {
      const S = kreis(p.d), sg = p.F / S;
      return [
        `a) ${eq('S = π · ' + l('d') + '² : 4 = π · (' + p.d + ' mm)² : 4 = ' + fmt(S, 1) + ' mm²')}`,
        `b) ${eq('σ_z = ' + f('F') + ' : S = ' + N(p.F) + ' : ' + fmt(S, 1) + ' mm² = ' + fmt(sg, 1) + ' N/mm²')}`,
        `c) ${eq('ν = R_e : σ_z = ' + p.Re + ' N/mm² : ' + fmt(sg, 1) + ' N/mm² = ' + fmt(p.Re / sg))}`,
      ];
    },
    erklaerung: (p) => {
      const S = kreis(p.d), sg = p.F / S;
      const b = (hv: boolean, e?: string) => () => B.stab({ d: `d = ${p.d} mm`, F: `F = ${N(p.F)}`, art: 'zug', werk: `${p.w}: R_e = ${p.Re} N/mm²`, hervor: hv, ergebnis: e });
      return E(
        [gg(`d = ${p.d} mm, F = ${N(p.F)}, R_e = ${p.Re} N/mm²`, 'S, σ_z, ν'), b(false)],
        ['Die Kraft zieht am Stab. Schneide ihn gedanklich durch (orange Linie). Die Kraft verteilt sich auf die Schnittfläche S.', b(true)],
        [`a) Kreisfläche: S = π · d² : 4 = π · ${p.d} mm · ${p.d} mm : 4 = π · ${p.d * p.d} mm² : 4 = ${fmt(S, 1)} mm²`, b(true, `S = ${fmt(S, 1)} mm²`)],
        [`b) Spannung = Kraft pro mm²: σ_z = F : S = ${N(p.F)} : ${fmt(S, 1)} mm² = ${fmt(sg, 1)} N/mm²`, b(true, `σ_z = ${fmt(sg, 1)} N/mm²`)],
        [`c) Die Sicherheit sagt, wie weit du von der Streckgrenze weg bist: ν = R_e : σ_z = ${p.Re} : ${fmt(sg, 1)} = ${fmt(p.Re / sg)}`, b(true, `ν = ${fmt(p.Re / sg)}`)],
        [`Kontrolle: ν > 1 heisst, der Stab verformt sich nicht bleibend. Die Einheiten N/mm² kürzen sich, ν hat keine Einheit.`, b(true, `σ_z = ${fmt(sg, 1)} N/mm², ν = ${fmt(p.Re / sg)}`)],
      );
    },
  }),

  task({
    id: 'f2', karte: 'zug', stufe: 1, familie: 'umgekehrt', src: BUCH + ', Nr. 2',
    title: 'Strebe: Welche Kraft wirkt?',
    gen: erst({ S: 180, sg: 168 }, () => ({ S: pick([120, 150, 180, 250, 320]), sg: pick([80, 120, 145, 168, 200]) })),
    draw: (p) => B.stab({ d: `S = ${p.S} mm²`, F: 'F = ?', art: 'zug', werk: `σ_z = ${p.sg} N/mm²`, titel: 'Strebe auf Zug' }),
    text: (p) => `Eine Strebe mit der Querschnittsfläche S = ${p.S} mm² wird auf Zug belastet. Es tritt σ_z = ${p.sg} N/mm² auf. Wie gross ist die Zugkraft ${f('F')}?`,
    asks: (p) => [{ k: 'F', unit: 'N', v: p.sg * p.S }],
    fehler: (p) => [{ ask: 0, v: p.sg / p.S, msg: 'Falsch umgestellt. Aus σ_z = F : S folgt F = σ_z · S.' }],
    tipps: () => ['σ_z = F : S. Gesucht ist F.', 'Beide Seiten mal S.', 'F = σ_z · S'],
    loesung: (p) => [`${eq(f('F') + ' = σ_z · S = ' + p.sg + ' N/mm² · ' + p.S + ' mm² = ' + f(N(p.sg * p.S)))}`],
    erklaerung: (p) => {
      const b = (hv: boolean, e?: string, F = 'F = ?') => () => B.stab({ d: `S = ${p.S} mm²`, F, art: 'zug', werk: `σ_z = ${p.sg} N/mm²`, titel: 'Strebe auf Zug', hervor: hv, ergebnis: e });
      return E(
        [gg(`S = ${p.S} mm², σ_z = ${p.sg} N/mm²`, 'Zugkraft F'), b(false)],
        [`σ_z = ${p.sg} N/mm² heisst: Auf jeden mm² wirken ${p.sg} N.`, b(true)],
        ['Umstellen: σ_z = F : S. Beide Seiten mal S. Dann steht F allein: <b>F = σ_z · S</b>.', b(true)],
        [`Einsetzen: F = ${p.sg} N/mm² · ${p.S} mm² = ${N(p.sg * p.S)}`, b(true, `F = ${N(p.sg * p.S)}`, `F = ${N(p.sg * p.S)}`)],
        ['Kontrolle der Einheit: N/mm² · mm² = N. Stimmt.', b(true, `F = ${fmt((p.sg * p.S) / 1000, 2)} kN`, `F = ${N(p.sg * p.S)}`)],
      );
    },
  }),

  task({
    id: 'f3', karte: 'zug', stufe: 2, familie: 'umgekehrt', src: BUCH + ', Nr. 4',
    title: 'Welche Streckgrenze braucht der Werkstoff?',
    gen: erst({ sz: 168, nu: 1.3 }, () => ({ sz: pick([120, 150, 168, 190, 210]), nu: pick([1.3, 1.5, 1.8, 2]) })),
    draw: (p) => B.stab({ d: 'd', F: 'F', art: 'zug', werk: `σ_z zul = ${p.sz} N/mm², ν = ${fmt(p.nu)}`, titel: 'Zugstange' }),
    text: (p) => `Für eine Zugstange darf σ_z zul = ${p.sz} N/mm² nicht überschritten werden. Verlangt ist ${fmt(p.nu)}-fache Sicherheit. Wie gross muss die Streckgrenze R_e des Werkstoffs mindestens sein?`,
    asks: (p) => [{ k: 'R_e', unit: 'N/mm²', v: p.sz * p.nu, d: 1 }],
    fehler: (p) => [{ ask: 0, v: p.sz / p.nu, msg: 'Falsch umgestellt. Aus σ_z zul = R_e : ν folgt R_e = σ_z zul · ν. R_e muss grösser sein als σ_z zul.' }],
    tipps: () => ['σ_z zul = R_e : ν', 'Beide Seiten mal ν.', 'R_e = σ_z zul · ν'],
    loesung: (p) => [`${eq('R_e = σ_z zul · ν = ' + p.sz + ' N/mm² · ' + fmt(p.nu) + ' = ' + fmt(p.sz * p.nu, 1) + ' N/mm²')}`],
    erklaerung: (p) => {
      const b = (e?: string) => () => B.stab({ d: 'd', F: 'F', art: 'zug', werk: `σ_z zul = ${p.sz} N/mm², ν = ${fmt(p.nu)}`, titel: 'Zugstange', ergebnis: e });
      return E(
        [gg(`σ_z zul = ${p.sz} N/mm², ν = ${fmt(p.nu)}`, 'Streckgrenze R_e'), b()],
        ['Idee: Die zulässige Spannung ist die Grenzspannung geteilt durch die Sicherheit. Der Werkstoff muss also mehr aushalten als σ_z zul.', b()],
        ['Umstellen: σ_z zul = R_e : ν. Beide Seiten mal ν: <b>R_e = σ_z zul · ν</b>.', b()],
        [`Einsetzen: R_e = ${p.sz} N/mm² · ${fmt(p.nu)} = ${fmt(p.sz * p.nu, 1)} N/mm²`, b(`R_e ≥ ${fmt(p.sz * p.nu, 1)} N/mm²`)],
        [`Kontrolle: R_e ist grösser als σ_z zul (${fmt(p.sz * p.nu, 1)} > ${p.sz}). So muss es sein. Gewählt wird ein Werkstoff mit mindestens diesem R_e.`, b(`R_e ≥ ${fmt(p.sz * p.nu, 1)} N/mm²`)],
      );
    },
  }),

  task({
    id: 'f4', karte: 'zug', stufe: 3, familie: 'kette', src: BUCH + ', Nr. 5',
    title: 'Drahtseil: Spannung und Bruchsicherheit',
    gen: erst({ li: 6, dr: 19, d: 0.4, F: 3000, Fb: 22000 }, () => ({ li: pick([6, 8]), dr: pick([7, 12, 19]), d: pick([0.4, 0.5, 0.6]), F: pick([2000, 3000, 4000, 5000]), Fb: pick([20000, 25000, 30000, 40000]) })),
    draw: (p) => B.seil({ litzen: p.li, draehte: p.dr, d: `d = ${fmt(p.d)} mm`, F: `F = ${N(p.F)}` }),
    text: (p) => `Ein Drahtseil besteht aus ${p.li} Litzen mit je ${p.dr} Drähten von ${l(fmt(p.d) + ' mm')} Durchmesser. Belastung ${f('F = ' + N(p.F))}, Bruchlast ${fmt(p.Fb / 1000)} kN. Berechne a) den tragenden Querschnitt S, b) die Zugspannung σ_z und c) die Sicherheit gegen Bruch ν.`,
    asks: (p) => {
      const S = p.li * p.dr * kreis(p.d);
      return [{ k: 'a) S', unit: 'mm²', v: S, d: 2 }, { k: 'b) σ_z', unit: 'N/mm²', v: p.F / S, d: 1 }, { k: 'c) ν', unit: '', v: p.Fb / p.F }];
    },
    fehler: (p) => [
      { ask: 0, v: kreis(p.d), msg: 'Das ist nur ein Draht. Alle Drähte tragen: n = Litzen · Drähte.' },
      { ask: 0, v: p.dr * kreis(p.d), msg: 'Das ist nur eine Litze. Multipliziere auch mit der Anzahl Litzen.' },
      { ask: 2, v: p.F / p.Fb, msg: 'Umgekehrt. ν = Bruchlast : Belastung.' },
    ],
    tipps: () => ['Alle Drähte tragen gemeinsam: n = Litzen · Drähte.', 'S = n · π · d² : 4, dann σ_z = F : S.', 'Gleicher Querschnitt für beide Lasten: ν = F_Bruch : F.'],
    loesung: (p) => {
      const n = p.li * p.dr, S1 = kreis(p.d), S = n * S1;
      return [
        `${eq('n = ' + p.li + ' · ' + p.dr + ' = ' + n + ' Drähte')}, ${eq('S_1 = π · (' + fmt(p.d) + ' mm)² : 4 = ' + fmt(S1, 4) + ' mm²')}`,
        `a) ${eq('S = ' + n + ' · ' + fmt(S1, 4) + ' mm² = ' + fmt(S, 2) + ' mm²')}`,
        `b) ${eq('σ_z = ' + N(p.F) + ' : ' + fmt(S, 2) + ' mm² = ' + fmt(p.F / S, 1) + ' N/mm²')}`,
        `c) ${eq('ν = F_Bruch : F = ' + N(p.Fb) + ' : ' + N(p.F) + ' = ' + fmt(p.Fb / p.F))}`,
      ];
    },
    erklaerung: (p) => {
      const n = p.li * p.dr, S1 = kreis(p.d), S = n * S1;
      const b = (hv: boolean, e?: string) => () => B.seil({ litzen: p.li, draehte: p.dr, d: `d = ${fmt(p.d)} mm`, F: `F = ${N(p.F)}`, hervor: hv, ergebnis: e });
      return E(
        [gg(`${p.li} Litzen, je ${p.dr} Drähte, d = ${fmt(p.d)} mm, F = ${N(p.F)}, F_Bruch = ${N(p.Fb)}`, 'S, σ_z, ν'), b(false)],
        [`Kette in vier Gliedern: Anzahl Drähte → Fläche eines Drahts → ganze Fläche → Spannung. Zuerst zählen: n = ${p.li} · ${p.dr} = ${n} Drähte.`, b(true, `n = ${n} Drähte`)],
        [`Ein Draht: S_1 = π · (${fmt(p.d)} mm)² : 4 = ${fmt(S1, 4)} mm²`, b(true, `S_1 = ${fmt(S1, 4)} mm²`)],
        [`a) Alle Drähte zusammen: S = ${n} · ${fmt(S1, 4)} mm² = ${fmt(S, 2)} mm²`, b(true, `S = ${fmt(S, 2)} mm²`)],
        [`b) σ_z = F : S = ${N(p.F)} : ${fmt(S, 2)} mm² = ${fmt(p.F / S, 1)} N/mm²`, b(true, `σ_z = ${fmt(p.F / S, 1)} N/mm²`)],
        [`c) Bruchlast und Belastung wirken auf dieselbe Fläche. S kürzt sich weg: ν = F_Bruch : F = ${N(p.Fb)} : ${N(p.F)} = ${fmt(p.Fb / p.F)}`, b(true, `ν = ${fmt(p.Fb / p.F)}`)],
        ['Kontrolle: Hebezeug-Seile brauchen eine hohe Sicherheit. Ein ν von 5 bis 10 ist dort üblich.', b(true, `σ_z = ${fmt(p.F / S, 1)} N/mm², ν = ${fmt(p.Fb / p.F)}`)],
      );
    },
  }),

  task({
    id: 'f5', karte: 'zug', stufe: 2, familie: 'umgekehrt', src: BUCH + ', Nr. 6',
    title: 'Rundstahlkette: Durchmesser gesucht',
    gen: erst({ F: 10000, sz: 64 }, () => ({ F: pick([8000, 10000, 15000, 20000]), sz: pick([60, 64, 70, 80]) })),
    draw: (p) => B.kette({ F: `F = ${N(p.F)}`, d: 'd = ?' }),
    text: (p) => `Ein Kran hebt mit einer Rundstahlkette ${f('F = ' + N(p.F))}. Zulässig sind σ_z zul = ${p.sz} N/mm². Beide Querschnitte eines Kettenglieds tragen gleichmässig. Wie gross muss der Durchmesser ${l('d')} mindestens sein?`,
    asks: (p) => [{ k: 'd_min', unit: 'mm', v: Math.sqrt((4 * (p.F / 2 / p.sz)) / Math.PI), d: 2 }],
    fehler: (p) => [{ ask: 0, v: Math.sqrt((4 * (p.F / p.sz)) / Math.PI), msg: 'Ein Kettenglied hat zwei tragende Querschnitte. Jeder trägt nur F : 2.' }],
    tipps: () => ['Jedes Glied hat 2 Querschnitte. Jeder trägt F : 2.', 'S_erf = (F : 2) : σ_z zul', 'd = √(4 · S_erf : π), dann aufrunden.'],
    loesung: (p) => {
      const S = p.F / 2 / p.sz, d = Math.sqrt((4 * S) / Math.PI);
      return [
        `${eq('F_1 = ' + f('F') + ' : 2 = ' + N(p.F / 2))}`,
        `${eq('S_erf = F_1 : σ_z zul = ' + N(p.F / 2) + ' : ' + p.sz + ' N/mm² = ' + fmt(S, 1) + ' mm²')}`,
        `${eq(l('d') + ' = √(4 · S_erf : π) = √(4 · ' + fmt(S, 1) + ' mm² : π) = ' + l(fmt(d, 2) + ' mm'))} → gewählt ${Math.ceil(d)} mm`,
      ];
    },
    erklaerung: (p) => {
      const S = p.F / 2 / p.sz, d = Math.sqrt((4 * S) / Math.PI);
      const b = (hv: boolean, e?: string, dd = 'd = ?') => () => B.kette({ F: `F = ${N(p.F)}`, d: dd, hervor: hv, ergebnis: e });
      return E(
        [gg(`F = ${N(p.F)}, σ_z zul = ${p.sz} N/mm²`, 'Durchmesser d'), b(false)],
        ['Schneide ein Glied quer durch. Du triffst zwei Stellen (links und rechts). Beide tragen.', b(true)],
        [`Jeder Querschnitt trägt die Hälfte: F_1 = ${N(p.F)} : 2 = ${N(p.F / 2)}`, b(true, `F_1 = ${N(p.F / 2)}`)],
        [`Erforderliche Fläche, umgestellt aus σ_z = F : S: S_erf = F_1 : σ_z zul = ${N(p.F / 2)} : ${p.sz} N/mm² = ${fmt(S, 1)} mm²`, b(true, `S_erf = ${fmt(S, 1)} mm²`)],
        [`Durchmesser aus S = π · d² : 4: mal 4, durch π, Wurzel. d = √(4 · ${fmt(S, 1)} : π) = ${fmt(d, 2)} mm`, b(true, `d = ${fmt(d, 2)} mm`, `d = ${fmt(d, 2)} mm`)],
        [`Kontrolle: π · (${fmt(d, 2)} mm)² : 4 = ${fmt(kreis(d), 1)} mm². Stimmt. Kaufen würdest du den nächstgrösseren Durchmesser, also ${Math.ceil(d)} mm.`, b(true, `d_min = ${fmt(d, 2)} mm → ${Math.ceil(d)} mm`, `d = ${Math.ceil(d)} mm`)],
      );
    },
  }),

  task({
    id: 'f6', karte: 'zug', stufe: 2, familie: 'fehler', src: KREATIV + ' (Fehler aus dem QN)',
    title: 'Fehler finden: Die Fläche ist viel zu klein',
    gen: () => ({ d: pick([20, 24, 27, 30]), F: pick([20000, 30000, 40000]), p1: pos() }),
    draw: (p) => B.stab({ d: `d = ${p.d} mm`, F: `F = ${N(p.F)}`, art: 'zug' }),
    text: (p) => `Max rechnet für einen Stab mit ${l('d = ' + p.d + ' mm')} und ${f('F = ' + N(p.F))}: «S = π · ${p.d} : 4 = ${fmt((Math.PI * p.d) / 4, 2)} mm², σ_z = ${N(p.F)} : ${fmt((Math.PI * p.d) / 4, 2)} mm² = ${fmt(p.F / ((Math.PI * p.d) / 4))} N/mm²». a) Was ist falsch? b) Wie gross ist σ_z richtig?`,
    asks: (p) => [
      wahl('a) Fehler', ['Er hat d nicht quadriert', 'Er hätte mit dem Radius rechnen müssen', 'Er hätte mal 4 statt durch 4 rechnen müssen', 'Die Kraft muss in kN eingesetzt werden'], [
        '', 'Mit dem Radius gilt S = π · r². Mit d ist «π · d² : 4» genauso richtig, nur das Quadrat fehlt.', 'Durch 4 ist richtig: π · d² : 4.', 'Mit N und mm² kommt direkt N/mm² heraus. Das ist richtig.',
      ], p.p1),
      { k: 'b) σ_z', unit: 'N/mm²', v: p.F / kreis(p.d), d: 1 },
    ],
    fehler: (p) => [{ ask: 1, v: p.F / ((Math.PI * p.d) / 4), msg: 'Das ist Max’ falscher Wert. Rechne S = π · d² : 4 neu.' }],
    tipps: () => ['Prüfe die Formel für die Kreisfläche.', 'S = π · d² : 4. Wo fehlt das Quadrat?', `Plausibel? Ein Stab von 20 mm hat etwa 300 mm², nicht 16 mm².`],
    loesung: (p) => {
      const S = kreis(p.d);
      return [
        'a) Das Quadrat fehlt. Richtig: S = π · d² : 4.',
        `b) ${eq('S = π · (' + p.d + ' mm)² : 4 = ' + fmt(S, 1) + ' mm²')}, ${eq('σ_z = ' + N(p.F) + ' : ' + fmt(S, 1) + ' mm² = ' + fmt(p.F / S, 1) + ' N/mm²')}`,
      ];
    },
    erklaerung: (p) => {
      const S = kreis(p.d), Sf = (Math.PI * p.d) / 4;
      const b = (hv: boolean, e?: string) => () => B.stab({ d: `d = ${p.d} mm`, F: `F = ${N(p.F)}`, art: 'zug', hervor: hv, ergebnis: e });
      return E(
        [gg(`Max’ Rechnung, d = ${p.d} mm, F = ${N(p.F)}`, 'Fehler und richtiges σ_z'), b(false)],
        [`Prüfe zuerst mit gesundem Verstand: Ein Quadrat ${p.d} × ${p.d} mm hat ${p.d * p.d} mm². Der Kreis ist etwas kleiner. Max hat aber nur ${fmt(Sf, 1)} mm². Das ist viel zu wenig.`, b(true, `Max: ${fmt(Sf, 1)} mm² — viel zu klein!`)],
        [`Der Fehler: Max hat π · ${p.d} : 4 gerechnet. Das d muss aber quadriert werden: π · ${p.d}² : 4.`, b(true)],
        [`Richtig: S = π · ${p.d} mm · ${p.d} mm : 4 = ${fmt(S, 1)} mm²`, b(true, `S = ${fmt(S, 1)} mm²`)],
        [`σ_z = F : S = ${N(p.F)} : ${fmt(S, 1)} mm² = ${fmt(p.F / S, 1)} N/mm²`, b(true, `σ_z = ${fmt(p.F / S, 1)} N/mm²`)],
        ['Merke für die Prüfung: Rechne die Kreisfläche immer kurz im Kopf nach. Faustregel: S ≈ 0,8 · d². Das hätte den Fehler sofort gezeigt.', b(true, `Faustregel: S ≈ 0,8 · ${p.d}² ≈ ${fmt(0.8 * p.d * p.d, 0)} mm²`)],
      );
    },
  }),

  task({
    id: 'f23', karte: 'zug', stufe: 2, familie: 'kette', src: TB + ' S. 43, 2. Beispiel (Vordimensionierung)',
    title: 'Vordimensionierung: Rundstahl auf Zug',
    gen: erst({ w: 'S235JR', Re: 235, F: 15000 }, () => ({ ...pick(STAEHLE), F: pick([8000, 12000, 15000, 20000, 25000, 30000]) })),
    draw: (p) => B.stab({ d: 'd = ?', F: `F = ${N(p.F)}`, art: 'zug', werk: `${p.w}: R_e = ${p.Re} N/mm², ν = 1,7`, titel: 'Rundstahl auf Zug' }),
    text: (p) => `Ein Rundstahl aus ${p.w} (R_e = ${p.Re} N/mm²) wird statisch mit ${f('F = ' + N(p.F))} auf Zug belastet. Der Durchmesser ist noch offen. Darum rechnest du eine Vordimensionierung mit der Sicherheitszahl ν = 1,7. Berechne a) die zulässige Zugspannung σ_z zul, b) die erforderliche Querschnittsfläche S_erf und c) den Mindestdurchmesser ${l('d')}.`,
    asks: (p) => {
      const sz = p.Re / NU_VORDIM, S = p.F / sz;
      return [{ k: 'a) σ_z zul', unit: 'N/mm²', v: sz, d: 1 }, { k: 'b) S_erf', unit: 'mm²', v: S, d: 1 }, { k: 'c) d_min', unit: 'mm', v: dAus(S), d: 2 }];
    },
    fehler: (p) => {
      const sz = p.Re / NU_VORDIM, S = p.F / sz;
      return weg([sz, S, dAus(S)], [
        { ask: 0, v: p.Re / NU_NACHWEIS, msg: 'ν = 1,5 gilt für den Spannungsnachweis. Bei der Vordimensionierung ist ν = 1,7.' },
        { ask: 1, v: p.F / p.Re, msg: 'Du hast durch R_e geteilt. Die Sicherheit fehlt: S_erf = F : σ_z zul.' },
        { ask: 2, v: Math.sqrt(S), msg: 'Kreis: S = π · d² : 4. Darum d = √(4 · S_erf : π), nicht nur √S_erf.' },
      ]);
    },
    tipps: () => ['Vordimensionierung: Die Dicke ist noch offen. Darum gilt die höhere Sicherheitszahl ν = 1,7.', 'σ_z zul = R_e : ν, dann S_erf = F : σ_z zul.', 'd = √(4 · S_erf : π), dann aufrunden.'],
    loesung: (p) => {
      const sz = p.Re / NU_VORDIM, S = p.F / sz, d = dAus(S);
      return [
        `a) ${eq('σ_z zul = R_e : ν = ' + p.Re + ' N/mm² : 1,7 = ' + fmt(sz, 1) + ' N/mm²')}`,
        `b) ${eq('S_erf = ' + f('F') + ' : σ_z zul = ' + N(p.F) + ' : ' + fmt(sz, 1) + ' N/mm² = ' + fmt(S, 1) + ' mm²')}`,
        `c) ${eq(l('d') + ' = √(4 · S_erf : π) = √(4 · ' + fmt(S, 1) + ' mm² : π) = ' + l(fmt(d, 2) + ' mm'))} → gewählt ${Math.ceil(d)} mm`,
      ];
    },
    erklaerung: (p) => {
      const sz = p.Re / NU_VORDIM, S = p.F / sz, d = dAus(S), dw = Math.ceil(d);
      const b = (hv: boolean, e?: string, dd = 'd = ?') => () => B.stab({ d: dd, F: `F = ${N(p.F)}`, art: 'zug', werk: `${p.w}: R_e = ${p.Re} N/mm², ν = 1,7`, titel: 'Rundstahl auf Zug', hervor: hv, ergebnis: e });
      return E(
        [gg(`${p.w}, R_e = ${p.Re} N/mm², F = ${N(p.F)}, ν = 1,7`, 'σ_z zul, S_erf, d'), b(false)],
        ['Vordimensionierung heisst: Die Dicke ist noch nicht bekannt. Darum rechnet man mit der höheren Sicherheitszahl ν = 1,7. Beim Spannungsnachweis eines fertigen Teils wären es 1,5.', b(false)],
        [`a) σ_z zul = R_e : ν = ${p.Re} N/mm² : 1,7 = ${fmt(sz, 1)} N/mm²`, b(false, `σ_z zul = ${fmt(sz, 1)} N/mm²`)],
        [`b) So viel Fläche braucht es: S_erf = F : σ_z zul = ${N(p.F)} : ${fmt(sz, 1)} N/mm² = ${fmt(S, 1)} mm²`, b(true, `S_erf = ${fmt(S, 1)} mm²`)],
        [`c) Durchmesser aus S = π · d² : 4: d = √(4 · ${fmt(S, 1)} : π) = ${fmt(d, 2)} mm. Gewählt wird der nächste ganze Wert: ${dw} mm.`, b(true, `d_min = ${fmt(d, 2)} mm → ${dw} mm`, `d = ${dw} mm`)],
        [`Kontrolle: π · (${dw} mm)² : 4 = ${fmt(kreis(dw), 1)} mm². Das ist mehr als S_erf = ${fmt(S, 1)} mm². Der Stab hält.`, b(true, `d = ${dw} mm`, `d = ${dw} mm`)],
      );
    },
  }),

  // ================= Druck =================

  task({
    id: 'f7', karte: 'druck', stufe: 1, familie: 'rechnen', src: BUCH + ', Musterbeispiel Säule',
    title: 'Säule: Einheiten umrechnen und Druckspannung',
    gen: erst({ Scm: 138, FMN: 3.5 }, () => ({ Scm: pick([80, 100, 138, 160, 200]), FMN: pick([1.2, 2, 2.5, 3.5]) })),
    draw: (p) => B.saeule({ S: `S = ${p.Scm} cm²`, F: `F = ${fmt(p.FMN)} MN` }),
    text: (p) => `Eine Säule aus Baustahl mit S = ${p.Scm} cm² wird mit ${f('F = ' + fmt(p.FMN) + ' MN')} auf Druck belastet. Rechne a) S in mm² und b) F in N um. Berechne c) die Druckspannung σ_d.`,
    asks: (p) => [{ k: 'a) S', unit: 'mm²', v: p.Scm * 100 }, { k: 'b) F', unit: 'N', v: p.FMN * 1e6 }, { k: 'c) σ_d', unit: 'N/mm²', v: (p.FMN * 1e6) / (p.Scm * 100), d: 1 }],
    fehler: (p) => [
      { ask: 0, v: p.Scm * 10, msg: '1 cm = 10 mm, aber 1 cm² = 10 mm · 10 mm = 100 mm².' },
      { ask: 1, v: p.FMN * 1000, msg: 'M heisst Mega = Million. 1 MN = 1 000 000 N.' },
      { ask: 2, v: (p.FMN * 1e6) / p.Scm, msg: 'Du hast mit cm² gerechnet. Rechne S zuerst in mm² um.' },
    ],
    tipps: () => ['1 cm² = 100 mm², 1 MN = 1 000 000 N.', 'Erst umrechnen, dann rechnen.', 'σ_d = F : S'],
    loesung: (p) => [
      `a) ${eq('S = ' + p.Scm + ' cm² · 100 = ' + fmt(p.Scm * 100) + ' mm²')}`,
      `b) ${eq(f('F') + ' = ' + fmt(p.FMN) + ' MN · 1 000 000 = ' + N(p.FMN * 1e6))}`,
      `c) ${eq('σ_d = ' + f('F') + ' : S = ' + N(p.FMN * 1e6) + ' : ' + fmt(p.Scm * 100) + ' mm² = ' + fmt((p.FMN * 1e6) / (p.Scm * 100), 1) + ' N/mm²')}`,
    ],
    erklaerung: (p) => {
      const S = p.Scm * 100, F = p.FMN * 1e6;
      const b = (hv: boolean, e?: string) => () => B.saeule({ S: `S = ${p.Scm} cm²`, F: `F = ${fmt(p.FMN)} MN`, hervor: hv, ergebnis: e });
      return E(
        [gg(`S = ${p.Scm} cm², F = ${fmt(p.FMN)} MN`, 'S in mm², F in N, σ_d'), b(false)],
        ['Spannungen rechnet man immer in N und mm². Darum zuerst umrechnen.', b(false)],
        [`a) 1 cm² ist ein Quadrat von 10 mm × 10 mm = 100 mm². Also S = ${p.Scm} · 100 = ${fmt(S)} mm².`, b(true, `S = ${fmt(S)} mm²`)],
        [`b) Mega = Million: F = ${fmt(p.FMN)} · 1 000 000 = ${N(F)}.`, b(true, `F = ${N(F)}`)],
        [`c) σ_d = F : S = ${N(F)} : ${fmt(S)} mm² = ${fmt(F / S, 1)} N/mm²`, b(true, `σ_d = ${fmt(F / S, 1)} N/mm²`)],
        ['Kontrolle: Baustahl hält etwa 235 bis 355 N/mm². Der Wert liegt in einem sinnvollen Bereich.', b(true, `σ_d = ${fmt(F / S, 1)} N/mm²`)],
      );
    },
  }),

  task({
    id: 'f8', karte: 'druck', stufe: 2, familie: 'rechnen', src: BUCH + ', Druck Nr. 1',
    title: 'Schubstange aus Stahlrohr',
    gen: erst({ D: 60, s: 3, F: 56000, sdF: 210 }, () => ({ D: pick([40, 50, 60, 76]), s: pick([3, 4, 5]), F: pick([30000, 40000, 56000, 70000]), sdF: pick([210, 235, 275]) })),
    draw: (p) => B.stab({ d: `D = ${p.D} mm`, F: `F = ${N(p.F)}`, art: 'druck', werk: `σ_dF = ${p.sdF} N/mm²`, rohr: { s: `s = ${p.s} mm`, ri: (p.D - 2 * p.s) / p.D }, titel: 'Schubstange aus Rohr' }),
    text: (p) => `Eine Schubstange aus Stahlrohr ${l(p.D + ' × ' + p.s + ' mm')} wird mit ${f('F = ' + N(p.F))} auf Druck belastet. Quetschgrenze σ_dF = ${p.sdF} N/mm². Berechne a) den Querschnitt S, b) die Druckspannung σ_d und c) die Sicherheit ν.`,
    asks: (p) => {
      const S = (Math.PI / 4) * (p.D ** 2 - (p.D - 2 * p.s) ** 2), sg = p.F / S;
      return [{ k: 'a) S', unit: 'mm²', v: S, d: 1 }, { k: 'b) σ_d', unit: 'N/mm²', v: sg, d: 1 }, { k: 'c) ν', unit: '', v: p.sdF / sg }];
    },
    fehler: (p) => [
      { ask: 0, v: kreis(p.D), msg: 'Das ist ein voller Stab. Beim Rohr ziehst du die innere Fläche ab: S = π : 4 · (D² − d²).' },
      { ask: 0, v: (Math.PI / 4) * (p.D ** 2 - (p.D - p.s) ** 2), msg: 'Innendurchmesser falsch: Die Wand ist links und rechts. d = D − 2 · s.' },
    ],
    tipps: () => ['Rohr = grosser Kreis minus kleiner Kreis.', 'd = D − 2 · s, dann S = π : 4 · (D² − d²).', 'σ_d = F : S, ν = σ_dF : σ_d'],
    loesung: (p) => {
      const d = p.D - 2 * p.s, S = (Math.PI / 4) * (p.D ** 2 - d ** 2), sg = p.F / S;
      return [
        `${eq('d = D − 2 · s = ' + p.D + ' mm − 2 · ' + p.s + ' mm = ' + d + ' mm')}`,
        `a) ${eq('S = π : 4 · (D² − d²) = π : 4 · (' + p.D + '² − ' + d + '²) mm² = ' + fmt(S, 1) + ' mm²')}`,
        `b) ${eq('σ_d = ' + N(p.F) + ' : ' + fmt(S, 1) + ' mm² = ' + fmt(sg, 1) + ' N/mm²')}`,
        `c) ${eq('ν = σ_dF : σ_d = ' + p.sdF + ' : ' + fmt(sg, 1) + ' = ' + fmt(p.sdF / sg))}`,
      ];
    },
    erklaerung: (p) => {
      const d = p.D - 2 * p.s, S = (Math.PI / 4) * (p.D ** 2 - d ** 2), sg = p.F / S;
      const b = (hv: boolean, e?: string) => () => B.stab({ d: `D = ${p.D} mm`, F: `F = ${N(p.F)}`, art: 'druck', werk: `σ_dF = ${p.sdF} N/mm²`, rohr: { s: `s = ${p.s} mm`, ri: d / p.D }, titel: 'Schubstange aus Rohr', hervor: hv, ergebnis: e });
      return E(
        [gg(`Rohr D = ${p.D} mm, s = ${p.s} mm, F = ${N(p.F)}, σ_dF = ${p.sdF} N/mm²`, 'S, σ_d, ν'), b(false)],
        ['Beim Rohr trägt nur der Ring (orange). Das Loch in der Mitte trägt nichts.', b(true)],
        [`Innendurchmesser: Die Wand ist zweimal da, links und rechts. d = ${p.D} − 2 · ${p.s} = ${d} mm.`, b(true, `d = ${d} mm`)],
        [`a) Ring = grosser Kreis minus kleiner Kreis: S = π : 4 · (${p.D}² − ${d}²) = π : 4 · ${p.D ** 2 - d ** 2} = ${fmt(S, 1)} mm²`, b(true, `S = ${fmt(S, 1)} mm²`)],
        [`b) σ_d = F : S = ${N(p.F)} : ${fmt(S, 1)} mm² = ${fmt(sg, 1)} N/mm²`, b(true, `σ_d = ${fmt(sg, 1)} N/mm²`)],
        [`c) ν = σ_dF : σ_d = ${p.sdF} : ${fmt(sg, 1)} = ${fmt(p.sdF / sg)}. Bei zähem Stahl ist die Quetschgrenze gleich R_e.`, b(true, `ν = ${fmt(p.sdF / sg)}`)],
      );
    },
  }),

  task({
    id: 'f9', karte: 'druck', stufe: 2, familie: 'rechnen', src: QN + ', Nr. 3',
    title: 'Gewindespindel: zulässige Druckkraft',
    gen: erst({ d: 27, sz: 135 }, () => ({ d: pick([20, 24, 27, 30, 36]), sz: pick([100, 118, 135, 150]) })),
    draw: (p) => B.spindel({ d: `d = ${p.d} mm`, F: 'F_zul = ?' }),
    text: (p) => `Die Spindel einer Presse hat den Kerndurchmesser ${l('d = ' + p.d + ' mm')}. Zulässig ist σ_d zul = ${p.sz} N/mm². Berechne a) den Kernquerschnitt S und b) die zulässige Druckkraft ${f('F_zul')}.`,
    asks: (p) => [{ k: 'a) S', unit: 'mm²', v: kreis(p.d), d: 1 }, { k: 'b) F_zul', unit: 'N', v: p.sz * kreis(p.d) }],
    fehler: (p) => [
      { ask: 0, v: (Math.PI * p.d) / 4, msg: 'Das Quadrat fehlt. S = π · d² : 4. (Genau dieser Fehler kam im QN vor.)' },
      { ask: 1, v: p.sz * ((Math.PI * p.d) / 4), msg: 'Die Fläche ist zu klein, weil d nicht quadriert wurde. S = π · d² : 4.' },
    ],
    tipps: () => [KREIS_TIPP, 'σ_d zul = F_zul : S. Umstellen nach F_zul.', 'F_zul = σ_d zul · S'],
    loesung: (p) => {
      const S = kreis(p.d);
      return [
        `a) ${eq('S = π · (' + p.d + ' mm)² : 4 = ' + fmt(S, 1) + ' mm²')}`,
        `b) ${eq(f('F_zul') + ' = σ_d zul · S = ' + p.sz + ' N/mm² · ' + fmt(S, 1) + ' mm² = ' + f(N(p.sz * S)))}`,
      ];
    },
    erklaerung: (p) => {
      const S = kreis(p.d);
      const b = (hv: boolean, e?: string, F = 'F_zul = ?') => () => B.spindel({ d: `d = ${p.d} mm`, F, hervor: hv, ergebnis: e });
      return E(
        [gg(`d = ${p.d} mm, σ_d zul = ${p.sz} N/mm²`, 'S, F_zul'), b(false)],
        ['Die Spindel drückt. Tragen muss der Kernquerschnitt (orange), also der Kreis innerhalb der Gewindegänge.', b(true)],
        [`a) S = π · d² : 4 = π · ${p.d} mm · ${p.d} mm : 4 = π · ${p.d * p.d} mm² : 4 = ${fmt(S, 1)} mm²`, b(true, `S = ${fmt(S, 1)} mm²`)],
        [`Kopf-Kontrolle: 0,8 · ${p.d}² ≈ ${fmt(0.8 * p.d * p.d, 0)} mm². Passt. (Im QN stand hier fälschlich ${fmt((Math.PI * 27) / 4, 2)} mm² für d = 27 mm.)`, b(true, `S = ${fmt(S, 1)} mm²`)],
        ['b) Umstellen: σ_d zul = F_zul : S. Beide Seiten mal S: <b>F_zul = σ_d zul · S</b>.', b(true)],
        [`Einsetzen: F_zul = ${p.sz} N/mm² · ${fmt(S, 1)} mm² = ${N(p.sz * S)} = ${fmt((p.sz * S) / 1000, 1)} kN`, b(true, `F_zul = ${fmt((p.sz * S) / 1000, 1)} kN`, `F_zul = ${fmt((p.sz * S) / 1000, 1)} kN`)],
        ['Kontrolle mit Gefühl: Eine Spindel mit fast 3 cm Durchmesser trägt sicher viele Tonnen. Ein Resultat von nur 3 kN wäre unplausibel.', b(true, `F_zul = ${N(p.sz * S)}`, `F_zul = ${fmt((p.sz * S) / 1000, 1)} kN`)],
      );
    },
  }),

  task({
    id: 'f10', karte: 'druck', stufe: 2, familie: 'rechnen', src: BUCH + ', spröde Werkstoffe',
    title: 'Gusseisen auf Druck: zulässige Kraft',
    gen: () => ({ Rm: pick([150, 200, 250, 300]), nu: pick([2, 2.1]), S: pick([1200, 2000, 2500, 3600]) }), // ν gegen Bruch: TB S. 42 (Nachweis 2,0, Vordimensionierung 2,1)
    draw: (p) => B.guss({ S: `S = ${fmt(p.S)} mm²`, F: 'F_zul = ?' }),
    text: (p) => `Ein Lagerbock aus EN-GJL-${p.Rm} (Gusseisen mit Lamellengraphit, R_m = ${p.Rm} N/mm²) hat den kleinsten Querschnitt S = ${fmt(p.S)} mm². Sicherheitszahl gegen Bruch ν = ${fmt(p.nu)}. Für GJL gilt die Druckfestigkeit σ_dB = 2,5 · R_m, also σ_d zul = σ_dB : ν = 2,5 · R_m : ν. Berechne a) σ_d zul und b) die zulässige Druckkraft ${f('F_zul')}.`,
    asks: (p) => {
      const sz = (2.5 * p.Rm) / p.nu;
      return [{ k: 'a) σ_d zul', unit: 'N/mm²', v: sz, d: 1 }, { k: 'b) F_zul', unit: 'N', v: sz * p.S }];
    },
    fehler: (p) => [{ ask: 0, v: p.Rm / p.nu, msg: 'Spröde Werkstoffe halten auf Druck etwa 2,5-mal mehr als auf Zug. Faktor 2,5 nicht vergessen.' }],
    tipps: () => ['Gusseisen ist spröde. Auf Druck hält es viel mehr als auf Zug.', 'σ_d zul = 2,5 · R_m : ν', 'F_zul = σ_d zul · S'],
    loesung: (p) => {
      const sz = (2.5 * p.Rm) / p.nu;
      return [`a) ${eq('σ_d zul = 2,5 · R_m : ν = 2,5 · ' + p.Rm + ' N/mm² : ' + fmt(p.nu) + ' = ' + fmt(sz, 1) + ' N/mm²')}`, `b) ${eq(f('F_zul') + ' = ' + fmt(sz, 1) + ' N/mm² · ' + fmt(p.S) + ' mm² = ' + f(N(sz * p.S)))}`];
    },
    erklaerung: (p) => {
      const sz = (2.5 * p.Rm) / p.nu;
      const b = (hv: boolean, e?: string) => () => B.guss({ S: `S = ${fmt(p.S)} mm²`, F: 'F_zul = ?', hervor: hv, ergebnis: e });
      return E(
        [gg(`R_m = ${p.Rm} N/mm², ν = ${fmt(p.nu)}, S = ${fmt(p.S)} mm²`, 'σ_d zul, F_zul'), b(false)],
        ['Gusseisen ist spröde: Auf Zug bricht es früh, auf Druck hält es etwa 2,5-mal mehr. Darum gilt die Druckfestigkeit σ_dB ≈ 2,5 · R_m.', b(false)],
        [`a) σ_d zul = 2,5 · R_m : ν = 2,5 · ${p.Rm} : ${fmt(p.nu)} = ${fmt(sz, 1)} N/mm²`, b(true, `σ_d zul = ${fmt(sz, 1)} N/mm²`)],
        [`b) Die Kraft verteilt sich auf den kleinsten Querschnitt (orange). F_zul = σ_d zul · S = ${fmt(sz, 1)} · ${fmt(p.S)} = ${N(sz * p.S)}`, b(true, `F_zul = ${fmt((sz * p.S) / 1000, 1)} kN`)],
        ['Kontrolle: Bei zähem Stahl rechnest du mit R_e : ν, ohne 2,5. Der Faktor 2,5 gilt nur für GJL auf Druck (GJM 1,5, GJS 1,3).', b(true, `F_zul = ${N(sz * p.S)}`)],
      );
    },
  }),

  task({
    id: 'f11', karte: 'druck', stufe: 2, familie: 'kette', src: BUCH + ', Druck Nr. 4',
    title: 'Presse auf Gummipuffern',
    gen: erst({ n: 4, d: 100, F: 30000, sz: 3 }, () => ({ n: pick([4, 6]), d: pick([80, 100, 120]), F: pick([20000, 30000, 40000]), sz: pick([2, 3, 4]) })),
    draw: (p) => B.puffer({ n: p.n, d: `d = ${p.d} mm`, F: `F_G = ${N(p.F)}` }),
    text: (p) => `Eine Presse mit ${f('F_G = ' + N(p.F))} steht auf ${p.n} Gummi-Metall-Puffern mit ${l('d = ' + p.d + ' mm')}. Zulässig sind σ_d zul = ${p.sz} N/mm². Berechne a) die Kraft pro Puffer, b) die Druckspannung σ_d in einem Puffer und c) die Sicherheit ν.`,
    asks: (p) => {
      const F1 = p.F / p.n, sg = F1 / kreis(p.d);
      return [{ k: 'a) F_1', unit: 'N', v: F1 }, { k: 'b) σ_d', unit: 'N/mm²', v: sg, d: 3 }, { k: 'c) ν', unit: '', v: p.sz / sg }];
    },
    fehler: (p) => [{ ask: 1, v: p.F / kreis(p.d), msg: `Die Last verteilt sich auf ${p.n} Puffer. Teile F_G zuerst durch ${p.n}.` }],
    tipps: () => ['Die Last verteilt sich gleichmässig auf alle Puffer.', 'F_1 = F_G : n, dann σ_d = F_1 : S.', 'ν = σ_d zul : σ_d'],
    loesung: (p) => {
      const F1 = p.F / p.n, S = kreis(p.d), sg = F1 / S;
      return [
        `a) ${eq('F_1 = ' + f('F_G') + ' : n = ' + N(p.F) + ' : ' + p.n + ' = ' + N(F1))}`,
        `b) ${eq('S = π · (' + p.d + ' mm)² : 4 = ' + fmt(S) + ' mm²')}, ${eq('σ_d = ' + N(F1) + ' : ' + fmt(S) + ' mm² = ' + fmt(sg, 3) + ' N/mm²')}`,
        `c) ${eq('ν = ' + p.sz + ' : ' + fmt(sg, 3) + ' = ' + fmt(p.sz / sg))}`,
      ];
    },
    erklaerung: (p) => {
      const F1 = p.F / p.n, S = kreis(p.d), sg = F1 / S;
      const b = (hv: boolean, e?: string) => () => B.puffer({ n: p.n, d: `d = ${p.d} mm`, F: `F_G = ${N(p.F)}`, hervor: hv, ergebnis: e });
      return E(
        [gg(`F_G = ${N(p.F)}, ${p.n} Puffer, d = ${p.d} mm, σ_d zul = ${p.sz} N/mm²`, 'F_1, σ_d, ν'), b(false)],
        [`a) Die Presse steht auf ${p.n} Puffern. Jeder trägt gleich viel: F_1 = ${N(p.F)} : ${p.n} = ${N(F1)}.`, b(true, `F_1 = ${N(F1)}`)],
        [`b) Fläche eines Puffers: S = π · ${p.d}² : 4 = ${fmt(S)} mm²`, b(true, `S = ${fmt(S)} mm²`)],
        [`σ_d = F_1 : S = ${N(F1)} : ${fmt(S)} mm² = ${fmt(sg, 3)} N/mm²`, b(true, `σ_d = ${fmt(sg, 3)} N/mm²`)],
        [`c) ν = σ_d zul : σ_d = ${p.sz} : ${fmt(sg, 3)} = ${fmt(p.sz / sg)}`, b(true, `ν = ${fmt(p.sz / sg)}`)],
        ['Kontrolle: Gummi hält viel weniger als Stahl. Darum ist σ_d zul hier nur wenige N/mm². Die Puffer sind trotzdem sicher, weil ihre Fläche gross ist.', b(true, `σ_d = ${fmt(sg, 3)} N/mm², ν = ${fmt(p.sz / sg)}`)],
      );
    },
  }),

  task({
    id: 'f12', karte: 'druck', stufe: 1, familie: 'schaetzen', src: KREATIV,
    title: 'Kreisfläche im Kopf schätzen',
    gen: () => ({ d: pick([20, 27, 30, 40]), p1: pos() }),
    draw: (p) => B.spindel({ d: `d = ${p.d} mm`, F: 'F' }),
    text: (p) => `Schätze ohne Taschenrechner: Wie gross ist der Querschnitt einer Spindel mit ${l('d = ' + p.d + ' mm')}?`,
    asks: (p) => {
      const r = (x: number) => (x >= 100 ? Math.round(x / 10) * 10 : Math.round(x));
      return [wahl('S etwa', [`etwa ${fmt(r(kreis(p.d)))} mm²`, `etwa ${fmt(r((Math.PI * p.d) / 4))} mm²`, `etwa ${fmt(r(Math.PI * p.d * p.d))} mm²`, `etwa ${fmt(r(Math.PI * p.d))} mm²`], [
        '', 'Das ist π · d : 4. Das Quadrat fehlt.', 'Das ist π · d². «: 4» fehlt.', 'Das ist π · d, der Umfang in mm, keine Fläche.',
      ], p.p1)];
    },
    tipps: () => ['Faustregel: S ≈ 0,8 · d².', `d² zuerst im Kopf.`, 'Dann etwas weniger als d² nehmen (80 %).'],
    loesung: (p) => [`S = π · d² : 4 ≈ 0,8 · d² = 0,8 · ${p.d * p.d} mm² ≈ ${fmt(0.8 * p.d * p.d, 0)} mm². Genau: ${fmt(kreis(p.d), 1)} mm².`],
    erklaerung: (p) => {
      const b = (hv: boolean, e?: string) => () => B.spindel({ d: `d = ${p.d} mm`, F: 'F', hervor: hv, ergebnis: e });
      return E(
        [gg(`d = ${p.d} mm`, 'Kreisfläche S, geschätzt'), b(false)],
        [`Stell dir ein Quadrat um den Kreis vor: ${p.d} mm × ${p.d} mm = ${p.d * p.d} mm².`, b(true, `Quadrat: ${p.d * p.d} mm²`)],
        ['Der Kreis füllt das Quadrat zu knapp 80 % (genau π : 4 = 0,785).', b(true)],
        [`Also: S ≈ 0,8 · ${p.d * p.d} mm² ≈ ${fmt(0.8 * p.d * p.d, 0)} mm². Genau: ${fmt(kreis(p.d), 1)} mm².`, b(true, `S ≈ ${fmt(kreis(p.d), 0)} mm²`)],
        ['Mit diesem Trick prüfst du an der Prüfung jede Kreisfläche in 5 Sekunden.', b(true, 'S ≈ 0,8 · d²')],
      );
    },
  }),

  task({
    id: 'f24', karte: 'druck', stufe: 3, familie: 'kette', src: TB + ' S. 43, 3. Beispiel (Gestell aus Gusseisen)',
    title: 'Gestell aus Gusseisen: erforderliche Fläche',
    gen: erst({ ...GUSS[3], F: 1200 }, () => ({ ...pick(GUSS), F: pick([300, 500, 800, 1200]) })),
    draw: (p) => B.guss({ S: 'S_erf = ?', F: `F = ${fmt(p.F)} kN`, titel: 'Gestell aus Gusseisen' }),
    text: (p) => `Ein Maschinengestell aus ${p.w} (R_m = ${p.Rm} N/mm²) wird statisch mit ${f('F = ' + fmt(p.F) + ' kN')} auf Druck belastet. Vordimensionierung gegen Bruch mit ν = 2,1. Druckfestigkeit nach Tabellenbuch: GJL σ_dB = 2,5 · R_m, GJM σ_dB = 1,5 · R_m, GJS σ_dB = 1,3 · R_m. Berechne a) σ_dB, b) σ_d zul und c) die erforderliche Querschnittsfläche S_erf.`,
    asks: (p) => {
      const dB = p.k * p.Rm, dz = dB / NU_BRUCH_VORDIM;
      return [{ k: 'a) σ_dB', unit: 'N/mm²', v: dB }, { k: 'b) σ_d zul', unit: 'N/mm²', v: dz, d: 1 }, { k: 'c) S_erf', unit: 'mm²', v: (p.F * 1000) / dz, d: 1 }];
    },
    fehler: (p) => {
      const dB = p.k * p.Rm, dz = dB / NU_BRUCH_VORDIM;
      return weg([dB, dz, (p.F * 1000) / dz], [
        { ask: 0, v: p.Rm, msg: `Bei Guss ist die Druckfestigkeit höher als R_m. Für ${p.art} gilt σ_dB = ${fmt(p.k)} · R_m.` },
        { ask: 0, v: 2.5 * p.Rm, msg: `Der Faktor 2,5 gilt nur für GJL. ${p.w} ist ${p.art}: σ_dB = ${fmt(p.k)} · R_m.` },
        { ask: 1, v: dB / 2, msg: 'ν = 2,0 gilt für den Spannungsnachweis. Bei der Vordimensionierung ist ν = 2,1.' },
        { ask: 2, v: (p.F * 1000) / dB, msg: 'Du hast durch σ_dB geteilt. Die Sicherheit fehlt: S_erf = F : σ_d zul.' },
      ]);
    },
    tipps: () => ['Zuerst die Gusssorte bestimmen: GJL, GJM oder GJS.', 'σ_dB = Faktor · R_m, dann σ_d zul = σ_dB : ν.', 'S_erf = F : σ_d zul, F in N.'],
    loesung: (p) => {
      const dB = p.k * p.Rm, dz = dB / NU_BRUCH_VORDIM, S = (p.F * 1000) / dz;
      return [
        `a) ${p.art}: ${eq('σ_dB = ' + fmt(p.k) + ' · R_m = ' + fmt(p.k) + ' · ' + p.Rm + ' N/mm² = ' + fmt(dB) + ' N/mm²')}`,
        `b) ${eq('σ_d zul = σ_dB : ν = ' + fmt(dB) + ' N/mm² : 2,1 = ' + fmt(dz, 1) + ' N/mm²')}`,
        `c) ${eq('S_erf = ' + f('F') + ' : σ_d zul = ' + N(p.F * 1000) + ' : ' + fmt(dz, 1) + ' N/mm² = ' + fmt(S, 1) + ' mm²')}`,
      ];
    },
    erklaerung: (p) => {
      const dB = p.k * p.Rm, dz = dB / NU_BRUCH_VORDIM, S = (p.F * 1000) / dz;
      const b = (hv: boolean, e?: string, SS = 'S_erf = ?') => () => B.guss({ S: SS, F: `F = ${fmt(p.F)} kN`, titel: 'Gestell aus Gusseisen', hervor: hv, ergebnis: e });
      return E(
        [gg(`${p.w}, R_m = ${p.Rm} N/mm², F = ${fmt(p.F)} kN, ν = 2,1`, 'σ_dB, σ_d zul, S_erf'), b(false)],
        [`Gusseisen ist spröde. Man rechnet gegen Bruch mit der Druckfestigkeit σ_dB. ${p.w} ist ${p.art === 'GJL' ? 'Gusseisen mit Lamellengraphit (GJL)' : p.art === 'GJS' ? 'Gusseisen mit Kugelgraphit (GJS)' : 'Temperguss (GJM)'}.`, b(false)],
        [`a) Für ${p.art} gilt σ_dB = ${fmt(p.k)} · R_m = ${fmt(p.k)} · ${p.Rm} N/mm² = ${fmt(dB)} N/mm²`, b(false, `σ_dB = ${fmt(dB)} N/mm²`)],
        [`b) Vordimensionierung gegen Bruch: ν = 2,1. σ_d zul = ${fmt(dB)} : 2,1 = ${fmt(dz, 1)} N/mm²`, b(false, `σ_d zul = ${fmt(dz, 1)} N/mm²`)],
        [`c) F in N: ${fmt(p.F)} kN = ${N(p.F * 1000)}. S_erf = ${N(p.F * 1000)} : ${fmt(dz, 1)} N/mm² = ${fmt(S, 1)} mm²`, b(true, `S_erf = ${fmt(S, 1)} mm²`, `S_erf = ${fmt(S, 0)} mm²`)],
        [`Kontrolle: ${fmt(S, 0)} mm² sind etwa ${fmt(S / 100, 0)} cm², zum Beispiel ein Quadrat von ${fmt(Math.sqrt(S), 0)} mm Seitenlänge. Für ein Gestell passt das.`, b(true, `S_erf = ${fmt(S, 1)} mm²`, `S_erf = ${fmt(S, 0)} mm²`)],
      );
    },
  }),

  // ================= Flächenpressung =================

  task({
    id: 'f13', karte: 'flaeche', stufe: 1, familie: 'rechnen', src: QN,
    title: 'Flächenpressung unter einem Maschinenfuss',
    gen: () => ({ a: pick([120, 150, 200, 250]), b: pick([80, 100, 120]), F: pick([12000, 20000, 30000, 45000]) }),
    draw: (p) => B.auflage({ a: `a = ${p.a} mm`, b: `b = ${p.b} mm`, F: `F = ${N(p.F)}` }),
    text: (p) => `Ein Maschinenfuss mit der Auflagefläche ${l(p.a + ' mm × ' + p.b + ' mm')} drückt mit ${f('F = ' + N(p.F))} auf einen Betonsockel. Berechne a) die Fläche A, b) die Flächenpressung p in N/mm² und c) in N/cm².`,
    asks: (p) => {
      const A = p.a * p.b, pp = p.F / A;
      return [{ k: 'a) A', unit: 'mm²', v: A }, { k: 'b) p', unit: 'N/mm²', v: pp, d: 3 }, { k: 'c) p', unit: 'N/cm²', v: pp * 100, d: 1 }];
    },
    fehler: (p) => [{ ask: 2, v: p.F / (p.a * p.b) / 100, msg: '1 cm² = 100 mm². Auf einen cm² drückt also 100-mal mehr als auf einen mm². p in N/cm² = p in N/mm² · 100.' }],
    tipps: () => ['Flächenpressung = Kraft pro Berührungsfläche.', 'A = a · b, p = F : A.', '1 N/mm² = 100 N/cm².'],
    loesung: (p) => {
      const A = p.a * p.b, pp = p.F / A;
      return [
        `a) ${eq('A = a · b = ' + p.a + ' mm · ' + p.b + ' mm = ' + fmt(A) + ' mm²')}`,
        `b) ${eq('p = ' + f('F') + ' : A = ' + N(p.F) + ' : ' + fmt(A) + ' mm² = ' + fmt(pp, 3) + ' N/mm²')}`,
        `c) ${eq('p = ' + fmt(pp, 3) + ' N/mm² · 100 = ' + fmt(pp * 100, 1) + ' N/cm²')}`,
      ];
    },
    erklaerung: (p) => {
      const A = p.a * p.b, pp = p.F / A;
      const b = (hv: boolean, e?: string) => () => B.auflage({ a: `a = ${p.a} mm`, b: `b = ${p.b} mm`, F: `F = ${N(p.F)}`, hervor: hv, ergebnis: e });
      return E(
        [gg(`a = ${p.a} mm, b = ${p.b} mm, F = ${N(p.F)}`, 'A, p in N/mm² und N/cm²'), b(false)],
        ['Flächenpressung entsteht, wo zwei Teile aufeinander drücken. Es zählt nur die Berührungsfläche (orange).', b(true)],
        [`a) A = a · b = ${p.a} mm · ${p.b} mm = ${fmt(A)} mm²`, b(true, `A = ${fmt(A)} mm²`)],
        [`b) p = F : A = ${N(p.F)} : ${fmt(A)} mm² = ${fmt(pp, 3)} N/mm²`, b(true, `p = ${fmt(pp, 3)} N/mm²`)],
        [`c) Ein cm² hat 100 mm². Auf einen cm² drückt also 100-mal mehr: ${fmt(pp, 3)} · 100 = ${fmt(pp * 100, 1)} N/cm²`, b(true, `p = ${fmt(pp * 100, 1)} N/cm²`)],
        ['Kontrolle: Der Wert in N/cm² ist immer 100-mal grösser als in N/mm². Im QN war p in N/cm² gefragt. Lies die Einheit in der Frage genau.', b(true, `p = ${fmt(pp, 3)} N/mm² = ${fmt(pp * 100, 1)} N/cm²`)],
      );
    },
  }),

  task({
    id: 'f14', karte: 'flaeche', stufe: 2, familie: 'umgekehrt', src: QN + ', Stirnzapfen',
    title: 'Stirnzapfen: Wie lang muss das Lager sein?',
    gen: () => ({ F: pick([6000, 8000, 12000, 16000]), d: pick([30, 40, 50]), pz: pick([4, 5, 8, 10]) }),
    draw: (p) => B.zapfen({ d: `d = ${p.d} mm`, l: 'l = ?', F: `F = ${N(p.F)}` }),
    text: (p) => `Ein Stirnzapfen mit ${l('d = ' + p.d + ' mm')} wird mit ${f('F = ' + N(p.F))} belastet. Die Lagerschale erlaubt p_zul = ${p.pz} N/mm². Wie lang muss das Lager ${l('l')} mindestens sein? Hinweis: Tragende Fläche ist die projizierte Fläche A = d · l.`,
    asks: (p) => [{ k: 'l_min', unit: 'mm', v: p.F / (p.pz * p.d), d: 1 }],
    fehler: (p) => [{ ask: 0, v: p.F / (p.pz * kreis(p.d)), msg: 'Beim Lager zählt nicht die Kreisfläche, sondern die projizierte Fläche A = d · l (Rechteck).' }],
    tipps: () => ['Projizierte Fläche: Schatten des Zapfens, ein Rechteck d × l.', 'p = F : (d · l)', 'l = F : (p_zul · d)'],
    loesung: (p) => [`${eq(l('l') + ' = ' + f('F') + ' : (p_zul · d) = ' + N(p.F) + ' : (' + p.pz + ' N/mm² · ' + p.d + ' mm) = ' + l(fmt(p.F / (p.pz * p.d), 1) + ' mm'))}`],
    erklaerung: (p) => {
      const L = p.F / (p.pz * p.d);
      const b = (hv: boolean, e?: string, ll = 'l = ?') => () => B.zapfen({ d: `d = ${p.d} mm`, l: ll, F: `F = ${N(p.F)}`, hervor: hv, ergebnis: e });
      return E(
        [gg(`d = ${p.d} mm, F = ${N(p.F)}, p_zul = ${p.pz} N/mm²`, 'Lagerlänge l'), b(false)],
        ['Der runde Zapfen drückt auf die Lagerschale. Man rechnet mit seinem «Schatten» von oben: ein Rechteck d × l. Das ist die projizierte Fläche.', b(true)],
        ['Formel: p = F : A mit A = d · l. Also p = F : (d · l).', b(true)],
        ['Umstellen nach l: Beide Seiten mal (d · l), dann durch (p · d): <b>l = F : (p_zul · d)</b>.', b(true)],
        [`Einsetzen: l = ${N(p.F)} : (${p.pz} N/mm² · ${p.d} mm) = ${N(p.F)} : ${p.pz * p.d} N/mm = ${fmt(L, 1)} mm`, b(true, `l_min = ${fmt(L, 1)} mm`, `l = ${fmt(L, 1)} mm`)],
        [`Kontrolle: A = ${p.d} · ${fmt(L, 1)} = ${fmt(p.d * L)} mm², p = ${N(p.F)} : ${fmt(p.d * L)} mm² = ${p.pz} N/mm². Stimmt.`, b(true, `l_min = ${fmt(L, 1)} mm`, `l = ${fmt(L, 1)} mm`)],
      );
    },
  }),

  task({
    id: 'f15', karte: 'flaeche', stufe: 2, familie: 'rechnen', src: QN + ', Nr. 5 Prismenführung',
    title: 'Prismenführung: Flächenpressung',
    gen: erst({ F: 8400, L: 1500, a: 60, b: 8 }, () => ({ F: pick([4800, 6000, 7500, 8400, 12000]), L: pick([600, 800, 1200, 1500, 2000]), a: pick([40, 50, 60, 80]), b: pick([6, 8, 10]) })),
    draw: (p) => B.prisma({ F: `F = ${kN(p.F)}`, a: `a = ${p.a}`, b: `b = ${p.b}`, l: `l = ${meter(p.L)}` }),
    text: (p) => `Eine Prismenführung mit ${l('l = ' + meter(p.L))} Länge wird mit einer Kraft von ${f('F = ' + kN(p.F))} beansprucht. Die Öffnung ist ${l('a = ' + p.a + ' mm')} breit, die Nut unten ${l('b = ' + p.b + ' mm')}. Wie gross ist die Flächenpressung p? Berechne a) die projizierte Fläche A und b) p in N/mm².`,
    asks: (p) => {
      const A = p.a * p.L - p.b * p.L;
      return [{ k: 'a) A', unit: 'mm²', v: A }, { k: 'b) p', unit: 'N/mm²', v: p.F / A, d: 3 }];
    },
    fehler: (p) => {
      const A = p.a * p.L - p.b * p.L;
      return weg([A, p.F / A], [
        { ask: 0, v: p.a * p.L, msg: 'Die Nut b trägt nicht. Ziehe b · l ab: A = a · l − b · l.' },
        { ask: 0, v: p.a * (p.L / 1000) - p.b * (p.L / 1000), msg: 'l in mm einsetzen: ' + meter(p.L) + ' = ' + fmt(p.L) + ' mm.' },
        { ask: 1, v: p.F / (p.a * p.L), msg: 'Mit A = a · l ist die Nut nicht abgezogen. Nimm A = a · l − b · l.' },
        { ask: 1, v: p.F / 1000 / A, msg: 'F zuerst in N umrechnen: ' + kN(p.F) + ' = ' + N(p.F) + '.' },
      ]);
    },
    tipps: () => ['Schau von oben auf die Führung: Du siehst ein Rechteck a × l. In der Mitte liegt die Nut b, sie trägt nicht.', 'A = a · l − b · l (l in mm, F in N).', 'p = F : A'],
    loesung: (p) => {
      const A = p.a * p.L - p.b * p.L;
      return [
        `${eq('l = ' + meter(p.L) + ' = ' + fmt(p.L) + ' mm, F = ' + kN(p.F) + ' = ' + N(p.F))}`,
        `a) ${eq('A = a · l − b · l = ' + p.a + ' mm · ' + fmt(p.L) + ' mm − ' + p.b + ' mm · ' + fmt(p.L) + ' mm = ' + fmt(p.a * p.L) + ' mm² − ' + fmt(p.b * p.L) + ' mm² = ' + fmt(A) + ' mm²')}`,
        `b) ${eq('p = ' + f('F') + ' : A = ' + N(p.F) + ' : ' + fmt(A) + ' mm² = ' + fmt(p.F / A, 3) + ' N/mm²')}`,
      ];
    },
    erklaerung: (p) => {
      const A = p.a * p.L - p.b * p.L, pp = p.F / A;
      const b = (hv: boolean, e?: string) => () => B.prisma({ F: `F = ${kN(p.F)}`, a: `a = ${p.a}`, b: `b = ${p.b}`, l: `l = ${meter(p.L)}`, hervor: hv, ergebnis: e });
      return E(
        [gg(`F = ${kN(p.F)}, l = ${meter(p.L)}, a = ${p.a} mm, b = ${p.b} mm`, 'Flächenpressung p'), b(false)],
        ['Der Schlitten drückt auf die zwei schrägen Flanken (orange). Wie beim Lagerzapfen rechnest du mit der projizierten Fläche: Du schaust von oben.', b(true)],
        ['Von oben siehst du ein Rechteck a × l. In der Mitte liegt die Nut b. Dort berührt der Schlitten nicht. Also: <b>A = a · l − b · l</b>.', b(true)],
        [`Zuerst umrechnen: l = ${meter(p.L)} = ${fmt(p.L)} mm, F = ${kN(p.F)} = ${N(p.F)}.`, b(true)],
        [`a) A = ${p.a} mm · ${fmt(p.L)} mm − ${p.b} mm · ${fmt(p.L)} mm = ${fmt(p.a * p.L)} mm² − ${fmt(p.b * p.L)} mm² = ${fmt(A)} mm²`, b(true, `A = ${fmt(A)} mm²`)],
        [`b) p = F : A = ${N(p.F)} : ${fmt(A)} mm² = ${fmt(pp, 3)} N/mm²`, b(true, `p = ${fmt(pp, 3)} N/mm²`)],
        [`Kontrolle: Der Winkel der Flanken kommt nicht vor. Zusatz: Rechnet man mit der Normalkraft auf die schräge Flanke, kommt dasselbe p heraus. Die Flanke ist grösser, aber die Normalkraft auch.`, b(true, `p = ${fmt(pp, 3)} N/mm²`)],
      );
    },
  }),

  task({
    id: 'f16', karte: 'flaeche', stufe: 1, familie: 'waswaere', src: KREATIV,
    title: 'Was wäre, wenn der Fuss breiter ist?',
    gen: () => ({ k: pick([2, 3, 4]), p1: pos() }),
    draw: () => B.auflage({ a: 'a', b: 'b', F: 'F' }),
    text: (p) => `Ein Maschinenfuss drückt mit gleicher Kraft F auf den Boden. Man ersetzt ihn durch einen Fuss mit ${p.k}-mal grösserer Auflagefläche. Was passiert mit der Flächenpressung p?`,
    asks: (p) => [wahl('p', [`wird ${p.k}-mal kleiner`, `wird ${p.k}-mal grösser`, 'bleibt gleich, weil F gleich bleibt', `wird ${p.k * p.k}-mal kleiner`], [
      '', 'Mehr Fläche verteilt die Kraft besser. p wird kleiner.', 'p hängt auch von A ab: p = F : A.', 'Die Fläche ist schon gegeben. Sie geht nicht im Quadrat ein.',
    ], p.p1)],
    tipps: () => ['p = F : A', 'A steht unten im Bruch.', 'Grössere Fläche, kleinere Pressung.'],
    loesung: (p) => [`p = F : A. Wird A ${p.k}-mal grösser, wird p ${p.k}-mal kleiner. Darum stellt man schwere Maschinen auf breite Füsse.`],
    erklaerung: (p) => E(
      [gg(`gleiche Kraft, Fläche × ${p.k}`, 'Änderung der Flächenpressung'), () => B.auflage({ a: 'a', b: 'b', F: 'F' })],
      ['Formel: p = F : A. F bleibt gleich. A steht unten im Bruch.', () => B.auflage({ a: 'a', b: 'b', F: 'F', hervor: true })],
      [`Wird die Fläche ${p.k}-mal grösser, verteilt sich dieselbe Kraft auf ${p.k}-mal mehr mm². Jeder mm² bekommt ${p.k}-mal weniger.`, () => B.auflage({ a: `${p.k} · a`, b: 'b', F: 'F', hervor: true })],
      [`Also wird p ${p.k}-mal kleiner.`, () => B.auflage({ a: `${p.k} · a`, b: 'b', F: 'F', hervor: true, ergebnis: `p_neu = p : ${p.k}` })],
      ['Alltag: Mit Schneeschuhen sinkst du nicht ein. Gleiches Gewicht, viel mehr Fläche.', () => B.auflage({ a: `${p.k} · a`, b: 'b', F: 'F', hervor: true, ergebnis: `p_neu = p : ${p.k}` })],
    ),
  }),

  task({
    id: 'f17', karte: 'flaeche', stufe: 1, familie: 'begruenden', src: KREATIV,
    title: 'Warum eine Unterlegscheibe?',
    gen: () => ({ p1: pos() }),
    draw: () => B.scheibe(),
    text: () => 'Eine Schraube soll ein Brett aus weichem Holz festhalten. Warum legt man eine grosse Unterlegscheibe unter den Kopf?',
    asks: (p) => [wahl('Grund', [
      'grössere Auflagefläche, kleinere Flächenpressung',
      'grössere Auflagefläche, grössere Flächenpressung',
      'gleiche Fläche, aber kleinere Schraubenkraft',
      'damit die Schraube auf Abscherung hält',
    ], [
      '', 'p = F : A. Mehr Fläche gibt weniger Pressung, nicht mehr.', 'Die Schraubenkraft bleibt gleich. Die Scheibe verteilt sie nur.', 'Abscherung spielt hier keine Rolle. Es geht um das Eindrücken ins Holz.',
    ], p.p1)],
    tipps: () => ['Was drückt sich ins Holz ein?', 'p = F : A', 'Die Scheibe vergrössert A.'],
    loesung: () => ['Die Scheibe vergrössert die Auflagefläche. Bei gleicher Kraft sinkt die Flächenpressung. Der Kopf drückt sich nicht ins weiche Holz.'],
    erklaerung: () => E(
      [gg('Schraube auf weichem Holz, ohne und mit Scheibe', 'Grund für die Scheibe'), () => B.scheibe()],
      ['Die Schraubenkraft F ist in beiden Fällen gleich gross.', () => B.scheibe()],
      ['Orange: die Fläche, auf die gedrückt wird. Ohne Scheibe nur der kleine Kopf, mit Scheibe eine viel grössere Fläche.', () => B.scheibe({ hervor: true })],
      ['p = F : A. Mehr Fläche gibt weniger Pressung. Das weiche Holz wird nicht eingedrückt.', () => B.scheibe({ hervor: true, ergebnis: 'mehr Fläche → weniger Flächenpressung' })],
    ),
  }),

  task({
    id: 'f25', karte: 'flaeche', stufe: 1, familie: 'rechnen', src: TB + ' S. 43, Beispiel Zuglaschen',
    title: 'Bolzen in zwei Laschen: Flächenpressung',
    gen: erst({ s: 8, d: 10, F: 2000 }, () => ({ s: pick([5, 6, 8, 10, 12]), d: pick([8, 10, 12, 16, 20]), F: pick([2000, 3000, 5000, 8000, 12000]) })),
    draw: (p) => B.lasche({ s: `s = ${p.s} mm`, d: `d = ${p.d} mm`, F: `F = ${N(p.F)}` }),
    text: (p) => `Zwei Zuglaschen, je ${l('s = ' + p.s + ' mm')} dick, sind mit einem Bolzen ${l('d = ' + p.d + ' mm')} verbunden. Sie werden mit ${f('F = ' + N(p.F))} belastet. Berechne a) die projizierte Fläche A in einer Lasche und b) die Flächenpressung p zwischen Bolzen und Lasche.`,
    asks: (p) => [{ k: 'a) A', unit: 'mm²', v: p.s * p.d }, { k: 'b) p', unit: 'N/mm²', v: p.F / (p.s * p.d), d: 1 }],
    fehler: (p) => {
      const A = p.s * p.d;
      return weg([A, p.F / A], [
        { ask: 0, v: kreis(p.d), msg: 'Das ist die Kreisfläche des Bolzens. Der Bolzen drückt auf die Lochwand: projizierte Fläche A = s · d.' },
        { ask: 1, v: p.F / kreis(p.d), msg: 'Mit der Kreisfläche gerechnet. Richtig ist die projizierte Fläche A = s · d.' },
        { ask: 1, v: p.F / (2 * A), msg: 'Jede Lasche drückt nur mit ihrer eigenen Dicke auf den Bolzen. Rechne mit A = s · d einer Lasche.' },
      ]);
    },
    tipps: () => ['Der Bolzen drückt auf die Wand des Lochs.', 'Projizierte Fläche: Rechteck aus Laschendicke s und Bolzendurchmesser d.', 'A = s · d, p = F : A'],
    loesung: (p) => {
      const A = p.s * p.d;
      return [
        `a) ${eq('A = s · d = ' + p.s + ' mm · ' + p.d + ' mm = ' + fmt(A) + ' mm²')}`,
        `b) ${eq('p = ' + f('F') + ' : A = ' + N(p.F) + ' : ' + fmt(A) + ' mm² = ' + fmt(p.F / A, 1) + ' N/mm²')}`,
      ];
    },
    erklaerung: (p) => {
      const A = p.s * p.d, pp = p.F / A;
      const b = (hv: boolean, e?: string) => () => B.lasche({ s: `s = ${p.s} mm`, d: `d = ${p.d} mm`, F: `F = ${N(p.F)}`, hervor: hv, ergebnis: e });
      return E(
        [gg(`s = ${p.s} mm, d = ${p.d} mm, F = ${N(p.F)}`, 'A, p'), b(false)],
        ['Lasche 1 zieht nach links, Lasche 2 nach rechts. Jede Lasche drückt mit der Lochwand auf eine Seite des Bolzens (orange).', b(true)],
        ['Die Lochwand ist gekrümmt. Gerechnet wird mit der projizierten Fläche: dem Rechteck aus Laschendicke s und Bolzendurchmesser d.', b(true)],
        [`a) A = s · d = ${p.s} mm · ${p.d} mm = ${fmt(A)} mm²`, b(true, `A = ${fmt(A)} mm²`)],
        [`b) p = F : A = ${N(p.F)} : ${fmt(A)} mm² = ${fmt(pp, 1)} N/mm²`, b(true, `p = ${fmt(pp, 1)} N/mm²`)],
        [`Kontrolle mit dem Richtwert des Tabellenbuchs p_zul = R_e : 1,2: Wären die Laschen aus S235, dürften es ${fmt(235 / 1.2, 0)} N/mm² sein. ${pp <= 235 / 1.2 ? 'Die Pressung liegt darunter.' : 'Die Pressung wäre zu hoch: Laschen dicker oder Bolzen grösser wählen.'}`, b(true, `p = ${fmt(pp, 1)} N/mm²`)],
      );
    },
  }),

  task({
    id: 'f26', karte: 'flaeche', stufe: 2, familie: 'umgekehrt', src: RB + ' S. 123, Nr. 4',
    title: 'Bolzenverbindung: Mindestdurchmesser aus p_zul',
    gen: erst({ s: 10, F: 14000, pz: 105 }, () => ({ s: pick([8, 10, 12, 15]), F: pick([8000, 10000, 14000, 20000]), pz: pick([80, 105, 120, 150]) })),
    draw: (p) => B.lasche({ s: `s = ${p.s} mm`, d: 'd = ?', F: `F = ${N(p.F)}`, namen: ['Halter', 'Lasche'], titel: 'Lasche mit Bolzen' }),
    text: (p) => `Eine Lasche aus E360 (${l('s = ' + p.s + ' mm')} dick) hängt mit einem Bolzen an einem Halter und trägt ${f('F = ' + N(p.F))}. Die Flächenpressung in der Lasche darf p_zul = ${p.pz} N/mm² nicht übersteigen. Berechne a) die erforderliche Fläche A_erf und b) den Mindestdurchmesser ${l('d')} des Bolzens.`,
    asks: (p) => {
      const A = p.F / p.pz;
      return [{ k: 'a) A_erf', unit: 'mm²', v: A, d: 1 }, { k: 'b) d_min', unit: 'mm', v: A / p.s, d: 2 }];
    },
    fehler: (p) => {
      const A = p.F / p.pz;
      return weg([A, A / p.s], [{ ask: 1, v: dAus(A), msg: 'Bei der Flächenpressung zählt die projizierte Fläche A = s · d, nicht die Kreisfläche. Also d = A_erf : s.' }]);
    },
    tipps: () => ['A_erf = F : p_zul', 'Die Fläche ist ein Rechteck: A = s · d.', 'd = A_erf : s'],
    loesung: (p) => {
      const A = p.F / p.pz, d = A / p.s;
      return [
        `a) ${eq('A_erf = ' + f('F') + ' : p_zul = ' + N(p.F) + ' : ' + p.pz + ' N/mm² = ' + fmt(A, 1) + ' mm²')}`,
        `b) ${eq(l('d') + ' = A_erf : s = ' + fmt(A, 1) + ' mm² : ' + p.s + ' mm = ' + l(fmt(d, 2) + ' mm'))} → gewählt ${Math.ceil(d)} mm`,
      ];
    },
    erklaerung: (p) => {
      const A = p.F / p.pz, d = A / p.s;
      const b = (hv: boolean, e?: string, dd = 'd = ?') => () => B.lasche({ s: `s = ${p.s} mm`, d: dd, F: `F = ${N(p.F)}`, namen: ['Halter', 'Lasche'], titel: 'Lasche mit Bolzen', hervor: hv, ergebnis: e });
      return E(
        [gg(`s = ${p.s} mm, F = ${N(p.F)}, p_zul = ${p.pz} N/mm²`, 'A_erf, d'), b(false)],
        ['Der Bolzen drückt auf die Lochwand der Lasche (orange). Gerechnet wird mit der projizierten Fläche A = s · d.', b(true)],
        [`a) So viel Fläche braucht es mindestens: A_erf = F : p_zul = ${N(p.F)} : ${p.pz} N/mm² = ${fmt(A, 1)} mm²`, b(true, `A_erf = ${fmt(A, 1)} mm²`)],
        [`b) Umstellen: A = s · d, also d = A_erf : s = ${fmt(A, 1)} mm² : ${p.s} mm = ${fmt(d, 2)} mm`, b(true, `d_min = ${fmt(d, 2)} mm`, `d = ${fmt(d, 2)} mm`)],
        [`Kontrolle: p = ${N(p.F)} : (${p.s} mm · ${fmt(d, 2)} mm) = ${p.pz} N/mm². Stimmt. Gewählt wird der nächstgrössere Bolzen, zum Beispiel ${Math.ceil(d)} mm.`, b(true, `d_min = ${fmt(d, 2)} mm → ${Math.ceil(d)} mm`, `d = ${Math.ceil(d)} mm`)],
      );
    },
  }),

  // ================= Abscherung =================

  task({
    id: 'f18', karte: 'scher', stufe: 1, familie: 'rechnen', src: TB + ' S. 44, Beispiel Zylinderstift',
    title: 'Bolzen einschnittig: Scherspannung',
    gen: erst({ d: 6, F: 2200 }, () => ({ d: pick([6, 8, 10, 12, 16]), F: pick([2200, 4000, 6000, 8000, 12000]) })),
    draw: (p) => B.bolzen({ schnitte: 1, d: `d = ${p.d} mm`, F: `F = ${N(p.F)}` }),
    text: (p) => `Zwei Laschen sind mit einem Bolzen (Zylinderstift) ${l('d = ' + p.d + ' mm')} verbunden (einschnittig). Sie werden mit ${f('F = ' + N(p.F))} auseinandergezogen. Berechne a) die Scherfläche S und b) die Scherspannung τ_a.`,
    asks: (p) => [{ k: 'a) S', unit: 'mm²', v: kreis(p.d), d: 1 }, { k: 'b) τ_a', unit: 'N/mm²', v: p.F / kreis(p.d), d: 1 }],
    fehler: (p) => [{ ask: 1, v: p.F / (2 * kreis(p.d)), msg: 'Einschnittig heisst: nur eine Scherfläche. Teile nicht durch 2 · S.' }],
    tipps: () => ['Der Bolzen wird an der Trennfuge der Laschen abgeschert.', 'Eine Scherfläche: S = π · d² : 4.', 'τ_a = F : S'],
    loesung: (p) => {
      const S = kreis(p.d);
      return [`a) ${eq('S = π · (' + p.d + ' mm)² : 4 = ' + fmt(S, 1) + ' mm²')}`, `b) ${eq('τ_a = ' + f('F') + ' : S = ' + N(p.F) + ' : ' + fmt(S, 1) + ' mm² = ' + fmt(p.F / S, 1) + ' N/mm²')}`];
    },
    erklaerung: (p) => {
      const S = kreis(p.d);
      const b = (z: boolean, e?: string) => () => B.bolzen({ schnitte: 1, d: `d = ${p.d} mm`, F: `F = ${N(p.F)}`, zeigeSchnitte: z, ergebnis: e });
      return E(
        [gg(`d = ${p.d} mm, F = ${N(p.F)}, einschnittig`, 'S, τ_a'), b(false)],
        ['Die obere Lasche zieht nach links, die untere nach rechts. Wie eine Schere wollen sie den Bolzen an der Trennfuge abschneiden.', b(true)],
        ['Es gibt nur eine Trennfuge, also eine Scherfläche (orange). Sie ist ein Kreis mit dem Bolzendurchmesser.', b(true)],
        [`a) S = π · ${p.d}² : 4 = ${fmt(S, 1)} mm²`, b(true, `S = ${fmt(S, 1)} mm²`)],
        [`b) Scherspannung τ_a (tau) = Kraft pro Scherfläche: τ_a = ${N(p.F)} : ${fmt(S, 1)} mm² = ${fmt(p.F / S, 1)} N/mm²`, b(true, `τ_a = ${fmt(p.F / S, 1)} N/mm²`)],
        ['Kontrolle: Bei Abscherung schreibt man τ statt σ, weil die Kraft parallel zur Fläche wirkt, nicht senkrecht.', b(true, `τ_a = ${fmt(p.F / S, 1)} N/mm²`)],
      );
    },
  }),

  task({
    id: 'f19', karte: 'scher', stufe: 2, familie: 'umgekehrt', src: KREATIV,
    title: 'Gabelkopf: Bolzendurchmesser gesucht',
    gen: () => ({ F: pick([10000, 16000, 20000, 30000]), tz: pick([60, 80, 100]) }),
    draw: (p) => B.bolzen({ schnitte: 2, d: 'd = ?', F: `F = ${N(p.F)}` }),
    text: (p) => `Ein Gabelkopf überträgt ${f('F = ' + N(p.F))} mit einem Bolzen (zweischnittig). Zulässig sind τ_a zul = ${p.tz} N/mm². Wie gross muss der Bolzendurchmesser ${l('d')} mindestens sein?`,
    asks: (p) => [{ k: 'd_min', unit: 'mm', v: Math.sqrt((4 * (p.F / (2 * p.tz))) / Math.PI), d: 2 }],
    fehler: (p) => [{ ask: 0, v: Math.sqrt((4 * (p.F / p.tz)) / Math.PI), msg: 'Beim Gabelkopf wird der Bolzen an zwei Stellen abgeschert. Die Kraft verteilt sich auf 2 · S.' }],
    tipps: () => ['Zweischnittig: zwei Scherflächen tragen.', 'S_erf = F : τ_a zul (beide Flächen), eine Fläche S_1 = S_erf : 2.', 'd = √(4 · S_1 : π)'],
    loesung: (p) => {
      const Sg = p.F / p.tz, S = Sg / 2, d = Math.sqrt((4 * S) / Math.PI);
      return [
        `${eq('S_erf = ' + f('F') + ' : τ_a zul = ' + N(p.F) + ' : ' + p.tz + ' N/mm² = ' + fmt(Sg, 1) + ' mm²')}`,
        `${eq('S_1 = S_erf : 2 = ' + fmt(S, 1) + ' mm²')}`,
        `${eq(l('d') + ' = √(4 · S_1 : π) = ' + l(fmt(d, 2) + ' mm'))} → gewählt ${Math.ceil(d)} mm`,
      ];
    },
    erklaerung: (p) => {
      const Sg = p.F / p.tz, S = Sg / 2, d = Math.sqrt((4 * S) / Math.PI);
      const b = (z: boolean, e?: string, dd = 'd = ?') => () => B.bolzen({ schnitte: 2, d: dd, F: `F = ${N(p.F)}`, zeigeSchnitte: z, ergebnis: e });
      return E(
        [gg(`F = ${N(p.F)}, τ_a zul = ${p.tz} N/mm², zweischnittig`, 'Durchmesser d'), b(false)],
        ['Die Gabel hat zwei Arme. Der Bolzen müsste an zwei Stellen gleichzeitig abreissen (orange). Darum tragen zwei Scherflächen.', b(true)],
        [`Nötige Fläche insgesamt, umgestellt aus τ_a = F : S: S_erf = F : τ_a zul = ${N(p.F)} : ${p.tz} N/mm² = ${fmt(Sg, 1)} mm²`, b(true, `S_erf = ${fmt(Sg, 1)} mm²`)],
        [`Eine Scherfläche: S_1 = ${fmt(Sg, 1)} : 2 = ${fmt(S, 1)} mm²`, b(true, `S_1 = ${fmt(S, 1)} mm²`)],
        [`Durchmesser: d = √(4 · S_1 : π) = √(4 · ${fmt(S, 1)} : π) = ${fmt(d, 2)} mm`, b(true, `d_min = ${fmt(d, 2)} mm`, `d = ${fmt(d, 2)} mm`)],
        [`Kontrolle: Einschnittig bräuchte es d = ${fmt(Math.sqrt((4 * Sg) / Math.PI), 2)} mm. Zweischnittig reicht der kleinere Bolzen. Gewählt: ${Math.ceil(d)} mm.`, b(true, `d_min = ${fmt(d, 2)} mm → ${Math.ceil(d)} mm`, `d = ${Math.ceil(d)} mm`)],
      );
    },
  }),

  task({
    id: 'f20', karte: 'scher', stufe: 1, familie: 'bild', src: KREATIV,
    title: 'Ein- oder zweischnittig?',
    gen: () => ({ n: pick([1, 2] as const), p1: pos() }),
    draw: (p) => B.bolzen({ schnitte: p.n, d: 'd', F: 'F' }),
    text: () => 'Schau das Bild an. An wie vielen Stellen wird der Bolzen abgeschert?',
    asks: (p) => {
      const o = ['1 Scherfläche (einschnittig)', '2 Scherflächen (zweischnittig)', '3 Scherflächen (dreischnittig)', 'keine, der Bolzen wird auf Zug belastet'];
      const w = ['Zwischen zwei Platten liegt genau eine Trennfuge.', 'Bei einer Gabel liegt die mittlere Platte zwischen zwei Armen: zwei Trennfugen.', 'Drei Trennfugen gäbe es nur mit vier Platten.', 'Die Kräfte wirken quer zum Bolzen. Das ist Abscherung, nicht Zug.'];
      const a = p.n - 1;
      return [{ kind: 'choice' as const, k: 'Scherflächen', opts: o, a, why: w.map((x, i) => (i === a ? undefined : x)) }];
    },
    tipps: () => ['Zähle die Trennfugen zwischen den Platten, durch die der Bolzen geht.', 'Jede Trennfuge ist eine Scherfläche.', 'Gabel = zwei Trennfugen.'],
    loesung: (p) => [p.n === 1 ? 'Einschnittig: zwei Laschen, eine Trennfuge, eine Scherfläche.' : 'Zweischnittig: Gabel mit mittlerer Platte, zwei Trennfugen, zwei Scherflächen.'],
    erklaerung: (p) => E(
      [gg('Bolzenverbindung im Bild', 'Anzahl Scherflächen'), () => B.bolzen({ schnitte: p.n, d: 'd', F: 'F' })],
      ['Folge den Kräften: Welche Platte zieht nach links, welche nach rechts?', () => B.bolzen({ schnitte: p.n, d: 'd', F: 'F' })],
      ['Wo eine nach links und eine nach rechts gezogene Platte aufeinanderliegen, ist eine Trennfuge. Dort wird der Bolzen geschert.', () => B.bolzen({ schnitte: p.n, d: 'd', F: 'F', zeigeSchnitte: true })],
      [p.n === 1 ? 'Hier gibt es eine Trennfuge: einschnittig, S = π · d² : 4.' : 'Hier gibt es zwei Trennfugen: zweischnittig, S = 2 · π · d² : 4.', () => B.bolzen({ schnitte: p.n, d: 'd', F: 'F', zeigeSchnitte: true, ergebnis: p.n === 1 ? 'einschnittig: 1 Scherfläche' : 'zweischnittig: 2 Scherflächen' })],
    ),
  }),

  task({
    id: 'f27', karte: 'scher', stufe: 2, familie: 'kette', src: RB + ' S. 124, Beispiel Bolzen',
    title: 'Bolzen zweischnittig: zulässige Scherkraft',
    gen: erst({ w: 'S275JR', Re: 275, d: 16, nu: 1.4 }, () => ({ ...pick(STAEHLE), d: pick([10, 12, 16, 20]), nu: pick([1.4, 1.5]) })),
    draw: (p) => B.bolzen({ schnitte: 2, d: `d = ${p.d} mm`, F: 'F_zul = ?' }),
    text: (p) => `Ein Bolzen aus ${p.w} (R_e = ${p.Re} N/mm²) mit ${l('d = ' + p.d + ' mm')} sitzt zweischnittig in einem Gabelkopf. Sicherheitszahl ν = ${fmt(p.nu)}. Für Stahl gilt die Scherfliessgrenze τ_aF ≈ 0,6 · R_e. Berechne a) τ_aF, b) die zulässige Scherspannung τ_a zul und c) die zulässige Scherkraft ${f('F_zul')}.`,
    asks: (p) => {
      const tF = GRENZ_STAHL.scher * p.Re, tz = tF / p.nu;
      return [{ k: 'a) τ_aF', unit: 'N/mm²', v: tF }, { k: 'b) τ_a zul', unit: 'N/mm²', v: tz, d: 1 }, { k: 'c) F_zul', unit: 'N', v: 2 * kreis(p.d) * tz }];
    },
    fehler: (p) => {
      const tF = GRENZ_STAHL.scher * p.Re, tz = tF / p.nu;
      return weg([tF, tz, 2 * kreis(p.d) * tz], [
        { ask: 0, v: p.Re, msg: 'Bei Abscherung ist die Grenze tiefer als R_e: τ_aF ≈ 0,6 · R_e.' },
        { ask: 1, v: tF * p.nu, msg: 'Nicht multiplizieren: τ_a zul = τ_aF : ν.' },
        { ask: 2, v: kreis(p.d) * tz, msg: 'Zweischnittig: Zwei Scherflächen tragen. F_zul = 2 · S · τ_a zul.' },
      ]);
    },
    tipps: () => ['τ_aF ≈ 0,6 · R_e, dann durch ν.', 'Zweischnittig: S zweimal.', 'F_zul = 2 · S · τ_a zul'],
    loesung: (p) => {
      const tF = GRENZ_STAHL.scher * p.Re, tz = tF / p.nu, S = kreis(p.d);
      return [
        `a) ${eq('τ_aF = 0,6 · R_e = 0,6 · ' + p.Re + ' N/mm² = ' + fmt(tF, 1) + ' N/mm²')}`,
        `b) ${eq('τ_a zul = τ_aF : ν = ' + fmt(tF, 1) + ' N/mm² : ' + fmt(p.nu) + ' = ' + fmt(tz, 1) + ' N/mm²')}`,
        `c) ${eq('S = π · (' + p.d + ' mm)² : 4 = ' + fmt(S, 1) + ' mm²')}, ${eq(f('F_zul') + ' = 2 · S · τ_a zul = 2 · ' + fmt(S, 1) + ' mm² · ' + fmt(tz, 1) + ' N/mm² = ' + f(N(2 * S * tz)))}`,
      ];
    },
    erklaerung: (p) => {
      const tF = GRENZ_STAHL.scher * p.Re, tz = tF / p.nu, S = kreis(p.d), F = 2 * S * tz;
      const b = (z: boolean, e?: string, FF = 'F_zul = ?') => () => B.bolzen({ schnitte: 2, d: `d = ${p.d} mm`, F: FF, zeigeSchnitte: z, ergebnis: e });
      return E(
        [gg(`${p.w}, R_e = ${p.Re} N/mm², d = ${p.d} mm, ν = ${fmt(p.nu)}, zweischnittig`, 'τ_aF, τ_a zul, F_zul'), b(false)],
        [`a) Auf Abscherung hält Stahl weniger als auf Zug: τ_aF ≈ 0,6 · R_e = 0,6 · ${p.Re} = ${fmt(tF, 1)} N/mm²`, b(false, `τ_aF = ${fmt(tF, 1)} N/mm²`)],
        [`b) τ_a zul = τ_aF : ν = ${fmt(tF, 1)} : ${fmt(p.nu)} = ${fmt(tz, 1)} N/mm²`, b(false, `τ_a zul = ${fmt(tz, 1)} N/mm²`)],
        [`Der Bolzen hat zwei Scherflächen (orange). Eine Fläche: S = π · ${p.d}² : 4 = ${fmt(S, 1)} mm²`, b(true, `2 · S = ${fmt(2 * S, 1)} mm²`)],
        [`c) F_zul = 2 · S · τ_a zul = 2 · ${fmt(S, 1)} mm² · ${fmt(tz, 1)} N/mm² = ${N(F)}`, b(true, `F_zul = ${fmt(F / 1000, 1)} kN`, `F_zul = ${fmt(F / 1000, 1)} kN`)],
        [`Kontrolle: τ_a = F_zul : (2 · S) = ${N(F)} : ${fmt(2 * S, 1)} mm² = ${fmt(tz, 1)} N/mm². Stimmt mit τ_a zul überein.`, b(true, `F_zul = ${N(F)}`, `F_zul = ${fmt(F / 1000, 1)} kN`)],
      );
    },
  }),

  task({
    id: 'f21', karte: 'zug', stufe: 2, familie: 'fehler', src: KREATIV,
    title: 'Fehler finden: kN und N vermischt',
    gen: () => ({ FkN: pick([20, 30, 40, 60]), d: pick([16, 20, 24]), p1: pos() }),
    draw: (p) => B.stab({ d: `d = ${p.d} mm`, F: `F = ${p.FkN} kN`, art: 'zug' }),
    text: (p) => `Mia rechnet: «S = π · ${p.d}² : 4 = ${fmt(kreis(p.d), 1)} mm², σ_z = ${p.FkN} : ${fmt(kreis(p.d), 1)} = ${fmt(p.FkN / kreis(p.d), 3)} N/mm²». Die Kraft ist ${f('F = ' + p.FkN + ' kN')}. a) Was ist falsch? b) Wie gross ist σ_z richtig?`,
    asks: (p) => [
      wahl('a) Fehler', ['Sie hat kN eingesetzt, aber N/mm² hingeschrieben', 'Die Fläche ist falsch berechnet', 'Sie hätte mit dem Radius rechnen müssen', 'Sie hätte S durch F teilen müssen'], [
        '', 'Die Fläche stimmt: π · d² : 4.', 'Mit d und «: 4» ist die Formel richtig.', 'σ = F : S, nicht S : F.',
      ], p.p1),
      { k: 'b) σ_z', unit: 'N/mm²', v: (p.FkN * 1000) / kreis(p.d), d: 1 },
    ],
    fehler: (p) => [{ ask: 1, v: p.FkN / kreis(p.d), msg: 'Das ist Mias Wert in kN/mm². Rechne F in N um: mal 1000.' }],
    tipps: () => ['Prüfe die Einheiten in jedem Schritt.', 'N : mm² = N/mm². Was gibt kN : mm²?', 'F = ... kN · 1000 = ... N'],
    loesung: (p) => [`a) ${p.FkN} kN : mm² ergibt kN/mm², nicht N/mm². Zuerst F in N umrechnen.`, `b) ${eq('σ_z = ' + N(p.FkN * 1000) + ' : ' + fmt(kreis(p.d), 1) + ' mm² = ' + fmt((p.FkN * 1000) / kreis(p.d), 1) + ' N/mm²')}`],
    erklaerung: (p) => {
      const S = kreis(p.d), sg = (p.FkN * 1000) / S;
      const b = (hv: boolean, e?: string) => () => B.stab({ d: `d = ${p.d} mm`, F: `F = ${p.FkN} kN`, art: 'zug', hervor: hv, ergebnis: e });
      return E(
        [gg(`Mias Rechnung, F = ${p.FkN} kN, d = ${p.d} mm`, 'Fehler und richtiges σ_z'), b(false)],
        [`Plausibel? ${fmt(p.FkN / S, 3)} N/mm² ist winzig. Stahl hält Hunderte N/mm². Da stimmt etwas nicht.`, b(true, `Mia: ${fmt(p.FkN / S, 3)} N/mm² — viel zu klein!`)],
        [`Prüfe die Einheiten: ${p.FkN} kN : mm² gibt kN/mm². Mia schreibt aber N/mm². Ein kN sind 1000 N.`, b(true)],
        [`Richtig: F = ${p.FkN} kN · 1000 = ${N(p.FkN * 1000)}`, b(true, `F = ${N(p.FkN * 1000)}`)],
        [`σ_z = ${N(p.FkN * 1000)} : ${fmt(S, 1)} mm² = ${fmt(sg, 1)} N/mm²`, b(true, `σ_z = ${fmt(sg, 1)} N/mm²`)],
        ['Merke: Vor dem Rechnen alles in N und mm² umrechnen. Dann kommt immer N/mm² heraus.', b(true, `σ_z = ${fmt(sg, 1)} N/mm²`)],
      );
    },
  }),

  task({
    id: 'f22', karte: 'scher', stufe: 3, familie: 'kette', src: KREATIV,
    title: 'Zugstange mit Gabelkopf: Was hält weniger?',
    gen: bis(() => ({ F: pick([12000, 16000, 20000]), d1: pick([12, 14, 16]), d2: pick([10, 12, 14]), sz: pick([140, 160]), tz: pick([80, 100]), p1: pos() }), (p) => {
      const a = p.F / kreis(p.d1) / p.sz, b = p.F / (2 * kreis(p.d2)) / p.tz;
      return Math.abs(a - b) > 0.12 && a < 1.3 && b < 1.3;
    }),
    draw: (p) => B.bolzen({ schnitte: 2, d: `Bolzen d_2 = ${p.d2} mm`, F: `F = ${N(p.F)}`, titel: `Zugstange d_1 = ${p.d1} mm mit Gabelkopf` }),
    text: (p) => `Eine Zugstange ${l('d_1 = ' + p.d1 + ' mm')} ist mit einem Gabelkopf und einem Bolzen ${l('d_2 = ' + p.d2 + ' mm')} (zweischnittig) befestigt. ${f('F = ' + N(p.F))}. Zulässig: σ_z zul = ${p.sz} N/mm², τ_a zul = ${p.tz} N/mm². Berechne a) σ_z in der Stange, b) τ_a im Bolzen. c) Welches Teil ist stärker ausgelastet?`,
    asks: (p) => {
      const sg = p.F / kreis(p.d1), ta = p.F / (2 * kreis(p.d2));
      const st = sg / p.sz > ta / p.tz;
      return [
        { k: 'a) σ_z', unit: 'N/mm²', v: sg, d: 1 },
        { k: 'b) τ_a', unit: 'N/mm²', v: ta, d: 1 },
        wahl('c) stärker ausgelastet', [st ? 'die Zugstange' : 'der Bolzen', st ? 'der Bolzen' : 'die Zugstange', 'beide genau gleich', 'man kann es nicht vergleichen'], [
          '', 'Vergleiche vorhandene und zulässige Spannung als Verhältnis.', 'Die Verhältnisse sind verschieden.', 'Doch: Teile jeweils vorhanden durch zulässig.',
        ], p.p1),
      ];
    },
    fehler: (p) => [{ ask: 1, v: p.F / kreis(p.d2), msg: 'Der Bolzen ist zweischnittig. Teile durch 2 · S.' }],
    tipps: () => ['Zwei Teile, zwei Rechnungen: Stange auf Zug, Bolzen auf Abscherung.', 'σ_z = F : S_1, τ_a = F : (2 · S_2).', 'Auslastung = vorhanden : zulässig. Der grössere Wert ist kritischer.'],
    loesung: (p) => {
      const S1 = kreis(p.d1), S2 = kreis(p.d2), sg = p.F / S1, ta = p.F / (2 * S2);
      return [
        `a) ${eq('σ_z = ' + N(p.F) + ' : ' + fmt(S1, 1) + ' mm² = ' + fmt(sg, 1) + ' N/mm²')}`,
        `b) ${eq('τ_a = ' + N(p.F) + ' : (2 · ' + fmt(S2, 1) + ' mm²) = ' + fmt(ta, 1) + ' N/mm²')}`,
        `c) Stange: ${fmt(sg, 1)} : ${p.sz} = ${fmt((sg / p.sz) * 100, 0)} %. Bolzen: ${fmt(ta, 1)} : ${p.tz} = ${fmt((ta / p.tz) * 100, 0)} %. ${sg / p.sz > ta / p.tz ? 'Die Stange' : 'Der Bolzen'} ist stärker ausgelastet.`,
      ];
    },
    erklaerung: (p) => {
      const S1 = kreis(p.d1), S2 = kreis(p.d2), sg = p.F / S1, ta = p.F / (2 * S2);
      const b = (z: boolean, e?: string) => () => B.bolzen({ schnitte: 2, d: `Bolzen d_2 = ${p.d2} mm`, F: `F = ${N(p.F)}`, titel: `Zugstange d_1 = ${p.d1} mm mit Gabelkopf`, zeigeSchnitte: z, ergebnis: e });
      const kr = sg / p.sz > ta / p.tz ? 'die Zugstange' : 'der Bolzen';
      return E(
        [gg(`F = ${N(p.F)}, d_1 = ${p.d1} mm, d_2 = ${p.d2} mm, σ_z zul = ${p.sz}, τ_a zul = ${p.tz} N/mm²`, 'σ_z, τ_a, kritisches Teil'), b(false)],
        ['Die gleiche Kraft geht durch zwei Teile: zuerst durch die Stange (Zug), dann durch den Bolzen (Abscherung). Jedes Teil prüfst du einzeln.', b(false)],
        [`a) Stange: S_1 = π · ${p.d1}² : 4 = ${fmt(S1, 1)} mm². σ_z = ${N(p.F)} : ${fmt(S1, 1)} = ${fmt(sg, 1)} N/mm²`, b(false, `σ_z = ${fmt(sg, 1)} N/mm²`)],
        [`b) Bolzen, zweischnittig: S_2 = π · ${p.d2}² : 4 = ${fmt(S2, 1)} mm², zweimal. τ_a = ${N(p.F)} : (2 · ${fmt(S2, 1)}) = ${fmt(ta, 1)} N/mm²`, b(true, `τ_a = ${fmt(ta, 1)} N/mm²`)],
        [`c) Die Zahlen direkt vergleichen geht nicht, weil die Grenzen verschieden sind. Rechne die Auslastung: Stange ${fmt((sg / p.sz) * 100, 0)} %, Bolzen ${fmt((ta / p.tz) * 100, 0)} %.`, b(true, `Stange ${fmt((sg / p.sz) * 100, 0)} % · Bolzen ${fmt((ta / p.tz) * 100, 0)} %`)],
        [`Stärker ausgelastet ist ${kr}. ${Math.max(sg / p.sz, ta / p.tz) > 1 ? 'Über 100 %: Dieses Teil ist zu schwach und muss grösser werden.' : 'Beide liegen unter 100 %. Die Verbindung hält.'}`, b(true, `kritisch: ${kr}`)],
      );
    },
  }),

  // ================= Biegung (RB S. 126–127, TB S. 44–45) =================

  task({
    id: 'f28', karte: 'biegung', stufe: 1, familie: 'rechnen', src: RB + ' S. 127, Beispiel a',
    title: 'Flachstahl flach: Biegespannung',
    gen: erst({ F: 25, L: 200, b: 20, h: 5 }, bis(() => ({ F: pick([20, 25, 40, 50]), L: pick([150, 200, 250]), b: pick([20, 25, 30]), h: pick([4, 5, 6]) }), (p) => (p.F * p.L) / wRechteck(p.b, p.h) < 160)),
    draw: (p) => B.kragtraeger({ F: `F = ${N(p.F)}`, l: `l = ${p.L} mm`, breite: `b = ${p.b} mm`, hoehe: `h = ${p.h} mm`, lage: 'flach' }),
    text: (p) => `Ein Flachstahl ${l(p.b + ' mm × ' + p.h + ' mm')} ist flach eingespannt. Am freien Ende drückt ${f('F = ' + N(p.F))} im Abstand ${l('l = ' + p.L + ' mm')} von der Einspannung. Berechne a) das Biegemoment ${m('M_b')}, b) das axiale Widerstandsmoment W und c) die Biegespannung σ_b.`,
    asks: (p) => {
      const Mb = p.F * p.L, W = wRechteck(p.b, p.h);
      return [{ k: 'a) M_b', unit: 'N·mm', v: Mb }, { k: 'b) W', unit: 'mm³', v: W, d: 2 }, { k: 'c) σ_b', unit: 'N/mm²', v: Mb / W, d: 1 }];
    },
    fehler: (p) => {
      const Mb = p.F * p.L, W = wRechteck(p.b, p.h);
      return weg([Mb, W, Mb / W], [
        { ask: 1, v: wRechteck(p.h, p.b), msg: `Das ist W für hochkant. Flach liegt die Seite ${p.h} mm in Kraftrichtung: h = ${p.h} mm, W = b · h² : 6.` },
        { ask: 1, v: (p.b * p.h ** 3) / 12, msg: 'Das ist das Flächenmoment I = b · h³ : 12. Für die Biegespannung brauchst du W = b · h² : 6.' },
        { ask: 2, v: Mb / wRechteck(p.h, p.b), msg: 'Mit W für hochkant gerechnet. Flach gilt h = Seite in Kraftrichtung.' },
      ]);
    },
    tipps: () => ['Kragträger: M_b = F · l.', 'h ist die Seite in Kraftrichtung. W = b · h² : 6.', 'σ_b = M_b : W'],
    loesung: (p) => {
      const Mb = p.F * p.L, W = wRechteck(p.b, p.h);
      return [
        `a) ${eq(m('M_b') + ' = ' + f('F') + ' · ' + l('l') + ' = ' + N(p.F) + ' · ' + p.L + ' mm = ' + m(Nmm(Mb)))}`,
        `b) ${eq('W = b · h² : 6 = ' + p.b + ' mm · (' + p.h + ' mm)² : 6 = ' + fmt(W, 2) + ' mm³')}`,
        `c) ${eq('σ_b = ' + m('M_b') + ' : W = ' + Nmm(Mb) + ' : ' + fmt(W, 2) + ' mm³ = ' + fmt(Mb / W, 1) + ' N/mm²')}`,
      ];
    },
    erklaerung: (p) => {
      const Mb = p.F * p.L, W = wRechteck(p.b, p.h);
      const b = (hv: boolean, mb: boolean, e?: string) => () => B.kragtraeger({ F: `F = ${N(p.F)}`, l: `l = ${p.L} mm`, breite: `b = ${p.b} mm`, hoehe: `h = ${p.h} mm`, lage: 'flach', hervor: hv, zeigeMb: mb, ergebnis: e });
      return E(
        [gg(`F = ${N(p.F)}, l = ${p.L} mm, b = ${p.b} mm, h = ${p.h} mm (flach)`, 'M_b, W, σ_b'), b(false, false)],
        ['Die Kraft biegt den Stab nach unten. Oben entsteht Zug, unten Druck. Das grösste Biegemoment wirkt an der Einspannung (grün).', b(false, true)],
        [`a) Kragträger: M_b = F · l = ${N(p.F)} · ${p.L} mm = ${Nmm(Mb)}`, b(false, true, `M_b = ${Nmm(Mb)}`)],
        [`Querschnitt (orange): h ist die Seite in Kraftrichtung, hier ${p.h} mm. Die Breite b = ${p.b} mm liegt quer zur Kraft.`, b(true, false)],
        [`b) W = b · h² : 6 = ${p.b} mm · ${p.h} mm · ${p.h} mm : 6 = ${fmt(W, 2)} mm³`, b(true, false, `W = ${fmt(W, 2)} mm³`)],
        [`c) σ_b = M_b : W = ${Nmm(Mb)} : ${fmt(W, 2)} mm³ = ${fmt(Mb / W, 1)} N/mm²`, b(true, true, `σ_b = ${fmt(Mb / W, 1)} N/mm²`)],
        ['Kontrolle der Einheit: N·mm : mm³ = N/mm². Das Rechenbuch rechnet hier in N·cm und cm³ und kommt auf dasselbe Resultat.', b(true, true, `σ_b = ${fmt(Mb / W, 1)} N/mm²`)],
      );
    },
  }),

  task({
    id: 'f29', karte: 'biegung', stufe: 2, familie: 'waswaere', src: RB + ' S. 127, Beispiel b',
    title: 'Gleicher Flachstahl hochkant',
    gen: erst({ F: 25, L: 200, b: 20, s: 5 }, () => ({ F: pick([20, 25, 40, 50]), L: pick([150, 200, 250]), b: pick([20, 25, 30]), s: pick([4, 5, 6]) })),
    draw: (p) => B.kragtraeger({ F: `F = ${N(p.F)}`, l: `l = ${p.L} mm`, breite: `b = ${p.s} mm`, hoehe: `h = ${p.b} mm`, lage: 'hochkant' }),
    text: (p) => `Ein Flachstahl ${l(p.b + ' mm × ' + p.s + ' mm')} wird hochkant eingespannt. Jetzt liegt die Seite ${p.b} mm in Kraftrichtung: b = ${p.s} mm, h = ${p.b} mm. Last ${f('F = ' + N(p.F))}, ${l('l = ' + p.L + ' mm')}. Berechne a) W, b) σ_b und c) wie viel Mal kleiner σ_b ist als beim flach eingespannten Stab.`,
    asks: (p) => {
      const Mb = p.F * p.L, W = wRechteck(p.s, p.b);
      return [{ k: 'a) W', unit: 'mm³', v: W, d: 1 }, { k: 'b) σ_b', unit: 'N/mm²', v: Mb / W, d: 2 }, { k: 'c) Faktor', unit: '', v: p.b / p.s, d: 2 }];
    },
    fehler: (p) => {
      const Mb = p.F * p.L, W = wRechteck(p.s, p.b);
      return weg([W, Mb / W, p.b / p.s], [
        { ask: 0, v: wRechteck(p.b, p.s), msg: `Das ist W für flach. Hochkant ist h = ${p.b} mm (in Kraftrichtung) und b = ${p.s} mm.` },
        { ask: 2, v: (p.b / p.s) ** 2, msg: 'Nicht ganz: W_hochkant : W_flach = (b · h²) : (h · b²) = h : b. Das Quadrat kürzt sich teilweise weg.' },
      ]);
    },
    tipps: () => ['Hochkant: Die breite Seite steht in Kraftrichtung, sie ist jetzt h.', 'W = b · h² : 6 mit b = dünne Seite, h = breite Seite.', 'Faktor = σ_b flach : σ_b hochkant'],
    loesung: (p) => {
      const Mb = p.F * p.L, W = wRechteck(p.s, p.b), Wf = wRechteck(p.b, p.s);
      return [
        `${eq(m('M_b') + ' = ' + f('F') + ' · ' + l('l') + ' = ' + m(Nmm(Mb)))} (gleich wie flach)`,
        `a) ${eq('W = b · h² : 6 = ' + p.s + ' mm · (' + p.b + ' mm)² : 6 = ' + fmt(W, 1) + ' mm³')}`,
        `b) ${eq('σ_b = ' + m('M_b') + ' : W = ' + Nmm(Mb) + ' : ' + fmt(W, 1) + ' mm³ = ' + fmt(Mb / W, 2) + ' N/mm²')}`,
        `c) flach: W = ${p.b} · ${p.s}² : 6 = ${fmt(Wf, 2)} mm³, σ_b = ${fmt(Mb / Wf, 1)} N/mm². ${eq('Faktor = ' + fmt(Mb / Wf, 1) + ' : ' + fmt(Mb / W, 2) + ' = ' + fmt(p.b / p.s, 2))}`,
      ];
    },
    erklaerung: (p) => {
      const Mb = p.F * p.L, W = wRechteck(p.s, p.b), Wf = wRechteck(p.b, p.s);
      const b = (lage: 'flach' | 'hochkant', hv: boolean, e?: string) => () => B.kragtraeger({ F: `F = ${N(p.F)}`, l: `l = ${p.L} mm`, breite: `b = ${lage === 'flach' ? p.b : p.s} mm`, hoehe: `h = ${lage === 'flach' ? p.s : p.b} mm`, lage, hervor: hv, ergebnis: e });
      return E(
        [gg(`Flachstahl ${p.b} × ${p.s} mm hochkant, F = ${N(p.F)}, l = ${p.L} mm`, 'W, σ_b, Faktor'), b('hochkant', false)],
        [`Das Biegemoment bleibt gleich: M_b = F · l = ${Nmm(Mb)}. Nur der Querschnitt liegt anders.`, b('hochkant', false, `M_b = ${Nmm(Mb)}`)],
        [`a) Hochkant liegt die breite Seite in Kraftrichtung: h = ${p.b} mm, b = ${p.s} mm. W = ${p.s} · ${p.b}² : 6 = ${fmt(W, 1)} mm³`, b('hochkant', true, `W = ${fmt(W, 1)} mm³`)],
        [`b) σ_b = M_b : W = ${Nmm(Mb)} : ${fmt(W, 1)} mm³ = ${fmt(Mb / W, 2)} N/mm²`, b('hochkant', true, `σ_b = ${fmt(Mb / W, 2)} N/mm²`)],
        [`Vergleich flach: W = ${p.b} · ${p.s}² : 6 = ${fmt(Wf, 2)} mm³, σ_b = ${fmt(Mb / Wf, 1)} N/mm².`, b('flach', true, `flach: σ_b = ${fmt(Mb / Wf, 1)} N/mm²`)],
        [`c) Faktor = ${fmt(Mb / Wf, 1)} : ${fmt(Mb / W, 2)} = ${fmt(p.b / p.s, 2)}. Das ist genau ${p.b} : ${p.s}. Hochkant hält der Stab viel mehr aus, weil h im Quadrat in W eingeht.`, b('hochkant', true, `${fmt(p.b / p.s, 2)}-mal kleiner`)],
      );
    },
  }),

  task({
    id: 'f30', karte: 'biegung', stufe: 2, familie: 'umgekehrt', src: RB + ' S. 127, Nr. 5',
    title: 'Achse auf zwei Stützen: Durchmesser gesucht',
    gen: erst({ F: 3800, L: 1420, sz: 76 }, () => ({ F: pick([2000, 3000, 3800, 5000]), L: pick([800, 1000, 1200, 1420]), sz: pick([60, 76, 90, 100]) })),
    draw: (p) => B.achse({ F: `F = ${N(p.F)}`, l: `l = ${p.L} mm`, d: 'd = ?' }),
    text: (p) => `Eine Achse liegt auf zwei Stützen (Abstand ${l('l = ' + p.L + ' mm')}). In der Mitte wirkt ${f('F = ' + N(p.F))}. Die zulässige Biegespannung ist σ_b zul = ${p.sz} N/mm². Berechne a) das grösste Biegemoment ${m('M_b')}, b) das erforderliche Widerstandsmoment W_erf und c) den Mindestdurchmesser ${l('d')}.`,
    asks: (p) => {
      const Mb = (p.F * p.L) / 4, W = Mb / p.sz;
      return [{ k: 'a) M_b', unit: 'N·mm', v: Mb }, { k: 'b) W_erf', unit: 'mm³', v: W }, { k: 'c) d_min', unit: 'mm', v: cbrt((32 * W) / Math.PI), d: 1 }];
    },
    fehler: (p) => {
      const Mb = (p.F * p.L) / 4, W = Mb / p.sz;
      return weg([Mb, W, cbrt((32 * W) / Math.PI)], [
        { ask: 0, v: p.F * p.L, msg: 'F · l gilt für den Kragträger. Auf zwei Stützen mit F in der Mitte gilt M_b = F · l : 4.' },
        { ask: 0, v: (p.F * p.L) / 2, msg: 'Auf zwei Stützen mit F in der Mitte gilt M_b = F · l : 4.' },
        { ask: 2, v: cbrt((16 * W) / Math.PI), msg: 'Das ist die Formel für W_p (Torsion). Für Biegung gilt W = π · d³ : 32.' },
        { ask: 2, v: cbrt((32 * p.F * p.L) / (p.sz * Math.PI)), msg: 'Mit M_b = F · l gerechnet. Auf zwei Stützen gilt M_b = F · l : 4.' },
      ]);
    },
    tipps: () => ['Zwei Stützen, Kraft in der Mitte: M_b = F · l : 4.', 'W_erf = M_b : σ_b zul', 'W = π · d³ : 32, also d = ∛(32 · W_erf : π).'],
    loesung: (p) => {
      const Mb = (p.F * p.L) / 4, W = Mb / p.sz, d = cbrt((32 * W) / Math.PI);
      return [
        `a) ${eq(m('M_b') + ' = ' + f('F') + ' · ' + l('l') + ' : 4 = ' + N(p.F) + ' · ' + p.L + ' mm : 4 = ' + m(Nmm(Mb)))}`,
        `b) ${eq('W_erf = ' + m('M_b') + ' : σ_b zul = ' + Nmm(Mb) + ' : ' + p.sz + ' N/mm² = ' + fmt(W) + ' mm³')}`,
        `c) ${eq(l('d') + ' = ∛(32 · W_erf : π) = ∛(32 · ' + fmt(W) + ' mm³ : π) = ' + l(fmt(d, 1) + ' mm'))} → gewählt ${Math.ceil(d)} mm`,
      ];
    },
    erklaerung: (p) => {
      const Mb = (p.F * p.L) / 4, W = Mb / p.sz, d = cbrt((32 * W) / Math.PI);
      const b = (hv: boolean, mb: boolean, e?: string, dd = 'd = ?') => () => B.achse({ F: `F = ${N(p.F)}`, l: `l = ${p.L} mm`, d: dd, hervor: hv, zeigeMb: mb, ergebnis: e });
      return E(
        [gg(`F = ${N(p.F)} in der Mitte, l = ${p.L} mm, σ_b zul = ${p.sz} N/mm²`, 'M_b, W_erf, d'), b(false, false)],
        ['Die Achse ist ein Träger auf zwei Stützen. Jedes Lager trägt F : 2. Das grösste Biegemoment wirkt unter der Kraft (grün).', b(false, true)],
        [`a) M_b = F : 2 · l : 2 = F · l : 4 = ${N(p.F)} · ${p.L} mm : 4 = ${Nmm(Mb)}`, b(false, true, `M_b = ${Nmm(Mb)}`)],
        [`b) Umgestellt aus σ_b = M_b : W: W_erf = M_b : σ_b zul = ${Nmm(Mb)} : ${p.sz} N/mm² = ${fmt(W)} mm³`, b(true, false, `W_erf = ${fmt(W)} mm³`)],
        [`c) Kreis: W = π · d³ : 32. Mal 32, durch π, dritte Wurzel: d = ∛(32 · ${fmt(W)} : π) = ${fmt(d, 1)} mm`, b(true, false, `d_min = ${fmt(d, 1)} mm`, `d = ${fmt(d, 1)} mm`)],
        [`Kontrolle: π · ${fmt(d, 1)}³ : 32 ≈ ${fmt(wKreis(d))} mm³ = W_erf. Gewählt wird der nächstgrössere Durchmesser, zum Beispiel ${Math.ceil(d)} mm.`, b(true, false, `d_min = ${fmt(d, 1)} mm → ${Math.ceil(d)} mm`, `d = ${Math.ceil(d)} mm`)],
      );
    },
  }),

  task({
    id: 'f31', karte: 'biegung', stufe: 2, familie: 'kette', src: TB + ' S. 44, Beispiel Achse (b bis d eigene Erweiterung)',
    title: 'Achse: zulässige Biegespannung und Biegemoment',
    gen: erst({ w: 'S275J0', Re: 245, d: 70 }, () => ({ ...pick(STAEHLE), d: pick([30, 40, 50, 60]) })),
    draw: (p) => B.achse({ F: 'F', l: 'l', d: `d = ${p.d} mm` }),
    text: (p) => `Eine Achse aus ${p.w} mit ${l('d = ' + p.d + ' mm')} ist statisch belastet. ${p.w === 'S275J0' ? 'Für diese Dicke gilt nach Tabellenbuch' : 'Rechne mit'} R_e = ${p.Re} N/mm². Für Stahl gilt die Biegefliessgrenze σ_bF ≈ 1,2 · R_e, Sicherheitszahl ν = 1,5. Berechne a) σ_bF, b) σ_b zul, c) das Widerstandsmoment W und d) das zulässige Biegemoment ${m('M_b zul')} in N·m.`,
    asks: (p) => {
      const bF = GRENZ_STAHL.biegung * p.Re, bz = bF / NU_NACHWEIS, W = wKreis(p.d);
      return [{ k: 'a) σ_bF', unit: 'N/mm²', v: bF, d: 1 }, { k: 'b) σ_b zul', unit: 'N/mm²', v: bz, d: 1 }, { k: 'c) W', unit: 'mm³', v: W }, { k: 'd) M_b zul', unit: 'N·m', v: (bz * W) / 1000 }];
    },
    fehler: (p) => {
      const bF = GRENZ_STAHL.biegung * p.Re, bz = bF / NU_NACHWEIS, W = wKreis(p.d);
      return weg([bF, bz, W, (bz * W) / 1000], [
        { ask: 0, v: p.Re, msg: 'Bei Biegung hält Stahl etwas mehr als R_e: σ_bF ≈ 1,2 · R_e.' },
        { ask: 1, v: p.Re / NU_NACHWEIS, msg: 'Der Faktor 1,2 fehlt: σ_b zul = 1,2 · R_e : ν.' },
        { ask: 2, v: wpKreis(p.d), msg: 'Das ist W_p für Torsion (: 16). Für Biegung gilt W = π · d³ : 32.' },
      ]);
    },
    tipps: () => ['σ_bF ≈ 1,2 · R_e, dann durch ν.', 'W = π · d³ : 32', 'M_b zul = σ_b zul · W, dann N·mm in N·m (: 1000).'],
    loesung: (p) => {
      const bF = GRENZ_STAHL.biegung * p.Re, bz = bF / NU_NACHWEIS, W = wKreis(p.d), M = bz * W;
      return [
        `a) ${eq('σ_bF = 1,2 · R_e = 1,2 · ' + p.Re + ' N/mm² = ' + fmt(bF, 1) + ' N/mm²')}`,
        `b) ${eq('σ_b zul = σ_bF : ν = ' + fmt(bF, 1) + ' N/mm² : 1,5 = ' + fmt(bz, 1) + ' N/mm²')}`,
        `c) ${eq('W = π · d³ : 32 = π · (' + p.d + ' mm)³ : 32 = ' + fmt(W) + ' mm³')}`,
        `d) ${eq(m('M_b zul') + ' = σ_b zul · W = ' + fmt(bz, 1) + ' N/mm² · ' + fmt(W) + ' mm³ = ' + Nmm(M) + ' = ' + m(fmt(M / 1000) + ' N·m'))}`,
      ];
    },
    erklaerung: (p) => {
      const bF = GRENZ_STAHL.biegung * p.Re, bz = bF / NU_NACHWEIS, W = wKreis(p.d), M = bz * W;
      const b = (hv: boolean, mb: boolean, e?: string) => () => B.achse({ F: 'F', l: 'l', d: `d = ${p.d} mm`, hervor: hv, zeigeMb: mb, ergebnis: e });
      return E(
        [gg(`${p.w}, R_e = ${p.Re} N/mm², d = ${p.d} mm, ν = 1,5`, 'σ_bF, σ_b zul, W, M_b zul'), b(false, false)],
        [`a) Grenzspannung für Biegung bei Stahl: σ_bF ≈ 1,2 · R_e = 1,2 · ${p.Re} = ${fmt(bF, 1)} N/mm²`, b(false, false, `σ_bF = ${fmt(bF, 1)} N/mm²`)],
        [`b) Statisch, Spannungsnachweis: ν = 1,5. σ_b zul = ${fmt(bF, 1)} : 1,5 = ${fmt(bz, 1)} N/mm²`, b(false, false, `σ_b zul = ${fmt(bz, 1)} N/mm²`)],
        [`c) Runder Querschnitt (orange): W = π · d³ : 32 = π · ${p.d}³ : 32 = ${fmt(W)} mm³`, b(true, false, `W = ${fmt(W)} mm³`)],
        [`d) Umgestellt aus σ_b = M_b : W: M_b zul = σ_b zul · W = ${fmt(bz, 1)} · ${fmt(W)} = ${Nmm(M)} = ${fmt(M / 1000)} N·m`, b(true, true, `M_b zul = ${fmt(M / 1000)} N·m`)],
        ['Kontrolle: N/mm² · mm³ = N·mm. Für N·m teilst du durch 1000, weil 1 m = 1000 mm.', b(true, true, `M_b zul = ${fmt(M / 1000)} N·m`)],
      );
    },
  }),

  task({
    id: 'f32', karte: 'biegung', stufe: 3, familie: 'kette', src: TB + ' S. 45, Beispiel Punktlast',
    title: 'Achse mit Kraft ausserhalb der Mitte',
    gen: erst({ F: 1600, a: 180, b: 300 }, () => ({ F: pick([1200, 1600, 2000, 3000]), a: pick([150, 180, 200]), b: pick([250, 300, 350]) })),
    draw: (p) => B.achse({ F: `F = ${N(p.F)}`, l: `l = ${p.a + p.b} mm`, pos: p.a / (p.a + p.b), a: `a = ${p.a} mm`, b: `b = ${p.b} mm` }),
    text: (p) => `Eine Achse liegt auf den Lagern A und B (l = ${p.a + p.b} mm). Die Kraft ${f('F = ' + N(p.F))} greift ${l('a = ' + p.a + ' mm')} von A und ${l('b = ' + p.b + ' mm')} von B entfernt an. Berechne a) die Lagerkraft ${f('F_A')} und b) das grösste Biegemoment ${m('M_b')} in N·m.`,
    asks: (p) => {
      const L = p.a + p.b;
      return [{ k: 'a) F_A', unit: 'N', v: (p.F * p.b) / L }, { k: 'b) M_b', unit: 'N·m', v: (p.F * p.a * p.b) / L / 1000, d: 1 }];
    },
    fehler: (p) => {
      const L = p.a + p.b;
      return weg([(p.F * p.b) / L, (p.F * p.a * p.b) / L / 1000], [
        { ask: 0, v: (p.F * p.a) / L, msg: 'Umgekehrt: Das Lager näher bei der Kraft trägt mehr. F_A = F · b : l.' },
        { ask: 1, v: (p.F * L) / 4 / 1000, msg: 'F · l : 4 gilt nur, wenn die Kraft genau in der Mitte steht. Hier: M_b = F · a · b : l.' },
        { ask: 1, v: (p.F * p.a) / 1000, msg: 'F · a wäre ein Kragträger. Hier gilt M_b = F_A · a = F · a · b : l.' },
      ]);
    },
    tipps: () => ['Momente um B: F_A · l = F · b.', 'Biegemoment unter der Kraft: M_b = F_A · a.', 'Zusammen: M_b = F · a · b : l'],
    loesung: (p) => {
      const L = p.a + p.b, FA = (p.F * p.b) / L, Mb = (p.F * p.a * p.b) / L;
      return [
        `a) ${eq(f('F_A') + ' = ' + f('F') + ' · ' + l('b') + ' : ' + l('l') + ' = ' + N(p.F) + ' · ' + p.b + ' mm : ' + L + ' mm = ' + f(N(FA)))}`,
        `b) ${eq(m('M_b') + ' = ' + f('F') + ' · ' + l('a') + ' · ' + l('b') + ' : ' + l('l') + ' = ' + N(p.F) + ' · ' + p.a + ' mm · ' + p.b + ' mm : ' + L + ' mm = ' + Nmm(Mb) + ' = ' + m(fmt(Mb / 1000, 1) + ' N·m'))}`,
      ];
    },
    erklaerung: (p) => {
      const L = p.a + p.b, FA = (p.F * p.b) / L, FB = (p.F * p.a) / L, Mb = (p.F * p.a * p.b) / L;
      const b = (mb: boolean, e?: string) => () => B.achse({ F: `F = ${N(p.F)}`, l: `l = ${L} mm`, pos: p.a / L, a: `a = ${p.a} mm`, b: `b = ${p.b} mm`, zeigeMb: mb, ergebnis: e });
      return E(
        [gg(`F = ${N(p.F)}, a = ${p.a} mm, b = ${p.b} mm, l = ${L} mm`, 'F_A, M_b'), b(false)],
        ['Zuerst die Lagerkräfte. Momente um Lager B: F_A · l = F · b. Das Lager näher bei der Kraft trägt mehr.', b(false)],
        [`a) F_A = F · b : l = ${N(p.F)} · ${p.b} : ${L} = ${N(FA)}. Zur Kontrolle: F_B = F − F_A = ${N(FB)}.`, b(false, `F_A = ${N(FA)}, F_B = ${N(FB)}`)],
        ['Das grösste Biegemoment wirkt unter der Kraft (grün). Schneide dort gedanklich durch und nimm die linke Seite: nur F_A mit dem Hebel a.', b(true)],
        [`b) M_b = F_A · a = ${N(FA)} · ${p.a} mm = ${Nmm(Mb)} = ${fmt(Mb / 1000, 1)} N·m`, b(true, `M_b = ${fmt(Mb / 1000, 1)} N·m`)],
        [`Kontrolle von rechts: M_b = F_B · b = ${N(FB)} · ${p.b} mm = ${Nmm(FB * p.b)}. Gleich gross. Das ist die Formel M_b = F · a · b : l aus dem Tabellenbuch.`, b(true, `M_b = ${fmt(Mb / 1000, 1)} N·m`)],
      );
    },
  }),

  task({
    id: 'f33', karte: 'biegung', stufe: 1, familie: 'begruenden', src: KREATIV,
    title: 'Flach oder hochkant einbauen?',
    gen: () => ({ b: pick([30, 40, 50]), s: pick([5, 6, 8]), p1: pos() }),
    draw: (p) => B.kragtraeger({ F: 'F', l: 'l', breite: `${p.b} mm`, hoehe: `${p.s} mm`, lage: 'flach' }),
    text: (p) => `Ein Flachstahl ${p.b} mm × ${p.s} mm soll als Kragträger eine Last tragen. Wie baust du ihn ein, damit die Biegespannung möglichst klein ist?`,
    asks: (p) => [wahl('Einbau', [
      'hochkant, weil h im Quadrat in W eingeht',
      'flach, weil er dann breiter aufliegt',
      'egal, weil die Fläche gleich gross bleibt',
      'hochkant, weil die Fläche dann grösser ist',
    ], [
      '', 'Flach ist h klein. W = b · h² : 6 wird klein, die Spannung gross.', 'Bei Biegung zählt W, nicht die Fläche. W hängt von der Lage ab.', 'Die Fläche bleibt gleich. Es ist W, das grösser wird.',
    ], p.p1)],
    tipps: () => ['σ_b = M_b : W. Grosses W gibt kleine Spannung.', 'W = b · h² : 6. h ist die Seite in Kraftrichtung.', 'Welche Lage gibt das grössere h?'],
    loesung: (p) => [`Flach: W = ${p.b} · ${p.s}² : 6 = ${fmt(wRechteck(p.b, p.s), 1)} mm³. Hochkant: W = ${p.s} · ${p.b}² : 6 = ${fmt(wRechteck(p.s, p.b), 1)} mm³. Hochkant ist W ${fmt(p.b / p.s, 2)}-mal grösser, die Biegespannung ${fmt(p.b / p.s, 2)}-mal kleiner.`],
    erklaerung: (p) => {
      const Wf = wRechteck(p.b, p.s), Wh = wRechteck(p.s, p.b);
      const b = (lage: 'flach' | 'hochkant', e?: string) => () => B.kragtraeger({ F: 'F', l: 'l', breite: `${lage === 'flach' ? p.b : p.s} mm`, hoehe: `${lage === 'flach' ? p.s : p.b} mm`, lage, hervor: !!e, ergebnis: e });
      return E(
        [gg(`Flachstahl ${p.b} × ${p.s} mm`, 'Einbaulage mit kleiner Biegespannung'), b('flach')],
        ['σ_b = M_b : W. Das Biegemoment ist in beiden Lagen gleich. Es zählt nur W.', b('flach')],
        [`Flach: h = ${p.s} mm. W = ${p.b} · ${p.s}² : 6 = ${fmt(Wf, 1)} mm³`, b('flach', `flach: W = ${fmt(Wf, 1)} mm³`)],
        [`Hochkant: h = ${p.b} mm. W = ${p.s} · ${p.b}² : 6 = ${fmt(Wh, 1)} mm³`, b('hochkant', `hochkant: W = ${fmt(Wh, 1)} mm³`)],
        [`Hochkant ist W ${fmt(p.b / p.s, 2)}-mal grösser. Darum stehen Träger und Balken immer hochkant, wie ein I-Träger.`, b('hochkant', 'hochkant einbauen')],
      );
    },
  }),

  // ================= Torsion (RB S. 128–129, TB S. 44) =================

  task({
    id: 'f34', karte: 'torsion', stufe: 1, familie: 'rechnen', src: TB + ' S. 44, Beispiel Welle',
    title: 'Welle: polares Widerstandsmoment und Torsionsspannung',
    gen: erst({ d: 32, Mt: 420 }, bis(() => ({ d: pick([20, 25, 32, 40, 50]), Mt: pick([150, 250, 420, 500, 800]) }), (p) => (p.Mt * 1000) / wpKreis(p.d) < 150 && (p.Mt * 1000) / wpKreis(p.d) > 10)),
    draw: (p) => B.welle({ d: `d = ${p.d} mm`, Mt: `M_t = ${p.Mt} N·m` }),
    text: (p) => `Eine Welle mit ${l('d = ' + p.d + ' mm')} überträgt das Torsionsmoment ${m('M_t = ' + p.Mt + ' N·m')}. Berechne a) das polare Widerstandsmoment W_p und b) die Torsionsspannung τ_t.`,
    asks: (p) => {
      const Wp = wpKreis(p.d);
      return [{ k: 'a) W_p', unit: 'mm³', v: Wp }, { k: 'b) τ_t', unit: 'N/mm²', v: (p.Mt * 1000) / Wp, d: 1 }];
    },
    fehler: (p) => {
      const Wp = wpKreis(p.d);
      return weg([Wp, (p.Mt * 1000) / Wp], [
        { ask: 0, v: wKreis(p.d), msg: 'Das ist W für Biegung (: 32). Für Torsion gilt W_p = π · d³ : 16.' },
        { ask: 0, v: (Math.PI * p.d * p.d) / 16, msg: 'd muss hoch 3: W_p = π · d³ : 16.' },
        { ask: 1, v: (p.Mt * 1000) / wKreis(p.d), msg: 'Mit W für Biegung gerechnet. Für Torsion gilt W_p = π · d³ : 16.' },
      ]);
    },
    tipps: () => ['W_p = π · d³ : 16', 'M_t von N·m in N·mm: mal 1000.', 'τ_t = M_t : W_p'],
    loesung: (p) => {
      const Wp = wpKreis(p.d);
      return [
        `a) ${eq('W_p = π · d³ : 16 = π · (' + p.d + ' mm)³ : 16 = ' + fmt(Wp) + ' mm³')}`,
        `b) ${eq('τ_t = ' + m('M_t') + ' : W_p = ' + Nmm(p.Mt * 1000) + ' : ' + fmt(Wp) + ' mm³ = ' + fmt((p.Mt * 1000) / Wp, 1) + ' N/mm²')}`,
      ];
    },
    erklaerung: (p) => {
      const Wp = wpKreis(p.d), t = (p.Mt * 1000) / Wp;
      const b = (hv: boolean, e?: string) => () => B.welle({ d: `d = ${p.d} mm`, Mt: `M_t = ${p.Mt} N·m`, hervor: hv, ergebnis: e });
      return E(
        [gg(`d = ${p.d} mm, M_t = ${p.Mt} N·m`, 'W_p, τ_t'), b(false)],
        ['Das Torsionsmoment (grün) verdreht die Welle. Die grösste Spannung ist aussen am Rand, die Wellenachse ist spannungsfrei.', b(false)],
        [`a) Kreis (orange): W_p = π · d³ : 16 = π · ${p.d} · ${p.d} · ${p.d} : 16 = ${fmt(Wp)} mm³`, b(true, `W_p = ${fmt(Wp)} mm³`)],
        [`Einheiten passend machen: M_t = ${p.Mt} N·m = ${Nmm(p.Mt * 1000)}, weil 1 m = 1000 mm.`, b(true, `M_t = ${Nmm(p.Mt * 1000)}`)],
        [`b) τ_t = M_t : W_p = ${Nmm(p.Mt * 1000)} : ${fmt(Wp)} mm³ = ${fmt(t, 1)} N/mm²`, b(true, `τ_t = ${fmt(t, 1)} N/mm²`)],
        ['Kontrolle: N·mm : mm³ = N/mm². Bei Biegung teilst du durch 32, bei Torsion durch 16. W_p ist doppelt so gross wie W.', b(true, `τ_t = ${fmt(t, 1)} N/mm²`)],
      );
    },
  }),

  task({
    id: 'f35', karte: 'torsion', stufe: 2, familie: 'umgekehrt', src: RB + ' S. 129, Nr. 3',
    title: 'Vollwelle: erforderlicher Durchmesser',
    gen: erst({ w: 'E335', Re: 335, Mt: 460, nu: 3 }, () => ({ ...pick(STAEHLE), Mt: pick([200, 300, 460, 600]), nu: pick([2, 2.5, 3]) })),
    draw: (p) => B.welle({ d: 'd = ?', Mt: `M_t = ${p.Mt} N·m` }),
    text: (p) => `Eine Vollwelle aus ${p.w} (R_e = ${p.Re} N/mm²) wird mit ${m('M_t = ' + p.Mt + ' N·m')} belastet. Verlangt ist ν = ${fmt(p.nu)}. Für Stahl gilt die Torsionsfliessgrenze τ_tF ≈ 0,7 · R_e. Berechne a) τ_t zul, b) das erforderliche polare Widerstandsmoment W_p erf und c) den erforderlichen Durchmesser d_erf.`,
    asks: (p) => {
      const tz = (GRENZ_STAHL.torsion * p.Re) / p.nu, W = (p.Mt * 1000) / tz;
      return [{ k: 'a) τ_t zul', unit: 'N/mm²', v: tz, d: 1 }, { k: 'b) W_p erf', unit: 'mm³', v: W }, { k: 'c) d_erf', unit: 'mm', v: cbrt((16 * W) / Math.PI), d: 1 }];
    },
    fehler: (p) => {
      const tz = (GRENZ_STAHL.torsion * p.Re) / p.nu, W = (p.Mt * 1000) / tz;
      return weg([tz, W, cbrt((16 * W) / Math.PI)], [
        { ask: 0, v: p.Re / p.nu, msg: 'Bei Torsion ist die Grenze tiefer als R_e: τ_tF ≈ 0,7 · R_e.' },
        { ask: 2, v: cbrt((32 * W) / Math.PI), msg: 'Das ist die Formel für Biegung (32). Für Torsion gilt W_p = π · d³ : 16.' },
      ]);
    },
    tipps: () => ['τ_t zul = 0,7 · R_e : ν', 'W_p erf = M_t : τ_t zul (M_t in N·mm)', 'd_erf = ∛(16 · W_p erf : π)'],
    loesung: (p) => {
      const tz = (GRENZ_STAHL.torsion * p.Re) / p.nu, W = (p.Mt * 1000) / tz, d = cbrt((16 * W) / Math.PI);
      return [
        `a) ${eq('τ_t zul = τ_tF : ν = 0,7 · ' + p.Re + ' N/mm² : ' + fmt(p.nu) + ' = ' + fmt(tz, 1) + ' N/mm²')}`,
        `b) ${eq('W_p erf = ' + m('M_t') + ' : τ_t zul = ' + Nmm(p.Mt * 1000) + ' : ' + fmt(tz, 1) + ' N/mm² = ' + fmt(W) + ' mm³')}`,
        `c) ${eq('d_erf = ∛(16 · W_p erf : π) = ∛(16 · ' + fmt(W) + ' mm³ : π) = ' + l(fmt(d, 1) + ' mm'))} → gewählt ${Math.ceil(d)} mm`,
      ];
    },
    erklaerung: (p) => {
      const tF = GRENZ_STAHL.torsion * p.Re, tz = tF / p.nu, W = (p.Mt * 1000) / tz, d = cbrt((16 * W) / Math.PI);
      const b = (hv: boolean, e?: string, dd = 'd = ?') => () => B.welle({ d: dd, Mt: `M_t = ${p.Mt} N·m`, hervor: hv, ergebnis: e });
      return E(
        [gg(`${p.w}, R_e = ${p.Re} N/mm², M_t = ${p.Mt} N·m, ν = ${fmt(p.nu)}`, 'τ_t zul, W_p erf, d_erf'), b(false)],
        [`a) Grenze für Torsion bei Stahl: τ_tF ≈ 0,7 · ${p.Re} = ${fmt(tF, 1)} N/mm². Mit Sicherheit: τ_t zul = ${fmt(tF, 1)} : ${fmt(p.nu)} = ${fmt(tz, 1)} N/mm²`, b(false, `τ_t zul = ${fmt(tz, 1)} N/mm²`)],
        [`b) Umgestellt aus τ_t = M_t : W_p: W_p erf = M_t : τ_t zul = ${Nmm(p.Mt * 1000)} : ${fmt(tz, 1)} = ${fmt(W)} mm³`, b(true, `W_p erf = ${fmt(W)} mm³`)],
        [`c) W_p = π · d³ : 16. Mal 16, durch π, dritte Wurzel: d_erf = ∛(16 · ${fmt(W)} : π) = ${fmt(d, 1)} mm`, b(true, `d_erf = ${fmt(d, 1)} mm`, `d = ${fmt(d, 1)} mm`)],
        [`Kontrolle: π · ${fmt(d, 1)}³ : 16 ≈ ${fmt(wpKreis(d))} mm³. Gewählt wird der nächstgrössere Durchmesser, zum Beispiel ${Math.ceil(d)} mm.`, b(true, `d_erf = ${fmt(d, 1)} mm → ${Math.ceil(d)} mm`, `d = ${Math.ceil(d)} mm`)],
      );
    },
  }),

  task({
    id: 'f36', karte: 'torsion', stufe: 3, familie: 'kette', src: RB + ' S. 129, Nr. 5',
    title: 'Seiltrommelwelle: Hält sie?',
    gen: erst({ FL: 6000, D: 250, d: 40, p1: 0 }, bis(() => ({ FL: pick([4000, 6000, 8000, 10000]), D: pick([200, 250, 300]), d: pick([35, 40, 45, 50]), p1: pos() }), (p) => {
      const t = (p.FL * p.D * 500) / wpKreis(p.d), z = (0.7 * 335) / 3;
      return Math.abs(t - z) > 0.1 * z;
    })),
    draw: (p) => B.welle({ d: `d = ${p.d} mm`, Mt: 'M_t = ?', antrieb: `Seiltrommel D = ${p.D} mm, F_L = ${N(p.FL)}` }),
    text: (p) => `Eine Last ${f('F_L = ' + N(p.FL))} hängt am Seil einer Seiltrommel mit ${l('D = ' + p.D + ' mm')}. Die Trommelwelle aus E335 (R_e = 335 N/mm²) hat ${l('d = ' + p.d + ' mm')}. Gefordert ist dreifache Sicherheit, τ_tF ≈ 0,7 · R_e. Berechne a) das Torsionsmoment ${m('M_t')} in N·m, b) die Torsionsspannung τ_t, c) τ_t zul. d) Hält die Welle?`,
    asks: (p) => {
      const Mt = (p.FL * p.D) / 2, t = Mt / wpKreis(p.d), z = (GRENZ_STAHL.torsion * 335) / 3, ok = t <= z;
      return [
        { k: 'a) M_t', unit: 'N·m', v: Mt / 1000 },
        { k: 'b) τ_t', unit: 'N/mm²', v: t, d: 1 },
        { k: 'c) τ_t zul', unit: 'N/mm²', v: z, d: 1 },
        wahl('d) Urteil', [ok ? 'ja, τ_t ist kleiner als τ_t zul' : 'nein, τ_t ist grösser als τ_t zul', ok ? 'nein, τ_t ist grösser als τ_t zul' : 'ja, τ_t ist kleiner als τ_t zul', 'man kann es nicht sagen, R_m fehlt'], [
          '', 'Vergleiche die Zahlen aus b) und c).', 'Für die zulässige Spannung genügt R_e: τ_t zul = 0,7 · R_e : ν.',
        ], p.p1),
      ];
    },
    fehler: (p) => {
      const Mt = (p.FL * p.D) / 2, t = Mt / wpKreis(p.d);
      return weg([Mt / 1000, t, (0.7 * 335) / 3], [
        { ask: 0, v: (p.FL * p.D) / 1000, msg: 'Der Hebelarm ist der Radius: r = D : 2. M_t = F_L · D : 2.' },
        { ask: 1, v: Mt / wKreis(p.d), msg: 'Mit W für Biegung gerechnet. Für Torsion gilt W_p = π · d³ : 16.' },
        { ask: 2, v: 335 / 3, msg: 'Bei Torsion gilt τ_tF ≈ 0,7 · R_e, nicht R_e.' },
      ]);
    },
    tipps: () => ['Hebelarm = Radius der Trommel: M_t = F_L · D : 2.', 'τ_t = M_t : W_p mit W_p = π · d³ : 16.', 'τ_t zul = 0,7 · R_e : ν, dann vergleichen.'],
    loesung: (p) => {
      const Mt = (p.FL * p.D) / 2, Wp = wpKreis(p.d), t = Mt / Wp, z = (GRENZ_STAHL.torsion * 335) / 3;
      return [
        `a) ${eq(m('M_t') + ' = ' + f('F_L') + ' · D : 2 = ' + N(p.FL) + ' · ' + p.D / 2 + ' mm = ' + Nmm(Mt) + ' = ' + m(fmt(Mt / 1000) + ' N·m'))}`,
        `b) ${eq('W_p = π · (' + p.d + ' mm)³ : 16 = ' + fmt(Wp) + ' mm³')}, ${eq('τ_t = ' + m('M_t') + ' : W_p = ' + Nmm(Mt) + ' : ' + fmt(Wp) + ' mm³ = ' + fmt(t, 1) + ' N/mm²')}`,
        `c) ${eq('τ_t zul = 0,7 · R_e : ν = 0,7 · 335 N/mm² : 3 = ' + fmt(z, 1) + ' N/mm²')}`,
        `d) ${t <= z ? `${fmt(t, 1)} < ${fmt(z, 1)}: Die Welle hält.` : `${fmt(t, 1)} > ${fmt(z, 1)}: Die Welle ist zu schwach. Grösseren Durchmesser wählen.`}`,
      ];
    },
    erklaerung: (p) => {
      const Mt = (p.FL * p.D) / 2, Wp = wpKreis(p.d), t = Mt / Wp, z = (GRENZ_STAHL.torsion * 335) / 3;
      const an = `Seiltrommel D = ${p.D} mm, F_L = ${N(p.FL)}`;
      const b = (hv: boolean, e?: string, M = 'M_t = ?') => () => B.welle({ d: `d = ${p.d} mm`, Mt: M, antrieb: an, hervor: hv, ergebnis: e });
      return E(
        [gg(`F_L = ${N(p.FL)}, D = ${p.D} mm, d = ${p.d} mm, E335, ν = 3`, 'M_t, τ_t, τ_t zul, Urteil'), b(false)],
        [`a) Das Seil zieht am Umfang der Trommel. Hebelarm = Radius ${p.D / 2} mm. M_t = ${N(p.FL)} · ${p.D / 2} mm = ${Nmm(Mt)} = ${fmt(Mt / 1000)} N·m`, b(false, `M_t = ${fmt(Mt / 1000)} N·m`, `M_t = ${fmt(Mt / 1000)} N·m`)],
        [`b) W_p = π · ${p.d}³ : 16 = ${fmt(Wp)} mm³. τ_t = ${Nmm(Mt)} : ${fmt(Wp)} mm³ = ${fmt(t, 1)} N/mm²`, b(true, `τ_t = ${fmt(t, 1)} N/mm²`, `M_t = ${fmt(Mt / 1000)} N·m`)],
        [`c) τ_t zul = 0,7 · 335 : 3 = ${fmt(z, 1)} N/mm²`, b(true, `τ_t zul = ${fmt(z, 1)} N/mm²`, `M_t = ${fmt(Mt / 1000)} N·m`)],
        [`d) Vergleich: τ_t = ${fmt(t, 1)} N/mm² ${t <= z ? '<' : '>'} τ_t zul = ${fmt(z, 1)} N/mm². ${t <= z ? 'Die Welle hält mit dreifacher Sicherheit.' : 'Die Welle ist zu schwach.'}`, b(true, t <= z ? 'Die Welle hält.' : 'Die Welle ist zu schwach.', `M_t = ${fmt(Mt / 1000)} N·m`)],
      );
    },
  }),

  task({
    id: 'f37', karte: 'torsion', stufe: 2, familie: 'kette', src: RB + ' S. 129, Nr. 4 (b eigene Erweiterung)',
    title: 'Antriebswelle: Torsionsmoment aus Leistung und Drehzahl',
    gen: erst({ P: 4, n: 900, d: 20 }, bis(() => ({ P: pick([1.5, 2.2, 4, 5.5, 7.5]), n: pick([710, 900, 1400, 2800]), d: pick([16, 20, 25, 30]) }), (p) => {
      const t = (9550 * p.P * 1000) / p.n / wpKreis(p.d);
      return t > 5 && t < 120;
    })),
    draw: (p) => B.welle({ d: `d = ${p.d} mm`, Mt: 'M_t = ?', antrieb: `P = ${fmt(p.P)} kW, n = ${p.n} 1/min` }),
    text: (p) => `Ein Motor treibt eine Welle mit ${l('d = ' + p.d + ' mm')} an: P = ${fmt(p.P)} kW bei n = ${p.n} 1/min. Berechne a) das Torsionsmoment ${m('M_t')} mit der Zahlenwertgleichung M_t = 9550 · P : n (M_t in N·m, P in kW, n in 1/min) und b) die Torsionsspannung τ_t.`,
    asks: (p) => {
      const Mt = (9550 * p.P) / p.n;
      return [{ k: 'a) M_t', unit: 'N·m', v: Mt, d: 2 }, { k: 'b) τ_t', unit: 'N/mm²', v: (Mt * 1000) / wpKreis(p.d), d: 1 }];
    },
    fehler: (p) => {
      const Mt = (9550 * p.P) / p.n;
      return weg([Mt, (Mt * 1000) / wpKreis(p.d)], [
        { ask: 0, v: (9550 * p.n) / p.P, msg: 'Umgekehrt eingesetzt: M_t = 9550 · P : n. Die Leistung steht oben.' },
        { ask: 1, v: (Mt * 1000) / wKreis(p.d), msg: 'Mit W für Biegung gerechnet. Für Torsion gilt W_p = π · d³ : 16.' },
      ]);
    },
    tipps: () => ['M_t = 9550 · P : n mit P in kW und n in 1/min gibt N·m.', 'M_t in N·mm umrechnen: mal 1000.', 'τ_t = M_t : W_p, W_p = π · d³ : 16'],
    loesung: (p) => {
      const Mt = (9550 * p.P) / p.n, Wp = wpKreis(p.d);
      return [
        `a) ${eq(m('M_t') + ' = 9550 · P : n = 9550 · ' + fmt(p.P) + ' : ' + p.n + ' = ' + m(fmt(Mt, 2) + ' N·m'))}`,
        `b) ${eq('W_p = π · (' + p.d + ' mm)³ : 16 = ' + fmt(Wp) + ' mm³')}, ${eq('τ_t = ' + m('M_t') + ' : W_p = ' + Nmm(Mt * 1000) + ' : ' + fmt(Wp) + ' mm³ = ' + fmt((Mt * 1000) / Wp, 1) + ' N/mm²')}`,
      ];
    },
    erklaerung: (p) => {
      const Mt = (9550 * p.P) / p.n, Wp = wpKreis(p.d), t = (Mt * 1000) / Wp;
      const an = `P = ${fmt(p.P)} kW, n = ${p.n} 1/min`;
      const b = (hv: boolean, e?: string, M = 'M_t = ?') => () => B.welle({ d: `d = ${p.d} mm`, Mt: M, antrieb: an, hervor: hv, ergebnis: e });
      return E(
        [gg(`P = ${fmt(p.P)} kW, n = ${p.n} 1/min, d = ${p.d} mm`, 'M_t, τ_t'), b(false)],
        ['Die Welle leitet die Leistung des Motors weiter. Das Drehmoment verdreht sie: Torsion.', b(false)],
        [`a) Zahlenwertgleichung: M_t = 9550 · P : n = 9550 · ${fmt(p.P)} : ${p.n} = ${fmt(Mt, 2)} N·m. Einheiten nur so einsetzen: P in kW, n in 1/min.`, b(false, `M_t = ${fmt(Mt, 2)} N·m`, `M_t = ${fmt(Mt, 2)} N·m`)],
        [`b) W_p = π · ${p.d}³ : 16 = ${fmt(Wp)} mm³`, b(true, `W_p = ${fmt(Wp)} mm³`, `M_t = ${fmt(Mt, 2)} N·m`)],
        [`τ_t = M_t : W_p = ${Nmm(Mt * 1000)} : ${fmt(Wp)} mm³ = ${fmt(t, 1)} N/mm²`, b(true, `τ_t = ${fmt(t, 1)} N/mm²`, `M_t = ${fmt(Mt, 2)} N·m`)],
        ['Kontrolle: Bei gleicher Leistung gibt eine hohe Drehzahl ein kleines Moment. Langsame Wellen müssen darum dicker sein.', b(true, `τ_t = ${fmt(t, 1)} N/mm²`, `M_t = ${fmt(Mt, 2)} N·m`)],
      );
    },
  }),

  task({
    id: 'f38', karte: 'torsion', stufe: 1, familie: 'waswaere', src: KREATIV,
    title: 'Was wäre, wenn die Welle doppelt so dick ist?',
    gen: () => ({ p1: pos() }),
    draw: () => B.zweiWellen({ links: 'd', rechts: '2 · d' }),
    text: () => 'Eine Welle wird durch eine Welle mit doppeltem Durchmesser ersetzt. Das Torsionsmoment M_t bleibt gleich. Was passiert mit der Torsionsspannung τ_t?',
    asks: (p) => [wahl('τ_t', ['wird 8-mal kleiner', 'wird 2-mal kleiner', 'wird 4-mal kleiner', 'wird 16-mal kleiner'], [
      '', 'd geht nicht einfach ein: W_p = π · d³ : 16, also d hoch 3.', '4-mal gilt für die Fläche (d²). W_p wächst mit d³.', '16-mal gälte für d⁴. W_p wächst mit d³.',
    ], p.p1)],
    tipps: () => ['τ_t = M_t : W_p', 'W_p = π · d³ : 16', '2³ = ?'],
    loesung: () => ['W_p = π · d³ : 16. Doppelter Durchmesser: W_p wird 2 · 2 · 2 = 8-mal grösser.', 'τ_t = M_t : W_p wird darum 8-mal kleiner.'],
    erklaerung: () => E(
      [gg('M_t gleich, Durchmesser doppelt', 'Änderung von τ_t'), () => B.zweiWellen({ links: 'd', rechts: '2 · d' })],
      ['τ_t = M_t : W_p. M_t bleibt gleich. Es kommt nur auf W_p an.', () => B.zweiWellen({ links: 'd', rechts: '2 · d', hervor: true })],
      ['W_p = π · d³ : 16. Der Durchmesser steht hoch 3: 2 · 2 · 2 = 8.', () => B.zweiWellen({ links: 'd', rechts: '2 · d', hervor: true, ergebnis: 'W_p: 8-mal grösser' })],
      ['Also wird τ_t 8-mal kleiner. Schon ein wenig mehr Durchmesser macht eine Welle viel stärker.', () => B.zweiWellen({ links: 'd', rechts: '2 · d', hervor: true, ergebnis: 'τ_t: 8-mal kleiner' })],
    ),
  }),

  task({
    id: 'f39', karte: 'torsion', stufe: 2, familie: 'fehler', src: KREATIV,
    title: 'Fehler finden: W statt W_p',
    gen: () => ({ d: pick([25, 30, 36, 40]), Mt: pick([200, 300, 400]), p1: pos() }),
    draw: (p) => B.welle({ d: `d = ${p.d} mm`, Mt: `M_t = ${p.Mt} N·m` }),
    text: (p) => `Lena rechnet für eine Welle mit ${l('d = ' + p.d + ' mm')} und ${m('M_t = ' + p.Mt + ' N·m')}: «W_p = π · ${p.d}³ : 32 = ${fmt(wKreis(p.d))} mm³, τ_t = ${fmt(p.Mt * 1000)} N·mm : ${fmt(wKreis(p.d))} mm³ = ${fmt((p.Mt * 1000) / wKreis(p.d), 1)} N/mm²». a) Was ist falsch? b) Wie gross ist τ_t richtig?`,
    asks: (p) => [
      wahl('a) Fehler', ['Sie teilt durch 32 statt durch 16', 'Sie setzt M_t in N·mm statt N·m ein', 'Sie nimmt d hoch 3 statt d hoch 2', 'Sie hätte mit dem Radius rechnen müssen'], [
        '', 'N·mm ist richtig: N·mm : mm³ gibt N/mm².', 'd hoch 3 ist richtig: W_p = π · d³ : 16.', 'Mit d ist die Formel π · d³ : 16 richtig.',
      ], p.p1),
      { k: 'b) τ_t', unit: 'N/mm²', v: (p.Mt * 1000) / wpKreis(p.d), d: 1 },
    ],
    fehler: (p) => [{ ask: 1, v: (p.Mt * 1000) / wKreis(p.d), msg: 'Das ist Lenas Wert. Rechne W_p = π · d³ : 16 neu.' }],
    tipps: () => ['Vergleiche mit der Formel für W_p.', 'Biegung: W = π · d³ : 32. Torsion: W_p = π · d³ : 16.', 'Mit dem richtigen W_p wird τ_t halb so gross.'],
    loesung: (p) => {
      const Wp = wpKreis(p.d);
      return [
        'a) π · d³ : 32 ist W für Biegung. Für Torsion gilt W_p = π · d³ : 16.',
        `b) ${eq('W_p = π · (' + p.d + ' mm)³ : 16 = ' + fmt(Wp) + ' mm³')}, ${eq('τ_t = ' + m('M_t') + ' : W_p = ' + Nmm(p.Mt * 1000) + ' : ' + fmt(Wp) + ' mm³ = ' + fmt((p.Mt * 1000) / Wp, 1) + ' N/mm²')}`,
      ];
    },
    erklaerung: (p) => {
      const Wp = wpKreis(p.d), W = wKreis(p.d);
      const b = (hv: boolean, e?: string) => () => B.welle({ d: `d = ${p.d} mm`, Mt: `M_t = ${p.Mt} N·m`, hervor: hv, ergebnis: e });
      return E(
        [gg(`Lenas Rechnung, d = ${p.d} mm, M_t = ${p.Mt} N·m`, 'Fehler und richtiges τ_t'), b(false)],
        [`Lena nimmt π · d³ : 32 = ${fmt(W)} mm³. Das ist das axiale Widerstandsmoment W für Biegung.`, b(true, `W = ${fmt(W)} mm³ (Biegung)`)],
        [`Für Torsion gilt das polare Widerstandsmoment: W_p = π · d³ : 16 = ${fmt(Wp)} mm³. Es ist doppelt so gross.`, b(true, `W_p = ${fmt(Wp)} mm³`)],
        [`b) τ_t = M_t : W_p = ${Nmm(p.Mt * 1000)} : ${fmt(Wp)} mm³ = ${fmt((p.Mt * 1000) / Wp, 1)} N/mm²`, b(true, `τ_t = ${fmt((p.Mt * 1000) / Wp, 1)} N/mm²`)],
        ['Merke: Biegung → W, Teiler 32. Torsion → W_p, Teiler 16. Lenas Spannung war doppelt so gross wie die richtige.', b(true, `τ_t = ${fmt((p.Mt * 1000) / Wp, 1)} N/mm²`)],
      );
    },
  }),

  task({
    id: 'f40', karte: 'torsion', stufe: 3, familie: 'rechnen', src: RB + ' S. 129, Nr. 1',
    title: 'Stahlrohr als Welle: Torsionsspannung',
    gen: erst({ D: 51, s: 8, Mt: 400 }, () => ({ D: pick([40, 51, 60, 76]), s: pick([5, 6, 8]), Mt: pick([200, 300, 400, 600]) })),
    draw: (p) => B.welle({ d: `${p.D} × ${p.s} mm`, Mt: `M_t = ${p.Mt} N·m`, rohr: { ri: (p.D - 2 * p.s) / p.D } }),
    text: (p) => `Ein Stahlrohr ${l(p.D + ' × ' + p.s + ' mm')} (Aussendurchmesser × Wanddicke) wird als Welle eingesetzt, um Gewicht zu sparen. Torsionsmoment ${m('M_t = ' + p.Mt + ' N·m')}. Berechne a) den Innendurchmesser d, b) das polare Widerstandsmoment W_p = π · (D⁴ − d⁴) : (16 · D) und c) die Torsionsspannung τ_t.`,
    asks: (p) => {
      const d = p.D - 2 * p.s, Wp = wpRohr(p.D, d);
      return [{ k: 'a) d', unit: 'mm', v: d }, { k: 'b) W_p', unit: 'mm³', v: Wp }, { k: 'c) τ_t', unit: 'N/mm²', v: (p.Mt * 1000) / Wp, d: 1 }];
    },
    fehler: (p) => {
      const d = p.D - 2 * p.s, Wp = wpRohr(p.D, d);
      return weg([d, Wp, (p.Mt * 1000) / Wp], [
        { ask: 0, v: p.D - p.s, msg: 'Die Wand ist links und rechts: d = D − 2 · s.' },
        { ask: 1, v: wpKreis(p.D) - wpKreis(d), msg: 'Nicht W_p aussen minus W_p innen. Richtig: W_p = π · (D⁴ − d⁴) : (16 · D).' },
        { ask: 1, v: wpKreis(p.D), msg: 'Das ist W_p der Vollwelle. Beim Rohr fehlt innen Werkstoff: W_p = π · (D⁴ − d⁴) : (16 · D).' },
      ]);
    },
    tipps: () => ['d = D − 2 · s', 'W_p = π · (D⁴ − d⁴) : (16 · D). Zuerst D⁴ und d⁴ ausrechnen.', 'τ_t = M_t : W_p, M_t in N·mm.'],
    loesung: (p) => {
      const d = p.D - 2 * p.s, Wp = wpRohr(p.D, d);
      return [
        `a) ${eq('d = D − 2 · s = ' + p.D + ' mm − 2 · ' + p.s + ' mm = ' + d + ' mm')}`,
        `b) ${eq('W_p = π · (D⁴ − d⁴) : (16 · D) = π · (' + p.D + '⁴ − ' + d + '⁴) mm⁴ : (16 · ' + p.D + ' mm) = ' + fmt(Wp) + ' mm³')}`,
        `c) ${eq('τ_t = ' + m('M_t') + ' : W_p = ' + Nmm(p.Mt * 1000) + ' : ' + fmt(Wp) + ' mm³ = ' + fmt((p.Mt * 1000) / Wp, 1) + ' N/mm²')}`,
      ];
    },
    erklaerung: (p) => {
      const d = p.D - 2 * p.s, Wp = wpRohr(p.D, d), Wv = wpKreis(p.D), t = (p.Mt * 1000) / Wp;
      const flaeche = (1 - (d * d) / (p.D * p.D)) * 100;
      const b = (hv: boolean, e?: string) => () => B.welle({ d: `${p.D} × ${p.s} mm`, Mt: `M_t = ${p.Mt} N·m`, rohr: { ri: d / p.D }, hervor: hv, ergebnis: e });
      return E(
        [gg(`Rohr D = ${p.D} mm, s = ${p.s} mm, M_t = ${p.Mt} N·m`, 'd, W_p, τ_t'), b(false)],
        [`a) Die Wand ist zweimal da: d = ${p.D} − 2 · ${p.s} = ${d} mm`, b(false, `d = ${d} mm`)],
        [`b) Der Ring trägt (orange). D⁴ = ${fmt(p.D ** 4)} mm⁴, d⁴ = ${fmt(d ** 4)} mm⁴. W_p = π · ${fmt(p.D ** 4 - d ** 4)} : (16 · ${p.D}) = ${fmt(Wp)} mm³`, b(true, `W_p = ${fmt(Wp)} mm³`)],
        [`c) τ_t = M_t : W_p = ${Nmm(p.Mt * 1000)} : ${fmt(Wp)} mm³ = ${fmt(t, 1)} N/mm²`, b(true, `τ_t = ${fmt(t, 1)} N/mm²`)],
        [`Vergleich: Eine Vollwelle mit ${p.D} mm hätte W_p = ${fmt(Wv)} mm³. Das Rohr hat ${fmt((Wp / Wv) * 100, 0)} % davon, aber nur ${fmt(flaeche, 0)} % der Fläche und damit der Masse. Aussen am Rand trägt der Werkstoff am meisten.`, b(true, `W_p: ${fmt((Wp / Wv) * 100, 0)} % · Masse: ${fmt(flaeche, 0)} %`)],
      );
    },
  }),
];
