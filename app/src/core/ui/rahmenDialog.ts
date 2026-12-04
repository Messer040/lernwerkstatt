// Dialog «Form- und Lagetoleranz», aufgebaut wie in SolidWorks:
// Knopfleiste mit ⌀ und Modifikatoren, pro Zeile Symbol-Auswahl, Toleranz 1, Primär, Sekundär, Tertiär,
// Häkchen für eine zweite Zeile und eine Vorschau, die sich bei jeder Eingabe neu zeichnet.
import { SYMBOLE, SYM_REIHE, MODS, leereZeile, type GtZeile, type Mod, type SymId, type Zone } from '../gps';
import { indikator, indikatorBreite, kreisBuchstabe, symbol } from '../draw/gps';
import { el, NS } from '../draw/svg';
import { h } from './dom';

export interface RahmenDialog {
  el: HTMLElement;
  wert(): GtZeile[];
  sperren(): void;
}

const kopie = (r: GtZeile): GtZeile => ({ ...r, mod: [...r.mod], bezug: [...r.bezug] as GtZeile['bezug'] });

/** Kleines SVG für Knöpfe. */
function knopfBild(w: number, h_: number, zeichne: (s: SVGSVGElement) => void): SVGSVGElement {
  const s = document.createElementNS(NS, 'svg') as SVGSVGElement;
  s.setAttribute('viewBox', `0 0 ${w} ${h_}`);
  s.setAttribute('width', String(w));
  s.setAttribute('height', String(h_));
  s.setAttribute('aria-hidden', 'true');
  zeichne(s);
  return s;
}

type Leiste = { id: string; titel: string; aktiv: boolean; bild: () => SVGSVGElement | string };

const LEISTE: Leiste[] = [
  { id: '⌀', titel: 'Durchmesser: Zone ist ein Zylinder', aktiv: true, bild: () => '⌀' },
  { id: 'S⌀', titel: 'Kugeldurchmesser: Zone ist eine Kugel', aktiv: true, bild: () => 'S⌀' },
  ...(['M', 'L'] as Mod[]).map((m) => ({ id: m, titel: MODS[m], aktiv: true, bild: () => knopfBild(22, 22, (s) => kreisBuchstabe(s, m, 11, 11, 9, 'currentColor')) })),
  { id: 'S', titel: 'Veraltet, nicht mehr nach ISO', aktiv: false, bild: () => knopfBild(22, 22, (s) => kreisBuchstabe(s, 'S', 11, 11, 9, 'currentColor')) },
  { id: 'T', titel: 'Tangentenebene: im EFZ selten', aktiv: false, bild: () => knopfBild(22, 22, (s) => kreisBuchstabe(s, 'T', 11, 11, 9, 'currentColor')) },
  ...(['F', 'P'] as Mod[]).map((m) => ({ id: m, titel: MODS[m], aktiv: true, bild: () => knopfBild(22, 22, (s) => kreisBuchstabe(s, m, 11, 11, 9, 'currentColor')) })),
  { id: 'ST', titel: 'Statistische Toleranz: im EFZ selten', aktiv: false, bild: () => 'ST' },
  { id: 'U', titel: 'Ungleich verteilte Zone: im EFZ selten', aktiv: false, bild: () => knopfBild(22, 22, (s) => kreisBuchstabe(s, 'U', 11, 11, 9, 'currentColor')) },
  { id: '▷', titel: 'Wechselrichtung: im EFZ selten', aktiv: false, bild: () => '▷' },
];

export function rahmenDialog(start?: GtZeile[]): RahmenDialog {
  const zeilen: GtZeile[] = [leereZeile(), leereZeile()];
  (start ?? []).slice(0, 2).forEach((r, i) => (zeilen[i] = kopie(r)));
  let zweite = (start?.length ?? 0) > 1;
  let aktiv = 0;
  let gesperrt = false;

  const root = h('div', { class: 'gt' });
  const kopf = h('div', { class: 'gt-kopf' }, 'Form- und Lagetoleranz');

  // ---- Knopfleiste ----
  const leiste = h('div', { class: 'gt-leiste', role: 'toolbar', 'aria-label': 'Durchmesser und Modifikatoren' });
  const leistenKnoepfe = new Map<string, HTMLButtonElement>();
  for (const k of LEISTE) {
    const b = h('button', { type: 'button', class: 'gt-mod', title: k.titel, 'aria-label': k.titel, 'aria-pressed': 'false' });
    const bild = k.bild();
    b.append(typeof bild === 'string' ? h('span', {}, bild) : bild);
    if (!k.aktiv) b.setAttribute('disabled', '');
    else b.onclick = () => leisteDruecken(k.id);
    leistenKnoepfe.set(k.id, b);
    leiste.append(b);
  }
  const zeilenHinweis = h('div', { class: 'gt-aktiv' });

  function leisteDruecken(id: string) {
    if (gesperrt) return;
    const r = zeilen[aktiv];
    if (id === '⌀' || id === 'S⌀') r.zone = r.zone === id ? '' : (id as Zone);
    else {
      const m = id as Mod;
      if (r.mod.includes(m)) r.mod = r.mod.filter((x) => x !== m);
      else {
        if (m === 'M') r.mod = r.mod.filter((x) => x !== 'L');
        if (m === 'L') r.mod = r.mod.filter((x) => x !== 'M');
        r.mod.push(m);
      }
    }
    neu();
  }

  // ---- Tabelle ----
  const tabelle = h('div', { class: 'gt-tabelle' });
  tabelle.append(
    h('span', { class: 'gt-th' }, 'Symbol'),
    h('span', { class: 'gt-th' }, 'Toleranz 1'),
    h('span', { class: 'gt-th' }, 'Primär'),
    h('span', { class: 'gt-th' }, 'Sekundär'),
    h('span', { class: 'gt-th' }, 'Tertiär'),
  );
  const symKnoepfe: HTMLButtonElement[] = [];
  const zoneMarken: HTMLElement[] = [];
  const modMarken: HTMLElement[] = [];
  const wertFelder: HTMLInputElement[] = [];
  const bezugFelder: HTMLInputElement[][] = [];
  const zeilenTeile: HTMLElement[][] = [];

  for (let i = 0; i < 2; i++) {
    const teile: HTMLElement[] = [];
    const sb = h('button', { type: 'button', class: 'gt-sym', 'aria-haspopup': 'true', 'aria-label': `Symbol Zeile ${i + 1} wählen` });
    sb.onclick = () => {
      if (gesperrt) return;
      aktiv = i;
      auswahlOeffnen(i, sb);
    };
    symKnoepfe.push(sb);
    teile.push(sb);

    const zm = h('span', { class: 'gt-zone' });
    const wf = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: '0,05', 'aria-label': `Toleranz 1, Zeile ${i + 1}` });
    wf.value = zeilen[i].wert;
    wf.oninput = () => { zeilen[i].wert = wf.value; neu(); };
    wf.onfocus = () => { aktiv = i; neu(); };
    const mm = h('span', { class: 'gt-mods' });
    const tol = h('div', { class: 'gt-tol' }, zm, wf, mm);
    tol.onclick = (e) => { if (e.target === tol) wf.focus(); };
    zoneMarken.push(zm); modMarken.push(mm); wertFelder.push(wf);
    teile.push(tol);

    const bf: HTMLInputElement[] = [];
    ['Primär', 'Sekundär', 'Tertiär'].forEach((n, j) => {
      const f = h('input', { type: 'text', class: 'gt-bezug', autocomplete: 'off', autocapitalize: 'characters', maxlength: '5', 'aria-label': `${n}bezug, Zeile ${i + 1}` });
      f.value = zeilen[i].bezug[j];
      f.oninput = () => { f.value = f.value.toUpperCase(); zeilen[i].bezug[j] = f.value; neu(); };
      f.onfocus = () => { aktiv = i; neu(); };
      bf.push(f);
      teile.push(f);
    });
    bezugFelder.push(bf);
    zeilenTeile.push(teile);
    tabelle.append(...teile);
  }

  // ---- Symbol-Auswahl (Kacheln, 4 Spalten) ----
  const auswahl = h('div', { class: 'gt-auswahl', role: 'dialog', 'aria-label': 'Symbol wählen', hidden: '' });
  let auswahlZeile = 0;
  const leer = h('button', { type: 'button', class: 'gt-kachel', title: 'kein Symbol', 'aria-label': 'kein Symbol' }, h('span', {}, '–'));
  leer.onclick = () => waehle('');
  auswahl.append(leer);
  for (const id of SYM_REIHE) {
    const b = h('button', { type: 'button', class: 'gt-kachel', title: SYMBOLE[id].n, 'aria-label': SYMBOLE[id].n });
    b.append(knopfBild(28, 28, (s) => symbol(s, id, 14, 14, 24, 'currentColor')));
    b.onclick = () => waehle(id);
    auswahl.append(b);
  }
  const auswahlName = h('div', { class: 'gt-auswahl-name' }, 'Antippen zum Wählen');
  auswahl.append(auswahlName);
  auswahl.addEventListener('pointerover', (e) => {
    const b = (e.target as HTMLElement).closest('.gt-kachel');
    if (b) auswahlName.textContent = b.getAttribute('title');
  });

  function auswahlOeffnen(i: number, knopf: HTMLElement) {
    auswahlZeile = i;
    auswahl.hidden = false;
    auswahl.style.top = `${knopf.offsetTop + knopf.offsetHeight + 4}px`;
    auswahl.style.left = `${Math.max(0, knopf.offsetLeft)}px`;
    (auswahl.querySelector('.gt-kachel') as HTMLElement)?.focus();
    setTimeout(() => document.addEventListener('pointerdown', aussen), 0);
  }
  function aussen(e: Event) {
    if (!auswahl.contains(e.target as Node) && !symKnoepfe.includes((e.target as HTMLElement).closest('.gt-sym') as HTMLButtonElement)) schliessen();
  }
  function schliessen() {
    auswahl.hidden = true;
    document.removeEventListener('pointerdown', aussen);
  }
  auswahl.addEventListener('keydown', (e) => e.key === 'Escape' && (schliessen(), symKnoepfe[auswahlZeile].focus()));
  function waehle(id: SymId | '') {
    zeilen[auswahlZeile].sym = id;
    schliessen();
    neu();
    wertFelder[auswahlZeile].focus({ preventScroll: true });
  }

  // ---- Zweite Zeile ----
  const haken = h('input', { type: 'checkbox' });
  haken.checked = zweite;
  haken.onchange = () => {
    zweite = haken.checked;
    if (!zweite) { zeilen[1] = leereZeile(); aktiv = 0; felderSetzen(1); }
    neu();
  };
  const zweiteLabel = h('label', { class: 'gt-zweite' }, haken, h('span', {}, 'Zusammengesetzter Rahmen (2. Zeile)'));

  // ---- Vorschau ----
  const vorschau = h('div', { class: 'gt-vorschau', 'aria-label': 'Vorschau des Toleranzindikators' });

  function felderSetzen(i: number) {
    wertFelder[i].value = zeilen[i].wert;
    bezugFelder[i].forEach((f, j) => (f.value = zeilen[i].bezug[j]));
  }

  function neu() {
    for (let i = 0; i < 2; i++) {
      const r = zeilen[i];
      const sb = symKnoepfe[i];
      sb.replaceChildren(
        r.sym ? knopfBild(26, 26, (s) => symbol(s, r.sym as SymId, 13, 13, 22, 'currentColor')) : h('span', { class: 'gt-leer' }, '?'),
        h('span', { class: 'gt-pfeil', 'aria-hidden': 'true' }, '▾'),
      );
      sb.setAttribute('title', r.sym ? SYMBOLE[r.sym].n : 'Symbol wählen');
      zoneMarken[i].textContent = r.zone;
      modMarken[i].replaceChildren(...r.mod.map((m) => {
        const c = h('button', { type: 'button', class: 'gt-chip', title: `${MODS[m]} entfernen`, 'aria-label': `${MODS[m]} entfernen` });
        c.append(knopfBild(20, 20, (s) => kreisBuchstabe(s, m, 10, 10, 8, 'currentColor')));
        c.onclick = () => { if (gesperrt) return; r.mod = r.mod.filter((x) => x !== m); neu(); };
        return c;
      }));
      zeilenTeile[i].forEach((t) => {
        t.toggleAttribute('hidden', i === 1 && !zweite);
        t.classList.toggle('gt-aktiv-zeile', zweite && i === aktiv);
      });
    }
    const r = zeilen[aktiv];
    leistenKnoepfe.forEach((b, id) => b.setAttribute('aria-pressed', String(r.zone === id || r.mod.includes(id as Mod))));
    zeilenHinweis.textContent = zweite ? `Knöpfe wirken auf Zeile ${aktiv + 1}` : '';
    zeichneVorschau();
  }

  function zeichneVorschau() {
    const zs = zeilen.slice(0, zweite ? 2 : 1);
    const w = indikatorBreite(zs) + 8, hh = zs.length * 30 + 8;
    const s = document.createElementNS(NS, 'svg') as SVGSVGElement;
    s.setAttribute('viewBox', `0 0 ${w} ${hh}`);
    s.setAttribute('width', String(w));
    s.setAttribute('height', String(hh));
    s.setAttribute('role', 'img');
    s.setAttribute('aria-label', 'Vorschau');
    s.append(el('rect', { x: 0, y: 0, width: w, height: hh, fill: 'none' }));
    indikator(s, 4, 4, zs);
    vorschau.replaceChildren(s);
  }

  root.append(kopf, leiste, zeilenHinweis, h('div', { class: 'gt-tabelle-huelle' }, tabelle, auswahl), zweiteLabel, h('div', { class: 'gt-th' }, 'Vorschau'), vorschau);
  neu();

  return {
    el: root,
    wert: () => zeilen.slice(0, zweite ? 2 : 1).map(kopie),
    sperren() {
      gesperrt = true;
      schliessen();
      root.querySelectorAll('input, button').forEach((e) => e.setAttribute('disabled', ''));
    },
  };
}
