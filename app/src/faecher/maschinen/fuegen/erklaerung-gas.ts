// Bild-Erklärung Karte «Gasflaschen»: fg24–fg29.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { GASE, REGEL, type GasId } from './rechnen';
import { R1, druckBalken, entspannt, farbtafel, feld, ohneSchulter, richtig, ring, schulterRing, tab } from './erklaerung-bilder';

/** Merkhilfe und die Farbe, die man leicht verwechselt. */
const G: Record<GasId, { merk: string; nah: GasId; nein: string; brennt: string }> = {
  sauerstoff: { merk: 'Weiss ist die hellste Farbe. Sauerstoff ist in der Luft, die wir atmen.', nah: 'stickstoff', nein: 'Stickstoff ist auch in der Luft. Seine Schulter ist aber schwarz, also genau das Gegenteil.', brennt: 'Sauerstoff brennt nicht selbst. Er lässt aber alles andere viel heftiger brennen. Das heisst brandfördernd.' },
  acetylen: { merk: 'Kastanienbraun ist ein rötliches Braun. Das Rot darin erinnert an Feuer.', nah: 'helium', nein: 'Helium ist auch braun, aber ohne Rot. Und der Mantel ist dort grau, nicht braun.', brennt: 'Acetylen ist das Brenngas beim Gasschweissen. Mit Sauerstoff gibt es die heisse Flamme.' },
  wasserstoff: { merk: 'Rot ist die Farbe für Feuer. Wasserstoff ist sehr leicht entzündbar.', nah: 'acetylen', nein: 'Acetylen brennt auch. Seine Schulter ist aber kastanienbraun, nicht rein rot.', brennt: 'Rot steht für entzündbar. Schon ein kleiner Funke genügt.' },
  argon: { merk: 'Grün gehört zu den Gasen, die nicht reagieren. Reines Argon hat das dunkle Grün.', nah: 'arco2', nein: 'Das Argon-CO₂-Gemisch ist auch grün, aber leuchtend hell. Merke: rein ist dunkel, gemischt ist hell.', brennt: 'Argon ist ein Edelgas. Es reagiert mit nichts, also brennt es auch nicht.' },
  helium: { merk: 'Braun ohne Rot ist Helium. Der Mantel ist grau.', nah: 'acetylen', nein: 'Acetylen ist kastanienbraun, also rötlicher. Dort ist auch der Mantel kastanienbraun.', brennt: 'Helium ist ein Edelgas. Es reagiert mit nichts, also brennt es auch nicht.' },
  arco2: { merk: 'Leuchtendes Grün steht allgemein für inert, also ungefährlich in der Reaktion. Schutzgasgemische haben diese Farbe.', nah: 'argon', nein: 'Reines Argon ist auch grün, aber dunkel. Merke: rein ist dunkel, gemischt ist hell.', brennt: 'Argon reagiert nicht, und CO₂ löscht sogar Feuer. Das Gemisch brennt also nicht.' },
  co2: { merk: 'Schulter und Mantel sind beide grau. Die Flasche hat keine bunte Farbe.', nah: 'stickstoff', nein: 'Stickstoff hat auch einen grauen Mantel. Die Schulter ist aber schwarz.', brennt: 'CO₂ steckt in Feuerlöschern. Es brennt sicher nicht.' },
  stickstoff: { merk: 'Schwarz ist Stickstoff. Schwarz und Weiss sind die zwei Gase der Luft.', nah: 'sauerstoff', nein: 'Sauerstoff ist auch in der Luft. Seine Schulter ist aber weiss, also genau das Gegenteil.', brennt: 'Stickstoff ist zu fast 80 % in der Luft. Die Luft brennt nicht.' },
};
const F28: { muster: string; pruefen: string; recht: string; bild: Bild }[] = [
  { muster: 'lüften', pruefen: 'Reiner Sauerstoff ist keine frische Luft. Er sammelt sich in Kleidern und Haaren. Ein Funke genügt dann.', recht: 'Richtig ist: Zum Lüften ein Fenster öffnen oder Frischluft zuführen. Sauerstoff aus der Flasche nie.', bild: ring(() => B.flaschen({ gase: ['sauerstoff', 'acetylen'] }), 202, 74, 62, 34) },
  { muster: 'einfetten', pruefen: 'Bei hohem Druck reagieren Sauerstoff und Fett von selbst. Das kann wie eine Explosion sein.', recht: 'Richtig ist: Armaturen und Gewinde für Sauerstoff bleiben frei von Öl und Fett. Auch die Hände und Lappen.', bild: ring(() => B.flaschen({ gase: ['sauerstoff', 'acetylen'] }), 202, 44, 30, 20) },
  { muster: '2,5 bar Arbeitsdruck', pruefen: 'Acetylen zerfällt bei zu hohem Druck von selbst. Darum bleibt der Arbeitsdruck klein.', recht: 'Richtig ist: Acetylen 0,25 bis 0,5 bar. Die 2,5 bar gehören zum Sauerstoff.', bild: tab([6, 240, 634], ['Gas', 'Arbeitsdruck'], [['Sauerstoff', '2,5 bar'], ['Acetylen', '0,25 … 0,5 bar']], [1]) },
  { muster: 'Flaschenmantels', pruefen: 'Viele Mäntel sind einfach grau. Daran erkennst du kein Gas. Der Mantel ist nicht genormt.', recht: 'Richtig ist: Verbindlich ist der Gefahrgutaufkleber auf der Schulter. Die Farbe der Schulter hilft aus der Ferne.', bild: feld(() => B.flaschen({ gase: ['argon', 'arco2', 'co2'] }), [84, 90, 116, 154], [262, 90, 116, 154], [440, 90, 116, 154]) },
];
const W28: [string, string, Bild][] = [
  ['Armaturen', 'Fett und Sauerstoff zusammen sind gefährlich.', farbtafel('sauerstoff')],
  ['Umfallen', 'Bricht das Ventil ab, wird die Flasche zur Rakete.', farbtafel('acetylen')],
  ['Schutzkappe', 'Die Kappe schützt das Ventil vor Schlägen.', farbtafel()],
  ['2,5 bar', 'Das ist der Wert für Sauerstoff, nicht für Acetylen.', farbtafel('sauerstoff')],
  ['Schulterfarbe', 'Man sieht sie von weitem, auch wenn der Kleber verdeckt ist.', farbtafel(...(Object.keys(GASE) as GasId[]))],
];
const F29 = [
  ['Gelb steht ganz links, also bei der grössten Gefahr. Schon wenig Gas schadet dem Körper.', 'Rot wäre auch gefährlich. Rot heisst aber: Es fängt Feuer. Dafür muss es nicht giftig sein.', 1],
  ['Rot ist die Farbe des Feuers. Das Gas fängt mit einem Funken Feuer.', 'Hellblau hat auch mit Feuer zu tun. Diese Gase brennen aber nicht selbst. Sie fachen ein Feuer an.', 2],
  ['Hellblau hat mit Sauerstoff zu tun. Das Gas brennt nicht selbst, aber es macht jedes Feuer stärker.', 'Rot bedeutet, dass das Gas selbst brennt. Oxidierende Gase liefern nur den Sauerstoff dazu.', 1],
  ['Leuchtend grün steht ganz rechts, also bei der kleinsten Gefahr. Das Gas reagiert fast mit nichts.', 'Hellblau wäre das Gegenteil: Oxidierende Gase reagieren stark. Trotzdem Vorsicht: Auch inertes Gas kann die Atemluft verdrängen.', 2],
] as const;

export const GAS: SchrittMap = {
  fg24: (p) => {
    const g = p.g as GasId, z = G[g], b: Bild = () => B.flaschen({ gase: [g], frage: true });
    return E([
      ['Schau nur auf die Schulter, also die Rundung oben. Der Mantel darunter ist nicht genormt. Er hilft dir höchstens als Zusatz.', schulterRing(b)],
      [`Die Schulter ist ${GASE[g].schulter}. Such diese Farbe auf der Tafel. ${z.merk}`, farbtafel(g)],
      [`a) In der Flasche ist <b>${richtig('fg24', p)}</b>.`, () => B.flaschen({ gase: [g] })],
      [z.nein, farbtafel(g, z.nah)],
      [`b) ${z.brennt} Antwort: <b>${richtig('fg24', p, 1)}</b>.`, () => B.flaschen({ gase: [g] })],
    ]);
  },
  fg25: (p) => {
    const g = p.g as GasId, z = G[g], b: Bild = () => B.flaschen({ gase: [g], schulterFrage: true });
    return E([
      ['Gefragt ist nur die Farbe der Rundung oben. Überleg zuerst: Ist das Gas brennbar, reagiert es nicht, oder gehört es zur Luft?', b],
      [z.brennt, b],
      [z.merk, farbtafel(g)],
      [`Die Schulter ist <b>${richtig('fg25', p)}</b>.`, schulterRing(() => B.flaschen({ gase: [g] }))],
      [z.nein, farbtafel(g, z.nah)],
    ]);
  },
  fg26: (p) => {
    const V = p.V * p.p, min = V / p.Q, h = min / 60, b: Bild = ohneSchulter(() => B.flaschen({ gase: [p.g], manometer: `${p.p} bar` }));
    return E([
      [gegGes(`${l(`V = ${p.V} l`)}; p = ${p.p} bar; Q = ${p.Q} l/min`, 'V_Gas in l und Zeit t in h'), b],
      [`In der Flasche ist das Gas stark zusammengepresst. Lässt du es heraus, dehnt es sich aus. Pro Liter Flasche werden das ${p.p} Liter.`, entspannt(`${p.V} l`, `${p.p} bar`, 'V_Gas = ?')],
      [`a) Darum einfach mal: ${eq(`V_Gas = ${p.V} l · ${p.p} = ${fmt(V)} l`)}. Das sind ${fmt(V / 1000, 1)} m³.`, mitZeilen(entspannt(`${p.V} l`, `${p.p} bar`, `V_Gas = ${fmt(V)} l`), [`V_Gas = ${p.V} · ${p.p} = ${fmt(V)} l`], R1)],
      [`b) Der Brenner braucht jede Minute ${p.Q} Liter. Wie oft stecken ${p.Q} l in ${fmt(V)} l? ${eq(`t = ${fmt(V)} l : ${p.Q} l/min = ${fmt(min, 1)} min`)}`, mitZeilen(b, [`t = ${fmt(V)} : ${p.Q} = ${fmt(min, 1)} min`])],
      [`Gefragt sind Stunden. Eine Stunde hat 60 Minuten: ${eq(`${fmt(min, 1)} min : 60 = ${fmt(h, 2)} h`)}`, mitZeilen(b, [`t = ${fmt(min, 1)} min : 60`, `t = ${fmt(h, 2)} h`], R1)],
      [`Kontrolle: In einer Stunde gehen ${eq(`60 · ${p.Q} l = ${60 * p.Q} l`)} weg. ${fmt(V)} l : ${60 * p.Q} l gibt wieder ${fmt(h, 2)} Stunden.`, b],
    ]);
  },
  fg27: (p) => {
    const Vv = p.Q * p.t, dp = Vv / p.V, pe = p.p0 - dp, b: Bild = ohneSchulter(() => B.flaschen({ gase: ['arco2'], manometer: `${p.p0} bar → ?` }));
    return E([
      [gegGes(`${l(`V = ${p.V} l`)}; p_0 = ${p.p0} bar; Q = ${p.Q} l/min; t = ${p.t} min`, 'Druck p nach der Schicht in bar'), b],
      ['Die Flasche bleibt gleich gross. Es ist nur weniger Gas darin. Darum sinkt der Druck. Such zuerst, wie viel Gas weg ist.', hebe(b, `${p.p0} bar → ?`)],
      [`Verbraucht: ${eq(`Q · t = ${p.Q} l/min · ${p.t} min = ${fmt(Vv)} l`)}`, mitZeilen(b, [`verbraucht: ${p.Q} · ${p.t} = ${fmt(Vv)} l`])],
      [`Jedes bar in der Flasche entspricht ${p.V} l Gas. Also teilst du: ${eq(`Δp = ${fmt(Vv)} l : ${p.V} l = ${fmt(dp)} bar`)}. Um so viel fällt der Druck.`, druckBalken(p.p0, dp, ['Rest = ?', `weg: ${fmt(dp)} bar`])],
      [`Vom Anfangsdruck abziehen: ${eq(`p = ${p.p0} bar − ${fmt(dp)} bar = ${fmt(pe)} bar`)}`, mitZeilen(druckBalken(p.p0, dp, [`Rest: ${fmt(pe)} bar`, `weg: ${fmt(dp)} bar`]), [`p = ${p.p0} − ${fmt(dp)} = ${fmt(pe)} bar`], R1)],
      [`Kontrolle mit Litern: Am Anfang waren ${fmt(p.V * p.p0)} l da, jetzt ${fmt(p.V * p.p0 - Vv)} l. Geteilt durch ${p.V} l gibt das ${fmt(pe)} bar.`, tausche(b, [`${p.p0} bar → ?`, `jetzt ${fmt(pe)} bar`])],
    ]);
  },
  fg28: (p) => {
    const z = F28.find((x) => p.falsch[0].includes(x.muster))!, w = W28.find((x) => p.wahr[0].includes(x[0]))!;
    return E([
      ['Prüf jede Aussage mit der Frage: Was kann passieren, wenn ich das wirklich mache? Eine davon ist gefährlich.', () => B.flaschen({ gase: ['sauerstoff', 'acetylen'] })],
      [z.pruefen, z.bild],
      [`Falsch ist: «<b>${richtig('fg28', p)}</b>»`, z.bild],
      [z.recht, z.bild],
      [`Gegenprobe mit einer wahren Aussage: «${p.wahr[0]}» ${w[1]}`, w[2]],
    ]);
  },
  fg29: (p) => {
    const z = F29[p.i], X = (i: number): [number, number, number, number] => [90 + i * 150, 74, 66, 42], b: Bild = () => B.kennregel({ frage: p.i }), voll: Bild = () => B.kennregel();
    return E([
      ['Diese Farben gelten, wenn ein Gas keine eigene Farbe hat. Sie sind geordnet: links die grösste Gefahr, rechts die kleinste.', b],
      [z[0], ring(b, ...X(p.i))],
      [`Die Schulter in ${REGEL[p.i].farbe} bedeutet: <b>${richtig('fg29', p)}</b>. Beispiel: ${REGEL[p.i].bsp}.`, ring(voll, ...X(p.i))],
      [z[1], ring(voll, ...X(z[2]))],
    ]);
  },
};
