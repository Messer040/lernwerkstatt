// Pfeil und Bezugsdreieck setzen: Orte im Bild antippen. Eigenes Bild in der Antwort (ohne Lupe),
// damit Antippen nicht die Vergrösserung öffnet.
import type { Ort } from '../gps';
import type { SetzenAsk } from '../types';
import { einpassen } from '../draw/einpassen';
import { el } from '../draw/svg';
import { h } from './dom';

export interface SetzenFeld {
  el: HTMLElement;
  wert(): { pfeil: string | null; bezug: string | null };
  sperren(): void;
  /** richtige Orte zeigen */
  zeigen(): void;
}

const ZIEL = '#2563eb';

export function setzenFeld(a: SetzenAsk): SetzenFeld {
  let modus: 'pfeil' | 'bezug' = 'pfeil';
  let pfeil: Ort | null = null;
  let bezug: Ort | null = null;
  let gesperrt = false;

  const svg = a.basis();
  const dyn = el('g', { class: 'setzen-dyn' });
  const ziele = el('g', { class: 'setzen-ziele' });
  // Alle möglichen Vorschauen einmal zeichnen, damit der Bildausschnitt für alle passt; dann unsichtbar lassen.
  const mass = el('g', { opacity: 0, 'pointer-events': 'none', 'aria-hidden': 'true' });
  a.pfeilOrte.forEach((o) => a.vorschau(mass, o, null));
  a.bezugOrte.forEach((o) => a.vorschau(mass, null, o));
  svg.append(mass, dyn, ziele);

  const huelle = h('div', { class: 'setzen-bild' }, svg);
  const kPfeil = h('button', { type: 'button', class: 'option', 'aria-pressed': 'true' }, 'Pfeil setzen');
  const kBezug = h('button', { type: 'button', class: 'option', 'aria-pressed': 'false' }, `Bezug ${a.bezugName ?? ''} setzen`);
  kPfeil.onclick = () => { modus = 'pfeil'; neu(); };
  kBezug.onclick = () => { modus = 'bezug'; neu(); };
  const hinweis = h('div', { class: 'setzen-hinweis' });
  const root = h('div', { class: 'setzen' }, a.bezug ? h('div', { class: 'optionen' }, kPfeil, kBezug) : null, hinweis, huelle);

  function einpassenVersuch(n = 0) {
    if (einpassen(svg, { rand: 16, begrenzen: true })) return;
    if (n < 20) requestAnimationFrame(() => einpassenVersuch(n + 1));
  }
  requestAnimationFrame(() => einpassenVersuch());

  function neu() {
    kPfeil.setAttribute('aria-pressed', String(modus === 'pfeil'));
    kBezug.setAttribute('aria-pressed', String(modus === 'bezug'));
    hinweis.textContent = gesperrt
      ? ''
      : modus === 'pfeil'
        ? 'Tippe den Kreis an, wo der Pfeil der Hinweislinie hingehört.'
        : `Tippe den Kreis an, wo das Bezugsdreieck ${a.bezugName ?? ''} hingehört.`;
    dyn.replaceChildren();
    a.vorschau(dyn, pfeil, bezug);
    ziele.replaceChildren();
    if (gesperrt) return;
    const orte = modus === 'pfeil' ? a.pfeilOrte : a.bezugOrte;
    const gewaehlt = modus === 'pfeil' ? pfeil : bezug;
    orte.forEach((o, i) => {
      const an = gewaehlt?.id === o.id;
      const g = el('g', { class: 'setzen-ziel', role: 'button', tabindex: '0', 'aria-label': `Ort ${i + 1}`, 'aria-pressed': String(an) });
      g.append(
        el('circle', { cx: o.x, cy: o.y, r: 22, fill: 'transparent' }),
        el('circle', { cx: o.x, cy: o.y, r: 12, fill: an ? ZIEL : 'rgb(37 99 235 / 0.12)', stroke: ZIEL, 'stroke-width': 2, 'stroke-dasharray': an ? '' : '4 3' }),
      );
      const waehle = () => {
        if (gesperrt) return;
        if (modus === 'pfeil') pfeil = an ? null : o;
        else bezug = an ? null : o;
        // nach dem Pfeil direkt zum Bezug wechseln
        if (modus === 'pfeil' && pfeil && a.bezug && !bezug) modus = 'bezug';
        neu();
      };
      g.addEventListener('click', waehle);
      g.addEventListener('keydown', (e) => {
        const k = (e as KeyboardEvent).key;
        if (k === 'Enter' || k === ' ') { e.preventDefault(); waehle(); }
      });
      ziele.append(g);
    });
  }
  neu();

  return {
    el: root,
    wert: () => ({ pfeil: pfeil?.id ?? null, bezug: bezug?.id ?? null }),
    sperren() {
      gesperrt = true;
      root.querySelectorAll('button').forEach((b) => b.setAttribute('disabled', ''));
      neu();
    },
    zeigen() {
      pfeil = a.pfeilOrte.find((o) => o.id === a.pfeil) ?? null;
      bezug = a.bezugOrte.find((o) => o.id === a.bezug) ?? null;
      neu();
    },
  };
}
