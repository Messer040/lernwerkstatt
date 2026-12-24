// Abwechslung Runde 2 (22.12.2026): Ablauf aus dem Text zeichnen, SPS-Protokoll auswerten, Schleife mit Zähler, Zeitbedingung nachschlagen.
// Darstellung nach TB S. 440–445, Endschalter wie im Kapitel (–BG1 eingefahren, –BG2 ausgefahren). Zeiten sind Werte der Aufgabe.
// Im Tabellenbuch stehen zu Grafcet nur Symbole, keine Zahlen: gr49 lässt darum eine Schreibweise nachschlagen (TB S. 442).
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';
import type { Ablauf, Bewegung } from './grafcet';
import { zaehlSchleife } from './bilder-abwechslung';

const ablauf = (s: string): Ablauf => s.split(' ').map((g) => g.split(',') as Bewegung[]);

// ---------- gr46: Mehrfachhub ----------
type P46 = { n: 2 | 3; o: number[][] };
const GR46: Task = task<P46>({
  id: 'gr46', karte: 'entwurf', stufe: 3, familie: 'begruenden', title: 'Mehrmals prägen: Ablauf selbst zeichnen',
  gen: erst<P46>({ n: 2, o: [[1, 0, 2, 3], [1, 0, 2]] }, () => ({ n: pick([2, 3] as const), o: ord(4, 3) })),
  text: (p) => `Zylinder –MM1 spannt ein Blech. Dann prägt Zylinder –MM2 <b>${p.n === 2 ? 'zweimal' : 'dreimal'}</b> hintereinander (jedes Mal ganz aus- und wieder ganz einfahren). Danach öffnet –MM1 die Spannung. Endschalter: –BG1 (–MM1 eingefahren), –BG2 (–MM1 ausgefahren), –BG3 (–MM2 eingefahren), –BG4 (–MM2 ausgefahren). Skizziere das Weg-Schritt-Diagramm und den Grafcet ohne Zähler: für jede Bewegung ein eigener Schritt, davor der Anfangsschritt. a) Wie viele Schritte hat der Grafcet, mit Anfangsschritt? b) In wie vielen Schritten wird –QM2-14 (–MM2 ausfahren) angesteuert? c) Welche Bedingung steht nach einem Schritt, in dem –MM2 einfährt? d) –MM1 ist ausgefahren, –MM2 eingefahren. Warum genügen diese Signale nicht, um den nächsten Befehl zu bestimmen?`,
  asks: (p) => [
    { k: 'a) Schritte', unit: '', v: 2 * p.n + 3, exakt: true, d: 0 },
    { k: 'b) Schritte mit –QM2-14', unit: '', v: p.n, exakt: true, d: 0 },
    W('c) Bedingung', p.o[0], '–BG3', [
      ['–BG4', '–BG4 meldet «–MM2 ausgefahren». Das steht nach dem Ausfahren.'],
      ['–BG1', '–BG1 meldet «–MM1 eingefahren». Das kommt erst ganz am Schluss.'],
      ['–BG2', '–BG2 meldet «–MM1 ausgefahren». Das steht nach dem Spannen.'],
    ]),
    W('d) Grund', p.o[1], 'Gleiche Signale, aber verschiedene nächste Befehle.', [
      ['Gleiche Befehle, aber verschiedene Signale davor.', 'Schau die Stellung «1 aus, 2 ein» an: Die Signale sind immer gleich, der nächste Befehl nicht.'],
      ['Zwei Signale, aber kein Befehl für den Zylinder.', 'Ein Befehl folgt immer: einmal nochmals prägen, einmal öffnen.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: 2 * p.n + 2, msg: 'Das sind die Bewegungen. Der Anfangsschritt kommt noch dazu.' },
    { ask: 0, v: 5, msg: 'So viele wären es bei einmal prägen. Jeder Hub braucht zwei eigene Schritte.' },
    { ask: 1, v: 2 * p.n, msg: 'Ein Hub besteht aus Ausfahren (–QM2-14) und Einfahren (–QM2-12). Zähle nur das Ausfahren.' },
  ],
  tipps: (p) => [`Bewegungen: –MM1 aus, dann ${p.n}-mal –MM2 aus und ein, dann –MM1 ein.`, 'Jede Bewegung endet mit dem Endschalter, der die neue Lage meldet.', 'Such im Weg-Schritt-Diagramm alle Stellen, an denen –MM1 aussen und –MM2 innen ist. Was folgt jeweils?'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('Schritte = Bewegungen + Anfangsschritt')}`,
    `a) ${eq(`2 + 2 · ${p.n} + 1 = <b>${2 * p.n + 3}</b>`)}`,
    `b) <b>${p.n}</b>, einmal pro Hub.`,
    'c) –MM2 ist eingefahren, wenn <b>–BG3</b> meldet.',
    `d) Die Stellung «–MM1 aus, –MM2 ein» kommt ${p.n + 1}-mal vor. ${p.n === 2 ? 'Zweimal' : 'Dreimal'} folgt «prägen», einmal «öffnen». <b>Gleiche Signale, verschiedene Befehle.</b> Darum braucht es einen Ablauf mit Schritten: Der aktive Schritt merkt sich, wo man ist.`,
  ],
  loesungsbild: (p) => B.wegSchritt(ablauf(`1+ ${Array(p.n).fill('2+ 2-').join(' ')} 1-`), { titel: 'Weg-Schritt-Diagramm' }),
});

// ---------- gr47: SPS-Protokoll ----------
type P47 = { d: [number, number, number, number]; L: number; h: number; o: number[][] };
const STEH: Record<number, [string, string]> = { 2: ['–BG2', '–MM1 ausgefahren'], 3: ['–BG4', '–MM2 ausgefahren'], 4: ['–BG3', '–MM2 eingefahren'], 5: ['–BG1', '–MM1 eingefahren'] };
const w47 = (p: P47) => { const t = [0]; p.d.forEach((x) => t.push(+(t[t.length - 1] + x).toFixed(2))); return { t, T: t[4] + p.L }; };
const GR47: Task = task<P47>({
  id: 'gr47', karte: 'trans', stufe: 2, familie: 'fehler', title: 'Protokoll der Steuerung: Wo klemmt es?',
  gen: erst<P47>({ d: [1.2, 2.4, 0.9, 1.5], L: 6, h: 3, o: [[1, 0, 2, 3]] }, () => ({ d: [pick([0.8, 1.2, 1.4]), pick([1.8, 2.4, 3.2]), pick([0.7, 0.9, 1.1]), pick([1.3, 1.5, 1.7])], L: pick([4, 6, 8]), h: pick([2, 3, 4, 5]), o: ord(4) })),
  text: (p) => { const { t } = w47(p), A = ['–MM1 ausfahren', '–MM2 ausfahren', '–MM2 einfahren', '–MM1 einfahren', 'warten']; return `Die Steuerung einer Stanze schreibt auf, wann jeder Schritt beginnt:<table class="tabelle"><tr><th>Schritt</th><th>Aktion</th><th>Beginn in s</th></tr>${[2, 3, 4, 5, 1].map((n, i) => `<tr><td>${n}</td><td>${A[i]}</td><td>${fmt(t[i], 1)}</td></tr>`).join('')}</table>Endschalter: –BG1 (–MM1 eingefahren), –BG2 (–MM1 ausgefahren), –BG3 (–MM2 eingefahren), –BG4 (–MM2 ausgefahren). Im Schritt 1 legt man ${p.L} s lang ein neues Blech ein, dann startet alles neu. a) Wie lange dauert Schritt 3? b) Wie viele Teile schafft die Stanze pro Stunde? c) Am nächsten Tag bleibt die Steuerung im Schritt ${p.h} stehen, obwohl sich der Zylinder richtig bewegt hat. Welchen Endschalter prüfst du zuerst?`; },
  asks: (p) => { const w = w47(p); return [
    { k: 'a) Schritt 3', unit: 's', v: p.d[1], tol: 0.005, d: 1 },
    { k: 'b) Teile pro Stunde', unit: '1/h', v: 3600 / w.T, d: 0 },
    W('c) Endschalter', p.o[0], STEH[p.h][0], [2, 3, 4, 5].filter((n) => n !== p.h).map((n) => [STEH[n][0], `${STEH[n][0]} meldet «${STEH[n][1]}». Darauf wartet Schritt ${n}.`])),
  ]; },
  fehler: (p) => { const w = w47(p); return [
    { ask: 0, v: w.t[2], msg: 'Das ist der Beginn von Schritt 4. Zieh den Beginn von Schritt 3 ab.' },
    { ask: 1, v: 3600 / w.t[4], msg: 'Die Zeit zum Einlegen fehlt noch. Sie gehört zu jedem Teil.' },
    { ask: 1, v: 60 / w.T, msg: 'Eine Stunde hat 3600 Sekunden, nicht 60.' },
  ]; },
  tipps: () => ['Ein Schritt dauert, bis der nächste beginnt.', 'Taktzeit = Beginn von Schritt 1 + Zeit zum Einlegen. Dann 3600 s durch die Taktzeit.', 'Der Schritt endet erst, wenn der Endschalter meldet, dass die Bewegung fertig ist.'],
  loesung: (p) => { const w = w47(p); return [
    `Formel ohne Zahlen: ${eq('t_Schritt = Beginn_nächster − Beginn')} und ${eq('Teile pro h = 3600 s : t_Takt')}`,
    `a) ${eq(`${fmt(w.t[2], 1)} s − ${fmt(w.t[1], 1)} s = <b>${fmt(p.d[1], 1)} s</b>`)}`,
    `b) ${eq(`t_Takt = ${fmt(w.t[4], 1)} s + ${p.L} s = ${fmt(w.T, 1)} s`)}, ${eq(`3600 s : ${fmt(w.T, 1)} s = <b>${fmt(3600 / w.T, 0)} pro Stunde</b>`)}`,
    `c) Schritt ${p.h} wartet auf «${STEH[p.h][1]}», also auf <b>${STEH[p.h][0]}</b>. Warnung: Vor dem Hineingreifen Energie abschalten und die Anlage entlüften.`,
  ]; },
  loesungsbild: (p) => { const { t, T } = w47(p); return B.zeitDiagramm([2, 3, 4, 5].map((n, i) => ({ name: `Schritt ${n}`, iv: [[t[i], t[i + 1]]] as [number, number][] })).concat([{ name: 'Schritt 1', iv: [[t[4], T]] }]), Math.ceil(T), { titel: 'Aktive Schritte über der Zeit' }); },
});

// ---------- gr48: Schleife mit Zähler ----------
type P48 = { n: number; ta: number; te: number; o: number[][] };
const GR48: Task = task<P48>({
  id: 'gr48', karte: 'verzw', stufe: 3, familie: 'umgekehrt', title: 'Schleife: So oft pressen, bis es reicht',
  gen: erst<P48>({ n: 4, ta: 1.5, te: 1, o: [[1, 0, 2, 3]] }, () => ({ n: pick([3, 4, 5, 6]), ta: pick([1.5, 2, 2.5]), te: pick([0.8, 1, 1.2]), o: ord(4) })),
  text: (p) => `Eine Presse verdichtet Pulver mit ${p.n} Hüben. Zeichne den Grafcet mit nur drei Schritten:<br>Schritt 1: Anfangsschritt, wartet auf –SJ1.<br>Schritt 2: –MM1 fährt aus (–QM1-14), der Zähler C zählt eins weiter.<br>Schritt 3: –MM1 fährt ein (–QM1-12).<br>Nach Schritt 3 verzweigt sich der Ablauf: zurück zu Schritt 2 oder zurück zu Schritt 1. Im Schritt 1 steht C auf 0. Endschalter: –BG1 eingefahren, –BG2 ausgefahren. Eine Zählbedingung schreiben wir in eckige Klammern, z. B. [C=1], das * heisst UND. a) Wie oft wird Schritt 2 aktiv? b) Ausfahren dauert ${fmt(p.ta, 1)} s, Einfahren ${fmt(p.te, 1)} s. Wie lange dauert das ganze Pressen? c) Welche Bedingung führt zurück zu Schritt 2?`,
  asks: (p) => [
    { k: 'a) Schritt 2 aktiv', unit: 'mal', v: p.n, exakt: true, d: 0 },
    { k: 'b) Zeit', unit: 's', v: p.n * (p.ta + p.te), tol: 0.005, d: 1 },
    W('c) zurück zu 2', p.o[0], `–BG1*[C<${p.n}]`, [
      [`–BG1*[C=${p.n}]`, 'Dann sind alle Hübe gemacht. Diese Bedingung führt zu Schritt 1.'],
      [`–BG2*[C<${p.n}]`, '–BG2 meldet «ausgefahren». Schritt 3 endet aber, wenn der Zylinder eingefahren ist.'],
      [`–BG1*[C>${p.n}]`, `C wird nie grösser als ${p.n}. Der Ablauf bliebe nach dem ersten Hub stehen.`],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.n - 1, msg: 'So oft springt der Ablauf zurück. Der erste Hub kommt von Schritt 1 her und zählt auch.' },
    { ask: 1, v: p.ta + p.te, msg: 'Das ist nur ein Hub.' },
    { ask: 1, v: p.n * p.ta, msg: 'Das Einfahren gehört zu jedem Hub dazu.' },
  ],
  tipps: () => ['Spiel es durch: Nach dem ersten Ausfahren steht C auf 1.', 'Ein Hub = einmal Schritt 2 und einmal Schritt 3.', 'Nach Schritt 3 darf immer nur eine der beiden Bedingungen wahr sein.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('t = n · (t_aus + t_ein)')}`,
    `a) <b>${p.n}-mal</b>: einmal von Schritt 1 her und ${p.n - 1}-mal über den Rücksprung.`,
    `b) ${eq(`t = ${p.n} · (${fmt(p.ta, 1)} s + ${fmt(p.te, 1)} s) = <b>${fmt(p.n * (p.ta + p.te), 1)} s</b>`)}`,
    `c) Eingefahren und noch nicht fertig: <b>–BG1*[C&lt;${p.n}]</b>. Der andere Weg hat –BG1*[C=${p.n}]. So ist immer klar, wohin es geht.`,
    'Vorteil: Für mehr Hübe änderst du nur eine Zahl. Ohne Zähler bräuchte jeder Hub zwei eigene Schritte.',
  ],
  loesungsbild: (p) => zaehlSchleife(p.n),
});

// ---------- gr49: Zeitbedingung aus dem Auftrag, Schreibweise nachschlagen ----------
type P49 = { t1: number; t2: number; a: number; n: number; o: number[][] };
const w49 = (p: P49) => { const b = p.a + p.n, ein = p.a + p.t1, aus = b + p.t2, kurz = aus + 4; return { b, ein, aus, kurz, kn: p.t1 - 1 }; };
const T49 = 40;
const GR49: Task = task<P49>({
  id: 'gr49', karte: 'akt', stufe: 3, familie: 'umgekehrt', title: 'Absaugung: Bedingung selbst schreiben', src: 'nach TB S. 442',
  gen: erst<P49>({ t1: 3, t2: 6, a: 4, n: 10, o: [[1, 0, 2, 3], [1, 0, 2]] }, () => ({ t1: pick([2, 3, 4]), t2: pick([5, 6, 7, 8]), a: pick([3, 4, 5, 6]), n: pick([8, 10, 12]), o: ord(4, 3) })),
  text: (p) => { const w = w49(p); return `Eine Schleifmaschine hat eine Absaugung mit dem Motor –MA1. Der Sensor –BG5 meldet 1, solange geschliffen wird. Auftrag: Die Absaugung startet erst <b>${p.t1} s nach</b> der Meldung von –BG5. Ist –BG5 wieder 0, läuft sie noch <b>${p.t2} s nach</b>. Schritt 6 ist die ganze Zeit aktiv (0 … ${T49} s). Schlag im Tabellenbuch nach, wie man das schreibt (Grafcet, Aktionen «mit zeitabhängiger Zuweisungsbedingung»). Zeichne dann untereinander –BG5 und –MA1 über der Zeit. –BG5 meldet von ${p.a} s bis ${w.b} s, dann nochmals ganz kurz von ${w.kurz} s bis ${w.kurz + w.kn} s. a) Was steht über dem Aktionskasten? b) Wann startet die Absaugung zum ersten Mal? c) Wie lange läuft sie beim ersten Schleifen? d) Was macht sie bei der kurzen Meldung?`; },
  asks: (p) => { const w = w49(p); return [
    W('a) Bedingung', p.o[0], `${p.t1}s/–BG5/${p.t2}s`, [
      [`${p.t2}s/–BG5/${p.t1}s`, 'Vertauscht: Links vom Signal steht die Einschaltverzögerung, rechts die Ausschaltverzögerung.'],
      [`–BG5/${p.t1}s/${p.t2}s`, 'Das Signal steht zwischen den beiden Zeiten, nicht davor.'],
      [`${p.t1}s/–MA1/${p.t2}s`, 'In die Mitte gehört das Signal, das die Zeit auslöst. –MA1 ist der Motor, er steht im Kasten.'],
    ]),
    { k: 'b) Start bei', unit: 's', v: w.ein, exakt: true, d: 0 },
    { k: 'c) Laufzeit', unit: 's', v: w.aus - w.ein, exakt: true, d: 0 },
    W('d) kurze Meldung', p.o[1], 'Sie startet gar nicht.', [
      [`Sie läuft nur ${w.kn} s lang.`, `–BG5 ist schon wieder 0, bevor die ${p.t1} s Einschaltverzögerung um sind.`],
      [`Sie läuft ${p.t2} s lang nach.`, 'Nachlaufen kann nur, was schon läuft. Die Absaugung ist aber noch aus.'],
    ]),
  ]; },
  fehler: (p) => [
    { ask: 1, v: p.a, msg: 'Hier meldet –BG5. Die Einschaltverzögerung kommt noch dazu.' },
    { ask: 2, v: p.n, msg: 'So lange meldet –BG5. Die Absaugung startet später und läuft nach.' },
    { ask: 2, v: p.n + p.t2, msg: 'Der Start kommt verspätet. Diese Zeit geht vorne weg.' },
    { ask: 2, v: p.n - p.t1, msg: 'Das Nachlaufen fehlt noch.' },
  ],
  tipps: () => ['Im Tabellenbuch steht als Beispiel ein Rührwerk mit zwei Zeiten. Was bedeutet die linke, was die rechte Zeit?', 'Start = steigende Flanke von –BG5 + linke Zeit. Ende = fallende Flanke + rechte Zeit.', 'Bei der kurzen Meldung: Ist –BG5 noch 1, wenn die linke Zeit um ist?'],
  loesung: (p) => { const w = w49(p); return [
    `Formel ohne Zahlen: ${eq('t_ein = Flanke 0→1 + t_1')} und ${eq('t_aus = Flanke 1→0 + t_2')}`,
    `a) <b>${p.t1}s/–BG5/${p.t2}s</b>: links die Einschaltverzögerung, in der Mitte das Signal, rechts die Ausschaltverzögerung.`,
    `b) ${eq(`${p.a} s + ${p.t1} s = <b>${w.ein} s</b>`)}`,
    `c) Ende: ${eq(`${w.b} s + ${p.t2} s = ${w.aus} s`)}. Laufzeit: ${eq(`${w.aus} s − ${w.ein} s = <b>${w.aus - w.ein} s</b>`)}`,
    `d) <b>Sie startet gar nicht.</b> –BG5 meldet nur ${w.kn} s, nötig wären ${p.t1} s. Darum schaltet die Absaugung nicht bei jeder kurzen Berührung ein.`,
  ]; },
  loesungsbild: (p) => { const w = w49(p); return B.zeitDiagramm([{ name: 'Schritt 6', iv: [[0, T49]] }, { name: '–BG5', iv: [[p.a, w.b], [w.kurz, w.kurz + w.kn]] }, { name: '–MA1', iv: [[w.ein, w.aus]] }], T49, { titel: 'Signale über der Zeit' }); },
});

export const ABWECHSLUNG: Task[] = sauber([GR46, GR47, GR48, GR49]);
