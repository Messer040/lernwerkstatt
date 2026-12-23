// Karte «Zeitrelais, Sensoren, NOT-AUS», ep29–ep38. Anleitung: docs/SCHALTPLAN.md.
// Referenz: FK S. 582–592 (Sensoren, Klebevorrichtung, Zeitfunktionen, NOT-AUS, Einzel-/Dauerzyklus), TB S. 446–447 (Schaltzeichen, Funktionsziffern), S. 449 (Sensoren).
// Eigene Vorrichtungen und Werte. Kein passendes Bauteilbild im Katalog (gesucht: zeitrelais, pneumatik vorrichtung, sensor).
import { task, type ChoiceAsk, type NumAsk, type Task } from '../../../core/types';
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';
import { pick } from '../../../core/zahl';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { antrieb, dreieck, ventil, zylinder } from '../pneumatik/symbole';
import { schaltplan, zustandsbild, type PlanDef } from '../schaltung/plan';
import { zeichneTeil, type TKontakt, type TLast } from '../schaltung/teile';

type S = SVGSVGElement;
type A = Record<string, string | number>;
const FK = (s: string) => `nach Fachkunde Metall S. ${s}`;
const auswahl = (k: string, o: number[], richtig: string, falsch: [string, string][]): ChoiceAsk => wahl(k, o, richtig, falsch);
const sek = (k: string, v: number): NumAsk => ({ k, unit: 's', v, exakt: true, d: 0 });

// ---------- Zeichenhilfen ----------
const FS = 18;
const T = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
const L = (s: S, x1: number, y1: number, x2: number, y2: number, o: A = {}) => line(s, x1, y1, x2, y2, { 'stroke-width': 2, ...o });
const R = (s: S, x: number, y: number, w: number, h: number, fill = '#fff', o: A = {}) => s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 2, ...o }));
const P = (s: S, d: string, fill = 'none', o: A = {}) => s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round', ...o }));
const FETT = { 'font-weight': 600 }, MITTE = { 'text-anchor': 'middle' };

/** Eine Zeile im Zeitdiagramm. an = Zeiten, in denen das Signal 1 ist; oder weg = Punkte [Zeit, 0…1] für einen Kolbenweg. */
interface Spur { n: string; an?: [number, number][]; weg?: [number, number][]; farbe?: string; bis?: number; frage?: [number, number] }
interface DiaO { titel: string; max: number; spuren: Spur[]; marken?: { t1: number; t2: number; zeile: number; text: string }[]; hilfe?: number[]; skala?: number; y0?: number; h?: number }
const X0 = 132, X1 = 590, ZH = 62;
/** Signal-Zeit-Diagramm (Aufbau wie FK S. 589 Tabelle 1): gemeinsame Zeitachse, jede Zeile hat 0 und 1. */
function diagramm(o: DiaO, s: S = blatt(o.h ?? (o.y0 ?? 10) + o.spuren.length * ZH + 40, o.titel)): S {
  const y0 = o.y0 ?? 10, x = (t: number) => X0 + ((X1 - X0) * t) / o.max, yu = (i: number) => y0 + (i + 1) * ZH - 10, H = 34;
  const unten = yu(o.spuren.length - 1) + 14;
  for (const t of o.hilfe ?? []) L(s, x(t), y0, x(t), unten, { 'stroke-width': 1, stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  o.spuren.forEach((sp, i) => {
    const y = yu(i), f = sp.farbe ?? C.V, Y = (v: number) => y - H * v;
    L(s, X0, y, X1 + 6, y, { 'stroke-width': 1, stroke: C.GRAU });
    T(s, X0 - 46, y - H / 2 + 6, sp.n, { 'text-anchor': 'end', ...FETT });
    T(s, X0 - 10, y + 6, sp.weg ? 'ein' : '0', { 'text-anchor': 'end', fill: C.GRAU });
    T(s, X0 - 10, y - H + 8, sp.weg ? 'aus' : '1', { 'text-anchor': 'end', fill: C.GRAU });
    let d: string;
    if (sp.weg) d = sp.weg.map(([t, v], k) => `${k ? 'L' : 'M'}${x(t)},${Y(v)}`).join(' ');
    else {
      d = `M${X0},${y}`;
      for (const [a, b] of sp.an ?? []) d += a <= 0 ? ` M${X0},${Y(1)} L${x(b)},${Y(1)}${b < o.max ? ` L${x(b)},${y}` : ''}` : ` L${x(a)},${y} L${x(a)},${Y(1)} L${x(b)},${Y(1)}${b < o.max ? ` L${x(b)},${y}` : ''}`;
      const ende = sp.an?.length ? sp.an[sp.an.length - 1][1] : 0;
      if (ende < o.max) d += ` L${x(sp.bis ?? o.max)},${y}`;
    }
    s.append(el('path', { d, fill: 'none', stroke: f, 'stroke-width': 3 }));
    if (sp.frage) {
      const [a, b] = sp.frage;
      R(s, x(a), y - H - 4, x(b) - x(a), H + 4, '#fff', { stroke: C.V, 'stroke-dasharray': '6 4' });
      T(s, (x(a) + x(b)) / 2, y - 12, '?', { ...MITTE, ...FETT, fill: C.V, 'font-size': 22 });
    }
  });
  for (const m of o.marken ?? []) {
    const y = yu(m.zeile) - 12;
    L(s, x(m.t1), y, x(m.t2), y, { stroke: C.L, 'stroke-width': 1.5, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    T(s, (x(m.t1) + x(m.t2)) / 2, y - 6, m.text, { ...MITTE, fill: C.L, ...FETT });
  }
  if (o.skala === 2) for (let t = 1; t < o.max; t += 2) L(s, x(t), unten - 4, x(t), unten + 1, { 'stroke-width': 1.5 }); // ganze Sekunden zwischen den Zahlen
  if (o.skala) for (let t = 0; t <= o.max; t += o.skala) {
    L(s, x(t), unten - 6, x(t), unten + 2); T(s, x(t), unten + 20, String(t), { ...MITTE, fill: C.GRAU });
  }
  T(s, X1 + 12, unten + (o.skala ? 20 : 6), o.skala ? 's' : 't', { fill: C.GRAU, 'font-style': o.skala ? 'normal' : 'italic' });
  return s;
}

/** Zylinder als Bauteil (kein Schaltzeichen), Kolbenstange nach rechts (1), links (−1) oder unten (0). */
function zyl(s: S, x: number, y: number, w: number, h: number, dir: 1 | -1 | 0, stange: number) {
  const st = { fill: '#e8edf2' };
  if (dir === 0) { R(s, x + w / 2 - 6, y + h, 12, stange, st.fill); R(s, x, y, w, h, C.STAHL); R(s, x - 3, y, w + 6, 10, C.GESTELL); R(s, x - 3, y + h - 10, w + 6, 10, C.GESTELL); return; }
  R(s, dir > 0 ? x + w : x - stange, y + h / 2 - 6, stange, 12, st.fill);
  R(s, x, y, w, h, C.STAHL); R(s, x, y - 3, 10, h + 6, C.GESTELL); R(s, x + w - 10, y - 3, 10, h + 6, C.GESTELL);
}
const boden = (s: S, x: number, y: number, w: number) => { L(s, x, y, x + w, y); for (let i = x + 6; i < x + w; i += 16) L(s, i, y, i - 8, y + 9, { 'stroke-width': 1 }); };

// ---------- ep29, ep30: Zeitrelais lesen ----------
type Art = 'es' | 'eo' | 'as' | 'ao';
const ARTEN: Record<Art, { rueck: boolean; art: 's' | 'o'; an: [number, number][]; name: string; nr: string }> = {
  es: { rueck: false, art: 's', an: [[4, 7]], name: 'einschaltverzögertes Relais, Schliesser', nr: '7–8' },
  eo: { rueck: false, art: 'o', an: [[0, 4], [7, 12]], name: 'einschaltverzögertes Relais, Öffner', nr: '5–6' },
  as: { rueck: true, art: 's', an: [[2, 9]], name: 'ausschaltverzögertes Relais, Schliesser', nr: '7–8' },
  ao: { rueck: true, art: 'o', an: [[0, 2], [9, 12]], name: 'ausschaltverzögertes Relais, Öffner', nr: '5–6' },
};
const VERLAUF: Record<Art, string> = {
  es: 'Dieser Kontakt schliesst verzögert und öffnet sofort: einschaltverzögerter Schliesser.',
  eo: 'Dieser Kontakt öffnet verzögert und schliesst sofort: einschaltverzögerter Öffner.',
  as: 'Dieser Kontakt schliesst sofort und öffnet verzögert: ausschaltverzögerter Schliesser.',
  ao: 'Dieser Kontakt öffnet sofort und schliesst verzögert: ausschaltverzögerter Öffner.',
};
const BUCHST = ['a', 'b', 'c', 'd'];
const kontaktZ = (x: number, y: number, a: Art): TKontakt => ({ t: 'kontakt', n: '–KF1', x, y, art: ARTEN[a].art, bet: ARTEN[a].rueck ? 'zeitrueck' : 'zeit' });
const spuleZ = (x: number, y: number, a: Art): TLast => ({ t: 'last', n: '–KF1', x, y, art: 'zeit', rueck: ARTEN[a].rueck });
function bildZeichen(a: Art, folge: Art[], nur = false): S {
  const spuren: Spur[] = [{ n: 'Spule', an: [[2, 7]], farbe: C.INK }, ...folge.map((x, i) => ({ n: nur ? 'Kontakt' : BUCHST[i], an: ARTEN[x].an }))];
  const y0 = 104, s = blatt(y0 + spuren.length * ZH + 34, 'Schaltzeichen eines Zeitrelais und Zeitdiagramme');
  zeichneTeil(s, spuleZ(200, 14, a)); zeichneTeil(s, kontaktZ(420, 14, a));
  T(s, 232, 50, 'Spule', { fill: C.GRAU }); T(s, 450, 50, 'Kontakt', { fill: C.GRAU });
  return diagramm({ titel: '', max: 12, spuren, hilfe: [2, 7], y0, ...(nur ? { marken: [ARTEN[a].rueck ? { t1: 7, t2: 9, zeile: 1, text: 't' } : { t1: 2, t2: 4, zeile: 1, text: 't' }] } : {}) }, s);
}

interface P30 { aus: boolean; t: number; l1: number; o: number[]; q: number[] }
const S2 = 11, L2 = 2;
const erste = (p: P30): [number, number] => (p.aus ? [1, 1 + p.l1 + p.t] : [1 + p.t, 1 + p.l1]);
const bild30 = (p: P30, fertig = false): S => diagramm({
  titel: 'Signal-Zeit-Diagramm eines Zeitrelais', max: 18, skala: 2,
  hilfe: [1, 1 + p.l1, S2, S2 + L2],
  spuren: [
    { n: 'E', an: [[1, 1 + p.l1], [S2, S2 + L2]], farbe: C.INK },
    fertig ? { n: 'A', an: p.aus ? [erste(p), [S2, S2 + L2 + p.t]] : [erste(p)] } : { n: 'A', an: [erste(p)], bis: S2 - 0.4, frage: [S2 - 0.4, 17.8] },
  ],
  ...(fertig ? { marken: [p.aus ? { t1: 1 + p.l1, t2: 1 + p.l1 + p.t, zeile: 1, text: `${p.t} s` } : { t1: 1, t2: 1 + p.t, zeile: 1, text: `${p.t} s` }] } : {}),
});

// ---------- ep31: Silo-Schieber, Taster lange halten ----------
const silo: PlanDef = {
  k: 'Relais wählen und Leitungen verbinden', hoehe: 560,
  teile: [
    { t: 'zyl', n: '–MM1', x: 190, y: 40 },
    { t: 'ventil', n: '–QM1', x: 190, y: 150, art: '5/2', links: 'magnet', rechts: 'magnet', mb: ['–MB1', '–MB2'] },
    { t: 'quelle', x: 190, x2: 290, y: 240 },
    { t: 'netz', x: 90, x2: 560, yo: 310, yu: 525, pfade: [180, 330, 480] },
    { t: 'kontakt', n: '–SF1', x: 180, y: 330, art: 's' },
    { t: 'last', n: '–KF1', x: 180, y: 440, art: 'zeit' },
    { t: 'kontakt', n: '–KF1', id: 'KF1k', x: 330, y: 330, art: 's', bet: 'zeit', nr: ['17', '18'] },
    { t: 'last', n: '–MB1', x: 330, y: 440, art: 'magnet' },
    { t: 'kontakt', n: '–SF2', x: 480, y: 330, art: 's' },
    { t: 'last', n: '–MB2', x: 480, y: 440, art: 'magnet' },
  ],
  fest: ['P > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B', '–SF1.o > +', '–SF2.o > +', '–MB1.u > -', '–MB2.u > -'],
  plaetze: [{
    teil: '–KF1', name: 'Spule am Platz –KF1',
    optionen: [
      { id: 'aus', label: 'Ausschaltverzögertes Relais', aendert: { art: 'zeit', rueck: true }, msg: 'Dieses Relais zieht sofort an und fällt verzögert ab. Schon ein kurzes Antippen würde den Schieber öffnen.' },
      { id: 'ein', label: 'Einschaltverzögertes Relais', aendert: { art: 'zeit', rueck: false } },
      { id: 'ohne', label: 'Relais ohne Verzögerung', aendert: { art: 'relais' }, msg: 'Dieses Relais zieht sofort an. Schon ein kurzes Antippen würde den Schieber öffnen.' },
    ],
    richtig: 'ein', warum: 'Einschaltverzögert: Der Kontakt schliesst erst, wenn die Spule die ganze Zeit Strom hatte.',
  }],
  soll: [
    ['–SF1.u > –KF1.o', 'Der Taster gibt der Spule Strom. Die Zeit beginnt zu laufen.'],
    ['–KF1.u > -', 'Die Spule braucht auch 0 V, sonst fliesst kein Strom.'],
    ['KF1k.o > +', 'Der Kontakt des Zeitrelais braucht 24 V.'],
    ['KF1k.u > –MB1.o', 'Nach Ablauf der Zeit bekommt –MB1 Strom. Der Zylinder fährt aus.'],
    ['–SF2.u > –MB2.o', '–SF2 schaltet das Impulsventil ohne Verzögerung zurück.'],
  ],
  faelle: [
    { name: 'Zu kurz', schritte: [{ tippe: ['–SF1'], dann: { '–MM1': 0 } }] },
    { name: 'Lange gehalten', schritte: [{ druecke: ['–SF1'], dann: { '–MM1': 1 } }, { los: ['–SF1'], dann: { '–MM1': 1 } }, { tippe: ['–SF2'], dann: { '–MM1': 0 } }] },
  ],
};
function bildSilo(): S {
  const s = blatt(230, 'Silo mit Schieber und Zylinder');
  P(s, 'M150,20 L150,70 L205,130 L245,130 L300,70 L300,20', '#eef2f6');
  P(s, 'M152,44 L152,69 L206,128 L244,128 L298,69 L298,44 Q225,30 152,44 Z', C.HOLZ, { 'stroke-width': 1 });
  // Schieber im Schnitt: Die Öffnung liegt rechts neben dem Auslauf. Fährt –MM1 aus, kommt sie unter das Silo.
  R(s, 196, 132, 94, 12, C.STAHL); R(s, 330, 132, 40, 12, C.STAHL); L(s, 290, 132, 330, 132, { 'stroke-width': 1 }); L(s, 290, 144, 330, 144, { 'stroke-width': 1 });
  zyl(s, 420, 119, 130, 38, -1, 50);
  P(s, 'M170,166 L180,212 L270,212 L280,166', '#eef2f6');
  boden(s, 130, 213, 200);
  T(s, 140, 30, 'Silo', { ...FETT, 'text-anchor': 'end' }); T(s, 186, 143, 'Schieber', { 'text-anchor': 'end', ...FETT });
  T(s, 485, 104, '–MM1', { ...MITTE, ...FETT }); L(s, 310, 138, 330, 104, { 'stroke-width': 1 }); T(s, 312, 98, 'Öffnung');
  L(s, 390, 186, 330, 186, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') }); T(s, 400, 192, '–MM1 fährt aus: offen', { fill: C.V });
  return s;
}
const wegSilo = (t: number): S => diagramm({
  titel: 'Zeitdiagramm Silo: kurz getippt und lange gehalten', max: 14, hilfe: [5, 5 + t],
  spuren: [
    { n: '–SF1', an: [[1, 2], [5, 6 + t]], farbe: C.INK }, { n: '–KF1', an: [[5 + t, 6 + t]] }, { n: '–MB1', an: [[5 + t, 6 + t]] },
    { n: '–MM1', weg: [[0, 0], [5 + t, 0], [6.5 + t, 1], [14, 1]], farbe: C.L },
  ],
  marken: [{ t1: 5, t2: 5 + t, zeile: 1, text: `${t} s` }],
});

// ---------- ep32: Griff aufkleben ----------
const kleben = (t: number): PlanDef => ({
  hoehe: 645,
  teile: [
    { t: 'zyl', n: '–MM1', x: 190, y: 50, bg: ['–BG1', '–BG2'] },
    { t: 'ventil', n: '–QM1', x: 190, y: 160, art: '5/2', links: 'magnet', rechts: 'magnet', mb: ['–MB1', '–MB2'] },
    { t: 'quelle', x: 190, x2: 290, y: 250 },
    { t: 'netz', x: 90, x2: 580, yo: 320, yu: 620, pfade: [170, 290, 400, 520] },
    { t: 'kontakt', n: '–SF1', x: 170, y: 340, art: 's' },
    { t: 'kontakt', n: '–BG1', x: 170, y: 435, art: 's', bet: 'sensor', betaetigt: true },
    { t: 'last', n: '–MB1', x: 170, y: 540, art: 'magnet' },
    { t: 'kontakt', n: '–BG2', x: 290, y: 340, art: 's', bet: 'sensor' },
    { t: 'last', n: '–KF1', x: 290, y: 540, art: 'zeit' },
    { t: 'last', n: '–PF1', x: 400, y: 540, art: 'leuchte' },
    { t: 'kontakt', n: '–KF1', id: 'KF1k', x: 520, y: 340, art: 's', bet: 'zeit', nr: ['17', '18'] },
    { t: 'last', n: '–MB2', x: 520, y: 540, art: 'magnet' },
  ],
  fest: ['P > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B', '–SF1.o > +', '–BG2.o > +', '–MB1.u > -', '–KF1.u > -', '–PF1.u > -', '–MB2.u > -', '–BG2.u > –PF1.o'],
  // –PF1 ist fest verbunden: Eine Leuchte am Kontakt 17–18 (leuchtet erst nach der Presszeit) fällt im Probelauf nicht auf, weil die Zeit dort immer ganz abläuft.
  soll: [
    ['–SF1.u > –BG1.o', '–BG1 liegt in Reihe zu –SF1. Ein Hub beginnt nur, wenn der Stempel oben steht.'],
    ['–BG1.u > –MB1.o', 'Ein kurzer Impuls auf –MB1 genügt. Das Impulsventil speichert die Stellung.'],
    ['–BG2.u > –KF1.o', `Unten startet –BG2 das Zeitrelais. Die ${t} s laufen. Die Spule liegt parallel zur Leuchte –PF1.`],
    ['KF1k.o > +', 'Der Kontakt des Zeitrelais braucht 24 V.'],
    ['KF1k.u > –MB2.o', 'Nach der Presszeit bekommt –MB2 Strom. Der Stempel fährt zurück.'],
  ],
  faelle: [
    { schritte: [{ tippe: ['–SF1'], weg: { '–MM1': [0, 1, 0] }, dann: { '–PF1': 0 } }] },
    { name: 'Leuchte prüfen', schritte: [{ druecke: ['–BG2'], dann: { '–PF1': 1 } }, { los: ['–BG2'], dann: { '–PF1': 0 } }] },
    { name: 'Kurzer Störimpuls an –BG2 beim Start', schritte: [{ tippe: ['–SF1', '–BG2'], weg: { '–MM1': [0, 1, 0] } }] },
    { name: '–SF1 bleibt gedrückt', schritte: [{ druecke: ['–SF1'], weg: { '–MM1': 'dauernd' } }] },
  ],
});
function bildKleben(): S {
  const s = blatt(270, 'Klebevorrichtung: Stempel presst einen Griff auf einen Deckel');
  P(s, 'M150,250 L150,14 L390,14 L390,36 L180,36 L180,250 Z', C.GESTELL);
  zyl(s, 280, 36, 52, 96, 0, 34); R(s, 262, 166, 88, 14, '#e8edf2');
  P(s, 'M268,214 L268,190 Q268,182 276,182 L336,182 Q344,182 344,190 L344,214 L330,214 L330,196 L282,196 L282,214 Z', C.STAHL);
  R(s, 226, 218, 160, 12, C.HOLZ); R(s, 210, 230, 192, 20, C.GESTELL);
  L(s, 268, 216, 282, 216, { stroke: C.V, 'stroke-width': 4 }); L(s, 330, 216, 344, 216, { stroke: C.V, 'stroke-width': 4 });
  boden(s, 120, 251, 330);
  R(s, 336, 50, 10, 18, C.INK); R(s, 336, 98, 10, 18, C.INK);
  L(s, 348, 59, 420, 59, { 'stroke-width': 1 }); T(s, 426, 65, '–BG1 (oben)', FETT);
  L(s, 348, 107, 420, 107, { 'stroke-width': 1 }); T(s, 426, 113, '–BG2 (unten)', FETT);
  T(s, 270, 90, '–MM1', { 'text-anchor': 'end', ...FETT });
  L(s, 352, 173, 420, 160, { 'stroke-width': 1 }); T(s, 426, 164, 'Stempel');
  L(s, 345, 200, 420, 194, { 'stroke-width': 1 }); T(s, 426, 198, 'Griff');
  L(s, 387, 224, 420, 224, { 'stroke-width': 1 }); T(s, 426, 230, 'Deckel');
  return s;
}
const wegKleben = (t: number): S => diagramm({
  titel: 'Zeitdiagramm der Klebevorrichtung', max: 14, hilfe: [3, 3 + 6],
  spuren: [
    { n: '–SF1', an: [[1, 1.6]], farbe: C.INK }, { n: '–MM1', weg: [[0, 0], [1, 0], [3, 1], [9.2, 1], [11.2, 0], [14, 0]], farbe: C.L },
    { n: '–BG2', an: [[3, 9.4]] }, { n: '–PF1', an: [[3, 9.4]] }, { n: '–MB2', an: [[9, 9.4]] },
  ],
  marken: [{ t1: 3, t2: 9, zeile: 2, text: `t = ${t} s` }],
});

// ---------- ep33: Schiebetür mit Nachlauf ----------
const tuer: PlanDef = {
  k: 'Kontakte wählen und Leitungen verbinden', hoehe: 550,
  teile: [
    { t: 'zyl', n: '–MM1', x: 170, y: 40 },
    { t: 'ventil', n: '–QM1', x: 170, y: 150, art: '5/2', links: 'magnet', rechts: 'feder', mb: ['–MB1'] },
    { t: 'quelle', x: 170, x2: 270, y: 240 },
    { t: 'netz', x: 90, x2: 540, yo: 310, yu: 525, pfade: [170, 320, 470] },
    { t: 'kontakt', n: '–SF1', x: 170, y: 330, art: 's' },
    { t: 'last', n: '–KF1', x: 170, y: 440, art: 'zeit', rueck: true },
    { t: 'kontakt', n: '–KF1', id: 'KF1a', x: 320, y: 330, art: 's', bet: 'zeitrueck', nr: ['17', '18'] },
    { t: 'last', n: '–MB1', x: 320, y: 440, art: 'magnet' },
    { t: 'kontakt', n: '–KF1', id: 'KF1b', x: 470, y: 330, art: 'o', bet: 'zeitrueck', nr: ['25', '26'] },
    { t: 'last', n: '–PF1', x: 470, y: 440, art: 'leuchte' },
  ],
  fest: ['P > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B', '–SF1.o > +', '–KF1.u > -', '–MB1.u > -', '–PF1.u > -'],
  plaetze: [
    {
      teil: 'KF1a', name: 'Kontakt –KF1 im Strompfad 2',
      optionen: [
        { id: 's', label: 'Schliesser 17–18', aendert: { art: 's', nr: ['17', '18'] } },
        { id: 'o', label: 'Öffner 15–16', aendert: { art: 'o', nr: ['15', '16'] }, msg: 'Mit einem Öffner hat –MB1 schon in der Grundstellung Strom. Die Tür wäre immer offen.' },
      ],
      richtig: 's', warum: 'Der Magnet soll Strom haben, solange das Relais angezogen ist: Schliesser.',
    },
    {
      teil: 'KF1b', name: 'Kontakt –KF1 im Strompfad 3',
      optionen: [
        { id: 's', label: 'Schliesser 27–28', aendert: { art: 's', nr: ['27', '28'] }, msg: 'Mit einem Schliesser leuchtet –PF1 bei offener statt bei geschlossener Tür.' },
        { id: 'o', label: 'Öffner 25–26', aendert: { art: 'o', nr: ['25', '26'] } },
      ],
      richtig: 'o', warum: 'Die rote Leuchte brennt, solange das Relais nicht angezogen ist: Öffner.',
    },
  ],
  soll: [
    ['–SF1.u > –KF1.o', 'Der Taster gibt der Spule Strom. Das Relais zieht sofort an.'],
    ['KF1a.o > +', 'Der Schliesser braucht 24 V.'],
    ['KF1a.u > –MB1.o', 'Solange –KF1 angezogen ist, hat –MB1 Strom. Die Tür bleibt offen.'],
    ['KF1b.o > +', 'Der Öffner braucht 24 V.'],
    ['KF1b.u > –PF1.o', 'Fällt das Relais ab, schliesst der Öffner. Die rote Leuchte geht an.'],
  ],
  faelle: [
    { schritte: [{ dann: { '–MM1': 0, '–PF1': 1 } }, { druecke: ['–SF1'], dann: { '–MM1': 1, '–PF1': 0 } }, { los: ['–SF1'], dann: { '–MM1': 0, '–PF1': 1 } }] },
    { name: 'Nachlauf', schritte: [{ tippe: ['–SF1'], weg: { '–MM1': [0, 1, 0] } }] },
  ],
};
function bildTuer(): S {
  const s = blatt(225, 'Strahlkabine mit Schiebetür und Zylinder');
  R(s, 142, 60, 210, 146, '#eef2f6'); R(s, 148, 82, 90, 124, 'none', { 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }); R(s, 240, 82, 92, 124, C.STAHL); L(s, 148, 76, 340, 76, { 'stroke-width': 4 });
  L(s, 252, 130, 252, 160, { 'stroke-width': 4 });
  zyl(s, 430, 32, 120, 34, -1, 146); P(s, 'M286,43 L286,82', 'none', { 'stroke-width': 6, stroke: C.GRAU });
  boden(s, 100, 207, 280);
  T(s, 470, 116, '–MM1 fährt aus:', { fill: C.V }); T(s, 470, 138, 'Tür auf', { fill: C.V }); L(s, 456, 122, 380, 122, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
  T(s, 490, 22, '–MM1', { ...MITTE, ...FETT });
  s.append(el('circle', { cx: 118, cy: 90, r: 11, fill: '#f4c7c3', stroke: C.INK, 'stroke-width': 2 })); T(s, 100, 96, '–PF1', { 'text-anchor': 'end', ...FETT });
  R(s, 108, 136, 20, 26, '#fff'); s.append(el('circle', { cx: 118, cy: 149, r: 6, fill: C.GRAU })); T(s, 100, 156, '–SF1', { 'text-anchor': 'end', ...FETT });
  return s;
}
const wegTuer = (d: number, t: number): S => {
  const m = d + t + 5;
  return diagramm({
    titel: 'Zeitdiagramm der Schiebetür', max: m, hilfe: [1, 1 + d, 1 + d + t],
    spuren: [
      { n: '–SF1', an: [[1, 1 + d]], farbe: C.INK }, { n: '–KF1', an: [[1, 1 + d + t]] },
      { n: '–MM1', weg: [[0, 0], [1, 0], [2.2, 1], [1 + d + t, 1], [2.2 + d + t, 0], [m, 0]], farbe: C.L }, { n: '–PF1', an: [[0, 1], [1 + d + t, m]] },
    ],
    marken: [{ t1: 1 + d, t2: 1 + d + t, zeile: 1, text: `${t} s` }],
  });
};

// ---------- ep34, ep35: Sensoren ----------
const SENSOR = ['Induktiver Sensor', 'Kapazitiver Sensor', 'Optischer Sensor', 'Ultraschallsensor', 'Magnetischer Sensor'];
const PRINZIP = ['Metall stört sein magnetisches Streufeld.', 'Ein Stoff stört sein elektrisches Streufeld.', 'Ein Teil unterbricht seinen Lichtstrahl.', 'Er wertet die Laufzeit des Schalls aus.', 'Ein Dauermagnet schaltet seinen Kontakt.'];
/** Art des Sensors unter der Raute (TB S. 449). (x, y) = Mitte */
function sensorArt(s: S, x: number, y: number, i: number) {
  if (i === 0) P(s, `M${x - 20},${y + 6} v-5 a5,6 0 0 1 10,0 a5,6 0 0 1 10,0 a5,6 0 0 1 10,0 a5,6 0 0 1 10,0 v5`);
  if (i === 1) { L(s, x - 20, y, x - 4, y); L(s, x + 4, y, x + 20, y); L(s, x - 4, y - 10, x - 4, y + 10); L(s, x + 4, y - 10, x + 4, y + 10); }
  if (i === 2) for (const [dx, r] of [[-14, 1], [-2, 1], [12, -1], [24, -1]] as const) { // Sender: Pfeil nach unten, Empfänger: Pfeil nach oben
    const a: [number, number] = [x + dx, y - 10], b: [number, number] = [x + dx - 12, y + 10], [q, z] = r > 0 ? [a, b] : [b, a];
    L(s, q[0], q[1], z[0], z[1]); const w = Math.atan2(z[1] - q[1], z[0] - q[0]);
    P(s, `M${z[0]},${z[1]} L${z[0] - 9 * Math.cos(w - 0.45)},${z[1] - 9 * Math.sin(w - 0.45)} L${z[0] - 9 * Math.cos(w + 0.45)},${z[1] - 9 * Math.sin(w + 0.45)} Z`, C.INK, { 'stroke-width': 1 });
  }
  if (i === 3) { R(s, x - 5, y - 11, 10, 22); for (const d of [-1, 1]) { L(s, x + d * 11, y - 9, x + d * 11, y + 9); L(s, x + d * 11, y, x + d * 22, y); } }
  if (i === 4) P(s, `M${x - 15},${y - 7} h9 v7 h12 v-7 h9 v15 h-30 Z`, C.INK);
}
function raute(s: S, x: number, y: number, r = 17) {
  P(s, `M${x - r},${y} L${x},${y - r} L${x + r},${y} L${x},${y + r} Z`, '#fff');
  for (const d of [-4, 4]) L(s, x + d, y - r + 7, x + d, y + r - 7);
}
const TAFEL = ['A', 'B', 'C', 'D', 'E'];
/** Fünf Schaltzeichen ohne Namen. */
function sensorTafel(o: number[], mark = -1): S {
  const s = blatt(140, 'Fünf Schaltzeichen von Sensoren, A bis E');
  o.forEach((i, k) => {
    const x = 24 + k * 122;
    R(s, x, 10, 92, 92, i === mark ? '#fdf1e8' : '#fff', i === mark ? { stroke: C.V, 'stroke-width': 3 } : {});
    raute(s, x + 46, 36); sensorArt(s, x + 46, 80, i);
    T(s, x + 46, 128, TAFEL[k], { ...MITTE, ...FETT, 'font-size': 20 });
  });
  return s;
}
/** Situation: Text, richtiger Sensor, warum die anderen nicht passen (Index wie SENSOR). */
const SITUATION: { text: string; r: number; warum: string; nein: Record<number, string> }[] = [
  {
    text: 'Ein Pneumatikzylinder hat ein Rohr aus Aluminium. In den Kolben ist ein Dauermagnet eingebaut. Der Sensor wird <b>aussen auf das Rohr</b> geklemmt und soll melden, dass der Kolben hinten steht.', r: 4,
    warum: 'Das Feld des Dauermagneten geht durch das Aluminiumrohr. Es schaltet den Reedkontakt.',
    nein: { 0: 'Er würde schon auf das Metallrohr reagieren, nicht auf den Kolben.', 1: 'Er würde schon auf das Rohr reagieren, nicht auf den Kolben.', 2: 'Licht geht nicht durch das Rohr.', 3: 'Der Schall würde am Rohr zurückgeworfen, nicht am Kolben.' },
  },
  {
    text: 'Eine Spritzgussmaschine bekommt Kunststoffgranulat aus einem Trichter mit dünner, undurchsichtiger Kunststoffwand. Der Sensor sitzt <b>aussen direkt an der Wand</b> und soll melden, ob dahinter noch Granulat liegt.', r: 1,
    warum: 'Der kapazitive Sensor erfasst auch Nichtmetalle und körnige Stoffe, bei kleinem Abstand auch durch eine dünne Kunststoffwand.',
    nein: { 0: 'Er reagiert nur auf Metall. Granulat aus Kunststoff erkennt er nicht.', 2: 'Die undurchsichtige Wand versperrt dem Licht den Weg.', 3: 'Er braucht freie Luft und Abstand. Die Wand würde den Schall zurückwerfen.', 4: 'Granulat ist kein Dauermagnet.' },
  },
  {
    text: 'Ein Schlitten aus Stahl fährt bis 3 mm vor den Sensor. Der Schaltpunkt muss sehr genau sein. <b>Kühlschmierstoff spritzt</b> auf den Sensor und darf ihn nicht auslösen. Späne gibt es an dieser Stelle keine.', r: 0,
    warum: 'Der induktive Sensor reagiert nur auf Metall, schaltet sehr genau und ist unempfindlich gegen Schmutz.',
    nein: { 1: 'Er erfasst auch Flüssigkeiten. Der Kühlschmierstoff könnte ihn auslösen.', 2: 'Er ist empfindlich gegen Schmutz. Spritzer stören den Lichtstrahl.', 3: 'Er misst erst ab etwa 60 mm (TB S. 449) und schaltet langsamer.', 4: 'Der Schlitten ist kein Dauermagnet.' },
  },
  {
    text: 'Zwischen zwei Säulen liegen <b>8 m</b>. An beiden Säulen ist Platz für ein Gerät. Fährt ein Stapler mit einem Karton hindurch, soll das Tor offen bleiben. Die Halle ist sauber und trocken.', r: 2,
    warum: 'Die Einweg-Lichtschranke hat Sender und Empfänger an zwei Stellen und reicht bis 40 m. Die 2 m im Tabellenbuch gelten für Lichttaster.',
    nein: { 0: 'Er reicht nur wenige Millimeter bis Zentimeter weit und reagiert nur auf Metall.', 1: 'Er reicht nur wenige Zentimeter weit.', 3: 'Er reicht höchstens etwa 6 m weit.', 4: 'Der Stapler ist kein Dauermagnet, und der Abstand ist viel zu gross.' },
  },
  {
    text: 'Flaschen aus <b>klarem Glas</b> laufen im Abstand von 300 mm am Sensor vorbei. In der Luft hängt feiner Nebel vom Waschen.', r: 3,
    warum: 'Schall wird auch von klarem Glas zurückgeworfen. Dunst, Staub und Nebel stören kaum.',
    nein: { 0: 'Glas ist kein Metall, und der Abstand ist zu gross.', 1: 'Glas würde er erkennen, aber nur auf wenige Zentimeter.', 2: 'Licht geht durch klares Glas hindurch, und der Nebel stört den Strahl.', 4: 'Eine Glasflasche ist kein Dauermagnet.' },
  },
];

interface P35 { npn: boolean; oeff: boolean; d: number; o: number[]; q: number[] }
const kennung = (e: string, d: number, k: string, a: string) => `${e} 1 A${d} ${k} ${a} 2`;
/** Sensor mit drei Adern und Relais (Aufbau wie FK S. 584 Bild 1). */
function dreidraht(p: P35): S {
  const s = blatt(330, 'Sensor mit drei Anschlüssen und Relais –KF1'), yo = 40, yu = 290;
  for (const [y, n] of [[yo, '+24 V'], [yu, '0 V']] as const) { L(s, 120, y, 520, y); s.append(el('circle', { cx: 116, cy: y, r: 4, fill: '#fff', stroke: C.INK, 'stroke-width': 2 })); T(s, 104, y + 6, n, { 'text-anchor': 'end', ...FETT }); }
  L(s, 230, yo, 230, 110, { stroke: '#8a5a2b', 'stroke-width': 3 }); L(s, 230, 220, 230, yu, { stroke: C.L, 'stroke-width': 3 });
  R(s, 170, 110, 120, 110); raute(s, 202, 142); sensorArt(s, 202, 192, 0);
  // Kontakt im Sensor
  L(s, 256, 126, 256, 142); L(s, 256, 176, 256, 200);
  if (p.oeff) { L(s, 256, 142, 270, 142); L(s, 256, 176, 272, 138); } else L(s, 256, 176, 243, 145);
  L(s, 290, 165, 420, 165, { 'stroke-width': 3 });
  zeichneTeil(s, { t: 'last', n: '', x: 420, y: p.npn ? 75 : 195, art: 'relais' }); T(s, 446, (p.npn ? 75 : 195) + 36, '–KF1', FETT);
  if (p.npn) { L(s, 420, yo, 420, 75); L(s, 420, 135, 420, 165, { 'stroke-width': 3 }); } else { L(s, 420, 165, 420, 195, { 'stroke-width': 3 }); L(s, 420, 255, 420, yu); }
  for (const [x, y] of [[230, yo], [230, yu], [420, p.npn ? yo : yu]]) s.append(el('circle', { cx: x, cy: y, r: 4, fill: C.INK }));
  T(s, 240, 82, 'BN (braun)'); T(s, 240, 262, 'BU (blau)'); T(s, 302, p.npn ? 188 : 155, 'BK (schwarz)');
  T(s, 160, 172, '–BG1', { 'text-anchor': 'end', ...FETT });
  return s;
}

// ---------- ep36: Nietpresse mit NOT-AUS ----------
const nietpresse: PlanDef = {
  k: 'NOT-AUS wählen und Leitungen verbinden', hoehe: 735,
  teile: [
    { t: 'zyl', n: '–MM1', x: 170, y: 40 },
    { t: 'ventil', n: '–QM1', x: 170, y: 150, art: '5/2', links: 'magnet', rechts: 'feder', mb: ['–MB1'] },
    { t: 'quelle', x: 170, x2: 270, y: 240 },
    { t: 'netz', x: 90, x2: 540, yo: 310, yu: 710, pfade: [170, 310, 450] },
    { t: 'kontakt', n: '–SF1', x: 170, y: 335, art: 'o', bet: 'notaus', nr: ['1', '2'] },
    { t: 'kontakt', n: '–SF2', x: 170, y: 435, art: 's' },
    { t: 'last', n: '–KF1', x: 170, y: 625, art: 'relais' },
    { t: 'kontakt', n: '–KF1', id: 'KF1a', x: 310, y: 435, art: 's', bet: 'relais', nr: ['13', '14'] },
    { t: 'kontakt', n: '–KF1', id: 'KF1b', x: 450, y: 335, art: 's', bet: 'relais', nr: ['23', '24'] },
    { t: 'kontakt', n: '–SF3', x: 450, y: 435, art: 's' },
    { t: 'kontakt', n: '–BG1', x: 450, y: 530, art: 's', bet: 'sensor' },
    { t: 'last', n: '–MB1', x: 450, y: 625, art: 'magnet' },
  ],
  fest: ['P > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B', '–SF1.o > +', '–KF1.u > -', '–MB1.u > -', 'KF1b.o > +'],
  plaetze: [{
    teil: '–SF1', name: 'Kontakt des NOT-AUS –SF1',
    optionen: [
      { id: 'o', label: 'Öffner (1–2)', aendert: { art: 'o', nr: ['1', '2'] } },
      { id: 's', label: 'Schliesser (3–4)', aendert: { art: 's', nr: ['3', '4'] }, msg: 'Mit einem Schliesser zieht das Relais nur an, wenn der NOT-AUS gedrückt ist. Ein Drahtbruch bliebe unbemerkt.' },
    ],
    richtig: 'o', warum: 'NOT-AUS ist ein Öffner. Betätigen oder ein Drahtbruch unterbricht den Strom sicher.',
  }],
  soll: [
    ['–SF1.u > –SF2.o', 'Der NOT-AUS liegt vor allem anderen. Er trennt Taster und Haltekontakt vom Strom.'],
    ['–SF2.u > –KF1.o', '–SF2 schaltet das Freigabe-Relais ein.'],
    ['KF1a.o > –SF2.o', 'Der Haltekontakt beginnt nach dem NOT-AUS, nicht direkt an 24 V. Sonst könnte der NOT-AUS nichts abschalten.'],
    ['KF1a.u > –SF2.u', 'Der Haltekontakt liegt parallel zu –SF2. Die Freigabe bleibt gespeichert.'],
    ['KF1b.u > –SF3.o', 'Ohne Freigabe bekommt der START-Taster keinen Strom.'],
    ['–SF3.u > –BG1.o', 'Verriegelung: –BG1 liegt in Reihe. Bei offener Haube ist der Pfad unterbrochen.'],
    ['–BG1.u > –MB1.o', 'Erst wenn alle drei Kontakte geschlossen sind, bekommt –MB1 Strom.'],
  ],
  faelle: [
    { name: 'Ohne Quittieren', schritte: [{ druecke: ['–BG1', '–SF3'], dann: { '–MM1': 0 } }] },
    { name: 'Haube offen', schritte: [{ tippe: ['–SF2'], dann: { '–MM1': 0 } }, { druecke: ['–SF3'], dann: { '–MM1': 0 } }] },
    { name: 'Haube zu', schritte: [{ druecke: ['–BG1'], tippe: ['–SF2'], dann: { '–MM1': 0 } }, { druecke: ['–SF3'], dann: { '–MM1': 1 } }, { druecke: ['–SF1'], dann: { '–MM1': 0 } }, { druecke: ['–SF2'], dann: { '–MM1': 0 } }, { los: ['–SF2'], dann: { '–MM1': 0 } }, { los: ['–SF1'], dann: { '–MM1': 0 } }] },
  ],
};
function bildPresse(): S {
  const s = blatt(262, 'Nietpresse mit Schutzhaube und Bedienpult');
  P(s, 'M130,240 L130,14 L330,14 L330,34 L158,34 L158,240 Z', C.GESTELL);
  zyl(s, 224, 34, 50, 84, 0, 36); R(s, 236, 154, 26, 20, '#e8edf2');
  R(s, 190, 196, 120, 10, C.STAHL); R(s, 204, 206, 92, 10, C.STAHL); P(s, 'M243,190 h12 v30 h-12 Z', C.HOLZ); R(s, 176, 218, 146, 22, C.GESTELL);
  R(s, 172, 128, 164, 88, '#5b9bd5', { 'fill-opacity': 0.16, stroke: C.L }); R(s, 336, 196, 14, 18, C.INK);
  boden(s, 100, 241, 460);
  T(s, 288, 80, '–MM1', FETT); L(s, 337, 134, 366, 112, { 'stroke-width': 1 }); T(s, 370, 112, 'Schutzhaube'); T(s, 356, 212, '–BG1', FETT);
  R(s, 420, 154, 172, 56, '#fff'); R(s, 496, 210, 20, 30, C.GESTELL);
  s.append(el('rect', { x: 434, y: 166, width: 32, height: 32, fill: '#f6d743', stroke: C.INK }), el('circle', { cx: 450, cy: 182, r: 11, fill: '#d64541', stroke: C.INK, 'stroke-width': 2 }));
  for (const [x, f] of [[506, '#7fa8d8'], [562, '#8fc79a']] as const) s.append(el('circle', { cx: x, cy: 182, r: 11, fill: f, stroke: C.INK, 'stroke-width': 2 }));
  [450, 506, 562].forEach((x, i) => T(s, x, 146, `–SF${i + 1}`, { ...MITTE, ...FETT }));
  return s;
}

// ---------- ep37: 5/3-Wegeventil mit Sperrmittelstellung ----------
/** Aufbau wie FK S. 592 Bild 3: Hubtisch, 5/3-Wegeventil und handbetätigtes 3/2-Wegeventil davor. */
function sperrmitte(): S {
  const s = blatt(400, 'Pneumatikplan mit 5/3-Wegeventil und 3/2-Wegeventil');
  const vx = 200, vy = 160, bw = 66;
  const z = zylinder(s, 230, 40, 150, 40, { aus: 0.5 });
  const v = ventil(s, vx, vy, { art: '5/3', bw, h: 42, links: 'feder', rechts: 'feder', entlueft: true });
  antrieb(s, vx - 26, vy + 21, -1, 'magnet'); antrieb(s, vx + 3 * bw + 26, vy + 21, 1, 'magnet');
  const u = ventil(s, 234, 300, { art: '3/2o', bw: 50, h: 40, links: null, rechts: 'feder', entlueft: true, nummern: true });
  // –SJ1: Handbetätigung mit Raste. In Ruhe offen (1 nach 2), betätigt entlüftet es die Anlage.
  P(s, 'M234,316 H224 l-5,7 l-5,-7 H204'); L(s, 234, 325, 204, 325); P(s, 'M204,306 A16,16 0 0 0 204,335 Z', '#fff');
  const K = (a: [number, number], b: [number, number], y: number) => P(s, `M${a[0]},${a[1]} V${y} H${b[0]} V${b[1]}`);
  K(v.p[4], z.a, 112); K(v.p[2], z.b!, 112); K(v.p[1], u.p[2], 262);
  const q = u.p[1]; dreieck(s, 160, 372, 1, 0, 9); P(s, `M160,372 H${q[0]} V${q[1]}`);
  for (const [n, dx, dy, end] of [[4, 5, 6, 0], [2, 5, 6, 0], [5, -9, -2, 1], [1, 5, 24, 0], [3, 9, -2, 0]]) T(s, v.p[n][0] + dx, v.p[n][1] + dy, String(n), end ? { 'text-anchor': 'end' } : {});
  T(s, 222, 66, '–MM1', { 'text-anchor': 'end', ...FETT }); T(s, vx - 6, vy - 12, '–QM1', { 'text-anchor': 'end', ...FETT });
  T(s, vx - 54, vy + 27, '–MB1', { 'text-anchor': 'end', ...FETT }); T(s, vx + 3 * bw + 54, vy + 27, '–MB2', FETT);
  T(s, 180, 326, '–SJ1', { 'text-anchor': 'end', ...FETT });
  return s;
}
const VENTIL = ['5/2-Wegeventil, Magnet und Feder', '5/2-Wegeventil, zwei Magnete', '5/3-Wegeventil, Mitte gesperrt', '5/3-Wegeventil, Mitte entlüftet'];
const AUSFALL: { text: string; r: number; warum: string; nein: Record<number, string> }[] = [
  {
    text: 'Eine Klemmschiene soll bei Stromausfall <b>selbständig zurückfahren</b> und das Werkstück freigeben.', r: 0, warum: 'Die Feder schaltet das Ventil ohne Strom in die Grundstellung. Der Zylinder fährt ein.',
    nein: { 1: 'Das Impulsventil bleibt in seiner Stellung. Die Klemmschiene fährt nicht zurück.', 2: 'In der gesperrten Mitte bleibt der Kolben stehen. Er fährt nicht zurück.', 3: 'Ohne Druck fährt der Zylinder nicht von selbst zurück.' },
  },
  {
    text: 'Ein Spannzylinder hält ausgefahren ein Frästeil. Bei Stromausfall muss er <b>weiter mit vollem Netzdruck spannen</b>. Ist er gerade eingefahren, muss er eingefahren bleiben.', r: 1, warum: 'Das Impulsventil behält seine Stellung ohne Strom. Der Zylinder bleibt am Netz, ausgefahren oder eingefahren.',
    nein: { 0: 'Die Feder kann nur eine Stellung sichern, gespannt oder offen, nicht beide.', 2: 'Die Luft wäre nur eingesperrt. Bei einem Leck sinkt der Druck, denn das Netz ist getrennt.', 3: 'Der Zylinder wäre drucklos und würde das Teil loslassen.' },
  },
  {
    text: 'Ein waagrechter Schieber soll bei Stromausfall <b>sofort dort stehen bleiben</b>, wo er gerade ist, auch mitten im Hub.', r: 2, warum: 'Ohne Strom stellen die Federn das Ventil in die Mitte. Alle Anschlüsse sind gesperrt, der Kolben bleibt stehen.',
    nein: { 0: 'Die Feder würde umschalten. Der Schieber würde zurückfahren.', 1: 'Das Impulsventil behält seine Stellung. Der Schieber würde den Hub fertig fahren.', 3: 'Beide Kammern wären drucklos. Der Schieber könnte weiterrutschen.' },
  },
];

// ---------- ep38: Einzel- und Dauerzyklus ----------
const zyklus: PlanDef = {
  hoehe: 645,
  teile: [
    { t: 'zyl', n: '–MM1', x: 180, y: 50, bg: ['–BG1', '–BG2'] },
    { t: 'ventil', n: '–QM1', x: 180, y: 160, art: '5/2', links: 'magnet', rechts: 'magnet', mb: ['–MB1', '–MB2'] },
    { t: 'quelle', x: 180, x2: 280, y: 250 },
    { t: 'netz', x: 90, x2: 560, yo: 320, yu: 620, pfade: [180, 320, 470] },
    { t: 'kontakt', n: '–BG1', x: 180, y: 340, art: 's', bet: 'sensor', betaetigt: true },
    { t: 'kontakt', n: '–SF1', x: 180, y: 440, art: 's' },
    { t: 'last', n: '–MB1', x: 180, y: 540, art: 'magnet' },
    { t: 'kontakt', n: '–SF2', x: 320, y: 440, art: 's', bet: 'schalter' },
    { t: 'kontakt', n: '–BG2', x: 470, y: 340, art: 's', bet: 'sensor' },
    { t: 'last', n: '–MB2', x: 470, y: 540, art: 'magnet' },
  ],
  fest: ['P > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B', '–BG1.o > +', '–MB1.u > -', '–MB2.u > -'],
  soll: [
    ['–BG1.u > –SF1.o', 'Ein Hub darf nur beginnen, wenn der Zylinder hinten steht. –BG1 liegt darum in Reihe.'],
    ['–SF1.u > –MB1.o', 'Der Taster gibt einen kurzen Impuls auf –MB1. Das Impulsventil speichert ihn.'],
    ['–SF2.o > –SF1.o', 'Der Schalter liegt parallel zum Taster, aber nach –BG1.'],
    ['–SF2.u > –SF1.u', 'Eingeschaltet überbrückt –SF2 den Taster. Jeder Hub startet den nächsten.'],
    ['–BG2.o > +', 'Der vordere Sensor braucht 24 V.'],
    ['–BG2.u > –MB2.o', 'Vorne schaltet –BG2 den Magneten –MB2. Der Zylinder fährt zurück.'],
  ],
  faelle: [
    { name: 'Einzelzyklus', schritte: [{ tippe: ['–SF1'], weg: { '–MM1': [0, 1, 0] } }] },
    { name: '–SF1 bleibt gedrückt', schritte: [{ druecke: ['–SF1'], weg: { '–MM1': 'dauernd' } }] },
    { name: 'Dauerzyklus', schritte: [{ druecke: ['–SF2'], weg: { '–MM1': 'dauernd' } }, { los: ['–SF2'], dann: { '–MM1': 0 } }] },
  ],
};
function bildMagazin(): S {
  const s = blatt(215, 'Fallmagazin mit Schieber');
  zyl(s, 110, 128, 130, 38, 1, 66); R(s, 306, 138, 40, 18, C.GESTELL);
  R(s, 346, 24, 10, 108, C.GESTELL); R(s, 446, 24, 10, 108, C.GESTELL);
  for (let i = 0; i < 6; i++) R(s, 358, 38 + i * 20, 86, 18, C.HOLZ);
  R(s, 300, 158, 260, 14, C.STAHL); R(s, 320, 172, 16, 24, C.GESTELL); R(s, 520, 172, 16, 24, C.GESTELL); boden(s, 90, 197, 480);
  L(s, 470, 146, 540, 146, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
  T(s, 175, 112, '–MM1', { ...MITTE, ...FETT }); T(s, 468, 50, 'Magazin mit'); T(s, 468, 72, 'Brettchen'); T(s, 326, 120, 'Schieber', { ...MITTE, x: 300 });
  return s;
}

export const AUFGABEN: Task[] = [
  task<{ a: Art; f: number[]; o: number[]; q: number[] }>({
    id: 'ep29', karte: 'zeit', stufe: 1, familie: 'bild', src: `${FK('589')}, Tabellenbuch Metall S. 446–447`,
    title: 'Zeitrelais: Zeichen und Zeitdiagramm',
    gen: () => ({ a: pick(['es', 'eo', 'as', 'ao'] as const), f: mische(4), o: mische(3), q: mische(4) }),
    draw: (p) => bildZeichen(p.a, p.f.map((i) => (['es', 'eo', 'as', 'ao'] as const)[i])),
    text: () => 'Oben siehst du die Spule und einen Kontakt des Zeitrelais –KF1. Darunter steht, wann die Spule Strom hat. Die Verläufe a bis d zeigen, wann ein Kontakt geschlossen ist (1). Welcher Verlauf gehört zu diesem Kontakt?',
    asks: (p) => {
      const r = ARTEN[p.a], folge = p.f.map((i) => (['es', 'eo', 'as', 'ao'] as const)[i]), i = folge.indexOf(p.a);
      const REL: [string, string][] = [['Es zieht verzögert an.', 'Das Zeichen dafür ist das Kästchen mit Kreuz an der Spule.'], ['Es fällt verzögert ab.', 'Das Zeichen dafür ist das schwarze Kästchen an der Spule.'], ['Es tut beides verzögert.', 'Dafür stehen an der Spule beide Kästchen: schwarz und mit Kreuz.']];
      const k = r.rueck ? 1 : 0;
      return [
        auswahl('a) Was macht dieses Relais?', p.o, REL[k][0], REL.filter((_, j) => j !== k)),
        { kind: 'choice', k: 'b) Verlauf des Kontakts', opts: BUCHST, a: i, why: folge.map((x) => (x === p.a ? undefined : VERLAUF[x])) },
        auswahl('c) Funktionsziffern des Kontakts', p.q, r.nr, ([['7–8', 'Das ist ein Schliesser mit Verzögerung.'], ['5–6', 'Das ist ein Öffner mit Verzögerung.'], ['3–4', 'Das ist ein Schliesser ohne Verzögerung.'], ['1–2', 'Das ist ein Öffner ohne Verzögerung.']] as [string, string][]).filter(([n]) => n !== r.nr)),
      ];
    },
    tipps: () => ['Ist der Kontakt in Ruhe offen oder geschlossen? Schau, was der Verlauf ganz links zeigt.', 'Kästchen mit Kreuz: verzögert beim Einschalten. Schwarzes Kästchen: verzögert beim Ausschalten.', 'Schliesser verzögert = 7–8, Öffner verzögert = 5–6.'],
    loesung: (p) => [`Das ist ein ${ARTEN[p.a].name}. Im Tabellenbuch heisst die Spule «mit ${ARTEN[p.a].rueck ? 'Rückfallverzögerung' : 'Ansprechverzögerung'}».`, VERLAUF[p.a], `Funktionsziffern: ${ARTEN[p.a].nr}. Davor steht oft noch eine Ordnungsziffer, z. B. ${ARTEN[p.a].art === 's' ? '17–18' : '15–16'}.`],
    loesungsbild: (p) => bildZeichen(p.a, [p.a], true),
  }),
  task<P30>({
    id: 'ep30', karte: 'zeit', stufe: 2, familie: 'umgekehrt', src: FK('589'),
    title: 'Verzögerungszeit ablesen',
    gen: () => { const aus = Math.random() < 0.5; return { aus, t: pick([3, 4]), l1: aus ? pick([2, 5]) : pick([6, 7]), o: mische(3), q: mische(4) }; },
    draw: (p) => bild30(p),
    text: (p) => (p.aus
      ? 'An einer Schleifmaschine läuft eine Absaugung. E = Maschine läuft (Spule hat Strom). A = Schliesser des Zeitrelais, er schaltet die Absaugung ein. Lies das Diagramm. Danach läuft die Maschine nochmals kurz.'
      : 'Eine Dosieranlage füllt Becher. E = Sensor meldet einen Becher (Spule hat Strom). A = Schliesser des Zeitrelais, er öffnet das Füllventil. Lies das Diagramm. Danach steht ein Becher nur kurz am Platz.'),
    asks: (p) => [
      auswahl('a) Art des Relais', p.o, p.aus ? 'ausschaltverzögert' : 'einschaltverzögert', [p.aus ? ['einschaltverzögert', 'Dann käme A später als E. Hier kommen beide gleichzeitig.'] : ['ausschaltverzögert', 'Dann käme A gleichzeitig mit E und bliebe länger.'], ['ohne Verzögerung', 'Dann wären A und E genau gleich lang.']]),
      sek('b) Welche Zeit ist am Relais eingestellt?', p.t),
      sek('c) Wie lange ist A beim ersten Signal ein?', p.aus ? p.l1 + p.t : p.l1 - p.t),
      auswahl(`d) Wie lange ist A beim zweiten Signal (${L2} s) ein?`, p.q, p.aus ? `${L2 + p.t} s` : '0 s', ([
        [`${L2} s`, 'So lange dauert E. Das Zeitrelais verändert die Dauer von A.'], [`${p.t} s`, 'Das ist nur die eingestellte Zeit.'],
        p.aus ? ['0 s', 'Das Relais zieht sofort an, auch bei einem kurzen Signal.'] : [`${L2 + p.t} s`, 'So wäre es bei einem ausschaltverzögerten Relais.'],
      ] as [string, string][])),
    ],
    tipps: (p) => ['Vergleiche die Flanken: Kommt A später als E, oder geht A später als E?', 'Die eingestellte Zeit liegt zwischen den beiden verschobenen Flanken.', p.aus ? 'Nach jedem Ende von E läuft die Zeit nochmals ab.' : 'Ist das Signal kürzer als die eingestellte Zeit? Dann läuft die Zeit nie ganz ab.'],
    loesung: (p) => (p.aus
      ? ['A kommt gleichzeitig mit E und geht später: ausschaltverzögert (Nachlauf).', `Zwischen dem Ende von E und dem Ende von A liegen ${p.t} s.`, 't_E = Dauer von E, t_V = eingestellte Zeit, t_A = Dauer von A.', 't_A = t_E + t_V', `Erstes Signal: ${p.l1} s + ${p.t} s = ${p.l1 + p.t} s.`, `Zweites Signal: ${L2} s + ${p.t} s = ${L2 + p.t} s.`]
      : ['A kommt später als E und geht gleichzeitig: einschaltverzögert.', `Zwischen dem Anfang von E und dem Anfang von A liegen ${p.t} s.`, 't_E = Dauer von E, t_V = eingestellte Zeit, t_A = Dauer von A.', 't_A = t_E − t_V', `Erstes Signal: ${p.l1} s − ${p.t} s = ${p.l1 - p.t} s.`, `Zweites Signal: ${L2} s sind kürzer als ${p.t} s. Die Zeit läuft nicht ab, A bleibt aus (0 s).`]),
    loesungsbild: (p) => bild30(p, true),
  }),
  task<{ t: number }>({
    id: 'ep31', karte: 'zeit', stufe: 2, familie: 'bild', src: `${FK('588–589')} (eigene Vorrichtung)`,
    title: 'Silo-Schieber: Taster lange halten',
    gen: () => ({ t: pick([2, 3, 4]) }),
    draw: () => bildSilo(),
    text: (p) => `Niemand soll das Silo aus Versehen öffnen. Darum muss man –SF1 <b>${p.t} s lang halten</b>, erst dann fährt –MM1 aus und der Schieber öffnet. Nach dem Loslassen bleibt er offen. Ein kurzes Antippen bewirkt nichts. –SF2 schliesst den Schieber sofort. Wähle das Relais und verbinde den Stromlaufplan.`,
    asks: () => [schaltplan(silo)],
    tipps: () => ['Soll der Kontakt beim Drücken später schliessen oder beim Loslassen später öffnen?', 'Der Kontakt im Strompfad 2 zeigt dir mit dem Bogen die Richtung der Verzögerung.', 'Das Ventil hat zwei Magnete. Es speichert die Stellung, eine Selbsthaltung brauchst du nicht.'],
    loesung: (p) => ['Der Kontakt soll nach dem Drücken verspätet schliessen: einschaltverzögertes Relais.', '–SF1 schaltet die Spule –KF1.', `Nach ${p.t} s schliesst 17–18 und –MB1 bekommt Strom. Lässt du früher los, beginnt die Zeit wieder bei null.`, '–QM1 ist ein Impulsventil. Es bleibt nach dem Loslassen in seiner Stellung.', '–SF2 schaltet –MB2 direkt. Der Schieber schliesst sofort.'],
    loesungsbild: (p) => wegSilo(p.t),
  }),
  task<{ t: number; o: number[] }>({
    id: 'ep32', karte: 'zeit', stufe: 3, familie: 'kette', src: `${FK('588–589')} (eigene Vorrichtung)`,
    title: 'Griff aufkleben: Presszeit einstellen',
    gen: () => ({ t: pick([5, 8, 12]), o: mische(4) }),
    draw: () => bildKleben(),
    text: (p) => `Ein Stempel presst einen Griff auf einen Deckel. Du tippst auf –SF1. Steht der Stempel oben (–BG1), fährt –MM1 aus. Unten schaltet –BG2 die Leuchte –PF1 ein (schon verbunden) und startet die Presszeit von <b>${p.t} s</b>. Danach fährt der Stempel von selbst zurück. Ein kurzer Störimpuls von –BG2 darf ihn nicht zurückschicken. Bleibt –SF1 gedrückt, folgt Hub auf Hub.`,
    asks: (p) => [
      auswahl('a) Schau –QM1 im Plan an. Warum braucht es keine Selbsthaltung?', p.o, 'Das Ventil bleibt ohne Strom in seiner Stellung.', [['Der Sensor –BG1 hält den Magneten unter Strom.', '–BG1 öffnet, sobald der Kolben losfährt.'], ['Das Zeitrelais hält den Magneten unter Strom.', 'Das Zeitrelais schaltet erst –MB2 ein, nicht –MB1.'], ['Eine Feder hält das Ventil in seiner Stellung.', '–QM1 hat keine Feder, sondern zwei Magnete.']]),
      { ...schaltplan(kleben(p.t)), k: 'b) Leitungen verbinden' },
    ],
    tipps: () => ['Gehe den Ablauf durch: Was startet den Hub? Was startet die Zeit? Was startet den Rückhub?', '–BG1 liegt in Reihe zum Taster.', 'Spule –KF1 und Leuchte –PF1 liegen parallel am gleichen Sensor –BG2. Der Kontakt 17–18 schaltet –MB2.'],
    loesung: (p) => ['–SF1 und –BG1 in Reihe vor –MB1: Start nur, wenn der Stempel oben steht.', 'Das Impulsventil speichert. Der Stempel fährt auch nach dem Loslassen weiter.', 'Unten schliesst –BG2: Die Leuchte –PF1 geht an, das Zeitrelais –KF1 läuft.', `Nach ${p.t} s schliesst 17–18. –MB2 schaltet das Ventil um, der Stempel fährt zurück.`, '–BG2 öffnet beim Zurückfahren. Leuchte und Zeitrelais werden stromlos.', 'Warnung: Unter dem Stempel kann man sich die Finger quetschen. Eine echte Presse braucht dafür einen Schutz, z. B. eine Haube.'],
    loesungsbild: (p) => wegKleben(p.t),
  }),
  task<{ t: number; d: number }>({
    id: 'ep33', karte: 'zeit', stufe: 2, familie: 'bild', src: `${FK('589')} (eigene Vorrichtung)`,
    title: 'Schiebetür mit Nachlauf',
    gen: () => ({ t: pick([5, 6, 8]), d: pick([2, 3, 4]) }),
    draw: () => bildTuer(),
    text: (p) => `Du trägst ein Werkstück zur Strahlkabine. Ein Druck auf –SF1 öffnet die Tür sofort (–MM1 fährt aus). Nach dem Loslassen bleibt sie noch <b>${p.t} s offen</b> und schliesst dann von selbst. Die rote Leuchte –PF1 brennt, solange das Relais –KF1 nicht angezogen ist, also auch in der Grundstellung. Das Relais ist ausschaltverzögert. Strompfad 2 schaltet –MB1, Strompfad 3 schaltet –PF1.`,
    asks: (p) => [sek(`a) Du drückst –SF1 ${p.d} s lang. Wie lange hat –MB1 Strom?`, p.d + p.t), { ...schaltplan(tuer), k: 'b) Kontakte wählen und Leitungen verbinden' }],
    fehler: (p) => [{ ask: 0, v: p.t, msg: 'Die Zeit beginnt erst beim Loslassen. Dazu kommt die Zeit, in der du drückst.' }],
    tipps: () => ['Wann beginnt die Zeit zu laufen: beim Drücken oder beim Loslassen?', 'Welcher Kontakt ist geschlossen, solange das Relais angezogen ist? Den braucht der Magnet.', 'Die Leuchte braucht das Gegenteil: einen Öffner.'],
    loesung: (p) => ['t_E = so lange drückst du, t_V = eingestellte Zeit, t_A = so lange hat –MB1 Strom.', 't_A = t_E + t_V', `Das Relais zieht sofort an und fällt ${p.t} s nach dem Loslassen ab: ${p.d} s + ${p.t} s = ${p.d + p.t} s.`, 'Schliesser 17–18 vor –MB1: Die Tür ist offen, solange das Relais angezogen ist.', 'Öffner 25–26 vor –PF1: Die Leuchte brennt, solange das Relais abgefallen ist.', 'Fällt das Relais ab, wird –MB1 stromlos. Die Feder schaltet –QM1 zurück, die Tür schliesst.', 'Warnung: Eine Tür, die von selbst schliesst, kann jemanden einklemmen. Eine echte Tür braucht dafür einen Schutz.'],
    loesungsbild: (p) => wegTuer(p.d, p.t),
  }),
  task<{ i: number; f: number[]; o: number[]; q: number[] }>({
    id: 'ep34', karte: 'zeit', stufe: 2, familie: 'begruenden', src: `${FK('584–586')}, Tabellenbuch Metall S. 449`,
    title: 'Welcher Sensor passt?',
    gen: () => ({ i: pick([0, 1, 2, 3, 4]), f: mische(5), o: mische(5), q: mische(5) }),
    draw: (p) => sensorTafel(p.f),
    text: (p) => SITUATION[p.i].text,
    asks: (p) => {
      const q = SITUATION[p.i];
      return [
        auswahl('a) Welcher Sensor passt?', p.o, SENSOR[q.r], SENSOR.flatMap((n, j): [string, string][] => (j === q.r ? [] : [[n, q.nein[j]]]))),
        { kind: 'choice', k: 'b) Welches Schaltzeichen gehört dazu?', opts: TAFEL, a: p.f.indexOf(q.r), why: p.f.map((j) => (j === q.r ? undefined : `Dieses Zeichen gehört zu: ${SENSOR[j]}.`)) },
        auswahl('c) Wie schaltet dieser Sensor?', p.q, PRINZIP[q.r], PRINZIP.flatMap((n, j): [string, string][] => (j === q.r ? [] : [[n, `So arbeitet: ${SENSOR[j]}.`]]))),
      ];
    },
    tipps: () => ['Woraus besteht das Teil, und wie weit ist es weg?', 'Induktiv: nur Metall, nah. Kapazitiv: alle Stoffe, nah. Optisch (im Tabellenbuch «fotoelektrisch»): weit, aber heikel bei Schmutz. Ultraschall: weit, auch bei Nebel und klarem Glas.', 'Der magnetische Sensor (Reedkontakt) braucht einen Dauermagneten, z. B. im Kolben.'],
    loesung: (p) => { const q = SITUATION[p.i]; return [`${SENSOR[q.r]}. ${q.warum}`, `Schaltzeichen ${TAFEL[p.f.indexOf(q.r)]}: Raute mit zwei Strichen = reagiert auf Annähern. Das Zeichen darunter zeigt die Art.`, PRINZIP[q.r]]; },
    loesungsbild: (p) => sensorTafel(p.f, SITUATION[p.i].r),
  }),
  task<P35>({
    id: 'ep35', karte: 'zeit', stufe: 3, familie: 'bild', src: `Tabellenbuch Metall S. 449, ${FK('584')}`,
    title: 'Sensor bestellen: PNP oder NPN',
    gen: () => ({ npn: Math.random() < 0.5, oeff: Math.random() < 0.5, d: pick([12, 18, 30]), o: mische(2), q: mische(4) }),
    draw: (p) => dreidraht(p),
    text: (p) => `Der Sensor –BG1 hat eine zylindrische Gewindehülse mit ⌀${p.d} mm, ist bündig einbaubar und hat einen Steckanschluss. Er ist wie im Bild angeschlossen. Der Kontakt ist in Ruhe gezeichnet. Bestimme die Bezeichnung mit dem Tabellenbuch.`,
    asks: (p) => {
      const a = p.npn ? 'N' : 'P', b = p.npn ? 'P' : 'N', k = p.oeff ? 'B' : 'A', m = p.oeff ? 'A' : 'B';
      return [
        auswahl('a) Der Sensor schaltet die Spule –KF1 auf …', p.o, p.npn ? '0 V' : '+24 V', [[p.npn ? '+24 V' : '0 V', p.npn ? 'Die Spule liegt schon fest an +24 V. Es fehlt ihr 0 V.' : 'Die Spule liegt schon fest an 0 V. Es fehlen ihr +24 V.']]),
        auswahl('b) Bezeichnung des Sensors', p.q, kennung('I', p.d, k, a), [
          [kennung('C', p.d, k, a), 'C heisst kapazitiv. Im Bild steht das Zeichen für induktiv (Spule).'],
          [kennung('I', p.d, k, b), `${b} heisst ${b === 'P' ? 'PNP: Der Ausgang schaltet +24 V' : 'NPN: Der Ausgang schaltet 0 V'}.`],
          [kennung('I', p.d, m, a), `${m} heisst ${m === 'A' ? 'Schliesser' : 'Öffner'}. Schau den Kontakt im Sensor an.`],
        ]),
        { k: 'c) grösster Schaltabstand (Faustregel: halber Durchmesser)', unit: 'mm', v: p.d / 2, exakt: true, d: 0 },
      ];
    },
    tipps: () => ['An welcher Schiene liegt die Spule schon fest? Die andere Spannung muss vom Sensor kommen.', 'PNP schaltet +24 V auf die schwarze Ader, NPN schaltet 0 V.', 'Aufbau der Bezeichnung: Erfassungsart, Einbau, Form und Grösse, Kontakt (A Schliesser, B Öffner), Ausgang (P oder N), Anschluss.'],
    loesung: (p) => [`Die Spule liegt fest an ${p.npn ? '+24 V' : '0 V'}. Der Sensor schaltet ${p.npn ? '0 V' : '+24 V'}: ${p.npn ? 'NPN' : 'PNP'}-Ausgang.`, `I = induktiv, 1 = bündig einbaubar, A${p.d} = Gewindehülse ⌀${p.d}, ${p.oeff ? 'B = Öffner' : 'A = Schliesser'}, ${p.npn ? 'N = NPN' : 'P = PNP'}, 2 = Steckanschluss.`, 'Schaltabstand s_n bei induktiven Sensoren: höchstens der halbe Durchmesser d.', 's_n = d : 2', `s_n = ${p.d} mm : 2 = ${p.d / 2} mm`, 'Adern: BN braun an +24 V, BU blau an 0 V, BK schwarz ist der Signalausgang.'],
  }),
  task<{ o: number[] }>({
    id: 'ep36', karte: 'zeit', stufe: 3, familie: 'bild', knobel: true, src: FK('592'),
    title: 'Nietpresse: NOT-AUS und Verriegelung',
    gen: () => ({ o: mische(4) }),
    draw: () => bildPresse(),
    text: () => 'Eine Nietpresse braucht drei Sicherheiten. <b>1.</b> NOT-AUS –SF1 (rastet ein) schaltet alles ab, der Zylinder fährt zurück. Solange er gedrückt ist, wirkt auch kein anderer Taster. <b>2.</b> Nach dem Entriegeln darf die Presse nicht von selbst anlaufen. Zuerst muss man mit –SF2 quittieren, das Relais –KF1 speichert diese Freigabe. <b>3.</b> START –SF3 wirkt nur bei geschlossener Haube (–BG1 betätigt). Die Presse fährt aus, solange du –SF3 hältst.',
    asks: (p) => [
      { ...schaltplan(nietpresse), k: 'a) Kontakt wählen und Leitungen verbinden' },
      auswahl('b) Die Presse fährt gerade aus. Da bricht der Draht am NOT-AUS. Was geschieht?', p.o, 'Das Relais fällt ab, die Presse fährt zurück.', [['Das Relais hält sich selbst, die Presse läuft weiter.', 'Der Haltekontakt bekommt seinen Strom über den NOT-AUS. Er wird auch stromlos.'], ['Die Presse läuft weiter, nur der NOT-AUS ist tot.', 'So wäre es bei einem Schliesser. Darum nimmt man einen Öffner.'], ['Nichts, der Fehler zeigt sich erst beim Quittieren.', 'Der Strom ist sofort unterbrochen, nicht erst beim nächsten Start.']]),
    ],
    tipps: () => ['Was muss der NOT-AUS alles stromlos machen? Auch den Haltekontakt.', 'Der Haltekontakt 13–14 liegt nur zu –SF2 parallel, nicht zum NOT-AUS.', 'Freigabe, START und Haube müssen alle da sein: UND = Reihe.'],
    loesung: () => ['–SF1 ist ein Öffner und liegt zuoberst. Er trennt den Taster –SF2 und den Haltekontakt von 24 V.', '–SF2 zieht –KF1 an, 13–14 hält die Freigabe.', '23–24, –SF3 und –BG1 liegen in Reihe vor –MB1. Fehlt eines, bleibt die Presse hinten.', 'NOT-AUS: –KF1 fällt ab, –MB1 wird stromlos, die Feder schaltet –QM1 zurück. Nach dem Entriegeln bleibt –KF1 aus, bis du quittierst.', 'Warnung: In echten Maschinen gehört NOT-AUS an ein geprüftes Sicherheitsrelais. Dieser Plan zeigt nur das Prinzip.'],
    loesungsbild: () => zustandsbild(nietpresse, [{ druecke: ['–BG1'], tippe: ['–SF2'] }, { druecke: ['–SF3'] }], { titel: 'Freigabe da, Haube zu, –SF3 gedrückt: orange = Druck bzw. 24 V' }),
  }),
  task<{ i: number; o: number[]; q: number[]; w: number[] }>({
    id: 'ep37', karte: 'zeit', stufe: 2, familie: 'waswaere', src: FK('592'),
    title: 'Stromausfall: Was macht das Ventil?',
    gen: () => ({ i: pick([0, 1, 2]), o: mische(4), q: mische(4), w: mische(4) }),
    draw: () => sperrmitte(),
    text: (p) => `Der Plan zeigt einen waagrechten Schieber mit einem 5/3-Wegeventil. –SJ1 ist ein rastendes Handventil in der Zuleitung, gezeichnet ist es unbetätigt. Beantworte a) und b) zum Plan. Für c) gilt ein anderer Auftrag: ${AUSFALL[p.i].text}`,
    asks: (p) => {
      const q = AUSFALL[p.i];
      return [
        auswahl('a) –MM1 fährt gerade aus, da fällt der Strom aus. Der Kolben …', p.o, 'bleibt sofort stehen.', [['fährt ganz aus.', 'So wäre es bei einem Ventil mit zwei Magneten ohne Mittelstellung.'], ['fährt ganz ein.', 'So wäre es bei einem 5/2-Wegeventil mit Rückstellfeder.'], ['ist frei beweglich.', 'So wäre es, wenn die Mittelstellung beide Kammern entlüftet.']]),
        auswahl('b) Wozu dient –SJ1?', p.q, 'Es nimmt den Druck von der Anlage.', [['Es bremst den Kolben beim Ausfahren.', 'Dafür braucht es eine Drossel.'], ['Es stellt den Druck der Anlage ein.', 'Dafür braucht es ein Druckregelventil.'], ['Es schaltet den Kolben auf Rücklauf.', 'Das macht –QM1 mit dem Magneten –MB2.']]),
        auswahl('c) Welches Ventil passt zum anderen Auftrag?', p.w, VENTIL[q.r], VENTIL.flatMap((n, j): [string, string][] => (j === q.r ? [] : [[n, q.nein[j]]]))),
      ];
    },
    tipps: () => ['Beide Magnete sind stromlos. Wohin stellen die Federn das Ventil?', 'Schau die Mitte des Ventils an: T-Striche heissen gesperrt.', 'Feder = zurück in die Grundstellung. Zwei Magnete = bleibt in der letzten Stellung. Drei Stellungen = Mitte ohne Strom.'],
    loesung: (p) => ['a) Ohne Strom stellen die Federn –QM1 in die Mitte. Alle Anschlüsse sind gesperrt, der Kolben bleibt stehen.', 'b) Unbetätigt lässt –SJ1 die Luft durch (1 nach 2). Betätigt sperrt es das Netz ab und entlüftet die Zuleitung (2 nach 3).', `c) ${VENTIL[AUSFALL[p.i].r]}. ${AUSFALL[p.i].warum}`, 'Warnung: In der Mittelstellung bleibt Luft in den Zylinderkammern eingesperrt. Vor einer Reparatur auch dort den Druck ablassen.'],
  }),
  task<{ o: number[] }>({
    id: 'ep38', karte: 'zeit', stufe: 3, familie: 'kette', src: FK('592'),
    title: 'Magazin leeren: Einzel- und Dauerzyklus',
    gen: () => ({ o: mische(4) }),
    draw: () => bildMagazin(),
    text: () => 'Ein Schieber holt Brettchen aus einem Magazin. Tippst du auf –SF1, macht er <b>genau einen Hub</b>: aus und wieder ein. Hältst du –SF1 fest, folgt Hub auf Hub. Schaltest du den rastenden Schalter –SF2 ein, läuft er <b>dauernd</b> hin und her, bis du –SF2 wieder ausschaltest. Jeder Hub beginnt nur, wenn der Schieber hinten steht (–BG1). Vorne kehrt er bei –BG2 um.',
    asks: (p) => [
      { ...schaltplan(zyklus), k: 'a) Leitungen verbinden' },
      auswahl('b) Du schaltest –SF2 mitten im Ausfahren aus. Der Schieber …', p.o, 'fährt fertig aus, dann ein und bleibt hinten.', [['bleibt sofort dort stehen, wo er gerade ist.', 'Das Impulsventil behält seine Stellung. Die Luft drückt weiter.'], ['kehrt sofort um und bleibt dann hinten.', 'Zum Umkehren braucht –MB2 Strom. Den gibt es erst bei –BG2.'], ['fährt fertig aus und bleibt vorne stehen.', 'Vorne schaltet –BG2 weiterhin den Magneten –MB2.']]),
    ],
    tipps: () => ['Was muss nach jedem Hub von selbst wieder passieren? Wer gibt dieses Startsignal?', '–SF2 ersetzt den Finger auf –SF1. Wie liegen zwei Kontakte, wenn einer genügt?', '–BG1 bleibt für beide Betriebsarten in Reihe. Der Schalter überbrückt nur den Taster.'],
    loesung: () => ['–BG1 in Reihe vor den Taster –SF1, dann –MB1.', '–SF2 parallel zu –SF1: Der Schalter ersetzt den Finger.', '–BG2 schaltet –MB2. Vorne kehrt der Zylinder immer um.', 'Dauerzyklus: Hinten schliesst –BG1 und gibt über –SF2 gleich den nächsten Impuls.', 'Schaltest du –SF2 aus, fehlt nur der nächste Start. Der laufende Hub wird fertig.'],
    loesungsbild: () => zustandsbild(zyklus, [], { titel: 'Grundstellung: –BG1 ist betätigt, 24 V liegen vor –SF1 und –SF2 an' }),
  }),
];
