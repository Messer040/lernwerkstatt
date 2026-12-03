// Galerie: alle Bauteilbilder untereinander. Zum Durchsehen und für den Bild-Check (tests-bilder/).
// Route: #/galerie  ·  #/galerie?fach=physik  ·  #/galerie?kapitel=reibung  ·  #/galerie?seed=7
// Die Zufallswerte kommen aus einem festen Startwert (seed). So sieht jedes Bild bei gleichem Startwert gleich aus.
import type { Fach, Task } from '../types';
import { h } from './dom';

/** Einfacher Zufallsgenerator mit Startwert (mulberry32). */
function zufall(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Führt f mit festem Math.random aus. */
function mitStartwert<T>(seed: number, f: () => T): T {
  const alt = Math.random;
  Math.random = zufall(seed);
  try {
    return f();
  } finally {
    Math.random = alt;
  }
}

function bildKarte(id: string, art: 'Aufgabe' | 'Lösung', titel: string, svg: SVGSVGElement) {
  return h(
    'figure',
    { class: 'blatt galerie-bild', 'data-bild': `${id}${art === 'Lösung' ? ':loesung' : ''}` },
    h('figcaption', { class: 'galerie-titel' }, h('span', { class: 'id' }, id), ` ${titel}`, art === 'Lösung' ? h('span', { class: 'galerie-art' }, ' · Lösungsbild') : null),
    h('div', { class: 'bild' }, svg),
  );
}

function bilderEinerAufgabe(kapId: string, t: Task, seed: number): HTMLElement[] {
  const out: HTMLElement[] = [];
  const id = `${kapId}/${t.id}`;
  try {
    mitStartwert(seed, () => {
      const p = t.gen();
      if (t.draw) out.push(bildKarte(id, 'Aufgabe', t.title, t.draw(p)));
      if (t.loesungsbild) out.push(bildKarte(id, 'Lösung', t.title, t.loesungsbild(p)));
    });
  } catch (e) {
    out.push(h('p', { class: 'galerie-fehler', 'data-bild': id }, `${id}: Fehler beim Zeichnen: ${String(e)}`));
  }
  return out;
}

export function galerieSeite(faecher: Fach[], q: URLSearchParams): HTMLElement {
  const seed = Number(q.get('seed') ?? 1) || 1;
  const nurFach = q.get('fach');
  const nurKap = q.get('kapitel');
  const abschnitte: HTMLElement[] = [];
  let anzahl = 0;
  for (const f of faecher) {
    if (nurFach && f.id !== nurFach) continue;
    for (const k of f.kapitel) {
      if (nurKap && k.id !== nurKap) continue;
      const bilder = k.aufgaben.flatMap((t) => bilderEinerAufgabe(k.id, t, seed));
      if (!bilder.length) continue;
      anzahl += bilder.length;
      abschnitte.push(h('section', { class: 'galerie-kapitel' }, h('h2', {}, `${f.title} › ${k.title}`), ...bilder));
    }
  }
  return h(
    'section',
    { class: 'galerie' },
    h('h1', {}, 'Galerie'),
    h('p', { class: 'unter' }, `${anzahl} Bilder · Startwert ${seed}. Andere Zahlen: `, h('a', { href: `#/galerie?seed=${seed + 1}` }, 'nächster Startwert'), '.'),
    ...abschnitte,
  );
}
