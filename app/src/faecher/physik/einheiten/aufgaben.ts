// Kapitel «Einheiten umrechnen» (umgezogen aus physik/ Tab «Einheiten», dort nur Tabelle; Aufgaben neu, 03.12.2026).
// Die meisten Fehler in Prüfungen sind Einheitenfehler. Darum: viele kurze Aufgaben mit Zufall und Fehlwerten.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';

export const AUFGABEN: Task[] = [
  task({
    id: 'eh1', karte: 'grund', stufe: 1, familie: 'rechnen', title: 'Länge: mm in m und zurück',
    gen: () => ({ mm: pick([45, 120, 250, 680, 1250, 3400]), m: pick([0.35, 1.2, 2.5, 0.08]) }),
    text: (p) => `Rechne um: a) ${fmt(p.mm)} mm in m, b) ${fmt(p.m)} m in mm.`,
    asks: (p) => [{ k: 'a)', unit: 'm', v: p.mm / 1000, d: 3 }, { k: 'b)', unit: 'mm', v: p.m * 1000 }],
    fehler: (p) => [{ ask: 0, v: p.mm / 100, msg: 'mm → m: durch 1000, nicht durch 100 (das wäre cm).' }],
    tipps: () => ['1 m = 1000 mm.', 'mm → m: durch 1000 (Komma 3 Stellen nach links).', 'm → mm: mal 1000.'],
    loesung: (p) => [`a) ${eq(fmt(p.mm) + ' : 1000 = ' + fmt(p.mm / 1000, 3) + ' m')}`, `b) ${eq(fmt(p.m) + ' · 1000 = ' + fmt(p.m * 1000) + ' mm')}`],
  }),
  task({
    id: 'eh2', karte: 'grund', stufe: 2, familie: 'rechnen', title: 'Fläche: mm², cm² und m²',
    gen: () => ({ cm2: pick([2.5, 12, 0.8, 50]), mm2: pick([3500, 12000, 250000]) }),
    text: (p) => `Rechne um: a) ${fmt(p.cm2)} cm² in mm², b) ${fmt(p.mm2)} mm² in m².`,
    asks: (p) => [{ k: 'a)', unit: 'mm²', v: p.cm2 * 100 }, { k: 'b)', unit: 'm²', v: p.mm2 / 1e6, d: 4 }],
    fehler: (p) => [{ ask: 0, v: p.cm2 * 10, msg: 'Bei Flächen zählt der Faktor im Quadrat: 1 cm² = 10 mm · 10 mm = 100 mm².' }, { ask: 1, v: p.mm2 / 1000, msg: 'Flächen: 1 m² = 1000 mm · 1000 mm = 1 000 000 mm².' }],
    tipps: () => ['Bei Flächen quadriert sich der Faktor.', '1 cm² = 100 mm²', '1 m² = 1 000 000 mm²'],
    loesung: (p) => [`a) ${eq(fmt(p.cm2) + ' · 100 = ' + fmt(p.cm2 * 100) + ' mm²')}`, `b) ${eq(fmt(p.mm2) + ' : 1 000 000 = ' + fmt(p.mm2 / 1e6, 4) + ' m²')}`],
  }),
  task({
    id: 'eh3', karte: 'grund', stufe: 1, familie: 'rechnen', title: 'Drehzahl: 1/min in 1/s',
    gen: () => ({ n: pick([600, 900, 1440, 2880, 3000]), t: pick([1.5, 2.5, 4]) }),
    text: (p) => `a) Ein Motor dreht mit n = ${p.n} /min. Wie viele Umdrehungen sind das pro Sekunde? b) Eine Bearbeitung dauert ${fmt(p.t)} min. Wie viele Sekunden?`,
    asks: (p) => [{ k: 'a) n', unit: '1/s', v: p.n / 60 }, { k: 'b) t', unit: 's', v: p.t * 60 }],
    fehler: (p) => [{ ask: 0, v: p.n * 60, msg: 'Pro Sekunde sind es weniger Umdrehungen als pro Minute: durch 60.' }, { ask: 1, v: p.t * 100, msg: 'Eine Minute hat 60 Sekunden, nicht 100.' }],
    tipps: () => ['1 min = 60 s.', '1/min → 1/s: durch 60.', 'min → s: mal 60.'],
    loesung: (p) => [`a) ${eq(p.n + ' : 60 = ' + fmt(p.n / 60) + ' /s')}`, `b) ${eq(fmt(p.t) + ' · 60 = ' + fmt(p.t * 60) + ' s')}`],
  }),
  task({
    id: 'eh4', karte: 'mech', stufe: 1, familie: 'rechnen', title: 'Kraft: kN und N',
    gen: () => ({ kN: pick([1.5, 2.4, 12, 0.75]), m: pick([25, 80, 150, 1200]) }),
    text: (p) => `a) ${fmt(p.kN)} kN in N. b) Gewichtskraft von ${p.m} kg in kN (g = 9,81 m/s²).`,
    asks: (p) => [{ k: 'a)', unit: 'N', v: p.kN * 1000 }, { k: 'b) F_G', unit: 'kN', v: (p.m * 9.81) / 1000, d: 3 }],
    fehler: (p) => [{ ask: 1, v: p.m / 1000, msg: 'Masse ist keine Kraft. Zuerst F_G = m · g, dann durch 1000.' }],
    tipps: () => ['1 kN = 1000 N.', 'F_G = m · g ergibt N.', 'N → kN: durch 1000.'],
    loesung: (p) => [`a) ${eq(fmt(p.kN) + ' · 1000 = ' + fmt(p.kN * 1000) + ' N')}`, `b) ${eq(p.m + ' · 9,81 = ' + fmt(p.m * 9.81) + ' N = ' + fmt((p.m * 9.81) / 1000, 3) + ' kN')}`],
  }),
  task({
    id: 'eh5', karte: 'mech', stufe: 2, familie: 'rechnen', title: 'Drehmoment: N · mm in Nm',
    gen: () => ({ F: rng(150, 900, 50), l: pick([120, 250, 320, 450]) }),
    text: (p) => `Eine Kraft F = ${p.F} N wirkt am Hebelarm l = ${p.l} mm. Wie gross ist M in Nm?`,
    asks: (p) => [{ k: 'M', unit: 'Nm', v: (p.F * p.l) / 1000 }],
    fehler: (p) => [{ ask: 0, v: p.F * p.l, msg: 'Das ist N · mm. Für Nm durch 1000 teilen (oder l zuerst in m).' }],
    tipps: () => ['M = F · l', 'l in m: mm : 1000.', 'Oder N · mm rechnen und durch 1000 teilen.'],
    loesung: (p) => [`${eq('M = ' + p.F + ' N · ' + fmt(p.l / 1000, 3) + ' m = ' + fmt((p.F * p.l) / 1000) + ' Nm')}`, 'Beim Hebelgesetz kürzen sich die Längen weg. Dort darf man in mm rechnen.'],
  }),
  task({
    id: 'eh6', karte: 'mech', stufe: 2, familie: 'kette', title: 'Druck: bar und N/mm²',
    gen: () => ({ bar: pick([6, 8, 10, 160, 250]), d: pick([20, 32, 40, 63]) }),
    text: (p) => `Ein Zylinder mit Kolben-⌀ d = ${p.d} mm arbeitet mit p = ${p.bar} bar. a) p in N/mm²? b) Kolbenkraft F = p · A in N?`,
    asks: (p) => [{ k: 'a) p', unit: 'N/mm²', v: p.bar / 10 }, { k: 'b) F', unit: 'N', v: (p.bar / 10) * (Math.PI * p.d ** 2) / 4 }],
    fehler: (p) => [{ ask: 0, v: p.bar * 10, msg: '1 bar = 0,1 N/mm². Also durch 10.' }, { ask: 1, v: p.bar * (Math.PI * p.d ** 2) / 4, msg: 'Zuerst bar in N/mm² umrechnen (: 10), dann mal mm².' }],
    tipps: () => ['1 bar = 0,1 N/mm² = 10 N/cm².', 'A = π · d² : 4 in mm².', 'F = p · A, N/mm² · mm² = N.'],
    loesung: (p) => [`a) ${eq(p.bar + ' : 10 = ' + fmt(p.bar / 10) + ' N/mm²')}`, `b) ${eq('A = π · ' + p.d + '² : 4 = ' + fmt((Math.PI * p.d ** 2) / 4) + ' mm²')}, ${eq('F = ' + fmt(p.bar / 10) + ' · ' + fmt((Math.PI * p.d ** 2) / 4) + ' = ' + fmt((p.bar / 10) * (Math.PI * p.d ** 2) / 4) + ' N')}`],
  }),
  task({
    id: 'eh7', karte: 'energie', stufe: 1, familie: 'rechnen', title: 'Geschwindigkeit: km/h und m/s',
    gen: () => ({ kmh: pick([18, 36, 54, 72, 90]), ms: pick([2.5, 5, 12, 20]) }),
    text: (p) => `a) ${p.kmh} km/h in m/s. b) ${fmt(p.ms)} m/s in km/h.`,
    asks: (p) => [{ k: 'a)', unit: 'm/s', v: p.kmh / 3.6 }, { k: 'b)', unit: 'km/h', v: p.ms * 3.6 }],
    fehler: (p) => [{ ask: 0, v: p.kmh * 3.6, msg: 'km/h → m/s: durch 3,6. In m/s ist die Zahl kleiner.' }],
    tipps: () => ['1 m/s = 3,6 km/h.', 'km/h → m/s: durch 3,6.', 'm/s → km/h: mal 3,6.'],
    loesung: (p) => [`a) ${eq(p.kmh + ' : 3,6 = ' + fmt(p.kmh / 3.6) + ' m/s')}`, `b) ${eq(fmt(p.ms) + ' · 3,6 = ' + fmt(p.ms * 3.6) + ' km/h')}`],
  }),
  task({
    id: 'eh8', karte: 'energie', stufe: 2, familie: 'rechnen', title: 'Arbeit und Leistung: kJ, kW, Wh',
    gen: () => ({ kW: pick([0.75, 1.5, 2.2, 5.5]), h: pick([0.5, 2, 3]), kJ: pick([12, 45, 3.6]) }),
    text: (p) => `a) ${fmt(p.kJ)} kJ in Nm. b) Ein Motor mit ${fmt(p.kW)} kW läuft ${fmt(p.h)} h. Wie viele kWh braucht er?`,
    asks: (p) => [{ k: 'a)', unit: 'Nm', v: p.kJ * 1000 }, { k: 'b) W', unit: 'kWh', v: p.kW * p.h }],
    fehler: (p) => [{ ask: 1, v: p.kW * p.h * 60, msg: 'kWh = kW · h. Die Zeit bleibt in Stunden.' }],
    tipps: () => ['1 J = 1 Nm = 1 Ws.', 'kJ → J: mal 1000.', 'W = P · t: kW · h = kWh.'],
    loesung: (p) => [`a) ${eq(fmt(p.kJ) + ' kJ = ' + fmt(p.kJ * 1000) + ' J = ' + fmt(p.kJ * 1000) + ' Nm')}`, `b) ${eq(fmt(p.kW) + ' kW · ' + fmt(p.h) + ' h = ' + fmt(p.kW * p.h) + ' kWh')}`],
  }),
  task({
    id: 'eh9', karte: 'mech', stufe: 2, familie: 'fehler', title: 'Fehler finden: Moment 1000-mal zu gross',
    gen: () => ({ F: rng(200, 800, 50), l: pick([150, 250, 400]), o: [mische(5)] }),
    text: (p) => `Lea rechnet: «M = ${p.F} N · ${p.l} mm = ${fmt(p.F * p.l)} Nm.» Was ist falsch?`,
    asks: (p) => [wahl('Fehler', p.o[0], 'mm nicht in m umgerechnet', [['Kraft und Hebelarm vertauscht', 'Bei M = F · l ist die Reihenfolge egal.'], ['g = 9,81 vergessen', 'F ist schon eine Kraft in N.']])],
    tipps: () => ['Welche Einheit ergibt N · mm?', 'Nm verlangt den Hebelarm in m.', 'Ein Moment von über 100 000 Nm für einen Schlüssel ist unrealistisch.'],
    loesung: (p) => [`Richtig: ${eq(p.F + ' N · ' + fmt(p.l / 1000, 3) + ' m = ' + fmt((p.F * p.l) / 1000) + ' Nm')}`, 'Plausibilitäts-Check: Mit der Hand schafft man etwa 50 bis 200 Nm.'],
  }),
  task({
    id: 'eh10', karte: 'grund', stufe: 1, familie: 'schaetzen', title: 'Schätzen: Grössenordnung',
    gen: () => ({ o: [mische(5), mische(5), mische(5)] }),
    text: () => 'Wähle den realistischen Wert.',
    asks: (p) => [
      wahl('a) Gewichtskraft einer Person', p.o[0], 'etwa 750 N', [['etwa 75 N', 'Das wäre ein Kind von 7,5 kg.'], ['etwa 7,5 kN', 'Das wäre ein Kleinwagen.']]),
      wahl('b) Druckluft in der Werkstatt', p.o[1], 'etwa 6 bar', [['etwa 0,6 bar', 'Zu wenig, kaum mehr als ein Ballon.'], ['etwa 600 bar', 'Das wäre Hochdruck-Hydraulik.']]),
      wahl('c) Schritttempo', p.o[2], 'etwa 1,4 m/s', [['etwa 14 m/s', 'Das ist 50 km/h, wie ein Auto in der Stadt.'], ['etwa 0,14 m/s', 'Das ist sehr langsam, wie eine Schnecke.']]),
    ],
    tipps: () => ['1 kg ergibt rund 10 N.', 'Werkstattluft: Reifendruck eines Velos ist ähnlich.', '5 km/h : 3,6 ≈ 1,4 m/s.'],
    loesung: () => ['a) 75 kg · 9,81 ≈ 750 N. b) etwa 6 bar. c) 5 km/h ≈ 1,4 m/s.'],
  }),
];
