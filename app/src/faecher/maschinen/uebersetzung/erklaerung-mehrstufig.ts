// Bild-Erklärung Übersetzung, Karte «Mehrstufige Getriebe» (u12–u16, u22, u24, u25, u29, u31, u45–u48, u50, u51).
import type { SchrittMap } from '../../../core/erklaerung';
import { C } from '../../../core/draw/svg';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { kupplung } from '../getriebearten/schaltgetriebe';
import { bloecke } from '../zahnrad/rb/bilder';
import { AUFGABEN } from './aufgaben';
import * as B from './bilder';
import { ANTRIEBE, schieberad, schieberadBild, tischantrieb, tischBild } from './rb/antriebe';
import { AUFGABEN_RB, PAARE } from './rb/aufgaben';
import { abrollen, balken, bereiche, blockHell, gl, gleicheWelle, rahmen, rechnung, rpm, wHell, wort, wText, zeig, zHell } from './erklaerung-bilder';

const PI = Math.PI, N1 = v('n_1');
/** Zwei Stufen: Schema mit Abtriebstext und den Zähnezahlen. */
const zwei = (p: { z1: number; z2: number; z3: number; z4: number }, an: string, ab: string, o: Partial<B.Schema> = {}): Bild => () => B.schema({ stufen: [[p.z1, p.z2], [p.z3, Math.round(p.z4)]], an, ab, ...o });

export const MEHRSTUFIG: SchrittMap = {
  u12: (p) => {
    const i1 = p.z2 / p.z1, i2 = p.z4 / p.z3, ig = i1 * i2, n = p.n1 / ig, nz = p.n1 / i1, an = 'n_1 = ' + rpm(p.n1), b = zwei(p, an, 'n_ab = ?'), e = zwei(p, an, `n_ab = ${rpm(n)}`);
    return E([
      [gegGes(`z_1 = ${p.z1}, z_2 = ${p.z2}, z_3 = ${p.z3}, z_4 = ${p.z4}, ${v(an)}`, `i_1, i_2, i_ges und ${v('n_ab')}`), b],
      ['Folge der magenta Linie vom Motor zum Abtrieb. Wo sie von Rad zu Rad springt, ist eine Stufe. Hier springt sie zweimal: z_1 auf z_2 und z_3 auf z_4.', zHell(b, 1, 2, 3, 4)],
      [`a) Stufe 1, getrieben durch treibend: ${eq(`i_1 = ${p.z2} : ${p.z1} = <b>${fmt(i1)}</b>`)}`, mitZeilen(zHell(b, 1, 2), [`i_1 = ${p.z2} : ${p.z1} = ${fmt(i1)}`], { resultat: true })],
      [`b) Stufe 2 genauso. z_3 treibt, z_4 wird getrieben: ${eq(`i_2 = ${p.z4} : ${p.z3} = <b>${fmt(i2)}</b>`)}`, mitZeilen(zHell(b, 3, 4), [`i_2 = ${p.z4} : ${p.z3} = ${fmt(i2)}`], { resultat: true })],
      [`Warum malnehmen? Stufe 1 teilt die Drehzahl durch i_1. Die Zwischenwelle dreht mit ${v(rpm(nz))}. <b>Dieser</b> Wert wird in Stufe 2 nochmals geteilt. Zweimal teilen heisst: durch das Produkt teilen.`, wText(wHell(b, 1), 1, ['n_Z =', rpm(nz)])],
      [`c) ${eq(`i_ges = ${fmt(i1)} · ${fmt(i2)} ${gl(zeig(i1) * zeig(i2), ig)} <b>${fmt(ig)}</b>`)}`, mitZeilen(b, [`i_ges = ${fmt(i1)} · ${fmt(i2)} ${gl(zeig(i1) * zeig(i2), ig)} ${fmt(ig)}`], { resultat: true })],
      [`d) ${eq(`${v('n_ab')} = ${N1} : i_ges = ${fmt(p.n1)} : ${fmt(ig)} ${gl(p.n1 / zeig(ig), n)} ${v(rpm(n))}`)}`, mitZeilen(e, [`n_ab = ${fmt(p.n1)} : ${fmt(ig)} ${gl(p.n1 / zeig(ig), n)} ${rpm(n)}`], { resultat: true })],
      [`Kontrolle in zwei Schritten: Zwischenwelle ${rpm(nz)}, dann Stufe 2: ${fmt(nz)} · ${p.z3} : ${p.z4} ${gl((zeig(nz) * p.z3) / p.z4, n)} ${rpm((zeig(nz) * p.z3) / p.z4)}. Die Drehzahl fällt in jeder Stufe.`, balken('Drehzahl von Welle zu Welle', [['Antriebswelle', p.n1, rpm(p.n1), C.V], ['Zwischenwelle', nz, rpm(nz), C.V], ['Abtriebswelle', n, rpm(n), C.V]])],
    ]);
  },

  u13: (p) => {
    const i1 = p.z2 / p.z1, ig = i1 * p.i2, nab = p.n1 / ig, nz = p.n1 / i1, nam = (x: string) => ({ namen: [`z_1 = ${p.z1}`, `z_2 = ${p.z2}`, `z_3 = ${p.z3}`, x] }), an = 'n_1 = ' + rpm(p.n1), ab = 'n_ab = ' + rpm(nab), b = zwei(p, an, ab, nam('z_4 = ?')), e = zwei(p, an, ab, nam(`z_4 = ${fmt(p.z4)}`));
    const g = gl(p.n1 / zeig(nab), ig, 3);
    return E([
      [gegGes(`${v(an)}, ${v(ab)}, z_1 = ${p.z1}, z_2 = ${p.z2}, z_3 = ${p.z3}`, 'i_ges, i_2 und z_4'), b],
      ['Die Drehzahlen ganz vorne und ganz hinten sind bekannt. Damit kennst du das ganze Getriebe, aber noch nicht die Aufteilung. Rechne darum vom Ganzen zum Teil.', wHell(b, 0, 2)],
      [`a) ${eq(`i_ges = ${N1} : ${v('n_ab')} = ${fmt(p.n1)} : ${fmt(nab)} ${g} <b>${fmt(ig)}</b>`)}`, mitZeilen(wHell(b, 0, 2), [`i_ges = ${fmt(p.n1)} : ${fmt(nab)} ${g} ${fmt(ig)}`], { resultat: true })],
      [`Stufe 1 ist komplett bekannt: ${eq(`i_1 = ${p.z2} : ${p.z1} = ${fmt(i1)}`)}. Sie erledigt schon einen Teil der ${fmt(ig)}.`, mitZeilen(zHell(b, 1, 2), [`i_1 = ${p.z2} : ${p.z1} = ${fmt(i1)}`])],
      [`b) Aus ${eq('i_ges = i_1 · i_2')} folgt durch Teilen: ${eq(`i_2 = ${fmt(ig)} : ${fmt(i1)} = <b>${fmt(p.i2)}</b>`)}. Abziehen wäre falsch, weil Stufen malgenommen werden.`, mitZeilen(zHell(b, 3, 4), [`i_2 = ${fmt(ig)} : ${fmt(i1)} = ${fmt(p.i2)}`], { resultat: true })],
      [`c) In Stufe 2 treibt z_3. Das getriebene Rad ist ${fmt(p.i2)}-mal grösser: ${eq(`z_4 = ${fmt(p.i2)} · ${p.z3} = <b>${fmt(p.z4)}</b>`)}`, mitZeilen(zHell(e, 4), [`z_4 = ${fmt(p.i2)} · ${p.z3} = ${fmt(p.z4)}`], { resultat: true })],
      [`Kontrolle vorwärts: Zwischenwelle ${fmt(p.n1)} : ${fmt(i1)} = ${rpm(nz)}. Abtrieb ${fmt(nz)} · ${p.z3} : ${fmt(p.z4)} ${gl((zeig(nz) * p.z3) / p.z4, nab)} ${rpm((zeig(nz) * p.z3) / p.z4)}. Verlangt waren ${rpm(nab)}.`, wText(wHell(e, 1), 1, ['n_Z =', rpm(nz)])],
    ]);
  },

  u14: (p) => {
    const ig = (p.z2 * p.z4) / (p.z1 * p.z3), n = p.n1 / ig, U = (PI * p.dT) / 1000, vv = U * n, an = 'n_1 = ' + rpm(p.n1), T = { trommel: 'ø' + p.dT + ' mm' }, b = zwei(p, an, 'v = ?', T), e = zwei(p, an, undefined as unknown as string, T);
    return E([
      [gegGes(`z_1 = ${p.z1}, z_2 = ${p.z2}, z_3 = ${p.z3}, z_4 = ${p.z4}, ${v(an)}, ${l(`d_T = ${p.dT} mm`)}`, `Trommeldrehzahl ${v('n_T')} und Hubgeschwindigkeit ${v('v')}`), b],
      ['Teile die Aufgabe in zwei Hälften: Das Getriebe macht aus schnell langsam. Die Trommel macht aus Drehen ein Heben. Die Trommel sitzt auf derselben Welle wie z_4 und dreht gleich schnell.', wHell(zHell(b, 4), 2)],
      [`Getriebe: ${eq(`i_ges = (${p.z2} · ${p.z4}) : (${p.z1} · ${p.z3}) = ${fmt(ig)}`)}. Oben stehen alle getriebenen Räder, unten alle treibenden.`, mitZeilen(zHell(b, 2, 4), [`i_ges = (${p.z2} · ${p.z4}) : (${p.z1} · ${p.z3}) = ${fmt(ig)}`], { resultat: true })],
      [`a) ${eq(`${v('n_T')} = ${fmt(p.n1)} : ${fmt(ig)} ${gl(p.n1 / zeig(ig), n)} ${v(rpm(n))}`)}`, mitZeilen(wHell(b, 2), [`n_T = ${fmt(p.n1)} : ${fmt(ig)} ${gl(p.n1 / zeig(ig), n)} ${rpm(n)}`], { resultat: true })],
      [`Trommel: Bei einer Umdrehung wickelt sie genau ihren Umfang auf. ${eq(`π · ${l('d_T')} = π · ${fmt(p.dT / 1000, 3)} m = ${l(fmt(U, 3) + ' m')}`)} Seil.`, abrollen(1, { u: `Umfang = ${fmt(U, 3)} m Seil`, a: '1 Umdrehung der Trommel' })],
      [`b) Pro Minute sind es ${fmt(n)} Umdrehungen: ${eq(`${v('v')} = ${fmt(U, 3)} m · ${rpm(n)} ${gl(zeig(U, 3) * zeig(n), vv)} ${v(fmt(vv) + ' m/min')}`)}`, mitZeilen(e, [`v = ${fmt(U, 3)} · ${fmt(n)} ${gl(zeig(U, 3) * zeig(n), vv)} ${fmt(vv)} m/min`], { resultat: true })],
      [`Kontrolle: Ohne Getriebe wären es ${fmt(U, 3)} · ${fmt(p.n1)} ${gl(zeig(U, 3) * p.n1, U * p.n1)} ${fmt(U * p.n1)} m/min. Geteilt durch i_ges = ${fmt(ig)} gibt etwa ${fmt(zeig(U * p.n1) / zeig(ig))} m/min. Eine Winde soll langsam heben, das passt.`, balken('Seilgeschwindigkeit', [['Trommel direkt am Motor', U * p.n1, `${fmt(U * p.n1)} m/min`, C.V], ['mit Getriebe', vv, `${fmt(vv)} m/min`, C.V]])],
    ]);
  },

  u15: (p) => {
    const z = p.zs, i = [z[1] / z[0], z[3] / z[2], z[5] / z[4]], ig = i[0] * i[1] * i[2], n = p.n1 / ig, S = [p.n1, p.n1 / i[0], p.n1 / i[0] / i[1], n], sch = (ab: string): Bild => () => B.schema({ stufen: [[z[0], z[1]], [z[2], z[3]], [z[4], z[5]]], an: 'n_1 = ' + rpm(p.n1), ab }), b = sch('n_ab = ?');
    return E([
      [gegGes(`${z.map((x: number, k: number) => `z_${k + 1} = ${x}`).join(', ')}, ${v('n_1 = ' + rpm(p.n1))}`, `i_ges und ${v('n_ab')}`), b],
      ['Drei Stufen sehen schwierig aus, sind aber dreimal dasselbe. Ordne zuerst: Ungerade Nummern (gelb) treiben. Gerade Nummern werden getrieben.', zHell(b, 1, 3, 5)],
      [`Jede Stufe einzeln: ${eq(`i_1 = ${z[1]} : ${z[0]} = ${fmt(i[0])}`)}, ${eq(`i_2 = ${z[3]} : ${z[2]} = ${fmt(i[1])}`)}, ${eq(`i_3 = ${z[5]} : ${z[4]} = ${fmt(i[2])}`)}`, mitZeilen(b, [`i_1 = ${fmt(i[0])}    i_2 = ${fmt(i[1])}    i_3 = ${fmt(i[2])}`])],
      [`a) Alle drei hintereinander, also malnehmen: ${eq(`i_ges = ${i.map((x) => fmt(x)).join(' · ')} ${gl(zeig(i[0]) * zeig(i[1]) * zeig(i[2]), ig)} <b>${fmt(ig)}</b>`)}`, mitZeilen(zHell(b, 2, 4, 6), [`i_ges = ${i.map((x) => fmt(x)).join(' · ')} ${gl(zeig(i[0]) * zeig(i[1]) * zeig(i[2]), ig)} ${fmt(ig)}`], { resultat: true })],
      [`b) ${eq(`${v('n_ab')} = ${fmt(p.n1)} : ${fmt(ig)} ${gl(p.n1 / zeig(ig), n)} ${v(rpm(n))}`)}`, mitZeilen(sch(`n_ab = ${rpm(n)}`), [`n_ab = ${fmt(p.n1)} : ${fmt(ig)} ${gl(p.n1 / zeig(ig), n)} ${rpm(n)}`], { resultat: true })],
      [`Kontrolle von Welle zu Welle: ${S.map((x) => fmt(x)).join(' → ')} /min. Jede Stufe teilt den vorherigen Wert durch ihr eigenes i. Am Schluss steht wieder ${rpm(n)}.`, balken('Drehzahl von Welle zu Welle', S.map((x, k) => [['Antrieb', 'nach Stufe 1', 'nach Stufe 2', 'nach Stufe 3'][k], x, rpm(x), C.V] as [string, number, string, string]))],
    ]);
  },

  u16: (p) => {
    const i1r = p.z2 / p.z1, i2r = p.z4 / p.z3, i1 = p.f === 0 ? p.z1 / p.z2 : i1r, i2 = p.f === 1 ? p.z3 / p.z4 : i2r, d1 = p.f === 0 ? 3 : undefined, d2 = p.f === 1 ? 3 : undefined, ig = p.f === 2 ? i1 + i2 : i1 * i2, nab = p.f === 3 ? p.n1 * ig : p.n1 / ig, igr = i1r * i2r, nr = p.n1 / igr;
    const zl = [
      `i_1 = ${p.f === 0 ? `${p.z1} : ${p.z2}` : `${p.z2} : ${p.z1}`} = ${fmt(i1, d1)}`, `i_2 = ${p.f === 1 ? `${p.z3} : ${p.z4}` : `${p.z4} : ${p.z3}`} = ${fmt(i2, d2)}`,
      `i_ges = ${fmt(i1, d1)} ${p.f === 2 ? '+' : '·'} ${fmt(i2, d2)} = ${fmt(ig)}`, `n_ab = ${fmt(p.n1)} ${p.f === 3 ? '·' : ':'} ${fmt(ig)} = ${fmt(nab)} /min`,
    ];
    const ok = [
      `Schritt 1: Oben muss das getriebene Rad stehen. Das ist z_2 = ${p.z2}. Hier steht ${p.z2} : ${p.z1}. Das stimmt.`,
      `Schritt 2: In der zweiten Stufe wird z_4 = ${p.z4} getrieben. Es steht oben. Das stimmt.`,
      'Schritt 3: Zwei Stufen hintereinander werden malgenommen. Das Zeichen ist richtig. Das stimmt.',
    ], nein = [
      `Schritt 1: Oben muss das getriebene Rad z_2 = ${p.z2} stehen. Hier steht z_1 = ${p.z1} oben. i_1 wird kleiner als 1, obwohl es ins Langsame geht. <b>Schritt 1</b> ist falsch.`,
      `Schritt 2: Oben muss z_4 = ${p.z4} stehen, denn z_3 treibt. Hier ist es vertauscht. i_2 wird kleiner als 1. <b>Schritt 2</b> ist falsch.`,
      `Schritt 3: Hier steht ein Plus. Stufe 2 teilt aber die schon geteilte Drehzahl nochmals. Es braucht «·». <b>Schritt 3</b> ist falsch.`,
      `Schritt 4: Die Abtriebswelle soll mit ${rpm(nab)} drehen, schneller als der Motor. Beide Stufen gehen aber ins Langsame. Man muss teilen. <b>Schritt 4</b> ist falsch.`,
    ];
    const an = 'n_1 = ' + rpm(p.n1);
    return E([
      ['Prüfe jede Zeile einzeln und hör beim ersten Fehler auf. Spätere Zeilen können richtig gerechnet sein und trotzdem falsche Zahlen haben.', rechnung(zl, ['', '', '', ''])],
      ['Bereite dich am Bild vor: z_1 und z_3 treiben, z_2 und z_4 werden getrieben (gelb). Beide getriebenen Räder sind grösser. Es geht zweimal ins Langsame.', zHell(zwei(p, an, 'n_ab'), 2, 4)],
      ...ok.slice(0, p.f).map((t, k): [string, Bild] => [t, rechnung(zl, [0, 1, 2, 3].map((j) => (j < k ? 'ok' : j === k ? 'jetzt' : '')))]),
      [nein[p.f], rechnung(zl, [0, 1, 2, 3].map((j) => (j < p.f ? 'ok' : j === p.f ? 'falsch' : '')))],
      [`Richtig gerechnet: ${eq(`i_1 = ${fmt(i1r)}`)}, ${eq(`i_2 = ${fmt(i2r)}`)}, ${eq(`i_ges = (${p.z2} · ${p.z4}) : (${p.z1} · ${p.z3}) = ${fmt(igr)}`)}, ${eq(`${v('n_ab')} = ${fmt(p.n1)} : ${fmt(igr)} ${gl(p.n1 / zeig(igr), nr)} ${v(rpm(nr))}`)}. Das ist kleiner als ${N1}, wie das Bild es verlangt.`, zwei(p, an, `n_ab = ${rpm(nr)}`)],
    ]);
  },

  u22: (p) => {
    const b = zwei(p, 'n_1 = ' + rpm(p.n1), 'n_ab'), g = p.z2 / p.z3;
    return E([
      ['Suche die Räder z_2 und z_3 im Bild. Worauf sitzen sie? Greifen sie ineinander?', zHell(b, 2, 3)],
      ['Beide sitzen fest auf der Zwischenwelle (gelb). Sie greifen <b>nicht</b> ineinander. Dreht die Welle einmal, dann dreht auch jedes Rad genau einmal. Die Drehzahl ist gleich.', wHell(zHell(b, 2, 3), 1)],
      ['Jetzt von vorne gesehen: Die Welle dreht um ein Stück weiter. Beide Räder überstreichen den gleichen Winkel.', gleicheWelle(p.z2, p.z3, { ta: `z_2 = ${p.z2}`, tb: `z_3 = ${p.z3}` })],
      [`Der Weg am Teilkreis ist aber verschieden. Aussen am grösseren Rad ist der Bogen länger. z_2 ist ${fmt(g)}-mal so gross wie z_3, also auch sein Weg und sein v (bei gleichem Modul).`, gleicheWelle(p.z2, p.z3, { ta: `z_2 = ${p.z2}`, tb: `z_3 = ${p.z3}`, weg: true, r: ['langer Weg', 'kurzer Weg'] })],
      [`Richtig ist: ${wort(AUFGABEN, 'u22', p)}. «Die Umfangsgeschwindigkeit ist gleich, die Drehzahl ist verschieden» gilt für Räder im <b>Eingriff</b>, zum Beispiel z_1 und z_2.`, zHell(b, 1, 2)],
    ]);
  },

  u24: (p) => {
    const nz = (p.n1 * p.z1) / p.z2, d2 = p.mm * p.z2, d3 = p.mm * p.z3, V = (d: number) => (PI * d * nz) / 1000, b = zwei(p, 'n_1 = ' + rpm(p.n1), 'n_ab'), M = fmt(p.mm), W = (d: number, k: number) => gl((PI * d * zeig(nz)) / 1000, V(d)) + ' ' + v(fmt(V(d)) + (k ? ' m/min' : ''));
    const t = { ta: `d_2 = ${fmt(d2, 3)} mm`, tb: `d_3 = ${fmt(d3, 3)} mm` };
    return E([
      [gegGes(`${l('m = ' + M + ' mm')}, z_1 = ${p.z1}, z_2 = ${p.z2}, z_3 = ${p.z3}, ${v('n_1 = ' + rpm(p.n1))}. z_4 brauchst du nicht.`, `${v('n_Z')}, v an z_2, v an z_3`), b],
      ['z_2 und z_3 sitzen fest auf der gelben Zwischenwelle. Es gibt also nur <b>eine</b> Drehzahl n_Z, aber zwei verschiedene Durchmesser.', wHell(zHell(b, 2, 3), 1)],
      [`a) Nur Stufe 1 zählt: ${eq(`${v('n_Z')} = ${fmt(p.n1)} · ${p.z1} : ${p.z2} = ${v(rpm(nz))}`)}`, mitZeilen(wText(wHell(b, 1), 1, ['n_Z =', rpm(nz)]), [`n_Z = ${fmt(p.n1)} · ${p.z1} : ${p.z2} = ${rpm(nz)}`], { resultat: true })],
      [`Teilkreise mit d = m · z: ${eq(`${l('d_2')} = ${M} · ${p.z2} = ${l(fmt(d2, 3) + ' mm')}`)}, ${eq(`${l('d_3')} = ${M} · ${p.z3} = ${l(fmt(d3, 3) + ' mm')}`)}. Für m/min rechnest du sie in Meter um: durch 1000.`, gleicheWelle(p.z2, p.z3, t)],
      [`b) Umfang mal Umdrehungen pro Minute: ${eq(`${v('v_2')} = π · ${fmt(d2 / 1000, 4)} m · ${rpm(nz)} ${W(d2, 1)}`)}`, mitZeilen(gleicheWelle(p.z2, p.z3, { ...t, weg: true, r: [`v_2 = ${fmt(V(d2))} m/min`, 'v_3 = ?'] }), [`v_2 = π · ${fmt(d2 / 1000, 4)} · ${fmt(nz)} ${gl((PI * d2 * zeig(nz)) / 1000, V(d2))} ${fmt(V(d2))} m/min`], { resultat: true })],
      [`c) Gleiche Drehzahl, kleinerer Durchmesser: ${eq(`${v('v_3')} = π · ${fmt(d3 / 1000, 4)} m · ${rpm(nz)} ${W(d3, 1)}`)}`, mitZeilen(gleicheWelle(p.z2, p.z3, { ...t, weg: true, r: [`v_2 = ${fmt(V(d2))} m/min`, `v_3 = ${fmt(V(d3))} m/min`] }), [`v_3 = π · ${fmt(d3 / 1000, 4)} · ${fmt(nz)} ${gl((PI * d3 * zeig(nz)) / 1000, V(d3))} ${fmt(V(d3))} m/min`], { resultat: true })],
      [`Kontrolle mit den Verhältnissen: ${eq(`${v('v_2 : v_3')} = ${fmt(V(d2))} : ${fmt(V(d3))} = ${fmt(zeig(V(d2)) / zeig(V(d3)))}`)} und ${eq(`z_2 : z_3 = ${p.z2} : ${p.z3} = ${fmt(p.z2 / p.z3)}`)}. Das muss gleich sein (bis auf die Rundung). Auf einer Welle wächst v wie der Durchmesser.`, balken('Umfangsgeschwindigkeit', [['an z_2', V(d2), `${fmt(V(d2))} m/min`, C.V], ['an z_3', V(d3), `${fmt(V(d3))} m/min`, C.V]])],
    ]);
  },

  u25: (p) => {
    const n = p.n, b: Bild = () => B.schema({ stufen: p.stufen, an: 'n_1 = ' + rpm(p.n1), ab: 'n_ab' }), W = ['Antriebswelle', ...Array.from({ length: n - 1 }, (_, k) => (n > 2 ? `Zwischenwelle ${k + 1}` : 'Zwischenwelle')), 'Abtriebswelle'];
    const alle = Array.from({ length: 2 * n }, (_, k) => k + 1), wellen = Array.from({ length: n + 1 }, (_, k) => k);
    return E([
      ['Kläre zuerst zwei Wörter. Eine <b>Stufe</b> ist ein Radpaar, dessen Zähne ineinandergreifen. Eine <b>Welle</b> ist eine Achse, auf der die Räder sitzen.', b],
      ['Fahre der magenta Linie nach. Jedes Mal, wenn sie senkrecht von einem Rad ins andere springt, hast du eine Stufe.', zHell(b, 1, 2)],
      [`a) Paare: ${p.stufen.map((_: unknown, k: number) => `z_${2 * k + 1} mit z_${2 * k + 2}`).join(', ')}. Das ${n === 1 ? 'ist <b>1 Stufe</b>' : `sind <b>${n} Stufen</b>`}.`, mitZeilen(zHell(b, ...alle), [`${2 * n} Räder : 2 = ${n} ${n === 1 ? 'Stufe' : 'Stufen'}`], { resultat: true })],
      [`b) Jetzt die waagrechten Balken: ${W.join(', ')}. Das sind <b>${n + 1} Wellen</b>.`, mitZeilen(wHell(b, ...wellen), [`${n + 1} Wellen`], { resultat: true })],
      [n === 1 ? 'Kontrolle: Jede Stufe verbindet zwei Wellen. Eine Stufe, also zwei Wellen. Das Getriebe heisst einstufig.' : `Kontrolle: Die erste Stufe braucht zwei Wellen. Jede weitere bringt eine dazu: ${n} + 1 = ${n + 1}. z_2 und z_3 sind keine Stufe. Sie sitzen auf derselben Welle und drehen gleich schnell.`, n === 1 ? wHell(zHell(b, 1, 2), 0, 1) : wHell(zHell(b, 2, 3), 1)],
    ]);
  },

  u29: (p) => {
    const i = p.i1 * p.i2, nz = p.n1 / p.i1, n = p.n1 / i, Mab = p.M1 * i, d4 = p.m2 * p.z4, F = (2 * Mab) / (d4 / 1000), an = 'n_1 = ' + rpm(p.n1), b = zwei(p, an, 'n_ab = ?'), e = zwei(p, an, `n_ab = ${rpm(n)}`), I = fmt(i, 2);
    return E([
      [gegGes(`${v(an)}, ${m('M_1 = ' + p.M1 + ' Nm')}, z_1 = ${p.z1}, z_2 = ${p.z2}, z_3 = ${p.z3}, z_4 = ${p.z4}, ${l('m = ' + fmt(p.m2) + ' mm')}`, `i_ges, ${v('n_Z')}, ${v('n_ab')}, ${m('M_ab')}, ${f('F_u')}, Drehsinn`), b],
      [`a) Zwei Stufen: ${eq(`i_1 = ${p.z2} : ${p.z1} = ${fmt(p.i1)}`)}, ${eq(`i_2 = ${p.z4} : ${p.z3} = ${fmt(p.i2)}`)}. Hintereinander: ${eq(`i_ges = ${fmt(p.i1)} · ${fmt(p.i2)} = <b>${I}</b>`)}`, mitZeilen(zHell(b, 1, 2, 3, 4), [`i_ges = ${fmt(p.i1)} · ${fmt(p.i2)} = ${I}`], { resultat: true })],
      [`b) Bis zur Zwischenwelle wirkt nur Stufe 1: ${eq(`${v('n_Z')} = ${fmt(p.n1)} : ${fmt(p.i1)} = ${v(rpm(nz))}`)}`, mitZeilen(wText(wHell(b, 1), 1, ['n_Z =', rpm(nz)]), [`n_Z = ${fmt(p.n1)} : ${fmt(p.i1)} = ${rpm(nz)}`], { resultat: true })],
      [`c) Bis zum Abtrieb wirken beide: ${eq(`${v('n_ab')} = ${fmt(p.n1)} : ${I} = ${v(rpm(n))}`)}`, mitZeilen(wHell(e, 2), [`n_ab = ${fmt(p.n1)} : ${I} = ${rpm(n)}`], { resultat: true })],
      [`d) Was die Drehzahl verliert, gewinnt das Drehmoment. Darum hier <b>mal</b> i: ${eq(`${m('M_ab')} = ${p.M1} Nm · ${I} = ${m(fmt(Mab, 2) + ' Nm')}`)}`, balken('Drehmoment', [['am Motor', p.M1, `${p.M1} Nm`, C.M], ['am Abtrieb', Mab, `${fmt(Mab, 2)} Nm`, C.M]])],
      [`e) Der Hebelarm der Zahnkraft ist der Radius von z_4. ${eq(`${l('d_4')} = ${fmt(p.m2)} · ${p.z4} = ${l(fmt(d4) + ' mm')}`)}. Radius = d : 2, darum steht die 2 oben: ${eq(`${f('F_u')} = 2 · ${fmt(Mab, 2)} Nm : ${fmt(d4 / 1000, 4)} m = ${f(fmt(F) + ' N')}`)}`, mitZeilen(zHell(e, 4), [`F_u = 2 · ${fmt(Mab, 2)} : ${fmt(d4 / 1000, 4)} = ${fmt(F)} N`], { resultat: true })],
      [`f) Jeder Eingriff dreht den Drehsinn um. Zwei Eingriffe heben sich auf: Die Abtriebswelle dreht ${wort(AUFGABEN, 'u29', p, 5)}.`, zHell(e, 1, 4)],
      [`Kontrolle: Ohne Verluste bleibt M · n gleich. Motor: ${p.M1} · ${fmt(p.n1)} = ${fmt(p.M1 * p.n1)}. Abtrieb: ${fmt(Mab, 2)} · ${fmt(n)} ${gl(Mab * zeig(n), p.M1 * p.n1)} ${fmt(Mab * zeig(n))}. Das passt.`, balken('Drehzahl', [['am Motor', p.n1, rpm(p.n1), C.V], ['am Abtrieb', n, rpm(n), C.V]])],
    ]);
  },

  u31: (p) => {
    const pr = [[p.z1, p.S - p.z1], [p.z3, p.S - p.z3], [p.z5, p.S - p.z5]] as [number, number][], a = (p.mm * p.S) / 2, b = (k: 1 | 2 | 3 | null): Bild => () => kupplung(k, { zs: pr, titel: 'Kupplungs-Getriebe mit drei Gängen' });
    const n = pr.map(([x, y]) => (p.n1 * x) / y), i1 = pr[0][1] / pr[0][0], M = p.M1 * i1;
    return E([
      [gegGes(`${l('a = ' + fmt(a, 3) + ' mm')}, ${l('m = ' + fmt(p.mm) + ' mm')}, z_1 = ${p.z1}, z_3 = ${p.z3}, z_5 = ${p.z5}, ${v('n_1 = ' + rpm(p.n1))}, ${m('M_1 = ' + p.M1 + ' Nm')}`, `Zähnezahlen, drei Drehzahlen, ${m('M_ab')}`), b(null)],
      [`a) Es gibt nur zwei Wellen, also nur <b>einen</b> Achsabstand. Er ist die Summe der zwei Radien eines Paares. Nach der Summe umgestellt: ${eq(`z_1 + z_2 = 2 · ${fmt(a, 3)} : ${fmt(p.mm)} = <b>${p.S}</b>`)}`, mitZeilen(b(null), [`z_1 + z_2 = 2 · ${fmt(a, 3)} : ${fmt(p.mm)} = ${p.S}`], { resultat: true })],
      [`b) c) d) Jedes Paar muss auf ${p.S} kommen. Zieh das bekannte Rad ab: ${pr.map(([x, y], k) => eq(`z_${2 * k + 2} = ${p.S} − ${x} = <b>${y}</b>`)).join(', ')}`, mitZeilen(b(null), pr.map(([x, y], k) => `z_${2 * k + 2} = ${p.S} − ${x} = ${y}`))],
      ...pr.map(([x, y], k): [string, Bild] => [`${'efg'[k]}) K${k + 1} ist geschlossen. Die Kraft läuft nur über z_${2 * k + 1} und z_${2 * k + 2}. Die anderen Räder drehen leer mit. ${eq(`${v('n_ab')} = ${fmt(p.n1)} · ${x} : ${y} = ${v(rpm(n[k]))}`)}`, mitZeilen(b((k + 1) as 1 | 2 | 3), [`n_ab = ${fmt(p.n1)} · ${x} : ${y} = ${rpm(n[k])}`], { resultat: true })]),
      [`h) Am langsamsten ist K1. Dort ist i am grössten: ${pr[0][1]} : ${pr[0][0]} = ${fmt(i1)}. ${eq(`${m('M_ab')} = ${p.M1} Nm · ${fmt(i1)} = ${m(fmt(M, 2) + ' Nm')}`)}`, mitZeilen(b(1), [`M_ab = ${p.M1} · ${fmt(i1)} = ${fmt(M, 2)} Nm`], { resultat: true })],
      [`i) Gleiche Summe, weil ${wort(AUFGABEN, 'u31', p, 8)}. «Alle Räder sollen gleich schnell drehen» wäre sinnlos. Dann gäbe es keine drei Gänge.`, balken('Drehzahl am Abtrieb', n.map((x, k) => [`K${k + 1}`, x, rpm(x), C.V] as [string, number, string, string]))],
      [`Kontrolle an K3: ${p.z5} und ${p.S - p.z5} Zähne sind gleich viele. Dann muss der Abtrieb genau so schnell drehen wie der Motor: ${rpm(n[2])}. Das stimmt.`, b(3)],
    ]);
  },

  u45: (p) => {
    const i1 = p.z2 / p.z1, i2 = p.z4 / p.z3, i = i1 * i2, n = p.na / i, an = 'n_a = ' + rpm(p.na), b = zwei(p, an, 'n_e = ?'), I = fmt(i, 3);
    return E([
      [gegGes(`${v(an)}, z_1 = ${p.z1}, z_2 = ${p.z2}, z_3 = ${p.z3}, z_4 = ${p.z4}`, `i_1, i_2, i und ${v('n_e')}`), b],
      ['Nur die Namen sind neu: n_a ist die <b>A</b>nfangsdrehzahl am Motor, n_e die <b>E</b>nddrehzahl am Abtrieb. i ohne Index ist das ganze Getriebe.', wHell(b, 0, 2)],
      [`a) ${eq(`i_1 = ${p.z2} : ${p.z1} = <b>${fmt(i1, 3)}</b>`)}`, mitZeilen(zHell(b, 1, 2), [`i_1 = ${p.z2} : ${p.z1} = ${fmt(i1, 3)}`], { resultat: true })],
      [`b) ${eq(`i_2 = ${p.z4} : ${p.z3} = <b>${fmt(i2, 3)}</b>`)}`, mitZeilen(zHell(b, 3, 4), [`i_2 = ${p.z4} : ${p.z3} = ${fmt(i2, 3)}`], { resultat: true })],
      [`c) ${eq(`i = ${fmt(i1, 3)} · ${fmt(i2, 3)} = <b>${I}</b>`)}. ${Math.abs(i1 + i2 - i) < 0.01 ? 'Achtung: Hier gibt die Summe zufällig dasselbe. Trotzdem gilt immer malnehmen.' : `Zusammenzählen gäbe ${fmt(i1 + i2, 3)}, das wäre falsch.`}`, mitZeilen(zHell(b, 1, 2, 3, 4), [`i = ${fmt(i1, 3)} · ${fmt(i2, 3)} = ${I}`], { resultat: true })],
      [`d) Aus ${eq(`i = ${v('n_a : n_e')}`)} wird ${eq(`${v('n_e')} = ${v('n_a')} : i = ${fmt(p.na)} : ${I} ${gl(p.na / zeig(i, 3), n)} ${v(rpm(n))}`)}`, mitZeilen(zwei(p, an, `n_e = ${rpm(n)}`), [`n_e = ${fmt(p.na)} : ${I} ${gl(p.na / zeig(i, 3), n)} ${rpm(n)}`], { resultat: true })],
      [`Kontrolle direkt mit den Zähnezahlen: ${eq(`${fmt(p.na)} · (${p.z1} · ${p.z3}) : (${p.z2} · ${p.z4}) = ${v(rpm(n))}`)}. Treibende Räder stehen oben, getriebene unten. Es bleibt gleich.`, zHell(zwei(p, an, `n_e = ${rpm(n)}`), 1, 3)],
    ]);
  },

  u46: (p) => {
    const [a, c] = PAARE[p.k], i1 = c / a, i = 4 * i1, ne = p.n1 / i, sch = (q: [number, number], ab: string): Bild => () => B.schema({ stufen: [q, [34, 136]], an: 'n_1 = ' + rpm(p.n1), ab }), b = sch(PAARE[p.k], 'n_e = ?');
    const N = PAARE.map(([x, y]) => p.n1 / ((y / x) * 4));
    return E([
      [gegGes(`${v('n_1 = ' + rpm(p.n1))}, Paar ${a}/${c}, dann z_3 = 34 und z_4 = 136`, `i_1, i_2, i, ${v('n_e')} und das schnellste Paar`), b],
      ['Getauscht wird nur das erste Paar (gelb). Die zweite Stufe bleibt fest. So bekommt der Tisch mit wenig Aufwand vier Drehzahlen.', zHell(b, 1, 2)],
      [`a) ${eq(`i_1 = ${c} : ${a} = <b>${fmt(i1)}</b>`)}`, mitZeilen(zHell(b, 1, 2), [`i_1 = ${c} : ${a} = ${fmt(i1)}`], { resultat: true })],
      [`b) Die feste Stufe: ${eq('i_2 = 136 : 34 = <b>4</b>')}`, mitZeilen(zHell(b, 3, 4), ['i_2 = 136 : 34 = 4'], { resultat: true })],
      [`c) d) ${eq(`i = ${fmt(i1)} · 4 = <b>${fmt(i)}</b>`)} und ${eq(`${v('n_e')} = ${fmt(p.n1)} : ${fmt(i)} = ${v(rpm(ne))}`)}`, mitZeilen(sch(PAARE[p.k], `n_e = ${rpm(ne)}`), [`i = ${fmt(i1)} · 4 = ${fmt(i)}`, `n_e = ${fmt(p.n1)} : ${fmt(i)} = ${rpm(ne)}`], { resultat: true })],
      [`e) Schnell heisst: möglichst wenig verkleinern. Du suchst also das <b>kleinste</b> i_1. Bei 52/104 ist es nur 2. Antwort: ${wort(AUFGABEN_RB, 'u46', p, 4)}.`, sch([52, 104], `n_e = ${rpm(N[3])}`)],
      [`Kontrolle: Alle vier Paare gerechnet geben ${N.map((x) => fmt(x)).join(', ')} /min. 26/130 hat zwar das kleinste Ritzel, aber i_1 = 5. Es gibt die kleinste Drehzahl.`, balken('Tischdrehzahl je Paar', PAARE.map(([x, y], k) => [`${x}/${y}  (i_1 = ${fmt(y / x)})`, N[k], rpm(N[k]), C.V]), 3)],
    ]);
  },

  u47: (p) => {
    const n = [p.n1 / (p.ig * p.i1), p.n1 / (p.ik * p.i1), p.n1 / (p.ig * p.i2), p.n1 / (p.ik * p.i2)], b: Bild = () => bloecke({ teile: ['Motor', 'Riemen\nstufenlos', 'Schalt-\ngetriebe', 'Spindel'], unter: ['', `i = ${fmt(p.ik)} … ${fmt(p.ig)}`, `i_1 = ${fmt(p.i1)} / i_2 = ${fmt(p.i2)}`, ''], an: `n_1 = ${p.n1}/min`, ab: 'n = ?' });
    const st = (k: number, r: number, s: number, ab: string): Bild => blockHell(() => bloecke({ teile: ['Motor', 'Riemen', `Stufe ${k}`, 'Spindel'], unter: ['', `i = ${fmt(r)}`, `i = ${fmt(s)}`, ''], an: `n_1 = ${p.n1}/min`, ab }), 1, 2);
    const re = (k: number, r: number, s: number, x: number, na: string): Bild => mitZeilen(st(k, r, s, `n = ${rpm(x)}`), [`${na} = ${p.n1} : (${fmt(r)} · ${fmt(s)}) = ${rpm(x)}`], { resultat: true });
    return E([
      [gegGes(`${v('n_1 = ' + rpm(p.n1))}, Riemen i_g = ${fmt(p.ig)} bis i_k = ${fmt(p.ik)}, Stufe 1 mit i_1 = ${fmt(p.i1)}, Stufe 2 mit i_2 = ${fmt(p.i2)}`, 'kleinste und grösste Drehzahl je Stufe'), b],
      ['Riemen und Schaltgetriebe kommen nacheinander. Jedes teilt die Drehzahl durch sein i. Am Riemen kannst du jedes i zwischen i_g und i_k einstellen. Am Schaltgetriebe gibt es nur zwei feste Stufen.', blockHell(b, 1, 2)],
      ['Denke umgekehrt: Du teilst durch i. Eine <b>grosse</b> Zahl i gibt darum eine <b>kleine</b> Drehzahl. Für n_min nimmst du i_g, für n_max nimmst du i_k.', blockHell(b, 1)],
      [`a) Stufe 1, langsamster Riemen: ${eq(`${v('n_min')} = ${p.n1} : (${fmt(p.ig)} · ${fmt(p.i1)}) = ${v(rpm(n[0]))}`)}`, re(1, p.ig, p.i1, n[0], 'n_min')],
      [`b) Stufe 1, schnellster Riemen: ${eq(`${v('n_max')} = ${p.n1} : (${fmt(p.ik)} · ${fmt(p.i1)}) = ${v(rpm(n[1]))}`)}`, re(1, p.ik, p.i1, n[1], 'n_max')],
      [`c) Stufe 2, langsamster Riemen: ${eq(`${v('n_min')} = ${p.n1} : (${fmt(p.ig)} · ${fmt(p.i2)}) = ${v(rpm(n[2]))}`)}`, re(2, p.ig, p.i2, n[2], 'n_min')],
      [`d) Stufe 2, schnellster Riemen: ${eq(`${v('n_max')} = ${p.n1} : (${fmt(p.ik)} · ${fmt(p.i2)}) = ${v(rpm(n[3]))}`)}`, re(2, p.ik, p.i2, n[3], 'n_max')],
      [`Kontrolle: Das Verhältnis n_max : n_min hängt nur vom Riemen ab: ${fmt(p.ig)} : ${fmt(p.ik)} = ${fmt(p.ig / p.ik)}. Stufe 1: ${fmt(n[1])} : ${fmt(n[0])} = ${fmt(zeig(n[1]) / zeig(n[0]))}. Stufe 2: ${fmt(n[3])} : ${fmt(n[2])} = ${fmt(zeig(n[3]) / zeig(n[2]))}. Beide Stufen passen (bis auf die Rundung).`, bereiche([['Stufe 1', n[0], n[1]], ['Stufe 2', n[2], n[3]]])],
    ]);
  },

  u48: (p) => {
    const D = p.D / 1000, nL = p.v / (PI * D), i = p.n1 / nL, i1 = p.z2 / p.z1, i2 = i / i1, x = p.z4 / i2, ir = (p.z2 * p.z4) / (p.z1 * p.z3), vr = (PI * D * p.n1) / ir, an = 'n_1 = ' + rpm(p.n1);
    const s = (z3: string, ab?: string): Bild => zwei(p, an, ab as string, { namen: [`z_1 = ${p.z1}`, `z_2 = ${p.z2}`, z3, `z_4 = ${p.z4}`], trommel: 'ø' + p.D + ' mm' }), b = s('z_3 = ?');
    return E([
      [gegGes(`${v(an)}, z_1 = ${p.z1}, z_2 = ${p.z2}, z_4 = ${p.z4}, ${v('v = ' + p.v + ' m/min')}, ${l('ø' + p.D + ' mm')}`, `${v('n_L')}, z_3 und i`), b],
      ['Rechne von hinten nach vorne. Hinten kennst du die Fahrgeschwindigkeit. Das Laufrad (rechts) sitzt auf der gleichen Welle wie z_4.', wHell(b, 2)],
      [`Eine Umdrehung bringt die Laufkatze um den Umfang weiter: ${eq(`π · ${fmt(D, 3)} m = ${l(fmt(PI * D, 3) + ' m')}`)}. In einer Minute soll sie ${p.v} m fahren.`, abrollen(1, { u: `Umfang = ${fmt(PI * D, 3)} m`, a: '1 Umdrehung des Laufrades' })],
      [`a) Wie oft passt der Umfang in ${p.v} m? ${eq(`${v('n_L')} = ${p.v} : ${fmt(PI * D, 3)} ${gl(p.v / zeig(PI * D, 3), nL, 2)} ${v(rpm(nL, 2))}`)}`, mitZeilen(wHell(b, 2), [`n_L = ${p.v} : ${fmt(PI * D, 3)} ${gl(p.v / zeig(PI * D, 3), nL, 2)} ${rpm(nL, 2)}`], { resultat: true })],
      [`Jetzt das ganze Getriebe: ${eq(`i = ${p.n1} : ${fmt(nL, 2)} ${gl(p.n1 / zeig(nL, 2), i, 2)} ${fmt(i, 2)}`)}. Stufe 1 ist bekannt: ${eq(`i_1 = ${p.z2} : ${p.z1} = ${fmt(i1, 3)}`)}. Für Stufe 2 bleibt ${eq(`i_2 = ${fmt(i, 2)} : ${fmt(i1, 3)} ${gl(zeig(i, 2) / zeig(i1, 3), i2, 3)} ${fmt(i2, 3)}`)}`, mitZeilen(zHell(b, 1, 2), [`i = ${fmt(i, 2)}   i_1 = ${fmt(i1, 3)}`, `i_2 = ${fmt(i, 2)} : ${fmt(i1, 3)} ${gl(zeig(i, 2) / zeig(i1, 3), i2, 3)} ${fmt(i2, 3)}`])],
      [`b) z_3 treibt, steht also unten: i_2 = z_4 : z_3. Umgestellt: ${eq(`z_3 = ${p.z4} : ${fmt(i2, 3)} ${gl(p.z4 / zeig(i2, 3), x, 2)} ${fmt(x, 2)}`)}. Halbe Zähne gibt es nicht: <b>z_3 = ${p.z3}</b>.`, mitZeilen(zHell(s(`z_3 = ${p.z3}`), 3), [`z_3 = ${p.z4} : ${fmt(i2, 3)} ${gl(p.z4 / zeig(i2, 3), x, 2)} ${fmt(x, 2)} → ${p.z3}`], { resultat: true })],
      [`c) Mit dem gerundeten Rad: ${eq(`i = (${p.z2} · ${p.z4}) : (${p.z1} · ${p.z3}) = <b>${fmt(ir, 2)}</b>`)}`, mitZeilen(s(`z_3 = ${p.z3}`), [`i = (${p.z2} · ${p.z4}) : (${p.z1} · ${p.z3}) = ${fmt(ir, 2)}`], { resultat: true })],
      [`Kontrolle vorwärts: Laufrad ${p.n1} : ${fmt(ir, 2)} ${gl(p.n1 / zeig(ir, 2), p.n1 / ir, 2)} ${rpm(p.n1 / ir, 2)}, mal ${fmt(PI * D, 3)} m gibt ${v(fmt((p.n1 / ir) * PI * D, 1) + ' m/min')}. Verlangt waren ${p.v} m/min. Das Runden schadet also nicht.`, balken('Fahrgeschwindigkeit', [['verlangt', p.v, `${p.v} m/min`, C.V], [`mit z_3 = ${p.z3}`, vr, `${fmt(vr, 1)} m/min`, C.V]])],
    ]);
  },

  u50: (p) => {
    const r = tischantrieb(p), b: Bild = () => tischBild(p), li: [number, number, number, number] = [8, 44, 250, 268], re: [number, number, number, number] = [404, 40, 232, 262], n = fmt(r.n, 1), vf = fmt(r.vf, 1), uk = fmt(r.uk, 1);
    return E([
      [gegGes(`${v('n_1 = ' + rpm(p.n1))}, z_1 = ${p.z1}, z_2 = ${p.z2}, z_3 = ${p.z3}, z_4 = ${p.z4}, ${l(`P = ${p.P} mm`)}, ${l(`s = ${p.s} mm`)}`, `${v('n_Sp')}, ${v('v_f')}, Zeit t, Kurbelumdrehungen`), b],
      ['Zur Spindel führen zwei getrennte Wege. Links treibt der Motor über den Zahnriemen. Rechts treibt die Kurbel über ein Zahnradpaar. Für a) bis c) brauchst du nur den linken Weg.', rahmen(b, li)],
      [`a) Der Riemen schiebt Zähne weiter wie ein Zahnradpaar: ${eq(`${v('n_Sp')} = ${rpm(p.n1)} · ${p.z1} : ${p.z2} = ${v(rpm(r.n, 1))}`)}`, mitZeilen(rahmen(b, li), [`n_Sp = ${fmt(p.n1)} · ${p.z1} : ${p.z2} = ${n} /min`], { resultat: true })],
      [`b) Eine Umdrehung schiebt die Mutter um eine Steigung P = ${p.P} mm. ${eq(`${v('v_f')} = ${n} /min · ${p.P} mm = ${v(vf + ' mm/min')}`)}`, mitZeilen(rahmen(b, [204, 52, 202, 98]), [`v_f = ${n} · ${p.P} = ${vf} mm/min`], { resultat: true })],
      [`c) Zeit ist Weg durch Geschwindigkeit: ${eq(`t = ${p.s} : ${vf} = ${fmt(r.t / 60, 4)} min`)}. Mal 60 gibt ${eq(`<b>${fmt(r.t, 2)} s</b>`)}.`, mitZeilen(rahmen(b, [204, 52, 202, 98]), [`t = ${p.s} : ${vf} · 60 = ${fmt(r.t, 2)} s`], { resultat: true })],
      [`d) Jetzt der rechte Weg. Zuerst die Spindel: ${eq(`${p.s} mm : ${p.P} mm = ${fmt(r.us)}`)} Umdrehungen. Das kleine Rad an der Kurbel dreht öfter: ${eq(`${fmt(r.us)} · ${p.z4} : ${p.z3} = <b>${uk}</b>`)}`, mitZeilen(rahmen(b, re), [`${fmt(r.us)} · ${p.z4} : ${p.z3} = ${uk} Umdrehungen`], { resultat: true })],
      [`e) ${wort(ANTRIEBE, 'u50', p, 4)}. Die Übersetzung ${p.z4} : ${p.z3} = ${fmt(p.z4 / p.z3)} vergrössert das Drehmoment. «Man kurbelt weniger oft» stimmt nicht: Es sind ${uk} statt ${fmt(r.us)} Umdrehungen.`, balken('Umdrehungen für den gleichen Weg', [['Spindel', r.us, fmt(r.us), C.V], ['Kurbel', r.uk, uk, C.V]])],
      [`Kontrolle zu c): In ${fmt(r.t, 2)} s macht die Spindel ${n} · ${fmt(r.t, 2)} : 60 ${gl((zeig(r.n, 1) * zeig(r.t, 2)) / 60, r.us, 1)} ${fmt((zeig(r.n, 1) * zeig(r.t, 2)) / 60, 1)} Umdrehungen. Das sind gleich viele wie bei d). Beide Wege passen zusammen.`, rahmen(b, li, re)],
    ]);
  },

  u51: (p) => {
    const r = schieberad(p), [z1, z2, z3, z4, z5, z6] = p.z, k = 1.1, y3 = 104, y2 = y3 + (z3 + z4) * k, y1 = y2 + (z1 + z2) * k, b: Bild = () => schieberadBild(p.z);
    const R = (x: number, ob: number, un: number): [number, number, number, number] => [x - 24, ob - 6, 48, un - ob + 12];
    const s1 = R(520, y2 - z2 * k, y1 + z1 * k), L = R(200, y3 - z6 * k, y2 + z5 * k), M = R(400, y3 - z4 * k, y2 + z3 * k), nz = p.n1 / r.i1;
    return E([
      [gegGes(`${v('n_1 = ' + rpm(p.n1))}, Zähnezahlen im Bild`, 'i_1, i_2 in beiden Stellungen, n_max, Grund für die gleiche Summe'), b],
      ['Verfolge den Weg ab dem Motor: z_1 treibt z_2. Das gelb umrandete Paar ist immer im Eingriff. Von der Zwischenwelle geht es weiter zur Spindel, links oder rechts.', rahmen(b, s1)],
      [`a) ${eq(`i_1 = z_2 : z_1 = ${z2} : ${z1} = <b>${fmt(r.i1, 3)}</b>`)}`, mitZeilen(rahmen(b, s1), [`i_1 = ${z2} : ${z1} = ${fmt(r.i1, 3)}`], { resultat: true })],
      [`b) So wie gezeichnet, greifen links z_5 und z_6. z_5 treibt: ${eq(`i_2 = ${z6} : ${z5} = <b>${fmt(r.langsam, 3)}</b>`)}`, mitZeilen(rahmen(b, L), [`i_2 = z_6 : z_5 = ${z6} : ${z5} = ${fmt(r.langsam, 3)}`], { resultat: true })],
      [`c) Schiebst du den Block nach rechts, kommt z_4 auf den gestrichelten Platz über z_3: ${eq(`i_2 = ${z4} : ${z3} = <b>${fmt(r.schnell, 3)}</b>`)}`, mitZeilen(rahmen(b, M), [`i_2 = z_4 : z_3 = ${z4} : ${z3} = ${fmt(r.schnell, 3)}`], { resultat: true })],
      [`d) Schnell ist der Gang mit dem kleineren i_2, also ${fmt(r.schnell, 3)}. ${eq(`${v('n_max')} = ${fmt(p.n1)} : (${fmt(r.i1, 3)} · ${fmt(r.schnell, 3)}) ${gl(p.n1 / (zeig(r.i1, 3) * zeig(r.schnell, 3)), r.nMax, 0)} ${v(rpm(r.nMax, 0))}`)}`, balken('Spindeldrehzahl', [['Block links', r.nMin, rpm(r.nMin, 0), C.V], ['Block rechts', r.nMax, rpm(r.nMax, 0), C.V]], 1)],
      [`e) ${wort(ANTRIEBE, 'u51', p, 4)}. Rechne nach: ${z3} + ${z4} = ${z3 + z4} und ${z5} + ${z6} = ${z5 + z6}. Es greift immer nur ein Paar. Beide zusammen würden sperren.`, rahmen(b, L, M)],
      [`Kontrolle zu d) in zwei Schritten: Zwischenwelle ${fmt(p.n1)} · ${z1} : ${z2} = ${rpm(nz)}. Spindel ${fmt(nz)} · ${z3} : ${z4} ${gl((zeig(nz) * z3) / z4, r.nMax, 0)} ${rpm((zeig(nz) * z3) / z4, 0)}. Das passt.`, rahmen(b, s1, M)],
    ]);
  },
};
