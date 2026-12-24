// Aufgaben nach Tabellenbuch S. 124 (Darstellung von Wälzlagern, DIN ISO 8826) und S. 280 (Wälzlager, Übersicht).
// Heilige Bibliothek: Bezeichnungen, Elemente und Tabellenwerte genau wie im Buch. Neu 04.12.2026.
import { task, type Task } from '../../../core/types';
import { pick, rng } from '../../../core/zahl';
import { mische, reihen, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';
import * as Q from './sinnbild';

const S124 = 'Tabellenbuch S. 124';
const S280 = 'Tabellenbuch S. 280';

/** Sinnbilder für die Namensfragen (eindeutige Bezeichnungen). */
const NAMEN_SB: Q.Sb[] = ['rille1', 'pendel1', 'pendel2', 'schraeg1', 'nadel1', 'axial1', 'axial2', 'axialpendel'];
/** Ähnliche Sinnbilder als falsche Antworten (nahe Verwandte). */
const SB_VERWANDT: Partial<Record<Q.Sb, Q.Sb[]>> = {
  rille1: ['nadel1', 'schraeg1', 'axial1'],
  pendel1: ['rille1', 'pendel2', 'axialpendel'],
  pendel2: ['pendel1', 'rille1', 'schraeg1'],
  schraeg1: ['rille1', 'axialpendel', 'pendel1'],
  nadel1: ['rille1', 'axial1', 'schraeg1'],
  axial1: ['rille1', 'axial2', 'axialpendel'],
  axial2: ['axial1', 'rille1', 'axialpendel'],
  axialpendel: ['schraeg1', 'pendel1', 'axial1'],
};
const sbWhy = (x: Q.Sb) => `Das wäre «${Q.SB_NAME[x]}»: ${Q.SB_MERK[x]}.`;

const STUFE_ZEICHEN: Record<Q.Stufe, string> = { 0: '○', 1: '◔', 2: '◑', 3: '◕', 4: '●' };
const zeileBild = (z: Q.Zeile) => ({ name: z.kurz, e: z.e as (Q.Stufe | null)[], fn: z.fn });

/** Anforderungsprofile: genau ein Lager der Tabelle passt (im Test geprüft). */
export const PROFILE: { text: string; e: (Q.Stufe | null)[]; id: string }[] = [
  { text: 'Das Lager soll sehr grosse Radial- und sehr grosse Axialkräfte aufnehmen.', e: [4, 4, null, null, null], id: 'kegel' },
  { text: 'Das Lager trägt nur axial (radial ○). Die Axialbelastung muss sehr gut sein.', e: [0, 4, null, null, null], id: 'axialzyl' },
  { text: 'Radial sehr gut, axial ○, dazu eine sehr hohe Drehzahl.', e: [4, 0, 4, null, null], id: 'zylN' },
  { text: 'Der Antrieb soll sehr schnell drehen und dabei sehr leise laufen.', e: [null, null, 4, null, 4], id: 'rille' },
  { text: 'Axial nichts (○), aber die Belastbarkeit muss sehr gut sein.', e: [null, 0, null, 4, null], id: 'nadel' },
  { text: 'Axial sehr gut, radial nur wenig (◔).', e: [1, 4, null, null, null], id: 'axialpendel' },
];
export const passt = (pr: (Q.Stufe | null)[]) => Q.TABELLE.filter((z) => pr.every((v, i) => v === null || z.e[i] === v));

/** Anwendung (Spalte «Anwendung») → Lager. Nahe Verwandte als falsche Antworten. */
const ANW: { id: string; frage: string; falsch: string[] }[] = [
  { id: 'pendelkugel', frage: 'Ausgleich bei Fluchtungsfehlern', falsch: ['rille', 'schraeg2', 'vierpunkt'] },
  { id: 'axialrille', frage: 'Aufnahme sehr hoher Axialkräfte, Bohrspindeln, Reitstockspitzen', falsch: ['vierpunkt', 'axialzyl', 'schraeg1'] },
  { id: 'axialpendel', frage: 'winkelbewegliches Drucklager, Spurlager bei Kränen', falsch: ['axialzyl', 'axialrille', 'kegel'] },
  { id: 'zylN', frage: 'Aufnahme sehr grosser radialer Kräfte, Walzenlagerungen, Getriebe', falsch: ['nadel', 'kegel', 'zylNUP'] },
  { id: 'nadel', frage: 'hohe Tragfähigkeit bei geringem Einbauraum', falsch: ['zylN', 'vierpunkt', 'kegel'] },
  { id: 'kegel', frage: 'in der Regel paarweiser Einbau, Radlager bei Kfz, Spindellager', falsch: ['schraeg1', 'zylNUP', 'vierpunkt'] },
  { id: 'rille', frage: 'Universallager im Maschinen- und Fahrzeugbau', falsch: ['pendelkugel', 'schraeg1', 'zylN'] },
  { id: 'vierpunkt', frage: 'bei geringstem Platzbedarf, Spindellagerungen, Räder- und Rollenlagerung', falsch: ['schraeg2', 'nadel', 'axialrille'] },
];

/** Einteilung nach Belastungsart (Baum oben auf S. 280). */
const BELASTUNG = ['radiale Belastung', 'axiale und radiale Belastung', 'axiale Belastung'] as const;
const BAUM: { typ: B.Typ; name: string; b: 0 | 1 | 2 }[] = [
  { typ: 'rille', name: 'Rillenkugellager', b: 0 },
  { typ: 'nadel', name: 'Nadellager', b: 0 },
  { typ: 'schraeg', name: 'Schrägkugellager', b: 1 },
  { typ: 'kegel', name: 'Kegelrollenlager', b: 1 },
  { typ: 'axialrille', name: 'Axial-Rillenkugellager', b: 2 },
  { typ: 'axialpendel', name: 'Axial-Pendelrollenlager', b: 2 },
];

export const AUFGABEN_BUCH: Task[] = [
  // ================= Karte darstellung (S. 124) =================
  task({
    id: 'la22', karte: 'darstellung', stufe: 1, familie: 'bild', src: S124,
    title: 'Sinnbild lesen: welches Wälzlager?',
    gen: () => ({ a: pick(NAMEN_SB), ...reihen() }),
    draw: (p) => Q.sinnbildGross(p.a),
    text: () => 'Das Bild zeigt ein Wälzlager in der detailliert vereinfachten Darstellung. Wie heisst es im Tabellenbuch?',
    asks: (p) => [wahl('Bezeichnung', p.o[0], Q.SB_NAME[p.a], SB_VERWANDT[p.a]!.map((x) => [Q.SB_NAME[x], sbWhy(x)] as [string, string]))],
    tipps: () => [
      'Schau zuerst die lange Linie an: gerade oder gebogen? Waagrecht, schräg oder senkrecht?',
      'Waagrecht = Radiallager, senkrecht = Axiallager, schräg = Kraft schräg, gebogen = einstellbar (Pendellager).',
      'Zähle dann die kurzen Striche: so viele Reihen hat das Lager. Ein flacher Umriss heisst Nadellager.',
    ],
    loesung: (p) => [`${Q.SB_NAME[p.a]}.`, `Erkennen: ${Q.SB_MERK[p.a]}.`],
  }),
  task({
    id: 'la23', karte: 'darstellung', stufe: 2, familie: 'umgekehrt', src: S124,
    title: 'Das richtige Sinnbild wählen',
    gen: () => {
      const a = pick(NAMEN_SB);
      const vier = [a, ...SB_VERWANDT[a]!];
      const ord = mische(4);
      return { a, tafel: ord.map((i) => vier[i]) };
    },
    draw: (p) => Q.sinnbildTafel(p.tafel),
    text: (p) => `Welches Sinnbild zeigt «${Q.SB_NAME[p.a]}»?`,
    asks: (p) => [{
      kind: 'choice', k: 'Sinnbild', opts: ['A', 'B', 'C', 'D'], a: p.tafel.indexOf(p.a),
      why: p.tafel.map((x) => (x === p.a ? undefined : sbWhy(x))),
    }],
    tipps: () => ['Radiallager: lange Linie waagrecht. Axiallager: senkrecht.', 'Schräg = Schrägkugel- oder Kegelrollenlager. Gebogen = Pendellager.', 'Nadellager haben einen flachen, breiten Umriss.'],
    loesung: (p) => [`${'ABCD'[p.tafel.indexOf(p.a)]}: ${Q.SB_MERK[p.a]}.`],
  }),
  task({
    id: 'la24', karte: 'darstellung', stufe: 1, familie: 'begruenden', src: S124,
    title: 'Was bedeutet dieses Element?',
    gen: () => ({ e: pick(['gerade', 'gebogen', 'kurz', 'kreis'] as Q.Element[]), ...reihen() }),
    draw: (p) => Q.elementBild(p.e),
    text: (p) => `Das Bild zeigt ein Element der detailliert vereinfachten Darstellung: ${Q.ELEMENT_NAME[p.e].toLowerCase()}. Wofür steht es?`,
    asks: (p) => {
      const alle = Object.keys(Q.ELEMENT_SINN) as Q.Element[];
      return [wahl('Bedeutung', p.o[0], Q.ELEMENT_SINN[p.e], alle.filter((x) => x !== p.e).map((x) => [Q.ELEMENT_SINN[x], `Das ist das Element «${Q.ELEMENT_NAME[x]}».`] as [string, string]))];
    },
    tipps: () => ['Es gibt vier Elemente: lange gerade Linie, lange gebogene Linie, kurze Linie, Kreis.', 'Lange Linien zeigen die Achse des Wälzelements.', 'Gebogen heisst: das Lager kann sich einstellen (Pendellager).'],
    loesung: (p) => [`${Q.ELEMENT_NAME[p.e]}: ${Q.ELEMENT_SINN[p.e]}.`],
  }),
  task({
    id: 'la25', karte: 'darstellung', stufe: 1, familie: 'bild', src: S124,
    title: 'Wie viele Reihen hat das Lager?',
    gen: () => ({ a: pick(['rille1', 'rille2', 'nadel1', 'nadel2', 'pendel2', 'schraeg2', 'axial2', 'axialkug2', 'axialpendel'] as Q.Sb[]) }),
    draw: (p) => Q.sinnbildGross(p.a),
    text: () => 'Wie viele Reihen von Wälzelementen hat dieses Lager?',
    asks: (p) => [{ k: 'Reihen', unit: '', v: Q.SB_REIHEN[p.a], tol: 0 }],
    tipps: () => ['Welches Element zeigt die Anzahl Reihen?', 'Die kurzen geraden Linien zeigen Lage und Anzahl der Reihen.', 'Zähle die kurzen Striche.'],
    loesung: (p) => [Q.SB_REIHEN[p.a] > 1 ? `${Q.SB_REIHEN[p.a]} kurze Striche = ${Q.SB_REIHEN[p.a]} Reihen.` : '1 kurzer Strich = 1 Reihe.', `Bezeichnung: ${Q.SB_NAME[p.a]}.`],
  }),
  task({
    id: 'la26', karte: 'darstellung', stufe: 1, familie: 'bild', src: S124,
    title: 'Welche Darstellungsart?',
    gen: () => ({ art: pick(['vereinfacht', 'detailliert vereinfacht', 'bildlich'] as const), a: pick(NAMEN_SB), t: pick(['rille', 'kegel', 'zylinder', 'schraeg'] as B.Typ[]), ...reihen() }),
    draw: (p) => (p.art === 'vereinfacht' ? Q.sinnbildGross('allg') : p.art === 'bildlich' ? B.lagerSchnitt(p.t) : Q.sinnbildGross(p.a)),
    text: () => 'Das Tabellenbuch kennt drei Arten, ein Wälzlager zu zeichnen. Welche Art zeigt das Bild?',
    asks: (p) => {
      const why: Record<string, string> = {
        vereinfacht: 'Vereinfacht: nur Quadrat oder Rechteck mit freistehendem, aufrechtem Kreuz. Man sieht den Lagertyp nicht.',
        'detailliert vereinfacht': 'Detailliert vereinfacht: Umriss mit Linien und Strichen. Man sieht den Lagertyp.',
        bildlich: 'Bildlich: Ringe schraffiert, Wälzkörper sichtbar gezeichnet.',
      };
      return [wahl('Darstellung', p.o[0], p.art, (['vereinfacht', 'detailliert vereinfacht', 'bildlich'] as const).filter((x) => x !== p.art).map((x) => [x, why[x]] as [string, string]))];
    },
    tipps: () => ['Siehst du Ringe und Wälzkörper oder nur Striche?', 'Nur ein Kreuz in einem Quadrat: man weiss nicht, welches Lager.', 'Linien und kurze Striche zeigen den Lagertyp.'],
    loesung: (p) => [
      `${p.art[0].toUpperCase()}${p.art.slice(1)}.`,
      p.art === 'vereinfacht' ? 'Für allgemeine Zwecke: Quadrat oder Rechteck mit freistehendem, aufrechtem Kreuz.' : p.art === 'bildlich' ? 'Ringe schraffiert, Wälzkörper sichtbar.' : 'Lange Linie = Achse des Wälzelements, kurze Striche = Reihen.',
    ],
  }),
  task({
    id: 'la27', karte: 'darstellung', stufe: 2, familie: 'fehler', src: S124,
    title: 'Fehler im Sinnbild finden',
    gen: () => {
      const F = [
        { a: 'pendel1' as Q.Sb, opt: { falsch: 'gerade' as const }, wer: 'Radial-Pendelrollenlager (Tonnenlager)', f: 0 },
        { a: 'rille2' as Q.Sb, opt: { falsch: 'einStrich' as const }, wer: 'zweireihiges Radial-Rillenkugellager', f: 1 },
        { a: 'axial1' as Q.Sb, opt: { falsch: 'waagrecht' as const }, wer: 'Axial-Rillenkugellager', f: 2 },
        { a: 'allg' as Q.Sb, opt: { kreuzBeruehrt: true }, wer: 'Wälzlager in der vereinfachten Darstellung', f: 3 },
      ];
      return { ...pick(F), ...reihen() };
    },
    draw: (p) => Q.sinnbildGross(p.a, p.opt as { kreuzBeruehrt?: boolean; falsch?: 'gerade' | 'einStrich' | 'waagrecht' }),
    text: (p) => `Nina zeichnet ein ${p.wer}. Ihr Sinnbild hat einen Fehler. Welchen?`,
    asks: (p) => {
      const A = ['Die lange Linie muss gebogen sein.', 'Es braucht zwei kurze Striche.', 'Die lange Linie muss senkrecht sein.', 'Das Kreuz muss frei stehen.'];
      const W = [
        'Gebogen ist die Linie nur bei Lagern mit Einstellmöglichkeit (Pendellager).',
        'Zwei kurze Striche heissen zwei Reihen.',
        'Senkrecht steht die lange Linie nur bei Axiallagern.',
        'Das Kreuz gehört nur in die vereinfachte Darstellung.',
      ];
      return [wahl('Fehler', p.o[0], A[p.f], [0, 1, 2, 3].filter((i) => i !== p.f).map((i) => [A[i], W[i]] as [string, string]))];
    },
    tipps: () => ['Was verlangt das Lager: einstellbar, Anzahl Reihen, Kraftrichtung?', 'Vergleiche mit den vier Elementen auf S. 124.', 'Vereinfacht: Kreuz freistehend, es berührt den Umriss nicht.'],
    loesung: (p) => [
      ['Pendellager haben eine Einstellmöglichkeit: lange gebogene Linie.', 'Zweireihig: zwei kurze Striche.', 'Axiallager: Wälzkörperachse senkrecht, also lange Linie senkrecht.', 'Vereinfachte Darstellung: Quadrat oder Rechteck und ein freistehendes, aufrechtes Kreuz.'][p.f],
    ],
  }),
  task({
    id: 'la28', karte: 'darstellung', stufe: 3, familie: 'kette', src: `${S124} und ${S280}`,
    title: 'Vom Problem zum Sinnbild',
    gen: () => {
      const F = [
        { t: 'Die Welle biegt sich durch. Das Lager muss Fluchtungsfehler ausgleichen.', r: 0 },
        { t: 'Das Lager soll sehr grosse Radialkräfte und Axialkräfte aus einer Richtung tragen (Kegelrollenlager).', r: 1 },
        { t: 'Die Lagerstelle braucht doppelt so viele Wälzkörper nebeneinander (zweireihig).', r: 2 },
        { t: 'Das Lager trägt nur Kräfte längs zur Welle (Axiallager).', r: 3 },
      ];
      return { ...pick(F), ...reihen() };
    },
    draw: () => Q.sinnbildGross('allg'),
    text: (p) => `${p.t} Was muss im Sinnbild unbedingt vorkommen?`,
    asks: (p) => {
      const A = ['Eine lange gebogene Linie', 'Eine lange schräge Linie', 'Zwei kurze gerade Linien', 'Eine lange senkrechte Linie'];
      const W = ['Gebogen = Einstellmöglichkeit (Pendellager).', 'Schräg = Schrägkugel- oder Kegelrollenlager.', 'Zwei kurze Striche = zwei Reihen.', 'Senkrecht = Axiallager.'];
      return [wahl('Element', p.o[0], A[p.r], [0, 1, 2, 3].filter((i) => i !== p.r).map((i) => [A[i], W[i]] as [string, string]))];
    },
    tipps: () => ['Welches Lager löst das Problem?', 'Fluchtungsfehler ausgleichen: Pendellager (S. 280). Kegelrollen: Kraft schräg.', 'Dann das passende Element auf S. 124 suchen.'],
    loesung: (p) => [
      ['Fluchtungsfehler: Pendelkugel- oder Pendelrollenlager. Einstellbar = lange gebogene Linie.', 'Kegelrollenlager: lange gerade Linie schräg, dazu ein kurzer Strich.', 'Zweireihig: zwei kurze gerade Linien.', 'Axiallager: lange gerade Linie senkrecht.'][p.r],
    ],
  }),
  task({
    id: 'la29', karte: 'darstellung', stufe: 2, familie: 'bild', src: S124,
    title: 'Vorderansicht: der kleine Kreis',
    gen: reihen,
    draw: () => Q.vorderansicht(),
    text: () => 'Das Lager ist rechtwinklig zur Wälzkörperachse gezeichnet. Was zeigt der kleine Kreis?',
    asks: (p) => [wahl('Kreis', p.o[0], 'einen Wälzkörper, die Form ist beliebig', [
      ['nur eine Kugel, Rollen hätten ein Rechteck', 'In dieser Ansicht zeichnet man jeden Wälzkörper als Kreis.'],
      ['eine Schmierbohrung im Aussenring', 'Der Kreis liegt auf dem Teilkreis der Wälzkörper, nicht im Ring.'],
      ['eine Befestigungsbohrung im Innenring', 'Der Kreis liegt auf dem Teilkreis der Wälzkörper, nicht im Ring.'],
    ])],
    tipps: () => ['Wo liegt der Kreis: im Ring oder zwischen den Ringen?', 'Element «Kreis»: Wälzelement, rechtwinklig zu seiner Achse gezeichnet.', 'Die Form des Wälzkörpers spielt dabei keine Rolle.'],
    loesung: () => ['Ein Wälzkörper. Rechtwinklig zur Achse gezeichnet sind Kugel, Rolle und Nadel alle ein Kreis.', 'Im Buch: «Wälzlager mit beliebiger Wälzkörperform».'],
  }),

  // ================= Karte auswahl (S. 280) =================
  task({
    id: 'la30', karte: 'auswahl', stufe: 1, familie: 'bild', src: S280,
    title: 'Einteilung nach Belastungsart',
    gen: () => ({ i: rng(0, BAUM.length - 1, 1), ...reihen() }),
    draw: (p) => B.lagerSchnitt(BAUM[p.i].typ),
    text: (p) => `Das Bild zeigt ein ${BAUM[p.i].name}. In welchem Ast steht es im Tabellenbuch (Einteilung nach Belastungsart)?`,
    asks: (p) => {
      const b = BAUM[p.i].b;
      const W = ['Radiale Belastung: Rillenkugel-, Pendelkugel-, Zylinderrollen-, Nadellager.', 'Axiale und radiale Belastung: Schrägkugel-, Kegelrollen-, Zylinderrollenlager DIN 5412.', 'Axiale Belastung: Axial-Rillenkugel-, Vierpunkt-, Axial-Zylinderrollen-, Axial-Pendelrollenlager.'];
      return [wahl('Belastungsart', p.o[0], BELASTUNG[b], [0, 1, 2].filter((i) => i !== b).map((i) => [BELASTUNG[i], W[i]] as [string, string]))];
    },
    tipps: () => ['Der Baum oben auf S. 280 hat drei Äste.', 'Ringe um die Achse und gerade = radial. Schräg = axial und radial. Scheiben quer = axial.', 'Achtung: Im Buch steht das Rillenkugellager im Ast «radiale Belastung».'],
    loesung: (p) => [`${BAUM[p.i].name}: ${BELASTUNG[BAUM[p.i].b]}.`, 'Im Buch: radial | axial und radial | axial, jeweils mit Kugellagern und Rollenlagern.'],
  }),
  task({
    id: 'la31', karte: 'auswahl', stufe: 2, familie: 'umgekehrt', src: S280,
    title: 'Anwendung: welches Lager?',
    gen: () => ({ i: rng(0, ANW.length - 1, 1), ...reihen() }),
    draw: (p) => Q.eignungTabelle([{ name: ['gesucht ?'], e: Q.ZEILE(ANW[p.i].id).e }], { legende: true }),
    text: (p) => `In der Spalte «Anwendung» steht: «${ANW[p.i].frage}». Welches Lager ist gemeint? Das Bild zeigt seine Eignung.`,
    asks: (p) => {
      const z = Q.ZEILE(ANW[p.i].id);
      return [wahl('Lager', p.o[0], z.name, ANW[p.i].falsch.map((id) => { const f = Q.ZEILE(id); return [f.name, `${f.name}: ${f.anw}.`] as [string, string]; }))];
    },
    tipps: () => ['Lies die Stichworte: Kraftrichtung, Platz, Bewegung.', 'Vergleiche die Eignungskreise im Bild mit der Tabelle.', 'Axial = Axial-…lager. Fluchtungsfehler = Pendel…. Wenig Platz = Nadel…'],
    loesung: (p) => [`${Q.ZEILE(ANW[p.i].id).name}.`, `Anwendung: ${Q.ZEILE(ANW[p.i].id).anw}.`],
  }),
  task({
    id: 'la32', karte: 'auswahl', stufe: 1, familie: 'bild', src: S280,
    title: 'Eignung in der Tabelle ablesen',
    gen: () => {
      let z: Q.Zeile, j: number;
      z = pick(Q.TABELLE); j = rng(0, 4, 1);
      return { id: z.id, j, ...reihen() };
    },
    draw: (p) => { const z = Q.ZEILE(p.id); return Q.eignungTabelle([zeileBild(z)], { mark: p.j, legende: true }); },
    text: (p) => `Wie gut eignet sich das ${Q.ZEILE(p.id).name} für «${Q.SPALTEN[p.j]}»? Lies den Kreis in der markierten Spalte.`,
    asks: (p) => {
      const st = Q.ZEILE(p.id).e[p.j];
      const W: Record<number, string> = { 4: 'Sehr gut = Kreis ganz schwarz (●).', 3: 'Gut = drei Viertel schwarz (◕).', 2: 'Normal = halb schwarz (◑).', 1: 'Eingeschränkt = ein Viertel schwarz (◔).', 0: 'Nicht geeignet = Kreis leer (○).' };
      return [wahl('Eignung', p.o[0], Q.STUFE_WORT[st], ([4, 3, 2, 1, 0] as Q.Stufe[]).filter((x) => x !== st).map((x) => [Q.STUFE_WORT[x], W[x]] as [string, string]))];
    },
    tipps: () => ['Je mehr vom Kreis schwarz ist, desto besser.', '● sehr gut, ◕ gut, ◑ normal, ◔ eingeschränkt, ○ nicht geeignet.', 'Lies nur den Kreis in der markierten Spalte.'],
    loesung: (p) => {
      const z = Q.ZEILE(p.id), st = z.e[p.j], n = z.fn?.[p.j];
      return [`${STUFE_ZEICHEN[st]} = ${Q.STUFE_WORT[st]}.`, ...(n ? [`Fussnote ${n}): ${Q.FUSSNOTE[n]}.`] : [])];
    },
  }),
  task({
    id: 'la33', karte: 'auswahl', stufe: 3, familie: 'kette', src: S280,
    title: 'Lager nach Anforderung auswählen',
    gen: () => ({ i: rng(0, PROFILE.length - 1, 1), ...reihen() }),
    draw: (p) => Q.eignungTabelle([{ name: ['gesucht'], e: PROFILE[p.i].e }], { legende: true }),
    text: (p) => `${PROFILE[p.i].text} Die Zeile «gesucht» zeigt die Anforderung (leeres Feld = egal). Welches Lager passt laut Tabelle S. 280?`,
    asks: (p) => {
      const ok = Q.ZEILE(PROFILE[p.i].id);
      const andere = Q.TABELLE.filter((z) => z.id !== ok.id && z.kugel === ok.kugel);
      const f = andere.sort((a, b) => abst(a, PROFILE[p.i].e) - abst(b, PROFILE[p.i].e)).slice(0, 3);
      return [wahl('Lager', p.o[0], ok.name, f.map((z) => [z.name, `${z.name}: ${z.e.map((v, k) => (PROFILE[p.i].e[k] === null ? '' : `${Q.SPALTEN[k]} ${STUFE_ZEICHEN[v]}`)).filter(Boolean).join(', ')}.`] as [string, string]))];
    },
    tipps: () => ['Geh die Tabelle Zeile für Zeile durch.', 'Streiche jede Zeile, die bei einem verlangten Feld nicht genau passt.', 'Am Schluss bleibt nur eine Zeile übrig.'],
    loesung: (p) => { const z = Q.ZEILE(PROFILE[p.i].id); return [`${z.name}.`, `Zeile: ${z.e.map((v, k) => `${Q.SPALTEN[k]} ${STUFE_ZEICHEN[v]}`).join(', ')}.`, `Anwendung: ${z.anw}.`]; },
  }),
  task({
    id: 'la34', karte: 'auswahl', stufe: 2, familie: 'rechnen', src: S280,
    title: 'Passt der Innen-Ø?',
    gen: () => {
      const KAND = ['rille', 'pendelkugel', 'schraeg1', 'vierpunkt', 'zylN', 'zylNUP', 'kegel', 'nadel', 'axialpendel', 'axialrille'];
      for (;;) {
        const d = pick([6, 8, 12, 15, 16, 18, 25, 40, 70, 100, 130, 200]);
        const opts = mische(KAND.length).map((i) => KAND[i]);
        const rein = opts.filter((id) => { const z = Q.ZEILE(id); return d >= z.d[0] && d <= z.d[1]; });
        const raus = opts.filter((id) => !rein.includes(id));
        if (rein.length && raus.length >= 3) return { d, ok: rein[0], falsch: raus.slice(0, 3), ...reihen() };
      }
    },
    draw: (p) => Q.wellenSitz(p.d),
    text: (p) => `Die Welle hat am Lagersitz d = ${p.d} mm. Welche Lagerbauart gibt es laut Spalte «Innen-Ø d» für diesen Durchmesser?`,
    asks: (p) => [wahl('Lager', p.o[0], Q.ZEILE(p.ok).name, p.falsch.map((id) => { const z = Q.ZEILE(id); return [z.name, `${z.name}: d = ${fmtD(z.d)} mm. ${p.d} mm liegt nicht darin.`] as [string, string]; }))],
    tipps: () => ['Die Spalte «Innen-Ø d» gibt den Bereich von … bis in mm.', 'd muss zwischen der kleinsten und der grössten Zahl liegen.', 'Prüfe jede Antwort einzeln.'],
    loesung: (p) => { const z = Q.ZEILE(p.ok); return [`${z.name}: d = ${fmtD(z.d)} mm. ${p.d} mm liegt darin.`]; },
  }),
  task({
    id: 'la35', karte: 'auswahl', stufe: 2, familie: 'fehler', src: S280,
    title: 'Fehler finden: Aussagen zur Tabelle',
    gen: () => {
      const F = [
        { f: 'Ein einreihiges Schrägkugellager baut man einzeln ein.', zeilen: ['schraeg1', 'kegel'], warum: 'Im Buch: «werden nur paarweise verwendet».' },
        { f: 'Das Nadellager eignet sich sehr gut für hohe Drehzahl.', zeilen: ['nadel', 'zylN'], warum: 'Nadellager: hohe Drehzahl nur ◔. Sehr gut (●) ist die Belastbarkeit.' },
        { f: 'Das Zylinderrollenlager Form N nimmt Axialkräfte auf.', zeilen: ['zylN', 'zylNUP'], warum: 'Form N: Axialbelastung ○. Erst Form NUP hat eine Bordscheibe für Axialkräfte.' },
        { f: 'Das Axial-Rillenkugellager trägt auch Radialkräfte gut.', zeilen: ['axialrille', 'rille'], warum: 'Axial-Rillenkugellager: Radialbelastung ○.' },
        { f: 'Das Kegelrollenlager läuft sehr leise.', zeilen: ['kegel', 'rille'], warum: 'Kegelrollenlager: geräuscharmer Lauf nur ◔. Sehr leise (●) ist das Rillenkugellager.' },
      ];
      const r = [
        'Das Rillenkugellager eignet sich sehr gut für hohe Drehzahl.',
        'Das Kegelrollenlager nimmt Radial- und Axialkräfte sehr gut auf.',
        'Das Pendelkugellager gleicht Fluchtungsfehler aus.',
        'Das Axial-Pendelrollenlager dient als Spurlager bei Kränen.',
        'Das Nadellager hat eine hohe Tragfähigkeit bei wenig Einbauraum.',
      ];
      const i = rng(0, F.length - 1, 1);
      const richtige = mische(r.length).map((k) => r[k]).filter((t) => !t.startsWith(F[i].f.slice(0, 14))).slice(0, 3);
      return { ...F[i], richtige, ...reihen() };
    },
    draw: (p) => Q.eignungTabelle(p.zeilen.map((id) => zeileBild(Q.ZEILE(id))), { legende: true }),
    text: () => 'Lea fasst die Tabelle S. 280 zusammen. Eine Aussage ist falsch. Welche?',
    asks: (p) => [wahl('Falsche Aussage', p.o[0], p.f, p.richtige.map((t) => [t, 'Diese Aussage stimmt mit der Tabelle überein.'] as [string, string]))],
    tipps: () => ['Prüfe jede Aussage an der Tabelle.', 'Achte auf die Kreise: ● sehr gut, ○ gar nicht.', 'Schau auch in die Spalte «Anwendung».'],
    loesung: (p) => [`Falsch: «${p.f}»`, p.warum],
  }),
  task({
    id: 'la36', karte: 'auswahl', stufe: 1, familie: 'begruenden', src: S280,
    title: 'Kugellager oder Rollenlager?',
    gen: () => {
      const z = pick(Q.TABELLE);
      return { id: z.id, ...reihen() };
    },
    draw: (p) => { const z = Q.ZEILE(p.id); return Q.eignungTabelle([zeileBild(z)], { legende: true }); },
    text: (p) => `In welchem Teil der Tabelle steht das ${Q.ZEILE(p.id).name}?`,
    asks: (p) => {
      const k = Q.ZEILE(p.id).kugel;
      return [wahl('Teil', p.o[0], k ? 'Kugellager' : 'Rollenlager', [
        [k ? 'Rollenlager' : 'Kugellager', k ? 'Der Wälzkörper ist eine Kugel: Punktberührung.' : 'Der Wälzkörper ist eine Rolle (Zylinder, Nadel, Kegel, Tonne): Linienberührung.'],
        ['Gleitlager', 'Gleitlager stehen nicht in dieser Tabelle. Sie haben keine Wälzkörper.'],
      ])];
    },
    tipps: () => ['Die Tabelle hat zwei Teile: Kugellager und Rollenlager.', 'Welcher Wälzkörper steckt im Lager?', 'Nadel, Zylinder, Kegel und Tonne sind Rollen.'],
    loesung: (p) => {
      const z = Q.ZEILE(p.id);
      return [`${z.kugel ? 'Kugellager' : 'Rollenlager'}.`, z.kugel ? 'Kugel: Punktberührung, höhere Drehzahl.' : 'Rolle: Linienberührung, meist höhere Belastbarkeit.'];
    },
  }),
];

function abst(z: Q.Zeile, pr: (Q.Stufe | null)[]) {
  return pr.reduce<number>((s, v, i) => (v === null ? s : s + Math.abs(z.e[i] - v)), 0);
}
function fmtD(d: [number, number]) {
  return `${String(d[0]).replace('.', ',')} … ${d[1]}`;
}
