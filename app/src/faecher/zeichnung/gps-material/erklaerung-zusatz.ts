// Bild-Erklärung Zusatz (mx6–mx9): Position 0 Ⓜ, Ⓡ, Ⓛ und ebene Flächen um eine Achse.
import type { SchrittMap } from '../../../core/erklaerung';
import { C } from '../../../core/draw/svg';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { F8 } from './aufgaben';
import * as B from './bilder';
import { feld, flaechen, huellen, leiste, merk, strahl, tafel, wand, zone } from './erklaerung-bilder';
import { R, f2, k2, mm, vonAufgabe } from './erklaerung-pflicht';

const f3 = (n: number) => (n / 1000).toFixed(3).replace('.', ',');
interface P6 { d: number; k: number; h: number }
interface P7 { N: number; T: number; t: number; f0: number; teile: { art: number; d: number; f: number }[] }
interface P8 { da: number; di: number; T: number; t: number }
interface P9 { n: 4 | 6; e: number; t: number }

export const ZUSATZ: SchrittMap = {
  mx6: (p: P6) => {
    const b = vonAufgabe('mx6', p), [u, o] = F8[p.d], n = p.d * 1000, V = n + u, H = n + o, ist = V + p.k;
    const av = (i: number, w: number): Bild => () => B.achsversatz({ mmvs: f3(V), ist: f3(i), versatz: `${f3(w)} mm` });
    const x = { x: 250, t: f3(V), u: 'kleinste Bohrung' };
    return E([
      [gegGes(`2 Bohrungen ${l(`⌀${p.d} F8`)} = ${l(`+${f3(o)}/+${f3(u)}`)}, Position ${v('⌀0 CZ Ⓜ')}`, 'MMVS, grösster Achsversatz, Vergleich mit Ⓔ'), b],
      ['Toleranz 0 klingt unmöglich. Mit Ⓜ geht es: Sobald die Bohrung grösser ist als ihr kleinstes Mass, wächst die erlaubte Abweichung von 0 aus.', hebe(b, `2× ⌀${p.d} F8`)],
      [`a) Achtung, F8 beginnt nicht beim Nennmass. Kleinste Bohrung: ${eq(`${p.d} + ${f3(u)} = ${f3(V)} mm`)}. Davon ziehst du die Toleranz 0 ab, also MMVS = ${mm(f3(V))}.`, merk(strahl([{ x: 60, t: String(p.d), u: 'Nennmass', f: C.GRAU }, { x: 330, t: f3(V), u: 'MMS' }, { x: 570, t: f3(H), u: 'LMS' }]), `MMVS = ${f3(V)} − 0 = ${f3(V)} mm`)],
      [`b) Jetzt sind beide Bohrungen am grössten. Der Bolzen ⌀${f3(V)} muss durch. Eine Bohrung darf nach oben, die andere nach unten rutschen, bis sie ansteht.`, av(H, o - u)],
      [`Zwischen den Achsen liegt dann der ganze Unterschied: ${eq(`${f3(H)} − ${f3(V)} = ${mm(f3(o - u))}`)}. Jede Achse trägt die Hälfte bei, zusammen ist es wieder das Ganze.`, merk(strahl([x, { x: 500, t: f3(H), u: 'grösste Bohrung' }], f3(o - u)), `v_max = ${f3(H)} − ${f3(V)} = ${f3(o - u)} mm`)],
      [`c) Gleiche Rechnung mit dem Istmass: ${eq(`${f3(ist)} − ${f3(V)} = ${mm(f3(p.k))}`)}. Kontrolle: Das ist weniger als ${f3(o - u)} mm. Die Bohrung ist ja auch nicht am grössten.`, merk(av(ist, p.k), `v = ${f3(ist)} − ${f3(V)} = ${f3(p.k)} mm`)],
      ['d) Ⓔ verlangt für <b>jede</b> Bohrung eine eigene Hülle. Beide können gut sein und trotzdem versetzt sitzen.', huellen(false)],
      [`Mit CZ gibt es nur eine gemeinsame Hülle am richtigen Ort. Bei Ⓔ fehlt also: ${R('mx6', p, 3)}. «Die Geradheit jeder einzelnen Bohrung» fehlt nicht, die sichert Ⓔ.`, huellen(true)],
    ]);
  },
  mx7: (p: P7) => {
    const b = vonAufgabe('mx7', p), V = p.N + p.t, L = p.N - p.T, dm = V - p.f0, ix = p.teile.findIndex((x) => x.art === 1), w = p.teile[ix], b2 = p.teile.find((x) => x.art === 2)!;
    const gut = (x: P7['teile'][0]) => (x.art < 2 ? 'gut' : 'Ausschuss');
    const taf = (n: number, an: number[] = []): Bild => tafel(['Teil', 'Dicke', 'Ebenheit', 'Summe', ...(n ? ['Urteil'] : [])], p.teile.map((x, i) => [String(i + 1), f2(x.d), f2(x.f), f2(x.d + x.f), ...(n ? [gut(x)] : [])]), an);
    return E([
      [gegGes(`Leiste ${l(`${p.N / 100} 0/−${k2(p.T)}`)}, Ebenheit ${v(`${k2(p.t)} Ⓜ Ⓡ`)}, vier gemessene Teile`, 'MMVS, grösste und kleinste Dicke, welches Teil Ⓡ braucht'), b],
      [`a) Eine krumme Leiste braucht in der Nut mehr Höhe als eine gerade. Dickste Leiste plus Krümmung: ${eq(`${f2(p.N)} + ${f2(p.t)} = ${mm(f2(V))}`)}.`, merk(leiste({ h: 84, f: 36, dicke: f2(p.N), eben: `Ebenheit ${f2(p.t)}`, grenze: `MMVS ${f2(V)}` }), `MMVS = ${f2(p.N)} + ${f2(p.t)} = ${f2(V)} mm`)],
      [`Nur mit Ⓜ gilt: dünner, also krummer. Ⓡ erlaubt auch das Umgekehrte: gerader, also <b>dicker</b>. Oben zählt nur noch Dicke + Ebenheit ≤ ${f2(V)} mm.`, () => B.leistenZustaende({ mmvs: f2(V), z: [{ d: f2(p.N), f: f2(p.t) }, { d: f2(V), f: '0,00' }, { d: f2(L), f: f2(p.t + p.T) }] })],
      [`b) Die Ebenheit braucht nur ${f2(p.f0)} mm. Der Rest darf Dicke sein: ${eq(`${f2(V)} − ${f2(p.f0)} = ${mm(f2(dm))}`)}. Ohne Ⓡ wäre bei ${f2(p.N)} mm Schluss.`, merk(leiste({ h: 106, f: 14, dicke: f2(dm), eben: `Ebenheit ${f2(p.f0)}`, grenze: `MMVS ${f2(V)}` }), `d_max = ${f2(V)} − ${f2(p.f0)} = ${f2(dm)} mm`)],
      [`c) Nach unten schenkt Ⓡ nichts. Die dünnste Leiste bleibt beim Mindestmass: ${eq(`${f2(p.N)} − ${f2(p.T)} = ${mm(f2(L))}`)}.`, merk(hebe(b, `${p.N / 100} 0/−${k2(p.T)}`), `d_min = ${f2(p.N)} − ${f2(p.T)} = ${f2(L)} mm`)],
      [`d) Prüfe jedes Teil doppelt: Summe höchstens ${f2(V)} mm? Dicke mindestens ${f2(L)} mm? Teil ${p.teile.findIndex((x) => x.art === 2) + 1} hat ${f2(b2.d + b2.f)} mm, zu viel. Teil ${p.teile.findIndex((x) => x.art === 3) + 1} ist zu dünn.`, taf(1)],
      [`Zwei Teile sind gut. Nur bei einem ist die Dicke über ${f2(p.N)} mm. Ohne Ⓡ wäre es Ausschuss. Das ist <b>Teil ${ix + 1}</b> mit ${f2(w.d)} mm.`, taf(1, [ix])],
      [`Kontrolle: ${f2(w.d)} + ${f2(w.f)} = ${f2(w.d + w.f)} mm, das ist kleiner als ${f2(V)} mm. Teil ${p.teile.findIndex((x) => x.art === 0) + 1} ist auch gut, aber dünner als ${f2(p.N)} mm. Es braucht Ⓡ nicht.`, mitZeilen(leiste({ h: 100, f: 14, dicke: f2(w.d), eben: `Ebenheit ${f2(w.f)}`, grenze: `MMVS ${f2(V)}` }), [`${f2(w.d + w.f)} < ${f2(V)}: passt`])],
    ]);
  },
  mx8: (p: P8) => {
    const b = vonAufgabe('mx8', p), Da = p.da * 100 - 10, M = p.di * 100, L = M + p.T, V = L + p.t, s = (Da - V) / 2, g = p.t + p.T, sM = (Da - L - g) / 2, s3 = (n: number) => fmt(n / 100, 3);
    return E([
      [gegGes(`Mantel ${l(`⌀${p.da} 0/−0,1`)}, Bohrung ${l(`⌀${p.di} +${k2(p.T)}/0`)}, Koaxialität ${v(`⌀${k2(p.t)} Ⓛ`)}.`, 'LMVS, dünnste Wand, erlaubte Koaxialität, Vergleich mit Ⓜ'), b],
      [`Hier geht es nicht ums Fügen, sondern um genug Material. Wenig Material heisst: kleinster Mantel ${p.da} − 0,10 = ${f2(Da)} mm und grösste Bohrung ${p.di} + ${f2(p.T)} = ${f2(L)} mm.`, hebe(b, `⌀${p.da} 0/−0,1`, `⌀${p.di} +${k2(p.T)}/0`)],
      [`a) Die grösste Bohrung darf noch daneben liegen. Zusammen reicht sie nie über diesen Kreis hinaus: ${eq(`${f2(L)} + ${f2(p.t)} = ${mm(f2(V))}`)}.`, merk(wand({ r: 70, e: 14, bohr: `Bohrung ⌀${f2(L)}`, versatz: `Koaxialität ⌀${f2(p.t)}`, grenze: `LMVS ⌀${f2(V)}` }), `LMVS = ${f2(L)} + ${f2(p.t)} = ${f2(V)} mm`)],
      [`b) Die dünnste Wand liegt zwischen Mantel und diesem Kreis. Links und rechts steckt je eine Wand, darum durch 2: ${eq(`(${f2(Da)} − ${f2(V)}) : 2 = ${mm(s3(s))}`)}.`, merk(wand({ r: 70, e: 14, bohr: `Mantel ⌀${f2(Da)}`, versatz: 'Bohrung nach links', grenze: `LMVS ⌀${f2(V)}`, s: `s_min = ${s3(s)} mm` }), `s_min = (${f2(Da)} − ${f2(V)}) : 2 = ${s3(s)} mm`)],
      [`c) Die kleinste Bohrung hat ⌀${f2(M)}. Bis zum gleichen Kreis bleibt mehr Platz: ${eq(`${f2(V)} − ${f2(M)} = ${mm(f2(g))}`)}. Die Wand wird dabei nicht dünner.`, merk(wand({ r: 58, e: 26, bohr: `Bohrung ⌀${f2(M)}`, versatz: `Koaxialität ⌀${f2(g)}`, grenze: `LMVS ⌀${f2(V)}, gleich` }), `t_zul = ${f2(V)} − ${f2(M)} = ${f2(g)} mm`)],
      [`d) Mit Ⓜ wäre es umgekehrt: Gerade die <b>grösste</b> Bohrung dürfte ${f2(p.t)} + ${f2(p.T)} = ${f2(g)} mm daneben liegen. ${eq(`(${f2(Da)} − ${f2(L)} − ${f2(g)}) : 2 = ${mm(s3(sM))}`)}.`, merk(wand({ r: 70, e: 26, bohr: `Bohrung ⌀${f2(L)}`, versatz: `Koaxialität ⌀${f2(g)}`, grenze: `Kreis ⌀${f2(L + g)}`, s: `s_min = ${s3(sM)} mm` }), `s_min = ${s3(sM)} mm mit M statt L`)],
      [`Kontrolle: ${s3(s)} − ${s3(sM)} = ${s3(p.T / 2)} mm. Mit Ⓜ geht die halbe Masstoleranz von der Wand verloren. Das passt.`, tafel(['', 'grösste Bohrung', 'dünnste Wand'], [['L', `Versatz ⌀${f2(p.t)}`, `${s3(s)} mm`], ['M', `Versatz ⌀${f2(g)}`, `${s3(sM)} mm`]])],
      [`e) Merke dir den Zweck: ${R('mx8', p, 4)}. «Ⓛ gilt nur für Bohrungen, Ⓜ nur für Wellen» stimmt nicht. Beide gibt es innen und aussen.`, feld(tafel(['', 'sichert', 'Beispiel'], [['L', 'die Wanddicke', 'Druckbuchse'], ['M', 'das Fügen', 'Deckel auf Bolzen']]), [10, 48, 620, 80])],
    ]);
  },
  mx9: (p: P9) => {
    const b = vonAufgabe('mx9', p), h = fmt(p.t / 200, 3), eM = fmt(p.e + p.t / 200, 3), SW = f2(2 * p.e * 100 + p.t), W = Array.from({ length: p.n }, (_, i) => (i * 360) / p.n);
    return E([
      [gegGes(`${p.n} Flächen, Abstand zu A genau ${l(`${p.e} mm`)}, Position ${v(`${k2(p.t)} CZ`)}.`, 'Zone, grösster Abstand, grösste Schlüsselweite, Bedeutung von SZ'), b],
      [`a) Schau vor den Wert ${k2(p.t)}: Dort steht kein ⌀. Der Pfeil zeigt auf eine ebene Fläche. Darum ist die Zone kein Zylinder, sondern: ${R('mx9', p, 0)}.`, () => B.flaechenNabe({ n: p.n, e: p.e, t: k2(p.t), bohrung: '⌀16 H7', mod: 'CZ', zonen: true })],
      [`Die Zone liegt genau in der Mitte um die Sollfläche. Nach innen und nach aussen gibt es je die Hälfte: ${eq(`${k2(p.t)} : 2 = ${h} mm`)}.`, zone({ e: String(p.e), halb: h })],
      [`b) Am weitesten aussen: ${eq(`${p.e} + ${h} = ${mm(eM)}`)}. Wer die ganze ${k2(p.t)} addiert, ist zu weit.`, merk(zone({ e: String(p.e), halb: h, aussen: eM }), `e_max = ${p.e} + ${h} = ${eM} mm`)],
      [`c) Schlüsselweite = von Fläche zu Fläche, also zweimal der Abstand: ${eq(`2 · ${eM} = ${mm(SW)}`)}. Kontrolle: 2 · ${p.e} + ${k2(p.t)} = ${SW} mm.`, merk(flaechen(W, 'SW = 2 · Abstand'), `SW_max = 2 · ${eM} = ${SW} mm`)],
      ['d) CZ hält alle Zonen wie ein starres Gestell zusammen. SZ löst das Gestell. Jede Zone darf für sich um A wandern.', flaechen(W, 'CZ: starres Gestell')],
      [`Der Abstand zu A bleibt trotzdem fest. Nur eines wird frei: ${R('mx9', p, 3)}. «Der Abstand der Flächen zu A wäre frei» stimmt nicht, den sichert A.`, flaechen(W.map((g, i) => g + (i === 1 ? 10 : i === p.n - 1 ? 7 : 0)), 'SZ: Winkel verschieden', { alt: W })],
      [`e) Drehe mit CZ das ganze Gestell um A. Abstand und Winkel bleiben gleich. Frei bleibt: ${R('mx9', p, 4)}. Eine Nut als zweiter Bezug würde das sperren.`, flaechen(W.map((g) => g + 14), 'alle gemeinsam gedreht', { alt: W })],
    ]);
  },
};
