// Karte «Gewindedrehen und weitere Drehverfahren» (22.12.2026), Aufgaben dr37 bis dr49.
// Quellen (am Seitenbild geprüft): Fachkunde Metall S. 171–178, 293; Tabellenbuch Metall S. 214, 320–321, 327–328, 330.
// Nicht in den Büchern und darum weggelassen: Voll-/Teilprofilplatten, Lünette, Vierbackenfutter.
import { task, type Karte, type Formel, type NumAsk, type Task, type Wissen, type Begriff } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { alsHtml } from '../../mathe/formelsatz';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { fehlerOhneGleiche, ganz, num } from './aufgaben';
import * as G from './gewindedrehen-bilder';
import { drehzahl, hauptzeit, schnittgeschw } from './rechnen';

const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;

// ---------- Tabellenwerte und Rechnungen ----------
/** Anzahl der Zustellungen i_Z ohne Leerdurchläufe, TB S. 327: Steigung bis P → Schnitte. */
export const SCHNITTE_GEWINDE: [von: number, bis: number, i: number][] = [
  [0.25, 0.5, 5], [0.5, 0.75, 5], [0.75, 1, 6], [1, 1.25, 7], [1.25, 1.5, 7], [1.5, 1.75, 9], [1.75, 2, 10], [2, 2.5, 11],
  [2.5, 3, 13], [3, 3.5, 13], [3.5, 4, 15], [4, 4.5, 15], [4.5, 5, 15], [5, 5.5, 16], [5.5, 6, 16],
];
export const zustellungen = (P: number) => SCHNITTE_GEWINDE.find(([, bis]) => P <= bis)![2];
/** Startwerte v_c in m/min mit Hartmetall, TB S. 327 (Abstech-/Einstechdrehen, Gewindedrehen). */
export const VC_HM: { w: string; stech: number; gew: number }[] = [
  { w: 'Baustahl (R_m bis 500 N/mm²)', stech: 160, gew: 155 },
  { w: 'Automatenstahl (R_m bis 570 N/mm²)', stech: 155, gew: 150 },
  { w: 'Einsatzstahl (R_m bis 570 N/mm²)', stech: 150, gew: 145 },
  { w: 'unlegiertem Vergütungsstahl (R_m über 650 N/mm²)', stech: 120, gew: 115 },
  { w: 'legiertem Vergütungsstahl (R_m über 750 N/mm²)', stech: 105, gew: 100 },
];
/** Startwerte v_c in m/min beim Hartdrehen von gehärtetem Stahl, TB S. 328: bis HRC, Plandrehen, Längs Schruppen, Längs Schlichten. */
export const VC_HART: [hrc: number, plan: number, schruppen: number, schlichten: number][] = [[50, 175, 145, 205], [55, 140, 110, 175], [60, 120, 95, 145], [65, 100, 80, 120]];
/** Regelgewinde: Nenndurchmesser und Steigung, TB S. 214. */
export const REGEL: Record<number, number> = { 6: 1, 8: 1.25, 10: 1.5, 12: 1.75, 16: 2, 20: 2.5, 24: 3, 30: 3.5, 36: 4 };
/** Gewindetiefe des Aussengewindes h_3 = 0,6134 · P und Kerndurchmesser d_3 = d − 1,2269 · P, TB S. 214. */
export const h3 = (P: number) => 0.6134 * P;
export const d3 = (d: number, P: number) => d - 1.2269 * P;
/** Einlaufweg Z_E = P · n : K, FK S. 293. */
export const einlaufweg = (P: number, n: number, K: number) => (P * n) / K;
/** Anzahl der Einstiche für eine Nut der Breite b mit einer Platte der Breite a_p. */
export const einstiche = (b: number, ap: number) => Math.ceil(b / ap - 1e-9);

type Gw = { d: number; P: number; fein?: boolean };
const name = (g: Gw) => `M${g.d}${g.fein ? ` × ${fmt(g.P)}` : ''}`;
/** Feingewinde, alle in TB S. 214. */
const FEIN: Gw[] = [{ d: 16, P: 1.5 }, { d: 20, P: 1.5 }, { d: 24, P: 1.5 }, { d: 24, P: 2 }, { d: 30, P: 1.5 }, { d: 30, P: 2 }, { d: 36, P: 2 }].map((g) => ({ ...g, fein: true }));
const REGELN: Gw[] = Object.entries(REGEL).map(([d, P]) => ({ d: +d, P }));
const mm = (x: number, d = 2) => `${fmt(x, d)} mm`;
const n0 = (x: number) => fmt(Math.round(x));
const vcM = (x: number, d?: number) => `${fmt(x, d)} m/min`;

const TAB_ZEILEN = SCHNITTE_GEWINDE.slice(1, 11);
const tabSchnitte = (hervor = -1) => G.tabelle('Gewindedrehen mit Hartmetall', ['Steigung P in mm', 'Schnitte ohne Leerdurchläufe'], TAB_ZEILEN.map(([a, b, i]) => [`über ${fmt(a)} bis ${fmt(b)}`, String(i)]), [260, 320], hervor);

const kerben: Record<G.Zustellart, { was: string; warum: string }> = {
  radial: { was: 'radial (senkrecht zur Achse)', warum: 'Radial heisst: Die Spitze geht gerade hinein. Beide Flanken schneiden, die Farbflächen liegen links und rechts gleich.' },
  einseitig: { was: 'einseitig (entlang einer Flanke)', warum: 'Einseitig heisst: Die Spitze wandert der einen Flanke entlang. Auf dieser Seite liegen keine Streifen.' },
  wechselseitig: { was: 'wechselseitig (links und rechts)', warum: 'Wechselseitig heisst: Die Spitze liegt einmal rechts und einmal links der Mitte.' },
};

export const GEWINDEDREHEN: Task[] = [
  task({
    id: 'dr37', karte: 'gewindedrehen', stufe: 2, familie: 'bild', src: `${FK('171')}, ${TB('327')}`,
    title: 'Rechts- oder Linksgewinde?',
    gen: erst({ dreh: 'ab' as 'ab' | 'auf', vor: 'links' as 'links' | 'rechts', o: [mische(2), mische(3)] }, () => ({ dreh: pick(['ab', 'auf'] as const), vor: pick(['links', 'links', 'rechts'] as const), o: [mische(2), mische(3)] })),
    draw: (p) => G.gewinde({ dreh: p.dreh, vor: p.vor }),
    text: (p) => `CNC-Drehmaschine, von oben gesehen. Das Werkzeug steht hinter der Drehmitte. Die sichtbare Mantelfläche läuft im Bild nach ${p.dreh === 'ab' ? 'unten' : 'oben'}, der Meissel fährt ${p.vor === 'links' ? 'zum Futter hin' : 'vom Futter weg'}. a) Welches Gewinde entsteht? b) Wie muss die Platte im Halter liegen, damit sie schneidet?`,
    asks: (p) => {
      const rechts = (p.dreh === 'ab') === (p.vor === 'links'), kopf = p.dreh === 'ab';
      return [
        wahl('a) Gewinde', p.o[0], rechts ? 'Rechtsgewinde' : 'Linksgewinde', [[rechts ? 'Linksgewinde' : 'Rechtsgewinde', 'Merkfall: Fläche läuft nach unten, Vorschub zum Futter = Rechtsgewinde. Ändert sich eines davon, wird es ein Linksgewinde. Ändern sich beide, bleibt es ein Rechtsgewinde.']]),
        wahl('b) Platte', p.o[1], kopf ? 'Über Kopf, Spanfläche nach unten' : 'Normal, Spanfläche nach oben', [
          [kopf ? 'Normal, Spanfläche nach oben' : 'Über Kopf, Spanfläche nach unten', 'Die Fläche des Werkstücks muss auf die Spanfläche zulaufen. Hinter der Drehmitte: Läuft die obere Seite vom Werkzeug weg, kommt der Werkstoff von unten.'],
          ['Beides geht, die Lage ist egal', 'Falsch herum schneidet die Platte nicht. Sie reibt nur mit der Freifläche und bricht.'],
        ]),
      ];
    },
    tipps: () => ['Zwei Dinge bestimmen den Drehsinn des Gewindes: Drehrichtung und Vorschubrichtung.', 'Merkfall aus dem Buch: sichtbare Fläche nach unten, Vorschub zum Futter = Rechtsgewinde (Platte über Kopf).', 'Eine Richtung geändert: Linksgewinde. Beide geändert: wieder Rechtsgewinde. Die Lage der Platte hängt nur von der Drehrichtung ab.'],
    loesung: (p) => {
      const rechts = (p.dreh === 'ab') === (p.vor === 'links');
      return [
        `a) Fläche nach ${p.dreh === 'ab' ? 'unten' : 'oben'}, Vorschub ${p.vor === 'links' ? 'zum Futter' : 'vom Futter weg'}: <b>${rechts ? 'Rechtsgewinde' : 'Linksgewinde'}</b>${rechts ? '' : ' (Bezeichnung mit LH, z. B. M16 × 1,5-LH)'}.`,
        `b) Hinter der Drehmitte ${p.dreh === 'ab' ? 'kommt der Werkstoff von unten. Die Platte liegt über Kopf, die Spanfläche zeigt nach unten.' : 'kommt der Werkstoff von oben. Die Spanfläche zeigt nach oben und ist im Bild sichtbar.'}`,
        'Auf der konventionellen Drehmaschine steht das Werkzeug vor der Drehmitte. Dort ist es bei der Platte umgekehrt.',
      ];
    },
    loesungsbild: (p) => G.gewinde({ dreh: p.dreh, vor: p.vor, platte: p.dreh === 'ab' ? 'unten' : 'oben', name: (p.dreh === 'ab') === (p.vor === 'links') ? 'Rechtsgewinde' : 'Linksgewinde (LH)' }),
  }),

  task({
    id: 'dr38', karte: 'gewindedrehen', stufe: 2, familie: 'rechnen', src: `${TB('321')}, Arbeitsplan Nr. 60; ${TB('327')}`,
    title: 'Gewinde am Bolzen drehen',
    gen: erst({ g: { d: 24, P: 2, fein: true } as Gw, w: 1, iL: 2 }, () => ({ g: pick([...FEIN, ...REGELN.filter((x) => x.d >= 12)]), w: pick([0, 1, 2, 3, 4]), iL: pick([2, 3, 4]) })),
    draw: (p) => G.gewinde({ dreh: 'ab', vor: 'links', platte: 'unten', name: name(p.g) }),
    text: (p) => `An einem Bolzen aus ${VC_HM[p.w].w} wird das Gewinde ${l(name(p.g))}${p.g.fein ? '' : ' (Regelgewinde, Steigung aus dem Tabellenbuch)'} mit Hartmetall gedreht. Startwert: ${v(`v_c = ${VC_HM[p.w].gew} m/min`)}. Die Tabelle verlangt ${zustellungen(p.g.P)} Zustellungen, dazu kommen ${p.iL} Leerdurchläufe. Bestimme a) den Vorschub f, b) die Drehzahl n, c) die Vorschubgeschwindigkeit v_f und d) die Anzahl der Schnitte i.`,
    asks: (p) => {
      const n = drehzahl(VC_HM[p.w].gew, p.g.d);
      return [{ ...num('a) f', 'mm', p.g.P, 2), exakt: true }, num('b) n', '1/min', n, 0), num('c) v_f', 'mm/min', n * p.g.P, 0), ganz('d) i', zustellungen(p.g.P) + p.iL)];
    },
    fehler: (p) => {
      const n = drehzahl(VC_HM[p.w].gew, p.g.d), i = zustellungen(p.g.P);
      return fehlerOhneGleiche(GEWINDEDREHEN.find((t) => t.id === 'dr38')!.asks(p), [
        { ask: 0, v: 0.2, msg: 'Das wäre ein Vorschub zum Schlichten. Beim Gewinde muss der Meissel pro Umdrehung genau eine Steigung weiter sein: f = P.' },
        { ask: 1, v: n / 1000, msg: 'd in m einsetzen (oder v_c · 1000).' },
        { ask: 1, v: n * Math.PI, msg: 'π fehlt im Nenner: n = v_c : (π · d).' },
        { ask: 2, v: n / p.g.P, msg: 'v_f = n · f. Pro Umdrehung ein Vorschub, also mal rechnen.' },
        { ask: 3, v: i, msg: 'Die Leerdurchläufe fehlen: i = i_Z + i_L.' },
      ]);
    },
    tipps: () => ['Pro Umdrehung rückt der Meissel genau eine Steigung weiter: f = P.', 'n = v_c : (π · d), mit dem Nenndurchmesser d des Gewindes in m.', 'v_f = n · f und i = i_Z + i_L (Zustellungen + Leerdurchläufe).'],
    loesung: (p) => {
      const vc = VC_HM[p.w].gew, n = drehzahl(vc, p.g.d), i = zustellungen(p.g.P);
      return [
        `a) ${eq(`f = P = ${mm(p.g.P)}`)}`,
        `b) ${eq(`n = v_c : (π · d) = ${vc} m/min : (π · ${fmt(p.g.d / 1000, 3)} m) = ${n0(n)} 1/min`)}`,
        `c) ${eq(`v_f = n · f = ${n0(n)} 1/min · ${mm(p.g.P)} = ${n0(n * p.g.P)} mm/min`)}`,
        `d) ${eq(`i = i_Z + i_L = ${i} + ${p.iL} = ${i + p.iL}`)}`,
        'Der Vorschub ist riesig gegenüber dem Schlichten (0,1 bis 0,25 mm). Darum sind beim Gewinde viele kleine Zustellungen nötig.',
      ];
    },
  }),

  task({
    id: 'dr39', karte: 'gewindedrehen', stufe: 2, familie: 'umgekehrt', src: `${TB('327')}, ${TB('214')}`,
    title: 'Welches Gewinde wurde gedreht?',
    gen: () => ({ d: pick([6, 12, 16, 20, 24]), iL: pick([2, 3, 4]), o: mische(4) }),
    draw: () => tabSchnitte(),
    text: (p) => { const iz = zustellungen(REGEL[p.d]); return `Du zählst an der Maschine beim Drehen eines Regelgewindes <b>${iz + p.iL} Durchgänge</b>. Die letzten ${p.iL} waren Leerdurchläufe (ohne Zustellung). Die Tabelle zeigt einen Auszug der Richtwerte. a) Wie viele Zustellungen i_Z waren es? b) Welches Gewinde passt? Die Steigung der Regelgewinde findest du im Tabellenbuch.`; },
    asks: (p) => {
      const iz = zustellungen(REGEL[p.d]);
      // nur Gewinde mit anderer Schnittzahl, die nächsten zuerst
      const andere = Object.keys(REGEL).map(Number).filter((d) => zustellungen(REGEL[d]) !== iz && ![8, 30].includes(d)).sort((a, b) => Math.abs(REGEL[a] - REGEL[p.d]) - Math.abs(REGEL[b] - REGEL[p.d])).slice(0, 3);
      return [ganz('a) i_Z', iz), wahl('b) Gewinde', p.o, `M${p.d}`, andere.map((d) => [`M${d}`, `M${d} hat P = ${fmt(REGEL[d])} mm. Dafür stehen ${zustellungen(REGEL[d])} Zustellungen in der Tabelle, nicht ${iz}.`] as [string, string]))];
    },
    fehler: (p) => { const iz = zustellungen(REGEL[p.d]); return [{ ask: 0, v: iz + p.iL, msg: 'Das sind alle Durchgänge. Zieh die Leerdurchläufe ab.' }, { ask: 0, v: iz + 2 * p.iL, msg: 'Leerdurchläufe abziehen, nicht dazuzählen.' }]; },
    tipps: () => ['i = i_Z + i_L. Umgestellt: i_Z = i − i_L.', 'Suche i_Z in der rechten Spalte und lies links den Bereich der Steigung ab.', 'Regelgewinde: M6 → 1, M10 → 1,5, M12 → 1,75, M16 → 2, M20 → 2,5, M24 → 3, M36 → 4 mm.'],
    loesung: (p) => { const P = REGEL[p.d], iz = zustellungen(P); const z = SCHNITTE_GEWINDE.find(([, b]) => P <= b)!; return [`a) ${eq(`i_Z = i − i_L = ${iz + p.iL} − ${p.iL} = ${iz}`)}`, `b) ${iz} Zustellungen gehören zu P über ${fmt(z[0])} bis ${fmt(z[1])} mm${iz === 13 ? ' (oder bis 3,5 mm, das wäre M30)' : ''}. M${p.d} hat P = ${fmt(P)} mm. Das passt.`]; },
    loesungsbild: (p) => tabSchnitte(TAB_ZEILEN.findIndex(([, b]) => REGEL[p.d] <= b)),
  }),

  task({
    id: 'dr40', karte: 'gewindedrehen', stufe: 1, familie: 'bild', src: `${FK('171')}, ${FK('293')}`,
    title: 'Zustellung beim Gewindedrehen erkennen',
    gen: () => ({ art: pick(['radial', 'einseitig', 'wechselseitig'] as G.Zustellart[]), o: [mische(3), mische(3)] }),
    draw: (p) => G.zustellung(p.art),
    text: () => 'Die Gewinderille ist stark vergrössert. Jede Farbfläche ist ein Schnitt. Die kleinen Flächen oben kamen zuerst. a) Wie wurde der Meissel zugestellt? b) Was spricht für die Zustellung entlang der Flanke?',
    asks: (p) => [
      wahl('a) Zustellung', p.o[0], kerben[p.art].was, (Object.keys(kerben) as G.Zustellart[]).filter((k) => k !== p.art).map((k) => [kerben[k].was, kerben[k].warum] as [string, string])),
      wahl('b) Vorteil der Flanke', p.o[1], 'Der Span läuft besser ab, die Schneide wird geschont', [
        ['Der Vorschub darf kleiner als die Steigung sein', 'Nein. Beim Gewindedrehen gilt immer f = P, egal wie du zustellst.'],
        ['Die Leerdurchläufe am Schluss fallen ganz weg', 'Leerdurchläufe haben mit der Zustellungsart nichts zu tun. Sie glätten und machen das Mass genauer.'],
      ]),
    ],
    tipps: () => ['Schau, wo die Spitzen der einzelnen Schnitte liegen.', 'Alle Spitzen in der Mitte: radial. Alle auf einer Flanke: einseitig. Einmal links, einmal rechts: wechselseitig.', 'Schneiden beide Flanken gleichzeitig, stossen die Späne von links und rechts zusammen.'],
    loesung: (p) => [`a) <b>${kerben[p.art].was}</b>. ${kerben[p.art].warum}`, 'b) Bei der Flankenzustellung schneidet vor allem eine Seite. Der Span läuft besser ab und die Schneide wird geschont.', 'Auf der CNC-Maschine wählt man die Zustellungsart im Gewindezyklus.'],
    loesungsbild: (p) => G.zustellung(p.art, true),
  }),

  task({
    id: 'dr41', karte: 'gewindedrehen', stufe: 2, familie: 'rechnen', src: `${TB('214')}, ${TB('327')}`,
    title: 'Gewindetiefe und Zustellung pro Schnitt',
    gen: erst({ g: { d: 16, P: 2 } as Gw }, () => ({ g: pick([...REGELN.filter((x) => x.d >= 8), ...FEIN]) })),
    draw: (p) => G.profil({ P: `P = ${fmt(p.g.P)}`, h3: 'h_3 = ?', name: name(p.g) }),
    text: (p) => `Das Aussengewinde ${l(name(p.g))} (${l(`P = ${mm(p.g.P)}`)}) wird mit ${zustellungen(p.g.P)} Zustellungen gedreht. Tabellenbuch: h_3 = 0,6134 · P und d_3 = d − 1,2269 · P. Berechne a) die Gewindetiefe h_3, b) den Kerndurchmesser d_3 und c) die mittlere Zustellung pro Schnitt.`,
    asks: (p) => [num('a) h_3', 'mm', h3(p.g.P), 3), num('b) d_3', 'mm', d3(p.g.d, p.g.P), 2, 0.003), num('c) pro Schnitt', 'mm', h3(p.g.P) / zustellungen(p.g.P), 3, 0.03)],
    fehler: (p) => fehlerOhneGleiche(GEWINDEDREHEN.find((t) => t.id === 'dr41')!.asks(p), [
      { ask: 0, v: 0.5413 * p.g.P, msg: 'Das ist die Tiefe H_1 des Innengewindes. Beim Aussengewinde gilt h_3 = 0,6134 · P.' },
      { ask: 1, v: p.g.d - h3(p.g.P), msg: 'Die Tiefe zählt auf beiden Seiten: d_3 = d − 2 · h_3.' },
      { ask: 1, v: p.g.d - 1.0825 * p.g.P, msg: 'Das ist D_1, der Kerndurchmesser des Innengewindes.' },
      { ask: 2, v: (2 * h3(p.g.P)) / zustellungen(p.g.P), msg: 'Die Zustellung zählt im Radius: h_3 durch die Anzahl, nicht 2 · h_3.' },
    ]),
    tipps: () => ['h_3 ist die Tiefe auf einer Seite (im Radius).', 'd_3 ist um zwei Gewindetiefen kleiner als d.', 'Mittlere Zustellung = h_3 : i_Z.'],
    loesung: (p) => { const h = h3(p.g.P), i = zustellungen(p.g.P); return [
      `Formel ohne Zahlen: ${eq('h_3 = 0,6134 · P')} und ${eq('d_3 = d − 2 · h_3')}`,
      `a) ${eq(`h_3 = 0,6134 · P = 0,6134 · ${mm(p.g.P)} = ${mm(h, 3)}`)}`,
      `b) ${eq(`d_3 = d − 1,2269 · P = ${p.g.d} mm − 1,2269 · ${mm(p.g.P)} = ${mm(d3(p.g.d, p.g.P))}`)}`,
      `c) ${eq(`h_3 : i_Z = ${mm(h, 3)} : ${i} = ${mm(h / i, 3)}`)}`,
      'Kontrolle mit dem Tabellenbuch: Dort stehen h_3 und d_3 direkt in der Zeile des Gewindes.']; },
    loesungsbild: (p) => G.profil({ P: `P = ${fmt(p.g.P)}`, h3: `h_3 = ${fmt(h3(p.g.P), 2)}`, name: name(p.g) }),
  }),

  task({
    id: 'dr42', karte: 'gewindedrehen', stufe: 3, familie: 'kette', src: `${FK('293')}, Beispiel`,
    title: 'Einlaufweg: Der Schlitten braucht Anlauf',
    gen: erst({ g: { d: 24, P: 1.5, fein: true } as Gw, vc: 150, K: 600, platz: 3 }, () => ({ g: pick(FEIN), vc: pick([115, 130, 145, 150, 155]), K: pick([500, 600, 800]), platz: pick([2, 2.5, 3]) })),
    draw: (p) => G.einlauf({ name: name(p.g), ZE: 'Z_E' }),
    text: (p) => `Vor dem Gewinde ${l(name(p.g))} muss der Revolverschlitten auf die volle Vorschubgeschwindigkeit kommen. Dafür braucht er den Einlaufweg ${eq('Z_E = P · n : K')}. ${v(`v_c = ${p.vc} m/min`)}, Maschinenkenngrösse K = ${p.K} 1/min. a) Berechne n. b) Berechne den Einlaufweg Z_E. c) Vor dem Gewinde ist nur ${l(mm(p.platz))} Platz. Wie gross darf n höchstens sein?`,
    asks: (p) => { const n = drehzahl(p.vc, p.g.d); return [num('a) n', '1/min', n, 0), num('b) Z_E', 'mm', einlaufweg(p.g.P, n, p.K), 2), num('c) n höchstens', '1/min', (p.platz * p.K) / p.g.P, 0)]; },
    fehler: (p) => { const n = drehzahl(p.vc, p.g.d); return fehlerOhneGleiche(GEWINDEDREHEN.find((t) => t.id === 'dr42')!.asks(p), [
      { ask: 0, v: n / 1000, msg: 'd in m einsetzen (oder v_c · 1000).' },
      { ask: 1, v: n / p.K, msg: 'Die Steigung fehlt: Z_E = P · n : K.' },
      { ask: 2, v: p.platz * p.K, msg: 'Noch durch die Steigung teilen: n = Z_E · K : P.' },
      { ask: 2, v: p.platz * p.K * p.g.P, msg: 'Umstellen: P steht im Nenner, n = Z_E · K : P.' },
    ]); },
    tipps: () => ['n = v_c : (π · d) mit dem Nenndurchmesser.', 'n und K haben beide die Einheit 1/min. Sie kürzt sich weg, übrig bleibt mm.', 'Umstellen nach n: n = Z_E · K : P.'],
    loesung: (p) => { const n = drehzahl(p.vc, p.g.d), Z = einlaufweg(p.g.P, n, p.K), nm = (p.platz * p.K) / p.g.P; return [
      `a) ${eq(`n = ${p.vc} m/min : (π · ${fmt(p.g.d / 1000, 3)} m) = ${n0(n)} 1/min`)}`,
      `b) ${eq(`Z_E = P · n : K = ${mm(p.g.P)} · ${n0(n)} 1/min : ${p.K} 1/min = ${mm(Z)}`)}`,
      `c) ${eq(`n = Z_E · K : P = ${mm(p.platz)} · ${p.K} 1/min : ${mm(p.g.P)} = ${n0(nm)} 1/min`)}`,
      n > nm ? 'Zu wenig Platz: Du musst die Drehzahl senken. Damit sinken v_f und v_c.' : 'Der Platz reicht hier auch mit der berechneten Drehzahl.',
      'Startet der Meissel zu nahe, stimmt die Steigung am Anfang des Gewindes nicht.']; },
  }),

  task({
    id: 'dr43', karte: 'gewindedrehen', stufe: 3, familie: 'fehler', src: `${TB('320–321')}, ${FK('171')}, ${FK('429')}`,
    title: 'Fehler im Arbeitsplan',
    gen: () => {
      const art = pick(['f', 'eps', 'n', 'gang'] as const);
      return { art, g: pick([...FEIN, ...REGELN.filter((x) => x.d >= 16)]), vc: pick([115, 130, 145, 150]), o: mische(4) };
    },
    draw: (p) => { const a = plan(p); return G.tabelle('Arbeitsplan Gewindedrehen', ['Grösse', 'Wert'], [['Gewinde', a.name], ['Eckenwinkel der Platte', `ε = ${a.eps}°`], ['Schnittgeschwindigkeit', `v_c = ${a.vc} m/min`], ['Drehzahl', `n = ${n0(a.n)} 1/min (konstant)`], ['Vorschub', `f = ${fmt(a.f)} mm`], ...(p.art === 'gang' ? [] : [['Schnitte', `${a.iz} + 2 Leerdurchläufe`]])], [270, 320]); },
    text: (p) => `Ein Lernender hat den Arbeitsplan für ein ${p.art === 'gang' ? 'dreigängiges Trapezgewinde' : 'metrisches Aussengewinde'} geschrieben. Genau <b>eine</b> Zeile ist falsch. ${p.art === 'gang' ? 'Gewinde und v_c sind richtig.' : 'Gewinde, v_c und Anzahl der Schnitte sind richtig.'} a) Welche Zeile ist falsch? b) Wie heisst der richtige Wert${p.art === 'eps' ? ' in Grad' : p.art === 'n' ? ' in 1/min' : ' in mm'}?`,
    asks: (p) => {
      const a = plan(p), Z: Record<string, [string, string]> = {
        eps: ['Eckenwinkel ε', `Die Platte hat den Flankenwinkel des Gewindes: ${p.art === 'gang' ? 'Trapez 30°' : 'metrisch 60°'}. Das stimmt hier.`],
        n: ['Drehzahl n', `Rechne nach: n = v_c : (π · d). Das stimmt hier.`],
        f: ['Vorschub f', 'Der Vorschub entspricht der Steigung. Das stimmt hier.'],
      };
      const r = p.art === 'gang' ? 'f' : p.art;
      return [
        wahl('a) falsche Zeile', p.o, Z[r][0], Object.keys(Z).filter((k) => k !== r).map((k) => Z[k])),
        p.art === 'n' ? num('b) richtig', '1/min', a.soll, 0) : { ...num('b) richtig', p.art === 'eps' ? '°' : 'mm', a.soll, 2), exakt: true } as NumAsk,
      ];
    },
    fehler: (p) => { const a = plan(p); return fehlerOhneGleiche(GEWINDEDREHEN.find((t) => t.id === 'dr43')!.asks(p), [
      { ask: 1, v: p.art === 'eps' ? a.eps : p.art === 'n' ? a.n : a.f, msg: 'Das steht schon im Arbeitsplan und ist genau der Fehler.' },
      ...(p.art === 'gang' ? [{ ask: 1, v: 3, msg: '3 ist die Gangzahl (18 : 6). Der Vorschub ist die Steigung.' }] : []),
      ...(p.art === 'eps' ? [{ ask: 1, v: 30, msg: '30° gilt für das Trapezgewinde.' }] : []),
    ]); },
    tipps: (p) => ['Prüfe Zeile für Zeile: Profil, Drehzahl, Vorschub.', 'Flankenwinkel: metrisch 60°, Whitworth 55°, Trapez 30°. Drehzahl: n = v_c : (π · d).', p.art === 'gang' ? 'Tr 32 × 18 P6: Die erste Zahl nach × ist die Steigung, P6 ist die Teilung (Abstand der Gänge).' : 'Pro Umdrehung muss der Meissel genau eine Steigung weiter sein.'],
    loesung: (p) => { const a = plan(p); return [
      `Formel ohne Zahlen: ${eq('n = v_c : (π · d)')} und ${eq('f = P')}`,
      `Falsch ist: <b>${{ eps: 'Eckenwinkel', n: 'Drehzahl', f: 'Vorschub', gang: 'Vorschub' }[p.art]}</b>.`,
      p.art === 'eps' ? 'Metrisches Gewinde: Flankenwinkel 60°, also ε = 60°. 55° gehört zum Whitworth-Gewinde.'
        : p.art === 'n' ? `${eq(`n = ${a.vc} m/min : (π · ${fmt(a.d / 1000, 3)} m) = ${n0(a.soll)} 1/min`)} Im Plan fehlt π.`
        : p.art === 'gang' ? `Tr 32 × 18 P6: Steigung 18 mm, Teilung 6 mm, Gangzahl 18 : 6 = 3. Der Vorschub ist die Steigung: ${eq('f = 18 mm')}. Mit 6 mm gäbe es ein eingängiges Gewinde.`
        : `${eq(`f = P = ${mm(a.soll)}`)} ${fmt(a.f)} mm wäre ein Vorschub zum Schlichten.`,
    ]; },
  }),

  task({
    id: 'dr44', karte: 'gewindedrehen', stufe: 2, familie: 'waswaere', src: TB('327'),
    title: 'Kleines Gewinde: Schafft die Maschine die Drehzahl?',
    gen: erst({ d: 6, vc: 150, nmax: 4000 }, () => ({ d: pick([5, 6, 8, 10, 12, 16, 20]), vc: pick([115, 145, 150, 155]), nmax: pick([3000, 4000, 5000]) })),
    draw: (p) => G.drehzahlGrenze({ vc: p.vc, nmax: p.nmax }),
    text: (p) => `Ein Gewinde ${l(`M${p.d}`)} soll mit ${v(`v_c = ${p.vc} m/min`)} gedreht werden. Die Maschine dreht höchstens ${v(`n_max = ${p.nmax} 1/min`)}. Das Bild zeigt, welche Drehzahl bei welchem Durchmesser möglich ist. a) Welche Drehzahl ergibt die Rechnung? b) Mit welcher Drehzahl drehst du wirklich? c) Wie gross ist v_c dann?`,
    asks: (p) => { const n = drehzahl(p.vc, p.d), e = Math.min(n, p.nmax); return [num('a) n gerechnet', '1/min', n, 0), num('b) n wirklich', '1/min', e, 0), num('c) v_c wirklich', 'm/min', schnittgeschw(p.d, e), 1)]; },
    fehler: (p) => { const n = drehzahl(p.vc, p.d), g = n > p.nmax; return fehlerOhneGleiche(GEWINDEDREHEN.find((t) => t.id === 'dr44')!.asks(p), [
      { ask: 0, v: p.nmax, msg: 'Zuerst rechnen: n = v_c : (π · d).' },
      { ask: 1, v: g ? n : p.nmax, msg: g ? `So schnell dreht die Maschine nicht. Mehr als ${p.nmax} 1/min geht nicht.` : 'Die Maschine kann mehr, als du brauchst. Nimm die gerechnete Drehzahl, sonst wird v_c zu gross.' },
      { ask: 2, v: g ? p.vc : schnittgeschw(p.d, p.nmax), msg: g ? 'Mit der kleineren Drehzahl erreichst du v_c aus der Tabelle nicht mehr. Rechne v_c = π · d · n.' : 'Rechne mit der Drehzahl aus b).' },
    ]); },
    tipps: () => ['n = v_c : (π · d). Kleiner Durchmesser, grosse Drehzahl.', 'Vergleiche mit n_max: Der kleinere Wert gilt.', 'v_c wirklich = π · d · n, mit d in m.'],
    loesung: (p) => { const n = drehzahl(p.vc, p.d), g = n > p.nmax, e = Math.min(n, p.nmax); return [
      `Formel ohne Zahlen: ${eq('n = v_c : (π · d)')} und ${eq('v_c = π · d · n')}`,
      `a) ${eq(`n = ${p.vc} m/min : (π · ${fmt(p.d / 1000, 3)} m) = ${n0(n)} 1/min`)}`,
      `b) ${n0(n)} ist ${g ? 'grösser' : 'kleiner'} als n_max = ${p.nmax}. ${eq(`n = ${n0(e)} 1/min`)}`,
      `c) ${eq(`v_c = π · ${fmt(p.d / 1000, 3)} m · ${n0(e)} 1/min = ${vcM(schnittgeschw(p.d, e), 1)}`)}`,
      g ? 'Die Maschine begrenzt. Der Tabellenwert wird nicht erreicht, das Gewinde geht trotzdem.' : 'Die Maschine begrenzt hier nicht. v_c bleibt beim Tabellenwert.']; },
    loesungsbild: (p) => G.drehzahlGrenze({ vc: p.vc, nmax: p.nmax, d: p.d, dText: `M${p.d}` }),
  }),

  task({
    id: 'dr45', karte: 'gewindedrehen', stufe: 3, familie: 'kette', src: `${TB('321')}, Nr. 70; ${TB('330')}`,
    title: 'Abstechen bis zur Mitte',
    gen: erst({ d: 42, vc: 155, f: 0.05, la: 1, dr: 10 }, () => ({ d: rng(24, 60, 2), vc: pick(VC_HM).stech, f: pick([0.05, 0.08, 0.1, 0.12]), la: pick([1, 1.5, 2]), dr: pick([4, 5, 6, 8, 10]) })),
    draw: (p) => G.abstechen({ d: `⌀${p.d}`, l: 'l', la: `l_a = ${fmt(p.la)}`, kappa: true }),
    text: (p) => `Ein fertiges Teil wird von der Stange ${l(`⌀${p.d}`)} abgestochen. ${v(`v_c = ${p.vc} m/min`)} am Aussendurchmesser, ${l(`f = ${fmt(p.f)} mm`)}, Anlaufweg ${l(`l_a = ${mm(p.la)}`)}, konstante Drehzahl. Berechne a) n, b) den Vorschubweg L bis zur Drehmitte, c) die Hauptnutzungszeit t_h in min und d) die Schnittgeschwindigkeit, wenn nur noch ${l(`⌀${p.dr}`)} steht.`,
    asks: (p) => { const n = drehzahl(p.vc, p.d), L = p.d / 2 + p.la; return [num('a) n', '1/min', n, 0), num('b) L', 'mm', L, 1, 0.001), num('c) t_h', 'min', hauptzeit(L, 1, n, p.f), 3), num(`d) v_c bei ⌀${p.dr}`, 'm/min', schnittgeschw(p.dr, n), 1)]; },
    fehler: (p) => { const n = drehzahl(p.vc, p.d), L = p.d / 2 + p.la; return fehlerOhneGleiche(GEWINDEDREHEN.find((t) => t.id === 'dr45')!.asks(p), [
      { ask: 0, v: drehzahl(p.vc, p.d / 2), msg: 'Beim Abstechen rechnet das Tabellenbuch mit dem Aussendurchmesser d, nicht mit d_m.' },
      { ask: 1, v: p.d + p.la, msg: 'Der Meissel fährt nur bis zur Mitte: L = d : 2 + l_a.' },
      { ask: 1, v: p.d / 2, msg: 'Der Anlaufweg l_a fehlt.' },
      { ask: 2, v: hauptzeit(L, 1, n, p.f) * 60, msg: 'Das sind Sekunden. Gefragt sind Minuten.' },
      { ask: 3, v: p.vc, msg: 'v_c bleibt nur gleich, wenn die Drehzahl steigt. Hier ist n konstant.' },
    ]); },
    tipps: () => ['n = v_c : (π · d) mit dem Aussendurchmesser.', 'Einstechtiefe l = d : 2. L = l + l_a. t_h = L · i : (n · f) mit i = 1.', 'v_c = π · d · n mit dem Restdurchmesser und derselben Drehzahl.'],
    loesung: (p) => { const n = drehzahl(p.vc, p.d), L = p.d / 2 + p.la, t = hauptzeit(L, 1, n, p.f); return [
      `a) ${eq(`n = ${p.vc} m/min : (π · ${fmt(p.d / 1000, 3)} m) = ${n0(n)} 1/min`)}`,
      `b) ${eq(`L = d : 2 + l_a = ${mm(p.d / 2)} + ${mm(p.la)} = ${mm(L)}`)}`,
      `c) ${eq(`t_h = L · i : (n · f) = ${mm(L)} · 1 : (${n0(n)} 1/min · ${mm(p.f)}) = ${fmt(t, 3)} min`)} (etwa ${n0(t * 60)} s)`,
      `d) ${eq(`v_c = π · ${fmt(p.dr / 1000, 3)} m · ${n0(n)} 1/min = ${vcM(schnittgeschw(p.dr, n), 1)}`)}`,
      'In der Drehmitte ist v_c = 0. Darum bricht das Teil am Schluss mit einem kleinen Zapfen (Butzen) ab. Die geneigte Schneide hält den Butzen am fertigen Teil klein.']; },
    loesungsbild: (p) => G.vcVerlauf({ d: p.d, vc: p.vc, dr: p.dr, vr: fmt(schnittgeschw(p.dr, drehzahl(p.vc, p.d)), 1) }),
  }),

  task({
    id: 'dr46', karte: 'gewindedrehen', stufe: 2, familie: 'rechnen', src: `${FK('172')}, ${TB('330')}`,
    title: 'Breite Nut einstechen',
    gen: () => { const ap = pick([2, 3, 4]); return { d: rng(40, 80, 5), ap, b: ap * pick([2, 3]) + pick([0.5, 1, 1.5]), t: rng(2, 6, 0.5), la: pick([1, 2]), f: pick([0.05, 0.08, 0.1]), n: pick([500, 710, 1000]) }; },
    draw: (p) => G.einstechen({ b: `b = ${fmt(p.b)}`, ap: `a_p = ${fmt(p.ap)}`, l: `l = ${fmt(p.t)}`, la: `l_a = ${fmt(p.la)}`, d: `⌀${p.d}` }),
    text: (p) => `In eine Welle kommt eine Nut für einen Dichtring. Die Stechplatte ist schmaler als die Nut, der Meissel sticht darum mehrmals nebeneinander ein (Masse im Bild). Drehzahl ${v(`n = ${p.n} 1/min`)}, ${l(`f = ${fmt(p.f)} mm`)}. Bestimme a) die kleinste Anzahl Einstiche i, b) den Vorschubweg L pro Einstich und c) die Hauptnutzungszeit t_h in min.`,
    asks: (p) => { const i = einstiche(p.b, p.ap), L = p.t + p.la; return [ganz('a) i', i), num('b) L', 'mm', L, 1, 0.001), num('c) t_h', 'min', hauptzeit(L, i, p.n, p.f), 3)]; },
    fehler: (p) => { const L = p.t + p.la; return fehlerOhneGleiche(GEWINDEDREHEN.find((t) => t.id === 'dr46')!.asks(p), [
      { ask: 0, v: Math.floor(p.b / p.ap), msg: 'Abgerundet bleibt ein Steg stehen. Immer aufrunden, der letzte Einstich überlappt.' },
      { ask: 0, v: p.b / p.ap, msg: 'Es gibt nur ganze Einstiche. Aufrunden.' },
      { ask: 1, v: p.t, msg: 'Der Anlaufweg l_a fehlt.' },
      { ask: 2, v: hauptzeit(L, 1, p.n, p.f), msg: 'Das ist die Zeit für einen Einstich. Noch mal i.' },
    ]); },
    tipps: () => ['Nutbreite durch Schnittbreite, dann aufrunden: i ≥ b : a_p.', 'L = l + l_a (l = Einstechtiefe).', 't_h = L · i : (n · f). Der Durchmesser ist hier nicht nötig, weil n schon gegeben ist.'],
    loesung: (p) => { const i = einstiche(p.b, p.ap), L = p.t + p.la; return [
      `a) ${eq(`i ≥ b : a_p = ${mm(p.b)} : ${mm(p.ap)} = ${fmt(p.b / p.ap, 2)} → ${i}`)}`,
      `b) ${eq(`L = l + l_a = ${mm(p.t)} + ${mm(p.la)} = ${mm(L)}`)}`,
      `c) ${eq(`t_h = L · i : (n · f) = ${mm(L)} · ${i} : (${p.n} 1/min · ${mm(p.f)}) = ${fmt(hauptzeit(L, i, p.n, p.f), 3)} min`)}`,
      'Vorteil: Eine Platte genügt für verschiedene Nutbreiten, und die Toleranz der Breite lässt sich genau treffen.']; },
  }),

  task({
    id: 'dr47', karte: 'gewindedrehen', stufe: 2, familie: 'begruenden', src: `${TB('328')}, ${FK('173')}`,
    title: 'Hartdrehen statt Schleifen',
    gen: () => ({ hrc: pick([48, 52, 54, 57, 58, 59, 62, 63]), art: pick(['Schruppen', 'Schlichten'] as const), d: rng(20, 80, 5), q: pick([0, 1, 2]), o: mische(4) }),
    draw: () => tabHart(),
    text: (p) => `Eine gehärtete Welle mit ${p.hrc} HRC wird bei normalen Bedingungen längs rundgedreht (${p.art}, ${l(`d = ${p.d} mm`)}). a) Lies den Startwert für v_c ab. b) Berechne n. c) ${['Was ist ein Vorteil gegenüber dem Schleifen?', 'Warum bleibt das Härtegefüge fast unverändert?', 'Eine andere Welle hat 68 HRC. Welcher Schneidstoff geht dort noch?'][p.q]}`,
    asks: (p) => {
      const vc = hartWert(p), C: [string, [string, string][]][] = [
        ['Maschine und Werkzeuge kosten weniger', [['Die Zerspankräfte sind deutlich kleiner', 'Beim Hartdrehen sind die Kräfte gross. Es braucht stabile Maschinen und sicheres Spannen.'], ['Lange dünne Wellen gehen viel besser', 'Im Gegenteil: Die grosse Passivkraft drängt dünne Wellen ab.'], ['Der Span bleibt kalt und biegt sich weich', 'Die Späne glühen, sie sind über 1000 °C heiss.']]],
        ['Die Wärme geht mit den Spänen weg', [['Die Wärme geht ins Futter und ins Bett', 'Der grösste Teil steckt in den glühenden Spänen.'], ['Es entsteht beim Schneiden kaum Wärme', 'Doch, die Späne sind über 1000 °C heiss.'], ['Das Werkstück wird nachher neu gehärtet', 'Nein. Hartdrehen ist die Fertigbearbeitung nach dem Härten.']]],
        ['Kubisches Bornitrid (CBN)', [['Schneidkeramik (Oxidkeramik)', 'Schneidkeramik eignet sich bis etwa 64 HRC.'], ['Hartmetall (beschichtet)', 'Für das Hartdrehen nimmt man Schneidkeramik oder CBN.'], ['Schnellarbeitsstahl (HSS)', 'HSS ist für gehärteten Stahl zu weich.']]],
      ];
      return [ganz('a) v_c', vc, 'm/min'), num('b) n', '1/min', drehzahl(vc, p.d), 0), wahl('c)', p.o, C[p.q][0], C[p.q][1])];
    },
    fehler: (p) => { const z = VC_HART.find(([h]) => p.hrc <= h)!, vc = hartWert(p), i = VC_HART.indexOf(z); return fehlerOhneGleiche(GEWINDEDREHEN.find((t) => t.id === 'dr47')!.asks(p), [
      { ask: 0, v: p.art === 'Schruppen' ? z[3] : z[2], msg: `Das ist die Spalte für das ${p.art === 'Schruppen' ? 'Schlichten' : 'Schruppen'}.` },
      ...(i > 0 ? [{ ask: 0, v: VC_HART[i - 1][p.art === 'Schruppen' ? 2 : 3], msg: `Diese Zeile gilt nur bis ${VC_HART[i - 1][0]} HRC. ${p.hrc} HRC gehört in die nächste Zeile.` }] : []),
      { ask: 1, v: drehzahl(vc, p.d) / 1000, msg: 'd in m einsetzen (oder v_c · 1000).' },
    ]); },
    tipps: () => ['Suche die erste Zeile, deren Grenze die Härte noch einschliesst.', 'n = v_c : (π · d). Längsrunddrehen, also mit d.', 'Härter heisst: kleinere Schnittgeschwindigkeit. Schneidkeramik bis etwa 64 HRC, CBN bis etwa 70 HRC.'],
    loesung: (p) => { const z = VC_HART.find(([h]) => p.hrc <= h)!, vc = hartWert(p); return [
      `Formel ohne Zahlen: ${eq('n = v_c : (π · d)')}`,
      `a) ${p.hrc} HRC gehört in die Zeile «bis ${z[0]} HRC», Spalte ${p.art}: ${eq(`v_c = ${vc} m/min`)}`,
      `b) ${eq(`n = ${vc} m/min : (π · ${fmt(p.d / 1000, 3)} m) = ${n0(drehzahl(vc, p.d))} 1/min`)}`,
      `c) ${['Hartdrehen kann das Schleifen teilweise ersetzen: Maschine und Werkzeuge sind günstiger, und trocken fällt die Entsorgung des Kühlschmierstoffs weg.', 'Der grösste Teil der Wärme geht mit den glühenden Spänen weg. Das Werkstück wird nur wenig warm.', 'CBN geht bis etwa 70 HRC, Schneidkeramik bis etwa 64 HRC. Unter 50 HRC verschleisst CBN schneller.'][p.q]}`]; },
    loesungsbild: (p) => tabHart(VC_HART.findIndex(([h]) => p.hrc <= h)),
  }),

  task({
    id: 'dr48', karte: 'gewindedrehen', stufe: 2, familie: 'begruenden', src: `${FK('175–176')}`,
    title: 'Welches Spannmittel passt?',
    gen: () => ({ f: pick([0, 1, 2, 3, 4, 5]), o: mische(4) }),
    draw: (p) => G.teil(SPANNEN[p.f].teil),
    text: (p) => SPANNEN[p.f].text,
    asks: (p) => [wahl(SPANNEN[p.f].teil === 'ring' ? 'Ergebnis' : 'Spannmittel', p.o, SPANNEN[p.f].r, SPANNEN[p.f].f)],
    tipps: (p) => ['Frag dich: Welche Fläche muss frei bleiben, und welche Form hat das Teil?', 'Futter: aussen an drei Stellen. Spannzange: fast am ganzen Umfang. Dorn: in der Bohrung. Spitzen: an den Stirnseiten.', SPANNEN[p.f].tipp],
    loesung: (p) => [`Richtig: <b>${SPANNEN[p.f].r}</b>.`, SPANNEN[p.f].why, 'Warnung: Spannbacken nicht zu weit aus dem Futter herausstehen lassen. Sie sind dann schlecht geführt, halten zu wenig und erhöhen die Unfallgefahr.'],
    loesungsbild: (p) => G.spannmittel(SPANNEN[p.f].mittel),
  }),

  task({
    id: 'dr49', karte: 'gewindedrehen', stufe: 1, familie: 'bild', src: FK('177–178'),
    title: 'Baugruppen der Drehmaschine',
    gen: () => ({ b: pick(G.BAUGRUPPEN.map((x) => x.id)), o: [mische(4), mische(4)] }),
    draw: (p) => G.drehmaschine({ hervor: p.b }),
    text: () => 'Universaldrehmaschine von vorne, vereinfacht. a) Wie heisst die gelbe Baugruppe? b) Was ist ihre Aufgabe?',
    asks: (p) => {
      const r = G.BAUGRUPPEN.find((x) => x.id === p.b)!;
      const nah: Record<G.Baugruppe, G.Baugruppe[]> = { spindelstock: ['reitstock', 'plan', 'bett'], bett: ['spindelstock', 'leit', 'reitstock'], reitstock: ['spindelstock', 'ober', 'bett'], plan: ['ober', 'leit', 'reitstock'], ober: ['plan', 'spindelstock', 'reitstock'], leit: ['bett', 'plan', 'spindelstock'] };
      const falsch = nah[p.b].map((id) => G.BAUGRUPPEN.find((x) => x.id === id)!);
      return [
        wahl('a) Name', p.o[0], r.name, falsch.map((x) => [x.name, `${x.name}: ${x.aufgabe}.`])),
        wahl('b) Aufgabe', p.o[1], r.aufgabe, falsch.map((x) => [x.aufgabe, `Das macht der Teil «${x.name}».`])),
      ];
    },
    tipps: () => ['Links steckt der Antrieb mit dem Futter, rechts die Stütze.', 'Die Schlitten liegen übereinander: unten Bettschlitten, dann Planschlitten, oben Oberschlitten.', 'Die lange Schraube vorne am Bett braucht es nur zum Gewindedrehen.'],
    loesung: (p) => { const r = G.BAUGRUPPEN.find((x) => x.id === p.b)!; return [`<b>${r.name}</b>: ${r.aufgabe}.`, 'Links Spindelstock, rechts Reitstock, unten das Maschinenbett. Dazwischen fährt der Werkzeugschlitten: Bettschlitten (längs), Planschlitten (quer) und Oberschlitten.', 'Zum Gewindedrehen verbindet die Schlossmutter den Bettschlitten mit der Leitspindel. So stimmt f = P.']; },
    loesungsbild: () => G.drehmaschine({ namen: true }),
  }),
];

/** Arbeitsplan zu dr43 mit genau einem Fehler. soll = richtiger Wert der falschen Zeile. */
function plan(p: { art: 'f' | 'eps' | 'n' | 'gang'; g: Gw; vc: number }) {
  if (p.art === 'gang') return { name: 'Tr 32 × 18 P6', d: 32, eps: 30, vc: 60, n: drehzahl(60, 32), f: 6, iz: zustellungen(6), soll: 18 };
  const n = drehzahl(p.vc, p.g.d), basis = { name: `M${p.g.d} × ${fmt(p.g.P)}`, d: p.g.d, eps: 60, vc: p.vc, n, f: p.g.P, iz: zustellungen(p.g.P) };
  if (p.art === 'f') return { ...basis, f: 0.2, soll: p.g.P };
  if (p.art === 'eps') return { ...basis, eps: 55, soll: 60 };
  return { ...basis, n: n * Math.PI, soll: n };
}

const hartWert = (p: { hrc: number; art: 'Schruppen' | 'Schlichten' }) => VC_HART.find(([h]) => p.hrc <= h)![p.art === 'Schruppen' ? 2 : 3];
const tabHart = (hervor = -1) => G.tabelle('Hartdrehen, gehärteter Stahl: Startwert v_c in m/min', ['Härte', 'Plandrehen', 'Schruppen', 'Schlichten'], VC_HART.map(([h, a, b, c]) => [`bis ${h} HRC`, String(a), String(b), String(c)]), [160, 140, 140, 140], hervor);

interface Spannfall { teil: G.Teil; mittel: G.Spannmittel; text: string; r: string; f: [string, string][]; tipp: string; why: string }
const SPANNEN: Spannfall[] = [
  {
    teil: 'sechskant', mittel: 'backen', text: 'Einzelne Sechskantstücke mit verschiedenen Schlüsselweiten werden an der Stirnseite plangedreht. Womit spannst du sie?', r: 'Dreibackenfutter',
    f: [['Spanndorn', 'Ein Dorn braucht eine fertige Bohrung im Teil.'], ['Zugspannzange', 'Eine Spannzange passt nur zu einem kleinen Massbereich. Hier wechseln die Grössen.'], ['Zwischen Spitzen', 'Die Spitzen belegen die Stirnseite. Genau die soll plangedreht werden.']],
    tipp: '6 Flächen geteilt durch 3 Spannstellen geht auf.', why: 'Die drei Backen liegen auf jeder zweiten Fläche. Geeignet für runde sowie regelmässige 3- und 6-kantige Teile. Die Backen lassen sich auf jede Grösse einstellen.',
  },
  {
    teil: 'welle', mittel: 'spitzen', text: 'Eine Welle muss in einer Aufspannung auf ihrer ganzen Länge überdreht werden. Womit spannst du sie?', r: 'Zwischen Spitzen',
    f: [['Dreibackenfutter', 'Die Backen decken ein Ende der Welle ab. Dort kannst du nicht drehen.'], ['Druckspannzange', 'Die Spannzange umfasst ein Ende. Dort kannst du nicht drehen.'], ['Spanndorn', 'Ein Dorn braucht eine Bohrung. Die Welle ist voll.']],
    tipp: 'Der ganze Umfang muss frei sein. Es bleiben nur die Stirnseiten.', why: 'Ein Stirnmitnehmer drückt mit gehärteten Zähnen gegen die Planseite und nimmt die Welle mit. Der Umfang bleibt ganz frei.',
  },
  {
    teil: 'buchse', mittel: 'dorn', text: 'Die Bohrung einer Buchse ist fertig. Jetzt wird der ganze Aussendurchmesser rundlaufend zur Bohrung gedreht. Womit spannst du sie?', r: 'Spanndorn',
    f: [['Dreibackenfutter aussen', 'Die Backen liegen genau auf der Fläche, die du drehen willst.'], ['Zugspannzange', 'Die Zange umfasst den Aussendurchmesser, den du drehen willst.'], ['Stirnmitnehmer allein', 'Er nimmt nur an der Planseite mit. Die Bohrung zentriert er nicht.']],
    tipp: 'Spanne dort, wo das Teil schon fertig ist.', why: 'Der Spanndorn wird durch einen Kegel gespreizt und hält in der Bohrung. Alternative: der leicht kegelige Drehdorn (C = 1 : 2000), der eingepresst wird.',
  },
  {
    teil: 'stange', mittel: 'zug', text: 'Von einer blanken dünnen Stange werden viele Stifte mit hoher Drehzahl gedreht. Der Rundlauf muss gut sein, und die Oberfläche darf keine Druckstellen haben. Womit spannst du?', r: 'Spannzange',
    f: [['Dreibackenfutter', 'Es drückt nur an drei Stellen. Bei hoher Drehzahl verringert die Fliehkraft die Spannkraft.'], ['Spanndorn', 'Ein Dorn braucht eine Bohrung. Die Stange ist voll.'], ['Drehdorn', 'Auch der Drehdorn wird in eine Bohrung gepresst.']],
    tipp: 'Gesucht ist ein Spannmittel, das fast den ganzen Umfang umfasst.', why: 'Die Spannzange verteilt die Kraft fast auf den ganzen Umfang. Das gibt guten Rundlauf, schont die Oberfläche und geht bei hohen Drehzahlen.',
  },
  {
    teil: 'bolzen', mittel: 'druck', text: 'Bolzen werden ab Stange mit engem Längenmass gedreht. Beim Spannen darf sich die Stange nicht in Längsrichtung verschieben. Was wählst du?', r: 'Druckspannzange',
    f: [['Zugspannzange', 'Sie wird in den Kegel gezogen und nimmt die Stange ein wenig mit. Das Längenmass verschiebt sich.'], ['Spanndorn', 'Ein Dorn braucht eine Bohrung im Teil.'], ['Drehdorn', 'Ein Drehdorn wird in eine Bohrung gepresst.']],
    tipp: 'Bei einer der beiden Zangen bewegt sich nur die Hülse, nicht die Zange.', why: 'Bei der Druckspannzange schiebt sich die Druckhülse über die Zange. Die Stange bleibt längs am gleichen Ort. Nachteil: Sie braucht mehr Platz.',
  },
  {
    teil: 'ring', mittel: 'ring', text: 'Ein dünnwandiger Ring wird im Dreibackenfutter stark gespannt. Dann wird die Bohrung rund ausgedreht. Was passiert nach dem Ausspannen?', r: 'Die Bohrung ist unrund',
    f: [['Die Bohrung bleibt rund', 'Rund war sie nur im gespannten Zustand. Der Ring federt zurück.'], ['Die Bohrung wird kegelig', 'Die Backen drücken radial an drei Stellen. Das gibt keinen Kegel in Längsrichtung.'], ['Die Bohrung ist exzentrisch', 'Die drei Backen drücken gleichmässig zur Mitte. Die Mitte bleibt, die Form ändert sich.']],
    tipp: 'Der Ring ist elastisch verformt, solange er gespannt ist.', why: 'Die Backen drücken den Ring elastisch ein. Du drehst die Bohrung in diesem Zustand rund. Nach dem Ausspannen federt der Ring zurück und die Bohrung wird unrund. Darum die Spannkraft an die Form des Teils anpassen.',
  },
];

// ---------- Karte, Formeln, Nachschlagen, Karteikarten ----------
const fo = (s: string) => eq(alsHtml(s));

export const KARTE_GEWINDEDREHEN: Karte = { id: 'gewindedrehen', title: 'Gewindedrehen und weitere Drehverfahren', ziel: 'Du bestimmst Vorschub, Drehzahl und Schnitte beim Gewindedrehen, unterscheidest Rechts- und Linksgewinde, rechnest beim Stechdrehen und wählst Spannmittel.', hilfreich: ['drehzahl', 'zeit'] };

export const FORMELN_GEWINDEDREHEN: Formel[] = [
  { name: 'Gewindedrehen', f: `${fo('f = P')} &nbsp; ${fo('n = [v_c|π · d]')} &nbsp; ${fo('v_f = n · P')}`, g: 'P = Steigung in mm, d = Nenndurchmesser des Gewindes. Mehrgängig: f = ganze Steigung, nicht die Teilung' },
  { name: 'Anzahl der Schnitte beim Gewindedrehen', f: fo('i = i_Z + i_L'), g: 'i_Z = Zustellungen (Tabellenbuch S. 327, nach P), i_L = 2 bis 4 Leerdurchläufe ohne Zustellung' },
  { name: 'Gewindetiefe und Kerndurchmesser (Aussengewinde)', f: `${fo('h_3 = 0,6134 · P')} &nbsp; ${fo('d_3 = d − 1,2269 · P')}`, g: 'Metrisches ISO-Gewinde, Tabellenbuch S. 214' },
  { name: 'Einlaufweg beim Gewindedrehen (CNC)', f: fo('Z_E = [P · n|K]'), g: 'Z_E in mm, K = Maschinenkenngrösse in 1/min' },
  { name: 'Abstechen und Einstechen', f: `${fo('L = l + l_a')} &nbsp; ${fo('t_h = [L · i|n · f]')}`, g: 'Abstechen einer vollen Stange: l = d : 2, i = 1. Breite Nut: i ≥ b : a_p, aufrunden (a_p = Schnittbreite). n mit dem Aussendurchmesser d' },
];

const w = (id: string, titel: string, art: Wissen['art'], text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({ id: `dr-${id}`, thema: 'Drehen: Gewinde, Stechen, Spannen', art, titel, text, kapitel: 'drehen', quelle: `${quelle}, 22.12.2026`, datum: '2026-12-22', ...o });
export const WISSEN_GEWINDEDREHEN: Wissen[] = [
  w('gewindedrehen', 'Gewindedrehen', 'formel', 'Der Vorschub ist die Steigung: f = P. Die Drehzahl bleibt bei allen Schnitten gleich, darum gibt man n an und nicht v_c. Anzahl der Schnitte i = i_Z + i_L. Richtwerte i_Z: P bis 0,75 → 5, bis 1 → 6, bis 1,5 → 7, bis 1,75 → 9, bis 2 → 10, bis 2,5 → 11, bis 3,5 → 13, bis 5 → 15, bis 6 mm → 16. Dazu 2 bis 4 Leerdurchläufe. Konventionell: Leitspindel und Schlossmutter. CNC: Die Steuerung rechnet den Vorschub aus n und P.', `${FK('171')}, ${TB('321, 327')}`, { formel: 'f = P · i = i_Z + i_L', bild: 'dr-gewinde' }),
  w('gewindesinn', 'Rechts- und Linksgewinde drehen', 'merksatz', 'Drehrichtung und Vorschubrichtung bestimmen den Drehsinn des Gewindes. Wechselt eine davon, entsteht das andere Gewinde. Werkzeug hinter der Drehmitte, Vorschub zum Futter: Rechtsgewinde mit der Platte über Kopf, Linksgewinde mit sichtbarer Spanfläche. Linksgewinde tragen den Zusatz LH.', `${FK('171')}, ${TB('327')}`, { bild: 'dr-gewinde-lh' }),
  w('zustellungsart', 'Zustellung beim Gewindedrehen', 'begriff', 'Radial: gerade hinein, beide Flanken schneiden. Einseitig: entlang einer Flanke, der Span läuft besser ab und die Schneide wird geschont. Wechselseitig: abwechselnd links und rechts.', `${FK('171, 293, 297')}, ${TB('366')}`, { bild: 'dr-zustellung' }),
  w('stechdrehen', 'Stechdrehen', 'begriff', 'Abstechen trennt das Teil von der Stange. Die Schneide ist geneigt (κ = 0° bis 25°), damit am fertigen Teil nur ein kleiner Butzen bleibt. Mit Gegenspindel geht es ohne Butzen. Einstechen macht Nuten: quer (zur Achse hin) oder längs (in die Stirnseite). Die Platte ist meist schmaler als die Nut und sticht mehrmals ein. f = 0,05 bis 0,15 mm mit Hartmetall. Zur Mitte hin fällt v_c bei konstanter Drehzahl bis auf null.', `${FK('172')}, ${TB('327, 330')}`, { bild: 'dr-abstechen' }),
  w('hartdrehen', 'Hartdrehen', 'begriff', 'Fertigbearbeitung von gehärteten Teilen mit Schneidkeramik (bis etwa 64 HRC) oder CBN (bis etwa 70 HRC). Ersetzt teilweise das Schleifen: günstigere Maschine und Werkzeuge, oft trocken. Braucht stabile Maschinen, denn die Kräfte sind gross. Schlecht für lange dünne Wellen. Je härter, desto kleiner v_c.', `${FK('173')}, ${TB('328')}`),
  w('spannmittel', 'Spannmittel beim Drehen', 'merksatz', 'Dreibackenfutter: runde, 3- und 6-kantige Teile. Spannzange: fast der ganze Umfang, guter Rundlauf, hohe Drehzahl. Die Zugspannzange zieht das Teil leicht mit, die Druckspannzange nicht. Zwischen Spitzen mit Stirnmitnehmer: ganze Länge überdrehen. Spann- oder Drehdorn: Spannen in der fertigen Bohrung. Dünnwandige Teile nicht zu stark spannen, sie federn zurück und werden unrund. Warnung: Vorstehende Spannbacken erhöhen die Unfallgefahr.', FK('175–176'), { bild: 'dr-spannen' }),
  w('drehmaschine', 'Baugruppen der Drehmaschine', 'begriff', 'Spindelstock mit Arbeitsspindel, Maschinenbett (steif, schwingungsdämpfend), Werkzeugschlitten (Bettschlitten mit Schlosskasten, Planschlitten, Oberschlitten), Vorschubgetriebe, Leitspindel (Gewindedrehen), Zugspindel, Reitstock (stützt lange Teile oder hält Bohrwerkzeuge). CNC-Maschinen haben meist ein Schrägbett und einen Revolver.', FK('177–179'), { bild: 'dr-maschine' }),
];
export const BILDER_GEWINDEDREHEN: Record<string, () => SVGSVGElement> = {
  'dr-gewinde': () => G.gewinde({ dreh: 'ab', vor: 'links', platte: 'unten', f: 'f = P', name: 'Rechtsgewinde' }),
  'dr-gewinde-lh': () => G.gewinde({ dreh: 'auf', vor: 'links', platte: 'oben', f: 'f = P', name: 'Linksgewinde (LH)' }),
  'dr-zustellung': () => G.zustellung('einseitig', true),
  'dr-abstechen': () => G.abstechen({ d: 'd', l: 'l', la: 'l_a', kappa: true }),
  'dr-spannen': () => G.spannmittel('backen'),
  'dr-maschine': () => G.drehmaschine({ namen: true }),
};

const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });
export const BEGRIFFE_GEWINDEDREHEN: Begriff[] = [
  q('Wie gross ist der Vorschub f beim Gewindedrehen?', 'Gleich der Steigung P', 'Pro Umdrehung rückt der Meissel genau einen Gang weiter.', { falle: 'Mehrgängiges Gewinde: die ganze Steigung nehmen, nicht die Teilung.' }),
  q('Wie heissen die letzten Schnitte beim Gewindedrehen, bei denen der Meissel nicht mehr zugestellt wird?', 'Leerdurchläufe', '2 bis 4 Stück. Sie glätten die Flanken und machen das Mass genauer.', { merk: 'i = i_Z + i_L' }),
  q('Wie heisst die Gewinde-Zustellung, bei der der Meissel einer Flanke entlang tiefer geht?', 'Einseitige Zustellung (Flankenzustellung)', 'Der Span läuft besser ab, die Schneide wird geschont.', { bild: () => G.zustellung('einseitig', true) }),
  q('Welche zwei Teile einer konventionellen Drehmaschine erzeugen beim Gewindedrehen den Vorschub?', 'Leitspindel und Schlossmutter', 'Auf der CNC-Maschine rechnet die Steuerung den Vorschub aus Drehzahl und Steigung.', { bild: () => G.drehmaschine({ hervor: 'leit' }) }),
  q('Wie heisst der kleine Zapfen, der beim Abstechen in der Drehmitte stehen bleibt?', 'Butzen', 'Mit geneigter Schneide bleibt er am fertigen Teil klein. Mit einer Gegenspindel gibt es keinen.', { bild: () => G.abstechen({ kappa: true }) }),
  q('Wie heisst die Fertigbearbeitung gehärteter Teile mit Schneidkeramik oder CBN auf der Drehmaschine?', 'Hartdrehen', 'Sie kann das Schleifen teilweise ersetzen. Die Wärme geht mit den glühenden Spänen weg.'),
  q('Welches Spannmittel hält ein Drehteil in seiner fertigen Bohrung und wird durch einen Kegel gespreizt?', 'Spanndorn', 'Der Aussendurchmesser bleibt frei.', { falle: 'Der Drehdorn wird nicht gespreizt, sondern eingepresst (C = 1 : 2000).', bild: () => G.spannmittel('dorn') }),
  q('Womit treibt man eine Welle an, die zwischen Spitzen auf der ganzen Länge überdreht wird?', 'Stirnmitnehmer', 'Gehärtete Zähne drücken gegen die Planseite. Der Umfang bleibt frei.', { bild: () => G.spannmittel('spitzen') }),
];
