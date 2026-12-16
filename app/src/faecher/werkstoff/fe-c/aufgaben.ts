// Aufgaben zum Kapitel «Eisen-Kohlenstoff-Diagramm und Gefüge» (Buchpaket P38, 11.12.2026)
// nach FK S. 340–344 und 371–373 (Wiederholungsfragen), TB S. 164–166, altem Fe-C-Trainer und eigene Aufgaben.
import { task, type Fehler, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { buch, pos, wahl } from '../daten';
import * as B from './bilder';
import {
  C_E, C_S, FELD, GEFUEGE, GITTER, HAERTE_UEBER, METALL_GITTER, PUNKT, SCHMIEDE, T_PSK, cAufGS, eutektoid, feld, gefuegeRaum, gs, gse, gsk, haertetemp,
  liquidus, nachbarn, se, sicher, solidus, werkstoff, type Feld, type Gefuege, type Gitter, type PunktName,
} from './diagramm';

const FK = 'nach FK Wiederholung';
const r5 = (x: number) => Math.round(x / 5) * 5;
const r10 = (x: number) => Math.round(x / 10) * 10;
/** Fehlwerte, die zu nah am richtigen Wert liegen, weglassen */
const weit = (fe: Fehler[], v: (i: number) => number, abst: number) => fe.filter((x) => Math.abs(x.v - v(x.ask)) > abst);
const prozent = (c: number) => `${fmt(c, 2)} % C`;
const zwischen = (a: number, b: number, st: number) => { const n = Math.round((b - a) / st); return +(a + st * Math.floor(Math.random() * (n + 1))).toFixed(4); };

/** Wo liegt ein Feld? Für die Erklärung falscher Antworten. */
const ORT: Record<Feld, string> = {
  S: 'Ganz flüssig ist der Werkstoff erst über der Liquiduslinie A–C–D.',
  SA: 'Schmelze und Austenitkristalle gibt es nur zwischen A–C und A–E, also über rund 1150 °C.',
  SZ: 'Schmelze und Zementit gibt es nur rechts von C (über 4,3 % C) über rund 1150 °C.',
  A: 'Nur Austenit liegt über G–S (unter 0,8 % C) bzw. über S–E (über 0,8 % C).',
  AF: 'Austenit + Ferrit liegt zwischen P–S (723 °C) und G–S, nur unter 0,8 % C.',
  F: 'Reiner Ferrit liegt nur ganz links (fast 0 % C), links von G–P.',
  AZ: 'Austenit + Korngrenzenzementit liegt zwischen S–K (723 °C) und S–E, nur über 0,8 % C.',
  AZL: 'Mit Ledeburit ist es Gusseisen (über 2,06 % C).',
  LZo: 'Ledeburit + Zementit gibt es nur im Gusseisen über 4,3 % C.',
  FP: 'Ferrit + Perlit gibt es nur unter 723 °C und unter 0,8 % C.',
  P: 'Reiner Perlit gibt es nur bei genau 0,8 % C unter 723 °C.',
  PZ: 'Perlit + Korngrenzenzementit gibt es nur unter 723 °C und über 0,8 % C.',
  PZL: 'Perlit + Korngrenzenzementit + Ledeburit gibt es nur im Gusseisen (über 2,06 % C) unter 723 °C.',
  LZu: 'Ledeburit + Zementit gibt es nur im Gusseisen über 4,3 % C.',
  L: 'Reinen Ledeburit gibt es nur bei genau 4,3 % C.',
};

/** Auswahl «welches Gefüge?» mit nahen Nachbarfeldern als Falschantworten. */
function feldWahl(k: string, c: number, t: number, p: number, n = 4) {
  const f = feld(c, t);
  const nb = nachbarn(c, t).filter((g) => FELD[g].name !== FELD[f].name).slice(0, n - 1);
  return wahl(k, [FELD[f].name, ...nb.map((g) => FELD[g].name)], ['', ...nb.map((g) => ORT[g])], p);
}

/** Zufallspunkt in der Stahlecke, sicher in einem Feld */
function punktStahl(): { c: number; t: number } {
  for (;;) {
    const c = zwischen(0.1, 1.9, 0.05), t = zwischen(550, 1150, 10);
    if (Math.abs(c - C_S) > 0.01 && sicher(c, t, 0.06, 20)) return { c, t };
  }
}
/** Zufallspunkt im ganzen Diagramm (auch Gusseisen und Schmelze) */
function punktGanz(): { c: number; t: number } {
  for (;;) {
    const c = zwischen(0.1, 6.4, 0.1), t = zwischen(550, 1580, 10);
    if ([C_S, 4.3].every((x) => Math.abs(c - x) > 0.05) && sicher(c, t, 0.15, 30)) return { c, t };
  }
}
/** Gefügefelder entlang eines senkrechten Wegs (Reihenfolge) */
function wegFelder(c: number, von: number, bis: number): Feld[] {
  const out: Feld[] = [];
  const n = 400;
  for (let i = 0; i <= n; i++) {
    const t = von + ((bis - von) * i) / n, f = feld(c, t);
    if (out[out.length - 1] !== f) out.push(f);
  }
  return out;
}

const C_STAHL: [string, number][] = [['C15', 0.15], ['C22', 0.22], ['C35', 0.35], ['C45', 0.45], ['C60', 0.6], ['C70U', 0.7], ['C80U', 0.8], ['C90U', 0.9], ['C105U', 1.05], ['C125U', 1.25]];

/** Einfluss des C-Gehalts auf unlegierten Stahl (TB S. 166), eigene Worte. */
const C_EINFLUSS: Record<B.Eigenschaft, { n: string; w: string; mehr: string; f: string }> = {
  hbw: { n: 'Härte (HBW)', w: 'Die Härte steigt über den ganzen Bereich.', mehr: 'Mehr Kohlenstoff gibt mehr harten Zementit im Gefüge.', f: 'Die Härte würde immer weiter steigen.' },
  rm: { n: 'Zugfestigkeit R_m', w: 'Die Zugfestigkeit steigt bis rund 0,8 % C und bleibt dann etwa gleich.', mehr: 'Bis 0,8 % C wächst der Perlitanteil. Darüber macht der Korngrenzenzementit den Stahl spröde.', f: 'Die Zugfestigkeit würde bis rund 0,8 % C steigen und dann flach bleiben.' },
  a: { n: 'Bruchdehnung A', w: 'Die Bruchdehnung sinkt, ihre Kurve liegt schon am Anfang tiefer als die der Einschnürung.', mehr: 'Weniger Ferrit heisst weniger Verformung vor dem Bruch.', f: 'Die Bruchdehnung sinkt flacher und beginnt etwa in halber Höhe.' },
  z: { n: 'Brucheinschnürung Z', w: 'Die Brucheinschnürung beginnt ganz oben und fällt steil.', mehr: 'Weiche Stähle schnüren stark ein, harte brechen fast ohne Einschnürung.', f: 'Die Einschnürung beginnt ganz oben und fällt über den ganzen Bereich.' },
  s: { n: 'Schweissbarkeit', w: 'Die Schweissbarkeit fällt sehr steil, bei rund 0,3 % C ist sie fast null.', mehr: 'Mit mehr Kohlenstoff härtet der Stahl neben der Naht auf und kann reissen.', f: 'Die Schweissbarkeit würde schon bei rund 0,3 % C fast auf null sein.' },
};

export const AUFGABEN: Task[] = [
  // ============================================================ Kristallgitter und Gefügeentstehung
  task({
    id: 'fc1', karte: 'gitter', stufe: 1, familie: 'bild', src: 'nach FK S. 341, TB S. 164',
    title: 'Bild deuten: Welches Kristallgitter?',
    gen: () => ({ g: pick(['krz', 'kfz', 'hex'] as Gitter[]), p: pos() }),
    draw: (p) => B.gitterBild(p.g),
    text: () => 'Das Bild zeigt eine Elementarzelle. Die orangen Atome liegen innen bzw. in den Flächen. Welches Kristallgitter ist es?',
    asks: (p) => {
      const rest = (['krz', 'kfz', 'hex'] as Gitter[]).filter((g) => g !== p.g);
      const w: Record<Gitter, string> = {
        krz: 'krz hat ein Atom in jeder Ecke und eines in der Würfelmitte.',
        kfz: 'kfz hat ein Atom in jeder Ecke und eines in der Mitte jeder Seitenfläche.',
        hex: 'hex ist ein sechseckiges Prisma, kein Würfel.',
      };
      return [wahl('Gitter', [GITTER[p.g].name, ...rest.map((g) => GITTER[g].name)], ['', ...rest.map((g) => w[g])], p.p)];
    },
    tipps: () => ['Ist die Zelle ein Würfel oder ein Sechseck-Prisma?', 'Würfel: Wo sitzen die Atome ausser in den Ecken?', 'Mitte des Würfels: raumzentriert. Mitte der Flächen: flächenzentriert.'],
    loesung: (p) => [`${p.g} = ${GITTER[p.g].name}.`, p.g === 'krz' ? '8 Eckatome und 1 Atom in der Würfelmitte. Beispiel: Ferrit (Eisen unter 911 °C), Chrom, Wolfram.' : p.g === 'kfz' ? '8 Eckatome und 6 Atome in den Flächenmitten. Beispiel: Austenit (Eisen über 911 °C), Aluminium, Kupfer.' : 'Sechseckiges Prisma mit je einem Atom in der Mitte der Grundflächen und drei Atomen innen. Beispiel: Magnesium, Zink, Titan.'],
  }),

  task({
    id: 'fc2', karte: 'gitter', stufe: 1, familie: 'begruenden', src: 'nach FK S. 341, TB S. 164',
    title: 'Welches Metall hat welches Gitter?',
    gen: () => ({ m: pick(METALL_GITTER), p: pos() }),
    text: (p) => `Welches Kristallgitter hat ${p.m[0]} bei Raumtemperatur?`,
    asks: (p) => {
      const g = p.m[1], rest = (['krz', 'kfz', 'hex'] as Gitter[]).filter((x) => x !== g);
      return [wahl('Gitter', [GITTER[g].name, ...rest.map((x) => GITTER[x].name)], ['', ...rest.map((x) => `${GITTER[x].name}: z. B. ${GITTER[x].beispiele.slice(1, 3).join(', ')}.`)], p.p)];
    },
    tipps: () => ['Drei Gitter: krz, kfz, hex.', 'Gut verformbare Metalle wie Aluminium und Kupfer sind kfz.', 'krz: Cr, W, V, Mo, Ferrit · kfz: Al, Cu, Ni, Au, Ag, Austenit · hex: Mg, Zn, Ti.'],
    loesung: (p) => [`${p.m[0]}: ${GITTER[p.m[1]].name} (${p.m[1]}).`, `Weitere Beispiele: ${GITTER[p.m[1]].beispiele.join(', ')}.`],
  }),

  task({
    id: 'fc3', karte: 'gitter', stufe: 2, familie: 'waswaere', src: 'nach FK S. 341, 373',
    title: 'Reines Eisen bei verschiedenen Temperaturen',
    gen: () => ({ t: pick([20, 400, 700, 850, 1000, 1200, 1350]), p: pos() }),
    draw: () => B.stahlecke({ felder: false }),
    text: (p) => `Reines Eisen (0 % C) hat ${p.t} °C. Welches Kristallgitter hat es?`,
    asks: (p) => {
      const krz = p.t < 911;
      return [wahl('Gitter', [krz ? 'krz (Ferrit)' : 'kfz (Austenit)', krz ? 'kfz (Austenit)' : 'krz (Ferrit)', 'hex (wie Zink)'],
        ['', krz ? 'Austenit (kfz) gibt es bei reinem Eisen erst über 911 °C (Punkt G).' : 'Unter 911 °C wäre es Ferrit (krz). Hier ist es heisser.', 'Eisen ist nie hexagonal.'], p.p)];
    },
    tipps: () => ['Schau auf die linke Achse: Punkt G.', 'G liegt bei 911 °C.', 'Unter 911 °C: krz (Ferrit). Über 911 °C: kfz (Austenit).'],
    loesung: (p) => [p.t < 911 ? `${p.t} °C liegt unter 911 °C (Punkt G): Ferrit, krz.` : `${p.t} °C liegt über 911 °C (Punkt G): Austenit, kfz.`, 'Bei 911 °C klappt das Gitter von krz in kfz um.'],
  }),

  task({
    id: 'fc4', karte: 'gitter', stufe: 1, familie: 'bild', src: 'nach FK S. 342–343, TB S. 164',
    title: 'Abkühlungskurve: der Haltepunkt',
    gen: () => ({ p: pos() }),
    draw: () => B.abkuehlkurve(),
    text: () => 'Reines Eisen kühlt aus der Schmelze ab. Warum bleibt die Temperatur bei 1536 °C eine Zeit lang gleich?',
    asks: (p) => [wahl('Grund', [
      'Beim Bilden der Kristalle wird Wärme frei. Sie gleicht den Wärmeentzug aus.',
      'Beim Bilden der Kristalle wird Wärme gebraucht. Darum kühlt es nicht weiter ab.',
      'Der Ofen heizt bei 1536 °C kurz nach. Danach kühlt das Eisen weiter ab.',
      'Das Gitter klappt bei 1536 °C von krz in kfz um. Das kostet etwas Zeit.',
    ], ['', 'Umgekehrt: Kristallisationswärme wird frei, nicht gebraucht.', 'Mit dem Ofen hat der Haltepunkt nichts zu tun.', 'Das Umklappen krz ↔ kfz geschieht bei 911 °C, nicht beim Erstarren.'], p.p)],
    tipps: () => ['Was passiert bei 1536 °C mit der Schmelze?', 'Die Atome lagern sich zu Kristallen zusammen.', 'Dabei wird Kristallisationswärme frei: Haltepunkt.'],
    loesung: () => ['Bei der Erstarrungstemperatur bilden sich Kristalle.', 'Dabei wird Kristallisationswärme frei. Die Temperatur bleibt gleich, bis alles fest ist (Haltepunkt, waagrechte Kurve).'],
  }),

  task({
    id: 'fc5', karte: 'gitter', stufe: 2, familie: 'bild', src: 'nach FK S. 342–343',
    title: 'Abkühlungskurve: Was geschieht bei Nummer …?',
    gen: () => ({ n: pick([1, 2, 3, 4]), p: pos() }),
    draw: () => B.abkuehlkurve(),
    text: (p) => `Was geschieht bei der Nummer ${p.n}?`,
    asks: (p) => {
      const V = ['Die Atome bewegen sich frei in der Schmelze.', 'An Keimen beginnt die Kristallbildung.', 'Kristalle wachsen, bis sie aneinanderstossen.', 'Alles ist fest, das Gefüge ist fertig.'];
      const o = [V[p.n - 1], ...V.filter((_, i) => i !== p.n - 1)];
      return [wahl('Vorgang', o, ['', ...o.slice(1).map((x) => `Das ist Nummer ${V.indexOf(x) + 1}.`)], p.p)];
    },
    tipps: () => ['Die Nummern folgen der Zeit: von heiss nach kalt.', '1 = noch flüssig. 4 = fertig erstarrt.', '1 Schmelze · 2 Keime · 3 Kristalle wachsen (Körner, Korngrenzen) · 4 ganz erstarrt.'],
    loesung: () => ['① Schmelze: Atome bewegen sich frei.', '② Bei 1536 °C bilden sich Kristallisationskeime.', '③ Kristalle wachsen, stossen aneinander: Körner und Korngrenzen.', '④ Alles fest, die Temperatur fällt wieder.'],
  }),

  task({
    id: 'fc6', karte: 'gitter', stufe: 1, familie: 'bild', src: 'nach FK S. 342, Wiederholung 4',
    title: 'Bild deuten: Baufehler im Kristall',
    gen: () => ({ a: pick(['luecke', 'versetzung', 'fremd'] as B.Fehlerart[]), p: pos() }),
    draw: (p) => B.baufehler(p.a),
    text: () => 'Welcher Baufehler ist im Kristallgitter zu sehen?',
    asks: (p) => {
      const N: Record<B.Fehlerart, string> = { luecke: 'Lücke', versetzung: 'Versetzung', fremd: 'Fremdatom' };
      const W: Record<B.Fehlerart, string> = { luecke: 'Eine Lücke ist ein leerer Gitterplatz.', versetzung: 'Bei einer Versetzung ist eine ganze Atomlage eingeschoben.', fremd: 'Ein Fremdatom ist ein Atom eines anderen Elements.' };
      const rest = (Object.keys(N) as B.Fehlerart[]).filter((x) => x !== p.a);
      return [wahl('Baufehler', [N[p.a], ...rest.map((x) => N[x]), 'Korngrenze'], ['', ...rest.map((x) => W[x]), 'Eine Korngrenze trennt zwei Körner. Hier ist nur ein Korn.'], p.p)];
    },
    tipps: () => ['Fehlt ein Atom, ist eine Reihe zu viel, oder ist ein Atom anders?', 'Ein anders gefärbtes, grösseres Atom gehört zu einem anderen Element.', 'Lücke = leerer Platz · Versetzung = eingeschobene Lage · Fremdatom = anderes Element.'],
    loesung: (p) => [p.a === 'luecke' ? 'Lücke: Ein Gitterplatz ist nicht besetzt.' : p.a === 'versetzung' ? 'Versetzung: Eine halbe Atomlage ist eingeschoben.' : 'Fremdatom: Ein Atom eines anderen Elements sitzt im Gitter.', 'Baufehler verzerren das Gitter und erhöhen die Festigkeit.'],
  }),

  task({
    id: 'fc7', karte: 'gitter', stufe: 2, familie: 'waswaere', src: 'nach FK S. 342',
    title: 'Was wäre wenn: mehr Baufehler',
    gen: () => ({ f: pick(['Legieren (Fremdatome einbauen)', 'Kaltverformen (Kaltwalzen, Biegen)']), p: pos() }),
    text: (p) => `Durch ${p.f} entstehen mehr Baufehler im Kristallgitter. Was geschieht mit der Festigkeit?`,
    asks: (p) => [wahl('Festigkeit', ['Sie steigt, weil das Gitter verzerrt wird.', 'Sie sinkt, weil das Gitter geschwächt wird.', 'Sie bleibt gleich, nur die Farbe ändert sich.'],
      ['', 'Baufehler behindern das Abgleiten der Atomlagen. Das macht fester, nicht schwächer.', 'Die Festigkeit ändert sich, und zwar nach oben.'], p.p)],
    tipps: () => ['Plastische Verformung = Atomlagen gleiten ab.', 'Verzerrungen behindern das Gleiten.', 'Baufehler → Gitter verzerrt → höhere Festigkeit.'],
    loesung: () => ['Baufehler verzerren das Kristallgitter.', 'Die Atomlagen gleiten schwerer ab: Die Festigkeit steigt.', 'Beispiele: Legieren (Fremdatome), Kaltverfestigung (Lücken, Versetzungen).'],
  }),

  task({
    id: 'fc8', karte: 'gitter', stufe: 2, familie: 'bild', src: 'nach TB S. 164, FK S. 344',
    title: 'Bild deuten: Mischkristall oder Kristallgemisch?',
    gen: () => ({ a: pick(['austausch', 'einlagerung', 'gemisch'] as B.Legierung[]), p: pos() }),
    draw: (p) => B.legierung(p.a),
    text: () => 'Das Bild zeigt eine Legierung auf Atomebene. Welche Art ist es?',
    asks: (p) => {
      const N: Record<string, string> = { austausch: 'Austauschmischkristall', einlagerung: 'Einlagerungsmischkristall', gemisch: 'Kristallgemisch', rein: 'reines Metall' };
      const W: Record<string, string> = {
        austausch: 'Beim Austauschmischkristall ersetzen gleich grosse Fremdatome Gitterplätze.',
        einlagerung: 'Beim Einlagerungsmischkristall sitzen kleine Atome in den Lücken.',
        gemisch: 'Beim Kristallgemisch liegen getrennte Körner der beiden Metalle nebeneinander.',
        rein: 'Ein reines Metall hat nur eine Atomsorte.',
      };
      const rest = ['austausch', 'einlagerung', 'gemisch', 'rein'].filter((x) => x !== p.a);
      return [wahl('Art', [N[p.a], ...rest.map((x) => N[x])], ['', ...rest.map((x) => W[x])], p.p)];
    },
    tipps: () => ['Sitzen die fremden Atome auf Gitterplätzen, in Lücken oder in eigenen Körnern?', 'Kleine Atome in den Lücken: Einlagerung (z. B. Kohlenstoff im Eisen).', 'Austausch = auf Gitterplätzen · Einlagerung = in Lücken · Gemisch = getrennte Körner.'],
    loesung: (p) => [p.a === 'austausch' ? 'Austauschmischkristall: gleich grosse Atome tauschen Gitterplätze (z. B. Cu-Ni).' : p.a === 'einlagerung' ? 'Einlagerungsmischkristall: kleine Atome in den Gitterlücken (z. B. Fe-C, Ti-C).' : 'Kristallgemisch: Die Metalle lösen sich im festen Zustand nicht, getrennte Körner (z. B. Pb-Sn).'],
  }),

  task({
    id: 'fc9', karte: 'gitter', stufe: 1, familie: 'begruenden', src: 'nach FK S. 344, TB S. 164',
    title: 'Feines oder grobes Korn?',
    gen: () => ({ p: pos() }),
    draw: () => B.schliff('ferrit'),
    text: () => 'Zwei Proben aus gleichem Stahl: eine feinkörnig, eine grobkörnig. Welche Aussage stimmt?',
    asks: (p) => [wahl('Aussage', [
      'Feinkörnig hat höhere Festigkeit und bessere Dehnbarkeit.',
      'Grobkörnig hat höhere Festigkeit und bessere Dehnbarkeit.',
      'Feinkörnig hat höhere Festigkeit, aber schlechtere Dehnbarkeit.',
      'Die Korngrösse hat keinen Einfluss auf die Eigenschaften.',
    ], ['', 'Umgekehrt: Grobes Korn ist schlechter.', 'Feines Korn verbessert beide: Festigkeit und Dehnbarkeit.', 'Die Korngrösse beeinflusst Festigkeit und Dehnbarkeit stark.'], p.p)],
    tipps: () => ['Darum macht man Normalglühen: Rückfeinen.', 'Ziel ist immer feines Korn.', 'Feines Korn: höhere Festigkeit und bessere Dehnbarkeit.'],
    loesung: () => ['Feinkörnig: höhere Festigkeit und bessere Dehnbarkeit.', 'Feines Korn erreicht man durch Normalglühen, Warmwalzen oder Legieren (z. B. Mangan bei Feinkornbaustählen).'],
  }),

  task({
    id: 'fc10', karte: 'gitter', stufe: 2, familie: 'fehler', src: 'nach FK S. 343, Wiederholung 7',
    title: 'Fehler finden: Schliffbild herstellen',
    gen: () => ({ f: pick([0, 1, 2]), p: pos() }),
    text: (p) => {
      const S = [['Probe abtrennen', 'in Giessharz einbetten', 'plan schleifen', 'polieren', 'ätzen', 'im Metallmikroskop betrachten']];
      const z = [...S[0]];
      if (p.f === 0) [z[3], z[4]] = [z[4], z[3]];
      if (p.f === 1) z[4] = 'mit Öl einreiben';
      if (p.f === 2) z[5] = 'mit der Lupe (10-fach) betrachten';
      return `Mia beschreibt, wie man ein Schliffbild macht:<br>${z.map((x, i) => `${i + 1}. ${x}`).join('<br>')}<br>Wo steckt der Fehler?`;
    },
    asks: (p) => [wahl('Fehler', [
      ['Ätzen und Polieren sind vertauscht.', 'Statt Ätzen steht Einreiben mit Öl.', 'Eine Lupe vergrössert viel zu wenig.'][p.f],
      ...['Ätzen und Polieren sind vertauscht.', 'Statt Ätzen steht Einreiben mit Öl.', 'Eine Lupe vergrössert viel zu wenig.'].filter((_, i) => i !== p.f),
      'Einbetten in Giessharz ist unnötig.',
    ], ['', 'Das ist hier nicht der Fehler. Lies die Liste nochmals Schritt für Schritt.', 'Das ist hier nicht der Fehler. Lies die Liste nochmals Schritt für Schritt.', 'Einbetten gehört dazu: So lässt sich die Probe gut schleifen.'], p.p)],
    tipps: () => ['Richtige Reihenfolge: trennen, einbetten, schleifen, polieren, ätzen, Mikroskop.', 'Das Ätzmittel macht die Korngrenzen sichtbar.', 'Körner sind 1 bis 100 µm klein: Es braucht ein Metallmikroskop.'],
    loesung: () => ['Richtig: abtrennen → einbetten → plan schleifen → polieren → ätzen → im Metallmikroskop betrachten.', 'Erst das Ätzen macht Körner und Korngrenzen sichtbar.'],
  }),

  task({
    id: 'fc11', karte: 'gitter', stufe: 2, familie: 'schaetzen', src: 'nach TB S. 164',
    title: 'Welches Gitter lässt sich am besten verformen?',
    gen: () => ({ frage: pick(['am besten', 'am schlechtesten'] as const), p: pos() }),
    text: (p) => `Welches Kristallgitter lässt sich ${p.frage} verformen?`,
    asks: (p) => {
      const g: Gitter = p.frage === 'am besten' ? 'kfz' : 'hex';
      const rest = (['krz', 'kfz', 'hex'] as Gitter[]).filter((x) => x !== g);
      return [wahl('Gitter', [GITTER[g].name, ...rest.map((x) => GITTER[x].name)], ['', ...rest.map((x) => `${GITTER[x].name}: Verformbarkeit ${GITTER[x].verformbar}.`)], p.p)];
    },
    tipps: () => ['Denk an Aluminium und Kupfer: sehr gut verformbar.', 'Magnesium und Zink sind spröde.', 'kfz sehr gut · krz gut · hex schlecht.'],
    loesung: () => ['Verformbarkeit nach TB: kfz sehr gut (Al, Cu, Austenit), krz gut (Ferrit, Cr, W), hex schlecht (Mg, Zn).', 'Darum schmiedet man Stahl im Austenitgebiet (kfz).'],
  }),

  // ============================================================ Gefügearten
  task({
    id: 'fc12', karte: 'gefuege', stufe: 1, familie: 'bild', src: 'nach FK S. 371–372',
    title: 'Gefüge bei Raumtemperatur',
    gen: buch({ c: 0.5, p: 1 }, () => ({ c: pick([0.15, 0.25, 0.35, 0.45, 0.6, 0.8, 0.8, 1.0, 1.2, 1.5, 1.8]), p: pos() })),
    draw: () => B.stahlecke({ ohneNamen: true }),
    text: (p) => `Ein unlegierter Stahl mit ${prozent(p.c)} ist langsam abgekühlt. Welches Gefüge hat er bei Raumtemperatur?`,
    asks: (p) => {
      const r = gefuegeRaum(p.c);
      const g = ['Ferrit + Perlit', 'Perlit', 'Perlit + Korngrenzenzementit', p.c > C_S ? 'Austenit + Korngrenzenzementit' : 'Austenit + Ferrit'];
      const W: Record<string, string> = {
        'Ferrit + Perlit': 'Ferrit + Perlit gilt nur unter 0,8 % C.', Perlit: 'Reiner Perlit nur bei genau 0,8 % C.',
        'Perlit + Korngrenzenzementit': 'Korngrenzenzementit gibt es erst über 0,8 % C.', 'Austenit + Ferrit': 'Austenit gibt es nur über 723 °C.', 'Austenit + Korngrenzenzementit': 'Austenit gibt es nur über 723 °C.',
      };
      const rest = g.filter((x) => x !== r);
      return [wahl('Gefüge', [r, ...rest], ['', ...rest.map((x) => W[x])], p.p)];
    },
    tipps: () => ['Raumtemperatur liegt unter 723 °C.', 'Vergleiche den C-Gehalt mit 0,8 %.', 'unter 0,8 %: Ferrit + Perlit · 0,8 %: Perlit · über 0,8 %: Perlit + Korngrenzenzementit.'],
    loesung: (p) => [`${prozent(p.c)} ist ${eutektoid(p.c)}.`, `Gefüge bei Raumtemperatur: ${gefuegeRaum(p.c)}.`],
  }),

  task({
    id: 'fc13', karte: 'gefuege', stufe: 1, familie: 'begruenden', src: 'nach FK S. 371–372',
    title: 'Untereutektoid oder übereutektoid?',
    gen: () => { const s = pick(C_STAHL); return { k: s[0], c: s[1], p: pos() }; },
    text: (p) => `Der Stahl ${p.k} hat ${prozent(p.c)}. Wie nennt man ihn?`,
    asks: (p) => {
      const o = ['untereutektoid', 'eutektoid', 'übereutektoid'], r = eutektoid(p.c);
      return [wahl('Name', [r, ...o.filter((x) => x !== r)], ['', ...o.filter((x) => x !== r).map((x) => (x === 'eutektoid' ? 'Eutektoid heisst genau 0,8 % C.' : x === 'untereutektoid' ? 'Untereutektoid heisst unter 0,8 % C.' : 'Übereutektoid heisst über 0,8 % C.'))], p.p)];
    },
    tipps: () => ['Kennzahl : 100 = C-Gehalt.', 'Die Grenze ist Punkt S bei 0,8 % C.', 'unter 0,8 %: untereutektoid · 0,8 %: eutektoid · über 0,8 %: übereutektoid.'],
    loesung: (p) => [`${p.k}: ${prozent(p.c)} → ${eutektoid(p.c)}.`, `Gefüge bei Raumtemperatur: ${gefuegeRaum(p.c)}.`],
  }),

  task({
    id: 'fc14', karte: 'gefuege', stufe: 2, familie: 'bild', src: 'nach FK S. 371 Bild 1',
    title: 'Bild deuten: Schliffbild und Kohlenstoffgehalt',
    gen: () => ({ a: pick(['ferritPerlit', 'perlit', 'perlitKz', 'ferrit'] as B.Schliff[]), p: pos() }),
    draw: (p) => B.schliff(p.a, { anteilPerlit: 0.4 }),
    text: () => 'Das Schliffbild zeigt einen langsam abgekühlten Eisenwerkstoff (helle Körner = Ferrit, gestreift = Perlit). Welcher Kohlenstoffgehalt passt?',
    asks: (p) => {
      const N: Record<string, string> = { ferrit: 'fast 0 % C (technisch reines Eisen)', ferritPerlit: 'etwa 0,3 % C (untereutektoid)', perlit: 'genau 0,8 % C (eutektoid)', perlitKz: 'etwa 1,2 % C (übereutektoid)' };
      const W: Record<string, string> = { ferrit: 'Reines Eisen hat nur helle Ferritkörner, ohne Streifen.', ferritPerlit: 'Dann wären helle und gestreifte Körner gemischt.', perlit: 'Dann wären alle Körner gestreift, ohne helle Säume.', perlitKz: 'Dann wären alle Körner gestreift, mit hellem Zementit an den Korngrenzen.' };
      const rest = Object.keys(N).filter((x) => x !== p.a);
      return [wahl('C-Gehalt', [N[p.a], ...rest.map((x) => N[x])], ['', ...rest.map((x) => W[x])], p.p)];
    },
    tipps: () => ['Gibt es helle Körner ohne Streifen? Das ist Ferrit.', 'Sind alle Körner gestreift? Dann ist es Perlit. Helle Säume an den Grenzen = Korngrenzenzementit.', 'Ferrit allein: 0 % · Ferrit + Perlit: unter 0,8 % · nur Perlit: 0,8 % · Perlit + Korngrenzenzementit: über 0,8 %.'],
    loesung: (p) => [{ ferrit: 'Nur helle, rundliche Körner: Ferrit, technisch reines Eisen.', ferritPerlit: 'Helle Ferritkörner und gestreifte Perlitkörner: Ferrit-Perlit-Gefüge, unter 0,8 % C.', perlit: 'Alle Körner mit Streifenzementit: Perlit, genau 0,8 % C.', perlitKz: 'Perlitkörner mit Zementit an den Korngrenzen: über 0,8 % C.' }[p.a as 'ferrit']],
  }),

  task({
    id: 'fc15', karte: 'gefuege', stufe: 1, familie: 'begruenden', src: 'nach TB S. 166',
    title: 'Welches Gefüge hat diese Eigenschaften?',
    gen: () => ({ g: pick(['ferrit', 'austenit', 'zementit', 'perlit', 'martensit'] as Gefuege[]), p: pos() }),
    text: (p) => `Ein Gefüge ist so beschrieben: «${GEFUEGE[p.g].eigenschaft}». Welches ist es?`,
    asks: (p) => {
      const rest = mischen((['ferrit', 'austenit', 'zementit', 'perlit', 'martensit'] as Gefuege[]).filter((x) => x !== p.g)).slice(0, 3);
      return [wahl('Gefüge', [GEFUEGE[p.g].name, ...rest.map((x) => GEFUEGE[x].name)], ['', ...rest.map((x) => `${GEFUEGE[x].name}: ${GEFUEGE[x].eigenschaft}.`)], p.p)];
    },
    tipps: () => ['Weich: Ferrit oder Austenit. Sehr hart: Zementit oder Martensit.', 'Austenit liegt über 723 °C (Schmieden). Martensit entsteht beim Abschrecken.', 'Perlit = Ferrit mit Streifenzementit: fest, kaum umformbar.'],
    loesung: (p) => [`${GEFUEGE[p.g].name} (${GEFUEGE[p.g].gitter}): ${GEFUEGE[p.g].eigenschaft}.`],
  }),

  task({
    id: 'fc16', karte: 'gefuege', stufe: 2, familie: 'waswaere', src: 'nach FK S. 373, TB S. 166',
    title: 'Was wäre wenn: Magnet am glühenden Stahl',
    gen: () => ({ c: pick([0.3, 0.45, 0.6]), p: pos() }),
    draw: (p) => B.stahlecke({ haerte: { c: p.c } }),
    text: (p) => `Ein Schmied prüft einen Stahl mit ${prozent(p.c)} mit einem Magneten. Bei 20 °C haftet der Magnet. Über ${gsk(p.c)} °C (Linie G–S) haftet er nicht mehr. Warum?`,
    asks: (p) => [wahl('Grund', [
      'Über G–S ist alles Austenit. Austenit ist nicht magnetisierbar.',
      'Über G–S ist alles Ferrit. Ferrit ist nicht magnetisierbar.',
      'Über G–S ist der Stahl flüssig. Schmelze ist nicht magnetisierbar.',
      'Über G–S ist alles Zementit. Zementit ist nicht magnetisierbar.',
    ], ['', 'Ferrit ist magnetisierbar, und über G–S gibt es keinen Ferrit mehr.', 'Der Stahl schmilzt erst über rund 1400 °C.', 'Zementit ist magnetisierbar, und über G–S löst sich alles im Austenit.'], p.p)],
    tipps: () => ['Welches Gefüge liegt über G–S?', 'Ferrit (krz) ist magnetisierbar. Austenit (kfz) nicht.', 'Über G–S: nur Austenit → nicht magnetisierbar.'],
    loesung: () => ['Über der Linie G–S ist das ganze Gefüge Austenit (kfz).', 'Austenit ist nicht magnetisierbar, Ferrit schon. Darum fällt der Magnet ab.'],
  }),

  task({
    id: 'fc17', karte: 'gefuege', stufe: 1, familie: 'begruenden', src: 'nach FK S. 371–372',
    title: 'Stahl oder Gusseisen?',
    gen: () => ({ c: pick([0.2, 0.45, 0.9, 1.4, 1.9, 2.6, 3.2, 3.6, 4.3]), p: pos() }),
    draw: () => B.fecGanz({ felder: false }),
    text: (p) => `Ein Eisenwerkstoff hat ${prozent(p.c)}. Ist es nach dem Fe-C-Diagramm Stahl oder Gusseisen, und warum?`,
    asks: (p) => {
      const st = p.c <= C_E;
      return [wahl('Werkstoff', [
        st ? 'Stahl, weil der C-Gehalt unter 2,06 % liegt.' : 'Gusseisen, weil der C-Gehalt über 2,06 % liegt.',
        st ? 'Gusseisen, weil der C-Gehalt über 0,8 % liegt.' : 'Stahl, weil der C-Gehalt unter 4,3 % liegt.',
        st ? 'Stahl, weil der C-Gehalt unter 6,67 % liegt.' : 'Gusseisen, weil der C-Gehalt über 0,8 % liegt.',
      ], ['', st ? 'Die Grenze Stahl / Gusseisen liegt bei 2,06 % (Punkt E), nicht bei 0,8 %.' : 'Bei 4,3 % liegt Punkt C (Ledeburit), nicht die Grenze zum Stahl.', st ? 'Das Ergebnis stimmt, der Grund nicht: Die Grenze ist 2,06 % (Punkt E).' : 'Das Ergebnis stimmt, der Grund nicht: Die Grenze ist 2,06 % (Punkt E).'], p.p)];
    },
    tipps: () => ['Suche Punkt E.', 'E liegt bei 2,06 % C.', 'Bis 2,06 % C: Stahl. Darüber: Gusseisen.'],
    loesung: (p) => [`${prozent(p.c)} ${p.c <= C_E ? '≤' : '>'} 2,06 % → ${werkstoff(p.c)}.`, 'FK S. 371: Stahl hat 0,1 bis rund 2 % C, Gusseisen 2,5 bis 3,7 % C. Im Diagramm liegt die Grenze bei 2,06 % (Punkt E).'],
  }),

  task({
    id: 'fc18', karte: 'gefuege', stufe: 2, familie: 'schaetzen', src: 'nach FK S. 371, TB S. 166',
    title: 'Schätzen: Welcher Stahl ist am härtesten?',
    gen: () => { const s = mischen(C_STAHL).slice(0, 3).sort((a, b) => a[1] - b[1]); return { s, frage: pick(['am härtesten', 'am besten umformbar'] as const), p: pos() }; },
    text: (p) => `Drei unlegierte Stähle, alle langsam abgekühlt: ${p.s.map((x) => x[0]).join(', ')}. Welcher ist ${p.frage}?`,
    asks: (p) => {
      const r = p.frage === 'am härtesten' ? p.s[2] : p.s[0];
      const rest = p.s.filter((x) => x !== r);
      return [wahl('Stahl', [r[0], ...rest.map((x) => x[0])], ['', ...rest.map((x) => `${x[0]} hat ${prozent(x[1])}. Vergleiche die Zementitmenge.`)], p.p)];
    },
    tipps: () => ['Kennzahl : 100 = C-Gehalt.', 'Mehr Kohlenstoff = mehr Zementit im Gefüge.', 'Je mehr Zementit, desto härter, aber spröder und schlechter umformbar.'],
    loesung: (p) => [p.s.map((x) => `${x[0]}: ${prozent(x[1])}`).join(' · '), p.frage === 'am härtesten' ? `Am meisten Zementit: ${p.s[2][0]} ist am härtesten.` : `Am wenigsten Zementit (am meisten Ferrit): ${p.s[0][0]} ist am besten umformbar.`],
  }),

  task({
    id: 'fc19', karte: 'gefuege', stufe: 2, familie: 'begruenden', src: `${FK} S. 373, Nr. 2`,
    title: 'Gefüge von Gusseisen',
    gen: () => ({ p: pos() }),
    draw: () => B.schliff('grauguss'),
    text: () => 'Welche Gefügebestandteile hat Gusseisen mit Lamellengrafit (Grauguss)?',
    asks: (p) => [wahl('Gefüge', [
      'perlitische oder ferritisch-perlitische Grundmasse mit Grafitlamellen',
      'perlitische oder ferritisch-perlitische Grundmasse mit Martensitnadeln',
      'reiner Austenit mit Grafitlamellen an den Korngrenzen',
      'reiner Zementit mit Grafitkugeln an den Korngrenzen',
    ], ['', 'Martensit entsteht nur beim Abschrecken, nicht beim Giessen.', 'Austenit gibt es nur über 723 °C.', 'Grauguss hat Lamellen, keine Kugeln. Kugeln hat Gusseisen mit Kugelgrafit.'], p.p)],
    tipps: () => ['Silicium sorgt dafür, dass sich Kohlenstoff als Grafit ausscheidet.', 'Der Kohlenstoff über 0,8 % wird Grafit, der Rest bildet Perlit.', 'Grundmasse Perlit (oder Ferrit + Perlit) mit Grafitlamellen dazwischen.'],
    loesung: () => ['Durch den hohen Si-Gehalt scheidet sich der Kohlenstoff über 0,8 % als Grafitlamellen aus.', 'Der Rest bildet Perlit: perlitische oder ferritisch-perlitische Grundmasse mit Grafitlamellen.'],
  }),

  task({
    id: 'fc20', karte: 'gefuege', stufe: 2, familie: 'bild', src: 'nach FK S. 343 (Kornformen)',
    title: 'Bild deuten: Kornform',
    gen: () => ({ a: pick(['ferrit', 'austenit', 'martensit', 'perlit'] as B.Schliff[]), p: pos() }),
    draw: (p) => B.schliff(p.a),
    text: () => 'Welches Gefüge zeigt das Schliffbild?',
    asks: (p) => {
      const N: Record<string, string> = { ferrit: 'Ferrit (rundliche Körner)', austenit: 'Austenit (Vieleckkörner)', martensit: 'Martensit (nadelig)', perlit: 'Perlit (lamellar, gestreift)' };
      const W: Record<string, string> = { ferrit: 'Ferrit hat rundliche, helle Körner ohne Streifen.', austenit: 'Austenit hat eckige Vieleckkörner, teils mit geraden Linien.', martensit: 'Martensit hat keine Körner, sondern feine Nadeln.', perlit: 'Perlit hat Streifen in jedem Korn.' };
      const rest = Object.keys(N).filter((x) => x !== p.a);
      return [wahl('Gefüge', [N[p.a], ...rest.map((x) => N[x])], ['', ...rest.map((x) => W[x])], p.p)];
    },
    tipps: () => ['Gibt es Körner oder nur Nadeln?', 'Streifen in den Körnern = Perlit (Streifenzementit).', 'Kornformen: Ferrit globular · Austenit polyedrisch · Martensit nadelig · Perlit lamellar.'],
    loesung: (p) => [{ ferrit: 'Ferrit: rundliche (globulare) Körner.', austenit: 'Austenit: eckige Vieleckkörner (polyedrisch).', martensit: 'Martensit: nadeliges Gefüge, entsteht beim Abschrecken.', perlit: 'Perlit: lamellare Schichten aus Ferrit und Streifenzementit.' }[p.a as 'ferrit']],
  }),

  // ============================================================ Fe-C-Diagramm lesen
  task({
    id: 'fc21', karte: 'diagramm', stufe: 1, familie: 'bild', src: 'nach FK S. 372, TB S. 165',
    title: 'Bild deuten: Was bedeutet dieser Punkt?',
    gen: () => ({ n: pick(['A', 'G', 'S', 'E', 'C', 'K'] as PunktName[]), p: pos() }),
    draw: (p) => B.fecGanz({ frageP: p.n, felder: false }),
    text: () => 'Was bedeutet der Punkt mit dem Fragezeichen?',
    asks: (p) => {
      const alle: PunktName[] = ['A', 'G', 'S', 'E', 'C', 'K'];
      const rest = mischen(alle.filter((x) => x !== p.n)).slice(0, 3);
      return [wahl('Bedeutung', [PUNKT[p.n].bedeutung, ...rest.map((x) => PUNKT[x].bedeutung)], ['', ...rest.map((x) => `Das ist Punkt ${x} (${fmt(PUNKT[x].c, 2)} % C, ${x === 'E' || x === 'C' ? 'rund 1150' : PUNKT[x].t} °C).`)], p.p)];
    },
    tipps: () => ['Lies C-Gehalt und Temperatur des Punkts ab.', 'Links (0 % C): A und G. Auf 723 °C: P, S, K. Auf rund 1150 °C: E, C.', 'A Schmelzpunkt Eisen · G krz ↔ kfz · S Perlitpunkt · E Grenze Stahl/Guss · C Ledeburit · K Zementit.'],
    loesung: (p) => [`Punkt ${p.n} (${fmt(PUNKT[p.n].c, 2)} % C, ${p.n === 'E' || p.n === 'C' ? 'rund 1150' : PUNKT[p.n].t} °C): ${PUNKT[p.n].bedeutung}.`],
  }),

  task({
    id: 'fc22', karte: 'diagramm', stufe: 1, familie: 'umgekehrt', src: 'nach FK S. 372–373',
    title: 'Wo liegt dieser Punkt?',
    gen: () => ({ n: pick(['G', 'P', 'S', 'E', 'C', 'K'] as PunktName[]), p: pos() }),
    text: (p) => `Wo liegt Punkt ${p.n} im Eisen-Kohlenstoff-Diagramm?`,
    asks: (p) => {
      const lage = (n: PunktName) => `${fmt(PUNKT[n].c, 2)} % C und ${n === 'E' || n === 'C' ? 'rund 1150' : PUNKT[n].t} °C`;
      const rest = mischen((['G', 'P', 'S', 'E', 'C', 'K'] as PunktName[]).filter((x) => x !== p.n)).slice(0, 3);
      return [wahl('Lage', [lage(p.n), ...rest.map(lage)], ['', ...rest.map((x) => `Dort liegt Punkt ${x}.`)], p.p)];
    },
    tipps: () => ['Merke drei Temperaturen: 723 °C, 911 °C, rund 1150 °C.', 'Merke die C-Gehalte 0,8 %, 2,06 %, 4,3 %, 6,67 %.', 'G 0 %/911 · P ≈ 0,02 %/723 · S 0,8 %/723 · E 2,06 %/≈1150 · C 4,3 %/≈1150 · K 6,67 %/723.'],
    loesung: (p) => [`Punkt ${p.n}: ${fmt(PUNKT[p.n].c, 2)} % C, ${p.n === 'E' || p.n === 'C' ? 'rund 1150' : PUNKT[p.n].t} °C. ${PUNKT[p.n].bedeutung}.`, 'Die Temperatur von E und C steht im Buch nicht als Zahl. Man liest rund 1150 °C ab (genau 1147 °C).'],
  }),

  task({
    id: 'fc23', karte: 'diagramm', stufe: 1, familie: 'bild', src: 'nach FK S. 372–373',
    title: 'Bild deuten: Welche Linie ist markiert?',
    gen: () => ({ l: pick(['GS', 'SE', 'PSK', 'AC', 'AE', 'ECF'] as B.Linie[]), p: pos() }),
    draw: (p) => (['GS', 'SE', 'PSK'].includes(p.l) ? B.stahlecke({ linie: p.l, felder: false }) : B.fecGanz({ linie: p.l, felder: false })),
    text: () => 'Welche Linie ist violett markiert, und was trennt sie?',
    asks: (p) => {
      const N: Record<string, string> = {
        GS: 'G–S: trennt Austenit + Ferrit vom Austenit',
        SE: 'S–E: trennt Austenit + Korngrenzenzementit vom Austenit',
        PSK: 'P–S–K: bei 723 °C wird Perlit zu Austenit',
        AC: 'A–C: Liquiduslinie, darüber ist alles flüssig',
        AE: 'A–E: Soliduslinie, darunter ist alles fest',
        ECF: 'E–C–F: Ende der Erstarrung bei rund 1150 °C',
      };
      const nahe: Record<string, string[]> = { GS: ['SE', 'PSK', 'AE'], SE: ['GS', 'AE', 'PSK'], PSK: ['ECF', 'GS', 'SE'], AC: ['AE', 'SE', 'ECF'], AE: ['AC', 'SE', 'GS'], ECF: ['PSK', 'AE', 'AC'] };
      return [wahl('Linie', [N[p.l], ...nahe[p.l].map((x) => N[x])], ['', ...nahe[p.l].map((x) => `Das ist die Linie ${N[x].split(':')[0]}.`)], p.p)];
    },
    tipps: () => ['Suche die Buchstaben an den Enden der Linie.', 'Waagrecht bei 723 °C: P–S–K. Waagrecht bei rund 1150 °C: E–C–F.', 'Schräg von 911 °C nach S: G–S. Von S nach E: S–E. Von A aus: Liquidus (A–C) und Solidus (A–E).'],
    loesung: (p) => [`Markiert ist ${({ GS: 'G–S', SE: 'S–E', PSK: 'P–S–K', AC: 'A–C (Liquiduslinie)', AE: 'A–E (Soliduslinie)', ECF: 'E–C–F' } as Record<string, string>)[p.l]}.`, 'Beim Überschreiten einer Linie wandelt sich das Gefüge um.'],
  }),

  task({
    id: 'fc24', karte: 'diagramm', stufe: 2, familie: 'bild', src: 'nach FK S. 372, altem Fe-C-Trainer',
    title: 'Stahlecke: Gefüge am markierten Punkt',
    gen: buch({ c: 0.5, t: 600, p: 2 }, () => ({ ...punktStahl(), p: pos() })),
    draw: (p) => B.stahlecke({ ohneNamen: true, mark: { c: p.c, t: p.t, frage: true } }),
    text: (p) => `Stahl mit ${prozent(p.c)} bei ${p.t} °C (blauer Punkt). Welches Gefüge liegt vor?`,
    asks: (p) => [feldWahl('Gefüge', p.c, p.t, p.p)],
    tipps: () => ['Liegt der Punkt über oder unter 723 °C?', 'Links oder rechts von 0,8 %?', 'Über 723 °C: Liegt er über G–S bzw. S–E? Dann nur Austenit.'],
    loesung: (p) => [`${p.t} °C ${p.t > T_PSK ? 'liegt über' : 'liegt unter'} 723 °C, ${prozent(p.c)} ${p.c < C_S ? 'liegt links' : 'liegt rechts'} von 0,8 %.`,
      ...(p.t > T_PSK ? [p.c < C_S ? `G–S liegt bei ${prozent(p.c)} bei rund ${r5(gs(p.c))} °C.` : `S–E liegt bei ${prozent(p.c)} bei rund ${r5(se(p.c))} °C.`] : []), `Gefüge: ${FELD[feld(p.c, p.t)].name}.`],
    loesungsbild: (p) => B.stahlecke({ mark: { c: p.c, t: p.t } }),
  }),

  task({
    id: 'fc25', karte: 'diagramm', stufe: 3, familie: 'bild', src: 'nach FK S. 372, TB S. 165',
    title: 'Ganzes Diagramm: Gefüge am markierten Punkt',
    gen: buch({ c: 3, t: 900, p: 1 }, () => ({ ...punktGanz(), p: pos() })),
    draw: (p) => B.fecGanz({ ohneNamen: true, mark: { c: p.c, t: p.t, frage: true } }),
    text: (p) => `${werkstoff(p.c)} mit ${prozent(p.c)} bei ${p.t} °C (blauer Punkt). Welcher Zustand bzw. welches Gefüge liegt vor?`,
    asks: (p) => [feldWahl('Gefüge', p.c, p.t, p.p)],
    tipps: () => ['Liegt der Punkt über der Liquiduslinie? Dann ist alles flüssig.', 'Zwischen Liquidus und Solidus: Schmelze + Kristalle. Unter rund 1150 °C: fest.', 'Rechts von 2,06 %: Gusseisen, es kommt Ledeburit dazu. Unter 723 °C: Perlit statt Austenit.'],
    loesung: (p) => [`${prozent(p.c)} bei ${p.t} °C: ${FELD[feld(p.c, p.t)].name}.`, ORT[feld(p.c, p.t)]],
    loesungsbild: (p) => B.fecGanz({ mark: { c: p.c, t: p.t } }),
  }),

  task({
    id: 'fc26', karte: 'diagramm', stufe: 2, familie: 'rechnen', src: 'nach TB S. 166 (Stahlecke)',
    title: 'Linie G–S ablesen',
    gen: buch({ c: 0.4, p: 0 }, () => ({ c: zwischen(0.1, 0.7, 0.05), p: 0 })),
    draw: () => B.stahlecke(),
    text: (p) => `Bei welcher Temperatur liegt die Linie G–S für einen Stahl mit ${prozent(p.c)}? Lies im Diagramm ab (auf 5 °C genau).`,
    asks: (p) => [{ k: 'ϑ_GS', unit: '°C', v: r5(gs(p.c)), tol: 15 / gs(p.c) }],
    fehler: (p) => weit([{ ask: 0, v: T_PSK, msg: '723 °C ist die Linie P–S. Gesucht ist die schräge Linie G–S darüber.' }, { ask: 0, v: 911, msg: '911 °C ist Punkt G bei 0 % C. Geh beim richtigen C-Gehalt senkrecht hoch.' }], () => r5(gs(p.c)), 30),
    tipps: () => ['Suche den C-Gehalt auf der unteren Achse.', 'Geh senkrecht hoch bis zur schrägen Linie G–S.', 'Von dort waagrecht nach links zur Temperaturachse.'],
    loesung: (p) => [`Bei ${prozent(p.c)} senkrecht hoch bis G–S, dann nach links: rund ${r5(gs(p.c))} °C.`, 'Über dieser Temperatur ist das Gefüge ganz Austenit.'],
    loesungsbild: (p) => B.stahlecke({ haerte: { c: p.c } }),
  }),

  task({
    id: 'fc27', karte: 'diagramm', stufe: 3, familie: 'umgekehrt', src: 'nach TB S. 166 (Stahlecke)',
    title: 'Umgekehrt: Welcher C-Gehalt gehört zu G–S?',
    gen: () => ({ t: zwischen(750, 860, 10) }),
    draw: () => B.stahlecke(),
    text: (p) => `Ein unlegierter Stahl ist erst über ${p.t} °C ganz Austenit (Linie G–S). Wie viel Kohlenstoff hat er ungefähr?`,
    asks: (p) => { const c = cAufGS(p.t); return [{ k: 'C', unit: '%', v: Math.round(c * 100) / 100, tol: 0.04 / c }]; },
    fehler: (p) => [{ ask: 0, v: 0.8, msg: '0,8 % ist Punkt S bei 723 °C. Geh bei der gegebenen Temperatur waagrecht bis G–S.' }],
    tipps: () => ['Diesmal startest du auf der Temperaturachse.', 'Geh waagrecht nach rechts bis zur Linie G–S.', 'Von dort senkrecht nach unten auf die C-Achse.'],
    loesung: (p) => [`Bei ${p.t} °C waagrecht bis G–S, dann nach unten: rund ${fmt(cAufGS(p.t), 2)} % C.`, 'Je mehr Kohlenstoff (bis 0,8 %), desto tiefer liegt G–S.'],
  }),

  task({
    id: 'fc28', karte: 'diagramm', stufe: 2, familie: 'rechnen', src: 'nach TB S. 166, FK S. 373',
    title: 'Linie S–E ablesen',
    gen: buch({ c: 1.0, p: 0 }, () => ({ c: zwischen(1.0, 1.8, 0.1), p: 0 })),
    draw: () => B.stahlecke(),
    text: (p) => `Ein Stahl mit ${prozent(p.c)} wird erwärmt. Ab welcher Temperatur ist der Korngrenzenzementit ganz im Austenit gelöst (Linie S–E)?`,
    asks: (p) => [{ k: 'ϑ_SE', unit: '°C', v: r5(se(p.c)), tol: 20 / se(p.c) }],
    fehler: (p) => [{ ask: 0, v: T_PSK, msg: '723 °C ist die Linie S–K. Dort wird erst der Perlit zu Austenit. Der Korngrenzenzementit löst sich bis S–E.' }],
    tipps: () => ['Über 0,8 % C gilt rechts von S die Linie S–E.', 'Geh beim C-Gehalt senkrecht hoch bis S–E.', 'Dann waagrecht nach links ablesen.'],
    loesung: (p) => [`S–E bei ${prozent(p.c)}: rund ${r5(se(p.c))} °C.`, 'Zwischen S–K (723 °C) und S–E: Austenit + Korngrenzenzementit. Darüber nur Austenit.'],
  }),

  task({
    id: 'fc29', karte: 'diagramm', stufe: 1, familie: 'schaetzen', src: 'Kopfrechnen',
    title: 'Kopfrechnen: Temperaturunterschied im Diagramm',
    gen: () => ({ w: pick([0, 1, 2]) }),
    text: (p) => ['Wie viele °C liegt Punkt G über Punkt S?', 'Wie viele °C liegt Punkt A (Schmelzpunkt von reinem Eisen) über Punkt G?', 'Wie viele °C liegt Punkt S über 20 °C Raumtemperatur?'][p.w],
    asks: (p) => [{ k: 'Δϑ', unit: '°C', v: [911 - 723, 1536 - 911, 723 - 20][p.w], exakt: true, d: 0 }],
    fehler: (p) => (p.w === 0 ? [{ ask: 0, v: 911 + 723, msg: 'Unterschied heisst subtrahieren: 911 − 723.' }] : p.w === 1 ? [{ ask: 0, v: 1536 - 723, msg: 'Das ist A minus S. Gefragt ist A minus G (911 °C).' }] : [{ ask: 0, v: 723, msg: 'Von 20 °C aus: 723 − 20.' }]),
    tipps: (p) => ['Punkte merken: A 1536 °C, G 911 °C, S 723 °C.', 'Unterschied = grössere minus kleinere Temperatur.', ['911 − 723 = ?', '1536 − 911 = ?', '723 − 20 = ?'][p.w]],
    loesung: (p) => [eq(['Δϑ = 911 °C − 723 °C = 188 °C', 'Δϑ = 1536 °C − 911 °C = 625 °C', 'Δϑ = 723 °C − 20 °C = 703 °C'][p.w])],
  }),

  task({
    id: 'fc30', karte: 'diagramm', stufe: 1, familie: 'begruenden', src: `${FK} S. 373, Nr. 3`,
    title: 'Was zeigt das Fe-C-Diagramm?',
    gen: () => ({ p: pos() }),
    draw: () => B.fecGanz(),
    text: () => 'Was kann man aus dem Eisen-Kohlenstoff-Zustandsdiagramm ablesen?',
    asks: (p) => [wahl('Inhalt', [
      'das Gefüge bei jedem C-Gehalt und jeder Temperatur (langsam abgekühlt)',
      'die Härte bei jedem C-Gehalt und jeder Abkühlgeschwindigkeit',
      'die Zugfestigkeit bei jedem C-Gehalt und jeder Anlasstemperatur',
      'das Gefüge bei jedem Legierungselement und jeder Temperatur',
    ], ['', 'Härte nach dem Abschrecken zeigt das Diagramm nicht. Es gilt für langsame Abkühlung.', 'Festigkeit nach dem Anlassen zeigt das Vergütungsschaubild.', 'Das Diagramm gilt nur für Eisen und Kohlenstoff, ohne andere Legierungselemente.'], p.p)],
    tipps: () => ['Was steht auf den beiden Achsen?', 'Unten: Kohlenstoffgehalt. Links: Temperatur.', 'In den Feldern steht das Gefüge.'],
    loesung: () => ['Welches Gefüge ein Eisenwerkstoff mit bestimmtem C-Gehalt bei einer bestimmten Temperatur hat.', 'Dazu: Schmelz- und Erstarrungstemperaturen, Umwandlungstemperaturen, Glüh- und Härtetemperaturen.'],
  }),

  // ============================================================ Erwärmen und Abkühlen
  task({
    id: 'fc31', karte: 'umwandlung', stufe: 1, familie: 'begruenden', src: `${FK} S. 373, Nr. 1 und 6`,
    title: 'Stahl mit 0,8 % C über und unter 723 °C',
    gen: () => ({ p: pos(), q: pos() }),
    draw: () => B.stahlecke({ felder: false }),
    text: () => 'Ein Stahl hat 0,8 % C. a) Welches Gefüge hat er über 723 °C? b) Welches Gitter hat er unter 723 °C?',
    asks: (p) => [
      wahl('a) Gefüge über 723 °C', ['Austenit', 'Perlit', 'Austenit + Ferrit', 'Perlit + Korngrenzenzementit'], ['', 'Perlit liegt unter 723 °C.', 'Austenit + Ferrit gibt es nur unter 0,8 % C.', 'Das liegt unter 723 °C und über 0,8 % C.'], p.p),
      wahl('b) Gitter unter 723 °C', ['kubisch-raumzentriert (Ferrit)', 'kubisch-flächenzentriert (Austenit)', 'hexagonal'], ['', 'kfz hat der Austenit über 723 °C.', 'Eisen ist nie hexagonal.'], p.q),
    ],
    tipps: () => ['0,8 % C = Punkt S.', 'Über S: Austenit (kfz). Unter S: Perlit, das Gitter ist Ferrit (krz).', 'Bei 723 °C klappt krz ↔ kfz um.'],
    loesung: () => ['a) Über 723 °C: Austenit (γ-Eisen, kfz).', 'b) Unter 723 °C: Perlit. Das Gitter ist das Ferritgitter, kubisch-raumzentriert (krz).'],
  }),

  task({
    id: 'fc32', karte: 'umwandlung', stufe: 2, familie: 'begruenden', src: 'nach FK S. 373 Bild 2',
    title: 'Wohin geht das Kohlenstoffatom?',
    gen: () => ({ p: pos() }),
    draw: () => B.gitterBild('kfz'),
    text: () => 'Stahl wird über 723 °C erwärmt. Das Ferritgitter klappt in das Austenitgitter um. Was geschieht mit dem Kohlenstoff aus dem Streifenzementit?',
    asks: (p) => [wahl('Vorgang', [
      'Ein C-Atom lagert sich in der frei werdenden Würfelmitte ein (Mischkristall).',
      'Ein C-Atom ersetzt ein Eisenatom in einer Würfelecke (Austauschmischkristall).',
      'Der Kohlenstoff bleibt als Zementit an den Korngrenzen liegen (Kristallgemisch).',
      'Der Kohlenstoff verbrennt mit Luftsauerstoff und entweicht als Gas.',
    ], ['', 'Das C-Atom ist viel kleiner. Es sitzt in einer Lücke, nicht auf einem Eisenplatz.', 'Bei 0,8 % C löst sich der Zementit ganz im Austenit.', 'Im Innern des Stahls gibt es keinen Luftsauerstoff. Der Kohlenstoff bleibt im Stahl.'], p.p)],
    tipps: () => ['krz hat ein Atom in der Würfelmitte, kfz nicht.', 'Im kfz-Gitter ist die Würfelmitte frei.', 'Das kleine C-Atom lagert sich dort ein: Einlagerungsmischkristall = Austenit.'],
    loesung: () => ['krz → kfz: Die Würfelmitte wird frei.', 'Ein C-Atom aus dem Streifenzementit lagert sich dort ein. Es entstehen Mischkristalle: Austenit (γ-Eisen).', 'Beim langsamen Abkühlen läuft es umgekehrt: Austenit → Perlit.'],
  }),

  task({
    id: 'fc33', karte: 'umwandlung', stufe: 3, familie: 'kette', src: 'nach FK S. 372 (Beispiel)',
    title: 'Kette: Stahlschmelze kühlt ab',
    gen: buch({ c: 0.8 }, () => ({ c: zwischen(0.3, 1.6, 0.1) })),
    draw: (p) => B.fecGanz({ weg: { c: p.c, von: 1600, bis: 600 }, felder: false }),
    text: (p) => `Eine Stahlschmelze mit ${prozent(p.c)} kühlt langsam ab. Lies ab (auf 10 °C genau): a) Wann beginnt die Bildung von Austenitkristallen? b) Ab wann ist alles fest? c) Wann beginnt im festen Stahl die Umwandlung des Austenits?`,
    asks: (p) => [
      { k: 'a) Liquidus', unit: '°C', v: r10(liquidus(p.c)), tol: 25 / 1450 },
      { k: 'b) Solidus', unit: '°C', v: r10(solidus(p.c)), tol: 25 / 1350 },
      { k: 'c) Umwandlung', unit: '°C', v: r5(gse(p.c)), tol: 20 / gse(p.c) },
    ],
    fehler: (p) => weit([{ ask: 0, v: 1536, msg: '1536 °C gilt nur für reines Eisen (Punkt A). Mit Kohlenstoff liegt die Linie A–C tiefer.' }, ...(p.c > C_S + 0.05 ? [{ ask: 2, v: T_PSK, msg: 'Über 0,8 % C beginnt die Umwandlung schon an S–E: Korngrenzenzementit scheidet sich aus.' }] : [])], (i) => [r10(liquidus(p.c)), 0, r5(gse(p.c))][i], 40),
    tipps: () => ['Geh beim C-Gehalt senkrecht von oben nach unten.', 'Erste Linie: A–C (Liquidus). Zweite: A–E (Solidus).', 'Im festen Stahl: G–S (unter 0,8 %), S (0,8 %: 723 °C) oder S–E (über 0,8 %).'],
    loesung: (p) => [`a) Linie A–C: Ab rund ${r10(liquidus(p.c))} °C bilden sich Austenitkristalle.`, `b) Linie A–E: Unter rund ${r10(solidus(p.c))} °C ist alles fest, nur Austenit.`,
      `c) ${p.c < C_S - 0.01 ? `Linie G–S bei rund ${r5(gs(p.c))} °C: Ferrit scheidet sich aus. Bei 723 °C wird der Rest zu Perlit.` : p.c > C_S + 0.01 ? `Linie S–E bei rund ${r5(se(p.c))} °C: Korngrenzenzementit scheidet sich aus. Bei 723 °C wird der Rest zu Perlit.` : 'Punkt S bei 723 °C: Der ganze Austenit wird zu Perlit (Buchbeispiel: 1480 °C, 1380 °C, 723 °C).'}`],
  }),

  task({
    id: 'fc34', karte: 'umwandlung', stufe: 2, familie: 'begruenden', src: `${FK} S. 373, Nr. 5`,
    title: 'Stahl mit über 0,8 % C wird erwärmt',
    gen: buch({ c: 1.0, p: 3 }, () => ({ c: zwischen(1.0, 1.6, 0.1), p: pos() })),
    draw: (p) => B.stahlecke({ weg: { c: p.c, von: 520, bis: 1000 }, ohneNamen: true }),
    text: (p) => `Ein Stahl mit ${prozent(p.c)} wird langsam von 20 °C auf 1000 °C erwärmt. Wie verändert sich das Gefüge?`,
    asks: (p) => [wahl('Ablauf', [
      `Perlit + KZ → bei 723 °C wird Perlit zu Austenit → bis S–E löst sich der KZ → nur Austenit`,
      `Perlit + KZ → bei 723 °C löst sich der KZ → bis S–E wird Perlit zu Austenit → nur Austenit`,
      `Ferrit + Perlit → bei 723 °C wird Perlit zu Austenit → bis G–S wird Ferrit zu Austenit → nur Austenit`,
      `Perlit + KZ → bei 723 °C wird alles zu Austenit → über S–E schmilzt der Stahl → Schmelze`,
    ], ['', 'Zuerst wandelt der Perlit bei 723 °C um. Der Korngrenzenzementit löst sich danach allmählich.', 'Ferrit + Perlit hat ein Stahl unter 0,8 % C.', 'Bei 723 °C wird nur der Perlit zu Austenit. Geschmolzen wird erst weit über 1000 °C.'], p.p)],
    tipps: () => ['KZ = Korngrenzenzementit. Start bei 20 °C: Perlit + KZ.', 'Bei S–K (723 °C) wandelt zuerst der Perlit um.', 'Zwischen S–K und S–E löst sich der KZ allmählich im Austenit. Über S–E: nur Austenit.'],
    loesung: (p) => ['20 °C: Perlit + Korngrenzenzementit.', '723 °C (S–K): Der Perlit wird zu Austenit.', `723 … ${r5(se(p.c))} °C: Der Korngrenzenzementit löst sich allmählich im Austenit.`, `Über S–E (rund ${r5(se(p.c))} °C) bis 1000 °C: nur Austenit.`],
    loesungsbild: (p) => B.stahlecke({ weg: { c: p.c, von: 520, bis: 1000 } }),
  }),

  task({
    id: 'fc35', karte: 'umwandlung', stufe: 2, familie: 'kette', src: 'nach FK S. 373',
    title: 'Untereutektoider Stahl kühlt ab',
    gen: () => ({ c: zwischen(0.2, 0.6, 0.05), p: pos() }),
    draw: (p) => B.stahlecke({ weg: { c: p.c, von: 1000, bis: 560 }, ohneNamen: true }),
    text: (p) => `Ein Stahl mit ${prozent(p.c)} kühlt langsam von 1000 °C ab. a) Bei welcher Temperatur beginnt sich Ferrit auszuscheiden? b) Was geschieht bei 723 °C?`,
    asks: (p) => [
      { k: 'a) ϑ', unit: '°C', v: r5(gs(p.c)), tol: 15 / gs(p.c) },
      wahl('b) bei 723 °C', ['Der restliche Austenit wird zu Perlit.', 'Der restliche Ferrit wird zu Perlit.', 'Der restliche Austenit wird zu Ferrit.', 'Der Perlit wird zu Austenit.'],
        ['', 'Ferrit bleibt Ferrit. Umwandeln muss der Austenit.', 'Bei 723 °C entsteht Perlit, nicht nur Ferrit.', 'Das geschieht beim Erwärmen, nicht beim Abkühlen.'], p.p),
    ],
    fehler: () => [{ ask: 0, v: T_PSK, msg: '723 °C ist P–S. Ferrit beginnt sich schon an G–S auszuscheiden.' }],
    tipps: () => ['Von oben: zuerst nur Austenit.', 'An G–S beginnt sich Ferrit auszuscheiden (Austenit + Ferrit).', 'An P–S (723 °C) wird der restliche Austenit zu Perlit: Ferrit + Perlit.'],
    loesung: (p) => [`a) An G–S, bei rund ${r5(gs(p.c))} °C, beginnt die Ferritausscheidung.`, `b) Bei 723 °C wird der restliche Austenit zu Perlit. Endgefüge: Ferrit + Perlit.`],
    loesungsbild: (p) => B.stahlecke({ weg: { c: p.c, von: 1000, bis: 560 } }),
  }),

  task({
    id: 'fc36', karte: 'umwandlung', stufe: 3, familie: 'bild', src: 'eigene Aufgabe',
    title: 'Wie viele Gefügebereiche durchläuft der Stahl?',
    gen: () => ({ c: pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.0, 1.2, 1.4, 1.6]), von: pick([1000, 1100]), bis: 560 }),
    draw: (p) => B.stahlecke({ weg: { c: p.c, von: p.von, bis: p.bis }, ohneNamen: true }),
    text: (p) => `Ein Stahl mit ${prozent(p.c)} kühlt langsam von ${p.von} °C auf ${p.bis} °C ab (oranger Pfeil). Durch wie viele Gefügebereiche geht er, den ersten und den letzten mitgezählt?`,
    asks: (p) => [{ k: 'Anzahl', unit: '', v: wegFelder(p.c, p.von, p.bis).length, exakt: true, d: 0 }],
    fehler: (p) => { const n = wegFelder(p.c, p.von, p.bis).length; return [{ ask: 0, v: n - 1, msg: 'Du hast die Linien gezählt. Gefragt sind die Bereiche: eine Linie trennt zwei Bereiche.' }]; },
    tipps: () => ['Zähle die Linien, die der Pfeil kreuzt.', 'Bereiche = gekreuzte Linien + 1.', 'Bei genau 0,8 % geht der Weg direkt durch Punkt S.'],
    loesung: (p) => { const f = wegFelder(p.c, p.von, p.bis); return [f.map((x) => FELD[x].name).join(' → '), `${f.length} Bereiche.`]; },
    loesungsbild: (p) => B.stahlecke({ weg: { c: p.c, von: p.von, bis: p.bis } }),
  }),

  task({
    id: 'fc37', karte: 'umwandlung', stufe: 2, familie: 'waswaere', src: 'nach FK S. 373–376, TB S. 166',
    title: 'Was wäre wenn: sehr schnell abkühlen',
    gen: () => ({ c: pick([0.45, 0.6, 0.8]), p: pos() }),
    text: (p) => `Ein Stahl mit ${prozent(p.c)} ist ganz Austenit. Er wird nicht langsam, sondern sehr schnell in Wasser abgekühlt. Was gilt?`,
    asks: (p) => [wahl('Aussage', [
      'Das Diagramm gilt nicht mehr. Es entsteht Martensit: hart und spröde.',
      'Das Diagramm gilt weiter. Es entsteht Ferrit + Perlit, nur feiner.',
      'Das Diagramm gilt nicht mehr. Der Austenit bleibt weich und zäh.',
      'Das Diagramm gilt weiter. Es entsteht reiner Zementit, sehr hart.',
    ], ['', 'Das Fe-C-Diagramm gilt nur für langsames Abkühlen.', 'Unlegierter Stahl bleibt nach dem Abschrecken nicht austenitisch.', 'Zementit entsteht nicht. Das Diagramm gilt nur für langsames Abkühlen.'], p.p)],
    tipps: () => ['Für welche Abkühlung gilt das Fe-C-Diagramm?', 'Beim Abschrecken hat der Kohlenstoff keine Zeit, den Austenit zu verlassen.', 'Das Gitter wird verzerrt: Martensit (Härten).'],
    loesung: () => ['Das Fe-C-Diagramm gilt für langsames Abkühlen.', 'Beim Abschrecken entsteht Martensit: verzerrtes Gefüge, sehr hart und verschleissfest, aber spröde. Das ist Härten.'],
  }),

  // ============================================================ Härtetemperatur
  task({
    id: 'fc38', karte: 'haerte', stufe: 2, familie: 'rechnen', src: 'nach FK S. 376',
    title: 'Härtetemperatur aus dem Diagramm',
    gen: buch({ k: 'C45', c: 0.45 }, () => { const s = pick(C_STAHL.filter((x) => x[1] >= 0.3)); return { k: s[0], c: s[1] }; }),
    draw: (p) => B.stahlecke({ haerte: { c: p.c }, felder: false }),
    text: (p) => `Der unlegierte Stahl ${p.k} soll gehärtet werden. Bestimme die Härtetemperatur mit dem Fe-C-Diagramm (etwa ${HAERTE_UEBER} °C über G–S–K).`,
    asks: (p) => [{ k: 'ϑ_H', unit: '°C', v: haertetemp(p.c), tol: 15 / haertetemp(p.c) }],
    fehler: (p) => [
      { ask: 0, v: gsk(p.c), msg: 'Das ist die Linie G–S–K selbst. Die Härtetemperatur liegt etwa 40 °C darüber.' },
      ...(p.c > C_S ? [{ ask: 0, v: r5(se(p.c) + HAERTE_UEBER), msg: 'Über 0,8 % C zählt die Linie S–K (723 °C), nicht S–E. Der Korngrenzenzementit darf bleiben.' }] : []),
      { ask: 0, v: gsk(p.c) - HAERTE_UEBER, msg: 'Über der Linie, nicht darunter: + 40 °C.' },
    ],
    tipps: () => ['Kennzahl : 100 = C-Gehalt.', 'Lies bei diesem C-Gehalt die Linie G–S–K ab (ab 0,8 % C: 723 °C).', 'ϑ_H ≈ ϑ_GSK + 40 °C.'],
    loesung: (p) => [`${p.k}: ${prozent(p.c)}.`, `Linie G–S–K bei ${prozent(p.c)}: rund ${gsk(p.c)} °C.`, eq(`ϑ_H ≈ ${gsk(p.c)} °C + 40 °C ≈ ${haertetemp(p.c)} °C`)],
    loesungsbild: (p) => B.stahlecke({ haerte: { c: p.c, zeige: true }, felder: false }),
  }),

  task({
    id: 'fc39', karte: 'haerte', stufe: 3, familie: 'umgekehrt', src: 'eigene Aufgabe',
    title: 'Umgekehrt: Härtetemperatur bekannt',
    gen: () => ({ th: pick([820, 830, 840, 850, 860, 870]) }),
    draw: () => B.stahlecke({ felder: false }),
    text: (p) => `Für einen unlegierten Stahl ist die Härtetemperatur ${p.th} °C angegeben (40 °C über G–S). Wie viel Kohlenstoff hat er ungefähr?`,
    asks: (p) => { const c = cAufGS(p.th - HAERTE_UEBER); return [{ k: 'C', unit: '%', v: Math.round(c * 100) / 100, tol: 0.04 / c }]; },
    fehler: (p) => [{ ask: 0, v: Math.round(cAufGS(Math.min(p.th, 905)) * 100) / 100, msg: 'Zuerst 40 °C abziehen. Erst dann auf G–S ablesen.' }],
    tipps: () => ['Rechne zuerst die Temperatur von G–S aus.', 'ϑ_GS = ϑ_H − 40 °C.', 'Bei dieser Temperatur waagrecht bis G–S, dann nach unten ablesen.'],
    loesung: (p) => [eq(`ϑ_GS = ${p.th} °C − 40 °C = ${p.th - 40} °C`), `Auf G–S bei ${p.th - 40} °C: rund ${fmt(cAufGS(p.th - 40), 2)} % C.`],
  }),

  task({
    id: 'fc40', karte: 'haerte', stufe: 2, familie: 'fehler', src: 'eigene Aufgabe',
    title: 'Fehler finden: Härtetemperatur',
    gen: () => {
      const f = pick([0, 1, 2]);
      const s = f === 1 ? pick(C_STAHL.filter((x) => x[1] > 0.85)) : pick(C_STAHL.filter((x) => x[1] >= 0.3 && x[1] < 0.75));
      return { f, k: s[0], c: s[1], p: pos() };
    },
    text: (p) => {
      const z1 = p.f === 2 ? `${p.k} hat ${fmt(p.c * 10, 1)} % C.` : `${p.k} hat ${prozent(p.c)}.`;
      const cc = p.f === 2 ? p.c * 10 : p.c;
      const z2 = p.f === 1 ? `Die Linie S–E liegt bei rund ${r5(se(p.c))} °C.` : `Die Linie G–S–K liegt bei rund ${gsk(Math.min(cc, 2))} °C.`;
      const z3 = p.f === 0 ? `ϑ_H ≈ ${gsk(p.c)} °C − 40 °C = ${gsk(p.c) - 40} °C` : p.f === 1 ? `ϑ_H ≈ ${r5(se(p.c))} °C + 40 °C = ${r5(se(p.c)) + 40} °C` : `ϑ_H ≈ ${gsk(Math.min(cc, 2))} °C + 40 °C = ${gsk(Math.min(cc, 2)) + 40} °C`;
      return `Noah bestimmt die Härtetemperatur:<br>Zeile 1: ${z1}<br>Zeile 2: ${z2}<br>Zeile 3: ${z3}<br>Wo steckt der Fehler?`;
    },
    asks: (p) => [wahl('Fehler', [
      ['Zeile 3: Es heisst + 40 °C, nicht − 40.', 'Zeile 2: Ab 0,8 % C gilt S–K = 723 °C.', 'Zeile 1: C-Gehalt = Kennzahl : 100.'][p.f],
      ...['Zeile 3: Es heisst + 40 °C, nicht − 40.', 'Zeile 2: Ab 0,8 % C gilt S–K = 723 °C.', 'Zeile 1: C-Gehalt = Kennzahl : 100.'].filter((_, i) => i !== p.f),
    ], ['', 'Diese Zeile stimmt hier. Prüfe die anderen Zeilen.', 'Diese Zeile stimmt hier. Prüfe die anderen Zeilen.'], p.p)],
    tipps: () => ['Prüfe jede Zeile einzeln.', 'C-Gehalt = Kennzahl : 100. Ab 0,8 % C gilt S–K = 723 °C.', 'Härtetemperatur = G–S–K + 40 °C, nicht minus.'],
    loesung: (p) => [`${p.k}: ${prozent(p.c)}, G–S–K rund ${gsk(p.c)} °C.`, eq(`ϑ_H ≈ ${gsk(p.c)} °C + 40 °C ≈ ${haertetemp(p.c)} °C`)],
  }),

  task({
    id: 'fc41', karte: 'haerte', stufe: 2, familie: 'begruenden', src: 'nach FK S. 376',
    title: 'Zu tief oder zu hoch gehärtet',
    gen: () => ({ w: pick(['tief', 'hoch'] as const), p: pos() }),
    text: (p) => `Ein Werkstück aus C45 wird bei einer viel zu ${p.w === 'tief' ? 'tiefen' : 'hohen'} Temperatur gehärtet. Was ist die Folge?`,
    asks: (p) => {
      const a = 'Weichfleckigkeit: Ferrit wurde nicht ganz zu Austenit.';
      const b = 'Grobnadeliges Härtegefüge mit grosser Sprödigkeit.';
      return [wahl('Folge', [p.w === 'tief' ? a : b, p.w === 'tief' ? b : a, 'Keine, die Härtetemperatur spielt keine Rolle.', 'Der Stahl schmilzt an den Kanten an und verzieht sich.'],
        ['', p.w === 'tief' ? 'Das ist die Folge einer zu hohen Härtetemperatur.' : 'Das ist die Folge einer zu tiefen Härtetemperatur.', 'Doch: Zu tief und zu hoch schaden beide.', 'Schmelzen beginnt erst weit über 1400 °C.'], p.p)];
    },
    tipps: () => ['Darum: etwa 40 °C über G–S–K.', 'Zu tief: Ein Teil des Ferrits wandelt nicht in Austenit um.', 'Zu hoch: Das Korn wächst, das Härtegefüge wird grob.'],
    loesung: () => ['Zu tief: Ferrit-Perlit wandelt nicht sicher ganz in Austenit um → ungehärtete Stellen (Weichfleckigkeit).', 'Zu hoch: grobnadeliges Härtegefüge mit grosser Sprödigkeit.'],
  }),

  task({
    id: 'fc42', karte: 'haerte', stufe: 1, familie: 'schaetzen', src: 'eigene Aufgabe',
    title: 'Schätzen: Wer braucht die höhere Härtetemperatur?',
    gen: () => { const s = mischen(C_STAHL.filter((x) => x[1] >= 0.3)).slice(0, 2).sort((a, b) => a[1] - b[1]); return { a: s[0], b: s[1], p: pos() }; },
    text: (p) => `Zwei unlegierte Stähle: ${p.a[0]} und ${p.b[0]}. Welcher braucht die höhere Härtetemperatur?`,
    asks: (p) => {
      const ha = haertetemp(p.a[1]), hb = haertetemp(p.b[1]);
      const o = ha === hb ? ['beide etwa gleich (Linie S–K)', `${p.a[0]}`, `${p.b[0]}`] : [`${p.a[0]}`, `${p.b[0]}`, 'beide etwa gleich (Linie S–K)'];
      return [wahl('Stahl', o, ['', 'Vergleiche die Linie G–S–K bei beiden C-Gehalten.', 'Vergleiche die Linie G–S–K bei beiden C-Gehalten.'], p.p)];
    },
    tipps: () => ['Kennzahl : 100 = C-Gehalt.', 'Bis 0,8 % C fällt G–S mit mehr Kohlenstoff.', 'Ab 0,8 % C liegt G–S–K immer bei 723 °C.'],
    loesung: (p) => [`${p.a[0]}: ${prozent(p.a[1])} → rund ${haertetemp(p.a[1])} °C.`, `${p.b[0]}: ${prozent(p.b[1])} → rund ${haertetemp(p.b[1])} °C.`, 'Weniger Kohlenstoff (unter 0,8 %) braucht die höhere Härtetemperatur.'],
  }),

  task({
    id: 'fc43', karte: 'haerte', stufe: 3, familie: 'begruenden', src: 'nach FK S. 376',
    title: 'Warum nur 40 °C über S–K?',
    gen: () => ({ p: pos() }),
    draw: () => B.stahlecke({ haerte: { c: 1.2, zeige: true } }),
    text: () => 'Ein Werkzeugstahl mit 1,2 % C wird nur rund 40 °C über S–K (763 °C) gehärtet, nicht über S–E. Warum ist das richtig?',
    asks: (p) => [wahl('Grund', [
      'Der harte Korngrenzenzementit darf bleiben. Zu hohe Temperatur gäbe grobes, sprödes Gefüge.',
      'Der harte Korngrenzenzementit muss weg. Darum genügt eine tiefe Temperatur zum Auflösen.',
      'Über S–E würde der Stahl schmelzen. Darum bleibt man knapp über S–K.',
      'Über S–K wird alles zu Ferrit. Das genügt für die Härte nach dem Abschrecken.',
    ], ['', 'Der Korngrenzenzementit löst sich erst bis S–E. Bei 763 °C bleibt er.', 'Schmelzen beginnt viel höher, über 1300 °C.', 'Über S–K entsteht Austenit, nicht Ferrit.'], p.p)],
    tipps: () => ['Was liegt zwischen S–K und S–E?', 'Austenit + Korngrenzenzementit. Der Zementit ist hart.', 'Man härtet ihn mit: Martensit + harte Zementitkörner. Zu heiss: grobes Korn.'],
    loesung: () => ['Bei 763 °C: Austenit + Korngrenzenzementit (vorher weichgeglüht: kleine Zementitkörner).', 'Nach dem Abschrecken: feinnadeliger Martensit mit harten Zementitkörnern.', 'Eine Temperatur über S–E würde das Korn vergröbern: sprödes Härtegefüge.'],
  }),

  task({
    id: 'fc44', karte: 'gefuege', stufe: 2, familie: 'bild', src: 'nach TB S. 166',
    title: 'Was macht mehr Kohlenstoff mit dem Stahl?',
    gen: () => ({ e: pick(['hbw', 'rm', 'a', 'z', 's'] as B.Eigenschaft[]), x: pos(), p: pos() }),
    draw: (p) => B.cEinfluss(p.e),
    text: () => 'Das Diagramm zeigt unlegierten Stahl ohne Wärmebehandlung. Welche Eigenschaft gehört zur dicken Kurve?',
    asks: (p) => {
      const alle = (['hbw', 'rm', 'a', 'z', 's'] as B.Eigenschaft[]).filter((k) => k !== p.e), drei = alle.filter((_, i) => i !== p.x % 4);
      return [wahl('Eigenschaft', [C_EINFLUSS[p.e].n, ...drei.map((k) => C_EINFLUSS[k].n)], ['', ...drei.map((k) => C_EINFLUSS[k].f)], p.p)];
    },
    tipps: () => ['Steigt oder fällt die Kurve mit mehr Kohlenstoff?', 'Mehr Kohlenstoff: härter und fester, aber spröder und schlechter schweissbar.', 'Schweissen geht gut nur bis rund 0,2 % C. Die Festigkeit steigt nur bis rund 0,8 % C.'],
    loesung: (p) => [`Richtig: <b>${C_EINFLUSS[p.e].n}</b>. ${C_EINFLUSS[p.e].w}`, C_EINFLUSS[p.e].mehr, 'Darum haben Einsatzstähle wenig, Vergütungsstähle mittel und Werkzeugstähle viel Kohlenstoff.'],
  }),

  task({
    id: 'fc45', karte: 'haerte', stufe: 2, familie: 'rechnen', src: 'nach TB S. 166, FK S. 119',
    title: 'Schmiedebereich ablesen',
    gen: () => ({ i: pick([1, 2, 3, 4, 5]) }),
    draw: (p) => B.schmiedebereich(SCHMIEDE[p.i][0]),
    text: (p) => `Ein unlegierter Stahl mit ${prozent(SCHMIEDE[p.i][0])} wird geschmiedet. Lies aus dem Diagramm a) die höchste Temperatur zu Beginn und b) die tiefste Temperatur am Ende ab. c) Um wie viel Grad darf das Teil beim Schmieden abkühlen?`,
    asks: (p) => { const z = SCHMIEDE[p.i]; return [{ k: 'a) Anfang', unit: '°C', v: z[1], d: 0, tol: 0.02 }, { k: 'b) Ende', unit: '°C', v: z[2], d: 0, tol: 0.025 }, { k: 'c) Unterschied', unit: '°C', v: z[1] - z[2], d: 0, tol: 0.1 }]; },
    fehler: (p) => { const z = SCHMIEDE[p.i]; return [{ ask: 0, v: z[2], msg: 'Das ist die untere Kurve. Dort muss man aufhören.' }, { ask: 1, v: z[1], msg: 'Das ist die obere Kurve. Dort fängt man an.' }]; },
    tipps: () => ['Geh beim C-Gehalt senkrecht nach oben bis zu den zwei roten Kurven.', 'Obere Kurve: Anfang. Untere Kurve: Ende. Ein Kästchen ist 50 °C.', 'Unterschied = Anfang − Ende.'],
    loesung: (p) => { const z = SCHMIEDE[p.i]; return [`a) Anfang: rund <b>${z[1]} °C</b>. Darüber verbrennt der Stahl.`, `b) Ende: rund <b>${z[2]} °C</b>. Darunter gibt es Risse, das Teil muss zuerst wieder ins Feuer.`, `c) ${eq(`Unterschied = Anfang − Ende = ${z[1]} °C − ${z[2]} °C = ${z[1] - z[2]} °C`)}`, 'Je mehr Kohlenstoff, desto tiefer liegt die Anfangstemperatur und desto kleiner ist der Schmiedebereich.']; },
    loesungsbild: (p) => B.schmiedebereich(SCHMIEDE[p.i][0], { zeige: true }),
  }),
];
