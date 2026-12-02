// Karteikarten-Seite pro Kapitel: Karte antippen zum Umdrehen, dann «Gewusst» oder «Nochmal».
// Nichts wird gespeichert (Regel der Lernwerkstatt). Der Stapel gilt nur für diese Sitzung.
import type { Fach, Kapitel } from '../types';
import { karteikarten, type Karteikarte, type KartenArt } from '../karteikarten';
import { h, tiefstellen } from './dom';

const mische = <T>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

export function karteikartenSeite(f: Fach, k: Kapitel): HTMLElement {
  const alle = karteikarten(f, k);
  const nF = alle.filter((c) => c.art === 'formel').length;
  const nW = alle.filter((c) => c.art === 'wort').length;
  let art: KartenArt | 'alle' = 'alle';
  let rueck = false;
  let stapel: Karteikarte[] = [];
  let gewusst = 0;
  let total = 0;
  const schwer = new Set<string>();
  let offen = false;

  const flaeche = h('div', { class: 'kk-flaeche' });
  const stand = h('p', { class: 'kk-stand', 'aria-live': 'polite' });
  const chips = h('div', { class: 'filter', role: 'navigation', 'aria-label': 'Karten' });
  const richtung = h('div', { class: 'filter', role: 'navigation', 'aria-label': 'Richtung' });
  const liste = h('details', { class: 'tafel kk-liste' });

  const auswahl = (nur?: Set<string>) => alle.filter((c) => (art === 'alle' || c.art === art) && (!nur || nur.has(c.id)));

  function neu(nur?: Set<string>) {
    stapel = mische(auswahl(nur));
    total = stapel.length;
    gewusst = 0;
    if (!nur) schwer.clear();
    offen = false;
    zeichne();
  }

  function chip(label: string, aktiv: boolean, klick: () => void) {
    const b = h('button', { type: 'button', class: aktiv ? 'chip aktiv' : 'chip' }, label);
    if (aktiv) b.setAttribute('aria-pressed', 'true');
    b.onclick = klick;
    return b;
  }

  function kopf() {
    chips.replaceChildren(
      chip(`Alle (${alle.length})`, art === 'alle', () => { art = 'alle'; kopf(); neu(); }),
      chip(`Formeln (${nF})`, art === 'formel', () => { art = 'formel'; kopf(); neu(); }),
      chip(`Fachwörter (${nW})`, art === 'wort', () => { art = 'wort'; kopf(); neu(); }),
    );
    richtung.replaceChildren(
      chip('Name → Inhalt', !rueck, () => { rueck = false; kopf(); offen = false; zeichne(); }),
      chip('Inhalt → Name', rueck, () => { rueck = true; kopf(); offen = false; zeichne(); }),
    );
  }

  function zeichne() {
    stand.textContent = total ? `Gewusst: ${gewusst} von ${total} · im Stapel: ${stapel.length}` : '';
    if (!total) {
      flaeche.replaceChildren(h('p', { class: 'leer' }, art === 'wort' ? 'Für dieses Kapitel gibt es noch keine Fachwörter.' : 'Keine Karten.'));
      return;
    }
    if (!stapel.length) {
      const nochmal = h('button', { type: 'button', class: 'knopf haupt' }, 'Alle nochmals');
      nochmal.onclick = () => neu();
      const schwierig = schwer.size ? h('button', { type: 'button', class: 'knopf' }, `Nur die schwierigen (${schwer.size})`) : null;
      if (schwierig) schwierig.onclick = () => neu(new Set(schwer));
      flaeche.replaceChildren(h('div', { class: 'kk-fertig tafel' }, h('h2', {}, 'Stapel fertig'), h('p', {}, schwer.size ? `${schwer.size} Karten brauchten mehr als einen Anlauf.` : 'Alles beim ersten Mal gewusst.'), h('div', { class: 'knoepfe' }, nochmal, schwierig)));
      return;
    }
    const c = stapel[0];
    const vorne = rueck && c.rueckVorne ? c.rueckVorne : c.vorne;
    const hinten = rueck && c.rueckHinten ? c.rueckHinten : c.hinten;
    const karte = h(
      'button',
      { type: 'button', class: `kk-karte ${offen ? 'offen' : ''}`, 'aria-label': offen ? 'Rückseite' : 'Vorderseite, antippen zum Umdrehen' },
      h('span', { class: 'kk-art' }, c.art === 'formel' ? 'Formel' : 'Fachwort'),
      h('div', { class: 'kk-vorne', html: vorne }),
      offen ? h('div', { class: 'kk-hinten', html: hinten }) : h('span', { class: 'kk-tipp' }, 'Antippen zum Umdrehen'),
    );
    karte.onclick = () => { if (!offen) { offen = true; zeichne(); } };
    const knoepfe = h('div', { class: 'knoepfe kk-knoepfe' });
    if (offen) {
      const ja = h('button', { type: 'button', class: 'knopf haupt' }, '✓ Gewusst');
      const nein = h('button', { type: 'button', class: 'knopf' }, '↺ Nochmal');
      ja.onclick = () => { stapel.shift(); gewusst++; offen = false; zeichne(); };
      nein.onclick = () => { schwer.add(c.id); stapel.push(stapel.shift()!); offen = false; zeichne(); };
      knoepfe.append(nein, ja);
    } else {
      const um = h('button', { type: 'button', class: 'knopf haupt' }, 'Umdrehen');
      um.onclick = () => { offen = true; zeichne(); };
      knoepfe.append(um);
    }
    flaeche.replaceChildren(tiefstellen(karte), knoepfe);
  }

  // Übersicht aller Karten zum Durchlesen
  liste.append(
    h('summary', {}, 'Alle Karten als Liste'),
    h('dl', {}, ...alle.flatMap((c) => [h('dt', { html: c.vorne }), h('dd', { html: c.hinten })])),
  );
  tiefstellen(liste);

  kopf();
  neu();
  return h(
    'section',
    { class: 'karteikarten' },
    h('nav', { class: 'pfad', 'aria-label': 'Pfad' }, h('a', { href: '#/' }, 'Start'), ' / ', h('a', { href: `#/${f.id}` }, f.title), ' / ', h('a', { href: `#/${f.id}/${k.id}` }, k.title), ' / Karteikarten'),
    h('div', { class: 'titelzeile' }, h('div', {}, h('h1', {}, `${k.title}: Karteikarten`), h('p', { class: 'unter' }, `${nF} Formeln, ${nW} Fachwörter. Antippen, umdrehen, dann «Gewusst» oder «Nochmal».`))),
    chips,
    richtung,
    stand,
    flaeche,
    liste,
  );
}
