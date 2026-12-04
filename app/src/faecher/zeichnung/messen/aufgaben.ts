// Kapitel «Messen und Prüfen»: Bügelmessschraube und Messuhr ablesen, Messregeln (03.12.2026).
// Eigene Aufgaben. Bilder im Stil Blueprint aus `../messtechnik.ts` (Anregung: Videos New Mind, Bilder von Elias).
import { task, type Task } from '../../../core/types';
import { fmt, pick, rng } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { ablesen, messschraube, messuhrVergleich } from '../messtechnik';

const r2 = (x: number) => Math.round(x * 100) / 100;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const mm = (x: number, d = 2) => `${fmt(x, d)} mm`;
const vz = (x: number) => (x === 0 ? '0' : `${x > 0 ? '+' : '−'}${fmt(Math.abs(x), 2)}`);
/** Genau auf 0,01 mm: Toleranz absolut etwa 0,004 mm. */
const genau = (v: number) => 0.004 / v;
const reihen = () => [mische(5), mische(5), mische(5)];

/** Messwert der Messschraube 0–15 mm, Trommel nie 0 (sonst fällt «Trommel × 0,1» mit richtig zusammen). */
function messwert(halb?: boolean) {
  for (;;) {
    const ganz = rng(1, 14, 1);
    const h = halb ?? Math.random() < 0.5;
    const tr = rng(3, 47, 1);
    const w = r2(ganz + (h ? 0.5 : 0) + tr / 100);
    if (w <= 14.97) return w;
  }
}

/** Endmass-Stapel: grosses Endmass plus ein kleines mit Kommastelle. */
function stapel() {
  const a = pick([20, 30, 40, 50, 60]);
  const b = pick([1.005, 1.2, 1.5, 1.8, 2.5, 3]);
  return [a, b];
}
const summe = (st: number[]) => r3(st[0] + st[1]);
const abwZufall = (min = 1) => r2(pick([-1, 1]) * rng(min, 9, 1) / 100);

export const AUFGABEN: Task[] = [
  // ---------------- Bügelmessschraube ----------------
  task({
    id: 'ms1', karte: 'schraube', stufe: 1, familie: 'bild', title: 'Bügelmessschraube ablesen',
    gen: () => ({ w: messwert() }),
    draw: (p) => messschraube({ wert: p.w }),
    text: () => 'Lies die Bügelmessschraube ab. Hülse oben: ganze mm. Hülse unten: halbe mm. Trommel: 50 Teilstriche, ein Strich = 0,01 mm. Welcher Strich der Trommel steht auf der Längslinie?',
    asks: (p) => [{ k: 'Messwert', unit: 'mm', v: p.w, d: 2, tol: genau(p.w) }],
    fehler: (p) => {
      const { huelse, trommel } = ablesen(p.w);
      const f = [{ ask: 0, v: r2(huelse + trommel / 10), msg: 'Ein Trommelstrich ist 0,01 mm, nicht 0,1 mm. 38 Striche = 0,38 mm.' }];
      if (huelse % 1) {
        f.push({ ask: 0, v: r2(huelse - 0.5 + trommel / 100), msg: 'Du hast den halben mm unten auf der Hülse vergessen. Er ist sichtbar, also + 0,5 mm.' });
      } else {
        f.push({ ask: 0, v: r2(huelse + 0.5 + trommel / 100), msg: 'Unten auf der Hülse ist nach dem letzten ganzen mm noch kein halber Strich sichtbar. Also kein + 0,5 mm.' });
      }
      return f;
    },
    tipps: () => ['Zuerst die Hülse, dann die Trommel.', 'Hülse: letzter sichtbarer Strich vor der Trommelkante. Unten ein Strich mehr = + 0,5 mm.', 'Messwert = Hülse + Trommelstrich · 0,01 mm'],
    loesung: (p) => {
      const { huelse, trommel } = ablesen(p.w);
      return [
        `Hülse: ${mm(Math.floor(huelse), 0)}${huelse % 1 ? ' + 0,5 mm (halber Strich unten sichtbar)' : ' (unten kein halber Strich sichtbar)'} = ${mm(huelse, 1)}`,
        `Trommel: Strich ${trommel} steht auf der Längslinie → ${trommel} · 0,01 mm = ${mm(trommel / 100)}`,
        `Messwert = ${fmt(huelse, 1)} + ${fmt(trommel / 100, 2)} = <b>${mm(p.w)}</b>`,
      ];
    },
  }),

  task({
    id: 'ms2', karte: 'schraube', stufe: 1, familie: 'rechnen', title: 'Skalenwert der Messschraube',
    gen: () => pick([{ P: 0.5, n: 50 }, { P: 1, n: 100 }, { P: 0.5, n: 25 }, { P: 1, n: 50 }]),
    text: (p) => `Eine Messschraube hat ein Feingewinde mit der Steigung P = ${mm(p.P, 1)}. Die Trommel ist in ${p.n} Teilstriche geteilt. Wie gross ist der Skalenwert (Weg pro Teilstrich)?`,
    asks: (p) => [{ k: 'Skalenwert', unit: 'mm', v: p.P / p.n, d: 3, tol: 0.001 }],
    fehler: (p) => [{ ask: 0, v: p.n / p.P, msg: 'Umgekehrt geteilt. Der Weg einer Umdrehung (P) verteilt sich auf alle Striche: P : n.' }],
    tipps: () => ['Eine ganze Trommelumdrehung schiebt die Spindel um die Steigung P vor.', 'Diesen Weg teilst du auf alle Striche auf.', 'Skalenwert = P : n'],
    loesung: (p) => ['Eine Umdrehung = P. Sie ist in n Striche geteilt.', `Skalenwert = P : n = ${fmt(p.P, 1)} mm : ${p.n} = <b>${mm(p.P / p.n, 3)}</b>`],
  }),

  task({
    id: 'ms3', karte: 'schraube', stufe: 2, familie: 'umgekehrt', title: 'So muss die Skala stehen',
    gen: () => ({ w: messwert(true) }),
    draw: (p) => messschraube({ wert: p.w, zeigeWert: true }),
    text: (p) => `Eine Welle misst ${mm(p.w)}. Was zeigt die Bügelmessschraube? a) Letzter sichtbarer Wert auf der Hülse (mit halbem mm). b) Welcher Trommelstrich steht auf der Längslinie?`,
    asks: (p) => {
      const { huelse, trommel } = ablesen(p.w);
      return [{ k: 'a) Hülse', unit: 'mm', v: huelse, d: 1, tol: 0.001 }, { k: 'b) Trommel', unit: 'Strich', v: trommel, d: 0, tol: 0.001 }];
    },
    fehler: (p) => {
      const { huelse, trommel } = ablesen(p.w);
      return [
        { ask: 0, v: Math.floor(huelse), msg: 'Der halbe mm ist auf der Hülse unten sichtbar. Die Hülse zeigt also schon x,5 mm.' },
        { ask: 1, v: trommel + 50, msg: 'Die Trommel hat nur 50 Striche (0 bis 49). Die 0,5 mm stehen schon auf der Hülse, darum bleibt für die Trommel nur der Rest.' },
      ];
    },
    tipps: () => ['Eine Trommelumdrehung = 0,5 mm. Mehr als 0,49 mm kann die Trommel nicht zeigen.', 'Zerlege den Wert: ganze mm + 0,5 mm + Rest.', 'Rest : 0,01 mm = Trommelstrich.'],
    loesung: (p) => {
      const { huelse, trommel } = ablesen(p.w);
      return [`${mm(p.w)} = ${fmt(Math.floor(huelse), 0)} + 0,5 + ${fmt(trommel / 100, 2)}`, `a) Hülse: <b>${mm(huelse, 1)}</b> (unten der halbe Strich sichtbar)`, `b) Trommel: ${fmt(trommel / 100, 2)} mm : 0,01 mm = <b>Strich ${trommel}</b>`];
    },
  }),

  task({
    id: 'ms4', karte: 'schraube', stufe: 2, familie: 'fehler', title: 'Fehler finden: falsch abgelesen',
    gen: () => {
      const w = messwert();
      const { huelse } = ablesen(w);
      const art = pick(['halb', 'zehntel'] as const);
      const t = ablesen(w).trommel;
      const falsch = art === 'halb' ? r2(huelse % 1 ? w - 0.5 : w + 0.5) : r2(huelse + t / 10);
      return { w, art, falsch, o: reihen() };
    },
    draw: (p) => messschraube({ wert: p.w }),
    text: (p) => `Lena liest ab und schreibt <b>${mm(p.falsch)}</b> ins Prüfprotokoll. Was hat sie falsch gemacht?`,
    asks: (p) => {
      const halb = ablesen(p.w).huelse % 1 !== 0;
      const R = p.art === 'zehntel'
        ? 'Trommelstriche als 0,1 mm gezählt'
        : halb ? 'halben mm auf der Hülse übersehen' : 'halben mm gezählt, der nicht sichtbar ist';
      const alle: [string, string][] = [
        ['Trommelstriche als 0,1 mm gezählt', 'Prüfe: Ihr Trommelanteil passt zu 0,01 mm pro Strich.'],
        [halb ? 'halben mm auf der Hülse übersehen' : 'halben mm gezählt, der nicht sichtbar ist', 'Prüfe die Hülse unten: Ihr halber mm stimmt.'],
        ['Nullpunkt nicht kontrolliert', 'Ein Nullpunktfehler wäre ein kleiner, fester Versatz, kein so grosser Sprung.'],
        ['Messkraft zu gross (Ratsche nicht benützt)', 'Zu viel Kraft verfälscht um wenige µm, nicht um so viel.'],
      ];
      return [wahl('Fehler', p.o[0], R, alle.filter((a) => a[0] !== R))];
    },
    tipps: () => ['Lies selber ab und vergleiche mit Lenas Wert.', 'Wie gross ist der Unterschied? 0,5 mm oder ein Zehnerfehler bei der Trommel?', 'Unterschied genau 0,5 mm → Hülse unten. Trommelanteil 10× zu gross → 0,1 statt 0,01.'],
    loesung: (p) => [`Richtig abgelesen: ${mm(p.w)}. Lena: ${mm(p.falsch)}.`, p.art === 'zehntel' ? 'Sie hat die Trommelstriche mit 0,1 mm statt 0,01 mm gerechnet.' : `Unterschied 0,5 mm: Sie hat den halben mm auf der Hülse ${ablesen(p.w).huelse % 1 ? 'übersehen' : 'gezählt, obwohl er noch nicht sichtbar ist'}.`],
  }),

  task({
    id: 'ms5', karte: 'schraube', stufe: 1, familie: 'begruenden', title: 'Wozu die Ratsche?',
    gen: () => ({ o: reihen() }),
    draw: () => messschraube({ wert: 6.5, kraft: true }),
    text: () => 'Warum dreht man die Bügelmessschraube zum Schluss nur an der Ratsche?',
    asks: (p) => [wahl('Grund', p.o[0], 'Sie begrenzt die Messkraft, so misst jeder mit derselben Kraft', [
      ['Sie macht die Messung schneller', 'Schneller wird es nicht. Es geht um die Kraft beim Antasten.'],
      ['Sie stellt den Nullpunkt ein', 'Der Nullpunkt wird mit geschlossenen Messflächen oder einem Einstellmass kontrolliert.'],
      ['Sie klemmt die Spindel fest', 'Das macht die Feststellschraube (Klemmhebel).'],
    ])],
    tipps: () => ['Was passiert mit dem Bügel, wenn du fest zudrehst?', 'Der Bügel federt auf, das Werkstück wird leicht gedrückt.', 'Die Ratsche rutscht bei einer bestimmten Kraft durch.'],
    loesung: () => ['Zu viel Kraft biegt den Bügel auf und drückt das Werkstück zusammen. Der Messwert wird zu klein.', 'Die Ratsche rutscht bei einer festen Kraft durch. So misst jede Person mit derselben Messkraft.'],
  }),

  task({
    id: 'ms6', karte: 'schraube', stufe: 3, familie: 'waswaere', title: 'Messschraube 25–50 mm',
    gen: () => ({ w: messwert(), b: pick([25, 50, 75]) }),
    text: (p) => {
      const { huelse, trommel } = ablesen(p.w);
      return `Du misst mit einer Bügelmessschraube mit Messbereich ${p.b}–${p.b + 25} mm. Die Hülse zeigt ${mm(huelse, 1)}, auf der Trommel steht Strich ${trommel} auf der Längslinie. Wie gross ist der Messwert?`;
    },
    asks: (p) => [{ k: 'Messwert', unit: 'mm', v: r2(p.b + p.w), d: 2, tol: genau(p.b + p.w) }],
    fehler: (p) => [{ ask: 0, v: p.w, msg: `Die Skala beginnt bei ${p.b} mm, nicht bei 0. Zähle den Messbereichsanfang dazu.` }],
    tipps: () => ['Bei grossen Messschrauben ist der Bügel grösser. Die Skala geht trotzdem nur über 25 mm.', 'Die Hülse zeigt den Weg ab dem Anfang des Messbereichs.', 'Messwert = Anfang + Hülse + Trommel'],
    loesung: (p) => {
      const { huelse, trommel } = ablesen(p.w);
      return [`Skala: ${fmt(huelse, 1)} + ${trommel} · 0,01 = ${mm(p.w)}`, `Messwert = ${p.b} + ${fmt(p.w, 2)} = <b>${mm(p.b + p.w)}</b>`, 'Kontrolle: Den Nullpunkt solcher Messschrauben stellt man mit einem Einstellmass (z. B. 25 mm) ein.'];
    },
  }),

  // ---------------- Messuhr ----------------
  task({
    id: 'mu1', karte: 'uhr', stufe: 1, familie: 'rechnen', title: 'Vergleichsmessung mit Endmassen',
    gen: () => ({ st: stapel(), abw: abwZufall() }),
    draw: (p) => messuhrVergleich({ stapel: p.st, abw: p.abw }),
    text: (p) => `Du stellst die Messuhr auf einem Endmass-Stapel ${fmt(p.st[0])} mm + ${fmt(p.st[1], 3)} mm auf 0. Beim Werkstück zeigt sie <b>${vz(p.abw)} mm</b>. Wie gross ist das Istmass?`,
    asks: (p) => [{ k: 'Istmass', unit: 'mm', v: r3(summe(p.st) + p.abw), d: 3, tol: 0.003 / summe(p.st) }],
    fehler: (p) => [
      { ask: 0, v: r3(summe(p.st) - p.abw), msg: 'Vorzeichen falsch. Zeigt die Uhr Plus, ist das Werkstück grösser als der Stapel.' },
      { ask: 0, v: summe(p.st), msg: 'Das ist nur der Stapel (Sollmass). Die Anzeige der Uhr kommt noch dazu.' },
    ],
    tipps: () => ['Die Messuhr misst nur den Unterschied zum Stapel.', 'Zuerst den Stapel zusammenzählen.', 'Istmass = Stapel + Anzeige (mit Vorzeichen)'],
    loesung: (p) => [`Stapel = ${fmt(p.st[0])} + ${fmt(p.st[1], 3)} = ${mm(summe(p.st), 3)}`, `Istmass = ${fmt(summe(p.st), 3)} ${p.abw > 0 ? '+' : '−'} ${fmt(Math.abs(p.abw), 2)} = <b>${mm(summe(p.st) + p.abw, 3)}</b>`],
  }),

  task({
    id: 'mu2', karte: 'uhr', stufe: 2, familie: 'bild', title: 'Messuhr ablesen: Plus oder Minus?',
    gen: () => ({ st: stapel(), abw: abwZufall(2) }),
    draw: (p) => messuhrVergleich({ stapel: p.st, abw: p.abw, frage: true }),
    text: (p) => `Die Messuhr ist auf dem Stapel (${mm(summe(p.st), 3)}) auf 0 gestellt. Ein Teilstrich = 0,01 mm. Lies den Zeiger ab: Dreht er im Uhrzeigersinn (Plus) oder dagegen (Minus)? Wie gross ist das Istmass?`,
    asks: (p) => [
      { k: 'a) Anzeige', unit: 'mm', v: p.abw, d: 2, tol: 0.001, neg: true },
      { k: 'b) Istmass', unit: 'mm', v: r3(summe(p.st) + p.abw), d: 3, tol: 0.003 / summe(p.st) },
    ],
    fehler: (p) => [
      { ask: 0, v: r2(p.abw < 0 ? 1 + p.abw : p.abw - 1), msg: p.abw < 0 ? 'Der Zeiger steht kurz vor der 0, also links davon. Das ist Minus, nicht fast 1 mm.' : 'Der Zeiger ist im Uhrzeigersinn gedreht: Plus.' },
      { ask: 1, v: r3(summe(p.st) - p.abw), msg: 'Vorzeichen falsch. Zeiger links von 0 = Werkstück kleiner, rechts von 0 = grösser.' },
      ...(p.abw < 0 ? [{ ask: 1, v: r3(summe(p.st) + 1 + p.abw), msg: 'Der Zeiger steht links von 0. Das ist Minus, nicht fast 1 mm.' }] : []),
    ],
    tipps: () => ['Steht der Zeiger rechts von 0, ist das Werkstück grösser. Links von 0: kleiner.', 'Zähle die Striche ab 0. Steht er bei 97, sind das 3 Striche links: −0,03 mm.', 'Istmass = Stapel + Anzeige'],
    loesung: (p) => [`Zeiger ${Math.round(Math.abs(p.abw) * 100)} Striche ${p.abw > 0 ? 'rechts' : 'links'} von 0 → a) <b>${vz(p.abw)} mm</b>`, `b) Istmass = ${fmt(summe(p.st), 3)} ${p.abw > 0 ? '+' : '−'} ${fmt(Math.abs(p.abw), 2)} = <b>${mm(summe(p.st) + p.abw, 3)}</b>`],
  }),

  task({
    id: 'mu3', karte: 'uhr', stufe: 2, familie: 'umgekehrt', title: 'Was zeigt die Messuhr?',
    gen: () => ({ st: stapel(), abw: abwZufall() }),
    text: (p) => `Ein Werkstück misst ${mm(summe(p.st) + p.abw, 3)}. Du stellst die Messuhr auf einem Stapel ${fmt(p.st[0])} + ${fmt(p.st[1], 3)} mm auf 0. Was zeigt die Uhr beim Werkstück? Minus mit «−» eingeben.`,
    asks: (p) => [{ k: 'Anzeige', unit: 'mm', v: p.abw, d: 2, tol: 0.001, neg: true }],
    fehler: (p) => [{ ask: 0, v: -p.abw, msg: 'Vorzeichen falsch. Anzeige = Werkstück − Stapel.' }],
    tipps: () => ['Die Uhr zeigt den Unterschied zum Stapel.', 'Zuerst den Stapel zusammenzählen.', 'Anzeige = Werkstück − Stapel'],
    loesung: (p) => [`Stapel = ${mm(summe(p.st), 3)}`, `Anzeige = ${fmt(summe(p.st) + p.abw, 3)} − ${fmt(summe(p.st), 3)} = <b>${vz(p.abw)} mm</b>`],
  }),

  task({
    id: 'mu4', karte: 'uhr', stufe: 3, familie: 'kette', title: 'Gut oder Ausschuss?',
    gen: () => {
      const st = stapel();
      const es = pick([0, 0.02, 0.03]), ei = r2(es - pick([0.03, 0.04, 0.05]));
      const abw = pick([r2(ei - 0.01), r2(es + 0.01), r2((es + ei) / 2), r2(es - 0.01)]);
      return { st, es, ei, abw: abw === 0 ? 0.01 : abw, o: reihen() };
    },
    draw: (p) => messuhrVergleich({ stapel: p.st, abw: p.abw }),
    text: (p) => `Ein Bolzen soll ${fmt(summe(p.st), 3)} mm messen, Abmasse ${vz(p.es)} / ${vz(p.ei)} mm. Die Messuhr ist auf dem Stapel ${fmt(summe(p.st), 3)} mm auf 0 gestellt und zeigt beim Bolzen ${vz(p.abw)} mm. a) Istmass? b) Ist der Bolzen gut?`,
    asks: (p) => {
      const ist = r3(summe(p.st) + p.abw);
      const R = p.abw > p.es ? 'Ausschuss: zu gross (nacharbeiten)' : p.abw < p.ei ? 'Ausschuss: zu klein' : 'gut';
      const W: Record<string, string> = {
        gut: `Prüfe die Grenzen: ${vz(p.abw)} liegt ${p.abw > p.es ? 'über dem oberen' : 'unter dem unteren'} Abmass.`,
        'Ausschuss: zu gross (nacharbeiten)': p.abw <= p.es ? `${vz(p.abw)} ist nicht grösser als das obere Abmass ${vz(p.es)}.` : '',
        'Ausschuss: zu klein': p.abw >= p.ei ? `${vz(p.abw)} ist nicht kleiner als das untere Abmass ${vz(p.ei)}.` : '',
      };
      const alle = ['gut', 'Ausschuss: zu gross (nacharbeiten)', 'Ausschuss: zu klein'];
      return [
        { k: 'a) Istmass', unit: 'mm', v: ist, d: 3, tol: 0.003 / ist },
        wahl('b) Urteil', p.o[0].filter((i) => i < 3), R, alle.filter((a) => a !== R).map((a) => [a, W[a]] as [string, string])),
      ];
    },
    fehler: (p) => [{ ask: 0, v: r3(summe(p.st) - p.abw), msg: 'Vorzeichen falsch. Plus an der Uhr heisst grösser als der Stapel.' }],
    tipps: () => ['Die Anzeige der Uhr ist direkt die Abweichung vom Nennmass.', 'Vergleiche die Anzeige mit dem oberen und unteren Abmass.', 'Zu gross bei einer Welle: nacharbeiten möglich. Zu klein: Ausschuss.'],
    loesung: (p) => {
      const ist = summe(p.st) + p.abw;
      return [
        `a) Istmass = ${fmt(summe(p.st), 3)} ${p.abw > 0 ? '+' : '−'} ${fmt(Math.abs(p.abw), 2)} = <b>${mm(ist, 3)}</b>`,
        `Grenzen: ${mm(summe(p.st) + p.ei, 3)} bis ${mm(summe(p.st) + p.es, 3)}`,
        `b) ${p.abw > p.es ? '<b>zu gross</b>: Ausschuss, Welle kann man nacharbeiten' : p.abw < p.ei ? '<b>zu klein</b>: Ausschuss' : '<b>gut</b>: liegt zwischen den Grenzen'}`,
      ];
    },
  }),

  // ---------------- Messregeln ----------------
  task({
    id: 'mr1', karte: 'regeln', stufe: 2, familie: 'rechnen', title: 'Warmes Werkstück messen',
    gen: () => ({ l: pick([100, 150, 200, 250, 400, 500]), T: rng(26, 45, 1) }),
    text: (p) => `Eine Stahlwelle (l = ${p.l} mm) kommt warm von der Drehmaschine. Sie hat ${p.T} °C. Die Zeichnung gilt bei 20 °C. Stahl: α = 0,000012 1/K. Um wie viel ist die Welle jetzt zu lang?`,
    asks: (p) => [{ k: 'Δl', unit: 'mm', v: r3(0.000012 * p.l * (p.T - 20)), d: 3, tol: 0.02 }],
    fehler: (p) => [{ ask: 0, v: r3(0.000012 * p.l * p.T), msg: `ΔT ist der Unterschied zu 20 °C: ${p.T} − 20 = ${p.T - 20} K, nicht ${p.T} K.` }],
    tipps: () => ['Längenänderung durch Wärme: Δl = α · l · ΔT', 'ΔT = gemessene Temperatur − 20 °C', 'l in mm einsetzen, dann kommt Δl in mm heraus.'],
    loesung: (p) => [`ΔT = ${p.T} − 20 = ${p.T - 20} K`, `Δl = α · l · ΔT = 0,000012 · ${p.l} mm · ${p.T - 20} = <b>${mm(0.000012 * p.l * (p.T - 20), 3)}</b>`, 'Bei IT6 ist das schon mehr als die halbe Toleranz. Darum: abkühlen lassen, dann messen.'],
  }),

  task({
    id: 'mr2', karte: 'regeln', stufe: 1, familie: 'schaetzen', title: 'Welches Messmittel?',
    gen: () => pick([
      { t: 'Länge eines Rohteils, 120 ± 0,5 mm', r: 'Messschieber (0,05 mm)', w: 'Die Toleranz ist gross. Der Messschieber reicht und ist schneller.' },
      { t: 'Wellenzapfen ⌀20 k6 (Toleranz 13 µm)', r: 'Bügelmessschraube (0,01 mm)', w: 'Eine Toleranz von 13 µm braucht mindestens 0,01 mm Auflösung.' },
      { t: '50 gleiche Bolzen ⌀30 h7 in Serie prüfen', r: 'Messuhr mit Endmassen (Vergleichsmessung)', w: 'Bei vielen gleichen Teilen stellt man einmal auf 0 und liest nur den Unterschied ab.' },
    ]),
    text: (p) => `Was nimmst du für diese Messung? <b>${p.t}</b>`,
    asks: (p) => {
      const alle = ['Messschieber (0,05 mm)', 'Bügelmessschraube (0,01 mm)', 'Messuhr mit Endmassen (Vergleichsmessung)', 'Stahlmassstab (0,5 mm)'];
      const W: Record<string, string> = {
        'Messschieber (0,05 mm)': 'Der Messschieber ist zu ungenau für so eine kleine Toleranz.',
        'Bügelmessschraube (0,01 mm)': 'Geht, ist aber für diese Aufgabe nicht die beste Wahl.',
        'Messuhr mit Endmassen (Vergleichsmessung)': 'Einstellen lohnt sich erst bei vielen gleichen Teilen.',
        'Stahlmassstab (0,5 mm)': 'Viel zu ungenau, höchstens für grobe Masse.',
      };
      const o = mische(4);
      const opts = o.map((i) => alle[i]);
      return [{ kind: 'choice' as const, k: 'Messmittel', opts, a: opts.indexOf(p.r), why: opts.map((x) => (x === p.r ? undefined : W[x])) }];
    },
    tipps: () => ['Faustregel: Das Messmittel soll etwa 10-mal genauer sein als die Toleranz.', 'Messschieber 0,05 mm, Messschraube 0,01 mm, Messuhr 0,01 mm.', 'Viele gleiche Teile: einmal einstellen, dann vergleichen.'],
    loesung: (p) => [`<b>${p.r}</b>`, p.w],
  }),

  task({
    id: 'mr3', karte: 'regeln', stufe: 2, familie: 'begruenden', title: 'Messregeln in der Werkstatt',
    gen: () => ({ o: reihen() }),
    text: () => 'Welche Regel stimmt?',
    asks: (p) => [
      wahl('a) Temperatur', p.o[0], 'Werkstück und Messmittel sollen beide etwa 20 °C haben', [
        ['Warm messen ist genauer, weil Stahl dann weicher ist', 'Warm ist das Werkstück länger. Die Zeichnung gilt bei 20 °C.'],
        ['Die Temperatur spielt erst ab 100 °C eine Rolle', 'Schon wenige Grad machen bei engen Toleranzen µm aus.'],
        ['Nur das Messmittel muss 20 °C haben', 'Beide dehnen sich. Am besten haben beide dieselbe Temperatur.'],
      ]),
      wahl('b) Vor dem Messen', p.o[1], 'Nullpunkt kontrollieren und Messflächen sauber wischen', [
        ['Messmittel einölen, damit es leicht läuft', 'Öl auf den Messflächen verfälscht den Wert.'],
        ['Werkstück mit Druckluft warm blasen', 'Druckluft kann Späne in die Augen blasen und ändert die Temperatur.'],
        ['Messschraube ganz fest zudrehen und dann nullen', 'Mit zu viel Kraft stimmt der Nullpunkt nicht. Ratsche benützen.'],
      ]),
    ],
    tipps: () => ['Alle Masse einer Zeichnung gelten bei 20 °C.', 'Schmutz und Öl liegen zwischen Messfläche und Werkstück.', 'Ein falscher Nullpunkt macht jeden Wert falsch.'],
    loesung: () => ['a) Werkstück und Messmittel bei etwa 20 °C, gleiche Temperatur.', 'b) Nullpunkt prüfen, Messflächen sauber und trocken.'],
  }),
];
