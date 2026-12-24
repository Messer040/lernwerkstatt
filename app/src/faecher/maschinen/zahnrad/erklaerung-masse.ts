// Bild-Erklärung: Modul, Kreise, Zahnhöhe, Achsabstand, Plausibilität (z1–z19).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, nurBis, tausche } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { AUFGABEN } from './aufgaben';
import * as Z from './bilder';
import { X, abgerollt, antwort, mm2, mm3, mmr, mmx, radK, rz, schnitt, stuecke, teilkreise, zahnreihen, zl } from './erklaerung-bilder';

const PI = Math.PI;
const R = (id: string, p: unknown, i = 0) => antwort(AUFGABEN, id)(p, i);

export const MASSE: SchrittMap = {
  z1: (p) => {
    const d = p.m * p.z, b = () => Z.rad(p, { z: `z = ${p.z}`, m: `m = ${fmt(p.m)} mm`, d: 'd = ?' });
    return E([
      [gegGes(`Zähnezahl z = ${p.z}, Modul ${l('m = ' + mmx(p.m))}`, `Teilkreisdurchmesser ${l('d')}`), nurBis(b, 'bauteil')],
      ['Der Teilkreis liegt mitten in den Zähnen. Er ist der gedachte Kreis, auf dem sich zwei Räder berühren.', radK(p.z, { z: `z = ${p.z}`, m: `m = ${fmt(p.m)} mm`, d: 'd = ?' }, 'teil')],
      [`Der Modul ist «Teilkreisdurchmesser pro Zahn». Jeder Zahn bringt ${l(mmx(p.m))} Durchmesser. ${p.z} Zähne bringen ${p.z}-mal so viel. Darum wird multipliziert.`, stuecke({ n: p.z, d: 'd = ?', m: `m = ${mmx(p.m)}`, unten: `${p.z} Stücke` })],
      [`Einsetzen: ${eq(l('d') + ` = ${mmx(p.m)} · ${p.z}`)}`, zl(b, 'd = m · z', `d = ${mmx(p.m)} · ${p.z}`)],
      [`Resultat: ${eq(l(`d = ${mmx(d)}`))}`, rz(tausche(b, ['d = ?', `d = ${mmx(d)}`]), `d = ${mmx(p.m)} · ${p.z}`, `d = ${mmx(d)}`)],
      [`Kontrolle rückwärts: ${eq(`${mmx(d)} : ${p.z} = ${mmx(p.m)}`)}. Das ist wieder der Modul. Aussen misst du mehr, denn der Zahnkopf steht noch über den Teilkreis hinaus.`, stuecke({ n: p.z, d: `d = ${mmx(d)}`, m: `m = ${mmx(p.m)}`, unten: `${p.z} Stücke` })],
    ]);
  },
  z2: (p) => {
    const b = () => Z.rad(p, { z: `z = ${p.z}`, d: `d = ${mm2(p.d)}`, m: 'm = ?' });
    return E([
      [gegGes(`Zähnezahl z = ${p.z}, Teilkreisdurchmesser ${l('d = ' + mmx(p.d))}`, `Modul ${l('m')}`), hebe(b, `d = ${mm2(p.d)}`, `z = ${p.z}`)],
      [`Der Teilkreisdurchmesser verteilt sich auf alle Zähne. Wie viele Millimeter bekommt ein Zahn? Genau das ist der Modul.`, stuecke({ n: p.z, d: `d = ${mmx(p.d)}`, m: 'm = ?', unten: `${p.z} Stücke` })],
      [`Umstellen: In ${eq(l('d') + ' = m · z')} soll m allein stehen. Teile beide Seiten durch z: ${eq('m = ' + l('d') + ' : z')}`, zl(b, 'd = m · z      | : z', 'm = d : z')],
      [`Einsetzen: ${eq(`m = ${l(mmx(p.d))} : ${p.z}`)}`, zl(b, 'm = d : z', `m = ${mmx(p.d)} : ${p.z}`)],
      [`Resultat: ${eq(l(`m = ${mmx(p.m)}`))}`, rz(tausche(b, ['m = ?', `m = ${mmx(p.m)}`]), `m = ${mmx(p.d)} : ${p.z}`, `m = ${mmx(p.m)}`)],
      [`Kontrolle: ${mmx(p.m)} steht in der Modulreihe. Käme ein krummer Wert heraus, wäre falsch gemessen oder gezählt. Rückwärts: ${eq(`${mmx(p.m)} · ${p.z} = ${mmx(p.d)}`)}`, stuecke({ n: p.z, d: `d = ${mmx(p.d)}`, m: `m = ${mmx(p.m)}`, unten: `${p.z} Stücke` })],
    ]);
  },
  z3: (p) => {
    const b = () => Z.zahn({ p: 'p = ?' }), w = PI * p.m;
    return E([
      [gegGes(`Modul ${l('m = ' + mmx(p.m))}`, `Teilung ${l('p')}, der Abstand von Zahn zu Zahn auf dem Teilkreis`), hebe(b, 'p = ?')],
      ['Rolle den Teilkreis in Gedanken ab. Seine Länge ist der Umfang π · d. Darauf sitzen z Zähne in gleichen Abständen.', abgerollt({ u: 'U = π · d', p: 'p', unten: 'z Teilungen' })],
      [`Also ist eine Teilung ${eq(l('p') + ' = π · ' + l('d') + ' : z')}. Weil ${l('d')} : z der Modul ist, bleibt ${eq(l('p') + ' = π · m')}. Die Zähnezahl brauchst du nicht.`, abgerollt({ u: 'π · d = π · m · z', p: 'p = π · m', unten: 'z Teilungen' })],
      [`Einsetzen: ${eq(l('p') + ` = π · ${mmx(p.m)}`)}`, zl(b, 'p = π · m', `p = π · ${mmx(p.m)}`)],
      [`Resultat: ${eq(l(`p = ${mm3(w)}`))}`, rz(tausche(b, ['p = ?', `p = ${mm3(w)}`]), `p = π · ${mmx(p.m)}`, `p = ${mm3(w)}`)],
      [`Kontrolle: Die Teilung ist gut dreimal so gross wie der Modul. ${eq(`3 · ${mmx(p.m)} = ${mmx(3 * p.m)}`)}, das liegt knapp darunter.`, zl(tausche(b, ['p = ?', `p = ${mm3(w)}`]), `3 · ${mmx(p.m)} = ${mmx(3 * p.m)}  <  ${mm3(w)}`)],
    ], { falle: 'π · m mit m : π verwechseln. Die Teilung ist immer grösser als der Modul.' });
  },
  z4: (p) => {
    const n = p.d / p.m, g = Math.round(n + 0.01), b = () => Z.rad(p, { m: `m = ${fmt(p.m)} mm`, d: `d = ${mm2(p.d)}`, z: 'z = ?' });
    return E([
      ['Modul und Teilkreisdurchmesser sind schon gewählt. Daraus folgt die Zähnezahl. Prüfe, ob es ein solches Rad überhaupt gibt.', hebe(b, `m = ${fmt(p.m)} mm`, `d = ${mm2(p.d)}`)],
      [`Stelle ${eq(l('d') + ' = m · z')} nach z um: ${eq(`z = ${l('d')} : m = ${mmx(p.d)} : ${mmx(p.m)} = ${X(n)}`)}`, zl(b, 'z = d : m', `z = ${mmx(p.d)} : ${mmx(p.m)} = ${X(n)}`)],
      ['Teile den Durchmesser in Stücke von einem Modul. Am Schluss bleibt ein halbes Stück übrig (rot). Einen halben Zahn kann man nicht fräsen.', stuecke({ n, d: `d = ${mmx(p.d)}`, m: `m = ${mmx(p.m)}`, unten: 'Rest: halbes Stück' })],
      [`Darum gilt: ${R('z4', p)}`, zl(b, `z = ${X(n)}: keine ganze Zahl`)],
      [`Runden hilft nicht. Mit z = ${g} wäre ${eq(l('d') + ` = ${mmx(p.m)} · ${g} = ${mmx(p.m * g)}`)}, nicht ${mmx(p.d)}. Entweder ändert man d oder den Modul.`, stuecke({ n: g, d: `d = ${mmx(p.m * g)}`, m: `m = ${mmx(p.m)}`, unten: `${g} ganze Stücke` })],
    ], { test: 'Ganzzahlig muss nur die Zähnezahl sein. Durchmesser dürfen krumm sein.' });
  },
  z5: (p) => {
    const m = p.m, c = 0.25 * m, b = () => Z.zahn({ ha: 'h_a = ?', hf: 'h_f = ?', h: 'h = ?', m: `m = ${fmt(m)} mm` });
    const A: [string, string] = ['h_a = ?', X(m)], F: [string, string] = ['h_f = ?', X(1.25 * m)], H: [string, string] = ['h = ?', `h = ${mmx(2.25 * m)}`];
    return E([
      [gegGes(`Modul ${l('m = ' + mmx(m))}, Kopfspiel c = 0,25 · m`, `${l('h_a')}, ${l('h_f')} und ${l('h')}`), nurBis(b, 'bauteil')],
      [`a) Die Kopfhöhe reicht vom Teilkreis bis zur Zahnspitze. Sie ist genau ein Modul: ${eq(l('h_a') + ` = m = ${mmx(m)}`)}`, hebe(tausche(b, A), A[1])],
      ['b) Der Zahnfuss ist tiefer. In die Lücke taucht der Kopf des Gegenrads ein, und der ist auch m hoch. Dazu kommt Luft: das Kopfspiel c.', hebe(tausche(b, A), 'c', 'h_f = ?')],
      [`Kopfspiel: ${eq(l('c') + ` = 0,25 · ${mmx(m)} = ${mmx(c)}`)}. Fusshöhe: ${eq(l('h_f') + ` = m + c = ${mmx(m)} + ${mmx(c)} = ${mmr(1.25 * m)}`)}`, zl(hebe(tausche(b, A, F), F[1]), 'h_f = m + c', `h_f = ${mmx(m)} + ${mmx(c)} = ${mmx(1.25 * m)}`)],
      [`c) Die ganze Zahnhöhe ist Kopf plus Fuss: ${eq(l('h') + ` = h_a + h_f = ${mmx(m)} + ${mmx(1.25 * m)} = ${mmr(2.25 * m)}`)}`, rz(tausche(b, A, F, H), 'h = h_a + h_f', `h = ${mmx(2.25 * m)}`)],
      [`Kontrolle: ${eq(`2,25 · ${mmx(m)} = ${mmx(2.25 * m)}`)}. Und die Reihenfolge stimmt: Kopfhöhe kleiner als Fusshöhe.`, zl(tausche(b, A, F, H), `h = 2,25 · m = 2,25 · ${mmx(m)}`)],
    ]);
  },
  z6: (p) => {
    const m = p.m, d = m * p.z, da = d + 2 * m, t = { z: `z = ${p.z}`, m: `m = ${fmt(m)} mm`, da: 'd_a = ?' }, b = () => Z.rad(p, t);
    return E([
      [gegGes(`Zähnezahl z = ${p.z}, Modul ${l('m = ' + mmx(m))}`, `Kopfkreisdurchmesser ${l('d_a')}`), radK(p.z, t, 'kopf')],
      [`Beginne beim Teilkreis: ${eq(l('d') + ` = m · z = ${mmx(m)} · ${p.z} = ${mmx(d)}`)}`, radK(p.z, { ...t, d: `d = ${mmx(d)}` }, 'teil')],
      [`Der Kopfkreis liegt aussen. Zwischen beiden Kreisen steht eine Kopfhöhe ${eq(l('h_a') + ' = m')}. Ein Durchmesser geht über das ganze Rad. Darum zählt sie oben <b>und</b> unten.`, schnitt({ da: 'd_a = ?', d: 'd', ha: 'h_a = m', hi: 'a' })],
      [`Einsetzen: ${eq(l('d_a') + ` = d + 2 · m = ${mmx(d)} + 2 · ${mmx(m)}`)}`, zl(b, 'd_a = d + 2 · m', `d_a = ${mmx(d)} + 2 · ${mmx(m)}`)],
      [`Resultat: ${eq(l(`d_a = ${mmx(da)}`))}`, rz(tausche(b, ['d_a = ?', `d_a = ${mmx(da)}`]), `d_a = ${mmx(d)} + ${mmx(2 * m)}`, `d_a = ${mmx(da)}`)],
      [`Kontrolle mit der Kurzformel: ${eq(l('d_a') + ` = m · (z + 2) = ${mmx(m)} · ${p.z + 2} = ${mmx(da)}`)}. Das Rad ist so gross, als hätte der Teilkreis zwei Zähne mehr.`, zl(schnitt({ da: `d_a = ${mmx(da)}`, d: `d = ${mmx(d)}`, ha: mmx(m), hi: 'a' }), `${mmx(m)} · (${p.z} + 2) = ${mmx(da)}`)],
    ]);
  },
  z7: (p) => {
    const m = p.m, d = m * p.z, hf = 1.25 * m, df = d - 2 * hf, t = { z: `z = ${p.z}`, m: `m = ${fmt(m)} mm`, df: 'd_f = ?' }, b = () => Z.rad(p, t);
    return E([
      [gegGes(`Zähnezahl z = ${p.z}, Modul ${l('m = ' + mmx(m))}, Kopfspiel c = 0,25 · m`, `Fusskreisdurchmesser ${l('d_f')}`), radK(p.z, t, 'fuss')],
      [`Beginne beim Teilkreis: ${eq(l('d') + ` = m · z = ${mmx(m)} · ${p.z} = ${mmx(d)}`)}`, radK(p.z, { ...t, d: `d = ${mmx(d)}` }, 'teil')],
      [`Vom Teilkreis bis zum Zahngrund geht es um die Fusshöhe hinein. Sie enthält das Kopfspiel: ${eq(l('h_f') + ` = m + c = 1,25 · ${mmx(m)} = ${mmx(hf)}`)}`, zl(() => Z.zahn({ hf: X(hf), m: `m = ${fmt(m)} mm` }), 'h_f = m + 0,25 · m = 1,25 · m')],
      ['Der Fusskreis liegt innen. Die Fusshöhe fällt oben <b>und</b> unten weg. Darum 2-mal abziehen.', schnitt({ df: 'd_f = ?', d: 'd', hf: 'h_f', hi: 'f' })],
      [`Einsetzen: ${eq(l('d_f') + ` = d − 2 · h_f = ${mmx(d)} − 2 · ${mmx(hf)}`)}`, zl(b, 'd_f = d − 2 · h_f', `d_f = ${mmx(d)} − 2 · ${mmx(hf)}`)],
      [`Resultat: ${eq(l(`d_f = ${mmr(df)}`))}`, rz(tausche(b, ['d_f = ?', `d_f = ${mm2(df)}`]), `d_f = ${mmx(d)} − ${mmx(2 * hf)}`, `d_f = ${mmr(df)}`)],
      [`Kontrolle mit der Kurzformel: ${eq(l('d_f') + ` = m · (z − 2,5) = ${mmx(m)} · ${X(p.z - 2.5)} = ${mmx(df)}`)}. Und ${l('d_f')} ist kleiner als ${l('d')}. Gut.`, zl(schnitt({ df: mm2(df), d: mmx(d), hf: mmx(hf), hi: 'f' }), `${mmx(m)} · (${p.z} − 2,5) = ${mmx(df)}`)],
    ]);
  },
  z8: (p) => {
    const m = p.m, d = m * p.z, da = d + 2 * m, df = d - 2.5 * m, w = PI * m, b = () => Z.rad(p, { m: `m = ${fmt(m)} mm`, d: `d = ${mm2(d)}`, z: 'z = ?', da: 'd_a = ?', df: 'd_f = ?' });
    const f = (o: object) => () => Z.rad(p, { z: `z = ${p.z}`, m: `m = ${fmt(m)} mm`, d: `d = ${mm2(d)}`, da: 'd_a = ?', df: 'd_f = ?', ...o });
    return E([
      [gegGes(`${l('m = ' + mmx(m))}, ${l('d = ' + mmx(d))}`, `z, ${l('p')}, ${l('d_a')} und ${l('d_f')}`), hebe(b, `d = ${mm2(d)}`, `m = ${fmt(m)} mm`)],
      [`a) Jeder Zahn braucht einen Modul vom Durchmesser. Wie oft hat m in d Platz? ${eq(`z = ${l('d')} : m = ${mmx(d)} : ${mmx(m)} = ${p.z}`)}`, zl(stuecke({ n: p.z, d: `d = ${mmx(d)}`, m: `m = ${mmx(m)}`, unten: `${p.z} Stücke` }), `z = ${mmx(d)} : ${mmx(m)} = ${p.z}`)],
      [`b) Die Teilung hängt nur vom Modul ab: ${eq(l('p') + ` = π · m = π · ${mmx(m)} = ${mm3(w)}`)}`, zl(() => Z.zahn({ p: `p = ${mm3(w)}`, m: `m = ${fmt(m)} mm` }), `p = π · ${mmx(m)} = ${mm3(w)}`)],
      [`c) Aussen kommt auf beiden Seiten ein Modul dazu: ${eq(l('d_a') + ` = d + 2 · m = ${mmx(d)} + 2 · ${mmx(m)} = ${mmx(da)}`)}`, zl(schnitt({ da: `d_a = ${mmx(da)}`, d: `d = ${mmx(d)}`, ha: 'h_a = m', hi: 'a' }), `d_a = ${mmx(d)} + ${mmx(2 * m)} = ${mmx(da)}`)],
      [`d) Innen fällt auf beiden Seiten 1,25 · m weg, zusammen 2,5 · m: ${eq(l('d_f') + ` = ${mmx(d)} − 2,5 · ${mmx(m)} = ${mmr(df)}`)}`, zl(schnitt({ df: mm2(df), d: `d = ${mmx(d)}`, hf: 'h_f = 1,25 · m', hi: 'f' }), `d_f = ${mmx(d)} − ${mmx(2.5 * m)} = ${mmx(df)}`)],
      [`Kontrolle: Zwischen Kopf- und Fusskreis liegen zwei Zahnhöhen, also 4,5 · m. ${eq(`${mmx(da)} − ${mmx(df)} = ${mmx(4.5 * m)}`)} und ${eq(`4,5 · ${mmx(m)} = ${mmx(4.5 * m)}`)}. Stimmt.`, rz(f({ da: `d_a = ${mmx(da)}`, df: `d_f = ${mm2(df)}` }), `d_a − d_f = ${mmx(4.5 * m)} = 4,5 · m`)],
    ]);
  },
  z9: (p) => {
    const t = { z: `z = ${p.z} (gezählt)`, da: `d_a = ${mm2(p.da)}`, m: 'm = ?' }, b = () => Z.rad(p, t);
    return E([
      [gegGes(`Zähnezahl z = ${p.z}, gemessener Kopfkreis ${l('d_a = ' + mmx(p.da))}`, `Modul ${l('m')}`), hebe(b, t.da, t.z)],
      ['Der Messschieber liegt aussen auf den Zahnköpfen. Er zeigt den Kopfkreis. Den Teilkreis sieht man am Rad nicht.', radK(p.z, t, 'kopf')],
      [`Der Kopfkreis ist der Teilkreis plus zwei Kopfhöhen: ${eq(l('d_a') + ' = m · z + 2 · m = m · (z + 2)')}. Klammere m aus, dann steht es nur noch einmal da.`, schnitt({ da: 'd_a', d: 'd = m · z', ha: 'h_a = m', hi: 'a' })],
      [`Umstellen: Teile beide Seiten durch (z + 2): ${eq('m = ' + l('d_a') + ' : (z + 2)')}`, zl(b, 'd_a = m · (z + 2)      | : (z + 2)', 'm = d_a : (z + 2)')],
      [`Einsetzen: ${eq(`m = ${mmx(p.da)} : (${p.z} + 2) = ${mmx(p.da)} : ${p.z + 2}`)}`, zl(b, 'm = d_a : (z + 2)', `m = ${mmx(p.da)} : ${p.z + 2}`)],
      [`Resultat: ${eq(l(`m = ${mmx(p.m)}`))}`, rz(tausche(b, ['m = ?', `m = ${mmx(p.m)}`]), `m = ${mmx(p.da)} : ${p.z + 2}`, `m = ${mmx(p.m)}`)],
      [`Kontrolle: ${mmx(p.m)} ist ein genormter Modul. Durch z = ${p.z} geteilt gäbe es ${eq(`${mmx(p.da)} : ${p.z} = ${fmt(p.da / p.z, 3)} mm`)}. Das steht in keiner Modulreihe.`, zl(tausche(b, ['m = ?', `m = ${mmx(p.m)}`]), `: ${p.z + 2} → ${mmx(p.m)}, genormt`, `: ${p.z} → ${fmt(p.da / p.z, 3)} mm, nicht genormt`)],
    ]);
  },
  z10: (p) => {
    const t = { m: `m = ${fmt(p.m)} mm`, da: `d_a = ${mm2(p.da)}`, z: 'z = ?' }, b = () => Z.rad(p, t), n = p.z + 2;
    return E([
      [gegGes(`Rohling ${l('d_a = ' + mmx(p.da))}, Modul ${l('m = ' + mmx(p.m))}`, 'Zähnezahl z'), hebe(b, t.da, t.m)],
      ['Beim Verzahnen fräst man nur die Lücken heraus. Die Aussenfläche des Rohlings bleibt als Zahnkopf stehen. Der Rohling hat also den Kopfkreisdurchmesser.', radK(p.z, t, 'kopf')],
      [`Umstellen: Zuerst durch m teilen, dann 2 abziehen. ${eq(l('d_a') + ' : m = z + 2')}, also ${eq('z = ' + l('d_a') + ' : m − 2')}`, zl(b, 'd_a = m · (z + 2)      | : m', 'd_a : m = z + 2      | − 2', 'z = d_a : m − 2')],
      [`Einsetzen: ${eq(`z = ${mmx(p.da)} : ${mmx(p.m)} − 2 = ${n} − 2`)}`, zl(b, 'z = d_a : m − 2', `z = ${mmx(p.da)} : ${mmx(p.m)} − 2`)],
      [`Resultat: ${eq(`z = ${p.z}`)} Zähne. Die Zahl ist ganz, also passen Rohling und Modul zusammen.`, rz(() => Z.rad(p, { ...t, z: `z = ${p.z}` }), `z = ${n} − 2 = ${p.z}`)],
      [`Kontrolle: ${eq(l('d') + ` = ${mmx(p.m)} · ${p.z} = ${mmx(p.m * p.z)}`)}. Dazu zwei Kopfhöhen: ${eq(`${mmx(p.m * p.z)} + ${mmx(2 * p.m)} = ${mmx(p.da)}`)}. Das ist der Rohling.`, zl(schnitt({ da: mmx(p.da), d: mmx(p.m * p.z), ha: mmx(p.m), hi: 'a' }), `${mmx(p.m * p.z)} + 2 · ${mmx(p.m)} = ${mmx(p.da)}`)],
    ], { falle: 'Die 2 vergessen. d_a : m gibt immer zwei Zähne zu viel.' });
  },
  z11: (p) => {
    const m = p.m, c = 0.25 * m, b = () => Z.zahn({ c: 'c = ?', h: 'h = ?', m: `m = ${fmt(m)} mm` });
    const A: [string, string] = ['c = ?', X(c)], H: [string, string] = ['h = ?', `h = ${mmx(2.25 * m)}`];
    return E([
      [gegGes(`Modul ${l('m = ' + mmx(m))}`, `Kopfspiel ${l('c')} und Zahnhöhe ${l('h')}`), nurBis(b, 'bauteil')],
      ['Die gestrichelte Linie ist der Kopf des Gegenrads. Bis zum Zahngrund bleibt ein Spalt. Dieser Spalt ist das Kopfspiel c.', hebe(b, 'c = ?')],
      [`a) Der Zahngrund liegt um ${l('h_f')} unter dem Teilkreis. Der fremde Kopf reicht nur um ${l('h_a')} = m hinunter. Der Unterschied ist c: ${eq(l('c') + ' = h_f − h_a = 1,25 · m − 1 · m = 0,25 · m')}`, hebe(b, 'h_f', 'h_a', 'c = ?')],
      [`Einsetzen: ${eq(l('c') + ` = 0,25 · ${mmx(m)} = ${mmr(c)}`)}`, rz(tausche(b, A), 'c = 0,25 · m', `c = ${mmx(c)}`)],
      [`b) Die Zahnhöhe geht vom Grund bis zur Spitze: zweimal m und einmal das Kopfspiel. ${eq(l('h') + ` = 2 · m + c = ${mmx(2 * m)} + ${mmx(c)} = ${mmr(2.25 * m)}`)}`, rz(hebe(tausche(b, A, H), H[1]), 'h = 2 · m + c', `h = ${mmx(2.25 * m)}`)],
      [`Kontrolle: ${eq(`${mmx(2.25 * m)} : ${mmx(c)} = 9`)}. Das Kopfspiel ist ein Neuntel der Zahnhöhe. Im Bild passt das: ein schmaler Spalt.`, zl(tausche(b, A, H), `h : c = ${mmx(2.25 * m)} : ${mmx(c)} = 9`)],
    ], { alltag: 'Ohne Luft am Zahngrund würde der Kopf aufsitzen. Öl und Schmutz hätten keinen Platz, das Getriebe klemmt.' });
  },
  z12: (p) => {
    const r1 = (p.m * p.z1) / 2, r2 = (p.m * p.z2) / 2, a = r1 + r2, b = () => Z.paar(p, { m: `m = ${fmt(p.m)} mm`, a: 'a = ?' });
    return E([
      [gegGes(`${l('m = ' + mmx(p.m))}, z_1 = ${p.z1}, z_2 = ${p.z2}`, `Achsabstand ${l('a')}`), nurBis(b, 'bauteil')],
      ['Im Eingriff berühren sich die beiden Teilkreise in einem Punkt. Von Mitte zu Mitte liegt darum ein Radius vom kleinen und ein Radius vom grossen Rad.', teilkreise(p.z1, p.z2, { r1: 'r_1', r2: 'r_2', a: 'a = r_1 + r_2', hi: true })],
      [`Die Radien: ${eq(l('r_1') + ` = m · z_1 : 2 = ${mmx(p.m)} · ${p.z1} : 2 = ${mmx(r1)}`)} und ${eq(l('r_2') + ` = ${mmx(p.m)} · ${p.z2} : 2 = ${mmx(r2)}`)}`, zl(teilkreise(p.z1, p.z2, { r1: 'r_1', r2: 'r_2' }), `r_1 = ${mmx(r1)}`, `r_2 = ${mmx(r2)}`)],
      [`In einer Formel: ${eq(l('a') + ` = m · (z_1 + z_2) : 2 = ${mmx(p.m)} · (${p.z1} + ${p.z2}) : 2`)}`, zl(b, 'a = m · (z_1 + z_2) : 2', `a = ${mmx(p.m)} · ${p.z1 + p.z2} : 2`)],
      [`Resultat: ${eq(l(`a = ${mmr(a)}`))}`, rz(tausche(b, ['a = ?', `a = ${mm2(a)}`]), `a = ${mmx(p.m * (p.z1 + p.z2))} : 2`, `a = ${mmr(a)}`)],
      [`Kontrolle mit den Radien: ${eq(`${mmx(r1)} + ${mmx(r2)} = ${mmx(a)}`)}. Mit den Kopfkreisen wäre a zu gross. Die Zähne greifen ja ineinander, die Kopfkreise überdecken sich.`, teilkreise(p.z1, p.z2, { r1: 'r_1', r2: 'r_2', a: `a = ${mm2(a)}`, kopf: true })],
    ]);
  },
  z13: (p) => {
    const a = (p.m * (p.z1 + p.z2)) / 2, S = p.z1 + p.z2, at = `a = ${mm3(a)}`, b = () => Z.paar(p, { m: `m = ${fmt(p.m)} mm`, a: at, z2: 'z_2 = ?' });
    const d1 = p.m * p.z1, d2 = p.m * p.z2;
    return E([
      [gegGes(`${l('a = ' + mmx(a))}, ${l('m = ' + mmx(p.m))}, z_1 = ${p.z1}`, 'Zähnezahl z_2'), hebe(b, at, `z_1 = ${p.z1}`)],
      ['Im Achsabstand stecken beide Räder: die halbe Summe der Teilkreise. Ein Rad kennst du. Den Rest bekommt das andere.', teilkreise(p.z1, p.z2, { r1: 'r_1', r2: 'r_2 = ?', a: 'a', hi: true })],
      [`Umstellen: Zuerst mal 2, dann durch m. Links steht die Summe: ${eq('z_1 + z_2 = 2 · ' + l('a') + ' : m')}. Danach z_1 abziehen.`, zl(b, 'a = m · (z_1 + z_2) : 2      | · 2 : m', '2 · a : m = z_1 + z_2      | − z_1', 'z_2 = 2 · a : m − z_1')],
      [`Summe: ${eq(`z_1 + z_2 = 2 · ${mmx(a)} : ${mmx(p.m)} = ${S}`)}`, zl(b, `z_1 + z_2 = ${mmx(2 * a)} : ${mmx(p.m)}`, `z_1 + z_2 = ${S}`)],
      [`Resultat: ${eq(`z_2 = ${S} − ${p.z1} = ${p.z2}`)}`, rz(tausche(b, ['z_2 = ?', `z_2 = ${p.z2}`]), `z_2 = ${S} − ${p.z1}`, `z_2 = ${p.z2}`)],
      [`Kontrolle über die Durchmesser: ${eq(l('d_1') + ` = ${mmx(d1)}`)}, ${eq(l('d_2') + ` = ${mmx(d2)}`)}. Die halbe Summe ist ${eq(`(${mmx(d1)} + ${mmx(d2)}) : 2 = ${mmx(a)}`)}. Stimmt.`, zl(teilkreise(p.z1, p.z2, { r1: 'r_1', r2: 'r_2', a: at }), `r_1 = ${mmx(d1 / 2)}`, `r_2 = ${mmx(d2 / 2)}`)],
    ]);
  },
  z14: (p) => {
    const a = (p.m * (p.z1 + p.z2)) / 2, S = p.z1 + p.z2, n = 1 + p.i, at = `a = ${mm2(a)}`, b = () => Z.paar(p, { m: `m = ${fmt(p.m)} mm`, a: at, z1: 'z_1 = ?', z2: 'z_2 = ?' });
    const T1: [string, string] = ['z_1 = ?', `z_1 = ${p.z1}`], T2: [string, string] = ['z_2 = ?', `z_2 = ${p.z2}`];
    return E([
      [gegGes(`Übersetzung i = z_2 : z_1 = ${p.i}, ${l('a = ' + mmx(a))}, ${l('m = ' + mmx(p.m))}`, 'z_1 und z_2'), hebe(b, at)],
      ['Zwei Unbekannte brauchen zwei Angaben. Der Achsabstand liefert die <b>Summe</b> der Zähne. Die Übersetzung liefert das <b>Verhältnis</b>.', zl(b, 'aus a:  z_1 + z_2', 'aus i:  z_2 = i · z_1')],
      [`Die Summe: ${eq(`z_1 + z_2 = 2 · a : m = 2 · ${mmx(a)} : ${mmx(p.m)} = ${S}`)}`, zl(b, 'z_1 + z_2 = 2 · a : m', `z_1 + z_2 = ${S}`)],
      [`Das grosse Rad hat ${p.i}-mal so viele Zähne. Teile die Summe in gleiche Teile: 1 Teil für das Ritzel, ${p.i} Teile für das Rad. Zusammen ${n} Teile.`, stuecke({ n, d: `z_1 + z_2 = ${S} Zähne`, m: 'z_1 = 1 Teil', unten: `z_2 = ${p.i} Teile` })],
      [`a) Ein Teil: ${eq(`z_1 = ${S} : (1 + ${p.i}) = ${S} : ${n} = ${p.z1}`)}`, rz(tausche(b, T1), `z_1 = ${S} : ${n}`, `z_1 = ${p.z1}`)],
      [`b) ${p.i} Teile: ${eq(`z_2 = i · z_1 = ${p.i} · ${p.z1} = ${p.z2}`)}`, rz(tausche(b, T1, T2), `z_2 = ${p.i} · ${p.z1}`, `z_2 = ${p.z2}`)],
      [`Kontrolle: ${eq(l('a') + ` = ${mmx(p.m)} · (${p.z1} + ${p.z2}) : 2 = ${mmx(a)}`)}. Beide Angaben sind erfüllt, denn ${eq(`${p.z2} : ${p.z1} = ${p.i}`)}.`, zl(tausche(b, T1, T2), `a = ${mmx(p.m)} · ${S} : 2 = ${mmx(a)}`, `i = ${p.z2} : ${p.z1} = ${p.i}`)],
    ], { falle: 'Durch i statt durch (1 + i) teilen. Das Ritzel zählt auch als Teil.' });
  },
  z15: (p) => {
    const m = p.m, da = m * (p.z1 + 2), a = (m * (p.z1 + p.z2)) / 2, z1t = `z_1 = ${p.z1}, d_a1 = ${mm2(da)}`, b = () => Z.paar(p, { z1: z1t, a: 'a = ?' });
    return E([
      [gegGes(`Ritzel z_1 = ${p.z1}, gemessen ${l('d_a1 = ' + mmx(da))}. Gegenrad z_2 = ${p.z2}`, `${l('m')} und ${l('a')}`), hebe(b, z1t, `z_2 = ${p.z2}`)],
      ['Der Achsabstand braucht den Modul. Den findest du am Ritzel. Räder im Eingriff haben denselben Modul, also gilt er auch für das Gegenrad.', zl(b, '1. Modul aus dem Ritzel', '2. Achsabstand mit beiden Rädern')],
      [`a) Gemessen ist der Kopfkreis. Er ist um zwei Kopfhöhen grösser als der Teilkreis: ${eq(l('d_a1') + ' = m · (z_1 + 2)')}`, schnitt({ da: 'd_a1', d: 'd_1', ha: 'h_a = m', hi: 'a' })],
      [`Also ${eq(`m = ${l('d_a1')} : (z_1 + 2) = ${mmx(da)} : ${p.z1 + 2} = ${mmx(m)}`)}. Das ist ein genormter Wert.`, rz(() => Z.paar(p, { z1: z1t, a: 'a = ?', m: `m = ${mmx(m)}` }), `m = ${mmx(da)} : ${p.z1 + 2}`, `m = ${mmx(m)}`)],
      ['b) Für den Achsabstand zählen die Teilkreise. Sie berühren sich. Von Mitte zu Mitte sind es zwei Radien.', teilkreise(p.z1, p.z2, { r1: 'r_1', r2: 'r_2', a: 'a = ?', hi: true })],
      [`${eq(l('a') + ` = m · (z_1 + z_2) : 2 = ${mmx(m)} · (${p.z1} + ${p.z2}) : 2 = ${mmr(a)}`)}`, rz(() => Z.paar(p, { z1: z1t, a: `a = ${mm2(a)}`, m: `m = ${mmx(m)}` }), `a = ${mmx(m)} · ${p.z1 + p.z2} : 2`, `a = ${mmr(a)}`)],
      [`Kontrolle mit den Radien: ${eq(`${mmx((m * p.z1) / 2)} + ${mmx((m * p.z2) / 2)} = ${mmx(a)}`)}. Das muss auch der Abstand der Wellen im Gehäuse sein. Am besten nachmessen.`, zl(teilkreise(p.z1, p.z2, { r1: 'r_1', r2: 'r_2', a: `a = ${mm2(a)}` }), `r_1 = ${mmx((m * p.z1) / 2)}`, `r_2 = ${mmx((m * p.z2) / 2)}`)],
    ]);
  },
  z16: (p) => {
    const b = () => Z.paar(p, { z1: `m = ${fmt(p.m1)} mm`, z2: `m = ${fmt(p.m2)} mm`, a: 'a = ?' }), p1 = PI * p.m1, p2 = PI * p.m2;
    return E([
      ['Ein Radpaar läuft nur, wenn jeder Zahn eine Lücke findet. Was muss dafür an beiden Rädern gleich sein?', hebe(b, `m = ${fmt(p.m1)} mm`, `m = ${fmt(p.m2)} mm`)],
      [`Entscheidend ist der Abstand von Zahn zu Zahn, die Teilung ${eq(l('p') + ' = π · m')}. Ritzel: ${eq(`π · ${mmx(p.m1)} = ${mm2(p1)}`)}. Rad: ${eq(`π · ${mmx(p.m2)} = ${mm2(p2)}`)}`, zl(b, `Ritzel: p = ${mm2(p1)}`, `Rad: p = ${mm2(p2)}`)],
      ['Lege die Zähne in Gedanken aneinander. Am Anfang passt es noch. Nach wenigen Zähnen trifft Zahn auf Zahn. Das Getriebe klemmt.', zahnreihen(p.m1, p.m2, mm2(p1), mm2(p2))],
      [`Darum stimmt: ${R('z16', p)}`, zahnreihen(p.m1, p.m1, mm2(p1), mm2(p1))],
      ['Den Achsabstand anpassen hilft nicht. Damit rückst du die Räder näher oder weiter. Die Abstände der Zähne bleiben verschieden.', zl(zahnreihen(p.m1, p.m2, mm2(p1), mm2(p2)), 'Achsabstand anders: Die Teilungen bleiben ungleich')],
    ], { test: 'Im Eingriff: gleicher Modul, gleiche Teilung. Die Zähnezahlen dürfen verschieden sein.' });
  },
  z17: (p) => {
    const m = p.m, d = m * p.z, da = d + 2 * m, f = m * (p.z - 2), df = d - 2.5 * m, t = { z: `z = ${p.z}`, m: `m = ${fmt(m)} mm`, d: `d = ${mmx(d)}`, da: `d_a = ${mmx(da)}`, df: `d_f = ${mmx(f)}` };
    const T = { ...t, df: `d_f = ${mmx(f)} ?` };
    return E([
      ['Rechne alle drei Werte selbst nach, der Reihe nach vom Teilkreis aus. Erst dann entscheiden.', () => Z.rad(p, T)],
      [`Teilkreis: ${eq(l('d') + ` = ${mmx(m)} · ${p.z} = ${mmx(d)}`)}. Dieser Wert stimmt.`, zl(radK(p.z, T, 'teil'), `d = ${mmx(m)} · ${p.z} = ${mmx(d)}  ✓`)],
      [`Kopfkreis: zwei Kopfhöhen dazu. ${eq(l('d_a') + ` = ${mmx(d)} + 2 · ${mmx(m)} = ${mmx(da)}`)}. Stimmt auch.`, zl(radK(p.z, T, 'kopf'), `d_a = ${mmx(d)} + ${mmx(2 * m)} = ${mmx(da)}  ✓`)],
      [`Fusskreis: Die Fusshöhe ist 1,25 · m, nicht 1 · m. ${eq(l('d_f') + ` = ${mmx(d)} − 2,5 · ${mmx(m)} = ${mmr(df)}`)}. Der Lernende hat ${mmx(f)}.`, zl(schnitt({ df: mm2(df), d: mmx(d), hf: 'h_f = 1,25 · m', hi: 'f' }), `d_f = ${mmx(d)} − ${mmx(2.5 * m)} = ${mmx(df)}`)],
      [`Falsch ist also ${R('z17', p)}. Er hat das Kopfspiel vergessen und nur 2 · m abgezogen. So würde der Kopf des Gegenrads am Zahngrund aufsitzen.`, zl(hebe(() => Z.zahn({ c: 'c', m: `m = ${fmt(m)} mm` }), 'c'), `c = 0,25 · ${mmx(m)} = ${mmx(0.25 * m)} fehlt`)],
    ]);
  },
  z18: (p) => {
    const m = p.m, d = m * p.z, da = d + 2 * m, t = { z: `z = ${p.z}`, m: `m = ${fmt(m)} mm`, da: 'd_a = ?' };
    return E([
      ['Im Kopf rechnest du in zwei kleinen Schritten: zuerst der Teilkreis, dann der Kopf dazu.', () => Z.rad(p, t)],
      [`Schritt 1: ${eq(`${p.z} · ${mmx(m)} = ${mmx(d)}`)}. Das ist der Teilkreis ${l('d')}.`, radK(p.z, { ...t, d: `d = ${mmx(d)}` }, 'teil')],
      [`Schritt 2: Oben und unten steht je ein Zahnkopf vor, jeder ${l(mmx(m))} hoch. Zusammen sind das ${l(mmx(2 * m))}.`, schnitt({ da: 'd_a = ?', d: mmx(d), ha: mmx(m), hi: 'a' })],
      [`${eq(`${mmx(d)} + ${mmx(2 * m)} = ${mmx(da)}`)}. Richtig ist also ${R('z18', p)}.`, rz(radK(p.z, { ...t, da: `d_a = ${mmx(da)}`, d: `d = ${mmx(d)}` }, 'kopf'), `d_a = ${mmx(d)} + ${mmx(2 * m)} = ${mmx(da)}`)],
      [`${mmx(d + m)} wäre nur ein Zahnkopf. Ein Durchmesser geht aber von Kopf zu gegenüberliegendem Kopf. Also immer zweimal m.`, zl(schnitt({ da: mmx(da), d: mmx(d), ha: mmx(m), hi: 'a' }), `${mmx(m)} oben + ${mmx(m)} unten = ${mmx(2 * m)}`)],
    ]);
  },
  z19: (p) => {
    const d = p.m * p.z, da = d + 2 * p.m, df = d - 2.5 * p.m, z = `z = ${p.z}`, b = { da: mm2(df), d: mm2(d), df: mm2(da), z };
    return E([
      ['Schau nur auf die Grösse. Der äussere Kreis muss den grössten Wert haben, der innere den kleinsten.', () => Z.rad(p, b)],
      [`Aussen liegt der Kopfkreis. Angeschrieben sind dort ${l(mm2(df))}. Das ist der kleinste der drei Werte. Da stimmt etwas nicht.`, hebe(radK(p.z, b, 'kopf'), mm2(df))],
      [`Rechne nach: ${eq(l('d_a') + ` = ${mmx(p.m)} · (${p.z} + 2) = ${mmx(da)}`)}. ${eq(l('d_f') + ` = ${mmx(p.m)} · (${p.z} − 2,5) = ${mmx(df)}`)}`, zl(() => Z.rad(p, b), `d_a = ${mmx(p.m)} · ${p.z + 2} = ${mmx(da)}`, `d_f = ${mmx(p.m)} · ${X(p.z - 2.5)} = ${mmx(df)}`)],
      [`Der Teilkreis ${eq(l('d') + ` = ${mmx(p.m)} · ${p.z} = ${mmx(d)}`)} hat den mittleren Wert und sitzt richtig in der Mitte.`, hebe(radK(p.z, b, 'teil'), mm2(d))],
      [`Also: ${R('z19', p)} Richtig sieht es so aus.`, () => Z.rad(p, { da: `d_a = ${mm2(da)}`, d: `d = ${mm2(d)}`, df: `d_f = ${mm2(df)}`, z })],
    ], { test: 'Reihenfolge am Aussenrad: d_f < d < d_a.' });
  },
};
