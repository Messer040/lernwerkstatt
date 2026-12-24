// Bild-Erklärung Welle-Nabe, Karte «Arten» (wn1–wn7, wn43–wn46): Wie kommt das Moment von der Welle in die Nabe?
// Eigenschaften der Verbindungen nach Tabellenbuch S. 251 und Machine World Kap. 2.4.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import * as X from './erklaerung-bilder';

const profil = (a: B.Profil, name = false, vier?: boolean): Bild => () => B.profil(a, { name, vier });

/** Was nimmt die Nabe mit? Weg, eigener Satz und Bild zu jeder Verbindung. */
export const VERB: Record<string, [weg: X.Weg, satz: string, bild: Bild]> = {
  Passfeder: ['form', 'Sie steckt in zwei Nuten. Ihre Seiten schieben die Nabe mit. Oben bleibt Luft, also ist nichts verspannt.', X.nut({ nabe: true, welle: true, spiel: 'Spiel' })],
  Keilwelle: ['form', 'Die Keile sind Teil der Welle. Sie greifen in die Nuten der Nabe und nehmen sie mit.', X.mitnehmer(6)],
  Polygonwelle: ['form', 'Die Welle ist unrund. Sie kann sich in der gleich geformten Bohrung nicht drehen.', profil('polygon')],
  Zahnwelle: ['form', 'Viele kleine Zähne am Umfang greifen in die Lücken der Nabe.', profil('zahnwelle')],
  Kerbzahnprofil: ['form', 'Viele spitze Kerbzähne greifen in die Lücken der Nabe. Das ist auch eine Zahnwelle.', profil('zahnwelle')],
  Scheibenfeder: ['form', 'Sie ist eine halbrunde Feder. Sie steckt in Welle und Nabe und schiebt die Nabe mit.', profil('scheibenfeder')],
  Keil: ['vor', 'Man schlägt ihn ein. Wegen der Neigung drückt er oben und unten immer fester.', X.nut({ keil: true, nabe: true })],
  Nasenkeil: ['vor', 'Auch er hat eine Neigung und wird eingeschlagen. Die Nase braucht man nur zum Lösen.', profil('keil')],
  Einlegekeil: ['vor', 'Er liegt in der Wellennut. Man treibt die Nabe auf seine Neigung 1 : 100, bis alles spannt.', X.nut({ keil: true, nabe: true })],
  'Kreiskeil-Verbindung': ['vor', 'Man verdreht die Nabe auf flachen, runden Keilen. Dabei klemmt sie sich fest.', X.wege(['vor'])],
  'Ringfeder-Spannverbindung': ['kraft', 'Kegelige Ringe schieben sich ineinander. Sie drücken auf die Welle und in die Nabe.', X.spann('ringfeder')],
  Druckhülse: ['kraft', 'Die Schraube staucht die gewellte Hülse. Sie wird dicker und presst nach innen und aussen.', X.spann('huelse')],
  Sternscheibe: ['kraft', 'Die schräge Scheibe wird flach gedrückt. Sie klemmt dann zwischen Welle und Nabe.', X.spann('stern')],
  Spannbuchse: ['kraft', 'Die Buchse dehnt sich beim Spannen. Sie presst sich an Welle und Nabe.', X.spann('buchse')],
  Querpressverband: ['kraft', 'Die Welle ist etwas grösser als die Bohrung. Das Übermass presst beide Flächen zusammen.', X.wege(['kraft'])],
  Kegelpressverband: ['kraft', 'Die Mutter zieht die Nabe auf den Kegel. Die Kegelflächen pressen sich zusammen.', X.spann('kegel')],
  'Klemmnabe mit Schraube': ['kraft', 'Die Schraube zieht den Schlitz zu. Die Nabe umklammert die glatte Welle.', profil('klemm')],
  Klemmverbindung: ['kraft', 'Schrauben ziehen die Nabe zusammen. Sie umklammert die glatte Welle.', X.spann('geteilt')],
  Klebverbindung: ['stoff', 'Zwischen Welle und Nabe liegt eine Schicht Klebstoff. Sie hält beide zusammen.', X.wege(['stoff'])],
  'Schweissnaht zwischen Welle und Nabe': ['stoff', 'Das Schweissgut verbindet beide Teile zu einem Stück. Man kann sie nicht mehr lösen.', X.wege(['stoff'])],
};
/** Warum der nächstliegende andere Weg nicht passt. */
export const NICHT: Record<X.Weg, string> = {
  form: 'Vorspannung wäre falsch: Dafür müsste man etwas eintreiben oder verdrehen, bis es klemmt. Hier steckt man die Teile nur zusammen.',
  vor: 'Reiner Formschluss wäre falsch: Dort liegt der Mitnehmer lose in der Nut. Hier sind die Teile zusätzlich fest verspannt.',
  kraft: 'Formschluss wäre falsch: Die Welle ist glatt oder nur kegelig. Nichts greift ineinander. Ohne Druck würde die Nabe durchrutschen.',
  stoff: 'Kraftschluss wäre falsch: Niemand presst die Teile zusammen. Der Stoff in der Fuge hält sie.',
};

// ---------- wn2: Merkmal, Ring im Bild, warum nicht das ähnliche ----------
const ERKENNEN: Record<B.Profil, { ring: [number, number, number, number]; merk: string; nicht: string; vgl: Bild }> = {
  passfeder: { ring: [320, 96, 40, 38], merk: 'Es gibt genau einen Mitnehmer. Er ist rechteckig. Über seinem Rücken siehst du einen Spalt.', nicht: 'Ein Nasenkeil läge oben an. Er hätte dort keinen Spalt.', vgl: X.nut({ keil: true, nabe: true }) },
  keil: { ring: [205, 184, 46, 46], merk: 'Das ist ein Längsschnitt. Der Rücken des gelben Teils ist geneigt. Links steht eine Nase vor.', nicht: 'Eine Passfeder wäre überall gleich hoch. Und sie hätte oben Spiel.', vgl: X.nut({ spiel: 'Spiel', nabe: true, welle: true }) },
  scheibenfeder: { ring: [320, 194, 90, 56], merk: 'Das gelbe Teil ist unten rund. Es ist ein Stück einer Scheibe und sitzt tief in der Welle.', nicht: 'Eine Passfeder hätte von der Seite eine gerade Unterkante.', vgl: X.schieberad },
  keilwelle: { ring: [320, 92, 32, 26], merk: 'Die Welle selbst hat sechs breite Mitnehmer. Ihre Flanken sind gerade und parallel.', nicht: 'Eine Zahnwelle hätte viele kleine, spitze Zähne.', vgl: profil('zahnwelle', true) },
  zahnwelle: { ring: [320, 90, 44, 24], merk: 'Am ganzen Umfang sitzen viele kleine Zähne. Sie sind spitz, nicht rechteckig.', nicht: 'Eine Keilwelle hätte nur wenige breite Keile mit parallelen Flanken.', vgl: profil('keilwelle', true) },
  polygon: { ring: [320, 190, 124, 124], merk: 'Keine Nut, kein Zahn, kein gelbes Teil. Trotzdem ist die Welle nicht rund.', nicht: 'Eine Klemmnabe hätte eine runde Welle, einen Schlitz und eine Schraube.', vgl: profil('klemm', true) },
  klemm: { ring: [320, 308, 34, 50], merk: 'Die Welle ist rund und glatt. Die Nabe hat unten einen Schlitz. Eine Schraube zieht ihn zusammen.', nicht: 'Bei einer Polygonwelle wäre die Welle unrund. Sie bräuchte keine Schraube.', vgl: profil('polygon', true) },
};

// ---------- wn3: Anforderungen als Tabelle ----------
type Wahl = { a: [string, string]; z: [string, string, string][]; stich: string; ja: string; nein: string; b: Bild };
const ANF: Record<string, Wahl> = {
  Keilwelle: { a: ['verschiebbar', 'grosses Moment'], z: [['Keilwelle', 'ja', 'ja'], ['Nasenkeil', 'nein', 'mittel'], ['Scheibenfeder', 'nein', 'nein'], ['Querpressverband', 'nein', 'ja']], stich: '«axial verschiebbar» und «grosses, wechselndes Drehmoment»', ja: 'Mehrere Keile teilen sich die Kraft. Die Nabe gleitet auf ihnen längs der Welle.', nein: 'Der Querpressverband überträgt auch viel. Aber er sitzt mit Übermass fest und lässt sich nicht schieben.', b: X.mitnehmer(6) },
  Polygonwelle: { a: ['zentriert selbst', 'ohne Kerbe'], z: [['Polygonwelle', 'ja', 'ja'], ['Keilwelle', 'ja', 'nein'], ['Passfeder', 'ja', 'nein'], ['Nasenkeil', 'nein', 'nein']], stich: '«selbstzentrierend», «geringe Unwucht» und «ohne Kerbwirkung»', ja: 'Das Profil ist rundum weich gerundet. Es gibt keine Nut und keine scharfe Ecke.', nein: 'Die Keilwelle zentriert auch. Aber am Fuss jedes Keils sitzt eine Kerbe.', b: profil('polygon') },
  Zahnwelle: { a: ['kleine Schritte', 'für Stösse'], z: [['Zahnwelle', 'ja', 'ja'], ['Nasenkeil', 'nein', 'ja'], ['Passfeder', 'nein', 'nein'], ['Scheibenfeder', 'nein', 'nein']], stich: '«in kleinen Schritten verdrehen» und «stossartig»', ja: 'Man zieht den Hebel ab, dreht ihn um einen Zahn und steckt ihn wieder auf. Viele Zähne verteilen den Stoss.', nein: 'Der Nasenkeil verträgt Stösse. Aber die Nut gibt nur eine einzige Stellung vor.', b: profil('zahnwelle') },
  Kegelspannring: { a: ['glatte Welle', 'nachstellbar'], z: [['Kegelspannring', 'ja', 'ja'], ['Querpressverband', 'ja', 'nein'], ['Passfeder', 'nein', 'nein'], ['Keilwelle', 'nein', 'nein']], stich: '«glatte Welle», «jede Winkelstellung» und «später nachgestellt»', ja: 'Kegelige Ringe pressen Welle und Nabe zusammen. Löst man die Schrauben, dreht man die Scheibe frei.', nein: 'Der Querpressverband braucht auch keine Nut. Aber einmal gefügt, lässt er sich nicht mehr nachstellen.', b: X.spann('ringfeder') },
  Scheibenfeder: { a: ['auf dem Kegel', 'Nut einfach'], z: [['Scheibenfeder', 'ja', 'ja'], ['Nasenkeil', 'nein', 'ja'], ['Keilwelle', 'nein', 'nein'], ['Polygonwelle', 'nein', 'nein']], stich: '«kegeliges Wellenende», «klein» und «einfache Montage»', ja: 'Die runde Scheibe kippt in ihrer Nut und passt sich der Schräge des Kegels an.', nein: 'Der Nasenkeil hat selbst eine Neigung und wird eingetrieben. Auf einem kegeligen Ende geht das nicht. Und er gibt Unwucht.', b: profil('scheibenfeder') },
};
const anfTab = (w: Wahl, voll: boolean): Bild => {
  const z = [...w.z].sort((a, b) => a[0].localeCompare(b[0]));
  return X.tab(['', ...w.a], z.map((r) => (voll ? r : [r[0], '?', '?'])), voll ? [[z.indexOf(w.z[0]) + 1]] : [], [1.5, 1, 1]);
};

// ---------- wn4: Aussagen Passfeder / Keil ----------
const PF = X.nut({ nabe: true, welle: true, spiel: 'Spiel' }), KE = X.nut({ keil: true, nabe: true });
const PFK: [RegExp, string, Bild][] = [
  [/^Zwischen Rücken/, 'Der gelbe Spalt über dem Rücken ist Spiel. Beim Keil ist dort keine Luft, er drückt oben an.', PF],
  [/^Wird eingetrieben/, 'Eintreiben heisst mit dem Hammer einschlagen. Eine Passfeder legt man nur in die Nut.', X.keilTreiben('Hammer')],
  [/^Der Rücken hat/, 'Nur mit einer Neigung kann etwas beim Einschlagen spannen. Die Passfeder ist überall gleich hoch.', X.keilDreieck({ l: '100 mm', dh: '1 mm' })],
  [/^Das Moment geht/, 'Orange sind die Seitenflächen. Dort drückt die Welle, dort hält die Nabe. Der Keil hat an den Seiten Luft.', X.nut({ F: 'F_u', nabe: true, welle: true })],
  [/^Die Nabe läuft/, 'Der Druck von oben schiebt die Nabe weg. Ihre Mitte liegt nicht mehr auf der Mitte der Welle.', X.unwucht],
  [/^Die Welle braucht/, 'Beide liegen in einer Wellennut. Die Ecken der Nut sind Kerben. Dort beginnen Risse.', X.nut({ kerbe: true })],
  [/^Die Verbindung lässt/, 'Nichts ist verschweisst oder verklebt. Den Keil treibt man aus, die Nabe mit Passfeder zieht man ab.', X.keilTreiben('Hammer')],
];

// ---------- wn46 und wnk6: Aussagen zu Profilen und Spannelementen ----------
const GLATT: Bild = X.spann('ringfeder');
export const AUSSAGEN: [RegExp, string, Bild][] = [
  [/Sternscheiben/, 'Jede Scheibe drückt für sich auf Welle und Nabe. Zwei Scheiben geben zwei Reibflächen, also mehr Moment.', X.spann('stern')],
  [/zieht man zuerst fest|zieht man erst an/, 'Nach dem Spannen hält die Reibung die Nabe fest. Verschieben geht dann nicht mehr. Also zuerst ausrichten, dann festziehen.', GLATT],
  [/braucht die Welle eine Nut/, 'Schau auf die Welle im Bild: Sie ist glatt. Die Reibung hält. Eine Nut wäre sogar schlecht, denn sie schwächt die Welle.', GLATT],
  [/Kegelverbindung (sitzt|lässt)/, 'Der Kegel führt die Nabe genau in die Mitte. Sie rutscht, bis sie anliegt. Ihr Platz längs der Welle ist damit fest.', X.spann('kegel')],
  [/zweigeteilte|geteilte Klemm/, 'Die zwei Hälften legt man von aussen um die Welle. Man muss die Welle dafür nicht ausbauen.', X.spann('geteilt')],
  [/Druckhülse/, 'Die Hülse muss sich elastisch verformen und zurückfedern. Das kann Federstahl. Grauguss ist spröd und bricht.', X.spann('huelse')],
  [/kombinieren/, 'Zuerst hält die Reibung. Eine zusätzliche Feder in einer Nut sichert gegen Durchrutschen.', profil('passfeder')],
  [/grösseres Drehmoment als eine Passfeder/, 'Eine Passfeder trägt mit einer Seite. Hier tragen mehrere Keile zugleich. Jeder bekommt nur einen Teil der Kraft.', X.mitnehmer(6)],
  [/genauen Rundlauf/, 'Die Nabe liegt rundum am Innendurchmesser an. Diese Fläche kann man genau schleifen. Darum läuft sie ruhig.', X.zentrierung('innen')],
  [/stossartige Drehmomente/, 'Bei Stössen darf seitlich keine Luft sein. Dafür muss die Nabe an den Flanken anliegen. Das ist die Flankenzentrierung.', X.zentrierung('flanke')],
  [/Polygonwelle/, 'Das runde Profil schiebt die Nabe von selbst in die Mitte. Ohne Nut und Ecke gibt es kaum Kerbwirkung.', profil('polygon')],
];
export const zuAussage = (t: string, liste: [RegExp, string, Bild][]) => {
  const z = liste.find(([r]) => r.test(t));
  if (!z) throw new Error(`Aussage ohne Erklärung: ${t}`);
  return z;
};
const ABC = 'abcdef';

export const ARTEN: SchrittMap = {
  wn1: (p) => {
    const q = [0, 1].map((n) => ({ name: X.fragen('wn1', p)[n].k.slice(3), a: X.richtig('wn1', p, n) }));
    const v = q.map((x) => VERB[x.name]);
    return E([
      ['Stell dir vor, die Welle dreht. <b>Was genau zwingt die Nabe mitzudrehen?</b> Bei der Passfeder im Bild ist es das gelbe Teil. Stell diese Frage bei jeder Verbindung.', X.roh('wn1', p)],
      ['Es gibt vier Wege. Ein Teil greift ins andere. Oder es ist zusätzlich verspannt. Oder nur Druck und Reibung halten. Oder ein Stoff verbindet.', X.wege()],
      ...q.map((x, n): [string, Bild] => [`${ABC[n]}) <b>${x.name}:</b> ${v[n][1]} Also «${x.a}».`, v[n][2]]),
      [`Zu a) ${NICHT[v[0][0]]}`, X.wege([v[0][0]])],
    ]);
  },
  wn2: (p: { a: B.Profil; vier: boolean }) => {
    const e = ERKENNEN[p.a], b = X.roh('wn2', p);
    return E([
      ['Schau in dieser Reihenfolge: Ist die Welle rund oder hat sie ein Profil? Gibt es ein gelbes Zusatzteil? Wie viele Mitnehmer zählst du?', b],
      [e.merk, X.ring(b, e.ring)],
      [`Das ist das Merkmal der gesuchten Verbindung: <b>${X.richtig('wn2', p, 0)}</b>.${p.a === 'polygon' ? ` Dieses Profil hat ${p.vier ? 'vier Seiten (P4C)' : 'drei Seiten (P3G)'}.` : ''}`, profil(p.a, true, p.vier)],
      [`Zum Vergleich: ${e.nicht}`, e.vgl],
    ]);
  },
  wn3: (p) => {
    const r = X.richtig('wn3', p, 0), w = ANF[r];
    return E([
      [`Unterstreiche die Forderungen im Text: ${w.stich}. Jede Forderung wird eine Spalte.`, anfTab(w, false)],
      ['Prüfe jede Verbindung mit jeder Forderung. Ein einziges «nein» genügt, und sie fällt weg. Übersicht: Tabellenbuch S. 251.', anfTab(w, true)],
      [`Übrig bleibt: <b>${r}</b>. ${w.ja}`, w.b],
      [`Am nächsten kommt noch eine andere. ${w.nein}`, anfTab(w, true)],
    ]);
  },
  wn4: (p: { w: number[] }) => {
    const q = p.w.map((_, n) => ({ t: X.fragen('wn4', p)[n].k.slice(3), a: X.richtig('wn4', p, n) }));
    return E([
      ['Passfeder und Keil sehen ähnlich aus. Achte auf eine Sache: <b>Wo berühren sie Welle und Nabe?</b> Daraus folgt alles andere.', X.nut()],
      ['Die Passfeder trägt nur an den <b>Seiten</b> (orange). Oben hat sie Spiel. Sie nimmt mit, sie spannt nicht.', PF],
      ['Der Keil trägt <b>oben und unten</b>. An den Seiten hat er Spiel. Er ist geneigt und wird eingeschlagen.', KE],
      ...q.map((x, n): [string, Bild] => { const z = zuAussage(x.t, PFK); return [`${ABC[n]}) ${z[1]} Antwort: <b>${x.a}</b>.`, z[2]]; }),
      ['Verwechsle nicht: Beide brauchen eine Nut, und beide kann man lösen. Nur im Verspannen unterscheiden sie sich.', X.wege(['form', 'vor'], ['form', 'vor'])],
    ]);
  },
  wn5: () => E([
    ['Suche bei jeder Frage die Stelle, an der es Probleme gibt: die Seitenflächen, die Mitte der Nabe oder die Ecken der Nut.', X.nut()],
    ['a) Die ganze Kraft geht durch zwei schmale Flächen. Ein Stoss macht sie kurz viel grösser. Darum: «Feder und Nut verformen sich an den Seiten plastisch.»', X.nut({ F: 'F_u', nabe: true, welle: true })],
    ['Der Rücken ist nicht schuld. Dort ist Spiel, er kann nicht drücken. Nach einigen Stössen ist die Nut breiter, und die Feder schlägt.', X.nut({ spiel: 'Spiel' })],
    ['b) Der Keil drückt nur von einer Seite. «Die Achsen verschieben sich. Die Nabe hat Unwucht.» Bei hoher Drehzahl schüttelt sie stark.', X.unwucht],
    ['c) Jede Nut ist eine Kerbe. In den Ecken ist die Spannung am höchsten. Dort reisst eine Welle zuerst.', X.nut({ kerbe: true })],
    ['Die Polygonwelle hat keine Nut: «Sie hat praktisch keine Kerbwirkung.» Mehr Mitnehmer hat sie nicht, das wäre eine Keilwelle.', X.roh('wn5', {})],
  ]),
  wn6: (p: { l: number; e: number }) => {
    const a = `${fmt(p.l / 100, 2)} mm`, b = `${fmt(p.e / 100, 2)} mm`, D = (dh: string) => X.keilDreieck({ l: `l = ${p.l} mm`, dh });
    return E([
      [gegGes(`Neigung 1 : 100, Länge ${l(`l = ${p.l} mm`)}, Weg beim Eintreiben ${l(`${p.e} mm`)}`, 'a) Höhenunterschied Δh, b) wie viel der Spalt enger wird'), X.roh('wn6', p)],
      ['Was heisst 1 : 100? Gehst du 100 mm am Keil entlang, wird er um 1 mm höher. Orange ist nur dieser Höhenunterschied.', X.keilDreieck({ l: '100 mm', dh: '1 mm' })],
      ['Durch 100 teilen geht im Kopf: Das Komma rückt zwei Stellen nach links.', D('Δh = ?')],
      [`a) ${eq(`Δh = ${p.l} mm : 100 = ${l(a)}`)}. Um so viel ist das dicke Ende höher.`, mitZeilen(D(`Δh = ${a}`), [`Δh = ${p.l} mm : 100 = ${a}`], { resultat: true })],
      [`b) Der Keil rückt ${p.e} mm vor. An jeder Stelle liegt jetzt ein Stück, das um diese Neigung höher ist: ${eq(`Δh = ${p.e} mm : 100 = ${l(b)}`)}.`, mitZeilen(X.keilTreiben(`${p.e} mm`), [`Δh = ${p.e} mm : 100 = ${b}`], { resultat: true })],
      [`Kontrolle rückwärts: ${fmt(p.l / 100, 2)} mm · 100 = ${p.l} mm und ${fmt(p.e / 100, 2)} mm · 100 = ${p.e} mm. Wer 1 : 50 nimmt, rechnet mit dem Kegelstift.`, D(`Δh = ${a}`)],
      ['Praktisch: Ein langer Weg gibt nur wenig Höhe. Darum presst schon ein kleiner Hammerschlag Welle und Nabe stark zusammen.', KE],
    ]);
  },
  wn7: (p) => {
    const wort: Record<string, [string, string, X.Spann]> = {
      'Ringfeder-Spannverbindung': ['kegelige Ringe', 'Zwei Kegel gleiten aufeinander. Der innere Ring wird enger, der äussere weiter.', 'ringfeder'],
      Druckhülse: ['Hülse mit Eindrehungen', 'Die schrägen Wände richten sich beim Stauchen auf. Die Hülse wird dicker.', 'huelse'],
      Sternscheibe: ['geschlitzte, flachkegelige Scheiben', 'Beim Spannen werden sie flacher. So wird die Bohrung kleiner und der Rand grösser.', 'stern'],
      'Hydraulische Spannbuchse': ['Druckmedium', 'Der Druck wirkt in der doppelten Wand überall gleich. Beide Wände dehnen sich.', 'buchse'],
    };
    const a = X.richtig('wn7', p, 0), b = X.richtig('wn7', p, 1);
    return E([
      ['Alle Spannelemente machen dasselbe: Sie werden zwischen glatter Welle und Nabe dicker. Der Druck erzeugt Reibung. Die Reibung überträgt das Moment.', X.wege(['kraft'])],
      ['Unterscheiden kannst du sie nur an der <b>Form des Zwischenteils</b>. Suche in der Beschreibung das Wort dafür: Ringe, Hülse, Scheiben oder Druckmedium.', X.tab(['Wort im Text', 'Name'], [['Ringe', '?'], ['Hülse', '?'], ['Scheiben', '?'], ['Druckmedium', '?']])],
      ...[a, b].map((n, i): [string, Bild] => [`${ABC[i]}) Stichwort «${wort[n][0]}». ${wort[n][1]} Das ist: <b>${n}</b>.`, X.spann(wort[n][2])]),
      [`Verwechslung: Bei «${a}» suchst du «${wort[a][0]}», bei «${b}» suchst du «${wort[b][0]}». Der Rest der Beschreibung passt oft auf beide.`, X.tab(['Element', 'Stichwort'], [[a.replace('-Spannverbindung', '').replace('Hydraulische ', ''), wort[a][0]], [b.replace('-Spannverbindung', '').replace('Hydraulische ', ''), wort[b][0]]], [], [1, 2])],
    ]);
  },
  wn43: (p) => {
    const T: Record<string, [string, string, Bild]> = {
      Keilwelle: ['«Verschiebbar» schliesst Keil und Spannelement aus. «Gross und wechselnd» schliesst die Passfeder aus.', 'Die Passfeder könnte mit Gleitsitz auch schieben. Wechselnde grosse Momente schlagen ihre Nut aber aus.', X.mitnehmer(6)],
      Spannelement: ['«Glatte Welle» heisst: keine Nut, kein Profil. Dann kann nur Reibung halten.', 'Die Passfeder braucht eine Nut. Damit ist die Winkelstellung fest vorgegeben.', X.spann('ringfeder')],
      Keil: ['«Harte Stösse» verlangt eine verspannte Verbindung. Der Nachteil Unwucht stört bei langsamem Lauf kaum.', 'Die Passfeder liegt nur seitlich an. Harte Stösse drücken ihre Nut platt.', X.keilTreiben('Hammer')],
      Passfeder: ['«Gleichmässig, eine Richtung» braucht nichts Besonderes. Dann entscheidet der Preis.', 'Die Keilwelle ginge auch. Ihr Profil in Welle und Nabe ist aber viel teurer.', X.nut({ F: 'F_u', nabe: true, welle: true })],
    };
    const q = [0, 1].map((n) => X.richtig('wn43', p, n)), R = ['Passfeder', 'Keilwelle', 'Keil', 'Spannelement'];
    const t = (hell: string[]): Bild => X.tab(['Verbindung', 'Stärke'], [['Passfeder', 'billig, für eine Drehrichtung'], ['Keilwelle', 'verschiebbar, grosse Momente'], ['Keil', 'für Stösse, aber Unwucht'], ['Spannelement', 'glatte Welle, nachstellbar']], hell.map((x): [number] => [R.indexOf(x) + 1]), [1, 1.9]);
    return E([
      ['Jede der vier Verbindungen hat eine typische Stärke. Lerne nur diese eine Zeile pro Verbindung. Dann findest du die Antwort schnell.', t([])],
      ...q.map((x, n): [string, Bild] => [`${ABC[n]}) ${T[x][0]} Also: <b>${x}</b>.`, T[x][2]]),
      [`Beide Antworten in der Übersicht. Zu a) ${T[q[0]][1]}`, t(q)],
      [`Zu b) ${T[q[1]][1]}`, t([q[1]])],
    ]);
  },
  wn44: (p: { z: 'innen' | 'flanke' }) => {
    const i = p.z === 'innen', r = X.richtig('wn44', p, 0);
    return E([
      ['Zwischen Keilwelle und Nabe gibt es zwei mögliche Anlageflächen: innen am Durchmesser oder seitlich an den Flanken. Eine davon richtet die Nabe aus.', X.roh('wn44', p)],
      [`Stichwort im Text: ${i ? '«sehr genau rund laufen»' : '«wechselnde und stossartige Drehmomente»'}. ${i ? 'Es geht also um die Mitte.' : 'Es geht also um Spiel in Drehrichtung.'}`, X.ring(X.roh('wn44', p), i ? [320, 190, 90, 90] : [320, 92, 34, 28])],
      [i ? `a) Der Innendurchmesser liegt rundum an. Er lässt sich genau schleifen. Also: <b>${r}</b>.` : `a) Die Flanken liegen ohne Spiel an. Wechselt die Richtung, schlägt nichts. Also: <b>${r}</b>.`, X.zentrierung(p.z)],
      [i ? 'Die Flankenzentrierung hätte innen Luft. Sie ist robust bei Stössen, läuft aber weniger genau rund.' : 'Die Innenzentrierung hätte an den Flanken Luft. Bei jedem Wechsel würde es dort schlagen.', X.zentrierung(i ? 'flanke' : 'innen')],
      ['b) Bei gerader Anzahl liegt jedem Keil ein anderer gegenüber. «Das Moment verteilt sich gleichmässig auf den Umfang.»', X.mitnehmer(6)],
      ['Bei der Passfeder muss eine einzige Stelle alles tragen. Darum überträgt die Keilwelle mehr. Mit schnellerem Fräsen hat das nichts zu tun.', X.mitnehmer(1)],
    ]);
  },
  wn45: (p: { f: 'A' | 'B' }) => {
    const a = p.f === 'A';
    return E([
      [`Lies die Bezeichnung in Teilen: DIN 6886 = Keil, ${p.f} = Form, 20×12×100 = Breite × Höhe × Länge in mm.`, X.tab(['Teil', 'Bedeutung'], [['DIN 6886', 'Keil'], [p.f, 'Form ?'], ['20×12×100', 'b × h × l']], [[2]], [1, 1.6])],
      [a ? 'a) A liegt zuerst in der Wellennut. Dann treibt man die <b>Nabe</b> auf. Er heisst «Einlegekeil».' : 'a) B wird selbst zwischen Welle und Nabe <b>getrieben</b>. Er heisst «Treibkeil».', a ? KE : X.keilTreiben('Hammer')],
      ['Der Nasenkeil ist es nicht. Er hat eine eigene Norm: DIN 6887. Das Bild der Aufgabe zeigt ihn nur als Beispiel, erkennbar an der Nase links.', X.ring(X.roh('wn45', p), [191, 180, 30, 46])],
      ['b) Beim Eintreiben wird es in der Höhe eng. Darum trägt er mit «der oberen und unteren Fläche, die Seiten haben Spiel».', KE],
      ['Mit den Seiten und Spiel am Rücken trägt die Passfeder. Beim Keil ist es genau umgekehrt.', PF],
      ['c) Der Druck von oben schiebt die Nabe aus der Mitte: «Die Nabe läuft mit Unwucht, nur bis etwa 1200 min⁻¹.»', X.unwucht],
      ['Stösse sind kein Nachteil. Gerade dafür nimmt man Keile. Und sichern muss man die Nabe nicht extra, denn sie ist verspannt.', X.keilTreiben('Hammer')],
    ]);
  },
  wn46: (p: { w: number[] }) => E([
    ['Bei allen diesen Verbindungen gilt das Gleiche: Druck auf die glatte Welle, daraus Reibung, daraus das Moment.', X.wege(['kraft'])],
    ...p.w.map((_, n): [string, Bild] => { const t = X.fragen('wn46', p)[n].k.slice(3), z = zuAussage(t, AUSSAGEN); return [`${ABC[n]}) «${t}» ${z[1]} Also: <b>${X.richtig('wn46', p, n)}</b>.`, z[2]]; }),
    ['Prüfe solche Aussagen immer am Bild: Wo wird gedrückt? Was ist nach dem Festziehen noch beweglich? Meist verrät ein einzelnes Wort den Fehler.', X.roh('wn46', p)],
  ]),
};
