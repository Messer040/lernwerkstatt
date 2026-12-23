// Bild-Erklärung Karten «Festigkeitsklasse und Betriebskraft» und «Vorspannkraft und Anziehdrehmoment»: sv5, sv7–sv21.
// Werte: Tabellenbuch S. 214, 230–232; bei Buchaufgaben (rb) die Buchwerte wie in der Aufgabe.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { ALLES, balken, bildVon, fhLinks, g, leiter, querschnitt, rampen, reibOrte, ru, ruecke, tab, teile, teileKraft, z, zeig, zeilen, zugkurve, zugstab } from './erklaerung-bilder';
import * as B from './bilder';
import { DW as _DW, FV_HAND, NU_B, RB_GEWINDE, REGEL, TB_GEWINDE, dK, fvAusMA, gewindeFuerS, maAusFV, mutterKlasse, re, reMin, reibwinkel, rm, sigmaV, steigungswinkel, tabelle, tb232, ziffern, GRAD, type Gewinde, type Klasse, type MuTB, type TabGewinde } from './rechnen';

void _DW;
const R1 = { resultat: true };
/** Zeilen einer Fehler-Aufgabe aus dem Aufgabentext holen. */
export const rechenZeilen = (id: string, p: unknown): string[] => ALLES.find((t) => t.id === id)!.text(p).split('<br>').filter((q) => /^\d\) /.test(q)).map((q) => q.replace(/^\d\) /, ''));
/** Prüfstand: Zeilen vor i sind ok, Zeile i ist falsch (nein) oder ok. */
export const stand = (Z: string[], i: number, falsch: boolean): Bild => zeilen('Rechnung Zeile für Zeile prüfen', Z.map((t, k) => [`${k + 1}) ${t}`, k < i ? 'ok' : k === i ? (falsch ? 'nein' : 'ok') : undefined]));

const sListe = (L: Gewinde[]): [string, number, string][] => L.map((d) => [`M${d}`, REGEL[d].S, `${g(REGEL[d].S)} mm²`]);
/** Schraubenwahl nach S: [Text, Bild]. */
const wahlS = (S: number, L: Gewinde[], q = 'S'): { d: Gewinde; vor: string; bild: Bild; leer: Bild } => {
  const d = gewindeFuerS(S, L)!, i = L.indexOf(d), vor = i > 0 ? `M${L[i - 1]} hat nur ${g(REGEL[L[i - 1]].S)} mm², das ist zu wenig.` : `Kleiner als M${d} geht die Tabelle nicht.`;
  const liste = sListe(L), n = { v: S, t: `${z(S)} mm²` };
  return { d, vor, bild: leiter('Gewinde nach dem Spannungsquerschnitt wählen', `Gewinde und Spannungsquerschnitt ${q}`, liste, n, i), leer: leiter('Tabelle der Spannungsquerschnitte', `Gewinde und Spannungsquerschnitt ${q}`, liste, n) };
};
const ms = (o: Parameters<typeof B.verbindung>[0]): Bild => { const b: Bild = () => B.verbindung(o); return o?.MA ? ruecke(b, 'F_V'.replace('_', ''), 48) : b; };

export const RECHNEN: SchrittMap = {
  sv5: (p: { kl: Klasse }) => {
    const [a, b] = ziffern(p.kl), Rm = rm(p.kl), Re = re(p.kl), kopf = bildVon('sv5', p);
    const b1 = tausche(kopf, ['R_m = ? N/mm²', `R_m = ${Rm} N/mm²`]), b2 = tausche(b1, ['R_e = ? N/mm²', `R_e = ${Re} N/mm²`]);
    return E([
      [gegGes(`Festigkeitsklasse ${p.kl}`, 'Zugfestigkeit R_m und Streckgrenze R_e'), kopf],
      [`Der Punkt ist kein Komma. Er trennt zwei Zahlen: Z_1 = ${a} und Z_2 = ${b}. Jede hat ihre eigene Aufgabe.`, teile([[String(a), 'Z_1: Bruch'], ['.', 'trennt'], [String(b), 'Z_2: Dehnen']], 0, 2)],
      [`a) Die erste Zahl führt zur Zugfestigkeit: ${eq(`R_m = ${a} · 100 = ${Rm} N/mm²`)}. Bei dieser Spannung bricht die Schraube.`, mitZeilen(hebe(b1, `R_m = ${Rm} N/mm²`), [`R_m = ${a} · 100 = ${Rm} N/mm²`], R1)],
      [`b) Für die Streckgrenze brauchst du beide Zahlen: ${eq(`R_e = ${a} · ${b} · 10 = ${Re} N/mm²`)}. Darüber bleibt die Schraube länger.`, mitZeilen(hebe(b2, `R_e = ${Re} N/mm²`), [`R_e = ${a} · ${b} · 10 = ${Re} N/mm²`], R1)],
      [`Das Bild zeigt den Unterschied. Bis R_e federt die Schraube zurück. Darum rechnet man in der Konstruktion mit R_e und nicht mit R_m.`, zugkurve({ Re, Rm, tRe: `R_e = ${Re}`, tRm: `R_m = ${Rm}`, zone: 'elastisch' })],
      [`Kontrolle: R_e geteilt durch R_m muss die zweite Zahl geben. ${eq(`${Re} : ${Rm} = 0,${b}`)}. Das passt zu Z_2 = ${b}.`, mitZeilen(b2, [`${Re} : ${Rm} = 0,${b}`])],
    ]);
  },

  sv7: (p: { Fa: number; n: number; kl: Klasse }) => {
    const FB = ru(p.Fa / p.n), Re = re(p.kl), sz = ru(Re / NU_B), S = ru(FB / sz), w = wahlS(S, RB_GEWINDE), d = w.d, [a, b] = ziffern(p.kl), sv = sigmaV(d), rmin = reMin(sv), klein = d <= 6, bild = bildVon('sv7', p);
    const kt = tab('Verwendbare Festigkeitsklassen', [['Gewinde', 'σ_v', 'R_e min', 'Klasse'], ['M5, M6', '350', '525', '8.8'], ['M8 bis M12', '280', '420', '6.8, 8.8']], [170, 110, 130, 180], klein ? 1 : 2);
    return E([
      [gegGes(`${f(`F_a = ${fmt(p.Fa)} N`)}, n = ${p.n} Schrauben, Klasse ${p.kl}, ν = 2,5`, 'F_B, R_e, σ_zul, S, Gewinde und Festigkeitsklasse'), bild],
      [`Die Kraft zieht den Deckel vom Gehäuse weg. Nur die Schrauben halten dagegen. Alle ${p.n} tragen gleich viel.`, hebe(bild, 'F_B')],
      [`a) Teile die Kraft auf die Schrauben auf: ${eq(`${f('F_B')} = ${fmt(p.Fa)} N : ${p.n} = ${f(`${z(FB)} N`)}`)}`, teileKraft(p.n, `F_a = ${fmt(p.Fa)} N`, `F_B = ${z(FB)} N je Schraube`)],
      [`b) Streckgrenze aus der Klasse ${p.kl}: ${eq(`R_e = ${a} · ${b} · 10 = ${Re} N/mm²`)}`, mitZeilen(() => B.kopfKlasse(p.kl), [`R_e = ${a} · ${b} · 10 = ${Re} N/mm²`], R1)],
      [`c) So weit gehst du nie. Von Hand angezogen weiss niemand die genaue Vorspannung. Darum ν = 2,5: ${eq(`σ_zul = ${Re} N/mm² : 2,5 = ${z(sz)} N/mm²`)}`, balken('Zulässige Spannung und Streckgrenze', [['R_e', Re, `${Re} N/mm²`, '#f0d3d3'], ['σ_zul', sz, `${z(sz)} N/mm²`, '#ffd84d']])],
      [`d) Jeder mm² darf ${z(sz)} N tragen. Wie viele mm² braucht es? ${eq(`S = ${z(FB)} N : ${z(sz)} N/mm² = ${z(S)} mm²`)}`, zugstab(`F_B`, `S = ${z(S)} mm²`)],
      [`Nimm das kleinste Gewinde mit genug Fläche. ${w.vor} ${`Gewählt: <b>M${d}</b> mit ${g(REGEL[d].S)} mm².`}`, w.bild],
      [`e) Beim Anziehen entsteht in M${d} etwa σ_v = ${sv} N/mm². Dafür braucht es ${eq(`R_e min = 1,5 · ${sv} = ${fmt(rmin)} N/mm²`)}. Klasse ${p.kl} hat nur ${Re}. Verwendbar: <b>${klein ? '8.8' : '6.8 oder 8.8'}</b>.`, kt],
      [`Kontrolle rückwärts: M${d} trägt ${eq(`${g(REGEL[d].S)} mm² · ${z(sz)} N/mm² = ${z(REGEL[d].S * sz)} N`)}. Das ist mehr als F_B = ${z(FB)} N.`, balken('Tragkraft und Betriebskraft', [['M' + d + ' trägt', REGEL[d].S * sz, `${z(REGEL[d].S * sz)} N`], ['F_B', FB, `${z(FB)} N`, '#f3b5cc']])],
    ]);
  },

  sv8: (p: { pe: number; D: number; n: number }) => {
    const A = (Math.PI / 4) * p.D ** 2, q = p.pe / 10, F = ru(q * A), FB = ru((1.5 * F) / p.n), S = ru(FB / 256), w = wahlS(S, TB_GEWINDE), d = w.d, bild = bildVon('sv8', p), trag = REGEL[d].S * 256;
    return E([
      [gegGes(`p_e = ${p.pe} bar, ${l(`D = ${p.D} mm`)}, n = ${p.n}, Klasse 8.8, ν = 1,5 (dicht) und 2,5 (Schraube)`, 'F_B, σ_zul, S und Gewinde'), bild],
      [`Die Luft drückt innen auf die orange Fläche. Sie will den Deckel abheben. Die ${p.n} Schrauben am Rand halten ihn fest.`, hebe(bild, `p_e = ${p.pe} bar`)],
      [`Rechne den Druck um, damit er zu mm passt. 1 bar = 0,1 N/mm², also ${eq(`${p.pe} bar = ${g(q)} N/mm²`)}`, tausche(bild, [`p_e = ${p.pe} bar`, `${g(q)} N/mm²`])],
      [`Kraft auf den Deckel = Druck mal Kreisfläche: ${eq(`${f('F')} = ${g(q)} N/mm² · π/4 · (${p.D} mm)² = ${f(`${z(F)} N`)}`)}`, mitZeilen(hebe(bild, `⌀${p.D}`), [`F = ${g(q)} · π/4 · ${p.D}² = ${z(F)} N`], R1)],
      [`a) Der Deckel soll sicher dicht bleiben. Darum rechnest du mit der 1,5-fachen Kraft und teilst sie auf: ${eq(`${f('F_B')} = 1,5 · ${z(F)} N : ${p.n} = ${f(`${z(FB)} N`)}`)}`, teileKraft(p.n, `1,5 · F = ${z(1.5 * F)} N`, `F_B = ${z(FB)} N`)],
      [`b) Klasse 8.8 hat R_e = 8 · 8 · 10 = 640 N/mm². Davon nutzt du nur einen Teil: ${eq('σ_zul = 640 N/mm² : 2,5 = 256 N/mm²')}`, balken('Zulässige Spannung und Streckgrenze', [['R_e', 640, '640 N/mm²', '#f0d3d3'], ['σ_zul', 256, '256 N/mm²', '#ffd84d']])],
      [`c) So viel Fläche braucht eine Schraube: ${eq(`S = ${z(FB)} N : 256 N/mm² = ${z(S)} mm²`)}`, zugstab('F_B', `S = ${z(S)} mm²`)],
      [`Suche das nächstgrössere S in der Tabelle. ${w.vor} Gewählt: <b>M${d}</b> mit ${g(REGEL[d].S)} mm².`, w.bild],
      [`Kontrolle: ${p.n} Schrauben M${d} tragen ${eq(`${p.n} · ${g(REGEL[d].S)} · 256 = ${z(p.n * trag)} N`)}. Nötig sind 1,5 · F = ${z(1.5 * F)} N. Das reicht.`, balken('Tragkraft aller Schrauben', [[`${p.n} × M${d}`, p.n * trag, `${z(p.n * trag)} N`], ['1,5 · F', 1.5 * F, `${z(1.5 * F)} N`, '#f3b5cc']])],
    ]);
  },

  sv9: (p: { Fges: number; n: number; kl: Klasse; nu: number }) => {
    const Re = re(p.kl), sz = ru(Re / p.nu), F = ru((p.Fges * 1000) / p.n), A = ru(F / sz), w = wahlS(A, TB_GEWINDE, 'A_s'), d = w.d, nu = g(p.nu), bild = bildVon('sv9', p), [a, b] = ziffern(p.kl), As = REGEL[d].S, sig = F / As;
    return E([
      [gegGes(`${f(`F_ges = ${p.Fges} kN`)}, n = ${p.n}, Klasse ${p.kl}, ν = ${nu}`, 'σ_z zul, F je Schraube, A_s und Schraubengrösse'), bild],
      [`Ein Blindflansch verschliesst ein Rohr. Der Druck innen stösst ihn weg. In den Schrauben entsteht also reiner Zug.`, hebe(bild, 'Druck innen')],
      [`a) Die Schraube darf sich nicht bleibend dehnen. Die Grenze ist R_e = ${a} · ${b} · 10 = ${Re} N/mm². Mit Sicherheit: ${eq(`σ_z zul = ${Re} N/mm² : ${nu} = ${z(sz)} N/mm²`)}`, zugkurve({ Re, Rm: rm(p.kl), tRe: `R_e = ${Re}`, ist: { v: sz, t: `σ_z zul = ${z(sz)}` }, zone: 'elastisch' })],
      [`b) Rechne in Newton: ${p.Fges} kN = ${fmt(p.Fges * 1000)} N. Dann aufteilen: ${eq(`${f('F')} = ${fmt(p.Fges * 1000)} N : ${p.n} = ${f(`${z(F)} N`)}`)}`, teileKraft(p.n, `F_ges = ${fmt(p.Fges * 1000)} N`, `F = ${z(F)} N je Schraube`)],
      [`c) Gesucht ist die tragende Fläche im Gewinde: ${eq(`A_s = ${z(F)} N : ${z(sz)} N/mm² = ${z(A)} mm²`)}. Im Rechenbuch heisst sie S.`, zugstab('F', `A_s = ${z(A)} mm²`)],
      [`Nimm die nächstgrössere Fläche aus dem Tabellenbuch. ${w.vor} Gewählt: <b>M${d}</b> mit ${g(As)} mm².`, w.bild],
      [`Kontrolle mit M${d}: ${eq(`σ_z = ${z(F)} N : ${g(As)} mm² = ${z(sig)} N/mm²`)}. Das liegt unter σ_z zul = ${z(sz)} N/mm².`, balken('Spannung mit dem gewählten Gewinde', [['σ_z zul', sz, `${z(sz)} N/mm²`, '#ffd84d'], [`σ_z mit M${d}`, sig, `${z(sig)} N/mm²`]])],
    ]);
  },

  sv10: (p: { F: number; k: number; n2: number }) => {
    const Fm = p.F * p.k, FB = ru(Fm / 4), S1 = ru(FB / 256), FB2 = ru(Fm / p.n2), S2 = ru(FB2 / 256), w1 = wahlS(S1, TB_GEWINDE), w2 = wahlS(S2, TB_GEWINDE), bild = bildVon('sv10', p);
    return E([
      [gegGes(`${f(`F = ${fmt(p.F)} N`)}, beim Anfahren bis ${p.k}-mal so viel, Klasse 8.8, ν = 2,5`, `F_B, S und Gewinde bei 4 und bei ${p.n2} Schrauben`), bild],
      [`Rechne mit dem schlimmsten Fall, nicht mit dem normalen Vorschub. Ein falsches Anfahren genügt für den Bruch: ${eq(`${p.k} · ${fmt(p.F)} N = ${fmt(Fm)} N`)}`, balken('Normaler Vorschub und schlimmster Fall', [['Vorschub', p.F, `${fmt(p.F)} N`], ['falsch angefahren', Fm, `${fmt(Fm)} N`, '#f3b5cc']])],
      [`a) Diese Kraft teilen sich 4 Schrauben: ${eq(`${f('F_B')} = ${fmt(Fm)} N : 4 = ${f(`${z(FB)} N`)}`)}`, teileKraft(4, `${fmt(Fm)} N`, `F_B = ${z(FB)} N je Schraube`)],
      [`b) Klasse 8.8: R_e = 640 N/mm². ${eq('σ_zul = 640 N/mm² : 2,5 = 256 N/mm²')}. Damit ${eq(`S = ${z(FB)} N : 256 N/mm² = ${z(S1)} mm²`)}`, zugstab('F_B', `S = ${z(S1)} mm²`)],
      [`Wähle das kleinste Gewinde, das reicht. ${w1.vor} Gewählt: <b>M${w1.d}</b> mit ${g(REGEL[w1.d].S)} mm².`, w1.bild],
      [`c) Jetzt sind es ${p.n2} Schrauben. Jede trägt weniger: ${eq(`${f('F_B')} = ${fmt(Fm)} N : ${p.n2} = ${f(`${z(FB2)} N`)}`)} und ${eq(`S = ${z(FB2)} N : 256 N/mm² = ${z(S2)} mm²`)}`, teileKraft(p.n2, `${fmt(Fm)} N`, `F_B = ${z(FB2)} N je Schraube`)],
      [`${w2.vor} Es genügt <b>M${w2.d}</b>. ${w2.d < w1.d ? 'Mehr Schrauben heisst also kleinere Schrauben.' : 'Der Sprung in der Tabelle ist gross. Darum bleibt hier das gleiche Gewinde.'}`, w2.bild],
      [`Kontrolle: Alle Querschnitte zusammen müssen gleich gross sein. ${eq(`4 · ${z(S1)} = ${z(4 * S1)}`)} und ${eq(`${p.n2} · ${z(S2)} = ${z(p.n2 * S2)} mm²`)}. Das passt bis auf das Runden.`, balken('Nötige Gesamtfläche', [['4 Schrauben', 4 * S1, `${z(4 * S1)} mm²`], [`${p.n2} Schrauben`, p.n2 * S2, `${z(p.n2 * S2)} mm²`]])],
    ]);
  },

  sv11: (p: { d: Gewinde; kl: Klasse }) => {
    const Re = re(p.kl), sv = sigmaV(p.d), rmin = reMin(sv), ok = Re >= rmin, [a, b] = ziffern(p.kl), bild = bildVon('sv11', p), klein = p.d <= 6;
    const t = tab('Vorspannung beim Anziehen von Hand', [['Gewinde', 'σ_v in N/mm²'], ['M5, M6', '350'], ['M8, M10, M12', '280']], [240, 240], klein ? 1 : 2);
    return E([
      [gegGes(`Schraube M${p.d}, Klasse ${p.kl}, von Hand angezogen`, 'R_e, σ_v, R_e min. Reicht die Klasse?'), bild],
      [`a) Was hält der Werkstoff aus? ${eq(`R_e = ${a} · ${b} · 10 = ${Re} N/mm²`)}`, mitZeilen(() => B.kopfKlasse(p.kl), [`R_e = ${a} · ${b} · 10 = ${Re} N/mm²`], R1)],
      [`b) Was entsteht beim Anziehen? Von Hand zieht man kleine Schrauben stärker an, als sie es brauchen. Die Tabelle sagt für M${p.d}: ${eq(`σ_v = ${sv} N/mm²`)}`, t],
      [`c) Zum Zug kommt das Verdrehen, und die Hand ist ungenau. Darum der Zuschlag 1,5: ${eq(`R_e min = 1,5 · ${sv} N/mm² = ${fmt(rmin)} N/mm²`)}`, mitZeilen(hebe(bild, 'F_V'), [`R_e min = 1,5 · ${sv} = ${fmt(rmin)} N/mm²`], R1)],
      [`d) Vergleiche: vorhanden ${Re}, nötig ${fmt(rmin)} N/mm². Also <b>${ok ? 'Ja, R_e ≥ R_e min' : 'Nein, R_e < R_e min'}</b>. ${ok ? 'Die Schraube bleibt beim Anziehen elastisch.' : 'Beim Anziehen von Hand kann sie sich bleibend dehnen.'}`, balken('Vorhandene und nötige Streckgrenze', [['R_e', Re, `${Re} N/mm²`, ok ? '#cfe8d8' : '#f0d3d3'], ['R_e min', rmin, `${fmt(rmin)} N/mm²`, '#ffd84d']])],
      [ok ? `Kontrolle rückwärts: ${eq(`${Re} : ${sv} = ${fmt(Re / sv, 2)}`)}. Das ist mindestens 1,5.` : `Kontrolle rückwärts: ${eq(`${Re} : ${sv} = ${fmt(Re / sv, 2)}`)}. Verlangt ist 1,5. Mit 8.8 wären es ${eq(`640 : ${sv} = ${fmt(640 / sv, 2)}`)}. Nimm also 8.8.`, mitZeilen(bild, [`${Re} : ${sv} = ${fmt(Re / sv, 2)}`, `verlangt: 1,5`])],
    ]);
  },

  sv12: (p: { F: number; n: number; kl: Klasse; z: number }) => {
    const Z = rechenZeilen('sv12', p), FB = ru(p.F / p.n), Re = re(p.kl), sz = ru(Re / 2.5), S = ru(FB / sz), [a, b] = ziffern(p.kl), bild = bildVon('sv12', p);
    const OK = [`Zeile 1: ${p.n} Schrauben teilen sich die Kraft. Also durch ${p.n}. Das stimmt.`, `Zeile 2: Beide Zahlen mal 10 gibt die Streckgrenze. Das stimmt.`, `Zeile 3: Die Sicherheit macht den erlaubten Wert kleiner. Also geteilt. Das stimmt.`];
    const NEIN = [`Zeile 1 ist falsch. Lena rechnet mal ${p.n}. Dann hätte jede Schraube mehr Kraft als alle zusammen. Das kann nicht sein.`, `Zeile 2 ist falsch. ${a} · 100 ist die Zugfestigkeit R_m. Für R_e braucht es beide Zahlen.`, `Zeile 3 ist falsch. Lena rechnet mal 2,5. Dann wäre mehr erlaubt als die Streckgrenze. Sicherheit heisst aber weniger.`, `Zeile 4 ist falsch. Kraft geteilt durch Spannung gibt eine Fläche. N : N/mm² = mm². Mal gerechnet gibt keine Fläche.`];
    const gut = zeilen('Richtige Rechnung', [[`F_B = ${fmt(p.F)} N : ${p.n} = ${z(FB)} N`, 'ok'], [`R_e = ${a} · ${b} · 10 = ${Re} N/mm²`, 'ok'], [`σ_zul = ${Re} : 2,5 = ${z(sz)} N/mm²`, 'ok'], [`S = ${z(FB)} : ${z(sz)} = ${z(S)} mm²`, 'gelb']]);
    return E([
      [gegGes(`${f(`F = ${fmt(p.F)} N`)}, n = ${p.n}, Klasse ${p.kl}, ν = 2,5 und Lenas Rechnung`, 'die erste falsche Zeile und das richtige S'), bild],
      ['Prüfe Zeile für Zeile von oben. Frag dich jedes Mal: Muss der Wert grösser oder kleiner werden? Ein Fehler zieht sich nach unten weiter.', zeilen('Lenas Rechnung', Z.map((t, i) => [`${i + 1}) ${t}`]))],
      ...OK.slice(0, p.z).map((t, i): [string, Bild] => [t, stand(Z, i, false)]),
      [`a) ${NEIN[p.z]} Der Fehler ist in <b>Zeile ${p.z + 1}</b>.`, stand(Z, p.z, true)],
      [`b) Jetzt richtig, bis zur zulässigen Spannung: ${eq(`${f('F_B')} = ${fmt(p.F)} N : ${p.n} = ${z(FB)} N`)}, ${eq(`R_e = ${Re} N/mm²`)}, ${eq(`σ_zul = ${Re} : 2,5 = ${z(sz)} N/mm²`)}`, teileKraft(p.n, `F = ${fmt(p.F)} N`, `F_B = ${z(FB)} N je Schraube`)],
      [`Einsetzen: ${eq(`S = ${z(FB)} N : ${z(sz)} N/mm² = ${z(S)} mm²`)}`, gut],
      [`Kontrolle rückwärts: Alle ${p.n} Schrauben zusammen tragen ${eq(`${p.n} · ${z(S)} mm² · ${z(sz)} N/mm² ≈ ${z(p.F)} N`)}. Das ist wieder F.`, zugstab('F_B', `S = ${z(S)} mm²`)],
    ]);
  },

  sv13: (p: { kl: Klasse }) => {
    const [a, b] = ziffern(p.kl), k = mutterKlasse(p.kl), kopf = bildVon('sv13', p), b1 = tausche(kopf, ['?', String(k)]);
    return E([
      [gegGes(`Schraube der Klasse ${p.kl}`, 'Klasse der Mutter und ihre Zugfestigkeit R_m'), kopf],
      [`Schraube und Mutter tragen die gleiche Kraft. Ist die Mutter schwächer, reisst ihr Gewinde aus. Sie muss also mindestens so zugfest sein wie die Schraube.`, zeig(() => B.verbindung({ art: 'durchsteck', FV: 'F_V' }), 'mutter')],
      [`a) Für die Zugfestigkeit steht bei der Schraube die erste Zahl. Die Mutter bekommt genau diese: Klasse <b>${k}</b>.`, hebe(b1, String(k))],
      [`b) Bei der Mutter gibt es nur eine Zahl. Sie funktioniert wie die erste Zahl der Schraube: ${eq(`R_m = ${k} · 100 = ${k * 100} N/mm²`)}`, mitZeilen(b1, [`R_m = ${k} · 100 = ${k * 100} N/mm²`], R1)],
      [`Kontrolle: Die Schraube hat ${eq(`R_m = ${a} · 100 = ${rm(p.kl)} N/mm²`)}. Beide sind gleich fest. Die ${b} hinter dem Punkt gehört nur zur Streckgrenze der Schraube.`, balken('Zugfestigkeit R_m', [['Schraube', rm(p.kl), `${rm(p.kl)} N/mm²`], ['Mutter', k * 100, `${k * 100} N/mm²`, '#ffd84d']])],
    ]);
  },

  sv14: (p: { d: TabGewinde; kl: '8.8' | '10.9'; l: number; mu: MuTB; rb: boolean }) => {
    const MA = p.rb ? tabelle(p.d, p.kl, true).MA : tb232(p.d, p.kl, p.mu).MA, lm = p.l / 1000, FH = MA / lm, bild = fhLinks(bildVon('sv14', p)), b1 = tausche(bild, ['M_A', `M_A = ${g(MA)} N·m`]);
    const MU = [0.08, 0.12, 0.16] as MuTB[];
    const zt = p.rb ? tab('Buchtabelle bei μ = 0,12', [['Gewinde', 'Klasse', 'M_A in N·m'], [`M${p.d}`, p.kl, g(MA)]], [150, 150, 220], [1, 2]) : tab('Tabellenbuch S. 232', [['M_A in N·m', ...MU.map((q) => `μ = ${g(q)}`)], [`M${p.d} – ${p.kl}`, ...MU.map((q) => g(tb232(p.d, p.kl, q).MA))]], [180, 130, 130, 130], [1, MU.indexOf(p.mu) + 1]);
    return E([
      [gegGes(`Schraube M${p.d} – ${p.kl}, μ = ${g(p.mu)}, ${l(`ℓ = ${p.l} mm`)}`, 'M_A aus der Tabelle und höchste Handkraft F_H'), bild],
      [`a) Die Tabelle nennt den Höchstwert. Suche Gewinde, Klasse und Reibungszahl: ${eq(`${m('M_A')} = ${m(`${g(MA)} N·m`)}`)}. ${p.rb ? 'Hier gilt die Buchtabelle.' : 'Mehr Reibung braucht mehr Moment.'}`, zt],
      [`Die Hand drückt aussen am Schlüssel. Kraft mal Hebelarm gibt das Moment: ${eq(`${m('M_A')} = ${f('F_H')} · ${l('ℓ')}`)}`, hebe(b1, `ℓ = ${p.l}`)],
      [`Du suchst die Kraft. Teile beide Seiten durch ℓ: ${eq(`${f('F_H')} = ${m('M_A')} : ${l('ℓ')}`)}`, mitZeilen(b1, ['M_A = F_H · ℓ', 'F_H = M_A : ℓ'])],
      [`Das Moment hat Meter in der Einheit. Also auch die Länge in Meter: ${eq(`${p.l} mm = ${l(`${g(lm)} m`)}`)}`, tausche(b1, [`ℓ = ${p.l}`, `ℓ = ${g(lm)} m`])],
      [`b) Einsetzen: ${eq(`${f('F_H')} = ${g(MA)} N·m : ${g(lm)} m = ${f(`${z(FH)} N`)}`)}`, mitZeilen(tausche(b1, ['F_H = ?', `F_H = ${fmt(FH)} N`]), [`F_H = ${g(MA)} : ${g(lm)} = ${z(FH)} N`], R1)],
      [`Kontrolle: ${eq(`${z(FH)} N · ${g(lm)} m = ${g(MA)} N·m`)}. ${FH < 400 ? `${fmt(FH)} N entsprechen etwa ${fmt(FH / 9.81, 0)} kg. So stark kann man leicht drücken. Mit zu viel Kraft überlastest du die Schraube.` : `${fmt(FH)} N entsprechen etwa ${fmt(FH / 9.81, 0)} kg. Das ist für eine Hand sehr viel. Hier braucht es einen längeren Schlüssel.`}`, tausche(b1, ['F_H = ?', `F_H = ${fmt(FH)} N`])],
    ]);
  },

  sv15: (p: { d: TabGewinde; l1: number; l2: number; rb: boolean }) => {
    const MA = tabelle(p.d, '8.8', p.rb).MA, x = p.l2 / p.l1, neu = x * MA, bild = bildVon('sv15', p), kurz: Bild = () => B.schluessel({ l: `ℓ = ${p.l1}`, MA: `M_A = ${g(MA)} N·m`, FH: 'F_H' });
    return E([
      [gegGes(`Schraube M${p.d} – 8.8, ${l(`ℓ alt = ${p.l1} mm`)}, mit Rohr ${l(`ℓ neu = ${p.l2} mm`)}, gleiche Handkraft`, 'Faktor x, neues M_A und die Folge'), bild],
      [`Zuerst ohne Rohr. Nico erreicht genau den Höchstwert aus der Tabelle: ${eq(`${m('M_A')} = ${m(`${g(MA)} N·m`)}`)}`, kurz],
      [`Das Rohr macht nur den Hebel länger. In M_A = F_H · ℓ bleibt F_H gleich. Also wächst M_A im gleichen Verhältnis wie ℓ.`, hebe(bild, `ℓ = ${p.l2}`)],
      [`a) Neu geteilt durch alt: ${eq(`x = ${p.l2} mm : ${p.l1} mm = ${z(x)}`)}`, mitZeilen(balken('Hebelarme', [['ℓ alt', p.l1, `${p.l1} mm`], ['ℓ neu', p.l2, `${p.l2} mm`, '#ffd84d']]), [`x = ${p.l2} : ${p.l1} = ${z(x)}`], R1)],
      [`b) Das Moment wächst mit. Nimm den Bruch, dann rundest du erst am Schluss: ${eq(`${m('M_A')} = ${p.l2} : ${p.l1} · ${g(MA)} N·m = ${m(`${z(neu)} N·m`)}`)}`, balken('Anziehdrehmoment', [['erlaubt', MA, `${g(MA)} N·m`, '#cfe8d8'], ['mit Rohr', neu, `${z(neu)} N·m`, '#f3b5b5']])],
      [`c) Der Höchstwert nutzt R_e schon fast ganz aus. Mit dem Rohr kommt die Schraube in den roten Bereich. <b>Die Schraube wird überlastet und kann plastisch verformt werden oder brechen.</b>`, zugkurve({ Re: 640, Rm: 800, tRe: 'R_e', tRm: 'R_m: Bruch', zone: 'bleibend' })],
      [`Mehr Vorspannkraft klingt sicherer, ist es aber nicht. Eine bleibend gedehnte Schraube ist beschädigt. Kontrolle zum Rechnen: ${eq(`${z(neu)} : ${g(MA)} ≈ ${z(x)}`)}, gleich wie bei den Längen.`, mitZeilen(bild, [`${z(neu)} : ${g(MA)} ≈ ${z(x)}`, `${p.l2} : ${p.l1} = ${z(x)}`])],
    ]);
  },

  sv16: (p: { d: Gewinde; MA: number; eta: number }) => {
    const P = REGEL[p.d].P, Mm = p.MA * 1000, FV = fvAusMA(Mm, P, p.eta), ohne = fvAusMA(Mm, P, 1), bild = ruecke(bildVon('sv16', p), 'FV', 48), e = g(p.eta);
    return E([
      [gegGes(`M${p.d}, ${l(`P = ${g(P)} mm`)}, ${m(`M_A = ${p.MA} N·m`)}, η = ${e}`, 'Vorspannkraft F_V'), bild],
      ['Beim Drehen wandert die Mutter auf dem Gewinde nach oben. Sie zieht die Schraube lang. Aus dem Drehmoment wird eine Zugkraft.', hebe(bild, `M_A = ${p.MA} N·m`)],
      [`Bei einer ganzen Umdrehung (2 · π) rückt die Mutter nur ${l(`P = ${g(P)} mm`)} weiter. Kleiner Weg gibt grosse Kraft. Darum steht P unten im Bruch.`, () => B.ebene({ alpha: 'φ' })],
      [`Ein grosser Teil geht durch Reibung verloren. Nur η = ${e}, also ${fmt(p.eta * 100)} %, spannt die Schraube.`, balken('Wohin geht das Anziehdrehmoment?', [['Reibung', 1 - p.eta, `${fmt((1 - p.eta) * 100)} %`, '#dfe3e8'], ['spannt die Schraube', p.eta, `${fmt(p.eta * 100)} %`, '#ffd84d']])],
      [`P ist in mm, also auch M_A mit mm: ${eq(`${p.MA} N·m · 1000 = ${m(`${fmt(Mm)} N·mm`)}`)}`, tausche(bild, [`M_A = ${p.MA} N·m`, `${fmt(Mm)} N·mm`])],
      [`Einsetzen: ${eq(`${f('F_V')} = ${fmt(Mm)} N·mm · 2 · π : ${g(P)} mm · ${e} = ${f(`${z(FV)} N`)}`)}. Das sind etwa ${z(FV / 1000)} kN.`, mitZeilen(tausche(bild, ['F_V = ?', `F_V = ${z(FV / 1000)} kN`]), [`F_V = ${fmt(Mm)} · 2π : ${g(P)} · ${e}`, `F_V = ${z(FV)} N`], R1)],
      [`Kontrolle: Ohne Reibung wären es ${eq(`${fmt(Mm)} · 2 · π : ${g(P)} = ${z(ohne)} N`)}. Davon ${fmt(p.eta * 100)} % geben wieder ${z(FV)} N.`, balken('Vorspannkraft ohne und mit Reibung', [['ohne Reibung', ohne, `${z(ohne)} N`, '#dfe3e8'], ['mit Reibung', FV, `${z(FV)} N`, '#f3b5cc']])],
    ]);
  },

  sv17: (p: { d: Gewinde; FV: number; eta: number }) => {
    const P = REGEL[p.d].P, MA = maAusFV(p.FV * 1000, P, p.eta) / 1000, ideal = MA * p.eta, bild = ruecke(bildVon('sv17', p), 'FV', 48), e = g(p.eta), N = fmt(p.FV * 1000);
    return E([
      [gegGes(`M${p.d}, ${l(`P = ${g(P)} mm`)}, ${f(`F_V = ${p.FV} kN`)}, η = ${e}`, 'Anziehdrehmoment M_A'), bild],
      ['Hier läuft es rückwärts. Die Zugkraft in der Schraube ist verlangt. Wie stark musst du dafür drehen?', hebe(bild, 'M_A = ?')],
      [`Ausgangsformel: ${eq(`${f('F_V')} = ${m('M_A')} · 2 · π : P · η`)}. Alles ausser M_A muss auf die andere Seite: ${eq(`${m('M_A')} = ${f('F_V')} · P : (2 · π · η)`)}`, mitZeilen(bild, ['F_V = M_A · 2 · π : P · η', 'M_A = F_V · P : (2 · π · η)'])],
      [`Das Ergebnis soll N·m sein. Also Newton und Meter: ${eq(`${p.FV} kN = ${N} N`)} und ${eq(`${g(P)} mm = ${fmt(P / 1000, 5)} m`)}`, tausche(bild, [`F_V = ${p.FV} kN`, `F_V = ${N} N`])],
      [`Einsetzen: ${eq(`${m('M_A')} = ${N} N · ${fmt(P / 1000, 5)} m : (2 · π · ${e}) = ${m(`${z(MA)} N·m`)}`)}`, mitZeilen(tausche(bild, ['M_A = ?', `M_A = ${fmt(MA)} N·m`]), [`M_A = ${N} · ${fmt(P / 1000, 5)} : (2π · ${e})`, `M_A = ${z(MA)} N·m`], R1)],
      [`Ohne Reibung wäre η = 1. Dann brauchte es nur ${z(ideal)} N·m. Der Rest von ${z(MA - ideal)} N·m geht in die Reibung.`, balken('Wofür braucht es das Moment?', [['ganz', MA, `${z(MA)} N·m`, '#cfe8d8'], ['nur zum Spannen', ideal, `${z(ideal)} N·m`, '#ffd84d']])],
      [`Kontrolle rückwärts: ${eq(`${z(MA)} N·m · 2 · π : ${fmt(P / 1000, 5)} m · ${e} ≈ ${N} N`)}. Das ist die verlangte Vorspannkraft.`, tausche(bild, ['M_A = ?', `M_A = ${fmt(MA)} N·m`])],
    ]);
  },

  sv18: (p: { d: Gewinde; kl: Klasse; FV: number }) => {
    const S = REGEL[p.d].S, sz = (p.FV * 1000) / S, Re = re(p.kl), nu = Re / sz, [a, b] = ziffern(p.kl), bild = bildVon('sv18', p), N = fmt(p.FV * 1000);
    return E([
      [gegGes(`M${p.d} – ${p.kl}, ${f(`F_V = ${p.FV} kN = ${N} N`)}`, 'Zugspannung σ_z und Sicherheit ν gegen R_e'), bild],
      ['Die Vorspannkraft zieht die Schraube lang. Am schwächsten ist sie im Gewinde. Dort fehlt Werkstoff.', zeig(bild, 'gewUnten')],
      [`Rechne darum nicht mit dem Nenn-⌀, sondern mit dem Spannungsquerschnitt aus dem Tabellenbuch: ${eq(`S = ${g(S)} mm²`)}`, querschnitt(p.d, S)],
      [`a) Kraft geteilt durch Fläche: ${eq(`σ_z = ${N} N : ${g(S)} mm² = ${z(sz)} N/mm²`)}`, zugstab(`F_V = ${p.FV} kN`, `S = ${g(S)} mm²`, `σ_z = ${z(sz)} N/mm²`)],
      [`b) Wie weit ist es bis zum bleibenden Dehnen? Klasse ${p.kl}: ${eq(`R_e = ${a} · ${b} · 10 = ${Re} N/mm²`)}`, zugkurve({ Re, Rm: rm(p.kl), tRe: `R_e = ${Re}`, ist: { v: sz, t: `σ_z = ${z(sz)}` }, zone: 'elastisch' })],
      [`Teile die Grenze durch das Vorhandene: ${eq(`ν = ${Re} N/mm² : ${z(sz)} N/mm² = ${fmt(nu, 2)}`)}`, mitZeilen(balken('Streckgrenze und Zugspannung', [['R_e', Re, `${Re} N/mm²`, '#dfe3e8'], ['σ_z', sz, `${z(sz)} N/mm²`, '#f3b5cc']]), [`ν = ${Re} : ${z(sz)} = ${fmt(nu, 2)}`], R1)],
      [`Kontrolle über die Kraft: Bis R_e trägt die Schraube ${eq(`${Re} N/mm² · ${g(S)} mm² = ${z(Re * S)} N`)}. Geteilt durch ${N} N gibt das wieder ${fmt(nu, 2)}. ν ist grösser als 1, die Schraube bleibt elastisch.`, mitZeilen(bild, [`${z(Re * S)} : ${N} = ${fmt(nu, 2)}`])],
    ]);
  },

  sv19: (p: { d: Gewinde; MA: number; eta: number }) => {
    const Pr = REGEL[p.d].P, Pf = ({ 8: 1, 10: 1.25, 12: 1.5, 16: 1.5, 20: 1.5 } as Record<number, number>)[p.d], Mm = fmt(p.MA * 1000), a = fvAusMA(p.MA * 1000, Pr, p.eta), b = fvAusMA(p.MA * 1000, Pf, p.eta), e = g(p.eta);
    return E([
      [gegGes(`M${p.d}, ${m(`M_A = ${p.MA} N·m`)}, η = ${e}, Regelgewinde ${l(`P = ${g(Pr)} mm`)}, Feingewinde ${l(`P = ${g(Pf)} mm`)}`, 'F_V bei beiden Gewinden und der Grund'), bildVon('sv19', p)],
      ['Wickle einen Gewindegang ab. Du bekommst eine Rampe. Beide sind etwa gleich lang, aber das Feingewinde steigt weniger.', rampen(Pr, Pf)],
      [`M_A in N·mm, weil P in mm ist: ${eq(`${p.MA} N·m = ${m(`${Mm} N·mm`)}`)}. Alles ausser P bleibt gleich.`, mitZeilen(rampen(Pr, Pf), [`M_A = ${Mm} N·mm`])],
      [`a) Regelgewinde: ${eq(`${f('F_V')} = ${Mm} N·mm · 2 · π : ${g(Pr)} mm · ${e} = ${f(`${z(a)} N`)}`)}`, mitZeilen(rampen(Pr, Pf, 1), [`F_V = ${z(a)} N`], R1)],
      [`b) Feingewinde: ${eq(`${f('F_V')} = ${Mm} N·mm · 2 · π : ${g(Pf)} mm · ${e} = ${f(`${z(b)} N`)}`)}`, mitZeilen(rampen(Pr, Pf, 2), [`F_V = ${z(b)} N`], R1)],
      ['c) Auf einer flachen Rampe schiebst du mit gleicher Kraft eine schwerere Last hinauf. <b>Kleinere Steigung, kleinerer Steigungswinkel: grössere Vorspannkraft.</b> «Grösserer Steigungswinkel» ist falsch, das Feingewinde ist ja flacher.', balken('Vorspannkraft bei gleichem Anziehdrehmoment', [['Regelgewinde', a, `${z(a)} N`], ['Feingewinde', b, `${z(b)} N`, '#ffd84d']])],
      [`Kontrolle: Die Kräfte verhalten sich umgekehrt wie die Steigungen. ${eq(`${z(b)} : ${z(a)} = ${fmt(b / a, 2)}`)} und ${eq(`${g(Pr)} : ${g(Pf)} = ${fmt(Pr / Pf, 2)}`)}. Gleich.`, mitZeilen(rampen(Pr, Pf), [`${z(b)} : ${z(a)} = ${fmt(b / a, 2)}`, `${g(Pr)} : ${g(Pf)} = ${fmt(Pr / Pf, 2)}`])],
    ]);
  },

  sv20: (p: { d: Gewinde }) => {
    const S = REGEL[p.d].S, sv = sigmaV(p.d), F = sv * S, buch = FV_HAND[p.d]!, bild = bildVon('sv20', p), i = p.d <= 6 ? 1 : p.d <= 12 ? 2 : 3;
    return E([
      [gegGes(`Schraube M${p.d}, von Hand angezogen, Erfahrungswerte für σ_v`, 'geschätzte Vorspannkraft F_v'), bild],
      ['Ohne Drehmomentschlüssel kennt man M_A nicht genau. Darum nimmt man die Spannung, die erfahrungsgemäss entsteht.', hebe(bild, 'M_A')],
      [`Suche die Zeile für M${p.d}: ${eq(`σ_v = ${sv} N/mm²`)}. Kleine Schrauben zieht man von Hand verhältnismässig stärker an.`, tab('Erfahrungswerte der Vorspannung', [['Gewinde', 'σ_v in N/mm²'], ['M4 bis M6', '350'], ['M8 bis M12', '280'], ['M16 bis M20', '180']], [240, 240], i)],
      [`Die Spannung wirkt auf die tragende Fläche im Gewinde: ${eq(`S = ${g(S)} mm²`)} aus dem Tabellenbuch.`, querschnitt(p.d, S)],
      [`Spannung mal Fläche gibt die Kraft: ${eq(`${f('F_v')} = ${sv} N/mm² · ${g(S)} mm² = ${f(`${z(F)} N`)}`)}`, zugstab(`F_v = ${z(F)} N`, `S = ${g(S)} mm²`, `σ_v = ${sv} N/mm²`)],
      [`Kontrolle mit dem Tabellenbuch: Dort steht für M${p.d} rund ${fmt(buch)} N. Der Unterschied ist nur etwa ${fmt(Math.abs(F / buch - 1) * 100, 1)} %. Die Schätzung passt.`, balken('Schätzung und Tabellenbuch', [['geschätzt', F, `${z(F)} N`, '#ffd84d'], ['Tabellenbuch', buch, `${fmt(buch)} N`]])],
    ]);
  },

  sv21: (p: { d: Gewinde; FV: number; muG: number; muK: number }) => {
    const q = REGEL[p.d], ph = steigungswinkel(q.P, q.d2), rh = reibwinkel(p.muG), dk = dK(p.d), A1 = Number((q.d2 * Math.tan(Number((ph + rh).toFixed(2)) / GRAD)).toFixed(3)), A2 = Number((p.muK * dk).toFixed(3)), MA = (p.FV * (A1 + A2)) / 2, bild = ruecke(bildVon('sv21', p), 'FV', 48), N = fmt(p.FV * 1000), n3 = (x: number) => fmt(x, 3);
    const roh = ms({ art: 'durchsteck' });
    const Mg = (p.FV * A1) / 2, Mk = (p.FV * A2) / 2;
    return E([
      [gegGes(`M${p.d}, ${l(`P = ${g(q.P)} mm`)}, ${l(`d_2 = ${g(q.d2)} mm`)}, ${f(`F_V = ${p.FV} kN`)}, μ_G = ${g(p.muG)}, μ_K = ${g(p.muK)}`, 'φ, ρ′ und M_A'), bild],
      ['Beim Anziehen arbeitest du an drei Stellen: Du ziehst die Mutter die Rampe hinauf, du überwindest die Reibung im Gewinde und die Reibung am Kopf.', reibOrte(roh, true, true)],
      [`a) Die Rampe steigt auf einem Umfang um P. ${eq(`tan φ = ${g(q.P)} : (π · ${g(q.d2)})`)}, also ${eq(`φ = ${fmt(ph, 2)}°`)}. Das ist sehr flach.`, mitZeilen(() => B.ebene({ alpha: 'φ' }), [`tan φ = ${g(q.P)} : (π · ${g(q.d2)})`, `φ = ${fmt(ph, 2)}°`], R1)],
      [`b) Die Reibung wirkt wie eine steilere Rampe. Die schrägen Flanken (60° : 2 = 30°) verstärken sie: ${eq(`tan ρ′ = ${g(p.muG)} : cos 30°`)}, also ${eq(`ρ′ = ${fmt(rh, 2)}°`)}`, mitZeilen(reibOrte(roh, true, false), [`tan ρ′ = ${g(p.muG)} : cos 30°`, `ρ′ = ${fmt(rh, 2)}°`], R1)],
      [`c) Teil Gewinde: Winkel zusammenzählen, dann mal d_2. ${eq(`${g(q.d2)} mm · tan ${fmt(ph + rh, 2)}° = ${n3(A1)} mm`)}`, mitZeilen(reibOrte(roh, true, false), [`φ + ρ′ = ${fmt(ph + rh, 2)}°`, `${g(q.d2)} · tan ${fmt(ph + rh, 2)}° = ${n3(A1)} mm`])],
      [`Teil Kopf: ${eq(`d_K ≈ 1,3 · ${p.d} mm = ${g(dk)} mm`)} und ${eq(`${g(p.muK)} · ${g(dk)} mm = ${n3(A2)} mm`)}`, mitZeilen(reibOrte(roh, false, true), [`d_K ≈ 1,3 · ${p.d} = ${g(dk)} mm`, `${g(p.muK)} · ${g(dk)} = ${n3(A2)} mm`])],
      [`Zusammen: ${eq(`${m('M_A')} = ${N} N · ½ · (${n3(A1)} + ${n3(A2)}) mm = ${fmt(MA * 1000, 0)} N·mm`)}. Geteilt durch 1000 sind das ${m(`${z(MA)} N·m`)}.`, mitZeilen(tausche(bild, ['M_A = ?', `M_A = ${fmt(MA)} N·m`]), [`M_A = ${N} · ½ · (${n3(A1)} + ${n3(A2)})`, `M_A = ${z(MA)} N·m`], R1)],
      [`Kontrolle: Zähle die Teile einzeln. Gewinde ${z(Mg)} N·m und Kopf ${z(Mk)} N·m geben zusammen ${z(Mg + Mk)} N·m. Die Kopfreibung braucht also rund ${fmt((Mk / MA) * 100, 0)} %.`, balken('Anteile am Anziehdrehmoment', [['Gewinde', Mg, `${z(Mg)} N·m`], ['Kopfauflage', Mk, `${z(Mk)} N·m`, '#ffd84d']])],
    ]);
  },
};
void dazu;
