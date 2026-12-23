// Bild-Erklärung: Planetengetriebe (g28–g32, g55) und Differentialgetriebe (g33–g35).
import type { SchrittMap } from '../../../core/erklaerung';
import { formelZeile } from '../../../core/formel';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { antwort, bildVon, kurve, notiz, rahmen, ring, rollbild, strahl, tafel, w } from './erklaerung-bilder';
import { differential, planet, type Teil } from './planeten';

// Mitten und Radien aus planet(): Sonne 48, Planeten 36 auf dem Kreis 84, Hohlrad 120
const CX = 320, CY = 190;
const PLAN: [number, number, number][] = [-90, 30, 150].map((g) => [CX + 84 * Math.cos((g * Math.PI) / 180), CY + 84 * Math.sin((g * Math.PI) / 180), 41]);
const nr = (...r: [number, number, number][]): Bild => ring(() => planet({ nummern: true, legende: false }), ...r);

interface Fall { fest: Teil | null; an: Teil[]; ab: Teil; roll: [number, number, number]; s: string[]; i: string; falsch: string }
const FALL: Record<'A' | 'B' | 'C' | 'D', Fall> = {
  A: {
    fest: 'hohlrad', an: ['sonne'], ab: 'steg', roll: [0, 0.5, 1], i: 'i = 1 + z_H : z_S',
    s: ['Schau auf das obere Planetenrad, stark vergrössert. Oben berührt es das feste Hohlrad: Dieser Punkt steht. Unten schiebt das Sonnenrad nach rechts.',
      'Die Mitte liegt genau dazwischen. Sie geht mit halbem Tempo nach rechts. An der Mitte hängt der Steg. Rechts heisst oben im Bild: im Uhrzeigersinn.',
      'Der Steg läuft mit halbem Tempo und auf einem grösseren Kreis. Für eine Umdrehung braucht er also viel länger als das Sonnenrad.'],
    falsch: '«Gegenrichtung» gäbe es nur mit festem Steg. Hier rollen die Planeten ab und nehmen den Steg mit.',
  },
  B: {
    fest: 'steg', an: ['sonne'], ab: 'hohlrad', roll: [-1, 0, 1], i: 'i = z_H : z_S (Betrag)',
    s: ['Schau auf das obere Planetenrad, stark vergrössert. Seine Mitte sitzt am festen Steg: Sie steht. Unten schiebt das Sonnenrad nach rechts.',
      'Das Planetenrad dreht nur an Ort, wie eine Wippe. Unten geht es nach rechts, oben also nach links. Es schiebt das Hohlrad gegen den Uhrzeigersinn.',
      'Beide Zahnkränze laufen gleich schnell am Planetenrad vorbei. Das Hohlrad hat aber viel mehr Zähne. Es dreht darum langsamer.'],
    falsch: '«Gleiche Richtung» gäbe es, wenn der Steg mitdrehen könnte. Er ist hier aber fest. Die Planeten wirken als Zwischenräder.',
  },
  C: {
    fest: 'sonne', an: ['hohlrad'], ab: 'steg', roll: [1, 0.5, 0], i: 'i = 1 + z_S : z_H',
    s: ['Schau auf das obere Planetenrad, stark vergrössert. Unten berührt es das feste Sonnenrad: Dieser Punkt steht. Oben schiebt das Hohlrad nach rechts.',
      'Die Mitte liegt dazwischen und geht mit halbem Tempo nach rechts. An ihr hängt der Steg. Rechts heisst oben im Bild: im Uhrzeigersinn.',
      'Halbes Tempo, aber auch ein kleinerer Kreis als am Hohlrad. Darum ist der Steg nur etwas langsamer.'],
    falsch: '«Gegenrichtung» gäbe es nur mit festem Steg. Hier rollen die Planeten auf dem Sonnenrad ab und nehmen den Steg mit.',
  },
  D: {
    fest: null, an: ['sonne', 'hohlrad'], ab: 'steg', roll: [1, 1, 1], i: 'i = 1',
    s: ['Sonnenrad und Hohlrad drehen gleich schnell. Zwischen ihnen verschiebt sich nichts. Die Planeten können darum nicht abrollen.',
      'Sie sind wie eingeklemmt und werden einfach mitgenommen. Der Steg geht also in gleicher Richtung mit, im Uhrzeigersinn.',
      'Das ganze Getriebe dreht wie ein einziges festes Stück. Jeder Teil hat dieselbe Drehzahl.'],
    falsch: '«Langsamer» wäre der Steg nur, wenn ein Teil fest ist. Dann könnten die Planeten abrollen. Hier ist nichts fest.',
  },
};
const mitPfeil = (f: Fall): Bild => () => planet({ fest: f.fest, an: f.an, dreh: { ...Object.fromEntries(f.an.map((t) => [t, 1])), [f.ab]: f.roll[0] < 0 ? -1 : 1 } });

export const PLANETEN_SCHRITTE: SchrittMap = {
  g28: (p) => E([
    ['Denk an das Sonnensystem. Was sitzt in der Mitte, was kreist darum? Und was hält die kreisenden Räder?', bildVon('g28', p)],
    [`Teil 1 sitzt genau in der Mitte. Alles andere dreht darum herum: ${antwort('g28', p, 0)}.`, nr([CX, CY, 56])],
    [`Teil 2 gibt es dreimal. Diese Räder laufen zwischen der Mitte und dem äusseren Ring: ${antwort('g28', p, 1)}.`, nr(...PLAN)],
    [`Teil 3 ist der grosse Ring aussen. Seine Zähne zeigen nach innen: ${antwort('g28', p, 2)}.`, nr([CX, CY, 150])],
    [`Teil 4 ist kein Zahnrad. Er verbindet die Achsen der drei Planetenräder und hält sie im gleichen Abstand: ${antwort('g28', p, 3)}.`, nr(...PLAN.map(([x, y]) => [x, y, 12] as [number, number, number]))],
    ['Verwechsle Hohlrad und Steg nicht. Beide sind rund und umschliessen das Sonnenrad. Zähne hat aber nur das Hohlrad.', tafel([['Teil', 'Zähne'], ['Sonnenrad', 'aussen'], ['Planetenrad', 'aussen'], ['Hohlrad', 'innen'], ['Steg', 'keine']], [220, 200], [3, 4])],
  ]),

  g29: (p: { f: 'A' | 'B' | 'C' | 'D' }) => {
    const f = FALL[p.f], B = bildVon('g29', p);
    return E([
      ['Lies zuerst die Farben: Was ist grau, also fest? Was ist grün, also angetrieben? Verfolge dann ein einziges Planetenrad.', B],
      [f.s[0], rollbild(...f.roll)],
      [`${f.s[1]} a) Also: ${antwort('g29', p, 0)}.`, mitPfeil(f)],
      [`${f.s[2]} b) Also: ${antwort('g29', p, 1)}.`, mitZeilen(mitPfeil(f), [f.i], { resultat: true })],
      [f.falsch, tafel([['Schaltung', 'Abtrieb'], ['Hohlrad fest', 'gleiche Richtung, langsamer'], ['Steg fest', 'Gegenrichtung, langsamer'], ['Sonnenrad fest', 'gleich, etwas langsamer'], ['zwei gekuppelt', 'gleich, gleich schnell']], [220, 320], [{ A: 1, B: 2, C: 3, D: 4 }[p.f]])],
    ]);
  },

  g30: (p: { z: [number, number]; n: number }) => {
    const [zs, zp] = p.z, zh = zs + 2 * zp, i = 1 + zh / zs, n = p.n / i, B = bildVon('g30', p);
    return E([
      [gegGes(`Hohlrad fest, z_S = ${zs}, z_P = ${zp}, ${v(`n_S = ${p.n} /min`)}`, 'a) z_H, b) i, c) n_St'), () => planet({ fest: 'hohlrad', an: ['sonne'] })],
      ['a) Geh im Bild senkrecht durch die Mitte: ein Planet, das Sonnenrad, wieder ein Planet. So viel muss in das Hohlrad passen.', rahmen(B, [277, 68, 86, 244])],
      [`Alle Räder haben denselben Modul. Darum darfst du statt Durchmessern die Zähne zählen: ${eq(`z_H = ${zs} + 2 · ${zp} = ${zh}`)}.`, mitZeilen(B, [`z_H = ${zs} + 2 · ${zp} = ${zh}`], { resultat: true })],
      ['b) Das Hohlrad steht. Das Planetenrad rollt darin ab. Unten hat es das Tempo der Sonne, in der Mitte nur das halbe. Die Mitte zieht den Steg mit.', rollbild(0, 0.5, 1)],
      [`Weil der Steg mitdreht, kommt zum Zähneverhältnis noch 1 dazu: ${eq(`i = 1 + ${zh} : ${zs} ${w(i, 3)}`)}.`, mitZeilen(B, [`i = 1 + ${zh} : ${zs} ${w(i, 3)}`], { resultat: true })],
      [`c) ${eq(`${v('n_St')} = ${p.n} /min : ${fmt(i, 3)} ${w(n, 1)} /min`)}. Der Steg dreht gleich herum wie das Sonnenrad.`, mitZeilen(B, [`n_St = ${p.n} : ${fmt(i, 3)} ${w(n, 1)} /min`], { resultat: true })],
      [`Kontrolle nur mit Zähnen: In ${zs + zh} Umdrehungen der Sonne macht der Steg ${zs}. ${eq(`${p.n} · ${zs} : (${zs} + ${zh}) ${w(n, 1)} /min`)}. Gleicher Wert.`, mitZeilen(B, [`${p.n} · ${zs} : ${zs + zh} ${w(n, 1)} /min`])],
    ]);
  },

  g31: (p: { z: [number, number]; n: number }) => {
    const [zs, zp] = p.z, zh = zs + 2 * zp, i = zh / zs, n = (p.n * zs) / zh, B = bildVon('g31', p), O: Bild = () => planet({ fest: 'steg', an: ['sonne'] });
    return E([
      [gegGes(`Steg fest, z_S = ${zs}, z_P = ${zp}, Sonnenrad ${v(`n_S = ${p.n} /min`)}`, 'a) i, b) n_H, c) Drehrichtung des Hohlrads'), O],
      [`z_H fehlt noch. Quer durch das Getriebe liegen Planet, Sonne, Planet: ${eq(`z_H = ${zs} + 2 · ${zp} = ${zh}`)}.`, mitZeilen(rahmen(O, [277, 68, 86, 244]), [`z_H = ${zs} + 2 · ${zp} = ${zh}`])],
      ['Der Steg steht, also stehen die Achsen der Planeten. Sie drehen nur an Ort. Das ist ein normales Rädergetriebe mit Zwischenrädern.', ring(O, ...PLAN)],
      [`a) Zwischenräder ändern i nicht. Es zählen nur das erste und das letzte Rad: ${eq(`i = ${zh} : ${zs} ${w(i, 3)}`)}. Ohne «+ 1», denn der Steg dreht nicht.`, mitZeilen(O, [`i = z_H : z_S = ${zh} : ${zs} ${w(i, 3)}`], { resultat: true })],
      [`b) ${eq(`${v('n_H')} = ${p.n} : (${zh} : ${zs}) = ${p.n} · ${zs} : ${zh} ${w(n, 1)} /min`)}.`, mitZeilen(O, [`n_H = ${p.n} · ${zs} : ${zh} ${w(n, 1)} /min`], { resultat: true })],
      [`c) Das Planetenrad wirkt wie eine Wippe um seine feste Mitte. Unten geht es nach rechts, oben nach links. Das Hohlrad dreht in ${antwort('g31', p, 2)}.`, rollbild(-1, 0, 1)],
      [`Kontrolle: Am Sonnenrad laufen ${eq(`${p.n} · ${zs} = ${fmt(p.n * zs)}`)} Zähne pro Minute vorbei. Am Hohlrad ${eq(`${fmt(n, 1)} · ${zh} ${w(n, 1)[0]} ${fmt(p.n * zs)}`)}. Gleich viele, das muss so sein.`, mitZeilen(B, [`${p.n} · ${zs} = ${fmt(p.n * zs)}`, `${fmt(n, 1)} · ${zh} ${w(n, 1)[0]} ${fmt(p.n * zs)}`])],
    ]);
  },

  g32: (p) => E([
    ['Zähle bei jeder Frage: Wie viele Teile sind festgelegt? Fest, angetrieben oder verbunden. Ein Planetengetriebe braucht genau zwei Vorgaben.', bildVon('g32', p)],
    ['a) Nur das Sonnenrad treibt. Der Abtrieb hängt an der Maschine und leistet Widerstand. Kein Teil stützt die Planeten ab. Sie weichen aus.', notiz(ring(() => planet({ an: ['sonne'], dreh: { sonne: 1 } }), ...PLAN), [14, 40, 'nichts hält'])],
    [`Darum kommt am Abtrieb keine Kraft an: ${antwort('g32', p, 0)}. Rückwärts ginge es erst, wenn eine Bremse den Steg festhält.`, tafel([['Bremse hält', 'Wirkung'], ['nichts', 'Leerlauf'], ['Hohlrad', 'ins Langsame'], ['Steg', 'rückwärts']], [220, 260], [1])],
    ['b) Sonnenrad und Steg sind gekuppelt. Beide drehen gleich schnell. Dann können die Planeten nicht mehr auf dem Sonnenrad abrollen.', () => planet({ an: ['sonne', 'steg'], dreh: { sonne: 1, steg: 1 } })],
    [`Die Planeten stecken fest und nehmen auch das Hohlrad mit. Also: ${antwort('g32', p, 1)}.`, () => planet({ an: ['sonne', 'steg'], dreh: { sonne: 1, steg: 1, hohlrad: 1 } })],
    ['«Das Hohlrad dreht rückwärts» passt nicht: Dafür müsste der Steg stehen. Hier dreht er mit. Im Auto ist das der direkte Gang.', rollbild(1, 1, 1)],
  ]),

  g33: (p) => E([
    ['Stell dir das Auto in der Kurve von oben vor. Fahren beide Räder den gleich langen Weg?', bildVon('g33', p)],
    ['Beide Räder brauchen für die Kurve gleich viel Zeit. Das äussere Rad fährt aber auf dem grösseren Kreis.', kurve('aussen')],
    [`a) Mehr Weg in gleicher Zeit heisst mehr Umdrehungen: ${antwort('g33', p, 0)}.`, kurve()],
    ['Mit einer starren Achse müssten beide Räder gleich schnell drehen. Dann würde ein Rad über die Strasse rutschen. Gleich schnell passt nur geradeaus.', kurve('innen')],
    ['b) Das Tellerrad dreht den Käfig. Der Käfig schiebt die Ausgleichsräder in ihrer Mitte. Links und rechts drücken sie mit gleicher Kraft auf die Achswellenräder.', rahmen(() => differential(), [284, 136, 42, 88], [394, 136, 42, 88])],
    [`Das ist wie bei einem Waagebalken: gleiche Hebel, gleiche Kraft. Also Moment ${antwort('g33', p, 1)}. «Mehr auf das Rad mit Haftung» kann nur eine Sperre.`, rahmen(() => differential(), [318, 110, 84, 46], [318, 188, 84, 44])],
  ]),

  g34: (p: { n1: number; zk: number; zt: number; d: number }) => {
    const nK = (p.n1 * p.zk) / p.zt, n2 = nK + p.d, n3 = nK - p.d, B = bildVon('g34', p), a = fmt(nK), b = fmt(n2), c = fmt(n3);
    return E([
      [gegGes(`${v(`n₁ = ${p.n1} /min`)}, Kegelrad z = ${p.zk}, Tellerrad z = ${p.zt}, ${v(`n₂ = ${b} /min`)}`, 'a) Käfig n_K, b) Abtrieb 2 n₃'), B],
      [formelZeile(['n_K = n₁ · z_Kegelrad : z_Tellerrad', 'n₂ + n₃ = 2 · n_K']), B],
      ['Erste Übersetzung: Das kleine Kegelrad treibt das grosse Tellerrad. Das Tellerrad ist am Käfig festgeschraubt. Beide drehen also gleich schnell.', rahmen(B, [194, 122, 44, 116], [232, 206, 302, 48])],
      [`a) Treibend durch getrieben: ${eq(`${v('n_K')} = ${p.n1} · ${p.zk} : ${p.zt} ${w(nK)} /min`)}. Der Käfig dreht langsamer als die Antriebswelle.`, mitZeilen(B, [`n_K = ${p.n1} · ${p.zk} : ${p.zt} ${w(nK)} /min`], { resultat: true })],
      ['Im Käfig gleichen die Ausgleichsräder aus. Was ein Rad schneller wird, wird das andere langsamer. Der Käfig ist immer der Mittelwert.', rahmen(B, [284, 136, 42, 88], [394, 136, 42, 88])],
      [`b) Umstellen: n₂ auf die andere Seite. ${eq(`${v('n₃')} = 2 · ${a} − ${b} = ${v(`${c} /min`)}`)}.`, mitZeilen(B, [`n₃ = 2 · ${a} − ${b} = ${c} /min`], { resultat: true })],
      [`Kontrolle: Abtrieb 1 ist ${p.d} /min schneller als der Käfig, Abtrieb 2 ist ${p.d} /min langsamer. Beide Abstände sind gleich. n_K liegt genau in der Mitte.`, strahl(`n₃ = ${c}`, `n_K = ${a}`, `n₂ = ${b}`, String(p.d))],
    ]);
  },

  g35: (p: { nK: number }) => {
    const B = bildVon('g35', p), n2 = 2 * p.nK;
    return E([
      [gegGes(`${v(`n_K = ${p.nK} /min`)}, ein Rad steht: ${v('n₃ = 0')}`, 'a) n₂ des freien Rads, b) warum das Auto kaum wegkommt'), B],
      ['Der Käfig dreht weiter. Abtrieb 2 steht. Die Ausgleichsräder rollen jetzt auf dem stehenden Achswellenrad ab.', rahmen(B, [318, 188, 84, 44])],
      ['Sie nehmen das andere Achswellenrad mit. Es bekommt die Drehung des Käfigs und das Abrollen dazu.', rahmen(B, [318, 110, 84, 46])],
      [`a) ${eq(`${v('n₂')} = 2 · ${p.nK} − 0 = ${v(`${n2} /min`)}`)}. Das freie Rad dreht doppelt so schnell wie der Käfig.`, mitZeilen(B, [`n₂ = 2 · ${p.nK} − 0 = ${n2} /min`], { resultat: true })],
      [`Kontrolle: Der Käfig muss der Mittelwert sein. ${eq(`(${n2} + 0) : 2 = ${p.nK} /min`)}. Das stimmt.`, strahl('n₃ = 0', `n_K = ${p.nK}`, `n₂ = ${n2}`, String(p.nK))],
      ['b) Auf Eis findet das Rad fast keinen Halt. Es braucht nur wenig Moment, bis es durchdreht. Mehr als dieses kleine Moment entsteht dort nicht.', tafel([['Rad', 'Haftung', 'Moment'], ['auf Eis', 'klein', 'klein'], ['auf festem Boden', 'gross', 'auch nur klein']], [220, 140, 200], [1, 2])],
      [`Das Differential teilt gleich auf. ${antwort('g35', p, 1)}. «Das Rad auf Eis bekommt das ganze Moment» stimmt nicht: Es bekommt nur die ganze Drehzahl.`, rahmen(B, [284, 136, 42, 88], [394, 136, 42, 88])],
    ]);
  },

  g55: (p) => {
    const B = bildVon('g55', p), ein = PLAN.map(([x, y]) => [CX + (x - CX) * (48 / 84), CY + (y - CY) * (48 / 84), 13] as [number, number, number]);
    return E([
      ['Zähle zuerst: An wie vielen Stellen greift das Sonnenrad gleichzeitig ein? Bei einem normalen Radpaar ist es nur eine.', B],
      ['Hier sind es drei Eingriffe. Jeder trägt etwa einen Drittel der Umfangskraft.', ring(B, ...ein)],
      [`b) Der Grund ist also: ${antwort('g55', p, 1)}. Mit Reibung hat das nichts zu tun, die Zähne greifen formschlüssig.`, ring(B, ...ein)],
      [`a) Kleine Kraft pro Zahn erlaubt kleine Räder. Das gibt den Vorteil: ${antwort('g55', p, 0)}.`, tafel([['', 'Stirnradpaar', 'Planetengetriebe'], ['Eingriffe Sonne/Ritzel', '1', '3'], ['Kraft pro Eingriff', 'ganz', 'etwa ein Drittel'], ['An- und Abtrieb', 'versetzt', 'auf einer Achse']], [230, 160, 200], [2])],
      ['«Wenige Einzelteile» stimmt nicht. Zähle: ein Sonnenrad, drei Planetenräder mit Lagern, ein Steg, ein Hohlrad.', ring(B, [CX, CY, 54], ...PLAN, [CX, CY, 150])],
      [`c) Ist ein Planet nur wenig zu klein, trägt er nicht mit. Alle Teile müssen sehr genau sein. Nachteil: ${antwort('g55', p, 2)}.`, ring(B, ...PLAN)],
    ]);
  },
};
