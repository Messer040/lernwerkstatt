// Aufgaben nach Rechenbuch Metall S. 65–71 (Bewegungen), S. 261 (Teil B) und den QN «Bewegungen» und
// «Geradlinige, gleichförmige Bewegung» (Abgleich P27, 11.12.2026). Eigene Texte und Bilder.
// Erster Aufruf mit Buchwerten (erst), danach Zufallswerte. Buchwerte im Test physik-rb-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, l, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import * as B from './bilder';
import * as R from './rb-bilder';
import { W, dreh, st } from '../rb-hilfe';

const rad = (g: number) => (g * Math.PI) / 180;
const km = (x: number) => x.toFixed(1).replace('.', ',');

/** Beschleunigte Bewegung aus dem Stand: zwei Grössen gegeben, zwei gesucht (RB S. 71, Nr. 1). */
export type Spalte =
  | { typ: 'a'; v: number; t: number } // v in m/s, t in s → a, s
  | { typ: 'b'; s: number; a: number } // s in m, a in m/s² → v, t
  | { typ: 'c'; vmin: number; a: number } // v in m/min, a in m/s² → t, s (mm)
  | { typ: 'd'; smm: number; t: number }; // s in mm, t in s → v, a

/** Gesuchte Werte einer Tabellenspalte: [Name, Einheit, Wert]. */
export function spalte(p: Spalte): [string, string, number][] {
  switch (p.typ) {
    case 'a': return [['a', 'm/s²', p.v / p.t], ['s', 'm', (p.v * p.t) / 2]];
    case 'b': { const v = Math.sqrt(2 * p.a * p.s); return [['v', 'm/s', v], ['t', 's', v / p.a]]; }
    case 'c': { const v = p.vmin / 60; return [['t', 's', v / p.a], ['s', 'mm', ((v * v) / (2 * p.a)) * 1000]]; }
    case 'd': { const v = (2 * p.smm) / 1000 / p.t; return [['v', 'm/s', v], ['a', 'm/s²', v / p.t]]; }
  }
}

export const RB: Task[] = [
  task({
    id: 'v44', karte: 'gerade', stufe: 1, familie: 'rechnen', src: 'Rechenbuch S. 65, Beispiel Durchschnittsgeschwindigkeit',
    title: 'Durchschnittsgeschwindigkeit aus dem Kilometerstand',
    gen: erst({ km1: 5621.1, ds: 24.3, t: 26 }, () => ({ km1: pick([1234.5, 3807.2, 5621.1, 8410.6]), ds: pick([12.6, 18, 24.3, 31.5]), t: pick([18, 22, 26, 30, 35]) })),
    draw: (p) => R.fahrt({ km1: km(p.km1), km2: km(p.km1 + p.ds), t: `Fahrzeit t = ${p.t} min` }),
    text: (p) => `Elias fährt mit dem Leichtkraftrad vom Lehrbetrieb nach Hause. Der Kilometerzähler steigt von ${l(km(p.km1) + ' km')} auf ${l(km(p.km1 + p.ds) + ' km')}. Die Fahrt dauert ${p.t} min. Berechne a) den Weg s in km, b) die Durchschnittsgeschwindigkeit v in m/s und c) in km/h.`,
    asks: (p) => {
      const v = (p.ds * 1000) / (p.t * 60);
      return [
        { k: 'a) s', unit: 'km', v: p.ds },
        { k: 'b) v', unit: 'm/s', v },
        { k: 'c) v', unit: 'km/h', v: v * 3.6 },
      ];
    },
    fehler: (p) => {
      const v = (p.ds * 1000) / (p.t * 60);
      return [
        { ask: 1, v: (p.ds * 1000) / p.t, msg: 'Das sind m/min. Für m/s muss die Zeit in Sekunden stehen: t · 60.' },
        { ask: 2, v, msg: 'Das ist noch m/s. Für km/h multiplizierst du mit 3,6.' },
        { ask: 2, v: v / 3.6, msg: 'Du hast durch 3,6 geteilt. Von m/s zu km/h rechnest du mal 3,6.' },
      ];
    },
    tipps: () => ['Der Weg ist die Differenz der beiden Kilometerstände.', 'v = s : t mit s in m und t in s gibt m/s.', '1 m/s = 3,6 km/h.'],
    loesung: (p) => {
      const v = (p.ds * 1000) / (p.t * 60);
      return [
        `geg: Kilometerstand ${km(p.km1)} km und ${km(p.km1 + p.ds)} km, t = ${p.t} min = ${p.t * 60} s. ges: s, v`,
        `Formel: ${eq(w('v') + ' = ' + l('s') + ' : t')}`,
        `a) ${eq(l('s') + ' = ' + km(p.km1 + p.ds) + ' km − ' + km(p.km1) + ' km = ' + l(fmt(p.ds, 1) + ' km = ' + fmt(p.ds * 1000) + ' m'))}`,
        `b) ${eq(w('v') + ' = ' + fmt(p.ds * 1000) + ' m : ' + p.t * 60 + ' s = ' + w(fmt(v, 2) + ' m/s'))}`,
        `c) ${eq(w('v') + ' = ' + fmt(v, 2) + ' m/s · 3,6 = ' + w(fmt(v * 3.6, 1) + ' km/h'))}`,
        'Die Durchschnittsgeschwindigkeit tut so, als wäre die Fahrt gleichmässig. Unterwegs war das Rad mal schneller, mal langsamer.',
      ];
    },
  }),

  task({
    id: 'v45', karte: 'gerade', stufe: 1, familie: 'rechnen', src: 'nach QN «Bewegungen», Nr. 1',
    title: 'Brennschneidmaschine: Zeit für die Trennfuge',
    gen: erst({ s: 3250, v: 0.02 }, () => ({ s: pick([1800, 2400, 2750, 3250, 4200]), v: pick([0.015, 0.02, 0.025]) })),
    draw: (p) => R.brennschneiden({ s: `s = ${fmt(p.s)} mm`, v: `v = ${fmt(p.v, 3)} m/s` }),
    text: (p) => `Eine Brennschneidmaschine schneidet eine Trennfuge von ${l(fmt(p.s) + ' mm')} Länge. Die Abtraggeschwindigkeit ist ${w('v = ' + fmt(p.v, 3) + ' m/s')}. Welche Zeit braucht sie für den Arbeitsgang a) in s und b) in min?`,
    asks: (p) => [
      { k: 'a) t', unit: 's', v: p.s / 1000 / p.v },
      { k: 'b) t', unit: 'min', v: p.s / 1000 / p.v / 60 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.s / p.v, msg: 'Der Weg steht in mm, die Geschwindigkeit in m/s. Rechne zuerst mm in m um: durch 1000.' },
      { ask: 0, v: (p.s / 1000) * p.v, msg: 'Du hast multipliziert. Die Zeit ist Weg durch Geschwindigkeit: t = s : v.' },
      { ask: 1, v: p.s / 1000 / p.v, msg: 'Das ist die Zeit in s. Für min teilst du durch 60.' },
    ],
    tipps: () => ['Stelle v = s : t nach t um.', 't = s : v. Vorher s von mm in m umrechnen.', 'Sekunden durch 60 gibt Minuten.'],
    loesung: (p) => {
      const t = p.s / 1000 / p.v;
      return [
        `geg: ${l('s = ' + fmt(p.s) + ' mm = ' + fmt(p.s / 1000, 3) + ' m')}, ${w('v = ' + fmt(p.v, 3) + ' m/s')}. ges: t in s und min`,
        `Formel: ${eq('t = ' + l('s') + ' : ' + w('v'))}`,
        `a) ${eq('t = ' + fmt(p.s / 1000, 3) + ' m : ' + fmt(p.v, 3) + ' m/s = ' + fmt(t, 1) + ' s')}`,
        `b) ${eq('t = ' + fmt(t, 1) + ' s : 60 = ' + fmt(t / 60, 2) + ' min')}`,
      ];
    },
  }),

  task({
    id: 'v46', karte: 'gerade', stufe: 1, familie: 'rechnen', src: 'nach QN «Geradlinige, gleichförmige Bewegung», Nr. 2 und 5',
    title: 'Förderband: Abstand der Werkstücke',
    gen: erst({ v: 0.038, t: 2.5 }, () => ({ v: pick([0.03, 0.038, 0.045, 0.05, 0.06]), t: pick([2, 2.5, 3, 4]) })),
    draw: (p) => R.band({ v: `v = ${fmt(p.v, 3)} m/s`, s: 's = ?', t: `alle t = ${fmt(p.t)} s ein Werkstück` }),
    text: (p) => `Ein Förderband läuft mit ${w('v = ' + fmt(p.v, 3) + ' m/s')}. Alle ${fmt(p.t)} s legt ein Roboter ein Werkstück auf das Band. a) Wie gross ist der Abstand s von Werkstück zu Werkstück in mm? b) Wie gross ist die Bandgeschwindigkeit in m/min?`,
    asks: (p) => [
      { k: 'a) s', unit: 'mm', v: p.v * p.t * 1000 },
      { k: 'b) v', unit: 'm/min', v: p.v * 60, d: 2 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.v * p.t, msg: 'Das sind Meter. Gefragt sind mm: mal 1000.' },
      { ask: 0, v: (p.v / p.t) * 1000, msg: 'Du hast geteilt. Der Weg ist Geschwindigkeit mal Zeit: s = v · t.' },
      { ask: 1, v: p.v / 60, msg: 'Du hast durch 60 geteilt. Eine Minute hat 60 s, in einer Minute fährt das Band 60-mal so weit: mal 60.' },
    ],
    tipps: () => ['In der Zeit zwischen zwei Werkstücken fährt das Band genau einen Abstand weiter.', 's = v · t. Das Resultat in m, dann mal 1000 für mm.', 'm/s · 60 = m/min.'],
    loesung: (p) => [
      `geg: ${w('v = ' + fmt(p.v, 3) + ' m/s')}, t = ${fmt(p.t)} s. ges: s in mm, v in m/min`,
      `Formel: ${eq(l('s') + ' = ' + w('v') + ' · t')}`,
      `a) ${eq(l('s') + ' = ' + fmt(p.v, 3) + ' m/s · ' + fmt(p.t) + ' s = ' + fmt(p.v * p.t, 4) + ' m = ' + l(fmt(p.v * p.t * 1000) + ' mm'))}`,
      `b) ${eq(w('v') + ' = ' + fmt(p.v, 3) + ' m/s · 60 s/min = ' + w(fmt(p.v * 60, 2) + ' m/min'))}`,
    ],
  }),

  task({
    id: 'v47', karte: 'gerade', stufe: 2, familie: 'kette', src: 'nach QN «Geradlinige, gleichförmige Bewegung», Nr. 4',
    title: 'Schräge Transportanlage: Förderweg und Geschwindigkeit',
    gen: erst({ h: 51.5, al: 15, t: 10.4 }, () => ({ h: pick([24, 36, 42.5, 51.5]), al: pick([12, 15, 18, 20]), t: pick([6.5, 8, 9.2, 10.4]) })),
    draw: (p) => R.rampe({ h: `h = ${fmt(p.h)} m`, al: p.al }),
    text: (p) => `Eine schräge Transportanlage überwindet in ${fmt(p.t)} min einen Höhenunterschied von ${l('h = ' + fmt(p.h) + ' m')}. Sie steigt unter ${p.al}° an. Berechne a) den Förderweg s entlang der Anlage und b) die Transportgeschwindigkeit v in m/min.`,
    asks: (p) => {
      const s = p.h / Math.sin(rad(p.al));
      return [
        { k: 'a) s', unit: 'm', v: s },
        { k: 'b) v', unit: 'm/min', v: s / p.t },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.h / Math.cos(rad(p.al)), msg: 'h liegt dem Winkel gegenüber. Darum gilt sin α = h : s, nicht cos.' },
      { ask: 0, v: p.h * Math.sin(rad(p.al)), msg: 's ist die längste Seite. Du musst durch sin α teilen, nicht damit multiplizieren.' },
      { ask: 1, v: p.h / p.t, msg: 'Das ist nur die Höhe pro Minute. Das Band fährt den schrägen Weg s, nicht nur die Höhe h.' },
    ],
    tipps: () => ['Die Anlage, die Höhe und der Boden bilden ein rechtwinkliges Dreieck.', 'sin α = h : s, also s = h : sin α.', 'Dann v = s : t mit t in min.'],
    loesung: (p) => {
      const s = p.h / Math.sin(rad(p.al));
      return [
        `geg: ${l('h = ' + fmt(p.h) + ' m')}, α = ${p.al}°, t = ${fmt(p.t)} min. ges: s, v`,
        `Formel: ${eq(l('s') + ' = ' + l('h') + ' : sin α')} und ${eq(w('v') + ' = ' + l('s') + ' : t')}`,
        `a) ${eq(l('s') + ' = ' + fmt(p.h) + ' m : sin ' + p.al + '° = ' + l(fmt(s, 1) + ' m'))}`,
        `b) ${eq(w('v') + ' = ' + fmt(s, 1) + ' m : ' + fmt(p.t) + ' min = ' + w(fmt(s / p.t, 2) + ' m/min'))}`,
      ];
    },
  }),

  task({
    id: 'v48', karte: 'umfang', stufe: 2, familie: 'rechnen', src: 'nach QN «Bewegungen», Nr. 3',
    title: 'Segment schwenkt: Umfangsgeschwindigkeit',
    gen: erst({ R: 180, al: 50, t: 3 }, () => ({ R: pick([120, 150, 180, 240]), al: pick([40, 50, 60, 75, 90]), t: pick([2, 3, 4]) })),
    draw: (p) => R.segment({ R: `R ${p.R}`, al: p.al, t: `I → II in t = ${p.t} s` }),
    text: (p) => `Ein Segment mit ${l('R = ' + p.R + ' mm')} schwenkt in ${p.t} s gleichförmig von Stellung I nach Stellung II. Der Schwenkwinkel ist α = ${p.al}°. Berechne a) den Weg b eines Punkts am Umfang (Bogenlänge) in mm und b) die Umfangsgeschwindigkeit in m/min.`,
    asks: (p) => {
      const b = (2 * Math.PI * p.R * p.al) / 360;
      return [
        { k: 'a) b', unit: 'mm', v: b },
        { k: 'b) v', unit: 'm/min', v: (b / 1000 / p.t) * 60 },
      ];
    },
    fehler: (p) => {
      const b = (2 * Math.PI * p.R * p.al) / 360;
      return [
        { ask: 0, v: b / 2, msg: 'Du hast π · R statt π · d gerechnet. Der Umfang ist π · d = 2 · π · R.' },
        { ask: 1, v: ((2 * Math.PI * p.R) / 1000 / p.t) * 60, msg: 'Das gilt für eine ganze Umdrehung. Das Segment schwenkt nur um α, also nur den Bruchteil α : 360°.' },
        { ask: 1, v: b / p.t, msg: 'Das sind mm/s. Für m/min: durch 1000 und mal 60.' },
      ];
    },
    tipps: (p) => ['Der Punkt am Umfang läuft auf einem Kreisbogen.', `b = π · d · α : 360° mit d = 2 · R = ${2 * p.R} mm.`, 'v = b : t. mm in m (: 1000), s in min (· 60).'],
    loesung: (p) => {
      const b = (2 * Math.PI * p.R * p.al) / 360, v = (b / 1000 / p.t) * 60;
      return [
        `geg: ${l('R = ' + p.R + ' mm')}, d = ${2 * p.R} mm, α = ${p.al}°, t = ${p.t} s. ges: b, v in m/min`,
        `Formel: ${eq(l('b') + ' = π · ' + l('d') + ' · α : 360°')} und ${eq(w('v') + ' = ' + l('b') + ' : t')}`,
        `a) ${eq(l('b') + ' = π · ' + 2 * p.R + ' mm · ' + p.al + '° : 360° = ' + l(fmt(b, 1) + ' mm'))}`,
        `b) ${eq(w('v') + ' = ' + fmt(b / 1000, 4) + ' m : ' + p.t + ' s = ' + fmt(b / 1000 / p.t, 4) + ' m/s · 60 = ' + w(fmt(v, 2) + ' m/min'))}`,
      ];
    },
  }),

  task({
    id: 'v49', karte: 'beschleunigt', stufe: 3, familie: 'kette', src: 'Rechenbuch S. 71, Nr. 7',
    title: 'Bohreinheit: beschleunigen, fahren, verzögern',
    gen: erst({ s: 180, v: 0.2, a: 2.2 }, () => ({ s: pick([150, 180, 240, 300]), v: pick([0.15, 0.2, 0.25]), a: pick([1.5, 2, 2.2, 2.5]) })),
    draw: (p) => R.bohreinheit({ s: `s = ${p.s} mm`, v: `v = ${fmt(p.v, 2)} m/s`, a: `Beschleunigen und Verzögern: a = ${fmt(p.a, 1)} m/s²` }),
    text: (p) => `Eine Bohreinheit fährt ${l(p.s + ' mm')} von der Startposition zur Bohrposition. Sie beschleunigt auf die Eilganggeschwindigkeit ${w('v = ' + fmt(p.v, 2) + ' m/s')}, fährt mit v weiter und verzögert dann bis zum Stillstand. Beschleunigung und Verzögerung: ${w('a = ' + fmt(p.a, 1) + ' m/s²')}. Berechne a) die Beschleunigungszeit, b) den Beschleunigungsweg in mm und c) die Gesamtzeit.`,
    asks: (p) => {
      const ta = p.v / p.a, sa = ((p.v * p.v) / (2 * p.a)) * 1000, tk = (p.s - 2 * sa) / 1000 / p.v;
      return [
        { k: 'a) t_a', unit: 's', v: ta, d: 4 },
        { k: 'b) s_a', unit: 'mm', v: sa, d: 2 },
        { k: 'c) t ges', unit: 's', v: 2 * ta + tk, d: 3 },
      ];
    },
    fehler: (p) => {
      const ta = p.v / p.a;
      return [
        { ask: 1, v: p.v * ta * 1000, msg: 'Du hast s = v · t gerechnet. Beim Beschleunigen ist die mittlere Geschwindigkeit nur v : 2.' },
        { ask: 2, v: p.s / 1000 / p.v, msg: 'So fährt die Einheit von Anfang an mit v. Beim Anfahren und Bremsen ist sie langsamer, das kostet Zeit.' },
        { ask: 2, v: p.s / 1000 / p.v + 2 * ta, msg: 'Du hast die Zeiten für Anfahren und Bremsen dazugezählt, aber den ganzen Weg mit v gerechnet. Ziehe die beiden Wege s_a vom Weg ab.' },
      ];
    },
    tipps: () => [
      'Teile den Weg in drei Teile: beschleunigen, gleichförmig fahren, verzögern.',
      't_a = v : a und s_a = v² : (2 · a). Verzögern dauert gleich lange, weil a gleich gross ist.',
      'Restweg = s − 2 · s_a, Zeit dafür = Restweg : v. Dann alle drei Zeiten addieren.',
    ],
    loesung: (p) => {
      const ta = p.v / p.a, sa = ((p.v * p.v) / (2 * p.a)) * 1000, sk = p.s - 2 * sa, tk = sk / 1000 / p.v;
      return [
        `geg: ${l('s = ' + p.s + ' mm')}, ${w('v = ' + fmt(p.v, 2) + ' m/s')}, ${w('a = ' + fmt(p.a, 1) + ' m/s²')}. ges: t_a, s_a, t gesamt`,
        `Formel: ${eq('t_a = ' + w('v') + ' : ' + w('a'))} und ${eq(l('s_a') + ' = ' + w('v') + '² : (2 · ' + w('a') + ')')}`,
        `a) ${eq('t_a = ' + fmt(p.v, 2) + ' m/s : ' + fmt(p.a, 1) + ' m/s² = ' + fmt(ta, 4) + ' s')}`,
        `b) ${eq(l('s_a') + ' = (' + fmt(p.v, 2) + ' m/s)² : (2 · ' + fmt(p.a, 1) + ' m/s²) = ' + fmt(sa / 1000, 5) + ' m = ' + l(fmt(sa, 2) + ' mm'))}`,
        `Restweg mit v: ${eq(p.s + ' mm − 2 · ' + fmt(sa, 2) + ' mm = ' + fmt(sk, 2) + ' mm')}, Zeit ${eq(fmt(sk / 1000, 5) + ' m : ' + fmt(p.v, 2) + ' m/s = ' + fmt(tk, 4) + ' s')}`,
        `c) ${eq('t = 2 · ' + fmt(ta, 4) + ' s + ' + fmt(tk, 4) + ' s = ' + fmt(2 * ta + tk, 3) + ' s')}`,
      ];
    },
    loesungsbild: (p) => {
      const ta = p.v / p.a, sa = ((p.v * p.v) / (2 * p.a)) * 1000, tk = (p.s - 2 * sa) / 1000 / p.v, T = 2 * ta + tk;
      const tmax = Math.ceil(T / 0.2) * 0.2, vmax = Math.ceil((p.v * 1.2) / 0.05) * 0.05;
      return R.diagramm({
        titel: 'v-t-Diagramm der Bohreinheit',
        linien: [{ pts: [[0, 0], [ta, p.v], [ta + tk, p.v], [T, 0]] }],
        tmax, vmax, dt: 0.2, dv: 0.05,
        marken: [{ t: T / 2, v: p.v, dy: -12, text: 'gleichförmig' }],
      });
    },
  }),

  task({
    id: 'v50', karte: 'beschleunigt', stufe: 3, familie: 'kette', src: 'Rechenbuch S. 71, Nr. 6',
    title: 'Maschinentisch: Anlauf, Hub und Überlauf',
    gen: erst({ L: 1600, vc: 30, la: 125, lu: 100 }, () => ({ L: pick([1200, 1600, 2000, 2400]), vc: pick([20, 24, 30]), la: pick([100, 125, 150]), lu: pick([80, 100, 120]) })),
    draw: (p) => R.hobeltisch({ la: `${p.la}`, l: `l = ${p.L} mm`, lu: `${p.lu}`, v: `v_c = ${p.vc} m/min` }),
    text: (p) => `Auf einer Langhobelmaschine wird ein Werkstück mit ${l('l = ' + p.L + ' mm')} Länge mit der Schnittgeschwindigkeit ${w('v_c = ' + p.vc + ' m/min')} bearbeitet. Im Anlauf ${l('l_a = ' + p.la + ' mm')} beschleunigt der Tisch gleichmässig aus dem Stand auf v_c, im Überlauf ${l('l_u = ' + p.lu + ' mm')} verzögert er bis zum Stand. Berechne a) die Beschleunigung im Anlauf, b) die Zeit für den Anlauf und c) die Gesamtzeit für einen Arbeitshub.`,
    asks: (p) => {
      const v = p.vc / 60, ta = (2 * p.la) / 1000 / v, tl = p.L / 1000 / v, tu = (2 * p.lu) / 1000 / v;
      return [
        { k: 'a) a', unit: 'm/s²', v: (v * v) / (2 * (p.la / 1000)), d: 3 },
        { k: 'b) t_a', unit: 's', v: ta, d: 3 },
        { k: 'c) t ges', unit: 's', v: ta + tl + tu, d: 2 },
      ];
    },
    fehler: (p) => {
      const v = p.vc / 60;
      return [
        { ask: 1, v: p.la / 1000 / v, msg: 'Im Anlauf fährt der Tisch im Mittel nur mit v : 2. Darum dauert er doppelt so lange: t = 2 · l_a : v.' },
        { ask: 2, v: (p.la + p.L + p.lu) / 1000 / v, msg: 'Du hast den ganzen Weg mit v_c gerechnet. In Anlauf und Überlauf ist der Tisch im Mittel nur halb so schnell.' },
        { ask: 0, v: (p.vc * p.vc) / (2 * (p.la / 1000)), msg: 'v_c steht in m/min. Rechne zuerst in m/s um: durch 60.' },
      ];
    },
    tipps: () => [
      'Drei Abschnitte: Anlauf (beschleunigt), Werkstück (gleichförmig), Überlauf (verzögert).',
      'v_c in m/s umrechnen. Anlauf: a = v² : (2 · s), t = 2 · s : v.',
      'Gleichförmig: t = l : v. Überlauf wie Anlauf. Alle drei Zeiten addieren.',
    ],
    loesung: (p) => {
      const v = p.vc / 60, a = (v * v) / (2 * (p.la / 1000)), ta = (2 * p.la) / 1000 / v, tl = p.L / 1000 / v, tu = (2 * p.lu) / 1000 / v;
      return [
        `geg: ${w('v_c = ' + p.vc + ' m/min = ' + fmt(v, 3) + ' m/s')}, ${l('l = ' + p.L + ' mm')}, ${l('l_a = ' + p.la + ' mm')}, ${l('l_u = ' + p.lu + ' mm')}. ges: a, t_a, t gesamt`,
        `Formel: ${eq(w('a') + ' = ' + w('v') + '² : (2 · ' + l('s') + ')')} und ${eq('t = 2 · ' + l('s') + ' : ' + w('v'))}`,
        `a) ${eq(w('a') + ' = (' + fmt(v, 3) + ' m/s)² : (2 · ' + fmt(p.la / 1000, 3) + ' m) = ' + w(fmt(a, 3) + ' m/s²'))}`,
        `b) ${eq('t_a = 2 · ' + fmt(p.la / 1000, 3) + ' m : ' + fmt(v, 3) + ' m/s = ' + fmt(ta, 3) + ' s')}`,
        `Werkstück: ${eq('t = ' + fmt(p.L / 1000, 2) + ' m : ' + fmt(v, 3) + ' m/s = ' + fmt(tl, 3) + ' s')}; Überlauf: ${eq('t_u = 2 · ' + fmt(p.lu / 1000, 3) + ' m : ' + fmt(v, 3) + ' m/s = ' + fmt(tu, 3) + ' s')}`,
        `c) ${eq('t = ' + fmt(ta, 3) + ' s + ' + fmt(tl, 3) + ' s + ' + fmt(tu, 3) + ' s = ' + fmt(ta + tl + tu, 2) + ' s')}`,
      ];
    },
  }),

  task({
    id: 'v51', karte: 'beschleunigt', stufe: 2, familie: 'umgekehrt', src: 'Rechenbuch S. 71, Nr. 1 (Tabelle)',
    title: 'Tabelle: fehlende Werte der beschleunigten Bewegung',
    gen: erst<Spalte>({ typ: 'a', v: 54, t: 18 }, () => {
      const typ = pick(['a', 'b', 'c', 'd'] as const);
      if (typ === 'a') return { typ, v: pick([12, 20, 27, 54]), t: pick([6, 9, 12, 18]) };
      if (typ === 'b') return { typ, s: pick([50, 80, 120, 200]), a: pick([2, 2.5, 4, 5]) };
      if (typ === 'c') return { typ, vmin: pick([12, 18, 24, 36]), a: pick([0.5, 1, 1.5, 2]) };
      return { typ, smm: pick([12, 18, 24, 30]), t: pick([0.4, 0.5, 0.6, 0.8]) };
    }),
    draw: (p) => {
      const g: Record<string, string> = { v: '?', s: '?', t: '?', a: '?' };
      if (p.typ === 'a') { g.v = `${fmt(p.v)} m/s`; g.t = `${fmt(p.t)} s`; }
      if (p.typ === 'b') { g.s = `${fmt(p.s)} m`; g.a = `${fmt(p.a)} m/s²`; }
      if (p.typ === 'c') { g.v = `${fmt(p.vmin)} m/min`; g.a = `${fmt(p.a)} m/s²`; }
      if (p.typ === 'd') { g.s = `${fmt(p.smm)} mm`; g.t = `${fmt(p.t)} s`; }
      return R.tabelle([['v', g.v], ['s', g.s], ['t', g.t], ['a', g.a]]);
    },
    text: (p) => {
      const geg = p.typ === 'a' ? `${w('v = ' + fmt(p.v) + ' m/s')} und t = ${fmt(p.t)} s`
        : p.typ === 'b' ? `${l('s = ' + fmt(p.s) + ' m')} und ${w('a = ' + fmt(p.a) + ' m/s²')}`
          : p.typ === 'c' ? `${w('v = ' + fmt(p.vmin) + ' m/min')} und ${w('a = ' + fmt(p.a) + ' m/s²')}`
            : `${l('s = ' + fmt(p.smm) + ' mm')} und t = ${fmt(p.t)} s`;
      const ges = spalte(p).map((x) => `${x[0]} in ${x[1]}`).join(' und ');
      return `Ein Körper beschleunigt gleichmässig aus dem Stand auf die Endgeschwindigkeit v. In einer Spalte der Tabelle stehen ${geg}. Berechne die fehlenden Werte ${ges}.`;
    },
    asks: (p) => spalte(p).map(([k, unit, v], i) => ({ k: `${'ab'[i]}) ${k}`, unit, v, d: st(v) })),
    fehler: (p) => {
      const r = spalte(p);
      if (p.typ === 'a') return [{ ask: 1, v: p.v * p.t, msg: 'Aus dem Stand ist die mittlere Geschwindigkeit nur v : 2. Also s = v · t : 2.' }];
      if (p.typ === 'b') return [{ ask: 0, v: Math.sqrt(p.a * p.s), msg: 'Unter der Wurzel steht 2 · a · s. Die 2 fehlt.' }];
      if (p.typ === 'c') return [{ ask: 0, v: p.vmin / p.a, msg: 'v steht in m/min. Für m/s zuerst durch 60 teilen.' }];
      return [{ ask: 0, v: r[0][2] / 2, msg: 'Aus dem Stand gilt s = v · t : 2, also v = 2 · s : t. Die 2 fehlt.' }];
    },
    tipps: (p) => [
      'Aus dem Stand gilt: v = a · t, s = v · t : 2 = a · t² : 2 und v = √(2 · a · s).',
      p.typ === 'a' ? 'a = v : t, dann s = v · t : 2.' : p.typ === 'b' ? 'v = √(2 · a · s), dann t = v : a.' : p.typ === 'c' ? 'v in m/s umrechnen. t = v : a, s = v² : (2 · a).' : 's in m umrechnen. v = 2 · s : t, dann a = v : t.',
      'Einheiten: m, s, m/s, m/s². Am Schluss bei Bedarf in mm umrechnen.',
    ],
    loesung: (p) => {
      const r = spalte(p);
      const z: string[] = [];
      if (p.typ === 'a') {
        z.push(`Formel: ${eq(w('a') + ' = ' + w('v') + ' : t')} und ${eq(l('s') + ' = ' + w('v') + ' · t : 2')}`);
        z.push(`a) ${eq(w('a') + ' = ' + fmt(p.v) + ' m/s : ' + fmt(p.t) + ' s = ' + w(fmt(r[0][2], 3) + ' m/s²'))}`);
        z.push(`b) ${eq(l('s') + ' = ' + fmt(p.v) + ' m/s · ' + fmt(p.t) + ' s : 2 = ' + l(fmt(r[1][2], 1) + ' m'))}`);
      } else if (p.typ === 'b') {
        z.push(`Formel: ${eq(w('v') + ' = √(2 · ' + w('a') + ' · ' + l('s') + ')')} und ${eq('t = ' + w('v') + ' : ' + w('a'))}`);
        z.push(`a) ${eq(w('v') + ' = √(2 · ' + fmt(p.a) + ' m/s² · ' + fmt(p.s) + ' m) = ' + w(fmt(r[0][2], 2) + ' m/s'))}`);
        z.push(`b) ${eq('t = ' + fmt(r[0][2], 2) + ' m/s : ' + fmt(p.a) + ' m/s² = ' + fmt(r[1][2], 2) + ' s')}`);
      } else if (p.typ === 'c') {
        const v = p.vmin / 60;
        z.push(`Formel: ${eq('t = ' + w('v') + ' : ' + w('a'))} und ${eq(l('s') + ' = ' + w('v') + '² : (2 · ' + w('a') + ')')}`);
        z.push(`Einheit: ${eq(w('v') + ' = ' + fmt(p.vmin) + ' m/min : 60 = ' + fmt(v, 3) + ' m/s')}`);
        z.push(`a) ${eq('t = ' + fmt(v, 3) + ' m/s : ' + fmt(p.a) + ' m/s² = ' + fmt(r[0][2], 3) + ' s')}`);
        z.push(`b) ${eq(l('s') + ' = (' + fmt(v, 3) + ' m/s)² : (2 · ' + fmt(p.a) + ' m/s²) = ' + fmt(r[1][2] / 1000, 4) + ' m = ' + l(fmt(r[1][2], 1) + ' mm'))}`);
      } else {
        z.push(`Formel: ${eq(w('v') + ' = 2 · ' + l('s') + ' : t')} und ${eq(w('a') + ' = ' + w('v') + ' : t')}`);
        z.push(`a) ${eq(w('v') + ' = 2 · ' + fmt(p.smm / 1000, 3) + ' m : ' + fmt(p.t) + ' s = ' + w(fmt(r[0][2], 4) + ' m/s'))}`);
        z.push(`b) ${eq(w('a') + ' = ' + fmt(r[0][2], 4) + ' m/s : ' + fmt(p.t) + ' s = ' + w(fmt(r[1][2], 4) + ' m/s²'))}`);
      }
      return z;
    },
  }),

  task({
    id: 'v52', karte: 'umfang', stufe: 2, familie: 'waswaere', src: 'nach Rechenbuch S. 261, Teil B Nr. 1',
    title: 'Drehscheibe auf dem Spielplatz',
    gen: erst({ d: 2000, n: 1, z: 5, o1: 0, o2: 1 }, () => ({ d: pick([1600, 2000, 2400, 3000]), n: pick([0.5, 0.75, 1]), z: pick([3, 4, 5, 8]), o1: dreh(), o2: dreh() })),
    draw: (p) => B.rund({ name: 'Drehscheibe', fill: '#f3e3b6', n: `n = ${fmt(p.n)} 1/s`, d: `ø ${p.d}`, v: 'v = ?' }),
    text: (p) => `Eine Drehscheibe auf dem Spielplatz hat ${l('d = ' + p.d + ' mm')} und dreht mit n = ${fmt(p.n)} 1/s. a) Wie gross ist die Umfangsgeschwindigkeit am Rand in m/s? b) Eine zweite Scheibe hat den doppelten Durchmesser und die gleiche Drehzahl. c) Ein Kind geht langsam vom Rand zur Mitte. d) Welchen Weg legt ein Kind am Rand in ${p.z} Umdrehungen zurück?`,
    asks: (p) => [
      { k: 'a) v', unit: 'm/s', v: Math.PI * (p.d / 1000) * p.n },
      W('b) v am Rand der grossen Scheibe', p.o1, 'v wird doppelt so gross', [
        ['v bleibt gleich gross', 'Die Drehzahl ist gleich, aber der Rand läuft pro Umdrehung den doppelten Weg π · d.'],
        ['v wird halb so gross', 'v = π · d · n. Grösseres d gibt grösseres v, nicht kleineres.'],
        ['v wird viermal so gross', 'd steht ohne Quadrat in der Formel. Doppeltes d gibt doppeltes v.'],
      ]),
      W('c) Umfangsgeschwindigkeit des Kinds', p.o2, 'sie nimmt ab bis null', [
        ['sie bleibt immer gleich', 'Die Drehzahl bleibt gleich, aber der Kreis des Kinds wird kleiner. Kleineres d gibt kleineres v.'],
        ['sie nimmt immer mehr zu', 'Gegen die Mitte wird der Kreis kleiner. In der Mitte dreht sich das Kind nur noch an Ort.'],
      ]),
      { k: 'd) s', unit: 'm', v: p.z * Math.PI * (p.d / 1000) },
    ],
    fehler: (p) => [
      { ask: 0, v: Math.PI * p.d * p.n, msg: 'd steht in mm. Für m/s muss d in m stehen: durch 1000.' },
      { ask: 0, v: Math.PI * (p.d / 2000) * p.n, msg: 'Du hast den Radius eingesetzt. Die Formel braucht den Durchmesser: v = π · d · n.' },
      { ask: 3, v: p.z * (p.d / 1000), msg: 'Pro Umdrehung läuft das Kind den Umfang π · d, nicht nur den Durchmesser.' },
    ],
    tipps: () => ['v = π · d · n. d in m, n in 1/s gibt m/s.', 'v hängt von d und n ab. Was passiert bei doppeltem d? Bei kleinerem Kreis?', 'Eine Umdrehung = Umfang π · d. z Umdrehungen = z · π · d.'],
    loesung: (p) => [
      `Formel: ${eq(w('v') + ' = π · ' + l('d') + ' · n')}`,
      `a) ${eq(w('v') + ' = π · ' + fmt(p.d / 1000, 1) + ' m · ' + fmt(p.n) + ' 1/s = ' + w(fmt(Math.PI * (p.d / 1000) * p.n, 2) + ' m/s'))} = ${fmt(Math.PI * (p.d / 1000) * p.n * 60, 1)} m/min`,
      'b) v ist proportional zu d: doppelter Durchmesser, doppelte Umfangsgeschwindigkeit.',
      'c) Das Kind läuft auf immer kleineren Kreisen. In der Mitte ist d = 0, also v = 0.',
      `d) ${eq(l('s') + ' = ' + p.z + ' · π · ' + fmt(p.d / 1000, 1) + ' m = ' + l(fmt(p.z * Math.PI * (p.d / 1000), 2) + ' m'))}`,
    ],
  }),

  task({
    id: 'v53', karte: 'drehzahl', stufe: 2, familie: 'rechnen', src: 'nach Rechenbuch S. 261, Teil B Nr. 3',
    title: 'Förderband über zwei Räder: Drehzahlen',
    // Buchbild 3: 2210 mm ist nur der waagrechte Achsabstand. Weg auf dem Band: s = √(2210² + 550² − 50²) = 2277 mm.
    gen: erst({ v: 0.2, d1: 200, d2: 100, s: 2277 }, () => ({ v: pick([0.15, 0.2, 0.25, 0.3]), d1: pick([160, 200, 250]), d2: pick([80, 100, 125]), s: pick([1800, 2210, 2600, 3200]) })),
    draw: (p) => R.bandZweiRaeder({ d1: `d_1 = ${p.d1} mm`, d2: `d_2 = ${p.d2} mm`, v: `v = ${fmt(p.v, 2)} m/s`, s: `s = ${fmt(p.s)} mm` }),
    text: (p) => `Ein Förderband bringt Kisten mit ${w('v = ' + fmt(p.v, 2) + ' m/s')} ans Ende. Es läuft über Rad 1 mit ${l('d_1 = ' + p.d1 + ' mm')} und Rad 2 mit ${l('d_2 = ' + p.d2 + ' mm')}. Der Weg auf dem Band ist ${l('s = ' + fmt(p.s) + ' mm')}. Berechne a) die Drehzahl von Rad 1, b) die Drehzahl von Rad 2 (beide in 1/min) und c) die Zeit für den Weg s.`,
    asks: (p) => [
      { k: 'a) n_1', unit: '1/min', v: (p.v * 60) / (Math.PI * (p.d1 / 1000)) },
      { k: 'b) n_2', unit: '1/min', v: (p.v * 60) / (Math.PI * (p.d2 / 1000)) },
      { k: 'c) t', unit: 's', v: p.s / 1000 / p.v },
    ],
    fehler: (p) => [
      { ask: 0, v: p.v / (Math.PI * (p.d1 / 1000)), msg: 'Das ist die Drehzahl in 1/s. Mit v in m/min (mal 60) erhältst du 1/min.' },
      { ask: 0, v: (p.v * 60) / (Math.PI * (p.d1 / 2000)), msg: 'Du hast den Radius eingesetzt. In n = v : (π · d) steht der Durchmesser.' },
      { ask: 2, v: p.s / p.v, msg: 'Der Weg steht in mm. Rechne in m um, bevor du durch v in m/s teilst.' },
    ],
    tipps: () => ['Band und Radumfang haben die gleiche Geschwindigkeit, wenn nichts rutscht.', 'n = v : (π · d), v in m/min, d in m.', 'Das kleine Rad muss schneller drehen. t = s : v.'],
    loesung: (p) => {
      const vm = p.v * 60, n1 = vm / (Math.PI * (p.d1 / 1000)), n2 = vm / (Math.PI * (p.d2 / 1000));
      return [
        `geg: ${w('v = ' + fmt(p.v, 2) + ' m/s = ' + fmt(vm) + ' m/min')}, ${l('d_1 = ' + p.d1 + ' mm')}, ${l('d_2 = ' + p.d2 + ' mm')}, ${l('s = ' + fmt(p.s) + ' mm')}. ges: n_1, n_2, t`,
        `Formel: ${eq('n = ' + w('v') + ' : (π · ' + l('d') + ')')}`,
        `a) ${eq('n_1 = ' + fmt(vm) + ' m/min : (π · ' + fmt(p.d1 / 1000, 3) + ' m) = ' + fmt(n1, 1) + ' 1/min')}`,
        `b) ${eq('n_2 = ' + fmt(vm) + ' m/min : (π · ' + fmt(p.d2 / 1000, 3) + ' m) = ' + fmt(n2, 1) + ' 1/min')}`,
        `c) ${eq('t = ' + fmt(p.s / 1000, 2) + ' m : ' + fmt(p.v, 2) + ' m/s = ' + fmt(p.s / 1000 / p.v, 2) + ' s')}`,
      ];
    },
  }),
];
