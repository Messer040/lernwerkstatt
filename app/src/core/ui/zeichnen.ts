// Zeichenfläche des Zeichen-Trainers: Finger, Stift oder Maus. Ziehen oder zweimal tippen, zwei Finger vergrössern.
import {
  abstand, bewerte, drin, flaechenKarte, freieEcken, fuelle, gegeben, gleich, istPfad, K, L, leereZeichnung, mitRundungen, pruefeZeichnen, radiusRaster, spiegeln,
  type Bewertung, type Punkt, type Rund, type Strecke, type ZeichnenAsk, type Zeichnung,
} from '../zeichnen';
import { FARBE, linienElement, maleInhalt, type Sicht } from '../draw/zeichenblatt';
import { el } from '../draw/svg';
import type { BaukastenFeld } from './baukasten';
import { h } from './dom';

type Werkzeug = 'linie' | 'kreis' | 'drei' | 'runden' | 'schraff' | 'radier';
type Stiftart = 'b' | 's' | 'v' | 'm';
const HILFE: Record<Werkzeug, string> = {
  linie: 'Ziehe von Punkt zu Punkt oder tippe beide Punkte an. Mit zwei Fingern vergrössern.',
  kreis: 'Ziehe vom Mittelpunkt nach aussen.',
  drei: 'Ziehe vom Mittelpunkt nach aussen. Der Kreis bleibt oben rechts offen.',
  runden: 'Tippe eine Ecke an. Nochmals antippen macht sie wieder eckig.',
  schraff: 'Tippe in eine geschlossene Fläche.',
  radier: 'Tippe auf eine Linie, Schraffur oder Rundung.',
};
const BELEG = { lehrer: 'Lehrer', buch: 'Buch', norm: 'Norm' };
const zahl = (v: number) => String(Math.round(v * 10) / 10).replace('.', ',').replace('-', '−');
let nr = 0;

export function zeichnenFeld(a: ZeichnenAsk): BaukastenFeld {
  const id = `zt${++nr}`, H = Math.hypot;
  let z = leereZeichnung(), zur: Zeichnung[] = [], vor: Zeichnung[] = [];
  let werk: Werkzeug = 'linie', art: Stiftart = 'b', richt: 1 | -1 | 0 = 1, radius = a.radien?.[0] ?? 0, spiegel = false;
  let sicht: Sicht = 'mein', wertung: Bewertung | undefined, fertig = false;
  let vb: number[] = [...a.box], erster: Punkt | null = null;
  let geste: { a: Punkt; b: Punkt; zwei?: boolean } | { tipp: Punkt } | null = null;

  // ---- Aufbau
  const [bx, by, bw, bh] = a.box;
  const muster = (n: number, farbe: string, dicke: number) => el('pattern', { id: `${id}r${n}`, width: n, height: n, patternUnits: 'userSpaceOnUse' }, el('path', { d: `M${n},0H0V${n}`, fill: 'none', stroke: farbe, 'stroke-width': dicke }));
  const welt = el('g', { id: `${id}w` }), zeig = el('g', { id: `${id}z` });
  const svg = el('svg', { class: 'zt-blatt', role: 'application', 'aria-label': 'Zeichenfläche. Zeichnen mit Finger, Stift oder Maus.', tabindex: '0' }, el('defs', {}, muster(1, '#e6ecf3', 0.07), muster(5, '#bccbdc', 0.16)), welt, zeig);
  svg.style.aspectRatio = `${bw} / ${bh}`;
  const lupe = el('svg', { class: 'zt-lupe', 'aria-hidden': 'true' }, el('use', { href: `#${id}w` }), el('use', { href: `#${id}z` }));
  const anzeige = h('div', { class: 'zt-mass' }), meld = h('p', { class: 'zt-meld', role: 'status' });
  const knopf = (t: string, f: () => void, o: Record<string, string> = {}) => { const b = h('button', { type: 'button', class: 'option', ...o }, t); b.onclick = f; return b; };
  const klein = (t: string, name: string, f: () => void) => knopf(t, f, { 'aria-label': name, title: name });
  const gross = knopf('Vollbild', () => {
    const an = root.classList.toggle('zt-gross');
    document.documentElement.classList.toggle('zt-sperre', an);
    gross.textContent = an ? 'Schliessen' : 'Vollbild';
    if (!an) root.scrollIntoView({ block: 'nearest' });
  });
  const arten = h('div', { class: 'zt-reihe zt-arten' }), werke = h('div', { class: 'zt-reihe zt-arten' }), sichten = h('div', { class: 'zt-reihe', hidden: '' });
  const undo = knopf('Zurück', () => zurueck()), redo = knopf('Vor', () => zurueck(true));
  const leeren = knopf('Leeren', () => { merke(); z = leereZeichnung(); erster = null; melde('Geleert. Mit «Zurück» holst du alles wieder.'); male(); });
  // nur im Vollbild sichtbar: drückt den Prüfen-Knopf der Aufgabe
  const pruefKnopf = knopf('Prüfen', () => root.closest('.aufgabe')?.querySelector<HTMLButtonElement>('.knopf.haupt')?.click(), { class: 'option zt-pruefen' });
  // Der genaue Beleg kann die Lösung verraten: erst nach dem ersten Prüfen zeigen
  const beleg = h('p', { class: 'zt-beleg' }, h('b', {}, `Lösung nach ${BELEG[a.beleg.art]}`));
  const zeigeBeleg = () => { if (beleg.childNodes.length < 2) beleg.append(`: ${a.beleg.text}`); };
  let verlauf: HTMLElement;
  const root = h('div', { class: 'zeichnen' },
    h('ul', { class: 'zt-daten' }, ...a.daten.map(([n, w]) => h('li', {}, `${n} `, h('b', {}, w)))),
    h('div', { class: 'zt-papier' }, svg, lupe),
    h('div', { class: 'zt-kopf' }, anzeige, klein('−', 'kleiner', () => zoom(1.67)), klein('+', 'grösser', () => zoom(0.6)), gross),
    sichten, arten, werke, verlauf = h('div', { class: 'zt-reihe' }, undo, redo, leeren, pruefKnopf), meld,
    beleg);

  // ---- Zustand
  const kopie = (q: Zeichnung): Zeichnung => JSON.parse(JSON.stringify(q));
  const melde = (t = '') => { meld.textContent = t; };
  function merke() { zur.push(kopie(z)); vor = []; offen(); }
  /** nach einer Änderung gilt die alte Bewertung nicht mehr */
  function offen() { sicht = 'mein'; wertung = undefined; sichten.hidden = true; }
  function zurueck(vorwaerts = false) {
    const [von, nach] = vorwaerts ? [vor, zur] : [zur, vor];
    if (!von.length || fertig) return;
    nach.push(kopie(z)); z = von.pop()!; erster = null; offen(); melde(); male();
  }
  const alleLinien = () => [...gegeben(a, z), ...z.linien];
  const karte = () => flaechenKarte(mitRundungen(alleLinien(), z.e), a.box);

  // ---- Zeichnen
  function male() {
    welt.replaceChildren(el('rect', { x: bx - 200, y: by - 200, width: bw + 400, height: bh + 400, fill: '#fff' }));
    if (a.snap <= 1) welt.append(el('rect', { x: bx, y: by, width: bw, height: bh, fill: `url(#${id}r1)` }));
    welt.append(el('rect', { x: bx, y: by, width: bw, height: bh, fill: `url(#${id}r5)` }));
    if (spiegel && a.sym) welt.append(el('line', { ...(a.sym === 'x' ? { x1: 0, x2: 0, y1: by, y2: by + bh } : { y1: 0, y2: 0, x1: bx, x2: bx + bw }), stroke: FARBE.stift, 'stroke-width': 0.3, opacity: 0.35 }));
    maleInhalt(welt, a, z, sicht, wertung);
    if (werk === 'runden' && sicht === 'mein' && !fertig) for (const [x, y] of freieEcken(alleLinien())) welt.append(el('circle', { cx: x, cy: y, r: 1.6, fill: FARBE.stift, 'fill-opacity': 0.18, stroke: FARBE.stift, 'stroke-width': 0.25 }));
    undo.disabled = !zur.length || fertig; redo.disabled = !vor.length || fertig; leeren.disabled = fertig;
    zeige();
  }
  /** mm pro Bildschirm-Pixel (auch wenn das Blatt nicht die ganze Breite füllt) */
  const px = () => 1 / (svg.getScreenCTM?.()?.a || 640 / vb[2]);
  function zeige() {
    zeig.replaceChildren();
    const g = geste && 'a' in geste ? geste : erster ? { a: erster, b: erster } : null;
    if (!g) { anzeige.textContent = `Raster ${zahl(a.snap)} mm`; return; }
    const weit = g.a[0] !== g.b[0] || g.a[1] !== g.b[1];
    if (weit) neu(g.a, g.b).forEach((l) => zeig.append(linienElement(l, FARBE.stift, { opacity: 0.75 })));
    for (const p of [g.a, g.b]) zeig.append(el('circle', { cx: p[0], cy: p[1], r: 4 * px(), fill: 'none', stroke: FARBE.rot, 'stroke-width': 1.5 * px() }));
    const len = H(g.b[0] - g.a[0], g.b[1] - g.a[1]);
    anzeige.textContent = a.info(...g.b) + (len ? (rundesWerk() ? ` · ⌀${zahl(2 * radiusVon(len))}` : ` · Länge ${zahl(len)}`) : '');
  }
  const rundesWerk = () => werk === 'kreis' || werk === 'drei';
  const radiusVon = (len: number) => Math.round(len * 2) / 2;
  function neu(p: Punkt, q: Punkt): (Strecke | Rund)[] {
    const l = rundesWerk() ? K(p[0], p[1], radiusVon(H(q[0] - p[0], q[1] - p[1])), { a: werk === 'drei' ? 's' : art, ...(werk === 'drei' ? { drei: true } : {}) }) : L(art, ...p, ...q);
    if (!spiegel || !a.sym || werk === 'drei') return [l];
    const m = spiegeln(l, a.sym);
    return gleich(l, m) ? [l] : [l, m];
  }

  // ---- Ausschnitt
  const setz = () => svg.setAttribute('viewBox', vb.join(' '));
  function zoom(f: number, cx = vb[0] + vb[2] / 2, cy = vb[1] + vb[3] / 2) {
    f = Math.min(bw / vb[2], Math.max((0.15 * bw) / vb[2], f));
    vb = [cx - (cx - vb[0]) * f, cy - (cy - vb[1]) * f, vb[2] * f, vb[3] * f];
    vb[0] = Math.min(bx + bw - vb[2], Math.max(bx, vb[0])); vb[1] = Math.min(by + bh - vb[3], Math.max(by, vb[1]));
    setz();
  }

  // ---- Werkzeuge
  const roh = (e: { clientX: number; clientY: number }): Punkt => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse()); return [q.x, q.y]; };
  const feinRund = radiusRaster(a);
  const rast = (p: Punkt, s = a.snap) => p.map((v) => Math.round(v / s) * s + 0) as Punkt;
  /** zweiter Punkt: bei Kreisen notfalls auf dem halben Raster */
  const rast2 = (p: Punkt) => rast(p, rundesWerk() ? feinRund : a.snap);
  function radiere(x: number, y: number) {
    const tol = 18 * px();
    const ecke = z.e.findIndex((e) => H(e[0] - x, e[1] - y) < Math.max(tol * 0.6, e[2] * 0.7));
    if (ecke >= 0) { merke(); z.e.splice(ecke, 1); melde(); return male(); }
    let best: { d: number; i: number; vorgabe: boolean; l: Strecke | Rund } | null = null;
    z.linien.forEach((l, i) => { const d = abstand(l, x, y) - 0.01; if (d < tol && (!best || d < best.d)) best = { d, i, vorgabe: false, l }; });
    if (a.radier) a.geg.forEach((l, i) => { if (z.weg.includes(i) || istPfad(l)) return; const d = abstand(l, x, y); if (d < tol && (!best || d < best.d)) best = { d, i, vorgabe: true, l }; });
    const k = karte(), hi = z.h.findIndex((q) => drin(k, fuelle(k, q.x, q.y), x, y)), b = best as { d: number; i: number; vorgabe: boolean; l: Strecke | Rund } | null;
    if (b && (b.d < tol / 2 || hi < 0)) {
      merke();
      if (b.vorgabe) z.weg.push(b.i); else z.linien.splice(b.i, 1);
      if (spiegel && a.sym) { // Spiegelbild mitnehmen
        const m = spiegeln(b.l, a.sym);
        if (!gleich(m, b.l)) {
          const i = z.linien.findIndex((l) => gleich(l, m) && l.a === m.a);
          if (i >= 0) z.linien.splice(i, 1);
          else if (a.radier) { const j = a.geg.findIndex((l, n) => !z.weg.includes(n) && gleich(l, m) && l.a === m.a); if (j >= 0) z.weg.push(j); }
        }
      }
      melde();
    } else if (hi >= 0) { merke(); z.h.splice(hi, 1); melde(); }
    else melde(a.radier ? 'Hier ist keine Linie. Tippe direkt auf eine Linie.' : 'Hier ist keine eigene Linie. Die schwarzen Linien sind fest.');
    male();
  }
  function schraffiere(x: number, y: number) {
    const k = karte(), f = fuelle(k, x, y);
    if (!f) return melde('Diese Fläche ist noch offen. Schliesse zuerst den Umriss mit breiten Volllinien.');
    if ((a.gh ?? []).some(([u, v]) => drin(k, f, u, v))) return melde('Diese Fläche ist schon schraffiert.');
    merke();
    z.h = z.h.filter((q) => !drin(k, f, q.x, q.y));
    z.h.push({ x, y, d: richt });
    melde(); male();
  }
  function runde(x: number, y: number) {
    const tol = 22 * px(), nah = (p: readonly number[]) => H(p[0] - x, p[1] - y), li = alleLinien();
    const p = freieEcken(li).filter((q) => nah(q) < tol).sort((q, r) => nah(q) - nah(r))[0];
    if (!p) return melde('Hier ist keine freie Ecke. Eine Ecke braucht genau zwei breite Kanten.');
    const da = z.e.findIndex((e) => H(e[0] - p[0], e[1] - p[1]) < 0.3), gleichR = da >= 0 && z.e[da][2] === radius;
    const rest = z.e.filter((_, i) => i !== da);
    if (!gleichR && mitRundungen(li, [...rest, [...p, radius]]).length === mitRundungen(li, rest).length) return melde(`Der Radius ${zahl(radius)} hat hier keinen Platz.`);
    merke(); z.e = gleichR ? rest : [...rest, [...p, radius]];
    melde(); male();
  }

  // ---- Eingabe
  const finger = new Map<number, PointerEvent>();
  let griff: { d: number; m: Punkt } | null = null;
  const zwei = () => { const [p, q] = [...finger.values()]; return { d: H(p.clientX - q.clientX, p.clientY - q.clientY), m: [(p.clientX + q.clientX) / 2, (p.clientY + q.clientY) / 2] as Punkt }; };
  svg.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button) return;
    e.preventDefault();
    try { svg.setPointerCapture(e.pointerId); } catch { /* ältere Browser */ }
    finger.set(e.pointerId, e);
    if (finger.size === 2) { geste = null; griff = zwei(); lupe.style.display = 'none'; return zeige(); }
    if (finger.size > 1 || fertig) return;
    if (sicht !== 'mein') return melde('Tippe zuerst auf «Weiter».');
    const p = roh(e);
    if (werk === 'linie' || rundesWerk()) { const q = erster ? rast2(p) : rast(p); geste = erster ? { a: erster, b: q, zwei: true } : { a: q, b: q }; zeigeLupe(e, q); zeige(); } else geste = { tipp: p };
  });
  svg.addEventListener('pointermove', (e) => {
    if (!finger.has(e.pointerId)) return;
    finger.set(e.pointerId, e);
    if (griff && finger.size === 2) {
      const n = zwei(), s = px();
      vb[0] -= (n.m[0] - griff.m[0]) * s; vb[1] -= (n.m[1] - griff.m[1]) * s; setz();
      zoom(griff.d / (n.d || 1), ...roh({ clientX: n.m[0], clientY: n.m[1] }));
      griff = n;
    } else if (geste && 'a' in geste) { geste.b = rast2(roh(e)); zeigeLupe(e, geste.b); zeige(); }
  });
  const ende = (e: PointerEvent) => {
    if (!finger.delete(e.pointerId)) return;
    lupe.style.display = 'none';
    if (griff) { if (!finger.size) griff = null; return; }
    const g = geste; geste = null;
    if (!g || e.type === 'pointercancel') return zeige();
    if ('tipp' in g) return werk === 'radier' ? radiere(...g.tipp) : werk === 'runden' ? runde(...g.tipp) : schraffiere(...g.tipp);
    if (g.a[0] === g.b[0] && g.a[1] === g.b[1]) {
      erster = g.zwei ? null : g.a;
      if (erster) melde(rundesWerk() ? 'Mittelpunkt gesetzt. Tippe jetzt einen Punkt auf dem Kreis an.' : 'Startpunkt gesetzt. Tippe jetzt den Endpunkt an.');
      return zeige();
    }
    const n = neu(g.a, g.b);
    erster = null; merke();
    // gleiche Linie nochmals: nur die Linienart wechseln
    z.linien = z.linien.filter((l) => !n.some((m) => gleich(l, m)));
    z.linien.push(...n); melde(); male();
  };
  svg.addEventListener('pointerup', ende);
  svg.addEventListener('pointercancel', ende);
  svg.addEventListener('wheel', (e) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoom(e.deltaY > 0 ? 1.15 : 0.87, ...roh(e)); } }, { passive: false });
  root.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); zurueck(e.shiftKey); }
    else if (e.key === 'Escape') { if (erster || geste) { erster = geste = null; zeige(); } else if (root.classList.contains('zt-gross')) gross.click(); }
  });
  function zeigeLupe(e: PointerEvent, q: Punkt) {
    if (e.pointerType === 'mouse') return;
    const r = svg.getBoundingClientRect(), w = Math.min(18, vb[2] * 0.22), links = e.clientX - r.left < r.width / 2;
    lupe.style.display = 'block'; lupe.style.left = links ? 'auto' : '8px'; lupe.style.right = links ? '8px' : 'auto';
    lupe.setAttribute('viewBox', `${q[0] - w / 2} ${q[1] - w / 2} ${w} ${w}`);
  }
  // Seitenwechsel im Vollbild: Seite wieder freigeben
  window.addEventListener('hashchange', () => document.documentElement.classList.remove('zt-sperre'), { once: true });

  // ---- Leisten
  const probe = (s: Stiftart) => el('svg', { viewBox: '0 0 46 6', 'aria-hidden': 'true' }, el('line', { x1: 2, x2: 44, y1: 3, y2: 3, stroke: 'currentColor', 'stroke-width': s === 'b' ? 4 : 1.8, ...(s === 'v' ? { 'stroke-dasharray': '8 4' } : s === 'm' ? { 'stroke-dasharray': '14 4 2 4' } : {}) }));
  function leiste() {
    const wahl = (t: string, an: boolean, f: () => void, bild?: SVGElement) => { const b = knopf(t, () => { f(); erster = null; leiste(); male(); }, { 'aria-pressed': String(an) }); if (bild) b.append(bild); b.disabled = fertig; return b; };
    arten.replaceChildren(...(werk === 'schraff'
      ? ([[1, '╱ rechts'], [-1, '╲ links'], ...(a.schwarz ? [[0, '■ schwarz']] : [])] as [1 | -1 | 0, string][]).map(([d, n]) => wahl(n, richt === d, () => { richt = d; }))
      : werk === 'runden' ? a.radien!.map((r) => wahl(`R${zahl(r)}`, radius === r, () => { radius = r; }))
      : ([['b', 'breit'], ['s', 'schmal'], ['v', 'verdeckt'], ['m', 'Mitte']] as [Stiftart, string][]).map(([s, n]) => wahl(n, art === s && (werk === 'linie' || werk === 'kreis'), () => { art = s; if (werk !== 'kreis') werk = 'linie'; }, probe(s)))),
      ...(a.sym && werk !== 'schraff' && werk !== 'runden' ? [wahl('Spiegeln', spiegel, () => { spiegel = !spiegel; })] : []));
    const liste: [Werkzeug, string][] = [['linie', 'Linie'], ['kreis', 'Kreis'], ...(a.drei ? [['drei', '¾-Kreis'] as [Werkzeug, string]] : []), ...(a.radien ? [['runden', 'Runden'] as [Werkzeug, string]] : []), ['schraff', 'Schraffur'], ['radier', 'Radieren']];
    werke.replaceChildren(...liste.map(([w, n]) => wahl(n, werk === w, () => { werk = w; melde(HILFE[w]); })));
  }
  function sichtLeiste() {
    sichten.hidden = false;
    zeigeBeleg();
    const alle: [Sicht, string][] = [['mein', fertig ? 'Meine' : 'Weiter'], ['vergleich', 'Vergleich'], ['loesung', 'Lösung']];
    sichten.replaceChildren(...alle.map(([s, n]) => knopf(n, () => {
      sicht = s; sichtLeiste(); male();
      melde(s === 'vergleich' ? 'Rot fehlt oder ist anders. Orange ist zu viel.' : s === 'loesung' ? 'Rot ist die Lösung. Schwarz war vorgegeben.' : '');
    }, { 'aria-pressed': String(sicht === s) })));
  }

  setz(); leiste(); male();
  return {
    el: root,
    pruefen() {
      const u = pruefeZeichnen(z, a);
      erster = null;
      if (!('leer' in u && u.leer)) { wertung = bewerte(a, z); sicht = 'mein'; sichtLeiste(); melde(`${zahl(wertung.p)} von ${wertung.max} Teilen richtig.`); } else melde(u.msg);
      male();
      return u;
    },
    abschliessen() {
      fertig = true; geste = erster = null;
      arten.hidden = werke.hidden = verlauf.hidden = true;
      wertung = bewerte(a, z);
      sicht = wertung.p === wertung.max ? 'mein' : 'vergleich';
      sichtLeiste(); leiste(); male();
      if (sicht === 'vergleich') melde('Rot fehlt oder ist anders. Orange ist zu viel.');
    },
  };
}
