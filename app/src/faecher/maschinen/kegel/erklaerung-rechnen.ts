// Bild-Erklärungen «Kegel»: Kegelverhältnis, fehlende Masse, Schleifzugabe, Drehteil.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { amDrehteil, fehlt, laenge, R1, stueck, tanDreieck, teile, urteil, vergleich, vorstehen, weiter, winkel, zeile } from './erklaerung-bilder';
import { gmsSchritte } from './erklaerung-winkel';
import { A40, MORSE, MORSE_D1, STEIL_C, einsZu, einstellwinkel, kegelwinkel, morseX } from './rechnen';

type Paar = [string, Bild];
const m3 = (v: number) => `${fmt(v, 3)} mm`;
/** Schritt α/2 aus tan(α/2) = 1 : n, Resultat mit 3 Stellen. */
export const halbSchritt = (vor: string, bruch: string, wert: number, b?: Bild): Paar => {
  const h = (Math.atan(wert) * 180) / Math.PI;
  return [`${vor}${eq(`tan(α/2) = ${bruch} = ${fmt(wert, 5)}`)}. Mit tan⁻¹: ${eq(`α/2 = <b>${fmt(h, 3)}°</b>`)}`, mitZeilen(b ?? tanDreieck(bruch.split(' : ')[0], bruch.split(' : ')[1]), [`tan(α/2) = ${bruch} = ${fmt(wert, 5)}`, `α/2 = ${fmt(h, 3)}°`], R1)];
};

export const RECHNEN: SchrittMap = {
  kg1: (p) => { const dd = p.D - p.d, b: Bild = () => B.kegel({ D: `D = ${p.D}`, d: `d = ${p.d}`, L: `L = ${p.L}`, C: '1 : ?' }), b2 = tausche(b, ['1 : ?', einsZu(p.x)]); return E([
    [gegGes(`${l(`D = ${p.D} mm`)}, ${l(`d = ${p.d} mm`)}, ${l(`L = ${p.L} mm`)}`, 'C und C/2, beide als 1 : x'), b],
    [`Wie viel dünner wird der Kegel? ${eq(`D − d = ${p.D} mm − ${p.d} mm = ${dd} mm`)}. Oben und unten fehlt je die Hälfte.`, mitZeilen(fehlt(b), [`D − d = ${dd} mm`])],
    [`Diese ${dd} mm verteilen sich auf die Länge ${p.L} mm: ${eq(`C = ${dd} : ${p.L}`)}`, mitZeilen(laenge(fehlt(b)), [`C = ${dd} : ${p.L}`])],
    [`a) Vorne soll 1 stehen. Teile beide Zahlen durch ${dd}: ${eq(`${p.L} : ${dd} = ${p.x}`)}. Also ${eq(`C = <b>${einsZu(p.x)}</b>`)}`, mitZeilen(b2, [`${p.L} : ${dd} = ${p.x}`, `C = ${einsZu(p.x)}`], R1)],
    [`b) Die Neigung gilt nur für eine Seite, also für den Radius. Die halbe Änderung auf gleicher Länge: ${eq(`C/2 = <b>${einsZu(2 * p.x)}</b>`)}`, mitZeilen(stueck({ L: `${p.x} mm`, s: '0,5 mm' }), [`C/2 = 1 : (2 · ${p.x})`, `C/2 = ${einsZu(2 * p.x)}`], R1)],
    [`Kontrolle: Auf ${p.x} mm Länge wird der Durchmesser 1 mm kleiner. ${p.L} mm sind ${dd}-mal ${p.x} mm, also ${dd} mm weniger. ${p.D} − ${dd} = ${p.d}. Stimmt.`, urteil(b2, 470, 60, true)],
  ]); },
  kg2: (p) => { const n = p.L / p.x, b: Bild = () => B.kegel({ D: 'D', d: 'd', L: `L = ${p.L}`, C: einsZu(p.x) }); return E([
    [gegGes(`C = ${einsZu(p.x)}, ${l(`L = ${p.L} mm`)}`, `${l('Δd')} im Kopf`), b],
    [`Lies ${einsZu(p.x)} als Satz: Auf ${p.x} mm Länge wird der Durchmesser 1 mm kleiner.`, stueck({ L: `${p.x} mm`, s: '0,5 mm', titel: 'Ein Stück: zusammen 1 mm' })],
    [`Wie oft passen ${p.x} mm in ${p.L} mm? ${eq(`${p.L} : ${p.x} = ${n}`)}`, teile(n, `${p.x}`, '')],
    [`Jedes Stück nimmt 1 mm weg: ${eq(`Δd = ${n} · 1 mm = <b>${n} mm</b>`)}`, mitZeilen(teile(n, `${p.x}`, '−1'), [`Δd = ${n} mm`], R1)],
    [`Kontrolle: Ein kürzeres Stück als ${p.x} mm gäbe weniger als 1 mm. Hier ist L ${n}-mal so lang, also muss Δd ${n}-mal so gross sein. ${n} · ${p.x} = ${p.L}, stimmt.`, fehlt(b)],
  ]); },
  kg3: (p) => { const b: Bild = () => B.kegel({ D: 'D', d: 'd', L: 'L', C: einsZu(p.x) }); return E([
    ['C ist ein Verhältnis aus zwei Längen. Überlege: Welche steht vor dem Doppelpunkt, welche dahinter?', b],
    ['Vor dem Doppelpunkt steht die Differenz der Durchmesser: C = (D − d) : L. Das sind die gelben Stücke zusammen.', fehlt(b)],
    ['Dahinter steht die Kegellänge L.', laenge(b)],
    [`Setze 1 und ${p.x} ein: <b>Auf ${p.x} mm Länge ändert sich der Durchmesser um 1 mm.</b>`, stueck({ L: `${p.x} mm`, s: '0,5 mm' })],
    [`Falle Radius: Er ändert sich auf ${p.x} mm nur um 0,5 mm. Mit 1 mm am Radius wäre der Kegel doppelt so steil, also ${einsZu(p.x / 2)}.`, vergleich([[p.x, einsZu(p.x)], [p.x / 2, einsZu(p.x / 2)]], 0)],
  ]); },
  kg4: (p) => { const dd = p.L / p.x, d = p.D - dd, b: Bild = () => B.kegel({ D: `D = ${p.D}`, d: 'd = ?', L: `L = ${p.L}`, C: einsZu(p.x), name: 'Wellenende mit Kegel' }), b2 = tausche(b, ['d = ?', `d = ${fmt(d, 3)}`]); return E([
    [gegGes(`${l(`D = ${p.D} mm`)}, ${l(`L = ${p.L} mm`)}, C = ${einsZu(p.x)}`, l('d')), b],
    ['Beginne beim dicken Ende. Bis zum dünnen Ende verliert die Welle Δd = C · L. Das ist zusammen, was oben und unten fehlt.', fehlt(b)],
    [`${eq(`Δd = ${p.L} mm : ${p.x} = ${m3(dd)}`)}. Mal 1/${p.x} heisst durch ${p.x}.`, mitZeilen(fehlt(b), [`Δd = ${p.L} mm : ${p.x} = ${m3(dd)}`])],
    [`${eq(`d = D − Δd = ${p.D} mm − ${m3(dd)} = <b>${m3(d)}</b>`)}`, mitZeilen(b2, [`d = ${p.D} mm − ${m3(dd)}`, `d = ${m3(d)}`], R1)],
    [`Kontrolle: d muss kleiner sein als D. Und rückwärts: ${eq(`(${p.D} − ${fmt(d, 3)}) : ${p.L} = ${fmt(dd, 3)} : ${p.L} = ${fmt(1 / p.x, 4)}`)}, das ist ${einsZu(p.x)}.`, urteil(b2, 470, 60, true)],
  ]); },
  kg5: (p) => { const dd = p.L / 12, D = p.d + dd, b: Bild = () => B.kegel({ D: 'D = ?', d: `d = ${p.d}`, L: `L = ${p.L}`, C: '1 : 12', name: 'Wellenkegel für ein Pendelrollenlager' }), b2 = tausche(b, ['D = ?', `D = ${fmt(D, 3)}`]); return E([
    [gegGes(`${l(`d = ${p.d} mm`)}, ${l(`L = ${p.L} mm`)}, C = 1 : 12`, l('D')), b],
    ['Diesmal startest du beim dünnen Ende. Zum dicken Ende hin kommt etwas dazu. Darum steht in der Formel ein Plus.', fehlt(b)],
    [`Auf 12 mm Länge ist es 1 mm. Auf ${p.L} mm: ${eq(`Δd = ${p.L} mm : 12 = ${m3(dd)}`)}`, mitZeilen(stueck({ L: '12 mm', s: '0,5 mm' }), [`Δd = ${p.L} mm : 12 = ${m3(dd)}`])],
    [`${eq(`D = d + Δd = ${p.d} mm + ${m3(dd)} = <b>${m3(D)}</b>`)}`, mitZeilen(b2, [`D = ${p.d} mm + ${m3(dd)}`, `D = ${m3(D)}`], R1)],
    [`Kontrolle: Das Lager hat die gleiche Verjüngung. Pro Seite sind es ${fmt(dd / 2, 2)} mm auf ${p.L} mm Länge. Das ist sehr flach, wie bei einem Lagersitz üblich.`, vergleich([[12, '1 : 12'], [5, '1 : 5']], 0)],
  ]); },
  kg6: (p) => { const dd = p.D - p.d, L = dd * p.x, b: Bild = () => B.kegel({ D: `D = ${fmt(p.D)}`, d: `d = ${fmt(p.d)}`, L: 'L = ?', C: einsZu(p.x) }), b2 = tausche(b, ['L = ?', `L = ${fmt(L)}`]); return E([
    [gegGes(`${l(`D = ${fmt(p.D)} mm`)}, ${l(`d = ${fmt(p.d)} mm`)}, C = ${einsZu(p.x)}`, l('L')), b],
    [`Rechne zuerst, wie viel der Durchmesser abnimmt: ${eq(`D − d = ${fmt(p.D)} mm − ${fmt(p.d)} mm = ${fmt(dd)} mm`)}`, mitZeilen(fehlt(b), [`D − d = ${fmt(dd)} mm`])],
    [`Für jeden Millimeter Durchmesser braucht der Kegel ${p.x} mm Länge. Darum wird jetzt malgerechnet, nicht geteilt.`, stueck({ L: `${p.x} mm`, s: '0,5 mm' })],
    [`${eq(`L = ${fmt(dd)} mm · ${p.x} = <b>${fmt(L)} mm</b>`)}`, mitZeilen(b2, [`L = ${fmt(dd)} mm · ${p.x}`, `L = ${fmt(L)} mm`], R1)],
    [`Kontrolle: Ein Kegel ${einsZu(p.x)} ist flach. L muss viel grösser sein als D − d: ${fmt(L)} mm gegen ${fmt(dd)} mm. Teilen gäbe nur ${fmt(dd / p.x, 2)} mm, das kann nicht sein.`, urteil(b2, 470, 60, true)],
  ]); },
  kg7: (p) => { const dd = p.D - p.d, b: Bild = () => B.kegel({ D: `D = ${p.D}`, d: `d = ${p.d}`, L: `L = ${p.L}` }); return E([
    [gegGes(`${l(`D = ${p.D} mm`)}, ${l(`d = ${p.d} mm`)}, ${l(`L = ${p.L} mm`)}, Rechnung von ${p.wer}`, 'der Fehler und das richtige C'), b],
    [`Vergleiche Zeichen für Zeichen: Oben steht D − d = ${dd} mm, das stimmt. Unten steht 2 · L statt L.`, mitZeilen(fehlt(b), [`falsch: ${dd} : (2 · ${p.L})`, `Formel: (D − d) : L`])],
    [`Mit 2 · L rechnet man nur eine Seite des Kegels. ${einsZu(2 * p.x)} ist die Neigung C/2, sie gilt für den Radius.`, stueck({ L: `${2 * p.x} mm`, s: '1 mm', titel: 'Neigung: eine Seite' })],
    ['a) <b>Für C hätte man die 2 im Nenner weglassen müssen.</b> D − d ist richtig. Mit D + d käme fast die doppelte Dicke heraus statt der Änderung.', laenge(fehlt(b))],
    [`b) ${eq(`C = ${dd} : ${p.L}`)} und ${eq(`${p.L} : ${dd} = ${p.x}`)}, also ${eq(`C = <b>${einsZu(p.x)}</b>`)}`, mitZeilen(b, [`C = ${dd} : ${p.L}`, `C = ${einsZu(p.x)}`], R1)],
    [`Kontrolle: C ist doppelt so steil wie die Neigung. Die Zahl hinter dem Doppelpunkt ist darum halb so gross: ${2 * p.x} : 2 = ${p.x}.`, vergleich([[p.x, `C = ${einsZu(p.x)}`], [2 * p.x, `Kegel ${einsZu(2 * p.x)}`]], 0)],
  ]); },
  kg14: (p) => {
    const F = p.fehlt as 'd' | 'D' | 'L' | 'C', dd = p.D - p.d, frage = F === 'C' ? '1 : ?' : `${F} = ?`;
    const b: Bild = () => B.kegel({ D: F === 'D' ? 'D = ?' : `D = ${p.D}`, d: F === 'd' ? 'd = ?' : `d = ${p.d}`, L: F === 'L' ? 'L = ?' : `L = ${p.L}`, C: F === 'C' ? '1 : ?' : einsZu(p.x), halb: 'α/2 = ?' });
    const voll = tausche(b, [frage, F === 'C' ? einsZu(p.x) : `${F} = ${p[F]}`]), g = [F !== 'D' && l(`D = ${p.D} mm`), F !== 'd' && l(`d = ${p.d} mm`), F !== 'L' && l(`L = ${p.L} mm`), F !== 'C' && `C = ${einsZu(p.x)}`].filter(Boolean).join(', ');
    const weg: Record<typeof F, [string, string, string]> = {
      C: [`Teile die Durchmesserdifferenz durch die Länge. ${eq(`D − d = ${dd} mm`)}`, `C = ${dd} : ${p.L}`, `C = ${einsZu(p.x)}`],
      L: [`${eq(`D − d = ${dd} mm`)}. Für jeden Millimeter braucht es ${p.x} mm Länge.`, `L = ${dd} mm · ${p.x}`, `L = ${p.L} mm`],
      d: [`Vom dicken Ende aus wird abgezogen. ${eq(`Δd = ${p.L} mm : ${p.x} = ${dd} mm`)}`, `d = ${p.D} mm − ${dd} mm`, `d = ${p.d} mm`],
      D: [`Vom dünnen Ende aus kommt etwas dazu. ${eq(`Δd = ${p.L} mm : ${p.x} = ${dd} mm`)}`, `D = ${p.d} mm + ${dd} mm`, `D = ${p.D} mm`],
    };
    const [t, z1, z2] = weg[F], h = einstellwinkel(1 / p.x);
    return E([
      [gegGes(g, `${F === 'C' ? 'C' : l(F)}, C/2 und α/2`), hebe(b, frage)],
      [`Suche zuerst das fehlende Mass in der Spalte: ${F}. ${t}`, fehlt(b)],
      [`a) ${eq(z1)}, also ${eq(`<b>${z2}</b>`)}`, mitZeilen(voll, [z1, z2], R1)],
      [`b) Neigung = halbes Kegelverhältnis. Halb so steil heisst: doppelte Zahl hinten. ${eq(`C/2 = <b>${einsZu(2 * p.x)}</b>`)}`, mitZeilen(stueck({ L: `${p.x} mm`, s: '0,5 mm' }), [`C/2 = 1 : (2 · ${p.x})`, `C/2 = ${einsZu(2 * p.x)}`], R1)],
      halbSchritt('c) Die Neigung ist gerade tan(α/2): ', `1 : ${2 * p.x}`, 1 / (2 * p.x)),
      [`Kontrolle mit allen vier Werten: ${eq(`(${p.D} − ${p.d}) : ${p.L} = ${dd} : ${p.L} = ${einsZu(p.x)}`)}. Die Spalte passt zusammen.`, urteil(tausche(voll, ['α/2 = ?', `α/2 = ${fmt(h, 3)}°`]), 470, 60, true)],
    ]);
  },
  kg15: (p) => {
    const dd = p.L / p.x, d = p.D - dd, a = kegelwinkel(1 / p.x), h = a / 2, aussen = p.art === 'huelse';
    const b: Bild = () => aussen ? B.kegel({ D: `⌀${p.D}`, d: '⌀?', L: String(p.L), C: einsZu(p.x), name: 'Spannhülse (Aussenkegel)' }) : B.kegel({ innen: true, D: `⌀${p.D}`, d: '⌀?', L: String(p.L), C: einsZu(p.x), name: 'Nabe für ein kegeliges Wellenende' });
    const b2 = tausche(b, ['⌀?', `⌀${fmt(d, 3)}`]);
    return E([
      [gegGes(`${l(`D = ${p.D} mm`)}, ${l(`L = ${p.L} mm`)}, C = ${einsZu(p.x)}`, `${l('d')} und α in ° ′ ″`), b],
      [`${aussen ? 'Der Kegel wird' : 'Die Bohrung wird'} zum kleinen Ende hin enger. Das Gelbe ist zusammen Δd: ${eq(`Δd = ${p.L} mm : ${p.x} = ${m3(dd)}`)}`, mitZeilen((aussen ? fehlt : weiter)(b), [`Δd = ${p.L} mm : ${p.x} = ${m3(dd)}`])],
      [`a) ${eq(`d = ${p.D} mm − ${m3(dd)} = <b>${m3(d)}</b>`)}`, mitZeilen(b2, [`d = ${p.D} mm − ${m3(dd)}`, `d = ${m3(d)}`], R1)],
      [`b) Zuerst der halbe Winkel: ${eq(`tan(α/2) = 1 : ${2 * p.x} = ${fmt(1 / (2 * p.x), 5)}`)}, also ${eq(`α/2 = ${fmt(h, 5)}°`)}. Schreibe viele Stellen auf.`, mitZeilen(tanDreieck('1', String(2 * p.x)), [`tan(α/2) = 1 : ${2 * p.x}`, `α/2 = ${fmt(h, 5)}°`])],
      [`Verdoppeln: ${eq(`α = 2 · ${fmt(h, 5)}° = ${fmt(2 * +h.toFixed(5), 5)}°`)}`, mitZeilen(winkel({ teil: 'beide' }), [`α = ${fmt(2 * +h.toFixed(5), 5)}°`])],
      ...gmsSchritte('α', a),
      [`Kontrolle: Schreibe in der Prüfung geg, ges, lös hin. d ist kleiner als D, und α ≈ ${fmt(a, 0)}° passt zu einem flachen Kegel.`, urteil(b2, 470, 60, true)],
    ]);
  },
  kg19: (p) => {
    const dd = A40.L * STEIL_C, d = A40.D - dd, F = p.fehlt as 'd' | 'D' | 'L', D2 = fmt(A40.D, 2), ds = fmt(d, 3), Ls = fmt(A40.L);
    const b: Bild = () => B.kegel({ D: F === 'D' ? 'D = ?' : `D = ${D2}`, d: F === 'd' ? 'd = ?' : `d = ${ds}`, L: F === 'L' ? 'L = ?' : `L = ${Ls}`, C: '7 : 24', name: 'Fräsdorn mit Steilkegel A40' });
    const T = { d: [`${eq(`Δd = ${Ls} mm · 7 : 24 = ${fmt(dd, 3)} mm`)}. Zum dünnen Ende hin abziehen.`, `d = ${D2} mm − ${fmt(dd, 3)} mm`, `d = ${ds} mm`], D: [`${eq(`Δd = ${Ls} mm · 7 : 24 = ${fmt(dd, 3)} mm`)}. Zum dicken Ende hin dazuzählen.`, `D = ${ds} mm + ${fmt(dd, 3)} mm`, `D = ${D2} mm`], L: [`${eq(`D − d = ${D2} mm − ${ds} mm = ${fmt(dd, 3)} mm`)}. Durch 7/24 teilen heisst mal 24, durch 7.`, `L = ${fmt(dd, 3)} mm · 24 : 7`, `L = ${Ls} mm`] }[F];
    return E([
      [gegGes([F !== 'D' && l(`D = ${D2} mm`), F !== 'd' && l(`d = ${ds} mm`), F !== 'L' && l(`L = ${Ls} mm`), 'C = 7 : 24'].filter(Boolean).join(', '), `α/2 und ${l(F)}`), b],
      ['Lies 7 : 24 gleich wie 1 : x: Auf 24 mm Länge ändert sich der Durchmesser um 7 mm. Das ist viel steiler als ein Morsekegel.', stueck({ L: '24 mm', s: '3,5 mm' })],
      halbSchritt('a) Eine Seite: 3,5 mm auf 24 mm, das ist 7 auf 48. ', '7 : 48', 7 / 48),
      [`b) ${T[0]}`, mitZeilen(fehlt(b), [F === 'L' ? `D − d = ${fmt(dd, 3)} mm` : `Δd = ${fmt(dd, 3)} mm`])],
      [`${eq(`${T[1]} = <b>${T[2].split(' = ')[1]}</b>`)}`, mitZeilen(tausche(b, [`${F} = ?`, F === 'd' ? `d = ${ds}` : F === 'D' ? `D = ${D2}` : `L = ${Ls}`]), [T[1], T[2]], R1)],
      [`Kontrolle: Grob ist 7 : 24 etwa 0,3. ${eq(`${fmt(dd, 3)} : ${Ls} = ${fmt(dd / A40.L, 3)}`)}, das passt. Der Winkel ${fmt(einstellwinkel(STEIL_C), 1)}° ist deutlich grösser als beim Morsekegel mit etwa 1,4°.`, vergleich([[24 / 7, '7 : 24'], [20, '1 : 20']], 0)],
    ]);
  },
  kg23: (p) => { const x = morseX(p.n), dl = p.z * x, T: Bild = () => B.kegelTabelle({ hervor: p.n }); return E([
    [gegGes(`Morsekegel ${p.n}, ${l(`Δd = ${fmt(p.z)} mm`)} Schleifzugabe`, `α/2 und ${l('Δl')}`), T],
    [`Lies in der Tabelle die Zeile Morsekegel ${p.n}: C = 1 : ${MORSE[p.n]}.`, zeile(T, p.n)],
    halbSchritt('a) Nenner verdoppeln: ', `1 : ${fmt(2 * x, 3)}`, 1 / (2 * x)),
    [`Der vorgedrehte Kegel ist um ${fmt(p.z)} mm zu dick. Darum bleibt er früher im Lehrring stecken und steht links vor.`, vorstehen('Δl = ?', 'Δd/2')],
    [`Wie viel Länge gehört zu ${fmt(p.z)} mm Durchmesser? Zu 1 mm gehören ${MORSE[p.n]} mm. Also malrechnen.`, stueck({ L: `${MORSE[p.n]} mm`, s: '0,5 mm' })],
    [`b) ${eq(`Δl = ${fmt(p.z)} mm · ${MORSE[p.n]} = <b>${m3(dl)}</b>`)}`, mitZeilen(vorstehen(`${fmt(dl, 2)}`, `${fmt(p.z / 2, 3)}`), [`Δl = ${fmt(p.z)} mm · ${MORSE[p.n]}`, `Δl = ${m3(dl)}`], R1)],
    [`Kontrolle: Überschlag ${fmt(p.z)} · 20 = ${fmt(p.z * 20)} mm. Eine kleine Zugabe gibt bei einem flachen Kegel einen grossen, gut messbaren Weg.`, vergleich([[x, `Morsekegel ${p.n}`], [24 / 7, 'zum Vergleich: 7 : 24']], 0)],
  ]); },
  kg30: (p) => { const x = morseX(p.n), dd = p.l / x, d1 = MORSE_D1[p.n], d = d1 - dd, T: Bild = () => B.kegelTabelle({ hervor: p.n, d1: true }), S = (dt: string) => stueck({ L: `l = ${p.l} mm`, s: 'Δd/2', D: `d_1 = ${fmt(d1, 3)}`, d: dt, titel: 'Vom Prüfmass zum kleinen Ende' }); return E([
    [gegGes(`Morsekegel ${p.n}, ${l(`l = ${p.l} mm`)} ab Prüfmass`, `α/2 und ${l('d')}`), T],
    [`Lies in der Zeile Morsekegel ${p.n} beide Spalten: ${eq(l(`d_1 = ${fmt(d1, 3)} mm`))} und C = 1 : ${MORSE[p.n]}.`, zeile(T, p.n, true)],
    halbSchritt('a) ', `1 : ${fmt(2 * x, 3)}`, 1 / (2 * x)),
    ['Zeichne den Weg auf: Du startest beim Prüfmass und gehst zum kleinen Ende. Dort ist der Kegel dünner, also ein Minus.', S('d = ?')],
    [`b) ${eq(`Δd = ${p.l} mm : ${MORSE[p.n]} = ${m3(dd)}`)}`, mitZeilen(S('d = ?'), [`Δd = ${p.l} mm : ${MORSE[p.n]} = ${m3(dd)}`])],
    [`${eq(`d = ${fmt(d1, 3)} mm − ${m3(dd)} = <b>${m3(d)}</b>`)}`, mitZeilen(S(`d = ${fmt(d, 3)}`), [`d = ${fmt(d1, 3)} mm − ${m3(dd)}`, `d = ${m3(d)}`], R1)],
    [`Kontrolle: Überschlag ${p.l} : 20 = ${fmt(p.l / 20)} mm Abnahme. Das passt zu ${m3(dd)}.`, vergleich([[x, `Morsekegel ${p.n}`], [24 / 7, 'zum Vergleich: 7 : 24']], 0)],
  ]); },
  kg31: () => { const x = morseX(4), dd = 109 / x, Df = 26.2 + dd, b: Bild = () => B.morseRing({ D: 'D = ?' }); return E([
    [gegGes(`C = 1 : 19,254, ${l('⌀26,2')} an der Prüffläche, ${l('L = 109 mm')}, ${l('Δd = 0,3 mm')} Zugabe`, `α/2, ${l('D')} vorgedreht, Prüfmass ${l('x')}`), b],
    halbSchritt('a) ', `1 : ${fmt(2 * x, 3)}`, 1 / (2 * x)),
    ['Für D beginnst du an der Prüffläche mit ⌀26,2. Bis zum linken Ende sind es 109 mm, und der Kegel wird dicker. Also dazuzählen.', hebe(b, '109')],
    [`${eq(`109 mm : 19,254 = ${m3(dd)}`)}. Fertig geschliffen: ${eq(`26,2 mm + ${m3(dd)} = ${m3(Df)}`)}`, mitZeilen(tausche(b, ['D = ?', `${fmt(Df, 3)}`]), [`26,2 mm + ${m3(dd)} = ${m3(Df)}`])],
    [`b) Beim Vordrehen bleibt die Schleifzugabe drauf: ${eq(`D = ${m3(Df)} + 0,3 mm = <b>${m3(Df + 0.3)}</b>`)}`, mitZeilen(tausche(b, ['D = ?', `D = ${fmt(Df + 0.3, 3)}`]), [`D = ${m3(Df)} + 0,3 mm`, `D = ${m3(Df + 0.3)}`], R1)],
    ['Der dickere Kegel geht nicht so tief in den Ring. Um x steht er vor. Zu 1 mm Durchmesser gehören 19,254 mm Länge.', vorstehen('x', '0,15')],
    [`c) ${eq(`x = 0,3 mm · 19,254 = <b>${m3(0.3 * x)}</b>`)}`, mitZeilen(vorstehen(fmt(0.3 * x, 2), '0,15'), ['x = 0,3 mm · 19,254', `x = ${m3(0.3 * x)}`], R1)],
    [`Kontrolle: Zu 109 mm gehören ${fmt(dd, 2)} mm, zu ${fmt(0.3 * x, 2)} mm nur 0,3 mm. Beide Male gilt Länge : Durchmesser ≈ 19,25.`, vergleich([[x, 'Morsekegel 4'], [24 / 7, 'zum Vergleich: 7 : 24']], 0)],
  ]); },
  kg35: (p) => { const L = p.a - p.b, dd = p.D - p.d, C = dd / L, m = (LL?: string): Bild => () => B.drehteil({ D: `⌀${p.D}`, d: `⌀${p.d}`, a: `${p.a}`, b: `${p.b}`, ges: `${p.ges}`, L: LL }); return E([
    [gegGes(`${l(`D = ${p.D} mm`)}, ${l(`d = ${p.d} mm`)}, Masse ${l(`${p.a} mm`)} und ${l(`${p.b} mm`)}`, `${l('L')}, C, α/2 und das Verfahren`), m()],
    [`Suche den Kegel im Drehteil. Das Mass ${p.a} geht von der Kegelkante bis ganz rechts. Darin steckt auch der Zapfen mit ${p.b}.`, hebe(amDrehteil(m()), String(p.a), String(p.b))],
    [`a) ${eq(`L = ${p.a} mm − ${p.b} mm = <b>${L} mm</b>`)}`, mitZeilen(amDrehteil(m(`L = ${L}`)), [`L = ${p.a} mm − ${p.b} mm`, `L = ${L} mm`], R1)],
    [`b) ${eq(`D − d = ${p.D} mm − ${p.d} mm = ${dd} mm`)}. ${eq(`C = ${dd} : ${L}`)}, und ${eq(`${L} : ${dd} = ${fmt(1 / C, 3)}`)}. Also ${eq(`C = <b>1 : ${fmt(1 / C, 3)}</b>`)}`, mitZeilen(m(`L = ${L}`), [`C = ${dd} : ${L}`, `C = 1 : ${fmt(1 / C, 3)}`], R1)],
    halbSchritt('c) Halbe Differenz durch Länge, also ', `${dd} : ${2 * L}`, C / 2),
    [`d) <b>Oberschlitten um α/2 schwenken.</b> Der Meissel fährt dann genau längs der Mantellinie. Mit dem ganzen α würde der Kegel zu steil.`, () => B.oberschlitten({ halb: `α/2 = ${fmt(einstellwinkel(C), 3)}°` })],
    [`Der Reitstock geht nur für lange, schlanke Kegel. Dieser ist mit ${L} mm kurz und mit ${fmt(einstellwinkel(C), 1)}° steil.`, vergleich([[1 / C, 'dieser Kegel'], [50, 'schlank, 1 : 50']], 0)],
  ]); },
  kgk1: (p) => { const n = p.k, b: Bild = () => B.kegel({ D: 'D', d: 'd', L: 'L', C: einsZu(p.x) }); return E([
    [gegGes(`C = ${einsZu(p.x)}, Länge ${l(`${p.x * n} mm`)}`, 'a) Bedeutung, b) Änderung des Radius'), b],
    [`a) Vorne steht die Änderung des Durchmessers, hinten die Länge: <b>Auf ${p.x} mm Länge ändert sich der Durchmesser um 1 mm.</b>`, stueck({ L: `${p.x} mm`, s: '0,5 mm' })],
    [`Umgekehrt wäre der Kegel fast eine Scheibe: 1 mm lang und ${p.x} mm Unterschied. Das passt nicht zum Bild.`, laenge(fehlt(b))],
    [`b) ${p.x * n} mm sind ${n} Stücke zu ${p.x} mm: ${eq(`Δd = ${p.x * n} mm : ${p.x} = ${n} mm`)}`, mitZeilen(teile(n, `${p.x} mm`, '−1 mm'), [`Δd = ${n} mm`])],
    [`Gefragt ist der Radius. Er ist die Hälfte vom Durchmesser, also auch die halbe Änderung: ${eq(`${n} mm : 2 = <b>${fmt(n / 2)} mm</b>`)}`, mitZeilen(stueck({ L: `${p.x * n} mm`, s: `${fmt(n / 2)} mm` }), [`Radius: ${n} mm : 2`, `${fmt(n / 2)} mm`], R1)],
    [`Kontrolle: Oben fehlen ${fmt(n / 2)} mm und unten auch. Zusammen sind es ${n} mm am Durchmesser. Stimmt.`, fehlt(b)],
  ]); },
  kgk4: (p) => { const d = p.D - p.dd, mi = p.D - p.dd / 2, b: Bild = () => B.kegel({ D: `D = ${p.D}`, d: 'd = ?', L: `L = ${p.L}`, C: einsZu(p.x) }); return E([
    [gegGes(`${l(`D = ${p.D} mm`)}, ${l(`L = ${p.L} mm`)}, C = ${einsZu(p.x)}`, `${l('Δd')}, ${l('d')} und Durchmesser in der Mitte`), b],
    [`a) Teile die Länge in Stücke zu ${p.x} mm. Jedes nimmt 1 mm weg: ${eq(`Δd = ${p.L} mm : ${p.x} = <b>${p.dd} mm</b>`)}`, mitZeilen(teile(p.dd, String(p.x), '−1'), [`Δd = ${p.L} mm : ${p.x}`, `Δd = ${p.dd} mm`], R1)],
    [`b) Das Gelbe fehlt am dünnen Ende: ${eq(`d = ${p.D} mm − ${p.dd} mm = <b>${d} mm</b>`)}`, mitZeilen(tausche(fehlt(b), ['d = ?', `d = ${d}`]), [`d = ${p.D} mm − ${p.dd} mm`, `d = ${d} mm`], R1)],
    [`c) Bis zur Mitte ist es nur die halbe Länge. Also fehlt dort auch nur die Hälfte: ${eq(`${p.dd} mm : 2 = ${fmt(p.dd / 2)} mm`)}`, teile(2, 'halbe Länge', `−${fmt(p.dd / 2)} mm`, 1)],
    [`${eq(`${p.D} mm − ${fmt(p.dd / 2)} mm = <b>${fmt(mi)} mm</b>`)}`, mitZeilen(teile(2, 'halbe Länge', `−${fmt(p.dd / 2)} mm`, 1), [`${p.D} mm − ${fmt(p.dd / 2)} mm`, `Mitte: ${fmt(mi)} mm`], R1)],
    [`Kontrolle: Der Wert in der Mitte liegt genau zwischen D und d: ${eq(`(${p.D} + ${d}) : 2 = ${fmt(mi)}`)}. Nur d zu halbieren wäre falsch.`, urteil(tausche(b, ['d = ?', `d = ${d}`]), 470, 60, true)],
  ]); },
  kgk8: (p) => { const h = +einstellwinkel(1 / p.x).toFixed(3), hs = fmt(h, 3), dd = p.L / p.x, b: Bild = () => B.kegel({ innen: true, D: 'D = ?', d: `d = ${p.d}`, L: `L = ${p.L}` }), t = +Math.tan((h * Math.PI) / 180).toFixed(5); return E([
    [gegGes(`${l(`d = ${p.d} mm`)}, ${l(`L = ${p.L} mm`)}, α/2 = ${hs}°`, `α, C = 1 : x und ${l('D')}`), b],
    [`a) Der gegebene Winkel reicht von der Achse zur Wand. Beide Seiten zusammen: ${eq(`α = 2 · ${hs}° = <b>${fmt(2 * h, 3)}°</b>`)}`, mitZeilen(winkel({ teil: 'beide' }), [`α = 2 · ${hs}°`, `α = ${fmt(2 * h, 3)}°`], R1)],
    [`b) Rückwärts rechnen: tan statt tan⁻¹, und mit dem halben Winkel. ${eq(`tan ${hs}° = ${fmt(t, 5)}`)}`, mitZeilen(tanDreieck(fmt(t, 5), '1', `${hs}°`), [`tan ${hs}° = ${fmt(t, 5)}`])],
    [`Das ist nur eine Seite. Für den Durchmesser verdoppeln: ${eq(`C = 2 · ${fmt(t, 5)} = ${fmt(2 * t, 5)}`)}. ${eq(`1 : ${fmt(2 * t, 5)} ≈ ${p.x}`)}, also ${eq(`C = <b>${einsZu(p.x)}</b>`)}`, mitZeilen(weiter(b), [`C = 2 · ${fmt(t, 5)} = ${fmt(2 * t, 5)}`, `C = ${einsZu(p.x)}`], R1)],
    [`c) Die Bohrung wird nach rechts weiter. ${eq(`Δd = ${p.L} mm : ${p.x} = ${m3(dd)}`)}`, mitZeilen(weiter(b), [`Δd = ${p.L} mm : ${p.x} = ${m3(dd)}`])],
    [`${eq(`D = ${p.d} mm + ${m3(dd)} = <b>${fmt(p.D, 2)} mm</b>`)}`, mitZeilen(tausche(b, ['D = ?', `D = ${fmt(p.D, 2)}`]), [`D = ${p.d} mm + ${m3(dd)}`, `D = ${fmt(p.D, 2)} mm`], R1)],
    [`Kontrolle: D ist grösser als d. Pro Seite sind es ${fmt(dd / 2, 3)} mm auf ${p.L} mm: ${eq(`${fmt(dd / 2, 3)} : ${p.L} = ${fmt(dd / 2 / p.L, 5)}`)}, wieder der Wert von tan(α/2).`, urteil(tausche(b, ['D = ?', `D = ${fmt(p.D, 2)}`]), 470, 60, true)],
  ]); },
  kgk10: (p) => { const d = p.D - p.dd, h = einstellwinkel(1 / p.x), m = (dt: string, LL?: string): Bild => () => B.drehteil({ D: `⌀${p.D}`, d: dt, a: `${p.a}`, b: `${p.b}`, ges: `${p.ges}`, L: LL }); return E([
    [gegGes(`${l(`D = ${p.D} mm`)}, C = ${einsZu(p.x)}, Masse ${l(`${p.a} mm`)} und ${l(`${p.b} mm`)}`, `${l('L')}, ${l('d')}, Einstellwinkel und Begründung`), m('⌀d = ?')],
    [`a) Nur der gelbe Teil ist Kegel. Vom Mass ${p.a} geht der Zapfen weg: ${eq(`L = ${p.a} mm − ${p.b} mm = <b>${p.L} mm</b>`)}`, mitZeilen(amDrehteil(m('⌀d = ?', `L = ${p.L}`)), [`L = ${p.a} mm − ${p.b} mm`, `L = ${p.L} mm`], R1)],
    [`b) Auf ${p.x} mm Länge 1 mm weniger: ${eq(`${p.L} mm : ${p.x} = ${p.dd} mm`)}. ${eq(`d = ${p.D} mm − ${p.dd} mm = <b>${d} mm</b>`)}`, mitZeilen(m(`⌀${d}`, `L = ${p.L}`), [`d = ${p.D} mm − ${p.dd} mm`, `d = ${d} mm`], R1)],
    halbSchritt('c) Am Oberschlitten stellt man den halben Winkel ein. ', `1 : ${2 * p.x}`, 1 / (2 * p.x)),
    ['So steht der Oberschlitten. Der Meissel fährt von Hand längs der Mantellinie.', () => B.oberschlitten({ halb: `α/2 = ${fmt(h, 3)}°` })],
    [`d) <b>Der Kegel ist kurz und steil.</b> ${fmt(h, 1)}° sind viel. Den Reitstock kann man nur wenig verschieben, er passt für lange, schlanke Kegel.`, vergleich([[p.x, `hier ${einsZu(p.x)}`], [50, 'schlank, 1 : 50']], 0)],
    [`Kontrolle: Rechne zurück mit d: ${eq(`(${p.D} − ${d}) : ${p.L} = ${p.dd} : ${p.L} = ${einsZu(p.x)}`)}. Stimmt.`, urteil(m(`⌀${d}`, `L = ${p.L}`), 575, 40, true)],
  ]); },
};
