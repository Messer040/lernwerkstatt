// vo31–vo35: Abgleich mit dem Arbeitsbuch Physik 2018 (12/1, 12/3, 23/1–8, 24/13–14), 22.12.2026. Eigene Texte und Bilder.
// g = 9,81 m/s² (AP rechnet mit 10). Test: tests/kraefte-ap-buch.test.ts
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { erst } from '../../../core/erst';
import { fmt, pick, rng } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder-ap';
import { RHO, g, vKugel, vZyl } from './koerper';

const AP = 'nach Arbeitsbuch Physik ', OHNE = 'Formel ohne Zahlen: ';

// ---------- vo31: Holzbalken am Seilgehänge ----------
interface P31 { L: number; a: number; s: number; q: number; rho: number }
export const gehaenge = (p: P31, gg = g) => {
  const V = (p.L * p.q * p.q) / 1e9, m = V * p.rho, FG = m * gg, c = p.L / 2 - p.a, h = Math.sqrt(p.s ** 2 - c ** 2);
  return { V, m, FG, c, h, F: (FG / 2) * (p.s / h) };
};
const VO31 = task<P31>({
  id: 'vo31', karte: 'masse', stufe: 3, familie: 'kette', knobel: true, title: 'Holzbalken am Kran: Wie stark ziehen die Seile?', src: `${AP}24/13`,
  gen: erst({ L: 2000, a: 200, s: 1000, q: 200, rho: 900 }, () => {
    const [L, a, s] = pick([[2000, 200, 1000], [2400, 200, 1250], [3000, 300, 1500], [2600, 100, 1500], [3000, 300, 1300], [2400, 300, 1500]]);
    return { L, a, s, q: pick([160, 180, 200, 240]), rho: pick([700, 750, 800, 850, 900]) };
  }),
  draw: (p) => B.balkenGehaenge(p),
  loesungsbild: (p) => B.balkenGehaenge(p, { F: 'F' }),
  text: (p) => `Ein Balken aus feuchtem Holz hängt an zwei gleich langen Seilen am Kran (Masse in mm). Der Querschnitt ist quadratisch, ${p.q} × ${p.q} mm. Die Dichte ist ρ = ${p.rho} kg/m³ (Wert der Aufgabe, trockenes Holz ist leichter). g = 9,81 m/s². a) Volumen V in m³? b) Gewichtskraft F_G? c) Wie hoch liegt der Haken über dem Balken (h in mm)? d) Zugkraft F in einem Seil?`,
  asks: (p) => { const r = gehaenge(p); return [{ k: 'a) V', unit: 'm³', v: r.V, d: 4 }, { k: 'b) F_G', unit: 'N', v: r.FG }, { k: 'c) h', unit: 'mm', v: r.h }, { k: 'd) F', unit: 'N', v: r.F }]; },
  fehler: (p) => {
    const r = gehaenge(p);
    return [
      { ask: 0, v: r.V * 1000, msg: 'Das ist V in dm³ (Liter). Gefragt ist m³: durch 1000.' },
      { ask: 1, v: r.m, msg: 'Das ist die Masse in kg. F_G = m · g.' },
      { ask: 2, v: Math.sqrt(Math.abs(p.s ** 2 - (p.L / 2) ** 2)), msg: 'Die Seile sind nicht am Balkenende befestigt. Halber Abstand = L : 2 minus Überstand.' },
      { ask: 3, v: r.FG / 2, msg: 'Die halbe Gewichtskraft gilt nur bei senkrechten Seilen. Hier sind sie schräg, also ist F grösser.' },
      { ask: 3, v: r.FG * (p.s / r.h), msg: 'Zwei Seile teilen sich die Last. Mit F_G : 2 rechnen.' },
      { ask: 3, v: (r.FG / 2) * (p.s / r.c), msg: 'Falsche Seite im Dreieck. Die senkrechte Seite h gehört zu F_G : 2, die Seillänge zu F.' },
    ];
  },
  tipps: () => ['Der Weg: Volumen → Masse → Gewichtskraft → Seilkraft.', 'V in m³ rechnen, dann passt ρ in kg/m³ direkt. h mit Pythagoras aus Seillänge und halbem Seilabstand.', 'Kräftedreieck und Seildreieck sind ähnlich: F : (F_G : 2) = Seillänge : h.'],
  loesung: (p) => {
    const r = gehaenge(p);
    return [
      `${OHNE}${eq('V = L · b²')}, ${eq('F_G = V · ρ · g')}, ${eq('h = √(s² − c²)')}, ${eq('F = (F_G : 2) · s : h')}`,
      `a) ${eq(`V = ${fmt(p.L / 1000, 2)} m · (${fmt(p.q / 1000, 2)} m)² = <b>${fmt(r.V, 4)} m³</b>`)}`,
      `b) ${eq(`m = ${fmt(r.V, 4)} m³ · ${p.rho} kg/m³ = ${fmt(r.m)} kg`)}, ${eq(`F_G = ${fmt(r.m)} kg · 9,81 m/s² = <b>${fmt(r.FG)} N</b>`)}`,
      `c) ${eq(`c = ${p.L} : 2 − ${p.a} = ${r.c} mm`)}, ${eq(`h = √(${p.s}² − ${r.c}²) mm = <b>${fmt(r.h)} mm</b>`)}`,
      `d) ${eq(`F = ${fmt(r.FG / 2)} N · ${p.s} : ${fmt(r.h)} = <b>${fmt(r.F)} N</b>`)}`,
    ];
  },
});

// ---------- vo32: Stahlkugel ausgelenkt, Text ohne Bild ----------
interface P32 { d: number; l: number; a: number }
export const kugel = (p: P32, rho: number, gg = g) => {
  const V = vKugel(p.d) / 1e6, m = V * rho, FG = m * gg, h = Math.sqrt(p.l ** 2 - p.a ** 2);
  return { V, m, FG, h, F: (FG * p.a) / h, FS: (FG * p.l) / h };
};
const VO32 = task<P32>({
  id: 'vo32', karte: 'masse', stufe: 3, familie: 'kette', knobel: true, title: 'Abrisskugel zur Seite gezogen', src: `${AP}24/14 (Dichte TB)`,
  gen: erst({ d: 300, l: 5, a: 2 }, () => ({ d: pick([200, 250, 300, 350, 400]), l: pick([4, 5, 6]), a: pick([1, 1.2, 1.5, 2]) })),
  text: (p) => `Eine Abrisskugel aus Stahl (⌀${p.d} mm) hängt an einem ${fmt(p.l)} m langen Seil (bis Kugelmitte). Ein Arbeiter zieht sie mit einem zweiten, waagrechten Seil um a = ${fmt(p.a)} m aus der Mitte. Das Seilgewicht zählt nicht. Hol die Dichte von Stahl aus dem Tabellenbuch (unlegiert, in kg/dm³), g = 9,81 m/s². Mach eine Skizze. a) Masse der Kugel? b) Gewichtskraft F_G? c) Waagrechte Haltekraft F? d) Kraft F_S im schrägen Seil?`,
  asks: (p) => { const r = kugel(p, RHO.Stahl); return [{ k: 'a) m', unit: 'kg', v: r.m, tol: 0.02 }, { k: 'b) F_G', unit: 'N', v: r.FG, tol: 0.02 }, { k: 'c) F', unit: 'N', v: r.F, tol: 0.02 }, { k: 'd) F_S', unit: 'N', v: r.FS, tol: 0.02 }]; },
  fehler: (p) => {
    const r = kugel(p, RHO.Stahl);
    return [
      { ask: 0, v: r.m * 8, msg: 'd eingesetzt, wo r stehen muss. V = π · d³ : 6 oder 4 : 3 · π · r³.' },
      { ask: 0, v: r.V * 1000 * RHO.Stahl, msg: 'Einheiten: ρ in kg/dm³ braucht V in dm³. d zuerst in dm.' },
      { ask: 2, v: (r.FG * p.a) / p.l, msg: 'Mit dem Sinus gerechnet. F_G ist hier die senkrechte Kathete: F : F_G = a : h (Tangens).' },
      { ask: 2, v: (r.FG * r.h) / p.a, msg: 'Verkehrt herum. Je weiter zur Seite, desto grösser F: F = F_G · a : h.' },
      { ask: 3, v: r.FG + r.F, msg: 'F_G und F stehen rechtwinklig. Pythagoras statt addieren.' },
    ];
  },
  tipps: () => ['Kugel: V = π · d³ : 6. Mit d in dm bekommst du dm³.', 'Drei Kräfte an der Kugel: F_G nach unten, F waagrecht, F_S im Seil. h = √(l² − a²).', 'Ähnliche Dreiecke: F : F_G = a : h und F_S : F_G = l : h.'],
  loesung: (p) => {
    const r = kugel(p, RHO.Stahl);
    return [
      `${OHNE}${eq('m = π · d³ : 6 · ρ')}, ${eq('F_G = m · g')}, ${eq('F = F_G · a : h')}, ${eq('F_S = F_G · l : h')}`,
      `a) ${eq(`V = π · (${fmt(p.d / 100)} dm)³ : 6 = ${fmt(r.V, 2)} dm³`)}, ${eq(`m = ${fmt(r.V, 2)} dm³ · ${fmt(RHO.Stahl)} kg/dm³ = <b>${fmt(r.m)} kg</b>`)}`,
      `b) ${eq(`F_G = ${fmt(r.m)} kg · 9,81 m/s² = <b>${fmt(r.FG)} N</b>`)}`,
      `c) ${eq(`h = √(${fmt(p.l)}² − ${fmt(p.a)}²) m = ${fmt(r.h, 2)} m`)}, ${eq(`F = ${fmt(r.FG)} N · ${fmt(p.a)} m : ${fmt(r.h, 2)} m = <b>${fmt(r.F)} N</b>`)}`,
      `d) ${eq(`F_S = ${fmt(r.FG)} N · ${fmt(p.l)} m : ${fmt(r.h, 2)} m = <b>${fmt(r.FS)} N</b>`)}. Das Kranseil zieht stärker als bei gerade hängender Kugel.`,
    ];
  },
  loesungsbild: (p) => { const r = kugel(p, RHO.Stahl); return B.kugelSeil(p, { F: `F = ${fmt(r.F)} N`, FS: 'F_S', FG: 'F_G' }); },
});

// ---------- vo33: Masse und Gewichtskraft auf dem Mond (Auswahl) ----------
const VO33 = task<{ o: number[][]; dose: boolean }>({
  id: 'vo33', karte: 'masse', stufe: 1, familie: 'begruenden', title: 'Kraftmesser und Balkenwaage auf dem Mond', src: `${AP}23/1, 23/2, 23/5, 23/6`,
  gen: () => ({ o: ord(5, 5, 5), dose: Math.random() < 0.5 }),
  text: (p) => `Auf dem Mond ist g nur rund ein Sechstel so gross wie auf der Erde. a) Zwei Bleistücke zeigen auf der Erde am gleichen Kraftmesser gleich viel an. Was passiert auf dem Mond? b) Zwei Stahlstücke liegen auf einer Balkenwaage. Auf der Erde steht der Balken waagrecht. Was macht er auf dem Mond? c) ${p.dose ? 'In einem dicht verschlossenen Glas brennt eine Kerze, bis sie erlischt.' : 'In einem dichten Zylinder drückt ein Kolben Luft auf das halbe Volumen zusammen.'} Was gilt für den Inhalt?`,
  asks: (p) => [
    W('a) Kraftmesser', p.o[0], 'Beide zeigen gleich viel, aber weniger', [
      ['Beide zeigen gleich viel wie auf der Erde', 'Der Kraftmesser misst F_G = m · g. Auf dem Mond ist g kleiner.'],
      ['Beide zeigen gleich viel, aber mehr', 'g ist auf dem Mond kleiner, also ist auch F_G kleiner.'],
      ['Beide zeigen null, weil Luft fehlt', 'Luft hat mit der Anziehung nichts zu tun. Auch der Mond zieht an.'],
      ['Beide zeigen jetzt verschieden viel', 'Gleiche Massen haben am gleichen Ort gleiche Gewichtskräfte.'],
    ]),
    W('b) Balkenwaage', p.o[1], 'Er bleibt waagrecht, die Massen sind gleich', [
      ['Er kippt, weil g auf dem Mond kleiner ist', 'g ist auf beiden Seiten kleiner. Der Vergleich bleibt gleich.'],
      ['Er schwingt, weil auf dem Mond Luft fehlt', 'Für das Gleichgewicht braucht es keine Luft.'],
      ['Er bleibt waagrecht, die Massen sind kleiner', 'Die Masse ist überall gleich. Nur die Gewichtskraft wird kleiner.'],
      ['Er kippt, weil die Massen kleiner werden', 'Die Masse ändert sich nicht mit dem Ort.'],
    ]),
    W('c) Inhalt', p.o[2], 'Masse und Gewichtskraft bleiben gleich', [
      ['Masse und Gewichtskraft werden kleiner', 'Das Gefäss ist dicht. Es geht kein Stoff verloren.'],
      ['Masse und Gewichtskraft werden grösser', 'Es kommt kein Stoff dazu.'],
      ['Masse bleibt gleich, Gewichtskraft sinkt', 'Der Ort ist gleich, also bleibt auch F_G = m · g gleich.'],
      ['Masse sinkt, Gewichtskraft bleibt gleich', 'Am gleichen Ort gehören Masse und Gewichtskraft fest zusammen.'],
    ]),
  ],
  tipps: () => ['Masse m in kg: überall gleich. Gewichtskraft F_G in N: hängt vom Ort ab.', 'Ein Kraftmesser misst eine Kraft. Eine Balkenwaage vergleicht zwei Massen.', 'Dicht verschlossen heisst: Kein Stoff kommt dazu, keiner geht weg.'],
  loesung: (p) => [
    `${OHNE}${eq('F_G = m · g')}`,
    'a) m bleibt gleich, g ist rund 6-mal kleiner. Beide Anzeigen sinken auf rund ein Sechstel und bleiben gleich gross.',
    'b) Links und rechts wird die Gewichtskraft gleich viel kleiner. Der Balken bleibt waagrecht. Eine Balkenwaage misst darum überall die Masse richtig.',
    `c) Das Gefäss ist dicht. ${p.dose ? 'Aus Wachs und Sauerstoff entstehen Gase und Dampf. Sie bleiben im Glas.' : 'Die Luft hat weniger Platz, aber es ist gleich viel Luft.'} Masse und Gewichtskraft bleiben gleich.`,
  ],
});

// ---------- vo34: Seil trägt sich selbst ----------
interface P34 { F: number; ms: number; l: number; o: number[][] }
export const lastMax = (F: number, mSeil: number, gg = g) => F / gg - mSeil;
const VO34 = task<P34>({
  id: 'vo34', karte: 'tabelle', stufe: 2, familie: 'umgekehrt', title: 'Langes Kranseil: Wie viel Last ist noch erlaubt?', src: `${AP}23/7, 23/8`,
  gen: erst({ F: 10, ms: 2.5, l: 80, o: ord(4) }, () => ({ F: pick([8, 10, 12.5, 16, 20]), ms: pick([1.2, 1.5, 2, 2.5]), l: pick([60, 80, 100, 120, 150]), o: ord(4) })),
  text: (p) => `Ein Tragseil hängt senkrecht und ist l = ${p.l} m lang. Laut Datenblatt hat es die längenbezogene Masse m′ = ${fmt(p.ms)} kg/m. Es darf höchstens mit F = ${fmt(p.F)} kN belastet werden (g = 9,81 m/s²). a) Welche Masse hat das Seil? b) Wie gross darf die Masse der Last am unteren Ende höchstens sein? c) An welcher Stelle ist die Zugkraft im Seil am grössten?`,
  asks: (p) => [
    { k: 'a) m_Seil', unit: 'kg', v: p.ms * p.l },
    { k: 'b) m_Last', unit: 'kg', v: lastMax(p.F * 1000, p.ms * p.l) },
    W('c) Stelle', p.o[0], 'ganz oben an der Aufhängung', [
      ['ganz unten bei der Last', 'Unten zieht nur die Last. Oben kommt das ganze Seil dazu.'],
      ['genau in der Mitte des Seils', 'In der Mitte trägt das Seil die Last und nur das halbe Seil.'],
      ['überall im Seil gleich gross', 'Das gilt nur, wenn man das Seilgewicht vernachlässigt.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: (p.F * 1000) / g, msg: 'Das Seil hängt auch an der Aufhängung. Seine Masse noch abziehen.' },
    { ask: 1, v: (p.F * 1000) / g + p.ms * p.l, msg: 'Das Seil braucht einen Teil der Tragkraft. Abziehen, nicht dazuzählen.' },
    { ask: 1, v: (p.F * 1000 - p.ms * p.l) / g, msg: 'kg und N gemischt. Zuerst die Tragkraft in kg umrechnen oder das Seil in N.' },
    { ask: 1, v: p.F * 1000 - p.ms * p.l * g, msg: 'Das ist die Gewichtskraft der Last in N. Für die Masse noch durch g.' },
  ],
  tipps: () => ['Oben am Seil ziehen zwei Dinge: die Last und das Seil selbst.', 'm_Seil = m′ · l. Gesamte erlaubte Masse = F : g mit F in N.', 'm_Last = F : g − m_Seil.'],
  loesung: (p) => {
    const mS = p.ms * p.l;
    return [
      `${OHNE}${eq('m_Seil = m′ · l')}, ${eq('m_Last = F : g − m_Seil')}`,
      `a) ${eq(`m_Seil = ${fmt(p.ms)} kg/m · ${p.l} m = <b>${fmt(mS)} kg</b>`)}`,
      `b) ${eq(`m_total = ${fmt(p.F * 1000)} N : 9,81 m/s² = ${fmt((p.F * 1000) / g)} kg`)}, ${eq(`m_Last = ${fmt((p.F * 1000) / g)} kg − ${fmt(mS)} kg = <b>${fmt(lastMax(p.F * 1000, mS))} kg</b>`)}`,
      'c) Oben an der Aufhängung hängt alles: die Last und das ganze Seil. Dort ist die Zugkraft am grössten.',
    ];
  },
});

// ---------- vo35: Volumen durch Eintauchen, Werkstoff bestimmen ----------
// Dichten in kg/dm³ aus dem Tabellenbuch S. 124–125 (RHO in koerper.ts hat die gerundeten Werte des Rechenbuchs)
const TBRHO = { Aluminium: 2.7, Titan: 4.5, Gusseisen: 7.25, Kupfer: 8.96, Blei: 11.3 } as const;
type Stoff = keyof typeof TBRHO;
const STOFFE = Object.keys(TBRHO) as Stoff[];
interface P35 { d: number; h1: number; h2: number; st: Stoff; m: number; o: number[][] }
const neu35 = (d: number, h1: number, dh: number, st: Stoff): P35 => ({ d, h1, h2: h1 + dh, st, m: Math.round((vZyl(d, dh) / 1000) * TBRHO[st]), o: ord(5) });
const VO35 = task<P35>({
  id: 'vo35', karte: 'masse', stufe: 2, familie: 'kette', title: 'Bruchstück im Wasser: Volumen und Werkstoff', src: `${AP}12/1, 12/3`,
  gen: erst(neu35(30, 60, 42, 'Aluminium'), () => { const d = pick([40, 50, 60]); return neu35(d, rng(60, 90, 5), rng(20, 36, 2), pick(STOFFE)); }),
  draw: (p) => B.eintauchen(p),
  text: (p) => `Ein unregelmässiges Bruchstück lässt sich nicht ausmessen. Darum taucht man es ganz in einen Standzylinder mit Wasser (Innenmasse in mm). Auf der Waage zeigt es m = ${p.m} g. a) Wie gross ist sein Volumen V in cm³? b) Wie gross ist seine Dichte ρ in g/cm³? c) Aus welchem Werkstoff ist es?<br>Dichten in kg/dm³ (Tabellenbuch): ${STOFFE.map((x) => `${x} ${fmt(TBRHO[x])}`).join(' · ')}`,
  asks: (p) => {
    const V = vZyl(p.d, p.h2 - p.h1) / 1000;
    return [{ k: 'a) V', unit: 'cm³', v: V }, { k: 'b) ρ', unit: 'g/cm³', v: p.m / V, tol: 0.02 }, W('c) Werkstoff', p.o[0], p.st, STOFFE.filter((x) => x !== p.st).map((x) => [x, `${x} hat ${fmt(TBRHO[x])} g/cm³. Vergleiche mit deinem Wert aus b).`]))];
  },
  fehler: (p) => {
    const V = vZyl(p.d, p.h2 - p.h1) / 1000;
    return [
      { ask: 0, v: vZyl(p.d, p.h2) / 1000, msg: 'Das ist Wasser und Teil zusammen. Nur der Anstieg h_2 − h_1 gehört zum Teil.' },
      { ask: 0, v: V * 4, msg: 'd statt r quadriert. A = π · d² : 4.' },
      { ask: 0, v: V * 1000, msg: 'Das ist V in mm³. 1 cm³ = 1000 mm³.' },
      { ask: 1, v: V / p.m, msg: 'Verkehrt herum. ρ = m : V.' },
    ];
  },
  tipps: () => ['Das Teil verdrängt genau so viel Wasser, wie es selbst Platz braucht.', 'Der Anstieg ist h_2 − h_1. Das verdrängte Wasser ist ein flacher Zylinder mit dieser Höhe.', 'V = π · d² : 4 · (h_2 − h_1), dann ρ = m : V.'],
  loesung: (p) => {
    const dh = p.h2 - p.h1, V = vZyl(p.d, dh) / 1000;
    return [
      `${OHNE}${eq('V = π · d² : 4 · (h_2 − h_1)')}, ${eq('ρ = m : V')}`,
      `a) ${eq(`h_2 − h_1 = ${p.h2} mm − ${p.h1} mm = ${dh} mm`)}, ${eq(`V = π · (${fmt(p.d / 10)} cm)² : 4 · ${fmt(dh / 10)} cm = <b>${fmt(V, 1)} cm³</b>`)}`,
      `b) ${eq(`ρ = ${p.m} g : ${fmt(V, 1)} cm³ = <b>${fmt(p.m / V, 2)} g/cm³</b>`)}`,
      `c) Das passt zu <b>${p.st}</b> (${fmt(TBRHO[p.st])} kg/dm³). g/cm³ und kg/dm³ haben die gleiche Zahl.`,
    ];
  },
});

export const ABGLEICH_AP: Task[] = sauber([VO31, VO32, VO33, VO34, VO35]);
