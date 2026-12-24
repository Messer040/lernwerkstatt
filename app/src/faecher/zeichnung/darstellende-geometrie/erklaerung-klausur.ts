// Bild-Erklärung, Karte «Probeklausur» (dgk1–dgk10). Bilder: klausur-bilder.ts, Zwischenstufen hier mit denselben Rissen.
import { C, line, massV, mittellinie } from '../../../core/draw/svg';
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { ABC, marke } from '../ansichten/erklaerung-bilder';
import { bild, ring, strich, zahl } from '../bemassung/erklaerung-bilder';
import { dreiSchnitte } from './bilder14';
import { stutzen } from './bilder14b';
import { haubeBild } from './bilder15';
import { GOLD, HELL, abwickeln, bolzenBau, dick, dreieck, flaeche, gelb, lot, mm, name, oval, pkt, rund, stopfenBau, umgeklappt, zapfenBau, zug, type Pt } from './erklaerung-bilder';
import { kegelGross } from './erklaerung-kegel';
import { AUSSAGEN } from './klausur';
import {
  PH, blechBild, blechFlaeche, blechHoehe, bolzen, bolzenBild, durchstoss, eckBild, eckHoehe, eckTiefe, halbeBreite, hyperbel, kegelBild, kegelR, klappBild, klappLaenge, klappPunkte, pfostenBild, randHoehe, risse, scheitel, staebeBild, stutzenBild, uebKante, uebLaengen, uebergangBild, wahrIn,
  type AbwArt, type Blech, type BlechArt, type Bolzen, type EckArt, type Kegel, type KlappFehler, type P3, type Pfosten, type Strecke, type Uebergang, type Wo,
} from './klausur-bilder';

// ---------- dgk2: Hilfsebene am Vierkantzapfen ----------
const eckStufe = (p: { D: number; e: number }, n: 1 | 2 | 3 | 4): Bild => dazu(tausche(() => eckBild(p), ['?', '']), (s) => {
  const R = p.D / 2, r = p.e / 2, m = 132 / p.D, K = risse(182, 34 + 0.92 * p.D * m, m, 2 * R * m + 44, 0.76 * p.D * m + R * m + 78), yk = Math.sqrt(R * R - r * r), y = r / 2, z = Math.sqrt(R * R - y * y), Lx = 0.76 * p.D;
  if (n === 1) {
    lot(s, K.SL([0, r, yk]), K.V([0, r, yk]), true); dick(s, K.V([0, r, 0.92 * p.D]), K.V([0, r, yk]), C.INK, 2.6);
    for (const q of [K.SL([0, r, yk]), K.V([0, r, yk]), K.V([r, 0, R]), K.V([-r, 0, R])]) pkt(s, q);
  } else if (n === 2) {
    const a = K.SL([0, y, z]), b = K.D([Lx, y, 0]), eck: Pt = [a[0], b[1]], g = K.D([0, 0, 0])[1], x0 = K.SL([0, 0, 0])[0];
    line(s, x0 - 24, g - 24, x0 + R * m + 10, g + R * m + 10); name(s, x0 + R * m + 16, g + R * m, '45°', { 'text-anchor': 'start', 'font-weight': 400, fill: C.INK });
    lot(s, b, eck, true); lot(s, eck, a, true); lot(s, a, K.V([r - y, y, z]), true); pkt(s, a);
    for (const v of [r - y, y - r]) { lot(s, K.D([v, y, 0]), K.V([v, y, z]), true); pkt(s, K.D([v, y, 0])); pkt(s, K.V([v, y, z])); }
  } else if (n === 3) {
    zug(s, Array.from({ length: 65 }, (_, i): Pt => { const x = p.e * (i / 64 - 0.5); return K.V([x, 0, eckHoehe(p, 'spitz', x)]); }), { stroke: C.L, 'stroke-width': 3.6 });
    dick(s, K.V([0, r, 0.92 * p.D]), K.V([0, r, yk]), C.INK, 2.6);
  } else flaeche(s, [K.V([Lx, y, z]), K.V([-Lx, y, z]), K.V([-Lx, y, -z]), K.V([Lx, y, -z])], { fill: HELL, 'fill-opacity': 0.75, stroke: GOLD, 'stroke-width': 3 });
});

// ---------- dgk3: Abwicklung wächst ----------
const bogenAbw = (p: { d: number; h0: number }, liste: number[], o: { kurve?: boolean; dreieck?: boolean } = {}): Bild => () => {
  const m = 108 / p.d, r = 54, cx = 90, x0 = 210, L = Math.PI * 108, H = (i: number) => randHoehe(p, 'bogen', i / 12) * m, yb = 30 + H(6), xv = (i: number) => cx - r * Math.cos((i * Math.PI) / 6), X = (i: number) => x0 + (L * i) / 12;
  return bild(yb + 50, 'Stutzen und Abwicklung mit Mantellinien', (s) => {
    flaeche(s, [[cx - r, yb], ...Array.from({ length: 61 }, (_, i): Pt => [xv(i / 10), yb - H(i / 10)]), [cx + r, yb]]); mittellinie(s, cx, 18, cx, yb + 12);
    if (o.dreieck) {
      const M: Pt = [cx + r, yb - p.h0 * m]; flaeche(s, [[cx, M[1]], M, [cx, yb - H(3)]], { fill: HELL, stroke: GOLD, 'stroke-width': 3 });
      lot(s, [cx + r / 2 + 4, (M[1] + yb - H(3)) / 2], [250, 70]); zahl(s, 258, 76, `R = ${p.d}`, { 'text-anchor': 'start' }); lot(s, [cx + r / 2, M[1] + 2], [250, 116]); zahl(s, 258, 122, `r = ${p.d / 2}`, { 'text-anchor': 'start' });
      massV(s, M[1], yb, cx + r + 26, String(p.h0), cx + r); s.lastElementChild!.setAttribute('font-size', '20');
      return;
    }
    if (o.kurve) flaeche(s, [[x0, yb], ...Array.from({ length: 121 }, (_, i): Pt => [X(i / 10), yb - H(i / 10)]), [x0 + L, yb]]);
    else dick(s, [x0, yb], [x0 + L, yb], C.INK, 2.6);
    for (const i of liste) {
      const v = Math.min(i, 12 - i);
      if (!o.kurve) { lot(s, [xv(v), yb - H(i)], [X(i), yb - H(i)], true); lot(s, [xv(v), yb], [xv(v), yb - H(i)], true); pkt(s, [X(i), yb - H(i)]); }
      dick(s, [X(i), yb], [X(i), yb - H(i)], o.kurve ? C.INK : C.L, o.kurve ? 1.3 : 3);
    }
    for (let i = 0; i <= 12; i++) { line(s, X(i), yb - 5, X(i), yb + 5); zahl(s, X(i), yb + 28, String(i), { fill: C.INK, 'font-size': 19 }); }
  })();
};

// ---------- dgk4: was in V und D parallel liegt ----------
const STAB: Record<Wo, [string, string]> = {
  V: ['In D liegt A′B′ waagrecht. A und B sind also gleich weit vorn. Der Stab liegt parallel zur Vorderansicht.', 'Vorderansicht'],
  D: ['In V liegt A″B″ waagrecht. A und B sind also gleich hoch. Der Stab liegt flach, parallel zur Draufsicht.', 'Draufsicht'],
  SL: ['In V und in D steht die Linie senkrecht. A und B haben das gleiche x. Der Stab liegt parallel zur Seitenansicht.', 'Seitenansicht von links'],
  keine: ['In V und in D liegt die Linie schräg. Weder x noch y noch z sind gleich. Der Stab ist überall verkürzt. Antwort:', 'in keiner Ansicht'],
};
const stabLinie = (st: Strecke[], i: number): Bild => {
  const [A, B] = st[i], R = risse(116 + i * 206, 158, 1.85), w = wahrIn(st[i]), L = (f: (p: P3) => Pt): [number, number, number, number] => [...f(A), ...f(B)];
  return strich(() => staebeBild(st), ...(w === 'V' ? [L(R.D)] : w === 'D' ? [L(R.V)] : [L(R.V), L(R.D)]));
};

// ---------- dgk5: stehende Fläche unter dem Seil ----------
const zaun = (l0: number, zA: number, zB: number, t: { l: string; w: string }): Bild => () => {
  const k = Math.min(360 / l0, 190 / Math.max(zA, zB)), x0 = 320 - (l0 * k) / 2, y = 40 + Math.max(zA, zB) * k, x1 = x0 + l0 * k;
  return bild(y + 50, 'Senkrechte Fläche unter dem Seil, von der Seite', (s) => {
    flaeche(s, [[x0, y], [x1, y], [x1, y - zB * k], [x0, y - zA * k]], { stroke: C.GRAU, 'stroke-width': 1.4 });
    dick(s, [x0, y], [x0, y - zA * k]); dick(s, [x1, y], [x1, y - zB * k]); dick(s, [x0, y], [x1, y], C.INK, 3); dick(s, [x0, y - zA * k], [x1, y - zB * k], GOLD, 7);
    const lo = Math.min(zA, zB); lot(s, zA < zB ? [x0, y - lo * k] : [x1, y - lo * k], zA < zB ? [x1, y - lo * k] : [x0, y - lo * k]);
    zahl(s, x0 - 10, y - (zA * k) / 2 + 7, `z_A = ${zA}`, { 'text-anchor': 'end' }); zahl(s, x1 + 10, y - (zB * k) / 2 + 7, `z_B = ${zB}`, { 'text-anchor': 'start' });
    zahl(s, 320, y + 30, t.l, { fill: C.INK }); zahl(s, 320, y - ((zA + zB) / 2) * k - 26 - 12 * Math.abs(zA - zB) * k / 190, t.w, { 'font-weight': 700, 'text-anchor': zA < zB ? 'end' : 'start' });
  })();
};
const KLAPP: Record<KlappFehler, [string, string]> = {
  y: ['Vergleiche die violetten Zahlen mit den Koordinaten. Es sind die y-Werte. Hoch ist das Seil aber z.', 'Er trägt den Abstand y statt der Höhe z ab.'],
  seiten: ['Die Zahlen und die rechten Winkel stimmen. Aber eine Linie geht nach oben, die andere nach unten. Beide Enden liegen doch über dem Boden.', 'Er trägt die Höhen nach zwei Seiten ab.'],
  schief: ['Die Zahlen und die Seite stimmen. Aber die Linien laufen senkrecht im Bild. Sie müssen rechtwinklig zu A′B′ stehen.', 'Er trägt die Höhen nicht rechtwinklig ab.'],
};

// ---------- dgk6: Trapez ----------
const trapez = (p: Blech, h: number, t: string, mitte?: string): Bild => () => {
  const k = Math.min(320 / p.b, 170 / h), W = p.b * k, x1 = 320 + W / 2, H = h * k, y = 58 + H, w = p.b2 * k, mi = ((p.b + p.b2) / 2) * k;
  return bild(y + 48, 'Deckblech in wahrer Grösse', (s) => {
    flaeche(s, [[x1, y], [x1 - W, y], [x1 - w, 58], [x1, 58]]);
    zahl(s, x1 - w / 2, 42, `b_2 = ${p.b2}`); zahl(s, 320, y + 32, `b_1 = ${p.b}`); zahl(s, x1 + 12, y - H / 2 + (mitte ? 34 : 7), t, { 'text-anchor': 'start' });
    if (mitte) { dick(s, [x1 - mi, y - H / 2], [x1, y - H / 2], GOLD, 6); zahl(s, x1 - mi / 2, y - H / 2 - 12, mitte); }
  })();
};

// ---------- dgk8: Kegel mit gerader Fläche ----------
const kegelStufe = (p: Kegel, n: 1 | 2 | 3 | 4): Bild => dazu(tausche(() => kegelBild(p), ['?', ''], ['Blau: waagrechter', ''], ['Hilfsschnitt', '']), (s) => {
  const R = p.D / 2, m = Math.min(168 / p.D, 176 / p.h), K = risse(188, 30 + p.h * m, m, R * m + 66, 2 * R * m + 96), zs = scheitel(p), r = kegelR(p, p.z), y = halbeBreite(p, p.z), g = K.D([0, 0, 0]), S: P3 = [p.e, 0, zs];
  if (n === 1) { dick(s, K.V([p.e, 0, 0]), K.V(S), GOLD, 7); lot(s, K.V(S), K.SL(S), true); pkt(s, K.V(S)); pkt(s, K.SL(S)); return; }
  if (n === 2) { dick(s, K.V([0, 0, p.z]), K.V([r, 0, p.z]), GOLD, 7); lot(s, K.V([r, 0, p.z]), K.D([r, 0, 0]), true); }
  if (n === 2 || n === 3) { oval(s, g[0], g[1], r * m, r * m, 0, { stroke: C.L, 'stroke-width': 2 }); dick(s, K.D([p.e, -y, 0]), K.D([p.e, y, 0]), C.L, 4); for (const v of [-y, y]) pkt(s, K.D([p.e, v, 0])); }
  if (n === 3) {
    const x0 = K.SL([0, 0, 0])[0]; line(s, x0 - R * m, g[1] - R * m, x0 + R * m, g[1] + R * m); name(s, x0 + R * m + 6, g[1] + R * m - 10, '45°', { 'text-anchor': 'start', 'font-weight': 400, fill: C.INK });
    for (const v of [-y, y]) { const d = K.D([p.e, v, 0]), q = K.SL([0, v, p.z]); lot(s, d, [q[0], d[1]], true); lot(s, [q[0], d[1]], q, true); pkt(s, q); }
  }
  if (n === 4) { flaeche(s, Array.from({ length: 81 }, (_, i) => K.SL(hyperbel(p, i / 40 - 1))), { fill: '#fff3c4', stroke: C.L, 'stroke-width': 3 }); for (const v of [-y, y]) pkt(s, K.SL([0, v, p.z])); pkt(s, K.SL(S)); for (const v of [-1, 1]) pkt(s, K.SL([0, v * halbeBreite(p, 0), 0])); }
});

// ---------- dgk10: Bild und Begründung zu jeder Aussage ----------
const alle = [...Array(13)].map((_, i) => i), UE: Uebergang = { D: 140, a: 60, h: 120 };
const BILD: Bild[] = [
  stopfenBau({ d: 50, al: 40, h: 25, x: 15 }, 4), () => stutzen({ d: 100, h0: 50, alpha: 45 }, { n: 2 }), umgeklappt('parallel'), zapfenBau({ d: 40, al: 45 }, 4),
  abwickeln({ d: 120, h0: 60, alpha: 45 }, alle.slice(0, 7)), bolzenBau(80, 60, 4), bolzenBau(80, 80, 4), kegelGross({ art: 'kreis', w: 0 }, 65),
  () => uebergangBild(UE), () => haubeBild({ u: 80, v: 60, b: 70, d: 40 }, true), umgeklappt('parallel'), () => uebergangBild(UE, true),
];

export const KLAUSUR_SCHRITTE: SchrittMap = {
  dgk1: ({ p }: { p: Bolzen }) => {
    const q = bolzen(p), t = p.d / p.lD, D = (n: number | undefined, a: string, w: string): Bild => dreieck(p.lD, p.d, [`l_D = ${p.lD}`, `d = ${p.d}`, w], { winkel: a, neu: n }), al = fmt(q.al, 1);
    return E([
      [gegGes(`Bolzen ${l(`⌀${p.d}`)}, Länge der Schnittfläche in D ${l(`${p.lD} mm`)}`, 'α, wahre Länge, Winkel für einen Kreis, Blickrichtung'), () => bolzenBild(p)],
      ['a) V und D stehen genau übereinander. Die Länge aus D passt also waagrecht unter die Schräge in V. Senkrecht steht der ⌀. Das gibt ein rechtwinkliges Dreieck.', D(undefined, 'α', 'l')],
      [`a) Der ⌀ liegt gegenüber von α, l_D liegt daran. ${eq(`tan α = ${p.d} mm : ${p.lD} mm = ${fmt(t, 3)}`)}, also <b>α = ${al}°</b>.`, mitZeilen(D(1, `${al}°`, 'l'), [`tan α = ${p.d} : ${p.lD} = ${fmt(t, 3)}, also α = ${al}°`], { resultat: true })],
      [`b) Die wahre Länge ist die Schräge selbst. ${eq(`l = √(${p.d}² + ${p.lD}²) = <b>${mm(q.w)}</b>`)}`, mitZeilen(D(2, `${al}°`, `l = ${fmt(q.w, 1)}`), [`l = √(${p.d}² + ${p.lD}²) = ${mm(q.w)}`], { resultat: true })],
      [`c) Ein Kreis ist gleich lang wie breit. Die Breite ist immer ${p.d} mm. Also muss auch l_D ${p.d} mm sein. Zwei gleiche Katheten geben <b>45°</b>.`, () => bolzenBild({ d: p.d, lD: p.d })],
      ['d) Klappe die Fläche heraus. Wahr siehst du sie nur, wenn du <b>rechtwinklig zur Schnittebene</b> schaust. Parallel dazu siehst du nur eine Linie, wie in V.', () => bolzenBild(p, true)],
      [`Kontrolle mit dem Sinus: ${eq(`${p.d} mm : sin ${al}° = ${mm(p.d / Math.sin((+q.al.toFixed(1) * Math.PI) / 180))}`)}. Das passt zu b), bis auf die Rundung. Und l ist länger als l_D = ${p.lD} mm.`, D(2, `${al}°`, `l = ${fmt(q.w, 1)}`)],
    ]);
  },
  dgk2: (p: { D: number; e: number; w: EckArt[] }) => {
    const R = p.D / 2, r = p.e / 2, y = Math.sqrt(R * R - r * r), t = eckTiefe(p), b: Bild = () => eckBild(p, { wahl: p.w }), A = ABC[p.w.indexOf('spitz')], F = ABC[p.w.indexOf('rund')];
    return E([
      [gegGes(`Zylinder ${l(`⌀${p.D}`)}, Vierkant mit Eckmass ${l(`${p.e} mm`)}`, 'richtige Kante, Tiefe t, Fläche der Hilfsebene'), b],
      ['Beginne mit den Punkten, die du sofort siehst. Links und rechts liegt eine Ecke ganz oben auf dem Zylinder. Die vordere Ecke liest du in SL ab: Sie trifft tiefer.', eckStufe(p, 1)],
      ['Zwischenpunkte: Lege eine <b>Hilfsebene</b> parallel zu V. In D schneidet sie den Vierkant in zwei Punkten. Über 45° und SL findest du die Höhe.', eckStufe(p, 2)],
      ['Verbinde die Punkte. Aussen ist die Kante fast flach, nach innen wird sie steiler. In der Mitte hat sie eine Spitze, weil dort die Ecke vom Vierkant liegt.', eckStufe(p, 3)],
      [`a) Das zeigt <b>Bild ${A}</b>. Bild ${F} täuscht: Dieser runde Bogen gehört zu einem runden Zapfen.`, marke(marke(b, A, true, 0, 34), F, false, 0, 34)],
      [`b) In SL: Vom Mittelpunkt zum Treffpunkt ist es R. Waagrecht ist es das halbe Eckmass. ${eq(`√(${R}² − ${r}²) = ${mm(y)}`)}`, dreieck(r, y, [`e : 2 = ${r}`, fmt(y, 1), `R = ${R}`], { neu: 1 })],
      [`b) So hoch liegt der Punkt über der Achse. Bis ganz oben fehlt noch t. ${eq(`t = ${R} mm − ${mm(y)} = <b>${mm(t)}</b>`)}`, mitZeilen(() => eckBild(p, { loes: true }), [`t = ${R} mm − ${mm(y)} = ${mm(t)}`], { resultat: true })],
      ['c) Die Hilfsebene liegt parallel zur Zylinderachse. Zwei Seiten sind Mantellinien, zwei liegen in den Stirnflächen: ein <b>Rechteck</b>. Ein Kreis entsteht nur quer zur Achse.', eckStufe(p, 4)],
      [`Kontrolle zu b): ${eq(`(${R} − ${fmt(t, 1)})² + ${r}² = ${fmt((R - +t.toFixed(1)) ** 2 + r * r, 0)}`)} und ${eq(`R² = ${fmt(R * R, 0)}`)}. Der Punkt liegt also auf dem Zylinder.`, eckStufe(p, 1)],
    ]);
  },
  dgk3: (p: { d: number; h0: number; w: AbwArt[] }) => {
    const r = p.d / 2, k = Math.sqrt(p.d ** 2 - r * r), L = Math.PI * p.d, b: Bild = () => stutzenBild(p, { wahl: p.w }), A = ABC[p.w.indexOf('bogen')], F = ABC[p.w.indexOf('welle')], h = (i: number) => mm(randHoehe(p, 'bogen', i / 12));
    return E([
      [gegGes(`Stutzen ${l(`⌀${p.d}`)}, Rand ${l(`R${p.d}`)}, kürzeste Linie ${l(`${p.h0} mm`)}`, 'passende Abwicklung, L, Mantellinie 3'), b],
      ['Zeichne die Grundlinie und teile sie in 12 Teile. Linie 0 und 12 sind die Naht. Dort ist das Blech am kürzesten. Die Höhe kommt waagrecht aus V.', bogenAbw(p, [0, 12])],
      [`Übertrage jetzt Linie 1 bis 6. Am Anfang steigt der Rand stark: von ${h(0)} auf ${h(1)}. Am Schluss kaum noch: von ${h(5)} auf ${h(6)}.`, bogenAbw(p, [0, 1, 2, 3, 4, 5, 6])],
      ['Die andere Hälfte ist gleich. Verbinde alle Punkte. Der Rand steigt steil an und ist oben breit und flach.', bogenAbw(p, alle, { kurve: true })],
      [`a) Das zeigt <b>Bild ${A}</b>. Bild ${F} beginnt flach wie eine Welle. Das gehört zu einem geraden, schrägen Schnitt.`, marke(marke(b, A, true, 0, 32), F, false, 0, 32)],
      [`b) Ausgerollt ist das Blech so lang wie der Umfang. ${eq(`L = π · ${p.d} mm = <b>${mm(L)}</b>`)}`, mitZeilen(bogenAbw(p, alle, { kurve: true }), [`L = π · ${p.d} mm = ${mm(L)}`], { resultat: true })],
      ['c) Linie 3 liegt in V auf der Achse. Der Mittelpunkt vom Bogen liegt auf der rechten Kante. Das gelbe Dreieck hat R als schräge Seite und r unten.', bogenAbw(p, [], { dreieck: true })],
      [`c) Pythagoras gibt das Stück über ${p.h0} mm. ${eq(`√(${p.d}² − ${r}²) = ${mm(k)}`)}`, dreieck(r, k, [`r = ${r}`, fmt(k, 1), `R = ${p.d}`], { neu: 1 })],
      [`c) Der gerade Teil kommt dazu. ${eq(`h_3 = ${p.h0} mm + ${mm(k)} = <b>${mm(p.h0 + k)}</b>`)}`, mitZeilen(bogenAbw(p, [3]), [`h_3 = ${p.h0} mm + ${mm(k)} = ${mm(p.h0 + k)}`], { resultat: true })],
      [`Kontrolle: Bei einem geraden Schnitt wäre Linie 3 nur ${eq(`${p.h0} mm + ${r} mm = ${p.h0 + r} mm`)}. Der Bogen liegt darüber, also muss h_3 grösser sein. Stimmt.`, () => stutzenBild(p)],
    ]);
  },
  dgk4: (p: { st: Strecke[] }) => E([
    ['Wahr siehst du einen Stab nur, wenn er parallel zur Bildebene liegt. Das verrät die <b>andere</b> Ansicht: Dort liegt er waagrecht oder senkrecht.', () => staebeBild(p.st)],
    ...p.st.map((s, i): [string, Bild] => [`${'abc'[i]}) Stab ${i + 1}: ${STAB[wahrIn(s)][0]} ${wahrIn(s) === 'keine' ? '' : 'Wahre Länge: '}<b>${STAB[wahrIn(s)][1]}</b>.`, stabLinie(p.st, i)]),
    ['Kontrolle mit der Seitenansicht: Blau ist die Ansicht mit der wahren Länge. Keine andere Linie dieses Stabs ist länger. Hat ein Stab keine blaue Linie, ist er überall verkürzt.', () => staebeBild(p.st, true)],
  ]),
  dgk5: ({ st, f }: { st: Strecke; f: KlappFehler }) => {
    const [A, B] = st, dx = Math.abs(A[0] - B[0]), dy = Math.abs(A[1] - B[1]), dz = Math.abs(A[2] - B[2]), lD = Math.hypot(dx, dy), w = klappLaenge(st, null), b: Bild = () => klappBild(st, f), R = risse(440, 52 + Math.max(A[2], B[2]) * 3, 3), q = klappPunkte(st, f);
    const L = (P: P3, k: Pt): [number, number, number, number] => [...R.D(P), ...R.D([k[0], k[1], 0])];
    return E([
      [gegGes(`${l(`A (${A.join('/')})`)}, ${l(`B (${B.join('/')})`)}, Länge von Nils ${mm(klappLaenge(st, f))}`, 'Fehler von Nils und wahre Länge w_L'), b],
      ['Stell dir unter dem Seil eine senkrechte Wand vor. Unten ist sie so lang wie A′B′. An den Enden ist sie so hoch wie z_A und z_B.', zaun(lD, A[2], B[2], { l: 'A′B′ aus der Draufsicht', w: 'w_L = ?' })],
      ['<b>Umklappen</b> heisst: Diese Wand flach auf den Boden legen. Darum braucht es drei Dinge: die Höhen z, rechte Winkel zu A′B′ und beide auf der gleichen Seite.', () => klappBild(st, f, true)],
      [`a) ${KLAPP[f][0]} <b>${KLAPP[f][1]}</b>`, f === 'y' ? hebe(b, String(A[1]), String(B[1])) : strich(b, L(A, q[0]), L(B, q[1]))],
      [`b) Zuerst die Länge in der Draufsicht. ${eq(`l_D = √(${dx}² + ${dy}²) = ${mm(lD)}`)}`, mitZeilen(dreieck(dx, dy, [`Δx = ${dx}`, `Δy = ${dy}`, `l_D = ${fmt(lD, 1)}`], { neu: 2 }), [`l_D = √(${dx}² + ${dy}²) = ${mm(lD)}`])],
      [`b) Oben an der Wand entsteht ein Dreieck: l_D waagrecht, der Höhenunterschied ${eq(`Δz = ${Math.max(A[2], B[2])} mm − ${Math.min(A[2], B[2])} mm = ${dz} mm`)} senkrecht.`, zaun(lD, A[2], B[2], { l: `l_D = ${fmt(lD, 1)}`, w: 'w_L = ?' })],
      [`b) ${eq(`w_L = √(${fmt(lD, 1)}² + ${dz}²) = <b>${mm(w)}</b>`)}`, mitZeilen(dreieck(lD, dz, [`l_D = ${fmt(lD, 1)}`, `Δz = ${dz}`, `w_L = ${fmt(w, 1)}`], { neu: 2 }), [`w_L = √(${fmt(lD, 1)}² + ${dz}²) = ${mm(w)}`], { resultat: true })],
      [`Kontrolle direkt aus allen drei Unterschieden: ${eq(`√(${dx}² + ${dy}² + ${dz}²) = ${mm(Math.sqrt(dx * dx + dy * dy + dz * dz))}`)}. Auch die richtige Konstruktion zeigt diese Länge.`, () => klappBild(st, f, true)],
    ]);
  },
  dgk6: ({ p, w }: { p: Blech; w: BlechArt[] }) => {
    const h = blechHoehe(p, 'wahr'), A = blechFlaeche(p), b: Bild = () => blechBild(p, { wahl: w }), R = risse(330, 58 + (12 + p.dz) * 2.1, 2.1), G = ABC[w.indexOf('wahr')], V = ABC[w.indexOf('V')], S = ABC[w.indexOf('summe')], mi = (p.b + p.b2) / 2, mmq = A * 100;
    return E([
      [gegGes(`Breiten ${l(`${p.b} mm`)} und ${l(`${p.b2} mm`)}, in SL ${l(`${p.dy} mm`)} waagrecht und ${l(`${p.dz} mm`)} hoch`, 'richtiger Zuschnitt, w_L, wahre Fläche'), b],
      ['In SL siehst du das Blech genau von der Seite, als Linie. Nur diese Linie zeigt, wie lang das Blech wirklich ist. In V ist es verkürzt.', strich(b, [...R.SL([0, 10 + p.dy, 12]), ...R.SL([0, 10, 12 + p.dz])])],
      ['a) <b>Paralleldrehen</b>: Drehe die Linie um den unteren Punkt, bis sie senkrecht steht. Übertrage die neue Höhe nach V. Die Breiten bleiben gleich.', () => blechBild(p)],
      [`a) Das Blech wird höher als in V, aber nicht so hoch wie beide Masse zusammen. Das ist <b>Bild ${G}</b>. Bild ${V} ist nur die Vorderansicht, Bild ${S} ist zusammengezählt.`, marke(marke(marke(b, G, true), V, false), S, false)],
      [`b) Die Linie ist die schräge Seite im Dreieck. ${eq(`w_L = √(${p.dy}² + ${p.dz}²) = ${rund(h)}`)}`, mitZeilen(dreieck(p.dy, p.dz, [`Δy = ${p.dy}`, `Δz = ${p.dz}`, `w_L = ${fmt(h, 1)}`], { neu: 2 }), [`w_L = √(${p.dy}² + ${p.dz}²) = ${rund(h, false)}`], { resultat: true })],
      [`c) Das Blech ist ein Trapez. Nimm die mittlere Breite. ${eq(`(${p.b} mm + ${p.b2} mm) : 2 = ${mm(mi)}`)}`, trapez(p, h, `w_L = ${fmt(h, 1)}`, fmt(mi, Number.isInteger(mi) ? 0 : 1))],
      [`c) ${eq(`A = ${mm(mi)} · ${mm(h, 2)} = ${fmt(mmq, 0)} mm²`)}. Durch 100: <b>${fmt(A, 1)} cm²</b>.`, mitZeilen(trapez(p, h, `w_L = ${fmt(h, 1)}`), [`A = ${mm(mi)} · ${mm(h, 2)} = ${fmt(mmq, 0)} mm²`, `${fmt(mmq, 0)} mm² : 100 = ${fmt(A, 1)} cm²`], { resultat: true })],
      [`Kontrolle: In V misst die Fläche nur ${eq(`${mm(mi)} · ${p.dz} mm : 100 = ${fmt((mi * p.dz) / 100, 1)} cm²`)}. Die wahre Fläche muss grösser sein. Stimmt.`, () => blechBild(p)],
    ]);
  },
  dgk7: ({ p }: { p: Pfosten }) => {
    const q = durchstoss(p), { A, B } = p, dz = B[2] - A[2], vz = dz < 0 ? '−' : '+', az = Math.abs(dz), R = risse(356, 28 + 106 * 2.15, 2.15), b: Bild = () => pfostenBild(p), dA = A[0] - B[0], re = q.aus === 'rechts', yw = q.aus === 'vorn' ? p.y[1] : p.y[0];
    const AUS = { vorn: 'vordere Fläche', rechts: 'rechte Fläche', hinten: 'hintere Fläche' }[q.aus], kG = fmt(q.tG, 3), kH = fmt(q.tH, 3), o: Pt = [R.D([0, 0, 0])[0], R.D([0, 0, 0])[1]];
    const lotG = (P: P3, neu: boolean): ((s: SVGSVGElement) => void) => (s) => { lot(s, R.D(P), R.V(P), neu); pkt(s, R.D(P)); pkt(s, R.V(P)); };
    return E([
      [gegGes(`${l(`A (${A.join('/')})`)}, ${l(`B (${B.join('/')})`)}, Pfosten x von ${p.x[0]} bis ${p.x[1]}, y von ${p.y[0]} bis ${p.y[1]}`, 'Austrittsfläche, Höhen von G und H'), b],
      ['Beginne immer in der Draufsicht. Dort siehst du alle vier Seitenflächen als Linien. Das Seil trifft zuerst die linke Fläche. Das ist der Eintritt G′.', ring(b, ...R.D(q.G), 11)],
      [`a) Fahre auf A′B′ weiter nach rechts. Welche Linie kommt als Nächste? Es ist die <b>${AUS}</b>. Dort liegt der Austritt H′.`, strich(ring(b, ...R.D(q.H), 11), [...R.D(q.G), ...R.D(q.H)])],
      ['Eine <b>Hilfsebene</b> senkrecht zur Draufsicht geht durch das Seil. Lote darum G′ und H′ hinauf auf A″B″. Dort liest du die Höhen ab.', dazu(b, (s) => { lotG(q.G, true)(s); lotG(q.H, true)(s); })],
      [`b) Wie viel vom Weg ist bei G geschafft? Nimm die x-Werte. ${eq(`k = (${A[0]} − ${p.x[1]}) : (${A[0]} − ${B[0]}) = ${A[0] - p.x[1]} : ${dA} = ${kG}`)}`, mitZeilen(dazu(b, (s) => { lotG(q.G, false)(s); dick(s, [R.V(A)[0], o[1]], [R.V(q.G)[0], o[1]], GOLD, 7); }), [`k = ${A[0] - p.x[1]} : ${dA} = ${kG}`])],
      [`b) Gleich viel hat sich auch die Höhe geändert. ${eq(`z_G = ${A[2]} mm ${vz} ${kG} · ${az} mm = <b>${mm(q.G[2])}</b>`)}`, mitZeilen(dazu(b, (s) => { lotG(q.G, false)(s); dick(s, [R.V(q.G)[0], o[1]], R.V(q.G), GOLD, 7); }), [`z_G = ${A[2]} mm ${vz} ${kG} · ${az} mm = ${mm(q.G[2])}`], { resultat: true })],
      [`c) Bei H kennst du ${re ? `x = ${p.x[0]} mm` : `y = ${yw} mm`}. ${eq(re ? `k = (${A[0]} − ${p.x[0]}) : ${dA} = ${kH}` : `k = ${Math.abs(yw - A[1])} : ${Math.abs(B[1] - A[1])} = ${kH}`)}. ${re ? '' : 'Rechne hier mit y, denn die Fläche liegt bei festem y.'}`.trim(), mitZeilen(dazu(b, (s) => { lotG(q.H, false)(s); if (re) dick(s, [R.V(A)[0], o[1]], [R.V(q.H)[0], o[1]], GOLD, 7); else dick(s, [R.D(q.H)[0], R.D(A)[1]], R.D(q.H), GOLD, 7); }), [re ? `k = ${A[0] - p.x[0]} : ${dA} = ${kH}` : `k = ${Math.abs(yw - A[1])} : ${Math.abs(B[1] - A[1])} = ${kH}`])],
      [`c) ${eq(`z_H = ${A[2]} mm ${vz} ${kH} · ${az} mm = <b>${mm(q.H[2])}</b>`)}`, mitZeilen(dazu(b, (s) => { lotG(q.H, false)(s); dick(s, [R.V(q.H)[0], o[1]], R.V(q.H), GOLD, 7); }), [`z_H = ${A[2]} mm ${vz} ${kH} · ${az} mm = ${mm(q.H[2])}`], { resultat: true })],
      [`Kontrolle: Von A zu G zu H zu B ${dz < 0 ? 'fällt' : 'steigt'} das Seil. ${eq(`${A[2]} ${dz < 0 ? '>' : '<'} ${fmt(q.G[2], 1)} ${dz < 0 ? '>' : '<'} ${fmt(q.H[2], 1)} ${dz < 0 ? '>' : '<'} ${B[2]}`)}. Beide Punkte liegen unter ${PH} mm, also im Pfosten.`, () => pfostenBild(p, true)],
    ]);
  },
  dgk8: ({ p }: { p: Kegel }) => {
    const R = p.D / 2, r = kegelR(p, p.z), y = halbeBreite(p, p.z), hS = scheitel(p), b: Bild = () => kegelBild(p);
    return E([
      [gegGes(`Kegel ${l(`⌀${p.D}`)}, ${l(`h = ${p.h} mm`)}, Fläche ${l(`e = ${p.e} mm`)} neben der Achse, Hilfsschnitt auf ${l(`${p.z} mm`)}`, 'höchster Punkt, Breite auf dem Hilfsschnitt, Kurve'), b],
      ['a) In V ist die Fläche eine senkrechte Linie. Sie endet oben an der Mantellinie. Ziehe von dort waagrecht nach SL: Das ist der höchste Punkt.', kegelStufe(p, 1)],
      [`a) Dort ist der Kegelradius noch ${p.e} mm. Unten ist er ${R} mm, an der Spitze 0. Er nimmt gleichmässig ab. ${eq(`h_S = ${p.h} mm · (${R} − ${p.e}) : ${R} = <b>${mm(hS)}</b>`)}`, mitZeilen(kegelStufe(p, 1), [`h_S = ${p.h} mm · (${R} − ${p.e}) : ${R} = ${mm(hS)}`], { resultat: true })],
      [`b) Der Hilfsschnitt gibt in D einen Kreis. Sein Radius: ${eq(`r = ${R} mm · (${p.h} − ${p.z}) : ${p.h} = ${mm(r)}`)}. Die blaue Sehne ist die gesuchte Breite.`, mitZeilen(kegelStufe(p, 2), [`r = ${R} mm · (${p.h} − ${p.z}) : ${p.h} = ${mm(r)}`])],
      [`b) Halbe Breite: r ist die schräge Seite, e eine kurze. ${eq(`√(${fmt(r, 1)}² − ${p.e}²) = ${mm(y, 2)}`)}`, dreieck(y, p.e, [`b : 2 = ${fmt(y, 1)}`, `e = ${p.e}`, `r = ${fmt(r, 1)}`], { neu: 0 })],
      [`b) Die Sehne geht nach vorn und nach hinten. ${eq(`b = 2 · ${mm(y, 2)} = <b>${mm(2 * y)}</b>`)}. Über die 45°-Linie überträgst du sie nach SL.`, mitZeilen(kegelStufe(p, 3), [`b = 2 · ${mm(y, 2)} = ${mm(2 * y)}`], { resultat: true })],
      [`Mehr Hilfsschnitte geben mehr Punkte. Kontrolle: Am Boden ist die Fläche ${mm(2 * halbeBreite(p, 0))} breit, oben 0. Dazwischen liegen ${mm(2 * y)}. Das passt.`, kegelStufe(p, 4)],
      ['c) Hier liegt die Ebene parallel zur <b>Achse</b>: eine Hyperbel. Kippst du sie parallel zur <b>Mantellinie</b> (grün), entsteht eine <b>Parabel</b>.', kegelGross({ art: 'parabel', w: 65 }, 65)],
    ]);
  },
  dgk9: ({ p }: { p: Uebergang }) => {
    const { l: lD, w } = uebLaengen(p), s0 = p.a / 2, v = p.D / 2 - s0, m = Math.min(200 / p.D, 180 / p.h), R = risse(210, 58 + p.h * m, m, (p.D / 2) * m + 44), [Ec, P] = uebKante(p), b: Bild = () => uebergangBild(p);
    return E([
      [gegGes(`Kreis ${l(`⌀${p.D}`)}, Vierkant ${l(`${p.a} mm`)}, Höhe ${l(`${p.h} mm`)}`, 'Verfahren, Länge E′P′, wahre Länge EP'), b],
      ['a) Schau, wo sich die Mantellinien treffen: einige in E, andere in den anderen Ecken. Es gibt also keine gemeinsame Spitze S.', ring(ring(b, ...R.D([s0, s0, 0]), 12), ...R.D([-s0, s0, 0]), 12)],
      ['a) Das Mantellinien-Verfahren fällt darum weg. Teile den Mantel in Dreiecke und lege sie einzeln in wahrer Grösse aneinander: <b>Dreiecksverfahren</b>.', gelb(b, [R.D([s0, s0, 0]), R.D([-s0, s0, 0]), R.D(P)])],
      [`b) In D gehst du von E′ zuerst ${mm(s0)} zur Mitte. Dann nach vorn: ${eq(`${p.D / 2} mm − ${s0} mm = ${v} mm`)}.`, gelb(b, [R.D(Ec), R.D([0, s0, 0]), R.D(P)])],
      [`b) ${eq(`l_D = √(${s0}² + ${v}²) = <b>${mm(lD)}</b>`)}`, mitZeilen(dreieck(s0, v, [`seitlich ${s0}`, `nach vorn ${v}`, `l_D = ${fmt(lD, 1)}`], { neu: 2 }), [`l_D = √(${s0}² + ${v}²) = ${mm(lD)}`], { resultat: true })],
      ['c) Die Kante liegt in V und in D schräg. In beiden Ansichten ist sie verkürzt. Stelle darum l_D und die Höhe h zu einem neuen Dreieck zusammen.', () => uebergangBild(p, true)],
      [`c) ${eq(`w_L = √(${fmt(lD, 1)}² + ${p.h}²) = <b>${mm(w)}</b>`)}`, mitZeilen(dreieck(lD, p.h, [`l_D = ${fmt(lD, 1)}`, `h = ${p.h}`, `w_L = ${fmt(w, 1)}`], { neu: 2 }), [`w_L = √(${fmt(lD, 1)}² + ${p.h}²) = ${mm(w)}`], { resultat: true })],
      [`Kontrolle in einem Schritt: ${eq(`√(${s0}² + ${v}² + ${p.h}²) = ${mm(Math.sqrt(s0 * s0 + v * v + p.h * p.h))}`)}. Und w_L ist länger als die Höhe ${p.h} mm. Gut.`, dreieck(lD, p.h, [`l_D = ${fmt(lD, 1)}`, `h = ${p.h}`, `w_L = ${fmt(w, 1)}`], { neu: 2 })],
    ]);
  },
  dgk10: (p: { i: number[] }) => E([
    ['Frage bei jeder Aussage: Geht es darum, wie es <b>aussieht</b>, oder wie es <b>wirklich</b> ist? Und wie liegt die Ebene zur Achse?', () => dreiSchnitte(['recht', 'parallel', 'schraeg'])],
    ...p.i.map((x, n): [string, Bild] => [`${'abcd'[n]}) <b>${AUSSAGEN[x].w ? 'Richtig' : 'Falsch'}</b>: «${AUSSAGEN[x].t}» ${AUSSAGEN[x].g}`, BILD[x]]),
  ]),
};
