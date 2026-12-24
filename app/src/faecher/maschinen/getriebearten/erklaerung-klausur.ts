// Bild-Erklärung: Probeklausur Getriebe (gk1–gk9).
import { blockBox } from './erklaerung-schalten';
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { reihe } from '../uebersetzung/bilder';
import { antwort, bildVon, kasten, kurve, lagen, mitAchsen, rahmen, ring, tafel, w } from './erklaerung-bilder';
import { getriebe } from './bilder';
import { energie, malteser, planBloecke } from './mw/bilder';
import { differential, planet } from './planeten';
import { kupplung, schieberad, darstellung } from './schaltgetriebe';
import { reibrad } from './stufenlos';
import { wellFront } from './wellgetriebe';

/** Aussagen gk6, gleiche Reihenfolge wie OHNE in klausur.ts: Begründung und Bild. */
const OHNE: [string, Bild][] = [
  ['Ins Langsame übersetzt heisst: kleine Drehzahl, grosses Drehmoment. Eine Übersetzung reicht hier. Schalten muss man nicht.', tafel([['i = 5', 'Antrieb', 'Abtrieb'], ['Drehzahl', '1500 /min', '300 /min'], ['Drehmoment', '10 N·m', '50 N·m']], [180, 170, 170], [2])],
  ['Bei i = 6 hat das grosse Rad schon sechsmal so viele Zähne. Grösser wird es unhandlich. Dann nimmt man eine zweite Stufe.', () => reihe({ zs: [17, 102], cw: true, oben: ['klein', 'gross'] })],
  ['Rechne nach: Ein Ritzel mit 17 Zähnen bräuchte ein Rad mit 1700 Zähnen. Bis etwa 100 schafft die Schnecke. Stirnräder gehen bis etwa 6.', tafel([['Getriebe', 'i pro Stufe'], ['Stirnrad', 'bis etwa 6'], ['Schnecke', 'bis etwa 100']], [240, 220], [2])],
  ['Die Achsen kreuzen sich mit Abstand. Die Zähne der Schnecke liegen flach. Drückt das Rad dagegen, klemmt es. So steht es im Buch.', mitAchsen('schnecke')],
  ['Ein Gang ist ein Zahn, der sich um die Schnecke wickelt. Nach einer Umdrehung ist er um eine Teilung weiter. Bei zwei Gängen sind es zwei Zähne.', () => getriebe('schnecke')],
  ['Verlängere beide Achsen: Sie treffen sich in einem Punkt, normalerweise im rechten Winkel. Denk an den Winkelschleifer.', mitAchsen('kegel')],
  ['Die Achsen von Kegelrädern schneiden sich. Parallele Wellen gehören zum Stirnradgetriebe.', lagen('schneiden')],
  ['Pro Umdrehung rückt der dünne Innenring nur um wenige Zähne. Das gibt in einer Stufe so grosse Übersetzungen.', () => wellFront(0)],
  ['Angeflanscht heisst angeschraubt. Motor und Getriebe kommen als eine Einheit. Aussen dreht die Welle schon langsam.', kasten(['Motor', 'Getriebe', 'Maschine'], 1)],
  ['Ein Getriebe wandelt nur um. Durch Reibung geht sogar etwas Leistung verloren. Die Energie kommt aus dem Motor.', kasten(['Netz', 'Motor', 'Getriebe', 'Maschine'], 1)],
];
const RAD3: [number, number, number][] = [-90, 30, 150].map((g) => [320 + 84 * Math.cos((g * Math.PI) / 180), 190 + 84 * Math.sin((g * Math.PI) / 180), 41]);
const PL: Bild = () => planet({ fest: null, legende: false });
/** Aussagen gk8, gleiche Reihenfolge wie PLAN in klausur.ts. */
const PLAN: [string, Bild][] = [
  ['Prüfe am Bild: Sonnenrad in der Mitte, Hohlrad aussen, dazwischen drei Planetenräder. Der Steg hält sie zusammen.', () => planet({ nummern: true, legende: false })],
  ['Zähle die Eingriffe am Sonnenrad: Es sind drei. Jeder trägt etwa einen Drittel. Darum genügen kleine Räder.', ring(PL, ...RAD3)],
  ['Das Wort «immer» macht die Aussage falsch. Man kann auch den Steg oder das Sonnenrad festhalten.', () => planet({ fest: 'steg', an: ['sonne'], dreh: { sonne: 1, planet: -1, hohlrad: -1 } })],
  ['Bremsen und Kupplungen halten verschiedene Teile fest. Jedes Mal entsteht ein anderer Gang, ohne dass man Räder verschiebt.', tafel([['fest', 'Antrieb', 'Abtrieb', 'Wirkung'], ['Hohlrad', 'Sonne', 'Steg', 'stark langsam'], ['Sonne', 'Hohlrad', 'Steg', 'wenig langsam'], ['Steg', 'Sonne', 'Hohlrad', 'rückwärts']], [130, 140, 140, 190])],
  ['In der Kurve drehen Käfig, Ausgleichsräder und beide Achswellen zugleich. Kein Teil ist am Gehäuse festgehalten.', rahmen(() => differential(), [262, 92, 196, 150])],
  ['Die Ausgleichsräder drücken links und rechts mit gleicher Kraft. Das gilt auch, wenn ein Rad schneller dreht.', rahmen(() => differential(), [318, 110, 84, 46], [318, 188, 84, 44])],
  ['Gerade umgekehrt: In der Kurve muss das äussere Rad schneller drehen. Gleich ist das Drehmoment, nicht die Drehzahl.', kurve('aussen')],
  ['Damit alle Planeten gleich tragen, müssen viele Teile sehr genau sein. Das kostet. Klein und stark ist es, billig nicht.', ring(PL, ...RAD3, [320, 190, 54])],
];
const AB = 'abcd';
const urteil = (id: string, p: { i: number[] }, liste: [string, Bild][], thema: string[]) =>
  p.i.map((k, n): [string, Bild] => [`${AB[n]}) ${thema[k]}: ${antwort(id, p, n)}. ${liste[k][0]}`, liste[k][1]]);

export const KLAUSUR_SCHRITTE: SchrittMap = {
  gk1: (p) => E([
    ['Drei Fragen: Wo sitzt es? Was geht hindurch? Was verändert es? Denk an eine bekannte Maschine, zum Beispiel einen Winkelschleifer.', bildVon('gk1', p)],
    [`a) Der Motor dreht schnell. Die Scheibe braucht eine andere Drehzahl. Das Getriebe sitzt also ${antwort('gk1', p, 0)}.`, kasten(['Motor', 'Getriebe', 'Schleifscheibe'], 1)],
    [`b) Alles, was die Scheibe zum Schleifen braucht, muss durch das Getriebe: ${antwort('gk1', p, 1)}.`, tafel([['geht hindurch', 'am Beispiel'], ['Kraft', 'drückt von Zahn zu Zahn'], ['Bewegung', 'Drehen der Wellen'], ['Energie', 'vom Motor zur Scheibe'], ['Leistung', 'Energie pro Sekunde']], [200, 300])],
    ['«Strom und Spannung» ist falsch. Der Strom endet im Motor. Ab dort geht es mechanisch weiter.', kasten(['Strom', 'Motor', 'Getriebe', 'Scheibe'], 1)],
    ['c) Vergleiche Antriebswelle und Abtriebswelle. Drehen sie gleich herum? Zeigen sie gleich? Wie weit liegen sie auseinander?', mitAchsen('stirn')],
    [`Diese drei Dinge sind die Grundfunktionen: ${antwort('gk1', p, 2)}. Modul und Zähnezahl sind nur Masse der Räder.`, tafel([['Grundfunktion', 'Beispiel'], ['Bewegungsrichtung', 'Zahnradpaar'], ['Achsrichtung', 'Kegelräder, 90°'], ['Achsdistanz', 'Kette, Riemen']], [240, 260])],
  ]),

  gk2: (p: { z: number[] }) => {
    const [a, z, b] = p.z, B = bildVon('gk2', p), ohne: Bild = () => reihe({ zs: [a, b], cw: true, oben: ['z_1', 'z_2'] }), mit: Bild = () => reihe({ zs: p.z, cw: true, oben: ['z_1', 'Zwischenrad', 'z_2'] });
    return E([
      ['Teile die drei Räder in zwei Eingriffe. Links greift z_1 ins Zwischenrad. Rechts greift das Zwischenrad in z_2.', B],
      [`Erster Eingriff: Das Zwischenrad wird getrieben. ${eq(`i = ${z} : ${a}`)}. Zweiter Eingriff: Jetzt treibt es selbst. ${eq(`i = ${b} : ${z}`)}.`, mitZeilen(B, [`links ${z} : ${a}`, `rechts ${b} : ${z}`])],
      [`Multipliziert kommt ${z} einmal oben und einmal unten vor. Es kürzt sich weg: ${eq(`i = ${b} : ${a} ${w(b / a, 3)}`)}. a) Also: ${antwort('gk2', p, 0)}.`, mitZeilen(B, [`${z} : ${a} · ${b} : ${z} = ${b} : ${a} ${w(b / a, 3)}`], { resultat: true })],
      ['b) Zuerst ohne Zwischenrad: Zwei Räder im Eingriff drehen immer gegeneinander.', ohne],
      [`Mit Zwischenrad wird die Richtung zweimal gewechselt. Zweimal umkehren gibt wieder die erste Richtung: ${antwort('gk2', p, 1)}.`, mit],
      ['Die Grösse des Zwischenrads ändert daran nichts. Es zählt nur, wie viele Räder in der Reihe sind. Bei drei dreht das letzte wie das erste. Bei vier, wie hier, dreht es wieder dagegen.', () => reihe({ zs: [a, z, z, b], cw: true, oben: ['1', '2', '3', '4'] })],
    ]);
  },

  gk3: (p) => {
    const H: Bild = () => energie('hydraulisch'), P: Bild = () => energie('pneumatisch');
    return E([
      ['Merke dir den Unterschied: Pneumatik arbeitet mit Luft, Hydraulik mit Öl. Was kann Luft besser, was kann Öl besser?', H],
      [`a) Luft ist leicht und strömt schnell durch die Leitungen. Pneumatik nimmt man, wenn ${antwort('gk3', p, 0)}.`, rahmen(P, [124, 50, 128, 100])],
      [`b) Öl lässt sich fast nicht zusammendrücken. Man kann es unter sehr hohen Druck setzen. Hydraulik nimmt man, wenn ${antwort('gk3', p, 1)}.`, rahmen(H, [124, 50, 128, 100])],
      ['c) Folge der gestrichelten Leitung. Beim Öl führt sie zurück in den Behälter. Öl darf nicht auslaufen.', rahmen(H, [218, 212, 150, 130])],
      [`Die gebrauchte Luft bläst man einfach ins Freie: ${antwort('gk3', p, 2)}.`, rahmen(P, [226, 208, 200, 38])],
      ['«Höhere Kräfte als die Hydraulik» ist genau verkehrt. Merke: Luft schnell, Öl stark.', tafel([['', 'Pneumatik', 'Hydraulik'], ['Träger', 'Luft', 'Öl'], ['Stärke', 'schnell', 'grosse Kraft'], ['Rückleitung', 'nein', 'ja']], [170, 180, 180], [2])],
    ]);
  },

  gk4: (p) => E([
    ['Das Bild hilft bei a). Der linke Teil dreht gleichmässig. Was macht der rechte, wenn der Zapfen den Schlitz verlässt?', bildVon('gk4', p)],
    [`a) Der rechte Teil bleibt stehen, der linke dreht weiter. Das ist ungleichförmig: ${antwort('gk4', p, 0)}. Stirn- und Kegelräder drehen immer gleichmässig mit.`, () => malteser(4, { lage: 'rast', text: 'Stillstand, obwohl der Treiber dreht' })],
    [`b) Frage: Wie wird die Kraft von Rad zu Rad gebracht? Direkt über Zähne, über Riemen oder Kette, oder durch Reibung: ${antwort('gk4', p, 1)}.`, tafel([['Gruppe', 'Übertragung'], ['Zahnradgetriebe', 'Zähne direkt'], ['Hüllgetriebe', 'Riemen oder Kette'], ['Reibradgetriebe', 'Anpressen und Reibung']], [230, 290])],
    ['«Zahnrad, Kette, Riemen» ist falsch. Kette und Riemen umhüllen beide die Räder. Sie sind zusammen eine Gruppe.', tafel([['Gruppe', 'Beispiele'], ['Zahnradgetriebe', 'Stirnrad, Kegelrad, Schnecke'], ['Hüllgetriebe', 'Riemen, Kette'], ['Reibradgetriebe', 'Scheibe mit Reibring']], [220, 320], [2])],
    [`c) Am magenta Punkt sind keine Zähne. Das Drehmoment geht ${antwort('gk4', p, 2)}.`, ring(() => reibrad(120, 180), [150, 250, 14])],
    [`d) Der Motor lässt sich verschieben. Dann läuft der Ring auf einem anderen Durchmesser, ohne Stufen dazwischen: ${antwort('gk4', p, 3)}.`, () => reibrad(210, 180)],
  ]),

  gk5: (p: { z1: number; z2: number; n1: number; M1: number }) => {
    const i = p.z2 / p.z1, n2 = p.n1 / i, M2 = p.M1 * i, B = bildVon('gk5', p), R: Bild = () => reihe({ zs: [p.z1, p.z2], cw: true, unten: [`n_1 = ${p.n1}/min`, `n_2 ${w(n2, 1)}/min`] });
    return E([
      [gegGes(`${v(`n_1 = ${p.n1} /min`)}, z_1 = ${p.z1}, z_2 = ${p.z2}, ${m(`M_1 = ${p.M1} Nm`)}, ohne Verluste`, 'a) i, b) n_2, c) M_2, d) Art der Übersetzung'), B],
      ['Das kleine Rad treibt. Schätze zuerst: Das grosse Rad muss langsamer drehen. Dafür wird sein Drehmoment grösser.', () => reihe({ zs: [p.z1, p.z2], cw: true, oben: ['treibt', 'getrieben'] })],
      [`a) Getrieben durch treibend: ${eq(`i = ${p.z2} : ${p.z1} ${w(i, 3)}`)}.`, mitZeilen(B, [`i = ${p.z2} : ${p.z1} ${w(i, 3)}`], { resultat: true })],
      [`b) ${eq(`${v('n_2')} = ${p.n1} /min : (${p.z2} : ${p.z1}) = ${p.n1} · ${p.z1} : ${p.z2} ${w(n2, 1)} /min`)}. Langsamer als n_1, wie geschätzt.`, mitZeilen(R, [`n_2 = ${p.n1} · ${p.z1} : ${p.z2} ${w(n2, 1)} /min`], { resultat: true })],
      [`c) Ohne Verluste steigt das Drehmoment im gleichen Verhältnis: ${eq(`${m('M_2')} = ${p.M1} Nm · ${p.z2} : ${p.z1} ${w(M2, 1)} Nm`)}.`, mitZeilen(R, [`M_2 = ${p.M1} · ${p.z2} : ${p.z1} ${w(M2, 1)} Nm`], { resultat: true })],
      [`d) i ist grösser als 1, die Drehzahl sinkt: Übersetzung ${antwort('gk5', p, 3)}.`, tafel([['', 'Antrieb', 'Abtrieb'], ['n in 1/min', fmt(p.n1), fmt(n2, 1)], ['M in Nm', fmt(p.M1), fmt(M2, 1)]], [170, 170, 170], [1])],
      [`Kontrolle: Die Leistung muss gleich bleiben, also auch n · M. ${eq(`${p.n1} · ${p.M1} = ${fmt(p.n1 * p.M1)}`)} und ${eq(`${fmt(n2, 1)} · ${fmt(M2, 1)} ≈ ${fmt(Number((n2 * M2).toPrecision(3)))}`)}. Das passt.`, mitZeilen(R, [`n_1 · M_1 = ${fmt(p.n1 * p.M1)}`, `n_2 · M_2 ≈ ${fmt(Number((n2 * M2).toPrecision(3)))}`])],
    ]);
  },

  gk6: (p: { i: number[]; a: 'stirn' | 'kegel' | 'schnecke' }) => E([
    ['Such in jeder Aussage das Wort, das sie prüfbar macht: eine Zahl, die Lage der Wellen oder eine Eigenschaft. Prüfe nur dieses Wort.', bildVon('gk6', p)],
    ...urteil('gk6', p, OHNE, ['Grosses Drehmoment, kleine Drehzahl', 'Stirnrad bis i = 6', 'Stirnrad bis i = 100', 'Schnecke: kreuzend, selbsthemmend', 'Schnecke: ein Zahn pro Gang', 'Kegelrad: 90°', 'Kegelrad: parallel', 'Harmonic Drive: 30 bis 320', 'Getriebemotor: Motor mit Getriebe', 'Getriebemotor erzeugt Energie']),
  ]),

  gk7: (p) => {
    const S: Bild = () => schieberad(2, { fluss: false }), K: Bild = () => kupplung(2, { fluss: false });
    return E([
      ['Achte auf die blauen Pfeile im Plan. Sie zeigen, was sich verschieben lässt. Welche Bauart ist das?', bildVon('gk7', p)],
      [`a) Der Block gleitet auf der Keilwelle, bis zwei Räder übereinander stehen: ${antwort('gk7', p, 0)}.`, rahmen(S, blockBox(2))],
      ['Warum gerade Zähne? Der Zahn gleitet geradeaus in die Lücke. Ein schräger Zahn müsste sich dabei drehen und drückt den Block zur Seite.', rahmen(() => planBloecke([2]), [268, 12, 82, 150])],
      [`b) Hier bleibt jedes Rad an seinem Platz. Die Losräder drehen mit, bis eine Kupplung eines mit der Welle verbindet: ${antwort('gk7', p, 1)}.`, rahmen(K, [282, 142, 40, 66])],
      ['c) Drei Fragen braucht es, um ein Getriebe zu verstehen: Wo sitzt was? Wie schnell dreht es? Welchen Weg nimmt die Kraft?', () => darstellung('kupplung', [[30, 60], [60, 30]], { zeige: ['plan', 'drehzahl', 'kraft'] })],
      [`Zu jeder Frage gehört ein Bild: ${antwort('gk7', p, 2)}. Eine Stückliste zeigt dir nur, welche Teile du bestellen musst.`, tafel([['Frage', 'Bild'], ['Wo sitzt was?', 'Getriebeplan'], ['Wie schnell?', 'Drehzahlbild'], ['Welcher Weg?', 'Kraftflussbild']], [230, 240])],
    ]);
  },

  gk8: (p: { i: number[] }) => E([
    ['Trenne die zwei Getriebe. Beim Planetengetriebe ist meist ein Teil fest. Beim Differential dürfen alle drehen. Achte auf Wörter wie «immer».', bildVon('gk8', p)],
    ...urteil('gk8', p, PLAN, ['Teile des Planetengetriebes', 'Last auf mehrere Räder verteilt', 'Hohlrad immer fest', 'Einsatz im Automatikgetriebe', 'Differential: Alles kann drehen', 'Differential: Moment gleichmässig', 'Differential: Räder immer gleich schnell', 'Planetengetriebe einfach und billig']),
  ]),

  gk9: (p: { z1: number; n1: number; z2: number; z3: number; m: number }) => {
    const n2 = (p.n1 * p.z1) / p.z2, d3 = p.m * p.z3, vf = Math.PI * d3 * n2, B = bildVon('gk9', p), S = (Math.PI * d3 * p.z1) / p.z2;
    return E([
      [gegGes(`Schnecke z_1 = ${p.z1}, ${v(`n_1 = ${p.n1} /min`)}, Schneckenrad z_2 = ${p.z2}, Ritzel z_3 = ${p.z3}, ${l(`m = ${fmt(p.m)} mm`)}`, 'a) n_2, b) Vorschub v_f, c) Einsatz'), B],
      ['Folge der Bewegung: Die Schnecke dreht das grosse Rad. Auf derselben Welle sitzt das kleine Ritzel. Es schiebt die Zahnstange der Spindel.', kasten(['Schnecke', 'Rad', 'Ritzel', 'Spindel'], 3)],
      [`a) Pro Umdrehung schiebt die Schnecke ${p.z1 === 1 ? 'einen Zahn' : 'zwei Zähne'} weiter. Die Gangzahl zählt also wie eine Zähnezahl.`, rahmen(B, [122, 104, 64, 152])],
      [`${eq(`${v('n_2')} = ${p.n1} /min · ${p.z1} : ${p.z2} ${w(n2, 3)} /min`)}. Das Ritzel dreht gleich schnell, denn es sitzt auf derselben Welle.`, mitZeilen(ring(B, [270, 180, 100]), [`n_2 = ${p.n1} · ${p.z1} : ${p.z2} ${w(n2, 3)} /min`], { resultat: true })],
      [`b) Durchmesser des Ritzels: ${eq(`${l('d_3')} = ${fmt(p.m)} mm · ${p.z3} = ${l(`${fmt(d3)} mm`)}`)}. In einer Umdrehung rollt es um seinen Umfang π · d_3 ab.`, mitZeilen(ring(B, [270, 180, 44]), [`d_3 = ${fmt(p.m)} · ${p.z3} = ${fmt(d3)} mm`])],
      [`Mal die Drehzahl gibt den Weg pro Minute: ${eq(`${v('v_f')} = π · ${fmt(d3)} mm · ${p.n1 * p.z1} : ${p.z2} /min ≈ ${v(`${fmt(vf, 1)} mm/min`)}`)}. Rechne mit dem Bruch, dann rundest du nur einmal.`, mitZeilen(rahmen(B, [312, 34, 84, 334]), [`v_f = π · ${fmt(d3)} · ${p.n1 * p.z1} : ${p.z2} ≈ ${fmt(vf, 1)} mm/min`], { resultat: true })],
      [`Kontrolle über eine einzige Schneckenumdrehung: Weg ${eq(`π · ${fmt(d3)} · ${p.z1} : ${p.z2} ≈ ${fmt(S, 4)} mm`)}. Mal ${p.n1} Umdrehungen: ${eq(`${fmt(S, 4)} · ${p.n1} ≈ ${fmt(vf, 1)} mm/min`)}.`, mitZeilen(B, [`${fmt(S, 4)} mm · ${p.n1} ≈ ${fmt(vf, 1)} mm/min`])],
      [`c) Die Schnecke übersetzt stark ins Langsame und hemmt sich selbst. Das passt zu langsamen, genauen oder hebenden Antrieben: ${antwort('gk9', p, 2)}. Ventilatoren und Schleifspindeln drehen schnell.`, () => getriebe('schnecke')],
    ]);
  },
};
