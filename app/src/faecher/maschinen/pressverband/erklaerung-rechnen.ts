// Bild-Erklärung: Längenänderung, Übermass, Fügetemperatur (pv1–pv21, pv41–pv43, pv46).
import type { SchrittMap } from '../../../core/erklaerung';
import { C } from '../../../core/draw/svg';
import { E, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { tabelle } from '../../zeichnung/passungen/bilder';
import { zelle } from '../../zeichnung/passungen/erklaerung-bilder';
import * as B from './bilder';
import { ALPHA_WAELZLAGER, BEREICH_TEXT, BOHRUNG, WELLE, WERKSTOFF, aenderung, alphaText, bereich, fuegen, kuehlmittel, su, uebermass, type Abmass, type WelleKl, type Werkstoff } from './daten';
import { WARM, balken, band, einpr, fase, kreisWachs, skala, wn, KALT } from './erklaerung-bilder';

const R = { resultat: true };
const UG = 'Ü<sub>g</sub>', UK = 'Ü<sub>k</sub>';
const ST = WERKSTOFF.stahl.a;
export const aT = (a: number) => `${alphaText(a)} 1/K`;
export const g3 = (x: number) => x.toFixed(3).replace('.', ',');
export const grad = (x: number, d = 1) => fmt(x, d).replace('-', '−');
const um = (x: number) => (x < 0 ? `(−${-x})` : String(x));
export const H7 = (n: number) => BOHRUNG[bereich(n)].H7;
export const W6 = (n: number, kl: WelleKl) => WELLE[bereich(n)][kl];
/** 0,079 mm → 79 µm ohne Rundungsfehler. */
export const mi = (mm: number) => Math.round(mm * 1000);

// ---------- Übermass: Felder mit Zustand ----------
type Fe = { B: Abmass; W: Abmass; n: number; mm?: boolean; nameB?: string; nameW?: string };
export const fe = (q: Fe, g = '', k = '', ...gelb: string[]): Bild => (gelb.length ? hebe(() => B.uebermassFelder({ ...q, g, k }), ...gelb) : () => B.uebermassFelder({ ...q, g, k }));

// ---------- Fügen: gemeinsame Grössen und Bilder, Texte je Aufgabe ----------
type Fu = { n: number; kl: WelleKl; w: Werkstoff; s: number; t1?: number };
export function fueg(p: Fu, art: 'kuehlen' | 'erwaermen') {
  const b = H7(p.n), w = W6(p.n, p.kl), ug = uebermass(b, w).g / 1000, d1 = art === 'kuehlen' ? p.n + w[1] / 1000 : p.n + b[0] / 1000;
  return { b, w, ug, d1, a: WERKSTOFF[p.w].a, ...fuegen({ d1, ug, spiel: p.s / 1000, a: WERKSTOFF[p.w].a, t1: p.t1 ?? 20, art }) };
}
export const ddBalken = (ug: number, s: number, ges: string, n = 2) => balken([{ v: ug, t: `Übermass ${mi(ug)} µm` }, { v: s / 1000, t: `Fügespiel ${s} µm` }], ges, n);

type Lage = { d: number; dm: number; t: number };
const warmW = (p: Lage) => {
  const W = W6(p.d, 'h6'), dd = aenderung(ST, p.dm, p.t - 20), d20 = p.dm - dd, lo = p.d + W[0] / 1000, hi = p.d;
  return { dd, d20, lo, hi, lage: d20 < lo ? 0 : d20 > hi ? 2 : 1 };
};
const stab = (o: Parameters<typeof B.stabDehnung>[0]): Bild => () => B.stabDehnung(o);

export const RECHNEN: SchrittMap = {
  pv1: (p) => {
    const dt = p.t2 - p.t1, dl = aenderung(ST, p.l1 * 1000, dt), dd = aenderung(ST, p.d1, dt);
    const b = (t: string) => stab({ teil: 'Dampfleitung', rohr: true, l1: `l_1 = ${p.l1} m`, dl: t, t1: `t_1 = ${p.t1} °C`, t2: `t_2 = ${p.t2} °C` });
    return E([
      [gegGes(`${l(`l_1 = ${p.l1} m`)}, ${l(`d_1 = ${p.d1} mm`)}, ${v(`t_1 = ${p.t1} °C`)}, ${v(`t_2 = ${p.t2} °C`)}, α_l = ${aT(ST)}`, `a) ${l('Δl')} und b) ${l('Δd')} in mm`), b('Δl = ?')],
      [`α_l sagt, wie viel 1 mm Stahl pro 1 K wächst. Das ist winzig. Ein langes Rohr hat aber viele Millimeter. Darum zählen Länge und Temperaturänderung mit.`, hebe(b('Δl = ?'), `l_1 = ${p.l1} m`)],
      [`Es zählt nur die Änderung der Temperatur: ${eq(`Δt = ${p.t2} °C − ${p.t1} °C = ${dt} K`)}. Ein Schritt von 1 °C ist gleich gross wie 1 K.`, skala({ von: p.t1, bis: p.t2, tv: `${p.t1} °C`, tb: `${p.t2} °C`, dt: `Δt = ${dt} K` })],
      [`Δl soll in mm herauskommen. Also setzt du auch l_1 in mm ein: ${eq(`${p.l1} m = ${fmt(p.l1 * 1000)} mm`)}.`, tausche(b('Δl = ?'), [`l_1 = ${p.l1} m`, `l_1 = ${fmt(p.l1 * 1000)} mm`])],
      [`a) ${eq(`Δl = ${aT(ST)} · ${fmt(p.l1 * 1000)} mm · ${dt} K = ${fmt(dl, 1)} mm`)}. Das K kürzt sich weg. Es bleibt mm.`, mitZeilen(b(fmt(dl, 1)), [`Δl = ${fmt(dl, 1)} mm`], R)],
      [`b) Das Rohr wächst in alle Richtungen, auch im Durchmesser. Die Formel bleibt gleich: ${eq(`Δd = ${aT(ST)} · ${p.d1} mm · ${dt} K = ${fmt(dd, 4)} mm`)}.`, kreisWachs({ d: `d_1 = ${p.d1} mm`, dd: `Δd = ${fmt(dd, 4)} mm`, teil: 'Rohr von vorne' })],
      [`Kontrolle mit der Faustregel: Stahl wächst pro Meter und 100 K etwa 1,2 mm. ${eq(`1,2 mm · ${p.l1} · ${fmt(dt / 100)} ≈ ${fmt((1.2 * p.l1 * dt) / 100, 1)} mm`)}. Das liegt nahe bei ${fmt(dl, 1)} mm.`, mitZeilen(b(fmt(dl, 1)), [`Faustregel: ${fmt((1.2 * p.l1 * dt) / 100, 1)} mm`])],
    ]);
  },

  pv2: (p) => {
    const e = 1.2 * p.lm, z = (e * p.dt) / 100;
    const b = (t: string) => stab({ teil: p.teil, l1: `l_1 = ${p.lm} m`, dl: t, t1: 't_1', t2: `t_1 + ${p.dt} K` });
    const t = (n: number, h: number): Bild => () => tabelle('Faustregel in drei Zeilen', [['Länge', 'wärmer um', 'wird länger'], ['1 m', '100 K', '1,2 mm'], [`${p.lm} m`, '100 K', n > 1 ? `${fmt(e)} mm` : '?'], [`${p.lm} m`, `${p.dt} K`, n > 2 ? `${fmt(z)} mm` : '?']], [180, 180, 200], h);
    return E([
      [gegGes(`${l(`l_1 = ${p.lm} m`)}, ${v(`Δt = ${p.dt} K`)}, Faustregel ${l('1,2 mm')} pro Meter und 100 K`, `${l('Δl')} im Kopf`), b('Δl ≈ ?')],
      ['Woher kommen die 1,2 mm? 1 m sind 1000 mm. ' + eq(`${aT(ST)} · 1000 mm · 100 K = 1,19 mm`) + '. Gerundet sind das 1,2 mm.', t(1, 1)],
      [`Zuerst nur die Länge anpassen, noch bei 100 K. ${p.lm} m sind ${p.lm}-mal 1 m: ${eq(`1,2 mm · ${p.lm} = ${fmt(e)} mm`)}.`, t(2, 2)],
      [`Jetzt die Temperatur. ${p.dt} K sind ${fmt(p.dt / 100)}-mal 100 K: ${eq(`${fmt(e)} mm · ${fmt(p.dt / 100)} = ${fmt(z)} mm`)}.`, t(3, 3)],
      [`Also gilt ${eq(`Δl ≈ ${fmt(z)} mm`)}.`, mitZeilen(b(`≈ ${fmt(z)}`), [`Δl ≈ ${fmt(z)} mm`], R)],
      [`Kontrolle mit dem genauen α_l: ${eq(`${aT(ST)} · ${fmt(p.lm * 1000)} mm · ${p.dt} K = ${fmt(aenderung(ST, p.lm * 1000, p.dt))} mm`)}. Die Schätzung liegt nur etwa 1 % daneben.`, mitZeilen(b(`≈ ${fmt(z)}`), [`genau: ${fmt(aenderung(ST, p.lm * 1000, p.dt))} mm`])],
    ]);
  },

  pv3: (p) => {
    const L = p.lm * 1000, da = p.ta - 20, db = 20 - p.tb, a = aenderung(ST, L, da), b = aenderung(ST, L, db), tb = grad(p.tb, 0);
    const S = (t: string) => stab({ teil: 'Schiene', l1: `l_1 = ${p.lm} m`, dl: t, t1: 't_1 = 20 °C', t2: `t_2 = ${p.ta} °C` });
    const W = (t: string) => stab({ teil: 'Schiene', l1: `l_1 = ${p.lm} m`, dl: t, t1: 't_1 = 20 °C', t2: `t_2 = ${tb} °C`, kuerzer: true });
    return E([
      [gegGes(`${l(`l_1 = ${p.lm} m`)} bei ${v('20 °C')}, Sommer ${v(`${p.ta} °C`)}, Winter ${v(`${tb} °C`)}, α_l = ${aT(ST)}`, `a) Verlängerung, b) Verkürzung in mm`), S('Δl = ?')],
      [`Beide Teile starten bei 20 °C. Im Sommer geht es nach oben, im Winter nach unten. Du brauchst zwei verschiedene Δt.`, hebe(S('Δl = ?'), 't_1 = 20 °C')],
      [`a) ${eq(`Δt = ${p.ta} °C − 20 °C = ${da} K`)}. Die Länge in mm: ${eq(`${p.lm} m = ${fmt(L)} mm`)}.`, skala({ von: 20, bis: p.ta, tv: '20 °C', tb: `${p.ta} °C`, dt: `Δt = ${da} K` })],
      [`a) ${eq(`Δl = ${aT(ST)} · ${fmt(L)} mm · ${da} K = ${fmt(a, 3)} mm`)}. Um so viel wird die Schiene länger.`, mitZeilen(S(fmt(a, 3)), [`Δl = ${fmt(a, 3)} mm länger`], R)],
      [`b) Der Weg geht über 0 °C hinweg: 20 K bis 0 °C und noch ${-p.tb} K weiter. ${eq(`Δt = 20 °C − (${tb} °C) = ${db} K`)}.`, skala({ von: 20, bis: p.tb, tv: '20 °C', tb: `${tb} °C`, dt: `Δt = ${db} K`, null0: true })],
      [`b) ${eq(`Δl = ${aT(ST)} · ${fmt(L)} mm · ${db} K = ${fmt(b, 3)} mm`)}. Um so viel wird die Schiene kürzer.`, mitZeilen(W(fmt(b, 3)), [`Δl = ${fmt(b, 3)} mm kürzer`], R)],
      [`Kontrolle: Von ${tb} °C bis ${p.ta} °C sind es ${da + db} K. ${eq(`${aT(ST)} · ${fmt(L)} mm · ${da + db} K = ${fmt(a + b, 2)} mm`)}. Das ist gleich viel wie a) und b) zusammen.`, skala({ von: p.tb, bis: p.ta, tv: `${tb} °C`, tb: `${p.ta} °C`, dt: `zusammen ${da + db} K` })],
    ]);
  },

  pv4: (p) => {
    const a = aenderung(ST, p.L, p.w), b = aenderung(ST, p.L, p.k), B0 = (t: string): Bild => () => B.getriebewelle({ L: `l_1 = ${p.L} mm`, dl: t });
    return E([
      [gegGes(`${l(`l_1 = ${p.L} mm`)}, warm ${v(`+${p.w} K`)}, kalt ${v(`−${p.k} K`)}, α_l = ${aT(ST)}`, 'a) Δl warm, b) Δl kalt, c) welches Lager'), B0('Δl = ?')],
      [`Nur das Stück zwischen den Lagern zählt. Δt ist hier schon gegeben. Du musst keine Temperaturen abziehen.`, hebe(B0('Δl = ?'), `l_1 = ${p.L} mm`)],
      [`a) ${eq(`Δl = ${aT(ST)} · ${p.L} mm · ${p.w} K = ${fmt(a, 4)} mm`)}. So viel wird die Welle im Betrieb länger.`, mitZeilen(B0(`${fmt(a, 4)} mm`), [`Δl = ${fmt(a, 4)} mm länger`], R)],
      [`b) Gleiche Formel mit der anderen Temperaturänderung: ${eq(`Δl = ${aT(ST)} · ${p.L} mm · ${p.k} K = ${fmt(b, 4)} mm`)}.`, mitZeilen(B0(`${fmt(b, 4)} mm`), [`Δl = ${fmt(b, 4)} mm kürzer`], R)],
      ['c) Das Festlager links hält die Welle in Längsrichtung fest. Dort darf sich nichts verschieben.', hebe(B0('Δl'), 'Festlager')],
      ['c) Die Längenänderung nimmt <b>das Loslager</b> auf. Es lässt die Welle nach links und rechts wandern. Wären beide fest, würde sich die Welle verspannen.', hebe(B0('Δl'), 'Loslager')],
      [`Kontrolle: ${p.w} K sind ${fmt(p.w / p.k, 1)}-mal ${p.k} K. Also muss Δl warm auch ${fmt(p.w / p.k, 1)}-mal so gross sein: ${eq(`${fmt(a, 4)} : ${fmt(b, 4)} ≈ ${fmt(p.w / p.k, 1)}`)}.`, mitZeilen(B0('Δl'), [`warm ${fmt(a, 4)} mm`, `kalt ${fmt(b, 4)} mm`])],
    ]);
  },

  pv5: (p) => {
    const c = warmW(p), U = ['Zu klein: Ausschuss', 'Im Mass: in Ordnung', 'Zu gross: nacharbeiten'][c.lage], dt = p.t - 20;
    const m: Bild = () => B.welleMessen({ d: g3(p.dm), t: `${p.t} °C`, zeichnung: `Zeichnung: ⌀${p.d} h6, gilt bei 20 °C` });
    const roh = { lo: c.lo, hi: c.hi, tl: g3(c.lo), th: g3(c.hi) };
    const warm = { v: p.dm, t: `warm ${g3(p.dm)}`, farbe: C.V }, kalt = { v: c.d20, t: `bei 20 °C ${fmt(c.d20, 3)}`, farbe: C.L };
    return E([
      [gegGes(`⌀${p.d} h6, gemessen ${l(`${g3(p.dm)} mm`)} bei ${v(`${p.t} °C`)}, α_l = ${aT(ST)}`, `a) Δd, b) Mass bei 20 °C, c) Urteil`), m],
      ['Die Messschraube zeigt das warme Mass. Die Zeichnung gilt aber bei 20 °C. Du musst die Wärmedehnung zuerst herausrechnen.', hebe(m, `${p.t} °C`, g3(p.dm))],
      [`Die Welle kühlt nur bis 20 °C ab, nicht bis 0 °C: ${eq(`Δt = ${p.t} °C − 20 °C = ${dt} K`)}.`, skala({ von: p.t, bis: 20, tv: `${p.t} °C`, tb: '20 °C', dt: `Δt = ${dt} K` })],
      [`a) ${eq(`Δd = ${aT(ST)} · ${g3(p.dm)} mm · ${dt} K = ${fmt(c.dd, 4)} mm`)}`, mitZeilen(m, [`Δd = ${fmt(c.dd, 4)} mm`], R)],
      [`b) Beim Abkühlen wird die Welle dünner. Also abziehen: ${eq(`${g3(p.dm)} mm − ${fmt(c.dd, 4)} mm = ${fmt(c.d20, 3)} mm`)}.`, mitZeilen(m, [`bei 20 °C: ${fmt(c.d20, 3)} mm`], R)],
      [`c) h6 erlaubt höchstens ${g3(c.hi)} mm und mindestens ${eq(`${p.d} mm − ${g3(p.d - c.lo)} mm = ${g3(c.lo)} mm`)}. Das ist das grüne Band.`, band({ ...roh, ist: [warm] })],
      [`c) ${fmt(c.d20, 3)} mm liegt ${['unter dem Mindestmass', 'zwischen den Grenzmassen', 'über dem Höchstmass'][c.lage]}. Urteil: <b>${U}</b>. ${['Abgedrehtes Material kommt nicht zurück.', 'Das warme Mass allein hätte dir das nicht sicher gesagt.', 'Zu viel Material kann man noch abtragen.'][c.lage]}`, band({ ...roh, ist: [warm, kalt] })],
      [`Kontrolle: Pro 100 K wächst Stahl etwa 1,2 µm je mm. ${eq(`1,2 µm · ${p.d} · ${fmt(dt / 100)} ≈ ${fmt((1.2 * p.d * dt) / 100, 0)} µm`)}. Gerechnet sind ${fmt(c.dd * 1000, 0)} µm.`, band({ ...roh, ist: [warm, kalt] })],
    ]);
  },

  pv6: (p) => {
    const a1 = WERKSTOFF[p.w1 as Werkstoff], a2 = WERKSTOFF[p.w2 as Werkstoff], k = a2.a / a1.a, d2 = p.dl1 * k, D1 = `Δl_1 = ${fmt(p.dl1, 3)}`;
    const b: Bild = () => B.zweiStaebe({ n1: a1.name, n2: a2.name, k, dl1: D1, dl2: 'Δl_2 = ?', t: `beide um ${p.dt} K erwärmt` });
    const t = (h: number, x = 'α_2 : α_1 = ?'): Bild => mitZeilen(() => tabelle('Vergleich der Werkstoffe', [['Stab', 'α_l in 1/K', 'wird länger'], [a1.name, alphaText(a1.a), `${fmt(p.dl1, 3)} mm`], [a2.name, alphaText(a2.a), '?']], [200, 190, 190], h), [x]);
    return E([
      [gegGes(`${a1.name}: ${l(`Δl_1 = ${fmt(p.dl1, 3)} mm`)}, α_1 = ${aT(a1.a)}. ${a2.name}: α_2 = ${aT(a2.a)}`, l('Δl_2')), b],
      ['Die Länge ist nicht gegeben. Du brauchst sie auch nicht. Beide Stäbe sind gleich lang und werden gleich viel wärmer.', hebe(b, D1)],
      ['Nur α_l ist verschieden. Doppeltes α_l gibt doppeltes Δl. Darum vergleichst du nur die beiden α_l.', t(2)],
      [`${eq(`α_2 : α_1 = ${alphaText(a2.a)} : ${alphaText(a1.a)} = ${fmt(k, 3)}`)}. ${a2.name} dehnt sich also ${k > 1 ? 'stärker' : 'weniger'}.`, t(2, `α_2 : α_1 = ${fmt(k, 3)}`)],
      [`${eq(`Δl_2 = ${fmt(p.dl1, 3)} mm · ${fmt(k, 3)} = ${fmt(d2, 3)} mm`)}`, mitZeilen(tausche(b, ['Δl_2 = ?', `Δl_2 = ${fmt(d2, 3)}`]), [`Δl_2 = ${fmt(d2, 3)} mm`], R)],
      [`Kontrolle: Der grössere Wert von α_l muss zum längeren Pfeil gehören. ${a2.name} hat das ${k > 1 ? 'grössere' : 'kleinere'} α_l und mit ${fmt(d2, 3)} mm auch die ${k > 1 ? 'grössere' : 'kleinere'} Dehnung.`, hebe(tausche(b, ['Δl_2 = ?', `Δl_2 = ${fmt(d2, 3)}`]), `Δl_2 = ${fmt(d2, 3)}`)],
    ]);
  },

  // ---------- Übermass ----------
  pv7: (p) => {
    const ES = H7(p.n)[1], w = p.n + p.x / 1000, G = g3(p.x / 1000), K = g3((p.x - ES) / 1000);
    const q: Fe = { B: H7(p.n), W: [p.x, p.x], n: p.n, mm: true, nameW: 'Achse', nameB: 'Bohrung H7' };
    return E([
      [gegGes(`Achse ${l(`${g3(w)} mm`)}, Bohrung ${l(`⌀${p.n} H7`)} mit ES = ${su(ES)} µm, EI = 0`, `a) ${UG}, b) ${UK} in mm`), fe(q)],
      ['Die Achse ist schon gemessen. Sie hat nur ein Mass, darum ist sie ein Strich. Die Bohrung darf jedes Mass im violetten Feld haben.', fe(q, '', '', g3(w))],
      [`Grenzmasse der Bohrung: Mindestmass ${g3(p.n)} mm, Höchstmass ${eq(`${g3(p.n)} mm + ${g3(ES / 1000)} mm = ${g3(p.n + ES / 1000)} mm`)}.`, fe(q, '', '', g3(p.n), g3(p.n + ES / 1000))],
      [`a) Am engsten wird es mit der kleinsten Bohrung. Das gibt das Höchstübermass: ${eq(`${UG} = ${g3(w)} mm − ${g3(p.n)} mm = ${G} mm`)}.`, fe(q, `Ü_g = ${G}`, '', g3(p.n))],
      [`b) Am lockersten ist es mit der grössten Bohrung: ${eq(`${UK} = ${g3(w)} mm − ${g3(p.n + ES / 1000)} mm = ${K} mm`)}.`, fe(q, `Ü_g = ${G}`, `Ü_k = ${K}`, g3(p.n + ES / 1000))],
      [`Kontrolle: Der Unterschied der beiden Übermasse muss die Toleranz H7 sein. ${eq(`${G} mm − ${K} mm = ${g3(ES / 1000)} mm`)}. Das ist genau ES − EI.`, mitZeilen(fe(q, `Ü_g = ${G}`, `Ü_k = ${K}`), [`${G} − ${K} = ${g3(ES / 1000)} mm = Toleranz H7`])],
    ]);
  },

  pv8: (p) => {
    const b = H7(p.n), w = W6(p.n, p.kl), u = uebermass(b, w), pt = u.g - u.k, G = `Ü_g = ${u.g} µm`, K = `Ü_k = ${u.k} µm`;
    const t: Bild = () => tabelle(`Abmasse in µm, ${BEREICH_TEXT[bereich(p.n)]}`, [['Klasse', 'oberes Abmass', 'unteres Abmass'], ['H7', su(b[1]), su(b[0])], [p.kl, su(w[1]), su(w[0])]], [160, 200, 200]);
    const br = [160, 200, 200], q: Fe = { B: b, W: w, n: p.n, nameB: 'H7', nameW: p.kl };
    return E([
      [gegGes(`Passung ${l(`⌀${p.n} H7/${p.kl}`)} und die Abmasse aus der Tabelle`, `a) ${UG}, b) ${UK}, c) Passtoleranz in mm`), t],
      ['Gross H steht für die Bohrung: ES oben, EI unten. Kleiner Buchstabe steht für die Welle: es oben, ei unten.', zelle(t, br, [1], [2])],
      ['Zeichne beide Felder an die Nulllinie. Das Wellenfeld liegt ganz über dem Bohrungsfeld. Es gibt also immer Übermass.', fe(q)],
      [`a) Grösste Welle in kleinste Bohrung: ${eq(`${UG} = es − EI = ${w[1]} µm − ${b[0]} µm = ${u.g} µm = ${g3(u.g / 1000)} mm`)}.`, fe(q, G)],
      [`b) Kleinste Welle in grösste Bohrung: ${eq(`${UK} = ei − ES = ${w[0]} µm − ${b[1]} µm = ${u.k} µm = ${g3(u.k / 1000)} mm`)}.`, fe(q, G, K)],
      [`c) Die Passtoleranz sagt, wie stark der Sitz von Teil zu Teil schwankt: ${eq(`${u.g} µm − ${u.k} µm = ${pt} µm = ${g3(pt / 1000)} mm`)}.`, mitZeilen(fe(q, G, K), [`Passtoleranz = ${g3(pt / 1000)} mm`], R)],
      [`Kontrolle: Die Passtoleranz ist auch die Summe der beiden Feldhöhen. ${eq(`${b[1] - b[0]} µm (H7) + ${w[1] - w[0]} µm (${p.kl}) = ${pt} µm`)}.`, mitZeilen(fe(q), [`${b[1] - b[0]} + ${w[1] - w[0]} = ${pt} µm`])],
    ]);
  },

  pv9: (p) => {
    const q: Fe = { B: H7(p.n), W: W6(p.n, p.kl), n: p.n, nameB: 'Bohrung', nameW: 'Welle' };
    const g = p.tausch ? 'B' : 'A', k = p.tausch ? 'A' : 'B', N = { g: 'Höchstübermass', k: 'Mindestübermass' };
    const a = (x: string) => (x === g ? N.g : N.k), lang = (x: string) => x === g;
    const satz = (x: string) => (lang(x) ? 'Er beginnt an der Unterkante der Bohrung und endet an der Oberkante der Welle. Das ist die kleinste Bohrung mit der grössten Welle' : 'Er liegt zwischen Oberkante Bohrung und Unterkante Welle. Das ist die grösste Bohrung mit der kleinsten Welle');
    return E([
      ['Suche bei jedem Pfeil die zwei Kanten, an denen er beginnt und endet. Die Unterkante eines Felds ist das kleinste Mass, die Oberkante das grösste.', fe(q, g, k)],
      [`a) Schau auf Pfeil A. ${satz('A')}: <b>${a('A')}</b>.`, hebe(fe(q, g === 'A' ? 'A = Höchstübermass' : 'B', k === 'A' ? 'A' : 'B'), g === 'A' ? 'A = Höchstübermass' : 'A')],
      [`b) Jetzt Pfeil B. ${satz('B')}: <b>${a('B')}</b>.`, hebe(fe(q, g === 'B' ? 'B = Höchstübermass' : 'A = Höchstübermass', k), 'B' === g ? 'B = Höchstübermass' : 'B')],
      ['Verwechsle das nicht mit der Passtoleranz. Sie ist der Unterschied der beiden Pfeile. Für sie allein gibt es im Bild keinen Pfeil.', mitZeilen(fe(q, `${g} = Ü_g`, `${k}`), ['Passtoleranz = langer Pfeil − kurzer Pfeil'])],
      ['c) Auch die kleinste Welle ist noch grösser als die grösste Bohrung. Es gibt nie Spiel: <b>Übermasspassung</b>. Bei einer Übergangspassung würden sich die Felder überlappen.', fe(q, '', '', 'Welle', 'Bohrung')],
    ]);
  },

  pv10: (p) => {
    const b = H7(p.n), w = W6(p.n, p.kl), k = w[0] - b[1], q: Fe = { B: b, W: w, n: p.n, nameB: 'H7', nameW: p.kl };
    return E([
      [gegGes(`Leas Rechnung ${eq(`ei − EI = ${w[0]} µm − 0 µm`)}. H7: ES = ${su(b[1])}, EI = 0. ${p.kl}: es = ${su(w[1])}, ei = ${su(w[0])} (µm)`, `a) Leas Fehler, b) richtiges ${UK}`), fe(q)],
      ['Mindestübermass heisst: Das Paar mit dem kleinsten Übermass. Dafür muss die Welle klein und die Bohrung gross sein.', fe(q, '', 'Ü_k = ?')],
      [`Leas Welle stimmt: ei = ${w[0]} µm ist die kleinste Welle.`, fe(q, '', 'Ü_k = ?', su(w[0]))],
      ['a) Bei der Bohrung nimmt sie EI = 0. Das ist die Unterkante, also das kleinste Loch. Der Fehler: <b>Sie nimmt die kleinste statt die grösste Bohrung.</b>', fe(q, '', 'Ü_k = ?', '0')],
      ['Welle minus Bohrung ist dagegen erlaubt. So wird das Übermass positiv, wie in der Klausur. Der Normen-Auszug rechnet umgekehrt und schreibt ein Minus.', fe(q, '', 'Ü_k = ?', su(b[1]))],
      [`b) Mit der Oberkante ES: ${eq(`${UK} = ei − ES = ${w[0]} µm − ${b[1]} µm = ${k} µm`)}.`, mitZeilen(fe(q, '', `Ü_k = ${k} µm`), [`Ü_k = ${k} µm`], R)],
      [`Kontrolle im Bild: Von der Nulllinie bis zur Welle sind es ${w[0]} µm. Davon füllt das Bohrungsfeld ${b[1]} µm. Als Lücke bleiben ${k} µm.`, fe(q, '', `Ü_k = ${k} µm`, su(w[0]), su(b[1]))],
    ]);
  },

  pv11: (p) => {
    const br = [96, 240, 260], R0 = [['H7/k6', 'ohne grosse Kraft', 'nur mit Passfeder'], ['H7/n6', 'mit der Presse', 'nur mit Passfeder'], ['H7/p6', 'pressen, schrumpfen', 'klein, ohne Passfeder']];
    const t = (n: number): Bild => () => tabelle('Passungsauswahl', [['Passung', 'Fügen', 'Drehmoment'], ...R0.map((z) => z.map((x, i) => (i <= n ? x : '?')))], br);
    const z = [3, 2, 1][p.fall], A = ['H7/p6', 'H7/n6', 'H7/k6'][p.fall];
    const u = (kl: WelleKl) => ({ B: H7(25), W: W6(25, kl), n: 25, nameB: 'H7', nameW: kl });
    return E([
      ['Zwei Fragen helfen dir: Wie wird gefügt? Und wer überträgt das Drehmoment, der Sitz allein oder eine Passfeder? Suche beides im Text.', t(0)],
      ['Bei H7 bleibt die Bohrung immer gleich. Der Buchstabe der Welle bestimmt den Sitz. Im Alphabet weiter hinten heisst: Welle grösser, Sitz fester.', fe(u('k6'))],
      ['Hier p6 am Beispiel ⌀25: Das Feld liegt ganz über H7. Es gibt immer Übermass. Bei k6 im Bild vorher überlappen sich die Felder noch.', fe(u('p6'))],
      ['So hängen Fügen und Drehmoment zusammen. Je mehr Übermass, desto mehr Kraft zum Fügen und desto mehr hält der Sitz allein.', t(2)],
      [[
        'Im Text: aufgepresst oder aufgeschrumpft, kleines Drehmoment, keine Passfeder. Der Sitz muss allein halten. Das kann nur <b>H7/p6</b>.',
        'Im Text: unter Druck aufgesetzt, dazu eine Passfeder. Das passt zu <b>H7/n6</b>.',
        'Im Text: ohne grossen Kraftaufwand, die Passfeder trägt das Drehmoment. Das passt zu <b>H7/k6</b>.',
      ][p.fall], zelle(t(2), br, [z])],
      [[
        'H7/n6 wäre die nächste Wahl. Damit braucht es aber eine Passfeder als Sicherung. Hier gibt es keine.',
        'H7/k6 geht zu leicht von Hand. H7/p6 wäre fester als nötig, weil die Passfeder schon sichert.',
        'H7/n6 wäre fester. Dafür braucht es aber die Presse. Hier soll es ohne grosse Kraft gehen.',
      ][p.fall] + ` Darum bleibt es bei ${A}.`, zelle(t(2), br, [z, 1], [z, 2])],
    ]);
  },

  pv12: (p) => {
    const b = H7(p.n), KL: WelleKl[] = ['n6', 'p6', 'r6', 's6'], u = (k: WelleKl) => uebermass(b, W6(p.n, k)), z = u(p.ziel), zi = KL.indexOf(p.ziel) + 1;
    const T0: Bild = () => tabelle(`Abmasse in µm, ${BEREICH_TEXT[bereich(p.n)]}`, [['Klasse', 'oberes Abmass', 'unteres Abmass'], ['H7', su(b[1]), su(b[0])], ...KL.map((k) => [k, su(W6(p.n, k)[1]), su(W6(p.n, k)[0])])], [160, 200, 200]);
    const br = [90, 190, 190, 120];
    const T = (n: number): Bild => () => tabelle('Übermass je Welle in µm', [['Welle', 'Ü_k = ei − ES', 'Ü_g = es − EI', 'Urteil'], ...KL.map((k) => [k, n > 0 ? String(u(k).k).replace('-', '−') : '?', n > 1 ? String(u(k).g) : '?', n > 2 ? (u(k).k < p.kmin ? 'zu locker' : u(k).g > p.gmax ? 'zu fest' : 'passt') : ''])], br);
    const kl = KL.filter((k) => u(k).k < p.kmin), gr = KL.filter((k) => u(k).g > p.gmax);
    return E([
      [gegGes(`⌀${p.n} H7, ${UK} mindestens ${p.kmin} µm, ${UG} höchstens ${p.gmax} µm`, `a) passende Welle, b) ihr ${UK}`), T0],
      ['Es sind zwei Grenzen. Auch das lockerste Paar muss halten: Mindestübermass. Auch das festeste Paar darf die Nabe nicht sprengen: Höchstübermass.', zelle(T0, [160, 200, 200], [1])],
      [`${UK} für jede Welle: unteres Abmass minus ES = ${b[1]} µm. Zum Beispiel ${p.ziel}: ${eq(`${W6(p.n, p.ziel)[0]} µm − ${b[1]} µm = ${z.k} µm`)}.`, zelle(T(1), br, [zi, 1])],
      [`${UG} für jede Welle: oberes Abmass minus EI. EI ist 0. Darum ist ${UG} gleich es, bei ${p.ziel} also ${z.g} µm.`, zelle(T(2), br, [zi, 2])],
      [`Aussortieren: ${kl.length ? `${kl.join(', ')} haben zu wenig ${UK} (unter ${p.kmin} µm). ` : ''}${gr.length ? `${gr.join(', ')} hat zu viel ${UG} (über ${p.gmax} µm).` : 'Zu viel Übermass hat hier keine.'}`, T(3)],
      [`a) Übrig bleibt <b>${p.ziel}</b>. b) Ihr Mindestübermass ist ${eq(`${UK} = ${z.k} µm`)}.`, mitZeilen(zelle(T(3), br, [zi]), [`${p.ziel}: Ü_k = ${z.k} µm`], R)],
      [`Kontrolle mit beiden Grenzen: ${z.k} µm ist nicht kleiner als ${p.kmin} µm. ${z.g} µm ist nicht grösser als ${p.gmax} µm.`, fe({ B: b, W: W6(p.n, p.ziel), n: p.n, nameB: 'H7', nameW: p.ziel }, `Ü_g = ${z.g} µm`, `Ü_k = ${z.k} µm`)],
    ]);
  },

  pv13: (p) => {
    const ber = bereich(p.n), Rb = BOHRUNG[ber].R7, h = WELLE[ber].h6, H = BOHRUNG[ber].H7, r = WELLE[ber].r6, u = uebermass(Rb, h), u2 = uebermass(H, r);
    const q: Fe = { B: Rb, W: h, n: p.n, nameB: 'R7', nameW: 'h6' }, q2: Fe = { B: H, W: r, n: p.n, nameB: 'H7', nameW: 'r6' }, G = `Ü_g = ${u.g} µm`, K = `Ü_k = ${u.k} µm`;
    return E([
      [gegGes(`R7: ES = ${su(Rb[1])}, EI = ${su(Rb[0])}. h6: es = 0, ei = ${su(h[0])} (alles µm)`, `a) ${UG}, b) ${UK}, c) Vergleich mit H7/r6`), fe(q)],
      ['h6 liegt an der Nulllinie. Das ist die Einheitswelle. Damit trotzdem Übermass entsteht, liegt das Bohrungsfeld R7 ganz unter der Nulllinie.', fe(q, '', '', su(Rb[0]), su(Rb[1]))],
      [`a) Oberkante Welle bis Unterkante Bohrung: ${eq(`${UG} = es − EI = 0 − ${um(Rb[0])} = ${u.g} µm`)}. Minus minus gibt plus.`, fe(q, G, '', su(Rb[0]))],
      [`b) Unterkante Welle bis Oberkante Bohrung: ${eq(`${UK} = ei − ES = ${h[0] < 0 ? '−' + -h[0] : h[0]} − ${um(Rb[1])} = ${u.k} µm`)}.`, fe(q, G, K, su(h[0]), su(Rb[1]))],
      [`c) Jetzt H7/r6: ${eq(`${UG} = ${r[1]} − 0 = ${u2.g} µm`)} und ${eq(`${UK} = ${r[0]} − ${H[1]} = ${u2.k} µm`)}.`, fe(q2, `Ü_g = ${u2.g} µm`, `Ü_k = ${u2.k} µm`)],
      ['c) Also: <b>Gleich viel Übermass</b>. Die Felder liegen nur anders zur Nulllinie. Der Abstand zwischen Welle und Bohrung ist derselbe.', mitZeilen(fe(q, G, K), ['R7/h6 und H7/r6: gleicher Sitz'])],
      [`Kontrolle: ${UG} − ${UK} muss die Summe der Toleranzen sein. ${eq(`${u.g} − ${u.k} = ${u.g - u.k} µm`)} und ${eq(`${Rb[1] - Rb[0]} (R7) + ${h[1] - h[0]} (h6) = ${Rb[1] - Rb[0] + h[1] - h[0]} µm`)}.`, mitZeilen(fe(q, G, K), [`${Rb[1] - Rb[0]} + ${h[1] - h[0]} = ${u.g - u.k} µm`])],
    ]);
  },

  pv46: (p) => {
    const b = BOHRUNG[bereich(p.n)][p.B as 'H7'], w = WELLE[bereich(p.n)][p.W as WelleKl], g = w[1] - b[0], k = w[0] - b[1], q: Fe = { B: b, W: w, n: p.n, nameB: `Bohrung ${p.B}`, nameW: `Welle ${p.W}` };
    const G = `${su(g)} µm`, K = k > 0 ? `${su(k)} µm` : '';
    return E([
      [gegGes(`Bohrung ${p.B}: ES = ${su(b[1])}, EI = ${su(b[0])}. Welle ${p.W}: es = ${su(w[1])}, ei = ${su(w[0])} (µm)`, 'a) und b) zwei Differenzen, c) Pressverbindung?'), fe(q)],
      ['Die obere Zahl im Feld ist das grösste Teil, die untere das kleinste. Eine Pressverbindung muss bei jedem Paar Übermass haben. Darum prüfst du die zwei Grenzfälle.', fe(q, '', '', su(w[1]), su(b[0]))],
      [`a) Grösste Welle, kleinste Bohrung: ${eq(`es − EI = ${su(w[1])} − ${um(b[0])} = ${su(g)} µm`)}. Das ist das Paar mit dem meisten Übermass.`, fe(q, G)],
      [`b) Kleinste Welle, grösste Bohrung: ${eq(`ei − ES = ${su(w[0])} − ${um(b[1])} = ${su(k)} µm`)}. ${k > 0 ? 'Auch das lockerste Paar hat noch Übermass.' : 'Das Minus heisst: Hier ist die Welle kleiner. Es gibt Spiel.'}`, mitZeilen(fe(q, G, K, su(w[0]), su(b[1])), [`ei − ES = ${su(k)} µm`])],
      [k > 0 ? 'c) Beide Resultate sind positiv. Das Wellenfeld liegt ganz über dem Bohrungsfeld: <b>Ja, jede Welle ist grösser als jede Bohrung.</b>' : 'c) Einmal plus, einmal minus. Die Felder überlappen sich: <b>Nein, je nach Teil gibt es Spiel oder Übermass.</b> Das ist eine Übergangspassung.', fe(q, G, K, `Bohrung ${p.B}`, `Welle ${p.W}`)],
      [`Kontrolle: a) minus b) muss die Summe beider Toleranzen geben. ${eq(`${g} − ${um(k)} = ${g - k} µm`)} und ${eq(`${b[1] - b[0]} + ${w[1] - w[0]} = ${b[1] - b[0] + w[1] - w[0]} µm`)}.`, mitZeilen(fe(q, G, K), [`${b[1] - b[0]} + ${w[1] - w[0]} = ${g - k} µm`])],
    ]);
  },

  pv41: (p) => {
    const b = H7(p.n), g = p.x - b[0], k = p.x - b[1], w = g3(p.n + p.x / 1000), q: Fe = { B: b, W: [p.x, p.x], n: p.n, mm: true, nameW: 'Welle', nameB: 'Bohrung H7' };
    return E([
      [gegGes(`Welle ${l(`${w} mm`)}, Bohrung ${l(`⌀${p.n} H7`)} (${su(b[1])}/0 µm)`, `a) ${UG}, b) ${UK}, c) Wellenende, d) Geschwindigkeit`), einpr(true)],
      ['Die Welle ist gemessen, sie ist ein fester Strich. Nur die Bohrung kann verschieden gross sein. Rechne beide Grenzfälle.', fe(q)],
      [`a) Kleinste Bohrung: ${eq(`${UG} = ${w} mm − ${g3(p.n)} mm = ${g3(g / 1000)} mm = ${g} µm`)}.`, fe(q, `Ü_g = ${g} µm`, '', g3(p.n))],
      [`b) Grösste Bohrung: ${eq(`${UK} = ${w} mm − ${g3(p.n + b[1] / 1000)} mm = ${g3(k / 1000)} mm = ${k} µm`)}.`, fe(q, `Ü_g = ${g} µm`, `Ü_k = ${k} µm`, g3(p.n + b[1] / 1000))],
      ['c) Die Welle ist dicker als das Loch. Sie braucht ein schlankes Ende, das sie hineinführt: <b>Fase ≈ 5°, 2 … 3 mm lang</b>.', fase('flach', { mass: true })],
      ['c) Eine kurze Fase mit 45° bricht nur die Kante. Sie schiebt sich nicht in die Bohrung, sondern schabt Werkstoff ab. Dann hält der Sitz weniger.', fase('steil')],
      ['d) Zu schnell gepresste Flächen fressen. Darum <b>höchstens 2 mm/s</b>. Millimeter pro Minute wäre unnötig langsam.', fase('flach', { v: true })],
      [`Kontrolle: ${UG} − ${UK} muss die Toleranz H7 geben. ${eq(`${g} µm − ${k} µm = ${g - k} µm`)}. In der Tabelle steht ${su(b[1])}/0.`, fe(q, `Ü_g = ${g} µm`, `Ü_k = ${k} µm`)],
    ]);
  },

  // ---------- Fügetemperatur ----------
  pv14: (p) => {
    const r = fueg(p, 'kuehlen'), M = WERKSTOFF[p.w as Werkstoff];
    const kalt = (t: string) => wn({ zustand: 'kuehlen', dW: `⌀${p.n} ${p.kl}`, dB: `⌀${p.n} H7`, tW: t, tB: '20 °C', welle: 'Welle, gekühlt', nabe: 'Zahnrad (Schnitt)', notiz: `Beim Fügen bleiben ${p.s} µm Spiel.` });
    return E([
      [gegGes(`${l(`⌀${p.n} H7/${p.kl}`)}, H7 ${su(r.b[1])}/0, ${p.kl} ${su(r.w[1])}/${su(r.w[0])} µm, Spiel ${l(`${p.s} µm`)}, ${v('t_1 = 20 °C')}, α_l = ${aT(M.a)}`, 'a) Δd, b) Δt, c) t_2'), wn({ zustand: 'raum', dW: `⌀${p.n} ${p.kl}`, dB: `⌀${p.n} H7`, tW: '20 °C', tB: '20 °C', nabe: 'Zahnrad (Schnitt)', notiz: 'Die Welle ist grösser als die Bohrung.' })],
      [`Es muss auch im schlimmsten Fall gehen: grösste Welle in kleinste Bohrung. Also zählt das Höchstübermass: ${eq(`${UG} = ${r.w[1]} µm − 0 µm = ${r.w[1]} µm`)}.`, fe({ B: r.b, W: r.w, n: p.n, nameB: 'H7', nameW: p.kl }, `Ü_g = ${r.w[1]} µm`)],
      [`a) Nur das Übermass weg genügt nicht, sonst klemmt es sofort. Das Spiel kommt dazu: ${eq(`Δd = ${g3(r.ug)} mm + ${g3(p.s / 1000)} mm = ${g3(r.dd)} mm`)}.`, ddBalken(r.ug, p.s, `Δd = ${g3(r.dd)} mm`)],
      [`Aus Δd = α_l · d_1 · Δt willst du Δt. Teile beide Seiten durch α_l · d_1. d_1 ist das Höchstmass der Welle: ${eq(`${p.n} mm + ${g3(r.w[1] / 1000)} mm = ${g3(r.d1)} mm`)}.`, mitZeilen(kalt('t_2 = ?'), ['Δt = Δd : (α_l · d_1)'])],
      [`b) ${eq(`Δt = ${g3(r.dd)} mm : (${aT(M.a)} · ${g3(r.d1)} mm) = ${fmt(r.dt, 2)} K`)}`, mitZeilen(kalt('t_2 = ?'), [`Δt = ${fmt(r.dt, 2)} K`], R)],
      [`c) Die Welle startet bei 20 °C und wird kälter: ${eq(`t_2 = 20 °C − ${fmt(r.dt, 2)} K = ${grad(r.t2, 2)} °C`)}.`, skala({ von: 20, bis: r.t2, tv: '20 °C', tb: `${grad(r.t2, 2)} °C`, dt: `Δt = ${fmt(r.dt, 2)} K`, null0: true })],
      [`Kontrolle rückwärts: ${eq(`${aT(M.a)} · ${g3(r.d1)} mm · ${fmt(r.dt, 2)} K = ${g3(r.dd)} mm`)}. Um so viel schrumpft die Welle. Das ist genau Übermass plus Spiel.`, kalt(`t_2 = ${grad(r.t2, 0)} °C`)],
    ]);
  },

  pv15: (p) => {
    const r = fueg(p, 'erwaermen'), M = WERKSTOFF[p.w as Werkstoff];
    const w = (t: string) => wn({ zustand: 'erwaermen', dW: `⌀${p.n} ${p.kl}`, dB: `⌀${p.n} H7`, tW: '20 °C', tB: t, nabe: `Zahnrad, ${M.name}`, notiz: `Beim Fügen bleiben ${p.s} µm Spiel.` });
    return E([
      [gegGes(`${l(`⌀${p.n} H7/${p.kl}`)}, H7 ${su(r.b[1])}/0, ${p.kl} ${su(r.w[1])}/${su(r.w[0])} µm, Spiel ${l(`${p.s} µm`)}, ${v('t_1 = 20 °C')}, α_l = ${aT(M.a)}`, 'a) Δd, b) Δt, c) t_2'), w('t_2 = ?')],
      ['Wird ein Ring warm, wächst auch sein Loch. Es wächst so, als wäre es aus vollem Werkstoff. Darum gilt für die Bohrung die gleiche Formel.', kreisWachs({ d: `⌀${p.n} H7`, dd: 'Loch wächst um Δd', teil: 'Bohrung', loch: true })],
      [`Der schlimmste Fall ist die grösste Welle in der kleinsten Bohrung: ${eq(`${UG} = ${r.w[1]} µm − 0 µm = ${g3(r.ug)} mm`)}.`, fe({ B: r.b, W: r.w, n: p.n, nameB: 'H7', nameW: p.kl }, `Ü_g = ${r.w[1]} µm`)],
      [`a) Dazu kommt das Spiel zum Aufschieben: ${eq(`Δd = ${g3(r.ug)} mm + ${g3(p.s / 1000)} mm = ${g3(r.dd)} mm`)}.`, ddBalken(r.ug, p.s, `Δd = ${g3(r.dd)} mm`)],
      [`b) Nach Δt umgestellt, mit dem Mindestmass der Bohrung: ${eq(`Δt = ${g3(r.dd)} mm : (${aT(M.a)} · ${g3(r.d1)} mm) = ${fmt(r.dt, 1)} K`)}.`, mitZeilen(w('t_2 = ?'), [`Δt = ${fmt(r.dt, 1)} K`], R)],
      [`c) Das Zahnrad startet bei 20 °C und wird wärmer: ${eq(`t_2 = 20 °C + ${fmt(r.dt, 1)} K = ${fmt(r.t2, 1)} °C`)}.`, skala({ von: 20, bis: r.t2, tv: '20 °C', tb: `${fmt(r.t2, 1)} °C`, dt: `Δt = ${fmt(r.dt, 1)} K` })],
      [`Kontrolle rückwärts: ${eq(`${aT(M.a)} · ${g3(r.d1)} mm · ${fmt(r.dt, 1)} K = ${g3(r.dd)} mm`)}. Davon braucht das Übermass ${mi(r.ug)} µm. Es bleiben ${p.s} µm Spiel.`, w(`t_2 = ${fmt(r.t2, 0)} °C`)],
    ]);
  },

  pv16: (p) => {
    const dt = p.dd / (ST * p.d1), t2 = 20 - dt, d2 = p.d1 - p.dd;
    const b = (t: string, n?: string) => wn({ zustand: 'kuehlen', dW: 'd_2', tW: t, tB: '20 °C', welle: 'Kolbenbolzen', nabe: 'Kolben (Schnitt)', notiz: n ?? `d_1 = ${g3(p.d1)} mm bei 20 °C → d_2 = ${g3(d2)} mm` });
    return E([
      [gegGes(`${l(`d_1 = ${g3(p.d1)} mm`)} bei ${v('20 °C')}, ${l(`d_2 = ${g3(d2)} mm`)}, α_l = ${aT(ST)}`, `a) ${v('Δt')}, b) ${v('t_2')}`), b('t_2 = ?')],
      [`Hier ist das Mass vorher und nachher bekannt. Die Differenz ist Δd: ${eq(`${g3(p.d1)} mm − ${g3(d2)} mm = ${g3(p.dd)} mm`)}.`, mitZeilen(b('t_2 = ?'), [`Δd = ${g3(p.dd)} mm`])],
      ['In Δd = α_l · d_1 · Δt fehlt nur noch Δt. Teile beide Seiten durch α_l · d_1. Dann steht Δt allein.', mitZeilen(b('t_2 = ?'), ['Δd = α_l · d_1 · Δt', 'Δt = Δd : (α_l · d_1)'])],
      [`a) ${eq(`Δt = ${g3(p.dd)} mm : (${aT(ST)} · ${g3(p.d1)} mm) = ${fmt(dt, 2)} K`)}. Das mm kürzt sich weg.`, mitZeilen(b('t_2 = ?'), [`Δt = ${fmt(dt, 2)} K`], R)],
      [`b) Δt ist nur der Abstand auf der Skala. Der Bolzen startet bei 20 °C und wird kälter: ${eq(`t_2 = 20 °C − ${fmt(dt, 2)} K = ${grad(t2, 2)} °C`)}.`, skala({ von: 20, bis: t2, tv: '20 °C', tb: `${grad(t2, 2)} °C`, dt: `Δt = ${fmt(dt, 2)} K`, null0: true })],
      [`Kontrolle: Pro 100 K schrumpft Stahl etwa 1,2 µm je mm. ${eq(`1,2 µm · ${p.d1} · ${fmt(dt / 100, 2)} ≈ ${fmt((1.2 * p.d1 * dt) / 100, 0)} µm`)}. Verlangt sind ${mi(p.dd)} µm.`, b(`t_2 = ${grad(t2, 0)} °C`)],
    ]);
  },

  pv17: (p) => {
    const dt = p.t2 - 20, dd = aenderung(ALPHA_WAELZLAGER, p.d1, dt), D = fmt(p.d1 + dd, 3);
    const b = (t: string) => wn({ zustand: 'erwaermen', dB: t, tB: `t_2 = ${p.t2} °C`, tW: '20 °C', nabe: 'Lager-Innenring (Schnitt)' });
    return E([
      [gegGes(`${l(`d_1 = ${g3(p.d1)} mm`)} bei ${v('20 °C')}, ${v(`t_2 = ${p.t2} °C`)}, α_l = ${aT(ALPHA_WAELZLAGER)}`, `a) ${l('Δd')}, b) ${l('d_2')}`), b('d_2 = ?')],
      ['Der Innenring ist ein Ring aus Stahl. Wird er warm, wächst alles, auch das Loch. Das Loch wird also grösser und nicht kleiner.', kreisWachs({ d: `d_1 = ${p.d1} mm`, dd: 'Loch wächst um Δd', teil: 'Bohrung Innenring', loch: true })],
      [`${eq(`Δt = ${p.t2} °C − 20 °C = ${dt} K`)}. Nimm nie ${p.t2} direkt. Der Ring war vorher schon 20 °C warm.`, skala({ von: 20, bis: p.t2, tv: '20 °C', tb: `${p.t2} °C`, dt: `Δt = ${dt} K` })],
      [`a) ${eq(`Δd = ${aT(ALPHA_WAELZLAGER)} · ${g3(p.d1)} mm · ${dt} K = ${fmt(dd, 4)} mm`)}`, mitZeilen(b('d_2 = ?'), [`Δd = ${fmt(dd, 4)} mm`], R)],
      [`b) Grösser werden heisst dazuzählen: ${eq(`d_2 = ${g3(p.d1)} mm + ${fmt(dd, 4)} mm = ${D} mm`)}.`, mitZeilen(b(`d_2 = ${D}`), [`d_2 = ${D} mm`], R)],
      [`Kontrolle: Eine Wellentoleranz k6 geht bei dieser Grösse etwa 0,02 mm über das Nennmass. Das Loch ist um ${fmt(dd, 3)} mm gewachsen. Der Ring gleitet also ohne Kraft auf.`, b(`d_2 = ${D}`)],
    ]);
  },

  pv18: (p) => {
    const dt = p.t2 - 20, b = H7(p.n), w = W6(p.n, p.kl), dd = aenderung(ST, p.n, dt), g = w[1], s = dd * 1000 - g, S1 = fmt(s, 1);
    const wb = (n: string) => wn({ zustand: 'erwaermen', dW: `⌀${p.n} ${p.kl}`, dB: `⌀${p.n} H7`, tW: '20 °C', tB: `${p.t2} °C`, nabe: 'Zahnrad, Stahl', notiz: n });
    const bk = (n: number, x: string) => balken([{ v: g, t: `Übermass ${g} µm` }, { v: s, t: x }], `Δd = ${fmt(dd * 1000, 1)} µm`, n, 'Was bleibt von Δd übrig?');
    return E([
      [gegGes(`${v(`t_2 = ${p.t2} °C`)}, ${l(`⌀${p.n} H7/${p.kl}`)}, H7 ${su(b[1])}/0, ${p.kl} ${su(w[1])}/${su(w[0])} µm, α_l = ${aT(ST)}`, 'a) Δd in mm, b) Fügespiel in µm'), wb('Spiel = ?')],
      ['Sonst suchst du die Temperatur. Hier ist sie schon bekannt. Du gehst den Weg vorwärts: Temperatur, dann Δd, dann Spiel.', hebe(wb('Spiel = ?'), `${p.t2} °C`)],
      [`a) ${eq(`Δt = ${p.t2} °C − 20 °C = ${dt} K`)}. Damit ${eq(`Δd = ${aT(ST)} · ${p.n} mm · ${dt} K = ${fmt(dd, 4)} mm`)}.`, mitZeilen(wb('Spiel = ?'), [`Δd = ${fmt(dd, 4)} mm = ${fmt(dd * 1000, 1)} µm`], R)],
      [`Zuerst muss die Bohrung das Übermass einholen. Im ungünstigsten Fall ist das ${eq(`${UG} = es − EI = ${g} µm − 0 = ${g} µm`)}.`, fe({ B: b, W: w, n: p.n, nameB: 'H7', nameW: p.kl }, `Ü_g = ${g} µm`)],
      [`Der Balken ist die ganze Durchmesseränderung. Das erste Stück ist das Übermass. Nur der Rest ist Spiel.`, bk(1, 'Rest = ?')],
      [`b) ${eq(`Fügespiel = ${fmt(dd * 1000, 1)} µm − ${g} µm = ${S1} µm`)}. ${s < 20 ? 'Das ist knapp. Man muss zügig fügen.' : 'Das reicht zum Aufschieben.'}`, mitZeilen(bk(2, `Spiel ${S1} µm`), [`Fügespiel = ${S1} µm`], R)],
      [`Kontrolle: Mit dem kleinsten Übermass ${eq(`${w[0]} − ${b[1]} = ${w[0] - b[1]} µm`)} wäre das Spiel ${fmt(dd * 1000 - w[0] + b[1], 1)} µm. Das ist mehr. ${S1} µm ist also wirklich der ungünstigste Fall.`, wb(`Spiel mindestens ${S1} µm`)],
    ]);
  },

  pv19: (p) => {
    const r = fueg({ ...p, w: 'stahl' }, 'kuehlen'), F = r.ug / (ST * r.d1);
    const b = (t: string) => wn({ zustand: 'kuehlen', dW: `⌀${p.n} ${p.kl}`, dB: `⌀${p.n} H7`, tW: t, tB: '20 °C', welle: 'Welle, Stahl', nabe: 'Zahnrad (Schnitt)' });
    return E([
      [gegGes(`Tim: ${eq(`Δt = ${UG} : (α_l · d_1) = ${fmt(F, 1)} K`)} und ${eq(`t_2 = −${fmt(F, 1)} °C`)}. Fügespiel ${l(`${p.s} µm`)}, Raum ${v('20 °C')}`, 'a) Tims Fehler, b) t_2 richtig'), b('t_2 = ?')],
      [`Prüfe Tims ersten Schritt. Er teilt nur ${UG} = ${g3(r.ug)} mm. Dann wäre die Welle genau gleich gross wie die Bohrung. Das verlangte Spiel fehlt.`, ddBalken(r.ug, p.s, 'Δd = ?', 1)],
      ['Prüfe den zweiten Schritt. Tim setzt t_2 = −Δt. So würde die Welle bei 0 °C starten. Sie liegt aber bei 20 °C in der Werkstatt.', skala({ von: 0, bis: -F, tv: '0 °C (falsch)', tb: `−${fmt(F, 1)} °C`, dt: 'Tims Weg' })],
      ['a) Es sind also zwei Fehler: <b>Fügespiel und Raumtemperatur vergessen</b>. Das Höchstübermass hat er richtig genommen.', b('t_2 = ?')],
      [`b) Richtig: ${eq(`Δd = ${g3(r.ug)} mm + ${g3(p.s / 1000)} mm = ${g3(r.dd)} mm`)}.`, ddBalken(r.ug, p.s, `Δd = ${g3(r.dd)} mm`)],
      [`b) ${eq(`Δt = ${g3(r.dd)} mm : (${aT(ST)} · ${g3(r.d1)} mm) = ${fmt(r.dt, 1)} K`)}`, mitZeilen(b('t_2 = ?'), [`Δt = ${fmt(r.dt, 1)} K`], R)],
      [`b) Vom richtigen Start aus: ${eq(`t_2 = 20 °C − ${fmt(r.dt, 1)} K = ${grad(r.t2)} °C`)}.`, skala({ von: 20, bis: r.t2, tv: '20 °C', tb: `${grad(r.t2)} °C`, dt: `Δt = ${fmt(r.dt, 1)} K`, null0: true })],
      [`Kontrolle: Das Spiel allein braucht ${eq(`${g3(p.s / 1000)} mm : (${aT(ST)} · ${g3(r.d1)} mm) = ${fmt(r.dt - F, 1)} K`)}. Tims ${fmt(F, 1)} K und diese ${fmt(r.dt - F, 1)} K geben zusammen ${fmt(r.dt, 1)} K.`, mitZeilen(b(`${grad(r.t2)} °C`), [`${fmt(F, 1)} K + ${fmt(r.dt - F, 1)} K ≈ ${fmt(r.dt, 1)} K`])],
    ]);
  },

  pv20: (p) => {
    const g = uebermass(H7(p.n), W6(p.n, p.kl)).g / 1000, dd = g + p.s / 1000, dN = aenderung(ST, p.n, p.tN - 20), dW = p.n + W6(p.n, p.kl)[1] / 1000, re = dd - dN, dt = re / (ST * dW), t = 20 - dt;
    const b = (x: string) => wn({ zustand: 'beide', dW: `⌀${p.n} ${p.kl}`, dB: `⌀${p.n} H7`, tW: x, tB: `${p.tN} °C`, welle: 'Welle, gekühlt', nabe: 'Zahnrad, erwärmt' });
    const bk = (n: number) => balken([{ v: dN, t: `Zahnrad ${fmt(dN, 4)} mm`, f: WARM }, { v: re, t: n > 1 ? `Welle ${fmt(re, 4)} mm` : 'Welle ?', f: KALT }], `Δd = ${g3(dd)} mm`, n, 'Zahnrad und Welle teilen sich Δd');
    return E([
      [gegGes(`${l(`⌀${p.n} H7/${p.kl}`)}, es = ${su(mi(g))} µm, EI = 0, Spiel ${l(`${p.s} µm`)}, Zahnrad ${v(`${p.tN} °C`)}, Raum ${v('20 °C')}, α_l = ${aT(ST)}`, 'a) Δd gesamt, b) Δd Zahnrad, c) t_W'), b('t_W = ?')],
      [`a) Übermass plus Spiel wie immer: ${eq(`Δd = ${g3(g)} mm + ${g3(p.s / 1000)} mm = ${g3(dd)} mm`)}. So viel müssen beide Teile zusammen schaffen.`, ddBalken(g, p.s, `Δd = ${g3(dd)} mm`)],
      [`b) Das Zahnrad wird ${eq(`${p.tN} °C − 20 °C = ${p.tN - 20} K`)} wärmer: ${eq(`Δd = ${aT(ST)} · ${p.n} mm · ${p.tN - 20} K = ${fmt(dN, 4)} mm`)}.`, bk(1)],
      [`Der Rest bleibt für die Welle: ${eq(`${g3(dd)} mm − ${fmt(dN, 4)} mm = ${fmt(re, 4)} mm`)}. Es ist egal, ob das Loch wächst oder die Welle schrumpft. Beides gibt Platz.`, bk(2)],
      [`Welle mit ${eq(`d_1 = ${g3(dW)} mm`)}: ${eq(`Δt = ${fmt(re, 4)} mm : (${aT(ST)} · ${g3(dW)} mm) ≈ ${fmt(dt, 1)} K`)}.`, mitZeilen(b('t_W = ?'), [`Δt = ${fmt(dt, 1)} K`], R)],
      [`c) ${eq(`t_W = 20 °C − ${fmt(dt, 1)} K = ${grad(t)} °C`)}`, skala({ von: 20, bis: t, tv: '20 °C', tb: `${grad(t)} °C`, dt: `Δt = ${fmt(dt, 1)} K`, null0: true })],
[`Kontrolle rückwärts: Die Welle schrumpft um ${eq(`${aT(ST)} · ${g3(dW)} mm · ${fmt(dt, 1)} K = ${fmt(re, 4)} mm`)}. Mit den ${fmt(dN, 4)} mm vom Zahnrad gibt das ${g3(dd)} mm. Genau so viel war verlangt.`, b(`t_W = ${grad(t, 0)} °C`)],
    ]);
  },

  pv21: (p) => {
    const je = 1.2 * p.d, ges = (je * p.k) / 100;
    const b = (t: string) => wn({ zustand: 'erwaermen', dB: `⌀${p.d}`, tB: t, tW: '20 °C', nabe: 'Nabe, Stahl' });
    const t = (n: number, h: number): Bild => () => tabelle('Faustregel in drei Zeilen', [['Durchmesser', 'wärmer um', 'wächst um'], ['1 mm', '100 K', '1,2 µm'], [`${p.d} mm`, '100 K', n > 1 ? `${fmt(je)} µm` : '?'], [`${p.d} mm`, n > 2 ? `${p.k} K` : '?', `${fmt(ges)} µm`]], [180, 180, 200], h);
    return E([
      [gegGes(`Bohrung ${l(`⌀${p.d} mm`)}, nötig ${l(`Δd = ${fmt(ges / 1000, 3)} mm`)}, Faustregel ${l('1,2 µm je mm')} und 100 K`, v('Δt')), b('Δt ≈ ?')],
      [`Rechne in µm, dann gibt es keine kleinen Kommazahlen: ${eq(`${fmt(ges / 1000, 3)} mm = ${fmt(ges)} µm`)}.`, t(1, 3)],
      [`Was schaffen 100 K? Jeder Millimeter bringt 1,2 µm: ${eq(`1,2 µm · ${p.d} = ${fmt(je)} µm`)}.`, t(2, 2)],
      [`Wie oft passt das in die nötige Änderung? ${eq(`${fmt(ges)} µm : ${fmt(je)} µm = ${fmt(p.k / 100)}`)}. Du brauchst also ${fmt(p.k / 100)}-mal 100 K.`, t(2, 3)],
      [`${eq(`Δt ≈ ${fmt(p.k / 100)} · 100 K = ${p.k} K`)}`, mitZeilen(b(`Δt ≈ ${p.k} K`), [`Δt ≈ ${p.k} K`], R)],
      [`Kontrolle mit α_l: ${eq(`${aT(ST)} · ${p.d} mm · ${p.k} K = ${fmt(aenderung(ST, p.d, p.k), 3)} mm`)}. Verlangt sind ${fmt(ges / 1000, 3)} mm. Die Nabe wird ab 20 °C etwa ${p.k + 20} °C warm.`, skala({ von: 20, bis: 20 + p.k, tv: '20 °C', tb: `${20 + p.k} °C`, dt: `Δt ≈ ${p.k} K` })],
    ]);
  },

  pv42: (p) => {
    const r = fueg(p, 'kuehlen'), M = WERKSTOFF[p.w as Werkstoff], km = kuehlmittel(r.t2);
    const b = (t: string) => wn({ zustand: 'kuehlen', dW: `⌀${p.n} ${p.kl}`, dB: `⌀${p.n} H7`, tW: t, tB: '20 °C', welle: `Welle, ${M.name}`, nabe: 'Zahnrad (Schnitt)' });
    const MK: [number, string, string][] = [[-30, 'Gefrier-', 'schrank −30'], [-79, 'Trockeneis', '−79 °C'], [-196, 'Stickstoff', '−196 °C']];
    const sk = (gelb: boolean) => skala({ von: 20, bis: r.t2, tv: '20 °C', tb: `${grad(r.t2)} °C`, dt: `ΔT = ${fmt(r.dt, 1)} K`, marken: MK.map((m) => [...m, gelb && kuehlmittel(m[0]) === km] as [number, string, string, boolean]) });
    return E([
      [gegGes(`${l(`⌀${p.n} H7/${p.kl}`)}, H7 ${su(r.b[1])}/0, ${p.kl} ${su(r.w[1])}/${su(r.w[0])} µm, Spiel ${l(`${p.s} µm`)}, ${v('20 °C')}, α = ${aT(M.a)}`, 'a) Δd, b) ΔT, c) t_2, d) Kühlmittel'), b('t_2 = ?')],
      ['Lass dich von den Zeichen nicht stören. Machine World schreibt d_0 und ΔT, das Tabellenbuch d_1 und Δt. Gemeint ist das Gleiche: Startmass und Temperaturänderung.', hebe(b('t_2 = ?'), `⌀${p.n} ${p.kl}`)],
      [`a) Höchstübermass plus Spiel: ${eq(`Δd = ${g3(r.ug)} mm + ${g3(p.s / 1000)} mm = ${g3(r.dd)} mm`)}.`, ddBalken(r.ug, p.s, `Δd = ${g3(r.dd)} mm`)],
      [`b) d_0 ist die grösste Welle, ${g3(r.d1)} mm: ${eq(`ΔT = ${g3(r.dd)} mm : (${aT(M.a)} · ${g3(r.d1)} mm) = ${fmt(r.dt, 1)} K`)}.`, mitZeilen(b('t_2 = ?'), [`ΔT = ${fmt(r.dt, 1)} K`], R)],
      [`c) ${eq(`t_2 = 20 °C − ${fmt(r.dt, 1)} K = ${grad(r.t2)} °C`)}. Mindestens so kalt muss die Welle werden.`, sk(false)],
      [`d) Suche das erste Kühlmittel, das mindestens ${grad(r.t2)} °C erreicht: <b>${km}</b>.`, sk(true)],
      [km === 'Gefrierschrank' ? 'Trockeneis ginge auch. Es ist aber aufwendiger und gefährlicher als nötig. Man nimmt das einfachste Mittel, das reicht.' : km === 'Trockeneis' ? 'Der Gefrierschrank hört bei −30 °C auf. Dann klemmt die Welle noch. Stickstoff ginge, ist aber unnötig kalt.' : 'Trockeneis hört bei −79 °C auf. Dann hat die Welle noch zu wenig oder gar kein Spiel. Nur Stickstoff ist kalt genug.', sk(true)],
      [`Kontrolle rückwärts: ${eq(`${aT(M.a)} · ${g3(r.d1)} mm · ${fmt(r.dt, 1)} K = ${g3(r.dd)} mm`)}. Minus ${mi(r.ug)} µm Übermass bleiben ${p.s} µm Spiel.`, b(`t_2 = ${grad(r.t2, 0)} °C`)],
    ]);
  },

  pv43: (p) => {
    const r = fueg({ ...p, w: 'stahl' }, 'erwaermen');
    const b = (t: string) => wn({ zustand: 'erwaermen', dW: `⌀${p.n} ${p.kl}`, dB: `⌀${p.n} H7`, tW: '20 °C', tB: t, welle: 'Welle, Stahl', nabe: 'Nabe, Stahl (Schnitt)' });
    return E([
      [gegGes(`${l(`⌀${p.n} H7/${p.kl}`)}, H7 ${su(r.b[1])}/0, ${p.kl} ${su(r.w[1])}/${su(r.w[0])} µm, Spiel ${l(`${p.s} µm`)}, α = ${aT(ST)}`, 'a) Was ist Schrumpfen? b) Δd, c) ΔT'), b('ΔT = ?')],
      ['a) Der Name sagt, was am Schluss passiert. Das Teil, das schrumpft, war vorher warm: <b>Aussenteil erwärmen, es zieht sich beim Abkühlen zusammen</b>.', hebe(b('ΔT = ?'), 'ΔT = ?')],
      ['Wird das Innenteil gekühlt, dehnt es sich am Schluss. Das heisst darum Dehnen und nicht Schrumpfen.', wn({ zustand: 'kuehlen', tW: 'kalt', tB: '20 °C', nabe: 'Nabe (Schnitt)', notiz: 'Zum Vergleich: Dehnverbindung' })],
      [`b) Eine Serie hat verschieden grosse Teile. Auch die grösste Welle muss in die kleinste Bohrung: ${eq(`${UG} = ${r.w[1]} µm − 0 = ${r.w[1]} µm`)}.`, fe({ B: r.b, W: r.w, n: p.n, nameB: 'H7', nameW: p.kl }, `Ü_g = ${r.w[1]} µm`)],
      [`b) Mit dem Spiel: ${eq(`Δd = ${g3(r.ug)} mm + ${g3(p.s / 1000)} mm = ${g3(r.dd)} mm`)}.`, ddBalken(r.ug, p.s, `Δd = ${g3(r.dd)} mm`)],
      [`c) ${eq(`ΔT = ${g3(r.dd)} mm : (${aT(ST)} · ${g3(r.d1)} mm) = ${fmt(r.dt, 1)} K`)}`, mitZeilen(b(`ΔT = ${fmt(r.dt, 1)} K`), [`ΔT = ${fmt(r.dt, 1)} K`], R)],
      [`Verwechsle das nicht mit der Ofentemperatur. Von 20 °C aus wird die Nabe etwa ${fmt(20 + r.dt, 0)} °C warm.`, skala({ von: 20, bis: 20 + r.dt, tv: '20 °C', tb: `${fmt(20 + r.dt, 0)} °C`, dt: `ΔT = ${fmt(r.dt, 1)} K` })],
      [`Kontrolle: 1,2 µm je mm und 100 K geben ${eq(`1,2 µm · ${p.n} · ${fmt(r.dt / 100, 2)} ≈ ${fmt((1.2 * p.n * r.dt) / 100, 0)} µm`)}. Verlangt sind ${mi(r.dd)} µm.`, b(`${fmt(20 + r.dt, 0)} °C`)],
    ]);
  },
};
