// Aufgabenkarte: Bild, Text, Antwortfelder, Tipps, Prüfen, Lösung.
import type { ChoiceAsk, Erklaerung, NumAsk, Task } from '../types';
import { pruefeRahmen, pruefeSetzen } from '../gps';
import { setzenFeld } from './setzen';
import { pfeileFeld } from './pfeile';
import { rahmenDialog } from './rahmenDialog';
import { FAMILIEN, STUFEN } from '../types';
import { isChoice, isPfeile, isRahmen, isSetzen, pruefeAuswahl, pruefePfeile, pruefeZahl, type Urteil } from '../pruefen';
import { isBaukasten, maxAlle, maxPunkte, punkteVon } from '../baukasten';
import { baukastenFeld, baukastenLoesungsbild, punkteliste } from './baukasten';
import { h, tiefstellen } from './dom';
import { erklaerungBox } from './erklaerung';
import { ohneHtml } from '../formel';
import { mischen } from '../zahl';

export interface KartenOptionen {
  /** Testmodus: Tipps kosten Punkte, keine neuen Zahlen */
  test?: boolean;
  /** z. B. «3 von 8» im Schriftfeld */
  nummer?: string;
  /** Titel der Lernkarte fürs Schriftfeld */
  karte?: string;
  /** Titel nicht in der Karte zeigen (steht schon als h1 auf der Seite) */
  ohneTitel?: boolean;
  /** Prüfungssimulation: keine Tipps */
  ohneTipps?: boolean;
  /** wird nach dem Prüfen aufgerufen */
  geprueft?: (punkte: number, max: number) => void;
}

/** Abzug pro genutztem Tipp im Testmodus */
export const TIPP_ABZUG = 0.25;

export function aufgabenKarte(t: Task, opt: KartenOptionen = {}): HTMLElement {
  const karte = h('article', { class: 'aufgabe tafel', 'data-id': t.id });
  let p = t.gen();
  aufbauen();
  return karte;

  function aufbauen() {
    karte.replaceChildren();
    const asks = t.asks(p);
    const fehler = t.fehler?.(p) ?? [];
    let tippNr = 0;
    let fertig = false;
    const tipps = t.tipps(p);

    const titel = opt.ohneTitel ? null : h('h2', {}, t.knobel ? h('span', { class: 'knobel-punkt', title: 'Knobelaufgabe', 'aria-label': 'Knobelaufgabe' }) : null, t.title);
    const feld = (k: string, v: Node | string, art = '') => h('div', art ? { class: art } : {}, h('b', {}, k), v);
    const schriftfeld = h(
      'div',
      { class: 'schriftfeld' },
      feld('Aufgabe', opt.nummer ?? h('span', { class: 'id' }, t.id)),
      feld('Stufe', h('span', { class: 'stufe-wert' }, stufenMarke(t.stufe), ` ${STUFEN[t.stufe]}`)),
      feld('Art', FAMILIEN[t.familie]),
      opt.karte ? feld('Lernkarte', opt.karte, 'breit') : null,
      feld('Massstab', 'nicht massstäblich', 'breit'),
    );
    const bild = t.draw ? h('figure', { class: 'blatt' }, h('div', { class: 'bild' }, t.draw(p)), schriftfeld) : null;
    const text = h('p', { class: 'text', html: t.text(p) });

    // Antwortfelder
    const lesen: (() => Urteil)[] = [];
    const zeilen = asks.map((a, i) => {
      const meldung = h('div', { class: 'meldung', 'aria-live': 'polite' });
      const zeile = h('div', { class: 'antwort' });
      if (isBaukasten(a)) {
        const f = baukastenFeld(a);
        zeile.classList.add('rahmen');
        zeile.append(h('div', { class: 'label', html: a.k }), f.el, meldung);
        lesen.push(() => {
          const u = f.pruefen();
          if (fertig) f.abschliessen();
          return u;
        });
      } else if (isRahmen(a)) {
        const d = rahmenDialog(a.start);
        zeile.classList.add('rahmen');
        zeile.append(h('div', { class: 'label', html: a.k }), d.el, meldung);
        lesen.push(() => {
          const u = pruefeRahmen(d.wert(), a.soll, a.hilfe);
          if (fertig) d.sperren();
          return u;
        });
      } else if (isSetzen(a)) {
        const f = setzenFeld(a);
        zeile.classList.add('rahmen');
        zeile.append(h('div', { class: 'label', html: a.k }), f.el, meldung);
        lesen.push(() => {
          const w = f.wert();
          const u = pruefeSetzen(w.pfeil, w.bezuege, a);
          if (fertig) {
            if (!u.ok) f.zeigen();
            f.sperren();
          }
          return u;
        });
      } else if (isPfeile(a)) {
        const f = pfeileFeld(a);
        zeile.classList.add('rahmen');
        zeile.append(h('div', { class: 'label', html: a.k }), f.el, meldung);
        lesen.push(() => {
          const u = pruefePfeile(f.wert(), a);
          if (fertig) {
            if (!u.ok) f.zeigen();
            f.sperren();
          }
          return u;
        });
      } else if (isChoice(a)) {
        let wahl: number | null = null;
        // Reihenfolge mischen, damit die richtige Antwort nicht immer am selben Platz steht.
        // Ausnahme: reine Kennbuchstaben oder Nummern aus dem Bild (A, B, C …) bleiben in Lesereihenfolge.
        const marken = a.opts.every((o) => /^((Zeichen|Bild|Plan|Pfad|Strompfad|Kontakt) )?([A-H]|\d)$/.test(o));
        const reihe = marken ? a.opts.map((_, j) => j).sort((x, y) => a.opts[x].localeCompare(a.opts[y])) : mischen(a.opts.map((_, j) => j));
        const knoepfe: HTMLButtonElement[] = [];
        reihe.forEach((j) => {
          const b = h('button', { type: 'button', class: 'option', 'aria-pressed': 'false', ...(a.html ? { html: a.opts[j] } : {}) }, a.html ? null : a.opts[j]);
          b.onclick = () => {
            if (fertig) return;
            wahl = j;
            knoepfe.forEach((k, n) => k.setAttribute('aria-pressed', String(n === j)));
          };
          knoepfe[j] = b;
        });
        zeile.append(h('div', { class: 'label', html: a.k }), h('div', { class: 'optionen' }, ...reihe.map((j) => knoepfe[j])), meldung);
        lesen.push(() => {
          const u = pruefeAuswahl(wahl, a as ChoiceAsk);
          knoepfe.forEach((k, n) => {
            k.classList.toggle('richtig', fertig && n === a.a);
            k.classList.toggle('falsch', n === wahl && !u.ok);
          });
          return u;
        });
      } else {
        const id = `${t.id}-${i}-${Math.random().toString(36).slice(2, 7)}`;
        const inp = h('input', { id, type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: '?' });
        inp.addEventListener('keydown', (e) => e.key === 'Enter' && pruefen());
        zeile.classList.add('zahl');
        zeile.append(
          h('label', { for: id, class: 'label', html: a.k }),
          h('div', { class: 'feld' }, inp, h('span', { class: 'einheit' }, (a as NumAsk).unit)),
          meldung,
        );
        lesen.push(() => pruefeZahl(inp.value, a as NumAsk, fehler.filter((e) => e.ask === i)));
      }
      return { zeile, meldung };
    });

    const tippBox = h('ol', { class: 'tipps' });
    const loesung = h('div', { class: 'loesung', hidden: '' });
    const ergebnis = h('div', { class: 'ergebnis', 'aria-live': 'polite' });
    const formelCheck = h('p', { class: 'formel-check', hidden: '' });

    const bTipp = h('button', { type: 'button', class: 'knopf' }, tippLabel());
    if (opt.ohneTipps) bTipp.hidden = true;
    const bPruefen = h('button', { type: 'button', class: 'knopf haupt' }, 'Antwort prüfen');
    const bLoesung = h('button', { type: 'button', class: 'knopf text' }, 'Lösung');
    const bNeu = h('button', { type: 'button', class: 'knopf text' }, 'Neue Zahlen');
    const erklHalter = h('div', { class: 'erkl-halter' });
    const bErkl = t.erklaerung ? h('button', { type: 'button', class: 'knopf', title: 'Bild-Erklärung' }, '▶ Erklärung') : null;
    if (bErkl) {
      if (opt.test) bErkl.hidden = true; // im Test erst nach dem Prüfen
      bErkl.onclick = () => {
        if (erklHalter.firstChild) {
          erklHalter.replaceChildren();
          bErkl.textContent = '▶ Erklärung';
          return;
        }
        erklHalter.append(erklaerungBox(t.erklaerung!(p) as Erklaerung));
        bErkl.textContent = '▼ Erklärung'; // kurz, damit die Knopfzeile am Handy nicht überläuft
        erklHalter.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    }

    function tippLabel() {
      return tippNr >= tipps.length ? 'Keine Tipps' : `Tipp ${tippNr + 1} von ${tipps.length}${opt.test ? ` (−${String(TIPP_ABZUG).replace('.', ',')} P.)` : ''}`;
    }
    bTipp.onclick = () => {
      if (tippNr >= tipps.length || fertig) return;
      tippBox.append(tiefstellen(h('li', {}, h('b', {}, `Tipp ${tippNr + 1}`), h('span', { html: tipps[tippNr] }))));
      tippNr++;
      bTipp.textContent = tippLabel();
      if (tippNr >= tipps.length) bTipp.setAttribute('disabled', '');
    };
    bPruefen.onclick = () => pruefen();
    bLoesung.onclick = () => zeigeLoesung();
    bNeu.onclick = () => {
      p = t.gen();
      aufbauen();
    };

    function zeigeLoesung() {
      if (!loesung.hidden) return;
      loesung.hidden = false;
      loesung.append(h('h3', {}, 'Lösungsweg'), h('ol', {}, ...t.loesung(p).map((s) => h('li', { html: s }))));
      if (t.loesungsbild) loesung.append(h('figure', { class: 'bild' }, t.loesungsbild(p)));
      else for (const a of asks) if (isBaukasten(a)) loesung.append(h('figure', { class: 'bild' }, baukastenLoesungsbild(a)));
      tiefstellen(loesung);
      bLoesung.setAttribute('disabled', '');
    }

    function pruefen() {
      if (fertig && opt.test) return;
      const urteile = lesen.map((f) => f());
      if (opt.test && urteile.some((u) => !u.ok && 'leer' in u && u.leer)) {
        ergebnis.textContent = 'Bitte alle Teilfragen beantworten.';
        return;
      }
      urteile.forEach((u, i) => {
        const { meldung, zeile } = zeilen[i];
        zeile.classList.toggle('ok', u.ok);
        zeile.classList.toggle('nok', !u.ok);
        meldung.innerHTML = u.ok ? (u.msg ?? 'Richtig.') : (u.msg ?? 'Noch nicht richtig. Versuch es nochmals oder nimm einen Tipp.');
        tiefstellen(meldung);
      });
      const richtig = urteile.filter((u) => u.ok).length;
      const alle = richtig === asks.length;
      // Teilpunkte: Baukasten immer, andere Antwortarten nur, wenn sie teilweise richtig sind
      const max = maxAlle(asks);
      const proAsk = urteile.map((u, i) => punkteVon(u, asks[i]));
      const summe = proAsk.reduce((x, y) => x + y, 0);
      const teilweise = asks.some((a) => maxPunkte(a) > 1) || proAsk.some((x) => x % 1 !== 0);
      urteile.forEach((u, i) => {
        const a = asks[i], abschluss = !!opt.test || alle;
        if (!u.teile || (!isBaukasten(a) && (u.ok || !proAsk[i]))) return;
        // vor dem Abschluss verrät die Liste nichts: nur die Summe
        zeilen[i].meldung.append(abschluss ? punkteliste(u.teile, proAsk[i], maxPunkte(a), true) : h('div', { class: 'pl-summe' }, `Teilpunkte: ${zahl(proAsk[i])} von ${zahl(maxPunkte(a))} P`));
      });
      if (opt.test || alle) {
        fertig = true;
        lesen.forEach((f) => f()); // markiert die richtige Option
        karte.querySelectorAll('input').forEach((i) => i.setAttribute('readonly', ''));
        bPruefen.setAttribute('disabled', '');
        bTipp.setAttribute('disabled', '');
        zeigeLoesung();
        if (bErkl) bErkl.hidden = false;
      }
      const punkte = Math.max(0, summe - (opt.test ? tippNr * TIPP_ABZUG : 0));
      ergebnis.textContent = alle ? 'Alles richtig.' : `${richtig} von ${asks.length} Teilfragen richtig.`;
      if (opt.test) ergebnis.textContent += ` Punkte: ${zahl(punkte)} von ${zahl(max)}.`;
      else if (teilweise) ergebnis.textContent += ` An der Prüfung: ${zahl(summe)} von ${zahl(max)} P.`;
      opt.geprueft?.(punkte, max);
      // Formel-Check: die nötige Formel ohne Zahlen, auch wenn noch etwas falsch ist (verrät keine Zahlen)
      const fz = t.loesung(p).find((z) => ohneHtml(z).startsWith('Formel ohne Zahlen:'));
      if (fz && formelCheck.hidden) {
        formelCheck.innerHTML = `<b>Formel-Check:</b> ${fz.replace(/^\s*Formel ohne Zahlen:\s*/, '')}`;
        formelCheck.hidden = false;
        tiefstellen(formelCheck);
      }
    }

    karte.append(
      ...(titel ? [titel] : []),
      ...(bild ? [bild] : [schriftfeld]),
      text,
      h('div', { class: 'antworten' }, ...zeilen.map((z) => z.zeile)),
      tippBox,
      h('div', { class: opt.test ? 'knoepfe aktionen test' : 'knoepfe aktionen' }, bPruefen, bTipp, bErkl, opt.test ? null : bLoesung, opt.test ? null : bNeu),
      ergebnis,
      formelCheck,
      loesung,
      erklHalter,
    );
    tiefstellen(karte);
  }
}

const zahl = (x: number) => String(x).replace('.', ',');

/** Drei kleine Felder, gefüllt bis zur Stufe. */
export function stufenMarke(s: number): HTMLElement {
  const m = h('span', { class: 'stufenmarke', 'aria-hidden': 'true' });
  for (let i = 1; i <= 3; i++) m.append(h('i', i <= s ? { class: 'an' } : {}));
  return m;
}
