// Wissensspeicher «Pressverband und Nieten». Eigene Worte, nie Buchtext wörtlich.
import type { Wissen } from '../../../core/types';

const D = '2026-12-05';
const KL = 'Klausur 1 Maschinentechnik «Niet- und Pressverbindung», 12.05.2026';
const p = (id: string, art: Wissen['art'], titel: string, text: string, extra: Partial<Wissen> = {}): Wissen => ({
  id, thema: 'Pressverband und Nieten', art, titel, text, quelle: KL, datum: D, kapitel: 'pressverband', ...extra,
});

export const WISSEN_PRESSVERBAND: Wissen[] = [
  p('mt-pv-laenge', 'formel', 'Längen- und Durchmesseränderung',
    'Ein Teil wird bei Erwärmung länger und dicker, beim Abkühlen kürzer und dünner. Eine Bohrung wird beim Erwärmen grösser. α_l für Stahl unlegiert: 0,0000119 1/K. Faustregel Stahl: 1,2 mm pro Meter und 100 K.',
    { formel: 'Δl = α_l · l_1 · Δt', quelle: 'Tabellenbuch Metall S. 51, Rechenbuch Metall S. 130–131' }),
  p('mt-pv-uebermass', 'formel', 'Höchst- und Mindestübermass',
    'Höchstübermass: grösste Welle in kleinste Bohrung, Ü<sub>g</sub> = es − EI. Mindestübermass: kleinste Welle in grösste Bohrung, Ü<sub>k</sub> = ei − ES. Die Bücher (NA, RB, TB) schreiben sie mit Vorzeichen: P<sub>ÜH</sub> = EI − es und P<sub>ÜM</sub> = ES − ei, also negativ (Bohrung minus Welle). Ü<sub>g</sub> und Ü<sub>k</sub> positiv stammen aus der Klausur.',
    { formel: 'Ü_g = es − EI · Ü_k = ei − ES', quelle: 'Normen-Auszug S. 98–100, Klausur Nr. 8c' }),
  p('mt-pv-fuegetemperatur', 'formel', 'Fügetemperatur',
    'Die grösste Welle muss mit Spiel in die kleinste Bohrung. Darum: Δd = Ü<sub>g</sub> + Fügespiel. Dann Δt = Δd : (α_l · d_1). Welle kühlen: t_2 = t_1 − Δt (d_1 = Höchstmass der Welle). Nabe erwärmen: t_2 = t_1 + Δt (d_1 = Mindestmass der Bohrung). Beispiel Klausur: Ø50 H7/s6, Stahl legiert, Spiel 20 µm → Δd = 0,079 mm, t_2 = −78 °C.',
    { formel: 'Δt = (Ü_g + Fügespiel) : (α_l · d_1)', quelle: KL + ', Nr. 12' }),
  p('mt-pv-einpressen', 'lehrer', 'Einpressen: so geht es',
    'Am Achsenende eine Einführfase von etwa 5°, 2 bis 3 mm lang. Passflächen säubern und einfetten (Ergänzung der Lehrperson in der Klausur). Langsam einpressen, höchstens etwa 2 mm/s. Teile genau ausrichten.',
    { quelle: KL + ', Nr. 8a und 8b' }),
  p('mt-pv-schrumpfen', 'merksatz', 'Schrumpfen oder Dehnen',
    '<b>Schrumpfen:</b> Das Aussenteil wird erwärmt und schrumpft beim Abkühlen auf. <b>Dehnen:</b> Das Innenteil wird gekühlt und dehnt sich beim Erwärmen. Kühlen nimmt man, wenn das Aussenteil Kunststoffteile hat (sie würden schmelzen) oder zu gross für den Ofen ist.',
    { quelle: KL + ', Nr. 9 und 10' }),
  p('mt-pv-nieten', 'merksatz', 'Nieten: das Wichtigste',
    'Vorteile: Verschiedene Werkstoffe lassen sich fügen, das Gefüge bleibt unverändert. Nachteile: Nietlöcher schwächen die Bauteile, Korrosion an der Kontaktstelle. Nietwerkstoff gleich wie die Bauteile (gegen Kontaktkorrosion), gut plastisch verformbar. Warmnieten bei etwa 1000 °C, Kaltnieten bei etwa 20 °C. Nur von einer Seite zugänglich: Blindniet (Flugzeugbau, Typenschilder, Karosseriebau).',
    { quelle: KL + ', Nr. 1 bis 7' }),
];
