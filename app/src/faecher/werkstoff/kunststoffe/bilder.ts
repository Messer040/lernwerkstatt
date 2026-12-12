// Eigene Bilder zum Kapitel «Kunststoffe und Verbundwerkstoffe» (keine Buchbilder).
// Molekülstruktur (fadenförmig, teilkristallin, eng/weit vernetzt), Temperaturverhalten, Kurzzeichen farbig zerlegt
// (Baustein «zerlegt» aus dem Kapitel Stahlbezeichnungen), Bauteile mit Werkstoffschild, Faseranordnung,
// Schichtaufbau eines Laminats, Balken GFK/CFK/Stahl/Al, Zugprobe, Tabellenausschnitt, Bimetall, Schwebeprobe, Ablauf.
import { blatt, C, el, kraft, line, LB, massH, massV, txt, zahnrad } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { FB, zerlegt, type Seg } from '../bezeichnung/bilder';
import { FORM, KENN, MATERIAL, VERBUND, liesGefuellt, type Gruppe, type VKey } from './daten';

/** Fester Zufall (gleiches Bild bei jedem Aufruf). */
function zufall(seed: number) {
  let x = seed;
  return () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; };
}

// ---------------------------------------------------------------- Molekülstruktur
export type Struktur = 'amorph' | 'teilkrist' | 'duro' | 'elast';
export const STRUKTUR_NAME: Record<Struktur, string> = {
  amorph: 'Thermoplast, amorph', teilkrist: 'Thermoplast, teilkristallin', duro: 'Duroplast', elast: 'Elastomer',
};
export const STRUKTUR_GRUPPE: Record<Struktur, Gruppe> = { amorph: 'T', teilkrist: 'T', duro: 'D', elast: 'E' };
const STRUKTUR_LEG: Record<Struktur, string> = {
  amorph: 'Fadenmoleküle verschlungen, ohne Vernetzung',
  teilkrist: 'Fadenmoleküle, teils parallel geordnet (Lamellen)',
  duro: 'Moleküle an vielen Stellen eng vernetzt',
  elast: 'Moleküle verknäult, an wenigen Stellen vernetzt',
};

/** Ausschnitt mit Makromolekülen. frage: Name und Legende als «?». */
export function molekuele(art: Struktur, o: { frage?: boolean } = {}) {
  const H = 330;
  const s = blatt(H, 'Molekülstruktur eines Kunststoffs');
  const x0 = 30, y0 = 20, w = 580, h = 220;
  s.append(el('rect', { x: x0, y: y0, width: w, height: h, rx: 10, fill: '#f4eef9', stroke: C.R, 'stroke-width': LB.breit }));
  const r = zufall(art === 'amorph' ? 7 : art === 'teilkrist' ? 11 : art === 'duro' ? 13 : 17);
  const n = 7;
  const ketten: [number, number][][] = [];
  for (let i = 0; i < n; i++) {
    const pts: [number, number][] = [];
    const yb = y0 + 22 + i * ((h - 44) / (n - 1));
    const amp = art === 'duro' ? 6 : 14, ph = r() * 6, f = 0.025 + r() * 0.02;
    for (let x = x0 + 12; x <= x0 + w - 12; x += 8) {
      let y = yb + amp * Math.sin(f * x + ph) + (art === 'amorph' ? 10 * Math.sin(0.06 * x + i) : 0);
      // teilkristallin: in der Mitte gerade Lamellen
      if (art === 'teilkrist' && x > x0 + 210 && x < x0 + 390) y = yb + 2 * Math.sin(i);
      pts.push([x, Math.max(y0 + 8, Math.min(y0 + h - 8, y))]);
    }
    ketten.push(pts);
    s.append(el('polyline', { points: pts.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' '), fill: 'none', stroke: '#3b2a55', 'stroke-width': 2.6, 'stroke-linejoin': 'round' }));
  }
  // Vernetzungsstellen (grüne Punkte mit Brücke zur Nachbarkette)
  const schritt = art === 'duro' ? 6 : art === 'elast' ? 22 : 0;
  if (schritt) {
    for (let i = 0; i < n - 1; i++) {
      for (let j = 3 + ((i * 5) % schritt); j < ketten[i].length - 2; j += schritt) {
        const [ax, ay] = ketten[i][j], [, by] = ketten[i + 1][j];
        line(s, ax, ay, ax, by, { stroke: C.M, 'stroke-width': 2.4 });
        s.append(el('circle', { cx: ax, cy: ay, r: 4.5, fill: C.M }));
        s.append(el('circle', { cx: ax, cy: by, r: 4.5, fill: C.M }));
      }
    }
  }
  if (art === 'teilkrist') {
    s.append(el('rect', { x: x0 + 205, y: y0 + 6, width: 190, height: h - 12, rx: 6, fill: 'none', stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '7 5' }));
  }
  txt(s, 30, 278, `Gruppe: ${o.frage ? '?' : STRUKTUR_NAME[art]}`, { 'font-size': 23, 'font-weight': 700, fill: o.frage ? C.F : C.INK });
  txt(s, 30, 312, o.frage ? (schritt ? 'grüne Punkte: Vernetzungsstellen' : art === 'teilkrist' ? 'blau gestrichelt: geordneter Bereich' : 'violett: Makromoleküle (Fadenmoleküle)') : STRUKTUR_LEG[art], { 'font-size': 19, fill: C.GRAU });
  return s;
}

// ---------------------------------------------------------------- Temperaturverhalten
/** Zugfestigkeit über der Temperatur (schematisch nach dem Prinzip TB S. 192, eigene Kurven). */
export function waerme(g: Gruppe, o: { frage?: boolean } = {}) {
  const s = blatt(340, 'Verhalten bei Erwärmung');
  const X0 = 90, X1 = 590, Y0 = 250, Y1 = 40;
  // Zonen
  const zonen: [number, number, string, string][] = g === 'T'
    ? [[X0, 250, 'hart', '#fde8d4'], [250, 400, 'weich, plastisch', '#fdf3c4'], [400, 530, 'flüssig', '#fff9e3'], [530, X1, '', '#f5d6d6']]
    : g === 'D'
      ? [[X0, 500, 'hart', '#fde8d4'], [500, X1, '', '#f5d6d6']]
      : [[X0, 215, 'spröd-hart', '#fde8d4'], [215, 510, 'gummielastisch', '#e6f2dc'], [510, X1, '', '#f5d6d6']];
  zonen.forEach(([a, b, t, f]) => {
    s.append(el('rect', { x: a, y: Y1, width: b - a, height: Y0 - Y1, fill: f }));
    if (t) txt(s, (a + b) / 2, Y1 + 26, t, { 'font-size': 19, 'text-anchor': 'middle', fill: C.INK, 'font-weight': 600 });
  });
  const xz = zonen[zonen.length - 1][0];
  txt(s, (xz + X1) / 2 + 6, Y1 + 30, 'zer-', { 'font-size': 18, 'text-anchor': 'middle', fill: '#9b1c1c', 'font-weight': 600 });
  txt(s, (xz + X1) / 2 + 6, Y1 + 52, 'setzt', { 'font-size': 18, 'text-anchor': 'middle', fill: '#9b1c1c', 'font-weight': 600 });
  line(s, X0, Y0, X1 + 10, Y0, { stroke: C.INK, 'stroke-width': 2 });
  line(s, X0, Y0, X0, Y1 - 10, { stroke: C.INK, 'stroke-width': 2 });
  txt(s, X1, Y0 + 30, 'Temperatur →', { 'font-size': 19, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, X0 - 8, Y1 + 8, 'R_m', { 'font-size': 20, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, g === 'E' ? 215 : X0 + 14, Y0 + 30, '20 °C', { 'font-size': 18, 'text-anchor': g === 'E' ? 'middle' : 'start', fill: C.GRAU });
  const pts: [number, number][] = g === 'T'
    ? [[X0, 90], [180, 100], [240, 120], [280, 190], [330, 225], [400, 240], [530, 245]]
    : g === 'D'
      ? [[X0, 85], [200, 92], [350, 98], [470, 110], [500, 120]]
      : [[X0, 80], [180, 95], [215, 200], [245, 215], [400, 210], [510, 205]];
  s.append(el('polyline', { points: pts.map(([a, b]) => `${a},${b}`).join(' '), fill: 'none', stroke: C.V, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
  txt(s, 30, 322, `Gruppe: ${o.frage ? '?' : `${GRUPPE_NAME[g]}`}`, { 'font-size': 23, 'font-weight': 700, fill: o.frage ? C.F : C.INK });
  return s;
}
const GRUPPE_NAME: Record<Gruppe, string> = { T: 'Thermoplast', D: 'Duroplast', E: 'Elastomer' };

// ---------------------------------------------------------------- Kurzzeichen zerlegt
/** Kurzzeichen mit Kennbuchstaben (PVC-U, PE-HD) oder mit Füllstoff (PA 66-GF30). */
export function kurzSegs(k: string, namen: Record<string, string> = {}): Seg[] {
  const g = k.match(/[- ][A-Z]{2}\s?\d+$/) ? liesGefuellt(k) : null;
  if (g) {
    return [
      { t: g.basis, farbe: FB.kenn, label: `Basis-Polymer: ${namen[g.basis] ?? g.basis}` },
      { t: '-', farbe: FB.grau },
      { t: g.mat, farbe: FB.elem, label: `Material: ${MATERIAL[g.mat]}` },
      { t: g.form, farbe: FB.gehalt, label: `Form: ${FORM[g.form]}` },
      { t: String(g.anteil), farbe: FB.zahl, label: `Massenanteil ${g.anteil} %` },
    ];
  }
  const [basis, zus] = k.split('-');
  const s: Seg[] = [{ t: basis, farbe: FB.kenn, label: `Basis-Polymer: ${namen[basis] ?? basis}` }];
  if (zus) {
    s.push({ t: '-', farbe: FB.grau });
    for (const ch of zus) s.push({ t: ch, farbe: FB.zusatz, label: `Kennbuchstabe: ${KENN[ch]}` });
  }
  return s;
}
export function kurz(k: string, namen: Record<string, string>, f: { frage?: number | number[]; unten?: string } = {}) {
  return zerlegt('Kunststoff-Kurzzeichen', kurzSegs(k, namen), f);
}

// ---------------------------------------------------------------- Bauteile mit Werkstoffschild
export type Teil = 'zahnrad' | 'rohr' | 'tank' | 'brille' | 'leuchte' | 'gleitband' | 'oring' | 'reifen' | 'schlauch' | 'griff' | 'haube' | 'rotor' | 'platte' | 'kuehlschlauch' | 'wdr' | 'gehaeuse' | 'helm' | 'kabel';
export const TEIL: Record<Teil, string> = {
  zahnrad: 'Kleines Zahnrad, leise und ohne Öl', rohr: 'Abwasserrohr', tank: 'Kraftstofftank', brille: 'Schutzbrille', leuchte: 'Rückleuchte (Glas)',
  gleitband: 'Gleitbahn einer Führung, ohne Schmierung', oring: 'O-Ring in Hydrauliköl', reifen: 'Pkw-Reifen', schlauch: 'Gartenschlauch, weich',
  griff: 'Pfannengriff, wird heiss', haube: 'Lkw-Motorhaube', rotor: 'Rotorblatt einer Windkraftanlage', platte: 'Wendeschneidplatte, sehr hart',
  kuehlschlauch: 'Kühlwasserschlauch, Motor', wdr: 'Wellendichtring bei 180 °C', gehaeuse: 'Gerätegehäuse, schlagfest', helm: 'Motorradhelm', kabel: 'Kabelisolierung',
};
const KS = (fill: string) => ({ fill, stroke: '#3f4650', 'stroke-width': LB.breit });

export function teil(art: Teil, o: { werkstoff?: string } = {}) {
  const yS = 250;
  const s = blatt(yS + 68, TEIL[art]);
  const P = (d: string, a: Record<string, string | number>) => s.append(el('path', { d, ...a }));
  const Ci = (cx: number, cy: number, r: number, a: Record<string, string | number>) => s.append(el('circle', { cx, cy, r, ...a }));
  const R = (x: number, y: number, w: number, h: number, a: Record<string, string | number>) => s.append(el('rect', { x, y, width: w, height: h, ...a }));
  const notiz = (x: number, y: number, t: string) => txt(s, x, y, t, { 'font-size': 19, fill: C.GRAU });
  switch (art) {
    case 'zahnrad':
      zahnrad(s, 190, 125, 90, 28, { fill: '#f1ede2', h: 12, nabe: false });
      Ci(190, 125, 22, KS('#fff'));
      zahnrad(s, 330, 92, 46, 14, { h: 10 });
      notiz(400, 170, 'gleitet, leise,');
      notiz(400, 196, 'ohne Schmierung');
      break;
    case 'rohr':
      R(80, 90, 380, 70, KS('#9aa4ad'));
      s.append(el('ellipse', { cx: 460, cy: 125, rx: 16, ry: 35, fill: '#c9cfd5', stroke: '#3f4650', 'stroke-width': LB.breit }));
      s.append(el('ellipse', { cx: 460, cy: 125, rx: 11, ry: 27, fill: '#fff', stroke: '#3f4650' }));
      notiz(80, 205, 'hart, chemikalienbeständig, billig');
      break;
    case 'tank':
      P('M110,70 h300 c30,0 40,20 40,50 v60 c0,20 -10,30 -30,30 h-300 c-20,0 -30,-10 -30,-30 v-60 c0,-30 10,-50 20,-50 z', KS('#f3f3ec'));
      R(390, 40, 36, 30, KS('#d8d8cf'));
      notiz(470, 120, 'Benzin,');
      notiz(470, 146, 'Frost, Schlag');
      break;
    case 'brille':
      P('M90,90 c40,-20 120,-20 160,0 c30,10 50,10 80,0 c40,-20 120,-20 160,0 l-10,70 c-30,30 -120,30 -140,-5 c-10,-10 -40,-10 -50,0 c-20,35 -110,35 -140,5 z', { fill: '#dff1fb', 'fill-opacity': 0.8, stroke: '#3f4650', 'stroke-width': LB.breit });
      notiz(150, 210, 'glasklar, darf nicht splittern');
      break;
    case 'leuchte':
      P('M120,60 h300 c30,0 40,30 40,60 v40 c0,30 -10,50 -40,50 h-300 z', { fill: '#e0453f', 'fill-opacity': 0.85, stroke: '#3f4650', 'stroke-width': LB.breit });
      for (let i = 0; i < 6; i++) line(s, 140 + i * 50, 70, 140 + i * 50, 200, { stroke: '#fff', 'stroke-opacity': 0.5 });
      notiz(480, 120, 'glasklar,');
      notiz(480, 146, 'kratzfest');
      break;
    case 'gleitband':
      R(70, 150, 500, 40, { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit });
      R(70, 138, 500, 12, KS('#f4f4f4'));
      R(200, 80, 180, 58, { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit });
      P('M400,110 h80 m-12,-9 l12,9 l-12,9', { fill: 'none', stroke: C.V, 'stroke-width': 3 });
      notiz(70, 225, 'weiss: Gleitschicht, sehr reibungsarm');
      break;
    case 'oring':
      Ci(190, 125, 90, { fill: 'none', stroke: '#2b2b2b', 'stroke-width': 22 });
      R(330, 90, 230, 70, { fill: '#e7c85a', 'fill-opacity': 0.6, stroke: '#3f4650' });
      notiz(345, 132, 'Hydrauliköl, 80 °C');
      break;
    case 'reifen':
      Ci(200, 125, 105, { fill: '#2b2b2b' });
      Ci(200, 125, 62, { fill: '#c9cfd5', stroke: '#3f4650', 'stroke-width': LB.breit });
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; line(s, 200 + 92 * Math.cos(a), 125 + 92 * Math.sin(a), 200 + 105 * Math.cos(a), 125 + 105 * Math.sin(a), { stroke: '#666', 'stroke-width': 3 }); }
      notiz(340, 110, 'abriebfest,');
      notiz(340, 136, 'elastisch');
      break;
    case 'schlauch':
      P('M70,170 c80,-120 200,-120 260,-40 s160,60 230,-40', { fill: 'none', stroke: '#2f9b4a', 'stroke-width': 26, 'stroke-linecap': 'round' });
      notiz(150, 220, 'weich, biegsam, billig');
      break;
    case 'griff':
      Ci(170, 125, 90, { fill: '#555b62', stroke: '#2b2b2b', 'stroke-width': 3 });
      R(260, 108, 70, 34, { fill: '#b6bcc3', stroke: '#2b2b2b', 'stroke-width': 2 });
      P('M330,100 h220 c15,0 20,10 20,25 c0,15 -5,25 -20,25 h-220 z', KS('#3a2c22'));
      notiz(270, 236, 'wird heiss, muss formstabil sein');
      break;
    case 'haube':
      P('M60,190 c40,-110 140,-140 300,-140 c120,0 200,40 220,140 z', KS('#f2f2f2'));
      notiz(230, 220, 'gross, leicht, Serie');
      break;
    case 'rotor':
      P('M60,140 c120,-50 380,-60 520,-20 c-140,25 -400,40 -520,20 z', KS('#eef1f5'));
      Ci(60, 140, 22, KS('#c9cfd5'));
      notiz(200, 210, 'sehr lang, leicht, sehr steif');
      break;
    case 'platte':
      P('M150,70 h160 l40,50 l-40,50 h-160 l-40,-50 z', { fill: '#f7f7f2', stroke: '#3f4650', 'stroke-width': LB.breit });
      Ci(230, 120, 18, { fill: '#fff', stroke: '#3f4650', 'stroke-width': LB.breit });
      notiz(390, 110, 'sehr hart,');
      notiz(390, 136, 'bis 1000 °C');
      break;
    case 'kuehlschlauch':
      P('M80,170 c60,-90 160,-90 220,-10 c40,50 120,40 190,-40', { fill: 'none', stroke: '#2b2b2b', 'stroke-width': 30, 'stroke-linecap': 'round' });
      notiz(150, 225, 'Wasser, Wetter, −40 … 120 °C');
      break;
    case 'wdr':
      Ci(190, 125, 95, { fill: '#5a2f2f' });
      Ci(190, 125, 70, { fill: '#fff', stroke: '#3f4650', 'stroke-width': LB.breit });
      Ci(190, 125, 50, { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit });
      notiz(330, 110, 'Getriebeöl,');
      notiz(330, 136, 'sehr heiss');
      break;
    case 'gehaeuse':
      R(120, 60, 320, 150, { ...KS('#e6e3dc'), rx: 18 });
      R(150, 90, 160, 80, { fill: '#2c3440', rx: 6 });
      for (let i = 0; i < 3; i++) Ci(370, 100 + i * 36, 12, KS('#c9cfd5'));
      notiz(460, 110, 'schlagzäh,');
      notiz(460, 136, 'billig in Serie');
      break;
    case 'helm':
      P('M110,200 c0,-110 60,-160 170,-160 c110,0 180,60 180,160 z', KS('#e9eef3'));
      P('M300,120 h150 c5,30 5,50 0,80 h-150 z', { fill: '#7fb9e6', 'fill-opacity': 0.6, stroke: '#3f4650', 'stroke-width': LB.breit });
      notiz(480, 90, 'unzerbrechlich,');
      notiz(480, 116, 'durchsichtig');
      break;
    case 'kabel':
      R(80, 95, 360, 60, { fill: '#3d7bd1', stroke: C.INK, 'stroke-width': LB.breit });
      for (let i = 0; i < 5; i++) line(s, 440, 110 + i * 8, 540, 108 + i * 9, { stroke: '#b86a35', 'stroke-width': 5, 'stroke-linecap': 'round' });
      notiz(80, 205, 'weich, biegsam, isoliert');
      break;
  }
  const w = o.werkstoff ?? '?';
  s.append(el('rect', { x: 60, y: yS, width: 520, height: 54, rx: 4, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
  txt(s, 78, yS + 35, 'Werkstoff:', { 'font-size': 22, fill: C.GRAU });
  txt(s, 200, yS + 36, w, { 'font-size': w.length > 22 ? 21 : 25, 'font-weight': 700, fill: w === '?' ? C.F : C.INK });
  return s;
}

// ---------------------------------------------------------------- Faseranordnung
export type Anordnung = 'ud' | 'gewebe' | 'matte';
export const ANORDNUNG: Record<Anordnung, string> = { ud: 'alle Fasern in einer Richtung', gewebe: 'Gewebe: Fasern in zwei Richtungen', matte: 'Matte: Fasern in allen Richtungen' };
/** Ausschnitt eines Faserverbunds von oben: Harz (gelb), Fasern (blau). frage: Beschriftung als «?». */
export function fasern(art: Anordnung, o: { frage?: boolean; kraft?: boolean } = {}) {
  const s = blatt(330, 'Faseranordnung im Verbund');
  const x0 = 60, y0 = 30, w = 300, h = 230;
  s.append(el('rect', { x: x0, y: y0, width: w, height: h, fill: '#fbefc2', stroke: C.INK, 'stroke-width': LB.breit }));
  const fs = { stroke: '#2c5c95', 'stroke-width': 3, 'stroke-linecap': 'round' } as const;
  if (art === 'ud' || art === 'gewebe') for (let y = y0 + 14; y < y0 + h; y += 16) line(s, x0 + 6, y, x0 + w - 6, y, fs);
  if (art === 'gewebe') for (let x = x0 + 14; x < x0 + w; x += 16) line(s, x, y0 + 6, x, y0 + h - 6, fs);
  if (art === 'matte') {
    const r = zufall(5);
    for (let i = 0; i < 46; i++) {
      const cx = x0 + 20 + r() * (w - 40), cy = y0 + 20 + r() * (h - 40), a = r() * Math.PI, L = 30 + r() * 40;
      line(s, cx - (L / 2) * Math.cos(a), cy - (L / 2) * Math.sin(a), cx + (L / 2) * Math.cos(a), cy + (L / 2) * Math.sin(a), fs);
    }
  }
  if (o.kraft) {
    kraft(s, x0 - 6, y0 + h / 2, x0 - 50, y0 + h / 2);
    kraft(s, x0 + w + 6, y0 + h / 2, x0 + w + 50, y0 + h / 2, 'F', x0 + w + 20, y0 + h / 2 - 14, { 'font-size': 22 });
  }
  const xt = o.kraft ? 430 : 390;
  txt(s, xt, 80, 'gelb: Harz', { 'font-size': 20, fill: C.GRAU });
  txt(s, xt, 108, '(Matrix)', { 'font-size': 20, fill: C.GRAU });
  txt(s, xt, 150, 'blau: Fasern', { 'font-size': 20, fill: '#2c5c95' });
  txt(s, 30, 312, o.frage ? 'Anordnung: ?' : ANORDNUNG[art], { 'font-size': 22, 'font-weight': 700, fill: o.frage ? C.F : C.INK });
  return s;
}

/** Schichtaufbau eines Laminats: jede Lage mit Faserwinkel. frage: Index der Lage mit «?». */
export function schichten(winkel: number[], o: { frage?: number } = {}) {
  const n = winkel.length, LH = 38;
  const s = blatt(70 + n * LH + 40, 'Schichtaufbau eines Laminats');
  txt(s, 30, 34, 'Lagen von oben nach unten', { 'font-size': 20, fill: C.GRAU });
  winkel.forEach((a, i) => {
    const y = 50 + i * LH, x0 = 40, x1 = 400;
    s.append(el('rect', { x: x0, y, width: x1 - x0, height: LH - 6, fill: i % 2 ? '#fbefc2' : '#f6e3a3', stroke: C.INK, 'stroke-width': LB.schmal }));
    // Fasern als kurze Striche im Winkel a (0° = längs)
    const rad = (a * Math.PI) / 180;
    for (let x = x0 + 14; x < x1 - 6; x += 18) {
      const dx = 11 * Math.cos(rad), dy = -11 * Math.sin(rad) * 0.6;
      line(s, x - dx, y + (LH - 6) / 2 - dy, x + dx, y + (LH - 6) / 2 + dy, { stroke: '#2c5c95', 'stroke-width': 2.4 });
    }
    const fr = o.frage === i;
    txt(s, 420, y + 25, `Lage ${i + 1}: ${fr ? '?' : `${a}°`}`, { 'font-size': 21, fill: fr ? C.F : C.INK, 'font-weight': fr ? 700 : 400 });
  });
  txt(s, 30, 70 + n * LH + 24, '0° = Längsrichtung des Bauteils', { 'font-size': 19, fill: C.GRAU });
  return s;
}

// ---------------------------------------------------------------- Balkenvergleich (FK S. 393)
export type Groesse = 'rho' | 'rm' | 'e';
export const GROESSE: Record<Groesse, { name: string; unit: string; sc: number }> = {
  rho: { name: 'Dichte ρ', unit: 'kg/dm³', sc: 45 },
  rm: { name: 'Zugfestigkeit bis', unit: 'N/mm²', sc: 0.22 },
  e: { name: 'E-Modul', unit: 'N/mm²', sc: 0.0016 },
};
const VFARBE: Record<VKey, string> = { GFK: '#d8e9c4', CFK: '#4a4f57', Stahl: C.STAHL, Al: '#d3dae4' };
export function vergleich(g: Groesse, o: { frage?: VKey; reihe?: VKey[] } = {}) {
  const reihe = o.reihe ?? (['GFK', 'CFK', 'Al', 'Stahl'] as VKey[]);
  const H = 50, y0 = 60;
  const G = GROESSE[g];
  const s = blatt(y0 + reihe.length * H + 30, `${G.name} im Vergleich`);
  txt(s, 30, 36, `${G.name} in ${G.unit}`, { 'font-size': 21, fill: C.GRAU });
  const x0 = 200;
  reihe.forEach((k, i) => {
    const y = y0 + i * H, V = VERBUND[k], v = V[g];
    txt(s, x0 - 12, y + 28, V.name.replace('Vergütungsstahl', 'Stahl (vergütet)'), { 'font-size': 20, 'text-anchor': 'end' });
    s.append(el('rect', { x: x0, y: y + 8, width: Math.max(6, v * G.sc), height: H - 16, fill: VFARBE[k], stroke: C.INK, 'stroke-width': LB.schmal }));
    const fr = o.frage === k;
    const lab = fr ? '?' : g === 'rho' ? fmt(v, 1) : fmt(v);
    txt(s, x0 + Math.max(6, v * G.sc) + 8, y + 30, lab, { 'font-size': 20, fill: fr ? C.F : C.L, 'font-weight': 600 });
  });
  return s;
}

// ---------------------------------------------------------------- Zugprobe (TB S. 202)
export function zugprobe(o: { L0: number; b: number; h: number; F?: string }) {
  const s = blatt(300, 'Zugprobe aus Kunststoff');
  const yc = 130;
  // Schulterstab: Kopf breit, Mitte schmal
  const d = `M40,${yc - 50} h120 c30,0 40,30 70,30 h180 c30,0 40,-30 70,-30 h120 v100 h-120 c-30,0 -40,-30 -70,-30 h-180 c-30,0 -40,30 -70,30 h-120 z`;
  s.append(el('path', { d, fill: '#eae4f4', stroke: C.INK, 'stroke-width': LB.breit }));
  const xa = 250, xb = 390;
  for (const x of [xa, xb]) line(s, x, yc - 20, x, yc + 20, { stroke: C.R, 'stroke-width': 2.4 });
  massH(s, xa, xb, yc - 48, '', yc - 20);
  txt(s, (xa + xb) / 2, yc - 56, `L₀ = ${fmt(o.L0)}`, { 'font-size': 21, 'text-anchor': 'middle', fill: C.L });
  massV(s, yc - 20, yc + 20, 230, '', 250);
  txt(s, 222, yc + 7, `b = ${fmt(o.b)}`, { 'font-size': 21, 'text-anchor': 'end', fill: C.L });
  txt(s, 420, yc + 84, `Dicke h = ${fmt(o.h, 1)}`, { 'font-size': 20, fill: C.L });
  kraft(s, 600, yc, 630, yc);
  kraft(s, 40, yc, 10, yc);
  if (o.F) txt(s, 470, yc - 62, o.F, { 'font-size': 22, fill: C.F, 'font-weight': 600 });
  txt(s, 30, 270, 'Masse in mm', { 'font-size': 19, fill: C.GRAU });
  return s;
}

// ---------------------------------------------------------------- Tabellenausschnitt
/** Kleine Tabelle wie im Tabellenbuch. mark: [Zeile, Spalte] wird hervorgehoben, frage: Zelle mit «?». */
export function tabelle(titel: string, kopf: string[], zeilen: string[][], o: { mark?: [number, number]; frage?: [number, number]; breiten?: number[] } = {}) {
  const RH = 40, n = kopf.length;
  const br = o.breiten ?? kopf.map(() => 580 / n);
  const s = blatt(60 + (zeilen.length + 1) * RH + 20, titel);
  txt(s, 30, 34, titel, { 'font-size': 21, 'font-weight': 700 });
  const xs = br.reduce<number[]>((a, b, i) => [...a, a[i] + b], [30]);
  const zelle = (r: number, c: number, t: string, kopfZ = false) => {
    const y = 50 + r * RH;
    const mk = o.mark && ((o.mark[0] === r - 1 && kopfZ === false) || false) && o.mark[1] === c;
    const fr = o.frage && o.frage[0] === r - 1 && o.frage[1] === c && !kopfZ;
    s.append(el('rect', { x: xs[c], y, width: br[c], height: RH, fill: kopfZ ? '#e9edf3' : fr ? '#fdeef4' : mk ? '#fff6cc' : '#fff', stroke: '#9aa3ad', 'stroke-width': 1 }));
    txt(s, xs[c] + br[c] / 2, y + 27, fr ? '?' : t, { 'font-size': kopfZ ? 18 : 19, 'text-anchor': 'middle', fill: fr ? C.F : C.INK, 'font-weight': kopfZ || fr ? 700 : 400 });
  };
  kopf.forEach((k, c) => zelle(0, c, k, true));
  zeilen.forEach((z, r) => z.forEach((t, c) => zelle(r + 1, c, t)));
  return s;
}

// ---------------------------------------------------------------- Bimetall
/** Bimetallstreifen kalt (gerade) und warm (gebogen). oben/unten: Werkstoffnamen, frage: Biegerichtung als «?». */
export function bimetall(oben: string, unten: string, o: { frage?: boolean; nachOben?: boolean } = {}) {
  const s = blatt(320, 'Bimetallstreifen');
  const R = (x: number, y: number, w: number, h: number, f: string) => s.append(el('rect', { x, y, width: w, height: h, fill: f, stroke: C.INK, 'stroke-width': LB.schmal }));
  R(40, 60, 20, 60, '#8c9198');
  R(60, 78, 300, 12, '#e39a63');
  R(60, 90, 300, 12, '#c9cfd5');
  txt(s, 380, 88, `oben: ${oben}`, { 'font-size': 20, fill: '#b5622c' });
  txt(s, 380, 114, `unten: ${unten}`, { 'font-size': 20, fill: C.GRAU });
  txt(s, 60, 50, 'kalt: gerade', { 'font-size': 20, fill: C.GRAU });
  // warm
  R(40, 190, 20, 60, '#8c9198');
  if (o.frage) {
    txt(s, 200, 230, 'warm: biegt sich … ?', { 'font-size': 22, fill: C.F, 'font-weight': 700 });
  } else {
    const k = o.nachOben ? -1 : 1;
    s.append(el('path', { d: `M60,214 Q220,214 340,${214 + k * 60}`, fill: 'none', stroke: '#e39a63', 'stroke-width': 12 }));
    s.append(el('path', { d: `M60,226 Q220,226 336,${226 + k * 60}`, fill: 'none', stroke: '#c9cfd5', 'stroke-width': 12 }));
    txt(s, 380, 225, `warm: biegt nach ${o.nachOben ? 'oben' : 'unten'}`, { 'font-size': 20, fill: C.V, 'font-weight': 600 });
  }
  return s;
}

// ---------------------------------------------------------------- Schwebeprobe
/** Becher mit Lösung der Dichte rhoL, Probe schwimmt oben, schwebt oder sinkt. */
export function schwebe(rhoL: number, lage: 'oben' | 'mitte' | 'unten' | '?') {
  const s = blatt(310, 'Schwebeprobe');
  s.append(el('path', { d: 'M120,40 v220 c0,14 10,20 24,20 h200 c14,0 24,-6 24,-20 v-220', fill: 'none', stroke: C.INK, 'stroke-width': 3 }));
  s.append(el('path', { d: 'M122,90 v170 c0,12 9,18 22,18 h200 c13,0 22,-6 22,-18 v-170 z', fill: '#cfe5f7' }));
  const y = lage === 'oben' ? 80 : lage === 'mitte' ? 165 : 250;
  if (lage !== '?') s.append(el('rect', { x: 215, y, width: 50, height: 22, rx: 3, fill: '#f0b54a', stroke: C.INK, 'stroke-width': 2 }));
  else txt(s, 240, 180, '?', { 'font-size': 40, fill: C.F, 'font-weight': 700, 'text-anchor': 'middle' });
  txt(s, 400, 120, 'Lösung:', { 'font-size': 20, fill: C.GRAU });
  txt(s, 400, 148, `ρ = ${fmt(rhoL, 2)} g/cm³`, { 'font-size': 21, fill: C.L, 'font-weight': 600 });
  txt(s, 400, 200, 'orange: Probe', { 'font-size': 20, fill: C.GRAU });
  return s;
}

// ---------------------------------------------------------------- Ablauf
export function ablauf(titel: string, namen: readonly string[], texte: readonly string[], o: { frage?: number } = {}) {
  const s = blatt(namen.length * 82 + 30, titel);
  namen.forEach((n, i) => {
    const y = 20 + i * 82;
    const fr = o.frage === i;
    s.append(el('rect', { x: 30, y, width: 580, height: 58, rx: 8, fill: fr ? '#fdeef4' : '#f3f5f8', stroke: fr ? C.F : C.INK, 'stroke-width': fr ? 2.5 : LB.schmal }));
    txt(s, 48, y + 37, `${i + 1}`, { 'font-size': 24, 'font-weight': 700, fill: C.R });
    txt(s, 80, y + 37, fr ? '?' : n, { 'font-size': 22, 'font-weight': 700, fill: fr ? C.F : C.INK });
    txt(s, 370, y + 37, texte[i], { 'font-size': 18, fill: C.GRAU });
    if (i < namen.length - 1) s.append(el('path', { d: `M60,${y + 60} v18 m-7,-9 l7,9 l7,-9`, fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
  });
  return s;
}

// ---------------------------------------------------------------- Stossfänger (Strukturverbund, FK S. 396)
export const STOSS = ['Aussenschale', 'Schaumstoffkern', 'Stahlblechkern'] as const;
export function stossfaenger(o: { frage?: number } = {}) {
  const s = blatt(330, 'Pkw-Stossfänger im Schnitt');
  s.append(el('path', { d: 'M80,60 h330 c40,0 60,40 60,90 s-20,90 -60,90 h-330 z', fill: '#4b5563', stroke: C.INK, 'stroke-width': LB.breit }));
  s.append(el('path', { d: 'M100,76 h300 c30,0 48,34 48,74 s-18,74 -48,74 h-300 z', fill: '#f3e2a2', stroke: C.INK, 'stroke-width': LB.schmal }));
  s.append(el('rect', { x: 80, y: 90, width: 26, height: 120, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  for (let i = 0; i < 14; i++) s.append(el('circle', { cx: 140 + (i * 47) % 280, cy: 100 + ((i * 31) % 100), r: 6, fill: 'none', stroke: '#c9a53c' }));
  const lab = (i: number, x: number, y: number, xl: number, yl: number) => {
    line(s, x, y, xl - 6, yl - 6, { stroke: C.GRAU });
    const fr = o.frage === i;
    txt(s, xl, yl, `${i + 1} ${fr ? '?' : STOSS[i]}`, { 'font-size': 20, fill: fr ? C.F : C.INK, 'font-weight': fr ? 700 : 600 });
  };
  lab(0, 440, 90, 480, 60);
  lab(1, 300, 150, 430, 275);
  lab(2, 93, 210, 60, 290);
  txt(s, 480, 150, 'Aufprall ←', { 'font-size': 19, fill: C.F });
  return s;
}
