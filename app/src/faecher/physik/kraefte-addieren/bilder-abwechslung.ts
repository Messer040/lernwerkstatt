// Bilder zu «Abwechslung Runde 2», Kapitel Kräfte addieren (a36–a39). Eigene Motive.
// Referenzen Bildkatalog: K0420/K0421 (Halteseile, Leitungen von oben), TB S. 160 (I-Träger, Seitenansicht).
import { C, LB, blatt, el, kraft, line, seil, stab, txt } from '../../../core/draw/svg';
import * as D from '../../mathe/diagramme/bilder';

const T = { 'font-size': 20 };

/** Traverse am Kranhaken mit n gebündelten I-Trägern in der Seitenansicht (Lösungsbild a37). */
export function traverse(o: { FS: string; FT: string; FG: string }) {
  const s = blatt(400, 'Traverse mit zwei I-Trägern am Kranseil');
  const x = 320;
  seil(s, x, 70, x, 96);
  s.append(el('path', { d: `M${x},96 v14 a13,13 0 1 0 13,13`, fill: 'none', stroke: C.INK, 'stroke-width': 5 }));
  seil(s, x, 136, 190, 176); seil(s, x, 136, 450, 176);
  stab(s, 150, 180, 490, 180, 16);
  txt(s, 502, 187, 'Traverse', T);
  seil(s, 200, 188, 200, 250); seil(s, 440, 188, 440, 250);
  // Zwei I-Träger hintereinander: Seitenansicht mit Flanschkanten
  s.append(el('rect', { x: 60, y: 250, width: 520, height: 44, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  line(s, 60, 256, 580, 256, { stroke: C.STAHLRAND, 'stroke-width': LB.breit });
  line(s, 60, 288, 580, 288, { stroke: C.STAHLRAND, 'stroke-width': LB.breit });
  kraft(s, x, 72, x, 14, o.FS, x + 14, 34, T);
  kraft(s, 250, 180, 250, 236, o.FT, 262, 232, T);
  kraft(s, x, 272, x, 372, o.FG, x + 14, 364, T);
  return s;
}

/** Kennlinie: Resultierende zweier Kräfte über dem Winkel zwischen ihnen (a39). */
export function winkelKurve(p: { F1: number; F2: number }, loes = false) {
  const F = (g: number) => Math.sqrt(p.F1 ** 2 + p.F2 ** 2 + 2 * p.F1 * p.F2 * Math.cos((g * Math.PI) / 180));
  return D.linien({
    x: { max: 180, schritt: 30, zeichen: 'γ', einheit: '°' },
    y: { max: Math.ceil((p.F1 + p.F2 + 5) / 20) * 20, schritt: 20, zeichen: 'F_r', einheit: 'N', teil: 2 },
    kurven: [{ f: F, farbe: C.R }],
    punkte: loes ? [
      { x: 0, y: p.F1 + p.F2, t: 'F_1 + F_2', lage: 'or', farbe: C.R },
      { x: 180, y: p.F1 - p.F2, t: 'F_1 − F_2', lage: 'ul', farbe: C.R },
      { x: 90, y: F(90), t: '90°', lage: 'or', ablesen: true, farbe: C.R },
    ] : [],
    titel: 'Resultierende über dem Winkel γ',
  });
}
