// Lernkarte «Über Kapitelgrenzen»: rote, kombinierte Aufgaben (Abgleich mit dem Arbeitsbuch Physik 2018, 22.12.2026).
// Bisher ohne Aufgabe in den Knobel-Kapiteln: Druck, Festigkeit, Wärme. Eigene Situationen und Bilder.
// Werte: Tabellenbuch Metall S. 42–43 (R_e), S. 214 (Spannungsquerschnitt S), S. 124–125 (Maschinenöl, α_l Stahl).
import { task, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { eq, f, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { REGEL, type Gewinde } from '../../maschinen/schrauben/rechnen';
import { rutscheFeder, spannhebel } from './bilder-grenzen';

const G = 9.81;
const rad = (g: number) => (g * Math.PI) / 180;

// ---------- ke13: Druck, Hebel, Festigkeit ----------
interface P13 { D: number; d: number; M: Gewinde; p: number; l1: number; l2: number; st: string; Re: number; o: number[][] }
const k13 = (p: P13) => {
  const A = (Math.PI / 4) * (p.D ** 2 - p.d ** 2), F = (p.p / 10) * A * 0.9, S = REGEL[p.M].S;
  return { A, F, FS: (F * p.l1) / p.l2, FD: (F * p.l1) / p.l2 - F, S, sig: F / S, nu: (p.Re * S) / F };
};
const STAHL = [{ st: 'S235JR', Re: 235 }, { st: 'S275JR', Re: 275 }, { st: 'S355J2', Re: 355 }];
const KE13 = task<P13>({
  id: 'ke13', karte: 'grenzen', stufe: 3, familie: 'kette', knobel: true, title: 'Spannhebel: vom Öldruck zur Sicherheit im Gewinde', src: 'Druck + Hebel + Festigkeit, eigene Aufgabe (Stil Arbeitsbuch Physik, rote Aufgaben)',
  gen: erst<P13>({ D: 40, d: 20, M: 12, p: 80, l1: 180, l2: 60, ...STAHL[0], o: ord(3) }, () => {
    for (;;) {
      const [D, d, M] = pick<[number, number, Gewinde]>([[32, 16, 10], [40, 20, 12], [50, 28, 16], [63, 36, 20]]), l2 = pick([50, 60, 80]);
      const p: P13 = { D, d, M, p: pick([50, 60, 80, 100, 120]), l1: l2 * pick([2.5, 3, 3.5, 4]), l2, ...pick(STAHL), o: ord(3) };
      const nu = k13(p).nu;
      if (nu >= 1.6 && nu <= 6 && Math.abs(nu - 2.5) > 0.12) return p;
    }
  }),
  draw: (p) => spannhebel({ l1: p.l1, l2: p.l2, D: p.D, d: p.d, p: `p_e = ${p.p} bar` }),
  text: (p) => `Ein Hydraulikzylinder zieht den Spannhebel nach unten. Das Öl drückt auf der Stangenseite auf den Kolben: ⌀D = ${p.D} mm, Stange ⌀d = ${p.d} mm, p_e = ${p.p} bar, Wirkungsgrad η = 0,9. Der Hebel dreht links, l_1 = ${p.l1} mm, l_2 = ${p.l2} mm. Die Stange aus ${p.st} ist mit einem Gewinde M${p.M} am Hebel befestigt. a) Wirksame Kolbenfläche? b) Zugkraft F? c) Spannkraft F_S auf das Werkstück? d) Zugspannung im Gewinde (Spannungsquerschnitt S aus dem Tabellenbuch)? e) Sicherheit ν gegen die Streckgrenze R_e? f) Verlangt ist ν ≥ 2,5. Reicht das?`,
  asks: (p) => {
    const w = k13(p), ok = w.nu >= 2.5;
    return [
      { k: 'a) A', unit: 'mm²', v: w.A, d: 0 }, { k: 'b) F', unit: 'N', v: w.F, d: 0 }, { k: 'c) F_S', unit: 'N', v: w.FS, d: 0 },
      { k: 'd) σ_z', unit: 'N/mm²', v: w.sig, d: 1 }, { k: 'e) ν', unit: '', v: w.nu, d: 2, tol: 0.02 },
      ok ? W('f) Reicht es?', p.o[0], 'Ja, ν ist grösser als 2,5', [['Nein, ν ist kleiner als 2,5', 'Vergleiche dein Resultat von e) mit 2,5.'], ['Nein, ν darf höchstens 1 sein', 'ν = 1 heisst: Die Streckgrenze ist erreicht. Mehr ist besser.']])
        : W('f) Reicht es?', p.o[0], 'Nein, ν ist kleiner als 2,5', [['Ja, ν ist grösser als 2,5', 'Vergleiche dein Resultat von e) mit 2,5.'], ['Ja, ν muss nur grösser als 1 sein', 'Verlangt ist ν ≥ 2,5, nicht nur 1.']]),
    ];
  },
  fehler: (p) => {
    const w = k13(p), voll = (Math.PI / 4) * p.D ** 2;
    return [
      { ask: 0, v: voll, msg: 'Auf der Stangenseite fehlt die Fläche der Kolbenstange. A = π/4 · (D² − d²).' },
      { ask: 0, v: (Math.PI / 4) * (p.D - p.d) ** 2, msg: 'Zuerst quadrieren, dann abziehen: D² − d², nicht (D − d)².' },
      { ask: 1, v: w.F / 0.9, msg: 'Der Wirkungsgrad fehlt: mal 0,9.' },
      { ask: 1, v: w.F * 10, msg: '1 bar = 0,1 N/mm². Den Druck durch 10 teilen.' },
      { ask: 2, v: (w.F * p.l2) / p.l1, msg: 'Der Zylinder hat den langen Hebelarm. Die Spannkraft am kurzen Arm ist grösser als F.' },
      { ask: 2, v: (w.F * (p.l1 - p.l2)) / p.l2, msg: 'Beide Hebelarme vom Drehpunkt aus messen: l_1 ist die ganze Länge.' },
      { ask: 3, v: w.F / ((Math.PI / 4) * p.d ** 2), msg: 'Das ist die Spannung in der vollen Stange. Am schwächsten ist das Gewinde: S aus dem Tabellenbuch.' },
      { ask: 3, v: w.FS / w.S, msg: 'In der Stange wirkt F, nicht die Spannkraft F_S.' },
      { ask: 4, v: 1 / w.nu, msg: 'Umgekehrt geteilt. ν = R_e : σ_z.' },
    ];
  },
  tipps: (p) => ['Kette: Druck → Kraft → Hebel. Die Festigkeit braucht nur die Kraft in der Stange.', `Druck in N/mm²: ${p.p} bar = ${fmt(p.p / 10)} N/mm². Das Öl drückt nur auf den Ring rund um die Stange.`, `Hebel um den Drehpunkt links: F · l_1 = F_S · l_2. Tabellenbuch: S für M${p.M}, R_e steckt im Namen ${p.st}.`],
  loesung: (p) => {
    const w = k13(p);
    return [
      eq('A = π · (D² − d²) : 4'), eq(`${f('F')} = p_e · A · η`), eq(`${f('F_S')} = ${f('F')} · ${l('l_1')} : ${l('l_2')}`),
      `a) A = π · (${p.D}² − ${p.d}²) mm² : 4 = <b>${fmt(w.A, 0)} mm²</b>`,
      `b) F = ${fmt(p.p / 10)} N/mm² · ${fmt(w.A, 1)} mm² · 0,9 = ${f(`<b>${fmt(w.F, 0)} N</b>`)}`,
      `c) F_S = ${fmt(w.F, 0)} N · ${p.l1} mm : ${p.l2} mm = ${f(`<b>${fmt(w.FS, 0)} N</b>`)}`,
      `d) Tabellenbuch: M${p.M} hat S = ${fmt(w.S, 1)} mm². σ_z = F : S = ${fmt(w.F, 0)} N : ${fmt(w.S, 1)} mm² = <b>${fmt(w.sig, 1)} N/mm²</b>`,
      `e) ν = R_e : σ_z = ${p.Re} : ${fmt(w.sig, 1)} = <b>${fmt(w.nu, 2)}</b>`,
      `f) <b>${w.nu >= 2.5 ? 'Ja, das reicht.' : 'Nein. Grösseres Gewinde, festeren Stahl oder kleineren Druck wählen.'}</b> Der Lagerbolzen links hält ${fmt(w.FD, 0)} N (F_S − F).`,
    ];
  },
  loesungsbild: (p) => { const w = k13(p); return spannhebel({ l1: p.l1, l2: p.l2, D: p.D, d: p.d, p: `p_e = ${p.p} bar`, F: `F = ${fmt(w.F, 0)} N`, FS: `F_S = ${fmt(w.FS, 0)} N` }); },
});

// ---------- ke14: schiefe Ebene, Reibung, Energie, Feder (ohne Bild) ----------
interface P14 { m: number; h: number; al: number; mu: number; R: number; o: number[][] }
const k14 = (p: P14) => {
  const E = p.m * G * p.h, s = p.h / Math.sin(rad(p.al)), FR = p.mu * p.m * G * Math.cos(rad(p.al)), WR = FR * s, E2 = E - WR;
  return { E, s, FR, WR, E2, v: Math.sqrt((2 * E2) / p.m), sf: Math.sqrt((2 * E2) / (p.R * 1000)) * 1000 };
};
const KE14 = task<P14>({
  id: 'ke14', karte: 'grenzen', stufe: 3, familie: 'kette', knobel: true, title: 'Paket auf der Rutsche: Wie weit drückt es die Feder?', src: 'nach Arbeitsbuch Physik 94/17–18 (Reibverlust), erweitert mit Feder',
  gen: erst<P14>({ m: 20, h: 1.2, al: 30, mu: 0.25, R: 8, o: ord(4) }, () => {
    for (;;) {
      const p: P14 = { m: pick([10, 15, 25, 30, 40]), h: pick([0.8, 1, 1.5, 1.8, 2]), al: pick([25, 30, 35, 40]), mu: pick([0.15, 0.2, 0.25, 0.3]), R: pick([4, 6, 8, 10, 15, 20]), o: ord(4) };
      const w = k14(p);
      if (w.sf >= 90 && w.sf <= 260 && w.E2 > 0.3 * w.E) return p;
    }
  }),
  text: (p) => `Ein Paket (m = ${p.m} kg) startet aus der Ruhe und rutscht eine Rutsche hinab. Höhenunterschied h = ${fmt(p.h)} m, Neigung α = ${p.al}°, Gleitreibungszahl μ = ${fmt(p.mu)}. Unten gleitet es praktisch ohne Reibung waagrecht weiter und trifft auf einen Federpuffer mit der Federrate R = ${p.R} N/mm. Rechne mit g = 9,81 m/s². Mach zuerst eine Skizze. a) Lageenergie am Start? b) Reibungsarbeit auf der Rutsche? c) Geschwindigkeit unten? d) Um wie viele mm wird die Feder zusammengedrückt? e) Die Masse wird doppelt so gross. Was passiert mit v unten?`,
  asks: (p) => {
    const w = k14(p);
    return [
      { k: 'a) W_pot', unit: 'J', v: w.E, d: 1 }, { k: 'b) W_R', unit: 'J', v: w.WR, d: 1 }, { k: 'c) v', unit: 'm/s', v: w.v, d: 2 }, { k: 'd) Federweg', unit: 'mm', v: w.sf, d: 0, tol: 0.02 },
      W('e) v unten', p.o[0], 'bleibt gleich, die Masse kürzt sich weg', [
        ['wird doppelt so gross, wie die Masse', 'Auch die Reibungsarbeit wird doppelt so gross. In m · g · h = m · v² : 2 + W_R steht m überall.'],
        ['wird √2-mal grösser, wegen der Wurzel', 'Unter der Wurzel steht m oben und unten und kürzt sich weg.'],
        ['wird halb so gross, schwere Teile sind träge', 'Das Paket ist träger, wird aber auch doppelt so stark gezogen.'],
      ]),
    ];
  },
  fehler: (p) => {
    const w = k14(p);
    return [
      { ask: 0, v: p.m * p.h, msg: 'Die Fallbeschleunigung g fehlt: W_pot = m · g · h.' },
      { ask: 1, v: w.FR, msg: 'Das ist erst die Reibungskraft. Arbeit = Kraft mal Rutschweg.' },
      { ask: 1, v: w.FR * p.h, msg: 'Der Weg ist die Länge der Rutsche, nicht die Höhe: s = h : sin α.' },
      { ask: 1, v: p.mu * p.m * G * w.s, msg: 'Auf der Schräge ist die Normalkraft kleiner: F_N = F_G · cos α.' },
      { ask: 2, v: Math.sqrt(2 * G * p.h), msg: 'So wäre es ohne Reibung. Zuerst W_R von W_pot abziehen.' },
      { ask: 2, v: (2 * w.E2) / p.m, msg: 'Das ist v². Am Schluss noch die Wurzel ziehen.' },
      { ask: 3, v: Math.sqrt(w.E2 / (p.R * 1000)) * 1000, msg: 'Die Federenergie ist R · s² : 2. Die 2 fehlt.' },
      { ask: 3, v: ((p.m * G) / p.R), msg: 'So stark würde das ruhende Gewicht die Feder drücken. Hier zählt die Bewegungsenergie.' },
    ];
  },
  tipps: (p) => ['Skizze: Rutsche mit h, α und Rutschweg s, unten Pfeil v, dann die Feder. Schreib zu jedem Ort, welche Energie dort steckt.', `Rutschweg s = h : sin α, Reibungskraft F_R = μ · m · g · cos α.`, `Energie unten = W_pot − W_R. Diese Energie steckt zuerst in v (m · v² : 2), am Schluss in der Feder (R · s_F² : 2, R = ${p.R * 1000} N/m).`],
  loesung: (p) => {
    const w = k14(p);
    return [
      eq(`${v('W_pot')} = m · g · ${l('h')}`), eq(`${v('W_R')} = μ · m · g · cos α · ${l('s')}`),
      `a) W_pot = ${p.m} kg · 9,81 m/s² · ${fmt(p.h)} m = ${v(`<b>${fmt(w.E, 1)} J</b>`)}`,
      `Rutschweg s = h : sin α = ${fmt(p.h)} m : sin ${p.al}° = ${fmt(w.s, 3)} m. F_R = ${fmt(p.mu)} · ${p.m} kg · 9,81 m/s² · cos ${p.al}° = ${fmt(w.FR, 1)} N`,
      `b) W_R = F_R · s = ${fmt(w.FR, 1)} N · ${fmt(w.s, 3)} m = ${v(`<b>${fmt(w.WR, 1)} J</b>`)}`,
      `Energie unten = ${fmt(w.E, 1)} J − ${fmt(w.WR, 1)} J = ${fmt(w.E2, 1)} J`,
      `c) v = √(2 · W : m) = √(2 · ${fmt(w.E2, 1)} J : ${p.m} kg) = ${v(`<b>${fmt(w.v, 2)} m/s</b>`)}`,
      `d) s_F = √(2 · W : R) = √(2 · ${fmt(w.E2, 1)} J : ${p.R * 1000} N/m) = ${fmt(w.sf / 1000, 3)} m = ${l(`<b>${fmt(w.sf, 0)} mm</b>`)}`,
      'e) <b>v bleibt gleich.</b> Die Masse kürzt sich weg. Die Feder wird aber stärker zusammengedrückt, weil die Energie doppelt so gross ist.',
    ];
  },
  loesungsbild: (p) => { const w = k14(p); return rutscheFeder({ al: p.al, h: `h = ${fmt(p.h)} m`, s: `s = ${fmt(w.s, 2)} m`, v: `v = ${fmt(w.v, 2)} m/s`, f: `Federweg ${fmt(w.sf, 0)} mm` }); },
});

// ---------- ke15: Wirkungsgrad, Wärme, Längenausdehnung (ohne Bild) ----------
/** Tabellenbuch S. 125: Maschinenöl, Dichte in kg/dm³ und c in kJ/(kg · K) */
const OEL = { rho: 0.91, c: 2.09 };
/** Tabellenbuch S. 125: Stahl, unlegiert, α_l in 1/K */
const ALPHA = 0.0000119;
interface P15 { P: number; eta: number; V: number; ant: number; t: number; L: number; sp: number; o: number[][] }
const k15 = (p: P15) => {
  const PV = p.P * 1000 * (1 - p.eta), Q = (PV * p.ant * p.t * 60) / 1000, m = p.V * OEL.rho, dt = Q / (m * OEL.c);
  return { PV, Q, m, dt, dl: ALPHA * p.L * dt };
};
const KE15 = task<P15>({
  id: 'ke15', karte: 'grenzen', stufe: 3, familie: 'kette', knobel: true, title: 'Getriebe wird warm: Klemmt die Welle?', src: 'Wirkungsgrad + Wärme + Längenausdehnung, eigene Aufgabe; Stoffwerte Tabellenbuch Metall S. 125',
  gen: erst<P15>({ P: 11, eta: 0.96, V: 6, ant: 0.3, t: 30, L: 400, sp: 0.2, o: ord(3) }, () => {
    for (;;) {
      const p: P15 = { P: pick([5.5, 7.5, 11, 15, 22]), eta: pick([0.94, 0.95, 0.96, 0.97]), V: pick([4, 5, 6, 8, 10]), ant: pick([0.25, 0.3, 0.4]), t: pick([20, 30, 40, 60]), L: pick([300, 400, 500, 600]), sp: pick([0.1, 0.15, 0.2, 0.25]), o: ord(3) };
      const w = k15(p);
      if (w.dt >= 15 && w.dt <= 50 && Math.abs(w.dl / p.sp - 1) > 0.15) return p;
    }
  }),
  text: (p) => `Ein Getriebe nimmt P_1 = ${fmt(p.P)} kW auf, sein Wirkungsgrad ist η = ${fmt(p.eta)}. Der Verlust wird zu Wärme. ${fmt(p.ant * 100, 0)} % davon gehen in die Ölfüllung (${p.V} l Maschinenöl), der Rest ins Gehäuse und in die Luft. a) Verlustleistung in W? b) Wie viel Wärme nimmt das Öl in ${p.t} min auf (kJ)? c) Um wie viel K wird das Öl wärmer (Dichte und c aus dem Tabellenbuch)? d) Eine ${p.L} mm lange Stahlwelle (unlegiert) wird gleich viel wärmer wie das Öl. Wie viel länger wird sie? e) Das Loslager kann sich ${fmt(p.sp, 2)} mm verschieben. Das Gehäuse bleibt vereinfacht kalt. Reicht das?`,
  asks: (p) => {
    const w = k15(p), ok = w.dl < p.sp;
    return [
      { k: 'a) P_V', unit: 'W', v: w.PV, d: 0 }, { k: 'b) Q im Öl', unit: 'kJ', v: w.Q, d: 1 }, { k: 'c) Δt', unit: 'K', v: w.dt, d: 1, tol: 0.02 }, { k: 'd) Δl', unit: 'mm', v: w.dl, d: 3, tol: 0.025 },
      ok ? W('e) Loslager', p.o[0], 'reicht, die Welle hat noch Platz', [['reicht nicht, die Welle verspannt die Lager', 'Vergleiche Δl mit dem Spiel: Δl ist kleiner.'], ['ist unnötig, Stahl dehnt sich nicht aus', 'Doch, Δl ist nicht null. Darum braucht es ein Loslager.']])
        : W('e) Loslager', p.o[0], 'reicht nicht, die Welle verspannt die Lager', [['reicht, die Welle hat noch Platz', 'Vergleiche Δl mit dem Spiel: Δl ist grösser.'], ['ist unnötig, Stahl dehnt sich nicht aus', 'Doch, Δl ist nicht null. Darum braucht es ein Loslager.']]),
    ];
  },
  fehler: (p) => {
    const w = k15(p);
    return [
      { ask: 0, v: p.P * 1000 * p.eta, msg: 'Das ist die abgegebene Leistung P_2. Der Verlust ist der Rest: P_1 − P_2.' },
      { ask: 0, v: w.PV / 1000, msg: 'Das sind kW. Gefragt sind W.' },
      { ask: 1, v: w.Q / p.ant, msg: `Nur ${fmt(p.ant * 100, 0)} % der Wärme gehen ins Öl.` },
      { ask: 1, v: w.Q / 60, msg: 'Zeit in Sekunden einsetzen: 1 W = 1 J/s, 1 min = 60 s.' },
      { ask: 1, v: w.Q * 1000, msg: 'Das sind J. 1 kJ = 1000 J.' },
      { ask: 2, v: w.Q / (p.V * OEL.c), msg: '1 Liter Öl wiegt nicht 1 kg. m = V · ρ mit ρ aus dem Tabellenbuch.' },
      { ask: 2, v: w.Q / (w.m * 4.18), msg: 'Das ist c von Wasser. Hol den Wert für Maschinenöl.' },
      { ask: 3, v: w.dl * 1000, msg: 'Das sind µm. 1 mm = 1000 µm.' },
    ];
  },
  tipps: () => ['Kette: Leistung → Verlust → Wärme → Temperatur → Länge. Schreib nach jedem Schritt die Einheit auf.', 'P_V = P_1 · (1 − η). Q = Anteil · P_V · t, mit t in s.', 'Δt = Q : (m · c) mit m = V · ρ. Tabellenbuch: Stoffwerte von flüssigen Stoffen (Maschinenöl) und α_l von Stahl. Δl = α_l · l · Δt.'],
  loesung: (p) => {
    const w = k15(p);
    return [
      eq('P_V = P_1 · (1 − η)'), eq('Δt = Q : (m · c)'), eq(`${l('Δl')} = α_l · ${l('l')} · Δt`),
      `a) P_V = ${fmt(p.P * 1000, 0)} W · (1 − ${fmt(p.eta)}) = ${v(`<b>${fmt(w.PV, 0)} W</b>`)}`,
      `b) Q = ${fmt(p.ant)} · ${fmt(w.PV, 0)} W · ${fmt(p.t * 60, 0)} s = ${fmt(w.Q * 1000, 0)} J = ${v(`<b>${fmt(w.Q, 1)} kJ</b>`)}`,
      `c) Maschinenöl: ρ = ${fmt(OEL.rho)} kg/dm³, c = ${fmt(OEL.c)} kJ/(kg · K). m = ${p.V} dm³ · ${fmt(OEL.rho)} kg/dm³ = ${fmt(w.m, 2)} kg. Δt = ${fmt(w.Q, 1)} : (${fmt(w.m, 2)} · ${fmt(OEL.c)}) = <b>${fmt(w.dt, 1)} K</b>`,
      `d) Δl = 0,0000119 1/K · ${p.L} mm · ${fmt(w.dt, 1)} K = ${l(`<b>${fmt(w.dl, 3)} mm</b>`)}`,
      `e) ${fmt(w.dl, 3)} mm ${w.dl < p.sp ? '<' : '>'} ${fmt(p.sp, 2)} mm: Das Loslager <b>${w.dl < p.sp ? 'reicht' : 'reicht nicht'}</b>. In Wirklichkeit wird auch das Gehäuse warm und dehnt sich mit. Darum ist diese Rechnung auf der sicheren Seite.`,
    ];
  },
});

export const AUFGABEN_GRENZEN: Task[] = sauber([KE13, KE14, KE15]);
