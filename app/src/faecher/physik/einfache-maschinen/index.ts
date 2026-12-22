import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { eq, f, l, v as w } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { mitPrinzip } from './schritte';
import { AUFGABEN_ABWAERTS } from './abwaerts';
import { ABWECHSLUNG } from './abwechslung';
import { ARBEITSBUCH } from './arbeitsbuch';

// Formelzeichen wie Tabellenbuch Metall S. 36 (Einfache Maschinen): F_1, s_1 aufgewendet, F_2 bzw. F_G abgegeben,
// α Neigungswinkel der schiefen Ebene, β Neigungswinkel am Keil, P Gewindesteigung, l Hebellänge.
export const einfacheMaschinen: Kapitel = {
  id: 'maschinen',
  title: 'Einfache Maschinen, Flaschenzüge',
  kurz: 'Goldene Regel, Rollen, Flaschenzug, schiefe Ebene, Keil, Schraube',
  formeln: [
    { name: 'Einfache Maschinen (ohne Reibung)', f: eq(w('W_1') + ' = ' + w('W_2')) + ' &nbsp;·&nbsp; ' + eq(f('F_1') + ' · ' + l('s_1') + ' = ' + f('F_G') + ' · ' + l('h')), g: 'W_1 zugeführte, W_2 abgegebene Arbeit. Rechenbuch S. 91: F_1 · s_1 = F_2 · s_2. Was an Kraft gewonnen wird, geht an Weg verloren (goldene Regel). Im Kraft-Weg-Diagramm sind W_1 und W_2 zwei gleich grosse Rechtecke' },
    { name: 'Feste Rolle', f: eq(f('F_1') + ' = ' + f('F_G') + ' · ' + l('s_1') + ' = ' + l('h')), g: 'ändert nur die Richtung der Kraft (n = 1)' },
    { name: 'Flaschenzug', f: eq(f('F_1') + ' = ' + f('F_G') + ' : n · ' + l('s_1') + ' = n · ' + l('h')) + ' &nbsp;·&nbsp; ' + eq(w('W_2') + ' = ' + f('F_G') + ' · ' + l('h')), g: 'n = Anzahl der tragenden Seilstränge (ohne Zugseil), meist = Anzahl Rollen. Lose Rolle: n = 2. Rechenbuch S. 94 schreibt F = F_G : n und s = n · h (F Handkraft, s Kraftweg, h Lastweg). Schwere Unterflasche zur Last zählen' },
    { name: 'Flaschenzug mit Wirkungsgrad', f: eq(f('F_1') + ' = ' + f('F_G') + ' : (n · η)'), g: 'Mit Reibung braucht es mehr Kraft. η kleiner als 1' },
    { name: 'Schiefe Ebene', f: eq(f('F_1') + ' · ' + l('s_1') + ' = ' + f('F_G') + ' · ' + l('h')) + ' &nbsp;·&nbsp; ' + eq(f('F_1') + ' = ' + f('F_G') + ' · sin α'), g: 'F_1 parallel zur Ebene, s_1 = Länge der Ebene, h = Höhe, α = Neigungswinkel, ohne Reibung' },
    { name: 'Zerlegung auf der Schräge', f: eq(f('F_H') + ' = ' + f('F_G') + ' · sin α · ' + f('F_N') + ' = ' + f('F_G') + ' · cos α'), g: 'F_H = Hangabtriebskraft, F_N = Normalkraft' },
    { name: 'Schiefe Ebene mit Reibung (v = konst.)', f: eq('hinauf: ' + f('F_Z') + ' = ' + f('F_G') + ' · (μ · cos α + sin α)') + ' &nbsp;·&nbsp; ' + eq('hinunter: ' + f('F_Z') + ' = ' + f('F_G') + ' · (μ · cos α − sin α)'), g: 'F_R = μ · F_G · cos α zeigt immer gegen die Bewegung. Hinunter hilft F_H mit. Ist F_Z negativ, braucht es eine Bremskraft F_B = F_G · (sin α − μ · cos α). F_Z = 0 bei tan α = μ (Reibwinkel)' },
    { name: 'Arbeit und Leistung auf der Rampe (hinauf)', f: eq('W = ' + f('F_Z') + ' · ' + l('s') + ' = ' + f('F_G') + ' · ' + l('h') + ' + W_R') + ' &nbsp;·&nbsp; ' + eq('W_R = ' + f('F_R') + ' · ' + l('s')) + ' &nbsp;·&nbsp; ' + eq('P_Z = ' + f('F_Z') + ' · v'), g: 'W = zugeführte Arbeit, W_R = Reibarbeit (wird zu Wärme), F_G · h = Hubarbeit (Nutzen), η = F_G · h : W. P_Z = Zugleistung, v in m/s' },
    { name: 'Keil', f: eq(f('F_1') + ' · ' + l('s_1') + ' = ' + f('F_2') + ' · ' + l('h')) + ' &nbsp;·&nbsp; ' + eq(l('h') + ' = ' + l('s_1') + ' · tan β'), g: 'Schreibweise Tabellenbuch: h = Hub des Schiebers (= Weg s_2). Rechenbuch S. 91 (Stellkeil): F · s = F_G · h. β = Neigungswinkel, tan β = Neigung. Daraus F_2 = F_1 : tan β, ohne Reibung' },
    { name: 'Spaltkeil (zwei Wangen)', f: eq(f('F_N') + ' = F : (2 · sin(β : 2))') + ' &nbsp;·&nbsp; ' + eq('Selbsthemmung: tan(β : 2) &lt; μ_H'), g: 'F = Vorschubkraft, F_N = Normalkraft auf eine Wange, β = ganzer Keilwinkel, ohne Reibung. Selbsthemmung: Der Keil bleibt von selbst stecken' },
    { name: 'Schraubenflaschenzug', f: eq(f('F_1') + ' = ' + f('F_2') + ' · ' + l('d_2') + ' · z_1 : (2 · ' + l('d_1') + ' · z_2)'), g: 'F_1 = Kraft an der Haspelkette, F_2 = Last, d_1 = Haspelrad, d_2 = Kettennuss, z_1 = Gangzahl der Schnecke, z_2 = Zähne am Schneckenrad. Die 2 kommt von der losen Rolle. Ohne Reibung' },
    { name: 'Schraube (Bewegungsgewinde)', f: eq(f('F_1') + ' · 2 · π · ' + l('l') + ' = ' + f('F_2') + ' · ' + l('P')), g: 'für 1 volle Umdrehung: s_1 = 2 · π · l. l = Hebellänge, P = Gewindesteigung. Handrad mit Durchmesser d: 2 · π · l = π · d (Rechenbuch S. 93: F_1 · π · d = F_2 · P). Mit Reibung: mal η' },
  ],
  karten: [
    { id: 'rollen', title: 'Rollen und Flaschenzüge', ziel: 'Du zählst die tragenden Seilstränge, rechnest F_1 = F_G : n und s_1 = n · h und erklärst, warum die Arbeit gleich bleibt. Dazu der Schraubenflaschenzug.' },
    { id: 'ebene', title: 'Schiefe Ebene', ziel: 'Du rechnest F_1 · s_1 = F_G · h, zerlegst F_G in F_H und F_N und berücksichtigst die Reibung hinauf und hinunter (Bremskraft).', hilfreich: ['rollen'] },
    { id: 'keil', title: 'Keil', ziel: 'Du rechnest h = s_1 · tan β und F_2 = F_1 : tan β, Verluste mit η, die Kraft am Spaltkeil und die Selbsthemmung.', hilfreich: ['ebene'] },
    { id: 'schraube', title: 'Schraube und Spindel', ziel: 'Du rechnest F_1 · 2 · π · l = F_2 · P, setzt Hebellänge, Durchmesser und Hände richtig ein und rechnest mit dem Wirkungsgrad.', hilfreich: ['ebene'] },
  ],
  erkl: ERKL['maschinen'],
  aufgaben: [...mitPrinzip(AUFGABEN), ...AUFGABEN_ABWAERTS, ...ABWECHSLUNG, ...ARBEITSBUCH],
};
