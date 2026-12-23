// Bild-Erklärung: Getriebe erkennen, Lage der Wellen, Auswahl (g1–g8, g47) und Harmonic-Drive-Getriebe (g9–g11).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, drehsinn } from '../../../core/draw/svg';
import { E, dazu, gegGes, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { schema } from '../uebersetzung/bilder';
import { ART, getriebe, type Art } from './bilder';
import { antwort, bildVon, lagen, mitAchsen, notiz, rahmen, ring, tafel, uebersicht, vergleich, w, type Lage } from './erklaerung-bilder';
import { wellFront, wellSchnitt } from './wellgetriebe';

const LAGE: Record<Art, Lage> = { stirn: 'parallel', kegel: 'schneiden', schraube: 'kreuzen', schnecke: 'kreuzen' };
/** Was die Achsen im Bild tun. */
const ACHSEN: Record<Art, string> = {
  stirn: 'Beide Achsen laufen waagrecht und in gleicher Richtung. Der Abstand bleibt überall gleich.',
  kegel: 'Eine Achse steht senkrecht, eine liegt waagrecht. Verlängert treffen sie sich im Punkt S.',
  schraube: 'Die untere Achse liegt waagrecht. Die obere zeigt aus dem Blatt auf dich zu (Ring mit Punkt). Sie läuft über der unteren vorbei.',
  schnecke: 'Die untere Achse liegt waagrecht. Die obere zeigt aus dem Blatt auf dich zu (Ring mit Punkt). Sie läuft über der unteren vorbei.',
};
/** Merkmal an den Rädern, das den Namen festlegt. */
const RAD: Record<Art, string> = {
  stirn: 'Beide Räder sind von der Seite gesehen Rechtecke, also Zylinder. Zylindrische Räder auf parallelen Wellen heissen Stirnräder.',
  kegel: 'Die Räder sind schräg, wie abgeschnittene Kegel. Die Kegelspitzen liegen in S.',
  schraube: 'Das untere Teil ist schmal und hat schräge Zähne. Es ist ein Zahnrad, keine Schraube. Oben sitzt auch ein Rad.',
  schnecke: 'Das untere Teil ist lang. Die Gänge laufen darum herum wie bei einer Schraube. Das ist die Schnecke. Oben sitzt das Schneckenrad.',
};
/** Merkmal gelb umrahmt, lokale Koordinaten × 1,35. */
const RADKASTEN: Record<Art, [number, number, number, number]> = {
  stirn: [70, 25, 22, 160], kegel: [10, 100, 80, 80], schraube: [66, 118, 28, 64], schnecke: [46, 136, 68, 44],
};
const merkmal = (a: Art): Bild => { const [x, y, b, h] = RADKASTEN[a]; return rahmen(() => getriebe(a), [220 + 1.35 * x - 6, 1.35 * y - 6, 1.35 * b + 12, 1.35 * h + 12]); };
/** Nächster Verwandter und warum er es nicht ist. */
const NAH: Record<Art, [Art, string]> = {
  stirn: ['schraube', 'Auch das Schraubenradgetriebe hat zwei Zahnräder. Dort kreuzen sich die Wellen aber. Hier liegen sie parallel.'],
  kegel: ['schnecke', 'Auch beim Schneckengetriebe stehen die Wellen unter 90°. Dort läuft eine Achse an der anderen vorbei. Hier treffen sie sich in S.'],
  schraube: ['schnecke', 'Auch beim Schneckengetriebe kreuzen sich die Wellen. Die Schnecke ist aber lang und trägt Gewindegänge. Hier ist das untere Teil ein schmales Rad.'],
  schnecke: ['schraube', 'Auch beim Schraubenradgetriebe kreuzen sich die Wellen. Dort sitzen zwei schmale Zahnräder. Hier liegt unten eine lange Schnecke.'],
};

// Harmonic Drive: Lage der Teile im Schnitt
const TEIL: Record<number, [number, number, number, number]> = {
  1: [36, 151, 196, 38], 2: [230, 104, 42, 132], 3: [222, 98, 184, 144], 4: [224, 70, 58, 32], 5: [402, 145, 212, 50], 6: [145, 68, 32, 78],
};
const schnitt = (nr: number[], gelb: number[]): Bild => rahmen(() => wellSchnitt(nr), ...gelb.map((n) => TEIL[n]), ...(gelb.includes(6) ? [[453, 68, 32, 78] as [number, number, number, number]] : []), ...(gelb.includes(4) ? [[224, 238, 58, 32] as [number, number, number, number]] : []));

export const ARTEN_SCHRITTE: SchrittMap = {
  g1: (p) => E([
    ['Schau nicht zuerst auf die Räder, sondern auf die <b>Wellen</b>. Wie liegen die zwei Mittellinien zueinander? Das teilt die vier Bilder schon auf.', bildVon('g1', p)],
    ['Die Achsen sind gelb. Ein Ring mit Punkt heisst: Diese Achse zeigt aus dem Blatt auf dich zu.', uebersicht([0, 1, 2, 3])],
    [`Bild 1: Die Wellen liegen parallel. Beide Räder sind Zylinder. Also ${antwort('g1', p, 0)}.`, uebersicht([0])],
    [`Bild 2: Die Achsen treffen sich im Punkt S. Die Räder sind kegelförmig. Also ${antwort('g1', p, 1)}.`, uebersicht([1])],
    [`Bild 3: Die Achsen kreuzen sich. Unten sitzt ein schmales Rad mit schrägen Zähnen. Also ${antwort('g1', p, 2)}.`, rahmen(uebersicht([2]), [377, 116, 34, 70])],
    [`Bild 4: Auch hier kreuzen sich die Achsen. Unten liegt aber ein langes Gewinde, die Schnecke. Also ${antwort('g1', p, 3)}.`, rahmen(uebersicht([3]), [517, 133, 74, 51])],
    ['Leicht zu verwechseln sind 3 und 4. Prüfe das untere Teil: schmales Rad = Schraubenrad, langes Gewinde = Schnecke.', vergleich('schraube', 'schnecke')],
  ]),

  g2: (p) => E([
    ['Verlängere bei jedem Bild beide Mittellinien. Frage zuerst: Treffen sie sich? Wenn nein: Haben sie die gleiche Richtung?', bildVon('g2', p)],
    ['Diese vier Lagen gibt es. «Fluchten» heisst: beide Wellen liegen auf derselben Linie.', lagen()],
    [`Bild 1: Gleiche Richtung, immer gleicher Abstand. Also ${antwort('g2', p, 0)}.`, uebersicht([0])],
    [`Bild 2: Die Achsen treffen sich im Punkt S. Also ${antwort('g2', p, 1)}.`, uebersicht([1])],
    [`Bild 3 und 4: Die obere Achse zeigt auf dich zu, die untere liegt quer darunter. Sie treffen sich nie. Also ${antwort('g2', p, 2)}.`, uebersicht([2, 3])],
    ['Warum bei 3 und 4 nicht «schneiden»? Zwischen den Achsen liegt ein Abstand, wie bei einer Brücke über einer Strasse. Einen Punkt S gibt es nicht.', lagen('kreuzen')],
  ]),

  g3: (p: { art: Art }) => {
    const a = p.art, [n, grund] = NAH[a];
    return E([
      ['Bestimme zuerst die Lage der zwei Wellen. Schau dann, welche Form die Räder haben. Beides zusammen gibt den Namen.', bildVon('g3', p)],
      [`Achsen verlängern (gelb): ${ACHSEN[a]}`, mitAchsen(a)],
      [`Jetzt die Räder: ${RAD[a]}`, merkmal(a)],
      [`${ART[a].lage}, dazu die Form der Räder: Das ist das ${antwort('g3', p)}.`, mitZeilen(mitAchsen(a), [ART[a].name], { resultat: true })],
      [grund, vergleich(a, n)],
    ]);
  },

  g4: (p: { art: Art }) => {
    const a = p.art, L = LAGE[a];
    const nicht: Record<string, [string, Lage]> = {
      parallel: ['«Fluchten» passt nicht. Dann lägen beide Wellen auf derselben Linie. Hier liegt eine über der anderen.', 'fluchten'],
      schneiden: ['«Kreuzen» passt nicht. Dann liefe eine Achse mit Abstand an der anderen vorbei. Hier treffen sich beide in S.', 'kreuzen'],
      kreuzen: ['«Schneiden» passt nicht. Dafür müssten sich die Achsen in einem Punkt treffen. Hier bleibt ein Abstand dazwischen.', 'schneiden'],
    };
    return E([
      ['Lass die Räder weg und denk dir nur die zwei Mittellinien. Verlängere beide in Gedanken.', bildVon('g4', p)],
      [ACHSEN[a], mitAchsen(a)],
      ['Prüfe der Reihe nach: Treffen sie sich? Dann schneiden sie sich. Gleiche Richtung? Dann parallel. Keines von beiden? Dann kreuzen sie sich.', lagen()],
      [`Hier gilt: ${antwort('g4', p)}.`, lagen(L)],
      [nicht[L][0], lagen(nicht[L][1])],
    ]);
  },

  g5: (p) => E([
    ['Übersetze den Text in ein Bild: eine Welle waagrecht, eine senkrecht. Das wichtigste Wort ist «treffen».', () => getriebe('kegel')],
    ['Achsen, die sich in einem Punkt treffen, <b>schneiden</b> sich. Das ist die Lage dieser Aufgabe.', lagen('schneiden')],
    ['Räder um einen gemeinsamen Punkt S müssen kegelförmig sein. Nur so rollen sie auf der ganzen Breite sauber ab.', merkmal('kegel')],
    [`Darum passt das ${antwort('g5', p)}. Es lenkt die Drehung um die Ecke, hier um 90°.`, mitAchsen('kegel')],
    ['Das Schneckengetriebe lenkt auch um 90° um. Seine Wellen kreuzen sich aber. Sie treffen sich nie in einem Punkt.', vergleich('kegel', 'schnecke')],
  ]),

  g6: (p: { i: number }) => E([
    [`Zwei Bedingungen stehen im Text: ${eq(`i = ${p.i}`)} in <b>einer</b> Stufe, und die Wellen dürfen sich kreuzen. Prüfe jedes Getriebe daran.`, bildVon('g6', p)],
    ['Unten liegt die Schnecke. Sie hat nur einen oder wenige Gänge. Eine Umdrehung schiebt das Rad um einen Zahn pro Gang weiter.', merkmal('schnecke')],
    [`Bei einem Gang und ${p.i} Zähnen am Rad braucht es ${p.i} Umdrehungen der Schnecke für eine Umdrehung des Rads.`, mitZeilen(() => getriebe('schnecke'), ['i = Zähne Rad : Gänge Schnecke', `i = ${p.i} : 1 = ${p.i}`], { resultat: true })],
    [`Also ${antwort('g6', p)}. Grosse Übersetzung in einer Stufe, und die Wellen kreuzen sich.`, mitAchsen('schnecke')],
    [`Schraubenräder kreuzen sich auch. Sie berühren sich nur in einem Punkt und übertragen kleine Kräfte. Stirnräder schaffen pro Stufe nur etwa i = 6. Für ${p.i} bräuchte es mehrere Stufen.`, vergleich('schraube', 'stirn')],
  ]),

  g7: (p) => E([
    ['Hier geht es um das Wort «kreuzen». Such im Bild die zwei Achsen. Wo läuft die obere, wo die untere?', () => getriebe('schraube')],
    [ACHSEN.schraube, mitAchsen('schraube')],
    ['Von oben gesehen läuft eine Welle über die andere hinweg. Wie eine Brücke über eine Strasse: Man sieht ein Kreuz, aber es gibt keine Kreuzung.', lagen('kreuzen')],
    [`Richtig ist: ${antwort('g7', p)}.`, mitAchsen('schraube')],
    ['«Die Achsen treffen sich in einem Punkt» klingt ähnlich. Das heisst aber «schneiden sich». So liegt es beim Kegelradgetriebe.', vergleich('schraube', 'kegel')],
  ]),

  g8: (p) => E([
    ['Prüfe jede Zeile des Kollegen in zwei Teilen: Stimmt der Name? Stimmt die Lage der Wellen?', bildVon('g8', p)],
    ['Zeile 1: zwei Zylinderräder, Achsen in gleicher Richtung. Stirnradgetriebe, parallel. Das stimmt.', uebersicht([0])],
    ['Zeile 2: Der Name Kegelradgetriebe stimmt. Schau die Achsen an: Sie treffen sich im Punkt S.', uebersicht([1])],
    ['Zeilen 3 und 4: Die obere Achse zeigt auf dich zu, die untere läuft quer darunter durch. «Kreuzen sich» stimmt bei beiden.', uebersicht([2, 3])],
    [`Der Fehler steckt also in Zeile 2: ${antwort('g8', p)}. Der Kollege schrieb «kreuzen sich».`, lagen('schneiden')],
    ['Die Verwechslung ist häufig, weil beide Getriebe meist um 90° umlenken. Entscheidend ist der Punkt S: Gibt es ihn, schneiden sich die Achsen.', vergleich('kegel', 'schnecke')],
  ]),

  g9: (p: { nr: number[] }) => {
    const alle = [1, 2, 3, 4, 5, 6];
    return E([
      ['Folge der Drehung von links nach rechts. Die Farben helfen: grün = Antrieb, rot = Abtrieb, blau und grau = steht fest.', bildVon('g9', p)],
      ['Links kommt die Drehung herein: 1 = <b>Antriebswelle</b>. Auf ihr sitzt die elliptische Scheibe mit dem dünnen Kugellager: 2 = <b>Wave Generator</b>.', schnitt(alle, [1, 2])],
      ['Der dünne rote Topf umschliesst den Wave Generator. Er ist elastisch und wird verformt: 3 = <b>Flexspline</b>. «Flex» heisst biegsam.', schnitt(alle, [3])],
      ['Aussen am Flexspline greift ein starrer blauer Ring mit Innenzähnen ein: 4 = <b>Circular Spline</b>. Er sitzt fest im Gehäuse.', schnitt(alle, [4])],
      ['Am Boden des roten Topfs geht die langsame Drehung hinaus: 5 = <b>Abtriebswelle</b>. Der graue Kasten trägt die Lager: 6 = <b>Gehäuse</b>.', schnitt(alle, [5, 6])],
      [`Gefragt sind hier: ${p.nr.map((n, i) => `Teil ${n + 1} ${antwort('g9', p, i)}`).join(', ')}.`, schnitt(p.nr.map((n) => n + 1), [])],
      ['Flexspline und Circular Spline haben beide Zähne. Verwechsle sie nicht: Der Flexspline ist dünn und dreht. Der Circular Spline ist dick und steht.', schnitt([3, 4], [3, 4])],
    ]);
  },

  g10: (p: { zf: number; zc: number; n1: number }) => {
    const d = p.zc - p.zf, i = p.zf / d, n2 = p.n1 / i, f = (g: number, pf = true): Bild => dazu(() => wellFront(g), (s) => { if (pf) drehsinn(s, 320, 165, 48, true, 0, 110); });
    return E([
      [gegGes(`z_FS = ${p.zf}, z_CS = ${p.zc}, ${v(`n_1 = ${p.n1} /min`)}, Circular Spline fest`, 'a) i, b) n_2, c) Drehrichtung'), f(0, false)],
      ['Der grüne Wave Generator ist elliptisch. Er drückt den roten Flexspline nur an zwei Stellen in den blauen Ring. Dort greifen die Zähne (orange).', f(0, false)],
      ['Dreht der Wave Generator, wandern die zwei Eingriffe mit. Zahn für Zahn legt sich der Flexspline in den Ring.', f(45)],
      [`Nach einer Umdrehung hat der Eingriff alle ${p.zc} Lücken des Rings durchlaufen. Der Flexspline hat aber nur ${p.zf} Zähne. Es fehlen ihm ${eq(`${p.zc} − ${p.zf} = ${d}`)} Zähne.`, mitZeilen(f(90), [`z_CS − z_FS = ${p.zc} − ${p.zf} = ${d}`])],
      [`a) Pro Umdrehung verschiebt er sich also um ${d} Zähne. Für eine ganze Umdrehung sind ${p.zf} Zähne nötig: ${eq(`i = ${p.zf} : ${d} = ${fmt(i)}`)}.`, mitZeilen(f(0), [`i = ${p.zf} : ${d} = ${fmt(i)}`], { resultat: true })],
      [`b) Der Abtrieb ist um diesen Faktor langsamer: ${eq(`${v('n_2')} = ${p.n1} /min : ${fmt(i)} ${w(n2, 2)} /min`)}.`, mitZeilen(f(0), [`n_2 = n_1 : i = ${p.n1} : ${fmt(i)}`, `n_2 ${w(n2, 2)} /min`], { resultat: true })],
      [`c) Der Flexspline hat <b>weniger</b> Zähne als der Ring. Er bleibt bei jeder Umdrehung zurück. Darum dreht der Abtrieb ${antwort('g10', p, 2)}.`, notiz(dazu(f(45), (s) => drehsinn(s, 320, 165, 160, false, 0, 50)), [496, 172, 'Flexspline', { fill: C.V }])],
      [`Kontrolle: In einer Minute macht der Wave Generator ${p.n1} Umdrehungen zu je ${d} Zähnen. Das sind ${p.n1 * d} Zähne. Geteilt durch ${p.zf} gibt das ${fmt(n2, 2)} Umdrehungen.`, mitZeilen(f(90), [`${p.n1} · ${d} = ${p.n1 * d} Zähne`, `${p.n1 * d} : ${p.zf} ${w(n2, 2)}`])],
    ], {
      lesen: ['Blau: Circular Spline, starrer Ring mit Innenverzahnung, fest.', 'Rot: Flexspline, dünnwandig und elastisch, mit Aussenverzahnung.', 'Grün: Wave Generator mit dünnem Kugellager, sitzt auf der Antriebswelle.', 'Orange Kreise: Zahneingriff.'],
      alltag: 'Wie ein Gummiring, den du mit zwei Fingern in einem Becher herumdrückst: Der Ring rollt langsam in die Gegenrichtung.',
      falle: 'i = z_CS : z_FS rechnen wie bei Stirnrädern. Beim Harmonic-Drive-Getriebe zählt die Zahndifferenz.',
      test: 'Harmonic-Drive-Getriebe: i = z_FS : (z_CS − z_FS). Sehr grosse Übersetzung in einer Stufe, praktisch spielfrei und kompakt.',
    });
  },

  g11: (p) => E([
    ['Denk an einen Roboterarm. Er muss langsam und kräftig drehen und genau stehen bleiben. Welche Eigenschaft des Getriebes hilft dabei?', bildVon('g11', p)],
    ['Der Flexspline hat nur wenige Zähne weniger als der Ring. Er rückt pro Umdrehung nur um diese Zähne weiter. Das gibt eine sehr grosse Übersetzung.', dazu(() => wellFront(0), (s) => drehsinn(s, 320, 165, 48, true, 0, 110))],
    ['An beiden Enden der Ellipse sind viele Zähne gleichzeitig im Eingriff. Der Flexspline wird satt in den Ring gedrückt. Darum gibt es fast kein Spiel.', ring(() => wellFront(0), [195, 165, 24], [445, 165, 24])],
    [`a) Der grösste Vorteil ist: ${antwort('g11', p, 0)}. Der Arm wackelt nicht und steht genau.`, tafel([['Getriebe', 'i in einer Stufe'], ['Stirnrad', 'bis etwa 6'], ['Harmonic Drive', 'etwa 30 bis 320']], [220, 260], [2])],
    ['Der Wirkungsgrad ist nicht der Grund. Das ständige Verformen kostet Leistung. «Kreuzen» stimmt auch nicht: An- und Abtrieb liegen auf einer Achse.', rahmen(() => wellSchnitt([]), [34, 149, 582, 42])],
    [`b) Verformt wird das dünne rote Teil: ${antwort('g11', p, 1)}. Der Wave Generator ist zwar elliptisch, aber starr. Er verformt den anderen.`, schnitt([2, 3], [3])],
  ]),

  g47: (p: { s: [number, number, number]; n1: number }) => {
    const [ig, st, i] = p.s, n2 = p.n1 / ig, R: [number, number] = i === 4 ? [17, 68] : [17, 85];
    const bild = (k: number, namen?: string[]): Bild => () => schema({ stufen: Array(k).fill(R), namen });
    const zw = Array.from({ length: st }, (_, k) => p.n1 / i ** (k + 1));
    const block = bildVon('g47', p);
    return E([
      [gegGes(`${eq(`i_ges = ${ig}`)}, höchstens etwa i = 6 pro Stufe, ${v(`n_1 = ${p.n1} /min`)}`, 'a) Anzahl Stufen, b) i pro Stufe, c) n_2'), block],
      ['Stufen hintereinander <b>multiplizieren</b> sich. Die zweite Stufe teilt die schon kleinere Drehzahl nochmals.', bild(2, ['z_1', 'z_2', 'z_3', 'z_4'])],
      [`a) Probiere mit i = 6: eine Stufe schafft 6, zwei schaffen ${eq('6 · 6 = 36')}, drei schaffen ${eq('6 · 6 · 6 = 216')}.`, tafel([['Stufen', 'höchstens möglich', `reicht für ${ig}?`], ['1', '6', 'nein'], ['2', '36', ig <= 36 ? 'ja' : 'nein'], ['3', '216', 'ja']], [110, 230, 220], [st])],
      [`${ig} liegt zwischen ${st === 2 ? '6 und 36' : '36 und 216'}. Es braucht also mindestens <b>${st} Stufen</b>.`, tausche(block, ['? Stufen', `${st} Stufen`])],
      [`b) Alle Stufen sind gleich. Gesucht ist die Zahl, die ${st}-mal mit sich selbst multipliziert ${ig} gibt: ${eq(`${Array(st).fill(i).join(' · ')} = ${ig}`)}. Also ${eq(`i = ${i}`)} pro Stufe.`, mitZeilen(bild(st), [`${Array(st).fill(i).join(' · ')} = ${ig}`, `i = ${i} pro Stufe`], { resultat: true })],
      [`c) Für den Abtrieb zählt die ganze Übersetzung: ${eq(`${v('n_2')} = ${p.n1} /min : ${ig} ${w(n2, 2)} /min`)}.`, mitZeilen(tausche(block, ['? Stufen', `${st} Stufen`]), [`n_2 = ${p.n1} : ${ig} ${w(n2, 2)} /min`], { resultat: true })],
      [`Kontrolle Stufe für Stufe, immer durch ${i}: ${p.n1} → ${zw.map((x) => fmt(x, 2)).join(' → ')} /min. Am Schluss steht dieselbe Drehzahl. Und ${i} liegt unter 6.`, mitZeilen(bild(st), [[p.n1, ...zw.map((x) => fmt(x, 2))].join(' → ')])],
    ]);
  },
};
