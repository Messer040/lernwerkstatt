import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';

export const einheiten: Kapitel = {
  id: 'einheiten',
  title: 'Einheiten umrechnen',
  kurz: 'Länge, Fläche, Zeit, Kraft, Moment, Druck, Geschwindigkeit, Arbeit, Leistung',
  formeln: [
    { name: 'Länge', f: '1 m = 1000 mm', g: 'mm : 1000 = m' },
    { name: 'Fläche', f: '1 cm² = 100 mm² · 1 m² = 1 000 000 mm²', g: 'Faktor im Quadrat' },
    { name: 'Kraft', f: '1 kN = 1000 N · F_G = m · g', g: 'kg · 9,81 = N' },
    { name: 'Drehmoment', f: '1 Nm = 1 N · 1 m', g: 'N · mm : 1000 = Nm' },
    { name: 'Druck', f: '1 bar = 0,1 N/mm² = 10 N/cm²', g: 'bar : 10 = N/mm²' },
    { name: 'Geschwindigkeit', f: '1 m/s = 3,6 km/h', g: 'km/h : 3,6 = m/s' },
    { name: 'Arbeit, Energie', f: '1 J = 1 Nm = 1 Ws', g: 'kWh = kW · h' },
    { name: 'Leistung', f: '1 W = 1 J/s', g: 'kW · 1000 = W' },
  ],
  karten: [
    { id: 'grund', title: 'Länge, Fläche, Zeit', ziel: 'Du rechnest mm, m, mm², m², min und s sicher um.' },
    { id: 'mech', title: 'Kraft, Moment, Druck', ziel: 'Du rechnest kN, Nm und bar richtig um und findest Einheitenfehler.', hilfreich: ['grund'] },
    { id: 'energie', title: 'Geschwindigkeit, Arbeit, Leistung', ziel: 'Du rechnest km/h, J, kWh und kW um.', hilfreich: ['grund'] },
  ],
  begriffe: [
    { wort: 'Newtonmeter (Nm)', erkl: 'Einheit für Drehmoment und Arbeit: 1 N mal 1 m.', frage: 'Welche Einheit hat ein Drehmoment?' },
    { wort: 'bar', erkl: 'Druckeinheit: 1 bar = 0,1 N/mm² = 10 N/cm².', frage: 'Welche Druckeinheit entspricht 0,1 N/mm²?' },
    { wort: 'Kilowattstunde (kWh)', erkl: 'Energie: 1 kW während 1 h.', frage: 'Welche Einheit steht auf der Stromrechnung für die Energie?' },
  ],
  erkl: ERKL['einheiten'],
  aufgaben: AUFGABEN,
};
