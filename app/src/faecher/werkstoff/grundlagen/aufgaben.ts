// Aufgaben zum Kapitel «Werkstoffe: Übersicht und Eigenschaften»
// nach FK S. 332–339, 345–348, 409–410 (Wiederholungsfragen und Text), TB S. 51, 124–127, 413–425 und eigene Aufgaben.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { buch, pos, wahl } from '../daten';
import { BART, type BArt } from '../beanspruchung/bilder';
import * as B from './bilder';
import {
  ABFALL, ARBEIT, EIGEN, EIG_GRUPPE, ENERGIE_MET, FK_LEIT, FRISCH, GHS, GHS_CODES, GHS_NAH, GRUPPE, H, HILFS, HO_ROLLE, KONV, NACH, P, QUOTE, SCHUTZ, STOFFE, SW, TEILE, VERFORMUNG,
  ZEICHEN, ZEICHEN_LISTE, alphaTB, dehnung, dichte, dl, ersparnis, hGruppe, kreis, pGruppe, schmelzQ, spannung, waerme, widerstand,
  type Frisch, type Ghs, type Gruppe, type Gruppe5, type Nach, type StoffId, type Verf,
} from './daten';

const FK = 'nach FK';
const TB = 'nach TB';
const KR = 'Kreativ';
const andere = <T>(a: readonly T[], x: T, n: number) => mischen([...a].filter((y) => y !== x)).slice(0, n);
const k = fmt;

/** Gruppen-Text (kurz, gleich lang) */
const GR_KURZ: Record<Gruppe, string> = {
  stahl: 'Stähle', guss: 'Gusseisen', schwer: 'Schwermetalle', leicht: 'Leichtmetalle', natur: 'Natur-Werkstoffe', kuenstlich: 'Kunststoffe, Keramik', verbund: 'Verbundwerkstoffe',
};
const NAH_GR: Record<Gruppe, Gruppe[]> = {
  stahl: ['guss', 'leicht', 'verbund'], guss: ['stahl', 'schwer', 'leicht'], schwer: ['leicht', 'stahl', 'guss'], leicht: ['schwer', 'stahl', 'verbund'],
  natur: ['kuenstlich', 'verbund', 'guss'], kuenstlich: ['verbund', 'natur', 'leicht'], verbund: ['kuenstlich', 'stahl', 'natur'],
};

// Stoffe für Rechnungen
const DICHTE_STOFFE: StoffId[] = ['Mg', 'Al', 'Ti', 'Zn', 'St', 'Cu', 'Pb', 'Ag'];
const NAH_DICHTE: Record<string, StoffId[]> = {
  Mg: ['Al', 'Ti', 'Zn'], Al: ['Mg', 'Ti', 'Zn'], Ti: ['Al', 'Mg', 'Zn'], Zn: ['St', 'Ti', 'Cu'], St: ['Zn', 'Cu', 'Ti'], Cu: ['St', 'Pb', 'Zn'], Pb: ['Cu', 'Ag', 'St'], Ag: ['Pb', 'Cu', 'St'],
};
const DEHN_STOFFE: StoffId[] = ['St', 'Al', 'Cu', 'Ti', 'GJ', 'StL', 'Zn'];
const SCHMELZ_STOFFE: StoffId[] = ['Al', 'Pb', 'Sn', 'Zn', 'Cu'];
const LEITER: StoffId[] = ['Cu', 'Al', 'Ag'];

export const AUFGABEN: Task[] = [
  // ============================================================ Einteilung, Werk- und Hilfsstoffe
  task({
    id: 'wg1', karte: 'einteilung', stufe: 1, familie: 'bild', src: `${FK} S. 332`,
    title: 'Bild deuten: Welche Gruppe fehlt im Baum?',
    gen: () => ({ g: pick(['stahl', 'guss', 'schwer', 'leicht', 'natur', 'kuenstlich', 'verbund'] as Gruppe[]), p: pos() }),
    draw: (p) => B.einteilung({ frage: p.g }),
    text: () => 'Im Baum der Werkstoffe fehlt ein Kästchen («?»). Welche Werkstoffgruppe gehört dorthin?',
    asks: (p) => [wahl('Gruppe', [GR_KURZ[p.g], ...NAH_GR[p.g].map((x) => GR_KURZ[x])], ['', ...NAH_GR[p.g].map((x) => `${GRUPPE[x].name} gehören zu «${GRUPPE[x].ober}». Folge der Linie nach oben.`)], p.p)],
    tipps: () => ['Folge der Linie vom «?» nach oben.', 'Drei Hauptgruppen: Metalle, Nichtmetalle, Verbundwerkstoffe.', 'Eisenwerkstoffe = Stähle und Gusseisen. NE-Metalle = Schwer- und Leichtmetalle.'],
    loesung: (p) => [`Das «?» steht unter «${GRUPPE[p.g].ober}»: <b>${GRUPPE[p.g].name}</b>.`, `Beispiel: ${GRUPPE[p.g].bsp}.`],
  }),

  task({
    id: 'wg2', karte: 'einteilung', stufe: 1, familie: 'begruenden', src: `${FK} S. 332–333`,
    title: 'Bauteil: aus welcher Werkstoffgruppe?',
    gen: () => ({ t: pick(TEILE), p: pos() }),
    draw: () => B.einteilung(),
    text: (p) => `${p.t.teil}: Aus welcher Werkstoffgruppe ist das Bauteil meistens?`,
    asks: (p) => [wahl('Gruppe', [GR_KURZ[p.t.gruppe], ...NAH_GR[p.t.gruppe].map((x) => GR_KURZ[x])], ['', ...NAH_GR[p.t.gruppe].map((x) => `${GRUPPE[x].name}: z. B. ${GRUPPE[x].bsp}.`)], p.p)],
    tipps: () => ['Was muss das Bauteil können?', 'Kräfte → Stahl. Schwierige Form → Guss. Strom → Kupfer. Leicht → Al, Mg, Ti.', 'Mehrere Werkstoffe vereint → Verbundwerkstoff.'],
    loesung: (p) => [`${p.t.teil}: <b>${GRUPPE[p.t.gruppe].name}</b>.`, `Grund: ${p.t.warum}.`],
  }),

  task({
    id: 'wg3', karte: 'einteilung', stufe: 1, familie: 'begruenden', src: `${FK} S. 333`,
    title: 'Werkstoff, Hilfsstoff oder Energie?',
    gen: () => {
      const L = [
        ...HILFS.map((h) => ({ t: h.stoff, a: h.art as string, z: h.zweck })),
        { t: 'Rundstahl C45 für eine Welle', a: 'Werkstoff', z: 'wird zum Werkstück verarbeitet' },
        { t: 'Aluminiumblech für ein Gehäuse', a: 'Werkstoff', z: 'wird zum Werkstück verarbeitet' },
        { t: 'Druckluft für das Spannfutter', a: 'Energie', z: 'treibt die Spannvorrichtung an' },
      ];
      return { x: pick(L), p: pos() };
    },
    draw: () => B.rohstoffKette(),
    text: (p) => `Beim Drehen einer Welle braucht man: «${p.x.t}». Was ist das?`,
    asks: (p) => {
      const o = ['Werkstoff', 'Hilfsstoff', 'Energie'];
      const r = [p.x.a, ...o.filter((x) => x !== p.x.a)];
      const why: Record<string, string> = { Werkstoff: 'Ein Werkstoff wird selbst zum Werkstück.', Hilfsstoff: 'Ein Hilfsstoff hilft beim Fertigen, ist aber nicht im Werkstück.', Energie: 'Energie treibt an, ist kein Stoff im Werkstück.' };
      return [wahl('Art', r, r.map((x) => why[x]), p.p % 3)];
    },
    tipps: () => ['Ist der Stoff nachher im Werkstück?', 'Ja: Werkstoff. Nein, hilft nur: Hilfsstoff.', 'Strom, Druckluft: Energie.'],
    loesung: (p) => [`«${p.x.t}» ist <b>${p.x.a}</b>: ${p.x.z}.`, 'Werkstoffe bilden das Werkstück. Hilfsstoffe und Energie braucht man zum Fertigen und zum Betreiben der Maschinen.'],
  }),

  task({
    id: 'wg4', karte: 'einteilung', stufe: 2, familie: 'bild', src: `${FK} S. 333`,
    title: 'Bild deuten: Vom Rohstoff zum Werkstück',
    gen: () => ({ i: pick([0, 1, 2, 3]), p: pos() }),
    draw: (p) => B.rohstoffKette({ frage: p.i }),
    text: () => 'Welche Stufe fehlt in der Kette beim «?»?',
    asks: (p) => [wahl('Stufe', [B.KETTE[p.i], ...B.KETTE.filter((_, j) => j !== p.i)], ['', ...B.KETTE.filter((_, j) => j !== p.i).map((x) => `«${x}» steht schon an einer anderen Stelle.`)], p.p % 4)],
    tipps: () => ['Lies das Beispiel unter dem Kästchen.', 'Aus der Erde → Rohstoff. Aus dem Hochofen oder der Chemie → Werkstoff.', 'Stange und Blech sind Halbzeuge. Daraus entsteht das Werkstück.'],
    loesung: (p) => [`Beim «?» steht <b>${B.KETTE[p.i]}</b>.`, 'Rohstoff (Erz, Erdöl) → Werkstoff (Stahl, Kunststoff) → Halbzeug (Stange, Blech) → Werkstück (Welle).'],
  }),

  task({
    id: 'wg5', karte: 'einteilung', stufe: 2, familie: 'fehler', src: `${FK} S. 339, Wiederholung 1`,
    title: 'Finde den Fehler: Leicht- und Schwermetalle',
    gen: () => {
      const leicht: StoffId[] = ['Al', 'Mg', 'Ti'], schwer: StoffId[] = ['Cu', 'Fe', 'Zn', 'Pb'];
      const falschLeicht = pick(schwer), falschSchwer = pick(leicht);
      return { art: pick(['L', 'S'] as const), falschLeicht, falschSchwer, p: pos() };
    },
    draw: () => B.koerper({ form: 'platte', l: 300, b: 150, h: 20, werkstoff: 'Leicht oder Schwer?' }),
    text: (p) => p.art === 'L'
      ? `Ein Lernender ordnet als Leichtmetalle ein: Aluminium, Magnesium, Titan, ${SW[p.falschLeicht].name.replace(', rein', '')}. Welches Metall ist falsch?`
      : `Ein Lernender ordnet als Schwermetalle ein: Kupfer, Zink, Blei, ${SW[p.falschSchwer].name}. Welches Metall ist falsch?`,
    asks: (p) => {
      const L = p.art === 'L';
      const r = L ? SW[p.falschLeicht].name.replace(', rein', '') : SW[p.falschSchwer].name;
      const o = L ? ['Aluminium', 'Magnesium', 'Titan'] : ['Kupfer', 'Zink', 'Blei'];
      return [wahl('falsch', [r, ...o], ['', ...o.map((x) => `${x} gehört zu den ${L ? 'Leichtmetallen' : 'Schwermetallen'}.`)], p.p % 4)];
    },
    tipps: () => ['Grenze: 5 kg/dm³.', 'Leichtmetalle sind nur Aluminium, Magnesium und Titan.', 'Vergleiche die Dichten: Al 2,7, Mg 1,74, Ti 4,5, Zn 7,13, Fe 7,87, Cu 8,96, Pb 11,3.'],
    loesung: (p) => {
      const id = p.art === 'L' ? p.falschLeicht : p.falschSchwer;
      return [`<b>${SW[id].name.replace(', rein', '')}</b> hat ρ = ${k(SW[id].rho, 2)} kg/dm³ und ist ein ${SW[id].rho < 5 ? 'Leichtmetall' : 'Schwermetall'}.`, 'Leichtmetalle ρ < 5 kg/dm³: Al, Mg, Ti. Schwermetalle ρ > 5 kg/dm³: Cu, Zn, Pb, Ni, Cr. (Eisen ist ein Schwermetall, zählt aber zu den Eisenwerkstoffen.)'];
    },
  }),

  // ============================================================ Physikalische Eigenschaften, Stoffwerte
  task({
    id: 'wg6', karte: 'physik', stufe: 1, familie: 'begruenden', src: `${FK} S. 334–339`,
    title: 'Zu welcher Gruppe gehört die Eigenschaft?',
    gen: () => ({ e: pick(EIGEN.filter((x) => x.g !== 'umwelt')), p: pos() }),
    text: (p) => `«${p.e.name}» (z. B. ${p.e.bsp}): Zu welcher Gruppe von Werkstoffeigenschaften gehört sie?`,
    asks: (p) => {
      const g: Gruppe5[] = ['phys', 'mech', 'fert', 'chem'];
      const r = [p.e.g, ...g.filter((x) => x !== p.e.g)];
      const why: Record<Gruppe5, string> = {
        phys: 'Physikalisch: Dichte, Schmelztemperatur, Leitfähigkeit, Ausdehnung.', mech: 'Mechanisch-technologisch: Verhalten unter Kräften.',
        fert: 'Fertigungstechnisch: Eignung zum Giessen, Umformen, Spanen, Schweissen, Härten.', chem: 'Chemisch-technologisch: Korrosion, Zunder, Brennbarkeit.', umwelt: '',
      };
      return [wahl('Gruppe', r.map((x) => EIG_GRUPPE[x]), r.map((x) => why[x]), p.p % 4)];
    },
    tipps: () => ['Frage dich: Worauf antwortet die Eigenschaft?', 'Kräfte → mechanisch. Fertigungsverfahren → fertigungstechnisch. Angriff durch Stoffe oder Hitze → chemisch.', 'Grundwerte des Stoffes, unabhängig von der Form → physikalisch.'],
    loesung: (p) => [`«${p.e.name}» ist eine <b>${EIG_GRUPPE[p.e.g]}e</b> Eigenschaft.`, `Sie beantwortet die Frage: ${p.e.frage}`],
  }),

  task({
    id: 'wg7', karte: 'physik', stufe: 1, familie: 'bild', src: `${TB} S. 124–125`,
    title: 'Stoffwerte aus der Tabelle lesen',
    gen: () => {
      const ids: StoffId[] = mischen(['Al', 'Cu', 'Ti', 'Zn', 'Pb', 'Mg', 'Ni', 'Sn'] as StoffId[]).slice(0, 4);
      const id = pick(ids);
      const sp = pick(['rho', 'q', 'c', 'lambda'] as B.Spalte[]);
      return { ids, id, sp };
    },
    draw: (p) => B.stoffTabelle(p.ids, ['rho', 'schmelz', 'q', 'lambda', 'c'], { mark: p.id }),
    text: (p) => {
      const n: Record<string, string> = { rho: 'die Dichte ρ', q: 'die spezifische Schmelzwärme q', c: 'die spezifische Wärmekapazität c', lambda: 'die Wärmeleitfähigkeit λ' };
      return `Lies aus dem Tabellen-Auszug ${n[p.sp]} von ${SW[p.id].name} ab.`;
    },
    asks: (p) => {
      const v = { rho: SW[p.id].rho, q: SW[p.id].q!, c: SW[p.id].c, lambda: SW[p.id].lambda! }[p.sp as 'rho' | 'q' | 'c' | 'lambda'];
      return [{ k: B.SPALTE[p.sp as B.Spalte].kopf.replace('-', ''), unit: B.SPALTE[p.sp as B.Spalte].einheit.replace(/·/g, ' · '), v, exakt: true, d: p.sp === 'c' || p.sp === 'rho' ? 2 : 1 }];
    },
    tipps: () => ['Suche zuerst die Zeile (gelb markiert).', 'Dann die Spalte mit dem richtigen Formelzeichen.', 'Die Einheit steht im Tabellenkopf.'],
    loesung: (p) => ['Formel ohne Zahlen: Wert = Tabelle (Zeile: Stoff, Spalte: Formelzeichen)', `${SW[p.id].name}, Spalte ${B.SPALTE[p.sp as B.Spalte].kopf}: <b>${B.zelle(p.id, p.sp as B.Spalte)} ${B.SPALTE[p.sp as B.Spalte].einheit}</b>.`, 'Im TB S. 124–125 stehen noch Siedetemperatur, spezifischer Widerstand und Längenausdehnungskoeffizient.'],
  }),

  task({
    id: 'wg8', karte: 'physik', stufe: 1, familie: 'begruenden', src: `${FK} S. 335, Tabelle 3`,
    title: 'Welcher Stoff leitet den Strom am besten?',
    gen: () => {
      const ids = mischen(Object.keys(FK_LEIT) as StoffId[]).slice(0, 4);
      return { ids, best: pick([true, false]), p: pos() };
    },
    text: (p) => `Welcher dieser Stoffe leitet den elektrischen Strom ${p.best ? 'am besten' : 'am schlechtesten'}?`,
    asks: (p) => {
      const sort = [...p.ids].sort((a, b) => (FK_LEIT[b]! - FK_LEIT[a]!) * (p.best ? 1 : -1));
      return [wahl('Stoff', sort.map((x) => SW[x].name), sort.map((x) => `${SW[x].name}: ${FK_LEIT[x]} % der Leitfähigkeit von Kupfer.`), p.p % 4)];
    },
    tipps: () => ['Die FK vergleicht alles mit Kupfer = 100 %.', 'Silber 106, Kupfer 100, Aluminium 62, Zink 29, Stahl 17, Blei 8.', 'Gute Leiter: Silber, Kupfer, Aluminium.'],
    loesung: (p) => {
      const sort = [...p.ids].sort((a, b) => (FK_LEIT[b]! - FK_LEIT[a]!) * (p.best ? 1 : -1));
      return [`<b>${SW[sort[0]].name}</b> (${FK_LEIT[sort[0]]} % von Kupfer).`, `Reihe: ${[...p.ids].sort((a, b) => FK_LEIT[b]! - FK_LEIT[a]!).map((x) => `${SW[x].name} ${FK_LEIT[x]} %`).join(' > ')}.`];
    },
  }),

  task({
    id: 'wg9', karte: 'physik', stufe: 2, familie: 'rechnen', src: `${FK} S. 339, Wiederholung 4`,
    title: 'Dichte bestimmen: Welcher Werkstoff ist es?',
    gen: buch<{ id: StoffId; V: number; m: number; p: number }>({ id: 'Al', V: 2.4, m: 6.48, p: 1 }, () => {
      const id = pick(DICHTE_STOFFE);
      const V = rng(0.4, 3.6, 0.2);
      return { id, V, m: Math.round(SW[id].rho * V * 100) / 100, p: pos() };
    }),
    draw: (p) => B.koerper({ form: 'platte', l: 300, b: 160, h: 40, werkstoff: `m = ${k(p.m, 2)} kg · V = ${k(p.V, 1)} dm³` }),
    text: (p) => `Ein Werkstück hat die Masse m = ${k(p.m, 2)} kg und das Volumen V = ${k(p.V, 1)} dm³. a) Welche Dichte hat der Werkstoff? b) Um welchen Werkstoff könnte es sich handeln?`,
    asks: (p) => [{ k: 'a) ρ', unit: 'kg/dm³', v: dichte(p.m, p.V), d: 2 },
      wahl('b) Werkstoff', [SW[p.id].name, ...NAH_DICHTE[p.id].map((x) => SW[x].name)], ['', ...NAH_DICHTE[p.id].map((x) => `${SW[x].name} hat ${k(SW[x].rho, 2)} kg/dm³.`)], p.p)],
    fehler: (p) => [{ ask: 0, v: p.V / p.m, msg: 'Umgekehrt geteilt. ρ = m : V, also Masse durch Volumen.' }],
    tipps: () => ['ρ = m : V.', 'kg durch dm³ gibt direkt kg/dm³.', 'Vergleiche mit der Tabelle TB S. 124–125.'],
    loesung: (p) => ['geg: m = ' + k(p.m, 2) + ' kg, V = ' + k(p.V, 1) + ' dm³ · ges: ρ', eq('ρ = m : V'), `ρ = ${k(p.m, 2)} kg : ${k(p.V, 1)} dm³ = <b>${k(dichte(p.m, p.V), 2)} kg/dm³</b>`, `b) Passt zu <b>${SW[p.id].name}</b> (${k(SW[p.id].rho, 2)} kg/dm³).`],
  }),

  task({
    id: 'wg10', karte: 'physik', stufe: 2, familie: 'rechnen', src: `${TB} S. 51 (Beispiel), α TB S. 124–125`,
    title: 'Längenausdehnung mit α aus der Tabelle',
    gen: buch<{ id: StoffId; l: number; dt: number }>({ id: 'St', l: 120, dt: 550 }, () => ({ id: pick(DEHN_STOFFE), l: rng(100, 2000, 50), dt: rng(40, 600, 10) })),
    draw: (p) => B.dehnStab({ l1: `l_1 = ${p.l} mm`, t1: '20 °C', t2: `${20 + p.dt} °C`, stoff: SW[p.id].name.replace(', unlegiert', '') }),
    text: (p) => `Ein Teil aus ${SW[p.id].name} (l_1 = ${p.l} mm) wird um Δt = ${p.dt} °C erwärmt. Berechne die Längenänderung Δl. Nimm α aus dem TB (α = ${alphaTB(SW[p.id].alpha!)} 1/°C).`,
    asks: (p) => [{ k: 'Δl', unit: 'mm', v: dl(SW[p.id].alpha!, p.l, p.dt), d: 3 }],
    fehler: (p) => [{ ask: 0, v: dl(SW[p.id].alpha!, p.l, p.dt) / 1000, msg: 'l_1 ist schon in mm. Δl kommt in mm heraus, nicht in m.' }],
    tipps: () => ['Δl = α · l_1 · Δt (FK schreibt l_1 · α · Δt).', 'α ist sehr klein: 0,000 011 9 heisst 11,9 µm pro Meter und Grad.', 'Alles einsetzen, l_1 in mm → Δl in mm.'],
    loesung: (p) => ['geg: l_1 = ' + p.l + ' mm, Δt = ' + p.dt + ' °C, α = ' + alphaTB(SW[p.id].alpha!) + ' 1/°C · ges: Δl', eq('Δl = α · l_1 · Δt'), `Δl = ${alphaTB(SW[p.id].alpha!)} 1/°C · ${p.l} mm · ${p.dt} °C = <b>${k(dl(SW[p.id].alpha!, p.l, p.dt), 3)} mm</b>`, 'Mehr Aufgaben zur Wärmedehnung: Physik › Wärme.'],
  }),

  task({
    id: 'wg11', karte: 'physik', stufe: 2, familie: 'rechnen', src: `${TB} S. 51 (Beispiel Stahlwelle), c TB S. 124`,
    title: 'Wärmemenge zum Erwärmen',
    gen: buch<{ id: StoffId; c: number; m: number; dt: number }>({ id: 'St', c: 0.48, m: 2, dt: 800 }, () => {
      const id = pick(['St', 'Al', 'Cu', 'Ti', 'GJ', 'Zn'] as StoffId[]);
      return { id, c: SW[id].c, m: rng(0.5, 25, 0.5), dt: rng(50, 850, 10) };
    }),
    text: (p) => `Ein Werkstück aus ${SW[p.id].name} (m = ${k(p.m, 1)} kg, c = ${k(p.c, 2)} kJ/(kg · K)) wird um Δt = ${p.dt} °C erwärmt. Welche Wärmemenge Q braucht es?`,
    asks: (p) => [{ k: 'Q', unit: 'kJ', v: waerme(p.c, p.m, p.dt) }],
    fehler: (p) => [{ ask: 0, v: waerme(p.c, p.m, p.dt) / 3600, msg: 'Das wären kWh. Gefragt sind kJ.' }],
    tipps: () => ['Q = c · m · Δt.', 'c aus dem TB in kJ/(kg · K). 1 K Unterschied = 1 °C Unterschied.', 'kJ : 3600 = kWh, falls du die Energie in kWh willst.'],
    loesung: (p) => ['geg: c = ' + k(p.c, 2) + ' kJ/(kg · K), m = ' + k(p.m, 1) + ' kg, Δt = ' + p.dt + ' K · ges: Q', eq('Q = c · m · Δt'), `Q = ${k(p.c, 2)} kJ/(kg · K) · ${k(p.m, 1)} kg · ${p.dt} K = <b>${k(waerme(p.c, p.m, p.dt), 0)} kJ</b>`, `= ${k(waerme(p.c, p.m, p.dt) / 3600, 3)} kWh. Das TB-Beispiel rechnet mit c = 0,48, die Tabelle nennt 0,49 für unlegierten Stahl.`],
  }),

  task({
    id: 'wg12', karte: 'physik', stufe: 3, familie: 'kette', knobel: true, src: `eigene Aufgabe, Werte ${TB} S. 124–125`,
    title: 'Schrott erwärmen und schmelzen',
    gen: () => { const id = pick(SCHMELZ_STOFFE); return { id, m: rng(5, 200, 5), t1: rng(15, 25, 1) }; },
    text: (p) => `${p.m} kg ${SW[p.id].name}-Schrott (t_1 = ${p.t1} °C) wird eingeschmolzen. Werte aus dem TB: c = ${k(SW[p.id].c, 2)} kJ/(kg · K), Schmelztemperatur ${k(SW[p.id].schmelz!, 1)} °C, q = ${k(SW[p.id].q!, 1)} kJ/kg. a) Wärme bis zur Schmelztemperatur, b) Schmelzwärme, c) Wärme total.`,
    asks: (p) => {
      const a = waerme(SW[p.id].c, p.m, SW[p.id].schmelz! - p.t1), b = schmelzQ(SW[p.id].q!, p.m);
      return [{ k: 'a) Q_1', unit: 'kJ', v: a }, { k: 'b) Q_2', unit: 'kJ', v: b }, { k: 'c) Q', unit: 'kJ', v: a + b }];
    },
    fehler: (p) => [{ ask: 0, v: waerme(SW[p.id].c, p.m, SW[p.id].schmelz!), msg: 'Δt ist der Unterschied: Schmelztemperatur minus Anfangstemperatur.' }, { ask: 2, v: schmelzQ(SW[p.id].q!, p.m), msg: 'Das ist nur die Schmelzwärme. Das Erwärmen bis zur Schmelztemperatur kommt dazu.' }].filter((f) => f.ask === 2 || p.t1 / (SW[p.id].schmelz! - p.t1) > 0.03),
    tipps: () => ['Zwei Schritte: erst erwärmen (Q = c · m · Δt), dann schmelzen (Q = q · m).', 'Beim Schmelzen bleibt die Temperatur gleich.', 'Total = Q_1 + Q_2.'],
    loesung: (p) => {
      const dt = SW[p.id].schmelz! - p.t1, a = waerme(SW[p.id].c, p.m, dt), b = schmelzQ(SW[p.id].q!, p.m);
      return [eq('Q_1 = c · m · Δt'), `a) Q_1 = ${k(SW[p.id].c, 2)} · ${p.m} kg · ${k(dt, 1)} K = <b>${k(a, 0)} kJ</b>`, eq('Q_2 = q · m'), `b) Q_2 = ${k(SW[p.id].q!, 1)} kJ/kg · ${p.m} kg = <b>${k(b, 0)} kJ</b>`, `c) Q = Q_1 + Q_2 = <b>${k(a + b, 0)} kJ</b>`];
    },
  }),

  task({
    id: 'wg13', karte: 'physik', stufe: 2, familie: 'rechnen', src: `eigene Aufgabe, ρ_20 ${TB} S. 124`,
    title: 'Widerstand einer Leitung',
    gen: () => ({ id: pick(LEITER), l: rng(5, 200, 5), A: pick([0.75, 1, 1.5, 2.5, 4, 6, 10]) }),
    text: (p) => `Ein Draht aus ${SW[p.id].name} ist l = ${p.l} m lang und hat A = ${k(p.A, 2)} mm² Querschnitt. Spezifischer Widerstand nach TB: ρ_20 = ${k(SW[p.id].r20!, 4)} Ω · mm²/m. Berechne den Widerstand R.`,
    asks: (p) => { const R = widerstand(SW[p.id].r20!, p.l, p.A); return [{ k: 'R', unit: 'Ω', v: R, d: R < 0.1 ? 4 : 3 }]; },
    fehler: (p) => (Math.abs(p.l / p.A - p.A / p.l) / (p.l / p.A) > 0.05 ? [{ ask: 0, v: (SW[p.id].r20! * p.A) / p.l, msg: 'A und l vertauscht. R = ρ · l : A: länger gibt mehr Widerstand.' }] : []),
    tipps: () => ['R = ρ_20 · l : A.', 'l in m, A in mm², dann kommt R in Ω.', 'Längerer Draht → grösser. Dickerer Draht → kleiner.'],
    loesung: (p) => [eq('R = ρ_20 · l : A'), `R = ${k(SW[p.id].r20!, 4)} Ω · mm²/m · ${p.l} m : ${k(p.A, 2)} mm² = <b>${k(widerstand(SW[p.id].r20!, p.l, p.A), 4)} Ω</b>`, 'Mehr dazu: Elektrotechnik › Grundgrössen.'],
  }),

  task({
    id: 'wg14', karte: 'physik', stufe: 3, familie: 'waswaere', src: `${KR} · Was wäre wenn (α ${TB} S. 124–125)`,
    title: 'Alu oder Stahl: Wer dehnt sich mehr?',
    gen: () => ({ a: pick(['Al', 'Zn', 'Cu'] as StoffId[]), b: pick(['St', 'Ti', 'GJ'] as StoffId[]) }),
    text: (p) => `Zwei gleich lange Stäbe aus ${SW[p.a].name} und ${SW[p.b].name} werden gleich stark erwärmt. Wie viel Mal grösser ist Δl beim Stab aus ${SW[p.a].name}?`,
    asks: (p) => [{ k: 'Δl_1 : Δl_2', unit: '', v: SW[p.a].alpha! / SW[p.b].alpha!, d: 2 }],
    fehler: (p) => [{ ask: 0, v: SW[p.b].alpha! / SW[p.a].alpha!, msg: 'Umgekehrt: Der Stab mit dem grösseren α dehnt sich mehr.' }],
    tipps: () => ['Δl = α · l_1 · Δt. l_1 und Δt sind gleich.', 'Darum: Δl_1 : Δl_2 = α_1 : α_2.', `α aus TB S. 124–125.`],
    loesung: (p) => [eq('Δl_1 : Δl_2 = α_1 : α_2'), `= ${alphaTB(SW[p.a].alpha!)} : ${alphaTB(SW[p.b].alpha!)} = <b>${k(SW[p.a].alpha! / SW[p.b].alpha!, 2)}</b>`, 'Darum klemmen Alu-Teile in Stahlgehäusen bei Wärme, oder sie werden locker in der Kälte.'],
  }),

  task({
    id: 'wg15', karte: 'physik', stufe: 1, familie: 'schaetzen', src: `${KR} · Kopfrechnen (α Stahl ${TB} S. 125)`,
    title: 'Kopfrechnen: 1 m Stahl wird warm',
    gen: () => ({ l: pick([1, 2, 5]), dt: pick([10, 50, 100]), p: pos() }),
    text: (p) => `Ein Stahlstab ist ${p.l} m lang. Er wird um ${p.dt} °C wärmer (α ≈ 0,000 012 1/°C). Etwa wie viel wird er länger? Ohne Rechner.`,
    asks: (p) => {
      const v = 0.012 * p.l * p.dt;
      const o = [v, v / 10, v * 10, v * 100].map((x) => `${k(x, 3)} mm`);
      return [wahl('Δl', o, ['', 'Zu klein um den Faktor 10. 1 m = 1000 mm.', 'Zu gross um den Faktor 10.', 'Viel zu gross.'], p.p % 4)];
    },
    tipps: () => ['Merke: 1 m Stahl, 1 °C → etwa 0,012 mm (12 µm).', 'Dann mal Länge in m und mal Δt.', `Beispiel: 1 m und 100 °C → 1,2 mm.`],
    loesung: (p) => [`0,012 mm · ${p.l} · ${p.dt} = <b>${k(0.012 * p.l * p.dt, 3)} mm</b>`, 'Faustregel: 1 m Stahl dehnt sich bei 100 °C um gut 1 mm.'],
  }),

  task({
    id: 'wg16', karte: 'physik', stufe: 3, familie: 'umgekehrt', src: `${KR} · umgekehrt (ρ_20 ${TB} S. 124, FK S. 335 Tab. 3)`,
    title: 'Aluminium statt Kupfer: Wie dick muss der Draht sein?',
    gen: () => ({ A: pick([1.5, 2.5, 4, 6, 10, 16]) }),
    text: (p) => `Eine Kupferleitung hat A = ${k(p.A, 1)} mm². Sie soll durch Aluminium ersetzt werden. Der Widerstand soll gleich bleiben (gleiche Länge). Welchen Querschnitt braucht der Al-Draht? (ρ_20: Cu 0,0179, Al 0,028 Ω · mm²/m)`,
    asks: (p) => [{ k: 'A_Al', unit: 'mm²', v: (p.A * SW.Al.r20!) / SW.Cu.r20!, d: 2, tol: 0.05 }],
    fehler: (p) => [{ ask: 0, v: (p.A * SW.Cu.r20!) / SW.Al.r20!, msg: 'Aluminium leitet schlechter. Der Draht muss dicker werden, nicht dünner.' }],
    tipps: () => ['R = ρ · l : A. R und l bleiben gleich.', 'Also ρ_Cu : A_Cu = ρ_Al : A_Al.', 'A_Al = A_Cu · ρ_Al : ρ_Cu.'],
    loesung: (p) => [eq('A_Al = A_Cu · ρ_Al : ρ_Cu'), `A_Al = ${k(p.A, 1)} mm² · 0,028 : 0,0179 = <b>${k((p.A * SW.Al.r20!) / SW.Cu.r20!, 2)} mm²</b>`, `Mit der FK (Al = 62 % von Cu): ${k(p.A, 1)} : 0,62 = ${k(p.A / 0.62, 2)} mm². Beide Wege gelten. Der Al-Draht ist trotzdem leichter (2,7 statt 8,96 kg/dm³).`],
  }),

  task({
    id: 'wg17', karte: 'physik', stufe: 2, familie: 'begruenden', src: `${FK} S. 335, λ ${TB} S. 124–125`,
    title: 'Wärme ableiten oder dämmen?',
    gen: () => ({ fall: pick(['kuehl', 'griff'] as const), p: pos() }),
    draw: () => B.stoffTabelle(['Cu', 'Al', 'StL', 'PS'], ['rho', 'lambda', 'c']),
    text: (p) => p.fall === 'kuehl' ? 'Ein Kühlkörper soll die Wärme eines Motors schnell ableiten und leicht sein. Welcher Werkstoff passt am besten?' : 'Der Griff eines Lötkolbens soll sich nicht erhitzen. Welcher Werkstoff passt am besten?',
    asks: (p) => p.fall === 'kuehl'
      ? [wahl('Werkstoff', ['Aluminium', 'Kupfer', 'Stahl, legiert', 'Polystyrol'], ['', 'Leitet noch besser, ist aber dreimal so schwer.', 'λ = 14 W/(m · K): leitet schlecht.', 'Kunststoff dämmt.'], p.p % 4)]
      : [wahl('Werkstoff', ['Polystyrol', 'Aluminium', 'Kupfer', 'Stahl, legiert'], ['', 'λ = 204: leitet die Wärme gut zur Hand.', 'λ = 384: der beste Wärmeleiter.', 'Leitet weniger als Alu, aber viel mehr als Kunststoff.'], p.p % 4)],
    tipps: () => ['Schau die Spalte λ (Wärmeleitfähigkeit) an.', 'Gross λ → leitet gut. Klein λ → dämmt.', 'Für «leicht» zusätzlich die Dichte ρ.'],
    loesung: (p) => p.fall === 'kuehl'
      ? ['<b>Aluminium</b>: λ = 204 W/(m · K) und nur 2,7 kg/dm³. Kupfer leitet besser (384), ist aber schwer.']
      : ['<b>Polystyrol</b> (Kunststoff): λ = 0,17 W/(m · K). Kunststoffe, Glas und Luft dämmen. Metalle leiten die Wärme gut.'],
  }),

  // ============================================================ Mechanisch-technologische Eigenschaften
  task({
    id: 'wg18', karte: 'mechanik', stufe: 1, familie: 'bild', src: `${FK} S. 336`,
    title: 'Bild deuten: elastisch oder plastisch?',
    gen: () => ({ v: pick(['elastisch', 'plastisch', 'elastisch-plastisch'] as Verf[]), p: pos() }),
    draw: (p) => B.verformung(p.v),
    text: () => 'Der Stab wird mit einer Kraft gebogen und dann entlastet (rechts). Welches Verformungsverhalten zeigt der Werkstoff?',
    asks: (p) => {
      const o: Verf[] = ['elastisch', 'plastisch', 'elastisch-plastisch'];
      const r = [p.v, ...o.filter((x) => x !== p.v)];
      return [wahl('Verhalten', r.map((x) => `${x}e Verformung`), r.map((x) => `${x}: ${VERFORMUNG[x].text} (${VERFORMUNG[x].bsp}).`), p.p % 3)];
    },
    tipps: () => ['Vergleiche den Stab rechts mit dem Stab links.', 'Ganz gerade → elastisch. Ganz verbogen → plastisch.', 'Etwas zurückgefedert, aber nicht ganz → elastisch-plastisch.'],
    loesung: (p) => [`<b>${p.v}e Verformung</b>: Der Stab ${VERFORMUNG[p.v].text}.`, `Beispiel nach FK: ${VERFORMUNG[p.v].bsp}.`],
  }),

  task({
    id: 'wg19', karte: 'mechanik', stufe: 1, familie: 'begruenden', src: `${FK} S. 336`,
    title: 'Zäh, spröde, hart oder elastisch?',
    gen: () => ({ i: pick([0, 1, 2, 3]), p: pos() }),
    text: (p) => [
      'Ein Werkstoff verformt sich bei starker Belastung etwas und setzt der Verformung grossen Widerstand entgegen. Wie nennt man ihn?',
      'Ein Werkstoff zerspringt bei einem Schlag in Bruchstücke. Wie nennt man ihn?',
      'Ein Werkstoff wehrt sich stark gegen das Eindrücken eines Prüfkörpers. Wie nennt man ihn?',
      'Ein Werkstoff federt nach dem Biegen ganz in die alte Form zurück. Wie nennt man ihn?',
    ][p.i],
    asks: (p) => {
      const o = ['zäh', 'spröde', 'hart', 'elastisch'];
      const r = [o[p.i], ...o.filter((_, j) => j !== p.i)];
      const why: Record<string, string> = { zäh: 'Zäh: verformt sich, bevor er bricht (Baustahl).', spröde: 'Spröde: zerspringt ohne Verformung (Glas, Keramik).', hart: 'Hart: Widerstand gegen Eindrücken (gehärteter Stahl).', elastisch: 'Elastisch: federt ganz zurück (Feder, Sägeblatt).' };
      return [wahl('Begriff', r, r.map((x) => why[x]), p.p % 4)];
    },
    tipps: () => ['Zäh und spröde sind Gegenteile.', 'Härte misst man mit einem Prüfkörper, der eingedrückt wird.', 'Mass für die Zähigkeit: Kerbschlagarbeit in J.'],
    loesung: (p) => [`<b>${['zäh', 'spröde', 'hart', 'elastisch'][p.i]}</b>.`, ['Beispiele: Baustahl, nichtrostender Stahl. Gemessen mit dem Kerbschlagbiegeversuch (J).', 'Beispiele: Keramik, Glas, einige Gusseisen, falsch gehärteter Stahl.', 'Beispiele: gehärteter Stahl, Hartmetall. Weich: Aluminium, Kupfer.', 'Beispiele: Sägeblatt, Federn aus Federstahl.'][p.i]],
  }),

  task({
    id: 'wg20', karte: 'mechanik', stufe: 1, familie: 'bild', src: `${FK} S. 336–337`,
    title: 'Bild deuten: Welche Beanspruchung?',
    gen: () => ({ a: pick(['zug', 'druck', 'biege', 'abscher', 'torsion', 'knick'] as BArt[]), p: pos() }),
    draw: (p) => B.beanspruchung(p.a, { frage: true }),
    text: () => 'Welche Beanspruchungsart zeigt das Bild?',
    asks: (p) => {
      const nah: Record<string, BArt[]> = { zug: ['druck', 'biege', 'knick'], druck: ['zug', 'knick', 'biege'], biege: ['abscher', 'knick', 'torsion'], abscher: ['biege', 'zug', 'torsion'], torsion: ['biege', 'abscher', 'zug'], knick: ['druck', 'biege', 'zug'] };
      return [wahl('Art', [BART[p.a].name, ...nah[p.a].map((x) => BART[x].name)], ['', ...nah[p.a].map((x) => `${BART[x].name}: z. B. ${BART[x].beispiel}.`)], p.p % 4)];
    },
    tipps: () => ['Schau die Richtung der Kräfte (magenta) an.', 'Weg vom Bauteil → Zug, zum Bauteil hin → Druck.', 'Drehmomente gegeneinander → Torsion (Verdrehung).'],
    loesung: (p) => [`<b>${BART[p.a].name}</b>. Beispiel: ${BART[p.a].beispiel}.`, 'Für jede Beanspruchungsart hat ein Werkstoff eine Festigkeit: Zugfestigkeit, Druckfestigkeit, Biegefestigkeit usw.'],
  }),

  task({
    id: 'wg21', karte: 'mechanik', stufe: 2, familie: 'rechnen', src: `${FK} S. 337 (S235JR: R_e ≈ 235, R_m ≈ 360 N/mm²)`,
    title: 'Streckgrenze und Zugfestigkeit aus dem Zugversuch',
    gen: buch({ d: 10, Fe: 18460, Fm: 28270, st: 'S235JR' }, () => {
      const [st, re, rm] = pick([['S235JR', 235, 360], ['E295', 295, 470], ['S355J2', 355, 510], ['C45E (vergütet)', 490, 700]] as [string, number, number][]);
      const d = pick([6, 8, 10, 12, 14]);
      const S = kreis(d);
      return { d, st, Fe: Math.round((re * S) / 10) * 10, Fm: Math.round((rm * S) / 10) * 10 };
    }),
    draw: (p) => B.zugprobe({ S0: `π · (${p.d} mm)² : 4`, F: 'F' }),
    text: (p) => `Ein Probestab aus ${p.st} (d_0 = ${p.d} mm) wird im Zugversuch belastet. Er beginnt bei F_e = ${k(p.Fe, 0)} N sich zu strecken. Die grösste Kraft ist F_m = ${k(p.Fm, 0)} N. Berechne a) S_0, b) R_e, c) R_m.`,
    asks: (p) => [{ k: 'a) S_0', unit: 'mm²', v: kreis(p.d), d: 2 }, { k: 'b) R_e', unit: 'N/mm²', v: spannung(p.Fe, kreis(p.d)) }, { k: 'c) R_m', unit: 'N/mm²', v: spannung(p.Fm, kreis(p.d)) }],
    fehler: (p) => [{ ask: 1, v: p.Fe / p.d, msg: 'Durch den Durchmesser geteilt. Teile durch die Fläche S_0 = π · d² : 4.' }, { ask: 0, v: Math.PI * p.d * p.d, msg: 'Durch 4 vergessen: S_0 = π · d² : 4.' }],
    tipps: () => ['S_0 = π · d_0² : 4.', 'R_e = F_e : S_0 (Beginn des Streckens). R_m = F_m : S_0 (grösste Kraft).', 'Beide in N/mm².'],
    loesung: (p) => {
      const S = kreis(p.d);
      return [`geg: d_0 = ${p.d} mm, F_e = ${k(p.Fe, 0)} N, F_m = ${k(p.Fm, 0)} N · ges: S_0, R_e, R_m`, `a) S_0 = π · (${p.d} mm)² : 4 = <b>${k(S, 2)} mm²</b>`, eq('R_e = F_e : S_0'), `b) R_e = ${k(p.Fe, 0)} N : ${k(S, 2)} mm² = <b>${k(p.Fe / S, 0)} N/mm²</b>`, eq('R_m = F_m : S_0'), `c) R_m = ${k(p.Fm, 0)} N : ${k(S, 2)} mm² = <b>${k(p.Fm / S, 0)} N/mm²</b>`];
    },
  }),

  task({
    id: 'wg22', karte: 'mechanik', stufe: 2, familie: 'rechnen', src: `${FK} S. 337`,
    title: 'Bruchdehnung aus der Probenlänge',
    gen: () => { const d = pick([8, 10, 12, 14, 16, 20]); const L0 = 5 * d; const A = rng(8, 32, 1); return { d, L0, Lu: Math.round(L0 * (1 + A / 100) * 10) / 10 }; },
    draw: (p) => B.zugprobe({ L0: `L_0 = ${p.L0} mm`, dL: 'ΔL_Br', bruch: true }),
    text: (p) => `Ein Probestab hat die Anfangsmesslänge L_0 = ${p.L0} mm. Nach dem Bruch legt man die Teile zusammen und misst L_u = ${k(p.Lu, 1)} mm. Berechne a) die bleibende Verlängerung ΔL_Br, b) die Bruchdehnung A.`,
    asks: (p) => [{ k: 'a) ΔL_Br', unit: 'mm', v: p.Lu - p.L0, d: 1 }, { k: 'b) A', unit: '%', v: dehnung(p.Lu - p.L0, p.L0), d: 1 }],
    fehler: (p) => [{ ask: 1, v: dehnung(p.Lu - p.L0, p.Lu), msg: 'Bezogen auf die Länge nach dem Bruch. A bezieht sich immer auf L_0.' }, { ask: 1, v: (p.Lu - p.L0) / p.L0, msg: 'Noch mal 100 %: A ist in Prozent.' }],
    tipps: () => ['ΔL_Br = L_u − L_0.', 'A = ΔL_Br : L_0 · 100 %.', 'Die Bruchdehnung ist ein Mass für die grösstmögliche Dehnung.'],
    loesung: (p) => [eq('ΔL_Br = L_u − L_0'), `a) ΔL_Br = ${k(p.Lu, 1)} mm − ${p.L0} mm = <b>${k(p.Lu - p.L0, 1)} mm</b>`, eq('A = ΔL_Br : L_0 · 100 %'), `b) A = ${k(p.Lu - p.L0, 1)} mm : ${p.L0} mm · 100 % = <b>${k(dehnung(p.Lu - p.L0, p.L0), 1)} %</b>`],
  }),

  task({
    id: 'wg23', karte: 'mechanik', stufe: 3, familie: 'fehler', src: `${KR} · Fehler finden (Formeln FK S. 337)`,
    title: 'Finde den Fehler: Zugfestigkeit falsch gerechnet',
    gen: () => {
      const d = pick([8, 10, 12]), rm = pick([360, 470, 510]);
      return { d, Fe: Math.round((0.65 * rm * kreis(d)) / 10) * 10, Fm: Math.round((rm * kreis(d)) / 10) * 10, f: pick([0, 1, 2]), p: pos() };
    },
    text: (p) => {
      const S = kreis(p.d);
      const z1 = p.f === 0 ? `S_0 = π · ${p.d} mm : 4 = ${k((Math.PI * p.d) / 4, 2)} mm²` : `S_0 = π · (${p.d} mm)² : 4 = ${k(S, 2)} mm²`;
      const z2 = p.f === 1 ? `R_m = F_e : S_0 = ${k(p.Fe, 0)} N : ${k(S, 2)} mm²` : `R_m = F_m : S_0 = ${k(p.Fm, 0)} N : ${k(p.f === 0 ? (Math.PI * p.d) / 4 : S, 2)} mm²`;
      const wert = p.f === 0 ? p.Fm / ((Math.PI * p.d) / 4) : p.f === 1 ? p.Fe / S : p.Fm / S;
      const z3 = p.f === 2 ? `R_m = ${k(wert, 0)} N/mm² = ${k(wert / 100, 2)} N/cm²` : `R_m = ${k(wert, 0)} N/mm²`;
      return `Probestab d_0 = ${p.d} mm, F_e = ${k(p.Fe, 0)} N, F_m = ${k(p.Fm, 0)} N. Ein Lernender rechnet:<br>Zeile 1: ${z1}<br>Zeile 2: ${z2}<br>Zeile 3: ${z3}<br>In welcher Zeile steckt der Fehler?`;
    },
    asks: (p) => [wahl('Fehler', [`Zeile ${p.f + 1}`, ...[1, 2, 3].filter((x) => x !== p.f + 1).map((x) => `Zeile ${x}`)], ['', 'Diese Zeile stimmt.', 'Diese Zeile stimmt.'], p.p % 3)],
    tipps: () => ['Prüfe jede Formel: S_0 = π · d² : 4, R_m = F_m : S_0.', 'F_e gehört zu R_e, F_m zu R_m.', '1 N/mm² = 100 N/cm².'],
    loesung: (p) => [[`Zeile 1: Das Quadrat fehlt. Richtig: S_0 = π · d² : 4 = ${k(kreis(p.d), 2)} mm².`, 'Zeile 2: Für R_m braucht es die grösste Kraft F_m, nicht F_e.', 'Zeile 3: 1 N/mm² = 100 N/cm². Man muss mal 100 rechnen, nicht durch 100.'][p.f], `Richtig: R_m = ${k(p.Fm, 0)} N : ${k(kreis(p.d), 2)} mm² = <b>${k(p.Fm / kreis(p.d), 0)} N/mm²</b>.`],
  }),

  task({
    id: 'wg24', karte: 'mechanik', stufe: 2, familie: 'waswaere', src: `${KR} · Was wäre wenn (FK S. 337)`,
    title: 'Bleibt die Zugstange heil?',
    gen: () => {
      const d = pick([10, 12, 16, 20]), S = kreis(d);
      const zone = pick([0, 1, 2]);
      const sigma = zone === 0 ? rng(80, 200, 10) : zone === 1 ? rng(260, 340, 10) : rng(380, 450, 10);
      return { d, F: Math.round((sigma * S) / 100) * 100, zone, p: pos() };
    },
    draw: (p) => B.zugprobe({ S0: `d = ${p.d} mm`, F: `${k(p.F / 1000, 1)} kN` }),
    text: (p) => `Eine Zugstange aus S235JR (R_e ≈ 235 N/mm², R_m ≈ 360 N/mm²) mit d = ${p.d} mm trägt F = ${k(p.F, 0)} N. a) Berechne die Zugspannung σ_z. b) Was passiert mit der Stange?`,
    asks: (p) => {
      const s = spannung(p.F, kreis(p.d));
      const z = s < 235 ? 0 : s < 360 ? 1 : 2;
      const o = ['dehnt sich nur elastisch', 'wird gestreckt (bleibend länger)', 'schnürt sich ein und reisst'];
      return [{ k: 'a) σ_z', unit: 'N/mm²', v: s }, wahl('b) Zustand', [o[z], ...o.filter((_, j) => j !== z)], ['', 'Vergleiche σ_z mit R_e und R_m.', 'Vergleiche σ_z mit R_e und R_m.'], p.p % 3)];
    },
    tipps: () => ['σ_z = F : S_0, S_0 = π · d² : 4.', 'Unter R_e: elastisch. Zwischen R_e und R_m: plastisch gestreckt.', 'Ab R_m: Einschnürung und Bruch.'],
    loesung: (p) => {
      const s = spannung(p.F, kreis(p.d));
      return [eq('σ_z = F : S_0'), `σ_z = ${k(p.F, 0)} N : ${k(kreis(p.d), 2)} mm² = <b>${k(s, 0)} N/mm²</b>`, s < 235 ? 'σ_z < R_e: Die Stange dehnt sich nur <b>elastisch</b> und federt zurück.' : s < 360 ? 'R_e < σ_z < R_m: Die Stange wird <b>gestreckt</b> und bleibt länger.' : 'σ_z > R_m: Die Stange <b>schnürt sich ein und reisst</b>.', 'Mehr zur Sicherheit: Werkstoff › Festigkeitslehre rechnen.'];
    },
  }),

  // ============================================================ Fertigungs- und chemisch-technologische Eigenschaften, Auswahl
  task({
    id: 'wg25', karte: 'fertigung', stufe: 1, familie: 'begruenden', src: `${FK} S. 338`,
    title: 'Welcher Werkstoff eignet sich für das Verfahren?',
    gen: () => {
      const F = [
        { e: 'Giessbarkeit', v: 'Giessen eines Getriebegehäuses', r: 'Gusseisen', f: ['gehärteter Stahl', 'Titan', 'Hartmetall'], w: 'Gusseisen bildet eine dünnflüssige Schmelze und füllt die Form.' },
        { e: 'Umformbarkeit', v: 'Tiefziehen einer Blechschale', r: 'kohlenstoffarmer Stahl', f: ['Gusseisen', 'gehärteter Stahl', 'Hartmetall'], w: 'Kohlenstoffarme Stähle verformen sich gut plastisch.' },
        { e: 'Zerspanbarkeit', v: 'leichtes Drehen mit guter Oberfläche', r: 'unlegierter Stahl', f: ['nichtrostender Stahl', 'Titan', 'gehärteter Stahl'], w: 'Unlegierte Stähle, Gusseisen und Aluminium spanen gut.' },
        { e: 'Schweissbarkeit', v: 'Schweissen eines Rahmens ohne Sonderverfahren', r: 'Baustahl mit wenig C', f: ['Gusseisen', 'Werkzeugstahl mit viel C', 'Hartmetall'], w: 'Stähle mit wenig Kohlenstoff sind gut schweissbar.' },
        { e: 'Härtbarkeit', v: 'Härten eines Meissels', r: 'Werkzeugstahl', f: ['Reinaluminium', 'Kupfer', 'Blei'], w: 'Die meisten Stähle sind härtbar.' },
      ];
      return { x: pick(F), p: pos() };
    },
    text: (p) => `Verfahren: ${p.x.v}. Welcher Werkstoff ist dafür am besten geeignet?`,
    asks: (p) => [wahl('Werkstoff', [p.x.r, ...p.x.f], ['', ...p.x.f.map((x) => `${x}: schlecht geeignet für dieses Verfahren.`)], p.p % 4)],
    tipps: (p) => [`Gefragt ist die ${p.x.e}.`, 'Gut giessbar: Gusseisen. Gut umformbar: weiche Stähle. Gut spanbar: unlegierter Stahl, Alu.', 'Sehr zähe oder sehr harte Werkstoffe sind schwer zu spanen.'],
    loesung: (p) => [`<b>${p.x.r}</b> (${p.x.e}).`, p.x.w],
  }),

  task({
    id: 'wg26', karte: 'fertigung', stufe: 2, familie: 'begruenden', src: `${FK} S. 334 (Bohrmaschine)`,
    title: 'Werkstoffe einer Bohrmaschine',
    gen: () => {
      const T = [
        { t: 'Zahnrad im Handvorschub', e: 'hohe Festigkeit', w: 'Vergütungsstahl' },
        { t: 'Bohrer', e: 'grosse Härte', w: 'gehärteter Werkzeugstahl' },
        { t: 'Riemen des Riementriebs', e: 'elastisch, grosse Zugkraft', w: 'Kunststoff mit Stahldraht' },
        { t: 'Fuss und Tisch', e: 'schwierige Form, dämpft Schwingungen', w: 'Gusseisenwerkstoff' },
      ];
      return { i: pick([0, 1, 2, 3]), T, p: pos() };
    },
    text: (p) => `Bohrmaschine: Das Bauteil «${p.T[p.i].t}» braucht: ${p.T[p.i].e}. Welcher Werkstoff passt?`,
    asks: (p) => [wahl('Werkstoff', [p.T[p.i].w, ...p.T.filter((_, j) => j !== p.i).map((x) => x.w)], ['', ...p.T.filter((_, j) => j !== p.i).map((x) => `Passt zu «${x.t}» (${x.e}).`)], p.p % 4)],
    tipps: () => ['Zuerst die Aufgabe des Bauteils beschreiben.', 'Dann die nötige Eigenschaft.', 'Dann den Werkstoff, der diese Eigenschaft hat.'],
    loesung: (p) => [`<b>${p.T[p.i].w}</b>: ${p.T[p.i].e}.`, 'Regel (FK): Werkstoff wählen, der die Funktion am besten erfüllt, günstig zu fertigen ist und die Umwelt nicht belastet.'],
  }),

  task({
    id: 'wg27', karte: 'fertigung', stufe: 1, familie: 'begruenden', src: `${FK} S. 338–339, Wiederholung 8`,
    title: 'Korrosion vermeiden',
    gen: () => ({ p: pos() }),
    text: () => 'Ein Gestell aus unlegiertem Stahl steht in feuchter Luft. Wie vermeidet man Korrosion für lange Zeit?',
    asks: (p) => [wahl('Massnahme', ['Oberfläche anstreichen oder beschichten', 'Oberfläche feiner schleifen', 'Gestell vor dem Einbau härten', 'Gestell vor dem Einbau vergüten'], ['', 'Glatter rostet genauso.', 'Härten ändert die Härte, nicht die Korrosion.', 'Vergüten ändert die Festigkeit, nicht die Korrosion.'], p.p % 4)],
    tipps: () => ['Korrosion beginnt an der Oberfläche.', 'Feuchte Luft darf nicht an das Metall.', 'Anstrich, Beschichtung oder Oberflächenbehandlung.'],
    loesung: () => ['<b>Anstreichen oder beschichten</b> (oder eine andere Oberflächenbehandlung).', 'Unlegierter Stahl und Gusseisen rosten an feuchter Luft. Nichtrostende Stähle und viele Cu- und Al-Werkstoffe sind beständig. Mehr: Werkstoff › Korrosion.'],
  }),

  task({
    id: 'wg28', karte: 'fertigung', stufe: 2, familie: 'begruenden', src: `${FK} S. 334, Tabelle 1`,
    title: 'Frage an den Werkstoff: Welche Eigenschaften?',
    gen: () => ({ i: pick([0, 1, 2, 3, 4]), p: pos() }),
    text: (p) => `Bei der Werkstoffwahl fragt man: «${[
      'Ist der Werkstoff wegen Gewicht, Schmelztemperatur oder Leitfähigkeit geeignet?',
      'Kann der Werkstoff den Kräften auf das Bauteil standhalten?',
      'Verschleisst der Werkstoff an den Gleitflächen?',
      'Lässt sich das Bauteil mit einem Verfahren kostengünstig fertigen?',
      'Wird der Werkstoff von umgebenden Stoffen oder bei Hitze angegriffen?',
    ][p.i]}» Welche Eigenschaften geben Antwort?`,
    asks: (p) => {
      const o = ['physikalische Eigenschaften', 'mechanisch-technologische Eigenschaften', 'Verschleisseigenschaften', 'fertigungstechnische Eigenschaften', 'chemisch-technologische Eigenschaften'];
      const r = [o[p.i], ...andere(o, o[p.i], 3)];
      return [wahl('Eigenschaften', r, r.map(() => 'Passt zu einer anderen Frage.'), p.p % 4)];
    },
    tipps: () => ['Gewicht, Schmelzen, Strom → physikalisch.', 'Kräfte → mechanisch-technologisch. Verfahren → fertigungstechnisch.', 'Angriff durch Stoffe, Hitze → chemisch-technologisch.'],
    loesung: (p) => [`<b>${['physikalische', 'mechanisch-technologische', 'Verschleiss-', 'fertigungstechnische', 'chemisch-technologische'][p.i]}${p.i === 2 ? 'eigenschaften' : ' Eigenschaften'}</b>.`, ['z. B. Dichte, Schmelztemperatur, Leitfähigkeit.', 'z. B. Festigkeit, Härte, Elastizität.', 'abhängig von Werkstoffpaarung, Schmierung, Kräften, Geschwindigkeit, Temperatur.', 'z. B. Giessbarkeit, Spanbarkeit.', 'z. B. Korrosionsverhalten, Zunderbeständigkeit.'][p.i]],
  }),

  task({
    id: 'wg29', karte: 'fertigung', stufe: 3, familie: 'waswaere', src: `${KR} · Was wäre wenn (FK S. 334)`,
    title: 'Maschinenfuss geschweisst statt gegossen?',
    gen: () => ({ p: pos() }),
    text: () => 'Ein Konstrukteur will den Fuss einer Bohrmaschine nicht mehr aus Gusseisen giessen, sondern aus Baustahl-Blech schweissen. Welche Eigenschaft des Gusseisens fehlt dann vor allem?',
    asks: (p) => [wahl('Eigenschaft', ['gute Schwingungsdämpfung', 'gute Schweissbarkeit', 'hohe Zugfestigkeit', 'hohe Zähigkeit'], ['', 'Baustahl ist besser schweissbar als Gusseisen.', 'Baustahl hat eine höhere Zugfestigkeit.', 'Baustahl ist zäher als Gusseisen.'], p.p % 4)],
    tipps: () => ['Warum nimmt die FK für den Fuss Gusseisen?', 'Zwei Gründe: schwierige Form und …', '… Gusseisen dämpft Schwingungen.'],
    loesung: () => ['Es fehlt die <b>gute Schwingungsdämpfung</b> des Gusseisens.', 'Geschweisste Gestelle sind fester und zäher, können aber mehr schwingen. Man füllt sie darum manchmal mit Beton oder Sand.'],
  }),

  // ============================================================ Roheisen und Stahl
  task({
    id: 'wg30', karte: 'stahl', stufe: 1, familie: 'bild', src: `${FK} S. 345`,
    title: 'Bild deuten: Hochofen',
    gen: () => ({ f: pick(['Roheisen', 'Schlacke', 'Heissluft', 'Gichtgas', 'Beschickung'] as const), p: pos() }),
    draw: (p) => B.hochofen({ frage: p.f }),
    text: () => 'Was gehört an die Stelle mit dem «?» im Hochofen?',
    asks: (p) => {
      const n: Record<string, string> = { Roheisen: 'Roheisen', Schlacke: 'Schlacke', Heissluft: 'Heissluft', Gichtgas: 'Gichtgas', Beschickung: 'Erz, Koks, Zuschläge' };
      const nah: Record<string, string[]> = { Roheisen: ['Schlacke', 'Heissluft', 'Gichtgas'], Schlacke: ['Roheisen', 'Gichtgas', 'Heissluft'], Heissluft: ['Gichtgas', 'Roheisen', 'Schlacke'], Gichtgas: ['Heissluft', 'Schlacke', 'Roheisen'], Beschickung: ['Roheisen', 'Gichtgas', 'Schlacke'] };
      return [wahl('Teil', [n[p.f], ...nah[p.f].map((x) => n[x])], ['', ...nah[p.f].map((x) => `${n[x]} ist an einer anderen Stelle.`)], p.p % 4)];
    },
    tipps: () => ['Oben kommt alles hinein, unten fliesst die Schmelze ab.', 'Unten seitlich wird heisse Luft eingeblasen.', 'Schlacke schwimmt auf dem schwereren Roheisen.'],
    loesung: (p) => [`Beim «?»: <b>${p.f === 'Beschickung' ? 'Erz, Koks, Zuschläge' : p.f}</b>.`, 'Oben: Beschickung schichtweise, Gichtgas entweicht. Unten: Heissluft durch Düsen. Abstich: Roheisen ganz unten, Schlacke darüber.'],
  }),

  task({
    id: 'wg31', karte: 'stahl', stufe: 1, familie: 'begruenden', src: `${FK} S. 345`,
    title: 'Was macht der Koks im Hochofen?',
    gen: () => ({ s: pick(Object.keys(HO_ROLLE)), p: pos() }),
    draw: () => B.hochofen(),
    text: (p) => `Welche Aufgabe hat «${p.s}» im Hochofen?`,
    asks: (p) => {
      const r = [HO_ROLLE[p.s], ...Object.keys(HO_ROLLE).filter((x) => x !== p.s).map((x) => HO_ROLLE[x])];
      return [wahl('Aufgabe', r, ['', ...Object.keys(HO_ROLLE).filter((x) => x !== p.s).map((x) => `Das ist die Aufgabe von «${x}».`)], p.p % 4)];
    },
    tipps: () => ['Koks ist fast reiner Kohlenstoff.', 'Er verbrennt teilweise (Wärme) und nimmt dem Erz den Sauerstoff weg (Reduktion).', 'Zuschläge binden die erdigen Teile zu Schlacke.'],
    loesung: (p) => [`${p.s}: <b>${HO_ROLLE[p.s]}</b>.`, 'Merksatz: Im Hochofen werden Eisenerze durch Reduktion in Roheisen umgewandelt.'],
  }),

  task({
    id: 'wg32', karte: 'stahl', stufe: 1, familie: 'begruenden', src: `${FK} S. 346, Wiederholung 1`,
    title: 'Was heisst «Frischen»?',
    gen: () => ({ p: pos() }),
    draw: () => B.stahlweg({ frage: 3 }),
    text: () => 'Was versteht man unter dem «Frischen» von Roheisen?',
    asks: (p) => [wahl('Frischen', [
      'Kohlenstoff senken und Begleitstoffe entfernen',
      'Kohlenstoff erhöhen und Begleitstoffe zufügen',
      'Eisenerz mit Koks zu Roheisen reduzieren',
      'flüssigen Stahl zu Strängen vergiessen',
    ], ['', 'Umgekehrt: Roheisen hat zu viel C.', 'Das geschieht im Hochofen.', 'Das ist der Strangguss nach dem Frischen.'], p.p % 4)],
    tipps: () => ['Roheisen hat etwa 4 % C. Stahl hat unter 2 % C.', 'Dazu Si, Mn, S, P als Begleitstoffe.', 'Sauerstoff verbrennt den Überschuss.'],
    loesung: () => ['Frischen: Der <b>Kohlenstoffgehalt wird gesenkt</b> und die <b>unerwünschten Begleitstoffe</b> (Si, Mn, S, P) werden fast ganz entfernt.', 'Verfahren: Sauerstoffaufblas-Verfahren, kombiniertes Blasverfahren, Elektrostahl-Verfahren.'],
  }),

  task({
    id: 'wg33', karte: 'stahl', stufe: 2, familie: 'bild', src: `${FK} S. 346 (Bild 1)`,
    title: 'Bild deuten: Schritt im Konverter',
    gen: () => ({ i: pick([0, 1, 2, 3] as const), p: pos() }),
    draw: (p) => B.konverter(p.i, { frage: true }),
    text: () => 'Sauerstoffaufblas-Verfahren: Welcher Schritt ist im Bild zu sehen?',
    asks: (p) => [wahl('Schritt', [KONV[p.i].t, ...KONV.filter((_, j) => j !== p.i).map((x) => x.t)], ['', ...KONV.filter((_, j) => j !== p.i).map((x) => `${x.t}: ${x.d}.`)], p.p % 4)],
    tipps: () => ['Wie steht der Konverter? Schräg, aufrecht, gekippt?', 'Lanze von oben → Sauerstoff wird geblasen.', 'Stahl fliesst durch das Ausgussloch, Schlacke über den Rand.'],
    loesung: (p) => [`Schritt ${p.i + 1}: <b>${KONV[p.i].t}</b>: ${KONV[p.i].d}.`, 'Reihenfolge: 1 Beschicken, 2 Blasen, 3 Stahl abstechen, 4 Schlacke abgiessen.'],
  }),

  task({
    id: 'wg34', karte: 'stahl', stufe: 2, familie: 'umgekehrt', src: `${FK} S. 345–348`,
    title: 'Vom Erz zum Halbzeug: Was fehlt?',
    gen: () => ({ i: pick([1, 2, 3, 4, 5, 6]), p: pos() }),
    draw: (p) => B.stahlweg({ frage: p.i }),
    text: () => 'Welcher Schritt fehlt beim «?» im Weg vom Erz zum Halbzeug?',
    asks: (p) => {
      const n = B.WEG_BILD.map((x) => x[0]);
      return [wahl('Schritt', [n[p.i], ...andere(n.slice(1), n[p.i], 3)], ['', 'Steht an einer anderen Stelle.', 'Steht an einer anderen Stelle.', 'Steht an einer anderen Stelle.'], p.p % 4)];
    },
    tipps: () => ['Folge den Pfeilen.', 'Hochofen → Roheisen → Frischen → Nachbehandeln.', 'Dann vergiessen (Strangguss) und walzen.'],
    loesung: (p) => [`Beim «?»: <b>${B.WEG_BILD[p.i][0]}</b> (${B.WEG_BILD[p.i][1]}).`, 'Ganzer Weg: Erz und Koks → Hochofen → Roheisen → Konverter oder Elektroofen → Nachbehandeln → Strangguss → Walzen zu Halbzeug.'],
  }),

  task({
    id: 'wg35', karte: 'stahl', stufe: 2, familie: 'begruenden', src: `${FK} S. 346–347, Wiederholung 2`,
    title: 'Welches Verfahren zur Stahlherstellung?',
    gen: () => ({ f: pick(['aufblas', 'kombi', 'elektro'] as Frisch[]), p: pos() }),
    text: (p) => `«${FRISCH[p.f].merk}» Welches Verfahren ist gemeint?`,
    asks: (p) => {
      const o: Frisch[] = ['aufblas', 'kombi', 'elektro'];
      const r = [p.f, ...o.filter((x) => x !== p.f)];
      return [wahl('Verfahren', r.map((x) => FRISCH[x].name), r.map((x) => `${FRISCH[x].name}: ${FRISCH[x].merk}`), p.p % 3)];
    },
    tipps: () => ['Konverter mit Sauerstoff von oben: Aufblas-Verfahren.', 'Zusätzlich Gas durch den Boden: kombiniert.', 'Lichtbogen und viel Schrott: Elektrostahl.'],
    loesung: (p) => [`<b>${FRISCH[p.f].name}</b> im ${FRISCH[p.f].ofen}, Einsatz: ${FRISCH[p.f].einsatz}.`, 'Heute wird meist das kombinierte Verfahren genutzt. Mit dem Lichtbogenofen wird Schrott recycelt.'],
  }),

  task({
    id: 'wg36', karte: 'stahl', stufe: 2, familie: 'begruenden', src: `${FK} S. 347, Wiederholung 3–5`,
    title: 'Nachbehandlung: Was bewirkt sie?',
    gen: () => ({ n: pick(['desox', 'vakuum', 'spuel', 'umschm'] as Nach[]), p: pos() }),
    text: (p) => `Was geschieht bei der ${NACH[p.n].name} des Stahls?`,
    asks: (p) => {
      const o: Nach[] = ['desox', 'vakuum', 'spuel', 'umschm'];
      const r = [p.n, ...o.filter((x) => x !== p.n)];
      return [wahl('Wirkung', r.map((x) => NACH[x].was), r.map((x) => `Das ist die ${NACH[x].name}.`), p.p % 4)];
    },
    tipps: () => ['Alle Nachbehandlungen entfernen unerwünschte Stoffe.', 'Desoxidation → Sauerstoff. Vakuum → Gase. Spülgas → Verunreinigungen.', 'Umschmelzen → besonders reiner Edelstahl.'],
    loesung: (p) => [`${NACH[p.n].name}: <b>${NACH[p.n].was}</b>.`, 'Zweck aller Nachbehandlungen: bessere Stahlqualität, weil unerwünschte Begleitstoffe entfernt werden.'],
  }),

  task({
    id: 'wg37', karte: 'stahl', stufe: 3, familie: 'begruenden', src: `${FK} S. 348, Wiederholung 6`,
    title: 'Strangguss: Was ist kein Vorteil?',
    gen: () => ({ p: pos() }),
    draw: () => B.stahlweg({ frage: 5 }),
    text: () => 'Welche Aussage ist <b>kein</b> Vorteil des Stranggusses gegenüber dem Blockguss?',
    asks: (p) => [wahl('kein Vorteil', [
      'grössere Blöcke für schwere Schmiedestücke',
      'Stränge nahe an den Massen der Profile',
      'weniger Walzgänge bis zum Fertigprofil',
      'feineres Gefüge durch rasches Abkühlen',
    ], ['', 'Das ist ein Vorteil.', 'Das ist ein Vorteil.', 'Das ist ein Vorteil.'], p.p % 4)],
    tipps: () => ['Strangguss läuft kontinuierlich.', 'Der Strang hat schon fast die Form des Profils.', 'Für sehr grosse Schmiedestücke giesst man noch Kokillenblöcke.'],
    loesung: () => ['<b>Grössere Blöcke für Schmiedestücke</b> sind kein Vorteil des Stranggusses: Dafür giesst man Kokillenblöcke.', 'Vorteile Strangguss: Stränge nahe am Fertigprofil, wenig Walzgänge, feineres Gefüge.'],
  }),

  task({
    id: 'wg38', karte: 'stahl', stufe: 2, familie: 'schaetzen', src: `${KR} · Kopfrechnen (FK S. 345–346: Roheisen ≈ 4 % C)`,
    title: 'Kopfrechnen: Wie viel Kohlenstoff verbrennt?',
    gen: () => ({ m: pick([50, 100, 150, 200, 250, 300]), c: pick([0.2, 0.5, 1]) }),
    text: (p) => `In einem Konverter sind ${p.m} t Roheisen mit 4 % Kohlenstoff. Nach dem Frischen hat der Stahl noch ${k(p.c, 1)} % C. Wie viele Tonnen Kohlenstoff sind verbrannt? (Annahme: Die Masse bleibt sonst gleich.)`,
    asks: (p) => [{ k: 'm_C', unit: 't', v: (p.m * (4 - p.c)) / 100, d: 2 }],
    fehler: (p) => [{ ask: 0, v: (p.m * 4) / 100, msg: 'Das ist aller Kohlenstoff im Roheisen. Ein Rest bleibt im Stahl.' }],
    tipps: () => ['Unterschied der Gehalte: 4 % − Rest-C.', '1 % von 100 t = 1 t.', 'm_C = m · (4 % − c) : 100 %.'],
    loesung: (p) => ['Formel ohne Zahlen: m_C = m · (4 % − c) : 100 %', `Unterschied: 4 % − ${k(p.c, 1)} % = ${k(4 - p.c, 1)} %`, `m_C = ${p.m} t · ${k(4 - p.c, 1)} % = <b>${k((p.m * (4 - p.c)) / 100, 2)} t</b>`, 'Der Kohlenstoff verbrennt zu CO und CO₂ und steigt als Gas auf.'],
  }),

  // ============================================================ Gefahrstoffe und Kennzeichnung
  task({
    id: 'wg39', karte: 'gefahr', stufe: 1, familie: 'bild', src: `${TB} S. 415`,
    title: 'Piktogramm deuten: Welche Gefahr?',
    gen: () => ({ c: pick(GHS_CODES), p: pos() }),
    draw: (p) => B.ghs(p.c),
    text: () => 'Welche Gefahr zeigt dieses GHS-Piktogramm?',
    asks: (p) => [wahl('Gefahr', [GHS[p.c].erl, ...GHS_NAH[p.c].map((x) => GHS[x].erl)], ['', ...GHS_NAH[p.c].map((x) => `«${GHS[x].erl}» hat das Symbol ${GHS[x].symbol} (${x}).`)], p.p % 4)],
    tipps: () => ['Rote Raute, schwarzes Symbol: GHS.', 'Flamme → entzündlich, Flamme über Kreis → brandfördernd.', 'Totenkopf → giftig, Ausrufezeichen → Reizung, Person mit Stern → krebsauslösend.'],
    loesung: (p) => [`${p.c} «${GHS[p.c].symbol}»: <b>${GHS[p.c].erl}</b>.`, `Signalwort im TB: ${GHS[p.c].wort}.`],
  }),

  task({
    id: 'wg40', karte: 'gefahr', stufe: 1, familie: 'bild', src: `${TB} S. 415`,
    title: 'Piktogramm: Welcher Code?',
    gen: () => ({ c: pick(GHS_CODES), p: pos() }),
    draw: (p) => B.ghs(p.c),
    text: () => 'Welchen Code hat dieses Piktogramm?',
    asks: (p) => [wahl('Code', [p.c, ...GHS_NAH[p.c]], ['', ...GHS_NAH[p.c].map((x) => `${x} ist «${GHS[x].symbol}».`)], p.p % 4)],
    tipps: () => ['01 bis 04: physikalische Gefahren (Explosion, Flamme, Flamme über Kreis, Gasflasche).', '05 bis 08: Gesundheit (ätzend, Totenkopf, Ausrufezeichen, Gesundheitsgefahr).', '09: Umwelt.'],
    loesung: (p) => [`<b>${p.c}</b>: ${GHS[p.c].symbol} (${GHS[p.c].erl}).`, 'Reihe: 01 Bombe, 02 Flamme, 03 Flamme über Kreis, 04 Gasflasche, 05 Ätzwirkung, 06 Totenkopf, 07 Ausrufezeichen, 08 Gesundheitsgefahr, 09 Umwelt.'],
  }),

  task({
    id: 'wg41', karte: 'gefahr', stufe: 1, familie: 'umgekehrt', src: `${TB} S. 415`,
    title: 'Welches Piktogramm passt zur Gefahr?',
    gen: () => { const c = pick(GHS_CODES); const reihe = mischen([c, ...GHS_NAH[c]]); return { c, reihe, p: pos() }; },
    draw: (p) => B.ghsReihe(p.reihe, { nr: true }),
    text: (p) => `Welches Piktogramm (A bis D) bedeutet «${GHS[p.c].erl}»?`,
    asks: (p) => {
      const i = p.reihe.indexOf(p.c);
      const L = ['A', 'B', 'C', 'D'];
      return [{ kind: 'choice' as const, k: 'Piktogramm', opts: L, a: i, why: L.map((_, j) => (j === i ? undefined : `${L[j]} ist ${p.reihe[j]} «${GHS[p.reihe[j] as Ghs].symbol}»: ${GHS[p.reihe[j] as Ghs].erl}.`)) }];
    },
    tipps: () => ['Schau das Symbol in jeder Raute an.', 'Flamme = brennt selbst. Flamme über Kreis = hilft anderem beim Brennen.', 'Ausrufezeichen = Reizung. Person mit Stern = schwerer Gesundheitsschaden.'],
    loesung: (p) => [`<b>${String.fromCharCode(65 + p.reihe.indexOf(p.c))}</b>: ${p.c} «${GHS[p.c].symbol}».`],
  }),

  task({
    id: 'wg42', karte: 'gefahr', stufe: 2, familie: 'bild', src: `${TB} S. 415 und 419`,
    title: 'Etikett lesen: Welches Signalwort?',
    gen: () => ({ s: pick(STOFFE), p: pos() }),
    draw: (p) => B.etikett(p.s, { ohne: 'wort' }),
    text: (p) => `Etikett von ${p.s.name}. Welches Signalwort steht darauf (nach TB S. 419)?`,
    asks: (p) => {
      const o = p.s.wort === 'Gefahr' ? ['Gefahr', 'Achtung'] : ['Achtung', 'Gefahr'];
      return [wahl('Signalwort', o, ['', p.s.wort === 'Gefahr' ? '«Achtung» gilt nur für geringere Risiken.' : 'Argon und Stickstoff haben nur die Gasflasche: «Achtung».'], p.p % 2)];
    },
    tipps: () => ['«Gefahr» warnt vor gravierenden Gefährdungen.', '«Achtung» weist auf geringere Risiken hin.', 'Hat ein Stoff mehrere Piktogramme, zählt die stärkste Gefahr.'],
    loesung: (p) => [`${p.s.name}: <b>${p.s.wort}</b>.`, p.s.wort === 'Gefahr' && p.s.ghs.includes('GHS04') ? 'Achtung: Im TB S. 415 steht bei GHS04 allein «Achtung». Hat der Stoff noch eine stärkere Gefahr (hier Flamme, Totenkopf usw.), gilt «Gefahr».' : `Piktogramme: ${p.s.ghs.join(', ')}.`],
  }),

  task({
    id: 'wg43', karte: 'gefahr', stufe: 2, familie: 'begruenden', src: `${TB} S. 416–418`,
    title: 'H-Satz oder P-Satz: Was bedeutet er?',
    gen: () => { const typ = pick(['H', 'P'] as const); const L = typ === 'H' ? H : P; return { typ, c: pick(Object.keys(L)), p: pos() }; },
    text: (p) => `Was bedeutet der ${p.typ === 'H' ? 'Gefahrenhinweis' : 'Sicherheitshinweis'} ${p.c}?`,
    asks: (p) => {
      const L = p.typ === 'H' ? H : P;
      const f = andere(Object.keys(L), p.c, 3);
      return [wahl(p.c, [L[p.c], ...f.map((x) => L[x])], ['', ...f.map((x) => `Das ist ${x}.`)], p.p % 4)];
    },
    tipps: (p) => [p.typ === 'H' ? 'H = Hazard: Gefahrenhinweis.' : 'P = Precautionary: Sicherheitshinweis.', p.typ === 'H' ? 'H2.. physikalisch, H3.. Gesundheit, H4.. Umwelt.' : 'P1.. allgemein, P2.. Prävention, P3.. Reaktion, P4.. Aufbewahrung, P5.. Entsorgung.', 'Nachschlagen: TB S. 416 (H), S. 417–418 (P).'],
    loesung: (p) => [`${p.c}: <b>${(p.typ === 'H' ? H : P)[p.c]}</b>.`, p.typ === 'H' ? `Gruppe: ${hGruppe(p.c)}.` : `Gruppe: ${pGruppe(p.c)}.`],
  }),

  task({
    id: 'wg44', karte: 'gefahr', stufe: 2, familie: 'begruenden', src: `${TB} S. 416–418`,
    title: 'Code lesen: Welche Art von Hinweis?',
    gen: () => {
      const L = [...Object.keys(H), ...Object.keys(P)];
      return { c: pick(L), p: pos() };
    },
    text: (p) => `Auf einem Kanister steht ${p.c}. Was für ein Hinweis ist das?`,
    asks: (p) => {
      const o = p.c[0] === 'H'
        ? ['Gefahrenhinweis: physikalische Gefahr', 'Gefahrenhinweis: Gesundheitsgefahr', 'Gefahrenhinweis: Umweltgefahr', 'Sicherheitshinweis: Prävention']
        : ['Sicherheitshinweis: Allgemein', 'Sicherheitshinweis: Prävention', 'Sicherheitshinweis: Reaktion', 'Sicherheitshinweis: Aufbewahrung'];
      const r = p.c[0] === 'H' ? `Gefahrenhinweis: ${hGruppe(p.c)}` : `Sicherheitshinweis: ${pGruppe(p.c)}`;
      const f = o.filter((x) => x !== r).slice(0, 3);
      return [wahl('Art', [r, ...f], ['', ...f.map(() => 'Prüfe den Buchstaben und die erste Ziffer.')], p.p % 4)];
    },
    tipps: () => ['Buchstabe H = Gefahrenhinweis, P = Sicherheitshinweis.', 'H: 2 physikalisch, 3 Gesundheit, 4 Umwelt.', 'P: 1 allgemein, 2 Prävention, 3 Reaktion, 4 Aufbewahrung.'],
    loesung: (p) => [`${p.c}: <b>${p.c[0] === 'H' ? `Gefahrenhinweis, ${hGruppe(p.c)}` : `Sicherheitshinweis, ${pGruppe(p.c)}`}</b>.`, `Bedeutung: ${(p.c[0] === 'H' ? H : P)[p.c]}.`],
  }),

  task({
    id: 'wg45', karte: 'gefahr', stufe: 2, familie: 'bild', src: `${TB} S. 419`,
    title: 'Etikett: Welcher Stoff ist es?',
    gen: () => {
      const s = pick(STOFFE);
      const key = (x: { ghs: string[] }) => x.ghs.join();
      const f = mischen(STOFFE.filter((x) => key(x) !== key(s))).reduce<typeof STOFFE>((a, x) => (a.some((y) => key(y) === key(x)) ? a : [...a, x]), []).slice(0, 3);
      return { s, f, p: pos() };
    },
    draw: (p) => B.etikett(p.s, { ohne: 'name' }),
    text: () => 'Auf dem Etikett fehlt der Name. Welcher Stoff passt zu den Piktogrammen und H-Sätzen?',
    asks: (p) => [wahl('Stoff', [p.s.name, ...p.f.map((x) => x.name)], ['', ...p.f.map((x) => `${x.name} hat ${x.ghs.join(', ')}.`)], p.p % 4)],
    tipps: () => ['Zähle die Piktogramme und lies die Symbole.', 'Nur Gasflasche → nicht brennbares Gas unter Druck.', 'Ätzwirkung → Säure.'],
    loesung: (p) => [`<b>${p.s.name}</b>: ${p.s.ghs.join(', ')}, ${p.s.wort}, ${p.s.h.join(', ')}.`, `Bemerkung (TB): ${p.s.bem}.`],
  }),

  task({
    id: 'wg46', karte: 'gefahr', stufe: 2, familie: 'bild', src: `${TB} S. 414 (GefStoffV § 8–11)`,
    title: 'Schutzmassnahmen: Was kommt zuerst?',
    gen: () => ({ i: pick([0, 1, 2, 3]), p: pos() }),
    draw: (p) => B.rangfolge('Rangfolge der Schutzmassnahmen', SCHUTZ, { frage: p.i }),
    text: () => 'Der Arbeitgeber muss die Schutzmassnahmen in einer festen Rangfolge treffen. Was gehört an die Stelle «?»?',
    asks: (p) => [wahl('Massnahme', [SCHUTZ[p.i], ...SCHUTZ.filter((_, j) => j !== p.i)], ['', ...SCHUTZ.filter((_, j) => j !== p.i).map(() => 'Steht an einer anderen Stelle der Rangfolge.')], p.p % 4)],
    tipps: () => ['Am besten: Der Stoff kommt gar nicht erst heraus.', 'Dann: dort absaugen, wo er entsteht.', 'Die Schutzausrüstung (PSA) kommt zuletzt.'],
    loesung: (p) => [`Stufe ${p.i + 1}: <b>${SCHUTZ[p.i]}</b>.`, 'Reihenfolge: 1 Freisetzung verhindern, 2 an der Entstehungsstelle abführen, 3 Raum belüften, 4 PSA.'],
  }),

  task({
    id: 'wg47', karte: 'gefahr', stufe: 1, familie: 'begruenden', src: `${TB} S. 413`,
    title: 'Arbeitsplatz: Welche Schutzmassnahme?',
    gen: () => ({ i: pick(ARBEIT.map((_, j) => j)), p: pos() }),
    text: (p) => `Tätigkeit «${ARBEIT[p.i].taet}» mit ${ARBEIT[p.i].stoff}: Gefahr ${ARBEIT[p.i].gef}. Welche Schutzmassnahme passt?`,
    asks: (p) => {
      const f = andere(ARBEIT.map((_, j) => j), p.i, 3);
      return [wahl('Massnahme', [ARBEIT[p.i].schutz, ...f.map((j) => ARBEIT[j].schutz)], ['', ...f.map((j) => `Passt zu «${ARBEIT[j].taet}».`)], p.p % 4)];
    },
    tipps: () => ['Was entsteht bei der Tätigkeit: Nebel, Dampf, Rauch, Staub?', 'Rauch und Staub am Entstehungsort absaugen.', 'Bei Augen- und Hautgefahr: Schutzbrille, Handschuhe.'],
    loesung: (p) => [`${ARBEIT[p.i].taet}: <b>${ARBEIT[p.i].schutz}</b>.`],
  }),

  task({
    id: 'wg48', karte: 'gefahr', stufe: 1, familie: 'bild', src: `${TB} S. 421`,
    title: 'Sicherheitszeichen: Form und Farbe',
    gen: () => ({ z: pick(ZEICHEN_LISTE), p: pos() }),
    draw: (p) => B.sicherheitszeichen([p.z]),
    text: () => 'Zu welcher Art Sicherheitszeichen gehören diese Form und Farbe?',
    asks: (p) => {
      const nah: Record<string, typeof ZEICHEN_LISTE> = { E: ['F', 'M', 'W'], F: ['P', 'E', 'W'], M: ['P', 'E', 'W'], P: ['F', 'M', 'W'], W: ['P', 'M', 'E'] };
      return [wahl('Art', [ZEICHEN[p.z].name, ...nah[p.z].map((x) => ZEICHEN[x].name)], ['', ...nah[p.z].map((x) => `${ZEICHEN[x].name}: ${ZEICHEN[x].farbe}, ${ZEICHEN[x].form}.`)], p.p % 4)];
    },
    tipps: () => ['Rund mit rotem Rand und Balken: Verbot. Rund und blau: Gebot.', 'Gelbes Dreieck: Warnung.', 'Grünes Rechteck: Rettung. Rotes Rechteck: Brandschutz.'],
    loesung: (p) => [`<b>${ZEICHEN[p.z].name}</b>: ${ZEICHEN[p.z].farbe}, ${ZEICHEN[p.z].form}. Beispiel: ${ZEICHEN[p.z].bsp}.`, 'Achtung: GHS-Piktogramme (rote Raute) sind keine Sicherheitszeichen, sondern kennzeichnen Gefahrstoffe.'],
  }),

  task({
    id: 'wg49', karte: 'gefahr', stufe: 3, familie: 'fehler', src: `${KR} · Fehler finden (TB S. 415–419)`,
    title: 'Finde die falsche Aussage zu Gefahrstoffen',
    gen: () => ({ f: pick([0, 1, 2, 3]), p: pos() }),
    text: () => 'Drei Aussagen stimmen, eine ist falsch. Welche ist falsch?',
    asks: (p) => {
      const richtig = [
        'Argon trägt das Piktogramm Gasflasche',
        'Sauerstoff ist brandfördernd (GHS03)',
        'Schwefelsäure trägt das Piktogramm GHS05',
        'Acetylen trägt Flamme und Gasflasche',
      ];
      const falsch = [
        'Argon braucht kein Piktogramm',
        'Sauerstoff ist hochentzündlich (GHS02)',
        'Schwefelsäure trägt das Piktogramm GHS06',
        'Acetylen trägt nur die Gasflasche',
      ];
      const o = richtig.map((x, j) => (j === p.f ? falsch[j] : x));
      const r = [o[p.f], ...o.filter((_, j) => j !== p.f)];
      return [wahl('falsch', r, ['', ...o.filter((_, j) => j !== p.f).map(() => 'Diese Aussage stimmt (TB S. 419).')], p.p % 4)];
    },
    tipps: () => ['Lies die Tabelle TB S. 419.', 'Brennbar (GHS02) und brandfördernd (GHS03) sind nicht dasselbe.', 'Auch ungiftige Gase unter Druck tragen GHS04.'],
    loesung: (p) => [['Falsch: Argon trägt GHS04 (Gasflasche), H280, Signalwort Achtung. In hoher Konzentration erstickend.', 'Falsch: Sauerstoff ist brandfördernd (GHS03), nicht selbst entzündlich.', 'Falsch: Schwefelsäure trägt GHS05 (Ätzwirkung), nicht den Totenkopf.', 'Falsch: Acetylen trägt GHS02 und GHS04, Signalwort Gefahr.'][p.f]],
  }),

  // ============================================================ Umwelt und Recycling
  task({
    id: 'wg50', karte: 'umwelt', stufe: 2, familie: 'rechnen', src: `${FK} S. 409, Tabelle 1`,
    title: 'Wie viel Energie spart Recycling?',
    gen: buch({ i: 1 }, () => ({ i: pick([0, 1, 2]) })),
    draw: () => B.energie(),
    text: (p) => `${ENERGIE_MET[p.i].w}: Aus Erz braucht 1 t ${k(ENERGIE_MET[p.i].primaer, 0)} kWh, aus Schrott ${k(ENERGIE_MET[p.i].rec, 0)} kWh. Wie viel Prozent Energie spart das Recycling?`,
    asks: (p) => [{ k: 'Ersparnis', unit: '%', v: ersparnis(ENERGIE_MET[p.i].primaer, ENERGIE_MET[p.i].rec), d: 1 }],
    fehler: (p) => [{ ask: 0, v: (ENERGIE_MET[p.i].rec / ENERGIE_MET[p.i].primaer) * 100, msg: 'Das ist der Anteil, den man noch braucht. Ersparnis = 100 % minus diesen Anteil.' }],
    tipps: () => ['Ersparnis = (Primär − Recycling) : Primär · 100 %.', 'Primär = aus Erz.', 'Aluminium spart am meisten.'],
    loesung: (p) => {
      const e = ENERGIE_MET[p.i];
      return ['Formel ohne Zahlen: Ersparnis = (W_primär − W_Recycling) : W_primär · 100 %', `(${k(e.primaer, 0)} − ${k(e.rec, 0)}) kWh : ${k(e.primaer, 0)} kWh · 100 % = <b>${k(ersparnis(e.primaer, e.rec), 1)} %</b>`];
    },
  }),

  task({
    id: 'wg51', karte: 'umwelt', stufe: 3, familie: 'kette', src: `eigene Aufgabe, Werte FK S. 409–410`,
    title: 'Alu-Späne sammeln lohnt sich',
    gen: () => ({ m: rng(0.5, 12, 0.5) }),
    draw: () => B.energie({ frage: 'Aluminium' }),
    text: (p) => `Eine Werkstatt sammelt im Jahr ${k(p.m, 1)} t Aluminiumspäne sortenrein. Davon werden 75 % recycelt (FK: Quote bei Al etwa 75 %). Wie viele kWh spart das gegenüber Aluminium aus Erz (16'000 kWh/t, Recycling 2000 kWh/t)?`,
    asks: (p) => [{ k: 'a) recycelt', unit: 't', v: p.m * QUOTE.cuAl / 100, d: 3 }, { k: 'b) gespart', unit: 'kWh', v: p.m * 0.75 * (16000 - 2000) }],
    fehler: (p) => [{ ask: 1, v: p.m * (16000 - 2000), msg: 'Nur 75 % werden recycelt.' }],
    tipps: () => ['Zuerst die recycelte Masse: 75 % von m.', 'Pro Tonne spart man 16 000 − 2000 = 14 000 kWh.', 'Gespart = recycelte Masse · 14 000 kWh/t.'],
    loesung: (p) => ['Formel ohne Zahlen: m_rec = m · 75 %, W_gespart = m_rec · (W_primär − W_Rec)', `a) ${k(p.m, 1)} t · 0,75 = <b>${k(p.m * 0.75, 3)} t</b>`, `b) ${k(p.m * 0.75, 3)} t · 14'000 kWh/t = <b>${k(p.m * 0.75 * 14000, 0)} kWh</b>`, 'Stahl wird fast zu 100 % recycelt, Kupfer und Aluminium wegen der Kleinteile nur zu etwa 75 %.'],
  }),

  task({
    id: 'wg52', karte: 'umwelt', stufe: 1, familie: 'bild', src: `${TB} S. 420 (Kreislaufwirtschaftsgesetz)`,
    title: 'Abfall: Was kommt zuerst?',
    gen: () => ({ i: pick([0, 1, 2, 3, 4]), p: pos() }),
    draw: (p) => B.rangfolge('Rangfolge beim Abfall', ABFALL, { frage: p.i }),
    text: () => 'Beim Abfall gilt eine feste Rangfolge. Was gehört an die Stelle «?»?',
    asks: (p) => {
      const f = andere(ABFALL.map((_, j) => j), p.i, 3);
      return [wahl('Stufe', [ABFALL[p.i], ...f.map((j) => ABFALL[j])], ['', ...f.map((j) => `«${ABFALL[j]}» ist Stufe ${j + 1}.`)], p.p % 4)];
    },
    tipps: () => ['Am besten entsteht gar kein Abfall.', 'Recycling (stofflich) kommt vor dem Verbrennen (energetisch).', 'Deponie ist die letzte Wahl.'],
    loesung: (p) => [`Stufe ${p.i + 1}: <b>${ABFALL[p.i]}</b>.`, 'Reihenfolge: 1 Vermeidung, 2 Vorbereitung zur Wiederverwendung, 3 Recycling, 4 sonstige Verwertung (z. B. Verbrennung), 5 Beseitigung (Deponie).'],
  }),

  task({
    id: 'wg53', karte: 'umwelt', stufe: 1, familie: 'begruenden', src: `${FK} S. 410, ${TB} S. 420`,
    title: 'Alter Kühlschmierstoff: Wohin damit?',
    gen: () => ({ p: pos() }),
    text: () => 'Der Kühlschmierstoff einer Drehmaschine ist verbraucht. Was ist richtig?',
    asks: (p) => [wahl('richtig', [
      'getrennt sammeln und zur Aufarbeitung geben',
      'mit viel Wasser verdünnt in den Abfluss giessen',
      'mit dem Altöl mischen und zusammen abgeben',
      'in die Wiese hinter der Werkstatt schütten',
    ], ['', 'Nie in die Kanalisation, auch nicht verdünnt.', 'Altöle nicht mit anderen Stoffen mischen.', 'Nie in den Erdboden.'], p.p % 4)],
    tipps: () => ['Kühlschmierstoffe sind Sonderabfall.', 'Sie dürfen nicht in Kanalisation, Gewässer oder Boden.', 'Viele Hilfsstoffe lassen sich aufarbeiten.'],
    loesung: () => ['<b>Getrennt sammeln</b> und zur Aufarbeitung oder Verbrennung beim Lieferanten abgeben.', 'Besser noch vermeiden: Trockenbearbeitung oder Minimalmengenschmierung.'],
  }),

  task({
    id: 'wg54', karte: 'umwelt', stufe: 2, familie: 'begruenden', src: `${FK} S. 339 und 409`,
    title: 'Welches Metall ist als Feinstaub giftig?',
    gen: () => ({ g: pick(['Blei', 'Cadmium']), p: pos() }),
    text: () => 'Welches Metall ist giftig, wenn man es als Feinstaub oder Dampf einatmet (z. B. beim Weichlöten)?',
    asks: (p) => [wahl('Metall', [p.g, 'Aluminium', 'Kupfer', 'Zinn'], ['', 'Aluminium gilt nach FK als unbedenklich.', 'Kupfer gilt nach FK als unbedenklich.', 'Zinn ist im Lot, aber nicht das Gift.'], p.p % 4)],
    tipps: () => ['Die FK nennt zwei giftige Metalle.', 'Beide waren früher in Weichloten.', 'Pb und Cd.'],
    loesung: () => ['Giftig sind <b>Blei (Pb)</b> und <b>Cadmium (Cd)</b>.', 'Beim Löten mit Pb- oder Cd-haltigem Lot: Abluft absaugen, Raum gut lüften. Stahl, Gusseisen, Al- und Cu-Werkstoffe sind unbedenklich.'],
  }),
];
