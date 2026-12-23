// Bild-Erklärung Karte «Kerbwirkung und Kraftfluss»: gt20–gt23, gt44, gt45, gt48. Kraftlinien magenta, Momente grün.
// Werte β_k und Formeln: Tabellenbuch Metall S. 49/50.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, txt } from '../../../core/draw/svg';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { BK, sigmaGW } from './aufgaben';
import * as B from './bilder';
import { M, R, WARM, ab, achse, bild, dopp, linie, linien, pf, riss, ring, saeulen, solo, strich, ton, weg, wort, type Balken, type S } from './erklaerung-bilder';

// ---------- gt20 ----------
const EIN = [44, 63, 82, 100, 118, 137, 156], AUS = [70, 80, 90, 100, 110, 120, 130];
export const flussStab = (g: S, gut: boolean) => linien(g, EIN.map((y, i) => gut
  ? `M156,${y} H270 C340,${y} 330,${AUS[i]} 420,${AUS[i]} H584`
  : `M156,${y} H308 C330,${y} 322,${[68, 74, 86, 100, 114, 126, 132][i]} 346,${[68, 74, 86, 100, 114, 126, 132][i]} C380,${[68, 74, 86, 100, 114, 126, 132][i]} 390,${AUS[i]} 430,${AUS[i]} H584`));
/** Spannung im dünnen Querschnitt: links die Nulllinie, nach rechts die Grösse. */
const profil = (g: S, rand: number, mitte: number, art: 'weg' | 'gut') => {
  const x = 386, d = `M${x},66 H${x + rand} C${x + mitte + 6},80 ${x + mitte},88 ${x + mitte},100 C${x + mitte},112 ${x + mitte + 6},120 ${x + rand},134 H${x} Z`;
  g.append(el('path', { d, fill: art === 'weg' ? '#fbd9c4' : '#d5ecdb', stroke: art === 'weg' ? C.V : C.M, 'stroke-width': 2.6 }));
  for (const y of [82, 100, 118]) pf(g, x, y, x + mitte - 1, y, 'kraft', 1.8);
};
// ---------- gt21 ----------
const flussWelle = (g: S, gut: boolean) => linien(g, [0, 1, 2, 3, 4].map((i) => {
  const a = [66, 88, 110, 132, 156][i], b = [121, 129, 138, 149, 163][i];
  return gut ? `M126,${a} H${218 - i * 4} C${268},${a} ${262},${[92, 108, 124, 140, 158][i]} 306,${[100, 114, 128, 143, 159][i]} C350,${[110, 121, 132, 146, 160][i]} 360,${b} 420,${b} H574` : `M126,${a} H${312 - i * 6} C332,${a} 322,${[118, 123, 131, 144, 160][i]} 348,${[118, 123, 131, 144, 160][i]} C390,${[118, 123, 131, 144, 160][i]} 390,${b} 440,${b} H574`;
}));
// ---------- gt22 ----------
const mVerlauf = (g: S, x: number, art: 'weg' | 'gut' | '') => {
  g.append(el('path', { d: 'M160,152 L350,196 L540,152 Z', fill: '#e3f1e6', stroke: C.M, 'stroke-width': 2.2 }));
  if (!art) return;
  const y = 152 + (44 * (x < 350 ? x - 160 : 540 - x)) / 190;
  linie(g, x, 152, x, y, 5, { stroke: art === 'weg' ? C.V : C.M });
};
// ---------- gt48 ----------
/** Obere Wellenhälfte mit einer Kerbform. */
const kerbe = (art: 0 | 1 | 2 | 3) => (g: S, x: number, y: number) => {
  const w = 200, o = y + 34, u = y + 116;
  const d = [`M${x},${u} V${o} H${x + 78} A22,16 0 0 0 ${x + 122},${o} H${x + w} V${u}`, `M${x},${u} V${o} H${x + 94} V${o + 18} H${x + 106} V${o} H${x + w} V${u}`, `M${x},${u} V${o} H${x + 90} V${o + 14} A14,14 0 0 0 ${x + 104},${o + 28} H${x + w} V${u}`, `M${x},${u} V${o} H${x + w} V${u}`][art];
  weg(g, d, { fill: '#eef2f7' });
  if (art === 0) { linie(g, x + 78, o, x + 78, u, 2.4); linie(g, x + 122, o, x + 122, u, 2.4); }
  if (art === 1) { linie(g, x + 94, o, x + 94, u, 2.4); linie(g, x + 106, o, x + 106, u, 2.4); }
  if (art === 2) linie(g, x + 90, o, x + 90, u, 2.4);
  if (art === 3) g.append(el('circle', { cx: x + 100, cy: u, r: 15, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }));
  achse(g, x - 14, u, x + w + 14, u);
};
const vier = (hier?: number): Bild => bild(320, 'Vier Kerbformen, obere Wellenhälfte', (s) => {
  (['Rundkerbe', 'Einstich', 'Absatz', 'Querbohrung'] as const).forEach((n, i) => {
    const x = 60 + (i % 2) * 320, y = i < 2 ? 0 : 158;
    kerbe(i as 0)(s, x, y); txt(s, x + 100, y + 24, n, { ...M, 'font-size': 20, 'font-weight': 600 });
    if (hier === i) ring(s, x + 100, y + 44, 26, 'weg');
  });
});
/** Bereiche von β_k als Balken. */
const bereiche = (hier: number[]): Bild => bild(262, 'Kerbwirkungszahlen bei Biegung', (s) => {
  const z = [BK[0], BK[1], BK[2], BK[4]], n = ['Rundkerbe', 'Einstich', 'Absatz', 'Querbohrung'], X = (v: number) => 170 + (v - 1) * 160;
  for (const v of [1, 2, 3]) { linie(s, X(v), 20, X(v), 216, 1, { stroke: '#c5ccd4' }); txt(s, X(v), 240, String(v), { ...M, 'font-size': 19 }); }
  txt(s, 616, 240, 'β_k', { ...R, 'font-size': 20 });
  z.forEach((q, i) => {
    const y = 34 + i * 46, f = hier.includes(i) ? C.V : C.L;
    txt(s, 158, y + 20, n[i], { ...R, 'font-size': 19, 'font-weight': hier.includes(i) ? 700 : 500 });
    s.append(el('rect', { x: X(q.min), y, width: X(q.max) - X(q.min), height: 28, fill: f, opacity: hier.length && !hier.includes(i) ? 0.35 : 0.85, rx: 3 }));
    txt(s, i === 3 ? X(q.max) + 10 : (X(q.min) + X(q.max)) / 2, y + 21, `${q.min.toFixed(1)} … ${q.max.toFixed(1)}`.replaceAll('.', ','), { ...(i === 3 ? {} : M), 'font-size': 18, fill: i === 3 || (hier.length && !hier.includes(i)) ? C.INK : '#fff', 'font-weight': 700 });
  });
});

export const KERB: SchrittMap = {
  gt20: (p) => {
    const v = ab('absatzRadius', p);
    return E([
      ['An beiden Enden zieht die Kraft F. Denk sie dir als Linien, die durch den Stab fliessen, wie Wasser. Links ist viel Platz, rechts wird es eng. Schau auf den Übergang.', v.frage((g) => ring(g, 336, 100, 30, 'gelb', 62))],
      [`In ${v.S} springt die Breite plötzlich. Die äusseren Linien müssen scharf um die Ecke. Dort liegen sie ganz eng beieinander.`, v.schlecht((g) => { flussStab(g, false); ring(g, 332, 68, 15, 'weg'); ring(g, 332, 132, 15, 'weg'); wort(g, 362, 50, 'Linien eng', 'weg'); })],
      ['Enge Linien heissen: hohe Spannung. Am Rand ist sie viel grösser als in der Mitte. Das ist die <b>Spannungsspitze</b>. Dort beginnt ein Riss.', v.schlecht((g) => { profil(g, 130, 44, 'weg'); wort(g, 526, 72, 'Spitze', 'weg'); wort(g, 440, 106, 'Mitte', 'grau'); riss(g, 'M330,65 L339,72 L335,79 L344,86'); })],
      [`In ${v.G} führt ein Radius von breit nach schmal. Die Linien schwenken langsam ein. Am Rand steigt die Spannung nur noch wenig.`, v.gut((g) => { flussStab(g, true); profil(g, 66, 48, 'gut'); wort(g, 372, 50, 'keine hohe Spitze', 'gut'); })],
      [`Besser ist <b>${v.G}, weil der Radius die Kerbwirkung senkt</b>. Die scharfe Ecke bremst die Kraft nicht. F bleibt gleich, nur verteilt sie sich schlechter.`, v.ende],
    ]);
  },
  gt21: (p) => {
    const v = ab('entlastungskerbe', p);
    return E([
      ['Hier passt am Absatz kein grosser Radius. Eine Variante hat noch eine Kerbe daneben. Das sieht nach Schwächung aus. Folge aber zuerst der Kraft von links nach rechts.', v.frage((g) => ring(g, 330, 114, 20))],
      [`In ${v.S} laufen die oberen Linien bis ganz an den Absatz. Dann müssen sie steil nach unten um die Ecke. Sie drängen sich dort zusammen.`, v.schlecht((g) => { flussWelle(g, false); ring(g, 334, 117, 16, 'weg'); wort(g, 362, 96, 'eng um die Ecke', 'weg'); })],
      [`In ${v.G} weichen die Linien der Kerbe schon früher aus. An der Ecke kommen sie flacher an. Der Knick verteilt sich auf zwei Stellen.`, v.gut((g) => { flussWelle(g, true); wort(g, 362, 96, 'sanfter Verlauf', 'gut'); })],
      ['Der schmale Steg zwischen Kerbe und Absatz trägt fast nichts mehr. Genau das will man. Er leitet keine Kraft mehr in die Ecke.', v.gut((g) => { ton(g, 'M314,55 H330 V112 H306 V74 Q314,66 314,55 Z', WARM, 0.8); flussWelle(g, true); pf(g, 398, 60, 336, 78, 'grau', 2); wort(g, 404, 64, 'trägt fast nichts'); })],
      [`Besser ist <b>${v.G}, weil eine Entlastungskerbe den Kraftfluss glättet</b>. «Eine Kerbe schwächt immer» stimmt nicht. Diese sitzt im dicken Teil. Der dünne Zapfen bleibt der engste Querschnitt.`, v.ende],
    ]);
  },
  gt22: (p) => {
    const v = ab('ringOrt', p);
    return E([
      ['Die Welle liegt auf zwei Lagern. In der Mitte drückt F. Die Nut für den Sicherungsring ist einmal in der Mitte, einmal beim Lager. Frage: Wo wird die Welle am stärksten gebogen?', v.frage()],
      ['Das zeigt der Verlauf vom Biegemoment M. An den Lagern ist M = 0. Zur Mitte hin wächst es gleichmässig. Unter der Kraft F ist es am grössten.', v.schlecht((g) => { mVerlauf(g, 350, ''); wort(g, 350, 178, 'M max', 'gut', M); wort(g, 134, 176, '0', 'gut', M); wort(g, 566, 176, '0', 'gut', M); })],
      [`Die Ringnut ist eine scharfe Kerbe. Ihr β<sub>k</sub> geht im Tabellenbuch bis 3,5. In ${v.S} sitzt sie genau bei M max. Zwei Nachteile treffen zusammen.`, v.schlecht((g) => { mVerlauf(g, 350, 'weg'); ring(g, 350, 105, 24, 'weg'); wort(g, 400, 48, 'Kerbe und M max', 'weg'); })],
      [`In ${v.G} sitzt sie nahe am Lager. Der grüne Strich ist dort kurz. M beträgt nur etwa einen Fünftel von M max. Die gleiche Kerbe schadet viel weniger.`, v.gut((g) => { mVerlauf(g, 200, 'gut'); ring(g, 200, 105, 24, 'gut'); wort(g, 384, 60, 'Kerbe, aber M klein', 'gut'); })],
      [`Besser ist <b>${v.G}, weil die Nut dort ist, wo das Biegemoment klein ist</b>. Den Kraftfluss stört die Nut überall. Man kann nur den Ort gut wählen.`, v.ende],
    ]);
  },
  gt23: (p) => {
    const v = ab('rippe', p);
    return E([
      ['Die Konsole ist links an der Wand fest. Rechts drückt F nach unten. Die Kraft muss bis in die Wand. Such den Weg, den sie nimmt.', v.frage((g) => pf(g, 480, 94, 150, 94, 'blau', 1.8))],
      [`In ${v.S} ist nur eine dünne Platte da. F hängt weit weg von der Wand. Der Hebel ist lang. An der Wand entsteht das grösste Biegemoment M = F · l.`, v.schlecht((g) => { linie(g, 500, 84, 500, 128, 1.1); linie(g, 130, 84, 130, 128, 1.1); dopp(g, 130, 122, 500, 122); wort(g, 320, 115, 'l', 'blau', M); ring(g, 134, 70, 20, 'weg'); wort(g, 160, 48, 'M max', 'weg'); })],
      ['Die Platte muss alles über Biegung tragen. Oben wird sie gezogen, unten gedrückt. Weil sie dünn ist, biegt sie sich stark durch.', v.schlecht((g) => { strich(g, 'M130,60 Q330,66 520,108 V128 Q330,86 130,80', 'weg', 2.2, { 'stroke-dasharray': '7 5' }); wort(g, 146, 46, 'Zug', 'kraft'); wort(g, 146, 108, 'Druck', 'kraft'); })],
      [`In ${v.G} bilden Platte und Rippe ein Dreieck. Die Platte wird gezogen, die Rippe gedrückt. An der Wand liegen Zug und Druck weit auseinander. Darum sind beide Kräfte kleiner.`, v.gut((g) => { pf(g, 440, 70, 150, 70); pf(g, 440, 88, 150, 158); wort(g, 250, 48, 'Zug', 'kraft'); wort(g, 330, 146, 'Druck', 'kraft'); })],
      [`Besser ist <b>${v.G}, weil die Rippe die Kraft direkt zur Wand leitet</b>. Die Platte allein ist nicht steif genug. Und verlängert wird durch die Rippe nichts.`, v.ende],
    ]);
  },
  gt44: (p) => {
    const gw = sigmaGW(235, p.b1, p.b2, p.bk), zul = gw / p.nD, u = 'N/mm²';
    // so viele Stellen für σ_GW, dass die Division mit den gezeigten Zahlen aufgeht
    const g = fmt(gw, [1, 2, 3].find((k) => fmt(+gw.toFixed(k) / p.nD, 1) === fmt(zul, 1)) ?? 3);
    const alle: Balken[] = [{ t: 'Probe|σ_bW', v: 235, w: '235' }, { t: '· b_1|Oberfläche', v: 235 * p.b1, w: fmt(235 * p.b1, 1) }, { t: '· b_2|Grösse', v: 235 * p.b1 * p.b2, w: fmt(235 * p.b1 * p.b2, 1) }, { t: ': β_k|σ_GW', v: gw, w: fmt(gw, 1), art: 'weg' }, { t: ': ν_D|σ_zul', v: zul, w: fmt(zul, 1), art: 'gut' }];
    const tr = (n: number) => saeulen('Festigkeit in N/mm², Schritt für Schritt', alle.slice(0, n), { max: 235, plaetze: 5 });
    return E([
      [gegGes(`σ_bW = 235 ${u}, b₁ = ${fmt(p.b1)}, b₂ = ${fmt(p.b2)}, β<sub>k</sub> = ${fmt(p.bk, 1)}, ν<sub>D</sub> = ${fmt(p.nD, 1)}`, `σ_GW und σ_zul in ${u}`), () => B.achseBiegung('d', true)],
      ['σ_bW stammt aus Versuchen mit einer kleinen, polierten Probe ohne Kerbe. Deine Achse ist rauer, grösser und hat einen Absatz. Jeder Unterschied kostet Festigkeit.', tr(1)],
      ['b₁ und b₂ sind kleiner als 1. Malnehmen macht den Wert kleiner. β<sub>k</sub> ist grösser als 1. Darum teilst du dort. So geht es bei allen dreien nach unten.', tr(3)],
      [`a) Einsetzen: ${eq(`σ_GW = 235 ${u} · ${fmt(p.b1)} · ${fmt(p.b2)} : ${fmt(p.bk, 1)} = ${g} ${u}`)}.`, tr(4)],
      ['σ_GW ist die Grenze, die das Bauteil auf Dauer gerade noch aushält. Im Betrieb willst du Abstand davon. Darum teilst du durch die Sicherheit ν<sub>D</sub>.', () => B.achseBiegung('d', true)],
      [`b) ${eq(`σ_zul = ${g} ${u} : ${fmt(p.nD, 1)} = ${fmt(zul, 1)} ${u}`)}.`, mitZeilen(tr(5), [`σ_zul = ${fmt(zul, 1)} N/mm²`], { resultat: true })],
      [`Kontrolle rückwärts: ${eq(`${fmt(zul, 1)} · ${fmt(p.nD, 1)} · ${fmt(p.bk, 1)} : (${fmt(p.b1)} · ${fmt(p.b2)}) = ${fmt((+zul.toFixed(1) * p.nD * p.bk) / (p.b1 * p.b2), 0)} ${u}`)}. Das ist wieder etwa σ_bW = 235 ${u}. Wer mit β<sub>k</sub> malnimmt, käme über 235. Das kann mit einer Kerbe nicht sein.`, tr(5)],
    ]);
  },
  gt45: (p) => {
    const q = p.bk1 / p.bk2, z = (q - 1) * 100, a = 180 / p.bk1, n = 180 / p.bk2;
    const s2 = (mit: boolean, w: [string, string]) => saeulen('σ_GW vorher und nachher', [{ t: `Ringnut|β_k = ${fmt(p.bk1, 1)}`, v: a, w: w[0], art: 'weg' }, ...(mit ? [{ t: `Radius|β_k = ${fmt(p.bk2, 1)}`, v: n, w: w[1], art: 'gut' as const }] : [])], { max: n * 1.05, plaetze: 3 });
    return E([
      [gegGes(`Ringnut β<sub>k,alt</sub> = ${fmt(p.bk1, 1)}, Absatz mit Radius β<sub>k,neu</sub> = ${fmt(p.bk2, 1)}, sonst alles gleich`, 'Zunahme von σ_GW in %'), solo('ringOrt', false, { z: (g) => ring(g, 350, 105, 24, 'weg') })],
      ['Schreib die Formel zweimal auf, für alt und neu. σ_W, b₁ und b₂ sind beide Male gleich. Beim Teilen kürzen sie sich weg. Übrig bleiben nur die β<sub>k</sub>.', () => B.achseBiegung('d', true)],
      ['β<sub>k</sub> steht unter dem Bruchstrich. Ein kleineres β<sub>k</sub> gibt also eine grössere Festigkeit. Darum steht im Verhältnis der alte Wert oben.', s2(true, ['alt', 'neu'])],
      [`Einsetzen: ${eq(`σ<sub>GW,neu</sub> : σ<sub>GW,alt</sub> = ${fmt(p.bk1, 1)} : ${fmt(p.bk2, 1)} = ${fmt(q, 2)}`)}. Neu hält die Welle dort ${fmt(q, 2)}-mal so viel aus.`, s2(true, ['1', fmt(q, 2)])],
      [`Die alte Festigkeit ist 100 %. Neu sind es ${fmt(q * 100, 0)} %. Zunahme: ${eq(`${fmt(q * 100, 0)} % − 100 % = ${fmt(z, 0)} %`)}.`, mitZeilen(s2(true, ['100 %', `${fmt(q * 100, 0)} %`]), [`Zunahme ≈ ${fmt(z, 0)} %`], { resultat: true })],
      [`Kontrolle mit einer angenommenen Zahl: σ_W · b₁ · b₂ = 180 N/mm². Alt: 180 : ${fmt(p.bk1, 1)} = ${fmt(a, 1)}. Neu: 180 : ${fmt(p.bk2, 1)} = ${fmt(n, 1)}. Und ${fmt(n, 1)} : ${fmt(a, 1)} = ${fmt(n / a, 2)}. Das Verhältnis stimmt.`, s2(true, [fmt(a, 1), fmt(n, 1)])],
    ], { falle: 'Prozent immer vom alten Wert rechnen. Wer mit 1 − β<sub>k,neu</sub> : β<sub>k,alt</sub> rechnet, nimmt den neuen Wert als 100 %. Das gibt eine zu kleine Zahl.' });
  },
  gt48: () => E([
    ['β<sub>k</sub> sagt, wie stark eine Kerbe die Festigkeit senkt. Grosse Zahl heisst: gefährliche Kerbe. Schau die vier Formen an. Wo müssen die Kraftlinien am schärfsten um die Ecke?', vier()],
    ['Die Rundkerbe lenkt die Kraftlinien im Bogen um. Der Einstich ist schmal und unten eckig. Die Linien drängen sich an zwei scharfen Ecken.', bild(200, 'Kraftlinien an Rundkerbe und Einstich', (s) => {
      kerbe(0)(s, 60, 0); kerbe(1)(s, 380, 0);
      linien(s, [0, 1, 2].map((i) => `M64,${44 + i * 22} C110,${44 + i * 22} 120,${58 + i * 19} 160,${58 + i * 19} C200,${58 + i * 19} 210,${44 + i * 22} 256,${44 + i * 22}`));
      linien(s, [0, 1, 2].map((i) => `M384,${44 + i * 22} H${458 - i * 8} C472,${44 + i * 22} 466,${57 + i * 12} 480,${57 + i * 12} C494,${57 + i * 12} 488,${44 + i * 22} ${502 + i * 8},${44 + i * 22} H576`));
      wort(s, 160, 150, 'weicher Bogen', 'gut', M); wort(s, 480, 150, 'eng an den Ecken', 'weg', M);
    })],
    ['Das Tabellenbuch S. 49 gibt für jede Form einen Bereich an, hier für Biegung. Vergleiche die Balken: Welcher liegt am weitesten rechts?', bereiche([])],
    ['Am weitesten rechts liegt der <b>Einstich für Sicherungsring</b> mit β<sub>k</sub> = 2,2 … 3,5. Er hat die höchsten Kerbwirkungszahlen.', bereiche([1])],
    ['Der Absatz mit Radius kommt nahe heran, bis 3,0. Mit grossem Radius sinkt er aber bis 1,1. Beim Einstich geht es nicht unter 2,2. Der Ring braucht eckige Nutwände zum Anliegen.', bereiche([1, 2])],
  ]),
};
