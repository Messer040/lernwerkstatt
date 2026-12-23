// «Brücke B2 selbst verdrahten»: Antwortart schaltplan mit eigener kleiner Prüfung für beide Halbwellen.
// Referenz: Automatiker-Lehrgang s070-2 (dort als Raute). Hier stehen die Dioden wie auf einer Klemmenplatte.
import { C, blatt, el, line } from '../../../core/draw/svg';
import type { Klemme, Leitung, Probelauf, SchaltplanAsk } from '../../../core/types';
import { netze } from '../../../core/schaltplan';
import { zeichneLeitungen } from '../../../core/ui/schaltplan';
import { diode, T, TEILE } from './bilder';

/** Dioden: oben links, unten links, oben rechts, unten rechts. o/u = oberer und unterer Anschluss. */
const X = [220, 400], Y1 = 90, Y2 = 230, H = 60, XL = 520, XT = 80;
const ID = ['R1', 'R2', 'R3', 'R4'];
const lage = (i: number): [number, number] => [X[i >> 1], i % 2 ? Y2 : Y1];

const klemmen = (): Klemme[] => [
  { id: 'S1', name: 'Transformator oben', x: 130, y: 150, ri: 'r' },
  { id: 'S2', name: 'Transformator unten', x: 130, y: 250, ri: 'r' },
  ...ID.flatMap((n, i): Klemme[] => { const [x, y] = lage(i); return [{ id: `${n}.o`, name: `–${n} oben`, x, y, ri: 'o' }, { id: `${n}.u`, name: `–${n} unten`, x, y: y + H, ri: 'u' }]; }),
  { id: 'L+', name: 'Last plus', x: XL, y: 140, ri: 'o' },
  { id: 'L-', name: 'Last minus', x: XL, y: 240, ri: 'u' },
];

/** Prüft beide Halbwellen mit idealen Dioden: kein Kurzschluss, Strom fliesst durch die Last von plus nach minus. */
export function pruefeB2(leitungen: Leitung[], kehr: boolean): Probelauf {
  const n = netze(klemmen().map((k) => k.id), leitungen), N = (i: string) => n.get(i)!;
  // Kante = [von, nach, Last?]. Spitze oben: Strom von unten nach oben.
  const kanten: [string, string, 0 | 1 | -1][] = ID.map((d, i) => { const auf = !(kehr && i > 1); return [N(`${d}.${auf ? 'u' : 'o'}`), N(`${d}.${auf ? 'o' : 'u'}`), 0]; });
  kanten.push([N('L+'), N('L-'), 1], [N('L-'), N('L+'), -1]);
  const zeilen = ([['S1', 'S2', 'oben plus'], ['S2', 'S1', 'unten plus']] as const).map(([a, b, name]) => {
    const text = (t: string, ok = false) => ({ text: `Halbwelle ${name}: ${t}`, ok });
    const suche = (last: 0 | 1 | -1): boolean => { // Weg von a nach b, höchstens einmal durch die Last
      const da = new Set([`${N(a)}|0`]), offen: [string, number][] = [[N(a), 0]];
      while (offen.length) {
        const [k, l] = offen.pop()!;
        if (k === N(b) && l === last) return true;
        for (const [v, z, x] of kanten) if (v === k && (!x || (!l && x === last))) { const m = `${z}|${x || l}`; if (!da.has(m)) { da.add(m); offen.push([z, x || l]); } }
      }
      return false;
    };
    if (N(a) === N(b) || suche(0)) return text('Kurzschluss. Der Strom kommt durch die Dioden direkt zurück, ohne Last.');
    if (suche(-1)) return text('Der Strom fliesst verkehrt durch die Last.');
    if (!suche(1)) return text('Es fliesst kein Strom durch die Last.');
    return text('Der Strom fliesst von plus nach minus durch die Last.', true);
  });
  return { ok: zeilen.every((z) => z.ok), zeilen };
}

export function verdrahten(kehr: boolean): SchaltplanAsk {
  const fest: Leitung[] = [['R1.u', 'R2.o'], ['R3.u', 'R4.o']];
  const [po, mo] = kehr ? ['R4.u', 'R3.o'] : ['R3.o', 'R4.u'];
  const soll: Leitung[] = [['S1', 'R1.u'], ['S2', 'R3.u'], ['R1.o', po], [po, 'L+'], ['R2.u', mo], [mo, 'L-']];
  const warum = ['Der Mittelpunkt des linken Zweigs bekommt Wechselspannung.', 'Der Mittelpunkt des rechten Zweigs bekommt den anderen Anschluss.',
    'Beide Kathoden (Strichseiten) kommen zusammen: Das ist plus.', 'Plus geht zur Last.', 'Beide Anoden (Dreieckseiten) kommen zusammen: Das ist minus.', 'Minus geht zur Last.'];
  const k = klemmen();
  const a: SchaltplanAsk = {
    kind: 'schaltplan', k: 'Brücke verdrahten', klemmen: k, fest, soll, warum,
    sperr: [...ID.map((_, i): [number, number, number, number] => { const [x, y] = lage(i); return [x - 16, y + 14, 32, 32]; }), [XL - 15, 155, 30, 70], [20, 138, 100, 124]],
    weich: [...ID.map((_, i): [number, number, number, number] => { const [x, y] = lage(i); return [x + 16, y + 14, 44, 32]; }), [XL + 16, 170, 44, 40]],
    basis: () => {
      const s = blatt(360, 'Transformator, vier Dioden und Last zum Verdrahten');
      // Unsichtbarer Rahmen: Leitungen laufen bis 30 über den obersten und unter den untersten Anschluss, der Ausschnitt muss sie zeigen.
      s.append(el('rect', { x: 40, y: Y1 - 32, width: 520, height: Y2 + H - Y1 + 64, fill: 'none' }));
      zeichneLeitungen(s, a, fest, 0, () => C.INK);
      TEILE.trafo(s, XT, 150, 250);
      for (const y of [150, 250]) line(s, XT + 26, y, 130, y, { 'stroke-width': 2 });
      T(s, XT, 290, 'Transformator', { 'text-anchor': 'middle', 'font-size': 18 });
      ID.forEach((n, i) => { const [x, y] = lage(i); line(s, x, y, x, y + H, { 'stroke-width': 2 }); diode(s, x, y + H / 2, kehr && i > 1 ? 90 : -90); T(s, x + 20, y + H / 2 + 7, `–${n}`, { 'font-weight': 600 }); });
      line(s, XL, 140, XL, 240, { 'stroke-width': 2 }); TEILE.rV(s, XL, 190, 64);
      T(s, XL + 20, 197, 'R_L', { 'font-weight': 600 }); T(s, XL + 12, 152, '+', { 'font-weight': 700, 'font-size': 22 }); T(s, XL + 12, 240, '−', { 'font-weight': 700, 'font-size': 22 });
      return s;
    },
    probe: (l) => pruefeB2(l, kehr),
  };
  return a;
}
/** Fertige Schaltung. n = Anzahl gezeichneter Leitungen (für die Erklärung). */
export function fertig(kehr: boolean, n = 6): SVGSVGElement {
  const a = verdrahten(kehr), s = a.basis();
  zeichneLeitungen(s, a, [...(a.fest ?? []), ...a.soll.slice(0, n)], a.fest!.length, (i) => (i < 4 ? C.L : C.V), 3);
  return s;
}
