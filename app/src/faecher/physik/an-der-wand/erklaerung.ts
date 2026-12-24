// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { C, blatt, kraft, line, txt } from '../../../core/draw/svg';
import * as B from './bilder';
import { ABGLEICH_AP, schild } from './abgleich-ap';
import { HOF, arm, bildVon, bogen, ergibt, rechne, ring, setz } from '../drehmoment/erklaerung-hilfe';

type S = SVGSVGElement;
const rad = (a: number) => (a * Math.PI) / 180;
const g = 9.81;

// ---------- Haken ----------
const HX = 206, HY = 90;
/** Haken mit Teilkräften, F_A linksbündig, damit der Wert neben der Wand Platz hat. */
const hakenTeile = (p: { F: number; al: number }, FA = 'F_A', FQ = 'F_Q', al?: string): Bild =>
  tausche(setz(() => B.haken(p, { comp: true, al }), 'F_A', { x: HX + 8, y: HY - 12, 'text-anchor': 'start' }), ['F_A', FA], ['F_Q', FQ]);

// ---------- Wandwinkel (Bild schraubK) ----------
const geoK = (p: { a: number; h: number }) => { const k = Math.min(330 / p.a, 170 / p.h); return { yS: 106, yK: 106 + p.h * k, xL: 150 + Math.max(p.a * k, 190) }; };
const kippt = (b: Bild, p: { a: number; h: number }): Bild => dazu(b, (s) => {
  const q = geoK(p);
  ring(s, 150, q.yK, 13);
  if ((q.xL - 118) * Math.sin(rad(32)) < q.yK - 14) bogen(s, 150, q.yK, q.xL - 118, -32, -10, 'kippt ↻', q.xL + 36, Math.max(185, q.yK - 62));
  else { // flacher Winkel: Bogen neben dem Ende des Bauteils, sonst läuft er durch die Kiste
    const R = q.xL - 96;
    bogen(s, 150, q.yK, R, (-Math.asin((q.yK - 112) / R) * 180) / Math.PI, 6, 'kippt ↻', q.xL - 70, q.yK + 34);
  }
});
const mitFK = (b: Bild, p: { a: number; h: number }, t: string): Bild => dazu(setz(b, 'Kippkante K', { y: geoK(p).yK + 30 }), (s) => { const y = geoK(p).yK; kraft(s, 158, y, 224, y, t, 232, y + 6, { 'font-size': 17 }); });

// ---------- Leiter ----------
type Leiter = { L: number; al: number; FG: number; FL: number; s: number };
const geoL = (p: Leiter) => {
  const a = rad(p.al), k = Math.min(330 / (p.L * Math.cos(a)), 220 / (p.L * Math.sin(a))), xF = 470 - p.L * Math.cos(a) * k, yT = 262 - p.L * Math.sin(a) * k;
  return { xF, yT, px: xF + (470 - xF) * (p.s / p.L), py: 262 + (yT - 262) * (p.s / p.L), mx: (xF + 470) / 2, my: (262 + yT) / 2 };
};

export const SCHRITTE: SchrittMap = {
  w1: (p) => {
    const a = rad(p.al), FA = p.F * Math.sin(a), FQ = p.F * Math.cos(a), b = () => B.haken(p);
    const t = hakenTeile(p), t1 = hakenTeile(p, `F_A = ${fmt(FA)} N`), fertig = hakenTeile(p, `F_A = ${fmt(FA)} N`, `F_Q = ${fmt(FQ)} N`);
    return E([
      [gegGes(`${f(`F = ${p.F} N`)}, α = ${p.al}° zwischen Seil und Wand`, `a) ${f('Auszugskraft F_A')}, b) ${f('Querkraft F_Q')}`), nurBis(b, 'bauteil')],
      [`Das Seil zieht gleichzeitig zwei Dinge: Es zieht den Dübel ${f('aus der Wand')} und es zieht ihn ${f('nach unten')}. Darum zerlegst du F in zwei Teile.`, b],
      [`Zeichne das Rechteck um F. ${f('F_A')} steht rechtwinklig zur Wand. ${f('F_Q')} läuft entlang der Wand. Zusammen ergeben sie wieder F.`, t],
      [`Wo liegt α? Zwischen Seil und Wand. F_Q ist parallel zur Wand und berührt α: Kosinus. F_A liegt gegenüber von α: Sinus.`, hebe(t, `α = ${p.al}°`)],
      ergibt(t1, 'a) Gegenüber, also Sinus:', `${f('F_A')} = ${f(`${p.F} N`)} · sin ${p.al}° = ${f(`${fmt(FA)} N`)}`),
      ergibt(fertig, 'b) Am Winkel, also Kosinus:', `${f('F_Q')} = ${f(`${p.F} N`)} · cos ${p.al}° = ${f(`${fmt(FQ)} N`)}`),
      [`Kontrolle mit Pythagoras: √(${fmt(FA)}² + ${fmt(FQ)}²) ≈ ${fmt(p.F)} N. Das ist wieder die Seilkraft. ${p.al < 45 ? 'Das Seil hängt nahe an der Wand, also ist F_Q grösser als F_A.' : 'Das Seil zieht weit von der Wand weg, also ist F_A grösser als F_Q.'}`, mitZeilen(fertig, [`√(F_A² + F_Q²) ≈ ${p.F} N = F`])],
    ]);
  },

  w2: (p) => {
    const L = Math.hypot(p.b, p.h), FD = (p.F * L) / p.h, FZ = (p.F * p.b) / p.h;
    const k = Math.min(360 / p.b, 170 / p.h), xE = 110 + p.b * k, yB = 90 + p.h * k;
    const b = (D?: string, Z?: string): Bild => () => B.konsole(p, { D: D ? `Druck: F_D = ${D}` : undefined, Z: Z ? `Zug: F_Z = ${Z}` : undefined });
    // Krafteck: gleiche Form wie das Dreieck der Konsole (h, b, Strebe)
    const eck = (D = 'F_D', Z = 'F_Z'): Bild => () => {
      const s = blatt(300, 'Krafteck am Knoten'), kk = Math.min(330 / p.b, 190 / p.h), x0 = 150, y0 = 56, x1 = x0 + p.b * kk, y1 = y0 + p.h * kk;
      kraft(s, x0, y0, x0, y1, `F = ${p.F} N`, x0 - 12, (y0 + y1) / 2 + 6, { 'text-anchor': 'end', 'font-size': 18 });
      kraft(s, x0, y1, x1, y0, D, (x0 + x1) / 2 + 24, (y0 + y1) / 2 + 26, { 'font-size': 18 });
      kraft(s, x1, y0, x0 + 3, y0, Z, (x0 + x1) / 2, y0 - 14, { 'text-anchor': 'middle', 'font-size': 18 });
      return s;
    };
    return E([
      [gegGes(`${f(`F = ${p.F} N`)}, ${l(`b = ${p.b} mm`)}, ${l(`h = ${p.h} mm`)}`, `a) ${f('F_Z')} im waagrechten Stab, b) ${f('F_D')} in der Strebe`), nurBis(b(), 'mass')],
      [`Schau nur auf den Knoten vorne. Dort treffen sich Last, Stab und Strebe. Der Knoten steht still, also heben sich die drei Kräfte auf.`, dazu(b(), (s) => ring(s, xE, 90, 18))],
      [`Welcher Stab kann nach oben drücken? Nur die schräge ${f('Strebe')}. Sie muss die Last allein tragen. Dabei schiebt sie den Knoten aber auch von der Wand weg. Dagegen zieht der obere ${f('Stab')}.`, dazu(b(), (s) => { kraft(s, xE - 86, 90 + 86 * (p.h / p.b), xE - 14, 90 + 14 * (p.h / p.b)); kraft(s, xE - 14, 90, xE - 90, 90); })],
      [`Hänge die drei Kräfte aneinander: F nach unten, F_D schräg hinauf, F_Z zurück. Das Dreieck hat die gleiche Form wie die Konsole. F gehört zu ${l('h')}, F_Z zu ${l('b')}, F_D zur Strebenlänge.`, eck()],
      rechne(dazu(b(), (s) => arm(s, 110, yB, xE, 90)), 'Die Strebenlänge kommt aus Pythagoras:', l(`√(${p.b}² + ${p.h}²) = ${fmt(L)} mm`)),
      ergibt(eck('F_D', `F_Z = ${fmt(FZ)} N`), 'a) Gleiches Verhältnis wie bei den Längen, F_Z : F = b : h:', `${f('F_Z')} = ${f(`${p.F} N`)} · ${l(`${p.b} mm`)} : ${l(`${p.h} mm`)} = ${f(`${fmt(FZ)} N`)}`),
      ergibt(eck(`F_D = ${fmt(FD)} N`, `F_Z = ${fmt(FZ)} N`), 'b) Genauso F_D : F = Strebenlänge : h:', `${f('F_D')} = ${f(`${p.F} N`)} · ${l(`${fmt(L)} mm`)} : ${l(`${p.h} mm`)} = ${f(`${fmt(FD)} N`)}`),
      [`Kontrolle: √(${p.F}² + ${fmt(FZ)}²) ≈ ${fmt(FD)} N. Das passt zu F_D. Die Strebe ist die lange Seite, also muss ihre Kraft die grösste sein.`, mitZeilen(b(`${fmt(FD)} N`, `${fmt(FZ)} N`), [`√(F² + F_Z²) ≈ ${fmt(FD)} N = F_D`])],
    ]);
  },

  w3: (p) => {
    const FS = (p.F * p.a) / p.h, q = geoK(p), b: Bild = () => B.schraubK(p), mitS: Bild = () => B.schraubK(p, { S: `F_S = ${fmt(FS)} N` });
    const fertig = mitFK(mitS, p, `F_K = ${fmt(FS)} N`);
    return E([
      [gegGes(`${f(`F = ${p.F} N`)}, ${l(`a = ${p.a} mm`)}, ${l(`h = ${p.h} mm`)}, zwei Schrauben`, `a) ${f('F_S')} gesamt, b) Kraft je Schraube, c) ${f('Anpresskraft F_K')}`), nurBis(b, 'bauteil')],
      [`Stell dir vor, die Schrauben fehlen. Der Winkel klappt oben von der Wand weg. Unten bleibt er an der Kante ${m('K')} stehen. K ist also der Drehpunkt.`, kippt(b, p)],
      [`Die Last dreht ${m('↻')} mit dem Hebelarm ${l('a')} (waagrecht bis K). Die Schrauben ziehen zur Wand und drehen ${m('↺')}. Ihr Hebelarm ist ${l('h')} (senkrecht bis K).`, dazu(hebe(b, `a = ${p.a}`, `h = ${p.h}`), (s) => { arm(s, 150, q.yS, 150, q.yK); arm(s, 150, 28, q.xL, 28); })],
      [`Beide Momente sind gleich. F_S steht mal h. Teile durch h: ${eq(`${f('F_S')} = ${f('F')} · ${l('a')} : ${l('h')}`)}`, mitZeilen(b, ['F_S · h = F · a', 'F_S = F · a : h'])],
      ergibt(mitS, 'a)', `${f('F_S')} = ${f(`${p.F} N`)} · ${l(`${p.a} mm`)} : ${l(`${p.h} mm`)} = ${f(`${fmt(FS)} N`)}`),
      ergibt(mitS, 'b) F_S ist die Kraft beider Schrauben zusammen. Jede trägt die Hälfte:', `${fmt(FS)} N : 2 = ${f(`${fmt(FS / 2)} N`)} je Schraube`),
      [`c) Waagrecht wirken nur zwei Kräfte: Die Schrauben ziehen nach links, die Wand drückt bei K nach rechts. Sie müssen gleich gross sein: ${eq(`${f('F_K')} = ${f('F_S')} = ${f(`${fmt(FS)} N`)}`)}`, mitZeilen(fertig, [`F_K = F_S = ${fmt(FS)} N`], { resultat: true })],
      [`Kontrolle um K: Last ${fmt((p.F * p.a) / 1000)} N·m ↻, Schrauben ${fmt((FS * p.h) / 1000)} N·m ↺. Gleich gross. Weil a ${fmt(p.a / p.h)}-mal so lang ist wie h, ist F_S ${fmt(p.a / p.h)}-mal so gross wie F.`, mitZeilen(fertig, [`↻ ${fmt((p.F * p.a) / 1000)} N·m`, `↺ ${fmt((FS * p.h) / 1000)} N·m`])],
    ]);
  },

  w4: (p) => {
    const O = (p.FG * p.b) / 2 / p.h, k = Math.min(330 / p.b, 170 / p.h), yU = 62 + p.h * k, xR = 124 + Math.max(p.b * k, 230), xS = (124 + xR) / 2, yS = (62 + yU) / 2;
    const b = (o: { O?: string; U?: string; V?: string } = {}): Bild => () => B.tuer(p, o), A = `F_O = ${fmt(O)} N`, U = `F_U = ${fmt(O)} N`, V = `F_V = ${p.FG} N`;
    return E([
      [gegGes(`${f(`F_G = ${p.FG} N`)}, ${l(`b = ${p.b} mm`)}, ${l(`h = ${p.h} mm`)}, S in der Türmitte`, `a) ${f('F_O')} oben, b) ${f('F_U')} unten, c) ${f('F_V')} unten senkrecht`), nurBis(b(), 'bauteil')],
      [`Ohne oberes Scharnier würde die Tür oben von der Wand wegkippen. Sie dreht um das ${m('untere Scharnier')}. Dort legst du den Drehpunkt hin. F_U und F_V gehen durch ihn und fallen weg.`, dazu(b(), (s) => { ring(s, 124, yU, 17); bogen(s, 124, yU, 128, -62, -40, 'kippt ↻', 142, yU - 62); })],
      [`Hebelarm der Last ist der waagrechte Weg bis zum Schwerpunkt. S liegt in der Mitte, also nur ${l(`b : 2 = ${p.b / 2} mm`)}. Hebelarm von F_O ist der Scharnierabstand ${l('h')}.`, dazu(hebe(b(), `h = ${p.h}`), (s) => { arm(s, 124, yS, xS - 6, yS); arm(s, 124, 62, 124, yU); txt(s, 134, yS - 10, 'b : 2', { fill: C.L, 'font-weight': 700, 'font-size': 17, ...HOF }); })],
      [`Umstellen: Teile durch h: ${eq(`${f('F_O')} = ${f('F_G')} · ${l('b : 2')} : ${l('h')}`)}`, mitZeilen(b(), ['F_O · h = F_G · b : 2', 'F_O = F_G · (b : 2) : h'])],
      [`a) ${eq(`${f('F_O')} = ${f(`${p.FG} N`)} · ${l(`${p.b / 2} mm`)} : ${l(`${p.h} mm`)} = ${f(`${fmt(O)} N`)}`)}`, mitZeilen(b({ O: A }), [`F_O = ${p.FG} N · ${p.b / 2} mm : ${p.h} mm`, `= ${fmt(O)} N`], { resultat: true })],
      [`b) Waagrecht gibt es nur F_O und F_U. Oben zieht das Scharnier zur Wand, unten drückt es weg. Gleich gross: ${eq(`${f('F_U')} = ${f('F_O')} = ${f(`${fmt(O)} N`)}`)}`, mitZeilen(b({ O: A, U }), [`F_U = F_O = ${fmt(O)} N`], { resultat: true })],
      [`c) Senkrecht: Das Gewicht zieht nach unten. Nur das untere Scharnier trägt. Also ${eq(`${f('F_V')} = ${f('F_G')} = ${f(`${p.FG} N`)}`)}`, mitZeilen(b({ O: A, U, V }), [`F_V = F_G = ${p.FG} N`], { resultat: true })],
      [`Kontrolle: Last ${fmt((p.FG * p.b) / 2000)} N·m, Scharnier oben ${fmt(O)} N · ${fmt(p.h / 1000)} m ≈ ${fmt((O * p.h) / 1000)} N·m. Gleich. h ist viel länger als b : 2, darum ist F_O viel kleiner als F_G.`, mitZeilen(b({ O: A, U, V }), [`↻ ${fmt((p.FG * p.b) / 2000)} N·m`, `↺ ${fmt((O * p.h) / 1000)} N·m`])],
    ]);
  },

  w5: (p: Leiter) => {
    const c = Math.cos(rad(p.al)), sn = Math.sin(rad(p.al)), aG = p.s * c, aL = (p.L / 2) * c, hW = p.L * sn;
    const MG = p.FG * aG, ML = p.FL * aL, W = (MG + ML) / hW, N = p.FG + p.FL, q = geoL(p);
    const b = (o = {}): Bild => () => B.leiter(p, o), w = { W: `F_W = ${fmt(W)} N` }, n = { ...w, N: `F_N = ${N} N` }, r = { ...n, R: `F_R = ${fmt(W)} N` };
    const lot = (s: S, x: number, y: number) => { line(s, x, y, x, 262, { stroke: C.F, 'stroke-width': 1.8, 'stroke-dasharray': '6 4' }); };
    return E([
      [gegGes(`${l(`L = ${fmt(p.L)} m`)}, α = ${p.al}°, ${f(`F_L = ${p.FL} N`)}, ${f(`F_G = ${p.FG} N`)}, ${l(`s = ${fmt(p.s)} m`)}`, `a) ${f('Wandkraft F_W')}, b) ${f('F_N')} am Boden, c) Reibungszahl μ`), nurBis(b(), 'bauteil')],
      [`Fünf Kräfte wirken. Lege den Drehpunkt in den ${m('Fuss')} der Leiter. Dort greifen F_N und F_R an. Beide haben keinen Hebelarm und fallen weg.`, dazu(b(), (s) => ring(s, q.xF, 262))],
      [`Person und Leiter ziehen senkrecht. Ihre Hebelarme sind waagrecht gemessen, also nicht die Länge auf der Leiter: ${l(`${fmt(p.s)} m · cos ${p.al}° = ${fmt(aG, 3)} m`)} und ${l(`${fmt(p.L / 2)} m · cos ${p.al}° = ${fmt(aL, 3)} m`)}.`, mitZeilen(dazu(b(), (s) => { lot(s, q.px, q.py + 40); lot(s, q.mx, q.my + 46); arm(s, q.xF, 262, q.px, 262); }), [`Person: ${fmt(aG, 3)} m`, `Leiter: ${fmt(aL, 3)} m`])],
      rechne(dazu(b(), (s) => { line(s, q.xF, q.yT, 470, q.yT, { stroke: C.F, 'stroke-width': 1.8, 'stroke-dasharray': '6 4' }); arm(s, q.xF, 258, q.xF, q.yT); }), 'Die glatte Wand drückt waagrecht. Ihr Hebelarm geht darum senkrecht hinauf:', l(`${fmt(p.L)} m · sin ${p.al}° = ${fmt(hW, 3)} m`)),
      [`Die Gewichte drehen ${m('↻')}, die Wand dreht ${m('↺')}. Momente der Gewichte: ${eq(`${p.FG} N · ${fmt(aG, 3)} m + ${p.FL} N · ${fmt(aL, 3)} m = ${m(`${fmt(MG + ML)} N·m`)}`)}`, mitZeilen(b(), [`Person: ${fmt(MG)} N·m`, `Leiter: ${fmt(ML)} N·m`, `zusammen: ${fmt(MG + ML)} N·m ↻`])],
      ergibt(b(w), 'a) Die Wand hält dagegen. Moment durch ihren Hebelarm:', `${f('F_W')} = ${m(`${fmt(MG + ML)} N·m`)} : ${l(`${fmt(hW, 3)} m`)} = ${f(`${fmt(W)} N`)}`),
      ergibt(b(n), 'b) Die glatte Wand trägt nichts nach oben. Der Boden trägt beide Gewichte:', `${f('F_N')} = ${p.FG} N + ${p.FL} N = ${f(`${N} N`)}`),
      ergibt(b(r), `c) Die Wand schiebt den Fuss weg. Die Reibung hält gleich stark: ${f('F_R = F_W')}. Aus F_R = μ · F_N folgt:`, `μ = ${f('F_R')} : ${f('F_N')} = ${fmt(W)} N : ${N} N = ${fmt(W / N, 3)}`),
      [`Kontrolle: ${fmt(W)} N · ${fmt(hW, 3)} m ≈ ${fmt(W * hW)} N·m, gleich viel wie die Gewichte. μ liegt unter 1, das ist möglich. Gummi auf trockenem Beton hält das.`, mitZeilen(b(r), [`↺ ${fmt(W * hW)} N·m`, `↻ ${fmt(MG + ML)} N·m`])],
    ]);
  },

  w6: (p) => {
    const M1 = p.F * p.a, M2 = (p.FE * p.L) / 2, M = M1 + M2, len = Math.hypot(p.L, p.h), Sv = M / p.L, FS = (Sv * len) / p.h, Ax = M / p.h, Ay = p.F + p.FE - Sv;
    const k = Math.min(440 / p.L, 140 / p.h), xE = 100 + p.L * k, xL = 100 + p.a * k, xM = 100 + (p.L * k) / 2, yT = 170 - p.h * k;
    const b: Bild = () => B.ausleger(p), mitS = tausche(b, ['Seil: F_S = ?', `Seil: F_S = ${fmt(FS)} kN`]);
    /** Seilkraft am Auslegerende zerlegt (senkrecht und waagrecht). */
    const teile = (q: Bild): Bild => dazu(q, (s) => {
      const v = Math.min(74, 110 * (p.h / p.L)), w = (v * p.L) / p.h;
      line(s, xE, 170, xE, 170 - v, { stroke: '#e08aa9', 'stroke-width': 3.5, 'marker-end': `url(#${s.getAttribute('data-mid')}F)` });
      line(s, xE, 170, xE - w, 170, { stroke: '#e08aa9', 'stroke-width': 3.5, 'marker-end': `url(#${s.getAttribute('data-mid')}F)` });
      txt(s, xE + 8, 170 - v + 2, 'F_Sy', { fill: C.F, 'font-weight': 700, 'font-size': 17, ...HOF });
      txt(s, xE - w - 4, 158, 'F_Sx', { fill: C.F, 'font-weight': 700, 'font-size': 17, 'text-anchor': 'end', ...HOF });
    });
    const mitA = (x: string, y?: string): Bild => dazu(mitS, (s) => {
      kraft(s, 104, 170, 160, 170, x, 166, 158, { 'font-size': 16, ...HOF });
      if (y) { kraft(s, 100, 232, 100, 178); txt(s, 108, 236, y, { fill: C.F, 'font-weight': 600, 'font-size': 16, ...HOF }); }
    });
    return E([
      [gegGes(`${l(`L = ${p.L} mm`)}, ${l(`h = ${p.h} mm`)}, ${l(`a = ${p.a} mm`)}, ${f(`F = ${p.F} kN`)}, ${f(`F_E = ${fmt(p.FE)} kN`)}`, `a) ${f('Seilkraft F_S')}, b) ${f('F_Ax')}, c) ${f('F_Ay')} im Gelenk A`), nurBis(b, 'bauteil')],
      [`Unbekannt sind drei Kräfte. Zwei davon greifen in ${m('A')} an. Lege den Drehpunkt dorthin, dann fallen sie weg. Es bleibt nur die Seilkraft.`, dazu(b, (s) => ring(s, 100, 170))],
      [`Das Seil zieht schräg. Zerlege F_S am Ende des Auslegers: ${f('F_Sy')} hebt nach oben. ${f('F_Sx')} drückt den Ausleger zur Wand und zeigt genau auf A. Um A dreht also nur F_Sy.`, teile(b)],
      [`Last und Eigengewicht drehen ↻, das Seil dreht ↺ mit dem Hebelarm L. Das Eigengewicht greift in der Mitte an: ${l(`L : 2 = ${p.L / 2} mm`)}. Teile durch L.`, mitZeilen(dazu(hebe(teile(b), `a = ${p.a}`, `L = ${p.L}`), (s) => { ring(s, xL, 170, 9); ring(s, xM, 170, 9); }), ['F_Sy · L = F · a + F_E · (L : 2)', 'F_Sy = (F · a + F_E · (L : 2)) : L'])],
      [`Einsetzen: ${eq(`${f('F_Sy')} = (${p.F} kN · ${p.a} mm + ${fmt(p.FE)} kN · ${p.L / 2} mm) : ${p.L} mm = ${f(`${fmt(Sv, 3)} kN`)}`)}`, mitZeilen(teile(b), [`Momente: ${fmt(M1)} + ${fmt(M2)} = ${fmt(M)} kN·mm`, `F_Sy = ${fmt(M)} kN·mm : ${p.L} mm`, `F_Sy = ${fmt(Sv, 3)} kN`])],
      ergibt(dazu(mitS, (s) => arm(s, xE, 170, 100, yT)), `a) Das Seil hat die gleiche Neigung wie sein Kraftpfeil. Seillänge: √(${p.L}² + ${p.h}²) = ${fmt(len)} mm. Senkrecht gehört h dazu:`, `${f('F_S')} = ${fmt(Sv, 3)} kN · ${fmt(len)} mm : ${p.h} mm = ${f(`${fmt(FS)} kN`)}`),
      ergibt(mitA(`F_Ax = ${fmt(Ax)} kN`), 'b) Waagrecht gehört L zu F_Sx. Das Gelenk drückt gleich stark zurück:', `${f('F_Ax')} = ${fmt(Sv, 3)} kN · ${p.L} mm : ${p.h} mm = ${f(`${fmt(Ax)} kN`)}`),
      ergibt(mitA(`F_Ax = ${fmt(Ax)} kN`, `F_Ay = ${fmt(Ay)} kN`), 'c) Senkrecht: Was das Seil nicht trägt, trägt das Gelenk.', `${f('F_Ay')} = ${p.F} + ${fmt(p.FE)} − ${fmt(Sv, 3)} = ${f(`${fmt(Ay)} kN`)}`),
      [`Kontrolle: √(${fmt(Sv, 3)}² + ${fmt(Ax)}²) ≈ ${fmt(FS)} kN. Das ist wieder F_S. Und oben: ${fmt(Sv, 3)} kN + ${fmt(Ay)} kN ≈ ${fmt(p.F + p.FE)} kN, gleich viel wie beide Lasten.`, mitZeilen(mitA(`F_Ax = ${fmt(Ax)} kN`, `F_Ay = ${fmt(Ay)} kN`), [`√(F_Sy² + F_Sx²) ≈ ${fmt(FS)} kN`])],
    ]);
  },

  w7: (p) => {
    const a = rad(p.al), FA = p.F * Math.sin(a), FQ = p.F * Math.cos(a), t = hakenTeile(p), fertig = hakenTeile(p, `F_A = ${fmt(FA)} N`);
    return E([
      [`Tim sucht die Kraft, die den Dübel herauszieht. Prüfe: Welche Teilkraft ist das, und liegt sie am Winkel oder gegenüber?`, () => B.haken(p)],
      [`Zerlege F. Herausziehen heisst rechtwinklig zur Wand. Das ist ${f('F_A')}, der waagrechte Teil.`, dazu(t, (s) => line(s, HX, HY, HX + 125 * Math.sin(a), HY, { stroke: '#e0b400', 'stroke-width': 9, opacity: 0.45 }))],
      [`α liegt zwischen Seil und Wand. F_Q läuft an der Wand entlang und berührt α. F_A berührt α nicht, sie liegt gegenüber. Gegenüber heisst ${f('Sinus')}. Tim hat Kosinus genommen.`, hebe(t, `α = ${p.al}°`)],
      ergibt(fertig, 'Richtig:', `${f('F_A')} = ${f(`${p.F} N`)} · sin ${p.al}° = ${f(`${fmt(FA)} N`)}`),
      [`Tims Wert ${fmt(FQ)} N gibt es auch: Es ist die Querkraft F_Q. Kontrolle: √(${fmt(FA)}² + ${fmt(FQ)}²) ≈ ${p.F} N. Teilen durch cos gäbe mehr als F. Ein Teil kann aber nie grösser sein als das Ganze.`, mitZeilen(hakenTeile(p, `F_A = ${fmt(FA)} N`, `F_Q = ${fmt(FQ)} N`), [`√(F_A² + F_Q²) ≈ ${p.F} N`])],
    ]);
  },

  w8: (p) => {
    const FS = p.F * p.r, b: Bild = () => B.schraubK(p), fertig: Bild = () => B.schraubK(p, { S: `F_S ≈ ${fmt(FS)} N` }), q = geoK(p);
    return E([
      [`Schätzen heisst: Such ein einfaches Verhältnis. Die Last will den Winkel um die Kante ${m('K')} kippen. Die Schrauben halten dagegen.`, kippt(b, p)],
      [`Vergleiche die zwei Hebelarme. ${l(`h = ${p.h} mm`)} hat in ${l(`a = ${p.a} mm`)} genau ${p.r}-mal Platz.`, mitZeilen(dazu(hebe(b, `a = ${p.a}`, `h = ${p.h}`), (s) => { arm(s, 150, q.yS, 150, q.yK); arm(s, 150, 28, q.xL, 28); }), [`a : h = ${p.a} : ${p.h} = ${p.r}`])],
      [`Die Schrauben haben den ${p.r}-mal kürzeren Arm. Für das gleiche Moment brauchen sie also ${p.r}-mal so viel Kraft wie die Last.`, mitZeilen(b, ['F_S · h = F · a', 'F_S = F · (a : h)'])],
      ergibt(fertig, 'Im Kopf:', `${f('F_S')} = ${f(`${p.F} N`)} · ${p.r} = ${f(`${fmt(FS)} N`)}`),
      [`Warum nicht ${p.F} N? Das stimmt nur, wenn a und h gleich lang sind. ${fmt(FS * p.r)} N wäre zu viel: Das Verhältnis ${p.r} zählt nur einmal. Kontrolle: ${fmt(FS)} N · ${p.h} mm = ${p.F} N · ${p.a} mm.`, mitZeilen(fertig, [`${fmt(FS)} · ${p.h} = ${fmt(FS * p.h)}`, `${p.F} · ${p.a} = ${fmt(p.F * p.a)}`])],
    ]);
  },

  w9: (p) => {
    const k = Math.min(330 / p.b, 170 / p.h), yU = 62 + p.h * k, xR = 124 + Math.max(p.b * k, 230), xS = (124 + xR) / 2, yS = (62 + yU) / 2;
    const b = (h = 'h = ?'): Bild => () => B.tuer(p, { O: `F_O = ${p.Fz} N`, U: `F_U = ${p.Fz} N`, V: `F_V = ${p.FG} N`, h });
    const M = (p.FG * p.b) / 2000;
    return E([
      [gegGes(`${f(`F_G = ${p.FG} N`)}, ${l(`b = ${p.b} mm`)}, S in der Mitte, höchstens ${f(`F_O = ${p.Fz} N`)}`, `${l('Scharnierabstand h')} in mm`), nurBis(b(), 'bauteil')],
      [`Die Tür will oben wegkippen. Drehpunkt ist das ${m('untere Scharnier')}. Das obere Scharnier hält sie mit F_O fest. Diese Kraft ist hier begrenzt.`, dazu(b(), (s) => { ring(s, 124, yU, 17); bogen(s, 124, yU, 128, -62, -40, 'kippt ↻', 142, yU - 62); })],
      [`Die Last bleibt immer gleich. Ihr Hebelarm ist die halbe Türbreite: ${l(`${p.b} mm : 2 = ${p.b / 2} mm`)}. Verändern kannst du nur den Hebelarm ${l('h')} von F_O.`, mitZeilen(dazu(hebe(b(), 'h = ?'), (s) => { arm(s, 124, yS, xS - 6, yS); txt(s, 134, yS - 10, 'b : 2', { fill: C.L, 'font-weight': 700, 'font-size': 17, ...HOF }); }), [`b : 2 = ${p.b / 2} mm`])],
      [`Umstellen: h steht mal F_O. Teile durch F_O: ${eq(`${l('h')} = ${f('F_G')} · ${l('b : 2')} : ${f('F_O')}`)}`, mitZeilen(b(), ['F_O · h = F_G · (b : 2)', 'h = F_G · (b : 2) : F_O'])],
      rechne(b(), 'Einsetzen, Newton kürzt sich:', `${l('h')} = ${f(`${p.FG} N`)} · ${l(`${p.b / 2} mm`)} : ${f(`${p.Fz} N`)}`),
      ergibt(b(`h = ${fmt(p.h)}`), 'Resultat, mindestens:', l(`h = ${fmt(p.h)} mm`)),
      [`Kontrolle: ${p.Fz} N · ${fmt(p.h / 1000, 3)} m ≈ ${fmt(M)} N·m und ${p.FG} N · ${fmt(p.b / 2000, 3)} m = ${fmt(M)} N·m. Gleich gross. Liegen die Scharniere noch weiter auseinander, wird F_O kleiner.`, mitZeilen(b(`h = ${fmt(p.h)}`), [`↺ ${fmt((p.Fz * p.h) / 1000)} N·m`, `↻ ${fmt(M)} N·m`])],
    ]);
  },

  w10: (p) => {
    const alt = (p.F * p.a) / p.h, neu = (p.F * p.a) / p.hn, P = { F: p.F, a: p.a, h: p.hn }, q = geoK(P);
    const b: Bild = () => B.schraubK(P), fertig: Bild = () => B.schraubK(P, { S: `F_S = ${fmt(neu)} N` });
    const vorher: Bild = () => B.schraubK({ F: p.F, a: p.a, h: p.h });
    return E([
      [gegGes(`${f(`F = ${p.F} N`)}, ${l(`a = ${p.a} mm`)}, vorher ${l(`h = ${p.h} mm`)}, neu ${l(`h = ${p.hn} mm`)}`, `a) Was macht die Schraubenkraft? b) ${f('F_S')} neu`), nurBis(vorher, 'mass')],
      [`Vergleiche vorher und nachher. Last und a bleiben gleich. Nur der Hebelarm ${l('h')} der Schrauben ist jetzt doppelt so lang.`, dazu(hebe(b, `h = ${p.hn}`), (s) => { arm(s, 150, q.yS, 150, q.yK); line(s, 118, (q.yS + q.yK) / 2, 182, (q.yS + q.yK) / 2, { stroke: '#e0b400', 'stroke-width': 4 }); })],
      [`a) Das Kippmoment der Last um ${m('K')} bleibt gleich. Die Schrauben halten es jetzt mit doppeltem Arm. Dann genügt die ${f('halbe Kraft')}.`, mitZeilen(kippt(b, P), ['F_S · h = F · a (bleibt gleich)'])],
      [`b) Umstellen: Teile durch h: ${eq(`${f('F_S')} = ${f('F')} · ${l('a')} : ${l('h')}`)}. Setze das neue h ein.`, mitZeilen(b, ['F_S = F · a : h'])],
      ergibt(fertig, 'b)', `${f('F_S')} = ${f(`${p.F} N`)} · ${l(`${p.a} mm`)} : ${l(`${p.hn} mm`)} = ${f(`${fmt(neu)} N`)}`),
      [`Kontrolle: Vorher waren es ${p.F} N · ${p.a} mm : ${p.h} mm = ${fmt(alt)} N. Die Hälfte davon ist ${fmt(alt / 2)} N. Das passt zu a).`, mitZeilen(fertig, [`vorher: ${fmt(alt)} N`, `nachher: ${fmt(neu)} N`])],
    ]);
  },

  w11: (p) => {
    const q = { F: p.F, al: p.al }, sa = p.Fz / p.F, b: Bild = () => B.haken(q, { F: `F = ${p.F} N`, al: 'α = ?' });
    const t = hakenTeile(q, `F_A = ${p.Fz} N`, 'F_Q', 'α = ?'), fertig = hakenTeile(q, `F_A = ${p.Fz} N`, 'F_Q', `α = ${fmt(p.al, 1)}°`);
    return E([
      [gegGes(`${f(`F = ${p.F} N`)}, höchstens ${f(`F_A = ${p.Fz} N`)} rechtwinklig zur Wand`, 'grösster Winkel α'), nurBis(b, 'bauteil')],
      [`Je weiter das Seil von der Wand weg zieht, desto grösser wird die Auszugskraft. Beim gesuchten Winkel ist sie genau ${f(`${p.Fz} N`)}.`, b],
      [`Zerlege F. F_A steht rechtwinklig zur Wand und liegt gegenüber von α. F ist die lange Seite im Dreieck. Gegenüber und lange Seite: Das ist der Sinus.`, hebe(t, `F_A = ${p.Fz} N`, 'α = ?')],
      [`Umstellen: Aus ${eq(`${f('F_A')} = ${f('F')} · sin α`)} wird durch Teilen mit F: ${eq(`sin α = ${f('F_A')} : ${f('F')}`)}`, mitZeilen(t, ['F · sin α = F_A', 'sin α = F_A : F'])],
      rechne(t, 'Einsetzen:', `sin α = ${f(`${p.Fz} N`)} : ${f(`${p.F} N`)} = ${fmt(sa, 3)}`, 'Das ist noch nicht der Winkel, nur sein Sinus.'),
      ergibt(fertig, 'Taste sin⁻¹ (arcsin) macht daraus den Winkel. Rechner auf DEG:', `α = sin⁻¹(${fmt(sa, 3)}) = ${fmt(p.al, 1)}°`),
      [`Kontrolle: ${p.F} N · sin ${fmt(p.al, 1)}° ≈ ${p.Fz} N. Das ist genau die Grenze. Bei grösserem Winkel würde der Dübel herausgezogen.`, mitZeilen(fertig, [`F · sin α ≈ ${p.Fz} N = F_A`])],
    ]);
  },

  w12: (p: Leiter) => {
    const W = ((p.FG * p.s + (p.FL * p.L) / 2) * Math.cos(rad(p.al))) / (p.L * Math.sin(rad(p.al))), N = p.FG + p.FL, q = geoL(p);
    const b: Bild = () => B.leiter(p, { W: `F_W = ${fmt(W)} N`, N: `F_N = ${N} N`, R: `F_R = ${fmt(W)} N` });
    return E([
      [`Ben bekommt μ = ${fmt(N / W)}. Trockene Böden haben meist weniger als 1. Ein Wert über 1 ist ein Warnsignal. Prüfe seine Formel.`, dazu(b, (s) => ring(s, q.xF, 262, 18))],
      [`${f('F_N')} drückt die Leiter auf den Boden. ${f('F_R')} hält den Fuss gegen das Wegrutschen. F_N ist schon die ganze Kraft auf den Boden, da wird nichts halbiert.`, hebe(b, `F_N = ${N} N`, `F_R = ${fmt(W)} N`)],
      [`Die Reibungszahl sagt, welcher Teil von F_N als Reibung zur Verfügung steht: ${eq(`${f('F_R')} = μ · ${f('F_N')}`)}. Teile durch F_N. Dann steht ${f('F_R oben')} und F_N unten.`, mitZeilen(b, ['F_R = μ · F_N', 'μ = F_R : F_N'])],
      ergibt(b, 'Ben hat Zähler und Nenner vertauscht. Richtig:', `μ = ${f(`${fmt(W)} N`)} : ${f(`${N} N`)} = ${fmt(W / N)}`),
      [`Kontrolle: ${fmt(W / N, 3)} · ${N} N ≈ ${fmt(W)} N, das ist F_R. Ob du F_R oder F_W einsetzt, ist egal: Beide sind gleich gross. Das war also nicht der Fehler.`, mitZeilen(hebe(b, `F_W = ${fmt(W)} N`), [`${fmt(W / N, 3)} · ${N} N ≈ ${fmt(W)} N`])],
    ]);
  },

  w13: (p) => {
    const G = p.m * g, q = schild(G, p.s1, p.s2), v = bildVon(ABGLEICH_AP, 'w13'), auf = v.auf(p), loes = v.loes(p);
    const h = Math.sqrt(p.s1 ** 2 - p.s2 ** 2), k = Math.min(170 / h, 150 / p.s2), b = p.s2 * k, hh = h * k;
    /** Punkt P im Bild i (0, 1). */
    const P = (i: number): [number, number] => [60 + i * 320 + b, i ? 100 : 100 + hh];
    const eck = (n: number, lw = 'F_w', ls = 'F_s'): Bild => () => {
      const s = blatt(300, 'Krafteck am Punkt P'), kk = Math.min(210 / h, 260 / p.s2), x0 = 190, y0 = 40, x1 = x0 + p.s2 * kk, y1 = y0 + h * kk;
      // Bild 1: F_G nach unten, waagrecht von der Wand weg wird durch den schrägen Zug geschlossen
      kraft(s, x1, y0, x1, y1, `F_G = ${fmt(G, 1)} N`, x1 + 12, (y0 + y1) / 2, { 'font-size': 18 });
      if (n > 1) kraft(s, x0, y0, x1 - 3, y0, lw, (x0 + x1) / 2, y0 - 12, { 'font-size': 18, 'text-anchor': 'middle' });
      if (n > 1) kraft(s, x1, y1, x0 + 2, y0 + 3, ls, (x0 + x1) / 2 - 16, (y0 + y1) / 2 + 26, { 'font-size': 18, 'text-anchor': 'end' });
      if (n > 1) txt(s, x0 + 52, y0 + 28, 'α', { fill: C.INK, 'font-size': 18, 'font-weight': 700 });
      return s;
    };
    return E([
      [gegGes(`m = ${p.m} kg, ${l(`s_1 = ${fmt(p.s1, 2)} m`)} schräg, ${l(`s_2 = ${fmt(p.s2, 2)} m`)} waagrecht, g = 9,81 m/s²`, `a), b) Zug oder Druck, c) ${f('F_w')} im waagrechten, d) ${f('F_s')} im schrägen Stab`), nurBis(auf, 'bauteil')],
      [`a) Bild 1: Ersetze in Gedanken den schrägen Stab durch ein Seil. Es hält das Schild von oben. Also ${f('Zug')}. Dabei zieht es P zur Wand. Der waagrechte Stab muss dagegen drücken: ${m('Druck')}.`, dazu(auf, (s) => { const [x, y] = P(0); kraft(s, x, y, x - b * 0.45, y - hh * 0.45); kraft(s, x - 74, y, x - 10, y); ring(s, x, y, 15); })],
      [`b) Bild 2: Hier wäre ein Seil unten schlaff. Der schräge Stab stützt P von unten: ${m('Druck')}. Er schiebt P von der Wand weg. Der waagrechte Stab hält ihn fest: ${f('Zug')}.`, dazu(auf, (s) => { const [x, y] = P(1); kraft(s, x - b * 0.45, y + hh * 0.45, x - 7, y + 7 * (hh / b)); kraft(s, x, y, x - 80, y); ring(s, x, y, 15); })],
      rechne(hebe(loes, 'F_G'), 'Zuerst die Gewichtskraft des Schilds:', `${f('F_G')} = ${p.m} kg · 9,81 m/s² = ${f(`${fmt(G, 1)} N`)}`),
      rechne(dazu(auf, (s) => { const [x, y] = P(0); arm(s, 60, y, x, y); arm(s, 60, 100, x, y); }), 'Winkel zwischen den Stäben: s_2 liegt am Winkel, s_1 ist die lange Seite. Also Kosinus:', `cos α = ${l(`${fmt(p.s2, 2)} m`)} : ${l(`${fmt(p.s1, 2)} m`)}, α = ${fmt(q.a, 1)}°`),
      [`Am Punkt P heben sich drei Kräfte auf. Aneinandergehängt gibt das ein Dreieck (hier Bild 1). ${f('F_G')} liegt gegenüber von α, ${f('F_w')} liegt an α, ${f('F_s')} ist die lange Seite.`, eck(2)],
      ergibt(eck(2, `F_w = ${fmt(q.waag, 1)} N`), 'c) Gegenüber und anliegend: Tangens. Umgestellt:', `${f('F_w')} = ${fmt(G, 1)} N : tan ${fmt(q.a, 1)}° = ${f(`${fmt(q.waag, 1)} N`)}`),
      ergibt(eck(2, `F_w = ${fmt(q.waag, 1)} N`, `F_s = ${fmt(q.schraeg)} N`), 'd) Gegenüber und lange Seite: Sinus. Umgestellt:', `${f('F_s')} = ${fmt(G, 1)} N : sin ${fmt(q.a, 1)}° = ${f(`${fmt(q.schraeg)} N`)}`),
      [`Kontrolle: √(${fmt(G, 1)}² + ${fmt(q.waag, 1)}²) ≈ ${fmt(q.schraeg)} N. Passt. In beiden Bildern sind die Beträge gleich, nur Zug und Druck tauschen.`, mitZeilen(loes, [`√(F_G² + F_w²) ≈ ${fmt(q.schraeg)} N`])],
    ]);
  },
};
