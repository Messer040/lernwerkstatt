// Karte «Winkel im Bogenmass, ω und Umlaufzeit» (Abgleich Arbeitsbuch Physik, 22.12.2026), v64 bis v69.
// Basis: Normen-Auszug (Radiant: 1 rad = 1 m/m, Vollkreis 2π rad), Tabellenbuch Metall S. 30 (ω = 2 · π · n, v = ω · r).
// Aufgabenlogik nach Arbeitsbuch Physik 2018, 1.2.4 (12/2–4) und 2.3.2 (38/1, 38/7–9, 39/10, 39/19–20). Eigene Texte und Bilder.
import { task, type Task } from '../../../core/types';
import { eq, l, m as gr, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder-bogen';

const AP = 'nach Arbeitsbuch Physik ';
const PI = Math.PI, GRAD = 180 / PI;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- v64: Steuerhebel, α aus Bogen und Radius ----------
interface P64 { b: number; r: number; o: number[][] }
const V64 = task<P64>({
  id: 'v64', karte: 'bogen', stufe: 1, familie: 'rechnen', title: 'Steuerhebel: Winkel ohne Winkelmesser', src: `${AP}12/3`,
  gen: erst<P64>({ b: 60, r: 110, o: ord(3) }, () => ({ ...pick([{ b: 50, r: 120 }, { b: 70, r: 100 }, { b: 80, r: 140 }, { b: 90, r: 125 }, { b: 45, r: 80 }, { b: 95, r: 160 }]), o: ord(3) })),
  draw: (p) => B.hebel({ b: String(p.b), r: `R ${p.r}`, al: p.b / p.r, t: 'α = ?' }),
  text: (p) => `Das Bild zeigt einen Steuerhebel. Am Schaltbogen ist die Bogenlänge ${l(`b = ${p.b} mm`)} gemessen, dazu der Radius ${l(`r = ${p.r} mm`)}. Einen Winkelmesser brauchst du nicht: Bogen durch Radius gibt den Winkel im Bogenmass (Einheit Radiant, rad). a) Winkel α in rad? b) Winkel α in Grad? c) Wann ist ein Winkel genau 1 rad gross?`,
  asks: (p) => [
    { k: 'a) α', unit: 'rad', v: p.b / p.r, d: 3 },
    { k: 'b) α', unit: '°', v: (p.b / p.r) * GRAD, d: 1 },
    W('c) α = 1 rad, wenn', p.o[0], 'der Bogen so lang ist wie der Radius', [
      ['der Bogen so lang ist wie der Durchmesser', 'Dann ist b : r = 2, also α = 2 rad.'],
      ['der Bogen den ganzen Umfang ausmacht', 'Dann ist b = 2 · π · r, also α = 2 · π rad = 360°.'],
    ]),
  ],
  fehler: (p) => {
    const a = p.b / p.r;
    return [
      { ask: 0, v: 1 / a, msg: 'Umgekehrt: Bogen durch Radius, nicht Radius durch Bogen.' },
      { ask: 0, v: a * GRAD, msg: 'Das ist schon der Winkel in Grad. Bei a) ist rad gefragt.' },
      { ask: 0, v: a / 2, msg: 'Du hast durch den Durchmesser geteilt. Es zählt der Radius.' },
      { ask: 1, v: a * 180, msg: 'Durch π fehlt: 180° sind π rad, nicht 1 rad.' },
      { ask: 1, v: (a * 360) / PI, msg: '360° sind 2 · π rad, nicht π rad.' },
      { ask: 1, v: 2 * Math.asin(a / 2) * GRAD, msg: 'Du hast mit der geraden Strecke (Sehne) gerechnet. b läuft aber auf dem Bogen.' },
    ];
  },
  tipps: () => ['α im Bogenmass = Bogenlänge : Radius. mm kürzt sich weg.', 'Ganzer Kreis: 360° = 2 · π rad. Also 180° = π rad.', 'rad in Grad: mal 180° : π (das sind rund 57,3° pro rad).'],
  loesung: (p) => {
    const a = p.b / p.r;
    return [
      eq(`α = ${l('b')} : ${l('r')}`),
      `a) ${eq(`α = ${l(`${p.b} mm`)} : ${l(`${p.r} mm`)} = <b>${fmt(a, 3)} rad</b>`)}`,
      `b) ${eq(`α = ${fmt(a, 3)} · 180° : π = <b>${fmt(a * GRAD, 1)}°</b>`)}`,
      'c) Ist b = r, dann ist b : r = 1. Das sind rund 57,3°. Plausibel: In den ganzen Kreis passt der Radius gut 6-mal (2 · π = 6,28).',
    ];
  },
  loesungsbild: (p) => B.hebel({ b: String(p.b), r: `R ${p.r}`, al: p.b / p.r, t: `α = ${fmt((p.b / p.r) * GRAD, 1)}°` }),
});

// ---------- v65: Bremsbacke, nur Text ----------
interface P65 { A: number; B: number; r: number }
const V65 = task<P65>({
  id: 'v65', karte: 'bogen', stufe: 3, familie: 'kette', title: 'Bremsbacke: Wie weit umfasst sie die Trommel?', src: `${AP}12/4`,
  gen: erst<P65>({ A: 840, B: 70, r: 425 }, () => pick([{ A: 150, B: 50, r: 125 }, { A: 220, B: 55, r: 160 }, { A: 288, B: 60, r: 200 }, { A: 324, B: 60, r: 220 }, { A: 420, B: 70, r: 250 }])),
  text: (p) => `Eine Trommelbremse hat eine Bremsbacke mit aufgeklebtem Belag. Die Bremsfläche ist ein gebogenes Rechteck mit ${`A = ${p.A} cm²`}. Der Belag ist ${l(`${p.B} mm`)} breit. Sein Radius aussen ist ${l(`r = ${p.r} mm`)}. Mach zuerst eine Skizze der Backe mit b, r und α. a) Wie lang ist der Belag, auf dem Bogen gemessen? b) Winkel α in rad? c) Winkel α in Grad? d) Wie viel % vom Umfang deckt der Belag ab?`,
  asks: (p) => {
    const b = (p.A * 100) / p.B, a = b / p.r;
    return [{ k: 'a) b', unit: 'mm', v: b }, { k: 'b) α', unit: 'rad', v: a, d: 2 }, { k: 'c) α', unit: '°', v: a * GRAD, d: 1 }, { k: 'd) Anteil', unit: '%', v: (a / (2 * PI)) * 100, d: 1 }];
  },
  fehler: (p) => {
    const b = (p.A * 100) / p.B, a = b / p.r;
    return [
      { ask: 0, v: b / 100, msg: 'Einheiten: 1 cm² sind 100 mm².' },
      { ask: 0, v: b / 10, msg: 'cm² in mm² ist mal 100, nicht mal 10.' },
      { ask: 1, v: a / 2, msg: 'Du hast durch den Durchmesser geteilt. α = b : r.' },
      { ask: 1, v: 1 / a, msg: 'Umgekehrt: Bogen durch Radius.' },
      { ask: 2, v: a * 180, msg: '180° sind π rad. Teile noch durch π.' },
      { ask: 3, v: (a / PI) * 100, msg: 'Der ganze Umfang hat 2 · π rad, nicht π.' },
    ];
  },
  tipps: () => ['Rolle den Belag in Gedanken flach aus: Rechteck mit Länge b und Breite. A in mm² umrechnen.', 'α = b : r gibt den Winkel in rad. Mal 180° : π gibt Grad.', 'Ganzer Umfang = 2 · π rad = 360°. Der Anteil ist α : 360°.'],
  loesung: (p) => {
    const b = (p.A * 100) / p.B, a = b / p.r;
    return [
      `Formel ohne Zahlen: ${eq(`${l('b')} = A : ${l('Breite')}`)}, ${eq(`α = ${l('b')} : ${l('r')}`)}`,
      `a) ${eq(`${l('b')} = ${fmt(p.A * 100, 0)} mm² : ${l(`${p.B} mm`)} = ${l(`<b>${fmt(b)} mm</b>`)}`)}`,
      `b) ${eq(`α = ${l(`${fmt(b)} mm`)} : ${l(`${p.r} mm`)} = <b>${fmt(a, 2)} rad</b>`)}`,
      `c) ${eq(`α = ${fmt(a, 3)} · 180° : π = <b>${fmt(a * GRAD, 1)}°</b>`)}`,
      `d) ${eq(`${fmt(a * GRAD, 1)}° : 360° · 100 % = <b>${fmt((a / (2 * PI)) * 100, 1)} %</b>`)}`,
    ];
  },
  loesungsbild: (p) => { const b = (p.A * 100) / p.B; return B.backe({ b: fmt(b), r: `R ${p.r}`, al: b / p.r, t: `α = ${fmt((b / p.r) * GRAD, 1)}°`, A: `Belag ${p.B} mm breit` }); },
});

// ---------- v66: Fehler finden, Grad statt rad eingesetzt ----------
interface P66 { al: number; r: number; n: string; o: number[][] }
const V66 = task<P66>({
  id: 'v66', karte: 'bogen', stufe: 2, familie: 'fehler', title: 'Fehler finden: Bogen länger als der Umfang?', src: `Kreativ · Fehler finden (Grundlage: ${AP}12/2)`,
  gen: () => ({ al: pick([20, 35, 40, 50, 70, 80]), r: pick([90, 120, 150, 200]), n: pick(['Nina', 'Luca', 'Sara', 'Noah']), o: ord(4) }),
  text: (p) => `Eine runde Schaltscheibe mit ${l(`r = ${p.r} mm`)} dreht sich um α = ${p.al}°. ${p.n} will wissen, wie weit sich ein Punkt am Rand bewegt, und rechnet: ${eq(`b = α · r = ${p.al} · ${p.r} mm = ${fmt(p.al * p.r)} mm`)}. Der ganze Umfang ist aber nur ${eq(`2 · π · ${p.r} mm = ${fmt(2 * PI * p.r, 0)} mm`)}. a) Was ist falsch? b) Wie gross ist α in rad? c) Wie lang ist der Bogen b richtig?`,
  asks: (p) => [
    W('a) Der Fehler', p.o[0], 'α muss in Radiant statt in Grad eingesetzt sein', [
      ['r muss als Durchmesser statt als Radius eingesetzt sein', 'b = α · r braucht den Radius. Der ist richtig eingesetzt.'],
      ['r muss in Meter statt in Millimeter eingesetzt sein', 'mm · rad gibt mm. Die Länge ist nicht das Problem.'],
      ['α muss durch r geteilt statt mit r malgenommen sein', 'α = b : r umgestellt gibt b = α · r. Die Formel stimmt.'],
    ]),
    { k: 'b) α', unit: 'rad', v: p.al / GRAD, d: 3 },
    { k: 'c) b', unit: 'mm', v: (p.al / GRAD) * p.r, d: 1 },
  ],
  fehler: (p) => [
    { ask: 1, v: p.al * GRAD, msg: 'Umgekehrt: Von Grad in rad teilst du durch 180° und nimmst mal π.' },
    { ask: 1, v: p.al / 180, msg: 'Mal π fehlt: 180° sind π rad.' },
    { ask: 1, v: p.al / 360, msg: 'Das ist der Anteil am ganzen Kreis. Mal 2 · π gibt rad.' },
    { ask: 2, v: (p.al / GRAD) * 2 * p.r, msg: 'Das ist mit dem Durchmesser gerechnet. b = α · r.' },
    { ask: 2, v: p.al * p.r, msg: 'Das ist die falsche Rechnung von oben. Setze α in rad ein.' },
    { ask: 2, v: 2 * p.r * Math.sin(p.al / GRAD / 2), msg: 'Das ist die gerade Strecke (Sehne). Gefragt ist der Weg auf dem Bogen.' },
  ],
  tipps: () => ['b = α · r kommt aus α = b : r. In welcher Einheit kommt α dort heraus?', 'Grad in rad: α · π : 180°.', 'Kontrolle: Der Bogen muss gleich viel vom Umfang sein wie α von 360°.'],
  loesung: (p) => {
    const a = p.al / GRAD;
    return [
      `Formel ohne Zahlen: ${eq(`${l('b')} = α · ${l('r')}`)}, α in rad`,
      `a) ${eq('α = b : r')} gibt Radiant. Darum gilt auch ${eq('b = α · r')} nur mit α <b>in Radiant</b>.`,
      `b) ${eq(`α = ${p.al}° · π : 180° = <b>${fmt(a, 3)} rad</b>`)}`,
      `c) ${eq(`${l('b')} = ${fmt(a, 3)} · ${l(`${p.r} mm`)} = ${l(`<b>${fmt(a * p.r, 1)} mm</b>`)}`)}`,
      `Kontrolle: ${eq(`${fmt(2 * PI * p.r, 1)} mm · ${p.al}° : 360° = ${fmt(a * p.r, 1)} mm`)}`,
    ];
  },
  loesungsbild: (p) => B.scheibe({ al: p.al / GRAD, w: `${p.al}°`, b: `b = ${fmt((p.al / GRAD) * p.r, 1)}`, r: `r = ${p.r}`, zeilen: [`α = ${fmt(p.al / GRAD, 3)} rad`] }),
});

// ---------- v67: n, T und ω in einer Tabelle ----------
interface P67 { n1: number; T2: number; d2: number; n3: number }
const V67 = task<P67>({
  id: 'v67', karte: 'bogen', stufe: 2, familie: 'umgekehrt', title: 'Tabelle: Drehzahl, Umlaufzeit und ω', src: `${AP}38/1, 38/7–8`,
  gen: erst<P67>({ n1: 4500, T2: 2, d2: 25, n3: 20 }, () => ({ n1: pick([1500, 2000, 2800, 3000, 6000]), T2: pick([2.5, 4, 5, 8]), d2: pick([20, 30, 40, 50]), n3: pick([12, 15, 24, 30, 40]) })),
  text: (p) => `Drei Dinge drehen sich gleichmässig. Zu jedem ist nur eine Angabe bekannt.${
    tab(['', 'n in 1/min', 'T', 'ω in 1/s'], [['Schwungscheibe', String(p.n1), 'a) ?', '–'], ['Riesenrad', 'b) ?', `${fmt(p.T2)} min`, '–'], ['Seiltrommel', String(p.n3), '–', 'd) ?']])}T ist die Umlaufzeit, also die Zeit für eine Umdrehung. a) T der Schwungscheibe in ms? b) Drehzahl des Riesenrads? c) Das Riesenrad hat ${l(`d = ${p.d2} m`)}. Wie schnell bewegt sich eine Gondel in m/s? d) Winkelgeschwindigkeit ω der Seiltrommel?`,
  asks: (p) => [
    { k: 'a) T', unit: 'ms', v: 60000 / p.n1, d: 1 }, { k: 'b) n', unit: '1/min', v: 1 / p.T2, d: 3 },
    { k: 'c) v', unit: 'm/s', v: (PI * p.d2) / (p.T2 * 60), d: 3 }, { k: 'd) ω', unit: '1/s', v: (2 * PI * p.n3) / 60, d: 2 },
  ],
  fehler: (p) => [
    { ask: 0, v: 1000 / p.n1, msg: 'n zuerst in 1/s umrechnen: durch 60. Eine Minute hat 60 s.' },
    { ask: 0, v: 60 / p.n1, msg: 'Das sind Sekunden. Mal 1000 gibt ms.' },
    { ask: 0, v: p.n1 / 60, msg: 'Das ist n in 1/s. T ist der Kehrwert davon.' },
    { ask: 1, v: p.T2, msg: 'Das ist T. Die Drehzahl ist der Kehrwert: n = 1 : T.' },
    { ask: 1, v: 1 / (p.T2 * 60), msg: 'Das sind Umdrehungen pro Sekunde. Gefragt ist 1/min: T in min lassen.' },
    { ask: 2, v: (PI * p.d2) / p.T2, msg: 'Das sind m/min. Durch 60 gibt m/s.' },
    { ask: 2, v: (2 * PI * p.d2) / (p.T2 * 60), msg: 'Der Umfang ist π · d. Du hast d als Radius genommen.' },
    { ask: 3, v: 2 * PI * p.n3, msg: 'Das ist ω in 1/min. Durch 60 gibt 1/s.' },
    { ask: 3, v: p.n3 / 60, msg: 'Das ist n in 1/s. Pro Umdrehung kommt der Winkel 2 · π dazu.' },
  ],
  tipps: () => ['T und n sind Kehrwerte: T = 1 : n und n = 1 : T.', 'Achte auf die Zeiteinheit: Ist n in 1/s, kommt T in s heraus. Ist T in min, kommt n in 1/min heraus.', 'Gondel: ein Umfang π · d in der Zeit T. Seiltrommel: ω = 2 · π · n mit n in 1/s.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('T = 1 : n')}, ${eq(`${w('v')} = π · ${l('d')} : T`)}, ${eq('ω = 2 · π · n')}`,
    `a) ${eq(`n = ${p.n1} : 60 = ${fmt(p.n1 / 60, 2)} 1/s`)}, ${eq(`T = 1 : ${fmt(p.n1 / 60, 2)} 1/s = ${fmt(60 / p.n1, 4)} s = <b>${fmt(60000 / p.n1, 1)} ms</b>`)}`,
    `b) ${eq(`n = 1 : ${fmt(p.T2)} min = ${gr(`<b>${fmt(1 / p.T2, 3)} 1/min</b>`)}`)}. In einer Minute macht das Riesenrad nur einen Teil der Runde.`,
    `c) ${eq(`${w('v')} = π · ${l(`${p.d2} m`)} : (${fmt(p.T2)} · 60 s) = ${w(`<b>${fmt((PI * p.d2) / (p.T2 * 60), 3)} m/s</b>`)}`)}`,
    `d) ${eq(`ω = 2 · π · ${p.n3} : 60 = <b>${fmt((2 * PI * p.n3) / 60, 2)} 1/s</b>`)}`,
  ],
});

// ---------- v68: Formel herleiten, t aus φ und T ----------
interface P68 { T: number; g: number; ph: number; o: number[][] }
const V68 = task<P68>({
  id: 'v68', karte: 'bogen', stufe: 3, familie: 'begruenden', title: 'Formel herleiten: Zeit aus Drehwinkel und Umlaufzeit', src: `${AP}39/19–20`,
  gen: () => ({ T: pick([8, 10, 12, 15, 20]), g: pick([45, 60, 72, 75, 120]), ph: pick([0.8, 1.2, 1.5, 2.2, 2.5]), o: ord(5, 4) }),
  text: (p) => `Ein Rundtisch dreht sich gleichmässig. Für eine volle Umdrehung braucht er die Umlaufzeit T. Du suchst die Zeit t, in der er sich um den Winkel φ dreht (φ im Bogenmass). Überlege: Winkel und Zeit wachsen im gleichen Verhältnis. a) Welche Formel stimmt? b) Welche Formel gibt den Drehwinkel φ aus ω und t? c) Jetzt mit Zahlen: T = ${p.T} s. Wie lange dauert eine Drehung um φ = ${fmt(p.ph)} rad? d) Und wie lange um ${p.g}°?`,
  asks: (p) => [
    W('a) Zeit t', p.o[0], 't = T · φ : (2 · π)', [
      ['t = T · (2 · π) : φ', 'Probe: Für einen kleinen Winkel käme eine lange Zeit heraus. Das kann nicht sein.'],
      ['t = φ · (2 · π) : T', 'Probe: Braucht der Tisch länger für eine Umdrehung, käme eine kürzere Zeit heraus.'],
      ['t = φ : (2 · π · T)', 'Probe: φ = 2 · π muss t = T geben. Hier gibt es 1 : T.'],
      ['t = (2 · π) : (T · φ)', 'Probe: φ = 2 · π muss t = T geben. Hier gibt es 1 : T.'],
    ]),
    W('b) Drehwinkel φ', p.o[1], 'φ = ω · t', [
      ['φ = ω : t', 'Dann würde der Winkel mit der Zeit kleiner.'],
      ['φ = t : ω', 'Dann würde ein schneller Tisch weniger weit drehen.'],
      ['φ = 2 · π · ω · t', 'Das 2 · π steckt schon in ω = 2 · π · n.'],
    ]),
    { k: 'c) t', unit: 's', v: (p.T * p.ph) / (2 * PI), d: 2 },
    { k: 'd) t', unit: 's', v: (p.T * p.g) / 360, d: 2 },
  ],
  fehler: (p) => [
    { ask: 2, v: (p.T * p.ph) / PI, msg: 'Eine volle Umdrehung sind 2 · π, nicht π.' },
    { ask: 2, v: (p.T * p.ph) / 360, msg: 'φ steht in rad. Teile durch 2 · π, nicht durch 360°.' },
    { ask: 2, v: p.T * p.ph, msg: 'Teile noch durch den Winkel der vollen Umdrehung: 2 · π.' },
    { ask: 3, v: (p.T * p.g) / (2 * PI), msg: 'Der Winkel steht in Grad. Eine volle Umdrehung ist dann 360°.' },
    { ask: 3, v: (p.T * p.g) / 180, msg: 'Eine volle Umdrehung sind 360°, nicht 180°.' },
  ],
  tipps: () => ['Stell das Verhältnis auf: t : T = φ : (volle Umdrehung).', 'Probe für jede Formel: Setze φ = 2 · π ein. Dann muss t = T herauskommen.', 'ω sagt, wie viele rad pro Sekunde dazukommen. Bei Grad ist die volle Umdrehung 360°.'],
  loesung: (p) => [
    `Verhältnis: ${eq('t : T = φ : (2 · π)')}. Beide Seiten mal T:`,
    `a) ${eq('t = T · φ : (2 · π)')}. Probe mit φ = 2 · π: t = T, das stimmt.`,
    `b) Nach φ umgestellt: ${eq('φ = 2 · π : T · t')}. Mit ${eq('2 · π : T = 2 · π · n = ω')} wird ${eq('φ = ω · t')}.`,
    `c) ${eq(`t = ${p.T} s · ${fmt(p.ph)} : (2 · π) = <b>${fmt((p.T * p.ph) / (2 * PI), 2)} s</b>`)}`,
    `d) In Grad ist die volle Umdrehung 360°: ${eq(`t = ${p.T} s · ${p.g}° : 360° = <b>${fmt((p.T * p.g) / 360, 2)} s</b>`)}`,
  ],
  loesungsbild: (p) => B.scheibe({ al: p.ph, w: 'φ', zeilen: ['volle Umdrehung:', `2 · π in T = ${p.T} s`, 'Drehwinkel:', `φ in t = ${fmt((p.T * p.ph) / (2 * PI), 2)} s`] }),
});

// ---------- v69: Uhrzeiger, T selbst wissen ----------
interface P69 { r1: number; r2: number; o: number[][] }
const V69 = task<P69>({
  id: 'v69', karte: 'bogen', stufe: 2, familie: 'waswaere', title: 'Armbanduhr gegen Turmuhr', src: `${AP}38/9, 39/10`,
  gen: erst<P69>({ r1: 13, r2: 0.9, o: ord(3, 3) }, () => ({ r1: pick([11, 12, 14, 15]), r2: pick([0.6, 0.7, 0.8, 1.1, 1.2]), o: ord(3, 3) })),
  text: (p) => `Der <b>Minutenzeiger</b> einer Armbanduhr ist ${l(`${p.r1} mm`)} lang. Der <b>Stundenzeiger</b> einer Turmuhr ist ${l(`${fmt(p.r2, 1)} m`)} lang (beide von der Drehachse bis zur Spitze). Die Umlaufzeiten stehen nicht da, du kennst sie. a) Geschwindigkeit der Spitze des Minutenzeigers in mm/min? b) Geschwindigkeit der Spitze des Stundenzeigers in mm/min? c) Welcher Zeiger hat die grössere Winkelgeschwindigkeit ω? d) Der Minutenzeiger wird doppelt so lang. Was passiert?`,
  asks: (p) => [
    { k: 'a) v Minutenzeiger', unit: 'mm/min', v: (2 * PI * p.r1) / 60, d: 2 },
    { k: 'b) v Stundenzeiger', unit: 'mm/min', v: (2 * PI * p.r2 * 1000) / 720, d: 2 },
    W('c) Grösseres ω hat', p.o[0], 'der Minutenzeiger der Armbanduhr', [
      ['der Stundenzeiger der Turmuhr', 'Seine Spitze ist schneller, weil er lang ist. ω hängt aber nur von der Umlaufzeit ab, nicht von der Länge.'],
      ['keiner, beide sind gleich gross', 'Der Minutenzeiger dreht in 1 h einmal herum, der Stundenzeiger erst in 12 h.'],
    ]),
    W('d) Dann ist', p.o[1], 'v doppelt so gross und ω gleich', [
      ['v gleich und ω doppelt so gross', 'Er braucht immer noch 60 min für eine Umdrehung. ω bleibt.'],
      ['v und ω je doppelt so gross', 'v = ω · r: r wird doppelt so gross. ω = 2 · π : T bleibt.'],
    ]),
  ],
  fehler: (p) => {
    const a = (2 * PI * p.r1) / 60, b = (2 * PI * p.r2 * 1000) / 720;
    return [
      { ask: 0, v: a / 2, msg: 'Die Zeigerlänge ist der Radius. Umfang = 2 · π · r.' },
      { ask: 0, v: a * 60, msg: 'Das ist der Weg in einer Stunde. Gefragt ist pro Minute.' },
      { ask: 1, v: b / 2, msg: 'Entweder ist die Zeigerlänge als Durchmesser genommen oder mit 24 h gerechnet. Der Stundenzeiger braucht 12 h, und die Länge ist der Radius.' },
      { ask: 1, v: b * 12, msg: 'Der Stundenzeiger braucht 12 h für eine Umdrehung, nicht 1 h.' },
      { ask: 1, v: b / 1000, msg: 'Das sind m/min. Mal 1000 gibt mm/min.' },
    ];
  },
  tipps: () => ['Wie lange braucht der Minutenzeiger für eine Runde? Und der Stundenzeiger? In Minuten umrechnen.', 'Weg für eine Runde = Umfang = 2 · π · r. v = Umfang : T.', 'ω = 2 · π : T. Kommt die Länge darin vor?'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq(`${w('v')} = 2 · π · ${l('r')} : T`)}, ${eq('ω = 2 · π : T')}`,
    `a) T = 60 min: ${eq(`${w('v')} = 2 · π · ${l(`${p.r1} mm`)} : 60 min = ${w(`<b>${fmt((2 * PI * p.r1) / 60, 2)} mm/min</b>`)}`)}`,
    `b) T = 12 h = 720 min: ${eq(`${w('v')} = 2 · π · ${l(`${fmt(p.r2 * 1000)} mm`)} : 720 min = ${w(`<b>${fmt((2 * PI * p.r2 * 1000) / 720, 2)} mm/min</b>`)}`)}`,
    'c) <b>Der Minutenzeiger.</b> Seine Umlaufzeit ist 12-mal kürzer, also ist ω 12-mal so gross. Trotzdem ist seine Spitze langsamer: Er ist viel kürzer.',
    `d) ${eq(`${w('v')} = ω · ${l('r')}`)}: ω bleibt, r verdoppelt sich. <b>v wird doppelt so gross.</b>`,
  ],
});

export const BOGENMASS: Task[] = sauber([V64, V67, V66, V69, V65, V68]);
