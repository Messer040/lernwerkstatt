// Rechnen zu Richtung, Ort und Lauf. Längen in mm, Winkel in Grad.
const RAD = Math.PI / 180;

/** Abweichung in mm, wenn eine Fläche der Länge L um dAlpha (Grad) falsch geneigt ist. */
export const neigungsAbweichung = (L: number, dAlpha: number) => L * Math.tan(dAlpha * RAD);
/** Grösster erlaubter Winkelfehler in Grad für die Zone t auf der Länge L. */
export const zulWinkelfehler = (t: number, L: number) => Math.atan(t / L) / RAD;
/** Messwert von der Messlänge LM auf die Länge L des Elements umrechnen (Strahlensatz). */
export const aufLaenge = (dh: number, L: number, LM: number) => (dh * L) / LM;
/** Spannweite: Messuhr-Ausschlag. */
export const spann = (w: number[]) => Math.max(...w) - Math.min(...w);
/** Einfacher Lauf: jede Messstelle für sich, die grösste Spannweite zählt. */
export const einfacherLauf = (stellen: number[][]) => Math.max(...stellen.map(spann));
/** Gesamtlauf: alle Messwerte zusammen. */
export const gesamtLauf = (stellen: number[][]) => spann(stellen.flat());
/** Achsversatz aus vier Anzeigen bei 0°, 90°, 180°, 270° (runder Querschnitt). */
export const versatz = ([a, b, c, d]: number[]) => {
  const ex = (a - c) / 2, ey = (b - d) / 2;
  return { ex, ey, e: Math.hypot(ex, ey) };
};
