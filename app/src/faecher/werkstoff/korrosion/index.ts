import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { ABWECHSLUNG } from './abwechslung';
import { AUFGABEN } from './aufgaben';

export const korrosion: Kapitel = {
  id: 'korrosion',
  title: 'Korrosion und Schadensanalyse',
  kurz: 'Sauerstoffkorrosion, Spannungsreihe, Korrosionsarten, Korrosionsschutz, Schadensursachen',
  formeln: [
    { name: 'Elektrochemische Korrosion', f: 'Metall + Elektrolyt + Sauerstoff', g: 'Schon ein dünner Feuchtigkeitsfilm genügt als Elektrolyt.' },
    { name: 'Spannung im galvanischen Element', f: 'U = E<sub>edel</sub> − E<sub>unedel</sub>', g: 'U in V, E = Normalpotenzial in V. Beispiel Zn/Cu: 0,34 V − (−0,76 V) = 1,10 V' },
    { name: 'Anode und Katode', f: 'unedler = Anode (löst sich auf) · edler = Katode', g: 'Spannungsreihe: links unedel (Mg −2,34 · Al −1,67 · Zn −0,76 · Fe −0,44), rechts edel (Cu +0,34 · Ag +0,80 · Au +1,42)' },
    { name: 'Passivierung', f: 'Oxidschicht → Metall verhält sich edler', g: 'z. B. Chrom, nichtrostender Stahl, Aluminium' },
    { name: 'Korrosionsarten', f: 'Fläche · Mulde · Lochfrass · Kontakt · Spalt · Belüftung · inter-/transkristallin · Spannungsriss', g: 'Lochfrass typisch bei nichtrostendem Stahl mit Chlorid' },
    { name: 'Katodischer Schutz', f: 'Bauteil = Katode', g: 'Opferanode (unedler, z. B. Mg) oder Fremdstrom (Bauteil am Minuspol)' },
    { name: 'Schadensanalyse', f: 'Schaden → Untersuchung → Ursache → Vermeidung', g: 'Hersteller: Konstruktion, Werkstoff · Betreiber: Wartung, Belastung' },
  ],
  karten: [
    { id: 'ursachen', title: 'Ursachen der Korrosion', ziel: 'Du erklärst die Sauerstoffkorrosion unter einem Wassertropfen und unterscheidest sie von der Hochtemperaturkorrosion.' },
    { id: 'element', title: 'Spannungsreihe und Korrosionselement', ziel: 'Du bestimmst mit der Spannungsreihe Anode und Katode und rechnest die Spannung im galvanischen Element.', hilfreich: ['ursachen'] },
    { id: 'arten', title: 'Korrosionsarten', ziel: 'Du erkennst die Korrosionsarten an Bild und Beschreibung und nennst ihre Ursache.', hilfreich: ['element'] },
    { id: 'schutz', title: 'Korrosionsschutz', ziel: 'Du wählst Werkstoff, Konstruktion, Beschichtung oder katodischen Schutz passend zur Situation.', hilfreich: ['element', 'arten'] },
    { id: 'schaden', title: 'Schadensanalyse', ziel: 'Du ordnest einem Schadensbild die Ursache und eine Massnahme zu.' },
  ],
  erkl: ERKL['korrosion'],
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
