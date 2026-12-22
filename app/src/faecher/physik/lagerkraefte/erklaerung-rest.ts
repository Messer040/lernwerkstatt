// Bild-Erklärungen zu l36, l38–l41 (Abwechslung) und l43–l45 (Schwerpunkt, Ersatzkraft, Kippen).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, nurBis, type Bild } from '../../../core/schritte';
import { eq, f, l, m, r as res } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import type { NumAsk } from '../../../core/types';
import { ABWECHSLUNG } from './abwechslung';
import { AP_ABGLEICH } from './ap';
import * as BW from './bilder-abwechslung';
import * as BA from './bilder-ap';
import { ersatz, traegerErkl } from './erklaerung-bild';
import { RB } from './rb';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type P = any;
const T = Object.fromEntries([...RB, ...ABWECHSLUNG, ...AP_ABGLEICH].map((t) => [t.id, t]));
const D = (id: string, p: P): Bild => () => T[id].draw!(p);
const teil = (id: string, p: P) => nurBis(D(id, p), 'bauteil');

export const S_REST: SchrittMap = {
  l36: (p) => traegerErkl({ l: p.l, u: 'kN', ul: 'mm', P: 'A', d: 3, lasten: [{ n: 'F_1', F: p.F1, x: p.l1, arm: 'l_1' }, { n: 'F_2', F: p.F2, x: p.l2, arm: 'l_2' }] }, {
    geg: `${f(`F_1 = ${fmt(p.F1)} kN`)}, ${f(`F_2 = ${fmt(p.F2)} kN`)}, ${l(`l_1 = ${fmt(p.l1)} mm`)}, ${l(`l_2 = ${fmt(p.l2)} mm`)}, ${l(`l = ${fmt(p.l)} mm`)}`, ges: `a) der Ansatz um A, b) ${f('F_B')}, c) ${f('F_A')} in kN`, start: teil('l36', p),
    lesen: [`Im Bild steht zwischen den Lasten ${l(`${fmt(p.l2 - p.l1)} mm`)}. Das ist kein Hebelarm. ${l('l_2')} misst du immer ab A: ${eq(l(`${fmt(p.l1)} + ${fmt(p.l2 - p.l1)} = ${fmt(p.l2)} mm`))}`, hebe(D('l36', p), fmt(p.l2 - p.l1))],
    frei: `Freimachen: zwei Lasten nach unten, zwei Lagerkräfte nach oben. Vier Pfeile, mehr nicht.`,
    dreh: `a) ${m('Drehpunkt')} in A. ${f('F_A')} hat keinen Hebelarm. Sie darf im Ansatz gar nicht vorkommen.`,
    arme: `Jede Kraft bekommt ihren eigenen Hebelarm: ${f('F_1')} mit ${l('l_1')}, ${f('F_2')} mit ${l('l_2')}, ${f('F_B')} mit ${l('l')}. Beide Lasten drehen ${m('↻')}, ${f('F_B')} dreht ${m('↺')}.`,
    extra: { falle: 'Links nur F_B schreiben. Auf beiden Seiten müssen Momente stehen, also F_B · l.' },
  }),

  l38: (p) => {
    const s = p.FA + p.FB, x = (p.FB * p.l) / s, zu = s > p.zul, FA = `F_A = ${fmt(p.FA)} kN`, FB = `F_B = ${fmt(p.FB)} kN`, zul = fmt(p.zul, p.zul === 14.85 ? 2 : 1);
    const b = (G: string, lab: string, P2: 'A' | 'B' = 'A'): Bild => () => ersatz({ l: p.l, lasten: [{ x, lab: G }], A: FA, B: FB, P: P2 ?? undefined, sinn: true, arme: [{ x, lab }, { x: P2 === 'A' ? p.l : 0, lab: `l = ${p.l} mm` }] });
    const G = `F_G = ${fmt(s, 1)} kN`;
    return E([
      [gegGes(`${f(FA)}, ${f(FB)}, ${l(`l = ${p.l} mm`)}, erlaubt ${f(`${zul} kN`)}`, `a) ${f('F_G')}, b) überladen?, c) ${l('x_s')} ab A in mm`), teil('l38', p)],
      [`Die Waagen sind die zwei Lager. Was sie anzeigen, sind ${f('F_A')} und ${f('F_B')}. Du kennst also die Lagerkräfte und suchst die Last. Es ist die gewohnte Rechnung, nur rückwärts.`, D('l38', p)],
      [`a) Die Waagen tragen zusammen das ganze Auto: ${eq(`${f('F_G')} = ${fmt(p.FA)} kN + ${fmt(p.FB)} kN = ${f(`${fmt(s, 1)} kN`)}`)}`, mitZeilen(D('l38', p), [`F_G = ${fmt(p.FA)} kN + ${fmt(p.FB)} kN`, G], { resultat: true })],
      [`b) Vergleichen: ${fmt(s, 1)} kN ist ${zu ? 'mehr' : 'weniger'} als ${zul} kN. Der Wagen ist <b>${zu ? 'überladen' : 'nicht überladen'}</b>.`, mitZeilen(b(G, 'x_s = ?'), [`${fmt(s, 1)} kN ${zu ? '>' : '<'} ${zul} kN`])],
      [`c) ${f('F_G')} greift im Schwerpunkt an, aber wo? ${m('Drehpunkt')} in A, weil ${l('x_s')} dort beginnt. ${f('F_G')} dreht ${m('↻')}, ${f('F_B')} dreht ${m('↺')}: ${eq(`${f('F_G')} · ${l('x_s')} = ${f('F_B')} · ${l('l')}`)}`, hebe(b(G, 'x_s = ?'), 'x_s = ?')],
      [`Durch ${f('F_G')} teilen: ${eq(`${l('x_s')} = ${fmt(p.FB)} kN · ${p.l} mm : ${fmt(s, 1)} kN = ${l(`${fmt(x)} mm`)}`)}`, mitZeilen(b(G, `x_s = ${fmt(x)} mm`), [`x_s = ${fmt(p.FB)} kN · ${p.l} mm : ${fmt(s, 1)} kN`, `x_s = ${fmt(x)} mm`], { resultat: true })],
      [`Kontrolle um B: ${eq(`${fmt(p.FA)} · ${p.l} = ${m(`${fmt(p.FA * p.l)} kN·mm`)}`)} und ${eq(`${fmt(s, 1)} · ${fmt(p.l - Math.round(x))} = ${m(`${fmt(s * (p.l - Math.round(x)))} kN·mm`)}`)}. Praktisch gleich.`, b(G, `${fmt(p.l - Math.round(x))} mm`, 'B')],
      [`Im Bild: Der Schwerpunkt S liegt näher bei B. Dort zeigt die Waage auch mehr an.`, () => T.l38.loesungsbild!(p)!],
    ], { falle: 'Durch eine Achslast teilen statt durch das ganze Gewicht.' });
  },

  l39: (p) => {
    const ll = p.L - p.u - p.v, a = p.L / 2 - p.u;
    const sk = (alles: boolean): Bild => () => BW.skizze({ L: p.L, a: p.u, b: p.L - p.v, s: p.L / 2, A: 'F_A', B: 'F_B', G: `F_G = ${p.FG} N`, masse: [[0, p.u, fmt(p.u), 0], [p.L - p.v, p.L, fmt(p.v), 0], [0, p.L, `${p.L} m`, alles ? 2 : 1], ...(alles ? [[p.u, p.L - p.v, `l = ${fmt(ll)} m`, 1], [p.u, p.L / 2, `a = ${fmt(a)} m`, 0]] as [number, number, string, number][] : [])] }, 'Skizze des Balkens');
    return traegerErkl({ l: ll, u: 'N', ul: 'm', P: 'A', von: -p.u, bis: ll + p.v, lasten: [{ n: 'F_G', F: p.FG, x: a, arm: 'a' }] }, {
      geg: `Balken ${l(`${p.L} m`)}, ${f(`F_G = ${p.FG} N`)}, A steht ${l(`${fmt(p.u)} m`)} vom linken Ende, B ${l(`${fmt(p.v)} m`)} vom rechten Ende`, ges: `a) Abstand ${l('l')}, b) ${f('F_A')}, c) ${f('F_B')}`, start: nurBis(sk(false), 'bauteil'),
      lesen: [`a) Zeichne die Skizze. Zieh von der ganzen Länge beide Überstände ab: ${eq(l(`l = ${p.L} m − ${fmt(p.u)} m − ${fmt(p.v)} m = ${fmt(ll)} m`))}`, mitZeilen(sk(false), [`l = ${p.L} m − ${fmt(p.u)} m − ${fmt(p.v)} m`, `l = ${fmt(ll)} m`], { resultat: true })],
      frei: `Der Balken ist gleichmässig. Sein Gewicht wirkt in der Mitte, bei ${l(`${fmt(p.L / 2)} m`)}. Die Schultern A und B drücken nach oben.`,
      dreh: `${m('Drehpunkt')} in A. Der Hebelarm von ${f('F_G')} beginnt bei A, nicht am Balkenende: ${eq(l(`a = ${fmt(p.L / 2)} m − ${fmt(p.u)} m = ${fmt(a)} m`))}`,
      schluss: [`B steht näher beim Schwerpunkt und trägt mehr. Im Bild siehst du es: ${l(`${fmt(ll - a)} m`)} bis B, ${l(`${fmt(a)} m`)} bis A.`, sk(true)],
      extra: { falle: 'Jedem die Hälfte geben. Das gilt nur, wenn beide gleich weit vom Schwerpunkt stehen.', alltag: 'Wer beim Möbeltragen fast in der Mitte anfasst, hat das meiste Gewicht.' },
    });
  },

  l40: (p) => {
    const ms = (T.l40.asks!(p)[0] as NumAsk).v, name = [160, 180, 200, 240, 270, 300][p.i], FG = ms * p.L * 9.81, ll = p.L - p.u, FB = (FG * p.L / 2 + p.F * p.L) / ll, FA = FG + p.F - FB, h = p.L / 2, Gl = `F_G = ${fmt(FG)} N`;
    const nur = (t: string): Bild => nurBis(() => BW.skizze({ L: p.L, a: 0, b: ll, s: h, A: '', B: '', G: '', masse: [[0, p.L, t, 0]] }, 'Träger mit Länge'), 'mass');
    const b = (A: string, B: string, P2: 'A' | 'B' | null = 'A'): Bild => () => ersatz({ l: ll, lasten: [{ x: h, lab: Gl }, { x: p.L, lab: `F = ${p.F} N` }], A, B, P: P2 ?? undefined, sinn: true, arme: P2 === 'A' ? [{ x: h, lab: `L : 2 = ${fmt(h)} m` }, { x: ll, lab: `l = ${fmt(ll)} m` }, { x: p.L, lab: `L = ${p.L} m` }] : P2 === 'B' ? [{ x: h, lab: `${fmt(ll - h)} m` }, { x: p.L, lab: `${fmt(p.u)} m` }, { x: 0, lab: `l = ${fmt(ll)} m` }] : undefined });
    const FAr = Math.round(FA);
    return E([
      [gegGes(`IPE ${name}, ${l(`L = ${p.L} m`)}, B steht ${l(`${fmt(p.u)} m`)} vor dem rechten Ende, ${f(`F = ${p.F} N`)} am Ende`, `a) m′ in kg/m, b) ${f('F_G')}, c) ${f('F_B')}, d) ${f('F_A')} in N`), nurBis(nur(''), 'bauteil')],
      [`a) Das Gewicht steht nicht im Text. Im Tabellenbuch suchst du «Mittelbreite I-Träger (IPE)», Zeile ${name}, Spalte m′: ${eq(`<b>${fmt(ms, 1)} kg/m</b>`)}. So viel wiegt <b>1 Meter</b>.`, mitZeilen(nurBis(nur(''), 'bauteil'), [`m′ = ${fmt(ms, 1)} kg/m`, `1 m Träger wiegt ${fmt(ms, 1)} kg`])],
      [`b) Der Träger hat ${p.L} m. Also mal Länge, dann mal g: ${eq(`${f('F_G')} = ${fmt(ms, 1)} kg/m · ${p.L} m · 9,81 m/s² = ${f(`${fmt(FG)} N`)}`)}`, mitZeilen(nur(`L = ${p.L} m`), [`F_G = ${fmt(ms, 1)} kg/m · ${p.L} m · 9,81 m/s²`, Gl], { resultat: true })],
      [`Jetzt die Skizze: ${f('F_G')} greift in der Mitte des ganzen Trägers an, bei ${l(`${fmt(h)} m`)}. Das Kabel hängt ganz aussen. B steht bei ${eq(l(`l = ${p.L} m − ${fmt(p.u)} m = ${fmt(ll)} m`))}`, b('F_A', 'F_B', null)],
      [`c) ${m('Drehpunkt')} in A. Beide Lasten drehen ${m('↻')}, ${f('F_B')} hält ${m('↺')}: ${eq(`${f('F_B')} · ${l('l')} = ${f('F_G')} · ${l('L : 2')} + ${f('F')} · ${l('L')}`)}`, b('F_A', 'F_B')],
      [`Einsetzen: ${eq(`${f('F_B')} = (${fmt(FG)} N · ${fmt(h)} m + ${p.F} N · ${p.L} m) : ${fmt(ll)} m = ${f(`${fmt(FB)} N`)}`)}`, mitZeilen(b('F_A', `F_B = ${fmt(FB)} N`), [`F_B = ${fmt(FG * h + p.F * p.L)} N·m : ${fmt(ll)} m`, `F_B = ${fmt(FB)} N`], { resultat: true })],
      [`d) ↑F = ↓F: ${eq(`${f('F_A')} = ${fmt(FG)} N + ${p.F} N − ${fmt(FB)} N = ${f(`${fmt(FA)} N`)}`)}`, mitZeilen(b(`F_A = ${fmt(FA)} N`, `F_B = ${fmt(FB)} N`, null), [`F_A = ${fmt(FG + p.F)} N − ${fmt(FB)} N`, `F_A = ${fmt(FA)} N`], { resultat: true })],
      [`Kontrolle um B: ${eq(`${fmt(FAr)} · ${fmt(ll)} + ${p.F} · ${fmt(p.u)} = ${m(`${fmt(FAr * ll + p.F * p.u)} N·m`)}`)} und ${eq(`${fmt(FG)} · ${fmt(ll - h)} = ${m(`${fmt(Math.round(FG) * (ll - h))} N·m`)}`)}. Gleich, bis auf die Rundung.`, b(`F_A = ${fmt(FA)} N`, `F_B = ${fmt(FB)} N`, 'B')],
    ], { falle: 'F_G in die Mitte zwischen die Lager setzen. Der Schwerpunkt liegt in der Mitte des ganzen Trägers.' });
  },

  l41: (p) => {
    const FB = (p.FG * p.x) / p.l, FA = p.FG - FB, z = (v: number) => fmt(v, 2), nr = (a: string) => p.o.indexOf(a) + 1, u = 0.35;
    const sk = (a: string): Bild => () => { const xs = a === 'mass' ? p.l - p.x : p.x; return BW.skizze({ L: p.l + 2 * u, a: u, b: u + p.l, s: u + xs, A: 'F_A', B: 'F_B', G: 'F_G', Bunten: a === 'pfeil', masse: [a === 'mass' ? [u + xs, u + p.l, z(p.x), 0] : [u, u + xs, z(p.x), 0], [u, u + p.l, fmt(p.l), 1]] }, `Skizze ${nr(a)}`); };
    const b = (A: string, B: string, P2: 'A' | 'B' | null = 'A'): Bild => () => ersatz({ l: p.l, lasten: [{ x: p.x, lab: `F_G = ${fmt(p.FG)} kN` }], A, B, P: P2 ?? undefined, sinn: true, arme: P2 ? [{ x: p.x, lab: P2 === 'A' ? `a = ${z(p.x)} m` : `${z(p.l - p.x)} m` }, { x: P2 === 'A' ? p.l : 0, lab: `l = ${fmt(p.l)} m` }] : undefined });
    return E([
      [gegGes(`${f(`F_G = ${fmt(p.FG)} kN`)}, ${l(`l = ${fmt(p.l)} m`)}, S liegt ${l(`${z(p.x)} m`)} hinter A`, `a) richtige Skizze, b) ${f('F_A')}, c) ${f('F_B')} in kN`), D('l41', p)],
      [`Prüfe zuerst die Pfeile. In Skizze ${nr('pfeil')} zeigt ${f('F_B')} nach unten. Die Strasse kann ein Rad aber nur nach oben drücken. Diese Skizze ist falsch.`, hebe(sk('pfeil'), 'F_B')],
      [`Prüfe dann die Masse. In Skizze ${nr('mass')} beginnt ${l(`${z(p.x)} m`)} bei der Hinterachse B. Im Text steht aber: hinter der <b>Vorderachse A</b>. Auch falsch.`, hebe(sk('mass'), z(p.x))],
      [`a) Skizze ${nr('ok')} stimmt: Beide Achsen drücken nach oben, und ${l(`${z(p.x)} m`)} beginnt bei A. Mit ihr rechnest du weiter.`, sk('ok')],
      [`${m('Drehpunkt')} in A, denn von dort ist der Schwerpunkt bemasst: ${eq(`${f('F_B')} · ${l('l')} = ${f('F_G')} · ${l('a')}`)}`, b('F_A', 'F_B')],
      [`c) ${eq(`${f('F_B')} = ${fmt(p.FG)} kN · ${z(p.x)} m : ${fmt(p.l)} m = ${f(`${z(FB)} kN`)}`)}`, mitZeilen(b('F_A', `F_B = ${z(FB)} kN`), [`F_B = ${fmt(p.FG)} kN · ${z(p.x)} m : ${fmt(p.l)} m`, `F_B = ${z(FB)} kN`], { resultat: true })],
      [`b) Vorne bleibt der Rest: ${eq(`${f('F_A')} = ${fmt(p.FG)} kN − ${z(FB)} kN = ${f(`${z(FA)} kN`)}`)}`, mitZeilen(b(`F_A = ${z(FA)} kN`, `F_B = ${z(FB)} kN`, null), [`F_A = ${fmt(p.FG)} kN − ${z(FB)} kN`, `F_A = ${z(FA)} kN`], { resultat: true })],
      [`Kontrolle um B: ${eq(`${fmt(p.FG)} kN · ${z(p.l - p.x)} m : ${fmt(p.l)} m = ${f(`${z(FA)} kN`)}`)}. Gleich. Der Schwerpunkt liegt näher bei A, also trägt die Vorderachse mehr.`, b(`F_A = ${z(FA)} kN`, `F_B = ${z(FB)} kN`, 'B')],
    ], { test: 'Bei Skizzen zuerst die Pfeilrichtungen prüfen, dann den Anfang jedes Masses.' });
  },

  l43: (p) => {
    const s = p.F1 + p.F2, a = (p.F2 * p.l) / s, F1 = `F_1 = ${fmt(p.F1)} kN`, F2 = `F_2 = ${fmt(p.F2)} kN`;
    const b = (F: string, al: string): Bild => () => BA.ersatzkraft(a / p.l, { F1, F2: `${fmt(p.F2)} kN`, F, l: String(p.l), a: al });
    const zwei: Bild = () => ersatz({ l: p.l, lasten: [{ x: 0, lab: F1 }, { x: p.l, lab: F2 }], A: '', B: '', ohneA: true, ohneB: true, namen: ['', ''], P: 'A', sinn: true, arme: [{ x: p.l, lab: `l = ${p.l} mm` }] });
    const eine = (al: string): Bild => () => ersatz({ l: p.l, bis: p.l, lasten: [{ x: a, lab: `F_r = ${fmt(s)} kN` }], A: '', B: '', ohneA: true, ohneB: true, namen: ['', ''], P: 'A', sinn: true, arme: [{ x: a, lab: al }] });
    return E([
      [gegGes(`${f(F1)} links, ${f(F2)} rechts, ${l(`l = ${p.l} mm`)}`, `a) ${res('F_r')} in kN, b) ${l('a')} ab ${f('F_1')} in mm, c) die Regel`), () => ersatz({ l: p.l, lasten: [{ x: 0, lab: F1 }, { x: p.l, lab: F2 }], A: '', B: '', ohneA: true, ohneB: true, namen: ['', ''] })],
      [`Was heisst «gleiche Wirkung»? Zwei Dinge müssen stimmen: Die Platte wird <b>gleich stark gedrückt</b>, und sie wird <b>gleich stark gedreht</b>. Das gibt zwei Rechnungen.`, b('F_r = ?', 'a = ?')],
      [`a) Gleich stark gedrückt: Beide zeigen nach unten, also zusammenzählen. ${eq(`${res('F_r')} = ${fmt(p.F1)} kN + ${fmt(p.F2)} kN = ${res(`${fmt(s, 1)} kN`)}`)}`, mitZeilen(b(`F_r = ${fmt(s)} kN`, 'a = ?'), [`F_r = ${fmt(p.F1)} kN + ${fmt(p.F2)} kN`, `F_r = ${fmt(s, 1)} kN`], { resultat: true })],
      [`b) Gleich stark gedreht: Leg den ${m('Drehpunkt')} auf ${f('F_1')}. Dann dreht nur noch ${f('F_2')}: ${eq(`${f(`${fmt(p.F2)} kN`)} · ${l(`${p.l} mm`)} = ${m(`${fmt(p.F2 * p.l)} kN·mm`)}`)}`, mitZeilen(zwei, [`F_2 · l = ${fmt(p.F2 * p.l)} kN·mm`])],
      [`Der einzelne Zylinder muss genau dieses Moment machen: ${eq(`${res('F_r')} · ${l('a')} = ${m(`${fmt(p.F2 * p.l)} kN·mm`)}`)}. Gesucht ist sein Hebelarm ${l('a')}.`, hebe(eine('a = ?'), 'a = ?')],
      [`Durch ${res('F_r')} teilen: ${eq(`${l('a')} = ${fmt(p.F2)} kN · ${p.l} mm : ${fmt(s, 1)} kN = ${l(`${fmt(a, 0)} mm`)}`)}`, mitZeilen(eine(`a = ${fmt(a, 0)} mm`), [`a = ${fmt(p.F2)} kN · ${p.l} mm : ${fmt(s, 1)} kN`, `a = ${fmt(a, 0)} mm`], { resultat: true })],
      [`c) Schau ins Bild: ${res('F_r')} liegt <b>näher bei der grösseren Kraft</b> ${f('F_2')}. Kontrolle um ${res('F_r')}: ${eq(`${fmt(p.F1)} · ${fmt(a, 0)} ≈ ${fmt(p.F2)} · ${fmt(p.l - a, 0)}`)}, also ${m(`${fmt(p.F1 * Math.round(a), 0)}`)} und ${m(`${fmt(p.F2 * Math.round(p.l - a), 0)} kN·mm`)}.`, b(`F_r = ${fmt(s)} kN`, `a = ${fmt(a, 0)}`)],
    ], { alltag: 'Du trägst zwei Taschen an einer Stange: Fass näher bei der schweren Tasche an, dann bleibt die Stange waagrecht.' });
  },

  l44: (p) => {
    const xs = (p.w * p.l) / p.m, rest = p.m - p.w, FA = rest * 9.81, w = fmt(p.w, 2), mm = fmt(p.m), re = fmt(rest, 2);
    const b = (G: string, lab: string, A: string, B: string, P2: 'A' | 'B' | null = 'A'): Bild => () => ersatz({ l: p.l, lasten: [{ x: xs, lab: G }], A, B, P: P2 ?? undefined, sinn: true, arme: P2 ? [{ x: xs, lab }, { x: P2 === 'A' ? p.l : 0, lab: `l = ${p.l} mm` }] : undefined });
    return E([
      [gegGes(`Waage bei B: ${w} kg, ganze Stange m = ${mm} kg, ${l(`l = ${p.l} mm`)}`, `a) ${l('x_s')} ab A, b) ${f('F_A')} in N, c) Anzeige nach dem Umdrehen`), teil('l44', p)],
      [`Die Stange liegt auf zwei Schneiden. Das ist ein Träger auf zwei Lagern. Die Waage misst, was bei B aufliegt: ${w} kg von ${mm} kg.`, D('l44', p)],
      [`a) Das Gewicht der Stange wirkt im Schwerpunkt S. Seine Lage ist gesucht. ${m('Drehpunkt')} in A: ${eq(`${f('F_G')} · ${l('x_s')} = ${f('F_B')} · ${l('l')}`)}`, hebe(b(`${mm} kg · g`, 'x_s = ?', 'F_A', `${w} kg · g`), 'x_s = ?')],
      [`Auf beiden Seiten steht g. Es kürzt sich, du kannst mit kg rechnen: ${eq(`${l('x_s')} = ${w} kg · ${p.l} mm : ${mm} kg = ${l(`${fmt(xs)} mm`)}`)}`, mitZeilen(b(`${mm} kg · g`, `x_s = ${fmt(xs)} mm`, 'F_A', `${w} kg · g`), [`x_s = ${w} kg · ${p.l} mm : ${mm} kg`, `x_s = ${fmt(xs)} mm`], { resultat: true })],
      [`b) A trägt, was die Waage nicht zeigt: ${eq(`${mm} kg − ${w} kg = ${re} kg`)}. Als Kraft: ${eq(`${f('F_A')} = ${re} kg · 9,81 m/s² = ${f(`${fmt(FA)} N`)}`)}`, mitZeilen(b(`${mm} kg · g`, '', `F_A = ${fmt(FA)} N`, `${w} kg · g`, null), [`F_A = ${re} kg · 9,81 m/s²`, `F_A = ${fmt(FA)} N`], { resultat: true })],
      [`c) Umgedreht liegt das kleine Auge auf der Waage. Jedes Auge trägt weiterhin gleich viel. Die Waage zeigt jetzt den Teil von A: ${eq(`<b>${re} kg</b>`)}`, () => ersatz({ l: p.l, lasten: [{ x: p.l - xs, lab: `${mm} kg · g` }], A: `${w} kg · g`, B: `Waage: ${re} kg`, namen: ['gross', 'klein'] })],
      [`Kontrolle um B: ${eq(`${re} kg · ${p.l} mm = ${fmt(rest * p.l)}`)} und ${eq(`${mm} kg · ${fmt(p.l - xs)} mm = ${fmt(p.m * (p.l - xs))}`)}. Gleich. S liegt näher beim grossen, schweren Auge. Das passt.`, () => T.l44.loesungsbild!(p)!],
    ], { falle: 'Bei b) die Kilogramm stehen lassen. Gefragt ist eine Kraft in N, also mal g.' });
  },

  l45: (p) => {
    const M2 = p.G2 * 3.3, M3 = p.G3 * 4.2, M4 = p.G4 * 1.5, H = M2 + M3 + M4, MF = p.F * 4, FA = (H - p.G1 - MF) / 3, S = p.F + p.G1 + p.G2 + p.G3 + p.G4, FB = S - FA, Fk = (H - p.G1) / 4;
    const links: Bild = () => ersatz({ l: 3, bis: 7, lasten: [{ x: -1.2, lab: 'F_G3' }, { x: -0.3, lab: 'F_G2' }, { x: 1.5, lab: 'F_G4' }], A: '', B: 'F_B', ohneA: true, namen: ['', 'B'], P: 'B', sinn: false, arme: [{ x: 1.5, lab: '1,5 m' }, { x: -0.3, lab: '3,3 m' }, { x: -1.2, lab: '4,2 m' }] });
    const rechts = (F: string, A: string | null, B = 'F_B'): Bild => () => ersatz({ l: 3, von: -1.2, lasten: [{ x: 4, lab: 'F_G1' }, { x: 7, lab: F }], A: A ?? '', B, ohneA: A === null, P: 'B', arme: [{ x: 4, lab: '1 m' }, { x: 7, lab: '4 m' }, ...(A === null ? [] : [{ x: 0, lab: '3 m' }])] });
    const lab = `F = ${p.F} kN`, k = (o: object = {}): Bild => () => BA.drehkran({ F: `${p.F} kN`, ...o });
    return E([
      [gegGes(`${f(`F_G1 = ${p.G1} kN`)}, ${f(`F_G2 = ${p.G2} kN`)}, ${f(`F_G3 = ${p.G3} kN`)}, ${f(`F_G4 = ${p.G4} kN`)}, ${f(lab)}`, `a) ${f('F_A')}, b) ${f('F_B')}, c) Kipplast, d) was gefährlich ist`), teil('l45', p)],
      [`Wenn der Kran kippt, dann nach rechts über die Achse B. Teile die Gewichte: Alles links von B <b>hält</b>, alles rechts von B <b>kippt</b>.`, k()],
      [`Die Haltenden mit ${m('Drehpunkt')} B. Miss ab B, nicht ab A: Fahrgestell ${eq(l('3 − 1,5 = 1,5 m'))}, Drehwerk ${eq(l('3 + 0,3 = 3,3 m'))}, Gegengewicht ${eq(l('3 + 1,2 = 4,2 m'))}. Alle drehen ${m('↺')}.`, links],
      [`Haltendes Moment: ${eq(`${p.G2} · 3,3 + ${p.G3} · 4,2 + ${p.G4} · 1,5 = ${m(`${fmt(H)} kN·m`)}`)}`, mitZeilen(links, [`hält: ${fmt(M2)} + ${fmt(M3)} + ${fmt(M4)} = ${fmt(H)} kN·m`])],
      [`Die Kippenden: Ausleger mit ${l('1 m')}, Last mit ${l('4 m')} ab B. Zusammen ${eq(`${p.G1} · 1 + ${p.F} · 4 = ${m(`${fmt(p.G1 + MF)} kN·m`)}`)}. Sie drehen ${m('↻')}.`, mitZeilen(rechts(lab, null), [`kippt: ${p.G1} + ${MF} = ${fmt(p.G1 + MF)} kN·m`])],
      [`a) Den Überschuss fängt die Achse A mit ihrem Hebelarm ${l('3 m')} auf: ${eq(`${f('F_A')} = (${fmt(H)} − ${fmt(p.G1 + MF)}) kN·m : 3 m = ${f(`${fmt(FA)} kN`)}`)}`, mitZeilen(rechts(lab, `F_A = ${fmt(FA)} kN`), [`F_A = ${fmt(H - p.G1 - MF)} kN·m : 3 m`, `F_A = ${fmt(FA)} kN`], { resultat: true })],
      [`b) Beide Achsen tragen alles zusammen, das sind ${f(`${S} kN`)}: ${eq(`${f('F_B')} = ${S} kN − ${fmt(FA)} kN = ${f(`${fmt(FB)} kN`)}`)}`, mitZeilen(k({ FA: `${fmt(FA)} kN`, FB: `${fmt(FB)} kN` }), [`F_B = ${S} kN − ${fmt(FA)} kN`, `F_B = ${fmt(FB)} kN`], { resultat: true })],
      [`c) Woran erkennst du den Kippbeginn? Die Räder A heben gerade ab, also ${eq(`${f('F_A')} = 0`)}. Dann muss die Last allein den ganzen Überschuss brauchen: ${eq(`${f('F')} · ${l('4 m')} = (${fmt(H)} − ${p.G1}) kN·m`)}`, rechts('F = ?', 'F_A = 0')],
      [`${eq(`${f('F')} = ${fmt(H - p.G1)} kN·m : 4 m = ${f(`${fmt(Fk)} kN`)}`)}. Warnung: So viel darf nie am Haken hängen. Erlaubt ist nur der Wert der Traglasttabelle.`, mitZeilen(rechts(`F = ${fmt(Fk)} kN`, 'F_A = 0'), [`F = ${fmt(H - p.G1)} kN·m : 4 m`, `F = ${fmt(Fk)} kN`], { resultat: true })],
      [`d) Das grösste haltende Moment macht das Gegengewicht: ${m(`${fmt(M3)} kN·m`)}. Wird es leichter, hält weniger dagegen. Gefährlich ist also <b>ein leichteres Gegengewicht</b>.`, mitZeilen(hebe(links, 'F_G3'), [`F_G3 · 4,2 m = ${fmt(M3)} kN·m`])],
      [`Kontrolle um A: ${eq(`${f('F_B')} = (${p.G1} · 4 + ${p.F} · 7 + ${p.G4} · 1,5 − ${p.G2} · 0,3 − ${p.G3} · 1,2) : 3 = ${f(`${fmt((p.G1 * 4 + p.F * 7 + M4 - p.G2 * 0.3 - p.G3 * 1.2) / 3)} kN`)}`)}. Gleich wie b).`, k({ FA: `${fmt(FA)} kN`, FB: `${fmt(FB)} kN` })],
    ], { falle: 'Die Masse aus dem Bild direkt nehmen. Sie beginnen bei A, der Drehpunkt ist aber B.' });
  },
};
