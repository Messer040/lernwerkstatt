// Bild-Erklärung Karte «Schweissverfahren»: fg6–fg13, fg50–fg53.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, line } from '../../../core/draw/svg';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { rahmen } from './probetest';
import { LEERLAUF, POSITION, PROZESS } from './rechnen';
import { R1, ablauf, bild, box, farbtafel, gabel, gasRichtung, laser, pfad, richtig, ring, schrumpf, strich, t, tab, tm, verfahren, zellen, type Press } from './erklaerung-bilder';

// ---------- fg6 ----------
const GRUPPE: [string, string][] = [['1', 'Lichtbogenschweissen'], ['2', 'Widerstandsschweissen'], ['3', 'Gasschmelzschweissen'], ['4', 'Pressschweissen'], ['5', 'Strahlschweissen'], ['7', 'andere Verfahren']];
const F6: Record<number, [string, number, string, Bild]> = {
  111: ['Die Ziffern 11 stehen für Lichtbogen ohne Schutzgas von aussen. Die letzte 1 ist die umhüllte Stabelektrode von Hand.', 131, 'Beim MIG-Schweissen kommt ein Draht aus einer Gasdüse. Hier brennt ein Stab in der Zange.', () => B.brenner({ art: 'E', namen: true })],
  12: ['Die 2 steht hier für den Lichtbogen unter Pulver. Das Pulver deckt das Schmelzbad ab.', 111, 'Von Hand sieht man den Lichtbogen offen. Beim Unterpulver ist er verdeckt.', verfahren('up', true)],
  131: ['Die 13 ist Metall-Schutzgas: Ein Draht schmilzt ab. Die letzte Ziffer sagt das Gas. 1 heisst inert.', 135, 'Die 5 am Schluss wäre aktives Gas. Das Gerät ist gleich, nur das Gas ist anders.', () => B.brenner({ art: 'MAG', namen: true })],
  135: ['Die 13 ist Metall-Schutzgas: Ein Draht schmilzt ab. Die letzte Ziffer sagt das Gas. 5 heisst aktiv.', 131, 'Die 1 am Schluss wäre inertes Gas. Das Gerät ist gleich, nur das Gas ist anders.', () => B.brenner({ art: 'MAG', namen: true })],
  141: ['Die 14 ist Wolfram-Schutzgas. Die Elektrode ist aus Wolfram und schmilzt nicht ab.', 131, 'Bei 13x ist die Elektrode ein Draht, der abschmilzt. Bei 14x bleibt sie stehen.', () => B.brenner({ art: 'WIG', namen: true })],
  15: ['Die 5 steht hier für Plasma. Auch da brennt ein Lichtbogen an einer Wolframelektrode, aber stark gebündelt.', 141, 'WIG hat auch eine Wolframelektrode. Der Bogen ist dort aber nicht eingeschnürt.', () => B.brenner({ art: 'WIG', namen: true })],
  21: ['Strom fliesst durch den Kontakt. Die 1 ist der einzelne Punkt zwischen zwei Elektroden.', 22, 'Beim Rollennahtschweissen laufen die Elektroden als Rollen. Das gibt viele Punkte in einer Reihe.', verfahren('punkt', true)],
  22: ['Strom fliesst durch den Kontakt. Die 2 sind zwei Rollen. Ihre Punkte überlappen sich zur dichten Naht.', 21, 'Beim Punktschweissen stehen die Elektroden still. Es gibt nur einzelne Punkte.', verfahren('rolle', true)],
  23: ['Strom fliesst durch den Kontakt. Die 3 sind Buckel im Blech. Alle verschweissen gleichzeitig.', 21, 'Beim Punktschweissen sind beide Bleche flach. Die Elektrode bestimmt dort die Stelle.', verfahren('buckel', true)],
  311: ['Die 31 ist Gas mit Sauerstoff. Die letzte 1 ist das Brenngas Acetylen.', 111, 'Bei der 1 vorne brennt ein Lichtbogen. Bei der 3 vorne brennt eine Flamme.', gasRichtung(true)],
  42: ['Pressschweissen braucht keinen Zusatz. Die 2 ist die Reibung: Ein Teil dreht sich gegen das andere.', 21, 'Beim Punktschweissen macht der Strom die Wärme. Darum beginnt jene Nummer mit 2.', verfahren('reib', true)],
  51: ['Ein Strahl schmilzt den Werkstoff. Die 1 ist der Strahl aus Elektronen.', 52, 'Die 52 ist auch ein Strahl, aber Licht (Laser). Man verwechselt die beiden leicht.', laser],
  52: ['Ein Strahl schmilzt den Werkstoff. Die 2 ist der Laserstrahl, also Licht.', 51, 'Die 51 ist auch ein Strahl, aber aus Elektronen. Man verwechselt die beiden leicht.', laser],
  78: ['Die 7 sammelt Verfahren, die sonst nicht passen. Die 8 ist der Bolzen auf dem Blech.', 23, 'Beim Buckelschweissen fliesst Strom durch Erhebungen im Blech. Einen Bolzen gibt es dort nicht.', verfahren('bolzen', true)],
};
const name = (n: number) => PROZESS.find((x) => x[0] === n)![1];

// ---------- fg7 ----------
const F7 = [
  { was: 'S235 ist unlegierter Baustahl. Dazu soll es schnell gehen.', gas: 'Unlegierter Stahl verträgt ein aktives Gas. CO₂ macht den Lichtbogen stabil und den Einbrand tief.', art: 'MAG', verf: 'Ein abschmelzender Draht bringt viel Schweissgut in kurzer Zeit.', nein: 'MIG nimmt reines Argon. Das ist für Aluminium gedacht. Bei unlegiertem Stahl fehlt dann der aktive Anteil.', gase: ['arco2', 'argon', 'co2'] },
  { was: 'AlMg3 ist Aluminium. Es reagiert sehr schnell mit Sauerstoff.', gas: 'Das Gas darf darum nicht reagieren. Es muss inert sein.', art: 'MAG', verf: 'Bei 5 mm Dicke braucht es viel Zusatz. Ein abschmelzender Draht liefert ihn.', nein: 'MAG hat das gleiche Gerät, aber aktives Gas mit CO₂. Das würde das Aluminium oxidieren.', gase: ['argon', 'arco2', 'helium'] },
  { was: 'Das Blech ist nur 1 mm dick und aus Cr-Ni-Stahl. Man sieht die Naht.', gas: 'Die Naht soll blank und sauber sein. Das Gas darf nicht reagieren, also inert.', art: 'WIG', verf: 'Die Wolframelektrode schmilzt nicht ab. So kannst du Wärme und Zusatz getrennt steuern.', nein: 'MIG wäre auch inert. Der Draht bringt aber immer Wärme und Metall zusammen. Das ist für 1 mm zu grob.', gase: ['argon', 'arco2', 'helium'] },
] as const;

// ---------- fg8 / Brenner ----------
export const BR: Record<B.Brenner, { duese: string; dB: Bild; el: string; eB: Bild; nah: B.Brenner; nein: string }> = {
  MAG: { duese: 'Um die Mitte liegt eine silberne Gasdüse. Also kommt das Schutzgas aus dem Brenner.', dB: ring(() => B.brenner({ art: 'MAG' }), 300, 150, 66, 84), el: 'Aus der Mitte kommt ein Draht. Er reicht bis zum Lichtbogen. Von der Seite kommt kein Stab. Also ist der Draht selbst der Zusatz und schmilzt ab.', eB: ring(() => B.brenner({ art: 'MAG' }), 300, 244, 22, 34), nah: 'WIG', nein: 'Bei der Wolframelektrode müsste ein Zusatzstab von der Seite kommen. Den gibt es hier nicht.' },
  WIG: { duese: 'Um die Mitte liegt eine silberne Gasdüse. Also kommt das Schutzgas aus dem Brenner.', dB: ring(() => B.brenner({ art: 'WIG' }), 300, 150, 66, 84), el: 'In der Mitte ist eine spitze Elektrode. Von links kommt ein eigener Zusatzstab. Darum muss die Elektrode nicht abschmelzen. Sie ist aus Wolfram.', eB: ring(() => B.brenner({ art: 'WIG' }), 172, 216, 116, 74), nah: 'MAG', nein: 'Beim Draht gibt es keinen Stab von der Seite. Dort ist der Draht Elektrode und Zusatz zugleich.' },
  E: { duese: 'Hier fehlt die Gasdüse. Eine Zange hält einen schrägen Stab.', dB: ring(() => B.brenner({ art: 'E' }), 150, 62, 74, 48), el: 'Der Stab hat einen hellen Mantel. Das ist die Umhüllung. Sie schmilzt mit und bildet Schutzgas und Schlacke. Darum braucht es keine Gasflasche.', eB: ring(() => B.brenner({ art: 'E' }), 246, 172, 86, 118), nah: 'MAG', nein: 'Beim Metall-Schutzgasschweissen käme ein Draht aus einer Düse. Hier siehst du keine Düse.' },
};

// ---------- fg9 ----------
const F9: Record<string, { sieh: string; regel: string; nah: string; nein: string; mark: [number, number, number, number] }> = {
  PA: { sieh: 'Die Bleche liegen flach. Der Brenner steht über der Naht und zeigt nach unten.', regel: 'Das Schmelzbad liegt wie in einer Wanne. Es kann nicht herauslaufen.', nah: 'PE', nein: 'Bei PE kommt der Brenner von unten. Das Schmelzbad hängt dann über dir.', mark: [320, 139, 30, 24] },
  PE: { sieh: 'Die Bleche liegen flach. Der Brenner steht unter der Naht und zeigt nach oben.', regel: 'Das Schmelzbad hängt an der Decke. Du schweisst über deinem Kopf.', nah: 'PA', nein: 'Bei PA kommt der Brenner von oben. Das wäre die einfachste Lage.', mark: [320, 139, 30, 24] },
  PB: { sieh: 'Ein Blech steht auf dem anderen. Die Kehlnaht liegt in der Ecke. Der Brenner zeigt schräg nach unten.', regel: 'Kehlnaht waagrecht, von oben geschweisst.', nah: 'PD', nein: 'Bei PD hängt die Ecke unter dem Blech. Der Brenner zeigt dann schräg nach oben.', mark: [304, 172, 30, 26] },
  PD: { sieh: 'Ein Blech hängt unter dem anderen. Die Kehlnaht liegt in der Ecke. Der Brenner zeigt schräg nach oben.', regel: 'Kehlnaht waagrecht, aber von unten geschweisst. Darum das Wort Überkopf.', nah: 'PB', nein: 'Bei PB steht die Ecke auf dem Blech. Der Brenner zeigt dann schräg nach unten.', mark: [304, 88, 30, 26] },
  PC: { sieh: 'Die Bleche stehen senkrecht übereinander. Die Naht dazwischen läuft waagrecht. Der Brenner kommt von der Seite.', regel: 'Die Naht läuft quer über die Wand. Daher der Name.', nah: 'PB', nein: 'Bei PB ist es eine Kehlnaht in einer Ecke. Hier stossen zwei Bleche stumpf aneinander.', mark: [309, 140, 28, 24] },
  PF: { sieh: 'Die Naht läuft senkrecht. Der orange Pfeil zeigt nach oben. So bewegt sich der Brenner.', regel: 'Der Brenner steigt an der Wand hoch. Unter ihm trägt die feste Naht das Schmelzbad.', nah: 'PG', nein: 'Bei PG ist die Naht gleich, aber der Pfeil zeigt nach unten. Nur die Richtung ist anders.', mark: [470, 135, 26, 96] },
  PG: { sieh: 'Die Naht läuft senkrecht. Der orange Pfeil zeigt nach unten. So bewegt sich der Brenner.', regel: 'Der Brenner fällt an der Wand herab. Man muss schneller sein als das Schmelzbad.', nah: 'PF', nein: 'Bei PF ist die Naht gleich, aber der Pfeil zeigt nach oben. Nur die Richtung ist anders.', mark: [470, 135, 26, 96] },
};
const posTab = (g: number[] = []): Bild => tab([6, 90, 390, 634], ['Pos.', 'Name', 'Merkmal'], [['PA', 'Wanne', 'von oben'], ['PB', 'Horizontal', 'Ecke, von oben'], ['PC', 'Quer', 'an der Wand'], ['PD', 'Horizontal-Überkopf', 'Ecke, von unten'], ['PE', 'Überkopf', 'von unten'], ['PF', 'Steigen', 'Wand, nach oben'], ['PG', 'Fallen', 'Wand, nach unten']], g);

// ---------- fg10 ----------
const TEMP: [string, number][] = [['0', 0], ['2', -20], ['3', -30], ['4', -40], ['5', -50]];
const UMH: [string, string, string][] = [['R', 'Rutil', 'RB'], ['RB', 'Rutil-basisch', 'R'], ['B', 'basisch', 'RB'], ['RR', 'Dick-rutil', 'R'], ['RC', 'Rutil-zellulose', 'RA'], ['RA', 'Rutil-sauer', 'RC']];

// ---------- fg12 / fg51 ----------
const PRESS: { a: Press; sieh: string; regel: string; nah: Press; nein: string }[] = [
  { a: 'punkt', sieh: 'Zwei schmale Elektroden pressen auf eine einzige Stelle. Der Strom muss durch die Fuge zwischen den Blechen.', regel: 'In der Fuge ist der Widerstand am grössten. Dort wird es heiss. Es entsteht eine Linse aus geschmolzenem Metall.', nah: 'buckel', nein: 'Beim Buckelschweissen hat ein Blech Erhebungen, und die Elektroden sind breit. Hier sind beide Bleche flach.' },
  { a: 'buckel', sieh: 'Ein Blech hat Buckel. Nur dort berühren sich die Bleche. Die Elektroden sind breit und flach.', regel: 'Der ganze Strom muss durch die kleinen Buckel. Sie werden heiss, schmelzen und werden flach gedrückt.', nah: 'punkt', nein: 'Beim Punktschweissen bestimmt die spitze Elektrode die Stelle. Hier bestimmt der Buckel im Blech die Stelle.' },
  { a: 'rolle', sieh: 'Die Elektroden sind zwei Rollen. Das Blech läuft dazwischen durch.', regel: 'Jeder Stromimpuls gibt einen Punkt. Die Punkte überlappen sich. So wird die Naht dicht, z. B. für einen Tank.', nah: 'punkt', nein: 'Beim Punktschweissen liegen die Punkte einzeln. Dazwischen könnte Flüssigkeit durchlaufen.' },
  { a: 'reib', sieh: 'Es gibt keinen Strom und keine Elektrode. Ein Teil dreht sich und wird gegen das andere gedrückt.', regel: 'Reibung macht die Stirnflächen teigig. Dann stoppt die Drehung, und die Kraft presst nach. Der Wulst bleibt aussen stehen.', nah: 'punkt', nein: 'Beim Punktschweissen kommt die Wärme vom Strom. Im Text steht aber nichts von Elektroden.' },
];
const F51: { a: Press; quelle: string; regel: string; nah: [string, Press, string] }[] = [
  { a: 'reib', quelle: 'Ein Teil dreht sich und drückt auf das andere. Die Wärme kommt also aus der Reibung.', regel: 'Es braucht runde Teile, denn eines muss drehen. Eine Kurbelwelle passt dazu.', nah: ['Punktschweissen', 'punkt', 'presst auch, aber mit Elektroden und Strom. Gedreht wird dort nichts.'] },
  { a: 'ultra', quelle: 'Über 20 kHz heisst: mehr als 20 000 Schwingungen pro Sekunde. Das hören wir nicht mehr. Es ist Ultraschall.', regel: 'Die Schwingung reibt die Teile an einer kleinen Stelle warm. Dünner Kunststoff wird dort teigig und verbindet sich.', nah: ['Heizelementschweissen', 'spiegel', 'ist auch für Kunststoff. Dort bringt aber ein heisser Spiegel die Wärme.'] },
  { a: 'bolzen', quelle: 'Ein kurzer Lichtbogen brennt zwischen Stift und Blech. Danach wird der Stift eingetaucht.', regel: 'Der Name sagt es: Ein Bolzen oder Gewindestift wird mit der Stirnseite aufs Blech geschweisst.', nah: ['Punktschweissen', 'punkt', 'verbindet Bleche ohne Lichtbogen. Dort fliesst Strom durch den Kontakt.'] },
  { a: 'punkt', quelle: 'Zwei Elektroden pressen. Ein Stromstoss fliesst durch die Fuge. Der Widerstand dort macht die Wärme.', regel: 'Linsenförmig ist das Stichwort. Die Linse ist der Schweisspunkt zwischen den Blechen.', nah: ['Bolzenschweissen', 'bolzen', 'braucht einen Lichtbogen und einen Bolzen. Hier sind es zwei Bleche.'] },
  { a: 'spiegel', quelle: 'Ein heisser Spiegel berührt beide Rohrenden. Danach wird er weggenommen.', regel: 'PE ist ein Thermoplast. Er wird weich und verbindet sich beim Zusammendrücken. Der Spiegel ist das Heizelement.', nah: ['Reibschweissen', 'reib', 'fügt auch runde Teile. Die Wärme kommt dort aber vom Drehen.'] },
  { a: 'up', quelle: 'Ein Lichtbogen brennt, aber man sieht ihn nicht. Eine Schicht Pulver deckt ihn zu.', regel: 'Unter dem Pulver schmilzt viel Draht ab. Das lohnt sich für lange, dicke Nähte wie am Schiffsrumpf.', nah: ['Bolzenschweissen', 'bolzen', 'hat auch einen Lichtbogen. Es gibt dort aber keine lange Naht.'] },
];
/** Steht das Verfahren auch zur Auswahl? Sonst nimmt der Text eines, das dort steht. */
const NAMEN51 = ['Reibschweissen', 'Ultraschallschweissen', 'Bolzenschweissen', 'Punktschweissen', 'Heizelementschweissen', 'Unterpulverschweissen'];
const NEIN51 = ['braucht ein drehendes Teil.', 'braucht Schwingungen über 20 kHz.', 'setzt einen Bolzen auf ein Blech.', 'braucht zwei Elektroden und einen Stromstoss.', 'braucht einen heissen Spiegel und Kunststoff.', 'braucht einen Lichtbogen unter Pulver.'];

// ---------- fg50 ----------
const F50: Record<string, { z: [string, string][]; gas: string; el: string }> = {
  MIG: { z: [['M', 'Metalldraht'], ['I', 'inert'], ['G', 'Gas']], gas: 'Der mittlere Buchstabe ist I. Das heisst Inertgas. Inert bedeutet: reagiert nicht.', el: 'Der erste Buchstabe ist M wie Metall. Ein Metalldraht ist Elektrode und Zusatz zugleich. Er schmilzt ab.' },
  MAG: { z: [['M', 'Metalldraht'], ['A', 'aktiv'], ['G', 'Gas']], gas: 'Der mittlere Buchstabe ist A. Das heisst Aktivgas. Aktiv bedeutet: reagiert mit dem Schmelzbad.', el: 'Der erste Buchstabe ist M wie Metall. Ein Metalldraht ist Elektrode und Zusatz zugleich. Er schmilzt ab.' },
  WIG: { z: [['W', 'Wolfram'], ['I', 'inert'], ['G', 'Gas']], gas: 'Der mittlere Buchstabe ist I. Das heisst Inertgas. Inert bedeutet: reagiert nicht.', el: 'Der erste Buchstabe ist W wie Wolfram. Wolfram schmilzt erst bei sehr hoher Temperatur. Die Elektrode bleibt stehen.' },
  WP: { z: [['W', 'Wolfram'], ['P', 'Plasma']], gas: 'Vom Gas steht nichts im Namen. Aktives Gas würde die heisse Wolframelektrode angreifen. Darum ist es inert.', el: 'Der erste Buchstabe ist W wie Wolfram. Wolfram schmilzt erst bei sehr hoher Temperatur. Die Elektrode bleibt stehen.' },
};

// ---------- fg53 ----------
const gluehen = (gelb = false): Bild => bild(250, 'Spannungsarmglühen: Temperatur über der Zeit', (s) => {
  box(s, 82, 70, 520, 26, gelb ? '#ffe98a' : '#fbdcc4', { stroke: 'none' });
  for (const [x, y] of [[614, 206], [80, 20]]) line(s, 80, 206, x, y, { 'stroke-width': 2 });
  pfad(s, 'M80,206 L200,82 H350 Q440,160 600,198', 'none', { stroke: C.V, 'stroke-width': 3.6 });
  t(s, 90, 24, 'Temperatur'); t(s, 380, 62, '550 bis 650 °C', { fill: C.V }); tm(s, 275, 122, 'halten'); t(s, 450, 146, 'langsam abkühlen'); tm(s, 560, 234, 'Zeit');
});
const stahlTab = (g: number[] = []): Bild => tab([6, 160, 400, 634], ['Stahl', 'Sorte', 'schweissen?'], [['S355J2', 'Baustahl', 'gewährleistet'], ['S185', 'Baustahl', 'nicht gewährleistet'], ['E335', 'Maschinenbaustahl', 'nein'], ['C60E', 'Vergütungsstahl', 'reisst leicht']], g);

export const SCHWEISSEN: SchrittMap = {
  fg6: (p) => {
    const z = F6[p.nr], g = GRUPPE.findIndex((x) => x[0] === String(p.nr)[0]);
    return E([
      ['In der Gabel am Ende der Bezugslinie steht das Verfahren als Zahl. Lies sie von links nach rechts, Ziffer für Ziffer.', gabel(p.nr, true)],
      [`Die erste Ziffer ist die Hauptgruppe. ${String(p.nr)[0]} heisst: ${GRUPPE[g][1]}.`, tab([6, 130, 634], ['Ziffer', 'Hauptgruppe'], GRUPPE.map((x) => [...x]), [g])],
      [z[0], z[3]],
      [`Die Nummer ${p.nr} bedeutet: <b>${richtig('fg6', p)}</b>.`, gabel(p.nr, true)],
      [`Nahe dran liegt ${name(z[1])} mit ${z[1]}. ${z[2]}`, tab([6, 130, 634], ['Nr.', 'Verfahren'], [[String(p.nr), name(p.nr).replace('mit Sauerstoff-Acetylen-Flamme', '(Acetylen)')], [String(z[1]), name(z[1])]], [0])],
    ]);
  },
  fg7: (p) => {
    const z = F7[p.i], fl: Bild = () => B.flaschen({ gase: [...z.gase] }), br: Bild = () => B.brenner({ art: z.art, namen: true });
    return E([
      [`Der Werkstoff entscheidet zuerst. ${z.was}`, fl],
      [z.gas, tab([6, 160, 390, 634], ['Gas', 'Beispiel', 'geeignet für'], [['aktiv', 'Argon + CO₂', 'unlegierten Stahl'], ['inert', 'Argon, Helium', 'Alu, Cr-Ni, NE-Metalle']], [p.i === 0 ? 0 : 1])],
      [`a) ${z.verf} Es passt: <b>${richtig('fg7', p)}</b>.`, br],
      [`b) Es passt: <b>${richtig('fg7', p, 1)}</b>.`, ring(fl, 142, 72, 66, 36)],
      [z.nein, tab([6, 160, 360, 634], ['Name', 'Gas', 'Elektrode'], [['MAG', 'aktiv', 'Draht schmilzt ab'], ['MIG', 'inert', 'Draht schmilzt ab'], ['WIG', 'inert', 'Wolfram bleibt']], [p.i])],
    ]);
  },
  fg8: (p) => {
    const z = BR[p.art as B.Brenner];
    return E([
      ['Prüf zwei Dinge im Bild. Gibt es eine Gasdüse? Und woher kommt der Zusatzwerkstoff: aus der Mitte oder von der Seite?', () => B.brenner({ art: p.art })],
      [z.duese, z.dB],
      [z.el, z.eB],
      [`a) Die Elektrode ist eine <b>${richtig('fg8', p)}</b>.`, () => B.brenner({ art: p.art, namen: true })],
      [`b) Dazu gehört: <b>${richtig('fg8', p, 1)}</b>.`, () => B.brenner({ art: p.art, namen: true })],
      [z.nein, () => B.brenner({ art: z.nah, namen: true })],
    ]);
  },
  fg9: (p) => {
    const k = POSITION[p.i][0], z = F9[k], b: Bild = () => B.position({ pos: k });
    return E([
      ['Such zuerst die braune Naht. Schau dann, wo unten ist. Zuletzt: Woher kommt der Brenner, oder wohin läuft er?', b],
      [z.sieh, ring(b, ...z.mark)],
      [z.regel, posTab([p.i])],
      [`Das ist <b>${richtig('fg9', p)}</b>.`, ring(b, ...z.mark)],
      [z.nein, ring(() => B.position({ pos: z.nah }), ...F9[z.nah].mark)],
    ]);
  },
  fg10: (p) => {
    const [tk, T] = TEMP[p.t], u = UMH[p.u], u2 = UMH.find((x) => x[0] === u[2])!;
    const z = (...g: number[]): Bild => zellen([['E', 'Elektrode'], [String(p.k), 'Festigkeit'], [tk, 'Temperatur'], ['1Ni', 'Legierung'], [u[0], 'Umhüllung']], g);
    return E([
      [gegGes(`Kurzzeichen E ${p.k} ${tk} 1Ni ${u[0]}`, 'R_e in N/mm², Umhüllungstyp und Temperatur für 47 J'), z()],
      ['Das Kurzzeichen hat eine feste Reihenfolge. Zerleg es in fünf Teile. Jeder Teil beantwortet genau eine Frage.', z(0)],
      [`a) Die erste Zahl nach dem E ist die Festigkeit. ${p.k} ist nur eine Kennziffer. Sie steht für Zehner.`, z(1)],
      [`Rechne mal 10: ${eq(`R_e = 10 · ${p.k} = ${10 * p.k} N/mm²`)}`, mitZeilen(z(1), [`R_e = 10 · ${p.k} = ${10 * p.k} N/mm²`], R1)],
      [`b) Der letzte Teil ist die Umhüllung. ${u[0]} heisst <b>${u[1]}</b>. ${u2[1]} hätte das Kurzzeichen ${u2[0]}.`, z(4)],
      [`c) Die einzelne Ziffer ${tk} ist die Temperatur-Kennziffer. ${T ? `Häng eine Null an und setz ein Minus davor: <b>${fmt(T)} °C</b>.` : '0 heisst einfach <b>0 °C</b>.'} Bis dort sind 47 J garantiert.`, z(2)],
      [`Kontrolle: Baustähle haben R_e von etwa 235 bis 500 N/mm². ${10 * p.k} N/mm² passt dazu. ${p.k} N/mm² wäre viel zu weich.`, mitZeilen(z(1), [`R_e = ${10 * p.k} N/mm²`], R1)],
    ]);
  },
  fg11: (p) => {
    const li = p.t <= 3;
    return E([
      [`Die Flamme zeigt bei beiden Arten nach links. Verschieden ist nur, wohin du fährst. Entscheidend ist die Blechdicke ${l(`t = ${fmt(p.t)} mm`)}.`, () => B.flaschen({ gase: ['sauerstoff', 'acetylen'] })],
      ['Nach links zeigt die Flamme voraus. Sie wärmt das Blech vor. Das Schmelzbad bleibt klein. Das schont dünne Bleche.', gasRichtung(true)],
      ['Nach rechts zeigt die Flamme auf die fertige Naht. Die Wärme bleibt im Schmelzbad. Das braucht dickes Blech.', gasRichtung(false)],
      [`a) Die Grenze liegt bei 3 mm. ${fmt(p.t)} mm ist ${li ? (p.t === 3 ? 'gerade noch erlaubt' : 'weniger') : 'mehr'}. Also schweisst du <b>${richtig('fg11', p)}</b>.`, gasRichtung(li)],
      ['b) Der Druckminderer senkt den hohen Flaschendruck. Beim Sauerstoff stellst du <b>2,5 bar</b> ein.', tab([6, 200, 420, 634], ['Gas', 'Arbeitsdruck', 'Flasche voll'], [['Sauerstoff', '2,5 bar', '200 bar'], ['Acetylen', '0,25 … 0,5 bar', '19 bar']], [], [[0, 1]])],
      ['0,25 bis 0,5 bar gehört zum Acetylen. 200 bar ist der Druck in der vollen Sauerstoffflasche. Beides ist nicht der Arbeitsdruck am Sauerstoff.', farbtafel('sauerstoff', 'acetylen')],
    ]);
  },
  fg12: (p) => {
    const z = PRESS[p.i];
    return E([
      ['Alle vier Verfahren pressen Teile zusammen. Such im Text zwei Hinweise: Was presst, und woher kommt die Wärme?', verfahren(z.a)],
      [z.sieh, verfahren(z.a, true)],
      [z.regel, verfahren(z.a, true)],
      [`Das ist <b>${richtig('fg12', p)}</b>.`, tab([6, 280, 634], ['Verfahren', 'Merkmal'], [['Punktschweissen', 'ein Punkt, zwei Stifte'], ['Buckelschweissen', 'Erhebungen im Blech'], ['Rollennahtschweissen', 'zwei Rollen, dichte Naht'], ['Reibschweissen', 'ein Teil dreht sich']], [p.i])],
      [z.nein, verfahren(z.nah, true)],
    ]);
  },
  fg13: (p) => {
    const U = LEERLAUF[p.eng ? 'eng' : 'normal'][p.ac ? 'ac' : 'dc'], b: Bild = () => B.brenner({ art: 'E', namen: true });
    const T = (z: [number, number][] = [], g: number[] = []): Bild => tab([6, 250, 440, 634], ['Einsatzort', 'Gleichstrom', 'Wechselstrom'], [['Normalbetrieb', '113 V', '80 V'], ['Kessel, eng', '100 V', '42 V']], g, z);
    const c: [number, number][] = [[p.eng ? 1 : 0, p.ac ? 2 : 1]];
    return E([
      [gegGes(`${p.eng ? 'enger Kessel' : 'Normalbetrieb'}; ${p.ac ? 'Wechselstrom' : 'Gleichstrom'}; Elektrode ⌀${fmt(p.d)} mm`, 'höchste Leerlaufspannung U_0 in V, Lichtbogenlänge in mm'), b],
      ['Leerlauf heisst: Das Gerät ist ein, aber es brennt kein Lichtbogen. Dann ist die Spannung am höchsten. Berührst du die Elektrode, liegt sie an dir an.', b],
      [`Der Ort bestimmt die Zeile. ${p.eng ? 'Im Kessel ist rundum leitendes Metall. Darum sind die Grenzen tiefer.' : 'In der Werkstatt stehst du trocken und hast Platz. Darum gilt die obere Zeile.'}`, T([], [p.eng ? 1 : 0])],
      [`a) Die Stromart bestimmt die Spalte. ${p.ac ? 'Wechselstrom' : 'Gleichstrom'} gibt höchstens <b>${U} V</b>.`, T(c)],
      [`b) Faustregel: Der Lichtbogen ist so lang wie der Kerndraht dick ist. Also etwa <b>${fmt(p.d)} mm</b>.`, ring(b, 298, 270, 40, 28)],
      [`Kontrolle: ${p.ac ? 'Wechselstrom ist für das Herz gefährlicher als Gleichstrom. Darum muss der Wert kleiner sein als' : 'Gleichstrom ist weniger gefährlich als Wechselstrom. Darum darf der Wert grösser sein als'} ${LEERLAUF[p.eng ? 'eng' : 'normal'][p.ac ? 'dc' : 'ac']} V. ${U} V passt.`, T([[p.eng ? 1 : 0, 1], [p.eng ? 1 : 0, 2]])],
    ]);
  },
  fg50: (p) => {
    const z = F50[p.v], m = p.v[0] === 'M', b: Bild = () => B.brenner({ art: m ? 'MAG' : 'WIG', namen: true });
    return E([
      ['Der Name ist eine Abkürzung. Jeder Buchstabe sagt etwas. Zerleg ihn, dann musst du nichts auswendig lernen.', zellen(z.z, [], false)],
      [`a) ${z.gas} Richtig ist: <b>${richtig('fg50', p)}</b>.`, zellen(z.z, [1])],
      [`b) ${z.el} Richtig ist: <b>${richtig('fg50', p, 1)}</b>.`, zellen(z.z, [0])],
      ['c) Heisses Metall nimmt aus der Luft Sauerstoff und Stickstoff auf. Das macht die Naht porös und spröde. Das Schutzgas <b>schirmt Schmelzbad und Lichtbogen von der Luft ab</b>.', ring(b, 300, 254, 84, 44)],
      [m ? 'Den Zusatzwerkstoff liefert nicht das Gas, sondern der Draht. Das Gas kühlt auch nicht.' : 'Den Zusatzwerkstoff liefert nicht das Gas, sondern der Stab von der Seite. Das Gas kühlt auch nicht.', m ? ring(b, 300, 236, 20, 40) : ring(b, 172, 216, 116, 74)],
    ]);
  },
  fg51: (p) => {
    const z = F51[p.i], andere = p.r.find((j: number) => j !== p.i) as number, i2 = NAMEN51.indexOf(z.nah[0]), da = p.r.includes(i2);
    return E([
      ['Such im Text die Wärmequelle. Dreht sich etwas? Schwingt etwas? Brennt ein Lichtbogen? Fliesst Strom? Gibt es ein heisses Werkzeug?', verfahren(z.a)],
      [z.quelle, verfahren(z.a, true)],
      [`${z.regel} a) Es ist <b>${richtig('fg51', p)}</b>.`, verfahren(z.a, true)],
      [`${NAMEN51[da ? i2 : andere]} ${da ? z.nah[2] : `passt nicht. Es ${NEIN51[andere]}`}`, verfahren(F51[da ? i2 : andere].a, true)],
      ['b) Der Laser bündelt Licht auf einen winzigen Fleck. Wenig Metall wird warm, also schrumpft wenig. <b>Das Werkstück verzieht sich nur wenig</b>.', laser],
      ['«Nur kleine Vorschübe» ist falsch: Der Laser schweisst sehr schnell, mehrere Meter pro Minute. Gerade darum bleibt das Blech kühl.', laser],
    ]);
  },
  fg52: (p) => {
    const b: Bild = () => B.verzug({ reihe: p.r }), i = p.r.indexOf('innen'), X = (j: number): [number, number, number, number] => [110 + j * 210, 156, 98, 40], a = p.r.indexOf('aussen');
    return E([
      ['Die Naht ist noch glühend. Überleg: Was macht heisses Metall beim Abkühlen? Und wo in der Naht ist am meisten davon?', schrumpf()],
      ['Beim Abkühlen wird Metall kleiner. Die V-Naht ist oben breit und unten schmal. Oben zieht sie sich darum stärker zusammen.', schrumpf(false, true)],
      ['Stell dir oben eine Schnur zwischen den Blechen vor. Zieht sie sich zusammen, klappen die Enden nach oben. Wie ein Buch, das du schliesst.', schrumpf(false, true)],
      [`Das zeigt Bild <b>${'ABC'[i]}</b>. Der Grund: <b>${richtig('fg52', p, 1)}</b>.`, ring(() => B.verzug({ reihe: p.r, namen: true }), ...X(i))],
      [`Bild ${'ABC'[a]} wäre richtig, wenn die Naht unten breiter wäre. Oder wenn sie sich beim Abkühlen ausdehnen würde. Beides stimmt nicht.`, ring(() => B.verzug({ reihe: p.r, namen: true }), ...X(a))],
      ['So verhinderst du es: von beiden Seiten schweissen (X-Naht). Dann ziehen oben und unten gleich stark.', schrumpf(true)],
    ].map((x, n) => (n === 0 ? [x[0], b] : x)) as [string, Bild][]);
  },
  fg53: () => {
    const b: Bild = () => rahmen();
    const nahtRinge = [[178, 262], [322, 262], [178, 98], [322, 98]].reduce<Bild>((q, [x, y]) => ring(q, x + (x < 250 ? 8 : -8), y, 40, 24), b);
    return E([
      ['Geh den Rahmen in der Reihenfolge der Werkstatt durch: Stahl wählen, schweissen, abkühlen, Spannungen abbauen, Mass fertigen.', b],
      ['a) Der Stahl muss eine garantierte Schweisseignung haben. Richtig: <b>S355J2, weil seine Schweisseignung gewährleistet ist.</b> E335 ist zwar fester, seine Zusammensetzung ist aber nicht vorgeschrieben.', stahlTab([0])],
      ['b) Nur die Nähte waren flüssig, die Platten blieben kühl. <b>Die heisse Naht schrumpft beim Abkühlen, die kalten Platten halten dagegen.</b> So bleibt der Rahmen gespannt.', nahtRinge],
      ['c) Der Stahl muss kurz weicher werden, damit er nachgibt. Richtig: <b>Spannungsarmglühen bei 550 bis 650 °C, langsam abkühlen</b>.', gluehen(true)],
      ['Weichglühen ist heisser, es macht den Stahl besser zerspanbar. Härten schreckt ab und bringt neue Spannungen hinein.', gluehen()],
      ['d) Beim Glühen lösen sich die Spannungen. Dabei bewegt sich der Rahmen. Darum fräst man <b>nach dem Glühen, weil sich der Rahmen beim Glühen noch verzieht</b>.', ablauf([['schweissen', 'verzieht'], ['glühen', 'verzieht'], ['fräsen', 'Mass stimmt']], [2])],
      ['Deshalb macht man die Kopfplatte vorher etwas dicker. Diese Bearbeitungszugabe wird am Schluss abgefräst.', strich(b, [140, 60, 360, 60])],
    ]);
  },
};
