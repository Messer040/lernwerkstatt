// Pfeil und Bezugsdreiecke setzen: Orte im Bild antippen. Eigenes Bild in der Antwort (ohne Lupe),
// damit Antippen nicht die Vergrösserung öffnet.
import type { Ort } from '../gps';
import type { SetzenAsk } from '../types';
import { einpassen } from '../draw/einpassen';
import { el } from '../draw/svg';
import { h } from './dom';

export interface SetzenFeld {
  el: HTMLElement;
  wert(): { pfeil: string | null; bezuege: (string | null)[] };
  sperren(): void;
  /** richtige Orte zeigen */
  zeigen(): void;
}

const ZIEL = '#2563eb';

export function setzenFeld(a: SetzenAsk): SetzenFeld {
  /** -1 = Pfeil, sonst Index des Bezugs */
  let modus = -1;
  let pfeil: Ort | null = null;
  const bezuege: (Ort | null)[] = a.bezuege.map(() => null);
  let gesperrt = false;

  const svg = a.basis();
  const dyn = el('g', { class: 'setzen-dyn' });
  const ziele = el('g', { class: 'setzen-ziele' });
  // Alle möglichen Vorschauen einmal unsichtbar zeichnen, damit der Bildausschnitt für alle passt.
  const mass = el('g', { opacity: 0, 'pointer-events': 'none', 'aria-hidden': 'true' });
  a.pfeilOrte.forEach((o) => a.vorschau(mass, o, []));
  a.bezuege.forEach((b, i) => b.orte.forEach((o) => a.vorschau(mass, null, a.bezuege.map((_, j) => (j === i ? o : null)))));
  svg.append(mass, dyn, ziele);

  const huelle = h('div', { class: 'setzen-bild' }, svg);
  const knoepfe = [
    { m: -1, t: 'Hinweispfeil setzen' },
    ...a.bezuege.map((b, i) => ({ m: i, t: `Bezug ${b.name} setzen` })),
  ].map(({ m, t }) => {
    const k = h('button', { type: 'button', class: 'option', 'aria-pressed': 'false' }, t);
    k.onclick = () => { modus = m; neu(); };
    return { m, k };
  });
  const hinweis = h('div', { class: 'setzen-hinweis' });
  const root = h(
    'div',
    { class: 'setzen' },
    a.bezuege.length ? h('div', { class: 'optionen' }, ...knoepfe.map((x) => x.k)) : null,
    hinweis,
    huelle,
  );

  function einpassenVersuch(n = 0) {
    if (einpassen(svg, { rand: 16, begrenzen: true })) return;
    if (n < 20) requestAnimationFrame(() => einpassenVersuch(n + 1));
  }
  requestAnimationFrame(() => einpassenVersuch());

  function neu() {
    knoepfe.forEach(({ m, k }) => k.setAttribute('aria-pressed', String(m === modus)));
    hinweis.textContent = gesperrt
      ? ''
      : modus < 0
        ? 'Tippe den Kreis an, wo der Pfeil der Hinweislinie hingehört.'
        : `Tippe den Kreis an, wo das Bezugsdreieck ${a.bezuege[modus].name} hingehört.`;
    dyn.replaceChildren();
    a.vorschau(dyn, pfeil, bezuege);
    ziele.replaceChildren();
    if (gesperrt) {
      a.fertig?.(dyn);
      return;
    }
    const orte = modus < 0 ? a.pfeilOrte : a.bezuege[modus].orte;
    const gewaehlt = modus < 0 ? pfeil : bezuege[modus];
    orte.forEach((o, i) => {
      const an = gewaehlt?.id === o.id;
      const g = el('g', { class: 'setzen-ziel', role: 'button', tabindex: '0', 'aria-label': `Ort ${i + 1}`, 'aria-pressed': String(an) });
      g.append(
        el('circle', { cx: o.x, cy: o.y, r: 22, fill: 'transparent' }),
        el('circle', { cx: o.x, cy: o.y, r: 12, fill: an ? ZIEL : 'rgb(37 99 235 / 0.12)', stroke: ZIEL, 'stroke-width': 2, 'stroke-dasharray': an ? '' : '4 3' }),
      );
      const waehle = () => {
        if (gesperrt) return;
        if (modus < 0) pfeil = an ? null : o;
        else bezuege[modus] = an ? null : o;
        // nach einer Wahl zum nächsten offenen Schritt wechseln
        if (!an) {
          const offen = bezuege.findIndex((b) => !b);
          if (offen >= 0) modus = offen;
          else if (!pfeil) modus = -1;
        }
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
    wert: () => ({ pfeil: pfeil?.id ?? null, bezuege: bezuege.map((b) => b?.id ?? null) }),
    sperren() {
      gesperrt = true;
      root.querySelectorAll('button').forEach((b) => b.setAttribute('disabled', ''));
      neu();
    },
    zeigen() {
      pfeil = a.pfeilOrte.find((o) => o.id === a.pfeil) ?? null;
      a.bezuege.forEach((b, i) => (bezuege[i] = b.orte.find((o) => o.id === b.richtig) ?? null));
      neu();
    },
  };
}
