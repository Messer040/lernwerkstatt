// Muster für die drei Antwortarten des Zeichnungs-Baukastens. Karte «Einstieg».
// Referenz Darstellung: docs/ZEICHENNORM.md (Absatzkanten, Bohrungskanten, Masseintragung).
import { task, type Kante, type MassOrt } from '../../../core/types';
import { C, LB, blatt, el, line, massH, massV, mittellinie } from '../../../core/draw/svg';

/** Bolzen mit Bund in der Ansicht. Achse y = 150. Kopf x 180–260 (⌀40), Schaft 260–440 (⌀24). */
function bolzenBild(o: { kanten?: boolean } = {}): SVGSVGElement {
  const s = blatt(300, 'Bolzen mit Bund');
  s.append(el('polygon', { points: '180,90 260,90 260,114 440,114 440,186 260,186 260,210 180,210', fill: '#eef2f7', stroke: C.INK, 'stroke-width': LB.breit + 0.4 }));
  if (o.kanten !== false) line(s, 260, 90, 260, 210, { 'stroke-width': LB.breit + 0.4 });
  mittellinie(s, 165, 150, 455, 150);
  return s;
}

const orte: MassOrt[] = [
  { id: 'kopf', lage: { art: 'h', x1: 180, x2: 260, y: 50, ya: 90 }, msg: 'Diese Masslinie misst nur die Länge des Bunds.' },
  { id: 'total', lage: { art: 'h', x1: 180, x2: 440, y: 250, ya: 210, yb: 186 }, msg: 'Diese Masslinie misst die ganze Länge.' },
  { id: 'schaft', lage: { art: 'h', x1: 260, x2: 440, y: 50, ya: 90, yb: 114 }, msg: 'Diese Masslinie misst nur den Schaft.' },
  { id: 'dKopf', lage: { art: 'v', y1: 90, y2: 210, x: 130, xa: 180 }, msg: 'Diese Masslinie misst den Durchmesser des Bunds.' },
  { id: 'dSchaft', lage: { art: 'v', y1: 114, y2: 186, x: 490, xa: 440 }, msg: 'Diese Masslinie misst den Durchmesser des Schafts.' },
];

const absatz: Kante = { name: 'Absatzkante am Bund', von: [260, 90], bis: [260, 210], warum: 'Der Bund hat eine ebene Ringfläche. In der Ansicht ist sie eine breite Volllinie über den ganzen grossen ⌀.' };

export const EINSTIEG = [
  task<Record<string, never>>({
    id: 'be1', karte: 'einstieg', stufe: 1, familie: 'bild', title: 'Bolzen bemassen',
    gen: () => ({}),
    text: () => 'Ein Bolzen mit Bund. Alle Längen misst man ab der linken Stirnfläche. Setze jedes Mass an den richtigen Ort. <b>Ein Mass ist überflüssig.</b> Lass es weg.',
    asks: () => [{
      kind: 'masse' as const, k: 'Masse setzen', basis: () => bolzenBild(), orte,
      masse: [
        { id: 'l', label: '65', richtig: ['total'], warum: 'Gesamtlänge: das grösste Längenmass, aussen angeordnet.' },
        { id: 'b', label: '20', richtig: ['kopf'], warum: 'Der Bund ist das kürzere Stück.' },
        { id: 's', label: '45', richtig: [], warum: '45 ergibt sich aus 65 − 20. Ein drittes Mass in der Kette wäre doppelt bemasst.' },
        { id: 'D', label: '⌀30', richtig: ['dKopf'], warum: 'Der grosse Durchmesser gehört zum Bund.' },
        { id: 'd', label: '⌀18', richtig: ['dSchaft'], warum: 'Der kleine Durchmesser gehört zum Schaft.' },
      ],
    }],
    tipps: () => ['Vergleiche die Zahlen mit den Längen im Bild. Das Bild stimmt im Verhältnis.', 'Gesamtlänge = Bund + Schaft. Zwei dieser drei Masse genügen.'],
    loesung: () => ['Gesamtlänge 65 und Bund 20 genügen: 65 − 20 = 45.', '⌀30 gehört zum Bund, ⌀18 zum Schaft.'],
  }),
  task<Record<string, never>>({
    id: 'be2', karte: 'einstieg', stufe: 1, familie: 'fehler', title: 'Fehler am Bolzen antippen',
    gen: () => ({}),
    text: () => 'In dieser Zeichnung stecken <b>2 Fehler</b>. Tippe sie an und wähle den Grund.',
    asks: () => {
      const bild = (falsch: boolean) => {
        const s = bolzenBild({ kanten: !falsch });
        massH(s, 180, 440, 250, '65', 210, 186);
        massH(s, 180, 260, 50, '20', 90);
        massV(s, 90, 210, 130, falsch ? '30' : '⌀30', 180);
        massV(s, 114, 186, 490, '⌀18', 440);
        return s;
      };
      return [{
        kind: 'fehlerbild' as const, k: 'Fehler antippen', basis: () => bild(true), korrigiert: () => bild(false),
        gruende: ['⌀-Zeichen fehlt', 'Kante fehlt', 'Mass doppelt', 'Falsche Linienart'],
        stellen: [
          { id: 'l', name: 'Mass 65', x: 270, y: 250, x2: 350, y2: 250, msg: 'Die Gesamtlänge ist richtig bemasst.' },
          { id: 'b', name: 'Mass 20', x: 220, y: 45, msg: 'Die Länge des Bunds ist richtig bemasst.' },
          { id: 'D', name: 'Mass 30', x: 128, y: 150, fehler: true, grund: 0, msg: 'Der Bund ist rund und von der Seite gezeichnet. Das Mass heisst ⌀30.' },
          { id: 'd', name: 'Mass ⌀18', x: 488, y: 150, msg: 'Der Durchmesser des Schafts ist richtig bemasst.' },
          { id: 'k', name: 'Übergang Bund–Schaft', x: 260, y: 110, x2: 260, y2: 190, fehler: true, grund: 1, msg: 'Die Absatzkante fehlt: breite Volllinie über den ganzen grossen ⌀.' },
          { id: 'm', name: 'Mittellinie', x: 330, y: 150, x2: 420, y2: 150, msg: 'Schmale Strichpunktlinie, ragt über das Teil hinaus: richtig.' },
        ],
      }];
    },
    tipps: () => ['Ist jedes runde Teil als rund erkennbar?', 'Schau auch, was nicht gezeichnet ist: Wo springt der Durchmesser?'],
    loesung: () => ['Beim Mass 30 fehlt das ⌀-Zeichen.', 'Am Absatz fehlt die Körperkante über den ganzen grossen ⌀.'],
  }),
  task<Record<string, never>>({
    id: 'be3', karte: 'einstieg', stufe: 1, familie: 'bild', title: 'Kante am Bolzen ergänzen',
    gen: () => ({}),
    text: () => 'Der Bolzen hat einen Bund. In der Ansicht <b>fehlt eine Kante</b>. Tippe zwei Punkte an, dann entsteht die Linie.',
    asks: () => [{
      kind: 'kanten' as const, k: 'Fehlende Kante zeichnen', basis: () => bolzenBild({ kanten: false }),
      punkte: [[180, 90], [260, 90], [260, 126], [260, 174], [260, 210], [180, 210], [440, 114], [440, 186], [350, 114], [350, 186]],
      soll: [absatz],
      vorhanden: [[180, 90, 260, 90], [180, 210, 260, 210], [180, 90, 180, 210], [260, 114, 440, 114], [260, 186, 440, 186], [440, 114, 440, 186], [260, 90, 260, 114], [260, 186, 260, 210]],
    }],
    tipps: () => ['Wo ändert der Durchmesser?', 'Die Schulter ist eine Fläche. Du siehst sie von der Seite als Linie.'],
    loesung: () => ['Am Absatz liegt eine ebene Ringfläche.', 'In der Ansicht ist das eine breite Volllinie von oben bis unten über ⌀30.'],
  }),
];
