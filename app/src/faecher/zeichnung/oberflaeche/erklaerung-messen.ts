// Bild-Erklärung Karten «Messen und prüfen» und «Alt und neu»: ob14, ob15, ob20, ob21, ob27, ob32, ob33, ob34.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen } from '../../../core/schritte';
import { fmt } from '../../../core/zahl';
import { feld, nr, paar, ring } from '../bemassung/erklaerung-bilder';
import { lrVonRa } from './aufgaben';
import * as B from './bilder';
import { anzahlUeber, erlaubteUeber } from './rechnen';
import { C, achse, anteil, antworten, bild, el, kante, kurve, linie, mittig, orange, profilBlock, punkte, raReihe, sym, wort, zacken, type Bild, type S } from './erklaerung-bilder';

const BER: [number, number, string][] = [[0.02, 0.1, '0,25'], [0.1, 2, '0,8'], [2, 10, '2,5'], [10, 80, '8']];
const zeileVon = (ra: number) => BER.findIndex(([, b]) => ra <= b);
const zeile = (i: number): Bild => feld(() => B.cutoff(), [70, 62 + i * 42, 500, 42]);
const bereich = (i: number) => `über ${fmt(BER[i][0])} bis ${fmt(BER[i][1])}`;

/** n Einzelmessstrecken hintereinander. */
const strecken = (n: number, lr: string, ln: string): Bild => bild(190, 'Einzelmessstrecken und Gesamtmessstrecke', (s) => {
  const b = n === 1 ? 180 : 500 / n, x0 = 60, x1 = x0 + n * b, P = { 'marker-start': `url(#${s.getAttribute('data-mid')}D)`, 'marker-end': `url(#${s.getAttribute('data-mid')}D)` };
  s.append(el('path', { d: zacken(x0, x1, 80, 13, 20), fill: 'none', stroke: C.INK, 'stroke-width': 1.8 }));
  for (let i = 0; i <= n; i++) linie(s, x0 + i * b, 50, x0 + i * b, 112, 1.2, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  for (let i = 0; i < n; i++) mittig(s, x0 + (i + 0.5) * b, 40, n > 3 ? lr : `Lr = ${lr}`, { fill: C.L, 'font-weight': 600 });
  linie(s, x0, 112, x0, 156); linie(s, x1, 112, x1, 156); linie(s, x0, 148, x1, 148, 1.2, P);
  mittig(s, (x0 + x1) / 2, 140, `Ln = ${ln}`, { fill: C.L, 'font-weight': 600, 'font-size': 20 });
  wort(s, x1 + 8, 40, 'mm', { fill: C.L });
});
const grossesSymbol = (t: string): Bild => bild(150, 'Zeichnungsangabe', (s) => sym(s, 220, 125, t, { k: 9, fs: 36 }));

/** Gedrehter Zapfen mit Rillen, Taster längs der Achse (richtig) oder um den Umfang. */
const tasten = (gut: boolean) => (s: S) => {
  kante(s, 'M30,44 H270 V130 H30 Z'); for (let x = 42; x < 266; x += 12) linie(s, x, 47, x, 127, 1.3, { stroke: C.V });
  achse(s, 16, 87, 284, 87);
  const o = { stroke: C.L, 'marker-end': `url(#${s.getAttribute('data-mid')}L)` };
  if (gut) linie(s, 60, 70, 236, 70, 4, o); else linie(s, 156, 54, 156, 116, 4, o);
  mittig(s, 150, 158, gut ? 'über Berg und Tal' : 'in der Rille entlang', { fill: C.L });
};
const wo: Bild = bild(180, 'Messstelle an der rauesten Stelle', (s) => {
  s.append(el('path', { d: `${zacken(60, 360, 100, 5, 15)} ${zacken(360, 580, 100, 18, 20).replace('M360,100 ', '')} V160 H60 Z`, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 1.8 }));
  mittig(s, 210, 144, 'glatt', { fill: C.INK }); mittig(s, 470, 144, 'rau', { fill: C.INK }); orange(s, 470, 28, 470, 72, 4); wort(s, 484, 44, 'hier messen', { fill: C.V });
});

// ---------- Profile ----------
const W = (x: number) => 16 * Math.sin((x - 130) / 40), Rr = (x: number) => { const t = ((x - 130) % 20) / 20; return (t < 0.5 ? 4 * t - 1 : 3 - 4 * t) * 7; };
const profile = (stufe: 1 | 2 | 3): Bild => bild(stufe === 1 ? 110 : stufe === 2 ? 200 : 290, 'Primär-, Welligkeits- und Rauheitsprofil', (s) => {
  const z: [string, (x: number) => number, string][] = [['P-Profil', (x) => W(x) + Rr(x), C.INK], ['W-Profil', W, C.L], ['R-Profil', Rr, C.V]];
  z.slice(0, stufe).forEach(([n, f, c], i) => { const y = 56 + i * 88; linie(s, 130, y, 610, y, 1, { stroke: C.GRAU, 'stroke-dasharray': '6 4' }); kurve(s, y, f, c); wort(s, 24, y + 6, n, { fill: c, 'font-weight': 600 }); });
});
const drehRillen: Bild = bild(200, 'Drehrillen durch den Vorschub', (s) => {
  let d = 'M60,110'; for (let i = 0; i < 9; i++) d += ` Q${60 + i * 44 + 22},140 ${60 + (i + 1) * 44},110`;
  s.append(el('path', { d: `${d} V180 H60 Z`, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.2 }));
  s.append(el('path', { d: 'M434,124 L412,60 H470 L448,122 Q441,128 434,124 Z', fill: '#e3e6ea', stroke: C.INK, 'stroke-width': 2 }));
  wort(s, 480, 80, 'Drehmeissel'); orange(s, 480, 110, 560, 110, 4); wort(s, 480, 138, 'Vorschub f', { fill: C.V });
  linie(s, 148, 100, 148, 70); linie(s, 192, 100, 192, 70); linie(s, 148, 76, 192, 76, 1.2, { 'marker-start': `url(#${s.getAttribute('data-mid')}D)`, 'marker-end': `url(#${s.getAttribute('data-mid')}D)` }); mittig(s, 170, 62, 'f', { fill: C.L });
});
const wellen: Bild = bild(190, 'Wellen durch Schwingungen', (s) => {
  let d = 'M60,110'; for (let x = 60; x <= 500; x += 4) d += ` L${x},${(110 - 16 * Math.sin((x - 60) / 30)).toFixed(1)}`;
  s.append(el('path', { d: `${d} V170 H60 Z`, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.2 }));
  orange(s, 530, 110, 530, 50, 4); orange(s, 530, 80, 530, 148, 4); wort(s, 430, 34, 'Werkzeug schwingt', { fill: C.V });
});

// ---------- alt und neu ----------
const UMR: Record<number, string> = { 4: '80,110 340,110 340,240 80,240', 6: '80,110 220,110 220,170 340,170 340,240 80,240', 8: '80,110 340,110 340,165 250,165 250,240 170,240 170,165 80,165' };

export const MESSEN: SchrittMap = {
  ob14: (p) => {
    const n = p.n as number, ra = fmt(p.ra), i = zeileVon(p.ra), lr = fmt(lrVonRa(p.ra), 2), ln = fmt(n * lrVonRa(p.ra), 2), t = `Ra${n === 5 ? '' : n} ${ra}`;
    return E([
      [gegGes(`Zeichnungsangabe ${t}`, 'a) Einzelmessstrecke Lr, b) Gesamtmessstrecke Ln'), grossesSymbol(t)],
      [n === 5 ? 'Schau zuerst auf das Kurzzeichen. Nach «Ra» steht direkt keine Zahl. Dann gilt der Regelfall: 5 Einzelmessstrecken.' : `Schau zuerst auf das Kurzzeichen. Direkt an «Ra» klebt eine ${n}. Das ist die Anzahl Strecken, nicht die Rauheit. Also ${n === 1 ? 'nur 1 Strecke' : `${n} Strecken`}. Der Regelfall mit 5 gilt hier nicht.`, hebe(grossesSymbol(t), /^Ra/)],
      [`a) Raue Flächen haben breite Rillen, darum misst man dort länger. Such die Zeile mit Ra ${ra}. Er liegt in «${bereich(i)}». Also Lr = <b>${lr} mm</b>.`, zeile(i)],
      [`b) Die Strecken liegen hintereinander. Du zählst ihre Längen zusammen: Ln = ${n} · ${lr} mm = <b>${ln} mm</b>.`, mitZeilen(strecken(n, lr, ln), [`Ln = ${n} · ${lr} mm = ${ln} mm`], { resultat: true })],
      [`Kontrolle: Teile zurück. ${ln} mm : ${n} = ${lr} mm. Dieser Wert steht in der Tabelle in der richtigen Zeile.`, mitZeilen(zeile(i), [`${ln} mm : ${n} = ${lr} mm`])],
    ]);
  },
  ob15: (p) => {
    const { n, k } = p as { n: number; k: number }, ra = fmt(p.ra), a = antworten('ob15', p), q = (k / n) * 100, gut = q <= 16 + 1e-9, e = erlaubteUeber(n), g = `Ra ${ra}`, d = fmt(0.7 * p.ra, 2), X = (v: number) => 60 + (v / p.ra) * 420;
    const siebzig: Bild = bild(150, 'Erster Messwert und 70 % des Grenzwerts', (s) => {
      s.append(el('rect', { x: 60, y: 60, width: 420, height: 30, fill: '#f4f6f9', stroke: '#c9ced6' }), el('rect', { x: 60, y: 60, width: 294, height: 30, fill: C.M, 'fill-opacity': 0.35 }));
      linie(s, 354, 46, 354, 102, 3, { stroke: C.M }); linie(s, X(p.ra), 46, X(p.ra), 102, 3);
      mittig(s, 354, 36, `70 % = ${d}`, { fill: C.M, 'font-weight': 600 }); mittig(s, 480, 128, `100 % = ${ra}`, { fill: C.INK, 'font-weight': 600 }); mittig(s, 206, 82, 'sofort gut', { fill: C.INK }); wort(s, 500, 82, 'µm');
    });
    return E([
      [gegGes(`Grenzwert ${g} µm; ${n} Messwerte; ${k} darüber`, 'a) Anteil, b) 16%-Regel, c) max-Regel, d) Grenze für den ersten Wert'), punkte(n, k, g)],
      ['Jeder Punkt ist ein Messwert. Nur die Punkte über der Linie zählen. Wie weit sie darüber liegen, ist bei dieser Regel egal.', punkte(n, k, g, { max: true })],
      [`a) Anteil = ${k} : ${n} · 100 % = <b>${fmt(q, 1)} %</b>. Mit «mal 100» wird aus ${fmt(k / n, 3)} eine Prozentzahl.`, mitZeilen(punkte(n, k, g), [`${k} : ${n} · 100 % = ${fmt(q, 1)} %`], { resultat: true })],
      [`b) Vergleiche mit 16 %. ${fmt(q, 1)} % ist ${gut ? (Math.abs(q - 16) < 1e-9 ? 'genau 16 %, das ist noch erlaubt' : 'weniger') : 'mehr'}. Die Fläche ist ${a[1]}.`, anteil(q)],
      [`Kontrolle mit Stück statt Prozent: 0,16 · ${n} = ${fmt(0.16 * n, 2)}. Höchstens ${e} ${e === 1 ? 'Wert darf' : 'Werte dürfen'} darüber liegen. Hier ${k === 1 ? 'ist es 1' : `sind es ${k}`}. Also ${k <= e ? 'gut' : 'Ausschuss'}, gleiches Urteil.`, mitZeilen(punkte(n, k, g), [`0,16 · ${n} = ${fmt(0.16 * n, 2)} → höchstens ${e}`])],
      [`c) «max» ist strenger. Es zählt jeder einzelne Wert. Schon ein roter Ring ist zu viel: ${a[2]}. Der Mittelwert hilft hier nicht.`, punkte(n, k, `max ${ra}`, { max: true })],
      [`d) Liegt schon der erste Wert weit unter der Grenze, darfst du aufhören. «Weit» heisst 70 %: 0,7 · ${ra} = <b>${d} µm</b>.`, mitZeilen(siebzig, [`0,7 · ${ra} µm = ${d} µm`], { resultat: true })],
    ]);
  },
  ob20: (p) => {
    const lr = lrVonRa(p.ra), falsch = lr === 0.8 ? 2.5 : 0.8, i = zeileVon(p.ra), iF = BER.findIndex((b) => b[2] === fmt(falsch, 2)), ra = fmt(p.ra), a = antworten('ob20', p), L = fmt(lr, 2);
    return E([
      [gegGes(`eingestellt λc = ${fmt(falsch, 2)} mm; gemessen Ra = ${ra} µm`, 'a) richtige λc, b) Tastrichtung, c) Messstelle, d) Vergleichsmuster'), () => B.cutoff()],
      [`Prüfe die Einstellung. λc ${fmt(falsch, 2)} mm gehört zu Ra ${bereich(iF)} µm. Gemessen ist aber ${ra} µm. Das liegt ausserhalb. Die Einstellung passt also nicht zur Fläche.`, zeile(iF)],
      [`a) Such jetzt die Zeile mit dem gemessenen Wert. Ra ${ra} liegt in «${bereich(i)}». Dazu gehört λc = <b>${L} mm</b>. Damit misst du nochmals.`, mitZeilen(zeile(i), [`Ra ${ra} µm → λc = ${L} mm`], { resultat: true })],
      [`Kontrolle: Die neue Zeile muss den gemessenen Wert einschliessen. ${fmt(BER[i][0])} < ${ra} ≤ ${fmt(BER[i][1])}. Das stimmt. Liegt der neue Messwert auch darin, gilt er.`, raReihe(B.RA_STUFEN.find((r) => r > BER[i][0])!, BER[i][1] === 80 ? 50 : B.RA_STUFEN.filter((r) => r <= BER[i][1]).pop()!, `λc = ${L} mm`)],
      [`b) Beim Längsdrehen laufen die Rillen um den Umfang. Der Taster muss über sie hinweg: ${a[1]}, also längs der Achse. In der Rille merkt er fast nichts.`, paar({ t: 'quer', gut: true, z: tasten(true) }, { t: 'längs', gut: false, z: tasten(false) }, 165)],
      [`c) Du willst wissen, ob die ganze Fläche gut ist. Darum suchst du nicht die schönste Stelle, sondern misst dort, ${a[2]}.`, wo],
      [`d) Das Muster vergleichst du mit Auge und Fingernagel. Jedes Verfahren hinterlässt andere Rillen. Der Vergleich gilt nur bei ${a[3]}. Grösse und Farbe sind egal.`, paar({ t: 'Muster geschliffen', gut: false, z: (s) => profilBlock(s, 30, 274, 84, 3, 10, 145) }, { t: 'Muster gedreht', gut: true, z: (s) => profilBlock(s, 30, 274, 84, 14, 24.4, 145) }, 160)],
    ]);
  },
  ob21: (p) => {
    const a = antworten('ob21', p);
    return E([
      ['Schau die Kurve an. Du siehst zwei Dinge zugleich: kleine enge Zacken und grosse weite Wellen. Das Gerät trennt sie nachher mit Filtern.', profile(1)],
      [`a) Am Anfang steht immer das, was die Spitze ertastet hat. Alles andere rechnet das Gerät daraus. Die Basis ist ${a[0]}. W und R sind schon gefiltert.`, ring(profile(1), 66, 50, 58, 24)],
      [`b) Für die Rauheit willst du nur die engen Zacken. Also muss der Filter die weiten Wellen wegnehmen: ${a[1]}. Nimmt er die engen Zacken weg, bleibt das Welligkeitsprofil.`, profile(3)],
      [`c) Der Drehmeissel rückt pro Umdrehung ein Stück weiter. Jede Umdrehung gibt eine neue Rille. Die Rillen entstehen also durch ${a[2]}. Ihr Abstand ist so gross wie der Vorschub f.`, drehRillen],
      [`d) Schwingt die Maschine, hebt und senkt sich das Werkzeug über viele Rillen hinweg. Das gibt lange Wellen, keine engen Rillen. Die Ursache sind ${a[3]}.`, wellen],
      ['Kontrolle: Zähle Welle und Zacken in Gedanken wieder zusammen. W-Profil + R-Profil gibt das P-Profil. Beim Filtern geht nichts verloren.', mitZeilen(profile(3), ['P = W + R'])],
    ]);
  },
  ob27: (p) => {
    const w = p.w as number[], g = p.g as number, n = w.length, k = anzahlUeber(w, g), q = (100 * k) / n, e = erlaubteUeber(n), G = fmt(g), a = antworten('ob27', p), b = (m = false): Bild => () => B.messwerte(w, g, `Ra ${G}`, m), hoch = fmt(g + p.teil2, 1);
    const gleich = w.map((v, i) => [v, i]).filter(([v]) => Math.abs(v - g) < 1e-9).map(([, i]): [number, number, number, number] => [40 + (i % 5) * 112, 82 + Math.floor(i / 5) * 44, 112, 44]);
    return E([
      [gegGes(`Grenzwert Ra ${G} µm; ${n} Messwerte; zweites Teil: «Ramax ${G}», höchster Wert ${hoch} µm`, 'a) Anzahl darüber, b) Anteil, c) Urteil, d) erlaubte Anzahl, e) Urteil Teil 2'), b()],
      [`Achtung Falle: Zwei Werte sind genau ${G} µm. «Höchstens» heisst: Gleich gross ist noch gut. Diese gelben Felder zählen nicht.`, feld(b(), ...gleich)],
      [`a) Geh Zeile für Zeile durch und markiere alles über ${G} µm. ${k === 1 ? 'Es ist' : 'Es sind'} <b>${k}</b> ${k === 1 ? 'Wert' : 'Werte'}.`, b(true)],
      [`b) Anteil = ${k} : ${n} · 100 % = <b>${fmt(q, 0)} %</b>.`, mitZeilen(b(true), [`${k} : ${n} · 100 % = ${fmt(q, 0)} %`], { resultat: true })],
      [`c) An der Zeichnung steht kein «max». Also gilt die 16%-Regel. ${fmt(q, 0)} % ${q <= 16 ? 'ist nicht mehr als' : 'ist mehr als'} 16 %. Urteil: ${a[2]}.`, anteil(q)],
      [`d) Rechne 16 % von ${n}: 0,16 · ${n} = ${fmt(0.16 * n, 1)}. ${Math.abs(0.16 * n - e) < 1e-9 ? 'Das geht genau auf' : 'Halbe Werte gibt es nicht. Aufrunden wäre schon zu viel, also abrunden'}: <b>${e} Werte</b>.`, mitZeilen(punkte(n, e, `Ra ${G}`), [`0,16 · ${n} = ${fmt(0.16 * n, 1)} → ${e} Werte`], { resultat: true })],
      [`Kontrolle: Vergleiche a) mit d). ${k === 1 ? '1 Wert liegt' : `${k} Werte liegen`} darüber, ${e} sind erlaubt. ${k} ${k <= e ? '≤' : '>'} ${e}, also ${k <= e ? 'gut' : 'Ausschuss'}. Das passt zum Urteil in c).`, punkte(n, k, `Ra ${G}`)],
      [`e) «max» heisst: kein einziger Wert darüber. Der höchste ist ${hoch} µm, die Grenze ${G} µm. ${p.teil2 ? 'Er ist grösser' : 'Er ist gleich gross, nicht grösser'}. Urteil: ${a[4]}.`, bild(150, 'Höchster Messwert und Grenzwert', (s) => {
        linie(s, 60, 80, 460, 80, 2.4); wort(s, 472, 86, `max ${G}`, { fill: C.INK, 'font-weight': 600 });
        s.append(el('circle', { cx: 250, cy: p.teil2 ? 50 : 80, r: 9, fill: p.teil2 ? '#d32f2f' : C.M })); wort(s, 270, p.teil2 ? 48 : 112, `höchster Wert ${hoch}`, { fill: p.teil2 ? '#d32f2f' : C.M, 'font-weight': 600 });
      })],
    ]);
  },
  ob32: (p) => {
    const n = p.n as number, w = p.w as string[], a = antworten('ob32', p), b = (l = false): Bild => () => B.rundumAltNeu(p.n, w[0], w[1], l), kontur = (q: Bild) => dazu(q, (s) => s.append(el('polygon', { points: UMR[n], fill: 'none', stroke: '#e0b400', 'stroke-width': 7, opacity: 0.75 })));
    return E([
      [gegGes(`alte Zeichnung mit Rundum-Symbol ${w[0]}, Sammelangabe ${w[1]}`, `a) Anzahl neue Symbole, b) Angabe für die Vorderseite, c) Grund`), b()],
      ['Der kleine Kreis sitzt an der Ecke des Symbols. Nach ISO 1302 gilt die Angabe damit für die ganze gelbe Kontur, nicht nur für eine Fläche.', ring(kontur(b()), 176, 66, 20, 20)],
      ['Neu gibt es diesen Kreis nicht mehr. Ein Symbol gilt dann nur für die Fläche, auf die es zeigt. Jede Fläche der Kontur braucht also ein eigenes.', b(true)],
      [`a) Zähle die Linien der Kontur im Kreis herum: <b>${n} Symbole</b>. Vorder- und Rückseite zählen nicht mit.`, mitZeilen(nr(b(true), ...Array.from({ length: n }, (_, i) => i + 1)), [`${n} Linien = ${n} Symbole`], { resultat: true })],
      [`b) Die Vorderseite liegt in der Zeichenebene. Der Rundum-Kreis traf sie nie. Alt und neu gilt für sie die Sammelangabe: ${a[1]}.`, feld(b(), [240, 312, 200, 66])],
      ['Kontrolle: Zähle statt der Linien die Ecken. Bei einer geschlossenen Kontur sind es gleich viele.', mitZeilen(dazu(b(), (s) => UMR[n].split(' ').forEach((q) => { const [cx, cy] = q.split(','); s.append(el('circle', { cx, cy, r: 8, fill: '#ffd84d', stroke: C.INK, 'stroke-width': 1.6 })); })), [`${n} Ecken = ${n} Linien`])],
      [`c) Mit einem einzigen Symbol fragt man sich leicht: Zählt die Vorderseite dazu oder nicht? ${a[2]}. Die Grösse des Symbols war nie das Problem.`, kontur(b())],
    ]);
  },
  ob33: (p) => {
    const l = p.neuLinks as boolean, a = antworten('ob33', p), b: Bild = () => B.altNeu(l, p.ra), xa = l ? 430 : 90, xn = l ? 70 : 350, N = l ? 'I' : 'II', A = l ? 'II' : 'I', g = xn + 6.4 * 7 + (11 * 20 * 0.56 + 12);
    return E([
      ['Beide Symbole sagen fast das Gleiche: Dreieck, «geschliffen» und Kenngrösse sind gleich. Such nur den Unterschied. Achte auf das Zeichen ⊥.', b],
      [`a) Nach ISO 1302 steht ⊥ unten rechts vom Dreieck. Das ist bei ${A} so. Bei ${N} steht dort nichts. Neu ist also <b>Symbol ${N}</b>.`, ring(nr(b, N), xa + 30, 158, 20, 18)],
      [`b) Woran erkennst du es? Beim neuen Symbol ist das Zeichen nach oben gewandert: ${a[1]}. Das Dreieck hilft nicht, es ist bei beiden geschlossen.`, ring(b, g + 8, 82, 18, 17)],
      [`c) Alt: Neben ⊥ steht kein Bezug. Du brauchst die Ansicht, in der das Symbol steht. ⊥ bezieht sich ${a[2]}.`, feld(b, [xa - 26, 60, 200, 118])],
      [`d) Neu: Hinter ⊥ steht ein kleiner Rahmen mit // und A. Er legt die Ebene fest, hier parallel zu Bezug A. Die Ansicht ist egal. ⊥ bezieht sich ${a[3]}.`, ring(b, g + 62, 82, 46, 26)],
    ]);
  },
  ob34: (p) => {
    const { n, k } = p as { n: number; k: number }, q = (100 * k) / n, e = erlaubteUeber(n), ra = `Ra ${fmt(p.ra)}`, a = antworten('ob34', p), b: Bild = () => B.dreiZeichnungen(ra), f = (i: number) => feld(b, [[36, 206, 376][i], 36, [160, 160, 246][i], 136]);
    return E([
      [gegGes(`${n} Messwerte, ${k} davon über ${ra} µm; drei Zeichnungen`, 'a) Anteil, b) bis d) Urteil für jede Zeichnung'), b],
      [`a) Der Anteil ist für alle drei gleich, denn es sind die gleichen Messwerte: ${k} : ${n} · 100 % = <b>${fmt(q, 0)} %</b>.`, mitZeilen(punkte(n, k, ra), [`${k} : ${n} · 100 % = ${fmt(q, 0)} %`], { resultat: true })],
      ['Das Urteil hängt nur von der Regel ab. Lies darum zuerst die Norm, dann den Zusatz. Ohne Zusatz gilt der Regelfall. Der ist alt und neu verschieden.', b],
      [`b) Zeichnung I: ISO 1302 ohne Zusatz, also 16%-Regel. ${fmt(q, 0)} % ${q <= 16 ? 'ist höchstens' : 'ist mehr als'} 16 %. Urteil: ${a[1]}.`, f(0)],
      [`c) Zeichnung II: ISO 21920 ohne Zusatz, also Höchstwert-Regel. Kein Wert darf darüber liegen. Hier ${k === 1 ? 'liegt einer' : `liegen ${k}`} darüber. Urteil: ${a[2]}.`, f(1)],
      [`d) Zeichnung III: «T16%» schaltet die 16%-Regel wieder ein. Es wird gleich beurteilt wie I. Urteil: ${a[3]}.`, f(2)],
      [`Kontrolle für I und III: 0,16 · ${n} = ${fmt(0.16 * n, 1)}. Höchstens ${e} Werte dürfen darüber liegen, hier ${k === 1 ? 'ist es 1' : `sind es ${k}`}. ${k} ${k <= e ? '≤' : '>'} ${e}: ${k <= e ? 'gut' : 'Ausschuss'}.`, anteil(q)],
    ]);
  },
};
