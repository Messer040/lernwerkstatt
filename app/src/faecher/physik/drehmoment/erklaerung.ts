// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { geschw, gross, txt } from '../../../core/draw/svg';
import * as B from './bilder';
import { HOF, arm, bogen, ergibt, gl, rechne, ring, setz } from './erklaerung-hilfe';
import { SCHRITTE_RB } from './erklaerung-rb';
import { SCHRITTE_VERKETTET } from './erklaerung-verkettet';
import { SCHRITTE_ABWECHSLUNG } from './erklaerung-abwechslung';
import { SCHRITTE_AP } from './erklaerung-ap';

const g = 9.81;
const M3 = (mm: number) => fmt(mm / 1000, 3);

/** Drehsinn am zweiseitigen Hebel (Bild B.hebel): links ↺, rechts ↻. */
export const hebelDreh = (b: Bild, l1: number, lr: number, links?: string, rechts?: string): Bild => dazu(b, (s) => {
  const xD = 90 + (l1 * 460) / (l1 + lr), y = 150, r = Math.max(24, Math.min(34, xD - 122));
  if (links) bogen(s, xD, y, r, -100, -165, links, xD - 10, y - 50, { 'text-anchor': 'end' });
  if (rechts) bogen(s, xD, y, r, -80, -15, rechts, xD + 10, y - 50);
});
/** Drehsinn an der Schubkarre: Last ↻, Hand ↺ (links neben dem Rad angeschrieben). */
const karreDreh = (b: Bild): Bild => dazu(b, (s) => {
  bogen(s, 110, 180, 40, -160, -95, 'Last ↻', 78, 142, { 'text-anchor': 'end' });
  bogen(s, 110, 180, 54, -90, -155, 'Hand ↺', 78, 120, { 'text-anchor': 'end' });
});

export const SCHRITTE: SchrittMap = {
  d1: (p) => {
    const lm = fmt(p.l / 1000, 3), M = fmt((p.F * p.l) / 1000);
    const b = () => B.schluessel(p, 'M');
    const fertig = tausche(b, ['M = ?', `M = ${M} N·m`]);
    return E([
      [gegGes(`${f(`F = ${p.F} N`)}, ${l(`l = ${p.l} mm`)}`, `${m('Drehmoment M')} in N·m`), nurBis(b, 'bauteil')],
      [`Der ${l('Hebelarm l')} geht vom Drehpunkt D bis zur Kraft. Er steht rechtwinklig zur Kraft. Darum darfst du ihn direkt einsetzen.`, hebe(nurBis(b, 'kraft'), `l = ${p.l} mm`)],
      [`Einheit anpassen: Das Resultat soll in N·m sein. Also ${l(`l = ${p.l} mm : 1000 = ${lm} m`)}.`, mitZeilen(b, [`l = ${p.l} mm : 1000 = ${lm} m`])],
      [`Einsetzen: ${eq(`${m('M')} = ${f(`${p.F} N`)} · ${l(`${lm} m`)}`)}`, mitZeilen(b, [`M = F · l = ${p.F} N · ${lm} m`])],
      [`Resultat: ${eq(m(`M = ${M} N·m`))}`, mitZeilen(fertig, [`M = ${p.F} N · ${lm} m`, `M = ${M} N·m`], { resultat: true })],
      [`Kontrolle rückwärts: ${M} N·m : ${lm} m = ${p.F} N. Das ist wieder die Kraft F. Die Einheit N · m stimmt auch.`, fertig],
    ]);
  },

  d2: (p) => {
    const lm = M3(p.l), F = (p.M * 1000) / p.l;
    const b = () => B.schluessel(p, 'F');
    const fertig = tausche(b, ['F = ?', `F = ${fmt(F)} N`]);
    return E([
      [gegGes(`${m(`M = ${p.M} N·m`)}, ${l(`l = ${p.l} mm`)}`, `${f('Kraft F')} in N`), nurBis(b, 'bauteil')],
      [`Das ${m('Drehmoment M')} braucht die Schraube. Es ist vorgegeben. Deine Hand muss es am Hebelarm l erzeugen.`, dazu(hebe(b, `M = ${p.M} N·m`), (s) => arm(s, 160, 150, 160 + p.l, 150))],
      [`Umstellen: F steht mal l. Du willst F allein. Darum teilst du beide Seiten durch l: ${eq(`${f('F')} = ${m('M')} : ${l('l')}`)}`, mitZeilen(b, ['F · l = M', 'F = M : l'])],
      rechne(b, 'Einheit anpassen: M steht in N·m, also muss auch l in Meter stehen.', l(`l = ${p.l} mm : 1000 = ${lm} m`)),
      rechne(b, 'Einsetzen:', `${f('F')} = ${m(`${p.M} N·m`)} : ${l(`${lm} m`)}`, 'Die Meter kürzen sich weg. Es bleibt N.'),
      ergibt(fertig, 'Resultat:', f(`F = ${fmt(F)} N`)),
      rechne(fertig, 'Kontrolle vorwärts:', `${m('M')} = ${f(`${fmt(F)} N`)} · ${l(`${lm} m`)} ${gl(p.M, Number((F).toFixed(F >= 100 ? 0 : 1)) * p.l / 1000)} ${m(`${p.M} N·m`)}`, 'Das ist wieder das verlangte Moment.'),
    ]);
  },

  d3: (p) => {
    const F2 = (p.F1 * p.l1) / p.l2;
    const b = () => B.hebel({ l1: p.l1, lr: p.l2 }, { kiste: true, f1: `F_1 = ${p.F1} N`, d1: `l_1 = ${p.l1}`, rechts: [[p.l2, 'F_2 = ?']], masse: [[p.l2, `l_2 = ${p.l2}`, 0]] });
    const d = hebelDreh(b, p.l1, p.l2, 'M_1 ↺', 'M_2 ↻'), fertig = tausche(d, ['F_2 = ?', `F_2 = ${fmt(F2)} N`]);
    return E([
      [gegGes(`${f(`F₁ = ${p.F1} N`)}, ${l(`l₁ = ${p.l1} mm`)}, ${l(`l₂ = ${p.l2} mm`)}`, `${f('Kraft F₂')} in N`), nurBis(b, 'bauteil')],
      [`Die Stange dreht um ${m('D')}. F₁ drückt links nach unten: Das dreht ${m('links herum ↺')}. F₂ drückt rechts nach unten: Das dreht ${m('rechts herum ↻')}.`, d],
      [`Gleichgewicht heisst: Beide Momente sind gleich gross. Jede Kraft bekommt ihren eigenen Hebelarm, gemessen ab D.`, hebe(d, `l_1 = ${p.l1}`, `l_2 = ${p.l2}`)],
      [`Umstellen: F₂ steht mal l₂. Teile beide Seiten durch l₂: ${eq(`${f('F₂')} = ${f('F₁')} · ${l('l₁')} : ${l('l₂')}`)}`, mitZeilen(d, ['F₂ · l₂ = F₁ · l₁', 'F₂ = F₁ · l₁ : l₂'])],
      rechne(d, 'Einsetzen. mm geteilt durch mm kürzt sich, du musst nichts umrechnen:', `${f('F₂')} = ${f(`${p.F1} N`)} · ${l(`${p.l1} mm`)} : ${l(`${p.l2} mm`)}`),
      ergibt(fertig, 'Resultat:', f(`F₂ = ${fmt(F2)} N`)),
      [`Kontrolle: l₂ ist ${fmt(p.l2 / p.l1)}-mal so lang wie l₁. Also muss F₂ so viel Mal kleiner sein: ${eq(`${p.F1} N : ${fmt(p.l2 / p.l1)} ≈ ${fmt(F2)} N`)}`, mitZeilen(fertig, [`l₂ : l₁ = ${fmt(p.l2 / p.l1)}`, `F₁ : F₂ = ${fmt(p.F1 / F2)}`])],
    ]);
  },

  d4: (p) => {
    const FG = p.m * g, F = (FG * p.l1) / p.l2;
    const b = () => B.schubkarre(p), b1 = tausche(b, ['F_G = ?', `F_G = ${fmt(FG)} N`]), d = karreDreh(b1), fertig = tausche(d, ['F = ?', `F = ${fmt(F)} N`]);
    return E([
      [gegGes(`m = ${p.m} kg, ${l(`l₁ = ${p.l1} mm`)}, ${l(`l₂ = ${p.l2} mm`)}, g = 9,81 m/s²`, `a) ${f('Gewichtskraft F_G')}, b) ${f('Griffkraft F')}`), nurBis(b, 'bauteil')],
      [`Kilogramm sind noch keine Kraft. Die Erde zieht an der Last. Diese ${f('Gewichtskraft')} greift im Schwerpunkt an und zeigt nach unten.`, hebe(b, `m = ${p.m} kg`, 'F_G = ?')],
      ergibt(b1, 'a)', `${f('F_G')} = m · g = ${p.m} kg · 9,81 m/s² = ${f(`${fmt(FG)} N`)}`),
      [`Drehpunkt D ist die Radachse. Die Last dreht ${m('rechts herum ↻')}, die Hände heben ${m('links herum ↺')}. Beide Kräfte liegen auf der gleichen Seite: einseitiger Hebel.`, dazu(d, (s) => ring(s, 110, 180, 12))],
      [`Beide Hebelarme beginnen bei D. Auch ${l('l₂')} geht von D bis zum Griff, nicht erst ab der Last.`, hebe(d, `l_1 = ${p.l1}`, `l_2 = ${p.l2}`)],
      [`Umstellen: Aus ${eq(`${f('F')} · ${l('l₂')} = ${f('F_G')} · ${l('l₁')}`)} wird durch Teilen mit l₂: ${eq(`${f('F')} = ${f('F_G')} · ${l('l₁')} : ${l('l₂')}`)}`, mitZeilen(d, ['F · l₂ = F_G · l₁', 'F = F_G · l₁ : l₂'])],
      ergibt(fertig, 'b) Einsetzen und ausrechnen:', `${f('F')} = ${f(`${fmt(FG)} N`)} · ${l(`${p.l1} mm`)} : ${l(`${p.l2} mm`)} = ${f(`${fmt(F)} N`)}`),
      [`Kontrolle der Momente um D: Last ${fmt((FG * p.l1) / 1000)} N·m, Hände ${fmt((F * p.l2) / 1000)} N·m. Gleich gross, also Gleichgewicht. Den Rest der Last (${fmt(FG - F)} N) trägt das Rad.`, mitZeilen(fertig, [`M_Last = ${fmt((FG * p.l1) / 1000)} N·m ↻`, `M_Hand = ${fmt((F * p.l2) / 1000)} N·m ↺`])],
    ]);
  },

  d5: (p) => {
    const M1 = (p.F1 * p.l1) / 1000, M2 = (p.F2 * p.l2) / 1000, F3 = (p.F1 * p.l1 - p.F2 * p.l2) / p.l3;
    const b = () => B.hebel({ l1: p.l1, lr: p.l3 }, { f1: `F_1 = ${p.F1} N`, d1: `l_1 = ${p.l1}`, rechts: [[p.l2, `F_2 = ${p.F2} N`], [p.l3, 'F_3 = ?']], masse: [[p.l2, `l_2 = ${p.l2}`, 0], [p.l3, `l_3 = ${p.l3}`, 1]] });
    const d1 = hebelDreh(b, p.l1, p.l3, 'M_1 ↺'), d = hebelDreh(b, p.l1, p.l3, 'M_1 ↺', 'M_2 + M_3 ↻'), fertig = tausche(d, ['F_3 = ?', `F_3 = ${fmt(F3)} N`]);
    return E([
      [gegGes(`${f(`F₁ = ${p.F1} N`)}, ${f(`F₂ = ${p.F2} N`)}, ${l(`l₁ = ${p.l1} mm`)}, ${l(`l₂ = ${p.l2} mm`)}, ${l(`l₃ = ${p.l3} mm`)}`, `${f('Kraft F₃')} in N`), nurBis(b, 'bauteil')],
      [`Sortiere zuerst nach Drehsinn. F₁ liegt links von D und drückt nach unten: ${m('linksdrehend ↺')}. Sie ist allein auf dieser Seite.`, d1],
      [`F₂ und F₃ liegen rechts von D und drücken nach unten: beide ${m('rechtsdrehend ↻')}. F₂ hilft also mit. Darum braucht F₃ weniger.`, d],
      [`Umstellen: F₃ · l₃ ist das Moment, das noch fehlt. Ziehe das Moment von F₂ ab und teile dann durch l₃.`, mitZeilen(d, ['F₂ · l₂ + F₃ · l₃ = F₁ · l₁', 'F₃ · l₃ = F₁ · l₁ − F₂ · l₂', 'F₃ = (F₁ · l₁ − F₂ · l₂) : l₃'])],
      rechne(hebe(d, `F_1 = ${p.F1} N`, `l_1 = ${p.l1}`), 'Linke Seite:', `${m('M₁')} = ${p.F1} N · ${fmt(p.l1 / 1000)} m = ${m(`${fmt(M1)} N·m`)}`),
      rechne(hebe(d, `F_2 = ${p.F2} N`, `l_2 = ${p.l2}`), 'F₂ übernimmt davon:', `${m('M₂')} = ${p.F2} N · ${fmt(p.l2 / 1000)} m = ${m(`${fmt(M2)} N·m`)}`),
      rechne(hebe(d, 'F_3 = ?', `l_3 = ${p.l3}`), 'Für F₃ bleibt der Rest:', `${m('M₃')} = ${fmt(M1)} N·m − ${fmt(M2)} N·m = ${m(`${fmt(M1 - M2)} N·m`)}`),
      ergibt(fertig, 'Resultat: Moment durch Hebelarm gibt die Kraft.', `${f('F₃')} = ${m(`${fmt(M1 - M2)} N·m`)} : ${l(`${fmt(p.l3 / 1000)} m`)} = ${f(`${fmt(F3)} N`)}`),
      [`Kontrolle: rechts ${fmt(M2)} N·m + ${fmt((F3 * p.l3) / 1000)} N·m = ${fmt(M2 + (F3 * p.l3) / 1000)} N·m. Links ${fmt(M1)} N·m. Beide Seiten sind gleich.`, mitZeilen(fertig, [`links ↺: ${fmt(M1)} N·m`, `rechts ↻: ${fmt(M2)} + ${fmt((F3 * p.l3) / 1000)} = ${fmt(M2 + (F3 * p.l3) / 1000)} N·m`])],
    ]);
  },

  d6: (p) => {
    const FK = (p.FP * p.l1) / p.l2, i = p.l1 / p.l2;
    const b = () => B.pedal(p);
    const d = dazu(b, (s) => bogen(s, 260, 48, p.l1 * 0.8 - 22, 80, 52, 'Fuss ↺', 274 + p.l1 * 0.42, p.l1 * 0.72 + 30));
    const fertig = tausche(d, ['F_K = ?', `F_K = ${fmt(FK)} N`]);
    return E([
      [gegGes(`${f(`F_P = ${p.FP} N`)}, ${l(`l₁ = ${p.l1} mm`)}, ${l(`l₂ = ${p.l2} mm`)}`, `${f('Kraft F_K')} an der Druckstange`), nurBis(b, 'bauteil')],
      [`Das Pedal hängt oben im Lager ${m('D')}. Der Fuss drückt unten nach rechts. So dreht das Pedal ${m('links herum ↺')} um D.`, dazu(d, (s) => ring(s, 260, 48, 14))],
      [`Die Druckstange sitzt nahe bei D. Sie drückt mit gleich grosser Kraft zurück und hält dagegen. Beide Kräfte wirken unterhalb von D: einseitiger Hebel.`, hebe(d, 'F_K = ?')],
      [`Beide Hebelarme gehen von D senkrecht nach unten. Fuss: ${l('l₁')} (lang). Stange: ${l('l₂')} (kurz).`, dazu(hebe(d, `l_1 = ${p.l1}`, `l_2 = ${p.l2}`), (s) => arm(s, 260, 48, 260, 48 + p.l2 * 0.8))],
      [`Umstellen: F_K steht mal l₂. Teile durch l₂: ${eq(`${f('F_K')} = ${f('F_P')} · ${l('l₁')} : ${l('l₂')}`)}`, mitZeilen(d, ['F_K · l₂ = F_P · l₁', 'F_K = F_P · l₁ : l₂'])],
      rechne(d, 'Einsetzen (mm kürzt sich):', `${f('F_K')} = ${f(`${p.FP} N`)} · ${l(`${p.l1} mm`)} : ${l(`${p.l2} mm`)}`),
      ergibt(fertig, 'Resultat:', f(`F_K = ${fmt(FK)} N`)),
      [`Kontrolle: Der Fuss hat den ${fmt(i)}-mal längeren Hebelarm. Also muss F_K ${fmt(i)}-mal grösser sein: ${fmt(i)} · ${p.FP} N ≈ ${fmt(FK)} N. Ein Pedal verstärkt, das passt.`, mitZeilen(fertig, [`l₁ : l₂ = ${fmt(i)}`, `F_K : F_P = ${fmt(FK / p.FP)}`])],
    ]);
  },

  d7: (p) => {
    const FH = (p.FG * p.R) / p.L, R = p.R / 2;
    const b = setz(() => B.winde(p), 'F_H = ?', { x: 390 - p.L / 2 - 10, 'text-anchor': 'end' });
    const d = dazu(b, (s) => {
      bogen(s, 390, 135, R + 12, -105, -160, 'Hand ↺', 390 - R - 14, 88, { 'text-anchor': 'end', 'font-size': 16 });
      bogen(s, 390, 135, R + 12, -72, -15, 'Last ↻', 390 + R + 20, 112);
    });
    const fertig = tausche(d, ['F_H = ?', `F_H = ${fmt(FH)} N`]);
    return E([
      [gegGes(`${f(`F_G = ${p.FG} N`)}, ${l(`R = ${p.R} mm`)}, ${l(`L = ${p.L} mm`)}`, `${f('Handkraft F_H')} in N`), nurBis(b, 'bauteil')],
      [`Trommel und Kurbel sitzen auf der gleichen Achse. Diese Achse ist der ${m('Drehpunkt')}. Die Winde ist also ein Hebel.`, dazu(nurBis(b, 'mass'), (s) => ring(s, 390, 135))],
      [`Das Seil zieht rechts am Rand der Trommel nach unten: ${m('↻')}. Die Hand drückt links die Kurbel nach unten: ${m('↺')}. Im Gleichgewicht sind beide Momente gleich.`, d],
      [`Hebelarm der Last ist der ${l('Radius R')}, denn das Seil läuft R neben der Achse. Hebelarm der Hand ist die ${l('Kurbellänge L')}.`, dazu(hebe(d, `R = ${p.R}`, `L = ${p.L}`), (s) => { arm(s, 390, 135, 390 + R, 135); arm(s, 390 - p.L / 2, 135, 390, 135); })],
      [`Umstellen: Teile beide Seiten durch L: ${eq(`${f('F_H')} = ${f('F_G')} · ${l('R')} : ${l('L')}`)}`, mitZeilen(d, ['F_H · L = F_G · R', 'F_H = F_G · R : L'])],
      rechne(d, 'Einsetzen:', `${f('F_H')} = ${f(`${p.FG} N`)} · ${l(`${p.R} mm`)} : ${l(`${p.L} mm`)}`),
      ergibt(fertig, 'Resultat:', f(`F_H = ${fmt(FH)} N`)),
      [`Kontrolle: Last ${p.FG} N · ${M3(p.R)} m = ${fmt((p.FG * p.R) / 1000)} N·m. Hand ${fmt(FH)} N · ${M3(p.L)} m = ${fmt((FH * p.L) / 1000)} N·m. Die Kurbel ist länger als R, also ist F_H kleiner als F_G.`, mitZeilen(fertig, [`Last ↻: ${fmt((p.FG * p.R) / 1000)} N·m`, `Hand ↺: ${fmt((FH * p.L) / 1000)} N·m`])],
    ]);
  },

  d8: (p) => {
    const A = (Math.PI * p.d * p.d) / 4, q = p.p * 0.1, FV = q * A, FG = (FV * p.a) / p.b;
    const xv = 110 + p.a * 0.7, xw = 110 + p.b * 0.7;
    const b = () => B.ventil(p), b1 = tausche(b, ['F_V = ?', `F_V = ${fmt(FV)} N`]);
    const d = dazu(b1, (s) => { const r = xw - 144; bogen(s, 110, 112, r, 2, 8 + 700 / r, 'M ↻', 110 + r - 8, 142, { 'text-anchor': 'end' }); gross(s, 16); });
    const fertig = tausche(d, ['F_G = ?', `F_G = ${fmt(FG)} N`]);
    return E([
      [gegGes(`p = ${p.p} bar, d = ${p.d} mm, ${l(`a = ${p.a} mm`)}, ${l(`b = ${p.b} mm`)}`, `a) ${f('F_V')} auf das Ventil, b) ${f('F_G')} des Gewichts`), nurBis(b, 'bauteil')],
      [`Zwei Aufgaben hintereinander. Zuerst drückt der Dampf von unten auf den Ventilteller. Das gibt ${f('F_V')}. Danach hält der Hebel mit dem Gewicht dagegen.`, dazu(hebe(b, 'F_V = ?'), (s) => ring(s, xv, 166, 24))],
      rechne(hebe(b, `Ventil ⌀ d = ${p.d}`), 'Der Dampf drückt auf eine Kreisfläche:', `A = π · d² : 4 = π · (${p.d} mm)² : 4 = ${fmt(A)} mm²`),
      rechne(hebe(b, `p = ${p.p} bar`), 'Einheit anpassen: Die Fläche steht in mm², also brauchst du N/mm².', `p = ${p.p} bar · 0,1 = ${fmt(q, 1)} N/mm²`, '(1 bar = 0,1 N/mm²)'),
      ergibt(b1, 'a)', `${f('F_V')} = p · A = ${fmt(q, 1)} N/mm² · ${fmt(A)} mm² = ${f(`${fmt(FV)} N`)}`),
      [`Jetzt der Hebel um ${m('D')}. F_V drückt nach oben, das Gewicht zieht nach unten ${m('↻')}. Beide Arme beginnen bei D: ${l('a')} kurz, ${l('b')} lang.`, dazu(hebe(d, `a = ${p.a}`, `b = ${p.b}`), (s) => ring(s, 110, 112, 13))],
      [`Umstellen: Teile beide Seiten durch b: ${eq(`${f('F_G')} = ${f('F_V')} · ${l('a')} : ${l('b')}`)}`, mitZeilen(d, ['F_G · b = F_V · a', 'F_G = F_V · a : b'])],
      ergibt(fertig, 'b)', `${f('F_G')} = ${f(`${fmt(FV)} N`)} · ${l(`${p.a} mm`)} : ${l(`${p.b} mm`)} = ${f(`${fmt(FG)} N`)}`),
      [`Kontrolle: b ist ${fmt(p.b / p.a)}-mal so lang wie a. Also muss F_G ${fmt(p.b / p.a)}-mal kleiner sein als F_V: ${fmt(FV)} N : ${fmt(p.b / p.a)} ≈ ${fmt(FG)} N.`, mitZeilen(fertig, [`b : a = ${fmt(p.b / p.a)}`, `F_V : F_G = ${fmt(FV / FG)}`])],
    ]);
  },

  d10: (p) => {
    const Nmm = p.F * p.l, M = Nmm / 1000;
    const b = () => B.schluessel(p, 'M'), fertig = tausche(b, ['M = ?', `M = ${fmt(M)} N·m`]);
    return E([
      [`Lena rechnet Kraft mal Hebelarm. Prüfe zwei Dinge: Ist die Formel richtig? Passen die Einheiten zum Resultat?`, nurBis(b, 'kraft')],
      [`Die Formel stimmt. ${f('F')} steht rechtwinklig zum Schlüssel und ${l('l')} geht von D bis zur Kraft. Also gilt wirklich M = F · l, ohne teilen und ohne verdoppeln.`, dazu(b, (s) => arm(s, 160, 150, 160 + p.l, 150))],
      [`Schau auf die Einheit von ${l(`l = ${p.l} mm`)}. N mal mm gibt N·mm. Lena schreibt aber N·m hin. Das ist der Fehler.`, mitZeilen(hebe(b, `l = ${p.l} mm`), [`${p.F} N · ${p.l} mm = ${fmt(Nmm)} N·mm`])],
      ergibt(fertig, 'Richtig umrechnen (1 N·m = 1000 N·mm):', m(`M = ${fmt(Nmm)} N·mm : 1000 = ${fmt(M)} N·m`)),
      [`Kontrolle mit Gefühl: Von Hand schafft man etwa 20 bis 100 N·m. Lenas ${fmt(Nmm)} N·m sind 1000-mal zu viel. «Nichts, die Rechnung stimmt» kann also nicht sein.`, mitZeilen(fertig, ['von Hand: etwa 20 bis 100 N·m', `Lena: ${fmt(Nmm)} N·m`])],
    ]);
  },

  d11: (p) => {
    const F = (p.M * 1000) / p.l, lm = fmt(p.l / 1000), k = fmt(1000 / p.l);
    const b = () => B.schluessel(p, 'F'), fertig = tausche(b, ['F = ?', `F ≈ ${fmt(F, 0)} N`]);
    return E([
      [`Du kennst das ${m('Moment')} und den ${l('Hebelarm')}. Gesucht ist die ${f('Kraft')}. Kein Taschenrechner: Such einfache Zahlen.`, nurBis(b, 'mass')],
      [`Kraft ist Moment geteilt durch Hebelarm: ${eq(`${f('F')} = ${m('M')} : ${l('l')}`)}. Der Hebelarm muss in Meter stehen: ${l(`${p.l} mm = ${lm} m`)}.`, mitZeilen(hebe(b, `l = ${p.l} mm`), [`l = ${p.l} mm = ${lm} m`])],
      [`Trick: Durch ${lm} teilen ist gleich wie mal ${k} rechnen, denn in 1 m hat ${lm} m genau ${k}-mal Platz.`, mitZeilen(b, [`1 : ${lm} = ${k}`])],
      ergibt(fertig, 'Im Kopf:', `${f('F')} = ${m(`${p.M}`)} · ${k} = ${f(`${fmt(F, 0)} N`)}`),
      [`Passt das? ${fmt(F, 0)} N ist etwa das Gewicht von ${fmt(F / 10, 0)} kg. Das geht von Hand. ${fmt(F / 10, 0)} N wäre ein Fingerdruck, ${fmt(F * 10, 0)} N wären ${fmt(F, 0)} kg. Beides passt nicht zu einer Radmutter.`, mitZeilen(fertig, [`${fmt(F, 0)} N ≈ Gewicht von ${fmt(F / 10, 0)} kg`])],
    ]);
  },

  d12: (p) => {
    const FG = p.m * g, Fa = (FG * p.l1) / p.l2, Fn = (FG * p.l1n) / p.l2;
    const alt = () => B.schubkarre({ m: p.m, l1: p.l1, l2: p.l2 });
    const k = 440 / 1400, xa = 110 + p.l1 * k, xn = 110 + p.l1n * k;
    const neu: Bild = dazu(() => B.schubkarre({ m: p.m, l1: p.l1n, l2: p.l2 }), (s) => { geschw(s, xa, 202, xn + 4, 202); txt(s, xa + 8, 206, 'verschoben', { fill: '#c2410c', 'font-size': 17 }); });
    const n1 = tausche(neu, ['F_G = ?', `F_G = ${fmt(FG)} N`]), fertig = tausche(n1, ['F = ?', `F = ${fmt(Fn)} N`]);
    return E([
      [gegGes(`m = ${p.m} kg, ${l(`l₁ = ${p.l1} mm`)}, neu ${l(`l₁ = ${p.l1n} mm`)}, ${l(`l₂ = ${p.l2} mm`)}`, `a) Wird F kleiner oder grösser? b) ${f('neue Griffkraft F')}`), hebe(alt, `l_1 = ${p.l1}`)],
      [`Was ändert sich beim Schieben? Nur der ${l('Hebelarm l₁')} der Last. Die Masse und die Griffe bleiben gleich.`, hebe(neu, `l_1 = ${p.l1n}`)],
      [`a) Das Moment der Last ist ${eq(`${f('F_G')} · ${l('l₁')}`)}. Wird l₁ kürzer, dreht die Last weniger stark um D. Also ${f('wird F kleiner')}.`, dazu(neu, (s) => ring(s, 110, 180, 12))],
      rechne(n1, 'Für b) zuerst das Gewicht:', `${f('F_G')} = m · g = ${p.m} kg · 9,81 m/s² = ${f(`${fmt(FG)} N`)}`),
      [`Umstellen: Aus ${eq(`${f('F')} · ${l('l₂')} = ${f('F_G')} · ${l('l₁')}`)} wird ${eq(`${f('F')} = ${f('F_G')} · ${l('l₁')} : ${l('l₂')}`)}. Setze das neue l₁ ein.`, mitZeilen(n1, ['F · l₂ = F_G · l₁', 'F = F_G · l₁ : l₂'])],
      ergibt(fertig, 'b)', `${f('F')} = ${f(`${fmt(FG)} N`)} · ${l(`${p.l1n} mm`)} : ${l(`${p.l2} mm`)} = ${f(`${fmt(Fn)} N`)}`),
      [`Kontrolle: Vorher waren es ${fmt(Fa)} N. Der Hebelarm ist noch ${fmt(p.l1n / p.l1)}-mal so lang, also auch F: ${fmt(Fa)} N · ${fmt(p.l1n / p.l1)} ≈ ${fmt(Fn)} N. Kleiner, wie in a) gesagt.`, mitZeilen(fertig, [`vorher: F = ${fmt(Fa)} N`, `nachher: F = ${fmt(Fn)} N`])],
    ]);
  },

  d13: (p) => {
    const l2 = (p.F1 * p.l1) / p.F2;
    const b = () => B.hebel({ l1: p.l1, lr: l2 }, { kiste: true, f1: `F_1 = ${p.F1} N`, d1: `l_1 = ${p.l1}`, rechts: [[l2, `F_2 = ${p.F2} N`]], masse: [[l2, 'l_2 = ?', 0]] });
    const d = hebelDreh(b, p.l1, l2, undefined, 'M_2 ↻'), fertig = tausche(d, ['l_2 = ?', `l_2 = ${fmt(l2)}`]);
    return E([
      [gegGes(`${f(`F₁ = ${p.F1} N`)}, ${l(`l₁ = ${p.l1} mm`)}, höchstens ${f(`F₂ = ${p.F2} N`)}`, `${l('Hebelarm l₂')} in mm`), nurBis(b, 'bauteil')],
      [`Die Kiste drückt links nach unten und dreht ${m('↺')}. Du drückst rechts nach unten und drehst ${m('↻')}. Beide Momente müssen gleich gross sein.`, d],
      [`Deine Kraft ist ${fmt(p.F1 / p.F2)}-mal kleiner als die der Kiste. Das gleichst du mit einem längeren Arm aus. Genau dieser Arm ist gesucht.`, hebe(d, 'l_2 = ?')],
      [`Umstellen: l₂ steht mal F₂. Teile beide Seiten durch F₂: ${eq(`${l('l₂')} = ${f('F₁')} · ${l('l₁')} : ${f('F₂')}`)}`, mitZeilen(d, ['F₂ · l₂ = F₁ · l₁', 'l₂ = F₁ · l₁ : F₂'])],
      rechne(d, 'Einsetzen. N geteilt durch N kürzt sich, es bleibt mm:', `${l('l₂')} = ${f(`${p.F1} N`)} · ${l(`${p.l1} mm`)} : ${f(`${p.F2} N`)}`),
      ergibt(fertig, 'Resultat:', l(`l₂ = ${fmt(l2)} mm`)),
      [`Kontrolle: Der Arm muss ${fmt(p.F1 / p.F2)}-mal so lang sein wie l₁: ${fmt(p.F1 / p.F2)} · ${p.l1} mm ≈ ${fmt(l2)} mm. Stimmt. Ist die Stange länger, geht es noch leichter. Darum «mindestens».`, mitZeilen(fertig, [`F₁ : F₂ = ${fmt(p.F1 / p.F2)}`, `l₂ : l₁ = ${fmt(l2 / p.l1)}`])],
    ]);
  },

  d14: (p) => {
    const r = p.d / 2, M = (p.F * r) / 1000;
    const b = setz(() => B.riemenscheibe({ d: p.d, F: p.F }), 'M = ?', { x: 340, y: 210, 'font-size': 17 }), fertig = tausche(b, ['M = ?', `M = ${fmt(M)} N·m`]);
    const mitArm = dazu(b, (s) => { arm(s, 230, 150, 230, 58); ring(s, 230, 55, 10); });
    return E([
      [gegGes(`${f(`F = ${p.F} N`)}, ${l(`d = ${p.d} mm`)}`, `${m('Drehmoment M')} an der Welle`), nurBis(b, 'bauteil')],
      [`Der Riemen zieht am Rand der Scheibe entlang, also tangential. Er berührt oben. Seine Kraft steht rechtwinklig zum Radius.`, mitArm],
      [`Der Hebelarm geht von der Mitte bis zum Riemen. Das ist der ${l('Radius r')}, nicht der ganze Durchmesser d.`, hebe(mitArm, 'r', `d = ${p.d} mm`)],
      rechne(b, 'Hebelarm ausrechnen und gleich in Meter umrechnen:', l(`r = ${p.d} mm : 2 = ${fmt(r)} mm = ${M3(r)} m`)),
      rechne(b, 'Einsetzen:', `${m('M')} = ${f('F')} · ${l('r')} = ${f(`${p.F} N`)} · ${l(`${M3(r)} m`)}`),
      ergibt(fertig, 'Resultat:', m(`M = ${fmt(M)} N·m`)),
      [`Kontrolle rückwärts: ${fmt(M)} N·m : ${M3(r)} m ≈ ${p.F} N. Mit dem Durchmesser wäre das Moment doppelt so gross, das wäre falsch.`, mitZeilen(fertig, [`M : r ≈ ${p.F} N = F`])],
    ]);
  },

  d15: (p) => {
    const F = (p.M * 1000) / p.L, Mh = p.M / 2;
    const b = () => B.knebel({ L: p.L, M: p.M }), cx = 320, cy = 130;
    const li = dazu(b, (s) => arm(s, 98, cy, cx - 8, cy)), beide = dazu(li, (s) => arm(s, cx + 8, cy, 542, cy));
    const fertig = () => { const s = B.knebel({ L: p.L, M: p.M, F: Number(F.toFixed(F >= 100 ? 0 : 1)) }); return s; };
    return E([
      [gegGes(`${m(`M = ${p.M} N·m`)}, ${l(`L = ${p.L} mm`)}, beide Hände gleich stark`, `${f('Kraft F')} pro Hand`), nurBis(b, 'bauteil')],
      [`Drehpunkt ist die Mitte. Die linke Hand drückt nach unten. Das dreht ${m('links herum ↺')}. Ihr Hebelarm ist nur die halbe Länge ${l('L : 2')}.`, hebe(li, 'L : 2')],
      [`Die rechte Hand drückt nach oben. Das dreht auch ${m('links herum ↺')}. Die zwei Momente helfen sich also, du zählst sie zusammen.`, beide],
      [`Zwei Hände mal halber Arm gibt: ${eq(`${m('M')} = 2 · ${f('F')} · ${l('L : 2')} = ${f('F')} · ${l('L')}`)}. Teile durch L: ${eq(`${f('F')} = ${m('M')} : ${l('L')}`)}`, mitZeilen(beide, ['M = 2 · F · (L : 2) = F · L', 'F = M : L'])],
      rechne(b, 'Einsetzen, L in Meter:', `${f('F')} = ${m(`${p.M} N·m`)} : ${l(`${M3(p.L)} m`)}`),
      ergibt(fertig, 'Resultat für jede Hand:', f(`F = ${fmt(F)} N`)),
      [`Kontrolle mit einer Hand: ${fmt(F)} N · ${M3(p.L / 2)} m ≈ ${fmt(Mh)} N·m. Zwei Hände geben 2 · ${fmt(Mh)} N·m = ${p.M} N·m. Stimmt.`, mitZeilen(fertig, [`eine Hand: ${fmt(Mh)} N·m`, `zwei Hände: ${p.M} N·m`])],
    ]);
  },

  d16: (p) => {
    const M = (p.F * p.l) / 1000;
    const b = () => B.zaum({ l: p.l, F: p.F });
    const mm = dazu(b, (s) => txt(s, 250, 160, 'Motor dreht ↻', { fill: '#2e7d4f', 'font-weight': 700, 'font-size': 18 }));
    const fertig = dazu(b, (s) => txt(s, 250, 160, `M = ${fmt(M)} N·m`, { fill: '#2e7d4f', 'font-weight': 700, 'font-size': 19 }));
    return E([
      [gegGes(`${l(`l = ${p.l} mm`)}, Waage zeigt ${f(`F = ${p.F} N`)}`, `${m('Motormoment M')} in N·m`), nurBis(b, 'bauteil')],
      [`Die Welle dreht ${m('rechts herum ↻')}. Die Backen klemmen und reiben. Die Welle will den ganzen Zaum mitdrehen.`, mm],
      [`Der Hebel kann nicht weg, denn er drückt auf die Waage. Sie hält mit ${f('F')} dagegen. So steht der Zaum still: Gleichgewicht.`, hebe(mm, `F = ${p.F} N`)],
      [`Hebelarm ist der waagrechte Abstand von der Wellenmitte bis zur Waage. Dass der Arm oben sitzt, spielt keine Rolle: F zeigt senkrecht.`, hebe(mm, `l = ${p.l} mm`)],
      rechne(mm, 'Einheit anpassen:', l(`l = ${p.l} mm : 1000 = ${M3(p.l)} m`)),
      ergibt(fertig, 'Einsetzen und ausrechnen:', `${m('M')} = ${f(`${p.F} N`)} · ${l(`${M3(p.l)} m`)} = ${m(`${fmt(M)} N·m`)}`),
      [`Kontrolle: Bei einem Hebel von 1 m wären es ${p.F} N·m. Der Hebel ist ${M3(p.l)} m lang, also ${p.l === 1000 ? 'genau gleich viel' : 'weniger'}. ${fmt(M)} N·m passt.`, mitZeilen(fertig, [`bei l = 1 m: ${p.F} N·m`, `bei l = ${M3(p.l)} m: ${fmt(M)} N·m`])],
    ]);
  },

  d17: (p) => {
    const F = (p.M1 * 1000) / p.r1, M2 = (p.M1 * p.r2) / p.r1, k = 120 / p.r2, R1 = p.r1 * k, xe = 120 + R1;
    const b = () => B.radtrieb({ r1: p.r1, r2: p.r2, M1: p.M1 });
    const Fz = Number(F.toFixed(F >= 100 ? 0 : 1)), mitF = setz(() => B.radtrieb({ r1: p.r1, r2: p.r2, M1: p.M1, F: Fz }), `F = ${fmt(Fz)} N`, HOF);
    const fertig = tausche(mitF, ['M₂ = ?', `M₂ = ${fmt(M2)} N·m`]);
    return E([
      [gegGes(`${m(`M₁ = ${p.M1} N·m`)}, ${l(`r₁ = ${p.r1} mm`)}, ${l(`r₂ = ${p.r2} mm`)}`, `a) ${f('Zahnkraft F')}, b) ${m('Moment M₂')}`), nurBis(b, 'bauteil')],
      [`Die Räder berühren sich nur an einer Stelle. Dort drückt Zahn auf Zahn. Diese ${f('Zahnkraft F')} ist für beide Räder gleich gross. Sie verbindet Rad 1 mit Rad 2.`, dazu(b, (s) => ring(s, xe, 150, 14))],
      [`a) Bei Rad 1 kennst du Moment und Hebelarm. Der Hebelarm ist der ${l('Radius r₁')}. Umstellen: ${eq(`${f('F')} = ${m('M₁')} : ${l('r₁')}`)}`, mitZeilen(hebe(b, `r₁ = ${p.r1}`, `M₁ = ${fmt(p.M1)} N·m`), ['M₁ = F · r₁', 'F = M₁ : r₁'])],
      ergibt(mitF, 'a) r₁ in Meter einsetzen:', `${f('F')} = ${m(`${p.M1} N·m`)} : ${l(`${M3(p.r1)} m`)} = ${f(`${fmt(F)} N`)}`),
      [`b) Die gleiche Kraft drückt jetzt am Rand von Rad 2. Dort ist der Hebelarm ${l('r₂')} länger. Darum wird das Moment grösser.`, hebe(mitF, `r₂ = ${p.r2}`, `F = ${fmt(F)} N`)],
      ergibt(fertig, 'b) Kraft mal Hebelarm:', `${m('M₂')} = ${f(`${fmt(F)} N`)} · ${l(`${M3(p.r2)} m`)} = ${m(`${fmt(M2)} N·m`)}`),
      [`Kontrolle ohne F: r₂ ist ${fmt(p.r2 / p.r1)}-mal so gross wie r₁. Also auch M₂: ${fmt(p.r2 / p.r1)} · ${p.M1} N·m = ${fmt(M2)} N·m. Dafür dreht das grosse Rad langsamer.`, mitZeilen(fertig, [`r₂ : r₁ = ${fmt(p.r2 / p.r1)}`, `M₂ : M₁ = ${fmt(M2 / p.M1)}`])],
    ]);
  },

  d18: (p) => {
    const M1 = (p.F1 * p.l1) / 1000, M2 = (p.F2 * p.l2) / 1000, ME = M1 + M2, x1 = 70 + (p.l1 * 470) / p.l2;
    const b: Bild = x1 < 190 ? setz(() => B.krag(p), `F₁ = ${fmt(p.F1)} N`, { x: x1 + 10, 'text-anchor': 'start' }) : () => B.krag(p), ohneM = nurBis(b, 'kraft'), fertig = tausche(b, ['M_E = ?', `M_E = ${fmt(ME)} N·m`]);
    return E([
      [gegGes(`${f(`F₁ = ${p.F1} N`)}, ${l(`l₁ = ${p.l1} mm`)}, ${f(`F₂ = ${p.F2} N`)}, ${l(`l₂ = ${p.l2} mm`)}`, `${m('Einspannmoment M_E')} in N·m`), nurBis(b, 'bauteil')],
      [`Der Träger steckt fest in der Wand. Würde er brechen, dann hier. Darum misst du alle Momente um diese ${m('Einspannstelle')}.`, dazu(ohneM, (s) => ring(s, 70, 120))],
      rechne(dazu(hebe(ohneM, `F₁ = ${fmt(p.F1)} N`, `l₁ = ${p.l1} mm`), (s) => arm(s, 70, 120, x1, 120)), 'F₁ drückt nach unten und dreht ↻. Ihr Hebelarm ist l₁:', `${m('M₁')} = ${f(`${p.F1} N`)} · ${l(`${fmt(p.l1 / 1000)} m`)} = ${m(`${fmt(M1)} N·m`)}`),
      rechne(dazu(hebe(ohneM, `F₂ = ${fmt(p.F2)} N`, `l₂ = ${p.l2} mm`), (s) => arm(s, 70, 120, 540, 120)), 'F₂ dreht auch ↻, aber mit dem langen Hebelarm l₂:', `${m('M₂')} = ${f(`${p.F2} N`)} · ${l(`${fmt(p.l2 / 1000)} m`)} = ${m(`${fmt(M2)} N·m`)}`),
      [`Beide Kräfte drehen gleich herum. Darum zählst du zusammen. Die Wand hält mit ${m('M_E')} dagegen, im Bild der grüne Pfeil ${m('↺')}.`, mitZeilen(b, ['M_E = M₁ + M₂'])],
      ergibt(fertig, 'Resultat:', `${m('M_E')} = ${fmt(M1)} N·m + ${fmt(M2)} N·m = ${m(`${fmt(ME)} N·m`)}`),
      [`Kontrolle: Wären beide Kräfte ganz aussen, gäbe es ${fmt(((p.F1 + p.F2) * p.l2) / 1000)} N·m. F₁ greift aber näher an der Wand an. Also muss M_E kleiner sein. Stimmt.`, mitZeilen(fertig, [`grösstmöglich: ${fmt(((p.F1 + p.F2) * p.l2) / 1000)} N·m`, `gerechnet: ${fmt(ME)} N·m`])],
    ]);
  },

  d19: (p) => {
    const M1 = p.F1 * p.l1, F2 = M1 / p.l2;
    const b = () => B.winkelhebel(p, { F1: `F_1 = ${p.F1} N`, F2: 'F_2 = ?', l1: `l_1 = ${fmt(p.l1)} m`, l2: `l_2 = ${fmt(p.l2)} m` });
    const k = Math.min(230 / p.l1, 160 / p.l2), xe = 250 + Math.max(120, p.l1 * k), yt = 215 - Math.max(110, p.l2 * k);
    const d1 = dazu(b, (s) => bogen(s, 250, 215, 32, -72, -15, 'M_1 ↻', 306, 190));
    const d = dazu(d1, (s) => bogen(s, 250, 215, 38, -108, -165, 'M_2 ↺', 206, 190, { 'text-anchor': 'end' }));
    const fertig = tausche(d, ['F_2 = ?', `F_2 = ${fmt(F2)} N`]);
    return E([
      [gegGes(`${f(`F_1 = ${p.F1} N`)}, ${l(`l_1 = ${fmt(p.l1)} m`)}, ${l(`l_2 = ${fmt(p.l2)} m`)}`, `a) ${m('M_1')} in N·m, b) ${f('F_2')} in N`), nurBis(b, 'bauteil')],
      [`Der Hebel hat eine Ecke. Das ist egal. F_1 zeigt senkrecht nach unten, ihr Hebelarm ist waagrecht: ${l('l_1')}. Sie dreht ${m('↻')}.`, dazu(hebe(d1, `l_1 = ${fmt(p.l1)} m`), (s) => arm(s, 258, 215, xe, 215))],
      ergibt(d1, 'a)', `${m('M_1')} = ${f(`${p.F1} N`)} · ${l(`${fmt(p.l1)} m`)} = ${m(`${fmt(M1)} N·m`)}`),
      [`F_2 zieht waagrecht nach links. Ihr Hebelarm steht rechtwinklig dazu, also senkrecht: ${l('l_2')}. Sie dreht ${m('↺')} und hält dagegen.`, dazu(hebe(d, `l_2 = ${fmt(p.l2)} m`), (s) => arm(s, 250, 207, 250, yt))],
      [`Gleichgewicht: M_2 muss gleich gross sein wie M_1. Umstellen: Teile durch l_2: ${eq(`${f('F_2')} = ${m('M_1')} : ${l('l_2')}`)}`, mitZeilen(d, ['F_2 · l_2 = F_1 · l_1 = M_1', 'F_2 = M_1 : l_2'])],
      ergibt(fertig, 'b)', `${f('F_2')} = ${m(`${fmt(M1)} N·m`)} : ${l(`${fmt(p.l2)} m`)} = ${f(`${fmt(F2)} N`)}`),
      [`Kontrolle: l_2 ist ${fmt(p.l2 / p.l1)}-mal so lang wie l_1. F_2 ist ${fmt(p.F1 / F2)}-mal kleiner als F_1. Langer Arm, kleine Kraft: passt.`, mitZeilen(fertig, [`l_2 : l_1 = ${fmt(p.l2 / p.l1)}`, `F_1 : F_2 = ${fmt(p.F1 / F2)}`])],
    ]);
  },

  d20: (p) => {
    const M1 = (p.F1 * p.l1) / 1000, M2 = (p.F2 * p.l2) / 1000, M3x = (p.F3 * p.l3) / 1000, S = M1 - M2 - M3x;
    const b = () => B.hebel({ l1: p.l1, lr: p.l3 }, { f1: 'F_1', d1: `l_1 = ${p.l1}`, rechts: [[p.l2, 'F_2'], [p.l3, 'F_3']], masse: [[p.l2, `l_2 = ${p.l2}`, 0], [p.l3, `l_3 = ${p.l3}`, 1]] });
    const w = tausche(b, ['F_1', `F_1 = ${p.F1} N`]);
    const d1 = hebelDreh(w, p.l1, p.l3, '+ ↺'), d = hebelDreh(w, p.l1, p.l3, '+ ↺', '− ↻');
    const xD = 90 + (p.l1 * 460) / (p.l1 + p.l3);
    const ende = dazu(w, (s) => (S > 0 ? bogen(s, xD, 150, 40, -30, -150, 'dreht ↺', xD - 40, 96, { 'text-anchor': 'end' }) : bogen(s, xD, 150, 40, -150, -30, 'dreht ↻', xD + 40, 96)));
    return E([
      [gegGes(`${f(`F_1 = ${p.F1} N`)}, ${f(`F_2 = ${p.F2} N`)}, ${f(`F_3 = ${p.F3} N`)}, Längen in mm im Bild`, `a) ${m('ΣM(D)')}, b) Was macht der Hebel?`), nurBis(b, 'mass')],
      [`Vorzeichen festlegen: linksdrehend ist plus. F_1 liegt links von D und drückt nach unten: ${m('↺, also +')}.`, d1],
      [`F_2 und F_3 liegen rechts von D und drücken nach unten: ${m('↻, also −')}. Schreib die Vorzeichen auf, bevor du rechnest.`, mitZeilen(d, ['ΣM(D) = F_1 · l_1 − F_2 · l_2 − F_3 · l_3'])],
      rechne(hebe(d, `l_1 = ${p.l1}`), 'Das positive Moment, Länge in m:', `${m('M_1')} = ${p.F1} N · ${fmt(p.l1 / 1000)} m = ${m(`${fmt(M1)} N·m`)}`),
      [`Die negativen Momente: ${eq(`${m('M_2')} = ${p.F2} N · ${fmt(p.l2 / 1000)} m = ${m(`${fmt(M2)} N·m`)}`)}, ${eq(`${m('M_3')} = ${p.F3} N · ${fmt(p.l3 / 1000)} m = ${m(`${fmt(M3x)} N·m`)}`)}`, mitZeilen(hebe(d, `l_2 = ${p.l2}`, `l_3 = ${p.l3}`), [`M_2 = ${p.F2} N · ${fmt(p.l2 / 1000)} m = ${fmt(M2)} N·m`, `M_3 = ${p.F3} N · ${fmt(p.l3 / 1000)} m = ${fmt(M3x)} N·m`])],
      ergibt(d, 'a)', `${m('ΣM(D)')} = ${fmt(M1)} − ${fmt(M2)} − ${fmt(M3x)} = ${m(`${fmt(S)} N·m`)}`),
      [`b) Die Summe ist ${S > 0 ? 'positiv. Plus heisst links herum' : 'negativ. Minus heisst rechts herum'}: Der Hebel ${m(S > 0 ? 'dreht links herum ↺' : 'dreht rechts herum ↻')}.`, ende],
      [`Kontrolle ohne Vorzeichen: links ${fmt(M1)} N·m, rechts zusammen ${fmt(M2 + M3x)} N·m. ${S > 0 ? 'Links' : 'Rechts'} ist grösser und gewinnt. Gleichgewicht wäre nur bei gleichen Werten.`, mitZeilen(ende, [`↺ ${fmt(M1)} N·m`, `↻ ${fmt(M2 + M3x)} N·m`])],
    ]);
  },

  ...SCHRITTE_RB,
  ...SCHRITTE_VERKETTET,
  ...SCHRITTE_ABWECHSLUNG,
  ...SCHRITTE_AP,
};
