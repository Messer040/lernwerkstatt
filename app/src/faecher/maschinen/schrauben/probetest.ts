// Probetest «Angewandte Fachkenntnisse»: eine Baugruppe, mehrere Teilfragen. Fragearten nach den Projekten in
// Machine World Kap. 5 und 9. Eigene Baugruppen, eigene Werte, eigene Bilder.
// Splint und Kronenmutter: NA S. 273, TB S. 244. Anaerob: TB S. 412. H-Sätze: TB S. 416.
import { task, type Task } from '../../../core/types';
import { C, blatt, bolzen, boden, el, kraft, line, mittellinie, resultierende, scheibe, txt } from '../../../core/draw/svg';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../hilfe';
import { re, REGEL } from './rechnen';

const SRC = 'Probetest «Angewandte Fachkenntnisse» (Stil der Projekte in Machine World)';
type S = SVGSVGElement;
const FS = 20;
const teil = (s: S, x: number, y: number, w: number, h: number, fill: string = C.STAHL) => s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 2 }));

/** Kraft in der Spindel aus zwei gleich gespannten Trumen, je α zur Spindelachse geneigt. */
export const spindelkraft = (FV: number, grad: number) => 2 * FV * Math.cos((grad * Math.PI) / 180);

/** Splint nach NA S. 273: Gewinde, Nennmass d (Splintloch), Schlüsselweite der Kronenmutter nach TB S. 244. */
export const SPLINT = [
  { M: 8, d: 2, s: 13 },
  { M: 10, d: 2.5, s: 16 },
  { M: 12, d: 3.2, s: 18 },
  { M: 16, d: 4, s: 24 },
  { M: 20, d: 4, s: 30 },
  { M: 24, d: 5, s: 36 },
];

/** Laufrolle auf einem Bolzen, gehalten mit einer Sechskantschraube (Schnitt). */
export function laufrolle(M: number, L: number): S {
  const s = blatt(330, 'Laufrolle, mit einer Sechskantschraube und Scheibe an die Achse geschraubt'), y = 170;
  boden(s, 60, 40, 40, 260);
  teil(s, 100, y - 40, 300, 80); // Achse
  for (const v of [-1, 1]) teil(s, 150, v < 0 ? y - 118 : y + 42, 200, 76, '#bcd3ee'); // Rolle
  txt(s, 250, y - 72, 'Rolle', { 'text-anchor': 'middle', 'font-size': FS });
  txt(s, 180, y - 14, 'Achse', { 'text-anchor': 'middle', 'font-size': FS });
  teil(s, 400, y - 66, 14, 132, C.GESTELL); // Scheibe
  teil(s, 414, y - 30, 30, 60, '#d5dbe3'); line(s, 414, y - 12, 444, y - 12); line(s, 414, y + 12, 444, y + 12);
  // Gewinde in der Achse
  s.append(el('rect', { x: 262, y: y - 18, width: 138, height: 36, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2 }));
  line(s, 262, y - 13, 400, y - 13); line(s, 262, y + 13, 400, y + 13);
  mittellinie(s, 40, y, 470, y);
  line(s, 440, y - 24, 490, y - 66); txt(s, 470, y - 98, 'Pos. 4', { 'font-size': FS, 'font-weight': 600 });
  txt(s, 470, y - 74, `M${M} × ${L}`, { 'font-size': FS });
  line(s, 380, y + 10, 480, y + 66); txt(s, 488, y + 72, 'mit Klebstoff', { 'font-size': FS }); txt(s, 488, y + 96, 'gesichert', { 'font-size': FS });
  return s;
}

/** Kronenmutter mit Splint: Ansicht von der Seite, daneben die Tabelle. */
export function kronenSplint(): S {
  const s = blatt(400, 'Kronenmutter mit Splint und Tabelle der Splinte'), x = 150, y = 250;
  teil(s, 40, y, 220, 50, '#bcd3ee');
  teil(s, 78, y - 14, 144, 14, C.GESTELL);
  teil(s, 92, y - 84, 116, 70, '#d5dbe3'); // Sechskant
  line(s, 121, y - 84, 121, y - 14); line(s, 179, y - 84, 179, y - 14);
  for (const dx of [-58, -16, 30]) teil(s, x + dx, y - 124, 28, 40, '#d5dbe3'); // Zinnen
  teil(s, x - 34, y - 168, 68, 44, C.STAHL); // Bolzenende
  teil(s, x - 34, y + 50, 68, 40, C.STAHL);
  line(s, x - 27, y - 168, x - 27, y - 124); line(s, x + 27, y - 168, x + 27, y - 124);
  // Splint durch die Schlitze
  s.append(el('circle', { cx: 84, cy: y - 104, r: 11, fill: 'none', stroke: '#8a5a12', 'stroke-width': 6 }));
  line(s, 94, y - 104, 222, y - 104, { stroke: '#8a5a12', 'stroke-width': 8 });
  line(s, 220, y - 106, 240, y - 124, { stroke: '#8a5a12', 'stroke-width': 5 }); line(s, 220, y - 102, 240, y - 84, { stroke: '#8a5a12', 'stroke-width': 5 });
  mittellinie(s, x, y - 184, x, y + 108);
  txt(s, 30, 34, 'Radachse', { 'font-size': FS });
  // Tabelle
  const X = [300, 455, 620], Y0 = 56, zh = 42;
  txt(s, (X[0] + X[1]) / 2, Y0 + 28, 'Gewinde', { 'font-size': FS, 'text-anchor': 'middle', 'font-weight': 600 });
  txt(s, (X[1] + X[2]) / 2, Y0 + 28, 'Splint d mm', { 'font-size': FS, 'text-anchor': 'middle', 'font-weight': 600 });
  SPLINT.forEach((z, i) => {
    txt(s, (X[0] + X[1]) / 2, Y0 + 28 + (i + 1) * zh, `M${z.M}`, { 'font-size': FS, 'text-anchor': 'middle' });
    txt(s, (X[1] + X[2]) / 2, Y0 + 28 + (i + 1) * zh, fmt(z.d), { 'font-size': FS, 'text-anchor': 'middle' });
  });
  for (let r = 0; r <= 7; r++) line(s, X[0], Y0 + r * zh, X[2], Y0 + r * zh, { 'stroke-width': r < 2 ? 2 : 1 });
  X.forEach((q) => line(s, q, Y0, q, Y0 + 7 * zh));
  return s;
}

/** Spannrolle mit Gewindestange: Beide Trume ziehen schräg nach oben, die Stange hält unten. */
export function spannrolle(o: { grad: number; M: number; kraefte?: boolean }): S {
  const s = blatt(450, 'Spannrolle mit Gewindestange, beide Riementrume laufen schräg nach oben'), x = 300, y = 190, rr = 62;
  const a = (o.grad * Math.PI) / 180, zeichW = Math.max(a, 0.2);
  // Trume tangential an der Rolle
  for (const v of [-1, 1]) {
    const px = x + v * rr * Math.cos(zeichW), py = y + rr * Math.sin(zeichW), n = o.kraefte ? 120 : 175;
    line(s, px, py, px + v * n * Math.sin(zeichW), py - n * Math.cos(zeichW), { stroke: '#3b3f46', 'stroke-width': 9 });
    if (o.kraefte) kraft(s, px + v * (n + 4) * Math.sin(zeichW), py - (n + 4) * Math.cos(zeichW), px + v * (n + 64) * Math.sin(zeichW), py - (n + 64) * Math.cos(zeichW));
  }
  s.append(el('path', { d: `M${x - rr * Math.cos(zeichW)},${y + rr * Math.sin(zeichW)} A${rr},${rr} 0 0 0 ${x + rr * Math.cos(zeichW)},${y + rr * Math.sin(zeichW)}`, fill: 'none', stroke: '#3b3f46', 'stroke-width': 9 }));
  scheibe(s, x, y, rr - 5);
  // Gabel und Gewindestange
  teil(s, x - 12, y - 12, 24, 100, C.GESTELL); bolzen(s, x, y);
  teil(s, x - 9, y + 88, 18, 122, '#e3e8ee');
  for (let i = 0; i < 12; i++) line(s, x - 9, y + 96 + i * 9.5, x + 9, y + 92 + i * 9.5);
  boden(s, x - 120, y + 160, 104, 18); boden(s, x + 16, y + 160, 104, 18);
  teil(s, x - 22, y + 180, 44, 18, '#d5dbe3');
  mittellinie(s, x, 12, x, 420);
  txt(s, x + 40, y + 130, `Gewindestange M${o.M}`, { 'font-size': FS });
  txt(s, x + 40, y + 206, 'Mutter zum Spannen', { 'font-size': FS });
  txt(s, x - 8 - 118 * Math.sin(zeichW) - 30, 40, 'α', { 'font-size': FS, fill: C.L }); txt(s, x + 8 + 118 * Math.sin(zeichW) + 14, 40, 'α', { 'font-size': FS, fill: C.L });
  txt(s, 20, 150, 'Trum 1', { 'font-size': FS }); txt(s, 470, 150, 'Trum 2', { 'font-size': FS });
  if (o.kraefte) { resultierende(s, x, y + 214, x, y + 236); txt(s, x - 60, y + 234, 'F_Z', { 'font-size': FS, fill: C.R }); }
  return s;
}

export const PROBETEST: Task[] = sauber([
  task({
    id: 'sv47', karte: 'probetest', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Laufrolle: Schraube bezeichnen und mit Klebstoff sichern',
    gen: () => ({ M: pick([10, 12, 16]), L: pick([30, 35, 40]), o: ord(4, 4, 4, 4) }),
    draw: (p) => laufrolle(p.M, p.L),
    text: (p) => `Eine Sechskantschraube M${p.M} × ${p.L} (Pos. 4) hält die Scheibe vor der Laufrolle. Das Gewinde reicht bis zum Kopf, Festigkeitsklasse 8.8. Auf der Stückliste steht «mit anaerobem Klebstoff sichern». a) Normbezeichnung? b) Was heisst anaerob? c) Was bewirkt der Klebstoff? d) Auf der Flasche steht H317. Was müssen Sie beachten?`,
    asks: (p) => [
      W('a) Normbezeichnung', p.o[0], `Sechskantschraube ISO 4017-M${p.M}×${p.L}-8.8`, [
        [`Sechskantschraube ISO 4014-M${p.M}×${p.L}-8.8`, 'ISO 4014 hat einen Schaft ohne Gewinde. Hier reicht das Gewinde bis zum Kopf.'],
        [`Zylinderschraube ISO 4762-M${p.M}×${p.L}-8.8`, 'ISO 4762 ist die Zylinderschraube mit Innensechskant.'],
        [`Sechskantmutter ISO 4032-M${p.M}×${p.L}-8.8`, 'ISO 4032 ist eine Mutter. Sie hat keine Länge.'],
      ]),
      W('b) Anaerob', p.o[1], 'Er härtet im engen Gewindespalt aus, wenn keine Luft dazukommt.', [
        ['Er härtet an der Luft aus, wenn die Feuchtigkeit dazukommt.', 'So härtet Cyanacrylat (Sekundenkleber) aus.'],
        ['Er härtet im Ofen aus, wenn die Wärme dazukommt.', 'So härten warmhärtende Klebstoffe aus, zum Beispiel einige Epoxidharze.'],
        ['Er härtet unter UV-Licht aus, wenn der Spalt offen liegt.', 'So härten UV-Klebstoffe aus. In das Gewinde kommt kein Licht.'],
      ]),
      W('c) Wirkung', p.o[2], 'Er füllt das Spiel im Gewinde und verhindert das Losdrehen.', [
        ['Er erhöht die Vorspannkraft und verhindert das Setzen.', 'Die Vorspannkraft kommt vom Anziehen, nicht vom Klebstoff.'],
        ['Er schmiert das Gewinde und erleichtert das Losdrehen.', 'Ausgehärtet hält er die Gewindeflanken fest.'],
        ['Er lässt die Mutter etwas losdrehen und hält sie nur vor dem Abfallen.', 'Das ist eine Verliersicherung. Klebstoff ist eine Losdrehsicherung.'],
      ]),
      W('d) H317', p.o[3], 'Er kann allergische Hautreaktionen verursachen: Handschuhe tragen.', [
        ['Er kann schwere Augenschäden verursachen: Gesichtsschutz tragen.', 'Das ist ein anderer H-Satz (H318).'],
        ['Er kann sich an der Luft entzünden: Funken und Flammen fernhalten.', 'H-Sätze für Brand beginnen mit H2. H3 steht für die Gesundheit.'],
        ['Er kann Gewässer schädigen: Reste nicht in den Ablauf leeren.', 'H-Sätze für die Umwelt beginnen mit H4.'],
      ]),
    ],
    tipps: () => ['ISO 4014 und ISO 4017 unterscheiden sich durch den Schaft.', 'an-aerob: ohne Luft.', 'H2.. = physikalische Gefahr, H3.. = Gesundheit, H4.. = Umwelt.'],
    loesung: (p) => [
      `a) Sechskantschraube ISO 4017-M${p.M}×${p.L}-8.8 (Gewinde annähernd bis Kopf).`,
      'b) Anaerob = ohne Sauerstoff. Der Klebstoff bleibt in der Flasche mit Luft flüssig und härtet im Gewinde aus.',
      'c) Losdrehsicherung, stoffschlüssig. Das Gewinde muss vorher sauber und fettfrei sein.',
      'd) H317: Kann allergische Hautreaktionen verursachen. Schutzhandschuhe tragen, Hautkontakt vermeiden.',
    ],
  }),
  task({
    id: 'sv48', karte: 'probetest', stufe: 2, familie: 'bild', src: SRC,
    title: 'Radachse: Kronenmutter mit Splint',
    gen: () => { const z = pick(SPLINT.slice(1)), L = z.M === 10 ? 25 : z.M === 12 ? 32 : z.M === 16 ? 36 : z.M === 20 ? 45 : 50; return { z, L, o: ord(4, 4, 4) }; },
    draw: () => kronenSplint(),
    text: (p) => `Die Kronenmutter einer Radachse hat das Gewinde M${p.z.M} und die Schlüsselweite ${p.z.s} mm. a) Welchen Nenndurchmesser hat der passende Splint? b) Der Splint aus Stahl ist ${p.L} mm lang. Wie lautet die Bezeichnung? c) Zu welcher Art Schraubensicherung gehört er? d) Darf man den alten Splint nach dem Radwechsel wieder einsetzen?`,
    asks: (p) => {
      const nach = SPLINT.filter((z) => z.d !== p.z.d).sort((a, b) => Math.abs(a.d - p.z.d) - Math.abs(b.d - p.z.d));
      return [
        { k: 'a) Splint d', unit: 'mm', v: p.z.d, exakt: true },
        W('b) Bezeichnung', p.o[0], `Splint ISO 1234-${fmt(p.z.d)}×${p.L}-St`, [
          [`Splint ISO 1234-${p.z.M}×${p.L}-St`, 'Vorne steht das Nennmass des Splints, nicht das Gewinde.'],
          [`Splint ISO 1234-${fmt(nach[0].d)}×${p.L}-St`, `${fmt(nach[0].d)} mm gehört zu M${nach[0].M}.`],
          [`Spannstift ISO 8752-${fmt(p.z.d)}×${p.L}-St`, 'Ein Spannstift wird eingepresst. Hier werden zwei Schenkel umgebogen.'],
        ]),
        W('c) Art der Sicherung', p.o[1], 'Verliersicherung: Die Mutter kann sich etwas drehen, fällt aber nicht ab.', [
          ['Losdrehsicherung: Die Mutter kann sich wegen der Reibung nicht drehen.', 'Der Splint wirkt durch Form, nicht durch Reibung. Im Schlitz bleibt etwas Spiel.'],
          ['Setzsicherung: Der Splint gleicht das Setzen der Verbindung federnd aus.', 'Der Splint federt nicht. Setzsicherungen sind zum Beispiel Spannscheiben.'],
          ['Klebesicherung: Der Splint verbindet Mutter und Gewinde stoffschlüssig.', 'Der Splint ist formschlüssig. Er wird nicht geklebt.'],
        ]),
        W('d) Wieder einsetzen?', p.o[2], 'Nein, weil die umgebogenen Schenkel beim zweiten Biegen brechen können.', [
          ['Ja, weil die Schenkel beim Biegen nur elastisch verformt werden.', 'Sie bleiben gebogen, also plastisch verformt.'],
          ['Ja, weil der Splint keine Kraft aufnehmen muss.', 'Er muss halten, wenn sich die Mutter lösen will.'],
          ['Nein, weil der Splint beim Ausbauen immer dicker wird.', 'Die Dicke ändert sich kaum. Das Problem ist das Biegen.'],
        ]),
      ];
    },
    fehler: (p) => [{ ask: 0, v: p.z.M, msg: 'Das ist das Gewinde. Lies in der Tabelle die Spalte «Splint d».' }],
    tipps: () => ['Tabelle: Zeile mit dem Gewinde suchen.', 'Aufbau: Name, Norm, Nennmass × Länge, Werkstoff.', 'Im Schlitz der Krone bleibt etwas Spiel.'],
    loesung: (p) => [
      `a) M${p.z.M}: Splint mit Nennmass ${fmt(p.z.d)} mm (NA S. 273, TB S. 244).`,
      `b) Splint ISO 1234-${fmt(p.z.d)}×${p.L}-St.`,
      'c) Verliersicherung, formschlüssig: Der Splint sitzt in einem Schlitz der Krone und geht quer durch den Bolzen.',
      'd) Immer einen neuen Splint nehmen.',
    ],
  }),
  task({
    id: 'sv49', karte: 'probetest', stufe: 3, familie: 'kette', src: SRC,
    title: 'Riemen spannen mit der Gewindestange',
    gen: () => ({ FV: pick([600, 900, 1200, 1500, 2000]), grad: pick([15, 20, 25, 30]), M: pick([8, 10, 12] as const), kl: pick(['5.6', '8.8'] as const), o: ord(4) }),
    draw: (p) => spannrolle(p),
    text: (p) => `Die Gewindestange M${p.M} (Klasse ${p.kl}, S = ${fmt(REGEL[p.M].S, 1)} mm²) zieht die Spannrolle nach unten. Jedes Trum zieht mit ${f(`F_V = ${p.FV} N`)} unter ${l(`α = ${p.grad}°`)} zur Stangenachse. a) Welche Zugkraft F_Z wirkt in der Stange? b) Wie gross ist die Zugspannung? c) Welche Sicherheit gegen die Streckgrenze hat die Stange? d) Wozu dient die Stange?`,
    asks: (p) => {
      const FZ = spindelkraft(p.FV, p.grad), sz = FZ / REGEL[p.M].S;
      return [
        { k: 'a) F_Z', unit: 'N', v: FZ }, { k: 'b) σ_z', unit: 'N/mm²', v: sz }, { k: 'c) Sicherheit ν', unit: '', v: re(p.kl) / sz, tol: 0.03 },
        W('d) Aufgabe der Stange', p.o[0], 'Sie verstellt die Rolle, damit man den Riemen spannen und nachspannen kann.', [
          ['Sie überträgt das Drehmoment von der Rolle auf das Gestell.', 'Die Rolle dreht frei. In der Stange wirkt nur Zug.'],
          ['Sie dämpft die Schwingungen, damit der Riemen leiser läuft.', 'Dafür bräuchte es eine Feder oder einen Dämpfer.'],
          ['Sie verstellt die Rolle, damit sich die Übersetzung ändert.', 'Die Übersetzung hängt von den Scheibendurchmessern ab, nicht von der Spannrolle.'],
        ]),
      ];
    },
    fehler: (p) => {
      const FZ = spindelkraft(p.FV, p.grad);
      return [
        { ask: 0, v: 2 * p.FV, msg: 'Die Trume ziehen schräg. In Richtung der Stange wirkt nur F_V · cos α.' },
        { ask: 0, v: FZ / 2, msg: 'Zwei Trume ziehen an der Rolle.' },
        { ask: 0, v: 2 * p.FV * Math.sin((p.grad * Math.PI) / 180), msg: 'α wird zur Stangenachse gemessen. In Richtung der Stange gilt der Cosinus.' },
        { ask: 1, v: FZ / ((Math.PI / 4) * p.M ** 2), msg: 'Im Gewinde zählt der Spannungsquerschnitt S, nicht der Nenndurchmesser.' },
        { ask: 2, v: (Number(p.kl.split('.')[0]) * 100) / (FZ / REGEL[p.M].S), msg: 'Das ist R_m. Gegen die Streckgrenze rechnet man mit R_e.' },
      ];
    },
    tipps: () => ['Zerlege jede Trumkraft: ein Teil längs der Stange, ein Teil quer. Die Querteile heben sich auf.', 'F_Z = 2 · F_V · cos α.', 'σ_z = F_Z : S, ν = R_e : σ_z. R_e aus der Festigkeitsklasse.'],
    loesung: (p) => {
      const FZ = spindelkraft(p.FV, p.grad), S0 = REGEL[p.M].S, sz = FZ / S0, [a, b] = p.kl.split('.');
      return [
        `a) ${eq(`${f('F_Z')} = 2 · ${f('F_V')} · cos α = 2 · ${p.FV} N · cos ${p.grad}° = ${fmt(FZ)} N`)}`,
        `b) ${eq(`σ_z = ${f('F_Z')} : S = ${fmt(FZ)} N : ${fmt(S0, 1)} mm² = ${fmt(sz, 1)} N/mm²`)}`,
        `c) ${eq(`R_e = ${a} · ${b} · 10 = ${re(p.kl)} N/mm²`)}, ${eq(`ν = R_e : σ_z = ${fmt(re(p.kl) / sz, 1)}`)}`,
        'd) Mit der Mutter zieht man die Rolle nach. So bekommt ein gelängter Riemen wieder Vorspannung.',
      ];
    },
    loesungsbild: (p) => spannrolle({ ...p, kraefte: true }),
  }),
]);
