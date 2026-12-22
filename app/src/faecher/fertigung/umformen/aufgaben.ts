// Kapitel «Umformen und Schneiden» (Paket P47, 12.12.2026).
// Quellen: Fachkunde Metall S. 111–130, Tabellenbuch Metall S. 379–391, Rechenbuch Metall S. 239–251, Normen-Auszug S. 199–204.
// Alle Resultate kommen aus rechnen.ts. Beim ersten Aufruf zeigen die Buchaufgaben die Buchwerte.
// Die gestreckte Länge (Zuschnitt beim Biegen) steht in Physik › Biegen.
import { task, type Ask, type Fehler, type NumAsk, type Task } from '../../../core/types';
import { eq, f as fk, l, r, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { tolVon } from '../../../core/pruefen';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';
import {
  DICKE_BIS, KR, KR_VERH, MIN_BIEGE_FK, MIN_BIEGE_STAHL, SPALT_S, SPALT_TAU, STREIFEN, STREIFEN_S, ZIEH,
  arbeitDauer, ausnutzung, beta, dickeSpalte, hoeheAus, kr, minBiegeStahl, niederhalterD, niederhalterkraft, plattenMass,
  radiusWerkzeug, reihenAbstand, rueckWinkel, scherfest, scherflaeche, schneidarbeit, schneidkraft, schneidspalt, schneidzeit,
  stempelMass, streifenbreite, tiefziehkraft, vorschub, winkelWerkzeug, ziehringD, ziehringRadius, ziehspalt, zuege,
  fZul, halbbogen, kraefteMitte, zuschnitt, zuschnittKegel, zuschnittKugelRand, zuschnittRand, zuschnittStufe, K_SPALT,
  Q_WASSER, RZ_NA, RZ_TB, U_BEREICH, grenzTK1, rz5, uBereich, uToleranz,
} from './rechnen';

const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const NA = (s: string) => `Normen-Auszug S. ${s}`;

// ---------- Helfer ----------
export const num = (k: string, unit: string, val: number, d?: number, tol?: number): NumAsk => ({ k, unit, v: val, ...(d !== undefined ? { d } : {}), ...(tol ? { tol } : {}) });
export const ganz = (k: string, val: number, unit = ''): NumAsk => ({ k, unit, v: val, exakt: true, d: 0 });
export const tab = (k: string, unit: string, val: number, d: number): NumAsk => ({ k, unit, v: val, exakt: true, d });
export function fehlerOhneGleiche(asks: Ask[], liste: Fehler[]): Fehler[] {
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
const kN = (N: number, d = 1) => `${fmt(N / 1000, d)} kN`;
const grad = (x: number, d = 1) => `${fmt(x, d)}°`;
/** Wählt n verschiedene Elemente aus einer Liste, das Element i ist immer dabei. */
function mitRichtigem<T>(liste: T[], i: number, n: number): T[] {
  const andere = liste.filter((_, k) => k !== i);
  for (let k = andere.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [andere[k], andere[j]] = [andere[j], andere[k]]; }
  return andere.slice(0, n - 1);
}

// ---------- Daten für Auswahlfragen ----------
const VERF: B.Verfahren[] = ['abkanten', 'tiefziehen', 'durchziehen', 'fliesspressen', 'strangpressen', 'gesenk', 'freiform', 'schneiden'];
const VERF_WARUM: Record<B.Verfahren, string> = {
  abkanten: 'Der Biegestempel drückt das Blech in ein V-Gesenk. Das Blech wird gebogen, nicht getrennt.',
  tiefziehen: 'Der Stempel zieht das Blech unter dem Niederhalter durch den Ziehring. Es entsteht ein Hohlteil.',
  durchziehen: 'Der Draht wird durch einen sich verengenden Ziehstein gezogen. Er wird dünner und glatter.',
  fliesspressen: 'Der Stempel drückt in die Platine. Der Werkstoff fliesst im Spalt nach oben, gegen die Stempelrichtung.',
  strangpressen: 'Der Stempel drückt den Block durch die Matrize. Es entsteht ein langer Strang mit Profil.',
  gesenk: 'Ober- und Untergesenk formen das glühende Rohteil. Überschüssiger Werkstoff tritt als Grat aus.',
  freiform: 'Der Werkstoff fliesst frei zwischen Hammer und Amboss. Kein formgebendes Gesenk.',
  schneiden: 'Stempel und Schneidplatte scheren das Blech ab. Das ist Trennen, nicht Umformen.',
};
type Gruppe = 'Biegeumformen' | 'Zugdruckumformen' | 'Druckumformen' | 'Zugumformen';
const GRUPPE_VON: [string, Gruppe][] = [
  ['Abkanten', 'Biegeumformen'], ['Schwenkbiegen', 'Biegeumformen'], ['Rollbiegen', 'Biegeumformen'],
  ['Tiefziehen', 'Zugdruckumformen'], ['Durchziehen von Draht', 'Zugdruckumformen'], ['Drücken (Felge)', 'Zugdruckumformen'],
  ['Gesenkschmieden', 'Druckumformen'], ['Fliesspressen', 'Druckumformen'], ['Strangpressen', 'Druckumformen'], ['Rändeln', 'Druckumformen'],
];
const GRUPPE_WARUM: Record<Gruppe, string> = {
  Biegeumformen: 'Biegeumformen: Das Werkstück wird um eine Kante oder Rolle gebogen.',
  Zugdruckumformen: 'Zugdruckumformen: Zug- und Druckkräfte wirken gleichzeitig (Tiefziehen, Durchziehen, Drücken).',
  Druckumformen: 'Druckumformen: Druckkräfte formen das Werkstück (Schmieden, Fliess- und Strangpressen, Eindrücken).',
  Zugumformen: 'Zugumformen: nur Zugkräfte, z. B. Strecken oder Streckziehen.',
};

const BV: B.BiegeVerf[] = ['frei', 'v', 'u', 'schwenk', 'roll', 'walz'];
const BV_WARUM: Record<B.BiegeVerf, string> = {
  frei: 'Freies Biegen: Das Blech liegt nur an zwei Kanten auf. Der Winkel hängt vom Stempelweg ab.',
  v: 'V-Gesenkbiegen: Das Blech wird bis zum festen Anliegen ins V-Gesenk gedrückt.',
  u: 'U-Gesenkbiegen: Zwei Schenkel auf einmal, oft mit Gegenhalter gegen das Aufwölben des Bodens.',
  schwenk: 'Schwenkbiegen: Ober- und Unterwange spannen, die Biegewange schwenkt um die Biegekante.',
  roll: 'Rollbiegen: Der Rollstempel rollt den Rand in einer runden Aussparung ein (Scharnier, Wulst).',
  walz: 'Walzbiegen: Drei Walzen biegen das Blech zu einem grossen Radius (Kessel, Behälter).',
};

const KANTE: B.KantenGroesse[] = ['u', 'da', 'a', 'A'];
/** Namen ohne Formelzeichen, gleich lang. Index wie KANTE, dazu ein Ablenker. */
const KANTE_NAME: [string, string][] = [
  ['Toleranz für den Schnittwinkel', 'Die zwei Parallelen um die Schnittfläche: Rechtwinkligkeits- oder Neigungstoleranz u.'],
  ['Verminderung der Schnittdicke', 'Der angeschmolzene Streifen oben und unten: Δa.'],
  ['Schnittdicke des Werkstücks', 'Die ganze Dicke a von oben bis unten.'],
  ['Messbereich für den Schnittwinkel', 'Der Bereich A zwischen den beiden Δa.'],
  ['Gemittelte Rautiefe der Fläche', 'Rz5 misst man auf der Fläche. Im Schnittbild ist sie nicht als Mass eingetragen.'],
];
const STRAHL: B.StrahlArt[] = ['brenn', 'plasma', 'laser', 'wasser'];
const STRAHL_WARUM: Record<B.StrahlArt, string> = {
  brenn: 'Brennschneiden: Heizflamme und Schneidsauerstoff. Der Stahl verbrennt, der Sauerstoffstrahl bläst die Schlacke aus.',
  plasma: 'Plasma-Schmelzschneiden: Ein Lichtbogen erhitzt das Gas zu Plasma. Der Strahl schmilzt den Werkstoff.',
  laser: 'Laserstrahlschneiden: Eine Linse bündelt den Lichtstrahl auf einen kleinen Fleck. Schneidgas bläst die Schmelze aus.',
  wasser: 'Wasserstrahl-Schneiden: Wasser mit etwa 4000 bar, meist mit Quarzsand. Kein Wärmeeintrag.',
};

/** Schneidkanten zu um54 als [Länge, Abstand]: Gerade, Halbkreisbogen, linke, obere und untere, rechte Quadratkante (Steg 1 mm). */
const kanten = (p: { b: number; r: number; e: number }): [number, number][] => {
  const q = halbbogen(p.r);
  return [[2 * p.r, p.e], [q.l, p.e + q.y], [p.b, p.b + 1], [2 * p.b, 1.5 * p.b + 1], [p.b, 2 * p.b + 1]];
};

export const AUFGABEN: Task[] = [
  // ================= Karte grundlagen =================
  task({
    id: 'um1', karte: 'grundlagen', stufe: 1, familie: 'bild', src: FK('111'),
    title: 'Spannungs-Dehnungs-Diagramm: Wo wird umgeformt?',
    gen: () => ({ q: rng(0, 2, 1), o: mische(4) }),
    draw: () => B.spannungDehnung({ frage: true }),
    text: (p) => `Ein Blech wird bis in den Bereich ${p.q + 1} belastet und dann entlastet. Was geschieht?`,
    asks: (p) => {
      const A: [string, string][] = [
        ['Es federt ganz zurück', 'Bereich 1 ist elastisch: Unter R_e geht die Verformung ganz zurück.'],
        ['Es bleibt verformt', 'Bereich 2 liegt zwischen R_e und R_m. Hier bleibt die Form: Das ist der Umformbereich.'],
        ['Es reisst', 'Bereich 3 liegt nach R_m: Das Blech schnürt ein und reisst.'],
        ['Es wird spröde', 'Spröde wird es erst durch starke Kaltverfestigung, nicht durch eine einzelne Belastung.'],
      ];
      return [wahl('Folge', p.o, A[p.q][0], A.filter((_, i) => i !== p.q))];
    },
    tipps: () => ['Unter R_e: elastisch. Über R_e: plastisch.', 'Umformen braucht eine bleibende Verformung.', 'Über R_m schnürt der Werkstoff ein und reisst.'],
    loesung: (p) => [`Richtig: ${r(['Es federt ganz zurück', 'Es bleibt verformt', 'Es reisst'][p.q])}.`, 'Umgeformt wird im plastischen Bereich zwischen R_e (bzw. R_p0,2) und R_m. Werkstoffe mit grosser plastischer Dehnung lassen sich gut umformen und federn wenig zurück.'],
  }),

  task({
    id: 'um2', karte: 'grundlagen', stufe: 1, familie: 'begruenden', src: FK('111'),
    title: 'Kaltumformen oder Warmumformen?',
    gen: () => ({ q: rng(0, 3, 1), o: mische(2) }),
    text: (p) => `${['Der Werkstoff verfestigt sich. Vor dem nächsten Schritt muss man zwischenglühen.', 'Die Umformkräfte sind klein. Es bilden sich kaum Risse.', 'Umgeformt wird bei Raumtemperatur.', 'Umgeformt wird über der Rekristallisationstemperatur.'][p.q]} Zu welchem Verfahren passt das?`,
    asks: (p) => {
      const kalt = p.q === 0 || p.q === 2;
      return [wahl('Verfahren', p.o, kalt ? 'Kaltumformen' : 'Warmumformen', [[kalt ? 'Warmumformen' : 'Kaltumformen', kalt ? 'Warm verfestigt der Werkstoff nicht, weil er rekristallisiert.' : 'Kalt sind die Kräfte grösser und der Werkstoff verfestigt sich.']])];
    },
    tipps: () => ['Kalt = Raumtemperatur.', 'Kaltverfestigung macht den Werkstoff fest und spröde.', 'Warm (über der Rekristallisationstemperatur) bildet sich das Gefüge neu.'],
    loesung: (p) => [`Richtig: ${r(p.q === 0 || p.q === 2 ? 'Kaltumformen' : 'Warmumformen')}.`, 'Kaltumformen: Raumtemperatur, Kaltverfestigung, Zwischenglühen gegen Risse. Warmumformen: über der Rekristallisationstemperatur, kleinere Kräfte, weniger Risse.'],
  }),

  task({
    id: 'um3', karte: 'grundlagen', stufe: 1, familie: 'bild', src: FK('111–120'),
    title: 'Welches Verfahren ist abgebildet?',
    gen: () => { const i = rng(0, VERF.length - 1, 1); return { i, andere: mitRichtigem(VERF, i, 4), o: mische(4) }; },
    draw: (p) => B.verfahren(VERF[p.i], { namen: false }),
    text: () => 'Das Bild zeigt ein Fertigungsverfahren im Schnitt. Wie heisst es?',
    asks: (p) => [wahl('Verfahren', p.o, B.VERFAHREN_NAME[VERF[p.i]], (p.andere as B.Verfahren[]).map((x) => [B.VERFAHREN_NAME[x], VERF_WARUM[x]] as [string, string]))],
    tipps: () => ['Schau zuerst: Wird getrennt oder umgeformt?', 'Blech zu Hohlteil: Tiefziehen. Block zu Strang: Strangpressen.', 'Glühendes Teil zwischen zwei Formhälften: Gesenkformen.'],
    loesung: (p) => [`Richtig: ${r(B.VERFAHREN_NAME[VERF[p.i]])}.`, VERF_WARUM[VERF[p.i]]],
  }),

  task({
    id: 'um4', karte: 'grundlagen', stufe: 2, familie: 'begruenden', src: FK('111, 115, 119'),
    title: 'Hauptgruppe des Umformverfahrens',
    gen: () => ({ i: rng(0, GRUPPE_VON.length - 1, 1), o: mische(4) }),
    text: (p) => `Zu welcher Hauptgruppe der Umformverfahren gehört ${l(GRUPPE_VON[p.i][0])}?`,
    asks: (p) => {
      const g = GRUPPE_VON[p.i][1];
      const alle: Gruppe[] = ['Biegeumformen', 'Zugdruckumformen', 'Druckumformen', 'Zugumformen'];
      return [wahl('Hauptgruppe', p.o, g, alle.filter((x) => x !== g).map((x) => [x, GRUPPE_WARUM[x]] as [string, string]))];
    },
    tipps: () => ['Die Gruppen richten sich nach der Art der Kräfte.', 'Tiefziehen: Der Boden wird gezogen, der Rand gestaucht.', 'Schmieden und Pressen: nur Druck.'],
    loesung: (p) => [`Richtig: ${r(GRUPPE_VON[p.i][1])}.`, GRUPPE_WARUM[GRUPPE_VON[p.i][1]]],
  }),

  task({
    id: 'um5', karte: 'grundlagen', stufe: 1, familie: 'fehler', src: FK('111, 119'),
    title: 'Fehler finden: Vorteile des Umformens',
    gen: () => ({ q: rng(0, 3, 1), o: mische(4) }),
    text: () => 'Ein Lernender hat die Vorteile des Umformens aufgeschrieben. Welche Aussage ist falsch?',
    asks: (p) => {
      const falsch: [string, string][] = [
        ['Günstig schon bei kleinen Stückzahlen', 'Falsch: Werkzeuge sind teuer. Umformen lohnt sich bei hohen Stückzahlen.'],
        ['Der Faserverlauf wird zerschnitten', 'Falsch: Beim Umformen bleibt der Faserverlauf ganz. Beim Zerspanen wird er zerschnitten.'],
        ['Es entsteht viel Werkstoffabfall', 'Falsch: Beim Umformen geht kaum Werkstoff verloren.'],
        ['Die Festigkeit wird meist kleiner', 'Falsch: Meist wird die Festigkeit grösser (Kaltverfestigung, Faserverlauf).'],
      ];
      const richtig: [string, string][] = [
        ['Kaum Werkstoffverlust durch Späne', 'Stimmt: Der Werkstoff wird verschoben, nicht weggenommen.'],
        ['Nicht unterbrochener Faserverlauf', 'Stimmt: Die Fasern folgen der Form. Das erhöht die Dauerfestigkeit.'],
        ['Gute Mass- und Formgenauigkeit', 'Stimmt: Das Werkzeug gibt die Form genau vor.'],
      ];
      return [wahl('Falsche Aussage', p.o, falsch[p.q][0], richtig)];
    },
    tipps: () => ['Denke an die Werkzeugkosten.', 'Was passiert mit dem Werkstoff beim Umformen: Er wird verschoben.', 'Fasern: Beim Schmieden folgen sie der Kontur.'],
    loesung: (p) => [`Falsch ist: ${r(['Günstig schon bei kleinen Stückzahlen', 'Der Faserverlauf wird zerschnitten', 'Es entsteht viel Werkstoffabfall', 'Die Festigkeit wird meist kleiner'][p.q])}.`, 'Vorteile: ganzer Faserverlauf, höhere Festigkeit, schwierige Formen, gute Genauigkeit, kein Werkstoffverlust, günstig bei hohen Stückzahlen.'],
  }),

  task({
    id: 'um6', karte: 'grundlagen', stufe: 2, familie: 'begruenden', src: FK('119–120'),
    title: 'Schmieden und Fliesspressen',
    gen: () => ({ q: rng(0, 3, 1), o: mische(4) }),
    text: (p) => ['Welcher Werkstoff eignet sich am besten zum Fliesspressen?', 'Du schmiedest einen Stahl unterhalb der Endschmiedetemperatur weiter. Was droht?', 'Der Stahl wird beim Schmieden viel zu heiss. Was droht?', 'Wie ändert sich die Schmiedbarkeit von Stahl mit steigendem Kohlenstoffgehalt?'][p.q],
    asks: (p) => {
      const S: [string, string][][] = [
        [['C10 (wenig Kohlenstoff)', 'Stimmt: Fliesspressen braucht grosse Dehnung, z. B. C10, Aluminium, weiche CuZn-Legierungen.'], ['C60 (viel Kohlenstoff)', 'Zu wenig dehnbar für Fliesspressen.'], ['EN-GJL-200 (Gusseisen)', 'Gusseisen ist spröde und nicht umformbar.'], ['X210CrW12 (Werkzeugstahl)', 'Sehr hart, kaum dehnbar.']],
        [['Am Werkstück entstehen Risse', 'Stimmt: Unter der Endschmiedetemperatur ist der Stahl zu wenig verformbar.'], ['Der Stahl verbrennt', 'Verbrennen droht bei zu hoher Temperatur.'], ['Das Gesenk schmilzt', 'Das Gesenk ist aus warmfestem Werkzeugstahl.'], ['Die Festigkeit sinkt stark', 'Kalt geschmiedet steigt die Festigkeit eher (Verfestigung).']],
        [['Der Stahl verbrennt', 'Stimmt: Zu hohe Schmiedetemperatur verbrennt den Stahl.'], ['Am Werkstück entstehen Risse', 'Risse drohen bei zu tiefer Temperatur.'], ['Der Stahl wird kaltverfestigt', 'Kaltverfestigung gibt es nur beim Kaltumformen.'], ['Die Kräfte werden grösser', 'Je heisser, desto kleiner die Kräfte.']],
        [['Sie nimmt ab', 'Stimmt: Mehr Kohlenstoff, schlechter schmiedbar, kleinerer Temperaturbereich.'], ['Sie nimmt zu', 'Umgekehrt: Kohlenstoffarme Stähle sind gut schmiedbar.'], ['Sie bleibt gleich', 'Der C-Gehalt hat einen grossen Einfluss.'], ['Erst zu, dann ab', 'Sie nimmt einfach ab.']],
      ];
      const z = S[p.q];
      return [wahl('Antwort', p.o, z[0][0], z.slice(1))];
    },
    tipps: () => ['Gut umformbar = grosse Dehnung.', 'Schmieden nur zwischen Anfangs- und Endschmiedetemperatur.', 'Kohlenstoff macht Stahl hart und weniger umformbar.'],
    loesung: (p) => [`Richtig: ${r(['C10 (wenig Kohlenstoff)', 'Am Werkstück entstehen Risse', 'Der Stahl verbrennt', 'Sie nimmt ab'][p.q])}.`, 'Schmiedetemperatur unlegierter Baustahl ca. 1000 °C. Unter der Endschmiedetemperatur: Risse. Zu heiss: Stahl verbrennt.'],
  }),

  task({
    id: 'um7', karte: 'grundlagen', stufe: 2, familie: 'begruenden', src: FK('121'),
    title: 'Welche Umformmaschine?',
    gen: () => ({ q: rng(0, 2, 1), o: mische(3) }),
    text: (p) => `${['Die Kraft ist über den Hub nicht konstant, das Arbeitsvermögen steckt im Schwungrad, hohe Hubzahlen sind möglich.', 'Hub, Kraft und Geschwindigkeit sind einstellbar, die Kraft ist über den ganzen Hub konstant.', 'Gewicht und Fallhöhe des «Bärs» bestimmen die Energie, der Hub endet, wenn die Energie verbraucht ist.'][p.q]} Welche Maschine ist das?`,
    asks: (p) => {
      const M: [string, string][] = [
        ['Mechanische Presse (Exzenter, Kurbel)', 'Für Schneiden, Biegen, Prägen in grossen Serien: schnell, Hub genau einstellbar.'],
        ['Hydraulische Presse', 'Für Tiefziehen, Fliess- und Strangpressen: konstante Kraft, sicherer Überlastschutz.'],
        ['Hammer (Fall- oder Gegenschlaghammer)', 'Für Gesenk- und Freiformschmieden: sehr hohe Umformgeschwindigkeit.'],
      ];
      return [wahl('Maschine', p.o, M[p.q][0], M.filter((_, i) => i !== p.q))];
    },
    tipps: () => ['Schwungrad und Kurbel: mechanisch.', 'Öl und Zylinder: Kraft über den ganzen Hub gleich.', 'Fallendes Gewicht: Hammer.'],
    loesung: (p) => [`Richtig: ${r(['Mechanische Presse (Exzenter, Kurbel)', 'Hydraulische Presse', 'Hammer (Fall- oder Gegenschlaghammer)'][p.q])}.`, 'Mechanisch: schnell, Kraft nicht konstant. Hydraulisch: Kraft konstant, für Tiefziehen. Hammer: Schmieden.'],
  }),

  // ================= Karte biegen =================
  task({
    id: 'um8', karte: 'biegen', stufe: 1, familie: 'bild', src: TB('385'),
    title: 'Biegeverfahren erkennen',
    gen: () => { const i = rng(0, BV.length - 1, 1); return { i, andere: mitRichtigem(BV, i, 4), o: mische(4) }; },
    draw: (p) => B.biegeverfahren(BV[p.i], { namen: false }),
    text: () => 'Welches Biegeverfahren zeigt das Bild?',
    asks: (p) => [wahl('Verfahren', p.o, B.BIEGE_NAME[BV[p.i]], (p.andere as B.BiegeVerf[]).map((x) => [B.BIEGE_NAME[x], BV_WARUM[x]] as [string, string]))],
    tipps: () => ['Liegt das Blech nur an zwei Kanten auf oder ganz im Gesenk?', 'Eine Wange, die schwenkt: Schwenkbiegen.', 'Drei Walzen: Walzbiegen.'],
    loesung: (p) => [`Richtig: ${r(B.BIEGE_NAME[BV[p.i]])}.`, BV_WARUM[BV[p.i]]],
  }),

  task({
    id: 'um9', karte: 'biegen', stufe: 2, familie: 'begruenden', src: TB('385'),
    title: 'Biegeverfahren für die Aufgabe wählen',
    gen: () => {
      const q = rng(0, 4, 1), ri = (['schwenk', 'roll', 'walz', 'frei', 'u'] as B.BiegeVerf[])[q];
      const pool = BV.filter((x) => x !== ri && !(ri === 'frei' && x === 'v'));
      return { q, andere: mitRichtigem([ri, ...pool], 0, 4), o: mische(4) };
    },
    text: (p) => ['Ein beschichtetes Edelstahlblech braucht einen kurzen Schenkel. Kratzer sind verboten.', 'Du brauchst ein Scharnier am Rand eines Blechs.', 'Ein Blech soll zu einem Kesselmantel mit grossem Radius gebogen werden.', 'Du willst verschiedene Winkel biegen, ohne das Werkzeug zu wechseln.', 'Ein U-Profil wird gebogen. Der Boden darf sich nicht aufwölben.'][p.q] + ' Welches Verfahren passt?',
    asks: (p) => {
      const ri: B.BiegeVerf = (['schwenk', 'roll', 'walz', 'frei', 'u'] as B.BiegeVerf[])[p.q];
      return [wahl('Verfahren', p.o, B.BIEGE_NAME[ri], (p.andere as B.BiegeVerf[]).map((x) => [B.BIEGE_NAME[x], BV_WARUM[x]] as [string, string]))];
    },
    tipps: () => ['Tabellenbuch S. 385: Spalte «Anwendung».', 'Schwenkbiegen schont die Oberfläche.', 'Gegenhalter gibt es beim U-Gesenkbiegen.'],
    loesung: (p) => {
      const ri: B.BiegeVerf = (['schwenk', 'roll', 'walz', 'frei', 'u'] as B.BiegeVerf[])[p.q];
      return [`Richtig: ${r(B.BIEGE_NAME[ri])}.`, BV_WARUM[ri]];
    },
  }),

  task({
    id: 'um10', karte: 'biegen', stufe: 2, familie: 'rechnen', src: TB('386'),
    title: 'Mindestbiegeradius für Stahl aus der Tabelle',
    gen: erst({ w: 'S235JR', s: 3, laengs: false, alpha: 90 }, () => ({
      w: pick(Object.keys(MIN_BIEGE_STAHL)), s: pick([0.8, 1.2, 2, 2.5, 3, 3.5, 4, 5, 6, 8]), laengs: pick([true, false]), alpha: pick([90, 90, 135]),
    })),
    draw: (p) => B.biegeteil({ a2: p.alpha === 135 ? 135 : 90, tR: 'r = ?', tS: `s = ${fmt(p.s)}`, tA2: `${p.alpha}°` }),
    text: (p) => {
      const T = MIN_BIEGE_STAHL[p.w];
      return `Ein Blech aus ${p.w}, ${l(`s = ${fmt(p.s)} mm`)}, wird um ${p.alpha}° gebogen, ${p.laengs ? 'längs' : 'quer'} zur Walzrichtung. Tabellenbuch (DIN 6935-1), kleinster Biegehalbmesser in mm für s bis ${DICKE_BIS.map((x) => fmt(x)).join(' / ')} mm: quer ${T.quer.map((x) => fmt(x)).join(' / ')}; längs ${T.laengs.map((x) => fmt(x)).join(' / ')}. Fussnote: Werte gelten bis 120°, darüber den nächsthöheren Wert nehmen. Wie gross ist der kleinste Biegeradius r?`;
    },
    asks: (p) => [tab('r', 'mm', minBiegeStahl(p.w, p.s, p.laengs, p.alpha), 1)],
    fehler: (p) => fehlerOhneGleiche(asksVon('um10', p), [
      { ask: 0, v: minBiegeStahl(p.w, p.s, !p.laengs, p.alpha), msg: `Falsche Zeile: Gebogen wird ${p.laengs ? 'längs' : 'quer'} zur Walzrichtung.` },
      { ask: 0, v: minBiegeStahl(p.w, p.s, p.laengs, 90), msg: 'Über 120° gilt der nächsthöhere Tabellenwert (Fussnote).' },
    ]),
    tipps: (p) => [`s = ${fmt(p.s)} mm: In welcher Spalte liegt die Dicke («über … bis …»)?`, `Zeile «${p.laengs ? 'längs' : 'quer'}» nehmen.`, p.alpha > 120 ? 'Biegewinkel über 120°: eine Spalte weiter rechts.' : 'Bis 120°: Wert direkt ablesen.'],
    loesung: (p) => {
      const i = dickeSpalte(p.s);
      return [`s = ${fmt(p.s)} mm liegt in der Spalte «bis ${fmt(DICKE_BIS[i])} mm».`, p.alpha > 120 ? `Biegewinkel ${p.alpha}° > 120°: nächsthöherer Wert.` : 'Biegewinkel bis 120°: Wert direkt.', `${r(`r = ${fmt(minBiegeStahl(p.w, p.s, p.laengs, p.alpha))} mm`)} (${p.laengs ? 'längs' : 'quer'})`, 'Quer zur Walzrichtung darf man enger biegen als längs.'];
    },
  }),

  task({
    id: 'um11', karte: 'biegen', stufe: 1, familie: 'rechnen', src: FK('113'),
    title: 'Mindestbiegeradius aus der Faustregel',
    gen: () => ({ i: rng(0, MIN_BIEGE_FK.length - 1, 1), rohr: pick([true, false]), x: pick([1, 1.5, 2, 3, 4, 6]), dr: pick([12, 16, 20, 25, 30]) }),
    text: (p) => {
      const W = MIN_BIEGE_FK[p.i];
      return p.rohr
        ? `Ein Rohr aus ${W.name} mit ${l(`⌀${p.dr} mm`)} wird gebogen. Fachkunde: Mindestbiegeradius Rohr = Stahl 1,5 ×, Kupfer 1,5 ×, Aluminium 2,5 ×, Cu-Zn-Legierung 2 × Rohr-⌀. Wie gross ist der Mindestbiegeradius?`
        : `Ein Blech aus ${W.name} mit ${l(`s = ${fmt(p.x)} mm`)} wird gebogen. Fachkunde: Mindestbiegeradius Blech = Stahl 1 ×, Kupfer 1,5 ×, Aluminium 2 ×, Cu-Zn-Legierung 2,5 × Blechdicke. Wie gross ist der Mindestbiegeradius?`;
    },
    asks: (p) => { const W = MIN_BIEGE_FK[p.i]; return [num('r_min', 'mm', p.rohr ? W.rohr * p.dr : W.blech * p.x, 2)]; },
    fehler: (p) => {
      const W = MIN_BIEGE_FK[p.i];
      return fehlerOhneGleiche(asksVon('um11', p), [{ ask: 0, v: p.rohr ? W.blech * p.dr : W.rohr * p.x, msg: p.rohr ? 'Das ist der Faktor für Blech. Für Rohre gilt die zweite Spalte.' : 'Das ist der Faktor für Rohre. Für Blech gilt die erste Spalte.' }]);
    },
    tipps: (p) => [`Werkstoff ${MIN_BIEGE_FK[p.i].name}: Faktor in der Spalte ${p.rohr ? 'Rohr' : 'Blech'}.`, 'r_min = Faktor · ' + (p.rohr ? 'Rohr-⌀' : 'Blechdicke'), 'Kleiner darf der Biegeradius nicht sein, sonst reisst die Aussenseite.'],
    loesung: (p) => {
      const W = MIN_BIEGE_FK[p.i];
      return p.rohr
        ? [eq(`r_min = ${fmt(W.rohr)} · ${p.dr} mm = ${fmt(W.rohr * p.dr)} mm`), 'Kleinere Radien: Risse oder eingeknickter Rohrquerschnitt.']
        : [eq(`r_min = ${fmt(W.blech)} · ${fmt(p.x)} mm = ${fmt(W.blech * p.x)} mm`), 'Kleinere Radien: Risse und Querschnittsänderung in der Biegezone.'];
    },
  }),

  task({
    id: 'um12', karte: 'biegen', stufe: 2, familie: 'rechnen', src: `${FK('114')}, Beispiel`,
    title: 'Rückfederung: Werkzeugwinkel und Werkzeugradius',
    gen: erst({ w: 'AlCu4Mg1 (Fachkunde-Tabelle)', kR: 0.98, s: 1.5, r2: 3, a2: 60 }, () => {
      for (;;) {
        const w = pick(Object.keys(KR)), s = pick([0.5, 1, 1.5, 2, 2.5, 3, 4]), vi = rng(0, 6, 1), r2 = KR_VERH[vi] * s;
        const k = kr(w, KR_VERH[vi]);
        if (k && r2 >= 0.5 && r2 <= 40 && Math.abs(r2 * 10 - Math.round(r2 * 10)) < 1e-9) return { w, kR: k, s, r2, a2: pick([30, 45, 60, 90, 120]) };
      }
    }),
    draw: (p) => B.biegeteil({ a2: p.a2, a1: winkelWerkzeug(p.a2, p.kR) + (p.kR > 0.95 ? 6 : 0), tA2: `α_2 = ${p.a2}°`, tA1: 'α_1', tR: `r_2 = ${fmt(p.r2)}`, tS: `s = ${fmt(p.s)}` }),
    text: (p) => {
      const tabelle = p.w.startsWith('AlCu4Mg1') ? 'Fachkunde-Tabelle: k_R = 0,98 für r_2 : s = 1 … 4' : `Tabellenbuch S. 387, Zeile ${p.w}: k_R = ${(KR[p.w] as (number | null)[]).map((x) => (x === null ? '–' : fmt(x))).join(' / ')} für r_2 : s = ${KR_VERH.map((x) => fmt(x)).join(' / ')}`;
      return `Ein Blech aus ${p.w.replace(' (Fachkunde-Tabelle)', '')} mit ${l(`s = ${fmt(p.s)} mm`)} wird um ${l(`α_2 = ${p.a2}°`)} gebogen, Biegeradius ${l(`r_2 = ${fmt(p.r2)} mm`)}. ${tabelle}. Berechne a) r_2 : s, b) k_R, c) den Winkel α_1 am Werkzeug und d) den Radius r_1 am Werkzeug.`;
    },
    asks: (p) => [num('a) r_2 : s', '', p.r2 / p.s, 2), tab('b) k_R', '', p.kR, 2), num('c) α_1', '°', winkelWerkzeug(p.a2, p.kR), 1), num('d) r_1', 'mm', radiusWerkzeug(p.r2, p.s, p.kR), 2)],
    fehler: (p) => fehlerOhneGleiche(asksVon('um12', p), [
      { ask: 2, v: p.a2 * p.kR, msg: 'Umgekehrt: Das Werkzeug muss überbiegen. α_1 = α_2 : k_R (grösser als α_2).' },
      { ask: 3, v: p.kR * p.r2, msg: 'Die halbe Blechdicke fehlt: r_1 = k_R · (r_2 + 0,5 · s) − 0,5 · s.' },
    ]),
    tipps: () => ['Zuerst r_2 : s, dann k_R in der Tabelle ablesen.', 'α_1 = α_2 : k_R', 'r_1 = k_R · (r_2 + 0,5 · s) − 0,5 · s'],
    loesung: (p) => {
      const a1 = winkelWerkzeug(p.a2, p.kR), r1 = radiusWerkzeug(p.r2, p.s, p.kR);
      return [
        `a) ${eq(`r_2 : s = ${fmt(p.r2)} mm : ${fmt(p.s)} mm = ${fmt(p.r2 / p.s)}`)}`,
        `b) Tabelle: ${eq(`k_R = ${fmt(p.kR)}`)}`,
        `c) ${eq(`α_1 = α_2 : k_R = ${p.a2}° : ${fmt(p.kR)} = ${grad(a1)}`)}`,
        `d) ${eq(`r_1 = ${fmt(p.kR)} · (${fmt(p.r2)} mm + 0,5 · ${fmt(p.s)} mm) − 0,5 · ${fmt(p.s)} mm = ${mm(r1)}`)}`,
        'Das Werkzeug überbiegt und hat einen kleineren Radius. Nach der Rückfederung stimmen Winkel und Radius.',
        p.w.startsWith('AlCu4Mg1') ? 'Achtung: Tabellenbuch und Rechenbuch haben für AlCuMg1 viel kleinere k_R (0,87 bei r_2 : s = 2,5). Nimm immer die Tabelle, die die Aufgabe nennt.' : '',
      ].filter(Boolean);
    },
  }),

  task({
    id: 'um13', karte: 'biegen', stufe: 1, familie: 'schaetzen', src: RB('245'),
    title: 'Kopfrechnen: Wie stark überbiegen?',
    gen: () => ({ q: rng(0, 3, 1), o: mische(4) }),
    text: (p) => {
      const [a2, kR] = [[90, 0.9], [60, 0.75], [80, 0.8], [60, 0.6]][p.q];
      return `Ohne Taschenrechner: Das Werkstück soll ${l(`α_2 = ${a2}°`)} haben, ${l(`k_R = ${fmt(kR)}`)}. Um wie viel Grad federt es zurück (Rückfederungswinkel ε)?`;
    },
    asks: (p) => {
      const [a2, kR] = [[90, 0.9], [60, 0.75], [80, 0.8], [60, 0.6]][p.q];
      const eps = rueckWinkel(a2, kR);
      return [wahl('ε', p.o, `${fmt(eps, 0)}°`, [
        [`${fmt(a2 * (1 - kR), 0)}°`, 'Das ist α_2 · (1 − k_R). Richtig ist α_1 − α_2 mit α_1 = α_2 : k_R.'],
        [`${fmt(a2 / kR, 0)}°`, 'Das ist α_1, der Winkel am Werkzeug. Gefragt ist die Differenz.'],
        [`${fmt(eps * 2, 0)}°`, 'Doppelt so viel. Rechne α_1 − α_2.'],
      ])];
    },
    tipps: () => ['α_1 = α_2 : k_R', 'ε = α_1 − α_2', 'Durch 0,9 teilen = mal 10/9.'],
    loesung: (p) => {
      const [a2, kR] = [[90, 0.9], [60, 0.75], [80, 0.8], [60, 0.6]][p.q];
      return [eq(`α_1 = ${a2}° : ${fmt(kR)} = ${fmt(a2 / kR, 0)}°`), eq(`ε = ${fmt(a2 / kR, 0)}° − ${a2}° = ${fmt(rueckWinkel(a2, kR), 0)}°`), 'Je kleiner k_R, desto stärker federt das Blech zurück.'];
    },
  }),

  task({
    id: 'um14', karte: 'biegen', stufe: 2, familie: 'umgekehrt', src: TB('387'),
    title: 'Umgekehrt: Welcher Winkel kommt heraus?',
    gen: () => {
      const w = pick(['DC01', 'DC04', 'X12CrNi18-8', 'CuZn33-R290', 'AlCuMg1']);
      for (;;) { const vi = rng(0, 6, 1), k = kr(w, KR_VERH[vi]); if (k) return { w, vi, kR: k, a1: pick([45, 60, 90, 95, 100, 120]) }; }
    },
    draw: (p) => B.biegeteil({ a2: p.a1 * p.kR, a1: p.a1 + (p.kR > 0.95 ? 6 : 0), tA2: 'α_2 = ?', tA1: `α_1 = ${p.a1}°` }),
    text: (p) => `Die Biegemaschine biegt ein Blech aus ${p.w} auf ${l(`α_1 = ${p.a1}°`)}. Verhältnis ${l(`r_2 : s = ${fmt(KR_VERH[p.vi])}`)}, Tabellenbuch: ${l(`k_R = ${fmt(p.kR)}`)}. Welcher Biegewinkel α_2 bleibt am Werkstück nach der Rückfederung?`,
    asks: (p) => [num('α_2', '°', p.a1 * p.kR, 1)],
    fehler: (p) => fehlerOhneGleiche(asksVon('um14', p), [{ ask: 0, v: p.a1 / p.kR, msg: 'Falsch herum: Das Werkstück federt zurück, α_2 ist kleiner als α_1. α_2 = α_1 · k_R.' }]),
    tipps: () => ['α_1 = α_2 : k_R nach α_2 umstellen.', 'α_2 = α_1 · k_R', 'α_2 muss kleiner sein als α_1.'],
    loesung: (p) => [eq('α_2 = α_1 · k_R'), eq(`α_2 = ${p.a1}° · ${fmt(p.kR)} = ${grad(p.a1 * p.kR)}`), `Rückfederung ε = ${grad(p.a1 - p.a1 * p.kR)}.`],
  }),

  task({
    id: 'um15', karte: 'biegen', stufe: 1, familie: 'begruenden', src: `${FK('113')}, Wiederholung 2–3`,
    title: 'Begründen: Regeln beim Biegen',
    gen: () => ({ q: rng(0, 2, 1), o: mische(4) }),
    text: (p) => ['Warum darf der Biegeradius nicht beliebig klein sein?', 'Warum biegt man Bleche wenn möglich quer zur Walzrichtung?', 'Warum muss man beim Biegen überbiegen?'][p.q],
    asks: (p) => {
      const A: [string, string][] = [
        ['Sonst reisst die gestreckte Aussenseite', 'Stimmt: Aussen wird gestreckt, innen gestaucht. Zu kleiner Radius gibt Risse und Querschnittsänderung.'],
        ['Quer darf man enger biegen als längs', 'Stimmt: Die Tabelle erlaubt quer zur Walzrichtung kleinere Radien. Längs reisst das Blech eher.'],
        ['Das Blech federt elastisch zurück', 'Stimmt: Ein Teil der Verformung ist elastisch. Darum biegt man um ε weiter.'],
      ];
      const F: [string, string][] = [
        ['Sonst wird die neutrale Faser länger', 'Die neutrale Faser behält ihre Länge. Sie verschiebt sich nur nach innen.'],
        ['Das Werkzeug verschleisst sonst zu rasch', 'Der Verschleiss ist nicht der Grund.'],
        ['Sonst wird der Zuschnitt zu kurz', 'Der Zuschnitt wird mit dem Ausgleichswert v gerechnet. Er ist nicht der Grund.'],
      ];
      return [wahl('Grund', p.o, A[p.q][0], [...A.filter((_, i) => i !== p.q).slice(0, 1), ...F.slice(0, 2)])];
    },
    tipps: () => ['Aussen gestreckt, innen gestaucht.', 'Walzrichtung: Die Körner sind längs gestreckt.', 'Elastischer Anteil geht zurück.'],
    loesung: (p) => [`Richtig: ${r(['Sonst reisst die gestreckte Aussenseite', 'Quer darf man enger biegen als längs', 'Das Blech federt elastisch zurück'][p.q])}.`, 'Mindestbiegeradius einhalten, quer zur Walzrichtung biegen, um die Rückfederung überbiegen (α_1 = α_2 : k_R).'],
  }),

  // ================= Karte tiefziehen =================
  task({
    id: 'um16', karte: 'tiefziehen', stufe: 1, familie: 'rechnen', src: `${TB('390')}, Beispiel`,
    title: 'Zuschnittdurchmesser für einen Napf',
    gen: erst({ d: 50, h: 30 }, () => ({ d: rng(20, 120, 5), h: rng(10, 90, 5) })),
    draw: (p) => B.napf({ d: `d = ${p.d}`, h: `h = ${p.h}` }),
    text: (p) => `Ein zylindrischer Napf ohne Rand hat ${l(`d = ${p.d} mm`)} und ${l(`h = ${p.h} mm`)}. Berechne den Zuschnittdurchmesser D.`,
    asks: (p) => [num('D', 'mm', zuschnitt(p.d, p.h), 1)],
    fehler: (p) => fehlerOhneGleiche(asksVon('um16', p), [
      { ask: 0, v: Math.sqrt(p.d * p.d + 2 * p.d * p.h), msg: 'Faktor 4 vergessen: D = √(d² + 4 · d · h).' },
      { ask: 0, v: p.d + 2 * p.h, msg: 'So würde das Blech beim Ziehen dicker. Die Flächen müssen gleich sein: D = √(d² + 4 · d · h).' },
    ]),
    tipps: () => ['Fläche des Zuschnitts = Fläche von Boden und Mantel.', 'π · D² : 4 = π · d² : 4 + π · d · h', 'D = √(d² + 4 · d · h)'],
    loesung: (p) => [eq('D = √(d² + 4 · d · h)'), eq(`D = √((${p.d} mm)² + 4 · ${p.d} mm · ${p.h} mm) = ${mm(zuschnitt(p.d, p.h), 1)}`), 'Herleitung: Kreisfläche des Zuschnitts = Boden + Mantel (Blechdicke bleibt fast gleich).'],
  }),

  task({
    id: 'um17', karte: 'tiefziehen', stufe: 2, familie: 'rechnen', src: `${RB('247')}, Beispiel c)`,
    title: 'Zuschnitt für einen Napf mit Rand',
    gen: erst({ d1: 55, h: 20, b: 10 }, () => ({ d1: rng(30, 100, 5), h: rng(10, 60, 5), b: pick([5, 8, 10, 12, 15]) })),
    draw: (p) => B.napf({ d: `d_1 = ${p.d1}`, h: `h = ${p.h}`, rand: `d_2 = ?` }),
    text: (p) => `Ein Napf hat ${l(`d_1 = ${p.d1} mm`)}, ${l(`h = ${p.h} mm`)} und einen Rand von ${l(`b = ${p.b} mm`)} Breite rundum. Berechne a) den Randdurchmesser d_2 und b) den Zuschnittdurchmesser D = √(d_2² + 4 · d_1 · h).`,
    asks: (p) => [num('a) d_2', 'mm', p.d1 + 2 * p.b, 0), num('b) D', 'mm', zuschnittRand(p.d1, p.h, p.d1 + 2 * p.b), 1)],
    fehler: (p) => fehlerOhneGleiche(asksVon('um17', p), [
      { ask: 0, v: p.d1 + p.b, msg: 'Der Rand ist auf beiden Seiten: d_2 = d_1 + 2 · b.' },
      { ask: 1, v: zuschnitt(p.d1, p.h), msg: 'Das ist der Zuschnitt ohne Rand. Mit Rand d_2² statt d_1² nehmen.' },
    ]),
    tipps: () => ['Rand rundum = auf beiden Seiten.', 'd_2 = d_1 + 2 · b', 'D = √(d_2² + 4 · d_1 · h)'],
    loesung: (p) => {
      const d2 = p.d1 + 2 * p.b;
      return [`a) ${eq(`d_2 = ${p.d1} mm + 2 · ${p.b} mm = ${d2} mm`)}`, `b) ${eq(`D = √((${d2} mm)² + 4 · ${p.d1} mm · ${p.h} mm) = ${mm(zuschnittRand(p.d1, p.h, d2), 1)}`)}`, 'Rechenbuch-Beispiel: d_1 = 55, h = 20, b = 10 → D = 100,1 mm.'];
    },
  }),

  task({
    id: 'um18', karte: 'tiefziehen', stufe: 3, familie: 'rechnen', src: `${RB('248')}, Beispiel`,
    title: 'Ziehstufen: Wie viele Züge braucht es?',
    gen: erst({ w: 'DC04', d: 50, h: 65 }, () => {
      for (;;) {
        const w = pick(ZIEH.map((z) => z.name)), d = rng(20, 100, 5), h = rng(10, 140, 5);
        const Z = ZIEH.find((z) => z.name === w)!, D = zuschnitt(d, h), ds = zuege(D, d, Z.b1, Z.b2);
        const nah = ds.some((x) => Math.abs(x - d) / d < 0.03);
        if (ds.length <= 3 && !nah) return { w, d, h };
      }
    }),
    draw: (p) => { const Z = ZIEH.find((z) => z.name === p.w)!; const ds = zuege(zuschnitt(p.d, p.h), p.d, Z.b1, Z.b2); return B.ziehstufen({ D: 'D', d: ds.map((_, i) => `d_${i + 1}`) }); },
    text: (p) => {
      const Z = ZIEH.find((z) => z.name === p.w)!;
      return `Eine Hülse ohne Rand aus ${p.w} hat ${l(`d = ${p.d} mm`)} und ${l(`h = ${p.h} mm`)}. Tabellenbuch: ${l(`β_1 = ${fmt(Z.b1)}`)}, ${l(`β_2 = ${fmt(Z.b2)}`)} (für jeden Weiterzug). Berechne a) den Zuschnittdurchmesser D, b) den Stempeldurchmesser d_1 im 1. Zug und c) die nötige Anzahl Züge.`;
    },
    asks: (p) => {
      const Z = ZIEH.find((z) => z.name === p.w)!, D = zuschnitt(p.d, p.h), ds = zuege(D, p.d, Z.b1, Z.b2);
      return [num('a) D', 'mm', D, 1), num('b) d_1', 'mm', D / Z.b1, 1), ganz('c) Züge', ds.length)];
    },
    fehler: (p) => {
      const Z = ZIEH.find((z) => z.name === p.w)!, D = zuschnitt(p.d, p.h);
      return fehlerOhneGleiche(asksVon('um18', p), [{ ask: 1, v: D * Z.b1, msg: 'β_1 = D : d_1, also d_1 = D : β_1 (geteilt, nicht mal).' }]);
    },
    tipps: () => ['D = √(d² + 4 · d · h)', 'd_1 = D : β_1, d_2 = d_1 : β_2, …', 'Fertig, sobald ein d_n kleiner oder gleich d ist.'],
    loesung: (p) => {
      const Z = ZIEH.find((z) => z.name === p.w)!, D = zuschnitt(p.d, p.h), ds = zuege(D, p.d, Z.b1, Z.b2);
      const zeilen = ds.map((x, i) => eq(i === 0 ? `d_1 = D : β_1 = ${fmt(D, 1)} mm : ${fmt(Z.b1)} = ${mm(x, 1)}` : `d_${i + 1} = d_${i} : β_2 = ${fmt(ds[i - 1], 1)} mm : ${fmt(Z.b2)} = ${mm(x, 1)}`));
      return [`a) ${eq(`D = √((${p.d} mm)² + 4 · ${p.d} mm · ${p.h} mm) = ${mm(D, 1)}`)}`, ...zeilen, `${ds.length === 1 ? 'd_1' : `d_${ds.length}`} ≤ d = ${p.d} mm: ${r(`${ds.length} ${ds.length === 1 ? 'Zug' : 'Züge'}`)}.`, ds.length > 1 ? 'Die Zwischenzüge wählt man etwas grösser, damit die tatsächlichen Ziehverhältnisse unter den Höchstwerten bleiben.' : 'Ein Zug genügt.'];
    },
  }),

  task({
    id: 'um19', karte: 'tiefziehen', stufe: 1, familie: 'rechnen', src: `${RB('249')}, Nr. 5`,
    title: 'Geht es in einem Zug?',
    gen: erst({ w: 'Al99,5 H111', D: 140, d: 100, o: [0, 1] }, () => {
      for (;;) {
        const Z = pick(ZIEH), d = rng(30, 120, 5), b = pick([1.3, 1.5, 1.7, 1.9, 2.1, 2.3, 2.5]);
        const D = Math.round(d * b / 5) * 5, be = D / d;
        if (Math.abs(be - Z.b1) > 0.06) return { w: Z.name, D, d, o: mische(2) };
      }
    }),
    draw: (p) => B.napf({ D: `D = ${p.D}`, d: `d = ${p.d}` }),
    text: (p) => `Eine Ronde aus ${p.w} mit ${l(`D = ${p.D} mm`)} soll auf einen Napf ohne Rand mit ${l(`d = ${p.d} mm`)} gezogen werden. Tabellenbuch: ${l(`β_1 = ${fmt(ZIEH.find((z) => z.name === p.w)!.b1)}`)}. a) Wie gross ist das Ziehverhältnis β? b) Geht es in einem Zug?`,
    asks: (p) => {
      const be = beta(p.D, p.d), ok = be <= ZIEH.find((z) => z.name === p.w)!.b1;
      return [num('a) β', '', be, 2), wahl('b) Ein Zug?', p.o, ok ? 'Ja, β ≤ β_1' : 'Nein, β > β_1', [[ok ? 'Nein, β > β_1' : 'Ja, β ≤ β_1', 'Vergleiche β mit dem erlaubten β_1 aus der Tabelle.']])];
    },
    fehler: (p) => fehlerOhneGleiche(asksVon('um19', p), [{ ask: 0, v: p.d / p.D, msg: 'Umgekehrt: β = D : d (gross durch klein, β > 1).' }]),
    tipps: () => ['β = D : d', 'β ist immer grösser als 1.', 'Ein Zug geht, wenn β nicht grösser ist als β_1.'],
    loesung: (p) => {
      const Z = ZIEH.find((z) => z.name === p.w)!, be = beta(p.D, p.d);
      return [eq(`β = D : d = ${p.D} mm : ${p.d} mm = ${fmt(be)}`), be <= Z.b1 ? `${fmt(be)} ≤ ${fmt(Z.b1)}: ${r('Ja, ein Zug genügt.')}` : `${fmt(be)} > ${fmt(Z.b1)}: ${r('Nein, es braucht mehr als einen Zug.')}`];
    },
  }),

  task({
    id: 'um20', karte: 'tiefziehen', stufe: 2, familie: 'umgekehrt', src: `${RB('249')}, Nr. 6 und 10`,
    title: 'Umgekehrt: kleinster Durchmesser und grösste Höhe',
    gen: erst({ w: 'DC01', D: 117 }, () => ({ w: pick(ZIEH.map((z) => z.name)), D: rng(60, 240, 5) })),
    draw: (p) => B.napf({ D: `D = ${p.D}`, d: 'd = ?', h: 'h = ?' }),
    text: (p) => `Ein Zuschnitt aus ${p.w} mit ${l(`D = ${p.D} mm`)} wird in einem Zug zu einem Zylinder ohne Rand gezogen. Tabellenbuch: ${l(`β_1 = ${fmt(ZIEH.find((z) => z.name === p.w)!.b1)}`)}. Berechne a) den kleinsten möglichen Durchmesser d und b) die Höhe h, die sich dabei ergibt.`,
    asks: (p) => { const d = p.D / ZIEH.find((z) => z.name === p.w)!.b1; return [num('a) d', 'mm', d, 1), num('b) h', 'mm', hoeheAus(p.D, d), 1)]; },
    fehler: (p) => {
      const Z = ZIEH.find((z) => z.name === p.w)!, d = p.D / Z.b1;
      return fehlerOhneGleiche(asksVon('um20', p), [
        { ask: 0, v: p.D * Z.b1, msg: 'β_1 = D : d, also d = D : β_1.' },
        { ask: 1, v: (p.D * p.D - d * d) / (2 * d), msg: 'h = (D² − d²) : (4 · d), Faktor 4.' },
      ]);
    },
    tipps: () => ['β_1 = D : d nach d umstellen.', 'D² = d² + 4 · d · h nach h umstellen.', 'h = (D² − d²) : (4 · d)'],
    loesung: (p) => {
      const Z = ZIEH.find((z) => z.name === p.w)!, d = p.D / Z.b1;
      return [`a) ${eq(`d = D : β_1 = ${p.D} mm : ${fmt(Z.b1)} = ${mm(d, 1)}`)}`, `b) ${eq(`h = (D² − d²) : (4 · d) = ((${p.D} mm)² − (${fmt(d, 1)} mm)²) : (4 · ${fmt(d, 1)} mm) = ${mm(hoeheAus(p.D, d), 1)}`)}`, 'Ein kleinerer Durchmesser braucht einen zweiten Zug.'];
    },
  }),

  task({
    id: 'um21', karte: 'tiefziehen', stufe: 2, familie: 'rechnen', src: `${TB('390')}, Beispiel`,
    title: 'Ziehspalt und Radien am Werkzeug',
    gen: erst({ art: 'stahl' as 'stahl' | 'al' | 'ne', D: 51, dst: 25, s: 2 }, () => {
      const dst = rng(20, 120, 5);
      return { art: pick(['stahl', 'al', 'ne'] as const), D: Math.round(dst * pick([1.4, 1.6, 1.8, 2.0])), dst, s: pick([0.5, 0.8, 1, 1.5, 2, 2.5]) };
    }),
    draw: () => B.ziehwerkzeug({ w: 'w', rr: 'r_r' }),
    text: (p) => `Tiefziehen von ${({ stahl: 'Stahlblech', al: 'Aluminiumblech', ne: 'Messingblech (sonstiges NE-Metall)' } as const)[p.art as 'stahl']} mit ${l(`s = ${fmt(p.s)} mm`)}, ${l(`D = ${p.D} mm`)}, Stempel ${l(`d_st = ${p.dst} mm`)}. Werkstofffaktor k: Stahl 0,07, Aluminium 0,02, sonstige NE-Metalle 0,04. Berechne a) den Ziehspalt w = s + k · √(10 · s), b) den Ziehringradius r_r = 0,035 · [50 + (D − d_st)] · √s und c) den Ziehringdurchmesser d_r = 2 · w + d_st.`,
    asks: (p) => {
      const k = K_SPALT[p.art as 'stahl'], w = ziehspalt(p.s, k);
      return [num('a) w', 'mm', w, 2), num('b) r_r', 'mm', ziehringRadius(p.D, p.dst, p.s), 2), num('c) d_r', 'mm', ziehringD(w, p.dst), 2)];
    },
    fehler: (p) => {
      const k = K_SPALT[p.art as 'stahl'];
      return fehlerOhneGleiche(asksVon('um21', p), [
        { ask: 0, v: p.s + k * Math.sqrt(10) * p.s, msg: 'Die Wurzel gilt für 10 · s zusammen: √(10 · s).' },
        { ask: 2, v: ziehspalt(p.s, k) + p.dst, msg: 'Der Spalt ist links und rechts: d_r = 2 · w + d_st.' },
      ]);
    },
    tipps: () => ['k aus der Tabelle wählen.', 'Die Wurzel gilt für (10 · s).', 'Der Ziehspalt liegt auf beiden Seiten des Stempels.'],
    loesung: (p) => {
      const k = K_SPALT[p.art as 'stahl'], w = ziehspalt(p.s, k);
      return [
        `a) ${eq(`w = ${fmt(p.s)} mm + ${fmt(k)} · √(10 · ${fmt(p.s)}) = ${mm(w)}`)}`,
        `b) ${eq(`r_r = 0,035 · [50 + (${p.D} − ${p.dst})] · √${fmt(p.s)} = ${mm(ziehringRadius(p.D, p.dst, p.s))}`)}`,
        `c) ${eq(`d_r = 2 · ${fmt(w)} mm + ${p.dst} mm = ${mm(ziehringD(w, p.dst))}`)}`,
        `Radius am Ziehstempel: r_st = (4 … 5) · s = ${fmt(4 * p.s)} … ${fmt(5 * p.s)} mm. Der Ziehspalt ist etwas grösser als s, damit der Werkstoff fliessen kann.`,
      ];
    },
  }),

  task({
    id: 'um22', karte: 'tiefziehen', stufe: 3, familie: 'rechnen', src: `${TB('391')}, Beispiel`,
    title: 'Tiefziehkraft',
    gen: erst({ D: 210, d1: 140, s: 1, rm: 380, bmax: 1.9 }, () => {
      const Z = pick(ZIEH), d1 = rng(30, 150, 10), b = Math.round((1.2 + Math.random() * (Z.b1 - 1.3)) * 100) / 100;
      return { D: Math.round(d1 * b), d1, s: pick([0.5, 0.8, 1, 1.2, 1.5, 2]), rm: Z.rm, bmax: Z.b1 };
    }),
    draw: () => B.ziehwerkzeug({ kraefte: true }),
    text: (p) => `Ein Zuschnitt mit ${l(`D = ${p.D} mm`)} wird im Erstzug mit ${l(`d_1 = ${p.d1} mm`)} gezogen. ${l(`s = ${fmt(p.s)} mm`)}, ${fk(`R_m = ${p.rm} N/mm²`)}, ${l(`β_max = ${fmt(p.bmax)}`)}. Berechne a) das Ziehverhältnis β und b) die Tiefziehkraft F_Z = π · (d_1 + s) · s · R_m · 1,2 · (β − 1) : (β_max − 1).`,
    asks: (p) => { const be = beta(p.D, p.d1); return [num('a) β', '', be, 2), num('b) F_Z', 'N', tiefziehkraft(p.d1, p.s, p.rm, be, p.bmax), 0)]; },
    fehler: (p) => {
      const be = beta(p.D, p.d1);
      return fehlerOhneGleiche(asksVon('um22', p), [
        { ask: 1, v: Math.PI * p.d1 * p.s * p.rm * 1.2 * ((be - 1) / (p.bmax - 1)), msg: 'Im Umfang steht (d_1 + s), nicht nur d_1. Der Unterschied ist klein, aber da.' },
        { ask: 1, v: Math.PI * (p.d1 + p.s) * p.s * p.rm * 1.2 * (be / p.bmax), msg: 'Im Bruch steht (β − 1) : (β_max − 1).' },
      ]);
    },
    tipps: () => ['β = D : d_1', 'Zuerst den Bruch (β − 1) : (β_max − 1) rechnen.', 'F_Z = π · (d_1 + s) · s · R_m · 1,2 · Bruch'],
    loesung: (p) => {
      const be = beta(p.D, p.d1), F = tiefziehkraft(p.d1, p.s, p.rm, be, p.bmax);
      return [`a) ${eq(`β = ${p.D} mm : ${p.d1} mm = ${fmt(be)}`)}`, `b) ${eq(`F_Z = π · (${p.d1} + ${fmt(p.s)}) mm · ${fmt(p.s)} mm · ${p.rm} N/mm² · 1,2 · (${fmt(be)} − 1) : (${fmt(p.bmax)} − 1) = ${fmt(F, 0)} N`)}`, `≈ ${kN(F)}. Tabellenbuch-Beispiel: 112 218 N.`];
    },
  }),

  task({
    id: 'um23', karte: 'tiefziehen', stufe: 3, familie: 'rechnen', src: TB('391'),
    title: 'Niederhalterkraft',
    gen: () => {
      const art = pick(['stahl', 'cu', 'al'] as const), d1 = rng(40, 120, 10), s = pick([0.8, 1, 1.5, 2]);
      const p = art === 'stahl' ? 2.5 : art === 'cu' ? pick([2, 2.2, 2.4]) : pick([1.2, 1.4, 1.5]);
      const rr = pick([4, 5, 6, 8]), w = Math.round((s + 0.07 * Math.sqrt(10 * s)) * 100) / 100;
      const D = Math.max(Math.round(d1 * pick([1.5, 1.7, 1.9])), Math.ceil(niederhalterD(d1, rr, w) + 20));
      return { art, d1, s, D, rr, w, p };
    },
    draw: () => B.ziehwerkzeug({ kraefte: true, w: 'w', rr: 'r_r' }),
    text: (p) => `Tiefziehen: ${l(`D = ${p.D} mm`)}, Stempel ${l(`d_1 = ${p.d1} mm`)}, Radius am Ziehring ${l(`r_r = ${p.rr} mm`)}, Ziehspalt ${l(`w = ${fmt(p.w)} mm`)}, Niederhalterdruck ${fk(`p = ${fmt(p.p)} N/mm²`)}. Berechne a) den Auflagedurchmesser des Niederhalters d_N = d_1 + 2 · (r_r + w) und b) die Niederhalterkraft F_N = π/4 · (D² − d_N²) · p.`,
    asks: (p) => { const dN = niederhalterD(p.d1, p.rr, p.w); return [num('a) d_N', 'mm', dN, 2), num('b) F_N', 'N', niederhalterkraft(p.D, dN, p.p), 0)]; },
    fehler: (p) => {
      const dN = niederhalterD(p.d1, p.rr, p.w);
      return fehlerOhneGleiche(asksVon('um23', p), [
        { ask: 0, v: p.d1 + p.rr + p.w, msg: 'Radius und Spalt sind auf beiden Seiten: mal 2.' },
        { ask: 1, v: (Math.PI / 4) * (p.D - dN) ** 2 * p.p, msg: 'Kreisringfläche: π/4 · (D² − d_N²), nicht (D − d_N)².' },
      ]);
    },
    tipps: () => ['Der Niederhalter drückt nur auf den Kreisring ausserhalb der Ziehkante.', 'd_N = d_1 + 2 · (r_r + w)', 'F_N = Kreisringfläche · p'],
    loesung: (p) => {
      const dN = niederhalterD(p.d1, p.rr, p.w), F = niederhalterkraft(p.D, dN, p.p);
      return [`a) ${eq(`d_N = ${p.d1} mm + 2 · (${p.rr} mm + ${fmt(p.w)} mm) = ${mm(dN)}`)}`, `b) ${eq(`F_N = π/4 · ((${p.D} mm)² − (${fmt(dN)} mm)²) · ${fmt(p.p)} N/mm² = ${fmt(F, 0)} N`)}`, 'Zu kleine Niederhalterkraft: Falten. Zu grosse: Risse am Boden.'];
    },
  }),

  task({
    id: 'um24', karte: 'tiefziehen', stufe: 1, familie: 'fehler', src: `${FK('116')}, Tabelle 2`,
    title: 'Fehler am Ziehteil: Was ist die Ursache?',
    gen: () => ({ q: rng(0, 2, 1), o: mische(4) }),
    draw: () => B.ziehwerkzeug(),
    text: (p) => `Am Ziehteil siehst du ${['Risse am Boden', 'Falten am Mantel', 'Ziehriefen (Kratzer längs)'][p.q]}. Was ist die wahrscheinlichste Ursache?`,
    asks: (p) => {
      const U: [string, string][] = [
        ['Niederhalterkraft zu gross', 'Risse am Boden: Der Niederhalter klemmt zu stark, oder der Ziehspalt ist zu klein.'],
        ['Niederhalterkraft zu gering', 'Falten: Der Niederhalter hält den Rand zu wenig fest.'],
        ['Schmierung ungenügend', 'Ziehriefen: Verschleiss am Ziehring oder zu wenig Schmierung.'],
        ['Ziehspalt viel zu gross', 'Ein zu grosser Ziehspalt gibt eher Falten am Mantel.'],
      ];
      const andere = U.filter((_, i) => i !== p.q && !(p.q === 1 && i === 3)).slice(0, 3);
      if (andere.length < 3) andere.push(['Zuschnitt zu klein', 'Ein zu kleiner Zuschnitt gibt ein zu niedriges Teil, keinen solchen Fehler.']);
      return [wahl('Ursache', p.o, U[p.q][0], andere)];
    },
    tipps: () => ['Der Niederhalter verhindert Falten.', 'Klemmt er zu stark, reisst der Boden.', 'Riefen kommen von Reibung.'],
    loesung: (p) => [`Richtig: ${r(['Niederhalterkraft zu gross', 'Niederhalterkraft zu gering', 'Schmierung ungenügend'][p.q])}.`, 'Risse am Boden: Werkstofffehler, Ziehspalt zu klein, Niederhalterkraft zu gross. Falten: Niederhalterkraft zu gering. Ziehriefen: Verschleiss am Ziehring, Schmierung, Ziehspalt zu klein.'],
  }),

  task({
    id: 'um25', karte: 'tiefziehen', stufe: 1, familie: 'bild', src: `${FK('115')}, ${TB('388')}`,
    title: 'Teile des Tiefziehwerkzeugs',
    gen: () => ({ nr: rng(0, 3, 1), o: mische(4) }),
    draw: () => B.ziehwerkzeug({ nummern: true }),
    text: (p) => `Wie heisst der Teil mit der Nummer ${p.nr + 1}?`,
    asks: (p) => {
      const T: [string, string][] = [
        ['Ziehstempel', 'Der Ziehstempel zieht das Blech in den Ziehring. Er gibt die Innenform.'],
        ['Niederhalter', 'Der Niederhalter presst den Rand auf den Ziehring und verhindert Falten.'],
        ['Ziehring (Ziehmatrize)', 'Der Ziehring hat die gerundete Ziehkante. Er gibt die Aussenform.'],
        ['Zuschnitt (Ronde)', 'Das ebene Blech, aus dem das Ziehteil entsteht.'],
      ];
      return [wahl('Teil', p.o, T[p.nr][0], T.filter((_, i) => i !== p.nr))];
    },
    tipps: () => ['Oben, in der Mitte, drückt nach unten: Stempel.', 'Seitlich oben, klemmt den Rand: Niederhalter.', 'Unten mit gerundeter Kante: Ziehring.'],
    loesung: (p) => [`Richtig: ${r(['Ziehstempel', 'Niederhalter', 'Ziehring (Ziehmatrize)', 'Zuschnitt (Ronde)'][p.nr])}.`, '1 Ziehstempel, 2 Niederhalter, 3 Ziehring, 4 Zuschnitt.'],
  }),

  task({
    id: 'um26', karte: 'tiefziehen', stufe: 2, familie: 'begruenden', src: `${FK('116–118')}, ${TB('389')}`,
    title: 'Hydromechanisches Tiefziehen und IHU',
    gen: () => ({ q: rng(0, 3, 1), o: mische(4) }),
    text: (p) => ['Was fehlt beim hydromechanischen Tiefziehen im Vergleich zum mechanischen Tiefziehen?', 'Warum ist die Aussenfläche beim hydromechanischen Tiefziehen besser?', 'Was wird beim Innenhochdruckumformen (IHU) umgeformt?', 'Welche Form lässt sich hydromechanisch in einem Zug ziehen, mechanisch aber kaum?'][p.q],
    asks: (p) => {
      const S: [string, string][][] = [
        [['Die Ziehmatrize', 'Stimmt: Das Wasserkissen ersetzt die Matrize. Der Stempel gibt die Form.'], ['Der Ziehstempel', 'Der Stempel gibt die Form, er bleibt.'], ['Der Niederhalter', 'Der Niederhalter spannt das Blech auch hier.'], ['Der Zuschnitt', 'Ohne Zuschnitt gibt es kein Teil.']],
        [['Keine Reibung an der Ziehkante', 'Stimmt: Ohne Matrize reibt das Blech nicht an der Ziehkante.'], ['Das Blech wird dabei etwas dicker', 'Die Blechdicke ändert sich kaum.'], ['Es wird über 900 °C warm umgeformt', 'Es wird kalt umgeformt.'], ['Der Ziehstempel ist hochglanzpoliert', 'Die Aussenseite berührt den Stempel nicht.']],
        [['Rohre, mit Druckflüssigkeit', 'Stimmt: Das Rohr weitet sich bis zu 4000 bar an die Werkzeugwand.'], ['Bleche, mit einem Gummikissen', 'Das ist Tiefziehen mit Elastikkissen.'], ['Drähte, mit einem Ziehstein', 'Das ist Durchziehen.'], ['Blöcke, mit einem Stempel', 'Das ist Strangpressen.']],
        [['Kegelig oder parabolförmig', 'Stimmt: Das Wasser drückt das Blech überall an den Stempel.'], ['Zylindrischer Napf ohne Rand', 'Der geht auch mechanisch gut.'], ['Flaches Blech mit einem Loch', 'Das ist Schneiden.'], ['Gerader Winkel aus Flachstahl', 'Das ist Biegen.']],
      ];
      const z = S[p.q];
      return [wahl('Antwort', p.o, z[0][0], z.slice(1))];
    },
    tipps: () => ['Hydromechanisch: Wasser drückt das Blech an den Stempel.', 'IHU: «Innen» hoher Druck.', 'Vorteile: grösseres Ziehverhältnis, weniger Stufen, billigeres Werkzeug.'],
    loesung: (p) => [`Richtig: ${r(['Die Ziehmatrize', 'Keine Reibung an der Ziehkante', 'Rohre, mit Druckflüssigkeit', 'Kegelig oder parabolförmig'][p.q])}.`, 'Hydromechanisch: grösseres Ziehverhältnis, kleine Radien, bessere Oberfläche, weniger Stufen. IHU: Rohre zu Hohlkörpern (Abgaskrümmer, Radträger), nur in Serie.'],
  }),

  // ================= Karte schneidkraft =================
  task({
    id: 'um27', karte: 'schneidkraft', stufe: 1, familie: 'rechnen', src: `${FK('123')}, Beispiel`,
    title: 'Schneidkraft für eine Scheibe',
    gen: erst({ d: 20, s: 5, rm: 560 }, () => ({ d: rng(10, 80, 5), s: pick([1, 1.5, 2, 3, 4, 5, 6]), rm: pick([360, 420, 470, 510, 560, 680]) })),
    draw: () => B.schneidwerkzeug({ art: 'ausschneiden' }),
    text: (p) => `Aus Stahlblech mit ${l(`s = ${fmt(p.s)} mm`)} wird eine Scheibe ${l(`d = ${p.d} mm`)} ausgeschnitten. Maximale Zugfestigkeit ${fk(`R_m max = ${p.rm} N/mm²`)}. Berechne a) die Länge der Schnittlinie l, b) die Scherfläche S, c) τ_aB max und d) die Schneidkraft F.`,
    asks: (p) => {
      const lS = Math.PI * p.d, S = scherflaeche(lS, p.s), tau = scherfest(p.rm);
      return [num('a) l', 'mm', lS, 1), num('b) S', 'mm²', S, 0), num('c) τ_aB max', 'N/mm²', tau, 0), num('d) F', 'N', schneidkraft(S, tau), 0)];
    },
    fehler: (p) => {
      const S = scherflaeche(Math.PI * p.d, p.s);
      return fehlerOhneGleiche(asksVon('um27', p), [
        { ask: 1, v: (Math.PI * p.d * p.d) / 4, msg: 'Das ist die Kreisfläche. Geschert wird der Rand: S = l · s.' },
        { ask: 3, v: S * p.rm, msg: 'Mit R_m statt τ_aB max gerechnet. τ_aB max ≈ 0,8 · R_m max.' },
      ]);
    },
    tipps: () => ['l = π · d', 'S = l · s (Mantel des Schnitts)', 'τ_aB max = 0,8 · R_m max, F = S · τ_aB max'],
    loesung: (p) => {
      const lS = Math.PI * p.d, S = scherflaeche(lS, p.s), tau = scherfest(p.rm), F = schneidkraft(S, tau);
      return [`a) ${eq(`l = π · ${p.d} mm = ${mm(lS, 1)}`)}`, `b) ${eq(`S = ${fmt(lS, 1)} mm · ${fmt(p.s)} mm = ${fmt(S, 0)} mm²`)}`, `c) ${eq(`τ_aB max = 0,8 · ${p.rm} N/mm² = ${fmt(tau, 0)} N/mm²`)}`, `d) ${eq(`F = ${fmt(S, 0)} mm² · ${fmt(tau, 0)} N/mm² = ${fmt(F, 0)} N ≈ ${kN(F)}`)}`, 'Nimm den grössten R_m-Wert (R_m max), damit die Presse sicher reicht.'];
    },
  }),

  task({
    id: 'um28', karte: 'schneidkraft', stufe: 2, familie: 'rechnen', src: `${TB('379')}, Beispiel`,
    title: 'Schneidkraft und Schneidarbeit',
    gen: erst({ S: 236, s: 2.5, rm: 510 }, () => ({ S: rng(80, 900, 2), s: pick([1, 1.5, 2, 2.5, 3, 4]), rm: pick([360, 420, 470, 510, 560]) })),
    draw: (p) => B.kraftHub({ F: 'F', s: `s = ${fmt(p.s)}` }),
    text: (p) => `Scherfläche ${l(`S = ${p.S} mm²`)}, Blechdicke ${l(`s = ${fmt(p.s)} mm`)}, ${fk(`R_m max = ${p.rm} N/mm²`)}. Berechne a) τ_aB max, b) die Schneidkraft F in kN und c) die Schneidarbeit W = 2/3 · F · s in N · m.`,
    asks: (p) => { const tau = scherfest(p.rm), F = schneidkraft(p.S, tau); return [num('a) τ_aB max', 'N/mm²', tau, 0), num('b) F', 'kN', F / 1000, 2), num('c) W', 'N·m', schneidarbeit(F, p.s), 1)]; },
    fehler: (p) => {
      const F = schneidkraft(p.S, scherfest(p.rm));
      return fehlerOhneGleiche(asksVon('um28', p), [
        { ask: 2, v: F * p.s, msg: 'Einheiten: N · mm ist nicht N · m. Durch 1000 teilen, und 2/3 nicht vergessen.' },
        { ask: 2, v: (F * p.s) / 1000, msg: 'Die Kraft ist nicht über den ganzen Weg maximal. W = 2/3 · F · s.' },
      ]);
    },
    tipps: () => ['τ_aB max ≈ 0,8 · R_m max', 'F = S · τ_aB max', 'W = 2/3 · F · s; kN · mm = N · m'],
    loesung: (p) => {
      const tau = scherfest(p.rm), F = schneidkraft(p.S, tau), W = schneidarbeit(F, p.s);
      return [`a) ${eq(`τ_aB max = 0,8 · ${p.rm} = ${fmt(tau, 0)} N/mm²`)}`, `b) ${eq(`F = ${p.S} mm² · ${fmt(tau, 0)} N/mm² = ${fmt(F, 0)} N = ${kN(F, 2)}`)}`, `c) ${eq(`W = 2/3 · ${fmt(F / 1000, 3)} kN · ${fmt(p.s)} mm = ${fmt(W, 1)} kN · mm = ${fmt(W, 1)} N · m`)}`, 'Die Fläche unter der Kraft-Hub-Linie ist die Arbeit. Man ersetzt sie durch ein Rechteck mit 2/3 · F.'];
    },
  }),

  task({
    id: 'um29', karte: 'schneidkraft', stufe: 3, familie: 'rechnen', src: `${RB('251')}, Beispiel`,
    title: 'Kann die Presse im Dauerhub arbeiten?',
    gen: erst({ Fn: 250, H: 30, F: 207466, s: 4, o: [0, 1] }, () => {
      for (;;) {
        const Fn = pick([40, 63, 100, 160, 250, 400]), H = pick([10, 15, 20, 30, 40]), s = pick([1, 1.5, 2, 3, 4, 5]);
        const F = Math.round(Fn * 1000 * pick([0.5, 0.7, 0.85, 0.95]));
        const W = schneidarbeit(F, s), WD = arbeitDauer(Fn, H);
        if (Math.abs(W - WD) / WD > 0.06) return { Fn, H, F, s, o: mische(2) };
      }
    }),
    draw: () => B.presse({ H: 'H', h: 'h' }),
    text: (p) => `Exzenterpresse mit festem Hub: ${fk(`F_n = ${p.Fn} kN`)}, ${l(`H = ${p.H} mm`)}. Das Werkstück braucht ${fk(`F = ${fmt(p.F / 1000, 3)} kN`)} bei ${l(`s = ${fmt(p.s)} mm`)}. Berechne a) die Schneidarbeit W, b) das Arbeitsvermögen im Dauerhub W_D = F_n · H : 15 und c) entscheide, ob die Presse im Dauerhub arbeiten kann.`,
    asks: (p) => {
      const W = schneidarbeit(p.F, p.s), WD = arbeitDauer(p.Fn, p.H), ok = W <= WD && p.F <= p.Fn * 1000;
      return [num('a) W', 'N·m', W, 1), num('b) W_D', 'N·m', WD, 1), wahl('c) Dauerhub?', p.o, ok ? 'Ja, F ≤ F_n und W ≤ W_D' : 'Nein, W ist grösser als W_D', [[ok ? 'Nein, W ist grösser als W_D' : 'Ja, F ≤ F_n und W ≤ W_D', 'Beide Bedingungen prüfen: F ≤ F_n und W ≤ W_D.']])];
    },
    fehler: (p) => fehlerOhneGleiche(asksVon('um29', p), [{ ask: 1, v: (p.Fn * p.H) / 30, msg: 'W_D = F_n · H : 15 (aus r · (1 − cos 30°) mit r = H : 2).' }]),
    tipps: () => ['W = 2/3 · F · s', 'W_D = F_n · H : 15 (kN · mm = N · m)', 'Beide Bedingungen: F ≤ F_n und W ≤ W_D.'],
    loesung: (p) => {
      const W = schneidarbeit(p.F, p.s), WD = arbeitDauer(p.Fn, p.H), ok = W <= WD;
      return [`a) ${eq(`W = 2/3 · ${fmt(p.F / 1000, 3)} kN · ${fmt(p.s)} mm = ${fmt(W, 1)} N · m`)}`, `b) ${eq(`W_D = ${p.Fn} kN · ${p.H} mm : 15 = ${fmt(WD, 1)} N · m`)}`, `c) F ${p.F <= p.Fn * 1000 ? '≤' : '>'} F_n, W ${ok ? '≤' : '>'} W_D: ${r(ok ? 'Dauerhub möglich.' : 'Dauerhub nicht möglich.')}`, ok ? '' : `Im Einzelhub hätte die Presse W_E = 2 · W_D = ${fmt(2 * WD, 0)} N · m.`].filter(Boolean);
    },
  }),

  task({
    id: 'um30', karte: 'schneidkraft', stufe: 2, familie: 'kette', src: TB('379'),
    title: 'Kombiniert: Scheibe mit Loch in einem Hub',
    gen: () => ({ D: rng(30, 90, 5), d: rng(8, 24, 2), s: pick([1, 1.5, 2, 3]), tau: pick([280, 340, 380, 420, 450]) }),
    draw: (p) => B.schnittteil({ form: 'platte', a: `${p.D}`, b: `${p.D}`, d: `Loch ⌀${p.d}`, quadrat: true }),
    text: (p) => `Ein Gesamtschneidwerkzeug schneidet in einem Hub ein quadratisches Blech ${l(`${p.D} mm × ${p.D} mm`)} mit einem Loch ${l(`⌀${p.d} mm`)} aus. ${l(`s = ${fmt(p.s)} mm`)}, ${fk(`τ_aB max = ${p.tau} N/mm²`)}. Berechne a) die gesamte Schnittlänge l, b) die Schneidkraft F in kN.`,
    asks: (p) => { const lS = 4 * p.D + Math.PI * p.d; return [num('a) l', 'mm', lS, 1), num('b) F', 'kN', schneidkraft(scherflaeche(lS, p.s), p.tau) / 1000, 1)]; },
    fehler: (p) => fehlerOhneGleiche(asksVon('um30', p), [
      { ask: 0, v: 4 * p.D, msg: 'Das Loch wird im selben Hub geschnitten: Seine Schnittlänge kommt dazu.' },
      { ask: 0, v: 4 * p.D + (Math.PI * p.d * p.d) / 4, msg: 'Fürs Loch zählt der Umfang π · d, nicht die Fläche.' },
    ]),
    tipps: () => ['Aussen: 4 Seiten. Innen: Umfang des Lochs.', 'l = 4 · a + π · d', 'F = l · s · τ_aB max'],
    loesung: (p) => {
      const lS = 4 * p.D + Math.PI * p.d, F = schneidkraft(scherflaeche(lS, p.s), p.tau);
      return [`a) ${eq(`l = 4 · ${p.D} mm + π · ${p.d} mm = ${mm(lS, 1)}`)}`, `b) ${eq(`F = ${fmt(lS, 1)} mm · ${fmt(p.s)} mm · ${p.tau} N/mm² = ${fmt(F, 0)} N ≈ ${kN(F)}`)}`, 'Im Folgeschneidwerkzeug wären Loch und Aussenform in zwei Stufen, aber auch im selben Hub (an zwei Teilen).'];
    },
  }),

  task({
    id: 'um31', karte: 'schneidkraft', stufe: 3, familie: 'umgekehrt', src: `${RB('251')}, Nr. 5`,
    title: 'Umgekehrt: grösste Scheibe für den Stanzautomaten',
    gen: erst({ Fn: 80, H: 20, s: 3.5, rm: 95 }, () => ({ Fn: pick([40, 63, 80, 100, 160]), H: pick([10, 15, 20, 30]), s: pick([1, 1.5, 2, 3, 4]), rm: pick([95, 145, 270, 360, 420]) })),
    draw: () => B.presse({ H: 'H', h: 's' }),
    text: (p) => `Stanzautomat: ${fk(`F_n = ${p.Fn} kN`)}, ${l(`H = ${p.H} mm`)}, Dauerhub. Ausgeschnitten werden Scheiben mit ${l(`s = ${fmt(p.s)} mm`)}, ${fk(`R_m max = ${p.rm} N/mm²`)}. Berechne a) W_D, b) τ_aB max und c) den grössten Scheibendurchmesser d. Prüfe beide Grenzen: F ≤ F_n und W = 2/3 · F · s ≤ W_D.`,
    asks: (p) => {
      const WD = arbeitDauer(p.Fn, p.H), tau = scherfest(p.rm);
      const Fmax = Math.min(p.Fn * 1000, (1.5 * WD * 1000) / p.s);
      return [num('a) W_D', 'N·m', WD, 1), num('b) τ_aB max', 'N/mm²', tau, 0), num('c) d', 'mm', Fmax / (Math.PI * p.s * tau), 1)];
    },
    fehler: (p) => {
      const WD = arbeitDauer(p.Fn, p.H), tau = scherfest(p.rm), Fw = (1.5 * WD * 1000) / p.s, Fn = p.Fn * 1000;
      return fehlerOhneGleiche(asksVon('um31', p), [
        { ask: 2, v: Math.max(Fn, Fw) / (Math.PI * p.s * tau), msg: 'Die kleinere Grenze entscheidet: Kraft und Arbeit müssen beide reichen.' },
      ]);
    },
    tipps: () => ['W_D = F_n · H : 15', 'Grösste Kraft aus der Arbeit: F = 3/2 · W_D : s. Die kleinere der beiden Kräfte gilt.', 'd = F : (π · s · τ_aB max)'],
    loesung: (p) => {
      const WD = arbeitDauer(p.Fn, p.H), tau = scherfest(p.rm), Fw = (1.5 * WD * 1000) / p.s, Fn = p.Fn * 1000, F = Math.min(Fn, Fw);
      return [
        `a) ${eq(`W_D = ${p.Fn} kN · ${p.H} mm : 15 = ${fmt(WD, 1)} N · m`)}`,
        `b) ${eq(`τ_aB max = 0,8 · ${p.rm} = ${fmt(tau, 0)} N/mm²`)}`,
        `Grenze Arbeit: ${eq(`F = 3/2 · ${fmt(WD * 1000, 0)} N·mm : ${fmt(p.s)} mm = ${fmt(Fw, 0)} N`)}; Grenze Kraft: F_n = ${fmt(Fn, 0)} N. ${Fw < Fn ? 'Die Arbeit begrenzt.' : 'Die Kraft begrenzt.'}`,
        `c) ${eq(`d = ${fmt(F, 0)} N : (π · ${fmt(p.s)} mm · ${fmt(tau, 0)} N/mm²) = ${mm(F / (Math.PI * p.s * tau), 1)}`)}`,
      ];
    },
  }),

  task({
    id: 'um32', karte: 'schneidkraft', stufe: 2, familie: 'fehler', src: FK('123'),
    title: 'Fehler finden in der Schneidkraft-Rechnung',
    gen: () => ({ d: rng(20, 60, 5), s: pick([2, 3, 4]), rm: pick([400, 450, 500]), f: rng(0, 2, 1), o: mische(4) }),
    text: (p) => {
      const lS = Math.PI * p.d, tau = 0.8 * p.rm;
      const z1 = p.f === 0 ? `l = π · d : 2 = ${fmt(lS / 2, 1)} mm` : `l = π · d = ${fmt(lS, 1)} mm`;
      const lW = p.f === 0 ? lS / 2 : lS;
      const z2 = `S = l · s = ${fmt(lW * p.s, 0)} mm²`;
      const z3 = p.f === 1 ? `τ_aB max = R_m max = ${p.rm} N/mm²` : `τ_aB max = 0,8 · R_m max = ${fmt(tau, 0)} N/mm²`;
      const tW = p.f === 1 ? p.rm : tau;
      const z4 = p.f === 2 ? `F = S · τ_aB max = ${fmt((lW * p.s * tW) / 1000, 0)} N` : `F = S · τ_aB max = ${fmt(lW * p.s * tW, 0)} N`;
      return `Scheibe ${l(`d = ${p.d} mm`)}, ${l(`s = ${p.s} mm`)}, ${fk(`R_m max = ${p.rm} N/mm²`)}. Ein Lernender rechnet:<br>Zeile 1: ${z1}<br>Zeile 2: ${z2}<br>Zeile 3: ${z3}<br>Zeile 4: ${z4}<br>In welcher Zeile steckt der Fehler?`;
    },
    asks: (p) => {
      const Z: [string, string][] = [
        ['Zeile 1', 'Die Schnittlänge ist der ganze Umfang π · d.'],
        ['Zeile 3', 'τ_aB max ≈ 0,8 · R_m max, nicht R_m.'],
        ['Zeile 4', 'mm² · N/mm² = N. Hier wurde durch 1000 geteilt, aber N geschrieben.'],
        ['Zeile 2', 'S = l · s stimmt.'],
      ];
      return [wahl('Fehler', p.o, Z[p.f][0], Z.filter((_, i) => i !== p.f))];
    },
    tipps: () => ['Prüfe jede Zeile mit der Formel.', 'l = π · d, S = l · s', 'τ_aB max = 0,8 · R_m max, F = S · τ in N'],
    loesung: (p) => {
      const S = Math.PI * p.d * p.s, F = S * 0.8 * p.rm;
      return [`Fehler in ${r(['Zeile 1', 'Zeile 3', 'Zeile 4'][p.f])}.`, `Richtig: ${eq(`F = π · ${p.d} mm · ${p.s} mm · ${fmt(0.8 * p.rm, 0)} N/mm² = ${fmt(F, 0)} N ≈ ${kN(F)}`)}`];
    },
  }),

  task({
    id: 'um33', karte: 'schneidkraft', stufe: 1, familie: 'schaetzen',
    title: 'Kopfrechnen: Schneidkraft',
    gen: () => ({ l: pick([50, 100, 200, 250]), s: pick([1, 2, 4]), tau: pick([250, 300, 400, 500]), o: mische(4) }),
    text: (p) => `Ohne Taschenrechner: Schnittlänge ${l(`l = ${p.l} mm`)}, ${l(`s = ${p.s} mm`)}, ${fk(`τ_aB max = ${p.tau} N/mm²`)}. Wie gross ist die Schneidkraft F?`,
    asks: (p) => {
      const F = p.l * p.s * p.tau;
      return [wahl('F', p.o, kN(F, 0), [[kN(F * 10, 0), 'Zehnmal zu gross. N in kN: durch 1000.'], [kN(F / 10, 0), 'Zehnmal zu klein.'], [kN(F * 0.8, 0), 'τ_aB max ist schon die Scherfestigkeit. Nicht nochmals mal 0,8.']])];
    },
    tipps: (p) => [`S = ${p.l} · ${p.s} = ${p.l * p.s} mm²`, `F = ${p.l * p.s} mm² · ${p.tau} N/mm²`, '1000 N = 1 kN'],
    loesung: (p) => [eq(`F = ${p.l} mm · ${p.s} mm · ${p.tau} N/mm² = ${fmt(p.l * p.s * p.tau, 0)} N = ${kN(p.l * p.s * p.tau, 0)}`)],
  }),

  // ================= Karte werkzeug =================
  task({
    id: 'um34', karte: 'werkzeug', stufe: 2, familie: 'rechnen', src: `${RB('239')}, Beispiel`,
    title: 'Schneidspalt: Masse von Stempel und Schneidplatte',
    gen: erst({ s: 2, tau: 500, frei: true, d: 8, a: 25, b: 30 }, () => {
      const z = rng(0, SPALT_S.length - 1, 1);
      return { s: pick([SPALT_S[z][0], SPALT_S[z][1]]), tau: pick([220, 320, 380, 450, 520, 650]), frei: pick([true, false]), d: rng(4, 20, 1), a: rng(15, 60, 1), b: rng(20, 80, 1) };
    }),
    draw: (p) => B.schneidwerkzeug({ u: 'u', zeigeSoll: true, art: 'lochen' }),
    text: (p) => {
      const T = (p.frei ? [[0.01, 0.015, 0.02, 0.025], [0.015, 0.02, 0.03, 0.04], [0.02, 0.03, 0.04, 0.05], [0.03, 0.05, 0.06, 0.08], [0.04, 0.07, 0.1, 0.12], [0.06, 0.09, 0.12, 0.16]] : [[0.015, 0.02, 0.025, 0.03], [0.025, 0.03, 0.04, 0.05], [0.03, 0.04, 0.05, 0.05], [0.05, 0.07, 0.09, 0.11], [0.08, 0.11, 0.14, 0.17], [0.11, 0.15, 0.19, 0.23]]);
      const zeilen = SPALT_S.map(([x, y], i) => `s ${fmt(x)} … ${fmt(y)}: ${T[i].map((u) => fmt(u, u < 0.1 ? 3 : 2)).join(' / ')}`).join('; ');
      return `Ein Schnittteil (Platte ${l(`${p.a} × ${p.b} mm`)} mit Loch ${l(`⌀${p.d} mm`)}) wird aus Blech mit ${l(`s = ${fmt(p.s)} mm`)}, ${fk(`τ_aB = ${p.tau} N/mm²`)} geschnitten. Schneidplatte ${p.frei ? 'mit' : 'ohne'} Freiwinkel. Tabelle Schneidspalt u in mm (Spalten τ_aB ${SPALT_TAU.join(' / ')}): ${zeilen}. Bestimme a) u, b) den Durchmesser des Schneidplattendurchbruchs fürs Lochen und c) die Stempelmasse a_1 und d) b_1 fürs Ausschneiden.`;
    },
    asks: (p) => {
      const u = schneidspalt(p.s, p.tau, p.frei);
      return [tab('a) u', 'mm', u, 3), num('b) D Platte', 'mm', plattenMass(p.d, u), 2, 0.0004), num('c) a_1', 'mm', stempelMass(p.a, u), 2, 0.0002), num('d) b_1', 'mm', stempelMass(p.b, u), 2, 0.0002)];
    },
    fehler: (p) => {
      const u = schneidspalt(p.s, p.tau, p.frei);
      return fehlerOhneGleiche(asksVon('um34', p), [
        { ask: 1, v: p.d - 2 * u, msg: 'Beim Lochen hat der Stempel das Sollmass. Die Schneidplatte ist grösser: D = d + 2 · u.' },
        { ask: 2, v: p.a + 2 * u, msg: 'Beim Ausschneiden hat die Schneidplatte das Sollmass. Der Stempel ist kleiner: a_1 = a − 2 · u.' },
        { ask: 1, v: p.d + u, msg: 'Der Spalt ist auf beiden Seiten: 2 · u.' },
      ]);
    },
    tipps: () => ['u in der Zeile der Blechdicke und der Spalte von τ_aB ablesen.', 'Lochen: Stempel = Sollmass, Platte = d + 2 · u.', 'Ausschneiden: Platte = Sollmass, Stempel = a − 2 · u.'],
    loesung: (p) => {
      const u = schneidspalt(p.s, p.tau, p.frei);
      return [`a) Tabelle (${p.frei ? 'mit' : 'ohne'} Freiwinkel): ${eq(`u = ${fmt(u, 3)} mm`)}`, `b) ${eq(`D = ${p.d} mm + 2 · ${fmt(u, 3)} mm = ${mm(plattenMass(p.d, u))}`)}`, `c) ${eq(`a_1 = ${p.a} mm − 2 · ${fmt(u, 3)} mm = ${mm(stempelMass(p.a, u))}`)}`, `d) ${eq(`b_1 = ${p.b} mm − 2 · ${fmt(u, 3)} mm = ${mm(stempelMass(p.b, u))}`)}`, 'Merke: Das Werkzeug, das die Form des fertigen Teils berührt, hat das Sollmass.'];
    },
  }),

  task({
    id: 'um35', karte: 'werkzeug', stufe: 1, familie: 'rechnen', src: `${FK('126')}, Wiederholung 2`,
    title: 'Schneidspalt aus der Zugfestigkeit',
    gen: erst({ s: 1, rm: 520 }, () => ({ s: pick([0.5, 0.8, 1, 1.5, 2, 3]), rm: pick([300, 380, 460, 520, 600, 700]) })),
    draw: () => B.schneidwerkzeug({ u: 'u = ?' }),
    text: (p) => `Blechteile aus Baustahl mit ${l(`s = ${fmt(p.s)} mm`)} und ${fk(`R_m = ${p.rm} N/mm²`)} werden ausgeschnitten. Schneidplatte mit Freiwinkel. Tabellenbuch, Schneidspalt mit Freiwinkel für τ_aB 251 … 400 / 401 … 600 / über 600: s 0,4 … 0,6: 0,015 / 0,02 / 0,025; s 0,7 … 0,8: 0,02 / 0,03 / 0,04; s 0,9 … 1: 0,03 / 0,04 / 0,05; s 1,5 … 2: 0,05 / 0,06 / 0,08; s 2,5 … 3: 0,07 / 0,10 / 0,12. Bestimme a) τ_aB ≈ 0,8 · R_m und b) den Schneidspalt u.`,
    asks: (p) => { const tau = scherfest(p.rm); return [num('a) τ_aB', 'N/mm²', tau, 0), tab('b) u', 'mm', schneidspalt(p.s, tau, true), 3)]; },
    fehler: (p) => fehlerOhneGleiche(asksVon('um35', p), [{ ask: 1, v: schneidspalt(p.s, p.rm, true), msg: 'Mit R_m statt τ_aB in die Tabelle gegangen. Zuerst τ_aB ≈ 0,8 · R_m rechnen.' }]),
    tipps: () => ['Die Tabelle braucht die Scherfestigkeit, nicht R_m.', 'τ_aB ≈ 0,8 · R_m', 'Zeile = Blechdicke, Spalte = τ_aB'],
    loesung: (p) => { const tau = scherfest(p.rm); return [`a) ${eq(`τ_aB ≈ 0,8 · ${p.rm} N/mm² = ${fmt(tau, 0)} N/mm²`)}`, `b) Spalte «${SPALT_TAU[tau <= 250 ? 0 : tau <= 400 ? 1 : tau <= 600 ? 2 : 3]}»: ${eq(`u = ${fmt(schneidspalt(p.s, tau, true), 3)} mm`)}`, 'Fachkunde: Schneidspalt bis etwa 5 % der Blechdicke, beim Feinschneiden nur 0,5 %.']; },
  }),

  task({
    id: 'um36', karte: 'werkzeug', stufe: 1, familie: 'bild', src: `${RB('239')}, ${TB('382')}`,
    title: 'Lochen oder Ausschneiden: Wer hat das Sollmass?',
    gen: () => ({ art: pick(['lochen', 'ausschneiden'] as const), o: mische(4) }),
    draw: (p) => B.schneidwerkzeug({ art: p.art, u: 'u' }),
    text: (p) => (p.art === 'lochen' ? 'Beim Lochen ist das ausgestanzte Loch das Werkstück.' : 'Beim Ausschneiden ist das herausfallende Teil das Werkstück.') + ' Welches Werkzeugteil erhält das Sollmass des Werkstücks?',
    asks: (p) => {
      const loch = p.art === 'lochen';
      return [wahl('Sollmass', p.o, loch ? 'Der Schneidstempel' : 'Die Schneidplatte', [
        [loch ? 'Die Schneidplatte' : 'Der Schneidstempel', loch ? 'Die Schneidplatte ist beim Lochen um 2 · u grösser.' : 'Der Stempel ist beim Ausschneiden um 2 · u kleiner.'],
        ['Beide gleich gross', 'Dann gäbe es keinen Schneidspalt.'],
        ['Die Führungsplatte', 'Die Führungsplatte führt nur den Stempel.'],
      ])];
    },
    tipps: () => ['Das Loch wird vom Stempel geformt.', 'Ein ausgeschnittenes Teil fällt durch die Schneidplatte.', 'Das Gegenwerkzeug bekommt den Spalt 2 · u.'],
    loesung: (p) => [p.art === 'lochen' ? `Lochen: ${r('Stempel = Sollmass')}, Schneidplatte D = d + 2 · u.` : `Ausschneiden: ${r('Schneidplatte = Sollmass')}, Stempel d = D − 2 · u.`],
  }),

  task({
    id: 'um37', karte: 'werkzeug', stufe: 2, familie: 'begruenden', src: `${FK('125–126')}, Wiederholung 4`,
    title: 'Welches Schneidwerkzeug?',
    gen: () => ({ q: rng(0, 3, 1), o: mische(4) }),
    text: (p) => `Welches Schneidwerkzeug eignet sich für ${['Scheiben mit Bohrung, viele Stück, Lage der Bohrung nicht kritisch', 'Teile, bei denen die Aussenkontur sehr genau zur Bohrung liegen muss', 'Teile mit gratfreier, glatter und rechtwinkliger Schnittfläche', 'kleine Blechteile mit gebogenen Bereichen, in einem Werkzeug'][p.q]}?`,
    asks: (p) => {
      const W: [string, string][] = [
        ['Folgeschneidwerkzeug', 'Mehrere Stufen nacheinander: erst lochen, dann ausschneiden.'],
        ['Gesamtschneidwerkzeug', 'Innen- und Aussenform in einem Hub in derselben Lage: keine Lageabweichung.'],
        ['Feinschneidwerkzeug', 'Schneidspalt nur 0,5 % von s, Ringzacke: glatte, rechtwinklige Schnittfläche.'],
        ['Folgeverbundwerkzeug', 'Schneid- und Umformstufen in einem Werkzeug.'],
      ];
      return [wahl('Werkzeug', p.o, W[p.q][0], W.filter((_, i) => i !== p.q))];
    },
    tipps: () => ['Folge: mehrere Stufen. Gesamt: alles in einer Lage.', 'Fein: Ringzacke, dreifach wirkende Presse.', 'Verbund: Schneiden und Umformen.'],
    loesung: (p) => [`Richtig: ${r(['Folgeschneidwerkzeug', 'Gesamtschneidwerkzeug', 'Feinschneidwerkzeug', 'Folgeverbundwerkzeug'][p.q])}.`, 'Gesamtschneiden schliesst Lageabweichungen aus ungenauem Vorschub aus. Feinschneiden braucht etwa die doppelte Schneidkraft.'],
  }),

  task({
    id: 'um38', karte: 'werkzeug', stufe: 2, familie: 'begruenden', src: FK('124'),
    title: 'Führungsart des Schneidwerkzeugs',
    gen: () => ({ q: rng(0, 3, 1), o: mische(4) }),
    text: (p) => `${['Grosse Scheiben in kleiner Stückzahl. Der Stössel der Presse führt den Stempel.', 'Mittlere bis hohe Stückzahl. Die Führungsplatte dient zugleich als Abstreifer.', 'Höchste Genauigkeit, zwei oder vier gehärtete Säulen.', 'Sehr viele Hübe pro Minute, kurze Hübe, spielfrei und wartungsarm.'][p.q]} Welche Führung passt?`,
    asks: (p) => {
      const F: [string, string][] = [
        ['Ohne Führung', 'Der Stempel wird nur vom Pressenstössel geführt. Billig, ungenau.'],
        ['Plattenführung', 'Die Führungsplatte hat denselben Durchbruch wie die Schneidplatte.'],
        ['Säulenführung mit Gleitbuchsen', 'Genaueste Führung, gut bei kleinen Hubzahlen und Seitenkräften.'],
        ['Säulenführung mit Wälzführung', 'Für grosse Hubzahlen: spielfrei, leichtgängig, wenig Wärme.'],
      ];
      return [wahl('Führung', p.o, F[p.q][0], F.filter((_, i) => i !== p.q))];
    },
    tipps: () => ['Je höher Stückzahl und Genauigkeit, desto besser die Führung.', 'Platte = Abstreifer.', 'Wälzführung für viele Hübe.'],
    loesung: (p) => [`Richtig: ${r(['Ohne Führung', 'Plattenführung', 'Säulenführung mit Gleitbuchsen', 'Säulenführung mit Wälzführung'][p.q])}.`],
  }),

  task({
    id: 'um39', karte: 'werkzeug', stufe: 2, familie: 'waswaere', src: `${FK('123')}, ${RB('239')}`,
    title: 'Was wäre wenn: falscher Schneidspalt',
    gen: () => ({ q: rng(0, 1, 1), o: mische(4) }),
    draw: (p) => B.schneidwerkzeug({ u: p.q === 0 ? 'u zu gross' : 'u zu klein' }),
    text: (p) => `Der Schneidspalt ist ${p.q === 0 ? 'viel zu gross' : 'viel zu klein'}. Was beobachtest du?`,
    asks: (p) => p.q === 0
      ? [wahl('Folge', p.o, 'Raue Schnittfläche, starker Grat', [['Glatte Schnittfläche, kein Grat', 'Das gibt das Feinschneiden mit sehr kleinem Spalt.'], ['Werkzeug verschleisst sehr schnell', 'Schneller Verschleiss kommt von zu kleinem Spalt.'], ['Teil wird gratfrei, aber krumm', 'Gratfrei wird es mit zu grossem Spalt nicht.']])]
      : [wahl('Folge', p.o, 'Werkzeug verschleisst schnell', [['Raue Schnittfläche, starker Grat', 'Das ist das Zeichen für zu grossen Spalt.'], ['Schneidkraft wird kleiner', 'Die Schneidkraft steigt eher.'], ['Blech fällt ohne Kraft durch', 'Ohne Kraft wird nichts geschnitten.']])],
    tipps: () => ['Der Spalt beeinflusst Grat, Schnittfläche und Standzeit.', 'Fachkunde: Rau, brüchig, starker Grat = Spalt zu gross.', 'Ein enger Spalt belastet die Schneidkanten.'],
    loesung: (p) => [p.q === 0 ? `Zu gross: ${r('raue, brüchige Schnittfläche und starker Grat')}.` : `Zu klein: ${r('hohe Belastung der Schneidkanten, kurze Standzeit')}.`, 'Richtwert: 2 … 5 % der Blechdicke, Feinschneiden 0,5 %.'],
  }),

  // ================= Karte streifen =================
  task({
    id: 'um40', karte: 'streifen', stufe: 1, familie: 'rechnen', src: `${RB('242')}, Nr. 1`,
    title: 'Scheiben einreihig: Streifen und Ausnutzung',
    gen: erst({ d: 36, e: 2.1, a: 2.1 }, () => ({ d: rng(10, 80, 2), e: pick([0.9, 1.0, 1.3, 1.5, 1.6, 2.1]), a: pick([0.9, 1.0, 1.3, 1.5, 1.6, 2.1]) })),
    draw: (p) => B.streifen({ form: 'rund', reihen: 1, B: 'B', V: 'V', e: 'e', a: 'a', d: `⌀${p.d}` }),
    text: (p) => `Aus einem Stahlblechstreifen werden Scheiben ${l(`d = ${p.d} mm`)} einreihig ausgeschnitten. Stegbreite ${l(`e = ${fmt(p.e)} mm`)}, Randbreite ${l(`a = ${fmt(p.a)} mm`)}. Berechne a) die Streifenbreite B, b) den Streifenvorschub V und c) den Ausnutzungsgrad η in %.`,
    asks: (p) => {
      const Bb = streifenbreite(p.d, p.a), V = vorschub(p.d, p.e), A = (Math.PI * p.d * p.d) / 4;
      return [num('a) B', 'mm', Bb, 1), num('b) V', 'mm', V, 1), num('c) η', '%', ausnutzung(1, A, V, Bb) * 100, 1)];
    },
    fehler: (p) => fehlerOhneGleiche(asksVon('um40', p), [
      { ask: 0, v: p.d + p.a, msg: 'Der Rand ist auf beiden Seiten: B = d + 2 · a.' },
      { ask: 2, v: ausnutzung(1, p.d * p.d, vorschub(p.d, p.e), streifenbreite(p.d, p.a)) * 100, msg: 'Kreisfläche: π · d² : 4, nicht d².' },
    ]),
    tipps: () => ['B = d + 2 · a', 'V = d + e', 'η = A : (V · B), A = π · d² : 4'],
    loesung: (p) => {
      const Bb = streifenbreite(p.d, p.a), V = vorschub(p.d, p.e), A = (Math.PI * p.d * p.d) / 4, et = ausnutzung(1, A, V, Bb);
      return [`a) ${eq(`B = ${p.d} mm + 2 · ${fmt(p.a)} mm = ${mm(Bb, 1)}`)}`, `b) ${eq(`V = ${p.d} mm + ${fmt(p.e)} mm = ${mm(V, 1)}`)}`, `c) ${eq(`η = (π · ${p.d}² : 4) : (${fmt(V, 1)} · ${fmt(Bb, 1)}) = ${fmt(A, 1)} : ${fmt(V * Bb, 1)} = ${fmt(et * 100, 1)} %`)}`, 'Runde Teile lassen immer Ecken übrig. Mehr Reihen (versetzt) nutzen den Streifen besser.'];
    },
  }),

  task({
    id: 'um41', karte: 'streifen', stufe: 2, familie: 'rechnen', src: `${TB('382')}, ${RB('241')}`,
    title: 'Steg- und Randbreite aus der Tabelle',
    gen: () => ({ si: rng(3, STREIFEN_S.length - 1, 1), d: rng(12, 60, 2) }),
    draw: (p) => B.streifen({ form: 'rund', reihen: 1, B: 'B', V: 'V', e: 'e', a: 'a', d: `⌀${p.d}` }),
    text: (p) => {
      const Z = STREIFEN[0];
      return `Runde Scheiben ${l(`d = ${p.d} mm`)} aus Blech mit ${l(`s = ${fmt(STREIFEN_S[p.si])} mm`)} werden einreihig ausgeschnitten. Tabelle (runde Werkstücke = Zeile «bis 10»), Steg- = Randbreite in mm für s = ${STREIFEN_S.slice(3).map((x) => fmt(x)).join(' / ')}: ${Z.e.slice(3).map((x) => fmt(x)).join(' / ')}. Bestimme a) e (= a), b) B und c) V.`;
    },
    asks: (p) => { const e = STREIFEN[0].e[p.si]; return [tab('a) e', 'mm', e, 1), num('b) B', 'mm', streifenbreite(p.d, e), 1), num('c) V', 'mm', vorschub(p.d, e), 1)]; },
    tipps: () => ['Runde Werkstücke: immer die Zeile für Steglänge bis 10 mm.', 'B = d + 2 · a', 'V = d + e'],
    loesung: (p) => { const e = STREIFEN[0].e[p.si]; return [`a) s = ${fmt(STREIFEN_S[p.si])} mm: ${eq(`e = a = ${fmt(e)} mm`)}`, `b) ${eq(`B = ${p.d} + 2 · ${fmt(e)} = ${mm(streifenbreite(p.d, e), 1)}`)}`, `c) ${eq(`V = ${p.d} + ${fmt(e)} = ${mm(vorschub(p.d, e), 1)}`)}`, 'Tabellenbuch: Für runde Teile gelten bei allen Durchmessern die Werte von 10 mm Steglänge.']; },
  }),

  task({
    id: 'um42', karte: 'streifen', stufe: 2, familie: 'rechnen', src: `${RB('242')}, Beispiel`,
    title: 'Winkelteil einreihig: Ausnutzungsgrad',
    gen: erst({ b: 26, lg: 24, A: 342.8, e: 1.5, a1: 1.5, a2: 1.6 }, () => {
      const b = rng(20, 60, 1), lg = rng(15, 50, 1);
      return { b, lg, A: Math.round(b * lg * pick([0.45, 0.55, 0.65]) * 10) / 10, e: pick([1.0, 1.3, 1.5, 1.6]), a1: pick([1.0, 1.3, 1.5]), a2: pick([1.4, 1.6, 1.7]) };
    }),
    draw: () => B.streifen({ form: 'rechteck', reihen: 1, B: 'B', V: 'V', e: 'e' }),
    text: (p) => `Winkelteile (Fläche ${l(`A = ${fmt(p.A, 1)} mm²`)}, Breite quer zum Streifen ${l(`b = ${p.b} mm`)}, Länge in Vorschubrichtung ${l(`ℓ = ${p.lg} mm`)}) werden einreihig ausgeschnitten. Randbreiten ${l(`a_1 = ${fmt(p.a1)} mm`)} und ${l(`a_2 = ${fmt(p.a2)} mm`)}, Stegbreite ${l(`e = ${fmt(p.e)} mm`)}. Berechne a) B = b + a_1 + a_2, b) V und c) η in %.`,
    asks: (p) => { const Bb = streifenbreite(p.b, p.a1, p.a2), V = vorschub(p.lg, p.e); return [num('a) B', 'mm', Bb, 1), num('b) V', 'mm', V, 1), num('c) η', '%', ausnutzung(1, p.A, V, Bb) * 100, 1)]; },
    fehler: (p) => fehlerOhneGleiche(asksVon('um42', p), [{ ask: 2, v: ausnutzung(1, p.b * p.lg, vorschub(p.lg, p.e), streifenbreite(p.b, p.a1, p.a2)) * 100, msg: 'Die Fläche des Teils ist A, nicht das umschreibende Rechteck b · ℓ.' }]),
    tipps: () => ['B = b + a_1 + a_2', 'V = ℓ + e', 'η = R · A : (V · B), hier R = 1'],
    loesung: (p) => {
      const Bb = streifenbreite(p.b, p.a1, p.a2), V = vorschub(p.lg, p.e), et = ausnutzung(1, p.A, V, Bb);
      return [`a) ${eq(`B = ${p.b} + ${fmt(p.a1)} + ${fmt(p.a2)} = ${mm(Bb, 1)}`)}`, `b) ${eq(`V = ${p.lg} + ${fmt(p.e)} = ${mm(V, 1)}`)}`, `c) ${eq(`η = ${fmt(p.A, 1)} : (${fmt(V, 1)} · ${fmt(Bb, 1)}) = ${fmt(et * 100, 1)} %`)}`, 'Rechenbuch: einreihig 46,2 %, zweireihig (gegeneinander gedreht) 69 %.'];
    },
  }),

  task({
    id: 'um43', karte: 'streifen', stufe: 3, familie: 'waswaere', src: `${RB('243')}, Nr. 4`,
    title: 'Was wäre wenn: zweireihig versetzt',
    gen: erst({ d: 40, e: 1.3 }, () => ({ d: rng(16, 60, 2), e: pick([0.9, 1.0, 1.3, 1.5, 1.6]) })),
    draw: () => B.streifen({ form: 'rund', reihen: 2, B: 'B', V: 'V' }),
    text: (p) => `Scheiben ${l(`d = ${p.d} mm`)} werden zweireihig versetzt ausgeschnitten (Mittelpunkte bilden gleichseitige Dreiecke). Steg- und Randbreite je ${l(`${fmt(p.e)} mm`)}. Berechne a) V = d + e, b) den Reihenabstand a_R = (d + e) · √3 : 2, c) B = d + a_R + 2 · a und d) η in % (2 Teile pro Vorschub).`,
    asks: (p) => {
      const V = vorschub(p.d, p.e), aR = reihenAbstand(p.d, p.e), Bb = p.d + aR + 2 * p.e, A = (Math.PI * p.d * p.d) / 4;
      return [num('a) V', 'mm', V, 1), num('b) a_R', 'mm', aR, 2), num('c) B', 'mm', Bb, 1), num('d) η', '%', ausnutzung(2, A, V, Bb) * 100, 1)];
    },
    fehler: (p) => {
      const V = vorschub(p.d, p.e), aR = reihenAbstand(p.d, p.e), Bb = p.d + aR + 2 * p.e, A = (Math.PI * p.d * p.d) / 4;
      return fehlerOhneGleiche(asksVon('um43', p), [{ ask: 3, v: ausnutzung(1, A, V, Bb) * 100, msg: 'Pro Vorschub fallen 2 Teile heraus: R = 2.' }]);
    },
    tipps: () => ['Höhe im gleichseitigen Dreieck: Seite · √3 : 2', 'Seite = Abstand der Mittelpunkte = d + e', 'η = 2 · A : (V · B)'],
    loesung: (p) => {
      const V = vorschub(p.d, p.e), aR = reihenAbstand(p.d, p.e), Bb = p.d + aR + 2 * p.e, A = (Math.PI * p.d * p.d) / 4;
      const ein = ausnutzung(1, A, V, p.d + 2 * p.e);
      return [`a) ${eq(`V = ${p.d} + ${fmt(p.e)} = ${mm(V, 1)}`)}`, `b) ${eq(`a_R = ${fmt(V, 1)} · √3 : 2 = ${mm(aR)}`)}`, `c) ${eq(`B = ${p.d} + ${fmt(aR)} + 2 · ${fmt(p.e)} = ${mm(Bb, 1)}`)}`, `d) ${eq(`η = 2 · ${fmt(A, 1)} : (${fmt(V, 1)} · ${fmt(Bb, 1)}) = ${fmt(ausnutzung(2, A, V, Bb) * 100, 1)} %`)}`, `Einreihig wären es nur ${fmt(ein * 100, 1)} %.`];
    },
  }),

  // ================= Karte strahl =================
  task({
    id: 'um44', karte: 'strahl', stufe: 1, familie: 'bild', src: FK('127–130'),
    title: 'Strahlschneidverfahren erkennen',
    gen: () => ({ i: rng(0, 3, 1), o: mische(4) }),
    draw: (p) => B.strahlschneiden(STRAHL[p.i], { namen: false }),
    text: () => 'Welches Strahlschneidverfahren zeigt das Bild? Achte auf die Notizen neben der Düse.',
    asks: (p) => [wahl('Verfahren', p.o, B.STRAHL_NAME[STRAHL[p.i]], STRAHL.filter((_, i) => i !== p.i).map((x) => [B.STRAHL_NAME[x], STRAHL_WARUM[x]] as [string, string]))],
    tipps: () => ['Heizflamme und Sauerstoff: Brennschneiden.', 'Lichtbogen: Plasma. Linse: Laser.', '4000 bar und Sand: Wasserstrahl.'],
    loesung: (p) => [`Richtig: ${r(B.STRAHL_NAME[STRAHL[p.i]])}.`, STRAHL_WARUM[STRAHL[p.i]]],
  }),

  task({
    id: 'um45', karte: 'strahl', stufe: 2, familie: 'begruenden', src: `${FK('127–130')}, Wiederholung 2 und 4; ${NA('203')}`,
    title: 'Welches Trennverfahren passt?',
    gen: () => { const q = rng(0, 4, 1); return { q, andere: mitRichtigem([0, 1, 2, 3, 4], q, 4), o: mische(4) }; },
    text: (p) => `${['Baustahl S235JR, 300 mm dick, Schnitt von Hand oder mit CNC.', 'Gummi- und Schaumstoffteile ohne jede Erwärmung.', 'Nichtrostender Stahl 40 mm dick, schnell, gute Schnittgüte.', 'Gehärteter Werkzeugstahl, Genauigkeit ±0,005 mm, ohne Gefügeänderung.', 'Aluminiumblech 1 mm, feine Kontur, sehr glatte Kante, sehr schnell.'][p.q]} Welches Verfahren passt am besten?`,
    asks: (p) => {
      const V: [string, string][] = [
        ['Autogenes Brennschneiden', 'Nur für un- und niedriglegierten Stahl, dafür bis 1000 mm dick.'],
        ['Wasserstrahl-Schneiden', 'Für alle Stoffe, keine Wärme, kein Verzug; 1 … 100 mm.'],
        ['Plasma-Schmelzschneiden', 'Für legierte Stähle und NE-Metalle, 1 … 100 mm, hohe Geschwindigkeit.'],
        ['Drahterodieren', 'Für alle leitenden Stoffe, auch gehärtet, sehr genau (±0,001 … 0,1 mm).'],
        ['Laserstrahlschneiden', 'Sehr glatter Schnitt, sehr schnell bei dünnem Blech (Al 1 mm: 22 m/min).'],
      ];
      return [wahl('Verfahren', p.o, V[p.q][0], (p.andere as number[]).map((i) => V[i]))];
    },
    tipps: () => ['Dicke beachten: Laser für Stahl bis etwa 12 mm, Plasma bis 100 mm, Brennschneiden bis 1000 mm.', 'Rostfreier Stahl verbrennt nicht: kein Brennschneiden.', 'Ohne Wärme: Wasserstrahl. Höchste Genauigkeit: Drahterodieren.'],
    loesung: (p) => [`Richtig: ${r(['Autogenes Brennschneiden', 'Wasserstrahl-Schneiden', 'Plasma-Schmelzschneiden', 'Drahterodieren', 'Laserstrahlschneiden'][p.q])}.`, 'Normen-Auszug: Genauigkeit Plasma ±0,3 … 3, Brenn ±0,5 … 2, Wasser und Laser ±0,02 … 1, Drahterodieren ±0,001 … 0,1 mm.'],
  }),

  task({
    id: 'um46', karte: 'strahl', stufe: 1, familie: 'bild', src: `${FK('127')}, Wiederholung 3`,
    title: 'Brennschneiden: Stimmt die Geschwindigkeit?',
    gen: () => ({ f: pick(['gut', 'schnell', 'langsam'] as const), o: mische(3) }),
    draw: (p) => B.brennFehler(p.f),
    text: () => 'So sieht die Schnittfläche nach dem Brennschneiden aus. Was sagt sie über die Schneidgeschwindigkeit?',
    asks: (p) => {
      const A: Record<string, [string, string]> = {
        gut: ['Geschwindigkeit richtig', 'Senkrechte Schnittmarkierungen: richtig.'],
        schnell: ['Geschwindigkeit zu hoch', 'Schräge Markierungen: Der Strahl hinkt nach, zu schnell.'],
        langsam: ['Geschwindigkeit zu niedrig', 'Schlackenbart an der Unterkante: zu langsam.'],
      };
      return [wahl('Urteil', p.o, A[p.f][0], Object.entries(A).filter(([k]) => k !== p.f).map(([, x]) => x))];
    },
    tipps: () => ['Senkrecht = gut.', 'Schräg nach hinten = Strahl hinkt nach.', 'Schlacke unten = zu viel Wärme pro mm, zu langsam.'],
    loesung: (p) => [`Richtig: ${r({ gut: 'Geschwindigkeit richtig', schnell: 'Geschwindigkeit zu hoch', langsam: 'Geschwindigkeit zu niedrig' }[p.f])}.`, 'Senkrechte Markierungen: richtig. Schräge Markierungen: zu schnell. Schlackenbart an der Unterkante: zu langsam.'],
  }),

  task({
    id: 'um47', karte: 'strahl', stufe: 2, familie: 'rechnen', src: FK('127–130'),
    title: 'Schneidzeit für eine Platte mit Löchern',
    gen: () => ({ a: rng(100, 600, 10), b: rng(80, 400, 10), n: rng(0, 6, 1), d: rng(20, 60, 5), verf: rng(0, 2, 1) }),
    draw: (p) => B.schnittteil({ form: 'platte', a: `${p.b}`, b: `${p.a}`, d: `${p.n} × ⌀${p.d}`, loecher: p.n }),
    text: (p) => {
      const [name, vv] = [['Brennschneiden (20 mm Stahl)', 600], ['Plasma-Schmelzschneiden (Güteschnitt)', 4000], ['Wasserstrahl-Schneiden (Stahl)', 400]][p.verf] as [string, number];
      return `Eine Platte ${l(`${p.a} mm × ${p.b} mm`)} mit ${p.n} Löchern ${l(`⌀${p.d} mm`)} wird mit ${name} geschnitten, ${v(`v = ${fmt(vv, 0)} mm/min`)}. Berechne a) die gesamte Schnittlänge L und b) die Schneidzeit t (ohne Anfahren).`;
    },
    asks: (p) => {
      const vv = [600, 4000, 400][p.verf], L = 2 * (p.a + p.b) + p.n * Math.PI * p.d;
      return [num('a) L', 'mm', L, 0), num('b) t', 'min', schneidzeit(L, vv), 3)];
    },
    fehler: (p) => fehlerOhneGleiche(asksVon('um47', p), [{ ask: 0, v: 2 * (p.a + p.b), msg: 'Die Löcher müssen auch geschnitten werden: n · π · d dazu.' }]),
    tipps: () => ['Aussen: Umfang 2 · (a + b).', 'Pro Loch: π · d.', 't = L : v'],
    loesung: (p) => {
      const vv = [600, 4000, 400][p.verf], L = 2 * (p.a + p.b) + p.n * Math.PI * p.d;
      return [`a) ${eq(`L = 2 · (${p.a} + ${p.b}) mm + ${p.n} · π · ${p.d} mm = ${fmt(L, 0)} mm`)}`, `b) ${eq(`t = ${fmt(L, 0)} mm : ${fmt(vv, 0)} mm/min = ${fmt(schneidzeit(L, vv), 3)} min`)}`, 'Fachkunde: Brennschneiden 800 mm/min bei 5 mm, 400 mm/min bei 80 mm; Plasma bis 4 m/min (Güteschnitt); Wasserstrahl 0,4 m/min bei Stahl.'];
    },
  }),

  task({
    id: 'um48', karte: 'strahl', stufe: 2, familie: 'begruenden', src: `${FK('127–129')}, ${NA('200')}`,
    title: 'Begründen: Strahlschneiden verstehen',
    gen: () => ({ q: rng(0, 3, 1), o: mische(4) }),
    text: (p) => ['Warum kann man nichtrostenden Stahl nicht autogen brennschneiden?', 'Welche Aufgabe hat die Vorwärmflamme beim Brennschneiden?', 'Warum ist die Schnittfuge beim Plasmaschneiden oben breiter als unten?', 'Welches Gas nimmt man beim Laser-Schmelzschneiden?'][p.q],
    asks: (p) => {
      const S: [string, string][][] = [
        [['Seine Oxide schmelzen höher als das Metall', 'Stimmt: Er verbrennt nicht im Sauerstoffstrahl, die Oxide bleiben fest.'], ['Er leitet den elektrischen Strom nicht', 'Rostfreier Stahl leitet Strom.'], ['Er ist für die Schneiddüse viel zu hart', 'Die Düse berührt das Werkstück nicht.'], ['Er enthält zu viel Kohlenstoff dafür', 'Rostfreie Stähle haben wenig Kohlenstoff.']],
        [['Sie erhitzt den Stahl auf Zündtemperatur', 'Stimmt: Erst danach verbrennt der Stahl im Schneidsauerstoff.'], ['Sie schmilzt den Stahl vollständig auf', 'Die Zündtemperatur liegt unter der Schmelztemperatur.'], ['Sie bläst die Schlacke aus der Fuge', 'Das macht der Sauerstoffstrahl.'], ['Sie kühlt die Düse während des Schnitts', 'Die Flamme kühlt nicht.']],
        [['Der Strahl verliert nach unten Energie', 'Stimmt: Die Energie des Plasmastrahls nimmt mit der Tiefe ab.'], ['Die Düse ist oben breiter geformt', 'Die Fugenform kommt vom Strahl.'], ['Das Blech ist oben weicher als unten', 'Der Werkstoff ist überall gleich.'], ['Unten wird der Schnitt mit Wasser gekühlt', 'Kühlung erklärt die Form nicht.']],
        [['Ein inertes Gas: Stickstoff oder Argon', 'Stimmt: Es bläst nur aus, ohne zu verbrennen.'], ['Reinen Sauerstoff aus der Gasflasche', 'Sauerstoff nimmt man beim Laser-Brennschneiden.'], ['Acetylen als Brenngas für die Heizflamme', 'Acetylen ist ein Brenngas fürs Brennschneiden.'], ['Druckluft mit beigemischtem Quarzsand', 'Sand gehört zum Wasserstrahl.']],
      ];
      const z = S[p.q];
      return [wahl('Antwort', p.o, z[0][0], z.slice(1))];
    },
    tipps: () => ['Brennschneiden = Stahl verbrennt im Sauerstoff.', 'Plasma: sehr heisser, elektrisch geladener Gasstrahl.', 'Laser-Schmelzschneiden: Gas bläst nur aus.'],
    loesung: (p) => [`Richtig: ${r(['Seine Oxide schmelzen höher als das Metall', 'Sie erhitzt den Stahl auf Zündtemperatur', 'Der Strahl verliert nach unten Energie', 'Ein inertes Gas: Stickstoff oder Argon'][p.q])}.`, 'Plasma: Fachkunde nennt bis ca. 30 000 °C, der Normen-Auszug bis 50 000 °C. Beide Werte sind möglich, je nach Brenner.'],
  }),

  // ============ Zuschnitt besonderer Formen und Einspannzapfen, 16.12.2026 ============
  task({
    id: 'um49', karte: 'tiefziehen', stufe: 2, familie: 'rechnen', src: `${RB('249')}, Nr. 3; ${TB('390')}`,
    title: 'Zuschnitt für eine Kugelhalbschale',
    gen: erst({ d1: 40, b: 7.5 }, () => ({ d1: rng(30, 120, 10), b: pick([5, 7.5, 10, 15]) })),
    draw: (p) => B.ziehform({ art: 'kugel', d1: `d_1 = ${p.d1}`, d2: `d_2 = ${fmt(p.d1 + 2 * p.b)}` }),
    text: (p) => `Eine Kugelhalbschale mit Rand wird tiefgezogen: ${l(`d_1 = ${p.d1} mm`)} (Kugel), ${l(`d_2 = ${fmt(p.d1 + 2 * p.b)} mm`)} (Rand). Berechne a) den Zuschnittdurchmesser D und b) den Zuschnittdurchmesser, wenn die Schale keinen Rand hätte.`,
    asks: (p) => [num('a) D', 'mm', zuschnittKugelRand(p.d1, p.d1 + 2 * p.b), 1), num('b) D ohne Rand', 'mm', zuschnittKugelRand(p.d1, p.d1), 1)],
    fehler: (p) => fehlerOhneGleiche(asksVon('um49', p), [
      { ask: 0, v: 2 * p.d1 + 2 * p.b, msg: 'Die Quadrate zusammenzählen und dann die Wurzel ziehen, nicht die Durchmesser addieren.' },
      { ask: 1, v: 2 * p.d1, msg: 'Die Halbkugel hat die doppelte Fläche des Kreises, aber D wächst nur mit √2.' },
    ]),
    tipps: () => ['Fläche des Zuschnitts = Fläche des Ziehteils.', 'Halbkugel mit Rand: D = √(d_1² + d_2²).', 'Ohne Rand ist d_2 = d_1: D = √(2 · d_1²) = 1,414 · d_1.'],
    loesung: (p) => { const d2 = p.d1 + 2 * p.b; return [eq('D = √(d_1² + d_2²)'), `a) ${eq(`D = √(${p.d1}² + ${fmt(d2)}²) mm = ${mm(zuschnittKugelRand(p.d1, d2), 1)}`)}`, `b) ${eq(`D = 1,414 · ${p.d1} mm = ${mm(zuschnittKugelRand(p.d1, p.d1), 1)}`)}`]; },
  }),

  task({
    id: 'um50', karte: 'tiefziehen', stufe: 3, familie: 'rechnen', src: `${RB('249')}, Nr. 4; ${TB('390')}`,
    title: 'Zuschnitt für einen gestuften Zylinder',
    gen: erst({ d1: 30, d2: 50, h2: 10, H: 35 }, () => { const d1 = rng(20, 80, 5), h2 = rng(10, 30, 5); return { d1, d2: d1 + pick([10, 20, 30]), h2, H: h2 + rng(15, 50, 5) }; }),
    draw: (p) => B.ziehform({ art: 'stufe', d1: `d_1 = ${p.d1}`, d2: `d_2 = ${p.d2}`, h1: 'h_1', h2: `h_2 = ${p.h2}` }),
    text: (p) => `Ein Filtereinsatz ohne Rand hat unten ${l(`d_1 = ${p.d1} mm`)} und oben ${l(`d_2 = ${p.d2} mm`)}. Der obere Teil ist ${l(`h_2 = ${p.h2} mm`)} hoch, das ganze Teil ${l(`h = ${p.H} mm`)}. Berechne a) die Höhe h_1 des unteren Teils und b) den Zuschnittdurchmesser D.`,
    asks: (p) => [num('a) h_1', 'mm', p.H - p.h2, 0), num('b) D', 'mm', zuschnittStufe(p.d1, p.H - p.h2, p.d2, p.h2), 1)],
    fehler: (p) => fehlerOhneGleiche(asksVon('um50', p), [
      { ask: 0, v: p.H, msg: 'Das ist die ganze Höhe. Ziehe h_2 ab.' },
      { ask: 1, v: zuschnittStufe(p.d1, p.H, p.d2, p.h2), msg: 'Du hast die ganze Höhe beim unteren Teil genommen. Dort gilt h_1 = h − h_2.' },
      { ask: 1, v: Math.sqrt(p.d1 ** 2 + 4 * (p.d1 * (p.H - p.h2) + p.d2 * p.h2)), msg: 'Boden und Stufe zusammen geben den ganzen Kreis mit d_2: vorne steht d_2².' },
    ]),
    tipps: () => ['h_1 = h − h_2.', 'Boden und Stufe ergeben zusammen einen Kreis mit d_2.', 'D = √(d_2² + 4 · (d_1 · h_1 + d_2 · h_2))'],
    loesung: (p) => { const h1 = p.H - p.h2; return [eq('D = √(d_2² + 4 · (d_1 · h_1 + d_2 · h_2))'), `a) ${eq(`h_1 = ${p.H} mm − ${p.h2} mm = ${h1} mm`)}`, `b) ${eq(`D = √(${p.d2}² + 4 · (${p.d1} · ${h1} + ${p.d2} · ${p.h2})) mm = ${mm(zuschnittStufe(p.d1, h1, p.d2, p.h2), 1)}`)}`]; },
  }),

  task({
    id: 'um51', karte: 'werkzeug', stufe: 3, familie: 'rechnen', src: `${TB('383')}, Beispiel`,
    title: 'Wohin gehört der Einspannzapfen?',
    gen: erst({ b: 20, d: 10, a2: 31 }, () => { const b = rng(20, 50, 5); return { b, d: pick([8, 10, 12, 16]), a2: b * 1.5 + pick([1, 1.5, 2]) }; }),
    draw: (p) => B.zapfen({ b: `${p.b} × ${p.b}`, d: `⌀${p.d}`, a1: `a_1 = ${fmt(p.b / 2)}`, a2: `a_2 = ${fmt(p.a2)}` }),
    text: (p) => `Ein Folgeschneidwerkzeug locht ${l(`⌀${p.d} mm`)} und schneidet ein Quadrat ${l(`${p.b} × ${p.b} mm`)} aus. Der Einspannzapfen soll genau im Kräftemittelpunkt sitzen. Abstände ab Bezugskante: ${l(`a_1 = ${fmt(p.b / 2)} mm`)} (Quadrat) und ${l(`a_2 = ${fmt(p.a2)} mm`)} (Loch). Berechne a) den Umfang U_1 des Quadrats, b) den Umfang U_2 des Lochs und c) den Abstand x.`,
    asks: (p) => [num('a) U_1', 'mm', 4 * p.b, 0), num('b) U_2', 'mm', Math.PI * p.d, 1), num('c) x', 'mm', kraefteMitte([[4 * p.b, p.b / 2], [Math.PI * p.d, p.a2]]), 1)],
    fehler: (p) => fehlerOhneGleiche(asksVon('um51', p), [
      { ask: 2, v: (p.b / 2 + p.a2) / 2, msg: 'Die Mitte zwischen beiden Stempeln gilt nur bei gleich grossen Kräften. Der längere Umfang braucht mehr Kraft und zieht den Punkt zu sich.' },
      { ask: 2, v: kraefteMitte([[p.b * p.b, p.b / 2], [(Math.PI / 4) * p.d * p.d, p.a2]]), msg: 'Die Schneidkraft hängt vom Umfang ab, nicht von der Fläche.' },
    ]),
    tipps: () => ['Die Schneidkraft ist proportional zum Umfang (gleiches Blech).', 'U_1 = 4 · b, U_2 = π · d.', 'x = (U_1 · a_1 + U_2 · a_2) : (U_1 + U_2)'],
    loesung: (p) => { const U1 = 4 * p.b, U2 = Math.PI * p.d, a1 = p.b / 2; return [eq('x = (U_1 · a_1 + U_2 · a_2) : (U_1 + U_2)'), `a) ${eq(`U_1 = 4 · ${p.b} mm = ${U1} mm`)}`, `b) ${eq(`U_2 = π · ${p.d} mm = ${mm(U2, 1)}`)}`, `c) ${eq(`x = (${U1} · ${fmt(a1)} + ${fmt(U2, 1)} · ${fmt(p.a2)}) : (${U1} + ${fmt(U2, 1)}) mm = ${mm(kraefteMitte([[U1, a1], [U2, p.a2]]), 1)}`)}`, 'Sitzt der Zapfen dort, kippt das Werkzeug beim Schneiden nicht.']; },
  }),

  task({
    id: 'um52', karte: 'tiefziehen', stufe: 3, familie: 'kette', knobel: true, src: `${RB('249')}, Nr. 9; ${TB('390')}`,
    title: 'Zuschnitt für einen Kegeleinsatz',
    gen: erst({ d1: 40, d3: 60, d4: 80, h2: 20, H: 70 }, () => { const d1 = rng(30, 70, 10), d3 = d1 + pick([20, 30, 40]), h2 = rng(10, 30, 5); return { d1, d3, d4: d3 + pick([10, 20, 30]), h2, H: h2 + rng(30, 70, 10) }; }),
    draw: (p) => B.kegeleinsatz({ d1: `d_1 = ${p.d1}`, d3: `d_3 = ${p.d3}`, d4: `d_4 = ${p.d4}`, h2: `h_2 = ${p.h2}`, H: `h = ${p.H}` }),
    text: (p) => `Ein Kegeleinsatz wird tiefgezogen: Boden ${l(`d_1 = ${p.d1} mm`)}, dann ein Kegel bis ${l(`d_3 = ${p.d3} mm`)}, darüber ein Zylinder mit ${l(`h_2 = ${p.h2} mm`)} und ein Rand bis ${l(`d_4 = ${p.d4} mm`)}. Ganze Höhe ${l(`h = ${p.H} mm`)}. Berechne a) die schräge Länge ℓ des Kegels, b) seinen mittleren Durchmesser d_2 und c) den Zuschnittdurchmesser D.`,
    asks: (p) => { const q = zuschnittKegel(p.d1, p.d3, p.H - p.h2, p.h2, p.d4); return [num('a) ℓ', 'mm', q.l, 1), num('b) d_2', 'mm', q.dm, 0), num('c) D', 'mm', q.D, 1)]; },
    fehler: (p) => { const hk = p.H - p.h2, q = zuschnittKegel(p.d1, p.d3, hk, p.h2, p.d4); return fehlerOhneGleiche(asksVon('um52', p), [
      { ask: 0, v: Math.hypot(hk, p.d3 - p.d1), msg: 'Auf einer Seite wird der Kegel nur um (d_3 − d_1) : 2 breiter.' },
      { ask: 0, v: Math.hypot(p.H, (p.d3 - p.d1) / 2), msg: 'Der Kegel ist nur h − h_2 hoch. Der obere Teil ist ein Zylinder.' },
      { ask: 2, v: Math.sqrt(p.d1 ** 2 + 4 * q.dm * q.l + (p.d4 ** 2 - p.d3 ** 2)), msg: 'Der zylindrische Teil fehlt: + 4 · d_3 · h_2.' },
      { ask: 2, v: Math.sqrt(p.d1 ** 2 + 4 * q.dm * q.l + 4 * p.d3 * p.h2), msg: 'Der Rand fehlt: + d_4² − d_3².' },
    ]); },
    tipps: () => ['Kegel: Höhe h − h_2, waagrecht (d_3 − d_1) : 2. Mit Pythagoras kommt ℓ.', 'Zerlege das Teil: Boden, Kegel, Zylinder, Rand. Fläche des Zuschnitts = Summe aller Flächen.', 'D = √(d_1² + 4 · d_2 · ℓ + 4 · d_3 · h_2 + d_4² − d_3²) mit d_2 = (d_1 + d_3) : 2'],
    loesung: (p) => { const hk = p.H - p.h2, q = zuschnittKegel(p.d1, p.d3, hk, p.h2, p.d4); return [eq('D = √(d_1² + 4 · d_2 · ℓ + 4 · d_3 · h_2 + d_4² − d_3²)'),
      `a) ${eq(`ℓ = √(${hk}² + ${fmt((p.d3 - p.d1) / 2)}²) mm = ${mm(q.l, 1)}`)}`, `b) ${eq(`d_2 = (${p.d1} + ${p.d3}) mm : 2 = ${mm(q.dm, 0)}`)}`,
      `c) ${eq(`D = √(${p.d1}² + 4 · ${fmt(q.dm)} · ${fmt(q.l, 1)} + 4 · ${p.d3} · ${p.h2} + ${p.d4}² − ${p.d3}²) mm = ${mm(q.D, 1)}`)}`, 'Jeder Teil unter der Wurzel ist eine Fläche mal 4 : π. Darum fällt π weg.']; },
  }),

  task({
    id: 'um53', karte: 'schneidkraft', stufe: 3, familie: 'rechnen', src: TB('379'),
    title: 'Presse mit einstellbarem Hub: zulässige Kraft',
    gen: () => {
      for (;;) {
        const Fn = pick([250, 400, 630]), H = pick([40, 50, 60, 80]), He = pick([0.5, 0.6, 0.75, 0.9]) * H, s = pick([4, 5, 6, 8, 10]);
        const q = fZul(Fn, H, He, s) / Fn, F = Math.round((Fn * pick([0.45, 0.6, 0.75, 0.9])) / 5) * 5;
        const W = schneidarbeit(F * 1000, s), WD = arbeitDauer(Fn, H);
        if (Number.isInteger(He) && q > 0.6 && q < 0.93 && Math.abs(F / Fn / q - 1) > 0.06 && Math.abs(W / WD - 1) > 0.06) return { Fn, H, He, s, F, o: mische(4) };
      }
    },
    draw: () => B.presse({ H: 'H_e', h: 'h' }),
    text: (p) => `Exzenterpresse mit einstellbarem Hub: ${fk(`F_n = ${p.Fn} kN`)}, grösster Hub ${l(`H = ${p.H} mm`)}, eingestellt ${l(`H_e = ${p.He} mm`)}. Geschnitten wird Blech mit ${l(`h = s = ${p.s} mm`)}, nötig sind ${fk(`F = ${p.F} kN`)}. Berechne a) die zulässige Presskraft F_zul, b) die Schneidarbeit W, c) das Arbeitsvermögen W_D im Dauerhub. d) Geht es im Dauerhub?`,
    asks: (p) => {
      const Z = fZul(p.Fn, p.H, p.He, p.s), W = schneidarbeit(p.F * 1000, p.s), WD = arbeitDauer(p.Fn, p.H), i = (p.F > Z ? 1 : 0) + (W > WD ? 2 : 0);
      const O = ['Ja, Kraft und Arbeit reichen', 'Nein, nur die Kraft ist zu gross', 'Nein, nur die Arbeit ist zu gross', 'Nein, Kraft und Arbeit sind zu gross'];
      return [num('a) F_zul', 'kN', Z, 0), num('b) W', 'N·m', W, 0), num('c) W_D', 'N·m', WD, 0), wahl('d) Dauerhub?', p.o, O[i], O.filter((_, k) => k !== i).map((t) => [t, 'Vergleiche F mit F_zul und W mit W_D. Beide Bedingungen gelten einzeln.'] as [string, string]))];
    },
    fehler: (p) => fehlerOhneGleiche(asksVon('um53', p), [
      { ask: 0, v: fZul(p.Fn, p.H, p.H, p.s), msg: 'Unter der Wurzel steht der eingestellte Hub H_e, oben der grösste Hub H.' },
      { ask: 0, v: (p.Fn * p.H) / (4 * Math.sqrt(p.He * p.s)), msg: 'Unter der Wurzel noch h² abziehen: H_e · h − h².' },
      { ask: 2, v: arbeitDauer(p.Fn, p.He), msg: 'W_D rechnest du mit dem grössten Hub H, nicht mit H_e.' },
    ]),
    tipps: () => ['Bei einstellbarem Hub darf die Presse oft weniger als F_n drücken.', 'F_zul = F_n · H : (4 · √(H_e · h − h²))', 'W = 2/3 · F · s, W_D = F_n · H : 15. Bedingungen: F ≤ F_zul und W ≤ W_D.'],
    loesung: (p) => {
      const Z = fZul(p.Fn, p.H, p.He, p.s), W = schneidarbeit(p.F * 1000, p.s), WD = arbeitDauer(p.Fn, p.H);
      return [eq('F_zul = F_n · H : (4 · √(H_e · h − h²))'), `a) ${eq(`F_zul = ${p.Fn} kN · ${p.H} mm : (4 · √(${p.He} · ${p.s} − ${p.s}²) mm) = ${fmt(Z, 0)} kN`)}`, `b) ${eq(`W = 2/3 · ${p.F} kN · ${p.s} mm = ${fmt(W, 0)} N · m`)}`, `c) ${eq(`W_D = ${p.Fn} kN · ${p.H} mm : 15 = ${fmt(WD, 0)} N · m`)}`,
        `d) F ${p.F <= Z ? '≤' : '>'} F_zul und W ${W <= WD ? '≤' : '>'} W_D: ${r(p.F <= Z && W <= WD ? 'Dauerhub möglich.' : 'Dauerhub nicht möglich.')}`];
    },
  }),

  task({
    id: 'um54', karte: 'werkzeug', stufe: 3, familie: 'kette', knobel: true, src: `${TB('383')}, Beispiel Linienschwerpunkt`,
    title: 'Einspannzapfen: Linienschwerpunkt der Schneidkanten',
    gen: erst({ b: 20, r: 7.5, e: 5 }, () => { const b = pick([24, 30, 36, 40]); return { b, r: b * pick([0.25, 0.3, 0.35]), e: pick([5, 6, 8]) }; }),
    draw: () => B.schneidkanten(),
    text: (p) => `Ein Folgeschneidwerkzeug locht ein D-Loch (Halbkreis ${l(`r = ${fmt(p.r)} mm`)}) und schneidet danach ein Quadrat ${l(`${p.b} × ${p.b} mm`)} aus. Abstände von der Bezugskante: gerade Kante 1 ${l(`a_1 = ${p.e} mm`)}, Kante 3 ${l(`a_3 = ${p.b + 1} mm`)}, Kanten 4 ${l(`a_4 = ${fmt(p.b * 1.5 + 1)} mm`)}, Kante 5 ${l(`a_5 = ${2 * p.b + 1} mm`)}. Der Schwerpunkt des Halbkreisbogens 2 liegt 2 · r : π rechts von Kante 1. Berechne a) die Bogenlänge ℓ_2, b) a_2, c) die Summe aller Kantenlängen und d) den Abstand x des Einspannzapfens.`,
    asks: (p) => { const q = kanten(p); return [num('a) ℓ_2', 'mm', q[1][0], 1), num('b) a_2', 'mm', q[1][1], 1), num('c) Σℓ', 'mm', q.reduce((s, [u]) => s + u, 0), 1), num('d) x', 'mm', kraefteMitte(q), 1)]; },
    fehler: (p) => { const q = kanten(p), ohne = q.map(([u, a], i) => [i === 3 ? u / 2 : u, a] as [number, number]); return fehlerOhneGleiche(asksVon('um54', p), [
      { ask: 0, v: 2 * Math.PI * p.r, msg: 'Das ist der ganze Kreis. Der Bogen ist die Hälfte: π · r.' },
      { ask: 1, v: (2 * p.r) / Math.PI, msg: 'Das ist nur der Abstand von Kante 1. Bis zur Bezugskante kommt a_1 dazu.' },
      { ask: 2, v: ohne.reduce((s, [u]) => s + u, 0), msg: 'Kante 4 gibt es zweimal: oben und unten.' },
      { ask: 3, v: kraefteMitte(ohne), msg: 'Kante 4 gibt es zweimal: oben und unten.' },
      { ask: 3, v: q.reduce((s, [, a]) => s + a, 0) / 5, msg: 'Nicht einfach den Durchschnitt der Abstände nehmen. Lange Kanten zählen mehr.' },
    ]); },
    tipps: () => ['Bogen: ℓ_2 = π · r. Gerade Kante 1: ℓ_1 = 2 · r.', 'a_2 = a_1 + 2 · r : π. Kante 4 zählt zweimal.', 'x = Σ(ℓ · a) : Σℓ. Am besten mit einer Tabelle rechnen.'],
    loesung: (p) => { const q = kanten(p), S = q.reduce((s, [u]) => s + u, 0), M = q.reduce((s, [u, a]) => s + u * a, 0); return [eq('x = Σ(ℓ · a) : Σℓ'), `a) ${eq(`ℓ_2 = π · ${fmt(p.r)} mm = ${mm(q[1][0], 1)}`)}`, `b) ${eq(`a_2 = ${p.e} mm + 2 · ${fmt(p.r)} mm : π = ${mm(q[1][1], 1)}`)}`,
      `c) ${eq(`Σℓ = ${q.map(([u], i) => (i === 3 ? `2 · ${p.b}` : fmt(u, 1))).join(' + ')} = ${mm(S, 1)}`)}`, `Σ(ℓ · a) = ${q.map(([u, a]) => `${fmt(u, 1)} · ${fmt(a, 1)}`).join(' + ')} = ${fmt(M, 0)} mm²`, `d) ${eq(`x = ${fmt(M, 0)} mm² : ${fmt(S, 1)} mm = ${mm(M / S, 1)}`)}`]; },
  }),

  // ============ Schnittqualität nach ISO 9013 und SN 214001 (NA S. 199–204, TB S. 405), 17.12.2026 ============
  task({
    id: 'um55', karte: 'qualitaet', stufe: 1, familie: 'bild', src: NA('202'),
    title: 'Grössen an der Schnittkante',
    gen: () => ({ i: rng(0, 3, 1), o: mische(5) }),
    draw: (p) => B.schnittkante({ frage: KANTE[p.i] }),
    text: () => 'Das Bild zeigt eine thermisch geschnittene Kante im Schnitt (Senkrechtschnitt). Was bezeichnet die Grösse mit dem Fragezeichen?',
    asks: (p) => [wahl('Grösse', p.o, KANTE_NAME[p.i][0], KANTE_NAME.filter((_, j) => j !== p.i))],
    tipps: () => ['Oben und unten schmilzt die Kante etwas an. Diese Streifen zählen nicht zur Messung.', 'Dazwischen liegt der Messbereich. Dort muss die Schnittfläche zwischen zwei Parallelen liegen.', 'Der Abstand der Parallelen ist die Toleranz u.'],
    loesung: (p) => [`Richtig: ${r(KANTE_NAME[p.i][0])}.`, 'a = Schnittdicke, Δa = Schnittdickenverminderung (angeschmolzene Kante oben und unten), A = Bereich zur Bestimmung von u, u = Rechtwinkligkeits- oder Neigungstoleranz: Abstand der zwei Parallelen, zwischen denen die Schnittfläche liegt (Normen-Auszug S. 202).'],
  }),

  task({
    id: 'um56', karte: 'qualitaet', stufe: 2, familie: 'rechnen', src: `${NA('201–202')}, ${TB('405')}`,
    title: 'ISO 9013: Toleranz u und Rautiefe Rz5 rechnen',
    gen: erst({ verf: 1, a: 12, bu: 3, brz: 4 }, () => {
      const verf = rng(0, 2, 1);
      return { verf, a: pick([[6, 8, 10, 12, 15, 20, 25, 30], [3, 4, 5, 6, 8, 10, 12, 15], [2, 3, 4, 5, 6, 8, 10, 12]][verf]), bu: rng(1, 3, 1), brz: rng(1, 4, 1) };
    }),
    draw: (p) => B.schnittAngabe({ oben: `ISO 9013-${p.bu}${p.brz}1` }),
    text: (p) => `Ein ${['autogen brenngeschnittenes', 'plasmageschnittenes', 'lasergeschnittenes'][p.verf]} Blechteil hat die Schnittdicke ${l(`a = ${p.a} mm`)}. An der Kontur steht die Angabe im Bild. Berechne nach Tabellenbuch a) die Rechtwinkligkeits- oder Neigungstoleranz u und b) die gemittelte Rautiefe Rz5.`,
    asks: (p) => [num('a) u', 'mm', uToleranz(p.bu, p.a), 3), num('b) Rz5', 'µm', rz5(p.brz, p.a), 1)],
    fehler: (p) => fehlerOhneGleiche(asksVon('um56', p), [
      { ask: 0, v: U_BEREICH[p.bu - 1][1] * p.a, msg: `Der Grundwert fehlt: u = ${fmt(U_BEREICH[p.bu - 1][0])} + ${fmt(U_BEREICH[p.bu - 1][1], 3)} · a.` },
      { ask: 0, v: uToleranz(p.brz, p.a), msg: 'Falsche Ziffer: Die erste Ziffer nach dem Bindestrich gilt für u, die zweite für Rz5.' },
      { ask: 1, v: rz5(p.bu, p.a), msg: 'Falsche Ziffer: Die zweite Ziffer nach dem Bindestrich gilt für Rz5.' },
      { ask: 1, v: RZ_TB[p.brz - 1][1] * p.a, msg: `Der Grundwert fehlt: Rz5 = ${fmt(RZ_TB[p.brz - 1][0], 0)} + ${fmt(RZ_TB[p.brz - 1][1], 1)} · a.` },
    ]),
    tipps: () => ['Reihenfolge der Ziffern: 1. Bereich für u, 2. Bereich für Rz5, 3. Toleranzklasse der Masse.', 'Formeln aus der Tabelle: u = Grundwert + Faktor · a (in mm), Rz5 = Grundwert + Faktor · a (in µm, a in mm einsetzen).', 'a ohne Einheit einsetzen und die Einheit der Tabelle anhängen.'],
    loesung: (p) => {
      const [u0, u1] = U_BEREICH[p.bu - 1], [r0, r1] = RZ_TB[p.brz - 1], [n0, n1] = RZ_NA[p.brz - 1];
      const zeilen = [
        `ISO 9013-${p.bu}${p.brz}1: Bereich ${p.bu} für u, Bereich ${p.brz} für Rz5, Toleranzklasse 1.`,
        `a) ${eq(`u = ${fmt(u0)} + ${fmt(u1, 3)} · ${p.a} = ${mm(uToleranz(p.bu, p.a), 3)}`)}`,
        `b) ${eq(`Rz5 = ${fmt(r0, 0)} + ${fmt(r1, 1)} · ${p.a} = ${fmt(rz5(p.brz, p.a), 1)} µm`)}`,
      ];
      if (n0 !== r0 || n1 !== r1) zeilen.push(`Achtung: Der Normen-Auszug (Tab. 202/2) druckt für Bereich ${p.brz} «${fmt(n0, 0)} + ${fmt(n1, 2)} · a». Gerechnet wird nach Tabellenbuch S. 405.`);
      return zeilen;
    },
  }),

  task({
    id: 'um57', karte: 'qualitaet', stufe: 2, familie: 'umgekehrt', src: `${NA('202')}, ${TB('405')}`,
    title: 'Gemessenes u: Welcher Bereich?',
    gen: () => {
      for (;;) {
        const a = pick([3, 5, 6, 8, 10, 12, 15, 20]), k = rng(1, 3, 1);
        const unten = k === 1 ? 0.01 : uToleranz(k - 1, a), oben = uToleranz(k, a);
        const u = Math.round((unten + (oben - unten) * (0.3 + Math.random() * 0.6)) * 100) / 100;
        if (u > unten + 0.004 && u < oben - 0.004 && uBereich(u, a) === k) return { a, k, u, verf: rng(0, 2, 1) };
      }
    },
    draw: (p) => B.schnittkante({ lbl: { u: `u = ${fmt(p.u)} mm`, a: `${p.a}` } }),
    text: (p) => `An einer ${['brenngeschnittenen', 'plasmageschnittenen', 'lasergeschnittenen'][p.verf]} Kante (Schnittdicke ${l(`a = ${p.a} mm`)}) misst der Prüfer ${l(`u = ${fmt(p.u)} mm`)}. Welchen besten Bereich (kleinste Nummer) nach ISO 9013 hält der Schnitt ein? Rechne die Grenzen der Bereiche aus.`,
    asks: (p) => [ganz('Bereich', p.k)],
    fehler: (p) => [
      { ask: 0, v: p.k + 1, msg: `Bereich ${p.k + 1} wird auch eingehalten, aber Bereich ${p.k} ist besser.` },
      ...(p.k > 1 ? [{ ask: 0, v: p.k - 1, msg: `Grenze Bereich ${p.k - 1}: ${mm(uToleranz(p.k - 1, p.a), 3)}. Das gemessene u ist grösser.` }] : []),
    ],
    tipps: () => ['Kleiner Bereich = enge Toleranz = gute Qualität.', 'Grenze für jeden Bereich rechnen: u = Grundwert + Faktor · a.', 'Der erste Bereich, dessen Grenze grösser oder gleich dem Messwert ist, wird eingehalten.'],
    loesung: (p) => [
      ...[1, 2, 3].map((b) => `Bereich ${b}: ${eq(`u = ${fmt(U_BEREICH[b - 1][0])} + ${fmt(U_BEREICH[b - 1][1], 3)} · ${p.a} = ${mm(uToleranz(b, p.a), 3)}`)}`),
      `Gemessen ${mm(p.u)} → ${r(`Bereich ${p.k}`)} ist der beste, der eingehalten wird.`,
      'Die Bereiche 1 bis 3 sind im Normen-Auszug und im Tabellenbuch gleich. Der Normen-Auszug hat 5 Bereiche, das Tabellenbuch nur 4 (sein Bereich 4 ist Bereich 5 im Normen-Auszug).',
    ],
  }),

  task({
    id: 'um58', karte: 'qualitaet', stufe: 2, familie: 'bild', src: `${NA('200–201')}, ${NA('204')}`,
    title: 'Wasserstrahl: Qualitätsstufe in der Zeichnung',
    gen: () => ({ q: rng(1, 5, 1), o: [mische(5), mische(5), mische(4)] }),
    draw: (p) => B.schnittAngabe({ oben: `wasserstrahlgeschnitten Q${p.q}`, unten: 'Ra ?' }),
    text: () => `Eine Aluminiumplatte ${l('10 mm')} dick wird mit Abrasivwasserstrahl geschnitten. Die Zeichnung zeigt die Angabe im Bild. a) Welcher Rauwert gehört an die Stelle «Ra ?»? b) Welcher Winkelfehler u ist in dieser Stufe erreichbar? c) Welche Norm legt die Qualitätsstufen Q1 bis Q5 fest?`,
    asks: (p) => {
      const ra = [5, 4, 3, 2, 1].map((q) => [`Ra ${fmt(Q_WASSER[q].ra, 1)}`, `Das ist der Wert von Q${q}.`] as [string, string]);
      const u = [5, 4, 3, 2].map((q) => [`u < ${fmt(Q_WASSER[q].u, 2)} mm`, `Das gilt für Q${q}.`] as [string, string]).concat([['u > 0,30 mm', 'Das gilt für Q1.']]);
      const i = 5 - p.q;
      return [
        wahl('a) Rauwert', p.o[0], ra[i][0], ra.filter((_, j) => j !== i)),
        wahl('b) Winkelfehler', p.o[1], u[i][0], u.filter((_, j) => j !== i)),
        wahl('c) Norm', p.o[2], 'SN 214001', [['ISO 9013', 'Diese Norm gilt für thermische Schnitte: Brenn-, Plasma- und Laserschneiden.'], ['ISO 2768-1', 'Das sind Allgemeintoleranzen, keine Schnittqualität.'], ['ISO 1302', 'Danach zeichnet man nur das Oberflächensymbol.']]),
      ];
    },
    tipps: () => ['Q5 ist die beste Stufe, Q1 die gröbste.', 'Tabelle Qualitätsstufen: Q5 Ra 3,2, dann je eine Stufe gröber (6,3, 12,5, 25, 50).', 'Wasserstrahlschneiden ist kein thermisches Verfahren.'],
    loesung: (p) => {
      const w = Q_WASSER[p.q];
      return [
        `a) ${r(`Ra ${fmt(w.ra, 1)}`)}: oberer Grenzwert in Stufe Q${p.q}, feiner ist auch gut.`,
        `b) ${r(p.q === 1 ? 'u > 0,30 mm' : `u < ${fmt(w.u, 2)} mm`)}. Dazu Eckfehler j ${p.q === 1 ? '>' : '<'} ${fmt(w.j, 2)} mm, An- und Endschnitt ${p.q === 1 ? '>' : '<'} ${fmt(w.t, 2)} mm.`,
        `c) ${r('SN 214001')}: Qualitätsstufen Q1 bis Q5 für das Wasserstrahlschneiden. Das Symbol selbst zeichnet man nach ISO 1302 (Normen-Auszug S. 201 und 204).`,
      ];
    },
  }),

  task({
    id: 'um59', karte: 'qualitaet', stufe: 2, familie: 'rechnen', src: `${NA('201–202')}, ${TB('405')}`,
    title: 'ISO 9013: Grenzabmass und Höchstmass',
    gen: () => {
      const s = pick([0.8, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30]);
      const L = pick([30, 45, 60, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 800]);
      return { s, L, B: pick([20, 30, 40, 60, 80].filter((x) => x < L)), bu: rng(1, 3, 1), brz: rng(1, 4, 1) };
    },
    draw: (p) => B.schnittteil({ form: 'platte', a: `${p.B}`, b: `${p.L}`, loecher: 0 }),
    text: (p) => `Ein Blech ${l(`s = ${fmt(p.s)} mm`)} wird lasergeschnitten. Über dem Schriftfeld steht «ISO 9013-${p.bu}${p.brz}1». Für das Mass ${l(`${p.L} mm`)} ist keine Toleranz eingetragen. Bestimme a) das Grenzabmass ± nach der Tabelle und b) das Höchstmass.`,
    asks: (p) => { const g = grenzTK1(p.s, p.L)!; return [tab('a) Grenzabmass ±', 'mm', g, 2), tab('b) Höchstmass', 'mm', p.L + g, 2)]; },
    fehler: (p) => {
      const g = grenzTK1(p.s, p.L)!, gB = grenzTK1(p.s, p.B);
      return fehlerOhneGleiche(asksVon('um59', p), [
        ...(gB !== null ? [{ ask: 0, v: gB, msg: `Das ist die Spalte für das Mass ${p.B} mm. Gefragt ist ${p.L} mm.` }] : []),
        { ask: 1, v: p.L - g, msg: 'Das ist das Mindestmass. Beim Höchstmass wird addiert.' },
      ]);
    },
    tipps: () => ['Die letzte Ziffer (1) ist die Toleranzklasse. Dazu gehört die Tabelle «Grenzmasse für Nennmasse».', 'Zeile: Werkstückdicke. Spalte: Nennmass.', 'Höchstmass = Nennmass + Grenzabmass.'],
    loesung: (p) => { const g = grenzTK1(p.s, p.L)!; return [`Letzte Ziffer 1 = Toleranzklasse 1. Zeile Dicke ${fmt(p.s)} mm, Spalte Nennmass ${p.L} mm: ${r(`± ${fmt(g, 2)} mm`)}.`, `b) ${eq(`G_o = ${p.L} mm + ${fmt(g, 2)} mm = ${mm(p.L + g)}`)}`, 'Normen-Auszug Tab. 202/4 und Tabellenbuch S. 405 (dort nur Nennmasse 35 … 1000 mm, zusätzlich Toleranzklasse 2) haben die gleichen Werte.']; },
  }),
];
