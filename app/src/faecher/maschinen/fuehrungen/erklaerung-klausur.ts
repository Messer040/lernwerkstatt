// Bild-Erklärung Führungen: Karte «Probeklausur» (fuk1–fuk10).
import type { SchrittMap } from '../../../core/erklaerung';
import { C } from '../../../core/draw/svg';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as M from '../mw-lager/bilder';
import { balken, gl, wort, zeig } from '../uebersetzung/erklaerung-bilder';
import * as B from './bilder';
import { AUFLAGE, aussagen, druck, feder, frage, hub, kante, kontakt, LEISTE, QUER, QUER_HELL, rahmen, ring, SCHRAEG, senkrecht, spiel, stark, trapez } from './erklaerung-bilder';
import { KUGEL_TRAG, REIHE1, REIHE2, TRAG } from './erklaerung-waelz';
import { KLAUSUR } from './klausur';

const w = (id: string, p: unknown) => (k = 0) => wort(KLAUSUR, id, p, k);
const stick: Bild = () => B.stickSlip(), FL: Bild = () => M.flachUmgriff(), WAGEN: Bild = () => M.umlaufwagen(), KB: Bild = () => B.kugelbuechse(), KEIL: Bild = () => B.schmierkeil(), NR: Bild = () => B.schwalbeNummern();
const roll = stark('Reibung', [['Gleiten', 0.8], ['Rollen', 0.12]], 1);

const FORM: { seh: string; tut: string; b: Bild; ein: string; eb: Bild }[] = [
  { seh: 'Die Auflage ist eben und waagrecht, die Seiten stehen senkrecht. Schräge oder runde Flächen gibt es nicht.', tut: 'Die breite Fläche trägt viel. Nach oben und zur Seite hält sie aber nicht von allein.', b: rahmen(QUER[0], [136, 184, 64, 20], [440, 184, 64, 20], [466, 158, 94, 30]), ein: 'Viel Tragfläche braucht es dort, wo etwas Schweres fährt', eb: druck(QUER_HELL[0], [230, 16, 230, 86], [410, 16, 410, 86]) },
  { seh: 'Zwei schräge Flächen bilden ein Dach. Es wird nach <b>oben schmaler</b>.', tut: 'Das Gewicht schiebt den Schlitten immer satt auf das Dach, auch wenn es abgenützt ist.', b: druck(QUER_HELL[1], [320, 14, 320, 66]), ein: 'Der Schlitten soll dauerhaft genau in der Mitte laufen, die Last kommt von oben', eb: QUER_HELL[1] },
  { seh: 'Auch hier sind die Flächen schräg. Das Bett wird aber nach <b>oben breiter</b>. Das ist der Unterschied zur Prismenführung.', tut: 'Hebst du den Schlitten an, stösst er an die schrägen Seiten.', b: druck(QUER_HELL[2], [320, 118, 320, 40]), ein: 'Gut für kleine, niedrige Schlitten, die nicht abheben dürfen', eb: QUER[2] },
  { seh: 'Zwei runde Stangen, und aussen daran drehbare Rollen mit Rille. Hier gleitet nichts.', tut: 'Der Aufbau ist einfach. Die Rollen müssen aber beidseitig genau anliegen. Das Einstellen ist heikel.', b: rahmen(QUER[3], [142, 130, 116, 60], [382, 130, 116, 60]), ein: 'Rollen laufen leicht, tragen seitlich aber wenig. Das passt zu leichten, schnellen Teilen', eb: roll },
];

/** Gründe in eigenen Worten, Reihenfolge wie die Aussagen in klausur.ts. */
const ALLG: [string, Bild][] = [
  ['Mit Spiel oder weichem Aufbau weicht der Schlitten unter Last aus.', spiel(false)],
  ['Reibung kostet Kraft und macht warm. Zum Festhalten gibt es eine Klemmung.', kontakt('trocken')],
  ['Beim Ruckgleiten springt der Schlitten über das Ziel hinaus. Genau stehen bleibt er so gerade nicht.', feder(2)],
  ['Der Schlitten drückt auf das Bett. Die Führung leitet diese Kraft weiter.', druck(QUER_HELL[0], [320, 16, 320, 86])],
  ['Drückt etwas von der Seite, stützt die schräge Fläche auf dieser Seite. Bei grosser Kraft würde er hochrutschen, darum nur kleine.', druck(QUER_HELL[1], [44, 118, 136, 118])],
  ['Über dem Dach ist nichts, was festhält. Eine Kraft nach oben hebt den Schlitten ab.', druck(QUER[1], [320, 112, 320, 36])],
  ['Die Schraube drückt die Leiste nach, die Luft verschwindet.', rahmen(FL, [434, 128, 140, 64])],
  ['Die Seitenkraft biegt die Bolzen und wirkt auf sehr kleine Stellen.', druck(QUER[3], [36, 160, 136, 160])],
];
const WAE: [string, Bild][] = [
  ['Eine Kugel klebt nicht fest. Anfahren braucht fast gleich viel Kraft wie Weiterrollen.', kontakt('rollen')],
  ['Es sind dieselben Körper wie im Wälzlager. Sie rollen zwischen Wagen und Schiene.', rahmen(WAGEN, REIHE2)],
  ['Die Kugeln laufen oben zurück und kommen unten wieder. Nur die Schiene begrenzt den Weg.', rahmen(WAGEN, REIHE1)],
  ['Der Pfeil v zeigt längs. Die Büchse fährt auf der Welle hin und her.', KB],
  ['Nur die gelb markierten Kugeln liegen auf der Welle. Die anderen laufen gerade ohne Last zurück.', ring(() => M.kugelbuechse(), ...KUGEL_TRAG)],
  ['Es ist umgekehrt: Rollen geht viel leichter als Gleiten.', roll],
  ['Rollende Kugeln nützen sich wenig ab. Eine kleine Menge Fett reicht lange.', rahmen(KB, ...TRAG)],
  ['Wenig Schmierstoff heisst nicht keiner. Trocken rosten die Laufbahnen und nützen sich ab.', rahmen(WAGEN, REIHE2)],
];
const urteile = (id: string, p: { i: number[] }, grund: [string, Bild][]) => p.i.map((n, k): [string, Bild] => {
  const a = frage(KLAUSUR, id, p, k), aussage = a.k.replace(/^[a-f]\) /, '');
  return [`${'abcd'[k]}) «${aussage.replace(/\.$/, '')}»: <b>${a.opts[a.a]}</b>. ${grund[n][0]}`, grund[n][1]];
});
const saetze = (id: string, p: { i: number[] }) => p.i.map((_, k) => frage(KLAUSUR, id, p, k).k);

export const PROBE: SchrittMap = {
  fuk1: (p) => {
    const z = FORM[p.i];
    return E([
      ['Name, Merkmal und Anwendung hängen zusammen. Beginne beim Bild: Welche Form hat die Berührfläche?', QUER[p.i]],
      [`a) ${z.seh} Es ist die ${w('fuk1', p)(0)}.`, QUER_HELL[p.i]],
      [`b) ${z.tut} Merkmal: ${w('fuk1', p)(1)}.`, z.b],
      [`c) ${z.ein}. Beispiel: ${w('fuk1', p)(2)}.`, z.eb],
    ]);
  },
  fuk2: (p) => E([
    ['Prüfe jede Aussage für sich. Was soll eine Führung? Genau führen, steif sein, leicht laufen. Und bei den Formen: Was hält den Schlitten in dieser Richtung?', aussagen(saetze('fuk2', p))],
    ...urteile('fuk2', p, ALLG),
  ]),
  fuk3: (p) => E([
    ['Lies die Kurve von links nach rechts. Die Kraft steigt, fällt plötzlich und steigt wieder. Überlege, was der Schlitten dabei macht.', stick],
    ['Solange die Kraft steigt, steht der Schlitten. Er haftet, nur die Feder wird länger.', feder(0)],
    [`a) Die Spitze liegt auf der Linie F_H. Mehr kann das Haften nicht halten: ${w('fuk3', p)(0)}.`, ring(stick, [180, 170, 15], [300, 170, 15], [420, 170, 15])],
    ['Die Gleitreibung ist hier nicht am grössten. F_G liegt tiefer. Darum ist die Feder zu stark gespannt, und er springt.', kante(stick, [84, 220, 556, 220])],
    [`b) Ruckeln braucht Haften. Es fällt weg, wenn etwas rollt oder wenn Drucköl die Flächen immer trennt: ${w('fuk3', p)(1)}.`, kontakt('statisch')],
    ['Hydro<b>dynamisch</b> hilft beim Anfahren nicht. Der Öldruck kommt erst mit der Bewegung. Vorher liegen die Flächen auf.', kontakt('trocken')],
  ]),
  fuk4: (p) => {
    const auf = p.i === 0, L: Bild = auf ? rahmen(FL, [116, 190, 142, 34], [382, 190, 142, 34]) : rahmen(FL, [434, 128, 140, 64]);
    return E([
      ['Lies zuerst nur, wohin sich der Schlitten falsch bewegt. Dann suchst du im Bild das Teil, das in dieser Richtung im Weg steht.', FL],
      [auf ? 'Die Kraft drückt nach <b>oben</b>. Das Gewicht allein hält vielleicht nicht. Es braucht etwas unter dem Bett.' : 'Er wackelt nach <b>links und rechts</b>. Die Seitenflächen sind abgenützt, dort ist jetzt Luft.', auf ? druck(FL, [320, 118, 320, 24]) : spiel(true)],
      [`a) ${auf ? 'Unter das Bett greift' : 'Seitlich am Bett liegt'} ${w('fuk4', p)(0)}. ${auf ? 'Nummer 2 steht an der Seite. Nach oben hält sie nichts.' : 'Nummer 1 liegt unten. Gegen seitliches Wackeln hilft sie nicht.'}`, auf ? druck(L, [320, 118, 320, 24]) : L],
      [`b) ${auf ? 'Sie greift um das Bett herum. Darum heisst sie' : 'Man stellt sie mit der Schraube nach. Darum heisst sie'} ${w('fuk4', p)(1)}.`, L],
      [`c) ${w('fuk4', p)(2)}. ${auf ? 'Im normalen Betrieb ist dort ein kleiner Spalt.' : 'Zu fest darf man sie nicht anziehen, sonst klemmt der Schlitten.'}`, auf ? kante(FL, [194, 192, 250, 192], [390, 192, 434, 192]) : L],
    ]);
  },
  fuk5: (p) => E([
    ['Stell dir drei Dinge vor: Du drückst von oben, du hebst an, und die Führung ist abgenützt. Jedes Mal hilft ein anderes Teil.', NR],
    [`a) Das Gewicht drückt senkrecht nach unten. Es braucht waagrechte Flächen: ${w('fuk5', p)(0)}.`, kante(NR, ...AUFLAGE)],
    [`b) Hebst du an, stösst der Schlitten an die schrägen Flächen: ${w('fuk5', p)(1)}. Nummer 1 löst sich beim Anheben sofort und hält nichts.`, kante(NR, ...SCHRAEG)],
    [`c) Die Leiste mit der Schraube füllt den Spalt: ${w('fuk5', p)(2)}.`, kante(NR, ...LEISTE)],
    ['d) Jede Gleitführung reibt. Nach langer Zeit fehlt Material, die Luft wird grösser. Der Schlitten wackelt.', spiel(true)],
    [`Von selbst wird das hier nicht besser. Also: ${w('fuk5', p)(3)}. Selbst nachstellen kann sich nur die V-Führung, weil das Gewicht sie ins V drückt.`, kante(NR, ...LEISTE, [474, 168, 540, 168])],
  ]),
  fuk6: (p) => E([
    ['Suche im Bild, woher der Öldruck kommt. Gibt es eine Pumpe, oder bewegt sich etwas?', KEIL],
    ['Die Bahn fährt und nimmt Öl mit. Der Spalt wird nach rechts enger. Das Öl staut sich und drückt.', ring(KEIL, [190, 170, 25], [452, 182, 15])],
    [`a) «Dynamisch» heisst: durch Bewegung. Es ist ${w('fuk6', p)(0)}. «Statisch» wäre: Druck schon im Stillstand.`, () => B.schmierkeil({ druck: true })],
    [`b) Ohne Bewegung also kein Druck. Gefährdet ist sie ${w('fuk6', p)(1)}. Die Flächen reiben dann kurz. Schnelle Fahrt schadet nicht: Sie bringt mehr Öl in den Spalt.`, kontakt('trocken')],
    [`c) Die andere Art ist die hydrostatische. Ihre Flächen berühren sich nie. Dafür ist die Ölversorgung ${w('fuk6', p)(2)}.`, ring(kontakt('statisch'), [560, 250, 30])],
  ]),
  fuk7: (p) => E([
    ['Links siehst du den Längsschnitt, rechts die Stirnseite. Achte auf den Pfeil v und auf die Oberfläche der Welle.', KB],
    [`a) Die Büchse fährt längs und rollt auf Kugeln: ${w('fuk7', p)(0)}. Für einen Kugelgewindetrieb bräuchte die Welle Rillen. Sie ist aber glatt.`, rahmen(KB, ...TRAG)],
    ['b) Denke an den Unterschied: Kugeln rollen, statt dass Flächen gleiten. Das senkt die Reibung stark.', roll],
    [`Die Kugeln liegen satt an, und etwas Fett reicht lange. Zusammen: ${w('fuk7', p)(1)}.`, rahmen(KB, ...TRAG)],
    ['«Viel Dämpfung» ist die Stärke der Gleitführung. Dort fängt der Ölfilm die Stösse auf. Kugeln geben sie weiter.', stark('Dämpfung', [['Gleitführung', 0.85], ['Kugelbüchse', 0.2]], 0)],
  ]),
  fuk8: (p) => E([
    ['Alle Aussagen folgen aus zwei Fragen: Rollt es oder gleitet es? Und wo sind die Kugeln, wenn sie nicht tragen? Prüfe jede einzeln.', aussagen(saetze('fuk8', p))],
    ...urteile('fuk8', p, WAE),
  ]),
  fuk9: (p) => {
    const vf = p.n * p.P, s = p.z * p.P, t = (60 * p.z) / p.n, vs = vf / 60, b: Bild = () => B.kugelgewinde({ P: `P = ${p.P}` }), N = fmt(p.n), V = fmt(vf);
    return E([
      [gegGes(`${v(`v_f = ${fmt(vf / 1000)} m/min`)}, ${l(`P = ${p.P} mm`)}, ${l(`s = ${s} mm`)}`, `${v('n')}, Umdrehungen z, Zeit t`), b],
      [`Die Steigung ist in mm, die Geschwindigkeit in m. Bring beides auf mm: ${eq(`${v('v_f')} = ${fmt(vf / 1000)} · 1000 = ${v(`${V} mm/min`)}`)}`, mitZeilen(b, [`v_f = ${fmt(vf / 1000)} · 1000 = ${V} mm/min`])],
      [`a) Jede Umdrehung bringt ${p.P} mm. Wie viele braucht es pro Minute für ${V} mm? ${eq(`${v('n')} = ${V} : ${p.P} = ${v(`${N} 1/min`)}`)}`, mitZeilen(hub(p.P, `1 Umdrehung = ${p.P} mm`), [`n = ${V} : ${p.P} = ${N} 1/min`], { resultat: true })],
      [`b) Gleiche Überlegung für den Weg: ${eq(`z = ${s} : ${p.P} = <b>${p.z}</b>`)} Umdrehungen.`, mitZeilen(hub(p.P, `Weg s = ${s} mm`), [`z = ${s} : ${p.P} = ${p.z}`], { resultat: true })],
      [`c) In 60 s macht die Spindel ${N} Umdrehungen. Für ${p.z} braucht sie einen Teil davon: ${eq(`t = 60 · ${p.z} : ${N} = <b>${fmt(t)} s</b>`)}`, mitZeilen(balken('Umdrehungen', [['in 60 s', p.n, N, C.V], ['für den Weg', p.z, String(p.z), C.V]], 1), [`t = 60 · ${p.z} : ${N} = ${fmt(t)} s`], { resultat: true })],
      [`Kontrolle ohne Umdrehungen: Der Tisch fährt ${eq(`${V} : 60 ${gl(zeig(vs), vs) === '=' && Math.abs(zeig(vs) - vs) < 1e-9 ? '=' : '≈'} ${fmt(vs)} mm`)} pro Sekunde. In ${fmt(t)} s sind das ${eq(`${fmt(vs)} · ${fmt(t)} ${Math.abs(zeig(vs) * zeig(t) - s) < 1e-6 ? '=' : '≈'} ${s} mm`)}. Passt.`, balken('Weg', [['in 1 s', vs, `${fmt(vs)} mm`, C.L], [`in ${fmt(t)} s`, s, `${s} mm`, C.L]])],
    ]);
  },
  fuk10: (p) => {
    const k = p.i !== 2;
    return E([
      ['Zwei Antriebe, zwei Stärken: Der eine läuft leicht und genau, der andere hält die Last. Suche im Text, was hier zählt.', trapez()],
      [['«Schnell und auf 0,01 mm genau» verlangt leichten Lauf ohne Spiel. Das Halten übernimmt die Bremse.', '«Oft die Richtung wechseln, ohne Spiel»: Schau, was beim Trapezgewinde passiert. Die andere Flanke muss zuerst anliegen.', '«Last halten», und es gibt keine Bremse. Das Gewinde selbst muss also halten.'][p.i], [roll, trapez(true), senkrecht(true)][p.i]],
      [`a) ${k ? 'Rollende, vorgespannte Kugeln liegen immer an. Richtig ist' : 'Gleitende Flanken klemmen durch Reibung. Richtig ist'} ${w('fuk10', p)(0)}.`, k ? () => B.kugelgewinde() : trapez()],
      [`b) Die Begründung: ${w('fuk10', p)(1)}.`, k ? rahmen(() => B.kugelgewinde(), [198, 84, 250, 212]) : senkrecht(true)],
      [k ? 'Die Trapezgewindespindel hält zwar von selbst. Das ist hier aber nicht gefragt. Ihre Reibung und ihr Spiel würden stören.' : 'Der Kugelgewindetrieb läuft leichter. Genau das ist hier gefährlich: Die Last würde ihn zurückdrehen und sinken.', k ? trapez(true) : senkrecht(false)],
    ]);
  },
};
