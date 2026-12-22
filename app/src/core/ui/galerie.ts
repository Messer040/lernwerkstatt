// Galerie: alle Bauteilbilder untereinander. Zum Durchsehen und für den Bild-Check (tests-bilder/).
// Route: #/galerie  ·  #/galerie?fach=physik  ·  #/galerie?kapitel=reibung  ·  #/galerie?seed=7
// Schrittbilder der Bild-Erklärung (nur eigene Schritte): &schritte=1, einzelne Aufgaben: &ids=d1,d2
// Ohne Buchwerte (erst() ausgeschaltet, jeder Startwert gibt andere Zahlen): &zufall=1
// Die Zufallswerte kommen aus einem festen Startwert (seed). So sieht jedes Bild bei gleichem Startwert gleich aus.
import type { Fach, Task } from '../types';
import { isBaukasten } from '../baukasten';
import { baukastenKontrollbild, baukastenLoesungsbild } from './baukasten';
import { ohneErst } from '../erst';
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

/** Kennzeichen für den Bild-Check: fehlende Kanten sind hier Absicht. */
function absicht(svg: SVGSVGElement) {
  svg.dataset.absicht = '1';
  return svg;
}

function bilderEinerAufgabe(kapId: string, t: Task, seed: number): HTMLElement[] {
  const out: HTMLElement[] = [];
  const id = `${kapId}/${t.id}`;
  try {
    mitStartwert(seed, () => {
      const p = t.gen();
      if (t.draw) out.push(bildKarte(id, 'Aufgabe', t.title, t.draw(p)));
      if (t.loesungsbild) out.push(bildKarte(id, 'Lösung', t.title, t.loesungsbild(p)));
      // Zeichnungs-Baukasten: Das Bild steckt in der Antwort. Ausgangsbild, alle Orte zum Antippen und Lösung zeigen.
      t.asks(p).filter(isBaukasten).forEach((a, i) => {
        out.push(bildKarte(`${id}:${i + 1}`, 'Aufgabe', t.title, absicht(a.basis())), bildKarte(`${id}:${i + 1}-orte`, 'Aufgabe', `${t.title} · Kontrolle`, absicht(baukastenKontrollbild(a))), bildKarte(`${id}:${i + 1}`, 'Lösung', t.title, baukastenLoesungsbild(a)));
      });
    });
  } catch (e) {
    out.push(h('p', { class: 'galerie-fehler', 'data-bild': id }, `${id}: Fehler beim Zeichnen: ${String(e)}`));
  }
  return out;
}

/** Alle verschiedenen Schrittbilder einer eigenen Bild-Erklärung, mit Schritttext. */
function schritteEinerAufgabe(kapId: string, t: Task, seed: number): HTMLElement[] {
  if (!t.erklEigen) return [];
  const id = `${kapId}/${t.id}`;
  const out: HTMLElement[] = [];
  try {
    mitStartwert(seed, () => {
      const p = t.gen();
      let vorher = '';
      t.erklaerung!(p).schritte.forEach((s, i) => {
        const svg = s.bild?.();
        const roh = svg?.innerHTML.replace(/s\d+(?=[A-Za-z])/g, '') ?? '';
        const neu = !!svg && roh !== vorher;
        if (svg) vorher = roh;
        const cap = h('p', { class: 'cap' });
        cap.innerHTML = `<b>${i + 1}</b> ${s.cap}`;
        if (!neu) return void out.push(cap);
        out.push(h('figure', { class: 'blatt galerie-bild', 'data-bild': `${id}:s${i + 1}` }, h('figcaption', { class: 'galerie-titel' }, h('span', { class: 'id' }, id), ` ${t.title} · Schritt ${i + 1}`), h('div', { class: 'bild' }, svg), cap));
      });
    });
  } catch (e) {
    out.push(h('p', { class: 'galerie-fehler', 'data-bild': id }, `${id}: Fehler in der Bild-Erklärung: ${String(e)}`));
  }
  return out;
}

export function galerieSeite(faecher: Fach[], q: URLSearchParams): HTMLElement {
  const seed = Number(q.get('seed') ?? 1) || 1;
  const nurFach = q.get('fach');
  const nurKap = q.get('kapitel');
  const schritte = q.get('schritte') === '1';
  const ids = q.get('ids')?.split(',');
  const zufallswerte = q.get('zufall') === '1';
  const mitWerten = <T>(f: () => T): T => (zufallswerte ? ohneErst(f) : f());
  const abschnitte: HTMLElement[] = [];
  let anzahl = 0;
  for (const f of faecher) {
    if (nurFach && f.id !== nurFach) continue;
    for (const k of f.kapitel) {
      if (nurKap && k.id !== nurKap) continue;
      const bilder = k.aufgaben.filter((t) => !ids || ids.includes(t.id)).flatMap((t) => mitWerten(() => (schritte ? schritteEinerAufgabe : bilderEinerAufgabe)(k.id, t, seed)));
      if (!bilder.length) continue;
      anzahl += bilder.filter((b) => b.matches('figure')).length;
      abschnitte.push(h('section', { class: 'galerie-kapitel' }, h('h2', {}, `${f.title} › ${k.title}`), ...bilder));
    }
  }
  return h(
    'section',
    { class: 'galerie' },
    h('h1', {}, 'Galerie'),
    h('p', { class: 'unter' }, `${anzahl} Bilder · Startwert ${seed}${zufallswerte ? ' · ohne Buchwerte' : ''}. Andere Zahlen: `, h('a', { href: `#/galerie?seed=${seed + 1}${zufallswerte ? '&zufall=1' : ''}` }, 'nächster Startwert'), '.'),
    ...abschnitte,
  );
}
