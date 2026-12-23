// Aufgaben «Werkstückelemente» (P50, 11.12.2026).
// Quellen: Normen-Auszug SNV 2018 (NA) S. 221–232, Tabellenbuch Metall 2022 (TB) S. 89–93. Werte in tabellen.ts.
// Schreibweise wie im NA (Schweizer Normen): «Freistich ISO 18388-E 0,8 × 0,3», «ISO 6411-A4/8,5», «ISO 13444-A p0,8».
// Regel A5 (12.12.): NA geht vor. Abweichende Schreibweisen im TB (DIN 82, DIN 332-1) nur zum Erkennen, in eigenen Aufgaben.
// Normnummern in Antworten: bei allen Antworten einer Frage oder bei keiner (Regel Elias 24.11.).
import { task, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import {
  butzenBild, fsDetailBild, fsVereinfachtBild, kanteBereich, kanteBild, neigungBild, raendelBild, sammelBild, sammelZwei,
  welleElemente, zbAngabeBild, zbSchnittBild, zustandBild, type Zustand,
} from './bilder';
import {
  BUTZEN, DIN82, DIN82_T, FS_TAB, NEIGUNG, ZB_6411, ZB_FORM, ZB_FORM_TB, ZD_332,
  butzenZu, fsBereich, fsBez, fsMass, fsZu, fz, gms, neigungGrad, raendelD, raendelP, zbBereich, zbBez, zbZuWelle
} from './tabellen';
import type { ZbArt } from '../../../core/draw/werkstueck';

const o = () => [...Array(8)].map(() => mische(5));
const mm = (x: number) => `${fz(x)} mm`;
const ziehe = <T,>(a: readonly T[], n: number): T[] => mischen(a).slice(0, n);

// ---------------------------------------------------------------- Kanten: Bedeutungen (NA Tab. 229/1, TB S. 89)
type Kante = 'aussen' | 'innen';
type Zeichen = '+' | '−' | '±';
const KANTE_NAME: Record<Kante, string> = { aussen: 'Aussenkante', innen: 'Innenkante' };
/** Bedeutung des Symbolelements an der Kante, W = Kantenmass in mm (Grösstmass). */
function bedeutung(k: Kante, z: Zeichen, W: string): string {
  if (k === 'aussen') return { '+': `Grat bis ${W} zugelassen, Abtragung nicht zugelassen`, '−': `Abtragung bis ${W} gefordert, Grat nicht zugelassen`, '±': `Grat oder Abtragung bis ${W} zugelassen, Richtung beliebig` }[z];
  return { '+': `Übergang bis ${W} zugelassen, Abtragung nicht zugelassen`, '−': `Abtragung bis ${W} gefordert, Übergang nicht zugelassen`, '±': `Abtragung oder Übergang bis ${W} zugelassen, Richtung beliebig` }[z];
}
const ZEICHEN_WHY: Record<Zeichen, string> = {
  '+': 'Plus: Werkstoff darf über die ideale Form hinausstehen (Grat aussen, Übergang innen).',
  '−': 'Minus: Werkstoff muss unter der idealen Form liegen (Abtragung).',
  '±': 'Plus-minus: beides ist erlaubt. Nur mit einer Massangabe zulässig.',
};
const KW = [0.1, 0.3, 0.5, 1];

export const AUFGABEN: Task[] = [
  // ================================================================ Werkstückkanten
  task({
    id: 'we1', karte: 'kanten', stufe: 1, familie: 'bild', title: 'Kantensymbol lesen', src: 'NA Tab. 229/1, TB S. 89',
    gen: () => ({ k: pick(['aussen', 'innen'] as Kante[]), z: pick(['+', '−', '±'] as Zeichen[]), w: pick(KW), o: o() }),
    draw: (p) => kanteBild(p.k, { a1: `${p.z}${fz(p.w)}` }),
    text: (p) => `An der ${KANTE_NAME[p.k]} steht das Kantensymbol mit «${p.z}${fz(p.w)}» im Feld a₁. Was bedeutet die Angabe?`,
    asks: (p) => {
      const W = mm(p.w), andere = p.k === 'aussen' ? 'innen' : 'aussen';
      const falsch = (['+', '−', '±'] as Zeichen[]).filter((z) => z !== p.z).map((z) => [bedeutung(p.k, z, W), ZEICHEN_WHY[z] + ` Hier steht aber «${p.z}».`] as [string, string]);
      falsch.push([bedeutung(andere, p.z, W), p.k === 'aussen' ? 'Übergang gibt es nur an Innenkanten. Aussen heisst es Grat.' : 'Grat gibt es nur an Aussenkanten. Innen heisst es Übergang.']);
      return [
        wahl('a) Bedeutung', p.o[0], bedeutung(p.k, p.z, W), falsch),
        { k: 'b) Grösstes zulässiges Kantenmass', unit: 'mm', v: p.w, exakt: true },
      ];
    },
    tipps: () => ['Plus = Werkstoff steht über die ideale Form hinaus. Minus = Werkstoff fehlt.', 'Aussen heisst der Überstand Grat, innen Übergang. Weggenommener Werkstoff heisst immer Abtragung.', 'Das Mass im Feld a₁ ist ein Grösstmass, die Richtung ist beliebig.'],
    loesung: (p) => [
      `${p.z}: ${bedeutung(p.k, p.z, mm(p.w))}.`,
      `Das Mass ${fz(p.w)} mm gilt als Grösstmass (0 bis ${fz(p.w)} mm). Im Feld a₁ ist die Richtung beliebig (NA S. 229).`,
    ],
  }),

  task({
    id: 'we2', karte: 'kanten', stufe: 1, familie: 'bild', title: 'Grat, Übergang oder Abtragung?', src: 'NA S. 228, TB S. 89',
    gen: () => {
      const k = pick(['aussen', 'innen'] as Kante[]);
      return { k, z: pick((k === 'aussen' ? ['grat', 'abtrag', 'scharf'] : ['uebergang', 'abtrag', 'scharf']) as Zustand[]), o: o() };
    },
    draw: (p) => zustandBild(p.k, p.z),
    text: (p) => `Das Bild zeigt eine ${KANTE_NAME[p.k]} im Schnitt, stark vergrössert. Die ideale Form ist gestrichelt.`,
    asks: (p) => {
      const NAME: Record<Zustand, string> = { grat: 'Grat', uebergang: 'Übergang', abtrag: 'Abtragung', scharf: 'scharfkantig' };
      const WHY: Record<Zustand, string> = {
        grat: 'Grat: Werkstoff steht an einer Aussenkante über die ideale Form hinaus.',
        uebergang: 'Übergang: Werkstoff bleibt in der Innenkante stehen (wie eine kleine Rundung).',
        abtrag: 'Abtragung: Werkstoff fehlt gegenüber der idealen Form.',
        scharf: 'Scharfkantig: Die Kante liegt fast genau auf der idealen Form (höchstens ±0,05 mm).',
      };
      const LAGE: Record<Zustand, string> = { grat: 'ausserhalb', uebergang: 'ausserhalb', abtrag: 'innerhalb', scharf: 'im Bereich' };
      const alle: Zustand[] = ['grat', 'uebergang', 'abtrag', 'scharf'];
      return [
        wahl('a) Kantenzustand', p.o[0], NAME[p.z], alle.filter((z) => z !== p.z).map((z) => [NAME[z], WHY[z]])),
        wahl('b) Die Kante liegt bezüglich der idealen Form …', p.o[1], LAGE[p.z], (['innerhalb', 'ausserhalb', 'im Bereich'] as const).filter((x) => x !== LAGE[p.z]).map((x) => [x, x === 'innerhalb' ? 'Innerhalb = Werkstoff fehlt (Abtragung).' : x === 'ausserhalb' ? 'Ausserhalb = Werkstoff steht über (Grat, Übergang).' : 'Im Bereich = scharfkantig.'] as [string, string])),
      ];
    },
    tipps: () => ['Vergleiche die dicke Kontur mit der gestrichelten idealen Form.', 'Steht Werkstoff über? Aussen: Grat, innen: Übergang. Fehlt Werkstoff? Abtragung.', 'TB S. 89: innerhalb = Abtragung, ausserhalb = Grat/Übergang, im Bereich = scharfkantig.'],
    loesung: (p) => [`${({ grat: 'Grat', uebergang: 'Übergang', abtrag: 'Abtragung', scharf: 'scharfkantig' } as Record<Zustand, string>)[p.z]}.`, 'TB S. 89: Abtragung liegt innerhalb der idealen Form, Grat und Übergang ausserhalb, scharfkantig im Bereich der idealen Form.'],
  }),

  task({
    id: 'we3', karte: 'kanten', stufe: 2, familie: 'bild', title: 'Grat- und Abtragrichtung', src: 'NA S. 229 (Fig. 229/3, 229/4), Tab. 232/1',
    gen: () => {
      const k = pick(['aussen', 'innen'] as Kante[]);
      return { k, feld: pick(['a1', 'a2', 'a3'] as const), w: pick([0.3, 0.5, 1]), o: o() };
    },
    draw: (p) => kanteBild(p.k, { [p.feld]: `${p.k === 'aussen' ? '+' : '−'}${fz(p.w)}` }),
    text: (p) => `${p.k === 'aussen' ? 'Aussenkante mit Grat' : 'Innenkante mit Abtragung'}: Lies aus dem Bild, in welchem Feld das Mass steht, und was das für die ${p.k === 'aussen' ? 'Gratrichtung' : 'Abtragrichtung'} bedeutet.`,
    asks: (p) => {
      const R = { a1: 'Richtung beliebig, nicht festgelegt', a2: 'Richtung waagrecht festgelegt', a3: 'Richtung senkrecht festgelegt' } as const;
      const W = { a1: 'Feld a₁ (im Winkel): Die Richtung ist beliebig.', a2: 'Feld a₂ verlängert den waagrechten Schenkel: Richtung waagrecht.', a3: 'Feld a₃ verlängert den senkrechten Schenkel: Richtung senkrecht.' } as const;
      const F = ['a1', 'a2', 'a3'] as const;
      return [
        wahl('a) Feld', p.o[0], { a1: 'a₁', a2: 'a₂', a3: 'a₃' }[p.feld], F.filter((f) => f !== p.feld).map((f) => [{ a1: 'a₁', a2: 'a₂', a3: 'a₃' }[f], W[f]])),
        wahl('b) Bedeutung', p.o[1], R[p.feld], F.filter((f) => f !== p.feld).map((f) => [R[f], W[f]])),
      ];
    },
    tipps: () => ['Das Grundsymbol hat einen senkrechten und einen waagrechten Schenkel.', 'Mass im Winkel (a₁): Richtung beliebig. Mass in der Verlängerung eines Schenkels: Richtung wie dieser Schenkel.', 'a₂ = rechts neben dem waagrechten Schenkel, a₃ = über dem senkrechten Schenkel.'],
    loesung: (p) => [
      `Das Mass steht im Feld ${{ a1: 'a₁', a2: 'a₂', a3: 'a₃' }[p.feld]}.`,
      p.feld === 'a1' ? 'Feld a₁: Grat- bzw. Abtragrichtung beliebig (NA S. 229).' : `Das Mass steht in der Verlängerung des ${p.feld === 'a2' ? 'waagrechten' : 'senkrechten'} Schenkels → ${p.k === 'aussen' ? 'Grat' : 'Abtragung'} ${p.feld === 'a2' ? 'waagrecht' : 'senkrecht'} (NA Fig. 229/3 und 229/4).`,
      'Richtung festlegen geht nur beim Grat an Aussenkanten und bei der Abtragung an Innenkanten.',
    ],
  }),

  task({
    id: 'we4', karte: 'kanten', stufe: 2, familie: 'bild', title: 'Oberes und unteres Kantenmass', src: 'NA Fig. 229/5, TB S. 89',
    gen: () => ({ g: pick([[1, 0.5], [1, -0.5], [-1, -2.5], [0.3, 0.1], [-0.1, -0.5], [0.5, -0.3]]), o: o() }),
    draw: (p) => kanteBild('aussen', { a3: sz(p.g[0]), a1: sz(p.g[1]) }, 'Kantenmass mit Grenzen'),
    text: (p) => `An einer Aussenkante stehen zwei Werte: oben «${sz(p.g[0])}», unten «${sz(p.g[1])}». Was ist erlaubt?`,
    asks: (p) => {
      const [ob, un] = p.g;
      const r = grenze(ob, un);
      const f: [string, string][] = [
        [grenze(-un, -ob), 'Vorzeichen beachten: Plus = Grat, Minus = Abtragung.'],
        [`${ob > 0 ? 'Grat' : 'Abtragung'} bis ${fz(Math.abs(ob))} mm, Richtung senkrecht`, 'Zwei Werte übereinander sind oberes und unteres Grenzmass, keine Richtung.'],
        [`${un > 0 ? 'Grat' : 'Abtragung'} bis ${fz(Math.abs(un))} mm, Richtung beliebig`, 'Der obere Wert gilt auch. Er ist das obere Grenzmass.'],
      ];
      return [wahl('Erlaubt ist …', p.o[0], r, f.filter((x) => x[0] !== r))];
    },
    tipps: () => ['Oben steht das obere Grenzmass, unten das untere.', 'Plus = Grat (aussen), Minus = Abtragung. Zwischen den beiden Werten muss die Kante liegen.', 'Ein Wert plus und ein Wert minus: Grat bis zum Pluswert oder Abtragung bis zum Minuswert.'],
    loesung: (p) => [`${sz(p.g[0])} / ${sz(p.g[1])}: ${grenze(p.g[0], p.g[1])}.`, 'Zwei Werte übereinander legen ein oberes und ein unteres Grenzmass fest (NA Fig. 229/5).'],
  }),

  task({
    id: 'we5', karte: 'kanten', stufe: 1, familie: 'bild', title: 'Sammelangabe lesen', src: 'NA S. 231, TB S. 89',
    gen: () => ({ art: pick(['alle', 'aussen', 'innen'] as const), z: pick(['+', '−'] as Zeichen[]), w: pick([0.2, 0.3, 0.5]), o: o() }),
    draw: (p) => sammelBild(p.art, `${p.z}${fz(p.w)}`),
    text: (p) => `Beim Schriftfeld steht diese Angabe mit «${p.z}${fz(p.w)}».`,
    asks: (p) => {
      const G = { alle: 'für alle Kanten ohne eigene Angabe', aussen: 'nur für Aussenkanten ohne eigene Angabe', innen: 'nur für Innenkanten ohne eigene Angabe' } as const;
      const WHY = { alle: 'Ohne Bildzeichen gilt die Sammelangabe für alle Kanten.', aussen: 'Das Bildzeichen ┐ (Ecke nach aussen) steht für Aussenkanten.', innen: 'Das Bildzeichen └ (Ecke nach innen) steht für Innenkanten.' } as const;
      const k: Kante = p.art === 'innen' ? 'innen' : 'aussen';
      return [
        wahl('a) Die Angabe gilt …', p.o[0], G[p.art], [...(['alle', 'aussen', 'innen'] as const).filter((x) => x !== p.art).map((x) => [G[x], WHY[x]] as [string, string]), ['nur für die Kanten am Schriftfeld', 'Die Sammelangabe steht nur beim Schriftfeld. Sie gilt für das ganze Teil.']]),
        wahl(`b) Bedeutung an einer ${KANTE_NAME[k]}`, p.o[1], bedeutung(k, p.z, mm(p.w)), (['+', '−', '±'] as Zeichen[]).filter((z) => z !== p.z).map((z) => [bedeutung(k, z, mm(p.w)), ZEICHEN_WHY[z]])),
      ];
    },
    tipps: () => ['Die Sammelangabe steht einmal, meist beim Schriftfeld.', 'Ohne Bildzeichen: alle Kanten. Mit Ecke ┐: Aussenkanten. Mit Ecke └: Innenkanten.', 'Kanten mit eigener Angabe sind ausgenommen.'],
    loesung: (p) => [`Gilt ${({ alle: 'für alle Kanten', aussen: 'nur für Aussenkanten', innen: 'nur für Innenkanten' } as const)[p.art]}, die keine eigene Angabe haben (NA S. 231, TB S. 89).`, `${p.z}${fz(p.w)}: ${bedeutung(p.art === 'innen' ? 'innen' : 'aussen', p.z, mm(p.w))}.`],
  }),

  task({
    id: 'we6', karte: 'kanten', stufe: 2, familie: 'begruenden', title: 'Sammelangabe mit Klammer', src: 'NA Fig. 231/4 und 231/5, TB S. 89',
    gen: () => ({ wert: pick([true, false]), w: pick(['+0,3', '+0,1', '−0,1']), o: o() }),
    draw: (p) => sammelBild('alle', '−0,3', p.wert ? { a1: p.w } : true),
    text: (p) => `Neben der Sammelangabe «−0,3» steht in Klammern ${p.wert ? `ein Kantensymbol mit «${p.w}»` : 'nur das Grundsymbol'}.`,
    asks: (p) => [
      wahl('a) Die Klammer bedeutet …', p.o[0], p.wert ? `Mindestens eine Kante hat den Zustand ${p.w}` : 'In der Zeichnung gibt es weitere Kantenangaben', [
        [p.wert ? `Alle Kanten haben zusätzlich den Zustand ${p.w}` : 'Alle Kanten dürfen auch scharfkantig sein', 'Die Klammer nennt Ausnahmen. Sie gilt nicht für alle Kanten.'],
        [p.wert ? `Der Zustand ${p.w} gilt nur für Innenkanten` : 'Die Sammelangabe gilt nur für Innenkanten', 'Innenkanten erkennt man am Bildzeichen └, nicht an der Klammer.'],
        [p.wert ? `Der Zustand ${p.w} ist nur ein Hilfsmass` : 'Die Angabe in Klammern ist ein Hilfsmass', 'Hilfsmasse stehen in Klammern, aber hier geht es um Kantenzustände.'],
      ]),
      wahl('b) Eine Kante hat in der Zeichnung ein eigenes Symbol. Was gilt dort?', p.o[1], 'nur die eigene Angabe an der Kante', [
        ['die Sammelangabe und die eigene Angabe', 'Die Sammelangabe gilt nur für Kanten ohne eigene Angabe.'],
        ['nur die Sammelangabe beim Schriftfeld', 'Die eigene Angabe geht vor.'],
        ['der kleinere der beiden Werte', 'Es wird nicht verglichen. Die eigene Angabe gilt.'],
      ]),
    ],
    tipps: () => ['Die Sammelangabe gilt für alle Kanten ohne eigene Angabe.', 'Hinter der Sammelangabe stehen die Ausnahmen in Klammern.', 'Nur das Grundsymbol in Klammern = «es gibt noch andere Angaben». Mit Wert = genau diese weitere Angabe kommt vor.'],
    loesung: (p) => [p.wert ? `In der Zeichnung ist an mindestens einer Kante der Zustand ${p.w} eingetragen (NA Fig. 231/4).` : 'Es gibt in der Zeichnung weitere, andere Kantenzustände. Zur Vereinfachung steht nur das Grundsymbol in Klammern (NA Fig. 231/5).', 'An Kanten mit eigener Angabe gilt diese eigene Angabe.'],
  }),

  task({
    id: 'we7', karte: 'kanten', stufe: 1, familie: 'schaetzen', title: 'Scharfkantig', src: 'NA S. 231, TB S. 89',
    gen: () => ({ r: pick(['−0,05', '−0,02', '+0,02', '+0,05']), f: ziehe(['−0,1', '+0,1', '−0,3', '+0,3', '−0,5'], 3), o: o() }),
    draw: (p) => kanteBild('aussen', { a1: '?' }),
    text: () => 'Eine Kante soll scharfkantig sein. Welche Angabe passt?',
    asks: (p) => [
      wahl('a) Angabe im Feld a₁', p.o[0], `Kantensymbol mit ${p.r}`, p.f.map((x) => [`Kantensymbol mit ${x}`, `${x} ist mehr als 0,05 mm. Scharfkantig heisst höchstens ±0,05 mm.`] as [string, string])),
      { k: 'b) Grösste Abweichung für scharfkantig (Betrag)', unit: 'mm', v: 0.05, exakt: true, d: 2 },
    ],
    tipps: () => ['Scharfkantig: Die Kante weicht fast nicht von der idealen Form ab.', 'NA S. 231: Grat oder Übergang höchstens +0,05, Abtragung höchstens −0,05.', 'TB S. 89, Spalte «scharfkantig»: −0,05; −0,02; +0,02; +0,05.'],
    loesung: (p) => [`${p.r} liegt im Bereich ±0,05 mm → scharfkantig.`, 'Die Werte müssen in der Zeichnung angegeben werden. Für sehr scharfe Kanten (Schneiden) kann auch 0 stehen.'],
  }),

  task({
    id: 'we8', karte: 'kanten', stufe: 2, familie: 'umgekehrt', title: 'Kantenangabe eintragen', src: 'NA S. 229, Tab. 232/1, TB S. 89',
    gen: () => ({ f: pick(FAELLE), w: pick([0.2, 0.3, 0.5]), o: o() }),
    draw: (p) => kanteBild(p.f.k, { a1: '?' }),
    text: (p) => `Die ${KANTE_NAME[p.f.k]} soll so sein: <b>${p.f.wunsch.replace('W', mm(p.w))}</b>. Was trägst du ein?`,
    asks: (p) => {
      const r = `${p.f.z}${fz(p.w)} im Feld ${p.f.feld}`;
      const kand: [string, string][] = [];
      for (const z of ['+', '−', '±'] as Zeichen[]) for (const fe of ['a₁', 'a₂', 'a₃']) {
        const t = `${z}${fz(p.w)} im Feld ${fe}`;
        if (t !== r && (z === p.f.z || fe === p.f.feld)) kand.push([t, z !== p.f.z ? ZEICHEN_WHY[z] : fe === 'a₁' ? 'Feld a₁: Richtung beliebig.' : `Feld ${fe}: Richtung ${fe === 'a₂' ? 'waagrecht' : 'senkrecht'} festgelegt.`]);
      }
      return [wahl('Eintrag', p.o[0], r, ziehe(kand, 3))];
    },
    tipps: () => ['Zuerst das Vorzeichen: Grat/Übergang = +, Abtragung = −, beides = ±.', 'Dann das Feld: Richtung egal = a₁, waagrecht = a₂, senkrecht = a₃.', 'Das Mass ist ein Grösstmass.'],
    loesung: (p) => [`${p.f.z}${fz(p.w)} im Feld ${p.f.feld}.`, p.f.warum],
  }),

  task({
    id: 'we9', karte: 'kanten', stufe: 3, familie: 'fehler', title: 'Fehler finden: Richtung an der falschen Kante', src: 'NA S. 229 (Anmerkung)',
    gen: () => ({ k: pick(['aussen', 'innen'] as Kante[]), feld: pick(['a2', 'a3'] as const), o: o() }),
    draw: (p) => kanteBild(p.k, { [p.feld]: p.k === 'aussen' ? '−0,5' : '+0,5' }),
    text: (p) => `Ein Kollege hat an die ${KANTE_NAME[p.k]} «${p.k === 'aussen' ? '−0,5' : '+0,5'}» ins Feld ${p.feld === 'a2' ? 'a₂' : 'a₃'} geschrieben. Das ist nicht zulässig.`,
    asks: (p) => [
      wahl('a) Was ist falsch?', p.o[0], p.k === 'aussen' ? 'Die Abtragrichtung an Aussenkanten darf man nicht festlegen' : 'Die Richtung des Übergangs an Innenkanten darf man nicht festlegen', [
        [p.k === 'aussen' ? 'Das Minuszeichen ist an Aussenkanten gar nicht erlaubt' : 'Das Pluszeichen ist an Innenkanten gar nicht erlaubt', p.k === 'aussen' ? 'Minus an Aussenkanten ist erlaubt: Abtragung gefordert.' : 'Plus an Innenkanten ist erlaubt: Übergang zugelassen.'],
        [`Das Mass müsste im Feld ${p.feld === 'a2' ? 'a₃' : 'a₂'} stehen, nicht im Feld ${p.feld === 'a2' ? 'a₂' : 'a₃'}`, 'Auch das andere Feld legt eine Richtung fest. Das ist hier nie erlaubt.'],
        ['Das Mass 0,5 mm ist für diese Kante zu gross', 'TB S. 89 nennt Masse bis 2,5 mm. 0,5 mm ist üblich.'],
      ]),
      wahl('b) Die Form ist für die Funktion wichtig. Wie gibt man sie richtig an?', p.o[1], 'Kantenform zeichnen und bemassen', [
        ['Kreis am Knick der Hinweislinie ergänzen', 'Der Kreis heisst «rund um die Kontur». Er legt keine Form fest.'],
        ['Mass zusätzlich in die Sammelangabe schreiben', 'Die Sammelangabe legt auch keine Form fest.'],
        ['Symbol in Klammern neben das Schriftfeld setzen', 'Klammern nennen nur Ausnahmen der Sammelangabe.'],
      ]),
    ],
    tipps: () => ['Eine Richtung festlegen darf man nur beim Grat (aussen) und bei der Abtragung (innen).', 'NA S. 229, Anmerkung: Abtragung aussen und Übergang innen ohne Richtung.', 'Braucht man eine bestimmte Form (z. B. Fase 1 × 45°), wird sie gezeichnet und bemasst.'],
    loesung: (p) => [p.k === 'aussen' ? 'Abtragung an einer Aussenkante: Richtung festlegen ist nicht zulässig.' : 'Übergang an einer Innenkante: Richtung festlegen ist nicht zulässig.', 'Ist eine bestimmte Form nötig, zeichnet und bemasst man sie (NA S. 229, Verweis auf 2.5.5.3).'],
  }),

  task({
    id: 'we10', karte: 'kanten', stufe: 2, familie: 'begruenden', title: 'Fase oder Kantensymbol?', src: 'NA S. 228',
    gen: () => ({ w: pick([0.5, 1, 1.5]), o: o() }),
    draw: (p) => kanteBild('aussen', { a1: `−${fz(p.w)}` }),
    text: (p) => `Ein Bolzen wird in eine Bohrung gesteckt und braucht dafür eine Fase ${fz(p.w)} × 45°. Auf der Zeichnung steht nur das Kantensymbol «−${fz(p.w)}». Reicht das?`,
    asks: (p) => [wahl('Antwort', p.o[0], `Nein: −${fz(p.w)} erlaubt jede Abtragung bis ${fz(p.w)} mm`, [
      [`Ja: −${fz(p.w)} bedeutet genau eine Fase ${fz(p.w)} × 45°`, 'Das Kantensymbol legt keine Form fest. Auch eine kleine Rundung erfüllt es.'],
      [`Ja: −${fz(p.w)} bedeutet Fase oder Rundung von ${fz(p.w)} mm`, 'Das Mass ist ein Grösstmass. Auch 0,1 mm Abtragung wäre erlaubt.'],
      [`Nein: −${fz(p.w)} erlaubt nur einen Grat bis ${fz(p.w)} mm`, 'Minus heisst Abtragung, nicht Grat.'],
    ])],
    tipps: () => ['Was legt das Kantensymbol fest: die Form oder nur die Grösse?', 'Das Kantenmass ist ein Grösstmass.', 'NA S. 228: Eine bestimmte Kantenform (z. B. 1 × 45°) wird gezeichnet und bemasst.'],
    loesung: (p) => [`−${fz(p.w)} heisst: Abtragung 0 bis ${fz(p.w)} mm, Form beliebig. Eine Einführfase muss gezeichnet und bemasst werden: ${fz(p.w)} × 45°.`],
  }),

  task({
    id: 'we11', karte: 'kanten', stufe: 3, familie: 'kette', title: 'Kanten am Werkstück prüfen', src: 'NA S. 229–231, TB S. 89',
    gen: () => {
      const A = pick([0.3, 0.5]), I = pick([0.2, 0.3]);
      const fall = () => {
        const k = pick(['aussen', 'innen'] as Kante[]);
        const art = pick(k === 'aussen' ? ['Grat', 'Abtragung', 'Abtragung'] : ['Übergang', 'Übergang', 'Abtragung']);
        return { k, art, w: pick([0.1, 0.2, 0.4, 0.6]) };
      };
      return { A, I, f: [fall(), fall(), fall()], o: o() };
    },
    draw: (p) => sammelZwei(`−${fz(p.A)}`, `+${fz(p.I)}`),
    text: (p) => `Beim Schriftfeld stehen zwei Sammelangaben: Aussenkanten «−${fz(p.A)}», Innenkanten «+${fz(p.I)}». Die Prüferin misst drei Kanten:<br>${p.f.map((x, i) => `${i + 1}) ${KANTE_NAME[x.k]}: ${x.art} ${mm(x.w)}`).join('<br>')}<br>Sind die Kanten in Ordnung?`,
    asks: (p) => p.f.map((x, i) => {
      const r = urteil(x, p.A, p.I);
      const alle = ['in Ordnung', 'zu gross', 'falsche Art'];
      return wahl(`${i + 1}) ${KANTE_NAME[x.k]}`, p.o[i], r, alle.filter((a) => a !== r).map((a) => [a, warum(x, p.A, p.I)] as [string, string]));
    }),
    tipps: () => ['Drei Urteile: in Ordnung, zu gross (Mass überschritten), falsche Art (z. B. Grat statt Abtragung). Aussenkanten: Minus = Abtragung gefordert, kein Grat erlaubt.', 'Innenkanten: Plus = Übergang zugelassen, keine Abtragung erlaubt.', 'Das Mass ist ein Grösstmass: grösser = nicht in Ordnung.'],
    loesung: (p) => p.f.map((x, i) => `${i + 1}) ${KANTE_NAME[x.k]}, ${x.art} ${mm(x.w)}: ${urteil(x, p.A, p.I)}. ${warum(x, p.A, p.I)}`),
  }),

  // ================================================================ Zentrierbohrungen
  task({
    id: 'we43', karte: 'kanten', stufe: 2, familie: 'bild', title: 'Rund um die Kontur oder nur ein Bereich?', src: 'NA S. 230',
    gen: () => ({ a: pick([0.3, 0.5]), c: pick([0.1, 0.2]), b: pick([20, 25, 30, 40]), o: o() }),
    draw: (p) => kanteBereich(`−${fz(p.a)}`, `−${fz(p.c)}`, p.b),
    text: () => 'Ein flaches Teil ist nur in einer Ansicht gezeichnet. Vorder- und Rückseite haben die gleiche Kontur. Lies die zwei Kantenangaben.',
    asks: (p) => [
      wahl('a) Was bedeutet der kleine Kreis bei Nr. 1?', p.o[0], 'Die Angabe gilt rund um die Kontur.', [
        ['Die Angabe gilt nur für die Bohrung.', 'Der Pfeil zeigt auf die Aussenkontur, nicht auf die Bohrung.'],
        ['Die Angabe gilt nur an dieser Stelle.', 'Ohne Kreis wäre es eine einzelne Kante. Der Kreis heisst: ringsum.'],
        ['Die Kante wird mit einem Radius gerundet.', 'Der Kreis legt keine Form fest. Er sagt, wo die Angabe gilt.'],
      ]),
      wahl('b) Für welche Seiten des Teils gilt Nr. 1?', p.o[1], 'für die Vorder- und die Rückseite', [
        ['nur für die gezeichnete Vorderseite', 'Bei nur einer Ansicht und gleicher Kontur gilt die Angabe für beide Seiten.'],
        ['nur für die verdeckte Rückseite', 'Bei nur einer Ansicht und gleicher Kontur gilt die Angabe für beide Seiten.'],
        ['nur für die gerade linke Seite', 'Der Kreis schliesst die ganze Kontur ein.'],
      ]),
      wahl('c) Wo gilt die Angabe Nr. 2?', p.o[2], `nur auf der bemassten Länge von ${p.b} mm`, [
        ['auf der ganzen oberen Kante', 'Die breite Strichpunktlinie begrenzt den Bereich. Daneben gilt Nr. 2 nicht.'],
        ['auf der Mittellinie des Teils', 'Die Mittellinie ist schmal. Die breite Strichpunktlinie zeigt einen Bereich an der Kante.'],
        [`auf ${p.b} mm ab jeder Ecke`, 'Der Bereich liegt genau dort, wo die Strichpunktlinie gezeichnet ist.'],
      ]),
      wahl('d) Wo darf man die Angabe mit dem Kreis nicht eintragen?', p.o[3], 'an einer Ecke des Profils', [
        ['an einer geraden Kante der Kontur', 'Das ist erlaubt und eindeutig.'],
        ['an einem Bogen der Kontur', 'Das ist erlaubt und eindeutig, so wie hier bei Nr. 1.'],
        ['an einem Teil mit einer Bohrung', 'Die Bohrung stört nicht. Sie braucht bei Bedarf eine eigene Angabe.'],
      ]),
    ],
    tipps: () => ['Kreis am Knick der Hinweislinie = rund um die Kontur.', 'Nur eine Ansicht: Die Angabe gilt auch für die nicht gezeichnete Seite, wenn die Kontur gleich ist.', 'Eine breite Strichpunktlinie neben der Kante begrenzt einen Bereich. Dazu gehört ein Mass.'],
    loesung: (p) => [
      `a) Kreis = rund um die Kontur: Alle Kanten der Aussenkontur haben einen Abtrag bis ${fz(p.a)} mm.`,
      'b) Vorder- und Rückseite, weil nur eine Ansicht gezeichnet ist und beide Konturen gleich sind.',
      `c) Nur im Bereich der breiten Strichpunktlinie, ${p.b} mm lang. Dort gilt ein Abtrag bis ${fz(p.c)} mm.`,
      'd) Nicht an einer Profilecke und nicht in einem Schnitt: Dort ist nicht klar, welche Kontur gemeint ist (Normen-Auszug S. 230).',
    ],
  }),

  task({
    id: 'we12', karte: 'zentrier', stufe: 1, familie: 'bild', title: 'Zentrierbohrung: Bezeichnung lesen', src: 'NA S. 224 (Tab. 224/1), TB S. 92',
    gen: () => ({ f: pick(['A', 'B', 'R'] as const), z: pick(ZB_6411.slice(1, 7)), o: o() }),
    draw: (p) => zbAngabeBild('muss', zbBez(p.f, p.z)),
    text: (p) => `Auf der Zeichnung steht «${zbBez(p.f, p.z)}».`,
    asks: (p) => [
      { k: 'a) Führungs-Ø d₁', unit: 'mm', v: p.z.d1, exakt: true },
      { k: 'b) Senkloch-Ø d₂', unit: 'mm', v: p.z.d2, exakt: true },
      wahl(`c) Form ${p.f} heisst …`, p.o[0], ZB_FORM[p.f], [...(['A', 'B', 'R'] as const).filter((x) => x !== p.f).map((x) => [ZB_FORM[x], `Das ist Form ${x}.`] as [string, string]), ['mit Gewinde im Grund', 'Mit Gewinde: DIN 332-2, Form D und DS.']]),
    ],
    fehler: (p) => [{ ask: 0, v: p.z.d2, msg: 'Das ist d₂. Zuerst steht d₁ (Führungs-Ø), nach dem Schrägstrich d₂.' }, { ask: 1, v: p.z.d1, msg: 'Das ist d₁. Nach dem Schrägstrich steht d₂.' }],
    tipps: () => ['Aufbau (NA): ISO 6411-Form d₁/d₂, z. B. ISO 6411-A4/8.', 'd₁ = Führungsdurchmesser (kleine Bohrung), d₂ = äusserer Senkloch-Ø.', 'Form A ohne Schutzsenkung, B mit Schutzsenkung, R mit Radiusform.'],
    loesung: (p) => [`${zbBez(p.f, p.z)}: Form ${p.f} (${ZB_FORM[p.f]}), d₁ = ${mm(p.z.d1)}, d₂ = ${mm(p.z.d2)}.`, 'NA Tab. 224/1, TB S. 92.'],
  }),

  task({
    id: 'we13', karte: 'zentrier', stufe: 1, familie: 'bild', title: 'Zentrierbohrung: verbleiben oder nicht?', src: 'NA Tab. 224/2, TB S. 92',
    gen: () => ({ a: pick(['muss', 'darf', 'darfNicht'] as ZbArt[]), z: pick(ZB_6411.slice(1, 7)), f: pick(['A', 'B'] as const), o: o() }),
    draw: (p) => zbAngabeBild(p.a, zbBez(p.f, p.z)),
    text: () => 'Lies die Zeichnungsangabe der Zentrierbohrung.',
    asks: (p) => {
      const T: Record<ZbArt, string> = { muss: 'muss am fertigen Teil verbleiben', darf: 'darf am fertigen Teil verbleiben', darfNicht: 'darf am fertigen Teil nicht verbleiben' };
      const W: Record<ZbArt, string> = { muss: 'Muss: Winkel, Spitze auf der Stirnfläche.', darf: 'Darf: nur Hinweislinie, kein Winkel.', darfNicht: 'Darf nicht: Winkel mit Querstrich davor.' };
      const Z: Record<ZbArt, string> = { muss: 'Nein, die Bohrung muss bleiben', darf: 'Nein, die Bohrung darf bleiben', darfNicht: 'Ja, Zugabe a am Ende vorsehen' };
      const all: ZbArt[] = ['muss', 'darf', 'darfNicht'];
      return [
        wahl('a) Die Zentrierbohrung …', p.o[0], T[p.a], all.filter((x) => x !== p.a).map((x) => [T[x], W[x]])),
        wahl('b) Braucht das Rohteil eine Abstechzugabe a?', p.o[1], Z[p.a], all.filter((x) => x !== p.a).map((x) => [Z[x], 'Die Abstechmasse a gelten nur, wenn die Bohrung nicht am fertigen Teil bleiben darf.'])),
      ];
    },
    tipps: () => ['Schau auf das Zeichen an der Stirnfläche.', 'Winkel = muss bleiben. Nur Hinweislinie = darf bleiben. Winkel mit Querstrich = darf nicht bleiben.', 'Abstechmasse a₁, a₂ (NA Tab. 224/1) gelten nur für Bohrungen, die nicht verbleiben.'],
    loesung: (p) => [{ muss: 'Winkel mit Spitze an der Stirnfläche: Die Zentrierbohrung muss am fertigen Teil verbleiben.', darf: 'Nur Hinweislinie: Die Zentrierbohrung darf am fertigen Teil verbleiben.', darfNicht: 'Winkel mit Querstrich: Die Zentrierbohrung darf am fertigen Teil nicht verbleiben. Das Ende wird um a abgestochen.' }[p.a as ZbArt]],
  }),

  task({
    id: 'we14', karte: 'zentrier', stufe: 2, familie: 'rechnen', title: 'Zentrierbohrung zur Welle wählen', src: 'NA Tab. 224/1',
    gen: () => {
      const f = pick(['A', 'B', 'R'] as const);
      const d = pick(f === 'R' ? [5, 8, 14, 20, 30, 50, 70, 100] : [6, 10, 15, 22, 30, 60, 120, 200]);
      return { f, d, o: o() };
    },
    draw: (p) => zbSchnittBild(p.f, zbZuWelle(p.d, p.f)),
    text: (p) => `Eine Welle mit ⌀${p.d} mm bekommt eine Zentrierbohrung Form ${p.f} (${ZB_FORM[p.f]}). Lies die Werte aus NA Tab. 224/1 (Spalte ${p.f === 'R' ? 'W' : 'V'}).`,
    asks: (p) => {
      const z = zbZuWelle(p.d, p.f), i = ZB_6411.indexOf(z);
      const n = ZB_6411[i === 0 ? 2 : i - 1], m = ZB_6411[i === ZB_6411.length - 1 ? i - 2 : i + 1];
      return [
        { k: 'a) d₁', unit: 'mm', v: z.d1, exakt: true },
        { k: `b) ${p.f === 'B' ? 't₂' : 't₁'} min.`, unit: 'mm', v: p.f === 'B' ? z.t2 : z.t1, exakt: true },
        wahl('c) Bezeichnung', p.o[0], `Zentrierbohrung ${zbBez(p.f, z)}`, [
          [`Zentrierbohrung ${zbBez(p.f, n)}`, 'Nachbarzeile: Wellen-Ø genau prüfen («über … bis»).'],
          [`Zentrierbohrung ${zbBez(p.f, m)}`, 'Nachbarzeile: Wellen-Ø genau prüfen.'],
          [`Zentrierbohrung ISO 6411-${p.f}${fz(z.d1)}/${fz(z.d3)}`, 'Nach dem Schrägstrich steht d₂, nicht d₃.'],
        ]),
      ];
    },
    fehler: (p) => {
      const z = zbZuWelle(p.d, p.f), alt = zbZuWelle(p.d, p.f === 'R' ? 'A' : 'R');
      return alt.d1 !== z.d1 ? [{ ask: 0, v: alt.d1, msg: `Falsche Spalte: Form ${p.f} nimmt die Wellen-Ø-Spalte ${p.f === 'R' ? 'W' : 'V'}.` }] : [];
    },
    tipps: (p) => [`Spalte ${p.f === 'R' ? 'W (Form R)' : 'V (Form A und B)'} suchen.`, `Die Zeile mit ${p.d} mm «über … bis» nehmen.`, `Tiefe: Form A und R t₁ min, Form B t₂ min.`],
    loesung: (p) => {
      const z = zbZuWelle(p.d, p.f);
      return [`⌀${p.d} mm liegt in der Zeile ${zbBereich(z, p.f)} (Spalte ${p.f === 'R' ? 'W' : 'V'}).`, `d₁ = ${mm(z.d1)}, d₂ = ${mm(z.d2)}, ${p.f === 'B' ? `t₂ min = ${mm(z.t2)}` : `t₁ min = ${mm(z.t1)}`}.`, `Zentrierbohrung ${zbBez(p.f, z)}. Die Zuordnung ist nur eine Richtlinie.`];
    },
  }),

  task({
    id: 'we15', karte: 'zentrier', stufe: 2, familie: 'rechnen', title: 'Rohteillänge mit Abstechmass', src: 'NA Tab. 224/1 (a₁, a₂)',
    gen: () => ({ f: pick(['A', 'B'] as const), z: pick(ZB_6411.slice(1, 7)), L: pick([120, 160, 185, 240, 310]) }),
    draw: (p) => zbAngabeBild('darfNicht', zbBez(p.f, p.z)),
    text: (p) => `Eine Welle ist fertig ${p.L} mm lang. An beiden Enden steht «${zbBez(p.f, p.z)}» mit dem Zeichen «darf nicht verbleiben». Nach dem Schleifen werden beide Enden abgestochen. ges.: a) Abstechmass ${p.f === 'A' ? 'a₁' : 'a₂'}, b) Länge des Rohteils (ohne weitere Zugaben).`,
    asks: (p) => {
      const a = p.f === 'A' ? p.z.a1 : p.z.a2;
      return [{ k: `a) ${p.f === 'A' ? 'a₁' : 'a₂'}`, unit: 'mm', v: a, exakt: true }, { k: 'b) Rohteillänge', unit: 'mm', v: p.L + 2 * a, d: 1 }];
    },
    fehler: (p) => {
      const a = p.f === 'A' ? p.z.a1 : p.z.a2, b = p.f === 'A' ? p.z.a2 : p.z.a1;
      return [{ ask: 1, v: p.L + a, msg: 'Nur ein Ende gerechnet. Die Welle hat zwei Zentrierbohrungen.' }, { ask: 0, v: b, msg: `Das ist ${p.f === 'A' ? 'a₂ (Form B)' : 'a₁ (Form A)'}. Spalte zur Form nehmen.` }];
    },
    tipps: () => ['Form A: Abstechmass a₁, Form B: a₂.', 'Jedes Ende braucht die Zugabe a.', 'Rohteillänge = L + 2 · a'],
    loesung: (p) => {
      const a = p.f === 'A' ? p.z.a1 : p.z.a2;
      return [`${p.f === 'A' ? 'a₁' : 'a₂'} = ${mm(a)} (NA Tab. 224/1, Zeile d₁ = ${fz(p.z.d1)}).`, eq(`L_Roh = ${p.L} + 2 · ${fz(a)} = ${l(mm(p.L + 2 * a))}`)];
    },
  }),

  task({
    id: 'we16', karte: 'zentrier', stufe: 2, familie: 'bild', title: 'Zentrierbohrung mit Gewinde', src: 'NA Tab. 225/1 (DIN 332-2)',
    gen: () => ({ i: Math.floor(Math.random() * ZD_332.length), s: pick(['D', 'DS'] as const), o: o() }),
    draw: (p) => zbAngabeBild('muss', `DIN 332-${p.s} M${ZD_332[p.i].d1}`),
    text: (p) => `Eine Welle mit ⌀${dIn(ZD_332[p.i].welle)} mm hat stirnseitig ein Gewinde zum Einschrauben einer Transportöse. Gewählt ist eine Zentrierbohrung 60° mit Gewinde, Form ${p.s}.`,
    asks: (p) => {
      const z = ZD_332[p.i];
      return [
        { k: 'a) Gewinde M…', unit: '', v: z.d1, exakt: true },
        wahl(`b) Form ${p.s} heisst …`, p.o[0], p.s === 'D' ? 'ohne Schutzsenkung' : 'mit Schutzsenkung', [[p.s === 'D' ? 'mit Schutzsenkung' : 'ohne Schutzsenkung', p.s === 'D' ? 'Das ist Form DS (S = Schutzsenkung).' : 'Das ist Form D.'], ['mit Radiusform', 'Radiusform ist Form R nach ISO 6411.'], ['mit Linksgewinde', 'Linksgewinde wäre mit LH bezeichnet.']]),
        wahl('c) Darf diese Zentrierbohrung abgestochen werden?', p.o[1], 'Nein, sie verbleibt immer am Werkstück', [['Ja, mit dem Abstechmass a₁', 'a₁ gibt es nur bei ISO 6411.'], ['Nur wenn das Zeichen es erlaubt', 'NA S. 225: DIN 332-2 verbleibt immer.'], ['Ja, nach dem letzten Schleifen', 'Das Gewinde wird später noch gebraucht.']]),
      ];
    },
    tipps: () => ['NA Tab. 225/1: Zeile nach Wellen-Ø suchen.', 'Bezeichnung: DIN 332-D M8 (Form D) oder DIN 332-DS M8 (mit Schutzsenkung).', 'NA S. 225: Diese Zentrierbohrung verbleibt immer.'],
    loesung: (p) => [`⌀${dIn(ZD_332[p.i].welle)} mm → M${ZD_332[p.i].d1}: Zentrierbohrung DIN 332-${p.s} M${ZD_332[p.i].d1}.`, 'Form D ohne, Form DS mit Schutzsenkung. Sie verbleibt immer am Werkstück.'],
  }),

  task({
    id: 'we17', karte: 'zentrier', stufe: 1, familie: 'begruenden', title: 'Formen im Tabellenbuch (DIN 332-1)', src: 'TB S. 92, NA S. 224',
    gen: () => ({ f: pick(['R', 'A', 'B', 'C'] as const), o: o() }),
    draw: (p) => zbSchnittBild(p.f === 'C' ? 'B' : p.f, ZB_6411[5]),
    text: (p) => `Das Tabellenbuch nennt für Zentrierbohrungen nach DIN 332-1 vier Formen: R, A, B, C. Der Normen-Auszug (ISO 6411, gilt) nennt nur A, B, R. Was ist Form ${p.f} im TB?${p.f === 'C' ? ' (Das Bild zeigt die ähnliche Form B.)' : ''}`,
    asks: (p) => [wahl(`Form ${p.f}`, p.o[0], ZB_FORM_TB[p.f], (['R', 'A', 'B', 'C'] as const).filter((x) => x !== p.f).map((x) => [ZB_FORM_TB[x], `Das ist Form ${x}.`] as [string, string]))],
    tipps: () => ['R = Radius: gewölbte Laufflächen.', 'A: einfach, ohne Schutzsenkung. B: zusätzlich kegelförmige Schutzsenkung 120°.', 'C: Schutzsenkung als Kegelstumpf.'],
    loesung: (p) => [`Form ${p.f}: ${ZB_FORM_TB[p.f]} (TB S. 92).`, 'Bezeichnung auf der Zeichnung in beiden Büchern nach ISO 6411, z. B. ISO 6411-A4/8,5.'],
  }),

  task({
    id: 'we18', karte: 'zentrier', stufe: 2, familie: 'fehler', title: 'Fehler finden: Zentrierbohrung', src: 'NA Tab. 224/1',
    gen: () => {
      const i = 1 + Math.floor(Math.random() * 6), j = pick([i - 1, i + 1]);
      return { i, j, f: pick(['A', 'B'] as const), o: o() };
    },
    draw: (p) => zbAngabeBild('darf', `ISO 6411-${p.f}${fz(ZB_6411[p.i].d1)}/${fz(ZB_6411[p.j].d2)}`),
    text: (p) => `Auf einer Zeichnung steht «ISO 6411-${p.f}${fz(ZB_6411[p.i].d1)}/${fz(ZB_6411[p.j].d2)}». Prüfe die Angabe mit NA Tab. 224/1.`,
    asks: (p) => [
      wahl('a) Was ist falsch?', p.o[0], `d₂ passt nicht zu d₁ = ${fz(ZB_6411[p.i].d1)} mm`, [
        [`Form ${p.f} gibt es nach ISO 6411 nicht`, 'ISO 6411 kennt A, B und R.'],
        ['d₁ und d₂ sind vertauscht', 'Zuerst steht d₁ (klein), dann d₂ (gross). Die Reihenfolge stimmt.'],
        ['Es fehlt die Tiefe t₁ in der Angabe', 'Die Tiefe steht nicht in der Bezeichnung, sie folgt aus der Tabelle.'],
      ]),
      { k: 'b) Richtiges d₂', unit: 'mm', v: ZB_6411[p.i].d2, exakt: true },
    ],
    tipps: () => ['In der Tabelle gehört zu jedem d₁ genau ein d₂.', 'Zeile mit d₁ suchen und d₂ ablesen.', 'Die Bezeichnung ist Form – d₁/d₂.'],
    loesung: (p) => [`Zu d₁ = ${mm(ZB_6411[p.i].d1)} gehört d₂ = ${mm(ZB_6411[p.i].d2)}. ${fz(ZB_6411[p.j].d2)} mm gehört zu d₁ = ${mm(ZB_6411[p.j].d1)}.`, `Richtig: ISO 6411-${p.f}${fz(ZB_6411[p.i].d1)}/${fz(ZB_6411[p.i].d2)}.`],
  }),

  task({
    id: 'we19', karte: 'zentrier', stufe: 3, familie: 'waswaere', title: 'Schwere, stark abgesetzte Welle', src: 'NA Tab. 224/1, Fussnote 1',
    gen: () => ({ d: pick([22, 30, 35, 60, 70]), o: o() }),
    draw: (p) => zbSchnittBild('A', zbZuWelle(p.d, 'A')),
    text: (p) => `Eine Getriebewelle hat an den Zapfen ⌀${p.d} mm, in der Mitte aber einen Bund mit ⌀${p.d * 3} mm. Sie ist sehr schwer. Nach der Tabelle passt zu ⌀${p.d} mm die Zentrierbohrung mit d₁ = ${fz(zbZuWelle(p.d, 'A').d1)} mm.`,
    asks: (p) => {
      const i = ZB_6411.indexOf(zbZuWelle(p.d, 'A'));
      return [
        wahl('a) Was ist sinnvoll?', p.o[0], 'eher die nächstgrössere Zentrierbohrung', [
          ['eher die nächstkleinere Zentrierbohrung', 'Kleinere Bohrung = kleinere Auflage. Das Gewicht drückt stärker.'],
          ['genau die Tabellenzeile, ohne Ausnahme', 'NA: Die Zuordnung ist nur eine Richtlinie.'],
          ['statt Zentrierbohrung einen Butzen lassen', 'Ein Butzen ist ein Rest vom Abstechen, keine Aufnahme.'],
        ]),
        { k: 'b) d₁ der nächstgrösseren Zentrierbohrung', unit: 'mm', v: ZB_6411[i + 1].d1, exakt: true },
      ];
    },
    tipps: () => ['Lies die Fussnote 1 unter NA Tab. 224/1.', 'Die Zuordnung zum Wellen-Ø ist nur eine Richtlinie. Bei stark abgesetzten Wellen zählt das Gewicht.', 'Schwer → grössere Auflagefläche → nächste Zeile.'],
    loesung: (p) => {
      const i = ZB_6411.indexOf(zbZuWelle(p.d, 'A'));
      return [`Die Spitzen tragen das ganze Gewicht. Darum eine Zeile grösser: d₁ = ${mm(ZB_6411[i + 1].d1)}, d₂ = ${mm(ZB_6411[i + 1].d2)}.`, 'NA Tab. 224/1, Fussnote 1: Gewicht bei stark abgesetzten Wellen berücksichtigen.'];
    },
  }),

  // ================================================================ Freistiche
  task({
    id: 'we20', karte: 'freistich', stufe: 1, familie: 'bild', title: 'Freistich: Bezeichnung lesen', src: 'NA 2022 S. 68–69, TB S. 93',
    gen: () => ({ f: pick(['E', 'F'] as const), x: pick(FS_TAB), b: pick([true, false]), o: o() }),
    draw: (p) => fsVereinfachtBild(`ISO 18388-${p.f} ${fz(p.x.r)}×${fz(p.x.t1)}`, { bohrung: p.b }),
    text: (p) => `${p.b ? 'An der Bohrung' : 'An der Welle'} steht vereinfacht «ISO 18388-${p.f} ${fz(p.x.r)}×${fz(p.x.t1)}».`,
    asks: (p) => [
      { k: 'a) Radius r', unit: 'mm', v: p.x.r, exakt: true },
      { k: 'b) Einstichtiefe t₁', unit: 'mm', v: p.x.t1, exakt: true },
      wahl(`c) Form ${p.f} ist für Werkstücke, bei denen …`, p.o[0], p.f === 'E' ? 'die Zylinderfläche weiterbearbeitet wird' : 'Plan- und Zylinderfläche weiterbearbeitet werden', [
        [p.f === 'E' ? 'Plan- und Zylinderfläche weiterbearbeitet werden' : 'die Zylinderfläche weiterbearbeitet wird', p.f === 'E' ? 'Das ist Form F.' : 'Das ist Form E.'],
        ['nur die Planfläche weiterbearbeitet wird', 'Form E: Zylinder, Form F: Plan und Zylinder. Nur Plan gibt es nicht.'],
        ['keine Fläche mehr weiterbearbeitet wird', 'Ein Freistich gibt der Schleifscheibe Platz. Es wird also weiterbearbeitet.'],
      ]),
    ],
    fehler: (p) => [{ ask: 0, v: p.x.t1, msg: 'Das ist t₁. Zuerst steht der Radius r, nach dem × die Tiefe t₁.' }, { ask: 1, v: p.x.r, msg: 'Das ist r. Nach dem × steht t₁.' }],
    tipps: () => ['Aufbau (NA): ISO 18388-Form r × t₁, z. B. ISO 18388-E 0,8 × 0,3. Im Tabellenbuch steht noch die frühere Norm DIN 509.', 'Form E: Zylinderfläche wird weiterbearbeitet (z. B. geschliffen). Form F: auch die Planfläche.', 'Die Masse gelten für Wellen und Bohrungen.'],
    loesung: (p) => [`${fsBez(p.f, p.x)}: Form ${p.f}, r = ${mm(p.x.r)}, t₁ = ${mm(p.x.t1)}.`, p.f === 'E' ? 'Form E: Zylinderfläche wird weiterbearbeitet.' : 'Form F: Plan- und Zylinderfläche werden weiterbearbeitet.'],
  }),

  task({
    id: 'we21', karte: 'freistich', stufe: 1, familie: 'bild', title: 'Freistich Form E oder F?', src: 'NA 2022 Fig. 68/1 und 68/2',
    gen: () => ({ f: pick(['E', 'F'] as const), x: pick(FS_TAB.filter((x) => x.r >= 0.6)), o: o() }),
    draw: (p) => fsDetailBild(p.f, p.x),
    text: () => 'Das Bild zeigt einen Freistich als Einzelheit (stark vergrössert).',
    asks: (p) => [
      wahl('a) Form', p.o[0], `Form ${p.f}`, [[`Form ${p.f === 'E' ? 'F' : 'E'}`, p.f === 'E' ? 'Form F hat zusätzlich die Tiefe t₂ in die Planfläche.' : 'Form E hat keinen Einstich in die Planfläche.'], ['Form A', 'Form A und D sind Gewindefreistiche nach DIN 76.'], ['Form G', 'Form G steht nur im TB: kleiner Übergang bei geringer Beanspruchung.']]),
      wahl('b) Woran erkennst du das?', p.o[1], p.f === 'F' ? 'Einstich t₂ auch in der Planfläche' : 'kein Einstich in der Planfläche', [
        [p.f === 'F' ? 'kein Einstich in der Planfläche' : 'Einstich t₂ auch in der Planfläche', 'Schau genau auf die senkrechte Fläche am Bund.'],
        ['Auslauf unter 15° nach dem Grund', 'Den 15°-Auslauf haben Form E und F.'],
        ['Radius r zwischen Grund und Bund', 'Den Radius r haben beide Formen.'],
      ]),
    ],
    tipps: () => ['Vergleiche die Planfläche (senkrecht) am Bund.', 'Form F hat einen Einstich t₂ in die Planfläche (unter 8°).', 'Beide Formen: Radius r, Tiefe t₁, Auslauf 15°, Breite f.'],
    loesung: (p) => [`Form ${p.f}: ${p.f === 'F' ? 'Einstich t₂ in die Planfläche, weil auch die Planfläche bearbeitet wird.' : 'nur Einstich t₁ in die Zylinderfläche.'}`],
  }),

  task({
    id: 'we22', karte: 'freistich', stufe: 2, familie: 'rechnen', title: 'Freistich aus der Tabelle wählen', src: 'TB S. 93, NA 2022 S. 68',
    gen: () => {
      const w = pick([false, false, true]);
      return { w, d: pick(w ? [20, 25, 30, 40, 45, 55, 60, 70, 90, 100, 110, 140] : [5, 8, 12, 16, 25, 30, 40, 60, 75, 90, 120]), f: pick(['E', 'F'] as const), o: o() };
    },
    draw: (p) => fsVereinfachtBild(`ISO 18388-${p.f} ?`),
    text: (p) => `Eine Welle ⌀${p.d} mm wird am Absatz geschliffen (Form ${p.f}). Die Welle hat ${p.w ? 'erhöhte Wechselbeanspruchung' : 'übliche Beanspruchung'}. Wähle den Freistich nach der Freistich-Tabelle, TB S. 93 (Reihe 1 bevorzugen).`,
    asks: (p) => {
      const x = fsZu(p.d, p.w)[0];
      const andere = FS_TAB.filter((y) => y !== x && fsMass(y) !== fsMass(x));
      const f = ziehe(andere, 3);
      return [
        { k: 'a) r', unit: 'mm', v: x.r, exakt: true },
        { k: 'b) t₁', unit: 'mm', v: x.t1, exakt: true },
        { k: 'c) f', unit: 'mm', v: x.f, exakt: true },
        wahl('d) Bezeichnung', p.o[0], fsBez(p.f, x), f.map((y) => [fsBez(p.f, y), `${fsMass(y)} gehört zu d₁ ${y.ueblich ? fsBereich(y.ueblich) + ' (üblich)' : fsBereich(y.wechsel!) + ' (Wechsel)'}${y.reihe === 2 ? ', Radius aus Reihe 2' : ''}.`] as [string, string])),
      ];
    },
    fehler: (p) => {
      const x = fsZu(p.d, p.w)[0], y = fsZu(p.d, !p.w)[0];
      return y && y.r !== x.r ? [{ ask: 0, v: y.r, msg: `Falsche Spalte: Das wäre für ${p.w ? 'übliche Beanspruchung' : 'erhöhte Wechselbeanspruchung'}.` }] : [];
    },
    tipps: (p) => [`Spalte «${p.w ? 'mit erhöhter Wechselbeanspruchung' : 'mit üblicher Beanspruchung'}» suchen.`, `Die Zeile, in der ${p.d} mm im Bereich «über … bis» liegt. Bei zwei Zeilen: Radius aus Reihe 1.`, 'Bezeichnung: Freistich ISO 18388-Form r × t₁.'],
    loesung: (p) => {
      const x = fsZu(p.d, p.w)[0];
      return [`⌀${p.d} mm, ${p.w ? 'Wechselbeanspruchung' : 'üblich'} → r = ${mm(x.r)} (Reihe ${x.reihe}), t₁ = ${mm(x.t1)}, f = ${mm(x.f)}.`, `${fsBez(p.f, x)}.`];
    },
  }),

  task({
    id: 'we23', karte: 'freistich', stufe: 2, familie: 'rechnen', title: 'Senkung am Gegenstück', src: 'NA 2022 Fig. 68/3, TB S. 93',
    gen: () => ({ x: pick(FS_TAB.filter((x) => x.aF !== null)), f: pick(['E', 'F'] as const) }),
    draw: (p) => fsVereinfachtBild(`ISO 18388-${p.f} ${fz(p.x.r)}×${fz(p.x.t1)}`),
    text: (p) => `Auf die Welle mit ${fsBez(p.f, p.x)} kommt eine Nabe, die am Bund anliegen soll. Die Nabe braucht eine Senkung (Fase), damit sie am Freistich nicht aufsitzt. ges.: Mindestmass a der Senkung.`,
    asks: (p) => [{ k: 'a min.', unit: 'mm', v: p.f === 'E' ? p.x.aE : p.x.aF!, exakt: true, d: 2 }],
    fehler: (p) => [{ ask: 0, v: p.f === 'E' ? p.x.aF! : p.x.aE, msg: `Das ist die Spalte Form ${p.f === 'E' ? 'F' : 'E'}.` }],
    tipps: () => ['TB S. 93: Spalte «Mindestmass a für Senkung am Gegenstück».', 'Es gibt eine Spalte für Form E und eine für Form F.', 'Zeile mit r × t₁ suchen.'],
    loesung: (p) => [`${fsMass(p.x)}, Form ${p.f}: a min. = ${mm(p.f === 'E' ? p.x.aE : p.x.aF!)}.`, 'Bei Form F ist a kleiner, weil der Freistich schon in die Planfläche geht.'],
  }),

  task({
    id: 'we24', karte: 'freistich', stufe: 2, familie: 'rechnen', title: 'Durchmesser im Freistichgrund', src: 'NA 2022 Fig. 68/1',
    gen: () => ({ x: pick(FS_TAB), d: pick([12, 20, 25, 30, 40, 50, 63, 80]), b: pick([true, false]) }),
    draw: (p) => fsVereinfachtBild(`ISO 18388-E ${fz(p.x.r)}×${fz(p.x.t1)}`, { bohrung: p.b }),
    text: (p) => `${p.b ? `Eine Bohrung ⌀${p.d} mm` : `Eine Welle ⌀${p.d} mm`} hat den Freistich ${fsBez('E', p.x)}. Wie gross ist der Durchmesser im Grund des Freistichs?`,
    asks: (p) => [{ k: 'Durchmesser im Grund', unit: 'mm', v: p.b ? p.d + 2 * p.x.t1 : p.d - 2 * p.x.t1, d: 1, tol: 0.0005 }],
    fehler: (p) => [
      { ask: 0, v: p.b ? p.d + p.x.t1 : p.d - p.x.t1, msg: 'Die Tiefe t₁ gilt pro Seite. Am Durchmesser zählt sie doppelt: 2 · t₁.' },
      { ask: 0, v: p.b ? p.d - 2 * p.x.t1 : p.d + 2 * p.x.t1, msg: p.b ? 'Bei der Bohrung geht der Einstich nach aussen: Durchmesser wird grösser.' : 'Bei der Welle geht der Einstich nach innen: Durchmesser wird kleiner.' },
    ],
    tipps: () => ['t₁ ist die Tiefe pro Seite (radial).', 'Am Durchmesser zählt t₁ zweimal.', 'Welle: d − 2 · t₁. Bohrung: d + 2 · t₁.'],
    loesung: (p) => [eq(`d = ${p.d} ${p.b ? '+' : '−'} 2 · ${fz(p.x.t1)} = ${l(mm(p.b ? p.d + 2 * p.x.t1 : p.d - 2 * p.x.t1))}`)],
  }),

  task({
    id: 'we25', karte: 'freistich', stufe: 3, familie: 'fehler', title: 'Fehler finden: Freistich zu gross', src: 'TB S. 93',
    gen: () => ({ d: pick([5, 6, 8, 10, 12, 14, 16]), f: pick(['E', 'F'] as const), w: pick(FS_TAB.filter((x) => x.r >= 0.8 && x.ueblich)), o: o() }),
    draw: (p) => fsVereinfachtBild(`ISO 18388-${p.f} ${fz(p.w.r)}×${fz(p.w.t1)}`),
    text: (p) => `Eine Welle ⌀${p.d} mm (übliche Beanspruchung) hat auf der Zeichnung «${fsBez(p.f, p.w)}». Prüfe mit der Freistich-Tabelle (TB S. 93).`,
    asks: (p) => {
      const r = fsZu(p.d, false)[0];
      return [
        wahl('a) Was stimmt nicht?', p.o[0], 'Der Freistich passt nicht zu diesem Durchmesser', [
          [`Form ${p.f} ist an Wellen nicht erlaubt`, 'Alle Formen gelten für Wellen und Bohrungen.'],
          ['r und t₁ sind in der Angabe vertauscht', 'Die Reihenfolge r × t₁ stimmt.'],
          ['Es fehlt die Oberflächenangabe Rz', 'Die Oberfläche gehört zur ausführlichen Darstellung, nicht zur Bezeichnung.'],
        ]),
        { k: 'b) Richtiger Radius r (Reihe 1)', unit: 'mm', v: r.r, exakt: true },
        { k: 'c) Richtige Tiefe t₁', unit: 'mm', v: r.t1, exakt: true },
      ];
    },
    tipps: () => ['Spalte «übliche Beanspruchung»: Für welchen Durchmesser ist der Freistich gedacht?', `Der eingetragene Freistich gilt erst ab grösseren Durchmessern.`, 'Für kleine Wellen den kleinen Freistich der Reihe 1 nehmen.'],
    loesung: (p) => {
      const r = fsZu(p.d, false)[0];
      return [`${fsMass(p.w)} ist für d₁ ${fsBereich(p.w.ueblich!)} gedacht. Bei ⌀${p.d} mm wäre der Einstich zu gross (schwächt die Welle).`, `Richtig: ${fsBez(p.f, r)} (d₁ ${fsBereich(r.ueblich!)}).`];
    },
  }),

  task({
    id: 'we26', karte: 'freistich', stufe: 1, familie: 'begruenden', title: 'Freistich oder Gewindefreistich?', src: 'NA 2022 S. 68, TB S. 90 und 93',
    gen: () => ({ s: pick(SITU), o: o() }),
    draw: () => fsVereinfachtBild('Freistich ?'),
    text: (p) => `${p.s.t} Welche Norm gilt für den Freistich?`,
    asks: (p) => [wahl('Norm', p.o[0], NORMEN[p.s.n], Object.entries(NORMEN).filter(([k]) => k !== p.s.n).map(([k, v]) => [v, k === '76' ? 'DIN 76 gilt für Gewindeausläufe und Gewindefreistiche (Kapitel Gewinde).' : k === '18388' ? 'ISO 18388 gilt für Absätze an Drehteilen, die geschliffen werden.' : 'ISO 6411 ist die Zentrierbohrung, kein Freistich.'] as [string, string]))],
    tipps: () => ['Geht es um ein Gewinde oder um einen geschliffenen Absatz?', 'Gewinde: Gewindefreistich DIN 76 (Form A, D …). Absatz: Freistich ISO 18388 (Form E, F), früher DIN 509.', 'Das Bild verrät nichts: Die Norm folgt aus der Funktion.'],
    loesung: (p) => [`${NORMEN[p.s.n]}. ${p.s.n === '76' ? 'Gewindefreistiche siehe Kapitel «Gewinde und Schrauben darstellen» (TB S. 90).' : 'Freistich für geschliffene Absätze (NA 2022 S. 68, TB S. 93).'}`],
  }),

  task({
    id: 'we44', karte: 'freistich', stufe: 2, familie: 'begruenden', title: 'Freistich: Form E, F, G oder H?', src: 'TB S. 93',
    gen: () => ({ q: ziehe([0, 1, 2], 2), o: o() }),
    draw: () => fsVereinfachtBild('Freistich Form ?'),
    text: () => 'Der Normen-Auszug zeigt die Freistich-Formen E und F. Im Tabellenbuch (dort noch DIN 509) stehen vier Formen: E, F, G und H. Entscheide mit der Tabelle im Tabellenbuch.',
    asks: (p) => {
      const F: [string, 'E' | 'F' | 'G', string][] = [
        ['Nur die Zylinderfläche wird geschliffen. Form?', 'E', 'Form E ist für die weiter zu bearbeitende Zylinderfläche.'],
        ['Plan- und Zylinderfläche werden geschliffen, r 1,2 und t₁ 0,2. Form?', 'F', 'Form F ist für Plan- und Zylinderfläche. Form H gibt es mit r 1,2 nur mit t₁ = 0,3.'],
        ['Kleiner Übergang, geringe Beanspruchung, ⌀12. Form?', 'G', 'Form G ist für einen kleinen Übergang bei geringer Beanspruchung (r 0,4, ⌀ über 3 bis 18).'],
      ];
      return [
        ...p.q.map((i, n) => wahl(`${'ab'[n]}) ${F[i][0]}`, p.o[n], `Form ${F[i][1]}`, ['E', 'F', 'G', 'H'].filter((x) => x !== F[i][1]).map((x) => [`Form ${x}`, F[i][2]] as [string, string]))),
        wahl('c) Was haben Form F und Form H gemeinsam?', p.o[2], 'Beide gehen in Plan- und Zylinderfläche', [
          ['Beide gehen nur in die Zylinderfläche', 'Das ist Form E.'],
          ['Beide sind nur für Gewinde gedacht', 'Für Gewinde gilt der Gewindefreistich, eine andere Norm.'],
          ['Beide haben die gleiche Einstichbreite f', 'F 1,2 × 0,2 hat f = 2,5 mm, H 1,2 × 0,3 hat f = 2,4 mm.'],
        ]),
      ];
    },
    tipps: () => ['Welche Flächen werden nach dem Drehen noch geschliffen?', 'E: nur Zylinderfläche. F und H: Plan- und Zylinderfläche.', 'G: kleiner Übergang, geringe Beanspruchung.'],
    loesung: () => ['E: Zylinderfläche wird weiterbearbeitet.', 'F: Plan- und Zylinderfläche werden weiterbearbeitet.', 'G: kleiner Übergang bei geringer Beanspruchung, nur r 0,4 × t₁ 0,2.', 'H: Plan- und Zylinderfläche, r 0,8 oder 1,2 mit t₁ 0,3.'],
  }),

  task({
    id: 'we27', karte: 'freistich', stufe: 2, familie: 'rechnen', title: 'Grenzmasse am Freistich', src: 'NA 2022 Fig. 69/1 und 69/2, TB S. 93',
    gen: () => ({ x: pick(FS_TAB) }),
    draw: (p) => fsDetailBild('E', p.x, { werte: true }),
    text: (p) => `Freistich ${fsMass(p.x)}. In der Freistich-Tabelle (TB S. 93) stehen die Toleranzen: r ±0,1, t₁ +0,1/0, f +0,2/0. Berechne die Grenzmasse.`,
    asks: (p) => [
      { k: 'a) r kleinst', unit: 'mm', v: +(p.x.r - 0.1).toFixed(2), d: 2, tol: 0.001 },
      { k: 'b) r grösst', unit: 'mm', v: +(p.x.r + 0.1).toFixed(2), d: 2, tol: 0.001 },
      { k: 'c) t₁ grösst', unit: 'mm', v: +(p.x.t1 + 0.1).toFixed(2), d: 2, tol: 0.001 },
      { k: 'd) f grösst', unit: 'mm', v: +(p.x.f + 0.2).toFixed(2), d: 2, tol: 0.001 },
    ],
    fehler: (p) => [{ ask: 2, v: +(p.x.t1 + 0.2).toFixed(2), msg: '+0,2 gilt für f. Bei t₁ ist das obere Abmass +0,1.' }],
    tipps: () => ['Grösstmass = Nennmass + oberes Abmass, Kleinstmass = Nennmass + unteres Abmass.', 'r ±0,1 → r − 0,1 bis r + 0,1.', 't₁ +0,1/0 → t₁ bis t₁ + 0,1; f +0,2/0.'],
    loesung: (p) => [`r = ${fz(p.x.r)} ± 0,1 → ${fz(p.x.r - 0.1)} bis ${fz(p.x.r + 0.1)} mm.`, `t₁ = ${fz(p.x.t1)} +0,1/0 → bis ${fz(p.x.t1 + 0.1)} mm. f = ${fz(p.x.f)} +0,2/0 → bis ${fz(p.x.f + 0.2)} mm.`],
  }),

  // ================================================================ Rändel und Butzen
  task({
    id: 'we28', karte: 'raendel', stufe: 1, familie: 'bild', title: 'Rändelbezeichnung lesen', src: 'NA S. 223',
    gen: () => ({ t: pick(['A', 'B'] as const), p: pick([0.5, 0.6, 0.8, 1, 1.2]), o: o() }),
    draw: (p) => raendelBild(p.t, { bez: `ISO 13444-${p.t} p${fz(p.p)}`, d1: '⌀d₁', b: 'b' }),
    text: (p) => `Am Griff steht «Rändel ISO 13444-${p.t} p${fz(p.p)}».`,
    asks: (p) => [
      { k: 'a) Teilung p', unit: 'mm', v: p.p, exakt: true },
      wahl('b) Was ist p?', p.o[0], 'der Abstand von Riefe zu Riefe', [['die Tiefe einer einzelnen Riefe', 'Die Tiefe steht nicht in der Bezeichnung.'], ['die Breite b des Rändels', 'Die Breite b wird bemasst.'], ['die Grösse der Fase am Rand', 'Die Fase heisst c.']]),
      wahl('c) Welcher Durchmesser wird auf der Zeichnung angegeben?', p.o[1], 'Aussen-Ø d₁ des fertigen Rändels', [['Ausgangs-Ø d vor dem Rändeln', 'd ist kleiner und wird nur gerechnet (für das Drehen).'], ['Kern-Ø im Grund der Riefen', 'Der Kern-Ø wird nicht angegeben.'], ['Mittlerer Ø zwischen d und d₁', 'Angegeben wird d₁.']]),
    ],
    tipps: () => ['Aufbau (NA): Rändel ISO 13444-Typ p Teilung, z. B. ISO 13444-A p0,8.', 'Typ A: achsparallele Riefen, Typ B: gekreuzte Riefen (30°).', 'Auf der Zeichnung steht der Aussen-Ø d₁ des fertigen Rändels.'],
    loesung: (p) => [`Typ ${p.t} (${p.t === 'A' ? 'achsparallele Riefen' : 'gekreuzte Riefen'}), Teilung p = ${mm(p.p)}.`, 'Bemasst wird d₁ (fertig). Der Ausgangs-Ø d ist kleiner (NA S. 223).'],
  }),

  task({
    id: 'we29', karte: 'raendel', stufe: 2, familie: 'rechnen', title: 'Ausgangsdurchmesser vor dem Rändeln', src: 'NA S. 223, TB S. 92',
    gen: () => ({ t: pick(['A', 'B'] as const), d1: pick([12, 16, 20, 25, 30, 40, 50]), p: pick([0.6, 0.8, 1, 1.2]) }),
    draw: (p) => raendelBild(p.t, { bez: `ISO 13444-${p.t} p${fz(p.p)}`, d1: `⌀${p.d1}`, b: 'b' }),
    text: (p) => `Ein Rändel ISO 13444-${p.t} p${fz(p.p)} hat fertig ⌀${p.d1} mm. Auf welchen Durchmesser d drehst du vor dem Rändeln?`,
    asks: (p) => [{ k: 'd', unit: 'mm', v: raendelD(p.t, p.d1, p.p), d: 3, tol: 0.0002 }],
    fehler: (p) => [
      { ask: 0, v: raendelD(p.t === 'A' ? 'B' : 'A', p.d1, p.p), msg: `Falscher Faktor: Typ ${p.t} rechnet mit ${p.t === 'A' ? '0,5' : '0,67'} · p.` },
      { ask: 0, v: p.d1 + (p.t === 'A' ? 0.5 : 0.67) * p.p, msg: 'Der Werkstoff wird beim Rändeln nach aussen gedrückt. Vorher ist der Ø kleiner: minus.' },
    ],
    tipps: () => ['Beim Rändeln wird Werkstoff verdrängt. Der Ø wächst.', 'NA: Typ A d = d₁ − 0,5 · p, Typ B d = d₁ − 0,67 · p.', 'Gleich im TB (DIN 82): achsparallel 0,5 · t, Kreuzrändel erhöht 0,67 · t.'],
    loesung: (p) => [eq(`d = ${p.d1} − ${p.t === 'A' ? '0,5' : '0,67'} · ${fz(p.p)} = ${l(mm(+raendelD(p.t, p.d1, p.p).toFixed(3)))}`)],
  }),

  task({
    id: 'we30', karte: 'raendel', stufe: 2, familie: 'rechnen', title: 'Rändelteilung aus der Tabelle', src: 'NA Tab. 223/1',
    gen: () => {
      for (;;) {
        const d1 = pick([8, 16, 25, 35, 50, 80]), b = pick([3, 5, 6, 10, 12, 20, 28]);
        if (raendelP(d1, b) !== null) return { d1, b, t: pick(['A', 'B'] as const), o: o() };
      }
    },
    draw: (p) => raendelBild(p.t, { d1: `⌀${p.d1}`, b: String(p.b) }),
    text: (p) => `Ein Griff ⌀${p.d1} mm bekommt auf ${p.b} mm Breite eine Rändelung Typ ${p.t}. Wähle die Teilung nach NA Tab. 223/1.`,
    asks: (p) => {
      const pp = raendelP(p.d1, p.b)!;
      return [
        { k: 'a) Teilung p', unit: 'mm', v: pp, exakt: true },
        wahl('b) Fase c am Rand', p.o[0], p.b >= 6 ? 'c gleich p, ohne Angabe' : 'c kleiner als p, c angeben', [[p.b >= 6 ? 'c kleiner als p, c angeben' : 'c gleich p, ohne Angabe', 'NA: c = p bei b ≥ 6 mm, sonst c < p (angeben).'], ['c gleich 2 · p, c angeben', 'So eine Regel gibt es nicht.'], ['c gleich b : 10, ohne Angabe', 'So eine Regel gibt es nicht.']]),
        wahl('c) Bezeichnung', p.o[1], `Rändel ISO 13444-${p.t} p${fz(pp)}`, [[`Rändel ISO 13444-${p.t === 'A' ? 'B' : 'A'} p${fz(pp)}`, 'Der Typ ist vorgegeben.'], [`Rändel ISO 13444-${p.t} p${fz(p.b)}`, 'Nach p kommt die Teilung, nicht die Breite.'], [`Rändel ISO 13444-${p.t} p${fz(p.d1)}`, 'Nach p kommt die Teilung, nicht der Durchmesser.']]),
      ];
    },
    tipps: () => ['Zeile: Aussen-Ø d₁ «über … bis». Spalte: Breite b.', 'Spalten: 2 bis 4, 4 bis 8, über 8 bis 16, über 16 bis 32 mm.', 'Fase: c = p, wenn b ≥ 6 mm, sonst kleiner (angeben).'],
    loesung: (p) => [`d₁ = ${p.d1} mm, b = ${p.b} mm → p = ${mm(raendelP(p.d1, p.b)!)}.`, `Rändel ISO 13444-${p.t} p${fz(raendelP(p.d1, p.b)!)}; Fase ${p.b >= 6 ? 'c = p' : 'c < p, Mass angeben'}.`],
  }),

  task({
    id: 'we31', karte: 'raendel', stufe: 1, familie: 'begruenden', title: 'Rändel im Tabellenbuch (DIN 82)', src: 'TB S. 92',
    gen: () => ({ k: pick(Object.keys(DIN82)), d1: pick([16, 20, 25, 30]), t: pick(DIN82_T), o: o() }),
    draw: (p) => raendelBild('leer', { bez: `DIN 82-${p.k} ${fz(p.t)}`, d1: `⌀${p.d1}` }),
    loesungsbild: (p) => raendelBild(MUSTER82[p.k], { bez: `DIN 82-${p.k} ${fz(p.t)}`, d1: `⌀${p.d1}` }),
    text: (p) => `Im Tabellenbuch (DIN 82) steht «DIN 82-${p.k} ${fz(p.t)}». Auf deinen Zeichnungen gilt der Normen-Auszug: Rändel nach ISO 13444 (Typ A, B). DIN 82 musst du nur erkennen.`,
    asks: (p) => {
      const n = (k: string) => `${DIN82[k].ben}${DIN82[k].spitze !== '–' ? ', Spitzen ' + DIN82[k].spitze : ''}`;
      const f = Object.keys(DIN82).filter((k) => k !== p.k && n(k) !== n(p.k));
      return [
        wahl('a) Benennung', p.o[0], n(p.k), ziehe(f, 3).map((k) => [n(k), `${k} = ${n(k)}.`] as [string, string])),
        { k: 'b) Ausgangs-Ø d₂', unit: 'mm', v: p.d1 - DIN82[p.k].k * p.t, d: 3, tol: 0.0002 },
      ];
    },
    tipps: () => ['TB S. 92: R = Rändel. AA = achsparallel, BR/BL = rechts/links, GE/GV = links-rechts, KE/KV = Kreuz.', 'E = Spitzen erhöht, V = vertieft.', 'd₂ = d₁ − 0,5 · t (achsparallel, rechts, links), − 0,67 · t (erhöht), − 0,33 · t (vertieft).'],
    loesung: (p) => [`${p.k}: ${DIN82[p.k].ben}${DIN82[p.k].spitze !== '–' ? ', Spitzen ' + DIN82[p.k].spitze : ''}, Teilung t = ${mm(p.t)}.`, eq(`d₂ = ${p.d1} − ${fz(DIN82[p.k].k)} · ${fz(p.t)} = ${l(mm(+(p.d1 - DIN82[p.k].k * p.t).toFixed(3)))}`), 'TB: Teilung t, NA: Teilung p. Gemeint ist dasselbe.'],
  }),

  task({
    id: 'we32', karte: 'raendel', stufe: 3, familie: 'umgekehrt', title: 'Wie gross wird das Rändel?', src: 'NA S. 223',
    gen: () => ({ t: pick(['A', 'B'] as const), d: pick([19.6, 24.5, 29.4, 39.5, 15.7]), p: pick([0.6, 0.8, 1]) }),
    draw: (p) => raendelBild(p.t, { d1: '⌀d₁ = ?', b: 'b' }),
    text: (p) => `Ein Lernender hat den Griff auf ⌀${fz(p.d)} mm gedreht und rändelt jetzt Typ ${p.t} mit p = ${fz(p.p)} mm. Welchen Aussen-Ø d₁ bekommt das Rändel?`,
    asks: (p) => [{ k: 'd₁', unit: 'mm', v: p.d + (p.t === 'A' ? 0.5 : 0.67) * p.p, d: 3, tol: 0.0002 }],
    fehler: (p) => [{ ask: 0, v: p.d - (p.t === 'A' ? 0.5 : 0.67) * p.p, msg: 'Rändeln drückt den Werkstoff nach aussen. d₁ ist grösser als d: plus.' }],
    tipps: () => ['Formel umstellen: d = d₁ − k · p.', 'd₁ = d + k · p', `Typ A: k = 0,5. Typ B: k = 0,67.`],
    loesung: (p) => [eq(`d₁ = d + ${p.t === 'A' ? '0,5' : '0,67'} · p = ${fz(p.d)} + ${p.t === 'A' ? '0,5' : '0,67'} · ${fz(p.p)} = ${l(mm(+(p.d + (p.t === 'A' ? 0.5 : 0.67) * p.p).toFixed(3)))}`)],
  }),

  task({
    id: 'we33', karte: 'raendel', stufe: 1, familie: 'bild', title: 'Butzen an Drehteilen', src: 'TB S. 89 (DIN 6785)',
    gen: () => {
      const i = Math.floor(Math.random() * BUTZEN.length), b = BUTZEN[i];
      return { i, D: +(b.d[0] + (b.d[1] - b.d[0]) * pick([0.3, 0.6])).toFixed(1), o: o() };
    },
    draw: (p) => butzenBild(`⌀${fz(BUTZEN[p.i].d2)}×${fz(BUTZEN[p.i].l)}`),
    text: (p) => `Ein Drehteil mit dem Grösstdurchmesser ${fz(p.D)} mm wird abgestochen. Auf der Zeichnung steht an der Stirnfläche «▷ ⌀${fz(BUTZEN[p.i].d2)}×${fz(BUTZEN[p.i].l)}».`,
    asks: (p) => [
      wahl('a) Was erlaubt die Angabe?', p.o[0], 'einen kleinen Rest vom Abstechen in der Mitte', [['eine Zentrierbohrung, die verbleiben darf', 'Zentrierbohrung: Winkel «<» und ISO 6411.'], ['einen Grat an der Aussenkante der Stirnfläche', 'Grat an Kanten: Kantensymbol ISO 13715.'], ['eine kleine Fase in der Mitte der Stirnfläche', 'Eine Fase wird bemasst, z. B. 0,5 × 45°.']]),
      { k: 'b) d₂ max (Durchmesser)', unit: 'mm', v: BUTZEN[p.i].d2, exakt: true },
      { k: 'c) l max (Länge)', unit: 'mm', v: BUTZEN[p.i].l, exakt: true },
    ],
    fehler: (p) => [{ ask: 1, v: BUTZEN[p.i].l, msg: 'Das ist l. Zuerst steht der Durchmesser ⌀d₂, nach dem × die Länge l.' }],
    tipps: () => ['Beim Abstechen bleibt in der Mitte oft ein kleiner Zapfen stehen: der Butzen.', 'Eintrag TB S. 89: offenes Dreieck, dann ⌀d₂ × l.', 'Die Werte sind Höchstwerte (max).'],
    loesung: (p) => [`Butzen bis ⌀${mm(BUTZEN[p.i].d2)} und ${mm(BUTZEN[p.i].l)} lang ist erlaubt.`, `TB S. 89: Grösstdurchmesser ${fz(p.D)} mm → d₂ max ${fz(BUTZEN[p.i].d2)}, l max ${fz(BUTZEN[p.i].l)} mm.`],
  }),

  task({
    id: 'we34', karte: 'raendel', stufe: 2, familie: 'rechnen', title: 'Grösster Butzen aus der Tabelle', src: 'TB S. 89 (DIN 6785)',
    gen: () => ({ D: pick([4, 6, 10, 15, 22, 30, 36, 45, 55]) }),
    draw: (p) => butzenBild('?', { gezeichnet: true }),
    text: (p) => `Ein Bolzen mit Grösstdurchmesser ⌀${p.D} mm wird abgestochen. Ein Butzen ist erlaubt. Wie gross darf er höchstens sein (TB S. 89)?`,
    asks: (p) => [{ k: 'a) d₂ max', unit: 'mm', v: butzenZu(p.D).d2, exakt: true }, { k: 'b) l max', unit: 'mm', v: butzenZu(p.D).l, exakt: true }],
    fehler: (p) => {
      const i = BUTZEN.indexOf(butzenZu(p.D));
      return i > 0 ? [{ ask: 0, v: BUTZEN[i - 1].d2, msg: 'Nachbarspalte: «über … bis» genau lesen.' }] : [];
    },
    tipps: () => ['TB S. 89, Tabelle Butzenmasse.', 'Spalte mit dem Grösstdurchmesser des Fertigteils suchen («über … bis»).', 'Zeichnungseintrag dann: ▷ ⌀d₂ × l.'],
    loesung: (p) => [`⌀${p.D} mm → d₂ max = ${mm(butzenZu(p.D).d2)}, l max = ${mm(butzenZu(p.D).l)}.`, `Eintrag: ▷ ⌀${fz(butzenZu(p.D).d2)}×${fz(butzenZu(p.D).l)}`],
  }),

  // ================================================================ Neigung
  task({
    id: 'we35', karte: 'neigung', stufe: 1, familie: 'rechnen', title: 'Neigung berechnen', src: 'NA S. 221–222 (ISO 2538)',
    gen: () => {
      const x = pick([10, 20, 50, 100, 12.5]), L = pick([100, 150, 200, 250, 300]);
      const d = L / x, H = Math.ceil(d) + pick([8, 10, 12, 15]);
      return { x, L, H, h: +(H - d).toFixed(2) };
    },
    draw: (p) => neigungBild({ H: String(p.H), h: fz(p.h), L: String(p.L), angabe: '1 : ?' }),
    text: (p) => `Ein Keil ist ${p.L} mm lang. Hinten ist er ${p.H} mm hoch, vorne ${fz(p.h)} mm. ges.: a) Neigung S als 1 : x, b) S in %.`,
    asks: (p) => [{ k: 'a) x in 1 : x', unit: '', v: p.x, d: 1 }, { k: 'b) S', unit: '%', v: 100 / p.x, d: 2 }],
    fehler: (p) => [{ ask: 1, v: 1 / p.x, msg: 'Als Prozent noch mit 100 multiplizieren.' }],
    tipps: () => ['S = (H − h) : L', 'Als Verhältnis: 1 : x mit x = L : (H − h).', 'In Prozent: S · 100 %.'],
    loesung: (p) => [eq(`S = (H − h) : L = (${p.H} − ${fz(p.h)}) : ${p.L} = ${fz(+(p.H - p.h).toFixed(2))} : ${p.L} = ${l('1 : ' + fz(p.x))}`), eq(`S = ${fz(+(100 / p.x).toFixed(2))} %`), `Eintrag: Neigungssymbol und 1 : ${fz(p.x)} auf der Bezugslinie.`],
  }),

  task({
    id: 'we36', karte: 'neigung', stufe: 2, familie: 'umgekehrt', title: 'Kleine Höhe am Keil', src: 'NA S. 221–222',
    gen: () => { const x = pick([10, 20, 50, 100]), L = pick([80, 120, 160, 200, 240]); return { x, L, H: Math.ceil(L / x) + pick([6, 10, 14]) }; },
    draw: (p) => neigungBild({ H: String(p.H), h: 'h = ?', L: String(p.L), angabe: `1:${p.x}` }),
    text: (p) => `Ein Anzugkeil hat die Neigung 1 : ${p.x}, ist ${p.L} mm lang und hinten ${p.H} mm hoch. Wie hoch ist er vorne?`,
    asks: (p) => [{ k: 'h', unit: 'mm', v: p.H - p.L / p.x, d: 2 }],
    fehler: (p) => [{ ask: 0, v: p.H - p.L / p.x / 2, msg: 'Das wäre die Rechnung beim Kegel (halbe Differenz). Beim Keil ist die ganze Höhendifferenz H − h = L : x.' }],
    tipps: () => ['1 : x heisst: auf x mm Länge 1 mm Höhendifferenz.', 'H − h = L : x', 'h = H − L : x'],
    loesung: (p) => [eq(`H − h = ${p.L} : ${p.x} = ${fz(+(p.L / p.x).toFixed(2))} mm`), eq(`h = ${p.H} − ${fz(+(p.L / p.x).toFixed(2))} = ${l(mm(+(p.H - p.L / p.x).toFixed(2)))}`)],
  }),

  task({
    id: 'we37', karte: 'neigung', stufe: 2, familie: 'rechnen', title: 'Neigungswinkel β', src: 'NA Tab. 222/1',
    gen: () => ({ n: pick(NEIGUNG.filter((n) => n.x >= 5 && Number.isInteger(n.x * 2))) }),
    draw: (p) => neigungBild({ H: 'H', h: 'h', L: 'L', angabe: `1:${fz(p.n.x)}`, beta: true }),
    text: (p) => `Eine Fläche hat die Neigung 1 : ${fz(p.n.x)}. Berechne den Neigungswinkel β in Grad. Vergleiche mit NA Tab. 222/1.`,
    asks: (p) => [{ k: 'β', unit: '°', v: neigungGrad(1 / p.n.x), d: 3, tol: 0.002 }],
    fehler: (p) => [{ ask: 0, v: (Math.atan(p.n.x) * 180) / Math.PI, msg: 'Umgekehrt: tan β = 1 : x, also tan β = ' + fz(+(1 / p.n.x).toFixed(4)) + '.' }],
    tipps: () => ['S = tan β', 'β = arctan (1 : x), auf dem Rechner SHIFT tan.', 'Grad, Minuten, Sekunden: Tabelle 222/1 zeigt z. B. 5° 42\' 38".'],
    loesung: (p) => [eq(`tan β = 1 : ${fz(p.n.x)} = ${fz(+(1 / p.n.x).toFixed(4))}`), eq(`β = ${fmt(neigungGrad(1 / p.n.x), 3)}° = ${gms(neigungGrad(1 / p.n.x))}`), `NA Tab. 222/1: ${p.n.winkel}. Anwendung: ${p.n.anw}.`],
  }),

  task({
    id: 'we38', karte: 'neigung', stufe: 1, familie: 'begruenden', title: 'Neigungen aus der Praxis', src: 'NA Tab. 222/1',
    gen: () => {
      const u = NEIGUNG.filter((n, i, a) => a.findIndex((m) => m.anw === n.anw) === i && NEIGUNG.filter((m) => m.anw === n.anw).length === 1);
      return { n: pick(u), o: o() };
    },
    draw: (p) => neigungBild({ H: 'H', h: 'h', L: 'L', angabe: '?' }),
    text: (p) => `Welche Neigung nennt NA Tab. 222/1 für <b>${p.n.anw}</b>?`,
    asks: (p) => {
      const v = (n: typeof p.n) => `1 : ${fz(+n.x.toFixed(2))} (${n.winkel})`;
      const f = ziehe(NEIGUNG.filter((n) => n !== p.n), 3);
      return [wahl('Neigung', p.o[0], v(p.n), f.map((n) => [v(n), `Das ist die Neigung für ${n.anw}.`] as [string, string]))];
    },
    tipps: () => ['NA Tab. 222/1 hat eine Spalte «Anwendungsbeispiele».', 'Grosse Winkel: Fasen 45°, Spanneisen 30°. Sehr kleine: Keile mit Anzug 1 : 100.', 'Fett gedruckt sind die einzutragenden Nennwerte.'],
    loesung: (p) => [`${p.n.anw}: Neigung 1 : ${fz(+p.n.x.toFixed(6))}, ${fz(p.n.proz)} %, β = ${p.n.winkel}.`],
  }),

  task({
    id: 'we39', karte: 'neigung', stufe: 3, familie: 'waswaere', title: 'Kegel oder Neigung?', src: 'NA S. 219 (Kegel C) und S. 221 (Neigung S)',
    gen: () => ({ x: pick([5, 10, 20, 50]), L: pick([40, 60, 80, 100]) }),
    draw: (p) => neigungBild({ H: '⌀D : 2', h: '⌀d : 2', L: `L = ${p.L}`, beta: true }),
    text: (p) => `Ein Drehteil hat einen Kegel 1 : ${p.x} (Kegelverhältnis C = (D − d) : L). Das Bild zeigt die obere Hälfte. Welche Neigung S hat eine Mantellinie (eine Seite)?`,
    asks: (p) => [{ k: 'x in S = 1 : x', unit: '', v: 2 * p.x, exakt: true }, { k: `b) D − d bei L = ${p.L} mm`, unit: 'mm', v: p.L / p.x, d: 2 }],
    fehler: (p) => [{ ask: 0, v: p.x, msg: 'Beim Kegel ändert sich der Durchmesser, also beide Seiten. Eine Seite allein hat die halbe Steigung: 1 : 2x.' }],
    tipps: () => ['Kegel: C = (D − d) : L, beide Seiten zusammen.', 'Eine Mantellinie steigt nur um (D − d) : 2.', 'S = (D − d) : 2 : L = C : 2'],
    loesung: (p) => [eq(`S = C : 2 = 1 : ${2 * p.x}`), eq(`D − d = L : ${p.x} = ${p.L} : ${p.x} = ${l(mm(+(p.L / p.x).toFixed(2)))}`), 'Kegel siehe auch Maschinentechnik › Kegel. Kegel und Neigung haben verschiedene Symbole.'],
  }),

  // ================================================================ Bezeichnung lesen und eintragen
  task({
    id: 'we40', karte: 'kombi', stufe: 2, familie: 'bild', title: 'Werkstückelemente an der Welle', src: 'NA S. 222–232, NA 2022 S. 69, TB S. 89–93',
    gen: () => {
      const n = mische(4).map((x) => x + 1);
      return { nr: { zb: n[0], fs: n[1], rd: n[2], ka: n[3] }, a: pick(['zb', 'fs', 'rd', 'ka'] as const), b: pick(['zb', 'fs', 'rd', 'ka'] as const), o: o() };
    },
    draw: (p) => welleElemente(p.nr),
    text: () => 'Die Welle zeigt vier Werkstückelemente. Die Angaben sind noch leer, nur die Zeichen sind eingetragen.',
    asks: (p) => {
      const N = { zb: 'Zentrierbohrung', fs: 'Freistich', rd: 'Rändel', ka: 'Werkstückkante' } as const;
      const W = { zb: 'Winkel an der Stirnfläche auf der Mittellinie = Zentrierbohrung.', fs: 'Zusätzliche Volllinie neben dem Absatz, Pfeil darauf = Freistich (vereinfacht).', rd: 'Gekreuzte Linien auf dem Bund = Rändel.', ka: 'Grundsymbol mit Schenkeln = Kantenangabe.' } as const;
      const k = ['zb', 'fs', 'rd', 'ka'] as const;
      const b = p.b === p.a ? k[(k.indexOf(p.a) + 2) % 4] : p.b;
      return [p.a, b].map((x, i) => wahl(`${'ab'[i]}) Nr. ${p.nr[x]}`, p.o[i], N[x], k.filter((y) => y !== x).map((y) => [N[y], W[y]] as [string, string])));
    },
    tipps: () => ['Winkel auf der Mittellinie an der Stirnfläche: Zentrierbohrung.', 'Zusätzliche Volllinie neben dem Absatz, Hinweislinie mit Pfeil darauf: Freistich.', 'Gekreuzte Linien: Rändel. Grundsymbol mit zwei Schenkeln: Werkstückkante.'],
    loesung: (p) => [`Nr. ${p.nr.zb}: Zentrierbohrung (muss verbleiben). Nr. ${p.nr.fs}: Freistich. Nr. ${p.nr.rd}: Rändel Typ B. Nr. ${p.nr.ka}: Werkstückkante.`],
  }),

  task({
    id: 'we41', karte: 'kombi', stufe: 1, familie: 'umgekehrt', title: 'Zentrierbohrung richtig eintragen', src: 'NA Tab. 224/2, TB S. 92',
    gen: () => ({ a: pick(['muss', 'darf', 'darfNicht'] as ZbArt[]), o: o() }),
    draw: () => zbAngabeBild('darf', 'ISO 6411-B2,5/5,3'),
    text: (p) => ({ muss: 'Die Welle wird später bei Reparaturen wieder zwischen Spitzen geschliffen. Die Zentrierbohrung muss bleiben.', darf: 'Die Zentrierbohrung stört später nicht. Sie darf bleiben, muss aber nicht.', darfNicht: 'An der Stirnfläche sitzt später eine Dichtfläche. Die Zentrierbohrung darf nicht bleiben.' }[p.a as ZbArt]) + ' Welches Zeichen trägst du ein? (Das Bild zeigt nur ein Beispiel.)',
    asks: (p) => {
      const Z: Record<ZbArt, string> = { muss: 'Winkel mit Spitze an der Stirnfläche', darf: 'nur Hinweislinie mit Pfeil und Text', darfNicht: 'Winkel mit Querstrich vor der Fläche' };
      const all: ZbArt[] = ['muss', 'darf', 'darfNicht'];
      return [wahl('Zeichen', p.o[0], Z[p.a], [...all.filter((x) => x !== p.a).map((x) => [Z[x], `Das heisst «${({ muss: 'muss', darf: 'darf', darfNicht: 'darf nicht' } as const)[x]} verbleiben».`] as [string, string]), ['Kreis um die Bezeichnung zeichnen', 'Einen Kreis gibt es bei der Zentrierbohrung nicht.']])];
    },
    tipps: () => ['Drei Fälle: muss, darf, darf nicht verbleiben.', 'Muss: Winkel «<». Darf: nur Hinweislinie. Darf nicht: Winkel mit Querstrich.', 'NA Tab. 224/2 und TB S. 92 zeigen dieselben Zeichen.'],
    loesung: (p) => [`${({ muss: 'Muss verbleiben: Winkel mit Spitze an der Stirnfläche.', darf: 'Darf verbleiben: nur Hinweislinie mit Bezeichnung.', darfNicht: 'Darf nicht verbleiben: Winkel mit Querstrich.' } as Record<ZbArt, string>)[p.a]}`],
  }),

  task({
    id: 'we42', karte: 'kombi', stufe: 3, familie: 'kette', title: 'Rändelmutter: Rohteil vorbereiten', src: 'NA S. 223, TB S. 89', knobel: true,
    gen: () => ({ d1: pick([20, 25, 30, 35]), p: pick([0.8, 1]), x: FS_TAB[1] }),
    draw: (p) => raendelBild('B', { bez: `ISO 13444-B p${fz(p.p)}`, d1: `⌀${p.d1}`, b: '12' }),
    text: (p) => `Eine Rändelmutter hat einen Griff ⌀${p.d1} mm mit Rändel ISO 13444-B p${fz(p.p)}, 12 mm breit. Sie wird von der Stange abgestochen (Butzen erlaubt).<br>ges.: a) Ausgangs-Ø vor dem Rändeln, b) Fase c am Rändel, c) grösster Butzen-Ø d₂ max.`,
    asks: (p) => [
      { k: 'a) d', unit: 'mm', v: raendelD('B', p.d1, p.p), d: 3, tol: 0.0002 },
      { k: 'b) c', unit: 'mm', v: p.p, exakt: true },
      { k: 'c) d₂ max', unit: 'mm', v: butzenZu(p.d1).d2, exakt: true },
    ],
    fehler: (p) => [{ ask: 0, v: raendelD('A', p.d1, p.p), msg: 'Typ B (gekreuzt) rechnet mit 0,67 · p, nicht 0,5 · p.' }],
    tipps: () => ['Rändel Typ B: d = d₁ − 0,67 · p.', 'Breite 12 mm ≥ 6 mm → Fase c = p.', 'Butzen: TB S. 89, Spalte nach dem Grösstdurchmesser.'],
    loesung: (p) => [eq(`d = ${p.d1} − 0,67 · ${fz(p.p)} = ${l(mm(+raendelD('B', p.d1, p.p).toFixed(3)))}`), `b = 12 mm ≥ 6 mm → c = p = ${mm(p.p)}.`, `Grösstdurchmesser ${p.d1} mm → Butzen bis ⌀${mm(butzenZu(p.d1).d2)}, l max ${mm(butzenZu(p.d1).l)}.`],
  }),
];

// ---------------------------------------------------------------- Hilfen
function sz(x: number): string { return (x > 0 ? '+' : '−') + fz(Math.abs(x)); }
function grenze(ob: number, un: number): string {
  if (ob > 0 && un >= 0) return `Grat zwischen ${fz(un)} und ${fz(ob)} mm zugelassen`;
  if (ob <= 0 && un < 0) return `Abtragung zwischen ${fz(-ob)} und ${fz(-un)} mm gefordert`;
  if (ob > 0 && un < 0) return `Grat bis ${fz(ob)} mm oder Abtragung bis ${fz(-un)} mm`;
  return `Abtragung bis ${fz(-ob)} mm oder Grat bis ${fz(un)} mm`;
}
const MUSTER82: Record<string, 'A' | 'R' | 'L' | 'B' | 'K'> = { RAA: 'A', RBR: 'R', RBL: 'L', RGE: 'B', RGV: 'B', RKE: 'K', RKV: 'K' };
function dIn(b: [number, number]) { return fz(Math.round((b[0] + b[1]) / 2)); }

interface Fall { k: Kante; wunsch: string; z: Zeichen; feld: string; warum: string }
const FAELLE: Fall[] = [
  { k: 'aussen', wunsch: 'ohne Grat, Abtragung bis W', z: '−', feld: 'a₁', warum: 'Abtragung = Minus. Richtung beliebig = Feld a₁ (TB S. 89).' },
  { k: 'aussen', wunsch: 'Grat bis W erlaubt, Richtung egal', z: '+', feld: 'a₁', warum: 'Grat = Plus. Richtung beliebig = Feld a₁.' },
  { k: 'aussen', wunsch: 'Grat bis W erlaubt, nur senkrecht', z: '+', feld: 'a₃', warum: 'Grat = Plus. Richtung senkrecht = Verlängerung des senkrechten Schenkels (a₃).' },
  { k: 'aussen', wunsch: 'Grat bis W erlaubt, nur waagrecht', z: '+', feld: 'a₂', warum: 'Grat = Plus. Richtung waagrecht = Verlängerung des waagrechten Schenkels (a₂).' },
  { k: 'innen', wunsch: 'Übergang bis W erlaubt, keine Abtragung', z: '+', feld: 'a₁', warum: 'Übergang = Plus. Richtung beliebig = Feld a₁.' },
  { k: 'innen', wunsch: 'Abtragung bis W, nur waagrecht', z: '−', feld: 'a₂', warum: 'Abtragung = Minus. Bei Innenkanten darf die Abtragrichtung festgelegt werden: waagrecht = a₂.' },
  { k: 'aussen', wunsch: 'Grat oder Abtragung bis W, beides ok', z: '±', feld: 'a₁', warum: '± = Grat oder Abtragung. Nur mit Massangabe zulässig.' },
];

function urteil(x: { k: Kante; art: string; w: number }, A: number, I: number): string {
  const erlaubt = x.k === 'aussen' ? 'Abtragung' : 'Übergang', max = x.k === 'aussen' ? A : I;
  if (x.art !== erlaubt) return 'falsche Art';
  return x.w <= max + 1e-9 ? 'in Ordnung' : 'zu gross';
}
function warum(x: { k: Kante; art: string; w: number }, A: number, I: number): string {
  return x.k === 'aussen'
    ? `Aussen gilt −${fz(A)}: Abtragung bis ${fz(A)} mm gefordert, Grat nicht zugelassen.`
    : `Innen gilt +${fz(I)}: Übergang bis ${fz(I)} mm zugelassen, Abtragung nicht zugelassen.`;
}

const NORMEN: Record<string, string> = { '18388': 'ISO 18388 (Freistich)', '76': 'DIN 76 (Gewindefreistich)', '6411': 'ISO 6411 (Zentrierbohrung)' };
const SITU = [
  { n: '18388', t: 'Ein Lagersitz wird geschliffen und soll bis an den Bund reichen.' },
  { n: '18388', t: 'An einer Welle wird die Zylinder- und die Planfläche am Absatz geschliffen.' },
  { n: '76', t: 'Ein Aussengewinde M16 soll bis an den Bund ausgeschnitten werden.' },
  { n: '76', t: 'In einer Sackbohrung wird ein Innengewinde bis zum Grund geschnitten.' },
];
