// Karte «Fehlerstrom rechnen» (sb6–sb10). Rechenkern als eigene Funktionen, geprüft in tests/stoerungssuche-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m, v } from '../../../core/text';
import { erst } from '../../../core/erst';
import { pick } from '../../../core/zahl';
import { RHO_TB } from '../../elektro/grundgroessen/stoffwerte';
import * as B from './bilder';
import { AL, N, W, folgen, fmt, z3 } from './hilfe';

/** Kurzschlussstrom: nur kleine Widerstände in Reihe (V, Ω → A). */
export const iK = (U: number, ...R: number[]) => U / R.reduce((a, b) => a + b, 0);
/** Kabel hin und zurück (m, mm² → Ω). */
export const rKabel = (L: number, A: number) => (RHO_TB.Cu * 2 * L) / A;
/** Windungsschluss: Anteil x der Wicklung überbrückt, Übergangswiderstand RU parallel dazu (0 = satt). */
export function windung(U: number, I0: number, x: number, RU = 0) {
  const R = U / I0, heil = R * (1 - x), kurz = R * x, par = RU ? (kurz * RU) / (kurz + RU) : 0, Rges = heil + par, I = U / Rges, UK = I * par;
  return { R, heil, kurz, par, Rges, I, UK, PK: RU ? UK ** 2 / RU : 0, P: U * I, P0: U * I0 };
}
export const ANTEIL: Record<number, string> = { 1: 'ein Sechstel', 2: 'ein Drittel', 3: 'die Hälfte' };

export interface P6 { U: number; Ri: number; RL: number; RU: number; o: number[][] }
export interface P7 { I0: number; L: number; A: number; g: number; o: number[][] }
export interface P8 { U: number; I0: number; t: number; o: number[][] }
export interface P9 { U: number; I0: number; t: number; RU: number }
export interface P10 { I: number; R: number; k: number; o: number[][] }

export const RECHNEN: Task[] = [
  task<P6>({
    id: 'sb6', karte: 'rechnen', stufe: 1, familie: 'rechnen', src: AL('115, Tabelle'), title: 'Kurzschluss am Bleiakku',
    gen: erst({ U: 12, Ri: 20, RL: 15, RU: 5, o: [[1, 0, 2, 3, 4]] }, () => ({ U: pick([12, 24]), Ri: pick([10, 16, 20, 25, 40]), RL: pick([12, 15, 18, 30]), RU: pick([5, 8, 10]), o: folgen(1) })),
    draw: (p) => B.kurzKreis({ U: `U_0 = ${p.U} V`, r: [['R_i', `${p.Ri} mΩ`], ['R_L', `${p.RL} mΩ`], ['R_F', `${p.RU} mΩ`]], I: 'I_K = ?' }),
    text: (p) => `Der Bleiakku eines Hubwagens hat ${l(`U_0 = ${p.U} V`)} und den Innenwiderstand R_i = ${p.Ri} mΩ. a) Ein Schraubenschlüssel fällt auf die Pole. Wie gross ist der Strom beim satten Kurzschluss (Übergangswiderstand 0 Ω)? b) Beim zweiten Fall ist das Kabel vorne durchgescheuert. Im Kreis liegen auch das Kabel mit R_L = ${p.RL} mΩ und der Übergang am Fehlerort mit R_F = ${p.RU} mΩ (Bild).<br><b>Warnung:</b> Akkupole nie überbrücken. Ein Werkzeug glüht sofort, der Akku kann platzen und Säure spritzen.`,
    asks: (p) => [N('a) I_K an den Polen', 'A', iK(p.U, p.Ri / 1000)), N('b) I_K am Kabelende', 'A', iK(p.U, (p.Ri + p.RL + p.RU) / 1000)),
      W('c) Was begrenzt den Strom beim Kurzschluss?', p.o[0], 'nur die kleinen Widerstände im Kreis', [['nur die Kapazität des Akkus in Ah', 'Die Kapazität sagt, wie lange der Akku liefert, nicht wie gross der Strom wird.'], ['nur der Nennstrom des Verbrauchers', 'Der Verbraucher liegt nicht mehr im Kreis.'], ['nichts, der Strom ist unendlich gross', 'Quelle, Leitung und Fehlerort haben immer etwas Widerstand.']])],
    fehler: (p) => [{ ask: 0, v: p.U / p.Ri, msg: '1 mΩ = 0,001 Ω. Rechne zuerst in Ohm um.' }, { ask: 1, v: iK(p.U, (p.RL + p.RU) / 1000), msg: 'Der Innenwiderstand R_i liegt auch im Kreis.' }, { ask: 1, v: p.U / (p.Ri + p.RL + p.RU), msg: '1 mΩ = 0,001 Ω. Rechne zuerst in Ohm um.' }],
    tipps: () => ['Beim Kurzschluss fehlt der Verbraucher. Übrig bleiben kleine Widerstände in Reihe.', 'Zuerst mΩ in Ω umrechnen: durch 1000 teilen.', 'I_K = U_0 : (R_i + R_L + R_F). Bei a) nur R_i.'],
    loesung: (p) => { const R = p.Ri + p.RL + p.RU; return [
      eq('I_K = U_0 : (R_i + R_L + R_F)'),
      `a) ${eq(`${m('I_K')} = ${p.U} V : ${fmt(p.Ri / 1000, 3)} Ω = ${m(z3(iK(p.U, p.Ri / 1000)) + ' A')}`)}`,
      `b) R = ${p.Ri} mΩ + ${p.RL} mΩ + ${p.RU} mΩ = ${R} mΩ = ${fmt(R / 1000, 3)} Ω`,
      eq(`${m('I_K')} = ${p.U} V : ${fmt(R / 1000, 3)} Ω = ${m(z3(iK(p.U, R / 1000)) + ' A')}`),
      'c) Nur Innenwiderstand, Leitung und Übergang begrenzen den Strom. Darum gehört eine Sicherung nahe an den Akku.']; },
    loesungsbild: (p) => B.kurzKreis({ U: `U_0 = ${p.U} V`, r: [['R_i', `${p.Ri} mΩ`], ['R_L', `${p.RL} mΩ`], ['R_F', `${p.RU} mΩ`]], I: `I_K = ${z3(iK(p.U, (p.Ri + p.RL + p.RU) / 1000))} A` }),
  }),

  task<P7>({
    id: 'sb7', karte: 'rechnen', stufe: 3, familie: 'kette', knobel: true, src: AL('115, Tabelle'), title: 'Langes Kabel: Löst der Automat noch sofort aus?',
    gen: erst({ I0: 500, L: 50, A: 1.5, g: 80, o: [[1, 0, 2, 3, 4]] }, () => ({ I0: pick([300, 400, 500]), L: pick([25, 50, 80, 120]), A: 1.5, g: pick([80, 160]), o: folgen(1) })),
    draw: (p) => B.kurzKreis({ ac: true, U: '230 V', r: [['R_i', '?'], ['R_L', `${p.L} m · 1,5 mm²`]], I: 'I_K = ?' }),
    text: (p) => `An einer Steckdose (${l('U = 230 V')}) beträgt der Kurzschlussstrom ${m(p.I0 + ' A')}. Jemand steckt eine Kabelrolle mit ${p.L} m Kupferleitung und 1,5 mm² ein. Am Ende des Kabels gibt es einen satten Kurzschluss. Der Leitungsschutzschalter 16 A löst erst ab dem ${p.g / 16}-fachen Nennstrom, also ab ${p.g} A, sofort (magnetisch) aus. ρ = 0,0179 Ω · mm²/m.<br><b>Warnung:</b> 230 V sind lebensgefährlich. Solche Messungen macht nur die Elektrofachperson. Du rechnest hier nur.`,
    asks: (p) => { const Ri = 230 / p.I0, R = rKabel(p.L, p.A), I = iK(230, Ri, R); return [N('a) Innenwiderstand R_i des Netzes', 'Ω', Ri), N('b) R_L des Kabels', 'Ω', R), N('c) I_K am Kabelende', 'A', I),
      I >= p.g ? W('d) Leitungsschutzschalter', p.o[0], 'löst sofort aus', [['löst erst verzögert aus', `${z3(I)} A ist mehr als ${p.g} A.`], ['löst gar nie aus', `${z3(I)} A liegt weit über 16 A.`]]) : W('d) Leitungsschutzschalter', p.o[0], 'löst erst verzögert aus', [['löst sofort aus', `${z3(I)} A ist weniger als ${p.g} A.`], ['löst gar nie aus', `${z3(I)} A liegt über 16 A. Das Bimetall löst nach einigen Sekunden aus.`]])]; },
    fehler: (p) => { const Ri = 230 / p.I0, R = rKabel(p.L, p.A); return [{ ask: 1, v: R / 2, msg: 'Der Strom fliesst hin und zurück. Rechne mit der doppelten Länge.' }, { ask: 2, v: 230 / R, msg: 'Der Innenwiderstand des Netzes liegt in Reihe zum Kabel.' }, { ask: 2, v: iK(230, Ri, R / 2), msg: 'Kabel hin und zurück: doppelte Länge.' }]; },
    tipps: () => ['Direkt an der Steckdose begrenzt nur R_i den Strom. So findest du R_i.', 'Kabel: R_L = ρ · 2 · l : A, denn der Strom fliesst hin und zurück.', 'R_i und R_L liegen in Reihe: I_K = U : (R_i + R_L). Dann mit der Auslösegrenze vergleichen.'],
    loesung: (p) => { const Ri = 230 / p.I0, R = rKabel(p.L, p.A), I = iK(230, Ri, R); return [
      `a) ${eq('R_i = U : I_K')} ${eq(`R_i = 230 V : ${p.I0} A = ${z3(Ri)} Ω`)}`,
      `b) ${eq('R_L = ρ · 2 · l : A')} ${eq(`R_L = 0,0179 Ω · mm²/m · 2 · ${p.L} m : 1,5 mm² = ${z3(R)} Ω`)}`,
      `c) ${eq('I_K = U : (R_i + R_L)')} ${eq(`${m('I_K')} = 230 V : (${z3(Ri)} Ω + ${z3(R)} Ω) = ${m(z3(I) + ' A')}`)}`,
      I >= p.g ? `d) ${z3(I)} A > ${p.g} A: Der Magnet löst sofort aus.` : `d) ${z3(I)} A < ${p.g} A: Der Magnet löst nicht aus. Erst das Bimetall schaltet nach einiger Zeit ab. Bis dann wird das Kabel sehr heiss.`,
      'Merke: Je länger und dünner das Kabel, desto kleiner der Kurzschlussstrom. Darum sind lange Verlängerungen heikel.']; },
    loesungsbild: (p) => B.kurzKreis({ ac: true, U: '230 V', r: [['R_i', `${z3(230 / p.I0)} Ω`], ['R_L', `${z3(rKabel(p.L, p.A))} Ω`]], I: `I_K = ${z3(iK(230, 230 / p.I0, rKabel(p.L, p.A)))} A` }),
  }),

  task<P8>({
    id: 'sb8', karte: 'rechnen', stufe: 2, familie: 'rechnen', src: AL('116–117'), title: 'Schützspule mit Windungsschluss',
    gen: erst({ U: 24, I0: 0.5, t: 2, o: [[1, 0, 2, 3, 4]] }, () => { const [U, I0] = pick([[24, 0.4], [24, 0.25], [48, 0.2], [24, 0.6], [12, 0.5]]); return { U, I0, t: pick([1, 2, 3]), o: folgen(1) }; }),
    draw: (p) => B.wicklung({ teil: p.t, unten: 'überbrückt', oben: 'heil' }),
    text: (p) => `Eine Schützspule trägt das Schild ${l(p.U + ' V DC')} / ${m(fmt(p.I0) + ' A')}. Die Isolation ist durchgescheuert. ${ANTEIL[p.t][0].toUpperCase() + ANTEIL[p.t].slice(1)} der Wicklung ist satt kurzgeschlossen (Übergangswiderstand 0 Ω). Der Widerstand verteilt sich gleichmässig auf alle Windungen. Vor der Spule sitzt eine Sicherung 2 A.`,
    asks: (p) => { const w = windung(p.U, p.I0, p.t / 6); return [N('a) R der heilen Spule', 'Ω', w.R), N('b) R mit Windungsschluss', 'Ω', w.Rges), N('c) Strom I mit Windungsschluss', 'A', w.I),
      W('d) Was passiert in der Praxis?', p.o[0], 'Die Spule wird zu heiss, die Sicherung hält', [['Die Spule bleibt kühl, die Sicherung löst aus', `${z3(w.I)} A ist weniger als 2 A. Die Sicherung hält.`], ['Die Spule bleibt stromlos, das Schütz fällt ab', 'Der Kreis ist geschlossen, es fliesst sogar mehr Strom.'], ['Die Spule arbeitet normal, nichts ändert sich', `Die Leistung steigt von ${z3(w.P0)} W auf ${z3(w.P)} W.`]])]; },
    fehler: (p) => { const w = windung(p.U, p.I0, p.t / 6); return [...(p.t === 3 ? [] : [{ ask: 1, v: w.kurz, msg: 'Das ist der überbrückte Teil. Der Strom fliesst durch den heilen Rest.' }]), { ask: 2, v: p.I0, msg: 'Das ist der Strom der heilen Spule. Mit weniger Widerstand fliesst mehr.' }]; },
    tipps: () => ['Zuerst der heile Widerstand aus dem Typenschild: R = U : I.', 'Der überbrückte Teil hat 0 Ω. Es bleibt nur der heile Anteil der Wicklung.', 'Neuer Strom: I = U : R_neu. Weniger Widerstand, mehr Strom.'],
    loesung: (p) => { const w = windung(p.U, p.I0, p.t / 6); const a = `${6 - p.t}/6`; return [
      `a) ${eq('R = U : I')} ${eq(`R = ${p.U} V : ${fmt(p.I0)} A = ${z3(w.R)} Ω`)}`, `b) Übrig bleiben ${a} der Wicklung: ${eq(`R_neu = ${a} · ${z3(w.R)} Ω = ${z3(w.Rges)} Ω`)}`,
      `c) ${eq(`${m('I')} = ${p.U} V : ${z3(w.Rges)} Ω = ${m(z3(w.I) + ' A')}`)}`,
      `d) ${eq('P = U · I')} Vorher ${z3(w.P0)} W, jetzt ${v(z3(w.P) + ' W')}. Die Spule wird zu heiss, weitere Isolation schmilzt. ${z3(w.I)} A sind aber weniger als 2 A: Die Sicherung merkt nichts.`]; },
    loesungsbild: (p) => { const w = windung(p.U, p.I0, p.t / 6); return B.wicklung({ teil: p.t, unten: '0 Ω', oben: `${z3(w.Rges)} Ω`, I: `I = ${z3(w.I)} A` }); },
  }),

  task<P9>({
    id: 'sb9', karte: 'rechnen', stufe: 3, familie: 'kette', knobel: true, src: AL('117, Aufgabe 9 (richtig gerechnet)'), title: 'Wie heiss wird die Fehlerstelle?',
    gen: erst({ U: 24, I0: 0.5, t: 2, RU: 2 }, () => { const [U, I0] = pick([[24, 0.5], [24, 0.4], [48, 0.5], [24, 0.8]]); return { U, I0, t: pick([1, 2, 3]), RU: pick([2, 4, 5]) }; }),
    draw: (p) => B.wicklung({ teil: p.t, RU: `R_F = ${p.RU} Ω`, unten: 'überbrückt', oben: 'heil' }),
    text: (p) => `Schützspule ${l(p.U + ' V DC')} / ${m(fmt(p.I0) + ' A')}. ${ANTEIL[p.t][0].toUpperCase() + ANTEIL[p.t].slice(1)} der Wicklung ist überbrückt. Die Fehlerstelle ist aber nicht satt: Sie hat den Übergangswiderstand R_F = ${p.RU} Ω. Er liegt <b>parallel</b> zum überbrückten Teil. Wie viel Wärmeleistung entsteht an der Fehlerstelle?<br>Tipp: Zeichne zuerst die Ersatzschaltung.`,
    asks: (p) => { const w = windung(p.U, p.I0, p.t / 6, p.RU); return [N('a) Gesamtwiderstand R_ges', 'Ω', w.Rges), N('b) Strom I', 'A', w.I), N('c) Spannung U_F an der Fehlerstelle', 'V', w.UK, { d: 2 }), N('d) Leistung P_F an der Fehlerstelle', 'W', w.PK, { d: 3, tol: 0.02 })]; },
    fehler: (p) => { const w = windung(p.U, p.I0, p.t / 6, p.RU); return [{ ask: 0, v: w.R + p.RU, msg: 'R_F liegt nicht in Reihe zur ganzen Spule, sondern parallel zum überbrückten Teil.' }, { ask: 3, v: w.P, msg: 'Das ist die Leistung der ganzen Spule. Gefragt ist nur die Fehlerstelle.' }, { ask: 3, v: w.I ** 2 * w.par, msg: 'Das ist R_F und überbrückter Teil zusammen. Rechne mit U_F² : R_F.' }].filter((x) => x.ask !== 3 || Math.abs(x.v - w.PK) > 0.03 * w.PK); },
    tipps: () => ['Teile die Spule in zwei Widerstände: heiler Teil und überbrückter Teil.', 'Überbrückter Teil parallel zu R_F, dazu der heile Teil in Reihe.', 'I = U : R_ges, dann U_F = I · R_parallel und P_F = U_F² : R_F.'],
    loesung: (p) => { const w = windung(p.U, p.I0, p.t / 6, p.RU); return [
      `Heile Spule: ${eq('R = U : I_0')} ${eq(`R = ${p.U} V : ${fmt(p.I0)} A = ${z3(w.R)} Ω`)} Davon heil ${z3(w.heil)} Ω, überbrückt ${z3(w.kurz)} Ω.`,
      `a) ${eq('R_ges = R_h + R_k · R_F : (R_k + R_F)')} ${eq(`R_ges = ${z3(w.heil)} Ω + ${z3(w.par)} Ω = ${fmt(w.Rges, 2)} Ω`)}`,
      `b) ${eq(`${m('I')} = ${p.U} V : ${fmt(w.Rges, 2)} Ω = ${m(fmt(w.I, 3) + ' A')}`)}`, `c) ${eq(`${f('U_F')} = I · R_p = ${fmt(w.I, 3)} A · ${z3(w.par)} Ω = ${f(fmt(w.UK, 2) + ' V')}`)}`,
      `d) ${eq('P_F = U_F² : R_F')} ${eq(`${v('P_F')} = (${fmt(w.UK, 2)} V)² : ${p.RU} Ω = ${v(fmt(w.PK, 3) + ' W')}`)}`,
      `Das klingt nach wenig. Es sitzt aber auf einem winzigen Punkt und brennt die Isolation weiter durch. Die ganze Spule nimmt ${z3(w.P)} W statt ${z3(w.P0)} W auf.`]; },
    loesungsbild: (p) => { const w = windung(p.U, p.I0, p.t / 6, p.RU); return B.ersatz({ heil: `${z3(w.heil)} Ω`, kurz: `${z3(w.kurz)} Ω`, RU: `${p.RU} Ω`, U: `${p.U} V`, I: `I = ${fmt(w.I, 3)} A`, Uk: `U_F = ${fmt(w.UK, 2)} V` }); },
  }),

  task<P10>({
    id: 'sb10', karte: 'rechnen', stufe: 2, familie: 'waswaere', src: AL('118'), title: 'Die Klemme wird heiss',
    gen: () => ({ I: pick([10, 12, 16, 20, 25]), R: pick([20, 40, 50, 60, 80]), k: pick([2, 3, 0.5]), o: folgen(2) }),
    draw: (p) => B.klemme({ RU: `R_K = ${p.R} mΩ`, I: `I = ${p.I} A`, heiss: true }),
    text: (p) => `Eine Klemmschraube ist nicht fest angezogen. Der Übergangswiderstand beträgt R_K = ${p.R} mΩ. Es fliessen ${m(`I = ${p.I} A`)}. a) Welche Spannung geht an der Klemme verloren? b) Welche Wärmeleistung entsteht dort? c) Was ist, wenn der Strom ${p.k === 0.5 ? 'nur noch halb' : `${p.k}-mal`} so gross ist?`,
    asks: (p) => { const s = p.k === 0.5 ? 'ein Viertel der Wärme' : `${p.k ** 2}-mal so viel Wärme`; return [N('a) U_K', 'V', (p.I * p.R) / 1000), N('b) P_K', 'W', (p.I ** 2 * p.R) / 1000),
      W('c) Wärme bei verändertem Strom', p.o[0], s, p.k === 0.5 ? [['die Hälfte der Wärme', 'P = I² · R: Der Strom zählt im Quadrat.'], ['gleich viel Wärme', 'Weniger Strom gibt weniger Wärme.']] : [[`${p.k}-mal so viel Wärme`, 'P = I² · R: Der Strom zählt im Quadrat.'], ['gleich viel Wärme', 'Mehr Strom gibt mehr Wärme.']]),
      W('d) Was tust du?', p.o[1], 'Abschalten, Leiter neu einklemmen, Schraube anziehen', [['Eine Sicherung mit grösserem Nennstrom einsetzen', '<b>Warnung:</b> Nie. Die Klemme würde noch heisser, Brandgefahr.'], ['Einen Ventilator auf den Schaltkasten richten', 'Die Ursache bleibt. Der Kontakt wird immer schlechter.'], ['Abwarten, bis die Sicherung von selbst auslöst', 'Der Strom ist normal. Die Sicherung löst nie aus.']])]; },
    fehler: (p) => [{ ask: 0, v: p.I * p.R, msg: '1 mΩ = 0,001 Ω. Zuerst umrechnen.' }, { ask: 1, v: p.I ** 2 * p.R, msg: '1 mΩ = 0,001 Ω. Zuerst umrechnen.' }, { ask: 1, v: (p.I * p.R) / 1000, msg: 'Das ist die Spannung. Die Leistung ist P = U · I.' }],
    tipps: () => ['An R_K gilt das Ohmsche Gesetz wie an jedem Widerstand.', 'U = I · R und P = I² · R. Vorher mΩ in Ω umrechnen.', 'Doppelter Strom: 2 · 2 = 4-fache Wärme.'],
    loesung: (p) => [`a) ${eq('U_K = I · R_K')} ${eq(`${f('U_K')} = ${p.I} A · ${fmt(p.R / 1000, 3)} Ω = ${f(fmt((p.I * p.R) / 1000) + ' V')}`)}`, `b) ${eq('P_K = I² · R_K')} ${eq(`${v('P_K')} = (${p.I} A)² · ${fmt(p.R / 1000, 3)} Ω = ${v(fmt((p.I ** 2 * p.R) / 1000) + ' W')}`)}`,
      `c) Der Strom zählt im Quadrat: ${fmt(p.k)}² = ${fmt(p.k ** 2)}.`, 'd) Abschalten, spannungsfrei prüfen, Leiterende kürzen und neu abisolieren, Schraube mit dem vorgeschriebenen Drehmoment anziehen. Die Sicherung schützt nicht vor diesem Fehler, weil der Strom normal ist.'],
    loesungsbild: (p) => B.klemme({ RU: `R_K = ${p.R} mΩ`, I: `I = ${p.I} A`, P: `P_K = ${fmt((p.I ** 2 * p.R) / 1000)} W`, heiss: true }),
  }),
];
