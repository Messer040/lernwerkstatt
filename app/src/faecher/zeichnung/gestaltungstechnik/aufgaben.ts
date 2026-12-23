// Kapitel «Gestaltungstechnik» (13.12.2026). Prüfungsblock «Gestaltungstechnik» der Teilprüfung:
// nach Funktionsvorgaben und Fertigungsrichtlinien mit Form- und Maschinenelementen gestalten.
// Quellen: Fachkunde Metall (Gussfehler S. 103, Biegen S. 113, Gesenkformen S. 119, Schweissstelle S. 249, Wellen S. 465,
// Montage S. 508, Korrosionsschutz S. 538, Kerbwirkung S. 544), Tabellenbuch Metall (Gestaltfestigkeit S. 49/50, Formschrägen S. 175,
// Kegelrollenlager-Einbaumasse S. 277, Dichtelemente S. 280), Normen-Auszug (Zentrierbohrungen S. 224, Freistiche Ausgabe 2022 S. 68,
// Gewindeausläufe S. 238/239, Schraubenverbindungsstelle S. 248, Anforderungen an Zeichnungen S. 468), Machine World (Kleben S. 77,
// Löten S. 85, Kerbwirkung Kap. 4.1), TopDesign (prüfgerechte Bemassung S. 73). Eigene Worte und eigene Bauteile.
import { task, type Task } from '../../../core/types';
import { eq, l, r as rot } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { FS_SPALTEN, formschraege } from '../../fertigung/urformen/rechnen';
import * as B from './bilder';
import { MOTIVE, type MotivName } from './bilder';

const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const NA = (s: string) => `Normen-Auszug S. ${s}`;
const REGEL = 'Gestaltungsregel (eigenes Beispiel)';

type Art = 'besser' | 'regel' | 'folge' | 'massnahme';
interface Def {
  id: string; karte: string; stufe: 1 | 2 | 3; familie: Task['familie']; src: string; title: string;
  m: MotivName; art: Art; frage?: string;
  /** richtige Antwort (bei «besser»: der Grund) */
  richtig: string;
  /** falsche Antworten [Text, Erklärung]; bei «besser» genau 2 falsche Gründe */
  falsch: [string, string][];
  tipps: string[]; loesung: string[];
}
const FRAGE: Record<Art, string> = {
  besser: 'Welche Variante ist besser gestaltet, und warum?',
  regel: 'Welche Gestaltungsregel verletzt dieses Bauteil?',
  folge: 'Was passiert bei dieser Gestaltung?',
  massnahme: 'Wie verbesserst du dieses Bauteil?',
};

/** Aufgabe zu einem Motiv mit ungünstiger und besserer Variante. */
function motivTask(d: Def): Task {
  const m = MOTIVE[d.m];
  if (d.art === 'besser') {
    return task({
      id: d.id, karte: d.karte, stufe: d.stufe, familie: d.familie, src: d.src, title: d.title,
      gen: () => ({ g: Math.random() < 0.5, o: mische(4) }),
      draw: (p) => B.vergleich(m, p.g),
      text: () => d.frage ?? FRAGE.besser,
      asks: (p) => {
        const gut = p.g ? 'A' : 'B', sch = p.g ? 'B' : 'A';
        return [wahl('Antwort', p.o, `${gut}, ${d.richtig}`, [
          [`${sch}, ${d.richtig}`, `Der Grund stimmt, aber ${sch} ist die ungünstige Variante.`],
          [`${gut}, ${d.falsch[0][0]}`, d.falsch[0][1]],
          [`${sch}, ${d.falsch[1][0]}`, d.falsch[1][1]],
        ])];
      },
      tipps: () => d.tipps,
      loesung: (p) => [`Besser ist ${p.g ? 'A' : 'B'}: ${d.richtig}.`, ...d.loesung],
      loesungsbild: (p) => B.vergleich(m, p.g, true, 'Lösung'),
    });
  }
  return task({
    id: d.id, karte: d.karte, stufe: d.stufe, familie: d.familie, src: d.src, title: d.title,
    gen: () => ({ o: mische(d.falsch.length + 1) }),
    draw: () => B.einzeln(m),
    text: () => d.frage ?? FRAGE[d.art],
    asks: (p) => [wahl('Antwort', p.o, d.richtig, d.falsch)],
    tipps: () => d.tipps,
    loesung: () => [d.richtig + '.', ...d.loesung],
    loesungsbild: () => B.loesung(m),
  });
}

// ===================================================================== Motiv-Aufgaben
const DEFS: Def[] = [
  // ----- gussgerecht -----
  {
    id: 'gt1', karte: 'guss', stufe: 1, familie: 'bild', src: `nach ${FK('103')} (Gussfehler)`, title: 'Gussteil: Wanddicken', m: 'wanddicke', art: 'besser',
    richtig: 'weil alle Wände gleich dick sind',
    falsch: [['weil die Wände möglichst dünn sind', 'Nicht die Dünne zählt, sondern gleiche Dicke. Zu dünne Wände füllen sich schlecht.'],
      ['weil der Boden dicker als die Wand ist', 'Genau das ist ungünstig: Die dicke Stelle erstarrt zuletzt, es entsteht ein Lunker.']],
    tipps: ['Wo bleibt das Metall am längsten flüssig?', 'Dicke Stellen erstarren zuletzt und schwinden nach.', 'Gussgerecht: gleichmässige Wanddicken, keine Werkstoffanhäufungen.'],
    loesung: ['Unterschiedliche Wanddicken erstarren verschieden schnell. In der dicken Stelle fehlt am Schluss flüssiges Metall: Lunker (Schwindungshohlraum) und Gussspannungen (Fachkunde S. 103).'],
  },
  {
    id: 'gt2', karte: 'guss', stufe: 1, familie: 'begruenden', src: `nach ${FK('103')} (Gussspannungen)`, title: 'Gussteil: scharfe Innenecke', m: 'ecken', art: 'folge',
    richtig: 'Gussspannungen und Risse in der Ecke',
    falsch: [['Lunker in der dünnen Wand', 'Lunker entstehen in dicken Stellen, nicht in einer gleichmässig dünnen Wand.'],
      ['Sandeinschlüsse an der Oberfläche', 'Sandeinschlüsse kommen von ausgebrochener Formwand (Schülpen), nicht von der Teilform.'],
      ['versetzter Guss an der Teilung', 'Versetzter Guss kommt von schlecht geführten Formkästen, nicht von der Ecke.']],
    tipps: ['Beim Abkühlen schwindet das Metall. Wo stören sich die Wände?', 'Scharfe Übergänge wirken wie Kerben.', 'Fachkunde: unterschiedliche Wanddicken und scharfkantige Übergänge → Gussspannungen.'],
    loesung: ['Scharfkantige Übergänge behindern das Schwinden. Es entstehen Spannungen, das Teil verzieht sich oder reisst in der Ecke (Fachkunde S. 103).', 'Besser: Innen- und Aussenecken runden (Übergangsradien).'],
  },
  {
    id: 'gt3', karte: 'guss', stufe: 1, familie: 'bild', src: `nach ${TB('175')} (Formschrägen)`, title: 'Form vom Modell abheben', m: 'formschraege', art: 'besser',
    richtig: 'weil die Wände eine Formschräge haben',
    falsch: [['weil die Wände genau senkrecht stehen', 'An senkrechten Wänden reibt der Sand beim Abheben. Die Form bricht.'],
      ['weil die Teilungsebene oben liegt', 'Die Teilungsebene liegt bei beiden Varianten gleich. Der Unterschied ist die Schräge.']],
    tipps: ['Der obere Formkasten mit dem Sand wird nach oben vom Modell abgehoben.', 'Was passiert mit dem Sand an einer senkrechten Wand?', 'Formschräge T (Tabellenbuch S. 175) an allen Flächen in Aushebe-Richtung.'],
    loesung: ['Mit der Formschräge löst sich der Sand sauber vom Modell. Das Modell wird in Abheberichtung schmaler. Die Grösse T steht im Tabellenbuch S. 175 (je nach Höhe H und Formverfahren).'],
  },
  {
    id: 'gt4', karte: 'guss', stufe: 2, familie: 'fehler', src: `nach ${FK('103')} (Lunker)`, title: 'Rippen kreuzen sich', m: 'knoten', art: 'massnahme',
    frage: 'Vier Rippen eines Gussteils treffen sich in einem Punkt. Wie verbesserst du die Gestaltung?',
    richtig: 'Rippen versetzt anordnen (T-Stösse)',
    falsch: [['Rippen im Kreuz dicker machen', 'Dickere Rippen vergrössern die Werkstoffanhäufung noch. Der Lunker wird grösser.'],
      ['im Kreuz eine grosse Rundung giessen', 'Eine grosse Rundung im Kreuz bringt noch mehr Werkstoff an diese Stelle.'],
      ['Rippen schmaler als die Wand machen', 'Schmalere Rippen helfen etwas, die Anhäufung im Kreuz bleibt aber.']],
    tipps: ['Wo sammelt sich viel Werkstoff?', 'Im Kreuz ist der grösste Innenkreis. Dort erstarrt das Metall zuletzt.', 'Knoten entschärfen: zwei T-Stösse statt einem Kreuz.'],
    loesung: ['Im Kreuz entsteht eine Werkstoffanhäufung: Gefahr von Lunkern. Versetzte Rippen ergeben zwei kleinere Knoten (T-Stösse).'],
  },
  {
    id: 'gt5', karte: 'guss', stufe: 2, familie: 'begruenden', src: REGEL, title: 'Auflagefläche am Gussteil', m: 'arbeitsleisten', art: 'besser',
    richtig: 'weil nur kleine Leisten bearbeitet werden',
    falsch: [['weil die ganze Fläche bearbeitet wird', 'Die ganze Fläche zu fräsen dauert lange und braucht viel Zugabe.'],
      ['weil das Teil so schwerer wird', 'Mehr Gewicht ist hier kein Vorteil.']],
    tipps: ['Was kostet in der Fertigung Zeit?', 'Eine grosse Fläche ist schwer eben zu fräsen und liegt schlecht auf.', 'Bearbeitungsflächen klein halten und erhöht anordnen (Leisten, Augen).'],
    loesung: ['Kleine, erhöhte Leisten: wenig Zerspanung, die Fläche liegt sauber auf zwei Stellen auf, der Rohguss daneben bleibt unbearbeitet.'],
  },
  // ----- umformgerecht -----
  {
    id: 'gt6', karte: 'umform', stufe: 1, familie: 'begruenden', src: `nach ${FK('113')} (Mindestbiegeradius)`, title: 'Blechwinkel biegen', m: 'biegeradius', art: 'folge',
    frage: 'Das Blech wird scharfkantig um 90° gebogen. Was passiert?',
    richtig: 'Risse aussen in der Biegezone',
    falsch: [['das Blech wird in der Biegung dicker', 'Aussen wird das Blech gestreckt und eher dünner, nicht dicker.'],
      ['die neutrale Faser liegt aussen', 'Bei kleinen Radien wandert die neutrale Faser nach innen, nicht nach aussen.'],
      ['das Blech federt gar nicht zurück', 'Jedes gebogene Blech federt etwas zurück. Das ist hier nicht das Problem.']],
    tipps: ['Was passiert mit der Aussenseite beim Biegen?', 'Aussen wird stark gestreckt.', 'Mindestbiegeradius je nach Werkstoff und Blechdicke (Fachkunde S. 113).'],
    loesung: ['Ist der Biegeradius zu klein, wird die Aussenseite zu stark gestreckt: Risse und Querschnittsänderungen (Fachkunde S. 113).', 'Besser: Biegeradius mindestens so gross wie der Mindestbiegeradius aus der Tabelle.'],
  },
  {
    id: 'gt7', karte: 'umform', stufe: 2, familie: 'bild', src: REGEL, title: 'Loch nahe an der Biegelinie', m: 'bohrungBiege', art: 'besser',
    frage: 'Das Blech wird an der Biegelinie gebogen. Wo sitzt die Bohrung besser, und warum?',
    richtig: 'weil die Bohrung ausserhalb der Biegezone liegt',
    falsch: [['weil die Bohrung nahe der Biegelinie liegt', 'In der Biegezone verformt sich das Loch zu einem Langloch.'],
      ['weil die Bohrung die Biegung erleichtert', 'Eine Bohrung soll die Biegung nicht beeinflussen. Sie verzieht sich sonst.']],
    tipps: ['Was passiert mit dem Werkstoff in der Biegezone?', 'Er wird gestreckt und gestaucht.', 'Bohrungen mit Abstand zur Biegezone anordnen.'],
    loesung: ['In der Biegezone wird der Werkstoff verformt. Ein Loch dort verzieht sich. Mit genügend Abstand bleibt es rund und am richtigen Ort.'],
  },
  {
    id: 'gt8', karte: 'umform', stufe: 1, familie: 'bild', src: `nach ${FK('113')}`, title: 'Biegelinie und Walzrichtung', m: 'walzrichtung', art: 'besser',
    richtig: 'weil quer zur Walzrichtung gebogen wird',
    falsch: [['weil längs zur Walzrichtung gebogen wird', 'Längs zur Walzrichtung reisst das Blech leichter.'],
      ['weil die Walzrichtung keine Rolle spielt', 'Doch: Fachkunde S. 113 empfiehlt das Biegen quer zur Walzrichtung.']],
    tipps: ['Gewalzte Bleche haben eine Faserrichtung.', 'Längs zur Faser reisst die Biegekante leichter.', 'Fachkunde: Bleche möglichst quer zur Walzrichtung biegen.'],
    loesung: ['Bleche möglichst quer zur Walzrichtung biegen. Längs zur Walzrichtung gibt es eher Risse (Fachkunde S. 113).'],
  },
  {
    id: 'gt9', karte: 'umform', stufe: 2, familie: 'begruenden', src: `nach ${FK('119')} (Gesenkformen)`, title: 'Schraube: gedreht oder geschmiedet?', m: 'faserverlauf', art: 'besser',
    frage: 'Zwei Schrauben gleicher Form: einmal aus dickem Stab gedreht, einmal mit angestauchtem Kopf. Welche ist besser, und warum?',
    richtig: 'weil die Fasern der Form folgen',
    falsch: [['weil die Fasern gerade durchlaufen', 'Gerade Fasern werden am Kopfübergang angeschnitten. Das schwächt die Stelle.'],
      ['weil weniger Werkstoff umgeformt wird', 'Nicht die Menge zählt, sondern der Faserverlauf am Übergang.']],
    tipps: ['Gewalzter Stahl hat eine Faserrichtung.', 'Beim Drehen werden die Fasern am Absatz angeschnitten.', 'Umformen (Schmieden, Stauchen) ergibt einen günstigen Faserverlauf.'],
    loesung: ['Beim Umformen fliessen die Fasern um den Kopf herum und werden nicht unterbrochen. Das macht den Übergang fester (Fachkunde S. 119: günstiger Faserverlauf).'],
  },
  // ----- spanend -----
  {
    id: 'gt10', karte: 'spanend', stufe: 1, familie: 'bild', src: `nach ${NA('68 (2022)')} und ${FK('465')}`, title: 'Geschliffener Absatz', m: 'freistich', art: 'besser',
    richtig: 'weil die Scheibe in den Freistich ausläuft',
    falsch: [['weil die Ecke ganz scharf geschliffen wird', 'Eine Schleifscheibe hat immer eine kleine Rundung. Die scharfe Ecke erreicht sie nie.'],
      ['weil der Absatz ohne Freistich fester ist', 'Ohne Freistich bleibt eine unsaubere Ecke. Der Freistich nach ISO 18388 ist genormt und gerundet.']],
    tipps: ['Kann die Schleifscheibe bis ganz in die Ecke?', 'Die Scheibe braucht Platz zum Auslaufen.', 'Freistich ISO 18388 Form E oder F (Normen-Auszug 2022 S. 68).'],
    loesung: ['Der Freistich gibt der Schleifscheibe (oder dem Drehmeissel) Platz zum Auslaufen. Das Gegenstück liegt sauber an der Planfläche an.'],
  },
  {
    id: 'gt11', karte: 'spanend', stufe: 1, familie: 'fehler', src: `nach ${NA('238')} und ${TB('90')}`, title: 'Gewinde bis zum Absatz', m: 'gewindeauslauf', art: 'regel',
    richtig: 'Gewinde braucht einen Auslauf oder Freistich',
    falsch: [['Gewinde braucht eine Zentrierbohrung', 'Eine Zentrierbohrung braucht man zum Spannen zwischen Spitzen, nicht für das Gewinde.'],
      ['Gewinde braucht eine Formschräge', 'Formschrägen gehören zum Giessen, nicht zum Gewindeschneiden.'],
      ['Gewinde braucht einen grösseren Bund', 'Ein grösserer Bund ändert nichts: Das Werkzeug kann trotzdem nicht auslaufen.']],
    tipps: ['Wo hört der Gewindestahl oder das Schneideisen auf?', 'Das Werkzeug braucht Platz am Gewindeende.', 'Gewindeausläufe und -freistiche: Normen-Auszug S. 238.'],
    loesung: ['Ohne Auslauf kann das Werkzeug das Gewinde bis zum Absatz nicht voll schneiden, und die Mutter schraubt nicht bis an den Bund. Lösung: Gewindefreistich (DIN 76) oder Gewindeauslauf.'],
  },
  {
    id: 'gt12', karte: 'spanend', stufe: 1, familie: 'begruenden', src: REGEL, title: 'Bohren auf schräger Fläche', m: 'bohreransatz', art: 'folge',
    richtig: 'Der Bohrer verläuft und kann brechen',
    falsch: [['Der Bohrer wird nur stumpfer', 'Das Hauptproblem ist das einseitige Anschneiden: Der Bohrer wird seitlich abgedrängt.'],
      ['Die Bohrung wird nur tiefer', 'Die Tiefe hängt vom Vorschub ab, nicht von der Schräge.'],
      ['Die Bohrung wird nur rauer', 'Rauer wird sie vielleicht auch, aber der Bohrer verläuft vor allem.']],
    tipps: ['Welche Schneide berührt die Fläche zuerst?', 'Einseitiger Schnitt drückt den Bohrer zur Seite.', 'Bohrgerecht: Ansatz- und Austrittsflächen senkrecht zur Bohrachse.'],
    loesung: ['Auf einer schrägen Fläche schneidet nur eine Schneide. Der Bohrer wird abgedrängt, verläuft und kann brechen.', 'Besser: ebene Ansatzfläche (angesenkt oder angegossen) senkrecht zur Bohrachse.'],
  },
  {
    id: 'gt13', karte: 'spanend', stufe: 2, familie: 'bild', src: REGEL, title: 'Bohrung tritt schräg aus', m: 'bohraustritt', art: 'besser',
    richtig: 'weil die Bohrung eben austritt',
    falsch: [['weil die Bohrung schräg austritt', 'Beim schrägen Austritt schneidet der Bohrer einseitig und verläuft am Ende.'],
      ['weil die Bohrung so kürzer ist', 'Die Länge ist fast gleich. Wichtig ist die Austrittsfläche.']],
    tipps: ['Am Ende der Bohrung tritt der Bohrer aus.', 'Ist die Fläche schräg, schneidet er dort einseitig.', 'Austrittsfläche senkrecht zur Bohrachse gestalten.'],
    loesung: ['Ein ebener Austritt verhindert einseitiges Schneiden am Bohrungsende. Weniger Verlaufen, weniger Grat, kein Bohrerbruch.'],
  },
  {
    id: 'gt14', karte: 'spanend', stufe: 1, familie: 'fehler', src: REGEL, title: 'Sackloch mit flachem Grund', m: 'sackloch', art: 'massnahme',
    richtig: 'Bohrungsgrund mit der Bohrspitze darstellen',
    falsch: [['Bohrungsgrund mit einer Rundung darstellen', 'Ein Spiralbohrer macht keine Rundung, sondern eine Spitze (118°, gezeichnet 120°).'],
      ['Bohrungsgrund mit einer Fase darstellen', 'Eine Fase am Grund entsteht beim Bohren nicht.'],
      ['Bohrungsgrund mit einem Freistich darstellen', 'Ein Freistich im Grund wäre ein Sonderwerkzeug und ist hier unnötig.']],
    tipps: ['Wie sieht die Spitze eines Spiralbohrers aus?', 'Der Bohrer hinterlässt seine Spitze im Grund.', 'Spitzenwinkel 118°, in der Zeichnung 120°.'],
    loesung: ['Ein Spiralbohrer hinterlässt den Spitzenwinkel (118°). Ein flacher Grund braucht ein Sonderwerkzeug (Flachsenker) und kostet mehr.'],
  },
  {
    id: 'gt15', karte: 'spanend', stufe: 2, familie: 'fehler', src: `nach ${NA('239')}`, title: 'Gewinde im Sackloch', m: 'sackgewinde', art: 'regel',
    richtig: 'Die Bohrung muss tiefer als das Gewinde sein',
    falsch: [['Das Gewinde muss tiefer als die Bohrung sein', 'Umgekehrt: Der Gewindebohrer braucht unten Platz für den Anschnitt und die Späne.'],
      ['Die Bohrung muss gleich tief wie das Gewinde sein', 'Dann fehlt der Gewindeauslauf. Der Gewindebohrer stösst am Grund an.'],
      ['Die Bohrung muss grösser als das Gewinde sein', 'Das Kernloch ist kleiner als der Gewinde-Nenndurchmesser.']],
    tipps: ['Der Gewindebohrer hat vorne einen Anschnitt.', 'Unten braucht es Platz für Auslauf und Späne.', 'Bohrlochtiefe > nutzbare Gewindelänge (Gewindeausläufe, Normen-Auszug S. 239).'],
    loesung: ['Im Sackloch braucht es einen Gewindeauslauf: Die Kernlochbohrung ist tiefer als das nutzbare Gewinde. Sonst bricht der Gewindebohrer oder das Gewinde ist unten nicht voll.'],
  },
  {
    id: 'gt16', karte: 'spanend', stufe: 1, familie: 'bild', src: REGEL, title: 'Gefräste Tasche', m: 'innenecke', art: 'besser',
    richtig: 'weil der Eckradius zum Fräser passt',
    falsch: [['weil die Ecken ganz scharf sind', 'Ein runder Fräser kann keine scharfe Innenecke fräsen.'],
      ['weil der Eckradius kleiner als der Fräser ist', 'Ist der Radius kleiner, bleibt Werkstoff stehen oder man braucht einen kleineren Fräser.']],
    tipps: ['Der Schaftfräser ist rund.', 'Welche Ecke kann ein runder Fräser erreichen?', 'Innenradius ≥ Fräserradius.'],
    loesung: ['Ein Schaftfräser ist rund. Innenecken einer Tasche bekommen darum einen Radius, mindestens so gross wie der Fräserradius.'],
  },
  {
    id: 'gt17', karte: 'spanend', stufe: 1, familie: 'begruenden', src: `nach ${NA('224')}`, title: 'Lange Welle zwischen Spitzen', m: 'zentrier', art: 'regel',
    frage: 'Die lange Welle soll zwischen Spitzen gedreht und geschliffen werden. Was fehlt?',
    richtig: 'Zentrierbohrungen an beiden Enden',
    falsch: [['Freistiche an beiden Enden', 'Ein Freistich ist ein Werkzeugauslauf an einem Absatz, keine Aufnahme für die Spitze.'],
      ['Fasen an beiden Enden', 'Fasen sind gut, aber eine Spitze findet darin keinen sicheren Halt.'],
      ['Gewindeausläufe an beiden Enden', 'Ein Gewindeauslauf gehört zu einem Gewinde, nicht zum Spannen.']],
    tipps: ['Womit wird die Welle zwischen den Spitzen gehalten?', 'Die 60°-Spitze braucht eine passende Senkung.', 'Zentrierbohrung ISO 6411 (Normen-Auszug S. 224).'],
    loesung: ['Zum Drehen und Schleifen zwischen Spitzen braucht die Welle an beiden Enden Zentrierbohrungen (Form A, B oder R). Auf der Zeichnung steht, ob sie verbleiben muss, darf oder nicht darf.'],
  },
  {
    id: 'gt18', karte: 'spanend', stufe: 2, familie: 'begruenden', src: `nach ${TB('93')}, Fussnote 3`, title: 'Mehrere Freistiche an einer Welle', m: 'gleicheFreistiche', art: 'besser',
    richtig: 'weil alle Freistiche gleich gross sind',
    falsch: [['weil jeder Absatz einen eigenen Freistich hat', 'Verschiedene Freistiche brauchen verschiedene Werkzeuge oder Programme.'],
      ['weil kleine Absätze kleine Radien brauchen', 'Der Normen-Auszug empfiehlt aus Fertigungsgründen gleiche Form und Grösse.']],
    tipps: ['Wie viele Werkzeuge braucht die Drehbank?', 'Jeder andere Radius heisst: Werkzeug wechseln.', 'Tabellenbuch S. 93, Fussnote 3: mehrere Freistiche in gleicher Form und Grösse.'],
    loesung: ['Gleiche Freistiche (Form und Grösse) sparen Werkzeugwechsel. Das Tabellenbuch nennt das zweckmässig (S. 93, Fussnote 3).'],
  },
  {
    id: 'gt19', karte: 'spanend', stufe: 2, familie: 'bild', src: REGEL, title: 'Zwei gefräste Flächen', m: 'gleicheHoehe', art: 'besser',
    richtig: 'weil beide Flächen gleich hoch liegen',
    falsch: [['weil die Flächen verschieden hoch liegen', 'Verschiedene Höhen brauchen zwei Durchgänge oder Einstellungen.'],
      ['weil zwischen den Flächen mehr Platz ist', 'Der Abstand ist bei beiden gleich. Es geht um die Höhe.']],
    tipps: ['Der Fräser fährt waagrecht über das Teil.', 'Wie viele Durchgänge braucht es?', 'Bearbeitungsflächen auf gleiche Höhe legen.'],
    loesung: ['Liegen die Flächen gleich hoch, fräst man beide in einem Durchgang und einer Aufspannung. Das spart Zeit und gibt eine genaue gemeinsame Ebene.'],
  },
  // ----- Kerbwirkung, Kraftfluss -----
  {
    id: 'gt20', karte: 'kerb', stufe: 1, familie: 'bild', src: `nach ${FK('544')} und ${TB('49')}`, title: 'Zugstab mit Absatz', m: 'absatzRadius', art: 'besser',
    richtig: 'weil der Radius die Kerbwirkung senkt',
    falsch: [['weil die scharfe Ecke die Kraft bremst', 'Eine scharfe Ecke bremst nichts. Sie drängt die Kraftlinien zusammen: Spannungsspitze.'],
      ['weil der Absatz dann weniger Werkstoff hat', 'Der Werkstoff zählt hier kaum. Die Form des Übergangs entscheidet.']],
    tipps: ['Stelle dir die Kraftlinien im Stab vor.', 'An einer scharfen Ecke drängen sie sich zusammen.', 'Kerbwirkung: Radius am Absatz → kleinere Spannungsspitze.'],
    loesung: ['Am Querschnittsübergang verdichten sich die Kraftlinien. Ein grosser Radius führt sie weich um: kleinere Spannungsspitze, kleinere Kerbwirkungszahl β_k (Fachkunde S. 544, Tabellenbuch S. 49).'],
  },
  {
    id: 'gt21', karte: 'kerb', stufe: 2, familie: 'begruenden', src: `nach ${FK('544')}, Bild 4`, title: 'Kerbe neben dem Absatz', m: 'entlastungskerbe', art: 'besser',
    frage: 'An diesem Absatz ist kein Platz für einen grossen Radius. Welche Welle ist besser, und warum?',
    richtig: 'weil eine Entlastungskerbe den Kraftfluss glättet',
    falsch: [['weil eine Kerbe die Welle immer schwächt', 'Eine Entlastungskerbe ist gezielt gesetzt. Sie führt die Kraftlinien sanfter zum Absatz.'],
      ['weil eine Entlastungskerbe Gewicht spart', 'Das Gewicht ist hier nebensächlich.']],
    tipps: ['Kerben sind meist schlecht, aber nicht immer.', 'Die Entlastungskerbe lenkt die Kraftlinien schon vor dem Absatz um.', 'Fachkunde S. 544: Radien an Wellenabsätzen und Entlastungskerben verkleinern Spannungsspitzen.'],
    loesung: ['Eine Entlastungskerbe vor dem Absatz verteilt die Umlenkung der Kraftlinien. Die Spannungsspitze in der Ecke wird kleiner (Fachkunde S. 544, Bild 4).'],
  },
  {
    id: 'gt22', karte: 'kerb', stufe: 2, familie: 'kette', src: `nach ${TB('49')} (Kerbwirkungszahlen)`, title: 'Wo kommt die Nut hin?', m: 'ringOrt', art: 'besser',
    frage: 'Eine Welle trägt in der Mitte die Kraft F. Wo sitzt die Nut für den Sicherungsring besser, und warum?',
    richtig: 'weil die Nut dort ist, wo das Biegemoment klein ist',
    falsch: [['weil die Nut dort ist, wo das Biegemoment am grössten ist', 'Die Ringnut ist eine starke Kerbe (β_k bis 3,5). Sie gehört nicht an die Stelle mit M max.'],
      ['weil die Nut so den Kraftfluss nicht stört', 'Jede Nut stört den Kraftfluss. Wichtig ist, dass sie an einer schwach belasteten Stelle liegt.']],
    tipps: ['Wo ist das Biegemoment bei einer Kraft in der Mitte am grössten?', 'Die Einstiche für Sicherungsringe haben hohe Kerbwirkungszahlen.', 'Tabellenbuch S. 49: Einstich für Sicherungsring β_k = 2,2 … 3,5 (Biegung).'],
    loesung: ['M_b ist unter der Kraft am grössten. Dort darf keine scharfe Kerbe sitzen. Die Nut gehört in die Nähe der Lager, wo M klein ist (Tabellenbuch S. 49: β_k 2,2 … 3,5).'],
  },
  {
    id: 'gt23', karte: 'kerb', stufe: 1, familie: 'bild', src: REGEL, title: 'Konsole an der Wand', m: 'rippe', art: 'besser',
    richtig: 'weil die Rippe die Kraft direkt zur Wand leitet',
    falsch: [['weil die Platte allein biegesteif ist', 'Die lange Platte allein biegt sich stark. An der Wand ist das Moment am grössten.'],
      ['weil die Rippe die Platte nur verlängert', 'Die Rippe verlängert nichts. Sie bildet mit der Platte ein Dreieck.']],
    tipps: ['Wie fliesst die Kraft von F bis zur Wand?', 'Ein Dreieck ist steifer als ein Balken.', 'Kraftfluss kurz und direkt führen.'],
    loesung: ['Mit der Rippe wird die Konsole zum Dreieck: Die Kraft geht über Zug und Druck direkt in die Wand. Ohne Rippe muss die Platte alles über Biegung tragen.'],
  },
  // ----- Maschinenelemente -----
  {
    id: 'gt24', karte: 'elemente', stufe: 2, familie: 'fehler', src: `nach ${TB('277')} (Einbaumasse r_as max)`, title: 'Lagersitz an der Wellenschulter', m: 'lagerKehle', art: 'regel',
    frage: 'Der Innenring eines Wälzlagers soll an der Wellenschulter anliegen. Was ist falsch?',
    richtig: 'Der Übergangsradius ist grösser als die Ringkante',
    falsch: [['Der Übergangsradius ist kleiner als die Ringkante', 'So wäre es richtig: Dann liegt der Ring an der Schulter an.'],
      ['Die Schulter ist zu niedrig für den Ring', 'Die Schulter ist hoch genug. Der Ring kommt nur wegen der Rundung nicht hin.'],
      ['Der Ring sitzt auf einem Freistich', 'Hier ist kein Freistich, sondern eine zu grosse Rundung.']],
    tipps: ['Der Innenring hat an der Kante eine Rundung.', 'Ist die Rundung der Welle grösser, liegt der Ring auf der Rundung auf.', 'Tabellenbuch: Einbaumass r_as max darf nicht überschritten werden.'],
    loesung: ['Der Übergangsradius der Welle muss kleiner sein als die Kantenrundung des Rings (Einbaumass r_as max im Tabellenbuch, z. B. S. 277). Sonst liegt der Ring nicht an der Schulter an.'],
  },
  {
    id: 'gt25', karte: 'elemente', stufe: 1, familie: 'bild', src: `nach ${TB('280')} (Radial-Wellendichtring)`, title: 'Welle durch den Dichtring', m: 'rwdr', art: 'besser',
    richtig: 'weil die Einführschräge die Lippe schont',
    falsch: [['weil die scharfe Kante besser dichtet', 'Die Kante dichtet nicht. Sie beschädigt die Dichtlippe beim Einführen.'],
      ['weil die Einführschräge den Durchmesser vergrössert', 'Die Schräge macht das Wellenende kleiner, nicht grösser.']],
    tipps: ['Die Dichtlippe ist kleiner als die Welle.', 'Die Welle muss die Lippe beim Einschieben aufweiten.', 'Tabellenbuch S. 280: Welle mit Einführschräge 15° bis 30°.'],
    loesung: ['Das Wellenende bekommt eine Einführschräge von 15° bis 30°, Kanten gerundet (Tabellenbuch S. 280). So weitet die Welle die Dichtlippe auf, ohne sie zu verletzen.'],
  },
  {
    id: 'gt26', karte: 'elemente', stufe: 2, familie: 'begruenden', src: `nach ${NA('248')} (Gestaltungsempfehlung)`, title: 'Klemmlänge der Schraube', m: 'klemmlaenge', art: 'besser',
    richtig: 'weil die Klemmlänge mindestens 5d beträgt',
    falsch: [['weil die Klemmlänge möglichst kurz ist', 'Kurze Klemmlängen (unter 2d) lockern sich leichter.'],
      ['weil die Hülse das Gewinde ersetzt', 'Die Hülse ersetzt nichts. Sie verlängert die Klemmlänge.']],
    tipps: ['Eine lange Schraube dehnt sich mehr und federt wie eine Feder.', 'Normen-Auszug: Fall I bis IV mit steigender Losdrehsicherheit.', 'Fall IV: zurückversetztes Gewindeloch und Klemmhülse, L_k ≥ 5d.'],
    loesung: ['Lange Klemmlängen (L_k ≥ 5d) mit zurückversetztem Gewindeloch und Klemmhülse erhöhen die Losdrehsicherheit und die Dauerhaltbarkeit (Normen-Auszug S. 248, Fall IV).'],
  },
  // ----- Fügen -----
  {
    id: 'gt27', karte: 'fuegen', stufe: 2, familie: 'bild', src: `nach ${FK('249')}`, title: 'Bleche verschiedener Dicke', m: 'nahtUebergang', art: 'besser',
    richtig: 'weil die Naht nicht im Querschnittssprung liegt',
    falsch: [['weil die Naht genau im Querschnittssprung liegt', 'Der Sprung ist schon eine Kerbe. Die Naht dazu ist doppelt ungünstig.'],
      ['weil das dicke Blech mehr Naht braucht', 'Die Nahtgrösse ist nicht das Thema. Es geht um den Ort der Naht.']],
    tipps: ['Wo ist die Spannung im Stab am höchsten?', 'Am Sprung der Dicke drängen sich die Kraftlinien.', 'Dickeres Blech anschrägen, Naht im gleichen Querschnitt.'],
    loesung: ['Das dicke Blech wird angeschrägt. Die Naht liegt dann zwischen gleich dicken Querschnitten, nicht in der Kerbe des Sprungs. Fachkunde S. 249: kerbfreier Übergang zum Grundwerkstoff.'],
  },
  {
    id: 'gt28', karte: 'fuegen', stufe: 2, familie: 'fehler', src: REGEL, title: 'Rippe im Eck', m: 'nahtKreuzung', art: 'massnahme',
    frage: 'Die Rippe sitzt ganz im Eck zwischen Steg und Gurt. Wie verbesserst du sie?',
    richtig: 'Rippe im Eck freischneiden',
    falsch: [['Rippe im Eck dicker machen', 'Eine dickere Rippe ändert nichts an der Nahtkreuzung.'],
      ['Rippe im Eck stärker schweissen', 'Mehr Schweissgut im Eck vergrössert die Nahtanhäufung noch.'],
      ['Rippe im Eck kürzer machen', 'Kürzer heisst nicht frei: Die Nähte treffen sich weiterhin im Eck.']],
    tipps: ['Wie viele Nähte treffen sich im Eck?', 'Nahtanhäufungen bringen Spannungen und Fehler.', 'Freischnitt an der Rippe: Die Längsnaht läuft durch.'],
    loesung: ['Mit einem Freischnitt (Ecke der Rippe abgeschnitten) kreuzen sich die Nähte nicht. Die Halsnaht zwischen Steg und Gurt läuft ohne Unterbruch durch.'],
  },
  {
    id: 'gt29', karte: 'fuegen', stufe: 1, familie: 'begruenden', src: `nach ${FK('249')} (Schweissmöglichkeit)`, title: 'Kehlnaht im spitzen Winkel', m: 'zugaenglich', art: 'folge',
    richtig: 'Die Elektrode erreicht die Nahtwurzel nicht',
    falsch: [['Die Elektrode schmilzt zu schnell ab', 'Die Abschmelzrate hängt vom Strom ab, nicht vom Winkel.'],
      ['Die Naht wird automatisch zu dick', 'Nicht zu dick: Die Wurzel wird gar nicht erfasst.'],
      ['Die Bleche verziehen sich gar nicht', 'Verzug gibt es trotzdem. Das Hauptproblem ist die Zugänglichkeit.']],
    tipps: ['Wie kommt die Elektrode an die Ecke?', 'Im spitzen Winkel ist zu wenig Platz.', 'Fachkunde: Schweissmöglichkeit in der Fertigung gehört zur Schweisseignung.'],
    loesung: ['Im spitzen Winkel kommt die Elektrode nicht bis zur Wurzel: Bindefehler. Schweissstellen so gestalten, dass sie gut zugänglich sind, möglichst in Wannenlage (Fachkunde S. 249).'],
  },
  {
    id: 'gt30', karte: 'fuegen', stufe: 1, familie: 'bild', src: 'nach Machine World S. 77 (Kleben)', title: 'Klebeverbindung', m: 'kleben', art: 'besser',
    richtig: 'weil die Klebefläche auf Abscherung belastet ist',
    falsch: [['weil die Klebefläche auf Zug belastet ist', 'Klebstoff hält Zug und Schälen schlecht.'],
      ['weil die Klebeschicht dort dicker ist', 'Dünne Klebschichten sind besser (Kohäsion).']],
    tipps: ['Klebstoff ist weniger fest als Metall.', 'Welche Belastung hält eine grosse Klebefläche gut?', 'Machine World: Kleben auf Druck oder Abscherung, nicht auf Zug oder Schälen.'],
    loesung: ['Überlappstoss: grosse Klebefläche, belastet auf Abscherung. Stumpfstoss: kleine Fläche auf Zug. Zug und Schälen vermeiden (Machine World S. 77).'],
  },
  {
    id: 'gt31', karte: 'fuegen', stufe: 2, familie: 'bild', src: 'nach Machine World S. 85 (Löten)', title: 'Rohre verlöten', m: 'loeten', art: 'besser',
    richtig: 'weil die Muffe eine grosse Lötfläche ergibt',
    falsch: [['weil der Stumpfstoss weniger Lot braucht', 'Wenig Lot heisst hier wenig Fläche. Die Verbindung hält dann kaum.'],
      ['weil die Muffe einen dicken Lötspalt hat', 'Der Lötspalt soll dünn sein (Kapillarwirkung), nicht dick.']],
    tipps: ['Das Lot ist weniger fest als das Rohr.', 'Wie bekommt man viel Lötfläche?', 'Machine World: auf Scherung, Spalt dünn, Überdeckung gross.'],
    loesung: ['Die Muffe ergibt eine grosse Überdeckung mit dünnem Spalt. Das Lot wird auf Scherung belastet. Der Stumpfstoss hat nur eine kleine Fläche auf Zug (Machine World S. 85).'],
  },
  {
    id: 'gt32', karte: 'fuegen', stufe: 2, familie: 'begruenden', src: `nach ${FK('538')} (Korrosionsschutzgerechte Konstruktion)`, title: 'Überlappung im Freien', m: 'spalt', art: 'folge',
    frage: 'Die Überlappung ist nur auf einer Seite geschweisst und steht im Freien. Was passiert?',
    richtig: 'Im offenen Spalt beginnt Korrosion',
    falsch: [['Im offenen Spalt bildet sich ein Lunker', 'Lunker gibt es beim Giessen, nicht im Spalt einer Schweissverbindung.'],
      ['Im offenen Spalt entsteht Kontaktkorrosion', 'Kontaktkorrosion braucht zwei verschiedene Metalle. Hier ist es Spaltkorrosion durch Feuchtigkeit.'],
      ['Im offenen Spalt wird die Naht härter', 'Die Härte ändert sich nicht durch den Spalt.']],
    tipps: ['Was dringt in einen Spalt ein und trocknet nicht?', 'Feuchtigkeit bleibt im Spalt stehen.', 'Fachkunde: Spalte vermeiden durch sachgerechte Schweissverbindungen.'],
    loesung: ['Im offenen Spalt sammelt sich Feuchtigkeit und trocknet nicht: Korrosion. Besser beidseitig schweissen oder geschlossene Profile verwenden (Fachkunde S. 538).'],
  },
  // ----- Montage und Prüfen -----
  {
    id: 'gt33', karte: 'montage', stufe: 1, familie: 'bild', src: `nach ${FK('508')} (Montagegerechte Konstruktion)`, title: 'Lager aufschieben', m: 'lagerMontage', art: 'besser',
    richtig: 'weil das Lager nur auf seinem Sitz klemmt',
    falsch: [['weil der Durchmesser überall gleich ist', 'Gleicher Durchmesser heisst: Das Lager klemmt auf dem ganzen Weg.'],
      ['weil das Lager von links montiert wird', 'Bei beiden Varianten wird von rechts montiert.']],
    tipps: ['Das Lager sitzt mit Übermass auf der Welle.', 'Wie weit muss man es mit Kraft schieben?', 'Fachkunde S. 508: abgesetzte Welle → schnellere Montage.'],
    loesung: ['An der abgesetzten Welle gleitet das Lager lose bis zum Sitz und klemmt erst auf dem letzten Stück. Montage und Demontage gehen schneller (Fachkunde S. 508).'],
  },
  {
    id: 'gt34', karte: 'montage', stufe: 2, familie: 'fehler', src: REGEL, title: 'Platte mit Passstiften', m: 'passstifte', art: 'regel',
    frage: 'Die Platte wird mit Passstiften und Schrauben befestigt. Welche Regel ist verletzt?',
    richtig: 'eindeutig: Die Lage ist überbestimmt',
    falsch: [['einfach: Es hat zu wenige Schrauben', 'Vier Schrauben reichen. Das Problem sind die Stifte.'],
      ['sicher: Die Platte kann sich drehen', 'Mit zwei Stiften kann sie sich schon nicht mehr drehen.'],
      ['eindeutig: Die Lage ist unbestimmt', 'Unbestimmt wäre sie mit einem Stift. Hier hat es einen Stift zu viel.']],
    tipps: ['Wie viele Stifte braucht man, damit eine Platte nicht verschiebt und nicht dreht?', 'Zwei Stifte legen die Lage fest.', 'Ein dritter Stift muss genau passen: Doppelpassung, Überbestimmung.'],
    loesung: ['Zwei Passstifte legen die Lage einer Platte eindeutig fest. Ein dritter Stift ist eine Doppelpassung: Er passt nur bei extrem genauer Fertigung und verspannt die Teile.'],
  },
  {
    id: 'gt35', karte: 'montage', stufe: 2, familie: 'begruenden', src: REGEL, title: 'Deckel mit Ölbohrung', m: 'verwechslung', art: 'besser',
    frage: 'Die Ölbohrung im Deckel muss über dem Ölkanal liegen. Welcher Deckel ist besser, und warum?',
    richtig: 'weil der Deckel nur in einer Lage passt',
    falsch: [['weil der Deckel in vier Lagen passt', 'Passt er in vier Lagen, kann man ihn verdreht montieren. Dann sitzt die Ölbohrung falsch.'],
      ['weil der Lochkreis so schöner aussieht', 'Aussehen ist hier nicht der Grund.']],
    tipps: ['Kann man den Deckel verdreht aufsetzen?', 'Symmetrische Lochbilder erlauben Fehler.', 'Montagegerecht: verwechslungssicher gestalten (Poka-Yoke).'],
    loesung: ['Ein unsymmetrisches Lochbild (oder ein Passstift) macht die Montage verwechslungssicher: Der Deckel passt nur richtig herum.'],
  },
  {
    id: 'gt36', karte: 'montage', stufe: 1, familie: 'bild', src: REGEL, title: 'Schraube neben der Wand', m: 'schluessel', art: 'besser',
    richtig: 'weil der Schlüssel genug Platz zum Drehen hat',
    falsch: [['weil die Schraube nahe an der Wand sitzt', 'Zu nahe an der Wand kann man den Schlüssel nicht drehen.'],
      ['weil der Schlüssel dort kürzer sein kann', 'Die Schlüssellänge ist gleich. Es geht um den Raum rundherum.']],
    tipps: ['Der Gabelschlüssel braucht Platz für Kopf und Schwenkbereich.', 'Der gestrichelte Kreis ist der Schlüsselraum.', 'Montagegerecht: Schrauben zugänglich anordnen.'],
    loesung: ['Schrauben so anordnen, dass Werkzeug angesetzt und gedreht werden kann (Schlüsselraum). Sonst geht weder Montage noch Wartung.'],
  },
  {
    id: 'gt37', karte: 'montage', stufe: 2, familie: 'bild', src: 'nach TopDesign S. 73 (prüfgerechte Bemassung)', title: 'Prüfgerecht bemassen', m: 'pruefmass', art: 'besser',
    richtig: 'weil das Mass an echten Flächen messbar ist',
    falsch: [['weil das Mass zum gedachten Eckpunkt geht', 'Einen gedachten Schnittpunkt hinter der Fase kann man nicht antasten.'],
      ['weil das Mass oben besser lesbar ist', 'Die Lesbarkeit ist bei beiden gleich. Es geht um das Messen.']],
    tipps: ['Wo setzt man den Messschieber an?', 'Hinter einer Fase gibt es keine Kante.', 'Prüfgerecht: Masse zwischen Flächen, die man antasten kann.'],
    loesung: ['Prüfgerecht bemasst man zwischen Flächen, die man messen kann. Der Schnittpunkt hinter der Fase existiert am Teil nicht (TopDesign S. 73).'],
  },
  {
    id: 'gt38', karte: 'montage', stufe: 1, familie: 'bild', src: `nach ${FK('508')}`, title: 'Bolzen in die Bohrung', m: 'fase', art: 'besser',
    richtig: 'weil die Fasen den Bolzen einführen',
    falsch: [['weil scharfe Kanten genauer führen', 'Scharfe Kanten verkanten, bilden Grat und verletzen.'],
      ['weil die Fasen die Passung lockern', 'Die Fasen ändern die Passung nicht. Sie erleichtern nur das Einführen.']],
    tipps: ['Was passiert, wenn zwei scharfe Kanten aufeinandertreffen?', 'Eine Schräge zentriert das Teil beim Einschieben.', 'Montagegerecht: Einführfasen an Bolzen und Bohrung.'],
    loesung: ['Fasen an Bolzen und Bohrung zentrieren beim Einführen. Kein Verkanten, kein Grat, keine Verletzungsgefahr. Teile müssen entgratet sein (Fachkunde S. 508).'],
  },
  // ----- weitere Motive (16.12.) -----
  {
    id: 'gt49', karte: 'guss', stufe: 2, familie: 'bild', src: `nach ${FK('98')} (Kerne)`, title: 'Haube giessen', m: 'hinterschnitt', art: 'besser',
    richtig: 'weil die Form ohne Kern auskommt',
    falsch: [['weil der Rand unten stärker versteift ist', 'Der Rand nach innen versteift zwar, ist aber ein Hinterschnitt. Er macht die Form teuer.'],
      ['weil innen mehr Platz für Werkstoff ist', 'Mehr Werkstoff ist kein Vorteil. Es zählt, ob man das Modell ausheben kann.']],
    tipps: ['Stell dir vor, du ziehst den Sandballen unten heraus.', 'Was nach innen vorsteht, hält den Ballen fest: ein Hinterschnitt.', 'Hinterschneidungen und Hohlräume brauchen einen Kern (Fachkunde S. 98).'],
    loesung: ['Ein Hinterschnitt lässt sich nicht ausheben. Er braucht einen Kern, das kostet Zeit und Geld. Öffnet sich der Hohlraum nach unten mit Formschräge, geht es ohne Kern (Fachkunde S. 98).'],
  },
  {
    id: 'gt50', karte: 'elemente', stufe: 2, familie: 'fehler', src: `nach ${TB('279')} (Sicherungsringe, Mass n)`, title: 'Sicherungsring am Wellenende', m: 'ringRand', art: 'massnahme',
    frage: 'Die Nabe drückt mit einer Axialkraft gegen den Sicherungsring. Wie verbesserst du die Welle?',
    richtig: 'Nut weiter vom Wellenende wegsetzen',
    falsch: [['Nut tiefer in die Welle eindrehen', 'Eine tiefere Nut schwächt die Welle. Der schmale Bund bricht trotzdem aus.'],
      ['Nut breiter als im Tabellenbuch drehen', 'Dann hat der Ring axiales Spiel. Der Bund bleibt zu schmal.'],
      ['Fase am Wellenende grösser machen', 'Eine grössere Fase nimmt dem schmalen Bund noch mehr Werkstoff weg.']],
    tipps: ['Wohin geht die Kraft vom Ring weiter?', 'Der Bund neben der Nut muss die Kraft aufnehmen.', 'Tabellenbuch S. 279: Spalte n min, Abstand Nut bis Wellenende.'],
    loesung: ['Der Ring stützt sich am Bund neben der Nut ab. Ist der Bund schmaler als n min, bricht er aus. Werte für n min stehen im Tabellenbuch S. 279, z. B. Welle 30 mm: n min = 2,1 mm.'],
  },
  {
    id: 'gt51', karte: 'elemente', stufe: 2, familie: 'bild', src: `nach ${TB('280')} (Einbaumasse O-Ringe)`, title: 'O-Ring in der Nut', m: 'oringNut', art: 'besser',
    richtig: 'weil die Nut den Ring zusammenpresst',
    falsch: [['weil der Ring in der Nut frei rollen kann', 'Ein O-Ring dichtet nicht, wenn er lose liegt. Er muss gepresst sein.'],
      ['weil der Ring die Nut nicht berührt', 'Ohne Kontakt gibt es keine Dichtung. Der Ring muss oben und unten anliegen.']],
    tipps: ['Wodurch dichtet ein O-Ring?', 'Er muss auf beiden Seiten anliegen und verformt sein.', 'Vergleiche im Tabellenbuch S. 280 die Schnurdicke d₂ mit der Nuttiefe h.'],
    loesung: ['Die Nuttiefe h ist kleiner als die Schnurdicke d₂. So wird der Ring beim Einbau gepresst und dichtet. Tabellenbuch S. 280: d₂ = 3,53 mm braucht h = 2,7 mm.', 'Die Nut ist breiter als die Schnur, damit der gepresste Ring Platz hat (radial dichtend b = 5,0 mm). Der Nutgrund hat Radien, die Kanten sind gebrochen.'],
  },
  {
    id: 'gt52', karte: 'fuegen', stufe: 2, familie: 'begruenden', src: `nach ${FK('537–538')} (Kontaktkorrosion)`, title: 'Stahlschraube im Aluminium', m: 'kontakt', art: 'massnahme',
    frage: 'Das Teil steht draussen im Regen. Wie verhinderst du hier die Korrosion?',
    richtig: 'Schraube und Aluminium mit Isolierung trennen',
    falsch: [['Schraube mit grösserem Drehmoment anziehen', 'Der direkte Kontakt bleibt. Mit Wasser entsteht weiter ein Korrosionselement.'],
      ['Bohrung genauer passen, damit kein Spiel bleibt', 'Engerer Sitz gibt noch mehr Kontakt zwischen den beiden Metallen.'],
      ['Schraube aus einem noch edleren Metall wählen', 'Je edler die Schraube, desto stärker löst sich das unedlere Aluminium auf.']],
    tipps: ['Zwei verschiedene Metalle berühren sich, und Wasser kommt dazu.', 'Das unedlere Metall löst sich auf. Aluminium ist unedler als Stahl.', 'Abhilfe: gleiche Werkstoffe oder eine Zwischenschicht, die nicht leitet.'],
    loesung: ['Kontaktkorrosion braucht zwei verschiedene Metalle, die sich berühren, und Feuchtigkeit. Das unedlere Metall (Aluminium) wird zerstört (Fachkunde S. 537).', 'Abhilfe: gleiche Werkstoffe verwenden oder mit Hülse und Scheibe aus Kunststoff isolieren (Fachkunde S. 538).'],
  },
];

// ===================================================================== Grundregeln
const KAT: [string, string][] = [
  ['einfach', 'Einfach: wenige Teile, einfache Formen, leicht herzustellen, zu montieren und zu prüfen.'],
  ['eindeutig', 'Eindeutig: klare Funktion, klarer Kraftfluss, keine Überbestimmung, keine Verwechslung.'],
  ['sicher', 'Sicher: hält die Belastung aus und schützt Mensch, Maschine und Umwelt.'],
];
const AUSSAGE: { t: string; i: number }[] = [
  { t: 'Möglichst viele Normteile und Kaufteile verwenden.', i: 0 },
  { t: 'Die Zahl der Einzelteile klein halten.', i: 0 },
  { t: 'Gleiche Freistiche und Radien an einer Welle.', i: 0 },
  { t: 'Die Lage einer Platte mit genau zwei Stiften festlegen.', i: 1 },
  { t: 'Der Deckel passt nur in einer Lage auf das Gehäuse.', i: 1 },
  { t: 'Jede Kraft hat einen klaren, direkten Weg ins Gestell.', i: 1 },
  { t: 'Drehende Teile bekommen eine Schutzabdeckung.', i: 2 },
  { t: 'Die Schraubenverbindung wird gegen Losdrehen gesichert.', i: 2 },
  { t: 'Scharfe Kanten werden gebrochen, damit sich niemand schneidet.', i: 2 },
];
const ART: [string, string][] = [
  ['gussgerecht', 'Gussgerecht: Wanddicken, Rundungen, Formschräge, keine Werkstoffanhäufungen.'],
  ['umformgerecht', 'Umformgerecht: Biegeradius, Walzrichtung, Faserverlauf, Abstand zur Biegelinie.'],
  ['spanungsgerecht', 'Spanungsgerecht (dreh-, fräs-, bohrgerecht): Werkzeugauslauf, Freistich, Ansatzfläche, Fräserradius.'],
  ['schweissgerecht', 'Schweissgerecht: Naht zugänglich, nicht in Kerben, keine Nahtanhäufung.'],
  ['montagegerecht', 'Montagegerecht: Fasen, kurze Passwege, Schlüsselraum, verwechslungssicher.'],
  ['prüfgerecht', 'Prüfgerecht: Masse zwischen messbaren Flächen, Bezüge zugänglich.'],
];
const ART_REGEL: { t: string; i: number }[] = [
  { t: 'Wanddicken möglichst gleich halten.', i: 0 }, { t: 'Formschräge an Flächen in Aushebe-Richtung.', i: 0 }, { t: 'Rippen versetzt statt gekreuzt anordnen.', i: 0 },
  { t: 'Bleche quer zur Walzrichtung biegen.', i: 1 }, { t: 'Biegeradius nicht kleiner als der Mindestbiegeradius.', i: 1 }, { t: 'Bohrungen ausserhalb der Biegezone.', i: 1 },
  { t: 'Freistich am geschliffenen Absatz vorsehen.', i: 2 }, { t: 'Ebene Ansatzfläche für den Bohrer.', i: 2 }, { t: 'Taschenecken mit Radius ≥ Fräserradius.', i: 2 },
  { t: 'Naht nicht in den Querschnittssprung legen.', i: 3 }, { t: 'Rippen freischneiden, damit sich Nähte nicht kreuzen.', i: 3 }, { t: 'Naht so legen, dass die Elektrode hinkommt.', i: 3 },
  { t: 'Welle absetzen, damit das Lager nur kurz klemmt.', i: 4 }, { t: 'Einführfasen an Bolzen und Bohrung.', i: 4 }, { t: 'Platz für den Schraubenschlüssel lassen.', i: 4 },
  { t: 'Masse nicht zu gedachten Eckpunkten setzen.', i: 5 }, { t: 'Bezugsflächen gut zugänglich anordnen.', i: 5 },
];
function ausListe(o: number[], f: number[], liste: [string, string][], i: number, n = 4) {
  const andere = f.filter((j) => j !== i && j < liste.length).map((j) => liste[j]);
  return wahl('Antwort', o, liste[i][0], andere.slice(0, n - 1));
}

// ===================================================================== Rechnen
/** Gestaltwechselfestigkeit σ_GW = σ_W · b1 · b2 : β_k (Tabellenbuch S. 49). */
export const sigmaGW = (sW: number, b1: number, b2: number, bk: number) => (sW * b1 * b2) / bk;
/** Kerbwirkungszahlen β_k Biegung, Tabellenbuch S. 49 (Bereich). */
export const BK: { form: string; min: number; max: number }[] = [
  { form: 'Welle mit Rundkerbe', min: 1.2, max: 2.0 },
  { form: 'Welle mit Einstich für Sicherungsring', min: 2.2, max: 3.5 },
  { form: 'Welle mit Absatz', min: 1.1, max: 3.0 },
  { form: 'Passfedernut in Welle (Schaftfräser)', min: 1.8, max: 2.6 },
  { form: 'Welle, Achse mit Querbohrung', min: 1.7, max: 2.0 },
];
const D_GEW = [8, 10, 12, 16, 20, 24];

const EXTRA: Task[] = [
  task({
    id: 'gt39', karte: 'regeln', stufe: 1, familie: 'begruenden', src: 'Grundregeln der Gestaltung: einfach, eindeutig, sicher',
    title: 'Einfach, eindeutig oder sicher?',
    gen: () => ({ i: rng(0, AUSSAGE.length - 1, 1), o: mische(3) }),
    draw: () => B.grundregeln(),
    text: (p) => `Zu welcher Grundregel der Gestaltung passt diese Massnahme am besten?<br><b>${AUSSAGE[p.i].t}</b>`,
    asks: (p) => [ausListe(p.o, [0, 1, 2], KAT, AUSSAGE[p.i].i, 3)],
    tipps: () => ['Einfach = wenig Aufwand.', 'Eindeutig = keine Unklarheit, keine Verwechslung.', 'Sicher = hält und schützt.'],
    loesung: (p) => [KAT[AUSSAGE[p.i].i][1]],
  }),
  task({
    id: 'gt40', karte: 'regeln', stufe: 1, familie: 'begruenden', src: `nach ${NA('468')}`,
    title: 'Wichtigste Anforderung an eine Zeichnung',
    gen: () => ({ o: mische(4) }),
    draw: () => B.grundregeln(),
    text: () => 'Eine Zeichnung soll funktionsgerecht, fertigungsgerecht und prüfgerecht sein. Welche Anforderung ist die wichtigste?',
    asks: (p) => [wahl('Antwort', p.o, 'funktionsgerecht', [
      ['fertigungsgerecht', 'Wichtig für tiefe Kosten. Aber zuerst muss das Teil funktionieren.'],
      ['prüfgerecht', 'Wichtig für die Qualitätssicherung. Aber die Funktion kommt zuerst.'],
      ['normgerecht', 'Normgerecht muss jede Zeichnung sein. Die drei Anforderungen im Normen-Auszug sind Funktion, Fertigung, Prüfung.'],
    ])],
    tipps: () => ['Was nützt ein billiges Teil, das nicht funktioniert?', 'Die Funktion bestimmt die wichtigen Masse und Toleranzen.', 'Normen-Auszug S. 468: funktionsgerecht = wichtigste Anforderung.'],
    loesung: () => ['Funktionsgerecht ist die wichtigste Anforderung. Dann folgen fertigungsgerecht (kostengünstig) und prüfgerecht (Qualitätswesen), Normen-Auszug S. 468.'],
  }),
  task({
    id: 'gt41', karte: 'regeln', stufe: 2, familie: 'umgekehrt', src: 'Gestaltungsregeln, Übersicht',
    title: 'Regel einer Fertigung zuordnen',
    gen: () => ({ i: rng(0, ART_REGEL.length - 1, 1), o: mische(4), f: mische(6) }),
    draw: (p) => B.einzeln(MOTIVE[(['knoten', 'walzrichtung', 'freistich', 'nahtKreuzung', 'lagerMontage', 'pruefmass'] as MotivName[])[ART_REGEL[p.i].i]], true),
    text: (p) => `Zu welcher Gestaltungsart gehört diese Regel?<br><b>${ART_REGEL[p.i].t}</b>`,
    asks: (p) => [ausListe(p.o, p.f, ART, ART_REGEL[p.i].i)],
    tipps: () => ['Überlege, bei welchem Verfahren das Problem entsteht.', 'Giessen, Umformen, Spanen, Schweissen, Montieren, Prüfen.', 'Das Bild zeigt ein gutes Beispiel aus derselben Gruppe.'],
    loesung: (p) => [ART[ART_REGEL[p.i].i][1]],
  }),
  task({
    id: 'gt42', karte: 'spanend', stufe: 2, familie: 'bild', src: `nach ${NA('68 (2022)')}`,
    title: 'Freistich Form E oder F?',
    gen: () => ({ f: pick(['E', 'F'] as const), o: mische(4) }),
    draw: (p) => B.freistichForm(p.f),
    text: () => 'Blau sind die Flächen, die nach dem Drehen noch weiterbearbeitet werden (z. B. geschliffen). Welche Freistich-Form wählst du?',
    asks: (p) => [wahl('Form', p.o, `Form ${p.f}`, [
      [`Form ${p.f === 'E' ? 'F' : 'E'}`, p.f === 'E' ? 'Form F nimmt man, wenn auch die Planfläche weiterbearbeitet wird.' : 'Form E reicht nur, wenn allein die zylindrische Fläche weiterbearbeitet wird.'],
      ['Form A', 'Form A gibt es bei Zentrierbohrungen und Gewindeausläufen, nicht bei ISO 18388.'],
      ['Form R', 'Form R ist eine Zentrierbohrung mit gewölbter Laufkehle.'],
    ])],
    tipps: () => ['Welche Flächen sind blau?', 'Nur der Zylinder oder auch die Planfläche am Absatz?', 'Normen-Auszug 2022 S. 68: E = zylindrische Fläche, F = Plan- und zylindrische Fläche.'],
    loesung: (p) => [p.f === 'E' ? 'Nur die zylindrische Fläche wird weiterbearbeitet → Freistich ISO 18388 Form E.' : 'Plan- und zylindrische Fläche werden weiterbearbeitet → Freistich ISO 18388 Form F.', 'Bezeichnung z. B. Freistich ISO 18388-E 0,8 × 0,3 (r × t₁). Im Tabellenbuch steht noch die frühere Norm DIN 509.'],
    loesungsbild: (p) => B.freistichForm(p.f, false),
  }),
  task({
    id: 'gt43', karte: 'spanend', stufe: 3, familie: 'fehler', src: 'Gestaltungsregeln, eigenes Bauteil',
    title: 'Fehler an der Welle zählen',
    gen: () => {
      const f = ['fase', 'freistich', 'rundung', 'auslauf'] as B.Fehler[];
      let ok: Record<B.Fehler, boolean>;
      do { ok = Object.fromEntries(f.map((k) => [k, Math.random() < 0.45])) as Record<B.Fehler, boolean>; } while (f.every((k) => ok[k]));
      return { ok };
    },
    draw: (p) => B.welle(p.ok),
    text: () => 'Prüfe die Welle an vier Stellen: Wellenende links, Absatz am geschliffenen Lagersitz, Übergang vom Bund zum nächsten Absatz, Gewinde rechts. Wie viele Stellen sind ungünstig gestaltet?',
    asks: (p) => [{ k: 'Anzahl Fehler', unit: '', v: Object.values(p.ok).filter((x) => !x).length, exakt: true, d: 0 }],
    tipps: () => ['Fehlt am Ende eine Fase? Hat der geschliffene Sitz einen Freistich?', 'Ist der Übergang am Bund gerundet? Hat das Gewinde einen Auslauf?', 'Zähle jede Stelle ohne Fase, Freistich, Rundung oder Auslauf.'],
    loesung: (p) => {
      const sch = (Object.keys(p.ok) as B.Fehler[]).filter((k) => !p.ok[k]);
      return [`${rot(`${sch.length} Fehler`)}: ${sch.map((k) => `fehlt: ${B.FEHLER_NAME[k]}`).join('; ')}.`, 'Orange im Lösungsbild = Fehler, grün = gut gestaltet.'];
    },
    loesungsbild: (p) => B.welle(p.ok, true),
  }),
  task({
    id: 'gt44', karte: 'kerb', stufe: 2, familie: 'rechnen', src: `nach ${TB('50')} (Beispiel vereinfachter Spannungsnachweis)`,
    title: 'Gestaltwechselfestigkeit berechnen',
    gen: () => {
      const buch = Math.random() < 0.35;
      return buch ? { buch, b1: 0.88, b2: 0.88, bk: 1.8, nD: 1.5 }
        : { buch, b1: pick([0.85, 0.88, 0.9, 0.92]), b2: pick([0.8, 0.85, 0.88, 0.9]), bk: pick([1.6, 1.8, 2.0, 2.2, 2.4]), nD: pick([1.5, 1.8, 2.0]) };
    },
    draw: () => B.achseBiegung('d', true),
    text: (p) => `Eine umlaufende Achse aus E295 hat die Biegewechselfestigkeit ${eq(`σ_bW = 235 N/mm²`)} (Tabellenbuch S. 48). Oberflächenbeiwert b₁ = ${fmt(p.b1)}, Grössenbeiwert b₂ = ${fmt(p.b2)}, Kerbwirkungszahl β_k = ${fmt(p.bk, 1)}, Sicherheit ν_D = ${fmt(p.nD, 1)}.${p.buch ? ' (Buchbeispiel)' : ''}<br>Berechne die Gestaltwechselfestigkeit und die zulässige Spannung.`,
    asks: (p) => {
      const gw = sigmaGW(235, p.b1, p.b2, p.bk);
      return [{ k: 'a) σ_GW', unit: 'N/mm²', v: gw, d: 1 }, { k: 'b) σ_zul', unit: 'N/mm²', v: gw / p.nD, d: 1 }];
    },
    fehler: (p) => [{ ask: 0, v: 235 * p.b1 * p.b2 * p.bk, msg: 'Durch β_k teilen, nicht malnehmen: Die Kerbe senkt die Festigkeit.' }],
    tipps: () => ['Tabellenbuch S. 49: σ_GW = σ_W · b₁ · b₂ : β_k.', 'Die Kerbe (β_k > 1) senkt die ertragbare Spannung.', 'σ_zul = σ_GW : ν_D.'],
    loesung: (p) => {
      const gw = sigmaGW(235, p.b1, p.b2, p.bk);
      return [eq(`σ_GW = σ_bW · b₁ · b₂ : β_k = 235 · ${fmt(p.b1)} · ${fmt(p.b2)} : ${fmt(p.bk, 1)} = ${fmt(gw, 1)} N/mm²`), eq(`σ_zul = σ_GW : ν_D = ${fmt(gw, 1)} : ${fmt(p.nD, 1)} = ${fmt(gw / p.nD, 1)} N/mm²`), p.buch ? 'Buch S. 50: 101,1 N/mm² und 67,4 N/mm².' : 'Kleinere β_k (grösserer Radius, keine scharfe Nut) → höhere σ_GW.'];
    },
  }),
  task({
    id: 'gt45', karte: 'kerb', stufe: 3, familie: 'waswaere', src: `nach ${TB('49')}`,
    title: 'Ringnut ersetzen: wie viel fester?', knobel: true,
    gen: () => ({ bk1: pick([2.4, 2.6, 2.8, 3.0]), bk2: pick([1.4, 1.5, 1.6, 2.0]) }),
    draw: () => B.vergleich(MOTIVE.ringOrt, false, true, 'Nut verschieben'),
    text: (p) => `An der höchst belasteten Stelle sitzt eine Ringnut mit β_k = ${fmt(p.bk1, 1)}. Du gestaltest um: Dort bleibt nur ein Absatz mit grossem Radius, β_k = ${fmt(p.bk2, 1)}. Um wie viel Prozent steigt die Gestaltwechselfestigkeit σ_GW (b₁, b₂ gleich)?`,
    asks: (p) => [{ k: 'Zunahme', unit: '%', v: (p.bk1 / p.bk2 - 1) * 100, d: 0, tol: 0.02 }],
    fehler: (p) => [{ ask: 0, v: (1 - p.bk2 / p.bk1) * 100, msg: 'Falsche Basis: Bezug ist die alte Festigkeit mit der Ringnut, also β_k1 : β_k2 − 1.' }],
    tipps: () => ['σ_GW ist umgekehrt proportional zu β_k.', 'Neu : alt = β_k1 : β_k2.', 'Zunahme = (β_k1 : β_k2 − 1) · 100 %.'],
    loesung: (p) => [eq(`σ_GW,neu : σ_GW,alt = ${fmt(p.bk1, 1)} : ${fmt(p.bk2, 1)} = ${fmt(p.bk1 / p.bk2, 2)}`), `Zunahme ≈ ${rot(`${fmt((p.bk1 / p.bk2 - 1) * 100, 0)} %`)}. Kerben weg von der Stelle mit dem grössten Moment lohnt sich.`],
  }),
  task({
    id: 'gt46', karte: 'elemente', stufe: 2, familie: 'rechnen', src: `nach ${NA('248')}`,
    title: 'Mindest-Klemmlänge',
    gen: () => ({ d: pick(D_GEW), k: pick([1.5, 3, 6]), o: mische(3) }),
    draw: () => B.einzeln(MOTIVE.klemmlaenge, true),
    text: (p) => `Eine Verschraubung M${p.d} soll möglichst losdrehsicher sein (Fall IV, Normen-Auszug S. 248).<br>a) Wie lang muss die Klemmlänge L_k mindestens sein?<br>b) Eine andere Verschraubung M${p.d} hat ${l(`L_k = ${fmt(p.k * p.d)} mm`)}. Welcher Fall ist das?`,
    asks: (p) => [
      { k: 'a) L_k,min', unit: 'mm', v: 5 * p.d, d: 0, exakt: true },
      wahl('b) Fall', p.o, p.k < 2 ? 'Fall I: L_k < 2d' : p.k < 5 ? 'Fall II/III: 2d ≤ L_k < 5d' : 'Fall IV: L_k ≥ 5d',
        [['Fall I: L_k < 2d', 'Fall I gilt nur für L_k unter 2d.'], ['Fall II/III: 2d ≤ L_k < 5d', 'Fall II/III gilt für 2d bis unter 5d.'], ['Fall IV: L_k ≥ 5d', 'Fall IV verlangt L_k ≥ 5d.']]
          .filter(([t]) => t !== (p.k < 2 ? 'Fall I: L_k < 2d' : p.k < 5 ? 'Fall II/III: 2d ≤ L_k < 5d' : 'Fall IV: L_k ≥ 5d')) as [string, string][]),
    ],
    fehler: (p) => [{ ask: 0, v: 2 * p.d, msg: '2d ist die Grenze zu Fall I. Für Fall IV braucht es 5d.' }],
    tipps: () => ['d = Nenndurchmesser des Gewindes.', 'Fall IV: L_k ≥ 5d.', 'Fall I: L_k < 2d; Fall II und III: 2d ≤ L_k < 5d.'],
    loesung: (p) => [eq(`L_k,min = 5 · d = 5 · ${p.d} mm = ${5 * p.d} mm`), `${fmt(p.k * p.d)} mm = ${fmt(p.k, 1)} · d → ${p.k < 2 ? 'Fall I (kurz, wenig losdrehsicher)' : p.k < 5 ? 'Fall II oder III' : 'Fall IV (am sichersten)'}.`],
  }),
  task({
    id: 'gt47', karte: 'guss', stufe: 3, familie: 'kette', src: `nach ${TB('175')}`,
    title: 'Formschräge als Winkel', knobel: true,
    gen: () => ({ H: pick([25, 40, 60, 100, 150, 200]), sp: rng(0, 5, 1) }),
    draw: () => B.einzeln(MOTIVE.formschraege, true),
    text: (p) => `Ein Gussmodell hat an der Aushebefläche die ${l(`Höhe H = ${p.H} mm`)}. Fall: ${FS_SPALTEN[p.sp]}.<br>a) Formschräge T aus dem Tabellenbuch?<br>b) Welchem Winkel α entspricht das (tan α = T : H)?`,
    asks: (p) => {
      const T = formschraege(p.H, p.sp);
      return [{ k: 'a) T', unit: 'mm', v: T, d: 1, exakt: true }, { k: 'b) α', unit: '°', v: (Math.atan(T / p.H) * 180) / Math.PI, d: 2, tol: 0.02 }];
    },
    tipps: () => ['Tabellenbuch S. 175, Tabelle «Formschrägen»: Zeile nach H, Spalte nach Verfahren.', 'T ist die waagrechte Verschiebung über die Höhe H.', 'α = arctan(T : H).'],
    loesung: (p) => {
      const T = formschraege(p.H, p.sp);
      return [`T = ${fmt(T, 1)} mm (Tabellenbuch S. 175).`, eq(`α = arctan(${fmt(T, 1)} : ${p.H}) = ${fmt((Math.atan(T / p.H) * 180) / Math.PI, 2)}°`), 'Schon ein bis zwei Grad genügen, damit das Modell frei wird.'];
    },
  }),
  task({
    id: 'gt48', karte: 'kerb', stufe: 1, familie: 'schaetzen', src: `nach ${TB('49')}`,
    title: 'Welche Kerbe ist am gefährlichsten?',
    gen: () => ({ o: mische(4) }),
    draw: () => B.einzeln(MOTIVE.ringOrt, false),
    text: () => 'Welche Kerbform hat nach Tabellenbuch bei Biegung die höchsten Kerbwirkungszahlen β_k?',
    asks: (p) => [wahl('Kerbform', p.o, 'Einstich für Sicherungsring', [
      ['Absatz mit Radius', 'Welle mit Absatz: β_k = 1,1 … 3,0, je nach Radius.'],
      ['Rundkerbe', 'Welle mit Rundkerbe: β_k = 1,2 … 2,0.'],
      ['Querbohrung', 'Welle mit Querbohrung: β_k = 1,7 … 2,0.'],
    ])],
    tipps: () => ['Je schärfer und tiefer die Kerbe, desto grösser β_k.', 'Der Einstich für einen Sicherungsring ist schmal und hat scharfe Ecken.', 'Tabellenbuch S. 49: 2,2 … 3,5.'],
    loesung: () => ['Einstich für Sicherungsring: β_k = 2,2 … 3,5 bei Biegung (Tabellenbuch S. 49). Darum gehört die Ringnut nicht an die höchst belastete Stelle.'],
  }),
];

export const AUFGABEN: Task[] = [...DEFS.map(motivTask), ...EXTRA];
