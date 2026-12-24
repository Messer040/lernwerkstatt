// Bausteine für die Bild-Erklärungen im Kapitel «Lagerkräfte» (auch von «Kettenaufgaben» genutzt).
// Ersatzbild wie an der Tafel (siehe bilder.ts, ersatzbildB): Balken als Linie, Drehpunkt als grüner Ring, Hebelarme ab Drehpunkt,
// dazu der Drehsinn jeder Kraft (kleiner grüner Drehpfeil) und das Krafteck für eine Lagerstelle.
import { C, blatt, el, gross, kraft, line, massH, ref, resultierende, txt } from '../../../core/draw/svg';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l as L, m } from '../../../core/text';
import { fmt, parseZahl } from '../../../core/zahl';
import type { ErklEigen, ErklTexte } from '../../../core/types';

type S = SVGSVGElement;
const HOF = { 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round' };
const breite = (t: string) => t.replace(/_/g, '').length * 9.2;

/** Kleiner Drehpfeil (grün) bei (x, y): So dreht diese Kraft um den Drehpunkt. */
export function sinnPfeil(s: S, x: number, y: number, cw: boolean, r = 10) {
  const p = (g: number) => { const a = (g * Math.PI) / 180; return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`; };
  s.append(el('path', { d: cw ? `M${p(120)} A${r},${r} 0 1 1 ${p(20)}` : `M${p(60)} A${r},${r} 0 1 0 ${p(160)}`, fill: 'none', stroke: C.M, 'stroke-width': 2.2, 'marker-end': ref(s, 'M') }));
}

export interface EBLast { x: number; lab: string }
export interface EB {
  l: number; lasten: EBLast[]; A: string; B: string; Aunten?: boolean;
  P?: 'A' | 'B'; arme?: { x: number; lab: string }[]; sinn?: boolean; namen?: [string, string]; von?: number; bis?: number; ohneA?: boolean; ohneB?: boolean; mitte?: { x: number; lab: string };
}
/** Ersatzbild: x ab Lager A. Mit P kommt der Drehpunkt, mit arme die Hebelarme ab Drehpunkt, mit sinn der Drehsinn. */
export function ersatz(o: EB): S {
  const tot = Math.max(o.l, o.bis ?? 0, ...o.lasten.map((q) => q.x)), v0 = Math.min(0, o.von ?? 0, ...o.lasten.map((q) => q.x)), k = 360 / (tot - v0), X = (v: number) => 145 + (v - v0) * k;
  const y = 126, XA = X(0), XB = X(o.l), xP = o.P === 'B' ? XB : XA, arme = [...(o.arme ?? [])];
  const s = blatt(y + 100 + arme.length * 38, 'Ersatzbild des Trägers');
  line(s, X(v0) - 10, y, X(tot) + 10, y, { 'stroke-width': 3 });
  // Beschriftung der Lasten: rechts, sonst links, sonst über dem Pfeil
  const belegt: [number, number, number][] = o.lasten.map((q) => [X(q.x) - 5, X(q.x) + 5, 0]);
  o.lasten.forEach((q, i) => {
    const x = X(q.x), w = breite(q.lab);
    const frei = (a: number, b: number, reihe: number) => a > 4 && b < 636 && !belegt.some(([c, d, r], j) => r === reihe && j !== i && a < d + 4 && b > c - 4);
    let lx = x + 8, ly = y - 46, an = 'start', reihe = 0;
    if (frei(x + 8, x + 8 + w, 0)) belegt.push([x + 8, x + 8 + w, 0]);
    else if (frei(x - 8 - w, x - 8, 0)) { lx = x - 8; an = 'end'; belegt.push([x - 8 - w, x - 8, 0]); }
    else { reihe = frei(x - w / 2, x + w / 2, 1) ? 1 : 2; lx = x; ly = y - 74 - reihe * 24; an = 'middle'; belegt.push([x - w / 2, x + w / 2, reihe]); }
    kraft(s, x, y - 66, x, y - 4, q.lab, lx, ly, { 'text-anchor': an, 'font-size': 17 });
    if (o.sinn && o.P && Math.abs(x - xP) > 1) sinnPfeil(s, x, y - 82, x > xP);
  });
  if (o.ohneA) { /* Lager A fehlt absichtlich */ } else if (o.Aunten) kraft(s, XA, y + 4, XA, y + 68, o.A, XA - 12, y + 60, { 'text-anchor': 'end' });
  else kraft(s, XA, y + 70, XA, y + 4, o.A, XA - 12, y + 60, { 'text-anchor': 'end' });
  // Lange Beschriftung am rechten Rand: unter den Pfeil
  if (!o.ohneB) { if (!arme.length && XB + 12 + breite(o.B) > 632) kraft(s, XB, y + 70, XB, y + 4, o.B, XB, y + 92, { 'text-anchor': 'middle' }); else kraft(s, XB, y + 70, XB, y + 4, o.B, XB + 12, y + 60); }
  if (o.mitte) { kraft(s, X(o.mitte.x), y + 70, X(o.mitte.x), y + 4, o.mitte.lab, X(o.mitte.x) + 12, y + 60); txt(s, X(o.mitte.x), y - 10, 'A', { 'font-weight': 600, 'text-anchor': 'middle', 'font-size': 18 }); }
  const [nA, nB] = o.namen ?? ['A', 'B'];
  txt(s, XA - 14, y - 10, nA, { 'font-weight': 600, 'text-anchor': 'end' });
  txt(s, XB + 14, y + 24, nB, { 'font-weight': 600 });
  if (o.P) {
    s.append(el('circle', { cx: xP, cy: y, r: 11, fill: 'none', stroke: C.M, 'stroke-width': 3 }));
    if (o.P === 'A') txt(s, xP - 17, y + 24, 'Drehpunkt', { fill: C.M, 'text-anchor': 'end' });
    else txt(s, xP + 34, y + 24, 'Drehpunkt', { fill: C.M });
    if (o.sinn && !o.ohneB) o.P === 'A' ? sinnPfeil(s, XB - 22, y + 46, false) : sinnPfeil(s, XA + 22, y + 46, !o.Aunten);
  }
  arme.sort((a, b) => Math.abs(X(a.x) - xP) - Math.abs(X(b.x) - xP)).forEach((a, i) => {
    const [u, v] = [X(a.x), xP].sort((c, d) => c - d);
    massH(s, u, v, y + 108 + i * 38, '', y + 6);
    // Kurzer Hebelarm: Zahl neben der Masslinie, sonst mittig darüber
    if (v - u < breite(a.lab) - 6) txt(s, v + 10, y + 113 + i * 38, a.lab, { fill: C.L, ...HOF });
    else txt(s, (u + v) / 2, y + 102 + i * 38, a.lab, { fill: C.L, 'text-anchor': 'middle', ...HOF });
  });
  for (const t of Array.from(s.querySelectorAll('text'))) { for (const [a, v] of Object.entries(HOF)) t.setAttribute(a, String(v)); s.append(t); }
  return gross(s, 17);
}

// ---------- Träger mit einer oder mehreren Lasten ----------
export interface Last { n: string; F: number; x: number; arm: string }
export interface Tr {
  l: number; lN?: string; u: string; ul: string; P: 'A' | 'B'; lasten: Last[]; d?: number;
  AN?: string; BN?: string; namen?: [string, string]; dx?: number; von?: number; bis?: number;
}
export interface TrTexte {
  geg: string; ges: string; start: Bild;
  /** eigener Satz: vom Bauteil zum Ersatzbild */
  frei: string;
  /** eigener Satz: warum dieser Drehpunkt */
  dreh: string;
  /** eigener Satz zu den Hebelarmen oder zum Drehsinn (statt der Aufzählung) */
  arme?: string;
  /** Bild mit den Massen der Aufgabe, vor dem Ersatzbild */
  lesen?: [string, Bild];
  /** eigener Schluss-Schritt (Vorstellung) nach der Kontrolle */
  schluss?: [string, Bild?];
  extra?: Partial<ErklTexte>;
  /** weitere Teilfragen folgen: ohne eigenes Freimachen-Bild und ohne Kontrolle mit dem anderen Drehpunkt */
  kurz?: boolean;
}

/** Trägerrechnung mit Drehpunkt P: erste Lagerkraft aus ΣM↻ = ΣM↺, zweite aus ↑F = ↓F, Kontrolle mit dem anderen Drehpunkt. */
export function rechne(t: Tr) {
  const sum = t.lasten.reduce((a, q) => a + q.F, 0), FB = t.lasten.reduce((a, q) => a + q.F * q.x, 0) / t.l;
  return { sum, FB, FA: sum - FB };
}
export function trBild(t: Tr, o: { P?: 'A' | 'B'; arme?: boolean; sinn?: boolean; FA?: boolean; FB?: boolean; werte?: boolean } = {}): Bild {
  const { FA, FB } = rechne(t), AN = t.AN ?? 'F_A', BN = t.BN ?? 'F_B', z = (x: number) => `${fmt(Math.abs(x), t.d)} ${t.u}`;
  const xP = o.P === 'B' ? t.l : 0, geg = o.P === t.P;
  return () => ersatz({
    l: t.l, namen: t.namen, von: t.von, bis: t.bis, Aunten: FA < 0, P: o.P, sinn: o.sinn,
    A: o.FA ? `${AN} = ${z(FA)}` : AN, B: o.FB ? `${BN} = ${z(FB)}` : BN,
    lasten: t.lasten.map((q) => ({ x: q.x, lab: o.werte === false ? q.n : `${q.n} = ${fmt(q.F)} ${t.u}` })),
    arme: o.arme ? [...t.lasten.map((q) => ({ x: q.x, lab: `${geg ? `${q.arm} = ` : ''}${fmt(Math.abs(q.x - xP), t.dx)} ${t.ul}` })), { x: t.P === 'A' === geg ? t.l : 0, lab: `${t.lN ?? 'l'} = ${fmt(t.l)} ${t.ul}` }] : undefined,
  });
}
const plus = (a: string[]) => a.join(' + ');

export function traegerErkl(t: Tr, x: TrTexte): ErklEigen {
  const { sum, FB, FA } = rechne(t), z = (v: number) => fmt(v, t.d), zl = (v: number) => fmt(v, t.dx), lN = t.lN ?? 'l', um = `${t.u}·${t.ul}`;
  const xP = t.P === 'B' ? t.l : 0, NA = t.AN ?? 'F_A', NB = t.BN ?? 'F_B';
  const [N1, W1, N2, W2] = t.P === 'A' ? [NB, FB, NA, FA] : [NA, FA, NB, FB]; // N1 = gesucht aus den Momenten
  // Lasten, die gegen N1 drehen (pro), und solche, die mit N1 drehen (mit)
  const pro = t.lasten.filter((q) => (t.P === 'A' ? q.x > 0 : q.x < t.l)), mit = t.lasten.filter((q) => !pro.includes(q));
  const arm = (q: Last) => Math.abs(q.x - xP), M = (q: Last) => q.F * arm(q);
  const sN1 = t.P === 'A' ? '↺' : '↻', sPro = t.P === 'A' ? '↻' : '↺';
  const prod = (q: Last) => `${f(q.n)} · ${L(q.arm)}`, summeM = pro.reduce((a, q) => a + M(q), 0) - mit.reduce((a, q) => a + M(q), 0);
  const einzel = pro.length === 1 && !mit.length;
  const ansatz = `${plus([`${f(N1)} · ${L(lN)}`, ...mit.map(prod)])} = ${plus(pro.map(prod))}`;
  const zaehlerN = `${plus(pro.map((q) => `${q.n} · ${q.arm}`))}${mit.map((q) => ` − ${q.n} · ${q.arm}`).join('')}`;
  const P1 = trBild(t, { P: t.P }), P2 = trBild(t, { P: t.P, arme: true, sinn: true });
  const R1 = trBild(t, { P: t.P, arme: true, FA: t.P === 'B', FB: t.P === 'A' }), R2 = trBild(t, { FA: true, FB: true });
  const s: [string, Bild?][] = [[gegGes(x.geg, x.ges), x.start]];
  if (x.lesen) s.push(x.lesen);
  if (x.kurz) s.push([`${x.frei} ${x.dreh}`, P1]);
  else s.push([x.frei, trBild(t)], [x.dreh, P1]);
  s.push([x.arme ?? `Miss jeden ${L('Hebelarm')} ab ${(t.namen ?? ['A', 'B'])[t.P === 'A' ? 0 : 1]}: ${L([...t.lasten.map((q) => `${q.arm} = ${zl(arm(q))} ${t.ul}`), `${lN} = ${fmt(t.l)} ${t.ul}`].join(', '))}. ${pro.map((q) => f(q.n)).join(' und ')} ${pro.length > 1 ? 'drehen' : 'dreht'} ${m(sPro)}. ${[f(N1), ...mit.map((q) => f(q.n))].join(' und ')} ${mit.length ? 'drehen' : 'dreht'} ${m(sN1)}.`, P2]);
  s.push([`Ansatz ΣM↻ = ΣM↺: ${eq(ansatz)}. ${mit.length ? `Das Moment von ${mit[0].n} auf die andere Seite bringen (minus). Dann` : 'Jetzt'} beide Seiten durch ${L(lN)} teilen.`,
    mitZeilen(P2, einzel ? [`${N1} = ${zaehlerN} : ${lN}`] : [`${N1} = (${zaehlerN}) : ${lN}`])]);
  if (einzel) {
    const q = pro[0];
    s.push([`Einsetzen: ${eq(`${f(N1)} = ${f(`${fmt(q.F)} ${t.u}`)} · ${L(`${zl(arm(q))} ${t.ul}`)} : ${L(`${fmt(t.l)} ${t.ul}`)}`)}. ${t.ul} kürzt sich weg. Resultat: ${eq(f(`${N1} = ${z(W1)} ${t.u}`))}`, mitZeilen(R1, [`${N1} = ${fmt(q.F)} ${t.u} · ${zl(arm(q))} ${t.ul} : ${fmt(t.l)} ${t.ul}`, `${N1} = ${z(W1)} ${t.u}`], { resultat: true })]);
  } else {
    const alle = [...pro, ...mit];
    s.push([`Zuerst jedes ${m('Moment')} einzeln: ${alle.map((q) => eq(`${f(`${fmt(q.F)} ${t.u}`)} · ${L(`${zl(arm(q))} ${t.ul}`)} = ${m(`${fmt(M(q))} ${um}`)}`)).join(' und ')}.`,
      mitZeilen(P2, alle.length > 3 ? [] : alle.map((q) => `${q.n} · ${q.arm} = ${fmt(M(q))} ${um}`))]);
    s.push([`Einsetzen: ${eq(`${f(N1)} = (${pro.map((q) => m(fmt(M(q)))).join(' + ')}${mit.map((q) => ` − ${m(fmt(M(q)))}`).join('')}) ${um} : ${L(`${fmt(t.l)} ${t.ul}`)} = ${f(`${z(W1)} ${t.u}`)}`)}. ${t.ul} kürzt sich weg.`,
      mitZeilen(R1, [`${N1} = ${fmt(summeM)} ${um} : ${fmt(t.l)} ${t.ul}`, `${N1} = ${z(W1)} ${t.u}`], { resultat: true })]);
  }
  const lasten = t.lasten.map((q) => `${fmt(q.F)} ${t.u}`);
  if (W2 >= 0) s.push([`Jetzt ↑F = ↓F: Beide Lager zusammen tragen ${t.lasten.length > 1 ? 'alle Lasten' : 'die ganze Last'}. ${eq(`${f(N2)} = ${plus(lasten)} − ${z(W1)} ${t.u} = ${f(`${z(W2)} ${t.u}`)}`)}`, mitZeilen(R2, [`${N2} = ${fmt(sum)} ${t.u} − ${z(W1)} ${t.u}`, `${N2} = ${z(W2)} ${t.u}`], { resultat: true })]);
  else s.push([`Jetzt ↑F = ↓F: Nach oben wirkt nur ${f(N1)}. Nach unten wirken die Last und ${f(N2)}. ${eq(`${f(N2)} = ${z(W1)} ${t.u} − ${plus(lasten)} = ${f(`${z(-W2)} ${t.u}`)}`)}, nach unten.`, mitZeilen(R2, [`${N2} = ${z(W1)} ${t.u} − ${fmt(sum)} ${t.u}`, `${N2} = ${z(-W2)} ${t.u} (nach unten)`], { resultat: true })]);
  if (!x.kurz) s.push(kontrolle(t));
  if (x.schluss) s.push([x.schluss[0], x.schluss[1] ?? R2]);
  return E(s, x.extra);
}

/** Kontrolle: gleiche Rechnung mit dem Drehpunkt im anderen Lager, mit den gerundeten Resultaten. */
export function kontrolle(t: Tr): [string, Bild] {
  const { FB, FA } = rechne(t), Q = t.P === 'A' ? 'B' : 'A', W = Math.abs(parseZahl(fmt(Q === 'B' ? FA : FB, t.d))), N = Q === 'B' ? t.AN ?? 'F_A' : t.BN ?? 'F_B';
  const xQ = Q === 'B' ? t.l : 0, um = `${t.u}·${t.ul}`, zl = (v: number) => fmt(v, t.dx);
  const teil: { cw: boolean; n: string; F: number; a: number }[] = [
    { cw: Q === 'B' ? FA > 0 : false, n: N, F: W, a: t.l },
    ...t.lasten.map((q) => ({ cw: q.x > xQ, n: q.n, F: q.F, a: Math.abs(q.x - xQ) })),
  ];
  const seite = (cw: boolean) => teil.filter((q) => q.cw === cw), sum = (cw: boolean) => seite(cw).reduce((a, q) => a + q.F * q.a, 0);
  const re = fmt(sum(true)), li = fmt(sum(false));
  const zeile = (cw: boolean) => `ΣM${cw ? '↻' : '↺'} = ${seite(cw).map((q) => `${fmt(q.F, q.n === N ? t.d : undefined)} · ${zl(q.a)}`).join(' + ')}`;
  return [`Kontrolle mit Drehpunkt ${(t.namen ?? ['A', 'B'])[Q === 'A' ? 0 : 1]}: ${eq(`${zeile(true)} = ${m(`${re} ${um}`)}`)}, ${eq(`${zeile(false)} = ${m(`${li} ${um}`)}`)}. ${re === li ? 'Beide sind gleich. Die Rechnung stimmt.' : 'Fast gleich, der Rest ist nur Rundung. Die Rechnung stimmt.'}`,
    mitZeilen(trBild(t, { P: Q, arme: true, sinn: true, FA: true, FB: true }), [`ΣM↻ = ${re} ${um}`, `ΣM↺ = ${li} ${um}`])];
}

// ---------- Eine Lagerstelle: Krafteck ----------
/** Rechtwinkliges Krafteck ab A: waagrechte Kraft nach rechts, dann senkrechte. st: 1 = waagrecht, 2 = + senkrecht, 3 = + Diagonale. */
export function eck(o: { x: number; y: number; hoch?: boolean; X: string; Y: string; R?: string; al?: string; st?: number; punkt?: string; links?: boolean }): S {
  const s = blatt(330, 'Krafteck am Lager'), k = Math.min(250 / o.x, 220 / o.y), st = o.st ?? 3, h = o.hoch ? -1 : 1, q = o.links ? -1 : 1, [vor, nach] = o.links ? ['start', 'end'] : ['end', 'start'];
  const ax = o.links ? 430 : 210, ay = o.hoch ? 280 : 50, ex = ax + q * o.x * k, ey = ay + h * o.y * k;
  s.append(el('circle', { cx: ax, cy: ay, r: 6, fill: C.STAHL, stroke: C.STAHLRAND }));
  txt(s, ax - q * 14, ay - h * 10 + 5, o.punkt ?? 'A', { 'font-weight': 600, 'text-anchor': vor });
  kraft(s, ax, ay, ex, ay, o.X, (ax + ex) / 2, ay - h * 14 + (o.hoch ? 12 : 0), { 'text-anchor': 'middle', 'font-size': 17 });
  if (st >= 2) {
    kraft(s, ex, ay, ex, ey, o.Y, ex + q * 12, (ay + ey) / 2 + 5, { 'font-size': 17, 'text-anchor': nach });
    const e = Math.min(14, o.x * k * 0.4, o.y * k * 0.4);
    s.append(el('path', { d: `M${ex - q * e},${ay} V${ay + h * e} H${ex}`, fill: 'none', stroke: C.GRAU, 'stroke-width': 1.5 }));
  }
  if (st >= 3) {
    resultierende(s, ax, ay, ex, ey, o.R, (ax + ex) / 2 - q * 16, (ay + ey) / 2 + h * 14);
    if (o.R) { s.lastElementChild!.setAttribute('text-anchor', vor); s.lastElementChild!.setAttribute('font-size', '17'); }
    if (o.al) {
      const a = Math.atan2(o.y, o.x), r = Math.min(46, o.x * k * 0.6);
      s.append(el('path', { d: `M${ax + q * r},${ay} A${r},${r} 0 0 ${!!o.hoch === !o.links ? 0 : 1} ${ax + q * r * Math.cos(a)},${ay + h * r * Math.sin(a)}`, fill: 'none', stroke: C.M, 'stroke-width': 2 }));
      txt(s, ax - q * 14, ay + h * 22 + 5, o.al, { fill: C.M, 'text-anchor': vor, 'font-size': 17 });
    }
  }
  return gross(s, 17);
}

/** Lager A mit den zwei Kräften am Bauteil (waagrecht nach links, senkrecht) und den Teilkräften des Lagers dagegen.
 *  hoch = das Lager hält nach oben (die Last F_y zeigt nach unten). st: 1 = nur Lasten, 2 = + F_Ax, 3 = + F_Ay. */
export function knoten(o: { X: string; Y: string; hoch?: boolean; AX?: string; AY?: string; st?: number }): S {
  const s = blatt(300, 'Kräfte am Lager A'), x = 310, y = 150, st = o.st ?? 3, h = o.hoch ? 1 : -1; // h: Richtung der Last
  kraft(s, x - 16, y, x - 110, y, o.X, x - 118, y + 6, { 'text-anchor': 'end', 'font-size': 17 });
  kraft(s, x, y + h * 16, x, y + h * 104, o.Y, x + 12, y + h * 84 + 5, { 'font-size': 17 });
  if (st >= 2) kraft(s, x + 16, y, x + 110, y, o.AX ?? 'F_Ax', x + 118, y + 6, { 'font-size': 17 });
  if (st >= 3) kraft(s, x, y - h * 16, x, y - h * 104, o.AY ?? 'F_Ay', x + 12, y - h * 84 + 5, { 'font-size': 17 });
  s.append(el('circle', { cx: x, cy: y, r: 14, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }), el('circle', { cx: x, cy: y, r: 3, fill: C.INK }));
  txt(s, x - 20, y - 18, 'A', { 'font-weight': 600, 'text-anchor': 'end' });
  return gross(s, 17);
}

/** Wippe: So kippt der Träger um B, wenn Lager A ihn nicht hält. */
export function wippe(o: { l: number; c: number; F: string }): S {
  const s = blatt(270, 'Träger kippt ohne Lager A um B'), k = 380 / (o.l + o.c), xB = 110 + o.l * k, y = 130, w = 0.16;
  const P = (d: number): [number, number] => [xB + d * k * Math.cos(w), y + d * k * Math.sin(w)];
  const [ax, ay] = P(-o.l), [ex, ey] = P(o.c);
  line(s, 100, y, 500, y, { stroke: C.GRAU, 'stroke-dasharray': '6 5' });
  line(s, ax, ay, ex, ey, { 'stroke-width': 4 });
  s.append(el('polygon', { points: `${xB},${y + 4} ${xB - 20},${y + 48} ${xB + 20},${y + 48}`, fill: C.GESTELL, stroke: '#555', 'stroke-width': 2 }));
  s.append(el('circle', { cx: xB, cy: y, r: 11, fill: 'none', stroke: C.M, 'stroke-width': 3 }));
  txt(s, xB, y + 70, 'B = Drehpunkt', { fill: C.M, 'text-anchor': 'middle' });
  kraft(s, ex, ey - 66, ex, ey - 4, o.F, ex + 9, ey - 44, { 'font-size': 17 });
  sinnPfeil(s, xB, y - 34, true, 13);
  txt(s, ax - 8, ay - 12, 'A hebt ab', { 'font-weight': 600, fill: C.M, 'text-anchor': 'middle' });
  return gross(s, 17);
}

/** Seiltrommel von der Seite: Seil aussen am Umfang, Hebelarm = Radius. */
export function trommel(o: { F: string; r: string; M?: string; seil?: boolean }): S {
  const s = blatt(300, 'Rad von der Seite: Hebelarm ist der Radius'), x = 300, y = 120, r = 82;
  s.append(el('circle', { cx: x, cy: y, r, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2.5 }), el('circle', { cx: x, cy: y, r: 14, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 2 }));
  const y0 = o.seil === false ? y + 4 : y + 90;
  if (o.seil !== false) line(s, x + r, y, x + r, y0, { 'stroke-width': 4, stroke: '#666' });
  kraft(s, x + r, y0, x + r, y0 + 70, o.F, x + r + 12, y0 + 50, { 'font-size': 17 });
  line(s, x, y, x + r, y, { stroke: C.L, 'stroke-width': 4 });
  txt(s, x + r + 14, y + 6, o.r, { fill: C.L, 'font-size': 17 });
  s.append(el('circle', { cx: x, cy: y, r: 6, fill: C.M }));
  if (o.M) { sinnPfeil(s, x, y, false, 46); txt(s, x - r - 14, y + 6, o.M, { fill: C.M, 'text-anchor': 'end', 'font-size': 17 }); }
  return gross(s, 17);
}
