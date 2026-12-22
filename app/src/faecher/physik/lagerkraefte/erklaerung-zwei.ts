// Bild-Erklärungen zur Lernkarte «Träger auf zwei Lagern» (l1–l15, l34, l36, l38, l39, l41, l43, l44).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { ersatz, traegerErkl, trBild, type Tr } from './erklaerung-bild';
import { ZWEI } from './zwei';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type P = any;
const T = Object.fromEntries(ZWEI.map((t) => [t.id, t]));
const D = (id: string, p: P): Bild => () => T[id].draw!(p);
const teil = (id: string, p: P) => nurBis(D(id, p), 'bauteil');

export const S_ZWEI: SchrittMap = {
  l1: (p) => {
    const h = p.F / 2, t: Tr = { l: p.l, u: 'kN', ul: 'mm', P: 'A', lasten: [{ n: 'F', F: p.F, x: p.l / 2, arm: 'l : 2' }] };
    const beide = () => ersatz({ l: p.l, lasten: [{ x: p.l / 2, lab: `F = ${p.F} kN` }], A: 'F_A', B: 'F_B', P: 'A', arme: [{ x: p.l / 2, lab: `${p.l / 2} mm` }] });
    return E([
      [gegGes(`${f(`F = ${p.F} kN`)} in der Mitte, ${l(`l = ${p.l} mm`)}`, `${f('F_A')} und ${f('F_B')} in kN`), teil('l1', p)],
      [`Schau auf die Abstände: Von A bis zur Last sind es ${l(`${p.l / 2} mm`)}. Von B bis zur Last auch. Der Träger ist symmetrisch.`, hebe(D('l1', p), `${p.l / 2}`)],
      [`Freimachen: Die Lager drücken von unten. Sie heissen jetzt ${f('F_A')} und ${f('F_B')}. Keines liegt näher an der Last. Darum tragen beide gleich viel.`, trBild(t)],
      [`Einsetzen: ${eq(`${f('F_A')} = ${f('F_B')} = ${f(`${p.F} kN`)} : 2`)}`, mitZeilen(trBild(t), ['F_A = F_B = F : 2', `F_A = F_B = ${p.F} kN : 2`])],
      [`Resultat: ${eq(f(`F_A = F_B = ${fmt(h)} kN`))}`, mitZeilen(trBild(t, { FA: true, FB: true }), [`F_A = F_B = ${fmt(h)} kN`], { resultat: true })],
      [`Kontrolle mit Momenten um A: ${f('F')} dreht mit ${eq(`${p.F} · ${p.l / 2} = ${m(`${fmt((p.F * p.l) / 2)} kN·mm`)}`)}. ${f('F_B')} hält mit ${eq(`${fmt(h)} · ${p.l} = ${m(`${fmt(h * p.l)} kN·mm`)}`)} dagegen. Beides ist gleich.`, mitZeilen(beide, [`${p.F} kN · ${p.l / 2} mm = ${fmt((p.F * p.l) / 2)} kN·mm`, `${fmt(h)} kN · ${p.l} mm = ${fmt(h * p.l)} kN·mm`])],
    ]);
  },

  l2: (p) => {
    const nah = p.a < p.l / 2 ? 'A' : 'B';
    return traegerErkl({ l: p.l, u: 'kN', ul: 'mm', P: 'A', lasten: [{ n: 'F', F: p.F, x: p.a, arm: 'a' }] }, {
      geg: `${f(`F = ${p.F} kN`)}, ${l(`a = ${p.a} mm`)}, ${l(`l = ${p.l} mm`)}`, ges: `${f('F_A')} und ${f('F_B')} in kN`, start: teil('l2', p),
      lesen: [`Schätze zuerst: Die Last steht näher bei ${nah}. Also muss Lager ${nah} mehr tragen. Halbieren geht hier nicht.`, hebe(D('l2', p), `a = ${p.a}`, `b = ${p.l - p.a}`)],
      frei: `Freimachen: Nimm die Lager weg. Zeichne dafür die Kräfte ${f('F_A')} und ${f('F_B')} nach oben. Der Träger ist nur noch eine Linie.`,
      dreh: `Zwei Kräfte sind unbekannt. Leg den ${m('Drehpunkt')} in A. Dann hat ${f('F_A')} keinen Hebelarm und fällt weg. Es bleibt nur ${f('F_B')}.`,
      schluss: [`Passt die Schätzung? Ja: Lager ${nah} liegt näher an der Last und trägt mehr.`],
    });
  },

  l3: (p) => {
    const L = p.a + p.b;
    return traegerErkl({ l: L, u: 'N', ul: 'mm', P: 'A', lasten: [{ n: 'F', F: p.F, x: p.a, arm: 'l_1' }] }, {
      geg: `${f(`F = ${p.F} N`)}, ${l(`${p.a} mm`)} bis A, ${l(`${p.b} mm`)} bis B`, ges: `${f('F_A')} und ${f('F_B')} in N`, start: teil('l3', p),
      lesen: [`Der Lagerabstand l fehlt im Text. Rechne ihn aus den zwei Massen: ${eq(l(`l = ${p.a} mm + ${p.b} mm = ${L} mm`))}`, hebe(D('l3', p), `l = ${L}`)],
      frei: `Ersatzbild: Der Schlitten ist der Träger. Jede Wälzführung drückt von unten dagegen. So wird aus der Maschine ein Träger auf zwei Stützen.`,
      dreh: `Leg den ${m('Drehpunkt')} in die Führung A. ${f('F_A')} geht durch den Drehpunkt und dreht nichts. So bleibt eine Unbekannte: ${f('F_B')}.`,
    });
  },

  l4: (p) => {
    const L = p.a + p.b, nah = p.a < p.b ? 'A' : 'B';
    return traegerErkl({ l: L, u: 'kN', ul: 'mm', P: 'A', d: 3, lasten: [{ n: 'F', F: p.F, x: p.a, arm: 'l_1' }] }, {
      geg: `${f(`F = ${fmt(p.F)} kN`)}, ${l(`${p.a} mm`)} bis A, ${l(`${p.b} mm`)} bis B`, ges: `${f('F_A')} und ${f('F_B')} in kN`, start: teil('l4', p),
      lesen: [`Lagerabstand zuerst: ${eq(l(`l = ${p.a} mm + ${p.b} mm = ${L} mm`))}. Der Fräser sitzt nicht in der Mitte des Dorns.`, hebe(D('l4', p), `l = ${L}`)],
      frei: `Ersatzbild: Der Fräsdorn ist der Träger. Die Schnittkraft ist die Last. Du darfst sie von oben zeichnen, die Beträge bleiben gleich.`,
      dreh: `${m('Drehpunkt')} in Lager A. Damit fällt ${f('F_A')} aus der Momentenrechnung.`,
      schluss: [`Für die Werkstatt: Lager ${nah} bekommt mehr Kraft. Dort sitzt der Fräser näher.`],
    });
  },

  l5: (p) => traegerErkl({ l: p.l, u: 'kN', ul: 'mm', P: 'A', d: 3, lasten: [{ n: 'F_1', F: p.F1, x: p.l1, arm: 'l_1' }, { n: 'F_2', F: p.F2, x: p.l2, arm: 'l_2' }] }, {
    geg: `${f(`F_1 = ${fmt(p.F1)} kN`)}, ${l(`l_1 = ${p.l1} mm`)}, ${f(`F_2 = ${fmt(p.F2)} kN`)}, ${l(`l_2 = ${p.l2} mm`)}, ${l(`l = ${p.l} mm`)}`, ges: `${f('F_A')} und ${f('F_B')} in kN`, start: teil('l5', p),
    lesen: [`Achte auf die Masse: ${l('l_1')} und ${l('l_2')} beginnen beide bei A. Das ist praktisch, denn so sind sie schon fertige Hebelarme.`, hebe(D('l5', p), `l_1 = ${p.l1}`, `l_2 = ${p.l2}`)],
    frei: `Freimachen: Die Welle wird zur Linie. Jedes Zahnrad drückt mit einer Kraft nach unten. Die zwei Lager drücken nach oben.`,
    dreh: `${m('Drehpunkt')} in A wählen. Dort beginnen die Masse, und ${f('F_A')} fällt weg.`,
  }),

  l6: (p) => {
    const x2 = p.l - p.c;
    return traegerErkl({ l: p.l, u: 'N', ul: 'mm', P: 'A', lasten: [{ n: 'F_1', F: p.F1, x: p.a, arm: 'l_1' }, { n: 'F_2', F: p.F2, x: x2, arm: 'l_2' }] }, {
      geg: `${f(`F_1 = ${p.F1} N`)}, ${l(`${p.a} mm`)} ab A, ${f(`F_2 = ${p.F2} N`)}, ${l(`${p.c} mm`)} ab B, ${l(`l = ${p.l} mm`)}`, ges: `${f('F_A')} und ${f('F_B')} in N`, start: teil('l6', p),
      lesen: [`Vorsicht: ${f('F_2')} ist von B aus bemasst. Ab A gemessen ist der Abstand ${eq(l(`l_2 = ${p.l} mm − ${p.c} mm = ${x2} mm`))}`, hebe(D('l6', p), `${p.c}`)],
      frei: `Freimachen: Zwei Lasten nach unten, zwei Lagerkräfte nach oben. Das Gewicht des Trägers zählt hier nicht.`,
      dreh: `${m('Drehpunkt')} in A. Ab jetzt gelten nur noch Abstände ab A. Darum hast du ${l('l_2')} umgerechnet.`,
      extra: { falle: `Den Abstand ${p.c} mm als Hebelarm von F_2 nehmen. Er beginnt bei B, der Drehpunkt liegt aber in A.` },
    });
  },

  l7: (p) => traegerErkl({ l: p.l, u: 'kN', ul: 'mm', P: 'A', lasten: [{ n: 'F_1', F: p.F1, x: p.l1, arm: 'l_1' }, { n: 'F_2', F: p.F2, x: p.l2, arm: 'l_2' }] }, {
    geg: `${f(`F_1 = ${p.F1} kN`)}, ${l(`l_1 = ${p.l1} mm`)}, ${f(`F_2 = ${p.F2} kN`)}, ${l(`l_2 = ${p.l2} mm`)}, ${l(`l = ${p.l} mm`)}`, ges: `${f('F_A')} und ${f('F_B')} in kN`, start: teil('l7', p),
    frei: `Freimachen: Das Zahnrad drückt mit ${f('F_1')}, die Riemenscheibe mit ${f('F_2')}. Die Lager halten mit ${f('F_A')} und ${f('F_B')} dagegen.`,
    dreh: `${m('Drehpunkt')} in A. Stell dir vor, die Welle ist dort angenagelt. Beide Lasten wollen sie rechts herum drehen. Nur ${f('F_B')} hält dagegen.`,
    schluss: [`Zweite schnelle Kontrolle: ${eq(`${f('F_A')} + ${f('F_B')} = ${fmt(p.F1 + p.F2)} kN`)}. So gross ist auch die Summe der Lasten.`],
  }),

  l8: (p) => {
    const x2 = p.l - p.c;
    return traegerErkl({ l: p.l, u: 'N', ul: 'mm', P: 'A', lasten: [{ n: 'F_1', F: p.F1, x: p.a, arm: 'l_1' }, { n: 'F_2', F: p.F2, x: x2, arm: 'l_2' }] }, {
      geg: `Schraubstock ${f(`F_1 = ${p.F1} N`)}, ${l(`${p.a} mm`)} ab A, Werkstück ${f(`F_2 = ${p.F2} N`)}, ${l(`${p.c} mm`)} ab B, ${l(`l = ${p.l} mm`)}`, ges: `${f('F_A')} und ${f('F_B')} in N`, start: teil('l8', p),
      lesen: [`Das Werkstück ist ab Bock B bemasst. Für den Drehpunkt A brauchst du den Rest: ${eq(l(`l_2 = ${p.l} mm − ${p.c} mm = ${x2} mm`))}`, hebe(D('l8', p), `${p.c}`)],
      frei: `Freimachen: Die Werkbankplatte ist der Träger. Schraubstock und Werkstück drücken nach unten, die Böcke nach oben.`,
      dreh: `${m('Drehpunkt')} auf Bock A. Die Platte kippt in Gedanken um diesen Bock. ${f('F_A')} geht durch den Drehpunkt und fällt weg.`,
    });
  },

  l9: (p) => {
    const FG = p.m * 9.81, FB = (FG * p.a) / p.l, FA = FG - FB, t: Tr = { l: p.l, u: 'N', ul: 'mm', P: 'A', lasten: [{ n: 'F_G', F: FG, x: p.a, arm: 'a' }] };
    const b = tausche(D('l9', p), [`m = ${p.m} kg`, `F_G = ${fmt(FG)} N`]);
    const roh = trBild(t, { P: 'A', arme: true, sinn: true });
    return E([
      [gegGes(`m = ${p.m} kg, ${l(`a = ${p.a} mm`)}, ${l(`l = ${p.l} mm`)}, g = 9,81 m/s²`, `a) ${f('F_G')}, b) ${f('F_B')}, c) ${f('F_A')} in N`), teil('l9', p)],
      [`a) Im Bild steht eine Masse in kg. Lager tragen aber Kräfte. Darum zuerst die Gewichtskraft: ${eq(`${f('F_G')} = ${p.m} kg · 9,81 m/s² = ${f(`${fmt(FG)} N`)}`)}`, mitZeilen(b, [`F_G = ${p.m} kg · 9,81 m/s²`, `F_G = ${fmt(FG)} N`], { resultat: true })],
      [`Jetzt ist es ein normaler Träger mit einer Last. ${m('Drehpunkt')} in A, dann fällt ${f('F_A')} weg.`, trBild(t, { P: 'A' })],
      [`Um A dreht ${f('F_G')} mit dem Hebelarm ${l('a')} rechts herum. ${f('F_B')} hält mit dem langen Hebelarm ${l('l')} dagegen: ${eq(`${f('F_B')} · ${l('l')} = ${f('F_G')} · ${l('a')}`)}`, roh],
      [`b) Durch ${l('l')} teilen und einsetzen: ${eq(`${f('F_B')} = ${fmt(FG)} N · ${l(`${p.a} mm`)} : ${l(`${p.l} mm`)} = ${f(`${fmt(FB)} N`)}`)}`, mitZeilen(trBild(t, { P: 'A', arme: true, FB: true }), [`F_B = ${fmt(FG)} N · ${p.a} mm : ${p.l} mm`, `F_B = ${fmt(FB)} N`], { resultat: true })],
      [`c) ↑F = ↓F: ${eq(`${f('F_A')} = ${fmt(FG)} N − ${fmt(FB)} N = ${f(`${fmt(FA)} N`)}`)}`, mitZeilen(trBild(t, { FA: true, FB: true }), [`F_A = ${fmt(FG)} N − ${fmt(FB)} N`, `F_A = ${fmt(FA)} N`], { resultat: true })],
      [`Kontrolle mit dem Anteil: Die Katze steht bei ${eq(`${p.a} : ${p.l} = ${fmt(p.a / p.l)}`)} der Länge. B muss also ${fmt((p.a / p.l) * 100)} % tragen: ${eq(`${fmt(FB)} : ${fmt(FG)} = ${fmt(FB / FG)}`)}. Stimmt.`, trBild(t, { FA: true, FB: true, arme: true, P: 'A' })],
    ], { falle: 'Mit den kg weiterrechnen. Die Lagerkraft ist eine Kraft, also zuerst m · g.' });
  },

  l10: (p) => {
    const L = p.a + p.b;
    return traegerErkl({ l: L, lN: '(a + b)', u: 'kN', ul: 'mm', P: 'B', AN: 'F_S', lasten: [{ n: 'F_Sch', F: p.F, x: p.a, arm: 'b' }] }, {
      geg: `${f(`F_Sch = ${p.F} kN`)}, ${l(`a = ${p.a} mm`)}, ${l(`b = ${p.b} mm`)}`, ges: `a) ${f('F_S')} auf das Werkstück, b) ${f('F_B')} auf den Stützklotz`, start: teil('l10', p),
      lesen: [`Schau, wo die Pratze aufliegt: links auf dem Werkstück (A), rechts auf dem Stützklotz (B). Die Schraube zieht dazwischen nach unten.`, D('l10', p)],
      frei: `Die Pratze ist also ein Träger auf zwei Lagern. Die Schraube ist die Last. Der Lagerabstand ist ${eq(l(`a + b = ${L} mm`))}`,
      dreh: `Gesucht ist zuerst ${f('F_S')} in A. Leg darum den ${m('Drehpunkt')} in B. Dann fällt ${f('F_B')} weg.`,
      schluss: [`Die Schraube sitzt nahe am Werkstück. Darum geht der grössere Teil der Kraft dorthin. Genau das will man beim Spannen.`],
      extra: { falle: 'a und b vertauschen. Zum Drehpunkt B gehört der Hebelarm b der Schraube.', alltag: 'Beim Nussknacker mit der Nuss nahe am Gelenk ist es gleich: Wo die Kraft nahe ist, drückt es stark.' },
    });
  },

  l11: (p) => traegerErkl({ l: p.l, u: 'kN', ul: 'mm', P: 'A', lasten: [{ n: 'F', F: p.F, x: p.a, arm: 'a' }, { n: 'F_G', F: p.FG, x: p.l / 2, arm: 'l : 2' }] }, {
    geg: `${f(`F = ${p.F} kN`)}, ${l(`a = ${p.a} mm`)}, ${f(`F_G = ${fmt(p.FG)} kN`)}, ${l(`l = ${p.l} mm`)}`, ges: `${f('F_A')} und ${f('F_B')} in kN`, start: teil('l11', p),
    lesen: [`Der Träger wiegt selbst etwas. Sein Gewicht verteilt sich überall, wirkt aber wie eine Kraft im Schwerpunkt: bei ${l(`l : 2 = ${p.l / 2} mm`)}.`, hebe(D('l11', p), `l : 2 = ${p.l / 2}`)],
    frei: `Freimachen: Jetzt hast du zwei Lasten, ${f('F')} und ${f('F_G')}. Das Eigengewicht behandelst du genau wie jede andere Kraft.`,
    dreh: `${m('Drehpunkt')} in A. Beide Lasten drehen den Träger rechts herum nach unten. ${f('F_B')} hält dagegen.`,
    schluss: [`Zum Prüfen im Kopf: Vom Eigengewicht trägt jedes Lager die Hälfte, also ${fmt(p.FG / 2)} kN. Der Rest kommt von ${f('F')}.`],
    extra: { falle: 'Das Eigengewicht vergessen oder ihm den Hebelarm l geben. Es wirkt in der Mitte: l : 2.' },
  }),

  l12: (p) => {
    const [z, n] = p.q, t = z / n, b1 = p.F1 * t, a1 = p.F1 - b1, h = p.F2 / 2, FB = b1 + h, FA = a1 + h, x = p.l * t;
    const nur1 = (A: string, B: string) => () => ersatz({ l: p.l, lasten: [{ x, lab: `F_1 = ${p.F1} N` }], A, B, P: 'A', arme: [{ x, lab: `${z}/${n} · l` }] });
    const nur2 = (A: string, B: string) => () => ersatz({ l: p.l, lasten: [{ x: p.l / 2, lab: `F_2 = ${p.F2} N` }], A, B });
    const alle = () => ersatz({ l: p.l, lasten: [{ x, lab: `F_1 = ${p.F1} N` }, { x: p.l / 2, lab: `F_2 = ${p.F2} N` }], A: `F_A = ${fmt(FA)} N`, B: `F_B = ${fmt(FB)} N` });
    return E([
      [gegGes(`Maler ${f(`F_1 = ${p.F1} N`)} bei ${l(`${z}/${n} · l`)}, Eimer ${f(`F_2 = ${p.F2} N`)} in der Mitte`, `${f('F_A')} und ${f('F_B')} in N, ohne Taschenrechner`), teil('l12', p)],
      [`Rechne die zwei Lasten einzeln und zähle am Schluss zusammen. Das geht im Kopf viel leichter.`, D('l12', p)],
      [`Zuerst nur der Maler. Um A gilt ${eq(`${f('F_B')} · ${l('l')} = ${f('F_1')} · ${l(`${z}/${n} · l`)}`)}. Das ${l('l')} kürzt sich weg. B trägt also ${z}/${n} der Last.`, nur1('Rest', `B trägt ${z}/${n}`)],
      [`Einsetzen: B trägt ${eq(`${z}/${n} · ${p.F1} N = ${f(`${fmt(b1)} N`)}`)}. A trägt den Rest: ${eq(`${p.F1} N − ${fmt(b1)} N = ${f(`${fmt(a1)} N`)}`)}`, nur1(`${fmt(a1)} N`, `${fmt(b1)} N`)],
      [`Jetzt nur der Eimer. Er steht in der Mitte. Also halb und halb: ${eq(`${p.F2} N : 2 = ${f(`${fmt(h)} N`)}`)} pro Bock.`, nur2(`${fmt(h)} N`, `${fmt(h)} N`)],
      [`Zusammenzählen: ${eq(`${f('F_A')} = ${fmt(a1)} N + ${fmt(h)} N = ${f(`${fmt(FA)} N`)}`)} und ${eq(`${f('F_B')} = ${fmt(b1)} N + ${fmt(h)} N = ${f(`${fmt(FB)} N`)}`)}`, mitZeilen(alle, [`F_A = ${fmt(a1)} N + ${fmt(h)} N = ${fmt(FA)} N`, `F_B = ${fmt(b1)} N + ${fmt(h)} N = ${fmt(FB)} N`])],
      [`Kontrolle: ${eq(`${fmt(FA)} N + ${fmt(FB)} N = ${fmt(FA + FB)} N`)}. Das sind Maler und Eimer zusammen. Bock ${t < 0.5 ? 'A' : 'B'} liegt näher beim Maler und trägt mehr.`, alle],
    ], { falle: 'Den Anteil dem falschen Lager geben. Der Abstand ab A gibt den Anteil von B.' });
  },

  l13: (p) => {
    const b = p.l - p.a, FA = (p.F * b) / p.l, Fb = (p.F * p.a) / p.l, t: Tr = { l: p.l, u: 'kN', ul: 'mm', P: 'B', lasten: [{ n: 'F', F: p.F, x: p.a, arm: 'b' }] };
    const anna = () => ersatz({ l: p.l, lasten: [{ x: p.a, lab: `F = ${p.F} kN` }], A: `Anna: ${fmt(Fb)} kN?`, B: 'F_B' });
    return E([
      [`Die Frage: Anna sagt, A trägt ${f(`${fmt(Fb)} kN`)}. Stimmt das? Schau zuerst, wo die Last steht.`, D('l13', p)],
      [`Prüfe mit Gefühl: Die Last steht nahe bei A. Also muss A den grösseren Teil tragen, mehr als die Hälfte von ${p.F} kN. Annas Wert ist aber kleiner.`, anna],
      [`Jetzt rechnen. ${f('F_A')} ist gesucht, also kommt der ${m('Drehpunkt')} nach B. Der Hebelarm der Last reicht dann von B bis zur Last: ${l(`b = ${p.l} − ${p.a} = ${b} mm`)}.`, trBild(t, { P: 'B', arme: true, sinn: true })],
      [`Richtig ist: ${eq(`${f('F_A')} = ${p.F} kN · ${l(`${b} mm`)} : ${l(`${p.l} mm`)} = ${f(`${fmt(FA)} kN`)}`)}`, mitZeilen(trBild(t, { P: 'B', arme: true, FA: true }), [`F_A = F · b : l = ${fmt(FA)} kN`], { resultat: true })],
      [`Anna hat mit ${l('a')} gerechnet. Der Hebelarm ${l('a')} gehört zum Drehpunkt A und damit zu ${f('F_B')}. Sie hat ${f('F_A')} und ${f('F_B')} vertauscht.`, mitZeilen(trBild(t, { FA: true, FB: true }), [`F · a : l = ${fmt(Fb)} kN ist F_B`])],
      [`Durch ${l('a')} teilen hilft auch nicht: Im Nenner steht immer der Lagerabstand ${l('l')}. Kontrolle: ${eq(`${fmt(FA)} kN + ${fmt(Fb)} kN = ${p.F} kN`)}`, trBild(t, { FA: true, FB: true, P: 'B', arme: true })],
    ], { test: 'Merksatz: Der Hebelarm gehört immer zum anderen Lager. Und: Das Lager nahe der Last trägt mehr.' });
  },

  l14: (p) => {
    const an = p.a / 2, FB = (p.F * an) / p.l, FA = p.F - FB, alt = p.F - (p.F * p.a) / p.l;
    const t0: Tr = { l: p.l, u: 'kN', ul: 'mm', P: 'A', lasten: [{ n: 'F', F: p.F, x: p.a, arm: 'a_alt' }] }, t: Tr = { ...t0, lasten: [{ n: 'F', F: p.F, x: an, arm: 'a_neu' }] };
    return E([
      [gegGes(`${f(`F = ${p.F} kN`)}, ${l(`l = ${p.l} mm`)}, ${l(`a = ${p.a} mm`)}, danach die Hälfte`, `a) Wird ${f('F_A')} grösser? b) ${f('F_A')} neu in kN`), trBild(t0)],
      [`Vorher: Die Last steht ${l(`${p.a} mm`)} von A. Lager A trägt ${f(`${fmt(alt)} kN`)}.`, trBild(t0, { P: 'A', arme: true, FA: true })],
      [`Nachher: ${eq(l(`a_neu = ${p.a} mm : 2 = ${an} mm`))}. Die Last ist näher bei A.`, trBild(t, { P: 'A', arme: true })],
      [`a) Ein Lager trägt mehr, je näher die Last kommt. Also wird ${f('F_A')} <b>grösser</b> und ${f('F_B')} kleiner. Die Summe bleibt ${p.F} kN.`, trBild(t)],
      [`b) Drehpunkt A: ${f('F')} dreht mit ${l('a_neu')} rechts, ${f('F_B')} mit ${l('l')} links. ${eq(`${f('F_B')} = ${p.F} kN · ${l(`${an} mm`)} : ${l(`${p.l} mm`)} = ${f(`${fmt(FB)} kN`)}`)}`, mitZeilen(trBild(t, { P: 'A', arme: true, sinn: true, FB: true }), [`F_B = ${p.F} kN · ${an} mm : ${p.l} mm`, `F_B = ${fmt(FB)} kN`])],
      [`Resultat aus ↑F = ↓F: ${eq(`${f('F_A')} = ${p.F} kN − ${fmt(FB)} kN = ${f(`${fmt(FA)} kN`)}`)}`, mitZeilen(trBild(t, { FA: true, FB: true }), [`F_A = ${p.F} kN − ${fmt(FB)} kN`, `F_A = ${fmt(FA)} kN`], { resultat: true })],
      [`Kontrolle mit a): Vorher ${fmt(alt)} kN, jetzt ${fmt(FA)} kN. ${f('F_A')} ist gewachsen. ${f('F_B')} hat sich halbiert, genau wie ${l('a')}.`, trBild(t, { FA: true, FB: true, P: 'A', arme: true })],
    ]);
  },

  l15: (p) => {
    const F = (p.Fb * p.l) / p.a, FA = F - p.Fb;
    const b = (o: { P?: boolean; arme?: boolean; F?: boolean; FA?: boolean } = {}) => () => ersatz({
      l: p.l, lasten: [{ x: p.a, lab: o.F ? `F = ${fmt(F)} kN` : 'F = ?' }], A: o.FA ? `F_A = ${fmt(FA)} kN` : 'F_A', B: `F_B = ${p.Fb} kN`, P: o.P ? 'A' : undefined, sinn: o.arme,
      arme: o.arme ? [{ x: p.a, lab: `a = ${p.a} mm` }, { x: p.l, lab: `l = ${p.l} mm` }] : undefined,
    });
    return E([
      [gegGes(`${f(`F_B = ${p.Fb} kN`)} (höchstens), ${l(`a = ${p.a} mm`)}, ${l(`l = ${p.l} mm`)}`, `a) ${f('F')} höchstens, b) ${f('F_A')}, beide in kN`), teil('l15', p)],
      [`Hier ist es umgekehrt: Eine Lagerkraft ist bekannt, die Last ist gesucht. Der Ansatz bleibt aber gleich.`, hebe(b(), `F_B = ${p.Fb} kN`)],
      [`${m('Drehpunkt')} in A. ${f('F_A')} ist unbekannt und fällt so weg. Es bleiben ${f('F')} und ${f('F_B')}.`, b({ P: true })],
      [`ΣM↻ = ΣM↺: ${eq(`${f('F')} · ${l('a')} = ${f('F_B')} · ${l('l')}`)}. Gesucht ist ${f('F')}. Darum beide Seiten durch ${l('a')} teilen, nicht durch ${l('l')}.`, mitZeilen(b({ P: true, arme: true }), ['F = F_B · l : a'])],
      [`a) Einsetzen: ${eq(`${f('F')} = ${f(`${p.Fb} kN`)} · ${l(`${p.l} mm`)} : ${l(`${p.a} mm`)} = ${f(`${fmt(F)} kN`)}`)}`, mitZeilen(b({ P: true, arme: true, F: true }), [`F = ${p.Fb} kN · ${p.l} mm : ${p.a} mm`, `F = ${fmt(F)} kN`], { resultat: true })],
      [`b) ↑F = ↓F: ${eq(`${f('F_A')} = ${fmt(F)} kN − ${p.Fb} kN = ${f(`${fmt(FA)} kN`)}`)}`, mitZeilen(b({ F: true, FA: true }), [`F_A = ${fmt(F)} kN − ${p.Fb} kN`, `F_A = ${fmt(FA)} kN`], { resultat: true })],
      [`Kontrolle vorwärts: ${eq(`${f('F_B')} = ${fmt(F)} kN · ${p.a} mm : ${p.l} mm = ${f(`${fmt((F * p.a) / p.l)} kN`)}`)}. Das ist genau der erlaubte Wert.`, b({ P: true, arme: true, F: true, FA: true })],
    ], { falle: 'Mit dem Kehrwert rechnen: F_B · a : l. Dann wäre F kleiner als F_B, das kann nicht sein.' });
  },

  l34: (p) => traegerErkl({ l: p.L, u: 'kN', ul: 'm', P: 'B', lasten: [{ n: 'F_1', F: p.F1, x: p.L - p.l1, arm: 'l_1' }, { n: 'F_2', F: p.F2, x: p.L - p.l2, arm: 'l_2' }] }, {
    geg: `${f(`F_1 = ${p.F1} kN`)}, ${l(`l_1 = ${p.l1} m`)}, ${f(`F_2 = ${p.F2} kN`)}, ${l(`l_2 = ${p.l2} m`)}, ${l(`l = ${p.L} m`)}`, ges: `a) ${f('F_A')} und b) ${f('F_B')} in kN`, start: teil('l34', p),
    lesen: [`Schau, wo die Masse beginnen: ${l('l_1')} und ${l('l_2')} laufen beide bis B. Sie sind also schon die Hebelarme zum Drehpunkt B.`, hebe(D('l34', p), `l_1 = ${p.l1} m`, `l_2 = ${p.l2} m`)],
    frei: `Freimachen: Die Kranbrücke wird zur Linie. Laufkatze und Antrieb drücken nach unten, die Kranbahnen A und B nach oben.`,
    dreh: `${m('Drehpunkt')} in B, wie verlangt. ${f('F_B')} hat dort keinen Hebelarm. Übrig bleibt ${f('F_A')} am langen Hebel ${l('l')}.`,
    extra: { falle: 'Hebelarme ab A messen, obwohl der Drehpunkt in B liegt.' },
  }),
};
