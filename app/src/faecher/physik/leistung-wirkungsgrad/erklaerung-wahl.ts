// Bild-Erklärungen zu «Auswahlfragen: Begriffe und Einheiten» und «Prüfstand: Messwerte und Kennlinie».
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, m as mo, v as w } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { schieben } from '../arbeit-energie/bilder';
import { AUFGABEN_AUSWAHL, vgl51 } from './auswahl';
import * as B from './bilder';
import { best57 } from './herleiten';
import { AUFGABEN_PRUEFSTAND } from './pruefstand';
import { R, balkenBild, buehnen, d2, d3, g, gl, kon, res, stufe, tabelle, umdrehung, zei } from './erklaerung-hilfe';

const k1 = (x: number) => fmt(x, 1);
const max = (x: number[]) => x.indexOf(Math.max(...x));
const pw = (id: string) => AUFGABEN_PRUEFSTAND.find((t) => t.id === id)!;
const P50 = AUFGABEN_AUSWAHL.find((t) => t.id === 'p50')!;
const ein = (name: string, eta: string, zu: string, ab: string, verlust?: string) => () => B.fluss([[name, eta]], [zu, ab], verlust ? { loss: [verlust] } : {});
/** η-Kennlinie: Motor (pw3) und Turbine (pw4), Werte wie in der Aufgabe. */
const MOTOR: Record<number, number> = { 2: 0.5, 4: 0.75, 6: 0.85, 8: 0.9, 10: 0.85, 12: 0.75 };
const TURBINE: Record<number, number> = { 20: 0.4, 40: 0.7, 60: 0.8, 80: 0.74, 100: 0.6 };

export const WAHL: SchrittMap = {
  // ---------- Auswahlfragen ----------
  p47: (p) => {
    const T = (hl?: number, voll?: number) => () => tabelle('Datenblatt Akkuschrauber', ['Angabe', 'Einheit heisst', 'Grösse'], [
      [`${p.P} W`, 'J pro s', 'Leistung'], [`${p.M} N·m`, 'Kraft mal Hebelarm', 'Drehmoment'], [`${p.n} 1/min`, 'pro Minute', 'Drehzahl'], [`${p.W} W·h`, 'Leistung mal Zeit', 'Arbeit'],
    ].map((z, i) => (i < (voll ?? 4) ? z : [z[0], '', ''])), { hl });
    const akku = (h: number) => () => balkenBild('Akkuladung', [{ name: `Akku liefert ${p.W} W`, teile: [{ v: h, t: h === 1 ? '1 h lang' : 'leer nach 1 h', art: 'nutz' }] }], 1);
    return E([
      [`Vier Angaben stehen auf dem Datenblatt. Gesucht ist die ${w('Arbeit')}, die im Akku steckt. Schau nur auf die Einheiten. Jede Einheit verrät die Grösse.`, T(undefined, 0)],
      [`W ist Arbeit <b>pro</b> Sekunde, also Leistung. 1/min ist die Drehzahl. Beides fällt weg.`, T(0, 1)],
      [`${p.M} N·m sieht aus wie Arbeit. Am Akkuschrauber ist es aber das ${mo('Drehmoment')} der Spindel: Kraft mal Hebelarm. Diese Zahl sagt nichts über die Akkuladung.`, T(1, 3)],
      [`Es bleibt W·h. Leistung <b>mal</b> Zeit gibt Arbeit: ${eq(`${w('W')} = ${w('P')} · t`)}. Darum ist a) <b>${p.W} W·h</b>. Der Akku könnte 1 Stunde lang ${p.W} W liefern.`, T(3)],
      [`b) Zerlege 1 W·s: 1 W ist 1 J/s. Mal 1 s kürzt sich die Sekunde weg. Es bleibt 1 J.`, zei(akku(1), '1 W·s = 1 J/s · 1 s = 1 J')],
      [`Und 1 J ist 1 N Kraft auf 1 m Weg. Darum ist 1 W·s gleich <b>1 N·m</b>. «1 J/s» wäre nur 1 W, dort fehlt die Zeit.`, res(() => schieben({ F: '1 N', s: '1 m' }), '1 W·s = 1 J = 1 N·m')],
    ]);
  },

  p48: (p) => {
    const W = p.m * g * p.h, PA = W / p.tA / 1000, tB = p.tA / p.x, h = `h = ${k1(p.h)} m`, t = { h, tA: `t = ${p.tA} s`, tB: `t = ${tB} s` }, Wt = `W = ${k1(W / 1000)} kJ`;
    const b = () => buehnen(t), b2 = () => buehnen({ ...t, WA: 'W = m · g · h', WB: 'W = m · g · h' });
    return E([
      [`Beide Bühnen heben ein Auto mit ${p.m} kg um ${l(h)}. Nur die Zeit ist verschieden. Gesucht ist der Vergleich von ${w('Arbeit')} und ${w('Leistung')}.`, b],
      [`a) Arbeit ist Kraft mal Weg. Beim Heben ist das m · g · ${l('h')}. Vergleiche Stück für Stück: gleiche Masse, gleiche Höhe. Die Zeit kommt gar nicht vor.`, hebe(b2, h)],
      [`Darum ist die Hubarbeit von B <b>gleich gross wie bei A</b>. Schneller heben braucht nicht mehr Arbeit.`, res(b2, 'W_A = W_B')],
      [`b) Leistung ist Arbeit pro Zeit: ${eq(`${w('P')} = ${w('W')} : t`)}. Oben steht dasselbe. Unten steht bei B nur ${tB} s statt ${p.tA} s.`, zei(hebe(b2, t.tA, t.tB), 'P = W : t')],
      [`Die Zeit ist ${p.x}-mal kleiner. Sie steht unten im Bruch. Also ist die Leistung von B <b>${p.x}-mal so gross wie bei A</b>.`, res(() => buehnen({ ...t, PA: 'P', PB: `${p.x} · P` }), `P_B = ${p.x} · P_A`)],
      [`Kontrolle mit Zahlen: ${w('W')} = ${fmt(W / 1000, 1)} kJ bei beiden. ${w('P_A')} = ${d2(PA)} kW, ${w('P_B')} = ${d2(PA * p.x)} kW. «${p.x}-mal kleiner» wäre falsch: Weniger Zeit braucht den stärkeren Motor.`, () => buehnen({ ...t, WA: Wt, WB: Wt, PA: `P = ${d2(PA)} kW`, PB: `P = ${d2(PA * p.x)} kW` })],
    ]);
  },

  p49: (p) => {
    const T = (n: number, hl?: number) => () => tabelle('Einheitenprobe', ['Formel', 'Einheiten', 'ergibt'], [['F · v · t', 'N · m/s · s', 'N·m = J'], ['F · s : t', 'N · m : s', 'J/s = W']].map((z, i) => (i < n ? z : [z[0], '', ''])), { hl });
    const a = p.geg ? 'b' : 'a', b = p.geg ? 'a' : 'b';
    return E([
      [`Du kennst die Formeln nicht mehr. Aber du weisst: ${w('Arbeit')} hat J, ${w('Leistung')} hat W. Setze in jede Antwort nur die Einheiten ein: ${f('F')} in N, ${l('s')} in m, t in s, v in m/s.`, () => schieben({ F: 'F in N', s: 's in m' })],
      [`Ziel für die Arbeit: 1 J = 1 N·m. Ziel für die Leistung: 1 W = 1 N·m/s. Nach diesen Einheiten suchst du.`, zei(() => schieben({ F: 'F in N', s: 's in m' }), 'Arbeit: N·m', 'Leistung: N·m : s')],
      [`Prüfe F · v · t: N · m/s · s. Die Sekunden kürzen sich. Es bleibt N·m, also J. Darum ist ${a}) Arbeit: <b>F · v · t</b>. Denn v · t ist der Weg ${l('s')}.`, T(1, 0)],
      [`Prüfe F · s : t: N · m : s ist J/s, also W. Darum ist ${b}) Leistung: <b>F · s : t</b>. Denn ${l('s')} : t ist die Geschwindigkeit v.`, T(2, 1)],
      [`Warum nicht F · s · t? Das gibt N · m · s = J·s. F · s allein ist schon Arbeit, die Zeit ist zu viel. Und F · v · s gibt W·m, dort ist der Weg zu viel.`, () => tabelle('Falsche Formeln', ['Formel', 'Einheiten', 'ergibt'], [['F · s · t', 'N · m · s', 'J·s: falsch'], ['F · v · s', 'N · m/s · m', 'W·m: falsch']])],
    ]);
  },

  p50: (p) => {
    const b = () => P50.draw!(p), P = (c: number) => () => B.fluss([['Motor', '0,8'], ['Getriebe', '0,9']], [`A: ${fmt(c / 0.72, 1)} kW`, `B: ${fmt(c / 0.9, 1)} kW`, `C: ${fmt(c, 1)} kW`]);
    return E([
      [`Die Leistung fliesst vom Netz durch Motor und Getriebe zum Band. An A, B und C wird gemessen. Die Pfeile im Bild sind gleich dick. Du musst selbst überlegen.`, b],
      [`a) Geh mit dem Fluss. Im Motor wird ein Teil zu Wärme, also ist B kleiner als A. Im Getriebe nochmals, also ist C kleiner als B. Am grössten ist es bei <b>A (vor dem Motor)</b>.`, res(hebe(b, 'A'), 'P_A > P_B > P_C')],
      [`b) Vorwärts rechnest du mal η, zweimal hintereinander: ${eq(`${w('P_C')} = ${w('P_A')} · η_1 · η_2`)}.`, zei(hebe(b, 'η_1', 'η_2'), 'P_C = P_A · η_1 · η_2')],
      [`Du willst P_A. Teile beide Seiten durch η_1 · η_2. Darum: <b>P_A = P_C : (η_1 · η_2)</b>. Mal rechnen würde P_A kleiner machen als P_C.`, res(hebe(b, 'C'), 'P_A = P_C : (η_1 · η_2)')],
      [`c) Mach ein Beispiel mit η_1 = 0,8 und η_2 = 0,9. Für 3,6 kW an C braucht es 5 kW an A.`, P(3.6)],
      [`Jetzt ${p.x} · 3,6 kW = ${k1(3.6 * p.x)} kW an C. An A sind es ${k1(5 * p.x)} kW. P_A wird genau <b>${p.x}-mal so gross</b>. Nicht mehr, denn die Verluste wachsen gleich mit.`, res(P(3.6 * p.x), `${p.x} · P_C braucht ${p.x} · P_A`)],
    ]);
  },

  p51: (p) => {
    const { verlust: v, eta: e } = vgl51(p.A, p.B), pv = (q: typeof p.A) => k1(q.P1 - q.P2), et = (q: typeof p.A) => d2(q.P2 / q.P1);
    const T = (a: boolean, c: boolean, sp?: number) => () => tabelle('Zwei Motoren', ['Motor', 'P_1', 'P_2', 'P_V', 'η'], (['A', 'B'] as const).map((n) => [n, `${k1(p[n].P1)} kW`, `${k1(p[n].P2)} kW`, a ? `${pv(p[n])} kW` : '', c ? et(p[n]) : '']), { sp });
    const bal: Bild = () => balkenBild('Leistung beider Motoren', (['A', 'B'] as const).map((n) => ({ name: `Motor ${n}: P_1 = ${k1(p[n].P1)} kW`, teile: [{ v: p[n].P2, art: 'nutz' as const }, { v: p[n].P1 - p[n].P2, t: `P_V = ${pv(p[n])} kW`, art: 'verlust' as const }] })), Math.max(p.A.P1, p.B.P1) * 1.4);
    return E([
      [`Zwei Fragen stecken in a): Wie viele kW gehen verloren? Und welcher Anteil kommt an? Das ist nicht dasselbe. Rechne beides getrennt.`, T(false, false)],
      [`Die Verlustleistung ist eine <b>Differenz</b> in kW: ${eq(`P_V = ${w('P_1')} − ${w('P_2')}`)}. A verliert ${pv(p.A)} kW, B verliert ${pv(p.B)} kW. Mehr verliert ${v}.`, T(true, false, 3)],
      [`Der Wirkungsgrad ist ein <b>Verhältnis</b> ohne Einheit: ${eq(`η = ${w('P_2')} : ${w('P_1')}`)}. A hat ${et(p.A)}, B hat ${et(p.B)}. Besser ist ${e}.`, T(true, true, 4)],
      [`Darum ist a) <b>P_V grösser bei ${v}, η besser bei ${e}</b>. ${v === e ? `Motor ${v} ist viel grösser. Darum verliert er mehr kW, obwohl er besser arbeitet.` : `Hier hat ${v} den grossen Verlust und auch das schlechtere η.`}`, bal],
      [`b) Die Kühlung muss die Wärme wegbringen. Das ist im Bild der graue Teil in kW: <b>die Verlustleistung P_V</b>.`, hebe(bal, `P_V = ${pv(p.A)} kW`, `P_V = ${pv(p.B)} kW`)],
      [`Warum nicht η? η sagt nur den Anteil. 10 % Verlust sind bei 1 kW nur 0,1 kW Wärme. Bei 100 kW sind es 10 kW. P_1 und P_2 enthalten den Nutzen, der nicht gekühlt wird.`, zei(bal, '10 % von 1 kW = 0,1 kW', '10 % von 100 kW = 10 kW')],
    ]);
  },

  p52: (p) => {
    const n = 10 * p.e, r = 10 - n, e = p.e, e2 = Math.round((e - 0.1) * 10) / 10, P1 = n / e2, et = `η = ${k1(e)}`;
    return E([
      [`η = ${k1(e)} steht auf dem Schild. Was heisst das? Die Pumpe bekommt Leistung an der Welle. Sie gibt Leistung ans Öl ab. Der Rest wird Wärme.`, ein('Pumpe', et, 'Welle', 'Öl')],
      [`Nimm 10 kW an der Welle. η gilt immer für das, was <b>hineingeht</b>: ${eq(`${k1(e)} · 10 kW = ${fmt(n, 0)} kW`)}.`, stufe(ein('Pumpe', et, '10 kW', '?'), 0, 1)],
      [`Darum ist a): <b>Von 10 kW an der Welle kommen ${fmt(n, 0)} kW im Öl an.</b> Die übrigen ${fmt(r, 0)} kW werden Wärme.`, res(ein('Pumpe', et, '10 kW', `${fmt(n, 0)} kW`, `${fmt(r, 0)} kW Wärme`), `10 kW = ${fmt(n, 0)} kW + ${fmt(r, 0)} kW`)],
      [`Die Falle: «Für 10 kW im Öl gehen ${fmt(r, 0)} kW weg.» Dann ist 10 kW der Nutzen. Es braucht 10 kW : ${k1(e)} = ${d2(10 / e)} kW. Verloren gehen ${d2(10 / e - 10)} kW.`, ein('Pumpe', et, `${d2(10 / e)} kW`, '10 kW', `${d2(10 / e - 10)} kW Wärme`)],
      [`b) Nun die zweite Pumpe: gleich viel im Öl, also wieder ${fmt(n, 0)} kW, aber zum Beispiel η = ${k1(e2)}. ${eq(`${w('P_1')} = ${fmt(n, 0)} kW : ${k1(e2)} = ${d2(P1)} kW`)}. Das ist mehr als 10 kW.`, zei(ein('Pumpe 2', `η = ${k1(e2)}`, `${d2(P1)} kW`, `${fmt(n, 0)} kW`), 'P_1 = P_2 : η')],
      [`Das Mehr kommt nicht im Öl an. Es wird Wärme: ${d2(P1 - n)} kW statt ${fmt(r, 0)} kW. Die zweite Pumpe <b>braucht mehr P_1 und wird wärmer</b>. «Gleich warm» geht also nicht.`, ein('Pumpe 2', `η = ${k1(e2)}`, `${d2(P1)} kW`, `${fmt(n, 0)} kW`, `${d2(P1 - n)} kW Wärme`)],
    ]);
  },

  p56: (p) => {
    const W = p.P * 1000, M = (W * 60) / (2 * Math.PI * p.n), wt = `P = ${fmt(p.P)} kW`, nt = `n = ${p.n} 1/min`;
    const b = (...z: string[]) => () => umdrehung({ winkel: 'Winkel 2 · π', M: 'M = ?', zeilen: z });
    return E([
      [`Zwei Fragen ohne Taschenrechner. a) In welche Einheiten zerfällt 1 kW? b) Welcher Ansatz gibt ${mo('M')} in N·m? Die Einheiten führen dich.`, () => umdrehung({ M: 'M = ?', zeilen: [wt, nt] })],
      [`a) Leistung ist Arbeit pro Sekunde: 1 W = 1 J/s. Arbeit ist Kraft mal Weg: 1 J = 1 N·m. Zusammen gibt das 1 W = 1 N·m/s.`, zei(() => schieben({ F: '1 N', s: '1 m in 1 s' }), '1 W = 1 J/s = 1 N·m/s')],
      [`Kilo heisst tausend. Darum ist 1 kW gleich <b>1000 N·m/s</b>. «1000 N·m·s» ist falsch: Die Sekunde gehört nach unten.`, res(() => schieben({ F: '1000 N', s: '1 m in 1 s' }), '1 kW = 1000 N·m/s')],
      [`b) Pro Umdrehung dreht die Welle um 2 · π. Es gilt P = M · 2 · π · n. Teile beide Seiten durch 2 · π · n. Dann steht M allein.`, zei(b(wt, nt), 'P = M · 2 · π · n', 'M = P : (2 · π · n)')],
      [`Jetzt die Einheiten: ${fmt(p.P)} kW = ${fmt(W)} W. Und n ist ${p.n} : 60 pro Sekunde. Das «: 60» steht unten im Bruch. Es wandert als «· 60» nach oben.`, zei(hebe(b(`P = ${fmt(W)} W`, `n = ${p.n} : 60 1/s`), `P = ${fmt(W)} W`), `M = ${fmt(W)} : (2 · π · ${p.n} : 60)`)],
      [`Der richtige Ansatz ist <b>${fmt(W)} · 60 : (2 · π · ${p.n})</b>. Ohne «· 60» wäre M 60-mal zu klein. Mit ${fmt(p.P)} statt ${fmt(W)} käme kN·m heraus, nicht N·m.`, res(b(`P = ${fmt(W)} W`, `n = ${p.n} : 60 1/s`), `M = ${fmt(W)} · 60 : (2 · π · ${p.n})`)],
      [`Kontrolle mit Zahlen: Der Ansatz gibt ${k1(M)} N·m. Die Formel vom Tabellenbuch gibt 9550 · ${fmt(p.P)} : ${p.n} = ${kon((9550 * p.P) / p.n, M, 'N·m', 1)}.`, () => umdrehung({ winkel: 'Winkel 2 · π', M: `M = ${k1(M)} N·m`, zeilen: [wt, nt] })],
    ]);
  },

  // ---------- Prüfstand ----------
  p57: (p) => {
    const i = best57(p), z = p.z, a = p.a[i], b = p.b[i], ez = p.b[z] / p.a[z], PV = p.a[z] - p.b[z], f_ = b / (a + b), r = b / a;
    const T = (kopf: string, eta: (j: number) => string, hl?: number, sp?: number) => () => tabelle('Messprotokoll Turbine', ['n in 1/min', kopf, 'P_2 in kW', 'η'], p.n.map((x: number, j: number) => [String(x), k1(p.a[j]), k1(p.b[j]), eta(j)]), { hl, sp });
    const alt = 'P_V in kW ?', neu = 'P_1 in kW';
    return E([
      [gegGes(`Protokoll mit falsch beschrifteter Spalte. Datenblatt: bestes η = ${d2(r)} bei ${p.n[i]} 1/min`, `a) η nach Beschriftung, b) was wirklich in der Spalte steht, c) η und d) P_V bei ${p.n[z]} 1/min`), T(alt, () => '', undefined, 1)],
      [`a) Glaub zuerst der Beschriftung. Dann ist ${k1(a)} kW der Verlust. Hinein ging Nutzen plus Verlust: ${eq(`${w('P_1')} = ${k1(b)} kW + ${k1(a)} kW = ${k1(a + b)} kW`)}`, zei(T(alt, () => '', i), `P_1 = ${k1(b)} + ${k1(a)} = ${k1(a + b)} kW`)],
      [`${eq(`η = ${k1(b)} kW : ${k1(a + b)} kW = ${d3(f_)}`)}. Das Datenblatt sagt aber ${d2(r)}. Die Beschriftung stimmt also nicht.`, res(T(alt, (j) => (j === i ? d3(f_) : ''), i), `η = ${k1(b)} : ${k1(a + b)} = ${d3(f_)}`)],
      [`b) Womit musst du ${k1(b)} kW teilen, damit ${d2(r)} herauskommt? Probiere die Spalte direkt: ${eq(`${k1(b)} : ${k1(a)} = ${d3(r)}`)}. Das passt.`, zei(T(alt, (j) => (j === i ? d3(r) : ''), i), `η = ${k1(b)} : ${k1(a)} = ${d3(r)}`)],
      [`Geteilt wird bei η immer durch den Aufwand. Darum steht in der Spalte <b>die zugeführte Leistung P_1</b>. Korrigiere den Kopf der Tabelle.`, T(neu, (j) => (j === i ? d3(r) : ''), undefined, 1)],
      [`c) Jetzt die Zeile ${p.n[z]} 1/min mit richtiger Bedeutung: ${eq(`η = ${w('P_2')} : ${w('P_1')} = ${k1(p.b[z])} kW : ${k1(p.a[z])} kW = ${d3(ez)}`)}`, res(T(neu, (j) => (j === i || j === z ? d3(p.b[j] / p.a[j]) : ''), z), `η = ${k1(p.b[z])} kW : ${k1(p.a[z])} kW`, `η = ${d3(ez)}`)],
      [`d) Der Verlust ist, was zwischen P_1 und P_2 fehlt: ${eq(`P_V = ${k1(p.a[z])} kW − ${k1(p.b[z])} kW = ${k1(PV)} kW`)}`, res(ein('Turbine', `η = ${d3(ez)}`, `${k1(p.a[z])} kW`, `${k1(p.b[z])} kW`, `P_V = ${k1(PV)} kW`), `P_V = ${k1(p.a[z])} kW − ${k1(p.b[z])} kW`, `P_V = ${k1(PV)} kW`)],
      [`Kontrolle: Rechne η in allen Zeilen. Jeder Wert liegt unter 1. Der grösste ist ${d3(r)} bei ${p.n[i]} 1/min, genau wie im Datenblatt.`, T(neu, (j) => d3(p.b[j] / p.a[j]), i)],
    ]);
  },

  pw1: (p) => {
    const P1 = p.P2.map((x: number, i: number) => x + p.PV[i]), eta = p.P2.map((x: number, i: number) => x / P1[i]), b = max(eta);
    const T = (nz: number, ne: number, hl?: number, sp?: number) => () => tabelle('Getriebe auf dem Prüfstand', ['n_2 in 1/min', 'P_V in kW', 'P_2 in kW', 'P_1 in kW', 'η'], p.n.map((x: number, i: number) => [String(x), k1(p.PV[i]), k1(p.P2[i]), i < nz ? k1(P1[i]) : '', i < ne ? d3(eta[i]) : '']), { hl, sp, schrift: 19 });
    const zeile = (i: number) => `${k1(p.P2[i])} : ${k1(P1[i])} = ${d3(eta[i])}`;
    return E([
      [gegGes(`${w('P_2')} und P_V bei fünf Drehzahlen`, `${w('P_1')} und η pro Zeile, dazu die beste Drehzahl`), T(0, 0)],
      [`P_1 wurde nicht gemessen. Aber du weisst, wohin die Leistung geht: ein Teil zum Ausgang, ein Teil ins Öl als Wärme. Beides zusammen ging hinein.`, zei(ein('Getriebe', 'η = ?', 'P_1 = ?', 'P_2', 'P_V'), 'P_1 = P_2 + P_V')],
      [`Fang mit der ersten Zeile an: ${eq(`${w('P_1')} = ${k1(p.P2[0])} kW + ${k1(p.PV[0])} kW = ${k1(P1[0])} kW`)}. Dann ${eq(`η = ${zeile(0)}`)}`, zei(T(1, 1, 0), `P_1 = ${k1(p.P2[0])} + ${k1(p.PV[0])} = ${k1(P1[0])} kW`, `η = ${zeile(0)}`)],
      [`Fülle nun die Spalte P_1 für alle Zeilen. So machst du nur eine Art Rechnung aufs Mal. Das verhindert Fehler.`, T(5, 1, undefined, 3)],
      [`Dann η, immer Nutzen durch Aufwand: ${eq(zeile(1))}, ${eq(zeile(2))}`, T(5, 3, undefined, 4)],
      [`Weiter: ${eq(zeile(3))}, ${eq(zeile(4))}`, T(5, 5, undefined, 4)],
      [`Vergleiche die letzte Spalte. Der grösste Wert ist ${d3(eta[b])}. Das beste η liegt bei <b>${p.n[b]} 1/min</b>. P_V allein genügt nicht zum Vergleichen, P_2 zählt mit.`, res(T(5, 5, b), `bestes η = ${d3(eta[b])} bei ${p.n[b]} 1/min`)],
      [`Kontrolle: Alle η liegen unter 1. In der besten Zeile gehen ${k1(p.PV[b])} von ${k1(P1[b])} kW verloren. Das sind ${fmt((p.PV[b] / P1[b]) * 100, 1)} %. Mit ${fmt(eta[b] * 100, 1)} % Nutzen gibt das 100 %.`, () => balkenBild('Beste Zeile', [{ name: `P_1 = ${k1(P1[b])} kW`, teile: [{ v: p.P2[b], t: `P_2 = ${k1(p.P2[b])} kW`, art: 'nutz' }, { v: p.PV[b], t: `P_V = ${k1(p.PV[b])} kW`, art: 'verlust' }] }], P1[b] * 1.35)],
    ]);
  },

  pw2: (p) => {
    const z = p.z, a = p.P1[z], b = p.P2[z], r = b / a, PV = a - b, fl = p.f === 'kehr' ? a / b : p.f === 'verlust' ? PV / a : b / PV;
    const formel = { kehr: 'P_1 : P_2 statt P_2 : P_1', verlust: 'P_V : P_1 statt P_2 : P_1', pv: 'P_2 : P_V statt P_2 : P_1' }[p.f as 'kehr' | 'verlust' | 'pv'];
    const probe = { kehr: `${k1(a)} : ${k1(b)}`, verlust: `${k1(PV)} : ${k1(a)}`, pv: `${k1(b)} : ${k1(PV)}` }[p.f as 'kehr' | 'verlust' | 'pv'];
    const T = (gut: boolean, hl?: number, sp?: number) => () => tabelle('Prüfprotokoll Turbine', ['n in 1/min', 'P_1 in kW', 'P_2 in kW', 'η'], p.n.map((x: number, i: number) => [String(x), k1(p.P1[i]), k1(p.P2[i]), d3(i === z && !gut ? fl : p.P2[i] / p.P1[i])]), { hl, sp });
    const fx = (e: string, v?: string) => ein('Turbine', e, `${k1(a)} kW`, `${k1(b)} kW`, v), nb = z > 0 ? z - 1 : 1;
    return E([
      [gegGes('das Protokoll mit fünf Zeilen, eine Zeile ist falsch', 'a) die falsche Zeile, b) der Rechenfehler, c) η richtig, d) P_V'), T(false)],
      [`a) Lies nur die Spalte η von oben nach unten. η muss zwischen 0 und 1 liegen. Und benachbarte Zeilen sind sich ähnlich.`, T(false, undefined, 3)],
      [`Bei ${p.n[z]} 1/min steht ${d3(fl)}. ${fl > 1 ? 'Das ist über 1, also unmöglich.' : `In der Nachbarzeile steht ${d3(p.P2[nb] / p.P1[nb])}. Der Sprung passt nicht.`} Der Fehler ist in der Zeile <b>${p.n[z]} 1/min</b>.`, res(T(false, z), `Fehler bei ${p.n[z]} 1/min`)],
      [`b) Woher kommt ${d3(fl)}? Probiere mit den Werten der Zeile. Der Verlust ist ${k1(a)} − ${k1(b)} = ${k1(PV)} kW. Rechne ${eq(`${probe} = ${d3(fl)}`)}. Treffer.`, zei(fx('η = ?', `P_V = ${k1(PV)} kW`), `${probe} = ${d3(fl)}`)],
      [`Er hat also <b>${formel}</b> gerechnet. Ein Rundungsfehler wäre viel kleiner.`, zei(hebe(fx('η = ?', `P_V = ${k1(PV)} kW`), `${k1(a)} kW`, `${k1(b)} kW`), 'richtig: η = P_2 : P_1')],
      [`c) Nutzen durch Aufwand: ${eq(`η = ${k1(b)} kW : ${k1(a)} kW = ${d3(r)}`)}`, res(fx(`η = ${d3(r)}`), `η = ${k1(b)} kW : ${k1(a)} kW`, `η = ${d3(r)}`)],
      [`d) Was zwischen hinein und heraus fehlt, ist Wärme: ${eq(`P_V = ${k1(a)} kW − ${k1(b)} kW = ${k1(PV)} kW`)}`, res(fx(`η = ${d3(r)}`, `P_V = ${k1(PV)} kW`), `P_V = ${k1(a)} kW − ${k1(b)} kW`, `P_V = ${k1(PV)} kW`)],
      [`Kontrolle: Setze ${d3(r)} in die Tabelle ein. Jetzt passen alle Werte zueinander, und keiner ist über 1.`, T(true, z)],
    ]);
  },

  pw3: (p) => {
    const e = MOTOR[p.x], P1 = p.x / e, PV = P1 - p.x, b = () => pw('pw3').draw!(p), ab = () => pw('pw3').loesungsbild!(p), a = `P_2 = ${p.x} kW`;
    const best = () => pw('pw3').loesungsbild!({ x: 8 });
    return E([
      [gegGes(`Kennlinie, ${w(a)}`, `a) η, b) ${w('P_1')}, c) P_V, d) die günstigste Leistung`), b],
      [`Unten steht, was der Motor abgibt. Links steht η. Ein Punkt auf der Kurve gehört immer zu beiden Achsen.`, b],
      [`a) Starte unten bei ${p.x} kW. Geh senkrecht hoch bis zur Kurve. Dort gehst du waagrecht nach links: ${eq(`η = ${d2(e)}`)}`, res(ab, `η = ${d2(e)}`)],
      [`b) Der Motor nimmt mehr auf, als er abgibt. Aus η = P_2 : P_1 folgt ${eq(`${w('P_1')} = ${w('P_2')} : η`)}. Teilen durch ${d2(e)} macht die Zahl grösser.`, zei(stufe(ein('Motor', `η = ${d2(e)}`, 'P_1 = ?', a), 0, 1), 'P_1 = P_2 : η')],
      [`${eq(`${w('P_1')} = ${p.x} kW : ${d2(e)} = ${w(`${d2(P1)} kW`)}`)}`, res(ein('Motor', `η = ${d2(e)}`, `P_1 = ${d2(P1)} kW`, a), `P_1 = ${p.x} kW : ${d2(e)}`, `P_1 = ${d2(P1)} kW`)],
      [`c) ${eq(`P_V = ${d2(P1)} kW − ${p.x} kW = ${d2(PV)} kW`)}. Das wird Wärme.`, res(ein('Motor', `η = ${d2(e)}`, `P_1 = ${d2(P1)} kW`, a, `P_V = ${d2(PV)} kW`), `P_V = ${d2(P1)} kW − ${p.x} kW`, `P_V = ${d2(PV)} kW`)],
      [`d) Günstig heisst: grösstes η. Suche den höchsten Punkt der Kurve. Er liegt bei <b>8 kW</b> mit η = 0,9. Links davon frisst die Reibung zu viel. Rechts wird die Wicklung heiss.`, res(best, 'höchster Punkt: 8 kW, η = 0,9')],
      [`Kontrolle: ${d2(P1)} kW · ${d2(e)} = ${kon(R(P1, 2) * e, p.x, 'kW', 2)}. Das ist P_2. Dein η ist kleiner als 0,9, denn ${p.x} kW ist nicht der beste Punkt.`, ab],
    ]);
  },

  pw4: (p) => {
    const ea = TURBINE[p.a], eb = TURBINE[p.b], A = p.a * p.ta, Bb = p.b * p.tb, W2 = A + Bb, A1 = A / ea, B1 = Bb / eb, W1 = A1 + B1, eta = W2 / W1;
    const b = () => pw('pw4').draw!(p), ab1 = () => B.kennlinie({ titel: 'Kennlinie Wasserturbine', pts: [[0, 0], ...Object.entries(TURBINE).map(([x, y]) => [+x, y] as [number, number])], xmax: 100, dx: 20, ablesen: [p.a] }), ab2 = () => pw('pw4').loesungsbild!(p);
    const T = (n: number, sp?: number) => () => tabelle('Turbine über den Tag', ['Last', 'Zeit', 'η', 'W_2 in kWh', 'W_1 in kWh'], [
      [`${p.a} kW`, `${p.ta} h`, d2(ea), n > 0 ? fmt(A) : '', n > 1 ? k1(A1) : ''], [`${p.b} kW`, `${p.tb} h`, d2(eb), n > 0 ? fmt(Bb) : '', n > 1 ? k1(B1) : ''], ['Tag', `${p.ta + p.tb} h`, n > 2 ? d3(eta) : '?', n > 0 ? fmt(W2) : '', n > 1 ? k1(W1) : ''],
    ], { sp });
    const mitte = (ea + eb) / 2, mehr = A1 > B1 ? p.a : p.b;
    return E([
      [gegGes(`Kennlinie, ${p.ta} h mit ${w(`${p.a} kW`)} und ${p.tb} h mit ${w(`${p.b} kW`)}`, `a), b) η pro Last, c) ${w('W_2')}, d) ${w('W_1')}, e) mittleres η`), b],
      [`a) Erste Last: bei ${p.a} kW senkrecht hoch zur Kurve, dann waagrecht nach links. ${eq(`η = ${d2(ea)}`)}`, res(ab1, `η = ${d2(ea)} bei ${p.a} kW`)],
      [`b) Zweite Last genauso bei ${p.b} kW: ${eq(`η = ${d2(eb)}`)}. Jede Last hat ihr eigenes η. Darum rechnest du sie getrennt.`, res(ab2, `η = ${d2(eb)} bei ${p.b} kW`)],
      [`c) Arbeit ist Leistung mal Zeit: ${p.a} kW · ${p.ta} h = ${fmt(A)} kWh und ${p.b} kW · ${p.tb} h = ${fmt(Bb)} kWh. Zusammen ${eq(`${w('W_2')} = ${w(`${fmt(W2)} kWh`)}`)}`, zei(T(1, 3), `W_2 = ${fmt(A)} + ${fmt(Bb)} = ${fmt(W2)} kWh`)],
      [`d) Vom Wasser kommt mehr. Jede Zeile durch ihr eigenes η: ${fmt(A)} : ${d2(ea)} = ${k1(A1)} kWh und ${fmt(Bb)} : ${d2(eb)} = ${k1(B1)} kWh. Zusammen ${eq(`${w('W_1')} ${gl(R(A1, 1) + R(B1, 1), W1, 1)} ${w(`${k1(W1)} kWh`)}`)}`, zei(T(2, 4), `W_1 = ${k1(A1)} + ${k1(B1)} ${gl(R(A1, 1) + R(B1, 1), W1, 1)} ${k1(W1)} kWh`)],
      [`e) Über den ganzen Tag: alles heraus durch alles hinein. ${eq(`η = ${w('W_2')} : ${w('W_1')} = ${fmt(W2)} kWh : ${k1(W1)} kWh = ${d3(eta)}`)}`, res(T(3, 2), `η = ${fmt(W2)} kWh : ${k1(W1)} kWh`, `η = ${d3(eta)}`)],
      [`Kontrolle: ${d3(eta)} liegt zwischen ${d2(Math.min(ea, eb))} und ${d2(Math.max(ea, eb))}. Der einfache Mittelwert ${d3(mitte)} ${Math.abs(mitte - eta) < 0.02 ? 'liegt nur zufällig nahe' : 'ist falsch'}. Die Last ${mehr} kW braucht mehr Energie vom Wasser und zählt darum mehr.`, () => balkenBild('Zugeführte Arbeit', [{ name: `${p.a} kW mit η = ${d2(ea)}`, teile: [{ v: A1, t: `${k1(A1)} kWh`, art: 'zu' }] }, { name: `${p.b} kW mit η = ${d2(eb)}`, teile: [{ v: B1, t: `${k1(B1)} kWh`, art: 'zu' }] }], Math.max(A1, B1) * 1.35)],
    ]);
  },

  pw5: (p) => {
    const P1 = p.P2 + p.PV, eta = p.P2 / P1, Pn = p.P2 / p.soll, Pm = Pn - p.P2, a = `P_2 = ${k1(p.P2)} kW`, v = `P_V = ${k1(p.PV)} kW`, st = d2(p.soll);
    const b = (z: string, e = 'η = ?') => ein('Pumpe', e, z, a, v), neu = (z: string, vt: string) => ein('neue Pumpe', `η = ${st}`, z, a, vt);
    return E([
      [gegGes(`${w(a)}, ${v}, verlangt ist η = ${st}`, `a) Formel für η, b) η, c) grösster erlaubter Verlust P_V,max`), nurBis(b('P_1 = ?'), 'mass')],
      [`Skizziere den Leistungsfluss. Zwei Pfeile gehen aus der Pumpe: einer ins Wasser, einer in die Kühlung. Der Pfeil links ist nicht gemessen.`, hebe(b('P_1 = ?'), a, v)],
      [`a) Energie verschwindet nicht. Links geht so viel hinein, wie rechts und unten zusammen herauskommt: ${eq(`${w('P_1')} = ${w('P_2')} + P_V`)}. Setze das in η = P_2 : P_1 ein. Die Formel ist <b>η = P_2 : (P_2 + P_V)</b>.`, zei(b('P_2 + P_V'), 'P_1 = P_2 + P_V', 'η = P_2 : (P_2 + P_V)')],
      [`b) ${eq(`η = ${k1(p.P2)} kW : (${k1(p.P2)} kW + ${k1(p.PV)} kW) = ${k1(p.P2)} : ${k1(P1)} = ${d3(eta)}`)}`, res(b(`P_1 = ${k1(P1)} kW`, `η = ${d3(eta)}`), `η = ${k1(p.P2)} kW : ${k1(P1)} kW`, `η = ${d3(eta)}`)],
      [`c) Jetzt ist η fest und der Verlust gesucht. Zuerst die erlaubte Zufuhr: ${eq(`${w('P_1')} = ${w('P_2')} : η = ${k1(p.P2)} kW : ${st} = ${d2(Pn)} kW`)}`, zei(neu(`P_1 = ${d2(Pn)} kW`, 'P_V = ?'), `P_1 = ${k1(p.P2)} kW : ${st} = ${d2(Pn)} kW`)],
      [`Davon gehen ${k1(p.P2)} kW ins Wasser. Der Rest darf Wärme sein: ${eq(`P_V,max = ${d2(Pn)} kW − ${k1(p.P2)} kW = ${d2(Pm)} kW`)}`, res(neu(`P_1 = ${d2(Pn)} kW`, `P_V = ${d2(Pm)} kW`), `P_V,max = ${d2(Pn)} kW − ${k1(p.P2)} kW`, `P_V,max = ${d2(Pm)} kW`)],
      [`Kontrolle mit der Formel von a): ${k1(p.P2)} : (${k1(p.P2)} + ${d2(Pm)}) = ${kon(p.P2 / (p.P2 + R(Pm, 2)), p.soll, '', 3)}. Und: ${eta < p.soll ? 'Das neue η ist besser, also ist der erlaubte Verlust kleiner als vorher.' : 'Die alte Pumpe war schon so gut, darum ist der erlaubte Verlust nicht kleiner als vorher.'}`, neu(`P_1 = ${d2(Pn)} kW`, `P_V = ${d2(Pm)} kW`)],
    ]);
  },

  pw6: (p) => {
    const b = () => pw('pw6').draw!(p), z = `${k1(p.P0)} kW`, leer = (e: string, v: string) => ein('Motor', e, `P_1 = ${z}`, 'P_2 = 0', v);
    return E([
      [gegGes(`Leerlauf: ${w(`P_1 = ${z}`)}, ${w('P_2 = 0')}`, 'a) η, b) P_V, c) warum η im Punkt A so klein ist'), b],
      [`Im Leerlauf dreht die Welle, treibt aber nichts an. Rechts kommt also keine Leistung heraus. Links zeigt der Leistungsmesser trotzdem ${z}.`, hebe(leer('η = ?', 'P_V = ?'), 'P_2 = 0')],
      [`a) Nutzen durch Aufwand: ${eq(`η = 0 kW : ${z} = 0`)}. Ohne Nutzen ist <b>η = 0</b>, egal wie wenig der Motor braucht.`, res(leer('η = 0', 'P_V = ?'), `η = 0 kW : ${z} = 0`)],
      [`b) Wohin gehen die ${z}? Alles wird Wärme: ${eq(`P_V = ${w('P_1')} − ${w('P_2')} = ${z} − 0 = ${z}`)}`, res(leer('η = 0', `P_V = ${z}`), `P_V = ${z} − 0 kW`, `P_V = ${z}`)],
      [`c) Schau die Kurve an. A liegt weit links, bei kleiner Last. Lager, Lüfter und Magnetfeld brauchen auch dort ihre feste Leistung.`, hebe(b, 'A')],
      [`Ein Beispiel mit 0,5 kW Grundverlust: Bei 0,5 kW Nutzen ist die Hälfte weg. Bei 4,5 kW Nutzen ist es nur ein Zehntel.`, () => balkenBild('Gleicher Grundverlust, verschiedener Nutzen', [{ name: 'kleine Last: η = 0,5', teile: [{ v: 0.5, art: 'nutz' }, { v: 0.5, t: '0,5 kW Verlust', art: 'verlust' }] }, { name: 'grosse Last: η = 0,9', teile: [{ v: 4.5, t: '4,5 kW Nutzen', art: 'nutz' }, { v: 0.5, t: 'Verlust', art: 'verlust' }] }], 6.2)],
      [`Darum ist η in A klein, weil <b>die Grundverluste fast gleich bleiben, der Nutzen aber klein ist</b>. Die Verluste selbst sind in A nicht besonders gross. Am besten läuft der Motor bei B.`, hebe(b, 'A', 'B')],
    ]);
  },

  pw7: (p) => {
    const P2 = p.M.map((M: number, i: number) => (M * 2 * Math.PI * p.n[i]) / 60000), eta = P2.map((x: number, i: number) => x / p.P1[i]), b = max(eta), PV = p.P1[b] - P2[b], M = p.M[2], n = p.n[2];
    const pr = () => B.pruefstand({ P1: `P_1 = ${d2(p.P1[2])} kW`, M: `${M} N·m`, n: `n = ${n}` });
    const T = (n2: (i: number) => boolean, ne: (i: number) => boolean, hl?: number) => () => tabelle('Motorprüfstand', ['Punkt', 'n', 'M in N·m', 'P_2 in kW', 'P_1 in kW', 'η'], p.n.map((x: number, i: number) => [String(i + 1), String(x), String(p.M[i]), n2(i) ? d2(P2[i]) : '', d2(p.P1[i]), ne(i) ? d3(eta[i]) : '']), { hl, schrift: 19, breiten: [80, 90, 110, 110, 110, 100] });
    const nur3 = (i: number) => i === 2, nie = () => false, alle = () => true, andere = [0, 1, 3], SI = M * 2 * Math.PI * (n / 60);
    return E([
      [gegGes(`Drehzahl n, ${mo('Drehmoment M')} und ${w('P_1')} in vier Punkten`, `a) ${w('P_2')} und b) η in Punkt 3, c) bester Punkt, d) P_V dort`), T(nie, nie)],
      [`Der Leistungsmesser links zeigt, was der Motor aus dem Netz nimmt: ${w('P_1')}. Die Bremse rechts hält die Welle. Aus ${mo('M')} und n an der Welle bekommst du ${w('P_2')}.`, pr],
      [`a) Punkt 3. Drehzahl in 1/s: ${n} : 60 = ${d2(n / 60)} 1/s. ${eq(`${w('P_2')} = ${mo(`${M} N·m`)} · 2 · π · ${n} : 60 s = ${fmt(SI, 0)} W = ${w(`${d2(P2[2])} kW`)}`)}`, res(pr, `P_2 = ${M} N·m · 2 · π · ${n} : 60 s`, `P_2 = ${d2(P2[2])} kW`)],
      [`b) Nutzen durch Aufwand: ${eq(`η = ${d2(P2[2])} kW : ${d2(p.P1[2])} kW = ${d3(eta[2])}`)}`, res(T(nur3, nur3, 2), `η = ${d2(P2[2])} kW : ${d2(p.P1[2])} kW`, `η = ${d3(eta[2])}`)],
      [`c) Zum Vergleichen brauchst du η in allen Punkten. Mach zuerst P_2 fertig: ${andere.map((i) => `Punkt ${i + 1}: ${d2(P2[i])} kW`).join(', ')}.`, T(alle, nur3)],
      [`Dann jede Zeile P_2 : P_1. Es gibt ${andere.map((i) => `${d3(eta[i])} (Punkt ${i + 1})`).join(', ')}. Am grössten ist ${d3(eta[b])}. Das ist <b>Punkt ${b + 1}</b>.`, res(T(alle, alle, b), `bestes η = ${d3(eta[b])} in Punkt ${b + 1}`)],
      [`d) In Punkt ${b + 1} wird der Unterschied zu Wärme: ${eq(`P_V = ${d2(p.P1[b])} kW − ${d2(P2[b])} kW ${gl(R(p.P1[b], 2) - R(P2[b], 2), PV, 2)} ${d2(PV)} kW`)}`, res(ein('Motor', `η = ${d3(eta[b])}`, `${d2(p.P1[b])} kW`, `${d2(P2[b])} kW`, `P_V = ${d2(PV)} kW`), `P_V = ${d2(p.P1[b])} kW − ${d2(P2[b])} kW`, `P_V = ${d2(PV)} kW`)],
      [`Kontrolle von a) mit der Tabellenbuch-Formel: P_2 = M · n : 9550 = ${M} · ${n} : 9550 = ${kon((M * n) / 9550, P2[2], 'kW', 2)}.`, tausche(pr, [`P_1 = ${d2(p.P1[2])} kW`, `P_1 = ${d2(p.P1[2])} kW, P_2 = ${d2(P2[2])} kW`])],
    ]);
  },
};
