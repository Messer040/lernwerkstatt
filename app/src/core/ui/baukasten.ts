// Zeichnungs-Baukasten: Felder zum Antippen (Masse setzen, Fehler antippen, Kanten ergänzen) und Punkteliste.
// Das Bild steht in der Antwort (ohne Lupe), damit Antippen nicht die Vergrösserung öffnet.
import type { FehlerbildAsk, KantenArt, KantenAsk, MasseAsk, MassLage, SchaltplanAsk } from '../types';
import { isSchaltplan } from '../schaltplan';
import { isZeichnen, type ZeichnenAsk } from '../zeichnen';
import { zeichnenKontrolle, zeichnenLoesung } from '../draw/zeichenblatt';
import { zeichnenFeld } from './zeichnen';
import { schaltplanFeld, schaltplanKontrolle, schaltplanLoesung } from './schaltplan';
import type { Teil, Urteil } from '../pruefen';
import {
  abstandStelle, bewerteStriche, isFehlerbild, isMasse, masseLoesung, pruefeFehlerbild, pruefeKanten, pruefeMasse, sollStrich, tippPunkt, trefferStelle, type Strich,
} from '../baukasten';
import { einpassen } from '../draw/einpassen';
import { C, LB, LINIENELEMENT, el, line, massH, massV, strichpunkt } from '../draw/svg';
import { h } from './dom';

export interface BaukastenFeld {
  el: HTMLElement;
  pruefen(): Urteil;
  /** nach dem Abschluss: sperren, eigene Antwort einfärben und Fehlendes zeigen */
  abschliessen(): void;
}

const ZIEL = '#2563eb', GUT = '#15803d', SCHLECHT = '#c8281e';

/** Ebene im Bild, in die alle Zeichenbausteine (massH, line …) zeichnen können. */
function ebene(svg: SVGSVGElement, a: Record<string, string | number> = {}): SVGSVGElement {
  const g = el('g', { 'data-mid': svg.getAttribute('data-mid') ?? '', ...a });
  svg.append(g);
  return g as unknown as SVGSVGElement;
}

/** Zeichnet ein Mass an seine Lage. label leer = nur Masslinie. */
export function zeichneMass(s: SVGSVGElement, l: MassLage, label: string) {
  if (l.art === 'h') massH(s, l.x1, l.x2, l.y, label, l.ya, l.yb, { aussen: l.aussen });
  else if (l.art === 'v') massV(s, l.y1, l.y2, l.x, label, l.xa);
  else l.zeichne(s, label);
  // Masszahl am Handy lesbar (mind. 9 px bei 390 px Breite)
  s.querySelectorAll('text').forEach((t) => { if (Number(t.getAttribute('font-size') ?? 0) < 18) t.setAttribute('font-size', '18'); });
}

/** Färbt alles in einer Gruppe um (Linien und Text). */
function faerbe(g: Element, farbe: string) {
  g.querySelectorAll('line,path,polyline,circle').forEach((e) => e.setAttribute('stroke', farbe));
  g.querySelectorAll('text').forEach((e) => { e.setAttribute('fill', farbe); e.setAttribute('font-weight', '600'); });
}

export function zeichneStrich(s: SVGSVGElement, l: Strich, farbe: string = C.INK) {
  const [x1, y1] = l.von, [x2, y2] = l.bis, r = Math.hypot(x2 - x1, y2 - y1);
  const dash = l.art === 'strich' ? `${LINIENELEMENT.strich} ${LINIENELEMENT.luecke + 1}` : l.art === 'mitte' ? strichpunkt(l.kreis ? 2 * Math.PI * r : r, { zu: l.kreis }) : 'none';
  const o = { stroke: farbe, 'stroke-width': l.art === 'breit' ? LB.breit + 0.4 : LB.schmal + 0.4, 'stroke-dasharray': dash, 'stroke-linecap': 'butt' };
  if (l.kreis) s.append(el('circle', { cx: x1, cy: y1, r, fill: 'none', ...o }));
  else line(s, x1, y1, x2, y2, o);
}

/** belegt = unsichtbar, damit der Kreis die Masszahl nicht verdeckt. */
function tippKreis(x: number, y: number, name: string, an: boolean, waehle: () => void, belegt = false): SVGGElement {
  const g = el('g', { class: 'setzen-ziel', role: 'button', tabindex: '0', 'aria-label': name, 'aria-pressed': String(an) });
  g.append(
    el('circle', { cx: x, cy: y, r: 22, fill: 'transparent' }),
    el('circle', { cx: x, cy: y, r: 12, fill: belegt ? 'transparent' : 'rgb(37 99 235 / 0.14)', stroke: belegt ? 'transparent' : ZIEL, 'stroke-width': 2, 'stroke-dasharray': '4 3' }),
  );
  g.addEventListener('click', waehle);
  tastatur(g, waehle);
  return g;
}
function tastatur(g: Element, waehle: () => void) {
  g.addEventListener('keydown', (e) => {
    const k = (e as KeyboardEvent).key;
    if (k === 'Enter' || k === ' ') { e.preventDefault(); waehle(); }
  });
}

/** Klick im Bild → Bildkoordinaten. */
function ort(svg: SVGSVGElement, e: MouseEvent): [number, number] | null {
  const m = svg.getScreenCTM?.();
  if (!m) return null;
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
  return [p.x, p.y];
}

function passend(svg: SVGSVGElement, n = 0) {
  if (einpassen(svg, { rand: 16, begrenzen: true })) return;
  if (n < 20) requestAnimationFrame(() => passend(svg, n + 1));
}

const knopf = (t: string, f: () => void, klasse = 'option') => {
  const b = h('button', { type: 'button', class: klasse }, t);
  b.onclick = f;
  return b;
};

// ---------- Masse setzen ----------
export function masseFeld(a: MasseAsk): BaukastenFeld {
  const wahl: Record<string, string | null> = {};
  let aktiv = 0, fertig = false;
  const svg = a.basis();
  const geist = ebene(svg, { opacity: 0.3, 'pointer-events': 'none' });
  const mass = ebene(svg, { opacity: 0, 'pointer-events': 'none', 'aria-hidden': 'true' });
  a.orte.forEach((o) => { zeichneMass(mass, o.lage, '00'); });
  const dyn = ebene(svg, { 'pointer-events': 'none' });
  const ziele = ebene(svg);
  const hinweis = h('div', { class: 'setzen-hinweis', 'aria-live': 'polite' });
  const knoepfe = a.masse.map((m, i) => knopf('', () => { aktiv = i; neu(); }));
  const root = h('div', { class: 'setzen baukasten' }, h('div', { class: 'optionen bk-masse' }, ...knoepfe), hinweis, h('div', { class: 'setzen-bild' }, svg));
  requestAnimationFrame(() => passend(svg));

  const besitzer = (id: string) => a.masse.findIndex((m) => wahl[m.id] === id);

  function neu() {
    knoepfe.forEach((b, i) => {
      const m = a.masse[i];
      b.textContent = `${m.label}${m.name ? ` ${m.name}` : ''}${wahl[m.id] ? ' ✓' : ''}`;
      b.setAttribute('aria-pressed', String(!fertig && i === aktiv));
    });
    hinweis.textContent = fertig ? '' : `Tippe den Kreis an, wo das Mass ${a.masse[aktiv].label} hingehört. Nochmals antippen nimmt es weg.`;
    geist.replaceChildren(); dyn.replaceChildren(); ziele.replaceChildren();
    if (!fertig) for (const o of a.orte) if (besitzer(o.id) < 0) zeichneMass(geist, o.lage, '');
    faerbe(geist, ZIEL);
    for (const m of a.masse) {
      const o = a.orte.find((x) => x.id === wahl[m.id]);
      if (!o) continue;
      const g = ebene(dyn);
      zeichneMass(g, o.lage, m.label);
      if (fertig) faerbe(g, m.richtig.includes(o.id) ? GUT : SCHLECHT);
    }
    if (fertig) return;
    a.orte.forEach((o, n) => {
      const [x, y] = tippPunkt(o), wer = besitzer(o.id);
      ziele.append(tippKreis(x, y, `Ort ${n + 1}${wer >= 0 ? `, belegt mit ${a.masse[wer].label}` : ''}`, wer === aktiv, () => {
        if (wer >= 0) {
          // belegten Ort antippen: Mass wegnehmen und gleich neu setzen können
          wahl[a.masse[wer].id] = null;
          aktiv = wer;
        } else {
          wahl[a.masse[aktiv].id] = o.id;
          const naechstes = a.masse.findIndex((m, i) => i > aktiv && !wahl[m.id]), offen = a.masse.findIndex((m) => !wahl[m.id]);
          if (naechstes >= 0) aktiv = naechstes;
          else if (offen >= 0) aktiv = offen;
        }
        neu();
      }, wer >= 0));
    });
  }
  neu();
  return {
    el: root,
    pruefen: () => pruefeMasse(wahl, a),
    abschliessen() {
      fertig = true;
      knoepfe.forEach((b) => b.setAttribute('disabled', ''));
      neu();
    },
  };
}

// ---------- Fehler antippen ----------
export function fehlerbildFeld(a: FehlerbildAsk): BaukastenFeld {
  const wahl = new Map<string, number | null>();
  /** angetippter Ort, wenn eine Stelle mehrere hat (auch) */
  const wo = new Map<string, { x: number; y: number; x2?: number; y2?: number }>();
  let aktiv: string | null = null, fertig = false;
  const anzahl = a.stellen.filter((s) => s.fehler).length;
  const svg = a.basis();
  const dyn = ebene(svg);
  const fokus = ebene(svg);
  const hinweis = h('div', { class: 'setzen-hinweis', 'aria-live': 'polite' });
  const panel = h('div', { class: 'pfeile-panel' });
  const root = h('div', { class: 'setzen baukasten' }, hinweis, h('div', { class: 'setzen-bild bk-tippbar' }, svg), panel);
  requestAnimationFrame(() => passend(svg));

  const tippe = (id: string) => {
    if (fertig) return;
    // zuerst nur auswählen, beim zweiten Antippen wegnehmen
    if (!wahl.has(id)) { wahl.set(id, null); aktiv = id; } else if (aktiv === id || !a.gruende) { wahl.delete(id); aktiv = [...wahl.keys()].pop() ?? null; } else aktiv = id;
    neu();
  };
  svg.addEventListener('click', (e) => {
    if (fertig) return;
    const p = ort(svg, e);
    const s = p && trefferStelle(a.stellen, p[0], p[1]);
    if (s) {
      if (!wahl.has(s.id)) {
        const orte = [{ x: s.x, y: s.y, x2: s.x2, y2: s.y2 }, ...(s.auch ?? []).map(([x, y, x2, y2]) => ({ x, y, x2, y2 }))];
        wo.set(s.id, orte.reduce((a, b) => (abstandStelle(b, p![0], p![1]) < abstandStelle(a, p![0], p![1]) ? b : a)));
      }
      tippe(s.id);
    }
    else hinweis.textContent = 'Hier ist nichts zum Markieren. Tippe genauer auf eine Linie, ein Mass oder ein Symbol.';
  });
  // Tastatur und Vorlesen: jede Stelle ist auch einzeln erreichbar (unsichtbar)
  a.stellen.forEach((s) => {
    const x = (s.x + (s.x2 ?? s.x)) / 2, y = (s.y + (s.y2 ?? s.y)) / 2;
    const g = el('g', { class: 'setzen-ziel bk-stelle', role: 'button', tabindex: '0', 'aria-label': s.name, 'pointer-events': 'none' });
    g.append(el('circle', { cx: x, cy: y, r: 18, fill: 'none', stroke: 'transparent' }));
    tastatur(g, () => tippe(s.id));
    fokus.append(g);
  });

  function neu() {
    hinweis.textContent = fertig ? '' : `${anzahl === 1 ? 'Ein Fehler ist' : `${anzahl} Fehler sind`} versteckt. Markiert: ${wahl.size}. Nochmals antippen nimmt die Markierung weg.`;
    dyn.replaceChildren();
    const nr = [...wahl.keys()];
    for (const s of a.stellen) {
      const da = wahl.has(s.id);
      if (!da && !(fertig && s.fehler)) continue;
      const farbe = !fertig ? (s.id === aktiv ? ZIEL : C.F) : s.fehler ? GUT : SCHLECHT;
      const o = wo.get(s.id) ?? s, x2 = o.x2 ?? o.x, y2 = o.y2 ?? o.y, r = 15;
      const l = Math.hypot(x2 - o.x, y2 - o.y), w = (Math.atan2(y2 - o.y, x2 - o.x) * 180) / Math.PI;
      // Langloch um die Stelle: Kreis bei einem Punkt, längliche Form bei einer Strecke
      dyn.append(el('rect', {
        x: o.x - r, y: o.y - r, width: l + 2 * r, height: 2 * r, rx: r, transform: `rotate(${w.toFixed(1)} ${o.x} ${o.y})`,
        fill: farbe, 'fill-opacity': 0.12, stroke: farbe, 'stroke-width': 2.6, 'stroke-dasharray': da ? 'none' : '6 4',
      }));
    }
    const teile: Node[] = [];
    if (nr.length) {
      const name = (id: string) => a.stellen.find((s) => s.id === id)!.name;
      teile.push(h('div', { class: 'optionen pfeile-stellen' }, ...nr.map((id) => {
        const b = knopf(`${name(id)}${a.gruende && wahl.get(id) !== null ? ' ✓' : ''}`, () => { aktiv = id; neu(); });
        b.setAttribute('aria-pressed', String(id === aktiv));
        return b;
      })));
      if (a.gruende && aktiv) {
        const id = aktiv;
        teile.push(h('div', { class: 'pfeile-k' }, `Was ist falsch bei «${name(id)}»?`), h('div', { class: 'optionen' }, ...a.gruende.map((g, i) => {
          const b = knopf(g, () => { if (fertig) return; wahl.set(id, i); neu(); });
          b.setAttribute('aria-pressed', String(wahl.get(id) === i));
          if (fertig) b.setAttribute('disabled', '');
          return b;
        })));
      }
    }
    panel.replaceChildren(...teile);
  }
  neu();
  return {
    el: root,
    pruefen: () => pruefeFehlerbild(Object.fromEntries(wahl), a),
    abschliessen() { fertig = true; neu(); },
  };
}

// ---------- Kanten ergänzen ----------
export const ARTNAME: Record<KantenArt, string> = { breit: 'Sichtbare Kante', strich: 'Verdeckte Kante', mitte: 'Mittellinie' };
export function kantenFeld(a: KantenAsk): BaukastenFeld {
  const arten = a.arten ?? ['breit'];
  let art = arten[0], kreis = false, fertig = false;
  let start: [number, number] | null = null;
  const striche: Strich[] = [];
  const svg = a.basis();
  const dyn = ebene(svg, { 'pointer-events': 'none' });
  const ziele = ebene(svg);
  const hinweis = h('div', { class: 'setzen-hinweis', 'aria-live': 'polite' });
  const artKnoepfe = arten.map((x) => ({ x, b: knopf(ARTNAME[x], () => { art = x; neu(); }) }));
  const formKnoepfe = [false, true].map((x) => ({ x, b: knopf(x ? 'Kreis' : 'Gerade', () => { kreis = x; start = null; neu(); }) }));
  const zurueck = knopf('Letzte Linie löschen', () => { if (start) start = null; else striche.pop(); neu(); });
  const leeren = knopf('Alles löschen', () => { striche.length = 0; start = null; neu(); });
  const root = h('div', { class: 'setzen baukasten' },
    arten.length > 1 ? h('div', { class: 'optionen bk-werkzeug' }, ...artKnoepfe.map((k) => k.b)) : null,
    a.kreis ? h('div', { class: 'optionen bk-werkzeug' }, ...formKnoepfe.map((k) => k.b)) : null,
    hinweis, h('div', { class: 'setzen-bild bk-tippbar' }, svg),
    h('div', { class: 'optionen bk-werkzeug bk-unten' }, zurueck, leeren));
  requestAnimationFrame(() => passend(svg));

  const gleich = (p: [number, number], q: [number, number]) => p[0] === q[0] && p[1] === q[1];
  const tippe = (p: [number, number]) => {
    if (fertig) return;
    if (!start) start = p;
    else if (gleich(start, p)) start = null;
    else {
      const neuer: Strich = { von: start, bis: p, art, ...(kreis ? { kreis: true } : {}) };
      // dieselbe Linie nochmals (auch mit anderer Linienart) ersetzt die alte
      const alt = striche.findIndex((s) => !!s.kreis === kreis && ((gleich(s.von, neuer.von) && gleich(s.bis, neuer.bis)) || (!kreis && gleich(s.von, neuer.bis) && gleich(s.bis, neuer.von))));
      if (alt >= 0) striche.splice(alt, 1);
      striche.push(neuer);
      start = null;
    }
    neu();
  };
  // Nächster Punkt zählt, auch wenn man knapp daneben tippt
  svg.addEventListener('click', (e) => {
    const p = ort(svg, e);
    if (!p || fertig) return;
    let best: [number, number] | null = null, d = 34;
    for (const q of a.punkte) { const x = Math.hypot(q[0] - p[0], q[1] - p[1]); if (x < d) { d = x; best = q; } }
    if (best) tippe(best);
  });

  function neu() {
    artKnoepfe.forEach(({ x, b }) => b.setAttribute('aria-pressed', String(x === art)));
    formKnoepfe.forEach(({ x, b }) => b.setAttribute('aria-pressed', String(x === kreis)));
    hinweis.textContent = fertig ? '' : start
      ? (kreis ? 'Jetzt einen Punkt auf dem Kreis antippen.' : 'Jetzt den Endpunkt antippen.')
      : (kreis ? 'Tippe den Mittelpunkt des Kreises an.' : `Tippe den Anfangspunkt einer fehlenden Linie an. Gezeichnet: ${striche.length}.`);
    dyn.replaceChildren(); ziele.replaceChildren();
    if (fertig) {
      const u = bewerteStriche(striche, a);
      a.soll.forEach((k) => zeichneStrich(dyn, sollStrich(k), C.V)); // fehlende bleiben orange sichtbar
      striche.forEach((s, i) => zeichneStrich(dyn, s, u[i] === 'ok' ? GUT : u[i] === 'art' ? C.V : SCHLECHT));
      return;
    }
    striche.forEach((s) => zeichneStrich(dyn, s, ZIEL));
    a.punkte.forEach((p, i) => {
      const an = !!start && gleich(start, p);
      const g = el('g', { class: 'setzen-ziel bk-punkt', role: 'button', tabindex: '0', 'aria-label': `Punkt ${i + 1}`, 'aria-pressed': String(an) });
      g.append(el('circle', { cx: p[0], cy: p[1], r: an ? 9 : 5, fill: an ? ZIEL : '#fff', stroke: ZIEL, 'stroke-width': 2 }));
      tastatur(g, () => tippe(p));
      ziele.append(g);
    });
  }
  neu();
  return {
    el: root,
    pruefen: () => pruefeKanten(striche, a),
    abschliessen() {
      fertig = true;
      start = null;
      root.querySelectorAll('button').forEach((b) => b.setAttribute('disabled', ''));
      neu();
    },
  };
}

export type BaukastenAsk = MasseAsk | FehlerbildAsk | KantenAsk | SchaltplanAsk | ZeichnenAsk;
export const baukastenFeld = (a: BaukastenAsk): BaukastenFeld => (isZeichnen(a) ? zeichnenFeld(a) : isSchaltplan(a) ? schaltplanFeld(a) : isMasse(a) ? masseFeld(a) : isFehlerbild(a) ? fehlerbildFeld(a) : kantenFeld(a));

// ---------- Bilder für Lösung und Galerie ----------
/** Lösungsbild einer Teilfrage: fertige Zeichnung. Neues in Grün (Kanten), Masse wie in der Zeichnung. */
export function baukastenLoesungsbild(a: BaukastenAsk): SVGSVGElement {
  if (isZeichnen(a)) return zeichnenLoesung(a);
  if (isSchaltplan(a)) return schaltplanLoesung(a);
  if (isFehlerbild(a)) {
    if (a.korrigiert) return a.korrigiert();
    return fehlerMarkiert(a);
  }
  const svg = a.basis(), g = ebene(svg);
  if (isMasse(a)) {
    const w = masseLoesung(a);
    a.masse.forEach((m) => { const o = a.orte.find((x) => x.id === w[m.id]); if (o) zeichneMass(g, o.lage, m.label); });
  } else a.soll.forEach((k) => zeichneStrich(g, sollStrich(k), GUT));
  return svg;
}
/** Fehlerbild mit eingekreisten Fehlern. */
function fehlerMarkiert(a: FehlerbildAsk): SVGSVGElement {
  const svg = a.basis();
  const f = a.stellen.filter((s) => s.fehler);
  f.forEach((s) => svg.append(el('circle', { cx: (s.x + (s.x2 ?? s.x)) / 2, cy: (s.y + (s.y2 ?? s.y)) / 2, r: 18, fill: 'none', stroke: SCHLECHT, 'stroke-width': 2.6 })));
  return svg;
}
/** Kontrollbild für die Galerie: alle Orte, Stellen oder Punkte sichtbar. */
export function baukastenKontrollbild(a: BaukastenAsk): SVGSVGElement {
  if (isZeichnen(a)) return zeichnenKontrolle(a);
  if (isSchaltplan(a)) return schaltplanKontrolle(a);
  const svg = a.basis();
  if (isMasse(a)) {
    const g = ebene(svg, { opacity: 0.4 });
    a.orte.forEach((o) => zeichneMass(g, o.lage, ''));
    faerbe(g, ZIEL);
    a.orte.forEach((o) => { const [cx, cy] = tippPunkt(o); svg.append(el('circle', { cx, cy, r: 12, fill: 'rgb(37 99 235 / 0.14)', stroke: ZIEL, 'stroke-width': 2, 'stroke-dasharray': '4 3' })); });
  } else if (isFehlerbild(a)) {
    a.stellen.forEach((s) => {
      const farbe = s.fehler ? SCHLECHT : GUT;
      for (const [x, y, x2, y2] of [[s.x, s.y, s.x2, s.y2], ...(s.auch ?? [])]) svg.append(el('line', { x1: x!, y1: y!, x2: (x2 ?? x!) + 0.01, y2: y2 ?? y!, stroke: farbe, 'stroke-width': 24, 'stroke-linecap': 'round', 'stroke-opacity': 0.25 }));
    });
  } else a.punkte.forEach(([cx, cy]) => svg.append(el('circle', { cx, cy, r: 5, fill: '#fff', stroke: ZIEL, 'stroke-width': 2 })));
  return svg;
}

const pz = (x: number) => String(x).replace('.', ',').replace('-', '−');
/** Punkteliste wie das Punkteraster einer Prüfung. alles = auch Erklärungen und Namen fehlender Elemente zeigen. */
export function punkteliste(teile: Teil[], p: number, max: number, alles: boolean): HTMLElement {
  const zeilen = teile.map((t) => {
    const art = t.p >= t.max && t.max > 0 ? 'gut' : t.p > 0 ? 'halb' : 'schlecht';
    return h('li', { class: `pl-${art}` }, h('span', { class: 'pl-z', 'aria-hidden': 'true' }, art === 'gut' ? '✓' : art === 'halb' ? '½' : '✗'),
      h('span', { class: 'pl-n' }, h('span', { html: t.name }), t.warum && alles ? h('span', { class: 'pl-w', html: t.warum }) : null));
  });
  return h('details', { class: 'punkteliste', ...(alles ? { open: '' } : {}) }, h('summary', {}, `Teilpunkte: ${pz(p)} von ${pz(max)} P`), h('ul', {}, ...zeilen));
}
