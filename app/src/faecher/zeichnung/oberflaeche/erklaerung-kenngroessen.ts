// Bild-Erklärung Karte «Ra, Rz, Rmax»: ob2, ob3, ob10, ob12, ob13, ob19, ob28, ob31.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, mitZeilen } from '../../../core/schritte';
import { fmt } from '../../../core/zahl';
import { feld, massS, paar, ring } from '../bemassung/erklaerung-bilder';
import * as B from './bilder';
import { letztesRz } from './rechnen';
import { C, absaetze, achse, antworten, balken, bild, dazu, el, kante, linie, mittig, orange, profilBlock, ref, wort, type Bild, type S } from './erklaerung-bilder';

const NRA = B.RA_STUFEN;
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const spalte = (b: Bild, i: number, y = 28, h = 178) => feld(b, [40 + i * 112, y, 112, h]);

/** Profil mit runden oder spitzen Kuppen, gleiche Höhe. */
const kuppen = (rund: boolean) => (s: S) => {
  let d = 'M20,120';
  for (let i = 0; i < 4; i++) { const x = 20 + i * 66; d += rund ? ` C${x + 6},40 ${x + 50},40 ${x + 56},100 L${x + 61},120 L${x + 66},120` : ` L${x + 33},58 L${x + 66},120`; }
  s.append(el('path', { d: `${d} V146 H20 Z`, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }));
  linie(s, 14, rund ? 59 : 58, 290, rund ? 59 : 58, 1.2, { stroke: C.L, 'stroke-dasharray': '6 4' }); linie(s, 14, 120, 290, 120, 1.2, { stroke: C.L, 'stroke-dasharray': '6 4' });
  mittig(s, 152, 40, rund ? 'trägt breit' : 'trägt nur auf Spitzen');
};
/** Welle mit Übergangsradius r am Absatz, dahinter Anriss. */
const absatzRadius = (s: S, r: number, riss: boolean, x0 = 20, xa = 180, x1 = 284, y = 88, k = 26, g = 56) => {
  kante(s, `M${x0},${y - k} H${xa - r} A${r},${r} 0 0 0 ${xa},${y - k - r} V${y - g} H${x1} V${y + g} H${xa} V${y + k + r} A${r},${r} 0 0 0 ${xa - r},${y + k} H${x0} Z`);
  linie(s, xa, y - g, xa, y + g, 2.6);
  achse(s, x0 - 10, y, x1 + 10, y);
  if (riss) s.append(el('path', { d: `M${xa - r * 0.4},${y - k - r * 0.1} l-3,9 l6,5 l-5,9`, fill: 'none', stroke: '#d32f2f', 'stroke-width': 3 }));
};

export const KENNGROESSEN: SchrittMap = {
  ob2: (p) => {
    const z = p.z as number[], s = sum(z), rz = fmt(s / 5, 1), mx = Math.max(...z), im = z.indexOf(mx), a = antworten('ob2', p), b: Bild = () => B.profil(z), n = (i: number) => `Z${i + 1}`;
    const ohne = z.map((v, i) => (i === im ? 8 : v));
    return E([
      [gegGes(z.map((v, i) => `Z${i + 1} = ${v}`).join(', ') + ' (alle in µm)', 'a) Rz, b) Rmax, c) und d) Bedeutung'), b],
      ['Lies das Profil: Fünf Strecken liegen nebeneinander. In jeder Strecke misst du von der höchsten Spitze bis zum tiefsten Tal. Das ist die Einzelrautiefe Z.', dazu(spalte(b, 0), (g) => { for (const v of [-1, 1]) linie(g, 28, 100 + v * z[0] * 3.2, 110, 100 + v * z[0] * 3.2); linie(g, 32, 100 - z[0] * 3.2, 32, 100 + z[0] * 3.2, 1.4, { 'marker-start': ref(g, 'D'), 'marker-end': ref(g, 'D') }); })],
      [`a) Rz ist der Durchschnitt der fünf Werte. Zuerst zusammenzählen: ${z.join(' + ')} = ${s} µm.`, mitZeilen(balken(z, n), [`Summe = ${s} µm`])],
      [`a) Dann durch 5 teilen: ${s} : 5 = <b>${rz} µm</b>. Stell dir vor, du verteilst die Balken gleichmässig. Die orange Linie ist Rz.`, mitZeilen(balken(z, n, { mittel: s / 5, mt: `Rz = ${rz}` }), [`Rz = ${s} : 5 = ${rz} µm`], { resultat: true })],
      [`b) Rmax ist kein Durchschnitt. Du nimmst einfach den grössten Balken: ${n(im)}. Also Rmax = <b>${mx} µm</b>.`, balken(z, n, { hervor: [im] })],
      [`c) Nimm an, der grosse Wert kommt von einem Kratzer und wäre sonst 8 µm. Dann sinkt Rz von ${rz} auf ${fmt(sum(ohne) / 5, 1)} µm. Rmax fällt sofort auf ${Math.max(...ohne)} µm. Also: ${a[2]}.`, balken(ohne, n, { hervor: [im], mittel: sum(ohne) / 5, mt: `Rz = ${fmt(sum(ohne) / 5, 1)}` })],
      [`d) Ra schaut nicht auf Spitzen, sondern auf den Abstand zur Mittellinie: ${a[3]}. Der Mittelwert der Einzelrautiefen wäre Rz.`, () => B.raRechteck()],
      [`Kontrolle: Ein Mittelwert liegt immer zwischen dem kleinsten und dem grössten Wert. ${Math.min(...z)} < ${rz} < ${mx}. Das stimmt.`, balken(z, n, { mittel: s / 5, mt: `Rz = ${rz}`, hervor: [im, z.indexOf(Math.min(...z))] })],
    ]);
  },
  ob3: (p) => {
    const n = p.n as number, a = antworten('ob3', p), anker = n === 6 ? 7 : 6, v = fmt(NRA[n - 1], 3), auf = n > anker;
    const weg = Array.from({ length: Math.abs(n - anker) + 1 }, (_, i) => fmt(NRA[anker - 1 + (auf ? i : -i)], 3)).join(' → ');
    return E([
      [gegGes(`alte Rauheitsklasse N${n}`, `a) Ra von N${n} in µm, b) feinere Fläche, c) Verfahren`), () => B.nKlassen()],
      [`Merk dir einen festen Punkt: N${anker} ist Ra ${fmt(NRA[anker - 1])} µm. Von dort gehst du Klasse für Klasse weiter.`, () => B.nKlassen(anker)],
      [`a) Eine Klasse höher: Ra etwa mal 2. Eine Klasse tiefer: Ra halbieren. Von N${anker} bis N${n}: ${weg}. Also Ra = <b>${v} µm</b>.`, mitZeilen(() => B.nKlassen(n), [`N${n}: Ra = ${v} µm`], { resultat: true })],
      [`Kontrolle: Rechne von N1 aus. Du verdoppelst ${n - 1}-mal: 0,025 · ${2 ** (n - 1)} = ${fmt(0.025 * 2 ** (n - 1), 3)} µm. Das passt zu ${v} µm (die Norm rundet die grösseren Werte).`, () => B.nKlassen(1)],
      [`b) Ra ist eine Höhe. Kleine Zahl heisst kleine Berge, also eine feine Fläche. Feiner ist ${a[1]}. 6,3 : 0,4 ist rund 16. So viel rauer ist Ra 6,3.`, paar({ t: 'Ra 0,4: fein', gut: true, z: (s) => profilBlock(s, 20, 284, 80, 2.5, 12, 150) }, { t: 'Ra 6,3: rau', gut: false, z: (s) => profilBlock(s, 20, 284, 80, 30, 33, 150) }, 160)],
      [`c) Such Ra 0,4 oben und geh senkrecht nach unten. Dort liegt der Balken vom Schleifen. Also ${a[2]}. Bohren ins Volle endet schon bei Ra 6,3.`, () => B.verfahrenRa(0.4)],
    ]);
  },
  ob10: (p) => {
    const ra = fmt(p.ra), mm = fmt(p.ra / 1000, 4), a = antworten('ob10', p);
    const zapfen = (t: string, rauh: boolean): Bild => bild(230, 'Zapfen mit Angabe aus dem Arbeitsplan', (s) => {
      if (rauh) {
        const zick = (y: number, v: number) => Array.from({ length: 10 }, (_, i) => (v > 0 ? 130 + i * 20 : 330 - i * 20)).map((x) => ` L${x + v * 10},${y + v * p.ra * 9} L${x + v * 20},${y}`).join('');
        s.append(el('path', { d: `M130,70${zick(70, 1)} V50 H450 V190 H330 V170${zick(170, -1)} Z`, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }));
        linie(s, 330, 50, 330, 190, 2.6); achse(s, 114, 120, 466, 120);
      } else absaetze(s, 120, [130, 330, 450], [50, 70]);
      massS(s, 70, 170, 84, '⌀20', 130);
      mittig(s, 240, 30, t, { fill: C.INK, 'font-weight': 600, 'font-size': 19 });
    });
    return E([
      [gegGes(`Text im Arbeitsplan: «schleifen auf Ra ${ra} mm»`, `a) der Fehler, b) Ra ${ra} µm in mm`), zapfen(`«Ra ${ra} mm»`, false)],
      [`a) Stell dir ${ra} mm Rauheit am Zapfen ⌀20 vor. Solche Rillen siehst du von weitem. Nach dem Schleifen glänzt die Fläche. Die Zahl passt, die Einheit nicht: ${a[0]}.`, zapfen(`Ra ${ra} mm: grobe Rillen (Skizze)`, true)],
      [`«Rz statt Ra» wäre der falsche Schluss. Ra ist eine übliche Angabe. Schleifen erreicht üblich Ra 0,2 bis 0,8 µm. ${p.ra > 0.8 ? `Ra ${ra} µm ist gröber, das schafft Schleifen leicht.` : `Ra ${ra} µm liegt in diesem Bereich.`}`, () => B.verfahrenRa(p.ra)],
      ['b) Jetzt umrechnen. 1 mm hat 1000 µm. Ein µm ist also viel kleiner. In mm wird die Zahl kleiner, darum teilst du.', bild(170, '1 mm hat 1000 µm', (s) => { linie(s, 60, 90, 560, 90, 3); for (let i = 0; i <= 10; i++) linie(s, 60 + i * 50, i % 10 ? 82 : 70, 60 + i * 50, i % 10 ? 98 : 110, 1.6); mittig(s, 60, 60, '0'); mittig(s, 560, 60, '1 mm', { fill: C.L, 'font-weight': 600 }); mittig(s, 560, 134, '1000 µm', { fill: C.L, 'font-weight': 600 }); mittig(s, 110, 134, '100 µm'); })],
      [`b) Einsetzen: ${ra} µm : 1000. Das Komma rückt drei Stellen nach links. Resultat: <b>${mm} mm</b>.`, mitZeilen(zapfen(`richtig: «Ra ${ra} µm»`, false), [`${ra} µm : 1000 = ${mm} mm`], { resultat: true })],
      [`Kontrolle rückwärts: ${mm} mm · 1000 = ${ra} µm. Das ist wieder der Wert aus dem Arbeitsplan.`, mitZeilen(zapfen(`richtig: «Ra ${ra} µm»`, false), [`${mm} mm · 1000 = ${ra} µm`])],
    ]);
  },
  ob12: (p) => {
    const zp = p.zp as number[], zv = p.zv as number[], rz = zp.map((v, i) => v + zv[i]), s = sum(rz), R = fmt(s / 5, 1), mx = Math.max(...rz), im = rz.indexOf(mx), b: Bild = () => B.zpZv(zp, zv), n = (i: number) => `Rz${i + 1}`;
    return E([
      [gegGes(`Zp = ${zp.join('; ')} µm und Zv = ${zv.join('; ')} µm (Strecke 1 bis 5)`, 'a) Rz1, b) Rz, c) Rmax'), b],
      ['Zp misst von der Mittellinie nach oben, Zv von der Mittellinie nach unten. Für die ganze Höhe brauchst du beide. Darum zählst du Spitze und Tal zusammen.', spalte(b, 0, 14, 270)],
      [`a) Strecke 1: Rz1 = ${zp[0]} + ${zv[0]} = <b>${rz[0]} µm</b>. ${zp[0]} µm allein wäre nur die Spitze.`, mitZeilen(spalte(b, 0, 14, 270), [`Rz1 = ${zp[0]} + ${zv[0]} = ${rz[0]} µm`], { resultat: true })],
      [`Mach das für alle Strecken: ${rz.slice(1).map((v, i) => `${zp[i + 1]} + ${zv[i + 1]} = ${v}`).join('; ')}. Jeder Balken ist jetzt eine ganze Höhe.`, balken(rz, n)],
      [`b) Rz für die Zeichnung ist der Mittelwert: ${rz.join(' + ')} = ${s}. Dann ${s} : 5 = <b>${R} µm</b>.`, mitZeilen(balken(rz, n, { mittel: s / 5, mt: `Rz = ${R}` }), [`Rz = ${s} : 5 = ${R} µm`], { resultat: true })],
      [`c) Rmax ist der grösste Balken, also ${n(im)} = <b>${mx} µm</b>. Nimm nicht die höchste Spitze allein. Das Tal gehört dazu.`, balken(rz, n, { hervor: [im] })],
      [`Kontrolle auf anderem Weg: Mittelwert der Spitzen ${fmt(sum(zp) / 5, 1)} plus Mittelwert der Täler ${fmt(sum(zv) / 5, 1)} gibt ${fmt(sum(zp) / 5 + sum(zv) / 5, 1)} µm. Das ist wieder Rz.`, mitZeilen(b, [`${fmt(sum(zp) / 5, 1)} + ${fmt(sum(zv) / 5, 1)} = ${R} µm`])],
    ]);
  },
  ob13: (p) => {
    const r = p.r as number[], s = Math.round(sum(r) * 10) / 10, R = fmt(s / 5, 2), n = (i: number) => `Ra${i + 1}`, a = antworten('ob13', p), t = (v: number) => fmt(v, 1);
    const ueb = r.filter((v) => v > s / 5).reduce((x, v) => x + v - s / 5, 0);
    return E([
      [gegGes(r.map((v, i) => `Ra${i + 1} = ${t(v)}`).join('; ') + ' (in µm)', 'a) Ra für die Zeichnung, b) Bedeutung von Ra'), () => B.raRechteck()],
      ['Das Gerät misst fünf Strecken hintereinander. Jede gibt einen eigenen Ra-Wert. Auf der Zeichnung steht nur eine Zahl. Sie meint den Mittelwert.', balken(r, n, { txt: t })],
      [`a) Zusammenzählen: ${r.map(t).join(' + ')} = ${t(s)} µm.`, mitZeilen(balken(r, n, { txt: t }), [`Summe = ${t(s)} µm`])],
      [`a) Durch 5 teilen: ${t(s)} : 5 = <b>${R} µm</b>. Die orange Linie zeigt den Mittelwert.`, mitZeilen(balken(r, n, { txt: t, mittel: s / 5, mt: `Ra = ${R}` }), [`Ra = ${t(s)} : 5 = ${R} µm`], { resultat: true })],
      [`Kontrolle: Was über die Linie ragt, muss unten fehlen. Darüber sind es zusammen ${fmt(ueb, 2)} µm, darunter fehlen ${fmt(ueb, 2)} µm. Der Mittelwert stimmt.`, balken(r, n, { txt: t, mittel: s / 5, mt: `Ra = ${R}`, hervor: r.map((v, i) => (v > s / 5 ? i : -1)) })],
      [`b) Stell dir vor, du schiebst alle blauen Berge und Täler zu einem flachen Streifen zusammen. Der Streifen ist so lang wie Lr und so hoch wie Ra. Ra ist also die Höhe eines Rechtecks, das ${a[1]}.`, feld(() => B.raRechteck(), [58, 170, 524, 24])],
      ['Die höchste Spitze ist deutlich höher als dieses Rechteck. Ra verrät also nicht, ob irgendwo eine einzelne grosse Spitze steht. Dafür brauchst du Rz.', ring(() => B.raRechteck(), 177, 100, 28, 30)],
    ]);
  },
  ob19: (p) => {
    const z = [5, 6, 5, 16, 6], ohne = [5, 6, 5, 6, 6], b: Bild = () => B.profil(z), n = (i: number) => `Z${i + 1}`, a = antworten('ob19', p);
    return E([
      ['Der Anriss beginnt am Absatz. Dort ist die Spannung am grössten. Eine Riefe an dieser Stelle wirkt wie eine kleine Kerbe. Gesucht ist die Kenngrösse, die so eine Riefe verrät.', bild(200, 'Welle mit Anriss am Übergangsradius', (s) => { absatzRadius(s, 14, true, 90, 330, 520, 100, 40, 76); wort(s, 210, 46, 'Anriss', { fill: '#d32f2f' }); })],
      [`a) Nimm an, Strecke 4 hätte ohne Kratzer nur 6 µm. Mit Kratzer ist der Mittelwert ${sum(z)} : 5 = ${fmt(sum(z) / 5, 1)} µm, ohne nur ${sum(ohne)} : 5 = ${fmt(sum(ohne) / 5, 1)} µm. Rz schlägt deutlich aus. Darum empfiehlt der Normen-Auszug hier ${a[0]}.`, balken(z, n, { hervor: [3], mittel: sum(z) / 5, mt: `Rz = ${fmt(sum(z) / 5, 1)}` })],
      [`b) Rz misst in jeder Strecke bis zum tiefsten Tal. Ra ist der Mittelwert aller Abstände zur Mittellinie, da geht ein einzelnes Tal unter. Also: ${a[1]}.`, spalte(b, 3)],
      [`c) Beide Profile sind gleich hoch. Ra und Rz messen nur Höhen. Darum kann gleiches Ra und Rz ganz verschieden tragen: ${a[2]}. Falsch gemessen ist deshalb keines.`, paar({ t: 'spitz', z: kuppen(false) }, { t: 'rund', z: kuppen(true) }, 160)],
      [`d) Weniger Kerbe heisst: weniger Riefen und eine weiche Rundung. Also ${a[3]}. Ein kleiner Radius macht die Ecke schärfer und die Spannung höher.`, paar({ t: 'kleiner Radius', gut: false, z: (s) => absatzRadius(s, 4, true) }, { t: 'grosser Radius', gut: true, z: (s) => absatzRadius(s, 24, false) }, 160)],
    ]);
  },
  ob28: (p) => {
    const r = p.r as number[], S0 = p.soll as number, s = sum(r), x = letztesRz(S0, r), n = (i: number) => `Rz${i + 1}`, y = x + p.plus, R2 = fmt(S0 + p.plus / 5, 1);
    return E([
      [gegGes(`Rz höchstens ${S0} µm; Rz1 bis Rz4 = ${r.join(', ')} µm; in b) kommen ${p.plus} µm dazu`, 'a) Rz5 höchstens, b) neuer Mittelwert Rz'), balken([...r, S0], n, { unbekannt: 4 })],
      [`Die Grenze ${S0} µm gilt für den Mittelwert, nicht für jeden Balken. Ein Balken darf also höher sein, wenn andere tiefer sind.`, balken([...r, S0], n, { unbekannt: 4, mittel: S0, mt: `Rz = ${S0}` })],
      [`Rechne rückwärts. Der Mittelwert ist die Summe durch 5. Also ist die erlaubte Summe 5 mal so gross: 5 · ${S0} = ${5 * S0} µm.`, mitZeilen(balken([S0, S0, S0, S0, S0], n, { mittel: S0, mt: `Rz = ${S0}` }), [`erlaubte Summe = 5 · ${S0} = ${5 * S0} µm`])],
      [`Vier Strecken sind schon gemessen. Sie brauchen ${r.join(' + ')} = ${s} µm von dieser Summe.`, mitZeilen(balken([...r, S0], n, { unbekannt: 4, hervor: [0, 1, 2, 3] }), [`schon verbraucht: ${s} µm`])],
      [`a) Der Rest gehört Strecke 5: ${5 * S0} − ${s} = <b>${x} µm</b>. ${x > S0 ? `Das ist mehr als ${S0} µm. Es geht, weil andere Strecken tiefer liegen.` : `Das ist weniger als ${S0} µm, weil andere Strecken schon zu hoch liegen.`}`, mitZeilen(balken([...r, x], n, { hervor: [4], mittel: S0, mt: `Rz = ${S0}` }), [`Rz5 = ${5 * S0} − ${s} = ${x} µm`], { resultat: true })],
      [`b) ${p.plus} µm mehr in einer Strecke verteilen sich auf fünf: ${p.plus} : 5 = ${fmt(p.plus / 5, 1)} µm. Rz = ${S0} + ${fmt(p.plus / 5, 1)} = <b>${R2} µm</b>. Das ist zu rau.`, mitZeilen(balken([...r, y], n, { hervor: [4], mittel: S0 + p.plus / 5, mt: `Rz = ${R2}` }), [`Rz = ${S0} + ${fmt(p.plus / 5, 1)} = ${R2} µm`], { resultat: true })],
      [`Kontrolle: Rechne b) direkt. ${r.join(' + ')} + ${y} = ${s + y}. Dann ${s + y} : 5 = ${fmt((s + y) / 5, 1)} µm. Gleiches Resultat.`, mitZeilen(balken([...r, y], n, { mittel: S0 + p.plus / 5, mt: `Rz = ${R2}` }), [`${s + y} : 5 = ${fmt((s + y) / 5, 1)} µm`])],
    ]);
  },
  ob31: (p) => {
    const [ra, i] = p.f as [number, number], v = B.VERFAHREN[i], z = B.VERFAHREN[p.zeile], a = antworten('ob31', p), t = fmt(ra, 2), X = (q: number) => 206 + NRA.indexOf(q) * 36.5;
    const nb = B.VERFAHREN[({ 0: 1, 4: 3, 5: 4 } as Record<number, number>)[i]], zeile = (b: Bild, k: number) => feld(b, [8, 82 + k * 40, 604, 40]);
    return E([
      [gegGes(`Fläche mit Ra ${t} µm und das Diagramm`, `a) Verfahren, b) feinster Wert bei «${z.n}», c) und d) Folgerungen`), () => B.verfahrenRa()],
      ['Lies die Achse zuerst: Links stehen kleine Werte, also feine Flächen. Rechts ist grob. Jeder blaue Balken zeigt, was das Verfahren üblich erreicht.', dazu(() => B.verfahrenRa(), (s) => { orange(s, 300, 338, 214, 338); wort(s, 306, 344, 'fein', { fill: C.V }); wort(s, 500, 344, 'grob', { fill: C.V }); orange(s, 546, 338, 606, 338); })],
      [`a) Such Ra ${t} oben und geh senkrecht nach unten. Die orange Linie trifft den Balken von ${a[0]}. Er reicht von Ra ${fmt(v.von, 3)} bis ${fmt(v.bis, 2)}.`, zeile(() => B.verfahrenRa(ra), i)],
      [`Der Nachbar «${nb.n}» passt nicht. Sein Balken geht nur von Ra ${fmt(nb.von, 3)} bis ${fmt(nb.bis, 2)}. Ra ${t} ist ${ra < nb.von ? 'feiner' : 'gröber'} als dieser Bereich.`, zeile(() => B.verfahrenRa(ra), B.VERFAHREN.indexOf(nb))],
      [`b) Der feinste Wert ist das linke Ende des Balkens. Bei «${z.n}» liegt es bei Ra <b>${fmt(z.von, 1)} µm</b>. Das rechte Ende, Ra ${fmt(z.bis, 2)}, ist der gröbste Wert.`, ring(zeile(() => B.verfahrenRa(), p.zeile), X(z.von), 102 + p.zeile * 40, 15, 19)],
      [`c) Der Balken von Längsdrehen endet links bei Ra 0,8. Für Ra 0,4 reicht das üblich nicht. Also ${a[2]}. Fräsen hört noch früher auf, bei Ra 1,6.`, zeile(() => B.verfahrenRa(0.4), 3)],
      [`d) Ra 6,3 ist nur eine Obergrenze. Feiner ist erlaubt. Schleifen liegt weit links davon. Es kostet aber mehr Zeit. Also: ${a[3]}.`, zeile(() => B.verfahrenRa(6.3), 4)],
    ]);
  },
};
