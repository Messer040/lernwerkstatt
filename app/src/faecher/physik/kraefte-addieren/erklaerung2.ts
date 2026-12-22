// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, r } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { dreieck, plan, weg } from '../kraefte-zerlegen/erklaerung-bilder';
import * as A from './bilder-ap';
import * as B from './bilder';
import * as Z from './erklaerung-bilder';
import { RB } from './rb';
import { r35, winkelZwischen } from './abgleich-ap';

const rad = (a: number) => (a * Math.PI) / 180, deg = (x: number) => (x * 180) / Math.PI;
const sin = (a: number) => Math.sin(rad(a)), cos = (a: number) => Math.cos(rad(a));
const rb = (id: string, p: unknown, was: 'draw' | 'loesungsbild' = 'draw'): Bild => () => RB.find((t) => t.id === id)![was]!(p as never);
const F_R = r('F_r'), FG = f('F_G');
const vz = (x: number, d = 1) => fmt(x, d).replace('-', '−');

/** Dreieck eines Strangs: senkrechter Anteil = Ankathete zu α : 2. */
const strang = (h: number, t: { A: string; H: string; w: string }) => dreieck(h, { G: 'waagrecht', ...t }, { art: 'auf', hell: ['G'] });

export const SCHRITTE: SchrittMap = {
  // ───────── Hubseil ─────────
  a9: (p) => {
    const W = [30, 60, 90, 120], Ft = `F = ${fmt(p.F)} kN`, G = (a: number) => fmt(2 * p.F * cos(a / 2), 2);
    return E([
      [gegGes(`${f(Ft)} je Strang, α = 30°, 60°, 90°, 120°`, `die zulässige ${f('Gewichtskraft F_G')} in kN`), Z.hub(60)],
      [`Zwei Stränge ziehen den Behälter nach oben. Jeder Strang darf höchstens mit ${f(Ft)} ziehen. Er zieht in Seilrichtung, also schräg.`, Z.hub(60, { F: Ft, FG: 'F_G = ?' })],
      [`Nur der senkrechte Anteil trägt. Die waagrechten Anteile ziehen gegeneinander und heben sich auf.`, Z.hub(60, { F: 'F', senk: 'trägt', FG: 'F_G = ?' })],
      [`Der Winkel α liegt zwischen den Strängen. Ein Strang steht nur α : 2 zur Senkrechten. Sein senkrechter Anteil ist die Ankathete: ${f('F')} · cos(α : 2).`, strang(30, { A: 'F · cos(α : 2)', H: Ft, w: 'α : 2' })],
      ...W.map((a): [string, Bild] => [
        `α = ${a}°, also α : 2 = ${a / 2}°: ${eq(`${FG} = 2 · ${fmt(p.F)} kN · cos ${a / 2}° = ${f(`${G(a)} kN`)}`)}`,
        mitZeilen(Z.hub(a, { F: 'F', FG: `F_G = ${G(a)} kN` }), [`F_G = 2 · ${fmt(p.F)} kN · cos ${a / 2}°`, `F_G = ${G(a)} kN`], { resultat: true }),
      ]),
      [`Kontrolle: Senkrechte Stränge trügen 2 · ${fmt(p.F)} = ${fmt(2 * p.F)} kN. Alle Resultate liegen darunter und werden mit α kleiner. Bei 120° ist cos 60° = 0,5. Dann bleibt nur ${fmt(p.F)} kN.`, Z.hub(120, { F: Ft, FG: `F_G = ${G(120)} kN` })],
    ], { falle: 'cos α statt cos(α : 2) rechnen. Bei 90° käme dann 0 heraus. Das kann nicht stimmen.' });
  },
  a11: (p) => {
    const c = p.FG / (2 * p.F), h = deg(Math.acos(c)), ct = fmt(c, 3), ht = fmt(h, 1), at = fmt(2 * h, 1), Ft = `F_max = ${fmt(p.F)} kN`, g = `F_G = ${p.FG} kN`;
    const d = (w: string) => strang(h, { A: `F_G : 2 = ${fmt(p.FG / 2)} kN`, H: Ft, w });
    return E([
      [gegGes(`${f(g)}, ${f(Ft)} je Strang`, 'der grösste Lastzugwinkel α'), Z.hub(80, { FG: g, w: 'α = ?' })],
      ['Umgekehrte Frage: Beide Kräfte sind bekannt, der Winkel fehlt. Je grösser α, desto stärker ziehen die Stränge. Gesucht ist die Grenze.', Z.hub(80, { F: Ft, FG: g, w: 'α = ?' })],
      [`Jeder Strang trägt senkrecht die halbe Last: ${p.FG} kN : 2 = ${fmt(p.FG / 2)} kN.`, Z.hub(80, { F: 'F_max', senk: 'F_G : 2', FG: g, w: 'α = ?' })],
      [`Dieser Anteil berührt den halben Winkel: Ankathete. ${f('F_max')} ist die Hypotenuse. Also cos(α : 2).`, d('α : 2 = ?')],
      [`Einsetzen: ${eq(`cos(α : 2) = ${p.FG} kN : (2 · ${fmt(p.F)} kN) = ${ct}`)}`, mitZeilen(d('α : 2 = ?'), ['cos(α : 2) = F_G : (2 · F_max)', `cos(α : 2) = ${p.FG} : ${fmt(2 * p.F)} = ${ct}`])],
      [`Mit cos⁻¹ am Taschenrechner: α : 2 = ${ht}°. Das ist erst der halbe Winkel.`, mitZeilen(d(`α : 2 = ${ht}°`), [`α : 2 = cos⁻¹(${ct}) = ${ht}°`])],
      [`Verdoppeln: ${eq(`α = 2 · ${ht}° = <b>${at}°</b>`)}`, mitZeilen(Z.hub(2 * h, { F: Ft, FG: g, w: `${at}°` }), [`α = 2 · ${ht}°`, `α = ${at}°`], { resultat: true })],
      [`Kontrolle: 2 · ${fmt(p.F)} kN · cos ${ht}° ≈ ${p.FG} kN = ${FG}. Bei einem grösseren Winkel wären die Stränge überlastet.`, Z.hub(2 * h, { F: Ft, FG: g, w: `${at}°` })],
    ], { falle: 'Beim halben Winkel aufhören. cos⁻¹ gibt α : 2, nicht α.' });
  },
  a16: (p) => {
    const h = p.al / 2, G = fmt(2 * p.F * cos(h), 1), Ft = `F = ${fmt(p.F)} kN`;
    return E([
      [gegGes(`${f(Ft)} je Strang, α = ${p.al}°. Ben sagt ${fmt(2 * p.F)} kN.`, 'Bens Fehler'), Z.hub(p.al, { F: Ft })],
      ['Ben zählt beide Strangkräfte einfach zusammen. Das geht nur, wenn beide in die gleiche Richtung ziehen, also senkrecht hängen.', Z.hub(8, { F: 'F', w: 'fast senkrecht', FG: `${fmt(2 * p.F)} kN` })],
      [`Hier stehen die Stränge schräg. Jeder ist ${h}° zur Senkrechten geneigt. Nur der senkrechte Anteil trägt.`, Z.hub(p.al, { F: 'F', senk: 'trägt' })],
      [`Der senkrechte Anteil ist die Ankathete zu ${h}°: ${fmt(p.F)} kN · cos ${h}° = ${fmt(p.F * cos(h), 2)} kN je Strang.`, strang(h, { A: `${fmt(p.F * cos(h), 2)} kN`, H: Ft, w: `${h}°` })],
      [`Richtig ist darum: ${eq(`${FG} = 2 · ${fmt(p.F)} kN · cos ${h}° = ${f(`${G} kN`)}`)}`, mitZeilen(Z.hub(p.al, { F: 'F', FG: `F_G = ${G} kN` }), [`F_G = 2 · ${fmt(p.F)} kN · cos ${h}°`, `F_G = ${G} kN`], { resultat: true })],
      [`Warum nicht einfach ${fmt(p.F)} kN? ${p.al === 120 ? 'Bei 120° stimmt der Zahlenwert zufällig, aber die Begründung «nicht verdoppeln» ist falsch.' : 'Zwei Stränge tragen zusammen mehr als einer. Das gilt erst bei 120°.'}`, Z.hub(p.al, { F: Ft, FG: `F_G = ${G} kN` })],
    ], { falle: 'Warnung: Wer mit 2 · F rechnet, überlastet das Seil. Die Last kann fallen.' });
  },

  // ───────── auf einer Linie ─────────
  a18: (p) => {
    const a = p.A.reduce((x: number, y: number) => x + y), b = p.B.reduce((x: number, y: number) => x + y), d = b - a, b0 = () => B.tau(p.A, p.B);
    const teamB = weg(b0, /^A\d/), teamA = weg(b0, /^B\d/);
    const w = (R?: string) => Z.folge([{ F: b, dir: 1, lab: `Team B: ${b} N` }, { F: a, dir: -1, lab: `Team A: ${a} N` }], { R });
    return E([
      [gegGes(`${f('Team A')} nach links: ${p.A.join(', ')} N. ${f('Team B')} nach rechts: ${p.B.join(', ')} N`, `a) Kraft Team A, b) Kraft Team B, c) ${F_R} (rechts = plus)`), b0],
      ['Alle ziehen am selben Seil, also auf einer Wirkungslinie. Fasse zuerst jedes Team zusammen. Innerhalb eines Teams helfen sich alle.', hebe(b0, 'Team A', 'Team B')],
      [`a) Team A: ${eq(`${p.A.join(' + ')} = ${f(`${a} N`)}`)} nach links.`, mitZeilen(teamA, [`${p.A.join(' N + ')} N`, `Team A = ${a} N`], { resultat: true })],
      [`b) Team B: ${eq(`${p.B.join(' + ')} = ${f(`${b} N`)}`)} nach rechts.`, mitZeilen(teamB, [`${p.B.join(' N + ')} N`, `Team B = ${b} N`], { resultat: true })],
      ['c) Die Teams ziehen gegeneinander. Rechts zählt plus, links zählt minus. Im Kräfteplan läuft der Pfeil von Team A zurück.', w()],
      [`${eq(`${F_R} = ${b} N − ${a} N = ${r(`${vz(d, 0)} N`)}`)}. ${d > 0 ? 'Plus: Team B gewinnt.' : 'Minus: F_r zeigt nach links. Team A gewinnt.'}`, mitZeilen(w(`${vz(d, 0)} N`), [`F_r = ${b} N − ${a} N`, `F_r = ${vz(d, 0)} N`], { resultat: true })],
      [`Kontrolle: Das schwächere Team plus der Unterschied gibt das stärkere: ${Math.min(a, b)} N + ${Math.abs(d)} N = ${Math.max(a, b)} N.`, w(`${vz(d, 0)} N`)],
    ], { falle: 'Alle sechs Kräfte zusammenzählen. Gegeneinander heisst abziehen.' });
  },
  a19: (p) => {
    const K = p.m * 9.81, H = p.mH * 9.81, k = fmt(K), h = fmt(H), s = fmt((K + H) / 1000, 2), b = () => B.haken(p);
    return E([
      [gegGes(`m = ${p.m} kg (Kiste), m_H = ${p.mH} kg (Haken), g = 9,81 m/s²`, `a) ${FG} Kiste, b) ${FG} Haken, c) ${f('Seilkraft F_S')} in kN`), nurBis(b, 'bauteil')],
      ['Frage dich: Was hängt alles unter dem Seil? Nicht nur die Kiste, auch der Haken. Beide Gewichtskräfte zeigen nach unten.', b],
      [`a) Kiste: ${eq(`${FG} = ${p.m} kg · 9,81 m/s² = ${f(`${k} N`)}`)}`, mitZeilen(Z.lasten({ K: `Kiste: ${k} N` }), [`F_G = ${p.m} kg · 9,81 m/s²`, `F_G Kiste = ${k} N`], { resultat: true })],
      [`b) Haken: ${eq(`${FG} = ${p.mH} kg · 9,81 m/s² = ${f(`${h} N`)}`)}`, mitZeilen(Z.lasten({ K: `Kiste: ${k} N`, H: `Haken: ${h} N` }), [`F_G = ${p.mH} kg · 9,81 m/s²`, `F_G Haken = ${h} N`], { resultat: true })],
      [`c) Beide zeigen in die gleiche Richtung: zusammenzählen. ${eq(`${f('F_S')} = ${k} N + ${h} N = ${fmt(K + H)} N`)}`, mitZeilen(Z.lasten({ K: `Kiste: ${k} N`, H: `Haken: ${h} N`, S: 'F_S = ?' }), [`F_S = ${k} N + ${h} N = ${fmt(K + H)} N`])],
      [`Einheit anpassen: ${eq(`${f('F_S')} = ${fmt(K + H)} N : 1000 = ${f(`${s} kN`)}`)}`, mitZeilen(Z.lasten({ K: `Kiste: ${k} N`, H: `Haken: ${h} N`, S: `F_S = ${s} kN` }), [`F_S = ${fmt(K + H)} N : 1000`, `F_S = ${s} kN`], { resultat: true })],
      [`Kontrolle mit der ganzen Masse: (${p.m} + ${p.mH}) kg · 9,81 m/s² = ${fmt(K + H)} N. Gleiches Resultat.`, tausche(b, ['F_S = ?', `F_S = ${s} kN`])],
    ], { falle: 'Den Haken vergessen. Das Seil trägt alles, was darunter hängt.' });
  },
  a20: (p) => {
    const an = p.F1 + p.F2, br = p.FW + p.FWi, R = an - br, Rt = `F_r = ${vz(R, 0)} kN`;
    const fs = [{ F: p.F1, dir: 1 as const, lab: `F_1 = ${p.F1} kN` }, { F: p.F2, dir: 1 as const, lab: `F_2 = ${p.F2} kN` }, { F: p.FW, dir: -1 as const, lab: `F_W = ${p.FW} kN` }, { F: p.FWi, dir: -1 as const, lab: `F_Wind = ${p.FWi} kN` }];
    const b = (n?: number) => Z.folge(fs, { n, R: Rt });
    return E([
      [gegGes(`${f(`F_1 = ${p.F1} kN`)}, ${f(`F_2 = ${p.F2} kN`)}, ${f(`F_W = ${p.FW} kN`)}, ${f(`F_Wind = ${p.FWi} kN`)}`, `a) Antrieb, b) Bremsen, c) ${F_R} in Fahrtrichtung`), () => B.wagen(fs)],
      ['Ordne jede Kraft: Hilft sie der Fahrt oder bremst sie? Ziehen vorne und Schieben hinten zeigen beide in Fahrtrichtung.', hebe(() => B.wagen(fs), `F_1 = ${p.F1} kN`, `F_2 = ${p.F2} kN`)],
      [`a) Antrieb: ${eq(`${p.F1} kN + ${p.F2} kN = ${f(`${an} kN`)}`)}. Im Kräfteplan hängen beide Pfeile nach rechts aneinander.`, mitZeilen(b(2), [`F_1 + F_2 = ${p.F1} kN + ${p.F2} kN`, `Antrieb = ${an} kN`], { resultat: true })],
      [`b) Wasser und Wind wirken entgegen: ${eq(`${p.FW} kN + ${p.FWi} kN = ${f(`${br} kN`)}`)}`, mitZeilen(hebe(Z.folge(fs), `F_W = ${p.FW} kN`, `F_Wind = ${p.FWi} kN`), [`F_W + F_Wind = ${p.FW} kN + ${p.FWi} kN`, `Bremsen = ${br} kN`], { resultat: true })],
      [`c) Im Plan laufen die Bremspfeile zurück. ${F_R} reicht vom Anfang bis zur letzten Spitze: ${eq(`${F_R} = ${an} kN − ${br} kN = ${r(`${vz(R, 0)} kN`)}`)}`, mitZeilen(b(), [`F_r = ${an} kN − ${br} kN`, Rt], { resultat: true })],
      [`Kontrolle: ${R > 0 ? `${br} kN + ${R} kN = ${an} kN, der Antrieb.` : `${an} kN + ${-R} kN = ${br} kN, die Bremskräfte.`} ${R > 0 ? 'F_r ist positiv. Das Schiff wird schneller.' : 'F_r ist negativ. Das Schiff wird gebremst.'}`, b()],
    ], { falle: 'F_2 abziehen, weil der Schlepper hinten ist. Er schiebt, also hilft er.' });
  },
  a21: (p) => {
    const S = p.FL + p.FRo + p.FAn, R = p.FM - S;
    const fs = (A0: number, lab: string) => [{ F: A0, dir: 1 as const, lab }, { F: p.FL, dir: -1 as const, lab: `F_L = ${p.FL} N` }, { F: p.FRo, dir: -1 as const, lab: `F_Roll = ${p.FRo} N` }, { F: p.FAn, dir: -1 as const, lab: `F_Anh = ${p.FAn} N` }];
    const b = (A0: number, lab: string, Rl: string) => Z.folge(fs(A0, lab), { R: Rl });
    return E([
      [gegGes(`${f(`F_L = ${p.FL} N`)}, ${f(`F_Roll = ${p.FRo} N`)}, ${f(`F_Anh = ${p.FAn} N`)}`, `a) ${f('Antriebskraft F_A')} bei konstanter Geschwindigkeit, b) ${F_R} bei ${p.FM} N Antrieb`), () => B.wagen(fs(S, 'F_A = ?'))],
      [`Das Schlüsselwort ist «konstante Geschwindigkeit». Der Bus wird weder schneller noch langsamer. Dann ist ${F_R} = 0.`, hebe(() => B.wagen(fs(S, 'F_A = ?')), 'F_A = ?')],
      [`Nach hinten wirken drei Kräfte: Luft, Rollen und der Anhänger. Der Antrieb muss alle drei aufheben.`, hebe(() => B.wagen(fs(S, 'F_A = ?')), `F_L = ${p.FL} N`, `F_Roll = ${p.FRo} N`, `F_Anh = ${p.FAn} N`)],
      [`a) ${eq(`${f('F_A')} = ${p.FL} N + ${p.FRo} N + ${p.FAn} N = ${f(`${S} N`)}`)}. Der Kräfteplan schliesst sich.`, mitZeilen(b(S, `F_A = ${S} N`, 'F_r = 0'), [`F_A = ${p.FL} N + ${p.FRo} N + ${p.FAn} N`, `F_A = ${S} N`], { resultat: true })],
      [`b) Der Fahrer gibt Gas: Antrieb jetzt ${p.FM} N. Die drei Bremskräfte bleiben gleich, zusammen ${S} N.`, () => B.wagen(fs(p.FM, `${p.FM} N`))],
      [`Übrig bleibt der Unterschied: ${eq(`${F_R} = ${p.FM} N − ${S} N = ${r(`${R} N`)}`)} nach vorne. Der Bus wird schneller.`, mitZeilen(b(p.FM, `${p.FM} N`, `F_r = ${R} N`), [`F_r = ${p.FM} N − ${S} N`, `F_r = ${R} N`], { resultat: true })],
      [`Kontrolle: Bremskräfte und Überschuss geben zusammen den Antrieb: ${S} N + ${R} N = ${p.FM} N.`, b(p.FM, `${p.FM} N`, `F_r = ${R} N`)],
    ], { falle: 'Den Anhänger vergessen. Auch er zieht nach hinten.' });
  },
  a22: (p) => {
    const R = p.F1 + p.F2 - p.F3, cm = (F: number) => fmt(F / p.sc);
    const fs = (L: boolean) => ([p.F1, p.F2, p.F3] as number[]).map((F, i) => ({ F, dir: (i < 2 ? 1 : -1) as 1 | -1, lab: L ? `${cm(F)} cm` : `F_${i + 1} = ${F} N` }));
    const b = (n: number | undefined, L: boolean, R?: string) => Z.folge(fs(L), { n, R }), b0 = () => B.wagen(fs(false));
    return E([
      [gegGes(`${f(`F_1 = ${p.F1} N`)}, ${f(`F_2 = ${p.F2} N`)} nach rechts, ${f(`F_3 = ${p.F3} N`)} nach links, 1 cm ≙ ${p.sc} N`, `a) ${l('Länge F_1')}, b) ${F_R}, c) ${l('Länge F_r')}`), b0],
      [`Der Massstab sagt: Jeder Zentimeter Pfeil steht für ${p.sc} N. Frage also: Wie oft passen ${p.sc} N in die Kraft? Das ist eine Division.`, hebe(b0, `F_1 = ${p.F1} N`)],
      [`a) ${eq(`${l('l')} = ${p.F1} N : ${p.sc} N/cm = ${l(`${cm(p.F1)} cm`)}`)}. Zeichne den Pfeil nach rechts.`, mitZeilen(b(1, true), [`l = ${p.F1} N : ${p.sc} N/cm`, `l = ${cm(p.F1)} cm`], { resultat: true })],
      [`${f('F_2')} an die Spitze anhängen: ${cm(p.F2)} cm nach rechts. Dann ${f('F_3')}: ${cm(p.F3)} cm zurück nach links.`, b(3, true)],
      [`b) Rechts plus, links minus: ${eq(`${F_R} = ${p.F1} + ${p.F2} − ${p.F3} = ${r(`${R} N`)}`)}`, mitZeilen(b(undefined, false, `F_r = ${R} N`), [`F_r = ${p.F1} N + ${p.F2} N − ${p.F3} N`, `F_r = ${R} N`], { resultat: true })],
      [`c) Gleicher Massstab auch für ${F_R}: ${eq(`${l('l')} = ${R} N : ${p.sc} N/cm = ${l(`${cm(R)} cm`)}`)}`, mitZeilen(b(undefined, true, `${cm(R)} cm`), [`l = ${R} N : ${p.sc} N/cm`, `l = ${cm(R)} cm`], { resultat: true })],
      [`Kontrolle nur mit Längen: ${cm(p.F1)} cm + ${cm(p.F2)} cm − ${cm(p.F3)} cm = ${cm(R)} cm. Zeichnung und Rechnung passen zusammen.`, b(undefined, true, `${cm(R)} cm`)],
    ]);
  },
  a25: (p) => {
    const g = (a: string, b: string) => ({ t: `Gleiche Richtung: zusammen ${p.S} N`, fs: [{ F: p.F1, dir: 1 as const, lab: a }, { F: p.F2, dir: 1 as const, lab: b }] });
    const u = (a: string, b: string) => ({ t: `Gegeneinander: übrig ${p.D} N`, fs: [{ F: p.F1, dir: 1 as const, lab: a }, { F: p.F2, dir: -1 as const, lab: b }] });
    const zwei = { t: `Beide Zeilen addiert: ${p.S + p.D} N`, fs: [{ F: p.F1, dir: 1 as const, lab: 'F_1' }, { F: p.F1, dir: 1 as const, lab: 'F_1' }] };
    const f1 = `F_1 = ${p.F1} N`, f2 = `F_2 = ${p.F2} N`;
    return E([
      [gegGes(`gleiche Richtung ${r(`F_r = ${p.S} N`)}, gegeneinander ${r(`F_r = ${p.D} N`)}, F_1 ist grösser`, `a) ${f('F_1')}, b) ${f('F_2')}`), Z.ketten([g('F_1', 'F_2')])],
      [`Erster Fall: Die Pfeile hängen hintereinander. Also gilt ${f('F_1')} + ${f('F_2')} = ${p.S} N.`, mitZeilen(Z.ketten([g('F_1', 'F_2')]), [`F_1 + F_2 = ${p.S} N`])],
      [`Zweiter Fall: ${f('F_2')} läuft zurück. Also gilt ${f('F_1')} − ${f('F_2')} = ${p.D} N.`, mitZeilen(Z.ketten([g('F_1', 'F_2'), u('F_1', 'F_2')]), [`F_1 + F_2 = ${p.S} N`, `F_1 − F_2 = ${p.D} N`])],
      [`Zwei Unbekannte, zwei Gleichungen. Addiere beide: einmal + ${f('F_2')}, einmal − ${f('F_2')}. ${f('F_2')} fällt weg, übrig bleibt 2 · ${f('F_1')}.`, mitZeilen(Z.ketten([zwei]), [`2 · F_1 = ${p.S} N + ${p.D} N = ${p.S + p.D} N`])],
      [`a) Durch 2 teilen: ${eq(`${f('F_1')} = ${p.S + p.D} N : 2 = ${f(`${p.F1} N`)}`)}`, mitZeilen(Z.ketten([g(f1, 'F_2'), u(f1, 'F_2')]), [`F_1 = ${p.S + p.D} N : 2`, f1], { resultat: true })],
      [`b) In die erste Gleichung einsetzen: ${eq(`${f('F_2')} = ${p.S} N − ${p.F1} N = ${f(`${p.F2} N`)}`)}`, mitZeilen(Z.ketten([g(f1, f2)]), [`F_2 = ${p.S} N − ${p.F1} N`, f2], { resultat: true })],
      [`Kontrolle mit der zweiten Gleichung: ${p.F1} N − ${p.F2} N = ${p.D} N. Stimmt.`, Z.ketten([g(f1, f2), u(f1, f2)])],
    ], { falle: `Einfach ${p.S} N : 2 rechnen. Das gilt nur, wenn beide Kräfte gleich gross sind.` });
  },
  a33: (p) => {
    const b = (n: number): Bild => () => {
      const s = A.masten(p);
      [...s.querySelectorAll('text')].filter((t) => /^Mast/.test(t.textContent ?? '')).slice(0, n).forEach((t, i) => { t.textContent = ({ zug: 'Zug', druck: 'Druck', biegung: 'Biegung' } as Record<string, string>)[p.arten[i]]; });
      return s;
    };
    const T: Record<string, string> = {
      zug: 'Der Pfeil liegt längs des Masts und zeigt von ihm weg. Die Kraft streckt den Mast: <b>Zug</b>.',
      druck: 'Der Pfeil liegt längs des Masts und zeigt auf ihn zu. Die Kraft staucht den Mast: <b>Druck</b>.',
      biegung: 'Der Pfeil steht quer zum Mast. Die Kraft hat einen Hebelarm bis zum Boden und krümmt den Mast: <b>Biegung</b>.',
    };
    return E([
      [`<b>Gegeben:</b> drei gleiche Masten, überall ${f(`F = ${p.F} N`)}<br><b>Gesucht:</b> a) bis c) die Beanspruchung, d) der Grund für den Unterschied`, nurBis(b(0), 'bauteil')],
      ['Zwei Fragen helfen: Liegt der Pfeil längs oder quer zum Mast? Und zeigt er vom Mast weg oder auf ihn zu?', b(0)],
      ...p.arten.map((a: string, i: number): [string, Bild] => [`${'abc'[i]}) Mast ${i + 1}: ${T[a]}`, Z.mastRahmen(b(i + 1), i)]),
      [`d) Betrag und Mast sind überall gleich. Verschieden ist nur die <b>Richtung</b> der Kraft. Darum ist auch die Wirkung verschieden.`, b(3)],
      ['Torsion passt nirgends. Dafür müsste ein Drehmoment den Mast um seine Längsachse verdrehen. Merke: Zu einer Kraft gehören Betrag, Richtung und Angriffspunkt.', hebe(b(3), 'Zug', 'Druck', 'Biegung')],
    ], { falle: 'Nur auf den Betrag schauen. Gleich viel Newton heisst nicht gleiche Wirkung.' });
  },

  // ───────── rechtwinklig ─────────
  a23: (p) => {
    const R = Math.hypot(p.F1, p.F2), a = fmt(deg(Math.atan2(p.F2, p.F1)), 1), Rt = fmt(R);
    const q = [{ F: p.F1, a: 0, lab: `F_1 = ${p.F1} N` }, { F: p.F2, a: 90, lab: `F_2 = ${p.F2} N` }];
    return E([
      [gegGes(`${f(`F_1 = ${p.F1} N`)}, ${f(`F_2 = ${p.F2} N`)}, rechter Winkel`, `a) ${F_R}, b) Winkel α zwischen ${F_R} und ${f('F_1')}`), () => B.rechtwinklig(p, 0)],
      ['Beide ziehen am selben Punkt. Ergänze die zwei Kräfte zu einem Rechteck. Die Kiste bewegt sich in Richtung der Diagonale.', () => B.rechtwinklig(p, 1)],
      [`Im Kräfteplan hängt ${f('F_2')} an der Spitze von ${f('F_1')}. Es entsteht ein rechtwinkliges Dreieck. ${F_R} ist die Hypotenuse.`, plan(q, { R: 'F_r = ?', winkel: [[0, 'α']] })],
      [`a) Pythagoras: ${eq(`${F_R} = √(${p.F1}² + ${p.F2}²) N = ${r(`${Rt} N`)}`)}`, mitZeilen(plan(q, { R: `F_r = ${Rt} N`, winkel: [[0, 'α']] }), [`F_r = √(${p.F1}² + ${p.F2}²) N`, `F_r = ${Rt} N`], { resultat: true })],
      [`b) Vom Winkel α aus: ${f('F_2')} liegt gegenüber, ${f('F_1')} liegt an. Also tan α = ${f('F_2')} : ${f('F_1')}.`, dreieck(deg(Math.atan2(p.F2, p.F1)), { A: `F_1 = ${p.F1} N`, G: `F_2 = ${p.F2} N`, w: 'α = ?' })],
      [`${eq(`tan α = ${p.F2} : ${p.F1} = ${fmt(p.F2 / p.F1, 3)}`)}, mit tan⁻¹ folgt ${eq(`α = <b>${a}°</b>`)}`, mitZeilen(plan(q, { R: `F_r = ${Rt} N`, winkel: [[0, 'α']] }), [`tan α = ${p.F2} N : ${p.F1} N = ${fmt(p.F2 / p.F1, 3)}`, `α = ${a}°`], { resultat: true })],
      [`Kontrolle: ${Rt} N · cos ${a}° ≈ ${p.F1} N = ${f('F_1')}. Und ${F_R} ist grösser als jede Kraft, aber kleiner als die Summe ${p.F1 + p.F2} N.`, () => B.rechtwinklig(p, 2)],
    ]);
  },
  a24: (p) => {
    const x = p.F1 - p.F3, R = Math.hypot(x, p.F2), Rt = fmt(R), a = fmt(deg(Math.atan2(p.F2, x)), 1), b = () => B.knoten(p);
    const q = [{ F: x, a: 0, lab: `F_x = ${x} N` }, { F: p.F2, a: 90, lab: `F_2 = ${p.F2} N` }];
    const pl = (Rl: string) => plan(q, { R: Rl, winkel: [[0, 'α']] });
    return E([
      [gegGes(`${f(`F_1 = ${p.F1} N`)} rechts, ${f(`F_3 = ${p.F3} N`)} links, ${f(`F_2 = ${p.F2} N`)} oben`, `a) ${f('F_x')}, b) ${F_R}, c) Winkel α zur Waagrechten`), b],
      [`Drei Kräfte auf einmal gehen nicht mit Pythagoras. Fasse zuerst zusammen, was auf einer Linie liegt: ${f('F_1')} und ${f('F_3')}.`, hebe(b, `F_1 = ${p.F1} N`, `F_3 = ${p.F3} N`)],
      [`a) Sie ziehen gegeneinander: ${eq(`${f('F_x')} = ${p.F1} N − ${p.F3} N = ${f(`${x} N`)}`)} nach rechts.`, mitZeilen(Z.ketten([{ t: 'Waagrecht', fs: [{ F: p.F1, dir: 1, lab: `F_1 = ${p.F1} N` }, { F: p.F3, dir: -1, lab: `F_3 = ${p.F3} N` }] }]), [`F_x = ${p.F1} N − ${p.F3} N`, `F_x = ${x} N`], { resultat: true })],
      [`Jetzt sind es nur noch zwei Kräfte, und sie stehen rechtwinklig. Hänge ${f('F_2')} an ${f('F_x')} an.`, pl('F_r = ?')],
      [`b) Pythagoras: ${eq(`${F_R} = √(${x}² + ${p.F2}²) N = ${r(`${Rt} N`)}`)}`, mitZeilen(pl(`F_r = ${Rt} N`), [`F_r = √(${x}² + ${p.F2}²) N`, `F_r = ${Rt} N`], { resultat: true })],
      [`c) ${f('F_2')} liegt α gegenüber, ${f('F_x')} liegt an: ${eq(`tan α = ${p.F2} : ${x} = ${fmt(p.F2 / x, 3)}`)}, also ${eq(`α = <b>${a}°</b>`)}`, mitZeilen(pl(`F_r = ${Rt} N`), [`tan α = ${p.F2} N : ${x} N = ${fmt(p.F2 / x, 3)}`, `α = ${a}°`], { resultat: true })],
      [`Kontrolle: ${Rt} N · sin ${a}° ≈ ${p.F2} N = ${f('F_2')}. ${F_R} zeigt nach rechts oben, weil ${f('F_1')} grösser ist als ${f('F_3')}.`, Z.stern([{ F: p.F1, a: 0, lab: 'F_1' }, { F: p.F3, a: 180, lab: 'F_3' }, { F: p.F2, a: 90, lab: '' }], { res: { F: R, a: deg(Math.atan2(p.F2, x)), lab: `F_r = ${Rt} N` } })],
    ], { falle: 'F_3 vergessen und nur mit F_1 und F_2 rechnen.' });
  },
  a28: (p) => {
    const R = Math.hypot(p.Fc, p.Ff), Rt = fmt(R), a0 = deg(Math.atan(p.Fc / p.Ff)), a = fmt(a0, 1), c = `F_c = ${fmt(p.Fc)} N`, v = `F_f = ${fmt(p.Ff)} N`, b = rb('a28', p), s = rb('a28', p, 'loesungsbild');
    return E([
      [gegGes(`${f(c)}, ${f(v)}, rechtwinklig`, `a) ${F_R}, b) Winkel α zwischen ${F_R} und ${f('F_f')}`), nurBis(b, 'bauteil')],
      [`Beide Kräfte greifen an der Schneide an. ${f('F_c')} drückt den Meissel nach unten, ${f('F_f')} schiebt ihn zurück.`, b],
      [`Rechter Winkel zwischen den Kräften: Das Parallelogramm ist ein Rechteck. ${F_R} ist die Diagonale.`, s],
      [`a) Pythagoras: ${eq(`${F_R} = √(${fmt(p.Fc)}² + ${fmt(p.Ff)}²) N = ${r(`${Rt} N`)}`)}`, mitZeilen(tausche(s, ['F_r', `F_r = ${Rt} N`]), [`F_r = √(${fmt(p.Fc)}² + ${fmt(p.Ff)}²) N`, `F_r = ${Rt} N`], { resultat: true })],
      [`b) α liegt bei ${f('F_f')}. Also ist ${f('F_f')} die Ankathete und ${f('F_c')} die Gegenkathete: tan α = ${f('F_c')} : ${f('F_f')}.`, dreieck(a0, { A: v, G: c, H: 'F_r', w: 'α = ?' })],
      [`${eq(`tan α = ${fmt(p.Fc)} N : ${fmt(p.Ff)} N = ${fmt(p.Fc / p.Ff, 3)}`)}, also ${eq(`α = <b>${a}°</b>`)}`, mitZeilen(tausche(s, ['F_r', `F_r = ${Rt} N`]), [`tan α = ${fmt(p.Fc)} N : ${fmt(p.Ff)} N = ${fmt(p.Fc / p.Ff, 3)}`, `α = ${a}°`], { resultat: true })],
      [`Kontrolle: ${Rt} N · sin ${a}° ≈ ${fmt(p.Fc)} N = ${f('F_c')}. α muss über 45° liegen, weil ${f('F_c')} grösser ist als ${f('F_f')}.`, tausche(s, ['F_r', `F_r = ${Rt} N`])],
    ], { falle: 'Den Winkel zur falschen Kraft rechnen. Gefragt ist α zwischen F_r und F_f.' });
  },
  a34: (p) => {
    const h = Math.hypot(p.Ff, p.Fp), R = Math.hypot(p.Fc, h / 1000), ht = fmt(h), hk = fmt(h / 1000, 2), Rt = fmt(R, 2), c = `F_c = ${fmt(p.Fc)} kN`, v = `F_f = ${p.Ff} N`, q = `F_p = ${p.Fp} N`;
    const b = () => A.drehmeissel({ Fc: c, Ff: v, Fp: q });
    const d1 = (H: string) => dreieck(deg(Math.atan2(p.Fp, p.Ff)), { A: v, G: q, H, w: '' }, { titel: 'In der waagrechten Ebene' });
    const d2 = (H: string) => dreieck(deg(Math.atan2(p.Fc * 1000, h)), { A: `F_fp = ${hk} kN`, G: c, H, w: '' }, { titel: 'Senkrecht dazu' });
    return E([
      [gegGes(`${f(c)}, ${f(v)}, ${f(q)}, alle rechtwinklig zueinander`, `a) ${r('F_fp')} aus F_f und F_p, b) ${F_R}`), b],
      [`Drei Kräfte im Raum löst man in zwei Schritten. Zuerst ${f('F_f')} und ${f('F_p')}. Beide liegen in der waagrechten Ebene.`, weg(b, c)],
      [`a) Sie stehen rechtwinklig: Pythagoras. ${eq(`${r('F_fp')} = √(${p.Ff}² + ${p.Fp}²) N = ${r(`${ht} N`)}`)}`, mitZeilen(d1(`F_fp = ${ht} N`), [`F_fp = √(${p.Ff}² + ${p.Fp}²) N`, `F_fp = ${ht} N`], { resultat: true })],
      [`Einheit anpassen: ${f('F_c')} steht in kN. Also ${ht} N : 1000 = ${hk} kN.`, mitZeilen(d1(`F_fp = ${ht} N`), [`F_fp = ${ht} N : 1000 = ${hk} kN`])],
      [`b) ${f('F_c')} steht rechtwinklig auf der ganzen Ebene, also auch auf ${r('F_fp')}. Das gibt nochmals ein rechtwinkliges Dreieck.`, d2('F_r = ?')],
      [`Nochmals Pythagoras: ${eq(`${F_R} = √(${fmt(p.Fc)}² + ${hk}²) kN = ${r(`${Rt} kN`)}`)}`, mitZeilen(d2(`F_r = ${Rt} kN`), [`F_r = √(${fmt(p.Fc)}² + ${hk}²) kN`, `F_r = ${Rt} kN`], { resultat: true })],
      [`Kontrolle in einem Schritt: √(${fmt(p.Fc)}² + ${fmt(p.Ff / 1000)}² + ${fmt(p.Fp / 1000)}²) = ${Rt} kN. ${F_R} ist nur wenig grösser als ${f('F_c')}. Kleine Kräfte zählen im Quadrat fast nichts.`, () => A.drehmeissel({ Fc: 'F_c', Ff: 'F_f', Fp: 'F_p', Fr: `F_r = ${Rt} kN` })],
    ], { falle: 'kN und N mischen. Zuerst alles in die gleiche Einheit bringen.' });
  },

  // ───────── Komponenten ─────────
  a26: (p) => {
    const c1 = p.F1 * cos(p.a1), s1 = p.F1 * sin(p.a1), c2 = p.F2 * cos(p.a2), s2 = p.F2 * sin(p.a2), X = c1 - c2, Y = s1 + s2, R = Math.hypot(X, Y), a = deg(Math.atan(Y / Math.abs(X))), Rt = fmt(R), n = (x: number) => fmt(x, 1);
    const q1 = { F: p.F1, a: p.a1, lab: 'F_1' }, q2 = { F: p.F2, a: 180 - p.a2, lab: 'F_2' }, b = () => B.komponenten(p);
    const pl = (Rl: string) => plan([{ F: Math.abs(X), a: X > 0 ? 0 : 180, lab: `${n(Math.abs(X))} N` }, { F: Y, a: 90, lab: `${n(Y)} N` }], { R: Rl, titel: 'Summen aneinanderhängen', winkel: [[0, 'α_r']] });
    return E([
      [gegGes(`${f(`F_1 = ${p.F1} N`)}, α_1 = ${p.a1}°, ${f(`F_2 = ${p.F2} N`)}, α_2 = ${p.a2}°`, `a) ΣF_x, b) ΣF_y, c) ${F_R}, d) α_r`), b],
      [`Zwei schräge Kräfte kann man nicht direkt addieren. Zerlege jede in einen waagrechten und einen senkrechten Teil. Zuerst ${f('F_1')}: beide Teile sind positiv.`, Z.stern([{ ...q1, x: 'F_1x', y: 'F_1y' }])],
      [`${eq(`${f('F_1x')} = ${p.F1} N · cos ${p.a1}° = ${n(c1)} N`)} und ${eq(`${f('F_1y')} = ${p.F1} N · sin ${p.a1}° = ${n(s1)} N`)}`, Z.stern([{ ...q1, x: `${n(c1)} N`, y: `${n(s1)} N` }])],
      [`${f('F_2')} zeigt nach links oben. Ihr waagrechter Teil ist darum negativ: ${eq(`${f('F_2x')} = −${n(c2)} N`)}, ${eq(`${f('F_2y')} = ${n(s2)} N`)}`, Z.stern([q1, { ...q2, x: `−${n(c2)} N`, y: `${n(s2)} N` }])],
      [`a) Waagrecht: ${eq(`ΣF_x = ${n(c1)} N − ${n(c2)} N = <b>${vz(X)} N</b>`)}. b) Senkrecht: ${eq(`ΣF_y = ${n(s1)} N + ${n(s2)} N = <b>${n(Y)} N</b>`)}`, mitZeilen(Z.stern([q1, q2]), [`ΣF_x = ${n(c1)} N − ${n(c2)} N = ${vz(X)} N`, `ΣF_y = ${n(s1)} N + ${n(s2)} N = ${n(Y)} N`], { resultat: true })],
      [`c) Jetzt sind es zwei rechtwinklige Kräfte: ${eq(`${F_R} = √(${n(Math.abs(X))}² + ${n(Y)}²) N = ${r(`${Rt} N`)}`)}`, mitZeilen(pl(`F_r = ${Rt} N`), [`F_r = √(${n(Math.abs(X))}² + ${n(Y)}²) N`, `F_r = ${Rt} N`], { resultat: true })],
      [`d) ${eq(`tan α_r = ${n(Y)} : ${n(Math.abs(X))} = ${fmt(Y / Math.abs(X), 3)}`)}, also ${eq(`α_r = <b>${n(a)}°</b>`)}. ${F_R} zeigt nach ${X > 0 ? 'rechts' : 'links'} oben, weil ΣF_x ${X > 0 ? 'positiv' : 'negativ'} ist.`, mitZeilen(pl(`F_r = ${Rt} N`), [`tan α_r = ${n(Y)} : ${n(Math.abs(X))}`, `α_r = ${n(a)}°`], { resultat: true })],
      [`Kontrolle: ${Rt} N · sin ${n(a)}° ≈ ${n(Y)} N = ΣF_y. ${F_R} liegt zwischen den beiden Seilen und ist kleiner als ${p.F1 + p.F2} N.`, () => B.komponenten(p, { res: { F: R, a: X > 0 ? a : 180 - a, lab: `F_r = ${Rt} N` } })],
    ]);
  },
  a35: (p) => {
    const q = r35(p), x2 = fmt(p.F2 * cos(p.a2), 1), x3 = fmt(p.F3 * cos(p.a3), 1), y2 = fmt(p.F2 * sin(p.a2), 1), y3 = fmt(p.F3 * sin(p.a3), 1), Rt = fmt(q.F, 1), X = fmt(Math.abs(q.x), 1), Y = fmt(Math.abs(q.y), 1);
    const k1 = { F: p.F1, a: 0, lab: 'F_1' }, k2 = { F: p.F2, a: 180 + p.a2, lab: 'F_2' }, k3 = { F: p.F3, a: 180 - p.a3, lab: 'F_3' };
    const wo = `${q.x > 0 ? 'rechts' : 'links'} ${q.y > 0 ? 'oben' : 'unten'}`;
    return E([
      [gegGes(`${f(`F_1 = ${p.F1} N`)} rechts, ${f(`F_2 = ${p.F2} N`)} links unten ${p.a2}°, ${f(`F_3 = ${p.F3} N`)} links oben ${p.a3}°`, `a) ΣF_x, b) ΣF_y, c) ${F_R}, d) Richtung`), Z.stern([k1, k2, k3], { titel: 'Mast von oben', nur: 1 })],
      ['Skizze zuerst: Der Mast ist ein Punkt. Trage die drei Pfeile aus der Tabelle ein. So siehst du sofort die Vorzeichen.', Z.stern([k1, k2, k3], { titel: 'Mast von oben' })],
      [`${f('F_1')} liegt auf der x-Achse: nur ein x-Teil, +${p.F1} N. ${f('F_2')} zeigt nach links unten. Beide Teile sind negativ: −${x2} N und −${y2} N.`, Z.stern([k1, { ...k2, x: `−${x2} N`, y: `−${y2} N` }])],
      [`${f('F_3')} zeigt nach links oben. Der x-Teil ist negativ (−${x3} N), der y-Teil positiv (+${y3} N).`, Z.stern([k1, { ...k3, x: `−${x3} N`, y: `${y3} N` }])],
      [`a) ${eq(`ΣF_x = ${p.F1} − ${x2} − ${x3} = <b>${vz(q.x)} N</b>`)}`, mitZeilen(Z.stern([k1, k2, k3]), [`ΣF_x = ${p.F1} N − ${x2} N − ${x3} N`, `ΣF_x = ${vz(q.x)} N`], { resultat: true })],
      [`b) ${eq(`ΣF_y = ${y3} − ${y2} = <b>${vz(q.y)} N</b>`)}`, mitZeilen(Z.stern([k1, k2, k3]), [`ΣF_y = ${y3} N − ${y2} N`, `ΣF_y = ${vz(q.y)} N`], { resultat: true })],
      [`c) Die beiden Summen stehen rechtwinklig: ${eq(`${F_R} = √(${X}² + ${Y}²) N = ${r(`${Rt} N`)}`)}`, mitZeilen(plan([{ F: Math.abs(q.x), a: q.x > 0 ? 0 : 180, lab: `ΣF_x` }, { F: Math.abs(q.y), a: q.y > 0 ? 90 : -90, lab: `ΣF_y` }], { R: `F_r = ${Rt} N`, titel: ' ' }), [`F_r = √(${X}² + ${Y}²) N`, `F_r = ${Rt} N`], { resultat: true })],
      [`d) Vorzeichen lesen: ΣF_x ist ${q.x > 0 ? 'positiv, also rechts' : 'negativ, also links'}. ΣF_y ist ${q.y > 0 ? 'positiv, also oben' : 'negativ, also unten'}. Der Mast wird nach <b>${wo}</b> gebogen.`, Z.stern([{ F: Math.abs(q.x), a: q.x > 0 ? 0 : 180, lab: 'ΣF_x' }, { F: Math.abs(q.y), a: q.y > 0 ? 90 : 270, lab: 'ΣF_y' }], { titel: 'Mast von oben', res: { F: q.F, a: deg(Math.atan2(q.y, q.x)), lab: 'F_r' } })],
      [`Kontrolle: Im Kräfteplan hängen die drei Pfeile aneinander. ${F_R} von A nach E zeigt auch nach ${wo} und ist ${Rt} N gross.`, plan([k1, k2, k3], { R: 'F_r', titel: 'Kräfteplan (von oben)' })],
    ], { falle: 'Vorzeichen vergessen. Der Taschenrechner kennt links und unten nicht, das sagt dir die Skizze.' });
  },

  // ───────── Kräfteplan und Winkel ─────────
  a27: (p) => {
    const x = p.F1 * cos(p.a1) + p.F2 * cos(p.a2), y = p.F1 * sin(p.a1) - p.F2 * sin(p.a2), R = Math.hypot(x, y), a = fmt(deg(Math.atan2(y, x)), 1), lr = Math.round(R / 10);
    const q = (u: string, v: string) => [{ F: p.F1, a: p.a1, lab: u }, { F: p.F2, a: -p.a2, lab: v }], l1 = `${fmt(p.F1 / 10)} mm`, l2 = `${fmt(p.F2 / 10)} mm`;
    const pl = (u: string, v: string, o: Parameters<typeof plan>[1]) => plan(q(u, v), { Mk: 10, titel: 'Kräfteplan', ...o });
    return E([
      [gegGes(`${f(`F_1 = ${p.F1} N`)} ${p.a1}° nach oben, ${f(`F_2 = ${p.F2} N`)} ${p.a2}° nach unten, M_k = 10 N/mm, ${l(`l_r = ${lr} mm`)} gemessen`, `a) ${l('l_1')}, b) ${l('l_2')}, c) ${F_R}, d) α_r`), Z.stern([{ F: p.F1, a: p.a1, lab: `F_1 = ${p.F1} N` }, { F: p.F2, a: -p.a2, lab: `F_2 = ${p.F2} N` }], { titel: 'Haken mit zwei Seilen' })],
      [`a) 10 N werden 1 mm lang. ${eq(`${l('l_1')} = ${p.F1} N : 10 N/mm = ${l(l1)}`)}. Zeichne ihn ${p.a1}° nach oben.`, mitZeilen(pl(l1, '', { R: 'F_r', n: 1 }), [`l_1 = ${p.F1} N : 10 N/mm`, `l_1 = ${l1}`], { resultat: true })],
      [`b) ${eq(`${l('l_2')} = ${p.F2} N : 10 N/mm = ${l(l2)}`)}. Hänge ihn an die Spitze von ${f('F_1')}, ${p.a2}° nach unten.`, mitZeilen(pl(l1, l2, { n: 2 }), [`l_2 = ${p.F2} N : 10 N/mm`, `l_2 = ${l2}`], { resultat: true })],
      [`c) ${F_R} geht vom Anfang A zum Ende E. Gemessen: ${lr} mm. Zurückrechnen heisst mal: ${eq(`${F_R} = ${lr} mm · 10 N/mm = ${r(`${lr * 10} N`)}`)}`, mitZeilen(pl('F_1', 'F_2', { R: `${lr} mm` }), [`F_r = ${lr} mm · 10 N/mm`, `F_r = ${lr * 10} N`], { resultat: true })],
      [`d) Für den genauen Winkel in waagrecht und senkrecht zerlegen. Waagrecht helfen sich beide: ${p.F1} · cos ${p.a1}° + ${p.F2} · cos ${p.a2}° = ${fmt(x, 1)} N.`, Z.stern([{ F: p.F1, a: p.a1, lab: 'F_1', x: `${fmt(p.F1 * cos(p.a1), 1)} N`, y: `${fmt(p.F1 * sin(p.a1), 1)} N` }])],
      [`Senkrecht ziehen sie gegeneinander: ${p.F1} · sin ${p.a1}° − ${p.F2} · sin ${p.a2}° = ${fmt(y, 1)} N nach oben.`, Z.stern([{ F: p.F2, a: -p.a2, lab: 'F_2', x: `${fmt(p.F2 * cos(p.a2), 1)} N`, y: `${fmt(p.F2 * sin(p.a2), 1)} N` }])],
      [`${eq(`tan α_r = ${fmt(y, 1)} : ${fmt(x, 1)} = ${fmt(y / x, 3)}`)}, also ${eq(`α_r = <b>${a}°</b>`)} über der Waagrechten.`, mitZeilen(dreieck(deg(Math.atan2(y, x)), { A: `${fmt(x, 1)} N`, G: `${fmt(y, 1)} N`, H: 'F_r', w: 'α_r' }, { hell: ['A', 'G'] }), [`tan α_r = ${fmt(y, 1)} : ${fmt(x, 1)}`, `α_r = ${a}°`], { resultat: true })],
      [`Kontrolle: Gerechnet ist ${F_R} = √(${fmt(x, 1)}² + ${fmt(y, 1)}²) = ${fmt(R, 1)} N. Aus dem Plan kamen ${lr * 10} N. Zeichnen ist nur auf etwa 1 mm genau.`, pl('F_1', 'F_2', { R: `F_r = ${lr * 10} N` })],
    ]);
  },
  a29: (p) => {
    const g = p.g1 + p.g2, R = Math.sqrt(p.F1 ** 2 + p.F2 ** 2 + 2 * p.F1 * p.F2 * cos(g)), Rt = fmt(R, 1), de = deg(Math.asin((p.F2 * sin(g)) / R)), l1 = `${fmt(p.F1 / p.MF, 2)} cm`, l2 = `${fmt(p.F2 / p.MF, 2)} cm`;
    const b = rb('a29', p), q = (u: string, v: string) => [{ F: p.F1, a: 180 + p.g1, lab: u }, { F: p.F2, a: 180 - p.g2, lab: v }], T = `Kräfteplan, 1 cm ≙ ${p.MF} kN`;
    return E([
      [gegGes(`${f(`F_1 = ${p.F1} kN`)} (${p.g1}° darunter), ${f(`F_2 = ${p.F2} kN`)} (${p.g2}° darüber), 1 cm ≙ ${p.MF} kN`, `a) ${l('l_1')}, b) ${l('l_2')}, c) ${F_R}, d) δ zu ${f('F_1')}`), b],
      [`a) Jeder Zentimeter steht für ${p.MF} kN: ${eq(`${l('l_1')} = ${p.F1} kN : ${p.MF} kN/cm = ${l(l1)}`)}. Zeichne ${f('F_1')} parallel zum Seil.`, mitZeilen(plan(q(l1, ''), { R: 'F_r', n: 1, titel: T }), [`l_1 = ${p.F1} kN : ${p.MF} kN/cm`, `l_1 = ${l1}`], { resultat: true })],
      [`b) ${eq(`${l('l_2')} = ${p.F2} kN : ${p.MF} kN/cm = ${l(l2)}`)}. An die Spitze von ${f('F_1')} anhängen.`, mitZeilen(plan(q(l1, l2), { titel: T }), [`l_2 = ${p.F2} kN : ${p.MF} kN/cm`, `l_2 = ${l2}`], { resultat: true })],
      [`Zwischen den Seilen liegt γ = ${p.g1}° + ${p.g2}° = ${g}°. Im Kräfteplan liegt zwischen den Pfeilen aber 180° − ${g}° = ${180 - g}°. Mit γ gerechnet steht darum im Kosinussatz ein Plus.`, plan(q('F_1', 'F_2'), { R: 'F_r = ?', winkel: [[1, `${180 - g}°`]], titel: T })],
      [`c) ${eq(`${F_R} = √(${p.F1}² + ${p.F2}² + 2 · ${p.F1} · ${p.F2} · cos ${g}°) kN = ${r(`${Rt} kN`)}`)}`, mitZeilen(plan(q('F_1', 'F_2'), { R: `F_r = ${Rt} kN`, titel: T }), [`F_r² = ${p.F1}² + ${p.F2}² + 2 · ${p.F1} · ${p.F2} · cos ${g}°`, `F_r = ${Rt} kN`], { resultat: true })],
      [`d) δ liegt bei A zwischen ${f('F_1')} und ${F_R}. Gegenüber liegt ${f('F_2')}. Sinussatz: ${eq(`sin δ = ${p.F2} · sin ${g}° : ${Rt} = ${fmt(sin(de), 3)}`)}, also ${eq(`δ = <b>${fmt(de, 1)}°</b>`)}`, mitZeilen(plan(q('F_1', 'F_2'), { R: 'F_r', winkel: [[0, 'δ']], titel: T }), [`sin δ = ${p.F2} · sin ${g}° : ${Rt}`, `δ = ${fmt(de, 1)}°`], { resultat: true })],
      [`Kontrolle im Plan: ${l('l_r')} = ${fmt(R / p.MF, 2)} cm, mal ${p.MF} kN/cm gibt ${Rt} kN. ${F_R} ist kleiner als ${p.F1 + p.F2} kN und liegt näher bei der grösseren Kraft ${f('F_1')}.`, rb('a29', p, 'loesungsbild')],
    ]);
  },
  a30: (p) => {
    const F = p.Mk * p.n * 10, mm = fmt(F / p.Mk), b = rb('a30', p), fertig = tausche(b, ['l = ? (Skizze)', `l = ${mm} mm`]);
    return E([
      [gegGes(`${f(`F = ${fmt(F)} N`)}, M_k = ${p.Mk} N/mm. Tom rechnet F · M_k.`, `a) Toms Fehler, b) richtige ${l('Länge l')}, c) N pro cm`), b],
      [`Prüfe zuerst Toms Resultat: ${fmt(F * p.Mk)} mm sind ${fmt((F * p.Mk) / 1000)} m. So ein Pfeil passt auf kein Blatt.`, hebe(b, 'l = ? (Skizze)')],
      [`Was bedeutet der Massstab? 1 mm Pfeil steht für ${p.Mk} N. Du musst also fragen: Wie oft stecken ${p.Mk} N in ${fmt(F)} N?`, Z.lineal(p.Mk)],
      ['a) Das ist eine Division. Tom hat multipliziert statt durch M_k zu teilen. Auch die Einheit zeigt es: N : (N/mm) gibt mm, N · N/mm gibt keine Länge.', mitZeilen(b, ['falsch: l = F · M_k', 'richtig: l = F : M_k'], { resultat: true })],
      [`b) ${eq(`${l('l')} = ${fmt(F)} N : ${p.Mk} N/mm = ${l(`${mm} mm`)}`)}. Das sind ${fmt(F / p.Mk / 10, 1)} cm.`, mitZeilen(fertig, [`l = ${fmt(F)} N : ${p.Mk} N/mm`, `l = ${mm} mm`], { resultat: true })],
      [`c) 1 cm hat 10 mm. Also stehen 10-mal so viele Newton für 1 cm: ${eq(`M_F = ${p.Mk} N/mm · 10 = <b>${p.Mk * 10} N/cm</b>`)}`, mitZeilen(Z.lineal(p.Mk, { cm: true }), [`M_F = 10 · ${p.Mk} N`, `M_F = ${p.Mk * 10} N/cm`], { resultat: true })],
      [`Kontrolle: ${mm} mm · ${p.Mk} N/mm = ${fmt(F)} N. Und in cm: ${fmt(F / p.Mk / 10, 1)} cm · ${p.Mk * 10} N/cm = ${fmt(F)} N. Beides ist wieder ${f('F')}.`, fertig],
    ]);
  },
  a31: (p) => {
    const g = p.al + p.be, R = 2 * p.F * cos(g / 2), Rt = fmt(R), d = (p.be - p.al) / 2, b = () => A.spannrolle(p), k = (t: string): Bild => () => A.spannrolle(p, { kraefte: t });
    const q = [{ F: p.F, a: 180 - p.al, lab: 'F_1' }, { F: p.F, a: 180 + p.be, lab: 'F_2' }];
    return E([
      [gegGes(`${f(`F_1 = F_2 = ${p.F} N`)}, Trum oben ${p.al}°, Trum unten ${p.be}°`, `a) γ, b) ${F_R}, c) Richtung, d) δ zur Waagrechten`), b],
      ['Mache die Rolle frei. An ihr ziehen beide Trume. Ein Riemen kann nur ziehen, immer in seiner Richtung: eines nach links oben, eines nach links unten.', weg(k('F_r'), 'F_r')],
      [`a) Dazwischen liegt die Waagrechte. Das obere Trum steht ${p.al}° darüber, das untere ${p.be}° darunter: ${eq(`γ = ${p.al}° + ${p.be}° = <b>${g}°</b>`)}`, mitZeilen(hebe(b, `${p.al}°`, `${p.be}°`), [`γ = ${p.al}° + ${p.be}°`, `γ = ${g}°`], { resultat: true })],
      [`Kräfteplan: ${f('F_1')} zeichnen, ${f('F_2')} anhängen. Die Summe zeigt, wie der Riemen an der Rolle zieht: nach links und leicht nach unten.`, plan(q, { R: 'Zug des Riemens' })],
      [`b) Beide Kräfte sind gleich gross. Die Resultierende halbiert den Winkel γ. Jede trägt ${p.F} N · cos ${fmt(g / 2)}° bei: ${eq(`${F_R} = 2 · ${p.F} N · cos ${fmt(g / 2)}° = ${r(`${Rt} N`)}`)}`, mitZeilen(dreieck(g / 2, { A: 'F_r : 2', G: 'quer', H: `${p.F} N`, w: `${fmt(g / 2)}°` }, { hell: ['G'] }), [`F_r = 2 · ${p.F} N · cos ${fmt(g / 2)}°`, `F_r = ${Rt} N`], { resultat: true })],
      ['c) Die Rolle ist in Ruhe. Sie muss genau gegen den Riemen drücken. Also nach rechts und leicht nach oben.', k(`F_r = ${Rt} N`)],
      [`d) ${F_R} liegt in der Mitte zwischen den Trumen. Von der Waagrechten aus ist das ${eq(`δ = (${p.be}° − ${p.al}°) : 2 = <b>${fmt(d)}°</b>`)}`, mitZeilen(k(`F_r = ${Rt} N`), [`δ = (${p.be}° − ${p.al}°) : 2`, `δ = ${fmt(d)}°`], { resultat: true })],
      [`Kontrolle: Vom oberen Trum bis zur Mitte sind es ${p.al}° + ${fmt(d)}° = ${fmt(g / 2)}°. Vom unteren ${p.be}° − ${fmt(d)}° = ${fmt(g / 2)}°. Beide gleich, also stimmt die Mitte.`, plan([...q, { F: R, a: d, lab: `F_r = ${Rt} N` }], { titel: 'Krafteck geschlossen: Gleichgewicht' })],
    ], { falle: 'F_r in Richtung des Riemenzugs zeichnen. Gefragt ist die Kraft, mit der die Rolle dagegen drückt.' });
  },
  a32: (p) => {
    const w12 = winkelZwischen(p.F1, p.F2, p.F3), w13 = winkelZwischen(p.F1, p.F3, p.F2), w23 = winkelZwischen(p.F2, p.F3, p.F1), F = [p.F1, p.F2, p.F3], n = (x: number) => fmt(x, 1), e = (x: number) => fmt(180 - x, 1);
    const L = F.map((x, i) => `F_${i + 1} = ${x} N`), ri = (a?: [string, string, string]) => Z.ring(F, w12, w23, ['F_1', 'F_2', 'F_3'], a);
    const pl = (o: Parameters<typeof plan>[1]) => plan([{ F: p.F1, a: 0, lab: L[0] }, { F: p.F2, a: w12, lab: L[1] }, { F: p.F3, a: w12 + w23, lab: L[2] }], o);
    const kos = (a: number, b: number, c: number) => `(${a}² + ${b}² − ${c}²) : (2 · ${a} · ${b})`;
    return E([
      [gegGes(L.map(f).join(', '), 'die Winkel am Ring zwischen a) F_1 und F_2, b) F_1 und F_3, c) F_2 und F_3'), Z.ring(F, w12, w23, L)],
      ['Der Ring bleibt in Ruhe: Gleichgewicht. Die drei Pfeile aneinandergehängt geben ein geschlossenes Dreieck. Beginne mit F_1 und F_2.', pl({ n: 2 })],
      ['F_3 führt zurück zum Anfang. Jetzt kennst du von einem Dreieck alle drei Seiten. Dafür ist der Kosinussatz da.', pl({})],
      [`Achtung: Im Dreieck hängt F_2 an der Spitze von F_1. Am Ring starten beide im selben Punkt. Winkel am Ring = 180° − Dreieckswinkel ε.`, pl({ winkel: [[1, 'ε']] })],
      [`a) ${eq(`cos ε = ${kos(p.F1, p.F2, p.F3)}`)}, ε = ${e(w12)}°. Am Ring: ${eq(`180° − ${e(w12)}° = <b>${n(w12)}°</b>`)}`, mitZeilen(ri([`${n(w12)}°`, '', '']), [`cos ε = ${kos(p.F1, p.F2, p.F3)}`, `180° − ${e(w12)}° = ${n(w12)}°`], { resultat: true })],
      [`b) ${eq(`cos ε = ${kos(p.F1, p.F3, p.F2)}`)}, ε = ${e(w13)}°. Am Ring: ${eq(`180° − ${e(w13)}° = <b>${n(w13)}°</b>`)}`, mitZeilen(ri([`${n(w12)}°`, '', `${n(w13)}°`]), [`cos ε = ${kos(p.F1, p.F3, p.F2)}`, `180° − ${e(w13)}° = ${n(w13)}°`], { resultat: true })],
      [`c) ${eq(`cos ε = ${kos(p.F2, p.F3, p.F1)}`)}, ε = ${e(w23)}°. Am Ring: ${eq(`180° − ${e(w23)}° = <b>${n(w23)}°</b>`)}`, mitZeilen(ri([`${n(w12)}°`, `${n(w23)}°`, `${n(w13)}°`]), [`cos ε = ${kos(p.F2, p.F3, p.F1)}`, `180° − ${e(w23)}° = ${n(w23)}°`], { resultat: true })],
      [`Kontrolle: ${n(w12)}° + ${n(w13)}° + ${n(w23)}° ≈ 360°. Und gegenüber der grössten Kraft F_3 liegt am Ring der kleinste Winkel (${n(w12)}°).`, ri([`${n(w12)}°`, `${n(w23)}°`, `${n(w13)}°`])],
    ], { falle: 'Den Winkel aus dem Dreieck direkt hinschreiben. Am Ring ist es 180° minus diesen Winkel.' });
  },
};
