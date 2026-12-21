// Arbeit mit schräger Kraft und Energiesatz mit Reibverlust (Niveau-Check N11, 21.12.2026).
// Basis: Tabellenbuch Metall S. 35 (W = F · s, F = Kraft in Wegrichtung; Reibungsarbeit W = μ · F_N · s),
// S. 36 (W_p = m · g · h, W_k = m · v² : 2), S. 38 (Reibungszahlen: Stahl/Stahl Gleitreibung trocken 0,15), g = 9,81 m/s².
// Aufgabenlogik nach Arbeitsbuch Physik 2018: 42/4 (Schlepplift, F_s = F · cos α), 94/17 (Schlitten: Energiedifferenz
// = Reibarbeit → μ), 94/18 (Puck), 94/20 (Gleiten auf schiefer Ebene, dann waagrecht, rot).
// Bildreferenzen: K0488 (Schlepplift), K0606 (Schlittenbahn). Eigene Situationen, erster Aufruf = Buchwerte (zum Prüfen).
import { task, type Task } from '../../../core/types';
import { eq, f, l, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { buch, ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';

const g = 9.81;
const rad = (d: number) => (d * Math.PI) / 180;
const AP = 'nach Arbeitsbuch Physik ';

// ---------- as1: Rollwagen mit schräger Deichsel (Bild, vorwärts) ----------
type PS1 = { F: number; al: number; s: number; o: number[][] };
const AS1: Task = task({
  id: 'as1', karte: 'arbeit', stufe: 2, familie: 'rechnen', title: 'Arbeit mit schräger Kraft: Rollwagen', src: `${AP}42/4 (eigene Situation)`,
  gen: buch<PS1>({ F: 250, al: 30, s: 40, o: ord(4) }, () => ({ F: pick([150, 200, 250, 300, 400]), al: pick([20, 25, 30, 35, 40, 45]), s: pick([15, 25, 40, 60, 80]), o: ord(4) })),
  draw: (p) => B.deichsel({ al: p.al }, { F: `F = ${p.F} N`, Fs: 'F_s = ?', s: `s = ${p.s} m`, al: `α = ${p.al}°` }),
  text: (p) => `Ein Lagerist zieht einen Rollwagen an der Deichsel ${p.s} m weit durch die Halle. In der Deichsel wirkt die Zugkraft F = ${p.F} N, schräg unter α = ${p.al}° zum Boden. Berechne a) die Kraft in Wegrichtung F_s und b) die verrichtete Arbeit W in kJ. c) Welche Teilkraft verrichtet keine Arbeit?`,
  asks: (p) => {
    const Fs = p.F * Math.cos(rad(p.al));
    return [
      { k: 'a) F_s', unit: 'N', v: Fs },
      { k: 'b) W', unit: 'kJ', v: (Fs * p.s) / 1000, d: 2 },
      W('c) Keine Arbeit verrichtet …', p.o[0], 'die Teilkraft senkrecht zum Weg', [
        ['die Teilkraft in Wegrichtung', 'F_s zeigt in Wegrichtung. Nur sie verrichtet Arbeit.'],
        ['die ganze Zugkraft F', 'F verrichtet Arbeit, aber nur mit ihrem Anteil F_s = F · cos α.'],
        ['die Reibkraft am Rad', 'Die Reibkraft bremst und kostet Arbeit. Gefragt ist die Teilkraft, die gar nichts beiträgt.'],
      ]),
    ];
  },
  fehler: (p) => {
    const Fs = p.F * Math.cos(rad(p.al));
    return [
      { ask: 0, v: p.F * Math.sin(rad(p.al)), msg: 'sin gibt die Teilkraft senkrecht zum Boden. In Wegrichtung (anliegend am Winkel) gilt cos α.' },
      { ask: 1, v: (p.F * p.s) / 1000, msg: 'Nur die Kraft in Wegrichtung zählt: W = F_s · s = F · cos α · s.' },
      { ask: 1, v: Fs * p.s, msg: 'Das ist J. Gefragt ist kJ: durch 1000 teilen.' },
    ];
  },
  tipps: () => [
    'Zerlege die Zugkraft: eine Teilkraft in Wegrichtung (waagrecht), eine senkrecht dazu.',
    'F_s liegt am Winkel α an: F_s = F · cos α.',
    'W = F_s · s, dann J : 1000 = kJ.',
  ],
  loesung: (p) => {
    const Fs = p.F * Math.cos(rad(p.al));
    return [
      `Formel ohne Zahlen: ${eq(w('W') + ' = ' + f('F_s') + ' · ' + l('s') + ' = ' + f('F') + ' · cos α · ' + l('s'))}`,
      `a) ${eq(f('F_s') + ' = ' + p.F + ' N · cos ' + p.al + '° = ' + f(fmt(Fs, 1) + ' N'))}`,
      `b) ${eq(w('W') + ' = ' + fmt(Fs, 1) + ' N · ' + p.s + ' m = ' + fmt(Fs * p.s, 0) + ' J = ' + w(fmt((Fs * p.s) / 1000, 2) + ' kJ'))}`,
      'c) Die Teilkraft senkrecht zum Weg (F · sin α) hebt die Deichsel nur an. In ihrer Richtung bewegt sich der Wagen nicht: keine Arbeit.',
    ];
  },
});

// ---------- as2: umgekehrt, aus Arbeit in kW·s die Seilkraft (nur Text) ----------
type PS2 = { W: number; s: number; al: number };
const AS2: Task = task({
  id: 'as2', karte: 'arbeit', stufe: 2, familie: 'umgekehrt', title: 'Schlepplift: Seilkraft aus der Arbeit (ohne Bild)', src: `${AP}42/4`,
  gen: buch<PS2>({ W: 77, s: 550, al: 45 }, () => {
    const s = pick([400, 550, 600, 800, 1000]), Fs = pick([120, 140, 160, 180, 200]);
    return { W: (Fs * s) / 1000, s, al: pick([30, 35, 40, 45]) };
  }),
  text: (p) => `Ein Schlepplift zieht eine Skifahrerin ${p.s} m weit den Hang hinauf. Der Antrieb verrichtet an ihr die Arbeit W = ${fmt(p.W, 1)} kW·s. Das Zugseil am Bügel steht unter α = ${p.al}° zur Fahrtrichtung. Skizziere die Zugkraft F und ihre Teilkraft F_s in Wegrichtung. Berechne a) die Kraft in Wegrichtung F_s und b) die Kraft F im Zugseil.`,
  asks: (p) => {
    const Fs = (p.W * 1000) / p.s;
    return [
      { k: 'a) F_s', unit: 'N', v: Fs },
      { k: 'b) F', unit: 'N', v: Fs / Math.cos(rad(p.al)) },
    ];
  },
  fehler: (p) => {
    const Fs = (p.W * 1000) / p.s;
    return [
      { ask: 0, v: p.W / p.s, msg: '1 kW·s = 1000 W·s = 1000 J = 1000 N·m. Zuerst in N·m umrechnen.' },
      { ask: 1, v: Fs * Math.cos(rad(p.al)), msg: 'Umgekehrt: F_s = F · cos α, also F = F_s : cos α. Die Seilkraft ist grösser als F_s.' },
      { ask: 1, v: Fs / Math.sin(rad(p.al)), msg: 'α liegt zwischen Seil und Weg. F_s ist die anliegende Seite: cos, nicht sin.' },
    ];
  },
  tipps: () => [
    'Einheit zuerst: 1 kW·s = 1000 J = 1000 N·m.',
    'W = F_s · s → F_s = W : s.',
    'F_s = F · cos α → F = F_s : cos α.',
  ],
  loesung: (p) => {
    const Fs = (p.W * 1000) / p.s, F = Fs / Math.cos(rad(p.al));
    return [
      `Formel ohne Zahlen: ${eq(f('F_s') + ' = ' + w('W') + ' : ' + l('s'))}, ${eq(f('F') + ' = ' + f('F_s') + ' : cos α')}`,
      `${eq(w('W') + ' = ' + fmt(p.W, 1) + ' kW·s = ' + fmt(p.W * 1000, 0) + ' N·m')}`,
      `a) ${eq(f('F_s') + ' = ' + fmt(p.W * 1000, 0) + ' N·m : ' + p.s + ' m = ' + f(fmt(Fs, 1) + ' N'))}`,
      `b) ${eq(f('F') + ' = ' + fmt(Fs, 1) + ' N : cos ' + p.al + '° = ' + f(fmt(F, 1) + ' N'))}`,
      'Kontrolle: Die Seilkraft ist immer grösser als ihre Teilkraft in Wegrichtung (cos α < 1).',
    ];
  },
});

// ---------- as3: Energiesatz mit Reibverlust auf der Rutsche (Bild) ----------
type PS3 = { m: number; h: number; al: number; v: number };
const sOf = (p: { h: number; al: number }) => p.h / Math.sin(rad(p.al));
const AS3: Task = task({
  id: 'as3', karte: 'erhaltung', stufe: 3, familie: 'kette', title: 'Energiesatz mit Reibung: Kiste auf der Rutsche', src: `${AP}94/17 (g = 9,81 m/s²)`,
  gen: buch<PS3>({ m: 50, h: 5, al: 30, v: 5 }, () => {
    const h = pick([2, 2.5, 3, 4, 5]), al = pick([25, 30, 35]), m = pick([20, 30, 40, 50, 60]);
    // Gemessene Geschwindigkeit: 30–75 % der Fallgeschwindigkeit ohne Reibung, auf 0,1 m/s gerundet
    const v = Math.round(Math.sqrt(2 * g * h) * pick([0.45, 0.55, 0.65]) * 10) / 10;
    return { m, h, al, v };
  }),
  draw: (p) => B.rutsche({ al: p.al }, { h: `h = ${fmt(p.h, 1)} m`, al: `α = ${p.al}°`, m: `m = ${p.m} kg`, v: `v = ${fmt(p.v, 1)} m/s` }),
  text: (p) => `Eine Holzkiste (m = ${p.m} kg) rutscht aus der Ruhe (Punkt B) eine Rutsche hinab. Höhe h = ${fmt(p.h, 1)} m, Neigung α = ${p.al}°. Unten (Punkt A) wird v = ${fmt(p.v, 1)} m/s gemessen. Ohne Reibung wäre sie schneller. Berechne a) die Lageenergie W_p oben, b) die Bewegungsenergie W_k unten, c) die Reibarbeit W_R, d) die Reibkraft F_R und e) die Gleitreibungszahl μ. (g = 9,81 m/s²)`,
  asks: (p) => {
    const Wp = p.m * g * p.h, Wk = (p.m * p.v ** 2) / 2, WR = Wp - Wk, s = sOf(p), FR = WR / s;
    return [
      { k: 'a) W_p', unit: 'J', v: Wp },
      { k: 'b) W_k', unit: 'J', v: Wk },
      { k: 'c) W_R', unit: 'J', v: WR },
      { k: 'd) F_R', unit: 'N', v: FR },
      { k: 'e) μ', unit: '', v: FR / (p.m * g * Math.cos(rad(p.al))), d: 3 },
    ];
  },
  fehler: (p) => {
    const Wp = p.m * g * p.h, Wk = (p.m * p.v ** 2) / 2, WR = Wp - Wk, s = sOf(p), FR = WR / s;
    return [
      { ask: 1, v: p.m * p.v ** 2, msg: 'W_k = m · v² : 2. Das «: 2» fehlt.' },
      { ask: 2, v: Wp, msg: 'Nicht die ganze Lageenergie geht verloren. Unten ist noch W_k da: W_R = W_p − W_k.' },
      { ask: 3, v: WR / p.h, msg: 'Die Reibkraft wirkt entlang der Rutsche. Weg s = h : sin α, nicht h.' },
      { ask: 4, v: FR / (p.m * g), msg: 'Auf der Schräge ist F_N = F_G · cos α, nicht F_G.' },
    ];
  },
  tipps: () => [
    'Energiesatz mit Reibung: Energie oben = Energie unten + Reibarbeit. W_p = W_k + W_R.',
    'W_R = F_R · s mit der Rutschenlänge s = h : sin α.',
    'μ = F_R : F_N mit F_N = m · g · cos α.',
  ],
  loesung: (p) => {
    const Wp = p.m * g * p.h, Wk = (p.m * p.v ** 2) / 2, WR = Wp - Wk, s = sOf(p), FR = WR / s, FN = p.m * g * Math.cos(rad(p.al));
    return [
      `Formel ohne Zahlen: ${eq(w('W_p') + ' = ' + w('W_k') + ' + ' + w('W_R'))}, ${eq(w('W_R') + ' = ' + f('F_R') + ' · ' + l('s'))}, ${eq('μ = ' + f('F_R') + ' : ' + f('F_N'))}`,
      `a) ${eq(w('W_p') + ' = m · g · h = ' + p.m + ' kg · 9,81 m/s² · ' + fmt(p.h, 1) + ' m = ' + w(fmt(Wp, 0) + ' J'))}`,
      `b) ${eq(w('W_k') + ' = m · v² : 2 = ' + p.m + ' kg · (' + fmt(p.v, 1) + ' m/s)² : 2 = ' + w(fmt(Wk, 0) + ' J'))}`,
      `c) ${eq(w('W_R') + ' = ' + fmt(Wp, 0) + ' J − ' + fmt(Wk, 0) + ' J = ' + w(fmt(WR, 0) + ' J'))}`,
      `d) ${eq(l('s') + ' = h : sin α = ' + fmt(p.h, 1) + ' m : sin ' + p.al + '° = ' + l(fmt(s, 2) + ' m'))}, ${eq(f('F_R') + ' = ' + fmt(WR, 0) + ' J : ' + fmt(s, 2) + ' m = ' + f(fmt(FR, 1) + ' N'))}`,
      `e) ${eq(f('F_N') + ' = ' + p.m + ' kg · 9,81 m/s² · cos ' + p.al + '° = ' + fmt(FN, 1) + ' N')}, ${eq('μ = ' + fmt(FR, 1) + ' N : ' + fmt(FN, 1) + ' N = ' + fmt(FR / FN, 3))}`,
      'Die «verlorene» Energie ist nicht weg: Die Reibung hat sie in Wärme umgewandelt.',
    ];
  },
});

// ---------- as4: rote Kombi-Aufgabe, schiefe Ebene + waagrechte Gleitstrecke, μ aus dem TB (nur Text) ----------
type PS4 = { m: number; l: number; al: number };
const MU_ST = 0.15; // Tabellenbuch Metall S. 38: Stahl/Stahl, Gleitreibung trocken
const vUnten = (p: PS4) => Math.sqrt(2 * g * p.l * (Math.sin(rad(p.al)) - MU_ST * Math.cos(rad(p.al))));
const AS4: Task = task({
  id: 'as4', karte: 'erhaltung', stufe: 3, familie: 'kette', knobel: true, title: 'Werkstück rutscht und gleitet aus (ohne Bild)', src: `${AP}94/20 (Werte aus dem Tabellenbuch, g = 9,81 m/s²)`,
  gen: buch<PS4>({ m: 2.4, l: 1, al: 35 }, () => ({ m: pick([0.8, 1.5, 2.4, 3.2, 5]), l: pick([0.6, 0.8, 1, 1.2, 1.5]), al: pick([25, 30, 35, 40]) })),
  text: (p) => `Ein Stahl-Werkstück (m = ${fmt(p.m, 1)} kg) rutscht aus der Ruhe eine Blechrutsche aus Stahl hinab: Länge l = ${fmt(p.l, 1)} m, Neigung α = ${p.al}°. Unten gleitet es auf einem waagrechten Stahlblech weiter, bis es stehen bleibt. Beide Flächen sind trocken. Die Gleitreibungszahl holst du aus dem Tabellenbuch. Skizziere den Weg. Berechne a) die Geschwindigkeit v am Ende der Rutsche, b) die Gleitstrecke s auf dem waagrechten Blech und c) die gesamte Reibarbeit vom Start bis zum Stillstand. (g = 9,81 m/s²)`,
  asks: (p) => {
    const v = vUnten(p);
    return [
      { k: 'a) v', unit: 'm/s', v, d: 2 },
      { k: 'b) s', unit: 'm', v: (v * v) / (2 * MU_ST * g), d: 2 },
      { k: 'c) W_R gesamt', unit: 'J', v: p.m * g * p.l * Math.sin(rad(p.al)), d: 2 },
    ];
  },
  fehler: (p) => {
    const v = vUnten(p), v0 = Math.sqrt(2 * g * p.l * Math.sin(rad(p.al)));
    return [
      { ask: 0, v: v0, msg: 'Das wäre ohne Reibung. Auf der Rutsche geht W_R1 = μ · m · g · cos α · l verloren.' },
      { ask: 0, v: Math.sqrt(2 * g * p.l * (Math.sin(rad(p.al)) - MU_ST)), msg: 'Auf der Schräge drückt nur F_N = F_G · cos α. Das cos α fehlt.' },
      { ask: 1, v: (v * v) / (2 * MU_ST * g * Math.cos(rad(p.al))), msg: 'Auf dem waagrechten Blech ist F_N = F_G (kein cos α mehr).' },
      { ask: 2, v: (p.m * v * v) / 2, msg: 'Das ist nur die Reibarbeit auf dem waagrechten Stück. Am Schluss ist die ganze Lageenergie in Wärme umgewandelt.' },
    ];
  },
  tipps: () => [
    'Tabellenbuch, Reibungszahlen: Stahl/Stahl, Gleitreibung, trocken → μ = 0,15. Die Masse kürzt sich bei v und s heraus.',
    'Rutsche: m · g · l · sin α = m · v² : 2 + μ · m · g · cos α · l → v = √(2 · g · l · (sin α − μ · cos α)).',
    'Waagrecht: m · v² : 2 = μ · m · g · s → s = v² : (2 · μ · g). Am Ende: W_R gesamt = W_p = m · g · l · sin α.',
  ],
  loesung: (p) => {
    const v = vUnten(p), s = (v * v) / (2 * MU_ST * g), h = p.l * Math.sin(rad(p.al));
    return [
      `Formel ohne Zahlen: ${eq(w('W_p') + ' = ' + w('W_k') + ' + ' + w('W_R1'))}, ${eq(w('W_k') + ' = ' + w('W_R2'))}`,
      'Tabellenbuch, Reibungszahlen: Stahl/Stahl, Gleitreibung trocken: μ = 0,15.',
      `a) ${eq('m · g · l · sin α = m · v² : 2 + μ · m · g · cos α · l')} → ${eq(w('v') + ' = √(2 · g · l · (sin α − μ · cos α))')}`,
      `${eq(w('v') + ' = √(2 · 9,81 m/s² · ' + fmt(p.l, 1) + ' m · (sin ' + p.al + '° − 0,15 · cos ' + p.al + '°)) = ' + w(fmt(v, 2) + ' m/s'))}`,
      `b) ${eq('m · v² : 2 = μ · m · g · s')} → ${eq(l('s') + ' = v² : (2 · μ · g) = (' + fmt(v, 2) + ' m/s)² : (2 · 0,15 · 9,81 m/s²) = ' + l(fmt(s, 2) + ' m'))}`,
      `c) ${eq('h = l · sin α = ' + fmt(h, 3) + ' m')}, ${eq(w('W_R') + ' = ' + w('W_p') + ' = m · g · h = ' + fmt(p.m, 1) + ' kg · 9,81 m/s² · ' + fmt(h, 3) + ' m = ' + w(fmt(p.m * g * h, 2) + ' J'))}`,
      'Die Masse braucht es nur für c). v und s hängen nicht von m ab.',
    ];
  },
});

// ---------- as5: Fehler finden, Puck auf dem Eis (km/h vergessen) ----------
type PS5 = { m: number; v: number; s: number; o: number[][] };
const AS5: Task = task({
  id: 'as5', karte: 'erhaltung', stufe: 2, familie: 'fehler', title: 'Fehler finden: Reibzahl aus dem Bremsweg', src: `${AP}94/18 (g = 9,81 m/s²)`,
  gen: buch<PS5>({ m: 300, v: 54, s: 50, o: ord(4) }, () => ({ m: pick([160, 200, 300]), v: pick([36, 45, 54, 72]), s: pick([30, 40, 50, 80]), o: ord(4) })),
  text: (p) => {
    const Wf = (p.m / 1000) * p.v ** 2 / 2, FRf = Wf / p.s, muf = FRf / ((p.m / 1000) * g);
    return `Ein Puck (m = ${p.m} g) wird auf dem Eis mit v = ${p.v} km/h weggeschlagen. Nach s = ${p.s} m bleibt er durch Reibung stehen. Lea rechnet die Gleitreibungszahl:<br>Zeile 1: W_k = m · v² : 2 = 0,${String(p.m).padStart(3, '0')} kg · (${p.v})² : 2 = ${fmt(Wf, 1)} J<br>Zeile 2: F_R = W_k : s = ${fmt(Wf, 1)} J : ${p.s} m = ${fmt(FRf, 2)} N<br>Zeile 3: μ = F_R : (m · g) = ${fmt(muf, 2)}<br>a) Wo steckt der Fehler? b) Wie gross ist μ richtig? c) Wie schnell ist der Puck nach der halben Strecke? (g = 9,81 m/s²)`;
  },
  asks: (p) => {
    const m = p.m / 1000, v = p.v / 3.6, Wk = (m * v * v) / 2;
    return [
      W('a) Fehler', p.o[0], 'Zeile 1: km/h nicht in m/s umgerechnet', [
        ['Zeile 1: g in Gramm statt kg', 'Lea hat 0,' + String(p.m).padStart(3, '0') + ' kg richtig umgerechnet.'],
        ['Zeile 2: F_R = W_k · s', 'W_R = F_R · s, also F_R = W_k : s. Lea teilt richtig.'],
        ['Zeile 3: F_N = m · g · cos α', 'Das Eis ist waagrecht. Dort gilt F_N = m · g.'],
      ]),
      { k: 'b) μ', unit: '', v: Wk / p.s / (m * g), d: 3 },
      { k: 'c) v nach s : 2', unit: 'm/s', v: v / Math.SQRT2, d: 2 },
    ];
  },
  fehler: (p) => {
    const m = p.m / 1000, v = p.v / 3.6;
    return [
      { ask: 1, v: (m * p.v ** 2) / 2 / p.s / (m * g), msg: 'Das ist Leas Wert. Ein μ über 1 auf Eis ist unmöglich. km/h : 3,6 = m/s.' },
      { ask: 2, v: v / 2, msg: 'Nach der halben Strecke ist die halbe Energie weg, nicht die halbe Geschwindigkeit. v steht im Quadrat: v = v_0 : √2.' },
    ];
  },
  tipps: () => [
    'Prüfe die Einheiten in Zeile 1. Welche Einheit braucht v in W_k = m · v² : 2?',
    'v = km/h : 3,6. Dann W_k = F_R · s und μ = F_R : (m · g).',
    'Halbe Strecke = halbe Reibarbeit, also bleibt die halbe Energie: v_neu = v : √2.',
  ],
  loesung: (p) => {
    const m = p.m / 1000, v = p.v / 3.6, Wk = (m * v * v) / 2, FR = Wk / p.s;
    return [
      `Formel ohne Zahlen: ${eq(w('W_k') + ' = ' + f('F_R') + ' · ' + l('s'))}, ${eq('μ = ' + f('F_R') + ' : (m · g)')}`,
      `a) In Zeile 1 steht v in km/h. Für J braucht es m/s: ${eq(w('v') + ' = ' + p.v + ' km/h : 3,6 = ' + w(fmt(v, 2) + ' m/s'))}. Leas μ = ${fmt(((m * p.v ** 2) / 2 / p.s) / (m * g), 2)} ist viel zu gross (auf Eis ist μ klein).`,
      `b) ${eq(w('W_k') + ' = ' + fmt(m, 3) + ' kg · (' + fmt(v, 2) + ' m/s)² : 2 = ' + w(fmt(Wk, 2) + ' J'))}, ${eq(f('F_R') + ' = ' + fmt(Wk, 2) + ' J : ' + p.s + ' m = ' + f(fmt(FR, 3) + ' N'))}`,
      `${eq('μ = ' + fmt(FR, 3) + ' N : (' + fmt(m, 3) + ' kg · 9,81 m/s²) = ' + fmt(FR / (m * g), 3))}`,
      `c) ${eq(w('W_k,neu') + ' = ' + w('W_k') + ' : 2')} → ${eq(w('v_neu') + ' = ' + fmt(v, 2) + ' m/s : √2 = ' + w(fmt(v / Math.SQRT2, 2) + ' m/s'))}`,
    ];
  },
});

export const AUFGABEN_REIBVERLUST: Task[] = sauber([AS1, AS2, AS3, AS4, AS5]);
