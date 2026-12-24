// Bild-Erklärung «Abwechslung» (g60–g64): Getriebetabelle, Rührwerk, Wirkungsgrade, Sägezahndiagramm, Getriebemotor aus der Liste.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, blatt, el, gross, kraft, line, massV, mittellinie, txt } from '../../../core/draw/svg';
import { E, dazu, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l, m, v } from '../../../core/text';
import type { ChoiceAsk, NumAsk } from '../../../core/types';
import { fmt } from '../../../core/zahl';
import { ABWECHSLUNG } from './abwechslung';
import { getriebe } from './bilder';
import { kegelSchnecke } from './bilder-abwechslung';
import { GELB, kasten, notiz, ring, tafel, w } from './erklaerung-bilder';
import { schieberad } from './schaltgetriebe';

const PI = Math.PI;
const auf = (id: string) => ABWECHSLUNG.find((t) => t.id === id)!;
/** Richtige Antwort der k-ten Frage im Wortlaut. */
const R = (id: string, p: unknown, k: number) => { const a = auf(id).asks(p)[k] as ChoiceAsk; return `<b>«${a.opts[a.a].replace(/\.$/, '')}»</b>`; };
/** Resultat der k-ten Frage. */
const V = (id: string, p: unknown, k: number) => (auf(id).asks(p)[k] as NumAsk).v;
const rpm = (n: number, d?: number) => `${fmt(n, d)} /min`;
const res = { resultat: true };

// ---------- g60 ----------
/** Getriebetabelle: Felder bis zum Schritt n ausgefüllt, Zeile gelb. */
const tab60 = (zs: [number, number][], n1: number, n: number, gelb: number[]): Bild => {
  const q = (ab: number, t: string) => (n >= ab ? t : '?'), N = zs.map(([a, b]) => fmt((n1 * a) / b)), I = zs.map(([a, b]) => fmt(b / a, 2));
  return tafel([
    ['Nr.', 'z treibt', 'z getrieben', 'i', 'n ab (/min)'],
    ['1', String(zs[0][0]), String(zs[0][1]), q(1, I[0]), q(1, N[0])],
    ['2', String(zs[1][0]), q(2, String(zs[1][1])), q(3, I[1]), q(3, N[1])],
    ['3', q(5, String(zs[2][0])), q(5, String(zs[2][1])), q(4, I[2]), N[2]],
  ], [60, 120, 150, 110, 170], gelb);
};

// ---------- g61: kegelSchnecke(): Kegelräder bei (170, 210), Schnecke y = 210, Schneckenrad Mitte (420, 312) ----------
const strich = (b: Bild, ...z: [number, number, number, number][]): Bild => dazu(b, (s) => z.forEach(([a, c, d, e]) => line(s, a, c, d, e, { stroke: GELB, 'stroke-width': 5 })));

// ---------- g62 ----------
/** Zwei Balken: Was von P_1 am Abtrieb ankommt (orange) und was zu Wärme wird (magenta). */
const verlust = (z: [string, number, string, string][]): Bild => () => {
  const s = blatt(40 + z.length * 96, 'Leistung am Abtrieb und Verlust');
  z.forEach(([n, eta, a, b], i) => {
    const y = 30 + i * 96, x = 20, B = 600, q = B * eta;
    txt(s, x, y, n, { 'font-size': 20, 'font-weight': 600 });
    s.append(el('rect', { x, y: y + 10, width: q, height: 46, fill: '#fbd9c4', stroke: C.V, 'stroke-width': 1.8 }), el('rect', { x: x + q, y: y + 10, width: B - q, height: 46, fill: '#f3cfe0', stroke: C.F, 'stroke-width': 1.8 }));
    txt(s, x + q / 2, y + 40, a, { 'font-size': 20, 'text-anchor': 'middle', fill: C.V, 'font-weight': 600 });
    if (eta < 0.8) txt(s, x + q + (B - q) / 2, y + 40, b, { 'font-size': 20, 'text-anchor': 'middle', fill: C.F, 'font-weight': 600 });
    else txt(s, x + B, y, b, { 'font-size': 20, 'text-anchor': 'end', fill: C.F, 'font-weight': 600 });
  });
  return s;
};

// ---------- g63: Diagramm A.saegezahn, Umrechnung wie in mathe/diagramme/bilder (400 hoch) ----------
const sx = (p: { s: number }, km: number) => 96 + (km / (p.s ? 50 : 120)) * 494, sy = (n: number) => 338 - (n / 4000) * 280;

// ---------- g64: gleiche Liste wie in abwechslung.ts (Index 0 passt) ----------
const LISTE: { D: number; F: number; v: number; o: [string, number, number][] }[] = [
  { D: 200, F: 1100, v: 21, o: [['Schnecke', 0.45, 33], ['Stirnrad', 0.55, 33], ['Kegelrad', 0.37, 33], ['Schnecke', 0.75, 63]] },
  { D: 160, F: 1500, v: 24, o: [['Kegelrad', 0.75, 48], ['Stirnrad', 0.75, 48], ['Schnecke', 0.55, 48], ['Kegelrad', 1.5, 95]] },
];
/** Trommel von der Seite mit Band, Zugkraft F und Durchmesser D. */
const trommel = (o: { D: string; F: string; r?: string }): Bild => () => {
  const s = blatt(290, 'Trommel mit Förderband'), x = 190, y = 150, r = 88;
  s.append(el('path', { d: `M600,${y - r - 5} H${x} A${r + 5},${r + 5} 0 0 0 ${x},${y + r + 5} H600`, fill: 'none', stroke: '#5b4636', 'stroke-width': 9 }));
  s.append(el('circle', { cx: x, cy: y, r, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }), el('circle', { cx: x, cy: y, r: 16, fill: '#cfd6de', stroke: C.INK, 'stroke-width': 1.8 }));
  mittellinie(s, x - r - 18, y, x + r + 18, y); mittellinie(s, x, y - r - 18, x, y + r + 18);
  massV(s, y - r, y + r, 46, o.D, x);
  kraft(s, x + 170, y - r - 24, x + 300, y - r - 24, o.F, x + 312, y - r - 16, { 'font-size': 21 });
  txt(s, 560, y + r - 12, 'Band', { 'font-size': 20, 'text-anchor': 'end' });
  if (o.r) { line(s, x, y, x, y - r, { stroke: GELB, 'stroke-width': 6 }); txt(s, x + 14, y - 42, o.r, { 'font-size': 21, fill: C.L, 'font-weight': 600, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5 }); }
  return gross(s, 20);
};

export const ABWECHSLUNG_SCHRITTE: SchrittMap = {
  g60: ({ zs, n1 }: { zs: [number, number][]; n1: number }) => {
    const S = zs[0][0] + zs[0][1], n = zs.map(([a, b]) => (n1 * a) / b), i = zs.map(([a, b]) => b / a);
    const T = (k: number, ...g: number[]) => tab60(zs, n1, k, g), G = (st: 1 | 2 | 3): Bild => () => schieberad(st, { zs });
    return E([
      [gegGes(`${v(`n_1 = ${rpm(n1)}`)}, drei Radpaare zwischen denselben zwei Wellen, gleicher Modul, dazu die lesbaren Felder`, 'die fünf Fragezeichen a) bis e)'), T(0)],
      ['Alle drei Paare sitzen zwischen denselben zwei Wellen. Der Achsabstand ist also überall gleich. Bei gleichem Modul heisst das: Die Summe der Zähne ist bei jedem Paar gleich.', G(1)],
      [`a) Zeile 1 ist vollständig: ${eq(`i = ${zs[0][1]} : ${zs[0][0]} = ${fmt(i[0])}`)}. Dann ${eq(`n = ${rpm(n1)} : ${fmt(i[0])} = ${v(rpm(n[0]))}`)}. Das kleine Rad treibt, also geht es ins Langsame.`, T(1, 1)],
      [`b) Die Summe kommt aus Zeile 1: ${eq(`${zs[0][0]} + ${zs[0][1]} = ${S}`)}. Sie gilt auch für Stufe 2: ${eq(`z_4 = ${S} − ${zs[1][0]} = ${zs[1][1]}`)}.`, T(2, 1, 2)],
      [`c) ${eq(`n = ${rpm(n1)} · ${zs[1][0]} : ${zs[1][1]} = ${v(rpm(n[1]))}`)}. In der Tabelle fehlt noch ${eq(`i = ${zs[1][1]} : ${zs[1][0]} = ${fmt(i[1])}`)}.`, T(3, 2)],
      [`d) Bei Stufe 3 kennst du nur die Drehzahlen: ${eq(`i = n_1 : n = ${fmt(n1)} : ${fmt(n[2])} ${w(i[2], 2)}`)}. Unter 1 heisst: Es geht ins Schnelle.`, T(4, 3)],
      [`e) Das getriebene Rad hat ${eq('z_6 = i · z_5')} Zähne. Zusammen sind es wieder ${S}. Also ${eq(`z_5 · (1 + i) = ${S}`)}. Das grössere Rad treibt jetzt.`, G(3)],
      [`${eq(`z_5 = ${S} : (1 + ${fmt(i[2], 3)}) ≈ ${zs[2][0]}`)}. Zähne gibt es nur ganze. Für das getriebene Rad bleiben ${eq(`z_6 = ${S} − ${zs[2][0]} = ${zs[2][1]}`)}.`, T(5, 3)],
      [`Kontrolle mit der gegebenen Drehzahl: ${eq(`n = ${fmt(n1)} · ${zs[2][0]} : ${zs[2][1]} = ${v(rpm(n[2]))}`)}. Genau diese Zahl steht im Datenblatt.`, () => schieberad(3, { zs, zahlen: true })],
    ], { falle: 'Annehmen, dass ein Rad in mehreren Stufen gleich bleibt. Gleich bleibt nur die Summe der Zähne.' });
  },

  g61: (p: { zk: [number, number]; zs: [number, number]; n1: number }) => {
    const a = p.zk[1] / p.zk[0], b = p.zs[1] / p.zs[0], i = a * b, n = p.n1 / i, nS = p.n1 / a;
    const B: Bild = () => kegelSchnecke(p), gang = p.zs[0] === 1 ? '1 Gang' : `${p.zs[0]} Gängen`;
    return E([
      [gegGes(`${v(`n_1 = ${rpm(p.n1)}`)}, Kegelräder ${eq(`z_1 = ${p.zk[0]}`)} und ${eq(`z_2 = ${p.zk[1]}`)}, Schnecke mit ${gang}, Schneckenrad ${eq(`z_4 = ${p.zs[1]}`)}`, 'a), b) Lage der Wellen, c) i_ges, d) n am Abtrieb'), kasten(['Motor', 'Kegelräder', 'Schnecke', 'Abtrieb'])],
      ['Skizziere Satz für Satz: Motorwelle als senkrechter Strich, Schneckenwelle als waagrechter Strich. Die Abtriebswelle liegt unter der Schnecke und zeigt auf dich zu. Du siehst sie als Punkt.', ring(strich(B, [170, 70, 170, 210], [154, 210, 590, 210]), [420, 312, 18])],
      [`a) Verfolge die zwei Striche. Motorachse und Schneckenachse haben einen gemeinsamen Punkt, genau beim Kegelradpaar. Also: ${R('g61', p, 0)}.`, ring(strich(B, [170, 70, 170, 210], [154, 210, 590, 210]), [170, 210, 16])],
      [`b) Die Schneckenachse läuft oben durch, die Abtriebsachse liegt tiefer und um 90° gedreht. Dazwischen ist immer Abstand. Also: ${R('g61', p, 1)}. Schneiden wäre nur richtig, wenn sie sich treffen.`, ring(strich(B, [154, 210, 590, 210]), [420, 312, 18])],
      [`c) Jedes Paar für sich. Kegelräder: ${eq(`i_1 = ${p.zk[1]} : ${p.zk[0]} = ${fmt(a)}`)}. Bei der Schnecke zählt die Gangzahl wie eine Zähnezahl: ${eq(`i_2 = ${p.zs[1]} : ${p.zs[0]} = ${fmt(b)}`)}.`, mitZeilen(B, [`i_1 = ${p.zk[1]} : ${p.zk[0]} = ${fmt(a)}`, `i_2 = ${p.zs[1]} : ${p.zs[0]} = ${fmt(b)}`])],
      [`Die Stufen sitzen hintereinander, also malnehmen: ${eq(`i_ges = ${fmt(a)} · ${fmt(b)} = ${fmt(i)}`)}.`, mitZeilen(B, [`i_ges = ${fmt(a)} · ${fmt(b)} = ${fmt(i)}`], res)],
      [`d) ${eq(`n_ab = ${rpm(p.n1)} : ${fmt(i)} ${v(`${w(n)} /min`)}`)}.`, mitZeilen(B, [`n_ab = ${fmt(p.n1)} : ${fmt(i)} ${w(n)} /min`], res)],
      [`Kontrolle Welle für Welle: Die Schneckenwelle dreht mit ${eq(`${fmt(p.n1)} : ${fmt(a)} ${w(nS)} /min`)}. Geteilt durch ${fmt(b)} gibt das wieder rund ${rpm(n)}.`, kasten([rpm(p.n1), rpm(nS), rpm(n)], 2)],
    ], { falle: 'Kreuzen und schneiden verwechseln. Schneiden: gemeinsamer Punkt. Kreuzen: mit Abstand aneinander vorbei.' });
  },

  g62: (p: { P: number; n: number }) => {
    const P = p.P * 1000, S = V('g62', p, 0), Z = V('g62', p, 1), z1 = 0.97, M1 = (P * 60) / (2 * PI * p.n), M2 = M1 * 40 * S, PV = P * (1 - S), dP = P * (Z - S);
    const tb = (...g: number[]) => tafel([['Getriebe', 'η'], ['Schneckengetriebe, i = 40', g.length ? fmt(S) : '?'], ['Zahnradgetriebe', g.length ? fmt(z1) : '?']], [400, 140], g);
    const sch: Bild = () => getriebe('schnecke');
    const oben: [string, number, string, string] = ['Variante S: Schnecke', S, `${fmt(P * S, 1)} W kommen an`, `${fmt(PV, 1)} W`];
    return E([
      [gegGes(`${eq('i = 40')}, ${v(`P_1 = ${fmt(p.P)} kW = ${fmt(P)} W`)}, ${v(`n_1 = ${rpm(p.n)}`)}`, 'a), b) η beider Varianten, c) M_2 mit Schnecke, d) Verlust mit Schnecke, e) weniger Verlust mit Variante Z'), tb()],
      [`a) Tabellenbuch S. 37, «Wirkungsgrade (Richtwerte)». Beim Schneckengetriebe steht die Übersetzung dabei. Nimm die Zeile mit i = 40: ${eq(`η = ${fmt(S)}`)}.`, tb(1)],
      [`b) Für ein Zahnradgetriebe steht dort ${eq(`η = ${fmt(z1)}`)}. Das gilt für eine Stufe. Jede Stufe lässt nur 97 % durch, und zwar von dem, was die vorige übrig liess.`, kasten(['100 %', 'Stufe 1', 'Stufe 2', 'Stufe 3'])],
      [`Darum malnehmen, nicht zusammenzählen: ${eq(`η_ges = 0,97 · 0,97 · 0,97 ≈ ${fmt(Z, 3)}`)}. Zusammenzählen gäbe mehr als 1, das ist unmöglich.`, kasten(['100 %', '97 %', '94,1 %', '91,3 %'], 3)],
      [`c) Zuerst das Moment am Motor, mit P in W und n in 1/s: ${eq(`M_1 = ${fmt(P)} W : (2 · π · ${p.n} : 60 s) ≈ ${m(`${fmt(M1, 3)} Nm`)}`)}.`, mitZeilen(sch, [`M_1 = ${fmt(P)} : (2 · π · ${p.n} : 60)`, `M_1 ≈ ${fmt(M1, 3)} Nm`])],
      [`Ohne Reibung wäre das Moment 40-mal so gross. Mit Reibung kommt noch η dazu: ${eq(`M_2 = ${fmt(M1, 3)} Nm · 40 · ${fmt(S)} ≈ ${m(`${fmt(M2, 1)} Nm`)}`)}.`, mitZeilen(sch, [`M_2 = ${fmt(M1, 3)} · 40 · ${fmt(S)} ≈ ${fmt(M2, 1)} Nm`], res)],
      [`d) 65 % kommen an, 35 % werden zu Wärme: ${eq(`P_V = ${fmt(P)} W · (1 − ${fmt(S)}) = ${v(`${fmt(PV, 1)} W`)}`)}.`, verlust([oben])],
      [`e) Variante Z bringt mehr durch. Gespart wird der Unterschied der Wirkungsgrade: ${eq(`${fmt(P)} W · (${fmt(Z, 4)} − ${fmt(S)}) ≈ ${v(`${fmt(dP, 0)} W`)}`)}.`, verlust([oben, ['Variante Z: drei Stufen', Z, `${fmt(P * Z, 0)} W kommen an`, `${fmt(P * (1 - Z), 0)} W`]])],
      [`Kontrolle zu c): Der Abtrieb dreht mit ${eq(`${p.n} : 40 = ${fmt(p.n / 40, 2)} /min`)}. ${eq(`${fmt(M2, 1)} Nm · 2 · π · ${fmt(p.n / 40, 2)} : 60 s ≈ ${fmt(P * S, 0)} W`)}. Das sind 65 % von ${fmt(P)} W.`, mitZeilen(sch, [`P_2 = M_2 · 2 · π · n_2 ≈ ${fmt(P * S, 0)} W`])],
    ]);
  },

  g63: (p: { s: number; g: number }) => {
    const t = auf('g63'), va = V('g63', p, 0), nn = V('g63', p, 1), q = V('g63', p, 2), ns = nn * q, a = p.g + 1, b = p.g + 2, vb = va * q;
    const D: Bild = () => t.draw!(p), L: Bild = () => t.loesungsbild!(p), X = sx(p, va);
    return E([
      [gegGes('das Diagramm n über v, vor und nach dem Schalten gleiches v und gleiches Motormoment M_1', `a) v beim Schalten vom ${a}. in den ${b}. Gang, b) n danach, c) Faktor der Übersetzungen, d) Moment an den Rädern`), D],
      ['Jede schräge Linie ist ein Gang: Motor und Fahrzeug werden zusammen schneller. Senkrecht gestrichelt heisst: Es wird geschaltet, nur die Motordrehzahl fällt.', D],
      [`a) Such die Linie «${a}. Gang» und geh bis zu ihrer Spitze. Von dort senkrecht nach unten auf die Achse: ${v(`v = ${fmt(va)} km/h`)}.`, ring(L, [X, sy(ns), 17], [X, 338, 13])],
      [`b) Folge der gestrichelten Linie nach unten bis zum ${b}. Gang. Von dort waagrecht nach links: ${v(`n = ${rpm(nn)}`)}. Oben waren es ${rpm(ns)}.`, ring(L, [X, sy(nn), 17], [96, sy(nn), 13])],
      ['Beim Schalten bleibt das Tempo gleich. Also dreht auch das Rad gleich schnell. Weil n_Motor = i · n_Rad gilt, hat sich i gleich stark geändert wie die Motordrehzahl.', dazu(L, (s) => line(s, X, sy(ns), X, sy(nn), { stroke: GELB, 'stroke-width': 7 }))],
      [`c) ${eq(`i_a : i_b = ${rpm(ns)} : ${rpm(nn)} = ${fmt(q, 2)}`)}. Der ${a}. Gang übersetzt ${fmt(q, 2)}-mal so stark wie der ${b}. Gang.`, mitZeilen(L, [`i_a : i_b = ${fmt(ns)} : ${fmt(nn)} = ${fmt(q, 2)}`], res)],
      [`d) Am Rad gilt M_2 = M_1 · i. M_1 bleibt gleich, i ist im höheren Gang kleiner: ${R('g63', p, 3)}. «Es bleibt gleich» stimmt nur für den Motor.`, mitZeilen(L, ['M_2 = M_1 · i', 'i kleiner, also M_2 kleiner'])],
      [`Kontrolle zu c): Der ${b}. Gang erreicht ${rpm(ns)} erst bei ${fmt(vb)} km/h. ${eq(`${fmt(vb)} : ${fmt(va)} = ${fmt(vb / va, 2)}`)}. Das ist der gleiche Faktor.`, ring(L, [X, sy(ns), 15], [sx(p, vb), sy(ns), 15])],
    ], { falle: 'Die Spitze des nächsten Gangs ablesen. Zuerst die richtige Linie suchen, dann bis zu ihrer Spitze gehen.' });
  },

  g64: (p: { i: number; r: number[] }) => {
    const q = LISTE[p.i], n = (q.v * 1000) / (PI * q.D), M = (q.F * q.D) / 2000, mAn = (o: [string, number, number]) => (o[1] * 60000) / (2 * PI * o[2]);
    const an = (j: number) => 'ABCD'[p.r.indexOf(j)], a = q.o[0], M2 = mAn(a), vb = (PI * q.D * a[2]) / 1000;
    /** Liste mit Bemerkungen: n = so viele Bedingungen sind geprüft. */
    const li = (k: number, gelb: number[] = []): Bild => tafel([['', 'Getriebe', 'P_2 in kW', 'n_2 (/min)', 'Urteil'], ...p.r.map((j, x) => {
      const o = q.o[j], u = k >= 1 && j === 1 ? 'parallel' : k >= 2 && j === 3 ? 'zu schnell' : k >= 3 && j === 2 ? 'M zu klein' : k >= 4 && j === 0 ? 'passt' : '';
      return ['ABCD'[x], o[0], fmt(o[1]), fmt(o[2]), u];
    })], [50, 130, 130, 140, 150], gelb);
    const TR = trommel({ D: `${q.D}`, F: `F = ${fmt(q.F)} N` });
    return E([
      [gegGes(`${l(`D = ${q.D} mm`)}, ${v(`v = ${q.v} m/min`)}, ${f(`F = ${fmt(q.F)} N`)}, Motorwelle im rechten Winkel, vier Angebote`, 'a) n und b) M der Trommel, c) passendes Angebot, d) sein M_2. Die Bandlänge brauchst du nicht.'), TR],
      [`a) Pro Umdrehung zieht die Trommel einen Umfang Band heran: ${eq(`π · ${fmt(q.D / 1000)} m ≈ ${fmt((PI * q.D) / 1000, 4)} m`)}. Also ${eq(`n = ${q.v} m/min : (π · ${fmt(q.D / 1000)} m) ≈ ${v(rpm(n))}`)}.`, mitZeilen(TR, [`n = ${q.v} : (π · ${fmt(q.D / 1000)}) ≈ ${rpm(n)}`], res)],
      [`b) Die Kraft greift am Rand an. Ihr Hebelarm ist der halbe Durchmesser: ${eq(`M = ${fmt(q.F)} N · ${fmt(q.D / 2000)} m = ${m(`${fmt(M)} Nm`)}`)}.`, mitZeilen(trommel({ D: `${q.D}`, F: `F = ${fmt(q.F)} N`, r: `${fmt(q.D / 2)} mm` }), [`M = ${fmt(q.F)} N · ${fmt(q.D / 2000)} m = ${fmt(M)} Nm`], res)],
      [`c) Erste Bedingung, rechter Winkel: Beim Stirnradgetriebe liegen die Wellen parallel. Angebot ${an(1)} fällt weg. Schnecke und Kegelrad geben 90°.`, li(1, [p.r.indexOf(1) + 1])],
      [`Zweite Bedingung, Drehzahl: Nötig sind rund ${fmt(n, 0)} /min. Angebot ${an(3)} dreht mit ${q.o[3][2]} /min fast doppelt so schnell. Es fällt weg.`, li(2, [p.r.indexOf(3) + 1])],
      [`Dritte Bedingung, Moment: Angebot ${an(2)} liefert ${eq(`${fmt(q.o[2][1] * 1000)} W : (2 · π · ${q.o[2][2]} : 60 s) ≈ ${m(`${fmt(mAn(q.o[2]))} Nm`)}`)}. Nötig sind ${fmt(M)} Nm. Das ist knapp zu wenig.`, li(3, [p.r.indexOf(2) + 1])],
      [`Übrig bleibt ${R('g64', p, 2)}. d) ${eq(`M_2 = ${fmt(a[1] * 1000)} W : (2 · π · ${a[2]} : 60 s) ≈ ${m(`${fmt(M2)} Nm`)}`)}. Das ist mehr als ${fmt(M)} Nm.`, mitZeilen(li(4, [p.r.indexOf(0) + 1]), [`M_2 = ${fmt(a[1] * 1000)} : (2 · π · ${a[2]} : 60) ≈ ${fmt(M2)} Nm`], res)],
      [`Kontrolle mit der echten Drehzahl: ${eq(`v = π · ${fmt(q.D / 1000)} m · ${a[2]} /min ≈ ${v(`${fmt(vb, 1)} m/min`)}`)}. Verlangt sind ungefähr ${q.v} m/min. Das passt.`, notiz(TR, [470, 150, `v ≈ ${fmt(vb, 1)} m/min`, { fill: C.V, 'text-anchor': 'middle' }])],
    ], { falle: 'Nur die Leistung vergleichen. Mehr kW helfen nichts, wenn Drehzahl oder Wellenlage nicht passen.' });
  },
};
