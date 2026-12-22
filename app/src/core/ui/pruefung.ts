// Prüfungssimulation über mehrere Kapitel eines Fachs: gemischt, ohne Tipps, mit Zeit, Note gesamt und pro Kapitel.
// Route: #/<fach>/pruefung?k=kap1,kap2 (ohne k: alle Kapitel).
import type { Fach, Kapitel, Task } from '../types';
import { probeWerte } from '../erst';
import { maxAlle } from '../baukasten';
import { aufgabenKarte } from './aufgabe';
import { h } from './dom';
import { mischen, note, waehleTest } from './seiten';

export const PRUEFUNG_N = 16;

/** Wählt n Aufgaben: aus jedem Kapitel mindestens eine (Stufe 2 bevorzugt), Rest wie im Kapiteltest. */
export function waehlePruefung(kapitel: Kapitel[], n = PRUEFUNG_N): { t: Task; k: Kapitel }[] {
  const out: { t: Task; k: Kapitel }[] = [];
  const pro = Math.max(1, Math.floor(n / kapitel.length));
  for (const k of mischen([...kapitel])) {
    if (out.length >= n) break;
    for (const t of waehleTest(k.aufgaben, Math.min(pro, n - out.length))) out.push({ t, k });
  }
  // auffüllen
  const rest = mischen(kapitel.flatMap((k) => k.aufgaben.filter((t) => !out.some((o) => o.t === t)).map((t) => ({ t, k }))));
  while (out.length < n && rest.length) out.push(rest.shift()!);
  return out.sort((a, b) => a.t.stufe - b.t.stufe);
}

const pt = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',');
const nt = (p: number, max: number) => note(p, max).toFixed(1).replace('.', ',');

export function pruefungSeite(f: Fach, kIds: string[]): HTMLElement {
  const gewaehlt = kIds.length ? f.kapitel.filter((k) => kIds.includes(k.id)) : f.kapitel;
  const kapitel = gewaehlt.length ? gewaehlt : f.kapitel;
  const auswahl = waehlePruefung(kapitel);
  const stand = new Map<string, { p: number; max: number }>();
  const start = Date.now();
  const uhr = h('span', { class: 'uhr' }, '0:00');
  const tick = setInterval(() => {
    if (!uhr.isConnected) return clearInterval(tick);
    const s = Math.floor((Date.now() - start) / 1000);
    uhr.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }, 1000);

  // Kapitel an- und abwählen (Links, nichts gespeichert)
  const link = (ids: string[]) => `#/${f.id}/pruefung${ids.length && ids.length < f.kapitel.length ? '?k=' + ids.join(',') : ''}&n=${Date.now()}`.replace('pruefung&', 'pruefung?');
  const chips = h('div', { class: 'filter', role: 'navigation', 'aria-label': 'Kapitel' },
    ...f.kapitel.map((k) => {
      const an = kapitel.includes(k);
      const ids = an ? kapitel.filter((x) => x !== k).map((x) => x.id) : [...kapitel, k].map((x) => x.id);
      return h('a', { href: link(ids.length ? ids : [k.id]), class: an ? 'chip aktiv' : 'chip', ...(an ? { 'aria-current': 'true' } : {}) }, k.title);
    }));

  const bilanz = h('div', { class: 'bilanz', 'aria-live': 'polite' });
  const auswerten = h('button', { type: 'button', class: 'knopf haupt' }, 'Prüfung abgeben');
  const seite = h('section', { class: 'test' },
    h('nav', { class: 'pfad', 'aria-label': 'Pfad' }, h('a', { href: '#/' }, 'Start'), ' / ', h('a', { href: `#/${f.id}` }, f.title), ' / Prüfungssimulation'),
    h('div', { class: 'titelzeile' },
      h('div', {}, h('h1', {}, `Prüfung: ${f.title}`),
        h('p', { class: 'unter' }, `${auswahl.length} gemischte Aufgaben aus ${kapitel.length} Kapiteln. Keine Tipps. Nach dem Prüfen siehst du den Lösungsweg. Zum Schluss «Prüfung abgeben».`)),
      h('p', { class: 'unter num' }, 'Zeit ', uhr)),
    h('p', { class: 'unter' }, 'Kapitel antippen zum An- oder Abwählen:'), chips);

  auswahl.forEach(({ t, k }, i) => seite.append(aufgabenKarte(t, {
    test: true, ohneTipps: true, nummer: `${i + 1} von ${auswahl.length}`, karte: k.title,
    geprueft: (p, max) => { stand.set(t.id + '@' + k.id, { p, max }); zwischenstand(); },
  })));
  auswerten.onclick = () => abgeben();
  seite.append(h('div', { class: 'knoepfe' }, auswerten), bilanz);
  return seite;

  function zwischenstand() {
    bilanz.replaceChildren(h('p', { class: 'unter num' }, `Bearbeitet: ${stand.size} von ${auswahl.length}`));
  }

  function abgeben() {
    const proKap = new Map<Kapitel, { p: number; max: number; n: number }>();
    let P = 0, M = 0;
    for (const { t, k } of auswahl) {
      const s = stand.get(t.id + '@' + k.id);
      const max = s?.max ?? maxAlle(t.asks(probeWerte(t))), p = s?.p ?? 0;
      P += p; M += max;
      const e = proKap.get(k) ?? { p: 0, max: 0, n: 0 };
      e.p += p; e.max += max; e.n++;
      proKap.set(k, e);
    }
    const zeilen = [...proKap.entries()].sort((a, b) => a[1].p / a[1].max - b[1].p / b[1].max);
    const offen = auswahl.length - stand.size;
    const min = Math.round((Date.now() - start) / 60000);
    bilanz.replaceChildren(h('section', { class: 'tafel aufgabe pruefung-auswertung' },
      h('p', { class: 'note' }, `Note ${nt(P, M)}`),
      h('p', { class: 'num' }, `${pt(P)} von ${M} Punkten in ${min} min.${offen ? ` ${offen} Aufgaben nicht bearbeitet (0 Punkte).` : ''}`),
      h('table', {},
        h('thead', {}, h('tr', {}, h('th', {}, 'Kapitel'), h('th', {}, 'Punkte'), h('th', {}, 'Note'))),
        h('tbody', {}, ...zeilen.map(([k, e]) => h('tr', {},
          h('td', {}, h('a', { href: `#/${f.id}/${k.id}` }, k.title)),
          h('td', { class: 'n' }, `${pt(e.p)} / ${e.max}`),
          h('td', { class: 'n' }, nt(e.p, e.max)))))),
      h('p', { class: 'unter' }, 'Oben steht das schwächste Kapitel. Dort zuerst üben.'),
      h('div', { class: 'knoepfe' }, h('a', { href: link(kapitel.map((k) => k.id)), class: 'knopf haupt' }, 'Neue Prüfung'), h('a', { href: `#/${f.id}`, class: 'knopf' }, 'Zum Fach'))));
    auswerten.setAttribute('disabled', '');
    bilanz.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
