// Bild-Erklärung zum Paket «Kunststoffteil, Blechteil und Kaufteil» (mzk1 bis mzk14).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, line, txt } from '../../../core/draw/svg';
import { dazu, E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { fmt } from '../../../core/zahl';
import * as B from './kunststoff-bilder';
import { buchsenLaenge, DREHT, h13, spiel, teilung } from './kunststoff';

type P = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const r = (b: Bild, ...orte: [number, number, number?][]): Bild => dazu(b, (s) => orte.forEach(([x, y, q]) => B.ring(s, x, y, q)));
const X = B.RX, Y = B.RY;
const S60 = Math.sin(Math.PI / 3);
/** Orte der Teile in der Führungsrolle (Standardmasse) zum Umkreisen. */
const ORT: Record<string, [number, number, number?]> = {
  Rolle: [X(6), Y(36), 24], Abdeckkappe: [X(23.5), Y(26), 26], Lageraussenring: [X(14), Y(14.4), 18], Lagerinnenring: [X(14), Y(7.7), 18],
  Distanzbuchse: [X(27), Y(7.4), 20], Achsbolzen: [X(5), Y(0), 32], Mutter: [X(45), Y(8), 24],
};

export const KUNSTSTOFF_SCHRITTE: SchrittMap = {
  mzk1: () => {
    const b: Bild = () => B.rolle({ namen: true });
    return E([
      ['Zuerst den Überblick: eine Rolle auf einem Bolzen, im Vollschnitt. Rechts steht der Halter der Maschine.', b],
      ['Vergleiche die Muster. Rolle und Kappe sind <b>gekreuzt</b> schraffiert: Kunststoff. Die Distanzbuchse hat einfache Linien: Metall.', r(b, ORT.Rolle, ORT.Abdeckkappe, ORT.Distanzbuchse)],
      ['Rolle und Kappe berühren sich. Beide sind aus Kunststoff. Darum hat die Kappe <b>engere</b> Linien. So siehst du zwei Teile.', r(b, [X(23.5), Y(32), 26])],
      ['Halter und Mutter: schmale <b>Strich-Zweipunktlinie</b>, keine Schraffur. Das sind angrenzende Teile. Sie gehören nicht zur Baugruppe.', r(b, [X(37), Y(36), 26], ORT.Mutter)],
      ['Der Achsbolzen ist ein volles Teil auf der Achse. Er bleibt weiss, denn volle Bolzen schneidet man nicht längs.', r(b, ORT.Achsbolzen, [X(52), Y(0), 28])],
    ], { falle: 'Strich-Zweipunkt ist nicht «verdeckt». Verdeckte Kanten sind reine Strichlinien.', test: 'Gekreuzt = Kunststoff. Strich-Zweipunkt = angrenzendes Teil.' });
  },
  mzk2: (p: P) => {
    const b: Bild = () => B.rolle({ namen: true });
    return E([
      ['Beginne beim Halter. Er gehört zur Maschine und steht still.', r(b, [X(37), Y(40), 28])],
      ['Die Mutter zieht den Bolzen an. Dadurch sind Innenring, Distanzbuchse und Halter zusammengeklemmt. Alle drei stehen still.', r(b, ORT.Lagerinnenring, ORT.Distanzbuchse, [X(37), Y(9), 20])],
      ['Die Kugeln sind die Grenze. Alles ausserhalb der Kugeln darf drehen: Aussenring, Rolle und Kappe.', r(b, [X(14), Y(11), 20], ORT.Rolle, ORT.Abdeckkappe)],
      [p.i.map((x: number, n: number) => `${'abcd'[n]}) ${DREHT[x][0]}: <b>${DREHT[x][1] ? 'dreht sich' : 'steht still'}</b>`).join('<br>'), r(b, ...p.i.map((x: number) => ORT[DREHT[x][0]]))],
      ['e) Kette der Klemmung: Bolzenkopf → Innenring → Distanzbuchse → Halter → Mutter. Die Kappe hat Luft zur Buchse und wird nicht geklemmt.', r(b, [X(23.5), Y(9.4), 18])],
    ], { test: 'Vom festen Teil aus der Klemmung folgen. An den Kugeln wechselt es.' });
  },
  mzk3: (p: P) => {
    const b: Bild = () => B.rolle({ fehler: p.f });
    const O: Record<B.RFehler, [number, number, number?]> = { halter: [X(37), Y(36), 30], kappe: [X(23.5), Y(27), 28], bolzen: [X(5), Y(0), 34], kugel: [X(14), Y(11), 22] };
    const T: Record<B.RFehler, string> = {
      halter: 'Der <b>Halter</b> ist schraffiert. Er ist aber ein angrenzendes Teil. Richtig: nur der Umriss mit Strich-Zweipunktlinie.',
      kappe: '<b>Kappe und Rolle</b> haben das gleiche Muster. Sie berühren sich. Richtig: anderer Linienabstand.',
      bolzen: 'Der <b>Achsbolzen</b> ist schraffiert. Volle Bolzen schneidet man nicht längs. Richtig: weiss, mit den Kanten vom Sechskant.',
      kugel: 'Die <b>Kugeln</b> sind schraffiert. Wälzkörper sind voll und bleiben ungeschnitten. Richtig: weiss.',
    };
    return E([
      ['Geh der Reihe nach: angrenzende Teile, volle Teile, Teile, die sich berühren.', b],
      ...p.f.map((x: B.RFehler): [string, Bild] => [T[x], r(b, O[x])]),
      ['So ist die Zeichnung richtig. Vergleiche die drei Stellen.', () => B.rolle()],
    ]);
  },
  mzk4: (p: P) => {
    const b: Bild = () => B.rolle({ b: p.b, t: p.t, a: p.a, masse: 'L = ?' }), L = buchsenLaenge(p);
    return E([
      [gegGes(`Breite ${p.b} mm, Rollenkante bis Lager ${p.t} mm, Lager B = 10 mm, Luft ${p.a} mm`, 'Länge L der Distanzbuchse'), b],
      ['Die Buchse liegt links am Innenring und rechts am Halter an. Sie bestimmt, wie weit die Rolle vom Halter weg ist.', r(b, [X(p.t + 12), Y(7.4), 20])],
      ['Es gibt zwei gleich lange Wege von der linken Rollenkante bis zum Halter. Oben über Lager und Buchse, unten über Rolle und Luft.', hebe(b, 'L = ?', String(p.b))],
      [`Unten: ${p.b} + ${p.a} = ${p.b + p.a} mm. Oben: ${p.t} + 10 + L.`, mitZeilen(b, [`${p.t} + 10 + L = ${p.b + p.a}`])],
      [`a) L = ${p.b + p.a} − ${p.t} − 10 = <b>${L} mm</b>`, mitZeilen(() => B.rolle({ b: p.b, t: p.t, a: p.a, masse: String(L) }), [`L = ${p.b + p.a} − ${p.t} − 10`, `L = ${L} mm`], { resultat: true })],
      [`b) Kontrolle mit Denken: Ist die Buchse 5 mm kürzer, sind die ${p.a} mm Luft weg. Die Rolle streift am Halter.`, r(b, [X(p.b + p.a / 2), Y(-36), 20])],
      ['c) Die Buchse steht still, der Aussenring dreht. Darum ist die Buchse aussen kleiner als der Aussenring innen.', r(b, [X(p.t + 10), Y(10.8), 18])],
    ]);
  },
  mzk5: (p: P) => {
    const o = { H: p.H, D: p.D, d: p.d, masse: true, ebenheit: true }, b: Bild = () => B.halter(o);
    const g = p.H + p.D / 2, w = (p.D - p.d) / 2, c = p.H - p.D / 2 - 6;
    return E([
      [gegGes(`Achshöhe ${p.H} mm, ⌀${p.D}, ⌀${p.d}, Fussplatte 6 mm`, 'Gesamthöhe, Wanddicke, Abstand Fussplatte bis Ring'), b],
      [`Die Achshöhe ${p.H} endet an der Mittellinie. Darüber liegt noch der Radius: ${p.D} : 2 = ${fmt(p.D / 2, 1)} mm.`, hebe(b, String(p.H), `⌀${p.D}`)],
      [`a) Gesamthöhe = ${p.H} + ${fmt(p.D / 2, 1)} = <b>${fmt(g, 1)} mm</b>`, mitZeilen(() => B.halter({ ...o, gesamt: `(${fmt(g, 1)})` }), [`${p.H} + ${p.D} : 2 = ${fmt(g, 1)} mm`], { resultat: true })],
      [`b) Der Ring hat zwei Wände. (${p.D} − ${p.d}) : 2 = <b>${fmt(w, 1)} mm</b>`, mitZeilen(hebe(b, `⌀${p.D}`, `⌀${p.d}`), [`(${p.D} − ${p.d}) : 2 = ${fmt(w, 1)} mm`], { resultat: true })],
      [`c) Unter der Achse geht der Radius weg, dann noch die Fussplatte: ${p.H} − ${fmt(p.D / 2, 1)} − 6 = <b>${fmt(c, 1)} mm</b>`, mitZeilen(hebe(b, String(p.H), '6'), [`${p.H} − ${fmt(p.D / 2, 1)} − 6 = ${fmt(c, 1)} mm`], { resultat: true })],
      [`Kontrolle von unten nach oben: 6 + ${fmt(c, 1)} + ${p.D} = ${fmt(6 + c + p.D, 1)} mm. Das ist wieder die Gesamthöhe.`, () => B.halter({ ...o, gesamt: `(${fmt(g, 1)})` })],
      ['d) Klammern = Hilfsmass. Es folgt aus den anderen Massen und wird nicht toleriert. Der Rahmen um die Achshöhe heisst: theoretisch genaues Mass.', hebe(b, '(?)', String(p.H))],
      ['e) 4× und CZ gehören zusammen: vier Füsse, <b>eine</b> gemeinsame Toleranzzone. So wackelt der Halter nicht.', hebe(b, '4×', '0,05 CZ')],
    ]);
  },
  mzk6: (p: P) => {
    const b: Bild = () => B.profilWahl(p.q, p.r), n = B.kanten(p.q, 14).length;
    return E([
      ['Die Schnittlinie B-B steht senkrecht zur Achse der Stütze. Die Pfeile zeigen die Blickrichtung.', b],
      [`Zähle die breiten, parallelen Kanten an der Stütze. Es sind <b>${n}</b>.`, dazu(b, (s) => { txt(s, 300, 300, `${n} Kanten`, { 'font-size': 21, 'font-weight': 700, fill: C.V, 'text-anchor': 'middle' }); })],
      ['Jeder Flansch gibt zwei Kanten. Ein Steg, der frei endet, gibt eine Kante.', b],
      [`a) Dazu passt <b>${'ABCD'[p.r.indexOf(p.q)]}</b>: ${B.PROFIL_NAME[p.q as B.Profil]}.`, () => B.profilWahl(p.q, p.r, true)],
      ['b) In A-A läuft die Schnittebene längs an der Stütze entlang. Rippen schneidet man nicht längs, sie bleiben weiss. Quer in B-B sind sie schraffiert.', () => B.profilWahl(p.q, p.r, true)],
      ['c) Dünne, gleich dicke Rippen kühlen gleichmässig ab. Eine volle Stütze würde innen nachziehen: Das gibt Einfallstellen.', () => B.profilWahl(p.q, p.r, true)],
    ]);
  },
  mzk7: (p: P) => {
    const b: Bild = () => B.halter({ w: p.w, H: 52, breite: String(p.w), waag: 'b = ?' }), v = p.w / S60, t = p.m * S60;
    return E([
      [gegGes(`Breite quer ${p.w} mm, Winkel 60°, waagrecht gemessener Flansch ${fmt(p.m, 1)} mm`, 'b waagrecht und wirkliche Dicke t'), b],
      ['Schneide eine schräge Stange waagrecht durch, wie eine Salami schräg geschnitten. Die Schnittfläche wird <b>länger</b>.', hebe(b, 'b = ?')],
      [`Rechtwinkliges Dreieck: b ist die Hypotenuse. ${p.w} liegt dem Winkel 60° gegenüber. Darum gilt sin 60° = ${p.w} : b.`, mitZeilen(hebe(b, String(p.w), '60°'), [`sin 60° = ${p.w} : b`])],
      [`a) b = ${p.w} : 0,866 = <b>${fmt(v, 1)} mm</b>`, mitZeilen(() => B.halter({ w: p.w, H: 52, breite: String(p.w), waag: `b = ${fmt(v, 1)}` }), [`b = ${p.w} : sin 60° = ${fmt(v, 1)} mm`], { resultat: true })],
      [`b) Jetzt umgekehrt: Der Kollege hat die längere Strecke. t = ${fmt(p.m, 1)} · 0,866 = <b>${fmt(t, 1)} mm</b>`, mitZeilen(b, [`t = ${fmt(p.m, 1)} · sin 60° = ${fmt(t, 1)} mm`], { resultat: true })],
      [`Kontrolle: ${fmt(v, 1)} ist grösser als ${p.w}, und ${fmt(t, 1)} ist kleiner als ${fmt(p.m, 1)}. Waagrecht ist immer länger.`, b],
      ['c) Nur der Schnitt quer zur Achse zeigt die wirklichen Dicken. Darum liegt die Schnittlinie schräg.', () => B.profilWahl('I', ['T', 'I', 'III', 'voll'], true)],
    ], { alltag: 'Schneidest du eine Salami schräg, werden die Scheiben oval und länger. Gerade geschnitten sind sie rund.' });
  },
  mzk8: (p: P) => {
    const b: Bild = () => B.formschraege(p), v = teilung(p), z = Math.tan((p.al * Math.PI) / 180) * (p.B / 2);
    const g: Bild = () => B.formschraege({ ...p, zeigen: true, mitteText: 'D = ?' });
    return E([
      [gegGes(`d = ${p.h} mm, Breite ${p.B} mm, α = ${fmt(p.al)}° (TP)`, 'Höhe D an der Teilungsebene'), b],
      ['a) Die Raute mit M steht an der <b>Teilungsebene</b>. Dort treffen sich die zwei Hälften der Form. Sie ist eine schmale Volllinie.', hebe(b, 'M')],
      ['b) Das Dreieck zeigt übertrieben die Form: aussen tief, an der Teilungsebene hoch. TP heisst: Die Schräge kommt zum Nennmass dazu.', hebe(g, `${fmt(p.al)}°TP`)],
      [`Eine Schräge geht von der Aussenkante bis zur Teilungsebene. L = ${p.B} : 2 = ${p.B / 2} mm.`, dazu(g, (s) => { line(s, 330, 206, 330 + (p.B / 2) * 3.4, 206, { stroke: C.V, 'stroke-width': 3 }); txt(s, 338, 196, 'L', { 'font-size': 21, 'font-weight': 700, fill: C.V }); })],
      [`Zuwachs einer Schräge: tan ${fmt(p.al)}° · ${p.B / 2} = ${fmt(z, 3)} mm. Es gibt oben und unten eine, also zweimal.`, mitZeilen(g, [`tan ${fmt(p.al)}° · ${p.B / 2} = ${fmt(z, 3)} mm`])],
      [`c) D = ${p.h} + 2 · ${fmt(z, 3)} = <b>${fmt(v, 2)} mm</b>`, mitZeilen(() => B.formschraege({ ...p, zeigen: true, mitteText: fmt(v, 2) }), [`D = ${p.h} + 2 · ${fmt(z, 3)}`, `D = ${fmt(v, 2)} mm`], { resultat: true })],
      [`Kontrolle: Der Zuwachs ist klein (${fmt(v - p.h, 2)} mm). Bei nur ${fmt(p.al)}° muss das so sein. D ist grösser als d, wie bei TP verlangt.`, g],
      ['d) Beim Öffnen fahren die Hälften nach links und rechts weg. Mit der Schräge löst sich das Teil sofort und reibt nicht.', g],
    ], { falle: 'L ist die halbe Breite, nicht die ganze.', test: 'TP: plus, Nennmass aussen. TM: minus, Nennmass an der Teilungsebene.' });
  },
  mzk9: (p: P) => {
    const b = (h?: 'tol' | 'liste' | 'stoff' | 'ra'): Bild => () => B.angaben({ ...p, hervor: h });
    return E([
      [gegGes(`Bestellung ${p.n} Stück «Rohrhalter komplett»`, 'Bedeutung der Angaben und Anzahl Gewindebuchsen'), b()],
      ['a) ISO 20457 enthält die Allgemeintoleranzen für <b>Formteile aus Kunststoff</b>. Sie gilt für alle Masse ohne eigene Toleranz.', b('tol')],
      [`b) TG heisst Toleranzgruppe, von 1 (eng) bis 9 (grob). Enger als TG${p.tg} ist zum Beispiel <b>TG${p.tg - 1}</b>.`, hebe(b('tol'), /ISO 20457/)],
      ['c) PA66 ist Polyamid 66. GF30 heisst <b>30 % Glasfasern</b>. Das macht den Halter steifer.', b('stoff')],
      ['d) Kreis im Symbol: <b>Material abtragen ist nicht erlaubt</b>. Die Fläche kommt fertig aus der Form.', b('ra')],
      [`e) Position 2, Menge <b>4</b> pro Halter. ${p.n} · 4 = <b>${4 * p.n} Stück</b>`, mitZeilen(b('liste'), [`${p.n} · 4 = ${4 * p.n} Stück`], { resultat: true })],
    ]);
  },
  mzk10: () => {
    const b: Bild = () => B.buchse();
    return E([
      ['Schau zuerst auf die Muster. 1 ist gekreuzt, 2 ist einfach schraffiert.', b],
      ['a) Gekreuzt: Kunststoff. Einfach: Metall. Beide berühren sich, darum sind die Muster verschieden.', () => B.buchse({ farbe: true })],
      ['b) Der Kunststoff liegt überall satt an der Buchse. Sie lag schon in der Form, als er eingespritzt wurde.', () => B.buchse({ farbe: true })],
      ['c) In der Rille sitzt Kunststoff. Will man die Buchse herausziehen, sperrt er. Gegen Drehen hilft der Rändel.', r(b, [320 - 3.25 * 24, 50 + 3 * 24, 26], [320 + 3.25 * 24, 50 + 3 * 24, 26])],
      ['d) Innen hat die Buchse das Gewinde M5 aus Metall. Es hält viel öfter als ein Gewinde im weichen Kunststoff.', hebe(b, 'M5')],
    ], { alltag: 'Wie ein Knopf mit Öse, der fest in den Stoff eingenäht ist: Er reisst nicht so leicht aus.' });
  },
  mzk11: (p: P) => {
    const b: Bild = () => B.buegel(p), l = B.buegelLaenge(p), n: Bild = () => B.buegel(p, { neutral: true }), e = p.s + p.R;
    return E([
      [gegGes(`a = ${p.a}, b = ${p.b}, c = ${p.c} mm (aussen), t = ${p.s} mm, R = ${p.R} mm, k = 0,33`, 'gestreckte Länge L'), b],
      ['Beim Biegen wird das Blech aussen länger und innen kürzer. Dazwischen liegt die <b>neutrale Faser</b> (orange). Ihre Länge bleibt gleich.', n],
      [`Jede Ecke braucht auf beiden Seiten s + R = ${p.s} + ${p.R} = ${e} mm. So viel fehlt an jedem geraden Stück pro Ecke.`, hebe(n, `2× R${fmt(p.R)}`, `t = ${fmt(p.s)}`)],
      [`Gerade Stücke: ${p.a} − ${e} = ${l.g[0]}, ${p.b} − 2 · ${e} = ${l.g[1]}, ${p.c} − ${e} = ${l.g[2]} mm.`, mitZeilen(n, [`${l.g[0]} + ${l.g[1]} + ${l.g[2]}`])],
      [`a) Zusammen: ${l.g.join(' + ')} = <b>${l.gerade} mm</b>`, mitZeilen(n, [`gerade: ${l.gerade} mm`], { resultat: true })],
      [`b) Radius der neutralen Faser: ${p.R} + 0,33 · ${p.s} = ${fmt(p.R + 0.33 * p.s, 2)} mm. Ein Viertelkreis: π/2 · ${fmt(p.R + 0.33 * p.s, 2)} = <b>${fmt(l.bogen, 2)} mm</b>`, mitZeilen(n, [`Bogen = π/2 · ${fmt(p.R + 0.33 * p.s, 2)} = ${fmt(l.bogen, 2)} mm`], { resultat: true })],
      [`c) L = ${l.gerade} + 2 · ${fmt(l.bogen, 2)} = <b>${fmt(l.L, 1)} mm</b>`, mitZeilen(() => B.buegel(p, { L: fmt(l.L, 1), neutral: true }), [`L = ${l.gerade} + 2 · ${fmt(l.bogen, 2)}`, `L = ${fmt(l.L, 1)} mm`], { resultat: true })],
      [`Kontrolle: Aussenmasse zusammen ${p.a + p.b + p.c} mm. L muss etwas kleiner sein, weil die Ecken sonst doppelt zählen. Stimmt.`, () => B.buegel(p, { L: fmt(l.L, 1) })],
      [`d) k · s = 0,33 · ${p.s} = ${fmt(0.33 * p.s, 2)} mm ab der Innenseite. Die Mitte wäre bei ${fmt(p.s / 2, 1)} mm. Also liegt die Faser <b>näher innen</b>.`, n],
    ]);
  },
  mzk12: (p: P) => {
    const b: Bild = () => B.stuetzblech(p), s = spiel(p), f = (x: number) => fmt(x, 1);
    return E([
      [gegGes(`Zapfen ${f(p.z + p.dz)} (+${f(p.tz)} / 0), Schlitz ${f(p.z + p.ds)} (+${f(p.ts)} / 0)`, 'Mindestspiel und Höchstspiel'), b],
      ['Suche die zwei Masse, die zusammengehören: Zapfen oben, Schlitz unten.', () => B.stuetzblech(p, { hervor: 'spiel' })],
      [`Grenzmasse. Zapfen: ${f(p.z + p.dz)} bis ${f(p.z + p.dz + p.tz)} mm. Schlitz: ${f(p.z + p.ds)} bis ${f(p.z + p.ds + p.ts)} mm.`, mitZeilen(b, [`Zapfen ${f(p.z + p.dz)} … ${f(p.z + p.dz + p.tz)}`, `Schlitz ${f(p.z + p.ds)} … ${f(p.z + p.ds + p.ts)}`])],
      [`a) Am engsten: kleinster Schlitz, grösster Zapfen. ${f(p.z + p.ds)} − ${f(p.z + p.dz + p.tz)} = <b>${f(s.min)} mm</b>`, mitZeilen(b, [`S_min = ${f(s.min)} mm`], { resultat: true })],
      [`b) Am weitesten: grösster Schlitz, kleinster Zapfen. ${f(p.z + p.ds + p.ts)} − ${f(p.z + p.dz)} = <b>${f(s.max)} mm</b>`, mitZeilen(b, [`S_max = ${f(s.max)} mm`], { resultat: true })],
      [`Kontrolle: Der Unterschied ist die Summe beider Toleranzen: ${f(p.tz)} + ${f(p.ts)} = ${f(s.max - s.min)} mm. Das Teil lässt sich immer stecken, weil a) grösser als 0 ist.`, b],
      ['c) Das Blech ist überall gleich dick. <b>t = 3</b> genügt, eine zweite Ansicht zeigt nichts Neues.', () => B.stuetzblech(p, { hervor: 'dicke' })],
      ['d) Voller Punkt: die Fläche vorn. Strichlinie mit leerem Kreis: die <b>Rückseite</b>. Die Oberfläche Ra 3,2 gilt so für beide Seiten.', () => B.stuetzblech(p, { hervor: 'rueck' })],
    ]);
  },
  mzk13: (p: P) => {
    const b = (q?: 'sr' | 'schraffur' | 'gewinde'): Bild => () => B.griff(p, { ring: q });
    return E([
      [gegGes(`(${p.lm}), (SR${fmt(p.r)}), (${p.lg}), (${p.ls})`, 'Gesamtlänge und Länge vom Gewinde'), b()],
      ['a) Der Griff kommt fertig vom Lieferanten. Niemand fertigt nach diesen Massen. Darum stehen sie als Hilfsmasse in <b>Klammern</b>.', hebe(b(), /^\(/)],
      ['d) S heisst sphärisch, R heisst Radius. Das Ende links ist eine <b>Kugel</b>.', b('sr')],
      [`b) Bis zur Kugelmitte sind es ${p.lm} mm. Dazu kommt ein Radius: ${p.lm} + ${fmt(p.r)} = <b>${fmt(p.lm + p.r)} mm</b>`, mitZeilen(() => B.griff(p, { gesamt: fmt(p.lm + p.r) }), [`${p.lm} + ${fmt(p.r)} = ${fmt(p.lm + p.r)} mm`], { resultat: true })],
      [`c) Das Gewinde endet bei ${p.lg} mm. Vorne sind ${p.ls} mm Senkung. ${p.lg} − ${p.ls} = <b>${p.lg - p.ls} mm</b>`, mitZeilen(b('gewinde'), [`${p.lg} − ${p.ls} = ${p.lg - p.ls} mm`], { resultat: true })],
      [`Kontrolle: Das Kernloch darf nicht aus der Kugel kommen. Es endet kurz nach ${p.lg} mm, der Griff ist ${fmt(p.lm + p.r)} mm lang. Gut.`, b()],
      ['e) Eine schmale Freihandlinie begrenzt den <b>Teilausbruch</b>. Gekreuzte Schraffur: Der Griff ist aus Kunststoff.', b('schraffur')],
    ]);
  },
  mzk14: (p: P) => {
    const b = (q?: 'plan' | 'schicht' | 'bohrung'): Bild => () => B.scheibe(p, { ring: q }), G = p.d + h13(p.d), v = (2 * p.n) / 1000;
    return E([
      [gegGes(`Bohrung ⌀${fmt(p.d)} H13 (+${fmt(h13(p.d), 2)} / 0), Schicht ${p.n} µm`, 'Bedeutung der Angabe, Höchstmass, Einfluss der Schicht'), b()],
      ['Lies von links nach rechts: ISO 4526 ist die Norm für Nickelschichten. <b>Cu</b> ist der Grundwerkstoff, hier Messing.', b('schicht')],
      [`<b>Ni${p.n}</b>: Nickel, mindestens ${p.n} µm dick. Der doppelte Schrägstrich zeigt: Hier fehlt ein Schritt, zum Beispiel eine Wärmebehandlung.`, hebe(b('schicht'), /ISO 4526/)],
      ['c) Beide <b>Planflächen</b> haben das Symbol mit Kreis: nicht spanend bearbeiten. Für den Rest gilt die Angabe unten.', b('plan')],
      [`d) Höchstmass = ${fmt(p.d)} + ${fmt(h13(p.d), 2)} = <b>${fmt(G, 2)} mm</b>`, mitZeilen(b('bohrung'), [`${fmt(p.d)} + ${fmt(h13(p.d), 2)} = ${fmt(G, 2)} mm`], { resultat: true })],
      [`e) Die Schicht liegt rundherum. Der Durchmesser wird auf zwei Seiten kleiner: 2 · ${p.n} = ${2 * p.n} µm = <b>${fmt(v, 2)} mm</b>`, mitZeilen(b('bohrung'), [`2 · ${p.n} µm = ${fmt(v, 2)} mm`], { resultat: true })],
      [`Kontrolle: ${fmt(v, 2)} mm sind viel weniger als die Toleranz ${fmt(h13(p.d), 2)} mm. Die Schicht stört hier kaum.`, b()],
    ]);
  },
};
