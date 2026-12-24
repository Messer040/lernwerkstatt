// Bild-Erklärung Karte «Reibschluss und Flächenpressung»: sv23–sv29.
// Werte: Tabellenbuch S. 230–233; bei Buchaufgaben (rb) die Buchwerte wie in der Aufgabe.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { balken, bildVon, g, hebel, kraftArm, leiter, reibstellen, ru, tab, teileKraft, trennfuge, z, zeilen } from './erklaerung-bilder';
import * as B from './bilder';
import { DH, DW, FV_HAND, PG, TAB, auflage, gewindeFuerFV, tabelle, type Gewinde, type TabGewinde } from './rechnen';
import { rechenZeilen, stand } from './erklaerung-rechnen';

const R1 = { resultat: true };
type D4 = 8 | 10 | 12 | 16;
const r2 = (x: number) => Number(x.toFixed(2));
/** p_zul (Buch) oder S_P (Tabellenbuch): Rechnung, Urteil und Bild. */
const urteil = (rb: boolean, p: number, Re: number, ws: string) => {
  if (rb) { const zul = 1.2 * Re, ok = zul >= p; return { ok, t: `Das Buch erlaubt ${eq(`p_zul = 1,2 · ${Re} N/mm² = ${z(zul)} N/mm²`)}. Vorhanden sind ${z(p)} N/mm².`, k: `${z(zul)} : ${z(p)} = ${fmt(zul / p, 2)}`, b: balken('Vorhandene und zulässige Pressung', [['p', p, `${z(p)} N/mm²`, '#f3b5cc'], ['p_zul', zul, `${z(zul)} N/mm²`, '#ffd84d']]) }; }
  const pm = ru(p * 1.4), pg = PG[ws], sp = r2(pg / pm), ok = pg / pm >= 1;
  return { ok, t: `Mit dem Zuschlag 1,4: ${eq(`p_max = ${z(p)} · 1,4 = ${z(pm)} N/mm²`)}. ${ws} verträgt p_G = ${pg} N/mm². ${eq(`S_P = ${pg} : ${z(pm)} = ${z(sp)}`)}.`, k: `S_P = ${pg} : ${z(pm)} = ${z(sp)}`, b: balken('Grösste Pressung und Grenzwert', [['p_max', pm, `${z(pm)} N/mm²`, '#f3b5cc'], [`p_G ${ws}`, pg, `${pg} N/mm²`, '#ffd84d']]) };
};
const ringBild = (dw: number, dh: number, art: 'sechskant' | 'zylinder', FV = 'F_V', zyl = art === 'zylinder' ? 'd_k' : 'd_w'): Bild => () => B.kopfauflage({ dw: `${zyl} = ${g(dw)}`, dh: `d_h = ${g(dh)}`, FV, art });
const tabFV = (L: TabGewinde[], rb: boolean): [string, number, string][] => L.map((d) => { const F = tabelle(d, '8.8', rb).FV; return [`M${d}`, F, `${fmt(F)} N`]; });

export const REIBSCHLUSS: SchrittMap = {
  sv23: (p: { n: number; d: D4; Re: number; ws: string; mu: number; nu: number; LK: number; rb: boolean }) => {
    const t = tabelle(p.d, '8.8', p.rb), dk = DW.zylinder[p.d], dh = DH.mittel[p.d], A = r2(auflage(dk, dh)), pp = ru(t.FV / A), u = urteil(p.rb, pp, p.Re, p.ws), bild = bildVon('sv23', p), r = p.LK / 2000;
    const FR = p.mu * t.FV, ges = p.n * FR, zul = ru(ges / p.nu), M = ges / p.nu * r;
    return E([
      [gegGes(`${p.n} Zylinderschrauben M${p.d} – 8.8, ${l(`Lochkreis ⌀${p.LK} mm`)}, μ = ${g(p.mu)}, ν = ${g(p.nu)}`, `M_A, F_V, Pressung p, ${p.rb ? 'p_zul' : 'S_P'} und Drehmoment M`), bild],
      ['Die Schrauben pressen die Scheiben zusammen. Erst die Reibung zwischen den Scheiben nimmt das Drehmoment mit. Die Schraubenschäfte berühren die Löcher nicht.', hebe(bild, 'F_R')],
      [`a) Lies die Zeile für M${p.d} – 8.8 ab: ${m(`M_A = ${g(t.MA)} N·m`)} und ${f(`F_V = ${fmt(t.FV)} N`)}. ${p.rb ? 'Hier gilt die Buchtabelle.' : 'Es gilt die Spalte μ = 0,12.'}`, tab('Tabellenwerte', [['Schraube', 'M_A in N·m', 'F_V in N'], [`M${p.d} – 8.8`, g(t.MA), fmt(t.FV)]], [180, 170, 170], 1)],
      [`b) Der Kopf drückt auf einen Ring. Aussen liegt der Kopf-⌀ ${g(dk)} mm, innen das Loch «mittel» ${g(dh)} mm: ${eq(`A_P = π/4 · (${g(dk)}² − ${g(dh)}²) mm² = ${z(A)} mm²`)}`, mitZeilen(ringBild(dk, dh, 'zylinder'), [`A_P = ${z(A)} mm²`], R1)],
      [`Kraft geteilt durch Ringfläche: ${eq(`p = ${fmt(t.FV)} N : ${z(A)} mm² = ${z(pp)} N/mm²`)}`, mitZeilen(ringBild(dk, dh, 'zylinder', `F_V = ${fmt(t.FV)} N`), [`p = ${fmt(t.FV)} : ${z(A)} = ${z(pp)} N/mm²`], R1)],
      [`c) ${u.t} ${u.ok ? 'Das ist in Ordnung.' : 'Das ist zu viel. Unter den Kopf gehört eine gehärtete Scheibe.'}`, u.b],
      [`d) Reibkraft aller Schrauben, durch die Sicherheit geteilt: ${eq(`${p.n} · ${fmt(t.FV)} N · ${g(p.mu)} : ${g(p.nu)} = ${f(`${z(zul)} N`)}`)}`, teileKraft(p.n, `F_R = ${z(ges)} N, davon : ${g(p.nu)}`, `je Schraube μ · F_V = ${z(FR)} N`)],
      [`Diese Kraft wirkt am Radius des Lochkreises, nicht am Durchmesser: ${eq(`${m('M')} = ${z(zul)} N · ${g(r)} m = ${m(`${z(M)} N·m`)}`)}`, mitZeilen(kraftArm(p.LK, true), [`M = ${z(zul)} · ${g(r)} = ${z(M)} N·m`], R1)],
      [`Kontrolle: Mit ${z(M)} N·m braucht jede Schraube am Umfang ${eq(`${z(M)} N·m : (${p.n} · ${g(r)} m) ≈ ${z(M / (p.n * r))} N`)}. Vorhanden sind μ · F_V = ${z(FR)} N, also ${g(p.nu)}-mal so viel.`, tausche(bild, ['M = ?', `M = ${fmt(M)} N·m`])],
    ]);
  },

  sv24: (p: { FQ: number; n: number; mu: number; nu: number; Re: number; ws: string; rb: boolean }) => {
    const Q = Math.round(p.FQ * 1000), F = ru((p.nu * Q) / p.mu), Fs = ru(F / p.n), L: TabGewinde[] = [8, 10, 12, 16], d = gewindeFuerFV((p.nu * Q) / p.mu / p.n, '8.8', undefined, p.rb)! as D4, t = tabelle(d, '8.8', p.rb), i = L.indexOf(d);
    const dw = DW.sechskant[d], dh = DH.mittel[d], A = r2(auflage(dw, dh)), pp = ru(t.FV / A), u = urteil(p.rb, pp, p.Re, p.ws), bild = bildVon('sv24', p);
    return E([
      [gegGes(`${f(`F_Q = ${g(p.FQ)} kN = ${fmt(Q)} N`)}, n = ${p.n}, μ = ${g(p.mu)}, ν = ${g(p.nu)}, Klasse 8.8`, 'F_V erf, Gewinde, M_A, Pressung p und ob eine Scheibe nötig ist'), bild],
      ['Die Stäbe wollen in der gelben Fuge aneinander vorbeirutschen. Nur die Reibung hält sie. Sie entsteht, weil die Schrauben die Stäbe zusammenpressen.', trennfuge(bild)],
      [`a) Reibung = μ · F_V. Sie soll ${g(p.nu)}-mal so gross sein wie F_Q. Umgestellt: ${eq(`${f('F_V erf')} = ${g(p.nu)} · ${fmt(Q)} N : ${g(p.mu)} = ${f(`${z(F)} N`)}`)}`, balken('Querkraft und nötige Presskraft', [['F_Q', Q, `${fmt(Q)} N`], ['F_V erf', F, `${z(F)} N`, '#f3b5cc']])],
      [p.n > 1 ? `Verteilt auf ${p.n} Schrauben: ${eq(`${z(F)} N : ${p.n} = ${f(`${z(Fs)} N`)}`)} je Schraube.` : `Es gibt nur eine Schraube. Sie muss alles allein pressen: ${f(`${z(Fs)} N`)}.`, teileKraft(p.n, `F_V erf = ${z(F)} N`, `je Schraube ${z(Fs)} N`)],
      [`b) Nimm das kleinste Gewinde mit genug F_V. ${i > 0 ? `M${L[i - 1]} schafft nur ${fmt(tabelle(L[i - 1], '8.8', p.rb).FV)} N.` : 'Schon das kleinste reicht.'} Richtig: <b>M${d}</b> mit ${fmt(t.FV)} N. Dazu gehört ${m(`M_A = ${g(t.MA)} N·m`)}.`, leiter('Vorspannkraft 8.8 aus der Tabelle', 'Gewinde und Vorspannkraft F_V (8.8)', tabFV(L, p.rb), { v: Fs, t: `${z(Fs)} N` }, i)],
      [`c) Ringfläche unter dem Kopf: ${eq(`A = π/4 · (${g(dw)}² − ${g(dh)}²) mm² = ${z(A)} mm²`)}. Es wirkt das ganze F_V von M${d}: ${eq(`p = ${fmt(t.FV)} N : ${z(A)} mm² = ${z(pp)} N/mm²`)}`, mitZeilen(ringBild(dw, dh, 'sechskant'), [`A = ${z(A)} mm²`, `p = ${z(pp)} N/mm²`], R1)],
      [`d) ${u.t} Also: <b>${u.ok ? 'Nein, in Ordnung' : 'Ja, Scheibe nötig'}</b>. ${u.ok ? 'Der Werkstoff hält die Pressung aus.' : 'Sonst drückt sich der Kopf ein und F_V geht verloren.'}`, u.b],
      [`Kontrolle: ${p.n === 1 ? 'Die Schraube' : `${p.n} Schrauben`} M${d} ${p.n === 1 ? 'gibt' : 'geben'} ${eq(`${p.n} · ${fmt(t.FV)} N · ${g(p.mu)} = ${z(p.n * t.FV * p.mu)} N`)} Reibung. Verlangt sind ${eq(`${g(p.nu)} · ${fmt(Q)} N = ${z(p.nu * Q)} N`)}. Das reicht.`, balken('Reibkraft und verlangte Kraft', [['Reibung', p.n * t.FV * p.mu, `${z(p.n * t.FV * p.mu)} N`, '#cfe8d8'], ['ν · F_Q', p.nu * Q, `${z(p.nu * Q)} N`, '#f3b5cc']])],
    ]);
  },

  sv25: (p: { d: D4; art: 'sechskant' | 'zylinder'; reihe: 'fein' | 'mittel'; kl: '8.8' | '10.9'; rb: boolean }) => {
    const dw = DW[p.art][p.d], dh = DH[p.reihe][p.d], A = r2(auflage(dw, dh)), FV = tabelle(p.d, p.kl, p.rb).FV, pp = FV / A, bild = bildVon('sv25', p), voll = r2((Math.PI / 4) * dw * dw), loch = r2((Math.PI / 4) * dh * dh), Ar = r2(auflage(dw, dh));
    return E([
      [gegGes(`${f(`F_V = ${fmt(FV)} N`)}, ${l(`${p.art === 'zylinder' ? 'd_k' : 'd_w'} = ${g(dw)} mm`)}, ${l(`d_h = ${g(dh)} mm`)}`, 'Auflagefläche A und Flächenpressung p'), bild],
      ['Der Kopf liegt nicht überall auf. In der Mitte ist das Loch. Es bleibt ein Ring, im Bild rosa.', hebe(bild, 'Kreisring A')],
      [`Volle Kreisfläche des Kopfes: ${eq(`π/4 · (${g(dw)} mm)² = ${z(voll)} mm²`)}. Das Loch fehlt: ${eq(`π/4 · (${g(dh)} mm)² = ${z(loch)} mm²`)}`, balken('Kopf und Loch', [['Kopf', voll, `${z(voll)} mm²`], ['Loch', loch, `${z(loch)} mm²`, '#fff']])],
      [`a) Loch abziehen: ${eq(`A = π/4 · (${g(dw)}² − ${g(dh)}²) mm² = ${z(Ar)} mm²`)}`, mitZeilen(bild, [`A = ${z(Ar)} mm²`], R1)],
      [`b) Auf diesen Ring drückt die ganze Vorspannkraft: ${eq(`p = ${fmt(FV)} N : ${z(A)} mm² = ${z(pp)} N/mm²`)}`, mitZeilen(hebe(bild, 'F_V'), [`p = ${fmt(FV)} : ${z(A)} = ${z(pp)} N/mm²`], R1)],
      [`Kontrolle: Ohne Loch wären es nur ${eq(`${fmt(FV)} N : ${z(voll)} mm² = ${z(FV / voll)} N/mm²`)}. Mit Loch ist die Fläche kleiner, also muss p grösser sein. Das stimmt.`, balken('Pressung mit und ohne Loch', [['mit Loch', pp, `${z(pp)} N/mm²`, '#f3b5cc'], ['ohne Loch', FV / voll, `${z(FV / voll)} N/mm²`]])],
    ]);
  },

  sv26: (p: { MK: number; n: number; d: number; mu: number; nu: number }) => {
    const r = p.d / 2000, FB = ru(p.MK / (p.n * r)), F = ru((p.nu * FB) / p.mu), L = [6, 8, 10, 12, 16, 20] as Gewinde[], d = L.find((q) => FV_HAND[q]! >= (p.nu * p.MK) / (p.n * r) / p.mu - 1e-9)!, i = L.indexOf(d), bild = bildVon('sv26', p), ges = ru(p.MK / r);
    return E([
      [gegGes(`${m(`M_K = ${p.MK} N·m`)}, n = ${p.n}, ${l(`d = ${p.d} mm`)}, μ = ${g(p.mu)}, ν = ${g(p.nu)}`, 'F_B, F_V erf und Gewinde'), bild],
      [`Das Drehmoment wirkt am Lochkreis als Kraft. Der Hebelarm ist der Radius: ${eq(`r = ${p.d} mm : 2 = ${l(`${g(r)} m`)}`)}`, kraftArm(p.d, true)],
      [`a) Die Umfangskraft teilen sich ${p.n} Schrauben: ${eq(`${f('F_B')} = ${p.MK} N·m : (${p.n} · ${g(r)} m) = ${f(`${z(FB)} N`)}`)}`, teileKraft(p.n, `M_K : r = ${z(ges)} N`, `F_B = ${z(FB)} N je Schraube`)],
      [`Die Schraube hält diese Kraft nicht mit dem Schaft. Sie presst, und die Reibung hält. Bei μ = ${g(p.mu)} wird nur dieser Teil der Presskraft zu Reibung.`, hebe(bild, 'F_B')],
      [`b) Mit Sicherheit ${g(p.nu)}: ${eq(`${f('F_V erf')} = ${g(p.nu)} · ${z(FB)} N : ${g(p.mu)} = ${f(`${z(F)} N`)}`)}`, balken('Umfangskraft und nötige Vorspannkraft', [['F_B', FB, `${z(FB)} N`], ['F_V erf', F, `${z(F)} N`, '#f3b5cc']])],
      [`c) Von Hand angezogen gelten die Erfahrungswerte. ${i > 0 ? `M${L[i - 1]} gibt nur ${fmt(FV_HAND[L[i - 1]]!)} N, zu wenig.` : 'Schon das kleinste Gewinde der Liste reicht.'} Richtig: <b>M${d}</b> mit ${fmt(FV_HAND[d]!)} N.${i < L.length - 1 ? ` M${L[i + 1]} hält auch, ist aber grösser als nötig.` : ''}`, leiter('Erfahrungswerte von Hand', 'Gewinde und Vorspannkraft von Hand', L.map((q) => [`M${q}`, FV_HAND[q]!, `${fmt(FV_HAND[q]!)} N`]), { v: F, t: `${z(F)} N` }, i)],
      [`Kontrolle rückwärts mit M${d}: ${eq(`${p.n} · ${fmt(FV_HAND[d]!)} N · ${g(p.mu)} : ${g(p.nu)} · ${g(r)} m = ${z((p.n * FV_HAND[d]! * p.mu) / p.nu * r)} N·m`)}. Verlangt sind ${p.MK} N·m.`, balken('Mögliches und verlangtes Drehmoment', [[`M${d} schafft`, (p.n * FV_HAND[d]! * p.mu) / p.nu * r, `${z((p.n * FV_HAND[d]! * p.mu) / p.nu * r)} N·m`, '#cfe8d8'], ['M_K', p.MK, `${p.MK} N·m`]])],
    ]);
  },

  sv27: (p: { n: number; d: TabGewinde; mu: number; nu: number; LK: number; z: number }) => {
    const Z = rechenZeilen('sv27', p), FV = TAB[p.d as 8]['8.8'].FV, FR = ru(p.mu * FV), G = ru(p.n * FR), S = ru(G / p.nu), r = p.LK / 2000, M = S * r, bild = bildVon('sv27', p);
    const OK = ['Zeile 1: Reibkraft = μ · F_V. Sie ist kleiner als F_V. Das stimmt.', `Zeile 2: Alle ${p.n} Schrauben pressen. Also mal ${p.n}. Das stimmt.`, 'Zeile 3: Sicherheit heisst weniger zulassen. Also geteilt durch ν. Das stimmt.'];
    const NEIN = ['Zeile 1 ist falsch. Tim teilt durch μ. So wäre die Reibung grösser als die Presskraft. Richtig ist mal μ.', `Zeile 2 ist falsch. Tim rechnet nur mit einer Schraube. Es sind aber ${p.n}.`, 'Zeile 3 ist falsch. Tim rechnet mal ν. Damit überträgt die Kupplung mit Sicherheit mehr als ohne. Das kann nicht sein.', 'Zeile 4 ist falsch. Tim nimmt den ganzen Durchmesser. Der Hebelarm geht aber nur von der Mitte bis zum Lochkreis.'];
    const gut = zeilen('Richtige Rechnung', [[`F_R = ${g(p.mu)} · ${fmt(FV)} N = ${z(FR)} N`, 'ok'], [`F = ${p.n} · ${z(FR)} N = ${z(G)} N`, 'ok'], [`${z(G)} N : ${g(p.nu)} = ${z(S)} N`, 'ok'], [`M = ${z(S)} N · ${g(r)} m = ${z(M)} N·m`, 'gelb']]);
    return E([
      [gegGes(`${p.n} Schrauben M${p.d} – 8.8, ${f(`F_V = ${fmt(FV)} N`)}, ${l(`⌀${p.LK} mm`)}, μ = ${g(p.mu)}, ν = ${g(p.nu)}, dazu Tims Rechnung`, 'die erste falsche Zeile und das richtige M'), bild],
      ['Folge der Kraft: pressen, reiben, alle Schrauben zählen, Sicherheit abziehen, Hebelarm. Prüfe bei jeder Zeile, ob sie dazu passt.', zeilen('Tims Rechnung', Z.map((t, i) => [`${i + 1}) ${t}`]))],
      ...OK.slice(0, p.z).map((t, i): [string, Bild] => [t, stand(Z, i, false)]),
      [`a) ${NEIN[p.z]} Der erste Fehler ist in <b>Zeile ${p.z + 1}</b>.`, p.z === 3 ? kraftArm(p.LK, false) : stand(Z, p.z, true)],
      [`b) Richtig bis zur Kraft am Lochkreis: ${eq(`${g(p.mu)} · ${fmt(FV)} N · ${p.n} : ${g(p.nu)} = ${f(`${z(S)} N`)}`)}. Der Hebelarm ist ${l(`r = ${g(r)} m`)}.`, kraftArm(p.LK, true)],
      [`Einsetzen: ${eq(`${m('M')} = ${z(S)} N · ${g(r)} m = ${m(`${z(M)} N·m`)}`)}`, gut],
      [`Kontrolle über eine einzelne Schraube: Sie überträgt ${eq(`${z(FR)} N : ${g(p.nu)} · ${g(r)} m = ${z((FR / p.nu) * r)} N·m`)}. Mal ${p.n} gibt das wieder rund ${z(M)} N·m.`, teileKraft(p.n, `M = ${z(M)} N·m`, `je Schraube ${z((FR / p.nu) * r)} N·m`)],
    ]);
  },

  sv28: (p: { FQ: number; mu: number; nu: number; n: number }) => {
    const mal = 1 / p.mu, a = p.nu * p.FQ, b = a * mal, FV = b / p.n, bild = bildVon('sv28', p);
    return E([
      [gegGes(`${f(`F_Q = ${p.FQ} kN`)}, μ = ${g(p.mu)}, ν = ${g(p.nu)}, ${p.n === 1 ? 'eine Schraube' : `${p.n} Schrauben`}`, 'F_V je Schraube, im Kopf gerechnet'), bild],
      ['In der gelben Fuge muss die Reibung die Querkraft halten. Darum brauchst du viel mehr Presskraft als Querkraft.', trennfuge(bild)],
      [`Zuerst die Sicherheit: ${eq(`${g(p.nu)} · ${p.FQ} kN = ${g(a)} kN`)}. So viel Reibung brauchst du.`, balken('Querkraft und verlangte Reibung', [['F_Q', p.FQ, `${p.FQ} kN`], ['ν · F_Q', a, `${g(a)} kN`, '#ffd84d']])],
      [`Trick zum Teilen: Durch ${g(p.mu)} teilen ist gleich wie mal ${g(mal)}. Also ${eq(`${g(a)} kN · ${g(mal)} = ${g(b)} kN`)} Presskraft.`, balken('Reibung und Presskraft', [['Reibung', a, `${g(a)} kN`], ['Presskraft', b, `${g(b)} kN`, '#f3b5cc']])],
      [p.n === 1 ? `Eine Schraube macht alles allein: ${eq(`${f('F_V')} = ${f(`${g(FV)} kN`)}`)}` : `Verteile sie auf ${p.n} Schrauben: ${eq(`${f('F_V')} = ${g(b)} kN : ${p.n} = ${f(`${g(FV)} kN`)}`)}`, teileKraft(p.n, `Presskraft ${g(b)} kN`, `F_V = ${g(FV)} kN je Schraube`)],
      [`Kontrolle: Die Reibung ist ${eq(`${p.n} · ${g(FV)} kN · ${g(p.mu)} = ${g(a)} kN`)}. Das ist ${g(p.nu)}-mal F_Q, wie verlangt.`, mitZeilen(trennfuge(bild), [`${p.n} · ${g(FV)} · ${g(p.mu)} = ${g(a)} kN`])],
    ]);
  },

  sv29: (p: { Fc: number; nu: number; mu: number; a: number; b: number; rb: boolean }) => {
    const FR = ru((p.nu * p.Fc) / 4), FN = ru(FR / p.mu), FV = ru((FN * (p.a + p.b)) / p.b), F10 = tabelle(10, '8.8', p.rb).FV, ok = F10 >= FV, bild = bildVon('sv29', p), rest = FV - FN;
    return E([
      [gegGes(`${f(`F_c = ${fmt(p.Fc)} N`)}, ν = ${g(p.nu)}, μ = ${g(p.mu)}, ${l(`a = ${p.a} mm`)}, ${l(`b = ${p.b} mm`)}, zwei Spanneisen`, 'F_R, F_N, F_V und ob M10 – 8.8 reicht'), bild],
      ['Der Fräser schiebt das Werkstück weg. Kein Anschlag hält es, nur die Reibung. Zähle die Reibstellen: zwei oben unter den Spanneisen.', reibstellen(2)],
      ['Unten am Tisch reibt es auch. Dort drückt gleich viel Kraft wie oben. Das gibt zusammen vier gleiche Reibstellen.', reibstellen(4)],
      [`a) Mit Sicherheit müssen alle vier zusammen ${g(p.nu)} · F_c halten. Jede hält einen Viertel: ${eq(`${f('F_R')} = ${g(p.nu)} · ${fmt(p.Fc)} N : 4 = ${f(`${z(FR)} N`)}`)}`, reibstellen(4, `je Stelle ${z(FR)} N`)],
      [`b) Reibung ist μ mal Normalkraft. Also durch μ teilen: ${eq(`${f('F_N')} = ${z(FR)} N : ${g(p.mu)} = ${f(`${z(FN)} N`)}`)}`, balken('Reibkraft und Normalkraft', [['F_R', FR, `${z(FR)} N`], ['F_N', FN, `${z(FN)} N`, '#f3b5cc']])],
      [`c) Das Spanneisen ist ein Hebel. Drehpunkt ist der Treppenbock. Die Schraube hat den Arm b, das Werkstück den Arm a + b: ${eq(`${f('F_V')} · ${p.b} mm = ${f('F_N')} · ${p.a + p.b} mm`)}`, hebel(p.a, p.b, { arme: true })],
      [`Umstellen und einsetzen: ${eq(`${f('F_V')} = ${z(FN)} N · ${p.a + p.b} mm : ${p.b} mm = ${f(`${z(FV)} N`)}`)}. Die Schraube zieht stärker, weil sie näher am Drehpunkt sitzt.`, mitZeilen(hebel(p.a, p.b, { FN: 'F_N', FV: `F_V = ${z(FV)} N` }), [`F_V = ${z(FN)} · ${p.a + p.b} : ${p.b} = ${z(FV)} N`], R1)],
      [`d) M10 – 8.8 gibt ${fmt(F10)} N, nötig sind ${z(FV)} N. Also <b>${ok ? 'Ja' : 'Nein'}</b>. ${ok ? 'Die Schraube reicht.' : 'Nimm ein grösseres Gewinde oder setze die Schraube näher ans Werkstück.'}`, balken('Vorspannkraft M10 und nötige Kraft', [['M10 – 8.8', F10, `${fmt(F10)} N`, ok ? '#cfe8d8' : '#f0d3d3'], ['nötig', FV, `${z(FV)} N`, '#ffd84d']])],
      [`Kontrolle: Werkstück und Treppenbock müssen zusammen F_V tragen. Der Bock bekommt ${eq(`${z(FN)} N · ${p.a} mm : ${p.b} mm = ${z((FN * p.a) / p.b)} N`)}. Mit F_N gibt das rund ${z(FN + rest)} N, also F_V.`, hebel(p.a, p.b, { FN: `${z(FN)} N`, FV: `${z(FV)} N` })],
    ]);
  },
};
