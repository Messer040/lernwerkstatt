// Bild-Erklärung: Bild baut sich in Schritten auf (Abspielen, Schritt weiter, Von vorn),
// dann «So liest du das Bild», «Ein Bild aus dem Alltag», «Typische Falle», «Für den Test».
import type { Erklaerung } from '../types';
import { h, tiefstellen } from './dom';
import { inhaltRahmen, zeilenRuecken } from '../draw/einpassen';

export function stepper(e: Erklaerung): HTMLElement {
  const s = e.schritte;
  const halter = h('div', { class: 'bild' });
  const cap = h('p', { class: 'cap', 'aria-live': 'polite' });
  const bPlay = h('button', { type: 'button', class: 'knopf haupt' }, '▶ Abspielen');
  const bZurueck = h('button', { type: 'button', class: 'knopf' }, '← Zurück');
  const bWeiter = h('button', { type: 'button', class: 'knopf' }, 'Weiter →');
  const bVorn = h('button', { type: 'button', class: 'knopf text' }, 'Von vorn');
  let i = 0;
  let tm: ReturnType<typeof setTimeout> | null = null;
  // Gleiches Bild wie im Schritt davor: nicht neu zeichnen (Zufallsbilder bleiben ruhig)
  let letztesBild: (() => SVGSVGElement) | undefined;
  // Ein gemeinsamer Ausschnitt für alle Schritte: Rahmen aller Schrittbilder zusammen.
  // So sind die Bilder am Handy gross und der Ausschnitt springt nicht von Schritt zu Schritt.
  let rahmen: [number, number, number, number] | null = null;
  const messen = () => {
    if (rahmen || !halter.isConnected) return;
    const alte = Array.from(halter.childNodes);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const f of new Set(s.map((x) => x.bild).filter(Boolean) as (() => SVGSVGElement)[])) {
      const svg = f();
      halter.replaceChildren(svg);
      const r = inhaltRahmen(svg);
      if (r) { x0 = Math.min(x0, r[0]); y0 = Math.min(y0, r[1]); x1 = Math.max(x1, r[2]); y1 = Math.max(y1, r[3]); }
    }
    halter.replaceChildren(...alte);
    if (isFinite(x0)) rahmen = [x0 - 14, y0 - 14, x1 + 14, y1 + 14];
  };
  const anwenden = () => {
    const svg = halter.querySelector('svg');
    if (!svg || !rahmen) return;
    zeilenRuecken(svg);
    const r = (v: number) => Math.round(v * 10) / 10;
    svg.setAttribute('viewBox', `${r(rahmen[0])} ${r(rahmen[1])} ${r(rahmen[2] - rahmen[0])} ${r(rahmen[3] - rahmen[1])}`);
    svg.dataset.eingepasst = '1';
  };
  const zeige = () => {
    const b = s[i].bild;
    if (b !== letztesBild || !halter.firstChild) {
      halter.replaceChildren(...(b ? [b()] : []));
      letztesBild = b;
    }
    messen();
    anwenden();
    halter.hidden = !b;
    cap.innerHTML = `<b>Schritt ${i + 1} von ${s.length}:</b> ${s[i].cap}`;
    tiefstellen(cap);
    bWeiter.toggleAttribute('disabled', i >= s.length - 1);
    bZurueck.toggleAttribute('disabled', i <= 0);
  };
  const stop = () => {
    if (tm) clearTimeout(tm);
    tm = null;
    bPlay.textContent = '▶ Abspielen';
  };
  bPlay.onclick = () => {
    if (tm) return stop();
    if (i >= s.length - 1) i = 0;
    zeige();
    bPlay.textContent = '❚❚ Pause';
    // Lesezeit nach Textlänge: lange Schritte bleiben länger stehen
    const naechster = () => {
      tm = setTimeout(() => {
        i++;
        zeige();
        if (i >= s.length - 1) stop();
        else naechster();
      }, Math.min(9000, 1600 + (cap.textContent ?? '').length * 45));
    };
    naechster();
  };
  bWeiter.onclick = () => {
    stop();
    if (i < s.length - 1) i++;
    zeige();
  };
  bZurueck.onclick = () => {
    stop();
    if (i > 0) i--;
    zeige();
  };
  bVorn.onclick = () => {
    stop();
    i = 0;
    zeige();
  };
  const w = h('div', { class: 'stepper' }, halter, cap, h('div', { class: 'knoepfe' }, bPlay, h('div', { class: 'schritt-nav' }, bZurueck, bWeiter), bVorn));
  zeige();
  // Erst im Dokument lässt sich der Inhalt messen.
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => { messen(); anwenden(); });
  return w;
}

export function erklaerungBox(e: Erklaerung): HTMLElement {
  const box = (titel: string, inhalt: HTMLElement, cls = '') => h('div', { class: `ebox ${cls}` }, h('b', {}, titel), inhalt);
  const d = h(
    'section',
    { class: 'erklaerung' },
    h('h3', {}, 'Bild-Erklärung'),
    stepper(e),
    box('So liest du das Bild', h('ul', {}, ...e.lesen.map((x) => h('li', { html: x })))),
    box('Ein Bild aus dem Alltag', h('p', { html: e.alltag })),
    e.falle ? box('Typische Falle', h('p', { html: e.falle })) : null,
    box('Für den Test', h('p', { html: e.test }), 'test'),
  );
  tiefstellen(d);
  return d;
}
