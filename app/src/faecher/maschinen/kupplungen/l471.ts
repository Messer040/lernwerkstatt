// Aufgabe 4.7.1 (Machine World): nicht schaltbare Kupplungen zuordnen.
// Alle 8 Kupplungen aus dem Buch, Lösungen von Elias aus dem Unterricht (16.12.2026). Sie gelten für den Kupplungstest.
import type { Art } from './bilder';

export interface Z471 {
  name: string;
  a: Art;
  /** Erkennungsmerkmal in eigenen Worten */
  text: string;
  bau: 'S' | 'D' | 'E';
  schluss: 'F' | 'K';
  /** V = vibrationsdämpfend */
  v: boolean;
  /** T = für höhere Temperaturen geeignet */
  t: boolean;
  grund: string;
}

export const ACHT: Z471[] = [
  { name: 'Scheibenkupplung', a: 'scheibe', text: 'Zwei Scheiben mit Zentrierring sind verschraubt. Passfedern verbinden Scheiben und Wellen.', bau: 'S', schluss: 'F', v: false, t: true,
    grund: 'Die Scheiben sind fest verschraubt: starr. Passfedern greifen in die Nuten: formschlüssig. Ganz aus Stahl: für höhere Temperaturen. Das ist das Beispiel im Buch.' },
  { name: 'Gummihülsenkupplung', a: 'huelse', text: 'Bolzen der einen Hälfte stecken in Gummihülsen in der anderen Hälfte.', bau: 'E', schluss: 'F', v: true, t: false,
    grund: 'Die Gummihülsen geben nach: elastisch, dämpft Vibrationen. Die Bolzen greifen in die Löcher: formschlüssig. Gummi erträgt wenig Hitze: kein T.' },
  { name: 'Bogenzahnkupplung', a: 'bogenzahn', text: 'Ballige Zähne an den Naben greifen in die Innenverzahnung eines Gehäuses.', bau: 'D', schluss: 'F', v: false, t: true,
    grund: 'Die Zähne greifen ineinander: formschlüssig. In Drehrichtung fest, aber längs, quer und im Winkel beweglich: drehstarr. Ganz aus Stahl: T.' },
  { name: 'Topfgelenkkupplung', a: 'topfgelenk', text: 'Kugeln in einem Käfig laufen zwischen Kugelstern und Kugelschale.', bau: 'D', schluss: 'F', v: false, t: true,
    grund: 'Die Kugeln sitzen in den Laufbahnen und nehmen die Schale mit: formschlüssig. In Drehrichtung fest, im Winkel beweglich: drehstarr. Ganz aus Stahl: T.' },
  { name: 'Metallfederkupplung', a: 'metallfeder', text: 'Am Umfang liegen Schraubenfedern zwischen den Anschlägen beider Hälften.', bau: 'E', schluss: 'F', v: true, t: true,
    grund: 'Die Federn geben in Drehrichtung nach: elastisch, dämpft Vibrationen (V). Sie liegen zwischen Anschlägen: formschlüssig. Kein Gummi, nur Metall: auch T. Sie hat also beides, V und T.' },
  { name: 'Schalenkupplung mit Kegelhülse', a: 'kegelhuelse', text: 'Schrauben ziehen zwei Ringe auf eine geschlitzte Kegelhülse. Die Hülse klemmt beide Wellenenden fest.', bau: 'S', schluss: 'K', v: false, t: true,
    grund: 'Die Kegelhülse ist geschlitzt und wird an den Klemmflächen auf die Wellen gepresst: Reibung, also kraftschlüssig. Beide Wellen sind fest verbunden: starr. Ganz aus Stahl: T.' },
  { name: 'Kreuzgelenk an Gelenkwelle', a: 'gelenkwelle', text: 'Zwei Gelenkgabeln sind über ein Zapfenkreuz verbunden. Ein Schiebestück macht die Welle länger oder kürzer.', bau: 'D', schluss: 'F', v: false, t: true,
    grund: 'Gabeln und Zapfenkreuz greifen ineinander: formschlüssig. In Drehrichtung fest, aber im Winkel und mit dem Schiebestück längs beweglich: drehstarr. Ganz aus Stahl: T.' },
  { name: 'Metallbalgkupplung', a: 'balg', text: 'Ein gewellter Metallbalg verbindet zwei Naben. Geschlitzte Spannringe halten den Balg.', bau: 'E', schluss: 'F', v: true, t: true,
    grund: 'Lösung aus dem Unterricht: E, F, V, T (Notiz: «hat Schlitze»). Der gewellte Balg federt: elastisch, dämpft (V). Nur Metall: auch T. Wie die Metallfederkupplung hat sie beides, V und T.' },
];

/** Besondere Eigenschaft als Kürzel: «V», «T» oder «V, T». */
export const vt = (z: Z471) => [z.v && 'V', z.t && 'T'].filter(Boolean).join(', ');
/** Ganze Lösung, z. B. «S, F, T». */
export const code = (z: Z471) => `${z.bau}, ${z.schluss}, ${vt(z)}`;
export const VT_OPTS = ['nur V (vibrationsdämpfend)', 'nur T (für höhere Temperaturen)', 'V und T'];
export const vtIndex = (z: Z471) => (z.v && z.t ? 2 : z.v ? 0 : 1);
export const VT_WHY = [
  'V allein passt zu Gummi: Er dämpft, erträgt aber keine Hitze.',
  'T allein passt zu Kupplungen ganz aus Metall, die nicht federn.',
  'Beides haben nur Kupplungen, die federn und ganz aus Metall sind: Metallfeder- und Metallbalgkupplung.',
];

/** Fachwörter (Teile) pro Kupplung, wie im Buch beschriftet (4.7.1, ab 16.12. auch spezielle Kupplungen). */
export const TEILE: { k: string; teile: [string, string][] }[] = [
  { k: 'Scheibenkupplung', teile: [['Zentrierring', 'richtet die zwei Scheiben genau aufeinander aus'], ['Passfedern', 'verbinden Scheibe und Welle formschlüssig']] },
  { k: 'Gummihülsenkupplung', teile: [['Gummihülse', 'sitzt um den Bolzen, federt und dämpft']] },
  { k: 'Bogenzahnkupplung', teile: [['Gehäuse', 'hat die Innenverzahnung und umschliesst beide Naben'], ['Bogenzähne', 'ballige Zähne, die schief stehen dürfen'], ['Kupplungsnabe', 'sitzt auf der Welle und trägt die Bogenzähne']] },
  { k: 'Topfgelenkkupplung', teile: [['Kugeln', 'übertragen das Moment zwischen Stern und Schale'], ['Kugelkäfig', 'hält die Kugeln in einer Ebene'], ['Kugelstern', 'innerer Teil, sitzt mit Verzahnung auf der Welle'], ['Kugelschale', 'äusserer Topf, in dem die Kugeln laufen'], ['gerade Kugellaufflächen', 'Bahnen, auf denen die Kugeln längs laufen']] },
  { k: 'Metallfederkupplung', teile: [['Metallfeder', 'Schraubenfeder zwischen den Anschlägen, federt in Drehrichtung']] },
  { k: 'Metallbalgkupplung', teile: [['geschlitzte Spannringe', 'werden von den Schrauben angezogen und klemmen']] },
  { k: 'Schalenkupplung mit Kegelhülse', teile: [['Kegelhülse', 'geschlitzte Hülse, die auf die Wellen gepresst wird'], ['Klemmflächen', 'kegelige Flächen, auf denen Ring und Hülse klemmen']] },
  { k: 'Kreuzgelenk an Gelenkwelle', teile: [['Zapfenkreuz', 'Kreuz mit vier Zapfen, verbindet die zwei Gabeln'], ['Gelenkgabel', 'Gabel, die zwei Zapfen des Kreuzes hält'], ['Flansch', 'Scheibe mit Löchern zum Anschrauben'], ['Schiebestück', 'macht die Gelenkwelle länger oder kürzer']] },
  { k: 'Rutschkupplung', teile: [['Anpressfeder', 'ihre Vorspannung stellt das zulässige Drehmoment ein'], ['Reibbelag', 'auf ihm rutscht die Kupplung bei Überlast durch'], ['Abtrieb über Kettenrad', 'gibt das Moment an eine Kette weiter']] },
  { k: 'Brechbolzenkupplung', teile: [['Brechbolzen', 'wird bei Überlast abgeschert'], ['gehärtete Buchsen', 'harte Ringe, an deren Kanten der Bolzen sauber abschert']] },
  { k: 'Lamellenkupplung', teile: [['Aussenlamellen', 'werden vom Kupplungsgehäuse mitgenommen'], ['Innenlamellen', 'werden von der getriebenen Welle mitgenommen']] },
];

/** Teile mit Positionsnummer im Bild (`nummeriert` in bilder.ts, gleiche Reihenfolge). Wörter aus TEILE wie in den Originalbildern aus dem Unterricht (16.12.).
 * Dort ohne Beschriftung, darum eigene Bezeichnungen: Schraube mit Mutter, Scheibe, Bolzen, Kupplungshälfte, treibende Nabe, getriebener Aussenring, Schraube, Klemmring, Metallbalg. */
export const POS: Partial<Record<Art, [string, string][]>> = {
  scheibe: [['Zentrierring', 'richtet die zwei Scheiben genau aufeinander aus'], ['Passfeder', 'verbindet Welle und Scheibe formschlüssig'], ['Schraube mit Mutter', 'hält die zwei Scheiben fest zusammen'], ['Scheibe', 'sitzt auf dem Wellenende und trägt die Schrauben']],
  huelse: [['Gummihülse', 'sitzt um den Bolzen, federt und dämpft'], ['Bolzen', 'steckt in der Gummihülse und nimmt die andere Hälfte mit'], ['Kupplungshälfte', 'sitzt auf der Welle und trägt die Bolzen']],
  bogenzahn: [['Gehäuse', 'umschliesst beide Naben und hat die Innenverzahnung'], ['Bogenzähne', 'hat eine ballige Form und darf darum schief stehen'], ['Kupplungsnabe', 'sitzt auf der Welle und trägt die Bogenzähne']],
  topfgelenk: [['Kugel', 'überträgt das Moment vom Stern auf die Schale'], ['Kugelkäfig', 'hält alle Kugeln in einer Ebene'], ['Kugelstern', 'sitzt innen auf der Welle und treibt die Kugeln'], ['Kugelschale', 'umschliesst als Topf das ganze Gelenk'], ['gerade Kugellauffläche', 'lässt die Kugeln längs laufen']],
  metallfeder: [['Metallfeder', 'gibt in Drehrichtung nach und dämpft'], ['treibende Nabe', 'sitzt auf der Antriebswelle und drückt auf die Federn'], ['getriebener Aussenring', 'wird von den Federn mitgenommen']],
  kegelhuelse: [['Kegelhülse', 'ist geschlitzt und wird auf beide Wellen gepresst'], ['Klemmfläche', 'ist kegelig, hier presst der Ring auf die Hülse'], ['Schraube', 'zieht den Ring zur Mitte auf den Kegel'], ['Klemmring', 'wird axial verschoben und drückt die Hülse zusammen']],
  gelenkwelle: [['Zapfenkreuz', 'verbindet mit vier Zapfen zwei Gabeln'], ['Gelenkgabel', 'hält zwei Zapfen des Kreuzes'], ['Flansch', 'ist die Scheibe zum Anschrauben'], ['Schiebestück', 'macht die Gelenkwelle länger oder kürzer'], ['Welle', 'überträgt das Moment zwischen den zwei Gelenken']],
  balg: [['Metallbalg', 'ist gewellt, federt und gleicht kleine Lagefehler aus'], ['geschlitzter Spannring', 'wird zusammengedrückt und klemmt auf der Welle'], ['Schraube', 'zieht den Aussenring auf den Kegel']],
};
