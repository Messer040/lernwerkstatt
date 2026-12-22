// Bausteine für die Bild-Erklärung im Prüfungsstil (Elias 02.12.: «Schritt für Schritt wie an Prüfungen»).
// Reihenfolge: Gegeben/Gesucht → (Formel kommt automatisch, siehe erklaerung.ts) → Umstellen → Einheiten →
// Einsetzen → Resultat → Kontrolle. Das Bild baut sich mit auf. Anleitung: docs/BILD_ERKLAERUNG.md
import type { ErklEigen, ErklTexte, Schritt } from './types';
import { C, el, txt } from './draw/svg';
import { bisSchicht, type Schicht } from './draw/schichten';

export type Bild = () => SVGSVGElement;

/** Erklärung aus [Text, Bild]-Paaren. `texte` = eigene Kästchen (lesen, alltag, falle, test), sonst die des Kapitels. */
export const E = (paare: [string, Bild?][], texte: Partial<ErklTexte> = {}): ErklEigen => ({
  schritte: paare.map(([cap, bild]): Schritt => ({ cap, bild })),
  ...texte,
});

/** Erster Schritt jeder Rechenaufgabe. */
export const gegGes = (geg: string, ges: string) => `<b>Gegeben:</b> ${geg}<br><b>Gesucht:</b> ${ges}`;

/** Bild nur bis zu einer Schicht zeigen (Bauteil → Masse → Kräfte → …), erkannt an den festen Farben. */
export const nurBis = (bild: Bild, bis: Schicht): Bild => () => bisSchicht(bild(), bis);

/** Rechenzeilen unter das Bild schreiben (höchstens 3, je höchstens 44 Zeichen). Die letzte Zeile ist das Resultat (gelb hinterlegt), wenn `resultat` gesetzt ist. */
export function mitZeilen(bild: Bild, zeilen: string[], o: { resultat?: boolean } = {}): Bild {
  return () => {
    const s = bild();
    const [x, y, w, h] = (s.getAttribute('viewBox') ?? '0 0 640 300').split(/\s+/).map(Number);
    const k = w / 640; // Zeichnungen in anderen Einheiten (core/draw/alt.ts): Schrift mitskalieren
    const zh = 34 * k, hoehe = zeilen.length * zh + 14 * k;
    s.setAttribute('viewBox', `${x} ${y} ${w} ${h + hoehe}`);
    if (s.dataset.blatt) s.dataset.blatt = `${w} ${h + hoehe}`;
    // Gruppe data-zeilen: einpassen.ts rückt sie beim Anzeigen mittig direkt unter den Bildinhalt
    const g = el('g', { 'data-zeilen': String(y + h) });
    zeilen.forEach((z, i) => {
      const yy = y + h + 26 * k + i * zh;
      const letzte = !!o.resultat && i === zeilen.length - 1;
      if (letzte) {
        const b = Math.min(w - 20 * k, (z.replace(/[_{}]/g, '').length * 11.5 + 36) * k);
        g.append(el('rect', { x: x + w / 2 - b / 2, y: yy - 22 * k, width: b, height: 31 * k, rx: 6 * k, fill: '#fff3bf', stroke: '#e0b400', 'stroke-width': 1.5 * k }));
      }
      const t = txt(s, x + w / 2, yy, z, { 'font-size': 21 * k, 'font-weight': letzte ? 700 : 600, 'text-anchor': 'middle', fill: C.INK });
      g.append(t);
    });
    s.append(g);
    return s;
  };
}

const kern = (t: string) => t.replace(/[_{}\s\u200b]/g, '');
const texte = (s: SVGSVGElement) => Array.from(s.querySelectorAll('text'));
const passt = (t: Element, was: string | RegExp) => (typeof was === 'string' ? kern(t.textContent ?? '') === kern(was) : was.test(t.textContent ?? ''));

/** Beschriftung im Bild ersetzen, z. B. tausche(bild, ['F = ?', 'F = 120 N']). Fehlt sie im Bild, gibt es einen Fehler. */
export const tausche = (bild: Bild, ...paare: [alt: string | RegExp, neu: string][]): Bild => () => {
  const s = bild();
  for (const [alt, neu] of paare) {
    const t = texte(s).find((e) => passt(e, alt));
    if (!t) throw new Error(`tausche: «${alt}» steht nicht im Bild. Vorhanden: ${texte(s).map((e) => e.textContent).join(' | ')}`);
    const muster = txt(s, 0, 0, neu);
    t.replaceChildren(...Array.from(muster.childNodes));
    muster.remove();
  }
  return s;
};

/** Beschriftungen gelb hervorheben: «diese Grösse brauchst du jetzt». Fehlt sie im Bild, gibt es einen Fehler. */
export const hebe = (bild: Bild, ...was: (string | RegExp)[]): Bild => () => {
  const s = bild();
  for (const w of was) {
    const t = texte(s).filter((e) => passt(e, w));
    if (!t.length) throw new Error(`hebe: «${w}» steht nicht im Bild. Vorhanden: ${texte(s).map((e) => e.textContent).join(' | ')}`);
    for (const e of t) for (const [k, v] of Object.entries({ stroke: '#ffd84d', 'stroke-width': '7', 'stroke-linejoin': 'round', 'paint-order': 'stroke' })) e.setAttribute(k, v);
  }
  return s;
};

/** Eigene Zusätze ins Bild zeichnen (Hilfslinie, Drehsinn, Pfeil …). */
export const dazu = (bild: Bild, zeichne: (s: SVGSVGElement) => void): Bild => () => {
  const s = bild();
  zeichne(s);
  return s;
};
