// Bild-Erklärung im Prüfungsstil für das Paket «Gussteil: roh und bearbeitet».
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { l, r } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { gussToleranz } from '../../fertigung/urformen/rechnen';
import * as B from './guss-bilder';
import { ANG_TEXT, FL_NAME, H7, alleMasse, GUSSEISEN, z2, z3, zMin } from './guss';

const { yt, y0, yAng } = B.BOCK;
/** Oranger Rahmen um eine Stelle. */
const rahmen = (b: Bild, ...f: [number, number, number, number][]): Bild => dazu(b, (s) => f.forEach((q) => B.hervor(s, ...q)));
const BER: [number, string][] = [[16, '> 10 … 16'], [25, '> 16 … 25'], [40, '> 25 … 40'], [63, '> 40 … 63'], [100, '> 63 … 100']];
/** Tabellenauszug: Zeilen 10 bis 100 mm, drei Grade ab g. hell = Nennmass und Grad. */
const tab = (g: number, hell: [number, number][] = []): Bild => () => B.tabelle(['Nennmass', ...[0, 1, 2].map((i) => `DCTG ${g + i}`)], BER.map(([n, t]) => [t, ...[0, 1, 2].map((i) => fmt(gussToleranz(n, g + i), 1))]),
  hell.map(([n, q]) => [BER.findIndex(([b]) => n <= b), q - g]));
const m3 = z3;

export const GUSS_SCHRITTE: SchrittMap = {
  mzg1: (p) => {
    const roh = p.z === 'roh', b: Bild = () => B.bock(p.z, { m: B.MUSTER, ohneMasse: true }), voll: Bild = () => B.bock(p.z, { m: B.MUSTER, angaben: true });
    return E([
      ['Du sollst nur am Bild erkennen: Kommt das Teil gerade aus der Giesserei, oder ist es schon bearbeitet?', b],
      [roh ? 'Schau auf die unteren Ecken des Fusses. Sie sind <b>rund</b>. Flüssiges Metall gibt keine scharfen Ecken.' : 'Schau auf die unteren Ecken des Fusses. Sie sind <b>scharf</b>. Hier hat ein Fräser gearbeitet. Oben am Fuss ist noch der Gussradius.', rahmen(b, [156, y0 - 14, 26, 30], [438, y0 - 14, 26, 30])],
      [roh ? 'In der Draufsicht liegt eine schmale Volllinie mit Raute und M: die Teilungsebene der Form. Sie interessiert nur die Giesserei.' : 'Im Fuss sind zwei Schraubenlöcher. Kleine Löcher bohrt die Werkstatt, man giesst sie nicht mit.', roh ? rahmen(b, [118, yt - 28, 44, 42]) : rahmen(b, [180, yt - 24, 44, 48], [396, yt - 24, 44, 48])],
      [`Also: ${r(roh ? 'Rohteil, gegossen' : 'Fertigteil, bearbeitet')}. Merkmal im Bild: ${roh ? 'runde Kanten und Raute mit M' : 'scharfe Kanten und zwei Löcher'}.`, b],
      [roh ? 'Beim Schriftfeld steht darum die Gussnorm <b>ISO 8062-3 DCTG 9</b>. ISO 2768 gilt für spanende Teile.' : 'Beim Schriftfeld steht darum <b>ISO 2768-mK</b>, die Allgemeintoleranz für spanende Teile. ISO 8062-3 gilt für den Guss.', voll],
    ], { falle: 'Runde Kanten gibt es auch am Fertigteil: überall dort, wo es roh bleibt.' });
  },
  mzg2: (p) => {
    const b: Bild = () => B.angabenBild({ marken: p.a });
    return E([
      ['Lies jede Zeile einzeln. Frage dich: Geht es um die Oberfläche, um Masse, um Form und Lage oder um das Modell?', b],
      ...p.a.map((a: B.Angabe, i: number): [string, Bild] => [`Zeile ${i + 1}: <b>${ANG_TEXT[a][0]}</b>. ${ANG_TEXT[a][1]}`, () => B.angabenBild({ marken: p.a, hervor: a })]),
      ['Merke: <b>D</b>CTG = <b>D</b>imension (Mass). <b>G</b>CTG = <b>G</b>eometrie. DS = Bezugssystem. H2 = Güteklasse des Modells, kein Winkel.', () => B.angabenBild()],
    ], { falle: 'Im Normen-Auszug 2022 steht auf S. 532 und 535 «EN 128090». Richtig ist EN 12890, wie auf S. 560.' });
  },
  mzg3: ({ m }) => {
    const a = alleMasse(m), leer: Bild = () => B.vergleich(m);
    return E([
      ['Zwei Blätter, ein Teil. Links roh, rechts bearbeitet. Bei jedem Mass fragst du: Ist es <b>vor</b> oder <b>nach</b> der Bearbeitung?', leer],
      [`Zuerst das Einfachste: ⌀${m.D} H7 hat eine Passung. Passungen gibt es nur am bearbeiteten Teil. ⌀${B.rohD(m)} ist also roh.`, () => B.vergleich(m, { roh: { D: a.roh.D }, fertig: { D: a.fertig.D } })],
      [`Nabenbreite: Aussen ist das Rohteil grösser. ${l(`${B.rohB(m)}`)} ist roh, ${l(`${m.b}`)} ist fertig.`, () => B.vergleich(m, { roh: { D: a.roh.D, b: a.roh.b }, fertig: { D: a.fertig.D, b: a.fertig.b } })],
      [`Achshöhe: Unten am Fuss liegt die Zugabe. ${l(`${B.rohH(m)}`)} ist roh, ${l(`${m.H}`)} ist fertig.`, () => B.vergleich(m, a)],
      [`${l(`${B.FUSS.h + m.zF}`)} ist die Fussdicke roh: ${B.FUSS.h} + ${m.zF} Zugabe. Auf Blatt 2 wäre sie ${B.FUSS.h}. Dieses Mass fehlt in der Liste, der Ort bleibt leer.`, () => B.vergleich(m, { roh: { ...a.roh, h: String(B.FUSS.h + m.zF) }, fertig: a.fertig })],
    ], { test: 'Aussen: roh ist grösser. Bohrung: roh ist kleiner.' });
  },
  mzg4: ({ m }) => {
    const a = alleMasse(m), b: Bild = () => B.vergleich(m, a), k: Bild = () => B.vergleich(m, { ...a, nur: 'fertig', kontur: true });
    return E([
      [gegGes('Masse roh (Blatt 1) und bearbeitet (Blatt 2)', 'Zugabe am Fuss, je Stirnseite und in der Bohrung je Seite'), b],
      ['Zeichne das Rohteil in Gedanken über das Fertigteil. Alles zwischen den Linien wird abgetragen.', k],
      ['a) Achshöhe: Sie reicht von der Achse bis zur Fussfläche. Nur unten wird gefräst, also zählt der ganze Unterschied.', hebe(b, a.roh.H, a.fertig.H)],
      [`${B.rohH(m)} mm − ${m.H} mm = ${r(`${m.zF} mm`)} am Fuss.`, mitZeilen(b, [`${B.rohH(m)} − ${m.H} = ${m.zF} mm`], { resultat: true })],
      [`b) Breite: zwei Stirnseiten, darum halbieren. (${B.rohB(m)} mm − ${m.b} mm) : 2 = ${r(`${m.zN} mm`)} je Stirnseite.`, mitZeilen(hebe(b, a.roh.b, a.fertig.b), [`(${B.rohB(m)} − ${m.b}) : 2 = ${m.zN} mm`], { resultat: true })],
      [`c) Bohrung: Sie wird grösser. (${m.D} mm − ${B.rohD(m)} mm) : 2 = ${r(`${m.zB} mm`)} je Seite.`, mitZeilen(hebe(b, a.roh.D, a.fertig.D), [`(${m.D} − ${B.rohD(m)}) : 2 = ${m.zB} mm`], { resultat: true })],
      [`Kontrolle rückwärts: ${m.H} + ${m.zF} = ${B.rohH(m)}. ${m.b} + 2 · ${m.zN} = ${B.rohB(m)}. ${m.D} − 2 · ${m.zB} = ${B.rohD(m)}. Stimmt mit Blatt 1.`, k],
    ], { falle: 'Bei Breite und Durchmesser den Unterschied halbieren. Bei der Achshöhe nicht.' });
  },
  mzg5: (p) => {
    const TP = p.art === 'TP', q = { art: p.art, d: p.d, ho: 35, hu: 35, w: 2 } as const, b: Bild = () => B.zapfen(q), L = TP ? { o: `⌀${p.d}`, u: `⌀${p.d}` } : { t: `⌀${p.d}` };
    return E([
      ['Der Zapfen ist mit geraden Wänden gezeichnet. Die echte Form steckt in den Zeichen links und rechts an der Linie.', b],
      ['Raute und <b>M</b> auf einer schmalen Volllinie: Hier trennen sich die zwei Formhälften. Das ist die Teilungsebene.', hebe(b, 'M')],
      ['Eine Hälfte geht nach oben weg, die andere nach unten. Der Zapfen muss darum <b>in der Teilungsebene am dicksten</b> sein.', () => B.zapfen(q, { bedeutung: true, ohneMasse: true })],
      [TP ? `<b>TP</b>, P = plus: Die Schräge kommt zum Nennmass dazu. ⌀${p.d} gilt an den Kanten oben und unten.` : `<b>TM</b>, M = minus: Die Schräge geht vom Nennmass weg. ⌀${p.d} gilt in der Teilungsebene.`, hebe(b, `2°${p.art}`)],
      [TP ? `So sieht das Gussteil aus: ⌀${p.d} an den Kanten, in der Mitte dicker. (Schräge übertrieben gezeichnet.)` : `So sieht das Gussteil aus: ⌀${p.d} in der Mitte, an den Kanten dünner. (Schräge übertrieben gezeichnet.)`, () => B.zapfen(q, { bedeutung: true, lbl: L })],
    ], { test: 'TP = plus, Nennmass an der Kante. TM = minus, Nennmass in der Teilungsebene.' });
  },
  mzg6: (p) => {
    const TP = p.art === 'TP', D = B.zapfenD(p), T = z2(D.t), o = z2(D.o), u = z2(D.u), b: Bild = () => B.zapfen(p), z = (lbl: { o?: string; t?: string; u?: string }): Bild => () => B.zapfen(p, { bedeutung: true, lbl });
    const tan = fmt(Math.tan((p.w * Math.PI) / 180), 5), d = `⌀${p.d}`;
    return E([
      [gegGes(`${l(d)}, oben ${l(`${p.ho} mm`)}, unten ${l(`${p.hu} mm`)}, Formschräge ${p.w}°${p.art}`, TP ? '⌀ in der Teilungsebene, ⌀ an der unteren Kante' : '⌀ an der oberen Kante, ⌀ an der unteren Kante'), b],
      [TP ? `TP: ${d} gilt an der <b>oberen Kante</b>. Bis zur Teilungsebene kommt die Schräge dazu.` : `TM: ${d} gilt in der <b>Teilungsebene</b>. Nach oben und unten geht die Schräge weg.`, z(TP ? { o: d, t: '?', u: '?' } : { o: '?', t: d, u: '?' })],
      [`Auf jeder Seite liegt ein schmales Dreieck: Höhe h, Winkel ${p.w}°. Seine kurze Seite ist h · tan ${p.w}°. Links und rechts, also zweimal. tan ${p.w}° = ${tan}.`, mitZeilen(z(TP ? { o: d, t: '?', u: '?' } : { o: '?', t: d, u: '?' }), [`Änderung am ⌀: 2 · h · tan ${p.w}°`])],
      [TP ? `a) ${p.d} mm + 2 · ${p.ho} mm · tan ${p.w}° = ${r(`${T} mm`)}` : `a) ${p.d} mm − 2 · ${p.ho} mm · tan ${p.w}° = ${r(`${o} mm`)}`, mitZeilen(z(TP ? { o: d, t: `⌀${T}`, u: '?' } : { o: `⌀${o}`, t: d, u: '?' }), [TP ? `${p.d} + 2 · ${p.ho} · tan ${p.w}° = ${T} mm` : `${p.d} − 2 · ${p.ho} · tan ${p.w}° = ${o} mm`], { resultat: true })],
      [`b) Unten geht es von der Teilungsebene aus wieder zurück: ${T} mm − 2 · ${p.hu} mm · tan ${p.w}° = ${r(`${u} mm`)}`, mitZeilen(z({ o: TP ? d : `⌀${o}`, t: TP ? `⌀${T}` : d, u: `⌀${u}` }), [`${T} − 2 · ${p.hu} · tan ${p.w}° = ${u} mm`], { resultat: true })],
      [`Kontrolle: Die ${p.ho > p.hu ? 'obere' : 'untere'} Hälfte ist höher. Darum ist ihre Kante dünner: ${p.ho > p.hu ? `${o} < ${u}` : `${u} < ${o}`}. Stimmt.`, z({ o: TP ? d : `⌀${o}`, t: TP ? `⌀${T}` : d, u: `⌀${u}` })],
    ], { falle: 'Am Durchmesser zählt die Schräge zweimal.' });
  },
  mzg7: ({ m, g }) => {
    const R = B.rohH(m), h = B.FUSS.h + m.zF, T = gussToleranz(R, g), Tw = gussToleranz(h, g + 1), b: Bild = () => B.bock('roh', { m, angaben: true, grad: g });
    return E([
      [gegGes(`Achshöhe ${l(`${R} mm`)}, Fussdicke ${l(`${h} mm`)}, DCTG ${g}`, 'T der Achshöhe, Höchstmass, T der Fussdicke'), b],
      ['Die Masse haben keine eigene Toleranz. Also gilt die Zeile unter «Allgemeintoleranzen» beim Schriftfeld.', rahmen(hebe(b, String(R), `ISO 8062-3 DCTG ${g}`), [310, yAng + 68, 200, 28])],
      [`a) Zeile: ${R} mm. Spalte: DCTG ${g}. ${r(`T = ${fmt(T, 1)} mm`)}.`, tab(g, [[R, g]])],
      [`b) Symmetrisch: je die Hälfte nach oben und unten. ${R} mm + ${fmt(T, 1)} mm : 2 = ${r(`${fmt(R + T / 2, 2)} mm`)}.`, mitZeilen(tab(g, [[R, g]]), [`${R} + ${fmt(T, 1)} : 2 = ${fmt(R + T / 2, 2)} mm`], { resultat: true })],
      [`c) Der Fuss ist eine Wand. Für Wanddicken gilt ein Grad höher: DCTG ${g + 1}. Dünne Wände sind schwieriger genau zu giessen.`, hebe(b, String(h))],
      [`Zeile: ${h} mm. Spalte: DCTG ${g + 1}. ${r(`T = ${fmt(Tw, 1)} mm`)}.`, tab(g, [[h, g + 1]])],
      [`Kontrolle: Spanend mit ISO 2768-m hätte ${R} mm nur ±0,3 mm. Beim Guss sind es ±${fmt(T / 2, 2)} mm. Darum braucht es eine Zugabe.`, tab(g, [[R, g], [h, g + 1]])],
    ], { falle: 'Der Tabellenwert T ist die ganze Toleranz, nicht ±T.' });
  },
  mzg8: () => {
    const f: Bild = () => B.bock('roh', { m: B.MUSTER, angaben: true, falsch: true }), ok: Bild = () => B.bock('roh', { m: B.MUSTER, angaben: true }), y = yAng + 45;
    return E([
      ['Lies das Blatt wie ein Giesser. Frage bei jeder Angabe: Kann die Giesserei das liefern, und stimmt die Norm?', f],
      ['<b>⌀30 H7</b>: H7 heisst 0,021 mm Toleranz. DCTG 9 erlaubt bei 30 mm ganze 1,8 mm. Die Passung gehört auf das Blatt «bearbeitet».', rahmen(f, [434, 58, 72, 30])],
      ['<b>EN 128090</b>: Das sind sechs Ziffern. Die Norm für Modelle in der Giesserei heisst EN 12890.', rahmen(f, [42, y + 87, 226, 28])],
      ['<b>ISO 2768-mK</b> gilt für spanende Teile. Beim Guss steht ISO 8062-3 mit DCTG für Längenmasse.', rahmen(f, [312, y + 23, 112, 28])],
      ['So ist das Blatt richtig. Bezüge, Raute mit M, 2°TP und die Radien waren von Anfang an in Ordnung.', ok],
    ], { falle: 'Auch gedruckte Musterblätter haben Fehler: «EN 128090» steht im Normen-Auszug 2022 auf S. 532 und 535.' });
  },
  mzg9: (p) => {
    const b: Bild = () => B.bock('fertig', { m: B.MUSTER, nurRa: true, angaben: true, flaechen: p.f }), nur = (x: B.Flaeche[]): Bild => () => B.bock('fertig', { m: B.MUSTER, nurRa: true, angaben: true, flaechen: x });
    const roh = p.f.map((f: B.Flaeche, i: number) => [f, i + 1] as const).filter(([f]: readonly [B.Flaeche, number]) => ['fussoben', 'mantel', 'fussseite'].includes(f)), be = p.f.map((f: B.Flaeche, i: number) => [f, i + 1] as const).filter(([f]: readonly [B.Flaeche, number]) => !['fussoben', 'mantel', 'fussseite'].includes(f));
    const text = (a: (readonly [B.Flaeche, number])[]) => a.map(([f, i]) => `${i} (${FL_NAME[f]})`).join(' und ');
    return E([
      ['Suche zuerst die Regel für alle Flächen. Sie steht beim Schriftfeld, nicht in der Ansicht.', nur([])],
      ['Das Symbol mit <b>Kreis</b> heisst: nicht abtragen, die Fläche bleibt roh. (√) heisst: ausser dort, wo in der Ansicht ein eigenes Symbol steht.', rahmen(nur([]), [344, yt + 200, 104, 56])],
      [`Ein eigenes Symbol mit Ra-Wert haben ${text(be)}. Diese Flächen werden bearbeitet.`, b],
      [`Kein eigenes Symbol haben ${text(roh)}. Sie bleiben ${r('roh')}.`, rahmen(b, [344, yt + 200, 104, 56])],
      ['Bearbeitet wird nur, wo etwas anliegt oder hineinpasst. Freie Flächen brauchen keine Genauigkeit. Das spart Zeit.', nur(p.f)],
    ]);
  },
  mzg10: () => {
    const b: Bild = () => B.bock('fertig', { m: B.MUSTER }), roh: Bild = () => B.bock('roh', { m: B.MUSTER, angaben: true });
    return E([
      ['Schau bei jedem Bezug, <b>wo genau</b> das schwarze Dreieck sitzt: an einer Fläche oder an einer Masslinie?', b],
      ['A sitzt an der Verlängerung der Fusskante. Dort steht Ra 3,2 mit Querstrich: Die Fläche ist gefräst. Auf ihr steht der Lagerbock.', rahmen(b, [134, y0 - 2, 34, 62])],
      ['B sitzt genau an der Masslinie (120). Dann ist nicht die Fläche gemeint, sondern die <b>Mittelebene</b> der Fusslänge. C an (60) ist gleich gebaut.', rahmen(b, [452, y0 + 62, 60, 32])],
      ['(120) und (60) sind gegossen. Die Bohrung wird danach ausgerichtet. So sitzt sie mittig in der Nabe, und die Wand ist überall etwa gleich dick.', rahmen(b, [436, 82, 146, 36])],
      ['Auf dem Rohteil-Blatt sind A, B und C gegossene Flächen. Allgemeine Lagetoleranzen (GCTG) brauchen Bezüge. Darum steht dort «ISO 8062-3 DS A|B|C».', rahmen(roh, [312, yAng + 132, 206, 34])],
    ], { falle: 'Dreieck an der Masslinie = Mitte. Dreieck daneben = Fläche.' });
  },
  mzg11: ({ h }) => {
    const L = h.R + h.r + h.a, t = fmt(h.t, 1), b = (x?: 'uf' | 'kreis' | 'ebene' | 'wert'): Bild => () => B.kipphebel(h, { hervor: x }), gr = fmt(L + h.t, 1), kl = fmt(L - h.t, 1);
    return E([
      [gegGes(`${l(`R${h.R}`)}, ${l(`R${h.r}`)}, Abstand ${l(`${h.a} mm`)}, Flächenprofil ${t} mm`, 'Bedeutung von UF, Kreis und ∥A, grösste und kleinste Gesamtlänge'), b()],
      ['a) <b>UF</b> = vereinigtes Geometrieelement. Die zwei runden und die zwei geraden Flächen zählen als eine einzige.', b('uf')],
      ['b) Der <b>Kreis am Knick</b> heisst ringsum: Die Toleranz läuft um das ganze Teil.', b('kreis')],
      ['c) <b>∥A</b> hinter dem Rahmen: Man betrachtet die Kontur in Ebenen parallel zur Auflage A. Es ist keine Parallelitätstoleranz.', b('ebene')],
      [`Die Zone ist ein Band, ${t} mm breit: ${fmt(h.t / 2, 1)} mm nach aussen und ${fmt(h.t / 2, 1)} mm nach innen. (Übertrieben gezeichnet.)`, () => B.kipphebel(h, { zone: true })],
      [`Genaue Gesamtlänge: ${h.R} + ${h.a} + ${h.r} = ${l(`${L} mm`)}.`, mitZeilen(() => B.kipphebel(h, { zone: true }), [`L = ${h.R} + ${h.a} + ${h.r} = ${L} mm`])],
      [`d) Links und rechts je ${fmt(h.t / 2, 1)} mm dazu: ${L} mm + ${t} mm = ${r(`${gr} mm`)}.<br>e) Links und rechts je ${fmt(h.t / 2, 1)} mm weg: ${L} mm − ${t} mm = ${r(`${kl} mm`)}.`, () => B.kipphebel(h, { zone: true, laenge: `${kl} … ${gr}` })],
    ]);
  },
  mzg12: (p) => {
    const ist = z3(p.d + p.e / 1000), T = H7[p.d], b: Bild = () => B.deckel(p), i: Bild = () => B.deckel(p, { ist: `Ist: ⌀${ist}` }), zo: Bild = () => B.deckel(p, { ist: `Ist: ⌀${ist}`, zone: true });
    return E([
      [gegGes(`2 Löcher ⌀${p.d} H7 (+${T} µm / 0), Position ⌀0 Ⓜ, Istmass ${l(`⌀${ist}`)}`, 'Positionstoleranz beim kleinsten, beim gemessenen und beim grössten Loch'), i],
      ['Ⓜ = Maximum-Material-Bedingung. Beim Loch ist am meisten Material da, wenn es am <b>kleinsten</b> ist.', rahmen(b, [347, 23, 60, 34])],
      [`a) Kleinstes Loch ⌀${p.d},000: Dafür gilt der Wert im Rahmen, also 0 mm. Die Lage muss genau stimmen.`, mitZeilen(b, [`⌀${p.d},000: t = 0 mm`], { resultat: true })],
      [`b) Das gemessene Loch ist grösser. Der Unterschied kommt als Zusatz dazu: ${ist} mm − ${p.d} mm = ${r(`${p.e} µm`)}.`, mitZeilen(i, [`${ist} − ${p.d},000 = ${m3(p.e / 1000)} mm = ${p.e} µm`], { resultat: true })],
      [`c) Die Zone ist ein Kreis ⌀${p.e} µm. Vom genauen Ort aus zählt der Radius: ${p.e} µm : 2 = ${r(`${fmt(p.e / 2)} µm`)}.`, mitZeilen(zo, [`${p.e} µm : 2 = ${fmt(p.e / 2)} µm`], { resultat: true })],
      [`d) Das grösste Loch hat +${T} µm. Dann ist die Positionstoleranz ${r(`${T} µm`)}.`, mitZeilen(zo, [`⌀${m3(p.d + T / 1000)}: t = ${T} µm`], { resultat: true })],
      ['e) Kleines Loch: genaue Lage. Grosses Loch: mehr Spielraum. Der Stift h8 ist nie dicker als das Nennmass. Er passt immer, und die Werkstatt darf ganz H7 nutzen.', zo],
    ], { falle: 'Die Null heisst nicht «keine Toleranz nötig». Sie heisst: beim kleinsten Loch keine Abweichung.' });
  },
  mzg13: ({ m, g, w }) => {
    const R = B.rohB(m), T = gussToleranz(R, g), b: Bild = () => B.bock('fertig', { m }), H = B.rohH(m), D = B.rohD(m), z = fmt(zMin(R, T, m.b), 2), M = fmt(R - T / 2, 2), a = alleMasse(m);
    const roh = (x: Partial<Record<'H' | 'D' | 'b' | 'h', string>>): Bild => () => B.bock('roh', { m, t: { H: '?', D: '?', b: '?', h: '?', ...x } });
    return E([
      [gegGes(`Fertigmasse ${l(`${m.H}`)}, ${l(`${m.b}`)}, ${l(`⌀${m.D}`)}, Zugaben ${m.zF}, ${m.zN}, ${m.zB} mm, DCTG ${g}`, 'Rohmasse, Gusstoleranz, kleinste Zugabe, Werkstoff'), b],
      [`a) Achshöhe: nur die Fussfläche wird bearbeitet. ${m.H} + ${m.zF} = ${r(`${H} mm`)}.`, roh({ H: String(H) })],
      [`b) Nabenbreite: zwei Stirnseiten. ${m.b} + 2 · ${m.zN} = ${r(`${R} mm`)}.`, roh({ H: String(H), b: String(R) })],
      [`c) Bohrung: roh kleiner, damit Werkstoff zum Ausdrehen da ist. ${m.D} − 2 · ${m.zB} = ${r(`${D} mm`)}.`, roh({ H: String(H), b: String(R), D: `⌀${D}` })],
      [`d) Tabelle Gusstoleranzen: Zeile ${R} mm, Spalte DCTG ${g}. ${r(`T = ${fmt(T, 1)} mm`)}.`, tab(g, [[R, g]])],
      [`e) Schlechtester Fall: Die Nabe ist so schmal wie erlaubt. ${R} − ${fmt(T, 1)} : 2 = ${M} mm.`, mitZeilen(() => B.vergleich(m, a), [`Mindestmass: ${R} − ${fmt(T, 1)} : 2 = ${M} mm`])],
      [`Davon das Fertigmass weg, auf zwei Seiten verteilt: (${M} − ${m.b}) : 2 = ${r(`${z} mm`)} je Stirnseite.`, mitZeilen(() => B.vergleich(m, a), [`(${M} − ${m.b}) : 2 = ${z} mm`], { resultat: true })],
      [`Kontrolle: ${z} mm ist grösser als 0. Der Fräser findet überall Werkstoff.<br>f) ${GUSSEISEN[w as keyof typeof GUSSEISEN]}`, () => B.bock('roh', { m, angaben: true, grad: g })],
    ], { falle: 'Eine Bohrung ist roh kleiner. Dort zählt die Zugabe minus.' });
  },
  mzg14: ({ m }) => {
    const b: Bild = () => B.bock('fertig', { m, rohkontur: true, angaben: true }), h = B.FUSS.h + m.zF, o = H7[m.D] / 1000, Go = m3(m.D + o);
    return E([
      [gegGes('Zeichnung «Lagerbock bearbeitet»', 'Linie unter dem Fuss, Rohdicke, Höchstmass, Lage der Achse, Klammermasse, Lochabstand'), b],
      [`a) Unter dem Fuss läuft eine Strich-Zweipunktlinie. Daneben steht (${m.zF}). Das ist die <b>Kontur des Rohteils</b> mit der Zugabe.`, rahmen(b, [160, y0 - 5, 376, 22])],
      [`b) Vor dem Fräsen war der Fuss dicker: ${B.FUSS.h} + ${m.zF} = ${r(`${h} mm`)}.`, mitZeilen(hebe(b, String(B.FUSS.h), `(${m.zF})`), [`${B.FUSS.h} + ${m.zF} = ${h} mm`], { resultat: true })],
      [`c) H7 bei ⌀${m.D}: +${m3(o)} / 0. Höchstmass: ${m.D} + ${m3(o)} = ${r(`${Go} mm`)}.`, mitZeilen(hebe(b, `⌀${m.D} H7`), [`${m.D} + ${m3(o)} = ${Go} mm`], { resultat: true })],
      ['d) Position ⌀0,1: Die Zone ist ein Zylinder mit ⌀0,1 mm um den genauen Ort. Die Achse darf um den Radius weg: 0,1 mm : 2 = 0,05 mm.', mitZeilen(rahmen(b, [436, 82, 146, 36]), ['0,1 : 2 = 0,05 mm'], { resultat: true })],
      ['e) (120) und (60) sind Hilfsmasse. Diese Flächen sind gegossen. Ihr Mass mit Toleranz steht auf dem Rohteil-Blatt.', hebe(b, '(120)', '(60)')],
      [`f) Die Löcher liegen symmetrisch zur Mittelebene B: ${B.FUSS.a} : 2 = ${r(`${B.FUSS.a / 2} mm`)}. Kontrolle: Bis zur Fusskante sind es 60 mm, es bleiben 15 mm Rand.`, mitZeilen(hebe(b, '90'), [`${B.FUSS.a} : 2 = ${B.FUSS.a / 2} mm`], { resultat: true })],
    ]);
  },
};
