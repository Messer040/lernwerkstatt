// Aufgaben zum Kapitel Drehmoment und Hebelgesetz.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import * as B from './bilder';
import { erst } from '../../../core/erst';

const g = 9.81;
const rad = (a: number) => (a * Math.PI) / 180;

export const AUFGABEN: Task[] = [
  task({
    id: 'd1', karte: 'moment', stufe: 1, familie: 'rechnen',
    title: 'Schraubenschlüssel: Drehmoment berechnen',
    gen: () => ({ F: rng(80, 250, 10), l: rng(150, 400, 25) }),
    draw: (p) => B.schluessel(p, 'M'),
    text: (p) => `Ein Monteur zieht eine Schraube an. Er drückt mit ${f('F = ' + p.F + ' N')} senkrecht auf den Schlüssel. Der Hebelarm ist ${l('l = ' + p.l + ' mm')}. Wie gross ist das Drehmoment M?`,
    asks: (p) => [{ k: 'M', unit: 'N·m', v: (p.F * p.l) / 1000 }],
    fehler: (p) => [
      { ask: 0, v: p.F / (p.l / 1000), msg: 'Drehmoment heisst Kraft <b>mal</b> Hebelarm, nicht geteilt.' },
    ],
    tipps: (p) => [
      'Das Drehmoment ist Kraft mal Hebelarm.',
      `Rechne den Hebelarm zuerst in Meter um: ${p.l} mm = ${fmt(p.l / 1000, 3)} m.`,
      `M = ${p.F} N · ${fmt(p.l / 1000, 3)} m`,
    ],
    loesung: (p) => [
      `Formel: ${eq(m('M') + ' = ' + f('F') + ' · ' + l('l'))}`,
      `Hebelarm in Meter: ${l(p.l + ' mm = ' + fmt(p.l / 1000, 3) + ' m')}`,
      `Einsetzen: ${eq(m('M') + ' = ' + f(p.F + ' N') + ' · ' + l(fmt(p.l / 1000, 3) + ' m'))}`,
      `Resultat: ${eq(m('M = ' + fmt((p.F * p.l) / 1000) + ' N·m'))}`,
      'Vorstellung: Doppelter Hebelarm ergibt doppeltes Drehmoment bei gleicher Kraft.',
    ],
  }),

  task({
    id: 'd2', karte: 'moment', stufe: 1, familie: 'umgekehrt',
    title: 'Schraubenschlüssel: Kraft berechnen',
    gen: () => ({ M: rng(20, 120, 10), l: rng(200, 400, 25) }),
    draw: (p) => B.schluessel(p, 'F'),
    text: (p) => `Eine Schraube soll mit ${m('M = ' + p.M + ' N·m')} angezogen werden. Der Schlüssel hat den Hebelarm ${l('l = ' + p.l + ' mm')}. Welche Kraft F ist nötig?`,
    asks: (p) => [{ k: 'F', unit: 'N', v: (p.M * 1000) / p.l }],
    fehler: (p) => [{ ask: 0, v: (p.M * p.l) / 1000, msg: 'Du hast M mal l gerechnet. Für die Kraft musst du M <b>durch</b> l teilen.' }],
    tipps: (p) => [
      'Stelle M = F · l nach F um.',
      'F = M : l. Der Hebelarm muss in Meter stehen.',
      `F = ${p.M} N·m : ${fmt(p.l / 1000, 3)} m`,
    ],
    loesung: (p) => [
      `Formel umstellen: ${eq(f('F') + ' = ' + m('M') + ' : ' + l('l'))}`,
      `Einsetzen: ${eq(f('F') + ' = ' + m(p.M + ' N·m') + ' : ' + l(fmt(p.l / 1000, 3) + ' m'))}`,
      `Resultat: ${eq(f('F = ' + fmt((p.M * 1000) / p.l) + ' N'))}`,
      'Vorstellung: Ein längerer Schlüssel braucht weniger Kraft für dasselbe Drehmoment.',
    ],
  }),

  task({
    id: 'd3', karte: 'gleichgewicht', stufe: 1, familie: 'rechnen',
    title: 'Zweiseitiger Hebel: Brechstange',
    gen: () => ({ F1: rng(600, 2400, 200), l1: rng(150, 300, 50), l2: rng(600, 1000, 100) }),
    draw: (p) => B.hebel({ l1: p.l1, lr: p.l2 }, { kiste: true, f1: `F_1 = ${p.F1} N`, d1: `l_1 = ${p.l1}`, rechts: [[p.l2, 'F_2 = ?']], masse: [[p.l2, `l_2 = ${p.l2}`, 0]] }),
    text: (p) => `Eine Kiste drückt mit ${f('F₁ = ' + p.F1 + ' N')} auf das kurze Ende einer Brechstange. Die Hebelarme sind ${l('l₁ = ' + p.l1 + ' mm')} und ${l('l₂ = ' + p.l2 + ' mm')}. Mit welcher Kraft F₂ muss man drücken, damit Gleichgewicht herrscht?`,
    asks: (p) => [{ k: 'F₂', unit: 'N', v: (p.F1 * p.l1) / p.l2 }],
    fehler: (p) => [{ ask: 0, v: (p.F1 * p.l2) / p.l1, msg: 'Die Hebelarme sind vertauscht. Die grosse Kraft gehört zum kurzen Arm.' }],
    tipps: () => [
      'Im Gleichgewicht gilt ΣM↻ = ΣM↺: rechtsdrehendes Moment = linksdrehendes Moment.',
      'F₁ · l₁ = F₂ · l₂',
      'F₂ = F₁ · l₁ : l₂. Die Einheit mm kürzt sich weg.',
    ],
    loesung: (p) => [
      `Hebelgesetz: ${eq(f('F₁') + ' · ' + l('l₁') + ' = ' + f('F₂') + ' · ' + l('l₂'))}`,
      `Umstellen: ${eq(f('F₂') + ' = ' + f('F₁') + ' · ' + l('l₁') + ' : ' + l('l₂'))}`,
      `Einsetzen: ${eq(f('F₂') + ' = ' + f(p.F1 + ' N') + ' · ' + l(p.l1 + ' mm') + ' : ' + l(p.l2 + ' mm'))}`,
      `Resultat: ${eq(f('F₂ = ' + fmt((p.F1 * p.l1) / p.l2) + ' N'))}`,
      'Die Einheit mm kürzt sich weg. Umrechnen ist hier nicht nötig.',
    ],
  }),

  task({
    id: 'd4', karte: 'einseitig', stufe: 2, familie: 'rechnen',
    title: 'Einseitiger Hebel: Schubkarre',
    gen: () => ({ m: rng(40, 90, 10), l1: rng(300, 500, 50), l2: rng(1000, 1400, 100) }),
    draw: B.schubkarre,
    text: (p) => `Eine Schubkarre ist mit m = ${p.m} kg beladen. Der Schwerpunkt der Last liegt ${l('l₁ = ' + p.l1 + ' mm')} hinter der Radachse D. Die Griffe sind ${l('l₂ = ' + p.l2 + ' mm')} von D entfernt. Berechne a) die Gewichtskraft F_G und b) die Kraft F an den Griffen. (g = 9,81 m/s²)`,
    asks: (p) => [
      { k: 'a) F_G', unit: 'N', v: p.m * g },
      { k: 'b) F', unit: 'N', v: (p.m * g * p.l1) / p.l2 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.m, msg: 'Die Masse ist noch keine Kraft. Rechne F_G = m · g.' },
      { ask: 1, v: (p.m * g * p.l2) / p.l1, msg: 'Die Hebelarme sind vertauscht. Die Last liegt näher am Rad als die Griffe.' },
      { ask: 1, v: (p.m * p.l1) / p.l2, msg: 'Du hast mit der Masse statt mit der Gewichtskraft gerechnet.' },
    ],
    tipps: () => [
      'Zuerst die Gewichtskraft: F_G = m · g.',
      'Drehpunkt ist die Radachse D. Beide Kräfte greifen auf derselben Seite an: einseitiger Hebel.',
      'F · l₂ = F_G · l₁',
    ],
    loesung: (p) => {
      const FG = p.m * g;
      return [
        `Gewichtskraft: ${eq(f('F_G') + ' = m · g = ' + p.m + ' kg · 9,81 m/s² = ' + f(fmt(FG) + ' N'))}`,
        `Hebelgesetz um D: ${eq(f('F') + ' · ' + l('l₂') + ' = ' + f('F_G') + ' · ' + l('l₁'))}`,
        `Umstellen und einsetzen: ${eq(f('F') + ' = ' + f(fmt(FG) + ' N') + ' · ' + l(p.l1 + ' mm') + ' : ' + l(p.l2 + ' mm'))}`,
        `Resultat: ${eq(f('F = ' + fmt((FG * p.l1) / p.l2) + ' N'))}`,
        'Vorstellung: Das Rad trägt den Rest der Last. Je näher die Last am Rad liegt, desto leichter wird es an den Griffen.',
      ];
    },
  }),

  task({
    id: 'd5', karte: 'gleichgewicht', stufe: 2, familie: 'rechnen',
    title: 'Hebel mit drei Kräften',
    gen: () => ({ F1: rng(400, 800, 100), l1: pick([300, 400, 500]), F2: pick([100, 150, 200]), l2: pick([200, 300]), l3: pick([500, 600]) }),
    draw: (p) => B.hebel({ l1: p.l1, lr: p.l3 }, { f1: `F_1 = ${p.F1} N`, d1: `l_1 = ${p.l1}`, rechts: [[p.l2, `F_2 = ${p.F2} N`], [p.l3, 'F_3 = ?']], masse: [[p.l2, `l_2 = ${p.l2}`, 0], [p.l3, `l_3 = ${p.l3}`, 1]] }),
    text: (p) => `An einem Hebel greifen drei Kräfte an: links ${f('F₁ = ' + p.F1 + ' N')} mit ${l('l₁ = ' + p.l1 + ' mm')}, rechts ${f('F₂ = ' + p.F2 + ' N')} mit ${l('l₂ = ' + p.l2 + ' mm')} und F₃ mit ${l('l₃ = ' + p.l3 + ' mm')}. Wie gross muss F₃ sein, damit Gleichgewicht herrscht?`,
    asks: (p) => [{ k: 'F₃', unit: 'N', v: (p.F1 * p.l1 - p.F2 * p.l2) / p.l3 }],
    fehler: (p) => [
      { ask: 0, v: (p.F1 * p.l1 + p.F2 * p.l2) / p.l3, msg: 'F₂ dreht in die gleiche Richtung wie F₃. Ihr Moment hilft also mit und wird abgezogen, nicht addiert.' },
      { ask: 0, v: (p.F1 * p.l1) / p.l3, msg: 'Du hast F₂ vergessen. Alle Momente zählen.' },
    ],
    tipps: () => [
      'ΣM↻ = ΣM↺: Summe aller rechtsdrehenden Momente = Summe aller linksdrehenden Momente.',
      'F₂ · l₂ + F₃ · l₃ = F₁ · l₁',
      'F₃ = (F₁ · l₁ − F₂ · l₂) : l₃',
    ],
    loesung: (p) => {
      const ML = (p.F1 * p.l1) / 1000, M2 = (p.F2 * p.l2) / 1000, F3 = (p.F1 * p.l1 - p.F2 * p.l2) / p.l3;
      return [
        `Hebelgesetz: ${eq(m('ΣM↻') + ' = ' + m('ΣM↺'))}`,
        `Ausgeschrieben: ${eq(f('F₂') + ' · ' + l('l₂') + ' + ' + f('F₃') + ' · ' + l('l₃') + ' = ' + f('F₁') + ' · ' + l('l₁'))}`,
        `Linksdrehend ↺: ${eq(m('M₁') + ' = ' + p.F1 + ' N · ' + fmt(p.l1 / 1000, 2) + ' m = ' + m(fmt(ML) + ' N·m'))}`,
        `Rechtsdrehend ↻ von F₂: ${eq(m('M₂') + ' = ' + p.F2 + ' N · ' + fmt(p.l2 / 1000, 2) + ' m = ' + m(fmt(M2) + ' N·m'))}`,
        `Für F₃ bleibt: ${eq(m('M₃') + ' = ' + fmt(ML) + ' N·m − ' + fmt(M2) + ' N·m = ' + m(fmt(ML - M2) + ' N·m'))}`,
        `Resultat: ${eq(f('F₃') + ' = ' + m(fmt(ML - M2) + ' N·m') + ' : ' + l(fmt(p.l3 / 1000, 2) + ' m') + ' = ' + f(fmt(F3) + ' N'))}`,
      ];
    },
  }),

  task({
    id: 'd6', karte: 'einseitig', stufe: 2, familie: 'rechnen',
    title: 'Bremspedal mit Hauptzylinder',
    gen: () => ({ FP: rng(80, 150, 10), l1: rng(220, 300, 10), l2: rng(50, 80, 5) }),
    draw: B.pedal,
    text: (p) => `Der Fahrer drückt mit ${f('F_P = ' + p.FP + ' N')} auf das Bremspedal. Das Pedal dreht um D. Die Hebelarme sind ${l('l₁ = ' + p.l1 + ' mm')} und ${l('l₂ = ' + p.l2 + ' mm')}. Wie gross ist die Kraft F_K an der Druckstange?`,
    asks: (p) => [{ k: 'F_K', unit: 'N', v: (p.FP * p.l1) / p.l2 }],
    fehler: (p) => [{ ask: 0, v: (p.FP * p.l2) / p.l1, msg: 'Die Hebelarme sind vertauscht. Das Pedal soll die Kraft verstärken, nicht schwächen.' }],
    tipps: () => [
      'Beide Hebelarme werden vom Drehpunkt D aus gemessen.',
      'F_P · l₁ = F_K · l₂',
      'F_K = F_P · l₁ : l₂',
    ],
    loesung: (p) => [
      `Hebelgesetz um D: ${eq(f('F_P') + ' · ' + l('l₁') + ' = ' + f('F_K') + ' · ' + l('l₂'))}`,
      `Umstellen: ${eq(f('F_K') + ' = ' + f('F_P') + ' · ' + l('l₁') + ' : ' + l('l₂'))}`,
      `Einsetzen: ${eq(f('F_K') + ' = ' + f(p.FP + ' N') + ' · ' + l(p.l1 + ' mm') + ' : ' + l(p.l2 + ' mm'))}`,
      `Resultat: ${eq(f('F_K = ' + fmt((p.FP * p.l1) / p.l2) + ' N'))}`,
      `Vorstellung: Das Pedal verstärkt die Fusskraft um den Faktor l₁ : l₂ = ${fmt(p.l1 / p.l2)}.`,
    ],
  }),

  task({
    id: 'd7', karte: 'einseitig', stufe: 2, familie: 'rechnen',
    title: 'Seilwinde mit Handkurbel',
    gen: () => ({ FG: rng(400, 900, 100), L: rng(300, 450, 50), R: rng(80, 120, 10) }),
    draw: B.winde,
    text: (p) => `An einer Seilwinde hängt eine Last mit ${f('F_G = ' + p.FG + ' N')}. Die Trommel hat den Radius ${l('R = ' + p.R + ' mm')}. Die Kurbel hat die Länge ${l('L = ' + p.L + ' mm')}. Welche Handkraft F_H hält die Last im Gleichgewicht?`,
    asks: (p) => [{ k: 'F_H', unit: 'N', v: (p.FG * p.R) / p.L }],
    fehler: (p) => [
      { ask: 0, v: (p.FG * p.L) / p.R, msg: 'Die Hebelarme sind vertauscht. Die Kurbel ist länger als der Trommelradius, also braucht die Hand weniger Kraft.' },
      { ask: 0, v: (p.FG * 2 * p.R) / p.L, msg: 'Du hast den Durchmesser genommen. Das Seil zieht am Radius R.' },
    ],
    tipps: () => [
      'Drehpunkt ist die Trommelachse. Das Seil zieht am Trommelradius R.',
      'F_H · L = F_G · R',
      'F_H = F_G · R : L',
    ],
    loesung: (p) => [
      `Hebelgesetz um die Trommelachse: ${eq(f('F_H') + ' · ' + l('L') + ' = ' + f('F_G') + ' · ' + l('R'))}`,
      `Umstellen: ${eq(f('F_H') + ' = ' + f('F_G') + ' · ' + l('R') + ' : ' + l('L'))}`,
      `Einsetzen: ${eq(f('F_H') + ' = ' + f(p.FG + ' N') + ' · ' + l(p.R + ' mm') + ' : ' + l(p.L + ' mm'))}`,
      `Resultat: ${eq(f('F_H = ' + fmt((p.FG * p.R) / p.L) + ' N'))}`,
      'Vorstellung: Der Radius der Trommel ist der Hebelarm der Last. Die Kurbel ist der Hebelarm der Hand.',
    ],
  }),

  task({
    id: 'd8', karte: 'kombi', stufe: 3, familie: 'kette',
    title: 'Sicherheitsventil mit Hebel und Gewicht',
    gen: () => ({ p: rng(4, 10, 1), d: pick([30, 40, 50]), a: pick([80, 100, 120]), b: pick([400, 450, 500, 600]) }),
    draw: B.ventil,
    text: (p) => `Ein Dampfkessel steht unter dem Druck p = ${p.p} bar. Das Ventil hat den Durchmesser d = ${p.d} mm. Es soll genau bei diesem Druck öffnen. Die Hebelarme sind ${l('a = ' + p.a + ' mm')} und ${l('b = ' + p.b + ' mm')}. Berechne a) die Kraft F_V des Dampfes auf das Ventil und b) die nötige Gewichtskraft F_G. (Das Eigengewicht des Hebels wird vernachlässigt.)`,
    asks: (p) => {
      const FV = (p.p * 0.1 * Math.PI * p.d * p.d) / 4;
      return [
        { k: 'a) F_V', unit: 'N', v: FV },
        { k: 'b) F_G', unit: 'N', v: (FV * p.a) / p.b },
      ];
    },
    fehler: (p) => {
      const FV = (p.p * 0.1 * Math.PI * p.d * p.d) / 4;
      return [
        { ask: 0, v: FV * 10, msg: 'Der Druck ist noch in bar. 1 bar = 0,1 N/mm².' },
        { ask: 0, v: FV * 4, msg: 'Bei der Kreisfläche fehlt «: 4». A = π · d² : 4.' },
        { ask: 1, v: (FV * p.b) / p.a, msg: 'Die Hebelarme sind vertauscht. Das Gewicht hängt weiter aussen, also genügt weniger Kraft.' },
      ];
    },
    tipps: () => [
      'Schritt 1: Kraft aus Druck, F = p · A. Schritt 2: Hebelgesetz um D.',
      'Die Ventilfläche ist ein Kreis: A = π · d² : 4. Und 1 bar = 0,1 N/mm².',
      'F_V = p · A, danach F_G · b = F_V · a',
    ],
    loesung: (p) => {
      const A = (Math.PI * p.d * p.d) / 4, FV = p.p * 0.1 * A;
      return [
        `Ventilfläche: ${eq('A = π · d² : 4 = π · (' + p.d + ' mm)² : 4 = ' + fmt(A) + ' mm²')}`,
        `Druck umrechnen: ${eq('p = ' + p.p + ' bar = ' + fmt(p.p * 0.1, 1) + ' N/mm²')}`,
        `Kraft des Dampfes: ${eq(f('F_V') + ' = p · A = ' + fmt(p.p * 0.1, 1) + ' N/mm² · ' + fmt(A) + ' mm² = ' + f(fmt(FV) + ' N'))}`,
        `Hebelgesetz um D: ${eq(f('F_G') + ' · ' + l('b') + ' = ' + f('F_V') + ' · ' + l('a'))}`,
        `Einsetzen: ${eq(f('F_G') + ' = ' + f(fmt(FV) + ' N') + ' · ' + l(p.a + ' mm') + ' : ' + l(p.b + ' mm'))}`,
        `Resultat: ${eq(f('F_G = ' + fmt((FV * p.a) / p.b) + ' N'))}`,
        'Vorstellung: Der Dampf drückt nahe am Drehpunkt. Das Gewicht hängt weit aussen. Darum genügt ein kleines Gewicht.',
      ];
    },
  }),

  task({
    id: 'd9', karte: 'moment', stufe: 3, familie: 'bild',
    title: 'Schräge Kraft: wirksamer Hebelarm',
    gen: () => ({ F: rng(100, 300, 20), L: pick([200, 250, 300]), al: pick([30, 60]) }),
    draw: (p) => B.schraeg(p, false),
    loesungsbild: (p) => B.schraeg(p, true),
    text: (p) => `Die Kraft ${f('F = ' + p.F + ' N')} greift am Ende eines Schlüssels mit der Länge L = ${p.L} mm an. Sie wirkt schräg, unter α = ${p.al}° zum Schlüssel. Berechne a) den wirksamen Hebelarm l und b) das Drehmoment M.`,
    asks: (p) => {
      const le = p.L * Math.sin(rad(p.al));
      return [
        { k: 'a) l', unit: 'mm', v: le },
        { k: 'b) M', unit: 'N·m', v: (p.F * le) / 1000 },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.L * Math.cos(rad(p.al)), msg: 'Kosinus statt Sinus. Der Hebelarm liegt dem Winkel α gegenüber.' },
      { ask: 0, v: p.L, msg: 'Das ist die ganze Schlüssellänge. Der wirksame Hebelarm ist der senkrechte Abstand zur Wirkungslinie.' },
      { ask: 1, v: (p.F * p.L) / 1000, msg: 'Du hast mit der ganzen Länge L gerechnet. Bei schräger Kraft zählt nur der wirksame Hebelarm l.' },
    ],
    tipps: () => [
      'Der Hebelarm ist der senkrechte Abstand vom Drehpunkt D zur Wirkungslinie der Kraft.',
      'Im Bild entsteht ein rechtwinkliges Dreieck mit der Hypotenuse L.',
      'l = L · sin α, danach M = F · l',
    ],
    loesung: (p) => {
      const le = p.L * Math.sin(rad(p.al));
      return [
        'Der Hebelarm steht immer senkrecht auf der Wirkungslinie. Im Bild ist er blau gestrichelt.',
        `Rechtwinkliges Dreieck: ${eq(l('l') + ' = L · sin α = ' + p.L + ' mm · sin ' + p.al + '° = ' + l(fmt(le) + ' mm'))}`,
        `Drehmoment: ${eq(m('M') + ' = ' + f('F') + ' · ' + l('l') + ' = ' + f(p.F + ' N') + ' · ' + l(fmt(le / 1000, 3) + ' m'))}`,
        `Resultat: ${eq(m('M = ' + fmt((p.F * le) / 1000) + ' N·m'))}`,
        `Vergleich: Senkrecht (α = 90°) wäre M = ${fmt((p.F * p.L) / 1000)} N·m. Schräg ziehen verschenkt Drehmoment.`,
      ];
    },
    // Zwei Wege wie an der Tafel (Lehrer, 02.12.2026). Lehrer schreibt r statt L und r' statt l.
    erklaerung: (p) => {
      const a = rad(p.al), Fy = p.F * Math.sin(a), le = p.L * Math.sin(a), M = (p.F * le) / 1000;
      return {
        schritte: [
          { cap: `Die Kraft F = ${p.F} N greift schräg am Schlüssel an, α = ${p.al}° zum Schlüssel. Nur was senkrecht zum Schlüssel wirkt, dreht.`, bild: () => B.schraegZerlegt(p, false) },
          { cap: `Weg 1 (Tafel): F zerlegen. F_x zeigt entlang dem Schlüssel zum Drehpunkt und dreht nicht. F_y = F · sin α = ${fmt(Fy)} N dreht.`, bild: () => B.schraegZerlegt(p, true) },
          { cap: `M = F_y · r = F · sin α · r = ${fmt(Fy)} N · ${fmt(p.L / 1000, 3)} m = ${fmt(M)} N·m.`, bild: () => B.schraegZerlegt(p, true) },
          { cap: `Weg 2 (Tafel): wirksamer Hebelarm r' (im Bild l, und r heisst hier L). Er steht senkrecht auf der Wirkungslinie: r' = r · sin α = ${fmt(le)} mm.`, bild: () => B.schraeg(p, true) },
          { cap: `M = F · r' = F · r · sin α = ${fmt(M)} N·m. Beide Wege geben dasselbe.`, bild: () => B.schraeg(p, true) },
        ],
        alltag: 'Eine Tür lässt sich am leichtesten öffnen, wenn du senkrecht zur Tür drückst. Schräg drücken braucht mehr Kraft.',
        falle: 'Mit der ganzen Länge r rechnen. Bei schräger Kraft zählt nur F_y oder der wirksame Hebelarm r\'.',
        test: 'M = F · r · sin α. Entweder F_y = F · sin α mal r, oder F mal r\' = r · sin α.',
      };
    },
  }),

  // ---------- neue Familien ----------

  task({
    id: 'd10', karte: 'moment', stufe: 1, familie: 'fehler',
    title: 'Fehler finden: Lenas Drehmoment',
    gen: () => ({ F: rng(100, 200, 10), l: pick([250, 300, 400]) }),
    draw: (p) => B.schluessel(p, 'M'),
    text: (p) => `Lena rechnet das Drehmoment am Schlüssel aus: «M = ${p.F} N · ${p.l} mm = ${fmt(p.F * p.l)} N·m». Was ist falsch?`,
    asks: (p) => [{
      kind: 'choice', k: 'Fehler',
      opts: [
        `Sie hat mm nicht in m umgerechnet. Richtig ist M = ${fmt((p.F * p.l) / 1000)} N·m.`,
        'Sie hätte F durch l teilen müssen.',
        'Sie hätte den doppelten Hebelarm nehmen müssen.',
        'Nichts, die Rechnung stimmt.',
      ],
      a: 0,
      why: [undefined, 'M = F · l bleibt richtig. Das Problem ist die Einheit.', 'Der Hebelarm geht vom Drehpunkt bis zur Kraft. Er wird nicht verdoppelt.', `Ein Monteur schafft mit der Hand etwa 20 bis 100 N·m. ${fmt(p.F * p.l)} N·m ist viel zu gross.`],
    }],
    tipps: () => ['Schau auf die Einheiten in Lenas Rechnung.', 'N · mm ergibt N·mm, nicht N·m.', '1 N·m = 1000 N·mm'],
    loesung: (p) => [
      `N · mm ergibt ${m('N·mm')}. Lena hat ${fmt(p.F * p.l)} N·mm gerechnet, aber N·m hingeschrieben.`,
      `Umrechnen: ${eq(m(fmt(p.F * p.l) + ' N·mm = ' + fmt((p.F * p.l) / 1000) + ' N·m'))}`,
      'Kontrolle mit Gefühl: Ein Monteur schafft von Hand etwa 20 bis 100 N·m.',
    ],
  }),

  task({
    id: 'd11', karte: 'moment', stufe: 1, familie: 'schaetzen',
    title: 'Schätzen: Radmutter anziehen',
    gen: () => ({ M: pick([100, 110, 120, 130]), l: pick([400, 500]) }),
    draw: (p) => B.schluessel(p, 'F'),
    text: (p) => `Du ziehst eine Radmutter am Auto mit ${m('M = ' + p.M + ' N·m')} an. Dein Schlüssel ist ${l('l = ' + p.l + ' mm')} lang. Ohne Taschenrechner: Welche Handkraft brauchst du ungefähr?`,
    asks: (p) => {
      const F = (p.M * 1000) / p.l;
      return [{
        kind: 'choice', k: 'Kraft etwa',
        opts: [`${fmt(F / 10, 0)} N`, `${fmt(F, 0)} N`, `${fmt(F * 10, 0)} N`],
        a: 1,
        why: ['Zu klein. Hast du mit 5 m statt 0,5 m gerechnet?', undefined, 'Zu gross. Hast du mm nicht in m umgerechnet?'],
      }];
    },
    tipps: () => ['F = M : l', 'Rechne l in Meter: 500 mm = 0,5 m.', 'Durch 0,5 teilen heisst mal 2 rechnen.'],
    loesung: (p) => [
      `${eq(f('F') + ' = ' + m(p.M + ' N·m') + ' : ' + l(fmt(p.l / 1000, 1) + ' m') + ' = ' + f(fmt((p.M * 1000) / p.l, 0) + ' N'))}`,
      'Das entspricht etwa dem Gewicht von 20 bis 30 kg. Das schafft man gut von Hand.',
    ],
  }),

  task({
    id: 'd12', karte: 'einseitig', stufe: 2, familie: 'waswaere',
    title: 'Was wäre wenn: Last in der Schubkarre verschieben',
    gen: () => ({ m: rng(50, 90, 10), l1: 500, l1n: pick([300, 350]), l2: rng(1200, 1400, 100) }),
    draw: (p) => B.schubkarre({ m: p.m, l1: p.l1, l2: p.l2 }),
    text: (p) => `In der Schubkarre liegen m = ${p.m} kg. Der Schwerpunkt liegt ${l('l₁ = ' + p.l1 + ' mm')} hinter der Radachse, die Griffe sind ${l('l₂ = ' + p.l2 + ' mm')} entfernt. Du schiebst die Last nach vorne, bis ${l('l₁ = ' + p.l1n + ' mm')}. a) Was passiert mit der Kraft an den Griffen? b) Wie gross ist sie danach? (g = 9,81 m/s²)`,
    asks: (p) => [
      { kind: 'choice', k: 'a) Kraft an den Griffen', opts: ['wird kleiner', 'bleibt gleich', 'wird grösser'], a: 0, why: [undefined, 'Das Moment der Last hängt vom Hebelarm ab. Der wird kürzer.', 'Der Hebelarm der Last wird kürzer, also auch ihr Moment.'] },
      { k: 'b) F neu', unit: 'N', v: (p.m * g * p.l1n) / p.l2 },
    ],
    fehler: (p) => [{ ask: 1, v: (p.m * g * p.l1) / p.l2, msg: 'Das ist die Kraft vorher. Rechne mit dem neuen Hebelarm.' }],
    tipps: () => ['Nur der Hebelarm der Last ändert sich.', 'F · l₂ = F_G · l₁ mit dem neuen l₁', 'F_neu = m · g · l₁,neu : l₂'],
    loesung: (p) => {
      const FG = p.m * g;
      return [
        `Der Hebelarm der Last sinkt von ${p.l1} mm auf ${p.l1n} mm. Das Moment der Last sinkt im gleichen Verhältnis.`,
        `${eq(f('F_neu') + ' = ' + f(fmt(FG) + ' N') + ' · ' + l(p.l1n + ' mm') + ' : ' + l(p.l2 + ' mm') + ' = ' + f(fmt((FG * p.l1n) / p.l2) + ' N'))}`,
        `Vorher waren es ${fmt((FG * p.l1) / p.l2)} N. Darum lädt man schwere Sachen möglichst nahe ans Rad.`,
      ];
    },
  }),

  task({
    id: 'd13', karte: 'gleichgewicht', stufe: 2, familie: 'umgekehrt',
    title: 'Umgekehrt: Wie lang muss die Brechstange sein?',
    gen: () => ({ F1: rng(1600, 3000, 200), l1: rng(100, 200, 25), F2: pick([300, 350, 400]) }),
    draw: (p) => B.hebel({ l1: p.l1, lr: (p.F1 * p.l1) / p.F2 }, { kiste: true, f1: `F_1 = ${p.F1} N`, d1: `l_1 = ${p.l1}`, rechts: [[(p.F1 * p.l1) / p.F2, `F_2 = ${p.F2} N`]], masse: [[(p.F1 * p.l1) / p.F2, 'l_2 = ?', 0]] }),
    text: (p) => `Eine Kiste drückt mit ${f('F₁ = ' + p.F1 + ' N')} auf eine Brechstange, ${l('l₁ = ' + p.l1 + ' mm')} vom Drehpunkt entfernt. Du kannst höchstens mit ${f('F₂ = ' + p.F2 + ' N')} drücken. Wie lang muss der Hebelarm l₂ mindestens sein?`,
    asks: (p) => [{ k: 'l₂', unit: 'mm', v: (p.F1 * p.l1) / p.F2 }],
    fehler: (p) => [{ ask: 0, v: (p.F2 * p.l1) / p.F1, msg: 'Die Kräfte sind vertauscht. Mit wenig Kraft brauchst du einen langen Arm.' }],
    tipps: () => ['Gleichgewicht: F₁ · l₁ = F₂ · l₂', 'Stelle nach l₂ um.', 'l₂ = F₁ · l₁ : F₂'],
    loesung: (p) => [
      `Hebelgesetz: ${eq(f('F₁') + ' · ' + l('l₁') + ' = ' + f('F₂') + ' · ' + l('l₂'))}`,
      `Umstellen: ${eq(l('l₂') + ' = ' + f('F₁') + ' · ' + l('l₁') + ' : ' + f('F₂'))}`,
      `Resultat: ${eq(l('l₂ = ' + fmt((p.F1 * p.l1) / p.F2) + ' mm'))}`,
      'Merke: Kraft sparen kostet Weg. Der lange Arm bewegt sich weiter als der kurze.',
    ],
  }),

  // ---------------- Aufgaben vom BBZ-Blatt (03.12.2026): eigene Werte und Motive ----------------
  task({
    id: 'd14', karte: 'moment', stufe: 1, familie: 'rechnen', src: 'nach BBZ-Blatt Drehmoment',
    title: 'Riemenscheibe: Drehmoment aus dem Riemenzug',
    gen: () => ({ d: rng(160, 400, 20), F: rng(200, 900, 50) }),
    draw: (p) => B.riemenscheibe({ d: p.d, F: p.F }),
    text: (p) => `Ein Riemen zieht mit ${f('F = ' + p.F + ' N')} an einer Riemenscheibe mit ${l('d = ' + p.d + ' mm')}. Wie gross ist das Drehmoment an der Welle?`,
    asks: (p) => [{ k: 'M', unit: 'N·m', v: (p.F * p.d) / 2000 }],
    fehler: (p) => [
      { ask: 0, v: (p.F * p.d) / 1000, msg: 'Der Hebelarm ist der Radius r = d : 2, nicht der Durchmesser.' },
      { ask: 0, v: (p.F * p.d) / 2, msg: 'Das ist das Moment in N·mm. Rechne r in m um (oder teile durch 1000).' },
    ],
    tipps: (p) => ['Der Riemen zieht tangential am Rand der Scheibe.', `Hebelarm = Radius: r = ${p.d} : 2 = ${p.d / 2} mm = ${fmt(p.d / 2000, 3)} m`, 'M = F · r'],
    loesung: (p) => [
      `Formel: ${eq(m('M') + ' = ' + f('F') + ' · ' + l('r'))}`,
      `Hebelarm: ${l('r = d : 2 = ' + p.d / 2 + ' mm = ' + fmt(p.d / 2000, 3) + ' m')}`,
      `Einsetzen: ${eq(m('M') + ' = ' + f(p.F + ' N') + ' · ' + l(fmt(p.d / 2000, 3) + ' m') + ' = ' + m(fmt((p.F * p.d) / 2000) + ' N·m'))}`,
    ],
  }),

  task({
    id: 'd15', karte: 'einseitig', stufe: 2, familie: 'umgekehrt', src: 'nach BBZ-Blatt Drehmoment',
    title: 'Knebel: Kraft pro Hand',
    gen: () => ({ L: rng(200, 500, 50), M: rng(15, 60, 5) }),
    draw: (p) => B.knebel({ L: p.L, M: p.M }),
    text: (p) => `Mit einem Knebel (Windeisen, ${l('L = ' + p.L + ' mm')} lang) schneidest du ein Gewinde. Dafür brauchst du ${m('M = ' + p.M + ' N·m')}. Beide Hände drücken gleich stark und entgegengesetzt an den Enden. Wie gross ist die Kraft F pro Hand?`,
    asks: (p) => [{ k: 'F', unit: 'N', v: (p.M * 1000) / p.L }],
    fehler: (p) => [
      { ask: 0, v: (p.M * 2000) / p.L, msg: 'Das wäre die Kraft einer Hand allein. Hier drücken zwei Hände, jede mit Hebelarm L : 2.' },
      { ask: 0, v: (p.M * 1000) / p.L / 2, msg: 'Zu klein. Jede Hand wirkt auf den Hebelarm L : 2. Zusammen: M = 2 · F · L/2 = F · L.' },
    ],
    tipps: () => ['Jede Hand hat den Hebelarm L : 2 bis zur Mitte.', 'Beide Momente drehen in die gleiche Richtung und zählen zusammen.', 'M = 2 · F · (L : 2) = F · L → F = M : L'],
    loesung: (p) => [
      `Formel: ${eq(m('M') + ' = 2 · ' + f('F') + ' · ' + l('L : 2') + ' = ' + f('F') + ' · ' + l('L'))}`,
      `Umstellen: ${eq(f('F') + ' = ' + m('M') + ' : ' + l('L'))}`,
      `Einsetzen: ${eq(f('F') + ' = ' + m(p.M + ' N·m') + ' : ' + l(fmt(p.L / 1000, 3) + ' m') + ' = ' + f(fmt((p.M * 1000) / p.L) + ' N'))}`,
      'Zwei Hände an einem Knebel nennt man Kräftepaar. Die Welle wird dabei nicht seitlich belastet.',
    ],
  }),

  task({
    id: 'd16', karte: 'kombi', stufe: 2, familie: 'rechnen', src: 'nach BBZ-Blatt Drehmoment',
    title: 'Pronyscher Zaum: Motormoment messen',
    gen: () => ({ l: rng(400, 1000, 50), F: rng(30, 150, 5) }),
    draw: (p) => B.zaum({ l: p.l, F: p.F }),
    text: (p) => `Mit einem Bremszaum (Pronyscher Zaum) misst du das Drehmoment eines Motors. Die Bremsbacken klemmen auf der Welle. Der Hebel drückt im Abstand ${l('l = ' + p.l + ' mm')} von der Wellenmitte auf eine Waage. Sie zeigt ${f('F = ' + p.F + ' N')}. Wie gross ist das Motormoment?`,
    asks: (p) => [{ k: 'M', unit: 'N·m', v: (p.F * p.l) / 1000 }],
    fehler: (p) => [{ ask: 0, v: p.F * p.l, msg: 'Das ist das Moment in N·mm. In N·m musst du l in Meter umrechnen.' }],
    tipps: () => ['Die Welle will den Zaum mitdrehen. Die Waage hält ihn fest.', 'Im Gleichgewicht: Motormoment = Moment der Waagenkraft.', 'M = F · l, l in m'],
    loesung: (p) => [
      `Gleichgewicht am Zaum: ${eq(m('M_Motor') + ' = ' + f('F') + ' · ' + l('l'))}`,
      `Einsetzen: ${eq(m('M') + ' = ' + f(p.F + ' N') + ' · ' + l(fmt(p.l / 1000, 3) + ' m') + ' = ' + m(fmt((p.F * p.l) / 1000) + ' N·m'))}`,
      'Die Bremse macht aus der Motorleistung Wärme. Darum kühlt man die Backen.',
    ],
  }),

  task({
    id: 'd17', karte: 'kombi', stufe: 3, familie: 'kette', src: 'nach BBZ-Blatt Drehmoment',
    title: 'Zahnradtrieb: Moment am grossen Rad',
    gen: () => {
      const r1 = rng(20, 50, 10), r2 = r1 * pick([2, 2.5, 3, 4]);
      return { r1, r2, M1: rng(10, 60, 2) };
    },
    draw: (p) => B.radtrieb({ r1: p.r1, r2: p.r2, M1: p.M1 }),
    text: (p) => `Ein Motor treibt das kleine Zahnrad mit ${m('M₁ = ' + p.M1 + ' N·m')} an (${l('r₁ = ' + p.r1 + ' mm')}). Es greift in ein grosses Rad mit ${l('r₂ = ' + p.r2 + ' mm')}. a) Wie gross ist die Zahnkraft F? b) Wie gross ist das Moment M₂ am grossen Rad?`,
    asks: (p) => [
      { k: 'a) F', unit: 'N', v: (p.M1 * 1000) / p.r1 },
      { k: 'b) M₂', unit: 'N·m', v: (p.M1 * p.r2) / p.r1 },
    ],
    fehler: (p) => [
      { ask: 1, v: p.M1, msg: 'Das Moment bleibt nicht gleich. Die Zahnkraft ist gleich, aber der Hebelarm r₂ ist grösser.' },
      { ask: 1, v: (p.M1 * p.r1) / p.r2, msg: 'Du hast M₁ : r₂ gerechnet. Rechne zuerst F = M₁ : r₁, dann M₂ = F · r₂.' },
      { ask: 0, v: (p.M1 * 1000) / p.r2, msg: 'Die Zahnkraft kommt vom treibenden Rad: F = M₁ : r₁.' },
    ],
    tipps: () => ['Beide Räder spüren am Eingriffspunkt dieselbe Zahnkraft F.', 'Zuerst F = M₁ : r₁ (r₁ in m).', 'Dann M₂ = F · r₂. Grosses Rad = grosses Moment.'],
    loesung: (p) => {
      const F = (p.M1 * 1000) / p.r1;
      return [
        `a) ${eq(f('F') + ' = ' + m('M₁') + ' : ' + l('r₁') + ' = ' + m(p.M1 + ' N·m') + ' : ' + l(fmt(p.r1 / 1000, 3) + ' m') + ' = ' + f(fmt(F) + ' N'))}`,
        `b) ${eq(m('M₂') + ' = ' + f('F') + ' · ' + l('r₂') + ' = ' + f(fmt(F) + ' N') + ' · ' + l(fmt(p.r2 / 1000, 3) + ' m') + ' = ' + m(fmt((p.M1 * p.r2) / p.r1) + ' N·m'))}`,
        `Kontrolle: M₂ : M₁ = r₂ : r₁ = ${fmt(p.r2 / p.r1)}. Das grosse Rad dreht dafür langsamer.`,
      ];
    },
  }),

  task({
    id: 'd18', karte: 'gleichgewicht', stufe: 2, familie: 'rechnen', src: 'nach BBZ-Blatt Drehmoment',
    title: 'Kragträger mit zwei Kräften',
    gen: () => {
      const l2 = rng(800, 2000, 100), l1 = rng(200, l2 - 300, 100);
      return { l1, l2, F1: rng(200, 1200, 100), F2: rng(100, 800, 50) };
    },
    draw: (p) => B.krag(p),
    text: (p) => `Ein Kragträger ist in der Wand eingespannt. Er trägt ${f('F₁ = ' + p.F1 + ' N')} im Abstand ${l('l₁ = ' + p.l1 + ' mm')} und ${f('F₂ = ' + p.F2 + ' N')} im Abstand ${l('l₂ = ' + p.l2 + ' mm')} von der Wand. Wie gross ist das Einspannmoment M_E an der Wand?`,
    asks: (p) => [{ k: 'M_E', unit: 'N·m', v: (p.F1 * p.l1 + p.F2 * p.l2) / 1000 }],
    fehler: (p) => [
      { ask: 0, v: ((p.F1 + p.F2) * p.l2) / 1000, msg: 'Jede Kraft hat ihren eigenen Hebelarm. F₁ wirkt nur mit l₁.' },
      { ask: 0, v: Math.abs(p.F1 * p.l1 - p.F2 * p.l2) / 1000, msg: 'Beide Kräfte drehen in die gleiche Richtung. Die Momente zählen zusammen, nicht abziehen.' },
    ],
    tipps: () => ['Drehpunkt ist die Einspannstelle an der Wand.', 'Jede Kraft gibt ein Moment: F · Abstand zur Wand.', 'Beide drehen gleich herum: M_E = F₁ · l₁ + F₂ · l₂'],
    loesung: (p) => [
      `Formel: ${eq(m('M_E') + ' = ' + f('F₁') + ' · ' + l('l₁') + ' + ' + f('F₂') + ' · ' + l('l₂'))}`,
      `Einsetzen: ${eq(m('M_E') + ' = ' + f(p.F1 + ' N') + ' · ' + l(fmt(p.l1 / 1000, 2) + ' m') + ' + ' + f(p.F2 + ' N') + ' · ' + l(fmt(p.l2 / 1000, 2) + ' m'))}`,
      `Resultat: ${eq(m('M_E = ' + fmt((p.F1 * p.l1 + p.F2 * p.l2) / 1000) + ' N·m'))}`,
      'Die Wand muss dieses Moment aufnehmen. Darum ist die Einspannstelle die am stärksten belastete Stelle.',
    ],
  }),

  // ---------- Tabellenbuch S. 35: Drehmoment und Hebel ----------

  task({
    id: 'd19', karte: 'gleichgewicht', stufe: 1, familie: 'rechnen', src: 'Tabellenbuch S. 35, Beispiel Winkelhebel',
    title: 'Winkelhebel: Hebelgesetz bei zwei Kräften',
    // Buchwerte: F_1 = 30 N, l_1 = 0,15 m, l_2 = 0,45 m → F_2 = 10 N
    gen: erst({ F1: 30, l1: 0.15, l2: 0.45 }, () => ({ F1: pick([20, 30, 40, 60, 80]), l1: pick([0.1, 0.12, 0.15, 0.2]), l2: pick([0.3, 0.4, 0.45, 0.6]) })),
    draw: (p) => B.winkelhebel(p, { F1: `F_1 = ${p.F1} N`, F2: 'F_2 = ?', l1: `l_1 = ${fmt(p.l1)} m`, l2: `l_2 = ${fmt(p.l2)} m` }),
    text: (p) => `Ein Winkelhebel dreht um den Drehpunkt D. Am waagrechten Arm wirkt ${f('F_1 = ' + p.F1 + ' N')} mit der wirksamen Hebellänge ${l('l_1 = ' + fmt(p.l1) + ' m')}. Am senkrechten Arm wirkt F_2 waagrecht mit ${l('l_2 = ' + fmt(p.l2) + ' m')}. Berechne a) das Drehmoment M_1 von F_1 und b) die Kraft F_2 für Gleichgewicht.`,
    asks: (p) => [
      { k: 'a) M_1', unit: 'N·m', v: p.F1 * p.l1 },
      { k: 'b) F_2', unit: 'N', v: (p.F1 * p.l1) / p.l2 },
    ],
    fehler: (p) => [
      { ask: 1, v: (p.F1 * p.l2) / p.l1, msg: 'Hebellängen vertauscht. Am längeren Arm braucht es die kleinere Kraft: F_2 = F_1 · l_1 : l_2.' },
      { ask: 1, v: p.F1 * p.l1 * p.l2, msg: 'Du hast mit l_2 multipliziert. Für die Kraft teilst du das Moment durch die Hebellänge.' },
    ],
    tipps: () => [
      'Die wirksame Hebellänge ist der rechtwinklige Abstand vom Drehpunkt zur Wirkungslinie der Kraft.',
      'Hebelgesetz bei nur zwei Kräften: F_1 · l_1 = F_2 · l_2.',
      'F_2 = F_1 · l_1 : l_2',
    ],
    loesung: (p) => [
      `a) ${eq(m('M_1') + ' = ' + f('F_1') + ' · ' + l('l_1') + ' = ' + p.F1 + ' N · ' + fmt(p.l1) + ' m = ' + m(fmt(p.F1 * p.l1) + ' N·m'))}`,
      `Hebelgesetz: ${eq(f('F_1') + ' · ' + l('l_1') + ' = ' + f('F_2') + ' · ' + l('l_2'))}`,
      `b) ${eq(f('F_2') + ' = ' + f('F_1') + ' · ' + l('l_1') + ' : ' + l('l_2') + ' = ' + fmt(p.F1 * p.l1) + ' N·m : ' + fmt(p.l2) + ' m = ' + f(fmt((p.F1 * p.l1) / p.l2) + ' N'))}`,
      'Die Form des Hebels spielt keine Rolle. Es zählen nur die rechtwinkligen Abstände zum Drehpunkt.',
    ],
  }),

  task({
    id: 'd20', karte: 'gleichgewicht', stufe: 2, familie: 'bild', src: 'nach Tabellenbuch S. 33 und 35, Vorzeichen der Momente',
    title: 'Gleichgewicht der Drehmomente: Dreht der Hebel?',
    gen: () => {
      for (;;) {
        const q = { F1: rng(400, 900, 100), l1: pick([300, 400, 500]), F2: pick([100, 150, 200]), l2: pick([200, 300]), F3: pick([200, 300, 400]), l3: pick([500, 600]) };
        const S = (q.F1 * q.l1 - q.F2 * q.l2 - q.F3 * q.l3) / 1000;
        if (Math.abs(S) >= 10) return q;
      }
    },
    draw: (p) => B.hebel({ l1: p.l1, lr: p.l3 }, { f1: 'F_1', d1: `l_1 = ${p.l1}`, rechts: [[p.l2, 'F_2'], [p.l3, 'F_3']], masse: [[p.l2, `l_2 = ${p.l2}`, 0], [p.l3, `l_3 = ${p.l3}`, 1]] }),
    text: (p) => `Am Hebel im Bild wirken drei Kräfte (Masse in mm): ${f('F_1 = ' + p.F1 + ' N')}, ${f('F_2 = ' + p.F2 + ' N')} und ${f('F_3 = ' + p.F3 + ' N')}. Rechne mit der Vorzeichenregel: linksdrehende Momente +, rechtsdrehende Momente −. a) Wie gross ist die Summe der Momente ΣM(D) um den Drehpunkt D? b) Was macht der Hebel?`,
    asks: (p) => {
      const S = (p.F1 * p.l1 - p.F2 * p.l2 - p.F3 * p.l3) / 1000;
      return [
        { k: 'a) ΣM(D)', unit: 'N·m', v: S, neg: true },
        {
          kind: 'choice', k: 'b) Der Hebel …',
          opts: ['dreht links herum.', 'dreht rechts herum.', 'bleibt im Gleichgewicht.'],
          a: S > 0 ? 0 : 1,
          why: [
            S > 0 ? undefined : 'Die Summe ist negativ. Die rechtsdrehenden Momente sind grösser.',
            S < 0 ? undefined : 'Die Summe ist positiv. Die linksdrehenden Momente sind grösser.',
            'Gleichgewicht heisst ΣM(D) = 0. Die Summe ist hier nicht null.',
          ],
        },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: (p.F1 * p.l1 + p.F2 * p.l2 + p.F3 * p.l3) / 1000, msg: 'Du hast alle Momente addiert. Rechtsdrehende Momente zählen negativ.' },
      { ask: 0, v: p.F1 * p.l1 - p.F2 * p.l2 - p.F3 * p.l3, msg: 'Das ist N·mm. Für N·m teilst du durch 1000.' },
    ],
    tipps: () => [
      'F_1 drückt links vom Drehpunkt nach unten: linksdrehend ↺, also +.',
      'F_2 und F_3 drücken rechts nach unten: rechtsdrehend ↻, also −.',
      'ΣM(D) = F_1 · l_1 − F_2 · l_2 − F_3 · l_3. Längen in m.',
    ],
    loesung: (p) => {
      const M1 = (p.F1 * p.l1) / 1000, M2 = (p.F2 * p.l2) / 1000, M3 = (p.F3 * p.l3) / 1000, S = M1 - M2 - M3;
      return [
        `Formel: ${eq('ΣM(D) = ' + m('ΣM↺') + ' − ' + m('ΣM↻'))}`,
        `Linksdrehend ↺: ${eq(m('M_1') + ' = ' + p.F1 + ' N · ' + fmt(p.l1 / 1000) + ' m = ' + m(fmt(M1) + ' N·m'))}`,
        `Rechtsdrehend ↻: ${eq(m('M_2') + ' = ' + p.F2 + ' N · ' + fmt(p.l2 / 1000) + ' m = ' + m(fmt(M2) + ' N·m'))}, ${eq(m('M_3') + ' = ' + p.F3 + ' N · ' + fmt(p.l3 / 1000) + ' m = ' + m(fmt(M3) + ' N·m'))}`,
        `a) ${eq('ΣM(D) = ' + fmt(M1) + ' − ' + fmt(M2) + ' − ' + fmt(M3) + ' = ' + m(fmt(S) + ' N·m'))}`,
        `b) ${S > 0 ? 'Die Summe ist positiv: Der Hebel dreht links herum.' : 'Die Summe ist negativ: Der Hebel dreht rechts herum.'} Gleichgewicht hätte er nur bei ΣM(D) = 0.`,
      ];
    },
  }),
];
