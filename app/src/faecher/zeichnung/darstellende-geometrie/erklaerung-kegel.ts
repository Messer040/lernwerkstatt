// Bild-Erklärung zu Kap. 15.6–15.9 Kegel (dg12–dg15): Kurve erkennen, abwickeln, Durchdringung mit Hilfsschnitt.
import { C, line, mittellinie } from '../../../core/draw/svg';
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { bild, bogen, schraffur, strich, zahl } from '../bemassung/erklaerung-bilder';
import { linie } from '../grundlagen/bilder';
import { RK, durchdringung, ebene, hoeheVon, kegelschnitte, rKegel, stumpf, trichter, wahreFlaeche, xPunkt, yRohr, zuschnitt, type Kurve, type Schnitt, type Stumpf, type Stutzen } from './bilder15b';
import { GOLD, HELL, dick, dreieck, flaeche, lot, mm, name, oval, pkt, zug, type Pt } from './erklaerung-bilder';

const gr = (x: number) => `${fmt(x, Math.abs(x - Math.round(x)) < 1e-6 ? 0 : 1)}°`;
/** Ein Kegel gross: links V mit Schnittebene, rechts die Schnittfläche rechtwinklig angeschaut. */
export const kegelGross = (c: Schnitt, basis: number): Bild => () => {
  const k = 1.55, h = hoeheVon(basis), yB = 40 + h * k, cx = 170, xf = 480, P = (u: number, v: number): Pt => [cx + u * k, yB - v * k];
  return bild(yB + 46, 'Kegel mit Schnittebene und wahrer Schnittfläche', (s) => {
    const f = wahreFlaeche(c, basis), a = f[0], b = f[f.length - 1], w = (c.w * Math.PI) / 180, q: Pt = [Math.cos(w), Math.sin(w)], u = c.art === 'ellipse' ? 34 : 18;
    flaeche(s, [P(-RK, 0), P(0, h), P(RK, 0)]); mittellinie(s, cx, yB + 12, cx, 24);
    if (c.art === 'parabel') dick(s, P(-RK, 0), P(0, h), C.M, 5);
    bogen(s, ...P(RK, 0), 34, 180, 180 - basis); zahl(s, cx + RK * k + 6, yB - 40, `${basis}°`, { 'text-anchor': 'start' });
    dick(s, P(a.u - u * q[0], a.v - (c.art === 'ellipse' || c.art === 'kreis' ? u * q[1] : 0)), P(b.u + 18 * q[0], b.v + 18 * q[1]), GOLD, 6);
    if (c.art === 'ellipse') { const e = P(a.u - u * q[0], a.v - u * q[1]); line(s, e[0], e[1], e[0] + 52, e[1]); bogen(s, e[0], e[1], 40, 0, c.w); zahl(s, e[0] - 4, e[1] - 26, `${c.w}°`); }
    else if (c.art === 'kreis') zahl(s, cx - 88, P(0, ebene(c, basis).v0)[1] - 14, '0°');
    else { const e = P(a.u, 0); bogen(s, e[0], e[1], 34, 0, c.w); zahl(s, e[0] + 38, e[1] - 12, `${c.w}°`, { 'text-anchor': 'start' }); }
    const L = b.t * k, y0 = (yB + 40) / 2 + L / 2;
    flaeche(s, [...f.map((p): Pt => [xf - p.b * k, y0 - p.t * k]), ...[...f].reverse().map((p): Pt => [xf + p.b * k, y0 - p.t * k])], { fill: schraffur(s, 45) });
    mittellinie(s, xf, y0 + 12, xf, y0 - L - 12);
  })();
};
const KURVEN: Record<Kurve, (c: Schnitt, b: number) => string> = {
  kreis: () => 'Die Ebene liegt flach, also rechtwinklig zur Achse. Rundum ist der Kegel hier gleich weit von der Achse weg. Das gibt einen <b>Kreis</b>.',
  ellipse: (c, b) => `Die Ebene ist mit ${c.w}° flacher als die Mantellinie (${b}°). Sie geht links hinein und rechts wieder hinaus. Die Kurve ist geschlossen: eine <b>Ellipse</b>.`,
  parabel: (c, b) => `Ebene ${c.w}°, Mantellinie ${b}°: gleich steil. Die Ebene läuft parallel zur grünen Mantellinie. Sie trifft diese Seite nie. Das gibt eine <b>Parabel</b>.`,
  hyperbel: (c, b) => `Die Ebene ist mit ${c.w}° steiler als die Mantellinie (${b}°). Sie geht neben der Spitze vorbei. Unten bleibt die Kurve offen: eine <b>Hyperbel</b>.`,
  dreieck: () => 'Hier zählt zuerst die Spitze: Die Ebene geht genau durch sie. Dann schneidet sie den Mantel in zwei geraden Linien. Das gibt ein <b>Dreieck</b>.',
};
/** Kegelstumpf mit gedachter Spitze: kleines oder grosses Dreieck gelb. */
const spitze = (p: Stumpf, gross: boolean, H = 'H = ?'): Bild => () => {
  const q = stumpf(p), k = Math.min(300 / q.H, 300 / p.D), cx = 300, y = 40 + q.H * k, R = (p.D / 2) * k, r = (p.d / 2) * k, yo = y - p.h * k;
  return bild(y + 50, 'Kegelstumpf bis zur Spitze S verlängert', (s) => {
    flaeche(s, [[cx - R, y], [cx - r, yo], [cx + r, yo], [cx + R, y]]);
    flaeche(s, gross ? [[cx, y], [cx + R, y], [cx, y - q.H * k]] : [[cx + r, y], [cx + R, y], [cx + r, yo]], { fill: HELL, stroke: GOLD, 'stroke-width': 3 });
    for (const v of [-1, 1]) linie(s, '05.1', cx + v * r, yo, cx, y - q.H * k, { punktMin: 2 });
    mittellinie(s, cx, y + 12, cx, y - q.H * k - 12); name(s, cx + 16, y - q.H * k - 4, 'S', { 'text-anchor': 'start' });
    zahl(s, gross ? cx + R / 2 : cx + (r + R) / 2, y + 30, gross ? `D : 2 = ${fmt(p.D / 2)}` : `(D − d) : 2 = ${fmt((p.D - p.d) / 2)}`, { 'text-anchor': gross ? 'middle' : 'start' });
    if (gross) { lot(s, [cx + 2, y - q.H * k * 0.72], [490, y - q.H * k * 0.72]); zahl(s, 498, y - q.H * k * 0.72 + 7, H, { 'text-anchor': 'start' }); }
    else { lot(s, [cx + r + 2, y - p.h * k * 0.6], [490, y - p.h * k * 0.6]); zahl(s, 498, y - p.h * k * 0.6 + 7, `h = ${p.h}`, { 'text-anchor': 'start' }); }
  })();
};
/** Hilfsschnitt von oben: Trichter = Kreis, Rohr = Rechteck. n = 1 Formen, 2 mit Dreieck. */
const vonOben = (p: Stutzen, z: number, n: 1 | 2): Bild => bild(290, 'Hilfsschnitt von oben', (s) => {
  const r = rKegel(p, z), k = 110 / r, y = yRohr(p, z) * k, x = xPunkt(p, z) * k, cx = 380, cy = 140, xl = cx - 110 - 120;
  oval(s, cx, cy, 110, 110, 0, { fill: '#eef2f7' });
  flaeche(s, [[cx - x, cy - y], [xl, cy - y], [xl, cy + y], [cx - x, cy + y]], { fill: '#fff3c4' });
  mittellinie(s, xl - 12, cy, cx + 122, cy); mittellinie(s, cx, cy - 122, cx, cy + 122);
  if (n === 2) { dick(s, [cx, cy], [cx - x, cy - y], C.INK, 3); dick(s, [cx, cy], [cx - x, cy], C.L, 4); dick(s, [cx - x, cy], [cx - x, cy - y], C.M, 4); }
  pkt(s, [cx - x, cy - y]); pkt(s, [cx - x, cy + y]);
  if (n === 1) { zahl(s, xl + 40, cy - y - 14, 'Rohr'); zahl(s, cx + 90, 32, 'Trichter', { 'text-anchor': 'start' }); }
});

export const KEGEL_SCHRITTE: SchrittMap = {
  dg12: (p: { basis: number; cs: Schnitt[] }) => E([
    [`Frage zuerst: Geht die Ebene durch die Spitze? Wenn nicht, vergleichst du zwei Winkel: den der Ebene und den der Mantellinie (${p.basis}°).`, () => kegelschnitte(p.cs, p.basis)],
    ...p.cs.map((c, i): [string, Bild] => [`Kegel ${'ABC'[i]}: ${KURVEN[c.art](c, p.basis)}`, kegelGross(c, p.basis)]),
    ['Kontrolle: Parabel und Hyperbel sehen fast gleich aus. Entscheide darum nie nach dem Aussehen, sondern mit den Winkeln: gleich steil oder steiler.', () => kegelschnitte(p.cs, p.basis, { loes: true })],
  ]),
  dg13: (p: Stumpf) => {
    const q = stumpf(p), b: Bild = () => trichter(p, { Ra: 'R_a = ?', Ri: 'R_i = ?', a: 'α = ?' }), T = (a: 0 | 1 | 2 | 3): Bild => () => trichter(p, { Ra: `R_a = ${a > 0 ? fmt(q.Ra, 1) : '?'}`, Ri: `R_i = ${a > 1 ? fmt(q.Ri, 1) : '?'}`, a: a > 2 ? gr(q.a) : 'α = ?' }), U = Math.PI * p.D;
    return E([
      [gegGes(`unten ${l(`⌀${p.D}`)}, oben ${l(`⌀${p.d}`)}, Höhe ${l(`${p.h} mm`)}`, 'R_a, R_i und α vom Zuschnitt'), b],
      ['Verlängere die schrägen Kanten bis zur Spitze S. Um S drehst du später den Zirkel. Das kleine gelbe Dreieck kennst du schon.', spitze(p, false)],
      [`Das grosse Dreieck bis S hat die gleiche Form. Also gilt H : h = D : (D − d). ${eq(`H = ${p.h} mm · ${p.D} mm : (${p.D} mm − ${p.d} mm) = ${mm(q.H)}`)}`, mitZeilen(spitze(p, true, `H = ${fmt(q.H, 1)}`), [`H = ${p.h} mm · ${p.D} : (${p.D} − ${p.d}) = ${mm(q.H)}`])],
      [`a) R_a ist die ganze schräge Kante, von S bis zum unteren Rand. ${eq(`R_a = √(${fmt(q.H, 1)}² + ${fmt(p.D / 2)}²) = <b>${mm(q.Ra)}</b>`)}`, mitZeilen(dreieck(p.D / 2, q.H, [`D : 2 = ${fmt(p.D / 2)}`, `H = ${fmt(q.H, 1)}`, `R_a = ${fmt(q.Ra, 1)}`], { neu: 2 }), [`R_a = √(${fmt(q.H, 1)}² + ${fmt(p.D / 2)}²) = ${mm(q.Ra)}`], { resultat: true })],
      [`b) R_i geht nur bis zum oberen Rand. Er ist im gleichen Verhältnis kleiner wie d zu D. ${eq(`R_i = ${mm(q.Ra)} · ${p.d} : ${p.D} = <b>${mm(q.Ri)}</b>`)}`, mitZeilen(T(2), [`R_i = ${mm(q.Ra)} · ${p.d} : ${p.D} = ${mm(q.Ri)}`], { resultat: true })],
      ['c) Rolle das Blech zusammen: Der äussere Bogen wird zum unteren Rand. Er ist also so lang wie der Umfang mit D. Ein ganzer Kreis mit R_a wäre länger.', T(1)],
      [`c) Der Anteil am ganzen Kreis ist D : 2 zu R_a. ${eq(`α = 360° · ${fmt(p.D / 2)} mm : ${mm(q.Ra)} = <b>${gr(q.a)}</b>`)}`, mitZeilen(T(3), [`α = 360° · ${fmt(p.D / 2)} mm : ${mm(q.Ra)} = ${gr(q.a)}`], { resultat: true })],
      [`Kontrolle oben: innerer Bogen ${eq(`2 · π · ${mm(q.Ri)} · ${gr(q.a)} : 360° = ${mm((2 * Math.PI * q.Ri * q.a) / 360)}`)}. Umfang oben ${eq(`π · ${p.d} mm = ${mm(Math.PI * p.d)}`)}. Gleich lang, passt. Unten sind es ${mm(U)}.`, T(3)],
    ]);
  },
  dg14: (p: { k: { d: number; h: number; hs: number }; f: 'h' | 'd' }) => {
    const { d, h, hs } = p.k, r = d / 2, a = (360 * r) / hs, af = p.f === 'h' ? (360 * r) / h : (360 * d) / hs, df = (2 * af * hs) / 360, b: Bild = () => zuschnitt(p.k, a, af);
    return E([
      [gegGes(`Kegel ${l(`⌀${d}`)}, Höhe ${l(`${h} mm`)}, Ninos Winkel ${gr(af)}`, 'Fehler, richtiger Winkel α, ⌀ von Ninos Kegel'), b],
      [`Prüfe Zeile 1. h_s ist die schräge Seite über Radius und Höhe. ${eq(`√(${h}² + ${r}²) = ${hs} mm`)}. Zeile 1 stimmt.`, mitZeilen(dreieck(r, h, [`r = ${r}`, `h = ${h}`, `h_s = ${hs}`], { neu: 2 }), [`√(${h}² + ${r}²) = ${hs} mm`])],
      ['Prüfe Zeile 2. Beim Rollen wird die gerade Kante des Blechs zur Schräge des Kegels. Der Zuschnitt hat also den Radius h_s. Der Bogen wird zum Umfang unten.', b],
      [p.f === 'h' ? `a) In der Formel steht r durch h_s. Nino teilt durch ${h} mm, das ist die Höhe. Der Fehler: <b>Zeile 2: h statt h_s eingesetzt</b>.` : `a) In der Formel steht 360° mal r. Nino nimmt ${d} mm, das ist der Durchmesser. Der Fehler: <b>Zeile 2: d statt r eingesetzt</b>.`, dreieck(r, h, [`r = ${r}`, `h = ${h}`, `h_s = ${hs}`], { neu: p.f === 'h' ? 2 : 0 })],
      [`b) ${eq(`α = 360° · ${r} mm : ${hs} mm = <b>${gr(a)}</b>`)}`, mitZeilen(() => zuschnitt(p.k, a, a), [`α = 360° · ${r} mm : ${hs} mm = ${gr(a)}`], { resultat: true })],
      [`c) Gehe jetzt rückwärts mit Ninos Winkel. Welcher Radius gehört dazu? ${eq(`r = ${gr(af)} · ${hs} mm : 360° = ${mm(df / 2, 2)}`)}`, mitZeilen(b, [`r = ${gr(af)} · ${hs} mm : 360° = ${mm(df / 2, 2)}`])],
      [`c) Gefragt ist der Durchmesser. ${eq(`d = 2 · ${mm(df / 2, 2)} = <b>${mm(df)}</b>`)}`, mitZeilen(b, [`d = 2 · ${mm(df / 2, 2)} = ${mm(df)}`], { resultat: true })],
      [`Kontrolle: ${mm(df)} ist grösser als ${d} mm. Das passt zu «zu weit». Schneide das violette Stück weg: ${eq(`${gr(af)} − ${gr(a)} = ${gr(+af.toFixed(1) - +a.toFixed(1))}`)}.`, () => zuschnitt(p.k, a, af, true)],
    ]);
  },
  dg15: ({ t }: { t: Stutzen }) => {
    const z = t.zc + t.dz, r = rKegel(t, z), y = yRohr(t, z), x = xPunkt(t, z), e = Math.abs(t.dz), b: Bild = () => durchdringung(t);
    const R = t.D / 2, m = 452 / (2 * t.D + 22), xV = 44 + (22 + R) * m, xS = xV + 2 * R * m + 66, yU = 62 + t.h * m, Y = (v: number) => yU - v * m, zu = (t.D - t.d) / 2;
    return E([
      [gegGes(`Trichter ${l(`⌀${t.D}`)} auf ${l(`⌀${t.d}`)}, Höhe ${l(`${t.h} mm`)}, Rohr ${l(`⌀${2 * t.a}`)}, Achse auf ${l(`${t.zc} mm`)}, Schnitt auf ${l(`${z} mm`)}`, 'Schnittformen, r_K, y und x'), b],
      ['Lege einen waagrechten <b>Hilfsschnitt</b> durch beide Körper. In V und SL ist er nur eine Linie. Nimm in Gedanken alles darüber weg und schau von oben.', strich(b, [xV - (R + 22) * m, Y(z), xV + r * m, Y(z)], [xS - r * m, Y(z), xS + r * m, Y(z)])],
      ['a) Der Trichter ist rund um seine Achse: ein Kreis. Das Rohr ist längs geschnitten: ein Rechteck. Also: <b>Trichter: Kreis, Rohr: Rechteck</b>. Die Ecken liegen auf beiden Körpern.', vonOben(t, z, 1)],
      [`b) Unten ist der Radius ${fmt(t.d / 2)} mm. Bis oben kommen ${fmt(zu)} mm dazu, gleichmässig mit der Höhe. ${eq(`r_K = ${fmt(t.d / 2)} mm + ${fmt(zu)} mm · ${z} : ${t.h} = <b>${mm(r)}</b>`)}`, mitZeilen(dazu(b, (s) => dick(s, [xV, Y(z)], [xV - r * m, Y(z)], GOLD, 7)), [`r_K = ${fmt(t.d / 2)} mm + ${fmt(zu)} mm · ${z} : ${t.h} = ${mm(r)}`], { resultat: true })],
      [`c) Schau in SL auf den Rohrkreis. Der Schnitt liegt ${e} mm ${t.dz > 0 ? 'über' : 'unter'} der Rohrachse. Dort ist das Rohr schmaler als in der Mitte.`, dazu(b, (s) => { dick(s, [xS, Y(z)], [xS + y * m, Y(z)], GOLD, 7); zug(s, [[xS, Y(z)], [xS, Y(t.zc)], [xS + y * m, Y(z)]], { stroke: C.L, 'stroke-width': 2.4 }); })],
      [`c) Der Rohrradius ist die schräge Seite. ${eq(`y = √(${t.a}² − ${e}²) = <b>${mm(y)}</b>`)}`, mitZeilen(dreieck(y, e, [`y = ${fmt(y, 1)}`, `e = ${e}`, `r_R = ${t.a}`], { neu: 0 }), [`y = √(${t.a}² − ${e}²) = ${mm(y)}`], { resultat: true })],
      ['d) Wieder von oben: Vom Mittelpunkt zur Ecke ist es r_K, denn sie liegt auf dem Kreis. Quer sind es y (grün). Gesucht ist x (blau).', vonOben(t, z, 2)],
      [`d) ${eq(`x = √(${fmt(r, 1)}² − ${fmt(y, 1)}²) = <b>${mm(x)}</b>`)}`, mitZeilen(dreieck(x, y, [`x = ${fmt(x, 1)}`, `y = ${fmt(y, 1)}`, `r_K = ${fmt(r, 1)}`], { neu: 0 }), [`x = √(${fmt(r, 1)}² − ${fmt(y, 1)}²) = ${mm(x)}`], { resultat: true })],
      ['Trage x in V auf dem Hilfsschnitt ab, von der Trichterachse nach links. Das ist ein Punkt der Kurve. Ganz oben und ganz unten trifft die Rohrkante auf die Trichterkante.', dazu(b, (s) => { dick(s, [xV, Y(z)], [xV - x * m, Y(z)]); for (const v of [z, t.zc + t.a, t.zc - t.a]) pkt(s, [xV - xPunkt(t, v) * m, Y(v)]); })],
      [`Mach das mit mehr Hilfsschnitten und verbinde rund. Kontrolle: x = ${mm(x)} ist kleiner als r_K = ${mm(r)}. Die Kurve liegt also näher bei der Achse als die Trichterkante.`, () => durchdringung(t, { loes: true })],
    ]);
  },
};
