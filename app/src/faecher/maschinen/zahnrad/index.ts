import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_MW } from './mw/aufgaben';
import { AUFGABEN_RB } from './rb/aufgaben';
import { AUFGABEN_TB } from './tb/aufgaben';
import { KLAUSUR } from './klausur';
import { PROBETEST } from './probetest';
import { ABWECHSLUNG } from './abwechslung';

// Formeln wie in der Tabelle aus dem Unterricht (Kopfspiel c = 0,25 · m) und wie TB S. 266–267 / RB S. 172–175 (Kopfspiel c = 0,1 … 0,3 · m).
export const zahnrad: Kapitel = {
  id: 'zahnrad',
  title: 'Zahnräder: Masse berechnen',
  kurz: 'Modul, Teilung, Kopf- und Fusskreis, Achsabstand, Innen- und Schrägverzahnung (m_n, m_t), Kegelrad, Schneckentrieb, Axialkraft, Zahnflanken',
  formeln: [
    { name: 'Zahnteilung', f: eq(l('p') + ' = π · m'), g: 'p = Teilung in mm, m = Modul in mm' },
    { name: 'Modul', f: eq('m = ' + l('p') + ' : π = ' + l('d') + ' : z'), g: 'z = Zähnezahl. Der Modul ist genormt (Modulreihe)' },
    { name: 'Zahnkopfhöhe', f: eq(l('h_a') + ' = 1 · m'), g: 'vom Teilkreis bis zum Zahnkopf' },
    { name: 'Zahnfusshöhe', f: eq(l('h_f') + ' = m + c = 1,25 · m'), g: 'vom Teilkreis bis zum Zahnfuss. 1,25 · m gilt für c = 0,25 · m' },
    { name: 'Zahnhöhe', f: eq(l('h') + ' = h_a + h_f = 2 · m + c = 2,25 · m'), g: '' },
    { name: 'Teilkreisdurchmesser', f: eq(l('d') + ' = m · z'), g: 'd in mm' },
    { name: 'Kopfkreisdurchmesser', f: eq(l('d_a') + ' = d + 2 · h_a = d + 2 · m = m · (z + 2)'), g: 'aussen, mit dem Messschieber messbar' },
    { name: 'Kopfspiel', f: eq(l('c') + ' = h_f − h_a = 1,25 · m − 1 · m = 0,25 · m'), g: 'Luft zwischen Zahnkopf und Zahnfuss des Gegenrades. Unterricht: 0,25 · m. Buch (TB S. 266, RB S. 172): c = 0,1 · m bis 0,3 · m, häufig 0,167 · m; dann d_f = d − 2 · (m + c)' },
    { name: 'Fusskreisdurchmesser', f: eq(l('d_f') + ' = d − 2 · h_f = d − 2 · 1,25 · m = m · (z − 2,5)'), g: '' },
    { name: 'Achsabstand', f: eq(l('a') + ' = (d_1 + d_2) : 2 = m · (z_1 + z_2) : 2'), g: 'Räder im Eingriff haben denselben Modul' },
    { name: 'Achsabstand bei Innenverzahnung', f: eq(l('a') + ' = (d_2 − d_1) : 2 = m · (z_2 − z_1) : 2'), g: 'Ritzel innen im Hohlrad, beide drehen gleich herum' },
    { name: 'Innenverzahnung: Kopf- und Fusskreis', f: eq(l('d_a') + ' = d − 2 · m') + ' · ' + eq(l('d_f') + ' = d + 2 · (m + c)'), g: 'Hohlrad: Vorzeichen umgekehrt, d_a < d < d_f (TB S. 266)' },
    { name: 'Stirnmodul (schräg)', f: eq(l('m_t') + ' = ' + l('m_n') + ' : cos β'), g: 'm_n = Normalmodul (Werkzeug, genormt), β = Schrägungswinkel, meist 8° bis 25° (TB S. 267)' },
    { name: 'Stirnteilung, Normalteilung', f: eq(l('p_t') + ' = π · ' + l('m_t')) + ' · ' + eq(l('p_n') + ' = π · ' + l('m_n')), g: 'p_t quer zur Achse gemessen, p_n senkrecht zum Zahn' },
    { name: 'Schrägverzahnung: Durchmesser', f: eq(l('d') + ' = ' + l('m_t') + ' · z') + ' · ' + eq(l('d_a') + ' = d + 2 · ' + l('m_n')), g: 'Zahnhöhen (h_a, h_f, h, c) wie gerade, aber mit m_n' },
    { name: 'Achsabstand schrägverzahnt', f: eq(l('a') + ' = ' + l('m_t') + ' · (z_1 + z_2) : 2'), g: 'm_t einsetzen, nicht m_n. Ein Rad rechts-, das andere linkssteigend, gleiches β' },
    { name: 'Axialkraft bei schrägen Zähnen', f: eq(f('F_a') + ' = ' + f('F_u') + ' · tan β'), g: 'F_u = Umfangskraft in N, β = Schrägungswinkel' },
    { name: 'Kegelrad: Teilkegelwinkel', f: eq('tan δ_1 = z_1 : z_2') + ' · ' + eq('Σ = δ_1 + δ_2'), g: 'Achsenwinkel Σ meist 90° (TB S. 268)' },
    { name: 'Kegelrad: Kopfkreis', f: eq(l('d_a') + ' = d + 2 · m · cos δ'), g: 'd = m · z an der Aussenkante. Der äussere Modul ist der genormte Modul (TB S. 268)' },
    { name: 'Kegelrad: Kopfkegelwinkel', f: eq('tan γ_1 = (z_1 + 2 · cos δ_1) : (z_2 − 2 · sin δ_1)'), g: 'Winkel für das Drehen des Rohlings (TB S. 268)' },
    { name: 'Schnecke', f: eq(l('p_x') + ' = π · m') + ' · ' + eq(l('p_z') + ' = p_x · z_1') + ' · ' + eq(l('d_a1') + ' = d_1 + 2 · m'), g: 'p_x = Axialteilung, p_z = Steigungshöhe, z_1 = Gangzahl, d_1 = Nennmass (TB S. 268)' },
    { name: 'Schneckenrad', f: eq(l('d_a2') + ' = m · z_2 + 2 · m') + ' · ' + eq(l('d_A') + ' ≈ d_a2 + m') + ' · ' + eq(l('r_k') + ' = d_1 : 2 − m'), g: 'd_A = Aussendurchmesser, r_k = Kopfkehlhalbmesser. Achsabstand wie bei Stirnrädern (TB S. 268)' },
  ],
  karten: [
    { id: 'grund', title: 'Modul, Teilkreis, Teilung', ziel: 'Du rechnest mit d = m · z und p = π · m und stellst nach m oder z um.' },
    { id: 'kreise', title: 'Kopfkreis, Fusskreis, Zahnhöhe', ziel: 'Du rechnest h_a, h_f, h, c, d_a und d_f und bestimmst den Modul aus einem gemessenen Kopfkreis.', hilfreich: ['grund'] },
    { id: 'paar', title: 'Radpaar und Achsabstand', ziel: 'Du rechnest den Achsabstand und stellst nach einer Zähnezahl um.', hilfreich: ['grund'] },
    { id: 'pruefen', title: 'Fehler und Plausibilität', ziel: 'Du erkennst vergessenes Kopfspiel, verwechselte Kreise und Masse, die nicht zusammenpassen.', hilfreich: ['kreise'] },
    { id: 'schraeg', title: 'Schrägverzahnung: m_n und m_t', ziel: 'Du rechnest m_t, p_t, d, d_a, d_f und den Achsabstand schräger Stirnräder und weisst, wo m_n und wo m_t hingehört.', hilfreich: ['kreise', 'paar'] },
    { id: 'kegelschnecke', title: 'Kegelrad und Schneckentrieb', ziel: 'Du rechnest Teilkegelwinkel, Kopfkegelwinkel und Kopfkreis am Kegelrad und alle Masse von Schnecke und Schneckenrad.', hilfreich: ['kreise', 'paar'] },
    { id: 'verzahnung', title: 'Verzahnungsarten und Axialkraft', ziel: 'Du erkennst gerade, schräge, pfeil- und bogenverzahnte Räder und weisst, welche leise laufen und welche eine Axialkraft erzeugen.' },
    { id: 'flanken', title: 'Eigenschaften und Zahnflanken', ziel: 'Du nennst Vor- und Nachteile von Zahnrädern und erklärst, wie Evolvente und Zykloide entstehen.' },
    { id: 'klausur', title: 'Probeklausur Zahnräder (30 P)', ziel: 'Du löst eine Klausur wie beim Lehrer: Grundformen, Begriffe, Verzahnungsarten, Flanken und Rechnen nach Machine World 4.5.' },
  ],
  erkl: { ...ERKL['zahnrad'], lesen: [...ERKL['zahnrad'].lesen, `${f('Magenta')}: Kräfte am Zahn und der Berührpunkt der Teilkreise.`] },
  aufgaben: [...AUFGABEN, ...AUFGABEN_MW, ...AUFGABEN_RB, ...AUFGABEN_TB, ...KLAUSUR, ...PROBETEST, ...ABWECHSLUNG],
};
