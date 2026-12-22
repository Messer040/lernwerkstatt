// Bild-Erklärungen zu Kugelbahn (x13–x18) und Optimum (x19, x20).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, nurBis, type Bild } from '../../../core/schritte';
import { eq, f, l, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { linien } from '../../mathe/diagramme/bilder';
import { kette, vergleich, type Glied } from '../kettenaufgaben/erklaerung-bild';
import * as B from './bilder';
import { blechschale, kisteSeil } from './bilder-optimum';
import { kisteFrei, wannen } from './erklaerung-bild';
import { vol, zug } from './optimum';

const G9 = 9.81, rad = (g: number) => (g * Math.PI) / 180, BLAU = '#a9cbee', ORANGE = '#f4b183', GRUEN = '#a9d3b5', GRAU = '#c9ced6';
const vU = (h: number) => Math.sqrt(2 * G9 * h);
const res = (b: Bild, ...z: string[]) => mitZeilen(b, z, { resultat: true });
const teil = (b: Bild) => nurBis(b, 'bauteil');

/** Energie an den drei Stellen der Bahn (in % oder J). */
const energie = (start: string, rest: string, r: number, n = 3): Bild => () => vergleich([
  { n: 'Start, nur Lageenergie', v: 1, t: start, farbe: BLAU }, { n: 'tiefster Punkt, nur Bewegung', v: 1, t: start, farbe: ORANGE }, { n: 'rechts oben, nur Lageenergie', v: r, t: rest, farbe: BLAU },
].slice(0, n), 'Energie an drei Stellen der Bahn');

const teilung = (y: number) => { const s = [50, 100, 200, 250, 500, 1000, 2000, 2500, 5000].find((q) => y / q <= 6)!; return { max: Math.ceil(y / s + 0.05) * s, schritt: s }; };

export const S_BAHN: SchrittMap = {
  x13: (p) => {
    const W = p.m * G9 * p.h1, r = 1 - p.loss / 100, vv = vU(p.h1), h2 = p.h1 * r, g: Glied[] = [['W_pot', `${fmt(W)} J`], ['v', `${fmt(vv)} m/s`], ['h_2', `${fmt(h2)} m`]];
    const b = (o: object = {}): Bild => () => B.bahn(p, o);
    return E([
      [gegGes(`m = ${p.m} kg, ${l(`h_1 = ${fmt(p.h1)} m`)}, Verlust ${p.loss} % auf dem Weg nach oben`, `a) ${v('W_pot')} in J, b) ${v('v')} in m/s, c) ${l('h_2')} in m`), teil(b())],
      [`Schau auf drei Stellen: Start, tiefster Punkt, rechts oben. Dazwischen wechselt die Energie nur ihre Form. Verloren geht erst auf dem Weg nach rechts oben.`, kette(b(), g, 0)],
      [`a) Am Start liegt die Kugel still. Ihre ganze Energie steckt in der Höhe: ${eq(`${v('W_pot')} = ${p.m} kg · 9,81 m/s² · ${fmt(p.h1)} m = ${v(`${fmt(W)} J`)}`)}`, kette(hebe(b(), `h_1 = ${fmt(p.h1)} m`), g, 1, [`W_pot = ${p.m} kg · 9,81 m/s² · ${fmt(p.h1)} m`])],
      [`b) Unten ist die Höhe weg. Noch nichts ging verloren. Also ist alles Bewegung: ${eq(`m · g · ${l('h_1')} = m · ${v('v')}² : 2`)}. Die Masse steht auf beiden Seiten und fällt weg.`, energie(`${fmt(W)} J`, '', r, 2)],
      [`Umstellen: mal 2, dann Wurzel ziehen. ${eq(`${v('v')} = √(2 · 9,81 m/s² · ${fmt(p.h1)} m) = ${v(`${fmt(vv)} m/s`)}`)}`, kette(b({ v: `v = ${fmt(vv)} m/s` }), g, 2, [`v = √(2 · 9,81 m/s² · ${fmt(p.h1)} m)`])],
      [`c) Rechts steht die Kugel kurz still. Es ist wieder nur Lageenergie, aber nur noch ${100 - p.loss} %: ${eq(`${fmt(r)} · ${fmt(W)} J = ${v(`${fmt(W * r)} J`)}`)}`, energie(`${fmt(W)} J`, `${fmt(W * r)} J`, r)],
      [`Zurück zur Höhe, also durch m · g teilen: ${eq(`${l('h_2')} = ${fmt(W * r)} J : (${p.m} kg · 9,81 m/s²) = ${l(`${fmt(h2)} m`)}`)}`, kette(b({ v: `v = ${fmt(vv)} m/s`, h2: `h_2 = ${fmt(h2)} m` }), g, 3, [`h_2 = ${fmt(W * r)} J : (${p.m} kg · 9,81 m/s²)`])],
      [`Kontrolle: ${100 - p.loss} % der Energie heisst auch ${100 - p.loss} % der Höhe: ${eq(`${fmt(r)} · ${fmt(p.h1)} m = ${l(`${fmt(h2)} m`)}`)}. Gleich. Das ist die Abkürzung für die Prüfung.`, b({ v: `v = ${fmt(vv)} m/s`, h2: `h_2 = ${fmt(h2)} m` })],
    ], { falle: 'Den Verlust schon bei v abziehen. Bis zum tiefsten Punkt geht nichts verloren.' });
  },

  x14: (p) => {
    const r = 1 - p.loss / 100, vv = vU(p.h1), b = (o: object = {}): Bild => () => B.bahn(p, { h1: 'h_1 = ?', h2: `h_2 = ${fmt(p.h2)} m`, ...o });
    return E([
      [gegGes(`${l(`h_2 = ${fmt(p.h2)} m`)}, Verlust ${p.loss} % auf dem Weg nach oben, m = ${p.m} kg`, `a) ${l('h_1')} in m, b) ${v('v')} unten in m/s`), teil(b())],
      [`Du kennst das Ende und suchst den Anfang. Überleg zuerst: Unterwegs ging Energie verloren. Also muss ${l('h_1')} <b>grösser</b> sein als ${l(`${fmt(p.h2)} m`)}.`, hebe(b(), 'h_1 = ?', `h_2 = ${fmt(p.h2)} m`)],
      [`Die Starthöhe ist das Ganze, also 100 %. Rechts sind davon ${100 - p.loss} % übrig: ${eq(`${l('h_2')} = ${fmt(r)} · ${l('h_1')}`)}`, energie('100 %', `${100 - p.loss} %, das sind ${fmt(p.h2)} m`, r)],
      [`a) Rückwärts heisst teilen statt malnehmen: ${eq(`${l('h_1')} = ${fmt(p.h2)} m : ${fmt(r)} = ${l(`${fmt(p.h1)} m`)}`)}. Grösser als ${l('h_2')}, wie erwartet.`, res(b({ h1: `h_1 = ${fmt(p.h1)} m` }), `h_1 = ${fmt(p.h2)} m : ${fmt(r)}`, `h_1 = ${fmt(p.h1)} m`)],
      [`b) Welche Höhe zählt für ${v('v')} unten? ${l('h_1')}, denn bis dort ging nichts verloren. Alle Lageenergie ist Bewegung: ${eq(`${v('v')} = √(2 · g · ${l('h_1')})`)}`, energie('100 %', '', r, 2)],
      [`${eq(`${v('v')} = √(2 · 9,81 m/s² · ${fmt(p.h1)} m) = ${v(`${fmt(vv)} m/s`)}`)}. Die Masse brauchst du nicht, sie kürzt sich weg.`, res(b({ h1: `h_1 = ${fmt(p.h1)} m`, v: `v = ${fmt(vv)} m/s` }), `v = √(2 · 9,81 m/s² · ${fmt(p.h1)} m)`, `v = ${fmt(vv)} m/s`)],
      [`Kontrolle vorwärts: ${eq(`${fmt(p.h1)} m · ${fmt(r)} = ${l(`${fmt(p.h2)} m`)}`)}. Das ist die gegebene Höhe rechts.`, b({ h1: `h_1 = ${fmt(p.h1)} m`, v: `v = ${fmt(vv)} m/s` })],
    ], { falle: `${p.loss} % zu h_2 dazuzählen. Die Prozente gehören zu h_1, nicht zu h_2.` });
  },

  x15: (p) => {
    const r = 1 - p.loss / 100, W = p.m * G9 * p.h1, vv = vU(p.h1), b = (o: object = {}): Bild => () => B.bahn(p, { m: `m = ${p.m} kg oder ${2 * p.m} kg`, ...o });
    return E([
      [`Die Frage: B ist doppelt so schwer. Ist sie unten schneller? Kommt sie rechts höher? Rate nicht, sondern verfolge die Energie.`, b()],
      [`B hat am Start doppelt so viel Energie: ${v(`${fmt(2 * W)} J`)} statt ${v(`${fmt(W)} J`)}. Sie muss damit aber auch die doppelte Masse in Bewegung bringen.`, () => vergleich([{ n: `Kugel A, ${p.m} kg`, v: 1, t: `${fmt(W)} J`, farbe: BLAU }, { n: `Kugel B, ${2 * p.m} kg`, v: 2, t: `${fmt(2 * W)} J`, farbe: ORANGE }], 'Energie der Kugeln am Start')],
      [`a) In der Gleichung siehst du es: ${eq(`m · g · ${l('h_1')} = m · ${v('v')}² : 2`)}. Links und rechts steht m. Es kürzt sich. Beide haben unten ${v(`${fmt(vv)} m/s`)}. Die Geschwindigkeit <b>bleibt gleich</b>.`, res(b({ v: `v = ${fmt(vv)} m/s` }), 'm · g · h_1 = m · v² : 2', 'm kürzt sich weg')],
      [`b) Beide verlieren gleich viele <b>Prozent</b>. Es bleiben ${100 - p.loss} %, bei der Energie und bei der Höhe: ${eq(`${l('h_2')} = ${fmt(r)} · ${fmt(p.h1)} m = ${l(`${fmt(p.h1 * r)} m`)}`)}. Auch ${l('h_2')} <b>bleibt gleich</b>.`, res(b({ v: `v = ${fmt(vv)} m/s`, h2: `h_2 = ${fmt(p.h1 * r)} m` }), `h_2 = ${fmt(r)} · ${fmt(p.h1)} m`, `h_2 = ${fmt(p.h1 * r)} m`)],
      [`In Joule verliert B mehr: ${eq(`${fmt(2 * W * (1 - r))} J`)} statt ${eq(`${fmt(W * (1 - r))} J`)}. Sie hatte aber auch doppelt so viel. Am Schluss sind beide auf der gleichen Höhe.`, () => vergleich([{ n: 'Verlust A', v: 1, t: `${fmt(W * (1 - r))} J von ${fmt(W)} J`, farbe: GRAU }, { n: 'Verlust B', v: 2, t: `${fmt(2 * W * (1 - r))} J von ${fmt(2 * W)} J`, farbe: GRAU }], 'Verlust der Kugeln in Joule')],
    ], { alltag: 'Schwere und leichte Kinder sind auf derselben glatten Rutsche fast gleich schnell.' });
  },

  x16: (p) => {
    const q = { h1: p.h1, m: 1, loss: 0 }, vv = vU(p.h1), b = (t: string): Bild => () => B.bahn(q, { m: 'Kugel', h2: 'h_2 = h_1', v: t });
    const n = Math.round(vv), z = 20 * p.h1;
    return E([
      [`Die Frage: Wie schnell ist die Kugel nach ${l(`${fmt(p.h1)} m`)} Höhe? Reibung gibt es keine, also wird die ganze Höhe zu Geschwindigkeit.`, b('v = ?')],
      [`Im Kopf rechnest du mit ${eq('g ≈ 10 m/s²')}. Dann ist ${eq('2 · g ≈ 20')} und du brauchst nur: ${eq(`${v('v')} ≈ √(20 · h)`)}. Hier: ${eq(`20 · ${fmt(p.h1)} = ${fmt(z)}`)}`, mitZeilen(hebe(b('v = ?'), `h_1 = ${fmt(p.h1)} m`), ['v ≈ √(20 · h_1)', `v ≈ √${fmt(z)}`])],
      [`Such die nächste Quadratzahl: ${eq(`${n} · ${n} = ${n * n}`)}. Das liegt nahe bei ${fmt(z)}. Also rund ${v(`${n} m/s`)}. Das ist die Antwort.`, res(b(`v ≈ ${n} m/s`), `√${fmt(z)} ≈ ${n}`, `v ≈ ${n} m/s`)],
      [`Genau sind es ${eq(`√(2 · 9,81 · ${fmt(p.h1)}) = ${v(`${fmt(vv)} m/s`)}`)}, also etwa ${fmt(vv * 3.6, 0)} km/h. ${Math.round(vv * 2)} m/s wäre doppelt so schnell. Dafür bräuchte es wegen der Wurzel die <b>vierfache</b> Höhe.`, () => vergleich([{ n: `für ${n} m/s`, v: p.h1, t: `${fmt(p.h1)} m hoch`, farbe: GRUEN }, { n: `für ${2 * n} m/s`, v: 4 * p.h1, t: `${fmt(4 * p.h1)} m hoch`, farbe: GRAU }], 'Höhe für einfache und doppelte Geschwindigkeit')],
    ], { test: 'Merkwert: 5 m Höhe geben 10 m/s. Weniger Höhe gibt weniger.' });
  },

  x17: (p) => {
    const q = { h1: p.h1, m: 1, loss: p.loss }, h2 = p.h1 * (1 - p.loss / 100), vv = vU(p.h1), b = (o: object = {}): Bild => () => B.bahn(q, { m: 'Kugel', ...o });
    return E([
      [`Die Frage: Lara zieht zuerst den Verlust ab und rechnet dann ${v('v')} unten. Ist die Reihenfolge richtig? Geh die Bahn mit dem Finger ab.`, b({ v: `Lara: ${fmt(vU(h2))} m/s` })],
      [`Vom Start bis zum tiefsten Punkt geht nichts verloren. Unten ist also noch die <b>ganze</b> Energie da. Der Verlust kommt erst danach.`, energie('100 %', `${100 - p.loss} %`, h2 / p.h1)],
      [`Für ${v('v')} unten zählt darum die Starthöhe ${l('h_1')}: ${eq(`${v('v')} = √(2 · 9,81 m/s² · ${fmt(p.h1)} m) = ${v(`${fmt(vv)} m/s`)}`)}`, res(hebe(b({ v: `v = ${fmt(vv)} m/s` }), `h_1 = ${fmt(p.h1)} m`), `v = √(2 · 9,81 m/s² · ${fmt(p.h1)} m)`, `v = ${fmt(vv)} m/s`)],
      [`Laras ${eq(`${l(`h_2 = ${fmt(h2)} m`)}`)} ist richtig, gehört aber zum Ziel rechts. Mit ${fmt(vU(h2))} m/s wäre die Kugel unten zu langsam. Masse und Faktor 2 sind kein Fehler von ihr.`, b({ v: `v = ${fmt(vv)} m/s`, h2: `h_2 = ${fmt(h2)} m` })],
    ], { test: 'Bei jedem Verlust fragen: Wo passiert er? Vorher zählt noch 100 %.' });
  },

  x18: (p) => {
    const r1 = 1 - p.loss / 100, r2 = 1 - (2 * p.loss) / 100, vv = vU(p.h1), a = p.h1 * r1, n = p.h1 * r2, neu = { ...p, loss: 2 * p.loss }, b = (o: object = {}): Bild => () => B.bahn(neu, o);
    return E([
      [gegGes(`${l(`h_1 = ${fmt(p.h1)} m`)}, Verlust nach oben ${p.loss} %, neu ${2 * p.loss} %`, `a) Was macht ${v('v')} unten? b) ${l('h_2')} neu in m`), teil(b())],
      [`Wo ist die Bahn rauer? Nur auf dem Weg nach oben, rechts vom tiefsten Punkt. Links ist alles wie vorher.`, hebe(b(), `Weg nach oben: Verlust ${2 * p.loss} %`)],
      [`a) Unten kommt die Kugel an, bevor die raue Strecke beginnt. ${v('v')} <b>bleibt gleich</b>: ${eq(`√(2 · 9,81 · ${fmt(p.h1)}) = ${v(`${fmt(vv)} m/s`)}`)}, vorher und nachher.`, b({ v: `v = ${fmt(vv)} m/s` })],
      [`b) Vorher blieben ${100 - p.loss} % der Energie, jetzt nur noch ${eq(`100 % − ${2 * p.loss} % = ${100 - 2 * p.loss} %`)}. Die Höhe schrumpft im gleichen Mass wie die Energie.`, () => vergleich([{ n: 'Start', v: 1, t: '100 %', farbe: BLAU }, { n: 'rechts vorher', v: r1, t: `${100 - p.loss} %`, farbe: GRAU }, { n: 'rechts neu', v: r2, t: `${100 - 2 * p.loss} %`, farbe: ORANGE }], 'Übrige Energie vorher und neu')],
      [`${eq(`${l('h_2')} = ${fmt(r2)} · ${fmt(p.h1)} m = ${l(`${fmt(n)} m`)}`)}`, res(b({ v: `v = ${fmt(vv)} m/s`, h2: `h_2 = ${fmt(n)} m` }), `h_2 = ${fmt(r2)} · ${fmt(p.h1)} m`, `h_2 = ${fmt(n)} m`)],
      [`Kontrolle: Vorher fehlten ${eq(`${fmt(p.h1)} − ${fmt(a)} = ${l(`${fmt(p.h1 - a)} m`)}`)}, jetzt ${eq(`${fmt(p.h1)} − ${fmt(n)} = ${l(`${fmt(p.h1 - n)} m`)}`)}. Doppelter Verlust, doppelt so viele Meter verloren. Stimmt.`, () => vergleich([{ n: 'verlorene Höhe vorher', v: 1, t: `${fmt(p.h1 - a)} m`, farbe: GRAU }, { n: 'verlorene Höhe neu', v: 2, t: `${fmt(p.h1 - n)} m`, farbe: ORANGE }], 'Verlorene Höhe vorher und neu')],
    ], { falle: 'Bei doppeltem Verlust die Höhe halbieren. Verdoppelt wird nur der verlorene Teil.' });
  },

  x19: (p) => {
    const V = (x: number) => vol(p.L, p.B, x), z = (x: number) => fmt(V(x), 0), a = p.x - 10, c = p.x + 10, ver = (1 - V(a) / V(p.x)) * 100, t = teilung(V(p.x)), xm = Math.floor(p.B / 2 / 20) * 20;
    const g: Glied[] = [[`V(${a})`, `${z(a)} cm³`], [`V(${p.x})`, `${z(p.x)} cm³`], [`V(${c})`, `${z(c)} cm³`]];
    const dia = (xs: number[], kurve = false, opt = false): Bild => () => linien({
      titel: 'Inhalt der Wanne über der Höhe', x: { max: xm, schritt: 20, zeichen: 'x', einheit: 'mm' }, y: { ...t, zeichen: 'V', einheit: 'cm³' }, kurven: kurve ? [{ f: V }] : [],
      punkte: opt ? [{ x: p.x, y: V(p.x), t: 'Optimum', lage: 'o', ablesen: 'x', farbe: '#6a3fb5' }] : xs.map((x) => ({ x, y: V(x), t: xs.length < 4 ? `${x} mm` : undefined, lage: x < p.x ? 'ul' as const : x > p.x ? 'ur' as const : 'o' as const })),
    });
    const re = (x: number) => eq(`V = ${p.L - 2 * x} mm · ${p.B - 2 * x} mm · ${x} mm = <b>${z(x)} cm³</b>`);
    const bl = (x: number): Bild => () => blechschale({ L: p.L, B: p.B, x });
    return E([
      [gegGes(`Blech ${l(`${p.L} mm × ${p.B} mm`)}, Ecken ${l('x · x')} weg, Tabelle mit fünf Werten für ${l('x')}`, `a) bis c) V in cm³, d) Optimum, e) Verlust in %, f) Warum?`), bl(p.x)],
      [`Kantest du die Ränder hoch, wird ${l('x')} zur Höhe. Beim Boden fehlt ${l('x')} an <b>beiden</b> Seiten: ${eq(`V = (${l('L')} − 2 · ${l('x')}) · (${l('B')} − 2 · ${l('x')}) · ${l('x')}`)}`, mitZeilen(hebe(bl(p.x), 'Boden'), ['Länge = L − 2 · x', 'Breite = B − 2 · x', 'Höhe = x'])],
      [`a) ${eq(`x = ${a} mm`)}: Länge ${eq(`${p.L} − ${2 * a} = ${p.L - 2 * a} mm`)}, Breite ${eq(`${p.B} − ${2 * a} = ${p.B - 2 * a} mm`)}. ${re(a)}. Denk an 1000 mm³ = 1 cm³.`, kette(bl(a), g, 1, [`V = ${p.L - 2 * a} · ${p.B - 2 * a} · ${a} mm³`])],
      [`b) ${eq(`x = ${p.x} mm`)}: ${re(p.x)}. Etwas mehr Inhalt als vorher. Zeichne beide Werte als Punkte ein.`, kette(dia([a, p.x]), g, 2, [`V = ${p.L - 2 * p.x} · ${p.B - 2 * p.x} · ${p.x} mm³`])],
      [`c) ${eq(`x = ${c} mm`)}: ${re(c)}. Jetzt wird es wieder weniger. Der höchste Punkt liegt also in der Nähe von ${p.x} mm.`, kette(dia([a, p.x, c]), g, 3, [`V = ${p.L - 2 * c} · ${p.B - 2 * c} · ${c} mm³`])],
      [`d) Zweite Runde mit kleinen Schritten: ${eq(`V(${p.x - 2}) = ${fmt(V(p.x - 2), 1)}`)}, ${eq(`V(${p.x}) = ${fmt(V(p.x), 1)}`)}, ${eq(`V(${p.x + 2}) = ${fmt(V(p.x + 2), 1)} cm³`)}. In der Mitte ist es am meisten. Das Optimum liegt <b>zwischen ${p.x - 2} mm und ${p.x + 2} mm</b>.`, dia([], true, true)],
      [`e) Der grösste Inhalt ist 100 %. Wie viel fehlt bei ${a} mm? ${eq(`(${z(p.x)} − ${z(a)}) : ${z(p.x)} · 100 % = <b>${fmt(ver, 2)} %</b>`)}`, () => vergleich([{ n: `x = ${p.x} mm`, v: V(p.x), t: `${z(p.x)} cm³ = 100 %`, farbe: GRUEN }, { n: `x = ${a} mm`, v: V(a), t: `${z(a)} cm³`, farbe: ORANGE }], 'Inhalt beim Optimum und bei kleinerer Höhe')],
      [`f) Zwei Dinge arbeiten gegeneinander: <b>Mit x wächst die Höhe, aber der Boden wird kleiner.</b> Ist x klein, ist die Wanne zu flach. Ist x gross, ist sie zu schmal. Dazwischen liegt das Beste.`, () => { const u = Math.round(p.x / 2 / 5) * 5, o = Math.min(Math.round((p.x * 1.8) / 10) * 10, Math.floor(p.B / 2) - 10); return wannen({ B: p.B, xs: [u, p.x, o], t: ['zu flach', 'am besten', 'zu schmal'] }); }],
      [`Kontrolle am Bild: Bei ${eq('x = 0')} gibt es keine Höhe, bei ${eq(`x = ${p.B / 2} mm`)} keinen Boden mehr. Beide Male ist V = 0. Dazwischen muss ein höchster Punkt sein.`, dia([a, p.x, c], true)],
    ], { falle: 'Nur einmal x abziehen. An jeder Seite fehlt ein Eck links und eines rechts.' });
  },

  x20: (p) => {
    const Fg = p.m * G9, z = (a: number) => fmt(zug(p.m, p.mu, a), 1), W = [0, 10, 20, 30, 40, 50], be = W.reduce((b, a) => (zug(p.m, p.mu, a) < zug(p.m, p.mu, b) ? a : b), 0), ao = (Math.atan(p.mu) * 180) / Math.PI, t = teilung(zug(p.m, p.mu, 60));
    const kl = (a: number) => Math.cos(rad(a)) + p.mu * Math.sin(rad(a)), g: Glied[] = [['F(0°)', `${z(0)} N`], ['F(20°)', `${z(20)} N`], ['F(50°)', `${z(50)} N`]];
    const dia = (xs: number[], o: { kurve?: boolean; opt?: boolean; namen?: boolean } = {}): Bild => () => linien({
      titel: 'Zugkraft über dem Seilwinkel', x: { max: 60, schritt: 10, zeichen: 'α', einheit: '°' }, y: { ...t, zeichen: 'F', einheit: 'N' }, kurven: o.kurve ? [{ f: (a) => zug(p.m, p.mu, a), farbe: '#c2185b' }] : [],
      punkte: [...xs.map((x) => ({ x, y: zug(p.m, p.mu, x), t: o.namen ? `${x}°` : undefined, lage: 'o' as const })), ...(o.opt ? [{ x: ao, y: zug(p.m, p.mu, ao), t: 'kleinste Kraft', lage: 'o' as const, ablesen: 'x' as const, farbe: '#6a3fb5' }] : [])],
    });
    const b: Bild = () => kisteSeil({ m: `m = ${p.m} kg`, mu: `μ = ${fmt(p.mu)}` });
    const re = (a: number) => eq(`${f('F')} = ${fmt(p.mu * Fg, 1)} N : ${fmt(kl(a), 3)} = ${f(`${z(a)} N`)}`);
    return E([
      [gegGes(`m = ${p.m} kg, μ = ${fmt(p.mu)}, ${f('F')} = μ · ${f('F_G')} : (cos α + μ · sin α)`, `${f('F')} bei a) 0°, b) 20°, c) 50°, d) bester Winkel, e) genaues Optimum, f) Warum?`), b],
      [`Mach die Kiste frei. Das schräge Seil macht zwei Dinge: Der waagrechte Teil <b>zieht</b>, der senkrechte Teil <b>hebt</b>. Weniger Druck auf den Boden heisst weniger Reibung.`, () => kisteFrei({ al: 30, F: 'F', teile: true })],
      [`Rechne zuerst den Teil, der immer gleich bleibt: ${eq(`${f('F_G')} = ${p.m} · 9,81 = ${f(`${fmt(Fg, 1)} N`)}`)}, dann ${eq(`μ · ${f('F_G')} = ${f(`${fmt(p.mu * Fg, 1)} N`)}`)}. Nur die Klammer ändert sich mit dem Winkel.`, mitZeilen(b, [`F_G = ${p.m} kg · 9,81 m/s² = ${fmt(Fg, 1)} N`, `μ · F_G = ${fmt(p.mu * Fg, 1)} N`])],
      [`a) Bei 0° zieht das Seil waagrecht. ${eq('cos 0° = 1')} und ${eq('sin 0° = 0')}, die Klammer ist 1. Also ist ${f('F')} genau die Reibungskraft: ${eq(`${f('F')} = ${f(`${z(0)} N`)}`)}`, kette(() => kisteFrei({ al: 0, F: `F = ${z(0)} N` }), g, 1)],
      [`b) Bei 20° ist die Klammer ${eq(`cos 20° + ${fmt(p.mu)} · sin 20° = ${fmt(kl(20), 3)}`)}. Grösser als 1, also wird ${f('F')} kleiner: ${re(20)}`, kette(() => kisteFrei({ al: 20, F: `F = ${z(20)} N`, teile: true }), g, 2, [`F = ${fmt(p.mu * Fg, 1)} N : ${fmt(kl(20), 3)}`])],
      [`c) Bei 50°: Klammer ${eq(`cos 50° + ${fmt(p.mu)} · sin 50° = ${fmt(kl(50), 3)}`)}. ${re(50)}. Jetzt hebst du viel, aber nach vorn zieht nur noch wenig.`, kette(() => kisteFrei({ al: 50, F: `F = ${z(50)} N`, teile: true }), g, 3, [`F = ${fmt(p.mu * Fg, 1)} N : ${fmt(kl(50), 3)}`])],
      [`d) Trag alle sechs Winkel ein: 10° gibt ${z(10)} N, 30° gibt ${z(30)} N, 40° gibt ${z(40)} N. Der tiefste Punkt liegt <b>bei ${be}°</b>.`, dia(W)],
      [`e) Zwischen den Punkten liegt das genaue Optimum: ${eq(`tan α = μ = ${fmt(p.mu)}`)}. Rückwärts mit tan⁻¹: ${eq(`α = <b>${fmt(ao, 1)}°</b>`)}. Der Rechner muss auf DEG stehen.`, res(dia([], { kurve: true, opt: true }), `tan α = ${fmt(p.mu)}`, `α = ${fmt(ao, 1)}°`)],
      [`f) Ein wenig Winkel hilft, weil <b>das Seil die Kiste etwas anhebt und die Reibung sinkt</b>. Die Masse bleibt dabei gleich, nur ${f('F_N')} wird kleiner.`, () => kisteFrei({ al: 20, F: 'F', teile: true, FN: 'F_N kleiner', FR: 'F_R kleiner' })],
      [`Kontrolle: ${fmt(ao, 1)}° liegt nahe bei ${be}° aus der Tabelle. Dort brauchst du ${z(ao)} N, das ist weniger als alle Tabellenwerte. Gegenüber 0° sparst du ${fmt((1 - zug(p.m, p.mu, ao) / zug(p.m, p.mu, 0)) * 100, 1)} %.`, dia(W, { kurve: true })],
    ], { alltag: 'Darum hat ein Schlitten eine lange Schnur: Du ziehst leicht schräg nach oben.' });
  },
};
