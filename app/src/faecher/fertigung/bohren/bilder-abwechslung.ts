// Lösungsbild zu «Abwechslung Runde 2», Kapitel Bohren (bo59). Eigenes Motiv: Bohrung quer durch ein Rechteckrohr.
import { C, blatt, el, gross, line, massH, mittellinie, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { hilf, strecke, WZ, WZR } from './bilder';

/** Rechteckrohr im Schnitt, Bohrer am Start (voll) und am Ende (Strich-Zweipunkt). Nicht massstäblich. */
export function rohrBohren(o: { d: string; H: string; ls: string; la: string; lu: string; L: string; luft: string; s: string }) {
  const s = blatt(520, 'Bohrung quer durch ein Rechteckrohr');
  const cx = 290, R = 40, ls = R / Math.tan((59 * Math.PI) / 180), top = 180, H = 210, w = 36, la = 34, lu = 34, x1 = 130, x2 = 450, bot = top + H;
  // Rohrprofil im Schnitt
  s.append(el('path', { d: `M${x1},${top} H${x2} V${bot} H${x1} Z M${x1 + w},${top + w} V${bot - w} H${x2 - w} V${top + w} Z`, fill: ref(s, 'hat'), 'fill-rule': 'evenodd', stroke: C.INK, 'stroke-width': 2 }));
  // Bohrung in beiden Wänden: Kanten hinter der Schnittebene durchziehen
  for (const y of [top, bot - w]) s.append(el('rect', { x: cx - R, y, width: 2 * R, height: w, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  // Bohrer am Start
  const tip = top - la, e = tip - ls;
  s.append(el('path', { d: `M${cx - R},56 H${cx + R} V${e} L${cx},${tip} L${cx - R},${e} Z`, fill: WZ, stroke: WZR, 'stroke-width': 2 }));
  // Bohrerspitze am Ende
  const eE = bot + lu, tE = eE + ls, z = { stroke: WZR, 'stroke-width': 1.5 };
  const k = Math.hypot(R, ls);
  line(s, cx - R, eE, cx, tE, { ...z, 'stroke-dasharray': strichpunkt(k, { punkte: 2 }) });
  line(s, cx + R, eE, cx, tE, { ...z, 'stroke-dasharray': strichpunkt(k, { punkte: 2 }) });
  mittellinie(s, cx, 46, cx, tE + 20);
  massH(s, cx - R, cx + R, 38, o.d, 54);
  // rechts die Kette, links der ganze Weg der Spitze
  const xr = 520, xl = 90;
  for (const y of [tip, tE]) { hilf(s, xl - 10, cx, y); }
  hilf(s, cx, xr + 10, tip); hilf(s, x2, xr + 10, top); hilf(s, x2, xr + 10, bot); hilf(s, cx + R, xr + 10, eE); hilf(s, cx, xr + 10, tE);
  strecke(s, xr, tip, top, o.la); strecke(s, xr, top, bot, o.H); strecke(s, xr, bot, eE, o.lu); strecke(s, xr, eE, tE, o.ls);
  strecke(s, xl, tip, tE, o.L, true);
  // Luftweg der Spitze: nach dem Austritt der Ecken bis zur unteren Wand
  const a = top + w + ls, b = bot - w, xm = cx + 26;
  hilf(s, cx, xm + 10, a);
  strecke(s, xm, a, b, o.luft, false, C.V);
  txt(s, x1 + w + 8, top + w + 26, o.s, { fill: C.L });
  return gross(s, 19);
}
