// Abgleich P41 (11.12.2026): neue Aufgaben nach Fachkunde Metall S. 472–475 und Tabellenbuch Metall S. 263–265, 269.
// Eigene Worte, eigene Bilder, Werte aus den Tabellen.
import { task, type Task } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { buch, ord, RF, W } from '../hilfe';
import * as B from './bilder';
import { rillenscheibe } from './bilder-buch';
import {
  CB, CW, DAUER, PN, PN_DW, SCHMAL, SP_LISTE, SYNCHRON, achsabstand, cW, dWirk, durchhang, rillenwinkel, riemenlaenge, riemenlaengeNah,
  zGewaehlt, zRiemen, zaehneRiemen, type SP, type T,
} from './buch';

const FK = 'nach Fachkunde Metall S. ';
const TB = 'nach Tabellenbuch Metall S. ';
type X = [string, string];

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- rk30: Anzahl Schmalkeilriemen (TB S. 264) ----------
interface PZ { P: number; m: number; d: number; beta: number; prof: SP; j: number; n: number }
const zufallPZ = (): PZ => {
  const prof = pick<SP>(['SPZ', 'SPA', 'SPB']), j = pick([1, 2]), n = pick([700, 950, 1450]);
  return { P: pick([5.5, 7.5, 11, 15, 18.5, 22]), m: pick([0, 1, 2, 3]), d: pick([0, 1, 2]), beta: pick([180, 170, 160, 150, 140]), prof, j, n };
};
const pz = (p: PZ) => { const cb = CB[p.m].c[p.d], cw = cW(p.beta), PNw = PN[p.n][p.prof][p.j], z = zRiemen(p.P, cb, cw, PNw); return { cb, cw, PNw, z, zg: zGewaehlt(z) }; };

// ---------- rk32: Synchronriemen (TB S. 265, 269) ----------
interface PS { t: T; b: number; L: number; z1: number; z2: number; n1: number }
const zufallPS = (): PS => {
  const t = pick<T>(['T2,5', 'T5', 'T10']), S = SYNCHRON[t], [z1, z2] = pick([[12, 36], [14, 28], [15, 45], [16, 40], [18, 27], [20, 60]]);
  return { t, b: pick(S.b), L: pick(S.L), z1, z2, n1: pick([600, 900, 1200, 1500]) };
};

// ---------- rk35: Hülltrieb wählen (FK S. 472–475, TB S. 263) ----------
const HUELL: { name: string; wofuer: string; schluss: 'K' | 'F'; bild?: () => SVGSVGElement }[] = [
  { name: 'Synchronriemen', wofuer: 'schlupffrei und leise, kleine bis mittlere Leistung', schluss: 'F', bild: () => B.zahnriemen() },
  { name: 'Mehrfachrollenkette', wofuer: 'sehr grosse Kräfte, auch bei Schmutz und Hitze', schluss: 'F', bild: () => B.rollenkette() },
  { name: 'Flachriemen', wofuer: 'sehr schnell (bis 100 m/s) und Übersetzung bis 20 : 1', schluss: 'K', bild: () => B.profil('flach') },
  { name: 'Breitkeilriemen', wofuer: 'Drehzahlverstellgetriebe mit stufenloser Drehzahl', schluss: 'K' },
  { name: 'Doppelkeilriemen', wofuer: 'mehrere Scheiben und wechselnde Drehrichtung', schluss: 'K' },
  { name: 'Keilrippenriemen', wofuer: 'flexibel, kleine Scheiben, Generator am Auto', schluss: 'K', bild: () => B.profil('polyv') },
];
const LAGE: string[] = [
  'Ein Kopiergerät soll das Papier genau positionieren. Der Antrieb soll leise sein. Die Leistung ist klein.',
  'Eine Umformmaschine im Stahlwerk braucht sehr grosse Zugkräfte. Es ist schmutzig und heiss. Die Übersetzung muss genau sein.',
  'Eine Papiermaschine braucht eine Riemengeschwindigkeit von 80 m/s und eine Übersetzung von 15 : 1.',
  'Bei einer Werkzeugmaschine soll man die Drehzahl im Lauf stufenlos verstellen können.',
  'An einer Landmaschine treibt ein Riemen mehrere Scheiben an. Einige drehen in die andere Richtung.',
  'Der Generator am Auto hat eine kleine Scheibe. Der Riemen muss sich oft und stark biegen.',
];

const LISTE: Task[] = [
  task<PZ>({
    id: 'rk30', karte: 'rechnen', stufe: 3, familie: 'kette', title: 'Wie viele Schmalkeilriemen?', src: TB + '264, Beispiel und eigene Werte',
    gen: buch<PZ>({ P: 12, m: 2, d: 2, beta: 140, prof: 'SPA', j: 1, n: 950 }, zufallPZ),
    draw: (p) => B.trieb({ r1: 45, r2: 90, t1: 'Motor', t2: CB[p.m].masch.split(',')[0], h: 330 }),
    text: (p) => {
      const r = pz(p);
      return `Ein Elektromotor treibt eine Maschine über Schmalkeilriemen an. Zu übertragen sind ${v(`P = ${fmt(p.P)} kW`)}. Die kleine Scheibe hat das Profil ${p.prof} mit ${l(`d_wk = ${PN_DW[p.prof][p.j]} mm`)} und dreht mit ${v(`n_k = ${p.n} /min`)}. Laut Tabelle überträgt ein Riemen ${v(`P_N = ${fmt(r.PNw, 2)} kW`)}. Angetrieben wird: ${CB[p.m].masch}, ${DAUER[p.d]} pro Tag. Der Umschlingungswinkel an der kleinen Scheibe ist ${p.beta}°.`
        + `<br>Betriebsfaktor c_B (TB S. 264):${tab(['Maschine', 'bis 10 h', '10–16 h', 'über 16 h'], CB.map((z) => [z.masch.split(',')[0], ...z.c.map((c) => fmt(c, 1))]))}`
        + `Winkelfaktor c_W (im TB heisst der Umschlingungswinkel β):${tab(['β', ...CW.slice(0, 5).map(([b]) => `${b}°`)], [['c_W', ...CW.slice(0, 5).map(([, c]) => fmt(c, 2))]])}`;
    },
    asks: (p) => { const r = pz(p); return [{ k: 'a) c_B', unit: '', v: r.cb, exakt: true }, { k: 'b) c_W', unit: '', v: r.cw, exakt: true }, { k: 'c) z gerechnet', unit: '', v: r.z, d: 2, tol: 0.02 }, { k: 'd) z gewählt', unit: 'Riemen', v: r.zg, exakt: true }]; },
    fehler: (p) => { const r = pz(p); return [
      { ask: 2, v: (p.P * r.cb) / r.PNw, msg: 'c_W fehlt. Ein kleiner Umschlingungswinkel braucht mehr Riemen: mal c_W.' },
      { ask: 2, v: (p.P * r.cw) / r.PNw, msg: 'c_B fehlt. Harter Betrieb und lange Laufzeit brauchen mehr Riemen: mal c_B.' },
      { ask: 2, v: p.P / r.PNw, msg: 'Beide Faktoren fehlen: z = P · c_B · c_W : P_N.' },
      { ask: 3, v: Math.floor(r.z), msg: 'Immer aufrunden. Mit weniger Riemen wäre jeder überlastet.' },
    ]; },
    tipps: () => ['Zuerst in den Tabellen die Zeile der Maschine und die Spalte der Laufzeit suchen.', 'z = P · c_B · c_W : P_N', 'Das Resultat immer auf die nächste ganze Zahl aufrunden.'],
    loesung: (p) => { const r = pz(p); return [
      `a) ${CB[p.m].masch}, ${DAUER[p.d]}: c_B = ${fmt(r.cb, 1)}`,
      `b) β = ${p.beta}°: c_W = ${fmt(r.cw, 2)}`,
      `c) ${eq(`z = P · c_B · c_W : P_N = ${fmt(p.P)} kW · ${fmt(r.cb, 1)} · ${fmt(r.cw, 2)} : ${fmt(r.PNw, 2)} kW = ${fmt(r.z, 2)}`)}`,
      `d) Aufrunden: <b>z = ${r.zg} Riemen</b>.`,
      'Das TB-Beispiel auf S. 264: P = 12 kW, c_W = 1,12, c_B = 1,4, P_N = 4,27 kW (SPA, d_wk = 160 mm, 950 /min) gibt z = 4,4, also 5 Riemen.',
    ]; },
    loesungsbild: (p) => rillenscheibe({ n: Math.min(pz(p).zg, 7), zahl: `z = ${pz(p).zg} Riemen` }),
  }),
  task<{ prof: SP; da: number; o: number[][] }>({
    id: 'rk31', karte: 'arten', stufe: 2, familie: 'bild', title: 'Keilriemenscheibe: Wirkdurchmesser und Rillenwinkel', src: TB + '264',
    gen: buch<{ prof: SP; da: number; o: number[][] }>({ prof: 'SPA', da: 165.6, o: ord(3) }, () => {
      const prof = pick(SP_LISTE), g = SCHMAL[prof].grenz34, mins = SCHMAL[prof].dwMin;
      const dw = pick([Math.round(mins * 0.85), mins + 10, g, g + 22, Math.round(g * 1.6)]);
      return { prof, da: Math.round((dw + 2 * SCHMAL[prof].c) * 10) / 10, o: ord(3) };
    }),
    draw: () => rillenscheibe({ masse: true }),
    text: (p) => `Eine Schmalkeilriemenscheibe für das Profil ${p.prof} hat den Aussendurchmesser ${l(`d_a = ${fmt(p.da, 1)} mm`)}. Gerechnet wird nicht mit d_a, sondern mit dem Wirkdurchmesser d_w. Aus dem TB (S. 264) für ${p.prof}: ${l(`c = ${fmt(SCHMAL[p.prof].c, 1)} mm`)}, kleinster zulässiger Wirkdurchmesser ${l(`${SCHMAL[p.prof].dwMin} mm`)}, Rillenwinkel 34° bis d_w = ${SCHMAL[p.prof].grenz34} mm, darüber 38°.`,
    asks: (p) => {
      const dw = dWirk(p.da, p.prof), ok = dw >= SCHMAL[p.prof].dwMin;
      return [
        { k: 'a) d_w', unit: 'mm', v: dw, d: 1, tol: 0.002 },
        { k: 'b) Rillenwinkel α', unit: '°', v: rillenwinkel(dw, p.prof), exakt: true },
        W('c) Die Scheibe ist', p.o[0], ok ? 'zulässig, d_w ist gross genug' : 'zu klein, der Riemen biegt zu stark', [
          ok ? ['zu klein, der Riemen biegt zu stark', `d_w ist mindestens ${SCHMAL[p.prof].dwMin} mm. Das reicht.`] : ['zulässig, d_w ist gross genug', `Der kleinste Wirkdurchmesser für ${p.prof} ist ${SCHMAL[p.prof].dwMin} mm.`],
          ['nur mit Flachriemen zu brauchen', 'Die Scheibe hat Keilrillen. Es geht nur um ihre Grösse.'],
        ]),
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.da - SCHMAL[p.prof].c, msg: 'c liegt auf beiden Seiten des Durchmessers: d_w = d_a − 2 · c.' },
      { ask: 0, v: p.da + 2 * SCHMAL[p.prof].c, msg: 'Die Wirklinie liegt innen. Darum wird 2 · c abgezogen.' },
    ],
    tipps: () => ['Die Wirklinie liegt um c unter dem Aussendurchmesser, oben und unten.', 'd_w = d_a − 2 · c', 'Kleine Scheiben haben den spitzeren Rillenwinkel 34°.'],
    loesung: (p) => {
      const dw = dWirk(p.da, p.prof);
      return [
        `a) ${eq(`${l('d_w')} = ${l('d_a')} − 2 · ${l('c')} = ${fmt(p.da, 1)} mm − 2 · ${fmt(SCHMAL[p.prof].c, 1)} mm = ${l(fmt(dw, 1) + ' mm')}`)}`,
        `b) ${fmt(dw, 1)} mm ${dw <= SCHMAL[p.prof].grenz34 ? '≤' : '>'} ${SCHMAL[p.prof].grenz34} mm, also α = ${rillenwinkel(dw, p.prof)}°.`,
        `c) ${dw >= SCHMAL[p.prof].dwMin ? `Zulässig: ${fmt(dw, 1)} mm ≥ ${SCHMAL[p.prof].dwMin} mm.` : `Zu klein: ${fmt(dw, 1)} mm < ${SCHMAL[p.prof].dwMin} mm. Der Riemen würde zu stark gebogen und schnell kaputtgehen.`}`,
        'Der Wirkdurchmesser zählt auch für die Übersetzung: Bei Keilriemen rechnet man i = d_w2 : d_w1 (TB S. 269).',
      ];
    },
  }),
  task<PS & { o: number[][] }>({
    id: 'rk32', karte: 'arten', stufe: 2, familie: 'rechnen', title: 'Synchronriemen: Bezeichnung lesen und rechnen', src: TB + '265 und 269',
    gen: buch({ t: 'T2,5' as T, b: 6, L: 480, z1: 16, z2: 40, n1: 1200, o: ord(3) }, () => ({ ...zufallPS(), o: ord(3) })),
    draw: (p) => B.zahnriemen({ t1: `z_1 = ${p.z1}`, t2: `z_2 = ${p.z2}` }),
    text: (p) => `Ein Zahnriemen hat die Bezeichnung <b>Riemen DIN 7721 – ${p.b} ${p.t} x ${p.L}</b>. Er läuft über zwei Scheiben mit ${p.z1} und ${p.z2} Zahnlücken. Die kleine Scheibe treibt mit ${v(`n_1 = ${p.n1} /min`)}. (Das Bild zeigt nur das Prinzip.)`,
    asks: (p) => {
      const S = SYNCHRON[p.t];
      return [
        { k: 'a) Riemenbreite b', unit: 'mm', v: p.b, exakt: true },
        { k: 'b) Teilung p', unit: 'mm', v: S.p, exakt: true },
        { k: 'c) Zähne am Riemen', unit: '', v: zaehneRiemen(p.L, S.p), exakt: true },
        { k: 'd) n_2', unit: '1/min', v: (p.n1 * p.z1) / p.z2 },
        W('e) Die Zahl nach «x» ist', p.o[0], 'die Wirklänge in mm', [['der Aussenumfang in mm', 'Gemessen wird auf der Wirklinie, nicht aussen am Rücken.'], ['die Anzahl Zähne', 'Die Zähnezahl ist Wirklänge : Teilung.']]),
      ];
    },
    fehler: (p) => [
      { ask: 2, v: p.L * SYNCHRON[p.t].p, msg: 'Durch die Teilung teilen, nicht mal.' },
      { ask: 3, v: (p.n1 * p.z2) / p.z1, msg: 'Die grosse Scheibe dreht langsamer: n_2 = n_1 · z_1 : z_2.' },
    ],
    tipps: () => ['Aufbau: Breite, Kurzzeichen mit Teilung, x, Wirklänge.', 'T5 heisst Teilung p = 5 mm.', 'Bei Synchronriemen rechnet man mit den Zähnezahlen der Scheiben: n_1 · z_1 = n_2 · z_2.'],
    loesung: (p) => {
      const S = SYNCHRON[p.t];
      return [
        `a) b = ${p.b} mm. b) ${p.t}: p = ${fmt(S.p, 1)} mm.`,
        `c) ${eq(`z = Wirklänge : p = ${p.L} mm : ${fmt(S.p, 1)} mm = ${zaehneRiemen(p.L, S.p)}`)} Zähne. So steht es auch in der Tabelle TB S. 265.`,
        `d) ${eq(`i = z_2 : z_1 = ${p.z2} : ${p.z1} = ${fmt(p.z2 / p.z1)}`)}, ${eq(`${v('n_2')} = ${v('n_1')} : i = ${p.n1} /min : ${fmt(p.z2 / p.z1)} = ${v(fmt((p.n1 * p.z1) / p.z2) + ' /min')}`)}`,
        'e) Die Zahl nach «x» ist die Wirklänge. Mit Doppelverzahnung hängt man ein D an.',
        'TB-Beispiel S. 265: Riemen DIN 7721 – 6 T2,5 x 480: b = 6 mm, p = 2,5 mm, Wirklänge 480 mm, Einfachverzahnung.',
      ];
    },
  }),
  task({
    id: 'rk33', karte: 'rechnen', stufe: 3, familie: 'waswaere', knobel: true, title: 'Riemenlänge und neuer Achsabstand', src: 'Kreativ · Geometrie (Formel nicht im FK/TB)',
    gen: () => {
      const g = pick([{ d1: 100, d2: 200, a: 450 }, { d1: 90, d2: 250, a: 500 }, { d1: 125, d2: 250, a: 600 }, { d1: 80, d2: 160, a: 400 }, { d1: 112, d2: 224, a: 550 }]);
      const L = riemenlaenge(g.d1, g.d2, g.a), LR = Math.ceil((L + 15) / 50) * 50;
      return { ...g, LR, o: ord(3) };
    },
    draw: (p) => B.massstab(p.d1, p.d2, p.a),
    text: (p) => `Ein Keilriementrieb hat die Wirkdurchmesser ${l(`d_1 = ${p.d1} mm`)} und ${l(`d_2 = ${p.d2} mm`)} und den Achsabstand ${l(`a = ${p.a} mm`)}. Wie lang muss der Riemen auf der Wirklinie sein? Rechne mit ${eq('sin β = (d_2 − d_1) : (2 · a)')} und ${eq('L = 2 · a · cos β + π · (d_1 + d_2) : 2 + β · (d_2 − d_1)')}, β im Bogenmass. Danach bekommst du einen Riemen mit der Länge ${l(`L_R = ${p.LR} mm`)}. Um wie viel muss der Motor ungefähr verschoben werden?`,
    asks: (p) => {
      const L = riemenlaenge(p.d1, p.d2, p.a);
      return [
        { k: 'a) L', unit: 'mm', v: L, d: 0, tol: 0.004 },
        { k: 'b) Δa', unit: 'mm', v: achsabstand(p.d1, p.d2, p.LR) - p.a, d: 1, tol: 0.06 },
        W('c) Der Motor wird', p.o[0], 'weiter weg geschoben', [['näher heran geschoben', 'Der neue Riemen ist länger. Also muss der Achsabstand grösser werden.'], ['nicht verschoben', 'Ohne Verschieben liegt der längere Riemen lose auf und rutscht.']]),
      ];
    },
    fehler: (p) => {
      const L = riemenlaenge(p.d1, p.d2, p.a);
      return [
        { ask: 0, v: 2 * p.a + (Math.PI * (p.d1 + p.d2)) / 2, msg: 'Das ist zu grob: Das Glied mit β fehlt. Die grosse Scheibe ist mehr als zur Hälfte umschlungen.' },
        { ask: 0, v: 2 * p.a + Math.PI * (p.d1 + p.d2), msg: 'An jeder Scheibe liegt nur etwa der halbe Umfang an: π · (d_1 + d_2) : 2.' },
        { ask: 1, v: p.LR - L, msg: 'Der Riemen hat zwei Trume. Jedes wird etwa ΔL : 2 länger. Also Δa ≈ ΔL : 2.' },
      ];
    },
    tipps: () => ['Zuerst sin β, dann β. Den Taschenrechner für β · (d_2 − d_1) auf Bogenmass (rad) stellen.', 'Grob geschätzt: L ≈ 2 · a + π · (d_1 + d_2) : 2.', 'Wird der Riemen um ΔL länger, wächst der Achsabstand um etwa ΔL : 2.'],
    loesung: (p) => {
      const q = (p.d2 - p.d1) / (2 * p.a), b = Math.asin(q), L = riemenlaenge(p.d1, p.d2, p.a), da = achsabstand(p.d1, p.d2, p.LR) - p.a;
      return [
        `a) ${eq(`sin β = (${p.d2} − ${p.d1}) : (2 · ${p.a}) = ${fmt(q, 4)}`)} → β = ${fmt((b * 180) / Math.PI, 2)}° = ${fmt(b, 4)} rad`,
        eq(`${l('L')} = 2 · ${p.a} · cos β + π · ${p.d1 + p.d2} : 2 + ${fmt(b, 4)} · ${p.d2 - p.d1} = ${l(fmt(L, 0) + ' mm')}`),
        `Kontrolle mit der Näherung ${eq('L ≈ 2 · a + π · (d_1 + d_2) : 2 + (d_2 − d_1)² : (4 · a)')} = ${fmt(riemenlaengeNah(p.d1, p.d2, p.a), 0)} mm.`,
        `b) ${eq(`ΔL = ${p.LR} − ${fmt(L, 0)} = ${fmt(p.LR - Math.round(L), 0)} mm`)} → ${eq(`Δa ≈ ΔL : 2 = ${fmt((p.LR - Math.round(L)) / 2, 1)} mm`)} (genau: ${fmt(da, 1)} mm)`,
        'c) Der Motor wird weggeschoben, bis der Riemen gespannt ist. So spannt man Riemen bei veränderbarem Wellenabstand (FK S. 472).',
      ];
    },
    loesungsbild: (p) => B.massstab(p.d1, p.d2, Math.round(achsabstand(p.d1, p.d2, p.LR))),
  }),
  task({
    id: 'rk34', karte: 'kette', stufe: 2, familie: 'bild', title: 'Kettentrieb richtig anordnen', src: FK + '475',
    gen: () => ({ cw: pick([true, false]), a: pick([400, 500, 600, 750, 800, 1000]), o: ord(2, 3), w: pick([0, 1]) }),
    draw: (p) => B.kettentrieb({ cw: p.cw, oben: 'A', unten: 'B', t1: 'treibend' }),
    text: (p) => `Ein waagrechter Kettentrieb hat den Achsabstand ${l(`a = ${p.a} mm`)}. Links ist das treibende Rad. Der orange Pfeil zeigt seinen Drehsinn.`,
    asks: (p) => {
      const oben = !p.cw, [d1, d2] = durchhang(p.a);
      return [
        W('a) Das Lasttrum ist', p.o[0], oben ? 'Trum A (oben)' : 'Trum B (unten)', [[oben ? 'Trum B (unten)' : 'Trum A (oben)', 'Das Lasttrum läuft auf das treibende Rad zu. Das Rad zieht es zu sich.']]),
        W('b) Nach FK ist diese Anordnung', p.o[1], oben ? 'günstig, Lasttrum oben' : 'ungünstig, Lasttrum unten', [
          oben ? ['ungünstig, Lasttrum unten', 'Hier ist das Lasttrum oben. Genau das verlangt das FK.'] : ['günstig, Lasttrum oben', 'Prüfe a): Das Lasttrum ist hier unten.'],
          ['egal, nur der Spanner zählt', 'Das FK verlangt das Lasttrum oben, damit die Kette sauber in die Zähne läuft.'],
        ]),
        { k: 'c) Durchhang Leertrum mindestens', unit: 'mm', v: d1, tol: 0.01 },
        { k: 'd) Durchhang Leertrum höchstens', unit: 'mm', v: d2, tol: 0.01 },
        p.w ? RF('e) «Bis 60° Neigung braucht der Kettentrieb keine Spann- oder Führungseinrichtung.»', true, 'Doch: Das steht so im FK. Steiler wird es heikel.')
          : RF('e) «Der Kettenspanner gehört ins Lasttrum.»', false, 'Der Spanner gehört ins lose Trum, das Leertrum.'),
      ];
    },
    fehler: (p) => [{ ask: 2, v: p.a, msg: '1 % von a: a · 0,01.' }, { ask: 3, v: 0.2 * p.a, msg: '2 % sind 0,02, nicht 0,2.' }],
    tipps: () => ['Das treibende Rad zieht ein Trum zu sich: Das ist das Lasttrum.', 'FK: Das Lasttrum soll oben liegen. Das lose Trum hängt unten durch.', 'Durchhang 1 % bis 2 % vom Achsabstand.'],
    loesung: (p) => {
      const oben = !p.cw, [d1, d2] = durchhang(p.a);
      return [
        `a) Das treibende Rad dreht ${p.cw ? 'im' : 'gegen den'} Uhrzeigersinn. Es zieht das ${oben ? 'obere' : 'untere'} Trum zu sich: Lasttrum = ${oben ? 'A (oben)' : 'B (unten)'}.`,
        `b) ${oben ? 'Günstig.' : 'Ungünstig: Der Drehsinn sollte umgekehrt sein.'} Das FK verlangt das Lasttrum oben. Dann hängt das lose Trum unten und läuft störungsfrei in die Zähne.`,
        `c) und d) ${eq(`0,01 · ${p.a} mm = ${l(fmt(d1) + ' mm')}`)} bis ${eq(`0,02 · ${p.a} mm = ${l(fmt(d2) + ' mm')}`)}`,
        p.w ? 'e) Richtig. Bis 60° gegen die Waagrechte geht es ohne Spanner und Führung.' : 'e) Falsch. Der Spanner sitzt im Leertrum.',
        'Achtung, Unterschied: Beim <b>Riemen</b> legt man das Leertrum gern oben, weil es durchhängt und den Umschlingungswinkel vergrössert (Machine World). Bei der <b>Kette</b> verlangt das FK das Lasttrum oben.',
      ];
    },
    loesungsbild: () => B.kettentrieb({ cw: false, oben: 'Lasttrum', unten: 'Leertrum', t1: 'treibend' }),
  }),
  task({
    id: 'rk35', karte: 'vergleich', stufe: 2, familie: 'waswaere', title: 'Welcher Hülltrieb passt?', src: 'Kreativ · nach FK S. 472–475 und TB S. 263',
    gen: () => { const i = pick([0, 1, 2, 3, 4, 5]), andere = [0, 1, 2, 3, 4, 5].filter((x) => x !== i); return { i, f: [pick(andere.slice(0, 3)), pick(andere.slice(3))], o: ord(3, 2) }; },
    draw: () => B.trieb({ t1: 'Antrieb', t2: 'Maschine', h: 320 }),
    text: (p) => `${LAGE[p.i]} Welcher Hülltrieb (Zugmittelgetriebe) passt am besten?`,
    asks: (p) => {
      const R = HUELL[p.i];
      return [
        W('a) Am besten passt', p.o[0], R.name, p.f.map((j) => [HUELL[j].name, `${HUELL[j].name}: ${HUELL[j].wofuer}.`] as X)),
        W('b) Er überträgt', p.o[1], R.schluss === 'F' ? 'formschlüssig' : 'kraftschlüssig', [R.schluss === 'F' ? ['kraftschlüssig', 'Zähne oder Kettenglieder greifen ein: Formschluss.'] : ['formschlüssig', 'Dieser Riemen hat keine Zähne. Er überträgt mit Reibung.']]),
      ];
    },
    tipps: () => ['Was ist wichtiger: kein Schlupf, viel Kraft, hohe Geschwindigkeit oder Biegsamkeit?', 'Kette: grosse Kräfte, robust. Synchronriemen: schlupffrei und leise.', 'Keilriemen gibt es in vielen Bauarten: Breit-, Doppel-, Rippen-, Schmalkeilriemen.'],
    loesung: (p) => [`a) <b>${HUELL[p.i].name}</b>: ${HUELL[p.i].wofuer}.`, `b) ${HUELL[p.i].schluss === 'F' ? 'Formschlüssig' : 'Kraftschlüssig'}.`, 'Übersicht: ' + HUELL.map((h) => `${h.name}: ${h.wofuer}`).join('. ') + '.', 'Hinweis: Machine World nennt für den Flachriemen bis 6 : 1, das FK bis 20 : 1. Das hängt von der Bauart ab.'],
    loesungsbild: (p) => (HUELL[p.i].bild ?? (() => B.profil('keil')))(),
  }),
];

export const AUFGABEN_BUCH: Task[] = LISTE;
