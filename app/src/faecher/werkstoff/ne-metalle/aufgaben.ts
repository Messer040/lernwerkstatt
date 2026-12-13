// Aufgaben zum Kapitel «Nichteisenmetalle und Sinterwerkstoffe»
// nach FK S. 362–368 (Wiederholungsfragen), TB S. 124–125, 177–191, NA S. 346–364 und eigene Aufgaben.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { buch, pos, wahl } from '../daten';
import * as B from './bilder';
import {
  AC_GRUPPE, AL_GUSS, AL_KNET, AL_VERFAHREN, AL_ZUSTAND, CU, CU_FORM, CU_GRUPPEN, MG_KNET, RHO_MG_LEG, SERIE, SINT, STOFF, S_KLASSE, S_KLASSEN, S_ZIFFER,
  cuGruppe, cuFamAus, istLeicht, liesAl, liesCu, liesCuNr, liesSint, masse, porenraum, rhoSinter, rmAusF, vBuchse, vQuader, vZylinder, type Metall, type SKlasse,
} from './daten';

const FK = 'nach FK Wiederholung';
const TB = 'nach TB';
const NA = 'nach NA';
const k2 = (x: number) => fmt(x, 2);
/** Hauptelement kurz (für gleich lange Antworten). */
const HK: Record<number, string> = { 1: 'Reinaluminium', 2: 'Kupfer', 3: 'Mangan', 5: 'Magnesium', 6: 'Mg und Si', 7: 'Zink' };
const andere = <T>(a: readonly T[], x: T, n: number) => mischen([...a].filter((y) => y !== x)).slice(0, n);
const FOZ = 'Formel ohne Zahlen:';

// Pools
const KNET_MIT_ZAHL = AL_KNET.filter((a) => liesAl(a.k).anteile.some((x) => x.gehalt !== undefined));
const AUSH = AL_KNET.filter((a) => [2, 6, 7].includes(Number(a.nr[0])));
const CU_REST = CU.filter((c) => liesCu(c.k).rest !== undefined);
const CU_KNET = CU.filter((c) => c.art === 'knet' && c.fam !== 'cu');

export const AUFGABEN: Task[] = [
  // ============================================================ Einteilung, Dichte, Masse
  task({
    id: 'nm1', karte: 'einteilung', stufe: 1, familie: 'begruenden', src: 'nach FK S. 362',
    title: 'Was sind Nichteisenmetalle?',
    gen: () => ({ p: pos() }),
    draw: () => B.dichteBalken(),
    text: () => 'Welche Beschreibung der NE-Metalle (Nichteisenmetalle) stimmt?',
    asks: (p) => [wahl('NE-Metalle', [
      'Metalle und Legierungen, bei denen Eisen nicht den grössten Anteil hat',
      'Metalle und Legierungen, die überhaupt kein Eisen enthalten dürfen',
      'Metalle und Legierungen, deren Dichte kleiner ist als die von Eisen',
      'Metalle und Legierungen, die an feuchter Luft nie korrodieren',
    ], [
      '', 'Zu streng. Eine Al-Legierung darf etwas Eisen enthalten. Entscheidend ist der grösste Anteil.',
      'Kupfer und Blei sind NE-Metalle und schwerer als Eisen.', 'Auch NE-Metalle korrodieren, z. B. Magnesium oder Zink.',
    ], p.p)],
    tipps: () => ['Es geht um den Hauptbestandteil.', 'Bei Stahl und Gusseisen ist Eisen der grösste Anteil.', 'NE-Metall: Eisen ist nicht der grösste Anteil. Eingeteilt in Leicht- und Schwermetalle.'],
    loesung: () => ['NE-Metalle sind alle reinen Metalle und ihre Legierungen, bei denen Eisen nicht den grössten Anteil hat.', 'Einteilung nach der Dichte: Leichtmetalle unter 5 kg/dm³ (Al, Mg, Ti), Schwermetalle über 5 kg/dm³ (Cu, Zn, Sn, Ni, Pb).'],
  }),

  task({
    id: 'nm2', karte: 'einteilung', stufe: 1, familie: 'bild', src: `${TB} S. 124–125`,
    title: 'Bild deuten: Welches Metall ist so schwer?',
    gen: () => ({ m: pick(['Mg', 'Al', 'Ti', 'Zn', 'Cu', 'Pb'] as Metall[]), p: pos() }),
    draw: (p) => B.dichteBalken({ frage: p.m }),
    text: (p) => `Welches Metall hat die Dichte ρ = ${fmt(STOFF[p.m].rho, 2)} kg/dm³?`,
    asks: (p) => {
      const nah: Record<string, Metall[]> = { Mg: ['Al', 'Ti', 'Zn'], Al: ['Mg', 'Ti', 'Zn'], Ti: ['Al', 'Mg', 'Zn'], Zn: ['Ti', 'Cu', 'Pb'], Cu: ['Zn', 'Pb', 'Ti'], Pb: ['Cu', 'Zn', 'Ti'] };
      const o = nah[p.m];
      return [wahl('Metall', [STOFF[p.m].name, ...o.map((x) => STOFF[x].name)], ['', ...o.map((x) => `${STOFF[x].name} hat ρ = ${fmt(STOFF[x].rho, 2)} kg/dm³.`)], p.p)];
    },
    tipps: () => ['Lies den Wert am Balken mit dem «?».', 'Merke: Mg 1,7 · Al 2,7 · Ti 4,5 · Stahl 7,85 · Cu 8,9 · Pb 11,3.', 'Vergleiche mit den bekannten Dichten.'],
    loesung: (p) => [`ρ = ${fmt(STOFF[p.m].rho, 2)} kg/dm³: ${STOFF[p.m].name} (${STOFF[p.m].quelle}).`, istLeicht(STOFF[p.m].rho) ? 'Unter 5 kg/dm³: Leichtmetall.' : 'Über 5 kg/dm³: Schwermetall.'],
  }),

  task({
    id: 'nm3', karte: 'einteilung', stufe: 1, familie: 'umgekehrt', src: 'nach FK S. 362, TB S. 186',
    title: 'Leichtmetall oder Schwermetall?',
    gen: () => ({ m: pick(['Mg', 'Al', 'Ti', 'Zn', 'Sn', 'Cu', 'Ni', 'Pb'] as Metall[]), p: pos() }),
    text: (p) => `${STOFF[p.m].name} hat die Dichte ρ = ${fmt(STOFF[p.m].rho, 2)} kg/dm³. Zu welcher Gruppe gehört es?`,
    asks: (p) => {
      const L = istLeicht(STOFF[p.m].rho);
      const o = L ? ['Leichtmetall', 'Schwermetall', 'Eisenmetall'] : ['Schwermetall', 'Leichtmetall', 'Eisenmetall'];
      return [wahl('Gruppe', o, ['', L ? 'Schwermetalle haben über 5 kg/dm³.' : 'Leichtmetalle haben unter 5 kg/dm³.', 'Eisenmetalle sind Stahl und Gusseisen. Hier fehlt Eisen als Hauptbestandteil.'], p.p % 3)];
    },
    tipps: () => ['Die Grenze liegt bei 5 kg/dm³.', 'Unter 5: Leichtmetall. Über 5: Schwermetall.', 'Vergleiche die Dichte mit 5 kg/dm³.'],
    loesung: (p) => [`${fmt(STOFF[p.m].rho, 2)} kg/dm³ ${istLeicht(STOFF[p.m].rho) ? '<' : '>'} 5 kg/dm³: ${istLeicht(STOFF[p.m].rho) ? 'Leichtmetall' : 'Schwermetall'}.`,
      p.m === 'Ti' ? 'Titan liegt knapp unter der Grenze. Das TB nennt auch 4,5 kg/dm³ als Grenze, Titan zählt aber immer zu den Leichtmetallen.' : 'Leichtmetalle: Al, Mg, Ti. Schwermetalle: Cu, Zn, Sn, Ni, Pb.'],
  }),

  task({
    id: 'nm4', karte: 'einteilung', stufe: 2, familie: 'rechnen', src: 'nach RB-Stil, Dichte TB S. 124',
    title: 'Masse einer Aluminiumplatte',
    gen: buch({ l: 400, b: 250, h: 20 }, () => ({ l: rng(200, 600, 20), b: rng(100, 300, 10), h: pick([8, 10, 12, 15, 20, 25, 30]) })),
    draw: (p) => B.koerper({ form: 'platte', l: p.l, b: p.b, h: p.h, werkstoff: 'EN AW-5083' }),
    text: (p) => `Eine Platte aus EN AW-5083 (ρ = 2,7 kg/dm³) misst ${p.l} mm × ${p.b} mm × ${p.h} mm. Berechne ihre Masse.`,
    asks: (p) => [{ k: 'm', unit: 'kg', v: masse(2.7, vQuader(p.l, p.b, p.h)) / 1000, d: 3 }],
    fehler: (p) => { const r = masse(2.7, vQuader(p.l, p.b, p.h)) / 1000; return [{ ask: 0, v: r * 1000, msg: 'Das sind Gramm. 1 kg = 1000 g.' }, { ask: 0, v: (r * 7.85) / 2.7, msg: 'Das ist die Masse in Stahl. Aluminium hat 2,7 kg/dm³.' }]; },
    tipps: () => ['m = ρ · V. Rechne V in dm³ oder in cm³.', 'Masse in cm umrechnen: 1 dm³ = 1000 cm³. 2,7 kg/dm³ = 2,7 g/cm³.', 'V = l · b · h, dann m = 2,7 g/cm³ · V und in kg umrechnen.'],
    loesung: (p) => {
      const V = vQuader(p.l, p.b, p.h);
      return [eq('m = ρ · V'), `V = ${fmt(p.l / 10, 1)} cm · ${fmt(p.b / 10, 1)} cm · ${fmt(p.h / 10, 1)} cm = ${fmt(V, 1)} cm³`, `m = 2,7 g/cm³ · ${fmt(V, 1)} cm³ = ${fmt(masse(2.7, V), 0)} g = <b>${fmt(masse(2.7, V) / 1000, 3)} kg</b>`];
    },
  }),

  task({
    id: 'nm5', karte: 'einteilung', stufe: 2, familie: 'rechnen', src: 'eigene Aufgabe, Dichten TB S. 124–125',
    title: 'Leichtbau: Wie viel Masse spart man?',
    gen: () => ({ d: pick([30, 40, 50, 60, 80]), l: rng(200, 800, 50), w: pick(['Al', 'Ti', 'Mg'] as const) }),
    draw: (p) => B.koerper({ form: 'stange', d: p.d, l: p.l, werkstoff: 'Stahl oder NE-Metall' }),
    text: (p) => {
      const r = p.w === 'Mg' ? RHO_MG_LEG : STOFF[p.w].rho;
      return `Eine Rundstange ⌀${p.d} mm × ${p.l} mm ist aus Stahl (ρ = 7,85 kg/dm³). Sie soll aus ${p.w === 'Mg' ? 'einer Magnesium-Legierung' : STOFF[p.w].name} (ρ = ${fmt(r, 2)} kg/dm³) gefertigt werden. a) Masse in Stahl, b) Masse im neuen Werkstoff, c) Ersparnis in %.`;
    },
    asks: (p) => {
      const V = vZylinder(p.d, p.l), r = p.w === 'Mg' ? RHO_MG_LEG : STOFF[p.w].rho;
      return [{ k: 'a) m_St', unit: 'kg', v: masse(7.85, V) / 1000, d: 3 }, { k: 'b) m_neu', unit: 'kg', v: masse(r, V) / 1000, d: 3 }, { k: 'c) Ersparnis', unit: '%', v: (1 - r / 7.85) * 100, d: 1 }];
    },
    fehler: (p) => { const r = p.w === 'Mg' ? RHO_MG_LEG : STOFF[p.w].rho; return [{ ask: 2, v: (r / 7.85) * 100, msg: 'Das ist der Anteil, der übrig bleibt. Ersparnis = 100 % minus diesen Anteil.' }]; },
    tipps: () => ['V = π · d² : 4 · l. Dann m = ρ · V für beide Werkstoffe.', 'Ersparnis in % = (m_St − m_neu) : m_St · 100 %.', 'Kurz: Ersparnis = (1 − ρ_neu : ρ_St) · 100 %. Das Volumen kürzt sich weg.'],
    loesung: (p) => {
      const V = vZylinder(p.d, p.l), r = p.w === 'Mg' ? RHO_MG_LEG : STOFF[p.w].rho;
      return [eq('m = ρ · V'), `V = π · (${fmt(p.d / 10, 1)} cm)² : 4 · ${fmt(p.l / 10, 1)} cm = ${fmt(V, 1)} cm³`,
        `a) m_St = 7,85 g/cm³ · ${fmt(V, 1)} cm³ = <b>${fmt(masse(7.85, V) / 1000, 3)} kg</b>`, `b) m_neu = ${fmt(r, 2)} g/cm³ · ${fmt(V, 1)} cm³ = <b>${fmt(masse(r, V) / 1000, 3)} kg</b>`,
        eq('Ersparnis = (m_St − m_neu) : m_St'), `c) (1 − ${fmt(r, 2)} : 7,85) · 100 % = <b>${fmt((1 - r / 7.85) * 100, 1)} %</b>`,
        p.w === 'Ti' ? 'Die Fachkunde sagt: Titan ist rund 40 % leichter als Stahl.' : p.w === 'Al' ? 'Aluminium hat etwa 1/3 der Dichte von Stahl.' : 'Magnesium ist der leichteste Metallwerkstoff (etwa 1/4 von Stahl).'];
    },
  }),

  task({
    id: 'nm6', karte: 'einteilung', stufe: 3, familie: 'kette', src: 'eigene Aufgabe, Dichten TB S. 124–125',
    title: 'Unbekannter Werkstoff: Dichte bestimmen',
    gen: () => {
      const m = pick(['Mg', 'Al', 'Ti', 'Zn', 'Cu'] as Metall[]);
      const l = rng(40, 100, 10), b = rng(20, 60, 10), h = rng(10, 30, 5);
      const g = Math.round(masse(STOFF[m].rho, vQuader(l, b, h)));
      return { m, l, b, h, g, p: pos() };
    },
    draw: (p) => B.koerper({ form: 'platte', l: p.l, b: p.b, h: p.h, werkstoff: '?' }),
    text: (p) => `Ein Klotz ${p.l} mm × ${p.b} mm × ${p.h} mm wiegt ${p.g} g. a) Berechne die Dichte. b) Aus welchem Metall ist er?`,
    asks: (p) => {
      const nah: Record<string, Metall[]> = { Mg: ['Al', 'Ti', 'Zn'], Al: ['Mg', 'Ti', 'Zn'], Ti: ['Al', 'Zn', 'Cu'], Zn: ['Ti', 'Cu', 'Al'], Cu: ['Zn', 'Ti', 'Al'] };
      return [{ k: 'a) ρ', unit: 'kg/dm³', v: p.g / vQuader(p.l, p.b, p.h), d: 2 },
        wahl('b) Metall', [STOFF[p.m].name, ...nah[p.m].map((x) => STOFF[x].name)], ['', ...nah[p.m].map((x) => `${STOFF[x].name} hat ${fmt(STOFF[x].rho, 2)} kg/dm³.`)], p.p)];
    },
    fehler: (p) => [{ ask: 0, v: (p.g / vQuader(p.l, p.b, p.h)) * 1000, msg: 'Einheit: g/cm³ ist gleich viel wie kg/dm³. Nicht mit 1000 multiplizieren.' }],
    tipps: () => ['ρ = m : V.', 'V in cm³ rechnen, dann m in g durch V. g/cm³ = kg/dm³.', 'Mit den Dichten vergleichen: Mg 1,7 · Al 2,7 · Ti 4,5 · Zn 7,1 · Cu 9,0.'],
    loesung: (p) => {
      const V = vQuader(p.l, p.b, p.h);
      return [eq('ρ = m : V'), `V = ${fmt(p.l / 10, 1)} cm · ${fmt(p.b / 10, 1)} cm · ${fmt(p.h / 10, 1)} cm = ${fmt(V, 1)} cm³`, `ρ = ${p.g} g : ${fmt(V, 1)} cm³ = <b>${k2(p.g / V)} kg/dm³</b>`, `b) Passt zu <b>${STOFF[p.m].name}</b> (${fmt(STOFF[p.m].rho, 2)} kg/dm³).`];
    },
  }),

  task({
    id: 'nm7', karte: 'einteilung', stufe: 2, familie: 'schaetzen',
    title: 'Kopfrechnen: Stahlteil in Aluminium',
    gen: () => ({ m: pick([3, 6, 9, 12, 15, 18, 24, 30, 45, 60]), p: pos() }),
    text: (p) => `Ein Rahmen aus Stahl wiegt ${p.m} kg. Ohne Rechner: Wie schwer ist der gleiche Rahmen ungefähr aus Aluminium?`,
    asks: (p) => [wahl('m_Al', [`etwa ${fmt(p.m / 3)} kg`, `etwa ${fmt(p.m / 2)} kg`, `etwa ${fmt((p.m * 2) / 3)} kg`, `etwa ${fmt(p.m / 6)} kg`], [
      '', 'Halb so schwer wäre Titan (etwa 0,6). Aluminium ist leichter.', 'Zu schwer. Aluminium hat nur etwa 1/3 der Dichte von Stahl.', 'Zu leicht. Das wäre weniger als Magnesium.',
    ], p.p)],
    tipps: () => ['Gleiches Volumen: Die Masse ändert sich wie die Dichte.', 'Stahl 7,85, Aluminium 2,7 kg/dm³.', '2,7 : 7,85 ≈ 1/3. Also Masse durch 3.'],
    loesung: (p) => [`Aluminium hat etwa 1/3 der Dichte von Stahl (2,7 : 7,85 = 0,34).`, `${p.m} kg : 3 ≈ <b>${fmt(p.m / 3)} kg</b> (genau: ${k2((p.m * 2.7) / 7.85)} kg).`],
  }),

  task({
    id: 'nm8', karte: 'einteilung', stufe: 1, familie: 'begruenden', src: 'nach FK S. 362, TB S. 186',
    title: 'Knetlegierung oder Gusslegierung?',
    gen: () => ({ art: pick(['knet', 'guss'] as const), p: pos() }),
    text: (p) => `Was ist eine ${p.art === 'knet' ? 'Knetlegierung' : 'Gusslegierung'}?`,
    asks: (p) => {
      const kn = 'wird durch Walzen, Pressen oder Schmieden umgeformt';
      const gu = 'wird flüssig in eine Form gegossen, ohne Umformen';
      const si = 'wird aus Metallpulver gepresst und dann gesintert';
      const kv = 'wird nur kalt verfestigt und nie wärmebehandelt';
      return [wahl('Legierung', p.art === 'knet' ? [kn, gu, si, kv] : [gu, kn, si, kv], [
        '', p.art === 'knet' ? 'Das ist eine Gusslegierung.' : 'Das ist eine Knetlegierung (Halbzeug).', 'Das ist ein Sinterwerkstoff.', 'Kaltverfestigen ist nur ein Werkstoffzustand, keine Art der Legierung.',
      ], p.p)];
    },
    tipps: () => ['«Kneten» heisst umformen.', 'Knetlegierungen werden zu Blech, Stangen, Rohren, Profilen.', 'Gusslegierungen werden in Formen gegossen (Sand, Kokille, Druckguss).'],
    loesung: () => ['Knetlegierung: wird umgeformt (Walzen, Strangpressen, Ziehen, Schmieden). Halbzeuge wie Bleche, Stangen, Rohre.', 'Gusslegierung: wird in Formen gegossen. Für komplizierte Teile wie Gehäuse und Motorblöcke.'],
  }),

  // ============================================================ Aluminium-Knetlegierungen
  task({
    id: 'nm9', karte: 'aluminium', stufe: 1, familie: 'begruenden', src: `${FK} S. 363, Nr. 1`,
    title: 'Eigenschaften von Aluminium',
    gen: () => ({ p: pos() }),
    draw: () => B.teil('fenster', { werkstoff: 'EN AW-6060' }),
    text: () => 'Welche Angaben passen zu Aluminium?',
    asks: (p) => [wahl('Aluminium', [
      'Dichte etwa 1/3 von Stahl, schmilzt bei etwa 660 °C',
      'Dichte etwa 1/2 von Stahl, schmilzt bei etwa 1083 °C',
      'Dichte etwa 1/4 von Stahl, schmilzt bei etwa 420 °C',
      'Dichte etwa 1/3 von Stahl, schmilzt bei etwa 1500 °C',
    ], ['', '1083 °C ist Kupfer. Aluminium ist viel leichter.', 'Etwa 1/4 hat Magnesium, 420 °C ist Zink.', 'Die Dichte stimmt, aber 1500 °C ist Stahl.'], p.p)],
    tipps: () => ['Dichte Aluminium 2,7 kg/dm³, Stahl 7,85 kg/dm³.', 'Aluminium hat einen tiefen Schmelzpunkt.', 'ρ ≈ 2,7 kg/dm³ (1/3 von Stahl), Schmelzpunkt ≈ 660 °C.'],
    loesung: () => ['Aluminium: ρ ≈ 2,7 kg/dm³ (etwa 1/3 von Stahl), Schmelzpunkt ≈ 660 °C (TB: 659 °C).', 'Gut umformbar, schweissbar, giessbar, witterungs- und korrosionsbeständig.'],
  }),

  task({
    id: 'nm10', karte: 'aluminium', stufe: 1, familie: 'bild', src: `${NA} S. 354–356, TB S. 178`,
    title: 'Bild deuten: Bezeichnung einer Al-Knetlegierung',
    gen: buch<{ a: number; z: string; teil: 'aw' | 'serie' | 'chem' | 'zust'; p: number }>({ a: 5, z: 'H14', teil: 'chem', p: 1 }, () => {
      const a = AL_KNET.indexOf(pick(KNET_MIT_ZAHL));
      const ser = Number(AL_KNET[a].nr[0]);
      const z = [2, 6, 7].includes(ser) ? pick(['T4', 'T6']) : pick(['O', 'H111', 'H12', 'H14', 'H18']);
      return { a, z, teil: pick(['aw', 'serie', 'chem', 'zust'] as const), p: pos() };
    }),
    draw: (p) => {
      const A = AL_KNET[p.a];
      // Nur zeigen, was die Antwort nicht verrät: bei «Serie» ohne Elemente, bei «Gehalt» ohne Nummer.
      const o = { nr: p.teil === 'chem' ? undefined : A.nr, k: p.teil === 'serie' ? undefined : A.k, z: p.z };
      const segs = B.alKnetSegs(o);
      const i = p.teil === 'aw' ? 1 : p.teil === 'serie' ? 2 : p.teil === 'zust' ? segs.length - 1 : segs.findIndex((s) => /\d/.test(s.t) && /[A-Z]/.test(s.t[0]) && s.t !== 'AW-');
      return B.alKnet(o, { frage: i });
    },
    text: (p) => {
      const A = AL_KNET[p.a];
      const was = { aw: '«AW»', serie: `die erste Ziffer «${A.nr[0]}»`, chem: `«${chemTeil(A.k)}»`, zust: `«-${p.z}»` }[p.teil];
      return `Was bedeutet ${was} in der Bezeichnung EN AW-${A.nr} [${A.k}]-${p.z}?`;
    },
    asks: (p) => {
      const A = AL_KNET[p.a];
      if (p.teil === 'aw') return [wahl('AW', ['Aluminium-Halbzeug (Knetwerkstoff)', 'Aluminium-Gussstück (Gusswerkstoff)', 'Aluminium in Blockform (Rohmetall)', 'Aluminium-Schweissdraht (Zusatz)'], ['', 'Gussstücke haben AC (C = cast).', 'Blockform gibt es bei Kupfer (B), nicht bei der Al-Bezeichnung.', 'Schweisszusätze haben eine eigene Norm.'], p.p)];
      if (p.teil === 'serie') {
        const d = Number(A.nr[0]);
        const o = andere([1, 2, 3, 5, 6, 7], d, 3);
        return [wahl('Serie', [`Hauptelement ${HK[d]}`, ...o.map((x) => `Hauptelement ${HK[x]}`)], ['', ...o.map((x) => `Das ist die Serie ${x}000.`)], p.p)];
      }
      if (p.teil === 'zust') return [zustandWahl(p.z, p.p)];
      const c = liesAl(A.k).anteile.find((x) => x.gehalt !== undefined)!;
      const n = B.NAME[c.sym];
      return [wahl('Teil', [`${k2(c.gehalt!)} % ${n}`, `${k2(c.gehalt! / 10)} % ${n}`, `${k2(c.gehalt! * 10)} % ${n}`, `${k2(c.gehalt!)} % ${B.NAME[c.sym === 'Mg' ? 'Mn' : c.sym === 'Mn' ? 'Mg' : c.sym === 'Zn' ? 'Sn' : 'Mn']}`],
        ['', 'Die Zahl ist direkt in %. Nicht durch 10 teilen (das gibt es nur bei Stahl).', 'Die Zahl ist direkt in %, nicht mal 10.', 'Falsches Element. Lies das Symbol genau.'], p.p)];
    },
    tipps: () => ['Lies die Legende unter dem Namen. Das «?» zeigt, was gefragt ist.', 'EN = Europäische Norm, AW = Knetwerkstoff, AC = Guss. Erste Ziffer = Legierungsgruppe.', 'In der eckigen Klammer: Al und die Elemente mit Gehalt in %. Hinten nach dem Bindestrich: Werkstoffzustand.'],
    loesung: (p) => {
      const A = AL_KNET[p.a];
      return [`EN AW-${A.nr} [${A.k}]-${p.z}:`, `EN = Europäische Norm, AW = Aluminium-Knetwerkstoff, ${A.nr[0]} = Serie ${A.nr[0]}000 (${SERIE[Number(A.nr[0])].gruppe}), ${A.nr.slice(1)} = Sorte.`, `[${A.k}]: ${liesAl(A.k).anteile.map((x) => (x.gehalt !== undefined ? `${k2(x.gehalt)} % ${x.sym}` : `wenig ${x.sym}`)).join(', ')}.`, `-${p.z}: ${AL_ZUSTAND[p.z]}.`];
    },
  }),

  task({
    id: 'nm11', karte: 'aluminium', stufe: 1, familie: 'rechnen', src: `${FK} S. 363, Nr. 3`,
    title: 'Gehalt aus dem Kurznamen lesen',
    gen: buch({ k: 'Al Zn5Mg3Cu', i: 1 }, () => { const A = pick(KNET_MIT_ZAHL); const an = liesAl(A.k).anteile; const i = pick(an.map((x, j) => (x.gehalt !== undefined ? j : -1)).filter((j) => j >= 0)); return { k: A.k, i }; }),
    draw: (p) => B.alKnet({ k: p.k }),
    text: (p) => `Wie viel % ${B.NAME[liesAl(p.k).anteile[p.i].sym]} enthält die Legierung EN AW-${p.k}?`,
    asks: (p) => [{ k: liesAl(p.k).anteile[p.i].sym, unit: '%', v: liesAl(p.k).anteile[p.i].gehalt!, exakt: true, d: 1 }],
    fehler: (p) => { const g = liesAl(p.k).anteile[p.i].gehalt!; return [{ ask: 0, v: g / 4, msg: 'Faktoren (4, 10, 100) gibt es nur bei Stahl. Bei Aluminium steht der Gehalt direkt in %.' }, { ask: 0, v: g / 10, msg: 'Nicht teilen: Der Gehalt steht direkt in %.' }]; },
    tipps: () => ['Bei NE-Metallen steht die Zahl direkt hinter dem Element.', 'Die Zahl ist der Gehalt in %. Kein Faktor wie bei Stahl.', 'Element suchen, die Zahl dahinter ablesen.'],
    loesung: (p) => {
      const L = liesAl(p.k);
      return [`${FOZ} Gehalt = Zahl hinter dem Element (in %)`, `${L.anteile[p.i].sym}: <b>${k2(L.anteile[p.i].gehalt!)} %</b>`, `EN AW-${p.k}: ${L.anteile.map((x) => (x.gehalt !== undefined ? `${k2(x.gehalt)} % ${x.sym}` : `wenig ${x.sym}`)).join(', ')}, Rest Aluminium.`];
    },
  }),

  task({
    id: 'nm12', karte: 'aluminium', stufe: 2, familie: 'umgekehrt', src: `${TB} S. 178, NA Tab. 354/1`,
    title: 'Werkstoffnummer: Welches Hauptelement?',
    gen: () => ({ nr: pick(AL_KNET.filter((a) => a.nr[0] !== '1')).nr, p: pos() }),
    text: (p) => `Ein Blech ist mit EN AW-${p.nr} bezeichnet. Welches Element ist hauptsächlich zulegiert?`,
    asks: (p) => {
      const d = Number(p.nr[0]);
      const o = andere([2, 3, 5, 6, 7], d, 3);
      return [wahl('Hauptelement', [HK[d], ...o.map((x) => HK[x])], ['', ...o.map((x) => `${SERIE[x].haupt} ist die Serie ${x}000.`)], p.p)];
    },
    tipps: () => ['Nur die erste Ziffer zählt.', '1 Rein-Al, 2 Cu, 3 Mn, 4 Si, 5 Mg, 6 MgSi, 7 Zn.', 'Merkhilfe: 2 Cu, 3 Mn, 5 Mg, 6 Mg + Si, 7 Zn.'],
    loesung: (p) => {
      const d = Number(p.nr[0]); const A = AL_KNET.find((a) => a.nr === p.nr)!;
      return [`Erste Ziffer ${d}: Serie ${d}000 = ${SERIE[d].gruppe}, Hauptelement <b>${SERIE[d].haupt}</b>.`, `Die übrigen Ziffern (${p.nr.slice(1)}) sind die Sorten-Nummer. Hier: EN AW-${p.nr} = ${A.k}.`];
    },
  }),

  task({
    id: 'nm13', karte: 'aluminium', stufe: 2, familie: 'umgekehrt', src: `${TB} S. 179–180`,
    title: 'Passende Werkstoffnummer finden',
    gen: () => ({ a: pick(AL_KNET.filter((x) => x.nr[0] !== '1')), p: pos() }),
    text: (p) => `Welche Werkstoffnummer gehört zu EN AW-${p.a.k}?`,
    asks: (p) => {
      const d = p.a.nr[0];
      const o = andere(['2', '3', '5', '6', '7'], d, 3);
      return [wahl('Nummer', [`EN AW-${p.a.nr}`, ...o.map((x) => `EN AW-${x}${p.a.nr.slice(1)}`)], ['', ...o.map((x) => `Serie ${x}000 hat als Hauptelement ${SERIE[Number(x)].haupt}.`)], p.p)];
    },
    tipps: () => ['Die erste Ziffer muss zum Hauptelement passen.', 'Welches Element steht nach Al zuerst (oder ist typisch)?', '2 Cu, 3 Mn, 5 Mg, 6 Mg und Si, 7 Zn.'],
    loesung: (p) => [`${p.a.k}: Hauptelement ${SERIE[Number(p.a.nr[0])].haupt} → Serie ${p.a.nr[0]}000.`, `Nach TB: <b>EN AW-${p.a.nr}</b>. Die Sortennummer ${p.a.nr.slice(1)} muss man in der Tabelle nachsehen.`],
  }),

  task({
    id: 'nm14', karte: 'aluminium', stufe: 2, familie: 'begruenden', src: `${TB} S. 178, NA Tab. 355/1`,
    title: 'Werkstoffzustand lesen',
    gen: () => ({ z: pick(['O', 'H111', 'H12', 'H14', 'H16', 'H18', 'T4', 'T6']), nr: pick(['5754', '6060', '6082', '2024', '7075', '3103', '5083']), p: pos() }),
    text: (p) => `Ein Halbzeug ist bezeichnet mit EN AW-${p.nr}-${p.z}. Was bedeutet «${p.z}»?`,
    asks: (p) => [zustandWahl(p.z, p.p)],
    tipps: () => ['F Herstellzustand, O weichgeglüht, H kaltverfestigt, T wärmebehandelt.', 'H12 1/4-hart, H14 1/2-hart, H16 3/4-hart, H18 4/4-hart.', 'T4 lösungsgeglüht und kalt ausgelagert, T6 lösungsgeglüht und warm ausgelagert.'],
    loesung: (p) => [`-${p.z}: <b>${AL_ZUSTAND[p.z]}</b>.`, 'Grundbuchstaben: F Herstellzustand, O weichgeglüht, H kaltverfestigt, W lösungsgeglüht, T wärmebehandelt (NA S. 355).'],
  }),

  task({
    id: 'nm15', karte: 'aluminium', stufe: 2, familie: 'umgekehrt', src: `${FK} S. 363, Nr. 2; TB S. 177`,
    title: 'Aushärtbar oder nicht?',
    gen: () => ({ a: pick(AL_KNET), p: pos() }),
    text: (p) => `Ist die Legierung EN AW-${p.a.nr} [${p.a.k}] aushärtbar?`,
    asks: (p) => {
      const ja = SERIE[Number(p.a.nr[0])].aush === 'ja';
      const A = 'ja, sie ist aushärtbar (Serie 2000, 6000 oder 7000)';
      const N = 'nein, sie wird nur durch Kaltverfestigen fester';
      const H = 'ja, durch Härten wie Stahl (Abschrecken aus 800 °C)';
      return [wahl('aushärtbar', ja ? [A, N, H] : [N, A, H], ['', ja ? 'Serie 2000, 6000 und 7000 sind aushärtbar.' : `Serie ${p.a.nr[0]}000 ist nicht aushärtbar.`, 'Aluminium wird nicht gehärtet wie Stahl. Aushärten: Lösungsglühen ≈ 500 °C, Abschrecken, Auslagern.'], p.p % 3)];
    },
    tipps: () => ['Die erste Ziffer der Nummer entscheidet.', 'Aushärtbar: AlCu (2), AlMgSi (6), AlZn (7).', 'Nicht aushärtbar: Rein-Al (1), AlMn (3), AlMg (5). Sie werden durch Kaltverfestigen fester (H-Zustände).'],
    loesung: (p) => {
      const ja = SERIE[Number(p.a.nr[0])].aush === 'ja';
      return [`Serie ${p.a.nr[0]}000 (${SERIE[Number(p.a.nr[0])].gruppe}): <b>${ja ? 'aushärtbar' : 'nicht aushärtbar'}</b>.`, ja ? 'Für hoch belastbare Teile (Fahrzeug- und Flugzeugbau). Zustände T4, T6.' : 'Festigkeit nur durch Kaltverfestigen (H12 … H18).'];
    },
  }),

  task({
    id: 'nm16', karte: 'aluminium', stufe: 2, familie: 'bild', src: 'nach FK S. 363, NA S. 353',
    title: 'Ablauf beim Aushärten',
    gen: () => ({ i: pick([0, 1, 2]), p: pos() }),
    draw: (p) => B.aushaerten({ frage: p.i }),
    text: () => 'Aushärtbare Al-Legierungen werden in drei Schritten fester. Welcher Schritt fehlt im Bild?',
    asks: (p) => {
      const o = ['Lösungsglühen', 'Abschrecken', 'Auslagern', 'Anlassen'];
      const r = o[p.i];
      const why: Record<string, string> = { Lösungsglühen: 'Lösungsglühen ist der 1. Schritt bei etwa 500 °C.', Abschrecken: 'Abschrecken (in Wasser) ist der 2. Schritt.', Auslagern: 'Auslagern ist der letzte Schritt (kalt oder warm).', Anlassen: 'Anlassen gehört zum Härten von Stahl, nicht zum Aushärten.' };
      const rest = o.filter((x) => x !== r);
      return [wahl('Schritt', [r, ...rest], ['', ...rest.map((x) => why[x])], p.p)];
    },
    tipps: () => ['Erst heiss, dann schnell kalt, dann warten.', 'Lösungsglühen bei etwa 500 °C, dann Abschrecken in Wasser.', 'Zuletzt Auslagern: Die Festigkeit steigt über Stunden (warm) oder einige Tage (kalt).'],
    loesung: () => ['1. Lösungsglühen bei etwa 500 °C: Legierungselemente gehen in Lösung.', '2. Abschrecken in Wasser.', '3. Auslagern (kalt = T4, warm = T6): Die Festigkeit steigt. Die Endfestigkeit kommt erst nach einigen Tagen.'],
  }),

  task({
    id: 'nm17', karte: 'aluminium', stufe: 3, familie: 'umgekehrt', src: `${NA} S. 356`,
    title: 'Bezeichnung bilden',
    gen: buch({ a: AUSH.findIndex((a) => a.nr === '6060'), z: 'T6', p: 2 }, () => ({ a: Math.floor(Math.random() * AUSH.length), z: pick(['T4', 'T6']), p: pos() })),
    text: (p) => `Schreibe die Bezeichnung (numerisch) für ein Halbzeug aus ${AUSH[p.a].k}, ${p.z === 'T6' ? 'lösungsgeglüht und warm ausgelagert' : 'lösungsgeglüht und kalt ausgelagert'}. Nummer laut Tabelle: ${AUSH[p.a].nr}.`,
    asks: (p) => {
      const n = AUSH[p.a].nr, o = p.z === 'T6' ? 'T4' : 'T6';
      return [wahl('Bezeichnung', [`EN AW-${n}-${p.z}`, `EN AW-${n}-${o}`, `EN AC-${n}-${p.z}`, `EN AW-${n}-H14`], ['', `${o} ist ${p.z === 'T6' ? 'kalt' : 'warm'} ausgelagert.`, 'AC steht für Gussstücke. Ein Halbzeug ist ein Knetwerkstoff: AW.', 'H14 heisst kaltverfestigt (1/2-hart), nicht ausgelagert.'], p.p)];
    },
    tipps: () => ['Aufbau: EN AW-Nummer-Zustand.', 'AW = Knetwerkstoff (Halbzeug). Zustand mit Bindestrich hinten.', 'T4 = kalt ausgelagert, T6 = warm ausgelagert.'],
    loesung: (p) => [`<b>EN AW-${AUSH[p.a].nr}-${p.z}</b>`, `Mit chemischen Symbolen: EN AW-${AUSH[p.a].nr} [${AUSH[p.a].k}]-${p.z} (ausführlich) oder EN AW-${AUSH[p.a].k}-${p.z}.`],
  }),

  task({
    id: 'nm18', karte: 'aluminium', stufe: 3, familie: 'fehler',
    title: 'Fehler finden: Bezeichnung erklärt',
    gen: () => ({ f: pick([0, 1, 2, 3]), p: pos() }),
    draw: () => B.alKnet({ nr: '5083', k: 'Al Mg4,5Mn0,7', z: 'H111' }, { frage: [1, 2, 7, 9] }),
    text: () => 'Lea erklärt die Bezeichnung EN AW-5083 [Al Mg4,5Mn0,7]-H111. Welche Aussage ist falsch?',
    asks: (p) => {
      const ok = ['AW heisst: Aluminium-Knetwerkstoff', 'Die 5 vorne heisst: Hauptelement Magnesium', 'Mn0,7 heisst: 0,7 % Mangan (Massenanteil)', 'H111 heisst: geglüht, dann wenig kaltverfestigt'];
      const no = ['AW heisst: Aluminium-Gusswerkstoff', 'Die 5 vorne heisst: Hauptelement Mangan', 'Mn0,7 heisst: 7 % Mangan (Massenanteil)', 'H111 heisst: lösungsgeglüht, warm ausgelagert'];
      const rest = [0, 1, 2, 3].filter((i) => i !== p.f);
      return [wahl('falsche Aussage', [no[p.f], ...rest.map((i) => ok[i])], ['', ...rest.map(() => 'Diese Aussage stimmt.')], p.p)];
    },
    tipps: () => ['Prüfe jeden Baustein einzeln.', 'AW Knet, AC Guss. 5 = Mg. Zahlen = % direkt.', 'H = kaltverfestigt, T = wärmebehandelt.'],
    loesung: (p) => [NM18_WHY[p.f], 'EN AW-5083 [Al Mg4,5Mn0,7]-H111: Knetwerkstoff, Serie 5000 (AlMg), 4,5 % Mg, 0,7 % Mn, geglüht und wenig kaltverfestigt.', 'Die Fachkunde zeigt dieses Beispiel für einen Bootskörper aus meerwasserfester Al-Legierung.'],
  }),

  // ============================================================ Al-Guss, Magnesium, Titan
  task({
    id: 'nm19', karte: 'leicht', stufe: 1, familie: 'bild', src: `${NA} S. 357–358, TB S. 181`,
    title: 'Bild deuten: Bezeichnung eines Al-Gussstücks',
    gen: buch<{ g: number; v: string; z: string; teil: 'ac' | 'gr' | 'v' | 'z'; p: number }>({ g: AL_GUSS.findIndex((g) => g.nr === '42000'), v: 'K', z: 'T6', teil: 'v', p: 0 }, () => ({ g: Math.floor(Math.random() * AL_GUSS.length), v: pick(['S', 'K', 'D', 'L']), z: pick(['F', 'T6']), teil: pick(['ac', 'gr', 'v', 'z'] as const), p: pos() })),
    draw: (p) => B.alGuss({ nr: AL_GUSS[p.g].nr, v: p.v, z: p.z }, { frage: { ac: 1, gr: 2, v: 4, z: 5 }[p.teil] }),
    text: (p) => `Was bedeutet ${{ ac: '«AC»', gr: `«${AL_GUSS[p.g].nr.slice(0, 2)}»`, v: `«-${p.v}»`, z: `«-${p.z}»` }[p.teil]} in EN AC-${AL_GUSS[p.g].nr}-${p.v}-${p.z}?`,
    asks: (p) => {
      if (p.teil === 'ac') return [wahl('AC', ['Aluminium-Gussstück (Gusswerkstoff)', 'Aluminium-Halbzeug (Knetwerkstoff)', 'Aluminium, kaltverfestigt (hart)', 'Aluminium-Legierung mit Kupfer'], ['', 'Knetwerkstoff wäre AW.', 'Kaltverfestigt steht im Zustand (H…).', 'Kupfer steht in der Nummer (21…), nicht in AC.'], p.p)];
      if (p.teil === 'gr') { const g = AL_GUSS[p.g].nr.slice(0, 2); const o = andere(Object.keys(AC_GRUPPE), g, 3); return [wahl('Gruppe', [`Legierungsgruppe ${AC_GRUPPE[g]}`, ...o.map((x) => `Legierungsgruppe ${AC_GRUPPE[x]}`)], ['', ...o.map((x) => `${AC_GRUPPE[x]} hat die Ziffern ${x}.`)], p.p)]; }
      if (p.teil === 'v') { const o = andere(Object.keys(AL_VERFAHREN), p.v, 3); return [wahl('Verfahren', [AL_VERFAHREN[p.v], ...o.map((x) => AL_VERFAHREN[x])], ['', ...o.map((x) => `${AL_VERFAHREN[x]} hat den Buchstaben ${x}.`)], p.p)]; }
      const z = p.z === 'F' ? ['Gusszustand, ohne Nachbehandlung', 'lösungsgeglüht und warm ausgelagert', 'weichgeglüht', 'lösungsgeglüht und kalt ausgelagert'] : ['lösungsgeglüht und warm ausgelagert', 'Gusszustand, ohne Nachbehandlung', 'weichgeglüht', 'lösungsgeglüht und kalt ausgelagert'];
      return [wahl('Zustand', z, ['', p.z === 'F' ? 'Das ist T6.' : 'Das ist F.', 'Das ist O.', 'Das ist T4.'], p.p)];
    },
    tipps: () => ['Lies die Legende. Das «?» zeigt den gesuchten Baustein.', 'AC = Guss, zwei Ziffern = Legierungsgruppe, dann Giessverfahren und Zustand.', 'Giessverfahren: S Sand, K Kokille, D Druck, L Feinguss. Zustand: F Guss, T6 warm ausgelagert.'],
    loesung: (p) => { const G = AL_GUSS[p.g]; return [`EN AC-${G.nr}-${p.v}-${p.z} = ${G.k}:`, `AC = Aluminium-Gussstück, ${G.nr.slice(0, 2)} = Gruppe ${AC_GRUPPE[G.nr.slice(0, 2)]}, ${p.v} = ${AL_VERFAHREN[p.v]}, ${p.z} = ${p.z === 'F' ? 'Gusszustand' : 'lösungsgeglüht, warm ausgelagert'}.`, 'Auf der Zeichnung mit Norm: EN 1706 AC-42000-K-T6 (NA S. 358).']; },
  }),

  task({
    id: 'nm20', karte: 'leicht', stufe: 1, familie: 'begruenden', src: 'nach FK S. 362',
    title: 'Wofür ist EN AC-Al Si12 gut?',
    gen: () => ({ p: pos() }),
    draw: () => B.teil('motorblock', { werkstoff: 'EN AC-Al Si12' }),
    text: () => 'Im Maschinenbau wird meist die Gusslegierung EN AC-Al Si12 verwendet. Warum?',
    asks: (p) => [wahl('Grund', [
      'gut giessbar, für dünnwandige, komplizierte und leichte Teile',
      'sehr gut kalt umformbar, für tiefgezogene Bleche und Dosen',
      'höchste Festigkeit aller Al-Legierungen, für Flugzeugholme',
      'sehr gut elektrisch leitend, für Stromschienen und Kabel',
    ], ['', 'Das ist eine Knetlegierung (z. B. Serie 3000).', 'Die höchste Festigkeit hat die Serie 7000 (AlZnMgCu).', 'Für Leiter nimmt man Rein-Aluminium oder Kupfer.'], p.p)],
    tipps: () => ['AC heisst Guss.', 'Silicium macht Aluminium dünnflüssig.', 'Gut vergiessbar, mittlere Festigkeit (bis etwa 170 N/mm²), korrosionsbeständig.'],
    loesung: () => ['EN AC-Al Si12: 12 % Silicium, gut vergiessbar, mittlere Zugfestigkeit (R_m bis 170 N/mm²), korrosionsbeständig.', 'Für komplizierte, dünnwandige, leichte Teile: Gerätegehäuse, Motorblöcke, Karosserieknoten.'],
  }),

  task({
    id: 'nm21', karte: 'leicht', stufe: 2, familie: 'umgekehrt', src: `${TB} S. 181, NA Tab. 357/1`,
    title: 'Al-Guss: Gruppe aus der Nummer',
    gen: () => ({ g: pick(AL_GUSS), p: pos() }),
    text: (p) => `Auf einer Zeichnung steht EN AC-${p.g.nr}. Zu welcher Legierungsgruppe gehört der Guss?`,
    asks: (p) => { const g = p.g.nr.slice(0, 2); const o = andere(['21', '42', '44', '46', '47', '51', '71'], g, 3); return [wahl('Gruppe', [AC_GRUPPE[g], ...o.map((x) => AC_GRUPPE[x])], ['', ...o.map((x) => `${AC_GRUPPE[x]} beginnt mit ${x}.`)], p.p)]; },
    tipps: () => ['Bei Gussstücken zählen die ersten zwei Ziffern.', 'Erste Ziffer = Hauptelement: 2 Cu, 4 Si, 5 Mg, 7 Zn.', 'Zweite Ziffer = Gruppe, z. B. 42 = Al Si7Mg, 44 = Al Si, 51 = Al Mg.'],
    loesung: (p) => [`${p.g.nr.slice(0, 2)}… = <b>${AC_GRUPPE[p.g.nr.slice(0, 2)]}</b>.`, `EN AC-${p.g.nr} = EN AC-${p.g.k}. Verwendung: ${p.g.verw}.`],
  }),

  task({
    id: 'nm22', karte: 'leicht', stufe: 1, familie: 'begruenden', src: 'nach FK S. 363',
    title: 'Magnesiumspäne brennen',
    gen: () => ({ p: pos() }),
    draw: () => B.teil('gehaeuse', { werkstoff: 'EN-MCMgAl8Zn1' }),
    text: () => 'Beim Fräsen eines Magnesium-Gehäuses entzünden sich die Späne. Wie wird gelöscht?',
    asks: (p) => [wahl('Löschen', [
      'mit einem Feuerlöscher der Brandklasse D, nie mit Wasser',
      'mit viel Wasser, damit die Späne schnell abkühlen',
      'mit einem Feuerlöscher der Brandklasse B (Schaum)',
      'mit Kühlschmierstoff aus der Maschine überfluten',
    ], ['', 'Warnung: Wasser verstärkt einen Metallbrand. Es kann zu einer Explosion kommen.', 'Klasse B ist für brennende Flüssigkeiten.', 'Kühlschmierstoff ist meist wasserhaltig. Gefährlich.'], p.p)],
    tipps: () => ['Magnesium ist ein brennbares Metall.', 'Metallbrände haben eine eigene Brandklasse.', 'Brandklasse D. Wasser ist verboten.'],
    loesung: () => ['Mg-Späne können sich beim Spanen entzünden. Schutzmassnahmen treffen.', 'Löschen nur mit Feuerlöschern der <b>Brandklasse D</b>, nie mit Wasser.'],
  }),

  task({
    id: 'nm23', karte: 'leicht', stufe: 2, familie: 'rechnen', src: `${TB} S. 185`,
    title: 'Magnesium-Knetlegierung: Zugfestigkeit aus F',
    gen: buch({ i: 0, f: 20 }, () => { const i = Math.floor(Math.random() * MG_KNET.length); return { i, f: pick(MG_KNET[i].f) }; }),
    text: (p) => `Eine Stange ist bezeichnet mit ${MG_KNET[p.i].k} F${p.f} (Werkstoffnummer ${MG_KNET[p.i].nr}). Welche Zugfestigkeit R_m hat sie?`,
    asks: (p) => [{ k: 'R_m', unit: 'N/mm²', v: rmAusF(p.f), exakt: true, d: 0 }],
    fehler: (p) => [{ ask: 0, v: p.f, msg: 'Die Zahl nach F muss noch mal 10 gerechnet werden.' }],
    tipps: () => ['Die Zahl nach F ist eine Kennzahl für die Festigkeit.', 'R_m = 10 · Zahl nach F (in N/mm²).', `Beispiel TB: F20 → R_m = 10 · 20 = 200 N/mm².`],
    loesung: (p) => [`${FOZ} R_m = 10 · Kennzahl`, `R_m = 10 · ${p.f} = <b>${rmAusF(p.f)} N/mm²</b>`, 'Gleiches System wie bei den alten Bezeichnungen (DIN 1700): F45 = 450 N/mm².'],
  }),

  task({
    id: 'nm24', karte: 'leicht', stufe: 1, familie: 'begruenden', src: `${FK} S. 363, Nr. 4`,
    title: 'Titan: Eigenschaften und Grenzen',
    gen: () => ({ v: pick(['teuer', 'ti1'] as const), p: pos() }),
    draw: (p) => (p.v === 'ti1' ? B.teil('prothese', { werkstoff: 'Ti1' }) : B.teil('schaufel', { werkstoff: 'TiAl6V4' })),
    text: (p) => (p.v === 'teuer' ? 'Titan ist leicht, fest, zäh und korrosionsbeständig. Warum baut man nicht alle Maschinenteile aus Titan?' : 'Warum nimmt man für eine Hüftprothese unlegiertes Titan (Ti1)?'),
    asks: (p) => (p.v === 'teuer'
      ? [wahl('Grund', ['Titan ist ein teurer Werkstoff', 'Titan rostet an feuchter Luft', 'Titan ist schwerer als Stahl', 'Titan ist zu weich für Bauteile'], ['', 'Titan ist sehr korrosionsbeständig.', 'Titan (4,5 kg/dm³) ist rund 40 % leichter als Stahl.', 'TiAl6V4 ist etwa so fest wie Vergütungsstahl (R_m bis 1000 N/mm²).'], p.p)]
      : [wahl('Grund', ['korrosionsbeständig und leicht, gut verträglich', 'sehr gut giessbar und billig, leicht zu ersetzen', 'leitet Strom gut, darum keine Ladung im Körper', 'weich und dämpfend wie ein Kunststoff'], ['', 'Titan ist nicht billig und nicht besonders gut giessbar.', 'Die Leitfähigkeit spielt hier keine Rolle.', 'Titan ist ein fester, zäher Metallwerkstoff.'], p.p)]),
    tipps: () => ['Dichte 4,5 kg/dm³, hohe Festigkeit, korrosionsbeständig.', 'Ein Nachteil steht in der Fachkunde.', 'Titan ist teuer. Ti1 für Medizintechnik, TiAl6V4 für Flugzeuge.'],
    loesung: () => ['Titan: ρ ≈ 4,5 kg/dm³ (rund 40 % leichter als Stahl), hohe Festigkeit, Zähigkeit, Korrosionsbeständigkeit. Nachteil: teuer.', 'Ti1 (unlegiert): Medizintechnik, z. B. Hüftprothesen. TiAl6V4 (R_m bis 1000 N/mm²): hoch belastete Flugzeugteile.'],
  }),

  // ============================================================ Kupfer
  task({
    id: 'nm25', karte: 'kupfer', stufe: 1, familie: 'bild', src: 'nach FK S. 364 (Bild 1), NA S. 348',
    title: 'Bild deuten: Kurzname einer Kupferlegierung',
    gen: buch({ k: 'CuZn38Mn1Al', z: 'R420', teil: 1, p: 3 }, () => {
      const k = pick(['CuZn38Mn1Al', 'CuZn36Pb3', 'CuSn8P', 'CuZn40Mn1Pb1', 'CuAl10Ni5Fe4', 'CuNi18Zn20', 'CuZn37', 'CuSn6']);
      const z = pick(['R360', 'R420', 'R500', 'H160', 'Y450']);
      const n = B.cuSegs(k, { z }).length;
      return { k, z, teil: pick([1, n - 1]), p: pos() };
    }),
    draw: (p) => B.cuName(p.k, { z: p.z }, { frage: p.teil }),
    text: (p) => { const s = B.cuSegs(p.k, { z: p.z })[p.teil]; return `Was bedeutet «${s.t.replace(/^-/, '')}» in ${p.k}-${p.z}?`; },
    asks: (p) => {
      const segs = B.cuSegs(p.k, { z: p.z });
      if (p.teil === segs.length - 1) return [wahl('Zustand', zustandCuOpts(p.z), ['', 'Ein anderer Kennbuchstabe.', 'Ein anderer Kennbuchstabe.', 'Ein anderer Kennbuchstabe.'], p.p)];
      const a = liesCu(p.k).anteile[0];
      const n = B.NAME[a.sym];
      const v = B.NAME[a.sym === 'Zn' ? 'Sn' : a.sym === 'Sn' ? 'Zn' : a.sym === 'Ni' ? 'Zn' : 'Ni'];
      return [wahl('Gehalt', [`${k2(a.gehalt!)} % ${n}`, `${k2(a.gehalt! / 10)} % ${n}`, `${k2(100 - a.gehalt!)} % ${n}`, `${k2(a.gehalt!)} % ${v}`],
        ['', 'Nicht durch 10 teilen. Der Gehalt steht direkt in %.', `${k2(100 - a.gehalt!)} % wäre ungefähr der Kupferanteil, nicht der Gehalt von ${a.sym}.`, 'Falsches Element: Symbol genau lesen.'], p.p)];
    },
    tipps: () => ['Cu vorne ist das Basismetall.', 'Dann folgen die Elemente mit Gehalt in % (fallend).', 'Hinten mit Bindestrich: Zustand, z. B. R = Mindestzugfestigkeit.'],
    loesung: (p) => [`${p.k}-${p.z}: ${B.cuSegs(p.k, { z: p.z }).filter((s) => s.label).map((s) => `${s.t.replace(/^-/, '')} = ${s.label}`).join('; ')}.`, 'Die Fachkunde schreibt das Beispiel ohne Bindestrich: CuZn38Mn1AlR420. TB und NA setzen einen Bindestrich vor den Zustand.'],
  }),

  task({
    id: 'nm26', karte: 'kupfer', stufe: 1, familie: 'rechnen', src: `${TB} S. 187–189`,
    title: 'Wie viel Kupfer steckt drin?',
    gen: buch({ k: 'CuZn36Pb3' }, () => ({ k: pick(CU_REST).k })),
    draw: (p) => B.cuName(p.k),
    text: (p) => `Wie viel % Kupfer enthält ${p.k}? Nimm an, dass es keine weiteren Elemente gibt.`,
    asks: (p) => [{ k: 'Cu', unit: '%', v: liesCu(p.k).rest!, exakt: true, d: 1 }],
    fehler: (p) => [{ ask: 0, v: liesCu(p.k).anteile[0].gehalt!, msg: 'Das ist der Gehalt des ersten Legierungselements, nicht der Kupferanteil.' }],
    tipps: () => ['Cu hat keine Zahl. Kupfer ist der Rest.', 'Alle Gehalte zusammenzählen.', 'Cu = 100 % minus Summe der Gehalte.'],
    loesung: (p) => { const L = liesCu(p.k); return [eq('w_Cu = w_ges − Σw_Leg'), `w_Cu = 100 % − (${L.anteile.map((a) => `${k2(a.gehalt!)} %`).join(' + ')}) = <b>${k2(L.rest!)} %</b>`]; },
  }),

  task({
    id: 'nm27', karte: 'kupfer', stufe: 2, familie: 'bild', src: `${TB} S. 187, NA S. 347`,
    title: 'Bild deuten: Werkstoffnummer von Kupfer',
    gen: buch({ c: 'CW617N', teil: 3, p: 1 }, () => ({ c: pick(CU.filter((x) => x.fam !== 'cu')).nr, teil: pick([1, 3]), p: pos() })),
    draw: (p) => B.cuNr(p.c, { frage: p.teil }),
    text: (p) => `Was bedeutet der Buchstabe «${p.teil === 1 ? p.c[1] : p.c[5]}» in der Werkstoffnummer ${p.c}?`,
    asks: (p) => {
      const N = liesCuNr(p.c);
      if (p.teil === 1) { const o = ['W', 'C', 'B', 'F'].filter((x) => x !== N.form); return [wahl('Form', [CU_FORM[N.form], ...o.map((x) => CU_FORM[x])], ['', ...o.map((x) => `Das wäre ${x}.`)], p.p % 4)]; }
      const namen = [...new Set(CU_GRUPPEN.map((g) => g.name))].filter((n) => n !== N.gruppe.name && !n.startsWith('Kupfer,') && n !== 'Kupfer');
      const o = mischen(namen).slice(0, 3);
      return [wahl('Gruppe', [N.gruppe.name, ...o], ['', ...o.map((x) => `Das hat den Buchstaben ${CU_GRUPPEN.find((g) => g.name === x)!.b}.`)], p.p)];
    },
    tipps: () => ['Die Nummer hat 6 Zeichen: C, Form, 3 Ziffern, Gruppe.', 'Form: W Knet, C Guss, B Block. Die Ziffern haben keine Bedeutung.', 'Gruppe: G CuAl, H CuNi, J CuNiZn, K CuSn, L/M CuZn, N/P CuZnPb, R/S CuZn-Mehrstoff.'],
    loesung: (p) => { const N = liesCuNr(p.c); const k = CU.find((x) => x.nr === p.c)!.k; return [`${p.c} = ${k}:`, `C = Kupferwerkstoff, ${N.form} = ${CU_FORM[N.form]}, ${N.zaehl} = Zählnummer, ${N.b} = ${N.gruppe.name}.`]; },
  }),

  task({
    id: 'nm28', karte: 'kupfer', stufe: 2, familie: 'umgekehrt', src: `${TB} S. 187–189`,
    title: 'Welcher Kennbuchstabe passt?',
    gen: () => ({ c: pick(CU_KNET), p: pos() }),
    text: (p) => `Die Kupfer-Knetlegierung ${p.c.k} hat die Zählnummer ${p.c.nr.slice(2, 5)}. Wie lautet die ganze Werkstoffnummer?`,
    asks: (p) => {
      const b = p.c.nr[5];
      const o = andere(['G', 'H', 'J', 'K', 'L', 'N', 'R'], b === 'M' ? 'L' : b === 'P' ? 'N' : b === 'S' ? 'R' : b, 3);
      return [wahl('Nummer', [p.c.nr, ...o.map((x) => `CW${p.c.nr.slice(2, 5)}${x}`)], ['', ...o.map((x) => `${x} = ${cuGruppe(x).name}.`)], p.p)];
    },
    tipps: () => ['Knetwerkstoff: CW. Dann die Zählnummer.', 'Der letzte Buchstabe sagt die Legierungsgruppe.', 'K CuSn, L CuZn Zweistoff, N CuZnPb, R CuZn Mehrstoff, G CuAl, J CuNiZn.'],
    loesung: (p) => [`${p.c.k}: ${CU_FAMN(p.c.k)} → Buchstabe ${p.c.nr[5]}.`, `<b>${p.c.nr}</b>. Die Zählnummer ${p.c.nr.slice(2, 5)} liegt im Bereich ${cuGruppe(p.c.nr[5]).von}–${cuGruppe(p.c.nr[5]).bis}.`],
  }),

  task({
    id: 'nm29', karte: 'kupfer', stufe: 2, familie: 'begruenden', src: `${NA} Tab. 348/1, TB S. 187`,
    title: 'Zustandsbezeichnung bei Kupfer',
    gen: () => ({ z: pick(['R360', 'R500', 'R620', 'H160', 'H085', 'Y450', 'A007']), k: pick(['CuZn37', 'CuZn39Pb3', 'CuSn6', 'CuZn31Si']), p: pos() }),
    text: (p) => `Eine Stange ist bestellt als ${p.k}-${p.z}. Was legt «${p.z}» fest?`,
    asks: (p) => [wahl('Zustand', zustandCuOpts(p.z), ['', 'Anderer Kennbuchstabe.', 'Anderer Kennbuchstabe.', 'Anderer Kennbuchstabe.'], p.p)],
    tipps: () => ['Der Buchstabe sagt, welche Eigenschaft garantiert ist.', 'R Zugfestigkeit, H Härte, Y 0,2-%-Dehngrenze, A Bruchdehnung.', 'Die Zahl ist der Mindestwert.'],
    loesung: (p) => { const b = p.z[0], n = Number(p.z.slice(1)); return [`${p.z}: <b>${{ R: `Mindestzugfestigkeit R_m = ${n} N/mm²`, H: `Mindesthärte ${n} HV`, Y: `0,2-%-Dehngrenze mindestens ${n} N/mm²`, A: `Bruchdehnung A mindestens ${n} %` }[b]}</b>.`, 'Weitere: D gezogen (ohne Werte), M wie gefertigt (ohne Werte), G Korngrösse, B Federbiegegrenze.']; },
  }),

  task({
    id: 'nm30', karte: 'kupfer', stufe: 1, familie: 'umgekehrt', src: `${FK} S. 366, Nr. 2; TB S. 186`,
    title: 'Messing, Bronze oder was?',
    gen: () => ({ c: pick(CU.filter((x) => x.fam !== 'cu' && x.fam !== 'cuni')), p: pos() }),
    text: (p) => `Zu welcher Gruppe gehört ${p.c.k}?`,
    asks: (p) => {
      const g = grob(p.c.fam);
      const alle = ['Kupfer-Zink-Legierung (Messing)', 'Kupfer-Zinn-Legierung (Bronze)', 'Kupfer-Aluminium-Legierung', 'Kupfer-Nickel-Zink (Neusilber)'];
      const rest = alle.filter((x) => x !== g);
      return [wahl('Gruppe', [g, ...rest], ['', ...rest.map((x) => `${x}: anderes erstes Legierungselement.`)], p.p)];
    },
    tipps: () => ['Das erste Element nach Cu bestimmt die Gruppe.', 'Zn = Messing (goldgelb), Sn = Bronze (goldbraun).', 'Al = Kupfer-Aluminium, Ni mit Zn = Neusilber (silberfarbig).'],
    loesung: (p) => [`${p.c.k}: erstes Element nach Cu ist ${liesCu(p.c.k).anteile[0].sym} → <b>${grob(p.c.fam)}</b>.`, `Typische Verwendung: ${p.c.verw}.`],
  }),

  task({
    id: 'nm31', karte: 'kupfer', stufe: 2, familie: 'begruenden', src: `${FK} S. 366, Nr. 3; FK S. 364–365`,
    title: 'Den passenden Kupferwerkstoff wählen',
    gen: () => ({ i: Math.floor(Math.random() * CU_WAHL.length), p: pos() }),
    text: (p) => `Welcher Werkstoff passt für: ${CU_WAHL[p.i][0]}?`,
    asks: (p) => {
      const o = andere(CU_WAHL.map((_, j) => j), p.i, 3);
      return [wahl('Werkstoff', [CU_WAHL[p.i][1], ...o.map((j) => CU_WAHL[j][1])], ['', ...o.map((j) => `${CU_WAHL[j][1]}: ${CU_WAHL[j][2]}`)], p.p)];
    },
    tipps: () => ['Was muss der Werkstoff hier vor allem können?', 'Cu-ETP leitet, CuSn gleitet, CuZnPb spant, CuAl widersteht Meerwasser.', 'CuNi44 (Konstantan): Widerstand ändert sich kaum mit der Temperatur.'],
    loesung: (p) => [`<b>${CU_WAHL[p.i][1]}</b>: ${CU_WAHL[p.i][2]}`],
  }),

  task({
    id: 'nm32', karte: 'kupfer', stufe: 3, familie: 'fehler', src: `${TB} S. 181, 187; NA S. 346, 358`,
    title: 'Fehler finden: Giessverfahren verwechselt',
    gen: () => ({ f: Math.floor(Math.random() * GUSS_FALSCH.length), p: pos() }),
    text: () => 'Ein Kollege schreibt Bezeichnungen für Gussstücke. Welche Bezeichnung ist falsch geschrieben?',
    asks: (p) => {
      const [falsch] = GUSS_FALSCH[p.f];
      const ok = mischen(GUSS_OK).slice(0, 3);
      return [wahl('falsch', [falsch, ...ok], ['', ...ok.map(() => 'Diese Bezeichnung stimmt.')], p.p)];
    },
    tipps: () => ['Aluminium und Kupfer haben verschiedene Buchstaben für das Giessverfahren.', 'Al: S Sand, K Kokille, D Druck, L Fein.', 'Cu: GS Sand, GM Kokille, GZ Schleuder, GC Strang, GP Druck.'],
    loesung: (p) => [`Falsch: <b>${GUSS_FALSCH[p.f][0]}</b>. ${GUSS_FALSCH[p.f][1]}`, 'Al-Guss (EN 1706): S, K, D, L. Kupfer-Guss (EN 1982): GS, GM, GZ, GC, GP.'],
  }),

  task({
    id: 'nm33', karte: 'kupfer', stufe: 2, familie: 'begruenden', src: 'nach FK S. 365, TB S. 187',
    title: 'Alte und neue Schreibweise: G-CuSn12Pb',
    gen: () => ({ p: pos() }),
    draw: () => B.teil('lager', { werkstoff: 'G-CuSn12Pb' }),
    text: () => 'Die Fachkunde nennt für Gleitlagerschalen G-CuSn12Pb. Was bedeutet das G vorne?',
    asks: (p) => [wahl('G', ['Gusswerkstoff, Sandguss (alte Schreibweise)', 'Grauguss, also Eisen als Basismetall', 'gezogen, ohne festgelegte Werte', 'geglüht und darum besonders weich'], [
      '', 'Das Basismetall ist Kupfer (Cu steht im Namen).', 'Gezogen ist beim Zustand D (neue Norm).', 'Geglüht hiess früher g (klein) am Ende.',
    ], p.p)],
    tipps: () => ['Die Fachkunde nutzt hier noch das alte System (DIN 1700).', 'Vorangestellte Buchstaben sagen die Gussart: G, GD, GK, GZ.', 'Neue Schreibweise (EN): CuSn12-C oder CuSn11Pb2-C, Verfahren hinten (GS).'],
    loesung: () => ['G-CuSn12Pb: G = Sandguss (alte DIN 1700), 12 % Zinn, etwas Blei. Verschleissfest, gute Notlaufeigenschaften.', 'Neu nach EN 1982: Guss mit «-C» hinten, z. B. CuSn12-C, Verfahren als Zusatz: CuSn11Pb2-C-GS. Beide Schreibweisen kommen in den Büchern vor.'],
  }),

  // ============================================================ Sinterwerkstoffe
  task({
    id: 'nm34', karte: 'sinter', stufe: 1, familie: 'bild', src: `${FK} S. 368, Nr. 1`,
    title: 'Bild deuten: Herstellung von Sinterteilen',
    gen: () => ({ i: pick([0, 1, 2, 3]), p: pos() }),
    draw: (p) => B.sinterAblauf({ frage: p.i }),
    text: () => 'Welcher Fertigungsschritt fehlt?',
    asks: (p) => {
      const n = ['Pulver mischen', 'Pressen', 'Sintern', 'Nachbehandeln'];
      const o = n.filter((_, j) => j !== p.i);
      return [wahl('Schritt', [n[p.i], ...o], ['', ...o.map((x) => `${x} ist ein anderer Schritt.`)], p.p)];
    },
    tipps: () => ['Die Beschreibung neben dem «?» hilft.', 'Reihenfolge: Pulver mischen, Pressen, Sintern, Nachbehandeln.', 'Sintern = Glühen im Ofen unter der Schmelztemperatur.'],
    loesung: () => ['1. Pulver mischen (mit Gleitmittel). 2. Pressen zum Pressling. 3. Sintern im Ofen unter der Schmelztemperatur. 4. Nachbehandeln (Kalibrieren, Pressschmieden, Tränken).'],
  }),

  task({
    id: 'nm35', karte: 'sinter', stufe: 1, familie: 'bild', src: `${TB} S. 191, NA S. 362–364`,
    title: 'Bild deuten: Kurzname eines Sintermetalls',
    gen: buch({ k: 'SINT-D10', teil: 1, p: 2 }, () => ({ k: pick(SINT.filter((s) => !s.k.includes('AF'))).k, teil: pick([1, 2]), p: pos() })),
    draw: (p) => B.sint(p.k, { frage: p.teil }),
    text: (p) => { const S = liesSint(p.k); return `Was bedeutet ${p.teil === 1 ? `der Buchstabe «${S.klasse}»` : `die erste Ziffer «${S.z1}»`} in ${p.k}?`; },
    asks: (p) => {
      const S = liesSint(p.k);
      if (p.teil === 1) { const o = andere(S_KLASSEN.filter((x) => x !== 'AF'), S.klasse, 3); return [wahl('Klasse', [kl(S.klasse), ...o.map(kl)], ['', ...o.map((x) => `Das ist Klasse ${x}.`)], p.p)]; }
      const o = andere([0, 1, 3, 4, 5, 7], S.z1, 3);
      return [wahl('Ziffer', [S_ZIFFER[S.z1], ...o.map((x) => S_ZIFFER[x])], ['', ...o.map((x) => `Das ist die Ziffer ${x}.`)], p.p)];
    },
    tipps: () => ['SINT-, dann Klasse (Buchstabe), dann zwei Ziffern.', 'Klasse = Raumerfüllung: A 75 %, B 80 %, C 85 %, D 90 %, E 94 %.', '1. Ziffer = Zusammensetzung: 0 Eisen, 1 Stahl mit Cu, 5 Bronze, 7 Aluminium.'],
    loesung: (p) => { const S = liesSint(p.k); return [`${p.k}: Klasse ${S.klasse} = R_x ${S.rxText} % (Porenraum ${S.poren} %), ${S.verw}.`, `1. Ziffer ${S.z1}: ${S_ZIFFER[S.z1]}. 2. Ziffer: weitere Unterscheidung.`, 'Schreibweise nach Normen-Auszug: «SINT-D10» (gilt). Das Tabellenbuch schreibt «Sint-D 10».']; },
  }),

  task({
    id: 'nm36', karte: 'sinter', stufe: 2, familie: 'rechnen', src: 'eigene Aufgabe, Klassen TB S. 191, NA Tab. 363/1',
    title: 'Wie viel Öl fasst das Sinterlager?',
    gen: buch<{ kl: SKlasse; D: number; d: number; l: number }>({ kl: 'A', D: 30, d: 20, l: 25 }, () => { const d = pick([10, 12, 16, 20, 25, 30]); return { kl: pick(['A', 'B', 'C'] as SKlasse[]), d, D: d + pick([6, 8, 10, 12]), l: pick([10, 15, 20, 25, 30]) }; }),
    draw: (p) => B.koerper({ form: 'buchse', D: p.D, d: p.d, l: p.l, werkstoff: `SINT-${p.kl}50`, fill: '#c99a5c' }),
    text: (p) => `Eine Lagerbuchse aus SINT-${p.kl}50 (Raumerfüllung R_x = ${S_KLASSE[p.kl].rx} %) misst ⌀${p.D} / ⌀${p.d} × ${p.l} mm. Alle Poren sind mit Öl gefüllt. a) Porenraum in %, b) Ölvolumen in cm³.`,
    asks: (p) => [{ k: 'a) Porenraum', unit: '%', v: porenraum(S_KLASSE[p.kl].rx), exakt: true, d: 0 }, { k: 'b) V_Öl', unit: 'cm³', v: (porenraum(S_KLASSE[p.kl].rx) / 100) * vBuchse(p.D, p.d, p.l), d: 3 }],
    fehler: (p) => [{ ask: 1, v: (S_KLASSE[p.kl].rx / 100) * vBuchse(p.D, p.d, p.l), msg: 'Das ist das Metallvolumen. Öl ist nur in den Poren.' }],
    tipps: () => ['Porenraum = 100 % − Raumerfüllung.', 'Volumen der Buchse: V = π · (D² − d²) : 4 · l.', 'V_Öl = Porenraum · V.'],
    loesung: (p) => {
      const V = vBuchse(p.D, p.d, p.l), P = porenraum(S_KLASSE[p.kl].rx);
      return [`a) Porenraum = 100 % − ${S_KLASSE[p.kl].rx} % = <b>${P} %</b>`, `V = π · ((${fmt(p.D / 10, 1)} cm)² − (${fmt(p.d / 10, 1)} cm)²) : 4 · ${fmt(p.l / 10, 1)} cm = ${k2(V)} cm³`, eq('V_Öl = Porenraum · V'), `b) V_Öl = ${fmt(P / 100, 2)} · ${k2(V)} cm³ = <b>${fmt((P / 100) * V, 3)} cm³</b>`];
    },
  }),

  task({
    id: 'nm37', karte: 'sinter', stufe: 2, familie: 'rechnen', src: 'eigene Aufgabe, NA Tab. 364/2, TB S. 191',
    title: 'Dichte und Masse eines Sinterteils',
    gen: buch<{ kl: SKlasse; V: number }>({ kl: 'D', V: 20 }, () => ({ kl: pick(['B', 'C', 'D', 'E'] as SKlasse[]), V: rng(8, 60, 2) })),
    draw: (p) => B.poren(p.kl),
    text: (p) => `Ein Zahnrad aus Sinterstahl der Klasse ${p.kl} (R_x = ${S_KLASSE[p.kl].rx} %) hat ein Volumen von ${p.V} cm³. Vollstahl hat ρ = 7,85 kg/dm³. a) Dichte des Sinterstahls, b) Masse des Zahnrads in g.`,
    asks: (p) => { const r = rhoSinter(S_KLASSE[p.kl].rx, 7.85); return [{ k: 'a) ρ', unit: 'kg/dm³', v: r, d: 2 }, { k: 'b) m', unit: 'g', v: masse(r, p.V) }]; },
    fehler: (p) => [{ ask: 1, v: masse(7.85, p.V), msg: 'Das wäre massiver Stahl. Das Sinterteil hat Poren.' }],
    tipps: () => ['Nur R_x des Volumens ist Metall.', 'ρ_Sinter = R_x · ρ_voll.', 'Dann m = ρ · V (g/cm³ · cm³ = g).'],
    loesung: (p) => { const r = rhoSinter(S_KLASSE[p.kl].rx, 7.85); return [eq('ρ = R_x · ρ_voll'), `a) ρ = ${fmt(S_KLASSE[p.kl].rx / 100, 2)} · 7,85 kg/dm³ = <b>${k2(r)} kg/dm³</b>`, eq('m = ρ · V'), `b) m = ${k2(r)} g/cm³ · ${p.V} cm³ = <b>${fmt(masse(r, p.V), 1)} g</b>`, p.kl === 'D' ? 'Vergleich NA: SINT-D10 hat 6,8 … 7,2 g/cm³. Passt.' : 'Je höher die Klasse, desto dichter und fester das Teil.']; },
  }),

  task({
    id: 'nm38', karte: 'sinter', stufe: 2, familie: 'begruenden', src: `${FK} S. 368, Nr. 3`,
    title: 'Vorteile und Nachteile der Sintertechnik',
    gen: () => ({ art: pick(['vor', 'nach'] as const), p: pos() }),
    text: (p) => `Welche Aussage ist ein ${p.art === 'vor' ? 'Vorteil' : 'Nachteil'} der Sintertechnik?`,
    asks: (p) => {
      const V = mischen(['einbaufertige, günstige Massenteile', 'kaum Nacharbeit nötig', 'poröse und dichte Teile möglich', 'Eigenschaften durch Pulvermischung wählbar']);
      const N = mischen(['teure Pressformen, nur für Massenteile', 'begrenzte Grösse der Werkstücke', 'teure Pressen mit grosser Kraft', 'keine höchstbelastbaren Bauteile']);
      const [r, f] = p.art === 'vor' ? [V, N] : [N, V];
      return [wahl(p.art === 'vor' ? 'Vorteil' : 'Nachteil', [r[0], f[0], f[1], f[2]], ['', ...[0, 1, 2].map(() => `Das ist ein ${p.art === 'vor' ? 'Nachteil' : 'Vorteil'}.`)], p.p)];
    },
    tipps: () => ['Denke an Stückzahl und Werkzeugkosten.', 'Vorteile: einbaufertig, wenig Nacharbeit, Poren wählbar.', 'Nachteile: teure Formen und Pressen, kleine Teile, begrenzt belastbar.'],
    loesung: () => ['Vorteile: einbaufertige, preisgünstige Massenteile, kaum Nacharbeit, poröse oder dichte Teile, Werkstoff durch Pulvermischung wählbar.', 'Nachteile: teure Pressformen (nur für Massenteile), begrenzte Grösse, teure Pressen, keine höchstbelasteten Teile.'],
  }),

  task({
    id: 'nm39', karte: 'sinter', stufe: 1, familie: 'begruenden', src: `${FK} S. 368, Nr. 4`,
    title: 'Warum ist ein Sinter-Gleitlager wartungsfrei?',
    gen: () => ({ p: pos() }),
    draw: () => B.teil('sinterlager', { werkstoff: 'SINT-A50' }),
    text: () => 'Warum muss man ein Gleitlager aus Sinterbronze nicht nachschmieren?',
    asks: (p) => [wahl('Grund', [
      'Die Poren sind mit Öl getränkt, es tritt beim Erwärmen aus',
      'Die Bronze ist so hart, dass sie sich gar nicht abnützt',
      'Die Bohrung ist mit einer dünnen Kunststoffschicht belegt',
      'Die Welle läuft auf kleinen Stahlkugeln statt zu gleiten',
    ], ['', 'Auch Bronze nützt sich ab. Ohne Schmierung würde sie fressen.', 'Das wäre ein Verbundlager, kein Sinterlager.', 'Das wäre ein Wälzlager.'], p.p)],
    tipps: () => ['Sinterteile haben Poren.', 'Die Poren werden unter Druck mit Öl gefüllt (Tränken).', 'Das Lager erwärmt sich, Öl tritt aus und schmiert.'],
    loesung: () => ['Die Poren werden unter Druck mit flüssigem Schmiermittel getränkt.', 'Im Betrieb erwärmt sich das Lager, das Öl tritt aus und schmiert. Darum ist es lange selbstschmierend und wartungsfrei.'],
  }),

  task({
    id: 'nm40', karte: 'sinter', stufe: 2, familie: 'begruenden', src: 'nach FK S. 368',
    title: 'Woraus bestehen Hartmetalle?',
    gen: () => ({ p: pos() }),
    text: () => 'Hartmetall-Schneidplatten werden gesintert. Woraus bestehen sie?',
    asks: (p) => [wahl('Hartmetall', [
      'harte Carbide (z. B. WC) und Bindemetall Cobalt',
      'harte Carbide (z. B. WC) und Bindemetall Kupfer',
      'Schnellarbeitsstahl-Pulver und Bindemetall Cobalt',
      'Aluminiumoxid (Al₂O₃) und Bindemetall Nickel',
    ], ['', 'Das Bindemetall ist meist Cobalt, nicht Kupfer.', 'PM-Werkzeugstahl ist ein anderer Sinterwerkstoff, kein Hartmetall.', 'Aluminiumoxid ist Schneidkeramik, ohne Bindemetall.'], p.p)],
    tipps: () => ['Hartmetall ist ein Verbundwerkstoff.', 'Hart: Carbidteilchen. Zäh: ein Bindemetall.', 'Wolframcarbid WC und Cobalt. Beim Flüssigsintern schmilzt das Cobalt.'],
    loesung: () => ['Hartmetall: feinkörnige, harte Carbidteilchen (z. B. Wolframcarbid WC) in einem zähen Bindemetall, meist Cobalt.', 'Herstellung durch Flüssigsintern: Das Cobalt schmilzt und verbindet die Carbide.'],
  }),

  task({
    id: 'nm41', karte: 'sinter', stufe: 3, familie: 'schaetzen', src: 'nach FK S. 367, Schmelzpunkte TB S. 124',
    title: 'Kopfrechnen: Sintertemperatur',
    gen: () => ({ m: pick([{ n: 'Sinterstahl (Eisen)', t: 1536 }, { n: 'Sinterkupfer', t: 1083 }, { n: 'Sinternickel', t: 1455 }]) }),
    text: (p) => `Gesintert wird etwa 25 % unter der Schmelztemperatur. Schätze die Sintertemperatur für ${p.m.n} (Schmelztemperatur ${p.m.t} °C).`,
    asks: (p) => [{ k: 'ϑ_Sinter', unit: '°C', v: p.m.t * 0.75, tol: 0.05, d: 0 }],
    fehler: (p) => [{ ask: 0, v: p.m.t * 0.25, msg: 'Das sind die 25 %, die man abzieht. Gesucht ist der Rest (75 %).' }, { ask: 0, v: p.m.t - 25, msg: 'Nicht 25 °C, sondern 25 % abziehen.' }],
    tipps: () => ['25 % weniger heisst 75 % der Schmelztemperatur.', 'Ein Viertel abziehen: t − t : 4.', `Beispiel: 1200 °C − 300 °C = 900 °C.`],
    loesung: (p) => [`${FOZ} ϑ_Sinter = ϑ_Schmelz − ϑ_Schmelz : 4`, `${p.m.t} °C − ${fmt(p.m.t / 4, 0)} °C ≈ <b>${fmt(p.m.t * 0.75, 0)} °C</b>`, 'Fachkunde: Sinterstahl bei 1000 °C bis 1300 °C. Das Metall schmilzt nicht, die Körner verschweissen durch Diffusion.'],
  }),

  // ============================================================ Werkstoff wählen
  task({
    id: 'nm42', karte: 'wahl', stufe: 2, familie: 'bild', src: 'nach FK S. 362–368, TB S. 177–191',
    title: 'Bauteil: Welcher Werkstoff gehört aufs Schild?',
    gen: () => ({ t: pick(Object.keys(WAHL) as B.Teil[]), p: pos() }),
    draw: (p) => B.teil(p.t),
    text: (p) => `Welcher Werkstoff passt am besten zum Bauteil «${B.TEIL[p.t]}»?`,
    asks: (p) => {
      const o = andere(Object.keys(WAHL) as B.Teil[], p.t, 12).filter((x) => WAHL[x][0] !== WAHL[p.t][0]).slice(0, 3);
      return [wahl('Werkstoff', [WAHL[p.t][0], ...o.map((x) => WAHL[x][0])], ['', ...o.map((x) => `${WAHL[x][0]}: ${WAHL[x][1]}`)], p.p)];
    },
    tipps: () => ['Was muss das Teil können: leicht, leitend, gleitend, korrosionsbeständig, porös?', 'Leichtbau: Al, Mg, Ti. Strom: Cu. Gleiten: Bronze, Sinterbronze. Spanen: Messing mit Blei.', 'Lies die Notiz neben dem Bauteil.'],
    loesung: (p) => [`<b>${WAHL[p.t][0]}</b>: ${WAHL[p.t][1]}`],
    loesungsbild: (p) => B.teil(p.t, { werkstoff: WAHL[p.t][0] }),
  }),

  task({
    id: 'nm43', karte: 'wahl', stufe: 3, familie: 'fehler',
    title: 'Fehler finden: falscher Werkstoff auf dem Schild',
    gen: () => ({ i: Math.floor(Math.random() * FALSCH.length), p: pos() }),
    draw: (p) => B.teil(FALSCH[p.i].t, { werkstoff: FALSCH[p.i].w }),
    text: (p) => `Auf der Zeichnung für «${B.TEIL[FALSCH[p.i].t]}» steht ${FALSCH[p.i].w}. Der Meister sagt: «Falscher Werkstoff.» Warum?`,
    asks: (p) => { const F = FALSCH[p.i]; return [wahl('Grund', [F.r, ...F.f], ['', ...F.f.map(() => 'Das stimmt nicht für diesen Werkstoff.')], p.p)]; },
    tipps: () => ['Was braucht das Bauteil? Was kann der Werkstoff nicht?', 'Lies im Tabellenbuch die Eigenschaften der Legierungsgruppe.', 'Denke an Korrosion, Leitfähigkeit, Poren, Gleiten.'],
    loesung: (p) => [`${FALSCH[p.i].w}: ${FALSCH[p.i].r}.`, `Besser: <b>${FALSCH[p.i].besser}</b>.`],
    loesungsbild: (p) => B.teil(FALSCH[p.i].t, { werkstoff: FALSCH[p.i].besser }),
  }),

  task({
    id: 'nm44', karte: 'wahl', stufe: 3, familie: 'waswaere', src: 'eigene Aufgabe, Dichten TB S. 124–125',
    title: 'Was wäre, wenn die Felge aus Stahl wäre?',
    gen: buch({ m: 8 }, () => ({ m: rng(6, 14, 0.5) })),
    draw: () => B.teil('felge', { werkstoff: 'EN AW-6082' }),
    text: (p) => `Eine geschmiedete Felge aus EN AW-6082 (ρ = 2,7 kg/dm³) wiegt ${fmt(p.m, 1)} kg. Wie schwer wäre die gleiche Felge aus Stahl (ρ = 7,85 kg/dm³)?`,
    asks: (p) => [{ k: 'm_St', unit: 'kg', v: (p.m * 7.85) / 2.7, d: 1 }],
    fehler: (p) => [{ ask: 0, v: (p.m * 2.7) / 7.85, msg: 'Umgekehrt: Stahl ist schwerer, also mal 7,85 : 2,7.' }],
    tipps: () => ['Gleiches Volumen. Die Masse ändert sich im Verhältnis der Dichten.', 'm_St : m_Al = ρ_St : ρ_Al.', 'm_St = m_Al · 7,85 : 2,7 ≈ m_Al · 2,9.'],
    loesung: (p) => [eq('m_St = m_Al · ρ_St : ρ_Al'), `m_St = ${fmt(p.m, 1)} kg · 7,85 : 2,7 = <b>${fmt((p.m * 7.85) / 2.7, 1)} kg</b>`, 'Fast dreimal so schwer. Darum Leichtmetall-Felgen: weniger ungefederte Masse, weniger Treibstoff.'],
  }),

  task({
    id: 'nm45', karte: 'wahl', stufe: 2, familie: 'begruenden', src: 'nach FK S. 366, Nr. 4; FK S. 366 Tabelle 1',
    title: 'Legierungsmetalle und Edelmetalle: wofür?',
    gen: () => ({ i: Math.floor(Math.random() * LEG.length), p: pos() }),
    text: (p) => `Wofür wird ${LEG[p.i][0]} in der Technik vor allem eingesetzt?`,
    asks: (p) => { const o = andere(LEG.map((_, j) => j), p.i, 3); return [wahl('Einsatz', [LEG[p.i][1], ...o.map((j) => LEG[j][1])], ['', ...o.map((j) => `Das passt zu ${LEG[j][0]}.`)], p.p)]; },
    tipps: () => ['Manche Metalle sind kein Konstruktionswerkstoff, nur Legierungszusatz.', 'Cr und Ni: nichtrostender Stahl. W, Mo, V, Co: Schnellarbeitsstahl, Warmfestigkeit.', 'Edelmetalle: Au, Ag als Kontakte, Pt für Thermoelemente.'],
    loesung: (p) => [`${LEG[p.i][0]}: <b>${LEG[p.i][1]}</b>.`, 'Hochschmelzend (Cr, Ni, V, Co, Mn): Korrosion und Festigkeit. Höchstschmelzend (W, Ta, Mo, Nb): Warmfestigkeit.'],
  }),
];

// ---------------------------------------------------------------- Hilfen
const NM18_WHY = ['Falsch ist: AW = Gusswerkstoff. AW heisst Knetwerkstoff (W = wrought), Guss hätte AC.', 'Falsch ist: 5 = Mangan. Serie 5000 = AlMg, Hauptelement Magnesium (Mangan wäre 3).', 'Falsch ist: 7 % Mangan. Die Zahl gilt direkt in %: 0,7 % Mangan.', 'Falsch ist: H111 = warm ausgelagert. H111 heisst geglüht, danach wenig kaltverfestigt (T6 wäre warm ausgelagert).'];
function chemTeil(k: string): string {
  const m = k.replace(/^Al\s?/, '').match(/[A-Z][a-z]?\d+(?:,\d+)?/);
  return m ? m[0] : k;
}
function zustandWahl(z: string, p: number) {
  const H = ['H111', 'H12', 'H14', 'H16', 'H18'];
  const fam = H.includes(z) ? [...H, 'O'] : ['O', 'T4', 'T6', 'H14', 'H18'];
  const o = mischen(fam.filter((x) => x !== z)).slice(0, 3);
  return wahl('Zustand', [AL_ZUSTAND[z], ...o.map((x) => AL_ZUSTAND[x])], ['', ...o.map((x) => `Das wäre ${x}.`)], p);
}
function zustandCuOpts(z: string): string[] {
  const n = Number(z.slice(1));
  const t: Record<string, string> = { R: `Zugfestigkeit mindestens ${n} N/mm²`, H: `Härte mindestens ${n} HV`, Y: `Dehngrenze mindestens ${n} N/mm²`, A: `Bruchdehnung mindestens ${n} %` };
  const b = z[0];
  return [t[b], ...['R', 'H', 'Y', 'A'].filter((x) => x !== b).map((x) => t[x])];
}
function grob(f: string): string {
  return f.startsWith('cuzn') ? 'Kupfer-Zink-Legierung (Messing)' : f === 'cusn' ? 'Kupfer-Zinn-Legierung (Bronze)' : f === 'cual' ? 'Kupfer-Aluminium-Legierung' : 'Kupfer-Nickel-Zink (Neusilber)';
}
const CU_FAMN = (k: string) => ({ cu: 'Kupfer', cuzn: 'Kupfer-Zink Zweistoff', cuznpb: 'Kupfer-Zink-Blei', cuznmehr: 'Kupfer-Zink Mehrstoff', cusn: 'Kupfer-Zinn', cual: 'Kupfer-Aluminium', cuni: 'Kupfer-Nickel', cunizn: 'Kupfer-Nickel-Zink' }[cuFamAus(k)]);
const kl = (x: SKlasse) => `Raumerfüllung R_x ${S_KLASSE[x].rxText} %`;

/** Situation → Werkstoff → Begründung (FK S. 364–366, TB S. 186–189). */
const CU_WAHL: [string, string, string][] = [
  ['Stromleitung im Schaltschrank', 'Cu-ETP', 'reines Kupfer für elektrische Leiter, sehr gut leitend'],
  ['hoch belastetes Gleitlager im Motor', 'CuSn8P', 'Zinnbronze mit sehr guten Gleiteigenschaften, verschleissfest'],
  ['Drehteile in grosser Serie auf dem Automaten', 'CuZn36Pb3', 'Messing mit Blei: kurze Späne, sehr gut zerspanbar'],
  ['Teile im Schiffbau, im Meerwasser', 'CuAl7Si2', 'Kupfer-Aluminium: fest und meerwasserbeständig'],
  ['Messwiderstand mit konstantem Wert', 'CuNi44', 'Konstantan: Widerstand ändert sich kaum mit der Temperatur'],
  ['tiefgezogene Hülsen für Instrumente', 'CuZn30', 'Messing mit wenig Zink: sehr gut kalt umformbar'],
];
const GUSS_OK = ['EN 1706 AC-42000-K-T6', 'EN AC-Al Si12', 'CuSn11Pb2-C-GS', 'CuZn33Pb2-C-GZ', 'EN AC-51300-S-F', 'CuAl10Fe2-C-GM'];
const GUSS_FALSCH: [string, string][] = [
  ['CuSn11Pb2-C-K', 'Bei Kupfer heisst Kokillenguss GM, nicht K.'],
  ['EN AC-42000-GS-T6', 'Bei Aluminium heisst Sandguss S, nicht GS.'],
  ['CuSn12-C-D', 'Bei Kupfer heisst Druckguss GP, nicht D.'],
  ['EN AC-44100-GP-F', 'Bei Aluminium heisst Druckguss D, nicht GP.'],
];
/** Bauteil → Werkstoff, Begründung. */
const WAHL: Record<B.Teil, [string, string]> = {
  felge: ['EN AW-6082', 'AlMgSi-Knetlegierung, geschmiedet, leicht und fest'],
  boot: ['EN AW-5083', 'AlMg4,5Mn0,7: seewasserbeständig und gut schweissbar'],
  motorblock: ['EN AC-Al Si12', 'Al-Gusslegierung: gut giessbar, dünnwandig, leicht'],
  gehaeuse: ['EN-MCMgAl8Zn1', 'Mg-Druckguss: der leichteste Metallwerkstoff'],
  schaufel: ['TiAl6V4', 'Titanlegierung: sehr fest bei kleiner Dichte'],
  prothese: ['Ti1', 'unlegiertes Titan: korrosionsbeständig und körperverträglich'],
  kabel: ['Cu-ETP', 'Kupfer für Leiter: sehr hohe elektrische Leitfähigkeit'],
  armatur: ['CuZn33Pb2-C', 'Messing-Guss: korrosionsbeständig, gut giess- und spanbar'],
  lager: ['CuSn8P', 'Zinnbronze: sehr gute Gleiteigenschaften, verschleissfest'],
  schnecke: ['CuSn12-C', 'Zinnbronze-Guss: hohe Verschleissfestigkeit, gleitet gut'],
  sinterlager: ['SINT-A50', 'Sinterbronze, Klasse A: viele Poren für Öl'],
  filter: ['SINT-AF50', 'Sinterbronze, Klasse AF: sehr grosser Porenraum zum Filtern'],
  drehteil: ['CuZn36Pb3', 'Messing mit Blei: kurze Späne auf dem Automaten'],
  fenster: ['EN AW-6060', 'AlMgSi: gut strangpressbar, witterungsbeständig'],
};
const FALSCH: { t: B.Teil; w: string; r: string; f: string[]; besser: string }[] = [
  { t: 'boot', w: 'EN AW-2024', r: 'AlCuMg ist nur bedingt korrosionsbeständig', f: ['AlCuMg ist zu schwer für ein Boot', 'AlCuMg lässt sich nicht zu Blech walzen', 'AlCuMg ist zu weich für einen Rumpf'], besser: 'EN AW-5083' },
  { t: 'kabel', w: 'CuZn37', r: 'Messing leitet viel schlechter als Kupfer', f: ['Messing lässt sich nicht zu Draht ziehen', 'Messing rostet in der Isolation schnell', 'Messing ist für ein Kabel viel zu hart'], besser: 'Cu-ETP' },
  { t: 'sinterlager', w: 'SINT-F00', r: 'Klasse F hat fast keine Poren für Öl', f: ['Klasse F ist für ein Lager zu weich', 'Klasse F ist nur für Filter gedacht', 'Klasse F enthält zu viel Kupfer'], besser: 'SINT-A50' },
  { t: 'lager', w: 'Cu-ETP', r: 'Reines Kupfer hat schlechte Notlaufeigenschaften', f: ['Reines Kupfer ist für ein Lager zu hart', 'Reines Kupfer ist ein Leichtmetall', 'Reines Kupfer lässt sich nicht spanen'], besser: 'CuSn8P' },
  { t: 'gehaeuse', w: 'CuZn33Pb2-C', r: 'Messing ist rund fünfmal schwerer als Mg', f: ['Messing lässt sich nicht giessen', 'Messing ist nicht korrosionsbeständig', 'Messing entzündet sich beim Fräsen'], besser: 'EN-MCMgAl8Zn1' },
];
const LEG: [string, string][] = [
  ['Chrom', 'Legierungsmetall für Stahl, Hartverchromen'],
  ['Wolfram', 'Hartmetalle, Schweisselektroden, Stahl'],
  ['Platin', 'Thermoelemente und Laborgeräte'],
  ['Zinn', 'Weichlote und Beschichtung von Blech'],
  ['Blei', 'Abschirmung gegen Röntgenstrahlen'],
  ['Zink', 'Korrosionsschutz von Stahlteilen'],
];

// für Tests
export const _intern = { CU_WAHL, WAHL, FALSCH, GUSS_OK, GUSS_FALSCH };
