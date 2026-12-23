// Bild-Erklärung: Probeklausur Dämpfungselemente (dk1–dk10).
import type { SchrittMap } from '../../../core/erklaerung';
import type { ChoiceAsk } from '../../../core/types';
import { E, hebe, type Bild } from '../../../core/schritte';
import * as B from './bilder';
import type { Anord, App, Art, Kenn } from './bilder';
import { bohrungen, energie, feld, funktion, last, ring } from './erklaerung-bilder';
import { APP, ART, EIN, KENN, halb, kenn, richtig } from './erklaerung-grund';
import { benenne, vSchritte } from './erklaerung-stoss';
import { KLAUSUR } from './klausur';

const fragen = (id: string, p: never) => KLAUSUR.find((t) => t.id === id)!.asks(p) as ChoiceAsk[];
const BSP = { S: 'Unter dem laufenden Motor zittert es auch dauernd.', D: 'Auch dort geht ein Drehmoment durch den Gummi.', A: 'Auch dort trifft etwas nur am Ende eines Wegs auf.' };
const ANDERS = { S: 'A', D: 'S', A: 'S' } as const;

export const KLAUSUR_S: SchrittMap = {
  dk1: (p) => {
    const b: Bild = () => B.arten(p.a as Art);
    return E([
      ['Das Bild zeigt eines von drei Dämpfungselementen. Überlege daran: Was bewegt sich, und was soll das Element dagegen tun?', b],
      ['a) Eine Maschine zittert und stösst. Das soll nicht in den Boden gehen: <b>Sie dämpfen Schwingungen und Stösse bei Maschinen- und Motorenbefestigungen.</b>', funktion('S')],
      ['a) Energie speichern und ganz zurückgeben ist die Aufgabe einer Feder. Das ist die nächste Verwandte und darum die Falle.', energie(0)],
      ['b) Der Dämpfer macht aus der Bewegung Wärme. Die Energie kommt nicht zurück: <b>Sie dämpfen Schwingungen schneller als Federn.</b>', energie(1)],
      [`c) Die Namen kommen vom Stoff: Gummi, Luft, Öl. Also <b>gummielastisch, pneumatisch, hydraulisch</b>. Im Bild ist es ${ART[p.a as Art].name}. Mechanisch gehört zu den Getrieben.`, ART[p.a as Art].stelle(b)],
      ['d) Geh die drei Bilder durch: dauernd schwingen, verbinden, anschlagen. Also <b>Schwingungen dämpfen, elastische Bindeglieder, federnde Anschläge</b>. Starre Bindeglieder dämpfen nicht.', funktion()],
    ]);
  },

  dk2: (p) => {
    const b: Bild = () => (p.oben ? B.schwingungen(p.st, p.gu) : B.schwingungen(p.gu, p.st)), yS = p.oben ? 105 : 300;
    return E([
      ['Vergleiche den ersten und den letzten Ausschlag in jedem Diagramm. Wo ist am Schluss noch viel übrig?', b],
      [`Diagramm ${p.oben ? 'B' : 'A'} wird schnell flach. Hier verschwindet die Energie rasch. Das passt zum Gummi.`, ring(b, 480, 405 - yS, 110, 60)],
      [`a) Diagramm ${p.oben ? 'A' : 'B'} schwingt rechts noch deutlich weiter. Zur Stahlfeder gehört <b>Diagramm ${p.oben ? 'A' : 'B'}</b>.`, ring(b, 480, yS, 110, 70)],
      ['b) Der Grund liegt im Werkstoff: <b>Gummi hat eine grosse innere Reibung, Stahl eine kleine.</b> Reibung macht aus Bewegung Wärme.', energie(1, ['Stahlfeder', 'Gummi'])],
      ['b) Speichern ist gerade nicht die Stärke von Gummi. Das macht die Stahlfeder. Und die Kennlinie zeigt nur Kraft und Weg, keine Reibung.', energie(0, ['Stahlfeder', 'Gummi'])],
    ]);
  },

  dk3: (p) => {
    const b: Bild = () => B.einbau(p.x[0], p.x[1]), q = fragen('dk3', p as never), s = EIN[p.s as Anord], g = EIN[p.g as Anord];
    return E([
      ['Alle drei Fragen hängen zusammen: Gummi reibt innen, er braucht Platz, und er verträgt keinen Zug.', last(undefined)],
      [`a) Viel innere Reibung gibt gute Dämpfung. Schall kommt schlecht durch. Und er wird beim Drücken immer härter: <b>${richtig(q[0])}</b>.`, energie(1, ['Stahlfeder', 'Gummi'])],
      ['a) Linear wäre eine Stahlfeder. Beim Gummi braucht jeder weitere Millimeter mehr Kraft. Das heisst progressiv.', last('druck')],
      [`b) Bei Druck und Schub bleiben Risse zu. Platz braucht er, weil sein Volumen gleich bleibt: <b>${richtig(q[1])}</b>.`, last('schub')],
      [`c) Anordnung ${p.n}: ${s.sieh} ${s.urteil}`, halb(b, p.n - 1)],
      [`c) Falsch ist also <b>${richtig(q[2])}</b>.`, p.s === 'schraube' ? ring(b, p.n === 1 ? 165 : 480, 172, 30, 88) : last(s.last)],
      [`Kontrolle an Anordnung ${3 - p.n}: ${g.sieh} ${g.urteil} Sie ist richtig.`, halb(b, 2 - p.n)],
    ]);
  },

  dk4: () => {
    const b: Bild = () => B.luftfeder();
    return E([
      ['Denke an eine Velopumpe mit zugehaltener Öffnung. Du kannst drücken. Es wird immer strenger, und der Griff kommt zurück.', b],
      ['a) Das Gas im Balg gibt nach, weil man es zusammendrücken kann. Gas dämpft, weil <b>es kompressibel ist und ein dämpfendes Polster bildet</b>.', ring(b, 300, 185, 84, 60)],
      ['a) Durch Bohrungen strömen würde Öl. Das wäre hydraulisch. Hier ist der Raum rundum dicht.', () => B.arten('oel')],
      ['b) Die Kurve steigt immer steiler, nie fällt sie. Kein Gas geht verloren. Die Energie steckt im Gas und kommt zurück.', ring(() => B.kennlinien(['ind', 'pneu', 'hyd'], true), 537, 88, 20, 48)],
      ['b) Zusammen: <b>stetig steigend, Energie gespeichert, Rückfederung</b>. Ganz zu Wärme wird die Energie nur bei Reibung oder Drosselung.', energie(0, ['Gaspolster', 'Öl und Drossel'])],
      ['c) Steigen Leute ein, muss mehr Luft hinein. Jemand muss sie verdichten: <b>Es braucht eine Druckerzeugungsanlage.</b>', hebe(b, 'Ventil')],
      ['c) Die Höhe anpassen kann die Luftfeder gerade gut. Das ist ihr Vorteil und kein Nachteil.', hebe(b, 'p', 'F')],
    ]);
  },

  dk5: () => {
    const b: Bild = () => B.hydropneu();
    return E([
      ['Zuerst die Räume: Gelb ist Öl, hellblau ist Gas. Teil 2 hat Bohrungen, Teil 3 hat keine.', b],
      ['a) Fährt die Stange ein, muss das Öl durch die engen Löcher im Kolben. Das bremst.', ring(b, 303, 150, 28, 62)],
      ['a) Am Anfang ist der Kolben am schnellsten. Dann ist auch der Widerstand am grössten: <b>Öl strömt durch Bohrungen, starke Abbremsung am Anfang</b>.', ring(() => B.kennlinien(['ind', 'pneu', 'hyd'], true), 116, 92, 22, 34)],
      ['a) Am Ende stark bremst das Gas. Verdichten lässt sich nur Gas, Öl fast nicht.', ring(() => B.kennlinien(['ind', 'pneu', 'hyd'], true), 537, 88, 20, 48)],
      ['b) Teil 3 schwimmt frei. Braucht die Stange Platz, rückt er nach rechts: <b>trennt Öl- und Gasraum, gleicht Druck- und Volumenunterschiede aus</b>.', ring(b, 441, 150, 24, 62)],
      ['b) Drosseln kann er nicht. Er hat keine Bohrungen.', ring(ring(b, 441, 150, 24, 62), 303, 150, 28, 62)],
      ['c) Das Gas muss gegen den Öldruck halten. Darum steht es unter <b>20 bis 30 bar</b>. Zum Vergleich: Ein Autoreifen hat 2 bis 3 bar.', ring(b, 491, 150, 44, 60)],
    ]);
  },

  dk6: (p) => {
    const fo = p.f as Kenn[], n = { pneu: 'Pneumatische Dämpfung', hyd: 'Hydraulische Dämpfung', ind: 'Industrie-Stossdämpfer' };
    return E([
      ['Frage bei jeder Kurve: Wo auf dem Weg ist die Kraft am grössten? Dann passt nur noch ein Dämpfer.', kenn(fo)],
      ...(['pneu', 'hyd', 'ind'] as Kenn[]).map((k, i): [string, Bild] => [`${'abc'[i]}) ${n[k]}: ${KENN[k].satz} Das ist <b>Kurve ${'ABC'[fo.indexOf(k)]}</b>.`, kenn(fo, k)]),
      ['Zum Industrie-Stossdämpfer: Weniger offene Bohrungen und kleinere Geschwindigkeit heben sich auf. Darum bleibt die Kraft gleich.', bohrungen(3)],
      ['Kontrolle: Die Flächen unter den drei Kurven sind gleich gross. Wer nie eine Spitze hat, braucht über den ganzen Weg etwas Kraft.', () => B.kennlinien(['ind', 'pneu', 'hyd'], true)],
    ]);
  },

  dk7: (p) => {
    const b: Bild = () => B.industrie('nummern'), g: Bild = () => B.industrie('fluss');
    return E([
      ['Folge der Bewegung von links nach rechts: treffen, schieben, Öl verdrängen, Öl drosseln. So findest du die Teile.', b],
      ...benenne('a', p.t[0], 'ind').slice(0, 1), ...benenne('b', p.t[1], 'ind').slice(0, 1),
      ['c) Der Kolben fährt nach rechts und deckt Bohrungen ab. Das Öl vor ihm hat immer weniger Auswege.', bohrungen(3)],
      ['c) Gleichzeitig wird er langsamer und schiebt weniger Öl. Beides hebt sich auf: <b>Wirksame Drosselbohrungen nehmen ab, der Staudruck bleibt fast gleich.</b>', ring(g, 470, 274, 90, 26)],
      ['d) Die Feder ist beim Einfahren zusammengedrückt. Ist die Masse weg, schiebt sie: <b>Sie stellt den Kolben nach der Entlastung zurück.</b>', ring(g, 166, 149, 40, 26)],
      ['d) Den Stoss nimmt sie nicht auf. Sonst käme die Energie zurück und die Masse würde zurückprallen.', energie(0, ['Feder', 'Öl und Drossel'])],
    ]);
  },

  dk8: (p) => {
    const a = APP[p.a as App], b: Bild = () => B.anwendung(p.a), q = fragen('dk8', p as never), n = ANDERS[a.fk];
    return E([
      ['Suche den Gummi: dunkel mit Kreuzschraffur. Frage dann, wann er belastet wird: dauernd, beim Drehen oder nur am Wegende?', b],
      [a.sieh, a.stelle(b)],
      [`a) ${a.warum} Hauptfunktion: <b>${richtig(q[0])}</b>.`, funktion(a.fk)],
      [`a) Leiser wird es auch. G ist aber nur ein Nebeneffekt. ${{ S: 'Ein Anschlag wäre nur am Wegende in Kontakt.', D: 'Reine Schwingungsdämpfung gäbe kein Drehmoment weiter.', A: 'Dauernd schwingen tut hier nichts.' }[a.fk]}`, funktion(n)],
      [`b) Ein voller Gummikörper wird verformt. Öl und Gas gibt es im Bild nicht: <b>${richtig(q[1])}</b>.`, a.stelle(b)],
      [`c) Suche ein Beispiel mit der gleichen Belastung: <b>${richtig(q[2])}</b>. ${BSP[a.fk]}`, funktion(a.fk)],
    ]);
  },

  dk9: (p) => {
    const w: Bild = () => B.zweirohr(p.ein ? 'ein' : 'aus', false), q = fragen('dk9', p as never);
    return E([
      ['Gehe von der Mitte nach aussen: Stange, Arbeitsraum, inneres Rohr, Ausgleichsraum, äusseres Rohr, Schutzrohr.', () => B.zweirohr()],
      ...benenne('a', p.t, 'zw'),
      [p.ein ? 'b) Einfedern: Der Kolben geht nach unten. Der Raum darunter wird kleiner. Das Öl muss durch den Kolben nach oben.' : 'b) Ausfedern: Der Kolben geht nach oben. Der Raum darüber wird kleiner. Das Öl muss durch den Kolben nach unten.', ring(w, 320, 342, 52, 60)],
      [`b) ${p.ein ? 'Die Stange braucht jetzt auch Platz.' : 'Die Stange macht jetzt Platz frei.'} Der Unterschied geht über das Bodenventil: <b>${richtig(q[1])}</b>.`, ring(w, 320, 490, 84, 30)],
      ['c) Ohne diesen Raum wüsste das verdrängte Öl nicht wohin. Er <b>nimmt das Öl auf, das die Kolbenstange verdrängt</b>. Die Luft oben gibt nach.', feld(w, 236, 164, 44, 354)],
      ['c) Hoher Gasdruck wäre der hydropneumatische Stossdämpfer. Dort trennt ein Kolben das Gas vom Öl. Hier liegt die Luft direkt auf dem Öl.', () => B.hydropneu()],
    ]);
  },

  dk10: (p) => E([
    ['Lies zwei Punkte aus dem Text: Am Anfang ist v am grössten. Am Hubende steht der Kolben. Dazwischen deckt er Bohrungen ab.', () => B.bohrungszylinder()],
    ...vSchritte(p.f),
    ['b) Bohrung um Bohrung fällt weg. Das Öl kommt langsamer hinaus: <b>Die offene Bohrungsfläche wird immer kleiner.</b>', bohrungen(3)],
    ['b) Bliebe die Fläche gleich, wäre der Druck am Anfang riesig und am Schluss klein. Das gäbe einen harten Schlag beim Eintreten.', bohrungen(3, 1)],
  ]),
};
