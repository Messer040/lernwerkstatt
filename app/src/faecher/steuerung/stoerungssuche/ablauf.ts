// Karte «Ablauf, Ausfallrate, Protokoll» (sb22–sb24).
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { exaktNum } from '../../../core/pruefen';
import { pick } from '../../../core/zahl';
import * as B from './bilder';
import { AL, N, W, folgen, fmt } from './hilfe';

const SCHRITT = ['Schema und Beschreibung holen, Bediener fragen', 'Liste machen: Was kann bei dieser Störung defekt sein?', 'Ohne Spannung schauen: lose Adern, Schmutz, Brandspuren', 'Maschine sicher einschalten und jede Funktion testen', 'Aus Fehlerbild und Schema eine Vermutung aufschreiben', 'Vermutung mit Messungen bestätigen oder korrigieren', 'Spannungsfrei machen, Teil ersetzen, Funktion nochmals prüfen'];
export const TUN = SCHRITT;
const LUECKEN: [number, number][] = [[2, 3], [4, 5], [0, 2], [3, 4], [5, 6], [1, 3]];
const PH = [
  { n: 'Frühausfälle', w: 'Fertigungsmängel zeigen sich in den ersten Betriebsstunden.', t: 'Neue Geräte vor der Auslieferung einige Zeit laufen lassen' },
  { n: 'Zufallsausfälle', w: 'Die Ausfallrate ist klein und etwa gleich hoch.', t: 'Ersatzteile an Lager halten, keinen Tausch auf Vorrat' },
  { n: 'Verschleissausfälle', w: 'Alterung und lange Beanspruchung lassen die Rate steigen.', t: 'Teile vorbeugend ersetzen, bevor sie ausfallen' },
];
export const PHASE = PH;
type Prot = { z: [string, string][]; rot: number; a: string; falsch: [string, string][]; warum: string; gut: [string, string] };
export const PROT: Prot[] = [
  { z: [['Gerät', 'Bandsäge BS 3, Nr. 1187'], ['Störungsmeldung', '–KF2 ist defekt'], ['Befund', 'Spule –KF2 unterbrochen (∞)'], ['Ersetzte Teile', 'Relais –KF2, 24 V DC'], ['Schlussprüfung', 'Start/Stopp 5-mal i. O.'], ['Zeit, Name, Datum', '0,8 h, Meier, 14.10.']], rot: 1,
    a: 'Die Störungsmeldung nennt eine Ursache statt der Beobachtung', falsch: [['Der Befund nennt einen Messwert statt der Beobachtung', 'Ein Messwert im Befund ist gut. Er belegt die Diagnose.'], ['Bei den ersetzten Teilen fehlt der Preis des Relais', 'Der Preis gehört in die Rechnung, nicht zwingend ins Protokoll.'], ['Die Schlussprüfung kommt nach der Reparatur statt vorher', 'Sie gehört an den Schluss.']], warum: 'In die Meldung gehört, was der Bediener sieht. Die Ursache kennt man erst nach dem Messen.', gut: ['Störungsmeldung', 'Säge startet nicht, –PF1 dunkel'] },
  { z: [['Gerät', 'Förderband FB 2, Nr. 0452'], ['Störungsmeldung', 'Band hält manchmal plötzlich an'], ['Befund', 'Ader im Kabel von –BG3 gebrochen'], ['Ersetzte Teile', 'Sensorkabel 5 m, M12'], ['Schlussprüfung', '–'], ['Zeit, Name, Datum', '1,5 h, Keller, 03.11.']], rot: 4,
    a: 'Die Schlussprüfung fehlt', falsch: [['Der Messwert mit dem Ohmmeter fehlt', 'Ein Messwert ist hilfreich, der Befund ist aber klar beschrieben.'], ['Die Ursache fehlt in der Störungsmeldung', 'Die Meldung beschreibt richtig nur die Beobachtung.'], ['Die Seriennummer des Kabels fehlt', 'Ein Kabel hat keine. Länge und Stecker genügen.']], warum: 'Ohne Prüfung weiss niemand, ob die Reparatur gewirkt hat. Bei einem Wackelkontakt ist das besonders wichtig.', gut: ['Schlussprüfung', 'Kabel bewegt, 30 min Lauf i. O.'] },
  { z: [['Gerät', '–'], ['Störungsmeldung', 'Presse hält nach Start nicht'], ['Befund', 'Haltekontakt –KF1 abgebrannt'], ['Ersetzte Teile', 'Relais –KF1, 24 V DC'], ['Schlussprüfung', 'Selbsthaltung 10-mal i. O.'], ['Zeit, Name, Datum', '0,5 h, Huber, 21.11.']], rot: 0,
    a: 'Die Angabe fehlt, welches Gerät repariert wurde', falsch: [['Die Angabe fehlt, wie das Relais funktioniert', 'Das steht im Datenblatt.'], ['Die Angabe fehlt, wer die Presse gekauft hat', 'Das gehört nicht ins Reparaturprotokoll.'], ['Die Angabe fehlt, wie lange die Reparatur dauerte', 'Die Zeit steht in der letzten Zeile: 0,5 h.']], warum: 'Ohne Bezeichnung und Nummer lässt sich das Protokoll später keiner Maschine zuordnen.', gut: ['Gerät', 'Presse PR 7, Nr. 2210'] },
];
export const protGut = (i: number): [string, string][] => PROT[i].z.map((z, j) => (j === PROT[i].rot ? PROT[i].gut : z));

export const ABL: Task[] = [
  task<{ g: [number, number]; o: number[][] }>({
    id: 'sb22', karte: 'ablauf', stufe: 1, familie: 'kette', src: AL('121'), title: 'Störung beheben: in welcher Reihenfolge?',
    gen: () => ({ g: pick(LUECKEN), o: folgen(3) }),
    draw: (p) => B.ablauf({ luecken: p.g }),
    text: () => 'Eine Verpackungsmaschine steht still. Du gehst in sieben Schritten vor. Zwei Schritte fehlen im Bild. Was machst du dort?',
    asks: (p) => [...p.g.map((i, j) => { const f = [0, 1, 2, 3, 4, 5, 6].filter((x) => !p.g.includes(x)), nah = f.sort((a, b) => Math.abs(a - i) - Math.abs(b - i)).slice(0, 2); return W(`${'ab'[j]}) Schritt ${i + 1}`, p.o[j], SCHRITT[i], [p.g[1 - j], ...nah].map((x): [string, string] => [SCHRITT[x], `Das ist Schritt ${x + 1}: ${B.ABLAUF[x]}.`])); }),
      W('c) Warum kommt die Sichtprüfung vor der Funktionsprüfung?', p.o[2], 'Einschalten mit beschädigten Teilen ist gefährlich', [['Nach dem Einschalten sieht man keine Schäden mehr', 'Man sieht sie noch. Der Grund ist die Sicherheit.'], ['Die Funktionsprüfung geht nur ohne Spannung', 'Gerade umgekehrt: Für die Funktionsprüfung braucht es Spannung.'], ['Die Sichtprüfung ersetzt danach das Messen', 'Viele Fehler sieht man nicht. Das Messen bleibt nötig.']])],
    tipps: () => ['Zuerst wissen, dann schauen, dann einschalten, dann messen, dann reparieren.', 'Diagnose = Vermutung. Befund = durch Messen bestätigt.', 'Vor dem Einschalten schaust du die Maschine an. Repariert wird erst mit sicherem Befund.'],
    loesung: (p) => [...p.g.map((i, j) => `${'ab'[j]}) Schritt ${i + 1}, ${B.ABLAUF[i]}: ${SCHRITT[i]}.`), 'c) Eine blanke Ader oder ein gerissenes Gehäuse kann beim Einschalten Menschen verletzen. Solche Mängel behebst du zuerst.', 'Zum Beheben gelten die fünf Sicherheitsregeln (Kapitel Elektro › Sicherheit). Abgehängte Leiter vorher beschriften.'],
    loesungsbild: (p) => B.ablauf({ hervor: p.g }),
  }),

  task<{ ph: number; N: number; q: number; t: number; o: number[][] }>({
    id: 'sb23', karte: 'ablauf', stufe: 2, familie: 'bild', src: AL('119'), title: 'Wann fallen Bauteile aus?',
    gen: () => ({ ph: pick([0, 1, 2]), N: pick([200, 400, 600, 1000]), q: pick([0.5, 1, 1.5]), t: pick([2, 3, 5]), o: folgen(2) }),
    draw: (p) => B.badewanne({ phase: p.ph }),
    text: (p) => `Das Diagramm zeigt, wie oft Bauteile je nach Alter ausfallen (wegen der Form auch «Badewannenkurve»). a) und b) gelten für den <b>gelben Bereich ${p.ph + 1}</b>.<br>c) In einem Werk sind ${p.N} gleiche Relais im mittleren Bereich 2. Pro Jahr fallen ${fmt(p.q)} % davon aus. Defekte Relais werden sofort ersetzt. Mit wie vielen Ausfällen rechnest du in ${p.t} Jahren?`,
    asks: (p) => { const a = [0, 1, 2].filter((i) => i !== p.ph); return [W('a) Bereich', p.o[0], PH[p.ph].n, a.map((i): [string, string] => [PH[i].n, PH[i].w])), W('b) Was hilft hier am meisten?', p.o[1], PH[p.ph].t, a.map((i): [string, string] => [PH[i].t, `Das passt zu Bereich ${i + 1}: ${PH[i].n}.`])), exaktNum(N('c) Ausfälle', 'Stück', (p.N * p.q * p.t) / 100))]; },
    fehler: (p) => [{ ask: 2, v: (p.N * p.q) / 100, msg: `Das sind die Ausfälle in einem Jahr. Gefragt sind ${p.t} Jahre.` }],
    tipps: () => ['Links ist das Bauteil neu, rechts alt.', 'Links: Fehler aus der Fertigung. Mitte: Zufall. Rechts: Abnützung.', 'c) Anzahl mal Ausfallrate mal Zeit. 1 % = 0,01.'],
    loesung: (p) => [`a) ${PH[p.ph].n}. ${PH[p.ph].w}`, `b) ${PH[p.ph].t}.`, `c) ${eq('n = N · λ · t')} ${eq(`n = ${p.N} · ${fmt(p.q / 100, 3)} pro Jahr · ${p.t} Jahre = ${fmt((p.N * p.q * p.t) / 100)}`)} λ (Lambda) ist die Ausfallrate.`],
    loesungsbild: (p) => B.badewanne({ phase: p.ph, namen: true }),
  }),

  task<{ i: number; o: number[][] }>({
    id: 'sb24', karte: 'ablauf', stufe: 2, familie: 'fehler', src: AL('126–127'), title: 'Reparaturprotokoll prüfen',
    gen: () => ({ i: pick([0, 1, 2]), o: folgen(2) }),
    draw: (p) => B.protokoll(PROT[p.i].z),
    text: () => 'Eine Kollegin legt dir dieses Reparaturprotokoll zur Kontrolle vor. a) Was ist daran nicht in Ordnung? b) Im Ordner liegen noch drei Protokolle derselben Maschine aus dem letzten halben Jahr. Jedes Mal wurde das gleiche Relais wegen verbrannter Kontakte ersetzt. Was schliesst du daraus?',
    asks: (p) => [W('a) Mangel im Protokoll', p.o[0], PROT[p.i].a, PROT[p.i].falsch), W('b) Folgerung', p.o[1], 'Ursache suchen, z. B. zu grosser Strom am Kontakt', [['Weiter ersetzen, Relais sind Verschleissteile', 'Drei gleiche Ausfälle in einem halben Jahr sind kein normaler Verschleiss.'], ['Stärkere Sicherung einbauen, dann hält das Relais', '<b>Warnung:</b> Nie. Der Kontakt würde noch stärker belastet.'], ['Protokolle weglassen, der Fehler ist ja bekannt', 'Nur dank der Protokolle hast du die Wiederholung bemerkt.']])],
    tipps: () => ['Frag dich: Kann jemand in zwei Jahren damit etwas anfangen?', 'Nötig sind: Gerät, Meldung (Beobachtung), Befund, ersetzte Teile, Schlussprüfung, Zeit, Name, Datum.', 'Meldung = was man sieht. Befund = was man gemessen hat.'],
    loesung: (p) => [`a) ${PROT[p.i].a}. ${PROT[p.i].warum}`, 'b) Der gleiche Fehler kommt immer wieder: Die Ursache ist noch da. Laststrom messen, Schutzbeschaltung prüfen, wenn nötig ein Schütz einsetzen.', 'Darum lohnt sich das Protokoll: Es zeigt Fehler, die sich wiederholen.'],
    loesungsbild: (p) => B.protokoll(protGut(p.i), { rot: PROT[p.i].rot }),
  }),
];
