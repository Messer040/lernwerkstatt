// Bild-Erklärung Karte «Probeklausur»: svk1–svk10.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as G from '../../zeichnung/gewinde/bilder-mw';
import { bohrFolge, flanke, kernloch, schief, weg } from '../../zeichnung/gewinde/erklaerung-bilder';
import { ALLES, abfall, antrieb, balken, bildVon, g, gelbFeld, kegelig, mutterFeld, querschnitt, rampen, setzen, tab, teile, vierSchrauben, zeig, zugkurve, zugstab } from './erklaerung-bilder';
import * as B from './bilder';
import * as BM from './bilder-mw';
import { REGEL, mutterKlasse, re, rm, ziffern, type Gewinde, type Klasse } from './rechnen';

const R1 = { resultat: true };
type P = [string, Bild];
const V = (art: B.VerbArt, titel = 'Schraubverbindung', o: Parameters<typeof B.verbindung>[0] = {}): Bild => () => B.verbindung({ art, titel, ...o });
/** Aussagen einer richtig/falsch-Aufgabe mit ihrer Lösung. */
const aussagen = (id: string, p: unknown): { t: string; w: boolean }[] => (ALLES.find((t) => t.id === id)!.asks(p) as unknown as { k: string; opts: string[]; a: number }[]).map((a) => ({ t: a.k.replace(/^[a-d]\) /, ''), w: a.opts[a.a] === 'richtig' }));
const satz = (i: number, t: string, w: boolean, grund: string) => `${'abcd'[i]}) «${t}» ${grund} Also <b>${w ? 'richtig' : 'falsch'}</b>.`;

const GEW: [string, string, Bild][] = [
  ['Ein Linksgewinde', 'LH steht am Ende der Bezeichnung und heisst «left-hand». Bei Rechtsgewinde steht nichts.', teile([['M12', 'Gewinde'], ['LH', 'linksgängig']], 1)],
  ['Ein Gewinde ohne', 'Rechts ist der Normalfall, darum schreibt man ihn nicht an. Nur links bekommt einen Zusatz: LH.', teile([['M12', 'rechtsgängig'], ['LH', 'nur bei links']], 0)],
  ['Das kegelige', 'Ein Kegel wird beim Eindrehen immer enger. Die Flanken pressen sich zusammen, und der Spalt geht zu.', kegelig()],
  ['Das zylindrische', 'Bei G bleibt der ⌀ überall gleich. Zwischen den Flanken bleibt ein feiner Spalt. Es braucht ein Dichtmittel.', () => G.profile(['G'], { namen: ['zylindrisch: Spalt bleibt'] })],
  ['Das Sägen', 'Eine Flanke steht fast senkrecht zur Achse. Sie nimmt die Kraft auf, ohne die Mutter aufzuspreizen. In die andere Richtung geht das nicht.', flanke('A')],
  ['Mehrgängige', 'Mehrere Gänge laufen nebeneinander. Eine Umdrehung schiebt darum um mehrere Teilungen weiter.', () => G.gaenge(3, { P: 'P', Ph: 'P_h' })],
  ['Bei einem dreig', 'Nach einer Umdrehung bist du drei Teilungen weiter: P_h = 3 · P. Gleich gross sind sie nur bei einem Gang.', () => G.gaenge(3, { P: 'P', Ph: 'P_h = 3 · P' })],
  ['Beide Pedale', 'Links dreht das Pedal andersherum als rechts. Ein Rechtsgewinde würde sich dort beim Fahren lösen. Darum hat das linke ein Linksgewinde.', () => G.pedale({ loesung: true })],
];
const G1: [number, number, number, number] = [328, 226, 560, 250], G2: [number, number, number, number] = [328, 201, 560, 226];
const SCH: [string, string, Bild][] = [
  ['Bei einer angez', 'Die Schraube wird länger, die Mutter kürzer. Nur an der Auflage passen die Gänge noch gut. Das Buch nennt 32 % für Gang 1.', gelbFeld(() => BM.kraftverteilung({ werte: true }), G1)],
  ['Alle Gewinde', 'Vergleiche die Balken. Gang 1 trägt 32 %, Gang 2 trägt 25 %. Oben bleibt fast nichts.', gelbFeld(() => BM.kraftverteilung({ werte: true }), G1, G2)],
  ['Innensechsrund', 'Der Bit sitzt satt und drückt sich nicht heraus. Ein Roboter muss nur drehen, nicht stossen.', antrieb(1)],
  ['Beim Kreuz', 'Die Flanken sind schräg. Beim Drehen schieben sie den Schraubendreher heraus. Du musst dagegen drücken.', antrieb(2)],
  ['Eine Passschraube', 'Ihr Schaft füllt die geriebene Bohrung. Eine Querkraft liegt sofort am Schaft an, ohne Rutschen.', zeig(V('pass'), 'schaft')],
  ['Eine Dehnschraube', 'Der dünne Schaft federt. Das nützt bei wechselnder Last und langer Schraube. Bei ruhiger Last braucht es ihn nicht.', zeig(V('dehn'), 'dehn')],
  ['Ein Gewindestift', 'Er hat keinen Kopf und verschwindet ganz im Gewinde. Seine Spitze drückt auf die Welle und hält den Ring fest.', stellring()],
  ['Eine Senkschraube', 'Der Kopf ist ein Kegel. Er sitzt in einer passenden Senkung und schliesst mit der Oberfläche ab.', vierSchrauben(3)],
];
function stellring(): Bild {
  return dazu(() => B.verbindung({ art: 'pass', titel: 'Stellring mit Gewindestift' }), (s) => {
    const defs = s.querySelector('defs'), mid = s.getAttribute('data-mid');
    [...s.children].forEach((c) => { if (c !== defs) c.remove(); });
    const NS = 'http://www.w3.org/2000/svg';
    const e = (n: string, a: Record<string, string | number>, t?: string) => { const x = document.createElementNS(NS, n); Object.entries(a).forEach(([k, v]) => x.setAttribute(k, String(v))); if (t) x.textContent = t; s.append(x); };
    const st = { stroke: '#1b2430', 'stroke-width': 2.2 };
    e('rect', { x: 60, y: 170, width: 480, height: 80, fill: '#a9cbef', ...st }); // Welle
    for (const [y, h] of [[90, 80], [250, 60]]) for (const [x, w] of (y === 90 ? [[220, 64], [316, 64]] : [[220, 160]])) e('rect', { x, y, width: w, height: h, fill: mid ? `url(#${mid}hat)` : '#ddd', ...st });
    e('rect', { x: 284, y: 104, width: 32, height: 52, fill: '#ffd84d', ...st }); e('polygon', { points: '284,156 316,156 306,170 294,170', fill: '#ffd84d', ...st });
    for (const x of [289, 311]) e('line', { x1: x, y1: 104, x2: x, y2: 156, stroke: '#1b2430', 'stroke-width': 1.1 });
    e('line', { x1: 40, y1: 210, x2: 560, y2: 210, stroke: '#667085', 'stroke-width': 1.1, 'stroke-dasharray': '16 4 3 4' }); e('line', { x1: 300, y1: 84, x2: 300, y2: 320, stroke: '#667085', 'stroke-width': 1.1, 'stroke-dasharray': '16 4 3 4' });
    e('text', { x: 400, y: 130, 'font-size': 20, fill: '#1b2430' }, 'Stellring'); e('text', { x: 440, y: 196, 'font-size': 20, fill: '#1b2430' }, 'Welle'); e('text', { x: 40, y: 130, 'font-size': 20, 'font-weight': 700, fill: '#1b2430' }, 'Gewindestift');
    e('line', { x1: 182, y1: 124, x2: 284, y2: 126, stroke: '#1b2430', 'stroke-width': 1.2 });
  });
}
const finde = (L: [string, string, Bild][], t: string) => L.find((q) => t.startsWith(q[0]))!;
const ARTEN: { n: string; art: B.VerbArt; bau: string; zeigt: Bild }[] = [
  { n: 'Durchsteckschraube', art: 'durchsteck', bau: 'Kopf oben, Mutter unten, beide Löcher glatt', zeigt: zeig(V('durchsteck'), 'kopf', 'mutter') },
  { n: 'Einziehschraube', art: 'kopf', bau: 'Kopf oben, Gewinde im unteren Teil, keine Mutter', zeigt: zeig(V('kopf'), 'kopf', 'gewUnten') },
  { n: 'Stiftschraube', art: 'stift', bau: 'kein Kopf, oben eine Mutter, unten im Gehäuse eingeschraubt', zeigt: zeig(V('stift'), 'stiftMutter', 'gewUnten') },
];
const MUT = ['hut', 'fluegel', 'nut', 'ring', 'klemmteil'] as B.MutterArt[];
const MTXT: Partial<Record<B.MutterArt, [string, string, string]>> = {
  hut: ['Das Bolzenende muss zugedeckt sein. Suche eine Mutter, die oben geschlossen ist.', 'Die Kappe deckt das Gewinde ganz zu.', 'eine geschlossene Kappe'],
  fluegel: ['Suche etwas, das man mit den Fingern greifen kann.', 'Die zwei Flügel ersetzen den Schlüssel.', 'zwei Flügel'],
  nut: ['Axiales Spiel stellt man fein ein, und die Mutter sitzt auf einer Welle. Suche Nuten am Umfang.', 'Der Hakenschlüssel greift in die Nuten und dreht sie fein.', 'Nuten am Umfang'],
  ring: ['Zum Aufhängen braucht der Haken eine Öse. Suche einen grossen Ring.', 'In den Ring hängt man den Haken ein.', 'einen grossen Ring'],
  klemmteil: ['Bei Erschütterung muss etwas bremsen. Suche einen eingesetzten Ring oben in der Mutter.', 'Der Kunststoffring klemmt auf dem Gewinde und bremst.', 'einen Klemmring aus Kunststoff'],
};
const KIND: Record<'durchsteck' | 'kopf' | 'stift', number> = { durchsteck: 0, kopf: 1, stift: 2 };

export const KLAUSUR_SCHRITTE: SchrittMap = {
  svk1: () => E([
    [gegGes('Bezeichnungen am Gewinde', 'Prinzip, Steigung P und Passgrössen'), bildVon('svk1', {})],
    ['Schneide ein Papierdreieck aus und wickle es um einen Stift. Die schräge Kante wird zur Schraubenlinie. Abgewickelt siehst du wieder die Rampe.', () => G.schraubenlinie({ P: 'P', U: 'Umfang' })],
    ['a) Auf einer flachen Rampe schiebst du mit wenig Kraft eine grosse Last hoch. Richtig: <b>schiefe Ebene, um einen Zylinder gewickelt</b>. Der Hebel ist nur der Schlüssel, nicht das Gewinde.', () => B.ebene({ alpha: 'φ' })],
    ['b) Einmal rundherum, und du bist eine Rampenhöhe weiter. Diese Höhe misst man längs der Achse. Richtig: <b>der Weg längs der Achse bei einer Umdrehung</b>. Der Weg am Umfang ist die Grundseite der Rampe.', () => G.gaenge(1, { P: 'P' })],
    ['c) Mutter und Schraube berühren sich an den Flanken. Dort muss alles zusammenpassen. Richtig: <b>Flankendurchmesser, Steigung, Flankenwinkel</b>.', hebe(() => G.bezeichnungen(), 'd_2', 'P', '60°')],
    ['«Kerndurchmesser, Gewindetiefe, Schlüsselweite» ist falsch. Am Kern bleibt immer etwas Luft. Die Schlüsselweite gehört zum Kopf.', () => G.bezeichnungen()],
  ]),

  svk2: (p: { d: number; P: number; n: number; u: number }) => {
    const Ph = p.n * p.P, s = p.u * Ph, b = bildVon('svk2', p), name: [string, string][] = [['Tr', 'Trapezgewinde'], [String(p.d), 'Nenn-⌀'], [`×${Ph}`, 'Steigung P_h'], [`P${p.P}`, 'Teilung']];
    return E([
      [gegGes(`Tr${p.d}×${Ph} (P${p.P}), ${p.u} Umdrehungen`, 'Nenn-⌀, Gangzahl n, Weg s und Einsatz'), b],
      [`Zerlege zuerst den Namen. Jede Zahl hat ihren festen Platz.`, teile(name)],
      [`a) Direkt nach Tr steht der Nenndurchmesser: ${l(`d = ${p.d} mm`)}.`, teile(name, 1)],
      [`b) P_h ist der Weg pro Umdrehung, P der Abstand von Gang zu Gang. Wie oft passt P in P_h? ${eq(`n = ${Ph} mm : ${p.P} mm = ${p.n}`)} Gänge.`, mitZeilen(() => G.gaenge(p.n, { P: `P = ${p.P}`, Ph: `P_h = ${Ph}` }), [`n = ${Ph} : ${p.P} = ${p.n}`], R1)],
      [`c) Für den Weg zählt P_h, nicht P. ${eq(`${l('s')} = ${p.u} · ${Ph} mm = ${l(`${s} mm`)}`)}`, weg(p.u, `${Ph}`, `s = ${p.u} · ${Ph} = ${s} mm`)],
      ['d) Viel Weg mit wenig Drehen ist der Vorteil. Richtig: <b>bei Spindeln und Verschlüssen, die sich schnell bewegen sollen</b>. Befestigungsschrauben brauchen das Gegenteil, eine kleine Steigung. Sonst lösen sie sich leichter.', balken('Weg bei einer Umdrehung', [['eingängig', p.P, `${p.P} mm`], [`${p.n}-gängig`, Ph, `${Ph} mm`, '#ffd84d']])],
      [`Kontrolle: Eingängig wären es nur ${eq(`${p.u} · ${p.P} mm = ${p.u * p.P} mm`)}. Mal ${p.n} Gänge gibt das ${s} mm.`, weg(p.u, `${p.P}`, `eingängig: ${p.u * p.P} mm`)],
    ]);
  },

  svk3: (p: { d: Gewinde; P: number }) => {
    const ab = 1.2269 * p.P, d3 = p.d - ab, R = REGEL[p.d], b = bildVon('svk3', p);
    return E([
      [gegGes(`M${p.d} (${l(`P = ${g(R.P)} mm`)}) und M${p.d}×${g(p.P)}`, 'd_3 vom Feingewinde und der Vergleich'), b],
      ['Beide haben aussen den gleichen ⌀. Beim Feingewinde liegen die Gänge aber enger. Dann sind sie auch weniger tief.', b],
      [`a) Die Gewindetiefe geht auf beiden Seiten weg. Zusammen sind das ${eq(`1,2269 · ${g(p.P)} mm = ${fmt(ab, 4)} mm`)}`, balken('Was vom Durchmesser bleibt', [['d', p.d, `${p.d} mm`], ['geht weg', ab, `${fmt(ab, 4)} mm`, '#f0d3d3']])],
      [`Vom Nenndurchmesser abziehen: ${eq(`${l('d_3')} = ${p.d} mm − ${fmt(ab, 4)} mm = ${l(`${fmt(d3, 2)} mm`)}`)}`, querschnitt(p.d, (Math.PI / 4) * d3 * d3, `d_3 = ${fmt(d3, 2)} mm`, 'Kern:')],
      [`b) Das Regelgewinde hat nach Tabelle d_3 = ${fmt(R.d3, 2)} mm. Flache Gänge lassen mehr Kern stehen. Richtig: <b>grösser als beim Regelgewinde</b>.`, balken('Kern-⌀ im Vergleich', [[`M${p.d}`, R.d3, `${fmt(R.d3, 2)} mm`], [`M${p.d}×${g(p.P)}`, d3, `${fmt(d3, 2)} mm`, '#ffd84d']])],
      ['c) Der Nenn-⌀ steht bei beiden vorne im Namen. Beide sind metrisch, also 60°. Richtig: <b>beide gleich</b>. Kleiner sind nur Steigung und Tiefe.', tab('Regelgewinde und Feingewinde', [['', `M${p.d}`, `M${p.d}×${g(p.P)}`], ['Nenn-⌀', `${p.d}`, `${p.d}`], ['Winkel', '60°', '60°'], ['Steigung', g(R.P), g(p.P)]], [170, 170, 170])],
      ['d) Eine flache Rampe hält besser. Die Mutter rutscht nicht von selbst hinunter. Richtig: <b>das Feingewinde, sein Steigungswinkel ist kleiner</b>.', rampen(R.P, p.P, 2)],
      [`Kontrolle: Zieh auch beim Regelgewinde ab: ${eq(`${p.d} − 1,2269 · ${g(R.P)} = ${fmt(p.d - 1.2269 * R.P, 2)} mm`)}. Das passt zur Tabelle. Die Formel gilt für beide.`, mitZeilen(b, [`${p.d} − 1,2269 · ${g(R.P)} = ${fmt(p.d - 1.2269 * R.P, 2)} mm`])],
    ]);
  },

  svk4: (p: unknown) => E([
    [gegGes('drei Gewindeprofile und vier Aussagen', 'richtig oder falsch'), bildVon('svk4', p)],
    ...aussagen('svk4', p).map((a, i): P => { const q = finde(GEW, a.t); return [satz(i, a.t, a.w, q[1]), q[2]]; }),
  ]),

  svk5: () => E([
    [gegGes('die abgewickelte Gewinderampe', 'Vergleich der Gewinde und Grund für die Selbsthemmung'), bildVon('svk5', {})],
    ['Überlege, was jedes Gewinde soll. Das eine soll fest sitzen. Das andere soll leicht laufen und viel Weg machen.', tab('Zwei Aufgaben', [['Gewinde', 'Aufgabe', 'Beispiel'], ['Befestigung', 'halten', 'M16'], ['Bewegung', 'laufen', 'Tr16×4']], [190, 160, 160])],
    ['a) M hat 60° und eine kleine Steigung, Tr nur 30° und eine grosse. Richtig: <b>Flankenwinkel grösser, Steigung kleiner</b>.', () => G.profile(['M', 'Tr'], { winkel: true, namen: ['Befestigung', 'Bewegung'] })],
    ['«Flankenwinkel kleiner, Steigung grösser» beschreibt das Bewegungsgewinde. Lies genau, nach welchem gefragt ist.', () => G.profile(['Tr'], { winkel: true, namen: ['nur Bewegungsgewinde'] })],
    ['b) Die Last hat einen kleinen Teil, der die Rampe hinunter zieht. Das ist der Hangabtrieb F_H.', schief(8, ['H'])],
    ['Dagegen wirkt die Reibung. Bei flacher Rampe ist sie grösser. Richtig: <b>Die Reibkraft ist grösser als die Hangabtriebskraft.</b> Das heisst Selbsthemmung.', schief(8, ['H', 'R'])],
    ['«Die Reibkraft ist kleiner als die Hangabtriebskraft» gälte bei sehr steiler Rampe. Dann drehte die Mutter von selbst hinunter.', schief(22, ['H'])],
  ]),

  svk6: (p: { d: Gewinde; b: number; t: number }) => {
    const P0 = REGEL[p.d].P, k = p.d - P0, b = bildVon('svk6', p), n: [string, string][] = [[`M${p.d}`, 'Gewinde'], [`×${p.b}`, 'Gewindelänge'], [`/${p.t}`, 'Bohrtiefe']];
    return E([
      [gegGes(`M${p.d}×${p.b}/${p.t}, ${l(`P = ${g(P0)} mm`)}`, 'Kernloch-⌀, Bohrtiefe und der Grund'), b],
      ['Zuerst bohrst du ein glattes Loch. Danach schneidet der Gewindebohrer die Gänge in die Wand. Also muss das Loch kleiner sein als das Gewinde.', bohrFolge(3)],
      [`a) Faustregel: Nenn-⌀ minus Steigung. ${eq(`${p.d} mm − ${g(P0)} mm = ${l(`${g(k)} mm`)}`)}`, kernloch(p.d, P0, { m: `M${p.d}`, k: `⌀${g(k)}` })],
      [`b) Lies die Zahl nach dem Schrägstrich: ${l(`${p.t} mm`)}. Die ${p.b} davor ist nur die nutzbare Gewindelänge.`, teile(n, 2)],
      [`c) Unten bleiben ${eq(`${p.t} mm − ${p.b} mm = ${p.t - p.b} mm`)} ohne Gewinde. Richtig: <b>Der Gewindebohrer hat vorne einen Anschnitt, und die Späne brauchen Platz.</b>`, hebe(b, String(p.b), String(p.t))],
      ['«Die Schraube dehnt sich beim Anziehen, und ihr Ende braucht diesen Platz» ist falsch. Sie wird nur um Hundertstel länger. Es geht um das Werkzeug.', bohrFolge(3)],
      [`Kontrolle: Bohrer plus Steigung muss wieder M${p.d} geben. ${eq(`${g(k)} mm + ${g(P0)} mm = ${p.d} mm`)}`, mitZeilen(kernloch(p.d, P0, { m: `M${p.d}`, k: `⌀${g(k)}` }), [`${g(k)} + ${g(P0)} = ${p.d} mm`])],
    ]);
  },

  svk7: (p: { b: number; i: number }) => {
    const A = ARTEN[KIND[(['durchsteck', 'kopf', 'stift'] as const)[p.b]]], C0 = ARTEN[p.i], F = ARTEN[(p.i + 1) % 3], N = ARTEN[(p.b + 1) % 3];
    const grund = ['Beide Seiten sind frei. Du steckst die Schraube durch und hältst hinten die Mutter.', 'Hinten kommst du nicht heran. Das dicke Gehäuse bekommt darum selbst ein Gewinde.', 'Man löst oft, und Guss ist spröde. Der Stift bleibt stecken, das Innengewinde wird geschont.'][p.i];
    const nein = ['«Einziehschraube» wäre hier Mehrarbeit. Du müsstest ein Gewinde in den Flansch schneiden.', '«Stiftschraube» lohnt sich hier nicht. Von häufigem Lösen steht nichts im Text.', '«Durchsteckschraube» geht nicht. Hinter dem Gehäuse ist kein Platz für die Mutter.'][p.i];
    return E([
      [gegGes('das Schnittbild und eine Einbausituation', 'Art im Bild und passende Art'), bildVon('svk7', p)],
      [`a) Frage dich: Gibt es oben einen Kopf? Wo sitzt die Mutter? Hier siehst du: ${A.bau}. Richtig: <b>${A.n}</b>.`, A.zeigt],
      [`Zum Vergleich die ${N.n}: ${N.bau}. Das passt nicht zum Bild.`, N.zeigt],
      [`b) Jetzt zählt nur der Text. ${grund} Richtig: <b>${C0.n}</b>.`, C0.zeigt],
      [nein, F.zeigt],
    ]);
  },

  svk8: (p: unknown) => E([
    [gegGes('vier Aussagen zu Schrauben', 'richtig oder falsch'), bildVon('svk8', p)],
    ...aussagen('svk8', p).map((a, i): P => { const q = finde(SCH, a.t); return [satz(i, a.t, a.w, q[1]), q[2]]; }),
  ]),

  svk9: (p: { r: number[]; z: number }) => {
    const b = bildVon('svk9', p), i = p.z, a = MUT[p.r[i]], j = (i + 1) % p.r.length, c = MUT[p.r[j]];
    return E([
      [gegGes('Aufgabe der Mutter und vier Bilder', 'Name der Mutter'), b],
      [MTXT[a]![0], V('durchsteck', 'Hier sitzt die Mutter')],
      [`Bild ${'ABCD'[i]} passt. ${MTXT[a]![1]} Richtig: <b>${B.MUTTER_NAME[a]}</b>.`, mutterFeld(b, i)],
      [`Bild ${'ABCD'[j]} hat ${MTXT[c]![2]}. Das ist die ${B.MUTTER_NAME[c]}. Sie hat eine andere Aufgabe.`, mutterFeld(b, j)],
    ]);
  },

  svk10: (p: { kl: Klasse; d: Gewinde }) => {
    const [a, b] = ziffern(p.kl), Re = re(p.kl), S0 = REGEL[p.d].S, F = Re * S0, m = mutterKlasse(p.kl), bild = bildVon('svk10', p);
    return E([
      [gegGes(`M${p.d}, Klasse ${p.kl}, S = ${g(S0)} mm²`, 'Zugkraft an der Streckgrenze, Klasse der Mutter, Ursache'), bild],
      ['«Bleibend dehnen» ist das Stichwort. Das beginnt bei der Streckgrenze R_e, nicht erst beim Bruch R_m.', zugkurve({ Re, Rm: rm(p.kl), tRe: 'R_e', tRm: 'R_m', zone: 'bleibend' })],
      [`Lies R_e aus der Klasse: ${eq(`R_e = ${a} · ${b} · 10 = ${Re} N/mm²`)}`, mitZeilen(bild, [`R_e = ${a} · ${b} · 10 = ${Re} N/mm²`], R1)],
      [`a) Jeder mm² trägt bis dahin ${Re} N. ${eq(`${f('F')} = ${Re} N/mm² · ${g(S0)} mm² = ${fmt(F)} N = ${f(`${fmt(F / 1000, 2)} kN`)}`)}`, zugstab(`F = ${fmt(F / 1000, 2)} kN`, `S = ${g(S0)} mm²`, `R_e = ${Re} N/mm²`)],
      [`b) Die Mutter trägt gleich viel. Sie bekommt die erste Zahl. Richtig: <b>Klasse ${m}, sonst reisst das Gewinde der Mutter aus</b>. Die zweite Zahl ${b} gilt nur für die Streckgrenze der Schraube.`, tausche(bild, ['?', String(m)])],
      ['c) Nichts hat gedreht, und trotzdem fehlt Spannung. Also ist der Weg kürzer geworden. Richtig: <b>Setzen: Rauheiten an den Auflagen werden eingeebnet.</b>', setzen(true)],
      ['«Losdrehen: Querkräfte schieben die Teile hin und her» passt nicht. Dabei würde sich die Schraube oder Mutter drehen. Das schliesst die Frage aus.', abfall('losdrehen', 'Losdrehen: fällt ganz ab')],
      [`Kontrolle zu a): ${eq(`${fmt(F)} N : ${g(S0)} mm² = ${Re} N/mm²`)}. Das ist wieder R_e.`, balken('Grenzen der Schraube', [['R_m', rm(p.kl), `${rm(p.kl)} N/mm²`], ['R_e', Re, `${Re} N/mm²`, '#ffd84d']])],
    ]);
  },
};
