// Suche über alle Aufgaben und Nachschlagen-Einträge (Stichwort, z. B. «Zahnrad» oder «Passung»).
// Der Index entsteht beim ersten Suchen. Aufgabentexte kommen aus probeWerte (verbraucht keine Buchwerte).
import type { Fach } from '../types';
import { probeWerte } from '../erst';
import { h, tiefstellen } from './dom';

export interface Treffer {
  art: 'aufgabe' | 'wissen';
  titel: string;
  /** Fach › Kapitel bzw. Fach › Nachschlagen › Thema */
  ort: string;
  href: string;
  /** Punkte: Treffer im Titel zählen mehr */
  punkte: number;
}

interface Eintrag { art: Treffer['art']; titel: string; ort: string; href: string; name: string; kopf: string; rest: string }

/** Kleinbuchstaben, ohne HTML, ß → ss, Umlaute → a/o/u (so findet «Zahnrad» auch «Zahnräder»). */
export const norm = (s: string) =>
  s.replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/g, ' ').toLowerCase().replace(/ß/g, 'ss').replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/[_₀-₉]/g, '').replace(/\s+/g, ' ').trim();

const cache = new WeakMap<Fach[], Eintrag[]>();

function index(faecher: Fach[]): Eintrag[] {
  const c = cache.get(faecher);
  if (c) return c;
  const L: Eintrag[] = [];
  for (const f of faecher) {
    for (const k of f.kapitel) {
      for (const t of k.aufgaben) {
        let text = '';
        try { text = t.text(probeWerte(t)); } catch { /* Text ohne Werte nicht nötig */ }
        const karte = k.karten.find((x) => x.id === t.karte)?.title ?? '';
        L.push({
          art: 'aufgabe', titel: t.title, ort: `${f.title} › ${k.title}`, href: `#/${f.id}/${k.id}/a/${t.id}`,
          name: norm(t.title), kopf: norm(`${t.title} ${k.title} ${karte}`), rest: norm(`${text} ${t.src ?? ''} ${f.title}`),
        });
      }
    }
    for (const w of f.wissen ?? []) {
      L.push({
        art: 'wissen', titel: w.titel, ort: `${f.title} › Nachschlagen › ${w.thema}`, href: `#/${f.id}/wissen?e=${w.id}`,
        name: norm(w.titel), kopf: norm(`${w.titel} ${w.thema}`), rest: norm(`${w.text} ${w.formel ?? ''}`),
      });
    }
  }
  cache.set(faecher, L);
  return L;
}

/** Alle Wörter müssen vorkommen. Titel-Treffer zuerst. */
export function suche(faecher: Fach[], q: string, max = 60): Treffer[] {
  const woerter = norm(q).split(' ').filter((w) => w.length >= 2);
  if (!woerter.length) return [];
  const out: Treffer[] = [];
  for (const e of index(faecher)) {
    let p = 0;
    let alle = true;
    for (const w of woerter) {
      if (e.name.includes(w)) p += 5; // im eigenen Titel
      else if (e.kopf.includes(w)) p += 3; // im Kapitel, in der Lernkarte oder im Thema
      else if (e.rest.includes(w)) p += 1;
      else { alle = false; break; }
    }
    if (alle) out.push({ art: e.art, titel: e.titel, ort: e.ort, href: e.href, punkte: p });
  }
  return out.sort((a, b) => b.punkte - a.punkte).slice(0, max);
}

/** Seite #/suche?q=… mit Suchfeld und Liste, aktualisiert beim Tippen. */
export function sucheSeite(faecher: Fach[], q0: string): HTMLElement {
  const eingabe = h('input', { type: 'search', placeholder: 'z. B. Zahnrad, Passung, O-Ring', 'aria-label': 'Suchbegriff', enterkeyhint: 'search', autocomplete: 'off' });
  eingabe.value = q0;
  const info = h('p', { class: 'unter', 'aria-live': 'polite' });
  const liste = h('ul', { class: 'zeilen' });
  const tafel = h('section', { class: 'tafel suche-tafel' }, liste);
  const zeigen = () => {
    const q = eingabe.value;
    const T = suche(faecher, q);
    liste.replaceChildren(...T.map((t) =>
      h('li', {}, h('a', { href: t.href, class: 'zeile' },
        h('span', { class: 't' }, t.titel),
        h('span', { class: 's' }, t.ort),
        h('span', { class: 'r' }, t.art === 'wissen' ? 'Nachschlagen' : 'Aufgabe', h('span', { class: 'pfeil', 'aria-hidden': 'true' }))))));
    tiefstellen(liste);
    tafel.hidden = !T.length;
    info.textContent = norm(q).length < 2 ? 'Mindestens 2 Buchstaben eingeben.' : T.length ? `${T.length}${T.length === 60 ? '+' : ''} Treffer` : 'Keine Treffer. Versuch ein anderes Wort.';
    history.replaceState(null, '', `#/suche${q ? '?q=' + encodeURIComponent(q) : ''}`);
  };
  let timer = 0;
  eingabe.addEventListener('input', () => { clearTimeout(timer); timer = window.setTimeout(zeigen, 150); });
  queueMicrotask(() => { zeigen(); eingabe.focus(); });
  return h('section', {},
    h('nav', { class: 'pfad', 'aria-label': 'Pfad' }, h('a', { href: '#/' }, 'Start'), ' / Suche'),
    h('div', { class: 'titelzeile' }, h('div', {}, h('h1', {}, 'Suche'), h('p', { class: 'unter' }, 'Aufgaben und Nachschlagen in allen Fächern'))),
    h('form', { class: 'feld suche-feld', role: 'search' }, eingabe),
    info, tafel);
}

/** Kleines Suchfeld für die Startseite: springt zur Suchseite. */
export function sucheFeld(): HTMLElement {
  const eingabe = h('input', { type: 'search', name: 'q', placeholder: 'Suchen: Zahnrad, Passung …', 'aria-label': 'Aufgaben suchen', enterkeyhint: 'search' });
  const form = h('form', { class: 'feld suche-feld', role: 'search' }, eingabe, h('button', { type: 'submit', class: 'knopf' }, 'Suchen'));
  form.addEventListener('submit', (e) => { e.preventDefault(); location.hash = `#/suche?q=${encodeURIComponent(eingabe.value)}`; });
  return form;
}
