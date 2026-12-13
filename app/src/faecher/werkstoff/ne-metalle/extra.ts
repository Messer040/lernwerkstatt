// Einträge für «Nachschlagen» und deren Bilder zum Kapitel «Nichteisenmetalle und Sinterwerkstoffe».
// Eigene Worte, kein Buchtext. Quellen: FK S. 362–368; TB S. 124–125, 177–191; NA S. 346–364.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

const w = (id: string, art: Wissen['art'], titel: string, text: string, quelle: string, extra: Partial<Wissen> = {}): Wissen => ({
  id, thema: 'Nichteisenmetalle und Sinterwerkstoffe', art, titel, text, quelle: `${quelle}, 11.12.2026`, datum: '2026-12-11', kapitel: 'ne-metalle', ...extra,
});

export const WISSEN: Wissen[] = [
  w('nm-einteilung', 'bild', 'Einteilung der NE-Metalle',
    'NE-Metalle: Eisen ist nicht der grösste Anteil. Leichtmetalle unter 5 kg/dm³: Magnesium 1,74, Aluminium 2,7, Titan 4,5. Schwermetalle über 5 kg/dm³: Zink 7,13, Kupfer 8,96, Nickel 8,91, Blei 11,3. Das TB nennt als Grenze auch 4,5 kg/dm³. Reine NE-Metalle sind weich, erst Legieren macht sie fest. Nach der Herstellung: Knet- und Gusslegierungen.',
    'FK S. 362, TB S. 124–125, 186', { bild: 'nm-dichte', formel: 'm = ρ · V' }),
  w('nm-al-knet', 'formel', 'Aluminium-Knetlegierungen: Bezeichnung',
    'Numerisch (bevorzugt): EN AW-5754. Erste Ziffer = Serie: 1 Rein-Al (mind. 99 %), 2 AlCu, 3 AlMn, 4 AlSi, 5 AlMg, 6 AlMgSi, 7 AlZn, 8 sonstige. Die anderen Ziffern sind die Sorten-Nummer, ein Buchstabe hinten eine nationale Variante (1050A). Mit chemischen Symbolen: EN AW-Al Mg3, Gehalte direkt in %, fallend. Ausführlich: EN AW-5754 [Al Mg3]-H14.',
    'TB S. 178, NA S. 354–356, FK S. 363', { bild: 'nm-al-knet', formel: 'EN AW-5083 [Al Mg4,5Mn0,7]-H111' }),
  w('nm-al-zustand', 'merksatz', 'Werkstoffzustände von Aluminium',
    'F Herstellzustand, O weichgeglüht, H kaltverfestigt (H111 geglüht + wenig kaltverfestigt, H12 1/4-hart, H14 1/2-hart, H16 3/4-hart, H18 4/4-hart), W lösungsgeglüht, T wärmebehandelt (T4 lösungsgeglüht + kalt ausgelagert, T6 lösungsgeglüht + warm ausgelagert). Guss: F Gusszustand, T6 usw.',
    'TB S. 178, 181, NA Tab. 355/1, 358/2'),
  w('nm-aushaerten', 'bild', 'Aushärten von Aluminium',
    'Nur Serien 2000, 6000, 7000 (AlCu, AlMgSi, AlZn). Lösungsglühen bei etwa 500 °C, Abschrecken in Wasser, Auslagern (kalt einige Tage = T4, warm = T6). Die Festigkeit steigt deutlich. AlMg und AlMn werden nur durch Kaltverfestigen fester.',
    'FK S. 363, NA S. 353, TB S. 177', { bild: 'nm-aushaerten' }),
  w('nm-al-guss', 'formel', 'Aluminium-Gusslegierungen',
    'EN AC-Nummer mit fünf Ziffern, die ersten zwei = Gruppe: 21 AlCu, 41 AlSiMgTi, 42 AlSi7Mg, 43 AlSi10Mg, 44 AlSi, 46 AlSi9Cu, 47 AlSi(Cu), 51 AlMg, 71 AlZnMg. Giessverfahren: S Sand, K Kokille, D Druck, L Fein. Auf der Zeichnung: EN 1706 AC-42000-K-T6. Häufigste Gusslegierung: EN AC-Al Si12 (gut giessbar, R_m bis 170 N/mm²).',
    'TB S. 181, NA S. 357–358, FK S. 362', { bild: 'nm-al-guss' }),
  w('nm-mg-ti', 'begriff', 'Magnesium und Titan',
    'Magnesium-Legierungen: 1,8 … 2,0 kg/dm³, leichtester Metallwerkstoff, meist Druckguss (EN-MCMgAl8Zn1) für Gehäuse. Späne können brennen: Löscher Brandklasse D, nie Wasser. Mg-Knet: F20 heisst R_m = 10 · 20 = 200 N/mm². Titan: 4,5 kg/dm³, rund 40 % leichter als Stahl, fest, zäh, korrosionsbeständig, aber teuer. Ti1 für Prothesen, TiAl6V4 (R_m ≈ 900 N/mm²) für Flugzeuge.',
    'FK S. 363, TB S. 185'),
  w('nm-cu-name', 'formel', 'Kupfer: Kurznamen',
    'Cu, dann die Elemente mit Gehalt in %, fallend (CuZn36Pb3: 36 % Zn, 3 % Pb, Rest Cu). Unlegiert: Cu-ETP (Leiter), Cu-DHP (löt- und schweissbar), Cu-OF (sauerstofffrei). Guss: -C hinten (CuSn12-C), Verfahren: GS Sand, GM Kokille, GZ Schleuder, GC Strang, GP Druck. Die Fachkunde nutzt teils noch die alte Schreibweise mit G vorne (G-CuSn12Pb).',
    'NA S. 346, TB S. 187, FK S. 364–365', { bild: 'nm-cu-name' }),
  w('nm-cu-nr', 'bild', 'Kupfer: Werkstoffnummer',
    'Sechs Zeichen: C (Kupfer), Form (W Knet, C Guss, B Block), drei Ziffern (Zählnummer), Gruppe: A/B Kupfer, C/D unter 5 % Legierung, E/F ab 5 %, G CuAl, H CuNi, J CuNiZn, K CuSn, L/M CuZn Zweistoff, N/P CuZnPb, R/S CuZn Mehrstoff. Beispiel CuZn40Pb2 = CW617N.',
    'TB S. 187, NA S. 347', { bild: 'nm-cu-nr' }),
  w('nm-cu-zustand', 'merksatz', 'Kupfer: Zustandsbezeichnung',
    'Mit Bindestrich hinter dem Werkstoff: R Mindestzugfestigkeit (R420 = 420 N/mm²), H Härte (H160), Y 0,2-%-Dehngrenze, A Bruchdehnung (A007 = 7 %), D gezogen ohne Werte, M wie gefertigt, G Korngrösse, B Federbiegegrenze. Beispiel: Stange EN 12164-CuZn39Pb3-R500.',
    'NA Tab. 348/1, TB S. 187'),
  w('nm-cu-sorten', 'begriff', 'Kupferlegierungen und Verwendung',
    'Kupfer: leitet Strom und Wärme sehr gut (Kabel, Wärmetauscher). Messing CuZn (5–40 % Zn, goldgelb): umformbar, spanbar, Armaturen, Drehteile; mit Blei für Automaten. Zinnbronze CuSn (2–15 % Sn, goldbraun): Gleitlager, Schneckenräder, Federn. CuAl: fest, meerwasserbeständig. CuNi und Neusilber CuNiZn: silberfarbig, Münzen, Kontaktfedern. CuNi44 (Konstantan): Widerstände.',
    'FK S. 364–365, TB S. 186–189'),
  w('nm-sinter', 'bild', 'Sinterwerkstoffe: Herstellung',
    'Pulver mischen (mit Gleitmittel), Pressen zum Pressling, Sintern im Ofen etwa 25 % unter der Schmelztemperatur (Sinterstahl 1000–1300 °C), Nachbehandeln: Kalibrieren (genaues Mass), Pressschmieden (dichter, fester), Tränken mit Öl (selbstschmierende Lager). Vorteil: einbaufertige Massenteile. Nachteil: teure Formen und Pressen, begrenzte Grösse und Belastbarkeit.',
    'FK S. 367–368', { bild: 'nm-sinter' }),
  w('nm-sint-name', 'formel', 'Sinterwerkstoffe: Kurzname',
    'SINT-D10 (Normen-Auszug, gilt; TB: «Sint-D 10»). Klasse = Raumerfüllung R_x: AF unter 73 % (Filter), A 75 %, B 80 % (Gleitlager), C 85 %, D 90 %, E 94 % (Formteile), F über 95,5 % (sintergeschmiedet). 1. Ziffer: 0 Sintereisen, 1 Stahl mit 1–5 % Cu, 2 über 5 % Cu, 3 und 4 legiert, 5 Bronze, 6 Buntmetall, 7 Leichtmetall. Porenraum = 100 % − R_x.',
    'TB S. 191, NA S. 362–364', { bild: 'nm-sint', formel: 'ρ = R_x · ρ_voll' }),
];

/** Bildname (Feld `bild` im Wissen) → Funktion. */
export const BILDER: Record<string, () => SVGSVGElement> = {
  'nm-dichte': () => B.dichteBalken(),
  'nm-al-knet': () => B.alKnet({ nr: '5754', k: 'Al Mg3', z: 'H14' }),
  'nm-aushaerten': () => B.aushaerten(),
  'nm-al-guss': () => B.alGuss({ nr: '42000', v: 'K', z: 'T6' }),
  'nm-cu-name': () => B.cuName('CuZn38Mn1Al', { z: 'R420' }),
  'nm-cu-nr': () => B.cuNr('CW617N'),
  'nm-sinter': () => B.sinterAblauf(),
  'nm-sint': () => B.sint('SINT-D10'),
};
