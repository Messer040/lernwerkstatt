// Abgleich P41 (11.12.2026): neue Aufgaben nach Fachkunde Metall S. 467–471. Eigene Worte und Bilder.
import { task, type Task } from '../../../core/types';
import { C, blatt, line, ref, txt, el } from '../../../core/draw/svg';
import { pick } from '../../../core/zahl';
import { ord, RF, W } from '../hilfe';
import * as B from './bilder';
import type { Art, Versatz } from './bilder';

type X = [string, string];
const FS = 21;

/** Schaltverhalten einer Durchrastkupplung: Drehmoment über der Zeit (eigene Skizze nach der Beschreibung im FK S. 471). */
export function durchrast(o: { zeigen?: boolean } = {}): SVGSVGElement {
  const s = blatt(300, 'Drehmoment über der Zeit bei Überlast'), x0 = 80, y0 = 250, x1 = 600, yG = 100;
  line(s, x0, y0, x1, y0, { 'marker-end': ref(s, 'L'), stroke: C.INK, 'stroke-width': 1.6 });
  line(s, x0, y0, x0, 40, { 'marker-end': ref(s, 'L'), stroke: C.INK, 'stroke-width': 1.6 });
  txt(s, x1 - 8, y0 + 30, 't', { 'font-size': FS, 'text-anchor': 'end' });
  txt(s, x0 - 12, 52, 'M', { 'font-size': FS, 'text-anchor': 'end', fill: C.M, 'font-weight': 600 });
  line(s, x0, yG, x1 - 30, yG, { stroke: C.M, 'stroke-dasharray': '8 5', 'stroke-width': 1.4 });
  txt(s, x1 - 30, yG - 10, o.zeigen ? 'Grenzdrehmoment' : '?', { 'font-size': FS, 'text-anchor': 'end', fill: C.M, 'font-weight': 600 });
  const d = `M${x0},170 L210,170 L250,160 L300,${yG + 2} L318,${yG} L330,${y0} L${x1 - 40},${y0}`;
  s.append(el('path', { d, fill: 'none', stroke: C.M, 'stroke-width': 3.2, 'stroke-linejoin': 'round' }));
  txt(s, 150, 160, 'Betrieb', { 'font-size': FS, 'text-anchor': 'middle' });
  if (o.zeigen) {
    line(s, 318, yG + 18, 318, 214, { stroke: C.INK });
    line(s, 330, yG + 18, 330, 214, { stroke: C.INK });
    txt(s, 344, 200, '2 bis 3 ms', { 'font-size': FS });
    txt(s, 470, y0 - 14, 'abgeschaltet', { 'font-size': FS, 'text-anchor': 'middle' });
  } else {
    txt(s, 344, 200, 'A', { 'font-size': FS, 'font-weight': 700 });
  }
  return s;
}

/** Situationen zur Kupplungswahl nach FK S. 467–471. */
const WAHL: { lage: string; r: string; bild?: Art; v: Versatz; f: X[] }[] = [
  { lage: 'Ein Servomotor treibt eine Kugelgewindespindel an. Es darf kein Spiel geben, auch bei sehr kleiner Drehzahl soll der Schlitten ruhig laufen. Kleiner Versatz ist möglich.', r: 'Metallbalgkupplung', bild: 'balg', v: 'radial',
    f: [['Gummiwulstkupplung', 'Der Gummi verdreht sich unter Last. Die Lage des Schlittens wäre ungenau.'], ['Bogenzahnkupplung', 'Zwischen den Zähnen gibt es etwas Spiel. Für einen Vorschubantrieb ist das zu ungenau.']] },
  { lage: 'Ein Kolbenverdichter hat ein stark schwankendes Drehmoment. Die Stösse sollen den Motor nicht erreichen.', r: 'elastische Kupplung', bild: 'wulst', v: 'fluchtend',
    f: [['starre Kupplung', 'Eine starre Kupplung gibt jeden Stoss voll weiter.'], ['drehstarre Kupplung', 'Drehstarr heisst: in Drehrichtung fest. Sie dämpft nicht.']] },
  { lage: 'Zwei genau fluchtende Wellen mit gleichem Durchmesser sollen ohne Passfeder verbunden werden. Die Last ist ruhig, die Kupplung soll günstig sein.', r: 'Schalenkupplung mit Kegelhülse', bild: 'kegelhuelse', v: 'fluchtend',
    f: [['Scheibenkupplung mit Zentrierring', 'Auch starr, aber die Flansche sitzen meist mit Passfedern auf den Wellen.'], ['Bogenzahnkupplung mit Hülse', 'Teurer und für Versatz gedacht. Hier fluchten die Wellen.']] },
  { lage: 'Ein Antrieb braucht ein grosses Drehmoment bei hoher Drehzahl. Der Platz ist knapp. Die Wellen sind leicht schräg zueinander.', r: 'Bogenzahnkupplung', bild: 'bogenzahn', v: 'winklig',
    f: [['Schalenkupplung', 'Starr: Sie gleicht keinen Winkel aus.'], ['Gummihülsenkupplung', 'Für sehr grosse Momente bei kleiner Baugrösse ist Gummi zu schwach.']] },
  { lage: 'Am Vorderrad eines Autos muss die Antriebswelle bis 20° abknicken und sich längs verschieben. Das Rad soll gleichförmig drehen.', r: 'Topfgelenk (Gleichlaufgelenk)', bild: undefined, v: 'winklig',
    f: [['Kreuzgelenk (Kardangelenk)', 'Ein einzelnes Kreuzgelenk dreht bei Winkel ungleichförmig.'], ['Bogenzahnkupplung', 'Sie erlaubt nur einen kleinen Winkel.']] },
  { lage: 'Bei einer Kollision soll die NC-Maschine sofort abschalten. Nach dem Beheben soll sie ohne Ersatzteil gleich wieder laufen.', r: 'Durchrastkupplung', bild: undefined, v: 'fluchtend',
    f: [['Brechbolzenkupplung', 'Der Bolzen schert ab und muss ersetzt werden.'], ['Rutschkupplung', 'Sie rutscht durch, schaltet den Antrieb aber nicht ab. Sie wird heiss.']] },
  { lage: 'Ein Verbrennungsmotor soll zuerst ohne Last hochdrehen. Erst bei höherer Drehzahl soll er die Arbeitsmaschine selbst mitnehmen (Anlaufkupplung).', r: 'Fliehkraftkupplung', bild: 'flieh', v: 'fluchtend',
    f: [['Freilaufkupplung', 'Sie schaltet nach der Drehrichtung oder der Überholung, nicht nach der Drehzahl.'], ['Klauenkupplung', 'Sie schaltet nicht von selbst und nur im Stillstand oder bei Gleichlauf.']] },
  { lage: 'An einer Werkzeugmaschine sollen Getriebestufen unter Last und bei hoher Drehzahl geschaltet werden.', r: 'Lamellenkupplung', bild: 'lamellen', v: 'fluchtend',
    f: [['Klauenkupplung', 'Formschlüssig: nur im Stillstand oder bei kleinem Drehzahlunterschied schaltbar.'], ['Bogenzahnkupplung', 'Sie ist nicht schaltbar.']] },
];

const LISTE: Task[] = [
  task({
    id: 'ku29', karte: 'grund', stufe: 2, familie: 'waswaere', title: 'Kupplung auswählen', src: 'Kreativ · nach Fachkunde Metall S. 467–471',
    gen: () => ({ i: pick(WAHL.map((_, i) => i)), o: ord(3, 3) }),
    draw: (p) => B.versatz(WAHL[p.i].v),
    text: (p) => `${WAHL[p.i].lage} Das Bild zeigt die Lage der Wellen.`,
    asks: (p) => {
      const g = WAHL[p.i], gruppe = ['Metallbalgkupplung', 'elastische Kupplung', 'Schalenkupplung mit Kegelhülse', 'Bogenzahnkupplung', 'Topfgelenk (Gleichlaufgelenk)'].includes(g.r) ? 'nicht schaltbar' : g.r === 'Lamellenkupplung' ? 'schaltbar' : 'für Sonderzwecke';
      const alle = ['nicht schaltbar', 'schaltbar', 'für Sonderzwecke'], E: Record<string, string> = {
        'nicht schaltbar': 'Nicht schaltbar: An- und Abtriebswelle sind im Betrieb immer verbunden.',
        schaltbar: 'Schaltbar: Man kann die Wellen zeitweise trennen, von aussen betätigt.',
        'für Sonderzwecke': 'Sonderzwecke: Sicherheits-, Anlauf- und Freilaufkupplungen.',
      };
      return [W('a) Passende Kupplung', p.o[0], g.r, g.f), W('b) Gruppe nach FK', p.o[1], gruppe, alle.filter((x) => x !== gruppe).map((x) => [x, E[x]] as X))];
    },
    tipps: () => ['Was ist hier am wichtigsten: spielfrei, dämpfen, Winkel ausgleichen, schalten oder schützen?', 'FK teilt ein: nicht schaltbar (starr, drehstarr, elastisch), schaltbar (form- oder kraftschlüssig), für Sonderzwecke.', 'Sonderzwecke: Sicherheits-, Anlauf- und Freilaufkupplung.'],
    loesung: (p) => [`a) <b>${WAHL[p.i].r}</b>.`, ...WAHL[p.i].f.map(([n, w]) => `Nicht ${n}: ${w}`), 'Einteilung nach FK S. 467: nicht schaltbar, schaltbar, für Sonderzwecke. Machine World teilt die schaltbaren nach dem Auslöser ein: fremd-, drehmoment-, drehzahl- oder richtungsbetätigt.'],
    loesungsbild: (p) => (WAHL[p.i].bild ? B.kupplungsbild(WAHL[p.i].bild!) : WAHL[p.i].r.startsWith('Durchrast') ? durchrast({ zeigen: true }) : B.versatz(WAHL[p.i].v)),
  }),
  task({
    id: 'ku30', karte: 'selbst', stufe: 2, familie: 'bild', title: 'Durchrastkupplung bei Überlast', src: 'nach Fachkunde Metall S. 469–471',
    gen: () => ({ o: ord(3, 3, 3), w: pick([0, 1, 2]) }),
    draw: () => durchrast(),
    text: () => 'Das Diagramm zeigt das Drehmoment an einer Durchrastkupplung. Bei Punkt A wird die gestrichelte Linie erreicht.',
    asks: (p) => [
      W('a) Die gestrichelte Linie ist', p.o[0], 'das eingestellte Grenzdrehmoment', [['das Nennmoment des Motors', 'Das Nennmoment liegt im Betrieb darunter. Die Linie ist die Auslösegrenze.'], ['das Moment beim Anfahren', 'Beim Anfahren wird die Linie nicht erreicht. Sie ist die Auslösegrenze.']]),
      W('b) Bei A passiert', p.o[1], 'Kugeln rasten aus, ein Sensor schaltet ab', [['ein Bolzen schert ab und muss ersetzt werden', 'Das ist die Brechbolzenkupplung. Hier rasten Kugeln aus.'], ['Reibbeläge rutschen, bis es heiss wird', 'Das ist die Rutschkupplung. Die Durchrastkupplung schaltet ab.']]),
      W('c) Eingestellt wird die Grenze', p.o[2], 'mit Einstellmutter und Tellerfedern', [['mit dem Durchmesser des Bolzens', 'Das gilt für die Brechbolzenkupplung.'], ['mit der Drehzahl des Motors', 'Die Drehzahl spielt keine Rolle. Es geht um das Moment.']]),
      [RF('d) «Nach der Überlast rastet sie von selbst wieder ein.»', true, 'Doch: Die Kugeln finden den nächsten Sitz. Die Maschine ist gleich wieder bereit.'),
        RF('d) «Formschlüssige Schaltkupplungen brauchen im eingeschalteten Zustand eine äussere Schliesskraft.»', false, 'Das gilt für die kraftschlüssigen. Klauen halten von selbst.'),
        RF('d) «Kraftschlüssige Schaltkupplungen kann man unter Last schalten.»', true, 'Doch: Die getriebene Welle wird über die Reibung allmählich mitgenommen.')][p.w],
    ],
    tipps: () => ['Eine Sicherheitskupplung trennt, wenn das Moment zu gross wird.', 'Bei der Durchrastkupplung halten Tellerfedern Kugeln in ihren Sitzen.', 'Der axiale Hub des Schaltteils wird von einem Sensor erfasst.'],
    loesung: (p) => [
      'a) Das Grenzdrehmoment (Überlastdrehmoment). Man stellt es mit der Einstellmutter ein: Sie spannt die Tellerfedern vor.',
      'b) Bei Überlast rasten die Kugeln aus. Das Schaltteil macht einen kleinen Hub. Ein Sensor meldet das, der Antrieb ist nach 2 bis 3 ms aus.',
      'c) Einstellmutter und Tellerfedern.',
      ['d) Richtig. Sie rastet im nächsten Kugelsitz wieder ein, ohne Ersatzteil.', 'd) Falsch. Eine äussere Schliesskraft brauchen nur kraftschlüssige Kupplungen.', 'd) Richtig. Darum schaltet man Getriebestufen mit Lamellenkupplungen.'][p.w],
      'Vergleich: Brechbolzen muss ersetzt werden. Rutschkupplung rutscht und wird warm. Durchrastkupplung schaltet ab und ist sofort wieder bereit.',
    ],
    loesungsbild: () => durchrast({ zeigen: true }),
  }),
];

export const AUFGABEN_BUCH: Task[] = LISTE;
