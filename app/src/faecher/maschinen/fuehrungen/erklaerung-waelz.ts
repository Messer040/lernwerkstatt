// Bild-Erklärung Führungen: Karte «Wälzführungen» (fu11–fu18, fu22, fu23, fu32, fu33).
import type { SchrittMap } from '../../../core/erklaerung';
import { C } from '../../../core/draw/svg';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as M from '../mw-lager/bilder';
import { AUFGABEN_MW_FUEHRUNGEN } from '../mw-lager/aufgaben';
import { balken, gl, wort, zeig } from '../uebersetzung/erklaerung-bilder';
import { AUFGABEN } from './aufgaben';
import * as B from './bilder';
import { aussagen, frage, hub, kontakt, QUER, rahmen, ring, senkrecht, stark, trapez } from './erklaerung-bilder';

const w = (id: string, p: unknown) => (k = 0) => wort(AUFGABEN, id, p, k);
const mw = (id: string, p: unknown) => (k = 0) => wort(AUFGABEN_MW_FUEHRUNGEN, id, p, k);
const KB: Bild = () => B.kugelbuechse(), KBQ: Bild = () => M.kugelbuechse(), WAGEN: Bild = () => M.umlaufwagen(), SCHIENE: Bild = () => M.profilschiene({ nummern: true }), KGT: Bild = () => B.kugelgewinde();
type R4 = [number, number, number, number];
export const TRAG: R4[] = [[148, 86, 164, 24], [148, 140, 164, 24]], LEER: R4[] = [[148, 67, 164, 22], [148, 161, 164, 22]];
export const REIHE1: R4 = [164, 113, 312, 34], REIHE2: R4 = [164, 189, 312, 34];
const P5 = (r: number, d: number): [number, number, number][] => [0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5 + 0.2 + d; return [320 + r * Math.cos(a), 165 + r * Math.sin(a), 15]; });
export const KUGEL_TRAG = P5(81, 0), KUGEL_LEER = P5(101, 0.4);
const S_TRAG: [number, number, number][] = [[252.9, 152.9, 15], [387.1, 152.9, 15], [250, 215, 15], [390, 215, 15]], S_LEER: [number, number, number][] = [[218, 120, 16], [422, 120, 16], [218, 200, 16], [422, 200, 16]];

/** Falsche Aussage suchen: Liste mit Haken und Kreuz. */
const liste = (opts: string[], falsch: number) => ({
  offen: aussagen(opts), fertig: aussagen(opts, opts.map((_, i) => (i === falsch ? 'falsch' : 'ok'))),
});

export const WAELZ: SchrittMap = {
  fu11: (p) => E([
    ['Die Pfeilrichtung v sagt viel: Die Büchse fährt <b>längs</b> auf der Welle. Schau dann, was zwischen Welle und Büchse liegt.', KB],
    [`a) Dazwischen rollen Kugeln, und die Welle ist glatt. Das ist eine ${w('fu11', p)(0)}. Ein Rillenkugellager sieht ähnlich aus. Es ist aber zum Drehen da, nicht zum Fahren.`, rahmen(KB, ...TRAG)],
    ['Innen tragen die Kugeln und rollen mit. Aussen laufen sie ohne Last an den Anfang zurück. So gehen sie nie aus.', rahmen(KB, ...LEER)],
    [`b) Rollen statt gleiten heisst wenig Reibung. Die Kugeln liegen satt an, also kein Spiel. Und sie brauchen nur wenig Fett. Zusammen: ${w('fu11', p)(1)}.`, stark('Reibung', [['Gleitführung', 0.8], ['Kugelbüchse', 0.12]], 1)],
    ['«Dämpft Stösse» gehört zur Gleitführung. Dort liegt ein Ölfilm zwischen grossen Flächen. Harte Kugeln geben Stösse weiter.', kontakt('oel')],
  ]),
  fu12: (p) => E([
    ['Verfolge die zwei orangen Pfeile. Was macht die Spindel, was macht die Mutter?', KGT],
    ['Die Spindel dreht nur, sie fährt nicht. Pro Umdrehung schiebt ihre Rille die Mutter um eine Steigung weiter.', hub(10, 'Beispiel mit P = 10 mm: 5 Umdrehungen = 50 mm')],
    [`a) Hinein geht eine Drehung, heraus kommt ein gerader Weg: ${w('fu12', p)(0)}. Ein Drehmoment auf eine zweite Welle überträgt dagegen ein Zahnradgetriebe.`, rahmen(KGT, [198, 84, 250, 212])],
    ['Dazwischen rollen Kugeln. Darum läuft er leicht und ohne Ruckeln. Mit Vorspannung hat er auch kein Spiel.', kontakt('rollen')],
    [`b) Gesucht sind Orte mit genauen, angetriebenen Wegen: ${w('fu12', p)(1)}.`, KGT],
    ['Ein Wagenheber passt nicht. Dort muss die Last oben bleiben. Kugeln rollen aber unter der Last zurück.', senkrecht(false)],
  ]),
  fu13: (p) => {
    const vf = p.n * p.P, t = (p.s / vf) * 60, z = p.s / p.P, V = fmt(vf, 0), b: Bild = () => B.kugelgewinde({ P: `P = ${p.P}` });
    return E([
      [gegGes(`${l(`P = ${p.P} mm`)}, ${v(`n = ${p.n} 1/min`)}, ${l(`s = ${p.s} mm`)}`, `${v('v_f')} in mm/min und t in s`), b],
      [`Stell dir <b>eine</b> Umdrehung vor. Die Mutter rückt um genau eine Steigung weiter, also um ${l(`${p.P} mm`)}.`, hub(p.P, `1 Umdrehung = ${p.P} mm`)],
      [`a) In einer Minute sind es ${p.n} Umdrehungen, jede bringt ${p.P} mm: ${eq(`${v('v_f')} = ${p.n} · ${p.P} = ${v(`${V} mm/min`)}`)}`, mitZeilen(b, [`v_f = ${p.n} · ${p.P} = ${V} mm/min`], { resultat: true })],
      [`b) In 60 s fährt die Mutter ${V} mm. Verlangt sind nur ${p.s} mm. ${p.s < vf ? 'Es dauert also weniger als eine Minute' : 'Schätze zuerst die Zeit'}: ${eq(`t = 60 · ${p.s} : ${V} ${gl(t, t)} <b>${fmt(t)} s</b>`)}`, mitZeilen(balken('Weg', [['in 60 s', vf, `${V} mm`, C.L], ['verlangt', p.s, `${p.s} mm`, C.L]], 1), [`t = 60 · ${p.s} : ${V} ${zeig(t) === Number(t.toFixed(9)) ? '=' : '≈'} ${fmt(t)} s`], { resultat: true })],
      [`Kontrolle über die Umdrehungen: ${p.s} : ${p.P} = ${fmt(z)} Umdrehungen. ${eq(`${fmt(z)} : ${p.n} · 60 ${gl((zeig(z) / p.n) * 60, t)} ${fmt(t)} s`)}. Passt. Ohne «mal 60» hättest du Minuten.`, hub(p.P, `${p.s} mm = ${fmt(z)} Umdrehungen`)],
    ]);
  },
  fu14: (p) => E([
    ['Zwei Dinge sind gefragt: der Ort und der Schmierstoff. Beide müssen stimmen. Schau zuerst, was die Führung gut kann.', WAGEN],
    ['Die Kugeln rollen. Darum fährt der Wagen schnell, leicht und genau. Das brauchen Maschinen mit genauen Achsen.', stark('Reibung', [['Gleiten', 0.8], ['Rollen', 0.12]], 1)],
    ['Auch Kugeln brauchen etwas Schmierstoff. Er schützt vor Rost und vermindert den Verschleiss an Kugel und Laufbahn.', rahmen(WAGEN, REIHE2)],
    [`Ort und Schmierstoff zusammen: ${w('fu14', p)()}.`, WAGEN],
    ['«Ohne jede Schmierung» ist die Falle. Rollen heisst wenig Reibung, aber nicht gar keine. Wasser scheidet aus: Es lässt Stahl rosten.', kontakt('rollen')],
  ]),
  fu15: (p) => {
    const a = frage(AUFGABEN, 'fu15', p), L = liste(a.opts, a.a);
    return E([
      ['Eine Aussage ist falsch, die anderen stimmen. Prüfe jede mit der Frage: Berühren sich die Flächen, oder liegt etwas dazwischen?', L.offen],
      ['Rollen braucht weniger Kraft als Gleiten. Dafür dämpft der Ölfilm besser. Weil Kugeln so leicht laufen, hält ein Kugelgewinde keine Last. Diese drei Aussagen stimmen.', senkrecht(false)],
      ['Hydro<b>dynamisch</b> heisst: Die Bewegung baut den Druck auf. Steht der Schlitten, fehlt der Film. Auch das stimmt.', () => B.schmierkeil({ druck: true })],
      ['Hydro<b>statisch</b> heisst: Eine Pumpe macht den Druck, schon im Stillstand. Die Flächen berühren sich nie. Dann kann auch nichts haften.', kontakt('statisch')],
      [`Falsch ist also ${w('fu15', p)()}. Ohne Haften kein Ruckeln.`, L.fertig],
    ]);
  },
  fu16: (p) => {
    const i = p.a === 'intern', b: Bild = () => M.kgt(p.a), hell = i ? rahmen(b, [212, 86, 76, 60], [284, 86, 76, 60], [356, 86, 76, 60]) : rahmen(b, [208, 38, 228, 92]), and: Bild = () => M.kgt(i ? 'extern' : 'intern');
    return E([
      ['Die Mutter fährt weiter, die Kugeln rollen mit und kommen am Ende an. Suche im Bild den Weg zurück. Bleibt er in der Mutter?', b],
      [i ? 'Die gelben Stücke sitzen in der Mutter. Aussen ist nichts angebaut.' : 'Oben steht ein Rohr aus der Mutter heraus. Darin liegen Kugeln.', hell],
      [`a) ${i ? 'Intern heisst innen' : 'Extern heisst aussen'}. Es ist die ${mw('fu16', p)(0)}.`, hell],
      [`b) ${i ? 'Jedes Stück hebt die Kugeln über die Kante der Spindel in die Rille daneben. Jeder Gang ist ein eigener Kreis' : 'Das Rohr holt die Kugeln am einen Ende ab und bringt sie zum anderen. Dabei überspringt es mehrere Gänge'}. Merkmal: ${mw('fu16', p)(1)}.`, hell],
      [i ? 'Zum Vergleich die externe Art: Ein Rohr führt aussen über mehrere Gänge zurück. Sie braucht mehr Platz.' : 'Zum Vergleich die interne Art: Umlenkstücke in der Mutter. Sie bleibt schlanker.', and],
    ]);
  },
  fu17: (p) => {
    const a = frage(AUFGABEN_MW_FUEHRUNGEN, 'fu17', p), L = liste(a.opts, a.a), haelt = p.f[0].includes('Last');
    return E([
      ['Der Unterschied: Beim Trapezgewinde <b>gleiten</b> Flanken aufeinander. Beim Kugelgewinde <b>rollen</b> Kugeln. Leite daraus jede Aussage ab.', trapez()],
      ['Rollen gibt wenig Reibung. Daraus folgt: besserer Wirkungsgrad, kein Ruckeln, wenig Verschleiss.', kontakt('rollen')],
      ['Beim Trapezgewinde ist etwas Luft zwischen den Flanken. Beim Umkehren muss sie zuerst zu. Vorgespannte Kugeln haben diese Luft nicht.', trapez(true)],
      [haelt ? 'Wenig Reibung hat aber eine Schattenseite. Drückt eine Last auf die Mutter, rollt sie zurück. Nichts klemmt.' : 'Schau auf den Aufwand: Rillen härten und schleifen, Kugeln einfüllen, Rückführung bauen. Ein Trapezgewinde ist nur geschnitten.', haelt ? senkrecht(false) : rahmen(KGT, [208, 40, 228, 90])],
      [`Falsch ist ${mw('fu17', p)()}. ${haelt ? 'Das kann das Trapezgewinde. Beim Kugelgewinde braucht es eine Bremse.' : 'Das gilt für das Trapezgewinde. Der Kugelgewindetrieb kostet mehr.'}`, L.fertig],
    ]);
  },
  fu18: (p) => {
    const W = (p.F * p.P) / 1000, Mo = (e: number) => W / (2 * Math.PI * e), M1 = Mo(p.e1), M2 = Mo(p.e2), a = fmt(M1, 2), c = fmt(M2, 2), Pm = fmt(p.P / 1000, 3), E1 = fmt(p.e1, 2), E2 = fmt(p.e2, 2), b: Bild = () => M.kgt('extern');
    const zu = 2 * Math.PI * zeig(M1, 2), n1 = zeig(zu) * p.e1;
    return E([
      [gegGes(`${f(`F = ${p.F} N`)}, ${l(`P = ${p.P} mm`)}, η_1 = ${E1} (Kugel), η_2 = ${E2} (Trapez)`, m('M_1, M_2')), b],
      [`Betrachte <b>eine</b> Umdrehung. Der Tisch rückt um P vor und drückt dabei mit F. Das ist die Nutzarbeit: ${eq(`W = ${p.F} N · ${Pm} m = <b>${fmt(W)} J</b>`)}`, mitZeilen(hub(p.P, `1 Umdrehung = ${p.P} mm = ${Pm} m`), [`W = ${p.F} · ${Pm} = ${fmt(W)} J`])],
      [`Der Motor dreht dabei um 2 · π. Er muss mehr Arbeit liefern, weil ein Teil als Wärme verloren geht. Darum teilst du durch η. Gleiten verliert viel mehr als Rollen.`, stark('Von der Motorarbeit kommt am Tisch an', [[`Kugelgewinde: ${E1}`, p.e1], [`Trapezgewinde: ${E2}`, p.e2]])],
      [`a) Kugelgewinde: ${eq(`${m('M_1')} = ${fmt(W)} : (2 · π · ${E1}) ${gl(M1, M1, 2)} ${m(`${a} Nm`)}`)}`, mitZeilen(b, [`M_1 = ${fmt(W)} : (2 · π · ${E1}) = ${a} Nm`], { resultat: true })],
      [`b) Trapezgewinde, nur η ändert sich: ${eq(`${m('M_2')} = ${fmt(W)} : (2 · π · ${E2}) ${gl(M2, M2, 2)} ${m(`${c} Nm`)}`)}`, mitZeilen(trapez(), [`M_2 = ${fmt(W)} : (2 · π · ${E2}) = ${c} Nm`], { resultat: true })],
      [`Kontrolle rückwärts: Der Motor liefert pro Umdrehung ${eq(`2 · π · ${a} ≈ ${fmt(zu)} J`)}. Davon bleiben ${eq(`${fmt(zu)} · ${E1} ${gl(n1, W)} ${fmt(W)} J`)}${gl(n1, W) === '=' ? '' : ' (Rundung)'}. Passt. Das Trapezgewinde braucht rund ${fmt(p.e1 / p.e2, 1)}-mal so viel.`, balken('Drehmoment', [['Kugelgewinde', M1, `${a} Nm`, C.M], ['Trapezgewinde', M2, `${c} Nm`, C.M]])],
    ]);
  },
  fu22: (p) => E([
    ['Du siehst die Büchse von vorne im Schnitt. Eine Kugel trägt nur, wenn sie innen die Welle <b>und</b> aussen den Ring berührt. Prüfe das bei jeder Kugel.', KBQ],
    [`a) Diese fünf Kugeln liegen auf der Welle. Der Käfig ist dort offen. Eine davon hat die Nummer ${mw('fu22', p)(0)}.`, ring(KBQ, ...KUGEL_TRAG)],
    [`b) Bei 4 ist Käfig zwischen Kugel und Welle. Die Kugel berührt die Welle nicht. ${mw('fu22', p)(1)}. Ersatzkugeln sind es nicht: Jede Kugel ist einmal innen und einmal aussen.`, ring(KBQ, ...KUGEL_LEER)],
    ['Von der Seite gesehen: Innen rollen die Kugeln unter Last mit. Am Ende werden sie umgelenkt und laufen aussen zurück.', rahmen(KB, ...LEER)],
    [`c) So kommen immer wieder Kugeln nach vorne. Der Umlauf bringt: ${mw('fu22', p)(2)}. Ohne Umlauf wären die Kugeln nach kurzem Weg am Ende.`, KB],
  ]),
  fu23: (p) => E([
    ['Zwei Reihen Kugeln, aber nur eine trägt. Eine tragende Kugel klemmt zwischen Wagen und Schiene. Welche Reihe berührt die Schiene?', WAGEN],
    [`a) Die unteren Kugeln stehen auf der Schiene. Es trägt ${mw('fu23', p)(0)}.`, rahmen(WAGEN, REIHE2)],
    ['Die oberen liegen ganz im Wagen. Sie berühren die Schiene nicht und laufen ohne Last zurück.', rahmen(WAGEN, REIHE1)],
    [`b) An beiden Enden werden sie umgelenkt. ${mw('fu23', p)(1)}. Der Wagen nimmt seine Kugeln also immer mit. Nur die Länge der Schiene begrenzt den Weg.`, rahmen(WAGEN, [450, 108, 70, 118], [120, 108, 70, 118])],
    [`c) Gerade, genau und leicht: Das brauchen ${mw('fu23', p)(2)}. Kurbelwellen und Scharniere <b>drehen</b>. Dort hilft eine gerade Schiene nicht.`, WAGEN],
  ]),
  fu32: (p) => E([
    ['Ordne zuerst die Teile: Was steht fest auf dem Bett, was fährt mit dem Schlitten? Dazwischen liegen die Kugeln.', SCHIENE],
    [`a) Tragende Kugeln berühren die Schiene und den Wagen. Es sind vier. Eine hat die Nummer ${mw('fu32', p)(0)}.`, ring(SCHIENE, ...S_TRAG)],
    [`b) Bei 4 ist ein runder Kanal mitten im Wagen. Die Kugel darin berührt die Schiene nicht: ${mw('fu32', p)(1)}. Schmierfett wäre keine Kugel.`, ring(SCHIENE, ...S_LEER)],
    ['c) Jetzt die Kräfte: drücken, abheben, von links, von rechts. Für jede Richtung liegt eine Kugelreihe im Weg.', () => M.profilschiene({ kraefte: true })],
    [`Die Führung ist also ${mw('fu32', p)(2)}. «Offen, der Wagen kann abheben» stimmt nicht: Die unteren Kugeln sitzen in den seitlichen Rillen der Schiene und halten den Wagen fest.`, ring(SCHIENE, S_TRAG[2], S_TRAG[3])],
  ]),
  fu33: (p) => {
    const a = frage(AUFGABEN_MW_FUEHRUNGEN, 'fu33', p), L = liste(a.opts, a.a), sch: Bild = () => M.profilschiene(), q: string = p.f[0];
    const [txt, bild, schluss]: [string, Bild, string] = q.includes('dämpft')
      ? ['Harte Kugeln berühren harten Stahl. Ein Stoss geht fast ungebremst durch. Eine grosse Gleitfläche mit Kunststoff und Öl schluckt ihn viel besser.', stark('Dämpfung', [['Gleitführung mit Kunststoffbelag', 0.85], ['Profilschiene mit Kugeln', 0.2]], 0), 'Beim Dämpfen gewinnt die Gleitführung.']
      : q.includes('Nachstellleiste')
        ? ['Eine Nachstellleiste schiebt man nach, wenn Gleitflächen abgenützt sind. Bei der Profilschiene sind die Kugeln schon vorgespannt eingebaut. Es gibt kein Spiel.', rahmen(QUER[2], [418, 134, 142, 66]), 'Die Leiste gehört zur Gleitführung.']
        : ['Eine Kugel drückt nur auf einen winzigen Fleck. Auf weichem Stahl gäbe das Dellen. Die Kugeln würden dann holpern.', ring(sch, ...S_TRAG), 'Die Laufbahn muss hart sein.'];
    return E([
      ['Diese Führung ist wie ein Wälzlager, nur gerade. Was du über Kugellager weisst, gilt auch hier. Prüfe damit jede Aussage.', L.offen],
      ['Vier Kugelreihen liegen schräg um die Schiene. Sie rollen leicht und halten den Wagen in jeder Richtung quer zur Fahrt.', ring(sch, ...S_TRAG)],
      [txt, bild],
      [`Falsch ist also ${mw('fu33', p)()}. ${schluss}`, L.fertig],
      ['Die anderen drei Aussagen stimmen. Mit rollenden Kugeln gibt es kein Ruckeln. Durch den Rücklauf (gelb) laufen sie endlos um.', ring(sch, ...S_LEER)],
    ]);
  },
};
