// Bilder zum Kapitel «Fräsen» (Paket P44). Eigene Zeichnungen, keine Buchbilder.
// Farben: Längen blau (C.L), Kräfte magenta (C.F), Drehsinn, Schnitt- und Vorschubgeschwindigkeit orange (C.V), Resultat violett (C.R).
import { blatt, C, drehsinn, el, geschw, gross, kraft, line, massH, massV, mittellinie, ref, txt, strichpunkt } from '../../../core/draw/svg';
import { anschnitt, type Lage } from './rechnen';

type S = SVGSVGElement;
const WS = '#dfe4ea'; // Werkstück
const FERTIG = '#c9d3df'; // gefräste Fläche
const WZ = '#9aa3ae'; // Fräserkörper
const PLATTE = '#e0b04a'; // Schneidplatte / Zahn
const SPAN = '#f4d9b0'; // abgetragener Werkstoff

const rect = (s: S, x: number, y: number, w: number, h: number, a: Record<string, string | number> = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill: WS, stroke: C.INK, 'stroke-width': 2, ...a }));
const kreis = (s: S, cx: number, cy: number, r: number, a: Record<string, string | number> = {}) =>
  s.append(el('circle', { cx, cy, r, fill: WZ, stroke: C.INK, 'stroke-width': 1.8, ...a }));
const pfad = (s: S, d: string, a: Record<string, string | number> = {}) => s.append(el('path', { d, fill: 'none', ...a }));
const rad = (g: number) => (g * Math.PI) / 180;

/** Fräser von oben bzw. von der Seite (Achse senkrecht zum Blatt): Körper, Nabe, z Schneiden. */
function fraeserKreis(s: S, cx: number, cy: number, R: number, z = 8, start = 0) {
  kreis(s, cx, cy, R);
  for (let i = 0; i < z; i++) {
    const a = rad(start + (360 / z) * i), x = cx + (R - 7) * Math.cos(a), y = cy + (R - 7) * Math.sin(a);
    s.append(el('rect', { x: x - 6, y: y - 6, width: 12, height: 12, fill: PLATTE, stroke: C.INK, 'stroke-width': 1.2, transform: `rotate(${start + (360 / z) * i} ${x} ${y})` }));
  }
  kreis(s, cx, cy, R * 0.34, { fill: '#eef1f4' });
}

// ===================== Gleichlauf und Gegenlauf (Umfangsfräsen, Seitenansicht) =====================
export interface LaufOpt { vc?: string; vf?: string; n?: string; ae?: string; eintritt?: boolean; titel?: string; kraefte?: boolean }

/** Umfangsfräsen von der Seite. Der Tisch bewegt das Werkstück nach links (v_f). Gleichlauf: Fräser dreht im Uhrzeigersinn. */
export function lauf(art: 'gleich' | 'gegen', o: LaufOpt = {}): S {
  const s = blatt(340, o.titel ?? 'Umfangsfräsen');
  const R = 92, ae = 34, yTop = 190, cx = 330, cy = yTop + ae - R; // Fräserunterkante = gefräste Fläche
  const cw = art === 'gleich';
  // Werkstück: rechts noch roh (Oberkante yTop), links schon gefräst (Oberkante yTop + ae)
  rect(s, 70, yTop + ae, cx - 70, 90, { fill: FERTIG });
  rect(s, cx, yTop, 520 - cx, 90 + ae);
  // Span im Eingriff (zwischen Eintritt und Austritt)
  const th = Math.asin((yTop - cy) / R); // Winkel des Schnittpunkts mit der Oberkante (unter der Waagrechten)
  const px = cx + R * Math.cos(th);
  s.append(el('path', { d: `M ${px} ${yTop} A ${R} ${R} 0 0 1 ${cx} ${cy + R} L ${cx} ${yTop} Z`, fill: SPAN, stroke: C.GRAU, 'stroke-width': 1 }));
  fraeserKreis(s, cx, cy, R, 10, 9);
  mittellinie(s, cx - R - 18, cy, cx + R + 18, cy);
  mittellinie(s, cx, cy - R - 18, cx, cy + R + 18);
  drehsinn(s, cx, cy, R + 16, cw, -90, 110);
  if (o.n) txt(s, cx + (cw ? 62 : -62), cy - R - 18, o.n, { fill: C.V, 'font-weight': 600, 'text-anchor': 'middle' });
  // Schnittgeschwindigkeit an der Schneide im Eingriff (Tangente)
  const a = (th + Math.PI / 2) / 2, ex = cx + R * Math.cos(a), ey = cy + R * Math.sin(a);
  const t = cw ? [-Math.sin(a), Math.cos(a)] : [Math.sin(a), -Math.cos(a)];
  geschw(s, ex, ey, ex + 62 * t[0], ey + 62 * t[1], o.vc, ex + 62 * t[0] + (cw ? -40 : 8), ey + 62 * t[1] + (cw ? 26 : -8));
  // Vorschub des Tisches
  geschw(s, 470, yTop + ae + 66, 380, yTop + ae + 66, o.vf ?? 'v_f', 480, yTop + ae + 72);
  txt(s, 80, yTop + ae + 32, 'gefräst', { fill: C.GRAU, 'font-size': 15 });
  // das Mass ist kürzer als der Text: waagrecht daneben
  if (o.ae) { massV(s, yTop, yTop + ae, 544, '', 522); txt(s, 554, yTop + ae / 2 + 6, o.ae, { fill: C.L }); }
  if (o.eintritt) {
    const [qx, qy] = cw ? [px, yTop] : [cx, cy + R];
    s.append(el('circle', { cx: qx, cy: qy, r: 6, fill: C.R }));
    txt(s, cw ? qx + 10 : qx - 10, qy + (cw ? -10 : 30), 'Eintritt', { fill: C.R, 'font-weight': 600, 'text-anchor': cw ? 'start' : 'end' });
  }
  if (o.kraefte) {
    // Kraft auf das Werkstück: Gegenlauf hebt an, Gleichlauf drückt auf den Tisch
    if (cw) kraft(s, cx + 40, yTop + ae + 8, cx + 40, yTop + ae + 60, 'F', cx + 50, yTop + ae + 50);
    else kraft(s, cx + 40, yTop + 20, cx + 40, yTop - 34, 'F', cx + 50, yTop - 14);
  }
  return gross(s, 17);
}

// ===================== Stirnfräsen von oben: Eingriffswinkel =====================
export interface StirnOpt {
  d: number; ae: number; z?: number;
  /** Abstand der Fräsermitte von der Werkstückmitte in mm (0 = mittig) */
  versatz?: number;
  dText?: string; aeText?: string; phi?: string; n?: string; vf?: string; fc?: string; titel?: string;
}

/** Stirnfräsen von oben: Werkstückband mit Breite a_e, Fräser mit d, Eingriffswinkel φ (Sektor). */
export function stirn(o: StirnOpt): S {
  const R = 130, k = (2 * R) / o.d, cx = 300, cy = 190;
  const h = o.ae * k, dy = (o.versatz ?? 0) * k;
  const y1 = cy - h / 2 + dy, y2 = cy + h / 2 + dy;
  // Blatt so hoch, dass der v_f-Pfeil unter dem Werkstück Platz hat
  const s = blatt(Math.max(380, Math.ceil(y2 + 56)), o.titel ?? 'Stirnfräsen von oben');
  // Werkstück: links gefräst, rechts roh (Fräser bewegt sich relativ nach rechts, Tisch nach links)
  rect(s, 40, y1, cx - 40, h, { fill: FERTIG });
  rect(s, cx, y1, 590 - cx, h);
  // Eingriffssektor auf der rohen Seite
  const ya = Math.max(y1, cy - R + 1), yb = Math.min(y2, cy + R - 1);
  const xa = cx + Math.sqrt(R * R - (ya - cy) ** 2), xb = cx + Math.sqrt(R * R - (yb - cy) ** 2);
  fraeserKreis(s, cx, cy, R, o.z ?? 8, 12);
  s.append(el('path', { d: `M ${cx} ${cy} L ${xa} ${ya} A ${R} ${R} 0 0 1 ${xb} ${yb} Z`, fill: SPAN, 'fill-opacity': 0.6, stroke: C.L, 'stroke-width': 1.6 }));
  kreis(s, cx, cy, R * 0.34, { fill: '#eef1f4' });
  mittellinie(s, cx - R - 16, cy, cx + R + 16, cy);
  if (o.phi) {
    const a1 = Math.atan2(ya - cy, xa - cx), a2 = Math.atan2(yb - cy, xb - cx), rr = 46;
    pfad(s, `M ${cx + rr * Math.cos(a1)} ${cy + rr * Math.sin(a1)} A ${rr} ${rr} 0 0 1 ${cx + rr * Math.cos(a2)} ${cy + rr * Math.sin(a2)}`, { stroke: C.L, 'stroke-width': 2 });
    const am = (a1 + a2) / 2;
    const py = 64 * Math.sin(am); // nicht auf die Mittellinie
    txt(s, cx + 64 * Math.cos(am), cy + (Math.abs(py) < 16 ? -8 : py + 6), o.phi, { fill: C.L, 'font-weight': 700 });
  }
  drehsinn(s, cx, cy, R * 0.34 + 14, true, -90, 120);
  if (o.n) txt(s, cx, cy - 78, o.n, { fill: C.V, 'font-weight': 600, 'text-anchor': 'middle' });
  geschw(s, 530, y2 + 28, 440, y2 + 28, o.vf ?? 'v_f', 540, y2 + 34);
  if (o.aeText) massV(s, y1, y2, 620, o.aeText, 592);
  if (o.dText) {
    const a = rad(-140);
    line(s, cx + R * Math.cos(a), cy + R * Math.sin(a), cx - R * Math.cos(a), cy - R * Math.sin(a), { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    txt(s, cx - 67, cy - 42, o.dText, { fill: C.L, 'font-weight': 600, 'text-anchor': 'end' });
  }
  if (o.fc) {
    const am = Math.atan2((ya + yb) / 2 - cy, (xa + xb) / 2 - cx), qx = cx + R * Math.cos(am), qy = cy + R * Math.sin(am);
    kraft(s, qx, qy, qx - 60 * Math.sin(am), qy + 60 * Math.cos(am), o.fc, qx + 12, qy + 50);
  }
  return gross(s, 18);
}

// ===================== Spanungsquerschnitt je Schneide =====================
/** Planfräsen von der Seite: Schnitttiefe a_p, Vorschub je Schneide f_z, Span A = a_p · f_z, Schnittkraft F_c. */
export function span(o: { ap?: string; fz?: string; fc?: string; vf?: string; n?: string } = {}): S {
  const s = blatt(330, 'Span je Schneide');
  const yW = 188, ap = 60;
  // Werkstück: links gefräst (tiefer), rechts roh
  rect(s, 40, yW + ap, 560, 80, { fill: FERTIG });
  rect(s, 330, yW, 270, ap, { 'stroke-width': 0 });
  line(s, 330, yW, 600, yW, { 'stroke-width': 2 });
  line(s, 600, yW, 600, yW + ap, { 'stroke-width': 2 });
  // Fräskopf von der Seite (Achse senkrecht)
  rect(s, 120, 60, 200, 80, { fill: WZ });
  rect(s, 190, 10, 60, 50, { fill: WZ });
  mittellinie(s, 220, 0, 220, yW + ap + 30);
  // Schneidplatten unten am Fräser
  s.append(el('polygon', { points: `120,140 150,140 150,${yW + ap} 128,${yW + ap}`, fill: PLATTE, stroke: C.INK, 'stroke-width': 1.4 }));
  s.append(el('polygon', { points: `290,140 320,140 ${330},${yW + ap} 306,${yW + ap}`, fill: PLATTE, stroke: C.INK, 'stroke-width': 1.4 }));
  // Span vor der Schneide: f_z breit, a_p hoch
  const fz = 34;
  s.append(el('rect', { x: 330, y: yW, width: fz, height: ap, fill: SPAN, stroke: C.R, 'stroke-width': 2 }));
  txt(s, 347, yW + ap / 2 + 7, 'A', { fill: C.R, 'font-weight': 700, 'text-anchor': 'middle' });
  if (o.ap) massV(s, yW, yW + ap, 630, o.ap, 602);
  if (o.fz) { massH(s, 330, 330 + fz, yW - 30, '', yW); txt(s, 330 + fz + 10, yW - 24, o.fz, { fill: C.L }); } // Text neben dem Mass, damit er die Schneide nicht berührt
  if (o.fc) {
    // F_c ist tangential: bei Rechtslauf kommt die rechte Schneide auf den Betrachter zu (Kreis mit Punkt)
    s.append(el('circle', { cx: 314, cy: yW + ap / 2, r: 10, fill: 'white', stroke: C.F, 'stroke-width': 2.4 }));
    s.append(el('circle', { cx: 314, cy: yW + ap / 2, r: 3.5, fill: C.F }));
    txt(s, 290, yW + ap / 2 + 7, o.fc, { fill: C.F, 'font-weight': 700, 'text-anchor': 'end' });
  }
  drehsinn(s, 220, 100, 70, true, -90, 80);
  if (o.n) txt(s, 300, 30, o.n, { fill: C.V, 'font-weight': 600 });
  geschw(s, 300, yW + ap + 60, 200, yW + ap + 60, o.vf ?? 'v_f', 310, yW + ap + 66);
  txt(s, 50, yW + ap + 30, 'gefräst', { fill: C.GRAU, 'font-size': 15 });
  return gross(s, 18);
}

// ===================== Vorschubweg L =====================
export interface WegOpt {
  d: number; ae: number;
  l?: string; la?: string; lu?: string; ls?: string; L?: string; dText?: string; aeText?: string; titel?: string;
}

/** Vorschubweg nach Fräsverfahren: Fräser am Start (rechts) und am Ende (links), Bewegung nach links. Nicht massstäblich in der Länge. */
export function weg(lage: Lage, o: WegOpt): S {
  const s = blatt(400, o.titel ?? (lage === 'umfang' ? 'Umfangsfräsen von der Seite' : 'Stirnfräsen von oben'));
  const R = 70, k = (2 * R) / o.d, cy = 175, X0 = 150, X1 = 400, la = 18, lu = 18;
  const h = Math.max(18, Math.min(o.ae * k, 2 * R - 2));
  const ls = lage === 'mittig' ? anschnitt.mittig(o.d, o.ae) * k : lage === 'aussenGross' ? 0 : anschnitt.rand(o.d, o.ae) * k;
  let y1: number, y2: number;
  if (lage === 'mittig') { y1 = cy - h / 2; y2 = cy + h / 2; } else { y1 = cy + R - h; y2 = cy + R + (lage === 'umfang' ? 50 : 14); }
  rect(s, X0, y1, X1 - X0, y2 - y1);
  if (lage === 'umfang' || lage === 'aussenKlein') line(s, X0, cy + R, X1, cy + R, { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
  // Startlage rechts, Endlage links
  const xs = lage === 'mittig' || lage === 'aussenGross' ? X1 + la + R : X1 + la + ls;
  const xe = lage === 'mittig' ? X0 + ls - lu : X0 - lu;
  for (const x of [xs, xe]) {
    s.append(el('circle', { cx: x, cy, r: R, fill: 'none', stroke: C.INK, 'stroke-width': 1.4, 'stroke-dasharray': strichpunkt(2 * Math.PI * R, { zu: true, d: 1.4 }) }));
    s.append(el('circle', { cx: x, cy, r: 4, fill: C.INK }));
  }
  mittellinie(s, xe - R - 10, cy, xs + R + 10, cy);
  geschw(s, xs + 30, cy - 28, xs - 40, cy - 28, 'v_f', xs + 34, cy - 22);
  // Masse unten
  const yb = y2 + 40, yL = yb + 52;
  massH(s, X0, X1, yb, o.l ?? 'l', y2);
  if (o.L) massH(s, xe, xs, yL, o.L, cy + 6);
  const klein = (x1: number, x2: number, y: number, t: string, links: boolean) => {
    line(s, x1, y, x2, y, { stroke: C.L, 'stroke-width': 1.4 });
    txt(s, links ? Math.min(x1, x2) - 4 : Math.max(x1, x2) + 4, y + 6, t, { fill: C.L, 'text-anchor': links ? 'end' : 'start' });
  };
  const yk = cy - R - 52;
  line(s, X1, y1, X1, yk - 6, { stroke: C.GRAU, 'stroke-width': 1 });
  line(s, X0, y1, X0, yk - 6, { stroke: C.GRAU, 'stroke-width': 1 });
  const xsRand = xs - R - (lage === 'aussenKlein' || lage === 'umfang' ? 0 : 0);
  if (o.la) {
    const xr = lage === 'mittig' || lage === 'aussenGross' ? xsRand : xs - ls;
    line(s, xr, cy - R, xr, yk - 6, { stroke: C.GRAU, 'stroke-width': 1 });
    klein(X1, xr, yk, o.la, false);
  }
  if (o.lu) {
    line(s, xe, cy, xe, yk - 6, { stroke: C.GRAU, 'stroke-width': 1 });
    const xr = lage === 'mittig' ? xe + lu : X0;
    if (lage === 'mittig') line(s, xr, cy, xr, yk - 6, { stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': '4 3' });
    klein(xe, xr, yk, o.lu, lage !== 'mittig');
  }
  if (o.ls && ls > 0) {
    const yls = yk - 30;
    if (lage === 'mittig') { line(s, X0 + ls - lu + lu, cy, X0 + ls, yls - 6, { stroke: C.GRAU, 'stroke-width': 1 }); klein(X0, X0 + ls, yls, o.ls, false); line(s, X0, yk, X0, yls - 6, { stroke: C.GRAU, 'stroke-width': 1 }); }
    else { line(s, xs, cy, xs, yls - 6, { stroke: C.GRAU, 'stroke-width': 1 }); klein(xs - ls, xs, yls, o.ls, false); line(s, xs - ls, cy - R, xs - ls, yls - 6, { stroke: C.GRAU, 'stroke-width': 1 }); }
  }
  if (o.aeText) massV(s, y1, lage === 'mittig' ? y2 : cy + R, 40, o.aeText, X0 - 2);
  if (o.dText) txt(s, xs + 10, cy + R + 26, o.dText, { fill: C.L, 'font-weight': 600 });
  return gross(s, 17);
}

// ===================== Fräsverfahren (Seitenansicht) =====================
export type Verfahren = 'umfang' | 'stirn' | 'eck' | 'nut' | 'form';
export const VERFAHREN: Record<Verfahren, string> = {
  umfang: 'Umfangs-Planfräsen',
  stirn: 'Stirn-Planfräsen',
  eck: 'Eckfräsen',
  nut: 'Nutenfräsen',
  form: 'Formfräsen',
};

/** Ein Fräsverfahren von der Seite. Abgetragener Werkstoff hell orange. mitWz = false: nur Werkstück (für «Welcher Fräser?»). */
export function verfahren(art: Verfahren | 'scheibe', mitWz = true): S {
  const s = blatt(320, 'Fräsverfahren');
  const x0 = 90, x1 = 550, yT = 185, yB = 290;
  const spanR = (x: number, y: number, w: number, h: number) => s.append(el('rect', { x, y, width: w, height: h, fill: SPAN, stroke: C.GRAU, 'stroke-dasharray': '6 4', 'stroke-width': 1.2 }));
  const v = (a: number, b: number, c: number, d: number, t = 'v_f') => geschw(s, a, b, c, d, t, Math.min(a, c) - 4, b - 10, { 'text-anchor': 'end' });
  if (art === 'form') {
    s.append(el('path', { d: `M ${x0} ${yT} L 240 ${yT} Q 320 ${yT + 80} 400 ${yT} L ${x1} ${yT} L ${x1} ${yB} L ${x0} ${yB} Z`, fill: WS, stroke: C.INK, 'stroke-width': 2 }));
  } else rect(s, x0, yT, x1 - x0, yB - yT);
  if (art === 'umfang') spanR(x0, yT - 24, x1 - x0, 24);
  if (art === 'stirn') spanR(x0, yT - 20, x1 - x0, 20);
  if (art === 'eck') spanR(380, yT - 50, x1 - 380, 50);
  if (art === 'nut') spanR(280, yT, 70, 50);
  if (art === 'scheibe') spanR(280, yT, 30, 46);
  if (!mitWz) return gross(s, 17);
  if (art === 'umfang') {
    // Walzenfräser: Achse waagrecht, quer zum Blatt (von der Seite als Kreis)
    fraeserKreis(s, 300, yT - 24 - 62, 62, 10);
    drehsinn(s, 300, yT - 86, 80, true, -60, 80);
    v(200, yT - 120, 130, yT - 120);
  } else if (art === 'stirn') {
    rect(s, 220, yT - 100, 160, 76, { fill: WZ });
    rect(s, 270, yT - 140, 60, 40, { fill: WZ });
    for (const x of [222, 362]) rect(s, x, yT - 30, 16, 10, { fill: PLATTE, 'stroke-width': 1.2 });
    mittellinie(s, 300, yT - 148, 300, yT + 10);
    drehsinn(s, 300, yT - 100, 54, true, -90, 140);
    v(200, yT - 120, 130, yT - 120);
  } else if (art === 'eck') {
    rect(s, 360, yT - 120, 80, 70, { fill: WZ });
    rect(s, 380, yT - 150, 40, 30, { fill: WZ });
    rect(s, 360, yT - 50, 14, 50, { fill: PLATTE, 'stroke-width': 1.2 });
    mittellinie(s, 400, yT - 158, 400, yT + 10);
    drehsinn(s, 400, yT - 120, 50, true, -90, 140);
    v(350, yT - 135, 280, yT - 135);
  } else if (art === 'nut') {
    rect(s, 284, yT - 110, 62, 160, { fill: WZ });
    for (let y = yT - 100; y < yT + 40; y += 26) line(s, 286, y + 16, 344, y, { stroke: C.INK, 'stroke-width': 1.2 });
    mittellinie(s, 315, yT - 120, 315, yT + 60);
    drehsinn(s, 315, yT - 110, 42, true, -90, 140);
    v(270, yT - 60, 200, yT - 60);
  } else if (art === 'scheibe') {
    fraeserKreis(s, 295, yT - 40, 86, 14);
    drehsinn(s, 295, yT - 40, 104, true, -60, 80);
    v(190, yT - 150, 120, yT - 150);
  } else {
    rect(s, 304, yT - 110, 32, 132, { fill: WZ, 'stroke-width': 1.6 });
    s.append(el('circle', { cx: 320, cy: yT + 22, r: 16, fill: PLATTE, stroke: C.INK, 'stroke-width': 1.4 }));
    mittellinie(s, 320, yT - 120, 320, yT + 70);
    drehsinn(s, 320, yT - 110, 34, true, -90, 140);
    v(290, yT - 60, 220, yT - 60);
  }
  return gross(s, 17);
}

// ===================== Teilkopf (TB S. 340, eigene Zeichnung) =====================
/** Teilscheibe mit n_L Löchern und Raststift oben. Mit schritt sind die Rastlöcher blau. */
export function teilscheibe(nL: number, o: { schritt?: number; text?: string } = {}): S {
  const s = blatt(330, 'Teilscheibe');
  const cx = 250, cy = 178, R = 135, rl = 110;
  kreis(s, cx, cy, R, { fill: '#cfd6de' });
  kreis(s, cx, cy, 26, { fill: '#eef1f4' });
  for (let i = 0; i < nL; i++) {
    const a = rad(-90 + (360 / nL) * i), an = o.schritt ? i % o.schritt === 0 : false;
    kreis(s, cx + rl * Math.cos(a), cy + rl * Math.sin(a), nL > 30 ? 5 : 7, { fill: an ? C.L : 'white', 'stroke-width': 1.3 });
  }
  pfad(s, `M ${cx - 8} 8 H ${cx + 8} V 40 L ${cx} 60 L ${cx - 8} 40 Z`, { fill: PLATTE, stroke: C.INK, 'stroke-width': 1.5 });
  txt(s, cx + 20, 24, 'Raststift');
  txt(s, 410, 170, o.text ?? `n_L = ${nL}`, { fill: C.L, 'font-weight': 600 });
  txt(s, 410, 198, o.schritt ? 'Lochabstände' : 'Löcher', { fill: C.L });
  return gross(s, 17);
}

/** Indirektes Teilen: Kurbel, Lochscheibe, Schnecke und Schneckenrad mit der Teilkopfspindel. */
export function teilkopf(i: number): S {
  const s = blatt(330, 'Teilkopf, indirektes Teilen');
  const cx = 190, cy = 110, R = 82;
  for (let k = 0; k < 40; k++) { const a = rad(k * 9); line(s, cx + R * Math.cos(a), cy + R * Math.sin(a), cx + (R + 9) * Math.cos(a), cy + (R + 9) * Math.sin(a), { stroke: C.INK, 'stroke-width': 4 }); }
  kreis(s, cx, cy, R, { fill: '#cfd6de' });
  kreis(s, cx, cy, 24, { fill: '#eef1f4' });
  txt(s, cx, cy + 54, 'Schneckenrad', { 'text-anchor': 'middle' });
  // Schnecke waagrecht unter dem Rad, Welle nach rechts zu Lochscheibe und Kurbel
  const yw = cy + R + 26;
  rect(s, 60, yw - 5, 400, 10, { fill: WZ });
  rect(s, cx - 60, yw - 17, 120, 34, { fill: '#e7eaee' });
  for (let k = 0; k < 7; k++) line(s, cx - 56 + k * 17, yw + 17, cx - 46 + k * 17, yw - 17, { stroke: C.INK, 'stroke-width': 2.4 });
  txt(s, cx, yw + 44, 'Schnecke', { 'text-anchor': 'middle' });
  rect(s, 400, yw - 70, 14, 140, { fill: PLATTE });
  rect(s, 440, yw - 62, 12, 72, { fill: WZ });
  rect(s, 452, yw - 60, 54, 12, { fill: '#e7eaee' });
  rect(s, 412, yw - 58, 28, 8, { fill: C.INK });
  txt(s, 390, yw + 66, 'Lochscheibe', { 'text-anchor': 'end' });
  txt(s, 470, yw + 34, 'Teilkurbel');
  txt(s, 320, 40, `i = ${i}`, { 'font-weight': 600 });
  txt(s, 320, 68, `${i} Kurbelumdrehungen`);
  txt(s, 320, 94, '= 1 Spindelumdrehung');
  return gross(s, 17);
}
