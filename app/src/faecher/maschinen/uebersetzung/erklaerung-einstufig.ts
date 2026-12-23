// Bild-Erklärung Übersetzung: ein Radpaar (Karte «einstufig») und Drehsinn mit Zwischenrad (Karte «drehsinn»).
import type { SchrittMap } from '../../../core/erklaerung';
import { C } from '../../../core/draw/svg';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { AUFGABEN } from './aufgaben';
import * as B from './bilder';
import { balken, eingriff, gl, radHell, radien, rpm, sektor, wort, zeig } from './erklaerung-bilder';

const PI = Math.PI;
const N1 = v('n_1'), N2 = v('n_2');
const sinn = (cw: boolean) => (cw ? 'im Uhrzeigersinn' : 'gegen den Uhrzeigersinn');

export const EINSTUFIG: SchrittMap = {
  u1: (p) => {
    const i = p.z2 / p.z1, n2 = p.n1 / i, b = (u: string, frage = false): Bild => () => B.reihe({ zs: [p.z1, p.z2], cw: true, unten: [rpm(p.n1), u], frage: frage ? [1] : [] });
    return E([
      [gegGes(`z_1 = ${p.z1}, z_2 = ${p.z2}, ${v('n_1 = ' + rpm(p.n1))}`, `Übersetzung i und Drehzahl ${N2}`), b('n_2 = ?', true)],
      [`Beobachte <b>eine</b> Umdrehung des Ritzels. Seine ${p.z1} Zähne schieben am grossen Rad auch genau ${p.z1} Zähne weiter. Das grosse Rad hat aber ${p.z2}. Es dreht darum nur um den gelben Teil.`, sektor(b('n_2 = ?'), { i: 0, grad: 360, cw: true }, { i: 1, grad: 360 / i, cw: false })],
      [`a) i sagt, wie viele Umdrehungen das Ritzel für eine Umdrehung des Rades braucht: ${eq(`i = ${p.z2} : ${p.z1} = <b>${fmt(i)}</b>`)}`, mitZeilen(b('n_2 = ?'), [`i = ${p.z2} : ${p.z1} = ${fmt(i)}`], { resultat: true })],
      [`b) Durch i teilen heisst: mal z_1 und durch z_2. So rechnest du mit ganzen Zahlen und nicht mit dem gerundeten i. ${eq(`${N2} = ${rpm(p.n1)} · ${p.z1} : ${p.z2} = ${v(rpm(n2))}`)}`, mitZeilen(b(`n_2 = ${rpm(n2)}`), [`n_2 = ${fmt(p.n1)} · ${p.z1} : ${p.z2} = ${rpm(n2)}`], { resultat: true })],
      [`Kontrolle: Pro Minute laufen am Ritzel ${fmt(p.n1)} · ${p.z1} = ${fmt(p.n1 * p.z1)} Zähne durch den Eingriff. Am Rad sind es ${fmt(n2)} · ${p.z2} ${gl(zeig(n2) * p.z2, p.n1 * p.z1)} ${fmt(zeig(n2) * p.z2)}. Das passt zusammen (kleine Abweichung = Rundung).`, eingriff(b(`n_2 = ${rpm(n2)}`), 0, true, 'Zähne')],
    ]);
  },

  u23: (p) => {
    const i = p.z2 / p.z1, n2 = p.n1 / i, b = (u: string, frage = false): Bild => () => B.reihe({ zs: [p.z1, p.z2], cw: true, unten: [rpm(p.n1), u], frage: frage ? [1] : [] });
    return E([
      [gegGes(`${v('n_1 = ' + rpm(p.n1))}, z_1 = ${p.z1}, z_2 = ${p.z2}`, `i und ${N2}`), b('n_2 = ?', true)],
      ['Ordne zuerst die Zahlen: Index 1 gehört zum treibenden Rad, Index 2 zum getriebenen. Das kleine Rad treibt hier das grosse. Du erwartest also i > 1 und eine kleinere Drehzahl.', radHell(b('n_2 = ?'), 0)],
      [`a) Getrieben durch treibend: ${eq(`i = z_2 : z_1 = ${p.z2} : ${p.z1} = <b>${fmt(i)}</b>`)}. i hat keine Einheit, Zähne durch Zähne kürzt sich.`, mitZeilen(b('n_2 = ?'), [`i = ${p.z2} : ${p.z1} = ${fmt(i)}`], { resultat: true })],
      [`Umstellen: Aus ${eq(`i = ${N1} : ${N2}`)} wird ${eq(`${N2} = ${N1} : i`)}. ${N2} und i haben die Plätze getauscht.`, radHell(b('n_2 = n_1 : i'), 1)],
      [`b) Einsetzen, mit dem Bruch statt mit dem gerundeten i: ${eq(`${N2} = ${rpm(p.n1)} · ${p.z1} : ${p.z2} = ${v(rpm(n2))}`)}`, mitZeilen(b(`n_2 = ${rpm(n2)}`), [`n_2 = ${fmt(p.n1)} · ${p.z1} : ${p.z2} = ${rpm(n2)}`], { resultat: true })],
      [`Kontrolle rückwärts: ${eq(`${N1} : ${N2} = ${fmt(p.n1)} : ${fmt(n2)} ${gl(p.n1 / zeig(n2), i)} ${fmt(i)}`)}. Das ist wieder i. Und ${fmt(n2)} ist kleiner als ${fmt(p.n1)}, wie erwartet.`, balken('Drehzahlen vergleichen', [['Rad 1 (Motor)', p.n1, rpm(p.n1), C.V], ['Rad 2', n2, rpm(n2), C.V]])],
    ]);
  },

  u2: (p) => {
    const z2 = p.z1 * p.i, b = (o: string): Bild => () => B.reihe({ zs: [p.z1, z2], cw: false, oben: [`z_1 = ${p.z1}`, o], unten: [rpm(p.n1), rpm(p.n2)] });
    return E([
      [gegGes(`${v('n_1 = ' + rpm(p.n1))}, ${v('n_2 = ' + rpm(p.n2))}, z_1 = ${p.z1}`, 'Zähnezahl z_2'), b('z_2 = ?')],
      ['Hier ist es umgekehrt: Beide Drehzahlen sind bekannt, ein Rad fehlt. Vergleiche zuerst die Drehzahlen. Die Arbeitswelle soll langsamer drehen, also braucht sie das grössere Rad.', balken('Drehzahlen vergleichen', [['Motor', p.n1, rpm(p.n1), C.V], ['Arbeitswelle', p.n2, rpm(p.n2), C.V]])],
      [`Die Übersetzung steckt schon in den Drehzahlen: ${eq(`i = ${N1} : ${N2} = ${fmt(p.n1)} : ${fmt(p.n2)} ${gl(p.n1 / zeig(p.n2), p.i, 3)} ${fmt(p.i)}`)}`, mitZeilen(b('z_2 = ?'), [`i = ${fmt(p.n1)} : ${fmt(p.n2)} ${gl(p.n1 / zeig(p.n2), p.i, 3)} ${fmt(p.i)}`], { resultat: true })],
      [`Dasselbe i gilt für die Zähne: i = z_2 : z_1. Auf beiden Seiten mal z_1 gibt ${eq('z_2 = i · z_1')}. Das gesuchte Rad ist gelb.`, radHell(b('z_2 = i · z_1'), 1)],
      [`Einsetzen: ${eq(`z_2 = ${fmt(p.i)} · ${p.z1} = <b>${fmt(z2)}</b>`)} Zähne. Eine Zähnezahl muss immer ganz sein.`, mitZeilen(b(`z_2 = ${fmt(z2)}`), [`z_2 = ${fmt(p.i)} · ${p.z1} = ${fmt(z2)}`], { resultat: true })],
      [`Kontrolle mit den Zähnen pro Minute: ${fmt(p.n1)} · ${p.z1} = ${fmt(p.n1 * p.z1)}. Am Rad ${fmt(p.n2)} · ${fmt(z2)} ${gl(zeig(p.n2) * z2, p.n1 * p.z1)} ${fmt(zeig(p.n2) * z2)}. Beide Räder passen zusammen.`, eingriff(b(`z_2 = ${fmt(z2)}`), 0, false, 'Zähne')],
    ]);
  },

  u3: (p) => {
    const d1 = p.m * p.z1, d2 = p.m * p.z2, vv = (PI * d1 * p.n1) / 1000, n2 = (p.n1 * p.z1) / p.z2, v2 = (PI * d2 * zeig(n2)) / 60000;
    const b = (o1 = `z_1 = ${p.z1}`, u2 = '', o2 = `z_2 = ${p.z2}`): Bild => () => B.reihe({ zs: [p.z1, p.z2], cw: true, oben: [o1, o2], unten: [rpm(p.n1), u2] });
    return E([
      [gegGes(`${l('m = ' + fmt(p.m) + ' mm')}, z_1 = ${p.z1}, z_2 = ${p.z2}, ${v('n_1 = ' + rpm(p.n1))}`, `${v('v')} am Teilkreis in m/s und ${N2}`), b()],
      ['Die Teilkreise rollen aufeinander ab, ohne zu rutschen. Am Berührpunkt haben beide Räder darum dieselbe Geschwindigkeit v. Du darfst sie an dem Rad rechnen, von dem du n kennst: Rad 1.', eingriff(b(), 0, true)],
      [`Zuerst der Teilkreis von Rad 1: ${eq(`${l('d_1')} = m · z_1 = ${fmt(p.m)} mm · ${p.z1} = ${l(fmt(d1) + ' mm')}`)} = ${fmt(d1 / 1000, 4)} m. In Metern, weil v in m/s gefragt ist.`, mitZeilen(radHell(b(`d_1 = ${fmt(d1)} mm`), 0), [`d_1 = ${fmt(p.m)} mm · ${p.z1} = ${fmt(d1)} mm`], { resultat: true })],
      [`Pro Umdrehung legt ein Zahn den Umfang π · d_1 zurück, pro Minute ${fmt(p.n1)} davon: ${eq(`π · ${fmt(d1 / 1000, 4)} m · ${rpm(p.n1)} = ${fmt(vv)} m/min`)}`, mitZeilen(eingriff(b(`d_1 = ${fmt(d1)} mm`), 0, true), [`π · ${fmt(d1 / 1000, 4)} m · ${rpm(p.n1)} = ${fmt(vv)} m/min`])],
      [`a) Eine Minute hat 60 Sekunden, also durch 60: ${eq(`${v('v')} = ${fmt(vv)} m/min : 60 = ${v(fmt(vv / 60) + ' m/s')}`)}`, mitZeilen(eingriff(b(`d_1 = ${fmt(d1)} mm`), 0, true), [`v = ${fmt(vv)} : 60 = ${fmt(vv / 60)} m/s`], { resultat: true })],
      [`b) Die Drehzahl ist nicht gleich: ${eq(`${N2} = ${N1} · z_1 : z_2 = ${fmt(p.n1)} · ${p.z1} : ${p.z2} = ${v(rpm(n2))}`)}`, mitZeilen(b(`d_1 = ${fmt(d1)} mm`, `n_2 = ${rpm(n2)}`), [`n_2 = ${fmt(p.n1)} · ${p.z1} : ${p.z2} = ${rpm(n2)}`], { resultat: true })],
      [`Kontrolle am anderen Rad: d_2 = ${fmt(p.m)} · ${p.z2} = ${fmt(d2)} mm. ${eq(`π · ${fmt(d2 / 1000, 4)} m · ${rpm(n2)} : 60 = ${v(fmt(v2) + ' m/s')}`)}. Rad 2 ist grösser, dreht aber langsamer. v bleibt gleich (bis auf die Rundung).`, eingriff(b(`d_1 = ${fmt(d1)} mm`, rpm(n2), `d_2 = ${fmt(d2)} mm`), 0, true)],
    ]);
  },

  u4: (p) => {
    const b = (z: number): Bild => () => B.reihe({ zs: [z, p.z2], cw: true, oben: [`z_1 = ${z}`, `z_2 = ${p.z2}`] }), g = (z: number) => (360 * z) / p.z2, G = (k: number) => { const x = p.z2 / p.z1 / k; return `${Math.abs(x * 100 - Math.round(x * 100)) < 1e-6 ? '=' : '≈'} ${fmt(x)}`; };
    return E([
      [`Der Motor dreht gleich schnell, das Rad bleibt. Nur das Ritzel wird grösser: ${p.z1} → ${2 * p.z1} Zähne. Überlege: Was schiebt das Ritzel bei <b>einer</b> Umdrehung weiter?`, b(p.z1)],
      [`Vorher: Eine Umdrehung schiebt ${p.z1} Zähne durch. Das grosse Rad dreht um den gelben Teil.`, sektor(b(p.z1), { i: 0, grad: 360, cw: true }, { i: 1, grad: g(p.z1), cw: false })],
      [`Nachher: Eine Umdrehung schiebt ${2 * p.z1} Zähne durch. Der gelbe Teil am grossen Rad ist doppelt so gross.`, sektor(b(2 * p.z1), { i: 0, grad: 360, cw: true }, { i: 1, grad: g(2 * p.z1), cw: false })],
      [`Der Motor macht gleich viele Umdrehungen pro Minute. Darum gilt: ${wort(AUFGABEN, 'u4', p)}. In der Formel ${eq(`${N2} = ${N1} · z_1 : z_2`)} steht z_1 oben, doppeltes z_1 gibt doppeltes ${N2}.`, balken('Drehzahl am grossen Rad', [[`mit z_1 = ${p.z1}`, 1, '1 ×', C.V], [`mit z_1 = ${2 * p.z1}`, 2, '2 ×', C.V]])],
      [`Vorsicht bei «halb so gross»: Halbiert wird die <b>Übersetzung</b>, nicht die Drehzahl. Vorher i = ${p.z2} : ${p.z1} ${G(1)}, nachher i = ${p.z2} : ${2 * p.z1} ${G(2)}. Kleineres i heisst schnelleres Rad.`, mitZeilen(b(2 * p.z1), [`vorher  i = ${p.z2} : ${p.z1} ${G(1)}`, `nachher  i = ${p.z2} : ${2 * p.z1} ${G(2)}`])],
    ]);
  },

  u5: (p) => {
    const i = p.z2 / p.z1, b: Bild = () => B.reihe({ zs: [p.z1, p.z2], cw: false, oben: [`z_1 = ${p.z1} (treibt)`, `z_2 = ${p.z2}`] });
    return E([
      ['Schau zuerst, <b>welches</b> Rad treibt. Meistens ist es das kleine. Prüfe es im Bild, bevor du antwortest.', b],
      [`Hier treibt das grosse Rad mit ${p.z1} Zähnen. Eine Umdrehung schiebt ${p.z1} Zähne durch. Das kleine Rad hat nur ${p.z2} und muss sich darum mehr als einmal drehen.`, radHell(b, 0)],
      [`Das heisst ins Schnelle. Du siehst es auch an der Zahl: ${eq(`i = ${p.z2} : ${p.z1} ≈ ${fmt(i)}`)} ist kleiner als 1. ${N2} wird also grösser als ${N1}.`, balken('Drehzahl', [['Antrieb', 1, 'n_1', C.V], ['Abtrieb', 1 / i, `n_2 ≈ ${fmt(1 / i)} · n_1`, C.V]])],
      [`Das Drehmoment macht das Gegenteil: ${eq(`${m('M_2')} = ${m('M_1')} · i`)} (ohne Verluste). Mal eine Zahl unter 1 gibt weniger. Richtig ist: ${wort(AUFGABEN, 'u5', p)}.`, balken('Drehmoment', [['Antrieb', 1, 'M_1', C.M], ['Abtrieb', i, `M_2 ≈ ${fmt(i)} · M_1`, C.M]])],
      ['Beides grösser geht nie. Mehr Drehzahl <b>und</b> mehr Drehmoment hiesse mehr Leistung am Abtrieb als am Motor. Zahnräder können Leistung nur weitergeben.', balken('Leistung', [['Antrieb', 1, 'P_1', C.V], ['Abtrieb', 1, 'P_2 = P_1', C.V]])],
    ]);
  },

  u6: (p) => {
    const z2 = p.z1 * p.k, n2 = p.n1 / p.k, b = (u: string, frage = false): Bild => () => B.reihe({ zs: [p.z1, z2], cw: true, unten: [rpm(p.n1), u], frage: frage ? [1] : [] });
    return E([
      ['Kopfrechnen geht hier, weil die Zähnezahlen glatt aufgehen. Frage dich nur: Wie oft passt das kleine Rad ins grosse?', b('n_2 ≈ ?', true)],
      [`Zähle in Schritten von ${p.z1}: ${Array.from({ length: p.k }, (_, i) => p.z1 * (i + 1)).join(', ')}. Das sind ${p.k} Schritte. Das Ritzel dreht ${p.k}-mal, bis das Rad einmal herum ist.`, sektor(b('n_2 ≈ ?'), { i: 0, grad: 360, cw: true }, { i: 1, grad: 360 / p.k, cw: false, n: p.k })],
      [`Also teilst du die Drehzahl durch ${p.k}: ${eq(`${fmt(p.n1)} : ${p.k} = ${v(rpm(n2))}`)}. Die Antwort ist ${wort(AUFGABEN, 'u6', p)}.`, mitZeilen(b(rpm(n2)), [`n_2 = ${fmt(p.n1)} : ${p.k} = ${rpm(n2)}`], { resultat: true })],
      [`Die Antwort ${fmt(p.n1 * p.k)} /min kommt vom Malnehmen. Sie kann nicht stimmen: Das grosse Rad dreht immer langsamer als das kleine.`, balken('Drehzahlen vergleichen', [['Ritzel', p.n1, rpm(p.n1), C.V], ['grosses Rad', n2, rpm(n2), C.V]])],
    ]);
  },

  u7: (p) => {
    const a = fmt(p.a, 3), sum = p.z1 + p.z2, r1 = (p.mm * p.z1) / 2, r2 = (p.mm * p.z2) / 2;
    const b = (x: string, y: string): Bild => () => B.reihe({ zs: [p.z1, p.z2], cw: true, oben: [x, y], nurErster: true }), q = b('z_1 = ?', 'z_2 = ?');
    return E([
      [gegGes(`${l('a = ' + a + ' mm')}, ${l('m = ' + fmt(p.mm) + ' mm')}, i = ${fmt(p.i)}`, 'z_1 und z_2'), q],
      ['Der Achsabstand geht von Mitte zu Mitte. Er besteht aus <b>zwei Radien</b>, nicht aus zwei Durchmessern. Darum steht in der Formel «: 2».', radien(q)],
      [`Zwei Zähnezahlen fehlen. Bestimme zuerst die Summe: beide Seiten mal 2 und durch m. ${eq(`z_1 + z_2 = 2 · ${a} mm : ${fmt(p.mm)} mm = ${sum}`)}`, mitZeilen(radien(q), [`z_1 + z_2 = 2 · ${a} : ${fmt(p.mm)} = ${sum}`], { resultat: true })],
      [`Jetzt verteilst du ${sum} Zähne. Rad 2 hat ${fmt(p.i)}-mal so viele wie Rad 1. Zusammen sind das 1 + ${fmt(p.i)} = ${fmt(1 + p.i)} Teile, jeder so gross wie z_1.`, balken('Zähne verteilen', [['z_1', 1, '1 Teil', C.L], ['z_2', p.i, `${fmt(p.i)} Teile`, C.L]])],
      [`a) Ein Teil ist ${eq(`z_1 = ${sum} : ${fmt(1 + p.i)} = <b>${p.z1}</b>`)}`, mitZeilen(radHell(b(`z_1 = ${p.z1}`, 'z_2 = ?'), 0), [`z_1 = ${sum} : ${fmt(1 + p.i)} = ${p.z1}`], { resultat: true })],
      [`b) ${eq(`z_2 = i · z_1 = ${fmt(p.i)} · ${p.z1} = <b>${p.z2}</b>`)}`, mitZeilen(radHell(b(`z_1 = ${p.z1}`, `z_2 = ${p.z2}`), 1), [`z_2 = ${fmt(p.i)} · ${p.z1} = ${p.z2}`], { resultat: true })],
      [`Kontrolle mit den Radien: ${eq(`r_1 = ${fmt(p.mm)} · ${p.z1} : 2 = ${fmt(r1, 3)} mm`)}, ${eq(`r_2 = ${fmt(p.mm)} · ${p.z2} : 2 = ${fmt(r2, 3)} mm`)}. Zusammen ${a} mm, genau der Achsabstand.`, radien(b(`z_1 = ${p.z1}`, `z_2 = ${p.z2}`), fmt(r1, 3), fmt(r2, 3))],
    ]);
  },

  u26: (p) => {
    const f2 = p.n1 * p.k, r = p.n1 / p.k, b = (u: string, frage = false): Bild => () => B.reihe({ zs: [p.z1, p.z2], cw: true, oben: [`z_1 = ${p.z1}`, `z_2 = ${fmt(p.z2)}`], unten: [rpm(p.n1), u], frage: frage ? [1] : [] });
    return E([
      [gegGes(`z_1 = ${p.z1}, z_2 = ${fmt(p.z2)}, ${v('n_1 = ' + rpm(p.n1))}, abgeschrieben ${v('n_2 = ' + rpm(f2))}`, `Fehler und richtiges ${N2}`), b('n_2 = ?', true)],
      ['Prüfe zuerst ohne zu rechnen: Welches Rad ist grösser? Das grössere Rad dreht immer langsamer.', radHell(b('n_2 = ?'), 1)],
      [`Jetzt die Tafel: Das grosse Rad soll mit ${rpm(f2)} drehen, das kleine mit ${rpm(p.n1)}. Das ist verkehrt herum.`, balken('So steht es an der Tafel', [[`z_1 = ${p.z1} (klein)`, p.n1, rpm(p.n1), C.V], [`z_2 = ${fmt(p.z2)} (gross)`, f2, rpm(f2), '#c0392b']])],
      [`Auch die Kontrolle zeigt es: ${eq(`z_2 : z_1 = ${fmt(p.k)}`)}, aber ${eq(`${N1} : ${N2} = ${fmt(p.n1)} : ${fmt(f2)} ${gl(p.n1 / f2, 1 / p.k, 2)} ${fmt(1 / p.k, 2)}`)}. a) Richtig ist: ${wort(AUFGABEN, 'u26', p)}.`, mitZeilen(b('n_2 falsch'), [`z_2 : z_1 = ${fmt(p.z2)} : ${p.z1} = ${fmt(p.k)}`, `n_1 : n_2 = ${fmt(p.n1)} : ${fmt(f2)} = ${fmt(1 / p.k, 2)}`])],
      [`b) Es wurde mal ${fmt(p.k)} statt durch ${fmt(p.k)} gerechnet. Richtig: ${eq(`${N2} = ${rpm(p.n1)} : ${fmt(p.k)} = ${v(rpm(r))}`)}`, mitZeilen(b(rpm(r)), [`n_2 = ${fmt(p.n1)} : ${fmt(p.k)} = ${rpm(r)}`], { resultat: true })],
      [`Kontrolle wie im Unterricht: ${eq(`${N1} : ${N2} = ${fmt(p.n1)} : ${fmt(r)} ${gl(p.n1 / zeig(r), p.k, 3)} ${fmt(p.k)}`)} und z_2 : z_1 = ${fmt(p.k)}. Beide Verhältnisse sind gleich. Die Zähnezahlen waren also richtig.`, balken('Jetzt stimmt es', [[`z_1 = ${p.z1} (klein)`, p.n1, rpm(p.n1), C.V], [`z_2 = ${fmt(p.z2)} (gross)`, r, rpm(r), C.V]])],
    ]);
  },

  u28: (p) => {
    const d1 = p.mm * p.z1, d2 = p.mm * p.z2, n2 = p.n1 / p.i, a = (d1 + d2) / 2, vv = (PI * d1 * p.n1) / 60000, v2 = (PI * d2 * zeig(n2)) / 60000, M = fmt(p.mm);
    const b = (u = 'n_2 = ?', o1 = `z_1 = ${p.z1}`, o2 = `z_2 = ${p.z2}`): Bild => () => B.reihe({ zs: [p.z1, p.z2], cw: true, oben: [o1, o2], unten: [rpm(p.n1), u] }), w = `n_2 = ${rpm(n2)}`;
    return E([
      [gegGes(`${v('n_1 = ' + rpm(p.n1))}, z_1 = ${p.z1}, z_2 = ${p.z2}, ${l('m = ' + M + ' mm')}`, `i, ${N2}, d_1, d_2, d_a1, d_a2, a und ${v('v')}`), b()],
      [`a) Zähne vergleichen: ${eq(`i = ${p.z2} : ${p.z1} = <b>${fmt(p.i)}</b>`)}. Das Rad ist grösser, es geht ins Langsame.`, mitZeilen(b(), [`i = ${p.z2} : ${p.z1} = ${fmt(p.i)}`], { resultat: true })],
      [`b) Ins Langsame, also teilen: ${eq(`${N2} = ${rpm(p.n1)} : ${fmt(p.i)} = ${v(rpm(n2))}`)}`, mitZeilen(b(w), [`n_2 = ${fmt(p.n1)} : ${fmt(p.i)} = ${rpm(n2)}`], { resultat: true })],
      [`c) d) Jeder Zahn braucht am Durchmesser ein Stück m: ${eq(`${l('d_1')} = ${M} · ${p.z1} = ${l(fmt(d1, 3) + ' mm')}`)}, ${eq(`${l('d_2')} = ${M} · ${p.z2} = ${l(fmt(d2, 3) + ' mm')}`)}. Das sind die Teilkreise (gestrichelt im Bild).`, mitZeilen(b(w, `d_1 = ${fmt(d1, 3)} mm`, `d_2 = ${fmt(d2, 3)} mm`), [`d_1 = ${M} · ${p.z1} = ${fmt(d1, 3)} mm`, `d_2 = ${M} · ${p.z2} = ${fmt(d2, 3)} mm`])],
      [`e) f) Der Zahnkopf steht um m über den Teilkreis, oben <b>und</b> unten. Darum + 2 · m = ${fmt(2 * p.mm)} mm: ${eq(`${l('d_a1')} = ${fmt(d1, 3)} + ${fmt(2 * p.mm)} = ${l(fmt(d1 + 2 * p.mm, 3) + ' mm')}`)}, ${eq(`${l('d_a2')} = ${fmt(d2, 3)} + ${fmt(2 * p.mm)} = ${l(fmt(d2 + 2 * p.mm, 3) + ' mm')}`)}`, mitZeilen(radHell(b(w, `d_1 = ${fmt(d1, 3)} mm`, `d_2 = ${fmt(d2, 3)} mm`), 0, 1), [`d_a1 = ${fmt(d1, 3)} + ${fmt(2 * p.mm)} = ${fmt(d1 + 2 * p.mm, 3)} mm`, `d_a2 = ${fmt(d2, 3)} + ${fmt(2 * p.mm)} = ${fmt(d2 + 2 * p.mm, 3)} mm`])],
      [`g) Von Mitte zu Mitte liegen zwei Radien, also die halbe Summe der Teilkreise: ${eq(`${l('a')} = (${fmt(d1, 3)} + ${fmt(d2, 3)}) mm : 2 = ${l(fmt(a, 3) + ' mm')}`)}. Die Kopfkreise zählen hier nicht.`, mitZeilen(radien(b(w)), [`a = (${fmt(d1, 3)} + ${fmt(d2, 3)}) : 2 = ${fmt(a, 3)} mm`], { resultat: true })],
      [`h) v am Teilkreis, d in m und n pro Sekunde: ${eq(`${v('v')} = π · ${fmt(d1 / 1000, 4)} m · ${fmt(p.n1)} : 60 s = ${v(fmt(vv) + ' m/s')}`)}`, mitZeilen(eingriff(b(w), 0, true), [`v = π · ${fmt(d1 / 1000, 4)} · ${fmt(p.n1)} : 60 = ${fmt(vv)} m/s`], { resultat: true })],
      [`Kontrolle am anderen Rad: ${eq(`π · ${fmt(d2 / 1000, 4)} m · ${fmt(n2)} : 60 s = ${v(fmt(v2) + ' m/s')}`)}. Beide Räder haben am Eingriff dasselbe v. Damit sind ${N2}, d_1, d_2 und v auf einmal geprüft.`, eingriff(b(w, `d_1 = ${fmt(d1, 3)} mm`, `d_2 = ${fmt(d2, 3)} mm`), 0, true)],
    ]);
  },

  u42: (p) => {
    const z1 = Math.round(p.z2 / p.i), n2 = p.n1 / p.i, i = fmt(p.i, 3), sch = p.i < 1, bz = (a: string, u: string): Bild => () => B.reihe({ zs: [z1, p.z2], cw: true, oben: [a, `z_2 = ${p.z2}`], unten: [`n_1 = ${p.n1}/min`, u] });
    const b = bz('z_1 = ?', 'n_2 = ?');
    return E([
      [gegGes(`i = ${i}, ${v('n_1 = ' + rpm(p.n1))}, z_2 = ${p.z2}`, `${N2} und z_1`), b],
      [`Schau zuerst auf i. ${i} ist ${sch ? 'kleiner' : 'grösser'} als 1. Es geht ins ${sch ? 'Schnelle' : 'Langsame'}. Du erwartest: ${N2} ist ${sch ? 'grösser' : 'kleiner'} als ${N1}, und das treibende Rad ist das ${sch ? 'grössere' : 'kleinere'}.`, radHell(b, 0)],
      [`In i stecken zwei Verhältnisse. Die «1» steht einmal oben und einmal unten: ${eq(`i = ${N1} : ${N2} = z_2 : z_1`)}. In beiden steht das Gesuchte unten. Also tauschst du es mit i.`, mitZeilen(b, ['n_2 = n_1 : i', 'z_1 = z_2 : i'])],
      [`a) ${eq(`${N2} = ${fmt(p.n1)} : ${i} = ${v(rpm(n2))}`)}. ${sch ? 'Teilen durch eine Zahl unter 1 macht grösser.' : 'Teilen durch eine Zahl über 1 macht kleiner.'}`, mitZeilen(bz('z_1 = ?', `n_2 = ${rpm(n2)}`), [`n_2 = ${fmt(p.n1)} : ${i} ${gl(p.n1 / zeig(p.i, 3), n2)} ${rpm(n2)}`], { resultat: true })],
      [`b) ${eq(`z_1 = ${p.z2} : ${i} ${gl(p.z2 / zeig(p.i, 3), z1, 2)} <b>${z1}</b>`)} Zähne.`, mitZeilen(bz(`z_1 = ${z1}`, `n_2 = ${rpm(n2)}`), [`z_1 = ${p.z2} : ${i} ${gl(p.z2 / zeig(p.i, 3), z1, 2)} ${z1}`], { resultat: true })],
      [`Kontrolle mit der Antriebsformel: ${eq(`${N1} · z_1 = ${p.n1} · ${z1} = ${fmt(p.n1 * z1)}`)} und ${eq(`${N2} · z_2 = ${fmt(n2)} · ${p.z2} ${gl(zeig(n2) * p.z2, p.n1 * z1)} ${fmt(zeig(n2) * p.z2)}`)}. Das sind die Zähne pro Minute am Eingriff.`, eingriff(bz(`z_1 = ${z1}`, `n_2 = ${rpm(n2)}`), 0, true, 'Zähne')],
    ]);
  },
};

export const DREHSINN: SchrittMap = {
  u8: (p) => {
    const b = (f: boolean): Bild => () => B.reihe({ zs: [p.z1, p.z2], cw: p.cw, frage: f ? [1] : [] }), wo = p.cw ? 'unten' : 'oben';
    return E([
      ['Schau nur auf die Stelle, wo die Zähne ineinandergreifen. Verfolge dort einen Zahn von Rad 1.', b(true)],
      [`Rad 1 dreht ${sinn(p.cw)}. Auf seiner rechten Seite laufen die Zähne darum nach ${wo}.`, eingriff(b(true), 0, p.cw)],
      [`Der Zahn von Rad 1 drückt den Zahn von Rad 2 mit. Auch Rad 2 bewegt sich hier nach ${wo}. Für Rad 2 ist das aber die <b>linke</b> Seite.`, radHell(eingriff(b(true), 0, p.cw), 1)],
      [`Läuft die linke Seite nach ${wo}, dreht das Rad ${sinn(!p.cw)}. Antwort: Rad 2 dreht ${wort(AUFGABEN, 'u8', p)}.`, b(false)],
      ['Gleich herum drehen zwei Räder nur mit Kette oder Riemen. Bei zwei Aussenrädern müssten die Zähne am Eingriff sonst gegeneinander laufen. Das Getriebe würde sperren.', eingriff(b(false), 0, p.cw)],
    ]);
  },

  u9: (p) => {
    const i = p.z3 / p.z1, n3 = p.n1 / i, nz = (p.n1 * p.z1) / p.zz, o = [`z_1 = ${p.z1}`, `z_Z = ${p.zz}`, `z_3 = ${p.z3}`];
    const b = (u3 = 'n_3 = ?', fr: number[] = [1, 2]): Bild => () => B.reihe({ zs: [p.z1, p.zz, p.z3], cw: p.cw, oben: o, unten: [rpm(p.n1), '', u3], frage: fr });
    return E([
      [gegGes(`z_1 = ${p.z1}, z_Z = ${p.zz}, z_3 = ${p.z3}, ${v('n_1 = ' + rpm(p.n1))}, Rad 1 ${sinn(p.cw)}`, `i, ${v('n_3')} und Drehsinn von Rad 3`), b()],
      ['Das Zwischenrad gehört zu <b>zwei</b> Paaren. Im ersten wird es getrieben, im zweiten treibt es selbst. Darum steht z_Z einmal oben und einmal unten.', radHell(b(), 1)],
      [`Schreibe beide Paare auf: ${eq(`i = (${p.zz} : ${p.z1}) · (${p.z3} : ${p.zz})`)}. Mal ${p.zz} und durch ${p.zz} hebt sich auf. Das Zwischenrad gibt die Zähne nur weiter.`, mitZeilen(radHell(b(), 1), [`i = (${p.zz} : ${p.z1}) · (${p.z3} : ${p.zz})`, `${p.zz} kürzt sich weg`])],
      [`a) Es bleibt ${eq(`i = z_3 : z_1 = ${p.z3} : ${p.z1} = <b>${fmt(i)}</b>`)}`, mitZeilen(radHell(b(), 0, 2), [`i = ${p.z3} : ${p.z1} = ${fmt(i)}`], { resultat: true })],
      [`b) ${eq(`${v('n_3')} = ${N1} · z_1 : z_3 = ${fmt(p.n1)} · ${p.z1} : ${p.z3} = ${v(rpm(n3))}`)}`, mitZeilen(b(rpm(n3)), [`n_3 = ${fmt(p.n1)} · ${p.z1} : ${p.z3} = ${rpm(n3)}`], { resultat: true })],
      [`c) Jeder Eingriff kehrt den Drehsinn um: Rad 1 ${sinn(p.cw)}, Zwischenrad ${sinn(!p.cw)}, Rad 3 wieder ${sinn(p.cw)}. Zwei Wechsel heben sich auf.`, b(rpm(n3), [])],
      [`Kontrolle auf dem langen Weg: Das Zwischenrad dreht mit ${fmt(p.n1)} · ${p.z1} : ${p.zz} = ${rpm(nz)}. Weiter zu Rad 3: ${fmt(nz)} · ${p.zz} : ${p.z3} ${gl((zeig(nz) * p.zz) / p.z3, n3)} ${rpm((zeig(nz) * p.zz) / p.z3)}. Gleiches Resultat, nur mehr Arbeit.`, radHell(b(rpm(n3), []), 1)],
    ]);
  },

  u10: (p) => {
    const b: Bild = () => B.reihe({ zs: p.z, cw: true, oben: ['Rad 1', 'Rad Z', 'Rad 3'] }), ohne: Bild = () => B.reihe({ zs: [p.z[0], p.z[2]], cw: true, oben: ['Rad 1', 'Rad 3'] });
    return E([
      ['Rad Z ist das Zwischenrad. Prüfe zwei Dinge getrennt: erstens den Drehsinn, zweitens die Übersetzung. Vergleiche immer mit und ohne Zwischenrad.', b],
      ['Ohne Zwischenrad: Rad 1 und Rad 3 greifen direkt ineinander. Sie drehen gegeneinander.', ohne],
      ['Mit Zwischenrad gibt es einen Eingriff mehr. Der Drehsinn wechselt zweimal. Rad 3 dreht jetzt <b>gleich</b> wie Rad 1.', radHell(b, 0, 2)],
      [`Zur Übersetzung: ${eq('i = (z_Z : z_1) · (z_3 : z_Z) = z_3 : z_1')}. z_Z kommt oben und unten vor und kürzt sich weg. Schiebt Rad 1 zehn Zähne weiter, dann schiebt auch das Zwischenrad zehn Zähne weiter.`, mitZeilen(radHell(b, 1), ['i = (z_Z : z_1) · (z_3 : z_Z) = z_3 : z_1'], { resultat: true })],
      [`Richtig ist: ${wort(AUFGABEN, 'u10', p)}. «Es vergrössert die Übersetzung um z_Z : z_1» stimmt nur bis zum Zwischenrad. Das zweite Paar macht diese Änderung wieder rückgängig.`, b],
    ]);
  },

  u11: (p) => {
    const L = p.zs.length, zl = p.zs[L - 1], n = (p.n1 * p.zs[0]) / zl, last = v(`n_${L}`);
    const b = (fr = true, u = ''): Bild => () => B.reihe({ zs: p.zs, cw: p.cw, frage: fr ? [L - 1] : [], nurErster: fr, unten: [rpm(p.n1), ...Array(L - 2).fill(''), u] });
    const nz = (p.n1 * p.zs[0]) / p.zs[L - 2];
    return E([
      [gegGes(`Zähnezahlen ${p.zs.join(', ')}, ${v('n_1 = ' + rpm(p.n1))}, Rad 1 ${sinn(p.cw)}`, `Drehsinn und Drehzahl von Rad ${L}`), b()],
      [`Formel ohne Zahlen: ${eq(`i = z_${L} : z_1`)}, ${eq(`${last} = ${N1} : i`)}`, b()],
      [`Zähle die <b>Eingriffe</b>, nicht die Räder. ${L} Räder haben ${L - 1} Eingriffe. Jeder kehrt den Drehsinn einmal um.`, (() => { let x = b(); for (let k = 0; k < L - 1; k++) x = eingriff(x, k, k % 2 ? !p.cw : p.cw, ''); return x; })()],
      [`a) ${L - 1} Wechsel sind eine ${L % 2 ? 'gerade' : 'ungerade'} Zahl. Das letzte Rad dreht ${L % 2 ? 'gleich wie' : 'umgekehrt zu'} Rad 1, also ${wort(AUFGABEN, 'u11', p)}.`, b(false)],
      [`Für die Drehzahl zählen nur das erste und das letzte Rad. Die ${L === 3 ? 'Zähne des mittleren Rades kürzen' : 'Zähne der mittleren Räder kürzen'} sich weg. Sie geben jeden Zahn nur weiter.`, radHell(b(false), 0, L - 1)],
      [`${eq(`i = z_${L} : z_1 = ${zl} : ${p.zs[0]} = ${fmt(zl / p.zs[0])}`)}. ${zl > p.zs[0] ? 'Grösser als 1: Das letzte Rad dreht langsamer als Rad 1.' : zl < p.zs[0] ? 'Kleiner als 1: Das letzte Rad dreht schneller als Rad 1.' : 'Genau 1: Beide drehen gleich schnell.'}`, mitZeilen(radHell(b(false), 0, L - 1), [`i = ${zl} : ${p.zs[0]} = ${fmt(zl / p.zs[0])}`])],
      [`b) ${eq(`${last} = ${fmt(p.n1)} · ${p.zs[0]} : ${zl} = ${v(rpm(n))}`)}`, mitZeilen(b(false, rpm(n)), [`n_${L} = ${fmt(p.n1)} · ${p.zs[0]} : ${zl} = ${rpm(n)}`], { resultat: true })],
      [`Kontrolle über das Rad davor: Es dreht mit ${fmt(p.n1)} · ${p.zs[0]} : ${p.zs[L - 2]} = ${rpm(nz)}. Daraus folgt ${fmt(nz)} · ${p.zs[L - 2]} : ${zl} ${gl((zeig(nz) * p.zs[L - 2]) / zl, n)} ${rpm((zeig(nz) * p.zs[L - 2]) / zl)}. Das passt.`, radHell(b(false, rpm(n)), L - 2, L - 1)],
    ]);
  },

  u27: (p) => {
    const b = (z: number, mitte: string): Bild => () => B.reihe({ zs: [p.z1, z, p.z3], cw: true, oben: [`z_1 = ${p.z1}`, mitte, `z_3 = ${p.z3}`] }), n3 = (p.n1 * p.z1) / p.z3;
    const vor = b(p.zz, `z_Z = ${p.zz}`), nach = b(p.zNeu, `z_Z = ${p.zNeu}`);
    return E([
      [`Das Zwischenrad wird viel grösser: ${p.zz} → ${p.zNeu} Zähne. Prüfe der Reihe nach vier Dinge: Übersetzung, Drehzahl von Rad 3, Drehsinn, Achsabstand.`, vor],
      [`Übersetzung vorher: ${eq(`i = (${p.zz} : ${p.z1}) · (${p.z3} : ${p.zz})`)}. Nachher: ${eq(`i = (${p.zNeu} : ${p.z1}) · (${p.z3} : ${p.zNeu})`)}. Beide Male bleibt ${p.z3} : ${p.z1} = ${fmt(p.z3 / p.z1)}.`, mitZeilen(radHell(vor, 1), [`vorher  (${p.zz} : ${p.z1}) · (${p.z3} : ${p.zz}) = ${fmt(p.z3 / p.z1)}`, `nachher  (${p.zNeu} : ${p.z1}) · (${p.z3} : ${p.zNeu}) = ${fmt(p.z3 / p.z1)}`])],
      [`Bleibt i gleich, bleibt auch ${v('n_3')} gleich. Bei ${v('n_1 = ' + rpm(p.n1))} wären es beide Male ${v(rpm(n3))}. Nur das Zwischenrad selbst dreht jetzt langsamer.`, balken('Drehzahlen mit dem grossen Zwischenrad', [['Rad 1', p.n1, rpm(p.n1), C.V], ['Zwischenrad', (p.n1 * p.z1) / p.zNeu, rpm((p.n1 * p.z1) / p.zNeu), C.V], ['Rad 3', n3, rpm(n3), C.V]], 2)],
      ['Drehsinn: Es sind immer noch zwei Eingriffe, also zwei Wechsel. Rad 3 dreht wie Rad 1. Nur der Platzbedarf ist anders: Die Achsen 1 und 3 liegen weiter auseinander (Bild stark verkleinert).', radHell(nach, 1)],
      [`Richtig ist: ${wort(AUFGABEN, 'u27', p)}. Verlockend ist «n_3 wird grösser, weil das Zwischenrad langsamer dreht». Langsamer stimmt, aber es hat dafür mehr Zähne. Pro Minute gibt es gleich viele Zähne weiter.`, nach],
    ]);
  },
};
