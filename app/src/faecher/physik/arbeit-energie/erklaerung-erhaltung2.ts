// Bild-Erklärungen zur Karte «Energie wandelt sich um», Teil 2 (Rollbahn, Bremswärme, Rampe, Federschuss, Pendel, Wasserfall). Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { dazu, E, gegGes, hebe, mitZeilen as Z, nurBis, type Bild } from '../../../core/schritte';
import { eq, f, l, v as w } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { C, line } from '../../../core/draw/svg';
import { ebene } from '../einfache-maschinen/bilder';
import * as BA from './bilder-abwechslung';
import * as BP from './bilder-ap';
import { HALO, SH, darunter, saeulen, vergleich, wort, type Saeule } from './erklaerung-bilder';

const g = 9.81;
const rad = (d: number) => (d * Math.PI) / 180;
const G981 = 'g = 9,81 m/s²';
const J = (x: number, d?: number) => `${fmt(x, d)} J`;

export const SCHRITTE_ERHALTUNG2: SchrittMap = {
  as9: (p) => {
    const v2 = Math.sqrt(p.v ** 2 + 2 * g * p.h1), v3 = Math.sqrt(p.v ** 2 + 2 * g * (p.h1 - p.h2)), v1t = `v_1 = ${fmt(p.v)} m/s`, h1 = fmt(p.h1), h2 = fmt(p.h2);
    const W0 = g * p.h1 + p.v ** 2 / 2, k = 130 / W0, pc = g * p.h2 * k;
    const A = { p: g * p.h1 * k, k: (p.v ** 2 / 2) * k, name: 'A' }, Bb = { p: 0, k: 130, name: 'B' }, Cc = { p: pc, k: 130 - pc, name: 'C' };
    const o = { h1: `h_1 = ${h1} m`, h2: `h_2 = ${h2} m`, v1: v1t };
    const b = (bars: { p: number; k: number; name: string; unter?: string }[], t: string): Bild => () => BA.rollbahn(p, o, bars, t);
    /** Nur die Bahn, ohne Balken. */
    const bahn: Bild = () => {
      const s = BA.rollbahn(p, o, [], '');
      s.setAttribute('viewBox', '0 0 640 272'); s.dataset.blatt = '640 272';
      s.querySelector(':scope > rect')?.setAttribute('height', '272');
      Array.from(s.querySelectorAll('line')).filter((e) => e.getAttribute('y1') === '470').forEach((e) => e.remove());
      return s;
    };
    return E([
      [gegGes(`${l(o.h1)}, ${l(o.h2)}, ${w(v1t)}, m = ${p.m} g, ohne Reibung, ${G981}`, `a) ${w('v')} in B, b) ${w('v')} in C, c) Balken zu Punkt C`), nurBis(bahn, 'bauteil')],
      [`In A hat der Wagen zwei Energien: Er liegt hoch (${l('h_1')}) und er fährt schon (${w('v_1')}). Beide musst du mitnehmen.`, hebe(b([A], 'orange Balken: Energie in A'), v1t, o.h1)],
      [`Ohne Reibung bleibt die Summe in jedem Punkt gleich. Der Balken in B ist also gleich hoch wie in A. B liegt auf h = 0, darum ist dort alles Bewegungsenergie.`, b([A, Bb], 'gleich hoch wie in A')],
      [`Jeder Teil enthält die Masse m, sie kürzt sich. Mal 2 und Wurzel: ${eq(`${w('v')} = √(v_1² + 2 · g · (h_1 − h))`)}. Die Masse ${p.m} g brauchst du nicht.`, Z(hebe(bahn, o.h1), ['v = √(v_1² + 2 · g · (h_1 − h))'])],
      [`a) In B ist h = 0: ${eq(`${w('v')} = √((${fmt(p.v)} m/s)² + 2 · 9,81 m/s² · ${h1} m) = ${w(`${fmt(v2, 2)} m/s`)}`)}`, Z(b([{ ...A, unter: v1t.slice(6) }, { ...Bb, unter: `${fmt(v2, 2)} m/s` }], 'Tempo in B'), [`v = √(${fmt(p.v)}² + 2 · 9,81 · ${h1})`, `v = ${fmt(v2, 2)} m/s`], { resultat: true })],
      [`b) C liegt wieder höher, auf h_2. Es zählt nur der Unterschied zu A: ${eq(`${w('v')} = √((${fmt(p.v)} m/s)² + 2 · 9,81 m/s² · (${h1} − ${h2}) m) = ${w(`${fmt(v3, 2)} m/s`)}`)}`, Z(hebe(bahn, o.h2), [`v = √(${fmt(p.v)}² + 2 · 9,81 · (${h1} − ${h2}))`, `v = ${fmt(v3, 2)} m/s`], { resultat: true })],
      [`c) Der Balken für C braucht beide Teile und muss gleich hoch sein wie der volle. Das passt nur zu <b>Balken ${p.o.indexOf(0) + 1}</b>.`, b([A, Bb, { ...Cc, unter: `Balken ${p.o.indexOf(0) + 1}` }], 'C: Lage und Bewegung')],
      [`Kontrolle: C liegt zwischen A und B. Also muss auch das Tempo dazwischen liegen: ${fmt(p.v)} m/s, ${fmt(v3, 2)} m/s, ${fmt(v2, 2)} m/s. Das passt.`, b([{ ...A, unter: `${fmt(p.v)} m/s` }, { ...Bb, unter: `${fmt(v2, 2)} m/s` }, { ...Cc, unter: `${fmt(v3, 2)} m/s` }], 'Alle Balken sind gleich hoch')],
    ], { falle: 'Geschwindigkeiten addieren. Nur Energien darf man zusammenzählen.' });
  },

  as10: (p) => {
    const v = p.v / 3.6, Wk = (p.m * v * v) / 2000, mg = 4 * p.mS, dt = Wk / (0.5 * mg), CE = 'kJ/(kg · K)', vt = `v = ${p.v} km/h`, mt = `4 × ${fmt(p.mS)} kg Gusseisen`;
    const b = (W: string, Q: string): Bild => () => BA.bremswaerme({ v: vt, Wk: W, Q, m: mt });
    const a = b('W_k = ?', 'Q = W_k'), c = b(`W_k = ${fmt(Wk)} kJ`, 'Q = W_k'), d = b(`W_k = ${fmt(Wk)} kJ`, `Δt = ${fmt(dt)} K`);
    return E([
      [gegGes(`m = ${fmt(p.m / 1000, 1)} t = ${p.m} kg, ${w(vt)}, 4 Scheiben zu ${fmt(p.mS)} kg aus Gusseisen`, `a) c, b) ${w('W_k')} in kJ, c) ${w('Δt')} in K, d) Δt bei doppeltem Tempo`), nurBis(a, 'bauteil')],
      [`Deine Skizze: Links steckt die Energie im fahrenden Auto. Rechts steckt sie als Wärme in den vier Scheiben. Es geht nichts verloren: ${eq(`${w('W_k')} = ${w('Q')}`)}`, hebe(a, 'Q = W_k')],
      [`a) Tabellenbuch, Stoffwerte fester Stoffe: Zeile Gusseisen, Spalte spezifische Wärmekapazität. Du liest <b>c = 0,50 ${CE}</b> ab.`, Z(hebe(a, mt), [`c = 0,50 ${CE}`], { resultat: true })],
      [`b) Zuerst das Tempo: ${eq(`${p.v} km/h : 3,6 = ${fmt(v, 2)} m/s`)}. Dann ${eq(`${w('W_k')} = ${p.m} kg · (${fmt(v, 2)} m/s)² : 2 = ${fmt(Wk * 1000, 0)} J`)}`, Z(hebe(a, vt), [`W_k = ${p.m} kg · (${fmt(v, 2)} m/s)² : 2`, `W_k = ${fmt(Wk * 1000, 0)} J`])],
      [`c hat die Einheit kJ. Darum rechnest du auch W_k in kJ, durch 1000: ${eq(w(`W_k = ${fmt(Wk)} kJ`))}`, Z(c, [`W_k = ${fmt(Wk)} kJ`], { resultat: true })],
      [`c) Warm werden nur die Scheiben, und zwar alle vier: ${eq(`m = 4 · ${fmt(p.mS)} kg = ${fmt(mg)} kg`)}. Q = c · m · Δt nach Δt umstellen: durch (c · m) teilen.`, Z(hebe(c, mt), [`m = 4 · ${fmt(p.mS)} kg = ${fmt(mg)} kg`, 'Δt = W_k : (c · m)'])],
      [`${eq(`${w('Δt')} = ${fmt(Wk)} kJ : (0,50 ${CE} · ${fmt(mg)} kg) = ${w(`${fmt(dt)} K`)}`)}`, Z(d, [`Δt = ${fmt(Wk)} : (0,50 · ${fmt(mg)})`, `Δt = ${fmt(dt)} K`], { resultat: true })],
      [`d) v steht im Quadrat. Doppeltes Tempo gibt 2 · 2 = 4-mal so viel Energie, also <b>4-mal so viel</b> Erwärmung.`, darunter(d, 150, vergleich([{ v: 0.25, t: `${p.v} km/h: ${fmt(dt)} K` }, { v: 1, t: `${2 * p.v} km/h: ${fmt(4 * dt)} K` }]))],
      [`Kontrolle rückwärts: 0,50 · ${fmt(mg)} kg · ${fmt(dt)} K ≈ ${fmt(Wk)} kJ. Das ist wieder die Energie des Autos.`, Z(d, [`0,50 · ${fmt(mg)} · ${fmt(dt)} ≈ ${fmt(Wk)} kJ`])],
    ], { falle: 'Nur eine Scheibe oder die Masse vom ganzen Auto nehmen. Warm werden alle vier Scheiben.' });
  },

  as11: (p) => {
    const v1 = p.v / 3.6, v2 = Math.sqrt(v1 ** 2 - 2 * g * p.h), hm = v1 ** 2 / (2 * g), vh = Math.sqrt(2 * g * p.h), q = p.h / hm, v1t = `v_1 = ${fmt(v1, 2)} m/s`, h = `h = ${p.h} m`;
    const b = (v: string, vu = v1t, hh = h): Bild => () => BA.rampe({ v1: vu, v2: v, h: hh, l: `l = ${p.l} m` });
    const u: Saeule = { name: 'unten', teile: [{ v: 1, t: 'W_k1', art: 'k' }] }, o: Saeule = { name: 'oben', teile: [{ v: 1 - q, t: 'W_k2', art: 'k' }, { v: q, t: 'W_p', art: 'p' }] };
    return E([
      [gegGes(`${w(`v_1 = ${p.v} km/h`)}, ${l(h)}, l = ${p.l} m, ohne Reibung, ${G981}`, `a) Tims Fehler, b) ${w('v_2')} oben, c) grösste ${l('Höhe h')}`), nurBis(b('v_2 = ?', `v_1 = ${p.v} km/h`), 'bauteil')],
      [`Mach die Skizze: Unten hat das Auto nur Bewegungsenergie. Beim Hinaufrollen wird ein Teil davon Lageenergie. Oben ist es darum langsamer.`, darunter(b('v_2 = ?'), SH, saeulen([u, o]))],
      [`Prüfe Zeile für Zeile. Zeile 1: ${p.v} : 3,6 = ${fmt(v1, 2)} stimmt. Zeile 2: ${fmt(vh, 2)} m/s ist das Tempo nach einem Fall aus ${p.h} m, auch richtig gerechnet.`, hebe(b('v_2 = ?'), v1t)],
      [`a) Der Fehler steckt in <b>Zeile 3</b>: Tim zieht Geschwindigkeiten ab. Abziehen darfst du nur <b>Energien</b>, also Säulenstücke. Dort steht v im Quadrat.`, Z(darunter(b('v_2 = ?'), SH, saeulen([u, o])), ['W_k2 = W_k1 − W_p'])],
      [`b) Energien einsetzen, m kürzen und mal 2: ${eq('v_2² = v_1² − 2 · g · h')}. Zum Schluss die Wurzel.`, Z(b('v_2 = ?'), ['m · v_1² : 2 = m · v_2² : 2 + m · g · h', 'v_2 = √(v_1² − 2 · g · h)'])],
      [`${eq(`${w('v_2')} = √((${fmt(v1, 2)} m/s)² − 2 · 9,81 m/s² · ${p.h} m) = ${w(`${fmt(v2, 2)} m/s`)}`)}. Die Länge ${p.l} m brauchst du nicht.`, Z(b(`v_2 = ${fmt(v2, 2)} m/s`), [`v_2 = √(${fmt(v1, 2)}² − 2 · 9,81 · ${p.h})`, `v_2 = ${fmt(v2, 2)} m/s`], { resultat: true })],
      [`c) «Gerade noch» heisst: Oben bleibt nichts übrig, v_2 = 0. Die ganze Bewegungsenergie ist Lageenergie: ${eq(`${l('h_max')} = v_1² : (2 · g)`)}`, darunter(b('v_2 = 0', v1t, 'h_max = ?'), SH, saeulen([u, { name: 'oben', teile: [{ v: 1, t: 'W_p', art: 'p' }] }]))],
      [`${eq(`${l('h_max')} = (${fmt(v1, 2)} m/s)² : (2 · 9,81 m/s²) = ${l(`${fmt(hm, 2)} m`)}`)}`, Z(b('v_2 = 0', v1t, `${fmt(hm, 2)} m`), [`h_max = ${fmt(v1, 2)}² : (2 · 9,81)`, `h_max = ${fmt(hm, 2)} m`], { resultat: true })],
      [`Kontrolle: Tims Wert wäre ${fmt(v1 - vh, 2)} m/s. Richtig ist mehr, nämlich ${fmt(v2, 2)} m/s. Und ${fmt(v2, 2)}² + ${fmt(vh, 2)}² gibt rund ${fmt(v1 * v1)}, also v_1².`, Z(b(`v_2 = ${fmt(v2, 2)} m/s`), [`${fmt(v2, 2)}² + ${fmt(vh, 2)}² ≈ ${fmt(v1, 2)}²`])],
    ], { falle: 'Geschwindigkeiten addieren oder abziehen. Immer zuerst die Energien zusammenrechnen.' });
  },

  as14: (p) => {
    const m = p.m / 1000, Ws = (p.R * (p.s / 1000) ** 2) / 2, F = m * g, h = Ws / F, W1 = F * (p.h1 / 100), Wk = Ws - W1, v = Math.sqrt((2 * Wk) / m), mk = fmt(m, 3), s = `s = ${p.s} mm`, hz = `${p.h1} cm`;
    const b = (hh = 'h = ?', vv = 'v = ?'): Bild => () => BP.federschuss({ h, h1: p.h1 / 100 }, { s, h: hh, h1: hz, v: vv });
    const S0: Saeule = { name: 'Start', teile: [{ v: 1, t: 'Feder', art: 'f' }] }, S1: Saeule = { name: 'unterwegs', teile: [{ v: W1 / Ws, t: 'Lage', art: 'p' }, { v: Wk / Ws, t: 'Beweg.', art: 'k' }] }, S2: Saeule = { name: 'ganz oben', teile: [{ v: 1, t: 'Lage', art: 'p' }] };
    const H = `h = ${fmt(h, 3)} m`;
    return E([
      [gegGes(`R = ${p.R} N/m, ${l(s)}, m = ${p.m} g, ${l(`h_1 = ${hz}`)}, ${G981}`, `a) ${w('W_p')} der Feder in J, b) ${l('h')} in m, c) ${w('v')} auf ${hz} Höhe`), nurBis(b(), 'bauteil')],
      [`Drei Zustände: Am Start steckt alles in der Feder. Unterwegs ist die Energie aufgeteilt. Ganz oben steht die Kugel kurz still, dort ist alles Lageenergie.`, darunter(b(), SH, saeulen([S0, S1, S2]))],
      [`a) R steht in N/m, also s in m: ${p.s} mm = ${fmt(p.s / 1000)} m. ${eq(`${w('W_p')} = ${p.R} N/m · (${fmt(p.s / 1000)} m)² : 2 = ${w(J(Ws))}`)}`, Z(hebe(b(), s), [`W_p = ${p.R} N/m · (${fmt(p.s / 1000)} m)² : 2`, `W_p = ${J(Ws)}`], { resultat: true })],
      [`b) Start mit ganz oben vergleichen: ${eq(`${w('W_p')} = m · g · ${l('h')}`)}. Durch (m · g) teilen gibt h. Die Masse in kg: ${p.m} g = ${mk} kg.`, darunter(hebe(b(), 'h = ?'), SH, saeulen([S0, S2]))],
      [`${eq(`${l('h')} = ${J(Ws)} : (${mk} kg · 9,81 m/s²) = ${l(`${fmt(h, 3)} m`)}`)}`, Z(b(H), [`h = ${J(Ws)} : (${mk} kg · 9,81 m/s²)`, H], { resultat: true })],
      [`c) Auf ${hz} ist ein Teil schon Lageenergie: ${eq(`${mk} kg · 9,81 m/s² · ${fmt(p.h1 / 100)} m = ${w(J(W1))}`)}. Der Rest ist Bewegung.`, darunter(hebe(b(H), hz), SH, saeulen([S0, S1]))],
      [`Rest für die Bewegung: ${eq(`${w('W_k')} = ${J(Ws)} − ${J(W1)} = ${w(J(Wk))}`)}`, Z(b(H), [`W_k = ${fmt(Ws)} − ${fmt(W1)} = ${J(Wk)}`])],
      [`W_k = m · v² : 2 nach v umstellen: mal 2, durch m, Wurzel. ${eq(`${w('v')} = √(2 · ${J(Wk)} : ${mk} kg) = ${w(`${fmt(v)} m/s`)}`)}`, Z(b(H, `v = ${fmt(v)} m/s`), [`v = √(2 · ${J(Wk)} : ${mk} kg)`, `v = ${fmt(v)} m/s`], { resultat: true })],
      [`Kontrolle: Von ${hz} an steigt die Kugel noch v² : (2 · g) = ${fmt((v * v) / (2 * g), 3)} m. Plus ${fmt(p.h1 / 100)} m gibt rund ${fmt(h, 3)} m. Das ist die Höhe aus b).`, Z(b(H, `v = ${fmt(v)} m/s`), [`${fmt((v * v) / (2 * g), 3)} m + ${fmt(p.h1 / 100)} m ≈ ${fmt(h, 3)} m`])],
    ], { falle: 'Bei der Federenergie «: 2» vergessen, oder g und mm nicht in kg und m umrechnen.' });
  },

  as15: (p) => {
    const h0 = p.L * (1 - Math.cos(rad(p.a0))), h1 = p.L * (1 - Math.cos(rad(p.a1))), W = p.m * g * h0, v = Math.sqrt(2 * g * h0), v1 = Math.sqrt(2 * g * (h0 - h1)), L = fmt(p.L), k = p.L * Math.cos(rad(p.a0));
    const b = (o: { h0?: string; h1?: string } = {}): Bild => () => BP.pendel(p, { l: `l = ${L} m`, a0: `α_0 = ${p.a0}°`, a1: `α_1 = ${p.a1}°`, ...o });
    const H0 = `h_0 = ${fmt(h0, 3)} m`, H1 = `h_1 = ${fmt(h1, 3)} m`;
    // rechtwinkliges Dreieck: Faden, senkrechtes Stück l · cos α (Lagen wie in BP.pendel)
    const drei = dazu(b({ h0: 'h_0 = ?' }), (q) => {
      const x = 330 - 270 * Math.sin(rad(p.a0)), y = 44 + 270 * Math.cos(rad(p.a0));
      line(q, 330, 44, 330, y, { stroke: C.L, 'stroke-width': 6, opacity: 0.75 });
      line(q, 330, y, x + 15, y, { stroke: '#777', 'stroke-dasharray': '6 4' });
      wort(q, 440, 282, 'blau: l · cos α', { fill: C.L, 'font-weight': 700, ...HALO });
    });
    const A: Saeule = { name: 'Start', teile: [{ v: 1, t: 'W_p', art: 'p' }] }, U: Saeule = { name: 'tiefster Punkt A', teile: [{ v: 1, t: 'W_k', art: 'k' }] }, M: Saeule = { name: `bei α_1`, teile: [{ v: h1 / h0, t: 'W_p', art: 'p' }, { v: 1 - h1 / h0, t: 'W_k', art: 'k' }] };
    return E([
      [gegGes(`m = ${fmt(p.m)} kg, ${l(`l = ${L} m`)}, α_0 = ${p.a0}°, α_1 = ${p.a1}°, ${G981}`, `a) ${l('h_0')}, b) ${w('W_k')} in A, c) ${w('v')} in A, d) ${w('v')} bei α_1`), nurBis(b(), 'bauteil')],
      [`a) Die Höhe steht nicht direkt da. Zeichne ein rechtwinkliges Dreieck: Der Faden ist die lange Seite. Das senkrechte blaue Stück ist ${l('l · cos α')}.`, drei],
      [`Vom Drehpunkt bis A ist es die ganze Länge l. Die Höhe ist der Rest: ${eq(`${l('h_0')} = ${L} m − ${L} m · cos ${p.a0}° = ${L} m − ${fmt(k, 3)} m = ${l(`${fmt(h0, 3)} m`)}`)}`, Z(b({ h0: H0 }), [`h_0 = ${L} m − ${L} m · cos ${p.a0}°`, H0], { resultat: true })],
      [`b) Am Start steht die Kugel still, in A ist die Höhe 0. Die ganze Lageenergie ist in A zu Bewegung geworden.`, darunter(b({ h0: H0 }), SH, saeulen([A, U]))],
      [`${eq(`${w('W_k')} = m · g · h_0 = ${fmt(p.m)} kg · 9,81 m/s² · ${fmt(h0, 3)} m = ${w(J(W))}`)}`, Z(b({ h0: H0 }), [`W_k = ${fmt(p.m)} · 9,81 · ${fmt(h0, 3)}`, `W_k = ${J(W)}`], { resultat: true })],
      [`c) m · g · h_0 = m · v² : 2, m kürzt sich: ${eq(`${w('v')} = √(2 · 9,81 m/s² · ${fmt(h0, 3)} m) = ${w(`${fmt(v)} m/s`)}`)}`, Z(b({ h0: H0 }), [`v = √(2 · 9,81 · ${fmt(h0, 3)})`, `v = ${fmt(v)} m/s`], { resultat: true })],
      [`d) Bei α_1 ist noch ein Rest Höhe da: ${eq(`${l('h_1')} = ${L} m · (1 − cos ${p.a1}°) = ${l(`${fmt(h1, 3)} m`)}`)}. In Bewegung umgewandelt ist nur der Unterschied h_0 − h_1.`, darunter(b({ h0: H0, h1: H1 }), SH, saeulen([A, M]))],
      [`${eq(`${w('v')} = √(2 · 9,81 m/s² · (${fmt(h0, 3)} − ${fmt(h1, 3)}) m) = ${w(`${fmt(v1)} m/s`)}`)}`, Z(b({ h0: H0, h1: H1 }), [`v = √(2 · 9,81 · (${fmt(h0, 3)} − ${fmt(h1, 3)}))`, `v = ${fmt(v1)} m/s`], { resultat: true })],
      [`Kontrolle: ${fmt(p.m)} kg · (${fmt(v)} m/s)² : 2 ≈ ${J(W)}, wie in b). Und bei α_1 ist die Kugel langsamer als in A. Beides passt.`, darunter(b({ h0: H0, h1: H1 }), SH, saeulen([A, M, U]))],
    ], { falle: 'l · cos α als Höhe nehmen. Das ist das Stück oben, die Höhe ist der Rest bis A.' });
  },

  as16: (p) => {
    const c = 4180, Wp = g * p.h, dt = Wp / c, h = `h = ${p.h} m`;
    const b = (W: string, Q: string, H = h): Bild => () => BP.wasserfall({ W, Q, h: H });
    const a = b('oben: W_p = ?', 'unten: Δt = ?');
    return E([
      [gegGes(`${l(h)}, 1 m³ Wasser = 1000 kg, ${G981}, alle Wärme bleibt im Wasser`, `a) ${w('W_p')} in kJ, b) ${w('Δt')} in K, c) Δt bei ${p.k} m³, d) ${l('h')} für 1 K`), nurBis(a, 'bauteil')],
      [`Oben hat das Wasser Lageenergie. Unten ist sie weg, das Wasser liegt ruhig. Sie ist Wärme geworden: ${eq('m · g · h = c · m · Δt')}`, hebe(b('oben: W_p = m · g · h', 'unten: Q = c · m · Δt'), 'oben: W_p = m · g · h', 'unten: Q = c · m · Δt')],
      [`a) ${eq(`${w('W_p')} = 1000 kg · 9,81 m/s² · ${p.h} m = ${fmt(Wp * 1000)} J = ${w(`${fmt(Wp, 1)} kJ`)}`)}`, Z(b(`oben: W_p = ${fmt(Wp, 1)} kJ`, 'unten: Δt = ?'), [`W_p = 1000 · 9,81 · ${p.h}`, `W_p = ${fmt(Wp, 1)} kJ`], { resultat: true })],
      [`b) Tabellenbuch, Stoffwerte flüssige Stoffe, Wasser: ${eq('c = 4,18 kJ/(kg · K) = 4180 J/(kg · K)')}. Nimm J, weil m · g · h auch J gibt.`, Z(b('oben: W_p = m · g · h', 'unten: Q = c · m · Δt'), ['c = 4180 J/(kg · K)'])],
      [`m steht auf beiden Seiten und kürzt sich: ${eq(`${w('Δt')} = g · h : c = 9,81 m/s² · ${p.h} m : 4180 J/(kg · K) = ${w(`${fmt(dt, 3)} K`)}`)}`, Z(b(`oben: W_p = ${fmt(Wp, 1)} kJ`, `unten: Δt = ${fmt(dt, 3)} K`), [`Δt = 9,81 · ${p.h} : 4180`, `Δt = ${fmt(dt, 3)} K`], { resultat: true })],
      [`c) Mit ${p.k} m³ kommt ${p.k}-mal so viel Energie, aber auch ${p.k}-mal so viel Wasser zum Erwärmen. Δt bleibt <b>gleich gross wie bei b)</b>.`, b(`${p.k} m³: ${p.k}-mal Energie`, 'unten: gleiches Δt')],
      [`d) Jetzt ist Δt = 1 K bekannt und die Höhe gesucht. Umstellen: ${eq(`${l('h')} = c · Δt : g = 4180 J/(kg · K) · 1 K : 9,81 m/s² = ${l(`${fmt(c / g)} m`)}`)}`, Z(b('oben: W_p = m · g · h', 'unten: Δt = 1 K', `h = ${fmt(c / g)} m`), ['h = 4180 · 1 : 9,81', `h = ${fmt(c / g)} m`], { resultat: true })],
      [`Kontrolle: ${p.h} m sind ${fmt(p.h / (c / g), 3)} von ${fmt(c / g)} m. Also gibt es auch nur ${fmt(p.h / (c / g), 3)} von 1 K. Das passt zu b).`, Z(b(`oben: W_p = ${fmt(Wp, 1)} kJ`, `unten: Δt = ${fmt(dt, 3)} K`), [`${p.h} m : ${fmt(c / g)} m = ${fmt(p.h / (c / g), 3)}`])],
    ], { falle: 'kJ und J mischen. Ein Resultat von fast 100 K oder mehr kann bei einem Wasserfall nicht stimmen.' });
  },

  as17: (p) => {
    const m = p.m / 1000, Ws = (p.R * (p.s / 1000) ** 2) / 2, WR = p.mu * m * g * p.s1, Wk = Ws - WR, v = Math.sqrt((2 * Wk) / m), k = 1 + p.mu / Math.tan(rad(p.al)), h = Wk / (m * g * k), WR2 = Wk - m * g * h, mk = fmt(m, 3), mu = fmt(p.mu), al = `α = ${p.al}°`, S1 = `s_1 = ${fmt(p.s1)} m`;
    const b = (H?: string): Bild => () => BP.federRampe(p.al, { R: 'Feder gespannt', s1: S1, al, mu: `μ_G = ${mu}`, h: H });
    const fe: Saeule = { name: 'Feder', teile: [{ v: 1, t: 'W_p', art: 'f' }] }, an: Saeule = { name: 'vor der Rampe', teile: [{ v: WR / Ws, t: 'W_R', art: 'r' }, { v: Wk / Ws, t: 'W_k', art: 'k' }] }, ob: Saeule = { name: 'oben', teile: [{ v: (WR + WR2) / Ws, t: 'Reibung', art: 'r' }, { v: (m * g * h) / Ws, t: 'Lage', art: 'p' }] };
    const eb: Bild = () => ebene({ al: p.al }, { FR: 'F_R', FN: 'F_N', FH: 'F_H', comp: [44, 74], al });
    return E([
      [gegGes(`R = ${p.R} N/m, ${l(`s = ${p.s} mm`)}, m = ${p.m} g, ${l(S1)}, ${al}, μ_G = ${mu}, ${G981}`, `a) ${w('W_p')}, b) ${w('W_R')}, c) ${w('v')} vor der Rampe, d) ${l('Höhe h')}`), nurBis(b(), 'bauteil')],
      [`Führe Buch über die Energie. Die Feder gibt alles auf einmal ab. Danach frisst die Reibung unterwegs auf. Was übrig ist, hebt den Klotz.`, darunter(b(), SH, saeulen([fe, an, ob]))],
      [`a) s in m: ${p.s} mm = ${fmt(p.s / 1000, 3)} m. ${eq(`${w('W_p')} = ${p.R} N/m · (${fmt(p.s / 1000, 3)} m)² : 2 = ${w(J(Ws))}`)}`, Z(hebe(b(), 'Feder gespannt'), [`W_p = ${p.R} N/m · (${fmt(p.s / 1000, 3)} m)² : 2`, `W_p = ${J(Ws)}`], { resultat: true })],
      [`b) Waagrecht ist F_N = m · g. Reibkraft mal Weg: ${eq(`${w('W_R')} = ${mu} · ${mk} kg · 9,81 m/s² · ${fmt(p.s1)} m = ${w(J(WR, 3))}`)}`, Z(hebe(b(), S1), [`W_R = ${mu} · ${mk} · 9,81 · ${fmt(p.s1)}`, `W_R = ${J(WR, 3)}`], { resultat: true })],
      [`c) Der Rest ist Bewegung: ${eq(`${w('W_k')} = ${J(Ws)} − ${J(WR, 3)} = ${w(J(Wk, 3))}`)}`, Z(darunter(b(), SH, saeulen([fe, an])), [`W_k = ${fmt(Ws)} − ${fmt(WR, 3)} = ${J(Wk, 3)}`])],
      [`Daraus das Tempo: ${eq(`${w('v')} = √(2 · ${J(Wk, 3)} : ${mk} kg) = ${w(`${fmt(v)} m/s`)}`)}`, Z(b(), [`v = √(2 · ${J(Wk, 3)} : ${mk} kg)`, `v = ${fmt(v)} m/s`], { resultat: true })],
      [`d) Auf der Rampe bremsen zwei Dinge: das Heben und die Reibung. Dort ist ${f('F_N = m · g · cos α')} und der Weg ${l('h : sin α')}. Also ${w('W_R2 = μ_G · m · g · h : tan α')}.`, eb],
      [`Zusammen: W_k = m · g · h · (1 + μ_G : tan α). Die Klammer ist 1 + ${mu} : tan ${p.al}° = ${fmt(k, 3)}. Durch m · g und die Klammer teilen gibt h.`, Z(b('h = ?'), ['W_k = m · g · h · (1 + μ_G : tan α)', `1 + ${mu} : tan ${p.al}° = ${fmt(k, 3)}`])],
      [`${eq(`${l('h')} = ${J(Wk, 3)} : (${mk} kg · 9,81 m/s² · ${fmt(k, 3)}) = ${l(`${fmt(h)} m`)}`)}`, Z(b(`${fmt(h)} m`), [`h = ${fmt(Wk, 3)} : (${mk} · 9,81 · ${fmt(k, 3)})`, `h = ${fmt(h)} m`], { resultat: true })],
      [`Kontrolle: Lage ${J(m * g * h, 3)} + Reibung waagrecht ${J(WR, 3)} + Reibung Rampe ${J(WR2, 3)} ≈ ${J(Ws)}. Das ist die Energie der Feder.`, darunter(b(`${fmt(h)} m`), SH, saeulen([fe, ob]))],
    ], { falle: 'Die Reibung auf der Rampe vergessen, oder dort F_N = m · g setzen.' });
  },
};
