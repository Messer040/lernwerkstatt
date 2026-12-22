// Bild-Erklärungen g40 bis g50 (Aufgaben in abwechslung.ts), Schritt für Schritt wie an der Prüfung.
import type { SchrittMap } from '../../../core/erklaerung';
import { dazu, gegGes, hebe, type Bild } from '../../../core/schritte';
import { C, line } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { reihe } from '../reihenschaltung/bilder';
import { ausOhmCm, dAusR, dtProzent, lampe, r20Aus, spule, spulenBereich, stromBereich, tastkopf } from './abwechslung';
import { draht, ringe, spuleWarm, versuchsTabelle } from './bilder';
import { kennR, ladeDiagramm, logKennlinie, rundspule, spannungsBereich } from './bilder-abwechslung';
import { bezug, buerste, EF, gross, nz, rz, treppe, zeileV } from './erklaerung-hilfe';
import { RHO_CU, RHO_TB } from './stoffwerte';

const ZIFFER = ['Schwarz', 'Braun', 'Rot', 'Orange', 'Gelb', 'Grün', 'Blau', 'Violett', 'Grau', 'Weiss'];
const grad = (t: number) => `${String(t).replace('-', '−')} °C`;

export const ABW_TEIL: SchrittMap = {
  g40: (p) => {
    const i = stromBereich(p.R, p.U, p.t, p.t), k = (x: number) => `${fmt(x, 3)} kΩ`, z = p.fa.map((f: string) => ZIFFER.indexOf(f));
    const deute = [String(z[0]), String(z[1]), `× ${10 ** z[2]}`, `± ${p.t} %`];
    const b = (stufe: number, hervor?: number): Bild => gross(() => ringe(p.fa, { stufe, deute, hervor }));
    const Rx = k(p.R * (1 + p.t / 100)), Rn = k(p.R * (1 - p.t / 100));
    return EF([
      [gegGes(`Farbringe ${p.fa.join(', ')}, U = ${p.U} V`, 'a) I_nenn, b) I_min, c) I_max in mA, d) Abweichung in %'), b(0)],
      [`Ringe 1 und 2 sind Ziffern: ${p.fa[0]} = ${z[0]}, ${p.fa[1]} = ${z[1]}. Ring 3 ist der Multiplikator: mal ${10 ** z[2]}. R = ${z[0]}${z[1]} · ${10 ** z[2]} Ω = ${k(p.R)}`, b(3, 2)],
      [`Ring 4 ist die Toleranz: ${p.fa[3]} heisst ± ${p.t} %. Der echte Widerstand liegt also zwischen ${Rn} und ${Rx}.`, nz(b(4, 3), `R_max = ${k(p.R)} · ${fmt(1 + p.t / 100)} = ${Rx}`, `R_min = ${k(p.R)} · ${fmt(1 - p.t / 100)} = ${Rn}`)],
      [`a) Mit dem Nennwert: I_nenn = ${p.U} V : ${k(p.R)} = ${fmt(i.nenn, 3)} mA. Volt durch Kiloohm gibt direkt mA.`, rz(b(4), 'I_nenn = U : R', `I_nenn = ${p.U} V : ${k(p.R)} = ${fmt(i.nenn, 3)} mA`)],
      [`b) Am wenigsten Strom fliesst beim grössten Widerstand. I_min = U : R_max = ${p.U} V : ${Rx} = ${fmt(i.min, 3)} mA`, rz(b(4, 3), 'I_min = U : R_max', `I_min = ${p.U} V : ${Rx} = ${fmt(i.min, 3)} mA`)],
      [`c) Am meisten Strom fliesst beim kleinsten Widerstand. I_max = U : R_min = ${p.U} V : ${Rn} = ${fmt(i.max, 3)} mA`, rz(b(4, 3), 'I_max = U : R_min', `I_max = ${p.U} V : ${Rn} = ${fmt(i.max, 3)} mA`)],
      [`d) Wie viel mehr ist das, verglichen mit dem Nennstrom? (I_max − I_nenn) : I_nenn · 100 % = ${fmt(i.hoch, 2)} %`, rz(b(4), '(I_max − I_nenn) : I_nenn · 100 %', `Abweichung = ${fmt(i.hoch, 2)} %`)],
      [`Kontrolle: Nur R_min zählt, denn I hängt von 1 : R ab. 1 : ${fmt(1 - p.t / 100)} = ${fmt(1 / (1 - p.t / 100), 4)}, also ${fmt(i.hoch, 2)} % mehr. Nicht genau ${p.t} %. Passt.`, nz(b(4), `1 : ${fmt(1 - p.t / 100)} = ${fmt(1 / (1 - p.t / 100), 4)}`)],
    ]);
  },

  g41: (p) => {
    const [a, b] = spulenBereich(p.R, p.i1, p.i2), ua = `${fmt(a, 2)} V`, ub = `${fmt(b, 2)} V`;
    const pl = (I: string, U: string): Bild => gross(() => reihe([{ name: 'K1', typ: 'spule', wert: `R = ${p.R} Ω` }], { U, I, titel: 'Relaisspule am Netzteil', gross: true }));
    const strahl = (x: string, y: string): Bild => () => spannungsBereich(x, y);
    const urteil = (u: number) => (u < a ? 'zu wenig' : u > b ? 'zu heiss' : 'passt');
    const tab = (da: boolean): Bild => () => versuchsTabelle(['Netzteil', 'Strom', 'Urteil'], p.netz.map((u: number) => [`${fmt(u)} V`, da ? `${fmt((1000 * u) / p.R, 0)} mA` : '?', da ? urteil(u) : '?']), 'Vier Netzteile im Vergleich');
    return EF([
      [gegGes(`R = ${p.R} Ω, I ab ${p.i1} mA, höchstens ${p.i2} mA`, 'a) U_min, b) U_max, c) passendes Netzteil'), pl('I = ?', 'U = ?')],
      ['Es gibt zwei Grenzen. Zu wenig Strom: Das Relais zieht nicht an. Zu viel Strom: Die Spule wird zu heiss. Dazwischen liegt der gute Bereich.', strahl('?', '?')],
      ['Umstellen: Du suchst die Spannung. In I = U : R nimmst du beide Seiten mal R.', nz(pl('I = ?', 'U = ?'), 'I = U : R', 'U = R · I')],
      [`a) Untere Grenze mit ${p.i1} mA = ${fmt(p.i1 / 1000, 3)} A: U_min = ${p.R} Ω · ${fmt(p.i1 / 1000, 3)} A = ${ua}`, rz(strahl(ua, '?'), `U_min = ${p.R} Ω · ${fmt(p.i1 / 1000, 3)} A = ${ua}`)],
      [`b) Obere Grenze mit ${p.i2} mA = ${fmt(p.i2 / 1000, 3)} A: U_max = ${p.R} Ω · ${fmt(p.i2 / 1000, 3)} A = ${ub}`, rz(strahl(ua, ub), `U_max = ${p.R} Ω · ${fmt(p.i2 / 1000, 3)} A = ${ub}`)],
      [`c) Vergleiche die vier Netzteile mit dem Bereich ${ua} bis ${ub}. Nur <b>${fmt(p.ok)} V</b> liegt dazwischen.`, zeileV(tab(false), p.netz.indexOf(p.ok))],
      [`Kontrolle: Rechne den Strom. ${fmt(p.ok)} V : ${p.R} Ω = ${fmt((1000 * p.ok) / p.R, 0)} mA. Das ist mehr als ${p.i1} mA und weniger als ${p.i2} mA. Passt.`, zeileV(tab(true), p.netz.indexOf(p.ok))],
    ]);
  },

  g42: (p) => {
    const ptc = p.art === 'ptc', a = kennR(p.art, 20), c = kennR(p.art, p.t), z = kennR(p.art, p.ziel);
    const b = (...t: number[]): Bild => () => logKennlinie(p.art, { ablesen: t });
    const ra = fmt(a, 0), rc = fmt(c, 0), rz0 = fmt(z, 0), v = fmt(c / a, 3);
    return EF([
      [gegGes('Kennlinie des Fühlers', `a) Bauteil, b) R bei 20 °C, c) R bei ${grad(p.t)}, d) Vielfaches, e) t zum gesuchten R`), b()],
      ['Lies zuerst die R-Achse. Von 10 bis 100 ist es gleich weit wie von 100 bis 1000. Jeder grosse Schritt heisst mal 10. Abstände darfst du hier nicht einfach halbieren.', hebe(b(), 'R in Ω', '1000', "10'000")],
      [ptc ? 'a) Die Kurve steigt. Kalt ist R klein, der Fühler leitet kalt gut: <b>Kaltleiter (PTC)</b>. Ein Heissleiter würde fallen.' : 'a) Die Kurve fällt. Heiss ist R klein, der Fühler leitet heiss gut: <b>Heissleiter (NTC)</b>. Ein Kaltleiter würde steigen.', b()],
      [`b) Bei 20 °C senkrecht zur Kurve, dann waagrecht nach links. R_20 = ${ra} Ω`, rz(b(20), `R_20 = ${ra} Ω`)],
      [`c) Gleich bei ${grad(p.t)}: R_t = ${rc} Ω`, rz(b(p.t), `R_t = ${rc} Ω`)],
      [`d) «Auf das Wievielfache» heisst teilen, neuer Wert durch alten Wert: ${rc} Ω : ${ra} Ω = ${v}. ${c > a ? 'Grösser als 1: R ist gestiegen.' : 'Kleiner als 1: R ist gesunken.'}`, rz(b(20, p.t), 'Vielfaches = R_t : R_20', `${rc} Ω : ${ra} Ω = ${v}`)],
      [`e) Jetzt geht es rückwärts. Rechne zuerst R aus: ${ptc ? `10 · ${ra} Ω` : `${ra} Ω : 100`} = ${rz0} Ω. Dann von links zur Kurve und nach unten: t = ${grad(p.ziel)}`, rz(b(p.ziel), `R = ${ptc ? `10 · ${ra} Ω` : `${ra} Ω : 100`} = ${rz0} Ω`, `t = ${grad(p.ziel)}`)],
      [ptc ? `Kontrolle an der Achse: Mal 10 ist genau ein grosser Schritt nach oben. Von ${ra} Ω zu ${rz0} Ω ist es gleich weit wie von 100 Ω zu 1000 Ω. Passt.` : `Kontrolle an der Achse: Durch 100 sind genau zwei grosse Schritte nach unten. Von ${ra} Ω über 100 Ω zu ${rz0} Ω. Passt.`, b(20, p.ziel)],
    ]);
  },

  g43: (p) => {
    const a = kennR('ptc', 20), c = kennR('ptc', p.t), P1 = fmt((p.U * p.U) / a, 2), P2 = fmt((p.U * p.U) / c, 3), ra = fmt(a, 0), rc = fmt(c, 0);
    const b = (...t: number[]): Bild => () => logKennlinie('ptc', { ablesen: t });
    return EF([
      [gegGes(`U = ${p.U} V (fest), Kennlinie`, `a) P bei 20 °C, b) P bei ${p.t} °C, c) Begründung`), b()],
      ['U bleibt immer gleich, nur R ändert sich. Du kennst den Strom nicht. Darum nimmst du die Formel mit U und R. R steht unten: Grosses R gibt kleine Leistung.', nz(b(), 'P = U · I und I = U : R', 'P = U² : R')],
      [`a) Zuerst R ablesen. Bei 20 °C sind es ${ra} Ω. P = (${p.U} V)² : ${ra} Ω = ${P1} W`, rz(b(20), `P = (${p.U} V)² : ${ra} Ω = ${P1} W`)],
      [`b) Bei ${p.t} °C liest du ${rc} Ω ab. Achtung, die Achse ist logarithmisch. Jeder grosse Schritt ist mal 10.`, hebe(b(p.t), 'R in Ω')],
      [`b) P = (${p.U} V)² : ${rc} Ω = ${P2} W`, rz(b(p.t), `P = (${p.U} V)² : ${rc} Ω = ${P2} W`)],
      [`Kontrolle: R ist ${fmt(c / a, 0)}-mal so gross geworden. Dann muss P ${fmt(c / a, 0)}-mal kleiner sein: ${P1} W : ${fmt(c / a, 0)} = ${P2} W. Passt.`, nz(b(20, p.t), `${P1} W : ${fmt(c / a, 0)} = ${P2} W`)],
      ['c) <b>Wird er heiss, steigt R und die Leistung sinkt.</b> Er heizt dann fast nicht mehr. Kühlt er ab, heizt er wieder. So regelt er sich selbst.', nz(b(20, p.t), 'heisser → R grösser → P kleiner')],
    ]);
  },

  g44: (p) => {
    const r = lampe(p), dt = p.t - 20, rk = fmt(r.rk), rh = fmt(r.rh), I1 = `${fmt(p.i1 / 1000, 4)} A`;
    const b = (k = '?', h = '?'): Bild => () => versuchsTabelle(['Messung', 'U', 'I', 'Faden', 'R'], [['kalt', `${fmt(p.u1)} V`, `${fmt(p.i1)} mA`, '20 °C', k], ['heiss', `${p.u2} V`, `${fmt(p.i2)} A`, `${p.t} °C`, h]], 'Zwei Messungen an einer Glühlampe');
    const K = `${rk} Ω`, H = `${rh} Ω`;
    return EF([
      [gegGes(`kalt ${fmt(p.u1)} V und ${fmt(p.i1)} mA, heiss ${p.u2} V und ${fmt(p.i2)} A`, 'a) R_kalt, b) R_heiss, c) Verhältnis, d) α, e) I beim Einschalten'), b()],
      [`a) Zeile «kalt». Strom zuerst in A: ${fmt(p.i1)} mA : 1000 = ${I1}. R_kalt = ${fmt(p.u1)} V : ${I1} = ${K}`, rz(zeileV(b(K), 0), 'R_kalt = U : I', `R_kalt = ${fmt(p.u1)} V : ${I1} = ${K}`)],
      [`b) Zeile «heiss»: R_heiss = ${p.u2} V : ${fmt(p.i2)} A = ${H}. Der glühende Faden bremst viel stärker.`, rz(zeileV(b(K, H), 1), `R_heiss = ${p.u2} V : ${fmt(p.i2)} A = ${H}`)],
      [`c) Verhältnis: heiss durch kalt. ${H} : ${K} = ${fmt(r.v, 1)}`, rz(hebe(b(K, H), K, H), `R_heiss : R_kalt = ${fmt(r.v, 1)}`)],
      ['d) R_kalt ist unser R_20. In ΔR = α · R_20 · Δt suchst du α. Teile durch R_kalt und Δt. Oben steht nur die Änderung, nicht R_heiss.', nz(b(K, H), 'ΔR = R_heiss − R_kalt', 'α = ΔR : (R_kalt · Δt)')],
      [`d) ΔR = ${fmt(r.rh - r.rk)} Ω, Δt = ${p.t} °C − 20 °C = ${dt} K. α = ${fmt(r.rh - r.rk)} Ω : (${K} · ${dt} K) = ${fmt(r.a, 5)} 1/K`, rz(b(K, H), `α = ${fmt(r.rh - r.rk)} Ω : (${K} · ${dt} K)`, `α = ${fmt(r.a, 5)} 1/K`)],
      [`e) Beim Einschalten ist der Faden noch kalt, aber die volle Spannung liegt schon an. I = ${p.u2} V : ${K} = ${fmt(r.ein, 2)} A`, rz(hebe(b(K, H), `${p.u2} V`, K), 'I = U : R_kalt', `I = ${p.u2} V : ${K} = ${fmt(r.ein, 2)} A`)],
      [`Kontrolle: Der Einschaltstrom muss ${fmt(r.v, 1)}-mal so gross sein wie der Betriebsstrom. ${fmt(p.i2)} A · ${fmt(r.v, 1)} ≈ ${fmt(p.i2 * r.v, 1)} A. Passt. Darum brennen Glühlampen meist beim Einschalten durch.`, nz(hebe(b(K, H), `${fmt(p.i2)} A`), `${fmt(p.i2)} A · ${fmt(r.v, 1)} ≈ ${fmt(p.i2 * r.v, 1)} A`)],
    ]);
  },

  g45: (p) => {
    const r = r20Aus(p.R, p.t, 0.0039), dt = dtProzent(p.pr, 0.0039), D = p.t - 20, r20 = fmt(r), kl = fmt(1 + 0.0039 * D, 4), d1 = fmt(dt, 1), t1 = fmt(dt + 20, 1), Ra = fmt(r * (1 + p.pr / 100));
    const b = (R20: string, t: string, Rt: string): Bild => () => spuleWarm({ R20, t, Rt });
    const w = b('R_20 = ?', `${p.t} °C`, `R_t = ${p.R} Ω`), s = (t: string) => b(`R_20 = ${r20} Ω`, t, `R_t = ${Ra} Ω`);
    return EF([
      [gegGes(`R_t = ${p.R} Ω, t = ${p.t} °C, α = 0,0039 1/K (Tabellenbuch, Kupfer)`, `a) R_20, b) Δt für ${p.pr} % mehr, c) t`), w],
      ['Diesmal kennst du den warmen Wert und suchst den kalten. Kupfer hat kalt weniger Widerstand. R_20 muss also kleiner sein als R_t.', hebe(w, 'R_20 = ?')],
      [`a) Umstellen: Die Klammer steht als Faktor bei R_20. Teile durch sie. Δt = ${p.t} °C − 20 °C = ${D} K`, nz(w, 'R_t = R_20 · (1 + α · Δt)', 'R_20 = R_t : (1 + α · Δt)')],
      [`a) Einsetzen: 1 + 0,0039 1/K · ${D} K = ${kl}. R_20 = ${p.R} Ω : ${kl} = ${r20} Ω`, rz(b(`R_20 = ${r20} Ω`, `${p.t} °C`, `R_t = ${p.R} Ω`), `R_20 = ${p.R} Ω : ${kl}`, `R_20 = ${r20} Ω`)],
      [`b) Neue Frage: ${p.pr} % mehr heisst ΔR : R_20 = ${fmt(p.pr / 100)}. Aus ΔR = α · R_20 · Δt wird Δt = (ΔR : R_20) : α. R_20 brauchst du dafür nicht.`, nz(s('t = ?'), 'ΔR : R_20 = α · Δt', 'Δt = (ΔR : R_20) : α')],
      [`b) Einsetzen: Δt = ${fmt(p.pr / 100)} : 0,0039 1/K = ${d1} K`, rz(s('t = ?'), `Δt = ${fmt(p.pr / 100)} : 0,0039 1/K = ${d1} K`)],
      [`c) Die Erwärmung zählt ab 20 °C: t = 20 °C + ${d1} K = ${t1} °C`, rz(s(`${t1} °C`), `t = 20 °C + ${d1} K = ${t1} °C`)],
      [`Kontrolle: Vorwärts rechnen. ${r20} Ω · ${kl} ≈ ${p.R} Ω. Und bei ${d1} K sind es ${d1} · 0,39 % ≈ ${p.pr} % mehr. Beides passt.`, nz(b(`R_20 = ${r20} Ω`, `${p.t} °C`, `R_t = ${p.R} Ω`), `${r20} Ω · ${kl} ≈ ${p.R} Ω`)],
    ]);
  },

  g46: (p) => {
    const h = p.z * p.d2, s = spule(p.d, p.b, h, p.d2, p.lack), H = `h = ${fmt(h)} mm`, Bt = `b = ${p.b} mm`, Dt = `⌀ d = ${p.d} mm`, D2 = `d_2 = ${fmt(p.d2)} mm`, dm = fmt(s.dm, 1);
    const b = (mit = false): Bild => () => rundspule({ b: Bt, d: Dt, h: H, d2: D2, lack: `${fmt(p.lack, 3)} mm`, dm: mit ? `d_m = ${dm}` : undefined });
    const innen = p.d + p.d2, aussen = p.d + 2 * h - p.d2, L = fmt(s.L, 1), A4 = fmt(s.A, 4), roh = p.b / p.d2, ganz = Math.abs(roh - Math.round(roh)) < 1e-6;
    return EF([
      [gegGes(`${Bt}, d = ${p.d} mm, ${H}, ${D2}, Lack ${fmt(p.lack, 3)} mm, ρ = ${RHO_CU} Ω · mm²/m (Tabellenbuch)`, 'a) z, b) N_1, c) d_m, d) l, e) R'), b()],
      [`a) Die Lagen liegen übereinander. Wie oft passt der Draht in die Höhe h? z = ${fmt(h)} mm : ${fmt(p.d2)} mm = ${s.z}`, rz(hebe(b(), H, D2), `z = h : d_2 = ${s.z}`)],
      [`b) In einer Lage liegen die Drähte nebeneinander. N_1 = ${p.b} mm : ${fmt(p.d2)} mm = ${fmt(roh, 1)}${ganz ? '' : `. Nur ganze Windungen zählen, also ${s.n1}`}`, rz(hebe(b(), Bt, D2), `N_1 = b : d_2 = ${ganz ? '' : `${fmt(roh, 1)} → `}${s.n1}`)],
      [`c) Innen ist eine Windung kurz, aussen lang. Rechne mit der Mitte: d_m = d + h = ${p.d} mm + ${fmt(h)} mm = ${dm} mm`, rz(b(true), `d_m = ${p.d} mm + ${fmt(h)} mm = ${dm} mm`)],
      [`d) Eine Windung ist π · d_m lang. Mal alle Windungen: l = π · ${dm} mm · ${s.z} · ${s.n1} = ${fmt(s.L * 1000, 0)} mm = ${L} m`, rz(b(true), 'l = π · d_m · z · N_1', `l = π · ${dm} mm · ${s.z} · ${s.n1} = ${L} m`)],
      [`e) Der Lack leitet nicht und liegt auf beiden Seiten. d_Cu = ${fmt(p.d2)} mm − 2 · ${fmt(p.lack, 3)} mm = ${fmt(s.dcu, 3)} mm. A = π · d_Cu² : 4 = ${A4} mm²`, nz(hebe(b(true), D2, 'Kupfer'), `d_Cu = ${fmt(s.dcu, 3)} mm`, `A = ${A4} mm²`)],
      [`e) Einsetzen: R = ρ · l : A = ${RHO_CU} Ω · mm²/m · ${L} m : ${A4} mm² = ${fmt(s.R, 2)} Ω`, rz(b(true), `R = ${RHO_CU} Ω · mm²/m · ${L} m : ${A4} mm²`, `R = ${fmt(s.R, 2)} Ω`)],
      [`Kontrolle von d_m: Die innerste Lage hat ${fmt(innen, 2)} mm, die äusserste ${fmt(aussen, 2)} mm Durchmesser. Die Mitte davon ist (${fmt(innen, 2)} + ${fmt(aussen, 2)}) : 2 = ${dm} mm. Passt.`, nz(hebe(b(true), `d_m = ${dm}`), `(${fmt(innen, 2)} + ${fmt(aussen, 2)}) : 2 = ${dm}`)],
    ]);
  },

  g47: (p) => {
    const d = dAusR(RHO_TB.Cu, p.L, p.R), d3 = fmt(d, 3), lt = `l = ${p.L} m`, A = fmt((RHO_TB.Cu * p.L) / p.R, 3), Rr = `${fmt(p.R)} Ω`;
    const b = (dt: string, h?: 'A' | 'd' | 'l'): Bild => gross(() => draht({ mat: 'Cu', l: lt, d: dt, hervor: h }));
    return EF([
      [gegGes(`R = ρ · l : A, A = π · d² : 4, für c) ${lt}, R = ${Rr}, ρ = ${RHO_CU} Ω · mm²/m (Tabellenbuch)`, 'a) R aus d, b) G, c) d'), b('d = ?')],
      ['a) A kannst du am Draht nicht messen, den Durchmesser schon. Darum ersetzt du A durch π · d² : 4.', nz(b('A', 'A'), 'R = ρ · l : A', 'R = ρ · l : (π · d² : 4)')],
      ['a) Teilen durch einen Bruch heisst mal den Kehrwert. Die 4 stand unten und kommt nach oben. π und d² bleiben unten: R = <b>4 · ρ · l : (π · d²)</b>.', rz(b('d', 'd'), 'R = ρ · l · 4 : (π · d²)', 'R = 4 · ρ · l : (π · d²)')],
      ['b) G ist der Kehrwert von R. Zähler und Nenner tauschen ganz: G = <b>A : (ρ · l)</b>. Logisch: Ein dicker Draht leitet gut, ein langer schlecht.', rz(b('A', 'A'), 'G = 1 : R', 'G = A : (ρ · l)')],
      ['c) Umstellen nach d: d² und R tauschen die Plätze. Danach die Wurzel ziehen.', nz(b('d = ?', 'd'), 'd² = 4 · ρ · l : (π · R)', 'd = √(4 · ρ · l : (π · R))')],
      [`c) Einsetzen: d = √(4 · ${RHO_CU} Ω · mm²/m · ${p.L} m : (π · ${Rr})) = ${d3} mm`, rz(b(`${d3} mm`, 'd'), `d = √(4 · ${RHO_CU} · ${p.L} : (π · ${fmt(p.R)})) mm`, `d = ${d3} mm`)],
      [`Kontrolle auf dem alten Weg: A = ρ · l : R = ${RHO_CU} · ${p.L} : ${fmt(p.R)} = ${A} mm². Und π · (${d3} mm)² : 4 = ${fmt((Math.PI * d * d) / 4, 3)} mm². Gleich, passt.`, nz(b(`A = ${A} mm²`, 'A'), 'A = ρ · l : R', `A = ${A} mm²`)],
    ]);
  },

  g48: (p) => {
    const x = fmt(tastkopf(p.u, p.r), 1), xm = fmt(p.u / p.r, 4);
    const tab = (...a: string[]): Bild => () => versuchsTabelle(['Wo?', 'Wert', 'umgerechnet'], [['Schmelzofen', `${p.a} kA`, a[0] ?? '?'], ['Fernleitung', `${p.b} kV`, a[1] ?? '?'], ['Antenne', `${p.c} µV`, a[2] ?? '?'], ['Verstärker', `${p.f} fA`, a[3] ?? '?']], 'Elektrische Grössen mit Vorsätzen');
    const wa = `${fmt(p.a * 1000)} A`, wb = `${fmt(p.b * 1000)} V`, wc = `${fmt(p.c / 1000, 3)} mV`;
    return EF([
      [gegGes(`${p.a} kA, ${p.b} kV, ${p.c} µV, ${p.f} fA, Tastkopf ${p.u} kV und ${p.r} MΩ`, 'a) bis c) andere Einheit, d) fA in A, e) I in µA'), tab()],
      ['Stell dir eine Treppe vor. Jede Stufe ist Faktor 1000. Nach unten wird die Einheit kleiner, also die Zahl grösser. Nach oben umgekehrt.', treppe()],
      [`a) Von kA zu A geht es eine Stufe hinunter: ${p.a} kA · 1000 = ${wa}. b) Gleich bei kV: ${p.b} kV · 1000 = ${wb}`, rz(treppe(1, 2), `${p.a} kA = ${wa}`, `${p.b} kV = ${wb}`)],
      [`c) Von µV zu mV geht es eine Stufe hinauf: ${p.c} µV : 1000 = ${wc}`, rz(treppe(4, 3), `${p.c} µV : 1000 = ${wc}`)],
      [`d) Femto ist die unterste Stufe. Von der 1 sind es fünf Stufen, also fünfmal durch 1000. Fünfmal 10⁻³ gibt 10⁻¹⁵, also <b>${p.f} · 10⁻¹⁵ A</b>. 10⁻¹² wäre erst Piko.`, rz(treppe(2, 7), `${p.f} fA = ${p.f} · 10⁻¹⁵ A`)],
      ['e) Ohmsches Gesetz: I = U : R. Kilo durch Mega ist 10³ : 10⁶ = 10⁻³. Darum gibt kV durch MΩ direkt mA.', nz(treppe(1, 0), 'I = U : R', 'kV : MΩ = mA')],
      [`e) I = ${p.u} kV : ${p.r} MΩ = ${xm} mA. Eine Stufe hinunter: ${xm} mA · 1000 = ${x} µA`, rz(treppe(3, 4), `I = ${p.u} kV : ${p.r} MΩ = ${xm} mA`, `I = ${x} µA`)],
      [`Kontrolle: Bei der kleineren Einheit steht die grössere Zahl. ${p.a} kA und ${wa}, ja. ${p.c} µV und ${wc}, ja. Und e): ${p.r} MΩ · ${x} µA = ${fmt(p.r * tastkopf(p.u, p.r))} V = ${p.u} kV. Passt.`, tab(wa, wb, wc, `${p.f} · 10⁻¹⁵ A`)],
    ]);
  },

  g49: (p) => {
    const r = ausOhmCm(p.rho), A = p.b * p.h, R = r * (p.L / 1000) / A, rt = fmt(r, 1), mR = fmt(R * 1000, 2);
    const b = (l = `l = ${p.L} mm`, At?: string): Bild => gross(buerste({ l, b: `${p.b} mm`, h: `${p.h} mm`, A: At }));
    return EF([
      [gegGes(`ρ = ${fmt(p.rho, 3)} Ω · cm, l = ${p.L} mm, Querschnitt ${p.b} mm × ${p.h} mm`, 'a) 1 Ω · cm in Ω · mm²/m, b) ρ, c) R in mΩ'), b()],
      ['a) Ω · cm sieht fremd aus. Schreib es wie die Formel, also Fläche durch Länge: 1 Ω · cm ist dasselbe wie 1 Ω · cm² : cm.', nz(b(), '1 Ω · cm = 1 Ω · cm² : cm')],
      ["a) Oben: 1 cm² = 100 mm². Unten: 1 cm = 0,01 m. Zusammen 100 : 0,01 = 10'000. Also gilt: 1 Ω · cm = <b>10'000 Ω · mm²/m</b>. Nur 100 wäre eine halbe Umrechnung.", rz(b(), '1 Ω · 100 mm² : 0,01 m', "1 Ω · cm = 10'000 Ω · mm²/m")],
      [`b) Jetzt ρ der Bürste: ${fmt(p.rho, 3)} · 10'000 Ω · mm²/m = ${rt} Ω · mm²/m`, rz(b(), `ρ = ${fmt(p.rho, 3)} · 10'000 Ω · mm²/m`, `ρ = ${rt} Ω · mm²/m`)],
      [`c) Welche Fläche zählt? Der Strom geht der Länge nach. Er tritt durch die Stirnfläche: A = ${p.b} mm · ${p.h} mm = ${A} mm². Und l = ${p.L} mm = ${fmt(p.L / 1000, 3)} m`, nz(b(`l = ${fmt(p.L / 1000, 3)} m`, `A = ${A} mm²`), `A = ${p.b} mm · ${p.h} mm = ${A} mm²`)],
      [`c) R = ρ · l : A = ${rt} Ω · mm²/m · ${fmt(p.L / 1000, 3)} m : ${A} mm² = ${fmt(R, 5)} Ω = ${mR} mΩ`, rz(b(`l = ${fmt(p.L / 1000, 3)} m`, `A = ${A} mm²`), `R = ${rt} Ω · mm²/m · ${fmt(p.L / 1000, 3)} m : ${A} mm²`, `R = ${fmt(R, 5)} Ω = ${mR} mΩ`)],
      [`Kontrolle ganz in cm: R = ${fmt(p.rho, 3)} Ω · cm · ${fmt(p.L / 10)} cm : ${fmt(A / 100)} cm² = ${fmt(R, 5)} Ω. Gleiches Resultat, passt.`, nz(b(`l = ${fmt(p.L / 10)} cm`, `A = ${fmt(A / 100)} cm²`), `R = ${fmt(p.rho, 3)} · ${fmt(p.L / 10)} : ${fmt(A / 100)} = ${fmt(R, 5)} Ω`)],
    ]);
  },

  g50: (p) => {
    const d: Bild = () => ladeDiagramm(p.ein, p.aus, p.tl, p.te);
    const null0 = dazu(d, (s) => { line(s, 80, 150, 80 + (p.tl + p.te) * 48, 150, { stroke: C.V, 'stroke-width': 3.4 }); });
    return EF([
      [gegGes(`Diagramm, Bezugspfeil zeigt beim Laden in den Akku, Laden ${p.ein} A, Entladen −${p.aus} A`, 'a) Bedeutung des Minus, b) Ladestrom bei umgedrehtem Pfeil'), d],
      ['Den Bezugspfeil zeichnest du selbst ein. Er legt nur fest, welche Richtung positiv zählt. Hier: in den Akku hinein.', bezug({ pfeilHinein: true })],
      [`Beim Laden fliesst der Strom mit dem Pfeil. Darum ist er positiv: +${p.ein} A. Im Diagramm liegt die Linie über der Achse.`, bezug({ pfeilHinein: true, stromHinein: true, wert: `+${p.ein} A` })],
      [`a) Beim Entladen liefert der Akku Strom. ${p.aus} A fliessen heraus. <b>Der Strom fliesst gegen den Bezugspfeil</b>, darum steht −${p.aus} A.`, bezug({ pfeilHinein: true, stromHinein: false, wert: `−${p.aus} A` })],
      ['a) Das Minus heisst nicht «kein Strom» und auch nicht «immer weniger». Unter der Achse ist die Linie waagrecht. Es fliesst gleich viel, nur in die andere Richtung.', hebe(null0, 'entladen')],
      [`b) Jetzt dreht jemand den Bezugspfeil um. Der Ladestrom selbst fliesst weiter in den Akku. Er läuft nun gegen den Pfeil: I_neu = −${p.ein} A`, rz(bezug({ pfeilHinein: false, stromHinein: true, wert: `−${p.ein} A` }), `I_neu = −${p.ein} A`)],
      [`Kontrolle: Pfeil gedreht heisst, alle Vorzeichen kehren sich um. Laden: +${p.ein} A wird −${p.ein} A. Entladen: −${p.aus} A wird +${p.aus} A. Die Beträge bleiben gleich.`, bezug({ pfeilHinein: false, stromHinein: false, wert: `Entladen: +${p.aus} A` })],
    ]);
  },
};
