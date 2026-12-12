// Rechnungen zum Kapitel «CNC-Grundlagen» (Paket P54, 12.12.2026).
// Quellen: Fachkunde Metall (FK) S. 275–290, Rechenbuch Metall (RB) S. 231–236, Tabellenbuch Metall (TB) S. 357–361.
// Nur Zahlenwerte und Regeln, kein Buchtext. Längen in mm, Winkel in Grad.
// Bild-Lage: erste Koordinate nach rechts, zweite nach oben (Fräsen: X, Y; Drehen: Z, X im Radius).

export type Pt = [number, number];

/** Runden auf d Stellen (gegen 0,1 + 0,2 = 0,30000000000000004). */
export const rund = (x: number, d = 3) => {
  const r = Math.round(x * 10 ** d) / 10 ** d;
  return Object.is(r, -0) ? 0 : r;
};

/** Absolutmasse → Kettenmasse (inkremental): jeder Punkt minus der vorherige. Startpunkt = erster Bezug (meist W). */
export function ketten(pts: Pt[], start: Pt = [0, 0]): Pt[] {
  return pts.map((p, i) => {
    const v = i ? pts[i - 1] : start;
    return [rund(p[0] - v[0]), rund(p[1] - v[1])];
  });
}

/** Kettenmasse → Absolutmasse: Zuwächse aufsummieren. */
export function absolut(ink: Pt[], start: Pt = [0, 0]): Pt[] {
  const out: Pt[] = [];
  let x = start[0], y = start[1];
  for (const d of ink) { x = rund(x + d[0]); y = rund(y + d[1]); out.push([x, y]); }
  return out;
}

const RAD = Math.PI / 180;

/** Polarkoordinaten → rechtwinklig. φ ab +X, Gegenuhrzeigersinn positiv (FK S. 286, RB S. 233). */
export function polarZuXY(R: number, phi: number, pol: Pt = [0, 0]): Pt {
  return [rund(pol[0] + R * Math.cos(phi * RAD)), rund(pol[1] + R * Math.sin(phi * RAD))];
}

/** Rechtwinklig → Polarkoordinaten. φ im Bereich −180° … 180° (negativ = im Uhrzeigersinn). */
export function xyZuPolar(p: Pt, pol: Pt = [0, 0]): { R: number; phi: number } {
  const dx = p[0] - pol[0], dy = p[1] - pol[1];
  return { R: Math.hypot(dx, dy), phi: Math.atan2(dy, dx) / RAD };
}

/** Mittelpunktsparameter I, J (bzw. I, K): Abstand vom Kreisanfang zum Mittelpunkt, inkremental (FK S. 286). */
export function mittelpunktParameter(start: Pt, M: Pt): Pt {
  return [rund(M[0] - start[0]), rund(M[1] - start[1])];
}

/**
 * Drehsinn eines Kreisbogens von `start` nach `ende` um `M` (kleiner Bogen bis 180°, Bild-Lage: 1. Koordinate rechts, 2. oben).
 * Uhrzeigersinn → G02, Gegenuhrzeigersinn → G03.
 * Für Drehteile mit Drehmeissel hinter der Drehmitte: (Z, X-Radius) einsetzen, wie TB S. 360.
 */
export function drehsinnG(start: Pt, ende: Pt, M: Pt): 'G02' | 'G03' {
  const a: Pt = [start[0] - M[0], start[1] - M[1]], b: Pt = [ende[0] - M[0], ende[1] - M[1]];
  const kreuz = a[0] * b[1] - a[1] * b[0];
  return kreuz < 0 ? 'G02' : 'G03';
}

/** Radius aus Anfangspunkt und Mittelpunkt. */
export const radius = (start: Pt, M: Pt) => Math.hypot(start[0] - M[0], start[1] - M[1]);

/** Zweite Koordinate eines Punktes auf dem Kreis um M mit Radius R bei gegebener erster Koordinate x (Pythagoras). */
export function kreisPunkt(M: Pt, R: number, x: number, oben: boolean): number {
  const h = Math.sqrt(R * R - (x - M[0]) ** 2);
  return M[1] + (oben ? h : -h);
}

/**
 * Kegel oder Fase am Drehteil: Länge in Z, wenn der Durchmesser von d1 auf d2 wechselt.
 * α = Winkel zwischen Kontur und Drehachse (halber Kegelwinkel, Einstellwinkel): Δz = (d1 − d2) : (2 · tan α).
 */
export function kegelLaenge(d1: number, d2: number, alpha: number): number {
  return Math.abs(d1 - d2) / (2 * Math.tan(alpha * RAD));
}

/** Verlängerung einer Geraden (Strahlensatz, RB S. 232 Nr. 3): Durchmesser nach weiteren Δz in Z-Richtung. */
export function verlaengert(d1: number, z1: number, d2: number, z2: number, dz: number): number {
  const steigung = (d2 - d1) / (z2 - z1); // Durchmesser pro mm Z
  return d2 + steigung * dz;
}

/** Nullpunktverschiebung Z_MW an der Drehmaschine: Abstand M bis Anschlag + Rohlänge − Planzugabe (W auf der fertigen Stirnfläche). */
export function zmw(anschlag: number, rohlaenge: number, planzugabe: number): number {
  return anschlag + rohlaenge - planzugabe;
}

/** Drehzahl aus Schnittgeschwindigkeit: n = v_c · 1000 : (π · d), v_c in m/min, d in mm, n in 1/min. */
export const drehzahl = (vc: number, d: number) => (vc * 1000) / (Math.PI * d);

/** Vorschubgeschwindigkeit beim Fräsen: v_f = n · f_z · z in mm/min. */
export const vorschubGeschw = (n: number, fz: number, z: number) => n * fz * z;

/** Indirekte Wegmessung: Weg = Impulse : Striche je Umdrehung · Spindelsteigung. */
export const wegIndirekt = (impulse: number, striche: number, P: number) => (impulse / striche) * P;

/** Auflösung (kleinster Messschritt) der indirekten Wegmessung: P : Striche. */
export const aufloesung = (striche: number, P: number) => P / striche;

/** Werkzeugmittelpunkt bei Bahnkorrektur: Punkt auf der Kontur um R nach aussen (Normale) verschoben. */
export function mittelpunktBahn(p: Pt, normale: Pt, R: number): Pt {
  const l = Math.hypot(normale[0], normale[1]);
  return [rund(p[0] + (normale[0] / l) * R), rund(p[1] + (normale[1] / l) * R)];
}

/** Programm mit G90/G91 abarbeiten. Ein Satz ändert nur die angegebenen Achsen (Koordinaten gespeichert wirksam, FK S. 285). */
export interface Satz { g?: 'G90' | 'G91'; x?: number; y?: number }
export function verfolge(saetze: Satz[], start: Pt = [0, 0]): Pt[] {
  let modus: 'G90' | 'G91' = 'G90', x = start[0], y = start[1];
  const out: Pt[] = [];
  for (const s of saetze) {
    if (s.g) modus = s.g;
    if (modus === 'G90') { if (s.x !== undefined) x = s.x; if (s.y !== undefined) y = s.y; }
    else { if (s.x !== undefined) x = rund(x + s.x); if (s.y !== undefined) y = rund(y + s.y); }
    out.push([x, y]);
  }
  return out;
}

/** Lage-Kennziffer des Schneidenpunktes P zum Mittelpunkt M des Schneidenradius (TB S. 358), Bild-Lage Z rechts, X oben. */
export const LAGE: Record<number, Pt> = {
  1: [1, 1], 2: [-1, 1], 3: [-1, -1], 4: [1, -1], 5: [1, 0], 6: [0, 1], 7: [-1, 0], 8: [0, -1],
};
/** Lage-Kennziffer aus der Richtung von M nach P (dz, dx je −1, 0 oder 1). */
export function lageVon(dz: number, dx: number): number {
  const e = Object.entries(LAGE).find(([, v]) => v[0] === Math.sign(dz) && v[1] === Math.sign(dx));
  return e ? Number(e[0]) : 9;
}

/** Wegbedingungen (G) nach DIN 66025-2, Auswahl aus TB S. 359 und FK S. 284. Eigene Kurzworte. */
export const G_CODES: Record<string, string> = {
  G00: 'Positionieren im Eilgang',
  G01: 'Geradeninterpolation (Gerade im Vorschub)',
  G02: 'Kreisinterpolation im Uhrzeigersinn',
  G03: 'Kreisinterpolation im Gegenuhrzeigersinn',
  G04: 'Verweilzeit',
  G17: 'Ebenenauswahl XY',
  G18: 'Ebenenauswahl ZX',
  G19: 'Ebenenauswahl YZ',
  G33: 'Gewindeschneiden mit konstanter Steigung',
  G40: 'Werkzeugbahnkorrektur aufheben',
  G41: 'Werkzeugbahnkorrektur links',
  G42: 'Werkzeugbahnkorrektur rechts',
  G53: 'Nullpunktverschiebung aufheben',
  G54: 'Nullpunktverschiebung 1 (einstellbar)',
  G74: 'Referenzpunkt anfahren',
  G81: 'Arbeitszyklus 1 (z. B. Bohren)',
  G90: 'Absolute Massangaben',
  G91: 'Inkrementale Massangaben (Kettenmass)',
  G94: 'Vorschubgeschwindigkeit in mm/min',
  G95: 'Vorschub in mm je Umdrehung',
  G96: 'Konstante Schnittgeschwindigkeit',
  G97: 'Konstante Drehzahl in 1/min',
};
/** Zusatzfunktionen (M), Auswahl aus TB S. 359 und FK S. 284, 289. */
export const M_CODES: Record<string, string> = {
  M00: 'Programmierter Halt',
  M02: 'Programmende',
  M03: 'Spindel ein, im Uhrzeigersinn',
  M04: 'Spindel ein, im Gegenuhrzeigersinn',
  M05: 'Spindel halt',
  M06: 'Werkzeugwechsel',
  M08: 'Kühlschmiermittel ein',
  M09: 'Kühlschmiermittel aus',
  M17: 'Unterprogrammende (Rücksprung)',
  M30: 'Programmende mit Rücksetzen',
};
/** Gruppen, deren Codes sich gegenseitig überschreiben (gespeichert wirksam). */
export const G_GRUPPEN: string[][] = [
  ['G00', 'G01', 'G02', 'G03'], ['G17', 'G18', 'G19'], ['G40', 'G41', 'G42'], ['G90', 'G91'], ['G94', 'G95'], ['G96', 'G97'],
];
