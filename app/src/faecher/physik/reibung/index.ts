import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { RB } from './rb';
import { AUFGABEN_DURCHDREHEN } from './durchdrehen';
import { ABWECHSLUNG } from './abwechslung';
import { AP_REIBUNG } from './ap';

// Formelzeichen und Namen wie Tabellenbuch Metall S. 38 (Reibung). Das Buch schreibt μ für Haft- und Gleitreibungszahl,
// die App schreibt wie im Unterricht (Elias 16.12.2026) μ_H (Haften) und μ_G (Gleiten).

export const reibung: Kapitel = {
  id: 'reibung',
  title: 'Reibung',
  kurz: 'Haftreibung, Gleitreibung, Rollreibung, Schräge, Reibmoment',
  formeln: [
    { name: 'Reibungskraft bei Haft- und Gleitreibung', f: eq(f('F_R') + ' = μ · ' + f('F_N')), g: 'F_R in N, μ = Reibungszahl ohne Einheit, F_N = Normalkraft in N. μ hängt ab von Reibungsart, Schmierzustand, Werkstoffpaarung und Oberfläche' },
    { name: 'Normalkraft, waagrecht', f: eq(f('F_N') + ' = ' + f('F_G') + ' = m · g'), g: 'm in kg, g = 9,81 m/s²' },
    { name: 'Normalkraft, schiefe Ebene', f: eq(f('F_N') + ' = ' + f('F_G') + ' · cos α'), g: 'α = Neigungswinkel der Ebene' },
    { name: 'Hangabtriebskraft', f: eq(f('F_H') + ' = ' + f('F_G') + ' · sin α'), g: 'zieht den Körper die Schräge hinunter' },
    { name: 'Haften oder Gleiten', f: eq('μ_H > μ_G'), g: 'μ_H = Haftreibungszahl (Losreissen), μ_G = Gleitreibungszahl (Bewegung). So schreibt es der Unterricht. Fachkunde: μ_0 und μ_G. Im Tabellenbuch und Rechenbuch heissen beide nur μ, in den Spalten «Haftreibungszahl» und «Gleitreibungszahl»' },
    { name: 'Grenzwinkel', f: eq('tan α = μ_H'), g: 'Ab diesem Winkel beginnt der Körper zu rutschen' },
    { name: 'Reibungskraft bei Rollreibung', f: eq(f('F_R') + ' = f · ' + f('F_N') + ' : ' + l('r')), g: 'f = Rollreibungszahl in mm (Stahl/Stahl 0,5 mm), r = Radius in mm' },
    { name: 'Reibungsmoment', f: eq(m('M_R') + ' = ' + f('F_R') + ' · ' + l('r')), g: 'M_R in N·m, r = d : 2 in m. Bei n Reibflächen: mal n' },
    { name: 'Lamellenkupplung', f: eq(m('M_R') + ' = z · μ · ' + f('F_N') + ' · ' + l('d_m') + ' : 2'), g: 'z = Anzahl Reibflächen = Innenlamellen × 2. d_m = mittlerer Reibdurchmesser. Hebelarm ist der Radius, nie der Durchmesser' },
    { name: 'Antriebsrad: Grenze Durchdrehen', f: eq(m('M') + ' = μ_H · ' + f('F_N') + ' · ' + l('d') + ' : 2') + ' · ' + eq('a_max = Σ' + f('F_R0') + ' : m'), g: 'F_N = Last auf einem Antriebsrad. Nur die Antriebsräder schieben das Fahrzeug' },
  ],
  karten: [
    { id: 'gleiten', title: 'Haft- und Gleitreibung', ziel: 'Du rechnest F_R = μ · F_N, liest μ aus der Tabelle (Haften/Gleiten, trocken/geschmiert) und zählst die Reibflächen.' },
    { id: 'schraege', title: 'Reibung auf der Schräge', ziel: 'Du zerlegst F_G in F_H und F_N und rechnest damit Reibung, Grenzwinkel und Sicherheit.', hilfreich: ['gleiten'] },
    { id: 'moment', title: 'Reibung an Dreh- und Gleitteilen', ziel: 'Du rechnest das Reibungsmoment M_R = F_R · r an Kupplung, Bremse und Gleitlager mit Radius und Anzahl Reibflächen.', hilfreich: ['gleiten'] },
    { id: 'durchdrehen', title: 'Rad dreht durch, Lamellenkupplung', ziel: 'Du zählst Reibflächen, rechnest das Reibmoment mit dem Radius, holst μ aus dem Tabellenbuch und verbindest Reibung, Moment und F = m · a am Antriebsrad.', hilfreich: ['gleiten', 'moment'] },
    { id: 'rollen', title: 'Rollreibung und Wälzführungen', ziel: 'Du rechnest F_R = f · F_N : r und vergleichst Rollen mit Gleiten.', hilfreich: ['gleiten'] },
  ],
  erkl: ERKL['reibung'],
  aufgaben: [...AUFGABEN, ...RB, ...AUFGABEN_DURCHDREHEN, ...ABWECHSLUNG, ...AP_REIBUNG],
};
