// Bild-Erklärung Karte «Massstäbe»: zg16–zg21.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, line, txt } from '../../../core/draw/svg';
import { E, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { massstabBild } from './bilder';
import { FORMATE, mText, mWert, type FormatId, type Massstab } from './daten';
import { ROT, TON, TONRAND, bild, kasten, massW, mitte, paar, tabelle, wort, type S } from './erklaerung-bilder';

const mm = (x: number) => `${fmt(x, 2)} mm`;
const bruch = (m: Massstab) => (m.n === 1 ? String(m.z) : `1/${m.n}`);
const LEITER: Massstab[] = [[5, 1], [2, 1], [1, 1], [1, 2], [1, 5], [1, 10], [1, 20], [1, 50]].map(([z, n]) => ({ z, n }));

const STUFEN = ['1', '2', '5', '10', '20', '50', '100', '200', '500', '1000'];
/** Alle genormten Stufen als Felder, oben Vergrösserung, unten Verkleinerung. */
const normstufen = (an: string[] = [], alle = true): Bild => bild(250, 'Genormte Massstäbe', (s) => {
  const zeile = (t: string, y: number, xs: string[], breite: number) => { wort(s, 14, y - 10, t); xs.forEach((x, i) => { const a = an.includes(x), X = 14 + (i % 5) * 124, Y = y + Math.floor(i / 5) * 44; kasten(s, X, Y, breite, 36, a ? TON : '#fff', { rx: 5, 'stroke-width': a ? 2 : 1.2, stroke: a ? TONRAND : C.GRAU }); mitte(s, X + breite / 2, Y + 25, alle || a ? x : '?', { 'font-weight': a ? 700 : 400 }); }); };
  zeile('Vergrösserung', 34, ['2 : 1', '5 : 1', '10 : 1', '20 : 1', '50 : 1'], 114);
  zeile('Verkleinerung', 112, STUFEN.slice(1).map((n) => `1 : ${n}`), 114);
  const a = an.includes('1 : 1'); wort(s, 400, 228, 'natürlich', { 'text-anchor': 'end' }); kasten(s, 414, 204, 114, 36, a ? TON : '#fff', { rx: 5, 'stroke-width': a ? 2 : 1.2, stroke: a ? TONRAND : C.GRAU }); mitte(s, 471, 229, '1 : 1');
});
/** Teil und Zeichnung als Schema (nicht im genauen Verhältnis). */
const schema = (m: Massstab, name = ''): Bild => bild(230, 'Teil und Zeichnung, Schema', (s) => {
  const r = m.z > m.n ? [90, 230] : m.z < m.n ? [230, 90] : [170, 170];
  (['Teil', 'Zeichnung'] as const).forEach((t, i) => {
    const w = r[i], h = w * 0.55, x = 160 + i * 320; kasten(s, x - w / 2, 100 - h / 2, w, h, i ? '#fff' : C.STAHL, i ? {} : { stroke: C.STAHLRAND }); mitte(s, x, 186, t, { 'font-size': 20, 'font-weight': 700 });
    mitte(s, x, 214, i ? String(m.z) : String(m.n), { 'font-size': 20, fill: C.L });
  });
  if (name) mitte(s, 320, 24, name, { 'font-size': 20, 'font-weight': 700 });
});

/** Ansicht (Länge l, Höhe h auf dem Blatt) auf der Zeichenfläche W × H. Was herausragt, ist rot. */
const passt = (W: number, H: number, lg: number, ho: number, t: string): Bild => bild(306, 'Ansicht auf der Zeichenfläche', (s) => {
  const k = Math.min(560 / Math.max(W, lg), 210 / Math.max(H, ho)), x = 40, y = 14, gut = lg <= W, cx = x + (Math.max(W, lg) * k) / 2;
  kasten(s, x, y, W * k, H * k, '#fff', { 'stroke-width': 2.6 }); const yo = y + Math.max(8, (H * k - ho * k) / 2);
  kasten(s, x, yo, lg * k, ho * k, gut ? '#cfe4f7' : '#f6b9b9', { 'fill-opacity': 0.8 });
  if (!gut) line(s, x + W * k, y, x + W * k, y + H * k, { 'stroke-width': 2.6 });
  mitte(s, cx, 262, `Ansicht: ${mm(lg)}`, { fill: gut ? C.L : ROT, 'font-size': 20 }); mitte(s, cx, 292, t, { 'font-size': 20, 'font-weight': 700, fill: gut ? C.M : ROT });
});

/** Lasche mit zwei Löchern, k = Grösse. */
const lasche = (s: S, cx: number, cy: number, k: number) => {
  s.append(el('rect', { x: cx - 60 * k, y: cy - 22 * k, width: 120 * k, height: 44 * k, rx: 22 * k, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  for (const d of [-36, 36]) s.append(el('circle', { cx: cx + d * k, cy, r: 9 * k, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
};
const gemessen = (x: string) => `auf dem Blatt gemessen: ${x}`;

export const MASSSTAB_S: SchrittMap = {
  zg16: (p) => {
    const ja = mText(p.ja), art = mText(p.art), zahl = (t: string) => t.split(' : ').find((x) => x !== '1') ?? '1', nein = p.nein[0] as string, gr = p.art.z > p.art.n ? 1 : p.art.z < p.art.n ? -1 : 0;
    const wort1 = gr > 0 ? 'Vergrösserungsmassstab' : gr < 0 ? 'Verkleinerungsmassstab' : 'natürlicher Massstab';
    return E([
      ['a) Genormt sind nur wenige Stufen. Alle entstehen aus drei Ziffern. Danach suchst du die Antworten ab.', normstufen([], false)],
      ['a) Die drei Ziffern sind 1, 2 und 5. Mal 10 und mal 100 geht es weiter: 10, 20, 50, 100, 200, 500. Eine 3, 4 oder 15 kommt nie vor.', tabelle('Stufen aus 1, 2 und 5', ['mal 1', 'mal 10', 'mal 100'], [['1', '10', '100'], ['2', '20', '200'], ['5', '50', '500']], [60, 260, 460], [0, 1, 2])],
      [`a) Bei ${ja} steht die Zahl ${zahl(ja)}. Sie gehört zu den Stufen. Also ist <b>${ja}</b> genormt. Bei ${nein} steht ${zahl(nein)}. Diese Zahl gibt es dort nicht.`, normstufen([ja])],
      [`b) Lies ${art} als «Zeichnung : Teil». ${gr > 0 ? `Vorne steht die grössere Zahl. Die Zeichnung ist ${p.art.z}-mal so gross wie das Teil` : gr < 0 ? `Hinten steht die grössere Zahl. Das Teil ist ${p.art.n}-mal so gross wie die Zeichnung` : 'Beide Zahlen sind gleich. Zeichnung und Teil sind gleich gross'}.`, schema(p.art)],
      [`b) ${art} ist also ein <b>${wort1}</b>. ${gr ? `Umgekehrt geschrieben, ${p.art.n} : ${p.art.z}, wäre es ein ${gr > 0 ? 'Verkleinerungsmassstab' : 'Vergrösserungsmassstab'}.` : 'Nur bei 1 : 1 misst du auf dem Blatt direkt das wirkliche Mass.'}`, schema(p.art, wort1)],
    ]);
  },
  zg17: (p) => {
    const z = p.L * mWert(p.m), b: Bild = () => massstabBild({ m: p.m, L: p.L, frage: 'blatt' }), gr = p.m.z > 1, b2 = tausche(b, [gemessen('?'), gemessen(mm(z))]);
    return E([
      [gegGes(`wirkliche Länge ${l(`l_W = ${mm(p.L)}`)}, Massstab M = ${mText(p.m)}`, 'Länge auf dem Blatt l_Z'), b],
      [`Der Massstab heisst «Zeichnung : Teil». Bei ${mText(p.m)} ist die Zeichnung ${gr ? `${p.m.z}-mal so gross wie` : `${p.m.n}-mal kleiner als`} das Teil. Das Resultat muss also ${gr ? 'grösser' : 'kleiner'} sein als ${fmt(p.L, 2)}.`, hebe(b, gemessen('?'))],
      [`Als Faktor: M = ${p.m.z} : ${p.m.n} = ${bruch(p.m)}. ${gr ? `Du rechnest also mal ${p.m.z}.` : `Mal 1/${p.m.n} heisst: durch ${p.m.n} teilen.`}`, mitZeilen(b, [`M = ${bruch(p.m)}`])],
      [`Einsetzen: l_Z = ${mm(p.L)} · ${bruch(p.m)}.`, mitZeilen(b, [`l_Z = ${mm(p.L)} · ${bruch(p.m)}`])],
      [`Resultat: <b>l_Z = ${mm(z)}</b>. So lang ziehst du die Linie auf dem Blatt.`, mitZeilen(b2, [`l_Z = ${mm(z)}`], { resultat: true })],
      [`Kontrolle rückwärts: ${mm(z)} ${gr ? `: ${p.m.z}` : `· ${p.m.n}`} = ${mm(p.L)}. Das ist wieder das Teil. An der Masslinie steht trotzdem ${fmt(p.L, 2)}, denn die Masszahl zeigt immer das wirkliche Mass.`, hebe(b2, fmt(p.L, 2))],
    ]);
  },
  zg18: (p) => {
    const L = p.lz / mWert(p.m), gr = p.m.z > 1, b: Bild = () => massstabBild({ m: p.m, L, frage: 'teil' }), b2: Bild = () => massstabBild({ m: p.m, L: +L.toFixed(2) });
    return E([
      [gegGes(`auf dem Blatt gemessen ${l(`l_Z = ${mm(p.lz)}`)}, Massstab M = ${mText(p.m)}`, 'wirkliche Länge l_W'), b],
      [`Du kennst die Zeichnung und suchst das Teil. Bei ${mText(p.m)} ist das Teil ${gr ? `${p.m.z}-mal kleiner als` : `${p.m.n}-mal so gross wie`} die Zeichnung. Das Resultat muss ${gr ? 'kleiner' : 'grösser'} sein als ${fmt(p.lz, 2)}.`, hebe(b, gemessen(mm(p.lz)))],
      ['Umstellen: Aus l_Z = l_W · M wird l_W, wenn du beide Seiten durch M teilst. Also l_W = l_Z : M.', mitZeilen(b, ['l_Z = l_W · M', 'l_W = l_Z : M'])],
      [`Einsetzen: l_W = ${mm(p.lz)} : ${gr ? p.m.z : `(${bruch(p.m)})`}. ${gr ? '' : `Durch 1/${p.m.n} teilen ist gleich viel wie mal ${p.m.n}.`}`, mitZeilen(b, [`l_W = ${mm(p.lz)} ${gr ? `: ${p.m.z}` : `· ${p.m.n}`}`])],
      [`Resultat: <b>l_W = ${mm(L)}</b>. Diese Zahl gehört auch als Masszahl an die Zeichnung.`, mitZeilen(b2, [`l_W = ${mm(L)}`], { resultat: true })],
      [`Kontrolle: ${mm(L)} · ${bruch(p.m)} = ${mm(p.lz)}. Das hast du gemessen. In der Werkstatt misst man aber nie einfach heraus. Ein fehlendes Mass muss auf die Zeichnung.`, hebe(b2, gemessen(mm(p.lz)))],
    ]);
  },
  zg19: (p) => {
    const z = p.L * mWert(p.m), b: Bild = () => massstabBild({ m: p.m, L: p.L, frage: 'blatt' }), ohne = tausche(b, [fmt(p.L, 2), `l_W = ${fmt(p.L, 2)}`], [fmt(p.L, 2), 'Masszahl ?']), mitte1 = tausche(b, [gemessen('?'), gemessen(mm(z))]);
    const halb = tausche(mitte1, [fmt(p.L, 2), `l_W = ${fmt(p.L, 2)}`], [fmt(p.L, 2), 'Masszahl ?']);
    return E([
      [gegGes(`Zapfen ${l(`l_W = ${mm(p.L)}`)}, Massstab M = ${mText(p.m)}`, 'a) Länge auf dem Blatt l_Z, b) Masszahl'), ohne],
      ['Trenne zwei Dinge: a) fragt nach der Linie, die du mit dem Lineal ziehst. b) fragt nach der Zahl, die du an die Masslinie schreibst.', hebe(ohne, gemessen('?'), 'Masszahl ?')],
      [`a) ${mText(p.m)} ist eine Vergrösserung. Die Linie wird ${p.m.z}-mal so lang: l_Z = ${mm(p.L)} · ${p.m.z} = <b>${mm(z)}</b>.`, mitZeilen(halb, [`l_Z = ${mm(p.L)} · ${p.m.z} = ${mm(z)}`], { resultat: true })],
      [`b) Die Werkstatt stellt das Teil her, nicht die Zeichnung. Darum steht dort das wirkliche Fertigmass: <b>${fmt(p.L, 2)}</b>.`, hebe(mitte1, fmt(p.L, 2))],
      [`Kontrolle: Schreibst du ${fmt(z, 2)} an die Masslinie, wird der Zapfen ${p.m.z}-mal zu lang. Der Massstab steckt schon in der gezeichneten Linie. In der Zahl darf er nicht nochmals stecken.`, paar(
        { t: 'falsch', gut: false, z: (s) => { kasten(s, 40, 70, 224, 40); massW(s, 40, 264, 40, fmt(z, 2), 70); mitte(s, 152, 140, mText(p.m)); } }, { t: 'richtig', gut: true, z: (s) => { kasten(s, 40, 70, 224, 40); massW(s, 40, 264, 40, fmt(p.L, 2), 70); mitte(s, 152, 140, mText(p.m)); } }, 156)],
    ]);
  },
  zg20: (p) => {
    const f = FORMATE[p.f as FormatId], W = f.zl!, H = f.zk!, m = LEITER[p.i], g = LEITER[p.i - 1], kl = LEITER[p.i + 1], L = (x: Massstab) => p.L * mWert(x), h = (x: Massstab) => p.H * mWert(x);
    return E([
      [gegGes(`Ansicht ${l(`${mm(p.L)} × ${mm(p.H)}`)}, Zeichenfläche ${p.f} quer ${l(`${W} × ${H} mm`)}`, 'a) grösster passender Massstab, b) Länge auf dem Blatt'), bild(300, 'Zeichenfläche', (s) => { const k = 210 / H; kasten(s, 320 - (W * k) / 2, 50, W * k, 210, '#fff', { 'stroke-width': 2.6 }); massW(s, 320 - (W * k) / 2, 320 + (W * k) / 2, 30, String(W), 50); mitte(s, 320, 162, `${p.f} quer`, { 'font-size': 26, 'font-weight': 700 }); mitte(s, 320, 290, `Höhe ${H} mm`, { fill: C.L }); })],
      [`Schätze zuerst den nötigen Faktor: ${W} : ${fmt(p.L, 0)} = ${fmt(W / p.L, 3)}. M darf höchstens so gross sein. Im Bild siehst du die genormten Stufen als Zahl.`, tabelle('Leiter der Massstäbe', ['Massstab', 'als Zahl', `höchstens ${fmt(W / p.L, 3)}?`], LEITER.slice(Math.max(0, p.i - 2), p.i + 2).map((x) => [mText(x), fmt(mWert(x), 2), mWert(x) * p.L <= W ? 'passt' : 'zu gross']), [24, 200, 360])],
      [`Probiere den nächstgrösseren Massstab ${mText(g)}: ${mm(p.L)} · ${bruch(g)} = ${mm(L(g))}. Das ist mehr als ${W} mm. Die Ansicht ragt aus der Zeichenfläche.`, passt(W, H, L(g), h(g), `${mText(g)}: zu gross`)],
      [`Eine Stufe kleiner: ${mm(p.L)} · ${bruch(m)} = <b>${mm(L(m))}</b>. Das ist weniger als ${W} mm. a) Der grösste Massstab, der passt, ist <b>${mText(m)}</b>.`, passt(W, H, L(m), h(m), `${mText(m)}: passt`)],
      [`Kontrolle der Höhe: ${mm(p.H)} · ${bruch(m)} = ${mm(h(m))}. Das ist weniger als ${H} mm. Die Ansicht passt in beide Richtungen.`, mitZeilen(passt(W, H, L(m), h(m), `${mText(m)}: passt`), [`Höhe ${mm(h(m))} < ${H} mm`])],
      ...(kl ? [[`Auch ${mText(kl)} würde passen, mit ${mm(L(kl))}. Dann wird die Ansicht aber unnötig klein, und Details sind mühsam. Darum nimmst du den grössten passenden Massstab.`, passt(W, H, L(kl), h(kl), `${mText(kl)}: unnötig klein`)] as [string, Bild]] : []),
    ]);
  },
  zg21: () => E([
    ['Stell dir das gleiche Teil zweimal vor: einmal riesig gezeichnet, einmal winzig. Was brauchst du jeweils mehr?', bild(200, 'Gleiches Teil, verschiedener Massstab', (s) => { lasche(s, 220, 95, 2.4); lasche(s, 520, 95, 0.45); wort(s, 220, 186, 'gross', { 'text-anchor': 'middle' }); wort(s, 520, 186, 'klein', { 'text-anchor': 'middle' }); })],
    ['a) Zu gross: Die Zeichnung braucht ein grosses Blatt. Drucken und Kopieren wird teurer. Folge: <b>höhere Papier- und Reprokosten</b>.', bild(260, 'Zu grosser Massstab', (s) => { kasten(s, 40, 12, 560, 236, '#fff', { stroke: TONRAND, 'stroke-width': 4 }); lasche(s, 320, 146, 3.8); txt(s, 56, 40, 'grosses Blatt nötig', { 'font-size': 19, 'font-weight': 700 }); })],
    ['b) Zu klein: Kleine Formen laufen fast zusammen. Du zeichnest sie mühsam oder musst sie zusätzlich vergrössert herauszeichnen. Folge: <b>mehr Zeitaufwand für Kleinarbeit</b>.', bild(230, 'Zu kleiner Massstab mit Einzelheit', (s) => {
      kasten(s, 30, 30, 200, 142); lasche(s, 130, 100, 0.6); s.append(el('circle', { cx: 151.6, cy: 100, r: 14, fill: 'none', stroke: C.INK, 'stroke-width': 1.2 })); txt(s, 168, 86, 'Z', { 'font-size': 20 });
      s.append(el('circle', { cx: 440, cy: 116, r: 84, fill: '#fff', stroke: C.INK, 'stroke-width': 1.2 })); s.append(el('circle', { cx: 440, cy: 116, r: 40, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 })); mitte(s, 440, 24, 'Z (5 : 1)', { 'font-size': 20, 'font-weight': 700 }); wort(s, 130, 202, 'kleines Blatt', { 'text-anchor': 'middle' });
    })],
    ['Verwechsle die Folgen nicht: Mehr Papier gehört zu «zu gross», mehr Kleinarbeit gehört zu «zu klein».', tabelle('Folgen', ['Massstab', 'Folge'], [['zu gross', 'mehr Papier- und Reprokosten'], ['zu klein', 'mehr Kleinarbeit']], [24, 200], [0, 1], 48)],
    ['Was sich nie ändert: Die Masszahl ist immer das wirkliche Mass. Auch die Schrift bleibt mindestens 3,5 mm hoch. Diese Antworten sind darum falsch.', bild(210, 'Gleiche Masszahl', (s) => { kasten(s, 40, 80, 300, 60); massW(s, 40, 340, 46, '60', 80); kasten(s, 440, 95, 120, 24); massW(s, 440, 560, 61, '60', 95); wort(s, 190, 180, 'grosser Massstab', { 'text-anchor': 'middle' }); wort(s, 500, 180, 'kleiner Massstab', { 'text-anchor': 'middle' }); })],
  ]),
};
