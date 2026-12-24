// Messtechnik: Interferometer, Endmass mit Licht, pneumatische Messung. Bilder im Stil «Blueprint» (docs/STIL_BLUEPRINT.md).
// Eigene Zeichnungen. Anregung: Standbilder aus Videos von New Mind, von Elias geschickt am 03.12.2026.
import { BP, bpBlatt, e, glanz, hilfslinie, mass, medium, metall, strahl, titel, url } from '../../core/draw/blueprint';

type S = SVGSVGElement;

/** Lichtwellenlänge in Luft: λ_L = λ_0 : n. HeNe-Laser im Vakuum 632,99 nm. */
export const LAMBDA_0 = 632.99;
export const N_LUFT = 1.000271; // bei etwa 20 °C, 101,3 kPa, 50 % rel. Feuchte
export const lambdaLuft = (l0 = LAMBDA_0, n = N_LUFT) => l0 / n;
/** Verschiebung des Spiegels aus der Anzahl Streifen: Δs = N · λ : 2 */
export const weg = (N: number, lambda: number) => (N * lambda) / 2;

function ringe(s: S, cx: number, cy: number, r: number, farbe: string = BP.STRAHL_GELB) {
  for (const [rr, w, o] of [[r, 7, 0.9], [r * 0.62, 7, 0.95], [r * 0.22, 14, 1]] as const) {
    s.append(e('circle', { cx, cy, r: rr, fill: 'none', stroke: farbe, 'stroke-width': w, opacity: o, filter: url(s, 'schein') }));
  }
  s.append(e('circle', { cx, cy, r: r * 1.18, fill: 'none', stroke: farbe, 'stroke-width': 3, opacity: 0.35, filter: url(s, 'weich') }));
}

/**
 * Michelson-Interferometer von oben: Laser, Strahlteiler, fester und beweglicher Spiegel, Detektor,
 * daneben die Streifen (Ringe). N = Anzahl Streifen, die vorbeiziehen.
 */
export function interferometer(o: { N?: string; ds?: string } = {}): S {
  const s = bpBlatt(400, 'Michelson-Interferometer');
  const bx = 220, by = 190; // Strahlteiler
  // Strahlen
  strahl(s, [[110, by], [bx, by]], BP.STRAHL_GELB);
  strahl(s, [[bx, by], [bx, 62]], BP.STRAHL_GELB, 2.5);
  strahl(s, [[bx, by], [372, by]], BP.STRAHL_BLAU, 2.5);
  strahl(s, [[bx, by], [bx, 318]], BP.STRAHL_GELB, 2.5);
  // Laser (silbern, mit Rippen)
  metall(s, 28, by - 26, 72, 52, 'silber');
  for (let i = 0; i < 5; i++) s.append(e('line', { x1: 40, y1: by - 16 + i * 8, x2: 86, y2: by - 16 + i * 8, stroke: '#5b5e66', 'stroke-width': 3, 'stroke-linecap': 'round' }));
  metall(s, 100, by - 9, 12, 18, 'silber');
  glanz(s, 114, by, 12);
  // Strahlteiler: dunkle Scheibe mit schräger Glasplatte
  s.append(e('circle', { cx: bx, cy: by, r: 22, fill: '#111316' }));
  s.append(e('line', { x1: bx - 22, y1: by + 22, x2: bx + 22, y2: by - 22, stroke: '#cfd6e0', 'stroke-width': 4, opacity: 0.85 }));
  // Fester Spiegel oben, beweglicher Spiegel rechts (Messing mit Glas)
  metall(s, bx - 32, 36, 64, 18, 'messing');
  s.append(e('rect', { x: bx - 26, y: 54, width: 52, height: 6, fill: '#e6e9ee' }));
  s.append(e('rect', { x: 372, y: by - 26, width: 6, height: 52, fill: '#e6e9ee' }));
  metall(s, 378, by - 32, 18, 64, 'messing');
  metall(s, 396, by - 10, 22, 20, 'silber');
  // Detektor unten
  metall(s, bx - 13, 318, 26, 56, 'messing');
  glanz(s, bx, 318, 12);
  // Beschriftung
  titel(s, 64, by + 52, 'Laser', { 'font-size': 14 });
  titel(s, bx + 52, 30, 'fester Spiegel', { 'font-size': 13, 'text-anchor': 'start' });
  titel(s, 386, by + 56, 'beweglich', { 'font-size': 13 });
  titel(s, bx + 26, 352, 'Detektor', { 'font-size': 13, 'text-anchor': 'start' });
  titel(s, bx - 30, by - 30, 'Strahlteiler', { 'font-size': 13, 'text-anchor': 'end' });
  // Rechts: Verschiebung und Streifen
  hilfslinie(s, 470, 50, 470, 100);
  hilfslinie(s, 540, 50, 540, 100);
  mass(s, 470, 70, 540, 70, o.ds ?? 'Δs', { ty: 52, farbe: BP.L });
  ringe(s, 530, 260, 70);
  titel(s, 530, 370, o.N ?? 'N Streifen', { 'font-size': 16, roh: 1 });
  return s;
}

/** Endmass auf der Grundplatte, darüber eine Glasplatte. Drei Lichtfarben messen die Länge L. */
export function endmassLicht(o: { L?: string } = {}): S {
  const s = bpBlatt(340, 'Endmass mit drei Wellenlängen messen');
  const yB = 250, yO = 150; // Grundplatte oben, Endmass oben
  // Strahlen auf Endmass und auf Grundplatte (rot, grün, blau nebeneinander)
  const farben = [BP.STRAHL_ROT, BP.STRAHL_GRUEN, BP.STRAHL_BLAU];
  farben.forEach((f, i) => { strahl(s, [[240 + i * 6, 10], [240 + i * 6, yO]], f, 1.5); strahl(s, [[340 + i * 6, 10], [340 + i * 6, yB]], f, 1.5); });
  // Glasplatte, Endmass, Grundplatte
  s.append(e('rect', { x: 160, y: 108, width: 230, height: 12, fill: '#d9e6f5', opacity: 0.35 }));
  s.append(e('rect', { x: 180, y: yO, width: 130, height: yB - yO, fill: url(s, 'silberV') }));
  s.append(e('rect', { x: 120, y: yB, width: 270, height: 14, fill: '#9fb4cc', opacity: 0.55 }));
  glanz(s, 246, yO, 10, '#ffffff');
  glanz(s, 346, yB, 10, '#ffffff');
  // Wellen links: drei Farben über die Länge
  farben.forEach((f, i) => {
    const x = 92 + i * 20, n = [4, 5, 6][i];
    let d = `M${x},${yO}`;
    for (let k = 0; k < n * 2; k++) d += ` q ${k % 2 ? -8 : 8},${(yB - yO) / (n * 4)} 0,${(yB - yO) / (n * 2)}`;
    s.append(e('path', { d, fill: 'none', stroke: f, 'stroke-width': 2.5, filter: url(s, 'schein') }));
  });
  hilfslinie(s, 60, yO, 175, yO);
  hilfslinie(s, 60, yB, 118, yB);
  mass(s, 66, yO, 66, yB, '', { farbe: BP.TEXT });
  titel(s, 48, (yO + yB) / 2 + 6, o.L ?? 'L', { 'font-size': 20, roh: 1, 'font-style': 'italic' });
  // Rechts: Streifenbilder je Farbe, Endmass-Streifen versetzt
  farben.forEach((f, i) => {
    const cx = 440 + i * 70, cy = 200;
    for (let k = -3; k <= 3; k++) {
      const y = cy + k * 14, w = 54 * Math.sqrt(1 - (k / 4) ** 2);
      s.append(e('line', { x1: cx - w / 2, y1: y, x2: cx + w / 2, y2: y, stroke: f, 'stroke-width': 5, opacity: 0.85, filter: url(s, 'schein') }));
      const v = [5, 9, 3][i];
      s.append(e('line', { x1: cx - 8, y1: y + v, x2: cx + 8, y2: y + v, stroke: f, 'stroke-width': 5 }));
    }
  });
  titel(s, 510, 290, 'Versatz je Farbe', { 'font-size': 14 });
  return s;
}

/** Pneumatische Messung: Druckluft über Drossel, Manometer (U-Rohr), Messdorn in der Bohrung. */
export function luftmessung(o: { spalt?: string } = {}): S {
  const s = bpBlatt(400, 'Pneumatische Längenmessung');
  const leit = (d: string, w = 10) => {
    s.append(e('path', { d, fill: 'none', stroke: BP.WASSER, 'stroke-width': w + 6, opacity: 0.25, filter: url(s, 'weich') }));
    s.append(e('path', { d, fill: 'none', stroke: '#9cc4ea', 'stroke-width': w, opacity: 0.55, 'stroke-linejoin': 'round' }));
  };
  // Leitungen: von unten links hoch, oben nach rechts zum Messdorn; Abzweig zum U-Rohr
  leit('M80,390 L80,70 Q80,50 100,50 L390,50 Q410,50 410,70 L410,110');
  leit('M200,50 L200,180', 4);
  // Drossel (Verengung) und Durchflussanzeige
  s.append(e('path', { d: 'M74,170 L86,170 L82,190 L78,190 Z', fill: '#cfd6e0' }));
  titel(s, 96, 174, 'Drossel', { 'font-size': 18, 'text-anchor': 'start' });
  // U-Rohr-Manometer mit Wasserständen
  s.append(e('path', { d: 'M200,180 L200,290 Q200,320 225,320 Q250,320 250,290 L250,130', fill: 'none', stroke: '#cfe3f7', 'stroke-width': 12, opacity: 0.35 }));
  s.append(e('path', { d: 'M200,240 L200,290 Q200,320 225,320 Q250,320 250,290 L250,190', fill: 'none', stroke: '#8fd0ff', 'stroke-width': 8, filter: url(s, 'schein') }));
  hilfslinie(s, 150, 190, 238, 190);
  hilfslinie(s, 150, 240, 188, 240);
  mass(s, 156, 190, 156, 240, '', { farbe: BP.L });
  titel(s, 140, 222, 'Δh', { 'font-size': 18, 'text-anchor': 'end', fill: BP.L, roh: 1, 'font-style': 'italic' });
  titel(s, 225, 352, 'Manometer', { 'font-size': 18 });
  // Werkstück mit Bohrung (Schnitt) und Messdorn
  medium(s, 372, 110, 76, 230, 'luft');
  s.append(e('rect', { x: 372, y: 110, width: 76, height: 230, fill: '#3f74ad', opacity: 0.55 }));
  metall(s, 320, 110, 52, 250, 'metall');
  metall(s, 448, 110, 52, 250, 'metall');
  metall(s, 384, 100, 52, 220, 'silber');
  s.append(e('line', { x1: 410, y1: 100, x2: 410, y2: 230, stroke: '#1b1d22', 'stroke-width': 5 }));
  s.append(e('line', { x1: 384, y1: 230, x2: 436, y2: 230, stroke: '#1b1d22', 'stroke-width': 5 }));
  for (const [x, dx] of [[384, -1], [436, 1]] as const) for (const dy of [-30, 0, 30, 60]) s.append(e('circle', { cx: x + dx * 6, cy: 230 + dy, r: 2, fill: '#fff', opacity: 0.8 }));
  hilfslinie(s, 372, 360, 372, 384);
  hilfslinie(s, 448, 360, 448, 384);
  mass(s, 372, 378, 448, 378, '', { farbe: BP.L });
  titel(s, 460, 385, 'Bohrung d', { 'font-size': 18, 'text-anchor': 'start', fill: BP.L, roh: 1 });
  titel(s, 510, 140, o.spalt ?? 'Spalt s', { 'font-size': 18, 'text-anchor': 'start', roh: 1 });
  s.append(e('line', { x1: 506, y1: 146, x2: 440, y2: 200, stroke: BP.TEXT, 'stroke-width': 1 }));
  titel(s, 96, 384, 'Druckluft', { 'font-size': 18, 'text-anchor': 'start' });
  titel(s, 512, 260, 'Messdorn', { 'font-size': 18, 'text-anchor': 'start' });
  s.append(e('line', { x1: 507, y1: 254, x2: 438, y2: 260, stroke: BP.TEXT, 'stroke-width': 1 }));
  return s;
}

/** Ablesung der Bügelmessschraube 0–25 mm: Hülse (ganze und halbe mm) und Trommel (50 Teile = 0,01 mm). */
export function ablesen(wert: number) {
  const halbe = Math.floor(wert * 2 + 1e-9) / 2;
  const trommel = Math.round((wert - halbe) * 100);
  return { huelse: halbe, trommel, wert: halbe + trommel / 100 };
}

/**
 * Bügelmessschraube 0–15 mm im Blueprint-Stil. Steigung 0,5 mm, Trommel mit 50 Teilen.
 * wert: Messwert in mm (zwei Stellen), zeigeWert: Wert als Text darunter.
 */
export function messschraube(o: { wert?: number; zeigeWert?: boolean; kraft?: boolean } = {}): S {
  const w = Math.min(15, Math.max(0, o.wert ?? 7.38));
  const { huelse, trommel } = ablesen(w);
  const s = bpBlatt(330, `Bügelmessschraube, Anzeige ${o.zeigeWert ? w.toFixed(2).replace('.', ',') + ' mm' : 'ablesen'}`);
  const k = 10; // px pro mm
  const y = 140, x0 = 150, xH = 312; // Achse, Messfläche Amboss, Nullstrich Hülse
  // Bügel (U-Form) in Gussgrau
  const buegel = `M86,${y - 28} L136,${y - 28} L136,${y + 40} A80,80 0 0 0 296,${y + 40} L296,${y - 32} L346,${y - 32} L346,${y + 40} A130,130 0 0 1 86,${y + 40} Z`;
  s.append(e('path', { d: buegel, fill: url(s, 'gussV') }));
  if (o.kraft) {
    // zu viel Messkraft: Bügel federt auf (stark übertrieben, gestrichelt)
    s.append(e('path', { d: buegel, fill: 'none', stroke: '#fff', 'stroke-width': 1.2, 'stroke-dasharray': '5 4', transform: `rotate(-4 216 ${y + 170})` }));
  }
  // Amboss und Spindel
  metall(s, 136, y - 18, x0 - 136, 36, 'silber', { rx: 2 });
  const xSp = x0 + w * k; // Spindel-Messfläche
  metall(s, xSp, y - 18, 296 - xSp, 36, 'silber', { rx: 2 });
  // Skalenhülse mit Strichen: oben ganze mm, unten halbe mm
  // Trommelkante: Bis hier ist die Hülse sichtbar, der Rest liegt unter der Trommel
  const xK = xH + 40 + huelse * k + (trommel / 50) * (k / 2);
  metall(s, 346, y - 22, xK - 346 + 4, 44, 'silber', { rx: 2 });
  s.append(e('line', { x1: xH - 4, y1: y, x2: xK, y2: y, stroke: '#16181c', 'stroke-width': 1.5 }));
  for (let m = 0; m <= 15; m++) {
    const x = xH + 40 + m * k; // Hülse beginnt rechts vom Bügel
    if (x > xK - 1) break;
    s.append(e('line', { x1: x, y1: y, x2: x, y2: y - (m % 5 ? 9 : 13), stroke: '#16181c', 'stroke-width': 1.4 }));
    // Zahl ganz auf der Hülse: nicht auf dem Bügel und nicht unter der Trommel
    if (m % 5 === 0) titel(s, Math.max(353, Math.min(x, xK - (m > 9 ? 11 : 5))), y - 16, String(m), { fill: '#16181c', 'font-size': 17.6 });
    if (m < 15 && x + k / 2 < xK - 1) s.append(e('line', { x1: x + k / 2, y1: y, x2: x + k / 2, y2: y + 8, stroke: '#16181c', 'stroke-width': 1.2 }));
  }
  // Trommel: Kante steht bei Hülsenwert plus Bruchteil einer Umdrehung (1 Umdrehung = 0,5 mm)
  s.append(e('path', { d: `M${xK},${y - 22} L${xK + 14},${y - 34} L${xK + 14},${y + 34} L${xK},${y + 22} Z`, fill: url(s, 'silberH') }));
  metall(s, xK + 14, y - 34, 70, 68, 'silber', { rx: 3 });
  metall(s, xK + 84, y - 30, 36, 60, 'messing', { rx: 3 });
  for (let i = 0; i < 10; i++) s.append(e('line', { x1: xK + 88 + i * 3.2, y1: y - 26, x2: xK + 88 + i * 3.2, y2: y + 26, stroke: '#6b5120', 'stroke-width': 1 }));
  for (let d = -4; d <= 4; d++) {
    const v = (trommel + d + 50) % 50, yy = y + d * 7;
    s.append(e('line', { x1: xK, y1: yy, x2: xK + 14 - Math.abs(d), y2: yy - d * 0.6, stroke: '#16181c', 'stroke-width': 1.2 }));
    if (v % 5 === 0) titel(s, xK + 24, yy + 6, String(v), { fill: '#16181c', 'font-size': 17.5 });
  }
  // Messobjekt: Spalt zwischen Amboss und Spindel, Wert
  if (w > 0.5) mass(s, x0, y - 40, xSp, y - 40, '', { farbe: BP.L });
  if (o.kraft) {
    // Drehung an der Ratsche (orange) und Kraft auf den Bügel (magenta)
    const xr = xK + 102;
    s.append(e('path', { d: `M${xr - 18},${y + 46} A20,48 0 0 0 ${xr - 18},${y - 46}`, fill: 'none', stroke: BP.V, 'stroke-width': 4, 'marker-end': 'none' }));
    s.append(e('path', { d: `M${xr - 26},${y - 40} L${xr - 18},${y - 52} L${xr - 8},${y - 42} Z`, fill: BP.V }));
    s.append(e('line', { x1: 250, y1: y - 60, x2: 160, y2: y - 60, stroke: BP.F, 'stroke-width': 4 }));
    s.append(e('path', { d: `M150,${y - 60} L164,${y - 68} L164,${y - 52} Z`, fill: BP.F }));
    titel(s, 410, 36, 'Ratsche begrenzt die Messkraft', { 'font-size': 18 });
    titel(s, 410, 62, 'zu viel Kraft: Bügel federt auf', { 'font-size': 18, fill: BP.TEXT2 });
  } else if (o.zeigeWert) titel(s, 470, 290, `Anzeige ${w.toFixed(2).replace('.', ',')} mm`, { 'font-size': 19, roh: 1 });
  else {
    titel(s, 470, 270, 'Wie gross ist', { 'font-size': 19 });
    titel(s, 470, 296, 'der Messwert?', { 'font-size': 19 });
  }
  return s;
}


/** Kleines Zahnrad (Messing) mit z Zähnen. */
function ritzel(s: S, cx: number, cy: number, r: number, z = 10) {
  let d = '';
  for (let i = 0; i < z; i++) {
    const a = (i / z) * 2 * Math.PI, b = ((i + 0.5) / z) * 2 * Math.PI, h = r * 0.28;
    const p = (w: number, rr: number) => `${(cx + rr * Math.cos(w)).toFixed(1)},${(cy + rr * Math.sin(w)).toFixed(1)}`;
    d += `${i ? 'L' : 'M'}${p(a - 0.12, r)} L${p(a - 0.05, r + h)} L${p(a + 0.12, r + h)} L${p(a + 0.19, r)} L${p(b + 0.12, r)} `;
  }
  s.append(e('path', { d: d + 'Z', fill: url(s, 'messingV') }));
  s.append(e('circle', { cx, cy, r: r * 0.35, fill: '#6b5120' }));
  s.append(e('circle', { cx, cy, r: r * 0.18, fill: url(s, 'silberH') }));
}

/** Zifferblatt einer Messuhr: 100 Teile = 1 mm, Zeiger aus der Abweichung in mm. */
function zifferblatt(s: S, cx: number, cy: number, r: number, abw: number) {
  s.append(e('circle', { cx, cy, r: r + 8, fill: url(s, 'silberH') }));
  s.append(e('circle', { cx, cy, r, fill: '#f2f3f5' }));
  for (let i = 0; i < 100; i++) {
    const a = (i / 100) * 2 * Math.PI - Math.PI / 2, l = i % 10 ? (i % 5 ? 5 : 8) : 12;
    s.append(e('line', { x1: cx + r * Math.cos(a), y1: cy + r * Math.sin(a), x2: cx + (r - l) * Math.cos(a), y2: cy + (r - l) * Math.sin(a), stroke: '#16181c', 'stroke-width': i % 10 ? 0.8 : 1.6 }));
    if (i % 10 === 0) titel(s, cx + (r - 26) * Math.cos(a), cy + (r - 26) * Math.sin(a) + 6.5, String(i), { fill: '#16181c', 'font-size': 19.5, roh: 1 });
  }
  const a = (abw / 0.01 / 100) * 2 * Math.PI - Math.PI / 2;
  s.append(e('line', { x1: cx, y1: cy, x2: cx + (r - 10) * Math.cos(a), y2: cy + (r - 10) * Math.sin(a), stroke: '#16181c', 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
  s.append(e('circle', { cx, cy, r: 5, fill: url(s, 'silberH') }));
}

/**
 * Unterschiedsmessung (FK S. 31) mit der Messuhr: zuerst auf einem Endmass-Stapel auf 0 stellen, dann das Werkstück messen.
 * Rechts das Innere: Zahnstange am Messbolzen dreht ein Ritzel.
 */
export function messuhrVergleich(o: { stapel?: number[]; abw?: number; frage?: boolean } = {}): S {
  const st = o.stapel ?? [40, 1.5], abw = o.abw ?? 0.03;
  const soll = st.reduce((a, b) => a + b, 0);
  const s = bpBlatt(380, 'Unterschiedsmessung mit Messuhr und Endmassen');
  const yP = 320, yO = 236; // Platte oben, Oberkante Stapel
  metall(s, 30, yP, 580, 30, 'platte');
  // Stativ
  metall(s, 44, yP - 14, 56, 14, 'silber');
  metall(s, 64, 110, 16, yP - 124, 'silber');
  metall(s, 60, 192, 24, 22, 'silber');
  metall(s, 84, 198, 236, 10, 'silber');
  // Messuhr mit Bolzen
  const cx = 330, cy = 100;
  metall(s, cx - 7, 170, 14, 60, 'silber');
  metall(s, cx - 13, 192, 26, 22, 'silber');
  s.append(e('circle', { cx, cy: yO - abw * 300 - 6, r: 6, fill: url(s, 'silberH') }));
  zifferblatt(s, cx, cy, 72, abw);
  // Endmass-Stapel (nicht massstäblich): höchstens 3 Blöcke
  const hs = st.map((v) => (v >= 10 ? 52 : 32));
  const tot = hs.reduce((a, b) => a + b, 0);
  let yy = yP;
  st.forEach((v, i) => {
    yy -= hs[i] * ((yP - yO) / tot);
    const hh = hs[i] * ((yP - yO) / tot);
    metall(s, 150, yy, 80, hh - 2, 'silber', { rx: 1 });
    titel(s, 190, yy + hh / 2 + 6, String(v).replace('.', ','), { fill: '#16181c', 'font-size': 19.5, roh: 1 });
  });
  // Werkstück (Zylinder), Oberkante übertrieben höher
  const yW = yO - abw * 300; // Unterschied stark übertrieben, mit Vorzeichen
  s.append(e('rect', { x: 286, y: yW, width: 88, height: yP - yW, fill: url(s, 'metallV') }));
  hilfslinie(s, 140, yO, 280, yO);
  hilfslinie(s, 374, yW, 420, yW);
  hilfslinie(s, 374, yO, 420, yO);
  mass(s, 138, yO, 138, yP, '', { farbe: BP.L });
  titel(s, 190, yO - 12, `${String(soll).replace('.', ',')} mm`, { 'font-size': 19.5, roh: 1, fill: BP.L });
  titel(s, 426, yW + 10, o.frage ? '?' : `${abw > 0 ? '+' : '−'}${Math.abs(abw).toFixed(2).replace('.', ',')} mm`, { 'text-anchor': 'start', 'font-size': 18, roh: 1 });
  // Lupe links oben: Ausschnitt um die 0, damit kleine Werte ablesbar sind
  if (Math.abs(abw) <= 0.1) {
    const lx = 30, ly = 40, lw = 180, mx = lx + lw / 2, k = lw / 22;
    s.append(e('rect', { x: lx - 16, y: ly - 26, width: lw + 32, height: 84, rx: 10, fill: '#f2f3f5', stroke: '#c9ced6', 'stroke-width': 2 }));
    for (let i = -10; i <= 10; i++) {
      const x = mx + i * k, lang = i % 5 === 0;
      s.append(e('line', { x1: x, y1: ly - 18, x2: x, y2: ly - 18 + (lang ? 16 : 9), stroke: '#16181c', 'stroke-width': lang ? 1.8 : 1 }));
      if (lang) titel(s, x, ly + 15, i === 0 ? '0' : `${i > 0 ? '+' : '−'}${Math.abs(i)}`, { fill: '#16181c', 'font-size': 19.5, roh: 1 });
    }
    const xz = mx + Math.max(-10.5, Math.min(10.5, abw * 100)) * k;
    s.append(e('path', { d: `M${xz},${ly - 20} L${xz - 6},${ly + 4} L${xz + 6},${ly + 4} Z`, fill: '#c2185b' }));
    titel(s, mx, ly + 38, '1 Strich = 0,01 mm', { fill: '#16181c', 'font-size': 19.5, roh: 1 });
  }
  // Rechts: Zahnstange und Ritzel
  metall(s, 440, 40, 18, 140, 'silber');
  for (let i = 0; i < 9; i++) s.append(e('path', { d: `M458,${52 + i * 14} L468,${57 + i * 14} L468,${61 + i * 14} L458,${66 + i * 14} Z`, fill: url(s, 'silberV') }));
  ritzel(s, 496, 110, 22, 10);
  titel(s, 476, 160, 'Zahnstange', { 'font-size': 19.5, 'text-anchor': 'start' });
  titel(s, 476, 180, '+ Ritzel', { 'font-size': 19.5, 'text-anchor': 'start' });
  return s;
}

/**
 * Schaltender Taster (KMG) von der Seite: Feder drückt den Tasteinsatz auf drei Auflagen.
 * Links in Ruhe (alle Kontakte zu), rechts angetastet (Taststift kippt, ein Kontakt öffnet → Signal).
 */
export function schaltTaster(): S {
  const s = bpBlatt(380, 'Schaltender Taster in Ruhe und angetastet');
  const teil = (x0: number, kipp: boolean) => {
    const cx = x0 + 140;
    // Gehäusedeckel und Feder
    metall(s, cx - 40, 30, 80, 12, 'silber', { rx: 3 });
    metall(s, cx - 12, 16, 24, 16, 'silber', { rx: 2 });
    for (let i = 0; i < 7; i++) s.append(e('ellipse', { cx, cy: 52 + i * 11, rx: 18, ry: 4, fill: 'none', stroke: '#d8a8c8', 'stroke-width': 4 }));
    // Auflagen links und rechts (je zwei Kugeln auf Sockel)
    for (const sx of [-1, 1]) {
      metall(s, cx + sx * 95 - 22, 158, 44, 8, 'silber', { rx: 2 });
      for (const dx of [-9, 9]) s.append(e('circle', { cx: cx + sx * 95 + dx, cy: 150, r: 8, fill: url(s, 'oring') }));
    }
    // Tasteinsatz: Arm + Nabe + Stift + Rubinkugel, beim Kippen um rechte Auflage gedreht
    const g = e('g', kipp ? { transform: `rotate(7 ${cx + 95} 140)` } : {});
    g.append(e('rect', { x: cx - 105, y: 132, width: 210, height: 12, rx: 6, fill: url(s, 'silberH') }));
    g.append(e('rect', { x: cx - 18, y: 124, width: 36, height: 26, rx: 4, fill: url(s, 'metallV') }));
    g.append(e('rect', { x: cx - 3, y: 150, width: 6, height: 160, fill: url(s, 'messingV') }));
    g.append(e('circle', { cx, cy: 318, r: 11, fill: '#c41f2c' }));
    g.append(e('circle', { cx: cx - 3, cy: 314, r: 3, fill: '#fff', opacity: 0.8 }));
    s.append(g);
    if (kipp) {
      // Kontakt links offen: Signal
      glanz(s, cx - 95, 140, 14, BP.STRAHL_GELB);
      titel(s, cx - 95, 194, 'Kontakt', { 'font-size': 18 });
      titel(s, cx - 95, 216, 'offen', { 'font-size': 18 });
      // Antastkraft
      s.append(e('line', { x1: cx + 50, y1: 305, x2: cx + 6, y2: 305, stroke: BP.F, 'stroke-width': 4 }));
      s.append(e('path', { d: `M${cx - 6},305 L${cx + 8},297 L${cx + 8},313 Z`, fill: BP.F }));
      titel(s, cx, 370, 'angetastet: Signal', { 'font-size': 18 });
    } else titel(s, cx, 370, 'in Ruhe: Kontakte zu', { 'font-size': 18 });
  };
  teil(10, false);
  teil(330, true);
  s.append(e('line', { x1: 320, y1: 30, x2: 320, y2: 350, stroke: BP.RAHMEN, 'stroke-width': 1, opacity: 0.5 }));
  return s;
}
