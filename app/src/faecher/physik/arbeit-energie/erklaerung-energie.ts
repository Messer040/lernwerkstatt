// Bild-Erklärungen zur Karte «Potenzielle und kinetische Energie». Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { dazu, E, gegGes, hebe, mitZeilen as Z, nurBis, tausche } from '../../../core/schritte';
import { eq, f, l, v as w } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { FL, darunter, flaeche, kacheln, vergleich } from './erklaerung-bilder';

const g = 9.81;
const kin = (m: number, kmh: number) => (m * (kmh / 3.6) ** 2) / 2;
const G981 = 'g = 9,81 m/s²';
const KMH = 'v in km/h einsetzen. Die Formel W_k = m · v² : 2 braucht m/s.';

export const SCHRITTE_ENERGIE: SchrittMap = {
  a3: (p) => {
    const FG = p.m * g, h = (p.W * 1000) / FG, W = `W_p = ${p.W} kJ`, m = `m = ${p.m} kg`;
    const b = () => B.heben({ h: 'h = ?', m, lines: [W], c0: true });
    const fertig = tausche(b, ['h = ?', `h = ${fmt(h)} m`]);
    return E([
      [gegGes(`${m}, ${w(W)}, ${G981}`, `${l('Höhe h')} in m`), nurBis(b, 'bauteil')],
      [`Potenzielle Energie ist gespeicherte Hubarbeit. Hier ist die Energie schon bekannt, aber die ${l('Höhe')} fehlt. Du rechnest also rückwärts.`, hebe(b, 'h = ?', W)],
      [`Im Diagramm ist die Energie die Fläche. Fläche und Kraft kennst du. Die fehlende Seite ist Fläche geteilt durch Kraft.`, darunter(b, FL, flaeche({ F: 'F_G = m · g', s: 'h = ?', weg: 'h', W }))],
      [`Umstellen: In W_p = m · g · h steht h mal (m · g). Teile beide Seiten durch (m · g): ${eq(`${l('h')} = ${w('W_p')} : (m · g)`)}`, Z(b, ['h = W_p : (m · g)'])],
      [`Einheit anpassen: Kilo heisst tausend. ${w(`${p.W} kJ = ${p.W * 1000} J`)}. Und 1 J ist 1 N·m, dann kommt h in m heraus.`, Z(hebe(b, W), [`W_p = ${p.W} kJ = ${p.W * 1000} J`])],
      [`Einsetzen: ${eq(`${l('h')} = ${p.W * 1000} J : (${p.m} kg · 9,81 m/s²)`)}. Die Last wiegt ${f(`${fmt(FG)} N`)}.`, Z(b, [`h = ${p.W * 1000} J : (${p.m} kg · 9,81 m/s²)`])],
      [`Resultat: ${eq(l(`h = ${fmt(h)} m`))}`, Z(fertig, [`h = ${fmt(h)} m`], { resultat: true })],
      [`Kontrolle rückwärts: ${fmt(FG)} N · ${fmt(h)} m ≈ ${fmt((FG * h) / 1000)} kJ. Das ist wieder die gegebene Energie.`, darunter(fertig, FL, flaeche({ F: `${fmt(FG)} N`, s: `${fmt(h)} m`, weg: 'h', W: `${p.W} kJ` }))],
    ], { falle: 'kJ direkt einsetzen. Zuerst in J umrechnen, sonst ist h tausendmal zu klein.' });
  },

  a4: (p) => {
    const v = p.v / 3.6, W = kin(p.m, p.v), vt = `v = ${p.v} km/h`, m = `m = ${p.m} kg`;
    const b = () => B.auto({ v: vt, m, W: 'W_k = ?' });
    const c = tausche(b, [vt, `v = ${fmt(v)} m/s`]), d = tausche(c, ['W_k = ?', `W_k = ${fmt(W / 1000)} kJ`]);
    return E([
      [gegGes(`${m}, ${w(vt)}`, `a) ${w('v')} in m/s, b) ${w('W_k')} in kJ`), nurBis(b, 'bauteil')],
      [`Das Auto bewegt sich, also steckt Bewegungsenergie darin. Sie hängt von der Masse und vom Tempo ab. Das Tempo zählt im Quadrat.`, hebe(b, vt, m)],
      [`a) 1 km sind 1000 m, 1 Stunde sind 3600 s. Darum teilst du km/h durch 3,6: ${eq(`${w('v')} = ${p.v} km/h : 3,6 = ${w(`${fmt(v)} m/s`)}`)}`, Z(c, [`v = ${p.v} km/h : 3,6 = ${fmt(v)} m/s`], { resultat: true })],
      [`b) Einsetzen, jetzt mit m/s: ${eq(`${w('W_k')} = ${p.m} kg · (${fmt(v)} m/s)² : 2`)}. Zuerst das Quadrat rechnen: ${fmt(v)}² = ${fmt(v * v)}.`, Z(c, [`W_k = ${p.m} kg · (${fmt(v)} m/s)² : 2`])],
      [`${eq(`${w('W_k')} = ${p.m} · ${fmt(v * v)} : 2 = ${fmt(W)} J`)}. kg · m²/s² ist das Gleiche wie N·m, also J.`, Z(c, [`W_k = ${p.m} · ${fmt(v * v)} : 2 = ${fmt(W)} J`])],
      [`Durch 1000. Resultat: ${eq(w(`W_k = ${fmt(W / 1000)} kJ`))}`, Z(d, [`W_k = ${fmt(W / 1000)} kJ`], { resultat: true })],
      [`Kontrolle rückwärts: v = √(2 · ${fmt(W)} J : ${p.m} kg) = ${fmt(v)} m/s. Mal 3,6 gibt wieder ${p.v} km/h.`, Z(d, [`√(2 · ${fmt(W)} : ${p.m}) = ${fmt(v)} m/s`])],
    ], { falle: KMH });
  },

  abx4: (p) => {
    const F = `F_G = ${p.FG} N`, h = `h = ${fmt(p.h)} m`, W = fmt(p.FG * p.h);
    const b = () => B.lift(p, { lab: 'Gewicht', FG: F });
    const fl = (t?: string) => flaeche({ F: `${p.FG} N`, s: `${fmt(p.h)} m`, weg: 'h', W: t });
    return E([
      [gegGes(`${f(F)}, ${l(h)}`, `${w('potenzielle Energie W_p')} in N·m`), nurBis(b, 'bauteil')],
      [`Du ziehst das Gewicht hoch und verrichtest dabei Hubarbeit. Diese Arbeit ist nicht weg. Sie steckt oben als ${w('Lageenergie W_p')} im Gewicht.`, hebe(nurBis(b, 'kraft'), h)],
      [`${f(F)} ist schon eine Kraft in Newton. Darum hier kein g mehr. Es fehlt nur noch «mal Höhe».`, hebe(b, F)],
      [`Einsetzen: ${eq(`${w('W_p')} = ${f(`${p.FG} N`)} · ${l(`${fmt(p.h)} m`)}`)}`, Z(darunter(b, FL, fl('W_p = ?')), [`W_p = F_G · h = ${p.FG} N · ${fmt(p.h)} m`])],
      [`Resultat: ${eq(w(`W_p = ${W} N·m`))}`, Z(darunter(b, FL, fl(`${W} N·m`)), [`W_p = ${W} N·m`], { resultat: true })],
      [`Kontrolle: ${W} N·m : ${fmt(p.h)} m = ${p.FG} N. Beim Absinken gibt das Gewicht genau diese Energie an das Uhrwerk ab.`, Z(b, [`${W} N·m : ${fmt(p.h)} m = ${p.FG} N`])],
    ], { falle: 'Mit g multiplizieren, obwohl F_G schon in N gegeben ist.' });
  },

  ab7: (p) => {
    const L = p.L * 1000, V = L * p.B * p.T, m = V * 1000, W = m * g * p.h, kWh = W / 3.6e6, h = `h = ${p.h} m`, becken = `${fmt(p.L)} km × ${p.B} m × ${fmt(p.T)} m`;
    const b = dazu(() => B.pumpspeicher(p), (s) => Array.from(s.querySelectorAll('text')).find((t) => t.textContent === becken)?.setAttribute('y', '20')); // mehr Abstand zu «Oberbecken»
    const eins = (g * p.h) / 3600;
    return E([
      [gegGes(`Becken ${l(becken)}, ${l(h)}, ρ = 1000 kg/m³, ${G981}`, `a) V in m³, b) ${w('W')} in kW·h, c) ${w('W')} in MW·h`), nurBis(b, 'bauteil')],
      [`Das Wasser liegt oben. Darum steckt ${w('Lageenergie')} darin. Du brauchst die Masse des Wassers und die Fallhöhe ${l('h')}. Die Masse kommt aus dem Volumen.`, hebe(b, h)],
      [`a) Zuerst alles in m: ${fmt(p.L)} km = ${fmt(L)} m. Dann Länge mal Breite mal Tiefe: ${eq(`V = ${fmt(L)} m · ${p.B} m · ${fmt(p.T)} m = <b>${fmt(V)} m³</b>`)}`, Z(hebe(b, becken), [`V = ${fmt(L)} · ${p.B} · ${fmt(p.T)}`, `V = ${fmt(V)} m³`], { resultat: true })],
      [`1 m³ Wasser hat 1000 kg: ${eq(`m = ${fmt(V)} m³ · 1000 kg/m³ = ${fmt(m / 1e6, 1)} · 10⁶ kg`)}`, Z(b, [`m = ${fmt(m / 1e6, 1)} · 10⁶ kg`])],
      [`Einsetzen: ${eq(`${w('W_p')} = m · g · h = ${fmt(m / 1e6, 1)} · 10⁶ kg · 9,81 m/s² · ${p.h} m = ${fmt(W / 1e12, 3)} · 10¹² J`)}`, Z(hebe(b, h), [`W_p = ${fmt(m / 1e6, 1)} · 10⁶ · 9,81 · ${p.h}`, `W_p = ${fmt(W / 1e12, 3)} · 10¹² J`])],
      [`b) J ist für so viel Energie zu klein. 1 kW·h = 1000 W · 3600 s = 3,6 · 10⁶ J. Also teilen: ${eq(`${w('W')} = ${w(`${fmt(kWh)} kW·h`)}`)}`, Z(b, [`${fmt(W / 1e12, 3)} · 10¹² J : (3,6 · 10⁶)`, `W = ${fmt(kWh)} kW·h`], { resultat: true })],
      [`c) 1 MW·h = 1000 kW·h: ${eq(w(`W = ${fmt(kWh / 1000, 1)} MW·h`))}`, Z(b, [`W = ${fmt(kWh / 1000, 1)} MW·h`], { resultat: true })],
      [`Kontrolle mit einem einzigen m³: 1000 kg · 9,81 · ${p.h} m : 3,6 · 10⁶ = ${fmt(eins, 3)} kW·h. Mal ${fmt(V)} m³ gibt rund ${fmt(eins * V)} kW·h. Passt.`, Z(b, [`1 m³ liefert ${fmt(eins, 3)} kW·h`])],
    ], { falle: 'km nicht in m umrechnen, oder für kW·h nur durch 3600 teilen.' });
  },

  ab8: (p) => {
    const mk = fmt(p.m / 1000, 3), W = ((p.m / 1000) * p.v * p.v) / 2, F = W / (p.s / 1000), sm = fmt(p.s / 1000, 4), m = `m = ${p.m} g`, v = `v_c = ${p.v} m/s`;
    const b = () => B.schleifscheibe({ m, v });
    const fl = (Ft: string, t: string) => darunter(b, FL, flaeche({ F: Ft, s: `${sm} m`, W: t }));
    return E([
      [gegGes(`${w(v)}, ${m}, Bremsweg ${l(`s = ${fmt(p.s)} mm`)}`, `a) ${w('W_k')} in N·m, b) mittlere ${f('Bremskraft F')} in N`), nurBis(b, 'bauteil')],
      [`Das Teilchen sitzt am Rand. Es hat die Umfangsgeschwindigkeit der Scheibe. Löst es sich, fliegt es mit genau diesem Tempo geradeaus weg.`, hebe(b, v)],
      [`Einheit anpassen: Die Formel braucht kg. ${p.m} g : 1000 = ${mk} kg. Das Tempo steht schon in m/s.`, Z(hebe(b, m), [`m = ${p.m} g = ${mk} kg`])],
      [`a) ${eq(`${w('W_k')} = ${mk} kg · (${p.v} m/s)² : 2 = ${w(`${fmt(W)} N·m`)}`)}`, Z(b, [`W_k = ${mk} kg · (${p.v} m/s)² : 2`, `W_k = ${fmt(W)} N·m`], { resultat: true })],
      [`b) Beim Stoppen muss die Bremskraft diese ganze Energie aufnehmen. Kraft mal Bremsweg ist also gleich W_k. Im Diagramm: Die Fläche ist bekannt, die Höhe F gesucht.`, fl('F = ?', `W_k = ${fmt(W)} N·m`)],
      [`W = F · s umstellen, beide Seiten durch s. Den Weg in m einsetzen: ${fmt(p.s)} mm = ${sm} m. ${eq(`${f('F')} = ${fmt(W)} N·m : ${sm} m`)}`, Z(fl('F = ?', `W_k = ${fmt(W)} N·m`), [`F = W : s = ${fmt(W)} N·m : ${sm} m`])],
      [`Resultat: ${eq(f(`F = ${fmt(F)} N`))}. Der Weg ist winzig, darum ist die Kraft riesig.`, Z(fl(`${fmt(F)} N`, `${fmt(W)} N·m`), [`F = ${fmt(F)} N`], { resultat: true })],
      [`Kontrolle rückwärts: ${fmt(F)} N · ${sm} m ≈ ${fmt(W)} N·m. <b>Warnung:</b> Auch ein kleiner Splitter verletzt schwer. Nur mit Schutzhaube und Schutzbrille arbeiten.`, fl(`${fmt(F)} N`, `${fmt(W)} N·m`)],
    ], { falle: 'g statt kg oder mm statt m einsetzen. Beides gibt ein tausendmal falsches Resultat.' });
  },

  ab9: (p) => {
    const v1 = p.v1 / 3.6, v2 = p.v2 / 3.6, W1 = kin(p.m, p.v1), W2 = kin(p.m, p.v2), q = (p.v2 / p.v1) ** 2, m = `m = ${p.m} kg`;
    const b = (t: string) => () => B.wagen({ m, v: t });
    const eins = { v: W1 / W2, t: `${p.v1} km/h: ${fmt(W1 / 1000)} kN·m` }, zwei = { v: 1, t: `${p.v2} km/h: ${fmt(W2 / 1000)} kN·m` };
    return E([
      [gegGes(`${m}, ${w(`v_1 = ${p.v1} km/h`)}, ${w(`v_2 = ${p.v2} km/h`)}`, `Bremsarbeit ${w('W')} bei a) v_1 und b) v_2 in kN·m`), nurBis(b(`${p.v1} km/h`), 'bauteil')],
      [`Am Schluss steht das Auto. Die ganze Bewegungsenergie muss also weg. Die Bremsen verrichten genau so viel Arbeit: ${eq(`${w('W')} = ${w('W_k')}`)}`, hebe(b(`v_1 = ${p.v1} km/h`), `v_1 = ${p.v1} km/h`)],
      [`a) Zuerst in m/s: ${eq(`${p.v1} km/h : 3,6 = ${fmt(v1, 3)} m/s`)}. Dann einsetzen: ${eq(`${w('W')} = ${p.m} kg · (${fmt(v1, 3)} m/s)² : 2`)}`, Z(b(`v_1 = ${fmt(v1)} m/s`), [`W = ${p.m} kg · (${fmt(v1, 3)} m/s)² : 2`])],
      [`Das sind ${fmt(W1)} N·m. Durch 1000: ${eq(w(`W = ${fmt(W1 / 1000)} kN·m`))}`, Z(darunter(b(`v_1 = ${fmt(v1)} m/s`), 90, vergleich([eins])), [`W = ${fmt(W1 / 1000)} kN·m`], { resultat: true })],
      [`b) Gleich mit dem höheren Tempo: ${eq(`${p.v2} km/h : 3,6 = ${fmt(v2, 3)} m/s`)} und ${eq(`${w('W')} = ${p.m} kg · (${fmt(v2, 3)} m/s)² : 2`)}`, Z(b(`v_2 = ${fmt(v2)} m/s`), [`W = ${p.m} kg · (${fmt(v2, 3)} m/s)² : 2`])],
      [`Resultat: ${eq(w(`W = ${fmt(W2 / 1000)} kN·m`))}. Vergleiche die Balken: Die Energie wächst viel stärker als das Tempo.`, Z(darunter(b(`v_2 = ${fmt(v2)} m/s`), 150, vergleich([eins, zwei])), [`W = ${fmt(W2 / 1000)} kN·m`], { resultat: true })],
      [`Kontrolle: Das Tempo ist ${fmt(p.v2 / p.v1, 3)}-mal so gross. Im Quadrat ist das Faktor ${fmt(q, 2)}. ${fmt(W1 / 1000)} kN·m · ${fmt(q, 2)} ≈ ${fmt(W2 / 1000)} kN·m. Das passt.`, darunter(b(`${p.v1} / ${p.v2} km/h`), 150, vergleich([eins, zwei]))],
    ], { falle: KMH });
  },

  ca3: (p) => {
    const v = p.v / 3.6, W = kin(p.m, p.v), Wf = (p.m * p.v * p.v) / 2, vt = `v = ${p.v} km/h`, m = `m = ${p.m} kg`;
    const b = () => B.wagen({ m, v: vt }), c = tausche(b, [vt, `v = ${fmt(v)} m/s`]);
    const vgl = vergleich([{ v: 1, t: `falsch: ${fmt(Wf)}`, farbe: '#8a93a0' }, { v: W / Wf, t: `richtig: ${fmt(W)} N·m` }]);
    return E([
      [gegGes(`${m}, ${w(vt)}, falsches Resultat ${fmt(Wf)} N·m`, `a) der Fehler, b) ${w('W_k')} richtig, c) der Faktor`), nurBis(b, 'bauteil')],
      [`Geh seine Rechnung Stück für Stück durch. Die Formel stimmt. «: 2» ist da, das Quadrat auch. kg ist richtig. Bleibt das Tempo: Es steht in km/h.`, hebe(b, vt)],
      [`a) N·m entsteht aus kg · m²/s². Darum braucht die Formel m und s. Er hat <b>v in km/h eingesetzt</b>, nötig ist m/s.`, Z(hebe(b, vt), ['1 N·m = 1 kg · m²/s²'])],
      [`Richtig umrechnen: ${eq(`${p.v} km/h : 3,6 = ${w(`${fmt(v)} m/s`)}`)}`, Z(c, [`v = ${p.v} km/h : 3,6 = ${fmt(v)} m/s`])],
      [`b) ${eq(`${w('W_k')} = ${p.m} kg · (${fmt(v)} m/s)² : 2 = ${w(`${fmt(W)} N·m`)}`)}`, Z(c, [`W_k = ${p.m} kg · (${fmt(v)} m/s)² : 2`, `W_k = ${fmt(W)} N·m`], { resultat: true })],
      [`c) Das Tempo war 3,6-mal zu gross. In der Formel steht v aber im Quadrat: ${eq('3,6 · 3,6 = <b>12,96</b>')}. So viel mal zu gross war das Resultat.`, Z(darunter(c, 150, vgl), ['Faktor = 3,6² = 12,96'], { resultat: true })],
      [`Kontrolle: ${fmt(Wf)} : ${fmt(W)} = ${fmt(Wf / W, 2)}. Beide Wege geben den gleichen Faktor.`, darunter(c, 150, vgl)],
    ], { falle: KMH });
  },

  ca5: (p) => {
    const v = `v = ${p.v} km/h`, m = `W_k = ${p.W} kJ bei ${p.v} km/h`;
    const b = () => B.wagen({ m, v });
    const K = [{ k: 1, v: `${p.v} km/h`, W: `${p.W} kJ` }, { k: 2, v: `${2 * p.v} km/h`, W: '?' }, { k: 3, v: `${3 * p.v} km/h`, W: '?' }];
    const mitA = [K[0], { ...K[1], W: `${4 * p.W} kJ` }], alle = [...mitA, { ...K[2], W: `${9 * p.W} kJ` }];
    return E([
      [gegGes(`${w(`W_k = ${p.W} kJ`)} bei ${w(`${p.v} km/h`)}`, `${w('W_k')} bei a) ${2 * p.v} km/h und b) ${3 * p.v} km/h, im Kopf`), nurBis(b, 'bauteil')],
      [`Die Masse kennst du nicht. Du brauchst sie auch nicht: Es ist immer das gleiche Auto. Nur das Tempo ändert sich, und das steht im Quadrat.`, hebe(b, v)],
      [`Zeichne die Energie als Quadrat. Die Seite ist das Tempo. ${w(`Ein Kästchen = ${p.W} kJ`)}.`, darunter(b, 125, kacheln([K[0]]))],
      [`a) Doppeltes Tempo: Das Quadrat wird 2 breit und 2 hoch. Das sind 2 · 2 = 4 Kästchen: ${eq(`4 · ${p.W} kJ = ${w(`${4 * p.W} kJ`)}`)}`, Z(darunter(b, 160, kacheln(mitA)), [`4 · ${p.W} kJ = ${4 * p.W} kJ`], { resultat: true })],
      [`b) Dreifaches Tempo: 3 · 3 = 9 Kästchen: ${eq(`9 · ${p.W} kJ = ${w(`${9 * p.W} kJ`)}`)}`, Z(darunter(b, 200, kacheln(alle)), [`9 · ${p.W} kJ = ${9 * p.W} kJ`], { resultat: true })],
      [`Kontrolle: Das Tempo steigt immer um gleich viel, die Energie aber zuerst um ${3 * p.W} kJ, dann um ${5 * p.W} kJ. Sie wächst immer schneller. Das ist typisch für ein Quadrat.`, darunter(b, 200, kacheln(alle))],
    ], { falle: 'Doppeltes Tempo gleich doppelte Energie. Richtig ist vierfach, weil v im Quadrat steht.' });
  },
};
