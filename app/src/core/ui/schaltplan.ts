// Schaltplan verbinden: zwei Anschlüsse antippen, die Leitung entsteht. Leere Plätze: Bauteil aus einer Liste wählen.
import type { Leitung, Platz, SchaltplanAsk } from '../types';
import type { BaukastenFeld } from './baukasten';
import { fuehre, gestrichelt, pruefeSchaltplan, sollNetze, netze, trefferKlemme } from '../schaltplan';
import { einpassen } from '../draw/einpassen';
import { C, el, line } from '../draw/svg';
import { h } from './dom';

const ZIEL = '#2563eb', GUT = '#15803d', SCHLECHT = '#c8281e';

/** Zeichnet Leitungen ab Index `ab` (davor: feste Leitungen, schon im Bild). */
export function zeichneLeitungen(s: SVGSVGElement, a: Pick<SchaltplanAsk, 'klemmen' | 'sperr' | 'weich'>, alle: Leitung[], ab: number, farbe: (i: number) => string, dicke = 2) {
  const f = fuehre(a, alle);
  for (const t of f.strecken) {
    if (t.i < ab) continue;
    line(s, t.x1, t.y1, t.x2, t.y2, { stroke: farbe(t.i), 'stroke-width': dicke, 'stroke-linecap': 'square', ...(gestrichelt(a, alle[t.i]) ? { 'stroke-dasharray': '7 5', 'stroke-linecap': 'butt' } : {}) });
  }
  for (const p of f.punkte) if (p.i >= ab) s.append(el('circle', { cx: p.x, cy: p.y, r: 4, fill: farbe(p.i) }));
}

export function schaltplanFeld(a: SchaltplanAsk): BaukastenFeld {
  const fest = a.fest ?? [], plaetze = a.plaetze ?? [];
  const leitungen: Leitung[] = [];
  const wahl: Record<string, string> = {};
  let start: string | null = null, fertig = false, blick = '', breite = '';
  const name = (id: string) => a.klemmen.find((k) => k.id === id)!.name;
  const hinweis = h('div', { class: 'setzen-hinweis', 'aria-live': 'polite' });
  const bild = h('div', { class: 'setzen-bild bk-tippbar sp-breit' });
  const knopf = (t: string, f: () => void) => { const b = h('button', { type: 'button', class: 'option' }, t); b.onclick = f; return b; };
  const wahlen = plaetze.map((p) => ({ p, b: p.optionen.map((o) => ({ o, b: knopf(o.label, () => { if (fertig) return; wahl[p.id] = o.id; neu(); }) })) }));
  const zurueck = knopf('Letzte Leitung löschen', () => { if (start) start = null; else leitungen.pop(); neu(); });
  const leeren = knopf('Alle Leitungen löschen', () => { leitungen.length = 0; start = null; neu(); });
  const root = h('div', { class: 'setzen baukasten' },
    ...wahlen.flatMap(({ p, b }) => [h('div', { class: 'pfeile-k' }, p.name), h('div', { class: 'optionen bk-platz' }, ...b.map((x) => x.b))]),
    hinweis, bild, h('div', { class: 'optionen bk-werkzeug bk-unten' }, zurueck, leeren));

  const gleich = (l: Leitung, x: string, y: string) => (l[0] === x && l[1] === y) || (l[0] === y && l[1] === x);
  function tippe(id: string) {
    if (fertig) return;
    if (!start) start = id;
    else if (start === id) start = null;
    else {
      const s = start, da = leitungen.findIndex((l) => gleich(l, s, id));
      if (da >= 0) leitungen.splice(da, 1); // gleiche Leitung nochmals: wegnehmen
      else if (!fest.some((l) => gleich(l, s, id))) leitungen.push([s, id]);
      start = null;
    }
    neu();
  }

  function neu() {
    wahlen.forEach(({ p, b }) => b.forEach(({ o, b: k }) => {
      k.setAttribute('aria-pressed', String(wahl[p.id] === o.id));
      if (fertig) {
        k.setAttribute('disabled', '');
        k.classList.toggle('richtig', p.richtig.includes(o.id));
        k.classList.toggle('falsch', wahl[p.id] === o.id && !p.richtig.includes(o.id));
      }
    }));
    hinweis.textContent = fertig ? '' : start
      ? `${name(start)} gewählt. Tippe jetzt den zweiten Anschluss an.`
      : `Tippe einen Anschluss an (blauer Kreis). Leitungen: ${leitungen.length}. Gleiches Paar nochmals antippen löscht die Leitung.`;
    const fokus = document.activeElement?.getAttribute?.('data-klemme');
    const svg = a.basis(wahl), alle = [...fest, ...leitungen];
    // nach dem Abschluss: Leitungen im falschen Netz rot, ausser der andere Plan funktioniert auch
    const gut = fertig && pruefeSchaltplan(leitungen, wahl, a).ok;
    const soll = netze(a.klemmen.map((k) => k.id), [...fest, ...a.soll]);
    zeichneLeitungen(svg, a, alle, fest.length, (i) => (!fertig ? ZIEL : gut || soll.get(alle[i][0]) === soll.get(alle[i][1]) ? GUT : SCHLECHT), 2.6);
    if (!fertig) for (const k of a.klemmen) {
      const an = start === k.id, x = k.x2 === undefined ? k.x : (k.x + k.x2) / 2;
      const g = el('g', { class: 'setzen-ziel bk-punkt', role: 'button', tabindex: '0', 'aria-label': k.name, 'aria-pressed': String(an), 'data-klemme': k.id });
      if (k.x2 !== undefined) g.append(el('line', { x1: k.x, y1: k.y, x2: k.x2, y2: k.y, stroke: ZIEL, 'stroke-width': an ? 9 : 7, 'stroke-opacity': an ? 0.6 : 0.22, 'stroke-linecap': 'round' }));
      g.append(el('circle', { cx: x, cy: k.y, r: k.x2 !== undefined ? 0.1 : an ? 9 : 5, fill: an ? ZIEL : '#fff', stroke: ZIEL, 'stroke-width': 2 }));
      g.addEventListener('keydown', (e) => { const t = (e as KeyboardEvent).key; if (t === 'Enter' || t === ' ') { e.preventDefault(); tippe(k.id); } });
      svg.append(g);
    }
    svg.addEventListener('click', (e) => {
      const m = svg.getScreenCTM?.();
      if (!m || fertig) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      const k = trefferKlemme(a.klemmen, p.x, p.y, 34, start);
      if (k) tippe(k.id);
    });
    // Ausschnitt nur einmal messen, damit das Bild beim Tippen nicht springt
    if (blick) { svg.setAttribute('viewBox', blick); svg.style.maxWidth = breite; svg.dataset.eingepasst = '1'; }
    bild.replaceChildren(svg);
    if (!blick) passend(svg);
    if (fokus) bild.querySelector<SVGGElement>(`[data-klemme="${fokus}"]`)?.focus();
  }
  function passend(svg: SVGSVGElement, n = 0) {
    requestAnimationFrame(() => {
      if (!svg.isConnected || blick) return;
      if (einpassen(svg, { rand: 16, begrenzen: true })) { blick = svg.getAttribute('viewBox') ?? ''; breite = svg.style.maxWidth; } else if (n < 20) passend(svg, n + 1);
    });
  }
  neu();
  return {
    el: root,
    pruefen: () => pruefeSchaltplan(leitungen, wahl, a),
    abschliessen() {
      fertig = true; start = null;
      root.querySelectorAll('button').forEach((b) => b.setAttribute('disabled', ''));
      neu();
    },
  };
}

export const loesungsWahl = (plaetze: Platz[] = []) => Object.fromEntries(plaetze.map((p) => [p.id, p.richtig[0]]));

/** Musterlösung: richtige Bauteile, gesuchte Leitungen grün. */
export function schaltplanLoesung(a: SchaltplanAsk): SVGSVGElement {
  const svg = a.basis(loesungsWahl(a.plaetze)), fest = a.fest ?? [];
  zeichneLeitungen(svg, a, [...fest, ...a.soll], fest.length, () => GUT, 2.6);
  return svg;
}
/** Kontrollbild für die Galerie: alle Anschlüsse sichtbar. */
export function schaltplanKontrolle(a: SchaltplanAsk): SVGSVGElement {
  const svg = a.basis(loesungsWahl(a.plaetze)), gesucht = new Set(sollNetze(a).flatMap((g) => g.ids));
  for (const k of a.klemmen) {
    const f = gesucht.has(k.id) ? ZIEL : C.GRAU;
    if (k.x2 !== undefined) line(svg, k.x, k.y, k.x2, k.y, { stroke: f, 'stroke-width': 7, 'stroke-opacity': 0.25 });
    else svg.append(el('circle', { cx: k.x, cy: k.y, r: 5, fill: '#fff', stroke: f, 'stroke-width': 2 }));
  }
  return svg;
}
