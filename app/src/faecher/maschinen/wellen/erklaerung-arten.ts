// Bild-Erklärungen «Wellen und Achsen»: Karte Wellenarten, Karte Zapfen und Lagerung.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, line } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { WERKSTOFF, aenderung, alphaText } from '../pressverband/daten';
import * as MW from '../mw-lager/bilder';
import { hohl } from './aufgaben';
import { drehmaschine, gelenk, torsionsWelle } from './aufgaben-buch';
import * as B from './bilder';
import { baum, biegung, bleibt, dazuWort, dreht, feld, formen, kabel, keilSchieb, kurbeltrieb, nocken, nr, passfeder, R1, ring, schlauch, strich, torsion, tauVoll, tragStuetz, urteil, warm, wicklung } from './erklaerung-bilder';

export const GELENK: Bild = () => B.gelenkwelle({ teleskop: true });
/** Zwei Stellungen der Hinterachse: anderer Winkel, anderer Abstand. */
export const ZWEI: Bild = () => B.gelenkwelleHub({ a: 'a', h1: 'h₁', h2: 'h₂', L1: 'L₁', L2: 'L₂' });
export const TELESKOP = (): Bild => ring(GELENK, 310, 121, 50, 21);
export const GELENKE = (): Bild => ring(ring(GELENK, 150, 83, 24), 470, 160, 24);
/** Ringfläche und Bohrung im Bild B.querschnitte gelb umranden. */
export const kreisGelb = (b: Bild, cx: number, r: number): Bild => ring(b, cx, 120, r);

// ---------- Wellenarten: Bild und Merkmal (w15, wk7) ----------
export const ART: Record<string, { b: () => Bild; muss: string; passt: string }> = {
  Kurbelwelle: { b: () => kurbeltrieb({ hub: true, dreh: true }), muss: 'Eine gerade Bewegung und eine Drehbewegung gehören zusammen. Dafür braucht es einen Zapfen neben der Drehachse.', passt: 'Der Kolben geht hin und her, die Kurbel dreht. Der versetzte Zapfen verbindet beides.' },
  Keilwelle: { b: keilSchieb, muss: 'Die Welle muss zwei Dinge können: ein grosses Drehmoment übertragen und das Rad längs gleiten lassen.', passt: 'Die Keile nehmen das Rad beim Drehen mit. Längs sind sie wie Schienen.' },
  'Biegsame Welle': { b: schlauch, muss: 'Der Antrieb steht fest, das Werkzeug bewegt sich mit der Hand. Die Welle muss also jede Kurve mitmachen.', passt: 'Sie besteht aus gewickelten Drähten und lässt sich biegen, während sie dreht. Sie überträgt nur kleine Drehmomente.' },
  Nockenwelle: { b: () => nocken(), muss: 'Etwas soll im richtigen Moment aufgehen und wieder schliessen, bei jeder Umdrehung gleich.', passt: 'Die Nocke ist nicht rund. Zeigt ihre Spitze zum Ventil, drückt sie es auf.' },
  Gelenkwelle: { b: () => GELENKE(), muss: 'Die zwei Wellen liegen nicht auf einer Linie, und ihre Lage ändert sich.', passt: 'Die Gelenke gleichen den Winkel aus, das Schiebestück die Länge.' },
  Hohlwelle: { b: kabel, muss: 'In der Mitte der Welle soll kein Werkstoff sein.', passt: 'Aussen trägt der Werkstoff, innen ist frei. So wird sie leicht und hat Platz.' },
};
const AEHNLICH: Record<string, [string, string]> = {
  Kurbelwelle: ['Nockenwelle', 'Die Nockenwelle macht auch eine Hubbewegung. Sie steuert aber nur Ventile und bewegt keinen Kolben.'],
  Keilwelle: ['Hohlwelle', 'Die Hohlwelle spart Gewicht. Verschieben und mitnehmen kann sie ein Rad deswegen nicht.'],
  'Biegsame Welle': ['Gelenkwelle', 'Die Gelenkwelle knickt nur an ihren Gelenken und ist für grosse Drehmomente da.'],
  Nockenwelle: ['Kurbelwelle', 'Die Kurbelwelle bewegt die Kolben. Die Ventile öffnet sie nicht.'],
  Gelenkwelle: ['Biegsame Welle', 'Die biegsame Welle folgt auch jeder Lage. Sie überträgt aber nur kleine Drehmomente.'],
  Hohlwelle: ['Keilwelle', 'Die Keilwelle hat ihr Besonderes aussen. Innen ist sie voll.'],
};

// ---------- w27: Profile ----------
const PROFIL: Record<MW.Profil, [string, string, string, string]> = {
  keil: ['Am Umfang stehen sechs breite Keile vor. Ihre Seitenflächen laufen parallel.', 'Keilwelle', 'Die Keile drücken seitlich gegen die Nuten der Nabe und nehmen sie mit.', 'Die verzahnte Welle hätte viele kleine Zähne statt weniger breiter Keile.'],
  polygon: ['Der Umriss ist weder rund noch eckig. Er sieht aus wie ein Dreieck mit runden Seiten. Vorsprünge und Nuten fehlen.', 'Polygonwelle', 'Die unrunde Form kann sich in der gleich geformten Bohrung nicht verdrehen.', 'Die Keilwelle hätte klare Vorsprünge mit Ecken.'],
  zahn: ['Rundherum sitzen viele kleine, spitze Zähne.', 'Verzahnte Welle', 'Jeder Zahn greift in eine Lücke der Nabe. Viele Zähne teilen sich die Last.', 'Die Keilwelle hätte nur wenige, breite Keile mit parallelen Seiten.'],
  hohl: ['Der Umriss ist rund und glatt. In der Mitte ist ein Loch.', 'Hohlwelle', 'Aussen gibt es nichts zum Mitnehmen. Hier braucht es zum Beispiel eine Passfeder.', 'Die Polygonwelle wäre aussen unrund und innen voll.'],
};

// ---------- w32: Spindeln ----------
const SP: [string, string, string, [number, number, number, number]][] = [
  ['Hauptspindel', 'trägt das Spannfutter und dreht das Werkstück (Schnittbewegung)', 'Teil 1 sitzt oben im Spindelstock. Rechts daran ist das Futter befestigt.', [112, 62, 106, 86]],
  ['Leitspindel', 'hat ein Gewinde und bewegt den Schlitten beim Gewindeschneiden', 'Teil 2 zeigt viele schräge Striche. Das ist ein Gewinde. Es läuft durch den Schlitten.', [166, 244, 448, 24]],
  ['Zugspindel', 'hat eine Nut und treibt den Längs- und Planvorschub an', 'Teil 3 ist glatt. Der Strich in der Mitte ist eine lange Nut. Ein Gewinde fehlt.', [166, 272, 448, 24]],
];
const dreieck = (p: { a: number; h1: number; h2: number }, zeig: 1 | 2 | 0, L1?: string, L2?: string): Bild => {
  const b: Bild = () => B.gelenkwelleHub({ a: `a = ${p.a}`, h1: `h₁ = ${p.h1}`, h2: `h₂ = ${p.h2}`, L1, L2 });
  if (!zeig) return b;
  const y = zeig === 1 ? 150 : 230;
  return dazu(b, (s) => { for (const [x1, y1, x2, y2] of [[100, 70, 470, 70], [470, 70, 470, y], [100, 70, 470, y]]) line(s, x1, y1, x2, y2, { stroke: '#e0b400', 'stroke-width': 4 }); });
};

export const ARTEN: SchrittMap = {
  w12: (p) => { const { D, d } = p, { Wv, Wh, mw, ww } = hohl(D, d), q: Bild = () => B.querschnitte({ D: `D = ${D}`, d: `d = ${d}` }), f0 = (x: number) => fmt(x, 0), halb = d * 2 === D; return E([
    [gegGes(`${l(`D = ${D} mm`)}, ${l(`d = ${d} mm`)}`, 'W voll, W hohl, Masse weniger in %, W weniger in %'), q],
    ['W sagt, wie gut ein Querschnitt gegen Biegen hält. Werkstoff weit aussen zählt viel, in der Mitte fast nichts. Darum steht D hoch drei in der Formel.', biegung({ zonen: true })],
    [`a) Vollwelle: ${eq(`W = π · (${D} mm)³ : 32 = <b>${f0(Wv)} mm³</b>`)}`, mitZeilen(kreisGelb(q, 170, 80), [`W = π · (${D} mm)³ : 32`, `W = ${f0(Wv)} mm³`], R1)],
    [`b) Hohlwelle: ${eq(`W = π · (${D}⁴ − ${d}⁴) mm⁴ : (32 · ${D} mm) = <b>${f0(Wh)} mm³</b>`)}`, mitZeilen(kreisGelb(q, 450, 80), [`W = π · (${D}⁴ − ${d}⁴) mm⁴ : (32 · ${D} mm)`, `W = ${f0(Wh)} mm³`], R1)],
    [`c) Die Bohrung nimmt den Kreis mit d weg. Flächen gehen mit dem Quadrat: ${eq(`${d}² : ${D}² · 100 % = <b>${fmt(mw, 1)} %</b>`)} weniger Masse.`, mitZeilen(kreisGelb(q, 450, 44), [`${d}² : ${D}² · 100 %`, `= ${fmt(mw, 1)} %`], R1)],
    [`d) ${eq(`(${f0(Wv)} − ${f0(Wh)}) : ${f0(Wv)} · 100 % = ${halb ? '6,25 % ≈ ' : ''}<b>${fmt(ww, 1)} %</b>`)} weniger W.`, mitZeilen(q, [`(${f0(Wv)} − ${f0(Wh)}) : ${f0(Wv)} · 100 %`, `= ${fmt(ww, 1)} %`], R1)],
    [`Kontrolle: Bei W zählt der Durchmesser hoch 4. Also muss (d : D)⁴ dasselbe geben: ${fmt(d / D, 2)}⁴ = ${fmt((d / D) ** 4, 4)}, also ${fmt((d / D) ** 4 * 100, 2)} %. Das passt zu d).`, mitZeilen(q, [`(${d} : ${D})⁴ = ${fmt((d / D) ** 4, 4)}`])],
    [`Vergleich: ${fmt(mw, 0)} % leichter, aber nur ${fmt(ww, 0)} % weniger fest. Das ist der Sinn der Hohlwelle.`, bleibt(100 - mw, 100 - ww, `noch ${fmt(100 - mw, 1)} %`, `noch ${fmt(100 - ww, 1)} %`)],
  ]); },
  w13: () => { const q: Bild = () => B.querschnitte({ D: 'D', d: 'd' }); return E([
    ['Aussen sind beide Wellen gleich gross. Der einzige Unterschied ist die Bohrung. Frage: Was fehlt der Hohlwelle dadurch?', kreisGelb(q, 450, 44)],
    ['Beim Verdrehen ist die Spannung am Rand am grössten. In der Mitte ist sie 0. Bei Biegung ist es gleich.', () => B.spannungsVerlauf()],
    ['Der Werkstoff in der Mitte trägt also kaum mit. Bohrt man ihn weg, verliert man wenig Festigkeit, aber viel Masse.', strich(() => B.spannungsVerlauf(), [222, 125, 222, 175])],
    ['Beispiel: Ist d halb so gross wie D, fehlen 25 % der Masse, aber nur rund 6 % der Festigkeit.', bleibt(75, 93.75, 'noch 75 %', 'noch rund 94 %')],
    ['Vorteil: <b>Viel leichter bei fast gleicher Festigkeit.</b>', bleibt(75, 93.75, 'viel leichter', 'fast gleich fest')],
    ['«Viel fester bei gleicher Masse» passt nicht zu dieser Frage. Hier ist der Aussendurchmesser gleich, und Werkstoff fehlt. Fester wird sie dadurch nie.', q],
  ]); },
  w14: () => E([
    ['Links liegt das Getriebe höher, rechts die Hinterachse tiefer. Die Hinterachse federt. Frage: Was ändert sich dabei?', GELENK],
    ['Vergleiche zwei Stellungen. Die Welle liegt anders schräg: Der Winkel ändert sich. Auch der Abstand der Gelenke ändert sich: L₂ ist länger als L₁.', ZWEI],
    ['a) Für den Winkel sind die Gelenke da: <b>Sie verbinden Wellen, die nicht fluchten.</b> Fluchten heisst: auf einer Linie liegen.', GELENKE()],
    ['b) Für die Länge ist das Teleskopstück da. Es schiebt sich ineinander und auseinander: <b>Es gleicht die Längenänderung beim Einfedern aus.</b>', TELESKOP()],
    ['Verwechsle die zwei Aufgaben nicht: Den Winkel kann das Teleskopstück nicht ausgleichen. Es ist gerade und kann nur gleiten.', TELESKOP()],
  ]),
  w15: (p) => { const [satz, name] = p.L[p.i] as [string, string], a = ART[name], [f, warum] = AEHNLICH[name]; return E([
    [`Suche im Satz das Besondere: <b>${satz}</b> Eine glatte Welle kann das nicht.`, () => B.szene('welle')],
    [a.muss, a.b()],
    [a.passt, a.b()],
    [`Du wählst: <b>${name}</b>.`, a.b()],
    [`Warum nicht «${f}»? ${warum}`, ART[f].b()],
  ]); },
  w16: () => { const b: Bild = () => B.kurbelwelle(); return E([
    ['Die lange Strichpunktlinie ist die Drehachse der Kurbelwelle. Schau bei jedem Teil: Liegt es auf dieser Linie oder daneben?', strich(b, [15, 140, 625, 140])],
    ['Teil 1 liegt auf der Drehachse. Damit läuft die Welle im Gehäuse. Es ist der <b>Kurbelwellenzapfen</b>.', nr(feld(b, [18, 120, 112, 40]), 1)],
    ['Teil 3 liegt neben der Drehachse. Beim Drehen kreist es. Hier greift das Pleuel an. Es ist der <b>Kurbelzapfen</b>.', nr(feld(b, [142, 54, 110, 40]), 3)],
    ['Teil 2 steht quer und verbindet die zwei Zapfen. Es ist die <b>Wange</b>.', nr(feld(b, [118, 54, 34, 122]), 2)],
    ['Merke den Unterschied der Namen: Der Kurbel<b>wellen</b>zapfen gehört zur Drehachse der Welle. Der Kurbelzapfen gehört zum Pleuel.', kurbeltrieb({ hub: true, dreh: true, zapfen: true })],
  ]); },
  w27: (p) => { const a = p.a as MW.Profil, T = PROFIL[a], b: Bild = () => MW.profil(a); return E([
    ['Fahre in Gedanken mit dem Finger um den Umriss. Ist er rund, unrund oder hat er Vorsprünge? Schau danach in die Mitte.', b],
    [T[0], a === 'hohl' ? ring(b, 320, 125, 58) : a === 'polygon' ? ring(b, 320, 125, 88) : ring(b, 320, 36, 34, 22)],
    [`Darum passt der Name <b>${T[1]}</b>.`, a === 'hohl' ? ring(b, 320, 125, 58) : b],
    [`So überträgt sie das Drehmoment: ${T[2]}`, a === 'hohl' ? passfeder() : dazu(b, (s) => { dreht(s, 452, 125, 56, { m: true }); })],
    [T[3], () => MW.profil(({ keil: 'zahn', zahn: 'keil', polygon: 'keil', hohl: 'polygon' } as const)[a])],
  ]); },
  w28: () => { const b: Bild = () => MW.biegsam(); return E([
    ['Die Welle ist im Bild stufenweise freigelegt. Du siehst die Lagen A, B und C. Achte auf die Neigung der Drähte.', b],
    ['In A steigen die Drähte in eine Richtung, in B in die andere, in C wieder wie in A.', feld(b, [205, 60, 104, 120], [309, 76, 90, 88], [399, 90, 90, 60])],
    ['a) Die Lagen sind <b>abwechselnd links und rechts</b> gewickelt. So stützt eine Lage die andere.', b],
    ['Denk an ein Seil: In die eine Richtung verdreht wird es dünner und fest. In die andere geht es auf.', wicklung()],
    ['b) Aussen ist der Hebelarm am grössten, diese Lage trägt am meisten. Der Grund ist: <b>Die äussere Lage zieht sich nur in eine Richtung zu.</b>', feld(b, [205, 60, 104, 120])],
    ['Die Lager des Motors sind nicht der Grund. Der Motor kann links und rechts drehen. Darum musst du selbst auf die Drehrichtung achten.', wicklung()],
  ]); },
  w31: (p) => { const n1 = p.n / 60, M = (p.P * 1000) / (2 * Math.PI * n1), W = (Math.PI * p.d ** 3) / 16, t = (M * 1000) / W, ok = t <= p.zul, b: Bild = () => torsionsWelle(`${p.d}`); return E([
    [gegGes(`${v(`P = ${fmt(p.P)} kW`)}, ${v(`n = ${p.n} /min`)}, ${l(`d = ${p.d} mm`)}, τ_t zul = ${p.zul} N/mm²`, `${m('M_t')}, W_p, τ_t und ob die Welle hält`), b],
    [`Weg: Aus Leistung und Drehzahl folgt das ${m('Drehmoment')}. Es verdreht die Welle. W_p sagt, wie gut der runde Querschnitt gegen Verdrehen hält.`, torsion()],
    [`Einheiten: ${v(`P = ${fmt(p.P * 1000, 0)} W`)} und ${v(`n = ${p.n} : 60 = ${fmt(n1, 2)} /s`)}. Rechne mit ${p.n} : 60 weiter, nicht mit der gerundeten Zahl.`, mitZeilen(b, [`P = ${fmt(p.P * 1000, 0)} W`, `n = ${p.n} : 60 = ${fmt(n1, 2)} /s`])],
    [`a) ${eq(`${m('M_t')} = ${fmt(p.P * 1000, 0)} W : (2 · π · ${p.n} : 60 s) = <b>${fmt(M)} N·m</b>`)}`, mitZeilen(tausche(b, ['M_t', `M_t = ${fmt(M)} N·m`]), [`M_t = ${fmt(p.P * 1000, 0)} W : (2 · π · ${p.n} : 60 s)`, `M_t = ${fmt(M)} N·m`], R1)],
    [`b) ${eq(`W_p = π · d³ : 16 = π · (${p.d} mm)³ : 16 = <b>${fmt(W, 0)} mm³</b>`)}`, mitZeilen(hebe(b, `⌀${p.d}`), [`W_p = π · (${p.d} mm)³ : 16`, `W_p = ${fmt(W, 0)} mm³`], R1)],
    [`c) Das Moment muss in N·mm stehen: mal 1000. ${eq(`τ_t = ${fmt(M * 1000, 0)} N·mm : ${fmt(W, 1)} mm³ = <b>${fmt(t)} N/mm²</b>`)}`, mitZeilen(tauVoll(), [`τ_t = ${fmt(M * 1000, 0)} N·mm : ${fmt(W, 1)} mm³`, `τ_t = ${fmt(t)} N/mm²`], R1)],
    [`d) Vergleiche: ${fmt(t)} N/mm² ist ${ok ? 'kleiner' : 'grösser'} als ${p.zul} N/mm². Die Welle <b>${ok ? 'hält, τ_t ist kleiner als τ_t zul' : 'hält nicht, τ_t ist zu gross'}</b>.`, urteil(mitZeilen(b, [`${fmt(t)} N/mm² ${ok ? '<' : '>'} ${p.zul} N/mm²`]), 600, 30, ok)],
    [`Kontrolle mit der Faustformel ${eq('M = 9550 · P : n')} (P in kW, n in /min): 9550 · ${fmt(p.P)} : ${p.n} ≈ ${fmt((9550 * p.P) / p.n)} N·m.${ok ? '' : ' Das Moment stimmt also. Es braucht einen grösseren Durchmesser.'}`, mitZeilen(b, [`9550 · ${fmt(p.P)} : ${p.n} ≈ ${fmt((9550 * p.P) / p.n)} N·m`])],
  ]); },
  w32: (p) => { const i = p.i as number, T = SP[i], b: Bild = () => drehmaschine(), f = nr(feld(b, T[3]), i + 1), and = i === 0 ? 1 : i === 1 ? 2 : 1; return E([
    [`Suche Teil ${i + 1}. Schau, wo es sitzt und ob es ein Gewinde oder eine Nut hat.`, nr(b, i + 1)],
    [T[2], f],
    [`a) Das ist die <b>${T[0]}</b>.`, f],
    [`b) Ihre Aufgabe: Sie <b>${T[1]}</b>.`, f],
    [i === 0 ? 'Leit- und Zugspindel liegen unten vor dem Bett. Sie bewegen den Schlitten, nicht das Werkstück.' : i === 1 ? 'Warum nicht Zugspindel? Beim Gewindeschneiden muss der Vorschub genau zur Drehung passen. Das kann nur ein Gewinde.' : 'Warum nicht Leitspindel? Die Leitspindel hätte ein Gewinde. Die Zugspindel nimmt das Vorschubgetriebe mit ihrer Nut mit.', nr(i === 0 ? feld(b, SP[1][3], SP[2][3]) : feld(b, SP[and][3]), ...(i === 0 ? [2, 3] : [and + 1]))],
    [p.w ? 'c) <b>Richtig.</b> Liegt etwas Masse neben der Mitte, zieht sie bei jeder Umdrehung nach aussen. Bei hoher Drehzahl wird diese Fliehkraft gross, und die Spindel schwingt.' : 'c) <b>Falsch.</b> Die Hauptspindel gibt das Drehmoment vom Antrieb an das Futter weiter. Damit ist eine Spindel eine Welle.', p.w ? dazu(nr(b, 1), (s) => { dreht(s, 222, 105, 36); }) : baum({ weg: 'welle' })],
  ]); },
  w36: (p) => { const b: Bild = () => B.spannungsVerlauf(); return E([
    ['Neben jedem Kreis steht ein Diagramm. Seine Breite zeigt, wie gross die Spannung auf dieser Höhe ist.', b],
    ['Geh von der Mitte nach aussen: In der Mitte ist die Breite 0, nach aussen wächst sie gleichmässig.', strich(b, [222, 150, 292, 60], [222, 150, 292, 240])],
    ['a) Die grösste Spannung ist <b>am Rand, aussen am Umfang</b>.', strich(b, [222, 60, 292, 60], [222, 240, 292, 240])],
    ['Der Werkstoff in der Mitte arbeitet kaum. Bei der Hohlwelle fehlt genau dieser Teil. Der stark belastete Rand ist noch da.', ring(b, 430, 150, 52)],
    ['b) Grund: <b>Viel leichter, nur wenig weniger fest.</b> «Viel fester» kann nicht stimmen, denn es fehlt ja Werkstoff.', ring(b, 430, 150, 52)],
    p.w ? ['c) <b>Richtig.</b> Die Bohrung geht der Länge nach durch. Bei der Drehmaschine schiebt man Stangenmaterial durch die Hauptspindel.', kabel()]
      : ['c) <b>Falsch.</b> In der Mitte ist die Spannung 0. Dort trägt der Werkstoff am wenigsten.', strich(b, [222, 132, 222, 168])],
  ]); },
  w37: (p) => { const L1 = Math.hypot(p.a, p.h1), L2 = Math.hypot(p.a, p.h2), t1 = fmt(L1, 1), t2 = fmt(L2, 1), g1 = fmt(L1, 2), g2 = fmt(L2, 2), d2 = +L2.toFixed(2) - +L1.toFixed(2), dL = fmt(d2, 1), qu = (x: number) => fmt(x * x, 0); return E([
    [gegGes(`${l(`a = ${p.a} mm`)}, ${l(`h₁ = ${p.h1} mm`)}, ${l(`h₂ = ${p.h2} mm`)}`, `${l('L₁')}, ${l('L₂')}, ${l('ΔL')} und der Grund`), dreieck(p, 0)],
    [`Der waagrechte Abstand a und der Höhenunterschied h stehen rechtwinklig. Die Welle ist die lange Seite im Dreieck. Also Pythagoras: ${eq('L = √(a² + h²)')}.`, dreieck(p, 1)],
    [`a) ${eq(`L₁ = √((${p.a} mm)² + (${p.h1} mm)²) = ${g1} mm ≈ <b>${t1} mm</b>`)}`, mitZeilen(dreieck(p, 1), [`L₁ = √(${qu(p.a)} mm² + ${qu(p.h1)} mm²)`, `L₁ = ${g1} mm ≈ ${t1} mm`], R1)],
    [`b) Gleich mit h₂: ${eq(`L₂ = √((${p.a} mm)² + (${p.h2} mm)²) = ${g2} mm ≈ <b>${t2} mm</b>`)}`, mitZeilen(dreieck(p, 2), [`L₂ = √(${qu(p.a)} mm² + ${qu(p.h2)} mm²)`, `L₂ = ${g2} mm ≈ ${t2} mm`], R1)],
    [`c) Das Teleskopstück gleicht nur den Unterschied aus. Nimm die genaueren Werte: ${eq(`ΔL = ${g2} mm − ${g1} mm = ${fmt(d2, 2)} mm ≈ <b>${dL} mm</b>`)}`, mitZeilen(dreieck(p, 0, `L₁ = ${t1}`, `L₂ = ${t2}`), [`ΔL = ${g2} mm − ${g1} mm`, `ΔL = ${fmt(d2, 2)} mm ≈ ${dL} mm`], R1)],
    [`Kontrolle: Die Welle muss etwas länger sein als a = ${p.a} mm, das stimmt bei beiden. ΔL ist viel kleiner als der Höhenunterschied ${p.h2 - p.h1} mm, weil die Welle flach liegt.`, dreieck(p, 0, `L₁ = ${t1}`, `L₂ = ${t2}`)],
    ['d) Grund: <b>Beim Ein- und Ausfedern ändert sich der Abstand der Gelenke.</b> Der Winkel allein wäre kein Problem, den übernehmen die Gelenke.', TELESKOP()],
  ]); },

  // ================= Zapfen und Lagerung =================
  w17: () => { const b: Bild = () => B.zapfenWelle(); return E([
    ['Ein Zapfen ist die Stelle der Welle, die im Lager sitzt. Die Kästchen mit Kreuz sind die Lager. Schau, was links und rechts davon kommt.', nr(b, 1, 2)],
    ['Bei 1 hört die Welle auf. Links vom Lager kommt nur noch die Stirnfläche. Das ist der <b>Stirnzapfen</b>.', feld(nr(b, 1), [24, 86, 98, 48])],
    ['Bei 2 geht die Welle auf beiden Seiten weiter. Links wird sie dicker, rechts folgt noch Teil 3. Das ist der <b>Halszapfen</b>.', feld(nr(b, 2), [376, 86, 118, 48])],
    ['Eselsbrücke: Die Stirn ist ganz vorne, der Hals liegt zwischen Kopf und Körper.', nr(b, 1, 2)],
    ['Ein Kurbelzapfen ist 2 nicht. Der läge neben der Mittellinie. Hier liegen alle Teile genau darauf.', strich(b, [15, 110, 625, 110])],
  ]); },
  w18: () => E([
    ['Der Unterschied liegt nicht in der Form, sondern in der Richtung der Kraft. Frage: Wirkt sie quer oder längs zur Welle?', tragStuetz()],
    ['Links liegt die Welle. Die Last drückt quer auf sie. Quer zur Welle heisst radial.', tragStuetz({ kraft: true, an: 0 })],
    ['Tragzapfen: <b>Nimmt Kräfte quer zur Welle auf (radial).</b> Er trägt die Welle wie ein Regal.', tragStuetz({ kraft: true, an: 0, namen: true })],
    ['Rechts steht die Welle. Ihr Gewicht drückt längs nach unten. Längs heisst axial.', tragStuetz({ kraft: true, an: 1 })],
    ['Stützzapfen: <b>Nimmt Kräfte in Richtung der Welle auf (axial).</b> Er stützt wie ein Tischbein.', tragStuetz({ kraft: true, an: 1, namen: true })],
    ['Keiner von beiden nimmt «nur das Drehmoment» auf. Der Zapfen dreht ja im Lager. Das Drehmoment geht in der Welle weiter.', tragStuetz({ kraft: true, namen: true })],
  ]),
  w19: (p) => { const i = p.i as number; return E([
    [`${p.L[i][0]} Suche das Tätigkeitswort: Soll etwas drehen, festsitzen oder schwenken?`, formen({ teile: false })],
    [['Zum Drehen im Gleitlager muss der Zapfen überall gleich dick sein. Dann liegt er auf der ganzen Länge an.', 'Der Kegel führt die Nabe beim Aufschieben genau in die Mitte. Je fester man sie aufdrückt, desto fester klemmt sie.', 'Eine Kugel sieht von jeder Seite gleich aus. Darum kann sie in der Pfanne nach allen Seiten schwenken.'][i], formen({ an: i })],
    [`Es passt: <b>${p.L[i][1]}</b>.`, formen({ an: i, namen: true })],
    [['Lauf kommt von laufen: Der Zapfen bewegt sich im Lager.', 'Ruhe heisst: Zwischen Zapfen und Nabe bewegt sich nichts.', 'Beispiel: Kugelgelenk an der Lenkung vom Auto.'][i], formen({ an: i, namen: true })],
    [['Der Kegelzapfen passt nicht: Er würde sich im Lager festklemmen statt drehen.', 'Der zylindrische Zapfen passt nicht: Er zieht die Nabe nicht von selbst in die Mitte und klemmt nicht.', 'Der zylindrische Zapfen passt nicht: Er dreht nur um eine Achse.'][i], formen({ an: [1, 0, 0][i], namen: true })],
  ]); },
  w20: (p) => { const a = WERKSTOFF.stahl.a, dl = aenderung(a, p.L, p.dT), o = { L: `l₁ = ${p.L}`, dl: 'Δl = ?' }, b: Bild = () => B.festLos(o), at = alphaText(a); return E([
    [gegGes(`${l(`l₁ = ${p.L} mm`)}, Δt = ${p.dT} °C, α_l = ${at} 1/°C`, `${l('Δl')} und das Lager, das nachgibt`), b],
    ['Stahl wird bei Wärme länger. α_l sagt, um welchen Teil der Länge pro Grad. Darum mal Länge und mal Temperaturunterschied.', warm(o)],
    ['Einheiten: l₁ steht in mm, also kommt Δl in mm heraus. Δt ist ein Unterschied, dazu rechnet man keine 273.', hebe(b, `l₁ = ${p.L}`)],
    [`a) ${eq(`Δl = ${at} 1/°C · ${p.L} mm · ${p.dT} °C = <b>${fmt(dl, 3)} mm</b>`)}`, mitZeilen(tausche(warm(o), ['Δl = ?', `Δl = ${fmt(dl, 3)}`]), [`Δl = ${at} 1/°C · ${p.L} mm · ${p.dT} °C`, `Δl = ${fmt(dl, 3)} mm`], R1)],
    [`Kontrolle: 1 m Stahl wird pro 100 °C rund 1,2 mm länger. Hier: 1,2 mm · ${fmt(p.L / 1000, 1)} · ${fmt(p.dT / 100, 1)} ≈ ${fmt(1.2 * (p.L / 1000) * (p.dT / 100), 2)} mm. Das passt.`, mitZeilen(b, [`1,2 mm · ${fmt(p.L / 1000, 1)} · ${fmt(p.dT / 100, 1)} ≈ ${fmt(1.2 * (p.L / 1000) * (p.dT / 100), 2)} mm`])],
    ['b) Links halten zwei Anschläge das Lager längs fest. Dort kann nichts verschieben.', feld(b, [94, 76, 52, 68])],
    ['Rechts fehlen die Anschläge. <b>Das Loslager</b> lässt die Verlängerung zu. Es trägt nur quer zur Welle.', feld(warm(o), [480, 80, 40, 60])],
    ['«Beide je zur Hälfte» geht nicht. Dann hielte niemand die Welle längs fest. Zahnräder würden sich verschieben.', b],
  ]); },
  w21: () => { const o = { zweiFest: true }, b: Bild = () => B.festLos(o); return E([
    ['Schau die zwei Lager an. Beide haben links und rechts einen Anschlag. Beide halten die Welle also längs fest.', feld(b, [94, 76, 52, 68], [474, 76, 52, 68])],
    ['Im Betrieb wird die Welle warm. Stahl dehnt sich aus. Die Welle will länger werden.', warm(o)],
    ['Zwischen den festen Lagern ist aber kein Platz. Die Welle drückt mit grosser Axialkraft gegen beide.', warm(o, 'druck')],
    ['Folge: <b>Die Lager verspannen sich und werden heiss.</b> Mehr Reibung gibt noch mehr Wärme, und die Welle drückt noch stärker.', warm(o, 'druck')],
    ['Richtig ist ein Festlager und ein Loslager. Das Loslager gibt nach.', warm({ dl: 'Δl' })],
    ['«Nicht messbar» stimmt nicht: 1 m Stahl wird bei 50 °C mehr Wärme rund 0,6 mm länger. Ein Wälzlager hat viel weniger Luft.', mitZeilen(warm({ dl: 'Δl' }), ['0,012 mm · 50 = 0,6 mm pro Meter'])],
  ]); },
  w26: () => { const b: Bild = () => MW.axialFest(), pf = (...x: [number, number][]) => dazu(b, (s) => x.forEach(([x1, x2]) => line(s, x1, 126, x2, 126, { stroke: C.F, 'stroke-width': 4, 'marker-end': `url(#${s.getAttribute('data-mid')}F)` }))); return E([
    ['Schraffierte Teile sind geschnitten. Eine volle Welle schneidet man längs nicht, sie bleibt ohne Schraffur. So siehst du, was zur Welle gehört.', b],
    ['a) Teil 1 ist nicht schraffiert. Es ist ein dickerer Absatz aus demselben Stück wie die Welle: die <b>Wellenschulter</b>.', nr(feld(b, [136, 114, 26, 112]), 1)],
    ['b) Teil 2 ist schraffiert, also ein eigenes Teil. Das Rohr steckt auf der Welle und hält Abstand: die <b>Distanzhülse</b>.', nr(feld(b, [250, 118, 124, 18], [250, 204, 124, 18]), 2)],
    ['c) Die Mutter drückt nach links. Verfolge, welche Teile sich berühren: zuerst der Innenring vom Lager.', nr(pf([434, 398]), 3)],
    ['Der Innenring drückt auf die Hülse, die Hülse auf die Radnabe. Kraftweg: <b>Innenring, Hülse, Radnabe</b>. Die Schulter hält dagegen.', pf([434, 398], [372, 262], [246, 164])],
    ['Über den Aussenring geht die Kraft nicht. Er sitzt im stehenden Gehäuse, die Mutter dreht mit der Welle.', feld(b, [340, 34, 112, 60])],
    ['Auch die Passfeder 4 hält das Rad nicht axial. Sie überträgt nur das Drehmoment.', nr(b, 4)],
  ]); },
  w33: (p) => { const b: Bild = () => gelenk(), buchse = strich(b, [238, 128, 402, 128], [238, 172, 402, 172]), bock = strich(b, [150, 128, 230, 128], [150, 172, 230, 172], [410, 128, 490, 128], [410, 172, 490, 172]); return E([
    ['Gefressen heisst: Zwei Teile haben sich beim Drehen gegenseitig festgerieben. Suche alle Stellen, wo etwas drehen kann.', b],
    ['Die Buchse 3 besteht aus Lagerwerkstoff. Sie sitzt fest im Gelenkstück 4. Nur ihre Innenfläche ist zum Gleiten gemacht.', nr(buchse, 3)],
    ['a) Drehen soll sich das Gelenk nur <b>zwischen Bolzen und Buchse</b>.', nr(buchse, 2, 3)],
    ['Im Lagerbock hat der Bolzen aber Spiel. Er dreht dort mit, ohne Buchse. Genau dort hat er gefressen.', nr(bock, 1, 2)],
    ['b) Er muss im Lagerbock festsitzen: <b>Bolzen mit Übermass im Lagerbock</b>. Mehr Spiel wäre falsch, dann dreht er dort noch leichter.', nr(bock, 1, 2)],
    ['c) Jetzt steht der Bolzen still und trägt nur. Er leitet kein Drehmoment weiter. Er ist <b>eine kleine feststehende Achse</b>.', baum({ weg: 'fest' })],
    p.w ? ['d) <b>Richtig.</b> Ob gepresst oder geklemmt, ist egal. Wichtig ist, dass der Bolzen im Lagerbock stillsteht.', nr(bock, 1, 2)]
      : ['d) <b>Falsch.</b> Eine lange Welle biegt sich zwischen zwei Lagern stark durch und schwingt. Weitere Lager dazwischen stützen sie.', dazuWort(biegung(), [180, 84, 'biegt durch'])],
  ]); },
};
