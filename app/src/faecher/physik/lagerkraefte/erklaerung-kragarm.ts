// Bild-Erklärungen zu «Last ausserhalb der Lager» (l16–l23, l35).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, nurBis, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { ersatz, traegerErkl, wippe, type Tr } from './erklaerung-bild';
import { KRAGARM } from './kragarm';
import { RB } from './rb';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type P = any;
const T = Object.fromEntries([...KRAGARM, ...RB].map((t) => [t.id, t]));
const D = (id: string, p: P): Bild => () => T[id].draw!(p);
const teil = (id: string, p: P) => nurBis(D(id, p), 'bauteil');

/** l18 und l19: Fahrzeug mit Last hinter der Hinterachse. */
const fahrzeug = (id: string, p: P, u: string, d: number | undefined, w: { was: string; last: string; vorn: string; hinten: string; schluss: string }) =>
  traegerErkl({ l: p.l, u, ul: 'mm', P: 'B', d, lasten: [{ n: 'F_1', F: p.F1, x: p.l - p.d, arm: 'l_1' }, { n: 'F_2', F: p.F2, x: p.l + p.c, arm: 'l_2' }] }, {
    geg: `${f(`F_1 = ${p.F1} ${u}`)}, ${l(`l_1 = ${p.d} mm`)} vor B, ${f(`F_2 = ${p.F2} ${u}`)}, ${l(`l_2 = ${p.c} mm`)} hinter B, ${l(`l = ${p.l} mm`)}`, ges: `${f('F_A')} (${w.vorn}) und ${f('F_B')} (${w.hinten}) in ${u}`, start: teil(id, p),
    lesen: [`${w.last} hängt hinter dem ${w.hinten === 'Hinterrad' ? 'Hinterrad' : 'hinteren Lager'} B. Das ist ausserhalb der Lager. Merke dir das für den Drehsinn.`, hebe(D(id, p), `${p.c}`)],
    frei: `Ersatzbild: ${w.was} ist der Träger. Die Räder A und B sind die Lager. Rechts steht der Träger über.`,
    dreh: `${m('Drehpunkt')} in B. Beide Lasten sind ab B bemasst, und ${f('F_B')} fällt weg.`,
    arme: `${f('F_1')} liegt links von B und dreht ${m('↺')}. ${f('F_2')} liegt rechts von B und dreht ${m('↻')}, gleich wie ${f('F_A')}. Darum hilft ${f('F_2')} mit und entlastet A.`,
    schluss: [w.schluss],
    extra: { falle: 'Die Momente von F_1 und F_2 zusammenzählen. Sie drehen gegeneinander, also abziehen.' },
  });

export const S_KRAGARM: SchrittMap = {
  l16: (p) => traegerErkl({ l: p.l, u: 'kN', ul: 'mm', P: 'A', lasten: [{ n: 'F', F: p.F, x: p.c, arm: '(l + c)' }] }, {
    geg: `${f(`F = ${p.F} kN`)}, ${l(`l = ${p.l} mm`)}, ${l(`c = ${p.c - p.l} mm`)}`, ges: `a) ${f('F_B')}, b) Betrag von ${f('F_A')}, c) Richtung von ${f('F_A')}`, start: teil('l16', p),
    lesen: [`c) Die Last steht rechts von B, also ausserhalb. Ohne Lager A würde der Träger wie eine Wippe um B kippen. A muss ihn darum <b>nach unten</b> halten.`, () => wippe({ l: p.l, c: p.c - p.l, F: `F = ${p.F} kN` })],
    frei: `Freimachen: ${f('F_A')} zeichnest du jetzt nach unten, ${f('F_B')} nach oben.`,
    dreh: `${m('Drehpunkt')} in A. ${f('F_A')} fällt weg. Der Hebelarm der Last geht von A bis ganz aussen: ${eq(l(`l + c = ${p.l} mm + ${p.c - p.l} mm = ${p.c} mm`))}`,
    schluss: [`Auffällig: ${f('F_B')} ist grösser als die Last. B trägt die Last und dazu die Haltekraft von A.`],
    extra: { falle: 'Nur den Überstand c als Hebelarm nehmen. Ab dem Drehpunkt A gemessen ist es l + c.', alltag: 'Sitzt du ganz am Ende einer Bank, hebt das andere Ende ab.' },
  }),

  l17: (p) => traegerErkl({ l: p.a, lN: 'a', u: 'N', ul: 'm', P: 'A', lasten: [{ n: 'F', F: p.F, x: p.L, arm: 'L' }] }, {
    geg: `${f(`F = ${p.F} N`)}, ${l(`L = ${fmt(p.L)} m`)}, ${l(`a = ${fmt(p.a)} m`)}`, ges: `a) ${f('F_B')}, b) Betrag von ${f('F_A')} in N, c) drückt oder zieht die Verschraubung?`, start: teil('l17', p),
    lesen: [`c) Die Person steht weit rechts von der Stütze B. Das Brett will um B kippen und bei A hochklappen. Die Verschraubung <b>zieht das Brett nach unten</b>.`, D('l17', p)],
    frei: `Freimachen: Das Brett wird zur Linie. Die Stütze drückt mit ${f('F_B')} nach oben. Die Schraube zieht mit ${f('F_A')} nach unten.`,
    dreh: `${m('Drehpunkt')} in A. Dort beginnen beide Masse. ${f('F_A')} fällt weg.`,
    schluss: [`Zum Staunen: Die Stütze trägt ${eq(`${fmt(p.L)} : ${fmt(p.a)} = ${fmt(p.L / p.a)}`)}-mal das Gewicht der Person. Ein Lager kann mehr tragen als die Last.`],
    extra: { falle: 'Meinen, die Stütze trägt nur die Person. Sie trägt auch noch den Zug der Verschraubung.' },
  }),

  l18: (p) => fahrzeug('l18', p, 'kN', 3, { was: 'Das Fahrzeug', last: 'Der Container', vorn: 'Vorderräder', hinten: 'Hinterräder', schluss: `Der Container entlastet die Vorderräder. Warnung: Ist er zu schwer, wird ${f('F_A')} = 0 und das Fahrzeug kippt. Darum gibt es Traglasttabellen.` }),
  l19: (p) => fahrzeug('l19', p, 'N', undefined, { was: 'Das Velo', last: 'Das Gepäck', vorn: 'Vorderrad', hinten: 'Hinterrad', schluss: `Ohne Gepäck wäre ${eq(`${f('F_A')} = ${p.F1} · ${p.d} : ${p.l} = ${f(`${fmt((p.F1 * p.d) / p.l)} N`)}`)}. Mit Gepäck ist es weniger. Das Vorderrad wird leicht und lenkt schlechter.` }),

  l20: (p) => {
    const x = p.l + p.c;
    return traegerErkl({ l: p.l, u: 'kN', ul: 'mm', P: 'A', lasten: [{ n: 'F_1', F: p.F1, x: p.a, arm: 'l_1' }, { n: 'F_2', F: p.F2, x, arm: 'l_2' }] }, {
      geg: `${f(`F_1 = ${p.F1} kN`)}, ${l(`${p.a} mm`)} ab A, ${f(`F_2 = ${p.F2} kN`)}, ${l(`c = ${p.c} mm`)} ab B, ${l(`l = ${p.l} mm`)}`, ges: `den Fehler, dann ${f('F_A')} und ${f('F_B')} in kN`, start: teil('l20', p),
      lesen: [`Prüfe Zeile 2 der Lösung. Bei ${f('F_2')} steht der Hebelarm ${l(`${p.c} mm`)}. Dieses Mass beginnt aber bei B. Der Drehpunkt liegt in A. <b>Hier ist der Fehler.</b>`, hebe(D('l20', p), `c = ${p.c}`)],
      frei: `Zeichne das Ersatzbild selbst. ${f('F_2')} steht rechts vom Lager B, also ausserhalb.`,
      dreh: `${m('Drehpunkt')} in A. Der richtige Hebelarm von ${f('F_2')} geht von A über B hinaus: ${eq(l(`l_2 = ${p.l} mm + ${p.c} mm = ${x} mm`))}`,
      extra: { falle: 'Den Hebelarm ab dem nächsten Lager messen statt ab dem Drehpunkt.', test: 'Schreib bei jedem Hebelarm dazu, wo er beginnt. Dann siehst du solche Fehler sofort.' },
    });
  },

  l21: (p) => {
    const FB2 = p.FL + p.F - p.S, x2 = (FB2 * p.l - p.FL * p.xL) / p.F, M = FB2 * p.l, ML = p.FL * p.xL;
    const t: Tr = { l: p.l, u: 'N', ul: 'm', P: 'A', dx: 2, lasten: [{ n: 'F_L', F: p.FL, x: p.xL, arm: 'l_L' }, { n: 'F', F: p.F, x: p.x, arm: 'x' }] };
    const e = traegerErkl(t, {
      geg: `${f(`F_L = ${p.FL} N`)}, ${l(`l_L = ${fmt(p.xL)} m`)}, ${f(`F = ${p.F} N`)}, ${l(`x = ${fmt(p.x)} m`)}, ${l(`l = ${fmt(p.l)} m`)}`, ges: `a) ${f('F_A')}, b) ${f('F_B')}, c) ${l('x')} für ${f(`F_A = ${p.S} N`)}`, start: teil('l21', p),
      lesen: [`Der Anhänger hat zwei Lager: die Kupplung A und die Achse B. Zwei Gewichte drücken nach unten: der leere Anhänger und die Ladung.`, D('l21', p)],
      frei: 'Der Anhänger wird zum Träger.', dreh: `${m('Drehpunkt')} in der Kupplung A, denn alle Masse beginnen dort. ${f('F_A')} fällt weg.`, kurz: true,
    });
    const b = (lab: string, B: string) => () => ersatz({ l: p.l, lasten: [{ x: p.xL, lab: `F_L = ${p.FL} N` }, { x: x2, lab: `F = ${p.F} N` }], A: `F_A = ${p.S} N`, B, P: 'A', sinn: true, arme: [{ x: p.xL, lab: `${fmt(p.xL)} m` }, { x: x2, lab }, { x: p.l, lab: `l = ${fmt(p.l)} m` }] });
    e.schritte.push(
      { cap: `c) Jetzt umgekehrt: ${f(`F_A = ${p.S} N`)} ist verlangt. Alle Kräfte zusammen geben ${f('F_B')}: ${eq(`${f('F_B')} = ${p.FL} N + ${p.F} N − ${p.S} N = ${f(`${fmt(FB2)} N`)}`)}`, bild: hebe(b('x = ?', `F_B = ${fmt(FB2)} N`), `F_A = ${p.S} N`) },
      { cap: `Gleicher Ansatz um A, aber ${l('x')} ist gesucht: ${eq(`${f('F')} · ${l('x')} = ${f('F_B')} · ${l('l')} − ${f('F_L')} · ${l('l_L')}`)}. Dann durch ${f('F')} teilen.`, bild: mitZeilen(b('x = ?', `F_B = ${fmt(FB2)} N`), ['x = (F_B · l − F_L · l_L) : F']) },
      { cap: `Einsetzen: ${eq(`${l('x')} = (${m(fmt(M))} − ${m(fmt(ML))}) N·m : ${f(`${p.F} N`)} = ${l(`${fmt(x2, 2)} m`)}`)}`, bild: mitZeilen(b(`x = ${fmt(x2, 2)} m`, `F_B = ${fmt(FB2)} N`), [`x = ${fmt(M - ML)} N·m : ${p.F} N`, `x = ${fmt(x2, 2)} m`], { resultat: true }) },
      { cap: `Kontrolle: ${eq(`${p.FL} · ${fmt(p.xL)} + ${p.F} · ${fmt(x2, 2)} = ${m(`${fmt(ML + p.F * +x2.toFixed(2))} N·m`)}`)} und ${eq(`${fmt(FB2)} · ${fmt(p.l)} = ${m(`${fmt(M)} N·m`)}`)}. Das passt. Warnung: Zu wenig Stützlast lässt den Anhänger schlingern.`, bild: b(`x = ${fmt(x2, 2)} m`, `F_B = ${fmt(FB2)} N`) },
    );
    return { ...e, falle: 'Bei c) das Moment des leeren Anhängers vergessen.', alltag: 'Ladung weiter vorne drückt mehr auf die Kupplung. Ladung hinter der Achse hebt sie an.' };
  },

  l22: (p) => {
    const z = p.F / p.k, FB = p.F + z;
    const b = (A: string, B: string) => () => ersatz({ l: p.l, lasten: [{ x: p.l + p.c, lab: `F = ${p.F} kN` }], A, B, Aunten: true, P: 'B', sinn: true, arme: [{ x: 0, lab: `l = ${p.l} mm` }, { x: p.l + p.c, lab: `c = ${p.c} mm` }] });
    return E([
      [`Die Frage: Wie viel trägt B ungefähr? Die Last hängt aussen am Überstand. B trägt sie fast allein, und noch etwas dazu.`, D('l22', p)],
      [`Woher kommt das «etwas dazu»? Der Träger will um B kippen. A muss ihn nach unten halten. Diese Haltekraft drückt auch noch auf B.`, () => wippe({ l: p.l, c: p.c, F: `F = ${p.F} kN` })],
      [`Wie gross ist die Haltekraft? Um B gilt ${eq(`${f('F_A')} · ${l('l')} = ${f('F')} · ${l('c')}`)}. Der Arm ${l('l')} ist ${p.k}-mal so lang wie ${l('c')}. Also ist die Kraft in A ${p.k}-mal kleiner als ${f('F')}: ${eq(`${p.F} kN : ${p.k} = ${f(`${fmt(z)} kN`)}`)}`, mitZeilen(b(`F_A = ${fmt(z)} kN`, 'F_B'), [`F_A = ${p.F} kN : ${p.k} = ${fmt(z)} kN`])],
      [`B trägt beides: ${eq(`${f('F_B')} = ${p.F} kN + ${fmt(z)} kN = ${f(`${fmt(FB)} kN`)}`)}. Das ist die Antwort.`, mitZeilen(b(`F_A = ${fmt(z)} kN`, `F_B = ${fmt(FB)} kN`), [`F_B = ${p.F} kN + ${fmt(z)} kN = ${fmt(FB)} kN`], { resultat: true })],
      [`Warum nicht ${fmt(p.F)} kN? Dann würde A nichts halten. Warum nicht ${fmt(2 * p.F)} kN? Das gälte nur, wenn ${l('c')} so lang wäre wie ${l('l')}.`, b(`F_A = ${fmt(z)} kN`, `F_B = ${fmt(FB)} kN`)],
    ], { test: 'Kurzer Überstand: F_B liegt nahe bei F. Zuschlag = F · c : l.' });
  },

  l23: (p) => {
    const z = (p.F * p.c) / p.l;
    const b = (A: string, B: string) => () => ersatz({ l: p.l, lasten: [{ x: p.l + p.c, lab: `F = ${p.F} kN` }], A, B, Aunten: true, P: 'B', sinn: true, arme: [{ x: 0, lab: `l = ${p.l} mm` }, { x: p.l + p.c, lab: `c = ${p.c} mm` }] });
    return E([
      [`Die Frage: Warum zieht ein Lager nach unten? Schau, wo die Last steht: rechts von B, am freien Ende.`, hebe(D('l23', p), `c = ${p.c}`)],
      [`Denk dir Lager A weg. Dann ist der Träger eine Wippe auf B. ${f('F')} drückt das rechte Ende nach unten. Das Ende bei A <b>will nach oben</b>.`, () => wippe({ l: p.l, c: p.c, F: `F = ${p.F} kN` })],
      [`Lager A verhindert das. Es hält den Träger fest, also zeigt ${f('F_A')} nach unten. Um B dreht ${f('F')} ${m('↻')} und ${f('F_A')} ${m('↺')}.`, b('F_A', 'F_B')],
      [`In Zahlen: ${eq(`${f('F_A')} = ${p.F} kN · ${l(`${p.c} mm`)} : ${l(`${p.l} mm`)} = ${f(`${fmt(z)} kN`)}`)}. B trägt dafür mehr als die Last: ${f(`${fmt(p.F + z)} kN`)}.`, b(`F_A = ${fmt(z)} kN`, `F_B = ${fmt(p.F + z)} kN`)],
      [`Die Antwort: Die Last am Überstand dreht den Träger um B. Das Ende bei A will nach oben. Das Eigengewicht ist nicht der Grund. Und die grosse Kraft in B ist nur die Folge.`, b(`F_A = ${fmt(z)} kN`, `F_B = ${fmt(p.F + z)} kN`)],
    ], { alltag: 'Auf einer langen Bank sitzt nur du, ganz aussen. Das andere Ende hebt ab, bis es jemand festhält.' });
  },

  l35: (p) => {
    const g = 9.81, FS = p.mS * g, FL = p.mL * g, FK = (FS * p.b) / p.a, FH = (FS * p.b - FL * p.a) / p.l, FV = FS + FL - FH, z = (x: number) => fmt(x, 2);
    const kipp = (F: string) => () => ersatz({ l: p.l, namen: ['V', 'H'], lasten: [{ x: -p.a, lab: F }, { x: p.b, lab: `F_S = ${z(FS)} kN` }], A: 'F_V', B: 'F_H = 0', P: 'A', arme: [{ x: -p.a, lab: `a = ${p.a} mm` }, { x: p.b, lab: `b = ${p.b} mm` }] });
    const t = (o: { arme?: boolean; V?: boolean; H?: boolean } = {}) => () => ersatz({ l: p.l, namen: ['V', 'H'], lasten: [{ x: -p.a, lab: `F_L = ${z(FL)} kN` }, { x: p.b, lab: `F_S = ${z(FS)} kN` }], A: o.V ? `F_V = ${z(FV)} kN` : 'F_V', B: o.H ? `F_H = ${z(FH)} kN` : 'F_H', P: 'A', sinn: true, arme: o.arme ? [{ x: -p.a, lab: `a = ${p.a} mm` }, { x: p.b, lab: `b = ${p.b} mm` }, { x: p.l, lab: `l = ${p.l} mm` }] : undefined });
    return E([
      [gegGes(`m_S = ${fmt(p.mS)} t, m_L = ${fmt(p.mL)} t, ${l(`a = ${p.a} mm`)}, ${l(`b = ${p.b} mm`)}, ${l(`l = ${p.l} mm`)}`, `a) Kipplast ${f('F′')}, b) ${f('F_V')} und ${f('F_H')} in kN`), teil('l35', p)],
      [`Zuerst die Gewichtskräfte (1 t gibt 9,81 kN): ${eq(`${f('F_S')} = ${fmt(p.mS)} · 9,81 = ${f(`${z(FS)} kN`)}`)} und ${eq(`${f('F_L')} = ${fmt(p.mL)} · 9,81 = ${f(`${z(FL)} kN`)}`)}`, D('l35', p)],
      [`a) Beim Kippen dreht der Stapler um die Vorderachse. Dort ist der ${m('Drehpunkt')} V. Die Hinterräder heben ab, also ist ${eq(`${f('F_H')} = 0`)}.`, kipp('F′ = ?')],
      [`Links kippt die Last, rechts hält das Gewicht des Staplers: ${eq(`${f('F′')} · ${l('a')} = ${f('F_S')} · ${l('b')}`)}. Also ${eq(`${f('F′')} = ${z(FS)} kN · ${p.b} mm : ${p.a} mm = ${f(`${z(FK)} kN`)}`)}`, mitZeilen(kipp(`F′ = ${z(FK)} kN`), [`F′ = ${z(FS)} kN · ${p.b} mm : ${p.a} mm`, `F′ = ${z(FK)} kN`], { resultat: true })],
      [`b) Die echte Last ist kleiner als ${f('F′')}. Darum drückt auch die Hinterachse. Um V drehen ${f('F_L')} und ${f('F_H')} ${m('↺')}, ${f('F_S')} dreht ${m('↻')}.`, t({ arme: true })],
      [`Ansatz: ${eq(`${f('F_H')} · ${l('l')} + ${f('F_L')} · ${l('a')} = ${f('F_S')} · ${l('b')}`)}. Das Moment der Last kommt mit Minus hinüber. Dann durch ${l('l')} teilen.`, mitZeilen(t({ arme: true }), ['F_H = (F_S · b − F_L · a) : l'])],
      [`Einsetzen: ${eq(`${f('F_H')} = (${z(FS)} · ${p.b} − ${z(FL)} · ${p.a}) kN·mm : ${p.l} mm = ${f(`${z(FH)} kN`)}`)}`, mitZeilen(t({ arme: true, H: true }), [`F_H = ${fmt(FS * p.b - FL * p.a)} kN·mm : ${p.l} mm`, `F_H = ${z(FH)} kN`], { resultat: true })],
      [`↑F = ↓F: ${eq(`${f('F_V')} = ${z(FS)} kN + ${z(FL)} kN − ${z(FH)} kN = ${f(`${z(FV)} kN`)}`)}`, mitZeilen(t({ H: true, V: true }), [`F_V = ${z(FS + FL)} kN − ${z(FH)} kN`, `F_V = ${z(FV)} kN`], { resultat: true })],
      [`Kontrolle: ${f('F_H')} ist positiv, die Hinterräder bleiben am Boden. Das passt zu a), denn ${eq(`${z(FL)} kN < ${z(FK)} kN`)}. Die Vorderachse trägt fast alles.`, t({ H: true, V: true, arme: true })],
    ], { falle: 'Last und Staplergewicht gleich herum drehen lassen. Die Last liegt vor der Achse, das Gewicht dahinter.', alltag: 'Wie eine Wippe: vorne die Last, hinten der schwere Stapler. Die Vorderachse ist die Mitte.' });
  },
};
