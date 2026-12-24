// Bild-Erklärung «Abwechslung» (u55–u59): Schema aus dem Text, Prüfstand, Bohrspindel, Zeigerwerk, Handwinde.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, blatt, el, geschw, gross, kraft, line, massH, massV, mittellinie, txt } from '../../../core/draw/svg';
import { E, gegGes, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, m, v } from '../../../core/text';
import { fmt, parseZahl } from '../../../core/zahl';
import { tafel } from '../getriebearten/erklaerung-bilder';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';
import * as A from './bilder-abwechslung';
import { HELL, RAND, abrollen, balken, rahmen, rpm, wort, zHell } from './erklaerung-bilder';

/** «=» wenn die angezeigte Zahl genau ist, sonst «≈». */
const ge = (x: number, d?: number) => (Math.abs(x - parseZahl(fmt(x, d))) < 1e-9 ? '=' : '≈');
const PI = Math.PI, res = { resultat: true };
const wo = (id: string, p: unknown, k: number) => wort(ABWECHSLUNG, id, p, k);
const T = (s: SVGSVGElement, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': 20, ...o });
const M = { 'text-anchor': 'middle' }, FETT = { 'font-weight': 700 };

// ---------- u55: Skizze Satz für Satz ----------
type Z5 = [number, number, number, number, number];
/** Handskizze: Wellen als Striche, Räder als Rechtecke. bis = so viele Räder sind gezeichnet. neu = gelb. */
const skizze = (z: Z5, bis: number, o: { neu?: number[]; nr?: boolean; dreh?: boolean } = {}): Bild => () => {
  const [a, b, c, d, e] = z, k = 330 / (a / 2 + (a + b) / 2 + (c + d) / 2 + (d + e) / 2 + e / 2), s = blatt(400, 'Skizze von der Seite: Wellen als Striche, Räder als Rechtecke');
  const Y = [30 + (a / 2) * k]; Y.push(Y[0] + ((a + b) / 2) * k); Y.push(Y[1] + ((c + d) / 2) * k); Y.push(Y[2] + ((d + e) / 2) * k);
  const W: [number, number][] = [[90, 300], [150, 460], [330, 460], [330, 540]], wellen = [1, 2, 2, 3, 4][bis - 1];
  for (let i = 0; i < wellen; i++) {
    line(s, W[i][0], Y[i], W[i][1], Y[i], { stroke: C.INK, 'stroke-width': 3 });
    if (o.nr) { s.append(el('circle', { cx: 580, cy: Y[i], r: 16, fill: HELL, stroke: RAND, 'stroke-width': 1.6 })); T(s, 580, Y[i] + 7, String(i + 1), { ...M, ...FETT }); line(s, W[i][1] + 6, Y[i], 558, Y[i], { 'stroke-dasharray': '4 5' }); }
    if (o.dreh) T(s, 628, Y[i] + 7, i % 2 ? 'dagegen' : 'wie Motor', { 'text-anchor': 'end', ...FETT, fill: i % 2 ? C.F : C.V });
  }
  s.append(el('rect', { x: 14, y: Y[0] - 19, width: 76, height: 38, fill: '#eef1f5', stroke: C.INK, 'stroke-width': 1.6 })); T(s, 52, Y[0] + 7, 'Motor', M);
  const R: [number, number, number, number][] = [[220, 0, a, 1], [220, 1, b, -1], [390, 1, c, 1], [390, 2, d, 1], [390, 3, e, 1]];
  R.slice(0, bis).forEach(([x, w, n], i) => {
    s.append(el('rect', { x: x - 13, y: Y[w] - (n / 2) * k, width: 26, height: n * k, fill: o.neu?.includes(i) ? HELL : ['#cfe0f3', C.STAHL, '#cfe0f3', '#f3e3b4', C.STAHL][i], 'fill-opacity': 0.9, stroke: C.STAHLRAND, 'stroke-width': 1.8 }));
    line(s, x - 13, Y[w], x + 13, Y[w], { stroke: C.INK, 'stroke-width': 3 });
    T(s, x - 22, Y[w] + (i === 1 || i === 4 ? 30 : -10), String(n), { 'text-anchor': 'end', ...FETT });
  });
  return s;
};

// ---------- u56: gleiche Werte wie in abwechslung.ts ----------
const ETA = [0.82, 0.9, 0.94, 0.95], MOT = [5, 10, 20, 30];
const zeilen56 = (p: { i: number; n: number[]; x: number }) => MOT.map((M1, j) => {
  const M2 = +(M1 * p.i * (j === p.x ? 1.05 : ETA[j])).toFixed(1), n1 = p.n[j], n2 = n1 / p.i;
  return { M1, M2, n1, n2, eta: (M2 * n2) / (M1 * n1) };
});

// ---------- u57 ----------
const WS57 = [{ t: 'Baustahl', r: 420, vc: 50 }, { t: 'Baustahl', r: 550, vc: 37 }, { t: 'Vergütungsstahl', r: 700, vc: 27 }];
/** Bohrer von unten: Die Schneidenecke läuft auf dem Umfang, ihr Tempo ist v_c. */
const bohrer = (d: number, vText: string, n?: string): Bild => () => {
  const s = blatt(270, 'Spiralbohrer von vorne'), x = 230, y = 132, r = 84;
  s.append(el('circle', { cx: x, cy: y, r, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  for (const q of [1, -1]) s.append(el('path', { d: `M${x - q * 14},${y + q * 12} L${x + q * 10},${y - q * r + q * 1} A${r},${r} 0 0 1 ${x + q * 74},${y - q * 40} Q${x + q * 26},${y - q * 30} ${x + q * 14},${y - q * 12}z`, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 1.4 }));
  mittellinie(s, x - r - 12, y, x + r + 12, y); mittellinie(s, x, y - r - 12, x, y + r + 12);
  geschw(s, x + r, y + 46, x + r, y - 66);
  T(s, x + r + 16, y - 44, vText, { fill: C.V, ...FETT });
  massH(s, x - r, x + r, y + r + 34, `d = ${d}`, y);
  if (n) T(s, 420, y + 40, n, { fill: C.V, ...FETT });
  return gross(s, 20);
};

// ---------- u58 ----------
/** Zifferblatt mit Stundenzeiger bei h Uhr. runden = so viele Runden des Minutenzeigers als Text. */
const uhr = (h: number, t: string[]): Bild => () => {
  const s = blatt(270, 'Wanduhr'), x = 160, y = 135, r = 112;
  s.append(el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: C.INK, 'stroke-width': 4 }));
  for (let i = 0; i < 12; i++) { const w = (i * PI) / 6, q = i % 3 ? 98 : 90; line(s, x + q * Math.sin(w), y - q * Math.cos(w), x + 106 * Math.sin(w), y - 106 * Math.cos(w), { stroke: C.INK, 'stroke-width': i % 3 ? 2 : 4 }); }
  const w = (h * PI) / 6;
  if (h > 0 && h < 12) s.append(el('path', { d: `M${x},${y} L${x},${y - 58} A58,58 0 0 1 ${(x + 58 * Math.sin(w)).toFixed(1)},${(y - 58 * Math.cos(w)).toFixed(1)}z`, fill: HELL, opacity: 0.8 }));
  if (h === 12) s.append(el('circle', { cx: x, cy: y, r: 58, fill: HELL, opacity: 0.8 }));
  line(s, x, y, x, y - 86, { stroke: C.V, 'stroke-width': 5 });
  line(s, x, y, x + 56 * Math.sin(w) + (h === 12 ? 0 : 0), y - 56 * Math.cos(w), { stroke: C.L, 'stroke-width': 8 });
  s.append(el('circle', { cx: x, cy: y, r: 7, fill: C.INK }));
  t.forEach((q, i) => T(s, 310, 96 + i * 34, q, { ...FETT, fill: [C.INK, C.V, C.L][i] }));
  return s;
};
const zw = (z: number[]) => { const k = 270 / (z[3] / 2 + (z[0] + z[1]) / 2 + z[1] / 2 + 3), y1 = 50 + (z[3] / 2 + 1) * k; return { k, y1, y2: y1 + ((z[0] + z[1]) / 2) * k }; };

// ---------- u59 ----------
/** Trommel von vorne mit Seil und Kiste. */
const last = (o: { D: string; F?: string; kg: string; r?: string }): Bild => () => {
  const s = blatt(350, 'Trommel mit Seil und Kiste'), x = 240, y = 112, r = 76;
  s.append(el('circle', { cx: x, cy: y, r: r - 4, fill: C.HOLZ, stroke: '#8a6d1f', 'stroke-width': 2 }), el('circle', { cx: x, cy: y, r, fill: 'none', stroke: '#5b4636', 'stroke-width': 7 }), el('circle', { cx: x, cy: y, r: 13, fill: '#cfd6de', stroke: C.INK, 'stroke-width': 1.6 }));
  line(s, x + r, y, x + r, 232, { stroke: '#5b4636', 'stroke-width': 7 });
  s.append(el('rect', { x: x + r - 56, y: 232, width: 112, height: 76, fill: '#e9d3a7', stroke: '#8a6d1f', 'stroke-width': 2 })); T(s, x + r, 278, o.kg, { ...M, ...FETT });
  mittellinie(s, x, y - r - 14, x, y + r + 14); mittellinie(s, x - r - 14, y, x + r + 14, y);
  if (o.D) massV(s, y - r, y + r, x - r - 40, o.D, x);
  if (o.F) kraft(s, x + r + 74, 250, x + r + 74, 330, o.F, x + r + 86, 300, { 'font-size': 20 });
  if (o.r) { line(s, x, y, x + r, y, { stroke: '#e0a800', 'stroke-width': 7 }); T(s, x + r + 14, y - 12, o.r, { fill: C.L, ...FETT }); }
  return gross(s, 20);
};
/** Kurbel von vorne: Griffkraft im Abstand r von der Welle. */
const kurbel = (o: { r: string; F: string; M?: string }): Bild => () => {
  const s = blatt(240, 'Kurbel von vorne'), x = 150, y = 150, L = 290;
  s.append(el('rect', { x: x - 20, y: y - 15, width: L + 40, height: 30, rx: 15, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }), el('circle', { cx: x, cy: y, r: 26, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }), el('circle', { cx: x, cy: y, r: 10, fill: '#cfd6de', stroke: C.INK }), el('circle', { cx: x + L, cy: y, r: 14, fill: C.HOLZ, stroke: '#8a6d1f', 'stroke-width': 2 }));
  mittellinie(s, x, y - 40, x, y + 40);
  kraft(s, x + L, 30, x + L, y - 16, o.F, x + L + 14, 60, { 'font-size': 20 });
  massH(s, x, x + L, 214, o.r, y);
  if (o.M) T(s, x - 90, 60, o.M, { fill: C.M, ...FETT });
  return gross(s, 20);
};

export const ABWECHSLUNG_SCHRITTE: SchrittMap = {
  u55: (p: { z: Z5; n1: number }) => {
    const { z } = p, i1 = z[1] / z[0], i2 = z[4] / z[2], i = i1 * i2, S: Bild = () => A.zwischenradSchema(z, `n_1 = ${rpm(p.n1)}`, 'n_ab');
    return E([
      [gegGes(`${v(`n_1 = ${rpm(p.n1)}`)}, Räder mit ${z.join(', ')} Zähnen, alle Wellen parallel`, 'a) Anzahl Wellen, b) i_ges, c) n am Abtrieb, d) Drehsinn am Abtrieb'), skizze(z, 1)],
      [`Zeichne Satz für Satz. Das Rad mit ${z[1]} Zähnen kämmt mit dem Ritzel, also braucht es eine neue Welle. Das Rad mit ${z[2]} Zähnen sitzt auf derselben Welle, also auf demselben Strich.`, skizze(z, 3, { neu: [1, 2] })],
      [`Das Zwischenrad mit ${z[3]} Zähnen ist allein auf seiner Welle. Darunter kommt das letzte Rad mit ${z[4]} Zähnen auf der Abtriebswelle.`, skizze(z, 5, { neu: [3, 4] })],
      ['a) Zähle die Striche, nicht die Räder: Es sind 4 Wellen. Fünf Räder sind es, weil auf der zweiten Welle zwei sitzen.', skizze(z, 5, { nr: true })],
      [`b) Erste Stufe: ${eq(`i_1 = ${z[1]} : ${z[0]} = ${fmt(i1)}`)}.`, mitZeilen(zHell(S, 1, 2), [`i_1 = ${z[1]} : ${z[0]} = ${fmt(i1)}`])],
      [`Zweite Stufe: Das Zwischenrad wird getrieben und treibt selbst. Es steht oben und unten und kürzt sich weg: ${eq(`i_2 = (${z[3]} : ${z[2]}) · (${z[4]} : ${z[3]}) = ${z[4]} : ${z[2]} = ${fmt(i2)}`)}.`, mitZeilen(zHell(S, 3, 4, 5), [`i_2 = ${z[4]} : ${z[2]} = ${fmt(i2)}`])],
      [`${eq(`i_ges = ${fmt(i1)} · ${fmt(i2)} = ${fmt(i)}`)}. c) ${eq(`n_ab = ${rpm(p.n1)} : ${fmt(i)} ${ge(p.n1 / i)} ${v(rpm(p.n1 / i))}`)}.`, mitZeilen(() => A.zwischenradSchema(z, `n_1 = ${rpm(p.n1)}`, `n_ab = ${rpm(p.n1 / i)}`), [`i_ges = ${fmt(i1)} · ${fmt(i2)} = ${fmt(i)}`, `n_ab = ${fmt(p.n1)} : ${fmt(i)} ${ge(p.n1 / i)} ${rpm(p.n1 / i)}`], res)],
      [`d) Bei jedem Eingriff kehrt der Drehsinn. Hier sind es drei Eingriffe, also eine ungerade Zahl. Der Abtrieb dreht ${wo('u55', p, 3)}.`, skizze(z, 5, { dreh: true })],
      [`Kontrolle Rad für Rad: Welle 2 dreht mit ${eq(`${fmt(p.n1)} : ${fmt(i1)} ${ge(p.n1 / i1)} ${rpm(p.n1 / i1)}`)}. Mal ${z[2]}, geteilt durch ${z[4]} gibt das wieder ${rpm(p.n1 / i)}.`, zHell(() => A.zwischenradSchema(z, `n_1 = ${rpm(p.n1)}`, `n_ab = ${rpm(p.n1 / i)}`), 3, 5)],
    ], { falle: 'Das Zwischenrad in die Übersetzung nehmen. Es ändert nur den Drehsinn, nicht i.' });
  },

  u56: (p: { i: number; n: number[]; x: number }) => {
    const Z = zeilen56(p), b = p.x === 3 ? 2 : 3, q = Z[b], P1 = ((2 * PI) / 60) * q.M1 * q.n1, P2 = ((2 * PI) / 60) * q.M2 * q.n2, x = Z[p.x];
    const roh = (...g: number[]) => tafel([['Nr.', 'n_1', 'M_1', 'n_2', 'M_2'], ...Z.map((r, j) => [String(j + 1), fmt(r.n1), fmt(r.M1), fmt(r.n2, 1), fmt(r.M2, 1)])], [70, 130, 120, 140, 140], g);
    const urt = (g: number[], eta: boolean) => tafel([['Nr.', 'M_1 · i in Nm', 'M_2 in Nm', 'η'], ...Z.map((r, j) => [String(j + 1), fmt(r.M1 * p.i), fmt(r.M2, 1), j === p.x ? 'über 1' : eta ? fmt(r.eta, 2) : 'möglich'])], [70, 190, 170, 170], g);
    return E([
      [gegGes('vier Messungen mit Drehzahl und Moment am Antrieb (1) und am Abtrieb (2)', 'a) i, b) die falsche Messung, c) höchstes η, d) Verlust P_V bei dieser Messung'), roh()],
      ['n_2 ist durch die Zähnezahlen genau festgelegt. M_2 hängt auch von der Reibung ab. Darum kommt i nur aus den Drehzahlen.', tafel([['Grösse', 'hängt ab von'], ['n_2', 'nur von i'], ['M_2', 'von i und von der Reibung']], [160, 400])],
      [`a) Nimm eine beliebige Zeile: ${eq(`i = ${rpm(Z[0].n1)} : ${rpm(Z[0].n2, 1)} = ${fmt(p.i)}`)}. In jeder Zeile kommt dasselbe heraus.`, roh(1)],
      [`b) Ohne Reibung wäre ${eq('M_2 = M_1 · i')}. Das ist die Obergrenze. Bei ${wo('u56', p, 1)} ist M_2 mit ${fmt(x.M2, 1)} Nm grösser als ${eq(`${x.M1} · ${fmt(p.i)} = ${fmt(x.M1 * p.i)} Nm`)}. Das geht nicht.`, urt([p.x + 1], false)],
      [`c) Für die übrigen Zeilen: ${eq('η = M_2 : (M_1 · i)')}. Am höchsten ist Messung ${b + 1}: ${eq(`η = ${fmt(q.M2, 1)} Nm : ${fmt(q.M1 * p.i)} Nm = ${fmt(q.eta, 2)}`)}.`, urt([b + 1], true)],
      [`d) Leistung am Antrieb, mit n in 1/s: ${eq(`P_1 = ${q.M1} Nm · 2 · π · ${q.n1} : 60 s ≈ ${v(`${fmt(P1, 0)} W`)}`)}.`, mitZeilen(roh(b + 1), [`P_1 = ${q.M1} · 2 · π · ${q.n1} : 60 ≈ ${fmt(P1, 0)} W`])],
      [`Leistung am Abtrieb gleich: ${eq(`P_2 = ${fmt(q.M2, 1)} Nm · 2 · π · ${fmt(q.n2, 1)} : 60 s ≈ ${v(`${fmt(P2, 0)} W`)}`)}. Der Unterschied wird zu Wärme: ${eq(`P_V = ${fmt(P1, 0)} W − ${fmt(P2, 0)} W ≈ ${v(`${fmt(P1 - P2, 0)} W`)}`)}.`, balken('Leistung in W', [['Antrieb P_1', P1, `${fmt(P1, 0)} W`, C.V], ['Abtrieb P_2', P2, `${fmt(P2, 0)} W`, C.V], ['Verlust P_V', P1 - P2, `${fmt(P1 - P2, 0)} W`, C.F]], 2)],
      [`Kontrolle über den Wirkungsgrad: Verloren gehen ${eq(`1 − ${fmt(q.eta, 2)} = ${fmt(1 - q.eta, 2)}`)} von P_1. ${eq(`${fmt(1 - q.eta, 2)} · ${fmt(P1, 0)} W ≈ ${fmt((1 - +q.eta.toFixed(2)) * Math.round(P1), 0)} W`)}. Das passt.`, balken('Anteil von P_1', [['kommt an', q.eta, `${fmt(q.eta * 100, 0)} %`, C.V], ['Verlust', 1 - q.eta, `${fmt((1 - q.eta) * 100, 0)} %`, C.F]], 1)],
    ], { alltag: 'Bei kleiner Last ist η schlecht. Lager, Dichtungen und Öl bremsen fast immer gleich viel.' });
  },

  u57: (p: { w: number; d: number; n1: number; z1: number }) => {
    const { vc, r, t } = WS57[p.w], n = (vc * 1000) / (PI * p.d), i = p.n1 / n, zr = p.z1 * i, z2 = Math.ceil(zr), n2 = (p.n1 * p.z1) / z2, vE = (PI * p.d * n2) / 1000;
    return E([
      [gegGes(`${v(`n_1 = ${rpm(p.n1)}`)}, ${eq(`z_1 = ${p.z1}`)}, ${l(`d = ${p.d} mm`)}, ${t} mit ${eq(`R_m = ${r} N/mm²`)}, Bohrer HSS beschichtet`, 'a) v_c, b) Drehzahl der Spindel, c) i, d) z_2'), bohrer(p.d, 'v_c')],
      [`a) Tabellenbuch S. 345: zuerst die Werkstoffgruppe, dann die Zeile mit ${eq(`R_m = ${r} N/mm²`)}, dann die Spalte HSS beschichtet. Der fette Startwert ist ${v(`v_c = ${vc} m/min`)}.`, tafel([['Dein Werkstoff', 'R_m in N/mm²', 'v_c in m/min'], [t, String(r), String(vc)]], [230, 190, 170], [1])],
      ['v_c ist das Tempo der Schneidenecke, ganz aussen am Bohrer. Pro Umdrehung läuft sie einmal um den Umfang π · d. Darum bestimmen v_c und d zusammen die Drehzahl.', bohrer(p.d, `v_c = ${vc} m/min`)],
      [`b) d steht in mm, also v_c in mm/min: ${eq(`${vc} m/min = ${fmt(vc * 1000)} mm/min`)}. Dann ${eq(`n_2 = ${fmt(vc * 1000)} : (π · ${p.d}) ≈ ${v(rpm(n, 0))}`)}.`, mitZeilen(bohrer(p.d, `v_c = ${vc} m/min`), [`n_2 = ${fmt(vc * 1000)} : (π · ${p.d}) ≈ ${rpm(n, 0)}`], res)],
      [`c) Der Motor dreht schneller als die Spindel: ${eq(`i = ${rpm(p.n1)} : ${rpm(n, 0)} ≈ ${fmt(i, 2)}`)}.`, balken('Drehzahl', [['Motor', p.n1, rpm(p.n1), C.V], ['Spindel', n, rpm(n, 0), C.L]])],
      [`d) ${eq(`z_2 = ${p.z1} · ${fmt(i, 2)} ≈ ${fmt(zr, 1)}`)}. Das liegt zwischen ${z2 - 1} und ${z2} Zähnen. Mehr Zähne heisst langsamer. v_c darf nicht steigen, also aufrunden: ${z2} Zähne.`, mitZeilen(() => B.reihe({ zs: [p.z1, z2], cw: true, unten: [rpm(p.n1), `≈ ${rpm(n2, 0)}`] }), [`z_2 = ${p.z1} · ${fmt(i, 2)} ≈ ${fmt(zr, 1)}, also ${z2}`], res)],
      [`Kontrolle: Mit ${z2} Zähnen dreht die Spindel mit ${eq(`${fmt(p.n1)} · ${p.z1} : ${z2} ≈ ${rpm(n2, 0)}`)}. Das gibt ${eq(`v_c ≈ ${v(`${fmt(vE, 1)} m/min`)}`)}. Es liegt knapp unter ${vc} m/min.`, balken('Schnittgeschwindigkeit in m/min', [['Startwert', vc, String(vc), C.L], [`mit ${z2} Zähnen`, vE, fmt(vE, 1), C.V]], 1)],
    ], { falle: `Mit ${z2 - 1} Zähnen wäre v_c zu hoch. Hier ist nicht die nähere Zahl richtig, sondern die sichere.` });
  },

  u58: (p: { z: [number, number, number, number] }) => {
    const { z } = p, i1 = z[1] / z[0], i2 = 12 / i1, { k, y1, y2 } = zw(z), S: Bild = () => A.zeigerwerk(z), SF = tausche(S, [`z_4 = ${z[3]}`, 'z_4 = ?']), h = (n: number) => (n / 2 + 1) * k + 6;
    const p1: [number, number, number, number] = [174, y1 - h(z[0]), 32, y2 + h(z[1]) - y1 + h(z[0])], p2: [number, number, number, number] = [304, y1 - h(z[3]), 32, y2 + h(z[2]) - y1 + h(z[3])];
    return E([
      [gegGes(`${eq(`z_1 = ${z[0]}`)}, ${eq(`z_2 = ${z[1]}`)}, ${eq(`z_3 = ${z[2]}`)}, alle Räder mit gleichem Modul`, 'a) i vom Minuten- zum Stundenzeiger, b) i_2, c) Zähne am Stundenrad, d) Drehsinn'), uhr(0, ['12:00 Uhr', 'Minutenzeiger', 'Stundenzeiger'])],
      ['Schau auf eine Uhr. In einer Stunde macht der Minutenzeiger eine ganze Runde. Der Stundenzeiger rückt nur um eine Zahl weiter.', uhr(1, ['nach 1 Stunde:', '1 Runde', '1/12 Runde'])],
      [`a) Bis der Stundenzeiger ganz herum ist, dauert es 12 Stunden. Der Minutenzeiger macht in dieser Zeit 12 Runden: ${eq('i_ges = 12 : 1 = 12')}.`, uhr(12, ['nach 12 Stunden:', '12 Runden', '1 Runde'])],
      ['Die Skizze von der Seite: Unten liegt die Nebenwelle mit zwei Rädern. Oben steckt das Rohr mit dem Stundenrad drehbar auf der Minutenwelle.', SF],
      [`b) Die erste Stufe kennst du: ${eq(`i_1 = ${z[1]} : ${z[0]} = ${fmt(i1)}`)}. Beide Stufen zusammen geben 12, denn ${eq('i_ges = i_1 · i_2')}. Also ${eq(`i_2 = 12 : ${fmt(i1)} = ${fmt(i2)}`)}.`, mitZeilen(rahmen(SF, p1), [`i_1 = ${z[1]} : ${z[0]} = ${fmt(i1)}`, `i_2 = 12 : ${fmt(i1)} = ${fmt(i2)}`], res)],
      [`c) Das kleine Rad der Nebenwelle treibt das Stundenrad: ${eq(`z_4 = z_3 · i_2 = ${z[2]} · ${fmt(i2)} = ${z[3]}`)}.`, mitZeilen(rahmen(S, p2), [`z_4 = ${z[2]} · ${fmt(i2)} = ${z[3]}`], res)],
      [`d) Es gibt zwei Eingriffe. Die Nebenwelle dreht rückwärts, das Stundenrad wieder vorwärts. Der Stundenzeiger dreht ${wo('u58', p, 3)} wie der Minutenzeiger.`, rahmen(S, p1, p2)],
      [`Kontrolle: Beide Paare sitzen zwischen denselben zwei Achsen. Die Zähnesummen müssen gleich sein: ${eq(`${z[0]} + ${z[1]} = ${z[0] + z[1]}`)} und ${eq(`${z[2]} + ${z[3]} = ${z[2] + z[3]}`)}.`, balken('Zähnesumme', [['z_1 + z_2', z[0] + z[1], String(z[0] + z[1]), C.L], ['z_3 + z_4', z[2] + z[3], String(z[2] + z[3]), C.V]])],
    ]);
  },

  u59: (p: { mL: number; D: number; z: [number, number]; r: number; s: number }) => {
    const FG = p.mL * 9.81, M2 = (FG * p.D) / 2000, i = p.z[1] / p.z[0], M1 = M2 / (i * 0.9), FH = M1 / (p.r / 1000), uT = (p.s * 1000) / (PI * p.D), ja = FH < 150;
    const S = (an?: string): Bild => () => B.schema({ stufen: [p.z], an, trommel: `D ${p.D}`, fluss: false }), LA = { D: `D = ${p.D}`, kg: `${p.mL} kg` };
    return E([
      [gegGes(`${eq(`m = ${p.mL} kg`)}, ${l(`D = ${p.D} mm`)}, ${eq(`z_1 = ${p.z[0]}`)}, ${eq(`z_2 = ${p.z[1]}`)}, ${l(`r = ${p.r} mm`)}, ${eq('η = 0,9')}, Hub ${l(`${fmt(p.s)} m`)}`, 'a) M_2 der Trommel, b) Griffkraft F_H, c) reichen 150 N?, d) Umdrehungen'), last(LA)],
      ['Geh rückwärts, von der Kiste zur Hand: Kiste, Trommel, Radpaar, Kurbel, Griff. Die Breite der Kiste ändert nichts am Gewicht. Du brauchst sie nicht.', S()],
      [`a) Am Seil zieht die Gewichtskraft: ${eq(`F_G = ${p.mL} kg · 9,81 m/s² ${ge(FG, 0)} ${f(`${fmt(FG, 0)} N`)}`)}.`, last({ ...LA, F: `F_G = ${fmt(FG, 0)} N` })],
      [`Ihr Hebelarm ist der halbe Durchmesser: ${eq(`M_2 = ${fmt(FG, 0)} N · ${fmt(p.D / 2000, 3)} m ≈ ${m(`${fmt(M2)} Nm`)}`)}.`, mitZeilen(last({ ...LA, F: 'F_G', r: `D : 2 = ${fmt(p.D / 2)} mm` }), [`M_2 = ${fmt(FG, 0)} N · ${fmt(p.D / 2000, 3)} m ≈ ${fmt(M2)} Nm`], res)],
      [`b) Zur Kurbel hin wird das Moment i-mal kleiner, ${eq(`i = ${p.z[1]} : ${p.z[0]} = ${fmt(i)}`)}. Die Reibung kostet dich extra, darum durch η teilen: ${eq(`M_1 = ${fmt(M2)} : (${fmt(i)} · 0,9) ≈ ${m(`${fmt(M1)} Nm`)}`)}.`, mitZeilen(zHell(S(`M_1 = ${fmt(M1)} Nm`), 1, 2), [`M_1 = ${fmt(M2)} : (${fmt(i)} · 0,9) ≈ ${fmt(M1)} Nm`])],
      [`Am Griff hast du den Hebelarm ${l(`${p.r} mm = ${fmt(p.r / 1000)} m`)}: ${eq(`F_H = ${fmt(M1)} Nm : ${fmt(p.r / 1000)} m ≈ ${f(`${fmt(FH, 0)} N`)}`)}.`, mitZeilen(kurbel({ r: `r = ${p.r}`, F: 'F_H' }), [`F_H = ${fmt(M1)} : ${fmt(p.r / 1000)} ≈ ${fmt(FH, 0)} N`], res)],
      [`c) Nötig sind ${fmt(FH, 0)} N, du hast 150 N. Deine Kraft ${wo('u59', p, 2)}. ${ja ? `Es bleiben etwa ${fmt(150 - FH, 0)} N Reserve.` : 'Eine längere Kurbel würde helfen.'}`, balken('Kraft am Griff', [['nötig', FH, `${fmt(FH, 0)} N`, C.F], ['vorhanden', 150, '150 N', C.M]])],
      [`d) Eine Trommelumdrehung zieht ${eq(`π · ${p.D} mm ≈ ${fmt(PI * p.D, 0)} mm`)} Seil auf. Für ${fmt(p.s * 1000)} mm braucht die Trommel ${eq(`${fmt(p.s * 1000)} : (π · ${p.D}) ≈ ${fmt(uT)}`)} Umdrehungen.`, abrollen(1, { u: `π · ${p.D} mm ≈ ${fmt(PI * p.D, 0)} mm`, a: '1 Umdrehung der Trommel' })],
      [`Die Kurbel dreht i-mal so oft: ${eq(`${fmt(uT)} · ${fmt(i)} ≈ ${fmt(uT * i, 1)}`)} Umdrehungen. Weniger Kraft heisst immer mehr Weg.`, mitZeilen(zHell(S(), 1, 2), [`${fmt(uT)} · ${fmt(i)} ≈ ${fmt(uT * i, 1)} Umdrehungen`], res)],
      [`Kontrolle über die Arbeit: Heben braucht ${eq(`${fmt(FG, 0)} N · ${fmt(p.s)} m ≈ ${fmt(FG * p.s, 0)} J`)}. Die Hand leistet ${eq(`${fmt(FH, 0)} N · 2 · π · ${fmt(p.r / 1000)} m · ${fmt(uT * i, 1)} ≈ ${fmt(+FH.toFixed(0) * 2 * PI * (p.r / 1000) * +(uT * i).toFixed(1), 0)} J`)}. Davon 90 % kommen an.`, balken('Arbeit in J', [['Kiste', FG * p.s, fmt(FG * p.s, 0), C.M], ['Hand', (FG * p.s) / 0.9, fmt(+FH.toFixed(0) * 2 * PI * (p.r / 1000) * +(uT * i).toFixed(1), 0), C.V]])],
    ]);
  },
};
