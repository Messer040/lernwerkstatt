// Bild-Erklärungen lq1 bis lq4 (Aufgaben in leitung.ts), Schritt für Schritt wie an der Prüfung.
import type { SchrittMap } from '../../../core/erklaerung';
import { dazu, gegGes, hebe, type Bild } from '../../../core/schritte';
import { C, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { leitung, versuchsTabelle } from './bilder';
import { EF, gross, normReihe, nz, rz, zeileV } from './erklaerung-hilfe';
import { aMin, norm, NQ } from './leitung';
import { RHO_TB } from './stoffwerte';

type Mat = keyof typeof RHO_TB;
const NAME: Record<Mat, string> = { Cu: 'Kupfer', Al: 'Aluminium' };
const rhoT = (m: Mat) => fmt(RHO_TB[m], 4);
const mm2 = (A: number) => `${fmt(A)} mm²`;
const kurz = (t: string) => (t.length > 10 ? 'Gerät' : t);

/** Leitung mit Hin- und Rückleiter, dazu die erlaubte Verlustspannung in der Mitte. */
const plan = (o: { L: string; A: string; I: number; U: number; last: string; stufe?: number; Ua?: string }): Bild => gross(dazu(
  () => leitung({ l: o.L, A: o.A, I: `I = ${o.I} A`, last: kurz(o.last), quelle: `${o.U} V`, stufe: o.stufe }),
  (s) => { if (o.Ua) txt(s, 465, 131, o.Ua, { 'text-anchor': 'end', fill: C.F, 'font-weight': 600, 'font-size': 19 }); },
));

export const LEITUNG_TEIL: SchrittMap = {
  lq1: (p) => {
    const A = aMin(p.L, p.I, p.Ua), R = p.Ua / (2 * p.I), n = norm(A), ua = `${fmt(p.Ua, 2)} V`, r4 = `${fmt(R, 4)} Ω`, un = fmt((2 * p.I * RHO_TB.Cu * p.L) / n, 2);
    const b = (At = '?', st = 0): Bild => plan({ L: `${p.L} m`, A: At, I: p.I, U: p.U, last: p.last, stufe: st, Ua: `U_a ≤ ${ua}` });
    return EF([
      [gegGes(`l = ${p.L} m, I = ${p.I} A, U_a höchstens ${ua}, Kupfer: ρ = ${rhoT('Cu')} Ω · mm²/m (Tabellenbuch)`, 'a) R_Ltg, b) A, c) Normquerschnitt'), b()],
      ['Der Strom fliesst hin und wieder zurück. Beide Leiter verbrauchen zusammen die Spannung U_a. Darum kommt überall der Faktor 2 hinein.', b('?', 1)],
      [`a) U_a = 2 · I · R_Ltg nach R_Ltg umstellen: R_Ltg = U_a : (2 · I) = ${ua} : (2 · ${p.I} A) = ${r4}`, rz(b('?', 1), 'R_Ltg = U_a : (2 · I)', `R_Ltg = ${ua} : (2 · ${p.I} A) = ${r4}`)],
      ['b) So gross darf ein Leiter höchstens bremsen. Welcher Querschnitt schafft das? In R_Ltg = ρ · l : A tauschst du A und R_Ltg.', nz(b(), 'R_Ltg = ρ · l : A', 'A = ρ · l : R_Ltg')],
      [`b) Einsetzen, mit der einfachen Länge: A = ${rhoT('Cu')} Ω · mm²/m · ${p.L} m : ${r4} = ${fmt(A, 2)} mm²`, rz(b(`${fmt(A, 2)} mm²`), `A = ${rhoT('Cu')} Ω · mm²/m · ${p.L} m : ${r4}`, `A = ${fmt(A, 2)} mm²`)],
      [`c) ${fmt(A, 2)} mm² gibt es nicht zu kaufen. Nimm den nächsten grösseren Normwert: <b>${mm2(n)}</b>. Ein dünnerer Leiter würde zu viel Spannung verlieren.`, normReihe(NQ, A, n)],
      [`Kontrolle mit ${mm2(n)}: U_a = 2 · ${p.I} A · ${rhoT('Cu')} Ω · mm²/m · ${p.L} m : ${mm2(n)} = ${un} V. Das ist weniger als ${ua}. Passt.`, nz(b(mm2(n), 1), `U_a = ${un} V ≤ ${ua}`)],
    ]);
  },

  lq2: (p) => {
    const mat = p.mat as Mat, Ua = (p.pr / 100) * p.U, R = Ua / (2 * p.I), L = (R * p.A) / RHO_TB[mat], ua = `${fmt(Ua, 2)} V`, r4 = `${fmt(R, 4)} Ω`, l1 = `${fmt(L, 1)} m`;
    const b = (Lt = '?', st = 0, u?: string): Bild => plan({ L: Lt, A: mm2(p.A), I: p.I, U: p.U, last: p.last, stufe: st, Ua: u });
    return EF([
      [gegGes(`U = ${p.U} V, I = ${p.I} A, A = ${mm2(p.A)}, Verlust höchstens ${p.pr} %, ${NAME[mat]}: ρ = ${rhoT(mat)} Ω · mm²/m (Tabellenbuch)`, 'a) U_a, b) R_Ltg, c) l'), b()],
      ['So sieht deine Skizze aus: Quelle, Hinleiter, Verbraucher, Rückleiter. Je länger die Leitung, desto mehr Spannung geht verloren. Der erlaubte Verlust begrenzt also die Länge.', b('?', 1, 'U_a = ?')],
      [`a) ${p.pr} % sind ${fmt(p.pr / 100, 2)}. U_a = ${fmt(p.pr / 100, 2)} · ${p.U} V = ${ua}`, rz(b('?', 1, `U_a = ${ua}`), `U_a = ${fmt(p.pr / 100, 2)} · ${p.U} V = ${ua}`)],
      [`b) U_a verteilt sich auf zwei Leiter. Für einen: R_Ltg = U_a : (2 · I) = ${ua} : (2 · ${p.I} A) = ${r4}`, rz(b('?', 1, `U_a = ${ua}`), 'R_Ltg = U_a : (2 · I)', `R_Ltg = ${ua} : (2 · ${p.I} A) = ${r4}`)],
      ['c) Umstellen: In R_Ltg = ρ · l : A suchst du l. Nimm beide Seiten mal A und teile durch ρ.', nz(hebe(b(), /^l = \?/), 'R_Ltg = ρ · l : A', 'l = R_Ltg · A : ρ')],
      [`c) Einsetzen: l = ${r4} · ${mm2(p.A)} : ${rhoT(mat)} Ω · mm²/m = ${l1}. Das ist die einfache Länge.`, rz(b(l1), `l = ${r4} · ${mm2(p.A)} : ${rhoT(mat)} Ω · mm²/m`, `l = ${l1}`)],
      [`Kontrolle: Vorwärts mit ${l1}. U_a = 2 · ${p.I} A · ${rhoT(mat)} · ${fmt(L, 1)} : ${fmt(p.A)} Ω ≈ ${fmt((2 * p.I * RHO_TB[mat] * L) / p.A, 2)} V. Das sind genau ${p.pr} % von ${p.U} V. Passt.`, nz(b(l1, 1, `U_a = ${ua}`), `U_a ≈ ${ua} = ${p.pr} % von ${p.U} V`)],
    ]);
  },

  lq3: (p) => {
    const mat = p.mat as Mat, A = aMin(p.L, p.I, p.Ua, mat), n = norm(A), k = p.k as 0 | 1 | 2;
    const rho = k === 2 ? RHO_TB.Cu : RHO_TB[mat], lA = ((k === 0 ? 1 : 2) * p.L * rho * p.I) / p.Ua, wahl = k === 1 ? NQ[NQ.indexOf(norm(lA)) - 1] : norm(lA);
    const ua = `${fmt(p.Ua, 1)} V`, a2 = `${fmt(A, 2)} mm²`;
    const tab = (bis: number): Bild => () => versuchsTabelle(['Teil', 'Lena', 'Urteil'], ([
      ['Drahtlänge', k === 0 ? 'l' : '2 · l', k !== 0], ['ρ', fmt(rho, 4), k !== 2], ['Formel', 'I : U_a', true], ['Runden', `${fmt(lA, 2)} → ${fmt(wahl)}`, k !== 1],
    ] as [string, string, boolean][]).map(([a, b, ok], i) => [a, b, i >= bis ? '?' : ok ? 'stimmt' : 'falsch']), 'Lenas Rechnung Punkt für Punkt');
    const bL = (At: string): Bild => plan({ L: `${p.L} m`, A: At, I: p.I, U: 0, last: 'Gerät', stufe: 1, Ua: `U_a ≤ ${ua}` });
    const b = (At: string): Bild => dazu(bL(At), (s) => s.querySelectorAll('text').forEach((t) => { if (t.textContent === '0 V') t.textContent = 'Netz'; }));
    const zF = [0, 3, 1][k];
    const FEHLER = ['Sie hat nur mit einem Leiter gerechnet (Faktor 2 fehlt).', 'Sie hat auf den kleineren Normquerschnitt abgerundet.', 'Sie hat den spezifischen Widerstand von Kupfer genommen.'][k];
    const WARUM = [
      'Der Strom braucht aber auch den Rückweg. Die Drahtlänge ist 2 · l.',
      `Gebraucht werden ${fmt(lA, 2)} mm², der gewählte Leiter hat nur ${mm2(wahl)}. So geht zu viel Spannung verloren.`,
      `Die Leitung ist aber aus Aluminium. Das Tabellenbuch sagt ρ = ${rhoT('Al')} Ω · mm²/m.`][k];
    return EF([
      [gegGes(`${NAME[mat]}, l = ${p.L} m, I = ${p.I} A, U_a höchstens ${ua}, Lenas Rechnung`, 'a) Fehler, b) A richtig, c) Normquerschnitt'), b(mm2(wahl))],
      ['Such nicht wild herum. Prüf die Rechnung wie eine Checkliste: Drahtlänge, ρ, Formel, Runden. Einer dieser Punkte ist falsch.', nz(tab(0), 'A = 2 · l · ρ · I : U_a')],
      [`Hak ab, was stimmt. ${k === 0 ? 'ρ passt zum Werkstoff, I steht oben und U_a unten.' : k === 1 ? 'Der Faktor 2 ist da, ρ passt zum Werkstoff, die Formel stimmt.' : 'Der Faktor 2 ist da, I steht oben und U_a unten.'} ${k === 1 ? 'Auch das Resultat stimmt noch.' : 'Auch aufgerundet hat sie.'}`, tab(4)],
      [`a) <b>${FEHLER}</b> ${WARUM}`, zeileV(tab(4), zF)],
      [`b) Jetzt richtig: A = 2 · ${p.L} m · ${rhoT(mat)} Ω · mm²/m · ${p.I} A : ${ua} = ${a2}`, rz(b(a2), `A = 2 · ${p.L} · ${rhoT(mat)} · ${p.I} : ${fmt(p.Ua, 1)} mm²`, `A = ${a2}`)],
      [`c) Immer aufrunden auf den nächsten Normwert: <b>${mm2(n)}</b> statt ${mm2(wahl)}.`, normReihe(NQ, A, n)],
      [`Kontrolle: Spannungsabfall mit ${mm2(wahl)}: ${fmt((p.Ua * A) / wahl, 2)} V, zu viel. Mit ${mm2(n)}: ${fmt((p.Ua * A) / n, 2)} V, das ist unter ${ua}. Passt.`, nz(b(mm2(n)), `${mm2(wahl)}: U_a = ${fmt((p.Ua * A) / wahl, 2)} V`, `${mm2(n)}: U_a = ${fmt((p.Ua * A) / n, 2)} V`)],
    ]);
  },

  lq4: (p) => {
    const P = 230 * p.I, Pv = (p.pr / 100) * P, Ua = Pv / p.I, A = aMin(p.L, p.I, Ua), n = norm(A);
    const pr = fmt(p.pr, 1), pv = `${fmt(Pv, 1)} W`, ua = `${fmt(Ua, 2)} V`, a2 = `${fmt(A, 2)} mm²`;
    const weg = ['die Laufzeit pro Tag', 'die Farbe der Isolation', 'die Masse pro Meter'][p.zu];
    const b = (At = '?', st = 0, u?: string): Bild => plan({ L: `${p.L} m`, A: At, I: p.I, U: 230, last: 'Maschine', stufe: st, Ua: u });
    return EF([
      [gegGes(`U = 230 V, I = ${p.I} A, l = ${p.L} m, Verlust höchstens ${pr} %, Kupfer: ρ = ${rhoT('Cu')} Ω · mm²/m (Tabellenbuch)`, 'a) P, b) P_v, c) U_a, d) A, e) Normquerschnitt, f) unnötige Angabe'), b()],
      [`a) Die Maschine nimmt am Netz auf: P = U · I = 230 V · ${p.I} A = ${fmt(P, 0)} W`, rz(b(), `P = 230 V · ${p.I} A = ${fmt(P, 0)} W`)],
      [`b) Davon darf in den zwei Leitern nur wenig zu Wärme werden: P_v = ${fmt(p.pr / 100, 3)} · ${fmt(P, 0)} W = ${pv}`, rz(b('?', 1, `P_v ≤ ${pv}`), `P_v = ${fmt(p.pr / 100, 3)} · ${fmt(P, 0)} W = ${pv}`)],
      [`c) Durch die Leitung fliesst derselbe Strom. P_v = U_a · I, also U_a = P_v : I = ${pv} : ${p.I} A = ${ua}`, rz(b('?', 1, `U_a ≤ ${ua}`), 'U_a = P_v : I', `U_a = ${pv} : ${p.I} A = ${ua}`)],
      ['d) Jetzt ist es die bekannte Leitungsaufgabe. Zwei Leiter, darum 2 · l. Weniger erlaubter Verlust braucht mehr Querschnitt: U_a steht unten.', nz(b('?', 1, `U_a ≤ ${ua}`), 'A = 2 · l · ρ · I : U_a')],
      [`d) A = 2 · ${p.L} m · ${rhoT('Cu')} Ω · mm²/m · ${p.I} A : ${ua} = ${a2}`, rz(b(a2, 0, `U_a ≤ ${ua}`), `A = 2 · ${p.L} · ${rhoT('Cu')} · ${p.I} : ${fmt(Ua, 2)} mm²`, `A = ${a2}`)],
      [`e) Aufrunden auf den nächsten Normwert: <b>${mm2(n)}</b>. Der kleinere wäre zu dünn.`, normReihe(NQ, A, n)],
      [`f) Geh die Formeln durch: U, I, l und ρ kommen vor. Nicht gebraucht wird <b>${weg}</b>. Kontrolle: U_a ist auch ${pr} % von 230 V, denn der Strom ist gleich. ${fmt(p.pr / 100, 3)} · 230 V = ${ua}. Passt.`, nz(b(mm2(n), 1, `U_a ≤ ${ua}`), `${fmt(p.pr / 100, 3)} · 230 V = ${ua}`)],
    ]);
  },
};
