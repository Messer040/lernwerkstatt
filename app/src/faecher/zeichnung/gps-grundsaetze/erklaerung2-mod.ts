// Bild-Erklärung «Modifikatoren» am linearen Grössenmass (m11–m25, m52, m57).
// Regeln: Swissmem ISO-GPS-Guide S. 17–38, Normen-Auszug Tab. 70/1, 2.5.10.3.2, 2.5.10.3.9 und 2.5.10.3.10.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, LB, blatt, el, line, mittellinie } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, m, v } from '../../../core/text';
import { spez } from './bilder14405';
import { zeichnungsblatt, rect, schraffur } from './bilderGrund';
import { huelleDeutung } from './bilderHuelle';
import { FS, ROT, bunde, doppel, fenster, grenzen, h2, haken, kreuz, krumm, marke, material, mitte, quer, roh, schnitte, scsLage, streu, t, tafel, volumen, zustand } from './erklaerung2-bilder';

type S = SVGSVGElement;
const OBERFL = '#fff';

/** Zeichenfeld mit erlaubten (Haken) und nicht erlaubten (Kreuz) Zeichen. */
const zeichenTafel = (gut: string[], schlecht: string[]): Bild => () => {
  const s = blatt(236, 'Erlaubte und nicht erlaubte Zeichen');
  mitte(s, 320, 28, 'ACS darf stehen mit', { 'font-weight': 600 });
  gut.forEach((g, i) => { const x = 70 + i * 125; spez(s, x, 78, [g], { fs: 26, farbe: C.M }); haken(s, x, 110, 0.9); });
  line(s, 30, 132, 610, 132, { stroke: C.GRAU });
  mitte(s, 320, 160, 'aber nicht mit', { 'font-weight': 600 });
  schlecht.forEach((g, i) => { const x = 220 + i * 200; spez(s, x, 204, [g], { fs: 26, farbe: ROT }); kreuz(s, x + 52, 196, 0.9); });
  return s;
};

/** Schmaler Bund (Durchmesser viel grösser als Breite): Hüllzylinder kippt oder ist an der Achse A ausgerichtet. */
const bundRichtung = (art: '' | 'schief' | 'gerade', unten: string): Bild => () => {
  const s = blatt(290, 'Schmaler Bund auf einer Welle');
  rect(s, 80, 106, 290, 68); rect(s, 370, 70, 26, 140);
  mittellinie(s, 60, 140, 560, 140);
  t(s, 90, 96, 'Bezug A: lange Achse', { fill: C.R, 'font-weight': 600 });
  doppel(s, 383, 70, 383, 210, C.L);
  if (art) {
    const f = art === 'schief' ? ROT : C.M;
    s.append(el('rect', { x: 330, y: 66, width: 106, height: 148, fill: f, 'fill-opacity': 0.1, stroke: f, 'stroke-width': 3, 'stroke-dasharray': '10 6', ...(art === 'schief' ? { transform: 'rotate(12 383 140)' } : {}) }));
    line(s, 383, 140, 383 + 150 * Math.cos(art === 'schief' ? 0.21 : 0), 140 + 150 * Math.sin(art === 'schief' ? 0.21 : 0), { stroke: f, 'stroke-width': 3 });
    t(s, 462, art === 'schief' ? 210 : 120, art === 'schief' ? 'kippt' : 'gleiche Richtung', { fill: f, 'font-weight': 700 });
  }
  mitte(s, 320, 272, unten, { 'font-weight': 600, fill: art === 'schief' ? ROT : art ? C.M : C.INK });
  return s;
};

/** Welle in Seitenansicht: reale Mantellinie (wellig, übertrieben) in einem Längsschnitt, aussen angelegte Gerade (GN). */
const gnLaengs = (): S => {
  const s = blatt(262, 'GN in einem Längsschnitt');
  const x0 = 80, x1 = 560, cy = 210, n = 60, r = (u: number) => 104 + 9 * Math.sin(9 * u + 0.6) - 5 * Math.cos(16 * u);
  const li = Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, cy - r(i / n)]), top = Math.min(...li.map((q) => q[1]));
  s.append(el('polygon', { points: [[x0, cy], ...li, [x1, cy]].map((q) => q.join(',')).join(' '), fill: '#eef2f7' }));
  s.append(el('polyline', { points: li.map((q) => q.join(',')).join(' '), fill: 'none', stroke: C.INK, 'stroke-width': LB.breit, 'stroke-linejoin': 'round' }));
  for (const x of [x0, x1]) line(s, x, x === x0 ? li[0][1] : li[n][1], x, cy, { 'stroke-width': LB.breit });
  mittellinie(s, x0 - 20, cy, x1 + 20, cy);
  line(s, x0 - 16, top, x1 + 16, top, { stroke: C.V, 'stroke-width': 3, 'stroke-dasharray': '10 5' });
  mitte(s, 320, 60, 'GN: aussen an den höchsten Punkten', { fill: C.V, 'font-weight': 700 });
  mitte(s, 320, 160, 'ein Längsschnitt', { fill: C.GRAU });
  mitte(s, 320, 248, 'Achse', { fill: C.GRAU });
  return s;
};

/** Rohr im Schnitt mit Wanddicke: Die Dicke hat keine eigene Achse. */
const wanddicke = (): S => {
  const s = blatt(270, 'Wanddicke eines Rohrs');
  schraffur(s, 80, 60, 400, 34); schraffur(s, 80, 166, 400, 34);
  for (const x of [80, 480]) line(s, x, 94, x, 166, { 'stroke-width': LB.breit });
  mittellinie(s, 60, 130, 500, 130);
  doppel(s, 200, 60, 200, 94, C.V); t(s, 212, 50, 'Dicke', { fill: C.V, 'font-weight': 700 });
  t(s, 510, 137, 'Rohrachse', { fill: C.GRAU });
  mitte(s, 320, 250, 'Die Dicke selbst hat keine Achse', { fill: C.V, 'font-weight': 600 });
  return s;
};

const zweiAchsenSchnitte = (p: unknown, achse: 1 | 2, unten: string): Bild => dazu(roh('m18', p), (s) => {
  const O = { stroke: achse === 2 ? C.M : ROT, 'stroke-width': 3.2 };
  if (achse === 2) for (const y of [116, 140, 164, 186]) line(s, 262, y, 338, y, O);
  else for (const x of [284, 294, 306, 316]) line(s, x, 88, x, 212, O);
  s.setAttribute('viewBox', '0 0 640 300'); s.dataset.blatt = '640 300';
  mitte(s, 320, 286, unten, { fill: achse === 2 ? C.M : ROT, 'font-weight': 600 });
});

/** Gemeinsame Beispielmessung für SA (Hundertstel mm um das Nennmass). */
const saBild = (d: number): Bild => { const w = [4, -3, 1, 6, -2, 0].map((x) => d * 100 + x); const a = w.reduce((x, y) => x + y, 0) / 6; return streu(w, { linien: [{ v: a, t: `SA = ${h2(a)}`, farbe: C.M }], abw: a }); };

type MId = 'E' | 'L' | 'ACS' | 'ALS' | 'CT' | 'UF' | 'F' | 'Z';
const MIDS: MId[] = ['E', 'L', 'ACS', 'ALS', 'CT', 'UF', 'F', 'Z'];
const SYM_ERKL: Record<string, string> = {
  GN: `b) GN: Um das Teil wird der kleinste mögliche Kreis oder Zylinder gelegt. Also: <b>Kleinstes umschriebenes Geometrieelement.</b> GX wäre das Gegenteil, nämlich von innen.`,
  GG: 'b) GG: Ein idealer Zylinder wird so gelegt, dass die Abweichungsquadrate zusammen am kleinsten sind. Also: <b>Totale kleinste Abweichungsquadrate.</b> GC wäre Minimax.',
  SA: 'b) SA fasst viele Zweipunktmasse zu einem Wert zusammen. Also: <b>Mittleres Grössenmass.</b> SM wäre der Median, SX der grösste Wert.',
};

export const MODI: SchrittMap = {
  m11: (p: { u: number; l: number }) => {
    const O = h2(p.u), U = h2(p.l), d = h2(p.u - p.l);
    return E([
      [gegGes(`Welle, oberes Grenzmass ${l(`${O} mm`)}, unteres Grenzmass ${l(`${U} mm`)}, Hüllbedingung Ⓔ`, 'Hüllzylinder GN höchstens, Zweipunktmass LP mindestens'), roh('m11', p)],
      [`Bei der Welle heisst dick: viel Material. Das obere Grenzmass ist also die Maximum-Material-Grenze: ${l(`${O} mm`)}.`, material({ mms: `${O} mm`, lms: `${U} mm`, wo: 'mms' })],
      [`GN ist der kleinste gerade Zylinder, der <b>aussen</b> um die ganze Welle passt. Ⓔ verlangt: Er darf nicht dicker sein als das obere Grenzmass. ${eq(`${v('GN')} ≤ ${v(`${O} mm`)}`)}`, mitZeilen(krumm({ zyl: 'aussen', oben: 'Hüllzylinder GN' }), [`GN höchstens ${O} mm`], { resultat: true })],
      [`LP misst nur zwischen zwei Punkten. An keiner Stelle darf die Welle dünner sein als das untere Grenzmass: ${eq(`${l('LP')} ≥ ${l(`${U} mm`)}`)}`, mitZeilen(krumm({ lp: true }), [`LP mindestens ${U} mm`], { resultat: true })],
      [`Beide Forderungen zusammen: Eine Welle mit überall ${U} mm darf noch um ${O} − ${U} = ${m(`${d} mm`)} krumm sein. Dann füllt sie die Hülle ganz aus.`, krumm({ zyl: 'aussen', f: `f = ${d}`, oben: `Hülle ${O} mm`, unten: `überall LP = ${U} mm` })],
      [`Kontrolle: ${U} + ${d} = ${O} mm. Und eine Welle mit überall ${O} mm muss ganz gerade sein, denn für eine Krümmung bleibt kein Platz.`, krumm({ form: 'gerade', zyl: 'aussen', oben: `Hülle ${O} mm`, unten: `überall LP = ${O} mm: kein Formfehler` })],
    ], { falle: 'Die Grenzen vertauschen. Die Hülle gehört immer zur Seite mit viel Material.' });
  },

  m12: (p: { u: number; l: number }) => {
    const O = h2(p.u), U = h2(p.l), d = h2(p.u - p.l);
    return E([
      [gegGes(`Bohrung, unteres Grenzmass ${l(`${U} mm`)}, oberes Grenzmass ${l(`${O} mm`)}, Hüllbedingung Ⓔ`, 'Pferchelement GX mindestens, Zweipunktmass LP höchstens'), roh('m12', p)],
      [`Bei der Bohrung ist es umgekehrt wie bei der Welle. Kleines Loch heisst: viel Material bleibt stehen. Die Maximum-Material-Grenze ist darum das <b>untere</b> Grenzmass ${l(`${U} mm`)}.`, material({ bohrung: true, mms: `${U} mm`, lms: `${O} mm`, wo: 'mms' })],
      [`GX ist der grösste gerade Zylinder, der <b>innen</b> durch die ganze Bohrung passt. Das ist der Platz für die Welle. ${eq(`${v('GX')} ≥ ${v(`${U} mm`)}`)}`, mitZeilen(krumm({ bohrung: true, zyl: 'innen', oben: 'Pferchelement GX' }), [`GX mindestens ${U} mm`], { resultat: true })],
      [`LP misst nur zwischen zwei Punkten. An keiner Stelle darf die Bohrung weiter sein als das obere Grenzmass: ${eq(`${l('LP')} ≤ ${l(`${O} mm`)}`)}`, mitZeilen(krumm({ bohrung: true, lp: true }), [`LP höchstens ${O} mm`], { resultat: true })],
      [`Beide zusammen: Eine Bohrung mit überall ${O} mm darf um ${O} − ${U} = ${m(`${d} mm`)} krumm sein. Dann passt gerade noch ein Zylinder mit ${U} mm durch.`, krumm({ bohrung: true, zyl: 'innen', oben: `Zylinder ${U} mm passt durch`, unten: `überall LP = ${O} mm, krumm um ${d} mm` })],
      [`Kontrolle: ${O} − ${d} = ${U} mm. Und eine Bohrung mit überall ${U} mm muss ganz gerade sein, sonst passt der Zylinder nicht mehr durch.`, krumm({ bohrung: true, form: 'gerade', zyl: 'innen', oben: `Zylinder ${U} mm`, unten: `überall LP = ${U} mm: kein Formfehler` })],
    ], { falle: 'Wie bei der Welle rechnen. Beim Innenmass liegt die Seite mit viel Material unten.' });
  },

  m13: () => {
    const b = roh('m13', {});
    return E([
      ['Lies das Mass: ⌀20, oberes Abmass 0, unteres Abmass −0,02. Dahinter steht Ⓔ. Überlege: Was passiert, wenn die Welle krumm ist?', hebe(b, 'E')],
      ['Ⓔ stellt sich einen geraden Zylinder mit dem grössten erlaubten Mass vor: ⌀20,00. Diese ideale Hülle darf das Teil nirgends durchstossen.', krumm({ form: 'gerade', zyl: 'aussen', oben: 'Hülle ⌀20,00' })],
      ['Ist die Welle überall 20,00 mm dick, füllt sie die Hülle ganz. Sie muss dann gerade sein. Für einen Formfehler bleibt 0 mm.', krumm({ form: 'gerade', zyl: 'aussen', oben: 'Hülle ⌀20,00', unten: 'LP = 20,00: Formfehler 0' })],
      [`Ist sie überall 19,98 mm dick, bleibt Luft: 20,00 − 19,98 = ${m('0,02 mm')}. So krumm darf sie höchstens sein. Das ist genau die Masstoleranz.`, krumm({ zyl: 'aussen', oben: 'Hülle ⌀20,00', unten: 'LP = 19,98', f: 'f = 0,02' })],
      ['Darum: <b>Die Formabweichung darf die Masstoleranz nicht überschreiten.</b> Eine eigene Formtoleranz braucht es dafür nicht. Sie wäre nötig, wenn die Form noch genauer sein soll.', mitZeilen(krumm({ zyl: 'aussen', oben: 'Hülle ⌀20,00', unten: 'LP = 19,98', f: 'f = 0,02' }), ['20,00 − 19,98 = 0,02 mm'], { resultat: true })],
      ['Nur die Geradheit ist begrenzt? Nein. Auch eine tonnenförmige Welle muss in die Hülle passen. Rundheit und Parallelität der Mantellinien sind mit begrenzt.', () => huelleDeutung({ form: 'tonne', huelle: 'Hülle ⌀20,00', lp: 'LP überall mindestens 19,98' })],
    ]);
  },

  m14: (p: { s: 0 | 1 | 2 }) => {
    const b = roh('m14', p);
    const cc = (g: boolean) => quer({ rand: C.M, gleich: g ? 'U' : undefined, text: ['CC: Umfang', 'Nur die Länge rund', 'herum zählt.'], unten: g ? [['Kreis, gleicher Umfang', C.V]] : [] });
    const ca = (g: boolean) => quer({ flaeche: '#f8d9bd', gleich: g ? 'A' : undefined, text: ['CA: Fläche', 'Nur die Fläche des', 'Querschnitts zählt.'], unten: g ? [['Kreis, gleiche Fläche', C.V]] : [] });
    const LPB = quer({ zweipunkt: true, text: ['LP: zwei Punkte', 'Jede Richtung gibt', 'einen anderen Wert.'] });
    if (p.s === 0) return E([
      ['Der O-Ring ist weich. Er liegt mal rund, mal oval da. Welche Grösse bleibt gleich, wenn du ihn verformst?', b],
      ['Zwischen zwei Punkten misst du am ovalen Ring in jeder Richtung etwas anderes. LP hilft hier also nicht.', LPB],
      [`Die Länge rund herum bleibt aber fast gleich. Denk an ein Massband um den ganzen Ring. Das ist der ${m('Umfang')}.`, cc(false)],
      ['Aus dem Umfang wird ein Durchmesser gerechnet: Durchmesser = Umfang : π. Der gestrichelte Kreis hat den gleichen Umfang wie das reale Teil.', mitZeilen(cc(true), ['d = Umfang : π'], { resultat: true })],
      ['Gesucht ist also der <b>umfangsbezogene Durchmesser (CC)</b>. Der zweite Buchstabe hilft: C wie «circumference», Umfang.', mitZeilen(cc(true), ['CC = Umfang'])],
      ['Der flächenbezogene Durchmesser CA passt nicht: Drückst du den Ring oval, wird die eingeschlossene Fläche kleiner. Der Umfang bleibt.', ca(false)],
    ]);
    if (p.s === 1) return E([
      ['Durch das Rohr fliesst etwas. Wovon hängt es ab, wie viel pro Sekunde durchpasst?', b],
      ['Zwischen zwei Punkten gemessen siehst du nur eine einzelne Weite. Ob viel oder wenig durchfliesst, sagt das nicht.', LPB],
      [`Entscheidend ist die freie ${v('Fläche des Querschnitts')}. Volumenstrom = Fläche mal Geschwindigkeit.`, mitZeilen(ca(false), ['Volumenstrom = Fläche · Geschwindigkeit'])],
      ['Aus der Fläche wird ein Durchmesser gerechnet: d = √(4 · A : π). Der gestrichelte Kreis hat die gleiche Fläche wie der reale Querschnitt.', mitZeilen(ca(true), ['d = √(4 · A : π)'], { resultat: true })],
      ['Gesucht ist also der <b>flächenbezogene Durchmesser (CA)</b>. Der zweite Buchstabe hilft: A wie «area», Fläche.', mitZeilen(ca(true), ['CA = Fläche'])],
      ['Der volumenbezogene Durchmesser CV passt nicht. Er gibt einen Wert für das ganze Teil. Eine enge Stelle würde sich darin verstecken. CA gilt in jedem Querschnitt.', volumen(false)],
    ]);
    return E([
      ['Der Behälter wird gefüllt. Welche Grösse muss stimmen: eine Weite, eine Fläche oder der ganze Raum?', b],
      ['Die Füllung braucht den ganzen Innenraum. Ob eine Stelle etwas enger und eine andere etwas weiter ist, spielt keine Rolle.', volumen(false)],
      [`Entscheidend ist also das ${l('Volumen')}. Daraus wird ein Durchmesser gerechnet: d = √(4 · V : (π · L)).`, mitZeilen(volumen(false), ['d = √(4 · V : (π · L))'])],
      ['Der gestrichelte Zylinder ist gleich lang und hat das gleiche Volumen wie das reale Teil. Sein Durchmesser ist das Resultat.', mitZeilen(volumen(true), ['d = √(4 · V : (π · L))'], { resultat: true })],
      ['Gesucht ist also der <b>volumenbezogene Durchmesser (CV)</b>. Der zweite Buchstabe hilft: V wie Volumen.', mitZeilen(volumen(true), ['CV = Volumen'])],
      ['Der flächenbezogene Durchmesser CA passt weniger. Er wird für jeden Querschnitt einzeln bestimmt und sagt nichts über das ganze Volumen.', quer({ flaeche: '#f8d9bd', text: ['CA: Fläche', 'Gilt nur für einen', 'Querschnitt.'] })],
    ]);
  },

  m15: (p: { s: 0 | 1 }) => {
    const b = roh('m15', p);
    if (p.s === 0) return E([
      ['Welle und Bohrung sind nie ganz rund. Überlege: Welche Punkte berühren sich zuerst, wenn du die Welle einschiebst?', b],
      [`Bei der Welle stören die höchsten Punkte. Darum legst du aussen den kleinsten Kreis herum: ${v('GN')}, kleinstes umschriebenes Element.`, quer({ kreise: ['GN'], text: ['Welle', 'Die höchsten Punkte', 'bestimmen den Kreis.'], unten: [['GN, umschrieben', C.V]] })],
      [`Bei der Bohrung stören die Punkte, die am weitesten nach innen stehen. Darum passt du innen den grössten Kreis ein: ${m('GX')}, grösstes einbeschriebenes Element.`, quer({ kreise: ['GX'], flaeche: OBERFL, text: ['Bohrung', 'Die engsten Punkte', 'bestimmen den Kreis.'], unten: [['GX, einbeschrieben', C.M]] })],
      ['Vergleiche GX der Bohrung mit GN der Welle. Ist GX grösser, hat die Welle Spiel. Ist GX kleiner, gibt es Übermass. Damit ist die Passung beschrieben.', grenzen({ u: { v: 0, t: 'GN|Welle' }, o: { v: 10, t: 'GX|Bohrung' }, feld: 'Spiel', sicht: [-4, 14], ein: '' })],
      ['Die Antwort ist also <b>GN bzw. GX (umschrieben bzw. einbeschrieben)</b>.', mitZeilen(quer({ kreise: ['GN', 'GX'], text: ['GN und GX', 'Beide berühren das', 'Teil an Hochpunkten.'], unten: [['GN: für die Welle', C.V], ['GX: für die Bohrung', C.M]] }), ['Passung: GN und GX'], { resultat: true })],
      ['GG wäre falsch: Der Ausgleichskreis läuft mitten durch die Abweichungen. Die Hochpunkte stehen darüber hinaus und könnten klemmen.', quer({ kreise: ['GG'], text: ['GG', 'Ein Teil des Profils', 'liegt ausserhalb.'], unten: [['GG, Ausgleich', C.R]] })],
    ]);
    const um = [['GN springt nach aussen', C.V]] as [string, string][];
    return E([
      ['Ein Messpunkt liegt weit weg von den anderen, vielleicht wegen Schmutz. Welches Merkmal lässt sich davon kaum beeinflussen?', b],
      [`Versuche es mit ${v('GN')}, dem kleinsten umschriebenen Kreis. Er muss auch den Ausreisser umschliessen. Ein einziger Punkt verfälscht das Resultat stark.`, quer({ ausreisser: true, kreise: ['GN'], text: ['Mit Ausreisser', 'Rot: der eine falsche', 'Messpunkt.'], unten: um })],
      ['Der Ausgleichskreis GG nimmt alle Punkte gemeinsam. Er liegt so, dass die Summe der Abweichungsquadrate am kleinsten ist.', quer({ punkte: true, kreise: ['GG'], text: ['Ohne Ausreisser', 'Alle Punkte bestimmen', 'den Kreis.'], unten: [['GG, Ausgleich', C.R]] })],
      ['Mit dem Ausreisser verschiebt sich GG nur wenig, denn die vielen guten Punkte halten den Kreis fest. Das Resultat ist gut reproduzierbar.', quer({ ausreisser: true, kreise: ['GG'], text: ['Mit Ausreisser', 'Der Kreis bleibt fast', 'an der gleichen Stelle.'], unten: [['GG, Ausgleich', C.R]] })],
      ['Die Antwort ist also <b>GG (totale kleinste Abweichungsquadrate)</b>.', mitZeilen(quer({ ausreisser: true, kreise: ['GG', 'GN'], text: ['Vergleich', 'GG bleibt ruhig,', 'GN springt.'], unten: [['GG, Ausgleich', C.R], ['GN, umschrieben', C.V]] }), ['Prozess überwachen: GG'], { resultat: true })],
      ['GN bzw. GX nimmst du für Passungen. SR gibt nur den Unterschied von zwei Werten an und hängt damit auch am Ausreisser.', hebe(b, 'Ausreisser')],
    ]);
  },

  m16: (p: { s: 0 | 1 | 2 }) => {
    const Z = (['ACS', 'ALS', 'SCS'] as const)[p.s], b = hebe(roh('m16', p), Z);
    const D = [
      { a: 'A steht für «any», also <b>beliebig</b>. Es gibt keine feste Stelle. Du darfst überall schneiden.', b: '«CS» steht für «cross section», den Querschnitt. Er liegt quer zur Achse. In der Stirnansicht siehst du einen Kreis.', n: 'Beliebiger Querschnitt', f: 'Der beliebige Längsschnitt heisst ALS. Er enthält die Achse und zeigt eine Mantellinie statt eines Kreises.', w: 'ALS' as const, u: 'jeder Querschnitt muss stimmen' },
      { a: 'A steht für «any», also <b>beliebig</b>. Es gibt keine feste Stelle. Du darfst den Schnitt um die Achse drehen.', b: '«LS» steht für «longitudinal section», den Längsschnitt. Er läuft der Länge nach und enthält die Achse.', n: 'Beliebiger Längsschnitt', f: 'Der beliebige Querschnitt heisst ACS. Er liegt quer zur Achse und zeigt einen Kreis.', w: 'ACS' as const, u: 'jeder Längsschnitt muss stimmen' },
      { a: 'Das erste S steht für «specific», also <b>bestimmt</b>. Die Stelle ist fest. Ihre Lage gibt ein Mass im Kästchen an.', b: '«CS» steht für «cross section», den Querschnitt. Er liegt quer zur Achse. In der Stirnansicht siehst du einen Kreis.', n: 'Bestimmter Querschnitt', f: 'Der beliebige Querschnitt heisst ACS. Dort müsste die Angabe an jeder Stelle stimmen, nicht nur an dieser einen.', w: 'ACS' as const, u: 'nur diese Stelle zählt' },
    ][p.s];
    return E([
      [`Hinter dem Mass steht ${Z}. Zerlege die Abkürzung. Der erste Buchstabe sagt, ob die Stelle frei oder fest ist.`, b],
      [D.a, schnitte(Z, { n: 1 })],
      [D.b, schnitte(Z, { n: 3 })],
      [`Zusammengesetzt: ${Z} heisst <b>${D.n}</b>.`, schnitte(Z, { unten: D.u })],
      [D.f, schnitte(D.w, { unten: `zum Vergleich: ${D.w}` })],
    ]);
  },

  m17: () => {
    const b = roh('m17', {});
    return E([
      ['Vor ACS steht ein Kreis mit Fragezeichen. Dort gehört ein Merkmal hin. Überlege: Was macht ACS, und was fehlt dann noch?', hebe(b, 'ACS', '?')],
      ['ACS legt nur fest, <b>wo</b> ausgewertet wird: in jedem Querschnitt einzeln. Jeder Schnitt liefert eine geschlossene Linie.', schnitte('ACS', { unten: 'jeder Schnitt gibt eine Linie' })],
      ['Aus dieser ganzen Linie muss <b>ein</b> Durchmesser werden. Das können Merkmale, die einen Kreis über die ganze Linie legen, zum Beispiel GX in der Bohrung.', quer({ kreise: ['GX'], flaeche: OBERFL, text: ['Ein Querschnitt', 'Ein Kreis, ein', 'Durchmesser.'], unten: [['GX, einbeschrieben', C.M]] })],
      ['Darum steht ACS <b>mit einem globalen Merkmal (GG, GC, GN, GX) oder der Hüllbedingung</b>.', zeichenTafel(['(GG)', '(GC)', '(GN)', '(GX)', '(E)'], ['(LP)', '(SX)'])],
      ['Warum nicht LP? LP misst nur zwischen zwei Punkten. Im gleichen Querschnitt gibt es davon viele verschiedene Werte, nicht einen.', quer({ zweipunkt: true, flaeche: OBERFL, text: ['LP', 'Viele Werte in einem', 'Querschnitt.'] })],
      ['Und SX? Ein Rangordnungsmass ergänzt ein örtliches Merkmal wie LP. Allein hinter dem Mass wertet es keinen Querschnitt aus.', zeichenTafel(['(GG)', '(GC)', '(GN)', '(GX)', '(E)'], ['(LP)', '(SX)'])],
    ]);
  },

  m18: (p: unknown) => {
    const b = roh('m18', p);
    return E([
      ['Das Mass ⌀12 gehört zur Querbohrung. Im Bild gibt es zwei Achsen. Frage dich: Quer zu welcher Achse wird geschnitten?', hebe(b, 'Achse 1', 'Achse 2')],
      ['Achse 2 ist die eigene Achse der Bohrung. Schnitte quer dazu geben Kreise. Das ist der Normalfall, dafür brauchst du kein Zusatzzeichen.', zweiAchsenSchnitte(p, 2, 'quer zur eigenen Achse: klar')],
      ['Willst du quer zu Achse 1 schneiden, sieht das niemand am Mass. Achse 1 gehört zur Welle, nicht zur Bohrung.', zweiAchsenSchnitte(p, 1, 'quer zur anderen Achse: angeben!')],
      ['Regel: Der Schnittebenenindikator ist nötig, <b>wenn die Schnittachse nicht die Achse des tolerierten Elements ist</b>. Er nennt die Richtung und den Bezug.', dazu(zweiAchsenSchnitte(p, 1, 'dieser Fall braucht den Indikator'), (s) => marke(s, 516, 118, 112, 32))],
      ['Eine Dicke hat gar keine eigene Achse. Darum brauchst du den Indikator auch dort immer.', wanddicke],
      ['«Immer, bei jedem ACS und ALS» stimmt nicht: Bei der eigenen Achse darf er fehlen. Und ob Welle oder Bohrung, spielt keine Rolle.', zweiAchsenSchnitte(p, 2, 'hier darf er fehlen')],
    ]);
  },

  m19: (p: unknown) => {
    const b = roh('m19', p);
    return E([
      ['Das Mass im Kästchen (TED) legt die Lage eines Querschnitts fest: 30 mm ab der linken Stirnfläche. Frage dich: Gehört dieses Kästchen eindeutig zum ⌀-Mass?', hebe(b, '30', 'SCS')],
      ['Fall 1: Das ⌀-Mass steht genau an der Stelle, die das TED festlegt. Alles ist klar. SCS darf hier wegfallen.', scsLage({ bohrung: false, unten: 'TED und ⌀ an der gleichen Stelle: klar' })],
      ['Fall 2: Bei 30 mm sitzt eine Querbohrung. Das ⌀-Mass steht woanders. Legt das TED jetzt die Bohrung fest oder den Querschnitt für das Mass?', scsLage({ bohrung: true, frage: true, unten: 'Wozu gehört das TED?' })],
      ['Ohne Zusatz kann man das auf zwei Arten lesen. SCS macht klar: Das Mass gilt in diesem bestimmten Querschnitt.', scsLage({ bohrung: true, scs: true, unten: 'SCS: Das Mass gilt im Schnitt bei 30' })],
      ['SCS ist also zwingend, <b>wenn das TED-Mass nicht eindeutig dem Ort der Spezifikation zugeordnet ist</b>.', mitZeilen(scsLage({ bohrung: true, scs: true, unten: 'SCS: Das Mass gilt im Schnitt bei 30' }), ['unklare Zuordnung: SCS nötig'], { resultat: true })],
      ['«Das TED-Mass genügt immer» ist falsch. Es genügt nur im Fall 1. Mit der Hüllbedingung hat die Regel nichts zu tun.', scsLage({ bohrung: false, unten: 'nur hier genügt das TED allein' })],
    ]);
  },

  m20: (p: unknown) => {
    const b = roh('m20', p);
    const alle: Bild = dazu(b, (s) => [205, 320, 435].forEach((x) => { s.append(el('circle', { cx: x, cy: 170, r: 30, fill: C.M, 'fill-opacity': 0.25, stroke: C.M, 'stroke-width': 3 })); haken(s, x + 40, 136, 0.8); }));
    const legende = (hell: boolean): Bild => dazu(b, (s) => {
      if (hell) marke(s, 170, 244, 300, 42);
      spez(s, 320, 272, ['(1)', 'vor dem Verchromen'], { fs: FS });
    });
    return E([
      ['Lies die Angabe von links nach rechts. Vorne steht 3x, dann das Mass, am Schluss eine 1 im Kreis. Beide Zusätze ändern die Toleranz selbst nicht.', hebe(b, '1')],
      ['3x steht <b>vor</b> dem Mass. So viele gleiche Elemente sind gemeint. Zähle in der Platte: Es sind drei Bohrungen.', dazu(b, (s) => [205, 320, 435].forEach((x, i) => mitte(s, x - 48, 160, `${i + 1}.`, { fill: C.L, 'font-weight': 700 })))],
      ['Die erste Antwort: <b>Die Spezifikation gilt für drei Grössenmasselemente.</b> Jede Bohrung muss für sich zwischen 27,98 und 28,05 mm liegen.', mitZeilen(alle, ['28 − 0,02 = 27,98 und 28 + 0,05 = 28,05'])],
      ['Die Toleranz wird nicht verengt. 3x zählt nur. Es bleibt bei +0,05 und −0,02 für alle drei Bohrungen.', alle],
      ['Die 1 im Kreis ist ein Hinweiszeichen. Suche die gleiche Nummer nahe beim Schriftfeld. Dort steht der Text dazu, hier zum Beispiel «vor dem Verchromen».', legende(false)],
      ['Die zweite Antwort: <b>Eine ergänzende Anforderung, erklärt nahe dem Schriftfeld.</b> Es ist keine zweite Toleranz, denn im Kreis steht nur eine Nummer.', legende(true)],
    ]);
  },

  m21: () => {
    const M = '3x ⌀50 ±0,1';
    return E([
      ['Lies von links nach rechts: 3x, dann ⌀50 ±0,1 mit Ⓔ, am Schluss CT. Die Welle hat drei gleiche Bunde auf einer Achse. Frage dich: Was kommt durch CT dazu?', hebe(bunde({ n: 3, oben: [M, '(E)', 'CT'], unten: 'drei Bunde, Versatz übertrieben' }), 'CT')],
      ['Zuerst ohne CT. Dann hat wegen Ⓔ jeder Bund seine eigene Hülle ⌀50,1. Jeder wird für sich geprüft. Die Bunde dürfen gegeneinander versetzt sein.', bunde({ n: 3, huelle: 'einzeln', oben: [M, '(E)'], unten: 'ohne CT: drei einzelne Hüllen' })],
      ['CT heisst «common toleranced», gemeinsam toleriert. Jetzt gibt es nur noch <b>eine</b> Hülle über alle Bunde. Ein Versatz fällt sofort auf.', bunde({ n: 3, huelle: 'gemeinsam', oben: [M, '(E)', 'CT'], unten: 'mit CT: eine gemeinsame Hülle', farbe: C.M })],
      ['Also: <b>Die drei Elemente gelten als ein gemeinsam toleriertes Element.</b> Alle drei Bunde müssen zusammen in die eine Hülle ⌀50,1 passen.', mitZeilen(bunde({ n: 3, huelle: 'gemeinsam', oben: [M, '(E)', 'CT'], unten: 'gemeinsame Hülle ⌀50,1', farbe: C.M }), ['50 + 0,1 = 50,1 mm'], { resultat: true })],
      ['«Jedes der drei Elemente wird einzeln geprüft» ist das Gegenteil. Das wäre die gleiche Angabe ohne CT.', bunde({ n: 3, huelle: 'einzeln', oben: [M, '(E)'], unten: 'das wäre die Angabe ohne CT', farbe: ROT })],
      ['CT setzt Ⓔ nicht ausser Kraft. Es braucht sogar ein Merkmal, das eine gemeinsame Hülle bildet: Ⓔ oder ein globales wie GN. Mit LP allein geht es nicht.', bunde({ n: 3, huelle: 'gemeinsam', oben: [M, '(GN)', 'CT'], unten: 'auch möglich: GN um alle Bunde', farbe: C.M })],
    ]);
  },

  m22: (p: unknown) => {
    const b = roh('m22', p);
    const g = (u: string) => zustand({ frei: false, oben: 'gespannt', unten: u }), f = (u: string) => zustand({ frei: true, oben: 'freier Zustand', unten: u });
    return E([
      ['Das Teil ist dünn. Es verformt sich, je nachdem ob du es festschraubst oder nur hinlegst. Die Zeichnung schreibt eine Einspannung vor.', b],
      ['Frei hingelegt ist das Teil verzogen. Es hat dort andere Masse als im gespannten Zustand. Du musst also wissen, welcher Zustand gilt.', f('ohne Spannkraft: verzogen')],
      ['Aufgespannt an den Bezugsstellen wird es gerade gedrückt. So sitzt es später auch in der Maschine. Darum steht die Einspannbedingung auf der Zeichnung.', g('wie auf der Zeichnung verlangt')],
      ['Steht am Mass nichts weiter, gilt diese Vorgabe: <b>Die Spezifikation gilt im gespannten Zustand.</b>', dazu(g('Mass ohne Zusatz'), (s) => haken(s, 600, 34, 1.1))],
      ['Soll ein einzelnes Mass frei gelten, musst du es sagen: <b>Du ergänzt den Modifikator für den freien Zustand.</b> Das ist Ⓕ hinter dem Mass.', dazu(f('Mass mit dem Zusatz F im Kreis'), (s) => { spez(s, 560, 40, ['(F)'], { fs: 26, farbe: C.M }); })],
      ['Die Einspannbedingung zu streichen wäre falsch. Dann gälte die ganze Zeichnung im freien Zustand, nicht nur dieses eine Mass.', f('ohne Einspannbedingung: alles frei')],
    ]);
  },

  m23: () => {
    const b = roh('m23', {});
    const kopf = (an: boolean): Bild => () => { const s = zeichnungsblatt({ teil: 'welle', spez: ['⌀25 ±0,05'], kopf: [['Lineare Grössenmasse'], ['ISO 14405-1', '(GG)']] }); if (an) marke(s, 310, 190, 256, 74); return s; };
    return E([
      ['Am Mass ⌀25 steht kein Zeichen. Dann gilt der Standard LP. Der Kollege will überall GG. Frage dich: Wo gilt ein Eintrag für die ganze Zeichnung?', hebe(b, '⌀25 ±0,05')],
      ['Was für alle Masse gilt, steht nur einmal. Der Ort dafür ist im oder nahe beim Schriftfeld.', dazu(b, (s) => marke(s, 384, 206, 246, 142))],
      ['Dort steht ein Verweis auf die Norm für lineare Grössenmasse. Dahinter kommt das Symbol des Merkmals, das neu Standard ist: GG.', kopf(false)],
      ['Also: <b>Mit Verweis auf die Norm und dem Symbol im oder nahe dem Schriftfeld.</b>', kopf(true)],
      ['Damit ändert sich die Bedeutung von ⌀25 ±0,05, obwohl am Mass nichts steht. Ausgewertet wird jetzt der Ausgleichszylinder GG statt LP.', hebe(kopf(false), '⌀25 ±0,05', 'GG')],
      ['Das Symbol an jedem einzelnen Mass wäre möglich, legt aber nichts für die ganze Zeichnung fest. Ein vergessenes Mass hätte weiter den Standard LP.', () => zeichnungsblatt({ teil: 'welle', spez: ['⌀25 ±0,05', '(GG)'] })],
    ]);
  },

  m24: () => {
    const b = roh('m24', {});
    return E([
      ['Hinter der Toleranz steht ein Schrägstrich und eine 5. Die Leiste ist 120 mm lang. Wozu könnte die 5 gehören?', b],
      ['Der Schrägstrich heisst: nur ein Teilstück mit dieser Länge betrachten. Die 5 ist die Länge des Teilstücks in mm.', fenster({ teil: 21, lagen: [90], len: '5', mass: ['20 ±0,1/5'], unten: 'ein Teilstück von 5 mm' })],
      ['Wo das Teilstück liegt, steht nirgends. Darum darfst du es überall hinschieben. An jedem Ort muss 20 ±0,1 stimmen.', fenster({ teil: 21, lagen: [90, 190, 310, 430, 530], len: '5', unten: 'überall möglich' })],
      ['Also: <b>Es gilt in jedem beliebigen Teilbereich der Länge 5 mm.</b>', mitZeilen(fenster({ teil: 21, lagen: [90, 190, 310, 430, 530], len: '5', unten: 'überall möglich' }), ['/5 = beliebiges Stück von 5 mm'], { resultat: true })],
      ['Eine feste Stelle wäre etwas anderes. Dafür brauchst du Anfang und Ende, zum Beispiel A und B, und Masse im Kästchen für die Lage.', fenster({ fest: [250, 360], unten: 'fester Bereich, das wäre A bis B', farbe: C.GRAU })],
    ]);
  },

  m25: () => {
    const b = roh('m25', {});
    return E([
      ['Am Kegel sind zwei Messrichtungen eingezeichnet. Beide messen zwischen zwei Punkten. Welche ist gemeint? Aus dem Mass allein weisst du es nicht.', b],
      ['Pfeil 1 steht quer zur Achse. Pfeil 2 steht quer zur oberen Mantellinie. Du bekommst zwei verschiedene Werte.', hebe(b, '1', '2')],
      ['Auch bei einem Zylinder kann die Richtung unklar sein: Dieser Bund ist im Durchmesser viel grösser als in der Breite.', bundRichtung('', 'Bund: grosser ⌀, kleine Breite')],
      ['Ein Hüllzylinder hat hier kaum Führung. Er kann kippen. Dann misst du in einer falschen Richtung.', bundRichtung('schief', 'ohne Richtung: nicht eindeutig')],
      ['Der Richtungselement-Indikator legt die Richtung zu einem Bezug fest. Du brauchst ihn, <b>wenn das Merkmal eine zusätzliche Nebenbedingung der Richtung erfüllen muss</b>.', bundRichtung('gerade', 'Richtung zum Bezug A festgelegt')],
      ['«Bei jedem Grössenmass» stimmt nicht. Ein langer Zylinder gibt seine Richtung selbst vor. Und die Regel hängt nicht davon ab, ob LP, GN oder GX dabei steht.', schnitte('', { unten: 'langer Zylinder: Richtung ist klar' })],
    ]);
  },

  m52: (p: { i: number; d: number; t: string }) => {
    const id = MIDS[p.i], b = roh('m52', p), M = `⌀${p.d} ${p.t}`, T = p.t === '±0,1' ? 10 : 5, O = h2(p.d * 100 + T), U = h2(p.d * 100 - T);
    const GN = quer({ kreise: ['GN'], text: ['GN', 'Die höchsten Punkte', 'bestimmen den Kreis.'], unten: [['kleinster Kreis aussen', C.V]] });
    const start = (z: string, vorn = ''): [string, Bild] => [`Lies von links nach rechts. ${vorn ? `Vorne steht ${vorn}, dann` : 'Zuerst'} Mass und Toleranz: ${l(M)}. Dann folgen die Zusätze. Gesucht ist die Bedeutung von «${z}».`, b];
    const F: Record<MId, [string, Bild][]> = {
      E: [
        start('Ⓔ'),
        [`Rechne die Grenzmasse: höchstens ${O} mm, mindestens ${U} mm. Bei der Welle ist ${O} mm die Seite mit viel Material.`, material({ mms: `${O} mm`, lms: `${U} mm`, wo: 'mms' })],
        [`Ⓔ legt eine gerade Hülle mit genau diesem Mass um das Teil: ${v(`${O} mm`)}. Das Teil darf sie nirgends durchstossen.`, krumm({ zyl: 'aussen', oben: `Hülle ⌀${O}` })],
        ['Also: <b>Die Hülle mit dem Maximum-Material-Mass gilt.</b> Zusätzlich darf kein Zweipunktmass zu klein sein.', krumm({ zyl: 'aussen', lp: true, oben: `Hülle ⌀${O}`, unten: `LP mindestens ${U} mm` })],
        ['«Die Elemente gelten zusammen als ein Element» wäre CT. Dafür müsste vorne eine Anzahl stehen, zum Beispiel 2×. Hier gibt es nur einen Zylinder.', bunde({ n: 2, huelle: 'gemeinsam', oben: [`2× ${M}`, '(E)', 'CT'], unten: 'zum Vergleich: CT', farbe: C.GRAU })],
      ],
      L: [
        start('/10'),
        ['Der Schrägstrich mit einer Zahl nennt eine Länge. Es wird also nicht der ganze Zylinder auf einmal betrachtet, sondern ein Stück von 10 mm.', fenster({ teil: 60, lagen: [110], len: '10', achse: true, mass: [M, '(GG)', '/10'], unten: 'ein Stück von 10 mm' })],
        ['Eine Lage steht nicht dabei. Darum: <b>Gilt in jedem beliebigen Teilstück dieser Länge.</b>', fenster({ teil: 60, lagen: [80, 200, 350, 500], len: '10', achse: true, unten: 'überall möglich' })],
        [SYM_ERKL.GG, quer({ kreise: ['GG'], text: ['GG', 'Der Kreis gleicht alle', 'Abweichungen aus.'], unten: [['GG, Ausgleich', C.R]] })],
        ['Nicht verwechseln: ACS gilt für jeden Querschnitt, also für eine Scheibe ohne Länge. /10 gilt für ein Stück mit 10 mm Länge.', schnitte('ACS', { unten: 'zum Vergleich: ACS' })],
      ],
      ACS: [
        start('ACS'),
        ['A = «any», beliebig. CS = «cross section», Querschnitt. Ein Querschnitt liegt quer zur Achse.', schnitte('ACS', { n: 1 })],
        ['Also: <b>Gilt in jedem beliebigen Querschnitt.</b> Jeder Schnitt wird einzeln ausgewertet, und jeder muss stimmen.', schnitte('ACS', { unten: 'jeder Querschnitt muss stimmen' })],
        [SYM_ERKL.GN, GN],
        ['Der festgelegte Querschnitt wäre SCS. Dann stünde ein Mass im Kästchen dabei, das die Stelle angibt. Hier ist die Stelle frei.', schnitte('SCS', { unten: 'zum Vergleich: SCS' })],
      ],
      ALS: [
        start('ALS'),
        ['A = «any», beliebig. LS = «longitudinal section», Längsschnitt. Er enthält die Achse und läuft der Länge nach.', schnitte('ALS', { n: 1 })],
        ['Also: <b>Gilt in jedem beliebigen Längsschnitt.</b> Du drehst den Schnitt um die Achse. In jeder Lage muss die Angabe stimmen.', schnitte('ALS', { unten: 'jeder Längsschnitt muss stimmen' })],
        ['b) GN: Im Längsschnitt wird aussen eine Gerade an die höchsten Punkte gelegt, so eng wie möglich. Also: <b>Kleinstes umschriebenes Geometrieelement.</b> GX wäre das Gegenteil, nämlich von innen.', gnLaengs],
        ['Der beliebige Querschnitt wäre ACS. Merke dir den mittleren Buchstaben: L = längs, C = quer («cross»).', schnitte('ACS', { unten: 'zum Vergleich: ACS' })],
      ],
      CT: [
        start('CT', '2×'),
        ['2× nennt die Anzahl: Die Welle hat zwei gleiche Bunde. Mit 2× allein hätte jeder Bund seine eigene Hülle.', bunde({ n: 2, huelle: 'einzeln', oben: [`2× ${M}`, '(E)'], unten: 'ohne CT: zwei Hüllen' })],
        ['CT am Schluss fasst sie zusammen: <b>Die Elemente gelten zusammen als ein Element.</b> Es gibt nur noch eine gemeinsame Hülle.', bunde({ n: 2, huelle: 'gemeinsam', oben: [`2× ${M}`, '(E)', 'CT'], unten: 'mit CT: eine Hülle für beide', farbe: C.M })],
        [`Wegen Ⓔ hat diese Hülle das Maximum-Material-Mass ⌀${O}. Sind die Bunde zu stark gegeneinander versetzt, passen sie nicht mehr hinein.`, mitZeilen(bunde({ n: 2, huelle: 'gemeinsam', unten: `gemeinsame Hülle ⌀${O}`, farbe: C.M }), [`${p.d} + ${h2(T)} = ${O} mm`])],
        ['«Gilt für zwei einzelne Elemente» wäre die Angabe 2× ohne CT. Und UF stünde am Anfang der Angabe, nicht am Schluss.', bunde({ n: 2, huelle: 'einzeln', unten: 'das wäre 2× ohne CT', farbe: ROT })],
      ],
      UF: [
        start('UF', 'UF und 3×'),
        ['UF steht ganz vorne, dann 3×. Die Welle hat drei Bunde. Zwischen den Bunden ist sie dünner, der Zylinder ist also unterbrochen.', bunde({ n: 3, oben: ['UF', `3× ${M}`, '(GN)'], unten: 'drei Teilflächen' })],
        ['UF = «united feature», vereinigtes Element: <b>Die Teilflächen werden zu einem Element vereinigt.</b> Du denkst dir die Lücken weg.', bunde({ n: 3, huelle: 'gemeinsam', oben: ['UF', `3× ${M}`, '(GN)'], unten: 'ein einziger Zylinder', farbe: C.M })],
        [SYM_ERKL.GN, bunde({ n: 3, huelle: 'gemeinsam', unten: 'GN: kleinster Zylinder um alle drei' })],
        ['«Gilt für drei einzelne Elemente» wäre 3× ohne UF. Dann hätte jeder Bund seinen eigenen Zylinder.', bunde({ n: 3, huelle: 'einzeln', unten: 'das wäre 3× ohne UF', farbe: ROT })],
      ],
      F: [
        start('Ⓕ'),
        ['Ⓕ steht für «free state», freier Zustand. Das ist wichtig bei dünnen Teilen, die sich beim Spannen verformen.', zustand({ frei: false, oben: 'gespannt', unten: 'Spannkräfte verformen das Teil' })],
        ['Also: <b>Gilt im freien Zustand, ohne Einspannkräfte.</b> Gemessen wird das Teil so, wie es von selbst daliegt.', zustand({ frei: true, oben: 'freier Zustand', unten: 'gemessen ohne Spannkräfte' })],
        [SYM_ERKL.SA, saBild(p.d)],
        ['Zusammen gelesen: LP misst an vielen Stellen, SA nimmt den Mittelwert davon, und Ⓕ sagt, dass dabei nichts gespannt ist. Die Hülle wäre Ⓔ, nicht Ⓕ.', hebe(b, 'LP', 'SA', 'F')],
      ],
      Z: [
        start('A ↔ B'),
        ['A und B sind zwei Stellen an der Welle. Suche sie im Bild: Zwei kurze Linien rechts am Teil zeigen, wo sie liegen.', hebe(b, 'A', 'B')],
        ['Der Doppelpfeil heisst «zwischen». Also: <b>Gilt nur im Bereich zwischen A und B.</b> Ausserhalb gilt diese Angabe nicht.', fenster({ fest: [170, 470], achse: true, mass: [M, 'A', '<>', 'B'], unten: 'nur hier gilt die Angabe' })],
        [`In diesem Bereich muss jedes Zweipunktmass zwischen ${U} mm und ${O} mm liegen. Der Bereich ist fest, seine Lage legen Masse im Kästchen fest.`, mitZeilen(fenster({ fest: [170, 470], achse: true, unten: 'fester Bereich' }), [`${U} mm bis ${O} mm`])],
        ['«In jedem beliebigen Teilstück» wäre etwas anderes. Dafür stünde ein Schrägstrich mit einer Länge, zum Beispiel /10. Das Stück dürfte dann überall liegen.', fenster({ teil: 60, lagen: [80, 200, 350, 500], len: '10', achse: true, unten: 'zum Vergleich: /10' })],
      ],
    };
    return E(F[id], { falle: 'Die Reihenfolge der Zeichen überlesen. Anzahl und UF stehen vorne, ACS, ALS, /Länge, CT und Ⓕ hinten.' });
  },

  m57: () => {
    const b = roh('m57', {});
    return E([
      ['Am Mass ⌀25 steht kein Ⓔ. Über dem Schriftfeld steht aber eines. Frage dich: Für welche Masse der Zeichnung gilt dieser Eintrag?', hebe(b, 'E')],
      ['Ein Eintrag beim Schriftfeld gilt für die ganze Zeichnung. Er ersetzt den Standard. Darum muss Ⓔ nicht mehr an jedem Mass stehen.', dazu(hebe(b, /Lineare Grössenmasse/), (s) => { marke(s, 72, 58, 226, 30); haken(s, 324, 72, 0.9); })],
      ['Ⓔ ist die Hüllbedingung. Für die Welle ⌀25 ±0,05 heisst das: Sie muss in eine gerade Hülle ⌀25,05 passen.', krumm({ zyl: 'aussen', oben: 'Hülle ⌀25,05', unten: 'LP mindestens 24,95 mm' })],
      ['Eine Hülle geht nur bei einfachen Masselementen: Zylinder, und zwei parallele Flächen, die sich gegenüberliegen.', tafel(['zylinder', 'platte', 'stufe', 'kegel'], [true, true, false, false], { zeig: 2 })],
      ['Also: <b>Für alle einfachen Masselemente gilt die Hülle.</b> Es ist egal, ob eine Passung dabei steht oder nur ±0,05.', dazu(tafel(['zylinder', 'platte', 'stufe', 'kegel'], [true, true, false, false], { zeig: 2 }), (s) => marke(s, 4, 28, 314, 190))],
      ['Stufenabstände und Winkel sind keine einfachen Masselemente. Dort gilt die Hülle nicht, auch wenn der Eintrag auf der Zeichnung steht.', tafel(['zylinder', 'platte', 'stufe', 'kegel'], [true, true, false, false], { zeig: 4 })],
    ]);
  },
};
