// Abgleich mit dem Arbeitsbuch Physik 2018 (22.12.2026): Ponton, Hausleitung, Taucherglocke, Massenstrom, Tank füllen, Boyle-Messreihe.
// Aufgabenlogik nach S. 62, 66, 68, 70, 103 und 117. Eigene Situationen und Texte.
// Formelzeichen nach Tabellenbuch Metall S. 39–40, Heizöl EL 0,83 kg/dm³ und Wasser 1,00 kg/dm³ nach TB (Stoffwerte flüssiger Stoffe).
// Das Buch rechnet beim Schweredruck mit g ≈ 10 N/kg, wir mit 9,81 m/s² wie in der QN.
import { task, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder-wasser';

const AP = 'nach Arbeitsbuch Physik ', g = 9.81, HEIZOEL = 0.83;
const u = (x: number, e: string, d?: number) => `${fmt(x, d)} ${e}`;
const tab = (kopf: string[], z: string[][]) => `<table class="tabelle"><tr>${kopf.map((x) => `<th>${x}</th>`).join('')}</tr>${z.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
/** Wassersäule h in m → Druck in bar (g = 9,81 m/s²) */
export const barAusHoehe = (h: number, rho = 1000) => (g * rho * h) / 1e5;
export const hoeheAusBar = (p: number, rho = 1000) => (p * 1e5) / (g * rho);
/** Eintauchtiefe in m eines Kastens (Länge, Breite in m, Masse in kg) */
export const eintauchtiefe = (L: number, b: number, m: number, rho = 1000) => m / (rho * L * b);

// ---------- dr43: Ponton, Eintauchtiefe und Zuladung ----------
const DR43 = task({
  id: 'dr43', karte: 'schwere', stufe: 2, familie: 'kette', title: 'Ponton: Wie viel darf noch drauf?', src: AP + '66/19',
  gen: erst({ L: 3.6, b: 1.2, H: 50, r: 30, m: 450, o: ord(3) }, () => { const L = pick([3, 4, 5]), b = pick([1.5, 2, 2.5]), h = pick([8, 10, 12, 14]); return { L, b, H: pick([50, 60]), r: pick([25, 30]), m: Math.round((L * b * h * 10) / 50) * 50, o: ord(3) }; }),
  draw: (p) => B.ponton({ H: p.H, h: eintauchtiefe(p.L, p.b, p.m) * 100, tH: `${p.H} cm`, th: 'h', tr: 'Rand', tb: `l = ${fmt(p.L)} m, b = ${fmt(p.b)} m` }),
  text: (p) => `Ein Montageteam arbeitet von einem offenen Ponton aus. Er ist ein Kasten mit senkrechten Wänden: ${l(`l = ${u(p.L, 'm')}`)}, ${l(`b = ${u(p.b, 'm')}`)}, Wandhöhe ${l(p.H + ' cm')}. Mit Werkzeug hat er die Masse m = ${p.m} kg. Er schwimmt in Süsswasser (ρ = 1,00 kg/dm³).<br>`
    + `a) Wie tief taucht er ein? b) Der Rand muss mindestens ${l(p.r + ' cm')} über dem Wasser bleiben. Wie viel Masse darf noch dazukommen? c) Der gleiche Ponton mit gleicher Masse schwimmt im Meer (ρ = 1,03 kg/dm³). Wie tief taucht er ein?`,
  asks: (p) => [
    { k: 'a) h', unit: 'cm', v: eintauchtiefe(p.L, p.b, p.m) * 100 },
    { k: 'b) Zuladung', unit: 'kg', v: 10 * p.L * p.b * (p.H - p.r) - p.m, d: 0 },
    W('c) Im Meer taucht er', p.o[0], 'etwas weniger tief ein', [
      ['etwas tiefer ein', 'Salzwasser ist dichter. Es braucht weniger verdrängtes Volumen für die gleiche Auftriebskraft.'],
      ['genau gleich tief ein', 'Gleich bleibt die Auftriebskraft. Bei grösserer Dichte reicht dafür ein kleineres Volumen.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: eintauchtiefe(p.L, p.b, p.m) * 10, msg: 'Das sind Dezimeter. Mal 10 für cm.' },
    { ask: 0, v: eintauchtiefe(p.L, p.b, p.m), msg: 'Das sind Meter. Mal 100 für cm.' },
    { ask: 0, v: (p.m / (2 * (p.L + p.b) * 1000)) * 100, msg: 'Du hast mit dem Umfang gerechnet. Es zählt die Bodenfläche l · b.' },
    { ask: 1, v: 10 * p.L * p.b * (p.H - p.r), msg: 'Das ist die ganze Masse, die der Ponton tragen kann. Zieh ab, was er jetzt schon wiegt.' },
    { ask: 1, v: 10 * p.L * p.b * p.r - p.m, msg: `${p.r} cm sind der Rand über dem Wasser. Eintauchen darf er ${p.H} − ${p.r} = ${p.H - p.r} cm.` },
    { ask: 1, v: 10 * p.L * p.b * p.H - p.m, msg: 'So läuft er gerade voll. Der Rand über dem Wasser muss frei bleiben.' },
  ],
  tipps: (p) => [
    'Schwimmen heisst: Auftriebskraft = Gewichtskraft. Der Ponton verdrängt also genau so viel Masse Wasser, wie er selber hat.',
    `Verdrängtes Volumen: V = m : ρ. Bei Wasser sind ${p.m} kg gerade ${p.m} dm³. Und V = l · b · h.`,
    `b) Rechne zuerst mit der grössten erlaubten Eintauchtiefe ${p.H} cm − ${p.r} cm die ganze Masse aus.`,
  ],
  loesung: (p) => { const A = p.L * p.b * 100, hm = (p.H - p.r) / 10; return [
    `Formel: ${eq(`${f('F_A')} = ${f('F_G')}`)}, also ${eq(`g · ρ · V = g · m`)} und ${eq('V = m : ρ')}. g kürzt sich weg.`,
    `Bodenfläche: ${eq(`A = l · b = ${l(fmt(p.L * 10) + ' dm')} · ${l(fmt(p.b * 10) + ' dm')} = ${u(A, 'dm²')}`)}`,
    `a) ${eq(`V = ${p.m} kg : 1,00 kg/dm³ = ${p.m} dm³`)} &nbsp; ${eq(`${l('h')} = V : A = ${p.m} dm³ : ${u(A, 'dm²')} = ${fmt(p.m / A, 3)} dm = ${l(u((p.m / A) * 10, 'cm'))}`)}`,
    `b) Erlaubt: ${eq(`${l('h_max')} = ${p.H} cm − ${p.r} cm = ${p.H - p.r} cm`)} &nbsp; ${eq(`m_max = 1,00 kg/dm³ · ${u(A, 'dm²')} · ${fmt(hm)} dm = ${u(A * hm, 'kg', 0)}`)}`,
    `Zuladung: ${eq(`${u(A * hm, 'kg', 0)} − ${p.m} kg = <b>${u(A * hm - p.m, 'kg', 0)}</b>`)}`,
    `c) ${eq(`${l('h')} = ${u((p.m / A) * 10, 'cm')} : 1,03 = ${l(u((p.m / A / 1.03) * 10, 'cm'))}`)}. Er taucht etwas <b>weniger tief</b> ein.`,
  ]; },
  loesungsbild: (p) => B.ponton({ H: p.H, h: p.H - p.r, tH: `${p.H} cm`, th: `${p.H - p.r} cm`, tr: `${p.r} cm`, tb: '', kraefte: true }),
});

// ---------- dr44: Ponton als Waage (umgekehrt, ohne Bild) ----------
const DR44 = task({
  id: 'dr44', karte: 'schwere', stufe: 2, familie: 'umgekehrt', title: 'Die Fähre als Waage (ohne Bild)', src: AP + '66/20 (umgekehrt)',
  gen: erst({ L: 4, b: 2, h1: 50, h2: 65 }, () => { const h1 = pick([30, 35, 40, 45]); return { L: pick([8, 9, 10]), b: pick([3, 4]), h1, h2: h1 + pick([5, 6, 8, 9]) }; }),
  text: (p) => `Ohne Bild: Mach eine kleine Skizze. Eine kleine Fähre hat die Form eines Kastens, ${l(`${fmt(p.L)} m`)} lang und ${l(`${fmt(p.b)} m`)} breit. Am Ufer ist eine Messlatte. Leer taucht die Fähre ${l(p.h1 + ' cm')} tief in den See ein. Mit einer Maschine drauf sind es ${l(p.h2 + ' cm')}. Der See hat Süsswasser mit ρ = 1000 kg/m³.<br>a) Welche Masse hat die leere Fähre? b) Welche Masse hat die Maschine? c) Rechne im Kopf: Wie viele cm sinkt die Fähre pro 100 kg Last?`,
  asks: (p) => [
    { k: 'a) m Fähre', unit: 'kg', v: 10 * p.L * p.b * p.h1, d: 0 },
    { k: 'b) m Maschine', unit: 'kg', v: 10 * p.L * p.b * (p.h2 - p.h1), d: 0 },
    { k: 'c) Sinken pro 100 kg', unit: 'cm', v: 10 / (p.L * p.b), d: 3 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.L * p.b * p.h1, msg: 'Einheiten prüfen: h in m einsetzen, dann mal 1000 kg/m³.' },
    { ask: 1, v: 10 * p.L * p.b * p.h2, msg: 'Das ist die Masse von Fähre und Maschine zusammen. Zieh die leere Fähre ab.' },
    { ask: 1, v: 98.1 * p.L * p.b * (p.h2 - p.h1), msg: 'Das ist die Gewichtskraft in N. Gefragt ist die Masse in kg.' },
    { ask: 2, v: 0.1 / (p.L * p.b), msg: 'Das sind Meter. Mal 100 für cm.' },
  ],
  tipps: () => [
    'Die Fähre schwimmt: Sie verdrängt genau so viel kg Wasser, wie sie selber hat.',
    'Verdrängte Masse = ρ · l · b · h. Mit h in Metern.',
    'b) Nur das zusätzliche Einsinken zählt. c) 100 kg Wasser sind 0,1 m³. Verteile sie auf die Bodenfläche.',
  ],
  loesung: (p) => { const A = p.L * p.b, d = p.h2 - p.h1; return [
    `Formel: ${eq(`${f('F_G')} = ${f('F_A')}`)}, g kürzt sich weg: ${eq(`m = ρ · l · b · ${l('h')}`)}`,
    `a) ${eq(`m_1 = 1000 kg/m³ · ${fmt(p.L)} m · ${fmt(p.b)} m · ${fmt(p.h1 / 100)} m = ${u(10 * A * p.h1, 'kg')}`)}`,
    `b) Zusätzlich eingesunken: ${eq(`${p.h2} cm − ${p.h1} cm = ${l(d + ' cm')}`)} &nbsp; ${eq(`m_2 = 1000 kg/m³ · ${fmt(A)} m² · ${fmt(d / 100)} m = ${u(10 * A * d, 'kg')}`)}`,
    `c) 100 kg verdrängen 0,1 m³. ${eq(`0,1 m³ : ${fmt(A)} m² = ${fmt(0.1 / A, 5)} m = ${l(u(10 / A, 'cm', 3))}`)}`,
    'Merke: Bei senkrechten Wänden sinkt die Fähre pro kg immer gleich viel. So misst man die Ladung von Schiffen.',
  ]; },
  loesungsbild: (p) => B.ponton({ H: p.h2 + 25, h: p.h2, tH: 'Wand', th: `${p.h2} cm`, tr: 'Rand', tb: '', kraefte: true }),
});

// ---------- dr45: Hausleitung ----------
const DR45 = task({
  id: 'dr45', karte: 'schwere', stufe: 2, familie: 'kette', title: 'Hausleitung: Druck im Keller und oben', src: AP + '62/3 und 62/7',
  gen: erst({ p1: 3.8, h: 7, A: 0.5 }, () => ({ p1: pick([3.5, 4, 4.2, 4.5, 5]), h: pick([6.5, 8, 9]), A: pick([0.2, 0.3, 0.4]) })),
  draw: (p) => B.hausleitung({ h: `${fmt(p.h)} m`, p1: `${fmt(p.p1)} bar`, p2: 'p_e2 = ?' }),
  text: (p) => `Im Keller zeigt das Manometer an der Wasserleitung ${v(u(p.p1, 'bar'))} (Überdruck). Der Hahn im 2. Obergeschoss liegt ${l(u(p.h, 'm'))} höher. Alle Hähne sind zu, das Wasser steht still. ρ = 1000 kg/m³, g = 9,81 m/s².<br>`
    + `a) Welcher Überdruck herrscht am oberen Hahn? b) Die Leitung kommt direkt vom Reservoir am Hang. Wie hoch über dem Manometer liegt sein Wasserspiegel? c) Neben dem Manometer hat das Rohr ein Loch mit der Fläche ${u(p.A, 'cm²')}. Mit welcher Kraft müsste man den Stopfen im Loch halten?`,
  asks: (p) => [
    { k: 'a) p_e2', unit: 'bar', v: p.p1 - barAusHoehe(p.h) },
    { k: 'b) Höhe', unit: 'm', v: hoeheAusBar(p.p1) },
    { k: 'c) F', unit: 'N', v: p.p1 * 10 * p.A },
  ],
  fehler: (p) => [
    { ask: 0, v: p.p1 + barAusHoehe(p.h), msg: 'Nach oben wird der Druck kleiner. Die Wassersäule darunter drückt oben nicht mehr.' },
    { ask: 0, v: barAusHoehe(p.h), msg: 'Das ist nur der Unterschied. Zieh ihn vom Druck im Keller ab.' },
    { ask: 0, v: p.p1, msg: 'Gleich gross ist der Druck nur auf gleicher Höhe.' },
    { ask: 1, v: hoeheAusBar(p.p1 + 1), msg: 'Der Luftdruck wirkt auch auf den Wasserspiegel im Reservoir. Rechne mit dem Überdruck.' },
    { ask: 1, v: hoeheAusBar(p.p1) - p.h, msg: 'Das ist die Höhe über dem oberen Hahn. Gefragt ist die Höhe über dem Manometer.' },
    { ask: 2, v: p.p1 * p.A, msg: '1 bar = 10 N/cm². Der Faktor 10 fehlt.' },
    { ask: 2, v: p.p1 * 100 * p.A, msg: '1 bar = 10 N/cm², nicht 100.' },
  ],
  tipps: () => [
    'Der Druck in ruhendem Wasser hängt nur von der Höhe ab, nicht von der Länge oder der Form der Leitung.',
    'Druckunterschied: Δp = g · ρ · h. 1 bar = 100 000 Pa. Faustregel: 10 m Wasser sind rund 1 bar.',
    'b) Am Wasserspiegel ist der Überdruck 0. Stelle p_e = g · ρ · h nach h um. c) F = p_e · A mit 1 bar = 10 N/cm².',
  ],
  loesung: (p) => [
    `Formel: ${eq(`${v('Δp')} = g · ρ · ${l('h')}`)}`,
    `a) ${eq(`${v('Δp')} = 9,81 m/s² · 1000 kg/m³ · ${fmt(p.h)} m = ${fmt(barAusHoehe(p.h) * 1e5)} Pa = ${v(u(barAusHoehe(p.h), 'bar', 3))}`)} &nbsp; ${eq(`${v('p_e2')} = ${fmt(p.p1)} bar − ${u(barAusHoehe(p.h), 'bar', 3)} = ${v(u(p.p1 - barAusHoehe(p.h), 'bar'))}`)}`,
    `b) ${eq(`${l('h')} = ${v('p_e')} : (g · ρ) = ${fmt(p.p1 * 1e5)} Pa : (9,81 m/s² · 1000 kg/m³) = ${l(u(hoeheAusBar(p.p1), 'm'))}`)}`,
    `c) ${eq(`${f('F')} = ${v('p_e')} · A = ${fmt(p.p1 * 10)} N/cm² · ${fmt(p.A)} cm² = ${f(u(p.p1 * 10 * p.A, 'N'))}`)}`,
    'Merke: Fliesst Wasser, geht unterwegs noch Druck durch Reibung verloren. Dann kommt oben weniger an.',
  ],
  loesungsbild: (p) => B.hausleitung({ h: `${fmt(p.h)} m`, p1: `${fmt(p.p1)} bar`, p2: u(p.p1 - barAusHoehe(p.h), 'bar') }),
});

// ---------- dr46: Taucherglocke ----------
const DR46 = task({
  id: 'dr46', karte: 'schwere', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Taucherglocke: Wie tief hängt sie? (ohne Bild)', src: AP + '62/4 und 70/22',
  gen: erst({ p: 1.7, H: 2 }, () => ({ p: pick([1.4, 1.5, 1.6, 1.8, 2, 2.2]), H: pick([1.8, 2, 2.4]) })),
  text: (p) => `Ohne Bild: Skizziere eine Taucherglocke. Sie ist oben geschlossen, unten offen und innen überall gleich weit. Über Wasser ist sie voll Luft mit ${v('p_abs = 1 bar')}. Innen ist sie ${l(u(p.H, 'm'))} hoch. Dann lässt man sie ins Wasser hinab. Ein Messgerät in der Glocke zeigt jetzt ${v('p_abs = ' + u(p.p, 'bar'))}. Die Temperatur bleibt gleich. Luftdruck 1 bar, ρ = 1000 kg/m³, g = 9,81 m/s².<br>`
    + `a) Wie tief unter dem See-Spiegel liegt der Wasserspiegel in der Glocke? b) Wie hoch ist die Luftsäule in der Glocke noch? c) Man lässt die Glocke weiter hinab, bis die Tiefe aus a) doppelt so gross ist. Wie gross ist der absolute Druck dann?`,
  asks: (p) => [
    { k: 'a) Tiefe', unit: 'm', v: hoeheAusBar(p.p - 1) },
    { k: 'b) Luftsäule', unit: 'm', v: p.H / p.p },
    { k: 'c) p_abs', unit: 'bar', v: 1 + 2 * (p.p - 1) },
  ],
  fehler: (p) => [
    { ask: 0, v: hoeheAusBar(p.p), msg: 'Vom absoluten Druck gehört 1 bar der Luft über dem See. Das Wasser macht nur den Rest.' },
    { ask: 0, v: p.p - 1, msg: 'Das ist der Überdruck in bar. Rechne ihn mit h = p_e : (g · ρ) in Meter um.' },
    { ask: 1, v: p.H - p.H / p.p, msg: 'So hoch steht das Wasser in der Glocke. Gefragt ist die Luft darüber.' },
    { ask: 1, v: p.H / (p.p + 1), msg: '1 bar ist im absoluten Druck schon drin. Nicht nochmals dazuzählen.' },
    { ask: 2, v: 2 * p.p, msg: 'Nur der Überdruck wird doppelt so gross. Der Luftdruck von 1 bar bleibt gleich.' },
    { ask: 2, v: 2 * (p.p - 1), msg: 'Das ist der Überdruck. Für den absoluten Druck 1 bar dazuzählen.' },
  ],
  tipps: () => [
    'Der Druck in der Glocke ist gleich gross wie der Druck im Wasser auf der Höhe des Wasserspiegels in der Glocke.',
    'p_abs = p_amb + p_e. Nur p_e kommt vom Wasser: p_e = g · ρ · h.',
    'b) Gleiche Temperatur: p_abs1 · V_1 = p_abs2 · V_2. Der Querschnitt ist überall gleich, also gilt das auch mit den Höhen.',
  ],
  loesung: (p) => { const e = p.p - 1; return [
    `a) ${eq(`${v('p_e')} = ${v('p_abs')} − ${v('p_amb')} = ${fmt(p.p)} bar − 1 bar = ${v(u(e, 'bar'))} = ${fmt(e * 1e5)} Pa`)}`,
    eq(`${l('h')} = ${v('p_e')} : (g · ρ) = ${fmt(e * 1e5)} Pa : (9,81 m/s² · 1000 kg/m³) = ${l(u(hoeheAusBar(e), 'm'))}`),
    `b) ${eq(`${v('p_abs1')} · ${l('H')} = ${v('p_abs2')} · ${l('l_2')}`)} &nbsp; ${eq(`${l('l_2')} = 1 bar · ${fmt(p.H)} m : ${fmt(p.p)} bar = ${l(u(p.H / p.p, 'm'))}`)}`,
    `c) Doppelte Tiefe, doppelter Überdruck: ${eq(`${v('p_abs')} = 1 bar + 2 · ${fmt(e)} bar = ${v(u(1 + 2 * e, 'bar'))}`)}`,
    `Ohne Druckluft von oben steigt das Wasser in der Glocke um ${u(p.H - p.H / p.p, 'm')}. Darum pumpt man Luft nach.`,
  ]; },
  loesungsbild: (p) => B.glocke({ H: p.H, l: p.H / p.p, th: u(hoeheAusBar(p.p - 1), 'm'), tl: u(p.H / p.p, 'm'), tH: u(p.H, 'm'), p: u(p.p, 'bar') }),
});

// ---------- dr47: Ölbrenner, Massenstrom ----------
const DR47 = task({
  id: 'dr47', karte: 'strom', stufe: 2, familie: 'kette', title: 'Ölbrenner: Liter oder Kilogramm pro Stunde?', src: AP + '103/1–103/3',
  gen: erst({ Q: 2.27, m: 2, V: 2500 }, () => { const [Q, m] = pick([[1.89, 1.66], [2.46, 2.16], [2.84, 2.5], [3.22, 2.83]] as [number, number][]); return { Q, m, V: pick([1500, 2000, 3000]) }; }),
  text: (p) => 'Auf der Düse eines Ölbrenners steht, wie viel Heizöl pro Stunde durchfliesst:'
    + tab(['Angabe', 'Wert'], [['Volumenstrom Q', u(p.Q, 'l/h')], ['Massenstrom ṁ', u(p.m, 'kg/h')]])
    + `a) Mit welcher Dichte hat der Hersteller gerechnet? b) Unser Heizöl EL hat nach Tabellenbuch ρ = 0,83 kg/dm³. Der Volumenstrom bleibt gleich. Wie viel kg verbrennt der Brenner pro Stunde wirklich? c) Im Tank sind ${p.V} l. Wie viele Betriebsstunden reicht das?`,
  asks: (p) => [
    { k: 'a) ρ', unit: 'kg/dm³', v: p.m / p.Q, d: 3 },
    { k: 'b) ṁ', unit: 'kg/h', v: p.Q * HEIZOEL },
    { k: 'c) t', unit: 'h', v: p.V / p.Q },
  ],
  fehler: (p) => [
    { ask: 0, v: p.Q / p.m, msg: 'Verkehrt geteilt. Dichte ist Masse durch Volumen. Heizöl schwimmt auf Wasser, also ist ρ kleiner als 1.' },
    { ask: 1, v: p.Q / HEIZOEL, msg: 'Masse = Dichte · Volumen. Hier wird malgenommen.' },
    { ask: 1, v: p.m * HEIZOEL, msg: `${u(p.m, 'kg/h')} sind schon eine Masse. Nimm den Volumenstrom in l/h.` },
    { ask: 2, v: p.V / p.m, msg: 'Liter durch kg pro Stunde geht nicht auf. Nimm den Volumenstrom in l/h.' },
    { ask: 2, v: (p.V * HEIZOEL) / p.m, msg: 'Der Massenstrom auf der Düse gilt für eine andere Dichte. Rechne mit dem Volumenstrom oder mit dem Wert aus b).' },
  ],
  tipps: () => [
    'Pro Stunde fliesst ein Volumen und damit auch eine Masse. Beide gehören zur selben Menge Öl. 1 l = 1 dm³.',
    'm = ρ · V gilt auch pro Stunde: ṁ = ρ · Q.',
    'c) Tankinhalt in l und Volumenstrom in l/h passen direkt zusammen. Die Dichte brauchst du dafür nicht.',
  ],
  loesung: (p) => [
    `Formel: ${eq(`ṁ = ρ · ${v('Q')}`)} (Massenstrom = Dichte mal Volumenstrom)`,
    `a) ${eq(`ρ = ṁ : ${v('Q')} = ${u(p.m, 'kg/h')} : ${u(p.Q, 'dm³/h')} = ${u(p.m / p.Q, 'kg/dm³', 3)}`)}`,
    `b) ${eq(`ṁ = 0,83 kg/dm³ · ${u(p.Q, 'dm³/h')} = ${u(p.Q * HEIZOEL, 'kg/h')}`)}`,
    `c) ${eq(`t = V : ${v('Q')} = ${p.V} l : ${u(p.Q, 'l/h')} = ${u(p.V / p.Q, 'h', 0)}`)}`,
    `Kontrolle über die Masse: ${eq(`${p.V} dm³ · 0,83 kg/dm³ : ${u(p.Q * HEIZOEL, 'kg/h', 3)} = ${u(p.V / p.Q, 'h', 0)}`)}. Die Dichte kürzt sich weg.`,
  ],
});

// ---------- dr48: Tank füllen ----------
export const fuellen = (p: { d1: number; v1: number; d2: number }) => { const v2 = p.v1 * (p.d1 / 1000 / p.d2) ** 2 * 3600; return { v2, Q: ((Math.PI * (p.d1 / 1000) ** 2) / 4) * p.v1 * 3600 }; };
const DR48 = task({
  id: 'dr48', karte: 'strom', stufe: 3, familie: 'kette', title: 'Wassertank füllen: Wann muss man abstellen?', src: AP + '103/4',
  gen: erst({ d1: 80, v1: 4, d2: 2.4, h: 4.2 }, () => ({ d1: pick([50, 65, 80, 100]), v1: pick([2, 2.5, 3]), d2: pick([1.6, 2, 2.5]), h: pick([2.4, 3, 3.6]) })),
  draw: (p) => B.tankFuellen({ d1: `⌀${p.d1} mm`, d2: `⌀${fmt(p.d2)} m`, h: `${fmt(p.h)} m`, v1: `${fmt(p.v1)} m/s`, v2: 'v_2 = ?' }),
  text: (p) => `Ein stehender, leerer Wassertank wird durch ein Rohr gefüllt. Im Rohr mit dem Innendurchmesser ${l(p.d1 + ' mm')} fliesst das Wasser mit ${v(u(p.v1, 'm/s'))}. Der Tank hat innen ${l('⌀' + u(p.d2, 'm'))}. Das Bild ist nicht massstäblich.<br>`
    + `a) Wie gross ist der Volumenstrom in m³/h? b) Mit welcher Geschwindigkeit steigt der Wasserspiegel, in m/h? c) Nach wie vielen Minuten steht das Wasser ${l(u(p.h, 'm'))} hoch?`,
  asks: (p) => { const r = fuellen(p); return [
    { k: 'a) Q', unit: 'm³/h', v: r.Q },
    { k: 'b) v_2', unit: 'm/h', v: r.v2 },
    { k: 'c) t', unit: 'min', v: (p.h / r.v2) * 60 },
  ]; },
  fehler: (p) => { const r = fuellen(p); return [
    { ask: 0, v: r.Q / 3600, msg: 'Das sind m³ pro Sekunde. Eine Stunde hat 3600 s.' },
    { ask: 0, v: r.Q * 4, msg: 'Du hast den Durchmesser wie einen Radius eingesetzt. A = π · d² : 4.' },
    { ask: 0, v: r.Q / 60, msg: 'Das sind m³ pro Minute. Noch mal 60.' },
    { ask: 1, v: r.v2 / 3600, msg: 'Das ist m/s. Mal 3600 für m/h.' },
    { ask: 1, v: (p.v1 * p.d1 * 3.6) / p.d2, msg: 'Es zählen die Flächen. Das Verhältnis der Durchmesser muss ins Quadrat.' },
    { ask: 2, v: p.h / r.v2, msg: 'Das sind Stunden. Mal 60 für Minuten.' },
    { ask: 2, v: (p.h / r.v2) * 3600, msg: 'Das sind Sekunden. Durch 60 für Minuten.' },
  ]; },
  tipps: () => [
    'Was pro Sekunde durch das Rohr kommt, füllt den Tank. Der Volumenstrom ist in beiden Querschnitten gleich.',
    'Q = A_1 · v_1 = A_2 · v_2. Alle Durchmesser zuerst in Meter umrechnen.',
    'v_2 = Q : A_2. Danach gilt für den Wasserspiegel t = h : v_2.',
  ],
  loesung: (p) => { const r = fuellen(p), A1 = (Math.PI * (p.d1 / 1000) ** 2) / 4, A2 = (Math.PI * p.d2 ** 2) / 4, t = p.h / r.v2; return [
    `Formel: ${eq(`${v('Q')} = A_1 · ${v('v_1')} = A_2 · ${v('v_2')}`)}`,
    `a) ${eq(`A_1 = π · (${fmt(p.d1 / 1000, 3)} m)² : 4 = ${fmt(A1, 6)} m²`)} &nbsp; ${eq(`${v('Q')} = ${fmt(A1, 6)} m² · ${fmt(p.v1)} m/s · 3600 s/h = ${v(u(r.Q, 'm³/h'))}`)}`,
    `b) ${eq(`A_2 = π · (${fmt(p.d2)} m)² : 4 = ${u(A2, 'm²', 3)}`)} &nbsp; ${eq(`${v('v_2')} = ${u(r.Q, 'm³/h')} : ${u(A2, 'm²', 3)} = ${v(u(r.v2, 'm/h'))}`)}`,
    `c) ${eq(`t = ${l('h')} : ${v('v_2')} = ${fmt(p.h)} m : ${u(r.v2, 'm/h')} = ${fmt(t, 3)} h = ${u(t * 60, 'min')}`)}`,
    `Kontrolle: Volumen im Tank ${eq(`${u(A2, 'm²', 3)} · ${fmt(p.h)} m = ${u(A2 * p.h, 'm³')}`)}, geteilt durch Q ergibt dieselbe Zeit.`,
  ]; },
});

// ---------- dr49: Messreihe zu Boyle-Mariotte ----------
interface MR { p0: number; pe: number[]; ls: number[]; z: number; i: number }
/** Zeilen-Abweichung in % gegenüber der Rechnung aus Messung 1 */
export const abweichung = (p: MR, i: number) => { const soll = (p.p0 * p.ls[0]) / (p.p0 + p.pe[i]); return { soll, proz: ((p.ls[i] - soll) / soll) * 100 }; };
const DR49 = task<MR>({
  id: 'dr49', karte: 'gas', stufe: 3, familie: 'fehler', title: 'Messreihe zum Gasgesetz: Welche Messung passt nicht?', src: AP + '70/19 (Druck in hPa statt mm Quecksilber)',
  gen: erst<MR>({ p0: 1010, pe: [0, 87, 200, -95], ls: [263, 238, 211, 292], z: 2, i: 3 }, () => {
    const p0 = pick([970, 990, 1005]), l0 = pick([240, 250, 260]), pe = [0, pick([80, 100, 120]), pick([200, 240, 260]), -pick([90, 110, 130])], z = pick([1, 2, 3]);
    return { p0, pe, z, i: 3, ls: pe.map((x, i) => Math.round(((p0 * l0) / (p0 + x)) * (i === z ? pick([0.95, 0.94, 1.05]) : 1))) };
  }),
  text: (p) => `In einem Glasrohr ist Luft eingeschlossen. Zwei Lernende ändern den Druck langsam und messen jedes Mal die Länge der Luftsäule. Die Temperatur bleibt gleich. Der Luftdruck ist ${v(`p_amb = ${p.p0} hPa`)}. Ein negativer Wert heisst Unterdruck.`
    + tab(['Messung', 'p_e in hPa', 'Länge in mm'], p.pe.map((x, i) => [String(i + 1), x < 0 ? '−' + -x : String(x), String(p.ls[i])]))
    + `Messung 1 ist sicher richtig. a) Wie gross ist der absolute Druck bei Messung 4? b) Welche Messung weicht am stärksten vom Gasgesetz ab? c) Wie lang müsste die Luftsäule bei dieser Messung sein? d) Um wie viel Prozent weicht die gemessene Länge dort ab (ohne Vorzeichen)?`,
  asks: (p) => [
    { k: 'a) p_abs4', unit: 'hPa', v: p.p0 + p.pe[3], d: 0, tol: 0.005 },
    { kind: 'choice', k: 'b) Am stärksten weicht ab', opts: ['Messung 2', 'Messung 3', 'Messung 4'], a: p.z - 1,
      why: [1, 2, 3].map((i) => (i === p.z ? undefined : `Dort gibt die Rechnung ${u(abweichung(p, i).soll, 'mm', 1)}, gemessen sind ${p.ls[i]} mm. Das passt besser.`)) },
    { k: 'c) Länge', unit: 'mm', v: abweichung(p, p.z).soll, d: 1, tol: 0.006 },
    { k: 'd) Abweichung', unit: '%', v: Math.abs(abweichung(p, p.z).proz), d: 2, tol: 0.08 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.p0 - p.pe[3], msg: 'p_e ist hier negativ. Der absolute Druck ist kleiner als der Luftdruck.' },
    { ask: 0, v: -p.pe[3], msg: 'Zähle den Überdruck zum Luftdruck: p_abs = p_amb + p_e.' },
    { ask: 2, v: (p.ls[0] * (p.p0 + p.pe[p.z])) / p.p0, msg: 'Verkehrt herum: Bei grösserem Druck wird die Luftsäule kürzer.' },
    { ask: 2, v: p.ls[p.z], msg: 'Das ist der gemessene Wert. Rechne aus Messung 1, was herauskommen müsste.' },
    { ask: 3, v: Math.abs(p.ls[p.z] - abweichung(p, p.z).soll), msg: 'Das ist die Abweichung in mm. Noch durch den berechneten Wert teilen und mal 100.' },
  ],
  tipps: () => [
    'Gleiche Temperatur: Absoluter Druck mal Volumen ist immer gleich gross. Das Rohr ist überall gleich weit, also reicht die Länge.',
    'p_abs = p_amb + p_e. Dann p_abs1 · l_1 = p_abs2 · l_2 nach l_2 umstellen.',
    'Schnell für b): Rechne in jeder Zeile p_abs · l. Eine Zeile fällt aus der Reihe.',
  ],
  loesung: (p) => { const r = abweichung(p, p.z), pz = p.p0 + p.pe[p.z]; return [
    `a) ${eq(`${v('p_abs4')} = ${p.p0} hPa − ${-p.pe[3]} hPa = ${v(p.p0 + p.pe[3] + ' hPa')}`)}`,
    'b) Alle Zeilen: ' + tab(['Messung', 'p_abs · l in hPa · mm', 'Abweichung'], p.pe.map((x, i) => [String(i + 1), fmt((p.p0 + x) * p.ls[i]), i ? u(Math.abs(abweichung(p, i).proz), '%', 1) : '–'])) + `Am stärksten weicht <b>Messung ${p.z + 1}</b> ab.`,
    `c) ${eq(`${l('l_' + (p.z + 1))} = ${v('p_abs1')} · ${l('l_1')} : ${v('p_abs' + (p.z + 1))} = ${p.p0} hPa · ${p.ls[0]} mm : ${pz} hPa = ${l(u(r.soll, 'mm', 1))}`)}`,
    `d) Unterschied: ${eq(`${u(Math.abs(p.ls[p.z] - r.soll), 'mm', 1)} : ${u(r.soll, 'mm', 1)} · 100 % = ${u(Math.abs(r.proz), '%', 1)}`)}`,
    'Kleine Abweichungen sind normal: ablesen, Reibung, etwas wärmere Luft. Eine Messung, die stark abweicht, wiederholt man.',
  ]; },
});

// ---------- dr50: isobar, umgekehrt ----------
const T50 = (p: { t: number; x: number }) => (p.t + 273) * (1 + p.x / 100);
const DR50 = task({
  id: 'dr50', karte: 'gas', stufe: 2, familie: 'umgekehrt', title: 'Wie warm für 20 % mehr Volumen? (ohne Bild)', src: AP + '117/2',
  gen: erst({ t: 20, x: 20, y: 10 }, () => ({ t: pick([15, 18, 22, 25]), x: pick([10, 15, 25, 30]), y: pick([10, 12, 15]) })),
  text: (p) => `Luft ist in einem Zylinder eingeschlossen. Der Kolben gleitet frei, der Druck bleibt darum gleich. Am Anfang hat die Luft ${p.t} °C.<br>a) Auf wie viele °C muss man sie erwärmen, damit sie ${p.x} % mehr Platz braucht? b) Danach kühlt man die Luft ab. Bei wie vielen °C ist das Volumen ${p.y} % kleiner als ganz am Anfang (mit Vorzeichen)?`,
  asks: (p) => [
    { k: 'a) t_2', unit: '°C', v: T50(p) - 273, d: 1 },
    { k: 'b) t_3', unit: '°C', v: (p.t + 273) * (1 - p.y / 100) - 273, d: 1, neg: true, tol: 0.03 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.t * (1 + p.x / 100), msg: `${p.x} % von den °C geht nicht. Das Volumen wächst mit der absoluten Temperatur in K.` },
    { ask: 0, v: T50(p), msg: 'Das sind Kelvin. Für °C noch 273 abziehen.' },
    { ask: 0, v: (p.t + 273) / (1 - p.x / 100) - 273, msg: `${p.x} % mehr heisst mal ${fmt(1 + p.x / 100)}, nicht geteilt durch ${fmt(1 - p.x / 100)}.` },
    { ask: 1, v: (p.t + 273) * (1 - p.y / 100), msg: 'Das sind Kelvin. Für °C noch 273 abziehen.' },
    { ask: 1, v: T50(p) * (1 - p.y / 100) - 273, msg: `Die ${p.y} % beziehen sich auf das Volumen ganz am Anfang, nicht auf das grosse Volumen.` },
    { ask: 1, v: p.t * (1 - p.y / 100), msg: 'Rechne in Kelvin, nicht in °C.' },
  ],
  tipps: (p) => [
    'Gleicher Druck: V_1 : T_1 = V_2 : T_2. Das Volumen wächst gleich stark wie die Temperatur in Kelvin.',
    `${p.x} % mehr heisst V_2 = ${fmt(1 + p.x / 100)} · V_1. Das Volumen selber brauchst du nicht.`,
    'T_1 = t_1 + 273. Rechne T_2 = T_1 · V_2 : V_1 und wandle am Schluss in °C um.',
  ],
  loesung: (p) => [
    `Formel: ${eq('V_1 : T_1 = V_2 : T_2')}, umgestellt ${eq('T_2 = T_1 · V_2 : V_1')}`,
    `Anfang: ${eq(`T_1 = ${p.t} + 273 = ${p.t + 273} K`)}`,
    `a) ${eq(`T_2 = ${p.t + 273} K · ${fmt(1 + p.x / 100)} = ${u(T50(p), 'K', 1)}`)} &nbsp; ${eq(`t_2 = ${fmt(T50(p), 1)} − 273 = ${u(T50(p) - 273, '°C', 1)}`)}`,
    `b) ${eq(`T_3 = ${p.t + 273} K · ${fmt(1 - p.y / 100)} = ${u((p.t + 273) * (1 - p.y / 100), 'K', 1)}`)} &nbsp; ${eq(`t_3 = ${u((p.t + 273) * (1 - p.y / 100) - 273, '°C', 1).replace('-', '−')}`)}`,
    'Merke: Pro Grad ändert sich das Volumen nur um rund 0,34 %. Darum braucht es für 20 % mehr Volumen fast 60 Grad.',
  ],
});

// ---------- dr51: Warum Öl und nicht Luft? ----------
const DR51 = task({
  id: 'dr51', karte: 'presse', stufe: 1, familie: 'begruenden', title: 'Warum Öl in der Presse und nicht Luft?', src: AP + '68/1',
  gen: () => ({ o: ord(5, 4, 3) }),
  text: () => 'Eine Werkstattpresse arbeitet mit einem kleinen Pumpkolben und einem grossen Presskolben. Begründe: a) Warum ist sie mit Öl gefüllt und nicht mit Luft? b) Beim Nachfüllen ist eine Luftblase ins Öl gekommen. Was merkst du beim Pumpen? c) Die Presse hält bei kaltem Öl eine Last. Dann wird das eingesperrte Öl warm. Was macht der Druck, wenn sich kein Kolben bewegen kann?',
  asks: (p) => [
    W('a) Öl nimmt man, weil es', p.o[0], 'sich kaum zusammendrücken lässt', [
      ['einen grösseren Druck machen kann', 'Den Druck macht die Kraft auf den Kolben: p = F : A. Das Öl gibt ihn nur weiter.'],
      ['den Druck auf der Presskolbenseite erhöht', 'Der Druck ist unter beiden Kolben gleich. Grösser wird nur die Kraft, wegen der Fläche.'],
      ['leichter ist als Luft gleichen Volumens', 'Öl ist viel schwerer als Luft. Das Gewicht spielt hier keine Rolle.'],
      ['sich bei Druck stark ausdehnen kann', 'Unter Druck dehnt sich nichts aus. Beim Öl bleibt das Volumen fast gleich.'],
    ]),
    W('b) Mit der Luftblase', p.o[1], 'geht Pumpweg verloren', [
      ['wird die Presskraft grösser', 'Die Luft macht keine zusätzliche Kraft. Die Fläche des Presskolbens bleibt gleich.'],
      ['steigt der Druck schneller', 'Umgekehrt: Zuerst wird die Luft zusammengedrückt, der Druck steigt langsamer.'],
      ['ändert sich am Pumpen nichts', 'Die Blase federt. Ein Teil vom Hub drückt nur die Luft zusammen, der Presskolben bewegt sich weniger.'],
    ]),
    W('c) Der Druck im Öl', p.o[2], 'steigt stark an', [
      ['bleibt genau gleich', 'Warmes Öl braucht mehr Platz. Hat es keinen, drückt es stärker auf die Wände.'],
      ['sinkt ein wenig ab', 'Warmes Öl dehnt sich aus. Eingesperrt drückt es stärker, nicht schwächer.'],
    ]),
  ],
  tipps: () => [
    'Denk an zwei Spritzen: eine voll Wasser, eine voll Luft. Halte die Öffnung zu und drücke. Was fühlst du?',
    'Der Weg am Presskolben kommt vom verschobenen Ölvolumen: A_1 · s_1 = A_2 · s_2. Das gilt nur, wenn das Volumen gleich bleibt.',
    'c) Fast alles dehnt sich beim Erwärmen aus. Was passiert, wenn dafür kein Platz da ist?',
  ],
  loesung: () => [
    `a) Öl <b>lässt sich kaum zusammendrücken</b>. Darum kommt das ganze verschobene Volumen am Presskolben an: ${eq(`A_1 · ${l('s_1')} = A_2 · ${l('s_2')}`)}`,
    'Luft würde man zuerst zusammendrücken wie eine Feder. Der Presskolben würde sich lange kaum bewegen.',
    'b) Die Blase wird bei jedem Hub zusammengedrückt. Es <b>geht Pumpweg verloren</b>, das Pumpen fühlt sich weich an. Darum entlüftet man auch Bremsen.',
    'c) Warmes Öl will mehr Platz. Eingesperrt <b>steigt der Druck stark an</b>. Darum haben hydraulische Anlagen ein Druckbegrenzungsventil.',
  ],
});

export const AUFGABEN_FUELLEN: Task[] = sauber([DR43, DR44, DR45, DR46, DR47, DR48, DR49, DR50, DR51] as Task[]);
