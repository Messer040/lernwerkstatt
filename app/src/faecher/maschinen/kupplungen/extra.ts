// Formeln ohne Zahlen, Einträge für «Nachschlagen», deren Bilder und Karteikarten zum Kapitel Kupplungen. Eigene Worte.
import type { Begriff, ErklTexte, Wissen } from '../../../core/types';
import * as B from './bilder';
import { ACHT, TEILE, code } from './l471';

/** Schlüssel = Aufgaben-ID, Wert = Formeln ohne Zahlen. */
export const FORMELN: Record<string, string[]> = {
  ku14: ['z = 2 · Anzahl Innenlamellen', 'M = µ · F_N · r_m · z'],
  ku17: ['F = τ_aB · S', 'S = π · d² : 4', 'M = F · r'],
  ku19: ['F_z = m · r · ω²', 'ω = √(F : (m · r))', 'n = ω : (2 · π)'],
  ku22: ['n₂ = n₁ · (1 − s)', 'P_V = P₁ · s'],
  ku23: ['M = P : (2 · π · n)', 'M_K = K · M'],
  ku24: ['F_N = S · M : (µ · r_m · z)'],
};

const w = (id: string, art: Wissen['art'], titel: string, text: string, extra: Partial<Wissen> = {}): Wissen => ({
  id: `mw-ku-${id}`, thema: 'Kupplungen', art, titel, text, quelle: 'Machine World Kap. 4.7, Seiten von Elias, 10.12.2026', datum: '2026-12-10', kapitel: 'kupplungen', ...extra,
});

export const WISSEN: Wissen[] = [
  w('einteilung', 'bild', 'Einteilung der Kupplungen', 'Nicht schaltbare Kupplungen sind immer verbunden: starr, drehstarr oder elastisch. Schaltbare Kupplungen trennen: von aussen betätigt, durch das Drehmoment, durch die Drehzahl oder durch die Drehrichtung.', { bild: 'ku-baum' }),
  w('aufgabe', 'begriff', 'Aufgabe einer Kupplung', 'Sie überträgt das Drehmoment von einer Welle auf die andere. Dazu kann sie Lagefehler ausgleichen, Stösse dämpfen, schalten und bei Überlast trennen. Ohne Schlupf bleiben Drehzahl und Moment gleich. Ändern ist die Aufgabe des Getriebes.'),
  w('drehstarr', 'begriff', 'Drehstarr', 'In Drehrichtung fest, sonst beweglich: längs (axial), quer (radial) oder im Winkel. Beispiele: Bogenzahnkupplung, Topfgelenkkupplung, Kreuzscheibenkupplung (Oldham), Kreuzgelenk. Die Metallbalgkupplung zählt im Unterricht zu den elastischen (Aufgabe 4.7.1).', { bild: 'ku-bogenzahn' }),
  w('elastisch', 'merksatz', 'Elastische Kupplung', 'Gummi oder Federn dämpfen Stösse und gleichen kleine Lagefehler aus. Trotzdem genau ausrichten: Sonst wird der Gummi dauernd gewalkt, wird warm und verschleisst.', { bild: 'ku-wulst' }),
  w('form-kraft', 'merksatz', 'Formschluss oder Kraftschluss', '<b>Formschluss</b> (Klauen, Zähne, Bolzen): kein Schlupf, schalten nur im Stillstand oder bei gleicher Drehzahl. <b>Kraftschluss</b> (Reibflächen): im Betrieb schaltbar, rutscht bei Überlast.', { bild: 'ku-klauen' }),
  w('einscheiben', 'bild', 'Einscheibenkupplung: Teile', B.EINSCHEIBEN_TEILE.map((t, i) => `${i + 1} ${t}`).join(', ') + '. Ohne Pedal presst die Membranfeder die Scheibe zwischen Schwungrad und Druckplatte. Mit Pedal kippt sie und gibt die Scheibe frei.', { bild: 'ku-einscheiben' }),
  w('lamellen', 'bild', 'Lamellenkupplung', 'Aussenlamellen greifen ins Gehäuse (treibend), Innenlamellen in die Nabe (getrieben). Zusammengepresst überträgt die Reibung das Moment. Viele Reibflächen geben viel Moment auf kleinem Durchmesser. Einsatz: Motorrad, Automatikgetriebe, Werkzeugmaschine.', { bild: 'ku-lamellen', formel: 'M = µ · F_N · r_m · z' }),
  w('schalten', 'merksatz', 'Lamellenkupplung schalten', '<b>Mechanisch</b> (Schiebemuffe, Winkelhebel): feinfühlig, aber ungenau, keine Fernbedienung. <b>Hydraulisch</b> (Drucköl, Ringkolben): klein, robust, grosse Momente, wenig Wartung. <b>Elektrisch</b> (Magnetspule, Ankerscheibe): sehr genau, gut fernbedienbar.', { bild: 'ku-hydraulisch' }),
  w('sicherheit', 'begriff', 'Sicherheitskupplung', 'Sie trennt, wenn das Drehmoment zu gross wird. <b>Rutschkupplung:</b> Die Federvorspannung bestimmt das Grenzmoment, danach läuft sie weiter. <b>Brechbolzenkupplung:</b> Der Bolzen schert an der Kerbe ab und muss ersetzt werden.', { bild: 'ku-rutsch' }),
  w('flieh', 'begriff', 'Fliehkraftkupplung', 'Fliehgewichte mit Reibbelägen sitzen auf der Motorwelle. Im Leerlauf halten Zugfedern sie innen. Steigt die Drehzahl, presst die Fliehkraft sie an die Glocke. Einsatz: Mofa, Motorsäge.', { bild: 'ku-flieh', formel: 'F_z = m · r · ω²' }),
  w('freilauf', 'begriff', 'Freilaufkupplung (Überholkupplung)', 'Sie überträgt nur in einer Richtung. Dreht das getriebene Teil schneller als das treibende, trennt sie. Beispiel: Velo-Hinterrad beim Rollen.', { bild: 'ku-freilauf' }),
  w('stroemung', 'begriff', 'Strömungskupplung', 'Das Pumpenrad (treibend) schleudert Öl nach aussen. Das Öl treibt das Turbinenrad an. Die Räder berühren sich nicht: weiches Anfahren, kein Verschleiss, aber immer etwas Schlupf. Mit Leitrad wird sie zum Drehmomentwandler. Im Bild: 1 Pumpenrad, 2 Turbinenrad, 3 Gehäuse mit Öl, 4 Leitrad.', { bild: 'ku-stroemung', formel: 's = (n_1 − n_2) : n_1' }),
  { ...w('471', 'lehrer', 'Aufgabe 4.7.1: Lösungen aus dem Unterricht', '<b>S</b> starr, <b>D</b> drehstarr, <b>E</b> elastisch · <b>F</b> formschlüssig, <b>K</b> kraftschlüssig · <b>V</b> vibrationsdämpfend, <b>T</b> für höhere Temperaturen.<br>' + ACHT.map((z) => `${z.name}: <b>${code(z)}</b>`).join('<br>') + '<br>Merke: Gummi nur V. Metallfeder und Metallbalg: V und T. Nur die Kegelhülse klemmt: K.'), quelle: 'Machine World Aufgabe 4.7.1, Lösungen von Elias aus dem Unterricht, 16.12.2026', datum: '2026-12-16' },
  { ...w('fachwoerter', 'begriff', 'Fachwörter der nicht schaltbaren Kupplungen', TEILE.map((g) => `<b>${g.k}:</b> ${g.teile.map((t) => `${t[0]} (${t[1]})`).join(', ')}`).join('<br>')), quelle: 'Machine World Aufgabe 4.7.1, Beschriftungen der Bilder, 16.12.2026', datum: '2026-12-16' },
  { ...w('473', 'lehrer', 'Aufgabe 4.7.3: Elemente der Einscheibenkupplung (Unterricht)', B.EINSCHEIBEN_TEILE.map((t, i) => `${i + 1} ${t}`).join(', ') + '.<br>Lamellenkupplung (Mehrscheibenkupplung): Mehr Lamellen und mehr Anpresskraft geben mehr Drehmoment. Aussen- und Innenlamellen liegen abwechselnd. Das Kupplungsgehäuse nimmt die Aussenlamellen mit, die getriebene Welle die Innenlamellen. Gekuppelt liegen alle Lamellen aneinander, entkuppelt ist zwischen ihnen Luft.', { bild: 'ku-einscheiben' }), quelle: 'Machine World Aufgabe 4.7.3 und S. 167, Unterricht 16.12.2026', datum: '2026-12-16' },
  { ...w('schalt-form-kraft', 'lehrer', 'Schaltkupplungen: formschlüssig und kraftschlüssig', '<b>Formschlüssig</b> (Klauen, Zähne, Bolzen): nur im Stillstand oder bei Synchronlauf (Gleichlauf) schalten. Eine Hälfte ist auf der Welle axial verschiebbar, die andere fest. Anwendungen: Verpackungsanlagen, Förderanlagen, Handbohrmaschinen.<br><b>Kraftschlüssig</b>: Reibung überträgt, die Reibflächen werden aufeinandergepresst. Auch im Betrieb schaltbar: mechanisch, elektrisch oder hydraulisch. Bauarten: Kegel-, Backen-, Scheibenkupplung.', { bild: 'ku-backen' }), quelle: 'Machine World S. 166, Unterricht 16.12.2026', datum: '2026-12-16' },
  { ...w('topfgelenk', 'bild', 'Topfgelenkkupplung', 'Kugeln im Kugelkäfig laufen zwischen Kugelstern (innen, auf der Welle) und Kugelschale (aussen). Drehstarr, formschlüssig, im Winkel beweglich. Kürzel D, F, T.', { bild: 'ku-topfgelenk' }), datum: '2026-12-16' },
  { ...w('metallfeder', 'bild', 'Metallfederkupplung', 'Schraubenfedern liegen am Umfang zwischen den Anschlägen von Nabe und Aussenring. Sie federn in Drehrichtung. Kürzel E, F, V, T.', { bild: 'ku-metallfeder' }), datum: '2026-12-16' },
];

/** Bildname (Feld `bild` im Wissen) → Funktion. */
export const BILDER: Record<string, () => SVGSVGElement> = {
  'ku-baum': () => B.baum(),
  'ku-bogenzahn': () => B.kupplungsbild('bogenzahn'),
  'ku-wulst': () => B.kupplungsbild('wulst'),
  'ku-backen': () => B.reibschema('backen'),
  'ku-topfgelenk': () => B.kupplungsbild('topfgelenk'),
  'ku-metallfeder': () => B.kupplungsbild('metallfeder'),
  'ku-klauen': () => B.klauen(true),
  'ku-einscheiben': () => B.einscheiben({ nummern: true }),
  'ku-lamellen': () => B.lamellen({ text: true }),
  'ku-hydraulisch': () => B.lamellen({ schalt: 'hydraulisch' }),
  'ku-rutsch': () => B.rutsch(true),
  'ku-flieh': () => B.flieh(true, true),
  'ku-freilauf': () => B.freilauf(true, true),
  'ku-stroemung': () => B.stroemung({ nummern: true, leitrad: true }),
};

export const ERKLAERUNG: ErklTexte = {
  lesen: ['Blau: treibende Hälfte. Grün: getriebene Hälfte. Gelb: Teil dazwischen.', 'Braun: Reibbelag. Dunkelgrau: Gummi.', 'Schraffiert: geschnittenes Teil. Strichpunktlinie: Achse der Wellen.'],
  alltag: 'Zwei Personen geben sich die Hand. Fest verhakte Finger sind Formschluss. Nur zusammendrücken ist Kraftschluss: Zieht einer zu stark, rutscht die Hand weg.',
  falle: 'Drehstarr und starr verwechseln. Drehstarr heisst nur: in Drehrichtung fest. Längs, quer oder im Winkel darf sich die Kupplung bewegen.',
  test: 'Frag zuerst: Kann sie trennen? Nein: starr, drehstarr oder elastisch. Ja: Was löst das Schalten aus?',
};

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });
export const BEGRIFFE: Begriff[] = [
  q('Welches Maschinenelement überträgt ein Drehmoment von einer Welle auf die nächste, ohne es zu ändern?', 'Kupplung', 'Sie verbindet zwei Wellenenden. Das Moment bleibt gleich, ohne Schlupf auch die Drehzahl.', { falle: 'Ein Getriebe ändert M und n, sie nicht.' }),
  q('Welche nicht schaltbare Kupplung gleicht keine Lagefehler aus und verlangt genau fluchtende Wellen?', 'Starre Kupplung', 'Beide Hälften sind fest verbunden. Man unterteilt oder verlängert damit Wellen.', { bsp: 'Scheibenkupplung, Schalenkupplung.', falle: 'Nicht mit drehstarr verwechseln.', bild: () => B.kupplungsbild('flansch') }),
  q('Wie heisst eine Verbindung, die in Drehrichtung fest ist, aber kleine Lagefehler der Wellen zulässt?', 'drehstarr', 'Sie ist längs-, quer- oder winkelbeweglich.', { bsp: 'Bogenzahnkupplung, Kreuzgelenk, Oldham-Kupplung.', bild: () => B.kupplungsbild('bogenzahn') }),
  q('Welche Kupplung hat eine Zwischenscheibe mit zwei gekreuzten Leisten?', 'Kreuzscheibenkupplung (Oldham)', 'Sie gleicht parallel versetzte Wellen aus.', { bild: () => B.kupplungsbild('oldham') }),
  q('Welche Kupplungsart dämpft Stösse mit Gummi oder Federn?', 'elastische Kupplung', 'Sie gibt in Drehrichtung etwas nach und gleicht kleine Lagefehler aus.', { bsp: 'Elektromotor mit Kolbenpumpe.', bild: () => B.kupplungsbild('wulst') }),
  q('Welche Schaltkupplung greift formschlüssig ineinander und darf nur im Stillstand oder bei Gleichlauf geschaltet werden?', 'Klauenkupplung', 'Eine Hälfte ist axial verschiebbar. Kein Schlupf.', { bild: () => B.klauen(false) }),
  q('Welche Kupplung hat viele dünne Scheiben, abwechselnd aussen und innen mitgenommen?', 'Lamellenkupplung', 'Viele Reibflächen übertragen viel Moment bei kleinem Durchmesser.', { merk: 'M = µ · F_N · r_m · z.', bild: () => B.lamellen({ text: true }) }),
  q('Welches Teil der Einscheibenkupplung erzeugt die Anpresskraft?', 'Membranfeder', 'Sie drückt die Druckplatte gegen Scheibe und Schwungrad. Das Pedal kippt sie.', { bsp: 'Im Bild Teil 6.', bild: () => B.einscheiben({ nummern: true }) }),
  q('Welche Sicherheitskupplung läuft nach einer Überlast ohne Reparatur weiter?', 'Rutschkupplung', 'Reibbeläge rutschen durch, wenn das Moment zu gross ist. Die Federvorspannung ist einstellbar.', { bild: () => B.rutsch(true) }),
  q('Welche Sicherheitskupplung hat eine Sollbruchstelle?', 'Brechbolzenkupplung', 'Der Bolzen schert an der Kerbe ab. Danach setzt man einen gleichen neuen ein.', { falle: 'Nie einen stärkeren Bolzen einsetzen.', bild: () => B.gebrochen() }),
  q('Welche Kupplung schaltet von selbst ein, sobald der Motor schnell genug dreht?', 'Fliehkraftkupplung', 'Fliehgewichte pressen Beläge an die Glocke. Zugfedern holen sie im Leerlauf zurück.', { bsp: 'Mofa, Motorsäge.', bild: () => B.flieh(true, true) }),
  q('Welche Kupplung erlaubt am Velo das Rollen mit stillstehenden Pedalen?', 'Freilauf', 'Sie trennt, wenn das getriebene Teil das treibende überholt.', { bild: () => B.freilauf(false, true) }),
  q('Wie heisst das treibende Schaufelrad einer Strömungskupplung?', 'Pumpenrad', 'Es schleudert das Öl nach aussen. Das getriebene Rad heisst Turbinenrad.', { bsp: 'Im Bild 1 Pumpenrad, 2 Turbinenrad, 3 Gehäuse mit Öl.', bild: () => B.stroemung({ nummern: true }) }),
  q('Wie heisst der Drehzahlunterschied zwischen treibender und getriebener Seite, bezogen auf die treibende?', 'Schlupf', 's = (n_1 − n_2) : n_1, oft in Prozent.', { merk: 'Was als Schlupf verloren geht, wird Wärme.' }),
  q('Welches Teil richtet die zwei Scheiben einer Scheibenkupplung genau aufeinander aus?', 'Zentrierring', 'Er sitzt zwischen den Scheiben. Die Schrauben pressen sie zusammen.', { bsp: 'Scheibenkupplung = S, F, T.' }),
  q('Welche ballig geformten Zähne erlauben bei der Bogenzahnkupplung eine kleine Schräglage?', 'Bogenzähne', 'Sie sitzen an der Kupplungsnabe und greifen ins Gehäuse.', { bsp: 'Bogenzahnkupplung = D, F, T.', bild: () => B.kupplungsbild('bogenzahn') }),
  q('Wie heissen beim Topfgelenk der innere Teil auf der Welle und der äussere Topf?', 'Kugelstern und Kugelschale', 'Dazwischen laufen die Kugeln auf geraden Kugellaufflächen. Der Kugelkäfig hält sie in einer Ebene.', { bsp: 'Topfgelenkkupplung = D, F, T.', bild: () => B.kupplungsbild('topfgelenk') }),
  q('Welches Teil hält beim Topfgelenk die Kugeln in einer Ebene?', 'Kugelkäfig', 'Ein Ring mit Fenstern, in jedem Fenster sitzt eine Kugel.'),
  q('Welche geschlitzte Hülse klemmt bei einer Schalenkupplung beide Wellenenden?', 'Kegelhülse', 'Schrauben ziehen die Ringe über die Klemmflächen auf die Hülse. Reibung überträgt das Moment.', { bsp: 'Schalenkupplung mit Kegelhülse = S, K, T.', falle: 'Die einzige der acht Kupplungen aus 4.7.1 mit K.' }),
  q('Welches Teil verbindet beim Kreuzgelenk die zwei Gelenkgabeln?', 'Zapfenkreuz', 'Ein Kreuz mit vier Zapfen. Zwei Zapfen sitzen in jeder Gabel.', { bsp: 'Kreuzgelenk an Gelenkwelle = D, F, T.', bild: () => B.kupplungsbild('kreuzgelenk') }),
  q('Welches Teil macht eine Gelenkwelle länger oder kürzer?', 'Schiebestück', 'Es gleicht Längenänderungen aus, wenn sich der Abtrieb bewegt.'),
  q('Welches Teil der Einscheibenkupplung drückt die Kupplungsscheibe gegen das Schwungrad?', 'Kupplungsdruckplatte', 'Die Membranfeder presst sie an. Die Ausrückgabel nimmt beim Treten des Pedals die Kraft weg.', { bild: () => B.einscheiben({ nummern: true }) }),
  q('Wie heisst die Welle, die bei der Autokupplung zum Getriebe führt?', 'Getriebeantriebswelle', 'Sie trägt die Kupplungsscheibe auf einer Verzahnung. Die Motorseite ist die Kurbelwelle.'),
  q('Welche Lamellen der Lamellenkupplung nimmt das Kupplungsgehäuse mit?', 'Aussenlamellen', 'Die Innenlamellen nimmt die getriebene Welle mit. Beide liegen abwechselnd.', { bild: () => B.lamellen({ text: true }) }),
  q('Wie heissen die harten Ringe, in denen der Brechbolzen sitzt?', 'gehärtete Buchsen', 'An ihren Kanten schert der Bolzen bei Überlast sauber ab.', { bild: () => B.kupplungsbild('brechbolzen') }),
  q('Wo setzt man Lamellenkupplungen ein (Unterricht)?', 'Fahrzeugkupplung, Werkzeugmaschinen, Landmaschinen', 'Viele Lamellen übertragen viel Moment bei kleinem Durchmesser.', { bild: () => B.lamellen({ text: true }) }),
  q('Welche drei Bauarten kraftschlüssiger Schaltkupplungen gibt es?', 'Kegel-, Backen- und Scheibenkupplung', 'Alle übertragen durch Reibung und lassen sich im Betrieb schalten.', { bild: () => B.reibschema('kegel') }),
  q('Wo setzt man formschlüssige Schaltkupplungen ein (Unterricht)?', 'Verpackungsanlagen, Förderanlagen, Handbohrmaschinen', 'Sie werden im Stillstand oder bei Gleichlauf geschaltet. Eine Hälfte ist axial verschiebbar.', { bild: () => B.klauen(false) }),
  q('Welche zwei nicht schaltbaren Kupplungen aus 4.7.1 sind vibrationsdämpfend und für höhere Temperaturen geeignet?', 'Metallfeder- und Metallbalgkupplung', 'Sie federn (V) und sind ganz aus Metall (T). Beide: E, F, V, T.', { falle: 'Die Gummihülsenkupplung dämpft auch, verträgt aber keine Hitze: E, F, V.' }),
];
