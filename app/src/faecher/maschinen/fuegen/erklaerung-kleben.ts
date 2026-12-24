// Bild-Erklärung Karte «Kleben»: fg36–fg45, fg54.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el } from '../../../core/draw/svg';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { SCHRITT, FOLGE, kennziffern } from './probetest';
import { KLEBER, R1, abbinden, bild, box, bruchlast, feld, haftung, klebTab, nietKleb, pf, richtig, ring, spannungLaengs, t, tab, tm } from './erklaerung-bilder';

const kleb = (o: { F?: string; l?: string; b?: string; s?: string; schaelen?: boolean } = {}): Bild => () => B.ueberlapp({ art: 'kleben', ...o });
/** Kurze und lange Überlappung nebeneinander. */
const ueberlappung = (kurz: boolean): Bild => bild(170, 'Überlappung im Verhältnis zur Blechdicke', (s) => {
  const L = kurz ? 24 : 160, x = 320 - L / 2;
  box(s, 60, 90, x + L - 60, 16); box(s, x, 68, 580 - x, 16, '#e3e7ec'); s.append(el('rect', { x, y: 84, width: L, height: 6, fill: KLEBER, stroke: C.INK, 'stroke-width': 1 }));
  tm(s, 320, 46, kurz ? 'Überlappung 1,5 · s: zu wenig Fläche' : 'Überlappung 10 · s: genug Fläche'); t(s, 60, 134, 's = Blechdicke', { fill: C.L });
});
const F39: { an: string; tab: Bild; ant: Bild; nein: string }[] = [
  { an: 'Das entscheidende Wort ist «Sekunden» bei 20 °C. Such also in der Spalte Zeit den kleinsten Wert bei Raumtemperatur.', tab: klebTab(['Cyanacrylat', 'Epoxidharz', 'Polyurethan', 'Phenolharz'], [], [[0, 1], [1, 1], [2, 1], [3, 1]]), ant: klebTab(['Cyanacrylat', 'Epoxidharz', 'Polyurethan', 'Phenolharz'], [0]), nein: 'Phenolharz härtet auch in 60 s. Dafür braucht es aber 120 bis 200 °C. Das geht nicht bei Raumtemperatur.' },
  { an: 'Zwei Forderungen zugleich: elastisch und bis 110 °C. Streiche zuerst alles, was kaum elastisch ist. Dann prüfst du die Temperatur.', tab: klebTab(['Polychloropren', 'Polyurethan', 'Schmelzklebstoff', 'Epoxidharz'], [], [[0, 4], [1, 4], [2, 4], [0, 2], [1, 2], [2, 2]]), ant: klebTab(['Polychloropren', 'Polyurethan', 'Schmelzklebstoff', 'Epoxidharz'], [0]), nein: 'Polyurethan ist auch elastisch und sogar fester. Es hält aber nur bis 40 °C.' },
  { an: 'Zwei Zahlen sind gegeben: 60 N/mm² und 170 °C. Such in beiden Spalten nach einem Klebstoff, der beides schafft.', tab: klebTab(['Polyesterharz', 'Epoxidharz', 'Phenolharz', 'Cyanacrylat'], [], [[0, 3], [0, 2]]), ant: klebTab(['Polyesterharz', 'Epoxidharz', 'Phenolharz', 'Cyanacrylat'], [0]), nein: 'Epoxidharz kennt man als starken Kleber. Es schafft aber höchstens 35 N/mm² und 150 °C.' },
  { an: 'Das entscheidende Wort ist «Erkalten». Der Kleber war also heiss und flüssig. Er wird fest, ohne dass etwas chemisch reagiert.', tab: abbinden('erstarren'), ant: abbinden('erstarren', true), nein: 'Cyanacrylat härtet durch eine chemische Reaktion. Es wird nicht heiss aufgetragen und hält bis 120 °C.' },
  { an: 'Das entscheidende Wort ist «Luftabschluss». Im Gewinde kommt keine Luft an den Kleber. Genau dort soll er fest werden.', tab: tab([6, 250, 634], ['Klebstoff', 'wird fest durch'], [['Anaerober Kleber', 'fehlende Luft'], ['Cyanacrylat', 'Feuchte in der Luft'], ['Schmelzklebstoff', 'Abkühlen'], ['Epoxidharz', 'Härter (2 Teile)']]), ant: tab([6, 250, 634], ['Klebstoff', 'wird fest durch'], [['Anaerober Kleber', 'fehlende Luft'], ['Cyanacrylat', 'Feuchte in der Luft'], ['Schmelzklebstoff', 'Abkühlen'], ['Epoxidharz', 'Härter (2 Teile)']], [0]), nein: 'Cyanacrylat ist auch schnell. Es braucht aber die Feuchte aus der Luft. Im dichten Gewinde fehlt sie. «An-aerob» heisst übersetzt: ohne Luft.' },
];
const F40: { muster: string; pruefen: string; recht: string; bild: Bild; gut: Bild }[] = [
  { muster: 'dicker', pruefen: 'Der Klebstoff selbst ist weniger fest als Stahl. In einer dicken Schicht muss er sich selbst zusammenhalten. Das kann er schlecht.', recht: 'Richtig ist: Die Schicht soll nur 0,1 bis 0,3 mm dick sein. 2 mm wären rund zehnmal zu viel.', bild: haftung('k', true), gut: haftung('k') },
  { muster: 'polieren', pruefen: 'Der Klebstoff hält sich an der Oberfläche fest. Auf einer rauen Fläche findet er mehr Halt als auf einer glatten.', recht: 'Richtig ist: Die Flächen leicht aufrauen, z. B. schleifen. Danach entfetten und trocknen.', bild: haftung('a'), gut: haftung('a') },
  { muster: 'Schälbeanspruchung', pruefen: 'Beim Schälen zieht die ganze Kraft an einer schmalen Linie am Rand. Wie bei einem Klebeband reisst es dort auf und läuft weiter.', recht: 'Richtig ist: Schälen vermeiden, Abscherung ist gut. Dort trägt die ganze Fläche mit.', bild: ring(kleb({ schaelen: true }), 336, 122, 30), gut: kleb() },
  { muster: '1- bis 2-mal', pruefen: 'Die Überlappung bestimmt die Klebefläche. Bei 1- bis 2-mal der Blechdicke bleibt fast keine Fläche übrig.', recht: 'Richtig ist: Etwa 5- bis 20-mal die Blechdicke. Bei 2 mm Blech sind das 10 bis 40 mm.', bild: ueberlappung(true), gut: ueberlappung(false) },
];
const W40: [string, string, Bild][] = [
  ['trocken', 'Wasser, Staub und Fett liegen sonst zwischen Klebstoff und Metall.', haftung('a')],
  ['0,1 mm', 'Eine dünne Schicht hält besser zusammen.', haftung('k')],
  ['Aushärtung', 'Verschiebt sich das Teil, reissen die ersten Verbindungen wieder.', kleb()],
  ['5- bis 20', 'So gibt es genug Klebefläche.', ueberlappung(false)],
  ['Abscherung', 'Dann trägt die ganze Fläche, nicht nur der Rand.', kleb()],
];
const F42 = [
  { a: 'verdunsten', s1: 'Zwei Hinweise: beide Flächen bestreichen, und dann ablüften. Beim Ablüften verdunstet das Lösungsmittel.', s2: 'Erst danach drückst du fest zu. Die zwei trockenen Schichten verbinden sich sofort. Der Kontakt macht die Klebung.', nein: 'Beim Lösungsmittelkleber verdunstet auch etwas. Dort bestreichst du aber nur eine Seite und kannst noch schieben.' },
  { a: 'verdunsten', s1: 'Zwei Hinweise: nur eine Seite bestreichen, und du kannst noch schieben. Der Kleber ist also beim Fügen noch nass.', s2: 'Das Lösungsmittel verdunstet erst nach dem Zusammendrücken. Zurück bleibt der feste Kunststoff.', nein: 'Beim Kontaktkleber bestreichst du beide Seiten und wartest. Nach dem Zudrücken kannst du nichts mehr schieben.' },
  { a: 'erstarren', s1: 'Der Hinweis ist die Klebepistole. Sie macht den Klebstift heiss und flüssig.', s2: 'Der Thermoplast kühlt ab und wird wieder fest. Machst du ihn heiss, wird er wieder weich.', nein: 'Verdunsten muss hier nichts. Der Stift enthält kein Lösungsmittel. Darum ist es kein Lösungsmittelkleber.' },
  { a: 'vernetzen', s1: 'Der Hinweis sind zwei Teile: Binder und Härter. Einzeln bleiben sie weich.', s2: 'Nach dem Mischen reagieren sie. Der Härter verbindet die Ketten zu einem Netz. Das lässt sich nicht mehr schmelzen.', nein: 'Beim Lösungsmittelkleber verdunstet etwas. Hier bleibt alles drin und wird ein neuer Stoff.' },
] as const;
const stufen = (g: number[] = []): Bild => tab([6, 210, 634], ['Stufe', 'Was macht man?'], [['Vorbereitung', 'sauber und passend machen'], ['Vorbehandlung', 'aufrauen oder beizen'], ['Nachbehandlung', 'Primer auftragen']], g);
const F43: [number, string, string][] = [
  [0, 'Lack, Zunder und Rost sind Schmutz auf dem Metall. Du legst nur die saubere Fläche frei.', 'Zur Vorbehandlung gehört erst, was die saubere Fläche selbst verändert.'],
  [0, 'Fett ist Schmutz. Das Lösungsmittel wäscht ihn weg. Das Metall selbst bleibt gleich.', 'Zur Vorbehandlung gehört erst, was die saubere Fläche selbst verändert.'],
  [0, 'Ein Grat hält die Teile auseinander. Ohne Grat liegen sie gut aufeinander. Du machst sie also passend.', 'Zur Vorbehandlung gehört das Aufrauen. Entgraten macht die Fläche nicht rauer.'],
  [1, 'Schleifen, Bürsten und Strahlen verändern die Oberfläche selbst. Sie wird rau und grösser.', 'Zur Vorbereitung gehört nur das Reinigen und Anpassen. Das kommt vorher.'],
  [1, 'Die Säure greift das Metall leicht an. Sie verändert die Oberfläche chemisch.', 'Zur Vorbereitung gehört nur das Reinigen und Anpassen. Beizen geht weiter: Es ändert die Fläche.'],
  [2, 'Der Primer kommt auf die fertig behandelte Fläche. Er schützt sie, bis der Klebstoff kommt.', 'Vorbehandeln heisst aufrauen oder beizen. Der Primer trägt etwas auf und kommt danach.'],
];
const sandwich: Bild = bild(200, 'Sandwich-Platte', (s) => {
  box(s, 80, 40, 420, 12); box(s, 80, 132, 420, 12); for (let i = 0; i < 14; i++) s.append(el('path', { d: `M${80 + i * 30},58 V126 M${80 + i * 30},92 h15 V58 M${95 + i * 30},92 V126`, stroke: C.GRAU, 'stroke-width': 1.6, fill: 'none' }));
  for (const y of [52, 126]) s.append(el('rect', { x: 80, y, width: 420, height: 6, fill: KLEBER, stroke: C.INK, 'stroke-width': 0.8 }));
  t(s, 508, 54, 'Deckblech'); t(s, 508, 98, 'Waben'); t(s, 80, 176, 'gelb: Klebstoff');
});

export const KLEBEN: SchrittMap = {
  fg36: (p) => {
    const A = p.b * p.l, FB = p.tB * A, b = kleb({ l: `${p.l}`, b: `${p.b}` }), bF = (x: string) => kleb({ l: `${p.l}`, b: `${p.b}`, F: x });
    return E([
      [gegGes(`${l(`b = ${p.b} mm`)}; ${l(`l<sub>ü</sub> = ${p.l} mm`)}; τ_B = ${p.tB} N/mm²; ν = ${fmt(p.nu)}`, `${f('F_B')} und ${f('F_zul')} in N`), b],
      ['Die Kräfte ziehen längs. Die gelbe Schicht wird abgeschert. τ_B sagt, wie viele Newton jeder mm² bis zum Bruch erträgt.', hebe(b, 'F')],
      [`Zuerst die Klebefläche: ${eq(`A = ${p.b} mm · ${p.l} mm = ${fmt(A)} mm²`)}`, mitZeilen(hebe(b, `${p.l}`, `${p.b}`), [`A = ${p.b} · ${p.l} = ${fmt(A)} mm²`])],
      [`a) Festigkeit mal Fläche: ${eq(`${f('F_B')} = ${p.tB} N/mm² · ${fmt(A)} mm² = ${f(`${fmt(FB)} N`)}`)}. Bei dieser Kraft bricht die Klebung.`, mitZeilen(bF('F_B'), [`F_B = ${p.tB} · ${fmt(A)} = ${fmt(FB)} N`], R1)],
      ['b) So nahe an den Bruch darfst du nicht gehen. Die Sicherheit ν macht die erlaubte Kraft kleiner. Also teilen, nicht malnehmen.', bF('F_zul')],
      [`${eq(`${f('F_zul')} = ${fmt(FB)} N : ${fmt(p.nu)} = ${f(`${fmt(FB / p.nu)} N`)}`)}`, mitZeilen(bF('F_zul'), [`F_zul = ${fmt(FB)} : ${fmt(p.nu)} = ${fmt(FB / p.nu)} N`], R1)],
      [`Kontrolle: Bei ${fmt(FB / p.nu)} N ist die Spannung ${fmt(p.tB / p.nu, 2)} N/mm². Das ist ${fmt(p.nu)}-mal kleiner als ${p.tB} N/mm². Passt zur Sicherheit.`, bF('F_zul')],
    ]);
  },
  fg37: (p) => {
    const Fn = p.F * p.nu, lu = Fn / (p.tB * p.b), lo = 5 * p.s, hi = 20 * p.s, b = (x = 'l_ü = ?') => kleb({ F: `${fmt(p.F)} N`, l: x, b: `${p.b}`, s: fmt(p.s) });
    const skala: Bild = bild(150, 'Bereich 5 · s bis 20 · s', (s) => {
      const m = Math.max(hi, lu) * 1.12, x = (v: number) => 40 + (v / m) * 560;
      box(s, x(0), 66, x(m) - x(0), 36, '#f3f4f6', { 'stroke-width': 1.4 }); box(s, x(lo), 66, x(hi) - x(lo), 36, '#cfe9d6', { 'stroke-width': 1.4 });
      tm(s, x(lo), 130, fmt(lo)); tm(s, x(hi), 130, `${fmt(hi)} mm`); pf(s, x(lu), 34, x(lu), 64, 'V'); tm(s, Math.max(x(lu), 60), 26, `${fmt(lu)} mm`, { fill: C.V, 'font-weight': 700 });
    });
    return E([
      [gegGes(`${f(`F = ${fmt(p.F)} N`)}; ν = ${p.nu}; τ_B = ${p.tB} N/mm²; ${l(`b = ${p.b} mm`)}; ${l(`s = ${fmt(p.s)} mm`)}`, 'Überlappung l<sub>ü</sub> in mm und Vergleich mit dem Richtwert'), b()],
      [`Die Klebung muss mehr halten als ${fmt(p.F)} N. Mit Sicherheit ${p.nu} rechnest du so, als wäre die Kraft ${p.nu}-mal so gross: ${eq(`${fmt(p.F)} N · ${p.nu} = ${fmt(Fn)} N`)}`, hebe(b(), `${fmt(p.F)} N`)],
      [`Nötige Fläche: ${eq(`A = ${fmt(Fn)} N : ${p.tB} N/mm² = ${fmt(Fn / p.tB, 1)} mm²`)}`, mitZeilen(b(), [`A = ${fmt(Fn)} : ${p.tB} = ${fmt(Fn / p.tB, 1)} mm²`])],
      [`a) Die Breite ist fest. Fläche durch Breite gibt die Überlappung: ${eq(`l<sub>ü</sub> = ${fmt(Fn / p.tB, 1)} mm² : ${p.b} mm = ${fmt(lu)} mm`)}`, mitZeilen(b(fmt(lu)), [`Überlappung = ${fmt(lu)} mm`], R1)],
      [`b) Der Richtwert hängt von der Blechdicke ab: ${eq(`5 · ${fmt(p.s)} mm = ${fmt(lo)} mm`)} und ${eq(`20 · ${fmt(p.s)} mm = ${fmt(hi)} mm`)}`, hebe(b(fmt(lu)), fmt(p.s))],
      [`Trag ${fmt(lu)} mm ein. Antwort: <b>${richtig('fg37', p, 1)}</b>. ${lu < lo ? `Rechnerisch reicht das. Trotzdem nimmst du mindestens ${fmt(lo)} mm.` : lu > hi ? 'Länger bringt wenig. Mach die Klebung lieber breiter.' : 'So bleibt es.'}`, skala],
      [`Kontrolle: ${p.b} mm · ${fmt(lu)} mm · ${p.tB} N/mm² gibt rund ${fmt(Fn)} N. Das ist ${p.nu}-mal ${fmt(p.F)} N.`, b(fmt(lu))],
    ]);
  },
  fg38: (p) => {
    const b = kleb({ schaelen: p.schaelen });
    return E([
      ['Schau die magenta Pfeile an. Zeigen sie längs zur gelben Schicht, oder ziehen sie davon weg?', b],
      p.schaelen ? ['Der Pfeil rechts zieht das Blech nach oben. Nur der Rand der Schicht wird belastet. Der Rest trägt noch nichts.', ring(b, 336, 122, 30)] : ['Beide Pfeile zeigen längs. Das obere Blech will nach rechts, das untere nach links. Die Schicht wird überall gleichzeitig verschoben.', ring(b, 365, 121, 72, 22)],
      [p.schaelen ? 'Du kennst das vom Klebeband: Am Rand angehoben, geht es leicht ab. Der Riss läuft von selbst weiter.' : 'Du kennst das vom Klebeband: Ziehst du längs daran, hält es stark. Die ganze Fläche hilft mit.', b],
      [`Die Beanspruchung ist <b>${richtig('fg38', p)}</b>.`, ring(b, p.schaelen ? 336 : 365, p.schaelen ? 122 : 121, p.schaelen ? 30 : 72, p.schaelen ? 30 : 22)],
      p.schaelen ? ['Abscherung wäre es so wie hier: Die Kräfte liegen in der Ebene der Schicht. Dann trägt die ganze Fläche.', kleb()] : ['Schälen wäre es so wie hier: Die Kraft hebt das Blech am Rand ab. Das muss man vermeiden.', ring(kleb({ schaelen: true }), 336, 122, 30)],
    ]);
  },
  fg39: (p) => {
    const z = F39[p.i];
    return E([
      ['Lies die Anforderung wie eine Suchliste. Unterstreich Zeit, Temperatur und Festigkeit. Ein Wert schliesst meistens fast alle Klebstoffe aus.', kleb()],
      [z.an, z.tab],
      [`Es passt: <b>${richtig('fg39', p)}</b>.`, z.ant],
      [z.nein, p.i < 3 ? z.tab : p.i === 3 ? klebTab(['Schmelzklebstoff', 'Cyanacrylat'], [1]) : z.ant],
    ]);
  },
  fg40: (p) => {
    const z = F40.find((x) => p.falsch[0].includes(x.muster))!, w = W40.find((x) => p.wahr[0].includes(x[0]))!;
    return E([
      ['Prüf jede Regel an zwei Fragen. Haftet der Klebstoff gut am Werkstück? Und hält die Schicht in sich zusammen?', haftung()],
      [z.pruefen, z.bild],
      [`Falsch ist: «<b>${richtig('fg40', p)}</b>»`, z.bild],
      [z.recht, z.gut],
      [`Gegenprobe mit einer wahren Regel: «${p.wahr[0]}» ${w[1]}`, w[2]],
    ]);
  },
  fg41: () => E([
    ['In beiden Fällen verdoppelst du die Fläche. Nach der Formel F = τ_B · A müsste die Kraft auch doppelt sein. Aber trägt die Fläche überall gleich viel?', kleb({ l: 'l_ü', b: 'b' })],
    ['Doppelte Breite ist wie zwei gleiche Klebungen nebeneinander. Jede trägt gleich viel.', hebe(kleb({ l: 'l_ü', b: 'b' }), 'b')],
    ['a) Darum steigt die Bruchlast mit der Breite fast gerade an. Sie wird <b>etwa doppelt</b> so gross.', bruchlast('b')],
    ['Bei der Überlappung ist es anders. Die Bleche dehnen sich, und das zieht vor allem an den Enden der Schicht. Die Mitte trägt wenig.', spannungLaengs],
    ['b) Machst du die Überlappung länger, kommt vor allem Mitte dazu. Die Bruchlast steigt, aber <b>weniger als doppelt</b>. Die Kurve wird flach.', bruchlast('l')],
    ['Kleiner wird die Bruchlast nicht, denn auch die Mitte trägt etwas. Merke: Reicht es nicht, kleb lieber breiter als länger.', bruchlast()],
  ]),
  fg42: (p) => {
    const z = F42[p.i], phys = z.a !== 'vernetzen';
    return E([
      ['Drei Fragen helfen: Verdunstet etwas? Wird etwas heiss und wieder kalt? Oder mischst du zwei Teile?', haftung()],
      [z.s1, abbinden(z.a)],
      [`a) Das ist ein <b>${richtig('fg42', p)}</b>.`, abbinden(z.a)],
      [`${z.s2} b) Also: <b>${richtig('fg42', p, 1)}</b>.`, abbinden(z.a, true)],
      [phys ? `c) Es entsteht kein neuer Stoff. Der Kunststoff war schon vorher da. Darum <b>${richtig('fg42', p, 2)}</b>.` : `c) Aus zwei Stoffen entsteht ein neuer. Darum <b>${richtig('fg42', p, 2)}</b>.`, abbinden(z.a, true)],
      [z.nein, abbinden('verdunsten', z.a !== 'verdunsten')],
    ]);
  },
  fg43: (p) => {
    const [g, warum, nein] = F43[p.i];
    return E([
      ['Eine Klebung kann an zwei Orten versagen: an der Grenze zum Werkstück oder mitten im Klebstoff. Halte diese zwei Orte auseinander.', haftung()],
      [`a) ${warum}`, stufen()],
      [`Der Schritt gehört zur <b>${richtig('fg43', p)}</b>. ${nein}`, stufen([g])],
      p.w === 0 ? ['b) Die Behandlung verändert die Oberfläche. Besser wird also die Haftung am Werkstück. Das ist die <b>Adhäsion</b>.', haftung('a')] : ['b) Eine dünne Schicht ändert nichts an der Oberfläche. Besser wird der Zusammenhalt im Klebstoff. Das ist die <b>Kohäsion</b>.', haftung('k')],
      p.w === 0 ? ['Die Kohäsion sitzt in der Mitte der Schicht. Sie wächst mit einer dünnen Schicht, nicht mit einer sauberen Fläche.', haftung('k')] : ['Die Adhäsion sitzt an der Grenze zum Werkstück. Sie wächst mit einer guten Vorbehandlung, nicht mit der Schichtdicke.', haftung('a')],
      ['c) Manche Kunststoffe weisen Klebstoff ab, wie eine beschichtete Pfanne. Dazu gehört <b>Polyethylen (PE)</b>. PVC, PA und PC lassen sich kleben.', tab([6, 320, 634], ['nicht klebbar', 'klebbar'], [['PE, PP', 'PVC, PA'], ['PTFE, Silikon', 'PC']], [], [[0, 0]])],
    ]);
  },
  fg44: (p) => {
    const V = (p.a * p.b * p.s) / 1e6, m = V * p.rho, F = m * 9.81, A = F / p.sz, g = (x = 'F'): Bild => () => B.glasScheibe({ a: `${p.a}`, b: `${p.b}`, s: `${p.s}`, F: x, kleber: 'Kleber gelb' });
    return E([
      [gegGes(`Scheibe ${l(`${p.a} × ${p.b} × ${p.s} mm`)}; ρ = ${fmt(p.rho)} kg/dm³; σ_zul = ${fmt(p.sz, 2)} N/mm²; g = 9,81 m/s²`, `m in kg, ${f('F_G')} in N, Fläche A in mm²`), g()],
      ['Ungünstig heisst: Einer hebt an, der andere hat losgelassen. Dann hängt die ganze Scheibe an einem einzigen Griff. Teile also nichts durch zwei.', hebe(g(), 'F')],
      [`Die Dichte gilt pro dm³. 1 dm³ sind 1 000 000 mm³: ${eq(`V = ${p.a} · ${p.b} · ${p.s} mm³ : 1 000 000 = ${fmt(V, 3)} dm³`)}`, hebe(g(), `${p.a}`, `${p.b}`, `${p.s}`)],
      [`a) ${eq(`m = V · ρ = ${fmt(V, 3)} dm³ · ${fmt(p.rho)} kg/dm³ = ${fmt(m, 3)} kg`)}`, mitZeilen(g(), [`m = ${fmt(V, 3)} · ${fmt(p.rho)} = ${fmt(m, 3)} kg`], R1)],
      [`b) Beim Heben muss F gleich gross sein wie das Gewicht. Masse mal g: ${eq(`${f('F_G')} = ${fmt(m, 3)} kg · 9,81 m/s² = ${f(`${fmt(F, 2)} N`)}`)}`, mitZeilen(g(`F = ${fmt(F, 2)} N`), [`F_G = ${fmt(m, 3)} · 9,81 = ${fmt(F, 2)} N`], R1)],
      [`c) Jeder mm² darf ${fmt(p.sz, 2)} N tragen. Wie viele mm² braucht es für ${fmt(F, 2)} N? ${eq(`A = ${fmt(F, 2)} N : ${fmt(p.sz, 2)} N/mm² = ${fmt(A, 0)} mm²`)}`, mitZeilen(ring(g(`F = ${fmt(F, 2)} N`), 496, 124, 24, 40), [`A = ${fmt(F, 2)} : ${fmt(p.sz, 2)} = ${fmt(A, 0)} mm²`], R1)],
      [`Kontrolle: Ein Quadrat mit ${fmt(Math.ceil(Math.sqrt(A)))} mm Seite hat ${fmt(Math.ceil(Math.sqrt(A)) ** 2)} mm². Ein normaler Griff hat so viel Platz. Das Resultat ist also vernünftig.`, ring(g(), 160, 124, 30, 36)],
    ]);
  },
  fg45: () => E([
    ['Vergleiche, wo die Kraft von einem Blech zum anderen geht. Bei der Nietung nur an den Löchern. Bei der Klebung überall, wo Klebstoff ist.', nietKleb()],
    ['a) Bei der Klebung gibt es keine Löcher und keine Spitzen. <b>Die Kraft verteilt sich auf die ganze Fläche</b>.', nietKleb(1)],
    ['An wenigen Punkten sammelt sich die Kraft bei der Nietung. Rot sind die Stellen mit hoher Spannung. Dort beginnt ein Riss.', nietKleb(0)],
    ['b) Klebstoff ist kein Stahl. <b>Der Klebstoff ist weniger fest als das Bauteil</b>. Das gleichst du mit viel Fläche aus: τ = F : A wird klein.', hebe(kleb({ l: 'l_ü', b: 'b' }), 'b', 'l_ü')],
    ['Schneller härtet eine kleine Fläche nicht aus. Die Zeit hängt vom Klebstoff ab.', kleb({ l: 'l_ü', b: 'b' })],
    ['c) Beim Fliegen zählt jedes Gramm. Dünne Bleche und Waben kann man nicht schweissen. Kleben ist <b>leicht, ohne Wärme, auch für Sandwich-Platten</b>.', sandwich],
    ['Hitze ist dagegen eine Schwäche. Über 500 °C hält kein üblicher Klebstoff. Und aushärten muss er immer zuerst.', sandwich],
  ]),
  fg54: (p) => {
    const N = ['niedrig', 'mittel', 'hoch'], y = [160, 190, 220][p.i], b: Bild = () => kennziffern(), sx = [[190, 130], [320, 145], [465, 151]][p.i] as [number, number], folge = FOLGE[p.w][p.i + 1], u = ['trocken im Schaltschrank', 'feuchte Luft und Ölnebel', 'direkter Kontakt zur Flüssigkeit'][p.i];
    const nah = p.i === 0 ? 1 : p.i - 1;
    return E([
      ['Die Tabelle liest du in drei Schritten: Umgebung suchen, Zeile und Spalte finden, Kennziffern übersetzen.', b],
      [`a) Im Text steht: ${u}. Das passt zur Zeile «${N[p.i]}». Die Beanspruchung ist <b>${richtig('fg54', p)}</b>.`, feld(b, [18, y, 480, 28])],
      [`b) Zeile ${FOLGE[p.w][0]}, Spalte ${N[p.i]}. Dort kreuzen sie sich: <b>${richtig('fg54', p, 1)}</b>.`, feld(b, [24, 306 + p.w * 38, 166, 38], [sx[0], 306 + p.w * 38, sx[1], 38])],
      [`Übersetzt heisst das: ${folge.split('-').map((x) => SCHRITT[Number(x)]).join(', ')}.`, feld(b, ...folge.split('-').map((x): [number, number, number, number] => { const i = Object.keys(SCHRITT).indexOf(x); return [18 + (i % 3) * 190, 44 + Math.floor(i / 3) * 34, i === 4 ? 186 : 130, 28]; }))],
      [`Die Folge ${FOLGE[p.w][nah + 1]} gehört zu «${N[nah]}». ${p.i === 0 ? 'Aufrauen (6) braucht es im trockenen Schrank nicht.' : p.i === 1 ? 'Dort fehlt das Aufrauen (6). Bei Öl und Feuchte wäre das zu wenig.' : 'Dort wird nur geschliffen (6). In Flüssigkeit muss man strahlen (7).'}`, feld(b, [[190, 306 + p.w * 38, 130, 38], [320, 306 + p.w * 38, 145, 38], [465, 306 + p.w * 38, 151, 38]][nah] as [number, number, number, number])],
      ['c) Beim Schleifen und Strahlen entsteht Staub. Auch Fett von Werkzeug und Händen bleibt zurück. <b>Staub und Fettreste vom Aufrauen würden die Haftung stören.</b>', haftung('a')],
      ['Rauer wird die Fläche durch das Entfetten nicht. Das hat vorher schon das Schleifen oder Strahlen gemacht.', haftung('a')],
    ]);
  },
};
