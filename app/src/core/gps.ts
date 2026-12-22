// Geometrische Tolerierung (ISO 1101): Symbole, Toleranzindikator als Daten, Prüfen einer Eingabe.
import type { Teil, Urteil } from './pruefen';
import { parseZahl } from './zahl';

export type Art = 'form' | 'profil' | 'richtung' | 'ort' | 'lauf';

export const ARTEN: Record<Art, string> = {
  form: 'Formtoleranz',
  profil: 'Profiltoleranz',
  richtung: 'Richtungstoleranz',
  ort: 'Ortstoleranz',
  lauf: 'Lauftoleranz',
};

export type SymId =
  | 'geradheit' | 'ebenheit' | 'rundheit' | 'zylinderform'
  | 'linienprofil' | 'flaechenprofil'
  | 'parallelitaet' | 'rechtwinkligkeit' | 'neigung'
  | 'position' | 'koaxialitaet' | 'symmetrie'
  | 'lauf' | 'gesamtlauf';

/** bezug: nie = Formtoleranz ohne Bezug, immer = braucht Bezug, frei = mit oder ohne. */
// Namen nach Normen-Auszug S. 127 (Tabellenbuch und GPS-Guide: Neigung, Rundlauf/Planlauf). Ausnahme: Zylindrizität (Elias 22.12.).
export const SYMBOLE: Record<SymId, { n: string; art: Art; bezug: 'nie' | 'immer' | 'frei' }> = {
  geradheit: { n: 'Geradheit', art: 'form', bezug: 'nie' },
  ebenheit: { n: 'Ebenheit', art: 'form', bezug: 'nie' },
  rundheit: { n: 'Rundheit', art: 'form', bezug: 'nie' },
  zylinderform: { n: 'Zylindrizität', art: 'form', bezug: 'nie' },
  linienprofil: { n: 'Linienprofil', art: 'profil', bezug: 'frei' },
  flaechenprofil: { n: 'Flächenprofil', art: 'profil', bezug: 'frei' },
  parallelitaet: { n: 'Parallelität', art: 'richtung', bezug: 'immer' },
  rechtwinkligkeit: { n: 'Rechtwinkligkeit', art: 'richtung', bezug: 'immer' },
  neigung: { n: 'Neigungswinkel', art: 'richtung', bezug: 'immer' },
  position: { n: 'Position', art: 'ort', bezug: 'frei' },
  koaxialitaet: { n: 'Koaxialität', art: 'ort', bezug: 'immer' },
  symmetrie: { n: 'Symmetrie', art: 'ort', bezug: 'immer' },
  lauf: { n: 'Einfacher Lauf', art: 'lauf', bezug: 'immer' },
  gesamtlauf: { n: 'Gesamtlauf', art: 'lauf', bezug: 'immer' },
};

/** Reihenfolge in der Auswahl, wie im SolidWorks-Dialog: 4 Spalten. */
export const SYM_REIHE: SymId[] = [
  'geradheit', 'ebenheit', 'rundheit', 'zylinderform',
  'linienprofil', 'flaechenprofil', 'parallelitaet', 'rechtwinkligkeit',
  'neigung', 'position', 'koaxialitaet', 'symmetrie',
  'lauf', 'gesamtlauf',
];

/** Modifikatoren hinter dem Toleranzwert. */
export type Mod = 'M' | 'L' | 'P' | 'F';
export const MODS: Record<Mod, string> = {
  M: 'Maximum-Material-Bedingung',
  L: 'Minimum-Material-Bedingung',
  P: 'Projizierte Toleranzzone',
  F: 'Freier Zustand',
};

export type Zone = '' | '⌀' | 'S⌀';

/** Eine Zeile des Toleranzindikators. */
export interface GtZeile {
  sym: SymId | '';
  zone: Zone;
  /** Toleranzwert in mm, wie eingegeben, z. B. «0,05» */
  wert: string;
  mod: Mod[];
  /** Primär, Sekundär, Tertiär. Leer = kein Bezug. */
  bezug: [string, string, string];
}

export const leereZeile = (): GtZeile => ({ sym: '', zone: '', wert: '', mod: [], bezug: ['', '', ''] });

/** Kurzschreibweise für Aufgaben: z('parallelitaet', '0,04', ['A']) */
export const z = (sym: SymId, wert: string, bezug: string[] = [], o: { zone?: Zone; mod?: Mod[] } = {}): GtZeile => ({
  sym,
  zone: o.zone ?? '',
  wert,
  mod: o.mod ?? [],
  bezug: [bezug[0] ?? '', bezug[1] ?? '', bezug[2] ?? ''],
});

/** Bezug vereinheitlichen: Grossbuchstaben, ohne Leerzeichen, Gedankenstrich → Bindestrich. */
export const normBezug = (b: string) => b.toUpperCase().replace(/\s+/g, '').replace(/[–—]/g, '-');

/** Text einer Zeile, z. B. «⊥ | ⌀0,05 Ⓜ | A» (für Lösungen und Meldungen). */
export function zeileText(r: GtZeile): string {
  const mods = r.mod.map((m) => `(${m})`).join(' ');
  const b = r.bezug.filter(Boolean).map(normBezug);
  return [r.sym ? SYMBOLE[r.sym].n : '–', `${r.zone}${r.wert}${mods ? ' ' + mods : ''}`, ...b].join(' | ');
}

/** Rückmeldung pro Feld, wenn etwas fehlt oder falsch ist. Aufgaben können eigene Sätze mitgeben. */
export interface GtHilfe {
  sym?: string;
  zone?: string;
  wert?: string;
  bezug?: string;
  mod?: string;
}

/** Prüft die Eingabe gegen die Lösung. Alle Fehler werden genannt, nicht nur der erste. */
export function pruefeRahmen(ist: GtZeile[], soll: GtZeile[], hilfe: GtHilfe = {}): Urteil {
  const benutzt = ist.filter((r) => r.sym || r.wert.trim() || r.bezug.some(Boolean));
  if (benutzt.length === 0) return { ok: false, leer: true, msg: 'Der Rahmen ist noch leer.' };
  const msgs: string[] = [];
  if (benutzt.length !== soll.length) {
    msgs.push(
      soll.length === 1
        ? 'Hier reicht eine Zeile. Lösche die zweite Zeile.'
        : `Gesucht sind ${soll.length} Zeilen (zusammengesetzter Rahmen).`,
    );
  }
  soll.forEach((s, i) => {
    const r = benutzt[i];
    if (!r) return;
    const vor = soll.length > 1 ? `Zeile ${i + 1}: ` : '';
    msgs.push(...zeileFehler(r, s, i === 0 ? hilfe : {}).map((m) => vor + m));
  });
  // Reihenfolge beim Stapeln: grössere Zone oben.
  if (soll.length > 1 && benutzt.length === soll.length && msgs.length) {
    const vertauscht = soll.every((s, i) => zeileFehler(benutzt[soll.length - 1 - i], s, {}).length === 0);
    if (vertauscht) return { ok: false, msg: 'Die Zeilen sind vertauscht. Oben steht die grössere Toleranz, unten die kleinere.' };
  }
  const teile = rahmenTeile(benutzt, soll);
  return msgs.length ? { ok: false, msg: msgs.join('<br>'), teile } : { ok: true, teile };
}

/** Teilpunkte im Rahmen: Symbol, Zone und Wert, Modifikatoren (falls gefragt), Bezüge. */
function rahmenTeile(ist: GtZeile[], soll: GtZeile[]): Teil[] {
  const p = (x: boolean | undefined) => (x ? 1 : 0);
  const zeilen = soll.flatMap((s, i) => {
    const r: GtZeile | undefined = ist[i], vor = soll.length > 1 ? `Zeile ${i + 1}: ` : '';
    const t: Teil[] = [
      { name: vor + 'Symbol', p: p(r?.sym === s.sym), max: 1 },
      { name: vor + 'Toleranzwert mit Zone', p: p(r && r.zone === s.zone && Math.abs(parseZahl(r.wert) - parseZahl(s.wert)) < 1e-9), max: 1 },
      { name: vor + 'Bezug', p: p(r && r.bezug.map(normBezug).join('|') === s.bezug.map(normBezug).join('|')), max: 1 },
    ];
    if (s.mod.length || r?.mod.length) t.push({ name: vor + 'Modifikator', p: p(r && r.mod.length === s.mod.length && s.mod.every((x) => r.mod.includes(x))), max: 1 });
    return t;
  });
  if (ist.length > soll.length) zeilen.push({ name: 'Zeile zu viel', p: -1, max: 0 });
  return zeilen;
}

function zeileFehler(r: GtZeile, s: GtZeile, hilfe: GtHilfe): string[] {
  const m: string[] = [];
  // Symbol
  if (!r.sym) m.push('Das Symbol fehlt.');
  else if (r.sym !== s.sym && s.sym) {
    const ist = SYMBOLE[r.sym], soll = SYMBOLE[s.sym];
    m.push(
      hilfe.sym ??
        (ist.art === soll.art
          ? `${ist.n} ist die richtige Art (${ARTEN[soll.art]}), aber das falsche Symbol.`
          : `${ist.n} ist eine ${ARTEN[ist.art]}. Gesucht ist eine ${ARTEN[soll.art]}.`),
    );
  }
  // Zone ⌀
  if (r.zone !== s.zone) {
    if (s.zone === '⌀') m.push(hilfe.zone ?? '⌀ fehlt. Toleriert ist eine Achse, die Zone ist ein Zylinder.');
    else if (s.zone === 'S⌀') m.push(hilfe.zone ?? 'S⌀ fehlt. Die Zone ist eine Kugel.');
    else m.push(hilfe.zone ?? `${r.zone} passt nicht. Die Zone liegt zwischen zwei Ebenen oder Linien, nicht in einem Zylinder.`);
  }
  // Wert
  const w = parseZahl(r.wert);
  if (r.wert.trim() === '') m.push('Der Toleranzwert fehlt.');
  else if (isNaN(w)) m.push('Der Toleranzwert ist keine Zahl. Beispiel: 0,05');
  else if (Math.abs(w - parseZahl(s.wert)) > 1e-9) m.push(hilfe.wert ?? 'Der Toleranzwert stimmt nicht. Lies ihn nochmals im Text, er steht in mm.');
  // Modifikatoren
  const zuviel = r.mod.filter((x) => !s.mod.includes(x));
  const fehlt = s.mod.filter((x) => !r.mod.includes(x));
  if (zuviel.length) m.push(hilfe.mod ?? `(${zuviel.join(')(')}) gehört nicht in den Rahmen. Davon steht nichts im Text.`);
  if (fehlt.length) m.push(hilfe.mod ?? `Es fehlt (${fehlt.join(')(')}), die ${MODS[fehlt[0]]}.`);
  // Bezüge
  const rb = r.bezug.map(normBezug), sb = s.bezug.map(normBezug);
  const nRb = rb.filter(Boolean).length, nSb = sb.filter(Boolean).length;
  if (rb.join('|') !== sb.join('|')) {
    if (nSb === 0) {
      m.push(
        r.sym && SYMBOLE[r.sym].bezug === 'nie'
          ? 'Formtoleranzen haben nie einen Bezug. Lass die Bezugsfelder leer.'
          : 'Hier gibt es keinen Bezug. Lass die Bezugsfelder leer.',
      );
    } else if (nRb === 0) m.push(hilfe.bezug ?? 'Der Bezug fehlt. Ohne Bezug weiss niemand, wozu die Richtung oder Lage gilt.');
    else if (nRb === nSb && [...rb].sort().join() === [...sb].sort().join()) m.push('Die Bezüge stimmen, aber die Reihenfolge nicht. Primär ist die wichtigste Auflage.');
    else if (sb[0].includes('-') && !rb[0].includes('-')) m.push(`Hier gilt ein gemeinsamer Bezug aus zwei Elementen. Schreibe ihn mit Bindestrich ins Feld «Primär», z. B. ${sb[0]}.`);
    else m.push(hilfe.bezug ?? 'Die Bezüge stimmen nicht. Schau, welche Buchstaben in der Zeichnung stehen.');
  }
  return m;
}

/** Ort im Bild, an den ein Pfeil oder ein Bezugsdreieck gesetzt werden kann (Koordinaten in px des Bildes). */
export interface Ort {
  id: string;
  x: number;
  y: number;
  /** Pfeil: Seite, von der die Hinweislinie kommt. Bezug: Richtung weg vom Werkstück. */
  dir: 'up' | 'down' | 'left' | 'right';
  /** Rückmeldung, wenn dieser Ort falsch ist */
  msg?: string;
}

/** Prüft gesetzten Pfeil und Bezüge. */
export function pruefeSetzen(
  pfeil: string | null,
  bezuege: (string | null)[],
  a: { pfeil: string; pfeilOrte: Ort[]; bezuege: { name: string; orte: Ort[]; richtig: string }[] },
): Urteil {
  if (!pfeil && bezuege.every((b) => !b)) return { ok: false, leer: true, msg: 'Tippe zuerst einen Ort an.' };
  const m: string[] = [];
  if (!pfeil) m.push('Der Pfeil fehlt noch.');
  else if (pfeil !== a.pfeil) m.push('Pfeil: ' + (a.pfeilOrte.find((o) => o.id === pfeil)?.msg ?? 'Dieser Ort passt nicht.'));
  a.bezuege.forEach((b, i) => {
    const w = bezuege[i] ?? null;
    if (!w) m.push(`Das Bezugsdreieck ${b.name} fehlt noch.`);
    else if (w !== b.richtig) m.push(`Bezug ${b.name}: ` + (b.orte.find((o) => o.id === w)?.msg ?? 'Dieser Ort passt nicht.'));
  });
  const teile: Teil[] = [
    { name: 'Hinweispfeil', p: pfeil === a.pfeil ? 1 : 0, max: 1 },
    ...a.bezuege.map((b, i) => ({ name: `Bezugsdreieck ${b.name}`, p: bezuege[i] === b.richtig ? 1 : 0, max: 1 })),
  ];
  return m.length ? { ok: false, msg: m.join('<br>'), teile } : { ok: true, teile };
}
