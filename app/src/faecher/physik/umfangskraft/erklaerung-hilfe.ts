// Helfer für die Bild-Erklärungen im Kapitel Umfangskraft: Hebelarme und Werte in den Bauteilbildern.
import { C, gross, txt } from '../../../core/draw/svg';
import { dazu, tausche, type Bild } from '../../../core/schritte';
import * as B from './bilder';
import { HOF, arm, setz } from '../drehmoment/erklaerung-hilfe';

type S = SVGSVGElement;
type A = Record<string, string | number>;
export const lab = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { fill: C.L, 'font-weight': 700, 'font-size': 18, ...HOF, ...o });
export const mlab = (s: S, x: number, y: number, t: string, o: A = {}) => lab(s, x, y, t, { fill: C.M, 'font-size': 17, ...o });

/** Bild rad(): Radius als dicker Hebelarm von der Achse bis zur Kraft. */
export const radRadius = (b: Bild, d: number): Bild => dazu(b, (s) => { const r = Math.max(45, Math.min(105, d * 0.4)); arm(s, 330, 150, 330, 150 - r); lab(s, 339, 150 - r / 2 + 2, 'r'); });

/** Bild paar(): Mitten und Radien der zwei Räder. */
export const geoPaar = (p: { d1: number; d2: number }) => { const k = Math.min(360 / (p.d1 + p.d2), 230 / p.d2), r1 = (p.d1 * k) / 2, r2 = (p.d2 * k) / 2, c1 = 175 + r1; return { r1, r2, c1, c2: c1 + r1 + r2, cy: 150 }; };
/** Bild zahnradpaar(). */
export const geoZ = (p: { z1: number; z2: number }) => { const k = Math.min(2.2, 95 / p.z2), r1 = p.z1 * k, r2 = p.z2 * k, c1 = 170 + r1 * 0.2; return { r1, r2, c1, c2: c1 + r1 + r2, cy: 145 }; };
/** Zahnradpaar mit Werten. Der Wert von F_u steht über dem Pfeil, sonst deckt er z_1. */
export const zPaar = (p: { z1: number; z2: number; M1: number; m?: number }, o: { Fu?: string; M1?: string; M2?: string }): Bild =>
  o.Fu ? setz(() => B.zahnradpaar(p, o), o.Fu, { x: geoZ(p).c1 + geoZ(p).r1 + 6, y: 72 }) : () => B.zahnradpaar(p, o);

/** Räderwinde mit Werten. M_1 steht links oben, damit der Wert Platz hat. */
export const winde = (p: { dT: number; i: number; l1: number }, o: { F1: string; FG: string; M1?: string; M2?: string }): Bild =>
  tausche(setz(() => gross(B.winde(p, o), 17), 'M_1 = ?', { x: 20, y: 24, 'text-anchor': 'start' }), ['M_1 = ?', o.M1 ?? 'M_1 = ?'], ['M_2 = ?', o.M2 ?? 'M_2 = ?']);
export const geoW = (p: { dT: number; i: number }) => {
  const cx = 380, cy = 150, Rz = 105, rp = Rz / p.i, ang = Math.atan2(-60, -Rz - rp);
  return { cx, cy, Rz, rp, Rt: (p.dT / 2) * 0.55, pX: cx + (Rz + rp) * Math.cos(ang), pY: cy + (Rz + rp) * Math.sin(ang), kX: cx + Rz * Math.cos(ang), kY: cy + Rz * Math.sin(ang) };
};
