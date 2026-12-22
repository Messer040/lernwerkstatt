// Bild-Erklärungen zu ke13–ke15 (Über Kapitelgrenzen), mit wachsender Kette unter dem Bild.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, nurBis, type Bild } from '../../../core/schritte';
import { eq, f, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { REGEL, type Gewinde } from '../../maschinen/schrauben/rechnen';
import { ersatz } from '../lagerkraefte/erklaerung-bild';
import { rutscheFeder, spannhebel } from './bilder-grenzen';
import { gewindeZug, kette, ringFlaeche, vergleich, wellenDehnung, type Glied } from './erklaerung-bild';

const G9 = 9.81, rad = (g: number) => (g * Math.PI) / 180, z0 = (x: number) => fmt(x, 0), z1 = (x: number) => fmt(x, 1);
const GRUEN = '#a9d3b5', ORANGE = '#f4b183', GRAU = '#c9ced6', BLAU = '#a9cbee';

export const S_GRENZEN: SchrittMap = {
  ke13: (p) => {
    const A = (Math.PI / 4) * (p.D ** 2 - p.d ** 2), F = (p.p / 10) * A * 0.9, FS = (F * p.l1) / p.l2, S = REGEL[p.M as Gewinde].S, sig = F / S, nu = (p.Re * S) / F, ok = nu >= 2.5;
    const g: Glied[] = [['A', `${z0(A)} mm²`], ['F', `${z0(F)} N`], ['F_S', `${z0(FS)} N`], ['σ_z', `${z1(sig)} N/mm²`], ['ν', fmt(nu, 2)]];
    const b = (o: object = {}): Bild => () => spannhebel({ l1: p.l1, l2: p.l2, D: p.D, d: p.d, p: `p_e = ${p.p} bar`, ...o });
    const h = (FSt: string, P2: 'A' | null = 'A'): Bild => () => ersatz({ l: p.l2, namen: ['D', 'Werkstück'], lasten: [{ x: p.l1, lab: `F = ${z0(F)} N` }], A: P2 ? 'F_D' : `F_D = ${z0(FS - F)} N`, B: FSt, Aunten: true, P: P2 ?? undefined, sinn: true, arme: P2 ? [{ x: p.l2, lab: `l_2 = ${p.l2} mm` }, { x: p.l1, lab: `l_1 = ${p.l1} mm` }] : undefined });
    const zug: Bild = () => gewindeZug({ F: `F = ${z0(F)} N`, S: `S = ${z1(S)} mm²`, M: `M${p.M}` });
    const sp: Bild = () => vergleich([{ n: 'Streckgrenze R_e', v: p.Re, t: `${p.Re} N/mm²`, farbe: GRUEN }, { n: 'Zugspannung σ_z', v: sig, t: `${z1(sig)} N/mm²`, farbe: ORANGE }], 'Spannung und Streckgrenze im Vergleich');
    return E([
      [gegGes(`⌀D = ${p.D} mm, ⌀d = ${p.d} mm, p_e = ${p.p} bar, η = 0,9, ${l(`l_1 = ${p.l1} mm`)}, ${l(`l_2 = ${p.l2} mm`)}, M${p.M}, ${p.st}`, `a) A, b) ${f('F')}, c) ${f('F_S')}, d) σ_z, e) ν, f) reicht ν ≥ 2,5?`), nurBis(b(), 'bauteil')],
      [`Folge der Kraft: Öl drückt auf den Kolben. Die Stange zieht am Hebel. Der Hebel spannt das Werkstück. Die Festigkeit prüfst du dort, wo ${f('F')} durch das Gewinde geht.`, kette(b(), g, 0)],
      [`a) Das Öl ist <b>über</b> dem Kolben, auf der Stangenseite. In der Mitte ist die Stange, dort drückt nichts. Es bleibt ein Ring: ${eq(`A = π · (${p.D}² − ${p.d}²) mm² : 4 = <b>${z0(A)} mm²</b>`)}`, kette(() => ringFlaeche({ D: p.D, d: p.d }), g, 1, [`A = π · (${p.D}² − ${p.d}²) mm² : 4`])],
      [`b) Einheit zuerst: 10 bar sind 1 N/mm², also ${eq(`${p.p} bar = ${fmt(p.p / 10)} N/mm²`)}. Druck mal Fläche mal Wirkungsgrad: ${eq(`${f('F')} = ${fmt(p.p / 10)} · ${z0(A)} · 0,9 = ${f(`${z0(F)} N`)}`)}`, kette(b({ F: `F = ${z0(F)} N` }), g, 2, [`F = ${fmt(p.p / 10)} N/mm² · ${z0(A)} mm² · 0,9`])],
      [`c) Hebel freimachen. Drehpunkt D ist links. Der Zylinder zieht am langen Arm, das Werkstück hält am kurzen Arm: ${eq(`${f('F_S')} · ${l('l_2')} = ${f('F')} · ${l('l_1')}`)}`, kette(h('F_S'), g, 2)],
      [`${eq(`${f('F_S')} = ${z0(F)} N · ${p.l1} mm : ${p.l2} mm = ${f(`${z0(FS)} N`)}`)}. Das ist ${fmt(p.l1 / p.l2)}-mal so viel wie ${f('F')}.`, kette(h(`F_S = ${z0(FS)} N`), g, 3, [`F_S = ${z0(F)} N · ${p.l1} mm : ${p.l2} mm`])],
      [`d) Zurück zur Stange. In ihr wirkt ${f('F')}, nicht ${f('F_S')}. Am engsten ist sie im Gewinde. Tabellenbuch, M${p.M}: ${eq(`S = ${z1(S)} mm²`)}. ${eq(`σ_z = ${z0(F)} N : ${z1(S)} mm² = <b>${z1(sig)} N/mm²</b>`)}`, kette(zug, g, 4, [`σ_z = ${z0(F)} N : ${z1(S)} mm²`])],
      [`e) Wie viel würde der Stahl aushalten? ${p.st} fliesst erst bei ${eq(`R_e = ${p.Re} N/mm²`)}. Die Sicherheit ist das Verhältnis: ${eq(`ν = ${p.Re} : ${z1(sig)} = <b>${fmt(nu, 2)}</b>`)}`, kette(sp, g, 5, [`ν = ${p.Re} N/mm² : ${z1(sig)} N/mm²`])],
      [`f) ${fmt(nu, 2)} ist ${ok ? 'grösser' : 'kleiner'} als 2,5. <b>${ok ? 'Ja, das reicht.' : 'Nein, das reicht nicht.'}</b> ${ok ? 'Es ist sogar noch Luft bis zur Grenze.' : 'Nimm ein grösseres Gewinde, festeren Stahl oder weniger Druck.'}`, () => vergleich([{ n: 'verlangt', v: 2.5, t: 'ν = 2,5', farbe: GRAU }, { n: 'vorhanden', v: nu, t: `ν = ${fmt(nu, 2)}`, farbe: ok ? GRUEN : ORANGE }], 'Sicherheit verlangt und vorhanden')],
      [`Kontrolle am Hebel um das Werkstück: Der Drehpunkt hält ${eq(`${z0(FS)} − ${z0(F)} = ${f(`${z0(FS - F)} N`)}`)}. ${eq(`${z0(FS - F)} · ${p.l2} ≈ ${z0(F)} · ${p.l1 - p.l2}`)}: beide rund ${m(`${z0((F * (p.l1 - p.l2)) / 1000)} N·m`)}. Stimmt.`, h(`F_S = ${z0(FS)} N`, null)],
    ], { falle: 'Die volle Kolbenfläche nehmen. Beim Ziehen fehlt die Fläche der Stange.' });
  },

  ke14: (p) => {
    const W = p.m * G9 * p.h, s = p.h / Math.sin(rad(p.al)), FR = p.mu * p.m * G9 * Math.cos(rad(p.al)), WR = FR * s, E2 = W - WR, vv = Math.sqrt((2 * E2) / p.m), sf = Math.sqrt((2 * E2) / (p.R * 1000)) * 1000, z2 = (x: number) => fmt(x, 2);
    const g: Glied[] = [['W_pot', `${z1(W)} J`], ['s', `${fmt(s, 3)} m`], ['W_R', `${z1(WR)} J`], ['Rest', `${z1(E2)} J`], ['v', `${z2(vv)} m/s`], ['s_F', `${z0(sf)} mm`]];
    const b = (o: object = {}): Bild => () => rutscheFeder({ al: p.al, h: `h = ${fmt(p.h)} m`, s: 's = ?', v: 'v = ?', f: 'Federweg ?', ...o });
    const en = (rest: boolean): Bild => () => vergleich([{ n: 'Start, Lageenergie', v: W, t: `${z1(W)} J`, farbe: BLAU }, { n: 'geht durch Reibung weg', v: WR, t: `${z1(WR)} J`, farbe: GRAU }, ...(rest ? [{ n: 'unten noch da', v: E2, t: `${z1(E2)} J`, farbe: ORANGE }] : [])], 'Energie am Start, Verlust und Rest');
    return E([
      [gegGes(`m = ${p.m} kg, ${l(`h = ${fmt(p.h)} m`)}, α = ${p.al}°, μ = ${fmt(p.mu)}, R = ${p.R} N/mm, g = 9,81 m/s²`, `a) ${v('W_pot')}, b) ${v('W_R')}, c) ${v('v')}, d) Federweg in mm, e) doppelte Masse`), nurBis(b(), 'mass')],
      [`Führe Buch über die Energie: Oben steckt sie in der Höhe. Unterwegs frisst die Reibung einen Teil. Unten steckt der Rest in der Bewegung, am Schluss in der Feder.`, kette(b(), g, 0)],
      [`a) Energie am Start: ${eq(`${v('W_pot')} = ${p.m} kg · 9,81 m/s² · ${fmt(p.h)} m = ${v(`${z1(W)} J`)}`)}`, kette(hebe(b(), `h = ${fmt(p.h)} m`), g, 1, [`W_pot = ${p.m} kg · 9,81 m/s² · ${fmt(p.h)} m`])],
      [`b) Die Reibung wirkt auf dem ganzen Rutschweg, nicht nur auf der Höhe. ${l('h')} liegt α gegenüber, ${l('s')} ist die lange Seite: ${eq(`${l('s')} = ${fmt(p.h)} m : sin ${p.al}° = ${l(`${fmt(s, 3)} m`)}`)}`, kette(b({ s: `s = ${fmt(s, 3)} m` }), g, 2, [`s = ${fmt(p.h)} m : sin ${p.al}°`])],
      [`Reibungskraft: ${eq(`${f('F_R')} = ${fmt(p.mu)} · ${p.m} · 9,81 · cos ${p.al}° = ${f(`${z1(FR)} N`)}`)}. Mal Weg gibt die Reibungsarbeit: ${eq(`${v('W_R')} = ${z1(FR)} N · ${fmt(s, 3)} m = ${v(`${z1(WR)} J`)}`)}`, kette(en(false), g, 3, [`W_R = ${z1(FR)} N · ${fmt(s, 3)} m`])],
      [`Was bleibt unten übrig? ${eq(`${z1(W)} J − ${z1(WR)} J = ${v(`${z1(E2)} J`)}`)}`, kette(en(true), g, 4, [`Rest = ${z1(W)} J − ${z1(WR)} J`])],
      [`c) Dieser Rest ist Bewegungsenergie: ${eq(`${v('W')} = m · ${v('v')}² : 2`)}. Nach ${v('v')} umstellen: ${eq(`${v('v')} = √(2 · ${z1(E2)} J : ${p.m} kg) = ${v(`${z2(vv)} m/s`)}`)}`, kette(b({ s: `s = ${fmt(s, 2)} m`, v: `v = ${z2(vv)} m/s` }), g, 5, [`v = √(2 · ${z1(E2)} J : ${p.m} kg)`])],
      [`d) In der Feder steht das Paket kurz still. Die ganze Energie steckt jetzt in ihr: ${eq(`${v('W')} = R · ${l('s_F')}² : 2`)}. Einheit: ${eq(`R = ${p.R} N/mm = ${fmt(p.R * 1000, 0)} N/m`)}`, hebe(b({ s: `s = ${fmt(s, 2)} m`, v: `v = ${z2(vv)} m/s` }), 'Federweg ?')],
      [`${eq(`${l('s_F')} = √(2 · ${z1(E2)} J : ${fmt(p.R * 1000, 0)} N/m) = ${fmt(sf / 1000, 3)} m = ${l(`${z0(sf)} mm`)}`)}`, kette(b({ s: `s = ${fmt(s, 2)} m`, v: `v = ${z2(vv)} m/s`, f: `Federweg ${z0(sf)} mm` }), g, 6, [`s_F = √(2 · ${z1(E2)} J : ${fmt(p.R * 1000, 0)} N/m)`])],
      [`e) Doppelte Masse: Lageenergie und Reibungsarbeit werden beide doppelt so gross, der Rest auch. Beim Umstellen teilst du aber wieder durch die doppelte Masse. ${v('v')} <b>bleibt gleich</b>.`, () => vergleich([{ n: `Rest bei ${p.m} kg`, v: E2, t: `${z1(E2)} J, v = ${z2(vv)} m/s`, farbe: ORANGE }, { n: `Rest bei ${2 * p.m} kg`, v: 2 * E2, t: `${z1(2 * E2)} J, v = ${z2(vv)} m/s`, farbe: ORANGE }], 'Doppelte Masse, gleiche Geschwindigkeit')],
      [`Kontrolle: Ohne Reibung wäre ${eq(`${v('v')} = √(2 · 9,81 · ${fmt(p.h)}) = ${z2(Math.sqrt(2 * G9 * p.h))} m/s`)}. Mit Reibung muss es weniger sein. ${z2(vv)} m/s passt.`, b({ s: `s = ${fmt(s, 2)} m`, v: `v = ${z2(vv)} m/s`, f: `Federweg ${z0(sf)} mm` })],
    ], { falle: 'Bei der Reibungsarbeit die Höhe h als Weg nehmen. Gerieben wird auf der ganzen Rutsche.' });
  },

  ke15: (p) => {
    const PV = p.P * 1000 * (1 - p.eta), Q = (PV * p.ant * p.t * 60) / 1000, mo = p.V * 0.91, dt = Q / (mo * 2.09), dl = 0.0000119 * p.L * dt, ok = dl < p.sp, pr = fmt(p.ant * 100, 0);
    const g: Glied[] = [['P_V', `${z0(PV)} W`], ['Q', `${z1(Q)} kJ`], ['m', `${fmt(mo, 2)} kg`], ['Δt', `${z1(dt)} K`], ['Δl', `${fmt(dl, 3)} mm`]];
    const lei = (pv: boolean): Bild => () => vergleich([{ n: 'P_1 hinein', v: p.P * 1000, t: `${fmt(p.P * 1000, 0)} W`, farbe: BLAU }, { n: 'P_2 heraus', v: p.P * 1000 * p.eta, t: `${fmt(p.P * 1000 * p.eta, 0)} W`, farbe: GRUEN }, { n: 'Verlust, wird Wärme', v: PV, t: pv ? `${z0(PV)} W` : '?', farbe: ORANGE }], 'Leistung hinein, heraus und Verlust');
    const w = (warm: boolean, t: string): Bild => () => wellenDehnung({ L: `l = ${p.L}`, dl: t, warm });
    return E([
      [gegGes(`P_1 = ${fmt(p.P)} kW, η = ${fmt(p.eta)}, ${pr} % ins Öl, ${p.V} l Öl, t = ${p.t} min, ${l(`l = ${p.L} mm`)}, Spiel ${l(`${fmt(p.sp, 2)} mm`)}`, `a) P_V, b) Q, c) Δt, d) ${l('Δl')}, e) reicht das Loslager?`), w(false, '')],
      [`Bis zur Längenänderung ist es ein weiter Weg: Verlust → Wärme im Öl → Temperatur → Länge. Geh Glied für Glied und schreib jede Einheit dazu.`, kette(lei(false), g, 0)],
      [`a) Von der Leistung kommen ${fmt(p.eta * 100, 0)} % an. Der Rest geht verloren: ${eq(`P_V = ${fmt(p.P * 1000, 0)} W · (1 − ${fmt(p.eta)}) = <b>${z0(PV)} W</b>`)}`, kette(lei(true), g, 1, [`P_V = ${fmt(p.P * 1000, 0)} W · (1 − ${fmt(p.eta)})`])],
      [`b) Watt heisst Joule pro Sekunde. Darum die Zeit in s: ${eq(`${p.t} min = ${fmt(p.t * 60, 0)} s`)}. Ins Öl gehen nur ${pr} %: ${eq(`Q = ${fmt(p.ant)} · ${z0(PV)} W · ${fmt(p.t * 60, 0)} s = ${fmt(Q * 1000, 0)} J = <b>${z1(Q)} kJ</b>`)}`, kette(() => vergleich([{ n: 'ganze Verlustwärme', v: Q / p.ant, t: `${z1(Q / p.ant)} kJ`, farbe: ORANGE }, { n: `ins Öl, ${pr} %`, v: Q, t: `${z1(Q)} kJ`, farbe: '#f7d9a8' }], 'Verlustwärme und Anteil im Öl'), g, 2, [`Q = ${fmt(p.ant)} · ${z0(PV)} W · ${fmt(p.t * 60, 0)} s`])],
      [`c) Zuerst die Masse des Öls. Tabellenbuch, Maschinenöl: ${eq('ρ = 0,91 kg/dm³')} und ${eq('c = 2,09 kJ/(kg · K)')}. 1 l ist 1 dm³: ${eq(`m = ${p.V} dm³ · 0,91 kg/dm³ = ${fmt(mo, 2)} kg`)}`, kette(() => vergleich([{ n: `${p.V} l Wasser`, v: p.V, t: `${p.V} kg`, farbe: BLAU }, { n: `${p.V} l Öl`, v: mo, t: `${fmt(mo, 2)} kg`, farbe: '#f7d9a8' }], 'Öl ist leichter als Wasser'), g, 3, [`m = ${p.V} dm³ · 0,91 kg/dm³`])],
      [`c sagt: So viele kJ braucht 1 kg für 1 K. Darum teilen: ${eq(`Δt = ${z1(Q)} kJ : (${fmt(mo, 2)} kg · 2,09 kJ/(kg · K)) = <b>${z1(dt)} K</b>`)}`, kette(w(true, 'wärmer'), g, 4, [`Δt = ${z1(Q)} : (${fmt(mo, 2)} · 2,09)`])],
      [`d) Die Welle wird gleich viel wärmer und wächst. Tabellenbuch, Stahl: ${eq('α_l = 0,0000119 1/K')}. ${eq(`${l('Δl')} = 0,0000119 · ${p.L} mm · ${z1(dt)} K = ${l(`${fmt(dl, 3)} mm`)}`)}`, kette(w(true, `Δl = ${fmt(dl, 3)} mm`), g, 5, [`Δl = 0,0000119 1/K · ${p.L} mm · ${z1(dt)} K`])],
      [`e) Links hält das Festlager. Die Welle wächst also ganz nach rechts. Platz sind ${fmt(p.sp, 2)} mm, gebraucht werden ${fmt(dl, 3)} mm. Das Loslager <b>${ok ? 'reicht' : 'reicht nicht'}</b>${ok ? '.' : ', die Welle verspannt die Lager.'}`, () => vergleich([{ n: 'Platz im Loslager', v: p.sp, t: `${fmt(p.sp, 2)} mm`, farbe: GRAU }, { n: 'Welle wächst um', v: dl, t: `${fmt(dl, 3)} mm`, farbe: ok ? GRUEN : ORANGE }], 'Platz im Loslager und Längenänderung')],
      [`Kontrolle im Kopf: 1 m Stahl wächst bei 100 K um rund 1,2 mm. Hier: ${eq(`1,2 · ${fmt(p.L / 1000)} · ${fmt(dt / 100, 2)} ≈ ${fmt(1.2 * (p.L / 1000) * +fmt(dt / 100, 2).replace(',', '.'), 2)} mm`)}. Die Grössenordnung stimmt.`, w(true, `Δl = ${fmt(dl, 3)} mm`)],
    ], { falle: 'Die Zeit in Minuten einsetzen. Watt rechnet immer mit Sekunden.' });
  },
};
