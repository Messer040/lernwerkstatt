// Bild-Erklärung d27–d30 (zwei Hebel hintereinander). Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, nurBis, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { C, balken, blatt, bolzen, drehbock, kraft, massH, txt } from '../../../core/draw/svg';
import { bolzenschneider, type Bolzen } from './bilder-verkettet';
import { kette2 } from './verkettet';
import { arm, bogen, ergibt, ring } from './erklaerung-hilfe';

const kN = (x: number) => `${fmt(x / 1000, 2)} kN`;
const grau = (b: Bild, text: string, x: number, y: number): Bild => dazu(b, (s) => txt(s, x, y, text, { fill: C.M, 'font-weight': 700, 'font-size': 18, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4 }));
/** Hebel 1 (Griff) bzw. Hebel 2 (Backe) am Drehpunkt markieren. Oberer Griff ↻ um D₁, obere Backe ↺ um D₂. */
const hebel1 = (b: Bild): Bild => dazu(b, (s) => { ring(s, 340, 160, 13); bogen(s, 340, 160, 62, -35, 0, 'Hebel 1 ↻', 415, 166); });
const hebel2 = (b: Bild): Bild => dazu(b, (s) => { ring(s, 150, 132, 13); bogen(s, 150, 132, 66, -20, -60, 'Hebel 2 ↺', 194, 72); });

/** Skizze Vorschneider (d28): Hebel 2 oben links, Hebel 1 unten rechts, F₃ verbindet beide. n = Aufbaustufe 1..4. */
function skizze(p: { F1: number; r1: number; r2: number; r3: number; r4: number }, n: number, o: { F3?: string; F2?: string } = {}) {
  const s = blatt(360, 'Skizze: zwei Hebel hintereinander');
  const xS = 70, x2 = 160, xG = 290, x1 = 350, xH = 590, yo = 110, yu = 225;
  drehbock(s, x1, yu + 7, 44);
  balken(s, xG - 14, xH + 14, yu);
  bolzen(s, x1, yu);
  txt(s, x1 + 28, yu + 40, 'D₁', { 'font-weight': 700, 'font-size': 18 });
  kraft(s, xH, yu - 76, xH, yu - 10, `F₁ = ${p.F1} N`, xH - 10, yu - 50, { 'text-anchor': 'end', 'font-size': 18 });
  massH(s, x1, xH, yu + 80, `r₁ = ${p.r1}`, yu + 54, yu + 10);
  massH(s, xG, x1, yu + 80, `r₂ = ${p.r2}`, yu + 10, yu + 54);
  if (n >= 2) {
    drehbock(s, x2, yo + 7, 44);
    balken(s, xS - 14, xG + 14, yo);
    bolzen(s, x2, yo);
    txt(s, x2 + 28, yo + 40, 'D₂', { 'font-weight': 700, 'font-size': 18 });
    massH(s, x2, xG, yo - 50, `r₃ = ${p.r3}`, yo - 10);
    massH(s, xS, x2, yo - 50, `r₄ = ${p.r4}`, yo - 10);
  }
  if (n >= 3) kraft(s, xG, yu - 10, xG, yo + 12, o.F3 ?? 'F₃ = ?', xG + 12, yo + 48, { 'font-size': 18 });
  if (n >= 4) kraft(s, xS, yo + 10, xS, yo + 76, o.F2 ?? 'F₂ = ?', xS - 40, yo + 100, { 'font-size': 18 });
  s.querySelectorAll('text').forEach((t) => { if (Number(t.getAttribute('font-size')) < 18) t.setAttribute('font-size', '18'); });
  return s;
}

export const SCHRITTE_VERKETTET: SchrittMap = {
  d27: (p) => {
    const r1 = p.L - p.r2, k = kette2({ F1: p.F1, r1, r2: p.r2, r3: p.r3, r4: p.r4 });
    const o: Bolzen = { r1: `${p.L}`, r2: `${p.r2}`, r3: `${p.r3}`, r4: `${p.r4}`, F1: `F₁ = ${p.F1} N`, F4: 'F₄ = ?', vonGelenk: true };
    const b = () => bolzenschneider(o), mitR1 = () => bolzenschneider({ ...o, r1: `r₁ = ${r1}`, vonGelenk: false });
    const mit3 = () => bolzenschneider({ ...o, r1: `r₁ = ${r1}`, vonGelenk: false, F3: `F₃ = ${kN(k.F3)}` });
    const fertig = () => bolzenschneider({ ...o, r1: `r₁ = ${r1}`, vonGelenk: false, F3: `F₃ = ${kN(k.F3)}`, F4: `F₄ = ${kN(k.F4)}` });
    return E([
      [gegGes(`${f(`F₁ = ${p.F1} N`)}, Masse ${l(`${p.L}, ${p.r2}, ${p.r3}, ${p.r4} mm`)}`, `a) ${l('r₁')}, b) ${f('F₃')}, c) ${f('F₄')}, d) F₄ : F₁`), nurBis(b, 'bauteil')],
      [`Zerlege das Werkzeug in zwei Hebel. Der Griff dreht um ${m('D₁')}, die Backe um ${m('D₂')}. Im Gelenk G gibt der Griff seine Kraft an die Backe weiter. Schau nur die obere Hälfte an.`, hebel2(hebel1(b))],
      ergibt(hebe(b, `${p.L}`, `${p.r2}`), `a) Falle: Das Mass ${p.L} beginnt bei G. Der Hebelarm beginnt aber beim Drehpunkt D₁. Zieh das kurze Stück ab:`, l(`r₁ = ${p.L} mm − ${p.r2} mm = ${r1} mm`)),
      [`b) Hebel 1 um D₁: rechts die Hand am langen Arm ${l('r₁')}, links das Gelenk G am kurzen Arm ${l('r₂')}. Teile durch r₂: ${eq(`${f('F₃')} = ${f('F₁')} · ${l('r₁')} : ${l('r₂')}`)}`, mitZeilen(hebe(hebel1(mitR1), `r₁ = ${r1}`, `${p.r2}`), ['F₃ · r₂ = F₁ · r₁', 'F₃ = F₁ · r₁ : r₂'])],
      ergibt(mit3, 'b)', `${f('F₃')} = ${f(`${p.F1} N`)} · ${l(`${r1} mm`)} : ${l(`${p.r2} mm`)} = ${f(`${fmt(k.F3)} N = ${kN(k.F3)}`)}`),
      [`c) Hebel 2 um D₂. Der Griff drückt die Backe bei G nach aussen, mit gleich viel Kraft F₃. (Der Pfeil im Bild ist die Gegenkraft auf den Griff.) Der Bolzen liegt nahe bei D₂: ${eq(`${f('F₄')} = ${f('F₃')} · ${l('r₃')} : ${l('r₄')}`)}`, mitZeilen(hebe(hebel2ohne(mit3), `${p.r3}`, `${p.r4}`), ['F₄ · r₄ = F₃ · r₃', 'F₄ = F₃ · r₃ : r₄'])],
      ergibt(fertig, 'c)', `${f('F₄')} = ${f(`${fmt(k.F3)} N`)} · ${l(`${p.r3} mm`)} : ${l(`${p.r4} mm`)} = ${f(`${fmt(k.F4)} N = ${kN(k.F4)}`)}`),
      ergibt(fertig, 'd) Verhältnis:', `F₄ : F₁ = ${fmt(k.F4)} N : ${p.F1} N = ${fmt(k.i)}`),
      [`Kontrolle über die Arme: Hebel 1 verstärkt ${fmt(k.i1)}-mal, Hebel 2 nochmals ${fmt(k.i2)}-mal. Mal nehmen, nicht addieren: ${fmt(k.i1)} · ${fmt(k.i2)} = ${fmt(k.i)}.`, mitZeilen(fertig, [`r₁ : r₂ = ${fmt(k.i1)}`, `r₃ : r₄ = ${fmt(k.i2)}`, `zusammen: ${fmt(k.i)}`])],
    ]);
  },

  d28: (p) => {
    const k = kette2(p), s = (n: number, o = {}) => () => skizze(p, n, o), F3 = `F₃ = ${fmt(k.F3)} N`, F2 = `F₂ = ${fmt(k.F4)} N`;
    const d1 = dazu(s(3), (q) => bogen(q, 350, 225, 40, -60, -10, '↻', 392, 186));
    const d2 = dazu(s(4, { F3 }), (q) => bogen(q, 160, 110, 36, 172, 118, '↺', 100, 158));
    const fertig = s(4, { F3, F2 });
    return E([
      [gegGes(`${f(`F₁ = ${p.F1} N`)}, ${l(`r₁ = ${p.r1} mm`)}, ${l(`r₂ = ${p.r2} mm`)}, ${l(`r₃ = ${p.r3} mm`)}, ${l(`r₄ = ${p.r4} mm`)}`, `a) ${f('F₃')} auf die Backe, b) ${f('Schnittkraft F₂')}`), nurBis(s(1), 'mass')],
      [`Skizze, Hebel 1 (Griff): Balken mit Drehpunkt ${m('D₁')}. Rechts die Hand mit F₁ am langen Arm ${l('r₁')}. Links der kurze Arm ${l('r₂')}.`, s(1)],
      [`Hebel 2 (Backe): zweiter Balken mit Drehpunkt ${m('D₂')}. Rechts der Druckpunkt mit ${l('r₃')}, links die Schneide mit ${l('r₄')}.`, s(2)],
      [`${f('F₃')} verbindet beide. Was Hebel 1 links abgibt, bekommt Hebel 2 rechts. Du rechnest also zuerst Hebel 1, dann Hebel 2.`, hebe(d1, 'F₃ = ?')],
      ergibt(s(3, { F3 }), 'a) Hebel 1 um D₁, nach F₃ umgestellt:', `${f('F₃')} = ${f('F₁')} · ${l('r₁')} : ${l('r₂')} = ${f(`${p.F1} N`)} · ${l(`${p.r1} mm`)} : ${l(`${p.r2} mm`)} = ${f(`${fmt(k.F3)} N`)}`),
      [`b) Jetzt Hebel 2 um D₂. Nimm F₃, nicht mehr F₁. Umstellen: ${eq(`${f('F₂')} = ${f('F₃')} · ${l('r₃')} : ${l('r₄')}`)}`, mitZeilen(hebe(d2, F3, `r₃ = ${p.r3}`, `r₄ = ${p.r4}`), ['F₂ · r₄ = F₃ · r₃', 'F₂ = F₃ · r₃ : r₄'])],
      ergibt(fertig, 'b)', `${f('F₂')} = ${f(`${fmt(k.F3)} N`)} · ${l(`${p.r3} mm`)} : ${l(`${p.r4} mm`)} = ${f(`${fmt(k.F4)} N`)}`),
      [`Kontrolle: Hebel 1 verstärkt ${fmt(k.i1)}-mal, Hebel 2 ${fmt(k.i2)}-mal. ${p.F1} N · ${fmt(k.i1)} · ${fmt(k.i2)} ≈ ${fmt(k.F4)} N. Beide machen die Kraft grösser, wie es bei einer Zange sein muss.`, mitZeilen(fertig, [`${fmt(k.i1)} · ${fmt(k.i2)} = ${fmt(k.i)}`, `F₂ : F₁ = ${fmt(k.i)}`])],
    ]);
  },

  d29: (p) => {
    const F3 = (p.F4 * p.r4) / p.r3, r1 = (F3 * p.r2) / p.F1;
    const o: Bolzen = { r1: 'r₁ = ?', r2: `${p.r2}`, r3: `${p.r3}`, r4: `${p.r4}`, F1: `F₁ = ${p.F1} N`, F4: `F₄ = ${kN(p.F4)}` };
    const b = () => bolzenschneider(o), mit3 = () => bolzenschneider({ ...o, F3: `F₃ = ${fmt(F3)} N` }), fertig = () => bolzenschneider({ ...o, F3: `F₃ = ${fmt(F3)} N`, r1: `r₁ = ${fmt(r1)}` });
    return E([
      [gegGes(`${f(`F₄ = ${kN(p.F4)}`)}, ${f(`F₁ = ${p.F1} N`)}, ${l(`r₂ = ${p.r2} mm`)}, ${l(`r₃ = ${p.r3} mm`)}, ${l(`r₄ = ${p.r4} mm`)}`, `a) ${f('F₃')} im Gelenk G, b) ${l('Hebelarm r₁')}`), nurBis(b, 'bauteil')],
      [`Hier läuft die Aufgabe rückwärts. Du kennst die Kraft ganz links am Bolzen. Fang darum bei der Backe an und arbeite dich zum Griff durch.`, hebel2(hebe(b, `F₄ = ${kN(p.F4)}`))],
      [`a) Backe um D₂: Der Bolzen hat den kurzen Arm ${l('r₄')}, das Gelenk G den langen ${l('r₃')}. Teile durch r₃: ${eq(`${f('F₃')} = ${f('F₄')} · ${l('r₄')} : ${l('r₃')}`)}`, mitZeilen(hebe(hebel2(b), `${p.r3}`, `${p.r4}`), ['F₃ · r₃ = F₄ · r₄', 'F₃ = F₄ · r₄ : r₃'])],
      ergibt(mit3, 'a) kN zuerst in N:', `${f('F₃')} = ${f(`${fmt(p.F4)} N`)} · ${l(`${p.r4} mm`)} : ${l(`${p.r3} mm`)} = ${f(`${fmt(F3)} N`)}`),
      [`b) Griff um D₁: G zieht am kurzen Arm ${l('r₂')}, die Hand am langen Arm ${l('r₁')}. Gesucht ist jetzt ein Arm. Teile durch F₁: ${eq(`${l('r₁')} = ${f('F₃')} · ${l('r₂')} : ${f('F₁')}`)}`, mitZeilen(hebe(hebel1(mit3), 'r₁ = ?', `${p.r2}`), ['F₁ · r₁ = F₃ · r₂', 'r₁ = F₃ · r₂ : F₁'])],
      ergibt(fertig, 'b)', `${l('r₁')} = ${f(`${fmt(F3)} N`)} · ${l(`${p.r2} mm`)} : ${f(`${p.F1} N`)} = ${l(`${fmt(r1)} mm`)}`),
      [`Kontrolle vorwärts: ${p.F1} N · (${fmt(r1)} : ${p.r2}) · (${p.r3} : ${p.r4}) ≈ ${fmt(p.F4)} N. Das ist die verlangte Schnittkraft. Längere Griffe sind erlaubt, dann genügt weniger Kraft.`, mitZeilen(fertig, [`Griff: ${fmt(r1)} : ${p.r2} = ${fmt(r1 / p.r2)}`, `Backe: ${p.r3} : ${p.r4} = ${fmt(p.r3 / p.r4)}`, `F₄ : F₁ = ${fmt(p.F4 / p.F1)}`])],
    ]);
  },

  d30: (p) => {
    const k = kette2(p), falsch = (k.F3 * p.r4) / p.r3;
    const o: Bolzen = { r1: `${p.r1}`, r2: `${p.r2}`, r3: `${p.r3}`, r4: `${p.r4}`, F1: `F₁ = ${p.F1} N`, F4: 'F₄ = ?' };
    const b = () => bolzenschneider(o), mit3 = () => bolzenschneider({ ...o, F3: `F₃ = ${fmt(k.F3)} N` }), fertig = () => bolzenschneider({ ...o, F3: `F₃ = ${fmt(k.F3)} N`, F4: `F₄ = ${kN(k.F4)}` });
    return E([
      [`Prüfe Zeile für Zeile. Frage dich jedes Mal: Um welchen Drehpunkt? Welche Kraft hat den langen Arm? Am kurzen Arm muss die grosse Kraft stehen.`, nurBis(b, 'mass')],
      [`Zeile 1, Griff um D₁: Die Hand hat den langen Arm ${l(`${p.r1} mm`)}, das Gelenk den kurzen ${l(`${p.r2} mm`)}. F₃ wird gross. Zeile 1 stimmt.`, mitZeilen(hebe(hebel1(mit3), `${p.r1}`, `${p.r2}`), ['F₃ = F₁ · lang : kurz', `F₃ = ${fmt(k.F3)} N  ✓`])],
      [`Zeile 2, Backe um D₂: G hat den langen Arm ${l(`r₃ = ${p.r3} mm`)}. Der Bolzen liegt nahe bei D₂: ${l(`r₄ = ${p.r4} mm`)}. F₄ muss also grösser werden als F₃.`, dazu(hebe(mit3, `${p.r3}`, `${p.r4}`), (s) => { ring(s, 150, 132, 13); arm(s, 72, 300, 150, 300); })],
      [`a) Nina bekommt nur ${fmt(falsch)} N, weniger als F₃. Sie hat ${l('r₃')} und ${l('r₄')} ${m('vertauscht')}. F₃ einsetzen war richtig, denn auf die Backe wirkt das Gelenk G, nicht die Hand.`, mitZeilen(hebe(mit3, 'F₄ = ?'), [`Nina: ${fmt(falsch)} N < ${fmt(k.F3)} N`, 'richtig: F₄ = F₃ · r₃ : r₄'])],
      ergibt(fertig, 'b)', `${f('F₄')} = ${f(`${fmt(k.F3)} N`)} · ${l(`${p.r3} mm`)} : ${l(`${p.r4} mm`)} = ${f(`${fmt(k.F4)} N`)}`),
      [`c) Hebel 2 verstärkt, was Hebel 1 schon verstärkt hat. Die Übersetzungen ${m('multiplizieren')} sich: ${fmt(k.i1)} · ${fmt(k.i2)} = ${fmt(k.i)}. Addiert wären es nur ${fmt(k.i1 + k.i2)}.`, mitZeilen(grau(grau(fertig, `mal ${fmt(k.i1)}`, 420, 166), `mal ${fmt(k.i2)}`, 180, 166), [`${fmt(k.i1)} · ${fmt(k.i2)} = ${fmt(k.i)}`])],
      [`Kontrolle: ${p.F1} N · ${fmt(k.i)} ≈ ${fmt(k.F4)} N. Der Preis dafür: Die Griffe machen einen grossen Weg, die Schneide nur einen kleinen.`, mitZeilen(fertig, [`F₁ · ${fmt(k.i)} ≈ ${fmt(k.F4)} N`])],
    ]);
  },
};
/** Nur der Ring um D₂ (wenn F₃ schon im Bild steht, hat der Drehpfeil keinen Platz). */
function hebel2ohne(b: Bild): Bild { return dazu(b, (s) => ring(s, 150, 132, 13)); }
