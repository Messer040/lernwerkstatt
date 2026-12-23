// Bild-Erklärung Riemen: Überblick, Reibung und Trume (rk1–rk6, rk8, rk9) und Riemenarten (rk12–rk15, rk17, rk18).
import type { SchrittMap } from '../../../core/erklaerung';
import { drehsinn, kraft } from '../../../core/draw/svg';
import { E, dazu, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import type { Profil, Rille, TriebO } from './bilder';
import * as H from './erklaerung-bilder';

const T = (o: TriebO): Bild => () => B.trieb(o);
const re: Bild = () => B.reibung();

// rk2: Merkmal, Seitenansicht, nächste Verwechslung
const PROFIL: Record<Profil, { n: string; quer: string; seite: string; nah: string }> = {
  flach: { n: 'Flachriemen', quer: 'Der Querschnitt ist breit und dünn. Er liegt in drei Schichten: unten Lauffläche, in der Mitte Zug, oben Deckschicht.', seite: 'Von der Seite ist er glatt. Keine Zähne, keine Rippen.', nah: 'Ein Keilrippenriemen hat auch einen flachen Rücken, aber darunter Rippen. Die fehlen hier.' },
  rund: { n: 'Rundriemen', quer: 'Der Querschnitt ist ein Kreis. In der Mitte liegt ein Zugstrang.', seite: 'Von der Seite sieht er aus wie eine Schnur. Er ist glatt.', nah: 'Ein Keilriemen hätte schräge Flanken. Hier gibt es keine Ecken.' },
  keil: { n: 'Keilriemen', quer: 'Der Querschnitt ist ein Trapez: oben breit, unten schmal. Die schrägen Seiten heissen Flanken.', seite: 'Von der Seite ist er hoch und glatt. Die Zugfäden liegen oben.', nah: 'Der Verbundkeilriemen besteht auch aus Keilen, aber aus mehreren unter einem Rücken. Hier ist es ein einziger.' },
  verbund: { n: 'Verbundkeilriemen', quer: 'Unter dem gemeinsamen Rücken hängen drei grosse Keile. Jeder ist so gross wie ein normaler Keilriemen.', seite: 'Von der Seite sieht man die ganze Höhe der Keile und oben den dünnen Rücken.', nah: 'Der Keilrippenriemen sieht ähnlich aus. Er hat aber viele kleine, spitze Rippen. Hier sind es wenige grosse Keile.' },
  polyv: { n: 'Keilrippenriemen', quer: 'Unter dem flachen Rücken hängen viele kleine, spitze Rippen. Zähle sie: Hier sind es sieben.', seite: 'Die Rippen laufen in Laufrichtung. Darum sieht man von der Seite keine Zähne.', nah: 'Der Verbundkeilriemen hat nur wenige, dafür grosse Keile. Hier sind die Rippen klein und zahlreich.' },
  zahn: { n: 'Zahnriemen', quer: 'Im Querschnitt sieht man nur ein Rechteck. Das verrät noch wenig.', seite: 'Von der Seite sieht man es: Zähne, quer zur Laufrichtung.', nah: 'Der Flachriemen hat auch einen rechteckigen Querschnitt. Von der Seite wäre er aber glatt.' },
};

const EIN = { r1: 60, r2: 60, x1: 180, x2: 460, h: 260 } as const;
const ROLLE = { x1: 150, x2: 460, h: 300 } as const;
const gr = (x: number) => `${fmt(x, 0)}°`;

/** rk4, rk5: grosse Zeile μ oder F_N unter dem Bild. */
const formelBild = (b: Bild, z: string) => mitZeilen(b, [z]);

export const RIEMEN: SchrittMap = {
  rk1: (p: { w: number }) => {
    const o: TriebO = { beide: true, t1: 'Motor', t2: 'Maschine', h: 320 }, b = T(o), w = T({ ...o, pfeil: false, welle: 'F_W' });
    return E([
      ['Stell dir den Flachriemen als breites Gummiband vor. Er ist elastisch und liegt nur auf. Aus diesen zwei Eigenschaften folgt alles.', b],
      ['<b>Elastisch:</b> Zwischen Motor und Maschine liegen nur die zwei gelben Trume. Kommt ein Stoss aus der Maschine, gibt der Riemen nach. Der Motor spürt ihn kaum.', H.trum(H.trum(b, o, 'oben'), o, 'unten')],
      ['a) Der Vorteil heisst also: <b>läuft ruhig und dämpft Stösse</b>. «Überträgt die Drehzahl ganz genau» stimmt nicht. Er liegt nur auf und hat immer etwas Schlupf.', mitZeilen(H.trum(H.trum(b, o, 'oben'), o, 'unten'), ['elastisch → ruhig, dämpft Stösse'])],
      [`<b>Liegt nur auf:</b> Damit er haftet, muss er dauernd gespannt sein. Der Riemen zieht die zwei Wellen zueinander. Diese Kraft ${f('F_W')} tragen die Lager.`, w],
      ['b) Der Nachteil heisst: <b>Schlupf und Last auf den Lagern</b>. «Muss regelmässig geschmiert werden» gilt für Ketten. Öl macht den Riemen rutschig.', mitZeilen(w, ['Reibung braucht Spannung → Last auf Lagern'])],
      p.w ? ['c) Die Reibung an der Scheibe hat eine Grenze. Klemmt die Maschine, rutscht der Riemen durch. Motor und Getriebe bleiben ganz. Die Aussage ist <b>richtig</b>.', H.auflage(b, o, 1, 2)]
        : ['c) Der Riemen besteht aus Gummi und Gewebe. Hitze lässt Gummi altern. Öl trennt Riemen und Scheibe, dann rutscht er. Die Aussage ist <b>falsch</b>.', H.oel(re)],
    ]);
  },

  rk2: (p: { a: Profil }) => {
    const q = PROFIL[p.a], b: Bild = () => B.profil(p.a), z = p.a === 'zahn';
    return E([
      ['Schau zwei Dinge an. Erstens: Welche Form hat der Querschnitt? Zweitens: Ist der Riemen von der Seite glatt oder gezahnt?', b],
      [q.quer, z ? H.feld(b, [86, 82, 158, 76]) : H.profilMerkmal(p.a)],
      [q.seite, H.profilSeite(p.a)],
      [`a) Das ist der <b>${q.n}</b>. ${q.nah}`, mitZeilen(H.profilMerkmal(p.a), [q.n])],
      z ? ['b) Die Zähne greifen in die Lücken der Scheibe. Die Form selbst nimmt die Scheibe mit: <b>formschlüssig</b>. Kraftschlüssig wäre es nur mit Reibung.', () => B.zahnriemen()]
        : ['b) Quer zur Laufrichtung hat er keine Zähne. Er kann sich nirgends einhaken. Nur die Reibung nimmt die Scheibe mit: <b>kraftschlüssig</b>. Formschlüssig ist nur der Zahnriemen.', H.beruehrung(re)],
    ]);
  },

  rk3: (p: { cw: boolean }) => {
    const o: TriebO = { ...EIN, gekreuzt: true, cw: p.cw }, b = T(o), offen: TriebO = { ...EIN, cw: p.cw }, a = H.alpha(o, 1);
    return E([
      ['Du vergleichst mit dem offenen Riemen. Beide Scheiben sind gleich gross. Links wird angetrieben. Folge dem Riemen Stück für Stück.', b],
      [`Beim offenen Riemen bleibt das obere Trum oben und das untere unten. Beide Scheiben drehen gleich herum.`, H.lauf(T({ ...offen, beide: true }), offen)],
      ['Gekreuzt führt das Trum von links <b>oben</b> nach rechts <b>unten</b>. Der Riemen nimmt die rechte Scheibe also auf der anderen Seite mit.', H.lauf(b, o)],
      ['a) Die rechte Scheibe dreht <b>umgekehrt wie links</b>.', H.lauf(T({ ...o, beide: true }), o)],
      [`b) Gelb ist die Auflage. Offen sind es bei gleichen Scheiben genau 180°. Hier sind es im Bild rund ${l(gr(a))}. Der Winkel <b>wird an beiden Scheiben grösser</b>.`, H.auflage(T({ ...o, x1: 200, x2: 440, a1: 'α_1', a2: 'α_2', pfeil: false }), { ...o, x1: 200, x2: 440 }, 1, 2)],
      ['c) In der Mitte treffen sich zwei Trume, die gegeneinander laufen. <b>Der Riemen reibt an der Kreuzung</b> und verschleisst. Zu wenig Auflage hat er nicht, das zeigt b).', H.ring(H.lauf(b, o), 320, 130, 34)],
    ]);
  },

  rk4: (p: { n: number }) => E([
    [`In der Formel stehen zwei verschiedene Dinge: μ und ${f('F_N')}. Die Frage gilt nur μ. Trenne die beiden sauber.`, re],
    [`${f('F_N')} drückt den Riemen auf die Scheibe. Sie kommt von der Vorspannung. Darum gehört «Vorspannung und Riemenbreite» nicht zu μ.`, hebe(re, 'F_N')],
    ['μ beschreibt nur die gelbe Berührfläche: Wie gut haften die zwei Oberflächen aneinander?', H.beruehrung(re)],
    ['a) μ hängt also ab von <b>Werkstoffpaarung und Oberfläche</b>. Gummi auf rauem Guss haftet anders als Leder auf poliertem Stahl.', formelBild(H.beruehrung(re), 'μ: Was berührt was, und wie sauber?')],
    [`b) Öl legt sich zwischen Riemen und Scheibe. Die Flächen berühren sich kaum noch. ${f('F_N')} bleibt gleich, aber <b>μ wird kleiner und er rutscht</b>.`, H.oel(re)],
    p.n ? ['c) Gummi schmiegt sich in jede kleine Rauheit. Glatter Stahl kann das nicht. Die Aussage ist <b>richtig</b>. Darum haben Riemen eine Laufschicht aus Gummi oder Leder.', formelBild(H.beruehrung(re), 'Gummi: μ gross · glatter Stahl: μ klein')]
      : ['c) Staubkörner liegen zwischen den Flächen und rollen. Sie trennen Riemen und Scheibe wie kleine Kugeln. Die Aussage ist <b>falsch</b>: μ sinkt.', formelBild(H.oel(re), 'Staub trennt wie Öl → μ kleiner')],
  ]),

  rk5: () => {
    const w: TriebO = { welle: 'F_W', h: 280, pfeil: false };
    return E([
      [`Gesucht ist, was ${f('F_N')} gross macht. Das ist die Kraft, die den Riemen auf die Scheibe drückt. μ spielt hier keine Rolle.`, re],
      ['Denk an ein Gummiband um den Finger. Ziehst du an beiden Enden stärker, drückt es überall stärker nach innen.', H.druck(re)],
      [`a) ${f('F_N')} wächst durch <b>mehr Vorspannung im Riemen</b>. Ein rauer Scheibenrand ändert nur μ. Hohe Drehzahl hebt den Riemen sogar etwas ab.`, formelBild(H.druck(re, 52), 'mehr Zug aussen → mehr Druck innen')],
      ['b) Beim Keilriemen drückt die gleiche Kraft den Riemen in die Rille. Er stützt sich auf den zwei gelben Flanken ab.', H.flanken(() => B.keilkraft({ FN: false }), 440)],
      [`Der schlanke Keil macht daraus zwei Kräfte. Jede ist länger als der Pfeil ${f('F')}. Also: <b>F_N wird durch die Flanken grösser</b>.`, hebe(() => B.keilkraft(), 'F_N1', 'F_N2')],
      ['c) Der Riemen zieht mit beiden Trumen an der Scheibe. Die Scheibe sitzt auf der Welle. <b>Wellen und Lager tragen mehr Last</b>. Der Umschlingungswinkel bleibt dabei gleich.', T(w)],
    ]);
  },

  rk6: (p: { w: number }) => {
    const o: TriebO = { ...ROLLE, a1: 'α_1', a2: 'α_2', pfeil: false }, b = T(o), a = H.alpha(ROLLE, 1), mr: TriebO = { ...ROLLE, rolle: 'oben' }, ar = H.alpha(mr, 1);
    const kurz: TriebO = { x1: 220, x2: 400, h: 300 }, aehn: TriebO = { ...ROLLE, r1: 60, r2: 75 };
    const MASS: [string, Bild, string, Bild][] = [
      [`Zum Vergleich stehen die Scheiben hier nah beieinander. Die Trume laufen schräger. ${l('α_1')} sinkt auf rund ${gr(H.alpha(kurz, 1))}.`, H.auflage(T({ ...kurz, a1: 'α_1', pfeil: false }), kurz, 1), `a) Weit auseinander laufen die Trume flacher. Es hilft also ein <b>grösserer Achsabstand</b>: hier ${gr(a)} statt ${gr(H.alpha(kurz, 1))}. Ein breiterer Riemen ändert am Winkel nichts.`, H.auflage(b, ROLLE, 1)],
      [`Mach die Scheiben ähnlicher: hier links grösser, rechts kleiner. Die Trume laufen flacher. ${l('α_1')} steigt auf rund ${gr(H.alpha(aehn, 1))}.`, H.auflage(T({ ...aehn, a1: 'α_1', pfeil: false }), aehn, 1), `a) Ähnliche Scheiben heisst <b>kleinere Übersetzung</b>. Bei zwei gleichen Scheiben wären es 180°. Ein breiterer Riemen ändert am Winkel nichts.`, mitZeilen(H.auflage(T({ ...aehn, a1: 'α_1', pfeil: false }), aehn, 1), ['i kleiner → α_1 näher bei 180°'])],
      ['Das lose Trum hängt durch. Liegt es unten, hängt es von den Scheiben weg. Die Auflage (gelb) wird kürzer.', H.leertrumLage(false), 'a) Liegt es oben, legt es sich weiter um beide Scheiben. Es hilft: <b>Leertrum oben statt unten</b>. Ein breiterer Riemen ändert am Winkel nichts.', H.leertrumLage(true)],
    ];
    const [t1, b1, t2, b2] = MASS[p.w];
    return E([
      ['Gelb ist die Auflage auf der kleinen Scheibe. Sie soll länger werden. Frage dich: Was biegt die Trume dort weiter um die Scheibe?', H.auflage(b, ROLLE, 1)],
      [`Die grosse Scheibe spreizt die Trume. Darum liegt links weniger als der halbe Umfang auf: im Bild rund ${l(gr(a))}. Rechts ist es mehr als der halbe.`, mitZeilen(H.auflage(b, ROLLE, 1, 2), [`α_1 ≈ ${gr(a)} · α_2 ≈ ${gr(H.alpha(ROLLE, 2))}`])],
      [t1, b1],
      [t2, b2],
      [`b) Eine Rolle drückt ein Trum nach innen. Der Riemen löst sich dadurch später von der kleinen Scheibe. ${l('α_1')} steigt von ${gr(a)} auf ${gr(ar)}.`, mitZeilen(H.auflage(T({ ...mr, a1: 'α_1', pfeil: false }), mr, 1), [`mit Rolle: α_1 ≈ ${gr(ar)}`])],
      [`Sie wirkt am besten <b>von aussen, nahe der kleinen Scheibe</b>. Von innen würde sie das Trum nach aussen drücken. Dann läge weniger Riemen auf.`, H.ring(T({ ...mr, a1: 'α_1', pfeil: false }), H.lage(mr).q.x, H.lage(mr).q.y, 32)],
    ]);
  },

  rk8: (p: { T: 1 | 2; cw: boolean }) => {
    const oben = (p.T === 2) === p.cw, z = oben ? 'oben' : 'unten', lz = oben ? 'unten' : 'oben', zug = oben ? 'Trum A' : 'Trum B', leer = oben ? 'Trum B' : 'Trum A';
    const o: TriebO = { treiber: p.T, cw: p.cw, oben: 'A', unten: 'B', [p.T === 1 ? 't1' : 't2']: 'treibend', h: 330 }, b = T(o);
    const loes: TriebO = { ...o, beide: true, oben: oben ? 'Zugtrum F_1' : 'Leertrum F_2', unten: oben ? 'Leertrum F_2' : 'Zugtrum F_1' };
    return E([
      ['Suche zuerst die treibende Scheibe und ihren orangen Pfeil. Ein Riemen kann nur ziehen, nie schieben. Welches Stück wird also gezogen?', b],
      [`Der Riemen läuft mit der Scheibe mit. Die Pfeile zeigen: ${oben ? 'Oben' : 'Unten'} läuft er zur treibenden Scheibe hin, ${lz} von ihr weg.`, H.lauf(b, o)],
      [`a) Die treibende Scheibe holt den Riemen ${z} zu sich heran. Dort ist er straff: <b>${zug}</b> ist das Zugtrum. ${leer} läuft weg und wird nicht gezogen.`, H.trum(H.lauf(b, o, [z]), o, z)],
      [`Im Stillstand sind beide Trume gleich stark vorgespannt. Dreht die Scheibe unter Last, kommt im Zugtrum die Kraft vom Drehmoment dazu.`, H.tafel('Kraft in den Trumen', [['Stillstand', 'beide: Vorspannkraft'], ['Zugtrum, Last', 'Vorspannkraft + Umfangskraft'], ['Leertrum, Last', 'ein Rest der Vorspannung']], { gelb: [0] })],
      [`b) Im Zugtrum wirken <b>Vorspannkraft und Umfangskraft</b>. Zusammen ist das die grosse Kraft ${f('F_1')}. Nur das Drehmoment allein stimmt nicht, denn gespannt war er schon.`, H.trum(T(loes), loes, z)],
      [`c) Im Leertrum wirkt <b>nur noch ein Rest der Vorspannung</b>, die Kraft ${f('F_2')}. Ganz lose darf es nicht sein, sonst hebt der Riemen ab und rutscht.`, H.trum(T(loes), loes, lz)],
    ]);
  },

  rk9: (p: { u: boolean }) => {
    const o: TriebO = { rolle: p.u ? 'unten' : 'oben', cw: p.u, t1: 'treibend', h: 330 }, b = T(o), g: TriebO = { ...o, rolle: p.u ? 'oben' : 'unten' }, z = p.u ? 'unten' : 'oben', lz = p.u ? 'oben' : 'unten';
    return E([
      ['Zwei Hinweise stehen im Text: Die Rolle wird heiss, und die andere Seite flattert. Bestimme zuerst, welches Trum gezogen wird.', b],
      [`Folge dem Drehsinn der treibenden Scheibe. ${p.u ? 'Unten' : 'Oben'} läuft der Riemen zu ihr hin. Dort zieht sie. Also ist ${z} das Zugtrum.`, H.lauf(b, o)],
      [`a) <b>Die Rolle sitzt im Zugtrum.</b> Unter Last will sich dieses Trum gerade ziehen. Es presst mit grosser Kraft gegen die Rolle. Darum wird sie heiss.`, H.trum(b, o, z)],
      [`Das lose Trum ${lz} hält niemand. Dort flattert der Riemen. «Die Rolle drückt von aussen» ist kein Fehler: So wächst der Umschlingungswinkel.`, H.trum(b, o, lz)],
      [`b) Abhilfe: <b>Rolle auf die andere Trumseite setzen</b>, also ins Leertrum ${lz}. Dort genügt eine kleine Kraft. Sie hält den Riemen straff und dämpft das Flattern.`, H.trum(T(g), g, lz)],
      ['Die Rolle nur näher zur grossen Scheibe zu schieben, hilft nicht. Sie bliebe im gezogenen Trum und müsste weiter gegen die grosse Kraft drücken.', mitZeilen(H.ring(T(g), H.lage(g).q.x, H.lage(g).q.y, 32), ['Spanner immer ins Leertrum'])],
    ]);
  },

  rk12: (p: { i: number }) => {
    const fl = p.i === 0, a: Profil = fl ? 'flach' : 'keil', b: Bild = () => B.profil(a);
    return E(fl ? [
      ['Benenne zuerst den Riemen am Querschnitt. Frage dann: Was kann genau diese Form besonders gut?', b],
      ['Breit und dünn: Das ist ein <b>Flachriemen</b>. Weil er dünn ist, lässt er sich leicht biegen. Weil er breit ist, kann etwas darauf liegen.', H.profilMerkmal(a)],
      ['a) Ein <b>Förderband oder Transportriemen</b> braucht genau das: eine breite, ebene Fläche. Etwas Schlupf stört dort nicht.', H.profilSeite(a)],
      ['Für die Nockenwelle taugt er nicht. Dort darf gar nichts rutschen. Man nimmt einen Zahnriemen oder eine Kette.', () => B.zahnriemen({ t1: 'Kurbelwelle', t2: 'Nockenwelle' })],
      ['b) Er passt dort, weil er <b>biegsam, laufruhig, auch für hohe Geschwindigkeit</b> geeignet ist. Formschlüssig ist er nicht: Er hat keine Zähne und haftet nur durch Reibung.', H.beruehrung(re)],
    ] : [
      ['Benenne zuerst den Riemen am Querschnitt. Frage dann: Was kann genau diese Form besonders gut?', b],
      ['Ein einzelnes Trapez mit schrägen Flanken: Das ist ein <b>Keilriemen</b>.', H.profilMerkmal(a)],
      ['Er klemmt sich in die Rille. An den Flanken entstehen grosse Normalkräfte. So überträgt er viel Kraft, obwohl er schmal ist und wenig gespannt wird.', () => B.keilkraft()],
      ['a) Das braucht eine <b>Ständerbohrmaschine oder ein Kompressor</b>: viel Kraft unter einer kleinen Haube. Für ein Transportband fehlt ihm die breite, ebene Fläche.', H.flanken(() => B.keilkraft({ flach: false }), 320)],
      ['b) Er passt dort, weil er <b>grosse Kraft bei wenig Platz und Vorspannung</b> überträgt. «Ganz ohne Schlupf» stimmt nicht: Auch er haftet nur durch Reibung.', H.tafel('Keilriemen', [['Kraft', 'gross'], ['Platz', 'wenig, er ist schmal'], ['Vorspannung', 'klein'], ['Schlupf', 'etwas, wie jeder Reibriemen']], { gelb: [0, 1, 2] })],
    ]);
  },

  rk13: () => {
    const o: TriebO = { welle: 'F_W', h: 280, pfeil: false }, b = T(o);
    return E([
      ['Mehr Spannung wirkt an zwei Orten gleichzeitig: dort, wo der Riemen auf der Scheibe liegt, und an den Wellen. Geh beide durch.', b],
      [`<b>An der Scheibe:</b> Der Riemen drückt stärker auf. ${f('F_N')} wächst. Mit ${eq(`${f('F_R')} = μ · ${f('F_N')}`)} wächst auch die Reibung.`, H.druck(re, 48)],
      ['a) Der Vorteil: <b>weniger Schlupf, mehr Umfangskraft</b>. Mehr Dämpfung gibt es nicht. Ein straffer Riemen ist härter als ein lockerer.', H.auflage(b, o, 1, 2)],
      [`<b>An den Wellen:</b> Beide Trume ziehen stärker. ${f('F_W')} biegt die Wellen und drückt in die Lager. Auch der Riemen ist dauernd stark gedehnt.`, hebe(b, 'F_W')],
      ['b) Der Nachteil: <b>Lager und Riemen nutzen sich rascher ab</b>. Rascher durchrutschen kann er nicht. Die Reibung ist ja grösser.', mitZeilen(hebe(b, 'F_W'), ['mehr F_W → Lager warm, Riemen müde'])],
      ['c) Sobald der Riemen haftet, bringt mehr Spannung nichts mehr. Sie belastet nur noch die Lager. «So stark wie möglich» ist <b>falsch</b>. Richtig: so stark wie nötig.', H.tafel('Wie stark spannen?', [['zu wenig', 'rutscht, wird heiss', false], ['wie nötig', 'haftet unter Last gerade', true], ['zu viel', 'Lager leiden', false]], { gelb: [1] })],
    ]);
  },

  rk14: () => {
    const b: Bild = () => B.keilkraft({ FN: false }), v: Bild = () => B.keilkraft();
    return E([
      [`Beide Riemen werden mit der gleichen Kraft ${f('F')} nach innen gezogen. Schau, wo jeder die Scheibe berührt.`, b],
      [`Der Flachriemen liegt mit der ganzen Unterseite auf. Die Scheibe drückt genau mit ${f('F')} zurück. Also ist ${eq(`${f('F_N')} = ${f('F')}`)}.`, H.feld(b, [66, 64, 148, 28])],
      ['Der Keilriemen berührt den Grund nicht. Dort ist Luft. Er stützt sich nur an den zwei gelben Flanken ab.', H.flanken(b, 440)],
      [`Die Flanken stehen steil. Darum können sie ${f('F')} nur mit grossen Kräften halten. Die gestrichelten Linien zeigen: ${f('F_N1')} und ${f('F_N2')} ergeben zusammen ${f('F')}.`, hebe(v, 'F_N1', 'F_N2')],
      [`a) <b>An den Flanken entstehen grosse Normalkräfte.</b> Die Haftreibungszahl μ ist dabei gleich. Grösser wird nur ${f('F_N')} und damit die Reibung.`, H.keilPlan()],
      ['b) Für die gleiche Reibung reicht also weniger Zug am Riemen. Das heisst: <b>kleinere Last auf den Lagern</b>. Etwas Schlupf bleibt trotzdem, denn auch er haftet durch Reibung.', H.tafel('Gleiche Reibungskraft', [['Flachriemen', 'viel Vorspannung'], ['Keilriemen', 'wenig Vorspannung']], { gelb: [1] })],
    ]);
  },

  rk15: (p: { r: Rille[] }) => {
    const b: Bild = () => B.rillen(p.r), X = (v: Rille) => 115 + p.r.indexOf(v) * 205, N = (v: Rille) => 'ABC'[p.r.indexOf(v)], bei = (v: Rille): Bild => H.feld(b, [X(v) - 98, 8, 196, 226]);
    return E([
      ['Frage bei jedem Bild nur eines: Wo berührt der Riemen die Rille? Die Kraft soll über die ganzen schrägen Flanken gehen.', b],
      [`<b>${N('grund')}:</b> Der Riemen ist zu schmal. Er sitzt auf dem Grund. Links und rechts ist ein Spalt. Die Flanken berührt er nicht.`, dazu(bei('grund'), (s) => H.halo(s, `M${X('grund') - 12},192L${X('grund') + 12},192`, 10))],
      [`<b>${N('hoch')}:</b> Der Riemen ist zu breit. Er steht weit heraus. Er berührt die Flanken nur mit seinem unteren Teil.`, bei('hoch')],
      [`a) Richtig ist <b>${N('flanke')}</b>. Der Riemen schliesst fast bündig ab, liegt auf beiden Flanken ganz an und hat unten Luft.`, H.flanken(b, X('flanke'), 1, 88)],
      [`b) Bei ${N('grund')} fehlt der Keil zwischen den Flanken. Es bleibt nur ${eq(`${f('F_N')} = ${f('F')}`)} wie beim Flachriemen. <b>Er rutscht, die Keilwirkung fehlt.</b>`, dazu(bei('grund'), (s) => { const x = X('grund'); kraft(s, x, 128, x, 190); })],
      ['Klemmen kann er nicht, dafür müsste er die Flanken berühren. In der Praxis zeigt das einen abgenutzten Riemen an. Er muss ersetzt werden.', mitZeilen(bei('grund'), ['Riemen auf dem Grund: ersetzen'])],
    ]);
  },

  rk17: (p: { e: number }) => {
    const b: Bild = () => B.zahnriemen({ t1: 'Antrieb', t2: 'Abtrieb' }), g = H.zahnLage(), z = H.eingriff(H.eingriff(b, g, 0), g, 1);
    const [n, warum] = ([['Achsantrieb im 3D-Drucker', 'Die Düse muss auf Zehntelmillimeter genau zurückkommen. Rutscht der Riemen einmal, ist jede Schicht versetzt.'], ['Linearachse eines Roboters', 'Die Steuerung zählt die Umdrehungen des Motors. Rutscht der Riemen, steht die Achse am falschen Ort.'], ['Antrieb am E-Bike ohne Kette', 'Beim Anfahren wirken grosse Kräfte am kleinen Rad. Ein Reibriemen würde durchrutschen.']] as const)[p.e];
    return E([
      ['Schau, wie der Riemen die Scheibe mitnimmt. Überlege dann, welche Maschine genau das braucht.', b],
      ['Jeder Zahn des Riemens sitzt in einer Lücke der Scheibe. Dreht die Scheibe um einen Zahn, rückt der Riemen um einen Zahn weiter. Immer genau.', z],
      [`a) Gut passt er auch hier: <b>${n}</b>. ${warum}`, mitZeilen(z, [n])],
      ['Wo der Antrieb bei Überlast rutschen <b>soll</b>, ist er falsch. Zähne rutschen nicht. Dort nimmt man einen Flach- oder Keilriemen.', H.auflage(T({}), {}, 1, 2)],
      ['b) Der Grund heisst <b>Formschluss: Die Winkellage bleibt genau</b>. Die Kraft geht über die Zähne, nicht über die Reibung. Darum braucht er auch wenig Vorspannung.', H.tafel('Kraft übertragen', [['Reibung', 'kann rutschen, viel Spannung'], ['Zähne', 'kein Schlupf, wenig Spannung']], { gelb: [1] })],
    ]);
  },

  rk18: () => {
    const b: Bild = () => B.zahnriemen({ t1: 'Motor', t2: 'Hauptspindel' }), g = H.zahnLage(), z = H.eingriff(b, g, 1);
    return E([
      ['Bei der CNC-Maschine arbeiten zwei Bewegungen zusammen: Die Spindel dreht, der Meissel fährt. Was passiert, wenn eine davon ungenau ist?', b],
      ['Die Steuerung verschiebt den Meissel passend zum <b>Drehwinkel</b> der Spindel. Das geht nur, wenn der Winkel stimmt.', dazu(z, (s) => { const q = g.R[1]; drehsinn(s, q.x, q.y, q.r * 0.6, true, -90, 110); })],
      ['a) Ein Flachriemen rutscht immer ein wenig. Der Zahnriemen nicht. <b>Ohne Schlupf stimmt der Spindelwinkel.</b> Schlupf als Motorschutz wäre hier ein Fehler.', z],
      ['b) Ein Gewinde entsteht in mehreren Durchgängen. Der Meissel muss jedes Mal genau in den gleichen Gang treffen.', H.gewinde(false)],
      ['Mit Schlupf läge der zweite Schnitt daneben. Sofort sieht man das also bei: <b>Gewinde mit mehreren Schnitten</b>. Beim Plandrehen mit einem Schnitt merkt man kaum etwas.', H.gewinde(true)],
      ['c) Der Riemen aus Gummi gibt etwas nach und schluckt Stösse. Zahnräder aus Stahl geben sie weiter und sind lauter. Die Aussage ist <b>falsch</b>.', H.trumVon(H.trumVon(b, g, 'oben'), g, 'unten')],
    ]);
  },
};
