// Bild-Erklärung: Kupplungen, die von selbst schalten (Rutsch-, Brechbolzen-, Fliehkraft-, Freilauf-, Strömungs-, Durchrastkupplung).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, line } from '../../../core/draw/svg';
import { E, dazu, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import * as B from './bilder';
import { durchrast } from './aufgaben-buch';
import { R } from './erklaerung-471';
import { ROT, bogen, fluss, marke, merk, pfeil, ring, wort, type Ort } from './erklaerung-bilder';

// ---------- Rutschkupplung ----------
const rt: Bild = () => B.rutsch(true);
const BELAG: Ort[] = [[249, 100, 11, 34], [283, 100, 11, 34]], FEDER: Ort = [338, 112, 38, 32], MUTTER: Ort = [385, 117, 22, 28];
export const rutschDruck = pfeil(ring(rt, FEDER), 'F', [350, 112, 294, 112]);
export const rutschWeg = fluss(rt, [[90, 175], [232, 175], [232, 98], [266, 90], [266, 46]]);
export const rutscht = wort(ring(rt, ...BELAG), 540, 200, 'rutscht hier', ROT);

// ---------- Brechbolzen ----------
const bb: Bild = () => B.brechbolzen();
const BOLZEN: Ort = [320, 80, 52, 16], KERBE: Ort = [320, 80, 16, 16], BUCHSEN: Ort[] = [[307, 80, 14, 24], [333, 80, 14, 24]];
export const kerbe = ring(bb, KERBE);
export const gebrochen: Bild = ring(() => B.gebrochen(), [320, 80, 26, 24]);

// ---------- Fliehkraft ----------
const fl = (an: boolean): Bild => () => B.flieh(an, true);
const SPALT: Ort[] = [[362, 175, 14, 92], [98, 175, 14, 92]], FEDERN = (an: boolean): Ort[] => [[230, 95, an ? 68 : 52, 18], [230, 255, an ? 68 : 52, 18]];
export const fliehAussen = pfeil(fl(true), 'F', [290, 175, 352, 175], [170, 175, 108, 175]);
export const fliehInnen = pfeil(ring(fl(false), ...FEDERN(false)), 'F', [300, 130, 258, 130], [160, 130, 202, 130]);

// ---------- Freilauf ----------
const fr = (zu: boolean): Bild => () => B.freilauf(zu, true);
const ROLLEN = (zu: boolean): Ort[] => (zu ? [[267, 270], [135, 212], [193, 80], [325, 138]] : [[288, 251], [154, 233], [172, 99], [306, 117]]).map(([x, y]) => [x, y, 23, 23]);
export const rollen = (zu: boolean): Bild => ring(fr(zu), ...ROLLEN(zu));

// ---------- Strömung ----------
const st = (l = false): Bild => () => B.stroemung({ nummern: true, leitrad: l });
export const PUMPE: Ort = [282, 93, 46, 62], TURBINE: Ort = [358, 93, 46, 62];
const LEIT: Ort[] = [[320, 126, 19, 28], [320, 244, 19, 28]];

// ---------- Durchrast ----------
const linie: Bild = dazu(() => durchrast(), (s) => line(s, 80, 100, 570, 100, { stroke: '#f0b400', 'stroke-width': 9, opacity: 0.55 }));
const punktA: Bild = ring(() => durchrast(), [330, 180, 30, 80]);

export const SELBST: SchrittMap = {
  ku16: (p) => { const r = p.a === 'rutsch'; return E(r ? [
    ['Die Maschine steht plötzlich, der Motor drückt weiter. Das Drehmoment steigt. Suche die schwächste Stelle auf dem Weg.', rt],
    ['Der Weg geht von der Welle über die braunen Beläge zum Kettenrad. Dort greift nichts ineinander. Es hält nur Reibung.', rutschWeg],
    [`a) Reibung kann nur ein bestimmtes Moment halten. Wird es grösser: ${R('ku16', p, 0)}.`, rutscht],
    [`b) Alle Teile sind noch ganz. Ist das Hindernis weg, ${R('ku16', p, 1)}. Nur der Belag nutzt sich etwas ab.`, marke(rt, 612, 26, true)],
    [`c) Das passt dort, wo es oft kurz klemmt: ${R('ku16', p, 2)}. Einen neuen Bolzen braucht nur die Brechbolzenkupplung.`, () => B.gebrochen()],
    ['Die Grenze stellt die Mutter ein. Sie spannt die Feder: Mehr Vorspannung gibt mehr Reibung. Warnung: Langes Rutschen macht die Beläge heiss.', ring(rutschDruck, MUTTER)],
  ] : [
    ['Die Maschine steht plötzlich, der Motor drückt weiter. Das Drehmoment steigt. Suche die schwächste Stelle auf dem Weg.', bb],
    ['Nur ein dünner Bolzen verbindet Blau und Grün. In der Mitte hat er eine Kerbe. Dort ist am wenigsten Material.', kerbe],
    [`a) Reibbeläge gibt es hier nicht. Also rutscht nichts. ${R('ku16', p, 0)}.`, gebrochen],
    [`b) Der Bolzen ist jetzt in zwei Teilen. Danach ${R('ku16', p, 1)}. Er war die geplante Bruchstelle (Sollbruchstelle).`, wort(gebrochen, 320, 322, 'Bolzen ersetzen', ROT)],
    [`c) Das passt, wo Überlast selten ist, aber hart kommt: ${R('ku16', p, 2)}.`, marke(gebrochen, 612, 26, true)],
    ['Nie einen stärkeren Bolzen einsetzen. Sonst bricht beim nächsten Mal statt des Bolzens ein teures Teil.', ring(bb, BOLZEN)],
  ]); },
  ku18: (p) => { const an = p.an as boolean; return E([
    ['Schau auf den Rand der Glocke. Berühren die braunen Beläge sie, oder ist dort ein Spalt?', fl(an)],
    an ? ['Kein Spalt: Die Beläge liegen an. Das geht nur, wenn die Fliehkraft (Pfeile) grösser ist als die Kraft der Federn. Dafür muss es schnell drehen.', fliehAussen]
      : ['Links und rechts ist ein Spalt. Die Zugfedern sind stärker als die Fliehkraft und halten die Gewichte innen. Die Nabe dreht also langsam.', ring(fl(false), ...SPALT)],
    [`a) ${an ? 'Die Beläge nehmen die Glocke durch Reibung mit' : 'Ohne Berührung gibt es keine Reibung'}. Zustand: ${R('ku18', p, 0)}.`, an ? bogen(fliehAussen, 230, 175, 148, -150, -60, 'V') : wort(ring(fl(false), ...SPALT), 230, 340, 'keine Reibung', ROT)],
    [`b) Fliehkraft drückt nach aussen und kuppelt ein. Zum Trennen braucht es etwas, das nach innen zieht: ${R('ku18', p, 1)}.`, fliehInnen],
    [`c) Es passen Maschinen, bei denen der Motor im Leerlauf frei drehen soll: ${R('ku18', p, 2)}. Mit mehr Gas fährt es von selbst an.`, fl(!an)],
    ['Die Seilwinde passt nicht. Sie muss im Stand halten. Im Stand gibt es keine Fliehkraft, die Kupplung wäre offen.', marke(ring(fl(false), ...SPALT), 420, 340, false)],
  ]); },
  ku20: (p) => { const z = p.zu as boolean; return E([
    ['Die Taschen im Stern sind auf einer Seite tief, auf der anderen flach. Wo liegen die Rollen?', fr(z)],
    z ? ['Die Rollen stecken im engen Teil, zwischen Stern und Ring. Sie klemmen wie ein Keil. Ring und Stern drehen zusammen.', rollen(true)]
      : ['Die Rollen liegen im tiefen Teil. Dort haben sie Luft. Der Stern dreht, ohne den Ring mitzunehmen.', rollen(false)],
    [z ? `a) Das Ritzel treibt also das Hinterrad an. Am Velo: ${R('ku20', p, 0)}.` : `a) Das Hinterrad dreht, das Ritzel nicht. Am Velo: ${R('ku20', p, 0)}.`, wort(rollen(z), 230, 344, z ? 'klemmt: nimmt mit' : 'locker: trennt', z ? C.M : ROT)],
    [`b) Beim Rollen ist das Hinterrad schneller als das Ritzel. Es überholt und schiebt die Rollen ins Weite. Er trennt, wenn ${R('ku20', p, 1)}.`, wort(rollen(false), 230, 344, 'Hinterrad überholt', C.V)],
    ['Dreht das <b>treibende</b> Teil schneller, passiert das Gegenteil: Es zieht die Rollen ins Enge, und sie klemmen. Darum heisst er auch Überholkupplung.', rollen(true)],
  ]); },
  ku21: (p) => { const L = p.leit as boolean; return E([
    ['Die zwei Schaufelräder berühren sich nicht. Folge den orangen Pfeilen: Wo wird das Öl angetrieben, wo gibt es seine Kraft ab?', st(L)],
    ['Links ist der Motor. Das Rad auf dieser Seite schleudert das Öl nach aussen, wie eine Pumpe. Das ist das Pumpenrad (1).', ring(st(L), PUMPE)],
    ['Rechts trifft das Öl auf die Schaufeln und dreht sie, wie bei einer Turbine. Das ist das Turbinenrad (2). Aussen hält das Gehäuse (3) das Öl.', ring(st(L), TURBINE)],
    L ? [`a) Zwischen den zwei Rädern steht noch ein drittes Teil. Es leitet das Öl um. Teil 4: ${R('ku21', p, 0)}. Mit ihm wird die Kupplung zum Drehmomentwandler.`, ring(st(true), ...LEIT)]
      : [`a) Teil 1 sitzt auf der Motorseite und treibt das Öl an: ${R('ku21', p, 0)}. Ein Leitrad stünde zwischen den zwei Rädern. Hier fehlt es.`, ring(st(false), PUMPE)],
    [`b) Öl gibt nach. Darum läuft eine grosse Masse langsam und weich an: ${R('ku21', p, 1)}.`, wort(st(L), 320, 26, 'weich, ohne Verschleiss', C.M)],
    ['Zum genauen Positionieren taugt sie nicht. Das Turbinenrad dreht immer etwas langsamer (Schlupf). Der Weg stimmt dann nicht.', wort(wort(st(L), 236, 26, 'n_1', C.V), 410, 26, 'n_2 kleiner', C.V)],
  ]); },
  ku25: (p) => E([
    ['Frage bei jeder Maschine: Was muss die Kupplung hier können? Wenn sie das nicht kann, ist die Wahl falsch.', () => B.baum()],
    ['① Die Kette der Motorsäge soll im Leerlauf stehen. Die Fliehkraftkupplung greift erst bei hoher Drehzahl. Das passt.', marke(fliehAussen, 420, 340, true)],
    ['② Beim Rollen sollen die Pedale stillstehen. Der Freilauf trennt, wenn das Rad überholt. Das passt.', marke(rollen(false), 420, 340, true)],
    ['④ Beim Gangwechsel muss man unter Last trennen. Die Lamellenkupplung schaltet mit Reibung. Das passt.', marke(merk('lamellen'), 612, 26, true)],
    [`③ Trifft die Schneefräse einen Stein, muss die Kupplung trennen. Eine Flanschkupplung ist fest verschraubt und trennt nie. Falsch ist ${R('ku25', p)}.`, marke(merk('flansch'), 612, 26, false)],
    ['Richtig wäre eine Sicherheitskupplung: Brechbolzen- oder Rutschkupplung. Der Bolzen bricht, das Getriebe bleibt ganz.', gebrochen],
  ]),
  ku30: (p) => E([
    ['Lies zuerst die Achsen: nach rechts die Zeit t, nach oben das Drehmoment M. Wie verläuft die grüne Kurve?', () => durchrast()],
    ['Im Betrieb liegt die Kurve deutlich unter der gestrichelten Linie. Dann steigt sie: Etwas klemmt. An der Linie bricht sie ab.', linie],
    [`a) Die Linie ist also die Grenze, bei der die Kupplung auslöst: ${R('ku30', p, 0)}. Das Nennmoment des Motors liegt tiefer, im Bereich «Betrieb».`, tausche(linie, ['?', 'Grenzdrehmoment'])],
    [`b) Bei A fällt das Moment sofort auf 0. Tellerfedern hielten bis dahin Kugeln in ihren Sitzen. Jetzt: ${R('ku30', p, 1)}.`, punktA],
    [`c) Die Federn bestimmen, wann die Kugeln springen. Eine Mutter spannt sie mehr oder weniger. Eingestellt wird die Grenze ${R('ku30', p, 2)}.`, tausche(linie, ['?', 'höher = Feder mehr gespannt'])],
    [[`d) ${R('ku30', p, 3)}. Beim Weiterdrehen finden die Kugeln den nächsten Sitz. Es braucht kein Ersatzteil.`,
      `d) ${R('ku30', p, 3)}. Klauen stecken ineinander und halten von selbst. Eine Schliesskraft braucht nur, wer mit Reibung überträgt.`,
      `d) ${R('ku30', p, 3)}. Die Reibflächen rutschen am Anfang und nehmen die Welle langsam mit. Nichts schlägt aufeinander.`][p.w as number], [() => durchrast({ zeigen: true }), merk('klauen'), merk('lamellen')][p.w as number]],
    ['Zum Vergleich: Ein Brechbolzen wäre jetzt kaputt. Eine Rutschkupplung würde weiter rutschen und heiss werden. Hier ist der Antrieb nach 2 bis 3 ms aus.', () => durchrast({ zeigen: true })],
  ]),
  ku37: (p) => E([
    [p.b ? 'Suche im Bild: Was presst die Teile zusammen? Und was kannst du daran verstellen?' : 'Suche im Bild die dünnste Stelle zwischen Blau und Grün. Was passiert dort, wenn das Moment zu gross wird?', p.b ? rt : bb],
    p.b ? [`a) Die Feder drückt das Rad gegen die Beläge. Mehr Vorspannung gibt mehr Reibung. Eingestellt wird ${R('ku37', p, 0)}.`, ring(rutschDruck, MUTTER)]
      : [`a) Alles geht durch den Bolzen mit der Kerbe. Bei Überlast: ${R('ku37', p, 0)}.`, kerbe],
    p.b ? ['Gehärtete Buchsen sind falsch. Sie gehören zur Brechbolzenkupplung und sorgen dort für eine saubere Scherkante.', ring(bb, ...BUCHSEN)]
      : ['Die gehärteten Buchsen brechen nicht. Sie sind hart, damit ihre Kanten den Bolzen sauber abscheren.', ring(bb, ...BUCHSEN)],
    [`b) Beide Arten schützen vor zu viel <b>Drehmoment</b>. Das Moment löst sie aus: ${R('ku37', p, 1)}. Die Drehzahl löst nur die Fliehkraftkupplung aus.`, p.b ? rutscht : gebrochen],
    [`c) Diese Frage gilt der Lamellenkupplung, nicht dem Bild. Sie schaltet unter Last und baut klein. Im Unterricht: ${R('ku37', p, 2)}.`, merk('lamellen')],
    ['Verwechsle die Liste nicht: «Verpackungsanlagen, Förderanlagen, Handbohrmaschinen» gehört zu den <b>formschlüssigen</b> Schaltkupplungen.', mitZeilen(merk('klauen'), ['formschlüssig: Klauen'])],
  ]),
};
