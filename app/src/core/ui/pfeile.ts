// Kraftpfeile setzen: Stelle im Bild antippen (z. B. ein Lager), dann Richtung und Grösse der Pfeile wählen.
// Wie «setzen» steht das Bild in der Antwort (ohne Lupe), damit Antippen nicht die Vergrösserung öffnet.
import type { PfeileAsk } from '../types';
import { pfeileLoesung } from '../pruefen';
import { einpassen } from '../draw/einpassen';
import { el } from '../draw/svg';
import { h } from './dom';

export interface PfeileFeld {
  el: HTMLElement;
  wert(): (number | null)[][];
  sperren(): void;
  /** richtige Pfeile zeigen */
  zeigen(): void;
}

const ZIEL = '#2563eb';

export function pfeileFeld(a: PfeileAsk): PfeileFeld {
  let aktiv = 0;
  let wahl: (number | null)[][] = a.stellen.map((s) => s.gruppen.map(() => null));
  let gesperrt = false;

  const svg = a.basis();
  const dyn = el('g', { class: 'pfeile-dyn' });
  const ziele = el('g', { class: 'setzen-ziele' });
  // Grösste Pfeile und Lösung unsichtbar zeichnen, damit der Bildausschnitt für alle Wahlen passt.
  const mass = el('g', { opacity: 0, 'pointer-events': 'none', 'aria-hidden': 'true' });
  svg.append(mass, dyn, ziele);
  a.vorschau(mass, a.stellen.map((s) => s.gruppen.map((g) => g.opts.length - 1)));
  a.vorschau(mass, pfeileLoesung(a));

  const huelle = h('div', { class: 'setzen-bild' }, svg);
  const mehrere = a.stellen.length > 1;
  const stellenKnoepfe = a.stellen.map((s, i) => {
    const k = h('button', { type: 'button', class: 'option', 'aria-pressed': 'false' }, s.name);
    k.onclick = () => { aktiv = i; neu(); };
    return k;
  });
  const hinweis = h('div', { class: 'setzen-hinweis' });
  const panel = h('div', { class: 'pfeile-panel' });
  const root = h(
    'div',
    { class: 'setzen pfeile' },
    hinweis,
    huelle,
    mehrere ? h('div', { class: 'optionen pfeile-stellen' }, ...stellenKnoepfe) : null,
    panel,
  );

  function einpassenVersuch(n = 0) {
    if (einpassen(svg, { rand: 16, begrenzen: true })) return;
    if (n < 20) requestAnimationFrame(() => einpassenVersuch(n + 1));
  }
  requestAnimationFrame(() => einpassenVersuch());

  /** gilt die Gruppe j der Stelle i gerade (nurWenn erfüllt)? */
  const sichtbar = (i: number, j: number) => {
    const g = a.stellen[i].gruppen[j];
    return g.nurWenn === undefined || !!wahl[i][g.nurWenn];
  };
  const fertigAn = (i: number) => a.stellen[i].gruppen.every((_, j) => !sichtbar(i, j) || wahl[i][j] !== null);

  function neu() {
    hinweis.textContent = gesperrt
      ? ''
      : mehrere
        ? 'Tippe eine Stelle im Bild an (blauer Kreis). Wähle darunter die Pfeile. Dann die nächste Stelle.'
        : 'Wähle unter dem Bild die Pfeile. Sie erscheinen sofort im Bild.';
    stellenKnoepfe.forEach((k, i) => {
      k.setAttribute('aria-pressed', String(i === aktiv));
      k.textContent = `${a.stellen[i].name}${fertigAn(i) ? ' ✓' : ''}`;
    });
    dyn.replaceChildren();
    a.vorschau(dyn, wahl);
    ziele.replaceChildren();
    if (!gesperrt) {
      a.stellen.forEach((s, i) => {
        const an = i === aktiv;
        const g = el('g', { class: 'setzen-ziel', role: 'button', tabindex: '0', 'aria-label': s.name, 'aria-pressed': String(an) });
        g.append(
          el('circle', { cx: s.x, cy: s.y, r: 22, fill: 'transparent' }),
          el('circle', { cx: s.x, cy: s.y, r: 12, fill: an ? ZIEL : 'rgb(37 99 235 / 0.12)', stroke: ZIEL, 'stroke-width': 2, 'stroke-dasharray': an ? '' : '4 3' }),
        );
        const waehle = () => { aktiv = i; neu(); };
        g.addEventListener('click', waehle);
        g.addEventListener('keydown', (e) => {
          const k = (e as KeyboardEvent).key;
          if (k === 'Enter' || k === ' ') { e.preventDefault(); waehle(); }
        });
        ziele.append(g);
      });
    }
    // Auswahl für die aktive Stelle
    const s = a.stellen[aktiv];
    const teile: Node[] = mehrere ? [h('div', { class: 'pfeile-titel' }, s.name)] : [];
    s.gruppen.forEach((g, j) => {
        if (!sichtbar(aktiv, j)) return;
        const knoepfe = g.opts.map((o, x) => {
          const b = h('button', { type: 'button', class: 'option', 'aria-pressed': String(wahl[aktiv][j] === x) }, o);
          if (gesperrt) b.setAttribute('disabled', '');
          b.onclick = () => {
            if (gesperrt) return;
            wahl[aktiv][j] = x;
            neu();
          };
          return b;
        });
        teile.push(h('div', { class: 'pfeile-gruppe' }, h('div', { class: 'pfeile-k' }, g.k), h('div', { class: 'optionen pfeile-opts' }, ...knoepfe)));
    });
    panel.replaceChildren(...teile);
  }
  neu();

  return {
    el: root,
    wert: () => wahl.map((w, i) => w.map((x, j) => (sichtbar(i, j) ? x : null))),
    sperren() {
      gesperrt = true;
      stellenKnoepfe.forEach((b) => b.removeAttribute('disabled'));
      neu();
    },
    zeigen() {
      wahl = pfeileLoesung(a);
      neu();
    },
  };
}
