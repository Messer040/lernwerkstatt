// Kapitel «Normbezeichnungen: Schrauben, Muttern, Scheiben, Stifte, Niete» (P34, 11.12.2026).
// Quellen: Tabellenbuch Metall (TB) S. 218–249 und Normen-Auszug (NA) S. 244–276. Werte in tabellen.ts.
// Bezeichnungen wie im Normen-Auszug und in TopDesign (NA geht vor, Elias 12.12.): «Sechskantschraube ISO 4017-M12×80-8.8».
// Das TB schreibt mit Leerzeichen und x: «ISO 4017 – M12 x 80 – 8.8». Die TB-Form steht nur noch als Hinweis in Lösungen.
// Normnummern in Antworten: entweder bei allen Antworten einer Frage oder bei keiner (Regel Elias 24.11.).
import { task, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { antriebe, blindniet, kopfStempel, kegelstift, kopfmasse, mutter, scheibe, schraube, senkungKegel, senkungZyl, spannstift, stifte, type Antrieb, type Stift, ANTRIEB_NAME, STIFT_NAME } from './bilder';
import {
  BLIND, DURCH, KEGEL, KLASSEN, MUTTER_M, MUTTER_ZU, ROSTFREI, SCHEIBE_K, SCHEIBE_N, SENK_15065, SENK_74F, SENK_ZYL, SK, SPANN, STEIGUNG, TOL_REIHE, TORX, ZYL,
  naechsteL, nietH, nietL, re, rm, zugabe, z, type Gew, type Reihe,
} from './tabellen';

const o = () => [...Array(8)].map(() => mische(5));
const T = (x: string) => l(x);
/** Bezeichnung im NA-Stil (wie TopDesign) */
const bez = (ben: string, norm: string, nenn: string, wst: string) => `${ben} ${norm}-${nenn}-${wst}`;

// Schraubenarten für die Bezeichnung (TB S. 218–219, 221; NA Tab. 250/1)
type Schr = 'sk4014' | 'sk4017' | 'zyl' | 'senk';
const SCHR: Record<Schr, { ben: string; norm: string; was: string; d: Gew[]; l: number[]; fk: string[] }> = {
  sk4014: { ben: 'Sechskantschraube', norm: 'ISO 4014', was: 'Sechskantschraube mit Schaft', d: [6, 8, 10, 12, 16], l: [40, 45, 50, 55, 60, 70, 80, 90, 100], fk: ['5.6', '8.8', '10.9', 'A2-70'] },
  sk4017: { ben: 'Sechskantschraube', norm: 'ISO 4017', was: 'Sechskantschraube mit Gewinde bis zum Kopf', d: [5, 6, 8, 10, 12, 16], l: [16, 20, 25, 30, 35, 40, 45, 50], fk: ['5.6', '8.8', '10.9', 'A2-70', 'A4-70'] },
  zyl: { ben: 'Zylinderschraube', norm: 'ISO 4762', was: 'Zylinderschraube mit Innensechskant', d: [4, 5, 6, 8, 10, 12], l: [12, 16, 20, 25, 30, 35, 40, 45, 50, 55], fk: ['8.8', '10.9', '12.9', 'A2-70'] },
  senk: { ben: 'Senkschraube', norm: 'ISO 10642', was: 'Senkschraube mit Innensechskant', d: [4, 5, 6, 8, 10], l: [12, 16, 20, 25, 30, 35, 40], fk: ['8.8', '10.9'] },
};
const genSchr = (arten: Schr[] = ['sk4014', 'sk4017', 'zyl', 'senk']) => {
  const a = pick(arten), S = SCHR[a], d = pick(S.d);
  return { a, d, l: pick(S.l.filter((x) => x !== d)), fk: pick(S.fk) };
};


export const AUFGABEN: Task[] = [
  // ================================================================ Bezeichnung lesen und schreiben
  task({
    id: 'nb1', karte: 'lesen', stufe: 1, familie: 'bild', title: 'Schraubenbezeichnung lesen', src: 'TB S. 219, NA Tab. 250/1',
    gen: () => ({ ...genSchr(), o: o() }),
    draw: (p) => schraube(p.a as Schr, { d: 'd = ?', l: 'l = ?' }),
    text: (p) => `In der Stückliste steht: <b>${bez(SCHR[p.a as Schr].ben, SCHR[p.a as Schr].norm, `M${p.d}×${p.l}`, p.fk)}</b>. Lies die Bezeichnung.`,
    asks: (p) => [
      { k: 'a) Gewinde-Nenn-Ø d', unit: 'mm', v: p.d, exakt: true },
      { k: 'b) Länge l', unit: 'mm', v: p.l, exakt: true },
      wahl('c) Der Teil «' + SCHR[p.a as Schr].norm + '» ist …', p.o[0], 'die Nummer des Normblatts', [
        ['die Festigkeitsklasse der Schraube', 'Die Festigkeitsklasse steht am Schluss: ' + p.fk + '.'],
        ['die Nummer des Schraubenherstellers', 'Hersteller stehen nicht in der Normbezeichnung.'],
        ['die Bestellnummer im Lieferkatalog', 'Die Normnummer gilt bei allen Lieferanten gleich.'],
      ]),
      wahl('d) Der letzte Teil «' + p.fk + '» ist …', p.o[1], p.fk.startsWith('A') ? 'Stahlsorte und Festigkeitsklasse' : 'die Festigkeitsklasse der Schraube', [
        [p.fk.startsWith('A') ? 'Antrieb und Kopfform der Schraube' : 'der Werkstoff der Unterlegscheibe', p.fk.startsWith('A') ? 'A steht für austenitischen (rostfreien) Stahl, nicht für einen Antrieb.' : 'Die Scheibe hat eine eigene Bezeichnung.'],
        ['die Toleranzklasse des Gewindes', 'Die Gewindetoleranz (z. B. 6g) wird meist weggelassen.'],
        ['die Produktklasse der Schraube', 'Produktklassen heissen A, B oder C (TB S. 220).'],
      ]),
    ],
    fehler: (p) => [{ ask: 1, v: p.d, msg: 'Das ist d. Nach dem «×» steht die Länge l.' }],
    tipps: () => ['Aufbau: Benennung, dann Norm-Nenndaten-Festigkeitsklasse (oder Werkstoff), verbunden mit Bindestrichen.', 'M… ist das metrische Gewinde mit dem Nenn-Ø d, nach «×» kommt die Länge l.', 'Am Schluss steht die Festigkeitsklasse, z. B. 8.8, oder Stahlsorte und Klasse, z. B. A2-70.'],
    loesung: (p) => [
      `Benennung: ${SCHR[p.a as Schr].ben}. Norm: ${SCHR[p.a as Schr].norm} (${SCHR[p.a as Schr].was}).`,
      `Nenndaten: M${p.d} → d = ${p.d} mm, Länge l = ${p.l} mm.`,
      `${p.fk}: ${p.fk.startsWith('A') ? 'A = austenitischer Stahl, ' + p.fk.slice(0, 2) + ' = Stahlsorte, ' + p.fk.slice(3) + ' → R_m = ' + p.fk.slice(3) + ' · 10 N/mm²' : 'Festigkeitsklasse'}.`,
      'Das Tabellenbuch schreibt dieselbe Angabe mit Leerzeichen und x: ' + `${SCHR[p.a as Schr].norm} – M${p.d} x ${p.l} – ${p.fk}. In der Schule gilt die Form des Normen-Auszugs.`,
    ],
  }),

  task({
    id: 'nb2', karte: 'lesen', stufe: 2, familie: 'umgekehrt', title: 'Bezeichnung schreiben', src: 'TB S. 218–221',
    gen: () => ({ ...genSchr(['sk4014', 'sk4017', 'zyl']), o: o() }),
    draw: (p) => schraube(p.a as Schr, { d: `M${p.d}`, l: String(p.l) }),
    text: (p) => `Du brauchst eine <b>${SCHR[p.a as Schr].was}</b>, Gewinde M${p.d}, Länge ${p.l} mm, ${p.fk.startsWith('A') ? 'aus rostfreiem Stahl ' + p.fk : 'Festigkeitsklasse ' + p.fk}. Welche Bezeichnung ist richtig?`,
    asks: (p) => {
      const S = SCHR[p.a as Schr];
      const falschNorm = p.a === 'sk4014' ? 'ISO 4017' : p.a === 'sk4017' ? 'ISO 4014' : 'DIN 7984';
      const whyNorm = p.a === 'zyl' ? 'DIN 7984 ist die Zylinderschraube mit niedrigem Kopf (TB S. 218).' : `${falschNorm} ist die Sechskantschraube ${falschNorm === 'ISO 4014' ? 'mit Schaft' : 'mit Gewinde bis zum Kopf'}.`;
      return [wahl('Bezeichnung', p.o[0], bez(S.ben, S.norm, `M${p.d}×${p.l}`, p.fk), [
        [bez(S.ben, falschNorm, `M${p.d}×${p.l}`, p.fk), whyNorm],
        [bez(S.ben, S.norm, `${p.l}×M${p.d}`, p.fk), 'Reihenfolge: zuerst das Gewinde M…, dann die Länge.'],
        [bez(S.ben, S.norm, `M${p.l}×${p.d}`, p.fk), 'Nach M steht der Gewinde-Nenn-Ø, nicht die Länge.'],
      ])];
    },
    tipps: () => ['Zuerst die Norm zur Schraubenart suchen (TB «Schrauben – Übersicht»).', 'Nenndaten: M d×l (NA: ohne Leerzeichen, mit ×).', 'Zum Schluss Festigkeitsklasse oder Werkstoff.'],
    loesung: (p) => [`${bez(SCHR[p.a as Schr].ben, SCHR[p.a as Schr].norm, `M${p.d}×${p.l}`, p.fk)}`, `${SCHR[p.a as Schr].norm} = ${SCHR[p.a as Schr].was}.`],
  }),

  task({
    id: 'nb27', karte: 'lesen', stufe: 1, familie: 'fehler', title: 'Schreibweise nach Normen-Auszug', src: 'NA S. 250 ff. (Bezeichnung ungekürzt und abgekürzt), TopDesign Kap. 9',
    gen: () => {
      const t = pick([
        { ben: 'Sechskantschraube', kurz: '6kt-Schr', norm: 'ISO 4017', d: pick([8, 10, 12]), l: pick([30, 40, 60, 80]), k: '8.8', mutter: false },
        { ben: 'Zylinderschraube', kurz: 'Zyl-Schr', norm: 'ISO 4762', d: pick([5, 6, 8]), l: pick([12, 16, 20, 25]), k: '8.8', mutter: false },
        { ben: 'Sechskantmutter', kurz: '6kt-Mu', norm: 'ISO 4032', d: pick([8, 10, 12]), l: 0, k: '8', mutter: true },
      ]);
      return { ...t, o: o() };
    },
    text: (p) => `Du schreibst ${p.mutter ? 'eine Sechskantmutter M' + p.d + ', Festigkeitsklasse ' + p.k : 'eine ' + p.ben + ' M' + p.d + ', Länge ' + p.l + ' mm, Festigkeitsklasse ' + p.k} in die Stückliste. Welche Schreibweise entspricht dem Normen-Auszug?`,
    asks: (p) => {
      const n = p.mutter ? `M${p.d}` : `M${p.d}×${p.l}`;
      const nTB = p.mutter ? `M${p.d}` : `M${p.d} x ${p.l}`;
      return [
        wahl('a) Bezeichnung ungekürzt', p.o[0], `${p.ben} ${p.norm}-${n}-${p.k}`, [
          [`${p.ben} ${p.norm} – ${nTB} – ${p.k}`, 'So schreibt das Tabellenbuch (Leerzeichen, x). Der Normen-Auszug schreibt ohne Leerzeichen und mit ×.'],
          [p.mutter ? `${p.ben} ${p.norm}-${p.k}-M${p.d}` : `${p.ben} ${p.norm}-${p.k}-M${p.d}×${p.l}`, 'Die Festigkeitsklasse steht am Schluss.'],
          [p.mutter ? `${p.ben} ${p.norm}/M${p.d}/${p.k}` : `${p.ben} ${p.norm}-M${p.d}-${p.l}-${p.k}`, p.mutter ? 'Die Teile sind mit Bindestrichen verbunden, nicht mit Schrägstrichen.' : 'Zwischen Gewinde und Länge steht ×, kein Bindestrich.'],
        ]),
        wahl('b) Bezeichnung abgekürzt (Kurzform)', p.o[1], `${p.kurz} ${p.norm}-${n}-${p.k}`, [
          [`${p.kurz} ${p.norm}`, 'Die Kurzform kürzt nur die Benennung. Nenndaten und Klasse bleiben.'],
          [`${p.norm}-${n}`, 'Die Festigkeitsklasse fehlt.'],
          [`${p.kurz}-${n}-${p.k}`, 'Die Normnummer darf nie fehlen.'],
        ]),
      ];
    },
    tipps: () => ['Normen-Auszug: Norm-Nenndaten-Klasse ohne Leerzeichen, Gewinde × Länge mit dem Malzeichen ×.', 'Abgekürzt wird nur die Benennung: Sechskantschraube → 6kt-Schr, Zylinderschraube → Zyl-Schr, Sechskantmutter → 6kt-Mu.'],
    loesung: (p) => {
      const n = p.mutter ? `M${p.d}` : `M${p.d}×${p.l}`;
      return [`a) <b>${p.ben} ${p.norm}-${n}-${p.k}</b>`, `b) <b>${p.kurz} ${p.norm}-${n}-${p.k}</b>`, 'Das Tabellenbuch schreibt mit Leerzeichen und x. In der Schule (TopDesign, Normen-Auszug) gilt die Form ohne Leerzeichen.'];
    },
  }),

  task({
    id: 'nb3', karte: 'lesen', stufe: 3, familie: 'kette', title: 'Schraubenlänge für eine Durchsteckverbindung', src: 'TB S. 221, 240; NA Tab. 257/1',
    gen: () => {
      const d = pick([6, 8, 10, 12, 16] as Gew[]);
      const t1 = pick([5, 6, 8, 10, 12, 15]), t2 = pick([5, 6, 8, 10, 12, 15, 20]);
      return { d, t1, t2 };
    },
    draw: (p) => schraube('sk4017', { d: `M${p.d}`, l: 'l = ?' }),
    text: (p) => `Zwei Platten (${p.t1} mm und ${p.t2} mm) werden mit Sechskantschraube ISO 4017 M${p.d}, Scheibe ISO 7089 und Sechskantmutter ISO 4032 verschraubt. Das Gewinde soll mindestens 3 Gänge (3 · P) über die Mutter vorstehen. Scheibe h = ${z(SCHEIBE_N[p.d as Gew].h)} mm, Mutter m = ${z(MUTTER_M[p.d as Gew])} mm, P = ${z(STEIGUNG[p.d as Gew])} mm. Berechne a) die Mindestlänge, b) die genormte Nennlänge l.`,
    asks: (p) => {
      const lm = p.t1 + p.t2 + SCHEIBE_N[p.d as Gew].h + MUTTER_M[p.d as Gew] + 3 * STEIGUNG[p.d as Gew];
      return [{ k: 'a) l_min', unit: 'mm', v: lm, d: 2 }, { k: 'b) Nennlänge l', unit: 'mm', v: naechsteL(lm), exakt: true }];
    },
    fehler: (p) => {
      const lm = p.t1 + p.t2 + SCHEIBE_N[p.d as Gew].h + MUTTER_M[p.d as Gew] + 3 * STEIGUNG[p.d as Gew];
      const f = [{ ask: 0, v: p.t1 + p.t2 + MUTTER_M[p.d as Gew] + 3 * STEIGUNG[p.d as Gew], msg: 'Die Scheibe fehlt. Sie liegt auch unter der Mutter.' }];
      const unten = [2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 80, 90].filter((x) => x < lm).pop();
      if (unten && Math.abs(unten - naechsteL(lm)) > 0.5) f.push({ ask: 1, v: unten, msg: 'Abgerundet: Diese Schraube ist zu kurz. Immer auf die nächste genormte Länge aufrunden.' });
      return f;
    },
    tipps: () => ['Alles zusammenzählen, was die Schraube durchdringen muss.', 'l_min = t₁ + t₂ + h + m + 3 · P', 'Dann in der Reihe der Nennlängen (TB S. 221) aufrunden: … 30, 35, 40, 45, 50 …'],
    loesung: (p) => {
      const D = p.d as Gew, lm = p.t1 + p.t2 + SCHEIBE_N[D].h + MUTTER_M[D] + 3 * STEIGUNG[D];
      return [
        `${eq(`l_min = ${p.t1} + ${p.t2} + ${z(SCHEIBE_N[D].h)} + ${z(MUTTER_M[D])} + 3 · ${z(STEIGUNG[D])} = ${T(fmt(lm, 2) + ' mm')}`)}`,
        `Nächste Nennlänge nach oben: <b>l = ${naechsteL(lm)} mm</b> → Sechskantschraube ISO 4017-M${p.d}×${naechsteL(lm)}-8.8.`,
      ];
    },
  }),

  task({
    id: 'nb4', karte: 'lesen', stufe: 1, familie: 'begruenden', title: 'Alte DIN-Nummern und ISO-Nummern', src: 'TB S. 219, 221, 240, 248',
    gen: () => ({ n: pick([4014, 4017, 4032, 2338, 2339]), o: o() }),
    text: (p) => `Auf einer alten Zeichnung steht «DIN EN ${p.n + 20000}». Nach TB gilt: ISO-Nummer = DIN-EN-Nummer − 20000. Welche ISO-Nummer ist das? Beantworte danach die Fragen zu den alten DIN-Nummern.`,
    asks: (p) => [
      { k: 'a) ISO …', unit: '', v: p.n, exakt: true },
      wahl('b) Alte DIN 933 (Sechskantschraube, Gewinde bis Kopf) heisst heute …', p.o[0], 'ISO 4017', [['ISO 4014', 'ISO 4014 ersetzt DIN 931 (mit Schaft).'], ['ISO 4032', 'ISO 4032 ist die Sechskantmutter (ersetzt DIN 934).'], ['ISO 4762', 'ISO 4762 ist die Zylinderschraube mit Innensechskant.']]),
      wahl('c) Alte DIN 934 (Sechskantmutter) heisst heute …', p.o[1], 'ISO 4032', [['ISO 4017', 'Das ist die Sechskantschraube mit Gewinde bis Kopf.'], ['ISO 4035', 'ISO 4035 ist die niedrige Sechskantmutter.'], ['ISO 7040', 'ISO 7040 ist die Mutter mit Klemmteil.']]),
    ],
    fehler: (p) => [{ ask: 0, v: p.n + 20000, msg: 'Das ist die DIN-EN-Nummer. Für die ISO-Nummer 20000 abziehen.' }],
    tipps: () => ['TB: ISO-Nummer = DIN-EN-Nummer − 20000.', 'Beispiel aus dem TB: DIN EN 22338 = ISO 2338.', 'Die Tabellen im TB zeigen «Gültige Norm» und «Ersatz für».'],
    loesung: (p) => [`${p.n + 20000} − 20000 = <b>${p.n}</b> → ISO ${p.n}.`, 'b) DIN 933 → ISO 4017 (DIN 931 → ISO 4014). c) DIN 934 → ISO 4032.'],
  }),

  task({
    id: 'nb5', karte: 'lesen', stufe: 1, familie: 'begruenden', title: 'Stiftschraube wählen', src: 'TB S. 219, NA Tab. 250/1',
    gen: () => ({ w: pick(['Stahl', 'Gusseisen', 'Aluminiumlegierung']), d: pick([6, 8, 10, 12, 16]), o: o() }),
    text: (p) => `Eine Stiftschraube M${p.d} wird in ein Gehäuse aus <b>${p.w}</b> eingeschraubt. Das Einschraubende l_e hängt vom Werkstoff ab.`,
    asks: (p) => {
      const f = p.w === 'Stahl' ? 1 : p.w === 'Gusseisen' ? 1.25 : 2;
      return [
        wahl('a) Welche Norm passt?', p.o[0], p.w === 'Stahl' ? 'DIN 938' : p.w === 'Gusseisen' ? 'DIN 939' : 'DIN 835', ([['DIN 938', 'DIN 938: l_e ≈ 1 · d, für Stahl.'], ['DIN 939', 'DIN 939: l_e ≈ 1,25 · d, für Gusseisen.'], ['DIN 835', 'DIN 835: l_e ≈ 2 · d, für Aluminiumlegierungen.']] as [string, string][]).filter((x) => x[0] !== (p.w === 'Stahl' ? 'DIN 938' : p.w === 'Gusseisen' ? 'DIN 939' : 'DIN 835'))),
        { k: 'b) Einschraubende l_e ≈', unit: 'mm', v: f * p.d },
      ];
    },
    tipps: () => ['Weicher Werkstoff → längeres Einschraubende.', 'Stahl 1 · d, Gusseisen 1,25 · d, Aluminium 2 · d.', 'l_e = Faktor · d'],
    loesung: (p) => {
      const f = p.w === 'Stahl' ? 1 : p.w === 'Gusseisen' ? 1.25 : 2;
      return [`${eq('l_e = Faktor · d')}`, `${eq(`l_e ≈ ${z(f)} · ${p.d} mm = ${T(z(f * p.d) + ' mm')}`)}`, 'Weiche Werkstoffe brauchen mehr tragende Gewindegänge.'];
    },
  }),

  // ================================================================ Festigkeitsklassen
  task({
    id: 'nb6', karte: 'festigkeit', stufe: 1, familie: 'rechnen', title: 'Festigkeitsklasse: R_m und R_e', src: 'TB S. 220, NA Tab. 260/1–2',
    gen: () => ({ k: pick(KLASSEN) }),
    draw: (p) => kopfStempel(p.k),
    text: (p) => `Auf dem Schraubenkopf steht <b>${p.k}</b>. Berechne a) die Zugfestigkeit R_m und b) die Streckgrenze R_e.`,
    asks: (p) => [{ k: 'a) R_m', unit: 'N/mm²', v: rm(p.k) }, { k: 'b) R_e', unit: 'N/mm²', v: re(p.k) }],
    fehler: (p) => [
      { ask: 1, v: re(p.k) * 10, msg: 'Zu gross: R_e = erste Zahl · zweite Zahl · 10, nicht · 100.' },
      ...(Number(p.k.split('.')[1]) * 100 !== re(p.k) ? [{ ask: 1, v: Number(p.k.split('.')[1]) * 100, msg: 'Die zweite Zahl allein ist nicht R_e. Sie gibt das Verhältnis R_e : R_m an (· 10).' }] : []),
    ],
    tipps: () => ['Erste Zahl · 100 = R_m.', 'Erste Zahl · zweite Zahl · 10 = R_e.', 'Kontrolle: R_e : R_m = zweite Zahl : 10.'],
    loesung: (p) => {
      const [a, b] = p.k.split('.');
      return [`a) R_m = ${a} · 100 = <b>${rm(p.k)} N/mm²</b>`, `b) R_e = ${a} · ${b} · 10 = <b>${re(p.k)} N/mm²</b>`];
    },
  }),

  task({
    id: 'nb7', karte: 'festigkeit', stufe: 2, familie: 'umgekehrt', title: 'Welche Festigkeitsklasse?', src: 'TB S. 220',
    gen: () => ({ k: pick(['5.6', '5.8', '6.8', '8.8', '9.8', '10.9', '12.9']), o: o() }),
    text: (p) => `Ein Prüfbericht nennt für eine Schraube R_m = ${rm(p.k)} N/mm² und R_e = ${re(p.k)} N/mm². Welche Festigkeitsklasse hat sie?`,
    asks: (p) => {
      const kand = [...KLASSEN].filter((x) => x !== p.k).sort((x, y) => Math.abs(rm(x) - rm(p.k)) + Math.abs(re(x) - re(p.k)) - Math.abs(rm(y) - rm(p.k)) - Math.abs(re(y) - re(p.k))).slice(0, 3);
      return [wahl('Festigkeitsklasse', p.o[0], p.k, kand.map((x) => [x, `${x} hätte R_m = ${rm(x)} N/mm² und R_e = ${re(x)} N/mm².`] as [string, string]))];
    },
    tipps: () => ['Erste Zahl = R_m : 100.', 'Zweite Zahl = R_e : R_m · 10.', 'Beispiel: 640 : 800 = 0,8 → 8.'],
    loesung: (p) => [`Erste Zahl: ${rm(p.k)} : 100 = ${p.k.split('.')[0]}.`, `Zweite Zahl: ${re(p.k)} : ${rm(p.k)} · 10 = ${p.k.split('.')[1]}.`, `→ <b>${p.k}</b>`],
  }),

  task({
    id: 'nb8', karte: 'festigkeit', stufe: 1, familie: 'schaetzen', title: 'Kopfrechnen: Streckgrenze in Prozent', src: 'NA S. 260',
    gen: () => ({ k: pick(['4.6', '4.8', '5.6', '6.8', '8.8', '9.8', '10.9', '12.9']) }),
    text: (p) => `Ohne Taschenrechner: Bei einer Schraube <b>${p.k}</b> liegt die Streckgrenze bei wie viel Prozent der Zugfestigkeit?`,
    asks: (p) => [{ k: 'R_e : R_m', unit: '%', v: Number(p.k.split('.')[1]) * 10, exakt: true }],
    fehler: (p) => (p.k.split('.')[0] === p.k.split('.')[1] ? [] : [{ ask: 0, v: Number(p.k.split('.')[0]) * 10, msg: 'Die erste Zahl gehört zu R_m. Das Verhältnis steckt in der zweiten Zahl.' }]),
    tipps: () => ['Die zweite Zahl ist das 10-fache Verhältnis R_e : R_m.', 'Zweite Zahl · 10 = Prozent.', '.9 → 90 %, .8 → 80 %, .6 → 60 %.'],
    loesung: (p) => [`Zweite Zahl ${p.k.split('.')[1]} → R_e = <b>${Number(p.k.split('.')[1]) * 10} %</b> von R_m.`, 'Je höher dieser Wert, desto näher liegt die Streckgrenze am Bruch: wenig Reserve bis zum Bruch.'],
  }),

  task({
    id: 'nb9', karte: 'festigkeit', stufe: 1, familie: 'bild', title: 'Rostfreie Schraube A2-70', src: 'TB S. 220, NA Tab. 263/4',
    gen: () => ({ k: pick(Object.keys(ROSTFREI)), o: o() }),
    text: (p) => `Eine Schraube ist mit <b>${p.k}</b> bezeichnet. Lies Werte und Bedeutung aus dem TB.`,
    asks: (p) => [
      { k: 'a) Zugfestigkeit R_m', unit: 'N/mm²', v: ROSTFREI[p.k].rm },
      { k: 'b) Streckgrenze R_e (Tabelle)', unit: 'N/mm²', v: ROSTFREI[p.k].re },
      wahl('c) «' + p.k.slice(0, 2) + '» bedeutet …', p.o[0], p.k.startsWith('A4') ? 'rost- und säurebeständiger Stahl' : 'rostbeständiger austenitischer Stahl', [
        [p.k.startsWith('A4') ? 'rostbeständiger austenitischer Stahl' : 'rost- und säurebeständiger Stahl', p.k.startsWith('A4') ? 'Das ist A2.' : 'Das ist A4 (mit Molybdän).'],
        ['vergüteter Kohlenstoffstahl', 'A steht für austenitisch, also rostfrei.'],
        ['Aluminium mit 2 % Kupfer', 'A heisst hier austenitischer Stahl, nicht Aluminium.'],
      ]),
    ],
    fehler: (p) => [{ ask: 1, v: ROSTFREI[p.k].rm * 0.8, msg: 'Bei rostfreien Schrauben gibt es keine zweite Zahl. R_e steht in der Tabelle (TB S. 220).' }],
    tipps: () => ['A = austenitischer Stahl, Zahl danach = Stahlsorte.', 'Zahl nach dem Strich · 10 = R_m.', 'R_e aus der Tabelle «Werkstoffkennwerte» im TB.'],
    loesung: (p) => [`R_m = ${p.k.slice(3)} · 10 = <b>${ROSTFREI[p.k].rm} N/mm²</b>.`, `R_e = <b>${ROSTFREI[p.k].re} N/mm²</b> (Tabelle, gilt bis M20).`, 'A2 = rostbeständig. A4 = rost- und säurebeständig (Molybdän, z. B. Meerwasser, Lebensmittel).'],
  }),

  task({
    id: 'nb10', karte: 'festigkeit', stufe: 2, familie: 'begruenden', title: 'Passende Mutter zur Schraube', src: 'TB S. 240, NA Tab. 263/2',
    gen: () => ({ k: pick(Object.keys(MUTTER_ZU)), o: o() }),
    draw: () => mutter({ m: 'm', s: 's' }),
    text: (p) => `Eine Sechskantschraube hat die Festigkeitsklasse <b>${p.k}</b>. Welche Festigkeitsklasse braucht die Mutter (Regelfall nach NA, Mutterhöhe m ≥ 0,8 · d)?`,
    asks: (p) => [
      { k: 'a) Festigkeitsklasse der Mutter', unit: '', v: MUTTER_ZU[p.k], exakt: true },
      { k: 'b) Nennprüfspannung der Mutter', unit: 'N/mm²', v: MUTTER_ZU[p.k] * 100 },
      wahl('c) Eine Mutter der Klasse «04» ist …', p.o[0], 'niedrig, weniger belastbar', [['hochfest, für 10.9', 'Die 0 vorne heisst: niedrige Mutter, weniger belastbar.'], ['rostfrei, für A4', 'Rostfreie Muttern heissen z. B. A4-035.'], ['geschweisst, für Blech', 'Die Schweissmutter ist DIN 929, Werkstoff St.']]),
    ],
    fehler: (p) => (Number(p.k.split('.')[1]) === MUTTER_ZU[p.k] ? [] : [{ ask: 0, v: Number(p.k.split('.')[1]), msg: 'Die Mutter bekommt die erste Zahl der Schraube, nicht die zweite.' }]),
    tipps: () => ['Die Mutterklasse entspricht der ersten Zahl der Schraube.', '8.8 → 8, 10.9 → 10.', 'Nennprüfspannung = Kennzahl · 100 N/mm².'],
    loesung: (p) => [`Schraube ${p.k} → Mutter <b>${MUTTER_ZU[p.k]}</b>, z. B. Sechskantmutter ISO 4032-M12-${MUTTER_ZU[p.k]}.`, `Nennprüfspannung ${MUTTER_ZU[p.k]} · 100 = ${MUTTER_ZU[p.k] * 100} N/mm².`, 'Eine Mutter höherer Klasse darf man immer nehmen. 04 = niedrige Mutter (0,45 · d ≤ m < 0,8 · d), Prüfspannung 400 N/mm².'],
  }),

  task({
    id: 'nb11', karte: 'festigkeit', stufe: 3, familie: 'fehler', title: 'Fehler finden: Verschraubung 10.9', src: 'TB S. 240, 245',
    gen: () => ({ o: o() }),
    draw: () => senkungZyl({ scheibe: true, titel: 'Zylinderschraube 10.9 mit Scheibe' }),
    text: () => 'Lena bestellt für eine hoch belastete Verbindung: <b>Zylinderschraube ISO 4762-M10×40-10.9</b>, <b>Scheibe ISO 7092-10-200 HV</b> und für die Durchsteckvariante <b>Sechskantmutter ISO 4032-M10-8</b>. Was stimmt nicht?',
    asks: (p) => [
      wahl('a) Scheibe', p.o[0], 'Härteklasse zu tief, 300 HV nötig', [['Nenngrösse muss 10,5 heissen', 'Die Nenngrösse ist der Gewinde-Nenn-Ø: 10.'], ['kleine Reihe passt nicht zu Zylinderkopf', 'Die kleine Reihe ISO 7092 ist gerade für Zylinderschrauben.'], ['alles richtig bestellt', '200 HV reicht nur bis 8.8 (TB S. 245/246).']]),
      wahl('b) Mutter', p.o[1], 'Klasse zu tief, Klasse 10 nötig', [['Klasse zu hoch, Klasse 6 reicht', 'Zu schwach: Die Mutter würde vor der Schraube versagen.'], ['Gewinde M10 passt nicht', 'M10 passt zur Schraube M10.'], ['alles richtig bestellt', 'Zu 10.9 gehört eine Mutter der Klasse 10.']]),
    ],
    tipps: () => ['Scheiben: 200 HV bis 8.8, 300 HV bis 10.9.', 'Mutter: erste Zahl der Schraube.', 'Die schwächste Stelle bestimmt die Verbindung.'],
    loesung: () => ['a) Scheibe ISO 7092-10-300 HV (300 HV für Schrauben bis 10.9).', 'b) Sechskantmutter ISO 4032-M10-10.'],
  }),

  // ================================================================ Kopfformen und Antriebe
  task({
    id: 'nb12', karte: 'kopf', stufe: 1, familie: 'bild', title: 'Antriebe erkennen', src: 'TB S. 235, NA S. 248–249',
    gen: () => {
      const alle: Antrieb[] = ['sechskant', 'innensechskant', 'innensechsrund', 'kreuzH', 'kreuzZ', 'schlitz'];
      const r = mische(6).slice(0, 4).map((i) => alle[i]);
      return { r, f: [mische(5), mische(5), mische(5), mische(5)] };
    },
    draw: (p) => antriebe(p.r as Antrieb[]),
    text: () => 'Vier Schraubenköpfe von oben. Benenne den Antrieb.',
    asks: (p) => (p.r as Antrieb[]).map((a, i) => {
      const nah: Record<Antrieb, Antrieb[]> = {
        sechskant: ['innensechskant', 'innensechsrund', 'schlitz'], innensechskant: ['innensechsrund', 'sechskant', 'kreuzZ'], innensechsrund: ['innensechskant', 'kreuzZ', 'sechskant'],
        kreuzH: ['kreuzZ', 'innensechsrund', 'schlitz'], kreuzZ: ['kreuzH', 'innensechsrund', 'innensechskant'], schlitz: ['kreuzH', 'sechskant', 'innensechskant'],
      };
      const why: Record<Antrieb, string> = {
        sechskant: 'Sechskant: Aussenform sechseckig, Schlüssel greift aussen.', innensechskant: 'Innensechskant: sechseckiges Loch, Schlüsselweite SW.', innensechsrund: 'Innensechsrund: Loch mit sechs runden Nasen (Torx).',
        kreuzH: 'Form H (Phillips): einfaches Kreuz.', kreuzZ: 'Form Z (Pozidriv): Kreuz mit vier feinen Zusatzlinien.', schlitz: 'Längsschlitz: ein gerader Schlitz.',
      };
      return wahl(`${'ABCD'[i]}`, p.f[i], ANTRIEB_NAME[a], nah[a].map((x) => [ANTRIEB_NAME[x], why[x]] as [string, string]));
    }),
    tipps: () => ['Greift das Werkzeug aussen oder innen?', 'Sechs Ecken oder sechs runde Nasen?', 'Kreuz mit Zusatzlinien = Form Z (Pozidriv).'],
    loesung: (p) => [(p.r as Antrieb[]).map((a, i) => `${'ABCD'[i]} ${ANTRIEB_NAME[a]}`).join(', ') + '.', 'Innensechsrund überträgt das Drehmoment besser als Innensechskant und rutscht weniger aus (NA 4.1.7.3).'],
  }),

  task({
    id: 'nb13', karte: 'kopf', stufe: 2, familie: 'rechnen', title: 'Welches Werkzeug?', src: 'TB S. 235, NA Tab. 254/1',
    gen: () => {
      const art = pick(['sechskant', 'innensechskant', 'innensechsrund'] as const);
      const d = pick((art === 'innensechsrund' ? [3, 4, 5, 6, 10, 12, 16] : [3, 4, 5, 6, 8, 10, 12, 16, 20]) as Gew[]);
      return { art, d };
    },
    draw: (p) => antriebe([p.art as Antrieb], ANTRIEB_NAME[p.art as Antrieb] + ` M${p.d}`),
    text: (p) => `Du montierst eine Schraube M${p.d} mit <b>${ANTRIEB_NAME[p.art as Antrieb]}</b>${p.art === 'sechskant' ? ' (ISO 4017)' : ' (Zylinderschraube ISO 4762)'}. Welche Werkzeuggrösse brauchst du? ${p.art === 'innensechsrund' ? 'Gib die Zahl nach dem T an.' : 'Gib die Schlüsselweite SW in mm an.'}`,
    asks: (p) => [{ k: p.art === 'innensechsrund' ? 'T' : 'SW', unit: p.art === 'innensechsrund' ? '' : 'mm', v: p.art === 'sechskant' ? SK[p.d as Gew].s : p.art === 'innensechskant' ? ZYL[p.d as Gew].s : TORX[p.d as Gew]!, exakt: true }],
    fehler: (p) => (p.art === 'innensechskant' ? [{ ask: 0, v: SK[p.d as Gew].s, msg: 'Das ist SW für den Sechskant aussen. Innensechskant ist kleiner (TB S. 235).' }] : p.art === 'sechskant' ? [{ ask: 0, v: ZYL[p.d as Gew].s, msg: 'Das ist der Innensechskant der Zylinderschraube. Aussen ist SW grösser.' }] : []),
    tipps: () => ['Tabelle «Antriebsarten von Schrauben» (TB S. 235): Werkzeuggrösse/Gewinde d.', 'Sechskant M8 = SW13, Innensechskant M8 = SW6.', 'Innensechsrund: T-Nummer, z. B. T30 für M6.'],
    loesung: (p) => [`${ANTRIEB_NAME[p.art as Antrieb]} M${p.d}: <b>${p.art === 'innensechsrund' ? 'T' + TORX[p.d as Gew] : 'SW ' + z(p.art === 'sechskant' ? SK[p.d as Gew].s : ZYL[p.d as Gew].s)}</b>.`, 'Merke: SW Innensechskant ≈ halbe SW Sechskant.'],
  }),

  task({
    id: 'nb14', karte: 'kopf', stufe: 1, familie: 'begruenden', title: 'Kopfform nach Einsatz wählen', src: 'TB S. 218–219',
    gen: () => ({ o: o() }),
    text: () => 'Welche Schraube passt zur Anforderung? (Normnummern stehen in der Erklärung.)',
    asks: (p) => [
      wahl('a) Kopf soll in einer Senkung verschwinden, wenig Platz', p.o[0], 'Zylinderschraube mit Innensechskant', [['Sechskantschraube mit Schaft', 'ISO 4014 braucht Platz für den Schlüssel aussen.'], ['Zylinderschraube mit Schlitz', 'ISO 1207: Kleinschraube, geringe Belastbarkeit.'], ['Sechskantschraube mit Flansch', 'Der Flansch braucht noch mehr Platz.']]),
      wahl('b) Kopf bündig mit der Oberfläche, hohe Belastung', p.o[1], 'Senkschraube mit Innensechskant', [['Senkschraube mit Schlitz', 'ISO 2009: Schlitz, geringere Belastbarkeit.'], ['Linsensenkschraube mit Schlitz', 'ISO 2010: Linse steht vor, Schlitz.'], ['Zylinderschraube mit Innensechskant', 'ISO 4762: braucht eine zylindrische Senkung, Kopf nicht kegelig.']]),
      wahl('c) Bauteil auf Querkraft lagegenau fixieren', p.o[2], 'Passschraube', [['Dehnschraube', 'Die Dehnschraube (ISO 24015) ist für dynamische Längsbelastung.'], ['Stiftschraube', 'Die Stiftschraube wird ins Gehäuse eingeschraubt.'], ['Gewindestift', 'Ein Gewindestift sichert nur die Lage auf Druck.']]),
      wahl('d) Hebel auf Welle auf Druck sichern, kein Kopf', p.o[3], 'Gewindestift mit Zapfen', [['Passschraube mit Bund', 'Die Passschraube (DIN 609) hat einen Kopf.'], ['Stiftschraube mit Mutter', 'Die Stiftschraube braucht eine Mutter.'], ['Senkschraube mit Schlitz', 'Sie hat einen Kopf.']]),
      wahl('e) Maschine anheben', p.o[4], 'Ringschraube', [['Augenschraube', 'Die Augenschraube (DIN 444) ist für Gelenke.'], ['Verschlussschraube', 'DIN 908/910 verschliesst Ölbohrungen.'], ['Passschraube', 'Sie überträgt Querkräfte.']]),
    ],
    tipps: () => ['Innensechskant: Schlüssel greift innen, Kopf lässt sich versenken.', 'Bündig = kegeliger Senkkopf.', 'Passschaft = genau gefertigter Schaft für Querkräfte.'],
    loesung: () => ['a) ISO 4762. b) ISO 10642. c) Passschraube DIN 609. d) Gewindestift mit Zapfen ISO 4028 (Innensechskant) oder DIN EN 27435 (Schlitz). e) Ringschraube DIN 580.', 'Gewindestifte übertragen keine Drehmomente zwischen Welle und Nabe (TB S. 219).'],
  }),

  task({
    id: 'nb15', karte: 'kopf', stufe: 2, familie: 'bild', title: 'Kopfmasse aus der Tabelle', src: 'NA Tab. 254/1, TB S. 221',
    gen: () => ({ art: pick(['sk', 'zyl'] as const), d: pick([4, 5, 6, 8, 10, 12, 16, 20] as Gew[]) }),
    draw: (p) => kopfmasse(p.art as 'sk' | 'zyl', p.art === 'sk' ? { k: 'k', s: 's', e: 'e' } : { k: 'k', s: 's', dk: 'd_k' }),
    text: (p) => `${p.art === 'sk' ? 'Sechskantschraube ISO 4017' : 'Zylinderschraube ISO 4762'} M${p.d}. Lies die Kopfmasse aus der Tabelle${p.art === 'zyl' ? ' (Höchstmasse)' : ''}.`,
    asks: (p) => p.art === 'sk'
      ? [{ k: 'a) Kopfhöhe k', unit: 'mm', v: SK[p.d as Gew].k, exakt: true, d: 1 }, { k: 'b) Schlüsselweite s', unit: 'mm', v: SK[p.d as Gew].s, exakt: true, d: 1 }, { k: 'c) Eckenmass e (min.)', unit: 'mm', v: SK[p.d as Gew].e, d: 2, tol: 0.006 }]
      : [{ k: 'a) Kopfhöhe k', unit: 'mm', v: ZYL[p.d as Gew].k, exakt: true, d: 1 }, { k: 'b) Kopf-Ø d_k', unit: 'mm', v: ZYL[p.d as Gew].dk, exakt: true, d: 1 }, { k: 'c) Innensechskant s', unit: 'mm', v: ZYL[p.d as Gew].s, exakt: true, d: 1 }],
    fehler: (p) => (p.art === 'sk' ? [{ ask: 1, v: SK[p.d as Gew].e, msg: 'Das ist das Eckenmass e. Die Schlüsselweite s misst man über die Flächen.' }] : [{ ask: 2, v: SK[p.d as Gew].s, msg: 'Das ist s der Sechskantschraube aussen. Gefragt ist der Innensechskant.' }]),
    tipps: (p) => [p.art === 'sk' ? 's über die Flächen, e über die Ecken, e > s.' : 'Bei ISO 4762 gilt grob: k = d, d_k ≈ 1,5 · d.', 'Zeile mit dem Gewinde suchen.', 'TB-Faustregel (S. 121): e ≈ 2 · d, s ≈ 0,87 · e – für Zeichnungen, nicht für Bestellungen.'],
    loesung: (p) => (p.art === 'sk'
      ? [`M${p.d}: k = ${z(SK[p.d as Gew].k)} mm, s = ${z(SK[p.d as Gew].s)} mm, e = ${z(SK[p.d as Gew].e)} mm.`, 'TB nennt s auch «SW» und e auf eine Stelle gerundet.']
      : [`M${p.d}: k = ${z(ZYL[p.d as Gew].k)} mm, d_k = ${z(ZYL[p.d as Gew].dk)} mm, s = ${z(ZYL[p.d as Gew].s)} mm.`]),
  }),

  // ================================================================ Durchgangslöcher und Senkungen
  task({
    id: 'nb16', karte: 'loecher', stufe: 1, familie: 'rechnen', title: 'Durchgangsloch nach Reihe', src: 'TB S. 220, NA Tab. 258/1',
    gen: () => ({ d: pick([3, 4, 5, 6, 8, 10, 12, 16, 20] as Gew[]), r: pick(['fein', 'mittel', 'grob'] as Reihe[]), o: o() }),
    draw: (p) => senkungZyl({ dh: 'd_h = ?', titel: 'Durchgangsloch d_h' }),
    text: (p) => `Für eine Schraube M${p.d} bohrst du ein Durchgangsloch, Reihe <b>${p.r}</b> (ISO 273).`,
    asks: (p) => [
      { k: 'a) d_h', unit: 'mm', v: DURCH[p.d as Gew][p.r as Reihe], exakt: true, d: 1 },
      wahl('b) Toleranzklasse von d_h', p.o[0], TOL_REIHE[p.r as Reihe], (['H12', 'H13', 'H14'].filter((x) => x !== TOL_REIHE[p.r as Reihe])).map((x) => [x, 'fein H12, mittel H13, grob H14 (TB S. 220).'] as [string, string])),
    ],
    fehler: (p) => (['fein', 'mittel', 'grob'] as Reihe[]).filter((r) => r !== p.r && DURCH[p.d as Gew][r] !== DURCH[p.d as Gew][p.r as Reihe]).map((r) => ({ ask: 0, v: DURCH[p.d as Gew][r], msg: `Das ist die Reihe ${r}. Gefragt ist ${p.r}.` })),
    tipps: () => ['TB «Durchgangslöcher für Schrauben» oder NA Tab. 258/1.', 'Spalte nach der Reihe wählen.', 'Standard für Senkungen ist «mittel».'],
    loesung: (p) => [`M${p.d}, Reihe ${p.r}: <b>d_h = ${z(DURCH[p.d as Gew][p.r as Reihe])} mm ${TOL_REIHE[p.r as Reihe]}</b>.`, 'Der NA empfiehlt, die Toleranz in der Zeichnung anzugeben, z. B. ⌀9 H13.'],
  }),

  task({
    id: 'nb17', karte: 'loecher', stufe: 2, familie: 'rechnen', title: 'Senkung für Zylinderschraube', src: 'TB S. 237, NA Tab. 254/1',
    gen: () => ({ d: pick([4, 5, 6, 8, 10, 12, 16, 20] as Gew[]) }),
    draw: () => senkungZyl({ d1: 'd₁ = ?', t: 't = ?', dh: 'd_h' }),
    text: (p) => `Eine Zylinderschraube ISO 4762 M${p.d} soll ohne Unterlegteil bündig versenkt werden (DIN 974-1, Reihe 1). Kopfhöhe k_max = ${z(ZYL[p.d as Gew].k)} mm. Bestimme a) den Senkdurchmesser d₁ und b) die Senktiefe t = k_max + Z.`,
    asks: (p) => [{ k: 'a) d₁', unit: 'mm', v: SENK_ZYL[p.d as Gew].r1, exakt: true, d: 1 }, { k: 'b) t', unit: 'mm', v: ZYL[p.d as Gew].k + zugabe(p.d) }],
    fehler: (p) => [{ ask: 1, v: ZYL[p.d as Gew].k, msg: 'Die Zugabe Z fehlt. Sonst steht der Kopf je nach Toleranz leicht vor.' }, { ask: 0, v: ZYL[p.d as Gew].dk, msg: 'Das ist der Kopf-Ø d_k. Die Senkung ist grösser (Spiel).' }],
    tipps: () => ['d₁ aus TB «Senkungen für Schrauben mit Zylinderkopf», Reihe 1.', 'Zugabe Z: über 1,4 bis 6 mm → 0,4; über 6 bis 20 mm → 0,6.', 't = k_max + Z'],
    loesung: (p) => [`${eq('t = k_max + Z')}`, `a) d₁ = ${z(SENK_ZYL[p.d as Gew].r1)} mm (H13).`, `b) t = ${z(ZYL[p.d as Gew].k)} + ${z(zugabe(p.d))} = <b>${z(ZYL[p.d as Gew].k + zugabe(p.d))} mm</b> (TB-Tabelle: t = ${z(SENK_ZYL[p.d as Gew].t)} mm).`, 'DIN 974 sieht keine Kurzbezeichnung vor: Senkung in der Zeichnung bemassen.'],
  }),

  task({
    id: 'nb18', karte: 'loecher', stufe: 3, familie: 'kette', title: 'Senktiefe mit Scheibe', src: 'TB S. 237, NA Tab. 257/1',
    gen: () => ({ d: pick([5, 6, 8, 10, 12, 16] as Gew[]) }),
    draw: () => senkungZyl({ d1: 'd₁ = ?', t: 't = ?', scheibe: true, titel: 'Senkung mit Scheibe ISO 7092' }),
    text: (p) => `Zylinderschraube ISO 4762 M${p.d} mit Scheibe ISO 7092 (kleine Reihe) in einer Senkung nach DIN 974-1. Rechne näherungsweise mit k = ${z(ZYL[p.d as Gew].k)} mm und Scheibenhöhe h = ${z(SCHEIBE_K[p.d as Gew].h)} mm (Fussnote TB). Bestimme a) d₁ (Reihe 4) und b) die Senktiefe t.`,
    asks: (p) => [{ k: 'a) d₁', unit: 'mm', v: SENK_ZYL[p.d as Gew].r4, exakt: true, d: 1 }, { k: 'b) t', unit: 'mm', v: ZYL[p.d as Gew].k + SCHEIBE_K[p.d as Gew].h + zugabe(p.d) }],
    fehler: (p) => [
      { ask: 1, v: ZYL[p.d as Gew].k + zugabe(p.d), msg: 'Die Scheibe fehlt: t = k + h + Z.' },
      ...(SENK_ZYL[p.d as Gew].r1 !== SENK_ZYL[p.d as Gew].r4 ? [{ ask: 0, v: SENK_ZYL[p.d as Gew].r1, msg: 'Reihe 1 gilt ohne Unterlegteil. Mit Scheibe ISO 7092 gilt Reihe 4.' }] : []),
    ],
    tipps: () => ['Mit Scheibe wird die Senkung tiefer und breiter.', 'Reihe 4 = Scheiben ISO 7092.', 't = k_max + h_max + Z'],
    loesung: (p) => {
      const t = ZYL[p.d as Gew].k + SCHEIBE_K[p.d as Gew].h + zugabe(p.d);
      return [`${eq('t = k_max + h_max + Z')}`, `a) d₁ = ${z(SENK_ZYL[p.d as Gew].r4)} mm (Reihe 4).`, `b) t = ${z(ZYL[p.d as Gew].k)} + ${z(SCHEIBE_K[p.d as Gew].h)} + ${z(zugabe(p.d))} = <b>${z(t)} mm</b>.`];
    },
  }),

  task({
    id: 'nb19', karte: 'loecher', stufe: 2, familie: 'bild', title: 'Kegelige Senkung für Senkschrauben', src: 'TB S. 236, NA Tab. 259/1',
    gen: () => {
      const art = pick(['kreuz', 'innen'] as const);
      const d = pick((art === 'kreuz' ? [3, 4, 5, 6, 8, 10] : [4, 5, 6, 8, 10, 12, 16]) as Gew[]);
      return { art, d, o: o() };
    },
    draw: () => senkungKegel({ d1: 'd₁ = ?', d2: 'd₂ = ?' }),
    text: (p) => `Senkschraube M${p.d} <b>${p.art === 'kreuz' ? 'mit Kreuzschlitz (ISO 7046)' : 'mit Innensechskant (ISO 10642)'}</b>. Lies die Senkung aus dem TB.`,
    asks: (p) => {
      const t = p.art === 'kreuz' ? SENK_15065[p.d as Gew]! : SENK_74F[p.d as Gew]!;
      return [
        wahl('a) Welche Senkung?', p.o[0], p.art === 'kreuz' ? 'Senkung ISO 15065-' + p.d : 'Senkung DIN 74-F' + p.d, [
          [p.art === 'kreuz' ? 'Senkung DIN 74-F' + p.d : 'Senkung ISO 15065-' + p.d, p.art === 'kreuz' ? 'DIN 74 Form F gilt für Innensechskant ISO 10642.' : 'ISO 15065 gilt für Kreuzschlitz, Schlitz und Innensechsrund.'],
          ['Senkung DIN 74-A' + p.d, 'Form A ist für Holzschrauben.'],
          ['Senkung DIN 74-E' + p.d, 'Form E ist für Senkschrauben im Stahlbau (75° bzw. 60°).'],
        ]),
        { k: 'b) Durchgangsloch d₁', unit: 'mm', v: t.d1, exakt: true, d: 1 },
        { k: 'c) Senk-Ø d₂' + (p.art === 'kreuz' ? ' (min.)' : ''), unit: 'mm', v: t.d2, d: 1 },
      ];
    },
    fehler: (p) => {
      const t = p.art === 'kreuz' ? SENK_15065[p.d as Gew]! : SENK_74F[p.d as Gew]!;
      return [{ ask: 1, v: p.d, msg: 'Das Loch braucht Spiel: d₁ = Durchgangsloch Reihe mittel, grösser als d.' }, ...(Math.abs(t.d2 - 2 * p.d) / t.d2 > 0.03 ? [{ ask: 2, v: 2 * p.d, msg: '2 · d ist nur die Zeichen-Faustregel. Für die Fertigung gilt die Tabelle.' }] : [])];
    },
    tipps: () => ['Kreuzschlitz, Schlitz, Innensechsrund → ISO 15065. Innensechskant ISO 10642 → DIN 74 Form F.', 'Senkwinkel 90°.', 'd₁ = Durchgangsloch mittel H13.'],
    loesung: (p) => {
      const t = p.art === 'kreuz' ? SENK_15065[p.d as Gew]! : SENK_74F[p.d as Gew]!;
      return [p.art === 'kreuz' ? `Senkung ISO 15065-${p.d}: d₁ = ${z(t.d1)} mm H13, d₂ min. = ${z(t.d2)} mm, 90°.` : `Senkung DIN 74-F${p.d}: d₁ = ${z(t.d1)} mm H13, d₂ = ${z(t.d2)} mm H13, 90°.`, p.art === 'innen' ? 'Der NA gibt d₂ mit zwei Stellen an (z. B. 13,71 statt 13,7). Beides gilt.' : 'In der Zeichnung darf man vereinfacht «ISO 15065-' + p.d + '» an die Senkung schreiben (NA Fig. 259/6).'];
    },
  }),

  // ================================================================ Muttern und Scheiben
  task({
    id: 'nb20', karte: 'mutter', stufe: 1, familie: 'bild', title: 'Mutterbezeichnung lesen', src: 'TB S. 239–240, NA S. 256',
    gen: () => ({ d: pick([6, 8, 10, 12, 16, 20] as Gew[]), k: pick([5, 6, 8, 10]), o: o() }),
    draw: (p) => mutter({ m: 'm = ?', s: 's = ?' }),
    text: (p) => `Stückliste: <b>Sechskantmutter ISO 4032-M${p.d}-${p.k}</b>.`,
    asks: (p) => [
      { k: 'a) Mutterhöhe m (max.)', unit: 'mm', v: MUTTER_M[p.d as Gew], exakt: true, d: 1 },
      { k: 'b) Schlüsselweite s', unit: 'mm', v: SK[p.d as Gew].s, exakt: true },
      { k: 'c) Nennprüfspannung', unit: 'N/mm²', v: p.k * 100 },
      (() => {
        const X = ['5.8', '6.8', '8.8', '10.9', '12.9'], c = X[[5, 6, 8, 10].indexOf(p.k)];
        const w = X.filter((x) => x !== c).sort((x, y) => Math.abs(X.indexOf(x) - X.indexOf(c)) - Math.abs(X.indexOf(y) - X.indexOf(c))).slice(0, 3);
        return wahl('d) Bis zu welcher Schraube passt die Mutter?', p.o[0], `bis ${c}`, w.map((x) => [`bis ${x}`, X.indexOf(x) > X.indexOf(c) ? 'Zu hoch: Die Mutter wäre schwächer als die Schraube.' : `Passt auch, ist aber nicht die Grenze. Die Grenze ist ${c}.`] as [string, string]));
      })(),
    ],
    fehler: (p) => [{ ask: 0, v: 0.8 * p.d, msg: '0,8 · d ist die Faustregel (TB S. 121). Für die Bestellung gilt die Tabelle.' }],
    tipps: () => ['ISO 4032 = Sechskantmutter Typ 1, Regelgewinde, m ≥ 0,8 · d.', 'm und s aus NA Tab. 256/1 oder TB S. 240.', 'Prüfspannung = Kennzahl · 100 N/mm².'],
    loesung: (p) => [`M${p.d}: m = ${z(MUTTER_M[p.d as Gew])} mm, s = ${z(SK[p.d as Gew].s)} mm (gleich wie der Schraubenkopf).`, `Klasse ${p.k}: Nennprüfspannung ${p.k * 100} N/mm², passt zu Schrauben bis zur gleichen Klasse (${p.k}.x).`],
  }),

  task({
    id: 'nb21', karte: 'mutter', stufe: 2, familie: 'fehler', title: 'Fehler finden: Scheibe bestellt', src: 'TB S. 245–246, NA S. 257',
    gen: () => ({ d: pick([6, 8, 10, 12, 16, 20] as Gew[]), o: o() }),
    draw: (p) => scheibe({ d1: 'd₁', d2: 'd₂', h: 'h', titel: 'Flache Scheibe ISO 7089' }),
    text: (p) => `Für eine Sechskantschraube M${p.d} (8.8) bestellt Timo: <b>Scheibe ISO 7089-${z(SCHEIBE_N[p.d as Gew].d1)} -200 HV</b>. Er hat den Lochdurchmesser der Scheibe hingeschrieben.`,
    asks: (p) => [
      wahl('a) Was ist falsch?', p.o[0], 'Nenngrösse = Gewinde-Nenn-Ø', [['Härteklasse muss 300 HV sein', '200 HV reicht bis 8.8 (TB S. 246).'], ['Norm muss ISO 7092 sein', 'ISO 7092 ist die kleine Reihe für Zylinderschrauben. Für Sechskant passt ISO 7089.'], ['nichts, die Angabe stimmt', `Die Nenngrösse ist ${p.d}, nicht der Loch-Ø ${z(SCHEIBE_N[p.d as Gew].d1)}.`]]),
      { k: 'b) richtige Nenngrösse', unit: '', v: p.d, exakt: true },
      { k: 'c) Aussen-Ø d₂', unit: 'mm', v: SCHEIBE_N[p.d as Gew].d2, exakt: true },
      { k: 'd) Dicke h', unit: 'mm', v: SCHEIBE_N[p.d as Gew].h, exakt: true, d: 1 },
    ],
    fehler: (p) => [{ ask: 1, v: SCHEIBE_N[p.d as Gew].d1, msg: 'Das ist der Loch-Ø d₁. Die Nenngrösse ist der Gewinde-Nenn-Ø.' }, { ask: 2, v: SCHEIBE_K[p.d as Gew].d2, msg: 'Das ist d₂ der kleinen Reihe ISO 7092.' }],
    tipps: () => ['TB: Nenngrösse = Gewinde-Nenn-Ø.', 'ISO 7089 = normale Reihe (für Sechskant), ISO 7092 = kleine Reihe (für Zylinderköpfe).', 'd₂ und h aus NA Tab. 257/1.'],
    loesung: (p) => [`Richtig: <b>Scheibe ISO 7089-${p.d}-200 HV</b>.`, `d₁ = ${z(SCHEIBE_N[p.d as Gew].d1)} mm, d₂ = ${z(SCHEIBE_N[p.d as Gew].d2)} mm, h = ${z(SCHEIBE_N[p.d as Gew].h)} mm.`, 'Der NA schreibt «Scheibe ISO 7089-12-200 HV», das TB «Scheibe ISO 7090-8-300 HV – A2».'],
  }),

  task({
    id: 'nb22', karte: 'mutter', stufe: 1, familie: 'begruenden', title: 'Welche Mutter?', src: 'TB S. 238–239',
    gen: () => ({ o: o() }),
    text: () => 'Wähle die Mutter. (Normnummern stehen in der Erklärung.)',
    asks: (p) => [
      wahl('a) selbstsichernd, Betrieb bis etwa 70 °C', p.o[0], 'Sechskantmutter mit Klemmteil aus Kunststoff', [['Sechskantmutter mit Klemmteil aus Metall', 'ISO 7719: Ganzmetall, für höhere Temperaturen.'], ['niedrige Sechskantmutter ohne Klemmteil', 'ISO 4035: niedrig, nicht selbstsichernd.'], ['Sechskantmutter mit Flansch ohne Klemmteil', 'EN 1661: verteilt die Pressung, sichert nicht.']]),
      wahl('b) Sicherung mit Splint, z. B. Lenkung', p.o[1], 'Kronenmutter', [['Hutmutter', 'DIN 1587: schützt das Gewindeende.'], ['Nutmutter', 'DIN 70852/981: für Wellen.'], ['Rändelmutter', 'DIN 466: von Hand.']]),
      wahl('c) dichter Abschluss, Schutz vor Verletzung', p.o[2], 'Hutmutter', [['Kronenmutter', 'DIN 935: Splintsicherung.'], ['Schweissmutter', 'DIN 929: wird aufgeschweisst.'], ['Ringmutter', 'DIN 582: Transportöse.']]),
      wahl('d) Wälzlager axial fixieren, Lagerspiel einstellen', p.o[3], 'Nutmutter mit Sicherungsblech', [['Kronenmutter mit Splint', 'Sie braucht eine Querbohrung in der Schraube.'], ['Hutmutter mit Scheibe', 'Sie deckt nur ab.'], ['Spannschlossmutter mit Gegenmutter', 'DIN 1479: für Gewindestangen.']]),
    ],
    tipps: () => ['Klemmteil aus Polyamid hält nur bis etwa 70 °C (Normen-Auszug; TB S. 238: 120 °C).', 'Krone = Schlitze für den Splint.', 'Nutmutter = Hakenschlüssel, auf Wellen.'],
    loesung: () => ['a) ISO 7040 (über 70 °C: Ganzmetall ISO 7719). b) Kronenmutter DIN 935 mit Splint ISO 1234. c) Hutmutter DIN 1587. d) Nutmutter DIN 981 mit Sicherungsblech DIN 5406.'],
  }),

  // ================================================================ Stifte und Niete
  task({
    id: 'nb23', karte: 'stifte', stufe: 1, familie: 'bild', title: 'Stifte erkennen und bezeichnen', src: 'TB S. 248–249, NA S. 272–273',
    gen: () => {
      const alle: Stift[] = ['zylinder', 'kegel', 'spann', 'splint'];
      return { r: mische(4).map((i) => alle[i]), f: [mische(5), mische(5), mische(5), mische(5)], o: o() };
    },
    draw: (p) => stifte(p.r as Stift[]),
    text: () => 'Vier Stifte. Benenne sie.',
    asks: (p) => [
      ...(p.r as Stift[]).map((a, i) => wahl('ABCD'[i], p.f[i], STIFT_NAME[a], (['zylinder', 'kegel', 'spann', 'splint', 'kerb'] as Stift[]).filter((x) => x !== a).slice(0, 3).map((x) => [STIFT_NAME[x], {
        zylinder: 'Zylinderstift: glatt und zylindrisch (ISO 2338).', kegel: 'Kegelstift: wird dicker, Kegel 1 : 50 (ISO 2339).', spann: 'Spannstift: geschlitzte Hülse, federt (ISO 8752).', splint: 'Splint: gebogener Draht mit Öse (ISO 1234).', kerb: 'Kerbstift: drei Kerben am Umfang (z. B. ISO 8744).',
      }[x]] as [string, string]))),
      wahl('Bezeichnung lesen: «Zylinderstift ISO 2338-6m6×30-St». «m6» ist …', p.o[0], 'die Toleranzklasse von d', [['die Festigkeitsklasse', 'Stifte haben keine Festigkeitsklasse, sondern Werkstoff St, A1 …'], ['die Steigung des Gewindes', 'Stifte haben kein Gewinde.'], ['die Härte in HRC', 'Die Härte steht nicht in der Bezeichnung.']]),
    ],
    tipps: () => ['Kegelstift: ein Ende dicker.', 'Spannstift: Schlitz, Stirnansicht wie ein C.', 'Aufbau (NA): Benennung Norm-Form-d×l-Werkstoff, z. B. Kegelstift ISO 2339-A-6×30-St.'],
    loesung: (p) => [(p.r as Stift[]).map((a, i) => `${'ABCD'[i]} ${STIFT_NAME[a]}`).join(', ') + '.', 'm6 = Toleranzklasse des Durchmessers (lieferbar m6 oder h8). St = Stahl.'],
  }),

  task({
    id: 'nb24', karte: 'stifte', stufe: 2, familie: 'rechnen', title: 'Kegelstift 1 : 50', src: 'TB S. 248–249, NA S. 272',
    gen: () => {
      const d = pick([5, 6, 8, 10, 12]);
      const [a, b] = KEGEL[d];
      const l = pick([20, 24, 30, 35, 40, 50, 60, 80, 100].filter((x) => x >= a && x <= b));
      return { d, l, o: o() };
    },
    draw: (p) => kegelstift({ d: `d = ${p.d}`, D: 'D = ?', l: `l = ${p.l}` }),
    text: (p) => `<b>Kegelstift ISO 2339-A-${p.d}×${p.l}-St</b>. Der Nenn-Ø d gilt am dünnen Ende. Der Kegel ist 1 : 50. Wie gross ist der Durchmesser D am dicken Ende?`,
    asks: (p) => [
      { k: 'D', unit: 'mm', v: p.d + p.l / 50, d: 2, tol: 0.002 },
      wahl('Form «A» heisst …', p.o[0], 'geschliffen, Ra = 0,8 µm', [['gedreht, Ra = 3,2 µm', 'Das ist Form B.'], ['gehärtet, 550 HV', 'A ist die Ausführung der Oberfläche.'], ['austenitisch, rostfrei', 'Rostfrei wäre der Werkstoff A1 am Schluss.']]),
    ],
    fehler: (p) => [{ ask: 0, v: p.d + p.l / 100, msg: 'Kegel 1 : 50 heisst: Der Durchmesser wächst um 1 mm auf 50 mm Länge, nicht der Radius.' }, { ask: 0, v: p.d - p.l / 50, msg: 'd ist der kleine Durchmesser. Am anderen Ende ist der Stift dicker.' }],
    tipps: () => ['Kegel 1 : 50: Auf 50 mm Länge wird der Durchmesser 1 mm grösser.', 'Zunahme = l : 50', 'D = d + l : 50'],
    loesung: (p) => [`${eq(`D = ${p.d} + ${p.l} : 50 = ${T(fmt(p.d + p.l / 50, 2) + ' mm')}`)}`, 'Form A = geschliffen (Ra 0,8 µm), Form B = gedreht (Ra 3,2 µm). Die Bohrung wird mit einer Kegelreibahle aufgerieben.'],
  }),

  task({
    id: 'nb25', karte: 'stifte', stufe: 2, familie: 'kette', title: 'Spannstift: Bohrung und Scherkraft', src: 'TB S. 249, NA Tab. 273/1',
    gen: () => ({ d: pick([3, 4, 5, 6, 8, 10, 12]), l: pick([20, 24, 30, 40]), n: pick([2, 3, 4]), o: o() }),
    draw: (p) => spannstift({ d: `d₁ = ${p.d}`, l: `l = ${p.l}`, s: 's = ?' }),
    text: (p) => `<b>Spannstift ISO 8752-${p.d}×${p.l}-St</b> (schwere Ausführung) verbindet Nabe und Welle (zweischnittig). Bestimme a) den Bohrungs-Ø, b) die Wanddicke s, c) die Mindest-Abscherkraft F (NA) und d) die zulässige Kraft bei Sicherheit ${p.n}.`,
    asks: (p) => [
      { k: 'a) Bohrung', unit: 'mm', v: p.d, exakt: true },
      { k: 'b) s', unit: 'mm', v: SPANN[p.d].s, exakt: true, d: 1 },
      { k: 'c) F', unit: 'kN', v: SPANN[p.d].F, d: 2, tol: 0.003 },
      { k: 'd) F_zul', unit: 'kN', v: SPANN[p.d].F / p.n },
      wahl('e) Nach dem Einbau in die kleinste Bohrung …', p.o[0], 'darf der Schlitz nicht ganz zu sein', [['muss der Schlitz ganz zu sein', 'Dann federt der Stift nicht mehr und klemmt nicht.'], ['muss der Stift lose sitzen', 'Er klemmt durch die Federkraft.'], ['wird der Schlitz verschweisst', 'Der Schlitz bleibt offen und federt.']]),
    ],
    fehler: (p) => [{ ask: 0, v: SPANN[p.d].d1max, msg: 'Das ist d₁ vor dem Einbau. Die Bohrung hat den Nenn-Ø (H12).' }, { ask: 3, v: SPANN[p.d].F * p.n, msg: 'Durch die Sicherheit teilen, nicht malnehmen.' }],
    tipps: () => ['Bohrung = Nenn-Ø d₁, Toleranz H12 (TB S. 249).', 'F aus NA Tab. 273/1 (zweischnittig, kN).', 'F_zul = F : Sicherheit'],
    loesung: (p) => [`a) Bohrung ⌀${p.d} H12. Der Stift ist vor dem Einbau bis ${z(SPANN[p.d].d1max)} mm dick und wird eingepresst.`, `b) s = ${z(SPANN[p.d].s)} mm. c) F = ${z(SPANN[p.d].F)} kN.`, `${eq('F_zul = F : ν')}`, `d) ${eq(`F_zul = ${z(SPANN[p.d].F)} kN : ${p.n} = ${T(fmt(SPANN[p.d].F / p.n, 2) + ' kN')}`)}`],
  }),

  task({
    id: 'nb26', karte: 'stifte', stufe: 3, familie: 'kette', title: 'Blindniet auswählen', src: 'NA S. 274–275',
    gen: () => {
      const n = pick(BLIND);
      // Klemmlänge im Innern eines Bereichs (nicht auf einer Grenze)
      const xs: number[] = [];
      for (const r of n.L) for (let x = r.x[0] + 0.5; x < r.x[1] - 0.01; x += 0.5) xs.push(+x.toFixed(1));
      const x = pick(xs);
      const s1 = pick([0.5, 1, 1.5, 2].filter((v) => v < x)), s2 = +(x - s1).toFixed(1);
      return { nenn: n.nenn, s1, s2, o: o() };
    },
    draw: (p) => {
      const n = BLIND.find((b) => b.nenn === p.nenn)!;
      return blindniet({ s1: p.s1, s2: p.s2, L: nietL(n, p.s1 + p.s2)!, lab: { x: 'x', L: 'L = ?', s1: `s₁ = ${z(p.s1)}`, s2: `s₂ = ${z(p.s2)}` } });
    },
    text: (p) => `Zwei Bleche (${z(p.s1)} mm und ${z(p.s2)} mm) werden mit einem geschlossenen Blindniet mit Flachkopf ISO 15973, Nennmass ${z(p.nenn)}, Niet Aluminium, Dorn Stahl, verbunden. Bestimme a) die Klemmlänge x, b) die Schaftlänge L aus NA Tab. 275/2, c) den kleinsten Nietloch-Ø, d) die Bezeichnung.`,
    asks: (p) => {
      const n = BLIND.find((b) => b.nenn === p.nenn)!, x = p.s1 + p.s2, L = nietL(n, x)!;
      return [
        { k: 'a) x', unit: 'mm', v: x, d: 1 },
        { k: 'b) L', unit: 'mm', v: L, exakt: true, d: 1 },
        { k: 'c) Nietloch min.', unit: 'mm', v: n.lochMin, exakt: true, d: 1 },
        wahl('d) Bezeichnung', p.o[0], `Blindniet ISO 15973-${z(p.nenn)}×${z(L)}-AlA/St`, [
          [`Blindniet ISO 15973-${z(L)}×${z(p.nenn)}-AlA/St`, 'Zuerst das Nennmass d₁, dann die Schaftlänge L.'],
          [`Blindniet ISO 15973-${z(p.nenn)}×${z(x)}-AlA/St`, 'In die Bezeichnung kommt die Schaftlänge L, nicht die Klemmlänge x.'],
          [`Blindniet ISO 15973-${z(p.nenn)}×${z(L)}-St/AlA`, 'Zuerst der Werkstoff des Niets, dann der des Dorns (Niet/Dorn).'],
        ]),
      ];
    },
    fehler: (p) => [{ ask: 1, v: +(p.s1 + p.s2).toFixed(1), msg: 'Das ist die Klemmlänge x. Die Schaftlänge L ist länger: Sie bildet auch den Schliesskopf.' }],
    tipps: () => ['Klemmlänge x = Summe der Blechdicken.', 'In NA Tab. 275/2 die Zeile suchen, in deren Klemmbereich x liegt.', 'Bezeichnung: Blindniet ISO 15973-d₁×L-Niet/Dorn (der NA kennt keine Kurzform).'],
    loesung: (p) => {
      const n = BLIND.find((b) => b.nenn === p.nenn)!, x = p.s1 + p.s2, L = nietL(n, x)!;
      const r = n.L.find((q) => q.L === L)!;
      return [`${eq('x = s₁ + s₂')}`, `a) ${eq(`x = ${z(p.s1)} + ${z(p.s2)} = ${T(z(x) + ' mm')}`)}`, `b) Klemmbereich ${z(r.x[0])} … ${z(r.x[1])} → <b>L = ${z(L)} mm</b>.`, `c) Nietloch ${z(n.lochMin)} … ${z(n.lochMax)} mm.`, `d) Blindniet ISO 15973-${z(p.nenn)}×${z(L)}-AlA/St. Näherung für den Überstand nach dem Setzen: h = L − x − 1 = ${z(nietH(L, x))} mm.`];
    },
  }),
];
