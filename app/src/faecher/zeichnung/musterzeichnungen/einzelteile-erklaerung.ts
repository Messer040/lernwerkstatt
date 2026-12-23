// Bild-Erklärung zum Paket «Einfache Einzelteile» (mze1–mze14). Rechnungen aus einzelteile.ts, Bilder aus einzelteile-bilder.ts.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { baukastenLoesungsbild } from '../../../core/ui/baukasten';
import { hervor } from '../zeichnungen-lesen/bilder';
import { freistichAussen } from '../gewinde/daten';
import * as B from './einzelteile-bilder';
import * as A from './einzelteile';

const { zk } = B;
type BaukastenAsk = Parameters<typeof baukastenLoesungsbild>[0];
const loesungBild = (id: string, p: unknown): Bild => () => baukastenLoesungsbild(A.EINZELTEILE_TASKS.find((t) => t.id === id)!.asks(p)[0] as BaukastenAsk);
const vz = (x: number) => (x === 0 ? '0' : (x > 0 ? '+' : '−') + Math.abs(x));

export const EINZELTEILE_SCHRITTE: SchrittMap = {
  mze1: (p) => {
    const g = B.GABELN[p.g], blatt = (n: number): Bild => () => B.gabelblatt(g, { marken: p.m.slice(0, n) });
    return E([
      ['Das Blatt zeigt ein einziges Teil. Oben steht die Ansicht, unten der Schnitt A-A. Der Schnitt zeigt das Teil von oben, längs aufgeschnitten.', blatt(0)],
      ...p.m.map((m: B.GabelMarke, i: number): [string, Bild] => [`Stelle ${i + 1}: <b>${A.MARKE[m][0]}</b>. ${A.MARKE[m][1]}`, blatt(i + 1)]),
    ]);
  },

  mze2: (p) => {
    const g = B.GABELN[p.g], s = A.schlitzTief(g), b = (r?: 'hilf' | 'ted'): Bild => () => B.gabelblatt(g, { masse: ['laengen'], hilf: '( ? )', rahmen: r });
    const fertig: Bild = () => B.gabelblatt(g, { masse: ['laengen'] });
    return E([
      [gegGes(`Gesamtlänge ${g.L} ±0,5, Bohrung ${g.a} ab rechts, Schlitzgrund ${g.sl} ±0,5 ab rechts`, 'Hilfsmass, grösste und kleinste Schlitztiefe'), b()],
      ['Suche die gemeinsame Bezugsfläche. Alle drei Masse beginnen an der rechten Planfläche. Darum kannst du sie voneinander abziehen.', b()],
      [`Hilfsmass: ${g.L} − ${g.a} = <b>${g.L - g.a} mm</b>. Es steht in runden Klammern, weil es sich aus den anderen ergibt.`, fertig],
      [`Das Kästchen um ${g.a} heisst: theoretisch genaues Mass. Es hat keine eigene Toleranz. Der Toleranzrahmen der Position sagt, wie weit die Bohrung daneben liegen darf. Er ist hier weggelassen.`, () => B.gabelblatt(g, { masse: ['laengen'], rahmen: 'ted' })],
      ['Der Schlitz geht von der linken Fläche bis zum Schlitzgrund. Seine Tiefe ist Gesamtlänge minus Mass bis zum Schlitzgrund.', hebe(fertig, `${g.L} ±0,5`, `${g.sl} ±0,5`)],
      [`Am tiefsten: Bolzen lang, Grundmass klein. ${zk(g.L + 0.5)} − ${zk(g.sl - 0.5)} = <b>${s.max} mm</b>.`, mitZeilen(fertig, [`t_max = ${zk(g.L + 0.5)} − ${zk(g.sl - 0.5)} = ${s.max} mm`], { resultat: true })],
      [`Am wenigsten tief: Bolzen kurz, Grundmass gross. ${zk(g.L - 0.5)} − ${zk(g.sl + 0.5)} = <b>${s.min} mm</b>.`, mitZeilen(fertig, [`t_min = ${zk(g.L - 0.5)} − ${zk(g.sl + 0.5)} = ${s.min} mm`], { resultat: true })],
      [`Kontrolle: Zwischen ${s.max} und ${s.min} liegen 2 mm. Das ist die Summe der beiden Toleranzen von je 1 mm.`, fertig],
    ], { falle: 'Bei gerechneten Massen zählen beide Toleranzen zusammen, nicht nur eine.' });
  },

  mze3: (p) => {
    const g = B.GABELN[p.g], b: Bild = () => B.schnittWahl(g, p.r), i = p.r.indexOf('richtig');
    return E([
      ['Die Schnittebene A-A liegt auf der Achse. Die Pfeile zeigen nach unten. Du schaust also von oben auf die untere Hälfte.', () => B.gabelblatt(g, {})],
      ['Links läuft die Ebene durch den Schlitz. Dort ist Luft. Der Zinken liegt darunter: Umriss ja, Schraffur nein.', () => B.gabelblatt(g, { rahmen: 'zinken' })],
      ['Von oben blickst du in die Querbohrung hinein. Sie ist ein Kreis.', () => B.gabelblatt(g, { marken: ['querbohrung'] })],
      ['Beim Innengewinde ist das Kernloch breit gezeichnet. Der Gewindegrund liegt aussen und ist schmal. Die Schraffur geht bis zum Kernloch.', () => B.gabelblatt(g, { marken: ['gewinde'] })],
      [`Nur Schnitt <b>${'ABCD'[i]}</b> erfüllt alle drei Punkte.`, () => B.schnittWahl(g, p.r, { nur: 'richtig' })],
      ['Prüfe zum Schluss die anderen drei. Jeder hat genau einen Fehler: Schraffur im Schlitz, vertauschte Gewindelinien oder Linien statt Kreis.', b],
    ]);
  },

  mze4: (p) => {
    const g = B.GABELN[p.g], q = B.schnittKanten(g), roh: Bild = () => q.bild(false);
    return E([
      ['Gehe die Form von links nach rechts ab: ebener Zinken, volles Material, Bohrspitze, Kernloch, Gewinde, Öffnung.', roh],
      ['<b>Schlitzgrund:</b> Hier steigt das Material bis zur Schnittebene an. Die Grundfläche des Schlitzes siehst du als breite Linie.', dazu(roh, (s) => hervor(s, q.xs - 10, q.y - q.w - 8, 20, 2 * q.w + 16))],
      ['<b>Kernloch:</b> Der Zylinder geht in den Kegel der Bohrspitze über. Dazwischen liegt eine Kante.', dazu(roh, (s) => hervor(s, q.xk - 10, q.y - q.rk - 8, 20, 2 * q.rk + 16))],
      ['<b>Gewinde:</b> Das Ende der nutzbaren Länge zeichnest du als breite Linie. Sie geht bis zum Gewindegrund.', dazu(roh, (s) => hervor(s, q.xt - 10, q.y - q.rm - 8, 20, 2 * q.rm + 16))],
      ['<b>Öffnung:</b> Hinter der Schnittebene läuft der Lochrand weiter. Darum geht die Linie über das offene Loch.', dazu(roh, (s) => hervor(s, q.xl - 10, q.y - q.rk - 8, 20, 2 * q.rk + 16))],
      ['Fertig. Die Fase links bekommt keine Linie. Du schaust auf die ebene Innenseite des Zinkens, die Fase liegt aussen am Mantel.', loesungBild('mze4', p)],
    ], { falle: 'In offenen Bohrungen gehen die Kanten vergessen. An jeder Stirnseite und jedem Absatz läuft eine Linie über das Loch.' });
  },

  mze5: (p) => {
    const g = B.GABELN[p.g], R = g.D / 2, w = 2 * B.zinken(g), t = B.bogenTief(g);
    const b = (r?: 'bogen' | 'zinken', z?: string): Bild => () => B.gabelblatt(g, { masse: ['schlitz', 'bohrung', 'D', 'zinken'], rahmen: r, zinken: z });
    return E([
      [gegGes(`Bolzen ⌀D = ${g.D}, Schlitz b = ${g.b}, Bohrung ⌀d = ${g.d} (mm)`, 'Grund für den Bogen, Breite w, Tiefe des Bogens'), b()],
      ['Der Mantel ist rund, die Bohrung auch. Wo sich zwei Zylinder treffen, entsteht eine gebogene Durchdringung. Von der Seite siehst du sie als Bogen.', b('bogen')],
      ['Innen am Schlitz ist die Fläche eben. Darum ist der Lochrand dort eine gerade Linie.', b('bogen')],
      [`Jetzt der Zinken. Seine Innenseite liegt b/2 = ${zk(g.b / 2)} mm neben der Achse. Dort ist der Kreis schmaler als in der Mitte.`, b('zinken')],
      [`Schau den Bolzen von links an. Rechtwinkliges Dreieck: Hypotenuse D/2 = ${zk(R)}, Kathete b/2 = ${zk(g.b / 2)}. w = 2 · √(${zk(R)}² − ${zk(g.b / 2)}²) = <b>${zk(w)} mm</b>.`, mitZeilen(() => B.gabelVonLinks(g, 'zinken'), [`w = 2 · √(${zk(R)}² − ${zk(g.b / 2)}²) = ${zk(w)} mm`], { resultat: true })],
      [`Gleiches Dreieck beim Bogen, aber mit d/2 = ${zk(g.d / 2)}: √(${zk(R)}² − ${zk(g.d / 2)}²) = ${zk(R - t)} mm. Tiefe = ${zk(R)} − ${zk(R - t)} = <b>${zk(t)} mm</b>.`, mitZeilen(() => B.gabelVonLinks(g, 'bogen'), [`Tiefe = ${zk(R)} − ${zk(R - t)} = ${zk(t)} mm`], { resultat: true })],
      [`Kontrolle: w muss kleiner als D sein. ${zk(w)} < ${g.D}. Im Schnitt A-A steht das volle Material tatsächlich etwas vor.`, b(undefined, `w = ${zk(w)}`)],
    ]);
  },

  mze6: (p) => {
    const g = A.kurz(B.GABELN[p.g], p.k), q = A.grundloch(g), b: Bild = () => B.gabelblatt(g, { masse: ['tiefen'] });
    return E([
      [gegGes(`M${g.M}, Gewindetiefe ${g.tb} +1/0, Bohrtiefe ${g.tk} +0,6/0, Schlitzgrund bei ${g.sl}, e<sub>1</sub> = ${zk(q.e)} mm`, 'Bohrer-⌀, kleinster Platz, Entscheid, Restwand'), b],
      [`Zuerst bohren, dann Gewinde schneiden. Kernlochbohrer für M${g.M}: <b>⌀${zk(q.dK)} mm</b> (Tabellenbuch).`, hebe(b, `M${g.M}`)],
      ['Der Gewindebohrer hat vorne einen Anschnitt. Die ersten Zähne schneiden noch nicht voll. Darum muss das Loch tiefer sein als das Gewinde.', () => B.gabelblatt(g, { masse: ['tiefen'], marken: ['spitze'] })],
      [`Schlimmster Fall: Gewinde am tiefsten (${g.tb} + 1 = ${g.tb + 1}), Bohrung am wenigsten tief (${g.tk}). Platz = ${g.tk} − ${g.tb + 1} = <b>${q.platz} mm</b>.`, mitZeilen(hebe(b, String(g.tb), String(g.tk)), [`Platz = ${g.tk} − ${g.tb + 1} = ${q.platz} mm`], { resultat: true })],
      [`Vergleich: ${q.platz} mm ${q.reicht ? '>' : '<'} ${zk(q.e)} mm. ${q.reicht ? 'Der Platz reicht.' : 'Der Platz reicht nicht. Die Bohrung muss tiefer oder das Gewinde kürzer werden.'}`, mitZeilen(b, [`${q.platz} mm ${q.reicht ? '>' : '<'} e_1 = ${zk(q.e)} mm`, q.reicht ? 'reicht' : 'reicht nicht'], { resultat: true })],
      [`Restwand: Vom Schlitzgrund (${g.sl}) die Bohrtiefe (${g.tk}) und die Bohrspitze (0,3 · ${zk(q.dK)} = ${zk(0.3 * q.dK)}) abziehen: <b>${zk(q.wand)} mm</b>.`, mitZeilen(hebe(b, `${g.sl} ±0,5`), [`${g.sl} − ${g.tk} − ${zk(0.3 * q.dK)} = ${zk(q.wand)} mm`], { resultat: true })],
      [`Kontrolle rückwärts: ${g.tk} + ${zk(0.3 * q.dK)} + ${zk(q.wand)} = ${g.sl} mm. Stimmt.`, b],
    ], { falle: 'Die Tiefe eines Grundlochs zählt ohne Bohrspitze.' });
  },

  mze7: (p) => {
    const g = B.GABELN[p.g], b = (nur?: 'sym' | 'recht'): Bild => () => B.gabelGps(g, zk(p.t), { nur });
    return E([
      [gegGes(`Symmetrie ${zk(p.t)} zu A, Rechtwinkligkeit 0,1 zu C`, 'Bezug A, Bedeutung der Rahmen, grösster Versatz'), b()],
      [`Bezug A: Das schwarze Dreieck steht genau in der Verlängerung der Masslinie von ⌀${g.D}. Dann ist nicht der Mantel gemeint, sondern die <b>Achse</b>.`, hebe(b(), `⌀${g.D} h9`)],
      ['Auch der Pfeil des Rahmens trifft die Masslinie des Schlitzes. Toleriert ist darum die <b>Mittelebene</b> des Schlitzes.', hebe(b(), String(g.b))],
      ['Unterer Rahmen, drei waagrechte Striche: Symmetrie. Die Mittelebene liegt zwischen zwei Ebenen, mittig zur Achse A.', b('sym')],
      [`Die Zone ist ${zk(p.t)} mm breit, je zur Hälfte auf beiden Seiten. Versatz höchstens ${zk(p.t)} : 2 = <b>${zk(p.t / 2, 3)} mm</b>.`, mitZeilen(b('sym'), [`Versatz = ${zk(p.t)} : 2 = ${zk(p.t / 2, 3)} mm`], { resultat: true })],
      ['Oberer Rahmen, rechter Winkel: Rechtwinkligkeit. Der Schlitz steht rechtwinklig zur rechten Planfläche C.', b('recht')],
      ['Warum beides? Die Lasche soll mittig und nicht schräg im Bolzen sitzen. Sonst klemmt das Gelenk.', () => B.gelenk(B.LASCHEN[0], { ohneText: true })],
    ]);
  },

  mze8: (p) => {
    const g = B.SCHRAUBEN[p.g], f = freistichAussen(g.M), it = A.IT13(f.dg) / 1000, b = (r?: B.RaendelOpt['rahmen']): Bild => () => B.raendelschraube(g, { rahmen: r }).s;
    return E([
      [gegGes(`Kopfhöhe (${g.h}), Fasen 2×45° und 1×45°, Freistich ⌀${zk(f.dg)} h13`, 'Rändelangabe, Rändelbreite, Mindestmass des Freistichs, Zweck'), b()],
      [`Angabe am Kopf: B = gekreuzte Riefen (A = achsparallele). p${zk(g.p)} = Teilung ${zk(g.p)} mm, der Abstand von Riefe zu Riefe.`, b('raendel')],
      [`Rändeln drückt Werkstoff nach aussen. Der Kopf wird dabei grösser. ⌀${g.D} gilt für das <b>fertige</b> Rändel, über den Spitzen gemessen.`, hebe(b(), `⌀${g.D}`)],
      [`Breite des Rändels: Kopfhöhe minus beide Fasen. ${g.h} − 2 − 1 = <b>${g.h - 3} mm</b>.`, mitZeilen(hebe(b(), '2×45°', '1×45°', `(${g.h})`), [`${g.h} − 2 − 1 = ${g.h - 3} mm`], { resultat: true })],
      [`Freistich: Durchmesser ${zk(f.dg)}, Breite ${zk(f.g)}, Radius ${zk(f.r)}. Der kleine Radius vermindert die Kerbwirkung.`, b('freistich')],
      [`Kleines h: oberes Abmass 0, alles geht nach unten. Mindestmass = ${zk(f.dg)} − ${zk(it)} = <b>${zk(f.dg - it)} mm</b>.`, mitZeilen(b('freistich'), [`${zk(f.dg)} − ${zk(it)} = ${zk(f.dg - it)} mm`], { resultat: true })],
      ['Zweck: Das Werkzeug läuft im Freistich aus. Das Gewinde ist bis zum Kopf nutzbar, und der Kopf liegt satt auf.', b('freistich')],
    ]);
  },

  mze9: (p) => {
    const g = B.SCHRAUBEN[p.g], b: Bild = () => B.raendelschraube(g, { falsch: true }).s, gut: Bild = () => B.raendelschraube(g).s;
    return E([
      ['Prüfe der Reihe nach: Durchmesser, Längen, Linienarten. Vergleiche jede Stelle mit der Regel.', b],
      [`<b>Durchmesser:</b> Der Kopf ist rund, du siehst ihn aber von der Seite. Darum braucht das Mass ein ⌀-Zeichen: ⌀${g.D}.`, hebe(b, String(g.D))],
      [`<b>Längen:</b> ${g.h} + ${g.l} = ${g.h + g.l}. Alle drei Masse sind eingetragen, die Kette ist geschlossen. ${g.h} gehört in die Klammer.`, hebe(b, String(g.h), String(g.l), String(g.h + g.l))],
      ['<b>Linien:</b> Beim Aussengewinde ist die Gewindespitze breit und der Gewindegrund schmal. Hier sind beide breit.', () => B.raendelschraube(g, { falsch: true, rahmen: 'gewinde' }).s],
      ['So ist die Zeichnung richtig.', gut],
    ], { falle: 'Lies zuerst die Masse, dann die Linien. Eine zu breite Linie fällt leicht nicht auf.' });
  },

  mze10: (p) => {
    const h = B.HALTER[p.h], i = p.r.indexOf('richtig'), b: Bild = () => B.haltebolzen(h, { wahl: p.r });
    return E([
      ['Der Schnittverlauf geht durch die Stelle mit dem Kreuz. Die Pfeile zeigen nach rechts. Du schaust also von links auf die Schnittfläche.', b],
      ['Das Kreuz aus schmalen Volllinien heisst: Diese Fläche ist eben. Sie schaut dich in der Ansicht direkt an.', () => B.haltebolzen(h, { wahl: p.r, rahmen: 'kreuz' })],
      ['Der Umriss oben und unten läuft gerade durch. Dort ist der Bolzen noch rund. Flächen oben und unten scheiden aus.', b],
      ['Was in der Ansicht vorne und hinten liegt, erscheint im Querschnitt links und rechts. Für den Schlüssel braucht es zwei Flächen gegenüber.', () => B.haltebolzen(h, { quer: true })],
      [`Richtig ist darum <b>${'ABCD'[i]}</b>.`, () => B.haltebolzen(h, { wahl: p.r, nur: 'richtig' })],
    ]);
  },

  mze11: (p) => {
    const h = B.HALTER[p.h], q = A.halterLaenge(h), H = B.flaechenHoehe(h);
    const b = (hilf = '( ? )', r?: 'hilf' | 'kreuz'): Bild => () => B.haltebolzen(h, { masse: true, quer: true, hilf, roh: true, rahmen: r });
    const voll = b(`(${q.L})`);
    return E([
      [gegGes(`Zapfen ${h.l1} +0,5/0 und ${h.l3} +0,5/0, Schaft ${h.l2} ±1, ⌀${h.D}, Schlüsselweite ${h.sw}`, 'Hilfsmass, Grenzmasse der Länge, Höhe der Fläche'), b()],
      [`Hilfsmass = Summe der drei Teile: ${h.l1} + ${h.l2} + ${h.l3} = <b>${q.L} mm</b>.`, tausche(b(undefined, 'hilf'), ['( ? )', `(${q.L})`])],
      [`Am längsten: überall das obere Abmass. ${zk(h.l1 + 0.5)} + ${h.l2 + 1} + ${zk(h.l3 + 0.5)} = <b>${q.max} mm</b>.`, mitZeilen(voll, [`${zk(h.l1 + 0.5)} + ${h.l2 + 1} + ${zk(h.l3 + 0.5)} = ${q.max} mm`], { resultat: true })],
      [`Am kürzesten: überall das untere Abmass. ${h.l1} + ${h.l2 - 1} + ${h.l3} = <b>${q.min} mm</b>.`, mitZeilen(voll, [`${h.l1} + ${h.l2 - 1} + ${h.l3} = ${q.min} mm`], { resultat: true })],
      ['Höhe der Fläche: Im Querschnitt ist jede Fläche eine Sehne des Kreises. Diese Sehne siehst du in der Ansicht als Höhe.', b(`(${q.L})`, 'kreuz')],
      [`Pythagoras: Höhe = √(D² − SW²) = √(${h.D}² − ${h.sw}²) = <b>${zk(H)} mm</b>.`, mitZeilen(b(`(${q.L})`, 'kreuz'), [`√(${h.D}² − ${h.sw}²) = ${zk(H)} mm`], { resultat: true })],
      [`Kontrolle: ${zk(H)}² + ${h.sw}² = ${zk(H * H + h.sw * h.sw, 0)} und ${h.D}² = ${h.D * h.D}. Stimmt.`, voll],
      ['Symbol mit Kreis auf dem Mantel: kein Werkstoff abtragen. Der gezogene Rundstahl hat schon h11 und bleibt, wie er ist.', voll],
    ]);
  },

  mze12: (p) => {
    const g = B.LASCHEN[p.g], { m6, P9, E7 } = A.STIFT[g.d], q = A.stiftPassung(g.d), b = (h?: 'lasche' | 'bolzen'): Bild => () => B.gelenk(g, { hebe: h });
    return E([
      [gegGes(`Stift m6: ${vz(m6[1])}/${vz(m6[0])}, Lasche P9: ${vz(P9[1])}/${vz(P9[0])}, Bolzen E7: ${vz(E7[1])}/${vz(E7[0])} (µm)`, 'Übermass in der Lasche, Spiel im Bolzen'), b()],
      ['Ein Stift, zwei Passungen. In der Lasche ist die Bohrung immer kleiner als der Stift: Übermass.', b('lasche')],
      [`Mindestübermass: kleinster Stift, grösste Bohrung. ${m6[0]} − (${vz(P9[1])}) = <b>${q.uMin} µm</b>.`, mitZeilen(b('lasche'), [`${m6[0]} − (${vz(P9[1])}) = ${q.uMin} µm`], { resultat: true })],
      [`Höchstübermass: grösster Stift, kleinste Bohrung. ${m6[1]} − (${vz(P9[0])}) = <b>${q.uMax} µm</b>.`, mitZeilen(b('lasche'), [`${m6[1]} − (${vz(P9[0])}) = ${q.uMax} µm`], { resultat: true })],
      [`Im Gabelbolzen ist die Bohrung immer grösser: Spiel. Mindestspiel = ${E7[0]} − ${m6[1]} = <b>${q.sMin} µm</b>.`, mitZeilen(b('bolzen'), [`${E7[0]} − ${m6[1]} = ${q.sMin} µm`], { resultat: true })],
      [`Höchstspiel: grösste Bohrung, kleinster Stift. ${E7[1]} − ${m6[0]} = <b>${q.sMax} µm</b>.`, mitZeilen(b('bolzen'), [`${E7[1]} − ${m6[0]} = ${q.sMax} µm`], { resultat: true })],
      [`Kontrolle: Der Unterschied ${q.uMax} − ${q.uMin} = ${q.uMax - q.uMin} µm ist die Summe der Toleranzen von Stift (${m6[1] - m6[0]}) und Lasche (${P9[1] - P9[0]}).`, b()],
      ['Bewegung: Der Stift sitzt fest in der Lasche. Beide drehen zusammen im Gabelbolzen.', b()],
    ]);
  },

  mze13: (p) => {
    const g = B.LASCHEN[p.g], t = g.t, q = A.laschenSpiel(t), b = (r?: 'eben' | 'dicke'): Bild => () => B.laschenblatt(g, { rahmen: r });
    return E([
      [gegGes(`Lasche ${t} h11 (0/−${zk(A.IT11(t) / 1000, 3)}), Schlitz ${t} +0,2/+0,1, Ebenheit 0,1`, 'kleinstes und grösstes Spiel, Platzbedarf im schlimmsten Fall'), b()],
      [`Kleinstes Spiel: engster Schlitz minus dickste Lasche. ${zk(t + 0.1)} − ${t} = <b>0,1 mm</b>.`, mitZeilen(b('dicke'), [`${zk(t + 0.1)} − ${t} = 0,1 mm`], { resultat: true })],
      [`Grösstes Spiel: breitester Schlitz minus dünnste Lasche. ${zk(t + 0.2)} − ${zk(q.duenn, 3)} = <b>${zk(q.max, 3)} mm</b>.`, mitZeilen(b('dicke'), [`${zk(t + 0.2)} − ${zk(q.duenn, 3)} = ${zk(q.max, 3)} mm`], { resultat: true })],
      ['Das Parallelogramm heisst Ebenheit. Die Fläche liegt zwischen zwei parallelen Ebenen mit Abstand 0,1 mm. Eine Formtoleranz braucht keinen Bezug.', b('eben')],
      ['Nach ISO 8015 gelten Mass und Form unabhängig. Das Dickenmass misst du örtlich, zwischen zwei Punkten. Auch eine krumme Lasche kann überall gleich dick sein.', () => B.laschenKrumm(t)],
      [`Platzbedarf: ${t} + 0,1 = <b>${zk(q.wirksam)} mm</b>. So viel Platz braucht die dickste Lasche, wenn sie zusätzlich 0,1 mm krumm ist.`, mitZeilen(() => B.laschenKrumm(t, zk(q.wirksam)), [`${t} + 0,1 = ${zk(q.wirksam)} mm`], { resultat: true })],
      [`Vergleich mit dem engsten Schlitz: ${zk(t + 0.1)} mm. Gleich gross, es geht gerade noch. Darum ist der Schlitz mit +0,1 bis +0,2 bemasst.`, () => B.gelenk(g, { ohneText: true })],
    ], { falle: 'Mit «Tolerierung ISO 8015» kommt die Formabweichung zum Mass dazu. Nur mit Ⓔ (Hüllbedingung) am Mass wäre sie darin enthalten.' });
  },

  mze14: (p) => {
    const f = A.FALL[p.v], b = (rahmen?: 'nr' | 'werkstoff' | 'schicht'): Bild => () => B.kopf({ ...f, rahmen }), n1 = A.NUMMER[f.name1];
    return E([
      ['Im Schriftfeld steht der Werkstoff doppelt: als Kurzname und als Nummer. Beide müssen denselben Stahl meinen.', b()],
      [`Kurzname ${f.name1} im Auszug suchen: Die Nummer ist <b>${n1}</b>.`, b('werkstoff')],
      [`Im Schriftfeld steht ${f.nr}. Das ist ${f.name2}, ein anderer Stahl. Die beiden Angaben widersprechen sich.`, b('nr')],
      ['+C beschreibt den Lieferzustand: kaltgezogen. Das C direkt im Namen heisst etwas anderes: gut kalt umformbar.', b('werkstoff')],
      ['DIN 50938 steht für Brünieren. Die schwarze Schicht ist nur 1 bis 2 µm dick und schützt zusammen mit Öl.', b('schicht')],
      [`So ist es richtig: ${f.werkstoff} / ${n1}. Bei einem Widerspruch in der Praxis immer nachfragen, nicht raten.`, () => B.kopf({ ...f, gut: n1, rahmen: 'nr' })],
    ]);
  },
};
