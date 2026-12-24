// Bild-Erklärung Karte «Nahtquerschnitt und Elektrodenbedarf»: fg14–fg23.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, line } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { AUFGABEN } from './aufgaben';
import * as B from './bilder';
import * as R from './rechnen';
import { GOLD, R1, bild, box, dreieckA, feld, lagen, richtig, ring, strich, t, tm, vTeile, zettel } from './erklaerung-bilder';

const RHO = 7.85;
const tan2 = (al: number) => fmt(Math.tan((al * Math.PI) / 360), 5);
const mm = (x: number, d?: number) => l(`${fmt(x, d)} mm`);

/** Langes Schweissgut als Stab: Querschnitt A mal Länge L. */
const stab = (A: string, L: string, gelb = false): Bild => bild(180, 'Naht als Stab: Querschnitt mal Länge', (s) => {
  const F = gelb ? '#ffe98a' : '#e7c99a', a = { stroke: '#8a5a1e' };
  s.append(el('path', { d: 'M90,140 L130,60 L540,30 L580,110 L170,140 Z', fill: '#f1dfc0', 'stroke-width': 2, ...a }), el('path', { d: 'M90,140 H170 L130,60 Z', fill: F, 'stroke-width': 2, ...a }), el('path', { d: 'M170,140 L580,110', fill: 'none', 'stroke-width': 2, ...a }));
  tm(s, 130, 128, 'A', { 'font-weight': 700 }); t(s, 14, 50, A, { fill: C.INK }); t(s, 360, 164, L, { fill: C.L });
});
/** Eine Elektrode als Zylinder: Kreisfläche mal nutzbare Länge. */
const zylinder = (d: string, L: string): Bild => bild(160, 'Kerndraht als Zylinder', (s) => {
  s.append(el('path', { d: 'M110,40 H560 A14 32 0 0 1 560,104 H110 Z', fill: '#d5dbe3', stroke: C.INK, 'stroke-width': 2 }), el('ellipse', { cx: 110, cy: 72, rx: 14, ry: 32, fill: '#ffe98a', stroke: C.INK, 'stroke-width': 2 }));
  t(s, 14, 78, d, { fill: C.L }); tm(s, 340, 142, L, { fill: C.L });
});
/** Ein Meter Kehlnaht: Wölbung über der gerechneten Dreieckfläche. */
const gewoelbt = (gelb = false): Bild => bild(220, 'Kehlnaht mit Wölbung', (s) => {
  box(s, 100, 170, 440, 30, '#d7dade'); box(s, 100, 20, 60, 150, '#d7dade');
  s.append(el('path', { d: 'M160,50 Q276,54 280,170 L160,50 Z', fill: gelb ? '#ffd84d' : '#d9b27a', stroke: '#8a5a1e', 'stroke-width': 2 }), el('path', { d: 'M160,50 L280,170 H160 Z', fill: '#e7c99a', stroke: '#8a5a1e', 'stroke-width': 2 }));
  tm(s, 200, 150, 'a²'); t(s, 300, 80, 'Wölbung zusätzlich', { fill: '#8a5a1e' }); line(s, 296, 76, 256, 92);
});
const kreise = (b: Bild, ...r: number[]): Bild => dazu(b, (s) => r.forEach((q) => s.append(el('circle', { cx: 320, cy: 165, r: q, fill: 'none', stroke: GOLD, 'stroke-width': 7, opacity: 0.8 }))));
const LN = { W: 'Wurzellage', F: 'Fülllage', D: 'Decklage', '': 'Lage' } as const;

export const NAHT_SCHRITTE: SchrittMap = {
  fg14: (p) => {
    const A = p.a * p.a, V = A * p.L * p.n, b: Bild = () => B.nahtQuer({ art: p.n === 2 ? 'kehl2' : 'kehl', a: p.a, lab: { a: `a = ${p.a}` } });
    return E([
      [gegGes(`${l(`a = ${p.a} mm`)}; ${l(`L = ${p.L} mm`)}; Kehlnaht 90°; ${p.n === 2 ? 'beidseitig' : 'einseitig'}`, 'A einer Naht in mm² und V_S in mm³'), b],
      ['Die Naht ist ein Dreieck. a geht von der Ecke senkrecht auf die lange Seite. a ist also die Höhe, nicht der Schenkel.', hebe(b, `a = ${p.a}`)],
      [`Leg das Dreieck auf die lange Seite. Weil oben 90° ist, ist die Grundlinie genau doppelt so lang wie die Höhe: ${eq(`2 · ${mm(p.a)} = ${mm(2 * p.a)}`)}`, dreieckA(`a = ${p.a}`, `2 · a = ${2 * p.a}`, true)],
      [`a) Dreieck = Grundlinie mal Höhe durch 2: ${eq(`A = ${2 * p.a} mm · ${p.a} mm : 2 = ${fmt(A)} mm²`)}. Das ist genau a².`, mitZeilen(dreieckA(`a = ${p.a}`, `2 · a = ${2 * p.a}`), [`A = ${p.a}² = ${fmt(A)} mm²`], R1)],
      [`b) Die Naht hat überall den gleichen Querschnitt. Volumen = Querschnitt mal Länge.${p.n === 2 ? ' Es gibt sie auf beiden Seiten, also mal 2.' : ' Es gibt sie nur auf einer Seite.'}`, stab(`A = ${fmt(A)} mm²`, `L = ${p.L} mm`, true)],
      [`Einsetzen: ${eq(`V_S = ${p.n === 2 ? '2 · ' : ''}${fmt(A)} mm² · ${p.L} mm = ${fmt(V)} mm³`)}`, mitZeilen(stab(`A = ${fmt(A)} mm²`, `L = ${p.L} mm`), [`V_S = ${p.n === 2 ? '2 · ' : ''}${fmt(A)} mm² · ${p.L} mm`, `V_S = ${fmt(V)} mm³`], R1)],
      [`Kontrolle mit dem Schenkel z = a · √2: ${eq(`z² : 2 = 2 · ${p.a}² : 2 = ${fmt(A)} mm²`)}. Gleiches Resultat. Wer ${fmt(A / 2)} mm² hat, hat a für den Schenkel gehalten.`, strich(b, [283, 175, 283 - p.a * Math.SQRT2 * Math.min(9, 95 / (p.a * Math.SQRT2)), 175])],
    ]);
  },
  fg15: (p) => {
    const T = Math.tan((p.al * Math.PI) / 360), D = p.a * p.a * T, r = p.a * p.s, A = D + r, V = A * p.L;
    const b: Bild = () => B.nahtQuer({ art: 'V', t: p.a, s: p.s, alpha: p.al, lab: { t: `${p.a}`, s: fmt(p.s), alpha: `${p.al}°` } });
    const x = p.a * T, v = (...g: number[]) => vTeile(`x = ${fmt(x, 2)}`, `t = ${p.a}`, `b = ${fmt(p.s)}`, g);
    return E([
      [gegGes(`${l(`t = ${p.a} mm`)}; ${l(`b = ${fmt(p.s)} mm`)}; α = ${p.al}°; ${l(`L = ${p.L} mm`)}`, 'A in mm² und V_S in mm³'), b],
      ['Diese Form hat keine eigene Formel. Zerleg sie in Teile, die du kennst: zwei gleiche Dreiecke und in der Mitte ein Rechteck.', v()],
      [`Jede Flanke nimmt nur den halben Winkel: ${eq(`α : 2 = ${fmt(p.al / 2)}°`)}. Die Breite oben ist ${eq(`x = t · tan ${fmt(p.al / 2)}° = ${p.a} mm · ${tan2(p.al)} = ${fmt(x, 2)} mm`)}`, hebe(b, `${p.al}°`)],
      [`Beide Dreiecke zusammen geben ein Rechteck x mal t: ${eq(`t² · tan ${fmt(p.al / 2)}° = (${p.a} mm)² · ${tan2(p.al)} = ${fmt(D, 2)} mm²`)}`, v(0)],
      [`Das Rechteck kommt vom Spalt: ${eq(`t · b = ${p.a} mm · ${fmt(p.s)} mm = ${fmt(r, 2)} mm²`)}`, v(1)],
      [`a) Zusammenzählen: ${eq(`A = ${fmt(D, 2)} mm² + ${fmt(r, 2)} mm² = ${fmt(A, 2)} mm²`)}`, mitZeilen(v(0, 1), [`A = ${fmt(D, 2)} + ${fmt(r, 2)}`, `A = ${fmt(A, 2)} mm²`], R1)],
      [`b) Mal Länge: ${eq(`V_S = ${fmt(A, 4)} mm² · ${p.L} mm ≈ ${fmt(V)} mm³`)}. Rechne mit dem ungerundeten A weiter, sonst weicht das Volumen ab.`, mitZeilen(b, [`V_S = A · L ≈ ${fmt(V)} mm³`], R1)],
      [`Kontrolle: Die Naht ist oben ${fmt(2 * x + p.s, 1)} mm und unten ${fmt(p.s)} mm breit. Im Mittel sind das ${fmt(x + p.s, 2)} mm. Mal ${p.a} mm gibt etwa ${fmt((x + p.s) * p.a)} mm². Passt.`, strich(b, [300 - vb(p) / 2, 80, 300 + vb(p) / 2, 80])],
    ]);
  },
  fg16: (p) => {
    const L = R.lE(p.l), VE = R.vE(p.d, p.l), z = p.VS / Math.round(VE), Z = R.aufrunden(p.VS / VE), b: Bild = () => B.elektrode({ d: fmt(p.d), l: `${p.l}` });
    return E([
      [gegGes(`V_S = ${fmt(p.VS)} mm³; ${l(`d = ${fmt(p.d)} mm`)}; ${l(`ℓ = ${p.l} mm`)}`, 'ℓ<sub>E</sub> in mm, V_E in mm³ und Anzahl Z'), b],
      ['Frag dich: Wie oft steckt eine Elektrode in der Naht? Dafür brauchst du zuerst, was eine einzige Elektrode wirklich liefert.', b],
      [`a) Das Ende steckt in der Zange. Diese 30 mm kannst du nicht verschweissen. ${eq(`ℓ<sub>E</sub> = ${p.l} mm − 30 mm = ${L} mm`)}`, hebe(b, '30', 'ℓ_E')],
      ['b) Zum Schweissgut zählt der Kerndraht. Er ist ein Zylinder: Kreisfläche mal nutzbare Länge.', zylinder(`d = ${fmt(p.d)}`, `ℓ_E = ${L} mm`)],
      [`${eq(`V_E = π · (${fmt(p.d)} mm)² : 4 · ${L} mm = ${fmt(VE)} mm³`)}`, mitZeilen(zylinder(`d = ${fmt(p.d)}`, `ℓ_E = ${L} mm`), [`V_E = ${fmt(VE)} mm³`], R1)],
      [`c) Teile das Nahtvolumen durch das Volumen einer Elektrode: ${eq(`Z = ${fmt(p.VS)} mm³ : ${fmt(VE)} mm³ = ${fmt(z, 2)}`)}`, mitZeilen(b, [`Z = ${fmt(p.VS)} : ${fmt(VE)} = ${fmt(z, 2)}`])],
      [`Es gibt nur ganze Elektroden. Also immer aufrunden: <b>${Z} Stück</b>.`, mitZeilen(b, [`Z = ${fmt(z, 2)} → ${Z} Elektroden`], R1)],
      [`Kontrolle: ${Z - 1} Stück geben ${fmt((Z - 1) * Math.round(VE))} mm³, das ist zu wenig. ${Z} Stück geben ${fmt(Z * Math.round(VE))} mm³. Das reicht für ${fmt(p.VS)} mm³.`, mitZeilen(b, [`${Z} Stück: ${fmt(Z * Math.round(VE))} mm³ genügen`])],
    ]);
  },
  fg17: (p) => {
    const z = R.VNAHT.find((q) => q.a === p.a)!, art = z.lagen.map((g) => g.art as string), LL = fmt(p.L, 2);
    const erste = z.lagen[0], z1 = p.L * erste.zs, Z1 = R.aufrunden(z1);
    return E([
      [gegGes(`${l(`t = ${p.a} mm`)}; ${l(`L = ${LL} m`)}; z_s je Lagenart aus der Tabelle`, 'Anzahl Elektroden für jede Lagenart'), lagen(art)],
      ['Eine dicke Naht füllt man in Lagen: unten die Wurzel, oben die Decklage. Jede Lagenart hat eigene Elektroden. Darum rechnest du sie einzeln.', lagen(art, 'W')],
      ['z_s sagt: So viele Elektroden brauchst du für 1 m Naht. Es gilt für alle Lagen dieser Art zusammen. Also nur noch mal Länge in Metern.', mitZeilen(lagen(art), ['Stück/m · m = Stück'])],
      ...z.lagen.map((g): [string, Bild] => { const q = p.L * g.zs, Z = R.aufrunden(q); return [`${LN[g.art]}: ${eq(`Z = ${LL} m · ${fmt(g.zs)} Stück/m = ${fmt(q, 2)}`)}. ${Number.isInteger(+q.toFixed(9)) ? 'Das ist schon ganz' : 'Aufrunden'}: <b>${Z} Stück</b> ${g.d}.`, mitZeilen(lagen(art, g.art), [`Z = ${LL} · ${fmt(g.zs)} = ${fmt(q, 2)} → ${Z} Stück`], R1)]; }),
      [`Kontrolle bei der Wurzel: ${Z1} Elektroden reichen für ${eq(`${Z1} : ${fmt(erste.zs)} = ${fmt(Z1 / erste.zs, 2)} m`)}. Du brauchst ${LL} m. Es genügt also.`, mitZeilen(lagen(art, 'W'), [`${Z1} Stück reichen für ${fmt(Z1 / erste.zs, 2)} m`])],
    ]);
  },
  fg18: (p) => {
    const A = p.s * p.t, V = A * p.L, m = R.masse(V, RHO), b: Bild = () => B.nahtQuer({ art: 'I', t: p.t, s: p.s, lab: { t: `${p.t}`, s: fmt(p.s) } });
    return E([
      [gegGes(`${l(`b = ${fmt(p.s)} mm`)}; ${l(`t = ${p.t} mm`)}; ${l(`L = ${p.L} mm`)}; ρ = 7,85 g/cm³`, 'V_S in mm³ und m in g'), b],
      ['Bei der I-Naht sind die Blechkanten gerade. Das Schweissgut füllt nur den Spalt. Der Querschnitt ist darum ein Rechteck.', hebe(b, String(p.t), fmt(p.s))],
      [`Rechteck: ${eq(`A = ${fmt(p.s)} mm · ${p.t} mm = ${fmt(A)} mm²`)}`, mitZeilen(b, [`A = b · t = ${fmt(A)} mm²`])],
      [`a) Mal Länge: ${eq(`V_S = ${fmt(A)} mm² · ${p.L} mm = ${fmt(V)} mm³`)}`, mitZeilen(b, [`V_S = ${fmt(A)} · ${p.L} = ${fmt(V)} mm³`], R1)],
      [`Die Dichte steht in g pro cm³. Also zuerst umrechnen. 1 cm³ sind 1000 mm³: ${eq(`${fmt(V)} mm³ : 1000 = ${fmt(V / 1000, 3)} cm³`)}`, mitZeilen(b, [`V_S = ${fmt(V / 1000, 3)} cm³`])],
      [`b) ${eq(`m = V · ρ = ${fmt(V / 1000, 3)} cm³ · 7,85 g/cm³ = ${fmt(m)} g`)}`, mitZeilen(b, [`m = ${fmt(V / 1000, 3)} · 7,85 = ${fmt(m)} g`], R1)],
      [`Kontrolle: 1 cm³ Stahl wiegt knapp 8 g. ${fmt(V / 1000, 3)} cm³ wiegen also knapp ${fmt((V / 1000) * 8)} g. Das passt zu ${fmt(m)} g.`, b],
    ]);
  },
  fg19: (p) => {
    const L = Math.PI * (p.D + p.d), LM = fmt(L / 1000, 4), z = R.KEHL.find((q) => q.a === p.a)!, m = (L / 1000) * z.mGes, b: Bild = () => B.kreisring({ D: `${p.D}`, d: `${p.d}`, a: `${p.a}` });
    return E([
      [gegGes(`${l(`D = ${p.D} mm`)}; ${l(`d = ${p.d} mm`)}; ${l(`a = ${p.a} mm`)}; ${z.mGes} g/m; ${z.lagen.map((g) => `z_s = ${fmt(g.zs)} Stück/m`).join(' und ')}`, 'L in mm, m in g und Elektroden Z'), b],
      ['Fahr die Naht mit dem Finger nach. Sie läuft einmal aussen um den Ring und einmal innen im Loch. Zwei Kreise, zwei Umfänge.', kreise(b, 129, 66)],
      [`Aussen: ${eq(`π · ${p.D} mm = ${fmt(Math.PI * p.D, 1)} mm`)}<br>Innen: ${eq(`π · ${p.d} mm = ${fmt(Math.PI * p.d, 1)} mm`)}`, kreise(b, 129)],
      [`a) Zusammen: ${eq(`L = π · (${p.D} mm + ${p.d} mm) = ${fmt(L)} mm`)}. In Metern sind das ${LM} m.`, mitZeilen(kreise(b, 129, 66), [`L = ${fmt(L)} mm = ${LM} m`], R1)],
      [`b) Die Tabelle gibt Gramm pro Meter. Also mal Länge in Metern: ${eq(`m = ${LM} m · ${z.mGes} g/m = ${fmt(m)} g`)}`, mitZeilen(b, [`m = ${LM} · ${z.mGes} = ${fmt(m)} g`], R1)],
      ...z.lagen.map((g, i): [string, Bild] => { const q = (Math.round(L * 10) / 10000) * g.zs, Z = R.aufrunden((L / 1000) * g.zs); return [`c) ${z.lagen.length > 1 ? `${LN[g.art]}${g.n > 1 ? 'n' : ''}, ` : ''}Elektrode ${g.d}: ${eq(`Z = ${LM} m · ${fmt(g.zs)} Stück/m = ${fmt(q, 2)}`)}. Aufrunden: <b>${Z} Stück</b>.`, mitZeilen(b, [`Z${i + 1} = ${LM} · ${fmt(g.zs)} = ${fmt(q, 2)}`, `Z${i + 1} = ${Z} Stück`], R1)]; }),
      [`Kontrolle: Der mittlere Durchmesser ist ${fmt((p.D + p.d) / 2)} mm. Zwei solche Kreise geben etwa 2 · 3 · ${fmt((p.D + p.d) / 2)} mm = ${fmt(3 * (p.D + p.d))} mm. L muss etwas grösser sein. Passt.`, dazu(b, (s) => s.append(el('circle', { cx: 320, cy: 165, r: 96, fill: 'none', stroke: GOLD, 'stroke-width': 3, 'stroke-dasharray': '8 6' })))],
    ]);
  },
  fg20: (p) => {
    const Lg = 300 + p.n * 40 + (p.n - 1) * 140, b: Bild = () => B.gitter(), n = p.n, LL = n * 0.2;
    return E([
      [gegGes(`Länge ${l(`${fmt(Lg / 1000, 2)} m`)}; Rand ${l('150 mm')}; Stab ${l('40 mm')}; Lücke ${l('140 mm')}; Profil 60 × 40; 140 g/m`, 'Anzahl Stäbe n, Nahtlänge L in m und Masse m in kg'), b],
      ['Such, was sich wiederholt: ein Stab und eine Lücke. Zusammen sind das 40 mm + 140 mm = 180 mm. Links und rechts bleibt der Rand.', feld(b, [120, 66, 140, 98])],
      [`Nimm zuerst die zwei Ränder weg: ${eq(`${fmt(Lg)} mm − 2 · 150 mm = ${fmt(Lg - 300)} mm`)}`, hebe(b, '150')],
      [`Am Schluss steht ein Stab ohne Lücke. Denk dir eine Lücke dazu, dann geht die Teilung auf: ${eq(`${fmt(Lg - 300)} mm + 140 mm = ${fmt(Lg - 160)} mm`)}`, hebe(b, '140')],
      [`a) ${eq(`n = ${fmt(Lg - 160)} mm : 180 mm = ${n}`)}. Es sind <b>${n} Stäbe</b>.`, mitZeilen(b, [`n = ${fmt(Lg - 160)} : 180 = ${n} Stäbe`], R1)],
      [`b) Jeder Stab ist ringsum geschweisst, also einmal der Umfang: ${eq('2 · (60 mm + 40 mm) = 200 mm')}. ${eq(`L = ${n} · 0,2 m = ${fmt(LL, 2)} m`)}`, mitZeilen(ring(b, 140, 115, 34, 46), [`L = ${n} · 0,2 m = ${fmt(LL, 2)} m`], R1)],
      [`c) ${eq(`m = ${fmt(LL, 2)} m · 140 g/m = ${fmt(LL * 140)} g`)}. Durch 1000: <b>${fmt(LL * 0.14, 2)} kg</b>.`, mitZeilen(b, [`m = ${fmt(LL, 2)} m · 0,14 kg/m`, `m = ${fmt(LL * 0.14, 2)} kg`], R1)],
      [`Kontrolle: ${n} Stäbe und ${n - 1} Lücken: ${fmt(n * 40)} mm + ${fmt((n - 1) * 140)} mm + 300 mm = ${fmt(Lg)} mm. Das ist die ganze Länge.`, hebe(b, '150', '40', '140')],
    ]);
  },
  fg21: (p) => {
    const T = Math.tan((p.al * Math.PI) / 360), D = p.t * p.t * T, r = 2 * p.t, AV = D + r, AX = D / 2 + r, h = p.t / 2;
    const lab = { t: `${p.t}`, s: '2', alpha: `${p.al}°` }, X: Bild = () => B.nahtQuer({ art: 'X', t: p.t, s: p.s, alpha: p.al, lab }), V: Bild = () => B.nahtQuer({ art: 'V', t: p.t, s: p.s, alpha: p.al, lab });
    const e = (100 * (AV - AX)) / AV;
    return E([
      [gegGes(`${l(`t = ${p.t} mm`)}; ${l('b = 2 mm')}; α = ${p.al}°; Hälfte ${l(`${fmt(h)} mm`)}`, 'A_V und A_X in mm², Ersparnis in %'), X],
      [`a) V-Naht: zwei Flankendreiecke und der Spalt. ${eq(`${p.t}² · ${fmt(T, 6)} = ${fmt(D, 2)} mm²`)} und ${eq(`${p.t} · 2 = ${r} mm²`)}`, V],
      [`${eq(`A_V = ${fmt(D, 2)} mm² + ${r} mm² = ${fmt(AV, 2)} mm²`)}`, mitZeilen(V, [`A_V = ${fmt(AV, 2)} mm²`], R1)],
      [`b) Bei der X-Naht ist jedes V nur halb so hoch. Dann ist es oben auch nur halb so breit. Halbe Höhe mal halbe Breite: ein Viertel der Fläche.`, strich(X, [150, 80 + 0.5 * p.t * xk(p), 450, 80 + 0.5 * p.t * xk(p)])],
      [`Es gibt zwei solche Hälften. Zwei Viertel sind die halbe Flankenfläche: ${eq(`2 · ${fmt(h)}² · ${fmt(T, 6)} = ${fmt(D / 2, 2)} mm²`)}. Der Spalt geht durch die ganze Dicke und bleibt ${r} mm².`, X],
      [`${eq(`A_X = ${fmt(D / 2, 2)} mm² + ${r} mm² = ${fmt(AX, 2)} mm²`)}`, mitZeilen(X, [`A_X = ${fmt(AX, 2)} mm²`], R1)],
      [`c) Vergleich mit der V-Naht: ${eq(`(${fmt(AV, 2)} − ${fmt(AX, 2)}) : ${fmt(AV, 2)} · 100 % = ${fmt(e, 1)} %`)}`, mitZeilen(X, [`gespart: ${fmt(AV - AX, 2)} mm² = ${fmt(e, 1)} %`], R1)],
      ['Kontrolle: Ohne Spalt wären es genau 50 %. Mit Spalt muss es weniger sein, denn der Spalt wird nicht kleiner. Das stimmt.', V],
    ]);
  },
  fg22: (p) => {
    const text = AUFGABEN.find((x) => x.id === 'fg22')!.text(p), z = text.split('<br>').slice(1, 5).map((x) => x.replace(/^Zeile (\d): /, '$1:  '));
    const b: Bild = () => B.nahtQuer({ art: 'V', t: p.a, s: p.s, alpha: p.al, lab: { t: `${p.a}`, s: '2', alpha: '60°' } }), A = R.aV(p.a, 60, 2), VE = R.vE(4, 450), V = A * p.L, q = V / VE;
    const F: Record<number, { x: [string, Bild]; recht: string; nah: string }> = {
      2: { x: ['In Zeile 1 steht α/2. Lena hat in Zeile 2 aber tan 60° eingesetzt. Das ist der ganze Öffnungswinkel. Jede Flanke hat nur die Hälfte.', hebe(b, '60°')], recht: `Richtig: ${eq(`A = ${p.a}² · tan 30° + ${p.a} · 2 = ${fmt(A)} mm²`)}. Lenas Fläche ist viel zu gross.`, nah: 'Zeile 3 ist richtig: 450 mm − 30 mm = 420 mm. Zeile 4 rechnet mit dem falschen Volumen, rundet aber richtig auf.' },
      3: { x: ['Lena rechnet mit 450 mm. So lang ist die ganze Elektrode. Ein Stummel von 30 mm bleibt aber in der Zange.', hebe(() => B.elektrode({ d: '4', l: '450' }), '30', 'ℓ_E')], recht: `Richtig: ${eq('ℓ<sub>E</sub> = 450 mm − 30 mm = 420 mm')} und ${eq(`V_E = π · 4² : 4 · 420 = ${fmt(VE)} mm³`)}`, nah: 'Zeile 2 ist richtig: 30° ist die Hälfte von 60°. Zeile 4 rechnet mit dem falschen V_E weiter, rundet aber richtig auf.' },
      4: { x: [`Lena hat ${fmt(q, 2)} auf ${Math.floor(q)} abgerundet. Dann fehlt am Schluss Schweissgut. Die Naht wird nicht fertig.`, zettel(z, 3)], recht: `Richtig: ${eq(`${fmt(q, 2)} → ${Math.ceil(q)} Elektroden`)}. ${Math.floor(q)} Stück geben nur ${fmt(Math.floor(q) * Math.round(VE))} mm³ statt ${fmt(V)} mm³.`, nah: 'Zeile 2 ist richtig: 30° ist die Hälfte von 60°. Zeile 3 ist richtig: 450 mm − 30 mm = 420 mm.' },
    };
    const f = F[p.fz];
    return E([
      ['Such den ersten Fehler. Prüf jede Zeile für sich: Stimmt der Winkel? Stimmt die Länge? Stimmt die Rundung?', zettel(z)],
      ['Zeile 1 ist die Formel für die V-Naht: zwei Dreiecke und das Rechteck vom Spalt. Sie stimmt.', vTeile('x', 't', 'b', [0, 1])],
      f.x,
      [`Der Fehler steckt in <b>${richtig('fg22', p)}</b>.`, zettel(z, p.fz - 1, [0, 1, 2].filter((i) => i < p.fz - 1))],
      [f.recht, p.fz === 2 ? hebe(b, '60°') : p.fz === 3 ? hebe(() => B.elektrode({ d: '4', l: '450' }), 'ℓ_E') : zettel(z, 3)],
      [f.nah, zettel(z, p.fz - 1, [0, 1, 2, 3].filter((i) => i !== p.fz - 1 && (p.fz === 4 || i !== 3)))],
    ]);
  },
  fg23: (p) => {
    const A = p.a * p.a, m = A * 8, g = R.KEHL.find((q) => q.a === p.a)!.mGes, b: Bild = () => B.nahtQuer({ art: 'kehl', a: p.a, lab: { a: `a${p.a}` } });
    return E([
      [gegGes(`${l(`a = ${p.a} mm`)}; ${l('L = 1 m')}; ρ rund 8 g/cm³; Tabelle ${g} g/m`, 'm in g im Kopf und der Grund für den Unterschied'), b],
      [`Zuerst die Fläche. Bei 90° ist sie einfach a mal a: ${eq(`${p.a} · ${p.a} = ${A} mm²`)}`, hebe(b, `a${p.a}`)],
      [`Trick: 1 mm² auf 1000 mm Länge sind 1000 mm³, also 1 cm³. Darum gibt jeder mm² genau 1 cm³ pro Meter. Hier also ${A} cm³.`, stab(`${A} mm²`, '1 m = 1000 mm', true)],
      [`a) ${eq(`m ≈ ${A} cm³ · 8 g/cm³ = ${m} g`)}. Das ist etwa ${m >= 1000 ? 'ein gutes Kilogramm' : `${fmt(m / 1000, 1)} kg`}.`, mitZeilen(stab(`${A} mm²`, '1 m = 1000 mm'), [`m ≈ ${A} · 8 = ${m} g`], R1)],
      [`b) Die Tabelle nennt ${g} g, also ${g - m} g mehr. Gerechnet haben wir ein flaches Dreieck. Der Grund: <b>${richtig('fg23', p, 1)}</b>. Die Wölbung kommt dazu.`, gewoelbt(true)],
      ['An der Dichte liegt es nicht. Genau hat Stahl 7,85 g/cm³. Damit wäre der gerechnete Wert sogar noch etwas kleiner.', mitZeilen(gewoelbt(), [`${A} · 7,85 = ${fmt(A * 7.85)} g, Tabelle ${g} g`])],
    ]);
  },
};
/** Breite der V-Naht oben im Bild (gleiche Rechnung wie nahtQuer). */
function vb(p: { a: number; al: number; s: number }) { const w = p.s + 2 * p.a * Math.tan((p.al * Math.PI) / 360); return w * Math.min(16, 300 / w, 150 / p.a); }
/** Massstab der X-Naht im Bild (gleiche Rechnung wie nahtQuer). */
function xk(p: { t: number; al: number }) { const w = 2 + p.t * Math.tan((p.al * Math.PI) / 360); return Math.min(16, 300 / w, 150 / p.t); }
