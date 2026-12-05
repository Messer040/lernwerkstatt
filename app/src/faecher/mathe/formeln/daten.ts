// Formeln zum Umstellen (Rechenbuch Metall S. 29–31). Jede Formel in Bild-Schreibweise (siehe formelsatz.ts).
// Anzeige und Rechnung kommen aus demselben Text (term.ts). Der Test prüft jede Umstellung mit Zufallswerten.
import { pick, rng } from '../../../core/zahl';
import type { Zeile } from '../formelsatz';
import { auswerten, type Werte } from '../term';

export interface Groesse {
  name: string;
  unit: string;
  /** Nachkommastellen, mit denen der Wert in der Aufgabe steht */
  d: number;
}
export interface Falsch {
  /** falsche rechte Seite (Bild-Schreibweise) */
  form: string;
  /** Warum falsch, ein bis zwei kurze Sätze */
  grund: string;
}
export interface Umstellung {
  nach: string;
  /** Rechenweg: erste Zeile = Grundform, letzte Zeile = «nach = Form» */
  weg: Zeile[];
  /** 3 typische falsche Umstellungen (nahe Verwandte der richtigen) */
  falsch: Falsch[];
}
export interface FormelDef {
  id: string;
  name: string;
  /** Grundform links = rechts */
  l: string;
  r: string;
  g: Record<string, Groesse>;
  /** Situation in einem bis zwei Sätzen */
  lage: string;
  /** realistische Werte aller Grössen (passend zur Formel) */
  werte(): Werte;
  um: Umstellung[];
  /** Herkunft im Rechenbuch */
  quelle: string;
  /** Werte aus dem Buch (beim ersten Aufruf) */
  buch?: { nach: string; w: Werte; quelle: string };
}

/** Umgestellte Form (rechte Seite der letzten Zeile). */
export const formVon = (u: Umstellung) => u.weg[u.weg.length - 1].r;

const ganz = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
/** Fehlende Grösse aus der Grundform ausrechnen. */
const mit = (w: Werte, z: string, term: string): Werte => ({ ...w, [z]: auswerten(term, w) });

/** a · b = c · d: alle vier Umstellungen mit typischen Fehlern. */
function produkt4(a: string, b: string, c: string, d: string): Umstellung[] {
  const eine = (x: string, y: string, p: string, q: string, links: boolean): Umstellung => ({
    nach: x,
    weg: [
      { l: `${a} · ${b}`, r: `${c} · ${d}`, op: `| : ${y}` },
      { l: x, r: `[${p} · ${q}|${y}]` },
    ],
    falsch: [
      { form: `[${y} · ${links ? p : q}|${links ? q : p}]`, grund: `Falsch zugeordnet. ${y} steht mit Mal bei ${x}. Darum gehört ${y} in den Nenner.` },
      { form: `[${y}|${p} · ${q}]`, grund: `Kehrwert erwischt. ${p} · ${q} gehört in den Zähler, ${y} in den Nenner.` },
      { form: `${p} · ${q} · ${y}`, grund: `Mal statt geteilt. ${y} steht mit Mal bei ${x}. Mal hebt man mit geteilt auf.` },
    ],
  });
  return [eine(a, b, c, d, true), eine(b, a, c, d, true), eine(c, d, a, b, false), eine(d, c, a, b, false)];
}

export const FORMELN_UM: FormelDef[] = [
  // ---------- Produkte ----------
  {
    id: 'umfang', name: 'Kreisumfang', l: 'U', r: 'π · d', quelle: 'RB S. 31',
    g: { U: { name: 'Umfang', unit: 'mm', d: 1 }, d: { name: 'Durchmesser', unit: 'mm', d: 2 } },
    lage: 'Du misst den Umfang eines Rohrs mit dem Massband und willst den Durchmesser wissen.',
    werte: () => mit({ d: rng(20, 250, 0.5) }, 'U', 'π · d'),
    um: [{
      nach: 'd',
      weg: [{ l: 'U', r: 'π · d', op: '| : π' }, { l: 'd', r: '[U|π]' }],
      falsch: [
        { form: 'U · π', grund: 'Mal statt geteilt. π steht mit Mal bei d. Mal hebt man mit geteilt auf.' },
        { form: '[π|U]', grund: 'Kehrwert erwischt. U gehört in den Zähler, π in den Nenner.' },
        { form: 'U − π', grund: 'π ist ein Faktor (Mal), kein Summand. Darum teilst du durch π.' },
      ],
    }],
    buch: { nach: 'd', w: { U: 125 }, quelle: 'RB S. 31 Nr. 1' },
  },
  {
    id: 'hebel', name: 'Hebelgesetz', l: 'F_1 · l_1', r: 'F_2 · l_2', quelle: 'RB S. 26 und 31',
    g: {
      F_1: { name: 'Kraft am Hebelarm 1', unit: 'N', d: 1 }, l_1: { name: 'Hebelarm 1', unit: 'mm', d: 0 },
      F_2: { name: 'Kraft am Hebelarm 2', unit: 'N', d: 1 }, l_2: { name: 'Hebelarm 2', unit: 'mm', d: 0 },
    },
    lage: 'Ein Umlenkhebel ist im Gleichgewicht. Das Moment links ist gleich gross wie das Moment rechts.',
    werte: () => mit({ F_1: rng(100, 800, 5), l_1: rng(60, 300, 5), l_2: rng(40, 250, 5) }, 'F_2', '[F_1 · l_1|l_2]'),
    um: produkt4('F_1', 'l_1', 'F_2', 'l_2'),
    buch: { nach: 'F_2', w: { F_1: 215, l_1: 95, l_2: 120 }, quelle: 'RB S. 26 (Umlenkhebel)' },
  },
  {
    id: 'rampe', name: 'Goldene Regel der Mechanik', l: 'F · s', r: 'F_G · h', quelle: 'RB S. 31 Nr. 8a',
    g: {
      F: { name: 'Zugkraft', unit: 'N', d: 1 }, s: { name: 'Länge der Rampe', unit: 'm', d: 2 },
      F_G: { name: 'Gewichtskraft', unit: 'N', d: 0 }, h: { name: 'Höhe', unit: 'm', d: 2 },
    },
    lage: 'Eine Kiste wird über eine Rampe hochgezogen (ohne Reibung). Was man an Kraft spart, muss man an Weg zulegen.',
    werte: () => mit({ F_G: rng(400, 2500, 50), h: rng(0.4, 1.5, 0.05), s: rng(2, 6, 0.1) }, 'F', '[F_G · h|s]'),
    um: produkt4('F', 's', 'F_G', 'h'),
  },
  {
    id: 'zahnrad', name: 'Übersetzung Zahnradtrieb', l: 'n_1 · z_1', r: 'n_2 · z_2', quelle: 'RB S. 31 Nr. 5',
    g: {
      n_1: { name: 'Drehzahl des treibenden Rads', unit: '1/min', d: 0 }, z_1: { name: 'Zähnezahl des treibenden Rads', unit: '', d: 0 },
      n_2: { name: 'Drehzahl des getriebenen Rads', unit: '1/min', d: 1 }, z_2: { name: 'Zähnezahl des getriebenen Rads', unit: '', d: 0 },
    },
    lage: 'Zwei Zahnräder greifen ineinander. Das treibende Rad hat den Index 1.',
    werte: () => mit({ n_1: rng(200, 1500, 10), z_1: ganz(16, 40), z_2: ganz(30, 90) }, 'n_2', '[n_1 · z_1|z_2]'),
    um: produkt4('n_1', 'z_1', 'n_2', 'z_2'),
    buch: { nach: 'n_2', w: { n_1: 440, z_1: 32, z_2: 80 }, quelle: 'RB S. 31 Nr. 5' },
  },
  {
    id: 'vorschub', name: 'Vorschubgeschwindigkeit beim Fräsen', l: 'v_f', r: 'n · f_z · z', quelle: 'RB S. 31 Nr. 4',
    g: {
      v_f: { name: 'Vorschubgeschwindigkeit', unit: 'mm/min', d: 0 }, n: { name: 'Drehzahl', unit: '1/min', d: 0 },
      f_z: { name: 'Vorschub pro Zahn', unit: 'mm', d: 2 }, z: { name: 'Zähnezahl des Fräsers', unit: '', d: 0 },
    },
    lage: 'Ein Walzenfräser arbeitet mit der Vorschubgeschwindigkeit v_f.',
    werte: () => mit({ n: rng(200, 1600, 10), z: ganz(4, 8), f_z: rng(0.05, 0.25, 0.01) }, 'v_f', 'n · f_z · z'),
    um: [
      {
        nach: 'f_z',
        weg: [{ l: 'v_f', r: 'n · f_z · z', op: '| : (n · z)' }, { l: 'f_z', r: '[v_f|n · z]' }],
        falsch: [
          { form: '[v_f · z|n]', grund: 'z steht auch mit Mal bei f_z. Darum gehört z in den Nenner.' },
          { form: '[n · z|v_f]', grund: 'Kehrwert erwischt. v_f gehört in den Zähler.' },
          { form: 'v_f · n · z', grund: 'Mal statt geteilt. n und z stehen mit Mal bei f_z. Mal hebt man mit geteilt auf.' },
        ],
      },
      {
        nach: 'n',
        weg: [{ l: 'v_f', r: 'n · f_z · z', op: '| : (f_z · z)' }, { l: 'n', r: '[v_f|f_z · z]' }],
        falsch: [
          { form: '[v_f · z|f_z]', grund: 'z steht auch mit Mal bei n. Darum gehört z in den Nenner.' },
          { form: '[f_z · z|v_f]', grund: 'Kehrwert erwischt. v_f gehört in den Zähler.' },
          { form: 'v_f · f_z · z', grund: 'Mal statt geteilt. f_z und z stehen mit Mal bei n. Mal hebt man mit geteilt auf.' },
        ],
      },
    ],
    buch: { nach: 'f_z', w: { v_f: 72, n: 45, z: 8 }, quelle: 'RB S. 31 Nr. 4' },
  },
  {
    id: 'wirkleistung', name: 'Wirkleistung (Wechselstrom)', l: 'P', r: 'U · I · cos φ', quelle: 'RB S. 29',
    g: {
      P: { name: 'Wirkleistung', unit: 'W', d: 0 }, U: { name: 'Spannung', unit: 'V', d: 0 },
      I: { name: 'Stromstärke', unit: 'A', d: 2 }, 'cos φ': { name: 'Leistungsfaktor', unit: '', d: 2 },
    },
    lage: 'Ein Wechselstrommotor nimmt die Wirkleistung P auf.',
    werte: () => mit({ U: 230, I: rng(1.5, 16, 0.1), 'cos φ': rng(0.75, 0.95, 0.01) }, 'P', 'U · I · cos φ'),
    um: [
      {
        nach: 'I',
        weg: [{ l: 'P', r: 'U · I · cos φ', op: '| : (U · cos φ)' }, { l: 'I', r: '[P|U · cos φ]' }],
        falsch: [
          { form: '[P · cos φ|U]', grund: 'cos φ steht auch mit Mal bei I. Darum gehört cos φ in den Nenner.' },
          { form: '[U · cos φ|P]', grund: 'Kehrwert erwischt. P gehört in den Zähler.' },
          { form: 'P · U · cos φ', grund: 'Mal statt geteilt. U und cos φ stehen mit Mal bei I.' },
        ],
      },
      {
        nach: 'cos φ',
        weg: [{ l: 'P', r: 'U · I · cos φ', op: '| : (U · I)' }, { l: 'cos φ', r: '[P|U · I]' }],
        falsch: [
          { form: '[P · I|U]', grund: 'I steht auch mit Mal bei cos φ. Darum gehört I in den Nenner.' },
          { form: '[U · I|P]', grund: 'Kehrwert erwischt. P gehört in den Zähler. cos φ ist nie grösser als 1.' },
          { form: 'P · U · I', grund: 'Mal statt geteilt. U und I stehen mit Mal bei cos φ.' },
        ],
      },
    ],
  },
  {
    id: 'ohm', name: 'Ohmsches Gesetz', l: 'U', r: 'R · I', quelle: 'RB S. 31 Nr. 7',
    g: { U: { name: 'Spannung', unit: 'V', d: 1 }, R: { name: 'Widerstand', unit: 'Ω', d: 1 }, I: { name: 'Stromstärke', unit: 'A', d: 2 } },
    lage: 'An einem Widerstand liegt eine Spannung. Ein Strom fliesst.',
    werte: () => mit({ R: rng(2, 120, 0.5), I: rng(0.1, 5, 0.05) }, 'U', 'R · I'),
    um: [
      {
        nach: 'R',
        weg: [{ l: 'U', r: 'R · I', op: '| : I' }, { l: 'R', r: '[U|I]' }],
        falsch: [
          { form: 'U · I', grund: 'Mal statt geteilt. I steht mit Mal bei R. Mal hebt man mit geteilt auf.' },
          { form: '[I|U]', grund: 'Kehrwert erwischt. U gehört in den Zähler.' },
          { form: 'U − I', grund: 'I ist ein Faktor (Mal), kein Summand. Darum teilst du durch I.' },
        ],
      },
      {
        nach: 'I',
        weg: [{ l: 'U', r: 'R · I', op: '| : R' }, { l: 'I', r: '[U|R]' }],
        falsch: [
          { form: 'U · R', grund: 'Mal statt geteilt. R steht mit Mal bei I. Mal hebt man mit geteilt auf.' },
          { form: '[R|U]', grund: 'Kehrwert erwischt. U gehört in den Zähler.' },
          { form: 'U − R', grund: 'R ist ein Faktor (Mal), kein Summand. Darum teilst du durch R.' },
        ],
      },
    ],
  },

  // ---------- Summen und Klammern ----------
  {
    id: 'laenge', name: 'Gesamtlänge', l: 'L', r: 'l_1 + l_2', quelle: 'RB S. 29',
    g: { L: { name: 'Gesamtlänge', unit: 'mm', d: 1 }, l_1: { name: 'Länge Absatz 1', unit: 'mm', d: 1 }, l_2: { name: 'Länge Absatz 2', unit: 'mm', d: 1 } },
    lage: 'Eine Welle hat zwei Absätze. Zusammen ergeben sie die Gesamtlänge L.',
    werte: () => mit({ l_1: rng(30, 150, 0.5), l_2: rng(20, 120, 0.5) }, 'L', 'l_1 + l_2'),
    um: [
      {
        nach: 'l_2',
        weg: [{ l: 'L', r: 'l_1 + l_2', op: '| − l_1' }, { l: 'l_2', r: 'L − l_1' }],
        falsch: [
          { form: 'L + l_1', grund: 'Plus statt Minus. l_1 steht mit Plus da. Plus hebt man mit Minus auf.' },
          { form: 'l_1 − L', grund: 'Vorzeichen verdreht. Es heisst L minus l_1. So wird das Resultat negativ.' },
          { form: '[L|l_1]', grund: 'Geteilt statt Minus. l_1 ist ein Summand (Plus), kein Faktor.' },
        ],
      },
      {
        nach: 'l_1',
        weg: [{ l: 'L', r: 'l_1 + l_2', op: '| − l_2' }, { l: 'l_1', r: 'L − l_2' }],
        falsch: [
          { form: 'L + l_2', grund: 'Plus statt Minus. l_2 steht mit Plus da. Plus hebt man mit Minus auf.' },
          { form: 'l_2 − L', grund: 'Vorzeichen verdreht. Es heisst L minus l_2. So wird das Resultat negativ.' },
          { form: '[L|l_2]', grund: 'Geteilt statt Minus. l_2 ist ein Summand (Plus), kein Faktor.' },
        ],
      },
    ],
  },
  {
    id: 'auflager', name: 'Summe der Kräfte am Träger', l: 'F_B', r: '(F_1 + F_2) − F_A', quelle: 'RB S. 31 Nr. 8e',
    g: {
      F_B: { name: 'Lagerkraft B', unit: 'N', d: 0 }, F_1: { name: 'Last 1', unit: 'N', d: 0 },
      F_2: { name: 'Last 2', unit: 'N', d: 0 }, F_A: { name: 'Lagerkraft A', unit: 'N', d: 0 },
    },
    lage: 'Ein Träger liegt auf zwei Lagern. Die Lagerkräfte zusammen sind so gross wie die Lasten zusammen.',
    werte: () => {
      const F_1 = rng(200, 3000, 50), F_2 = rng(200, 3000, 50);
      return mit({ F_1, F_2, F_A: Math.round((F_1 + F_2) * rng(0.3, 0.7, 0.01)) }, 'F_B', '(F_1 + F_2) − F_A');
    },
    um: [
      {
        nach: 'F_A',
        weg: [
          { l: 'F_B', r: '(F_1 + F_2) − F_A', op: '| + F_A' },
          { l: 'F_B + F_A', r: 'F_1 + F_2', op: '| − F_B' },
          { l: 'F_A', r: 'F_1 + F_2 − F_B' },
        ],
        falsch: [
          { form: 'F_B − F_1 − F_2', grund: 'Vorzeichen verdreht. So wird das Resultat negativ.' },
          { form: 'F_1 + F_2 + F_B', grund: 'F_B steht links mit Plus. Auf die andere Seite kommt es mit Minus.' },
          { form: 'F_1 − F_2 + F_B', grund: 'F_2 ist eine Last wie F_1. Beide stehen mit Plus da.' },
        ],
      },
      {
        nach: 'F_1',
        weg: [
          { l: 'F_B', r: '(F_1 + F_2) − F_A', op: '| + F_A' },
          { l: 'F_B + F_A', r: 'F_1 + F_2', op: '| − F_2' },
          { l: 'F_1', r: 'F_B + F_A − F_2' },
        ],
        falsch: [
          { form: 'F_B − F_A − F_2', grund: 'F_A steht mit Minus da. Auf die andere Seite kommt es mit Plus.' },
          { form: 'F_B + F_A + F_2', grund: 'F_2 steht mit Plus da. Auf die andere Seite kommt es mit Minus.' },
          { form: 'F_2 + F_A − F_B', grund: 'Vorzeichen verdreht. F_B und F_2 haben die Plätze getauscht.' },
        ],
      },
    ],
  },
  {
    id: 'rechteck', name: 'Umfang Rechteck', l: 'U', r: '2 · (l + b)', quelle: 'RB S. 31 Nr. 8f',
    g: { U: { name: 'Umfang', unit: 'mm', d: 0 }, l: { name: 'Länge', unit: 'mm', d: 0 }, b: { name: 'Breite', unit: 'mm', d: 0 } },
    lage: 'Ein rechteckiges Blech wird rundherum entgratet. Die Länge der Kante ist der Umfang U.',
    werte: () => {
      const l = rng(80, 600, 5);
      return mit({ l, b: rng(40, l - 20, 5) }, 'U', '2 · (l + b)');
    },
    um: [
      {
        nach: 'b',
        weg: [{ l: 'U', r: '2 · (l + b)', op: '| : 2' }, { l: '[U|2]', r: 'l + b', op: '| − l' }, { l: 'b', r: '[U|2] − l' }],
        falsch: [
          { form: '[U − l|2]', grund: 'Zu früh abgezogen. Die 2 gilt für die ganze Klammer: zuerst durch 2 teilen, dann l abziehen.' },
          { form: 'U − 2 · l', grund: 'Hier fehlt das Teilen durch 2. U − 2 · l ist 2 · b, nicht b.' },
          { form: '[U|2] + l', grund: 'l steht mit Plus da. Plus hebt man mit Minus auf.' },
        ],
      },
      {
        nach: 'l',
        weg: [{ l: 'U', r: '2 · (l + b)', op: '| : 2' }, { l: '[U|2]', r: 'l + b', op: '| − b' }, { l: 'l', r: '[U|2] − b' }],
        falsch: [
          { form: '[U − b|2]', grund: 'Zu früh abgezogen. Die 2 gilt für die ganze Klammer: zuerst durch 2 teilen, dann b abziehen.' },
          { form: 'U − 2 · b', grund: 'Hier fehlt das Teilen durch 2. U − 2 · b ist 2 · l, nicht l.' },
          { form: '[U|2] + b', grund: 'b steht mit Plus da. Plus hebt man mit Minus auf.' },
        ],
      },
    ],
  },
  {
    id: 'kopfkreis', name: 'Kopfkreisdurchmesser Stirnrad', l: 'd_a', r: 'm · (z + 2)', quelle: 'RB S. 31 Nr. 8l',
    g: { d_a: { name: 'Kopfkreisdurchmesser', unit: 'mm', d: 1 }, m: { name: 'Modul', unit: 'mm', d: 1 }, z: { name: 'Zähnezahl', unit: '', d: 0 } },
    lage: 'Von einem Stirnrad kennst du den Kopfkreisdurchmesser (mit dem Messschieber gemessen).',
    // Modul 1 fehlt absichtlich: Mit m = 1 gäbe die Falle d_a − 2 · m dasselbe wie die richtige Umstellung.
    werte: () => mit({ m: pick([1.5, 2, 2.5, 3, 4, 5]), z: ganz(14, 80) }, 'd_a', 'm · (z + 2)'),
    um: [
      {
        nach: 'z',
        weg: [{ l: 'd_a', r: 'm · (z + 2)', op: '| : m' }, { l: '[d_a|m]', r: 'z + 2', op: '| − 2' }, { l: 'z', r: '[d_a|m] − 2' }],
        falsch: [
          { form: 'd_a − 2 · m', grund: 'Hier fehlt das Teilen durch m. d_a − 2 · m ist m · z, nicht z.' },
          { form: '[d_a|m] + 2', grund: 'Die 2 steht mit Plus bei z. Plus hebt man mit Minus auf.' },
          { form: '[d_a|2 · m]', grund: 'Die 2 ist ein Summand in der Klammer, kein Faktor.' },
        ],
      },
      {
        nach: 'm',
        weg: [{ l: 'd_a', r: 'm · (z + 2)', op: '| : (z + 2)' }, { l: 'm', r: '[d_a|z + 2]' }],
        falsch: [
          { form: '[d_a|z] + 2', grund: 'Die Klammer gehört ganz in den Nenner: durch (z + 2) teilen.' },
          { form: '[d_a|z] − 2', grund: 'Die Klammer gehört ganz in den Nenner: durch (z + 2) teilen.' },
          { form: '[z + 2|d_a]', grund: 'Kehrwert erwischt. d_a gehört in den Zähler.' },
        ],
      },
    ],
  },
  {
    id: 'oberflaeche', name: 'Oberfläche Zylinder', l: 'A_O', r: '2 · A + A_M', quelle: 'RB S. 31 Nr. 8g',
    g: { A_O: { name: 'Oberfläche', unit: 'cm²', d: 1 }, A: { name: 'Grundfläche', unit: 'cm²', d: 1 }, A_M: { name: 'Mantelfläche', unit: 'cm²', d: 1 } },
    lage: 'Ein Bolzen wird verchromt. Seine Oberfläche besteht aus zwei Kreisflächen (Grundfläche A) und dem Mantel.',
    werte: () => mit({ A: rng(5, 80, 0.1), A_M: rng(20, 300, 0.5) }, 'A_O', '2 · A + A_M'),
    um: [
      {
        nach: 'A_M',
        weg: [{ l: 'A_O', r: '2 · A + A_M', op: '| − 2 · A' }, { l: 'A_M', r: 'A_O − 2 · A' }],
        falsch: [
          { form: 'A_O + 2 · A', grund: 'Plus statt Minus. 2 · A steht mit Plus da. Plus hebt man mit Minus auf.' },
          { form: 'A_O − A', grund: 'Es sind zwei Grundflächen. Du musst 2 · A abziehen.' },
          { form: '[A_O|2 · A]', grund: 'Geteilt statt Minus. 2 · A ist ein Summand (Plus), kein Faktor.' },
        ],
      },
      {
        nach: 'A',
        weg: [{ l: 'A_O', r: '2 · A + A_M', op: '| − A_M' }, { l: 'A_O − A_M', r: '2 · A', op: '| : 2' }, { l: 'A', r: '[A_O − A_M|2]' }],
        falsch: [
          { form: '[A_O|2] − A_M', grund: 'Zu früh geteilt. Zuerst A_M abziehen, dann alles durch 2 teilen.' },
          { form: 'A_O − A_M', grund: 'Das sind beide Grundflächen zusammen. Noch durch 2 teilen.' },
          { form: '[A_O + A_M|2]', grund: 'A_M steht mit Plus da. Plus hebt man mit Minus auf.' },
        ],
      },
    ],
  },
  {
    id: 'waerme', name: 'Wärmemenge', l: 'Q', r: 'c · m · (t_2 − t_1)', quelle: 'RB S. 31 Nr. 8h',
    g: {
      Q: { name: 'Wärmemenge', unit: 'kJ', d: 1 }, c: { name: 'spezifische Wärmekapazität', unit: 'kJ/(kg · K)', d: 2 },
      m: { name: 'Masse', unit: 'kg', d: 1 }, t_1: { name: 'Anfangstemperatur', unit: '°C', d: 0 }, t_2: { name: 'Endtemperatur', unit: '°C', d: 0 },
    },
    lage: 'Ein Teil aus Stahl wird im Ofen erwärmt (Stahl: c = 0,48 kJ/(kg · K)). Eine Temperaturdifferenz ist in °C gleich gross wie in K.',
    werte: () => mit({ c: 0.48, m: rng(0.5, 20, 0.1), t_1: 20, t_2: rng(150, 850, 10) }, 'Q', 'c · m · (t_2 − t_1)'),
    um: [
      {
        nach: 't_2',
        weg: [
          { l: 'Q', r: 'c · m · (t_2 − t_1)', op: '| : (c · m)' },
          { l: '[Q|c · m]', r: 't_2 − t_1', op: '| + t_1' },
          { l: 't_2', r: '[Q|c · m] + t_1' },
        ],
        falsch: [
          { form: '[Q|c · m] − t_1', grund: 't_1 steht mit Minus da. Minus hebt man mit Plus auf.' },
          { form: '[Q + t_1|c · m]', grund: 'Zu früh addiert. Zuerst durch c · m teilen, dann t_1 addieren.' },
          { form: '[Q|c · m · t_1]', grund: 't_1 ist kein Faktor. Es steht mit Minus in der Klammer.' },
        ],
      },
      {
        nach: 'm',
        weg: [{ l: 'Q', r: 'c · m · (t_2 − t_1)', op: '| : (c · (t_2 − t_1))' }, { l: 'm', r: '[Q|c · (t_2 − t_1)]' }],
        falsch: [
          { form: '[Q · c|t_2 − t_1]', grund: 'c steht auch mit Mal bei m. Darum gehört c in den Nenner.' },
          { form: '[c · (t_2 − t_1)|Q]', grund: 'Kehrwert erwischt. Q gehört in den Zähler.' },
          { form: '[Q|c] · (t_2 − t_1)', grund: 'Die Klammer steht mit Mal bei m. Darum gehört sie in den Nenner.' },
        ],
      },
    ],
  },

  // ---------- Brüche ----------
  {
    id: 'leistung', name: 'Mechanische Leistung', l: 'P', r: '[F · s|t]', quelle: 'RB S. 24',
    g: { P: { name: 'Leistung', unit: 'W', d: 2 }, F: { name: 'Kraft', unit: 'N', d: 0 }, s: { name: 'Weg', unit: 'm', d: 2 }, t: { name: 'Zeit', unit: 's', d: 1 } },
    lage: 'Ein Seilzug hebt eine Last mit der Kraft F um den Weg s.',
    werte: () => mit({ F: rng(100, 2000, 10), s: rng(0.5, 5, 0.1), t: rng(2, 30, 0.5) }, 'P', '[F · s|t]'),
    um: [
      {
        nach: 't',
        weg: [{ l: 'P', r: '[F · s|t]', op: '| · t' }, { l: 'P · t', r: 'F · s', op: '| : P' }, { l: 't', r: '[F · s|P]' }],
        falsch: [
          { form: '[P|F · s]', grund: 'Kehrwert erwischt. F · s gehört in den Zähler, P in den Nenner.' },
          { form: 'P · F · s', grund: 'Mal statt geteilt. P steht mit Mal bei t. Mal hebt man mit geteilt auf.' },
          { form: '[P · s|F]', grund: 'P und F vertauscht. Nach | · t steht P · t = F · s, dann | : P.' },
        ],
      },
      {
        nach: 'F',
        weg: [{ l: 'P', r: '[F · s|t]', op: '| · t' }, { l: 'P · t', r: 'F · s', op: '| : s' }, { l: 'F', r: '[P · t|s]' }],
        falsch: [
          { form: '[P · s|t]', grund: 's und t vertauscht. t steht im Nenner und kommt mit Mal nach links. Durch s teilst du.' },
          { form: '[s|P · t]', grund: 'Kehrwert erwischt. P · t gehört in den Zähler.' },
          { form: '[P|s · t]', grund: 't steht im Nenner. Es kommt mit Mal auf die andere Seite, nicht in den Nenner.' },
        ],
      },
      {
        nach: 's',
        weg: [{ l: 'P', r: '[F · s|t]', op: '| · t' }, { l: 'P · t', r: 'F · s', op: '| : F' }, { l: 's', r: '[P · t|F]' }],
        falsch: [
          { form: '[P · F|t]', grund: 'F und t vertauscht. t steht im Nenner und kommt mit Mal nach links. Durch F teilst du.' },
          { form: '[F|P · t]', grund: 'Kehrwert erwischt. P · t gehört in den Zähler.' },
          { form: '[P|F · t]', grund: 't steht im Nenner. Es kommt mit Mal auf die andere Seite, nicht in den Nenner.' },
        ],
      },
    ],
    buch: { nach: 't', w: { F: 220, s: 0.5, P: 9.17 }, quelle: 'RB S. 24 (Beispiele 1 und 2)' },
  },
  {
    id: 'geschwindigkeit', name: 'Geschwindigkeit', l: 'v', r: '[s|t]', quelle: 'RB S. 28',
    g: { v: { name: 'Geschwindigkeit', unit: 'm/s', d: 2 }, s: { name: 'Weg', unit: 'm', d: 1 }, t: { name: 'Zeit', unit: 's', d: 1 } },
    lage: 'Ein Förderband transportiert Kisten mit gleichbleibender Geschwindigkeit.',
    werte: () => mit({ v: rng(0.2, 2.5, 0.05), t: rng(5, 60, 0.5) }, 's', 'v · t'),
    um: [
      {
        nach: 't',
        weg: [{ l: 'v', r: '[s|t]', op: '| · t' }, { l: 'v · t', r: 's', op: '| : v' }, { l: 't', r: '[s|v]' }],
        falsch: [
          { form: 's · v', grund: 'Mal statt geteilt. Nach | · t steht v · t = s. Dann durch v teilen.' },
          { form: '[v|s]', grund: 'Kehrwert erwischt. s gehört in den Zähler.' },
          { form: 's − v', grund: 'v ist ein Faktor (Mal), kein Summand. Darum teilst du durch v.' },
        ],
      },
      {
        nach: 's',
        weg: [{ l: 'v', r: '[s|t]', op: '| · t' }, { l: 's', r: 'v · t' }],
        falsch: [
          { form: '[v|t]', grund: 't steht im Nenner. Geteilt hebt man mit Mal auf: s = v · t.' },
          { form: '[t|v]', grund: 't steht im Nenner. Geteilt hebt man mit Mal auf: s = v · t.' },
          { form: 'v + t', grund: 't ist kein Summand. Geteilt hebt man mit Mal auf.' },
        ],
      },
    ],
  },
  {
    id: 'achsabstand', name: 'Achsabstand Zahnradpaar', l: 'a', r: '[m · (z_1 + z_2)|2]', quelle: 'RB S. 29',
    g: {
      a: { name: 'Achsabstand', unit: 'mm', d: 1 }, m: { name: 'Modul', unit: 'mm', d: 1 },
      z_1: { name: 'Zähnezahl Rad 1', unit: '', d: 0 }, z_2: { name: 'Zähnezahl Rad 2', unit: '', d: 0 },
    },
    lage: 'Zwei Stirnräder greifen ineinander. Der Achsabstand a ist durch das Gehäuse vorgegeben.',
    // Modul 1 fehlt absichtlich: Mit m = 1 gäbe die Falle (2 · a − z_2) : m dasselbe wie die richtige Umstellung.
    werte: () => mit({ m: pick([1.5, 2, 2.5, 3, 4, 5]), z_1: ganz(15, 40), z_2: ganz(30, 90) }, 'a', '[m · (z_1 + z_2)|2]'),
    um: [
      {
        nach: 'z_1',
        weg: [
          { l: 'a', r: '[m · (z_1 + z_2)|2]', op: '| · 2' },
          { l: '2 · a', r: 'm · (z_1 + z_2)', op: '| T' },
          { l: '2 · a', r: 'm · z_1 + m · z_2', op: '| − m · z_2' },
          { l: '2 · a − m · z_2', r: 'm · z_1', op: '| : m' },
          { l: 'z_1', r: '[2 · a − m · z_2|m]' },
        ],
        falsch: [
          { form: '[2 · a − z_2|m]', grund: 'Nach dem Auflösen der Klammer steht m · z_2. Du musst m · z_2 abziehen, nicht nur z_2.' },
          { form: '[2 · a + m · z_2|m]', grund: 'm · z_2 steht mit Plus da. Plus hebt man mit Minus auf.' },
          { form: '[a − m · z_2|2 · m]', grund: 'Die 2 steht im Nenner. Sie kommt mit Mal auf die andere Seite: 2 · a.' },
        ],
      },
      {
        nach: 'm',
        weg: [
          { l: 'a', r: '[m · (z_1 + z_2)|2]', op: '| · 2' },
          { l: '2 · a', r: 'm · (z_1 + z_2)', op: '| : (z_1 + z_2)' },
          { l: 'm', r: '[2 · a|z_1 + z_2]' },
        ],
        falsch: [
          { form: '[a|2 · (z_1 + z_2)]', grund: 'Die 2 steht im Nenner. Sie kommt mit Mal auf die andere Seite: 2 · a.' },
          { form: '[2 · a|z_1] + z_2', grund: 'Die Klammer gehört ganz in den Nenner: durch (z_1 + z_2) teilen.' },
          { form: '[z_1 + z_2|2 · a]', grund: 'Kehrwert erwischt. 2 · a gehört in den Zähler.' },
        ],
      },
    ],
  },
  {
    id: 'mittel', name: 'Mittlerer Durchmesser', l: 'd_m', r: '[d_1 + d_2|2]', quelle: 'RB S. 29',
    g: { d_m: { name: 'mittlerer Durchmesser', unit: 'mm', d: 2 }, d_1: { name: 'Aussendurchmesser', unit: 'mm', d: 1 }, d_2: { name: 'Innendurchmesser', unit: 'mm', d: 1 } },
    lage: 'Ein Ring hat den Aussendurchmesser d_1 und den Innendurchmesser d_2. Für die gestreckte Länge braucht man den mittleren Durchmesser d_m.',
    werte: () => {
      const d_2 = rng(20, 200, 1);
      return mit({ d_2, d_1: d_2 + 2 * rng(1, 15, 0.5) }, 'd_m', '[d_1 + d_2|2]');
    },
    um: [
      {
        nach: 'd_1',
        weg: [{ l: 'd_m', r: '[d_1 + d_2|2]', op: '| · 2' }, { l: '2 · d_m', r: 'd_1 + d_2', op: '| − d_2' }, { l: 'd_1', r: '2 · d_m − d_2' }],
        falsch: [
          { form: '2 · d_m + d_2', grund: 'd_2 steht mit Plus da. Plus hebt man mit Minus auf.' },
          { form: '[d_m|2] − d_2', grund: 'Die 2 steht im Nenner. Sie kommt mit Mal auf die andere Seite: 2 · d_m.' },
          { form: '2 · (d_m − d_2)', grund: 'So ziehst du 2 · d_2 ab. Abziehen musst du nur d_2.' },
        ],
      },
      {
        nach: 'd_2',
        weg: [{ l: 'd_m', r: '[d_1 + d_2|2]', op: '| · 2' }, { l: '2 · d_m', r: 'd_1 + d_2', op: '| − d_1' }, { l: 'd_2', r: '2 · d_m − d_1' }],
        falsch: [
          { form: '2 · d_m + d_1', grund: 'd_1 steht mit Plus da. Plus hebt man mit Minus auf.' },
          { form: '[d_m|2] − d_1', grund: 'Die 2 steht im Nenner. Sie kommt mit Mal auf die andere Seite: 2 · d_m.' },
          { form: '2 · (d_m − d_1)', grund: 'So ziehst du 2 · d_1 ab. Abziehen musst du nur d_1.' },
        ],
      },
    ],
  },

  // ---------- Potenzen und Wurzeln ----------
  {
    id: 'kreisflaeche', name: 'Kreisfläche', l: 'A', r: '[π · d²|4]', quelle: 'RB S. 31 Nr. 2',
    g: { A: { name: 'Kreisfläche', unit: 'cm²', d: 2 }, d: { name: 'Durchmesser', unit: 'cm', d: 2 } },
    lage: 'Ein Rundstab soll den Querschnitt A haben. Welcher Durchmesser gehört dazu?',
    werte: () => mit({ d: rng(1, 30, 0.1) }, 'A', '[π · d²|4]'),
    um: [{
      nach: 'd',
      weg: [
        { l: 'A', r: '[π · d²|4]', op: '| · 4' },
        { l: '4 · A', r: 'π · d²', op: '| : π' },
        { l: '[4 · A|π]', r: 'd²', op: '| √' },
        { l: 'd', r: '√[[4 · A|π]]' },
      ],
      falsch: [
        { form: '[4 · A|π]', grund: 'Die Wurzel fehlt. Das ist d², nicht d.' },
        { form: '√[[A|4 · π]]', grund: 'Die 4 steht im Nenner. Sie kommt mit Mal zu A: 4 · A.' },
        { form: '√[[π · A|4]]', grund: 'π und 4 vertauscht. π muss in den Nenner, 4 in den Zähler.' },
      ],
    }],
    buch: { nach: 'd', w: { A: 56.74 }, quelle: 'RB S. 31 Nr. 2' },
  },
  {
    id: 'heizleistung', name: 'Elektrische Leistung am Widerstand', l: 'P', r: '[U²|R]', quelle: 'RB S. 29',
    g: { P: { name: 'Leistung', unit: 'W', d: 1 }, U: { name: 'Spannung', unit: 'V', d: 1 }, R: { name: 'Widerstand', unit: 'Ω', d: 1 } },
    lage: 'Ein Heizwiderstand wird an Spannung gelegt und gibt die Leistung P ab.',
    werte: () => {
      const U = pick([12, 24, 48, 230]);
      return mit({ U, R: U === 230 ? rng(25, 200, 0.5) : rng(0.5, 30, 0.5) }, 'P', '[U²|R]');
    },
    um: [
      {
        nach: 'U',
        weg: [{ l: 'P', r: '[U²|R]', op: '| · R' }, { l: 'P · R', r: 'U²', op: '| √' }, { l: 'U', r: '√[P · R]' }],
        falsch: [
          { form: 'P · R', grund: 'Die Wurzel fehlt. Das ist U², nicht U.' },
          { form: '√[[P|R]]', grund: 'R steht im Nenner. Geteilt hebt man mit Mal auf: P · R.' },
          { form: '√[P] · R', grund: 'Die Wurzel gilt für P · R zusammen, nicht nur für P.' },
        ],
      },
      {
        nach: 'R',
        weg: [{ l: 'P', r: '[U²|R]', op: '| · R' }, { l: 'P · R', r: 'U²', op: '| : P' }, { l: 'R', r: '[U²|P]' }],
        falsch: [
          { form: '[P|U²]', grund: 'Kehrwert erwischt. U² gehört in den Zähler.' },
          { form: '[U|P]', grund: 'Das Quadrat fehlt. Im Zähler steht U².' },
          { form: 'P · U²', grund: 'Mal statt geteilt. P steht mit Mal bei R. Mal hebt man mit geteilt auf.' },
        ],
      },
    ],
  },
  {
    id: 'presse', name: 'Hydraulische Presse', l: '[F_1|F_2]', r: '[d_1²|d_2²]', quelle: 'RB S. 31 Nr. 6',
    g: {
      F_1: { name: 'Kraft am kleinen Kolben', unit: 'N', d: 0 }, F_2: { name: 'Kraft am grossen Kolben', unit: 'N', d: 0 },
      d_1: { name: 'Durchmesser kleiner Kolben', unit: 'mm', d: 1 }, d_2: { name: 'Durchmesser grosser Kolben', unit: 'mm', d: 1 },
    },
    lage: 'Hydraulische Presse: Die Kolbenkräfte verhalten sich wie die Quadrate der Kolbendurchmesser.',
    werte: () => mit({ F_1: rng(100, 400, 10), d_1: rng(15, 30, 1), d_2: rng(60, 160, 2) }, 'F_2', '[F_1 · d_2²|d_1²]'),
    um: [
      {
        nach: 'd_2',
        weg: [
          { l: '[F_1|F_2]', r: '[d_1²|d_2²]', op: '| Kehrwert' },
          { l: '[F_2|F_1]', r: '[d_2²|d_1²]', op: '| · d_1²' },
          { l: '[F_2 · d_1²|F_1]', r: 'd_2²', op: '| √' },
          { l: 'd_2', r: '√[[F_2 · d_1²|F_1]]' },
        ],
        falsch: [
          { form: '[F_2 · d_1²|F_1]', grund: 'Die Wurzel fehlt. Das ist d_2², nicht d_2.' },
          { form: '√[[F_1 · d_1²|F_2]]', grund: 'Kräfte vertauscht. Zum grossen Kolben gehört die grosse Kraft F_2 im Zähler.' },
          { form: '[F_2 · d_1|F_1]', grund: 'Das Quadrat fehlt. Die Kräfte verhalten sich wie die Quadrate der Durchmesser.' },
        ],
      },
      {
        nach: 'F_2',
        weg: [
          { l: '[F_1|F_2]', r: '[d_1²|d_2²]', op: '| Kehrwert' },
          { l: '[F_2|F_1]', r: '[d_2²|d_1²]', op: '| · F_1' },
          { l: 'F_2', r: '[F_1 · d_2²|d_1²]' },
        ],
        falsch: [
          { form: '[F_1 · d_1²|d_2²]', grund: 'Durchmesser vertauscht. Der grosse Kolben gibt die grosse Kraft.' },
          { form: '[F_1 · d_2|d_1]', grund: 'Das Quadrat fehlt. Die Kräfte verhalten sich wie die Quadrate der Durchmesser.' },
          { form: '[d_2²|F_1 · d_1²]', grund: 'Kehrwert erwischt. F_1 gehört in den Zähler.' },
        ],
      },
    ],
    buch: { nach: 'd_2', w: { F_1: 150, F_2: 4000, d_1: 20 }, quelle: 'RB S. 31 Nr. 6' },
  },
  {
    id: 'energie', name: 'Bewegungsenergie', l: 'W', r: '[m · v²|2]', quelle: 'RB S. 32',
    g: { W: { name: 'Bewegungsenergie', unit: 'J', d: 0 }, m: { name: 'Masse', unit: 'kg', d: 0 }, v: { name: 'Geschwindigkeit', unit: 'm/s', d: 2 } },
    lage: 'Der Bär eines Fallhammers trifft auf das Werkstück. 1 J = 1 N · m.',
    werte: () => mit({ m: rng(50, 400, 5), v: rng(2, 8, 0.1) }, 'W', '[m · v²|2]'),
    um: [
      {
        nach: 'v',
        weg: [
          { l: 'W', r: '[m · v²|2]', op: '| · 2' },
          { l: '2 · W', r: 'm · v²', op: '| : m' },
          { l: '[2 · W|m]', r: 'v²', op: '| √' },
          { l: 'v', r: '√[[2 · W|m]]' },
        ],
        falsch: [
          { form: '[2 · W|m]', grund: 'Die Wurzel fehlt. Das ist v², nicht v.' },
          { form: '√[[W|2 · m]]', grund: 'Die 2 steht im Nenner. Sie kommt mit Mal zu W: 2 · W.' },
          { form: '√[[m|2 · W]]', grund: 'Kehrwert erwischt. 2 · W gehört in den Zähler.' },
        ],
      },
      {
        nach: 'm',
        weg: [{ l: 'W', r: '[m · v²|2]', op: '| · 2' }, { l: '2 · W', r: 'm · v²', op: '| : v²' }, { l: 'm', r: '[2 · W|v²]' }],
        falsch: [
          { form: '[W|2 · v²]', grund: 'Die 2 steht im Nenner. Sie kommt mit Mal zu W: 2 · W.' },
          { form: '[2 · W|v]', grund: 'Das Quadrat fehlt. Im Nenner steht v².' },
          { form: '[v²|2 · W]', grund: 'Kehrwert erwischt. 2 · W gehört in den Zähler.' },
        ],
      },
    ],
    buch: { nach: 'v', w: { W: 4500, m: 250 }, quelle: 'RB S. 32 (Riemenfallhammer, umgekehrt)' },
  },

  // ---------- Schwierige Umstellungen ----------
  {
    id: 'parallel', name: 'Parallelschaltung von zwei Widerständen', l: 'R', r: '[R_1 · R_2|R_1 + R_2]', quelle: 'RB S. 29',
    g: { R: { name: 'Ersatzwiderstand', unit: 'Ω', d: 1 }, R_1: { name: 'Widerstand 1', unit: 'Ω', d: 0 }, R_2: { name: 'Widerstand 2', unit: 'Ω', d: 0 } },
    lage: 'Zwei Widerstände sind parallel geschaltet. Zusammen sollen sie den Ersatzwiderstand R ergeben.',
    werte: () => {
      const R_1 = rng(20, 500, 5);
      return mit({ R_1, R_2: Math.max(10, Math.round(R_1 * rng(0.4, 2.5, 0.05) / 5) * 5) }, 'R', '[R_1 · R_2|R_1 + R_2]');
    },
    um: [
      {
        nach: 'R_2',
        weg: [
          { l: 'R', r: '[R_1 · R_2|R_1 + R_2]', op: '| · (R_1 + R_2)' },
          { l: 'R · (R_1 + R_2)', r: 'R_1 · R_2', op: '| T' },
          { l: 'R · R_1 + R · R_2', r: 'R_1 · R_2', op: '| − R · R_2' },
          { l: 'R · R_1', r: 'R_1 · R_2 − R · R_2', op: '| T' },
          { l: 'R · R_1', r: 'R_2 · (R_1 − R)', op: '| : (R_1 − R)' },
          { l: 'R_2', r: '[R · R_1|R_1 − R]' },
        ],
        falsch: [
          { form: '[R · R_1|R_1 + R]', grund: 'Vorzeichen. Beim Ausklammern von R_2 entsteht R_1 − R.' },
          { form: '[R_1 − R|R · R_1]', grund: 'Kehrwert erwischt. R · R_1 gehört in den Zähler.' },
          { form: '[R · R_1|R − R_1]', grund: 'Vorzeichen vertauscht. So wird das Resultat negativ.' },
        ],
      },
      {
        nach: 'R_1',
        weg: [
          { l: 'R', r: '[R_1 · R_2|R_1 + R_2]', op: '| · (R_1 + R_2)' },
          { l: 'R · (R_1 + R_2)', r: 'R_1 · R_2', op: '| T' },
          { l: 'R · R_1 + R · R_2', r: 'R_1 · R_2', op: '| − R · R_1' },
          { l: 'R · R_2', r: 'R_1 · R_2 − R · R_1', op: '| T' },
          { l: 'R · R_2', r: 'R_1 · (R_2 − R)', op: '| : (R_2 − R)' },
          { l: 'R_1', r: '[R · R_2|R_2 − R]' },
        ],
        falsch: [
          { form: '[R · R_2|R_2 + R]', grund: 'Vorzeichen. Beim Ausklammern von R_1 entsteht R_2 − R.' },
          { form: '[R_2 − R|R · R_2]', grund: 'Kehrwert erwischt. R · R_2 gehört in den Zähler.' },
          { form: '[R · R_2|R − R_2]', grund: 'Vorzeichen vertauscht. So wird das Resultat negativ.' },
        ],
      },
    ],
  },
  {
    id: 'teilung', name: 'Anzahl Teile aus einer Stange', l: 'n', r: '[l|l_1 + s]', quelle: 'RB S. 29',
    g: { n: { name: 'Anzahl Teile', unit: '', d: 0 }, l: { name: 'Stangenlänge', unit: 'mm', d: 1 }, l_1: { name: 'Länge eines Teils', unit: 'mm', d: 1 }, s: { name: 'Schnittbreite', unit: 'mm', d: 1 } },
    lage: 'Von einer Stange werden gleich lange Teile abgesägt. Jeder Schnitt kostet die Schnittbreite s.',
    werte: () => mit({ n: ganz(6, 30), l_1: rng(40, 250, 0.5), s: rng(1.5, 4, 0.5) }, 'l', 'n · (l_1 + s)'),
    um: [
      {
        nach: 's',
        weg: [
          { l: 'n', r: '[l|l_1 + s]', op: '| · (l_1 + s)' },
          { l: 'n · (l_1 + s)', r: 'l', op: '| T' },
          { l: 'n · l_1 + n · s', r: 'l', op: '| − n · l_1' },
          { l: 'n · s', r: 'l − n · l_1', op: '| : n' },
          { l: 's', r: '[l − n · l_1|n]' },
        ],
        falsch: [
          { form: '[l − l_1|n]', grund: 'Nach dem Auflösen der Klammer steht n · l_1. Du musst n · l_1 abziehen, nicht nur l_1.' },
          { form: '[l + n · l_1|n]', grund: 'n · l_1 steht mit Plus da. Plus hebt man mit Minus auf.' },
          { form: '[n · l_1 − l|n]', grund: 'Vorzeichen vertauscht. So wird das Resultat negativ.' },
        ],
      },
      {
        nach: 'l_1',
        weg: [
          { l: 'n', r: '[l|l_1 + s]', op: '| · (l_1 + s)' },
          { l: 'n · (l_1 + s)', r: 'l', op: '| T' },
          { l: 'n · l_1 + n · s', r: 'l', op: '| − n · s' },
          { l: 'n · l_1', r: 'l − n · s', op: '| : n' },
          { l: 'l_1', r: '[l − n · s|n]' },
        ],
        falsch: [
          // Fehler mit s allein wären zu klein (s ist nur wenige mm): darum Fallen mit grosser Wirkung
          { form: 'l − n · s', grund: 'Hier fehlt das Teilen durch n. l − n · s ist n · l_1, die Länge aller Teile zusammen.' },
          { form: '[l − n · s|s]', grund: 'Falscher Nenner. n steht mit Mal bei l_1. Darum teilst du durch n.' },
          { form: '[n|l − n · s]', grund: 'Kehrwert erwischt. l − n · s gehört in den Zähler.' },
        ],
      },
    ],
  },
  {
    id: 'lager', name: 'Lagerkraft am Träger', l: 'F_B', r: '[F_1 · l_1 + F_2 · l_2|l]', quelle: 'RB S. 29 und S. 31 Nr. 8q',
    g: {
      F_B: { name: 'Lagerkraft B', unit: 'N', d: 1 }, F_1: { name: 'Last 1', unit: 'N', d: 0 }, F_2: { name: 'Last 2', unit: 'N', d: 0 },
      l_1: { name: 'Abstand Last 1 von Lager A', unit: 'mm', d: 0 }, l_2: { name: 'Abstand Last 2 von Lager A', unit: 'mm', d: 0 }, l: { name: 'Lagerabstand', unit: 'mm', d: 0 },
    },
    lage: 'Ein Träger liegt auf den Lagern A und B. Zwei Lasten drücken auf ihn. Die Abstände l_1 und l_2 misst man ab Lager A.',
    werte: () => {
      const l = rng(600, 2000, 50);
      // l_1 mindestens 25 % von l: Sonst ist das Mass im Bild zu kurz für seine Beschriftung.
      return mit({ l, l_1: Math.round((l * rng(0.25, 0.45, 0.01)) / 10) * 10, l_2: Math.round((l * rng(0.55, 0.9, 0.01)) / 10) * 10, F_1: rng(500, 5000, 100), F_2: rng(500, 5000, 100) }, 'F_B', '[F_1 · l_1 + F_2 · l_2|l]');
    },
    um: [{
      nach: 'l_2',
      weg: [
        { l: 'F_B', r: '[F_1 · l_1 + F_2 · l_2|l]', op: '| · l' },
        { l: 'F_B · l', r: 'F_1 · l_1 + F_2 · l_2', op: '| − F_1 · l_1' },
        { l: 'F_B · l − F_1 · l_1', r: 'F_2 · l_2', op: '| : F_2' },
        { l: 'l_2', r: '[F_B · l − F_1 · l_1|F_2]' },
      ],
      falsch: [
        { form: '[F_B · l|F_2] − F_1 · l_1', grund: 'Zu früh geteilt. Auch F_1 · l_1 muss durch F_2 geteilt werden.' },
        { form: '[F_B · l + F_1 · l_1|F_2]', grund: 'F_1 · l_1 steht mit Plus da. Plus hebt man mit Minus auf.' },
        { form: '[F_B · l − F_1 · l_1|F_1]', grund: 'Falscher Nenner. l_2 steht mit F_2 zusammen. Darum teilst du durch F_2.' },
      ],
    }],
  },
];

export const formel = (id: string): FormelDef => {
  const f = FORMELN_UM.find((x) => x.id === id);
  if (!f) throw new Error(`Formel ${id} fehlt`);
  return f;
};
