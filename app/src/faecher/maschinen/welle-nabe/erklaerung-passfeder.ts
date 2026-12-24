// Bild-Erklärung Welle-Nabe, Karten «Passfeder» (wn8–wn13, wn41, wn42) und «Pressung» (wn14–wn21).
// Masse nach Tabellenbuch S. 253, Rechenweg nach Rechenbuch S. 181 und Tabellenbuch S. 233.
import type { SchrittMap } from '../../../core/erklaerung';
import { formelZeile } from '../../../core/formel';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import * as X from './erklaerung-bilder';
import { NENNLAENGEN, RE, feder, federB, fu, htrNabe, ltr, nennlaenge, pvorh, pzul, type Feder, type Form } from './rechnen';

const N = (x: number) => `${fmt(x, 0)} N`, P = (x: number) => `${fmt(x, 1)} N/mm²`;
/** Zahl x so genau anzeigen, dass die Rechnung mit der angezeigten Zahl dasselbe Resultat (z Stellen) gibt. */
export const genau = (x: number, rechne: (v: number) => number, z: number, ab = 0): string => {
  for (let d = ab; d < 5; d++) if (fmt(rechne(Number(x.toFixed(d))), z) === fmt(rechne(x), z)) return fmt(x, d);
  return fmt(x, 5);
};
/** Anzahl angezeigter Nachkommastellen. */
export const stellen = (t: string): number => (t.split(',')[1] ?? '').length;
/** Kraft und p_zul so genau anzeigen, dass F : (h · p) mit beiden angezeigten Zahlen das Resultat (z Stellen) gibt. */
const paar = (F: number, pz: number, h: number, z: number): [string, string] => {
  for (let d = 0; d < 5; d++) for (const e of [1, 2, 3]) if (fmt(Number(F.toFixed(d)) / (h * Number(pz.toFixed(e))), z) === fmt(F / (h * pz), z)) return [fmt(F, d), fmt(pz, e)];
  return [fmt(F, 5), fmt(pz, 5)];
};
const erg = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z, { resultat: true });
const kurz = (w: string) => w.replace(' (vergütet)', '');

/** Alle Zwischenwerte einer Verbindung. */
const werte = (fe: Feder, d1: number, form: Form, lv: number, Mt: number) => {
  const Fu = fu(Mt, d1), ht = htrNabe(fe.h, fe.t1), lt = ltr(form, lv, fe.b), pv = pvorh(Fu, ht, lt);
  return { Fu, ht, lt, pv, A: ht * lt, Ft: `${genau(Fu, (v) => v / (ht * lt), 1)} N`, dm: `${fmt(d1 / 1000, 3)} m`, h: `${fmt(ht)} mm`, A2: `${fmt(ht * lt, 1)} mm²` };
};
/** Drei Nennlängen: zu kurz, passt, unnötig lang. */
const nennTab = (lw: number, fe: Feder): Bild => {
  const i = NENNLAENGEN.indexOf(lw), v = NENNLAENGEN[i - 1], n = NENNLAENGEN[i + 1];
  return X.tab(['Nennlänge l', 'Urteil'], [[`${v} mm`, v < fe.lMin ? 'gibt es für diese Feder nicht' : 'zu kurz'], [`${lw} mm`, 'passt'], [`${n} mm`, 'länger als nötig']], [[2]], [1, 1.7]);
};
const FORMTEXT: Record<string, string> = { A: 'Form A hat runde Enden', B: 'Form B hat gerade Enden', C: 'Form C hat runde Enden und eine Bohrung' };

export const PASSFEDER: SchrittMap = {
  wn8: (p: { d1: number }) => {
    const x = feder(p.d1), sp = x.t1 + x.t2 - x.h;
    return E([
      [gegGes(l(`d_1 = ${p.d1} mm`), 'b, h, t_1 und t_2 der Passfeder'), hebe(X.roh('wn8', p), 'd_1')],
      ['Welche Zeile gilt, bestimmt nur der Wellendurchmesser. Suche ihn in der Spalte «über … bis». Eine dicke Welle bekommt eine grössere Feder.', X.federTab(p.d1, [0])],
      [`${p.d1} mm ist mehr als ${x.von} mm und höchstens ${x.bis} mm. ${p.d1 === x.bis ? `Achtung Grenze: «bis ${x.bis}» schliesst ${x.bis} mm noch ein.` : 'Also gilt die gelbe Zeile.'}`, X.federTab(p.d1)],
      [`Die ersten zwei Werte gehören zur Feder: ${l(`b = ${x.b} mm`)} breit und ${l(`h = ${x.h} mm`)} hoch.`, X.nut({ b: `b = ${x.b}`, h: `h = ${x.h}` })],
      [`Die anderen zwei gehören zu den Nuten: ${l(`t_1 = ${fmt(x.t1)} mm`)} tief in der Welle, ${l(`t_2 = ${fmt(x.t2)} mm`)} tief in der Nabe. Beide misst man von der Fuge aus.`, X.nut({ t1: `t_1 = ${fmt(x.t1)}`, t2: `t_2 = ${fmt(x.t2)}` })],
      [`Kontrolle: Beide Nuten zusammen sind ${fmt(x.t1)} + ${fmt(x.t2)} = ${fmt(x.t1 + x.t2)} mm tief. Das sind ${fmt(sp)} mm mehr als ${l(`h = ${x.h} mm`)}. Dieses Spiel über dem Rücken muss es geben.`, X.nut({ h: `h = ${x.h}`, spiel: `${fmt(sp)} mm Spiel` })],
    ]);
  },
  wn9: (p: { d1: number; form: Form; l: number }) => {
    const x = feder(p.d1), lt = ltr(p.form, p.l, x.b), ht = htrNabe(x.h, x.t1), rund = p.form !== 'B';
    return E([
      [gegGes(`${l(`d_1 = ${p.d1} mm`)}, Form ${p.form}, ${l(`l = ${p.l} mm`)}`, 'a) tragende Länge l_tr, b) tragende Höhe h_tr in der Nabe'), X.roh('wn9', p)],
      [`Aus dem Tabellenbuch brauchst du drei Masse: ${l(`b = ${x.b} mm`)}, ${l(`h = ${x.h} mm`)} und ${l(`t_1 = ${fmt(x.t1)} mm`)}.`, X.federTab(p.d1, [1, 2, 3])],
      [rund ? `${FORMTEXT[p.form]}. An der Rundung liegt die Feder nicht flach an der Nut an. Dort trägt sie nicht (rot).` : 'Form B hat gerade Enden. Die Seite liegt von Anfang bis Ende flach an. Sie trägt ganz (orange).', X.oben({ form: p.form, l: `l = ${p.l}`, ltr: 'l_tr = ?', enden: true })],
      [rund ? `a) Links und rechts fehlt je eine halbe Breite, zusammen ein ganzes b: ${eq(`l_tr = ${p.l} mm − ${x.b} mm = ${l(`${lt} mm`)}`)}.` : `a) Nichts abziehen: ${eq(`l_tr = l = ${l(`${lt} mm`)}`)}. Das «− b» gilt nur bei runden Enden.`, erg(X.oben({ form: p.form, l: `l = ${p.l}`, b: `b = ${x.b}`, ltr: `l_tr = ${lt}`, enden: true }), rund ? `l_tr = l − b = ${p.l} − ${x.b} = ${lt} mm` : `l_tr = l = ${lt} mm`)],
      ['Nun die Höhe: Unten steckt die Feder bis t_1 in der Welle. Nur was darüber herausschaut, kann die Nabe schieben (orange).', X.nut({ h: `h = ${x.h}`, t1: `t_1 = ${fmt(x.t1)}`, htr: 'h_tr = ?', nabe: true })],
      [`b) ${eq(`h_tr = ${x.h} mm − ${fmt(x.t1)} mm = ${l(`${fmt(ht)} mm`)}`)}.`, erg(X.nut({ h: `h = ${x.h}`, t1: `t_1 = ${fmt(x.t1)}`, htr: `h_tr = ${fmt(ht)}`, nabe: true }), `h_tr = h − t_1 = ${x.h} − ${fmt(x.t1)} = ${fmt(ht)} mm`)],
      [`Kontrolle: ${ht === x.t1 ? 'Beide Teile sind hier gleich hoch' : `In der Nabe trägt weniger (${fmt(ht)} mm) als in der Welle (${fmt(x.t1)} mm)`}. Zusammen: ${fmt(ht)} + ${fmt(x.t1)} = ${x.h} mm = h. Gerechnet wird mit der Fläche in der Nabe.`, X.druck({ l: `l_tr = ${lt}`, h: fmt(ht) })],
    ]);
  },
  wn10: (p: { r: ('A' | 'B' | 'C')[]; q: 'A' | 'B' | 'C' }) => {
    const i = p.r.indexOf(p.q), kasten = (n: number): [number, number, number, number] => [30 + n * 200, 76, 180, 78], b = X.roh('wn10', p);
    const merk = { A: 'runde Enden und keine Bohrung', B: 'gerade Enden', C: 'runde Enden und eine Bohrung' }, nah = p.q === 'A' ? 'C' : 'A';
    return E([
      ['Schau bei jeder Feder zuerst die Enden an: rund oder gerade? Dann suche eine Bohrung. Mehr brauchst du nicht.', b],
      [`a) Form ${p.q} hat ${merk[p.q]}. Das trifft auf <b>${X.richtig('wn10', p, 0)}</b> zu.`, X.feld(b, kasten(i))],
      [`Leicht zu verwechseln: Nummer ${p.r.indexOf(nah) + 1} ist Form ${nah}. Sie hat ${merk[nah]}.`, X.feld(b, kasten(p.r.indexOf(nah)))],
      ['b) Die Nut in der Welle muss gleich runde Enden haben. Der <b>Langlochfräser</b> steht senkrecht, taucht ein und fährt längs. Sein Radius gibt die Rundung.', X.oben({ form: 'A', fraeser: true })],
      ['Der Scheibenfräser rollt längs über die Welle. Von oben gesehen gibt das gerade Enden. Das passt zu Form B.', X.oben({ form: 'B' })],
      ['c) Schiebt man die Nabe, würde sie die Feder mitziehen. Darum ist die Bohrung «für eine Halteschraube in der Nut». Sie hält die Feder in der Welle.', X.schieberad],
    ]);
  },
  wn11: (p: { b: number; l: number; form: string }) => {
    const x = federB(p.b), form = p.form === 'AB' ? 'ein Ende rund, eines gerade' : p.form === 'A' ? 'beide Enden rund' : 'beide Enden gerade';
    const t = (hell: [number, number?][], voll: boolean) => X.tab(['Zeichen', 'Bedeutung'], [[p.form, voll ? form : 'Form'], [String(p.b), voll ? 'Breite b' : '?'], [String(x.h), voll ? 'Höhe h' : '?'], [String(p.l), voll ? 'Länge l' : '?']], hell, [1, 1.9]);
    return E([
      [gegGes(`«DIN 6885-${p.form} ${p.b} × ${x.h} × ${p.l}»`, 'b, h, l und der passende Wellendurchmesser'), t([], false)],
      ['Die Reihenfolge ist immer gleich: zuerst der Querschnitt, dann die Länge. Also Breite × Höhe × Länge.', t([[2], [3], [4]], true)],
      [`a) ${l(`b = ${p.b} mm`)} und b) ${l(`h = ${x.h} mm`)} siehst du, wenn du auf das Ende der Welle schaust.`, X.nut({ b: `b = ${p.b}`, h: `h = ${x.h}` })],
      [`c) ${l(`l = ${p.l} mm`)} läuft längs der Welle. Der Buchstabe ${p.form} sagt: ${form}.`, X.oben({ form: p.form, l: `l = ${p.l}`, b: `b = ${p.b}` })],
      [`d) Suche ${p.b} × ${x.h} in der Tabelle und lies links ab: <b>über ${x.von} bis ${x.bis} mm</b>. In diesen Bereich gehört diese Feder.`, X.federTab(x.bis, [0, 1, 2])],
      [`Kontrolle: ${p.l} mm ist die Länge, nicht der Wellendurchmesser. Diese Feder gibt es von ${x.lMin} bis ${x.lMax} mm Länge. ${p.l} mm liegt darin.`, X.oben({ form: p.form, l: `l = ${p.l}` })],
    ]);
  },
  wn12: () => E([
    ['Die Buchstaben sind Toleranzen für die Nutbreite b. Die Frage ist immer: Ist die Nut enger oder weiter als die Feder?', hebe(X.roh('wn12', { o: [] }), 'b')],
    ['Zuerst die Feder. Sie ist gezogen und hat h9: höchstens so breit wie das Nennmass. Beispiel mit 8 mm.', X.sitz('P9', 'P9', 1)],
    ['a) P9 liegt ganz unter der Nulllinie. Beide Nuten sind also schmaler als 8 mm. Die Feder klemmt meistens: <b>fester Sitz</b>.', X.sitz('P9', 'P9')],
    ['b) Den nimmt man «bei wechselnder Belastung». Hätte die Feder Luft, würde sie bei jedem Richtungswechsel an die andere Seite schlagen.', X.nut({ F: 'F_u', nabe: true, welle: true })],
    ['c) N9 und JS9 liegen höher als P9. Die Nuten sind etwas breiter. Man kann die Nabe von Hand oder mit leichten Schlägen aufschieben: <b>leichter Sitz</b>.', X.sitz('N9', 'JS9')],
    ['Ein Gleitsitz ist das noch nicht. Zum Verschieben braucht es immer Spiel, zum Beispiel H9. Dieses Feld liegt ganz über der Nulllinie.', X.sitz('H9', 'H9')],
  ]),
  wn13: (p: { d1: number; l: number; Mt: number; f: 'ltr' | 'htr' | 'fu' }) => {
    const x = feder(p.d1), w = werte(x, p.d1, 'A', p.l, p.Mt), z = X.richtig('wn13', p, 0);
    const mia = p.f === 'fu' ? w.pv / 2 : p.f === 'ltr' ? pvorh(w.Fu, w.ht, p.l) : pvorh(w.Fu, x.h, w.lt);
    const gut = (k: string, falsch: string, ok: string) => (p.f === k ? `<b>Hier ist der Fehler.</b> ${falsch}` : ok);
    return E([
      [gegGes(`${m(`M_t = ${p.Mt} N·m`)}, ${l(`d_1 = ${p.d1} mm`)}, Form A ${x.b} × ${x.h} × ${p.l}, ${l(`t_1 = ${fmt(x.t1)} mm`)}`, 'a) falsche Zeile, b) richtiges p_vorh'), X.roh('wn13', p)],
      // Alle vier Formeln zeigen: Die automatische Zeile fehlt je nach Fehler oder verrät ihn.
      [formelZeile(['F_u = M_t · 2 : d_1', 'l_tr = l − b', 'h_tr = h − t_1', 'p_vorh = F_u : (h_tr · l_tr)']), X.roh('wn13', p)],
      [`Prüfe Zeile 1. Der Hebelarm ist der Radius, also d_1 : 2. Darum steht «· 2» in der Formel. ${gut('fu', 'Mia hat mit dem ganzen Durchmesser gerechnet.', 'Zeile 1 stimmt.')}`, X.hebel({ M: `M_t = ${p.Mt} N·m`, r: 'r = d_1 : 2', F: `F_u = ${N(w.Fu)}`, feder: true })],
      [`Prüfe Zeile 2. Form A hat runde Enden, sie tragen nicht. ${gut('ltr', `Mia hat die ganze Länge ${p.l} mm genommen.`, `${p.l} − ${x.b} = ${w.lt} mm stimmt.`)}`, X.oben({ form: 'A', l: `l = ${p.l}`, ltr: `l_tr = ${w.lt}`, enden: true })],
      [`Prüfe Zeile 3. In der Nabe steckt nur der obere Teil der Feder. ${gut('htr', `Mia hat die ganze Höhe ${x.h} mm genommen.`, `${x.h} − ${fmt(x.t1)} = ${w.h} stimmt.`)}`, X.nut({ h: `h = ${x.h}`, t1: `t_1 = ${fmt(x.t1)}`, htr: `h_tr = ${fmt(w.ht)}`, nabe: true })],
      [`a) Der Fehler ist in <b>${z}</b>. Zeile 4 teilt richtig. Sie bekommt nur eine falsche Zahl von oben. Diese Werte sind richtig:`, X.druck({ l: `l_tr = ${w.lt} mm`, h: w.h, F: w.Ft })],
      [`b) ${eq(`p_vorh = ${w.Ft} : (${w.h} · ${w.lt} mm) = <b>${P(w.pv)}</b>`)}`, erg(X.druck({ l: `l_tr = ${w.lt} mm`, h: w.h, A: `A = ${w.A2}`, F: w.Ft }), 'p_vorh = F_u : (h_tr · l_tr)', `= ${w.Ft} : ${w.A2} = ${P(w.pv)}`)],
      ['Kontrolle: Richtig ist mehr Druck, als Mia hatte. Ihr Fehler ist gefährlich. Die Verbindung sieht auf dem Papier besser aus, als sie ist.', X.balken('Flächenpressung p_vorh', [{ t: 'Mia', v: mia, w: P(mia), f: 'L' }, { t: 'richtig', v: w.pv, w: P(w.pv) }])],
    ]);
  },
  wn14: (p: { d1: number; form: Form; l: number; Mt: number; nabe: string; fed: string; v: number }) => {
    const x = feder(p.d1), w = werte(x, p.d1, p.form, p.l, p.Mt), pn = pzul(RE[p.nabe], p.v), pf = pzul(RE[p.fed], p.v), k = Math.min(pn, pf), ok = k >= w.pv, gl = pn === pf;
    const bal = (g?: number) => X.balken('Vorhanden und zulässig', [{ t: 'p_vorh', v: w.pv, w: P(w.pv) }, { t: `p_zul Nabe, ${kurz(p.nabe)}`, v: pn, w: P(pn), f: 'M' }, { t: `p_zul Feder, ${kurz(p.fed)}`, v: pf, w: P(pf), f: 'M' }], g);
    return E([
      [gegGes(`${l(`d_1 = ${p.d1} mm`)}, ${m(`M_t = ${p.Mt} N·m`)}, Feder ${p.form} ${x.b} × ${x.h} × ${p.l}, v = ${fmt(p.v)}, R_e = ${RE[p.nabe]} und ${RE[p.fed]} N/mm²`, 'F_u, p_vorh, p_zul (Welle/Nabe und Feder), hält es?'), X.roh('wn14', p)],
      ['Dein Weg: Das Moment gibt eine Kraft. Die Kraft drückt auf eine kleine Fläche. Dieser Druck muss kleiner sein, als der Werkstoff erträgt.', X.nut({ F: 'F_u', nabe: true, welle: true })],
      [`a) Der Hebelarm geht bis zur Fuge, also ${l('d_1 : 2')}. ${eq(`F_u = ${p.Mt} N·m · 2 : ${w.dm} = ${f(N(w.Fu))}`)}. Mit d_1 in Meter kommt Newton heraus.`, erg(X.hebel({ M: `M_t = ${p.Mt} N·m`, r: 'd_1 : 2', F: 'F_u = ?', feder: true }), 'F_u = M_t · 2 : d_1', `= ${p.Mt} N·m · 2 : ${w.dm} = ${N(w.Fu)}`)],
      [`Die Nabe berührt nur den oberen Teil der Feder: ${eq(`h_tr = ${x.h} − ${fmt(x.t1)} = ${l(w.h)}`)}. t_1 steht im Tabellenbuch.`, X.nut({ h: `h = ${x.h}`, t1: `t_1 = ${fmt(x.t1)}`, htr: `h_tr = ${fmt(w.ht)}`, nabe: true })],
      [`${FORMTEXT[p.form]}: ${p.form === 'B' ? `Sie trägt ganz, ${eq(`l_tr = ${l(`${w.lt} mm`)}`)}.` : eq(`l_tr = ${p.l} − ${x.b} = ${l(`${w.lt} mm`)}`) + '. Die Rundungen zählen nicht.'}`, X.oben({ form: p.form, l: `l = ${p.l}`, ltr: `l_tr = ${w.lt}`, enden: true })],
      [`b) ${eq(`p_vorh = ${w.Ft} : (${w.h} · ${w.lt} mm) = <b>${P(w.pv)}</b>`)}. So stark wird jeder mm² gedrückt.`, erg(X.druck({ l: `l_tr = ${w.lt} mm`, h: w.h, A: `A = ${w.A2}`, F: w.Ft }), `p_vorh = ${w.Ft} : ${w.A2}`, `= ${P(w.pv)}`)],
      [`Erlaubt ist nur ein Teil von R_e. c) ${eq(`${RE[p.nabe]} : ${fmt(p.v)} = ${P(pn)}`)} für Welle/Nabe, d) ${eq(`${RE[p.fed]} : ${fmt(p.v)} = ${P(pf)}`)} für die Feder.`, erg(bal(), `Welle/Nabe: ${RE[p.nabe]} : ${fmt(p.v)} = ${P(pn)}`, `Feder: ${RE[p.fed]} : ${fmt(p.v)} = ${P(pf)}`)],
      [`e) ${gl ? 'Beide halten gleich viel aus' : `Das schwächere Teil entscheidet: ${pn < pf ? 'Welle/Nabe' : 'die Feder'}`} (rote Linie). ${P(w.pv)} ist ${ok ? 'kleiner' : 'grösser'} als ${P(k)}. <b>${X.richtig('wn14', p, 4)}</b>`, bal(k)],
      [`Kontrolle: Wie viel dürfte F_u höchstens sein? ${eq(`${fmt(k, 1)} N/mm² · ${w.A2} ≈ ${N(Math.round((k * w.A) / 10) * 10)}`)}. Vorhanden sind ${N(w.Fu)}. ${ok ? 'Das ist weniger, es passt.' : 'Das ist mehr. Es braucht eine längere Feder oder festeren Werkstoff.'}`, X.nut({ F: `F_u`, nabe: true, welle: true })],
    ]);
  },
  wn15: (p: { d1: number; form: Form; l: number; Mt: number; nabe: string; fed: string }) => {
    const x = feder(p.d1), w = werte(x, p.d1, p.form, p.l, p.Mt), a = RE[p.nabe], b = RE[p.fed], Re = Math.min(a, b), v = Re / w.pv, pt = genau(w.pv, (q) => Re / q, 2, 1);
    return E([
      [gegGes(`${l(`d_1 = ${p.d1} mm`)}, ${m(`M_t = ${p.Mt} N·m`)}, Feder ${p.form} ${x.b} × ${x.h} × ${p.l}, R_e = ${a} und ${b} N/mm²`, 'a) F_u, b) p_vorh, c) Sicherheit v'), X.roh('wn15', p)],
      ['Hier ist die Frage umgekehrt: Nicht «hält es?», sondern «wie viel Reserve bleibt?». Du brauchst zuerst den Druck, den es wirklich gibt.', X.balken('Reserve', [{ t: 'p_vorh', v: w.pv, w: '?' }, { t: 'R_e (Beginn der Verformung)', v: Re, w: `${Re} N/mm²`, f: 'M' }])],
      [`a) ${eq(`F_u = ${p.Mt} N·m · 2 : ${w.dm} = ${f(N(w.Fu))}`)}. Die Kraft greift am Umfang der Welle an.`, erg(X.hebel({ M: `M_t = ${p.Mt} N·m`, r: `${p.d1} mm : 2`, F: 'F_u = ?', feder: true }), `F_u = ${p.Mt} N·m · 2 : ${w.dm} = ${N(w.Fu)}`)],
      [`Die tragende Fläche in der Nabe: Höhe ${eq(`${x.h} − ${fmt(x.t1)} = ${w.h}`)}, Länge ${p.form === 'B' ? `${w.lt} mm (gerade Enden)` : eq(`${p.l} − ${x.b} = ${w.lt} mm`)}. Zusammen ${w.A2}.`, X.druck({ l: `l_tr = ${w.lt} mm`, h: w.h, A: `A = ${w.A2}` })],
      [`b) ${eq(`p_vorh = ${w.Ft} : ${w.A2} = <b>${P(w.pv)}</b>`)}`, erg(X.druck({ l: `l_tr = ${w.lt} mm`, h: w.h, F: w.Ft }), `p_vorh = ${w.Ft} : ${w.A2} = ${P(w.pv)}`)],
      [`Welches R_e zählt? Das kleinere. ${a === b ? 'Hier sind beide gleich.' : `${kurz(b < a ? p.fed : p.nabe)} gibt zuerst nach, also ${Re} N/mm².`} Das stärkere Teil hilft dann nicht mehr.`, X.balken('Streckgrenze R_e', [{ t: `Nabe, ${kurz(p.nabe)}`, v: a, w: `${a} N/mm²`, f: 'M' }, { t: `Feder, ${kurz(p.fed)}`, v: b, w: `${b} N/mm²`, f: 'M' }], Re)],
      [`c) ${eq(`v = R_e : p_vorh = ${Re} : ${pt} = <b>${fmt(v, 2)}</b>`)}. v hat keine Einheit.`, erg(X.balken('Reserve', [{ t: 'p_vorh', v: w.pv, w: P(w.pv) }, { t: 'R_e', v: Re, w: `${Re} N/mm²`, f: 'M' }]), `v = ${Re} : ${pt} = ${fmt(v, 2)}`)],
      [`Kontrolle: Der orange Balken muss etwa ${fmt(v, 1)}-mal in den grünen passen. ${v >= 1.5 ? 'Das ist mehr als 1,5. So viel verlangt man oft.' : v >= 1 ? 'Das ist unter 1,5. Viel Reserve ist das nicht.' : 'Das ist unter 1. Die Feder würde platt gedrückt.'}`, X.balken('Reserve', [{ t: 'p_vorh', v: w.pv, w: P(w.pv) }, { t: 'R_e', v: Re, w: `${Re} N/mm²`, f: 'M' }], w.pv)],
    ]);
  },
  wn16: (p: { d1: number; b: number; l: number; Mt: number; nabe: string; v: number }) => {
    const x = federB(p.b), w = werte(x, p.d1, 'A', p.l, p.Mt), a = RE[p.nabe], pn = pzul(a, p.v), pf = pzul(295, p.v), k = Math.min(pn, pf), ok = k >= w.pv;
    return E([
      [gegGes(`Zahnrad ${kurz(p.nabe)} (R_e = ${a} N/mm²), ${m(`M_t = ${p.Mt} N·m`)}, ${l(`d_1 = ${p.d1} mm`)}, Feder A ${x.b} × ${x.h} × ${p.l} (R_e = 295 N/mm²), v = 1,5`, 'F_u, p_vorh, kleinstes p_zul, hält es?'), X.roh('wn16', p)],
      ['Nimm die Masse der Feder aus der Bezeichnung. Nur t_1 fehlt noch. Du findest es in der Zeile mit diesem b und h.', X.federTab(x.bis, [1, 2, 3])],
      [`a) ${eq(`F_u = ${p.Mt} N·m · 2 : ${w.dm} = ${f(N(w.Fu))}`)}. Nimm die Welle, nicht den Durchmesser vom Zahnrad. Die Feder sitzt an der Fuge.`, erg(X.hebel({ M: `M_t = ${p.Mt} N·m`, r: 'd_1 : 2', F: 'F_u = ?', feder: true }), `F_u = ${p.Mt} N·m · 2 : ${w.dm} = ${N(w.Fu)}`)],
      [`An der Nabennut tragen ${eq(`${x.h} − ${fmt(x.t1)} = ${w.h}`)} Höhe und ${eq(`${p.l} − ${x.b} = ${w.lt} mm`)} Länge.`, X.nut({ h: `h = ${x.h}`, t1: `t_1 = ${fmt(x.t1)}`, htr: `h_tr = ${fmt(w.ht)}`, nabe: true })],
      [`b) ${eq(`p_vorh = ${w.Ft} : (${w.h} · ${w.lt} mm) = <b>${P(w.pv)}</b>`)}`, erg(X.druck({ l: `l_tr = ${w.lt} mm`, h: w.h, F: w.Ft, A: `A = ${w.A2}` }), `p_vorh = ${w.Ft} : ${w.A2} = ${P(w.pv)}`)],
      [`c) Beide Teile drücken gleich stark aufeinander. Nachgeben wird das weichere. Nabe: ${P(pn)}. Feder: ${eq(`295 : 1,5 = ${P(pf)}`)}. Kleinstes p_zul: <b>${P(k)}</b>.`, X.balken('Zulässig: p_zul = R_e : v', [{ t: `Nabe, ${kurz(p.nabe)}`, v: pn, w: P(pn), f: 'M' }, { t: 'Feder, E295', v: pf, w: P(pf), f: 'M' }], k)],
      [`d) ${P(w.pv)} ${ok ? 'ist kleiner als' : 'ist grösser als'} ${P(k)}. <b>${X.richtig('wn16', p, 3)}</b>`, X.balken('Nachweis', [{ t: 'p_vorh', v: w.pv, w: P(w.pv) }, { t: 'p_zul', v: k, w: P(k), f: 'M' }], k)],
      [`Kontrolle über die Sicherheit: ${eq(`295 : ${fmt(w.pv, 1)} ≈ ${fmt(295 / w.pv, 1)}`)}. Verlangt ist 1,5. ${ok ? 'Die Reserve reicht.' : 'Es fehlt Reserve. Eine längere Feder hilft.'}`, X.nut({ F: 'F_u', nabe: true, welle: true })],
    ]);
  },
  wn17: (p: { d1: number; fed: string; v: number; Mt: number }) => {
    const x = feder(p.d1), F = fu(p.Mt, p.d1), ht = htrNabe(x.h, x.t1), pz = pzul(RE[p.fed], p.v), lt = F / (ht * pz), lg = lt + x.b, lw = nennlaenge(lg, x), pk = pvorh(F, ht, lw - x.b), dm = `${fmt(p.d1 / 1000, 3)} m`;
    const z = lt < 10 ? 2 : 1, [Ft, pt] = paar(F, pz, ht, z), ls = fmt(lt, z), lm = fmt(Math.round(lt * 10 ** z) / 10 ** z + x.b, z);
    return E([
      [gegGes(`${l(`d_1 = ${p.d1} mm`)}, ${m(`M_t = ${p.Mt} N·m`)}, Form A aus ${kurz(p.fed)} (R_e = ${RE[p.fed]} N/mm²), v = ${fmt(p.v)}`, 'a) tragende Länge l_tr, b) Nennlänge l'), X.roh('wn17', p)],
      ['Denke rückwärts: Kraft und erlaubter Druck stehen fest. Die Höhe gibt die Tabelle vor. Nur die Länge ist noch frei.', X.druck({ l: 'l_tr = ?', h: 'h_tr', F: 'F_u' })],
      [`Die Kraft an der Fuge: ${eq(`F_u = ${p.Mt} N·m · 2 : ${dm} = ${f(N(F))}`)}.`, erg(X.hebel({ M: `M_t = ${p.Mt} N·m`, r: 'd_1 : 2', F: 'F_u = ?', feder: true }), `F_u = ${p.Mt} N·m · 2 : ${dm} = ${N(F)}`)],
      [`Die Höhe: Zu ${p.d1} mm gehört die Feder ${x.b} × ${x.h} mit t_1 = ${fmt(x.t1)} mm. ${eq(`h_tr = ${x.h} − ${fmt(x.t1)} = ${l(`${fmt(ht)} mm`)}`)}.`, X.nut({ h: `h = ${x.h}`, t1: `t_1 = ${fmt(x.t1)}`, htr: `h_tr = ${fmt(ht)}`, nabe: true })],
      [`Erlaubt sind ${eq(`p_zul = ${RE[p.fed]} : ${fmt(p.v)} = ${P(pz)}`)}. Setze p = p_zul und stelle um: ${eq('l_tr = F_u : (h_tr · p_zul)')}.`, mitZeilen(X.druck({ l: 'l_tr = ?', h: `${fmt(ht)} mm`, F: `${Ft} N` }), ['p_zul = F_u : (h_tr · l_tr)', 'l_tr = F_u : (h_tr · p_zul)'])],
      [`a) ${eq(`l_tr = ${Ft} N : (${fmt(ht)} mm · ${pt} N/mm²) = ${l(`${ls} mm`)}`)}. N und mm² kürzen sich, es bleiben mm.`, erg(X.druck({ l: `l_tr = ${ls} mm`, h: `${fmt(ht)} mm`, F: `${Ft} N` }), `l_tr = ${Ft} : (${fmt(ht)} · ${pt}) = ${ls} mm`)],
      [`b) Die runden Enden kommen dazu: ${eq(`l = ${ls} + ${x.b} = ${lm} mm`)}. Wer das vergisst, bekommt eine zu kurze Feder.`, X.oben({ form: 'A', ltr: ls, l: `mindestens ${lm}`, b: `b = ${x.b}`, enden: true })],
      [`Runde immer <b>auf</b> bis zur nächsten Nennlänge: ${l(`l = ${lw} mm`)}. ${lg < x.lMin ? `Kürzer gibt es diese Feder nicht.` : 'Abrunden würde die Fläche zu klein machen.'}`, nennTab(lw, x)],
      [`Kontrolle mit ${lw} mm: ${eq(`p = ${N(F)} : (${fmt(ht)} · ${lw - x.b}) ≈ ${P(pk)}`)}. Das ist weniger als ${P(pz)}. Gut.`, X.balken('Kontrolle', [{ t: 'p_vorh mit gewählter Länge', v: pk, w: P(pk) }, { t: 'p_zul', v: pz, w: P(pz), f: 'M' }], pz)],
    ]);
  },
  wn18: (p: { FN: number; mu: number; D: number; d1: number }) => {
    const x = feder(p.d1), FR = p.mu * p.FN, M = (FR * p.D) / 2000, F = fu(M, p.d1), pz = pzul(295, 1.5), A = F / pz, ht = htrNabe(x.h, x.t1), lt = A / ht, lg = lt + x.b, lw = nennlaenge(lg, x);
    const Mt = genau(M, (q) => (2000 * q) / p.d1, 0, 2), At = genau(A, (q) => q / ht, 1, A < 10 ? 2 : 1), [Ft, pt] = paar(F, pz, 1, stellen(At)), l1 = Math.round(lt * 10) / 10, dm = fmt(p.d1 / 1000, 3);
    return E([
      [gegGes(`${f(`F_N = ${N(p.FN)}`)}, μ = ${fmt(p.mu, 2)}, Reibdurchmesser ${l(`${p.D} mm`)}, ${l(`d_1 = ${p.d1} mm`)}, E295, v = 1,5`, 'F_R, M_R, F_u, A_erf und die Länge l'), X.roh('wn18', p)],
      ['Verfolge den Weg der Kraft: Der Belag reibt aussen. Das gibt ein Moment. Dasselbe Moment muss innen durch die Passfeder.', X.hebel({ M: 'M_R ist gleich', r: `${p.d1} mm : 2`, F: 'F_u gross', r2: `${p.D} mm : 2`, F2: 'F_R klein', feder: true })],
      [`a) ${eq(`F_R = ${fmt(p.mu, 2)} · ${N(p.FN)} = ${f(N(FR))}`)}. b) Der Hebelarm ist der halbe Reibdurchmesser: ${eq(`M_R = ${N(FR)} · ${fmt(p.D / 2000, 4)} m = ${m(`${Mt} N·m`)}`)}.`, erg(X.hebel({ M: 'M_R = ?', r: `${p.D} mm : 2`, F: `F_R = ${N(FR)}` }), `F_R = ${fmt(p.mu, 2)} · ${N(p.FN)} = ${N(FR)}`, `M_R = ${N(FR)} · ${fmt(p.D / 2000, 4)} m = ${Mt} N·m`)],
      [`c) An der Welle ist der Hebelarm kürzer, die Kraft also grösser: ${eq(`F_u = ${Mt} N·m · 2 : ${dm} m = ${f(N(F))}`)}.`, erg(X.hebel({ M: `M_R = ${Mt} N·m`, r: `${p.d1} mm : 2`, F: 'F_u = ?', feder: true }), `F_u = ${Mt} N·m · 2 : ${dm} m = ${N(F)}`)],
      [`d) Erlaubter Druck: ${eq(`295 : 1,5 = ${pt} N/mm²`)}. Nötige Fläche: ${eq(`A_erf = ${Ft} N : ${pt} N/mm² = <b>${At} mm²</b>`)}.`, erg(X.druck({ l: 'l_tr = ?', h: 'h_tr', A: `A_erf = ${At} mm²`, F: `${Ft} N` }), `p_zul = 295 : 1,5 = ${pt} N/mm²`, `A_erf = ${Ft} : ${pt} = ${At} mm²`)],
      [`e) Zur Welle ${p.d1} mm gehört ${x.b} × ${x.h}, ${eq(`h_tr = ${x.h} − ${fmt(x.t1)} = ${fmt(ht)} mm`)}. Fläche durch Höhe gibt Länge: ${eq(`l_tr = ${At} : ${fmt(ht)} = ${fmt(lt, 1)} mm`)}.`, erg(X.nut({ h: `h = ${x.h}`, t1: `t_1 = ${fmt(x.t1)}`, htr: `h_tr = ${fmt(ht)}`, nabe: true }), `l_tr = ${At} : ${fmt(ht)} = ${fmt(lt, 1)} mm`)],
      [`Runde Enden dazu: ${eq(`l = ${fmt(lt, 1)} + ${x.b} = ${fmt(l1 + x.b, 1)} mm`)}. Aufrunden auf die Nennlänge: ${l(`l = ${lw} mm`)}. ${lg < x.lMin ? `Die kleinste Länge dieser Feder ist ${x.lMin} mm.` : ''}`, nennTab(lw, x)],
      [`Kontrolle: Mit ${lw} mm tragen ${eq(`${lw - x.b} · ${fmt(ht)} = ${fmt((lw - x.b) * ht, 1)} mm²`)}. Nötig sind ${fmt(A, 1)} mm². Das reicht.`, X.balken('Tragende Fläche', [{ t: 'nötig', v: A, w: `${fmt(A, 1)} mm²` }, { t: 'vorhanden', v: (lw - x.b) * ht, w: `${fmt((lw - x.b) * ht, 1)} mm²`, f: 'M' }], A)],
    ]);
  },
  wn19: (p: { d1: number; d: number; l: number; M: number }) => {
    const x = feder(p.d1), w = werte(x, p.d1, 'A', p.l, p.M), Fu = fu(p.M, p.d), dm = `${fmt(p.d / 1000, 3)} m`;
    const h = (F: string, F2: string) => X.hebel({ M: `M = ${p.M} N·m`, r: `d_1 : 2 = ${fmt(p.d1 / 2)} mm`, F: `F_p ${F}`, r2: `d : 2 = ${fmt(p.d / 2)} mm`, F2: `F_u ${F2}`, feder: true });
    return E([
      [gegGes(`Teilkreis ${l(`⌀${p.d} mm`)}, Welle ${l(`⌀${p.d1} mm`)}, Feder Form A, ${l(`l = ${p.l} mm`)}, ${m(`M = ${p.M} N·m`)}`, 'a) b, h, t_1, t_2, b) F_u am Teilkreis, c) F_p an der Feder, d) p'), X.roh('wn19', p)],
      [`a) Welle ${p.d1} mm liegt in der Zeile über ${x.von} bis ${x.bis}: b = ${x.b}, h = ${x.h}, t_1 = ${fmt(x.t1)}, t_2 = ${fmt(x.t2)} mm.`, X.federTab(p.d1)],
      ['Es gibt hier zwei Kräfte! Eine an den Zähnen (grosser Radius), eine an der Feder (kleiner Radius). Das Moment ist bei beiden gleich.', h('= ?', '= ?')],
      [`b) Am Teilkreis: ${eq(`F_u = ${p.M} N·m · 2 : ${dm} = ${f(N(Fu))}`)}. Mit dieser Kraft drückt der Gegenzahn.`, erg(h('= ?', `= ${N(Fu)}`), `F_u = ${p.M} N·m · 2 : ${dm} = ${N(Fu)}`)],
      [`c) An der Feder: ${eq(`F_p = ${p.M} N·m · 2 : ${w.dm} = ${f(N(w.Fu))}`)}. Kleinerer Radius, grössere Kraft.`, erg(h(`= ${N(w.Fu)}`, `= ${N(Fu)}`), `F_p = ${p.M} N·m · 2 : ${w.dm} = ${N(w.Fu)}`)],
      [`Die Nut des Zahnrads berührt die Feder auf ${eq(`${x.h} − ${fmt(x.t1)} = ${w.h}`)} Höhe und ${eq(`${p.l} − ${x.b} = ${w.lt} mm`)} Länge.`, X.nut({ h: `h = ${x.h}`, t1: `t_1 = ${fmt(x.t1)}`, t2: `t_2 = ${fmt(x.t2)}`, htr: `h_tr = ${fmt(w.ht)}`, nabe: true })],
      [`d) Hier gilt F_p, nicht F_u: ${eq(`p = ${w.Ft} : (${w.h} · ${w.lt} mm) = <b>${P(w.pv)}</b>`)}`, erg(X.druck({ l: `l_tr = ${w.lt} mm`, h: w.h, A: `A = ${w.A2}`, F: `F_p = ${w.Ft}` }), `p = ${w.Ft} : ${w.A2} = ${P(w.pv)}`)],
      [`Kontrolle: Der Teilkreis ist ${fmt(p.d / p.d1, 2)}-mal so gross wie die Welle. Also muss F_p ${fmt(p.d / p.d1, 2)}-mal so gross sein wie F_u: ${N(w.Fu)} : ${N(Fu)} ≈ ${fmt(w.Fu / Fu, 2)}. Stimmt.`, X.balken('Gleiches Moment, zwei Kräfte', [{ t: 'F_u am Teilkreis', v: Fu, w: N(Fu) }, { t: 'F_p an der Passfeder', v: w.Fu, w: N(w.Fu) }])],
    ]);
  },
  wn20: (p: { w: number[] }) => {
    const F: [string, number, number][] = [ // Erklärung, Faktor Kraft, Faktor Fläche
      ['Doppeltes Moment am gleichen Radius gibt die doppelte Kraft. Die Fläche bleibt.', 2, 1],
      ['Die Kraft bleibt. Sie verteilt sich auf die doppelte Fläche.', 1, 2],
      ['Der Hebelarm ist doppelt so lang. Für das gleiche Moment genügt die halbe Kraft.', 0.5, 1],
      ['Die Kraft verdoppelt sich, die Fläche auch. Beides hebt sich auf.', 2, 2],
      ['Doppeltes Moment: Kraft × 2. Halber Hebelarm: nochmals × 2. Zusammen × 4.', 4, 1],
    ];
    const z = (v: number) => `× ${fmt(v)}`;
    return E([
      ['Rechne nicht mit Zahlen. Frage nur zwei Dinge: Was passiert mit der <b>Kraft</b>? Was passiert mit der <b>Fläche</b>?', X.druck({ l: 'l_tr', h: 'h_tr', F: 'F_u' })],
      ['Die Kraft steht oben im Bruch: mehr Kraft, mehr Druck. Die Fläche steht unten: mehr Fläche, weniger Druck. In F_u steckt noch d_1, ebenfalls unten.', X.hebel({ M: 'M_t', r: 'd_1 : 2', F: 'F_u = M_t · 2 : d_1', feder: true })],
      ...p.w.map((i, n): [string, Bild] => [`${'abc'[n]}) ${F[i][0]} Druck: ${eq(`${fmt(F[i][1])} : ${fmt(F[i][2])} = ${fmt(F[i][1] / F[i][2])}`)}, also <b>${X.richtig('wn20', p, n)}</b>.`,
        X.balken('vorher = 1', [{ t: 'Kraft F_u', v: F[i][1], w: z(F[i][1]), f: 'L' }, { t: 'Fläche h_tr · l_tr', v: F[i][2], w: z(F[i][2]), f: 'M' }, { t: 'Druck p_vorh', v: F[i][1] / F[i][2], w: z(F[i][1] / F[i][2]) }])]),
      ['Prüfe dich mit einfachen Zahlen: 1000 N auf 100 mm² geben 10 N/mm². 2000 N auf 100 mm² geben 20 N/mm². 1000 N auf 200 mm² geben 5 N/mm².', X.tab(['F_u', 'A', 'p'], [['1000 N', '100 mm²', '10 N/mm²'], ['2000 N', '100 mm²', '20 N/mm²'], ['1000 N', '200 mm²', '5 N/mm²']], [[1]])],
    ]);
  },
  wn21: (p: { d1: number; welle: string; nabe: string; fed: string }) => {
    const x = feder(p.d1), ht = htrNabe(x.h, x.t1), T: [string, string][] = [['Welle', p.welle], ['Nabe', p.nabe], ['Passfeder', p.fed]], min = Math.min(...T.map((t) => RE[t[1]])), r = X.richtig('wn21', p, 1);
    const b = (g?: number) => X.balken('Streckgrenze R_e', T.map(([t, w]) => ({ t: `${t}, ${kurz(w)}`, v: RE[w], w: `${RE[w]} N/mm²`, f: 'M' as const })), g);
    return E([
      ['Zwei Dinge machen eine Stelle schwach: eine kleine Fläche oder ein weicher Werkstoff. Prüfe beides getrennt.', X.roh('wn21', p)],
      [`Die gleiche Kraft geht zuerst durch die Wellennut, dann durch die Nabennut. In der Welle trägt die orange Höhe ${l(`t_1 = ${fmt(x.t1)} mm`)}.`, X.nut({ t1: `t_1 = ${fmt(x.t1)}`, welle: true })],
      [`In der Nabe trägt nur ${eq(`h − t_1 = ${x.h} − ${fmt(x.t1)} = ${l(`${fmt(ht)} mm`)}`)}. ${fmt(ht)} ist weniger als ${fmt(x.t1)}. a) Kleinste Tragfläche: <b>${X.richtig('wn21', p, 0)}</b>.`, X.nut({ h: `h = ${x.h}`, t1: `t_1 = ${fmt(x.t1)}`, htr: `h − t_1 = ${fmt(ht)}`, nabe: true })],
      ['Die ganze Höhe h trägt nirgends. Die Feder steckt immer zu einem Teil in der Welle und zum anderen in der Nabe.', X.nut({ h: `h = ${x.h}`, welle: true, nabe: true })],
      [`b) Beim Werkstoff gilt p_zul = R_e : v. v ist überall gleich. Also entscheidet das kleinste R_e: ${min} N/mm². Das ist: <b>${r}</b>.`, b(min)],
      ['Beim Nachweis nimmst du beides zusammen: die Fläche der Nabennut und das kleinste p_zul. Dann bist du auf der sicheren Seite.', X.druck({ l: 'l_tr', h: `${fmt(ht)} mm`, F: 'F_u' })],
    ]);
  },
  wn41: (p: { i: number }) => {
    const S: { stich: string; frage: string; b: Bild; w: string; n: string; feld: string; nw: string; nn: string; nah: string }[] = [
      { stich: '«auf der Welle verschoben werden»', frage: 'Im Betrieb muss sich die Nabe bewegen. Dafür braucht es überall etwas Luft.', b: X.schieberad, w: 'H9', n: 'H9', feld: 'H9 liegt ganz über der Nulllinie, die Feder ganz darunter. Es gibt nie Übermass.', nw: 'N9', nn: 'JS9', nah: 'Beim Übergangssitz N9 / JS9 überlappen sich die Felder. Manche Federn würden klemmen, das Rad liesse sich nicht schalten.' },
      { stich: '«über eine lange Welle … geschoben»', frage: 'Bewegen muss sich die Nabe nur bei der Montage. Danach soll sie möglichst wenig Spiel haben.', b: X.langeWelle, w: 'N9', n: 'JS9', feld: 'N9 deckt sich mit dem Feld der Feder, JS9 liegt je zur Hälfte darüber und darunter. Das gibt wenig Spiel oder wenig Übermass.', nw: 'P9', nn: 'P9', nah: 'Beim Festsitz P9 / P9 müsste man die Nabe auf dem ganzen langen Weg mit Kraft schieben.' },
      { stich: '«am Wellenende» und «wechselnd belastet»', frage: 'Bei jedem Richtungswechsel würde Spiel zum Schlagen führen. Die Feder muss fest sitzen. Der Weg beim Aufschieben ist kurz.', b: X.nut({ F: 'F_u', nabe: true, welle: true }), w: 'P9', n: 'P9', feld: 'P9 liegt ganz unter der Nulllinie. Die Nut ist meistens enger als die Feder. Sie klemmt.', nw: 'N9', nn: 'JS9', nah: 'Beim Übergangssitz N9 / JS9 bleibt manchmal Spiel. Bei wechselnder Kraft schlägt die Nut dann aus.' },
    ];
    const z = S[p.i];
    return E([
      [`Lies den Fall und suche das Stichwort. Hier: ${z.stich}. Frage dich: Darf oder muss die Nabe rutschen?`, X.roh('wn41', p)],
      [`${z.frage} a) <b>${X.richtig('wn41', p, 0)}</b>.`, z.b],
      ['Für b) schaust du auf die Breite b. Die Feder hat immer h9. Sie ist nie breiter als das Nennmass. Nur die Nuten ändern sich.', X.sitz(z.w, z.n, 1)],
      [`b) Welle / Nabe: <b>${X.richtig('wn41', p, 1)}</b>. ${z.feld}`, X.sitz(z.w, z.n)],
      [`Warum nicht der nächste? ${z.nah}`, X.sitz(z.nw, z.nn)],
    ]);
  },
  wn42: (p: { b: number; h: number; l: number }) => {
    const b = X.roh('wn42', p);
    return E([
      ['Drei kleine Fragen zur Passfeder. Im Bild siehst du die Formen von oben. Achte auf die Enden und auf die Bohrung.', b],
      [`a) Die Zahlen stehen in der Reihenfolge Breite × Höhe × Länge. Die zweite Zahl ist also: <b>${X.richtig('wn42', p, 0)}</b>.`, X.nut({ b: `b = ${p.b}`, h: `h = ${p.h}` })],
      [`${p.h} mm ist nicht die Nuttiefe t_1. In der Welle steckt nur ein Teil der Höhe. Die Nuttiefe suchst du in der Tabelle.`, X.nut({ h: `h = ${p.h}`, t1: 't_1' })],
      ['b) Schiebt man ein Rad auf der Feder hin und her, nimmt die Reibung sie mit. Die Schraube hält dagegen: «Sie sichert die Feder in der Wellennut, wenn die Nabe verschoben wird.»', X.schieberad],
      ['Verspannen kann die Schraube nichts. Sie sitzt nur in Feder und Welle. Die Nabe berührt sie nicht.', X.ring(X.schieberad, [320, 226, 42, 74])],
      ['c) Die Nut der Scheibenfeder fräst man mit einem einzigen Schnitt. «Sie ist günstiger, die Nut ist einfach herzustellen.»', () => B.profil('scheibenfeder', { name: true })],
      ['Die Welle schwächt sie aber mehr. Schau, wie tief die runde Nut hinunter geht. Darum taugt sie nur für kleine Momente.', X.ring(() => B.profil('scheibenfeder', {}), [320, 194, 90, 56])],
    ]);
  },
};
