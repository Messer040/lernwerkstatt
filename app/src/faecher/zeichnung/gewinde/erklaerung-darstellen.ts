// Bild-Erklärung Karten «Aussengewinde», «Innengewinde», «Seitenansicht»: gw1–gw3, gw7–gw9, gw24–gw26, gw32–gw34, gw48, gw49, gw52.
// Leitgedanke: Spitzen breit, Grund schmal. Regeln: Normen-Auszug S. 82–83.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, mittellinie } from '../../../core/draw/svg';
import { E, dazu, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { FEHLER } from './aufgaben-schule';
import * as B from './bilder';
import * as NA from './bilder-na';
import { einsatz } from './bilder-rest';
import { einBolzen, stirnansicht, vierBolzen, type BolzenArt, type StirnArt } from './bilder-schule';
import { linienAbstand } from './daten';
import { aussenAufbau, bild, bohrFolge, echt, gelb, gelbFeld, gelbKreis, innenAufbau, linie, mitte, pfeil, pruefgang, ring, schraffur, stirnPaar, streich, text, wort, zahl } from './erklaerung-bilder';

const R1 = { resultat: true };
const ABCD = (i: number) => 'ABCD'[i];
/** Panel i der vier Seitenansichten. */
const PX = (i: number) => 90 + i * 153;

const innenBild: Bild = () => B.innengewinde({ m: 'M10' });
/** Breite und schmale Linie stark vergrössert, dazwischen der Abstand. */
const abstand = (b: number, a: number, t: string, unten?: string): Bild => bild(260, 'Breite und schmale Linie, stark vergrössert', (s) => {
  const k = 60, y0 = 40, y1 = y0 + b * k, y2 = y1 + a * k;
  s.append(el('rect', { x: 60, y: y0, width: 330, height: b * k, fill: C.INK }), el('rect', { x: 60, y: y2, width: 330, height: (b * k) / 2, fill: C.INK }));
  s.append(el('rect', { x: 60, y: y1, width: 330, height: a * k, fill: '#ffe98a', opacity: 0.8 }));
  linie(s, 390, y1, 452, y1); linie(s, 390, y2, 452, y2); pfeil(s, 444, (y1 + y2) / 2, 444, y1); pfeil(s, 444, (y1 + y2) / 2, 444, y2);
  zahl(s, 456, (y1 + y2) / 2 + 7, t, { 'text-anchor': 'start' });
  wort(s, 40, 28, `breite Linie, ${fmt(b)} mm`, { fill: C.INK });
  if (unten) wort(s, 60, y2 + (b * k) / 2 + 26, unten, { fill: C.INK });
});

type Falsch = Exclude<BolzenArt, 'ansicht' | 'teilschnitt'>;
const X = (x: number) => 90 + 2 * x, Y = (y: number) => 165 + 2 * y;
const zeigFehler = (a: Falsch): Bild => {
  const b: Bild = () => einBolzen(a), q = (x1: number, y1: number, x2: number, y2: number): [number, number, number, number] => [X(x1), Y(y1), X(x2), Y(y2)];
  switch (a) {
    case 'vertauscht': return gelbFeld(b, q(-2, -46, 90, -30), q(-2, 30, 90, 46));
    case 'kernStrich': return gelb(b, q(2, -34, 88, -34), q(2, 34, 88, 34));
    case 'oeffnungOffen': case 'oeffnungStrich': return gelb(b, q(222, -17, 222, 17));
    case 'vollschnitt': return gelb(b, q(8, -42, 8, 42), q(88, -42, 88, 42));
    case 'kanteDurch': return gelb(b, q(172, -42, 172, 42));
    case 'verdecktEnde': return gelb(b, q(156, -23, 156, 23), q(132, -17, 132, 17));
  }
};
/** Woran man den Fehler erkennt, in einfachen Worten. */
const WARUM: Record<Falsch, string> = {
  vertauscht: 'Am Zapfen ist die äussere Linie schmal und die innere breit. Die Spitzen liegen aber aussen, und Spitzen sind breit.',
  kernStrich: 'Der Zapfen ist von aussen sichtbar. Strichlinien gibt es nur für verdeckte Kanten. Der Kern braucht eine schmale Volllinie.',
  oeffnungOffen: 'Rechts hört die Kante am Loch auf. Hinter dem Schnitt siehst du aber den halben Rand der Bohrung. Dort läuft eine breite Volllinie durch.',
  oeffnungStrich: 'Rechts ist der Rand der Bohrung gestrichelt. Im Schnitt schaust du direkt darauf. Er ist sichtbar, also breite Volllinie.',
  vollschnitt: 'Der volle Zapfen ist geschnitten, und darin sind Strichlinien. Volle Teile schneidet man längs nicht. Ein Teilschnitt am Loch genügt.',
  kanteDurch: 'Zwischen Bund und Schaft läuft eine Kante durch die Schnittfläche. Dort ist aber alles ein Stück Material. Eine Kante gibt es nur aussen.',
  verdecktEnde: 'Beim verdeckten Gewinde fehlen zwei Querlinien: das Gewindeende und das Ende vom Kernloch. Beide gehören als schmale Strichlinie über die ganze Breite.',
};
const ist = (a: BolzenArt): a is Falsch => a in FEHLER;
const urteil = (x: BolzenArt, i: number): [string, Bild] => (ist(x)
  ? [`${ABCD(i)} ist <b>falsch</b>. ${WARUM[x]}`, zeigFehler(x)]
  : [x === 'ansicht'
    ? `${ABCD(i)} ist <b>richtig</b>. Ansicht ohne Schnitt: Der Zapfen ist aussen breit, der Kern schmal. Das Loch ist verdeckt, alle seine Linien sind schmale Strichlinien.`
    : `${ABCD(i)} ist <b>richtig</b>. Nur das Loch ist aufgeschnitten. Dort ist der Kern breit und der Aussendurchmesser schmal. Der volle Zapfen bleibt in der Ansicht.`, () => einBolzen(x)]);

export const DARSTELLEN: SchrittMap = {
  gw1: () => {
    const b: Bild = () => B.aussengewinde({ m: 'M10', b: 'b' });
    return E([
      ['Niemand zeichnet jeden Gewindegang. Zwei Linien ersetzen die Zähne. Frag dich bei jeder: Was wäre hier am echten Gewinde?', b],
      ['Am echten Gewinde gibt es Spitzen und einen Grund. Die Spitzen kannst du anfassen. Der Grund liegt tiefer. Merke: <b>Spitzen breit, Grund schmal.</b>', echt('aussen')],
      ['a) Beim Bolzen liegen die Spitzen ganz aussen. Das ist der Gewinde-Aussendurchmesser: <b>breite Volllinie</b>.', aussenAufbau(1)],
      ['b) Der Grund liegt weiter innen. Das ist der Kerndurchmesser: <b>schmale Volllinie</b>.', aussenAufbau(2)],
      ['c) Hier hört das nutzbare Gewinde auf. Bis dahin darf die Mutter laufen. Diese Grenze ist wichtig: <b>breite Volllinie</b>, quer bis zum Aussendurchmesser.', aussenAufbau(3)],
      ['Warum nicht die Strichlinie für den Kern? Strichlinien zeigen verdeckte Kanten. Den Gewindegrund siehst du aber von aussen. Von vorne wird er ein schmaler ¾-Kreis.', aussenAufbau(4)],
    ]);
  },
  gw2: () => E([
    ['Das Werkstück ist aufgeschnitten. Du siehst in die Bohrung hinein. Wieder ersetzen zwei Linien die Zähne. Wo sind hier die Spitzen?', innenBild],
    ['In der Mutter zeigen die Zähne nach innen zum Loch. Die Spitzen liegen also innen, der Grund liegt aussen im Material. Die Regel bleibt: <b>Spitzen breit, Grund schmal.</b>', echt('innen')],
    ['b) Zuerst wird das Kernloch gebohrt. Auf seiner Wand bleiben die Spitzen stehen. Der Kerndurchmesser ist eine <b>breite Volllinie</b>.', innenAufbau(1)],
    ['a) Dann schneidet der Gewindebohrer ins Material. Der Grund liegt aussen. Der Gewinde-Aussendurchmesser ist eine <b>schmale Volllinie</b>.', innenAufbau(2)],
    ['Am Ende der nutzbaren Tiefe kommt eine breite Linie. Dahinter ist nur noch Kernloch.', innenAufbau(3)],
    ['c) Schraffur heisst: Hier wurde Material geschnitten. Das Material reicht bis zu den Spitzen. Also <b>bis zur breiten Linie (Kerndurchmesser)</b>.', gelbFeld(innenAufbau(3), [50, 66, 230, 77], [50, 163, 230, 174])],
    ['Warum nicht nur bis zur schmalen Linie? Dann sähe das Loch dort zu gross aus. Die Schraffur läuft über die schmale Linie hinweg.', innenAufbau(4)],
  ]),
  gw3: (p) => {
    const arten = [0, 1, 2, 3].map((i) => (['innen', 'aussen', 'beideVoll', 'vertauscht'] as B.Kreisart[])[p.ord[i]]);
    const b: Bild = () => B.vierKreise(arten), i = (a: B.Kreisart) => arten.indexOf(a), innen = p.art === 'innen', r = i(p.art), g = i(innen ? 'aussen' : 'innen');
    const weg = streich(b, [PX(i('beideVoll')), 100, 34], [PX(i('vertauscht')), 100, 34]);
    return E([
      ['Schau auf zwei Dinge: Welcher Kreis ist breit? Und welcher Kreis ist ein Stück offen?', b],
      [`Der Gewindegrund ist immer ein schmaler ¾-Kreis. In ${ABCD(i('beideVoll'))} ist kein Kreis offen. In ${ABCD(i('vertauscht'))} ist der offene Kreis breit. Beide fallen weg.`, weg],
      [innen ? 'Jetzt überlegst du: Wo ist bei der Bohrung der Grund? Er liegt aussen im Material. Also ist der äussere Kreis offen und schmal.' : 'Jetzt überlegst du: Wo ist beim Bolzen der Grund? Er liegt innen am Kern. Also ist der innere Kreis offen und schmal.', stirnPaar()],
      [innen ? `Das passt zu <b>Bild ${ABCD(r)}</b>: Kerndurchmesser als breiter Vollkreis, Aussendurchmesser als schmaler ¾-Kreis darum herum.` : `Das passt zu <b>Bild ${ABCD(r)}</b>: Aussendurchmesser als breiter Vollkreis, Kerndurchmesser als schmaler ¾-Kreis darin.`, gelbKreis(weg, [PX(r), 100, innen ? 42 : 34, true])],
      [`Und ${ABCD(g)}? Auch das ist ein richtiges Gewinde, aber ein ${innen ? 'Aussengewinde: Dort liegt der ¾-Kreis innen' : 'Innengewinde: Dort liegt der ¾-Kreis aussen'}. Die Fase fehlt in allen Bildern. Man zeichnet sie von vorne nicht.`, ring(weg, [PX(g), 100, 54])],
    ]);
  },
  gw7: () => {
    const b: Bild = () => B.innengewinde({ verdeckt: true });
    return E([
      ['Frag zuerst: Kannst du das Gewinde sehen? Hier ist nichts aufgeschnitten. Aussen ist keine Schraffur. Das Loch steckt im Material.', b],
      ['Zum Vergleich der Schnitt: Dort ist das Gewinde sichtbar. Darum gibt es breite und schmale Volllinien.', innenBild],
      ['Ohne Schnitt liegt alles hinter Material. Für verdeckte Kanten gibt es nur eine Linienart: die <b>schmale Strichlinie</b>. Der Unterschied breit/schmal fällt weg.', gelb(b, [106, 90, 280, 90], [106, 170, 280, 170], [100, 98, 340, 98], [100, 162, 340, 162])],
      ['Das gilt für alle Linien vom Loch: Kernloch, Aussendurchmesser, Gewindeende und Bohrspitze.', gelb(b, [280, 90, 280, 170], [340, 98, 358, 130], [358, 130, 340, 162])],
      ['Nicht verwechseln: Die Strichpunktlinie ist die Mittellinie. Sie zeigt die Achse, keine Kante.', gelb(b, [80, 130, 380, 130])],
    ]);
  },
  gw8: () => E([
    ['Stell dir die Arbeit an der Bohrmaschine vor. Jedes Werkzeug braucht etwas, das vorher da ist. Was braucht der Gewindebohrer?', innenBild],
    ['Der Gewindebohrer kann nicht ins volle Material. Er braucht ein Loch. Also zuerst das Kernloch <b>bohren</b>.', bohrFolge(1)],
    ['Dann den Rand <b>ansenken</b>. Die Fase führt den Gewindebohrer beim Anschneiden, und es entsteht kein Grat.', bohrFolge(2)],
    ['Zuletzt das Gewinde. Die Reihenfolge ist <b>Bohren → Ansenken → Gewindebohren</b>.', bohrFolge(3)],
    ['Und Ansenken am Schluss? Dann fehlt die Führung beim Anschneiden. Der Senker würde auch die ersten Gewindegänge wieder beschädigen.', ring(bohrFolge(3), [530, 64, 48, 20])],
  ]),
  gw9: () => {
    const b: Bild = () => B.innengewinde({ falsch: true, m: 'M10' });
    return E([
      ['Prüfe der Reihe nach: Schraffur, Fase, Bohrspitze, dann die Linienbreiten. Vergleiche immer mit dem echten Gewinde.', b],
      ['Die Schraffur endet am Kernloch: richtig. Bohrspitze und Fase gehören im Schnitt dazu: auch richtig.', ring(b, [350, 130, 24, 42], [102, 130, 20, 58])],
      ['Nun die zwei Gewindelinien. Aussen im Material ist die Linie breit, am Loch ist sie schmal.', gelb(b, [106, 90, 280, 90], [106, 170, 280, 170])],
      ['In einer Bohrung zeigen die Spitzen nach innen zum Loch. Spitzen breit, Grund schmal. Also müsste die Linie am Loch breit sein.', echt('innen', 'spitze')],
      ['Der Fehler: <b>Kern- und Aussendurchmesser haben vertauschte Linienbreiten.</b> So sieht ein Bolzen aus, keine Bohrung.', b],
      ['Richtig: Kerndurchmesser breit, Aussendurchmesser schmal.', gelb(innenBild, [100, 98, 340, 98], [100, 162, 340, 162])],
    ]);
  },
  gw24: () => {
    const b: Bild = () => NA.stutzen();
    return E([
      ['Die obere Hälfte ist geschnitten. Dort liegen zwei Gewindelinien nahe beieinander. Welche davon ist der Rand vom Material?', b],
      ['Schau das echte Gewinde an. Das Material reicht bis in die Spitzen. Die Spitzen sind die breite Linie. Merke: <b>Die Schraffur endet immer an der breiten Linie.</b>', echt('aussen', 'spitze')],
      ['a) Beim Aussengewinde ist aussen breit. Die Schraffur geht <b>bis zum Gewindeaussendurchmesser</b>. Sie läuft über die schmale Kernlinie hinweg.', gelb(b, [67, 100, 240, 100])],
      ['b) Beim Innengewinde zeigen die Spitzen zum Loch. Dort ist der Kern breit. Die Schraffur geht <b>bis zum Gewindekerndurchmesser</b>.', gelb(innenBild, [100, 98, 280, 98], [100, 162, 280, 162])],
      ['Warum nicht umgekehrt? Beim Stutzen bliebe aussen ein weisser Streifen. Das sähe aus, als wäre dort kein Material.', gelbFeld(() => NA.stutzen({ fehler: 'schraffur' }), [67, 100, 240, 108])],
    ]);
  },
  gw25: (p) => {
    const a = linienAbstand(p.d, p.b), e = fmt(a.empf, 2), mi = fmt(a.min, 2), z = fmt(a.zeichnen, 2), z2 = fmt(2 * p.b, 2), b: Bild = () => B.aussengewinde({ m: `M${p.d}` }), gut = a.empf >= a.min;
    return E([
      [gegGes(`M${p.d}, Massstab 1:1, breite Linie ${fmt(p.b)} mm`, 'Abstand zwischen breiter und schmaler Linie'), b],
      ['Der Abstand soll die Gewindetiefe zeigen, also Spitze bis Grund. Bei kleinen Gewinden ist das sehr wenig. Dann laufen die Linien auf dem Papier zusammen.', ring(b, [330, 82, 60, 16])],
      [`a) Empfohlen ist ein Zehntel vom Nenndurchmesser: ${eq(`${p.d} : 10 = ${l(`${e} mm`)}`)}`, mitZeilen(abstand(p.b, a.empf, `d/10 = ${e}`), [`${p.d} : 10 = ${e} mm`], R1)],
      [`b) Das Minimum schützt die Lesbarkeit. Rechne zuerst die doppelte Linienbreite: ${eq(`2 · ${fmt(p.b)} = ${z2} mm`)}`, abstand(p.b, 2 * p.b, `2 × ${fmt(p.b)} = ${z2}`)],
      [`Vergleiche mit 0,7 mm. ${2 * p.b > 0.7 ? `${z2} ist grösser als 0,7.` : `0,7 ist grösser als ${z2}.`} Der grössere Wert gilt: mindestens ${l(`${mi} mm`)}.`, mitZeilen(abstand(p.b, a.min, `min. ${mi}`), [`${z2} mm oder 0,7 mm`, `Minimum = ${mi} mm`], R1)],
      [`c) ${gut ? `Die Empfehlung ${e} mm ist nicht kleiner als das Minimum ${mi} mm. Du nimmst die Empfehlung` : `Die Empfehlung ${e} mm liegt unter dem Minimum ${mi} mm. Du nimmst das Minimum`}: ${l(`${z} mm`)}.`, mitZeilen(abstand(p.b, a.zeichnen, `${z} mm`, 'schmale Linie'), [`${e} mm oder ${mi} mm → ${z} mm`], R1)],
      [`Kontrolle: ${z} mm ist mindestens ${z2} mm und mindestens 0,7 mm. ${gut ? 'Der Abstand entspricht etwa der wirklichen Gewindetiefe.' : 'Du zeichnest also etwas zu weit. Das ist erlaubt, damit man die Linien trennen kann.'}`, b],
    ]);
  },
  gw26: (p) => {
    type A = { t: string; w: boolean };
    const thema = (x: A, i: number): [string, Bild] => {
      const v = `${'abcd'[i]}) <b>${x.w ? 'Stimmt' : 'Stimmt nicht'}.</b> `;
      if (x.t.startsWith('Gewindeausläufe')) return [`${v}Am Gewindeende werden die letzten Gänge flacher. Das ist der Auslauf. Gezeichnet wird er nur, wenn es für die Funktion nötig ist. Normal steht dort nur die breite Linie.`, gelb(innenBild, [280, 90, 280, 170])];
      if (x.t.startsWith('Die Kante')) return [`${v}Von vorne gäbe die Fase einen dritten Kreis. Er würde das Gewinde verwirren. Darum zeichnet man diese Kante in der Stirnansicht nicht.`, ring(innenBild, [540, 130, 58])];
      if (x.t.startsWith('Verschraubt')) return x.w
        ? [`${v}Steckt die Schraube drin, zählt nur die Verbindung. Anfasung und Auslauf werden weggelassen.`, ring(() => B.baugruppe(), [320, 92, 30, 24])]
        : [`${v}Es ist umgekehrt: Das Aussengewinde verdeckt das Innengewinde. Du siehst die Schraube. Das Innengewinde siehst du erst hinter ihrem Ende.`, ring(() => B.baugruppe(), [320, 82, 30, 24])];
      return [`${v}Ein Gewindeeinsatz ist eine Spirale aus Draht. Üblich ist die konventionelle Darstellung: eine Hülse mit eigener Schraffur. Jede Windung zu zeichnen, soll man vermeiden.`, () => einsatz({ m: 10, l: 15, nur: true })];
    };
    return E([
      ['Hinter allen vier Aussagen steckt eine Frage: Braucht jemand diese Linie, um das Teil zu verstehen? Wenn nicht, fällt sie weg.', innenBild],
      ...(p.s as A[]).map(thema),
    ]);
  },
  gw32: (p) => {
    const b: Bild = () => NA.stutzen({ fehler: p.f });
    return E(pruefgang({
      start: ['Geh immer in der gleichen Reihenfolge: 1. Schraffur, 2. Gewindeende, 3. Seitenansicht. So übersiehst du nichts.', b],
      punkte: [
        { id: 'schraffur', zeig: (x) => gelbFeld(x, [60, 98, 240, 110]), ok: '1. Schraffur: Sie geht über die schmale Kernlinie bis zur breiten Linie aussen. Das ist richtig.', falsch: '1. Schraffur: Zwischen Kern und Aussendurchmesser ist es weiss. Dort ist aber Material, die Zähne. Der Fehler: <b>Die Schraffur endet am Kerndurchmesser statt am Aussendurchmesser.</b>' },
        { id: 'ende', zeig: (x) => gelb(x, [240, 150, 240, 200], [240, 100, 240, 108]), ok: '2. Gewindeende: Die Linie ist breit und geht bis zum Aussendurchmesser. Auch richtig.', falsch: '2. Gewindeende: Die Linie ist dünn. Sie ist aber die Grenze vom nutzbaren Gewinde. Der Fehler: <b>Das Ende der nutzbaren Gewindelänge ist schmal statt breit gezeichnet.</b>' },
        { id: 'fase', zeig: (x) => gelbKreis(x, [520, 150, 43]), ok: '', falsch: '3. Seitenansicht: Zwischen Aussendurchmesser und Bohrung ist ein breiter Kreis zu viel. Der Fehler: <b>Die Kante der Anfasung ist in der Seitenansicht als Kreis gezeichnet.</b>' },
      ],
      fehler: p.f, bild: b, richtig: () => NA.stutzen(),
      schluss: ({ schraffur: 'Richtig: Die Schraffur füllt auch die Zähne.', ende: 'Richtig: Das Gewindeende ist eine breite Volllinie.', fase: 'Richtig: Von vorne fehlt die Fasenkante. Es bleibt nur der schmale ¾-Kreis für den Kern.' } as Record<NA.StutzenFehler, string>)[p.f as NA.StutzenFehler] + ' Der offene ¾-Kreis ist kein Fehler: So zeigt man den Kern vom Aussengewinde.',
    }));
  },
  gw33: (p) => {
    const b: Bild = () => NA.durchgang({ m: `M${p.d}` });
    return E([
      ['Die Pfeile bei A zeigen, wohin du blickst. Du schneidest quer durch das Gewinde und schaust auf die Schnittfläche. So siehst du das Gewinde von vorne.', b],
      ['Welche Linien gelten? Es ist ein Loch mit Innengewinde. Die Spitzen zeigen nach innen: innen breit. Der Grund liegt aussen: schmal.', echt('innen')],
      ['a) Die Spitzen bilden den Rand vom Loch. Du zeichnest den Kerndurchmesser im Schnitt A-A <b>als breiten Vollkreis</b>.', gelbKreis(b, [470, 150, 30])],
      ['Der Aussendurchmesser liegt im Material. Er ist der schmale ¾-Kreis. Darum ist der ¾-Kreis nicht die Antwort für den Kern.', gelbKreis(b, [470, 150, 36, true])],
      ['b) Die Schraffur geht bis zur breiten Linie, also <b>bis zum Kerndurchmesser</b>. Auch zwischen den zwei Kreisen ist sie da.', gelbKreis(b, [470, 150, 33])],
      [`c) Das Gewinde geht ganz durch. Eine Tiefe gibt es nicht. Du schreibst <b>nur M${p.d}, ohne Tiefe</b>. Den Kern-⌀ lässt du weg, er folgt aus der Norm.`, ring(b, [36, 150, 22, 42])],
    ]);
  },
  gw34: (p) => {
    const b: Bild = () => NA.verdecktKreise(p.ord), i = (a: NA.VerdecktArt) => p.ord.indexOf(a), innen = p.art === 'innen', r = i(p.art), g = i(innen ? 'aussen' : 'innen');
    const weg = streich(b, [PX(i('gemischt')), 100, 34], [PX(i('beideVoll')), 100, 34]);
    return E([
      ['Verdeckt heisst: Vor dem Gewinde liegt Material. Prüfe zuerst die Linienart, dann den offenen Kreis.', b],
      [`Verdeckt sind beide Kreise gleiche schmale Strichlinien. In ${ABCD(i('gemischt'))} ist eine Volllinie dabei. Das fällt weg.`, streich(b, [PX(i('gemischt')), 100, 34])],
      [`Auch verdeckt bleibt der Gewindegrund ein ¾-Kreis. In ${ABCD(i('beideVoll'))} sind beide Kreise geschlossen. Das fällt auch weg.`, weg],
      [innen ? 'Wo liegt der Grund beim Innengewinde? Aussen im Material. Also ist der äussere Kreis offen.' : 'Wo liegt der Grund beim Aussengewinde? Innen am Kern. Also ist der innere Kreis offen.', stirnPaar(true)],
      [`Das zeigt <b>Bild ${ABCD(r)}</b>. ${innen ? 'Kerndurchmesser geschlossen, Gewindeaussendurchmesser als ¾-Kreis.' : 'Aussendurchmesser geschlossen, Gewindekerndurchmesser als ¾-Kreis.'} Bild ${ABCD(g)} ist das ${innen ? 'Aussengewinde' : 'Innengewinde'}: Dort ist der ${innen ? 'innere' : 'äussere'} Kreis offen.`, gelbKreis(weg, [PX(r), 100, innen ? 42 : 34, true])],
    ]);
  },
  gw48: (p) => {
    const re = p.reihe as BolzenArt[], b: Bild = () => vierBolzen(re), ri = re.findIndex((x) => !ist(x)), f = re[p.i] as Falsch;
    const andere = [0, 1, 2, 3].filter((i) => i !== ri && i !== p.i);
    return E([
      ['Prüfe an jeder Zeichnung vier Stellen von links nach rechts: Zapfen, Kante am Bund, Innengewinde, Rand der Bohrung.', b],
      ...andere.map((i) => urteil(re[i], i)),
      urteil(re[p.i], p.i),
      [`b) Der Fehler bei ${ABCD(p.i)} heisst also: <b>${FEHLER[f][0]}</b>`, zeigFehler(f)],
      [`a) Es bleibt eine übrig. ${urteil(re[ri], ri)[0]}`, () => einBolzen(re[ri])],
    ]);
  },
  gw49: (p) => {
    const re = p.reihe as BolzenArt[], n = re.filter((x) => !ist(x)).length;
    return E([
      ['Hier können mehrere richtig sein. Vergleiche die Bilder also nicht miteinander. Prüfe jedes allein: Zapfen, Kante am Bund, Innengewinde, Rand der Bohrung.', () => vierBolzen(re)],
      ...re.map(urteil),
      [`${n === 1 ? `Richtig ist nur ${ABCD(re.findIndex((x) => !ist(x)))}` : `Richtig sind ${re.map((x, i) => (ist(x) ? '' : ABCD(i))).filter(Boolean).join(' und ')}`}. ${n === 1 ? 'Merke: Ansicht und Teilschnitt sind beide erlaubt. Es zählt, ob die Linien stimmen.' : 'Eines ist die Ansicht mit verdecktem Loch, das andere der Teilschnitt. Beides ist erlaubt.'}`, dazu(() => vierBolzen(re), (s) => re.forEach((x, i) => {
        const gx = (i % 2) * 320 + 56, gy = Math.floor(i / 2) * 228 + 26;
        s.append(el('path', { d: ist(x) ? `M${gx - 9},${gy - 9} l18,18 M${gx + 9},${gy - 9} l-18,18` : `M${gx - 10},${gy} l7,8 l14,-17`, fill: 'none', stroke: ist(x) ? '#d32f2f' : C.M, 'stroke-width': 4.5, 'stroke-linecap': 'round' }));
      }))],
    ]);
  },
  gw52: (p) => {
    const re = p.reihe as StirnArt[], b: Bild = () => stirnansicht(re), i = (a: StirnArt) => re.indexOf(a), px = (a: StirnArt) => 95 + i(a) * 150;
    const blick: Bild = dazu(b, (s) => { for (const x of [190, 470]) s.append(el('path', { d: `M${x - 48},14 V50 M${x - 55},40 L${x - 48},54 L${x - 41},40`, fill: 'none', stroke: C.V, 'stroke-width': 3.5, 'stroke-linecap': 'round' })); });
    const seite = (t: string): Bild => bild(230, 'Schnitt und Draufsicht', (s) => {
      const vor = t === 'vor', cx = 180, h = schraffur(s), ra = 40, rk = 32, yo = 90, ye = vor ? 40 : 120;
      s.append(el('path', { d: `M60,${yo} H300 V180 H60 Z`, fill: h, stroke: C.INK, 'stroke-width': 2.4 }));
      if (!vor) { s.append(el('rect', { x: cx - rk, y: yo, width: 2 * rk, height: ye - yo, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 })); for (const v of [-1, 1]) linie(s, cx + v * ra, yo, cx + v * ra, ye, 1); }
      s.append(el('path', { d: `M${cx - ra},215 V${ye + 7} L${cx - rk},${ye} H${cx + rk} L${cx + ra},${ye + 7} V215 C${cx + 14},${205} ${cx - 14},${225} ${cx - ra},${215}`, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }));
      linie(s, cx - ra, ye + 7, cx + ra, ye + 7, 2.4); for (const v of [-1, 1]) linie(s, cx + v * rk, ye, cx + v * rk, 213, 1);
      mittellinie(s, cx, ye - 16, cx, 226);
      const x = 470, y = 120, breit = vor ? ra : rk, schmal = vor ? rk : ra;
      s.append(el('circle', { cx: x, cy: y, r: breit, fill: 'none', stroke: C.INK, 'stroke-width': 2.4 }), el('path', { d: `M${x + schmal * 0.17},${y - schmal * 0.985} A${schmal},${schmal} 0 1 0 ${x + schmal * 0.985},${y + schmal * 0.17}`, fill: 'none', stroke: C.INK, 'stroke-width': 1 }));
      // Der breite Kreis gehört zu den breiten Kanten im Schnitt
      for (const v of [-1, 1]) s.append(el('line', { x1: cx + v * breit, y1: vor ? ye + 7 : yo, x2: cx + v * breit, y2: vor ? yo : ye, stroke: '#ffd84d', 'stroke-width': 11, style: 'mix-blend-mode:multiply' }));
      s.append(el('circle', { cx: x, cy: y, r: breit, fill: 'none', stroke: '#ffd84d', 'stroke-width': 11, style: 'mix-blend-mode:multiply' }));
      mittellinie(s, x - 58, y, x + 58, y); mittellinie(s, x, y - 58, x, y + 58);
      wort(s, x, 205, 'von oben', mitte); wort(s, 316, 60, vor ? 'Spitzen vom Bolzen' : '', { fill: C.INK });
    });
    return E([
      ['Schau von oben auf die zwei Schnitte. Die Frage ist immer: Was triffst du oben zuerst, den Bolzen oder das leere Gewindeloch?', blick],
      [`Zwei Bilder fallen sofort weg. In ${ABCD(i('kernStrich'))} ist ein Kreis gestrichelt, obwohl nichts verdeckt ist. In ${ABCD(i('beideBreit'))} sind beide Kreise breit und geschlossen. Das wäre ein Absatz, kein Gewinde.`, streich(b, [px('kernStrich'), 310, 34], [px('beideBreit'), 310, 34])],
      ['a) Bei 1 steht der Bolzen vor. Du siehst ein Aussengewinde: Die Spitzen liegen aussen und sind breit. Der Kern ist ein schmaler ¾-Kreis.', seite('vor')],
      [`Such den breiten geschlossenen Kreis mit dem ¾-Kreis <b>innen</b>. Das ist <b>Bild ${ABCD(i('bolzen'))}</b>.`, gelbKreis(ring(b, [190, 60, 44, 34]), [px('bolzen'), 310, 28])],
      ['b) Bei 2 liegt der Bolzen tiefer. Du siehst zuerst das freie Innengewinde. Das Kernloch ist breit, der Aussendurchmesser ein schmaler ¾-Kreis.', seite('tief')],
      [`Such den breiten geschlossenen Kreis mit dem ¾-Kreis <b>aussen herum</b>. Das ist <b>Bild ${ABCD(i('mutter'))}</b>.`, gelbKreis(ring(b, [470, 82, 44, 24]), [px('mutter'), 310, 23])],
      ['c) Es ist also nicht immer das Aussengewinde. Es zählt <b>das Gewinde, das man oben zuerst sieht</b>. Das andere zeichnest du nicht.', text(text(b, 190, 226, 'Bolzen'), 470, 226, 'Gewindeloch')],
    ]);
  },
};
