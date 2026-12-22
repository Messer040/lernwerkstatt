// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Karten «gleiten» und «schraege». Moment, Durchdrehen und Rollen: erklaerung-moment.ts
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { dreieck, plan, radMoment, waage } from '../kraefte-zerlegen/erklaerung-bilder';
import { ketten } from '../kraefte-addieren/erklaerung-bilder';
import { ABWECHSLUNG } from './abwechslung';
import * as A from './bilder-abwechslung';
import * as B from './bilder';
import * as Z from './erklaerung-bilder';
import { SCHRITTE_MOMENT } from './erklaerung-moment';

const g = 9.81, rad = (a: number) => (a * Math.PI) / 180;
const FN = f('F_N'), FR = f('F_R'), FG = f('F_G'), FH = f('F_H');
const boden = (o: Parameters<typeof B.kisteBoden>[0]): Bild => () => B.kisteBoden(o);
/** Krafteck Schräge: F_N und F_H geben zusammen F_G. */
const eck = (al: number, n: string, h: string, G: string): Bild => () => {
  const s = plan([{ F: Math.cos(rad(al)), a: al - 90, lab: n }, { F: Math.sin(rad(al)), a: 180 + al, lab: h }], { R: G, titel: 'F_G zerlegt', winkel: [[0, 'α']] })();
  [...s.querySelectorAll('text')].filter((t) => t.textContent === 'E').forEach((t) => t.remove()); // läge auf dem Namen von F_H
  return s;
};
// Tabellenbuch S. 38: [Haften trocken, Haften geschmiert, Gleiten trocken, Gleiten geschmiert], gleiche Reihenfolge wie in aufgaben.ts
const PAAR = [
  { paar: 'Stahl/Holz', w: [0.55, 0.1, 0.35, 0.05] },
  { paar: 'Holz/Holz', w: [0.5, 0.2, 0.3, 0.1] },
  { paar: 'Gusseisen/Cu-Sn', w: [0.25, 0.16, 0.2, 0.1] },
];

export const SCHRITTE: SchrittMap = {
  ...SCHRITTE_MOMENT,
  // ───────── Haft- und Gleitreibung ─────────
  r1: (p) => {
    const N = p.m * g, R = p.mu * N, nt = `F_N = ${fmt(N)} N`, rt = `F_R = ${fmt(R)} N`, mt = `m = ${p.m} kg`, mu = `μ_G = ${fmt(p.mu, 2)}`;
    return E([
      [gegGes(`${mt}, ${mu}, g = 9,81 m/s²`, `a) ${f('Normalkraft F_N')}, b) ${f('Reibungskraft F_R')}`), boden({ m: mt, mu })],
      [`Zuerst die senkrechten Kräfte. Die Erde zieht die Kiste mit ${FG} nach unten. Der Boden drückt mit ${FN} zurück.`, boden({ m: mt, FG: 'F_G', FN: 'F_N = ?' })],
      [`a) Der Boden ist waagrecht, sonst drückt nichts. Also ist ${FN} gleich gross wie ${FG}: ${eq(`${FN} = m · g = ${p.m} kg · 9,81 m/s² = ${f(`${fmt(N)} N`)}`)}`, mitZeilen(boden({ m: mt, FG: 'F_G', FN: nt }), [`F_N = ${p.m} kg · 9,81 m/s²`, nt], { resultat: true })],
      [`Jetzt wird gezogen. ${FR} liegt in der Berührfläche und zeigt gegen die Bewegung, hier nach links.`, boden({ m: mt, F: 'F', FN: nt, FR: 'F_R = ?', mu })],
      [`b) ${eq(`${FR} = ${fmt(p.mu, 2)} · ${fmt(N)} N = ${f(`${fmt(R)} N`)}`)}`, mitZeilen(boden({ m: mt, F: 'F', FN: nt, FR: rt, mu }), [`F_R = ${fmt(p.mu, 2)} · ${fmt(N)} N`, rt], { resultat: true })],
      [`Kontrolle: ${fmt(R)} N : ${fmt(N)} N = ${fmt(p.mu, 2)} = μ_G. ${FR} muss kleiner sein als ${FN}, weil μ_G kleiner als 1 ist.`, Z.vergleich([{ t: 'Normalkraft', v: N, lab: nt }, { t: 'Reibungskraft', v: R, lab: rt }])],
    ], { falle: 'Die Masse in kg direkt mit μ malnehmen. Zuerst mit g eine Kraft in N daraus machen.' });
  },
  r2: (p) => {
    const n = `F_N = ${p.FN} N`, z = `F = ${p.FR} N`, q = `F_R = ${p.FR} N`, u = fmt(p.FR / p.FN, 2);
    return E([
      [gegGes(`${f(n)}, ${f(z)}, gleichmässige Bewegung`, 'Reibungszahl μ'), boden({ F: z, FN: n, mu: 'μ = ?' })],
      [`Umgekehrt gefragt: Die Kräfte sind bekannt, μ fehlt. Dafür brauchst du ${FR}. ${FR} hält gegen die Bewegung zurück.`, boden({ F: z, FN: n, FR: 'F_R = ?', mu: 'μ = ?' })],
      [`«Gleichmässig» heisst: weder schneller noch langsamer. Dann heben sich Zugkraft und Reibung auf: ${eq(`${FR} = ${f('F')} = ${f(`${p.FR} N`)}`)}`, boden({ F: z, FN: n, FR: q, mu: 'μ = ?' })],
      [`μ sagt, welcher Teil von ${FN} als Reibung wirkt. Umstellen: μ = ${FR} : ${FN}.`, mitZeilen(Z.vergleich([{ t: 'Normalkraft', v: p.FN, lab: n }, { t: 'Reibungskraft', v: p.FR, lab: q }]), ['μ = F_R : F_N'])],
      [`${eq(`μ = ${p.FR} N : ${p.FN} N = <b>${u}</b>`)}. Newton kürzt sich weg, μ hat keine Einheit.`, mitZeilen(boden({ F: z, FN: n, FR: q, mu: `μ = ${u}` }), [`μ = ${p.FR} N : ${p.FN} N`, `μ = ${u}`], { resultat: true })],
      [`Kontrolle: ${u} · ${p.FN} N ≈ ${p.FR} N. μ liegt unter 1, das passt für trockene oder geschmierte Führungen.`, boden({ F: z, FN: n, FR: q, mu: `μ = ${u}` })],
    ], { falle: 'Verkehrt teilen. Kommt mehr als 1 heraus, hast du F_N : F_R gerechnet.' });
  },
  r3: (p) => {
    const N = p.m * g, n = `F_N = ${fmt(N)} N`, H = fmt(p.mu0 * N), G = fmt(p.mu * N), mt = `m = ${p.m} kg`;
    return E([
      [gegGes(`${mt}, μ_H = ${fmt(p.mu0, 2)}, μ_G = ${fmt(p.mu, 2)}`, `a) ${f('Kraft zum Losreissen')}, b) ${f('Kraft zum Weiterschieben')}`), boden({ m: mt, mu: `μ_H = ${fmt(p.mu0, 2)} · μ_G = ${fmt(p.mu, 2)}` })],
      [`Zuerst ${FN}, die brauchst du zweimal: ${eq(`${FN} = ${p.m} kg · 9,81 m/s² = ${f(`${fmt(N)} N`)}`)}`, mitZeilen(boden({ m: mt, FG: 'F_G', FN: n }), [`F_N = ${p.m} kg · 9,81 m/s²`, n])],
      ['Zwei Zustände: Steht die Maschine noch, gilt μ_H. Rutscht sie schon, gilt die kleinere Zahl μ_G.', boden({ m: mt, F: 'F = ?', FN: n, FR: 'F_R', mu: 'steht noch: μ_H' })],
      [`a) Losreissen: ${eq(`${f('F')} = ${fmt(p.mu0, 2)} · ${fmt(N)} N = ${f(`${H} N`)}`)}`, mitZeilen(boden({ m: mt, F: `F = ${H} N`, FN: n, FR: 'F_R', mu: `μ_H = ${fmt(p.mu0, 2)}` }), [`F = ${fmt(p.mu0, 2)} · ${fmt(N)} N`, `F = ${H} N`], { resultat: true })],
      [`b) Jetzt gleitet sie: ${eq(`${f('F')} = ${fmt(p.mu, 2)} · ${fmt(N)} N = ${f(`${G} N`)}`)}`, mitZeilen(boden({ m: mt, F: `F = ${G} N`, FN: n, FR: 'F_R', Flen: 60, Rlen: 60, mu: `μ_G = ${fmt(p.mu, 2)}` }), [`F = ${fmt(p.mu, 2)} · ${fmt(N)} N`, `F = ${G} N`], { resultat: true })],
      [`Kontrolle: Losreissen (${H} N) braucht mehr als Weiterschieben (${G} N). Das kennst du vom Möbelrücken: Der erste Ruck ist am schwersten.`, Z.vergleich([{ t: 'Losreissen (Haften)', v: p.mu0 * N, lab: `${H} N` }, { t: 'Weiterschieben (Gleiten)', v: p.mu * N, lab: `${G} N` }])],
    ], { falle: 'μ_H und μ_G vertauschen. Merke: H wie halten, G wie gleiten.' });
  },
  r4: (p) => {
    const R = fmt(p.mu * p.FN), F = fmt(2 * p.mu * p.FN), b = () => B.klemm(p);
    return E([
      [gegGes(`${f(`F_N = ${p.FN} N`)} je Backe, μ_H = ${fmt(p.mu, 2)}`, `grösste ${f('Kraft F')} vor dem Rutschen`), b],
      [`Mache das Werkstück frei. Du ziehst nach oben. Die Reibung hält an beiden Backen nach unten zurück.`, hebe(b, 'F_R')],
      ['Zähle die Reibflächen: links eine, rechts eine. Also zwei. Jede Backe drückt mit der vollen Normalkraft.', hebe(b, 'Backe')],
      [`Eine Fläche: ${eq(`${FR} = ${fmt(p.mu, 2)} · ${p.FN} N = ${f(`${R} N`)}`)}`, mitZeilen(b, [`F_R = ${fmt(p.mu, 2)} · ${p.FN} N`, `F_R = ${R} N je Fläche`])],
      [`Beide Flächen halten zusammen: ${eq(`${f('F')} = 2 · ${R} N = ${f(`${F} N`)}`)}`, mitZeilen(() => B.klemm(p, { F: `F = ${F} N` }), [`F = 2 · ${R} N`, `F = ${F} N`], { resultat: true })],
      [`Kontrolle senkrecht: ${R} N links und ${R} N rechts nach unten, ${F} N nach oben. Das ist im Gleichgewicht. Zieht man stärker, rutscht das Werkstück.`, waage(2 * p.mu * p.FN, [{ F: p.mu * p.FN, lab: 'links' }, { F: p.mu * p.FN, lab: 'rechts' }], `F = ${F} N`)],
    ], { falle: 'Nur eine Reibfläche rechnen. Oder F_N verdoppeln und dann nochmals mal 2.' });
  },
  rb1: (p) => {
    const H = fmt(p.mu0 * p.FG), G = fmt(p.mu * p.FG), gt = `F_G = ${p.FG} N`;
    return E([
      [gegGes(`${f(gt)}, μ_H = ${fmt(p.mu0)}, μ_G = ${fmt(p.mu)}`, `a) ${f('Anschieben')}, b) ${f('Weiterschieben')}`), Z.palette({ FG: gt })],
      [`Die Schiene ist waagrecht. Sie trägt die ganze Last: ${eq(`${FN} = ${FG} = ${p.FG} N`)}`, Z.palette({ FG: 'F_G', FN: `F_N = ${p.FG} N` })],
      [`Du schiebst nach rechts. ${FR} hält nach links zurück. Solange die Palette steht, haftet sie. Es gilt μ_H.`, Z.palette({ FN: 'F_N', F: 'F = ?', FR: 'F_R', mu: `steht: μ_H = ${fmt(p.mu0)}` })],
      [`a) ${eq(`${f('F')} = ${fmt(p.mu0)} · ${p.FG} N = ${f(`${H} N`)}`)}`, mitZeilen(Z.palette({ FN: 'F_N', F: `F = ${H} N`, FR: 'F_R' }), [`F = ${fmt(p.mu0)} · ${p.FG} N`, `F = ${H} N`], { resultat: true })],
      [`b) Jetzt bewegt sie sich, also gilt μ_G: ${eq(`${f('F')} = ${fmt(p.mu)} · ${p.FG} N = ${f(`${G} N`)}`)}`, mitZeilen(Z.palette({ FN: 'F_N', F: `F = ${G} N`, FR: 'F_R', v: 'v' }), [`F = ${fmt(p.mu)} · ${p.FG} N`, `F = ${G} N`], { resultat: true })],
      [`Kontrolle: ${H} N ist grösser als ${G} N. Losreissen ist immer schwerer. Und beide Kräfte sind viel kleiner als die Last.`, Z.vergleich([{ t: 'Anschieben', v: p.mu0 * p.FG, lab: `${H} N` }, { t: 'Weiterschieben', v: p.mu * p.FG, lab: `${G} N` }])],
    ]);
  },
  rb5: (p) => {
    const F = p.F * 1000, G = F / p.mu, S = fmt(G / p.n), b = () => B.schraubenverbindung(p);
    return E([
      [gegGes(`${f(`F = ${fmt(p.F)} kN = ${fmt(F)} N`)}, μ = ${fmt(p.mu)}, ${p.n} Schrauben, 1 Reibfläche`, `${f('Spannkraft F_N')} je Schraube`), b],
      ['Die Schrauben ziehen die Stäbe nur zusammen. Die Zugkraft läuft durch die Reibfläche zwischen den Stäben, nicht durch die Schraubenschäfte.', hebe(b, 'F_N = ? je Schraube')],
      [`Damit nichts rutscht, muss die Reibung die ganze Zugkraft halten: ${eq(`${FR} = ${f('F')} = ${fmt(F)} N`)}`, Z.vergleich([{ t: 'Zugkraft am Stab', v: F, lab: `F = ${fmt(F)} N` }, { t: 'Reibung in der Fuge, mindestens', v: F, lab: `F_R = ${fmt(F)} N` }])],
      [`Umstellen: Alle Schrauben zusammen müssen mit ${eq(`${fmt(F)} N : ${fmt(p.mu)} = ${fmt(G)} N`)} drücken.`, mitZeilen(b, [`F_N gesamt = ${fmt(F)} N : ${fmt(p.mu)}`, `F_N gesamt = ${fmt(G)} N`])],
      [`Auf ${p.n} Schrauben verteilen: ${eq(`${FN} = ${fmt(G)} N : ${p.n} = ${f(`${S} N`)}`)}`, mitZeilen(() => B.schraubenverbindung(p, { FN: `F_N = ${S} N` }), [`F_N = ${fmt(G)} N : ${p.n}`, `F_N = ${S} N`], { resultat: true })],
      [`Kontrolle: ${fmt(p.mu)} · ${p.n} · ${S} N ≈ ${fmt(F)} N. Die Schraube drückt stärker als die Zugkraft, weil μ klein ist. Zwei Reibflächen würden die Spannkraft halbieren.`, Z.vergleich([{ t: 'Spannkraft aller Schrauben', v: G, lab: `${fmt(G)} N` }, { t: 'daraus Reibung', v: F, lab: `${fmt(F)} N` }])],
    ], { falle: 'Mit μ malnehmen statt teilen. Die Spannkraft muss grösser sein als die Zugkraft.' });
  },
  cr5: (p) => {
    const G = p.m * 10, H = fmt(p.mu0 * G), K = fmt(p.mu * G);
    return E([
      [gegGes(`m = ${p.m} kg, g ≈ 10 m/s², μ_H = ${fmt(p.mu0)}, μ_G = ${fmt(p.mu)}`, `a) ${f('Losreissen')}, b) ${f('Weiterschieben')}, im Kopf`), Z.palette({ was: `${p.m} kg` })],
      [`Gewichtskraft schätzen: mal 10 heisst eine Null anhängen. ${eq(`${FG} ≈ ${p.m} · 10 = ${f(`${G} N`)}`)}`, mitZeilen(Z.palette({ FG: `F_G ≈ ${G} N`, was: `${p.m} kg` }), [`F_G ≈ ${p.m} · 10 = ${G} N`])],
      [`Reibung ist ein Anteil davon. ${fmt(p.mu0)} heisst: ${fmt(p.mu0 * 100, 0)} von 100 Teilen. Ein Zehntel sind ${G / 10} N.`, Z.vergleich([{ t: 'Gewichtskraft', v: G, lab: `${G} N` }, { t: 'ein Zehntel davon', v: G / 10, lab: `${G / 10} N` }])],
      [`a) Haften: ${eq(`${fmt(p.mu0)} · ${G} N = ${fmt(p.mu0 * 10)} · ${G / 10} N = ${f(`${H} N`)}`)}`, mitZeilen(Z.palette({ F: `F = ${H} N`, FR: 'F_R', FN: 'F_N', was: `${p.m} kg` }), [`F = ${fmt(p.mu0 * 10)} · ${G / 10} N`, `F = ${H} N`], { resultat: true })],
      [`b) Gleiten: ${eq(`${fmt(p.mu)} · ${G} N = ${f(`${K} N`)}`)}`, mitZeilen(Z.palette({ F: `F = ${K} N`, FR: 'F_R', FN: 'F_N', v: 'v', was: `${p.m} kg` }), [`F = ${fmt(p.mu)} · ${G} N`, `F = ${K} N`], { resultat: true })],
      [`Kontrolle: Genau gerechnet mit 9,81 gibt a) ${fmt(p.mu0 * p.m * g)} N und b) ${fmt(p.mu * p.m * g)} N. Das ist knapp 2 % weniger. Die Schätzung reicht.`, Z.vergleich([{ t: 'Losreissen', v: p.mu0 * G, lab: `${H} N` }, { t: 'Weiterschieben', v: p.mu * G, lab: `${K} N` }])],
    ]);
  },
  r6: (p) => {
    const N = p.m * g, R = fmt(p.mu * N), b = () => B.kistenPaar({ m: `m = ${p.m} kg` });
    return E([
      [gegGes(`m = ${p.m} kg, μ_G = ${fmt(p.mu)}, Fläche hochkant ${p.k}-mal kleiner`, `a) Was macht ${FR}? b) ${FR} nach dem Aufstellen`), b],
      [`Was steht in der Formel ${eq(`${FR} = μ_G · ${FN}`)}? Nur zwei Grössen. Eine Fläche kommt nicht vor.`, mitZeilen(b, ['F_R = μ_G · F_N'])],
      [`Ändert sich eine der zwei? Die Kiste ist gleich schwer, also bleibt ${FN}. Der Werkstoff ist gleich, also bleibt μ_G.`, Z.vergleich([{ t: 'F_N flach', v: 1, lab: `${fmt(N)} N` }, { t: 'F_N hochkant', v: 1, lab: `${fmt(N)} N` }])],
      [`a) ${FR} <b>bleibt gleich</b>. Die Fläche ist zwar ${p.k}-mal kleiner, dafür wird sie ${p.k}-mal stärker gepresst. Das hebt sich auf.`, hebe(b, 'flach', 'hochkant')],
      [`b) ${eq(`${FR} = ${fmt(p.mu)} · ${p.m} kg · 9,81 m/s² = ${f(`${R} N`)}`)}`, mitZeilen(boden({ m: `m = ${p.m} kg`, F: 'F', FN: 'F_N', FR: `F_R = ${R} N` }), [`F_R = ${fmt(p.mu)} · ${fmt(N)} N`, `F_R = ${R} N`], { resultat: true })],
      [`Kontrolle: ${R} N : ${fmt(N)} N ≈ ${fmt(p.mu)} = μ_G, in beiden Lagen. Achtung: Hochkant kippt die Kiste leichter.`, b],
    ], { falle: `Durch ${p.k} teilen, weil die Fläche kleiner ist. Die Fläche spielt keine Rolle.` });
  },
  rt1: (p) => {
    const R = fmt(p.mu * p.FN), b = (t: string): Bild => () => B.gleitlager({}, { FN: `F_N = ${p.FN} N`, FR: t, M: 'M_R', paar: 'Stahl / Cu-Sn' }), W = ['0,20', '0,10', '0,10', '0,06 … 0,03'];
    return E([
      [gegGes(`${f(`F_N = ${p.FN} N`)}, μ = ${fmt(p.mu)}, Stahl auf Cu-Sn-Legierung`, `a) ${FR}, b) Zustand laut Tabelle`), b('F_R = ?')],
      [`Die Welle liegt unten in der Buchse auf. Dort drückt ${FN}, und dort reibt es. ${FR} wirkt am Umfang gegen die Drehung.`, hebe(b('F_R = ?'), 'F_R = ?')],
      [`a) ${eq(`${FR} = ${fmt(p.mu)} · ${p.FN} N = ${f(`${R} N`)}`)}`, mitZeilen(b(`F_R = ${R} N`), [`F_R = ${fmt(p.mu)} · ${p.FN} N`, `F_R = ${R} N`], { resultat: true })],
      ['b) Die Welle dreht. Sie rutscht also in der Buchse: Spalte Gleiten. Haften fällt weg.', Z.muTafel('Stahl / Cu-Sn-Legierung (TB S. 38)', W)],
      [`Beim Gleiten trocken wäre μ = 0,10. Unser Wert ${fmt(p.mu)} liegt im Bereich 0,06 … 0,03. Also: <b>Gleiten, geschmiert</b>.`, Z.muTafel('Stahl / Cu-Sn-Legierung (TB S. 38)', W, 3)],
      [`Kontrolle: Trocken wären es 0,10 · ${p.FN} N = ${fmt(0.1 * p.FN)} N. Mit Öl nur ${R} N. Darum schmiert man Gleitlager.`, Z.vergleich([{ t: 'trocken', v: 0.1 * p.FN, lab: `${fmt(0.1 * p.FN)} N` }, { t: 'geschmiert', v: p.mu * p.FN, lab: `${R} N` }])],
    ]);
  },
  rt4: (p) => {
    const z = PAAR[p.i], u = z.w[p.j], W = z.w.map((x) => fmt(x, 2)), haft = p.j < 2, tr = p.j % 2 === 0, R = fmt(u * p.FN), n = `F_N = ${p.FN} N`;
    return E([
      [gegGes(`${z.paar}, ${haft ? 'Teil steht still' : 'Teil gleitet'}, ${tr ? 'trocken' : 'geschmiert'}, ${f(n)}`, `a) μ aus der Tabelle, b) ${FR}`), boden({ FN: n, mu: z.paar })],
      [`Suche zuerst die Zeile ${z.paar}. Dort stehen vier Zahlen. Zwei Fragen führen zur richtigen.`, Z.muTafel(z.paar, W)],
      [`Erste Frage: Bewegt es sich? ${haft ? 'Nein, es steht noch. Also Haftreibung.' : 'Ja, es wird schon geschoben. Also Gleitreibung.'} Zweite Frage: Ist Öl dazwischen? ${tr ? 'Nein, trocken.' : 'Ja, geschmiert.'}`, hebe(Z.muTafel(z.paar, W), haft ? 'Haften' : 'Gleiten', tr ? 'trocken' : 'geschmiert')],
      [`a) Dort, wo sich Spalte und Zeile treffen, steht <b>μ = ${fmt(u, 2)}</b>.`, Z.muTafel(z.paar, W, p.j)],
      [`b) ${eq(`${FR} = ${fmt(u, 2)} · ${p.FN} N = ${f(`${R} N`)}`)}`, mitZeilen(boden({ F: 'F', FN: n, FR: `F_R = ${R} N`, mu: `μ = ${fmt(u, 2)}` }), [`F_R = ${fmt(u, 2)} · ${p.FN} N`, `F_R = ${R} N`], { resultat: true })],
      [`Kontrolle: In jeder Zeile gilt: Haften ist grösser als Gleiten, trocken grösser als geschmiert. ${R} N ist kleiner als ${p.FN} N. Passt.`, Z.vergleich([{ t: 'Normalkraft', v: p.FN, lab: n }, { t: 'Reibungskraft', v: u * p.FN, lab: `F_R = ${R} N` }])],
    ], { falle: 'In der falschen Spalte ablesen. Zuerst Zustand klären, dann die Zahl suchen.' });
  },
  r11: () => {
    const b = boden({ F: 'F', FN: 'F_N', FR: 'F_R', Rlen: 95 });
    return E([
      [`<b>Gegeben:</b> Körper auf waagrechter Platte, μ_G &lt; μ_H &lt; 1<br><b>Gesucht:</b> a) Wovon hängt ${FR} ab? b) ${FR} und ${FN} vergleichen, c) Richtung der Haftreibkraft`, boden({ FN: 'F_N' })],
      [`a) Schreib die Formel auf: ${eq(`${FR} = μ_G · ${FN}`)}. Fläche, Form, Geschwindigkeit und Weg kommen nicht vor. ${FR} hängt <b>von der Kraft senkrecht zur Fläche</b> ab.`, mitZeilen(hebe(b, 'F_N'), ['F_R = μ_G · F_N'])],
      [`b) μ_G ist kleiner als 1. Ein Teil von ${FN} ist kleiner als ${FN} selbst. Also: <b>${FR} ist kleiner als ${FN}</b>. Auch die grösste Haftreibkraft ${f('F_R0')} bleibt darunter.`, Z.vergleich([{ t: 'Normalkraft', v: 100, lab: 'F_N' }, { t: 'grösste Haftreibkraft', v: 55, lab: 'F_R0 = μ_H · F_N' }, { t: 'Gleitreibkraft', v: 35, lab: 'F_R = μ_G · F_N' }])],
      ['c) Du ziehst nach rechts, der Körper bleibt stehen. Etwas muss gleich stark nach links halten. Die Haftreibkraft wirkt <b>gegen die Zugkraft</b>.', hebe(b, 'F', 'F_R')],
      ['Gegenprobe: Würde die Reibung mitziehen, käme der Körper von selbst in Fahrt. Und in der Berührfläche kann sie nie senkrecht stehen wie die Normalkraft.', boden({ F: 'F', FR: 'F_R', Rlen: 95 })],
    ]);
  },
  r13: (p) => {
    const PL = [['Cu-Sn-Legierung', 0.1], ['Stahl', 0.15], ['Polyamid', 0.3], ['Reibbelag', 0.55]] as [string, number][], [n, u] = PL[p.i], q = p.FN.map((x: number, i: number) => p.FR[i] / x), gut = q.filter((_: number, i: number) => i !== p.z), mi = gut.reduce((a: number, x: number) => a + x, 0) / gut.length, mt = fmt(mi, 3), R = fmt(u * p.F2);
    const M = (o: Parameters<typeof Z.messreihe>[2]) => Z.messreihe(p.FN, p.FR, o);
    return E([
      [gegGes('fünf Messungen mit F_N und F_R, Stahlklotz, trocken', `a) falsche Zeile, b) μ_G im Mittel, c) Werkstoff der Platte, d) ${FR} bei ${p.F2} N`), A.reibVersuch],
      [`Trage die Messungen in ein Diagramm ein. Doppelte ${FN} gibt doppelte ${FR}. Gute Punkte liegen darum auf einer Geraden durch den Nullpunkt.`, M({})],
      [`Rechne für jede Zeile μ = ${FR} : ${FN}. Du bekommst ${q.map((x: number) => fmt(x, 3)).join(' / ')}.`, M({ mu: mi })],
      [`a) Ein Wert fällt heraus: ${fmt(q[p.z], 3)}. Diese Messung ist falsch abgelesen, sie steht bei <b>${p.FN[p.z]} N</b>.`, M({ mu: mi, z: p.z })],
      [`b) Mittelwert nur aus den vier guten: ${eq(`μ_G = (${gut.map((x: number) => fmt(x, 3)).join(' + ')}) : 4 = <b>${mt}</b>`)}`, mitZeilen(M({ mu: mi, z: p.z }), [`Summe der vier: ${fmt(mi * 4, 3)}`, `μ_G = ${fmt(mi * 4, 3)} : 4 = ${mt}`], { resultat: true })],
      [`c) Suche ${fmt(u, 2)} im Tabellenbuch, Spalte Gleiten trocken. Das passt zu Stahl/${n}. Die Platte ist aus <b>${n}</b>.`, Z.vergleich(PL.map(([t, v]) => ({ t: `Stahl/${t}`, v, lab: v === u ? `${fmt(v, 2)} passt` : fmt(v, 2) })))],
      [`d) Mit dem Tabellenwert: ${eq(`${FR} = ${fmt(u, 2)} · ${p.F2} N = ${f(`${R} N`)}`)}`, mitZeilen(boden({ F: 'F', FN: `F_N = ${p.F2} N`, FR: `F_R = ${R} N`, mu: `μ_G = ${fmt(u, 2)}` }), [`F_R = ${fmt(u, 2)} · ${p.F2} N`, `F_R = ${R} N`], { resultat: true })],
      [`Kontrolle der falschen Zeile: Richtig wären bei ${p.FN[p.z]} N etwa ${fmt(u * p.FN[p.z], 0)} N gewesen, nicht ${p.FR[p.z]} N.`, M({ mu: mi, z: p.z, text: `richtig: etwa ${fmt(u * p.FN[p.z], 0)} N` })],
    ], { falle: 'Den Ausreisser in den Mittelwert mitnehmen. Zuerst aussortieren, dann rechnen.' });
  },
  r14: (p) => {
    const T14 = [['Stahl/Holz', 0.55, 0.35], ['Holz/Holz', 0.5, 0.3], ['Stahl/Stahl', 0.25, 0.15], ['Gusseisen/Cu-Sn-Legierung', 0.25, 0.2]] as [string, number, number][], [paar, a, b] = T14[p.i], H = fmt(a * p.FN), G = fmt(b * p.FN), F1 = fmt((a * p.FN * p.t1) / 4);
    const t = ABWECHSLUNG.find((x) => x.id === 'r14')!, d: Bild = () => t.draw!(p as never), L: Bild = () => t.loesungsbild!(p as never), n = `F_N = ${p.FN} N`;
    return E([
      [gegGes(`${f(`F_N = ${fmt(p.FN / 1000, 2)} kN = ${p.FN} N`)}, Kennlinie`, `a) Losreissen, b) Gleiten, c) μ_H, d) μ_G, e) ${FR} bei ${p.t1} s`), d],
      ['Lies die Kurve wie eine Geschichte. Schräg hinauf: Der Klotz haftet, die Feder zieht stärker. Spitze: Er reisst los. Waagrecht: Er gleitet.', hebe(L, 'haftet', 'reisst los', 'gleitet')],
      [`a) Von der Spitze waagrecht zur F-Achse: ${f(`${H} N`)}. b) Von der waagrechten Linie: ${f(`${G} N`)}.`, mitZeilen(L, [`Losreissen: ${H} N`, `Gleiten: ${G} N`], { resultat: true })],
      [`c) Bei der Spitze gilt die Haftreibungszahl: ${eq(`μ_H = ${H} N : ${p.FN} N = <b>${fmt(a, 2)}</b>`)}`, mitZeilen(boden({ F: `F = ${H} N`, FN: n, FR: 'F_R0', mu: 'reisst los' }), [`μ_H = ${H} N : ${p.FN} N`, `μ_H = ${fmt(a, 2)}`], { resultat: true })],
      [`d) Beim Gleiten: ${eq(`μ_G = ${G} N : ${p.FN} N = <b>${fmt(b, 2)}</b>`)}`, mitZeilen(boden({ F: `F = ${G} N`, FN: n, FR: 'F_R', Flen: 65, Rlen: 60, mu: 'gleitet' }), [`μ_G = ${G} N : ${p.FN} N`, `μ_G = ${fmt(b, 2)}`], { resultat: true })],
      [`e) Bei ${p.t1} s steht der Klotz noch still. Die Reibung ist genau so gross wie der Zug, nicht grösser. Ablesen: ${eq(`${FR} = ${f('F')} = ${f(`${F1} N`)}`)}`, mitZeilen(boden({ F: `F = ${F1} N`, FN: n, FR: 'F_R', Flen: 48, Rlen: 48, mu: 'haftet noch' }), [`F_R = F = ${F1} N`], { resultat: true })],
      [`Kontrolle im Tabellenbuch: ${paar} trocken hat ${fmt(a, 2)} (Haften) und ${fmt(b, 2)} (Gleiten). Haftreibung passt sich an. μ_H · ${FN} = ${H} N ist nur ihr grösster Wert.`, L],
    ], { falle: `Bei e) mit μ_H · F_N rechnen. Der grösste Wert gilt erst beim Losreissen.` });
  },
  r15: (p) => {
    const x = p.F * Math.cos(rad(p.al)), y = p.F * Math.sin(rad(p.al)), G = p.m * g, N = G - y, X = fmt(x, 1), Y = fmt(y, 1), Gt = fmt(G, 1), Nt = fmt(N, 1), u = fmt(x / N, 3), al = `α = ${p.al}°`;
    const b = (o: Partial<Parameters<typeof A.seilSchraeg>[1]>): Bild => () => A.seilSchraeg(p, { F: 'F', Fx: 'F_x', Fy: 'F_y', FG: 'F_G', FN: 'F_N', FR: 'F_R', al, ...o });
    const d = (h: string, v: string) => dreieck(p.al, { A: h, G: v, H: `F = ${p.F} N`, w: al }, { hell: ['A', 'G'] });
    return E([
      [gegGes(`m = ${p.m} kg, ${f(`F = ${p.F} N`)}, ${al} nach oben, gleichmässig`, `a) ${f('F_x')}, b) ${f('F_y')}, c) ${FN}, d) μ_G`), b({ F: `F = ${p.F} N` })],
      [`Das schräge Seil macht zwei Dinge: ${f('F_x')} zieht vorwärts, ${f('F_y')} hebt die Kiste ein wenig an. Zerlege ${f('F')} in diese zwei Teile.`, d('F_x = ?', 'F_y = ?')],
      [`a) ${f('F_x')} liegt am Winkel an: ${eq(`${f('F_x')} = ${p.F} N · cos ${p.al}° = ${f(`${X} N`)}`)}`, mitZeilen(d(`F_x = ${X} N`, 'F_y = ?'), [`F_x = ${p.F} N · cos ${p.al}°`, `F_x = ${X} N`], { resultat: true })],
      [`b) ${f('F_y')} liegt gegenüber: ${eq(`${f('F_y')} = ${p.F} N · sin ${p.al}° = ${f(`${Y} N`)}`)}`, mitZeilen(d(`F_x = ${X} N`, `F_y = ${Y} N`), [`F_y = ${p.F} N · sin ${p.al}°`, `F_y = ${Y} N`], { resultat: true })],
      [`c) Senkrecht tragen Boden und Seil zusammen das Gewicht: ${FN} + ${f('F_y')} = ${FG}. ${eq(`${FG} = ${p.m} kg · 9,81 m/s² = ${Gt} N`)}`, waage(G, [{ F: N, lab: 'F_N = ?' }, { F: y, lab: `F_y = ${Y} N` }], `F_G = ${Gt} N`)],
      [`${eq(`${FN} = ${Gt} N − ${Y} N = ${f(`${Nt} N`)}`)}. Der Boden wird entlastet.`, mitZeilen(waage(G, [{ F: N, lab: `F_N = ${Nt} N` }, { F: y, lab: `F_y = ${Y} N` }], `F_G = ${Gt} N`), [`F_N = ${Gt} N − ${Y} N`, `F_N = ${Nt} N`], { resultat: true })],
      [`d) Waagrecht gleichmässig: ${FR} = ${f('F_x')}. Also ${eq(`μ_G = ${X} N : ${Nt} N = <b>${u}</b>`)}`, mitZeilen(b({ Fx: `F_x = ${X} N`, F: 'F' }), [`μ_G = ${X} N : ${Nt} N`, `μ_G = ${u}`], { resultat: true })],
      [`Kontrolle: ${u} · ${Nt} N ≈ ${X} N = ${f('F_x')}. Mit ${FG} statt ${FN} käme ${fmt(x / G, 3)} heraus, das wäre zu klein.`, b({})],
    ], { falle: 'F_N = F_G setzen. Das gilt nur, wenn nichts schräg oder senkrecht mitzieht.' });
  },

  // ───────── Schräge ─────────
  rbx2: (p) => {
    const N = p.FG * Math.cos(rad(p.al)), Nt = fmt(N), R = fmt(p.mu * N), gt = `F_G = ${p.FG} N`, al = `α = ${p.al}°`, H = p.FG * Math.sin(rad(p.al));
    return E([
      [gegGes(`${f(gt)}, ${al}, μ = ${fmt(p.mu)}`, `a) ${FN}, b) ${FR}`), Z.schraege(p.al, { al, FG: gt })],
      [`${FG} zeigt senkrecht nach unten. Das Band ist aber schräg. Zerlege ${FG}: ${FN} drückt rechtwinklig auf das Band, ${FH} zieht das Paket hinunter.`, Z.schraege(p.al, { al, FG: 'F_G', FN: 'F_N', FH: 'F_H' })],
      [`Im Krafteck siehst du den Winkel: α liegt zwischen ${FG} und ${FN}. ${FN} liegt am Winkel an, also cos.`, eck(p.al, 'F_N', 'F_H', gt)],
      [`a) ${eq(`${FN} = ${p.FG} N · cos ${p.al}° = ${f(`${Nt} N`)}`)}`, mitZeilen(eck(p.al, `F_N = ${Nt} N`, 'F_H', gt), [`F_N = ${p.FG} N · cos ${p.al}°`, `F_N = ${Nt} N`], { resultat: true })],
      [`b) ${eq(`${FR} = ${fmt(p.mu)} · ${Nt} N = ${f(`${R} N`)}`)}. Das Band zieht das Paket mit. Darum zeigt ${FR} hier am Paket nach oben.`, mitZeilen(Z.schraege(p.al, { al, FN: `F_N = ${Nt} N`, FR: `F_R = ${R} N`, auf: true }), [`F_R = ${fmt(p.mu)} · ${Nt} N`, `F_R = ${R} N`], { resultat: true })],
      [`Kontrolle: Hinunter zieht ${eq(`${FH} = ${p.FG} N · sin ${p.al}° = ${fmt(H)} N`)}. Die Reibung kann ${R} N halten. Das ist mehr, das Paket rutscht nicht.`, Z.schraege(p.al, { al, FG: 'F_G', FN: 'F_N', FH: `${fmt(H)} N`, FR: 'F_R', auf: true })],
    ], { falle: 'Sin und cos vertauschen. Probe: Bei 0° muss F_N = F_G sein, und cos 0° = 1.' });
  },
  cr1: (p) => {
    const G = p.m * g, a = rad(p.al), H = G * Math.sin(a), R = p.mu0 * G * Math.cos(a), Gt = `F_G = ${fmt(G)} N`, Ht = `F_H = ${fmt(H)} N`, al = `α = ${p.al}°`, S = fmt(R / H, 2);
    return E([
      [gegGes(`m = ${p.m} kg, ${al}, μ_H = ${fmt(p.mu0)}`, `a) ${FH}, b) ${f('F_R,max')}, c) Sicherheit S`), () => B.ebene({ al: p.al }, { al, m: `m = ${p.m} kg`, mu: `μ_H = ${fmt(p.mu0)}` })],
      [`Zuerst die Gewichtskraft: ${eq(`${FG} = ${p.m} kg · 9,81 m/s² = ${f(`${fmt(G)} N`)}`)}`, mitZeilen(Z.schraege(p.al, { al, FG: Gt }), [`F_G = ${p.m} kg · 9,81 m/s²`, Gt])],
      [`a) ${FH} zieht die Rampe hinunter. Sie liegt dem Winkel gegenüber, also sin: ${eq(`${FH} = ${fmt(G)} N · sin ${p.al}° = ${f(`${fmt(H)} N`)}`)}`, mitZeilen(eck(p.al, 'F_N', Ht, Gt), [`F_H = ${fmt(G)} N · sin ${p.al}°`, Ht], { resultat: true })],
      [`${FN} liegt an: ${eq(`${FN} = ${fmt(G)} N · cos ${p.al}° = ${fmt(G * Math.cos(a))} N`)}. Damit drücken die Reifen auf die Rampe.`, mitZeilen(eck(p.al, `F_N = ${fmt(G * Math.cos(a))} N`, Ht, Gt), [`F_N = ${fmt(G)} N · cos ${p.al}° = ${fmt(G * Math.cos(a))} N`])],
      [`b) Höchstens halten kann die Haftreibung: ${eq(`${f('F_R,max')} = ${fmt(p.mu0)} · ${fmt(G * Math.cos(a))} N = ${f(`${fmt(R)} N`)}`)}. Sie zeigt bergauf.`, mitZeilen(Z.schraege(p.al, { al, FN: 'F_N', FH: 'F_H', FR: 'F_R,max', auf: true }), [`F_R,max = ${fmt(p.mu0)} · ${fmt(G * Math.cos(a))} N`, `F_R,max = ${fmt(R)} N`], { resultat: true })],
      [`c) Sicherheit heisst: Wievielmal mehr könnte halten, als nötig ist? ${eq(`S = ${fmt(R)} N : ${fmt(H)} N = <b>${S}</b>`)}`, mitZeilen(Z.vergleich([{ t: 'kann halten', v: R, lab: `F_R,max = ${fmt(R)} N` }, { t: 'zieht hinunter', v: H, lab: Ht }]), [`S = ${fmt(R)} N : ${fmt(H)} N`, `S = ${S}`], { resultat: true })],
      [`Kontrolle ohne Masse: S = μ_H : tan α = ${fmt(p.mu0)} : ${fmt(Math.tan(a), 3)} ≈ ${S}. S ist grösser als 1, der Wagen bleibt stehen.`, Z.schraege(p.al, { al, FH: 'F_H', FR: 'F_R,max', auf: true })],
    ]);
  },
  cr2: (p) => {
    const a0 = Math.atan(p.mu0), a = (a0 * 180) / Math.PI, at = fmt(a, 1), H = p.FG * Math.sin(a0), gt = `F_G = ${p.FG} N`, z = (o: Parameters<typeof Z.schraege>[1], w = 'α = ?') => Z.schraege(a, { al: w, ...o });
    return E([
      [gegGes(`${f(gt)}, μ_H = ${fmt(p.mu0)}`, `Grenzwinkel α und ${FH} dabei`), z({ FG: gt })],
      [`Stell dir vor, das Band wird immer steiler. ${FH} wächst, ${FN} und damit die Reibung nehmen ab. Irgendwann reicht die Reibung nicht mehr.`, z({ FG: 'F_G', FN: 'F_N', FH: 'F_H' })],
      [`An der Grenze sind beide genau gleich gross: ${eq(`${FH} = ${f('F_R,max')}`)}`, z({ FN: 'F_N', FH: 'F_H', FR: 'F_R,max', auf: true })],
      [`Einsetzen: ${eq('F_G · sin α = μ_H · F_G · cos α')}. ${FG} kürzt sich weg. Übrig bleibt sin α : cos α, das ist tan α.`, mitZeilen(eck(a, 'F_N', 'F_H', 'F_G'), ['tan α = F_H : F_N = μ_H'])],
      [`${eq(`tan α = ${fmt(p.mu0)}`)}, mit tan⁻¹ folgt ${eq(`α = <b>${at}°</b>`)}`, mitZeilen(z({ FH: 'F_H', FR: 'F_R,max', auf: true }, `α = ${at}°`), [`tan α = ${fmt(p.mu0)}`, `α = ${at}°`], { resultat: true })],
      [`Hangabtrieb bei diesem Winkel: ${eq(`${FH} = ${p.FG} N · sin ${at}° = ${f(`${fmt(H)} N`)}`)}`, mitZeilen(eck(a, 'F_N', `F_H = ${fmt(H)} N`, gt), [`F_H = ${p.FG} N · sin ${at}°`, `F_H = ${fmt(H)} N`], { resultat: true })],
      [`Kontrolle: ${eq(`${f('F_R,max')} = ${fmt(p.mu0)} · ${p.FG} N · cos ${at}° = ${fmt(p.mu0 * p.FG * Math.cos(a0))} N`)}. Gleich gross wie ${FH}. Ein schwereres Paket rutscht beim selben Winkel.`, Z.vergleich([{ t: 'zieht hinunter', v: 1, lab: `F_H = ${fmt(H)} N` }, { t: 'hält höchstens', v: 1, lab: `F_R,max = ${fmt(H)} N` }])],
    ], { falle: 'Sin⁻¹ statt tan⁻¹ drücken.' });
  },
  rb6: (p) => {
    const a = rad(p.al), H = p.FG * Math.sin(a), N = p.FG * Math.cos(a), R = p.mu * N, F = p.Ff + H + R, M = (F * p.d) / 2000, al = `α = ${p.al}°`, gt = `F_G = ${p.FG} N`;
    return E([
      [gegGes(`${f(gt)}, ${f(`F_f = ${p.Ff} N`)}, ${al}, μ = ${fmt(p.mu)}, d = ${p.d} mm`, `a) ${f('Umfangskraft F_u')}, b) ${m('Antriebsmoment M')}`), Z.schraege(p.al, { al, FG: gt, Ff: 'F_f' })],
      ['Die Einheit fährt hinauf. Frage: Was bremst sie? Drei Kräfte zeigen bergab: Vorschubkraft, Hangabtrieb und Reibung.', Z.schraege(p.al, { al, FH: 'F_H', FR: 'F_R', Ff: 'F_f' })],
      [`Zerlege ${FG}: ${eq(`${FH} = ${p.FG} N · sin ${p.al}° = ${fmt(H)} N`)} und ${eq(`${FN} = ${p.FG} N · cos ${p.al}° = ${fmt(N)} N`)}`, mitZeilen(eck(p.al, 'F_N', 'F_H', gt), [`F_H = ${p.FG} N · sin ${p.al}° = ${fmt(H)} N`, `F_N = ${p.FG} N · cos ${p.al}° = ${fmt(N)} N`])],
      [`Reibung auf der Führung: ${eq(`${FR} = ${fmt(p.mu)} · ${fmt(N)} N = ${fmt(R)} N`)}`, mitZeilen(Z.schraege(p.al, { al, FN: 'F_N', FR: `F_R = ${fmt(R)} N` }), [`F_R = ${fmt(p.mu)} · ${fmt(N)} N = ${fmt(R)} N`])],
      [`a) Das Zahnrad muss alle drei überwinden: ${eq(`${f('F_u')} = ${p.Ff} N + ${fmt(H)} N + ${fmt(R)} N = ${f(`${fmt(F)} N`)}`)}`, mitZeilen(ketten([{ t: 'Alles, was bremst', fs: [{ F: p.Ff, dir: 1, lab: 'F_f' }, { F: H, dir: 1, lab: 'F_H' }, { F: R, dir: 1, lab: 'F_R' }] }, { t: 'Antrieb', fs: [{ F, dir: 1, lab: 'F_u' }] }]), [`F_u = ${p.Ff} N + ${fmt(H)} N + ${fmt(R)} N`, `F_u = ${fmt(F)} N`], { resultat: true })],
      [`b) ${f('F_u')} greift am Zahnradumfang an. Hebelarm ist der Radius ${p.d} mm : 2 = ${fmt(p.d / 2000, 3)} m: ${eq(`${m('M')} = ${fmt(F)} N · ${fmt(p.d / 2000, 3)} m = ${m(`${fmt(M)} N·m`)}`)}`, mitZeilen(radMoment({ M: 'M', r: `r = ${fmt(p.d / 2000, 3)} m`, Fu: 'F_u' }), [`M = ${fmt(F)} N · ${fmt(p.d / 2000, 3)} m`, `M = ${fmt(M)} N·m`], { resultat: true })],
      [`Kontrolle: ${fmt(F)} N − ${fmt(H)} N − ${fmt(R)} N = ${fmt(p.Ff)} N = ${f('F_f')}. Den grössten Teil braucht das Bohren, die Reibung ist klein.`, Z.schraege(p.al, { al, F: `F_u = ${fmt(F)} N`, FH: 'F_H', FR: 'F_R' })],
    ], { falle: 'Den Hangabtrieb vergessen. Auf der Schräge zieht das Gewicht immer mit.' });
  },
  r7: (p) => {
    const N = p.FG * Math.cos(rad(p.al)), R = fmt(p.mu * N), L = fmt(p.mu * p.FG), al = `α = ${p.al}°`, gt = `F_G = ${p.FG} N`;
    return E([
      [gegGes(`${f(gt)}, ${al}, μ = ${fmt(p.mu)}. Lena: ${L} N`, `a) Lenas Fehler, b) richtige ${FR}`), Z.schraege(p.al, { al, FG: gt })],
      [`Die Formel heisst ${eq(`${FR} = μ · ${FN}`)}. Lena hat aber ${FG} eingesetzt. Sind die zwei hier gleich? Schau die Pfeile an.`, Z.schraege(p.al, { al, FG: 'F_G', FN: 'F_N', FH: 'F_H' })],
      [`a) Nein. ${FG} zeigt senkrecht nach unten, ${FN} rechtwinklig auf die Fläche. Sie hat ${FG} statt ${FN} genommen. Auf der Schräge gilt ${eq(`${FN} = ${FG} · cos α`)}.`, eck(p.al, 'F_N', 'F_H', 'F_G')],
      [`${eq(`${FN} = ${p.FG} N · cos ${p.al}° = ${fmt(N)} N`)}. Das ist weniger als ${FG}.`, mitZeilen(eck(p.al, `F_N = ${fmt(N)} N`, 'F_H', gt), [`F_N = ${p.FG} N · cos ${p.al}° = ${fmt(N)} N`])],
      [`b) ${eq(`${FR} = ${fmt(p.mu)} · ${fmt(N)} N = ${f(`${R} N`)}`)}`, mitZeilen(Z.vergleich([{ t: 'Lena, mit F_G', v: p.FG, lab: `${L} N` }, { t: 'richtig, mit F_N', v: N, lab: `F_R = ${R} N` }]), [`F_R = ${fmt(p.mu)} · ${fmt(N)} N`, `F_R = ${R} N`], { resultat: true })],
      [`Kontrolle: ${R} N : ${L} N ≈ ${fmt(Math.cos(rad(p.al)), 2)} = cos ${p.al}°. Lenas Wert stimmt nur auf waagrechtem Boden.`, boden({ FG: 'F_G', FN: 'F_N', mu: 'nur hier: F_N = F_G' })],
    ]);
  },
};
