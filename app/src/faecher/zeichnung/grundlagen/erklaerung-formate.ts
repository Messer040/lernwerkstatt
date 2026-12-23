// Bild-Erklärung Karte «Formate und Schriftfeld»: zg7–zg15.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, line, txt } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, type Bild } from '../../../core/schritte';
import { l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { SF_LAYOUT, blattBild, formatTafel, formatTeilung, schriftfeldBild } from './bilder';
import { FELDER, FORMATE, SCHRIFTFELD_BREITE } from './daten';
import { F, ROT, TON, TONRAND, bild, feld, gitter, kasten, massS, massW, mitte, paar, rand, stapel, tabelle, wort, zweiHaelften, type S } from './erklaerung-bilder';

const N = (x: number) => String(x);
/** Leeres oder bemasstes Blatt A n hoch. */
const blattHoch = (n: number, k: string, lg: string, gelb = false): Bild => bild(390, `Blatt A${n}`, (s) => {
  const h = 300, w = h / Math.SQRT2, x = 230, y = 66; kasten(s, x, y, w, h, gelb ? TON : '#fff'); mitte(s, x + w / 2, y + h / 2 + 14, `A${n}`, { 'font-size': 40, 'font-weight': 700 });
  massW(s, x, x + w, 34, k, y); massS(s, y, y + h, x - 34, lg, x);
});
/** Eine Stufe grösser: aus A n+1 wird A n. */
const stufe = (n: number): [string, Bild] => {
  const kl = F(n + 1), g = F(n), dop = 2 * kl.k;
  return [`Zwei Blätter A${n + 1} nebeneinander geben A${n}. Die lange Seite ${kl.l} wird zur kurzen Seite. Die neue lange Seite ist 2 · ${kl.k} = ${dop}${dop === g.l ? '' : `, genormt ${g.l}`}. Also A${n} = ${l(`${g.k} × ${g.l} mm`)}.`,
    zweiHaelften(n, { k: N(g.k), l: N(g.l), halb: N(kl.k) })];
};

/** Blatt mit Schriftfeld, quer oder hoch. */
const lage = (n: number, quer: boolean) => (s: S) => {
  const w = quer ? 212 : 150, h = quer ? 150 : 212, x = 152 - w / 2, y = 6 + (212 - h) / 2, sw = quer && n < 4 ? (n === 3 ? 92 : 60) : 128, sh = 24;
  kasten(s, x, y, w, h, '#f3f5f7', { stroke: C.GRAU, 'stroke-width': 1.2 }); kasten(s, x + 10, y + 7, w - 16, h - 14, '#fff'); kasten(s, x + w - 6 - sw, y + h - 7 - sh, sw, sh, TON);
  mitte(s, 152, y + h / 2, `A${n}`, { 'font-size': 26, 'font-weight': 700 });
};
/** Randelemente im grossen Blatt. gelb = Schriftfeld. */
const lageGross = (n: number, was: 'sf' | 'rand' | 'lesen'): Bild => bild(300, `A${n} quer mit Schriftfeld`, (s) => {
  const x = 130, y = 14, w = 380, h = 268, zx = x + 20, zy = y + 12, zw = w - 32, zh = h - 24, sw = 150, sh = 46;
  kasten(s, x, y, w, h, '#f3f5f7', { stroke: C.GRAU, 'stroke-width': 1.2 }); kasten(s, zx, zy, zw, zh, '#fff', { 'stroke-width': 2.6 });
  kasten(s, zx + zw - sw, zy + zh - sh, sw, sh, TON); mitte(s, zx + zw - sw / 2, zy + zh - sh / 2 + 6, 'Schriftfeld', { 'font-weight': 700 });
  mitte(s, zx + zw / 2, zy + 60, 'Zeichenfläche', { fill: C.GRAU });
  if (was === 'rand') { const f = { fill: ROT, 'font-size': 18 }; for (const [a, b] of [[zx + 60, zy + zh - 18], [zx + zw - 60, zy + 26]]) mitte(s, a, b, 'nicht hier', f); }
  if (was === 'lesen') { txt(s, 526, 268, '← von hier', { 'font-size': 18, fill: C.L }); mitte(s, 320, 158, 'Leserichtung wie im Schriftfeld', { fill: C.L, 'font-weight': 700 }); }
});

/** A0 geteilt bis A n; Teilungen nummeriert. */
const teilung = (n: number, name = false): Bild => bild(408, `A0 bis A${n} geteilt`, (s) => {
  const x0 = 60, y0 = 14, k = 520 / FORMATE.A0.l; kasten(s, x0, y0, FORMATE.A0.l * k, FORMATE.A0.k * k);
  formatTeilung().slice(0, n).forEach((t, i) => {
    const an = i === n - 1; kasten(s, x0 + t.x * k, y0 + t.y * k, t.w * k, t.h * k, an ? TON : '#fff', { 'stroke-width': 1.6 });
    const g = [40, 34, 28, 24, 20, 17][i]; mitte(s, x0 + (t.x + t.w / 2) * k, y0 + (t.y + t.h / 2) * k + g * 0.36, an && !name ? '?' : `A${i + 1}`, { 'font-size': g, 'font-weight': 700, ...(an && !name ? { fill: C.L } : {}) });
  });
  wort(s, 320, 402, `${n} ${n === 1 ? 'Teilung' : 'Teilungen'} ab A0`, { 'text-anchor': 'middle' });
});
const rechteck = (w: number, h: number, t: string, u: string) => (s: S) => {
  const x = 152 - w / 2, y = 14; kasten(s, x, y, w, h); kasten(s, x, y, w / 2, h, TON, { 'stroke-width': 1.4 }); mitte(s, x + w / 4, y + h / 2 + 6, t); mitte(s, 152, y + h + 30, u);
};

/** Rand im Blattbild gelb, mit den erlaubten Zeichen. */
const randZeigen = (f: 'A3' | 'A4', was?: string): Bild => dazu(() => blattBild({ f, masse: true }), (s) => {
  const q = f === 'A3', G = FORMATE[f], B = (q ? G.l : G.k) * 1.25, H = (q ? G.k : G.l) * 1.25, x = 70, y = 58, a = x + 25, b = y + 12.5, w = (q ? G.zl! : G.zk!) * 1.25, h = (q ? G.zk! : G.zl!) * 1.25;
  s.append(el('path', { d: `M${x},${y} H${x + B} V${y + H} H${x} Z M${a},${b} V${b + h} H${a + w} V${b} Z`, fill: '#ffe98a', style: 'mix-blend-mode:multiply' }));
  const L = (x1: number, y1: number, x2: number, y2: number, d = 3) => line(s, x1, y1, x2, y2, { 'stroke-width': d });
  if (was === 'Mittenmarkierungen') { L(x + B / 2, y, x + B / 2, b + 6); L(x + B / 2, y + H, x + B / 2, b + h - 6); L(x, y + H / 2, a + 6, y + H / 2); L(x + B, y + H / 2, a + w - 6, y + H / 2); }
  if (was === 'Feldeinteilungen') for (let i = 1; i < 6; i++) { L(a + (w * i) / 6, y + 2, a + (w * i) / 6, b, 1.5); L(a + (w * i) / 6, b + h, a + (w * i) / 6, y + H - 1, 1.5); if (i < 4) { L(x + 12, b + (h * i) / 4, a, b + (h * i) / 4, 1.5); L(a + w, b + (h * i) / 4, x + B, b + (h * i) / 4, 1.5); } }
  if (was === 'Schneide-Kennzeichen') for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + B, y, -1, 1], [x, y + H, 1, -1], [x + B, y + H, -1, -1]]) s.append(el('path', { d: `M${cx},${cy} h${11 * dx} v${4 * dy} h${-7 * dx} v${7 * dy} h${-4 * dx} Z`, fill: C.INK }));
  if (was) { mitte(s, x + B / 2, y + H / 2 - 10, was, { 'font-weight': 700, 'font-size': 20 }); mitte(s, x + B / 2, y + H / 2 + 16, 'im gelben Rand', { fill: C.GRAU }); }
});

// ---------- Schriftfeld ----------
const ZH = 46, K = 612 / 180;
const zelle = (b: Bild, nr: number): Bild => { const f = SF_LAYOUT.find((q) => q.nr === nr)!; return feld(b, [14 + f.x * K, 40 + f.z * ZH, f.w * K, (f.zh ?? 1) * ZH]); };
const inhalt = (nr: number) => SF_LAYOUT.find((q) => q.nr === nr)!.inhalt;
const name = (nr: number) => ({ 1: 'Eigentümer', 2: 'Titel', 3: 'Zusätzlicher Titel', 4: 'Sachnummer', 5: 'Änderungsindex', 6: 'Ausgabedatum', 7: 'Sprachenzeichen', 8: 'Blatt-Nummer', 9: 'Dokumentenart', 10: 'Dokumentenstatus', 11: 'Verantwortliche Abteilung', 12: 'Technische Referenz', 13: 'Zeichnungs-Ersteller', 14: 'Genehmigende Person', 15: 'Klassifikation' } as Record<number, string>)[nr];
/** Woran man ein Feld erkennt; nah = naheliegende Verwechslung. */
const SF: Record<number, { art: string; sagt: string; nah: number; gegen: string }> = {
  1: { art: 'der Name einer Firma', sagt: 'Der Firma gehört die Zeichnung', nah: 11, gegen: 'nennt nur eine Abteilung in der Firma' },
  2: { art: 'der Name des Teils, gross geschrieben', sagt: 'So heisst die Zeichnung', nah: 3, gegen: 'ergänzt den Titel nur' },
  4: { art: 'eine lange Nummer mit Buchstaben', sagt: 'Sie kennzeichnet genau diese Zeichnung', nah: 5, gegen: 'ist nur ein Buchstabe für den Änderungsstand' },
  6: { art: 'ein Datum', sagt: 'An diesem Tag wurde die Zeichnung ausgegeben', nah: 8, gegen: 'zählt Blätter und ist kein Datum' },
  7: { art: 'ein Kürzel aus zwei kleinen Buchstaben', sagt: 'de heisst deutsch', nah: 5, gegen: 'ist ein einzelner Buchstabe und zählt Änderungen' },
  8: { art: 'zwei Zahlen mit Schrägstrich', sagt: 'Das ist Blatt 1 von 2', nah: 5, gegen: 'ist ein Buchstabe und zählt Änderungen, nicht Blätter' },
  9: { art: 'ein Wort für die Sorte der Zeichnung', sagt: 'Es sagt, was für ein Dokument das ist', nah: 2, gegen: 'nennt das Teil, nicht die Sorte des Dokuments' },
  10: { art: 'ein Zustand', sagt: 'Er sagt, ob man die Zeichnung schon benutzen darf', nah: 9, gegen: 'nennt die Sorte, nicht den Zustand' },
  13: { art: 'der Name einer Person', sagt: 'Diese Person hat die Zeichnung erstellt. Das Feld steht hier links', nah: 14, gegen: 'ist auch ein Name. Diese Person prüft und gibt frei. Im Beispiel steht sie rechts daneben' },
  14: { art: 'der Name einer Person', sagt: 'Diese Person gibt die Zeichnung frei', nah: 13, gegen: 'ist auch ein Name. Diese Person hat gezeichnet. Im Beispiel steht sie links daneben' },
};
const pflicht = (nr: number) => FELDER.find((f) => f.nr === nr)!.pflicht;
const PFLICHT: Bild = tabelle('Datenfelder im Schriftfeld', ['erforderlich', 'freiwillig'], [
  ['Eigentümer', 'Zusätzlicher Titel'], ['Titel', 'Änderungsindex'], ['Sachnummer', 'Sprachenzeichen'], ['Ausgabedatum', 'Blatt-Nummer'], ['Dokumentenart', 'Dokumentenstatus'], ['Zeichnungs-Ersteller', 'Abteilung, Referenz'], ['Genehmigende Person', 'Klassifikation']], [24, 330], [], 34);
const PREIHE = [1, 2, 4, 6, 9, 13, 14];
const pflichtAn = (nr: number): Bild => feld(PFLICHT, [14, 45 + PREIHE.indexOf(nr) * 34, 290, 32]);
/** Text in Kästchen, ein Zeichen pro Kästchen, Grenze bei max. */
const zeichen = (titel: string, n: number, max: number): Bild => bild(150, titel, (s) => {
  const b = Math.min(20, 610 / Math.max(n, max)), x = 14; txt(s, x, 30, titel, { 'font-weight': 700, 'font-size': 19 });
  for (let i = 0; i < Math.max(n, max); i++) kasten(s, x + i * b, 58, b, 30, i >= n ? '#fff' : i < max ? '#cfe4f7' : '#f6b9b9', { 'stroke-width': 1 });
  line(s, x + max * b, 46, x + max * b, 102, { stroke: ROT, 'stroke-width': 3 }); mitte(s, x + max * b, 126, `höchstens ${max}`, { fill: ROT, 'font-weight': 700 }); mitte(s, x + (Math.min(n, max) * b) / 2 - 20, 126, `${n} Zeichen`, { fill: C.L });
});

export const FORMATE_S: SchrittMap = {
  zg7: (p) => {
    const f = F(p.n), v = fmt(f.l / f.k, 3), anker: [string, Bild] = [`Merke dir ein einziges Blatt sicher: A4 = ${l('210 × 297 mm')}. Alle anderen Formate leitest du davon ab.`, blattHoch(4, '210', '297')];
    const weg: [string, Bild][] = p.n < 4 ? [anker, ...[3, 2, 1, 0].filter((x) => x >= p.n).map(stufe)]
      : p.n === 4 ? [anker, [`Woher kommt das? A3 misst 297 × 420. Halbiere die lange Seite: 420 : 2 = 210. Die kurze Seite 297 wird zur langen Seite von A4.`, zweiHaelften(3, { k: '297', l: '420', halb: '210' })]]
        : [anker, ['A5 ist die Hälfte von A4. Halbiere die lange Seite: 297 : 2 = 148,5. Genormt ist die abgerundete Zahl 148. Die kurze Seite 210 wird zur langen Seite.', zweiHaelften(4, { k: '210', l: '297', halb: '148' })]];
    return E([
      [gegGes(`Format A${p.n}, beschnittenes Blatt`, 'kurze Seite und lange Seite in mm'), blattHoch(p.n, 'a) ?', 'b) ?')],
      ...weg,
      [`Resultat: a) kurze Seite <b>${f.k} mm</b>, b) lange Seite <b>${f.l} mm</b>.`, blattHoch(p.n, N(f.k), N(f.l), true)],
      [`Kontrolle: Lang durch kurz muss √2 ≈ 1,414 geben. ${f.l} : ${f.k} = ${v}.${v === '1,414' ? '' : ' Die kleine Abweichung kommt vom Runden auf ganze Millimeter.'}`, stapel([p.n, p.n + 1].filter((x) => x < 7), { an: p.n, masse: [p.n] })],
    ]);
  },
  zg8: (p) => {
    const B = F(p.b), Z = F(p.z), nb = p.b === 0 ? 1 : p.b - 1, nz = p.z === 4 ? 3 : p.z + 1, d = p.b - 4, zb = 2 ** Math.abs(d);
    const er = Z.k - Z.zk!, el2 = Z.l - Z.zl!;
    return E([
      [`a) Ein Blatt misst ${B.k} × ${B.l} mm. Vergleiche es mit dem Blatt, das du sicher kennst: A4 = 210 × 297. Ist es grösser oder kleiner?`, p.b === 4 ? stapel([4, 5], { frage: 4, masse: [4] }) : stapel([p.b, 4], { frage: p.b, masse: [p.b, 4] })],
      [d === 0 ? `a) Beide Seiten stimmen genau mit A4 überein. Das Blatt ist also <b>A4</b>.`
        : `a) Das Blatt hat ${d < 0 ? `die ${zb}-fache Fläche von A4. ${d === -1 ? 'Das ist 1' : `Das sind ${-d}`}` : `1/${zb} der Fläche von A4. ${d === 1 ? 'Das ist 1' : `Das sind ${d}`}`} ${Math.abs(d) === 1 ? 'Stufe' : 'Stufen'} ${d < 0 ? 'nach oben, die Nummer wird kleiner' : 'nach unten, die Nummer wird grösser'}: <b>A${p.b}</b>.`, stapel(d === 0 ? [4, 5] : [p.b, 4], { an: p.b, masse: [p.b] })],
      [`Nicht verwechseln: A${nb} hat mit A${p.b} eine Zahl gemeinsam, nämlich ${nb < p.b ? B.l : B.k}. Bei A${nb} ist das die ${nb < p.b ? 'kurze' : 'lange'} Seite. Schau darum immer beide Zahlen an.`, stapel([p.b, nb], { an: p.b, masse: [Math.min(p.b, nb), Math.max(p.b, nb)] })],
      [`b) ${Z.zk} × ${Z.zl} mm ist nur die Fläche innerhalb des Rahmens. Das Blatt ist rundum etwas grösser. Rechne den Rand dazu: 20 mm in der einen Richtung, 30 mm in der anderen.`, rand(p.z)],
      [`b) ${Z.zk} + ${er} = ${Z.k} und ${Z.zl} + ${el2} = ${Z.l}. Ein Blatt ${Z.k} × ${Z.l} mm ist <b>A${p.z}</b>.`, rand(p.z, { blatt: true, an: true, name: `A${p.z}` })],
      [`Kontrolle: Die Zeichenfläche von A${nz} misst ${F(nz).zk} × ${F(nz).zl} mm. Das passt nicht zu ${Z.zk} × ${Z.zl} mm.`, tabelle('Zeichenflächen', ['Format', 'Blatt', 'Zeichenfläche'], [0, 1, 2, 3, 4].map((i) => [`A${i}`, `${F(i).k} × ${F(i).l}`, `${F(i).zk} × ${F(i).zl}`]), [24, 170, 400], [p.z])],
    ]);
  },
  zg9: (p) => {
    const st = p.m - p.n, z = 2 ** st, fl = 1 / 2 ** p.m, W = F(p.m), ex = Math.abs(+fl.toFixed(4) - fl) < 1e-9;
    return E([
      [gegGes(`grosses Blatt A${p.n}, kleine Blätter A${p.m}, A0 = 1 m²`, `a) Anzahl N, b) Fläche von A${p.m}`), gitter(p.n, 0)],
      [`a) Ein Schnitt halbiert das Blatt. Aus A${p.n} werden 2 Blätter A${p.n + 1}. Das ist eine Stufe.`, gitter(p.n, 1, { an: 1, text: `1 Stufe: 2 Blätter A${p.n + 1}` })],
      [`a) Jetzt halbierst du beide Teile. Es gibt 2 · 2 = 4 Blätter A${p.n + 2}. Jede Stufe verdoppelt die Anzahl. Sie zählt nicht einfach 2 dazu.`, gitter(p.n, 2, { an: 1, text: `2 Stufen: 4 Blätter A${p.n + 2}` })],
      [`a) Von A${p.n} bis A${p.m} sind es ${p.m} − ${p.n} = ${st} Stufen. N = 2^${st} = ${Array(st).fill('2').join(' · ')} = <b>${z} Blätter</b>.`, gitter(p.n, st, { an: z, text: `${st} Stufen: ${z} Blätter A${p.m}` })],
      [`b) A0 hat 1 m². Bis A${p.m} halbierst du ${p.m}-mal, also teilst du durch 2^${p.m} = ${2 ** p.m}. A = 1 m² : ${2 ** p.m} ${ex ? '=' : '≈'} <b>${fmt(fl, 4)} m²</b>.`, gitter(0, p.m, { an: 1, text: `A0 = 1 m², gelb: 1/${2 ** p.m} davon` })],
      [`Kontrolle mit den Seiten: ${W.k / 1000} m · ${W.l / 1000} m = ${fmt((W.k * W.l) / 1e6, 4)} m². Das passt zu ${fmt(fl, 4)} m².`.replace(/(\d)\.(\d)/g, '$1,$2'), blattHoch(p.m, N(W.k), N(W.l), true)],
    ]);
  },
  zg10: (p) => E([
    [`Achte auf zwei Dinge: Wie gross ist das Blatt, und wie liegt es? A4 ist ein Sonderfall. A${p.f} gehört zu den grossen Formaten.`, paar({ t: 'quer', z: lage(p.f, true) }, { t: 'hoch', z: lage(p.f, false) }, 226)],
    [`a) A0 bis A3 legt man immer mit der langen Seite waagrecht. A${p.f} liegt also <b>nur im Querformat</b>.`, paar({ t: `A${p.f} quer`, gut: true, z: lage(p.f, true) }, { t: `A${p.f} hoch`, gut: false, z: lage(p.f, false) }, 226)],
    ['b) A4 ist klein genug für beides. Es darf <b>im Quer- oder Hochformat</b> liegen. «Nur im Querformat» gilt für A0 bis A3, nicht für A4.', paar({ t: 'A4 quer', gut: true, z: lage(4, true) }, { t: 'A4 hoch', gut: true, z: lage(4, false) }, 226)],
    [`c) Das Schriftfeld steht <b>rechts unten in der Zeichenfläche</b>. So sieht man es auch bei der gefalteten Zeichnung. Es sitzt innerhalb des breiten Rahmens, nicht auf dem Blattrand.`, lageGross(p.f, 'rand')],
    ['Kontrolle: Dreh das Blatt so, dass du das Schriftfeld normal lesen kannst. Liegt es dann rechts unten? Dann liegt die ganze Zeichnung richtig.', lageGross(p.f, 'lesen')],
  ]),
  zg11: (p) => {
    const q = p.f === 'A3', G = F(q ? 3 : 4), bw = q ? G.l : G.k, bh = q ? G.k : G.l, zw = q ? G.zl! : G.zk!, zh = q ? G.zk! : G.zl!, b: Bild = () => blattBild({ f: p.f, masse: true });
    return E([
      [gegGes(`Blatt ${l(`${bw} × ${bh} mm`)}, Zeichenfläche ${l(`${zw} × ${zh} mm`)}`, 'Rand in der Breite, Rand in der Höhe, was im Rand stehen darf'), b],
      ['Der gelbe Streifen ist der Rand. Er liegt zwischen dem Blatt (aussen, dünn) und der Zeichenfläche (breiter Rahmen). Du ziehst also innen von aussen ab.', randZeigen(p.f)],
      [`a) In der Breite stehen die Masse oben und unten: ${bw} mm − ${zw} mm = <b>${bw - zw} mm</b>. Das ist links und rechts zusammen.`, hebe(b, N(bw), N(zw))],
      [`b) In der Höhe stehen die Masse links und rechts: ${bh} mm − ${zh} mm = <b>${bh - zh} mm</b>. Das ist oben und unten zusammen.`, hebe(b, N(bh), N(zh))],
      [`c) In den Rand kommen nur Hilfen für das Blatt selbst: <b>${p.rand}</b>. Das Schriftfeld gehört in die Zeichenfläche. Auch Ansichten und Masslinien stehen dort.`, randZeigen(p.f, p.rand)],
      [`Kontrolle rückwärts: ${zw} + ${bw - zw} = ${bw} und ${zh} + ${bh - zh} = ${bh}. Das sind wieder die Blattmasse von ${p.f}.`, hebe(b, N(bw), N(bh))],
    ]);
  },
  zg12: (p) => E([
    ['Das ganze Blatt ist A0. Jede Teilung macht aus einem Blatt zwei gleiche Hälften. Zähle, wie oft geteilt wurde, bis das Feld mit «?» entsteht.', () => formatTafel({ frage: `A${p.f}` as 'A1' })],
    [`a) Nach ${p.f === 1 ? 'der 1. Teilung' : `${p.f} Teilungen`} ab A0 bist du beim gelben Feld. Die Nummer des Formats zählt genau diese Teilungen.`, teilung(p.f)],
    [`a) ${p.f} ${p.f === 1 ? 'Teilung' : 'Teilungen'}, also <b>A${p.f}</b>. Grössere Nummer heisst kleineres Blatt. A${p.f - 1} wäre das doppelt so grosse Feld.`, teilung(p.f, true)],
    ['b) Schau auf die Schnitte: Man muss die <b>lange Seite halbieren</b>. Halbierst du die kurze Seite, entsteht ein langer schmaler Streifen. Das ist kein A-Format.', paar(
      { t: 'lange Seite', gut: true, z: (s) => { kasten(s, 40, 10, 224, 158); kasten(s, 40, 10, 112, 158, TON); } }, { t: 'kurze Seite', gut: false, z: (s) => { kasten(s, 40, 10, 224, 158); kasten(s, 40, 10, 224, 79, TON); } }, 184)],
    ['c) Die Hälfte muss wieder gleich geformt sein. Rechne: Blatt 1 : 1,414. Die Hälfte hat die Seiten 0,707 und 1. 1 : 0,707 ≈ 1,414. Es bleibt also bei <b>1 : √2</b>.', paar(
      { t: '1 : 1,414', gut: true, z: rechteck(212, 150, 'Hälfte', 'gleiche Form') }, { t: '1 : 2', gut: false, z: rechteck(256, 128, 'Hälfte', 'Hälfte wird ein Quadrat') }, 200)],
  ]),
  zg13: (p) => {
    const b: Bild = () => blattBild({ f: 'A4', masse: true }), schule = (an: boolean): Bild => bild(190, 'Schriftfeld mit Massstab (Schema)', (s) => {
      kasten(s, 14, 20, 612, 150, '#fff', { 'stroke-width': 2.6 }); line(s, 14, 95, 626, 95); line(s, 220, 20, 220, 170); line(s, 440, 20, 440, 170);
      [['Eigentümer', 117, 64], ['Titel', 330, 64], ['Sachnummer', 533, 64], ['Ersteller', 117, 139], ['Massstab 1 : 2', 330, 139], ['Datum', 533, 139]].forEach(([t, x, y]) => mitte(s, +x, +y, an || !String(t).startsWith('Mass') ? String(t) : '?', String(t).startsWith('Mass') ? { 'font-weight': 700, 'font-size': 20, fill: an ? C.INK : C.L } : { fill: C.GRAU }));
      if (an) s.append(el('rect', { x: 220, y: 95, width: 220, height: 75, fill: 'none', stroke: TONRAND, 'stroke-width': 4 }));
    });
    return E([
      [gegGes('Schriftfeld einer Zeichnung', 'a) Breite, b) Ort des Massstabs, c) erforderliches Feld'), schule(false)],
      ['a) Denk an ein Blatt A4 im Hochformat. Das Schriftfeld füllt unten die ganze Breite der Zeichenfläche. Ein A4-Blatt ist 210 mm breit, der Rand braucht 30 mm.', hebe(b, '210', '180')],
      [`a) 210 mm − 30 mm = <b>${SCHRIFTFELD_BREITE} mm</b>. Diese Breite gilt auch auf grösseren Blättern. 210 mm wäre die Breite des Blattes, nicht des Schriftfeldes.`, () => schriftfeldBild()],
      ['b) Wer die Zeichnung liest, sucht den Massstab an einem festen Ort. Im Schulvordruck steht er <b>in einem Feld im Schriftfeld</b>. Auf der Zeichenfläche steht nur ein abweichender Massstab, zum Beispiel bei der Einzelheit Z (5 : 1).', schule(true)],
      [`c) Ohne ein erforderliches Feld ist die Zeichnung unvollständig. Erforderlich ist hier <b>${name(p.ja)}</b>.`, pflichtAn(p.ja)],
      [`c) «${name(p.nein[0])}», «${name(p.nein[1])}» und «${name(p.nein[2])}» sind freiwillig. Die Zeichnung ist auch ohne sie eindeutig.`, zelle(() => schriftfeldBild(), p.ja)],
    ]);
  },
  zg14: (p) => {
    const q = SF[p.nr], b: Bild = () => schriftfeldBild({ hervor: p.nr });
    return E([
      ['Lies zuerst nur den Inhalt im orangen Rahmen. Ist es eine Firma, eine Person, ein Datum, eine Nummer oder ein Wort?', b],
      [`Im Rahmen steht «${inhalt(p.nr)}». Das ist ${q.art}. ${q.sagt}.`, bild(150, 'Inhalt des Feldes', (s) => { kasten(s, 90, 26, 460, 98, '#fdf1dc', { stroke: '#e8a33a', 'stroke-width': 4, rx: 6 }); mitte(s, 320, 88, inhalt(p.nr), { 'font-size': 38, 'font-weight': 700 }); })],
      [`Das Feld heisst also <b>${name(p.nr)}</b>. Es ist ${pflicht(p.nr) ? 'erforderlich und darf nicht leer sein' : 'freiwillig'}.`, bild(190, 'Name des Feldes', (s) => { kasten(s, 90, 20, 460, 98, '#fdf1dc', { stroke: '#e8a33a', 'stroke-width': 4, rx: 6 }); mitte(s, 320, 82, inhalt(p.nr), { 'font-size': 38 }); mitte(s, 320, 160, name(p.nr), { 'font-size': 28, 'font-weight': 700, fill: C.L }); })],
      [`Verwechsle es nicht mit «${name(q.nah)}» (gelb). Dort steht «${inhalt(q.nah)}». Dieses Feld ${q.gegen}.`, zelle(b, q.nah)],
    ]);
  },
  zg15: (p) => {
    const t = p.f.t as string, titel = t.includes('Titel'), sach = t.includes('Sachnummer'), leer = t.includes('Genehmigende') ? 14 : 6, nr = titel ? 2 : sach ? 4 : leer;
    const falsch: Bild = titel ? zeichen('Titel', 32, 25) : sach ? zeichen('Sachnummer', 20, 16) : zelle(() => schriftfeldBild({ leer }), leer);
    const ok = (n: number): Bild => bild(22 + 4 * 44, 'Angaben prüfen', (s) => [...p.ok.map((x: { t: string }) => x.t), t].forEach((x, i) => { kasten(s, 12, 12 + i * 44, 616, 38, i === 3 && n > 3 ? TON : '#fff', { rx: 6, 'stroke-width': 1.2 }); txt(s, 56, 37 + i * 44, x, { 'font-size': 19 }); mitte(s, 34, 38 + i * 44, n <= i ? '?' : i < 3 ? '✓' : '✗', { 'font-size': 20, 'font-weight': 700, fill: n <= i ? C.L : i < 3 ? C.M : ROT }); }));
    return E([
      ['Prüfe jede Angabe mit zwei Fragen: Ist ein erforderliches Feld leer? Ist ein Text zu lang?', tabelle('Zwei Regeln', ['Feld', 'darf leer sein?', 'höchstens'], [['Titel', 'nein', '25 Zeichen'], ['Zusätzlicher Titel', 'ja', '25 Zeichen'], ['Sachnummer', 'nein', '16 Zeichen'], ['Ausgabedatum', 'nein', '10 Zeichen'], ['Genehmigende Person', 'nein', '20 Zeichen'], ['Klassifikation', 'ja', 'nicht festgelegt']], [24, 260, 440])],
      [`Diese drei Angaben sind in Ordnung. ${p.ok.map((x: { warum: string }) => x.warum.replace(' Das ist richtig.', '')).join(' ')}`, ok(3)],
      [`Es bleibt eine Angabe: <b>${t}</b> ${p.f.warum}`, falsch],
      [titel || sach ? `Zähle nach: ${titel ? '32 − 25 = 7' : '20 − 16 = 4'} Zeichen sind zu viel. ${titel ? 'Kürze den Titel. Der Rest passt in das Feld «Zusätzlicher Titel».' : 'Kürze die Sachnummer. Sonst hat sie keinen Platz im Feld.'}`
        : leer === 14 ? 'Ohne diesen Namen weiss niemand, wer die Zeichnung geprüft und freigegeben hat. Trag darum die Person ein.' : 'Ohne Datum weiss niemand, welche Ausgabe der Zeichnung gilt. Trag darum das Datum ein.',
      titel ? zeichen('Titel gekürzt', 25, 25) : sach ? zeichen('Sachnummer gekürzt', 16, 16) : zelle(() => schriftfeldBild(), leer)],
      [`Achtung: Leer ist nicht immer falsch. «${name(nr)}» ist erforderlich. Der zusätzliche Titel oder die Klassifikation dürfen dagegen leer bleiben.`, pflichtAn(nr)],
    ]);
  },
};
