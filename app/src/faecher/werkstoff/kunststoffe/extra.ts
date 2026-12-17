// Einträge für «Nachschlagen» und deren Bilder zum Kapitel «Kunststoffe und Verbundwerkstoffe».
// Eigene Worte, kein Buchtext. Quellen: FK S. 369–370, 384–396; TB S. 124, 192–202; NA S. 365–370.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

const w = (id: string, art: Wissen['art'], titel: string, text: string, quelle: string, extra: Partial<Wissen> = {}): Wissen => ({
  id, thema: 'Kunststoffe und Verbundwerkstoffe', art, titel, text, quelle: `${quelle}, 12.12.2026`, datum: '2026-12-12', kapitel: 'kunststoffe', ...extra,
});

export const WISSEN: Wissen[] = [
  w('ks-allgemein', 'merksatz', 'Kunststoffe: Vor- und Nachteile',
    'Kunststoffe sind synthetische, organische Werkstoffe aus Erdöl oder Erdgas. Vorteile: kleine Dichte (0,9 … 1,4 kg/dm³, PTFE 2,2), elektrisch isolierend, wärme- und schalldämmend, witterungs- und chemikalienbeständig, dekorativ, günstig zu formen. Nachteile: viel kleinere Festigkeit und Wärmebeständigkeit als Metalle, zum Teil brennbar, zum Teil unbeständig gegen Lösungsmittel, nur begrenzt wiederverwertbar, grosse Wärmedehnung (NA).',
    'FK S. 384, TB S. 192, NA S. 365'),
  w('ks-gruppen', 'bild', 'Thermoplaste, Duroplaste, Elastomere',
    'Thermoplaste: fadenförmige Makromoleküle ohne Vernetzung (amorph oder teilkristallin). Werden beim Erwärmen weich, plastisch, flüssig. Warm umformbar, schweissbar, gut recycelbar. Duroplaste: engmaschig vernetzt. Bleiben bei Wärme hart, zersetzen sich. Nicht umformbar, nicht schweissbar. Elastomere: verknäult und weitmaschig vernetzt, gummielastisch (mehrere hundert Prozent dehnbar), nicht schweissbar. NA S. 365 nennt vier Gruppen: Thermoplaste, thermoplastische Elastomere, Elastomere und Duromere (= Duroplaste).',
    'FK S. 386, TB S. 192, NA S. 365', { bild: 'ks-molekuele' }),
  w('ks-herstellung', 'begriff', 'Herstellung: Monomere und Polymere',
    'Aus Erdöl oder Erdgas entstehen reaktionsfähige Einzelmoleküle (Monomere). Sie werden zu Makromolekülen (Polymeren) verknüpft: Polymerisation (eine Monomerart, Doppelbindung wird aufgehoben, z. B. PE), Polykondensation (mit Abspaltung von Wasser oder Ammoniak, z. B. Polyesterharz), Polyaddition (ohne Abspaltung, z. B. Polyurethan).',
    'FK S. 385'),
  w('ks-kurzzeichen', 'formel', 'Kurzzeichen und Kennbuchstaben',
    'Basis-Polymere nach DIN EN ISO 1043-1, z. B. PE Polyethylen, PP Polypropylen, PVC Polyvinylchlorid, PS Polystyrol, PA Polyamid, POM Polyoxymethylen (FK: Polyoximethylen), PC Polycarbonat, PMMA Acrylglas, PTFE, PET, ABS; Duroplaste EP, UP, PF, MF, UF. Kennbuchstaben nach dem Bindestrich: U weichmacherfrei, P weichmacherhaltig, H hoch, L niedrig, D Dichte, E verschäumt, I schlagzäh, X vernetzt. Beispiele: PVC-U (Hart-PVC), PVC-P (Weich-PVC), PE-HD (Schreibweise NA; TB S. 196 schreibt auch «PE HD»).',
    'TB S. 193, 196, NA S. 366–367', { bild: 'ks-pvc', formel: 'PVC-U · PE-HD · PS-E' }),
  w('ks-fuellstoff', 'formel', 'Füll- und Verstärkungsstoffe im Kurzzeichen',
    'Nach dem Basis-Polymer: 1. Buchstabe Material (A Aramid, C Kohlenstoff, G Glas, M Mineral, Q Silikat, T Talk, W Holz), 2. Buchstabe Form (B Kugeln, D Pulver, F Fasern, M Matte, R Roving, W Gewebe), dann der Massenanteil in %. PA 66-GF30 = Polyamid 66 mit 30 % Glasfasern. Das TB schreibt auch «PA 66 GF 30».',
    'TB S. 193, 198, NA S. 367–368', { bild: 'ks-gf30', formel: 'PA 66-GF30' }),
  w('ks-thermo', 'begriff', 'Wichtige Thermoplaste',
    'PE-HD (0,95 g/cm³, bis 80 °C): Behälter, Tanks, Rohre. PP (0,91, bis 110 °C): wie PE, steifer, Kfz-Teile. PVC-U (1,38, bis 60 °C): Rohre, Fensterrahmen; PVC-P: Schläuche, Kabel. PS (1,05): spröde, geschäumt als Dämmung. PC (1,20): glasklar, unzerbrechlich. PMMA (1,18): Acrylglas, kratzfest. PA (≈ 1,1): Zahnräder, Gleitlager, nimmt Wasser auf. POM (1,42): Zahnräder, Schnappverbindungen. PTFE (2,2): chemikalienbeständig, gleitet. Werte TB S. 194–197.',
    'FK S. 387–388, TB S. 194–197'),
  w('ks-duro-elast', 'begriff', 'Duroplaste und Elastomere',
    'Duroplaste: UP (ungesättigtes Polyesterharz) und EP (Epoxidharz) als Bindeharz für GFK/CFK, Klebe- und Giessharz. PF (Phenolharz): Griffe, Gehäuse. MF: hellfarbige Elektroteile. PUR je nach Sorte hart bis gummielastisch. Elastomere (TB S. 199): NR Naturkautschuk (sehr elastisch), SBR (Pkw-Reifen), NBR (ölbeständig, O-Ringe, −20 … +110 °C), EPDM (wetterbeständig, nicht ölbeständig, Kühlwasserschläuche), FKM (bis +190 °C, Wellendichtringe), CR (schwer entflammbar).',
    'FK S. 389–390, TB S. 195, 199'),
  w('ks-kennwerte', 'formel', 'Kennwerte und Prüfung',
    'Hartsteife Kunststoffe (PA, PC, PMMA, ABS) 50 … 80 N/mm², weniger feste (PE, PP, PUR) 30 … 40 N/mm²; Stahl 300 … 1500 N/mm². E-Modul 500 … 3500 N/mm² (Stahl 210 000). Formbeständigkeit: Vicat-Erweichungstemperatur (kurzzeitig), Dauergebrauchstemperatur (lange). Zugversuch TB S. 202: σ_y = F_y : S₀, ε_y = ΔL_Fy : L₀ · 100 %, Probe 1A: L₀ 75 mm, b 10 mm, h 4 mm. Kugeldruckhärte aus Tabelle (Angabe H 132: F_m = 132 N; bei h = 0,28 mm ist H = 30 N/mm²). Shore A für weiche, Shore D für harte Stoffe.',
    'FK S. 390–391, TB S. 202', { bild: 'ks-zugprobe', formel: 'σ_y = F_y : S₀' }),
  w('ks-erkennen', 'merksatz', 'Kunststoffe erkennen',
    'Schwebeprobe: Lösung mit bekannter Dichte. In Wasser schwimmen nur PE und PP (unter 1,0 g/cm³). Brennprobe: PVC riecht nach Salzsäure und erlischt, PE/PP tropfen brennend und riechen nach Kerze, PA riecht nach verbranntem Horn, PMMA fruchtig, POM nach Formaldehyd, PTFE brennt nicht. Wachsartiger Griff: PE, PTFE, POM, PP. Warnung: Brennproben nur klein und unter dem Abzug, Dämpfe sind giftig.',
    'TB S. 194', { bild: 'ks-schwebe' }),
  w('ks-verbund', 'bild', 'Verbundwerkstoffe: Aufbau und Arten',
    'Mehrere Einzelstoffe liegen unverändert nebeneinander (anders als bei Legierungen). Verstärkungsmaterial (z. B. Fasern) erhöht die Festigkeit, die Matrix (Bindung) hält zusammen. Arten: faserverstärkt (GFK, CFK), teilchenverstärkt (Hartmetall, Polymerbeton, Schleifkörper), Durchdringungsverbund (ölgetränktes Sinterlager), Schichtverbund (plattiertes Blech, Bimetall, Hartgewebe), Strukturverbund (Pkw-Stossfänger, Karosserie).',
    'FK S. 392, 395–396', { bild: 'ks-fasern' }),
  w('ks-gfk-cfk', 'formel', 'GFK und CFK',
    'Harz (UP, EP oder Thermoplast) mit Glas- oder Kohlenstofffasern. GFK: bis 1000 N/mm², E bis 30 000 N/mm², ρ rund 2,0 kg/dm³. CFK: bis 1500 N/mm², E bis 160 000 N/mm², ρ rund 1,5 kg/dm³. Zum Vergleich Vergütungsstahl bis 1500 N/mm², 210 000 N/mm², 7,8 kg/dm³. Die Fasern tragen nur in ihrer Richtung (anisotrop). Verfahren: Spritzgiessen (Kurzfasern), Prepreg, Warm-Formpressen, Faserharzspritzen, Laminieren, Nasswickeln (Rohre, Tanks).',
    'FK S. 393–394, TB S. 201', { bild: 'ks-vergleich', formel: 'ρ = φ · ρ_F + (1 − φ) · ρ_M' }),
  w('ks-keramik', 'bild', 'Keramische Werkstoffe',
    'Nichtmetallisch, anorganisch, aus gepresstem Pulver gebrannt (1400 … 2500 °C). Hart, druck- und verschleissfest, bis etwa 1500 °C, korrosionsbeständig, 2 … 4 kg/dm³, meist isolierend. Aber nicht verformbar und schlagempfindlich. Sorten: Silikatkeramik (technisches Porzellan, Isolatoren), Oxidkeramik (Al₂O₃: Schneidplatten; ZrO₂), Nichtoxidkeramik (SiC: Gleitringe, Schutzrohre; Si₃N₄: Wälzlagerkugeln), Kohlenstoff-Keramik (Bremsscheiben), Keramikschichten auf Stahl (Plasmaspritzen).',
    'FK S. 369–370', { bild: 'ks-keramik' }),
];

/** Bildname (Feld `bild` im Wissen) → Funktion. */
export const BILDER: Record<string, () => SVGSVGElement> = {
  'ks-molekuele': () => B.molekuele('teilkrist'),
  'ks-pvc': () => B.kurz('PVC-U', { PVC: 'Polyvinylchlorid' }),
  'ks-gf30': () => B.kurz('PA 66-GF30', { 'PA 66': 'Polyamid 66' }),
  'ks-zugprobe': () => B.zugprobe({ L0: 75, b: 10, h: 4, F: 'F_y' }),
  'ks-schwebe': () => B.schwebe(1.0, 'oben'),
  'ks-fasern': () => B.fasern('gewebe'),
  'ks-vergleich': () => B.vergleich('rho'),
  'ks-keramik': () => B.ablauf('Herstellung keramischer Bauteile', ['Mahlen und Mischen', 'Formgebung (Grünling)', 'Brennen (Sintern)', 'Endbearbeitung'], ['Pulver + Wasser', 'Pressen, Spritzgiessen', '1400 … 2500 °C', 'Schleifen']),
};
