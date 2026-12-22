// Karte «Wendeschneidplatten und Klemmhalter» im Kapitel «Drehen» (22.12.2026), Aufgaben dr50–dr63.
// Quellen: Tabellenbuch Metall S. 314, 316, 322–325; Fachkunde Metall S. 137–139, 157–161, 169. Codetabellen in platten-daten.ts.
// Nicht doppelt: Rautiefe (dr21–dr24), Schneidstoff wählen und P/M/K (dr29–dr31), Geometrie und Verschleiss (dr33).
import { task, type Ask, type Begriff, type Fehler, type NumAsk, type Task, type Wissen } from '../../../core/types';
import { eq, l, r } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { tolVon } from '../../../core/pruefen';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './platten-bilder';
import {
  AUSFUEHRUNG, FORMEN, FREI, GRUPPEN, KANTE, KAPPA_LAENGS, KOEPFE, LAENGE, LUFT, PLATTEN, RICHTUNG, SCHAFT, SPANN, TOLERANZ,
  eckenradius, eingriff, epsMax, form, halterName, kappaN, lMin, plattenName, plattenNoetig, proEcke, rMin, schneidenecken, seiten, typText, zwei,
  type FormB, type FreiB, type Gruppe, type Halter, type Platte, type SpannB, type TypB,
} from './platten-daten';

const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const num = (k: string, unit: string, val: number, d?: number): NumAsk => ({ k, unit, v: val, ...(d !== undefined ? { d } : {}) });
const genau = (k: string, unit: string, val: number, d = 0): NumAsk => ({ k, unit, v: val, exakt: true, d });
const fehl = (asks: Ask[], liste: Fehler[]): Fehler[] => {
  const raus: Fehler[] = [];
  for (const fe of liste) {
    const a = asks[fe.ask] as NumAsk;
    if (!Number.isFinite(fe.v) || fe.v < 0 || Math.abs(fe.v - a.v) <= Math.abs(a.v) * Math.max(tolVon(a), 1e-6) * 1.5) continue;
    if (raus.some((x) => x.ask === fe.ask && Math.abs(x.v - fe.v) <= Math.abs(fe.v) * 0.02)) continue;
    raus.push(fe);
  }
  return raus;
};
const mm = (x: number, d = 1) => `${fmt(x, d)} mm`;
const chf = (x: number) => x.toFixed(2).replace('.', ',');
const code = (t: string) => `<b>${t}</b>`;
const tabelle = (kopf: string[], z: string[][]) => `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${z.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

/** Nah verwandte Formen für falsche Antworten. */
const NAH: Record<FormB, FormB[]> = {
  C: ['W', 'E', 'M'], W: ['C', 'T', 'H'], D: ['K', 'V', 'E'], V: ['D', 'K', 'E'], E: ['C', 'M', 'D'], M: ['C', 'S', 'E'], S: ['L', 'M', 'C'], T: ['W', 'P', 'D'],
  H: ['O', 'P', 'W'], O: ['H', 'P', 'R'], P: ['H', 'O', 'T'], R: ['O', 'H', 'S'], L: ['S', 'A', 'B'], A: ['B', 'L', 'K'], B: ['A', 'L', 'K'], K: ['D', 'A', 'B'],
};
const warumForm = (f: FormB) => `${f} ist ${form(f).gruppe === 'regel' ? 'die Form' : 'die Platte'} «${form(f).name}».`;
const freiText = (b: FreiB) => `${b} (${FREI[b]}°)`;

// ---------- dr53: eine Stelle ist falsch ----------
type Stelle = 'form' | 'frei' | 'typ' | 'l' | 'r';
const STELLE: Record<Stelle, { nr: number; name: string }> = {
  form: { nr: 1, name: 'Plattengeometrie' }, frei: { nr: 2, name: 'Normal-Freiwinkel' }, typ: { nr: 4, name: 'Befestigung/Spanbrecher' }, l: { nr: 5, name: 'Plattengrösse' }, r: { nr: 7, name: 'Schneidenecke' },
};
const ANDERS = {
  form: { C: 'W', W: 'C', D: 'V', V: 'D', T: 'S', S: 'T' } as Record<string, string>,
  frei: { N: 'P', C: 'N', B: 'C' } as Record<string, string>,
  typ: { G: 'M', M: 'G', T: 'G', A: 'G', N: 'A' } as Record<string, string>,
};
const falschWert = (p: Platte, st: Stelle): string => (st === 'l' ? zwei(p.l === 12 ? 16 : 12) : st === 'r' ? zwei(p.r === 4 || p.r === 12 ? 8 : 4) : ANDERS[st][p[st] as string]);
const richtigWert = (p: Platte, st: Stelle): string => (st === 'l' || st === 'r' ? zwei(p[st]) : String(p[st]));
const mitWert = (p: Platte, st: Stelle, w: string) => {
  const q: Record<string, string> = { form: p.form, frei: p.frei, tol: p.tol, typ: p.typ, l: zwei(p.l), s: zwei(p.s), r: zwei(p.r), [st]: w };
  return `${q.form}${q.frei}${q.tol}${q.typ} ${q.l}${q.s}${q.r}`;
};

// ---------- dr58 ----------
const STABIL: FormB[] = ['C', 'T', 'D', 'V']; // von stabil zu spitz
const bestePlatte = (e: number): FormB | undefined => STABIL.find((f) => form(f).eps! <= e);

// ---------- Halter ----------
const zufallHalter = (): Halter & { k: number } => {
  const k = rng(0, KOEPFE.length - 1, 1), K = KOEPFE[k], s = pick(SCHAFT.filter((x) => x.h >= 20 || K.l <= 12));
  return { k, spann: K.spann, form: K.form, kap: K.kap, frei: K.frei, l: K.l, aus: pick(['R', 'L'] as const), ...s };
};
const plattePassend = (k: number): Platte => { const K = KOEPFE[k]; return { form: K.form, frei: K.frei, l: K.l, ...K.platte }; };

const KASTENTITEL = 'Bezeichnung der Wendeschneidplatte';

export const PLATTEN_AUFGABEN: Task[] = [
  task({
    id: 'dr50', karte: 'platten', stufe: 1, familie: 'bild', src: TB('316'),
    title: 'Plattenform und Kennbuchstabe',
    gen: () => ({ f: pick(Object.keys(FORMEN) as FormB[]), o: mische(4), g: mische(3) }),
    draw: (p) => B.plattenform(p.f),
    text: () => 'Du siehst eine Wendeschneidplatte von oben (Blick auf die Spanfläche). a) Welcher Kennbuchstabe steht dafür an der ersten Stelle der Bezeichnung? b) Zu welcher Gruppe gehört die Form?',
    asks: (p) => [
      wahl('a) Kennbuchstabe', p.o, p.f, NAH[p.f].map((x) => [x, warumForm(x)] as [string, string])),
      wahl('b) Gruppe', p.g, GRUPPEN[form(p.f).gruppe], (Object.keys(GRUPPEN) as Gruppe[]).filter((g) => g !== form(p.f).gruppe).map((g) => [GRUPPEN[g], 'Vergleiche alle Seitenlängen und alle Eckenwinkel im Bild.'] as [string, string])),
    ],
    tipps: () => ['Sind alle Seiten gleich lang? Sind alle Ecken gleich?', 'Regelmässige Formen: H Sechseck, O Achteck, P Fünfeck, R rund, S Quadrat, T Dreieck.', 'Mit Eckenwinkel: C und W 80°, D 55°, E 75°, M 86°, V 35°. Länglich: L Rechteck, A 85°, B 82°, K 55°.'],
    loesung: (p) => [`a) ${r(p.f)}: ${form(p.f).name}.`, `b) ${GRUPPEN[form(p.f).gruppe]}${p.f === 'R' ? ' (die runde Platte R steht im Tabellenbuch in derselben Zeile)' : ''}.`, 'Merkhilfe: S = square, T = triangle, R = round. Beim Drehen am häufigsten: C, W, D, V, T, S, R.'],
  }),

  task({
    id: 'dr51', karte: 'platten', stufe: 2, familie: 'kette', src: `${FK('161')}, Bild 1; ${TB('316')}`,
    title: 'Bezeichnung einer Wendeschneidplatte lesen',
    gen: erst({ i: 0, kante: 'E' as keyof typeof KANTE, sorte: 'P20', o: [2, 0, 3, 1], q: [1, 0, 3, 2] }, () => ({ i: rng(1, PLATTEN.length - 1, 1), kante: pick(['E', 'F', 'T'] as const), sorte: pick(['P10', 'P20', 'P30', 'K20', 'M20']), o: mische(4), q: mische(4) })),
    draw: (p) => { const x = PLATTEN[p.i]; return B.kaesten(KASTENTITEL, [x.form, x.frei, x.tol, x.typ, zwei(x.l), zwei(x.s), zwei(x.r), p.kante, 'N', p.sorte]); },
    text: (p) => `Auf der Schachtel steht: Schneidplatte ${code(`${plattenName(PLATTEN[p.i])} ${p.kante}N – ${p.sorte}`)}. Schlage im Tabellenbuch nach. a) Eckenwinkel ε, b) Normal-Freiwinkel α_n, c) Schneidenlänge l, d) Eckenradius r_ε, e) zulässige Abweichung ± der Plattendicke s, f) Was sagt Stelle 4?`,
    asks: (p) => {
      const x = PLATTEN[p.i], falsch = ({ G: ['M', 'F', 'A'], M: ['G', 'R', 'A'], A: ['G', 'N', 'M'], N: ['A', 'R', 'F'], T: ['U', 'R', 'W'] } as Record<string, TypB[]>)[x.typ];
      return [
        genau('a) ε', '°', form(x.form).eps!), wahl('b) α_n', p.q, `${FREI[x.frei]}°`, (['N', 'C', 'P', 'B'] as FreiB[]).filter((b) => b !== x.frei).map((b) => [`${FREI[b]}°`, `${FREI[b]}° hat den Kennbuchstaben ${b}. An Stelle 2 steht ${x.frei}.`] as [string, string])), genau('c) l', 'mm', x.l), genau('d) r_ε', 'mm', eckenradius(x.r), 1),
        genau('e) Abweichung ±', 'mm', TOLERANZ[x.tol].s, 3), wahl('f) Stelle 4', p.o, typText(x.typ), falsch.map((t) => [typText(t), `Das wäre Kennbuchstabe ${t}.`] as [string, string])),
      ];
    },
    fehler: (p) => {
      const x = PLATTEN[p.i];
      return fehl(PLATTEN_AUFGABEN.find((t) => t.id === 'dr51')!.asks(p), [
        { ask: 0, v: 180 - form(x.form).eps!, msg: 'Das ist die stumpfe Ecke. Der Kennbuchstabe meint die spitze Schneidenecke.' },
        { ask: 2, v: x.s, msg: 'Das ist die Plattendicke (Stelle 6). Die Schneidenlänge ist Stelle 5.' },
        { ask: 3, v: x.r, msg: 'Kennzahl mal 0,1 rechnen.' },
        { ask: 3, v: x.r / 100, msg: 'Kennzahl mal 0,1, nicht mal 0,01.' },
        { ask: 4, v: TOLERANZ[x.tol].s === 0.13 ? 0.025 : 0.13, msg: 'Falsche Spalte. Suche die Toleranzklasse (Stelle 3) und dann die Zeile «Plattendicke s».' },
        { ask: 4, v: 2 * TOLERANZ[x.tol].s, msg: 'Das ist die ganze Toleranz. Gefragt ist die Abweichung ±.' },
      ]);
    },
    tipps: () => ['Vier Buchstaben, dann drei Zahlenpaare: Länge, Dicke, Eckenradius.', 'Stelle 1 Form, 2 Freiwinkel, 3 Toleranzklasse, 4 Befestigung und Spanbrecher.', 'Eckenradius: r_ε = Kennzahl · 0,1. N an Stelle 2 heisst 0°.'],
    loesung: (p) => {
      const x = PLATTEN[p.i];
      return [
        `Formel ohne Zahlen: ${eq('r_ε = Kennzahl · Faktor')} (Faktor 0,1 mm)`,
        `a) ${x.form}: ${form(x.form).name}, ${l(`ε = ${form(x.form).eps}°`)}`, `b) ${x.frei}: ${l(`α_n = ${FREI[x.frei]}°`)}, ${FREI[x.frei] ? 'positive' : 'negative'} Grundform`,
        `c) ${zwei(x.l)}: ${l(`l = ${x.l} mm`)} (danach ${zwei(x.s)} = Kennzahl der Plattendicke s)`, `d) ${zwei(x.r)}: ${eq(`r_ε = ${x.r} · 0,1 mm = ${fmt(eckenradius(x.r))} mm`)}`,
        `e) ${x.tol}: Plattendicke s ± ${fmt(TOLERANZ[x.tol].s, 3)} mm`, `f) ${x.typ}: ${typText(x.typ)}`,
        `Rest: ${p.kante} = Schneide ${KANTE[p.kante]}, N = ${RICHTUNG.N}, ${p.sorte} = Schneidstoff.`,
      ];
    },
    loesungsbild: (p) => { const x = PLATTEN[p.i]; return B.platteMasse({ form: x.form, frei: x.frei, typ: x.typ, l: `${x.l}`, r: fmt(eckenradius(x.r)) }); },
  }),

  task({
    id: 'dr52', karte: 'platten', stufe: 2, familie: 'umgekehrt', src: TB('316'),
    title: 'Vom Bild zur Bezeichnung',
    gen: () => ({ i: rng(0, PLATTEN.length - 1, 1), o: mische(4) }),
    draw: (p) => { const x = PLATTEN[p.i]; return B.platteMasse({ form: x.form, frei: x.frei, typ: x.typ, l: `${x.l}`, r: fmt(eckenradius(x.r)) }); },
    text: (p) => { const x = PLATTEN[p.i]; return `Eine Platte ohne Schachtel liegt in der Werkzeugausgabe. Du hast sie gemessen (Bild, Masse in mm). Toleranzklasse ${code(x.tol)}, Kennzahl der Dicke ${code(zwei(x.s))}. Welche Bezeichnung passt?`; },
    asks: (p) => {
      const x = PLATTEN[p.i], wf = ANDERS.frei[x.frei], wt = ANDERS.typ[x.typ];
      return [wahl('Bezeichnung', p.o, plattenName(x), [
        [mitWert(x, 'frei', wf), `Stelle 2: ${wf} wäre ein Freiwinkel von ${FREI[wf as FreiB]}°. Im Bild sind es ${FREI[x.frei]}°.`],
        [mitWert(x, 'typ', wt), `Stelle 4: ${wt} heisst ${typText(wt as TypB)}. Schau den Schnitt nochmals an.`],
        [mitWert(x, 'r', falschWert(x, 'r')), `Stelle 7: Kennzahl ${falschWert(x, 'r')} wäre r_ε = ${fmt(eckenradius(Number(falschWert(x, 'r'))))} mm.`],
      ])];
    },
    tipps: () => ['Gehe Stelle für Stelle: Form, Freiwinkel, Toleranzklasse, Befestigung und Spanbrecher.', 'Im Schnitt zählen: Ist eine Bohrung da? Sind Spanleitstufen oben, unten oder beidseitig?', 'Eckenradius in Kennzahl: r_ε durch 0,1 teilen und zweistellig schreiben.'],
    loesung: (p) => {
      const x = PLATTEN[p.i];
      return [`1 Form: ε = ${form(x.form).eps}°, ${form(x.form).name} → ${x.form}`, `2 Freiwinkel ${FREI[x.frei]}° → ${x.frei}`, `3 Toleranzklasse → ${x.tol}`, `4 ${typText(x.typ)} → ${x.typ}`,
        `5 bis 7: l = ${x.l} mm → ${zwei(x.l)}, Dicke → ${zwei(x.s)}, r_ε = ${fmt(eckenradius(x.r))} mm : 0,1 mm → ${zwei(x.r)}`, `Bezeichnung: ${r(plattenName(x))}`];
    },
    loesungsbild: (p) => { const x = PLATTEN[p.i]; return B.kaesten(KASTENTITEL, [x.form, x.frei, x.tol, x.typ, zwei(x.l), zwei(x.s), zwei(x.r)]); },
  }),

  task({
    id: 'dr53', karte: 'platten', stufe: 2, familie: 'fehler', src: TB('316'),
    title: 'Falsche Bestellung: eine Stelle stimmt nicht',
    gen: () => ({ i: rng(0, PLATTEN.length - 1, 1), st: pick(['form', 'frei', 'typ', 'l', 'r'] as Stelle[]), o: mische(4), q: mische(4), n: mische(4) }),
    text: (p) => {
      const x = PLATTEN[p.i];
      return `Bestellt werden soll diese Platte:${tabelle(['Merkmal', 'verlangt'], [
        ['Form', form(x.form).name], ['Normal-Freiwinkel', `${FREI[x.frei]}°`], ['Toleranzklasse', x.tol], ['Bohrung, Spanleitstufen', typText(x.typ)], ['Schneidenlänge l', `${x.l} mm`], ['Dicke (Kennzahl)', zwei(x.s)], ['Eckenradius r_ε', `${fmt(eckenradius(x.r))} mm`],
      ])}Im Bestellzettel steht: ${code(mitWert(x, p.st, falschWert(x, p.st)))}. Genau ein Kennzeichen ist falsch. a) Welches? b) Was muss dort stehen?`;
    },
    asks: (p) => {
      const x = PLATTEN[p.i], st = p.st, name = (s: Stelle) => `Kennzeichen ${STELLE[s].nr}: ${STELLE[s].name}`;
      const andere = p.n.map((i) => (['form', 'frei', 'typ', 'l', 'r'] as Stelle[]).filter((s) => s !== st)[i]).slice(0, 3);
      const R = richtigWert(x, st), W = falschWert(x, st);
      const pool: Record<Stelle, string[]> = { form: ['C', 'D', 'V', 'W', 'T', 'S'], frei: ['N', 'C', 'P', 'B'], typ: ['G', 'M', 'A', 'N', 'T'], l: ['06', '09', '12', '16'], r: ['02', '04', '08', '12', '16'] };
      const falsch = [W, ...pool[st].filter((t) => t !== R && t !== W)].slice(0, 3);
      const sagt = (t: string) => (st === 'form' ? warumForm(t as FormB) : st === 'frei' ? `${t} bedeutet ${FREI[t as FreiB]}°.` : st === 'typ' ? `${t}: ${typText(t as TypB)}.` : st === 'l' ? `${t} bedeutet l = ${Number(t)} mm.` : `${t} · 0,1 = ${fmt(Number(t) / 10)} mm.`);
      return [
        wahl('a) falsch ist', p.o, name(st), andere.map((s) => [name(s), `Dieses Kennzeichen stimmt: ${sagtRichtig(x, s)}`] as [string, string])),
        wahl('b) richtig', p.q, R, falsch.map((t) => [t, t === W ? `Das steht schon da und ist falsch. ${sagt(t)}` : sagt(t)] as [string, string])),
      ];
    },
    tipps: () => ['Übersetze die Bezeichnung Stelle für Stelle und vergleiche mit der Tabelle.', 'Reihenfolge: Form, Freiwinkel, Toleranzklasse, Befestigung/Spanbrecher, l, s, r_ε.', 'Beim Eckenradius gilt: Kennzahl · 0,1 = r_ε in mm.'],
    loesung: (p) => {
      const x = PLATTEN[p.i], W = falschWert(x, p.st);
      return [`Bestellt: ${mitWert(x, p.st, W)}`, `Kennzeichen ${STELLE[p.st].nr} (${STELLE[p.st].name}) ist falsch: ${W} statt ${r(richtigWert(x, p.st))}.`, sagtRichtig(x, p.st), `Richtige Bezeichnung: ${r(plattenName(x))}`];
    },
    loesungsbild: (p) => { const x = PLATTEN[p.i]; return B.kaesten('Richtige Bezeichnung', [x.form, x.frei, x.tol, x.typ, zwei(x.l), zwei(x.s), zwei(x.r)]); },
  }),

  task({
    id: 'dr54', karte: 'platten', stufe: 1, familie: 'bild', src: `${TB('316, 322')}, ${FK('159')}`,
    title: 'Schnitt durch die Platte',
    gen: () => { const typ = pick(['N', 'R', 'F', 'A', 'M', 'G', 'T', 'U'] as TypB[]); return { typ, frei: (['F', 'G', 'U'].includes(typ) ? 'N' : typ === 'T' ? pick(['B', 'C']) : pick(['N', 'N', 'C', 'P'])) as FreiB, o: mische(4), q: mische(3) }; },
    draw: (p) => B.plattenschnitt(p.typ, p.frei),
    text: () => 'Das Bild zeigt eine Wendeschneidplatte im Schnitt. a) Welcher Kennbuchstabe steht dafür an Stelle 4 (Befestigung und Spanbrecher)? b) Welche Grundform ist es, und wie viele Seiten kannst du nutzen?',
    asks: (p) => {
      const nah = ({ N: ['A', 'R', 'F'], R: ['M', 'N', 'F'], F: ['G', 'R', 'N'], A: ['N', 'M', 'G'], M: ['G', 'R', 'A'], G: ['M', 'F', 'U'], T: ['M', 'R', 'U'], U: ['G', 'F', 'T'] } as Record<string, TypB[]>)[p.typ];
      const T3 = ['negativ, zwei Seiten nutzbar', 'negativ, eine Seite nutzbar', 'positiv, eine Seite nutzbar'], ri = FREI[p.frei] ? 2 : seiten(p.frei, p.typ) === 2 ? 0 : 1;
      const w = [
        ri === 2 ? 'Der Freiwinkel ist grösser als 0°. Auf dem Kopf hätte die Schneide keinen Freiwinkel.' : 'Unten fehlen die Spanleitstufen. Sie ist für eine Seite gebaut.',
        ri === 2 ? 'Der Freiwinkel ist grösser als 0°, also positive Grundform.' : 'Oben und unten sieht die Platte gleich aus. Du kannst sie wenden.',
        'α_n = 0° heisst negative Grundform.',
      ];
      return [wahl('a) Stelle 4', p.o, p.typ, nah.map((t) => [t, `${t}: ${typText(t)}.`] as [string, string])), wahl('b) Grundform', p.q, T3[ri], T3.map((t, i) => [t, w[i]] as [string, string]).filter((_, i) => i !== ri))];
    },
    tipps: () => ['Zuerst die Bohrung: keine, gerade (zylindrisch) oder gesenkt?', 'Dann die Mulden an den Schneidkanten: keine, nur oben, oben und unten?', 'Negative Grundform: α_n = 0°, Keilwinkel β = 90°. Positive Grundform: α_n = 3° … 30°.'],
    loesung: (p) => [`a) ${typText(p.typ)} → ${r(p.typ)}`, FREI[p.frei] ? `b) α_n = ${FREI[p.frei]}°: positive Grundform. Nur die obere Seite hat einen Freiwinkel, also eine Seite nutzbar.` : `b) α_n = 0°: negative Grundform. ${seiten(p.frei, p.typ) === 2 ? 'Beide Seiten sind gleich, du kannst die Platte wenden.' : 'Spanleitstufen nur oben: einseitig. Diese Platten nimmt man meistens bei grösserer Schnitttiefe und grösserem Vorschub.'}`, 'Die Mulden heissen Spanleitstufen. Sie brechen den Span.'],
  }),

  task({
    id: 'dr55', karte: 'platten', stufe: 2, familie: 'rechnen', src: `${FK('159')}, eigene Preise`,
    title: 'Was kostet eine Schneidenecke?',
    gen: () => ({ f: pick(['C', 'D', 'W', 'T', 'S'] as FormB[]), typ: pick(['G', 'M', 'G'] as TypB[]), pa: rng(9, 18, 0.6), pb: rng(7, 12, 0.6), sm: rng(15, 45, 5), n: rng(400, 1500, 50) }),
    draw: (p) => B.kaesten('Platte A', [p.f, 'N', 'M', p.typ], [1, 2, 3, 4]),
    text: (p) => `Vergleiche zwei Platten der Form ${code(p.f)} (Preise angenommen):${tabelle(['Platte', 'Stellen 1–4', 'Preis pro Platte'], [['A', `${p.f}NM${p.typ}`, `${chf(p.pa)} CHF`], ['B', `${p.f}CMT`, `${chf(p.pb)} CHF`]])}Mit einer Schneidenecke dreht man ${p.sm} Wellen, dann ist sie verschlissen. Genutzt werden nur die Ecken mit ε = ${form(p.f).eps}°. a) Wie viele Schneidenecken hat A? b) Wie viele hat B? c) Preis pro Schneidenecke bei A, d) bei B. e) Wie viele Platten A brauchst du für ${p.n} Wellen?`,
    asks: (p) => {
      const a = schneidenecken({ form: p.f, frei: 'N', typ: p.typ }), b = schneidenecken({ form: p.f, frei: 'C', typ: 'T' });
      return [genau('a) Ecken A', '', a), genau('b) Ecken B', '', b), num('c) pro Ecke A', 'CHF', proEcke(p.pa, a), 2), num('d) pro Ecke B', 'CHF', proEcke(p.pb, b), 2), genau('e) Platten A', '', plattenNoetig(p.n, p.sm, a))];
    },
    fehler: (p) => {
      const e = form(p.f).ecken!, a = schneidenecken({ form: p.f, frei: 'N', typ: p.typ });
      return fehl(PLATTEN_AUFGABEN.find((t) => t.id === 'dr55')!.asks(p), [
        { ask: 0, v: a === e ? 2 * e : e, msg: a === e ? 'M heisst: Spanleitstufen nur auf einer Seite. Die Unterseite zählt nicht.' : 'G heisst: Spanleitstufen auf beiden Seiten. Du kannst die Platte wenden.' },
        ...(['C', 'D'].includes(p.f) ? [{ ask: 0, v: 2 * a, msg: 'Die stumpfen Ecken (180° − ε) schneiden im gleichen Halter nicht. Zähle nur die Ecken mit ε.' }] : []),
        { ask: 1, v: 2 * e, msg: 'C heisst Freiwinkel 7°. Eine positive Platte hat nur eine nutzbare Seite.' },
        { ask: 2, v: p.pa / (a === e ? 2 * e : e), msg: 'Prüfe die Anzahl Schneidenecken aus a).' },
        { ask: 3, v: p.pb / (2 * e), msg: 'Die positive Platte hat nur eine nutzbare Seite.' },
        { ask: 4, v: Math.floor(p.n / (p.sm * a)), msg: 'Aufrunden: Die angefangene Platte brauchst du auch.' },
        { ask: 4, v: Math.ceil(p.n / p.sm), msg: 'Das ist die Anzahl Schneidenecken. Jede Platte hat mehrere.' },
      ]);
    },
    tipps: () => ['Zähle zuerst die spitzen Ecken auf einer Seite.', 'Stelle 2: N = negativ, wendbar, wenn beide Seiten gleich sind (G). Freiwinkel über 0°: nur eine Seite.', 'Preis pro Ecke = Preis : Anzahl Ecken. Platten = Stückzahl : (Wellen pro Ecke · Ecken), aufrunden.'],
    loesung: (p) => {
      const e = form(p.f).ecken!, a = schneidenecken({ form: p.f, frei: 'N', typ: p.typ }), b = e, pa = proEcke(p.pa, a), pb = proEcke(p.pb, b);
      return ['Formel ohne Zahlen: Preis pro Ecke = Preis pro Platte : Anzahl Ecken', `a) ${p.f} hat ${e} Ecken pro Seite. ${p.typ === 'G' ? `G: beidseitig, ${eq(`${e} · 2 = ${a}`)}` : `M: Spanleitstufen nur auf einer Seite, also ${a}`}`, `b) Freiwinkel 7°, eine Seite: ${b}`,
        `c) ${eq(`${chf(p.pa)} CHF : ${a} = ${chf(pa)} CHF`)}`, `d) ${eq(`${chf(p.pb)} CHF : ${b} = ${chf(pb)} CHF`)}`, `e) ${eq(`${p.n} : (${p.sm} · ${a}) = ${fmt(p.n / (p.sm * a), 2)}`)} → ${r(`${plattenNoetig(p.n, p.sm, a)} Platten`)}`,
        `${pa < pb ? 'A' : 'B'} ist pro Ecke günstiger. Aber: Positive Platten brauchen weniger Schnittkraft. Der Preis allein entscheidet nicht.`];
    },
    loesungsbild: (p) => B.plattenschnitt(p.typ, 'N'),
  }),

  task({
    id: 'dr56', karte: 'platten', stufe: 3, familie: 'kette', src: `${FK('160, 169')}, ${TB('324')}`,
    title: 'Plattengrösse zum Schruppen bestimmen',
    gen: () => {
      for (;;) {
        const v = pick([{ f: 'C' as FormB, kap: 'L', gr: [6, 9, 12, 16] }, { f: 'S' as FormB, kap: 'D', gr: [9, 12, 15, 19] }, { f: 'S' as FormB, kap: 'B', gr: [9, 12, 15, 19] }, { f: 'S' as FormB, kap: 'D', gr: [9, 12, 15, 19] }]);
        const ap = rng(2.5, 6, 0.5), f = pick([0.25, 0.3, 0.35, 0.4, 0.5, 0.6]), lm = lMin(ap, KAPPA_LAENGS[v.kap].k);
        if (lm < v.gr[3] && v.gr.every((g) => Math.abs(g - lm) > 0.4) && lm > v.gr[0] - 2) return { ...v, ap, vf: f };
      }
    },
    draw: (p) => B.einsatz({ form: p.f, kappa: KAPPA_LAENGS[p.kap].k, abgesetzt: KAPPA_LAENGS[p.kap].abgesetzt, ap: p.f === 'S' && p.kap === 'D' ? 46 : 52, L: 120, lap: 'a_p', lb: 'b', T: [330, 280], titel: 'Eingriff der Hauptschneide', hoehe: 370 }),
    text: (p) => `Du schruppst mit ${l(`a_p = ${fmt(p.ap)} mm`)} und ${l(`f = ${fmt(p.vf)} mm`)}. Der Klemmhalter hat an Stelle 3 den Kennbuchstaben ${code(p.kap)}, die Platte hat die Form ${code(p.f)}. Regeln: Höchstens die halbe Schneidenlänge darf im Eingriff sein. Beim Schruppen gilt f_max ≈ 0,5 · r_ε. a) Eingriff b der Hauptschneide, b) kleinste Schneidenlänge l_min, c) gewählte Grösse (erhältlich l = ${p.gr.join(' / ')} mm), d) gewählter Eckenradius (erhältlich 0,4 / 0,8 / 1,2 / 1,6 mm).`,
    asks: (p) => {
      const k = KAPPA_LAENGS[p.kap].k, lm = lMin(p.ap, k);
      return [num('a) b', 'mm', eingriff(p.ap, k), 2), num('b) l_min', 'mm', lm, 1), genau('c) l', 'mm', p.gr.find((g) => g >= lm)!), genau('d) r_ε', 'mm', [0.4, 0.8, 1.2, 1.6].find((x) => x >= rMin(p.vf) - 1e-9)!, 1)];
    },
    fehler: (p) => {
      const k = KAPPA_LAENGS[p.kap].k, lm = lMin(p.ap, k), i = p.gr.findIndex((g) => g >= lm);
      return fehl(PLATTEN_AUFGABEN.find((t) => t.id === 'dr56')!.asks(p), [
        { ask: 0, v: p.ap * Math.sin((k * Math.PI) / 180), msg: 'Die schräge Schneide ist länger als a_p. Teile durch sin κ.' },
        ...(p.kap === 'L' ? [] : [{ ask: 0, v: p.ap, msg: 'Das gilt nur bei κ = 90°. Die Schneide steht hier schräg.' }]),
        { ask: 1, v: eingriff(p.ap, k) / 2, msg: 'Umgekehrt: b ist die Hälfte von l, also l = 2 · b.' },
        { ask: 1, v: eingriff(p.ap, k), msg: 'Nur die halbe Schneide darf im Eingriff sein: mal 2.' },
        ...(i > 0 ? [{ ask: 2, v: p.gr[i - 1], msg: 'Diese Platte ist kürzer als l_min. Nimm die nächstgrössere.' }] : []),
        { ask: 3, v: rMin(p.vf), msg: 'Das ist der kleinste erlaubte Radius. Gibt es ihn in der Liste?' },
        { ask: 3, v: 0.4, msg: `Mit r_ε = 0,4 mm wäre f_max nur 0,2 mm.` },
      ]);
    },
    tipps: (p) => [`Kennbuchstabe ${p.kap}: κ im Tabellenbuch bei «Längsrunddrehen» ablesen.`, 'b = a_p : sin κ und l_min = 2 · b.', 'r_ε = f : 0,5. Immer den nächstgrösseren erhältlichen Wert wählen.'],
    loesung: (p) => {
      const k = KAPPA_LAENGS[p.kap].k, b = eingriff(p.ap, k), g = p.gr.find((x) => x >= 2 * b)!, re = [0.4, 0.8, 1.2, 1.6].find((x) => x >= rMin(p.vf) - 1e-9)!;
      return [`Formel ohne Zahlen: ${eq('b = a_p : sin κ')}, ${eq('l_min = 2 · b')}, ${eq('r_ε ≥ 2 · f')}`, `${p.kap}: κ = ${k}°`, `a) ${eq(`b = ${mm(p.ap)} : sin ${k}° = ${mm(b, 2)}`)}`, `b) ${eq(`l_min = 2 · ${mm(b, 2)} = ${mm(2 * b)}`)}`, `c) nächstgrössere: ${r(`l = ${g} mm`)}`, `d) ${eq(`r_ε ≥ 2 · ${mm(p.vf, 2)} = ${mm(2 * p.vf)}`)} → ${r(`r_ε = ${fmt(re)} mm`)}`, `In der Bezeichnung: Stelle 5 = ${zwei(g)}, Stelle 7 = ${zwei(re * 10)}.`];
    },
  }),

  task({
    id: 'dr57', karte: 'platten', stufe: 2, familie: 'begruenden', src: `${TB('323')}, ${FK('159')}`,
    title: 'Welche Plattenform für welche Arbeit?',
    gen: () => ({ q: rng(0, 4, 1), o: mische(4) }),
    draw: () => B.formReihe(),
    text: (p) => [
      'Du schruppst eine kurze, steife Welle längs und planst danach die Stirnseite, beides mit derselben Platte und grosser Schnitttiefe. Welche Form passt am besten?',
      'Ein harter Werkstoff mit Schnittunterbrechungen wird vorgedreht. Die Kontur ist einfach. Welche Form passt am besten?',
      'Eine lange, dünne Welle neigt zum Schwingen, die Maschine hat wenig Leistung. Du schlichtest eine Kontur mit steilem Freistich. Welche Form passt am besten?',
      'Mit einer Platte willst du eine Kontur mit mässig fallendem Absatz vorschlichten und schlichten. Sie soll so stabil sein, wie die Kontur es zulässt. ε = 80° und 60° kommen nicht hinein. Welche Form passt?',
      'Zwei Platten haben beide ε = 80°. Du willst beim Plandrehen möglichst viele Schneidenecken pro Seite haben. Welche Form nimmst du?',
    ][p.q],
    asks: (p) => {
      const t = (f: FormB) => (f === 'R' ? 'R (rund)' : `${f} (ε = ${form(f).eps}°)`);
      const D: [FormB, [FormB, string][]][] = [
        ['C', [['D', '55° ist zum Schruppen nicht geeignet, die Ecke ist zu schwach.'], ['V', '35° ist nur zum Schlichten.'], ['R', 'Die runde Platte ist zum Längsdrehen nicht geeignet.']]],
        ['R', [['C', 'Für harte Werkstoffe nicht geeignet. Es gibt eine Form ganz ohne Ecke.'], ['D', 'Bei Schnittunterbrechung bricht die 55°-Ecke leicht aus.'], ['V', 'Die 35°-Ecke ist die schwächste.']]],
        ['V', [['C', 'Die 80°-Platte stösst mit der Nebenschneide am Freistich an.'], ['W', 'Auch 80°: kommt nicht in den steilen Freistich.'], ['R', 'Die runde Platte drückt stark gegen die dünne Welle und schwingt.']]],
        ['D', [['V', 'V kommt auch hinein, ist aber schwächer. Nimm den grösstmöglichen Eckenwinkel.'], ['C', '80° kommt laut Text nicht in die Kontur.'], ['T', '60° kommt laut Text nicht in die Kontur.']]],
        ['W', [['C', 'C hat auch 80°, aber nur zwei solche Ecken pro Seite.'], ['T', 'T hat drei Ecken, aber mit 60°.'], ['S', 'S hat vier Ecken, aber mit 90°.']]],
      ];
      const [ri, fa] = D[p.q];
      return [wahl('Form', p.o, t(ri), fa.map(([f, w]) => [t(f), w] as [string, string]))];
    },
    tipps: () => ['Grosser Eckenwinkel: stabil, führt Wärme gut ab. Kleiner Eckenwinkel: kommt in enge Konturen.', 'Tabellenbuch, Schritt 4: volle Punkte heissen «sehr gut geeignet».', 'Nimm immer den grössten Eckenwinkel, den die Kontur zulässt.'],
    loesung: (p) => [
      ['C: sehr gut zum Schruppen, Längsdrehen und Plandrehen.', 'R: Ohne Ecke ist die Platte sehr stabil. Sehr gut für harte Werkstoffe und Schnittunterbrechungen.', 'V: sehr gut bei Schwingungsneigung und kleiner Leistung, 35° kommt in den Freistich. Nur zum Schlichten.', 'D: 55° ist stabiler als 35° und kommt trotzdem in viele Konturen. Sehr gut zum Vorschlichten und Schlichten.', 'W: 80° wie C, aber drei Schneidenecken pro Seite statt zwei. Dafür ist die Schneide kürzer.'][p.q],
      'Regel: Eckenwinkel so gross wie möglich, so klein wie nötig.',
    ],
  }),

  task({
    id: 'dr58', karte: 'platten', stufe: 3, familie: 'rechnen', src: `${FK('159')}, Bild 4; ${TB('324')}`,
    title: 'Kommt die Platte in die fallende Kontur?',
    gen: () => { for (;;) { const kap = pick(['J', 'J', 'L', 'G', 'H']), phi = pick([15, 18, 20, 22, 25, 27, 30, 35, 40, 45]), k = KAPPA_LAENGS[kap].k; const b = bestePlatte(epsMax(k, phi)); if (b && b !== 'C') return { kap, phi, o: mische(4), zeig: b === 'V' ? 'V' as FormB : 'D' as FormB }; } },
    draw: (p) => B.einsatz({ form: p.zeig, kappa: KAPPA_LAENGS[p.kap].k, L: 118, phi: p.phi, ap: 30, lk: 'κ', leps: 'ε', lkN: 'κ_N', lphi: 'φ', T: [230, 300], hoehe: 390, titel: 'Fallende Kontur' }),
    text: (p) => `Die Kontur fällt zum Futter hin unter ${l(`φ = ${p.phi}°`)} ab. Dein Halter hat an Stelle 3 den Kennbuchstaben ${code(p.kap)}. Die Nebenschneide soll mindestens ${LUFT}° Luft zur Kontur haben (κ_N ≥ φ + ${LUFT}°). a) Einstellwinkel κ des Halters, b) grösster möglicher Eckenwinkel ε, c) stabilste Form, die noch passt. Das Bild zeigt nur das Prinzip.`,
    asks: (p) => {
      const k = KAPPA_LAENGS[p.kap].k, e = epsMax(k, p.phi), ri = bestePlatte(e)!;
      return [genau('a) κ', '°', k, k % 1 ? 1 : 0), genau('b) ε max', '°', e, e % 1 ? 1 : 0), wahl('c) Form', p.o, `${ri} (${form(ri).eps}°)`, STABIL.filter((f) => f !== ri).map((f) => [`${f} (${form(f).eps}°)`, form(f).eps! > e ? `${form(f).eps}° ist mehr als ${fmt(e)}°. Die Nebenschneide streift die Kontur.` : 'Passt auch, ist aber weniger stabil als nötig.'] as [string, string]))];
    },
    fehler: (p) => {
      const k = KAPPA_LAENGS[p.kap].k;
      return fehl(PLATTEN_AUFGABEN.find((t) => t.id === 'dr58')!.asks(p), [
        { ask: 0, v: KAPPA_LAENGS.L.k, msg: 'Das ist Kennbuchstabe L. Lies nochmals nach.' },
        { ask: 1, v: 180 - k - p.phi, msg: `Die ${LUFT}° Luft fehlen noch.` },
        { ask: 1, v: 180 - k - p.phi + LUFT, msg: 'Die Luft musst du abziehen, nicht dazuzählen.' },
        { ask: 1, v: 180 - k, msg: 'Das ist ε + κ_N zusammen. Zieh κ_N = φ + 2° ab.' },
        { ask: 1, v: p.phi + LUFT, msg: 'Das ist κ_N. Gesucht ist ε = 180° − κ − κ_N.' },
      ]);
    },
    tipps: () => ['Kennbuchstabe an Stelle 3 des Halters: Einstellwinkel κ (Längsrunddrehen).', 'An der Schneidenecke liegen κ, ε und κ_N nebeneinander: zusammen 180°.', 'ε = 180° − κ − κ_N mit κ_N = φ + 2°. Dann die grösste Form wählen, die kleiner oder gleich ist.'],
    loesung: (p) => {
      const k = KAPPA_LAENGS[p.kap].k, e = epsMax(k, p.phi), ri = bestePlatte(e)!;
      return [`Formel ohne Zahlen: ${eq('ε = 180° − κ − κ_N')}`, `a) ${p.kap}: κ = ${fmt(k)}°`, `b) ${eq(`κ_N = ${p.phi}° + ${LUFT}° = ${p.phi + LUFT}°`)}, ${eq(`ε = 180° − ${fmt(k)}° − ${p.phi + LUFT}° = ${fmt(e)}°`)}`, `c) ${r(`${ri} mit ε = ${form(ri).eps}°`)}. Kontrolle: ${eq(`κ_N = 180° − ${fmt(k)}° − ${form(ri).eps}° = ${fmt(kappaN(k, form(ri).eps!))}°`)}, verlangt sind mindestens ${p.phi + LUFT}°.`];
    },
    loesungsbild: (p) => { const k = KAPPA_LAENGS[p.kap].k, f = bestePlatte(epsMax(k, p.phi))!; return B.einsatz({ form: f, kappa: k, L: 118, phi: p.phi, ap: 30, lk: `${fmt(k)}°`, leps: `${form(f).eps}°`, lkN: `κ_N = ${fmt(kappaN(k, form(f).eps!))}°`, lphi: `φ = ${p.phi}°`, T: [230, 300], hoehe: 390, titel: 'Fallende Kontur' }); },
  }),

  task({
    id: 'dr59', karte: 'platten', stufe: 2, familie: 'kette', src: `${TB('324')}, Bezeichnungsbeispiel`,
    title: 'Bezeichnung eines Klemmhalters lesen',
    gen: erst({ h: { k: 0, spann: 'P', form: 'C', kap: 'L', frei: 'N', aus: 'L', h: 32, b: 25, len: 'M', l: 16 } as Halter & { k: number }, o: [1, 0, 2], q: [2, 0, 1, 3] }, () => ({ h: zufallHalter(), o: mische(3), q: mische(4) })),
    draw: (p) => { const h = p.h; return B.kaesten('Klemmhalter mit Vierkantschaft DIN 4984', [h.spann, h.form, h.kap, h.frei, h.aus, `${h.h}`, `${h.b}`, h.len, zwei(h.l)]); },
    text: (p) => `Auf einem Klemmhalter steht: DIN 4984 – ${code(halterName(p.h))}. Lies mit dem Tabellenbuch: a) Einstellwinkel κ, b) Schaftbreite b, c) Halterlänge l_1, d) Schneidenlänge der Platte, e) Ausführung, f) Befestigung der Platte.`,
    asks: (p) => {
      const h = p.h, k = KAPPA_LAENGS[h.kap].k;
      return [genau('a) κ', '°', k), genau('b) b', 'mm', h.b), genau('c) l_1', 'mm', LAENGE[h.len]), genau('d) l', 'mm', h.l),
        wahl('e) Ausführung', p.o, AUSFUEHRUNG[h.aus], (['R', 'L', 'N'] as const).filter((x) => x !== h.aus).map((x) => [AUSFUEHRUNG[x], `Das wäre ${x} an Stelle 5.`] as [string, string])),
        wahl('f) Befestigung', p.q, SPANN[h.spann].tb, (['P', 'S', 'D', 'C'] as SpannB[]).filter((x) => x !== h.spann).map((x) => [SPANN[x].tb, `Das wäre ${x} an Stelle 1.`] as [string, string]))];
    },
    fehler: (p) => {
      const h = p.h;
      return fehl(PLATTEN_AUFGABEN.find((t) => t.id === 'dr59')!.asks(p), [
        ...Object.entries(KAPPA_LAENGS).filter(([b]) => ['J', 'L', 'G'].includes(b)).map(([b, x]) => ({ ask: 0, v: x.k, msg: `Das ist Kennbuchstabe ${b}. An Stelle 3 steht ${h.kap}.` })),
        { ask: 0, v: form(h.form).eps!, msg: 'Das ist der Eckenwinkel ε der Platte (Stelle 2). κ steht an Stelle 3.' },
        { ask: 1, v: h.h, msg: 'Zuerst steht die Höhe h, dann die Breite b.' },
        { ask: 2, v: h.h * 10, msg: 'Die Länge steht als Buchstabe da. Lies sie in der Tabelle ab.' },
        { ask: 3, v: h.l / 10, msg: 'Hier gilt kein Faktor 0,1. Die Zahl ist die Länge in mm.' },
      ]);
    },
    tipps: () => ['Reihenfolge: Befestigung, Plattenform, Einstellwinkel, Freiwinkel, Ausführung, Höhe, Breite, Länge, Plattengrösse.', 'Stellen 2, 4 und 9 kennst du von der Platte: Form, Freiwinkel, Grösse.', 'Achtung: Der Buchstabe L kann zweimal stehen: Stelle 3 = 95°, Stelle 5 = linker Halter.'],
    loesung: (p) => {
      const h = p.h, k = KAPPA_LAENGS[h.kap].k;
      return [`${h.spann}: ${SPANN[h.spann].tb} (${SPANN[h.spann].fk})`, `${h.form}: Platte ${form(h.form).name}; ${h.frei}: α_n = ${FREI[h.frei]}°`, `a) ${h.kap}: ${r(`κ = ${k}°`)}, abgesetzt`, `e) ${h.aus}: ${AUSFUEHRUNG[h.aus]}`,
        `b) ${h.h}${h.b}: Höhe h = h_1 = ${h.h} mm, ${r(`b = ${h.b} mm`)}`, `c) ${h.len}: ${r(`l_1 = ${LAENGE[h.len]} mm`)}`, `d) ${zwei(h.l)}: ${r(`l = ${h.l} mm`)}`,
        'Im Tabellenbuch S. 324 steht unten einmal «PCJNL». Erklärt wird dort aber L = 95°. J wäre 93°.'];
    },
    loesungsbild: (p) => B.halterBild(p.h.form, p.h.kap, p.h.aus, `κ = ${KAPPA_LAENGS[p.h.kap].k}°`),
  }),

  task({
    id: 'dr60', karte: 'platten', stufe: 2, familie: 'begruenden', src: `${FK('161')}, ${TB('316, 324')}`,
    title: 'Welche Platte passt in den Halter?',
    gen: () => ({ h: zufallHalter(), v: pick([0, 1, 2]), o: mische(4), q: mische(3) }),
    text: (p) => {
      const h = p.h, x = plattePassend(h.k), y = p.v === 0 ? { ...x, r: 4 } : p.v === 1 ? { ...x, tol: 'G' } : { ...x, l: x.l === 12 ? 9 : 11 };
      return `In der Maschine sitzt der Klemmhalter ${code(halterName(h))}. a) Welche dieser Wendeschneidplatten passt? b) Im Schrank liegt noch ${code(plattenName(y))}. Passt sie auch in diesen Halter?`;
    },
    asks: (p) => {
      const h = p.h, x = plattePassend(h.k), f2 = ({ C: 'D', W: 'T', D: 'C', T: 'C', V: 'D' } as Record<string, FormB>)[h.form], a2: FreiB = h.frei === 'N' ? 'C' : 'N', l2 = h.l === 16 ? 11 : h.l === 8 ? 6 : h.l === 15 ? 11 : 16;
      const B3 = ['ja, der Unterschied betrifft den Halter nicht', 'nein, Form, Freiwinkel oder Grösse stimmen nicht', 'nein, alle Kennzeichen müssen gleich sein'], ri = p.v === 2 ? 1 : 0;
      const w = ['Die Plattengrösse muss mit der letzten Zahl des Halters übereinstimmen. Das tut sie hier nicht.', 'Vergleiche: Form, Freiwinkel und Grösse sind gleich.', 'Der Halter nennt nur Form, Freiwinkel und Grösse der Platte.'];
      return [wahl('a) passt', p.o, plattenName(x), [
        [plattenName({ ...x, form: f2 }), `Form ${f2} statt ${h.form}: Stelle 2 des Halters stimmt nicht.`],
        [plattenName({ ...x, frei: a2 }), `Freiwinkel ${freiText(a2)} statt ${freiText(h.frei)}: Stelle 4 des Halters stimmt nicht.`],
        [plattenName({ ...x, l: l2 }), `Grösse ${zwei(l2)} statt ${zwei(h.l)}: Die letzte Zahl des Halters stimmt nicht.`],
      ]), wahl('b) passt auch?', p.q, B3[ri], B3.map((t, i) => [t, w[i]] as [string, string]).filter((_, i) => i !== ri))];
    },
    tipps: () => ['Drei Kennzeichen der Platte stehen auch auf dem Halter.', 'Platte Stelle 1, 2 und 5 = Halter Stelle 2, 4 und 9.', 'Eckenradius, Toleranzklasse und Schneidstoff stehen nicht auf dem Halter.'],
    loesung: (p) => {
      const h = p.h, x = plattePassend(h.k);
      return [`Halter ${halterName(h)}: Form ${h.form}, Freiwinkel ${freiText(h.frei)}, Grösse ${zwei(h.l)}`, `a) Gleich sind diese drei nur bei ${r(plattenName(x))}.`, p.v === 2 ? 'b) Nein: Die Grösse (Stelle 5) ist anders. Die Platte liegt nicht richtig im Plattensitz.' : `b) Ja: Nur ${p.v === 0 ? 'der Eckenradius' : 'die Toleranzklasse'} ist anders. ${p.v === 0 ? 'Bei der CNC musst du aber den neuen Radius in der Werkzeugkorrektur eintragen.' : 'Der Halter bleibt gleich.'}`,
        'Warnung: Nie eine Platte mit falschem Freiwinkel oder falscher Grösse festspannen. Sie liegt nicht satt auf und kann brechen.'];
    },
    loesungsbild: (p) => B.halterBild(p.h.form, p.h.kap, p.h.aus),
  }),

  task({
    id: 'dr61', karte: 'platten', stufe: 3, familie: 'umgekehrt', src: `${TB('324')}, ${FK('160–161')}`,
    title: 'Halter im Bild: Bezeichnung bestimmen',
    gen: () => ({ h: zufallHalter(), o: mische(4) }),
    draw: (p) => B.halterBild(p.h.form, p.h.kap, p.h.aus, `κ = ${KAPPA_LAENGS[p.h.kap].k}°`),
    text: (p) => { const h = p.h; return `Du schaust auf die Spanfläche, der Schaft zeigt nach oben. Die Platte (ε = ${form(h.form).eps}°, α_n = ${FREI[h.frei]}°, l = ${h.l} mm) ist ${SPANN[h.spann].tb}. Schaft: h = ${h.h} mm, b = ${h.b} mm, l_1 = ${LAENGE[h.len]} mm. Welche Bezeichnung hat der Halter?`; },
    asks: (p) => {
      const h = p.h, k2 = h.kap === 'L' ? 'J' : h.kap === 'J' ? 'L' : 'J', s2: SpannB = h.spann === 'P' ? 'S' : 'P', a2 = h.aus === 'L' ? 'R' : 'L';
      return [wahl('Bezeichnung', p.o, halterName(h), [
        [halterName({ ...h, aus: a2 }), `Stelle 5: ${a2} wäre ein ${AUSFUEHRUNG[a2]}. Mit dem Schaft nach oben schneidet ${h.aus} nach ${h.aus === 'L' ? 'links' : 'rechts'}.`],
        [halterName({ ...h, kap: k2 }), `Stelle 3: ${k2} bedeutet κ = ${KAPPA_LAENGS[k2].k}°.`],
        [halterName({ ...h, spann: s2 }), `Stelle 1: ${s2} heisst ${SPANN[s2].tb}.`],
      ])];
    },
    tipps: () => ['Stelle 1 ist die Befestigung, Stelle 3 der Einstellwinkel, Stelle 5 rechts oder links.', 'Rechts oder links: Drehe das Bild im Kopf, bis der Schaft zu dir zeigt. Schneidet der Halter dann nach links, ist es ein rechter Halter (R).', 'Danach h, b, Kennbuchstabe der Länge, Plattengrösse.'],
    loesung: (p) => { const h = p.h; return [`1 ${SPANN[h.spann].tb} → ${h.spann}`, `2 ${form(h.form).name} → ${h.form}`, `3 κ = ${KAPPA_LAENGS[h.kap].k}°, abgesetzt → ${h.kap}`, `4 α_n = ${FREI[h.frei]}° → ${h.frei}`, `5 Vorschub nach ${h.aus === 'L' ? 'links' : 'rechts'} bei Schaft nach oben: ${AUSFUEHRUNG[h.aus]} → ${h.aus}`, `6 bis 9: ${h.h}, ${h.b}, l_1 = ${LAENGE[h.len]} mm → ${h.len}, ${zwei(h.l)}`, `Bezeichnung: ${r(`DIN 4984 – ${halterName(h)}`)}`]; },
    loesungsbild: (p) => { const h = p.h; return B.kaesten('Klemmhalter mit Vierkantschaft DIN 4984', [h.spann, h.form, h.kap, h.frei, h.aus, `${h.h}`, `${h.b}`, h.len, zwei(h.l)]); },
  }),

  task({
    id: 'dr62', karte: 'platten', stufe: 2, familie: 'bild', src: `${TB('324')}, ${FK('160')}`,
    title: 'Wie ist die Platte befestigt?',
    gen: () => ({ b: pick(Object.keys(SPANN) as SpannB[]), o: mische(4), q: mische(4), n: mische(4) }),
    draw: (p) => B.befestigung(p.b),
    text: () => 'Das Bild zeigt schematisch, wie ein Klemmhalter die Wendeschneidplatte festhält. a) Welche Befestigung ist es (Stelle 1 der Halterbezeichnung)? b) Was trifft auf dieses System zu?',
    asks: (p) => {
      const alle = Object.keys(SPANN) as SpannB[], rest = p.n.map((i) => alle.filter((x) => x !== p.b)[i]).slice(0, 3);
      const wirk: Record<SpannB, string> = { C: 'klemmt Platten ohne Bohrung', D: 'gut bei Schnittunterbrechung', P: 'lässt Späne oben frei ablaufen', M: 'gut bei kleinem Eckenwinkel', S: 'gut bei wenig Platz am Halter' };
      const t = (x: SpannB) => `${x}: ${SPANN[x].fk}`;
      return [wahl('a) Befestigung', p.o, t(p.b), rest.map((x) => [t(x), `${x} ist ${SPANN[x].tb}.`] as [string, string])), wahl('b) Merkmal', p.q, wirk[p.b], rest.map((x) => [wirk[x], `Das nennt die Fachkunde beim ${SPANN[x].fk} (${x}).`] as [string, string]))];
    },
    tipps: () => ['Kommt die Kraft von oben, von unten oder durch eine Schraube?', 'Hat die Platte eine Bohrung? Wird sie auch über die Bohrung gezogen?', 'C Spannfinger (nur oben), D Spannpratze (oben in die Bohrung), M Keil (oben und Stift), P Hebel (von unten), S Schraube.'],
    loesung: (p) => [`a) ${r(`${p.b}: ${SPANN[p.b].fk}`)}, ${SPANN[p.b].tb}.`, `b) ${{ C: 'Der Spannfinger drückt nur von oben, darum geht es ohne Bohrung. Für schweres Schruppen ungeeignet: Die Platte kann herausgezogen werden.', D: 'Die Pratze drückt von oben und zieht die Platte über die Bohrung in den Sitz. Fester Halt, auch bei grossen Kräften und Schnittunterbrechungen.', P: 'Der Hebel zieht von unten. Oben ist nichts im Weg, der Span läuft frei ab. Keine losen Teile beim Plattenwechsel.', M: 'Die Platte sitzt auf einem Stift und wird von oben dagegen verkeilt. Gut für Platten mit kleinem Eckenwinkel.', S: 'Eine Senkschraube hält die Platte. Braucht wenig Platz, zum Beispiel an kleinen Haltern.' }[p.b]}`],
  }),

  task({
    id: 'dr63', karte: 'platten', stufe: 1, familie: 'begruenden', src: `${TB('314')}, ${FK('139')}`,
    title: 'Kennzeichen des Schneidstoffs und Beschichtung',
    gen: () => ({ q: rng(0, 2, 1), k: rng(0, 3, 1), o: mische(3), w: mische(4) }),
    draw: () => B.schichten(),
    text: (p) => {
      const k = ['HC', 'HW', 'HT', 'CC'][p.k];
      return `Am Ende einer Plattenbezeichnung steht ${code(`${k}-${p.k === 3 ? 'K' : 'P'}20`)}. a) Was bedeutet ${k}? b) Das Bild zeigt ein mehrlagig beschichtetes Hartmetall. ${['Welche Schicht haftet besonders gut und liegt darum direkt auf dem Hartmetall?', 'Welche Schicht wirkt als Wärmesperre und verhindert chemische Reaktionen mit dem Span?', 'Welche Schicht hat eine kleine Reibung und liegt darum ganz aussen?'][p.q]}`;
    },
    asks: (p) => {
      const K = ['beschichtetes Hartmetall', 'unbeschichtetes Hartmetall', 'Cermet, unbeschichtet', 'beschichtete Schneidkeramik'], N = ['HC', 'HW', 'HT', 'CC'];
      const S3: [string, string][] = [['Titancarbonitrid (TiCN)', 'TiCN haftet gut und dient als Grundschicht.'], ['Aluminiumoxid (Al₂O₃)', 'Al₂O₃ ist sehr hart und hält die Wärme ab.'], ['Titannitrid (TiN)', 'TiN hat eine kleine Reibung und ist die Deckschicht.']];
      return [wahl(`a) ${N[p.k]}`, p.w, K[p.k], K.map((t, i) => [t, `Das wäre ${N[i]}.`] as [string, string]).filter((_, i) => i !== p.k)), wahl('b) Schicht', p.o, S3[p.q][0], S3.filter((_, i) => i !== p.q))];
    },
    tipps: () => ['H = Hartmetall, C an erster Stelle = Keramik (ceramic). C an zweiter Stelle = beschichtet (coated).', 'Aussen gleitet der Span, in der Mitte wird die Wärme gebremst, unten braucht es Haftung.', 'Im Bild von aussen nach innen: TiN, Al₂O₃, TiCN, Hartmetall.'],
    loesung: (p) => [`a) ${['HC: beschichtetes Hartmetall. Die Beschichtung macht verschleissfester, die Zähigkeit bleibt.', 'HW: unbeschichtetes Hartmetall aus Wolframkarbid (Korn über 1 µm).', 'HT: Cermet, Hartmetall aus Titankarbid oder Titannitrid, unbeschichtet. Zum Schlichten mit hohem v_c.', 'CC: beschichtete Schneidkeramik.'][p.k]}`, `b) ${['TiCN haftet gut: Grundschicht (3).', 'Al₂O₃: sehr hart, Wärmesperre (2).', 'TiN: kleine Reibung, Deckschicht (1).'][p.q]}`, `${p.k === 3 ? 'K20: Hauptgruppe K für Gusseisen.' : 'P20: Hauptgruppe P für Stahl.'} Die Zahl zeigt, ob die Sorte eher verschleissfest (klein) oder zäh (gross) ist.`],
    loesungsbild: () => B.schichten(true),
  }),
];

/** Was stimmt an dieser Stelle? (für dr53) */
function sagtRichtig(x: Platte, s: Stelle): string {
  return s === 'form' ? `${x.form} = ${form(x.form).name}.` : s === 'frei' ? `${x.frei} = Freiwinkel ${FREI[x.frei]}°.` : s === 'typ' ? `${x.typ} = ${typText(x.typ)}.` : s === 'l' ? `${zwei(x.l)} = Schneidenlänge ${x.l} mm.` : `${zwei(x.r)} · 0,1 = Eckenradius ${fmt(eckenradius(x.r))} mm.`;
}

// ---------- Nachschlagen ----------
const w = (id: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen =>
  ({ id: `dr-${id}`, thema: 'Drehen: Wendeschneidplatten und Klemmhalter', art, titel, text, kapitel: 'drehen', quelle: `${quelle}, 22.12.2026`, datum: '2026-12-22', ...o });
export const PLATTEN_WISSEN: Wissen[] = [
  w('platte-code', 'merksatz', 'Bezeichnung der Wendeschneidplatte', 'Beispiel CNMG 12 04 08 EN – P20. 1 Plattengeometrie, 2 Normal-Freiwinkel α_n, 3 Toleranzklasse, 4 Befestigung und Spanbrecher, 5 Plattengrösse l in mm, 6 Plattendicke s, 7 Schneidenecke (Kennzahl · 0,1 = r_ε), 8 Ausführung der Schneide, 9 Schneidrichtung, 10 Schneidstoff. Stellen 8 und 9 stehen nur bei Bedarf.', `${TB('316')}, ${FK('161')}`, { bild: 'dr-platte-code' }),
  w('platte-form', 'merksatz', 'Plattenformen und Eckenwinkel', 'C und W 80°, D 55°, V 35°, T 60°, S 90°, R rund. Selten: E 75°, M 86°, H, O, P, L, A 85°, B 82°, K 55°. Grosser Eckenwinkel: stabil, zum Schruppen. Kleiner Eckenwinkel: kommt in Freistiche und fallende Konturen. Regel: so gross, wie die Kontur es zulässt.', `${TB('316, 323')}, ${FK('159')}`, { bild: 'dr-platte-form' }),
  w('platte-frei', 'begriff', 'Negative und positive Grundform', 'Negativ: α_n = 0° (Kennbuchstabe N), Keilwinkel 90°, oft auf beiden Seiten nutzbar. Positiv: α_n 3° … 30° (A 3°, B 5°, C 7°, P 11°, D 15°, E 20°, F 25°, G 30°), nur eine Seite, kleinere Schnittkraft, gut für nichtrostende Stähle und zum Schlichten.', `${TB('316, 322')}, ${FK('159')}`, { bild: 'dr-platte-frei' }),
  w('platte-typ', 'merksatz', 'Stelle 4: Bohrung und Spanleitstufen', 'Ohne Bohrung: N ohne, R einseitige, F beidseitige Spanleitstufen. Zylindrische Bohrung: A ohne, M einseitig, G beidseitig. Einseitig gesenkt: W ohne, T einseitig. Beidseitig gesenkt: Q ohne, U beidseitig. X: besondere Angaben. Weitere Senkungen (B, H, C, J): Tabellenbuch.', TB('316')),
  w('platte-ecke', 'formel', 'Eckenradius, Vorschub und Schneidenlänge', 'r_ε = Kennzahl · 0,1 (08 → 0,8 mm). Schruppen: r_ε 0,8 … 1,6 mm und f_max ≈ 0,5 · r_ε. CNC-Kontur: r_ε ≤ r_W − 0,1 mm (r_W = Innenradius am Werkstück). Eingriff der Hauptschneide b = a_p : sin κ, höchstens die halbe Schneidenlänge l.', `${TB('316, 323')}, ${FK('160, 169')}`, { formel: 'l ≥ 2 · a_p : sin κ' }),
  w('halter-code', 'merksatz', 'Bezeichnung des Klemmhalters', 'Beispiel DIN 4984 – PCLNL 3225 M 16. Befestigung P, Plattenform C, Einstellwinkel und Halterform L (95°, abgesetzt), Freiwinkel N, Ausführung L (links), Höhe 32, Breite 25, Länge M (150 mm), Plattengrösse 16. Form, Freiwinkel und Grösse müssen zur Platte passen. κ beim Längsrunddrehen: G 90°, J 93°, L 95°, H 107,5° (abgesetzt), D 45°, E 60°, B 75°, A 90° (gerade).', `${TB('324')}, ${FK('161')}`, { bild: 'dr-halter-code' }),
  w('halter-spann', 'begriff', 'Plattenbefestigung am Klemmhalter', 'C Spannfinger: von oben, ohne Bohrung, nicht für schweres Schruppen. D Spannpratze: von oben in die Bohrung, für grosse Kräfte. M Keil: Stift und Finger, für kleine Eckenwinkel. P Hebel: von unten, freier Spanablauf. S Schraube: wenig Platz.', `${TB('324')}, ${FK('160')}`, { bild: 'dr-halter-spann' }),
  w('platte-kontur', 'formel', 'Fallende Kontur', 'An der Schneidenecke gilt κ + ε + κ_N = 180°. Die Nebenschneide braucht mindestens 2° Luft: κ_N ≥ φ + 2°. Beispiel: Halter J (93°) mit D-Platte (55°) → κ_N = 32°, Kontur bis 30°.', `${FK('159')}, ${TB('324, 325')}`, { formel: 'κ_N = 180° − κ − ε', bild: 'dr-platte-kontur' }),
];
export const PLATTEN_WISSEN_BILDER: Record<string, () => SVGSVGElement> = {
  'dr-platte-code': () => B.kaesten('Wendeschneidplatte', ['C', 'N', 'M', 'G', '12', '04', '08', 'E', 'N', 'P20']),
  'dr-platte-form': () => B.formReihe(),
  'dr-platte-frei': () => B.plattenschnitt('T', 'C'),
  'dr-halter-code': () => B.halterBild('C', 'L', 'L', 'κ = 95°'),
  'dr-halter-spann': () => B.befestigung('P'),
  'dr-platte-kontur': () => B.einsatz({ form: 'D', kappa: 93, L: 118, phi: 28, ap: 30, lk: 'κ', leps: 'ε', lkN: 'κ_N', lphi: 'φ', T: [230, 300], hoehe: 390 }),
};

// ---------- Karteikarten ----------
type Opt = Omit<Begriff, 'wort' | 'erkl' | 'frage'>;
const q = (frage: string, wort: string, erkl: string, o: Opt = {}): Begriff => ({ frage, wort, erkl, ...o });
export const PLATTEN_BEGRIFFE: Begriff[] = [
  q('Wie heisst die auswechselbare Schneide aus Hartmetall, die man bei Verschleiss dreht oder umdreht?', 'Wendeschneidplatte', 'Sie wird auf den Halter geklemmt oder geschraubt. Jede unbenutzte Ecke ist eine neue Schneide.', { bild: () => B.plattenform('C') }),
  q('Wie heisst der Winkel zwischen Hauptschneide und Nebenschneide?', 'Eckenwinkel ε', 'Gross = stabil, klein = kommt in enge Konturen. C und W 80°, D 55°, V 35°.', { bild: () => B.formReihe() }),
  q('Wie heisst die Grundform einer Platte mit Normal-Freiwinkel 0°?', 'Negative Grundform', 'Kennbuchstabe N an Stelle 2. Keilwinkel 90°, darum oft auf beiden Seiten nutzbar.', { bild: () => B.plattenschnitt('G', 'N') }),
  q('Wie heisst die Grundform einer Platte mit Normal-Freiwinkel 3° bis 30°?', 'Positive Grundform', 'Kleinerer Keilwinkel, kleinere Schnittkraft. Nur eine Seite nutzbar.', { bild: () => B.plattenschnitt('T', 'C') }),
  q('Wie heissen die eingesinterten Mulden an der Schneidkante, die den Span brechen?', 'Spanleitstufen', 'Stelle 4 sagt, ob sie fehlen, einseitig oder beidseitig sind, zum Beispiel M einseitig, G beidseitig.', { bild: () => B.plattenschnitt('M', 'N') }),
  q('Welche Kennzahl steht für r_ε = 0,8 mm in der Plattenbezeichnung?', '08', 'Kennzahl · 0,1 = Eckenradius in mm. 04 = 0,4 mm, 12 = 1,2 mm.', { falle: 'CNMG 12 04 08: 12 ist die Länge, 04 die Dicke, 08 der Eckenradius.' }),
  q('Wie heisst das Werkzeug, in dem die Schneidplatte festgespannt wird?', 'Klemmhalter', 'So gross wie möglich wählen, damit er steif ist. Vierkantschaft oder Polygonschaft.', { bild: () => B.halterBild('C', 'L', 'L') }),
  q('Welche Plattenbefestigung lässt den Span oben frei ablaufen?', 'Hebelspannsystem (P)', 'Der Hebel zieht die Platte von unten über die Bohrung in den Plattensitz.', { bild: () => B.befestigung('P') }),
  q('Was bedeutet HC beim Schneidstoff?', 'Beschichtetes Hartmetall', 'Schichten aus TiCN, Al₂O₃ und TiN, zusammen 2 bis 15 µm. Verschleissfester, die Zähigkeit bleibt.', { bild: () => B.schichten(true) }),
];
