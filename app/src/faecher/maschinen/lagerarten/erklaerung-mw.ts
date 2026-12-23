// Bild-Erklärung zu den Aufgaben nach Machine World 4.2: la37 bis la57 und la83.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, blatt, drehsinn, el, geschw, kraft, line, ref, txt } from '../../../core/draw/svg';
import { dazu, E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { fmt } from '../../../core/zahl';
import * as M from '../mw-lager/bilder';
import { B, feld, marke, ring, tafel, vergleich, wort, zerlegt } from './erklaerung-bilder';

const AE = 'ABCD';
const rund = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d;

// ---------- eigene Bilder ----------
/** Buchse mit Bund: stützt radial und axial. */
const bundbuchse: Bild = () => {
  const s = blatt(250, 'Gleitbuchse mit Bund'), cy = 125, BR = '#dfb27a';
  s.append(el('rect', { x: 60, y: cy - 34, width: 400, height: 68, fill: C.STAHL, stroke: C.INK, 'stroke-width': 1.7 }), el('rect', { x: 400, y: cy - 66, width: 60, height: 132, fill: C.STAHL, stroke: C.INK, 'stroke-width': 1.7 }));
  for (const k of [-1, 1]) {
    const y = (a: number, h: number) => (k < 0 ? cy - a - h : cy + a);
    s.append(el('rect', { x: 200, y: y(50, 50), width: 180, height: 50, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 1.7 }));
    s.append(el('path', { d: `M200,${cy + k * 34} L400,${cy + k * 34} L400,${cy + k * 78} L380,${cy + k * 78} L380,${cy + k * 50} L200,${cy + k * 50} Z`, fill: BR, stroke: C.INK, 'stroke-width': 1.7 }));
  }
  line(s, 40, cy, 490, cy, { stroke: C.GRAU, 'stroke-dasharray': '20 4 4 4' });
  kraft(s, 290, cy - 28, 290, cy + 26, 'F_r', 300, cy + 18, { 'font-size': 21 });
  kraft(s, 530, cy, 466, cy, 'F_a', 500, cy - 12, { 'font-size': 21 });
  line(s, 392, cy - 72, 440, 32, { 'stroke-width': 1.3 }); txt(s, 446, 34, 'Bund', { 'font-size': 21, fill: '#8a5a00', 'font-weight': 600 });
  return s;
};
/** Toleranzfelder von Lagerbohrung und Welle. zeig: hoch / mind = Mass eintragen. */
const felder = (p: { es: number; ei: number; t: string; tb: number }, zeig?: 'hoch' | 'mind', welle = true): Bild => () => {
  const s = blatt(300, 'Toleranzfelder von Bohrung und Welle'), k = 5, y0 = 178, y = (v: number) => y0 - v * k, L = { 'font-size': 21 };
  line(s, 90, y0, 610, y0, { 'stroke-width': 2 }); txt(s, 604, y0 + 26, 'Nennmass', { ...L, 'text-anchor': 'end', fill: C.GRAU });
  s.append(el('rect', { x: 170, y: y0, width: 90, height: p.tb * k, fill: '#ffd9b8', stroke: C.INK, 'stroke-width': 1.7 }));
  txt(s, 215, 26, 'Bohrung', { ...L, 'text-anchor': 'middle', 'font-weight': 600 });
  txt(s, 160, y0 - 8, '0', { ...L, 'text-anchor': 'end' }); txt(s, 160, y(-p.tb) + 8, `−${p.tb}`, { ...L, 'text-anchor': 'end' });
  if (welle) {
    s.append(el('rect', { x: 400, y: y(p.es), width: 90, height: (p.es - p.ei) * k, fill: '#a9cbee', stroke: C.INK, 'stroke-width': 1.7 }));
    txt(s, 445, 26, `Welle ${p.t}`, { ...L, 'text-anchor': 'middle', 'font-weight': 600 });
    txt(s, 500, y(p.es) + 12, `+${p.es}`, L); txt(s, 500, Math.min(y(p.ei) + 4, y0 - 6), `+${p.ei}`, L);
  }
  if (zeig) {
    const [a, b] = zeig === 'hoch' ? [p.es, -p.tb] : [p.ei, 0];
    line(s, 260, y(b), 345, y(b), { stroke: C.L, 'stroke-dasharray': '5 4' }); line(s, 315, y(a), 400, y(a), { stroke: C.L, 'stroke-dasharray': '5 4' });
    line(s, 330, y(a), 330, y(b), { stroke: C.L, 'stroke-width': 3, ...((a - b) * k > 30 ? { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') } : {}) });
    txt(s, 320, a - b > 6 ? (y(a) + y(b)) / 2 + 7 : y(a) - 12, `${a - b} µm`, { ...L, fill: C.L, 'font-weight': 700, 'text-anchor': 'end', stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' });
  }
  return s;
};
/** Rechteck-Spalt von der Seite: Welle zieht Öl in den Keil. */
const keil: Bild = () => {
  const s = blatt(220, 'Schmierkeil');
  s.append(el('path', { d: 'M60,150 L580,150 L580,132 L60,60 Z', fill: '#fbe3a8' }));
  s.append(el('path', { d: 'M60,60 L580,132 L580,30 L60,30 Z', fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 1.7 }));
  s.append(el('rect', { x: 60, y: 150, width: 520, height: 36, fill: '#a9cbee', stroke: C.INK, 'stroke-width': 1.7 }));
  geschw(s, 220, 170, 330, 170); txt(s, 76, 176, 'Welle dreht', { 'font-size': 21, fill: C.V, 'font-weight': 600 });
  geschw(s, 80, 112, 170, 118); txt(s, 184, 124, 'Öl', { 'font-size': 21, fill: '#8a5a00', 'font-weight': 600 });
  [330, 390, 450, 510].forEach((x, i) => kraft(s, x, 146, x, 126 - i * 3));
  txt(s, 330, 212, 'Druck p steigt im engen Spalt', { 'font-size': 21, fill: C.F, 'font-weight': 600, 'text-anchor': 'middle' });
  return s;
};
/** Stufen im Wort sichtbar machen: Buchstaben gelb. */
const abk = (m?: number) => zerlegt([['PA', ['Poly-amid']], ['POM', ['Poly-oxy-', 'methylen']], ['PTFE', ['Poly-tetra-', 'fluor-ethylen']]], { zeig: m === undefined ? [] : [0, 1, 2].filter((i) => i <= m), mark: m });
const pumpeKeil = (i: 0 | 1) => tafel('Woher kommt der Druck?', [['dynamisch', 'aus der Bewegung'], ['statisch', 'von aussen (Pumpe, Leitung)']], { mark: i });

/** Schub auf den Innenring in Bild i der Pfeiltafel. */
const dehnt = (b: Bild): Bild => dazu(b, (s) => { geschw(s, 214, 133, 156, 133); geschw(s, 426, 133, 484, 133); txt(s, 320, 139, 'Welle dehnt sich', { 'font-size': 21, fill: C.V, 'font-weight': 600, 'text-anchor': 'middle', stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke' }); });

type L42 = 'pendelkugel' | 'tonne' | 'schulter' | 'nu' | 'rille' | 'schraegR';
const L42: Record<L42, { soll: string; rechts: string; links: string; ges: string }> = {
  pendelkugel: { soll: 'beide', rechts: 'Schub nach rechts: Der Innenring nimmt die Kugeln mit. Die rechte Kugelreihe läuft am kugeligen Aussenring auf. Das hält, aber nur wenig.', links: 'Schub nach links: Jetzt läuft die linke Kugelreihe auf. Das Lager ist symmetrisch, also hält es auch hier wenig.', ges: 'radial viel, axial wenig, beide Richtungen' },
  tonne: { soll: 'beide', rechts: 'Schub nach rechts: Der linke Bord am Innenring nimmt die Rolle mit. Sie läuft am kugeligen Aussenring auf. Das hält, aber nur wenig.', links: 'Schub nach links: Der rechte Bord nimmt die Rolle mit. Das Lager ist symmetrisch, also hält es auch hier wenig.', ges: 'radial viel, axial wenig, beide Richtungen' },
  schulter: { soll: 'links', rechts: 'Schub nach rechts: Der Innenring nimmt die Kugel mit. Der Aussenring hat rechts eine Schulter. Das hält.', links: 'Schub nach links: Der Aussenring hat links keine Schulter. Die Kugel rollt hinaus, es hält nichts.', ges: 'radial, axial nur mit Pfeil von links' },
  nu: { soll: 'nurR', rechts: 'Schub nach rechts: Der Innenring ist glatt, er hat keine Borde. Er rutscht unter der Rolle durch. Es hält nichts.', links: 'Schub nach links: Es ist gleich. Der glatte Innenring wandert, die Rolle bleibt im Aussenring.', ges: 'nur radial' },
  rille: { soll: 'beide', rechts: 'Schub nach rechts: Die linke Schulter am Innenring drückt auf die Kugel. Die rechte Schulter am Aussenring hält dagegen.', links: 'Schub nach links: Auch hier gibt es an beiden Ringen eine Schulter. Es hält ebenfalls.', ges: 'radial viel, axial weniger, beide Richtungen' },
  schraegR: { soll: 'links', rechts: 'Schub nach rechts: Am Innenring ist die linke Schulter hoch, am Aussenring die rechte. Die Kugel klemmt dazwischen. Das hält.', links: 'Schub nach links: Auf dieser Seite sind die Schultern niedrig. Die Kugel findet keinen Halt.', ges: 'radial, axial nur mit Pfeil von links' },
};
const F42: Record<string, string> = {
  nurR: 'nur radial, kein Axialpfeil', beide: 'radial lang, axial kurz von beiden Seiten', nurA: 'nur axial, kein Radialpfeil', links: 'radial, axial nur von links', rechts: 'radial, axial nur von rechts',
};

const GW: { n: string; ford: string[]; best: string; T: [string, string][]; ne: string }[] = [
  { n: 'Sinterbronze', ford: ['Welle sehr schnell', 'Last klein, Lager kühl', 'ohne Nachschmieren'], best: 'Ohne Nachschmieren heisst: Der Schmierstoff muss schon im Lager stecken. In Sinterbronze sitzt Öl in den Poren.', T: [['Gleittempo', '++ sehr gut'], ['hohe Last', '− nicht geeignet'], ['Hitze', '− nicht geeignet']], ne: '«Bronze» klingt fast gleich. Massive Bronze hat aber keine Poren mit Öl. Man muss sie immer wieder schmieren.' },
  { n: 'Faserverbund', ford: ['grosse Last', 'harte Stösse', 'langsam, wartungsfrei'], best: 'Bei Last und Stössen darf der Werkstoff nicht brechen. Fasern im Kunststoff machen ihn zäh und stark.', T: [['Stösse', '++ sehr gut'], ['hohe Last', '++ sehr gut'], ['Gleittempo', '− nicht geeignet']], ne: '«Sinterbronze» ist auch wartungsfrei. Mit ihren Poren hält sie aber keine hohe Last aus.' },
  { n: 'PTFE Composite', ford: ['Hitze', 'sauber', 'niemand schmiert nach'], best: 'Bei Hitze wird Öl dünn. Also braucht es einen Werkstoff, der trocken gleitet und Hitze verträgt. Das kann PTFE.', T: [['Hitze', '++ sehr gut'], ['wartungsfrei', '++ sehr gut'], ['Schmutz', '− nicht geeignet']], ne: '«POM Composite» ist auch ein Kunststoff. Bei hoher Temperatur ist er aber nur mittel.' },
  { n: 'Gerollte Bronze', ford: ['viel Staub', 'wird nachgeschmiert'], best: 'Staub zerkratzt weiche Kunststoffe. Bronze verträgt Schmutz. Dass sie Schmierung braucht, stört hier nicht.', T: [['Schmutz', '++ sehr gut'], ['Stösse', '+ gut'], ['selbstschmierend', '− nicht geeignet']], ne: '«PTFE Composite» schmiert sich selbst. Das nützt hier nichts, denn Schmutz verträgt es nicht.' },
];

const MASSE: Record<number, [number, number][]> = { 50: [[80, 16], [90, 20], [110, 27], [130, 31]], 40: [[68, 15], [80, 18], [90, 23], [110, 27]], 30: [[55, 13], [62, 16], [72, 19], [90, 23]], 60: [[95, 18], [110, 22], [130, 31], [150, 35]] };
const REIHEN = ['60', '62', '63', '64'];

export const MW: SchrittMap = {
  la37: () => E([
    ['Die Abkürzungen sind Baupläne. <b>P</b> heisst immer Poly, also «viele». Danach kommt für jeden Teil des Namens ein Buchstabe.', abk()],
    ['PA: Nach P folgt nur ein A. Es steht für Amid. Also <b>Polyamid</b>. Du kennst es als Nylon.', abk(0)],
    ['«Polyacetal» beginnt auch mit P und A. Das ist aber ein anderer Name für POM. Darum nicht verwechseln.', tafel('Gleicher Anfang, anderer Stoff', [['Polyamid', 'PA'], ['Polyacetal', 'POM']], { mark: 1 })],
    ['POM: O steht für Oxy, M für Methylen. Also <b>Polyoxymethylen</b>. PMMA hätte zweimal M und ein A, das ist Acrylglas.', abk(1)],
    ['PTFE: T steht für Tetra (vier), F für Fluor, E für Ethylen. Also <b>Polytetrafluorethylen</b>. Du kennst es als Teflon.', abk(2)],
    ['Prüfe PTFE am F: Polyethylenterephthalat (PET) enthält kein Fluor. Es kann also nicht stimmen.', tafel('Kontrolle: Wo steckt das F?', [['Polytetra-fluor-ethylen', 'F ist da'], ['Polyethylenterephthalat', 'kein F']], { x2: 370, haken: [true, false] })],
  ]),
  la38: (p) => {
    const g = GW[p.i];
    return E([
      ['Schreib zuerst heraus, was das Lager aushalten muss. Erst danach denkst du an Werkstoffe.', tafel('Forderungen aus dem Text', g.ford.map((x) => [x] as [string]))],
      [g.best, tafel('Forderungen aus dem Text', g.ford.map((x) => [x] as [string]), { mark: p.i === 0 ? 2 : p.i === 1 ? [0, 1] : 0 })],
      [`Am besten passt <b>${g.n}</b>. Die Eignungstabelle bestätigt es: Bei den wichtigen Forderungen steht ein Plus.`, tafel(g.n, g.T, { haken: [true, true, false].map((x, i) => (g.T[i][1].startsWith('−') ? false : x)) })],
      [`Jeder Werkstoff hat auch eine Schwäche. Hier ist es «${g.T[2][0]}». Prüfe: Das ist in dieser Aufgabe nicht verlangt.`, tafel(g.n, g.T, { mark: 2, haken: g.T.map((x) => !x[1].startsWith('−')) })],
      [g.ne, tafel('Vergleich', [[g.n, 'passt'], [g.ne.split('»')[0].slice(1), 'passt nicht']], { haken: [true, false], x2: 330 })],
    ]);
  },
  la39: (p) => {
    const b: Bild = () => M.wellenLage(p.r), x = (k: number) => 110 + p.r.indexOf(k) * 210, um = (k: number) => ring(b, x(k), 120, 98);
    return E([
      ['Schau nur auf den roten Punkt, die Wellenmitte. Wie weit ist er von der Lagermitte (Kreuz der Mittellinien) entfernt?', b],
      ['a) Im Stillstand gibt es keinen Öldruck. Die Last drückt die Welle nach unten, bis sie aufliegt. Der Punkt liegt also senkrecht unter dem Kreuz.', ring(b, x(0), 191, 34, 14)],
      [`a) Das zeigt Bild <b>${AE[p.r.indexOf(0)]}</b>. Unten ist kein gelber Spalt mehr.`, um(0)],
      ['Dreht die Welle, reisst sie Öl mit. Das Öl kommt in einen immer engeren Spalt und staut sich. Der Druck steigt.', keil],
      [`b) Mehr Drehzahl heisst mehr Druck. Die Welle steigt fast bis zur Mitte. Das zeigt Bild <b>${AE[p.r.indexOf(2)]}</b>.`, um(2)],
      [`Bild ${AE[p.r.indexOf(1)]} liegt dazwischen: Die Welle ist seitlich ausgewichen, der Spalt ist noch eng. Das ist eine kleine Drehzahl.`, um(1)],
      ['c) Angehoben wird sie durch: <b>Der Druck im Öl, das in den Keilspalt gezogen wird</b>.', hebe(keil, /Druck p/)],
      ['c) Eine Pumpe wäre die hydrostatische Schmierung. Im Text steht aber «hydrodynamisch», also durch Bewegung.', pumpeKeil(0)],
    ]);
  },
  la40: () => {
    const b: Bild = () => M.mehrflaechen(), P: [number, number][] = [0, 1, 2].map((i) => { const a = ((i * 120 - 90 + 8 + 104 * 0.66) * Math.PI) / 180; return [320 + 54 * Math.cos(a), 150 + 54 * Math.sin(a)]; });
    return E([
      ['Vergleiche mit einem normalen Gleitlager: Dort gibt es einen Keilspalt. Zähle, wie viele es hier sind.', b],
      ['An jeder der drei Flächen wird der Spalt in Drehrichtung enger. Dort staut sich das Öl. Es entsteht Druck.', keil],
      ['Jeder Druck gibt einen <f>Kraftpfeil</f> auf die Welle. Die drei Pfeile kommen von drei Seiten und zeigen zur Mitte.', P.reduce<Bild>((x, [a, c]) => ring(x, a, c, 30), b)],
      ['a) Darum: <b>Mehrere Schmierkeile drücken die Welle in die Mitte</b>. Weicht sie aus, wird ein Spalt enger und drückt stärker zurück.', ring(b, 320, 150, 14)],
      ['a) «Mehrere Pumpen» ist falsch: Im Bild gibt es keine Zuleitung. Den Druck macht die Drehung.', pumpeKeil(0)],
      ['b) Bei anderer Drehzahl passt ein fester Keil nicht mehr genau. Die Flächen müssen sich neigen können. Das macht ein <b>Lager mit Kippsegmenten</b>.', wort(ring(b, 424, 128, 34, 46), 545, 160, 'kippt', { fill: C.V })],
      ['b) «Dickere Schale» hilft nicht: Sie ist starr. Der Keil bleibt gleich, egal wie schnell die Welle dreht.', tafel('Drehzahl ändert sich', [['Kippsegmente', 'Keil stellt sich ein'], ['dickere Schale', 'Keil bleibt starr'], ['Dichtringe', 'halten nur Öl zurück']], { haken: [true, false, false] })],
    ]);
  },
  la41: (p) => {
    const b: Bild = () => M.aufbau(), O: [number, number, number, number][] = [[320, 88, 112, 30], [223, 165, 16, 38], [320, 243, 112, 30], [320, 165, 68, 68], [392, 165, 18, 24]];
    const wo = ['liegt am weitesten von der Wellenachse weg. Er sitzt im Gehäuse', 'liegt ganz am Rand und verschliesst den Raum zwischen den Ringen', 'liegt am nächsten bei der Wellenachse. Er sitzt auf der Welle', 'liegt zwischen den Ringen und rollt', 'liegt gleich neben der Kugel, zwischen den Kugeln'];
    const ne: Record<number, string> = { 0: 'Verwechsle ihn nicht mit dem Innenring: Der liegt unten, bei der Wellenachse.', 1: 'Verwechsle ihn nicht mit dem Käfig: Der liegt weiter innen, direkt bei der Kugel.', 2: 'Verwechsle ihn nicht mit dem Aussenring: Der liegt oben, weit weg von der Wellenachse.', 3: 'Hier ist es eine Kugel. In anderen Lagern ist es eine Rolle oder Nadel.', 4: 'Verwechsle ihn nicht mit dem Dichtring: Der liegt weiter aussen am Rand.' };
    return E([
      ['Suche zuerst die <b>Wellenachse</b>. Sie liegt unten. Von dort gehst du nach oben durch das Lager: innen, Mitte, aussen.', b],
      [`a) Teil ${p.a + 1} ${wo[p.a]}.`, ring(b, ...O[p.a])],
      [`a) Teil ${p.a + 1} ist der <b>${p.T[p.a]}</b>. ${ne[p.a]}`, wort(ring(b, ...O[p.a]), 530, 290, p.T[p.a], { fill: C.L })],
      [`b) Teil ${p.b + 1} ${wo[p.b]}.`, ring(b, ...O[p.b])],
      [`b) Teil ${p.b + 1} ist der <b>${p.T[p.b]}</b>. ${ne[p.b]}`, wort(ring(b, ...O[p.b]), 530, 290, p.T[p.b], { fill: C.L })],
      ['c) Zwei Kugeln, die sich berühren, reiben gegeneinander. Darum steckt etwas dazwischen: <b>Er hält die Kugeln auf Abstand</b>. «Er» ist der Käfig.', ring(ring(b, 248, 165, 18, 24), 392, 165, 18, 24)],
      ['c) Kraft überträgt der Käfig nicht. Sie geht vom Innenring über die Kugel zum Aussenring.', dazu(b, (s) => kraft(s, 320, 262, 320, 76))],
    ]);
  },
  la42: (p) => {
    const a = p.a as L42, X = L42[a], b: Bild = () => M.pfeilTafel(a, p.r.map((x: string) => ({ nurR: { r: 3, links: 0, rechts: 0 }, beide: { r: 3, links: 1, rechts: 1 }, nurA: { r: 0, links: 3, rechts: 3 }, links: { r: 3, links: 2, rechts: 0 }, rechts: { r: 3, links: 0, rechts: 2 } })[x]!));
    const leer: Bild = () => M.pfeilTafel(a, [0, 1, 2, 3].map(() => ({ r: 0, links: 0, rechts: 0 })));
    const gr = (k: 'links' | 'rechts' | 'r'): Bild => () => { const s = M.pfeilTafel(a, [k === 'r' ? { r: 3, links: 0, rechts: 0 } : { r: 0, links: k === 'links' ? 2 : 0, rechts: k === 'rechts' ? 2 : 0 }]); s.setAttribute('viewBox', '0 30 200 240'); s.querySelectorAll('text').forEach((t) => t.remove()); return s; };
    const i = p.r.indexOf(X.soll), falsch = (['beide', 'links', 'rechts', 'nurR', 'nurA'].filter((x) => x !== X.soll && p.r.includes(x)))[0];
    const nah: Record<string, string> = { beide: 'Dort hält das Lager axial auf beiden Seiten. Das stimmt nicht, wie du beim Schieben gesehen hast.', links: 'Dort fehlt der Pfeil von rechts. Das Lager hält aber auf beiden Seiten.', rechts: 'Dort kommt der Schub von der falschen Seite.', nurR: 'Dort fehlt die Axialkraft.', nurA: 'Dort fehlt die Radialkraft.' };
    return E([
      ['Das Lager ist viermal gleich, nur die Pfeile sind anders. Decke die Pfeile ab und überlege zuerst selbst, was das Lager kann.', leer],
      ['Radial: Die Ringe liegen um die Achse, der Wälzkörper dazwischen. Kraft von oben geht direkt durch. Also braucht es einen langen <f>Radialpfeil</f>.', gr('r')],
      [X.rechts, gr('links')],
      [X.links, gr('rechts')],
      [`Zusammen: ${X.ges}. Das zeigt nur Bild <b>${AE[i]}</b>.`, feld(b, 4 + i * 160, 4, 152, 262)],
      [`Bild ${AE[p.r.indexOf(falsch)]} zeigt: ${F42[falsch]}. ${nah[falsch]}`, marke(ring(b, 80 + p.r.indexOf(falsch) * 160, 160, 74, 106), 134 + p.r.indexOf(falsch) * 160, 24, false)],
    ]);
  },
  la43: () => {
    const b: Bild = () => M.zweiStellen(), kl = (x: number): Bild => [[x - 6, 188], [x + 86, 195], [x - 6, 127], [x + 86, 127]].reduce<Bild>((c, [a, y]) => ring(c, a, y, 15, 18), b);
    return E([
      ['Beide Lager sind aussen gleich eingebaut. Der Unterschied steckt also <b>im</b> Lager. Prüfe zuerst den Einbau, dann das Innere.', b],
      ['Einbau A: Innen klemmen Mutter und Wellenbund den Innenring. Aussen klemmen Deckel und Gehäuse den Aussenring. Bei B ist es gleich.', kl(130)],
      ['a) Im Innern von A: Die Kugeln liegen in Rillen. Schiebt die Welle, nimmt der Innenring die Kugeln mit, und der Aussenring hält sie auf.', ring(b, 170, 158, 44, 28)],
      ['a) Bei A kann nichts verschieben. A ist das <b>Festlager</b>.', wort(b, 260, 40, 'Festlager', { fill: C.F })],
      ['b) Im Innern von B: Der Innenring ist aussen glatt. Er gleitet längs unter den Rollen durch, obwohl beide Ringe geklemmt sind.', ring(b, 490, 184, 48, 14)],
      ['b) B lässt die Welle wandern. B ist das <b>Loslager</b>.', wort(b, 566, 40, 'Loslager', { fill: C.L })],
      ['c) Der Grund ist: <b>Bei B ist der Innenring ohne Borde, die Rollen lassen ihn wandern</b>. Darum darf man hier beide Ringe fest einbauen.', ring(ring(b, 490, 184, 48, 14), 170, 158, 44, 28)],
      ['c) Die Mutter ist nicht der Grund: Sie klemmt bei A und B gleich. Sie hält nur den Innenring auf der Welle.', ring(ring(b, 113, 193, 24, 24), 433, 193, 24, 24)],
    ]);
  },
  la44: () => {
    const b: Bild = () => M.schwimmend(), sp = ring(ring(b, 116, 92, 13, 18), 524, 92, 13, 18);
    return E([
      ['Schiebe die Welle in Gedanken nach links. Was stoppt sie, und wann? Danach schiebst du sie nach rechts.', b],
      ['Die Innenringe sitzen fest: Wellenabsatz und Sicherungsring halten sie. Die Lager wandern also mit der Welle mit.', ring(ring(b, 140, 122, 34, 16), 500, 122, 34, 16)],
      ['Aussen bleibt auf jeder Seite ein Spalt <l>s</l>. Erst wenn er aufgebraucht ist, stösst der Aussenring am Deckel an.', sp],
      ['a) Die Welle «schwimmt» also ein wenig hin und her. Das heisst <b>Schwimmende Lagerung</b>.', dazu(b, (s) => { geschw(s, 320, 30, 250, 30); geschw(s, 320, 30, 390, 30); })],
      ['a) «Fest-/Loslagerung» ist falsch: Dort hält ein Lager in beide Richtungen. Hier hält jedes nur nach aussen, und mit Spiel.', tafel('Drei Arten der Lagerung', [['Fest-/Los', 'ein Lager hält beide Seiten'], ['angestellt', 'gegeneinander, kein Spalt'], ['schwimmend', 'beide mit kleinem Spalt']], { mark: 2 })],
      ['b) Der Spalt ist klein. Eine lange, heisse Welle dehnt sich mehr und würde klemmen. Darum: <b>Kurze Welle, etwas Axialspiel ist erlaubt</b>.', sp],
      ['b) Für eine Arbeitsspindel passt sie nicht: Das Werkzeug würde um das Spiel hin und her wandern.', tafel('Welche Welle?', [['kurz, Spiel erlaubt', 'günstig, schnell montiert'], ['lang und warm', 'Dehnung grösser als s'], ['Spindel', 'zu ungenau']], { haken: [true, false, false] })],
    ]);
  },
  la45: (p) => {
    const O = p.art === 'O', b: Bild = () => B.anordnung(p.art, { frage: true }), l: Bild = () => B.anordnung(p.art), an: Bild = () => B.anordnung(O ? 'X' : 'O');
    return E([
      ['Kläre zuerst, was wo sitzt: Die Innenringe sitzen auf der <b>Welle</b>, die Aussenringe im <b>Gehäuse</b>. Nur die Welle wird länger.', b],
      ['a) Die Welle dehnt sich nach beiden Seiten. Die Innenringe wandern mit ihr auseinander. Die Aussenringe bleiben stehen.', dehnt(b)],
      [O ? 'a) Hier laufen die Drucklinien nach aussen: O-Anordnung. Wandern die Innenringe nach aussen, gehen sie von den Rollen <b>weg</b>.' : 'a) Hier laufen die Drucklinien zueinander: X-Anordnung. Wandern die Innenringe nach aussen, drücken sie <b>auf</b> die Rollen.', dehnt(l)],
      [`a) Also gilt für das Lagerspiel: <b>${O ? 'Es wird grösser' : 'Es wird kleiner'}</b>. ${O ? 'Die Welle bekommt Luft.' : 'Im schlimmsten Fall klemmt das Lager.'}`, tafel('Warme Welle, Längsdehnung', [['O-Anordnung', 'Spiel wird grösser'], ['X-Anordnung', 'Spiel wird kleiner']], { mark: O ? 0 : 1 })],
      ['a) «Es bleibt genau gleich» wäre nur richtig, wenn sich Welle und Gehäuse gleich viel dehnen. Hier ist die Welle wärmer.', dehnt(b)],
      ['b) Gegen Kippen zählt der Abstand der Druckpunkte, die Stützbasis <l>H</l>. Je grösser H, desto weniger kippt die Welle.', hebe(l, 'H')],
      [`b) Bei der ${O ? 'X' : 'O'}-Anordnung ist H ${O ? 'kleiner' : 'grösser'}. Das kleinere Kippspiel hat darum <b>die O-Anordnung</b>.`, hebe(an, 'H')],
    ]);
  },
  la46: () => {
    const b: Bild = () => M.umlauf(), l: Bild = () => M.umlauf({ loesung: true });
    return E([
      ['Stell dir auf jedem Ring einen roten Punkt vor. Frage: Kommt dieser Punkt beim Drehen unter die <f>Kraft</f>, oder bleibt er immer am gleichen Ort?', b],
      ['A: Die Rolle dreht und nimmt den Aussenring mit. Jeder Punkt des Aussenrings kommt einmal unten vorbei. Der Innenring steht still.', ring(b, 165, 160, 76)],
      ['a) Trifft die Last rundherum jede Stelle, heisst das Umfangslast. Bei A hat sie der <b>Aussenring</b>.', wort(ring(l, 165, 160, 76), 200, 26, 'Umfangslast', { fill: '#c2185b' })],
      ['b) Bei B ist es umgekehrt: Die Achse dreht und nimmt den Innenring mit. Umfangslast hat hier der <b>Innenring</b>.', ring(l, 475, 160, 40)],
      ['b) Der Aussenring von B steht im Gehäuse. Die Kraft trifft ihn immer unten, am gleichen Punkt: Punktlast.', ring(b, 475, 236, 30, 16)],
      ['c) Ein lockerer Ring mit Umfangslast rollt auf seinem Sitz ab und schleift ihn aus. Darum: <b>Der Ring mit Umfangslast sitzt fest</b>.', tafel('Last und Sitz', [['Umfangslast', 'fester Sitz'], ['Punktlast', 'darf leicht verschiebbar sein']], { mark: 0 })],
      ['c) Umgekehrt wäre schlecht: Der Ring mit Punktlast wandert nicht. Ihn darf man locker lassen, dann ist die Montage einfach.', tafel('Last und Sitz', [['Umfangslast', 'fester Sitz'], ['Punktlast', 'darf leicht verschiebbar sein']], { mark: 1 })],
    ]);
  },
  la47: () => {
    const b: Bild = () => M.oelnebel();
    return E([
      ['Folge der <v>Druckluft</v> von links nach rechts. Achte darauf, wo das Rohr enger wird und wo Öl dazukommt.', b],
      ['a) In der Engstelle 1 muss gleich viel Luft durch weniger Platz. Sie strömt dort schneller.', ring(b, 285, 98, 34, 26)],
      ['a) Schnelle Strömung heisst kleiner Druck. <b>In der Engstelle 1 ist der Druck kleiner</b> als über dem Öl im Behälter. Darum steigt das Öl im Rohr hoch.', dazu(ring(b, 285, 98, 34, 26), (s) => geschw(s, 286, 262, 286, 150))],
      ['a) Die Luft reisst das Öl mit und zerstäubt es. Eine Pumpe braucht es nicht, im Bild ist auch keine.', ring(b, 330, 98, 34, 26)],
      ['b) Dann trifft der Strom auf das Blech 3. Schwere Tropfen können nicht ausweichen, sie prallen auf. Feiner Nebel strömt vorbei.', ring(b, 376, 102, 18, 32)],
      ['b) Das Blech hat also diese Aufgabe: <b>Es fängt grosse Tropfen ab</b>. Sie tropfen in den Behälter zurück.', ring(b, 376, 190, 18, 62)],
      ['c) Im Lager bleibt das Öl, die Luft strömt weiter und nimmt Wärme mit. <b>Sie kühlt das Lager</b>. Darum passt das zu hohen Drehzahlen.', ring(b, 530, 96, 84, 44)],
      ['c) Die Welle anheben kann sie nicht. Das wäre ein Luftlager mit einem dichten Spalt rund um die Welle.', () => M.luftlager('statisch')],
    ]);
  },
  la48: (p) => {
    const [D, Br] = MASSE[p.d][p.i], K = String(p.d / 5).padStart(2, '0'), R = REIHEN[p.i], b: Bild = () => M.massBild(p.d, D, Br, MASSE[p.d].map(([x, y], j) => [REIHEN[j], x, y]));
    const Z = (m?: number, z?: number[]) => zerlegt([[z && !z.includes(0) ? '??' : R, ['Lagerreihe']], [z && !z.includes(1) ? '??' : K, ['Bohrungs-', 'kennzahl']]], { mark: m });
    return E([
      ['Ein Kurzzeichen hat zwei Teile: vorne die <b>Lagerreihe</b>, hinten die <b>Bohrungskennzahl</b>. Suche beide einzeln.', Z(undefined, [])],
      [`Lagerreihe: Suche in der Tabelle die Zeile mit <l>D = ${D}</l> und <l>B = ${Br}</l>. Beide Werte müssen passen.`, feld(b, 280, 104 + 44 * p.i, 340, 44)],
      [`Das ist die Reihe <b>${R}</b>. Die 6 heisst Rillenkugellager. Die ${R[1]} steht für die Durchmesserreihe.`, Z(0, [0])],
      [`Bohrungskennzahl: Ab d = 20 mm teilst du d durch 5. ${p.d} : 5 = ${p.d / 5}. Immer zweistellig schreiben: <b>${K}</b>.`, mitZeilen(Z(1), [`${p.d} : 5 = ${p.d / 5} → ${K}`])],
      [`Zusammensetzen, Reihe zuerst: <b>${R}${K}</b>.`, mitZeilen(b, [`Kurzzeichen: ${R}${K}`], { resultat: true })],
      [`«${R}${p.d}» ist die häufigste Falle: Hinten steht nicht der Durchmesser. Kontrolle rückwärts: ${K} · 5 = ${p.d} mm.`, tafel('Kontrolle', [[`${R}${K}`, `${p.d / 5} · 5 = ${p.d} mm`], [`${R}${p.d}`, `${p.d} · 5 = ${p.d * 5} mm`]], { haken: [true, false] })],
    ]);
  },
  la49: (p) => {
    const K = String(p.k).padStart(2, '0'), Z = (m?: number, z: number[] = []) => zerlegt([['NU', ['Lagerart']], [p.m, ['Massreihe']], [K, ['Bohrungs-', 'kennzahl']]], { mark: m, zeig: z });
    return E([
      [gegGes(`Kurzzeichen NU${p.m}${K}`, 'Lagerart, Bohrung d in mm, was gleich ist'), Z()],
      ['Teile das Zeichen von hinten: zwei Ziffern für die Bohrung. Vorne stehen Buchstaben für die Lagerart. Dazwischen bleibt die Massreihe.', Z(undefined, [0, 1, 2])],
      ['a) NU steht für ein <b>Zylinderrollenlager</b>. Der Innenring hat keine Borde. Ein Kegelrollenlager begänne mit der Ziffer 3.', () => B.lagerSchnitt('zylinder')],
      [`b) Die Kennzahl ist ${K}, also grösser als 03. Darum gilt die Regel: mal 5.`, Z(2, [2])],
      [`b) Einsetzen: <l>d = ${p.k} · 5 = ${p.k * 5} mm</l>.`, mitZeilen(Z(2, [2]), [`d = ${p.k} · 5 = ${p.k * 5} mm`], { resultat: true })],
      [`Kontrolle: ${p.k * 5} : 5 = ${p.k}. Das gibt wieder die Kennzahl ${K}. Die ${p.m} davor gehört nicht zur Bohrung.`, tafel('Bohrung prüfen', [[`${p.k * 5} mm : 5`, `= ${p.k}`], ['Kennzahl', K]], { haken: [true, true] })],
      [`c) Die Massreihe «${p.m}» legt fest, wie dick und breit das Lager ist. Gleich sind darum <b>Bohrung, Aussendurchmesser und Breite</b>.`, Z(1, [1, 2])],
      ['c) Die Tragzahl ist nicht gleich: Eine Rolle trägt mehr als eine Kugel. Tauschen kann man die Lager trotzdem, weil sie in dasselbe Gehäuse passen.', () => B.zweiLager('zylinder', 'rille', { name: true })],
    ]);
  },
  la50: () => E([
    ['Drei Aussagen, drei verschiedene Fragen. Überlege jedes Mal, wie die beiden Lager gebaut sind.', vergleich()],
    ['a) Tragen: Die Kugel berührt den Ring nur in einem kleinen Punkt. Die Welle im Gleitlager liegt mit der ganzen Fläche auf.', vergleich({ g: ['ganze Fläche'], w: ['kleine Punkte'] })],
    ['a) Weniger Fläche trägt weniger. Die Aussage gilt für das <b>Rillenkugellager</b>.', vergleich({ g: ['ganze Fläche'], w: ['kleine Punkte'], mark: 'w' })],
    ['b) Rundlauf: Das Gleitlager braucht Spiel für den Ölfilm. Die Welle liegt nie genau in der Mitte. Die Kugeln führen fast ohne Spiel.', vergleich({ g: ['Spiel für Öl'], w: ['fast kein Spiel'] })],
    ['b) Geringe Rundlaufgenauigkeit hat darum das <b>Gleitlager</b>.', vergleich({ g: ['Spiel für Öl'], w: ['fast kein Spiel'], mark: 'g' })],
    ['c) Radial und axial zusammen: Das Rillenkugellager kann es wegen seiner Rillen. Beim Gleitlager hilft ein Bund an der Buchse.', bundbuchse],
    ['c) Es stimmt also <b>für beide gleich</b>. «Nur Rillenkugellager» vergisst die Buchse mit Bund.', vergleich({ g: ['mit Bund'], w: ['dank Rillen'], mark: 'gw' })],
  ]),
  la51: () => {
    const b: Bild = () => M.saegewelle(), l: Bild = () => M.saegewelle({ druck: true });
    return E([
      ['Lies eine Lagerung immer gleich: 1. Welche Wälzkörper? 2. Wo ist jeder Ring geklemmt? Erst dann entscheidest du fest oder los.', b],
      ['a) Bei A liegen zwei Kugellager nebeneinander. Ihre Schultern sind ungleich hoch. Die Kraft geht schräg durch: Schrägkugellager.', ring(l, 172, 114, 58, 32)],
      ['a) Die Innenringe klemmen zwischen Wellenabsatz links und Hülse mit Mutter rechts. Die Aussenringe klemmen zwischen Deckel und Gehäuse.', ring(ring(ring(b, 130, 133, 14, 18), 313, 129, 20, 22), 214, 97, 16, 18)],
      ['a) A hält also in beide Richtungen: <b>A, zwei Schrägkugellager</b> sind das Festlager. Ein Rillenkugellager hätte gleich hohe Schultern.', wort(b, 262, 34, 'Festlager', { fill: C.F })],
      ['b) Bei B ist der Wälzkörper ein kurzes Rechteck, also eine Zylinderrolle. Der Innenring ist glatt, die Welle kann wandern.', ring(b, 491, 131, 36, 28)],
      ['b) Das Loslager ist <b>B, ein Zylinderrollenlager</b>. Nadeln wären viel länger als dick.', wort(b, 580, 34, 'Loslager', { fill: C.L })],
      ['c) Öl braucht einen Ölstand oder Leitungen. Beides fehlt in der Zeichnung. Darum: <b>Fett, beim Einbau eingefüllt</b>. Es bleibt im Lager.', tafel('Was müsste man sehen?', [['Ölbad', 'Ölstand im Gehäuse'], ['Ölumlauf', 'Zulauf und Rücklauf'], ['Fett', 'nichts, es bleibt im Lager']], { haken: [false, false, true] })],
      ['d) Die Welle dreht, das Gehäuse steht. Der Innenring hat Umfangslast und braucht einen festen Sitz. Der Aussenring darf leichter sitzen.', tafel('Stelle B', [['Innenring', 'Umfangslast: fest'], ['Aussenring', 'Punktlast: leicht']], { mark: 0 })],
      ['d) k6 liegt über dem Nennmass, das gibt Übermass zur Lagerbohrung. Also: <b>Welle k6, Gehäuse H7</b>. Mit f7 oder g6 hätte die Welle Spiel.', tafel('Welle für die Lagerbohrung', [['k6', 'über dem Nennmass: fest'], ['g6', 'unter dem Nennmass: Spiel'], ['f7', 'unter dem Nennmass: Spiel']], { haken: [true, false, false], x2: 150 })],
    ]);
  },
  la52: () => {
    const b: Bild = () => M.schneckenwelle({ nummern: true }), l: Bild = () => M.schneckenwelle({ druck: true });
    return E([
      ['Die Schnecke schiebt die Welle kräftig nach links oder rechts. Genau <b>eine</b> Lagerstelle muss diese <f>Axialkraft</f> halten. Suche sie.', dazu(() => M.schneckenwelle(), (s) => { kraft(s, 320, 250, 240, 250); kraft(s, 320, 250, 400, 250); })],
      ['a) Bei A liegen zwei Kugellager mit ungleich hohen Schultern. Die Drucklinien stehen schräg und sind gespiegelt. Jedes hält eine Richtung.', ring(l, 130, 121, 58, 34)],
      ['a) Innenringe: Mutter links, Wellenabsatz rechts. Aussenringe: Deckel links, Gehäuseschulter rechts. Alles ist geklemmt.', ring(ring(ring(ring(b, 80, 139, 16, 18), 174, 138, 14, 16), 82, 102, 14, 16), 178, 104, 14, 16)],
      ['a) A ist darum: <b>Festlager, zwei Schrägkugellager</b>. Rillenkugellager hätten gleich hohe Schultern.', wort(b, 230, 36, 'Festlager', { fill: C.F })],
      ['b) Bei B siehst du eine gerade Rolle auf einem glatten Innenring. Die Welle kann darin wandern.', ring(b, 484, 121, 36, 32)],
      ['b) B ist darum: <b>Loslager, ein Zylinderrollenlager</b>. Ein Tonnenlager hätte bauchige Rollen.', wort(b, 574, 30, 'Loslager', { fill: C.L })],
      ['c) Teil 1 sitzt auf dem Gewinde am Wellenende: eine Nutmutter. Teil 2 ist dünn und steckt in einer Nut der Welle: ein Sicherungsring.', ring(ring(b, 76, 207, 20, 24), 509, 204, 14, 22)],
      ['c) Teil 3 ist anders schraffiert als das Gehäuse und sitzt aussen: der Deckel. Also: <b>Nutmutter, Sicherungsring, Deckel</b>.', ring(b, 535, 262, 20, 36)],
      ['c) Der Wellendichtring ist etwas anderes: das Rechteck mit dem Kreuz. Er hält Öl zurück, aber kein Lager.', ring(ring(b, 535, 136, 18, 18), 535, 208, 18, 18)],
    ]);
  },
  la53: () => {
    const b: Bild = () => M.radwelle();
    return E([
      ['Gehe an jeder Stelle gleich vor: Wälzkörper ansehen, Schultern vergleichen, dann die Klemmung der Ringe prüfen.', b],
      ['a) Bei A ist der Wälzkörper ein Rechteck, also eine Rolle. Der Innenring ist glatt. Die Welle kann wandern.', ring(b, 133, 116, 34, 30)],
      ['a) A ist darum: <b>Loslager, Zylinderrollenlager</b>. Dass die Ringe geklemmt sind, ändert nichts. Er wandert im Lager selbst.', wort(b, 62, 34, 'Loslager', { fill: C.L })],
      ['b) Bei B ist der Wälzkörper eine Kugel. Die Schultern sind links und rechts gleich hoch. Das ist ein Rillenkugellager.', ring(b, 487, 116, 34, 30)],
      ['b) Beide Ringe von B sind links und rechts geklemmt. Also: <b>Festlager, Rillenkugellager</b>. Es hält die Welle in beide Richtungen.', wort(b, 580, 34, 'Festlager', { fill: C.F })],
      ['c) Schau, was den Innenring direkt berührt. Links stösst ein Rohr an, die Hülse. Rechts sitzt ein Teil auf dem Gewinde, die Nutmutter.', ring(ring(b, 420, 131, 52, 16), 520, 132, 18, 20)],
      ['c) Also: <b>Distanzhülse und Nutmutter</b>. Eine Wellenschulter gibt es neben B nicht, die Welle ist dort glatt durchgehend.', ring(ring(b, 420, 213, 52, 16), 520, 212, 18, 20)],
      ['c) Gehäuseschulter und Deckel berühren nur den Aussenring. Sie halten ihn, nicht den Innenring.', ring(ring(b, 452, 98, 16, 16), 515, 98, 14, 16)],
    ]);
  },
  la54: () => {
    const b: Bild = () => M.magnetlager(), o = ring(ring(b, 274, 96, 38), 146, 96, 38), u = ring(ring(b, 274, 224, 38), 146, 224, 38);
    return E([
      ['Merke zuerst: Ein Elektromagnet kann Stahl nur <b>anziehen</b>. Abstossen kann er ihn nicht.', b],
      ['a) Sinkt die Welle ab, meldet der Sensor: Der Abstand oben wird grösser. Die Welle muss nach oben. Wer kann sie dorthin ziehen?', dazu(ring(b, 210, 72, 20, 30), (s) => geschw(s, 210, 160, 210, 206))],
      ['a) Nur die oberen Magnete ziehen nach oben. Mehr Strom heisst mehr Kraft. Der Regler macht also: <b>Er gibt den oberen Magneten mehr Strom</b>.', dazu(o, (s) => { kraft(s, 236, 134, 262, 108); kraft(s, 184, 134, 158, 108); })],
      ['a) Mehr Strom unten wäre falsch: Diese Magnete ziehen die Welle noch weiter hinunter.', dazu(u, (s) => { kraft(s, 236, 186, 262, 212); kraft(s, 184, 186, 158, 212); })],
      ['b) Kein Teil berührt das andere. Das lohnt sich bei sehr hohen Drehzahlen und ohne Öl. Also: <b>Schnelle Turbo-Vakuumpumpe</b>.', tafel('Lohnt sich der Aufwand?', [['Vakuumpumpe', 'sehr schnell, kein Öl'], ['Anhänger', 'langsam: Wälzlager genügt'], ['Schranktüre', 'Gleitlager genügt']], { haken: [true, false, false] })],
      ['c) Verfolge die Leitungen im Bild: Sensor, Regler, Strom. Ohne sie fällt die Welle ab. Der Nachteil: <b>Braucht dauernd Strom und Regler</b>.', ring(b, 530, 162, 94, 40)],
      ['c) «Nützt sich schnell ab» ist falsch: Rund um die Welle ist ein Luftspalt. Ohne Berührung gibt es keinen Verschleiss.', ring(b, 210, 160, 62)],
    ]);
  },
  la55: (p) => {
    const st = p.L[p.i][1] as 0 | 1, art = st ? 'statisch' : 'dynamisch', b: Bild = () => M.luftlager(art);
    const H = [['«keine Druckluft»', 'Die drehende Scheibe reisst Luft mit und zieht sie unter den Kopf. Die Bewegung macht den Druck.'], ['«im Stillstand auf Druckluft»', 'Die Spindel schwebt schon, bevor sie dreht. Der Druck kommt aus der Leitung.'], ['«sehr langsam, trotzdem ohne Berührung»', 'Langsame Bewegung zieht kaum Luft in den Spalt. Der Druck muss von aussen kommen.'], ['«berührt nur beim Anlaufen und Auslaufen»', 'Ohne Drehung trägt nichts. Also macht erst die Drehung den Druck.']][p.i];
    const T: [string, string][] = [['dynamisch', 'Druck durch Bewegung'], ['statisch', 'Druck von aussen']];
    return E([
      ['Entscheidend ist eine einzige Frage: Woher kommt der <b>Druck</b> der Luft? Suche im Text den Hinweis.', tafel('Hinweis im Text', [[H[0]]], { mark: 0 })],
      [H[1], b],
      ['a) Übersetze die Wörter: Aero heisst Luft. Dynamisch heisst durch Bewegung. Statisch heisst auch im Stillstand.', tafel('Zwei Arten', T)],
      [`a) Hier ist es ein <b>${st ? 'Aerostatisches' : 'Aerodynamisches'} Luftlager</b>.`, tafel('Zwei Arten', T, { mark: st })],
      [`b) Bei Öl heisst es hydro statt aero, der Rest bleibt gleich. Gleich arbeitet: <b>Die ${st ? 'hydrostatische' : 'hydrodynamische'} Schmierung</b>.`, tafel('Gleiches Prinzip', [['aerodynamisch', 'hydrodynamisch'], ['aerostatisch', 'hydrostatisch']], { mark: st, x2: 300 })],
      ['b) Die Ölnebelschmierung passt nicht: Sie bringt nur feine Tropfen in ein Wälzlager. Eine Welle tragen kann der Nebel nicht.', () => M.oelnebel()],
    ]);
  },
  la56: (p) => {
    const b: Bild = () => M.kugelbrunnen(`⌀${fmt(p.d, 1)} m`, `⌀${fmt(p.df, 2)} m`);
    const V = rund((Math.PI * p.d ** 3) / 6, 5), m = rund(2700 * V, 1), F = rund(m * 9.81, 0), A = rund((Math.PI * p.df ** 2) / 4, 4), q = F / A;
    return E([
      [gegGes(`Granitkugel <l>d = ${fmt(p.d, 1)} m</l>, ϱ = 2700 kg/m³<br>Wasserfläche <l>d_F = ${fmt(p.df, 2)} m</l>, g = 9,81 N/kg`, 'Masse m in kg, Gewichtskraft F_G in kN, Druck p in bar'), b],
      ['Denke rückwärts: Das Wasser muss die Kugel gerade tragen. Für den Druck brauchst du die <f>Gewichtskraft</f>, dafür die Masse, dafür das Volumen.', tafel('Weg', [['1. Volumen V', 'aus d'], ['2. Masse m', 'V mal Dichte'], ['3. Gewichtskraft F_G', 'm mal g'], ['4. Druck p', 'F_G geteilt durch Fläche A']], { x2: 320 })],
      [`a) Volumen der Kugel: V = π · d³ : 6 = π · (${fmt(p.d, 1)} m)³ : 6 = ${fmt(V, 5)} m³.`, mitZeilen(hebe(b, `⌀${fmt(p.d, 1)} m`), [`V = ${fmt(V, 5)} m³`])],
      [`a) Masse: m = ϱ · V = 2700 kg/m³ · ${fmt(V, 5)} m³ = ${fmt(m, 1)} kg, also rund <b>${fmt(m, 0)} kg</b>.`, mitZeilen(b, [`m = ${fmt(m, 0)} kg`], { resultat: true })],
      [`b) Gewichtskraft: <f>F_G</f> = m · g = ${fmt(m, 1)} kg · 9,81 N/kg = ${fmt(F, 0)} N = <b>${fmt(F / 1000, 2)} kN</b>. 1000 N sind 1 kN.`, mitZeilen(hebe(b, /^F/), [`F_G = ${fmt(F / 1000, 2)} kN`], { resultat: true })],
      [`c) Das Wasser trägt nur auf der kleinen Kreisfläche mit d_F, nicht auf der ganzen Kugelbreite. A = π · (${fmt(p.df, 2)} m)² : 4 = ${fmt(A, 4)} m².`, mitZeilen(hebe(b, `⌀${fmt(p.df, 2)} m`), [`A = ${fmt(A, 4)} m²`])],
      [`c) Druck: p = F_G : A = ${fmt(F, 0)} N : ${fmt(A, 4)} m² = ${fmt(q, 0)} N/m². 100 000 N/m² sind 1 bar. Also <b>p = ${fmt(q / 1e5, 2)} bar</b>.`, mitZeilen(b, [`p = ${fmt(q / 1e5, 2)} bar`], { resultat: true })],
      [`Kontrolle: Im Wasser drückt jeder Meter Tiefe mit etwa 0,1 bar. ${fmt(q / 1e5, 2)} bar entsprechen rund ${fmt(q / 1e4, 0)} m Wassersäule. Eine Wasserleitung hat mehrere bar, das genügt gut.`, tafel('Ist das möglich?', [['nötig', `${fmt(q / 1e5, 2)} bar`], ['Wasserleitung', 'mehrere bar']], { haken: [null, true] })],
    ]);
  },
  la57: (p) => {
    const f = (z?: 'hoch' | 'mind', w = true) => felder(p, z, w), h = p.es + p.tb;
    return E([
      [gegGes(`Welle ⌀${p.d} ${p.t}: +${p.es} µm und +${p.ei} µm<br>Lagerbohrung: 0 µm und −${p.tb} µm`, 'Höchstübermass und Mindestübermass in µm'), f()],
      ['Übermass heisst: Die Welle ist dicker als das Loch. Zeichne die Felder. Liegt das Wellenfeld höher als das Bohrungsfeld, gibt es immer Übermass.', f(undefined, false)],
      ['a) Am meisten Übermass gibt es mit der <b>dicksten</b> Welle und dem <b>kleinsten</b> Loch. Das sind die Ränder, die am weitesten auseinander liegen.', f('hoch')],
      [`a) Höchstübermass = ${p.es} µm − (−${p.tb} µm). Minus minus gibt plus: ${p.es} + ${p.tb} = <b>${h} µm</b>.`, mitZeilen(f('hoch'), [`${p.es} + ${p.tb} = ${h} µm`], { resultat: true })],
      ['b) Am wenigsten Übermass gibt es mit der <b>dünnsten</b> Welle und dem <b>grössten</b> Loch. Das sind die Ränder, die am nächsten beieinander liegen.', f('mind')],
      [`b) Mindestübermass = ${p.ei} µm − 0 µm = <b>${p.ei} µm</b>.`, mitZeilen(f('mind'), [`${p.ei} − 0 = ${p.ei} µm`], { resultat: true })],
      [`Kontrolle: Der Unterschied muss gleich gross sein wie beide Toleranzen zusammen. ${h} − ${p.ei} = ${h - p.ei} µm. Welle ${p.es - p.ei} µm + Bohrung ${p.tb} µm = ${p.es - p.ei + p.tb} µm. Stimmt.`, tafel('Kontrolle', [['Höchst − Mindest', `${h - p.ei} µm`], ['beide Toleranzen', `${p.es - p.ei} + ${p.tb} = ${p.es - p.ei + p.tb} µm`]], { haken: [true, true] })],
    ]);
  },
  la83: (p) => {
    const st = p.a === 'statisch', b: Bild = () => M.luftlager(p.a);
    const duese = [[-45], [45], [135], [225]].reduce<Bild>((x, [g]) => ring(x, 230 + 128 * Math.cos((g * Math.PI) / 180), 160 + 128 * Math.sin((g * Math.PI) / 180), 26), b);
    return E([
      ['Suche im Bild zwei Dinge: Gibt es eine <b>Zufuhr</b> von aussen? Und ist der Spalt rundherum gleich breit?', b],
      [st ? 'Durch den Ring führen vier Bohrungen. Dort strömt <v>Druckluft</v> ein. Die Welle liegt genau in der Mitte.' : 'Der Ring ist geschlossen, es gibt keine Bohrung. Die Welle liegt nicht in der Mitte. Unten rechts wird der Spalt eng.', st ? duese : ring(b, 297, 229, 34)],
      [st ? 'a) Druck von aussen heisst statisch. Es ist ein <b>Aerostatisches Luftlager</b>.' : 'a) Druck durch Bewegung heisst dynamisch. Es ist ein <b>Aerodynamisches Luftlager</b>.', tafel('Zwei Arten', [['dynamisch', 'Druck durch Bewegung'], ['statisch', 'Druck von aussen']], { mark: st ? 1 : 0 })],
      [st ? 'b) Der Druck kommt also <b>von Druckluft aus einer Leitung</b>. Von der Drehung kommt er nicht: Einen engen Keil gibt es hier nicht.' : 'b) Der Druck kommt also <b>von der Drehung der Welle</b>. Sie reisst Luft in den engen Keil. Eine Leitung ist nicht da.', st ? duese : dazu(b, (s) => drehsinn(s, 240, 169, 96, true, -60, 95))],
      [st ? 'c) Die Druckluft ist schon da, bevor die Welle dreht. Der Film trägt darum <b>schon im Stillstand</b>.' : 'c) Ohne Drehung kommt keine Luft in den Keil. Der Film trägt darum <b>erst ab einer gewissen Drehzahl</b>.', tafel('Trägt die Luft?', [['Stillstand', st ? 'ja' : 'nein, Welle liegt auf'], ['schnelle Drehung', 'ja']], { haken: [st, true] })],
      [st ? 'c) Vorteil: Beim Anlaufen reibt nichts. Öl braucht es keines, «nur wenn Öl im Spalt ist» wäre ein Gleitlager.' : 'c) Beim Anlaufen und Auslaufen berührt die Welle kurz das Lager. Öl braucht es trotzdem keines, sonst wäre es kein Luftlager.', ring(b, 230, 160, 96)],
    ]);
  },
};
