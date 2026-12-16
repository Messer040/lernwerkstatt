// Kapitel «Urformen und additive Fertigung» (Paket P46, 12.12.2026).
// Quellen: Fachkunde Metall S. 96–110, 261–265; Tabellenbuch Metall S. 175–176, 392–396; Rechenbuch Metall S. 131, 252–256; Normen-Auszug S. 204–207.
// Alle Resultate kommen aus rechnen.ts. Beim ersten Aufruf zeigen die Buchaufgaben die Buchwerte.
// Verwandt (nicht doppelt): Modelllänge, Schwindmass umgekehrt und Fehler «plus 2 %» in Physik › Wärme (wa11–wa14).
import { task, type Ask, type Fehler, type NumAsk, type Task } from '../../../core/types';
import { eq, f as fk, l, r, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { tolVon } from '../../../core/pruefen';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';
import {
  becherInnen, becherVolumen, kegelstumpf, FS_H, FS_SPALTEN, KUNSTSTOFFE, SCHWIND_GUSS, auftrieb, dickeAusKuehlzeit, dosiervolumen, dosierweg, einspritzzeit, formschraege,
  gussToleranz, kreisCm2, kuehlzeit, masse, maxKavitaeten, modelllaenge, nachdruckzeit, projFlaeche, rohgussmass, schichten, spritzvolumen,
  zuhaltekraft, zykluszeit, zylVolumen,
} from './rechnen';

const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const NA = (s: string) => `Normen-Auszug S. ${s}`;
const FOZ = 'Formel ohne Zahlen:';

// ---------- Helfer ----------
const num = (k: string, unit: string, val: number, d?: number, tol?: number): NumAsk => ({ k, unit, v: val, ...(d !== undefined ? { d } : {}), ...(tol ? { tol } : {}) });
const ganz = (k: string, val: number, unit = '', d = 0): NumAsk => ({ k, unit, v: val, exakt: true, d });
function fehlerOhneGleiche(asks: Ask[], liste: Fehler[]): Fehler[] {
  const raus: Fehler[] = [];
  for (const fe of liste) {
    const a = asks[fe.ask] as NumAsk;
    if (!a || !Number.isFinite(fe.v) || fe.v <= 1e-6) continue;
    if (Math.abs(fe.v - a.v) <= Math.abs(a.v) * tolVon(a) * 1.5) continue;
    if (raus.some((x) => x.ask === fe.ask && Math.abs(x.v - fe.v) <= Math.abs(fe.v) * 0.03)) continue;
    raus.push(fe);
  }
  return raus;
}
const asksVon = (id: string, p: unknown) => AUFGABEN.find((t) => t.id === id)!.asks(p);
const mm = (x: number, d = 2) => `${fmt(x, d)} mm`;
/** Auswahl: richtige Antwort plus drei andere aus einer Liste [Antwort, Erklärung]. */
const ausListe = (k: string, o: number[], liste: [string, string][], i: number, n = 3) => {
  const andere = liste.filter((_, j) => j !== i);
  const start = i % andere.length;
  const drei = Array.from({ length: Math.min(n, andere.length) }, (_, j) => andere[(start + j) % andere.length]);
  return wahl(k, o, liste[i][0], drei);
};

// ---------- Daten (eigene Worte, Werte aus den Büchern) ----------
const VERFAHREN_HG: [string, number, string][] = [
  ['Sandgiessen eines Pumpengehäuses', 0, 'Aus flüssigem Metall entsteht ein fester Körper: Urformen.'],
  ['Spritzgiessen eines Kunststoffdeckels', 0, 'Aus plastischer Formmasse entsteht ein Formteil: Urformen.'],
  ['Sintern einer Lagerbuchse aus Pulver', 0, 'Aus Pulver (körnig) entsteht ein fester Körper: Urformen.'],
  ['Extrudieren eines PVC-Rohrs', 0, 'Aus plastischem Kunststoff entsteht ein Strang: Urformen.'],
  ['Tiefziehen eines Spülbeckens', 1, 'Das Blech wird plastisch verformt, der Zusammenhalt bleibt: Umformen.'],
  ['Gesenkschmieden einer Kurbelwelle', 1, 'Plastisches Verformen: Umformen.'],
  ['Fräsen einer Nut', 2, 'Späne werden abgetrennt: Trennen.'],
  ['Funkenerosion einer Form', 2, 'Werkstoff wird abgetragen: Trennen.'],
  ['MAG-Schweissen eines Rahmens', 3, 'Teile werden unlösbar verbunden: Fügen.'],
  ['Galvanisch verzinken einer Schraube', 4, 'Formloser Stoff haftet als Schicht: Beschichten.'],
  ['Einsatzhärten eines Zahnrads', 5, 'Kohlenstoff wird eingebracht und gehärtet: Stoffeigenschaft ändern.'],
];

const TEIL_WARUM: Record<(typeof B.FORMTEILE)[number], string> = {
  Einguss: 'Durch den Einguss (Trichter und Kanal) giesst man das flüssige Metall in die Form.',
  Anschnitt: 'Über Lauf und Anschnitt fliesst das Metall in den Formhohlraum.',
  Speiser: 'Der Speiser liefert flüssiges Metall nach, wenn das Gussstück schwindet. Luft kann entweichen.',
  Kern: 'Der Kern spart den Hohlraum (die Bohrung) im Gussstück aus.',
  Kernlager: 'Im Kernlager liegt die Kernmarke des Kerns. Es entsteht durch die Kernmarke am Modell.',
  Oberkasten: 'Der obere Formkasten mit der oberen Formhälfte.',
  Unterkasten: 'Der untere Formkasten mit der unteren Formhälfte. Er wird zuerst eingeformt.',
};

/** Modellfarben TB S. 175: Grundfarbe für unbearbeitete Flächen je Gusswerkstoff, Streifen für zu bearbeitende Flächen. */
const FARBEN: { werkstoff: string; grund: string; streifen: string }[] = [
  { werkstoff: 'Stahlguss', grund: 'blau', streifen: 'gelbe Streifen' },
  { werkstoff: 'GJS (Kugelgrafit)', grund: 'violett', streifen: 'gelbe Streifen' },
  { werkstoff: 'GJL (Lamellengrafit)', grund: 'rot', streifen: 'gelbe Streifen' },
  { werkstoff: 'Temperguss', grund: 'grau', streifen: 'gelbe Streifen' },
  { werkstoff: 'Schwermetallguss', grund: 'gelb', streifen: 'rote Streifen' },
  { werkstoff: 'Leichtmetallguss', grund: 'grün', streifen: 'gelbe Streifen' },
];

/** Anwendungen nach FK S. 99–102. [Anwendung, Verfahren] */
const ANWENDUNG: [string, number][] = [
  ['ein Turbinenrad für ein Wasserkraftwerk (ein Stück, sehr gross)', 0],
  ['Kurbelwellen für Personenwagen (mittlere Stückzahl)', 1],
  ['Tische für Werkzeugmaschinen (grosse Teile, Serie)', 2],
  ['Zylinderköpfe für Automotoren (kleine Teile, grosse Serie, glatte Oberfläche)', 3],
  ['Schaufeln für Gasturbinen (dünnwandig, kompliziert, legierter Stahl)', 4],
  ['ein Maschinenbett als Einzelstück (Prototyp, Modell aus Hartschaum)', 5],
  ['Kurbelgehäuse aus Aluminium (dünnwandig, sehr grosse Serie)', 6],
];
const VERF: [string, string][] = [
  ['Handformen', 'Für sehr grosse Gussstücke und kleine Stückzahlen. Teuer, wenig massgenau.'],
  ['Maschinenformen', 'Lohnt sich ab mittleren Stückzahlen. Massgenauer als Handformen.'],
  ['Vakuumformen', 'Binderfreier Sand, Unterdruck hält die Form. Für grössere Teile, maschinengerecht.'],
  ['Maskenformen', 'Dünne Formmasken aus Phenolharz und Sand. Kleine Teile, grosse Serien, glatte Oberfläche.'],
  ['Feingiessen', 'Wachsmodell, Keramikschale. Komplizierte, dünnwandige Teile aus legiertem Stahl.'],
  ['Vollformgiessen', 'Modell aus Hartschaum bleibt in der Form und vergast. Für Einzelstücke und Prototypen.'],
  ['Druckgiessen', 'Schmelze wird mit hohem Druck in eine Dauerform gepresst. Grosse Serien, dünne Wände.'],
];

const DRUCK_METALL: [string, 'warm' | 'kalt'][] = [
  ['Zinklegierung', 'warm'], ['Magnesiumlegierung', 'warm'], ['Zinnlegierung', 'warm'], ['Bleilegierung', 'warm'],
  ['Aluminiumlegierung', 'kalt'], ['Kupferlegierung (Messing)', 'kalt'],
];

const FEHLER_URSACHE: Record<B.FehlerArt, { ursache: string; abhilfe: string }> = {
  Lunker: { ursache: 'Vom Speiser kann kein flüssiges Metall mehr nachfliessen.', abhilfe: 'Speiser an die dickste Stelle setzen' },
  Gasblasen: { ursache: 'Gase können aus dem erstarrenden Metall nicht entweichen.', abhilfe: 'Richtige Giesstemperatur einhalten' },
  'Versetzter Guss': { ursache: 'Ober- und Unterkasten sind gegeneinander verschoben.', abhilfe: 'Formkästen sauber führen und klammern' },
  Schülpe: { ursache: 'Restfeuchte im Formstoff verdampft, die Formwand bricht aus.', abhilfe: 'Formstoff gut trocknen lassen' },
  Spannungsriss: { ursache: 'Ungleiche Wanddicken und scharfe Kanten behindern die Schwindung.', abhilfe: 'Gleiche Wanddicken und Radien vorsehen' },
  Schlackeneinschluss: { ursache: 'Die Schmelze wurde ungenügend entschlackt.', abhilfe: 'Schmelze gut entschlacken' },
};

const PRODUKTE: [string, number][] = [
  ['Ein PVC-Abwasserrohr als Meterware', 0],
  ['Eine dünne Einkaufstüten-Folie aus PE', 1],
  ['Ein 20-Liter-Kanister aus PE (Hohlkörper)', 2],
  ['Ein kompliziertes Gehäuse mit Schnapphaken, 100 000 Stück', 3],
  ['Ein Duroplast-Schalterteil mit Füllstoff', 4],
  ['Eine Badewanne aus einer Acrylglas-Tafel', 5],
  ['Eine Verpackungsschale aus Polystyrol-Schaumstoff', 6],
];
const KV: [string, string][] = [
  ['Extrudieren', 'Endloser Strang durch eine Profildüse: Rohre, Profile, Stäbe, Platten.'],
  ['Blasextrudieren', 'Schlauch aus einer Ringdüse wird zur dünnen Folie aufgeblasen.'],
  ['Extrusionsblasen', 'Warmes Schlauchstück wird in der Hohlform zum Hohlkörper aufgeblasen.'],
  ['Spritzgiessen', 'Formmasse wird taktweise in ein Werkzeug gespritzt: komplizierte Formteile.'],
  ['Formpressen', 'Duroplastmasse wird im beheizten Werkzeug gepresst und härtet aus.'],
  ['Vakuumtiefziehen', 'Warme Tafel wird mit Vakuum in die Form gesaugt: grosse Teile.'],
  ['Schäumen', 'Treibmittel bläht den Kunststoff auf (Polystyrol- oder PUR-Schaum).'],
];

const ABLAUF = ['Werkzeug schliessen', 'Düse fährt heran', 'Masse einspritzen', 'Masse nachdrücken', 'Kühlen, dosieren', 'Werkzeug öffnen', 'Teil auswerfen'];

const ADD: [string, string][] = [
  ['Stereolithografie (SL)', 'Ein Laser härtet flüssiges, lichtempfindliches Harz Schicht für Schicht aus.'],
  ['Extrusionsverfahren (FLM)', 'Ein Kunststoffdraht wird in einer beheizten Düse geschmolzen und als Strang abgelegt.'],
  ['3D-Printing (Pulver-Binder)', 'Ein Druckkopf spritzt flüssigen Binder ins Pulverbett und klebt die Schicht.'],
  ['Selektives Laserschmelzen', 'Ein Laser schmilzt Metallpulver im Pulverbett örtlich ganz auf.'],
];
const ADD_ART: B.DruckArt[] = ['sl', 'flm', '3dp', 'slm'];

const RAPID: [string, string, string][] = [
  ['Rapid Prototyping', 'Ein Funktionsmuster eines neuen Gehäuses für den ersten Einbauversuch', 'Prototypen und Konzeptmodelle, auch Vorserien unter 1000 Stück.'],
  ['Rapid Tooling', 'Ein Formeinsatz mit oberflächennahen Kühlkanälen für ein Spritzgiesswerkzeug', 'Werkzeuge und Werkzeugeinsätze herstellen oder reparieren.'],
  ['Rapid Manufacturing', 'Ein Hüftimplantat aus TiAl6V4, für jeden Patienten anders', 'Endprodukte mit besonderen Anforderungen, oft individuell.'],
];

export const AUFGABEN: Task[] = [
  // ================= Karte giessen: Formen und Modelle =================
  task({
    id: 'ur1', karte: 'giessen', stufe: 1, familie: 'begruenden', src: FK('96–97'),
    title: 'Welche Hauptgruppe?',
    gen: () => ({ i: rng(0, VERFAHREN_HG.length - 1, 1), o: mische(4) }),
    draw: () => B.hauptgruppen(),
    text: (p) => `Zu welcher Hauptgruppe der Fertigungsverfahren gehört: ${VERFAHREN_HG[p.i][0]}?`,
    asks: (p) => {
      const g = VERFAHREN_HG[p.i][1];
      const nah = [[1, 2, 5], [0, 2, 3], [0, 1, 4], [0, 4, 2], [3, 5, 0], [4, 1, 0]][g];
      return [wahl('Hauptgruppe', p.o, B.HAUPTGRUPPEN[g], nah.map((k) => [B.HAUPTGRUPPEN[k], `${B.HAUPTGRUPPEN[k]}: ${['Form aus formlosem Stoff schaffen', 'Form plastisch ändern, Zusammenhalt bleibt', 'Zusammenhalt örtlich aufheben', 'Teile verbinden', 'Schicht aufbringen', 'Eigenschaften ändern, Form bleibt'][k]}.`] as [string, string]))];
    },
    tipps: () => ['Frage zuerst: Entsteht die Form neu, wird sie geändert oder bleibt sie?', 'Urformen: Der Zusammenhalt des Werkstoffs entsteht erst (flüssig, plastisch, pulvrig).', 'Umformen: plastisch verformen. Trennen: Zusammenhalt aufheben.'],
    loesung: (p) => [`Richtig: ${r(B.HAUPTGRUPPEN[VERFAHREN_HG[p.i][1]])}.`, VERFAHREN_HG[p.i][2]],
  }),

  task({
    id: 'ur2', karte: 'giessen', stufe: 1, familie: 'bild', src: FK('98–99'),
    title: 'Teile der Sandform benennen',
    gen: () => ({ nr: rng(0, B.FORMTEILE.length - 1, 1), o: mische(4) }),
    draw: () => B.sandform({ nummern: true }),
    text: (p) => `Das Bild zeigt eine zweiteilige Sandform im Schnitt. Wie heisst der Teil mit der Nummer ${p.nr + 1}?`,
    asks: (p) => {
      const t = B.FORMTEILE[p.nr];
      const andere = B.FORMTEILE.filter((x) => x !== t);
      const drei = [andere[p.nr % andere.length], andere[(p.nr + 2) % andere.length], andere[(p.nr + 4) % andere.length]];
      return [wahl('Teil', p.o, t, drei.map((x) => [x, TEIL_WARUM[x]] as [string, string]))];
    },
    tipps: () => ['Gegossen wird von oben durch den Trichter. Der Speiser sitzt über dem Gussstück.', 'Der Kern (braun) spart die Bohrung aus. Er liegt mit seinen Enden im Sand.', 'Die orange Linie T ist die Teilungsebene zwischen Ober- und Unterkasten.'],
    loesung: (p) => [`Richtig: ${r(B.FORMTEILE[p.nr])}.`, TEIL_WARUM[B.FORMTEILE[p.nr]], '1 Einguss, 2 Anschnitt, 3 Speiser, 4 Kern, 5 Kernlager, 6 Oberkasten, 7 Unterkasten.'],
    loesungsbild: () => B.sandform({ gegossen: true }),
  }),

  task({
    id: 'ur3', karte: 'giessen', stufe: 1, familie: 'begruenden', src: FK('98, 101'),
    title: 'Form und Modell: verloren oder dauernd?',
    gen: () => ({ q: rng(0, 3, 1), o: mische(4) }),
    draw: () => B.sandform(),
    text: (p) => `Welcher Begriff passt? ${[
      'Die Form wird beim Entformen des Gussstücks zerstört. Sie besteht meist aus Quarzsand und Binder.',
      'Die Form aus legiertem Stahl wird immer wieder verwendet, z. B. für viele Teile aus NE-Metall.',
      'Das Modell aus Holz wird nach dem Einformen herausgehoben und wieder verwendet.',
      'Das Modell aus Wachs oder Hartschaum bleibt in der Form und wird beim Giessen zerstört.',
    ][p.q]}`,
    asks: (p) => {
      const L: [string, string][] = [
        ['verlorene Form', 'Verlorene Formen (Sand) werden beim Entformen zerstört.'],
        ['Dauerform', 'Dauerformen (Stahl, Gusseisen) halten viele Abgüsse aus: Kokille, Druckgiessform.'],
        ['Dauermodell', 'Dauermodelle formt man immer wieder ein: Holz, Kunststoff, Metall.'],
        ['verlorenes Modell', 'Verlorene Modelle (Wachs, Schaum) schmelzen aus oder vergasen.'],
      ];
      return [wahl('Begriff', p.o, L[p.q][0], L.filter((_, i) => i !== p.q))];
    },
    tipps: () => ['Form = Hohlraum, in den das Metall fliesst. Modell = Abbild des Werkstücks, mit dem man die Form macht.', '«verloren» heisst: wird nur einmal gebraucht und dabei zerstört.', 'Dauerformen braucht man vor allem für NE-Metalle in grosser Stückzahl.'],
    loesung: (p) => [`Richtig: ${r(['verlorene Form', 'Dauerform', 'Dauermodell', 'verlorenes Modell'][p.q])}.`, 'Verlorene Formen brauchen ein Modell. Dauerformen brauchen keines.'],
  }),

  task({
    id: 'ur4', karte: 'giessen', stufe: 2, familie: 'waswaere', src: FK('98–99'),
    title: 'Was wäre wenn: Teil der Form fehlt',
    gen: () => ({ q: rng(0, 2, 1), o: mische(4) }),
    draw: (p) => B.sandform({ ohneSpeiser: p.q === 0, gegossen: true }),
    text: (p) => `Was passiert, wenn ${['der Speiser fehlt', 'die Formkästen beim Giessen nicht geklammert oder beschwert sind', 'das Modell genau so gross ist wie das fertige Gussstück'][p.q]}?`,
    asks: (p) => {
      const L: [string, string][] = [
        ['Im Gussstück entstehen Lunker', 'Ohne Speiser fliesst beim Schwinden kein flüssiges Metall nach: Schwindungshohlräume (Lunker).'],
        ['Der Auftrieb hebt den Oberkasten', 'Das flüssige Metall drückt den Oberkasten hoch. Es läuft an der Teilungsebene aus.'],
        ['Das Gussstück wird zu klein', 'Das Metall schwindet beim Abkühlen. Das Modell muss um das Schwindmass grösser sein.'],
        ['Das Gussstück wird zu gross', 'Umgekehrt: Das Metall wird beim Abkühlen kleiner, nicht grösser.'],
      ];
      return [wahl('Folge', p.o, L[p.q][0], L.filter((_, i) => i !== p.q))];
    },
    tipps: () => ['Beim Abkühlen wird das Metall kleiner (Schwindung).', 'Flüssiges Metall ist schwer und drückt nach oben auf den Oberkasten.', 'Der Speiser ist ein Vorrat an flüssigem Metall.'],
    loesung: (p) => [`Richtig: ${r(['Lunker', 'Der Oberkasten hebt ab', 'Das Gussstück wird zu klein'][p.q])}.`, ['Der Speiser gleicht die Flüssigkeitsschwindung aus. Er muss länger flüssig bleiben als das Gussstück.', 'Ober- und Unterkasten werden verklammert oder mit Gewichten beschwert.', 'Modellmass = Werkstückmass plus Schwindmass (und Bearbeitungszugabe an bearbeiteten Flächen).'][p.q]],
  }),

  task({
    id: 'ur5', karte: 'giessen', stufe: 2, familie: 'bild', src: TB('175'),
    title: 'Modellfarben lesen',
    gen: () => ({ i: rng(0, FARBEN.length - 1, 1), q: rng(0, 1, 1), o: mische(4), o2: mische(4) }),
    draw: (p) => B.modellFarben(FARBEN[p.i].grund, FARBEN[p.i].streifen),
    text: (p) => {
      const F = FARBEN[p.i];
      return p.q === 0
        ? `Ein Holzmodell ist in der Grundfarbe <b>${F.grund}</b> gestrichen. Für welchen Gusswerkstoff ist es gebaut?`
        : `Am Modell für ${F.werkstoff} sind einige Flächen mit <b>${F.streifen}</b> markiert und die Kernmarken <b>schwarz</b>. Was bedeuten die Streifen?`;
    },
    asks: (p) => {
      if (p.q === 0) {
        const liste = FARBEN.map((x) => [x.werkstoff, `${x.werkstoff}: Grundfarbe ${x.grund}.`] as [string, string]);
        return [ausListe('Gusswerkstoff', p.o, liste, p.i)];
      }
      return [wahl('Bedeutung', p.o2, 'Diese Fläche wird bearbeitet', [
        ['Diese Fläche bleibt unbearbeitet', 'Unbearbeitete Flächen haben nur die Grundfarbe.'],
        ['Hier sitzt ein Speiser', 'Speiser sind gelb gestreift, aber die Frage zeigt Flächen am Gussteil.'],
        ['Hier liegt eine Abschreckplatte', 'Abschreckplatten sind rot oder blau gestrichen, nicht gestreift.'],
      ])];
    },
    tipps: () => ['Tabellenbuch: Anstrich und Farbkennzeichnung der Modelle.', 'Grundfarbe: Stahlguss blau, GJS violett, GJL rot, Temperguss grau, Schwermetall gelb, Leichtmetall grün.', 'Streifen: zu bearbeitende Fläche (meist gelb, bei Schwermetall rot). Kernmarken schwarz.'],
    loesung: (p) => [p.q === 0 ? `Richtig: ${r(FARBEN[p.i].werkstoff)} (Grundfarbe ${FARBEN[p.i].grund}).` : `Richtig: ${r('Die Fläche wird bearbeitet.')} Dort braucht das Modell eine Bearbeitungszugabe.`, 'Merke: Grundfarbe = unbearbeitet. Streifen = bearbeiten. Schwarz = Kernmarke. Schwarz umrandet = Losteil.'],
  }),

  task({
    id: 'ur6', karte: 'giessen', stufe: 2, familie: 'begruenden', src: TB('175'),
    title: 'Modellwerkstoff nach Stückzahl',
    gen: () => ({ n: pick([200, 500, 3000, 8000, 40000, 120000]), o: mische(3) }),
    draw: () => B.modell({ l1: 'Modell', l: 'Gussstück' }),
    text: (p) => `Es sollen ${fmt(p.n)} Gussstücke geformt werden. Welcher Modellwerkstoff reicht und ist am günstigsten?`,
    asks: (p) => {
      const L: [string, string][] = [
        ['Holz', 'Holz: bis ca. 750 Formungen, Einzelstücke und kleine Serien, meist Handformerei.'],
        ['Kunststoff', 'Kunststoff (Epoxid, PUR): bis ca. 10 000 Formungen, Hand- und Maschinenformerei.'],
        ['Metall', 'Metall (Al, Cu, GJL, Stahl): bis ca. 150 000 Formungen, Maschinenformerei.'],
      ];
      const i = p.n <= 750 ? 0 : p.n <= 10000 ? 1 : 2;
      return [wahl('Modell aus', p.o, L[i][0], L.filter((_, k) => k !== i))];
    },
    tipps: () => ['Tabellenbuch: maximale Stückzahl beim Formen.', 'Holz ca. 750, Kunststoff ca. 10 000, Metall ca. 150 000.', 'Nimm den günstigsten Werkstoff, der die Stückzahl noch schafft.'],
    loesung: (p) => [`${fmt(p.n)} Stück: ${r(p.n <= 750 ? 'Holz' : p.n <= 10000 ? 'Kunststoff' : 'Metall')}.`, 'Holz ca. 750, Kunststoff ca. 10 000, Metall ca. 150 000 Formungen (Tabellenbuch).'],
  }),

  // ================= Karte schwindmass =================
  task({
    id: 'ur7', karte: 'schwindmass', stufe: 1, familie: 'rechnen', src: `${RB('131')}, Beispiel; ${TB('176')}`,
    title: 'Modelllänge mit Schwindmass aus der Tabelle',
    gen: erst({ g: 0, l: 760 }, () => ({ g: rng(0, SCHWIND_GUSS.length - 1, 1), l: rng(60, 1500, 5) })),
    draw: (p) => B.modell({ l: `l = ${p.l} mm`, l1: 'l_1 = ?' }),
    text: (p) => `Ein Teil aus ${SCHWIND_GUSS[p.g].name} soll gegossen werden. Es ist ${l(`l = ${p.l} mm`)} lang. Bestimme a) das Schwindmass S aus der Tabelle (Tabellenbuch) und b) die Modelllänge l_1.`,
    asks: (p) => { const S = SCHWIND_GUSS[p.g].S; return [ganz('a) S', S, '%', 1), num('b) l_1', 'mm', modelllaenge(p.l, S), 2)]; },
    fehler: (p) => { const S = SCHWIND_GUSS[p.g].S; return fehlerOhneGleiche(asksVon('ur7', p), [
      { ask: 1, v: p.l * (1 - S / 100), msg: 'Das Modell muss grösser sein als das Gussstück, nicht kleiner.' },
      { ask: 1, v: p.l + S, msg: 'S ist in Prozent, nicht in mm.' },
    ]); },
    tipps: (p) => ['Tabellenbuch: Schwindmasse der Gusswerkstoffe.', 'Die Modelllänge l_1 ist 100 %. Das Gussstück hat 100 % − S.', `l_1 = ${p.l} mm · 100 % : (100 % − S)`],
    loesung: (p) => {
      const S = SCHWIND_GUSS[p.g].S, l1 = modelllaenge(p.l, S);
      return [`${FOZ} ${eq('l_1 = l · 100 % : (100 % − S)')}`, `a) ${SCHWIND_GUSS[p.g].name}: ${eq(`S = ${fmt(S, 1)} %`)}`, `b) ${eq(`l_1 = ${p.l} mm · 100 % : (100 % − ${fmt(S, 1)} %) = ${mm(l1)}`)}`, 'Rechenbuch-Beispiel: 760 mm, S = 1 % → l_1 = 767,7 mm.'];
    },
    loesungsbild: (p) => B.modell({ l: `l = ${p.l} mm`, l1: `l_1 = ${mm(modelllaenge(p.l, SCHWIND_GUSS[p.g].S))}`, S: `S = ${fmt(SCHWIND_GUSS[p.g].S, 1)} %` }),
  }),

  task({
    id: 'ur8', karte: 'schwindmass', stufe: 1, familie: 'schaetzen',
    title: 'Kopfrechnen: Modell etwas grösser',
    gen: () => ({ l: pick([200, 300, 400, 500, 600, 800, 1000]), S: pick([1, 2]), o: mische(4) }),
    draw: (p) => B.modell({ l: `l = ${p.l} mm`, l1: 'l_1 ≈ ?', S: `S = ${p.S} %` }),
    text: (p) => `Ohne Taschenrechner: Ein Gussteil wird ${l(`${p.l} mm`)} lang, das Schwindmass ist ${p.S} %. Wie lang ist das Modell etwa?`,
    asks: (p) => {
      const z = p.l * p.S / 100;
      return [wahl('l_1 etwa', p.o, `${fmt(p.l + z)} mm`, [
        [`${fmt(p.l - z)} mm`, 'Das Modell muss grösser sein, nicht kleiner.'],
        [`${fmt(p.l + p.S)} mm`, `${p.S} % von ${p.l} mm sind ${fmt(z)} mm, nicht ${p.S} mm.`],
        [`${fmt(p.l + 10 * z)} mm`, 'Zehnmal zu viel: 1 % ist ein Hundertstel.'],
      ])];
    },
    tipps: (p) => ['1 % von einer Länge = Länge : 100.', `${p.S} % von ${p.l} mm = ${p.S} · ${fmt(p.l / 100)} mm`, 'Genau wäre l · 100 % : (100 % − S). Für kleine S reicht l + S % von l.'],
    loesung: (p) => [`${p.S} % von ${p.l} mm ≈ ${fmt(p.l * p.S / 100)} mm. Modell ≈ ${r(`${fmt(p.l + p.l * p.S / 100)} mm`)}.`, `Genau: ${eq(`l_1 = ${p.l} mm · 100 % : (100 % − ${p.S} %) = ${mm(modelllaenge(p.l, p.S))}`)}. Der Unterschied ist klein.`],
  }),

  task({
    id: 'ur9', karte: 'schwindmass', stufe: 2, familie: 'bild', src: TB('175'),
    title: 'Formschräge aus der Tabelle',
    gen: erst({ H: 120, sp: 2 }, () => ({ H: rng(15, 250, 5), sp: rng(0, 5, 1) })),
    draw: (p) => B.formschraege({ H: `H = ${p.H}`, T: 'T = ?' }),
    text: (p) => `Ein Modell hat an der Aushebefläche die ${l(`Höhe H = ${p.H} mm`)}. Fall: ${FS_SPALTEN[p.sp]}. Wie gross ist die Formschräge T?`,
    asks: (p) => [ganz('T', formschraege(p.H, p.sp), 'mm', 1)],
    tipps: (p) => ['Tabellenbuch: Formschrägen. Zuerst die Zeile mit der Höhe H.', `${p.H} mm liegt in der Zeile «${['… 30', '> 30 … 80', '> 80 … 180', '> 180 … 250'][FS_H.findIndex((h) => p.H <= h)]}».`, 'Dann die Spalte: kleine oder hohe Aushebefläche, Handformerei (tongebunden / chemisch gebunden) oder Maschinenformerei.'],
    loesung: (p) => [`Zeile H = ${p.H} mm, Spalte «${FS_SPALTEN[p.sp]}»: ${r(`T = ${fmt(formschraege(p.H, p.sp), 1)} mm`)}.`, 'Die Formschräge braucht es, damit man das Modell aus dem Sand heben kann, ohne die Form zu beschädigen.'],
  }),

  task({
    id: 'ur10', karte: 'schwindmass', stufe: 3, familie: 'rechnen', src: TB('176'),
    title: 'Rohgussmass mit Bearbeitungszugabe',
    gen: erst({ F: 80, RMA: 3, g: 11 }, () => ({ F: rng(30, 300, 5), RMA: pick([2, 3, 4, 6]), g: pick([10, 11, 12]) })),
    draw: (p) => B.rohguss({ F: `F = ${p.F}`, RMA: `RMA ${p.RMA}`, R: 'R = ?' }),
    text: (p) => `Ein Aussenmass ist fertig ${l(`F = ${p.F} mm`)} und wird auf beiden Seiten bearbeitet. Zeichnungsangabe: Gusstoleranzgrad DCTG ${p.g}, Bearbeitungszugabe ${l(`RMA = ${p.RMA} mm`)}. Bestimme a) die gesamte Gusstoleranz T aus der Tabelle (Nennmass F + 2 · RMA) und b) das Rohgussmass R.`,
    asks: (p) => { const T = gussToleranz(p.F + 2 * p.RMA, p.g); return [ganz('a) T', T, 'mm', 1), num('b) R', 'mm', rohgussmass(p.F, p.RMA, T), 1)]; },
    fehler: (p) => { const T = gussToleranz(p.F + 2 * p.RMA, p.g); return fehlerOhneGleiche(asksVon('ur10', p), [
      { ask: 1, v: p.F + p.RMA + T / 2, msg: 'Die Zugabe RMA kommt auf beiden Seiten dazu: 2 · RMA.' },
      { ask: 1, v: p.F + 2 * p.RMA + T, msg: 'Nur die halbe Toleranz T/2 dazuzählen.' },
    ]); },
    tipps: (p) => ['Tabellenbuch: Gusstoleranzen, Zeile Nennmass, Spalte DCTG.', `Nennmass ≈ ${p.F} + 2 · ${p.RMA} = ${p.F + 2 * p.RMA} mm.`, 'R = F + 2 · RMA + T/2'],
    loesung: (p) => {
      const T = gussToleranz(p.F + 2 * p.RMA, p.g), R = rohgussmass(p.F, p.RMA, T);
      return [eq('R = F + 2 · RMA + T/2'), `a) Nennmass ${p.F + 2 * p.RMA} mm, DCTG ${p.g}: ${eq(`T = ${fmt(T, 1)} mm`)}`, `b) ${eq(`R = ${p.F} mm + 2 · ${p.RMA} mm + ${fmt(T, 1)} mm : 2 = ${fmt(R, 1)} mm`)}`, 'Zeichnungsangabe im Tabellenbuch: «ISO 8062-3-DCTG 12-RMA 6 (RMAG H)».'];
    },
  }),

  task({
    id: 'ur11', karte: 'schwindmass', stufe: 2, familie: 'waswaere', src: TB('176'),
    title: 'Was wäre wenn: falsches Modell verwendet',
    gen: () => ({ q: rng(0, 1, 1), l: rng(200, 800, 50), o: mische(3) }),
    draw: (p) => B.modell({ l1: 'Modell für Stahlguss', l: p.q === 0 ? 'Teil aus GJL' : 'Teil aus Stahlguss' }),
    text: (p) => p.q === 0
      ? `Ein Modell wurde für Stahlguss (S = 2 %) gebaut. Die Giesserei giesst damit ein ${p.l} mm langes Teil aus Gusseisen mit Lamellengrafit (S = 1 %). Was passiert?`
      : `Ein Modell für Gusseisen mit Lamellengrafit (S = 1 %) wird für Stahlguss (S = 2 %) verwendet. Was passiert mit dem ${p.l} mm langen Teil?`,
    asks: (p) => {
      const L: [string, string][] = [
        ['Das Teil wird etwa 1 % zu lang', 'GJL schwindet weniger als das Modell erwartet. Es bleibt etwa 1 % zu gross.'],
        ['Das Teil wird etwa 1 % zu kurz', 'Stahlguss schwindet mehr als das Modell erwartet. Es wird etwa 1 % zu klein.'],
        ['Das Teil hat die richtige Länge', 'Nein: Jeder Gusswerkstoff hat ein eigenes Schwindmass.'],
      ];
      return [wahl('Folge', p.o, L[p.q][0], L.filter((_, i) => i !== p.q))];
    },
    tipps: () => ['Stahlguss schwindet 2 %, GJL nur 1 % (Tabellenbuch).', 'Das Modell ist für den grösseren bzw. kleineren Schwund gebaut.', 'Mehr Schwund als geplant: Teil zu klein. Weniger Schwund: Teil zu gross.'],
    loesung: (p) => {
      const l1 = modelllaenge(p.l, p.q === 0 ? 2 : 1), ist = l1 * (1 - (p.q === 0 ? 1 : 2) / 100);
      return [`Modell: ${eq(`l_1 = ${p.l} mm · 100 % : (100 % − ${p.q === 0 ? 2 : 1} %) = ${mm(l1)}`)}`, `Mit ${p.q === 0 ? '1' : '2'} % Schwund wird das Teil ${mm(ist)} statt ${p.l} mm lang: ${r(p.q === 0 ? 'etwa 1 % zu lang' : 'etwa 1 % zu kurz')}.`];
    },
  }),

  // ================= Karte verfahren: Giessverfahren =================
  task({
    id: 'ur12', karte: 'verfahren', stufe: 2, familie: 'begruenden', src: FK('99–102'),
    title: 'Giessverfahren wählen',
    gen: () => ({ i: rng(0, ANWENDUNG.length - 1, 1), o: mische(4) }),
    draw: () => B.sandform({ namen: false }),
    text: (p) => `Welches Form- und Giessverfahren passt am besten für ${ANWENDUNG[p.i][0]}?`,
    asks: (p) => [ausListe('Verfahren', p.o, VERF, ANWENDUNG[p.i][1])],
    tipps: () => ['Zuerst: Stückzahl (Einzelstück, Serie, grosse Serie) und Grösse.', 'Dünnwandig und kompliziert: Feingiessen (Stahl) oder Druckgiessen (NE-Metalle).', 'Einzelstück ohne Holzmodell: Vollformgiessen. Riesige Teile: Handformen.'],
    loesung: (p) => [`Richtig: ${r(VERF[ANWENDUNG[p.i][1]][0])}.`, VERF[ANWENDUNG[p.i][1]][1]],
  }),

  task({
    id: 'ur13', karte: 'verfahren', stufe: 2, familie: 'bild', src: `${FK('102')}, ${TB('176')}`,
    title: 'Warmkammer oder Kaltkammer?',
    gen: () => ({ i: rng(0, DRUCK_METALL.length - 1, 1), o: mische(2) }),
    draw: (p) => B.druckguss(DRUCK_METALL[p.i][1] === 'warm' ? 'kalt' : 'warm'),
    text: (p) => `Ein Gehäuse aus einer ${DRUCK_METALL[p.i][0]} soll druckgegossen werden. Welches Verfahren nimmst du?`,
    asks: (p) => {
      const w = DRUCK_METALL[p.i][1];
      const W: [string, string] = ['Warmkammerverfahren', 'Druckkammer in der Schmelze: für tief schmelzende Metalle wie Zn, Pb, Sn, Mg.'];
      const K: [string, string] = ['Kaltkammerverfahren', 'Schmelze wird eingefüllt: für Al und Cu (höhere Schmelztemperatur, greifen die Kammer an).'];
      return [w === 'warm' ? wahl('Verfahren', p.o, W[0], [K]) : wahl('Verfahren', p.o, K[0], [W])];
    },
    tipps: () => ['Warmkammer: Die Druckkammer steht dauernd in der Schmelze.', 'Das geht nur bei tief schmelzenden Metallen, die Kolben und Kammer nicht angreifen.', 'Tabellenbuch: Warmkammer Zn, Pb, Sn, Mg. Kaltkammer Cu, Al.'],
    loesung: (p) => [`Richtig: ${r(DRUCK_METALL[p.i][1] === 'warm' ? 'Warmkammerverfahren' : 'Kaltkammerverfahren')}.`, 'Das Bild zeigt das andere Verfahren. Warmkammer: Zn, Pb, Sn, Mg. Kaltkammer: Al, Cu.'],
    loesungsbild: (p) => B.druckguss(DRUCK_METALL[p.i][1]),
  }),

  task({
    id: 'ur14', karte: 'verfahren', stufe: 2, familie: 'kette', src: FK('101'),
    title: 'Ablauf beim Feingiessen',
    gen: () => ({ k: rng(0, 4, 1), o: mische(4) }),
    draw: () => B.traube(),
    text: (p) => {
      const S = ['Wachsmodelle spritzen', 'Traube zusammensetzen', 'Traube mit Keramik umhüllen', 'Wachs ausschmelzen', 'Form bei etwa 1000 °C brennen', 'heisse Form abgiessen'];
      return `Feingiessen (Wachsausschmelzverfahren). Welcher Schritt folgt direkt nach «${S[p.k]}»?`;
    },
    asks: (p) => {
      const S = ['Wachsmodelle spritzen', 'Traube zusammensetzen', 'Traube mit Keramik umhüllen', 'Wachs ausschmelzen', 'Form bei etwa 1000 °C brennen', 'heisse Form abgiessen'];
      const richtig = S[p.k + 1];
      const falsch = S.filter((_, i) => i !== p.k + 1 && i !== p.k).slice(0, 3).map((x) => [x, 'Dieser Schritt kommt an einer anderen Stelle.'] as [string, string]);
      return [wahl('nächster Schritt', p.o, richtig, falsch)];
    },
    tipps: () => ['Zuerst braucht es Modelle, dann eine Schale darum.', 'Das Wachs muss heraus, bevor das Metall hinein kann.', 'Gebrannt wird die Form, damit sie fest ist; abgegossen wird sie heiss.'],
    loesung: () => ['Reihenfolge: Wachsmodelle → Traube → Keramikschale (tauchen, besanden, trocknen) → Wachs ausschmelzen → brennen bei etwa 1000 °C → heiss abgiessen → Keramik entfernen, Teile abtrennen.', 'Vorteil: sehr komplizierte, dünnwandige Teile, gute Oberfläche, massgenau.'],
  }),

  task({
    id: 'ur15', karte: 'verfahren', stufe: 2, familie: 'begruenden', src: TB('176'),
    title: 'Verfahren nach Rauheit und Serie',
    gen: () => ({ q: rng(0, 2, 1), o: mische(4) }),
    draw: () => B.druckguss('kalt'),
    text: (p) => `Tabellenbuch, Form- und Giessverfahren: ${[
      'Kleine bis mittelgrosse Al-Teile, grosse Serie, dünne Wände, erreichbare Rauheit bis Ra 10 µm.',
      'Kleine Stahlguss-Teile, kompliziert, grosse Serie, Rauheit bis Ra 10 µm.',
      'Ein grosses Gussstück aus GJL, Kleinserie, Rauheit Ra 40 … 320 µm genügt.',
    ][p.q]} Welches Verfahren?`,
    asks: (p) => {
      const L: [string, string][] = [
        ['Druckgiessen', 'Druckgiessen: Ra 10 … 40 µm, nur NE-Metalle (Al, Cu, Zn, Mg), grosse Serien.'],
        ['Feingiessen', 'Feingiessen: Ra 10 … 80 µm, auch für Stahlguss (GS), komplizierte kleine Teile.'],
        ['Handformen', 'Handformen: alle Grössen, Ra 40 … 320 µm, teuer pro Stück, wenig massgenau.'],
        ['Maskenformen', 'Maskenformen: Ra 20 … 160 µm, kleine Teile, grosse Serien, hohe Formkosten.'],
      ];
      return [wahl('Verfahren', p.o, L[p.q][0], L.filter((_, i) => i !== p.q))];
    },
    tipps: () => ['Tabellenbuch: Spalten Anwendung, Gusswerkstoffe, Rauheit Ra.', 'Stahlguss geht nicht im Druckguss.', 'Grosse Einzelteile: Handformen.'],
    loesung: (p) => [`Richtig: ${r(['Druckgiessen', 'Feingiessen', 'Handformen'][p.q])}.`, 'Feinste Oberfläche: Druck- und Feingiessen (bis Ra 10 µm). Gröbste: Handformen.'],
  }),

  task({
    id: 'ur16', karte: 'verfahren', stufe: 1, familie: 'begruenden', src: FK('98–102'),
    title: 'Verlorene Form oder Dauerform?',
    gen: () => ({ i: rng(0, 9, 1), o: mische(2) }),
    draw: (p) => (p.i < 6 ? B.sandform({ namen: false }) : B.druckguss('kalt')),
    text: (p) => `Arbeitet «${['Handformen', 'Maschinenformen', 'Vakuumformen', 'Maskenformen', 'Feingiessen', 'Vollformgiessen', 'Druckgiessen', 'Kokillengiessen', 'Schleudergiessen', 'Stranggiessen'][p.i]}» mit einer verlorenen Form oder mit einer Dauerform?`,
    asks: (p) => {
      const V: [string, string] = ['verlorene Form', 'Sand-, Masken- und Keramikformen werden beim Entformen zerstört.'];
      const D: [string, string] = ['Dauerform', 'Druck-, Kokillen-, Schleuder- und Stranggiessen nutzen Formen aus Stahl.'];
      return [p.i < 6 ? wahl('Form', p.o, V[0], [D]) : wahl('Form', p.o, D[0], [V])];
    },
    tipps: () => ['Sand, Formmasken und Keramikschalen gehen beim Entformen kaputt.', 'Metallformen (Kokillen) halten viele Abgüsse aus.', 'Fachkunde: Gießen in verlorene Formen (mit Dauermodell oder verlorenem Modell) und Gießen in Dauerformen.'],
    loesung: (p) => [`Richtig: ${r(p.i < 6 ? 'verlorene Form' : 'Dauerform')}.`, 'Verlorene Formen: Hand-, Maschinen-, Vakuum-, Maskenformen, Feingiessen, Vollformgiessen. Dauerformen: Druck-, Kokillen-, Schleuder-, Stranggiessen.'],
  }),

  // ================= Karte gussfehler =================
  task({
    id: 'ur17', karte: 'gussfehler', stufe: 1, familie: 'bild', src: FK('103'),
    title: 'Gussfehler im Bild erkennen',
    gen: () => ({ i: rng(0, B.FEHLER.length - 1, 1), o: mische(4) }),
    draw: (p) => B.gussfehler(B.FEHLER[p.i]),
    text: () => 'Das Bild zeigt ein Gussstück im Schnitt (orange: Teilungsebene). Welcher Gussfehler ist zu sehen?',
    asks: (p) => [ausListe('Fehler', p.o, B.FEHLER.map((x) => [x, `${x}: ${FEHLER_URSACHE[x].ursache}`] as [string, string]), p.i)],
    tipps: () => ['Hohlraum an der dicksten Stelle: Lunker. Runde Bläschen: Gasblasen.', 'Ober- und Unterteil verschoben: versetzter Guss. Warzen an der Oberfläche: Schülpe.', 'Riss an der scharfen Ecke: Spannungsriss. Flache glatte Mulden mit Schlacke: Schlackeneinschluss.'],
    loesung: (p) => [`Richtig: ${r(B.FEHLER[p.i])}.`, FEHLER_URSACHE[B.FEHLER[p.i]].ursache],
    loesungsbild: (p) => B.gussfehler(B.FEHLER[p.i], { name: true }),
  }),

  task({
    id: 'ur18', karte: 'gussfehler', stufe: 2, familie: 'begruenden', src: FK('103'),
    title: 'Ursache: welcher Gussfehler?',
    gen: () => ({ i: rng(0, B.FEHLER.length - 1, 1), o: mische(4) }),
    draw: () => B.gussfehler(),
    text: (p) => `Ursache: «${FEHLER_URSACHE[B.FEHLER[p.i]].ursache}» Welcher Gussfehler entsteht?`,
    asks: (p) => [ausListe('Fehler', p.o, B.FEHLER.map((x) => [x, `${x}: ${FEHLER_URSACHE[x].ursache}`] as [string, string]), p.i)],
    tipps: () => ['Fehler beim Einformen: Schülpen, versetzter Guss.', 'Fehler beim Giessen und Erstarren: Schlacke, Gasblasen, Lunker, Seigerungen, Gussspannungen.', 'Lunker = Schwindungshohlraum.'],
    loesung: (p) => [`Richtig: ${r(B.FEHLER[p.i])}.`, `Abhilfe: ${FEHLER_URSACHE[B.FEHLER[p.i]].abhilfe}.`],
    loesungsbild: (p) => B.gussfehler(B.FEHLER[p.i], { name: true }),
  }),

  task({
    id: 'ur19', karte: 'gussfehler', stufe: 2, familie: 'waswaere', src: FK('103'),
    title: 'Gussfehler vermeiden',
    gen: () => ({ i: rng(0, B.FEHLER.length - 1, 1), o: mische(4) }),
    draw: (p) => B.gussfehler(B.FEHLER[p.i], { name: true }),
    text: (p) => `Im Gussstück wurde der Fehler «${B.FEHLER[p.i]}» gefunden. Was hilft beim nächsten Abguss am besten?`,
    asks: (p) => [ausListe('Abhilfe', p.o, B.FEHLER.map((x) => [FEHLER_URSACHE[x].abhilfe, `Das hilft gegen: ${x}.`] as [string, string]), p.i)],
    tipps: () => ['Zuerst die Ursache des Fehlers überlegen.', 'Lunker: Nachfliessen sichern. Gasblasen: Giesstemperatur.', 'Spannungen: gussgerecht konstruieren (gleiche Wanddicken, Radien).'],
    loesung: (p) => [`Richtig: ${r(FEHLER_URSACHE[B.FEHLER[p.i]].abhilfe)}.`, `Ursache: ${FEHLER_URSACHE[B.FEHLER[p.i]].ursache}`],
  }),

  task({
    id: 'ur20', karte: 'gussfehler', stufe: 3, familie: 'fehler', src: FK('103'),
    title: 'Fehler finden: Konstruktion für Guss',
    gen: () => ({ q: rng(0, 2, 1), o: mische(4) }),
    draw: () => B.gussfehler(),
    text: (p) => `Ein Konstrukteur zeichnet ein Gussteil. ${[
      'Die dicke Nabe ist rundum von dünnen Wänden umgeben. Der Speiser sitzt an einer dünnen Wand.',
      'Von 8 mm Wanddicke geht es mit einer scharfen Innenkante direkt auf 40 mm.',
      'Das Teil hat einen geschlossenen Hohlraum ohne Öffnung nach aussen.',
    ][p.q]} Welches Problem droht?`,
    asks: (p) => {
      const L: [string, string][] = [
        ['Lunker in der dicken Nabe', 'Die dünnen Wände erstarren zuerst. In die Nabe fliesst kein Metall nach.'],
        ['Spannungen und Risse', 'Ungleiche Wanddicken und scharfe Kanten behindern die Schwindung.'],
        ['Der Kern hat kein Kernlager', 'Ein Kern braucht Kernmarken, sonst kann man ihn nicht halten und nicht entfernen.'],
        ['Gasblasen an der Oberfläche', 'Gasblasen hängen von der Giesstemperatur ab, nicht von dieser Form.'],
      ];
      return [wahl('Problem', p.o, L[p.q][0], L.filter((_, i) => i !== p.q))];
    },
    tipps: () => ['Dicke Stellen erstarren zuletzt. Sie brauchen Nachschub vom Speiser.', 'Gussgerecht: gleichmässige Wände, Radien statt Kanten.', 'Hohlräume entstehen mit Kernen. Kerne liegen in Kernlagern.'],
    loesung: (p) => [`Richtig: ${r(['Lunker in der dicken Nabe', 'Spannungen und Risse', 'Der Kern hat kein Kernlager'][p.q])}.`, ['Speiser an die dickste Stelle setzen.', 'Übergänge mit Radien und allmählich ändern.', 'Öffnungen für die Kernmarken vorsehen (später eventuell verschliessen).'][p.q]],
  }),

  // ================= Karte kunststoff: Kunststoffe formen =================
  task({
    id: 'ur21', karte: 'kunststoff', stufe: 1, familie: 'begruenden', src: FK('104–109'),
    title: 'Formverfahren für Kunststoff wählen',
    gen: () => ({ i: rng(0, PRODUKTE.length - 1, 1), o: mische(4) }),
    draw: (p) => (PRODUKTE[p.i][1] === 3 ? B.spritzmaschine() : B.extruder()),
    text: (p) => `${PRODUKTE[p.i][0]}: Mit welchem Verfahren wird es hergestellt?`,
    asks: (p) => [ausListe('Verfahren', p.o, KV, PRODUKTE[p.i][1])],
    tipps: () => ['Endlose Stränge: Extrudieren. Folien: Blasextrudieren. Hohlkörper: Extrusionsblasen.', 'Komplizierte Formteile in grosser Zahl: Spritzgiessen.', 'Duroplaste: Formpressen. Grosse Teile aus Tafeln: Vakuumtiefziehen.'],
    loesung: (p) => [`Richtig: ${r(KV[PRODUKTE[p.i][1]][0])}.`, KV[PRODUKTE[p.i][1]][1]],
  }),

  task({
    id: 'ur22', karte: 'kunststoff', stufe: 2, familie: 'bild', src: FK('104'),
    title: 'Zonen der Extruderschnecke',
    gen: () => ({ z: rng(0, 2, 1), o: mische(3) }),
    draw: () => B.extruder({ nummern: true }),
    text: (p) => `Wie heisst die Zone ${p.z + 1} der Schnecke?`,
    asks: (p) => {
      const W: [string, string][] = [
        ['Einzugszone', 'Einzugszone: Granulat wird eingezogen, verdichtet, die Erwärmung beginnt.'],
        ['Kompressionszone', 'Kompressionszone: weiter erwärmen, verdichten, entgasen, kneten. Der Schneckenkern wird dicker.'],
        ['Meteringzone', 'Meteringzone: kneten und homogenisieren. Die Schmelze wird gleichmässig zur Düse gefördert.'],
      ];
      return [wahl('Zone', p.o, W[p.z][0], W.filter((_, i) => i !== p.z))];
    },
    tipps: () => ['Die Schnecke fördert vom Trichter (links) zur Düse (rechts).', 'Der Kern der Schnecke wird in der Mitte dicker: Dort wird verdichtet.', 'Dreizonenschnecke: Einzug – Kompression – Metering.'],
    loesung: (p) => [`Richtig: ${r(['Einzugszone', 'Kompressionszone', 'Meteringzone'][p.z])}.`, 'Danach presst die Schnecke die Schmelze durch die Profildüse. Der Strang wird in der Kalibrier- und Kühlstrecke fest.'],
    loesungsbild: () => B.extruder(),
  }),

  task({
    id: 'ur23', karte: 'kunststoff', stufe: 1, familie: 'bild', src: FK('105'),
    title: 'Baugruppen der Spritzgiessmaschine',
    gen: () => ({ nr: rng(0, 3, 1), o: mische(4) }),
    draw: () => B.spritzmaschine({ nummern: true }),
    text: (p) => `Wie heisst die Baugruppe mit der Nummer ${p.nr + 1}?`,
    asks: (p) => {
      const W: [string, string][] = [
        ['Schliesseinheit', 'Schliesseinheit: schliesst das Werkzeug und hält es gegen den Spritzdruck zu.'],
        ['Werkzeug', 'Werkzeug: zweiteilig, darin liegt die Kavität (Formhohlraum).'],
        ['Plastifiziereinheit', 'Plastifiziereinheit: Zylinder mit Schnecke, schmilzt und spritzt die Formmasse.'],
        ['Trichter', 'Trichter: Hier kommt das Granulat hinein.'],
      ];
      return [wahl('Baugruppe', p.o, W[p.nr][0], W.filter((_, i) => i !== p.nr))];
    },
    tipps: () => ['Links schliesst ein Hydraulikzylinder das Werkzeug.', 'In der Mitte: das zweiteilige Werkzeug.', 'Rechts: Zylinder mit Schnecke und Heizbändern, oben der Trichter.'],
    loesung: (p) => [`Richtig: ${r(['Schliesseinheit', 'Werkzeug', 'Plastifiziereinheit', 'Trichter'][p.nr])}.`, 'Fachkunde: Antriebseinheit, Plastifizier- und Spritzeinheit, Öffnungs- und Schliesseinheit mit zweiteiligem Werkzeug.'],
    loesungsbild: () => B.spritzmaschine(),
  }),

  task({
    id: 'ur24', karte: 'kunststoff', stufe: 2, familie: 'kette', src: `${FK('106')}, ${TB('392')}`,
    title: 'Arbeitsablauf beim Spritzgiessen',
    gen: () => ({ k: rng(0, ABLAUF.length - 2, 1), o: mische(4) }),
    draw: () => B.spritzmaschine(),
    text: (p) => `Spritzzyklus: Welcher Schritt folgt direkt nach «${ABLAUF[p.k]}»?`,
    asks: (p) => {
      const falsch = ABLAUF.filter((_, i) => i !== p.k + 1 && i !== p.k);
      const drei = [falsch[p.k % falsch.length], falsch[(p.k + 2) % falsch.length], falsch[(p.k + 4) % falsch.length]];
      return [wahl('nächster Schritt', p.o, ABLAUF[p.k + 1], drei.map((x) => [x, 'Dieser Schritt kommt an einer anderen Stelle im Zyklus.'] as [string, string]))];
    },
    tipps: () => ['Zuerst muss das Werkzeug zu sein, dann kommt die Düse heran.', 'Nach dem Einspritzen drückt die Schnecke Masse nach (Nachdruck) gegen die Schwindung.', 'Während das Teil kühlt, dosiert die Schnecke schon den nächsten Schuss.'],
    loesung: () => [`Zyklus: ${ABLAUF.join(' → ')} → wieder schliessen.`, 'Das Werkzeug öffnet erst, wenn das Teil fest genug ist.'],
  }),

  task({
    id: 'ur25', karte: 'kunststoff', stufe: 2, familie: 'waswaere', src: FK('107'),
    title: 'Was wäre wenn: Temperatur falsch',
    gen: () => ({ q: rng(0, 3, 1), o: mische(4) }),
    draw: () => B.spritzmaschine(),
    text: (p) => `Spritzgiessen eines Thermoplasts: ${['Die Schmelzetemperatur ist zu niedrig.', 'Die Schmelzetemperatur ist zu hoch.', 'Der Nachdruck wird zu früh abgeschaltet.', 'Der Plastifizierzylinder für einen Duroplast ist zu heiss (über 120 °C).'][p.q]} Was ist die Folge?`,
    asks: (p) => {
      const L: [string, string][] = [
        ['Das Werkzeug wird nicht ganz gefüllt', 'Zu kalte Schmelze fliesst schlecht: unvollständige Füllung.'],
        ['Die Formmasse wird geschädigt', 'Zu heisse Schmelze zersetzt den Kunststoff.'],
        ['Es entstehen Einfallstellen', 'Der Nachdruck gleicht die Schwindung aus. Ohne ihn fällt die Oberfläche ein.'],
        ['Die Masse vernetzt schon im Zylinder', 'Duroplaste dürfen erst im heissen Werkzeug (160 … 200 °C) vernetzen.'],
      ];
      return [wahl('Folge', p.o, L[p.q][0], L.filter((_, i) => i !== p.q))];
    },
    tipps: () => ['Die Schmelzetemperatur stellt die Fliessfähigkeit ein.', 'Der Nachdruck wirkt, bis der Anguss erstarrt ist.', 'Duroplast: Zylinder 80 … 120 °C, Werkzeug 160 … 200 °C (umgekehrt wie beim Thermoplast).'],
    loesung: (p) => [`Richtig: ${r(['unvollständige Füllung', 'Schädigung der Formmasse', 'Einfallstellen', 'Vernetzen im Zylinder'][p.q])}.`, 'Wichtigste Prozessparameter: Schmelzetemperatur, Werkzeugtemperatur, Einspritz- und Nachdruck.'],
  }),

  task({
    id: 'ur26', karte: 'kunststoff', stufe: 2, familie: 'begruenden', src: `${FK('104, 107')}, ${TB('394')}`,
    title: 'Thermoplast, Duroplast und Werkzeugarten',
    gen: () => ({ q: rng(0, 3, 1), o: mische(4) }),
    draw: () => B.formnest({ n: 4 }),
    text: (p) => ['Welche Kunststoffe verarbeitet man durch Extrudieren?', 'Welches Spritzgiesswerkzeug hat eine Zwischenplatte und zwei Trennebenen, damit der Anguss getrennt entformt wird?', 'Welches Werkzeug hat beheizte Düsen oder Verteilerkanäle, so dass kein Anguss erstarrt?', 'Welches Werkzeug ist die einfachste Bauform mit zwei Hälften und einer Trennebene?'][p.q],
    asks: (p) => {
      if (p.q === 0) return [wahl('Kunststoffe', p.o, 'Thermoplaste', [['Duroplaste', 'Duroplaste vernetzen beim Erwärmen. Man presst oder spritzt sie, extrudiert sie aber nicht.'], ['Duroplaste und Elastomere', 'Diese formt man durch Formpressen oder Spritzgiessen.'], ['Nur vernetzte Elastomere', 'Vernetzte Elastomere schmelzen nicht.']])];
      const L: [string, string][] = [
        ['3-Platten-Werkzeug', '3-Platten-Werkzeug: Zwischenplatte, zwei Trennebenen, Anguss wird abgerissen.'],
        ['Heisskanalwerkzeug', 'Heisskanalwerkzeug: beheizte Düsen und Kanäle, für hochwertige Formteile.'],
        ['2-Platten-Werkzeug', '2-Platten-Werkzeug: Normalwerkzeug, eine Trennebene.'],
        ['Etagenwerkzeug', 'Etagenwerkzeug: Formteile liegen hintereinander in mehreren Etagen.'],
      ];
      return [wahl('Werkzeug', p.o, L[p.q - 1][0], L.filter((_, i) => i !== p.q - 1))];
    },
    tipps: () => ['Thermoplaste schmelzen beim Erwärmen und werden beim Abkühlen wieder fest.', 'Tabellenbuch: Werkzeugarten nach Anzahl Platten und Trennebenen.', 'Heisskanal: Die Schmelze bleibt in den Kanälen flüssig.'],
    loesung: (p) => [`Richtig: ${r(['Thermoplaste', '3-Platten-Werkzeug', 'Heisskanalwerkzeug', '2-Platten-Werkzeug'][p.q])}.`, 'Kunststoff-Arten selbst: siehe Werkstofftechnik › Kunststoffe.'],
  }),

  // ================= Karte spritzzeit: Schwindung, Kühlzeit, Zyklus =================
  task({
    id: 'ur27', karte: 'spritzzeit', stufe: 1, familie: 'rechnen', src: `${RB('252')}, Beispiel`,
    title: 'Mass im Spritzgiesswerkzeug',
    gen: erst({ k: 2, S: 1.7, l: 50, s: 3 }, () => { const k = rng(0, KUNSTSTOFFE.length - 1, 1); return { k, S: KUNSTSTOFFE[k].S, l: rng(20, 200, 5), s: pick([1.5, 2, 2.5, 3, 4]) }; }),
    draw: (p) => B.modell({ kunst: true, l: `l = ${p.l} mm`, l1: 'l_1 = ?' }),
    text: (p) => `Eine Abdeckung aus ${KUNSTSTOFFE[p.k].name} (${KUNSTSTOFFE[p.k].kurz}) ist ${l(`l = ${p.l} mm`)} lang. Am Auge ist sie ${l(`${fmt(p.s)} mm`)} dick. Der Hersteller gibt ${v(`S = ${fmt(p.S)} %`)} an. Wie gross müssen im Werkzeug a) die Länge l_1 und b) die Tiefe am Auge sein?`,
    asks: (p) => [num('a) l_1', 'mm', modelllaenge(p.l, p.S), 3), num('b) Tiefe', 'mm', modelllaenge(p.s, p.S), 3)],
    fehler: (p) => fehlerOhneGleiche(asksVon('ur27', p), [{ ask: 0, v: p.l * (1 - p.S / 100), msg: 'Das Werkzeug muss grösser sein als das Formteil.' }]),
    tipps: () => ['Das Mass im Werkzeug ist 100 %. Das Formteil hat 100 % − S.', 'Gleiche Formel wie die Modelllänge beim Giessen.', 'Jedes Mass wird mit demselben Faktor 100 : (100 − S) vergrössert.'],
    loesung: (p) => [`${FOZ} ${eq('l_1 = l · 100 % : (100 % − S)')}`, `a) ${eq(`l_1 = ${p.l} mm · 100 % : (100 % − ${fmt(p.S)} %) = ${fmt(modelllaenge(p.l, p.S), 3)} mm`)}`, `b) ${eq(`l_1 = ${fmt(p.s)} mm · 100 % : (100 % − ${fmt(p.S)} %) = ${fmt(modelllaenge(p.s, p.S), 3)} mm`)}`, 'Rechenbuch: PE, 50 mm → 50,865 mm; 3 mm → 3,052 mm. Gemessen wird das Formteil erst nach 16 h.'],
  }),

  task({
    id: 'ur28', karte: 'spritzzeit', stufe: 2, familie: 'rechnen', src: `${RB('256')}, Nr. 1`,
    title: 'Deckel aus verschiedenen Kunststoffen',
    gen: erst({ k: 0, d: 20, s: 1.5 }, () => ({ k: rng(0, KUNSTSTOFFE.length - 1, 1), d: rng(15, 120, 5), s: pick([1, 1.5, 2, 2.5, 3]) })),
    draw: (p) => B.formnest({ n: 1, d: `⌀${p.d}` }),
    text: (p) => `Die Kavität für einen runden Deckel ${l(`d = ${p.d} mm`)}, ${l(`s = ${fmt(p.s)} mm`)} dick, wird berechnet. Formmasse: ${KUNSTSTOFFE[p.k].name}. Bestimme a) das Schwindmass aus der Tabelle (Rechenbuch), b) den Durchmesser und c) die Dicke der Kavität.`,
    asks: (p) => { const S = KUNSTSTOFFE[p.k].S; return [ganz('a) S', S, '%', 2), num('b) d_1', 'mm', modelllaenge(p.d, S), 3), num('c) s_1', 'mm', modelllaenge(p.s, S), 3)]; },
    tipps: () => ['Rechenbuch-Tabelle: PA 1,3 %, PS 0,45 %, PE 1,6 %, PP 1,5 %, PVC 0,6 %.', 'l_1 = l · 100 % : (100 % − S)', 'Für Durchmesser und Dicke dieselbe Formel.'],
    loesung: (p) => {
      const S = KUNSTSTOFFE[p.k].S;
      return [`${FOZ} ${eq('l_1 = l · 100 % : (100 % − S)')}`, `a) ${KUNSTSTOFFE[p.k].name}: ${eq(`S = ${fmt(S)} %`)}`, `b) ${eq(`d_1 = ${p.d} mm · 100 % : (100 % − ${fmt(S)} %) = ${fmt(modelllaenge(p.d, S), 3)} mm`)}`, `c) ${eq(`s_1 = ${fmt(p.s)} mm · 100 % : (100 % − ${fmt(S)} %) = ${fmt(modelllaenge(p.s, S), 3)} mm`)}`, 'Achtung: Für PE nennt die Tabelle 1,6 %, das Beispiel und das Tabellenbuch 1,7 %.'];
    },
  }),

  task({
    id: 'ur29', karte: 'spritzzeit', stufe: 1, familie: 'rechnen', src: `${RB('253')}, Beispiel; ${TB('395')}`,
    title: 'Kühlzeit überschlagen',
    gen: erst({ s: 3 }, () => ({ s: pick([1, 1.5, 2, 2.5, 3, 3.5, 4]) })),
    draw: (p) => B.kuehlDiagramm({ s: p.s }),
    text: (p) => `Ein Formteil ist an der dicksten Stelle ${l(`s = ${fmt(p.s)} mm`)} dick. Wie lange muss gekühlt werden, wenn die Werkzeugtemperatur a) unter 60 °C und b) über 60 °C liegt?`,
    asks: (p) => [num('a) t_K', 's', kuehlzeit(p.s), 1), num('b) t_K', 's', kuehlzeit(p.s, true), 1)],
    fehler: (p) => fehlerOhneGleiche(asksVon('ur29', p), [{ ask: 0, v: p.s * (1 + 2) * p.s, msg: 'Klammer zuerst: 1 + 2 · s, nicht (1 + 2) · s.' }, { ask: 0, v: 1 + 2 * p.s, msg: 'Mit s malnehmen: t_K = s · (1 + 2 · s).' }]),
    tipps: () => ['Werkzeug bis 60 °C: t_K = s · (1 + 2 · s), s in mm, t_K in s.', 'Werkzeug über 60 °C: 1,3-mal so lang.', 'Die dickste Stelle des Formteils zählt.'],
    loesung: (p) => [`${FOZ} ${eq('t_K = s · (1 + 2 · s)')}`, `a) ${eq(`t_K = ${fmt(p.s)} · (1 + 2 · ${fmt(p.s)}) = ${fmt(kuehlzeit(p.s), 1)} s`)}`, `b) ${eq(`t_K = 1,3 · ${fmt(kuehlzeit(p.s), 1)} s = ${fmt(kuehlzeit(p.s, true), 1)} s`)}`, 'Rechenbuch: s = 3 mm → 21 s bzw. 27,3 s.'],
    loesungsbild: (p) => B.kuehlDiagramm({ s: p.s, zeige: true }),
  }),

  task({
    id: 'ur30', karte: 'spritzzeit', stufe: 2, familie: 'rechnen', src: `${RB('256')}, Nr. 5`,
    title: 'Nachdruckzeit und Zykluszeit',
    gen: erst({ s: 2, ts: 1, te: 2, to: 0.8, ta: 1.4 }, () => ({ s: pick([1, 1.5, 2, 2.5, 3]), ts: pick([0.8, 1, 1.2]), te: pick([1, 1.5, 2, 3]), to: pick([0.6, 0.8, 1]), ta: pick([1, 1.4, 2]) })),
    draw: (p) => B.zyklus([{ name: 'schliessen', t: p.ts }, { name: 'einspritzen', t: p.te }, { name: 'Nachdruck', t: nachdruckzeit(kuehlzeit(p.s)) }, { name: 'Restkühlzeit', t: kuehlzeit(p.s) - nachdruckzeit(kuehlzeit(p.s)) }, { name: 'öffnen', t: p.to }, { name: 'auswerfen', t: p.ta }], { frage: 2 }),
    text: (p) => `Formteil ${l(`s = ${fmt(p.s)} mm`)}, Werkzeug etwa 30 °C. Zeiten: schliessen ${fmt(p.ts)} s, einspritzen ${fmt(p.te)} s, öffnen ${fmt(p.to)} s, auswerfen ${fmt(p.ta)} s. Dosiert wird während der Restkühlzeit. Berechne a) die Kühlzeit t_K, b) die Nachdruckzeit t_p (1/3 der Kühlzeit) und c) die Zykluszeit.`,
    asks: (p) => { const tK = kuehlzeit(p.s); return [num('a) t_K', 's', tK, 1), num('b) t_p', 's', nachdruckzeit(tK), 2), num('c) Zyklus', 's', zykluszeit(p.ts, p.te, tK, p.to, p.ta), 1)]; },
    fehler: (p) => { const tK = kuehlzeit(p.s); return fehlerOhneGleiche(asksVon('ur30', p), [{ ask: 2, v: p.ts + p.te + nachdruckzeit(tK) + p.to + p.ta, msg: 'Die ganze Kühlzeit t_K = t_p + t_RK gehört in den Zyklus, nicht nur der Nachdruck.' }]); },
    tipps: () => ['t_K = s · (1 + 2 · s), Werkzeug unter 60 °C.', 't_p ≈ t_K : 3. Die Restkühlzeit ist der Rest: t_RK = t_K − t_p.', 'Zyklus = schliessen + einspritzen + t_K + öffnen + auswerfen.'],
    loesung: (p) => {
      const tK = kuehlzeit(p.s), z = zykluszeit(p.ts, p.te, tK, p.to, p.ta);
      return [`${FOZ} ${eq('t_K = t_p + t_RK')}`, `a) ${eq(`t_K = ${fmt(p.s)} · (1 + 2 · ${fmt(p.s)}) = ${fmt(tK, 1)} s`)}`, `b) ${eq(`t_p = ${fmt(tK, 1)} s : 3 = ${fmt(tK / 3, 2)} s`)}`, `c) ${eq(`Zyklus = ${fmt(p.ts)} s + ${fmt(p.te)} s + ${fmt(tK, 1)} s + ${fmt(p.to)} s + ${fmt(p.ta)} s = ${fmt(z, 1)} s`)}`, 'Annahme wie im Tabellenbuch: Das Dosieren läuft während der Restkühlzeit und verlängert den Zyklus nicht.'];
    },
  }),

  task({
    id: 'ur31', karte: 'spritzzeit', stufe: 3, familie: 'umgekehrt',
    title: 'Umgekehrt: Wie dick darf die Wand sein?',
    gen: () => ({ t: pick([6, 10, 15, 21, 28, 36]), heiss: pick([false, true]) }),
    draw: (p) => B.kuehlDiagramm({ heiss: p.heiss }),
    text: (p) => `Für einen schnellen Zyklus darf die Kühlzeit höchstens ${v(`t_K = ${p.t} s`)} betragen. Werkzeugtemperatur ${p.heiss ? 'über' : 'unter'} 60 °C. Wie dick darf die dickste Stelle des Formteils höchstens sein?`,
    asks: (p) => [num('s', 'mm', dickeAusKuehlzeit(p.t, p.heiss), 2)],
    tipps: (p) => [`t_K = ${p.heiss ? '1,3 · ' : ''}s · (1 + 2 · s) nach s auflösen.`, `Quadratische Gleichung: 2 · s² + s − ${p.heiss ? `${p.t} : 1,3` : p.t} = 0.`, 's = (−1 + √(1 + 8 · t)) : 4, mit t = t_K (oder t_K : 1,3 über 60 °C). Oder im Diagramm ablesen.'],
    loesung: (p) => {
      const t = p.heiss ? p.t / 1.3 : p.t, s = dickeAusKuehlzeit(p.t, p.heiss);
      return [`${FOZ} ${eq('t_K = s · (1 + 2 · s)')}`, `${p.heiss ? `${eq(`t = ${p.t} s : 1,3 = ${fmt(t, 2)} s`)}. ` : ''}${eq(`2 · s² + s − ${fmt(t, 2)} = 0`)}`, eq(`s = (−1 + √(1 + 8 · ${fmt(t, 2)})) : 4 = ${fmt(s, 2)} mm`), `Probe: ${eq(`t_K = ${p.heiss ? '1,3 · ' : ''}${fmt(s, 2)} · (1 + 2 · ${fmt(s, 2)}) = ${fmt(kuehlzeit(s, p.heiss), 1)} s`)}`];
    },
    loesungsbild: (p) => B.kuehlDiagramm({ s: dickeAusKuehlzeit(p.t, p.heiss), heiss: p.heiss, zeige: true }),
  }),

  task({
    id: 'ur32', karte: 'spritzzeit', stufe: 2, familie: 'schaetzen',
    title: 'Kopfrechnen: doppelte Wanddicke',
    gen: () => ({ s: pick([1, 1.5, 2, 2.5]), o: mische(4) }),
    draw: (p) => B.kuehlDiagramm({ s: p.s }),
    text: (p) => `Ein Konstrukteur verdoppelt die Wanddicke von ${fmt(p.s)} mm auf ${fmt(2 * p.s)} mm. Wie verändert sich die Kühlzeit ungefähr?`,
    asks: (p) => [wahl('Kühlzeit', p.o, 'etwa 3- bis 4-mal so lang', [
      ['etwa doppelt so lang', 'Die Dicke steht in t_K = s · (1 + 2 · s) fast im Quadrat.'],
      ['etwa 8-mal so lang', 'So stark wächst sie nicht: nicht hoch drei.'],
      ['etwa gleich lang', 'Dicke Wände brauchen viel länger zum Abkühlen.'],
    ])],
    tipps: (p) => [`Rechne t_K für ${fmt(p.s)} mm und für ${fmt(2 * p.s)} mm.`, 't_K = s · (1 + 2 · s): Der Teil 2 · s² wächst im Quadrat.', 'Doppelte Dicke: fast vierfache Kühlzeit.'],
    loesung: (p) => [eq(`t_K = ${fmt(p.s)} · (1 + 2 · ${fmt(p.s)}) = ${fmt(kuehlzeit(p.s), 1)} s`), eq(`t_K = ${fmt(2 * p.s)} · (1 + 2 · ${fmt(2 * p.s)}) = ${fmt(kuehlzeit(2 * p.s), 1)} s`), `Verhältnis ${fmt(kuehlzeit(2 * p.s) / kuehlzeit(p.s), 2)}: ${r('etwa 3- bis 4-mal so lang')}. Darum: Kunststoffteile mit dünnen, gleichmässigen Wänden konstruieren.`],
  }),

  // ================= Karte spritzkraft: Dosierung und Kräfte =================
  task({
    id: 'ur33', karte: 'spritzkraft', stufe: 2, familie: 'rechnen', src: `${RB('254')}, Beispiel; ${TB('396')}`,
    title: 'Spritzvolumen, Spritzmasse, Dosierweg',
    gen: erst({ n: 3, d: 10, h: 1.2, rho: 0.92, ang: 25, VP: 3.5, QD: 0.71 }, () => ({ n: pick([2, 4, 6, 8]), d: rng(8, 40, 2), h: pick([1, 1.2, 1.5, 2, 2.5]), rho: pick([0.91, 0.92, 1.05, 1.14, 1.38]), ang: pick([15, 20, 25, 30]), VP: pick([2.5, 3.5, 5]), QD: pick([0.5, 0.71, 1.2]) })),
    draw: (p) => B.formnest({ n: p.n, d: `⌀${p.d}` }),
    text: (p) => `In einem Schuss entstehen ${p.n} zylindrische Chips, ${l(`d = ${p.d} mm`)}, ${l(`h = ${fmt(p.h)} mm`)}, ${v(`ρ = ${fmt(p.rho)} g/cm³`)}. Anguss ${p.ang} % des Formteilvolumens, Massepolster ${v(`V_P = ${fmt(p.VP)} cm³`)}, Dosierstrom ${v(`Q_D = ${fmt(p.QD)} cm³/mm`)}. Berechne a) V_FT, b) V_S, c) m_S, d) V_D und e) den Dosierweg L_D.`,
    asks: (p) => {
      const VFT = zylVolumen(p.d, p.h), VS = spritzvolumen(p.n, VFT, p.n * VFT * p.ang / 100), VD = dosiervolumen(VS, p.VP);
      return [num('a) V_FT', 'cm³', VFT, 4), num('b) V_S', 'cm³', VS, 3), num('c) m_S', 'g', masse(p.rho, VS), 3), num('d) V_D', 'cm³', VD, 3), num('e) L_D', 'mm', dosierweg(VD, p.QD), 2)];
    },
    fehler: (p) => { const VFT = zylVolumen(p.d, p.h), VS = spritzvolumen(p.n, VFT, p.n * VFT * p.ang / 100); return fehlerOhneGleiche(asksVon('ur33', p), [
      { ask: 0, v: VFT * 1000, msg: 'In cm³ umrechnen: 1 cm³ = 1000 mm³.' },
      { ask: 3, v: VS + p.VP, msg: 'Zuschlag 1,25 für den Dichteunterschied Schmelze – Formteil vergessen.' },
    ]); },
    tipps: () => ['V_FT = π · d² : 4 · h, in cm³ (durch 1000).', 'V_S = n · V_FT + V_A, m_S = ρ · V_S.', 'V_D = 1,25 · V_S + V_P, L_D = V_D : Q_D.'],
    loesung: (p) => {
      const VFT = zylVolumen(p.d, p.h), VA = p.n * VFT * p.ang / 100, VS = spritzvolumen(p.n, VFT, VA), VD = dosiervolumen(VS, p.VP);
      return [eq('V_S = n · V_FT + V_A'), `a) ${eq(`V_FT = π · (${p.d} mm)² : 4 · ${fmt(p.h)} mm = ${fmt(VFT * 1000, 2)} mm³ = ${fmt(VFT, 4)} cm³`)}`, `b) ${eq(`V_S = ${p.n} · ${fmt(VFT, 4)} cm³ + ${p.ang} % · ${p.n} · ${fmt(VFT, 4)} cm³ = ${fmt(VS, 3)} cm³`)}`, `c) ${eq(`m_S = ρ · V_S = ${fmt(p.rho)} g/cm³ · ${fmt(VS, 3)} cm³ = ${fmt(masse(p.rho, VS), 3)} g`)}`, `d) ${eq(`V_D = 1,25 · ${fmt(VS, 3)} cm³ + ${fmt(p.VP)} cm³ = ${fmt(VD, 3)} cm³`)}`, `e) ${eq(`L_D = V_D : Q_D = ${fmt(VD, 3)} cm³ : ${fmt(p.QD)} cm³/mm = ${fmt(dosierweg(VD, p.QD), 2)} mm`)}`, 'Rechenbuch: 3 Chips ⌀10 × 1,2 → V_S 0,354 cm³, m_S 0,326 g, V_D 3,943 cm³, L_D 5,55 mm.'];
    },
  }),

  task({
    id: 'ur34', karte: 'spritzkraft', stufe: 2, familie: 'umgekehrt', src: `${RB('256')}, Nr. 4`,
    title: 'Dosierweg aus der gewogenen Masse',
    gen: erst({ k: 4, m: 60, mp: 20, QD: 0.71 }, () => ({ k: rng(0, KUNSTSTOFFE.length - 1, 1), m: rng(20, 150, 5), mp: pick([5, 10, 15, 20]), QD: pick([0.71, 1, 1.5]) })),
    draw: (p) => B.spritzmaschine(),
    text: (p) => `Der ganze Spritzling (Formteile und Anguss) aus ${KUNSTSTOFFE[p.k].name} (${v(`ρ = ${fmt(KUNSTSTOFFE[p.k].rho)} g/cm³`)}) wiegt ${p.m} g. Massepolster ${p.mp} g, Zuschlag für den Dichteunterschied 25 %, Dosierstrom ${v(`Q_D = ${fmt(p.QD)} cm³/mm`)}. Berechne a) das Spritzvolumen V_S, b) das Polstervolumen V_P, c) das Dosiervolumen V_D und d) den Dosierweg L_D.`,
    asks: (p) => {
      const rho = KUNSTSTOFFE[p.k].rho, VS = p.m / rho, VP = p.mp / rho, VD = dosiervolumen(VS, VP);
      return [num('a) V_S', 'cm³', VS, 2), num('b) V_P', 'cm³', VP, 2), num('c) V_D', 'cm³', VD, 2), num('d) L_D', 'mm', dosierweg(VD, p.QD), 1)];
    },
    fehler: (p) => { const rho = KUNSTSTOFFE[p.k].rho; return fehlerOhneGleiche(asksVon('ur34', p), [{ ask: 0, v: p.m * rho, msg: 'V = m : ρ (geteilt, nicht mal).' }]); },
    tipps: () => ['m = ρ · V, also V = m : ρ.', 'Das Polster auch in cm³ umrechnen.', 'V_D = 1,25 · V_S + V_P, L_D = V_D : Q_D.'],
    loesung: (p) => {
      const rho = KUNSTSTOFFE[p.k].rho, VS = p.m / rho, VP = p.mp / rho, VD = dosiervolumen(VS, VP);
      return [eq('V_D = 1,25 · V_S + V_P'), `a) ${eq(`V_S = m : ρ = ${p.m} g : ${fmt(rho)} g/cm³ = ${fmt(VS, 2)} cm³`)}`, `b) ${eq(`V_P = ${p.mp} g : ${fmt(rho)} g/cm³ = ${fmt(VP, 2)} cm³`)}`, `c) ${eq(`V_D = 1,25 · ${fmt(VS, 2)} cm³ + ${fmt(VP, 2)} cm³ = ${fmt(VD, 2)} cm³`)}`, `d) ${eq(`L_D = ${fmt(VD, 2)} cm³ : ${fmt(p.QD)} cm³/mm = ${fmt(dosierweg(VD, p.QD), 1)} mm`)}`];
    },
  }),

  task({
    id: 'ur35', karte: 'spritzkraft', stufe: 1, familie: 'rechnen', src: `${RB('255')}, Beispiel`,
    title: 'Auftriebskraft und Zuhaltekraft',
    gen: erst({ n: 3, d: 10, fak: 1.25, j: 1.25, pw: 1200 }, () => ({ n: pick([2, 4, 6, 8]), d: rng(10, 60, 5), fak: pick([1.15, 1.2, 1.25, 1.3]), j: pick([1.15, 1.2, 1.25, 1.3]), pw: rng(600, 1500, 100) })),
    draw: (p) => B.formnest({ n: p.n, d: `⌀${p.d}`, kraefte: true, pw: `p_W = ${p.pw} bar` }),
    text: (p) => `In einem Schuss entstehen ${p.n} runde Chips ${l(`d = ${p.d} mm`)}. Faktor für die Verteilerkanäle ${fmt(p.fak)}, Sicherheit ${fmt(p.j)}, Werkzeuginnendruck ${fk(`p_W = ${fmt(p.pw)} bar`)}. Berechne a) die projizierte Fläche A, b) die Auftriebskraft F_A und c) die Zuhaltekraft F_Z.`,
    asks: (p) => { const A = projFlaeche(p.n, kreisCm2(p.d), p.fak), FA = auftrieb(p.pw, A); return [num('a) A', 'cm²', A, 2), num('b) F_A', 'kN', FA, 1), num('c) F_Z', 'kN', zuhaltekraft(FA, p.j), 1)]; },
    fehler: (p) => { const A = projFlaeche(p.n, kreisCm2(p.d), p.fak); return fehlerOhneGleiche(asksVon('ur35', p), [
      { ask: 1, v: (p.pw * A) / 1000, msg: '1 bar = 10 N/cm². Mal 10 vergessen.' },
      { ask: 1, v: p.pw * 10 * A, msg: 'Ergebnis in kN: durch 1000.' },
    ]); },
    tipps: () => ['Projizierte Fläche eines runden Teils: A_p = π · d² : 4 (in cm²).', 'A = n · A_p · Faktor. F_A = p_W · A mit 1 bar = 10 N/cm².', 'F_Z = F_A · j'],
    loesung: (p) => {
      const Ap = kreisCm2(p.d), A = projFlaeche(p.n, Ap, p.fak), FA = auftrieb(p.pw, A), FZ = zuhaltekraft(FA, p.j);
      return [eq('F_A = p_W · A'), `a) ${eq(`A = ${p.n} · π · (${fmt(p.d / 10)} cm)² : 4 · ${fmt(p.fak)} = ${fmt(A, 2)} cm²`)}`, `b) ${eq(`F_A = ${fmt(p.pw)} · 10 N/cm² · ${fmt(A, 2)} cm² = ${fmt(FA * 1000, 0)} N = ${fmt(FA, 1)} kN`)}`, `c) ${eq(`F_Z = F_A · j = ${fmt(FA, 1)} kN · ${fmt(p.j)} = ${fmt(FZ, 1)} kN`)}`, 'Rechenbuch: 3 Chips ⌀10 → A 2,95 cm², F_A 35,4 kN, F_Z 44,25 kN ≈ 45 kN.'];
    },
  }),

  task({
    id: 'ur36', karte: 'spritzkraft', stufe: 2, familie: 'rechnen', src: `${RB('256')}, Nr. 2`,
    title: 'Projizierte Fläche mit Angiesskanälen',
    gen: erst({ D: 50, dk: 2, lk: 30 }, () => ({ D: rng(30, 90, 5), dk: pick([2, 3, 4]), lk: rng(20, 60, 5) })),
    draw: (p) => B.formnest({ n: 2, d: `⌀${p.D}`, kanal: `⌀${p.dk} × ${p.lk}` }),
    text: (p) => `Ein Werkzeug für Becher (oben aussen ${l(`⌀${p.D} mm`)}) hat zwei Kavitäten. Die beiden Verteilerkanäle haben ${l(`d = ${p.dk} mm`)} und sind vom Anguss bis zum Anschnitt je ${l(`${p.lk} mm`)} lang. Berechne a) die projizierte Fläche eines Bechers, b) die projizierte Fläche eines Kanals und c) die gesamte projizierte Fläche.`,
    asks: (p) => { const Apn = kreisCm2(p.D), Apa = (p.dk * p.lk) / 100; return [num('a) A_pn', 'cm²', Apn, 2), num('b) A_pa', 'cm²', Apa, 2), num('c) A_p', 'cm²', 2 * Apn + 2 * Apa, 2)]; },
    tipps: () => ['Der Becher wird von oben gesehen: Kreis mit dem grössten Durchmesser.', 'Ein runder Kanal von oben ist ein Rechteck: d · Länge.', 'Tabellenbuch: A_p = n · A_pn + A_pa.'],
    loesung: (p) => {
      const Apn = kreisCm2(p.D), Apa = (p.dk * p.lk) / 100;
      return [eq('A_p = n · A_pn + A_pa'), `a) ${eq(`A_pn = π · (${fmt(p.D / 10)} cm)² : 4 = ${fmt(Apn, 2)} cm²`)}`, `b) ${eq(`A_pa = ${fmt(p.dk / 10)} cm · ${fmt(p.lk / 10)} cm = ${fmt(Apa, 2)} cm²`)} je Kanal`, `c) ${eq(`A_p = 2 · ${fmt(Apn, 2)} cm² + 2 · ${fmt(Apa, 2)} cm² = ${fmt(2 * Apn + 2 * Apa, 2)} cm²`)}`, 'Der kleine Anguss in der Mitte steht senkrecht zur Trennebene und wird hier nicht gezählt.'];
    },
  }),

  task({
    id: 'ur37', karte: 'spritzkraft', stufe: 2, familie: 'rechnen', src: `${RB('256')}, Nr. 6; ${TB('396')}`,
    title: 'Zuhaltekraft mit Zuschlägen',
    gen: erst({ n: 2, Apn: 20, pw: 1000, z1: 15, z2: 15 }, () => ({ n: pick([1, 2, 4]), Apn: rng(5, 40, 1), pw: rng(500, 1500, 100), z1: pick([10, 15, 20, 25]), z2: pick([15, 20, 25, 30]) })),
    draw: (p) => B.formnest({ n: p.n, kraefte: true, pw: `p_W = ${p.pw} bar` }),
    text: (p) => `Spritzgiessen von ${p.n} Bechern, projizierte Fläche je Becher ${l(`${p.Apn} cm²`)}, Spritzdruck ${fk(`${fmt(p.pw)} bar`)}. Für den Anguss werden ${p.z1} % und als Sicherheit weitere ${p.z2} % zugeschlagen. Berechne a) die Fläche mit Anguss, b) die Auftriebskraft und c) die Zuhaltekraft.`,
    asks: (p) => { const A = projFlaeche(p.n, p.Apn, 1 + p.z1 / 100), FA = auftrieb(p.pw, A); return [num('a) A', 'cm²', A, 2), num('b) F_A', 'kN', FA, 1), num('c) F_Z', 'kN', zuhaltekraft(FA, 1 + p.z2 / 100), 1)]; },
    tipps: () => ['15 % Zuschlag heisst Faktor 1,15.', 'F_A = p_W · A, 1 bar = 10 N/cm².', 'F_Z = F_A · j'],
    loesung: (p) => {
      const A = projFlaeche(p.n, p.Apn, 1 + p.z1 / 100), FA = auftrieb(p.pw, A), FZ = zuhaltekraft(FA, 1 + p.z2 / 100);
      return [eq('F_Z = F_A · j'), `a) ${eq(`A = ${p.n} · ${p.Apn} cm² · ${fmt(1 + p.z1 / 100)} = ${fmt(A, 2)} cm²`)}`, `b) ${eq(`F_A = ${fmt(p.pw)} · 10 N/cm² · ${fmt(A, 2)} cm² = ${fmt(FA, 1)} kN`)}`, `c) ${eq(`F_Z = ${fmt(FA, 1)} kN · ${fmt(1 + p.z2 / 100)} = ${fmt(FZ, 1)} kN`)}`, 'Eine viel grössere Zuhaltekraft belastet das Werkzeug unnötig.'];
    },
  }),

  task({
    id: 'ur38', karte: 'spritzkraft', stufe: 3, familie: 'umgekehrt',
    title: 'Umgekehrt: Wie viele Kavitäten schafft die Maschine?',
    gen: () => { for (;;) { const p = { FZ: pick([250, 400, 600, 800, 1000]), d: rng(30, 90, 5), pw: rng(600, 1200, 100), j: pick([1.2, 1.25, 1.3]), fak: 1.2 }; const n = maxKavitaeten(p.FZ, p.j, p.pw, kreisCm2(p.d), p.fak); if (n >= 1 && n <= 12) return p; } },
    draw: (p) => B.formnest({ n: Math.min(maxKavitaeten(p.FZ, p.j, p.pw, kreisCm2(p.d), p.fak), 8), kraefte: true, d: `⌀${p.d}` }),
    text: (p) => `Eine Spritzgiessmaschine hat höchstens ${fk(`F_Z = ${p.FZ} kN`)} Zuhaltekraft. Runde Deckel ${l(`⌀${p.d} mm`)}, Werkzeuginnendruck ${fmt(p.pw)} bar, Faktor Verteilerkanäle ${fmt(p.fak)}, Sicherheit ${fmt(p.j)}. Wie viele Kavitäten darf das Werkzeug höchstens haben?`,
    asks: (p) => [ganz('n', maxKavitaeten(p.FZ, p.j, p.pw, kreisCm2(p.d), p.fak), 'Kavitäten')],
    fehler: (p) => { const n = maxKavitaeten(p.FZ, p.j, p.pw, kreisCm2(p.d), p.fak); return [{ ask: 0, v: n + 1, msg: 'Abrunden: Mit einer Kavität mehr reicht die Zuhaltekraft nicht.' }]; },
    tipps: () => ['Zuerst die Zuhaltekraft für eine Kavität rechnen.', 'F_Z1 = p_W · 10 N/cm² · A_p · Faktor · j', 'n = F_Z,max : F_Z1, immer abrunden.'],
    loesung: (p) => {
      const Ap = kreisCm2(p.d), F1 = zuhaltekraft(auftrieb(p.pw, Ap * p.fak), p.j), n = maxKavitaeten(p.FZ, p.j, p.pw, Ap, p.fak);
      return [eq('F_Z = p_W · A · j'), eq(`A_p = π · (${fmt(p.d / 10)} cm)² : 4 = ${fmt(Ap, 2)} cm²`), eq(`F_Z1 = ${fmt(p.pw)} · 10 N/cm² · ${fmt(Ap, 2)} cm² · ${fmt(p.fak)} · ${fmt(p.j)} = ${fmt(F1, 1)} kN`), `${eq(`n = ${p.FZ} kN : ${fmt(F1, 1)} kN = ${fmt(p.FZ / F1, 2)}`)} → abrunden: ${r(`${n} Kavitäten`)}.`];
    },
  }),

  task({
    id: 'ur39', karte: 'spritzkraft', stufe: 2, familie: 'fehler', src: `${TB('396')}, Beispiel`,
    title: 'Fehler finden: Zuhaltekraft gerechnet',
    gen: erst({ pw: 1200, Ap: 12.3, j: 1.3, q: 0, o: mische(4) }, () => ({ pw: rng(800, 1500, 100), Ap: rng(5, 40, 0.1), j: pick([1.2, 1.25, 1.3]), q: rng(0, 2, 1), o: mische(4) })),
    draw: (p) => B.formnest({ n: 2, kraefte: true, pw: `p_W = ${p.pw} bar` }),
    text: (p) => {
      const FA = auftrieb(p.pw, p.Ap);
      const falsch = [`F_A = ${fmt(p.pw)} bar · ${fmt(p.Ap)} cm² = ${fmt(p.pw * p.Ap / 1000, 2)} kN`, `F_Z = F_A : j = ${fmt(FA, 1)} kN : ${fmt(p.j)} = ${fmt(FA / p.j, 1)} kN`, `F_A = ${fmt(p.pw)} · 10 N/cm² · ${fmt(p.Ap)} cm² = ${fmt(FA * 1000, 0)} kN`][p.q];
      return `Polypropylen, ${fk(`p_W = ${fmt(p.pw)} bar`)}, projizierte Fläche ${l(`A_p = ${fmt(p.Ap)} cm²`)}, j = ${fmt(p.j)}. Ein Lernender schreibt: «${falsch}». Was ist falsch?`;
    },
    asks: (p) => {
      const L: [string, string][] = [
        ['bar nicht in N/cm² umgerechnet', '1 bar = 10 N/cm². Ohne diesen Faktor wird F_A zehnmal zu klein.'],
        ['Sicherheit geteilt statt mal', 'Die Zuhaltekraft muss grösser sein als F_A: F_Z = F_A · j.'],
        ['N nicht in kN umgerechnet', 'Das Resultat ist in N. Für kN durch 1000 teilen.'],
        ['projizierte Fläche falsch gewählt', 'Die Fläche ist richtig gegeben. Der Fehler liegt woanders.'],
      ];
      return [wahl('Fehler', p.o, L[p.q][0], L.filter((_, i) => i !== p.q))];
    },
    tipps: () => ['Prüfe zuerst die Einheiten: bar → N/cm² → N → kN.', 'F_A = p_W · A_p', 'F_Z = F_A · j muss grösser als F_A sein.'],
    loesung: (p) => { const FA = auftrieb(p.pw, p.Ap); return [`Richtig: ${r(['bar nicht in N/cm² umgerechnet', 'Sicherheit geteilt statt mal', 'N nicht in kN umgerechnet'][p.q])}.`, eq(`F_A = ${fmt(p.pw)} · 10 N/cm² · ${fmt(p.Ap)} cm² = ${fmt(FA, 1)} kN`), eq(`F_Z = ${fmt(FA, 1)} kN · ${fmt(p.j)} = ${fmt(zuhaltekraft(FA, p.j), 1)} kN`), 'Tabellenbuch-Beispiel: 1200 bar, 12,3 cm², j = 1,3 → F_A 147,6 kN, F_Z 191,9 kN.']; },
  }),

  task({
    id: 'ur40', karte: 'spritzkraft', stufe: 1, familie: 'rechnen', src: TB('396'),
    title: 'Einspritzzeit',
    gen: () => ({ VS: rng(5, 120, 1), Qe: pick([10, 20, 25, 40, 50, 80]) }),
    draw: () => B.spritzmaschine(),
    text: (p) => `Das Spritzvolumen ist ${v(`V_S = ${p.VS} cm³`)}. Die Maschine spritzt mit dem Einspritzstrom ${v(`Q_e = ${p.Qe} cm³/s`)} ein. Wie lange dauert das Einspritzen?`,
    asks: (p) => [num('t_e', 's', einspritzzeit(p.VS, p.Qe), 3)],
    fehler: (p) => fehlerOhneGleiche(asksVon('ur40', p), [{ ask: 0, v: p.VS * p.Qe, msg: 't_e = V_S : Q_e (teilen).' }]),
    tipps: () => ['Q_e sagt, wie viele cm³ pro Sekunde fliessen.', 't_e = V_S : Q_e', 'Einheit: cm³ : cm³/s = s'],
    loesung: (p) => [eq('t_e = V_S : Q_e'), eq(`t_e = ${p.VS} cm³ : ${p.Qe} cm³/s = ${fmt(einspritzzeit(p.VS, p.Qe), 3)} s`)],
  }),

  // ================= Karte additiv =================
  task({
    id: 'ur41', karte: 'additiv', stufe: 1, familie: 'bild', src: `${FK('262–264')}, ${NA('205')}`,
    title: 'Additives Verfahren erkennen',
    gen: () => ({ i: rng(0, 3, 1), o: mische(4) }),
    draw: (p) => B.druckverfahren(ADD_ART[p.i], { namen: false }),
    text: () => 'Welches additive Verfahren zeigt das Bild?',
    asks: (p) => [wahl('Verfahren', p.o, ADD[p.i][0], ADD.filter((_, k) => k !== p.i))],
    tipps: () => ['Flüssiges Harz und Laser: Stereolithografie.', 'Draht und beheizte Düse: Extrusion (FLM).', 'Pulverbett: Mit Binder-Druckkopf ist es 3D-Printing, mit Laser selektives Laserschmelzen.'],
    loesung: (p) => [`Richtig: ${r(ADD[p.i][0])}.`, ADD[p.i][1]],
    loesungsbild: (p) => B.druckverfahren(ADD_ART[p.i]),
  }),

  task({
    id: 'ur42', karte: 'additiv', stufe: 2, familie: 'begruenden', src: `${FK('262–265')}, ${NA('205')}`,
    title: 'Verfahren nach Eigenschaft',
    gen: () => ({ q: rng(0, 3, 1), o: mische(4) }),
    draw: () => B.druckverfahren('slm'),
    text: (p) => `Welches Verfahren passt? ${[
      'Höchste Detailwiedergabe und beste Oberfläche. Das Teil braucht Stützen und wird in einer UV-Kammer nachvernetzt.',
      'Einfach, auch im Büro möglich, Material wie ABS fast wie in Serie. Feine Schlitze gehen nicht.',
      'Sehr günstig, viele Werkstoffe, aber schlechte Oberfläche. Das Teil muss infiltriert werden.',
      'Fast 100 % dichtes Metallgefüge, hohe Belastbarkeit, teure Anlage, Baukammer wird vorgeheizt.',
    ][p.q]}`,
    asks: (p) => [wahl('Verfahren', p.o, ADD[p.q][0], ADD.filter((_, k) => k !== p.q))],
    tipps: () => ['Stereolithografie: Laser-Verfahren mit der besten Präzision.', 'FLM: Kunststoffdraht, einfache Technik, Ansatz am Start.', '3D-Printing kalt verklebt, Laserschmelzen voll aufgeschmolzen.'],
    loesung: (p) => [`Richtig: ${r(ADD[p.q][0])}.`, ADD[p.q][1], 'Normen-Auszug (VDI 3405): SL, Laser-Sintern LS, Laser-Strahlschmelzen LBM.'],
  }),

  task({
    id: 'ur43', karte: 'additiv', stufe: 1, familie: 'begruenden', src: FK('262–265'),
    title: 'Prototyping, Tooling oder Manufacturing?',
    gen: () => ({ i: rng(0, 2, 1), o: mische(3) }),
    draw: () => B.druckverfahren('slm'),
    text: (p) => `${RAPID[p.i][1]}: Zu welcher Anwendung der generativen Fertigung gehört das?`,
    asks: (p) => [wahl('Anwendung', p.o, RAPID[p.i][0], RAPID.filter((_, k) => k !== p.i).map((x) => [x[0], x[2]] as [string, string]))],
    tipps: () => ['Prototyping: Muster und Prototypen.', 'Tooling: Werkzeuge (tool = Werkzeug).', 'Manufacturing: fertige Endprodukte.'],
    loesung: (p) => [`Richtig: ${r(RAPID[p.i][0])}.`, RAPID[p.i][2]],
  }),

  task({
    id: 'ur44', karte: 'additiv', stufe: 2, familie: 'rechnen',
    title: 'Schichten und Bauzeit',
    gen: erst({ h: 45, s: 0.05, t: 20 }, () => ({ h: rng(10, 120, 5), s: pick([0.02, 0.025, 0.05, 0.1]), t: pick([8, 12, 15, 20, 30]) })),
    draw: (p) => B.schichten({ h: `h = ${p.h}`, s: `s = ${fmt(p.s, 3)}` }),
    text: (p) => `Ein Bauteil ist ${l(`h = ${p.h} mm`)} hoch. Die Schichtdicke ist ${l(`s = ${fmt(p.s, 3)} mm`)}. Eine Schicht braucht (belichten und neu beschichten) ${v(`${p.t} s`)}. Berechne a) die Anzahl Schichten und b) die Bauzeit in Stunden.`,
    asks: (p) => { const n = schichten(p.h, p.s); return [ganz('a) Schichten', n), num('b) Bauzeit', 'h', (n * p.t) / 3600, 2)]; },
    fehler: (p) => { const n = schichten(p.h, p.s); return fehlerOhneGleiche(asksVon('ur44', p), [{ ask: 1, v: (n * p.t) / 60, msg: 'Das sind Minuten. In Stunden: durch 3600 (Sekunden).' }]); },
    tipps: () => ['Anzahl Schichten = Höhe : Schichtdicke.', 'Bauzeit = Anzahl Schichten · Zeit je Schicht.', '1 h = 3600 s'],
    loesung: (p) => { const n = schichten(p.h, p.s); return [eq('n = h : s'), `a) ${eq(`n = ${p.h} mm : ${fmt(p.s, 3)} mm = ${fmt(n)}`)} Schichten`, `b) ${eq(`t = ${fmt(n)} · ${p.t} s = ${fmt(n * p.t)} s = ${fmt((n * p.t) / 3600, 2)} h`)}`, 'Fachkunde: Schichten etwa 0,02 … 0,1 mm, Stereolithografie ca. 25 µm. Dünnere Schichten: feinere Oberfläche, aber längere Bauzeit.']; },
  }),

  task({
    id: 'ur45', karte: 'additiv', stufe: 2, familie: 'kette', src: `${NA('206')}, ${FK('261–262')}`,
    title: 'Datenfluss: vom CAD zum Bauteil',
    gen: () => ({ k: rng(0, B.DATENFLUSS.length - 1, 1), o: mische(4) }),
    draw: (p) => B.datenfluss({ luecke: p.k }),
    text: () => 'Welcher Schritt fehlt in der Kette der additiven Fertigung?',
    asks: (p) => {
      const andere = B.DATENFLUSS.filter((_, i) => i !== p.k).slice(0, 3);
      return [wahl('Schritt', p.o, B.DATENFLUSS[p.k], andere.map((x) => [x, 'Dieser Schritt steht schon an einer anderen Stelle.'] as [string, string]))];
    },
    tipps: () => ['Am Anfang steht immer ein vollständiges 3D-Volumenmodell.', 'Daraus macht der Rechner eine STL-Datei und schneidet sie in dünne Schichten.', 'Nach dem Bau: Stützen und Pulver entfernen, nachbehandeln.'],
    loesung: (p) => [`Richtig: ${r(B.DATENFLUSS[p.k])}.`, `Kette: ${B.DATENFLUSS.join(' → ')}.`, 'Gibt es schon ein echtes Teil, kann man die Daten auch durch Messen (Scannen) gewinnen.'],
    loesungsbild: () => B.datenfluss(),
  }),

  task({
    id: 'ur46', karte: 'additiv', stufe: 2, familie: 'waswaere', src: `${FK('261')}, ${NA('204')}`,
    title: 'Additiv, subtraktiv oder formativ?',
    gen: () => ({ q: rng(0, 5, 1), o: mische(3) }),
    draw: () => B.schichten(),
    text: (p) => `Wie arbeitet: ${['Fräsen einer Tasche', 'Selektives Laserschmelzen eines Halters', 'Gesenkschmieden eines Hebels', 'Bohren einer Bohrung', 'Tiefziehen eines Napfs', 'Extrusionsverfahren (FLM) eines Prototyps'][p.q]}?`,
    asks: (p) => {
      const L: [string, string][] = [
        ['subtraktiv', 'Subtraktiv: Die Form entsteht durch Abtragen (Fräsen, Drehen, Bohren).'],
        ['additiv', 'Additiv: Die Form entsteht durch Hinzufügen, meist Schicht für Schicht.'],
        ['formativ', 'Formativ: Das Volumen bleibt gleich, die Form wird umgeformt (Schmieden, Tiefziehen).'],
      ];
      const i = [0, 1, 2, 0, 2, 1][p.q];
      return [wahl('Art', p.o, L[i][0], L.filter((_, k) => k !== i))];
    },
    tipps: () => ['Fachkunde: subtraktiv, formativ, additiv.', 'Fällt Material weg (Späne)? Bleibt das Volumen gleich? Kommt Material dazu?', 'Additive Verfahren brauchen keine Formen und keine Werkzeuge (Normen-Auszug).'],
    loesung: (p) => [`Richtig: ${r(['subtraktiv', 'additiv', 'formativ', 'subtraktiv', 'formativ', 'additiv'][p.q])}.`, 'Additiv lohnt sich bei kleinen Stückzahlen, sehr komplizierten Formen, hohlen Strukturen und Leichtbau.'],
  }),

  task({
    id: 'ur47', karte: 'additiv', stufe: 3, familie: 'begruenden', src: `${FK('96–110, 261–265')}`,
    title: 'Welches Urformverfahren für diesen Auftrag?',
    gen: () => ({ q: rng(0, 3, 1), o: mische(4) }),
    draw: () => B.druckverfahren('flm'),
    text: (p) => `Welches Verfahren ist wirtschaftlich? ${[
      '3 Prototypen eines Kunststoffgehäuses für den Einbauversuch, nächste Woche.',
      '200 000 Kunststoffgehäuse pro Jahr, alle gleich.',
      'Ein Halter aus Titan mit inneren Kühlkanälen und Gitterstruktur, 5 Stück.',
      '5000 Getriebegehäuse aus Aluminium, dünnwandig.',
    ][p.q]}`,
    asks: (p) => {
      const L: [string, string][] = [
        ['Extrusionsverfahren (FLM)', 'Ohne Werkzeug, schnell, Material ähnlich wie in Serie: ideal für wenige Prototypen.'],
        ['Spritzgiessen', 'Das Werkzeug ist teuer, lohnt sich aber bei grossen Stückzahlen.'],
        ['Selektives Laserschmelzen', 'Metall, komplizierte innere Formen, kleine Stückzahl: Laserschmelzen im Pulverbett.'],
        ['Druckgiessen', 'Dauerform für grosse Serien aus NE-Metall, dünne Wände.'],
      ];
      return [wahl('Verfahren', p.o, L[p.q][0], L.filter((_, k) => k !== p.q))];
    },
    tipps: () => ['Kleine Stückzahl: kein teures Werkzeug. Grosse Stückzahl: Werkzeug lohnt sich.', 'Kunststoff in Serie: Spritzgiessen. NE-Metall in Serie: Druckgiessen.', 'Metall, kompliziert, wenige Stück: additiv im Pulverbett.'],
    loesung: (p) => [`Richtig: ${r(['Extrusionsverfahren (FLM)', 'Spritzgiessen', 'Selektives Laserschmelzen', 'Druckgiessen'][p.q])}.`, 'Faustregel: Werkzeugkosten verteilen sich auf die Stückzahl.'],
  }),

  task({
    id: 'ur48', karte: 'spritzkraft', stufe: 3, familie: 'kette', src: `${RB('256')}, Nr. 3`,
    title: 'Kunststoffbecher: Volumen und Formmasse',
    gen: erst({ D: 50, d: 40, h: 40, s: 1, rho: 1.14, w: 'PA', VA: 0.19 }, () => {
      const [w, rho] = pick([['PA', 1.14], ['PS', 1.05], ['PE', 0.96], ['PP', 0.91]] as [string, number][]), d = rng(40, 70, 5);
      return { D: d + pick([10, 15, 20]), d, h: rng(40, 90, 10), s: pick([1, 1.5, 2]), rho, w, VA: rng(0.2, 0.6, 0.1) };
    }),
    draw: (p) => B.becher({ D: `D = ${p.D}`, d: `d = ${p.d}`, h: `h = ${p.h}`, s: `s = ${fmt(p.s)}` }),
    text: (p) => `In einem Zyklus werden 2 Becher aus ${p.w} gespritzt (ρ = ${fmt(p.rho)} g/cm³). Aussenmasse: ${l(`D = ${p.D} mm`)}, ${l(`d = ${p.d} mm`)}, ${l(`h = ${p.h} mm`)}. Wand (waagrecht gemessen) und Boden sind ${l(`s = ${fmt(p.s)} mm`)} dick. Das Angiessvolumen ist V_A = ${fmt(p.VA)} cm³. Berechne a) das äussere Volumen, b) das Volumen eines Bechers V_FT und c) die Formmasse m_S für einen Zyklus.`,
    asks: (p) => { const V = becherVolumen(p.D, p.d, p.h, p.s); return [num('a) V aussen', 'cm³', kegelstumpf(p.D, p.d, p.h), 2), num('b) V_FT', 'cm³', V, 2, 0.03), num('c) m_S', 'g', masse(p.rho, spritzvolumen(2, V, p.VA)), 1, 0.03)]; },
    fehler: (p) => { const V = becherVolumen(p.D, p.d, p.h, p.s), i = becherInnen(p.D, p.d, p.h, p.s); return fehlerOhneGleiche(asksVon('ur48', p), [
      { ask: 1, v: kegelstumpf(i.D, i.d, i.h), msg: 'Das ist der Hohlraum. Der Kunststoff ist aussen minus innen.' },
      { ask: 1, v: kegelstumpf(p.D, p.d, p.h) - kegelstumpf(i.D, i.d, p.h), msg: 'Der Boden fehlt. Der Hohlraum ist nur h − s hoch.' },
      { ask: 2, v: masse(p.rho, V + p.VA), msg: 'Es sind 2 Becher pro Zyklus.' },
      { ask: 2, v: masse(p.rho, 2 * V), msg: 'Auch der Anguss wird mit Kunststoff gefüllt: V_A dazuzählen.' },
    ]); },
    tipps: () => ['Kegelstumpf: V = π · h : 12 · (D² + d² + D · d). mm³ durch 1000 gibt cm³.', 'Hohlraum: oben D − 2 · s, Höhe h − s. Unten ist er fast d − 2 · s (etwas breiter, weil der Boden s dick ist).', 'm_S = ρ · (2 · V_FT + V_A)'],
    loesung: (p) => { const i = becherInnen(p.D, p.d, p.h, p.s), Va = kegelstumpf(p.D, p.d, p.h), Vi = kegelstumpf(i.D, i.d, i.h), V = Va - Vi; return [
      `${FOZ} ${eq('V = π · h : 12 · (D² + d² + D · d)')} und ${eq('m_S = ρ · (n · V_FT + V_A)')}`,
      `a) ${eq(`V = π · ${p.h} : 12 · (${p.D}² + ${p.d}² + ${p.D} · ${p.d}) mm³ = ${fmt(Va, 2)} cm³`)}`,
      `Hohlraum: oben ${mm(i.D)}, unten ${mm(i.d)}, Höhe ${mm(i.h)} → ${eq(`V = ${fmt(Vi, 2)} cm³`)}`,
      `b) ${eq(`V_FT = ${fmt(Va, 2)} − ${fmt(Vi, 2)} = ${fmt(V, 2)} cm³`)}`,
      `c) ${eq(`m_S = ${fmt(p.rho)} g/cm³ · (2 · ${fmt(V, 2)} + ${fmt(p.VA)}) cm³ = ${fmt(masse(p.rho, spritzvolumen(2, V, p.VA)), 1)} g`)}`,
    ]; },
  }),
];
