// Kapitel «Grundrechnen: Brüche, Potenzen, Wurzeln, Zahlensysteme» (Paket P21, 11.12.2026). Quelle: Rechenbuch Metall S. 9–18.
import type { Begriff, Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { alsHtml } from '../formelsatz';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';

const fo = (s: string) => eq(alsHtml(s));
const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const grundrechnen: Kapitel = {
  id: 'grundrechnen',
  title: 'Grundrechnen: Brüche, Potenzen, Wurzeln, Zahlensysteme',
  kurz: 'Klammern, Punkt vor Strich, Runden, Brüche, Potenzen, Zehnerpotenzen, Wurzeln, Dual- und Hexadezimalzahlen',
  formeln: [
    { name: 'Reihenfolge', f: eq('1. Klammern · 2. Punkt (· :) · 3. Strich (+ −)'), g: 'Innerhalb gleicher Stufe von links nach rechts' },
    { name: 'Minus vor der Klammer', f: fo('a − (b − c) = a − b + c'), g: 'Klammer weglassen und alle Vorzeichen darin umdrehen. Plus vor der Klammer: nichts ändern' },
    { name: 'Klammer mal Klammer', f: fo('(a + b) · (c − d) = ac − ad + bc − bd'), g: 'Jedes Glied mit jedem. Bei Zahlen einfacher: zuerst die Klammern ausrechnen' },
    { name: 'Vorzeichen', f: eq('+ · + = + &nbsp; − · − = + &nbsp; + · − = −'), g: 'Gilt auch beim Teilen' },
    { name: 'Erweitern und kürzen', f: `${fo('[a|b] = [a · c|b · c]')} &nbsp; ${fo('[a · c|b · c] = [a|b]')}`, g: 'Zähler und Nenner mit derselben Zahl. Der Wert bleibt. Aus Summen nicht kürzen' },
    { name: 'Brüche addieren', f: fo('[a|h] + [c|h] = [a + c|h]'), g: 'Zuerst gleichnamig machen (Hauptnenner h), dann nur die Zähler addieren' },
    { name: 'Bruch ↔ Dezimalzahl', f: `${fo('[3|8] = 3 : 8 = 0,375')} &nbsp; ${fo('0,48 = [48|100] = [12|25]')}`, g: 'Zähler durch Nenner. Umgekehrt: Nenner 1 mit so vielen Nullen, wie Stellen nach dem Komma' },
    { name: 'Potenzregeln', f: eq('x<sup>m</sup> · x<sup>n</sup> = x<sup>m+n</sup> &nbsp; x<sup>m</sup> : x<sup>n</sup> = x<sup>m−n</sup> &nbsp; x<sup>n</sup> · y<sup>n</sup> = (xy)<sup>n</sup>'), g: 'Addieren und subtrahieren nur bei gleicher Basis und gleichem Exponenten' },
    { name: 'Negativer Exponent, Exponent null', f: eq('a<sup>−n</sup> = 1 : a<sup>n</sup> &nbsp; a<sup>0</sup> = 1'), g: '10⁻³ = 0,001. Jede Zahl (ausser 0) hoch 0 ist 1' },
    { name: 'Zehnerpotenz', f: eq('4\'200\'000 = 4,2 · 10<sup>6</sup> &nbsp; 0,000 004 2 = 4,2 · 10<sup>−6</sup>'), g: 'Zahl vor der Zehnerpotenz zwischen 1 und 10. Exponent = Stellen, um die das Komma wandert' },
    { name: 'Wurzel', f: `${fo('√[a · b] = √[a] · √[b]')} &nbsp; ${fo('√[[a|b]] = [√[a]|√[b]]')}`, g: 'Bei Summe oder Differenz zuerst ausrechnen: √(9 + 16) = 5, nicht 7. ∛27 = 3' },
    { name: 'Dual und hexadezimal', f: eq('z<sub>10</sub> = Σ Ziffer · Stellenwert'), g: 'Dual: Stellenwerte 1, 2, 4, 8, 16 … Hex: 1, 16, 256 …, A = 10 … F = 15. Zurück: Restverfahren, Reste von unten nach oben' },
  ],
  karten: [
    { id: 'grund', title: 'Grundrechenarten und Klammern', ziel: 'Du rechnest Punkt vor Strich, löst Klammern mit dem richtigen Vorzeichen auf, tippst Brüche richtig in den Rechner und rundest korrekt.' },
    { id: 'brueche', title: 'Brüche', ziel: 'Du erweiterst, kürzt, addierst Brüche und wandelst sie in Dezimalzahlen und mm um, auch am Teilkopf.', hilfreich: ['grund'] },
    { id: 'potenzen', title: 'Potenzen und Zehnerpotenzen', ziel: 'Du kennst Basis und Exponent, wendest die Potenzregeln an und rechnest sicher mit 10⁻⁶ und dem Taschenrechner.', hilfreich: ['grund'] },
    { id: 'wurzeln', title: 'Wurzeln', ziel: 'Du ziehst Quadrat- und Kubikwurzeln, kennst die Wurzelregeln und weisst, wann man eine Wurzel nicht aufteilen darf.', hilfreich: ['potenzen'] },
    { id: 'zahlen', title: 'Zahlensysteme', ziel: 'Du wandelst Dezimal-, Dual- und Hexadezimalzahlen ineinander um (Stellenwerte und Restverfahren).', hilfreich: ['potenzen'] },
  ],
  erkl: {
    lesen: [
      'Farbige Klammern mit Nummer zeigen die Reihenfolge: <span style="color:#2e7d4f">1</span> zuerst, dann <span class="cL">2</span>, dann <span style="color:#c2410c">3</span>.',
      'Gelb ist der markierte Teil: Bruchteil am Flachstahl, Ziffer 1 in der Stellenwerttafel, Teilschere an der Lochscheibe.',
      '<span class="cL">Blau</span> sind Masse und Stellenwerte. <span class="cR">Violett</span> ist die gesuchte Grösse und das Resultat.',
    ],
    alltag: 'Eine Pizza in 8 Stücke: Du isst 3, also 3/8. Teilst du jedes Stück noch einmal, hast du 6/16, aber nicht mehr Pizza gegessen.',
    falle: 'Von links nach rechts statt Punkt vor Strich, Minus vor der Klammer übersehen, aus Summen gekürzt, Wurzel einer Summe aufgeteilt, × 10 vor der Taste ×10ˣ.',
    test: 'Zuerst die Reihenfolge festlegen (Klammer, Punkt, Strich). Brüche nur mit gleichem Nenner addieren. Am Schluss mit einer Probe oder einer Schätzung kontrollieren.',
  },
  begriffe: [
    q('Wie heissen Plus und Minus zusammen?', 'Strichrechnungen', 'Addition und Subtraktion. Sie kommen nach den Punktrechnungen.', { merk: 'Punkt vor Strich.' }),
    q('Wie heissen Mal und Geteilt zusammen?', 'Punktrechnungen', 'Multiplikation und Division. Sie kommen vor Plus und Minus.', { bild: () => B.reihenfolge([{ t: '12 + ' }, { t: '7 · 4', s: 1 }, { t: ' − ' }, { t: '36 : 9', s: 1 }]) }),
    q('Wie heisst die Zahl über dem Bruchstrich?', 'Zähler', 'Er zählt die Teile, die man nimmt.', { bild: () => B.stab({ n: 8, z: 3, titel: 'Bruch' }) }),
    q('Wie heisst die Zahl unter dem Bruchstrich?', 'Nenner', 'Er nennt, in wie viele gleiche Teile das Ganze geteilt ist. Er ist die Bezugsgrösse.', { falle: 'Der Nenner darf nie 0 sein.' }),
    q('Wie heisst ein Bruch, dessen Zähler grösser ist als der Nenner?', 'Unechter Bruch', 'Sein Wert ist grösser als 1, z. B. 5/4.', { bsp: '5/4 = 1 1/4 (gemischte Zahl).' }),
    q('Wie heisst es, wenn man Zähler und Nenner mit derselben Zahl multipliziert?', 'Erweitern', 'Der Wert bleibt gleich, nur die Teile werden feiner.', { bsp: '3/4 = 18/24' }),
    q('Wie heisst es, wenn man Zähler und Nenner durch dieselbe Zahl teilt?', 'Kürzen', 'Der Wert bleibt gleich, die Zahlen werden kleiner.', { falle: 'Aus Summen darf man nicht kürzen: (3 + 4) : (5 + 4) ist nicht 3/5.' }),
    q('Wie heisst die Grundzahl einer Potenz?', 'Basis', 'Sie wird mit sich selbst multipliziert. Bei 5³ ist es die 5.', { bild: () => B.teile('potenz', { a: '5', b: '3', w: '125', namen: ['Basis', 'Exponent', 'Potenzwert'] }) }),
    q('Wie heisst die kleine Hochzahl einer Potenz?', 'Exponent', 'Er zählt, wie oft die Basis als Faktor vorkommt. 5³ = 5 · 5 · 5.', { falle: '5³ ist nicht 5 · 3.' }),
    q('Wie heisst die Zahl unter dem Wurzelzeichen?', 'Radikand', 'Aus ihr wird die Wurzel gezogen. Bei √16 ist es die 16.', { bild: () => B.teile('wurzel', { a: '2', b: '16', w: '4', namen: ['Wurzelexponent', 'Radikand', 'Wert der Wurzel'] }) }),
    q('Wie heisst die dritte Wurzel?', 'Kubikwurzel', 'Gesucht ist die Zahl, die dreimal mit sich selbst multipliziert den Radikanden gibt. ∛27 = 3.', { merk: 'Würfel: a = ∛V.' }),
    q('Wie heisst das Zahlensystem mit nur den Ziffern 0 und 1?', 'Dualsystem', 'Auch binäres System. Basis 2. Computer und Steuerungen rechnen damit.', { bild: () => B.stellen({ basis: 2, ziffern: '10110' }) }),
    q('Wie heisst das Zahlensystem mit den Ziffern 0 bis 9 und A bis F?', 'Hexadezimalsystem', 'Basis 16. A = 10 … F = 15. Kurz für lange Dualzahlen: 4 Dualstellen = 1 Hex-Ziffer.'),
    q('Wie heisst das Verfahren, bei dem man immer durch die Basis teilt und die Reste notiert?', 'Restverfahren', 'So wandelt man eine Dezimalzahl in eine Dual- oder Hexadezimalzahl um. Reste von unten nach oben lesen.', { bild: () => B.rest({ z: 14, basis: 2, zeige: true }) }),
  ],
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
