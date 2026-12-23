// Kapitel «Urformen und additive Fertigung» (Paket P46, 12.12.2026). Drittes Kapitel im Fach Fertigungstechnik.
// Quellen: Fachkunde Metall S. 96–110, 261–265; Tabellenbuch Metall S. 175–176, 392–396; Rechenbuch Metall S. 131, 252–256; Normen-Auszug S. 204–207.
// Verwandt (nicht doppelt): Gusswerkstoff-Bezeichnungen (EN-GJL, EN-GJS, GS) in Werkstofftechnik › Bezeichnungen,
// Kunststoff-Arten in Werkstofftechnik › Kunststoffe, Schwindung als Wärmedehnung in Physik › Wärme, Sintern in Werkstofftechnik › NE-Metalle.
import type { Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { alsHtml } from '../../mathe/formelsatz';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';

const fo = (s: string) => eq(alsHtml(s));

export const urformen: Kapitel = {
  id: 'urformen',
  title: 'Urformen und additive Fertigung',
  kurz: 'Giessen: Formen, Modelle, Kerne, Speiser, Schwindmass, Formschräge, Giessverfahren, Gussfehler; Kunststoffe extrudieren und spritzgiessen (Kühlzeit, Dosierung, Zuhaltekraft); 3D-Druck und selektives Laserschmelzen',
  formeln: [
    { name: 'Modelllänge (Giessen) und Mass im Werkzeug (Spritzgiessen)', f: fo('l_1 = [l · 100 %|100 % − S]'), g: 'l_1 = Modelllänge bzw. Länge im Werkzeug in mm (= 100 %), l = Werkstücklänge in mm, S = Schwindmass in %. Tabellenbuch: GJL 1 %, Stahlguss 2 %, Al 1,2 %' },
    { name: 'Schwindmass', f: fo('S = [l_1 − l|l_1] · 100 %'), g: 'Bezogen auf das Modell bzw. das Werkzeug (Tabellenbuch: Verarbeitungsschwindung VS)' },
    { name: 'Rohgussmass', f: fo('R = F + 2 · RMA + [T|2]'), g: 'F = Mass nach der Bearbeitung, RMA = Bearbeitungszugabe, T = gesamte Gusstoleranz (Tabelle, Gusstoleranzgrad DCTG)' },
    { name: 'Kühlzeit überschlägig', f: `${fo('t_K = s · (1 + 2 · s)')} &nbsp; über 60 °C: ${fo('t_K = 1,3 · s · (1 + 2 · s)')}`, g: 's = grösste Formteildicke in mm, t_K in s. t_K = t_p + t_RK, Nachdruckzeit t_p ≈ t_K : 3' },
    { name: 'Spritzvolumen und Spritzmasse', f: `${fo('V_S = n · V_FT + V_A')} &nbsp; ${fo('m_S = ρ · V_S')}`, g: 'n = Anzahl Kavitäten, V_FT = Formteilvolumen, V_A = Angiessvolumen in cm³, ρ in g/cm³' },
    { name: 'Dosiervolumen, Dosierweg, Einspritzzeit', f: `${fo('V_D = 1,25 · V_S + V_P')} &nbsp; ${fo('L_D = [V_D|Q_D]')} &nbsp; ${fo('t_e = [V_S|Q_e]')}`, g: 'V_P = Massepolster in cm³, Q_D = Dosierstrom in cm³/mm, Q_e = Einspritzstrom in cm³/s' },
    { name: 'Projizierte Fläche', f: `${fo('A_p = n · A_pn + A_pa')} &nbsp; Rechenbuch: ${fo('A = n · A_p · 1,25')}`, g: 'A_pn = Fläche einer Kavität, A_pa = Fläche des Angusses in cm². Rechenbuch: Verteilerkanäle mit Faktor 1,15 … 1,30' },
    { name: 'Auftriebskraft und Zuhaltekraft', f: `${fo('F_A = p_W · A_p')} &nbsp; ${fo('F_Z = F_A · j')}`, g: 'p_W = Werkzeuginnendruck in bar (1 bar = 10 N/cm²), j = Sicherheitsfaktor. Tabellenbuch: F_Z ≥ F_A · j' },
    { name: 'Schichten beim 3D-Druck', f: fo('n = [h|s]'), g: 'h = Bauhöhe, s = Schichtdicke (etwa 0,02 … 0,1 mm), n aufrunden' },
  ],
  karten: [
    { id: 'giessen', title: 'Formen und Modelle', ziel: 'Du ordnest Urformen in die Hauptgruppen ein, benennst die Teile einer Sandform und kennst Modellwerkstoffe und Modellfarben.' },
    { id: 'schwindmass', title: 'Schwindmass, Formschräge, Rohgussmass', ziel: 'Du rechnest die Modelllänge mit dem Schwindmass, liest Formschrägen ab und bestimmst das Rohgussmass mit RMA und Gusstoleranz.', hilfreich: ['giessen'] },
    { id: 'verfahren', title: 'Giessverfahren', ziel: 'Du unterscheidest verlorene Formen und Dauerformen und wählst das passende Form- und Giessverfahren.', hilfreich: ['giessen'] },
    { id: 'gussfehler', title: 'Gussfehler', ziel: 'Du erkennst Lunker, Gasblasen, Schülpen, versetzten Guss, Schlacke und Spannungsrisse, nennst die Ursache und die Abhilfe.', hilfreich: ['giessen'] },
    { id: 'kunststoff', title: 'Kunststoffe formen', ziel: 'Du wählst Extrudieren, Blasen, Spritzgiessen oder Formpressen, kennst Extruder, Spritzgiessmaschine und den Spritzzyklus.' },
    { id: 'spritzzeit', title: 'Spritzgiessen: Schwindung und Kühlzeit', ziel: 'Du rechnest das Mass im Werkzeug, die Kühlzeit, die Nachdruckzeit und die Zykluszeit.', hilfreich: ['kunststoff'] },
    { id: 'spritzkraft', title: 'Spritzgiessen: Dosierung und Kräfte', ziel: 'Du rechnest Spritzvolumen, Spritzmasse, Dosierweg, projizierte Fläche, Auftriebs- und Zuhaltekraft.', hilfreich: ['kunststoff'] },
    { id: 'additiv', title: 'Additive Fertigung', ziel: 'Du erkennst Stereolithografie, FLM, 3D-Printing und Laserschmelzen, ordnest Rapid Prototyping, Tooling und Manufacturing zu und rechnest Schichten und Bauzeit.' },
  ],
  erkl: {
    lesen: [
      'Beige mit Punkten: Formsand. Braun: Kern. Weiss: Hohlraum für das Metall, grau: Gussstück.',
      'Orange gestrichelt: Teilungsebene zwischen Ober- und Unterkasten. Orange Pfeile und Balken: Bewegung und Zeit.',
      '<span class="cL">Blau</span> sind Längen und Masse: l, l_1, H, T, d.',
      '<span class="cF">Magenta</span> sind Kräfte: Auftriebskraft F_A und Zuhaltekraft F_Z.',
      'Dunkelblaue Bilder (Blueprint): Maschinen und Abläufe, z. B. Extruder, Spritzgiessmaschine, 3D-Drucker.',
    ],
    alltag: 'Wie Kuchen backen in einer Form: Der Teig ist flüssig, nimmt die Form an und wird fest. Beim Abkühlen wird er ein wenig kleiner.',
    falle: 'Modell kleiner statt grösser rechnen, S in mm statt in % einsetzen, bar nicht in N/cm² umrechnen (× 10), Sicherheit j teilen statt malnehmen, bei der Kühlzeit die Klammer vergessen.',
    test: 'Zuerst klären: Giessen (Metall) oder Spritzgiessen (Kunststoff)? Dann Formel ohne Zahlen, einsetzen mit Einheit, Resultat.',
  },
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
