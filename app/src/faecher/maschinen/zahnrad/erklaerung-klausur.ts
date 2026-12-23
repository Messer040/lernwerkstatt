// Bild-Erklärung Probeklausur Zahnräder (zk1–zk10).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, type Bild } from '../../../core/schritte';
import type { ChoiceAsk } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { ART, getriebeUebersicht, type Art } from '../getriebearten/bilder';
import { KLAUSUR } from './klausur';
import * as B from './mw/bilder';
import { X, abgerollt, achsen, antwort, eingriffsfeld, grundlinie, liste, mm2, mm3, mmr, mmx, rz, schnitt, stuecke, teilkreise, zahnreihen, zl } from './erklaerung-bilder';
import { NACH_ZEILEN, VOR_ZEILEN } from './erklaerung-arten';

const PI = Math.PI;
const R = (id: string, p: unknown, i = 0) => antwort(KLAUSUR, id)(p, i);
const fragen = (id: string, p: unknown) => KLAUSUR.find((t) => t.id === id)!.asks(p) as ChoiceAsk[];
/** Richtig-oder-falsch-Fragen: je Aussage ein Schritt mit eigenem Bild. */
const aussagen = (id: string, p: unknown, A: [string, string, Bild][]): [string, Bild][] => fragen(id, p).map((a) => {
  const u = A.find(([t]) => a.k.slice(3).startsWith(t))!;
  return [`${a.k}<br><b>${a.a === 0 ? 'Richtig' : 'Falsch'}.</b> ${u[1]}`, u[2]];
});

const BAU: Record<Art, [string, string]> = {
  stirn: ['Zwei Räder liegen übereinander, die Zähne sitzen aussen am Umfang (Stirnseite).', 'Die orangen Achsen haben überall den gleichen Abstand.'],
  kegel: ['Beide Räder sind schräg wie Kegel. Ihre Kanten zielen auf den Punkt S.', 'Die orangen Achsen treffen sich im Punkt S.'],
  schraube: ['Zwei Zahnräder mit schrägen Zähnen. Unten sitzt ein kurzes Rad, keine lange Schraube.', 'Eine Achse zeigt aus dem Blatt heraus (Punkt), die andere läuft quer darunter vorbei.'],
  schnecke: ['Unten sitzt eine Schnecke. Sie sieht aus wie eine Schraube und treibt ein grosses Rad.', 'Eine Achse zeigt aus dem Blatt heraus (Punkt), die andere läuft quer darunter vorbei.'],
};
const NICHT: Record<Art, string> = {
  stirn: 'Beim Kegelradgetriebe würden sich die Achsen treffen. Hier treffen sie sich nie.',
  kegel: 'Schneiden ist nicht Kreuzen. Gekreuzte Achsen gehen aneinander vorbei, ohne sich zu berühren.',
  schraube: 'Die Lage ist gleich wie bei der Schnecke. Der Unterschied ist das untere Teil: hier ein Rad, dort eine lange Schraube.',
  schnecke: 'Die Lage ist gleich wie bei den Schraubenrädern. Verräter ist das untere Teil: Es sieht aus wie eine Schraube.',
};

const EB = { d: 'd', p: 'p', c: 'c', ha: 'h_a' };
const eb = (...h: string[]): Bild => hebe(() => B.eingriff(EB), ...h);
const DEFB: Record<string, [string, Bild]> = {
  teilkreis: ['Schlüsselwort ist «gedachter Kreis». Man sieht ihn am Rad nicht. Er geht mitten durch die Zähne, und dort berühren sich die Räder.', eb('d')],
  teilung: ['Schlüsselwort ist «von Zahn zu Zahn». Wichtig ist auch der Ort: auf dem Teilkreis. Weiter aussen wäre der Abstand grösser.', eb('p')],
  modul: ['Schlüsselwort ist «pro Zahn»: Man teilt den Durchmesser auf die Zähne auf. Der Modul ist eine Länge in mm und genormt.', stuecke({ n: 20, d: 'd', m: 'm = d : z', unten: 'z Stücke' })],
  kopfspiel: ['Schlüsselwort ist «Luft». Es ist der Spalt am Zahngrund, im Bild magenta. Ohne ihn würde der Kopf aufsitzen.', eb('c')],
  kopfhoehe: ['Schlüsselwort ist «vom Teilkreis nach aussen». Der Kopf ist genau einen Modul hoch, ohne Kopfspiel.', eb('h_a')],
};

const kr = (a: B.Verz): Bild => () => B.verzahnung(a, { kraefte: true });
const VZ: [string, string, Bild][] = [
  ['Geradverzahnte Stirnräder laufen leiser', 'Der gerade Zahn trifft auf ganzer Breite auf einmal auf. Das gibt Stösse. Gerade ist lauter, nicht leiser.', eingriffsfeld('gerade', 'gerade')],
  ['Schrägverzahnte Stirnräder erzeugen', 'Die Kraft steht senkrecht auf der schrägen Flanke. Ein Teil zeigt längs der Welle (waagrechter Pfeil). Das Lager muss ihn halten.', kr('schraeg')],
  ['Geradverzahnte Stirnräder haben geringe', 'Gerade Flanken wälzen sauber ab. Seitlich gleitet nichts. Das ist ihr Vorteil gegenüber schrägen Zähnen.', kr('gerade')],
  ['Schrägverzahnte Räder sind empfindlicher', 'Bei schrägen Zähnen tragen mehrere Zähne zugleich. Ein schlechter Zahn wird von den Nachbarn aufgefangen. Empfindlich sind die geraden.', eingriffsfeld('schraeg', 'schräg')],
  ['Pfeil- und Doppelschräg', 'Die zwei Hälften drücken gegeneinander. Beide Pfeile längs der Welle sind gleich gross. Nach aussen bleibt nichts übrig.', kr('pfeil')],
  ['Schrägverzahnte Räder eignen', 'Die Last geht weich von Zahn zu Zahn. Bei hoher Drehzahl kommen die Zähne sehr schnell, da zählt jeder vermiedene Stoss.', eingriffsfeld('schraeg', 'schräg')],
  ['Bei geradverzahnten Rädern sind stets', 'Hier trägt in der Eingriffszone meist nur ein Zahn, dafür auf ganzer Breite. Stets mehrere sind es bei der Schrägverzahnung.', eingriffsfeld('gerade', 'gerade')],
  ['Geradverzahnte Räder sind empfindlich', 'Der Zahn trägt fast allein. Ist er falsch geformt, schlägt er sofort an. Kein Nachbar gleicht das aus.', eingriffsfeld('gerade', 'gerade')],
];
const ku = (a: B.Kurve): Bild => grundlinie(() => B.kurve(a), a);
const EINSATZ: [string, string][] = [['Evolvente', 'Maschinen- und Fahrzeugbau'], ['Zykloide', 'mechanische Uhren']];
const FL: [string, string, Bild][] = [
  ['Die Evolvente entsteht, wenn eine Gerade', 'Der gelbe Kreis steht still, die Gerade rollt darauf ab. Wie ein gespannter Faden, der von der Rolle geht.', ku('evolvente')],
  ['Die Evolvente entsteht, wenn ein Kreis', 'Hier sind Bahn und Rollendes vertauscht. Rollt der Kreis auf der Geraden, entsteht die Orthozykloide.', ku('ortho')],
  ['Im Maschinen- und', 'Das Werkzeug ist einfach und günstig. Ein kleiner Fehler im Achsabstand stört kaum. Darum hat sich die Evolvente durchgesetzt.', liste('Einsatz', EINSATZ, 0)],
  ['Zykloidenverzahnungen', 'Die Zykloide gehört zur Feinwerktechnik. Das bekannteste Beispiel sind mechanische Uhren.', liste('Einsatz', EINSATZ, 1)],
  ['Die Flanken einer', 'Der Kopf entsteht aussen auf dem Kreis (Epizykloide, im Bild). Der Fuss entsteht innen im Kreis (Hypozykloide).', ku('epi')],
  ['Die Zahnflanke soll', 'Reibung kostet Energie, macht warm und verschleisst. Gegen das Rutschen helfen die Zähne selbst: Sie greifen formschlüssig.', () => B.eingriff()],
];

export const KLAUSUR_SCHRITTE: SchrittMap = {
  zk1: (p) => {
    const i = p.f[0] as number, j = p.f[1] === i ? (i + 1) % 4 : (p.f[1] as number), a = p.r[i] as Art, b = p.r[j] as Art, u = () => getriebeUebersicht(p.r);
    return E([
      ['Geh bei jedem Bild gleich vor. Zuerst: Wie liegen die beiden Achsen? Danach: Wie sehen die Räder aus?', u],
      [`Getriebe ${i + 1}: ${BAU[a][1]} b) Die Wellen: ${R('zk1', p, 1)}.`, achsen(u, i, a)],
      [`${BAU[a][0]} a) Name: ${R('zk1', p, 0)}. ${NICHT[a]}`, achsen(u, i, a)],
      [`Getriebe ${j + 1}: ${BAU[b][1]} d) Die Wellen: ${R('zk1', p, 3)}.`, achsen(u, j, b)],
      [`${BAU[b][0]} c) Name: ${R('zk1', p, 2)}. ${NICHT[b]}`, achsen(u, j, b)],
      ['In der Klausur schreibst du alle vier auf, immer Name <b>und</b> Wellenlage. Eine Tabelle spart Zeit und du vergisst nichts.', liste('Lösung 1 bis 4', (p.r as Art[]).map((x, n): [string, string] => [`${n + 1} ${ART[x].name}`, `Wellen ${ART[x].kurz}`]), [i, j], 330)],
    ], { falle: '«Schneiden» und «kreuzen» verwechseln. Nur beim Kegelrad treffen sich die Achsen.' });
  },
  zk2: (p) => E([
    ['Ein guter Satz sagt zwei Dinge: was es ist (Kreis, Abstand, Verhältnis) und wo man es findet. Suche jeden Begriff zuerst im Bild.', () => B.eingriff(EB)],
    ...(p.k as string[]).map((k, i): [string, Bild] => [`${fragen('zk2', p)[i].k}: ${R('zk2', p, i)}. ${DEFB[k][0]}`, DEFB[k][1]]),
    ['Kontrolle deiner Sätze: Teilung ist ein Abstand am Kreis, Kopfhöhe ein Abstand nach aussen, Kopfspiel ein Spalt. Wer das verwechselt, verliert den Punkt.', liste('In einem Wort', [['Teilkreis d', 'Kreis'], ['Teilung p', 'Abstand von Zahn zu Zahn'], ['Modul m', 'Durchmesser pro Zahn'], ['Kopfspiel c', 'Luft'], ['Kopfhöhe h_a', 'Höhe über dem Teilkreis']], -1, 200)],
  ]),
  zk3: (p) => E([
    ['a) fragt nach dem <b>Warum</b>, b) nach einem Wert. Überlege bei a): Was muss passen, damit ein Zahn in eine Lücke fällt?', () => B.eingriff({ c: 'c' })],
    [`Der Abstand von Zahn zu Zahn ist die Teilung ${eq(l('p') + ' = π · m')}. Sie hängt nur vom Modul ab. Gleicher Modul, gleiche Abstände.`, zahnreihen(2, 2, 'p = π · m', 'p = π · m')],
    [`Bei verschiedenem Modul laufen die Abstände auseinander. a) Also: ${R('zk3', p, 0)}`, zahnreihen(2, 2.5, 'm = 2 mm', 'm = 2,5 mm')],
    ['Gleiche Zähnezahlen braucht es nicht. Sonst gäbe es keine Übersetzung. Ein kleines und ein grosses Rad passen, wenn m gleich ist.', () => B.eingriff()],
    [`b) Das Kopfspiel ist nur ein kleiner Spalt am Zahngrund. Richtig ist ${R('zk3', p, 1)}. Im Unterricht rechnen wir mit 0,25 · m.`, hebe(() => B.eingriff({ c: 'c' }), 'c')],
    ['Ganz ohne Spalt (c = 0) sässe der Kopf auf dem Grund auf. Öl und Schmutz hätten keinen Platz, das Getriebe klemmt.', liste('Kopfspiel', [['c = 0', 'klemmt'], ['0,1 … 0,3 · m', 'richtig'], ['1 · m', 'Zahn zu lang, zu schwach']], 1, 200)],
  ]),
  zk4: (p) => E([
    ['Bei jeder Aussage hilft eine Frage: Trifft der Zahn auf einmal auf (gerade) oder nach und nach (schräg)? Daraus folgen Lärm, Kraft und Empfindlichkeit.', () => B.zweiRaeder(['gerade', 'schraeg'])],
    ...aussagen('zk4', p, VZ),
    ['Zum Merken als Tabelle. Jeder Vorteil der einen Art ist ein Nachteil der anderen.', liste('Vergleich', [['gerade', 'wenig Reibung, keine Axialkraft, laut'], ['schräg', 'leise, schnell, aber Axialkraft'], ['pfeil, doppelschräg', 'leise, Axialkraft hebt sich auf']], -1, 220)],
  ]),
  zk5: (p) => E([
    ['a) fragt nach etwas, das du im Auto <b>bemerkst</b>. b) fragt nach dem <b>Grund</b>. Beides hängt daran, wie ein Zahn in Eingriff kommt.', kr('schraeg')],
    ['Gerader Zahn im Rückwärtsgang: Die ganze Breite trifft im gleichen Moment auf. Jeder Zahn gibt einen kleinen Stoss, viele Stösse geben einen Ton.', eingriffsfeld('gerade', 'gerade')],
    [`a) Man merkt es ${R('zk5', p, 0)} Rutschen kann es nicht, das wäre die Kupplung.`, zl(() => B.verzahnung('gerade'), 'Stoss, Stoss, Stoss … = Heulton')],
    [`Schräger Zahn: Er gleitet von einer Seite her in die Eingriffszone. b) Der Grund für den ruhigen Lauf: ${R('zk5', p, 1)}`, eingriffsfeld('schraeg', 'schräg')],
    [`Die ${f('Axialkraft')} gibt es zwar auch bei schrägen Zähnen. Sie dämpft aber nichts. Sie ist der Preis und belastet die Lager.`, zl(kr('schraeg'), 'waagrechter Pfeil: Axialkraft')],
    ['In der Klausur zählt der ganze Satz mit «weil»: «Schräge Zähne laufen ruhiger, weil stets mehrere Zähne gleichzeitig im Eingriff sind.»', liste('Satzbau', [['Behauptung', 'läuft ruhiger'], ['weil …', 'mehrere Zähne im Eingriff']], 1, 180)],
  ]),
  zk6: (p) => E([
    ['Merke dir das Rollende: Evolvente heisst, eine <b>Gerade</b> rollt. Zykloide heisst, ein <b>Kreis</b> rollt. Prüfe daran jede Aussage.', () => B.kurve('evolvente')],
    ...aussagen('zk6', p, FL),
    ['Zum Schluss der Überblick. Wer rollt worauf?', liste('Flankenkurven', [['Evolvente', 'Gerade auf Kreis'], ['Orthozykloide', 'Kreis auf Gerade'], ['Epizykloide', 'Kreis aussen auf Kreis'], ['Hypozykloide', 'Kreis innen in Kreis']], -1, 220)],
  ]),
  zk7: (p) => {
    const m = p.m, d = m * p.z, da = d + 2 * m, df = d - 2.5 * m, w = PI * m, b = () => B.eingriff({ d: 'd', da: 'd_a', df: 'd_f', p: 'p' });
    return E([
      [gegGes(`${l('m = ' + mmx(m))}, ${l('d = ' + mmx(d))}, c = 0,25 · m`, `z, ${l('p')}, ${l('d_a')}, ${l('d_f')} (je 1 P)`), hebe(b, 'd')],
      ['Alle vier Werte hängen an m und d. Du brauchst kein Zwischenresultat aus einer anderen Teilfrage. Ein Fehler bei a) kostet also nur einen Punkt.', liste('Plan', [['a) z', 'd : m'], ['b) p', 'π · m'], ['c) d_a', 'd + 2 · m'], ['d) d_f', 'd − 2,5 · m']], -1, 150)],
      [`a) ${eq(`z = ${l('d')} : m = ${mmx(d)} : ${mmx(m)} = ${p.z}`)}. Eine ganze Zahl, das ist schon die erste Kontrolle.`, rz(stuecke({ n: p.z, d: `d = ${mmx(d)}`, m: `m = ${mmx(m)}`, unten: `${p.z} Stücke` }), `z = ${mmx(d)} : ${mmx(m)} = ${p.z}`)],
      [`b) ${eq(l('p') + ` = π · m = π · ${mmx(m)} = ${mm3(w)}`)}. Die Teilung misst man auf dem Teilkreis.`, rz(hebe(b, 'p'), `p = π · ${mmx(m)} = ${mm3(w)}`)],
      [`c) Zwei Zahnköpfe dazu: ${eq(l('d_a') + ` = d + 2 · m = ${mmx(d)} + 2 · ${mmx(m)} = ${mmx(da)}`)}`, rz(schnitt({ da: mmx(da), d: mmx(d), ha: 'h_a = m', hi: 'a' }), `d_a = ${mmx(d)} + ${mmx(2 * m)} = ${mmx(da)}`)],
      [`d) Zwei Zahnfüsse weg, jeder m + c = 1,25 · m: ${eq(l('d_f') + ` = ${mmx(d)} − 2,5 · ${mmx(m)} = ${mmr(df)}`)}`, rz(schnitt({ df: mm2(df), d: mmx(d), hf: '1,25 · m', hi: 'f' }), `d_f = ${mmx(d)} − ${mmx(2.5 * m)} = ${mmx(df)}`)],
      [`Kontrolle über den Umfang: ${eq(`π · d = ${fmt(PI * d, 1)} mm`)} und ${eq(`z · p = ${p.z} · ${mm3(w)} = ${fmt(p.z * +w.toFixed(3), 1)} mm`)}. Beides muss gleich sein. Und d_f < d < d_a stimmt auch.`, abgerollt({ u: `π · d = ${fmt(PI * d, 1)} mm`, p: `p = ${mm3(w)}`, unten: `${p.z} Teilungen` })],
    ], { test: 'Zuerst die Formel, dann einsetzen, dann das Resultat mit Einheit. Für jede Zeile gibt es Punkte.' });
  },
  zk8: (p) => {
    const a = (p.m * (p.z1 + p.z2)) / 2, S = p.za + p.zb, r = [(p.m * p.z1) / 2, (p.m * p.z2) / 2], b = () => B.eingriff();
    return E([
      [`a) ${gegGes(`${l('m = ' + mmx(p.m))}, z_1 = ${p.z1}, z_2 = ${p.z2}`, l('a'))}<br>b) ${gegGes(`${l('a = ' + mmx(p.a2))}, z_1 = ${p.za}, ${l('m = ' + mmx(p.m2))}`, 'z_2')}`, b],
      ['Beide Teile brauchen das gleiche Bild: Im Wälzpunkt (magenta) berühren sich die Teilkreise. Der Achsabstand ist Radius plus Radius. Es sind aber zwei verschiedene Radpaare.', teilkreise(p.z1, p.z2, { r1: 'd_1 : 2', r2: 'd_2 : 2', a: 'a', hi: true })],
      [`a) ${eq(l('a') + ` = m · (z_1 + z_2) : 2 = ${mmx(p.m)} · (${p.z1} + ${p.z2}) : 2 = ${mmr(a)}`)}`, rz(teilkreise(p.z1, p.z2, { r1: 'd_1 : 2', r2: 'd_2 : 2', a: `a = ${mm2(a)}` }), `a = ${mmx(p.m)} · ${p.z1 + p.z2} : 2`, `a = ${mmr(a)}`)],
      [`Kontrolle a) mit den Radien: ${eq(`${mmx(r[0])} + ${mmx(r[1])} = ${mmx(a)}`)}. Ohne «: 2» hättest du die Durchmesser addiert.`, zl(teilkreise(p.z1, p.z2, { r1: 'd_1 : 2', r2: 'd_2 : 2' }), `d_1 : 2 = ${mmx(r[0])}`, `d_2 : 2 = ${mmx(r[1])}`)],
      [`b) Jetzt rückwärts. Mal 2 und durch m, dann steht die Summe der Zähne allein: ${eq(`z_1 + z_2 = 2 · a : m = 2 · ${mmx(p.a2)} : ${mmx(p.m2)} = ${S}`)}`, zl(teilkreise(p.za, p.zb, { r1: 'z_1', r2: 'z_2 = ?', a: `a = ${mm2(p.a2)}`, hi: true }), 'a = m · (z_1 + z_2) : 2      | · 2 : m', `z_1 + z_2 = ${S}`)],
      [`Das bekannte Rad abziehen: ${eq(`z_2 = ${S} − ${p.za} = ${p.zb}`)}`, rz(teilkreise(p.za, p.zb, { r1: 'z_1', r2: `z_2 = ${p.zb}`, a: `a = ${mm2(p.a2)}` }), `z_2 = ${S} − ${p.za} = ${p.zb}`)],
      [`Kontrolle b): Die Zahl ist ganz. Zurückgerechnet: ${eq(`${mmx(p.m2)} · (${p.za} + ${p.zb}) : 2 = ${mmx(p.a2)}`)}. Das ist der gegebene Achsabstand.`, zl(teilkreise(p.za, p.zb, { r1: 'z_1', r2: 'z_2', a: `a = ${mm2(p.a2)}` }), `${mmx(p.m2)} · ${S} : 2 = ${mmx(p.a2)}`)],
    ]);
  },
  zk9: (p) => {
    const m = p.m, d = m * p.z, da = d + 2 * m, df = d - 2.5 * m, b = () => B.eingriff({ da: 'd_a', d: 'd', df: 'd_f' });
    return E([
      [gegGes(`z = ${p.z}, gemessen ${l('d_a = ' + mmx(da))}, c = 0,25 · m`, `${l('m')}, ${l('d')}, ${l('d_f')} (je 1 P)`), hebe(b, 'd_a')],
      ['Achtung Reihenfolge: b) und c) brauchen den Modul aus a). Gemessen ist aussen, also am Kopfkreis. Dort sind zwei Kopfhöhen mehr als am Teilkreis.', schnitt({ da: mmx(da), d: 'd = m · z', ha: 'h_a = m', hi: 'a' })],
      [`a) Aus ${eq(l('d_a') + ' = m · (z + 2)')} wird ${eq(`m = ${l('d_a')} : (z + 2) = ${mmx(da)} : ${p.z + 2} = ${mmx(m)}`)}`, rz(hebe(b, 'd_a'), 'm = d_a : (z + 2)', `m = ${mmx(da)} : ${p.z + 2} = ${mmx(m)}`)],
      [`Kontrolle, bevor du weiterrechnest: ${mmx(m)} ist genormt. Durch z = ${p.z} geteilt käme ${fmt(da / p.z, 3)} mm heraus. Diesen Modul gibt es nicht.`, liste('Welcher Teiler?', [[`: (z + 2) = ${p.z + 2}`, `${mmx(m)}, genormt`], [`: z = ${p.z}`, `${fmt(da / p.z, 3)} mm, gibt es nicht`]], 0, 230)],
      [`b) ${eq(l('d') + ` = m · z = ${mmx(m)} · ${p.z} = ${mmx(d)}`)}. Das ist um 2 · m weniger als gemessen.`, rz(hebe(b, 'd'), `d = ${mmx(m)} · ${p.z} = ${mmx(d)}`)],
      [`c) Vom <b>Teilkreis</b> zwei Fusshöhen weg: ${eq(l('d_f') + ` = d − 2,5 · m = ${mmx(d)} − ${mmx(2.5 * m)} = ${mmr(df)}`)}`, rz(schnitt({ df: mm2(df), d: mmx(d), hf: '1,25 · m', hi: 'f' }), `d_f = ${mmx(d)} − ${mmx(2.5 * m)} = ${mmx(df)}`)],
      [`Kontrolle: ${eq(`${X(da)} − ${X(df)} = ${X(4.5 * m)}`)} mm. Zwei Zahnhöhen sind ${eq(`2 · 2,25 · ${X(m)} = ${X(4.5 * m)}`)} mm. Passt.`, schnitt({ da: mmx(da), df: mm2(df), ha: 'h_a', hf: 'h_f', hi: 'af' })],
    ]);
  },
  zk10: (p) => E([
    ['a) fragt nach der <b>Art</b> der Übertragung, b) nach der <b>Wirkung</b>. Schau im Bild: Reiben die Räder aneinander oder greifen sie ineinander?', () => B.eingriff()],
    ['Die Zähne greifen ineinander. Die Form selbst nimmt das andere Rad mit. Das nennt man Formschluss. Schlupf ist dabei unmöglich.', liste('Arten der Verbindung', [['Formschluss', 'Teile greifen ineinander: Zahnrad, Kette'], ['Kraftschluss', 'Reibung: Riemen, Reibrad'], ['Stoffschluss', 'geschweisst, gelötet, geklebt']], 0, 180)],
    [`a) Also ${R('zk10', p, 0)}. Bei «kraftschlüssig» wäre Reibung im Spiel, und die hat immer etwas Schlupf.`, zl(() => B.eingriff(), 'Zahn in Lücke = Formschluss')],
    ['Ein kleines Rad treibt ein grosses: Das grosse dreht langsamer, hat mehr Drehmoment und dreht gegen das kleine. Damit sind die drei Wirkungen beisammen.', teilkreise(1, 2, { r1: 'schnell', r2: 'langsam' })],
    [`b) Also ${R('zk10', p, 1)}. Die Leistung gehört nicht dazu. Sie bleibt bis auf kleine Verluste gleich.`, liste('Was ändert sich?', [['Drehzahl', 'ja'], ['Drehmoment', 'ja'], ['Drehrichtung', 'ja'], ['Leistung', 'nein, nur kleine Verluste']], [0, 1, 2], 220)],
    ['Fragt der Lehrer noch nach Vorteilen, kommen sie aus dem Formschluss.', liste('Vorteile', VOR_ZEILEN)],
    ['Und die Nachteile kommen davon, dass Metall hart auf Metall trifft.', liste('Nachteile', NACH_ZEILEN, -1, 280)],
  ]),
};
