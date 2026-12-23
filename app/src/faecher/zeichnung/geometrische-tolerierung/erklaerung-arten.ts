// Bild-Erklärung Geometrische Tolerierung, Karten «Gruppen und Rahmen» und «Prüfmittel»: t1, t2, t12, t13.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el } from '../../../core/draw/svg';
import { SYMBOLE, z, type Art, type SymId } from '../../../core/gps';
import { E, dazu, tausche, type Bild } from '../../../core/schritte';
import { r, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { band, bezugL, bild, dp, dreieck, kasten, kr, lin, poly, rahmenListe, rf, strich, t, welle, zonenBild, type S, type ZArt } from './erklaerung-bilder';

const TAFEL: SymId[] = ['parallelitaet', 'rundheit', 'position', 'lauf', 'geradheit', 'symmetrie', 'neigung', 'zylinderform', 'gesamtlauf', 'ebenheit', 'koaxialitaet', 'rechtwinkligkeit'];
/** Symbole in der Tafel gelb hinterlegen. */
export const tafel = (b: Bild, ...ids: SymId[]): Bild => dazu(b, (s) => {
  const vor = Array.from(s.children).find((e) => e.getAttribute('width') === '36')!;
  for (const k of ids) { const i = TAFEL.indexOf(k); s.insertBefore(el('rect', { x: 8 + (i % 3) * 212, y: 14 + Math.floor(i / 3) * 56, width: i % 3 === 2 ? 184 : 204, height: 40, rx: 4, fill: '#ffe07a' }), vor); }
});
const vonArt = (a: Art) => TAFEL.filter((k) => SYMBOLE[k].art === a);

export const ZONE_SATZ: Record<string, string> = {
  geradheit: 'Die Zone liegt nur um die Linie selbst. Ein Bezug kommt nicht vor.',
  ebenheit: 'Die Zone liegt zwischen zwei Ebenen um die Fläche selbst. Ein Bezug kommt nicht vor.',
  rundheit: 'Die Zone ist ein Ring um den Querschnitt selbst. Ein Bezug kommt nicht vor.',
  zylinderform: 'Die Zone liegt zwischen zwei Zylindern um den Mantel selbst. Ein Bezug kommt nicht vor.',
  parallelitaet: `Die Zone liegt parallel zum ${r('Bezug A')}. Ihr Abstand zu A ist frei. Fest ist nur die Richtung.`,
  rechtwinkligkeit: `Die Zone steht unter 90° auf dem ${r('Bezug A')}. Wo sie steht, ist frei. Fest ist nur die Richtung.`,
  neigung: `Die Zone liegt unter einem genauen Winkel zum ${r('Bezug A')}. Fest ist nur die Richtung.`,
  position: `Die Zone sitzt an einem genauen Ort. Die Masse im Rechteck zählen ab den ${r('Bezügen B und C')}.`,
  koaxialitaet: `Die Zone ist ein Zylinder genau um die ${r('Bezugsachse A')}. Damit ist der Ort fest.`,
  symmetrie: `Die Zone liegt genau mittig zur ${r('Bezugsebene A')}. Damit ist der Ort fest.`,
  lauf: `Das Teil dreht um die ${r('Achse A')}. Jeder Kreis muss in einer Ringzone um A bleiben.`,
  gesamtlauf: `Das Teil dreht um die ${r('Achse A')}. Der ganze Mantel muss zwischen zwei Zylindern um A bleiben.`,
};
const KURZ: Record<Art, string> = { form: 'Form', profil: 'Profil', richtung: 'Richtung', ort: 'Ort', lauf: 'Lauf' };

/** Gebogener, überall gleich dicker Stab mit drei Zweipunktmassen, auf Wunsch mit Geradheitszone. */
const stab = (zone: boolean): Bild => bild(210, 'Gebogener Stab', (s) => {
  const Y = (x: number) => 128 - 46 * (1 - ((x - 320) / 230) ** 2), o: string[] = [], u: string[] = [];
  for (let x = 90; x <= 550; x += 10) { o.push(`${x},${Y(x) - 18}`); u.unshift(`${x},${Y(x) + 18}`); }
  if (zone) band(s, 70, 118, 570, 118, 26);
  s.append(el('path', { d: `M${[...o, ...u].join('L')}Z`, fill: '#eef2f7', 'fill-opacity': zone ? 0.5 : 1, stroke: C.INK, 'stroke-width': 2.6 }));
  if (zone) {
    s.append(el('path', { d: `M${Array.from({ length: 47 }, (_, i) => `${90 + i * 10},${Y(90 + i * 10)}`).join('L')}`, fill: 'none', stroke: C.V, 'stroke-width': 2.6, 'stroke-dasharray': '16 4 2 4' }));
    t(s, 90, 186, 'Orange = Zone für die gerade Achse', { fill: C.V }); return;
  }
  [150, 320, 490].forEach((x) => { dp(s, x, Y(x) - 18, x, Y(x) + 18, 'L'); t(s, x + 8, Y(x) + 6, 'd', { fill: C.L }); });
  t(s, 90, 186, 'Dicke d überall gleich', { fill: C.L });
});

/** Haarlineal liegt auf einer hohlen Fläche, darunter Spalt. */
const haarlineal = (mitZone: boolean): Bild => bild(210, 'Haarlineal und Fühlerlehre', (s) => {
  const fl = 'M90,122 Q320,152 550,122';
  s.append(el('path', { d: `${fl} V190 H90 Z`, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4 }));
  if (mitZone) { band(s, 80, 130, 560, 130, 20); s.append(el('path', { d: fl, fill: 'none', stroke: C.INK, 'stroke-width': 3 })); dp(s, 580, 120, 580, 140); t(s, 592, 136, '0,05'); return; }
  poly(s, [[90, 60], [550, 60], [550, 108], [540, 121], [100, 121], [90, 108]], { fill: '#d9dde3' }); t(s, 320, 94, 'Haarlineal', { 'text-anchor': 'middle' });
  poly(s, [[310, 124], [320, 124], [320, 180], [310, 180]], { fill: '#ffe98a', 'stroke-width': 1.2 }); t(s, 332, 172, 'Fühlerlehre im Spalt', { fill: C.L });
});
/** Haarwinkel steht auf A, Spalt an der senkrechten Fläche. */
const haarwinkel = (): Bild => bild(250, 'Haarwinkel und Fühlerlehre', (s) => {
  poly(s, [[120, 60], [300, 60], [288, 190], [120, 190]]); lin(s, 300, 60, 288, 190, { stroke: C.V, 'stroke-width': 5 });
  poly(s, [[302, 40], [344, 40], [344, 156], [470, 156], [470, 188], [302, 188]], { fill: '#d9dde3' }); t(s, 360, 178, 'Haarwinkel');
  bezugL(s, 80, 193, 540, 193, true); t(s, 90, 222, 'Tisch = Bezug A', { fill: C.R });
  lin(s, 292, 170, 236, 146, { stroke: C.L }); t(s, 230, 150, 'Spalt', { fill: C.L, 'text-anchor': 'end' }); poly(s, [[289, 164], [301, 164], [301, 176], [288, 176]], { fill: '#ffe98a', 'stroke-width': 1 });
});

/** Gestell mit Zusätzen (Rastermass 4 px). */
const gest = (zf?: (s: S) => void): Bild => { const b: Bild = () => B.gestell(); return zf ? dazu(b, zf) : b; };

export const ARTEN_SCHRITTE: SchrittMap = {
  t1: (p: { s1: SymId; s2: SymId; f: SymId; fx: SymId[] }) => {
    const b: Bild = () => B.symbolTafel();
    const grp = (buch: string, k: SymId): [string, Bild] => [`${buch}) <b>${SYMBOLE[k].n}</b>: ${ZONE_SATZ[k]} Also gehört sie zur Gruppe «${KURZ[SYMBOLE[k].art]}».`, zonenBild(k as ZArt)];
    return E([
      ['Stell dir bei jedem Symbol die Toleranzzone vor. Frage: Liegt sie nur um das Element selbst? Oder richtet sie sich nach einem <b>Bezug</b>?', b],
      [`a) Diese vier begrenzen nur die Form eines einzelnen Elements. Das sind die <b>Formtoleranzen</b>. Ein Bezug steht nie dabei.`, tafel(b, ...vonArt('form'))],
      grp('b', p.s1), grp('c', p.s2),
      [`d) <b>${SYMBOLE[p.f].n}</b>: ${ZONE_SATZ[p.f]} Darum hat sie nie einen Bezug.`, zonenBild(p.f as ZArt)],
      [`${p.fx.map((k) => SYMBOLE[k].n).join(', ')}: Diese Zonen muss man an einem Bezug ausrichten. Ohne Bezug wüsste niemand, wo sie liegen.`, tafel(b, ...p.fx)],
      ['e) Der Stab ist krumm. Trotzdem misst man überall die gleiche Dicke. Eine engere Masstoleranz merkt davon nichts.', stab(false)],
      ['Es fehlt <b>eine Geradheitstoleranz</b>. Ihre Zone ist gerade. Die krumme Achse ragt heraus: Der Fehler wird sichtbar.', stab(true)],
    ]);
  },

  t2: (p: { w: number }) => {
    const w = fmt(p.w / 100), b: Bild = () => B.winkelRahmen(w);
    // Winkel: senkrechte Fläche x = 200, y 96–248; Unterseite y = 288
    const zone = (ist: boolean): Bild => dazu(b, (s) => { band(s, 200, 80, 200, 246, 20); if (ist) welle(s, 195, 244, 205, 98, 2); lin(s, 150, 289, 470, 289, { stroke: C.R, 'stroke-width': 5 }); });
    return E([
      ['Lies den Rahmen von links nach rechts: Was? Wie genau? Wozu? Folge dann dem Pfeil zum Bauteil.', b],
      ['a) Feld 1 ist das Symbol: ein Strich steht senkrecht auf einem anderen. Toleriert ist die <b>Rechtwinkligkeit</b>.', rf(b, 0)],
      ['Der Pfeil zeigt auf die senkrechte Fläche. Sie ist das tolerierte Element.', strich(rf(b, 0), [200, 96, 200, 248])],
      [`b) Feld 2 ist die <b>ganze</b> Breite der Zone: ${v(`${w} mm`)}. Davon wird nichts halbiert.`, rf(b, 1)],
      ['c) Feld 3 ist der Bezug A. Suche das Dreieck mit A: Es sitzt an der <b>Unterseite</b>. Die Fläche mit dem Pfeil ist nicht A.', kasten(rf(b, 2), [318, 280, 36, 62])],
      [`d) Zone aufbauen: Stelle ${v('zwei Ebenen')} senkrecht auf ${r('A')}. Ihr Abstand ist ${v(`${w} mm`)}. Dazwischen muss die Fläche liegen.`, zone(false)],
      ['Die wirkliche Fläche darf leicht schief und wellig sein. Sie muss nur überall zwischen den zwei Ebenen bleiben.', zone(true)],
      ['Kein Zylinder: Vor dem Wert steht kein ⌀. Ein ⌀ passt nur, wenn eine <b>Achse</b> toleriert ist.', rf(b, 1)],
    ]);
  },

  t12: () => {
    const b: Bild = () => B.dreiRahmen();
    return E([
      ['Schau bei jedem Rahmen zuerst: Gibt es einen Bezug? Ohne Bezug prüfst du nur das Element selbst. Mit Bezug muss A irgendwo aufliegen.', b],
      [`1) Ebenheit hat keinen Bezug. Die Zone sind zwei Ebenen um die Fläche. Massgebend ist die grösste Tiefe.`, haarlineal(true)],
      ['Das Haarlineal ist fast perfekt gerade. Unter ihm sieht man die Abweichung als Spalt. <b>Haarlineal und Fühlerlehre</b> messen ihn. Mehrere Richtungen prüfen!', haarlineal(false)],
      [`2) Parallelität braucht ${r('A')}. Der <b>Messtisch</b> ist A. Die <b>Messuhr am Stativ</b> misst den Abstand zum Tisch. Sie löst 0,01 mm auf.`, () => B.platteWandern('0,01', 0)],
      ['Der Messschieber passt nicht: Er misst nur die Dicke an einzelnen Stellen. Für 0,01 mm ist er zu ungenau.', rf(b, 3)],
      [`3) Rechtwinkligkeit braucht ${r('A')} und 90°. Der Haarwinkel steht auf A. Der Spalt zeigt die Schiefe. Also <b>Haarwinkel und Fühlerlehre</b>.`, haarwinkel()],
      ['Kontrolle: Ein Winkelmesser mit 1°-Teilung ist viel zu grob. 1° macht auf 100 mm schon etwa 1,75 mm aus. Erlaubt sind 0,02 mm.', dreieck({ L: '100 mm', a: '1°', f: '1,75 mm' })],
    ]);
  },

  t13: () => {
    const b = gest();
    return E([
      ['Übersetze jede Anforderung mit zwei Fragen: <b>Was</b> ist toleriert, Fläche oder Achse? <b>Wozu</b> liegt die Zone, zu keinem Bezug oder zu A, B, D?', b],
      ['a) Alle vier Auflagestellen liegen in <b>einer</b> gemeinsamen Zone. Sie bilden zusammen eine Ebene. Ein Bezug kommt nicht vor.', gest((s) => band(s, 72, 284, 568, 284, 16))],
      ['Das ist die Form einer Ebene: <b>Ebenheit 0,1</b>. Parallelität zu A geht nicht. Die Stellen sind selbst A.', gest((s) => { band(s, 72, 284, 568, 284, 16); [120, 240, 400, 520].forEach((x, i) => welle(s, x - 19, 281 + (i % 2) * 6, x + 19, 281 + (i % 2) * 6, 1)); })],
      [`b) Toleriert ist die Achse der Bohrung. Die Zone sind ${v('zwei Ebenen')} parallel zu ${r('A')}. Also <b>Parallelität 0,1 A</b>, ohne ⌀.`, zonenBild('parEbene', { w: '0,1' })],
      [`c) Toleriert ist eine Fläche. Sie steht unter 90° zur ${r('Achse B')}. Zone: zwei Ebenen im Abstand 0,02. Also <b>Rechtwinkligkeit 0,02 B</b>.`, dazu(zonenBild('gesamtAxial', { w: '0,02' }), (s) => { const x = Array.from(s.querySelectorAll('text')).find((e) => e.textContent === 'Bezugsachse A')!; x.textContent = 'Bezugsachse B'; })],
      ['d) Das Stiftloch hat einen festen Ort neben der Bohrung B. Die Zone ist ein Zylinder. Also <b>Position</b> mit ⌀.', gest((s) => { lin(s, 320, 184, 464, 152, { stroke: C.R, 'stroke-width': 2 }); kr(s, 464, 152, 14, { stroke: C.V, fill: '#fde7d9', 'fill-opacity': 0.7 }); kr(s, 464, 152, 3, { fill: C.INK }); })],
      ['Die Reihenfolge zählt: Primär D zuerst, dann B. Richtig ist <b>Position ⌀0,1 D B</b>. «B D» würde das Teil zuerst an B ausrichten.', rahmenListe([[z('position', '0,1', ['D', 'B'], { zone: '⌀' })], 'D primär, B sekundär', true], [[z('position', '0,1', ['B', 'D'], { zone: '⌀' })], 'falsche Reihenfolge', false])],
      ['Kontrolle Koaxialität: Sie verlangt eine <b>gemeinsame</b> Achse. Das Stiftloch liegt aber neben B. Darum passt nur Position.', tausche(zonenBild('koaxialitaet'), ['Bezug A', 'Bezug B'])],
    ]);
  },
};
