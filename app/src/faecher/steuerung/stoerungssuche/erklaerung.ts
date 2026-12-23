// Eigene Bild-Erklärungen sb1–sb24 im Prüfungsstil (docs/BILD_ERKLAERUNG.md).
import { C, line } from '../../../core/draw/svg';
import { dazu, E, gegGes, mitZeilen } from '../../../core/schritte';
import type { SchrittMap } from '../../../core/erklaerung';
import { f, l, m, v } from '../../../core/text';
import * as B from './bilder';
import { FAELLE2, INFO } from './arten';
import { iK, rKabel, windung, type P10, type P6, type P7, type P8, type P9 } from './rechnen';
import { schlecht, SYMPTOM, ZIEL } from './messen';
import { anzeige, ohmwerte, parallel, rSoll, SENSOR, TRAFO, type P19 } from './pruefen';
import { PHASE, PROT, protGut, TUN } from './ablauf';
import { fmt, z3 } from './hilfe';

const reihe = (b: number | null) => B.spannungen(b).join(' / ') + ' V';
const vw = (b: number | null) => B.spannungen(b).map((x) => `${x} V`);

export const SCHRITTE: SchrittMap = {
  sb1: (p: { art: keyof typeof INFO }) => {
    const i = INFO[p.art], bild = () => B.fehlerSchema(p.art), heil = () => (p.art === 'windung' ? B.wicklung({ ohneFehler: true }) : B.fehlerSchema(null));
    return E([
      ['So sieht es ohne Fehler aus. Auf jedem Weg von +24 V nach 0 V liegt eine Spule als Verbraucher.', heil],
      [`Jetzt die Fehlerstelle: ${i.merkmal}`, bild],
      [`Das ist ein <b>${B.ARTNAME[p.art]}</b>. ${i.grund}`, () => B.fehlerSchema(p.art, { weg: true })],
      [`Die Sicherung löst ${i.sicherung ? '' : '<b>nicht</b> '}aus. Du beobachtest: ${i.folge}.`, mitZeilen(() => B.fehlerSchema(p.art, { weg: true }), [`Sicherung löst ${i.sicherung ? 'aus' : 'nicht aus'}`], { resultat: true })],
    ], { test: 'Kurzschluss: kein Verbraucher im Weg. Leiterschluss: Verbraucher noch im Weg. Unterbruch: Weg offen.' });
  },
  sb2: (p: { a: keyof typeof FAELLE2; b: keyof typeof FAELLE2 }) => {
    const bild = (x: keyof typeof FAELLE2) => () => B.fehlerSchema((x === 'wackel' ? 'bruch' : x) as B.Art), N: Record<string, string> = { ...B.ARTNAME, wackel: 'Wackelkontakt' };
    return E([
      ['Drei Fragen helfen: Löst die Sicherung aus? Wird etwas heiss? Kommt und geht der Fehler?', () => B.fehlerSchema(null)],
      [`Störung 1: ${FAELLE2[p.a].warum} Das ist: <b>${N[p.a]}</b>.`, bild(p.a)],
      [`Störung 2: ${FAELLE2[p.b].warum} Das ist: <b>${N[p.b]}</b>.`, bild(p.b)],
      ['Unterbruch und Wackelkontakt sind verwandt: Die Leitung ist offen, einmal dauernd, einmal nur zeitweise. Darum beim Messen am Kabel bewegen.', () => B.fehlerSchema('bruch', { weg: true })],
    ], { alltag: 'Ein alter Kopfhörer: Biegst du das Kabel, kommt der Ton wieder. Das ist ein Wackelkontakt.' });
  },
  sb3: (p: { nur: B.Stelle5[] }) => E([
    ['–SF1 ist gedrückt, –KF1 hat angezogen. Jetzt gehst du jeden Blitz einzeln durch.', () => B.fuenfFehler([], { gedrueckt: true })],
    ...p.nur.map((n): [string, () => SVGSVGElement] => [`Blitz ${n}: ${B.STELLEN5[n].msg}`, () => B.fuenfFehler([n], { gedrueckt: true })]),
    ['Rot = Kurzschluss, die Sicherung löst aus. Grau = Leiterschluss, die Sicherung hält.', () => B.fuenfFehler(p.nur, { gedrueckt: true, loesung: true })],
  ], { test: 'Fahre den Weg mit dem Finger nach. Kein Verbraucher: Kurzschluss.', falle: 'Einen geschlossenen Kontakt für einen Verbraucher halten. Er hat fast 0 Ω.' }),
  sb4: (p: { v: B.Umkehr }) => (p.v === 'verriegelung' ? E([
    ['Links öffnet –QA1 das Tor, rechts schliesst es –QA2. Die zwei parallelen Schliesser halten das jeweilige Schütz.', () => B.umkehr(null)],
    ['–QA1 hat angezogen. Sein Öffner im rechten Pfad ist offen. So kann –QA2 nicht dazukommen: Das ist die <b>Verriegelung</b>.', () => B.umkehr(null, { an: ['–QA1'] })],
    ['Der Leiterschluss überbrückt genau diesen Öffner. Solange nur eine Richtung läuft, merkt es niemand.', () => B.umkehr(p.v, { an: ['–QA2'] })],
    ['Drückt jemand –SF2, während das Tor auffährt, geht der Strom über den Blitz. –QA2 zieht an. Sein Öffner trennt zwar den Pfad von –QA1, doch –QA1 fällt erst einen Moment später ab.', () => B.umkehr(p.v, { an: ['–QA1', '–QA2'], druck: ['–SF2'] })],
    ['–QA2 vertauscht zwei Aussenleiter. Sind beide Schütze zu, liegen diese Leiter direkt aneinander: Kurzschluss im Hauptstromkreis mit Lichtbogen.', mitZeilen(() => B.umkehr(p.v, { an: ['–QA1', '–QA2'], druck: ['–SF2'] }), ['beide Schütze zu: Kurzschluss 400 V'], { resultat: true })],
  ], { alltag: 'Eine Schleuse mit zwei Türen: Ist die eine offen, muss die andere gesperrt sein. Klemmst du die Sperre fest, stehen beide offen.', test: 'Leiterschluss über der Verriegelung: Im Alltag unsichtbar, beim Umschalten gefährlich.' }) : E([
    ['Links öffnet –QA1 das Tor, rechts schliesst es –QA2. –SF0 ist der AUS-Taster für beide.', () => B.umkehr(null)],
    ['Der Blitz überbrückt –SF2. Für den Strom ist das so, als wäre –SF2 dauernd gedrückt.', () => B.umkehr(p.v)],
    ['Beim Einschalten fliesst sofort Strom: –SF0, Blitz, Öffner –QA1, Spule –QA2. Das Tor schliesst ohne Befehl.', () => B.umkehr(p.v, { an: ['–QA2'] })],
    ['–SF0 gedrückt: Der Strom ist unterbrochen, das Tor hält.', () => B.umkehr(p.v, { druck: ['–SF0'] })],
    ['–SF0 losgelassen: Der Weg über den Blitz ist wieder frei. Das Tor fährt weiter. <b>Warnung:</b> Person könnte eingeklemmt werden, Hauptschalter aus.', mitZeilen(() => B.umkehr(p.v, { an: ['–QA2'] }), ['Tor läuft ohne Befehl wieder an'], { resultat: true })],
  ], { alltag: 'Eine Klingel mit verklemmtem Knopf: Sie läutet, sobald Strom da ist.', test: 'Leiterschluss über einem Starttaster: Die Maschine läuft von selbst an. Die Sicherung hält.' })),
  sb5: (p: { r: boolean }) => E([
    ['Die Spule ist der Verbraucher. Der Strom fliesst von +24 V durch –SF1 und die Spule nach 0 V.', () => B.fehlerSchema(null)],
    ['Die Diode liegt parallel zur Spule. Das Dreieck zeigt, in welche Richtung sie leitet. Der Strich ist die Kathode.', () => B.diodeSchema(p.r)],
    [p.r ? 'Hier zeigt die Spitze nach oben zu +24 V. Der Strom kommt von oben, die Diode <b>sperrt</b>.' : 'Hier zeigt die Spitze nach unten zu 0 V. Der Strom kommt von oben, die Diode <b>leitet</b>.', () => B.diodeSchema(p.r, { gedrueckt: true })],
    [p.r ? '–SF1 gedrückt: Der ganze Strom geht durch die Spule, –KF1 zieht an. So ist es richtig.' : '–SF1 gedrückt: Der Strom nimmt den Weg durch die Diode. Kein Verbraucher im Weg: Kurzschluss, –FC1 löst aus.', () => B.diodeSchema(p.r, { gedrueckt: true, strom: true })],
    ['Wozu die Diode? Beim Ausschalten erzeugt die Spule eine hohe Spannungsspitze. Der Strom kann dann kurz durch die Diode im Kreis laufen. Kontakte und Elektronik bleiben heil.', () => B.diodeSchema(true)],
  ], { falle: 'Die Kathode (Strich) gehört an +. Verkehrt eingebaut ist die Schutzdiode ein Kurzschluss.', test: 'Schutzdiode: im Betrieb gesperrt, Strich an +24 V.' }),

  sb6: (p: P6) => {
    const R = p.Ri + p.RL + p.RU, r: [string, string][] = [['R_i', `${p.Ri} mΩ`], ['R_L', `${p.RL} mΩ`], ['R_F', `${p.RU} mΩ`]], U = `U_0 = ${p.U} V`, a = () => B.kurzKreis({ U, r: r.slice(0, 1), I: 'I_K = ?' }), b = () => B.kurzKreis({ U, r, I: 'I_K = ?' });
    return E([
      [gegGes(`${l(U)}, R_i = ${p.Ri} mΩ, R_L = ${p.RL} mΩ, R_F = ${p.RU} mΩ`, `${m('I_K')} an den Polen und am Kabelende`), b],
      ['Fall a): Der Schraubenschlüssel verbindet die Pole direkt. Im Kreis bleibt nur der Innenwiderstand R_i.', a],
      [`mΩ in Ω umrechnen: ${p.Ri} mΩ : 1000 = ${fmt(p.Ri / 1000, 3)} Ω.`, mitZeilen(a, [`R_i = ${fmt(p.Ri / 1000, 3)} Ω`])],
      [`Einsetzen: I_K = ${p.U} V : ${fmt(p.Ri / 1000, 3)} Ω = ${m(z3(iK(p.U, p.Ri / 1000)) + ' A')}.`, mitZeilen(() => B.kurzKreis({ U, r: r.slice(0, 1), I: `I_K = ${z3(iK(p.U, p.Ri / 1000))} A` }), [`I_K = ${z3(iK(p.U, p.Ri / 1000))} A`], { resultat: true })],
      [`Fall b): Drei kleine Widerstände in Reihe. R = ${p.Ri} + ${p.RL} + ${p.RU} = ${R} mΩ = ${fmt(R / 1000, 3)} Ω.`, mitZeilen(b, [`R = ${fmt(R / 1000, 3)} Ω`])],
      [`Einsetzen: I_K = ${p.U} V : ${fmt(R / 1000, 3)} Ω = ${m(z3(iK(p.U, R / 1000)) + ' A')}.`, mitZeilen(() => B.kurzKreis({ U, r, I: `I_K = ${z3(iK(p.U, R / 1000))} A` }), [`I_K = ${z3(iK(p.U, R / 1000))} A`], { resultat: true })],
      [`Kontrolle: ${z3(iK(p.U, R / 1000))} A · ${fmt(R / 1000, 3)} Ω = ${p.U} V. Und b) ist kleiner als a), weil mehr Widerstand im Kreis liegt.`, b],
    ], { falle: 'Milliohm direkt einsetzen. Dann ist der Strom 1000-mal zu klein.', test: 'Beim Kurzschluss begrenzen nur R_i, Leitung und Fehlerstelle den Strom.' });
  },
  sb7: (p: P7) => {
    const Ri = 230 / p.I0, R = rKabel(p.L, p.A), I = iK(230, Ri, R), b = (a: string, c: string, i = 'I_K = ?') => () => B.kurzKreis({ ac: true, U: '230 V', r: [['R_i', a], ['R_L', c]], I: i });
    return E([
      [gegGes(`${l('U = 230 V')}, Kurzschluss an der Dose ${p.I0} A, Kabel ${p.L} m, 1,5 mm², ρ = 0,0179 Ω · mm²/m`, 'R_i, R_L, I_K am Kabelende'), b('?', '?')],
      [`Direkt an der Dose begrenzt nur R_i. R_i = 230 V : ${p.I0} A = ${z3(Ri)} Ω.`, mitZeilen(() => B.kurzKreis({ ac: true, U: '230 V', r: [['R_i', `${z3(Ri)} Ω`]], I: `${p.I0} A` }), [`R_i = ${z3(Ri)} Ω`])],
      [`Im Kabel fliesst der Strom hin und zurück. Die Leitung ist also ${2 * p.L} m lang.`, b(`${z3(Ri)} Ω`, `2 · ${p.L} m`)],
      [`Einsetzen: R_L = 0,0179 · ${2 * p.L} m : 1,5 mm² = ${z3(R)} Ω.`, mitZeilen(b(`${z3(Ri)} Ω`, `${z3(R)} Ω`), [`R_L = ${z3(R)} Ω`])],
      [`Beide in Reihe: ${z3(Ri)} Ω + ${z3(R)} Ω = ${z3(Ri + R)} Ω. I_K = 230 V : ${z3(Ri + R)} Ω = ${m(z3(I) + ' A')}.`, mitZeilen(b(`${z3(Ri)} Ω`, `${z3(R)} Ω`, `I_K = ${z3(I)} A`), [`I_K = ${z3(I)} A`], { resultat: true })],
      [`Vergleich: ${z3(I)} A ${I >= p.g ? 'sind mehr als' : 'sind weniger als'} ${p.g} A. Der Magnet löst ${I >= p.g ? 'sofort aus' : 'nicht aus. Erst das Bimetall schaltet nach einiger Zeit ab'}.`, mitZeilen(b(`${z3(Ri)} Ω`, `${z3(R)} Ω`, `I_K = ${z3(I)} A`), [`Grenze ${p.g} A`, I >= p.g ? 'löst sofort aus' : 'löst erst verzögert aus'], { resultat: true })],
      [`Kontrolle: ${z3(I)} A · ${z3(Ri + R)} Ω = 230 V. Der Strom ist kleiner als ${p.I0} A, weil das Kabel dazukommt.`, b(`${z3(Ri)} Ω`, `${z3(R)} Ω`, `I_K = ${z3(I)} A`)],
    ], { falle: 'Nur die einfache Kabellänge nehmen. Der Strom muss auch zurück.', test: 'Langes, dünnes Kabel: kleiner Kurzschlussstrom, der Automat reagiert träge.' });
  },
  sb8: (p: P8) => {
    const w = windung(p.U, p.I0, p.t / 6), a = `${6 - p.t}/6`, b = (o: Parameters<typeof B.wicklung>[0] = {}) => () => B.wicklung({ teil: p.t, ...o });
    return E([
      [gegGes(`${l(`U = ${p.U} V`)}, ${m(`I = ${fmt(p.I0)} A`)} (Typenschild), ${p.t} von 6 Teilen überbrückt`, 'R heil, R mit Fehler, neuer Strom'), () => B.wicklung({ ohneFehler: true })],
      [`Heile Spule: R = ${p.U} V : ${fmt(p.I0)} A = ${z3(w.R)} Ω.`, mitZeilen(() => B.wicklung({ ohneFehler: true, oben: `R = ${z3(w.R)} Ω` }), [`R = ${z3(w.R)} Ω`])],
      ['Der rote Teil ist überbrückt. Der Strom nimmt den Weg über die Fehlerstelle mit 0 Ω. Dieser Teil der Wicklung wirkt nicht mehr.', b({ unten: '0 Ω' })],
      [`Übrig bleiben ${a}: ${a} · ${z3(w.R)} Ω = ${z3(w.Rges)} Ω.`, mitZeilen(b({ unten: '0 Ω', oben: `${z3(w.Rges)} Ω` }), [`R_neu = ${z3(w.Rges)} Ω`])],
      [`Neuer Strom: I = ${p.U} V : ${z3(w.Rges)} Ω = ${m(z3(w.I) + ' A')}. Vorher waren es ${fmt(p.I0)} A.`, mitZeilen(b({ unten: '0 Ω', oben: `${z3(w.Rges)} Ω`, I: `I = ${z3(w.I)} A` }), [`I = ${z3(w.I)} A`], { resultat: true })],
      [`Leistung: ${p.U} V · ${z3(w.I)} A = ${v(z3(w.P) + ' W')} statt ${z3(w.P0)} W. Die Spule wird zu heiss. Die Sicherung 2 A merkt davon nichts.`, mitZeilen(b({ oben: `${z3(w.Rges)} Ω`, I: `I = ${z3(w.I)} A` }), [`P = ${z3(w.P)} W statt ${z3(w.P0)} W`], { resultat: true })],
      ['Kontrolle: Weniger Widerstand bei gleicher Spannung muss mehr Strom geben. Das stimmt.', b({ I: `I = ${z3(w.I)} A` })],
    ], { alltag: 'Eine Abkürzung auf der Rennstrecke: Alle fahren schneller, weil ein Stück fehlt.', falle: 'Den überbrückten Teil weiterrechnen statt den heilen Rest.' });
  },
  sb9: (p: P9) => {
    const w = windung(p.U, p.I0, p.t / 6, p.RU), er = (o: Partial<Parameters<typeof B.ersatz>[0]> = {}) => () => B.ersatz({ heil: `${z3(w.heil)} Ω`, kurz: `${z3(w.kurz)} Ω`, RU: `${p.RU} Ω`, U: `${p.U} V`, ...o });
    return E([
      [gegGes(`${l(`U = ${p.U} V`)}, ${m(`I_0 = ${fmt(p.I0)} A`)} (Typenschild), ${p.t} von 6 Teilen überbrückt, R_F = ${p.RU} Ω`, 'R_ges, I, U_F, P_F an der Fehlerstelle'), () => B.wicklung({ teil: p.t, RU: `R_F = ${p.RU} Ω`, unten: 'überbrückt', oben: 'heil' })],
      [`Heile Spule: ${p.U} V : ${fmt(p.I0)} A = ${z3(w.R)} Ω. Aufteilen: heiler Teil ${z3(w.heil)} Ω, überbrückter Teil ${z3(w.kurz)} Ω.`, () => B.wicklung({ teil: p.t, RU: `R_F = ${p.RU} Ω`, unten: `${z3(w.kurz)} Ω`, oben: `${z3(w.heil)} Ω` })],
      ['Ersatzschaltung: R_F verbindet Anfang und Ende des überbrückten Teils. Also liegt R_F <b>parallel</b> dazu. Der heile Teil liegt in Reihe.', er()],
      [`Parallel: ${z3(w.kurz)} · ${p.RU} : (${z3(w.kurz)} + ${p.RU}) = ${z3(w.par)} Ω. Dazu der heile Teil: R_ges = ${fmt(w.Rges, 2)} Ω.`, mitZeilen(er(), [`R_ges = ${fmt(w.Rges, 2)} Ω`])],
      [`Strom: I = ${p.U} V : ${fmt(w.Rges, 2)} Ω = ${m(fmt(w.I, 3) + ' A')}.`, mitZeilen(er({ I: `I = ${fmt(w.I, 3)} A` }), [`I = ${fmt(w.I, 3)} A`])],
      [`Spannung an der Fehlerstelle: U_F = ${fmt(w.I, 3)} A · ${z3(w.par)} Ω = ${f(fmt(w.UK, 2) + ' V')}.`, mitZeilen(er({ I: `I = ${fmt(w.I, 3)} A`, Uk: `U_F = ${fmt(w.UK, 2)} V` }), [`U_F = ${fmt(w.UK, 2)} V`])],
      [`Wärme an der Fehlerstelle: P_F = (${fmt(w.UK, 2)} V)² : ${p.RU} Ω = ${v(fmt(w.PK, 3) + ' W')}.`, mitZeilen(er({ I: `I = ${fmt(w.I, 3)} A`, Uk: `U_F = ${fmt(w.UK, 2)} V` }), [`P_F = ${fmt(w.PK, 3)} W`], { resultat: true })],
      [`Kontrolle: Am heilen Teil liegen ${fmt(w.I * w.heil, 2)} V. Zusammen mit ${fmt(w.UK, 2)} V sind es ${p.U} V.`, er({ I: `I = ${fmt(w.I, 3)} A`, Uk: `U_F = ${fmt(w.UK, 2)} V` })],
    ], { falle: 'R_F einfach zur ganzen Spule addieren. Er liegt parallel zum überbrückten Teil.', test: 'Zuerst die Ersatzschaltung zeichnen, dann rechnen.' });
  },
  sb10: (p: P10) => {
    const U = (p.I * p.R) / 1000, P = (p.I ** 2 * p.R) / 1000, b = (o: Parameters<typeof B.klemme>[0] = {}) => () => B.klemme({ RU: `R_K = ${p.R} mΩ`, I: `I = ${p.I} A`, ...o });
    return E([
      [gegGes(`${m(`I = ${p.I} A`)}, R_K = ${p.R} mΩ`, `${f('U_K')} und ${v('P_K')} an der Klemme`), b()],
      ['Der Leiter berührt das Metall nur an wenigen Punkten. Der Strom muss sich durchzwängen. Das wirkt wie ein kleiner Widerstand R_K im Weg.', b({ heiss: true })],
      [`Umrechnen: ${p.R} mΩ : 1000 = ${fmt(p.R / 1000, 3)} Ω.`, mitZeilen(b(), [`R_K = ${fmt(p.R / 1000, 3)} Ω`])],
      [`Spannung: U_K = ${p.I} A · ${fmt(p.R / 1000, 3)} Ω = ${f(fmt(U) + ' V')}. Diese Spannung fehlt dem Verbraucher.`, mitZeilen(b(), [`U_K = ${fmt(U)} V`])],
      [`Leistung: P_K = (${p.I} A)² · ${fmt(p.R / 1000, 3)} Ω = ${v(fmt(P) + ' W')}.`, mitZeilen(b({ heiss: true, P: `P_K = ${fmt(P)} W` }), [`P_K = ${fmt(P)} W`], { resultat: true })],
      [`Strom mal ${fmt(p.k)}: Die Wärme ändert sich mit ${fmt(p.k)}² = ${fmt(p.k ** 2)}. Der Strom zählt im Quadrat.`, mitZeilen(b({ heiss: true, I: `I = ${fmt(p.I * p.k)} A`, P: `P_K = ${fmt(P * p.k ** 2)} W` }), [`P_K = ${fmt(P * p.k ** 2)} W`], { resultat: true })],
      [`Kontrolle: P = U · I = ${fmt(U)} V · ${p.I} A = ${fmt(P)} W. Stimmt.`, b({ P: `P_K = ${fmt(P)} W` })],
    ], { alltag: 'Ein Gartenschlauch mit Knick: An der engen Stelle geht Druck verloren.', falle: 'Auf die Sicherung hoffen. Der Strom ist normal, sie löst nie aus. Trotzdem droht ein Brand.' });
  },

  sb11: (p: { b: number }) => E([
    [`Heiler Pfad: ${reihe(null)}. Bis zur Spule überall 24 V, dahinter 0 V.`, () => B.pfad({ b: null, loesung: true, werte: vw(null) })],
    ['Die schwarze Messspitze bleibt an 0 V. Mit der roten gehst du von A nach E. So misst du jeden Punkt gegen 0 V.', () => B.pfad({ aus: true, meter: B.VOLT(0), werte: vw(p.b) })],
    [`Deine Werte: ${reihe(p.b)}. ${HEISS11[p.b]}`, () => B.pfad({ aus: true, meter: B.VOLT(Math.min(p.b, 4)), werte: vw(p.b) })],
    [`Der Unterbruch liegt <b>${B.ORT[p.b]}</b>. Zuerst prüfst du dort das Bauteil, dann Leitung und Klemmen.`, () => B.pfad({ b: p.b, loesung: true, werte: vw(p.b) })],
  ], { alltag: 'Ein Gartenschlauch mit Pfropfen: Bis dorthin ist Druck, dahinter kommt nichts.', test: 'Der Unterbruch liegt zwischen dem letzten Punkt mit 24 V und dem ersten mit 0 V.' }),
  sb12: (p: { b: number }) => E([
    ['Das Kreuz trennt den Pfad. Es fliesst nirgends Strom.', () => B.pfad({ b: p.b, zeigeBruch: true })],
    [p.b === 5 ? 'Oberhalb des Kreuzes hängt alles an +24 V, auch die Spule und Punkt E.' : 'Oberhalb des Kreuzes hängt alles an +24 V. Diese Punkte haben 24 V.', () => B.pfad({ b: p.b, loesung: true })],
    [p.b === 5 ? 'Warum auch E? Ohne Strom fällt an der Spule keine Spannung ab. Beide Seiten haben 24 V.' : 'Unterhalb hängt alles über die Spule an 0 V. Ohne Strom fällt an der Spule nichts ab. Diese Punkte haben 0 V.', () => B.pfad({ b: p.b, loesung: true, werte: vw(p.b) })],
    [`Zum Vergleich der heile Pfad: ${reihe(null)}. Jetzt fliesst Strom, und an der Spule fallen 24 V ab.`, () => B.pfad({ b: null, loesung: true, werte: vw(null) })],
    ...(p.b < 5 ? [[`Voltmeter direkt über der offenen Stelle, von ${B.BUCHST[p.b - 1]} nach ${B.BUCHST[p.b]}: links 24 V, rechts 0 V. Anzeige 24 V.`, () => B.pfad({ b: p.b, loesung: true, meter: B.VOLTUEBER(p.b - 1, '24 V') })] as [string, () => SVGSVGElement]] : []),
  ], { falle: 'Meinen, dass an jedem Kontakt etwas Spannung abfällt. Geschlossene Kontakte haben fast 0 Ω.' }),
  sb13: (p: { i: number }) => { const q = ZIEL[p.i]; return E([
    ['Der Pfad arbeitet: +24 V bis zur Spule, dahinter 0 V.', () => B.pfad({ loesung: true })],
    [`Gemessen wird an ${q.teil}. Direkt davor liegt Punkt ${B.BUCHST[q.von]}, direkt dahinter Punkt ${B.BUCHST[q.nach]}.`, dazu(() => B.pfad({ loesung: true }), (s) => { for (const i of [q.von, q.nach]) line(s, 215, B.PUNKTE[i].y, 260, B.PUNKTE[i].y, { stroke: C.L, 'stroke-width': 4 }); })],
    ['Voltmeter parallel anschliessen: Rot auf die Seite von +24 V, Schwarz (COM) auf die Seite von 0 V.', () => B.pfad({ loesung: true, meter: B.VOLTUEBER(q.von) })],
    [q.u ? 'Links liegen 24 V, rechts 0 V. Anzeige 24 V: Die Spule ist der einzige Verbraucher.' : 'Beide Seiten haben gleich viel Spannung. Anzeige 0 V: Der Kontakt ist geschlossen und gut.', () => B.pfad({ loesung: true, meter: B.VOLTUEBER(q.von, `${q.u} V`) })],
  ], { falle: 'Das Voltmeter in die Leitung einbauen (in Reihe). Dann fliesst fast kein Strom mehr und das Relais fällt ab.', test: 'Spannung: parallel messen. Strom: in Reihe messen.' }); },
  sb14: (p: { v: 'taster' | 'bezug'; b: number }) => (p.v === 'taster' ? E([
    ['Lucas Messung: –SF1 ist in Ruhe gezeichnet, also offen. Niemand hat gedrückt.', () => B.pfad({ ruhe: true, werte: ['24 V', '24 V', '0 V', '0 V', '0 V'] })],
    ['Hinter einem offenen Schliesser misst du immer 0 V. Das ist normal und kein Defekt.', () => B.pfad({ ruhe: true, meter: B.VOLT(2, '0 V'), werte: ['24 V', '24 V', '0 V', '0 V', '0 V'] })],
    [`Jetzt mit gedrücktem –SF1: ${reihe(p.b)}. Punkt C hat 24 V. Der Taster ist also gut.`, () => B.pfad({ aus: true, werte: vw(p.b) })],
    [`Der Unterbruch liegt <b>${B.ORT[p.b]}</b>. ${HEISS11[p.b]}`, () => B.pfad({ b: p.b, loesung: true, werte: vw(p.b) })],
  ], { test: 'Vor dem Messen fragen: Müsste an diesem Punkt jetzt überhaupt Spannung sein?' }) : E([
    ['Ein Voltmeter zeigt immer den Unterschied zwischen seinen zwei Spitzen. Mias schwarze Spitze steckt oben an +24 V.', () => B.pfad({ aus: true, meter: { art: 'V', x: 380, y: 220, rot: [190, B.PUNKTE[0].y], schwarz: [380, 50], wert: '0 V' } })],
    ['Anzeige 0 V heisst jetzt: gleich hoch wie +24 V. Der Punkt hat also 24 V. Anzeige −24 V heisst: Der Punkt hat 0 V.', () => B.pfad({ aus: true, meter: { art: 'V', x: 380, y: 220, rot: [190, B.PUNKTE[4].y], schwarz: [380, 50], wert: '−24 V' } })],
    [`Umrechnen (Anzeige + 24 V): ${reihe(p.b)}.`, () => B.pfad({ aus: true, meter: B.VOLT(0), werte: vw(p.b) })],
    [`Der Unterbruch liegt <b>${B.ORT[p.b]}</b>. ${HEISS11[p.b]}`, () => B.pfad({ b: p.b, loesung: true, werte: vw(p.b) })],
  ], { alltag: 'Höhe ab Meer oder ab Dachstock gemessen: gleiche Orte, andere Zahlen. Der Bezugspunkt zählt.', test: 'Schwarze Spitze fest an 0 V. Dann liest du die Spannung direkt ab.' })),
  sb15: (p: { UK: number; R: number; g: number }) => { const w = schlecht(24, p.UK, p.R); return E([
    [gegGes(`${l('U = 24 V')}, ${f(`U_K = ${p.UK} V`)}, R_Sp = ${p.R} Ω`, 'Spannung an der Spule, Strom, R_K'), () => B.pfad({ meter: B.VOLTUEBER(2, `${p.UK} V`) })],
    ['Kontakt –BG1 und Spule liegen in Reihe. Ihre Spannungen ergeben zusammen 24 V. Die anderen Kontakte brauchen fast nichts.', () => B.pfad({ loesung: true, meter: B.VOLTUEBER(2, `${p.UK} V`) })],
    [`Spule: 24 V − ${p.UK} V = ${fmt(w.Us)} V.`, mitZeilen(() => B.pfad({ meter: B.VOLTUEBER(3, `${fmt(w.Us)} V`) }), [`U_Sp = ${fmt(w.Us)} V`])],
    [`Strom durch die Spule: I = ${fmt(w.Us)} V : ${p.R} Ω = ${fmt(w.I, 4)} A = ${m(z3(w.I * 1000) + ' mA')}.`, mitZeilen(() => B.pfad({ meter: B.VOLTUEBER(3, `${fmt(w.Us)} V`) }), [`I = ${z3(w.I * 1000)} mA`])],
    [`Durch den Kontakt fliesst der gleiche Strom: R_K = ${p.UK} V : ${fmt(w.I, 4)} A = ${z3(w.RK)} Ω. Ein guter Kontakt hat weit unter 1 Ω.`, mitZeilen(() => B.pfad({ meter: B.VOLTUEBER(2, `${p.UK} V`) }), [`R_K = ${z3(w.RK)} Ω`], { resultat: true })],
    [`${fmt(w.Us)} V gegen ${p.g} V: Das Relais zieht ${w.Us >= p.g ? 'noch an, aber mit wenig Reserve' : 'nicht sicher an'}. Kontakt ersetzen.`, mitZeilen(() => B.pfad({ loesung: true, meter: B.VOLTUEBER(2, `${p.UK} V`) }), [w.Us >= p.g ? 'reicht knapp' : 'reicht nicht'], { resultat: true })],
    [`Kontrolle: (${p.R} Ω + ${z3(w.RK)} Ω) · ${fmt(w.I, 4)} A = 24 V.`, () => B.pfad({ loesung: true })],
  ], { test: 'Über einem Kontakt: 0 V = gut, volle Spannung = offen, dazwischen = schlecht.', falle: 'Den Strom mit 24 V rechnen. An der Spule liegt weniger.' }); },
  sb16: (p: { s: number }) => { const q = SYMPTOM[p.s]; return E([
    ['So arbeitet die Schaltung: –SF1 schaltet –KF1. Der Kontakt –KF1 schaltet –PF1 und –MB1 gleichzeitig.', () => B.symptomBild({ an: ['–KF1', '–PF1', '–MB1'], ohneNr: true })],
    [`Beobachtet: ${q.text}`, () => B.symptomBild({ an: q.an, ohneNr: true })],
    [`Schluss: ${q.warum}`, () => B.symptomBild({ an: q.an })],
    [`Möglich ist Stelle <b>${q.orte.map((i) => i + 1).join(', ')}</b>. Nur dort musst du messen.`, () => B.symptomBild({ an: q.an, bruch: q.orte })],
  ], { alltag: 'Geht im ganzen Haus das Licht aus, suchst du nicht bei der Lampe, sondern bei der Sicherung.', test: 'Fallen mehrere Teile aus: gemeinsames Stück. Fällt eines aus: eigenes Stück.' }); },

  sb17: (p: { ort: number; R: number }) => { const w = ohmwerte(p.ort, p.R), X = ['A', 'B', 'C'][p.ort]; return E([
    ['–SF1 gedrückt: Der Kurzschlussstrom (rot) geht bis zur Fehlerstelle und direkt nach 0 V. –FC1 löst aus. Darum merkst du den Fehler erst beim Drücken.', () => B.kurzSuche({ ort: p.ort, gedrueckt: true })],
    ['Spannung weg. Beide Öffner offen halten. Der Pfad zerfällt in drei Stücke mit den Punkten A, B und C.', () => B.kurzSuche({ offen: true })],
    ['Ohmmeter: Schwarz an 0 V, Rot der Reihe nach an A, B und C.', () => B.kurzSuche({ offen: true, meterAn: 0, werte: w })],
    [`${X} zeigt 0 Ω: direkte Verbindung nach 0 V. Hier liegt der Kurzschluss. ${p.ort === 2 ? `Heil wären dort ${p.R} Ω.` : `C zeigt ${p.R} Ω, das ist die Spule.`}`, () => B.kurzSuche({ offen: true, ort: p.ort, meterAn: p.ort, wert: '0 Ω', werte: w })],
  ], { alltag: 'Eine Wasserleitung verliert Wasser: Du schliesst alle Hähne und prüfst Stück für Stück.', falle: 'Mit dem Ohmmeter unter Spannung messen. Das Gerät kann dabei kaputtgehen.', test: 'Kurzschluss suchen: spannungsfrei, auftrennen, Stück für Stück gegen 0 V messen. 0 Ω ist die Fehlerstelle.' }); },
  sb18: (p: { a: number; b: number }) => { const R = parallel(p.a, p.b), q = (o: Partial<Parameters<typeof B.parallelMess>[0]> = {}) => () => B.parallelMess({ R1: `${p.a} Ω`, R2: `${p.b} Ω`, ...o }); return E([
    [gegGes(`Spule R_1 = ${p.a} Ω, Leuchte R_2 = ${p.b} Ω, Anzeige ${p.b} Ω`, 'Sollwert mit beiden, Diagnose'), q({ wert: `${p.b} Ω` })],
    ['Das Ohmmeter schickt einen kleinen Strom durch <b>alle</b> Wege zwischen seinen Spitzen: durch die Spule und durch die Leuchte.', q()],
    [`Beide heil: R = ${p.a} · ${p.b} : (${p.a} + ${p.b}) = ${fmt(R)} Ω.`, mitZeilen(q({ wert: `${fmt(R)} Ω` }), [`Soll: R = ${fmt(R)} Ω`])],
    [`Die Anzeige ist aber ${p.b} Ω. Das ist genau die Leuchte allein. Der Weg durch die Spule fehlt: Sie ist unterbrochen.`, mitZeilen(q({ wert: `${p.b} Ω`, bruch: true }), ['Spule unterbrochen'], { resultat: true })],
    ['Sicher misst du nur mit einer abgeklemmten Ader. Dann gibt es keinen zweiten Weg. Die Anzeige ist ∞.', q({ wert: '∞', bruch: true, ab: true })],
    [`Kontrolle: Der Parallelwert ${fmt(R)} Ω muss kleiner sein als ${p.b} Ω, den kleineren Einzelwert. Stimmt.`, q({ wert: `${fmt(R)} Ω` })],
  ], { falle: '«Es gibt Durchgang» heisst nicht, dass der Strom durch das gesuchte Teil geht.', test: 'Vor der Widerstandsmessung: Spannung weg und parallele Wege abklemmen.' }); },
  sb19: (p: P19) => { const I = p.P / p.U, R = rSoll(p), sch = `${p.U} V DC  ${fmt(p.P)} W`, b = (s = sch, w?: string) => () => B.spuleMessen({ schild: s, wert: w }); return E([
    [gegGes(`${l(`U = ${p.U} V`)}, ${v(`P = ${fmt(p.P)} W`)}, Anzeige ${anzeige(p)}`, 'Sollstrom, Sollwiderstand, Diagnose'), b(sch, anzeige(p))],
    ['Zwei Schritte: Zuerst aus Leistung und Spannung der Strom, dann mit dem Ohmschen Gesetz der Widerstand.', b()],
    [`I = ${fmt(p.P)} W : ${p.U} V = ${fmt(I, 4)} A = ${m(z3(I * 1000) + ' mA')}.`, mitZeilen(b(), [`I = ${z3(I * 1000)} mA`])],
    [`R = ${p.U} V : ${fmt(I, 4)} A = ${fmt(R, 0)} Ω.`, mitZeilen(b(`R_soll = ${fmt(R, 0)} Ω`), [`R = ${fmt(R, 0)} Ω`])],
    [`Vergleich: Soll ${fmt(R, 0)} Ω, Anzeige ${anzeige(p)}. ${p.f === 'offen' ? 'Kein Durchgang: Wicklung unterbrochen.' : p.f === 'gut' ? 'Fast gleich: Spule in Ordnung.' : p.f === 'windung' ? 'Deutlich zu klein: Windungsschluss.' : 'Fast 0 Ω: Die ganze Spule ist überbrückt.'}`, mitZeilen(b(`R_soll = ${fmt(R, 0)} Ω`, anzeige(p)), [`Soll ${fmt(R, 0)} Ω, Ist ${anzeige(p)}`], { resultat: true })],
    [`Kontrolle: R = U² : P = (${p.U} V)² : ${fmt(p.P)} W = ${fmt(R, 0)} Ω.`, b(`R_soll = ${fmt(R, 0)} Ω`)],
  ], { falle: 'O.L ist kein Messwert, sondern heisst: Widerstand grösser als der Messbereich, also offen.', test: 'Spule prüfen: Sollwert aus dem Schild rechnen, dann vergleichen.' }); },
  sb20: (p: { f: B.SensorFall }) => { const q = SENSOR[p.f]; return E([
    ['Der Weg des Signals: Speisung BN und BU → Ausgang BK → Relais –KF1 → Kontakt → Leuchte –PF1.', () => B.sensorBild()],
    ['Prüfe in dieser Reihenfolge. Der erste falsche Wert zeigt die Stelle. Heil wären: 24 V, 24 V, Klick.', () => B.sensorBild({ werte: ['24 V', '24 V', 'ja'] })],
    [`Gemessen: ${q.w[0]} an der Speisung, ${q.w[1]} am Ausgang, Klick: ${q.w[2]}. ${q.warum}`, () => B.sensorBild({ werte: q.w })],
    [`Diagnose: <b>${q.n}</b>. Nächster Schritt: ${q.tun}.`, () => B.sensorBild({ fall: p.f, loesung: true, werte: q.w })],
  ], { test: 'Bauteil prüfen: 1. Speisung, 2. Eingang, 3. Reaktion, 4. Ausgang.', falle: 'Den Sensor tauschen, bevor die Speisung gemessen ist.' }); },
  sb21: (p: { f: B.TrafoFall }) => { const q = TRAFO[p.f]; return E([
    ['Primär- und Sekundärwicklung sind zwei getrennte Drähte. Nur der Eisenkern verbindet sie, magnetisch.', () => B.trafoMessen()],
    ['Darum gilt bei einem heilen Transformator: 1–2 und 3–4 haben Durchgang, 1–3 hat keinen (∞).', () => B.trafoMessen({ werte: B.TRAFO_NEU })],
    [`Deine Messung: ${q.warum}`, () => B.trafoMessen({ werte: q.w })],
    [`Diagnose: <b>${q.n}</b>. Im Betrieb: ${q.zeigt}.`, () => B.trafoMessen({ fall: p.f, loesung: true, werte: q.w })],
  ], { test: 'Windungsschluss: in einer Wicklung. Wicklungsschluss: zwischen zwei Wicklungen, die Trennung ist verloren.', falle: 'Nur 1–2 und 3–4 messen. Den gefährlichsten Fehler findest du erst bei 1–3.' }); },

  sb22: (p: { g: [number, number] }) => E([
    ['Am Anfang steht das Wissen: Schema, Beschreibung und die Person an der Maschine.', () => B.ablauf({ bis: 2 })],
    ['Danach schaust du ohne Spannung. Erst wenn nichts Gefährliches zu sehen ist, schaltest du ein und testest.', () => B.ablauf({ bis: 4 })],
    ['Diagnose ist eine Vermutung. Messen macht daraus einen Befund. Passt die Messung nicht, zurück zur Diagnose.', () => B.ablauf({ bis: 6 })],
    [`Hier fehlten Schritt ${p.g[0] + 1} (${B.ABLAUF[p.g[0]]}) und Schritt ${p.g[1] + 1} (${B.ABLAUF[p.g[1]]}).`, () => B.ablauf({ hervor: p.g })],
    [`Schritt ${p.g[0] + 1}: ${TUN[p.g[0]]}. Schritt ${p.g[1] + 1}: ${TUN[p.g[1]]}.`, () => B.ablauf({ hervor: p.g })],
  ], { alltag: 'Beim Arzt ist es gleich: fragen, anschauen, vermuten, messen, behandeln.', test: 'Informieren, überlegen, schauen, prüfen, Diagnose, Befund, beheben.', falle: 'Gleich ein Teil tauschen. Ohne Befund ist das Raten.' }),
  sb23: (p: { ph: number; N: number; q: number; t: number }) => { const n = (p.N * p.q * p.t) / 100; return E([
    [gegGes(`N = ${p.N} Relais, λ = ${fmt(p.q)} % pro Jahr, t = ${p.t} Jahre`, `Bereich ${p.ph + 1} benennen, Anzahl Ausfälle n`), () => B.badewanne({ phase: p.ph })],
    ['Links ist das Bauteil neu. Fehler aus der Fertigung zeigen sich rasch: Frühausfälle.', () => B.badewanne({ phase: 0, namen: true, bis: 1 })],
    ['In der Mitte ist die Rate klein und gleichmässig: Zufallsausfälle. Rechts nützen sich die Teile ab: Verschleiss.', () => B.badewanne({ phase: p.ph, namen: true })],
    [`Bereich ${p.ph + 1}: <b>${PHASE[p.ph].n}</b>. Das hilft: ${PHASE[p.ph].t}.`, mitZeilen(() => B.badewanne({ phase: p.ph, namen: true }), [PHASE[p.ph].n], { resultat: true })],
    [`Für c) gilt Bereich 2, die Rate bleibt gleich. ${fmt(p.q)} % = ${fmt(p.q / 100, 3)}.`, () => B.badewanne({ phase: 1, namen: true })],
    [`n = ${p.N} · ${fmt(p.q / 100, 3)} · ${p.t} = ${fmt(n)} Ausfälle.`, mitZeilen(() => B.badewanne({ phase: 1, namen: true }), [`n = ${fmt(n)}`], { resultat: true })],
    [`Kontrolle: Pro Jahr sind es ${fmt((p.N * p.q) / 100)}, in ${p.t} Jahren also ${fmt(n)}.`, () => B.badewanne({ phase: 1 })],
  ], { alltag: 'Neues Velo: Zuerst lockert sich etwas, dann läuft es lange gut, am Schluss sind Kette und Bremsen abgenützt.' }); },
  sb24: (p: { i: number }) => { const q = PROT[p.i]; return E([
    ['Lies jede Zeile und frage: Verstehe ich in zwei Jahren noch, was hier los war?', () => B.protokoll(q.z)],
    [`Diese Zeile passt nicht: ${q.a}. ${q.warum}`, () => B.protokoll(q.z, { rot: q.rot })],
    [`So wäre es gut: ${q.gut[0]}: «${q.gut[1]}».`, () => B.protokoll(protGut(p.i), { rot: q.rot })],
    ['Mehrere Protokolle zusammen zeigen, was sich wiederholt. Fällt immer das gleiche Teil aus, ist es nicht die Ursache, sondern die Folge.', () => B.protokoll(protGut(p.i))],
  ], { test: 'Meldung = Beobachtung. Befund = gemessen. Dazu Gerät, Teile, Schlussprüfung, Zeit, Name, Datum.', falle: 'Ursache und Beobachtung vermischen.' }); },
};
const HEISS11: Record<number, string> = {
  0: 'Schon A hat keine Spannung. Der Fehler liegt vor A.', 1: 'A hat noch 24 V, B nicht mehr.', 2: 'B hat noch 24 V, C nicht mehr.', 3: 'C hat noch 24 V, D nicht mehr.',
  4: 'Alles sieht normal aus. Trotzdem zieht –KF1 nicht an. Dann ist die Spule selbst offen.', 5: 'Auch E hat 24 V. Der Weg nach 0 V fehlt.',
};
