// Bilder zum Zeichen-Trainer. Zeichnet in mm. Für Galerie, Vorschau und Lösung als Blatt mit 640 Einheiten Breite.
import {
  bewerte, drin, flaechenInhalt, flaechenKarte, fuelle, gegeben, istPfad, istRund, leereZeichnung, loesungsLinien, mitRundungen, musterZeichnung, schraffurPfad,
  type Bewertung, type LinienArt, type Schraffur, type ZeichnenAsk, type ZeichnenDaten, type Zeichnung,
} from '../zeichnen';
import { blatt, el } from './svg';

export const FARBE = { schwarz: '#17181b', stift: '#1a4bd0', rot: '#d3132f', orange: '#e07800' };
const BREITE: Record<LinienArt, number> = { b: 0.75, s: 0.32, v: 0.4, m: 0.32, w: 0.32 };
const STRICH: Partial<Record<LinienArt, string>> = { v: '3 1.1', m: '7 1.1 0.5 1.1' };

type Zeichenbar = ReturnType<typeof mitRundungen>[number];

export function linienElement(l: Zeichenbar, farbe: string, o: Record<string, string | number> = {}): SVGElement {
  const g = { stroke: farbe, 'stroke-width': BREITE[l.a], fill: 'none', 'stroke-linecap': STRICH[l.a] ? 'butt' : 'round', ...(STRICH[l.a] ? { 'stroke-dasharray': STRICH[l.a]! } : {}), ...o };
  if (istRund(l)) return l.drei ? el('path', { d: `M${l.x + l.r},${l.y}A${l.r},${l.r} 0 1 1 ${l.x},${l.y - l.r}`, ...g }) : el('circle', { cx: l.x, cy: l.y, r: l.r, ...g });
  if (istPfad(l)) return el('path', { d: 'd' in l ? l.d : `M${l.p.map((q) => q.map((v) => v.toFixed(2)).join()).join('L')}`, ...g });
  return el('line', { x1: l.x1, y1: l.y1, x2: l.x2, y2: l.y2, ...g });
}
const schraffurElement = (d: string, richtung: number, farbe: string) => el('path', { d, stroke: farbe, 'stroke-width': richtung === 0 ? 0.45 : 0.28, fill: 'none' });

export type Sicht = 'mein' | 'vergleich' | 'loesung';

/** Zeichnet den ganzen Inhalt in die Gruppe g. z = eigene Zeichnung. */
export function maleInhalt(g: SVGElement, a: ZeichnenDaten, z: Zeichnung, sicht: Sicht = 'mein', b?: Bewertung) {
  const add = (...e: SVGElement[]) => g.append(...e);
  const eng = [...(a.eng ?? []), ...(b?.sol ?? a.sol).flatMap((q) => (q.eng ? q.h ?? [] : []))];
  const flaeche = (k: ReturnType<typeof flaechenKarte>, h: Schraffur, farbe: string) => { const f = fuelle(k, h.x, h.y), d = schraffurPfad(k, f, h.d, !!f && eng.some(([x, y]) => drin(k, f, x, y))); if (d) add(schraffurElement(d, h.d, farbe)); };
  // Schwarz nur, solange die schmale Fläche geschlossen ist (sonst liefe das Schwarz nach dem Radieren aus)
  const vorgabe = (k: ReturnType<typeof flaechenKarte>) => { for (const [x, y, d] of a.gh ?? []) if (d !== 0 || flaechenInhalt(fuelle(k, x, y)) < 60) flaeche(k, { x, y, d }, FARBE.schwarz); };
  const muster = musterZeichnung(a, b?.sol ?? a.sol), lk = () => flaechenKarte(mitRundungen(loesungsLinien(a, b?.sol ?? a.sol), muster.e), a.box);
  const textUndStart = () => {
    for (const [x, y, t, an] of a.text ?? []) add(el('text', { x, y, 'text-anchor': an ?? 'start', 'font-size': 4.2, fill: FARBE.schwarz, stroke: '#fff', 'stroke-width': 1, 'paint-order': 'stroke' }, document.createTextNode(t)));
    if (a.start) add(el('path', { d: `M${a.start[0] - 4},${a.start[1]}h8m-4,-4v8`, stroke: FARBE.rot, 'stroke-width': 0.5, fill: 'none' }));
  };
  if (sicht === 'loesung') {
    const k = lk(), sol = b?.sol ?? a.sol, neu = new Set<unknown>(sol.flatMap((q) => q.s ?? []));
    vorgabe(k);
    muster.h.forEach((h) => flaeche(k, h, FARBE.rot));
    (a.schwarz ?? []).forEach(([x, y]) => flaeche(k, { x, y, d: 0 }, FARBE.rot));
    const li = loesungsLinien(a, sol), rund = mitRundungen(li, muster.e);
    rund.forEach((l, i) => add(linienElement(l, i >= li.length || neu.has(li[i]) ? FARBE.rot : FARBE.schwarz)));
    return textUndStart();
  }
  const geg = gegeben(a, z), alle = [...geg, ...z.linien], rund = mitRundungen(alle, z.e), k = flaechenKarte(rund, a.box);
  vorgabe(k);
  z.h.forEach((h) => flaeche(k, h, FARBE.stift));
  rund.slice(0, geg.length).forEach((l) => add(linienElement(l, FARBE.schwarz)));
  textUndStart();
  rund.slice(geg.length).forEach((l, i) => add(linienElement(l, b?.zuviel.includes(i) ? FARBE.orange : FARBE.stift)));
  b?.eckenZuviel.forEach((i) => add(el('circle', { cx: z.e[i][0], cy: z.e[i][1], r: 3, fill: 'none', stroke: FARBE.orange, 'stroke-width': 0.6 })));
  if (sicht === 'vergleich' && b) {
    const kl = lk();
    b.sol.forEach((q, i) => {
      if (b.gr[i] === 'ok') return;
      const teil = musterZeichnung(a, [q]);
      teil.h.forEach((h) => { const mein = z.h.find((m) => drin(k, fuelle(k, m.x, m.y), h.x, h.y)); flaeche(kl, { ...h, d: mein && mein.d === h.d ? (-h.d as 1 | -1) : h.d }, FARBE.rot); });
      (q.s ?? []).forEach((l) => add(linienElement(l, FARBE.rot)));
      if (q.e) { const li = loesungsLinien(a, b.sol); mitRundungen(li, q.e).slice(li.length).forEach((l) => add(linienElement(l, FARBE.rot))); }
    });
    geg.filter((l) => l.f !== undefined).forEach((l) => add(linienElement(l, FARBE.orange)));
  }
}

/** Fertiges Bild (640 breit) für Galerie, Vorschau und Lösung. */
function alsBlatt(a: ZeichnenDaten, titel: string, male: (g: SVGElement) => void): SVGSVGElement {
  const [x, y, w, h] = a.box, f = 640 / w, s = blatt(Math.round(h * f), titel);
  const g = el('g', { transform: `scale(${f.toFixed(4)}) translate(${-x} ${-y})` });
  s.append(g);
  male(g);
  // Text in Blatteinheiten: der Bild-Check misst die Schriftgrösse ohne Skalierung
  g.querySelectorAll('text').forEach((t) => {
    const n = (k: string) => Number(t.getAttribute(k));
    for (const [k, v] of [['x', (n('x') - x) * f], ['y', (n('y') - y) * f], ['font-size', n('font-size') * f], ['stroke-width', n('stroke-width') * f]] as const) t.setAttribute(k, v.toFixed(2));
    s.append(t);
  });
  return s;
}
export const startBild = (a: ZeichnenDaten) => alsBlatt(a, 'Zeichnung zum Ergänzen', (g) => maleInhalt(g, a, leereZeichnung()));
export const zeichnenLoesung = (a: ZeichnenDaten) => alsBlatt(a, 'Lösung, Neues in Rot', (g) => maleInhalt(g, a, leereZeichnung(), 'loesung'));
/** Kontrollbild: leere Zeichnung im Vergleich (alles Fehlende rot, falsche Vorgaben orange) */
export const zeichnenKontrolle = (a: ZeichnenDaten) => alsBlatt(a, 'Kontrolle', (g) => { const z = leereZeichnung(); maleInhalt(g, a, z, 'vergleich', bewerte(a, z)); });

/** Teilfrage zum Zeichnen. So wird sie in asks() benutzt. */
export const zeichnen = (k: string, d: ZeichnenDaten & { punkte?: number }): ZeichnenAsk => ({ ...d, kind: 'zeichnen', k, basis: () => startBild(d) });
