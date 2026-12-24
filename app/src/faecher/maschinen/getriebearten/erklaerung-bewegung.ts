// Bild-Erklärung: Grundlagen und ungleichförmige Getriebe nach Machine World (g48–g54).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { antwort, bildVon, endlagen, mitAchsen, rahmen, ring, tafel, w } from './erklaerung-bilder';
import { energie, kurbel, malteser, UNGLEICH, verlauf, type Energie, type Form, type Funktion, type Verlauf } from './mw/bilder';

/** g48: Vergleich Antrieb – Abtrieb. gelb = Zeile, die sich ändert. */
interface Fkt { mark: (b: Bild) => Bild; seh: string; zeilen: string[][]; gelb: number; warum: string; falsch: string; einsatz: string }
const KOPF = ['Vergleich', 'Antrieb', 'Abtrieb'];
const FKT: Record<Funktion, Fkt> = {
  drehzahl: {
    mark: (b) => ring(b, [160, 130, 46], [440, 130, 106]), seh: 'Links ist die Scheibe klein, rechts gross. Beide Drehpfeile zeigen gleich herum. Die Wellen liegen parallel.',
    zeilen: [['Bewegung', 'dreht', 'dreht'], ['Drehrichtung', 'rechts herum', 'rechts herum'], ['Drehzahl', 'hoch', 'tief'], ['Achsen', 'parallel', 'parallel']], gelb: 3,
    warum: 'Der Riemen läuft auf beiden Scheiben gleich schnell. Die grosse braucht länger für eine Umdrehung.', falsch: '«Die Drehrichtung» ist falsch: Ein offener Riemen dreht beide Scheiben gleich herum.',
    einsatz: 'Ein Motor dreht meist zu schnell für die Maschine. Der kleine Durchmesser am Motor bremst die Drehzahl herunter.',
  },
  drehrichtung: {
    mark: (b) => mitZeilen(b, ['Rad 1 rechts herum, Rad 2 links herum']), seh: 'Beide Räder sind gleich gross. Sie greifen direkt ineinander. Ihre Drehpfeile zeigen verschieden herum.',
    zeilen: [['Bewegung', 'dreht', 'dreht'], ['Drehrichtung', 'rechts herum', 'links herum'], ['Drehzahl', 'n', 'n (i = 1)'], ['Achsen', 'parallel', 'parallel']], gelb: 2,
    warum: 'Im Eingriff gehen beide Räder in die gleiche Richtung. Darum drehen sie gegeneinander.', falsch: '«Die Drehzahl» ist falsch: Gleich viele Zähne heisst i = 1.',
    einsatz: 'Zwei Walzen müssen gegeneinander drehen. Nur so ziehen beide das Blech in die gleiche Richtung.',
  },
  bewegung: {
    mark: (b) => ring(b, [320, 204, 34]), seh: 'Oben dreht ein Ritzel. Unten liegt eine gerade Stange mit Zähnen. Der Pfeil an der Stange ist gerade.',
    zeilen: [['Bewegung', 'dreht', 'schiebt gerade'], ['Achse', 'eine Achse', 'keine Achse'], ['Tempo', 'gleichmässig', 'gleichmässig']], gelb: 1,
    warum: 'Das Ritzel rollt auf der Stange ab und schiebt sie weiter. Aus Drehen wird Schieben.', falsch: '«Die Drehrichtung» ist falsch: Die Stange dreht gar nicht.',
    einsatz: 'Eine Bohrspindel muss gerade nach unten fahren. Der Bediener dreht aber an einem Handrad.',
  },
  achse: {
    mark: () => mitAchsen('kegel'), seh: 'Verlängere die beiden gelben Achsen. Sie schneiden sich im rechten Winkel. Beide Räder sind gleich gross.',
    zeilen: [['Bewegung', 'dreht', 'dreht'], ['Drehzahl', 'n', 'n (i = 1)'], ['Achsrichtung', 'senkrecht', 'waagrecht']], gelb: 3,
    warum: 'Kegelräder lenken die Drehung um 90° um.', falsch: '«Die Drehzahl» ist falsch: Gleich grosse Räder heisst i = 1.',
    einsatz: 'Steht der Motor quer zur Maschine, muss die Drehung um die Ecke.',
  },
  abstand: {
    mark: (b) => rahmen(b, [156, 188, 328, 44]), seh: 'Zwei gleich grosse Räder liegen weit auseinander. Eine Kette verbindet sie. Unten ist der Abstand a eingetragen.',
    zeilen: [['Bewegung', 'dreht', 'dreht'], ['Drehrichtung', 'rechts herum', 'rechts herum'], ['Drehzahl', 'n', 'n (i = 1)'], ['Ort', 'links', 'weit rechts davon']], gelb: 4,
    warum: 'Alles bleibt gleich, nur der Ort nicht. Die Kette überbrückt den Abstand.', falsch: '«Die Drehzahl» ist falsch: Gleich grosse Räder heisst i = 1.',
    einsatz: 'Zahnräder müssten hier sehr gross sein, damit sie sich berühren. Die Kette ist einfacher.',
  },
};

/** g49 */
const EN: Record<Energie, { mark: (b: Bild) => Bild; was: string; weg: string; m2: (b: Bild) => Bild; vor: string; nicht: string }> = {
  mechanisch: {
    mark: (b) => rahmen(b, [116, 82, 350, 36]), was: 'Am Werkstück drückt eine Stange mit Gewinde. Sie reicht durchgehend von der Kurbel bis zum Druckstück.',
    m2: (b) => rahmen(b, [54, 30, 72, 140]), weg: 'Pumpe, Ventil oder Leitungen gibt es nicht. Die Kraft läuft nur über feste Teile.',
    vor: 'Ohne Pumpe und Leitungen kann auch nichts undicht werden.', nicht: '«Sehr grosse Kräfte auf kleinem Raum» ist die Stärke von Öl unter hohem Druck.',
  },
  pneumatisch: {
    mark: (b) => rahmen(b, [124, 50, 128, 100]), was: 'Links vom Kolben ist ein Raum mit Druck. Er schiebt den Kolben gegen das Werkstück. Ist das Luft oder Öl?',
    m2: (b) => rahmen(b, [226, 208, 200, 38]), weg: 'Folge der gestrichelten Leitung. Sie endet im Freien. Das darf nur Luft. Auch das helle Dreieck im Kreis bedeutet Druckluft.',
    vor: 'Luft strömt schnell und muss nicht zurück. Das spart eine Leitung.', nicht: '«Sehr grosse Kräfte» passt nicht: Luft lässt sich zusammendrücken und hat weniger Druck als Öl.',
  },
  hydraulisch: {
    mark: (b) => rahmen(b, [124, 50, 128, 100]), was: 'Links vom Kolben ist ein Raum mit Druck. Er schiebt den Kolben gegen das Werkstück. Ist das Luft oder Öl?',
    m2: (b) => rahmen(b, [232, 280, 136, 62]), weg: 'Folge der gestrichelten Leitung. Sie endet in einem Behälter. Öl muss zurück. Auch das schwarze Dreieck im Kreis bedeutet Öl.',
    vor: 'Öl lässt sich fast nicht zusammendrücken. Darum sind sehr hohe Drücke und Kräfte möglich.', nicht: '«Ohne Rückleitung» passt nicht: Hier siehst du die Rückleitung.',
  },
};
const EN_TAFEL = tafel([['Art', 'Träger', 'zurück?', 'Stärke'], ['mechanisch', 'feste Teile', '–', 'einfach'], ['pneumatisch', 'Luft', 'nein', 'schnell'], ['hydraulisch', 'Öl', 'ja, Behälter', 'grosse Kraft']], [160, 150, 150, 160]);

/** g50 */
const UG: Record<Form, { mark: (b: Bild) => Bild; teil: string; b2: Bild; beweg: string; nah: string; b3: Bild; einsatz: string }> = {
  malteser: {
    mark: (b) => ring(b, [364, 128, 30]), teil: 'Ein Zapfen sitzt auf einer drehenden Scheibe. Er fährt in den Schlitz eines Kreuzes. Das gibt den Namen',
    b2: () => malteser(4, { lage: 'rast', text: 'Zapfen draussen: Das Kreuz steht.' }), beweg: 'Ist der Zapfen im Schlitz, dreht das Kreuz. Ist er draussen, steht es still. Der Treiber dreht aber immer weiter.',
    nah: 'Der Kurbeltrieb hat auch einen Zapfen. Dort führt er aber eine Stange, und der Abtrieb schiebt hin und her.', b3: () => kurbel(),
    einsatz: 'Ein Tisch soll sich drehen und dann zum Bearbeiten stillstehen',
  },
  kurbel: {
    mark: (b) => ring(b, [140, 150, 84]), teil: 'Links dreht eine Kurbel. Eine Stange verbindet sie mit einem Klotz in der Führung. Das ist ein',
    b2: endlagen('', 'Hub'), beweg: 'Der Klotz fährt hin und her. In beiden Endlagen kehrt er um, dort steht er kurz still. Dazwischen ist er schnell.',
    nah: 'Auch die Zahnstange schiebt gerade. Sie hat aber Zähne und kehrt nicht von selbst um.', b3: UNGLEICH.stange,
    einsatz: 'Eine Säge muss immer wieder hin und her',
  },
  nocken: {
    mark: (b) => rahmen(b, [256, 150, 128, 34]), teil: 'Unten dreht eine Scheibe, die nicht rund ist. Darauf sitzt ein Stössel mit Feder. Das ist ein',
    b2: ring(UNGLEICH.nocken, [320, 250, 62]), beweg: 'Auf dem runden Grundkreis bleibt der Stössel unten. Kommt die Spitze, hebt sie ihn. Danach drückt ihn die Feder wieder zurück.',
    nah: 'Der Kurbeltrieb bewegt auch hin und her. Er hat aber eine Stange. Hier drückt nur die Form der Scheibe.', b3: () => kurbel(),
    einsatz: 'Ein Ventil soll sich kurz öffnen und dann lange zu bleiben',
  },
  stange: {
    mark: (b) => ring(b, [320, 204, 34]), teil: 'Ein Ritzel greift in eine gerade Stange mit Zähnen. Das ist ein',
    b2: () => verlauf(['konstant', 'kurbel', 'malteser'], ['Zahnstange', 'Bügelsäge', 'Malteserkreuz']), beweg: 'Jeder Zahn schiebt die Stange gleich weit. Dreht das Ritzel gleichmässig, fährt auch die Stange gleichmässig. Im Diagramm ist das die waagrechte Linie.',
    nah: 'Der Kurbeltrieb schiebt auch gerade. Er wird aber schneller und langsamer. Zähne hat er keine.', b3: () => kurbel(),
    einsatz: 'Ein Vorschub muss gleichmässig sein, sonst bohrt man ungleich',
  },
};

const NAME: Record<Verlauf, string> = { konstant: 'Zahnstange', kurbel: 'Bügelsäge', malteser: 'Malteserkreuz' };
const gerundet = (x: number) => (fmt(x, 3) === fmt(x) ? `= ${fmt(x)}` : `${w(x, 3)} s ≈ ${fmt(x)}`);

export const BEWEGUNG_SCHRITTE: SchrittMap = {
  g48: (p: { a: Funktion }) => {
    const B = bildVon('g48', p), f = FKT[p.a], T = (g: number[]) => tafel([KOPF, ...f.zeilen], [180, 200, 220], g);
    return E([
      ['Vergleiche Antrieb und Abtrieb Punkt für Punkt: Bewegung, Drehrichtung, Tempo und Lage der Achsen.', B],
      [f.seh, f.mark(B)],
      ['Trage ein, was du siehst. Suche dann die Zeile, die sich am stärksten unterscheidet.', T([])],
      [`${f.warum} a) Also ${antwort('g48', p, 0)}.`, T([f.gelb])],
      [f.falsch, B],
      [`b) ${f.einsatz} Darum: ${antwort('g48', p, 1)}.`, f.mark(B)],
    ]);
  },

  g49: (p: { a: Energie }) => {
    const B: Bild = () => energie(p.a), e = EN[p.a];
    return E([
      ['Geh vom Werkstück rückwärts. Was drückt darauf? Und was drückt auf dieses Teil?', B],
      [e.was, e.mark(B)],
      [`${e.weg} a) Also ${antwort('g49', p, 0)}.`, e.m2(B)],
      [`${e.vor} b) Vorteil: Sie ${antwort('g49', p, 1)}.`, EN_TAFEL],
      [e.nicht, e.m2(B)],
      [`c) Passend zu diesem Vorteil: ${antwort('g49', p, 2)}.`, e.mark(B)],
    ]);
  },

  g50: (p: { a: Form }) => {
    const B = UNGLEICH[p.a], u = UG[p.a];
    return E([
      ['Der Antrieb dreht gleichmässig. Such das Teil, das den Abtrieb bewegt: Zapfen, Stange, Kurvenscheibe oder Zähne?', B],
      [`${u.teil} ${antwort('g50', p, 0)}.`, u.mark(B)],
      [`${u.beweg} b) Der Abtrieb ist also ${antwort('g50', p, 1)}.`, u.b2],
      [u.nah, u.b3],
      [`c) ${u.einsatz}. Einsatz: ${antwort('g50', p, 2)}.`, B],
    ]);
  },

  g51: (p: { z: number; n: number }) => {
    const M = (lage: number | 'rast', text: string): Bild => () => malteser(p.z, { lage, text }), be = 360 / p.z, n2 = p.n / p.z, t = (60 * p.z) / p.n;
    return E([
      [gegGes(`${p.z} Schlitze, ein Zapfen, ${v(`n_1 = ${p.n} /min`)}`, 'a) Schaltwinkel β, b) n_2, c) Zeit t für eine Umdrehung des Kreuzes'), bildVon('g51', p)],
      ['Verfolge den Zapfen eine Umdrehung lang. Hier fährt er in einen Schlitz und nimmt das Kreuz mit.', M(0.9, 'Der Zapfen fährt in den Schlitz.')],
      ['Nach dem Austritt steht das Kreuz still. Erst nach einer ganzen Umdrehung kommt der Zapfen wieder. Er trifft dann den nächsten Schlitz.', M('rast', 'Das Kreuz steht still.')],
      [`a) Pro Umdrehung des Treibers rückt das Kreuz also um einen Schlitz. ${p.z} Schlitze teilen den Kreis: ${eq(`β = 360° : ${p.z} = ${fmt(be)}°`)}.`, mitZeilen(M(0, 'Mitte der Schaltbewegung'), [`β = 360° : ${p.z} = ${fmt(be)}°`], { resultat: true })],
      [`b) Für eine Umdrehung des Kreuzes dreht der Treiber ${p.z}-mal. Das Kreuz ist im Mittel ${p.z}-mal langsamer: ${eq(`${v('n_2')} = ${p.n} /min : ${p.z} ${w(n2, 3)} /min`)}.`, mitZeilen(M(0, 'Mitte der Schaltbewegung'), [`n_2 = ${p.n} : ${p.z} ${w(n2, 3)} /min`], { resultat: true })],
      [`c) Eine Umdrehung des Treibers dauert ${eq(`60 s : ${p.n} = ${fmt(60 / p.n)} s`)}. Das Kreuz braucht ${p.z} davon: ${eq(`t = ${p.z} · ${fmt(60 / p.n)} s = ${fmt(t)} s`)}.`, mitZeilen(M('rast', 'Ein Takt = eine Umdrehung des Treibers'), [`t = ${p.z} · ${fmt(60 / p.n)} s = ${fmt(t)} s`], { resultat: true })],
      [`Kontrolle: ${eq(`${p.z} · ${fmt(be)}° = 360°`)}, das Kreuz ist wieder am Anfang. Und über n_2 gerechnet: ${eq(`60 s : ${fmt(n2, 3)} ${w(n2, 3)[0]} ${fmt(t)} s`)}. Das passt.`, mitZeilen(M(0.9, 'wieder am Anfang'), [`${p.z} · ${fmt(be)}° = 360°`, `60 : ${fmt(n2, 3)} ${w(n2, 3)[0]} ${fmt(t)} s`])],
    ]);
  },

  g52: (p: { r: number; n: number }) => {
    const s = 2 * p.r, vm = (4 * p.r * p.n) / 1000, vu = Math.PI * vm / 2, B = bildVon('g52', p), L = endlagen(`r = ${p.r} mm`, `s = ${s} mm`);
    return E([
      [gegGes(`${l(`r = ${p.r} mm`)}, ${v(`n = ${p.n} /min`)}`, 'a) Hub s, b) mittlere Geschwindigkeit v_m, c) langsamste Stelle'), B],
      ['Stelle die Kurbel ganz nach links und ganz nach rechts. Dann liegen Kurbel und Stange in einer Linie. Das sind die zwei Endlagen.', endlagen('r', 's')],
      [`a) Der Bügel fährt um r nach links und um r nach rechts: ${eq(`${l('s')} = 2 · ${p.r} mm = ${l(`${s} mm`)}`)}. Die Länge der Stange spielt keine Rolle.`, mitZeilen(L, [`s = 2 · ${p.r} = ${s} mm`], { resultat: true })],
      [`b) In einer Umdrehung fährt der Bügel hin <b>und</b> zurück. Weg pro Umdrehung: ${eq(`2 · ${s} mm = ${2 * s} mm = ${fmt((2 * s) / 1000, 3)} m`)}.`, mitZeilen(L, [`hin und zurück: ${2 * s} mm = ${fmt((2 * s) / 1000, 3)} m`])],
      [`In einer Minute macht er das ${p.n}-mal: ${eq(`${v('v_m')} = ${fmt((2 * s) / 1000, 3)} m · ${p.n} /min = ${v(`${fmt(vm)} m/min`)}`)}.`, mitZeilen(B, [`v_m = ${fmt((2 * s) / 1000, 3)} · ${p.n} = ${fmt(vm)} m/min`], { resultat: true })],
      [`c) An den Enden kehrt der Bügel um. Dafür muss er kurz anhalten. Am langsamsten ist er ${antwort('g52', p, 2)}. In der Mitte ist er am schnellsten.`, L],
      [`Kontrolle: Der Kurbelzapfen fährt aussen herum, ${eq(`π · ${fmt(s / 1000, 3)} m · ${p.n} /min ≈ ${fmt(vu)} m/min`)}. Der Bügel nimmt den geraden Weg. Er muss also im Mittel etwas langsamer sein. Das stimmt.`, mitZeilen(ring(B, [140, 150, 80]), [`Zapfen ≈ ${fmt(vu)}, Bügel ${fmt(vm)} m/min`])],
    ]);
  },

  g53: (p: { r: Verlauf[] }) => {
    const B: Bild = () => verlauf(p.r), i = (k: Verlauf) => p.r.indexOf(k), x = (k: Verlauf) => 34 + 210 * i(k);
    const feld = (k: Verlauf): [number, number, number, number] => [x(k) - 28, 12, 204, 242];
    return E([
      ['Such in jedem Diagramm die Stellen mit v = 0. Dort berührt die orange Linie die Zeitachse. Wie oft und wie lange?', B],
      [`a) Eine Linie berührt die Achse nie. Sie bleibt immer gleich hoch. Jeder Zahn schiebt gleich weit: Zahnstange, also ${antwort('g53', p, 0)}.`, rahmen(B, feld('konstant'))],
      [`b) Hier ist v kurz 0, einmal in der Mitte und einmal am Ende. Das sind die zwei Endlagen. Der Sägebügel kehrt um: ${antwort('g53', p, 1)}.`, ring(B, [x('kurbel') + 78, 200, 15], [x('kurbel') + 156, 200, 15])],
      [`c) Hier bleibt die Linie lange auf 0. Dann folgt eine kurze Bewegung. Das Kreuz steht, bis der Zapfen kommt: ${antwort('g53', p, 2)}.`, rahmen(B, [x('malteser') - 6, 188, 66, 22], [x('malteser') + 96, 188, 66, 22])],
      ['Verwechsle die letzten zwei nicht. Die Bügelsäge steht nur einen Augenblick still. Das Malteserkreuz steht länger, als es dreht.', () => verlauf(p.r, p.r.map((k) => NAME[k]))],
    ]);
  },

  g54: (p: { z: number; n: number }) => {
    const a = 180 - 360 / p.z, T = 60 / p.n, ts = (T * a) / 360, tr = T - ts;
    const M = (lage: number | 'rast', text: string): Bild => () => malteser(p.z, { lage, text });
    return E([
      [gegGes(`${p.z} Schlitze, ${v(`n_1 = ${p.n} /min`)}, α = 180° − 360° : z`, 'a) α, b) Schaltzeit t_s, c) Stillstandszeit t_r'), bildVon('g54', p)],
      ['Teile eine Umdrehung des Treibers in zwei Abschnitte. Im ersten ist der Zapfen im Schlitz. Der Tisch dreht.', M(0, 'Zapfen im Schlitz: Der Tisch dreht.')],
      ['Im zweiten ist er draussen. Die runde Scheibe sperrt das Kreuz. Der Tisch steht, jetzt darf man bohren.', M('rast', 'Zapfen draussen: Der Tisch steht.')],
      [`a) Winkel des Treibers im ersten Abschnitt: ${eq(`α = 180° − 360° : ${p.z} = 180° − ${fmt(360 / p.z)}° = ${fmt(a)}°`)}.`, mitZeilen(M(1, 'Eintritt in den Schlitz'), [`α = 180° − ${fmt(360 / p.z)}° = ${fmt(a)}°`], { resultat: true })],
      [`Ein Takt ist eine ganze Umdrehung, also 360°. Er dauert ${eq(`T = 60 s : ${p.n} = ${fmt(T)} s`)}.`, mitZeilen(M('rast', 'Ein Takt = eine Umdrehung'), [`T = 60 s : ${p.n} = ${fmt(T)} s`])],
      [`b) Der Treiber dreht gleichmässig. Der Anteil der Zeit ist darum gleich dem Anteil am Winkel: ${eq(`t_s = ${fmt(T)} s · ${fmt(a)}° : 360° ${gerundet(ts)} s`)}.`, mitZeilen(M(0, 'Der Tisch dreht.'), [`t_s = ${fmt(T)} · ${fmt(a)} : 360 ${w(ts, 3)} s`], { resultat: true })],
      [`c) Der Rest des Takts ist Stillstand: ${eq(`t_r = ${fmt(T)} s − ${fmt(ts, 3)} s ${gerundet(tr)} s`)}.`, mitZeilen(M('rast', 'Der Tisch steht.'), [`t_r = ${fmt(T)} − ${fmt(ts, 3)} ${w(tr, 3)} s`], { resultat: true })],
      [`Kontrolle über den Restwinkel: ${eq(`360° − ${fmt(a)}° = ${fmt(360 - a)}°`)}, ${eq(`${fmt(T)} s · ${fmt(360 - a)}° : 360° ${w(tr, 3)} s`)}. Gleicher Wert. Der Tisch steht länger, als er dreht.`, tafel([['Abschnitt', 'Winkel', 'Zeit'], ['Tisch dreht', `${fmt(a)}°`, `${fmt(ts, 3)} s`], ['Tisch steht', `${fmt(360 - a)}°`, `${fmt(tr, 3)} s`], ['ganzer Takt', '360°', `${fmt(T)} s`]], [200, 160, 160], [2])],
    ]);
  },
};
