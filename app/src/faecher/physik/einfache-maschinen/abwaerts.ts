// Schiefe Ebene abwärts mit Reibung: Zugkraft, Bremskraft, Grenzwinkel (Niveau-Check N11, 21.12.2026).
// Basis: Tabellenbuch Metall S. 34–38 (F_G = m · g, g = 9,81 m/s², F_R = μ · F_N, F_N = F_G · cos α, F_H = F_G · sin α).
// Aufgabenlogik nach Arbeitsbuch Physik 2018, Kap. 2.6.2 (S. 52–53): Abwärtsbewegung mit v = konst.,
// F_Z = F_G · (μ · cos α − sin α), Bremskraft F_B = F_G · (sin α − μ · cos α), Grenzfall F_Z = 0 → tan α = μ.
// Bildreferenz: K0504 (Abwärtsbewegung). Eigene Situationen, Werte beim ersten Aufruf = Buchwerte (zum Prüfen).
import { task, type Task } from '../../../core/types';
import { eq, f } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { buch, ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const AP = 'nach Arbeitsbuch Physik ';
/** Hangabtrieb, Reibkraft (beide in der Einheit von FG). */
const teile = (FG: number, al: number, mu: number) => ({ FH: FG * Math.sin(rad(al)), FR: mu * FG * Math.cos(rad(al)) });

// ---------- m44: Kiste am Seil die Rampe hinunterziehen (Bild) ----------
type P44 = { FG: number; al: number; mu: number };
const M44: Task = task({
  id: 'm44', karte: 'ebene', stufe: 2, familie: 'rechnen', title: 'Kiste die Rampe hinunterziehen', src: `${AP}52/3–4 (Abwärtsbewegung)`,
  gen: buch<P44>({ FG: 500, al: 20, mu: 0.5 }, () => {
    const al = pick([12, 15, 18, 20]), mu = pick([0.4, 0.45, 0.5, 0.55].filter((m) => m > Math.tan(rad(al)) + 0.08));
    return { FG: pick([400, 600, 800, 1200, 1500]), al, mu };
  }),
  draw: (p) => B.abwaerts({ al: p.al }, { FG: `F_G = ${p.FG} N`, FZ: 'F_Z = ?', FR: 'F_R', v: 'v = konst.', al: `α = ${p.al}°`, mu: `μ = ${fmt(p.mu, 2)}` }),
  text: (p) => `Eine Holzkiste (F_G = ${p.FG} N) liegt auf zwei Stahlschienen. Sie soll gleichmässig (v = konst.) eine Rampe mit α = ${p.al}° <b>hinunter</b> gezogen werden. Ohne Zug bleibt sie liegen. Die Gleitreibungszahl ist μ = ${fmt(p.mu, 2)} (Wert der Aufgabe). Berechne a) die Hangabtriebskraft F_H, b) die Reibkraft F_R und c) die nötige Zugkraft F_Z am Seil.`,
  asks: (p) => {
    const { FH, FR } = teile(p.FG, p.al, p.mu);
    return [
      { k: 'a) F_H', unit: 'N', v: FH },
      { k: 'b) F_R', unit: 'N', v: FR },
      { k: 'c) F_Z', unit: 'N', v: FR - FH },
    ];
  },
  fehler: (p) => {
    const { FH, FR } = teile(p.FG, p.al, p.mu);
    return [
      { ask: 1, v: p.mu * p.FG, msg: 'Auf der Schräge drückt nicht F_G, sondern F_N = F_G · cos α auf die Schienen.' },
      { ask: 2, v: FR + FH, msg: 'Das ist die Formel für hinauf. Abwärts hilft F_H mit: F_Z = F_R − F_H.' },
      { ask: 2, v: FR, msg: 'F_H zieht die Kiste schon hinunter. Du musst nur noch den Rest ziehen: F_Z = F_R − F_H.' },
    ];
  },
  tipps: () => [
    'Zeichne die Kräfte in Bewegungsrichtung: F_H und F_Z zeigen hangabwärts, F_R zeigt hangaufwärts (gegen v).',
    'v = konst. heisst: Die Kräfte heben sich auf. F_Z + F_H = F_R.',
    'F_Z = F_R − F_H = F_G · (μ · cos α − sin α)',
  ],
  loesung: (p) => {
    const { FH, FR } = teile(p.FG, p.al, p.mu), FN = p.FG * Math.cos(rad(p.al));
    return [
      `Formel ohne Zahlen: ${eq(f('F_Z') + ' = ' + f('F_R') + ' − ' + f('F_H') + ' = ' + f('F_G') + ' · (μ · cos α − sin α)')}`,
      `a) ${eq(f('F_H') + ' = ' + f('F_G') + ' · sin α = ' + p.FG + ' N · sin ' + p.al + '° = ' + f(fmt(FH, 1) + ' N'))}`,
      `b) ${eq(f('F_N') + ' = ' + p.FG + ' N · cos ' + p.al + '° = ' + fmt(FN, 1) + ' N')}, ${eq(f('F_R') + ' = μ · ' + f('F_N') + ' = ' + fmt(p.mu, 2) + ' · ' + fmt(FN, 1) + ' N = ' + f(fmt(FR, 1) + ' N'))}`,
      `c) ${eq(f('F_Z') + ' = ' + fmt(FR, 1) + ' N − ' + fmt(FH, 1) + ' N = ' + f(fmt(FR - FH, 1) + ' N'))}`,
      'Kontrolle: Abwärts hilft die Hangabtriebskraft mit. Darum braucht es viel weniger Kraft als hinauf (F_R + F_H).',
    ];
  },
});

// ---------- m45: Bremskraft bergab, nur Text (Skizze selbst machen) ----------
type P45 = { was: number; FG: number; al: number; mu: number; o: number[][] };
const FAHRZEUG = ['Ein Lastwagen', 'Eine Strassenbahn', 'Ein Lieferwagen mit Anhänger'];
const M45: Task = task({
  id: 'm45', karte: 'ebene', stufe: 2, familie: 'rechnen', title: 'Bremskraft bergab (ohne Bild)', src: `${AP}52/9–10`,
  gen: buch<P45>({ was: 0, FG: 45, al: 2.5, mu: 0.03, o: ord(4) }, () => {
    const al = pick([2, 2.5, 3, 4, 5]), mu = pick([0.01, 0.015, 0.02, 0.025, 0.03].filter((m) => m < Math.tan(rad(al)) - 0.005));
    return { was: pick([0, 1, 2]), FG: pick([30, 45, 60, 120, 300]), al, mu, o: ord(4) };
  }),
  text: (p) => `${FAHRZEUG[p.was]} (F_G = ${p.FG} kN) fährt mit gleichbleibender Geschwindigkeit eine Strasse mit α = ${fmt(p.al, 1)}° hinunter. Die Fahrwiderstandszahl ist μ = ${fmt(p.mu, 3)}. Skizziere zuerst die Ebene mit F_G, F_H, F_R und der Bremskraft F_B. Berechne a) F_H in N, b) den Fahrwiderstand F_R in N und c) die nötige Bremskraft F_B in N. d) Was passiert ohne Bremse?`,
  asks: (p) => {
    const { FH, FR } = teile(p.FG * 1000, p.al, p.mu);
    return [
      { k: 'a) F_H', unit: 'N', v: FH },
      { k: 'b) F_R', unit: 'N', v: FR },
      { k: 'c) F_B', unit: 'N', v: FH - FR },
      W('d) Ohne Bremse …', p.o[0], 'wird das Fahrzeug immer schneller', [
        ['bleibt die Geschwindigkeit gleich', 'Gleich bleibt v nur, wenn sich die Kräfte aufheben. Ohne F_B ist F_H grösser als F_R.'],
        ['wird das Fahrzeug langsamer', 'Langsamer würde es nur, wenn F_R grösser als F_H wäre. Hier ist es umgekehrt.'],
        ['bleibt das Fahrzeug stehen', 'Es rollt ja schon. F_H ist grösser als F_R, also beschleunigt es.'],
      ]),
    ];
  },
  fehler: (p) => {
    const { FH, FR } = teile(p.FG * 1000, p.al, p.mu);
    return [
      { ask: 0, v: (FH / 1000), msg: 'F_G in kN eingesetzt. Gefragt ist N: 1 kN = 1000 N.' },
      { ask: 2, v: FH + FR, msg: 'Der Fahrwiderstand bremst schon mit. Die Bremse muss nur den Rest halten: F_B = F_H − F_R.' },
      { ask: 2, v: FR - FH, msg: 'Vorzeichen: F_H ist hier grösser als F_R. F_B = F_H − F_R ist positiv.' },
    ];
  },
  tipps: () => [
    'Skizze: Das Fahrzeug fährt hangabwärts. F_H zeigt hangabwärts, F_R und F_B zeigen hangaufwärts.',
    'v = konst.: F_B + F_R = F_H.',
    'F_B = F_G · (sin α − μ · cos α), F_G in N einsetzen.',
  ],
  loesung: (p) => {
    const G = p.FG * 1000, { FH, FR } = teile(G, p.al, p.mu);
    return [
      `Formel ohne Zahlen: ${eq(f('F_B') + ' = ' + f('F_H') + ' − ' + f('F_R') + ' = ' + f('F_G') + ' · (sin α − μ · cos α)')}`,
      `${eq(f('F_G') + ' = ' + p.FG + ' kN = ' + fmt(G, 0) + ' N')}`,
      `a) ${eq(f('F_H') + ' = ' + fmt(G, 0) + ' N · sin ' + fmt(p.al, 1) + '° = ' + f(fmt(FH, 0) + ' N'))}`,
      `b) ${eq(f('F_R') + ' = μ · ' + f('F_G') + ' · cos α = ' + fmt(p.mu, 3) + ' · ' + fmt(G, 0) + ' N · cos ' + fmt(p.al, 1) + '° = ' + f(fmt(FR, 0) + ' N'))}`,
      `c) ${eq(f('F_B') + ' = ' + fmt(FH, 0) + ' N − ' + fmt(FR, 0) + ' N = ' + f(fmt(FH - FR, 0) + ' N'))}`,
      'd) Ohne Bremse ist F_H grösser als F_R. Die Kraft hangabwärts überwiegt: Das Fahrzeug wird immer schneller.',
    ];
  },
  loesungsbild: (p) => B.abwaerts({ al: p.al }, { FG: 'F_G', FB: 'F_B', FR: 'F_R', FH: 'F_H', v: 'v = konst.', al: `α = ${fmt(p.al, 1)}°` }),
});

// ---------- m46: Fehler finden (Aufwärts-Formel für abwärts) + Grenzwinkel tan α = μ ----------
type P46 = { FG: number; al: number; mu: number; o: number[][] };
const M46: Task = task({
  id: 'm46', karte: 'ebene', stufe: 2, familie: 'fehler', title: 'Fehler finden: Bremskraft am Hang', src: `${AP}52/7, 53/13–15 (Grenzfall F = 0)`,
  gen: buch<P46>({ FG: 12, al: 6, mu: 0.03, o: ord(4) }, () => ({ FG: pick([9, 12, 15, 18]), al: pick([4, 5, 6, 7, 8]), mu: pick([0.02, 0.025, 0.03, 0.04]), o: ord(4) })),
  draw: (p) => B.abwaerts({ al: p.al }, { FG: `F_G = ${p.FG} kN`, FB: 'F_B = ?', FR: 'F_R', v: 'v = konst.', al: `α = ${p.al}°`, mu: `μ = ${fmt(p.mu, 3)}` }),
  text: (p) => {
    const G = p.FG * 1000, falsch = G * (p.mu * Math.cos(rad(p.al)) + Math.sin(rad(p.al)));
    return `Ein Auto (F_G = ${p.FG} kN) soll gleichmässig eine Strasse mit α = ${p.al}° hinunterfahren. Fahrwiderstandszahl μ = ${fmt(p.mu, 3)}. Noah rechnet die Bremskraft:<br>Zeile 1: F_B = F_G · (μ · cos α + sin α)<br>Zeile 2: F_B = ${fmt(G, 0)} N · (${fmt(p.mu, 3)} · ${fmt(Math.cos(rad(p.al)), 4)} + ${fmt(Math.sin(rad(p.al)), 4)})<br>Zeile 3: F_B = ${fmt(falsch, 0)} N<br>a) Was ist falsch? b) Wie gross ist die richtige Bremskraft? c) Bei welchem Neigungswinkel rollt das Auto im Leerlauf gerade gleichmässig (F_B = 0)?`;
  },
  asks: (p) => {
    const G = p.FG * 1000, { FH, FR } = teile(G, p.al, p.mu);
    return [
      W('a) Fehler', p.o[0], 'Zeile 1: Er nimmt die Formel für hinauf.', [
        ['Zeile 1: sin und cos sind vertauscht.', 'F_H = F_G · sin α und F_R = μ · F_G · cos α stimmen so. Falsch ist das Pluszeichen.'],
        ['Zeile 2: F_G muss in kN bleiben.', `${p.FG} kN = ${fmt(G, 0)} N ist richtig umgerechnet.`],
        ['Zeile 3: Er hat falsch gerundet.', 'Die Rechnung in Zeile 3 stimmt. Der Fehler steckt schon in der Formel.'],
      ]),
      { k: 'b) F_B', unit: 'N', v: FH - FR },
      { k: 'c) α', unit: '°', v: deg(Math.atan(p.mu)), d: 2 },
    ];
  },
  fehler: (p) => {
    const G = p.FG * 1000, { FH, FR } = teile(G, p.al, p.mu);
    return [
      { ask: 1, v: FH + FR, msg: 'Das ist Noahs Wert. Abwärts bremst die Reibung mit: F_B = F_H − F_R.' },
      { ask: 2, v: p.mu, msg: 'μ ist kein Winkel. Bei F_B = 0 gilt sin α = μ · cos α, also tan α = μ. Dann α = arctan μ.' },
    ];
  },
  tipps: () => [
    'Welche Kräfte zeigen beim Hinunterfahren in welche Richtung? F_H hangabwärts, F_R hangaufwärts.',
    'Abwärts: F_B = F_H − F_R = F_G · (sin α − μ · cos α).',
    'F_B = 0: sin α = μ · cos α → tan α = μ → α = arctan μ.',
  ],
  loesung: (p) => {
    const G = p.FG * 1000, { FH, FR } = teile(G, p.al, p.mu), a0 = deg(Math.atan(p.mu));
    return [
      `Formel ohne Zahlen: ${eq(f('F_B') + ' = ' + f('F_G') + ' · (sin α − μ · cos α)')}, Grenzfall ${eq('tan α = μ')}`,
      'a) Zeile 1 ist die Formel für die Aufwärtsbewegung. Abwärts hilft F_H mit, F_R bremst mit. Darum Minus.',
      `b) ${eq(f('F_H') + ' = ' + fmt(G, 0) + ' N · sin ' + p.al + '° = ' + fmt(FH, 0) + ' N')}, ${eq(f('F_R') + ' = ' + fmt(p.mu, 3) + ' · ' + fmt(G, 0) + ' N · cos ' + p.al + '° = ' + fmt(FR, 0) + ' N')}`,
      `${eq(f('F_B') + ' = ' + fmt(FH, 0) + ' N − ' + fmt(FR, 0) + ' N = ' + f(fmt(FH - FR, 0) + ' N'))}`,
      `c) ${eq('0 = ' + f('F_G') + ' · (sin α − μ · cos α)')} → ${eq('tan α = μ = ' + fmt(p.mu, 3))} → ${eq('α = ' + fmt(a0, 2) + '°')}`,
      'Merke: Bei diesem Winkel heben sich F_H und F_R genau auf (Reibwinkel). Steiler: Das Auto wird schneller. Flacher: Es bleibt stehen.',
    ];
  },
});

export const AUFGABEN_ABWAERTS: Task[] = sauber([M44, M45, M46]);
