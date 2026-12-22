// Bild-Erklärungen g22 bis g34 (Aufgaben in aufgaben-tb.ts), Schritt für Schritt wie an der Prüfung.
import type { SchrittMap } from '../../../core/erklaerung';
import { dazu, gegGes, hebe, type Bild } from '../../../core/schritte';
import { C, el, line, ref, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { EF, gross, nz, rz, zeileT, zeileV } from './erklaerung-hilfe';
import { RHO_CU, RHO_TB } from './stoffwerte';

const mitte = { 'text-anchor': 'middle' };
const fett = { 'font-weight': 600 };
const vier = (x: number) => x.toFixed(4).replace('.', ',');
const RHO: [string, number][] = [['Silber', 0.015], ['Kupfer', RHO_TB.Cu], ['Gold', 0.022], ['Aluminium', RHO_TB.Al]];
const ALPHA: [string, number][] = [['Gold', 0.0037], ['Kupfer', 0.0039], ['Aluminium', 0.004], ['Wolfram', 0.0044]];

/** Stromkreis mit Werten an Quelle, Leitung und Widerstand. */
const kreisWerte = (R: string, U: string, I: string): Bild => dazu(() => B.kreis({ last: R, titel: 'Stromkreis mit Widerstand' }), (s) => {
  txt(s, 192, 137, U, { fill: C.L, ...fett, 'font-size': 20 });
  line(s, 250, 44, 370, 44, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
  txt(s, 310, 32, I, { ...mitte, fill: C.M, ...fett, 'font-size': 20 });
});

/** Punkt auf einer Geraden im U-I-Schaubild mit Hilfslinien. */
const punktUI = (b: Bild, u: number, i: number): Bild => dazu(b, (s) => {
  const x = 70 + (u / 100) * 430, y = 290 - (i / 4) * 230;
  line(s, x, 290, x, y, { stroke: C.L, 'stroke-width': 2.4, 'stroke-dasharray': '7 4' });
  line(s, 70, y, x, y, { stroke: C.M, 'stroke-width': 2.4, 'stroke-dasharray': '7 4' });
  s.append(el('circle', { cx: x, cy: y, r: 6, fill: C.V }));
});

export const TB_TEIL: SchrittMap = {
  g22: () => {
    const q: Bild = () => B.zweiQuerschnitte({ r: 60, name: 'Leiter A' }, { r: 30, name: 'Leiter B' }, { punkte: 24 });
    const mit = (a: string, b: string): Bild => () => B.zweiQuerschnitte({ r: 60, name: 'Leiter A', unter: a }, { r: 30, name: 'Leiter B', unter: b }, { punkte: 24 });
    return EF([
      ['Lies zuerst das Bild. Jeder Punkt ist gleich viel Ladung, die in einer Sekunde durchfliesst. In A und B hat es gleich viele Punkte: Der Strom ist gleich.', q],
      ['a) Die Einheit verrät die Antwort. 1 A = 1 As pro Sekunde. Also ist I die <b>Ladung, die pro Sekunde durch den Leiterquerschnitt fliesst</b>.', nz(q, 'I = Q : t', '1 A = 1 As pro Sekunde')],
      ['a) Die gesamte Ladung im Stromkreis wäre nur Q. Ohne die Zeit weisst du nicht, wie stark es fliesst. Und im Verbraucher verschwindet keine Ladung.', hebe(nz(q, 'Q allein: Menge', 'Q : t = Strom'), 'Q : t = Strom')],
      ['b) Schau jetzt, wie eng die Punkte liegen. In B drängt sich derselbe Strom durch eine kleine Fläche. Dafür gibt es die Stromdichte J.', mit('viel Platz', 'wenig Platz')],
      ['b) J ist die <b>Stromstärke je mm² Leiterquerschnitt</b>. Die Einheit A/mm² sagt es: Strom geteilt durch Fläche.', nz(q, 'J = I : A', 'Einheit: A/mm²')],
      ['Warum nicht «je mm Durchmesser»? B hat den halben Durchmesser, aber nur einen Viertel der Fläche. Darum ist J in B viermal so gross und B wird wärmer.', mit('Fläche 4 : 1', 'J 4-mal so gross')],
    ]);
  },

  g23: (p) => {
    const b: Bild = () => B.stromarten(p.ac);
    const ac = p.ac ? 0 : 1, xa = 50 + ac * 310, xd = 50 + (1 - ac) * 310;
    const nr = ac + 1, nd = 2 - ac;
    const hin = (s: SVGSVGElement) => { txt(s, xa + 50, 118, 'hin', { ...mitte, ...fett, 'font-size': 19, fill: C.V }); };
    const zur = (s: SVGSVGElement) => { txt(s, xa + 150, 170, 'zurück', { ...mitte, ...fett, 'font-size': 19, fill: C.V }); };
    const gleich = (s: SVGSVGElement) => { txt(s, xd + 100, 76, 'immer gleich', { ...mitte, ...fett, 'font-size': 19, fill: C.V }); };
    return EF([
      ['Lies zuerst die Achsen. Waagrecht läuft die Zeit t. Senkrecht steht der Strom I. Über der Achse ist er positiv, darunter negativ.', hebe(b, 'I', 't')],
      [`a) Bild ${nd}: Die Linie ist waagrecht. Der Strom hat immer den gleichen Wert und die gleiche Richtung. Das ist <b>Gleichstrom</b> (DC).`, dazu(b, gleich)],
      [`a) Bild ${nr}: Die Kurve geht auf und ab, auch unter die Achse. Das ist <b>Wechselstrom</b> (AC). Drehstrom wäre es nur mit drei versetzten Kurven.`, dazu(dazu(b, gleich), hin)],
      ['b) Über der Achse fliesst der Strom hin. Unter der Achse ist er negativ, also fliesst er zurück.', dazu(dazu(b, hin), zur)],
      ['b) Darum gilt bei Wechselstrom: Die Elektronen <b>wechseln ständig die Richtung</b>. Immer in die gleiche Richtung fliessen sie nur bei Gleichstrom.', dazu(dazu(dazu(b, hin), zur), gleich)],
    ]);
  },

  g24: (p) => {
    const R = `R = ${fmt(p.R)} Ω`, U = `U = ${p.U} V`, i1 = fmt(p.U / p.R), h = fmt(p.R / 2), i2 = fmt((2 * p.U) / p.R);
    return EF([
      [gegGes(`${R}, ${U}`, 'a) I, b) I mit halbem Widerstand'), kreisWerte(R, U, 'I = ?')],
      ['Die Spannung U treibt den Strom an. Der Widerstand R bremst ihn. Darum steht U oben und R unten.', hebe(kreisWerte(R, U, 'I = ?'), U, R)],
      [`a) Einsetzen: I = U : R = ${p.U} V : ${fmt(p.R)} Ω = ${i1} A`, rz(kreisWerte(R, U, `I = ${i1} A`), 'I = U : R', `I = ${p.U} V : ${fmt(p.R)} Ω = ${i1} A`)],
      [`b) Jetzt kommt ein halb so grosser Widerstand hinein: ${fmt(p.R)} Ω : 2 = ${h} Ω. Die Spannung bleibt gleich.`, hebe(kreisWerte(`R = ${h} Ω`, U, 'I = ?'), `R = ${h} Ω`)],
      ['b) Überlege vor dem Rechnen: Halb so viel Bremse, also fliesst mehr. Der Strom muss doppelt so gross werden.', kreisWerte(`R = ${h} Ω`, U, 'I wird grösser')],
      [`b) Einsetzen: I = ${p.U} V : ${h} Ω = ${i2} A`, rz(kreisWerte(`R = ${h} Ω`, U, `I = ${i2} A`), `I = ${p.U} V : ${h} Ω = ${i2} A`)],
      [`Kontrolle: Zurück auf die Spannung. ${h} Ω · ${i2} A = ${p.U} V. Passt.`, nz(kreisWerte(`R = ${h} Ω`, U, `I = ${i2} A`), 'U = R · I', `${h} Ω · ${i2} A = ${p.U} V`)],
    ]);
  },

  g25: (p) => {
    const b: Bild = () => B.uiSchaubild(p.a, p.b);
    const P = (R: number) => { const u = Math.min(100, 4 * R); return [u, u / R]; };
    const [u1, i1] = P(p.a), [u2, i2] = P(p.b), i60 = 60 / p.b;
    return EF([
      [gegGes('Schaubild mit zwei Geraden, für c) U = 60 V', 'a) R_1, b) R_2, c) Strom I_2 durch R_2'), b],
      ['Ein Punkt auf der Geraden gibt dir immer zwei Werte: unten die Spannung U, links den Strom I. Nimm einen Punkt weit oben. Dort liest du am genauesten ab.', hebe(b, 'U in V', 'I in A')],
      [`a) Gerade R_1: Der Punkt am Ende liegt bei U = ${fmt(u1)} V und I = ${fmt(i1)} A.`, hebe(punktUI(b, u1, i1), 'R_1')],
      [`a) R_1 = U : I = ${fmt(u1)} V : ${fmt(i1)} A = ${fmt(p.a)} Ω`, rz(punktUI(b, u1, i1), `R_1 = ${fmt(u1)} V : ${fmt(i1)} A = ${fmt(p.a)} Ω`)],
      [`b) Gerade R_2: Der Punkt liegt bei U = ${fmt(u2)} V und I = ${fmt(i2)} A. R_2 = ${fmt(u2)} V : ${fmt(i2)} A = ${fmt(p.b)} Ω`, rz(punktUI(b, u2, i2), `R_2 = ${fmt(u2)} V : ${fmt(i2)} A = ${fmt(p.b)} Ω`)],
      [`c) Jetzt kennst du R_2 und U. Rechne den Strom: I_2 = U : R_2 = 60 V : ${fmt(p.b)} Ω = ${fmt(i60)} A`, rz(punktUI(b, 60, i60), 'I_2 = U : R_2', `I_2 = 60 V : ${fmt(p.b)} Ω = ${fmt(i60)} A`)],
      [`Kontrolle am Bild: Bei 60 V triffst du auf der Geraden R_2 etwa ${fmt(i60)} A. Und die steile Gerade R_1 lässt mehr Strom durch, also ist R_1 kleiner. Beides passt.`, hebe(punktUI(b, 60, i60), 'R_1', 'R_2')],
    ]);
  },

  g26: (p) => {
    const lk = `l = ${p.L} km`, lm = `l = ${fmt(p.L * 1000)} m`, g = fmt(1 / 0.028), R = fmt((28 * p.L) / p.A);
    const d = (l: string, h?: 'l' | 'A'): Bild => gross(() => B.draht({ mat: 'Al', l, d: `A = ${p.A} mm²`, hervor: h }));
    return EF([
      [gegGes(`${lk}, A = ${p.A} mm², ρ = 0,028 Ω · mm²/m`, 'a) γ, b) R'), d(lk)],
      ['a) ρ sagt, wie stark der Werkstoff den Strom bremst. γ sagt, wie gut er leitet. Das ist genau das Gegenteil, also der Kehrwert.', hebe(d(lk), /ρ =/)],
      [`a) Einsetzen: γ = 1 : ρ = 1 : 0,028 Ω · mm²/m = ${g} m/(Ω · mm²)`, rz(d(lk), 'γ = 1 : ρ', `γ = 1 : 0,028 = ${g} m/(Ω · mm²)`)],
      [`b) Einheiten: ρ ist pro Meter angegeben. Darum rechnest du die Länge zuerst in m um. l = ${p.L} km · 1000 = ${fmt(p.L * 1000)} m`, hebe(d(lm, 'l'), lm)],
      ['b) Je länger die Leitung, desto grösser R: l steht oben. Je dicker, desto kleiner R: A steht unten.', d(lm, 'A')],
      [`b) Einsetzen: R = ρ · l : A = 0,028 Ω · mm²/m · ${fmt(p.L * 1000)} m : ${p.A} mm² = ${R} Ω`, rz(d(lm), `R = 0,028 Ω · mm²/m · ${fmt(p.L * 1000)} m : ${p.A} mm²`, `R = ${R} Ω`)],
      [`Kontrolle mit γ: 1 Ω haben ${g} m bei 1 mm². Bei ${p.A} mm² sind es ${p.A}-mal so viele Meter, also rund ${fmt(p.A / 0.028, 0)} m. Und ${fmt(p.L * 1000)} m : ${fmt(p.A / 0.028, 0)} m ≈ ${R}. Passt.`, nz(d(lm), 'R = l : (γ · A)', `≈ ${R} Ω`)],
    ]);
  },

  g27: (p) => {
    const t: Bild = () => B.tabelle(['Werkstoff', 'ρ in Ω · mm²/m'], RHO.map(([n, r]) => [n, String(r).replace('.', ',')]));
    const d = (h: 'l' | 'A'): Bild => gross(() => B.draht({ mat: 'Cu', l: 'Länge l', d: h === 'A' ? 'A' : 'd', hervor: h }));
    const r = p.best ? 'Silber' : 'Aluminium', w = p.best ? 0 : 3;
    const nahe = p.best ? 'Kupfer hat mit 0,0179 schon etwas mehr.' : 'Gold hat mit 0,022 weniger, es liegt nur auf Platz zwei.';
    return EF([
      ['a) Denk dir den Strom als Gedränge im Draht. Ein langer Draht ist ein langer Weg. Doppelte Länge gibt doppelten Widerstand.', d('l')],
      ['a) Ein dicker Draht hat mehr Platz. Doppelter Querschnitt gibt halben Widerstand.', d('A')],
      ['a) Auch der Werkstoff zählt. Er steckt im Wert ρ. Zusammen: <b>Länge, Querschnitt und Werkstoff</b>.', nz(t, 'R = ρ · l : A')],
      ['a) Spannung und Stromstärke kommen in der Formel nicht vor. Mehr Spannung gibt mehr Strom. Der Draht selbst bleibt gleich.', nz(d('A'), 'R = ρ · l : A', 'kein U, kein I')],
      [`b) Alle Drähte sind gleich lang und gleich dick. Also entscheidet nur ρ. Gesucht ist der ${p.best ? 'kleinste' : 'grösste'} Wert in der Spalte.`, hebe(t, 'ρ in Ω · mm²/m')],
      [`b) Das ist <b>${r}</b> mit ρ = ${String(RHO[w][1]).replace('.', ',')} Ω · mm²/m. ${nahe}`, zeileT(t, w)],
    ]);
  },

  g28: (p) => {
    const I = p.i / 1000, A = I / p.j, d = Math.sqrt((4 * A) / Math.PI), a4 = fmt(A, 4), d3 = fmt(d, 3), I3 = `${fmt(I, 3)} A`;
    const b = (dt: string, i: string, zA?: string): Bild => gross(() => B.draht({ mat: 'Cu', l: 'Spulendraht, abgewickelt', d: dt, I: i, zeigeA: zA }));
    return EF([
      [gegGes(`I = ${p.i} mA, J = ${fmt(p.j)} A/mm² (höchstens)`, 'a) A, b) d'), b('d = ?', `I = ${p.i} mA`)],
      [`J heisst: So viel Strom darf durch jeden mm² fliessen, hier ${fmt(p.j)} A. Du kennst Strom und Grenze. Also findest du die Fläche, die es braucht.`, hebe(b('d = ?', `I = ${p.i} mA`, 'A = ?'), 'A = ?')],
      [`Einheiten: J steht in A/mm². Darum zuerst I in A: ${p.i} mA : 1000 = ${I3}`, hebe(b('d = ?', `I = ${I3}`, 'A = ?'), `I = ${I3}`)],
      [`a) J = I : A nach A umstellen: A = I : J = ${I3} : ${fmt(p.j)} A/mm² = ${a4} mm²`, rz(b('d = ?', `I = ${I3}`, `A = ${a4} mm²`), 'A = I : J', `A = ${I3} : ${fmt(p.j)} A/mm² = ${a4} mm²`)],
      ['b) Der Draht ist rund: A = π · d² : 4. Umstellen: Zuerst mal 4, dann durch π, zum Schluss die Wurzel. So kommst du auf d.', nz(b('d = ?', `I = ${I3}`, `A = ${a4} mm²`), 'd² = 4 · A : π', 'd = √(4 · A : π)')],
      [`b) Einsetzen: d = √(4 · ${a4} mm² : π) = ${d3} mm`, rz(b(`${d3} mm`, `I = ${I3}`, `A = ${a4} mm²`), `d = √(4 · ${a4} mm² : π)`, `d = ${d3} mm`)],
      [`Kontrolle: Rechne mit d zurück. A = π · (${d3} mm)² : 4 ≈ ${fmt(A, 3)} mm². Dann ist J = ${I3} : ${a4} mm² ≈ ${fmt(p.j)} A/mm². Passt. Spulendraht ist wirklich so dünn.`, nz(b(`${d3} mm`, `I = ${I3}`), `J = I : A ≈ ${fmt(p.j)} A/mm²`)],
    ]);
  },

  g29: (p) => {
    const R = (RHO_TB.Cu * p.L) / p.A, Ua = 2 * p.I * R, r3 = fmt(R, 3), ua = fmt(Ua), uv = fmt(p.U - Ua, 1), last = p.U === 24 ? 'Ventil' : 'Heizung';
    const b = (Uv = 'U_v = ?'): Bild => () => B.zuleitung({ U: `U = ${p.U} V`, I: `I = ${p.I} A`, Uv, last });
    const RL = (s: SVGSVGElement) => [80, 240].forEach((y) => s.append(el('rect', { x: 226, y: y - 21, width: 92, height: 42, rx: 5, fill: 'none', stroke: C.V, 'stroke-width': 3.4 })));
    const eins = (s: SVGSVGElement) => s.append(el('rect', { x: 226, y: 59, width: 92, height: 42, rx: 5, fill: 'none', stroke: C.V, 'stroke-width': 3.4 }));
    return EF([
      [gegGes(`A = ${fmt(p.A)} mm², l = ${p.L} m, U = ${p.U} V, I = ${p.I} A, ρ = ${RHO_CU} Ω · mm²/m`, 'a) R_Ltg, b) U_a, c) U_v'), b()],
      ['Die Leitung ist selbst ein kleiner Widerstand. Darum zeichnet man sie so: einmal R_Ltg für hin, einmal für zurück. Alles liegt in Reihe.', dazu(b(), RL)],
      ['a) Gefragt ist zuerst nur die Hinleitung. Darum die einfache Länge l nehmen, noch ohne Faktor 2.', dazu(b(), eins)],
      [`a) R_Ltg = ρ · l : A = ${RHO_CU} Ω · mm²/m · ${p.L} m : ${fmt(p.A)} mm² = ${r3} Ω`, rz(dazu(b(), eins), `R_Ltg = ${RHO_CU} Ω · mm²/m · ${p.L} m : ${fmt(p.A)} mm²`, `R_Ltg = ${r3} Ω`)],
      ['b) In der Reihe fliesst überall derselbe Strom I. Er verliert Spannung auf dem Hinweg und nochmals auf dem Rückweg. Daher der Faktor 2.', hebe(dazu(b(), RL), `I = ${p.I} A`)],
      [`b) U_a = 2 · I · R_Ltg = 2 · ${p.I} A · ${r3} Ω = ${ua} V`, rz(dazu(b(), RL), 'U_a = 2 · I · R_Ltg', `U_a = 2 · ${p.I} A · ${r3} Ω = ${ua} V`)],
      [`c) Was in der Leitung verloren geht, fehlt am Verbraucher: U_v = U − U_a = ${p.U} V − ${ua} V = ${uv} V`, rz(b(`${uv} V`), 'U_v = U − U_a', `U_v = ${p.U} V − ${ua} V = ${uv} V`)],
      [`Kontrolle: U_v muss etwas kleiner sein als U. Verlust: ${ua} V : ${p.U} V · 100 % = ${fmt((Ua / p.U) * 100, 1)} %. ${Ua / p.U > 0.05 ? 'Das ist viel. Ein dickerer Leiter wäre besser.' : 'Das ist wenig, also gut.'}`, hebe(b(`${uv} V`), `U = ${p.U} V`, `${uv} V`)],
    ]);
  },

  g30: (p) => {
    const D = p.t - 20, d = 0.0039 * p.R * D, r20 = `R_20 = ${p.R} Ω`, rt = fmt(p.R + d, 1);
    const b = (Rt = 'R_t = ?'): Bild => () => B.spuleWarm({ R20: r20, t: `${p.t} °C`, Rt });
    return EF([
      [gegGes(`${r20}, t = ${p.t} °C, α = 0,0039 1/K`, 'a) ΔR, b) R_t'), b()],
      ['Im warmen Kupfer schwingen die Atome stärker. Die Elektronen kommen schlechter durch. Darum muss R_t grösser werden als R_20.', hebe(b(), 'R_t = ?')],
      [`Zuerst die Erwärmung. Der Tabellenwert R_20 gilt bei 20 °C, also zählst du ab 20 °C: Δt = ${p.t} °C − 20 °C = ${D} K`, nz(hebe(b(), '20 °C', `${p.t} °C`), `Δt = ${p.t} °C − 20 °C = ${D} K`)],
      ['a) α sagt: Um diesen Teil wächst der Widerstand pro Kelvin. Mal den Startwert, mal die Anzahl Kelvin. Das gibt ΔR.', nz(hebe(b(), r20), 'ΔR = α · R_20 · Δt')],
      [`a) Einsetzen: ΔR = 0,0039 1/K · ${p.R} Ω · ${D} K = ${fmt(d)} Ω`, rz(b(), `ΔR = 0,0039 1/K · ${p.R} Ω · ${D} K`, `ΔR = ${fmt(d)} Ω`)],
      [`b) ΔR ist nur der Zuwachs. Zähle ihn zum Startwert: R_t = ${p.R} Ω + ${fmt(d)} Ω = ${rt} Ω`, rz(b(`R_t = ${rt} Ω`), 'R_t = R_20 + ΔR', `R_t = ${p.R} Ω + ${fmt(d)} Ω = ${rt} Ω`)],
      [`Kontrolle: Pro Kelvin sind es 0,39 %. Bei ${D} K also ${fmt(0.39 * D, 1)} % mehr. ${p.R} Ω · ${fmt(1 + 0.0039 * D, 4)} = ${rt} Ω. Passt.`, nz(hebe(b(`R_t = ${rt} Ω`), `R_t = ${rt} Ω`), `${D} K · 0,39 % = ${fmt(0.39 * D, 1)} %`)],
    ]);
  },

  g31: (p) => {
    const d = (p.R * p.pr) / 100, D = p.pr / 100 / 0.0039, r20 = `R_20 = ${p.R} Ω`, rt = `R_t = ${fmt(p.R + d)} Ω`;
    const b = (t = 't = ?'): Bild => () => B.spuleWarm({ R20: r20, t, Rt: rt });
    return EF([
      [gegGes(`${r20}, ${rt}, α = 0,0039 1/K`, 'a) Δt, b) t'), b()],
      ['Hier ist die Wicklung ihr eigenes Thermometer. Je wärmer das Kupfer, desto grösser R. Aus dem Zuwachs findest du die Temperatur.', hebe(b(), 't = ?')],
      [`Zuerst der Zuwachs: ΔR = R_t − R_20 = ${fmt(p.R + d)} Ω − ${p.R} Ω = ${fmt(d)} Ω`, nz(hebe(b(), r20, rt), 'ΔR = R_t − R_20', `ΔR = ${fmt(d)} Ω`)],
      ['a) Umstellen: In ΔR = α · R_20 · Δt stehen α und R_20 als Faktoren bei Δt. Teile beide Seiten durch α · R_20.', nz(b(), 'ΔR = α · R_20 · Δt', 'Δt = ΔR : (α · R_20)')],
      [`a) Einsetzen: Δt = ${fmt(d)} Ω : (0,0039 1/K · ${p.R} Ω) = ${fmt(D)} K`, rz(b(), `Δt = ${fmt(d)} Ω : (0,0039 1/K · ${p.R} Ω)`, `Δt = ${fmt(D)} K`)],
      [`b) Δt ist nur die Erwärmung. Gestartet ist die Wicklung bei 20 °C: t = 20 °C + ${fmt(D)} K = ${fmt(20 + D)} °C`, rz(b(`${fmt(20 + D)} °C`), `t = 20 °C + ${fmt(D)} K = ${fmt(20 + D)} °C`)],
      [`Kontrolle: Der Widerstand ist um ${fmt(d)} Ω : ${p.R} Ω = ${p.pr} % gestiegen. Kupfer macht 0,39 % pro Kelvin. ${p.pr} : 0,39 = ${fmt(p.pr / 0.39)}. Passt.`, nz(b(`${fmt(20 + D)} °C`), `${p.pr} % : 0,39 % pro K = ${fmt(p.pr / 0.39)} K`)],
    ]);
  },

  g32: (p) => {
    const [n, a] = ALPHA[p.w], D = p.t - 20, d = a * p.R * D, rt = fmt(p.R + d, 2);
    const t: Bild = () => B.tabelle(['Werkstoff', 'α in 1/K'], ALPHA.map(([x, y]) => [x, vier(y)]));
    const mess: Bild = () => B.versuchsTabelle(['Temperatur', 'Widerstand'], [['20 °C', `${p.R} Ω`], [`${p.t} °C`, `${rt} Ω`]], 'Zwei Messungen am Draht');
    const nb = [1, 2, 1, 2][p.w];
    return EF([
      [gegGes(`R_20 = ${p.R} Ω, R_t = ${rt} Ω, t = ${p.t} °C`, 'a) α, b) Werkstoff'), mess],
      ['Jeder Werkstoff reagiert anders auf Wärme. Dieser Wert heisst α. Wie ein Fingerabdruck verrät er den Werkstoff.', hebe(t, 'α in 1/K')],
      [`Aus den zwei Messungen brauchst du die Unterschiede. ΔR = ${rt} Ω − ${p.R} Ω = ${fmt(d, 2)} Ω und Δt = ${p.t} °C − 20 °C = ${D} K`, nz(zeileV(mess, 0, 1), `ΔR = ${fmt(d, 2)} Ω`, `Δt = ${D} K`)],
      ['a) Umstellen: In ΔR = α · R_20 · Δt stehen R_20 und Δt als Faktoren bei α. Teile durch beide.', nz(mess, 'ΔR = α · R_20 · Δt', 'α = ΔR : (R_20 · Δt)')],
      [`a) Einsetzen: α = ${fmt(d, 2)} Ω : (${p.R} Ω · ${D} K) = ${vier(a)} 1/K`, rz(mess, `α = ${fmt(d, 2)} Ω : (${p.R} Ω · ${D} K)`, `α = ${vier(a)} 1/K`)],
      [`b) Such den Wert in der Tabelle: ${vier(a)} 1/K gehört zu <b>${n}</b>.`, zeileT(t, p.w)],
      [`Kontrolle: Der nächste Nachbar ist ${ALPHA[nb][0]} mit ${vier(ALPHA[nb][1])}. Damit wäre R_t = ${fmt(p.R * (1 + ALPHA[nb][1] * D), 2)} Ω statt ${rt} Ω. Der Unterschied ist klein. Runde darum α nicht zu früh.`, hebe(zeileT(t, p.w), ALPHA[nb][0], vier(ALPHA[nb][1]))],
    ]);
  },

  g33: () => {
    const b: Bild = () => B.kennlinien(), n: Bild = () => B.kennlinien({ namen: true });
    return EF([
      ['Lies zuerst die Achsen. Nach rechts wird es wärmer. Nach oben wird der Widerstand R grösser.', hebe(b, 'R', 'Temperatur t')],
      ['a) Kurve A fällt. Heiss ist der Widerstand klein, das Bauteil leitet also heiss gut. Darum heisst es <b>Heissleiter</b>, kurz NTC.', hebe(b, 'A')],
      ['a) Kurve B steigt plötzlich steil. Kalt ist R klein, das Bauteil leitet kalt gut. Darum heisst es <b>Kaltleiter</b>, kurz PTC.', hebe(b, 'B')],
      ['a) Also: A ist ein Heissleiter (NTC), B ist ein Kaltleiter (PTC). Der Name sagt immer, wann es <b>gut leitet</b>. N = negativ, R sinkt. P = positiv, R steigt.', n],
      ['b) In der Motorwicklung sitzt B. Wird sie zu heiss, kommst du in den steilen Teil. Der Widerstand <b>steigt stark, der Schutz schaltet ab</b>.', dazu(n, (s) => { line(s, 370, 260, 370, 152, { stroke: C.V, 'stroke-width': 2.4, 'stroke-dasharray': '7 4' }); txt(s, 360, 180, 'zu heiss', { 'text-anchor': 'end', fill: C.V, ...fett, 'font-size': 20 }); })],
      ['Falle: «Der Widerstand sinkt» gilt für den Heissleiter. Und bliebe R gleich, würde der Schutz gar nichts merken.', hebe(n, 'A: Heissleiter (NTC)')],
    ]);
  },

  g34: () => {
    const t: Bild = () => B.tabelle(['Werkstoff', 'α in 1/K'], [['Kupfer', '0,0039'], ['Grafit', '−0,0013'], ['Konstantan', '±0,00001']]);
    const v = (g: string, k: string, c: string): Bild => () => B.versuchsTabelle(['Werkstoff', 'bei 20 °C', 'bei 70 °C'], [['Kupfer', '100 Ω', c], ['Grafit', '100 Ω', g], ['Konstantan', '100 Ω', k]], 'Widerstand kalt und warm');
    return EF([
      [gegGes('R_20 = 100 Ω, Erwärmung von 20 °C auf 70 °C, α aus der Tabelle', 'a) R_t von Grafit, b) Verhalten von Konstantan, c) Werkstoff für den Messwiderstand'), t],
      ['Schau zuerst auf das Vorzeichen von α. Plus heisst: R steigt beim Erwärmen. Bei Grafit steht ein Minus. Dort sinkt R.', hebe(t, '−0,0013')],
      ['Die Erwärmung ist für alle gleich: Δt = 70 °C − 20 °C = 50 K', nz(v('?', '?', '?'), 'Δt = 70 °C − 20 °C = 50 K')],
      ['a) Änderung bei Grafit: ΔR = α · R_20 · Δt = −0,0013 1/K · 100 Ω · 50 K = −6,5 Ω', nz(zeileT(t, 1), 'ΔR = −0,0013 1/K · 100 Ω · 50 K', 'ΔR = −6,5 Ω')],
      ['a) R_t = R_20 + ΔR = 100 Ω − 6,5 Ω = 93,5 Ω', rz(zeileV(v('93,5 Ω', '?', '?'), 1), 'R_t = 100 Ω − 6,5 Ω = 93,5 Ω')],
      ['b) Konstantan: ΔR = 0,00001 1/K · 100 Ω · 50 K = 0,05 Ω. Das merkst du kaum. Er bleibt <b>praktisch bei 100 Ω</b>, daher der Name.', nz(zeileV(v('93,5 Ω', '≈ 100 Ω', '?'), 2), 'ΔR = 0,05 Ω')],
      ['c) Kontrolle mit Kupfer: 0,0039 1/K · 100 Ω · 50 K = 19,5 Ω mehr. Ein Messwiderstand soll sich aber nicht ändern. Also nimmst du <b>Konstantan</b>.', zeileV(v('93,5 Ω', '≈ 100 Ω', '119,5 Ω'), 2)],
    ]);
  },
};
