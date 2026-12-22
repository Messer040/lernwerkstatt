// Abwechslung Runde 2 (22.12.2026): Kräfteplan selbst zeichnen, Wert aus dem Tabellenbuch, Tabelle prüfen, Kennlinie lesen.
// Basis: Tabellenbuch Metall S. 32–33 (Kräfte) und S. 160 (IPE). Aufgabenlogik nach Arbeitsbuch Physik 2018, S. 15–16.
// Test: tests/abwechslung2-a03-kraefte-buch.test.ts
import { task, type Task } from '../../../core/types';
import { kraefteplan } from '../../../core/draw/svg';
import { eq, f, l, r } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { sauber } from '../../maschinen/hilfe';
import * as A from './bilder-abwechslung';

const g = 9.81;
const AP = 'nach Arbeitsbuch Physik ';
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (a: number) => (a * 180) / Math.PI;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- a36: drei Halteseile an einem Haken, Kräfteplan selbst zeichnen (16/19) ----------
type P36 = { F: [number, number, number]; w2: number; w3: number };
const MK = 20;
/** Winkel ab Norden im Uhrzeigersinn: F_1 = 0°, F_2 = w2, F_3 = w3. */
const w36 = (p: P36) => {
  const w = [0, p.w2, p.w3], o = p.F.reduce((s, F, i) => s + F * Math.sin(rad(w[i])), 0), n = p.F.reduce((s, F, i) => s + F * Math.cos(rad(w[i])), 0);
  return { o, n, Fr: Math.hypot(o, n), al: deg(Math.atan2(o, n)) };
};
const A36: Task = task<P36>({
  id: 'a36', karte: 'plan', stufe: 3, familie: 'kette', title: 'Drei Halteseile an der Hausecke: Kräfteplan zeichnen', src: `${AP}16/19`,
  gen: erst<P36>({ F: [1100, 1500, 1300], w2: 45, w3: 120 }, () => {
    for (;;) {
      const p: P36 = { F: [pick([800, 900, 1000, 1200]), pick([1100, 1200, 1400, 1600]), pick([900, 1000, 1200, 1400])], w2: pick([30, 45, 60]), w3: pick([100, 110, 120, 130]) };
      const { al, Fr } = w36(p);
      if (Math.abs(al - 45) > 4 && al > 30 && al < 75 && Fr > 2000) return p;
    }
  }),
  text: (p) => `An einem Haken an einer Hausecke sind drei Halteseile der Bus-Fahrleitung befestigt. Von oben gesehen zieht Seil 1 genau nach Norden mit ${f(`F_1 = ${p.F[0]} N`)}. Seil 2 ist von Norden aus um ${p.w2}° nach Osten gedreht: ${f(`F_2 = ${p.F[1]} N`)}. Seil 3 ist von Norden aus um ${p.w3}° in die gleiche Richtung gedreht: ${f(`F_3 = ${fmt(p.F[2] / 1000)} kN`)}. Zeichne den Kräfteplan auf Papier (Norden oben) mit dem Kräftemassstab M_k = ${MK} N/mm. a) Wie lang zeichnest du F_3? b) Miss die Länge l_r der Resultierenden. c) Wie gross ist F_r? d) Um welchen Winkel ist F_r von Norden nach Osten gedreht?`,
  asks: (p) => {
    const w = w36(p);
    return [
      { k: 'a) l_3', unit: 'mm', v: p.F[2] / MK },
      { k: 'b) l_r gemessen', unit: 'mm', v: w.Fr / MK, tol: 0.03, d: 0 },
      { k: 'c) F_r', unit: 'N', v: w.Fr, tol: 0.03, d: 0 },
      { k: 'd) Winkel ab Norden', unit: '°', v: w.al, tol: 0.05, d: 0 },
    ];
  },
  fehler: (p) => {
    const w = w36(p), S = p.F[0] + p.F[1] + p.F[2];
    return [
      { ask: 0, v: p.F[2] / 1000 / MK, msg: 'F_3 steht in kN. Zuerst in N umrechnen, dann durch M_k teilen.' },
      { ask: 0, v: p.F[2] * MK, msg: 'Umgekehrt: l = F : M_k. Ein Millimeter steht für 20 N.' },
      { ask: 1, v: S / MK, msg: 'Das ist die Summe der drei Pfeillängen. Miss gerade vom Anfang des ersten bis zur Spitze des letzten Pfeils.' },
      { ask: 2, v: S, msg: 'Du hast die Beträge addiert. Die Kräfte haben verschiedene Richtungen.' },
      { ask: 3, v: 90 - w.al, msg: 'Das ist der Winkel zur Ostrichtung. Gefragt ist der Winkel zur Nordrichtung.' },
    ];
  },
  tipps: () => [
    'Zeichne nacheinander: F_1 nach oben. An seiner Spitze beginnt F_2, an dessen Spitze beginnt F_3.',
    'Pfeillänge l = F : M_k. Die Winkel misst du bei jedem Pfeil neu von der Nordrichtung aus.',
    'F_r geht vom Anfang von F_1 zur Spitze von F_3. F_r = l_r · M_k.',
  ],
  loesung: (p) => {
    const w = w36(p);
    return [
      `Formel ohne Zahlen: ${eq(l('l') + ' = ' + f('F') + ' : M_k')} und ${eq(r('F_r') + ' = ' + l('l_r') + ' · M_k')}`,
      `Pfeillängen: ${p.F.map((F, i) => eq(l(`l_${i + 1}`) + ` = ${F} N : ${MK} N/mm = ` + l(`${F / MK} mm`))).join(', ')}. a) <b>l_3 = ${p.F[2] / MK} mm</b>`,
      `b) Gemessen vom Anfang bis zur letzten Spitze: <b>l_r ≈ ${fmt(w.Fr / MK, 0)} mm</b>`,
      `c) ${eq(r('F_r') + ` = ${fmt(w.Fr / MK, 0)} mm · ${MK} N/mm ≈ ` + r(`<b>${fmt(w.Fr, 0)} N</b>`))} (genau gerechnet)`,
      `d) Mit dem Winkelmesser am Anfang von F_1: <b>${fmt(w.al, 0)}°</b> von Norden nach Osten.`,
      `Kontrolle mit Komponenten: nach Osten ${eq(`Σ${f('F_x')} = ${fmt(w.o, 0)} N`)}, nach Norden ${eq(`Σ${f('F_y')} = ${fmt(w.n, 0)} N`)}, ${eq(r('F_r') + ` = √(${fmt(w.o, 0)}² + ${fmt(w.n, 0)}²) N = ` + r(`${fmt(w.Fr, 0)} N`))}. Ein Zeichenfehler bis 3 % ist normal.`,
    ];
  },
  loesungsbild: (p) => kraefteplan(p.F.map((F, i) => ({ F, a: 90 - [0, p.w2, p.w3][i], lab: `F_${i + 1}` })), { h: 420, titel: 'Kräfteplan (Norden oben)', Mk: MK }),
});

// ---------- a37: Kranseil mit IPE-Trägern, m' aus dem Tabellenbuch, nur Text ----------
const IPE: Record<number, number> = { 160: 15.8, 180: 18.8, 200: 22.4, 240: 30.7, 270: 36.1, 300: 42.2 }; // TB S. 160, m' in kg/m
type P37 = { h: number; L: number; mT: number; F: number };
const w37 = (p: P37) => {
  const ms = IPE[p.h], G1 = (ms * p.L * g) / 1000, GT = (p.mT * g) / 1000, q = (p.F - GT) / G1;
  return { ms, G1, GT, S: 2 * G1 + GT, q, n: Math.floor(q) };
};
const A37: Task = task<P37>({
  id: 'a37', karte: 'linie', stufe: 2, familie: 'kette', title: 'Kranseil mit Stahlträgern: Wie viele darfst du anhängen?', src: 'Kreativ · m′ nach Tabellenbuch S. 160 (IPE)',
  gen: erst<P37>({ h: 200, L: 8, mT: 120, F: 12.5 }, () => {
    for (;;) {
      const p = { h: pick([160, 180, 200, 240, 270, 300]), L: pick([8, 10, 12]), mT: pick([80, 120, 150]), F: pick([10, 12.5, 16, 20, 25]) };
      const { q } = w37(p);
      if (q > 2.1 && q < 9.9 && q % 1 > 0.1 && q % 1 < 0.9) return p;
    }
  }),
  text: (p) => `An einem Kranseil hängt eine Traverse mit ${p.mT} kg. An der Traverse hängen zwei gleiche Stahlträger IPE ${p.h}, jeder ${p.L} m lang. Die Last hängt ruhig. g = 9,81 m/s². Mach zuerst eine Skizze mit allen Kräften. Die Masse der Träger fehlt: Such im Tabellenbuch bei den mittelbreiten I-Trägern (IPE) die längenbezogene Masse. a) m′? b) Gewichtskraft von einem Träger? c) Kraft im Kranseil? d) Der Kran darf am Seil höchstens ${fmt(p.F)} kN heben. Wie viele solche Träger dürfen höchstens an der Traverse hängen?`,
  asks: (p) => {
    const w = w37(p);
    return [
      { k: "a) m′", unit: 'kg/m', v: w.ms, exakt: true, d: 1 },
      { k: 'b) F_G ein Träger', unit: 'kN', v: w.G1, d: 2 },
      { k: 'c) F_S', unit: 'kN', v: w.S, d: 2 },
      { k: 'd) Anzahl Träger', unit: 'Stück', v: w.n, exakt: true },
    ];
  },
  fehler: (p) => {
    const w = w37(p);
    return [
      { ask: 1, v: w.G1 * 1000, msg: 'Das ist die Kraft in N. Gefragt ist kN.' },
      { ask: 1, v: w.ms * p.L, msg: 'Das ist die Masse in kg. Für die Gewichtskraft noch mal g.' },
      { ask: 2, v: 2 * w.G1, msg: 'Die Traverse hängt auch am Seil. Ihre Gewichtskraft kommt dazu.' },
      { ask: 2, v: w.G1 + w.GT, msg: 'Es hängen zwei Träger an der Traverse.' },
      { ask: 3, v: Math.ceil(w.q), msg: 'Aufgerundet wäre der Kran überlastet. Hier immer abrunden.' },
      { ask: 3, v: Math.floor(p.F / w.G1), msg: 'Zuerst die Traverse abziehen. Sie braucht einen Teil der Hubkraft.' },
    ];
  },
  tipps: () => [
    'Alle Kräfte liegen auf einer senkrechten Linie: Gewichtskräfte nach unten, Seilkraft nach oben.',
    'm = m′ · l und F_G = m · g. Im Gleichgewicht ist F_S die Summe aller Gewichtskräfte.',
    'd) (F zulässig − F_G Traverse) : F_G Träger, dann abrunden.',
  ],
  loesung: (p) => {
    const w = w37(p);
    return [
      `Formel ohne Zahlen: ${eq(f('F_G') + " = m′ · " + l('l') + ' · g')} und ${eq(f('F_S') + ' = Σ' + f('F_G'))}`,
      `a) Tabellenbuch, IPE ${p.h}: <b>m′ = ${fmt(w.ms, 1)} kg/m</b>`,
      `b) ${eq(f('F_G') + ` = ${fmt(w.ms, 1)} kg/m · ${p.L} m · 9,81 m/s² = ${fmt(w.G1 * 1000, 0)} N = ` + f(`<b>${fmt(w.G1, 2)} kN</b>`))}`,
      `c) Traverse: ${eq(`${p.mT} kg · 9,81 m/s² = ${fmt(w.GT, 2)} kN`)}. ${eq(f('F_S') + ` = 2 · ${fmt(w.G1, 2)} kN + ${fmt(w.GT, 2)} kN = ` + f(`<b>${fmt(w.S, 2)} kN</b>`))}`,
      `d) ${eq(`(${fmt(p.F)} kN − ${fmt(w.GT, 2)} kN) : ${fmt(w.G1, 2)} kN = ${fmt(w.q, 2)}`)}, abgerundet <b>${w.n} Träger</b>`,
      'Warnung: Nie unter der schwebenden Last stehen. Beim Anheben mit Ruck wird die Seilkraft kurz grösser als in Ruhe.',
    ];
  },
  loesungsbild: () => A.traverse({ FS: 'F_S', FT: 'F_G Traverse', FG: 'F_G beide Träger' }),
});

// ---------- a38: Komponenten-Tabelle prüfen (Fehler finden) ----------
type P38 = { F: number[]; w: number[]; z: number };
const w38 = (p: P38) => {
  const x = p.F.map((F, i) => F * Math.cos(rad(p.w[i]))), y = p.F.map((F, i) => F * Math.sin(rad(p.w[i])));
  const X = x.reduce((a, b) => a + b, 0), Y = y.reduce((a, b) => a + b, 0);
  return { x, y, X, Y, Fr: Math.hypot(X, Y), al: deg(Math.atan(Math.abs(Y / X))), Xf: X - 2 * x[p.z] };
};
const vz = (v: number) => (v < 0 ? '−' : '+') + fmt(Math.abs(v), 0);
/** Der Buchstabe E (weg vom Schwerpunkt des Plans) soll im Kräfteplan neben den Pfeilen F_4 und F_r stehen, nicht darauf. */
const platzE = (p: P38) => {
  const P = [[0, 0]];
  p.F.forEach((F, i) => { const [x, y] = P[i]; P.push([x + F * Math.cos(rad(p.w[i])), y + F * Math.sin(rad(p.w[i]))]); });
  const E = P[4], dx = E[0] - P.reduce((a, q) => a + q[0], 0) / 5, dy0 = E[1] - P.reduce((a, q) => a + q[1], 0) / 5;
  const dy = Math.abs(dy0) < 0.3 * Math.hypot(dx, dy0) ? -Math.hypot(dx, dy0) : dy0;
  return [[-E[0], -E[1]], [P[3][0] - E[0], P[3][1] - E[1]]].every(([u, v]) => (dx * u + dy * v) / (Math.hypot(dx, dy) * Math.hypot(u, v)) < Math.cos(rad(50)));
};
const A38: Task = task<P38>({
  id: 'a38', karte: 'komponenten', stufe: 3, familie: 'fehler', title: 'Komponenten-Tabelle prüfen: Eine Zeile ist falsch', src: 'Kreativ · Fehler finden (Tabellenbuch S. 33, Kraftkomponenten)',
  gen: erst<P38>({ F: [500, 300, 400, 250], w: [20, 80, 140, 260], z: 2 }, () => {
    for (;;) {
      const p = { F: [pick([400, 500, 600]), pick([200, 300, 350]), pick([300, 400, 450]), pick([200, 250, 300])], w: [pick([10, 20, 35]), pick([70, 80]), pick([140, 150, 160]), pick([250, 255, 260])], z: pick([0, 2, 3]) };
      const w = w38(p);
      if (Math.abs(w.X) > 120 && Math.abs(w.Y) > 120 && Math.abs(w.Xf) > 30 && platzE(p)) return p;
    }
  }),
  text: (p) => {
    const w = w38(p);
    return `Vier Seile ziehen an einem Ring. Ein Kollege hat die Komponenten in eine Tabelle geschrieben. Die Winkel zählen ab der x-Achse (nach rechts) <b>gegen den Uhrzeigersinn</b>. Nach rechts und nach oben ist plus.${tab(['Kraft', 'F in N', 'Winkel', 'F_x in N', 'F_y in N'], p.F.map((F, i) => [`F_${i + 1}`, String(F), `${p.w[i]}°`, vz(i === p.z ? -w.x[i] : w.x[i]), vz(w.y[i])]))}In einer Zeile stimmt F_x nicht. Mach eine Skizze mit allen vier Pfeilen. a) Welche Zeile ist falsch? b) Wie gross ist F_x dort richtig (mit Vorzeichen)? c) Wie gross ist die Resultierende F_r? d) Welchen spitzen Winkel hat F_r zur x-Achse?`;
  },
  asks: (p) => {
    const w = w38(p);
    return [
      { kind: 'choice', k: 'a) falsche Zeile', opts: p.F.map((_, i) => `F_${i + 1}`), a: p.z, why: p.F.map((_, i) => (i === p.z ? undefined : `Bei ${p.w[i]}° zeigt der Pfeil nach ${w.x[i] > 0 ? 'rechts' : 'links'}. F_x ist also ${w.x[i] > 0 ? 'plus' : 'minus'}. Das stimmt in der Tabelle.`)) },
      { k: 'b) F_x richtig', unit: 'N', v: w.x[p.z], neg: true },
      { k: 'c) F_r', unit: 'N', v: w.Fr },
      { k: 'd) Winkel', unit: '°', v: w.al, tol: 0.02, d: 1 },
    ];
  },
  fehler: (p) => {
    const w = w38(p);
    return [
      { ask: 1, v: -w.x[p.z], msg: `Das ist der Wert aus der Tabelle. Bei ${p.w[p.z]}° zeigt der Pfeil auf die andere Seite.` },
      { ask: 1, v: w.y[p.z], msg: 'Das ist F_y (Sinus). F_x rechnest du mit dem Kosinus.' },
      { ask: 2, v: Math.hypot(w.Xf, w.Y), msg: 'Du hast mit der falschen Tabelle gerechnet. Zuerst F_x korrigieren.' },
      { ask: 2, v: p.F.reduce((a, b) => a + b, 0), msg: 'Die Beträge darf man nicht einfach addieren. Rechne mit ΣF_x und ΣF_y.' },
      { ask: 3, v: 90 - w.al, msg: 'Das ist der Winkel zur y-Achse. tan α = ΣF_y : ΣF_x.' },
    ];
  },
  tipps: () => [
    'Skizziere jeden Pfeil. Zeigt er nach rechts, ist F_x plus. Zeigt er nach links, ist F_x minus.',
    'F_x = F · cos α. Der Taschenrechner gibt das Vorzeichen bei Winkeln über 90° selbst richtig an.',
    'F_r = √((ΣF_x)² + (ΣF_y)²), tan α = ΣF_y : ΣF_x (ohne Vorzeichen).',
  ],
  loesung: (p) => {
    const w = w38(p);
    return [
      `Formel ohne Zahlen: ${eq(f('F_x') + ' = F · cos α')}, ${eq(f('F_y') + ' = F · sin α')}, ${eq(r('F_r') + ` = √((Σ${f('F_x')})² + (Σ${f('F_y')})²)`)}`,
      `a) <b>F_${p.z + 1}</b> zeigt bei ${p.w[p.z]}° nach ${w.x[p.z] > 0 ? 'rechts' : 'links'}. F_x muss ${w.x[p.z] > 0 ? 'plus' : 'minus'} sein.`,
      `b) ${eq(f('F_x') + ` = ${p.F[p.z]} N · cos ${p.w[p.z]}° = ` + f(`<b>${vz(w.x[p.z])} N</b>`))}`,
      `c) ${eq(`Σ${f('F_x')} = ${vz(w.X)} N`)}, ${eq(`Σ${f('F_y')} = ${vz(w.Y)} N`)}, ${eq(r('F_r') + ` = √(${fmt(Math.abs(w.X), 0)}² + ${fmt(Math.abs(w.Y), 0)}²) N = ` + r(`<b>${fmt(w.Fr, 0)} N</b>`))}`,
      `d) ${eq(`tan α = ${fmt(Math.abs(w.Y), 0)} : ${fmt(Math.abs(w.X), 0)}`)}, <b>α = ${fmt(w.al, 1)}°</b>. F_r zeigt nach ${w.X > 0 ? 'rechts' : 'links'} ${w.Y > 0 ? 'oben' : 'unten'}.`,
      'Merke: Zuerst skizzieren, dann rechnen. Die Skizze zeigt jedes falsche Vorzeichen sofort.',
    ];
  },
  loesungsbild: (p) => kraefteplan(p.F.map((F, i) => ({ F, a: p.w[i], lab: `F_${i + 1}` })), { h: 380, titel: 'Kräfteplan mit den richtigen Richtungen' }),
});

// ---------- a39: Kennlinie F_r über dem Winkel, Teilkräfte zurückrechnen (15/13) ----------
type P39 = { F1: number; F2: number };
const A39: Task = task<P39>({
  id: 'a39', karte: 'winkel', stufe: 2, familie: 'umgekehrt', title: 'Kennlinie lesen: Welche zwei Kräfte stecken dahinter?', src: `${AP}15/13`,
  gen: erst<P39>({ F1: 50, F2: 30 }, () => { const [F1, F2] = pick([[60, 20], [70, 40], [60, 40], [50, 20], [80, 50], [70, 30]]); return { F1, F2 }; }),
  draw: (p) => A.winkelKurve(p),
  loesungsbild: (p) => A.winkelKurve(p, true),
  text: () => 'Im Labor ziehen zwei Kräfte F_1 und F_2 am gleichen Punkt. Man ändert nur den Winkel γ zwischen ihnen und misst die Resultierende F_r. Die Beträge von F_1 und F_2 bleiben gleich, stehen aber nicht im Protokoll. F_1 ist die grössere Kraft. a) Lies F_r bei γ = 0° ab. b) Lies F_r bei γ = 180° ab. c) Wie gross ist F_1? d) Wie gross ist F_2? e) Rechne F_r bei γ = 90° aus und vergleiche mit der Kennlinie.',
  asks: (p) => [
    { k: 'a) F_r bei 0°', unit: 'N', v: p.F1 + p.F2, tol: 0.03 },
    { k: 'b) F_r bei 180°', unit: 'N', v: p.F1 - p.F2, tol: 0.06 },
    { k: 'c) F_1', unit: 'N', v: p.F1, tol: 0.03 },
    { k: 'd) F_2', unit: 'N', v: p.F2, tol: 0.05 },
    { k: 'e) F_r bei 90°', unit: 'N', v: Math.hypot(p.F1, p.F2), tol: 0.03, d: 1 },
  ],
  fehler: (p) => [
    { ask: 2, v: p.F1 + p.F2, msg: 'Das ist die Summe beider Kräfte. Bei 0° ziehen beide in die gleiche Richtung.' },
    { ask: 2, v: p.F2, msg: 'F_1 ist die grössere Kraft. Du hast F_1 und F_2 vertauscht.' },
    { ask: 3, v: p.F1, msg: 'F_2 ist die kleinere Kraft. Du hast F_1 und F_2 vertauscht.' },
    { ask: 4, v: p.F1 + p.F2, msg: 'Bei 90° darfst du nicht addieren. Nimm Pythagoras.' },
    { ask: 4, v: p.F1, msg: 'Bei 90° trägt auch F_2 bei. F_r ist die längste Seite im rechtwinkligen Dreieck.' },
  ],
  tipps: () => [
    'γ = 0° heisst: gleiche Richtung. γ = 180° heisst: genau gegeneinander.',
    'Bei 0° gilt F_1 + F_2, bei 180° gilt F_1 − F_2. Zähle die zwei abgelesenen Werte zusammen: F_2 fällt weg.',
    'F_1 = (Wert bei 0° + Wert bei 180°) : 2. Bei 90° gilt Pythagoras.',
  ],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq(f('F_1') + ' = (' + r('F_r(0°)') + ' + ' + r('F_r(180°)') + ') : 2')}`,
    `a) Abgelesen bei 0°: <b>${p.F1 + p.F2} N</b> (= F_1 + F_2)`,
    `b) Abgelesen bei 180°: <b>${p.F1 - p.F2} N</b> (= F_1 − F_2)`,
    `c) ${eq(f('F_1') + ` = (${p.F1 + p.F2} N + ${p.F1 - p.F2} N) : 2 = ` + f(`<b>${p.F1} N</b>`))}`,
    `d) ${eq(f('F_2') + ` = ${p.F1 + p.F2} N − ${p.F1} N = ` + f(`<b>${p.F2} N</b>`))}`,
    `e) ${eq(r('F_r') + ` = √(${p.F1}² + ${p.F2}²) N = ` + r(`<b>${fmt(Math.hypot(p.F1, p.F2), 1)} N</b>`))}. Das passt zur Kennlinie bei 90°.`,
    'Merke: Zwei Kräfte geben je nach Winkel jeden Wert zwischen F_1 − F_2 und F_1 + F_2.',
  ],
});

export const ABWECHSLUNG: Task[] = sauber([A36, A37, A38, A39]);
