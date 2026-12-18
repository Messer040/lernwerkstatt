// Kräfte selbst einzeichnen (Antwortart «pfeile», 18.12.2026): Lager antippen, Radial- und Axialpfeil mit Richtung und Grösse wählen.
// Stil der Klausur 2 «Lager», Nr. 9 («Zeichnen Sie mit Pfeilen die möglichen Kräfte in die Lager ein. Wählen Sie die Grösse
// der Pfeile entsprechend der Grösse der Kräfte»). Eigene Bilder, Kräfte magenta. Das Bild steht in der Antwort (wie «setzen»), darum meist ohne draw.
import { task, type PfeilGruppe, type PfeilStelle, type Task } from '../../../core/types';
import { pick } from '../../../core/zahl';
import { W, buch, ord } from '../hilfe';
import * as B from './bilder';

const KL = 'im Stil der Klausur 2 «Lager», Nr. 9';

const GROESSE = ['kein Pfeil', 'klein', 'mittel', 'gross'];
const RICHT = ['kein Pfeil', '→ nach rechts', '← nach links', '↔ beide Seiten'];
// kurze Knöpfe, damit vier in eine Zeile passen (Handy)
const OPT_GR = ['kein', 'klein', 'mittel', 'gross'];
const OPT_RI = ['kein', '→ rechts', '← links', '↔ beide'];
const RI_IDX = { r: 1, l: 2, b: 3 } as const;
const IDX_RI = [null, 'r', 'l', 'b'] as const;

/** Drei Gruppen für ein Wälzlager: Radialpfeil, Axialpfeil (Richtung), Axialpfeil (Grösse, nur mit Axialpfeil). */
function lagerGruppen(t: B.Typ): PfeilGruppe[] {
  const k = B.KRAFT[t], ri = B.RICHTUNG[t];
  const name = B.NAME[t];
  const gross = (soll: number, x: number, quer: boolean) =>
    soll === 0
      ? quer ? 'Die Scheiben stehen quer zur Achse. Quer dazu stützen sie nicht: kein Radialpfeil.' : 'Ein Ring hat keine Borde oder Rillen. Er verschiebt sich axial: kein Axialpfeil (in der Prüfung gab es dafür Abzug).'
      : x === 0
        ? `Das ${name} nimmt ${quer ? 'radial' : 'axial'} Kraft auf. Hier gehört ein Pfeil hin.`
        : x > soll
          ? `Zu gross. ${name}: ${B.MERKMAL[t]}.`
          : `Zu klein. ${name}: ${B.MERKMAL[t]}.`;
  const richtig = ri ? RI_IDX[ri] : 0;
  return [
    { k: 'Radialpfeil (quer zur Achse)', opts: OPT_GR, richtig: k.r, msg: OPT_GR.map((_, x) => (x === k.r ? undefined : gross(k.r, x, true))) },
    {
      k: 'Axialpfeil (längs zur Achse)', opts: OPT_RI, richtig,
      msg: OPT_RI.map((_, x) => {
        if (x === richtig) return undefined;
        if (richtig === 0) return gross(0, x, false);
        if (x === 0) return `Das ${name} nimmt auch axial Kraft auf. Hier gehört ein Pfeil hin.`;
        if (richtig === 3) return 'Rillen oder Borde an beiden Ringen stützen von beiden Seiten.';
        if (x === 3) return 'Die Laufbahn ist schräg oder nur einseitig gestützt. Das Lager hält nur in eine Richtung.';
        return 'Falsche Seite. Der Pfeil muss den Wälzkörper gegen die Schulter oder die schräge Laufbahn des Aussenrings drücken.';
      }),
    },
    { k: 'Grösse des Axialpfeils', opts: OPT_GR.slice(1), richtig: Math.max(0, k.a - 1), nurWenn: 1, msg: OPT_GR.slice(1).map((_, x) => (x === k.a - 1 ? undefined : gross(k.a, x + 1, false))) },
  ];
}

/** Vorschau der Pfeile an einem Lager aus der Wahl [radial, richtung, grösse]. */
const lagerVorschau = (g: SVGGElement, cx: number, w: (number | null)[], labels = false) => {
  const s = g.closest('svg') as SVGSVGElement;
  const ri = w[1] ? IDX_RI[w[1]] : null;
  B.lagerPfeile(s, g, cx, w[0] ?? 0, ri, w[2] === null || w[2] === undefined ? null : w[2] + 1, { labels });
};

const textLoesung = (t: B.Typ) => {
  const k = B.KRAFT[t], ri = B.RICHTUNG[t];
  return `${B.NAME[t]}: radial ${GROESSE[k.r]}, axial ${ri ? `${GROESSE[k.a]}, ${RICHT[RI_IDX[ri]].slice(2)}` : 'kein Pfeil'}. Erkennen: ${B.MERKMAL[t]}.`;
};

/** Zwei Lager auf einer Welle: Radialpfeil ja/nein, Axialpfeil mit Richtung. */
const wellenGruppen = (radialMsg: string, axialRichtig: number, axialMsg: (x: number) => string): PfeilGruppe[] => [
  { k: 'Radialpfeil (quer zur Achse)', opts: ['kein', 'Pfeil'], richtig: 1, msg: [radialMsg, undefined] },
  { k: 'Axialpfeil (längs zur Achse)', opts: OPT_RI, richtig: axialRichtig, msg: OPT_RI.map((_, x) => (x === axialRichtig ? undefined : axialMsg(x))) },
];

export const AUFGABEN_PFEILE: Task[] = [
  task({
    id: 'la79', karte: 'waelz', stufe: 2, familie: 'bild', src: KL,
    title: 'Pfeile selbst einzeichnen: ein Lager',
    gen: () => ({ t: pick(B.TYPEN) }),
    text: (p) => `Zeichne die Kräfte ein, die das ${B.NAME[p.t]} aufnehmen kann. Wähle die Grösse der Pfeile passend zur Grösse der Kraft. Ein Axialpfeil zeigt die Kraft auf die Welle: «→» wird von links eingezeichnet, «←» von rechts.`,
    asks: (p) => [{
      kind: 'pfeile' as const, k: 'Pfeile im Lager',
      basis: () => B.lagerSchnitt(p.t),
      stellen: [{ id: 'l', name: B.NAME[p.t], x: 320, y: 230, gruppen: lagerGruppen(p.t) }],
      vorschau: (g: SVGGElement, w: (number | null)[][]) => lagerVorschau(g, 320, w[0], true),
    }],
    tipps: (p) => ['Zuerst die Ringe ansehen: Liegen sie um die Achse (radial) oder quer zur Achse (Scheiben)?', 'Glatter Ring ohne Bord = kein Axialpfeil. Schräge Laufbahn = Axialpfeil nur von einer Seite.', `Merkmal hier: ${B.MERKMAL[p.t]}.`],
    loesung: (p) => [textLoesung(p.t), 'Der Pfeil von aussen zeigt die Kraft, mit der die Welle gegen das Lager drückt. Er muss den Wälzkörper gegen eine Schulter oder eine schräge Laufbahn drücken.'],
    loesungsbild: (p) => B.lagerSchnitt(p.t, { name: true, kraefte: true }),
  }),
  task({
    id: 'la80', karte: 'waelz', stufe: 3, familie: 'bild', src: KL,
    title: 'Prüfung Nr. 9: zwei Lager benennen und Kräfte einzeichnen',
    gen: buch<{ t: [B.Typ, B.Typ]; o: number[][] }>({ t: ['zylinder', 'axialpendel'], o: ord(4, 4) }, () => {
      const a = pick(B.TYPEN);
      return { t: [a, pick(B.TYPEN.filter((x) => x !== a))], o: ord(4, 4) };
    }),
    draw: (p) => B.zweiLager(p.t[0], p.t[1]),
    text: () => 'Wie in der Prüfung: a) und b) Wie heissen die zwei Lager? c) Zeichne mit Pfeilen die möglichen Kräfte in die Lager ein. Wähle die Grösse der Pfeile passend zur Grösse der Kräfte.',
    asks: (p) => {
      const nah = (t: B.Typ) => B.TYPEN.filter((x) => x !== t).sort((x, y) => Number(B.KRAFT[y].a > 0 === B.KRAFT[t].a > 0) - Number(B.KRAFT[x].a > 0 === B.KRAFT[t].a > 0)).slice(0, 3);
      return [
        ...p.t.map((t, i) => W(`${'ab'[i]}) Lager ${'AB'[i]}`, p.o[i], B.NAME[t], nah(t).map((x) => [B.NAME[x], `Das wäre das ${B.NAME[x]}: ${B.MERKMAL[x]}.`] as [string, string]))),
        {
          kind: 'pfeile' as const, k: 'c) Pfeile in beide Lager',
          basis: () => B.zweiLager(p.t[0], p.t[1]),
          stellen: p.t.map((t, i): PfeilStelle => ({ id: 'AB'[i], name: `Lager ${'AB'[i]}`, x: B.ZWEI_X[i], y: 230, gruppen: lagerGruppen(t) })),
          vorschau: (g: SVGGElement, w: (number | null)[][]) => w.forEach((x, i) => lagerVorschau(g, B.ZWEI_X[i], x)),
        },
      ];
    },
    tipps: () => ['Erst den Wälzkörper, dann die Lage der Ringe: um die Achse oder quer dazu?', 'Zylinderrollenlager mit glattem Ring: kein Axialpfeil. Axiallager (Scheiben quer): grosser Axialpfeil, radial wenig oder nichts.', 'Kegelrolle leicht schräg (Ringe um die Achse) oder stark schräg mit Scheiben (Axial-Pendelrollenlager)?'],
    loesung: (p) => [
      `a) A: ${textLoesung(p.t[0])}`,
      `b) B: ${textLoesung(p.t[1])}`,
      'Aus der Prüfung: Beim Zylinderrollenlager wurde ein Axialpfeil gezeichnet (Abzug). Das rechte Lager war ein Axial-Pendelrollenlager, nicht ein Kegelrollenlager: Scheiben quer zur Achse, Rollen etwa 45°, Hauptlast axial.',
    ],
    loesungsbild: (p) => B.zweiLager(p.t[0], p.t[1], { name: true, kraefte: true }),
  }),
  task({
    id: 'la81', karte: 'lagerung', stufe: 2, familie: 'bild', src: KL,
    title: 'Fest- und Loslager: Kräfte einzeichnen',
    gen: () => ({}),
    text: () => 'Eine Welle mit zwei Rillenkugellagern A und B. Tippe jedes Lager an und zeichne die Kräfte ein, die es in dieser Einbausituation aufnehmen kann. Schau genau, wie die Aussenringe im Gehäuse gehalten sind.',
    asks: () => [{
      kind: 'pfeile' as const, k: 'Pfeile an A und B',
      basis: () => B.festLosLagerung({ frage: true }),
      stellen: [
        {
          id: 'A', name: 'Lager A', x: B.FESTLOS_X[0], y: B.FESTLOS_CY,
          gruppen: wellenGruppen('Jedes Lager trägt die Welle radial.', 0, () => 'Der Aussenring von A hat im Gehäuse links und rechts Platz. Er kann axial verschieben: A ist das Loslager und nimmt keine Axialkraft auf.'),
        },
        {
          id: 'B', name: 'Lager B', x: B.FESTLOS_X[1], y: B.FESTLOS_CY,
          gruppen: wellenGruppen('Jedes Lager trägt die Welle radial.', 3, (x) => (x === 0
            ? 'Bei B klemmen Gehäuseschulter und Deckel den Aussenring, die Nutmutter hält den Innenring. B hält axial.'
            : 'B ist auf beiden Seiten gehalten (Schulter und Deckel, Wellenabsatz und Nutmutter). Es hält in beide Richtungen.')),
        },
      ],
      vorschau: (g: SVGGElement, w: (number | null)[][]) => {
        const s = g.closest('svg') as SVGSVGElement;
        w.forEach((x, i) => B.wellenPfeile(s, g, B.FESTLOS_X[i], x[0] ? { y1: 40, y2: 96 } : null, x[1] ? IDX_RI[x[1]] : null, 310));
      },
    }],
    tipps: () => ['Radial tragen beide Lager.', 'Kann der Aussenring im Gehäuse nach links oder rechts rutschen? Dann gibt es dort keine Axialkraft.', 'Das Festlager ist innen und aussen auf beiden Seiten gehalten.'],
    loesung: () => [
      'A ist das Loslager: radial ja, axial kein Pfeil. Der Aussenring kann im Gehäuse verschieben, wenn sich die Welle bei Wärme dehnt.',
      'B ist das Festlager: radial ja, axial in beide Richtungen. Gehäuseschulter und Deckel klemmen den Aussenring, Wellenabsatz und Nutmutter den Innenring.',
      'Aus der Prüfung (Nr. 12): Bei der axialen Sicherung auch sagen, womit der Aussenring gehalten ist (Deckel, Dichtungsflansch).',
    ],
    loesungsbild: () => {
      const s = B.festLosLagerung();
      [3, 0].forEach((x, i) => B.wellenPfeile(s, s, B.FESTLOS_X[i], { y1: 64, y2: 96 }, IDX_RI[x], 310));
      return s;
    },
  }),
  task({
    id: 'la82', karte: 'lagerung', stufe: 3, familie: 'bild', src: KL,
    title: 'Angestellte Kegelrollenlager: Kräfte einzeichnen',
    gen: () => ({ art: pick(['O', 'X'] as const), o: ord(2) }),
    text: () => 'Eine Welle ist mit zwei Kegelrollenlagern angestellt gelagert (oben ist je eine Hälfte gezeichnet). a) Welche Anordnung ist das? b) Tippe jedes Lager an und zeichne die Kräfte ein, die es aufnehmen kann.',
    asks: (p) => {
      const soll = B.ANORDNUNG_RI[p.art].map((r) => RI_IDX[r]);
      return [
        W('a) Anordnung', p.o[0], `${p.art}-Anordnung`, [[`${p.art === 'O' ? 'X' : 'O'}-Anordnung`, p.art === 'O' ? 'Bei der X-Anordnung kreuzen sich die Drucklinien zwischen den Lagern. Hier laufen sie nach aussen.' : 'Bei der O-Anordnung laufen die Drucklinien nach aussen. Hier kreuzen sie sich zwischen den Lagern.']]),
        {
          kind: 'pfeile' as const, k: 'b) Pfeile an beiden Lagern',
          basis: () => B.anordnung(p.art, { nurLager: true }),
          stellen: ['links', 'rechts'].map((n, i): PfeilStelle => ({
            id: n, name: `Lager ${n}`, x: B.ANORDNUNG_X[i], y: 150,
            gruppen: wellenGruppen('Kegelrollenlager tragen vor allem radial.', soll[i], (x) => (x === 0
              ? 'Die Rollen stehen schräg. Darum nimmt jedes Kegelrollenlager auch axial Kraft auf.'
              : x === 3
                ? 'Ein Kegelrollenlager stützt nur in eine Richtung. Darum braucht es zwei, gegeneinander angestellt.'
                : 'Falsche Richtung. Das Lager hält nur, wenn die Welle den Innenring zur schmalen Seite der Rolle schiebt.')),
          })),
          vorschau: (g: SVGGElement, w: (number | null)[][]) => {
            const s = g.closest('svg') as SVGSVGElement;
            w.forEach((x, i) => B.wellenPfeile(s, g, B.ANORDNUNG_X[i], x[0] ? { y1: 40, y2: 104 } : null, x[1] ? IDX_RI[x[1]] : null, 190));
          },
        },
      ];
    },
    tipps: () => ['Die Drucklinie steht senkrecht auf der Laufbahn. Wo trifft sie die Achse?', 'Jedes Kegelrollenlager nimmt axial nur in eine Richtung auf: Der Pfeil zeigt zur schmalen Seite der Rolle.', 'Zusammen halten die zwei Lager die Welle in beide Richtungen.'],
    loesung: (p) => {
      const ri = B.ANORDNUNG_RI[p.art].map((r) => RICHT[RI_IDX[r]].slice(2));
      return [
        `a) ${p.art}-Anordnung: ${p.art === 'O' ? 'Die Drucklinien laufen nach aussen, die Stützbasis H ist gross (kippsteif).' : 'Die Drucklinien kreuzen sich innen, die Stützbasis H ist klein.'}`,
        `b) Beide Lager: radial ja. Axial nimmt das linke Lager die Kraft ${ri[0]} auf, das rechte die Kraft ${ri[1]}.`,
        'Der Axialpfeil zeigt zur schmalen Seite der Kegelrolle. Erst beide Lager zusammen halten die Welle in beide Richtungen. Das Spiel wird mit Nutmutter und Sicherungsblech eingestellt.',
      ];
    },
    loesungsbild: (p) => {
      const s = B.anordnung(p.art, { nurLager: true, drucklinien: true });
      B.ANORDNUNG_RI[p.art].forEach((r, i) => B.wellenPfeile(s, s, B.ANORDNUNG_X[i], { y1: 40, y2: 104 }, r, 190));
      return s;
    },
  }),
];
