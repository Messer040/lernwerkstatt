// Einstieg: Schale und Hash-Router. Es wird nichts gespeichert.
// Routen: #/  ·  #/suche?q=…  ·  #/galerie  ·  #/<fach>  ·  #/<fach>/wissen  ·  #/<fach>/<kapitel>?karte=…&stufe=…  ·  #/<fach>/<kapitel>/a/<id>  ·  #/<fach>/<kapitel>/test
import { karteikartenSeite } from './core/ui/karteikarten';
import { sucheSeite } from './core/ui/suche';
import { pruefungSeite } from './core/ui/pruefung';
import './style.css';
import { FAECHER, findeFach, findeKapitel } from './faecher';
import { aufgabeSeite, fachSeite, kapitelSeite, startSeite, testSeite, wissenSeite, type Filter } from './core/ui/seiten';
import type { Stufe } from './core/types';
import { h, tiefstellen } from './core/ui/dom';
import { bilderBeobachten } from './core/ui/lupe';
import { galerieSeite } from './core/ui/galerie';

// Marke: eine Massangabe mit Masspfeilen und Hilfslinien, das Zeichen des Konstrukteurs
const MARKE = `<svg viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="6" fill="currentColor"/>
<g stroke="var(--ground)" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M6 8v13M22 8v13"/><path d="M6 14.5h16"/></g>
<g fill="var(--ground)"><path d="M6 14.5l4-2.4v4.8z"/><path d="M22 14.5l-4-2.4v4.8z"/></g></svg>`;

// Hell/Dunkel: Start wie am Handy eingestellt, der Knopf wechselt. Nur diese Wahl wird im Browser gemerkt.
function modusKnopf() {
  const SONNE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const MOND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
  const root = document.documentElement;
  const dunkel = () => root.dataset.modus === 'dunkel' || (root.dataset.modus !== 'hell' && (window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false));
  const b = h('button', { type: 'button', class: 'modus' });
  const zeigen = () => {
    const d = dunkel();
    b.innerHTML = d ? SONNE : MOND;
    b.setAttribute('aria-label', d ? 'Hellen Modus einschalten' : 'Dunklen Modus einschalten');
    b.title = d ? 'Hell' : 'Dunkel';
  };
  b.onclick = () => {
    const neu = dunkel() ? 'hell' : 'dunkel';
    root.dataset.modus = neu;
    try { localStorage.setItem('lw-modus', neu); } catch { /* ohne Speicher gilt die Wahl bis zum Neuladen */ }
    zeigen();
  };
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', zeigen);
  zeigen();
  return b;
}

const leiste = h(
  'header',
  { class: 'leiste' },
  h('a', { href: '#/', class: 'marke', 'aria-label': 'Lernwerkstatt, zum Start', html: `${MARKE}<span>Lernwerkstatt</span>` }),
  h('nav', { class: 'rechts', 'aria-label': 'Weitere' }, h('a', { href: '#/suche' }, 'Suche'), h('a', { href: '#/galerie' }, 'Galerie'), modusKnopf()),
);
const main = h('main', { class: 'wrap', id: 'inhalt' });
document.getElementById('app')!.replaceChildren(leiste, main);
bilderBeobachten(main);

function route() {
  const [pfad, query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const [fachId, kapId, modus, aufgabeId] = pfad.split('/').filter(Boolean);
  const q = new URLSearchParams(query);
  const st = Number(q.get('stufe'));
  const filter: Filter = { karte: q.get('karte') ?? undefined, stufe: [1, 2, 3].includes(st) ? (st as Stufe) : undefined, knobel: q.get('knobel') === '1' || undefined };
  const fach = fachId ? findeFach(fachId) : undefined;
  const kap = fach && kapId ? findeKapitel(fach.id, kapId) : undefined;

  let seite: HTMLElement;
  if (!fachId) seite = startSeite(FAECHER);
  else if (fachId === 'galerie') seite = galerieSeite(FAECHER, q);
  else if (fachId === 'suche') seite = sucheSeite(FAECHER, q.get('q') ?? '');
  else if (fach && kapId === 'pruefung') seite = pruefungSeite(fach, (q.get('k') ?? '').split(',').filter(Boolean));
  else if (fach && kapId === 'wissen' && fach.wissen?.length) seite = wissenSeite(fach);
  else if (fach && !kapId) seite = fachSeite(fach);
  else if (fach && kap && modus === 'test') seite = testSeite(fach, kap);
  else if (fach && kap && modus === 'karteikarten') seite = karteikartenSeite(fach, kap);
  else if (fach && kap && modus === 'a' && aufgabeId) seite = aufgabeSeite(fach, kap, aufgabeId, filter);
  else if (fach && kap) seite = kapitelSeite(fach, kap, filter);
  else seite = h('section', {}, h('h1', {}, 'Seite nicht gefunden'), h('p', {}, h('a', { href: '#/' }, 'Zum Start')));

  main.replaceChildren(tiefstellen(seite));
  window.scrollTo(0, 0);
  // Sprung zu einem Nachschlagen-Eintrag (aus der Suche): #/<fach>/wissen?e=<id>
  const ziel = q.get('e') ? document.getElementById(q.get('e')!) : null;
  if (ziel) {
    ziel.classList.add('ziel');
    requestAnimationFrame(() => ziel.scrollIntoView({ block: 'start' }));
  }
  document.title = `${seite.querySelector('h1')?.textContent ?? 'Lernwerkstatt'} · Lernwerkstatt`;
}

window.addEventListener('hashchange', route);
route();
