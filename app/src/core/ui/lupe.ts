// Bauteilbilder: automatisch auf den Inhalt zuschneiden und per Antippen gross anzeigen (Lupe).
import { einpassen } from '../draw/einpassen';
import { h } from './dom';

const BILDER = '.blatt .bild svg, .loesung .bild svg, .stepper .bild svg, .kk-bild svg';

let dialog: HTMLDialogElement | null = null;

function lupeOeffnen(svg: SVGSVGElement) {
  if (!dialog) {
    const zu = h('button', { class: 'knopf', type: 'button' }, 'Schliessen');
    dialog = h('dialog', { class: 'lupe', 'aria-label': 'Bild gross' }, h('div', { class: 'lupe-bild' }), h('div', { class: 'lupe-fuss' }, zu));
    zu.onclick = () => dialog!.close();
    // Antippen neben dem Bild schliesst ebenfalls (die Fläche um das Bild ist .lupe-bild)
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog || (e.target as Element).classList.contains('lupe-bild')) dialog!.close();
    });
    // «Zurück» am Handy wechselt die Seite: Die Lupe darf nicht über der neuen Seite stehen bleiben.
    window.addEventListener('hashchange', () => dialog!.close());
    document.body.append(dialog);
  }
  const kopie = svg.cloneNode(true) as SVGSVGElement;
  kopie.removeAttribute('style');
  // Etwas grösser als gezeichnet (Schrift 18 px), damit man am Handy alles lesen kann. Wischen ist hier erlaubt.
  const vb = svg.viewBox.baseVal;
  kopie.style.width = `max(100%, ${Math.round(vb.width * 1.2)}px)`;
  dialog.querySelector('.lupe-bild')!.replaceChildren(kopie);
  dialog.showModal();
}

function vorbereiten(svg: SVGSVGElement) {
  if (svg.dataset.lupe) return;
  // Bild-Erklärung: Der Stepper setzt einen gemeinsamen Ausschnitt für alle Schritte. Hier nicht zuschneiden.
  if (!svg.closest('.stepper') && !einpassen(svg, { begrenzen: true })) return; // noch nicht sichtbar: später erneut
  svg.dataset.lupe = '1';
  const huelle = svg.parentElement as HTMLElement;
  huelle.classList.add('mit-lupe');
  huelle.title = 'Antippen zum Vergrössern';
  // Antippen nicht weitergeben: Auf der Karteikarte liegt das Bild in einem Knopf, der die Karte umdreht.
  huelle.onclick = (e) => { e.stopPropagation(); lupeOeffnen(svg); };
  // Ein Knopf im Knopf ist nicht erlaubt. Liegt das Bild in einem Knopf (Karteikarte), kommt der Lupen-Knopf darunter.
  const aussen = huelle.closest('button');
  if (aussen) {
    const gross = h('button', { class: 'knopf text kk-lupe', type: 'button' }, 'Bild vergrössern');
    gross.onclick = () => lupeOeffnen(svg);
    aussen.after(gross);
    return;
  }
  huelle.setAttribute('role', 'button');
  huelle.setAttribute('tabindex', '0');
  huelle.setAttribute('aria-label', 'Bild vergrössern');
  huelle.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); lupeOeffnen(svg); }
  };
}

/** Beobachtet den Inhalt und bereitet jedes neue Bauteilbild vor. */
export function bilderBeobachten(wurzel: HTMLElement) {
  const alle = () => wurzel.querySelectorAll<SVGSVGElement>(BILDER).forEach(vorbereiten);
  new MutationObserver(alle).observe(wurzel, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] });
  wurzel.addEventListener('toggle', alle, true); // aufgeklappte <details>
  alle();
}
