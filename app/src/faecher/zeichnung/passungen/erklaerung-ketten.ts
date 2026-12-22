// Bild-Erklärung Passungen, Karte «Allgemeintoleranz und Massketten» (pa18–pa21, pa27, pa28, pa33).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, blatt, el, txt } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { teilung } from '../bemassung/bilder';
import { EBEN, LAUF, RECHTW } from './aufgaben';
import * as B from './bilder';
import { plan, vz, zelle } from './erklaerung-bilder';
import { bildVon, fx } from './erklaerung-begriffe';

// Allgemeintoleranzen wie in aufgaben.ts (ISO 2768-1): Bereich bis …, dann f, m, c
type Kl = 'f' | 'm' | 'c' | 'v';
const AT: [number, string, number, number, number][] = [
  [3, 'über 0,5 bis 3', 0.05, 0.1, 0.2], [6, 'über 3 bis 6', 0.05, 0.1, 0.3], [30, 'über 6 bis 30', 0.1, 0.2, 0.5],
  [120, 'über 30 bis 120', 0.15, 0.3, 0.8], [400, 'über 120 bis 400', 0.2, 0.5, 1.2], [1000, 'über 400 bis 1000', 0.3, 0.8, 2],
];
const zeile = (n: number) => AT.findIndex((r) => n <= r[0]);
const at = (n: number, k: Kl) => AT[zeile(n)][({ f: 2, m: 3, c: 4, v: 4 } as const)[k]] as number;

/** Toleranzen als Balken vergleichen. */
const balken = (titel: string, z: [string, number, string][]): Bild => () => {
  const s = blatt(60 + z.length * 74, titel), max = Math.max(...z.map((r) => r[1]));
  txt(s, 20, 28, titel, { 'font-size': 20, 'font-weight': 700 });
  z.forEach(([t, v, w], i) => {
    const y = 50 + i * 74;
    txt(s, 20, y + 16, t, { 'font-size': 20 });
    s.append(el('rect', { x: 20, y: y + 26, width: Math.max(8, (v / max) * 440), height: 26, fill: i ? B.FELD_W : B.FELD_B, stroke: C.INK, 'stroke-width': 1.6 }));
    txt(s, 32 + Math.max(8, (v / max) * 440), y + 46, w, { 'font-size': 21, fill: C.M, 'font-weight': 700 });
  });
  return s;
};

/** Mass mit symmetrischer Allgemeintoleranz an der Nulllinie. */
const pm = (N: number, a: number, st: 1 | 2 | 3, dez = 2): Bild => () => plan({
  N: `N = ${N}`, ein: 'mm', felder: [{ n: 'Mass', lo: -a, hi: a, art: 'W', o: `+${fx(a, dez)}`, u: st > 1 ? `Mindestmass ${fmt(N - a, 2)}` : `−${fx(a, dez)}` }], T: st > 2 ? `T = ${fmt(2 * a, 2)} mm` : undefined,
});

const RF_T = [['Klasse', '0,5 bis 3', 'über 3 bis 6', 'über 6'], ['f und m', '±0,2', '±0,5', '±1'], ['c und v', '±0,4', '±1', '±2']], RF_B = [110, 130, 150, 130];
const WI_T = [['Klasse', 'bis 10', 'über 10 bis 50', 'über 50 bis 120', 'über 120 bis 400'], ['f und m', '±1°', '±0°30′', '±0°20′', '±0°10′'], ['c', '±1°30′', '±1°', '±0°30′', '±0°15′'], ['v', '±3°', '±2°', '±1°', '±0°30′']], WI_B = [82, 80, 138, 146, 156];
const NAME: Record<Kl, string> = { f: 'fein', m: 'mittel', c: 'grob', v: 'sehr grob' };

export const KETTEN: SchrittMap = {
  pa18: (p: { l1: number; k1: Kl; l2: number; k2: Kl }) => {
    const t = bildVon('pa18', p), br = [200, 90, 90, 90], sp = (k: Kl) => 'fmc'.indexOf(k) + 1, z1 = zeile(p.l1) + 1, z2 = zeile(p.l2) + 1, a1 = at(p.l1, p.k1), a2 = at(p.l2, p.k2), G = fmt(p.l2 - a2, 2);
    return E([
      [gegGes(`Mass ${l(String(p.l1))} mit Klasse ${p.k1}, Mass ${l(String(p.l2))} mit Klasse ${p.k2}`, `Grenzabmass für ${p.l1}, Mindestmass für ${p.l2}, feinste Klasse`), t],
      [`Suche immer zuerst die Zeile. ${p.l1} liegt im Bereich ${AT[z1 - 1][1]}. Der Wert nach «bis» gehört noch dazu.`, zelle(t, br, [z1])],
      [`a) Jetzt die Spalte ${p.k1}. Im Kreuzungspunkt steht ${m(`±${fmt(a1)} mm`)}. Das Mass ${p.l1} darf also ${fmt(a1)} mm grösser oder kleiner sein.`, mitZeilen(zelle(t, br, [z1, sp(p.k1)]), [`${p.l1} mm, Klasse ${p.k1}: ±${fmt(a1)} mm`], { resultat: true })],
      [`b) Gleich für ${p.l2}: Zeile ${AT[z2 - 1][1]}, Spalte ${p.k2}. Dort steht ±${fmt(a2)} mm.`, zelle(t, br, [z2, sp(p.k2)])],
      [`Das Mindestmass liegt unten. Zieh das Grenzabmass ab: ${eq(`${p.l2} − ${fmt(a2)} = ${l(`${G} mm`)}`)}`, mitZeilen(pm(p.l2, a2, 2), [`${p.l2} − ${fmt(a2)} = ${G} mm`], { resultat: true })],
      ['c) Vergleiche eine Zeile von links nach rechts. Bei f stehen die kleinsten Zahlen. f heisst fein und ist die engste Klasse.', zelle(t, br, [z2, 1], [z2, 2], [z2, 3])],
      [`Kontrolle: ${G} + ${fmt(a2)} = ${p.l2} mm. Das ist wieder das Nennmass. Die Toleranz umfasst beide Seiten: 2 · ${fmt(a2)} = ${fmt(2 * a2, 2)} mm.`, pm(p.l2, a2, 3)],
    ]);
  },

  pa19: (p: { t: number[] }) => {
    const L = p.t.reduce((a, b) => a + b, 0), a = p.t.map((x) => at(x, 'm')), T = a.reduce((x, y) => x + y, 0), b = bildVon('pa19', p), d = at(L, 'm');
    const hi = p.t.map((x, i) => fmt(x + a[i], 1)), lo = p.t.map((x, i) => fmt(x - a[i], 1)), o: Bild = () => B.absatzWelle(p.t, null);
    return E([
      [gegGes(`Absätze ${l(p.t.join(', '))} mm, Gesamtmass ${l(`${L} mm`)}, ISO 2768-m`, 'grösste und kleinste Summe, Toleranz des direkten Gesamtmasses'), b],
      [`Stell dir vor, das Gesamtmass fehlt. Dann entsteht die Länge nur aus der Kette. Jedes Mass hat seine eigene Toleranz: ${p.t.map((x, i) => `${x} ±${fmt(a[i])}`).join(', ')}.`, tausche(o, ...p.t.map((x, i) => [String(x), `${x} ±${fmt(a[i])}`] as [string, string]))],
      [`a) Ungünstigster Fall nach oben: Alle drei Absätze sind gleichzeitig am grössten. ${eq(`${hi.join(' + ')} = ${l(`${fmt(L + T, 2)} mm`)}`)}`, mitZeilen(tausche(o, ...p.t.map((x, i) => [String(x), hi[i]] as [string, string])), [`${hi.join(' + ')} = ${fmt(L + T, 2)} mm`], { resultat: true })],
      [`b) Ungünstigster Fall nach unten: Alle sind am kleinsten. ${eq(`${lo.join(' + ')} = ${l(`${fmt(L - T, 2)} mm`)}`)}`, mitZeilen(tausche(o, ...p.t.map((x, i) => [String(x), lo[i]] as [string, string])), [`${lo.join(' + ')} = ${fmt(L - T, 2)} mm`], { resultat: true })],
      [`c) Steht ${L} direkt in der Zeichnung, gilt nur <b>eine</b> Toleranz: ±${fmt(d)} mm. Beide Seiten zusammen: ${eq(`2 · ${fmt(d)} = ${m(`${fmt(2 * d)} mm`)}`)}`, mitZeilen(tausche(b, [String(L), `${L} ±${fmt(d)}`]), [`T = 2 · ${fmt(d)} = ${fmt(2 * d)} mm`], { resultat: true })],
      [`d) Vergleiche: Die Kette schwankt um ${fmt(2 * T)} mm, das direkte Mass nur um ${fmt(2 * d)} mm. Darum bemasst man wichtige Masse direkt.`, balken('Toleranz der Gesamtlänge', [['aus der Kette', 2 * T, `${fmt(2 * T)} mm`], ['direkt bemasst', 2 * d, `${fmt(2 * d)} mm`]])],
      [`Kontrolle: Grösste minus kleinste Summe ist ${fmt(L + T, 2)} − ${fmt(L - T, 2)} = ${fmt(2 * T)} mm. Das ist die Summe der Toleranzen ${a.map((x) => fmt(2 * x)).join(' + ')} mm.`, balken('Toleranz der Gesamtlänge', [['aus der Kette', 2 * T, `${fmt(2 * T)} mm`], ['direkt bemasst', 2 * d, `${fmt(2 * d)} mm`]])],
    ]);
  },

  pa20: (p: { n: number; a: number }) => {
    const L = p.n * p.a, a = at(p.a, 'c'), d = at(L, 'c'), b = bildVon('pa20', p), K = 2 * p.n * a;
    const v = balken(`Toleranz der Länge ${L}`, [[`Kette aus ${p.n} Abständen`, K, `${fmt(K)} mm`], ['direkt bemasst', 2 * d, `${fmt(2 * d)} mm`]]);
    return E([
      [gegGes(`${p.n} Abstände à ${l(`${p.a} mm`)}, total ${l(`${L} mm`)}, ISO 2768-c`, 'Toleranz der Länge als Kette und bei direktem Mass, bessere Bemassung'), b],
      [`Schau nur auf <b>einen</b> Abstand. ${p.a} liegt zwischen 30 und 120: ±${fmt(a)} mm. Von ganz klein bis ganz gross sind das 2 · ${fmt(a)} = ${fmt(2 * a)} mm.`, () => teilung(p.n, `1 Abstand: ${p.a} ±${fmt(a)}`)],
      [`a) In der Kette hängt jedes Loch am vorherigen. Im schlimmsten Fall sind alle ${p.n} Abstände gleichzeitig zu gross: ${eq(`${p.n} · ${fmt(2 * a)} = ${m(`${fmt(K)} mm`)}`)}`, mitZeilen(() => teilung(p.n, `${p.n} × (${p.a} ±${fmt(a)})`), [`T = ${p.n} · ${fmt(2 * a)} = ${fmt(K)} mm`], { resultat: true })],
      [`b) Ist ${L} direkt bemasst, zählt nur dieses eine Mass: ±${fmt(d)} mm. ${eq(`2 · ${fmt(d)} = ${m(`${fmt(2 * d)} mm`)}`)}`, mitZeilen(() => teilung(p.n, `${L} ±${fmt(d)}`), [`T = 2 · ${fmt(d)} = ${fmt(2 * d)} mm`], { resultat: true })],
      [`Vergleiche die Balken. Die Kette ist rund ${fmt(K / (2 * d), 0)}-mal ungenauer. Ein Gegenstück mit gleicher Lochreihe würde kaum passen.`, v],
      ['c) Besser ist die Parallelbemassung: Jedes Loch wird direkt ab der gleichen Kante bemasst. Dann hat jedes Loch nur eine Toleranz und nichts summiert sich.', dazu(() => teilung(p.n, ''), (s) => {
        // Kettenmass der Vorlage weglassen
        s.querySelectorAll('line').forEach((e) => { const y = Math.min(Number(e.getAttribute('y1')), Number(e.getAttribute('y2'))); if (y > 60 && y < 75) e.remove(); });
        const st = 520 / p.n;
        [1, 2, 3].forEach((i) => {
          const y = 98 - i * 20, x = 60 + i * st * Math.max(1, Math.floor(p.n / 4));
          s.append(el('line', { x1: 30, y1: y, x2: x, y2: y, stroke: C.INK, 'stroke-width': 1.1, 'marker-start': `url(#${s.getAttribute('data-mid')}D)`, 'marker-end': `url(#${s.getAttribute('data-mid')}D)` }), el('line', { x1: x, y1: y - 6, x2: x, y2: 136, stroke: C.INK, 'stroke-width': 1.1 }));
        });
        s.append(el('line', { x1: 30, y1: 24, x2: 30, y2: 120, stroke: '#e0b400', 'stroke-width': 4 }));
        txt(s, 40, 24, 'Bezugskante', { 'font-size': 20, fill: C.INK, 'font-weight': 700 });
      })],
      [`Kontrolle zu a): Grösste Länge ${L} + ${fmt(p.n * a)}, kleinste ${L} − ${fmt(p.n * a)}. Der Unterschied ist 2 · ${fmt(p.n * a)} = ${fmt(K)} mm.`, v],
    ]);
  },

  pa21: (p: { L: number; tL: number; a: number; ta: number }) => {
    const Lo = fmt(p.L + p.tL, 1), Lu = fmt(p.L - p.tL, 1), ao = fmt(p.a + p.ta, 1), x1 = fmt(p.L - p.tL - p.a - p.ta, 2), x2 = fmt(p.L + p.tL - p.a, 2), T = fmt(2 * p.tL + p.ta, 2), b = bildVon('pa21', p);
    return E([
      [gegGes(`Länge ${l(`${p.L} ±${fmt(p.tL, 1)}`)}, Absatz ${l(`${p.a} ${vz(p.ta, 1)}/0`)}`, 'Mindestmass, Höchstmass und Toleranz von x'), b],
      ['x steht nicht in der Zeichnung. Es ist der Rest: x = Länge − Absatz. Wird der Absatz grösser, bleibt für x weniger übrig.', hebe(b, 'x = ?')],
      [`Schreibe zuerst alle Grenzmasse auf. Länge: ${Lu} bis ${Lo} mm. Absatz: ${p.a} bis ${ao} mm.`, () => B.masskette(`${p.a} … ${ao}`, 'x = ?', `${Lu} … ${Lo}`)],
      [`a) x wird am kleinsten, wenn das Teil <b>kurz</b> und der Absatz <b>lang</b> ist: ${eq(`${Lu} − ${ao} = ${l(`${x1} mm`)}`)}`, mitZeilen(() => B.masskette(ao, `x = ${x1}`, Lu), [`${Lu} − ${ao} = ${x1} mm`], { resultat: true })],
      [`b) x wird am grössten, wenn das Teil <b>lang</b> und der Absatz <b>kurz</b> ist: ${eq(`${Lo} − ${p.a} = ${l(`${x2} mm`)}`)}`, mitZeilen(() => B.masskette(String(p.a), `x = ${x2}`, Lo), [`${Lo} − ${p.a} = ${x2} mm`], { resultat: true })],
      [`c) Toleranz von x: ${eq(`${x2} − ${x1} = ${m(`${T} mm`)}`)}`, mitZeilen(() => B.masskette(`${p.a} … ${ao}`, `x: ${x1} … ${x2}`, `${Lu} … ${Lo}`), [`T = ${x2} − ${x1} = ${T} mm`], { resultat: true })],
      [`Kontrolle: Die Toleranzen einer Kette addieren sich immer. Länge ${fmt(2 * p.tL, 1)} + Absatz ${fmt(p.ta, 1)} = ${T} mm. Abziehen wäre falsch, obwohl man die Masse abzieht.`, balken('Toleranzen in der Masskette', [['Länge und Absatz einzeln', 2 * p.tL, `${fmt(2 * p.tL, 1)} mm und ${fmt(p.ta, 1)} mm`], ['x', 2 * p.tL + p.ta, `${T} mm`]])],
    ]);
  },

  pa27: (p: { k: Kl; h: number; r: number; al: number; L: number }) => {
    const b = bildVon('pa27', p), fein = p.k === 'f' || p.k === 'm', r = fein ? 1 : 2, W = [0.2, 0.5, 1, 0.4, 1, 2], sp = (x: number) => (x <= 3 ? 1 : x <= 6 ? 2 : 3), v = (x: number) => W[(fein ? 0 : 3) + sp(x) - 1];
    const rf: Bild = () => B.tabelle('Radien und Fasenhöhen (mm)', RF_T, RF_B), wt: Bild = () => B.tabelle('Winkel, Spalte = kürzerer Schenkel (mm)', WI_T, WI_B);
    const wr = fein ? 1 : p.k === 'c' ? 2 : 3, wc = p.L <= 10 ? 1 : p.L <= 50 ? 2 : p.L <= 120 ? 3 : 4, ah = v(p.h), ar = v(p.r), G = fmt(p.r - ar, 1);
    return E([
      [gegGes(`ISO 2768-${p.k} (${NAME[p.k]}), Fase ${l(`${p.h} × 45°`)}, Radius ${l(`R${p.r}`)}, Winkel ${p.al}° mit kürzerem Schenkel ${l(`${p.L} mm`)}`, 'Grenzabmasse, kleinster Radius'), b],
      ['Achtung: Für Fasen, Radien und Winkel gilt nicht die Tabelle der Längenmasse. Es gibt eigene Tabellen. Frage darum zuerst: Was für ein Mass ist es?', hebe(b, `${fmt(p.h, 0)} × 45°`, `R${p.r}`)],
      [`a) Fasenhöhe ${p.h} mm: Klasse ${p.k} führt zur Zeile, ${p.h} mm zur Spalte. Dort steht ${m(`±${fmt(ah, 1)} mm`)}.`, mitZeilen(zelle(rf, RF_B, [r, sp(p.h)]), [`Fase ${p.h} mm: ±${fmt(ah, 1)} mm`], { resultat: true })],
      [`b) Radius R${p.r}: gleiche Tabelle, gleiche Zeile, Spalte «${RF_T[0][sp(p.r)]}». Dort steht ${m(`±${fmt(ar, 1)} mm`)}.`, mitZeilen(zelle(rf, RF_B, [r, sp(p.r)]), [`R${p.r}: ±${fmt(ar, 1)} mm`], { resultat: true })],
      [`c) Der kleinste Radius entsteht mit dem Minus: ${eq(`${p.r} − ${fmt(ar, 1)} = ${l(`${G} mm`)}`)}`, mitZeilen(tausche(b, [`R${p.r}`, `R${p.r} ±${fmt(ar, 1)}`]), [`${p.r} − ${fmt(ar, 1)} = ${G} mm`], { resultat: true })],
      [`d) Beim Winkel zählt die Länge des <b>kürzeren Schenkels</b>, nicht die Zahl ${p.al}°. ${p.L} mm führt zur Spalte «${WI_T[0][wc]}». Dort steht ${m(WI_T[wr][wc])}.`, zelle(wt, WI_B, [wr, wc])],
      [`Kontrolle: ${G} + ${fmt(ar, 1)} = ${p.r} mm. Und beim Winkel gilt: Je länger der Schenkel, desto kleiner das Grenzabmass. Ein langer Schenkel zeigt die Schräge genauer.`, zelle(wt, WI_B, [wr])],
    ]);
  },

  pa28: (p: { i: number }) => {
    const br = [260, 220], t = bildVon('pa28', p);
    const zeig = (was: 'm' | 'K' | 'beide'): Bild => () => B.tabelle('Klassen der Allgemeintoleranz', [['Buchstabe', 'gilt für', 'Klassen'], ['m (klein)', 'Längen und Winkel', 'f, m, c, v'], ['K (gross)', 'Form und Lage', 'H, K, L']], [150, 210, 150], was === 'm' ? 1 : was === 'K' ? 2 : undefined);
    const OHNE = [
      ['Das Hilfsmass in Klammern', '(30)', 'Es dient nur zur Information und hat keine Toleranz.'],
      ['Das theoretisch genaue Mass im Rahmen', '30', 'Es ist ideal. Die Abweichung regelt die Form- oder Lagetoleranz.'],
      ['Das Mass, das erst beim Zusammenbau entsteht', '30', 'Es gehört zu mehreren Teilen. Die Angabe gilt nur für das Einzelteil.'],
    ][p.i];
    const mass: Bild = () => {
      const s = blatt(180, 'Mass ohne Allgemeintoleranz'), rf = (x: number, w: number, f = '#eef2f7') => s.append(el('rect', { x, y: 96, width: w, height: 62, fill: f, stroke: C.INK, 'stroke-width': 2.6 }));
      if (p.i === 2) { rf(170, 150); rf(320, 150, B.FELD_W); } else rf(170, 300);
      for (const x of [170, 470]) s.append(el('line', { x1: x, y1: 92, x2: x, y2: 44, stroke: C.INK, 'stroke-width': 1.1 }));
      const D = `url(#${s.getAttribute('data-mid')}D)`;
      s.append(el('line', { x1: 170, y1: 52, x2: 470, y2: 52, stroke: C.INK, 'stroke-width': 1.1, 'marker-start': D, 'marker-end': D }));
      if (p.i === 1) s.append(el('rect', { x: 298, y: 18, width: 44, height: 28, fill: 'none', stroke: C.INK, 'stroke-width': 1.6 }));
      txt(s, 320, 40, OHNE[1], { 'font-size': 22, 'text-anchor': 'middle', fill: C.L });
      if (p.i === 2) { txt(s, 245, 134, 'Teil 1', { 'font-size': 20, 'text-anchor': 'middle' }); txt(s, 395, 134, 'Teil 2', { 'font-size': 20, 'text-anchor': 'middle' }); }
      return s;
    };
    return E([
      ['Die Angabe «ISO 2768-mK» hat zwei Buchstaben. Jeder hat eine eigene Aufgabe. Achte darauf, ob er klein oder gross geschrieben ist.', zelle(t, br, [1])],
      ['a) Der <b>Kleinbuchstabe</b> m gehört zu Längen- und Winkelmassen. Die Klassen heissen f, m, c und v. m bedeutet mittel.', zeig('m')],
      ['b) Der <b>Grossbuchstabe</b> K gehört zu Form und Lage. Die Klassen heissen H, K und L. H ist die feinste.', zeig('K')],
      [`c) Die Allgemeintoleranz gilt für normale Masse ohne eigene Toleranz. ${OHNE[0]} ist eine Ausnahme. ${OHNE[2]}`, mass],
      ['d) Allgemeintoleranzen sind ein Schutz vor groben Fehlern. Funktioniert das Teil trotz Abweichung, weist man es nicht automatisch zurück.', () => B.tabelle('Allgemeintoleranz nicht eingehalten', [['Funktion', 'Folge'], ['gestört', 'zurückweisen'], ['in Ordnung', 'nicht automatisch zurückweisen']], [170, 300], 2)],
      ['e) Sollen nur Form und Lage toleriert sein, lässt man den Kleinbuchstaben weg. Es bleibt der Grossbuchstabe: ISO 2768-K.', () => B.tabelle('Schreibweise', [['Angabe', 'gilt für'], ['ISO 2768-m', 'Längen, Winkel'], ['ISO 2768-mK', 'alles zusammen'], ['ISO 2768-K', 'nur Form und Lage']], [190, 230], 3)],
    ]);
  },

  pa33: (p: { k: 'H' | 'K' | 'L'; m: string; L: number; H: number }) => {
    const EB = ['bis 10', 'über 10 bis 30', 'über 30 bis 100', 'über 100 bis 300', 'über 300 bis 1000', 'über 1000 bis 3000'], RW = ['bis 100', 'über 100 bis 300', 'über 300 bis 1000', 'über 1000 bis 3000'];
    const i = [10, 30, 100, 300, 1000, 3000].findIndex((g) => p.L <= g), j = [100, 300, 1000, 3000].findIndex((g) => p.H <= g), e = fmt(EBEN[p.k][i], 2), r = fmt(RECHTW[p.k][j], 1), la = fmt(LAUF[p.k], 1);
    const b = bildVon('pa33', p), br = [260, 170];
    const tE: Bild = () => B.tabelle('Ebenheit in mm', [['Grössere Seite (mm)', `Klasse ${p.k}`], ...EB.map((x, n) => [x, fmt(EBEN[p.k][n], 2)])], br), tR: Bild = () => B.tabelle('Rechtwinkligkeit in mm', [['Kürzerer Schenkel (mm)', `Klasse ${p.k}`], ...RW.map((x, n) => [x, fmt(RECHTW[p.k][n], 1)])], br);
    return E([
      [gegGes(`ISO 2768-${p.m}${p.k}, Fläche 1 ist ${l(`${p.L} mm`)} lang, Schenkel mit Fläche 2 ist ${l(`${p.H} mm`)} hoch`, 'Ebenheit, Rechtwinkligkeit, Rundlauf, Bezug'), b],
      [`Trenne zuerst die Buchstaben. ${p.m} gilt nur für Längen und Winkel. Für Form und Lage brauchst du den Grossbuchstaben: Klasse ${p.k}.`, () => B.tabelle('ISO 2768', [['Buchstabe', 'gilt für'], [p.m, 'Längen und Winkel'], [p.k, 'Form und Lage']], [150, 260], 2)],
      [`a) Ebenheit betrifft <b>eine</b> Fläche. Massgebend ist ihre grössere Seite: ${p.L} mm.`, hebe(b, String(p.L), '1')],
      [`${p.L} mm liegt im Bereich «${EB[i]}». Klasse ${p.k}: Die Ebenheit ist ${m(`${e} mm`)}.`, mitZeilen(zelle(tE, br, [i + 1, 1]), [`Ebenheit = ${e} mm`], { resultat: true })],
      [`b) Rechtwinkligkeit betrifft <b>zwei</b> Flächen. Massgebend ist der kürzere Schenkel: ${p.H} mm. Er wird am längeren ausgerichtet.`, hebe(b, String(p.H), '2')],
      [`${p.H} mm liegt im Bereich «${RW[j]}». Klasse ${p.k}: Die Rechtwinkligkeit ist ${m(`${r} mm`)}.`, mitZeilen(zelle(tR, br, [j + 1, 1]), [`Rechtwinkligkeit = ${r} mm`], { resultat: true })],
      [`c) Beim Rundlauf gibt es nur einen Wert pro Klasse. Der Durchmesser spielt keine Rolle. Klasse ${p.k}: ${m(`${la} mm`)}.`, zelle(() => B.tabelle('Rundlauf in mm', [['Klasse H', 'Klasse K', 'Klasse L'], ['0,1', '0,2', '0,5']], [140, 140, 140]), [140, 140, 140], [1, 'HKL'.indexOf(p.k)])],
      ['d) Bezug ist immer das längere Formelement. Darauf liegt das Teil sicherer auf. Hier ist das der lange Schenkel mit Fläche 1.', dazu(hebe(b, '1'), (s) => { const k = Math.min(440 / p.L, 170 / p.H); s.append(el('line', { x1: 110, y1: 24 + p.H * k, x2: 110 + p.L * k, y2: 24 + p.H * k, stroke: '#e0b400', 'stroke-width': 7, opacity: 0.8 })); })],
      [`Kontrolle: Für die Ebenheit zählt die <b>grössere</b> Länge (${p.L}), für die Rechtwinkligkeit die <b>kleinere</b> (${p.H}). Wer sie vertauscht, landet in der falschen Zeile.`, hebe(b, String(p.L), String(p.H))],
    ]);
  },
};
