// Zeichnungs-Baukasten: fehlende Kanten an prismatischen Körpern (Projektionsmethode 1).
// Alle Kanten und Linienarten rechnet das Körpermodell in bilder-kanten-koerper.ts. Hier stehen nur Körper, Auswahl der fehlenden Kanten und Text.
import { task, type Task } from '../../../core/types';
import { mischen, pick } from '../../../core/zahl';
import { NAME, ansichtenAsk, innen, prisma, projektion, quader, raumbild, type Fehlt, type Sicht, type Teil3D } from './bilder-kanten-koerper';

const B = 60, T = 40, H = 40;
type P2 = [number, number];
/** Spiegelt links und rechts. */
const mx = (m: boolean) => (x: number) => (m ? B - x : x);
const qx = (m: boolean, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => quader(Math.min(mx(m)(x0), mx(m)(x1)), Math.max(mx(m)(x0), mx(m)(x1)), y0, y1, z0, z1);
const teil = (plus: Teil3D['plus'], minus: Teil3D['minus'] = [], loecher: Teil3D['loecher'] = [], mass: Teil3D['mass'] = [B, T, H]): Teil3D => ({ plus, minus, loecher, mass });

const LAGE = 'Rechts steht die Ansicht von links, unten die Draufsicht.';
const PFEILE = 'Pfeil V = Blick von vorn, S = von links, D = von oben.';
const beide = ['breit', 'strich'] as ('breit' | 'strich')[];
const vonLinks = (was: string, davor: string) => (verdeckt: boolean) =>
  verdeckt ? `${was} liegt von links gesehen hinter ${davor}. Also verdeckte Kante.` : `Von links siehst du ${was.charAt(0).toLowerCase()}${was.slice(1)} direkt. Nichts steht davor.`;

// bq1 Winkel
interface P1 { m: boolean; b: number; c: number }
const winkel = (p: P1) => teil([qx(p.m, 0, B, 0, T, 0, p.c), qx(p.m, 0, p.b, 0, T, p.c, H)]);
// bq2 Nut längs oder quer
interface PN { quer: boolean; a: number; w: number; f: number }
const nut = (p: PN) => teil([quader(0, B, 0, T, 0, H)], [p.quer ? quader(0, B, p.a, p.a + p.w, p.f, H) : quader(p.a, p.a + p.w, 0, T, p.f, H)]);
// bq3 T-Nut
interface PT { o: number; f: number; g: number; dx: number }
const tNut = (p: PT) => teil([quader(0, B, 0, T, 0, H)], [quader(p.dx, p.dx + p.o + 20, 0, T, p.f, p.g), quader(p.dx + 10, p.dx + 10 + p.o, 0, T, p.g, H)]);
// bq4 Schräge mit Nut
interface PS { g: number; w: number; f: number }
const pult = (p: PS) => teil([prisma('x', [[0, 0], [T, 0], [T, H], [30, H], [0, 10]], 0, B)], [quader(p.g, p.g + p.w, 0, T, p.f, H)]);
// bq5 Ausklinkung an der Ecke
interface PE { m: boolean; a: number; b: number; c: number }
const ecke = (p: PE) => teil([quader(0, B, 0, T, 0, H)], [qx(p.m, 0, p.a, 0, p.b, H - p.c, H)]);
// bq6 Winkel mit Bohrung
interface PB { m: boolean; c: number; r: number }
const bohrWinkel = (p: PB) => teil([qx(p.m, 0, B, 0, T, 0, p.c), qx(p.m, 0, 14, 0, T, p.c, H)], [], [{ achse: 'z', a: mx(p.m)(37), b: 20, r: p.r, von: 0, bis: p.c }]);
// bq7 Schwalbenschwanz (Führungsleiste)
interface PW { z: number; o: number; dx: number }
const schwalbe = (p: PW) => teil([quader(0, B, 0, T, 0, p.z), prisma('y', [[p.dx + 10, p.z], [p.dx + 10 + p.o, p.z], [p.dx + 20 + p.o, H], [p.dx, H]], 0, T)]);
// bq8 Zufallskörper
interface PZ { a: number; b: number; c: number; art: number; d: number; wahl: number[] }
const zufall = (p: Omit<PZ, 'wahl'>) => teil([quader(0, B, 0, T, 0, H)], [
  quader(0, p.a, 0, p.b, p.c, H),
  p.art === 0 ? quader(40, B, 0, T, p.d, H) : quader(40, B, 0, p.d, 0, H),
]);
/** Alle Kanten im Innern der drei Ansichten als mögliche Lücken. */
const luecken = (t: Teil3D): Fehlt[] => (['V', 'SL', 'D'] as Sicht[]).flatMap((s) => innen(projektion(t, s)).map((l): Fehlt => {
  const k = (q: P2): P2 => (s === 'SL' ? [-q[0], q[1]] : q);
  return {
    s, von: k(l.a), bis: k(l.b), name: `${l.a[0] === l.b[0] ? 'senkrechte' : 'waagrechte'} Kante`,
    warum: (v) => (v
      ? `An dieser Stelle knickt der Körper, aber Material steht davor. In der ${NAME[s]} ist die Kante verdeckt.`
      : `Hier stossen zwei Flächen zusammen, und in der ${NAME[s]} steht nichts davor. Die Kante ist sichtbar.`),
  };
}));

export const AUFGABEN: Task[] = [
  task<P1>({
    id: 'bq1', karte: 'kanten-koerper', stufe: 1, familie: 'bild', title: 'Winkel: zwei Kanten fehlen',
    gen: () => ({ m: pick([true, false]), b: pick([15, 20, 25]), c: pick([10, 15, 20]) }),
    text: () => `Ein Winkel in drei Ansichten. ${LAGE} <b>Zwei Kanten fehlen.</b> Ergänze sie mit der richtigen Linienart.<br>${PFEILE}`,
    draw: (p) => raumbild(winkel(p), 'Raumbild eines Winkels'),
    asks: (p) => {
      const x = mx(p.m)(p.b);
      return [ansichtenAsk(winkel(p), [
        { s: 'D', von: [x, 0], bis: [x, T], name: 'Kante des Schenkels', warum: 'Der Schenkel ist höher als die Grundplatte. Von oben siehst du seine obere Kante als breite Volllinie.' },
        { s: 'SL', von: [0, p.c], bis: [T, p.c], name: 'Oberseite der Grundplatte', warum: vonLinks('Die Oberseite der Grundplatte', 'dem Schenkel') },
      ], { k: 'Fehlende Kanten zeichnen', arten: beide })];
    },
    tipps: () => ['Suche in der Vorderansicht den Knick. Übertrage ihn nach unten und nach rechts.', 'Schau in Richtung S: Steht der hohe Schenkel vorn oder hinten?'],
    loesung: (p) => ['Draufsicht: An der Stufe liegt eine sichtbare Kante über die ganze Tiefe.', p.m ? 'Von links: Die flache Seite liegt vorn. Die Kante ist sichtbar.' : 'Von links: Der hohe Schenkel steht vorn. Die Kante ist verdeckt (Strichlinie).'],
  }),
  task<PN>({
    id: 'bq2', karte: 'kanten-koerper', stufe: 1, familie: 'bild', title: 'Block mit durchgehender Nut',
    gen: () => {
      const quer = pick([true, false]);
      return { quer, a: quer ? pick([10, 15]) : pick([10, 20, 25]), w: quer ? 15 : pick([15, 20, 25]), f: pick([15, 20, 25]) };
    },
    text: () => `Durch den Block läuft oben eine Nut. In zwei Ansichten fehlen ihre Kanten, zusammen <b>3 Kanten</b>. ${LAGE}<br>${PFEILE}`,
    draw: (p) => raumbild(nut(p), 'Raumbild eines Blocks mit Nut'),
    asks: (p) => {
      const e = p.a + p.w, oben = 'Von oben siehst du in die offene Nut. Ihre Wand ist eine breite Volllinie.';
      const grund = 'Der Nutgrund liegt im Innern. Die Seitenwand steht davor, also Strichlinie.';
      return [ansichtenAsk(nut(p), p.quer ? [
        { s: 'D', von: [0, p.a], bis: [B, p.a], name: 'vordere Nutwand', warum: oben },
        { s: 'D', von: [0, e], bis: [B, e], name: 'hintere Nutwand', warum: oben },
        { s: 'V', von: [0, p.f], bis: [B, p.f], name: 'Nutgrund', warum: grund },
      ] : [
        { s: 'D', von: [p.a, 0], bis: [p.a, T], name: 'linke Nutwand', warum: oben },
        { s: 'D', von: [e, 0], bis: [e, T], name: 'rechte Nutwand', warum: oben },
        { s: 'SL', von: [0, p.f], bis: [T, p.f], name: 'Nutgrund', warum: grund },
      ], { k: 'Kanten der Nut zeichnen', arten: beide })];
    },
    tipps: () => ['In einer Ansicht siehst du die Form der Nut. Von dort überträgst du Breite und Tiefe.', 'Der Nutgrund ist eine Fläche. Quer zur Nut siehst du ihn nur als Linie.'],
    loesung: () => ['Draufsicht: zwei sichtbare Kanten, die Breite der Nut.', 'Quer zur Nut: Der Nutgrund ist verdeckt, eine Strichlinie über die ganze Länge.'],
  }),
  task<PT>({
    id: 'bq3', karte: 'kanten-koerper', stufe: 2, familie: 'bild', title: 'Tisch mit T-Nut',
    gen: () => ({ o: pick([15, 20]), f: 10, g: pick([20, 25]), dx: pick([10, 13, 15]) }),
    text: () => `Ein Stück eines Maschinentischs mit T-Nut. Die Vorderansicht ist fertig. Ergänze in den anderen zwei Ansichten <b>alle 6 Kanten</b> der T-Nut. ${LAGE}`,
    draw: (p) => raumbild(tNut(p), 'Raumbild eines Blocks mit T-Nut'),
    asks: (p) => {
      const o0 = p.dx + 10, o1 = o0 + p.o, t0 = p.dx, t1 = p.dx + p.o + 20;
      const schmal = 'Der schmale Teil der Nut ist oben offen. Von oben siehst du seine Kanten.', breit = 'Der breite Teil liegt unter dem Material. Von oben ist er verdeckt.';
      const d = (x: number, name: string, warum: string): Fehlt => ({ s: 'D', von: [x, 0], bis: [x, T], name, warum });
      const s = (z: number, name: string, warum: string): Fehlt => ({ s: 'SL', von: [0, z], bis: [T, z], name, warum });
      return [ansichtenAsk(tNut(p), [
        d(o0, 'schmaler Teil links', schmal), d(o1, 'schmaler Teil rechts', schmal), d(t0, 'breiter Teil links', breit), d(t1, 'breiter Teil rechts', breit),
        s(p.f, 'Nutgrund', 'Der Nutgrund liegt im Innern. Die Seitenwand steht davor.'), s(p.g, 'Absatz der T-Nut', 'Dort wird die Nut breiter. Auch dieser Absatz liegt hinter der Seitenwand.'),
      ], { k: 'Kanten der T-Nut zeichnen', arten: beide, punkteIn: ['SL', 'D'] })];
    },
    tipps: () => ['Gehe in der Vorderansicht jede Ecke der Nut durch. Jede Ecke ergibt eine Linie nach unten oder nach rechts.', 'Frage bei jeder Linie: Sehe ich sie, oder liegt Material davor?'],
    loesung: () => ['Draufsicht: innen 2 sichtbare Kanten (Öffnung), aussen 2 verdeckte (breiter Teil).', 'Von links: 2 verdeckte Kanten, Nutgrund und Absatz.'],
  }),
  task<PS>({
    id: 'bq4', karte: 'kanten-koerper', stufe: 3, familie: 'bild', title: 'Schräge mit Nut',
    gen: () => ({ g: pick([15, 20, 25]), w: pick([15, 20]), f: pick([20, 25]) }),
    text: () => `Der Block hat vorn eine Schräge. Eine Nut läuft von vorn nach hinten durch. <b>Es fehlen 5 Kanten</b>, mindestens eine in jeder Ansicht. ${LAGE}`,
    draw: (p) => raumbild(pult(p), 'Raumbild eines Blocks mit Schräge und Nut'),
    asks: (p) => {
      const y = p.f - 10, e = p.g + p.w, knick = 'Hier geht die Schräge in die ebene Oberseite über. Die Nut unterbricht diese Kante.';
      return [ansichtenAsk(pult(p), [
        { s: 'V', von: [0, 10], bis: [B, 10], name: 'Beginn der Schräge', warum: 'Hier knickt die senkrechte Vorderfläche in die Schräge. Jeder Knick ist eine Kante.' },
        { s: 'SL', von: [y, p.f], bis: [T, p.f], name: 'Nutgrund', warum: 'Der Nutgrund ist von links verdeckt. Er beginnt erst dort, wo die Nut aus der Schräge austritt.' },
        { s: 'D', von: [p.g, y], bis: [e, y], name: 'Ende des Nutgrunds', warum: 'Hier trifft der Nutgrund auf die Schräge. Die Lage kommt aus der Seitenansicht.' },
        { s: 'D', von: [0, 30], bis: [p.g, 30], name: 'Ende der Schräge links', warum: knick },
        { s: 'D', von: [e, 30], bis: [B, 30], name: 'Ende der Schräge rechts', warum: knick },
      ], { k: 'Fehlende Kanten zeichnen', arten: beide })];
    },
    tipps: () => ['Die Seitenansicht zeigt die Schräge. Übertrage ihre zwei Eckpunkte in die anderen Ansichten.', 'Auf welcher Höhe liegt der Nutgrund? Suche diese Höhe auf der schrägen Linie.', 'Wo die Nut offen ist, gibt es keine Oberseite und darum auch keine Kante.'],
    loesung: (p) => ['Vorderansicht: Beginn der Schräge über die ganze Breite.', `Von links: Nutgrund als Strichlinie, von der Schräge bis hinten (${T - p.f + 10} mm lang).`, 'Draufsicht: Ende des Nutgrunds zwischen den Nutwänden und Ende der Schräge links und rechts der Nut.'],
  }),
  task<PE>({
    id: 'bq5', karte: 'kanten-koerper', stufe: 2, familie: 'umgekehrt', title: 'Ganze Seitenansicht zeichnen',
    gen: () => ({ m: pick([true, false]), a: pick([20, 25, 30]), b: pick([15, 20, 25]), c: pick([15, 20, 25]) }),
    text: () => 'Von einem Quader ist <b>eine Ecke</b> ausgeklinkt. Vorderansicht und Draufsicht sind fertig. Zeichne rechts die <b>ganze Ansicht von links</b>: Umriss und Ausklinkung.',
    asks: (p) => {
      const z = H - p.c, w = vonLinks('Die Ausklinkung', 'dem vollen Material');
      const u = 'Der Quader ist aussen ganz. Der Umriss ist ein Rechteck aus Tiefe × Höhe.';
      const s = (von: P2, bis: P2, name: string, warum: Fehlt['warum']): Fehlt => ({ s: 'SL', von, bis, name, warum });
      return [ansichtenAsk(ecke(p), [
        s([0, 0], [T, 0], 'Umriss unten', u), s([0, H], [T, H], 'Umriss oben', u), s([0, 0], [0, H], 'Umriss rechts (vorn)', u), s([T, 0], [T, H], 'Umriss links (hinten)', u),
        s([0, z], [p.b, z], 'Boden der Ausklinkung', w), s([p.b, z], [p.b, H], 'Rückwand der Ausklinkung', w),
      ], { k: 'Ansicht von links zeichnen', arten: beide, punkteIn: ['SL'] })];
    },
    tipps: () => ['In der Draufsicht liegt vorn unten. In der Ansicht von links liegt vorn rechts.', 'Höhen kommen aus der Vorderansicht, Tiefen aus der Draufsicht.', 'Liegt die Ausklinkung links oder rechts am Körper? Davon hängt die Linienart ab.'],
    loesung: (p) => ['Umriss: Rechteck, 4 breite Volllinien.', 'Die Ausklinkung liegt vorn, also in dieser Ansicht rechts oben.', p.m ? 'Sie ist auf der rechten Körperseite. Von links steht Material davor: 2 Strichlinien.' : 'Sie ist auf der linken Körperseite. Du siehst sie direkt: 2 breite Volllinien.'],
  }),
  task<PB>({
    id: 'bq6', karte: 'kanten-koerper', stufe: 2, familie: 'bild', title: 'Bohrung im Winkel ergänzen',
    gen: () => ({ m: pick([true, false]), c: pick([12, 14, 16]), r: pick([9, 10]) }),
    text: () => `In der Grundplatte ist eine Durchgangsbohrung. Die Draufsicht ist fertig. In den anderen zwei Ansichten fehlt die Bohrung ganz: <b>Zeichne die verdeckten Kanten und die Mittellinien</b>. ${LAGE}`,
    draw: (p) => raumbild(bohrWinkel(p), 'Raumbild eines Winkels mit Bohrung'),
    asks: (p) => {
      const x = mx(p.m)(37), kante = 'Die Bohrung liegt im Innern der Platte. Ihre Begrenzung ist eine Strichlinie von der Unterseite bis zur Oberseite.';
      const achse = 'Jede Bohrung bekommt eine Mittellinie. Sie ragt auf beiden Seiten etwas über die Kante.';
      const paar = (s: Sicht, m: number, a: string, b: string): Fehlt[] => [
        { s, von: [m - p.r, 0], bis: [m - p.r, p.c], name: a, warum: kante }, { s, von: [m + p.r, 0], bis: [m + p.r, p.c], name: b, warum: kante },
        { s, von: [m, -3.5], bis: [m, p.c + 3.5], mitte: true, name: 'Mittellinie', warum: achse },
      ];
      return [ansichtenAsk(bohrWinkel(p), [...paar('V', x, 'Bohrung links', 'Bohrung rechts'), ...paar('SL', 20, 'Bohrung vorn', 'Bohrung hinten')],
        { k: 'Bohrung zeichnen', arten: ['breit', 'strich', 'mitte'], punkteIn: ['V', 'SL'] })];
    },
    tipps: () => ['Übertrage den linken und den rechten Rand des Kreises nach oben in die Vorderansicht.', 'Die Bohrung geht nur durch die Grundplatte, nicht durch den Schenkel.', 'Die Punkte knapp ausserhalb der Platte sind für die Mittellinie.'],
    loesung: (p) => [`Pro Ansicht 2 Strichlinien im Abstand ⌀${2 * p.r} und dazwischen 1 Mittellinie.`, 'Die Strichlinien sind so lang, wie die Grundplatte dick ist.'],
  }),
  task<PW>({
    id: 'bq7', karte: 'kanten-koerper', stufe: 3, familie: 'bild', title: 'Schwalbenschwanz ohne Raumbild',
    gen: () => ({ z: pick([15, 20]), o: pick([15, 20]), dx: pick([10, 12, 15]) }),
    text: () => `Eine Führungsleiste mit Schwalbenschwanz. Das Profil der Vorderansicht läuft unverändert durch die ganze Tiefe. Ergänze die <b>5 fehlenden Kanten</b> in den anderen zwei Ansichten. ${LAGE}`,
    asks: (p) => {
      const oben = 'Die Leiste ist oben am breitesten. Von oben siehst du diese Kante.', fuss = 'Der Fuss der Leiste ist schmaler als oben. Der breite Teil verdeckt ihn.';
      const d = (x: number, name: string, warum: string): Fehlt => ({ s: 'D', von: [x, 0], bis: [x, T], name, warum });
      return [ansichtenAsk(schwalbe(p), [
        d(p.dx, 'obere Kante links', oben), d(p.dx + 20 + p.o, 'obere Kante rechts', oben), d(p.dx + 10, 'Fuss links', fuss), d(p.dx + 10 + p.o, 'Fuss rechts', fuss),
        { s: 'SL', von: [0, p.z], bis: [T, p.z], name: 'Oberseite der Grundplatte', warum: 'Die Platte steht links über die Leiste vor. Von links siehst du ihre obere Kante, nichts steht davor.' },
      ], { k: 'Fehlende Kanten zeichnen', arten: beide, punkteIn: ['SL', 'D'] })];
    },
    tipps: () => ['Jede Ecke des Profils ergibt in der Draufsicht eine Linie über die ganze Tiefe.', 'Was liegt höher: die breite oder die schmale Stelle der Leiste?', 'Stell dir vor, du stehst links neben dem Teil. Was ist dir am nächsten?'],
    loesung: () => ['Draufsicht: aussen 2 sichtbare Kanten (oben breit), innen 2 verdeckte (Fuss).', 'Von links: Die Oberseite der Grundplatte ist sichtbar.'],
  }),
  task<PZ>({
    id: 'bq8', karte: 'kanten-koerper', stufe: 3, familie: 'bild', title: 'Zufallskörper: vier Kanten fehlen',
    gen: () => {
      const art = pick([0, 1]);
      const p = { a: pick([15, 20]), b: 20, c: pick([20, 25]), art, d: 10 };
      const l = luecken(zufall(p)), nr = l.map((_, i) => i);
      // aus jeder Ansicht höchstens zwei
      for (let n = 0; ; n++) {
        const wahl = mischen(nr).slice(0, 4).sort((x, y) => x - y), z = (s: Sicht) => wahl.filter((i) => l[i].s === s).length;
        if (n > 200 || (z('V') < 3 && z('SL') < 3 && z('D') < 3)) return { ...p, wahl };
      }
    },
    text: () => `Aus einem Quader sind zwei Stücke herausgefräst. In den drei Ansichten <b>fehlen 4 Kanten</b>. Finde sie. ${LAGE}<br>${PFEILE} Was du im Raumbild nicht siehst, ist voll.`,
    draw: (p) => raumbild(zufall(p), 'Raumbild eines Körpers mit zwei Ausfräsungen'),
    asks: (p) => {
      const l = luecken(zufall(p));
      return [ansichtenAsk(zufall(p), p.wahl.map((i) => l[i]), { k: 'Fehlende Kanten zeichnen', arten: beide })];
    },
    tipps: () => ['Nimm eine Ausfräsung nach der anderen. Prüfe sie in jeder der drei Ansichten.', 'Zu jeder Ecke in einer Ansicht gehört in den anderen Ansichten eine Kante auf gleicher Höhe, Breite oder Tiefe.', 'Endet eine Linie im Leeren? Dann geht sie weiter oder eine andere fehlt.'],
    loesung: () => ['Jede Ausfräsung hat Boden und Wände. Diese Flächen ergeben in den Ansichten Kanten.', 'Was von Material verdeckt wird, ist eine Strichlinie. Alles andere ist eine breite Volllinie.'],
  }),
];
