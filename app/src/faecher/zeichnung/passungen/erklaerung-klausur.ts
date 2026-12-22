// Bild-Erklärung Probeklausur Passungen (pak1–pak10).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, blatt, el, txt } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import type { ChoiceAsk } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { KLAUSUR, tb } from './klausur';
import { laufrolle, reiter, schieberFuehrung } from './klausur-bilder';
import { passung, plan, vz, z0, zelle, type Paar } from './erklaerung-bilder';
import { einzel, fx, minus, type Einzel } from './erklaerung-begriffe';

const auf = (id: string) => KLAUSUR.find((t) => t.id === id)!;
const fragen = (id: string, p: unknown) => auf(id).asks(p) as ChoiceAsk[];
const richtig = (a: ChoiceAsk) => a.opts[a.a];
const art = (G: number, K: number) => (K >= 0 ? 'Spielpassung' : G <= 0 ? 'Übermasspassung' : 'Übergangspassung');
const wert = (x: number) => (x >= 0 ? m : f)(`${z0(x)} µm`);
const ART_BILD: Record<string, string> = {
  Spielpassung: 'Kein Wert ist negativ. Es gibt nie Übermass. Also Spielpassung.',
  Übergangspassung: 'Ein Wert ist positiv, einer negativ. Spiel und Übermass sind möglich. Also Übergangspassung.',
  Übermasspassung: 'Kein Wert ist positiv. Es gibt nie Spiel. Also Übermasspassung.',
};
const bsp = (bn: string, B0: Paar, wn: string, W: Paar) => passung({ N: 'z. B. ⌀25', bn, B: B0, wn, W });
const H7: Paar = [0, 21], H8: Paar = [0, 33];

/** Beispiel Welle ⌀20 −0,02/−0,07: Teile des Bilds einzeln gelb. */
const begriff = (was: 'ist' | 'abmass' | 'hoch' | 'feld' | 'tol'): Bild => {
  const q: Einzel = { N: 20, n: 'Welle', welle: true, ab: [-0.07, -0.02], dez: 2, ein: 'mm' };
  if (was === 'ist') return einzel(q, 3, [{ v: -0.05, t: 'gemessen 19,95' }]);
  if (was === 'abmass') return hebe(einzel(q, 1), 'es = −0,02', 'ei = −0,07');
  if (was === 'hoch') return hebe(einzel(q, 3), 'Höchstmass 19,98');
  if (was === 'tol') return hebe(einzel(q, 4), 'T = 0,05 mm');
  return dazu(einzel(q, 1), (s) => { const r = Array.from(s.querySelectorAll('rect')).find((e) => e.getAttribute('fill') === B.FELD_W)!; r.setAttribute('stroke', '#e0b400'); r.setAttribute('stroke-width', '6'); });
};
const BEGR: Record<string, [string, Bild]> = {
  Istmass: ['«Gemessen» ist das Schlüsselwort. Auf der Zeichnung stehen nur Soll-Angaben. Was die Messschraube am Teil zeigt, <b>ist</b> das Mass: Istmass.', begriff('ist')],
  Abmass: ['Gemeint ist ein Abstand zum <b>Nennmass</b>, also zur Nulllinie. Das ist das Abmass. Die Masstoleranz wäre der Abstand zwischen den beiden Grenzen.', begriff('abmass')],
  Höchstmass: ['Gesucht ist ein <b>Mass</b>, keine Differenz. Es ist die Oberkante des Felds: Höchstmass. Das obere Abmass ist nur der Abstand von der Nulllinie bis dorthin.', begriff('hoch')],
  Toleranzfeld: ['Das Rechteck im Schema reicht vom unteren bis zum oberen Abmass. Jedes Mass darin ist erlaubt. Es heisst Toleranzfeld.', begriff('feld')],
  Einheitsbohrung: ['Die Bohrung bleibt immer H. Sie ist die «Einheit». Nur die Wellen wechseln. Das ist die Einheitsbohrung.', () => B.passungssysteme(['bohrung'], true)],
  Masstoleranz: ['Höchstmass minus Mindestmass ist die Höhe des Felds. Es geht um <b>ein</b> Teil. Das ist die Masstoleranz. Spiel gibt es erst bei zwei Teilen.', begriff('tol')],
};

// Fügen: Beispielwerte ⌀25 (Bereich 18–30 mm, Tabellenbuch S. 108–109)
const FUEG: Record<string, [string, string, Paar, string, Paar]> = {
  'H8/e8': ['e liegt weit vor h im Alphabet. Das Feld liegt tief unter der Nulllinie. Viel Spiel, also sehr leicht von Hand.', 'H8', H8, 'e8', [-73, -40]],
  'H8/h9': ['h hängt direkt an der Nulllinie. Das kleinste Spiel ist 0. Es klemmt nie, hat aber kaum Luft. Also mit Handkraft.', 'H8', H8, 'h9', [-52, 0]],
  'H7/n6': ['n liegt nach h, also über der Nulllinie. Das Feld überdeckt H7 noch wenig. Es gibt eher Übermass. Also mit geringer Presskraft.', 'H7', H7, 'n6', [15, 28]],
  'H7/s6': ['s liegt weit nach h. Das Feld liegt ganz über H7. Das Übermass ist gross. Also mit grosser Presskraft.', 'H7', H7, 's6', [35, 48]],
};

const AUSS: [string, string, Bild][] = [
  ['so genau wie möglich', 'Eine enge Toleranz braucht genaue Maschinen und viel Prüfzeit. Das kostet. Darum: so genau wie <b>nötig</b>.', () => B.tabelle('Toleranz und Kosten', [['Toleranz', 'Fertigung', 'Kosten'], ['eng', 'schleifen, viel prüfen', 'hoch'], ['weit', 'drehen, wenig prüfen', 'tief']], [120, 240, 120], 1)],
  ['Über 18 bis 30', '«Bis 30» schliesst 30 ein. «Über 18» schliesst 18 aus. ⌀18 gehört also noch zur Zeile darüber.', () => B.tabelle('Nennmassbereiche', [['Bereich (mm)', 'gilt für'], ['über 10 bis 18', '… 17, 18'], ['über 18 bis 30', '19 … 29, 30']], [200, 200], 2)],
  ['Je kleiner die Zahl', 'Die Zahl ist der Toleranzgrad. Bei ⌀25 hat H7 nur 21 µm, H8 aber 33 µm. Kleine Zahl, kleines Feld.', () => plan({ N: 'z. B. ⌀25', felder: [{ n: 'H7', lo: 0, hi: 21, art: 'B', o: '21 µm', u: '' }, { n: 'H8', lo: 0, hi: 33, art: 'B', o: '33 µm', u: '' }] })],
  ['nur für runde Teile', 'Auch eine Nut und eine Leiste passen zusammen. Die Nut zählt als «Bohrung», die Leiste als «Welle».', () => reiter(25)],
  ['Bei der Einheitsbohrung', 'Das Feld H steht auf der Nulllinie. Seine Unterkante ist genau das Nennmass. Kleiner kann eine gute Bohrung nicht sein.', einzel({ N: 25, n: 'H7', welle: false, ab: [0, 21] }, 3)],
  ['Eine h-Welle', 'Das Feld h hängt unter der Nulllinie. Seine Oberkante ist genau das Nennmass. Eine h-Welle ist also nie <b>grösser</b>, aber oft kleiner.', einzel({ N: 25, n: 'h6', welle: true, ab: [-13, 0] }, 3)],
  ['Vor dem Abmass 0', 'Null ist weder positiv noch negativ. Man schreibt nur 0, ohne Vorzeichen.', () => B.bohrungWelle(null, { n: '25', o: '0', u: '−0,013' }, 'Abmass 0 ohne Vorzeichen')],
  ['Die Angabe zur Allgemeintoleranz', 'Kein Mass darf ohne Toleranz bleiben. Die Angabe im Schriftfeld gilt für alle Masse, bei denen nichts dabei steht.', () => B.tabelle('Ausschnitt Schriftfeld', [['Angabe', 'Eintrag'], ['Allgemeintoleranzen', 'ISO 2768-mK'], ['Massstab', '1:1']], [240, 200], 1)],
];

/** Leiste mit dem Mass 50 und zwei Abmassen übereinander. */
const leiste = (o: string, u: string): Bild => () => {
  const s = blatt(220, 'Leiste mit Breitenmass und Abmassen'), D = `url(#${s.getAttribute('data-mid')}D)`;
  s.append(el('rect', { x: 170, y: 110, width: 300, height: 90, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.6 }));
  for (const x of [170, 470]) s.append(el('line', { x1: x, y1: 107, x2: x, y2: 60, stroke: C.INK, 'stroke-width': 1.1 }));
  s.append(el('line', { x1: 170, y1: 67, x2: 470, y2: 67, stroke: C.INK, 'stroke-width': 1.1, 'marker-start': D, 'marker-end': D }));
  txt(s, 316, 56, '50', { 'font-size': 26, 'text-anchor': 'end', fill: C.L });
  txt(s, 320, 40, o, { 'font-size': 20, fill: C.L }); txt(s, 320, 60, u, { 'font-size': 20, fill: C.L });
  return s;
};

export const KLAUSUR_SCHRITTE: SchrittMap = {
  pak1: (p: { n: number[]; o: number; T: number; u: number; T2: number; h: number }) => {
    const t: Bild = () => auf('pak1').draw!(p), a = p.o - p.T, b = p.u + p.T2, sa = z0(a, 2), sb = z0(b, 2);
    const fe = (N: number, n: string, lo: number, hi: number, o: string, u: string, T: number): Bild => () => plan({ N: `N = ${N}`, ein: 'mm', felder: [{ n, lo, hi, art: 'W', o, u }], T: `T = ${fmt(T)}` });
    const t1 = tausche(t, ['?', vz(a, 2)]);
    return E([
      [gegGes(`a) oberes Abmass ${l(vz(p.o, 2))}, Toleranz ${m(fmt(p.T))}. b) unteres Abmass ${l(vz(p.u, 2))}, Toleranz ${m(fmt(p.T2))}. Alles in mm`, 'die fehlenden Abmasse und der Eintrag zu c)'), t],
      ['Zeichne das Feld. Die Toleranz ist seine Höhe. Kennst du eine Kante und die Höhe, findest du die andere Kante.', fe(p.n[0], 'a)', a, p.o, `oben ${vz(p.o, 2)}`, 'unten ?', p.T)],
      [`a) Von der Oberkante gehst du um die Toleranz nach <b>unten</b>, also minus: ${eq(`${z0(p.o, 2)} − ${fmt(p.T)} = ${l(`${sa} mm`)}`)}`, mitZeilen(fe(p.n[0], 'a)', a, p.o, `oben ${vz(p.o, 2)}`, `unten ${vz(a, 2)}`, p.T), [`${z0(p.o, 2)} − ${fmt(p.T)} = ${sa} mm`], { resultat: true })],
      [`b) Von der Unterkante gehst du um die Toleranz nach <b>oben</b>, also plus: ${eq(`${z0(p.u, 2)} + ${fmt(p.T2)} = ${l(`${sb} mm`)}`)}`, mitZeilen(fe(p.n[1], 'b)', p.u, b, `oben ${vz(b, 2)}`, `unten ${vz(p.u, 2)}`, p.T2), [`${z0(p.u, 2)} + ${fmt(p.T2)} = ${sb} mm`], { resultat: true })],
      [`c) Abmass = Grenzmass − Nennmass. ${eq(`${fmt(50 - p.h)} − 50 = ${l(vz(-p.h, 1))}`)} und ${eq(`${fmt(50 - p.h - 0.1)} − 50 = ${l(vz(-p.h - 0.1, 1))}`)} Beide liegen unter der Nulllinie.`, fe(50, 'Leiste', -p.h - 0.1, -p.h, `oben ${vz(-p.h, 1)}`, `unten ${vz(-p.h - 0.1, 1)}`, 0.1)],
      [`${vz(-p.h, 1)} ist grösser als ${vz(-p.h - 0.1, 1)}, denn es liegt höher. Es steht oben. Eintrag: ${l(`50 ${vz(-p.h, 1)} / ${vz(-p.h - 0.1, 1)}`)}.`, leiste(vz(-p.h, 1), vz(-p.h - 0.1, 1))],
      [`Kontrolle: oben minus unten muss die Toleranz geben. a) ${minus(p.o, a, 2)} = ${fmt(p.T)}. b) ${minus(b, p.u, 2)} = ${fmt(p.T2)}. Beides stimmt.`, tausche(t1, ['?', vz(b, 2)])],
    ]);
  },

  pak2: (p: { m: { i: number; u: string; ist: number }[] }) => {
    const t: Bild = () => auf('pak2').draw!(p), br = [60, 210, 140, 140], zl = auf('pak2').loesung(p), fr = fragen('pak2', p);
    const teil = p.m.map((x, j) => {
      const [, , N, k] = zl[j].match(/^.\) (⌀?)(\d+) ([A-Za-z]\d)/)!, n = Number(N), ab = tb(n, k), welle = k[0] === k[0].toLowerCase();
      return { n, k, ab, welle, ist: x.ist, u: x.u, name: fr[j].k.slice(3) };
    });
    return E([
      ['Gehe bei jedem Teil gleich vor: Abmasse nachschlagen, Grenzmasse rechnen, Istmass vergleichen. Erst dann urteilen.', t],
      ['Ist ein Mass ausserhalb, frage: Ist noch Material da? Aussenmass zu gross oder Bohrung zu klein: Nacharbeit. Im anderen Fall: Ausschuss. Die Grenze selbst ist noch gut.', zelle(t, br, [1])],
      ...teil.map((x, j): [string, Bild] => {
        const lo = fx(x.n + x.ab[0] / 1000), hi = fx(x.n + x.ab[1] / 1000), d = Math.round((x.ist - x.n) * 1000);
        const g = x.u === 'in Ordnung' ? (d === x.ab[0] || d === x.ab[1] ? 'Es liegt genau auf der Grenze. Das ist noch in Ordnung.' : 'Es liegt dazwischen: in Ordnung.')
          : x.u === 'Nacharbeit' ? (x.welle ? 'Zu gross, aber man kann noch etwas abnehmen: Nacharbeit.' : 'Zu klein, aber man kann noch aufbohren oder reiben: Nacharbeit.')
            : (x.welle ? 'Zu klein. Material fehlt: Ausschuss.' : 'Die Bohrung ist zu gross. Material fehlt: Ausschuss.');
        return [`${'abcd'[j]}) ${x.name}, ${x.k}: ${vz(x.ab[1])}/${vz(x.ab[0])} µm. Erlaubt sind ${l(lo)} bis ${l(hi)} mm. Istmass ${f(fx(x.ist))}. ${g}`,
          mitZeilen(einzel({ N: x.n, n: x.k, welle: x.welle, ab: x.ab }, 3, [{ v: d, t: `Istmass ${fx(x.ist)}` }]), [`${lo} … ${hi}: ${x.u}`], { resultat: true })];
      }),
      [`Prüfe die Urteile nochmals: ${teil.map((x, j) => `${'abcd'[j]}) ${x.u}`).join(', ')}. Grossbuchstabe = Bohrung, Kleinbuchstabe = Aussenmass. Das entscheidet über Nacharbeit oder Ausschuss.`, zelle(t, br, [1, 2], [2, 2], [3, 2], [4, 2])],
    ]);
  },

  pak3: (p: { b: number; T: number; s: number; f: number }) => {
    const b: Bild = () => schieberFuehrung(p.b), G = `${fmt(p.b - p.T, 1)} bis ${fmt(p.b + p.T, 1)} mm`, d = fmt(p.s - p.f, 2);
    const feld = (n: number): Bild => () => plan({ N: `N = ${p.b}`, ein: 'mm', felder: [{ n: 'Klasse m', lo: -p.T, hi: p.T, art: 'W', o: `Höchstmass ${fmt(p.b + p.T, 1)}`, u: `Mindestmass ${fmt(p.b - p.T, 1)}` }], ist: [{ v: p.s - p.b, t: `Schieber ${fmt(p.s, 2)}` }, { v: p.f - p.b, t: `Führung ${fmt(p.f, 2)}`, farbe: C.R }].slice(0, n) });
    const mitIst: Bild = dazu(b, (s) => { const t = Array.from(s.querySelectorAll('text')).filter((e) => e.textContent === String(p.b)); t[0].textContent = fmt(p.s, 2); t[1].textContent = fmt(p.f, 2); for (const e of t) e.setAttribute('fill', C.F); });
    return E([
      [gegGes(`Nennmass ${l(`${p.b} mm`)} mit ISO 2768-m, Schieber ${l(`${fmt(p.s, 2)} mm`)}, Führung ${l(`${fmt(p.f, 2)} mm`)}`, 'falsches Teil, Unterschied der Breiten, richtige Lösung'), b],
      [`Prüfe jedes Teil <b>einzeln</b> gegen seine Zeichnung. Die Allgemeintoleranz m für ${p.b} mm ist ±${fmt(p.T, 1)} mm. Erlaubt sind ${G}.`, feld(0)],
      ['a) Beide Istmasse liegen im erlaubten Feld. Die Werkstatt hat richtig gearbeitet. Keines von beiden Teilen ist falsch. Ungenügend ist die Zeichnung.', feld(2)],
      [`b) Jetzt vergleichst du die Teile <b>miteinander</b>: ${eq(`${fmt(p.s, 2)} − ${fmt(p.f, 2)} = ${f(`${d} mm`)}`)} So viel ist der Schieber breiter als die Führung. Er geht nicht hinein.`, mitZeilen(mitIst, [`${fmt(p.s, 2)} − ${fmt(p.f, 2)} = ${d} mm`], { resultat: true })],
      [`Warum passiert das? Das Feld ist ${fmt(2 * p.T, 1)} mm hoch. Der Schieber darf oben liegen, die Führung unten. Dann klemmt es, obwohl beide gut sind.`, feld(2)],
      [`c) Nur das Mass ${p.b} ist für die Funktion wichtig. Man toleriert es an beiden Teilen als Passung, zum Beispiel Führung H7 und Schieber g6. Dann bleibt immer Spiel.`, passung({ N: `N = ${p.b}`, bn: 'H7', B: tb(p.b, 'H7'), wn: 'g6', W: tb(p.b, 'g6') })({ g: 2, k: 2 })],
      [`Kontrolle zu b): ${fmt(p.f, 2)} + ${d} = ${fmt(p.s, 2)} mm. Das ist wieder der Schieber. Klasse c hilft nicht: Sie ist gröber als m.`, mitIst],
    ]);
  },

  pak4: (p: unknown) => {
    const fr = fragen('pak4', p);
    return E([
      ['Lies jede Beschreibung mit drei Fragen: Ist es ein <b>Mass</b> oder ein <b>Unterschied</b>? Steht es auf der Zeichnung, oder misst man es? Geht es um ein Teil oder um zwei?', einzel({ N: 20, n: 'Welle', welle: true, ab: [-0.07, -0.02], dez: 2, ein: 'mm' }, 4)],
      ...fr.map((a): [string, Bild] => { const [t, b] = BEGR[richtig(a)]; return [`${a.k}: ${t}`, b]; }),
      [`Zusammengefasst: ${fr.map((a, i) => `${'abc'[i]}) ${richtig(a)}`).join(', ')}. Verwechsle nicht Abmass (Abstand zur Nulllinie) und Toleranz (Höhe des Felds).`, begriff('abmass')],
    ]);
  },

  pak5: (p: { d: number }) => {
    const h = tb(p.d, 'h6'), g = tb(p.d, 'G7'), r = tb(p.d, 'R7'), b: Bild = () => laufrolle(p.d), S = g[1] - h[0], U = h[0] - r[1], N = `N = ${p.d}`;
    const qg = passung({ N, bn: 'G7', B: g, wn: 'h6', W: h }), qr = passung({ N, bn: 'R7', B: r, wn: 'h6', W: h });
    const gelb = (n: 1 | 2): Bild => dazu(b, (s) => { const c = Array.from(s.querySelectorAll('circle')).find((e) => e.getAttribute('cx') === '120' && e.getAttribute('cy') === (n === 1 ? '150' : '330')); c?.setAttribute('fill', '#ffd84d'); });
    return E([
      [gegGes(`Achse ${l(`⌀${p.d} h6`)}, Bohrungen zur Wahl: G7, K7, R7. (1) soll drehen, (2) soll fest sitzen`, 'Klasse für Gabel und Rolle, Höchstspiel, kleinstes Übermass'), b],
      [`Die Achse ist gegeben und überall h6 (${vz(h[1])}/${vz(h[0])} µm). Also ist es eine Einheitswelle. Du passt nur die Bohrungen an.`, einzel({ N: p.d, n: 'h6', welle: true, ab: h }, 1)],
      ['a) An der Stelle (1) dreht sich die Achse in der Gabel. Drehen braucht Spiel. Die Bohrung muss ganz über der Achse liegen.', gelb(1)],
      [`G7 beginnt bei ${vz(g[0])} µm und liegt ganz über h6. Also G7. K7 könnte klemmen, R7 klemmt immer.`, qg({ g: 1, k: 1 })],
      ['b) An der Stelle (2) sitzt die Rolle fest auf der Achse. Fest braucht Übermass. Die Bohrung muss ganz unter der Achse liegen.', gelb(2)],
      [`R7 endet schon bei ${vz(r[1])} µm. Die kleinste Achse hat ${vz(h[0])} µm. Auch sie ist grösser. Also R7.`, qr({ g: 1, k: 1 })],
      [`c) Höchstspiel bei (1): grösste Bohrung − kleinste Achse. ${eq(`${minus(g[1], h[0])} = ${m(`${S} µm`)}`)}`, mitZeilen(qg({ g: 2, k: 1 }), [`ES − ei = ${minus(g[1], h[0])} = ${S} µm`], { resultat: true })],
      [`d) Kleinstes Übermass bei (2): kleinste Achse − grösste Bohrung. ${eq(`${minus(h[0], r[1])} = ${f(`${U} µm`)}`)} Gefragt ist der Betrag, darum hier Achse − Bohrung.`, mitZeilen(qr({ g: 1, k: 1 }), [`ei − ES = ${minus(h[0], r[1])} = ${U} µm`], { resultat: true })],
      [`Kontrolle: Alle drei Felder zusammen. G7 liegt über h6, R7 darunter. Der kleinste Abstand zwischen h6 und R7 ist ${U} µm.`, () => auf('pak5').loesungsbild!(p)],
    ]);
  },

  pak6: (p: { n: number; w: string }) => {
    const h = tb(p.n, 'H7'), w = tb(p.n, p.w), S = h[1] - w[0], K = h[0] - w[1], A = art(S, K), t: Bild = () => auf('pak6').draw!(p);
    const kl = ['f7', 'g6', 'k6', 'n6'], tab: Bild = () => B.tabelle(`Abmasse bei ⌀${p.n} in µm`, [['Klasse', 'oberes', 'unteres'], ...kl.map((k) => { const [u, o] = tb(p.n, k); return [k, vz(o), vz(u)]; })], [140, 140, 140]);
    const q = (n: string) => passung({ N: `N = ${p.n}`, bn: 'H7', B: h, wn: n, W: w });
    return E([
      [gegGes(`Schema mit H7 und einer Welle, Nennmass ${l(`⌀${p.n}`)}`, 'Toleranzklasse der Welle, Passungsart, Höchstspiel'), t],
      [`a) Lies zuerst die zwei Kanten des Wellenfelds ab: ${l(vz(w[1]))} und ${l(vz(w[0]))} µm. ${w[1] < 0 ? 'Es liegt unter der Nulllinie. Das spricht für f oder g.' : 'Es liegt über der Nulllinie. Das spricht für k oder n.'}`, hebe(q('?')(), `es = ${vz(w[1])}`, `ei = ${vz(w[0])}`)],
      [`Such diese beiden Werte in der Zeile für ⌀${p.n}. Sie stehen bei ${l(p.w)}. Prüfe immer beide Werte, nicht nur einen.`, zelle(tab, [140, 140, 140], [kl.indexOf(p.w) + 1])],
      [`b) ${A === 'Spielpassung' ? 'Das Wellenfeld liegt ganz unter H7. Die Welle ist immer kleiner als die Bohrung: Spielpassung.' : 'Das Wellenfeld überdeckt H7 in der Höhe. Es gibt Spiel oder Übermass: Übergangspassung.'}`, q(p.w)({ g: 1, k: 1 })],
      [`c) Höchstspiel: oberste Kante der Bohrung bis unterste Kante der Welle. ${eq(`${minus(h[1], w[0])} = ${m(`${S} µm`)}`)}`, mitZeilen(q(p.w)({ g: 2 }), [`ES − ei = ${minus(h[1], w[0])} = ${S} µm`], { resultat: true })],
      [`Kontrolle: Der andere Grenzfall ist EI − es = ${wert(K)}. ${S} − ${K < 0 ? `(${z0(K)})` : K} = ${S - K} µm. Das ist die Summe der Toleranzen ${h[1]} + ${w[1] - w[0]}.`, q(p.w)({ g: 2, k: 2 })],
    ]);
  },

  pak7: (p: { n: number; p: string }) => {
    const [bn, wn] = p.p.split('/'), b = tb(p.n, bn), w = tb(p.n, wn), G = b[1] - w[0], K = b[0] - w[1], A = art(G, K), q = passung({ N: `N = ${p.n}`, bn, B: b, wn, W: w });
    return E([
      [gegGes(`Passung ${l(`⌀${p.n} ${p.p}`)}, Abmasse aus dem Tabellenbuch`, 'die zwei Grenzfälle mit Vorzeichen und die Passungsart'), q({ sicht: 0 })],
      [`Schlag zuerst nach. Bohrung ${bn}: ${vz(b[1])}/${vz(b[0])} µm. Der Grossbuchstabe steht immer für die Bohrung.`, q({ sicht: 1 })],
      [`Welle ${wn}: ${vz(w[1])}/${vz(w[0])} µm. h hängt an der Nulllinie. Das ist eine Einheitswelle.`, q()],
      [`a) Grenzfall «am lockersten»: ${eq(`ES − ei = ${minus(b[1], w[0])} = ${wert(G)}`)} ${G >= 0 ? 'Positiv heisst Spiel.' : 'Negativ heisst Übermass.'}`, mitZeilen(q({ g: 2 }), [`ES − ei = ${minus(b[1], w[0])} = ${z0(G)} µm`], { resultat: true })],
      [`b) Grenzfall «am strengsten»: ${eq(`EI − es = ${minus(b[0], w[1])} = ${wert(K)}`)} ${K >= 0 ? 'Auch hier Spiel.' : 'Negativ heisst Übermass.'}`, mitZeilen(q({ g: 2, k: 2 }), [`EI − es = ${minus(b[0], w[1])} = ${z0(K)} µm`], { resultat: true })],
      [`c) Schau auf die zwei Vorzeichen. ${ART_BILD[A]}`, q({ g: 1, k: 1 })],
      [`Kontrolle: ${minus(G, K)} = ${G - K} µm. Toleranzen: ${b[1] - b[0]} + ${w[1] - w[0]} = ${G - K} µm. Gleich, also richtig gerechnet.`, q({ g: 2, k: 2 })],
    ]);
  },

  pak8: (p: unknown) => {
    const fr = fragen('pak8', p);
    return E([
      ['Bei beiden Passungen ist die Bohrung H. Sie steht auf der Nulllinie. Entscheidend ist also nur der <b>Buchstabe der Welle</b>.', dazu(bsp('H7', H7, '?', [-30, 48])({ sicht: 1 }), (s) => txt(s, 400, 262, 'Welle: über oder unter der Linie?', { 'font-size': 20, 'text-anchor': 'middle', fill: C.L }))],
      ['Merke die Reihenfolge im Alphabet: Vor h gibt es viel Spiel. Bei h beginnt das Spiel bei 0. Nach h gibt es immer mehr Übermass. Mehr Übermass braucht mehr Kraft.', () => {
        const s = blatt(150, 'Buchstabe der Welle und Sitz');
        s.append(el('line', { x1: 40, y1: 74, x2: 600, y2: 74, stroke: C.INK, 'stroke-width': 2.4, 'marker-end': `url(#${s.getAttribute('data-mid')}D)` }));
        ([['e', 80, C.M], ['h', 230, C.INK], ['n', 390, C.F], ['s', 550, C.F]] as const).forEach(([t, x, fa]) => { s.append(el('circle', { cx: x, cy: 74, r: 7, fill: fa })); txt(s, x, 52, t, { 'font-size': 30, 'text-anchor': 'middle', 'font-weight': 700, fill: fa }); });
        ([['viel Spiel', 80], ['Spiel ab 0', 230], ['wenig Übermass', 390], ['viel Übermass', 550]] as const).forEach(([t, x]) => txt(s, x, 112, t, { 'font-size': 19, 'text-anchor': 'middle' }));
        return s;
      }],
      ...fr.map((a, i): [string, Bild] => { const k = Object.keys(FUEG).find((x) => a.k.includes(x))!, [t, bn, B0, wn, W] = FUEG[k]; return [`${'ab'[i]}) ${k}: ${t}`, bsp(bn, B0, wn, W)({ g: 1, k: 1 })]; }),
      [`Ergebnis: ${fr.map((a, i) => `${'ab'[i]}) ${richtig(a)}`).join(', ')}. Vergleiche die beiden Wellenfelder: Je höher das Feld liegt, desto mehr Kraft braucht das Verschieben.`, () => {
        const ks = fr.map((a) => FUEG[Object.keys(FUEG).find((x) => a.k.includes(x))!]);
        return plan({ N: 'z. B. ⌀25', felder: ks.map((x) => ({ n: x[3], lo: x[4][0], hi: x[4][1], art: 'W' as const })) });
      }],
    ]);
  },

  pak9: (p: { b: number }) => {
    const h = tb(p.b, 'H7'), w = tb(p.b, 'h6'), S = h[1] - w[0], b: Bild = () => reiter(p.b), q = passung({ N: `N = ${p.b}`, bn: 'H7', B: h, wn: 'h6', W: w });
    const f7 = passung({ N: `N = ${p.b}`, bn: 'H7', B: h, wn: 'f7', W: tb(p.b, 'f7') }), Go = fx(p.b + h[1] / 1000), Gu = fx(p.b + w[0] / 1000);
    return E([
      [gegGes(`Leiste und Nut mit ${l(`${p.b} mm`)} Breite, von Hand verschiebbar, möglichst wenig Spiel`, 'Passung und Höchstspiel'), b],
      ['Das Teil ist nicht rund. Die Regeln bleiben gleich: Die Nut im Reiter ist das Innenmass («Bohrung»). Die Leiste ist das Aussenmass («Welle»).', hebe(b, 'Reiter', 'Leiste')],
      ['Lies die Bedingungen einzeln. «Von Hand verschiebbar» heisst: kein Übermass. Damit fallen n6 und r6 weg. f7 geht, hat aber viel Spiel.', f7({ g: 2, k: 2 })],
      ['a) «Möglichst wenig Spiel» heisst: Das kleinste Spiel soll 0 sein. Beide Felder berühren sich an der Nulllinie. Das ist H7/h6.', q()],
      [`b) Schlag nach: H7 = ${vz(h[1])}/0 µm, h6 = 0/${vz(w[0])} µm. ${eq(`ES − ei = ${minus(h[1], w[0])} = ${m(`${S} µm`)}`)}`, mitZeilen(q({ g: 2 }), [`ES − ei = ${minus(h[1], w[0])} = ${S} µm`], { resultat: true })],
      [`Kontrolle mit Massen: grösste Nut ${Go} − kleinste Leiste ${Gu} = ${fx(S / 1000)} mm = ${S} µm. Bei f7 wären es ${h[1] - tb(p.b, 'f7')[0]} µm, also deutlich mehr.`, q({ g: 2 })],
    ]);
  },

  pak10: (p: unknown) => {
    const fr = fragen('pak10', p);
    return E([
      ['Lies jede Aussage Wort für Wort. Achte auf «nur», «nie», «immer» und auf grosse oder kleine Buchstaben. Zeichne dir H und h an die Nulllinie.', bsp('H7', H7, 'h6', [-13, 0])()],
      ...fr.map((a, i): [string, Bild] => {
        const x = AUSS.find((y) => a.k.includes(y[0]))!;
        return [`${a.k} <b>${richtig(a) === 'richtig' ? 'Richtig' : 'Falsch'}.</b> ${x[1]}`, x[2]];
      }),
      [`Ergebnis: ${fr.map((a, i) => `${'abc'[i]}) ${richtig(a)}`).join(', ')}. Merke dazu: H steht auf der Nulllinie, h hängt darunter. Beide berühren das Nennmass.`, hebe(bsp('H7', H7, 'h6', [-13, 0])(), 'EI = 0', 'es = 0')],
    ]);
  },
};
