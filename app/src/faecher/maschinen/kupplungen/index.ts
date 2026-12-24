// Kapitel «Kupplungen» nach Machine World Kap. 4.7 (Seiten von Elias, 10.12.2026).
import type { Kapitel } from '../../../core/types';
import { BEGRIFFE, ERKLAERUNG } from './extra';
import { eq, f, l, m, v } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { KLAUSUR } from './klausur';
import { ABWECHSLUNG } from './abwechslung';

export const kupplungen: Kapitel = {
  id: 'kupplungen',
  title: 'Kupplungen',
  kurz: 'Starre, drehstarre und elastische Kupplungen, Schaltkupplungen, Sicherheits-, Fliehkraft- und Freilaufkupplung, Strömungskupplung',
  formeln: [
    { name: 'Aufgabe', f: 'Drehmoment von Welle zu Welle übertragen', g: 'Zusätzlich: ausgleichen, dämpfen, schalten, bei Überlast trennen. Ohne Schlupf bleiben M und n gleich (i = 1)' },
    { name: 'Nicht schaltbar', f: 'starr · drehstarr · elastisch', g: 'Starr: Wellen müssen fluchten. Drehstarr: längs-, quer- oder winkelbeweglich, in Drehrichtung fest. Elastisch: dämpft Stösse' },
    { name: 'Schaltbar', f: 'fremd-, drehmoment-, drehzahl-, richtungsbetätigt', g: 'Schaltkupplung, Sicherheitskupplung, Fliehkraftkupplung, Freilaufkupplung' },
    { name: 'Einteilung nach FK (S. 467)', f: 'nicht schaltbar · schaltbar · für Sonderzwecke', g: 'Sonderzwecke: Sicherheitskupplungen (Brechbolzen, Rutsch-, Durchrast-, Schleppfehlerkupplung), Anlaufkupplungen, Freilaufkupplungen. Machine World teilt die schaltbaren nach dem Auslöser ein' },
    { name: 'Durchrastkupplung (FK S. 471)', f: 'Tellerfedern halten Kugeln im Sitz', g: 'Grenzdrehmoment mit Einstellmutter einstellen. Bei Überlast rasten die Kugeln aus, ein Sensor schaltet in 2 bis 3 ms ab. Rastet von selbst wieder ein' },
    { name: 'Formschlüssig schalten', f: 'Klauen, Zähne oder Bolzen greifen ineinander', g: 'Nur im Stillstand oder bei gleicher Drehzahl. Kein Schlupf' },
    { name: 'Kraftschlüssig schalten', f: 'Reibflächen werden aufeinander gepresst', g: 'Im Betrieb schaltbar. Scheiben-, Lamellen-, Kegelkupplung' },
    { name: 'Reibmoment', f: eq(`${m('M')} = µ · ${f('F_N')} · ${l('r_m')} · z`), g: 'z = Anzahl Reibflächen, r_m = mittlerer Reibradius in m' },
    { name: 'Drehmoment aus Leistung', f: eq(`${m('M')} = ${v('P')} : (2 · π · ${v('n')})`), g: 'P in W, n in 1/s. Kupplung auslegen: M_K = K · M mit Betriebsfaktor K' },
    { name: 'Brechbolzen', f: eq(`${m('M')} = τ_aB · S · ${l('r')}`), g: 'S = Querschnitt an der Kerbe in mm², r = Lochkreisradius, für einen Bolzen' },
    { name: 'Schlupf', f: eq(`s = (${v('n_1')} − ${v('n_2')}) : ${v('n_1')}`), g: 'Strömungskupplung. Verlustleistung P_V = s · P_1 wird zu Wärme' },
    { name: 'Anpresskraft der Lamellenkupplung', f: 'mechanisch · hydraulisch · elektrisch', g: 'Winkelhebel: feinfühlig. Drucköl: grosse Momente. Magnet: genau und fernbedienbar' },
  ],
  karten: [
    { id: 'grund', title: 'Aufgabe und Einteilung', ziel: 'Du erklärst, wozu eine Kupplung dient, und ordnest Kupplungen in Gruppen ein.' },
    { id: 'nicht', title: 'Nicht schaltbare Kupplungen', ziel: 'Du benennst starre, drehstarre und elastische Kupplungen am Bild und wählst bei Lagefehlern die passende.', hilfreich: ['grund'] },
    { id: 'schalt', title: 'Schaltkupplungen', ziel: 'Du erklärst Klauen-, Einscheiben- und Lamellenkupplung und wie sie geschaltet werden.', hilfreich: ['grund'] },
    { id: 'selbst', title: 'Kupplungen, die von selbst schalten', ziel: 'Du erklärst Rutsch-, Brechbolzen-, Fliehkraft-, Freilauf- und Strömungskupplung.', hilfreich: ['grund'] },
    { id: 'rechnen', title: 'Kupplungen rechnen', ziel: 'Du rechnest Reibmoment, Anpresskraft, Brechbolzen, Einschaltdrehzahl und Schlupf.', hilfreich: ['schalt', 'selbst'] },
    { id: 'klausur', title: 'Probeklausur Kupplungen (30 P)', ziel: 'Du löst eine Klausur wie beim Lehrer: Aufgabe und Einteilung, nicht schaltbare und schaltbare Kupplungen, spezielle Kupplungen und die Buchaufgaben nach Machine World 4.7.' },
  ],
  erkl: ERKLAERUNG,
  begriffe: BEGRIFFE,
  aufgaben: [...AUFGABEN, ...KLAUSUR, ...ABWECHSLUNG],
};
