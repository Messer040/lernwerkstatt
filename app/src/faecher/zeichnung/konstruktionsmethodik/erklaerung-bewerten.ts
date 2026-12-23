// Bild-Erklärung, Karten «Entscheiden und bewerten» und «Ausarbeiten und Dokumentation» (km30–km44).
import type { SchrittMap } from '../../../core/erklaerung';
import { el } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { bew, FELD, feldVon, type Bew } from './aufgaben';
import * as B from './bilder';
import { angabe, anteil, antwort, frage, karten, kette, pruefliste, roh, sDia, skala, statt, tabelle, zu } from './erklaerung-bilder';

const zz = (x: number) => fmt(x, 2);
/** Wertigkeit auf 2 Stellen, nahe an 0,7 auf 3 Stellen (sonst steht «0,7 < 0,7» da). */
const w3 = (x: number) => (Math.abs(x - 0.7) < 0.005 && Math.abs(x - 0.7) > 1e-9 ? fmt(x, 3) : zz(x));

// Buchwerte wie in aufgaben.ts (TopDesign S. 228/229)
const TECH: [string, number][] = [['geringer Raumbedarf', 4], ['möglichst wenig Teile', 5], ['hohe Zuverlässigkeit', 4], ['hohe Sicherheit', 2], ['gute Ergonomie', 2], ['ansprechendes Design', 3]];
const WIRT: [string, number][] = [['tiefer Entwicklungsaufwand', 1], ['tiefe Ansprüche an Genauigkeit', 3], ['tiefe Kosten der Fertigung', 3], ['wenig Spezialmaschinen', 4], ['tiefe Kosten Fremdprodukte', 5], ['einfacher Zusammenbau', 3]];
const BUCH_N = { tech: [[2, 4, 1, 2, 1, 2], [3, 4, 4, 3, 3, 3]], wirt: [[4, 4, 3, 2, 3, 2], [1, 4, 3, 4, 2, 4]] };
type PB = { t: number; k: number; r: number[]; n: number[] };
const liste = (p: { t: number; k: number; r: number[] }) => p.r.slice(0, p.k).sort((a, b) => a - b).map((i) => (p.t ? WIRT : TECH)[i]);
const bw = (p: PB) => bew(liste(p), p.n.slice(0, p.k));
const werte = (b: Bew) => b.z.map((r) => r.g * (r.n ?? 0));

// ---------- Ideen prüfen ----------
type Pr = [string, string, boolean | null][];
const pr = (a: [string, boolean | null], b: [string, boolean | null], c: [string, boolean | null]): Pr => [['360° drehbar', a[0], a[1]], ['höchstens CHF 5.–', b[0], b[1]], ['Bauraum 30 × 30 × 50 mm', c[0], c[1]]];
const IDEE: Record<string, [string, Pr, string, string, string]> = {
  'Klemmung mit Schraube': ['Klemmung', pr(['360°', true], ['CHF 3.–', true], ['passt', true]), 'Alle drei Haken sind da. Eine Klemmung mit Schraube ist bekannt und machbar.', 'später aufgreifen', 'Es gibt keinen Grund zu warten. Nichts ist offen.'],
  Rastgelenk: ['Rastgelenk', pr(['360°', true], ['CHF 4.–', true], ['passt', true]), 'Alle drei Haken sind da. Die 15°-Schritte stören nicht: Verlangt ist nur, dass es ganz herum dreht.', 'nicht geeignet', 'Stufenloses Drehen steht nicht im Pflichtenheft. Es ist also kein Mussziel verletzt.'],
  Motorgelenk: ['Motorgelenk', pr(['360°', true], ['CHF 25.–', false], ['keine Angabe', null]), 'CHF 25.– sind fünfmal so viel wie erlaubt. Ein Mussziel ist klar verletzt.', 'später aufgreifen', 'Die Idee klingt spannend. Für diese Aufgabe zählt aber die Kostengrenze, und die ist verletzt.'],
  'Kunststoff-Scharnier': ['Scharnier', pr(['nur 180°', false], ['CHF 1.–', true], ['passt', true]), 'Ein Scharnier dreht nur halb herum. Verlangt sind 360°. Ein einziges Kreuz genügt.', 'sofort ausarbeiten', 'Der tiefe Preis hilft nicht. Ein Mussziel kann man nicht mit einem anderen ausgleichen.'],
  Kugelgelenk: ['Kugelgelenk', pr(['360°', true], ['CHF 4.–', true], ['60 statt 50 mm hoch', false]), '60 mm sind 10 mm mehr als erlaubt. Das Gelenk hat keinen Platz.', 'sofort ausarbeiten', 'Zwei Haken reichen nicht. Alle Mussziele müssen erfüllt sein.'],
  'Lampe mit Akku': ['Akku im Sockel', pr(['betrifft den Sockel', null], ['betrifft den Sockel', null], ['betrifft den Sockel', null]), 'Die Idee verletzt nichts, sie löst aber eine andere Aufgabe. Für ein neues Modell ist sie gut.', 'nicht geeignet', 'Wegwerfen wäre schade. Im Text steht ausdrücklich: gute Idee für ein neues Modell.'],
  Magnetkupplung: ['Magnetkupplung', pr(['nicht getestet', null], ['Kosten unklar', null], ['nicht bekannt', null]), 'Niemand weiss heute, ob sie die Mussziele erfüllt. Sie ist noch nicht reif, aber spannend.', 'nicht geeignet', 'Dafür müsste ein Mussziel verletzt sein. Hier ist nur vieles noch offen.'],
};

// ---------- Kriterien ----------
const KRIT: Record<string, [string, string]> = {
  'geringer Raumbedarf': ['Raum ist eine Eigenschaft des Produkts: Passt es hinein?', 'Ein kleines Teil kann auch billiger sein. Gemessen wird hier aber der Platz, nicht der Preis.'],
  'möglichst wenig Teile': ['Die Teilezahl beschreibt den Aufbau. Wenige Teile bedeuten weniger, was kaputtgehen kann.', 'Weniger Teile sparen auch Geld. Das Buch zählt den Aufbau des Produkts aber zur Technik.'],
  'hohe Zuverlässigkeit': ['Zuverlässig heisst: Es funktioniert immer. Das ist eine Leistung des Produkts.', 'Ausfälle kosten zwar Geld. Bewertet wird hier aber, wie gut das Produkt arbeitet.'],
  'hohe Sicherheit': ['Sicher heisst: Niemand verletzt sich. Das ist eine Eigenschaft des Produkts.', 'Sicherheit kostet oft etwas. Bewertet wird aber die Wirkung, nicht der Betrag.'],
  'gute Ergonomie': ['Ergonomie heisst: Es lässt sich bequem bedienen. Das merkt der Benutzer am Produkt.', 'Mit Kosten hat die Bedienung nichts zu tun.'],
  'ansprechendes Design': ['Das Aussehen gehört zum Produkt selbst. Das Buch zählt es zu den technischen Kriterien.', 'Schönes verkauft sich besser. Trotzdem steht hier das Produkt und nicht sein Preis.'],
  'tiefer Entwicklungsaufwand': ['Aufwand in der Entwicklung heisst: Arbeitsstunden, also Geld.', 'Der Benutzer merkt nichts vom Entwicklungsaufwand. Er ändert die Funktion nicht.'],
  'tiefe Ansprüche an Genauigkeit': ['Enge Toleranzen verteuern die Fertigung. Tiefe Ansprüche machen sie billiger.', 'Genauigkeit klingt technisch. Hier geht es aber darum, wie aufwendig die Fertigung wird.'],
  'tiefe Kosten der Fertigung': ['Das Wort «Kosten» steht direkt da.', 'Die Fertigung ist Technik. Gefragt sind aber ihre Kosten.'],
  'wenig Spezialmaschinen': ['Spezialmaschinen muss man kaufen oder mieten. Das kostet.', 'Maschinen klingen technisch. Am Produkt selbst ändern sie aber nichts, nur am Aufwand.'],
  'tiefe Kosten Fremdprodukte': ['Fremdprodukte sind Kaufteile. Es geht um ihren Preis.', 'Ob das Kaufteil gut ist, fragt dieses Kriterium nicht. Nur, was es kostet.'],
  'einfacher Zusammenbau': ['Einfache Montage braucht wenig Zeit. Zeit in der Montage ist Geld.', 'Die Montage ist ein technischer Vorgang. Bewertet wird hier aber der Aufwand dafür.'],
  'geringes Gewicht': ['Das Gewicht ist eine messbare Eigenschaft des Produkts.', 'Weniger Material kann günstiger sein. Bewertet wird hier aber das Gewicht, nicht der Preis.'],
  'kurze Lieferzeit': ['Die Lieferzeit gehört zum Einkauf. Warten kostet Zeit und Geld.', 'Am fertigen Produkt merkt niemand, wie lange die Lieferung dauerte.'],
};
const achse = (g?: number): Bild => dazu(() => sDia([], { felder: false }), (s) => {
  if (g === undefined) return;
  s.append(el('rect', g ? { x: 10, y: 90, width: 32, height: 320, fill: 'none', stroke: '#e0b400', 'stroke-width': 5, rx: 6 } : { x: 160, y: 470, width: 280, height: 30, fill: 'none', stroke: '#e0b400', 'stroke-width': 5, rx: 6 }));
});

const NEG: Record<string, [string, string, string]> = {
  'hohe Herstellkosten': ['tiefe Herstellkosten', 'sehr billig', 'sehr teuer'], 'viele Einzelteile': ['möglichst wenig Teile', 'wenige Teile', 'sehr viele Teile'], 'grosser Raumbedarf': ['geringer Raumbedarf', 'sehr klein', 'sehr gross'],
  'lange Montagezeit': ['kurze Montagezeit', 'sehr kurz', 'sehr lang'], 'hohes Gewicht': ['geringes Gewicht', 'sehr leicht', 'sehr schwer'],
};

// ---------- Wertigkeit Schritt für Schritt ----------
function wertigkeit(b: Bew, titel: string, sym: 'x' | 'y', schluss: [string, Bild][]): [string, Bild?][] {
  const id = 5 * b.sg, z0 = b.z[0], ws = werte(b);
  return [
    [gegGes(`Gewichtung g und Punkte n für ${b.z.length} Kriterien`, `${sym === 'x' ? 'technische' : 'wirtschaftliche'} Wertigkeit ${sym}`), () => tabelle(titel, b.z)],
    [`Ein wichtiges Kriterium soll stärker zählen. Darum rechnest du in jeder Zeile g · n. Zeile 1: ${eq(`${z0.g} · ${z0.n} = ${v(String(ws[0]))}`)}`, () => tabelle(titel, b.z, { bis: 1, mark: 0 })],
    [`Fülle die anderen Zeilen gleich aus: ${b.z.slice(1).map((r) => `${r.g} · ${r.n} = ${r.g * (r.n ?? 0)}`).join(', ')}.`, () => tabelle(titel, b.z, { bis: 9 })],
    [`Gesamtwert, alles zusammengezählt: ${eq(`${ws.join(' + ')} = ${v(String(b.sgn))}`)}`, () => tabelle(titel, b.z, { bis: 9, sgn: true })],
    [`Zum Vergleich brauchst du die beste mögliche Lösung: überall 5 Punkte. ${eq(`Σg = ${b.z.map((r) => r.g).join(' + ')} = ${b.sg}`)}, Idealwert ${eq(`5 · ${b.sg} = ${l(String(id))}`)}`, () => tabelle(titel, b.z, { bis: 9, sg: true, sgn: true, ideal: true })],
    [`Welcher Anteil vom Ideal ist erreicht? ${eq(`${sym} = ${b.sgn} : ${id} = ${m(w3(b.x))}`)}`, () => anteil(b.sgn, id, { wert: `${sym} = ${b.sgn} : ${id} = ${w3(b.x)}` })],
    ...schluss,
  ];
}
const grenzText = (x: number) => (x >= 0.7 - 1e-9 ? `${w3(x)} liegt nicht unter der Grenze 0,7. Die Lösung ist erfolgversprechend.` : `${w3(x)} liegt unter der Grenze 0,7. Die Lösung muss man überarbeiten oder verwerfen.`);
const einfach = (b: Bew) => b.sgn / b.sg;

// ---------- S-Diagramm ----------
const LAGE = ['oben rechts', 'unten rechts', 'oben links', 'unten links'];
const TUN = ['Diese Lösung lohnt sich zum Ausarbeiten.', 'Die Technik ist gut. Jetzt musst du die Kosten senken. Der Punkt muss nach oben.', 'Der Preis stimmt. Jetzt musst du die Technik verbessern. Der Punkt muss nach rechts.', 'Beide Werte sind zu tief. Der Punkt muss nach rechts und nach oben. Also verwerfen oder stark überarbeiten.'];
const vgl = (n: string, x: number) => `${n} = ${zz(x)} ${x >= 0.7 ? '≥' : '<'} 0,7`;

// ---------- Dokumentation ----------
export const DOKU_FALL: Record<string, [string, number, string]> = {
  'Pflichtenheft der Bremse': ['Es beschreibt, was die Bremse können muss. Das steht am Anfang.', 5, 'Dort liegen Zeichnungen und Stücklisten. Das Pflichtenheft beschreibt nur die Forderungen.'],
  Pflichtenheft: ['Es beschreibt, was verlangt wird. Das klärt man in Phase 1.', 5, 'Dort liegen Zeichnungen und Stücklisten vom fertigen Produkt. Das Pflichtenheft ist viel älter.'],
  'Zeitplan mit': ['Termine und Meilensteine legt man fest, bevor die Arbeit beginnt.', 6, 'Beim Rückblick vergleicht man Soll und Ist. Erstellt wurde der Zeitplan aber am Anfang.'],
  'Morphologischer Kasten': ['Er sammelt Teillösungen. Das gehört zur Lösungssuche in Phase 2.', 4, 'Im Kasten stehen nur Stichworte. Entwürfe sind massstäblich gezeichnet.'],
  'Ideenliste aus': ['Ideen sammelt man bei der Lösungssuche in Phase 2.', 2, 'Beim Planen steht nur die Aufgabe fest. Ideen kommen erst danach.'],
  'Ideenkärtchen zur': ['Ideen sammelt man bei der Lösungssuche in Phase 2.', 2, 'Beim Planen steht nur die Aufgabe fest. Ideen kommen erst danach.'],
  'Bewertungstabelle und': ['Damit wählt man unter den gezeichneten Varianten. Das ist Phase 3.', 6, 'Auswertung klingt ähnlich. Gemeint ist dort der Rückblick auf das ganze Projekt.'],
  'Bewertung der zwei': ['Damit wählt man unter den gezeichneten Varianten. Das ist Phase 3.', 3, 'Beim Konzipieren sucht man Ideen. Mit Punkten bewertet man erst die Entwürfe.'],
  'Massstäbliche Entwürfe': ['Aus Ideen werden gezeichnete Varianten. Das ist Phase 3.', 5, 'Dort liegen nur Zeichnungen der gewählten Lösung, mit allen Fertigungsangaben.'],
  'Detailzeichnungen und': ['Nach diesen Unterlagen fertigt die Werkstatt. Sie entstehen in Phase 4.', 4, 'Ein Entwurf hat noch keine vollständigen Toleranzen und keine Stückliste.'],
  'Detailzeichnung vom': ['Nach dieser Zeichnung fertigt die Werkstatt. Sie entsteht in Phase 4.', 4, 'Ein Entwurf zeigt nur eine Variante. Die Detailzeichnung hat alle Fertigungsangaben.'],
  Verbesserungsvorschläge: ['Sie entstehen im Rückblick: Was würde man anders machen?', 4, 'Beim Entwerfen verbessert man die Varianten direkt. Vorschläge für später stehen am Schluss.'],
  Arbeitsbericht: ['Er schaut auf die ganze Arbeit zurück.', 2, 'Der Plan sagt, was man vorhat. Der Bericht sagt, was wirklich geschah.'],
  Rückblick: ['«Was würden wir anders machen?» fragt man erst, wenn alles fertig ist.', 5, 'Dort liegen Zeichnungen und Stückliste. Ein Rückblick ist kein Fertigungsdokument.'],
};
export const DOKU_TEIL = ['Titel, Name, Datum', 'Seitenzahlen', 'Phase 1: Pflichtenheft, Zeitplan', 'Phase 2: Ideen, Kasten, Black-Box', 'Phase 3: Entwürfe, S-Diagramm', 'Phase 4: Zeichnungen, Stückliste', 'Rückblick, Verbesserungen'];
export const dokuListe = (mark?: number, ohne?: number): Bild => () => karten('Was liegt in welchem Teil?', [2, 3, 4, 5, 6].map((i) => ({ k: i === ohne ? '?' : B.DOKU[i], t: DOKU_TEIL[i], mark: i === mark })), 1);
const LUECKE: Record<number, [string, string, number, string]> = {
  2: ['Davor steht das Inhaltsverzeichnis, danach kommen die Unterlagen vom Konzipieren.', 'Vor dem Konzipieren liegt die Phase Planen.', 4, 'Entwerfen ist Phase 3. Dieser Teil steht schon im Bild.'],
  3: ['Davor stehen die Planungsunterlagen, danach die Entwurfsunterlagen.', 'Zwischen Planen und Entwerfen liegt die Phase Konzipieren.', 5, 'Zeichnungen für die Werkstatt entstehen erst nach dem Entwerfen.'],
  4: ['Davor stehen die Konzipierungsunterlagen, danach die technischen Unterlagen.', 'Zwischen Konzipieren und Ausarbeiten liegt die Phase Entwerfen.', 6, 'Auswerten kann man das Projekt erst ganz am Schluss.'],
  5: ['Davor stehen die Entwurfsunterlagen, danach folgt nur noch der Rückblick.', 'Nach dem Entwerfen kommt das Ausarbeiten. Dort entstehen Zeichnungen und Stückliste, also technische Unterlagen.', 4, 'Entwürfe sind auch gezeichnet. Dieser Teil steht aber schon im Bild.'],
  6: ['Alle vier Phasen sind im Bild schon vertreten. Danach fehlt noch etwas.', 'Ganz am Schluss schaut man zurück: Was war gut, was macht man besser?', 5, 'Technische Unterlagen gehören zu Phase 4. Dieser Teil steht schon im Bild.'],
};

export const BEWERTEN: SchrittMap = {
  km30: (p) => {
    const t = angabe('km30', p), [name, z, grund, fa, nicht] = zu(IDEE, t), a = antwort('km30', p), k = z.findIndex((q) => q[2] === false);
    return E([
      ['Halte die Idee neben die drei Mussziele. Prüfe eines nach dem andern.', () => pruefliste(`Idee: ${name}`, z, 0)],
      [`Trage ein, was im Text steht. ${k >= 0 ? 'Ein Kreuz heisst: Mussziel verletzt.' : z.every((q) => q[2]) ? 'Ein Haken heisst: Mussziel erfüllt.' : 'Ein Fragezeichen heisst: Dazu weiss man nichts, oder es geht um etwas anderes.'}`, () => pruefliste(`Idee: ${name}`, z, 3)],
      [grund, () => karten('Regel für drei Gruppen', [['alle Mussziele erfüllt', 'sofort ausarbeiten'], ['andere Aufgabe oder noch nicht reif', 'später aufgreifen'], ['ein Mussziel verletzt', 'nicht geeignet']].map(([k3, t3]) => ({ k: k3, t: t3, mark: t3 === a })), 1)],
      [`Die Idee kommt in die Gruppe <b>${a}</b>.`, () => karten('Drei Gruppen', ['sofort ausarbeiten', 'später aufgreifen', 'nicht geeignet'].map((k2) => ({ k: k2, t: k2 === a ? name : '–', mark: k2 === a })), 3)],
      [`Warum nicht «${fa}»? ${nicht}`, statt(a, name, fa, { 'sofort ausarbeiten': 'nur, wenn alles erfüllt ist', 'später aufgreifen': 'nur, wenn noch etwas offen ist', 'nicht geeignet': 'nur, wenn ein Mussziel verletzt ist' }[fa]!)],
    ]);
  },
  km31: (p: { i: number }) => {
    const n = 5 - p.i, W = ['sehr gut geeignet (ideal)', 'gut', 'ausreichend', 'gerade noch brauchbar', 'unbefriedigend'], w = W[p.i];
    return E([
      [gegGes(`Urteil «${w}», Skala mit fünf Stufen`, 'Punkte n'), () => skala({ bis: 0, texte: ['…', '…', '…', '…', '…'] })],
      ['Setze zuerst die beiden Enden. Das Beste bekommt am meisten Punkte: ideal = 5. Das Schlechteste ist unbefriedigend = 1.', () => skala({ bis: 0 })],
      ['Fülle dazwischen von oben nach unten: gut, ausreichend, gerade noch brauchbar. Jede Stufe tiefer kostet einen Punkt.', () => skala()],
      [`«${w}» steht auf Stufe ${n}. Also ${eq(`n = ${v(`${n} ${n === 1 ? 'Punkt' : 'Punkte'}`)}`)}`, () => skala({ mark: n })],
      [`Kontrolle von oben: ${p.i === 0 ? 'Das ist die oberste Stufe, es geht nichts ab.' : `Von «ideal» sind es ${p.i} ${p.i === 1 ? 'Stufe' : 'Stufen'} hinunter.`} ${eq(`5 − ${p.i} = ${n}`)}`, mitZeilen(() => skala({ mark: n }), [`5 − ${p.i} = ${n}`])],
      [n >= 3 ? 'Merke: Mindestens 3 Punkte heissen, dass die Lösung das Kriterium wirklich erfüllt.' : 'Merke: Mit 1 oder 2 Punkten ist das Kriterium schwach erfüllt. Hier lohnt sich eine Verbesserung.', () => karten('', [{ k: '5, 4, 3', t: 'ideal, gut, ausreichend', mark: n >= 3 }, { k: '2, 1', t: 'gerade noch brauchbar, unbefriedigend', mark: n < 3 }])],
    ]);
  },
  km32: (p) => {
    const t = angabe('km32', p), [grund, nicht] = zu(KRIT, t), a = antwort('km32', p), g = a.startsWith('tech') ? 0 : 1;
    return E([
      ['Frage dich: Beschreibt das Kriterium das Produkt selbst? Oder den Aufwand, bis es fertig ist?', () => karten('Dieses Kriterium einordnen', [{ k: t }], 1)],
      ['Das S-Diagramm hat zwei Achsen. Waagrecht steht die Technik, senkrecht die Wirtschaft.', achse()],
      [grund, () => karten(t, [{ k: 'Was kann das Produkt?', t: 'Funktion, Raum, Sicherheit, Aussehen', mark: g === 0 }, { k: 'Was kostet der Weg?', t: 'Entwicklung, Fertigung, Einkauf, Montage', mark: g === 1 }])],
      [`Das Kriterium ist <b>${a}</b>.`, achse(g)],
      [`Warum nicht ${g ? 'technisch' : 'wirtschaftlich'}? ${nicht}`, statt(g ? 'wirtschaftlich' : 'technisch', t, g ? 'technisch' : 'wirtschaftlich', g ? 'fragt nach dem Produkt' : 'fragt nach dem Aufwand')],
    ]);
  },
  km33: (p) => {
    const q = frage('km33', p), a = q.opts[q.a], [gut, best, schlecht] = zu(NEG, a), rest = q.opts.filter((_, i) => i !== q.a);
    return E([
      ['Mache bei jedem Kriterium die Probe: Verdient eine Lösung 5 Punkte, wenn es voll zutrifft?', () => karten('Vier Kriterien prüfen', q.opts.map((k) => ({ k })))],
      ['Bei diesen drei Kriterien passt es. Je stärker sie zutreffen, desto besser ist die Lösung.', () => karten('Voll erfüllt = gut', rest.map((k) => ({ k, ok: true })), 1)],
      [`Bei «${a}» geht es schief. «${schlecht[0].toUpperCase() + schlecht.slice(1)}» bekäme 5 Punkte, «${best}» nur 1 Punkt. Das wäre unsinnig.`, () => skala({ texte: [best, '', '', '', schlecht] })],
      [`Falsch formuliert ist also: <b>«${a}»</b>. Das Kriterium ist negativ formuliert.`, () => karten('', [{ k: a, t: '5 Punkte für das Schlechteste', ok: false, mark: true }], 1)],
      [`Drehe das Kriterium um: «${gut}». Jetzt bekommt die beste Lösung am meisten Punkte.`, () => skala({ texte: [schlecht, '', '', '', best], mark: 5 })],
    ]);
  },
  km34: (p: { t: number; k: number; r: number[] }) => {
    const b = bew(liste(p), Array(p.k).fill(5)), ti = p.t ? 'Wirtschaftliche Kriterien' : 'Technische Kriterien', g = b.z.map((r) => r.g), id = 5 * b.sg, w = werte(b);
    return E([
      [gegGes(`${p.k} Kriterien mit Gewichtung g, überall n = 5`, 'Idealwert'), () => tabelle(ti, b.z)],
      ['Ideal heisst: Die Lösung bekommt in jeder Zeile 5 Punkte. Mehr geht nicht. Der Idealwert ist also der höchste mögliche Gesamtwert.', () => skala({ mark: 5 })],
      [`Zähle zuerst nur die Gewichtungen zusammen: ${eq(`Σg = ${g.join(' + ')} = ${l(String(b.sg))}`)}`, () => tabelle(ti, b.z, { sg: true })],
      [`Jede Gewichtung kommt fünfmal vor. Also rechnest du einmal mal 5: ${eq(`5 · ${b.sg} = ${v(`${id} Punkte`)}`)}`, () => tabelle(ti, b.z, { sg: true, ideal: true })],
      [`Kontrolle Zeile für Zeile mit g · 5: ${w.join(' + ')} = ${id}. Das gleiche Resultat.`, () => tabelle(ti, b.z, { bis: 9, sgn: true })],
      [`Σg = ${b.sg} allein ist noch nicht der Idealwert. So viel gäbe es, wenn jede Zeile nur 1 Punkt bekäme.`, () => karten('', [{ k: `n = 5: ${id} Punkte`, t: 'Ideallösung', ok: true, mark: true }, { k: `n = 1: ${b.sg} Punkte`, t: 'schlechteste Lösung', ok: false }])],
    ]);
  },
  km35: (p: PB) => {
    const b = bw(p), ti = 'Lösungsvariante A: technische Kriterien', id = 5 * b.sg;
    return E(wertigkeit(b, ti, 'x', [
      [`Kontrolle: Eine Wertigkeit liegt immer zwischen 0,2 und 1. Teilst du nur durch Σg, kommt ${zz(einfach(b))} heraus. Das ist die mittlere Punktzahl. ${eq(`${zz(einfach(b))} : 5 ≈ ${zz(b.x)}`)}`, mitZeilen(() => anteil(b.sgn, id, { wert: `x = ${w3(b.x)}` }), [`${b.sgn} : ${b.sg} = ${zz(einfach(b))} (Punkte, nicht x)`])],
      [`Urteil: ${grenzText(b.x)}`, () => anteil(b.sgn, id, { wert: `x = ${w3(b.x)}`, grenze: true })],
    ]));
  },
  km36: (p: { var: number; t: number }) => {
    const b = bew(p.t ? WIRT : TECH, (p.t ? BUCH_N.wirt : BUCH_N.tech)[p.var]), y = p.t ? 'y' : 'x', id = 5 * b.sg, o = bew(p.t ? WIRT : TECH, (p.t ? BUCH_N.wirt : BUCH_N.tech)[1 - p.var]);
    return E(wertigkeit(b, `Variante ${p.var + 1}: ${p.t ? 'wirtschaftlich' : 'technisch'} (Buch)`, y, [
      [`Kontrolle durch Schätzen: Die Hälfte vom Ideal wäre ${zz(id / 2)}. ${b.sgn} liegt ${b.sgn > id / 2 ? 'darüber, also ist der Wert grösser als 0,5' : 'darunter, also ist der Wert kleiner als 0,5'}. Auch das Buch hat ${zz(b.x)}.`, mitZeilen(() => anteil(b.sgn, id, { wert: `${y} = ${zz(b.x)}` }), [`halbes Ideal: ${id} : 2 = ${zz(id / 2)}`])],
      [`Vergleich: Variante ${2 - p.var} erreicht ${y} = ${zz(o.x)}. Variante ${b.x > o.x ? p.var + 1 : 2 - p.var} ist ${p.t ? 'wirtschaftlich' : 'technisch'} besser. Beide liegen unter der Grenze 0,7.`, () => anteil(b.sgn, id, { wert: `${y} = ${zz(b.x)}`, grenze: true })],
    ]));
  },
  km37: (p: { x: number; y: number }) => {
    const f = feldVon(p.x, p.y), P = [{ x: p.x, y: p.y, name: 'Lösung A' }], fa = [1, 2, 1, p.x > p.y ? 1 : 2][f], a = antwort('km37', p);
    return E([
      [`Zwei Werte, zwei getrennte Vergleiche. x sagt etwas über die Technik, y über die Kosten. Die Grenze ist beide Male 0,7.`, () => sDia(P, { felder: false })],
      [`Gehe vom Punkt senkrecht hinunter zur x-Achse. ${eq(vgl('x', p.x))}. Der Punkt liegt ${p.x >= 0.7 ? 'rechts' : 'links'} der Grenzlinie: technisch ${p.x >= 0.7 ? 'gut' : 'unbefriedigend'}.`, () => sDia(P, { felder: false, rechts: true, lotX: 0 })],
      [`Gehe vom Punkt waagrecht hinüber zur y-Achse. ${eq(vgl('y', p.y))}. Der Punkt liegt ${p.y >= 0.7 ? 'über' : 'unter'} der Grenzlinie: wirtschaftlich ${p.y >= 0.7 ? 'gut' : 'unbefriedigend'}.`, () => sDia(P, { felder: false, oben: true, lotY: 0 })],
      [`Beides zusammen ergibt das Feld ${LAGE[f]}. Antwort: <b>${a}</b>.`, () => sDia(P, { flaeche: [f] })],
      [`Warum nicht «${FELD[fa][0]}»? ${f === 1 || f === 2 ? 'Diese zwei Felder verwechselt man leicht. x liest du waagrecht ab, und x ist die Technik.' : f === 0 ? 'Dort wäre y unter 0,7. Hier sind beide Werte darüber.' : `Dafür müsste ${fa === 1 ? 'x' : 'y'} mindestens 0,7 sein.`}`, () => sDia(P, { flaeche: [f, fa] })],
      [`Was nun? ${TUN[f]}`, () => sDia(P, { flaeche: [0], weg: [p.x < 0.7, p.y < 0.7] })],
    ]);
  },
  km38: (p: PB & { j: number }) => {
    const b = bw(p), r = b.z[p.j], id = 5 * b.sg, d = r.g / id, ti = 'Lösungsvariante B: technische Kriterien', neu = b.z.map((q, i) => (i === p.j ? { ...q, n: (q.n ?? 0) + 1 } : q)), n1 = (r.n ?? 0) + 1;
    // stärkste Zeile, die noch Platz nach oben hat; bei Gleichstand die Zeile der Aufgabe
    const gr = b.z.filter((q) => (q.n ?? 5) < 5).reduce((x, y) => (y.g > x.g ? y : x), r);
    return E([
      [gegGes(`«${r.krit}» mit g = ${r.g}, n steigt von ${r.n} auf ${n1}`, 'Zunahme Δx der Wertigkeit'), () => tabelle(ti, b.z, { mark: p.j })],
      [`Nur eine Zeile ändert sich. Vorher ${eq(`${r.g} · ${r.n} = ${r.g * (r.n ?? 0)}`)}, nachher ${eq(`${r.g} · ${n1} = ${r.g * n1}`)}. Der Gesamtwert steigt also genau um g, um ${v(String(r.g))}.`, () => tabelle(ti, neu, { bis: 9, mark: p.j })],
      [`Der Idealwert bleibt gleich. Er hängt nur von den Gewichtungen ab: ${eq(`5 · ${b.sg} = ${l(String(id))}`)}`, () => tabelle(ti, neu, { bis: 9, mark: p.j, sg: true, ideal: true })],
      [`Teile nur die Zunahme durch den Idealwert: ${eq(`Δx = ${r.g} : ${id} = ${m(fmt(d, 3))}`)}`, mitZeilen(() => anteil(b.sgn, id, { plus: r.g, plusText: `+ ${r.g} Punkte` }), [`Δx = ${r.g} : ${id} = ${fmt(d, 3)}`], { resultat: true })],
      [`Kontrolle mit der ganzen Rechnung: vorher ${b.sgn} : ${id}, nachher ${b.sgn + r.g} : ${id}. Der Unterschied ist ${b.sgn + r.g} − ${b.sgn} = ${r.g}, geteilt durch ${id}. Das passt.`, () => anteil(b.sgn + r.g, id, { wert: `nachher ${b.sgn + r.g} : ${id} = ${fmt((b.sgn + r.g) / id, 3)}`, grenze: true })],
      [r.g === gr.g ? `Von allen Zeilen unter 5 Punkten hat keine eine grössere Gewichtung (g = ${r.g}). Mehr bringt ein einzelner Punkt nirgends.` : `Ein Punkt mehr bei «${gr.krit}» (g = ${gr.g}) brächte ${fmt(gr.g / id, 3)}. Verbessere zuerst, was stark gewichtet ist.`, () => tabelle(ti, b.z, { mark: b.z.indexOf(gr) })],
    ]);
  },
  km39: (p: PB) => {
    const b = bw(p), id = 5 * b.sg, roh7 = 0.7 * id, soll = Math.ceil(roh7 - 1e-9), f = soll - b.sgn, ti = 'Lösungsvariante C: technische Kriterien', ganz = Math.abs(soll - roh7) < 1e-9;
    return E([
      [gegGes(`Gesamtwert ${b.sgn}, Idealwert ${id}, Ziel x = 0,7`, 'fehlende Punkte im Gesamtwert'), () => tabelle(ti, b.z, { bis: 9, sg: true, sgn: true, ideal: true })],
      [`Heute steht die Lösung bei ${eq(`${b.sgn} : ${id} = ${zz(b.x)}`)}. Das liegt unter der Grenze.`, () => anteil(b.sgn, id, { wert: `x = ${b.sgn} : ${id} = ${zz(b.x)}`, grenze: true })],
      [`Rechne rückwärts. Verlangt sind 0,7 vom Ideal, also ${eq(`0,7 · ${id} = ${l(fmt(roh7, 1))}`)} Punkte.`, mitZeilen(() => anteil(b.sgn, id, { grenze: true }), [`0,7 · ${id} = ${fmt(roh7, 1)}`])],
      [ganz ? `Das ist schon eine ganze Zahl. ${soll} Punkte sind also genau die Grenze. Runden musst du nicht.` : `Punkte sind ganze Zahlen. ${soll - 1} wären zu wenig, also rundest du auf: ${l(String(soll))}.`, () => karten('Reicht es für 0,7?', [{ k: `${soll - 1} Punkte`, t: `${soll - 1} : ${id} = ${fmt((soll - 1) / id, 3)}`, ok: false }, { k: `${soll} Punkte`, t: `${soll} : ${id} = ${fmt(soll / id, 3)}`, ok: true, mark: true }])],
      [`Ziehe ab, was schon da ist: ${eq(`${soll} − ${b.sgn} = ${v(`${f} Punkte`)}`)} fehlen.`, mitZeilen(() => anteil(b.sgn, id, { grenze: true, plus: f, plusText: `+ ${f}` }), [`${soll} − ${b.sgn} = ${f} Punkte`], { resultat: true })],
      [`Kontrolle: ${b.sgn} + ${f} = ${soll}, und ${eq(`${soll} : ${id} = ${fmt(soll / id, 3)}`)}. Das ist ${ganz ? 'genau' : 'knapp über'} 0,7.`, () => anteil(soll, id, { wert: `${soll} : ${id} = ${fmt(soll / id, 3)}`, grenze: true })],
    ]);
  },
  km40: (p: { xs: number[]; ys: number[] }) => {
    const P = [0, 1].map((i) => ({ x: p.xs[i], y: p.ys[i], name: `V${i + 1}` })), f = P.map((q) => feldVon(q.x, q.y)), a = antwort('km40', p), ok = f.map((q) => q === 0), beide = ok[0] && ok[1], eine = ok[0] !== ok[1];
    const d = P.map((q) => Math.hypot(1 - q.x, 1 - q.y)), b = d[0] <= d[1] ? 0 : 1, st = Math.abs(d[0] - d[1]) < 0.01 ? 3 : 2;
    const pruef = (i: number): [string, Bild] => [`V${i + 1}: ${eq(vgl('x', p.xs[i]))} und ${eq(vgl('y', p.ys[i]))}. ${ok[i] ? 'Beide Werte reichen. V' + (i + 1) + ' liegt in Feld 1.' : `${p.xs[i] < 0.7 && p.ys[i] < 0.7 ? 'Beide Werte sind zu tief' : p.xs[i] < 0.7 ? 'x ist zu tief, die Technik reicht nicht' : 'y ist zu tief, die Kosten passen nicht'}. V${i + 1} liegt in Feld ${f[i] + 1}.`}`, () => sDia([P[i]], { flaeche: [f[i]], lotX: 0, lotY: 0 })];
    return E([
      ['Prüfe jede Variante einzeln. Für Feld 1 müssen <b>beide</b> Werte mindestens 0,7 sein. Einer allein genügt nicht.', () => sDia(P, {})],
      pruef(0), pruef(1),
      beide ? [`Beide sind gut genug. Jetzt zählt der Abstand zur Ecke (1;1). Pythagoras: V1 ${eq(`√(${zz(1 - p.xs[0])}² + ${zz(1 - p.ys[0])}²) = ${fmt(d[0], st)}`)}, V2 ${eq(`√(${zz(1 - p.xs[1])}² + ${zz(1 - p.ys[1])}²) = ${fmt(d[1], st)}`)}.`, () => sDia(P, { ideal: true, felder: false })]
        : [`${eine ? 'Nur eine Variante schafft beide Hürden. Der Abstand zum Ideal spielt dann keine Rolle mehr.' : 'Keine Variante schafft beide Hürden. Unter 0,7 heisst: überarbeiten oder verwerfen.'}`, () => sDia(P, { flaeche: [0] })],
      [`Also stimmt: <b>${a}</b>.`, () => karten('Entscheid', P.map((q, i) => ({ k: `V${i + 1}: Feld ${f[i] + 1}`, t: `x = ${zz(q.x)}, y = ${zz(q.y)}`, ok: ok[i], mark: beide ? i === b : ok[i] })))],
      [beide ? `Nicht V${2 - b}: Sie liegt auch in Feld 1, aber weiter weg vom Ideal. Der kleinere Abstand gewinnt.` : eine ? `Nicht «beide in Feld 1»: Bei V${ok[0] ? 2 : 1} ist mindestens ein Wert unter 0,7. Ein guter Wert gleicht einen schlechten nicht aus.` : `Nicht «beide in Feld 1»: Auch wenn ein Punkt nahe an der Linie liegt, zählt nur der Wert ab 0,7.`, () => sDia(P, { flaeche: [0], ideal: beide })],
    ]);
  },

  km41: (p) => {
    const t = angabe('km41', p), a = antwort('km41', p), i = B.DOKU.indexOf(a), [grund, fa, nicht] = zu(DOKU_FALL, t);
    return E([
      [`Frage dich: In welcher Phase ist diese Unterlage entstanden?`, () => karten('Diese Unterlage einordnen', [{ k: t }], 1)],
      ['Die Teile 3 bis 6 folgen genau den vier Phasen. Teil 7 schaut auf alles zurück.', dokuListe()],
      [grund, i < 6 ? () => kette({ zettel: t, an: i - 2, mark: i - 2 }) : () => kette({ zettel: `nach allen Phasen: ${t}`, fest: true })],
      [`Sie kommt in den Teil <b>${a}</b>.`, () => B.doku(undefined, i)],
      [`Warum nicht «${B.DOKU[fa]}»? ${nicht}`, statt(a, DOKU_TEIL[i], B.DOKU[fa], DOKU_TEIL[fa])],
    ]);
  },
  km42: (p: { i: number }) => {
    const [ort, grund, fa, nicht] = LUECKE[p.i], a = antwort('km42', p);
    return E([
      ['Lies die Register von oben nach unten. Welche Phase des Projekts ist noch nicht vertreten?', roh('km42', p)],
      [ort, hebe(roh('km42', p), ...[p.i - 1, p.i + 1].filter((j) => j < 7).map((j) => B.DOKU[j]))],
      [grund, p.i < 6 ? () => kette({ mark: p.i - 2 }) : () => kette({ zettel: 'Rückblick auf das ganze Projekt', fest: true })],
      [`Beim Fragezeichen fehlt: <b>${a}</b>.`, () => B.doku(undefined, p.i)],
      [`Warum nicht «${B.DOKU[fa]}»? ${nicht}`, dokuListe(p.i)],
    ]);
  },
  km43: (p) => {
    const a = antwort('km43', p);
    return E([
      ['Stelle dir vor, es ist zwei Jahre später. Ein Kunde will ein ähnliches Gelenk. Was brauchst du jetzt?', () => karten('Zwei Jahre später', [{ k: 'Neuer Auftrag: ähnliches Drehgelenk', t: 'Wo fängst du an?' }], 1)],
      ['Auf der Zeichnung steht nur, wie das Teil aussieht. Warum man es so gebaut hat, steht dort nicht.', () => karten('Was sagt die Zeichnung?', [{ k: 'Masse, Toleranzen, Werkstoff', ok: true }, { k: 'Gründe, verworfene Ideen, Bewertung', ok: false }], 1)],
      ['Im Ordner liegt der ganze Weg: Anforderungen, Ideen, Bewertung und Verbesserungen. Darauf kannst du aufbauen.', dokuListe()],
      [`Der Grund ist also: <b>${a}</b>.`, () => karten('Nutzen der Dokumentation', [{ k: 'ähnliche Lösung', t: 'nicht wieder bei null anfangen', mark: true }, { k: 'Erweiterung', t: 'wissen, warum es so gebaut ist', mark: true }])],
      ['Naheliegend, aber falsch: «weil die Werkstatt sie zum Fertigen braucht». Die Werkstatt braucht nur die Zeichnungen und die Stückliste, nicht den Ideenteil.', () => B.doku(undefined, 5)],
    ]);
  },
  km44: (p) => {
    const P = ['Pflichtenheft', 'Kasten', 'S-Diagramm', 'Detailzeichnung'], a = antwort('km44', p);
    const st = (n: number): Bild => () => karten('Velohalter: vier Arbeiten', P.map((k, i) => ({ k: i < n ? `${i + 1}. ${k}` : `${i + 1}. ?`, t: i < n ? B.PHASEN[i] : '', mark: i === n - 1 })), 1);
    return E([
      ['Frage bei jeder Arbeit: Was muss schon auf dem Tisch liegen, damit ich sie machen kann?', () => karten('Vier Arbeiten, noch ungeordnet', ['Detailzeichnung', 'Kasten', 'Pflichtenheft', 'S-Diagramm'].map((k) => ({ k })))],
      ['Der Velohalter braucht Anforderungen: Wie schwer ist das Velo, was darf er kosten? Das <b>Pflichtenheft</b> braucht nichts vorher.', st(1)],
      ['Der <b>Kasten</b> braucht Teilfunktionen wie «Rad halten». Diese kommen aus den Anforderungen. Er liefert Varianten.', st(2)],
      ['Das <b>S-Diagramm</b> braucht Varianten zum Vergleichen. Es liefert die beste.', st(3)],
      [`Die <b>Detailzeichnung</b> braucht die gewählte Lösung. Reihenfolge: <b>${a}</b>.`, st(4)],
      ['Falsch wäre, die Detailzeichnung vor dem S-Diagramm zu machen. Du würdest auch verworfene Varianten fertig zeichnen. Das ist verlorene Arbeit.', statt('zuerst wählen', 'nur eine Lösung fertig zeichnen', 'zuerst zeichnen', 'alle Varianten fertig zeichnen')],
    ]);
  },
};
