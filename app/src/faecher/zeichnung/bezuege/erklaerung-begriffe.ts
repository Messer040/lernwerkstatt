// Bild-Erklärung Karte «Bezugselement und Bezug»: b1–b4, b21–b24.
import type { SchrittMap } from '../../../core/erklaerung';
import { z } from '../../../core/gps';
import { stellenRahmen } from '../../../core/draw/gps';
import { E, dazu, tausche, type Bild } from '../../../core/schritte';
import { nr, ring, strich } from '../bemassung/erklaerung-bilder';
import * as B from './bilder';
import { C, GOLD, band, bezug, bild, el, gruen, haken, kreuz, linie, nurRahmen, paar, setz, wellen, winkel90, wo } from './erklaerung-bilder';

const WIE: Record<string, string> = {
  I: 'Ein I ist nur ein Strich. Es sieht aus wie die Ziffer 1.', O: 'Ein O ist rund und leer. Es sieht aus wie die Ziffer 0.',
  Q: 'Ein Q ist ein O mit einem kleinen Strich. Den übersieht man leicht.', X: 'Ein X sieht aus wie das Malzeichen ×, zum Beispiel in 4× ⌀9.',
};
const PARTNER: Record<string, string> = { I: 'mit der Ziffer 1', O: 'mit der Ziffer 0', Q: 'mit dem Buchstaben O', X: 'mit dem Malzeichen ×' };
const ALLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
/** Mitte des Kästchens von Buchstabe c im Bild alphabet(). */
const platz = (c: string): [number, number] => { const i = ALLE.indexOf(c); return [38 + (i % 13) * 47, 44 + Math.floor(i / 13) * 74]; };
const ort = (b: Bild, c: string, r = 27): Bild => ring(b, ...platz(c), r);
const alle: Bild = tausche(() => B.alphabet('', undefined, true), [/grau = schon/, 'rot = nie als Bezug verwenden']);

const TEIL: [string, string][] = [
  ['Das ist das ganze <b>Kästchen</b>. Es umrahmt den Namen vom Bezug: <b>Bezugsrahmen</b>.', 'Der Buchstabe darin ist ein eigenes Teil.'],
  ['Die Linie endet auf dem A im Kästchen. Gemeint ist nur die Schrift: <b>Bezugsbuchstabe</b>.', 'Das Kästchen darum herum ist ein eigenes Teil.'],
  ['Das ist der dünne Strich zwischen Dreieck und Kästchen. Er verbindet nur: <b>Bezugslinie</b>.', 'Er selbst berührt das Werkstück nicht.'],
  ['Das ist die schwarze Spitze. Ihre breite Seite sitzt auf der Fläche: <b>Bezugsdreieck</b>.', 'Leer oder ausgefüllt ist gleich.'],
  ['Hier zeigt die Linie auf das <b>Werkstück selbst</b>. Es ist die echte Unterseite: <b>Bezugselement</b>.', 'Alle anderen Nummern sind nur Zeichen auf dem Papier.'],
];
const rechteck = (x: number, y: number, width: number, height: number, fill = 'none', stroke: string = GOLD, w = 4) => el('rect', { x, y, width, height, fill, stroke, 'stroke-width': w });
const ringForm = (cx: number, cy: number) => el('circle', { cx, cy, r: 7, fill: C.M, stroke: '#fff', 'stroke-width': 1.5 });

export const BEGRIFFE: SchrittMap = {
  b1: () => {
    const b: Bild = () => B.bezugElement(false);
    return E([
      ['Vergleiche die zwei grünen Linien an der Unterseite. Frag bei jeder: Ist sie <b>gefertigt</b> oder nur <b>gedacht</b>? Gefertigtes ist nie ganz genau.', b],
      ['Nr. 1 geht auf und ab. So sieht nur eine echte, bearbeitete Fläche aus. Das ist <b>das Bezugselement: die reale Fläche</b>. Der Bezug wäre ganz eben.', nr(b, 1)],
      ['Nr. 2 ist schnurgerade. So genau ist keine gefertigte Fläche, das gibt es nur in Gedanken. Das ist <b>der Bezug A: eine ideale Ebene</b>.', nr(b, 2)],
      ['Leg das Teil auf den Messtisch. Es liegt nur mit den höchsten Stellen auf (grüne Punkte). Die Ebene liegt also so: <b>Sie berührt die reale Fläche von aussen</b>.', dazu(b, (s) => { for (const x of [234, 370]) s.append(ringForm(x, 214)); })],
      ['Warum nicht mitten durch die Wellen? Dann wäre Material unter der Ebene. Kein Messtisch kann im Werkstück liegen. Der Bezug bleibt ausserhalb des Materials.', paar({ t: 'berührt aussen', gut: true, z: wellen('aussen') }, { t: 'mitten durch', gut: false, z: wellen('mitte') }, 165)],
    ]);
  },
  b2: (p) => {
    const b: Bild = () => B.indikatorTeile(), fr = p.fr as number[];
    const gelb: Record<number, [number, number, number, number]> = { 2: [320, 206, 320, 228], 4: [124, 192, 516, 192] };
    const zeig = (n: number): Bild => { const x = nr(b, n + 1); return n === 2 || n === 4 ? strich(x, gelb[n]) : n === 3 ? ring(x, 320, 198, 15) : n === 1 ? ring(x, 320, 243, 12) : dazu(x, (s) => s.append(rechteck(305, 228, 30, 30))); };
    return E([
      ['Folge jeder blauen Linie bis zu ihrem Ende. Dort liegt das Teil. Geh dann vom Werkstück weg nach unten. Es sind fünf Teile hintereinander.', b],
      ...fr.map((n, i): [string, Bild] => [`${'abc'[i]}) Nr. ${n + 1}: ${TEIL[n][0]} ${TEIL[n][1]}`, zeig(n)]),
      ['Kontrolle mit der Reihenfolge vom Werkstück weg: 5 Bezugselement, 4 Bezugsdreieck, 3 Bezugslinie, 1 Bezugsrahmen, darin 2 Bezugsbuchstabe. Jede Nummer kommt genau einmal vor.', nr(b, 1, 2, 3, 4, 5)],
    ]);
  },
  b21: (p) => {
    const x = p.b[p.f] as string, gut = (p.b as string[]).filter((_, i) => i !== p.f);
    const ersatz = 'ABCDEFGH'.split('').find((c) => !p.b.includes(c))!, neu = (p.b as string[]).map((c, i) => (i === p.f ? ersatz : c));
    return E([
      ['Lies jeden Buchstaben einzeln. Frag dich: Könnte ihn jemand für eine <b>Zahl</b> oder ein <b>Zeichen</b> halten? Wo er steht, ist egal.', () => B.vierBezuege(p.b)],
      [`a) ${gut.join(', ')} sind eindeutig. Bei ${x} ist es anders: ${WIE[x]} Darum soll <b>${x}</b> nicht stehen.`, () => B.vierBezuege(p.b, p.f)],
      [`b) Der Grund ist nur die Lesbarkeit: <b>Er kann falsch gelesen werden</b>. Mit Bezugsstellen hat es nichts zu tun. Die heissen A1 oder B2, also Buchstabe mit Nummer.`, () => B.verwechslung({ hervor: x })],
      ['c) Vier Buchstaben haben dieses Problem: <b>I, O, Q und X</b>. S und Z gehören nicht dazu. Auch B, D und L sind erlaubt.', alle],
      [`Kontrolle: Ersetze ${x} durch ${ersatz}. Jetzt sind alle vier Buchstaben verschieden und keiner ist gesperrt.`, () => B.vierBezuege(neu)],
    ]);
  },
  b22: (p) => {
    const g = p.g as string, i = ALLE.indexOf(g), bis = ALLE[i - 1], neu = ALLE[i + 1], vor: Bild = () => B.alphabet(bis);
    const zwei = 'IOQX'.includes(ALLE[i + 2]) ? ALLE[i + 3] : ALLE[i + 2];
    return E([
      [`Grau heisst: schon vergeben. Der letzte graue Buchstabe ist ${bis}. Zähl von dort weiter und prüfe jeden Buchstaben, bevor du ihn nimmst.`, ort(vor, bis)],
      [`Nach ${bis} käme ${g}. Prüfe ihn: ${WIE[g]} Also ist ${g} gesperrt.`, () => B.verwechslung({ hervor: g })],
      [`Überspringe ${g} und zähl eins weiter. Der nächste ist ${neu}. Er ist frei und eindeutig. Der neue Bezug heisst <b>${neu}</b>.`, () => B.alphabet(bis, neu, true)],
      [`Warum nicht ${zwei}? Er wäre erlaubt. Aber dann fehlt ${neu} ohne Grund, und jemand sucht diesen Bezug. Ausgelassen werden nur I, O, Q und X.`, ort(() => B.alphabet(bis, neu, true), zwei)],
      [`Warum nicht ${bis}2? Buchstabe mit Nummer heisst: zweite Bezugsstelle vom Bezug ${bis}. Das ist kein neuer Bezug.`, bild(150, 'Bezug und Bezugsstelle', (s) => {
        s.append(rechteck(180, 30, 130, 34, '#eef2f7', C.INK, 2.4)); bezug(s, 245, 64, neu, 'down', 14); haken(s, 290, 104);
        stellenRahmen(s, 400, 74, '', `${bis}2`); kreuz(s, 400, 124);
      })],
    ]);
  },
  b23: (p) => {
    const g = p.g as string, r = z('position', '0,1', ['A', g], { zone: '⌀' }), anders = 'IOQX'.replace(g, '').split('');
    return E([
      [`Schreib ${g} von Hand ganz schnell. Was könnte ein anderer darin lesen? Denk an alles, was sonst auf Zeichnungen steht: Zahlen, Zeichen, Buchstaben.`, () => B.verwechslung({ nur: g })],
      [`So stünde ${g} im Rahmen. Daneben stehen Zahlen, Zeichen und andere Buchstaben. Wer schnell liest, liest das letzte Feld falsch.`, nurRahmen(r, 3)],
      [`${WIE[g]} Man verwechselt ${g} also <b>${PARTNER[g]}</b>.`, () => B.verwechslung({ hervor: g })],
      [`Die anderen Antworten gehören zu den anderen gesperrten Buchstaben: ${anders.map((a) => `${a} ${PARTNER[a]}`).join(', ')}.`, () => B.verwechslung()],
      [`Kontrolle: Mit C statt ${g} gibt es kein Rätsel mehr. C sieht keiner Zahl und keinem Zeichen ähnlich.`, nurRahmen(z('position', '0,1', ['A', 'C'], { zone: '⌀' }), 3)],
    ]);
  },
  b24: (p) => {
    const g = p.g as string, r = z('position', '0,1', ['A', 'B', g], { zone: '⌀' }), andere = 'IOQX'.replace(g, '').split('');
    return E([
      ['Lies den Rahmen Feld für Feld von links: Symbol, Wert, dann die Bezüge. Prüfe jedes Feld für sich.', nurRahmen(r)],
      ['Symbol und Wert stimmen: Eine Bohrung hat eine Achse, ihre Zone ist ein Zylinder mit ⌀. Auch drei Bezüge sind richtig. Mehr als drei gibt es nie.', nurRahmen(r, 0, 1)],
      [`a) Jetzt die Buchstaben. A und B sind eindeutig. Aber: ${WIE[g]} Der Fehler: <b>Der Bezugsbuchstabe ${g} ist nicht erlaubt</b>.`, nurRahmen(r, 4)],
      ['Müssen die Bezüge A, B und C heissen? Nein. A, D und F wären auch gut. Die Buchstaben sind nur Namen und brauchen keine Reihenfolge.', dazu(nurRahmen(z('position', '0,1', ['A', 'D', 'F'], { zone: '⌀' })), (s) => haken(s, 392, 45))],
      [`b) Gesucht ist ein Buchstabe, der frei und eindeutig ist: <b>C</b>. ${andere.join(', ')} sind selber gesperrt, damit wäre nichts gewonnen.`, nurRahmen(z('position', '0,1', ['A', 'B', 'C'], { zone: '⌀' }), 4)],
    ]);
  },
  b3: () => E([
    ['Such zwei Dinge im Text. Was wird <b>geprüft</b>? Die innere Fläche (orange). <b>Wozu</b> muss sie stimmen? Zur Unterseite A. Das Erste bekommt den Pfeil, das Zweite das Dreieck.', setz('b3', '')],
    ['Geprüft wird eine Fläche. Der Hinweispfeil steht darum direkt auf ihr, rechtwinklig dazu. Er zeigt von rechts auf die <b>innere Fläche</b>.', setz('b3', 'innen')],
    ['Von links auf den Schenkel wäre falsch. Dort ist die äussere Fläche. Sie kann schief sein, auch wenn die innere stimmt.', dazu(setz('b3', 'aussen'), (s) => kreuz(s, 128, 172))],
    ['Der Bezug A ist auch eine Fläche. Das Bezugsdreieck sitzt direkt auf der <b>Unterseite</b>. Auf der Oberseite des liegenden Schenkels wäre es ein anderer Bezug.', dazu(setz('b3', 'innen', ['unten']), (s) => gruen(s, 164, 264, 476, 264))],
    ['Kontrolle mit der Zone: Zwei Ebenen stehen rechtwinklig zu A, Abstand 0,05. Dazwischen muss die innere Fläche liegen. Ohne A wüsste niemand, wozu rechtwinklig.', dazu(setz('b3', '', ['unten']), (s) => { band(s, 201, 116, 14, 116); wo(s, 224, 172, 'Zone 0,05'); gruen(s, 164, 264, 476, 264); linie(s, 215, 232, 215, 264, 1.4, { stroke: C.V, 'stroke-dasharray': '5 3' }); winkel90(s, 215, 262, 1, -1); })],
  ]),
  b4: () => E([
    ['Geprüft wird die <b>Achse</b> der Bohrung (orange). Eine Achse ist eine gedachte Linie, man kann sie nicht anfassen. Der Bezug A ist die Unterseite, also eine Fläche.', setz('b4', '')],
    ['Wie zeigt ein Pfeil auf etwas Gedachtes? Er steht in <b>Verlängerung der Masslinie ⌀10</b>. Das heisst: gemeint ist die Mitte von diesem Durchmesser.', setz('b4', 'mass')],
    ['Ein Pfeil auf die Oberseite meint nur die Oberseite. Die Bohrung könnte dann trotzdem schief liegen.', dazu(setz('b4', 'oben'), (s) => kreuz(s, 344, 96))],
    ['Für A gilt dieselbe Regel. A ist eine Fläche, darum sitzt das Dreieck direkt auf der <b>Unterseite</b>, weg von jeder Masslinie.', dazu(setz('b4', 'mass', ['unten']), (s) => gruen(s, 124, 280, 516, 280))],
    ['Kontrolle mit der Zone: Zwei Ebenen liegen parallel zu A, Abstand 0,03. Begrenzt ist nur oben und unten, nicht vorn und hinten. Darum steht kein ⌀ vor dem Wert.', dazu(setz('b4', '', ['unten']), (s) => { band(s, 104, 172, 412, 16); wo(s, 300, 230, 'Zone 0,03'); gruen(s, 124, 280, 516, 280); })],
  ]),
};
