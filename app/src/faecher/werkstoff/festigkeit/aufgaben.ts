// Aufgaben zum Kapitel «Festigkeitslehre rechnen»: Zug, Druck, Flächenpressung, Abscherung.
// Quellen: altes Artifact «Festigkeitslehre Repetition» (Buch S. 120–122, Musterbeispiele) und QN
// «Druckfestigkeit, Flächenpressung» (3. Sem.). Schwäche aus dem QN: Kreisfläche (d nicht quadriert).
// Jede Aufgabe hat eine eigene Bild-Erklärung im Prüfungsstil:
// Gegeben/Gesucht → Formel → Umstellen → Einsetzen mit Einheiten → Resultat → Kontrolle.
// Farben im Text: Kräfte magenta (f), Masse blau (l).
import { task, type ErklEigen, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import * as B from './bilder';

type Bild = () => SVGSVGElement;
const E = (...s: [string, Bild][]): ErklEigen => ({ schritte: s.map(([cap, bild]) => ({ cap, bild })) });
const gg = (geg: string, ges: string) => `<b>Gegeben:</b> ${geg}<br><b>Gesucht:</b> ${ges}`;

/** Auswahl mit wechselnder Stelle der richtigen Antwort. opts[0] und why[0] gehören zur richtigen Antwort. */
function wahl(k: string, opts: string[], why: string[], pos: number) {
  const n = opts.length, s = pos % n;
  const o = opts.map((_, i) => opts[(i - s + n) % n]);
  const w = why.map((_, i) => why[(i - s + n) % n]);
  return { kind: 'choice' as const, k, opts: o, a: s, why: w.map((x, i) => (i === s ? undefined : x)) };
}
const pos = () => pick([0, 1, 2, 3]);

/** Beim ersten Aufruf die Buchwerte, danach Zufallswerte. */
function erst<P>(b: P, zufall: () => P): () => P {
  let e = true;
  return () => {
    if (e) {
      e = false;
      return b;
    }
    return zufall();
  };
}
/** Zufall mit Bedingung (z. B. sinnvolle Sicherheit). */
function bis<P>(z: () => P, ok: (p: P) => boolean): () => P {
  return () => {
    for (let i = 0; i < 200; i++) {
      const p = z();
      if (ok(p)) return p;
    }
    return z();
  };
}

const kreis = (d: number) => (Math.PI * d * d) / 4;
const N = (x: number) => `${fmt(x)} N`;
const BUCH = 'nach Buch Beanspruchung auf Zug/Druck';
const QN = 'nach QN Druckfestigkeit, Flächenpressung';
const KREATIV = 'Kreativ';
const KREIS_TIPP = 'Kreisfläche: S = π · d² : 4. Zuerst d mal d, dann mal π, dann durch 4.';
const WERK = [{ w: 'S235', Re: 235 }, { w: 'E295', Re: 295 }, { w: 'E335', Re: 335 }];

export const AUFGABEN: Task[] = [
  // ================= Zug =================

  task({
    id: 'f1', karte: 'zug', stufe: 1, familie: 'rechnen', src: BUCH + ', Musterbeispiel',
    title: 'Zugstab: Spannung und Sicherheit',
    gen: erst({ d: 20, F: 40000, w: 'E295', Re: 295 }, bis(() => ({ d: pick([12, 16, 20, 24]), F: pick([20000, 30000, 40000, 50000]), ...pick(WERK) }), (p) => p.F / kreis(p.d) < 0.75 * p.Re && p.F / kreis(p.d) > 0.2 * p.Re)),
    draw: (p) => B.stab({ d: `d = ${p.d} mm`, F: `F = ${N(p.F)}`, art: 'zug', werk: `${p.w}: R_e = ${p.Re} N/mm²` }),
    text: (p) => `Ein Rundstab aus ${p.w} mit ${l('d = ' + p.d + ' mm')} wird mit ${f('F = ' + N(p.F))} auf Zug belastet. R_e = ${p.Re} N/mm². Berechne a) den Querschnitt S, b) die Zugspannung σ_z und c) die Sicherheit ν gegen bleibende Verformung.`,
    asks: (p) => {
      const S = kreis(p.d), sg = p.F / S;
      return [{ k: 'a) S', unit: 'mm²', v: S, d: 1 }, { k: 'b) σ_z', unit: 'N/mm²', v: sg, d: 1 }, { k: 'c) ν', unit: '', v: p.Re / sg }];
    },
    fehler: (p) => {
      const sg = p.F / kreis(p.d);
      return [
        { ask: 0, v: (Math.PI * p.d) / 4, msg: 'Du hast d nicht quadriert. S = π · d² : 4.' },
        { ask: 0, v: Math.PI * p.d * p.d, msg: 'Du hast «: 4» vergessen. S = π · d² : 4.' },
        { ask: 2, v: sg / p.Re, msg: 'Umgekehrt geteilt. ν = R_e : σ_z. Die Sicherheit ist meist grösser als 1.' },
      ];
    },
    tipps: () => [KREIS_TIPP, 'σ_z = F : S', 'ν = R_e : σ_z'],
    loesung: (p) => {
      const S = kreis(p.d), sg = p.F / S;
      return [
        `a) ${eq('S = π · ' + l('d') + '² : 4 = π · (' + p.d + ' mm)² : 4 = ' + fmt(S, 1) + ' mm²')}`,
        `b) ${eq('σ_z = ' + f('F') + ' : S = ' + N(p.F) + ' : ' + fmt(S, 1) + ' mm² = ' + fmt(sg, 1) + ' N/mm²')}`,
        `c) ${eq('ν = R_e : σ_z = ' + p.Re + ' N/mm² : ' + fmt(sg, 1) + ' N/mm² = ' + fmt(p.Re / sg))}`,
      ];
    },
    erklaerung: (p) => {
      const S = kreis(p.d), sg = p.F / S;
      const b = (hv: boolean, e?: string) => () => B.stab({ d: `d = ${p.d} mm`, F: `F = ${N(p.F)}`, art: 'zug', werk: `${p.w}: R_e = ${p.Re} N/mm²`, hervor: hv, ergebnis: e });
      return E(
        [gg(`d = ${p.d} mm, F = ${N(p.F)}, R_e = ${p.Re} N/mm²`, 'S, σ_z, ν'), b(false)],
        ['Die Kraft zieht am Stab. Schneide ihn gedanklich durch (orange Linie). Die Kraft verteilt sich auf die Schnittfläche S.', b(true)],
        [`a) Kreisfläche: S = π · d² : 4 = π · ${p.d} mm · ${p.d} mm : 4 = π · ${p.d * p.d} mm² : 4 = ${fmt(S, 1)} mm²`, b(true, `S = ${fmt(S, 1)} mm²`)],
        [`b) Spannung = Kraft pro mm²: σ_z = F : S = ${N(p.F)} : ${fmt(S, 1)} mm² = ${fmt(sg, 1)} N/mm²`, b(true, `σ_z = ${fmt(sg, 1)} N/mm²`)],
        [`c) Die Sicherheit sagt, wie weit du von der Streckgrenze weg bist: ν = R_e : σ_z = ${p.Re} : ${fmt(sg, 1)} = ${fmt(p.Re / sg)}`, b(true, `ν = ${fmt(p.Re / sg)}`)],
        [`Kontrolle: ν > 1 heisst, der Stab verformt sich nicht bleibend. Die Einheiten N/mm² kürzen sich, ν hat keine Einheit.`, b(true, `σ_z = ${fmt(sg, 1)} N/mm², ν = ${fmt(p.Re / sg)}`)],
      );
    },
  }),

  task({
    id: 'f2', karte: 'zug', stufe: 1, familie: 'umgekehrt', src: BUCH + ', Nr. 2',
    title: 'Strebe: Welche Kraft wirkt?',
    gen: erst({ S: 180, sg: 168 }, () => ({ S: pick([120, 150, 180, 250, 320]), sg: pick([80, 120, 145, 168, 200]) })),
    draw: (p) => B.stab({ d: `S = ${p.S} mm²`, F: 'F = ?', art: 'zug', werk: `σ_z = ${p.sg} N/mm²`, titel: 'Strebe auf Zug' }),
    text: (p) => `Eine Strebe mit der Querschnittsfläche S = ${p.S} mm² wird auf Zug belastet. Es tritt σ_z = ${p.sg} N/mm² auf. Wie gross ist die Zugkraft ${f('F')}?`,
    asks: (p) => [{ k: 'F', unit: 'N', v: p.sg * p.S }],
    fehler: (p) => [{ ask: 0, v: p.sg / p.S, msg: 'Falsch umgestellt. Aus σ_z = F : S folgt F = σ_z · S.' }],
    tipps: () => ['σ_z = F : S. Gesucht ist F.', 'Beide Seiten mal S.', 'F = σ_z · S'],
    loesung: (p) => [`${eq(f('F') + ' = σ_z · S = ' + p.sg + ' N/mm² · ' + p.S + ' mm² = ' + f(N(p.sg * p.S)))}`],
    erklaerung: (p) => {
      const b = (hv: boolean, e?: string, F = 'F = ?') => () => B.stab({ d: `S = ${p.S} mm²`, F, art: 'zug', werk: `σ_z = ${p.sg} N/mm²`, titel: 'Strebe auf Zug', hervor: hv, ergebnis: e });
      return E(
        [gg(`S = ${p.S} mm², σ_z = ${p.sg} N/mm²`, 'Zugkraft F'), b(false)],
        [`σ_z = ${p.sg} N/mm² heisst: Auf jeden mm² wirken ${p.sg} N.`, b(true)],
        ['Umstellen: σ_z = F : S. Beide Seiten mal S. Dann steht F allein: <b>F = σ_z · S</b>.', b(true)],
        [`Einsetzen: F = ${p.sg} N/mm² · ${p.S} mm² = ${N(p.sg * p.S)}`, b(true, `F = ${N(p.sg * p.S)}`, `F = ${N(p.sg * p.S)}`)],
        ['Kontrolle der Einheit: N/mm² · mm² = N. Stimmt.', b(true, `F = ${fmt((p.sg * p.S) / 1000, 2)} kN`, `F = ${N(p.sg * p.S)}`)],
      );
    },
  }),

  task({
    id: 'f3', karte: 'zug', stufe: 2, familie: 'umgekehrt', src: BUCH + ', Nr. 4',
    title: 'Welche Streckgrenze braucht der Werkstoff?',
    gen: erst({ sz: 168, nu: 1.3 }, () => ({ sz: pick([120, 150, 168, 190, 210]), nu: pick([1.3, 1.5, 1.8, 2]) })),
    draw: (p) => B.stab({ d: 'd', F: 'F', art: 'zug', werk: `σ_z zul = ${p.sz} N/mm², ν = ${fmt(p.nu)}`, titel: 'Zugstange' }),
    text: (p) => `Für eine Zugstange darf σ_z zul = ${p.sz} N/mm² nicht überschritten werden. Verlangt ist ${fmt(p.nu)}-fache Sicherheit. Wie gross muss die Streckgrenze R_e des Werkstoffs mindestens sein?`,
    asks: (p) => [{ k: 'R_e', unit: 'N/mm²', v: p.sz * p.nu, d: 1 }],
    fehler: (p) => [{ ask: 0, v: p.sz / p.nu, msg: 'Falsch umgestellt. Aus σ_z zul = R_e : ν folgt R_e = σ_z zul · ν. R_e muss grösser sein als σ_z zul.' }],
    tipps: () => ['σ_z zul = R_e : ν', 'Beide Seiten mal ν.', 'R_e = σ_z zul · ν'],
    loesung: (p) => [`${eq('R_e = σ_z zul · ν = ' + p.sz + ' N/mm² · ' + fmt(p.nu) + ' = ' + fmt(p.sz * p.nu, 1) + ' N/mm²')}`],
    erklaerung: (p) => {
      const b = (e?: string) => () => B.stab({ d: 'd', F: 'F', art: 'zug', werk: `σ_z zul = ${p.sz} N/mm², ν = ${fmt(p.nu)}`, titel: 'Zugstange', ergebnis: e });
      return E(
        [gg(`σ_z zul = ${p.sz} N/mm², ν = ${fmt(p.nu)}`, 'Streckgrenze R_e'), b()],
        ['Idee: Die zulässige Spannung ist die Grenzspannung geteilt durch die Sicherheit. Der Werkstoff muss also mehr aushalten als σ_z zul.', b()],
        ['Umstellen: σ_z zul = R_e : ν. Beide Seiten mal ν: <b>R_e = σ_z zul · ν</b>.', b()],
        [`Einsetzen: R_e = ${p.sz} N/mm² · ${fmt(p.nu)} = ${fmt(p.sz * p.nu, 1)} N/mm²`, b(`R_e ≥ ${fmt(p.sz * p.nu, 1)} N/mm²`)],
        [`Kontrolle: R_e ist grösser als σ_z zul (${fmt(p.sz * p.nu, 1)} > ${p.sz}). So muss es sein. Gewählt wird ein Werkstoff mit mindestens diesem R_e.`, b(`R_e ≥ ${fmt(p.sz * p.nu, 1)} N/mm²`)],
      );
    },
  }),

  task({
    id: 'f4', karte: 'zug', stufe: 3, familie: 'kette', src: BUCH + ', Nr. 5',
    title: 'Drahtseil: Spannung und Bruchsicherheit',
    gen: erst({ li: 6, dr: 19, d: 0.4, F: 3000, Fb: 22000 }, () => ({ li: pick([6, 8]), dr: pick([7, 12, 19]), d: pick([0.4, 0.5, 0.6]), F: pick([2000, 3000, 4000, 5000]), Fb: pick([20000, 25000, 30000, 40000]) })),
    draw: (p) => B.seil({ litzen: p.li, draehte: p.dr, d: `d = ${fmt(p.d)} mm`, F: `F = ${N(p.F)}` }),
    text: (p) => `Ein Drahtseil besteht aus ${p.li} Litzen mit je ${p.dr} Drähten von ${l(fmt(p.d) + ' mm')} Durchmesser. Belastung ${f('F = ' + N(p.F))}, Bruchlast ${fmt(p.Fb / 1000)} kN. Berechne a) den tragenden Querschnitt S, b) die Zugspannung σ_z und c) die Sicherheit gegen Bruch ν.`,
    asks: (p) => {
      const S = p.li * p.dr * kreis(p.d);
      return [{ k: 'a) S', unit: 'mm²', v: S, d: 2 }, { k: 'b) σ_z', unit: 'N/mm²', v: p.F / S, d: 1 }, { k: 'c) ν', unit: '', v: p.Fb / p.F }];
    },
    fehler: (p) => [
      { ask: 0, v: kreis(p.d), msg: 'Das ist nur ein Draht. Alle Drähte tragen: n = Litzen · Drähte.' },
      { ask: 0, v: p.dr * kreis(p.d), msg: 'Das ist nur eine Litze. Multipliziere auch mit der Anzahl Litzen.' },
      { ask: 2, v: p.F / p.Fb, msg: 'Umgekehrt. ν = Bruchlast : Belastung.' },
    ],
    tipps: () => ['Alle Drähte tragen gemeinsam: n = Litzen · Drähte.', 'S = n · π · d² : 4, dann σ_z = F : S.', 'Gleicher Querschnitt für beide Lasten: ν = F_Bruch : F.'],
    loesung: (p) => {
      const n = p.li * p.dr, S1 = kreis(p.d), S = n * S1;
      return [
        `${eq('n = ' + p.li + ' · ' + p.dr + ' = ' + n + ' Drähte')}, ${eq('S_1 = π · (' + fmt(p.d) + ' mm)² : 4 = ' + fmt(S1, 4) + ' mm²')}`,
        `a) ${eq('S = ' + n + ' · ' + fmt(S1, 4) + ' mm² = ' + fmt(S, 2) + ' mm²')}`,
        `b) ${eq('σ_z = ' + N(p.F) + ' : ' + fmt(S, 2) + ' mm² = ' + fmt(p.F / S, 1) + ' N/mm²')}`,
        `c) ${eq('ν = F_Bruch : F = ' + N(p.Fb) + ' : ' + N(p.F) + ' = ' + fmt(p.Fb / p.F))}`,
      ];
    },
    erklaerung: (p) => {
      const n = p.li * p.dr, S1 = kreis(p.d), S = n * S1;
      const b = (hv: boolean, e?: string) => () => B.seil({ litzen: p.li, draehte: p.dr, d: `d = ${fmt(p.d)} mm`, F: `F = ${N(p.F)}`, hervor: hv, ergebnis: e });
      return E(
        [gg(`${p.li} Litzen, je ${p.dr} Drähte, d = ${fmt(p.d)} mm, F = ${N(p.F)}, F_Bruch = ${N(p.Fb)}`, 'S, σ_z, ν'), b(false)],
        [`Kette in vier Gliedern: Anzahl Drähte → Fläche eines Drahts → ganze Fläche → Spannung. Zuerst zählen: n = ${p.li} · ${p.dr} = ${n} Drähte.`, b(true, `n = ${n} Drähte`)],
        [`Ein Draht: S_1 = π · (${fmt(p.d)} mm)² : 4 = ${fmt(S1, 4)} mm²`, b(true, `S_1 = ${fmt(S1, 4)} mm²`)],
        [`a) Alle Drähte zusammen: S = ${n} · ${fmt(S1, 4)} mm² = ${fmt(S, 2)} mm²`, b(true, `S = ${fmt(S, 2)} mm²`)],
        [`b) σ_z = F : S = ${N(p.F)} : ${fmt(S, 2)} mm² = ${fmt(p.F / S, 1)} N/mm²`, b(true, `σ_z = ${fmt(p.F / S, 1)} N/mm²`)],
        [`c) Bruchlast und Belastung wirken auf dieselbe Fläche. S kürzt sich weg: ν = F_Bruch : F = ${N(p.Fb)} : ${N(p.F)} = ${fmt(p.Fb / p.F)}`, b(true, `ν = ${fmt(p.Fb / p.F)}`)],
        ['Kontrolle: Hebezeug-Seile brauchen eine hohe Sicherheit. Ein ν von 5 bis 10 ist dort üblich.', b(true, `σ_z = ${fmt(p.F / S, 1)} N/mm², ν = ${fmt(p.Fb / p.F)}`)],
      );
    },
  }),

  task({
    id: 'f5', karte: 'zug', stufe: 2, familie: 'umgekehrt', src: BUCH + ', Nr. 6',
    title: 'Rundstahlkette: Durchmesser gesucht',
    gen: erst({ F: 10000, sz: 64 }, () => ({ F: pick([8000, 10000, 15000, 20000]), sz: pick([60, 64, 70, 80]) })),
    draw: (p) => B.kette({ F: `F = ${N(p.F)}`, d: 'd = ?' }),
    text: (p) => `Ein Kran hebt mit einer Rundstahlkette ${f('F = ' + N(p.F))}. Zulässig sind σ_z zul = ${p.sz} N/mm². Beide Querschnitte eines Kettenglieds tragen gleichmässig. Wie gross muss der Durchmesser ${l('d')} mindestens sein?`,
    asks: (p) => [{ k: 'd_min', unit: 'mm', v: Math.sqrt((4 * (p.F / 2 / p.sz)) / Math.PI), d: 2 }],
    fehler: (p) => [{ ask: 0, v: Math.sqrt((4 * (p.F / p.sz)) / Math.PI), msg: 'Ein Kettenglied hat zwei tragende Querschnitte. Jeder trägt nur F : 2.' }],
    tipps: () => ['Jedes Glied hat 2 Querschnitte. Jeder trägt F : 2.', 'S = (F : 2) : σ_z zul', 'd = √(4 · S : π), dann aufrunden.'],
    loesung: (p) => {
      const S = p.F / 2 / p.sz, d = Math.sqrt((4 * S) / Math.PI);
      return [
        `${eq('F_1 = ' + f('F') + ' : 2 = ' + N(p.F / 2))}`,
        `${eq('S = F_1 : σ_z zul = ' + N(p.F / 2) + ' : ' + p.sz + ' N/mm² = ' + fmt(S, 1) + ' mm²')}`,
        `${eq(l('d') + ' = √(4 · S : π) = √(4 · ' + fmt(S, 1) + ' mm² : π) = ' + l(fmt(d, 2) + ' mm'))} → gewählt ${Math.ceil(d)} mm`,
      ];
    },
    erklaerung: (p) => {
      const S = p.F / 2 / p.sz, d = Math.sqrt((4 * S) / Math.PI);
      const b = (hv: boolean, e?: string, dd = 'd = ?') => () => B.kette({ F: `F = ${N(p.F)}`, d: dd, hervor: hv, ergebnis: e });
      return E(
        [gg(`F = ${N(p.F)}, σ_z zul = ${p.sz} N/mm²`, 'Durchmesser d'), b(false)],
        ['Schneide ein Glied quer durch. Du triffst zwei Stellen (links und rechts). Beide tragen.', b(true)],
        [`Jeder Querschnitt trägt die Hälfte: F_1 = ${N(p.F)} : 2 = ${N(p.F / 2)}`, b(true, `F_1 = ${N(p.F / 2)}`)],
        [`Fläche umgestellt aus σ = F : S: S = F_1 : σ_z zul = ${N(p.F / 2)} : ${p.sz} N/mm² = ${fmt(S, 1)} mm²`, b(true, `S = ${fmt(S, 1)} mm²`)],
        [`Durchmesser aus S = π · d² : 4: mal 4, durch π, Wurzel. d = √(4 · ${fmt(S, 1)} : π) = ${fmt(d, 2)} mm`, b(true, `d = ${fmt(d, 2)} mm`, `d = ${fmt(d, 2)} mm`)],
        [`Kontrolle: π · (${fmt(d, 2)} mm)² : 4 = ${fmt(kreis(d), 1)} mm². Stimmt. Kaufen würdest du den nächstgrösseren Durchmesser, also ${Math.ceil(d)} mm.`, b(true, `d_min = ${fmt(d, 2)} mm → ${Math.ceil(d)} mm`, `d = ${Math.ceil(d)} mm`)],
      );
    },
  }),

  task({
    id: 'f6', karte: 'zug', stufe: 2, familie: 'fehler', src: KREATIV + ' (Fehler aus dem QN)',
    title: 'Fehler finden: Die Fläche ist viel zu klein',
    gen: () => ({ d: pick([20, 24, 27, 30]), F: pick([20000, 30000, 40000]), p1: pos() }),
    draw: (p) => B.stab({ d: `d = ${p.d} mm`, F: `F = ${N(p.F)}`, art: 'zug' }),
    text: (p) => `Max rechnet für einen Stab mit ${l('d = ' + p.d + ' mm')} und ${f('F = ' + N(p.F))}: «S = π · ${p.d} : 4 = ${fmt((Math.PI * p.d) / 4, 2)} mm², σ_z = ${N(p.F)} : ${fmt((Math.PI * p.d) / 4, 2)} mm² = ${fmt(p.F / ((Math.PI * p.d) / 4))} N/mm²». a) Was ist falsch? b) Wie gross ist σ_z richtig?`,
    asks: (p) => [
      wahl('a) Fehler', ['Er hat d nicht quadriert', 'Er hätte mit dem Radius rechnen müssen', 'Er hätte mal 4 statt durch 4 rechnen müssen', 'Die Kraft muss in kN eingesetzt werden'], [
        '', 'Mit dem Radius gilt S = π · r². Mit d ist «π · d² : 4» genauso richtig, nur das Quadrat fehlt.', 'Durch 4 ist richtig: π · d² : 4.', 'Mit N und mm² kommt direkt N/mm² heraus. Das ist richtig.',
      ], p.p1),
      { k: 'b) σ_z', unit: 'N/mm²', v: p.F / kreis(p.d), d: 1 },
    ],
    fehler: (p) => [{ ask: 1, v: p.F / ((Math.PI * p.d) / 4), msg: 'Das ist Max’ falscher Wert. Rechne S = π · d² : 4 neu.' }],
    tipps: () => ['Prüfe die Formel für die Kreisfläche.', 'S = π · d² : 4. Wo fehlt das Quadrat?', `Plausibel? Ein Stab von 20 mm hat etwa 300 mm², nicht 16 mm².`],
    loesung: (p) => {
      const S = kreis(p.d);
      return [
        'a) Das Quadrat fehlt. Richtig: S = π · d² : 4.',
        `b) ${eq('S = π · (' + p.d + ' mm)² : 4 = ' + fmt(S, 1) + ' mm²')}, ${eq('σ_z = ' + N(p.F) + ' : ' + fmt(S, 1) + ' mm² = ' + fmt(p.F / S, 1) + ' N/mm²')}`,
      ];
    },
    erklaerung: (p) => {
      const S = kreis(p.d), Sf = (Math.PI * p.d) / 4;
      const b = (hv: boolean, e?: string) => () => B.stab({ d: `d = ${p.d} mm`, F: `F = ${N(p.F)}`, art: 'zug', hervor: hv, ergebnis: e });
      return E(
        [gg(`Max’ Rechnung, d = ${p.d} mm, F = ${N(p.F)}`, 'Fehler und richtiges σ_z'), b(false)],
        [`Prüfe zuerst mit gesundem Verstand: Ein Quadrat ${p.d} × ${p.d} mm hat ${p.d * p.d} mm². Der Kreis ist etwas kleiner. Max hat aber nur ${fmt(Sf, 1)} mm². Das ist viel zu wenig.`, b(true, `Max: ${fmt(Sf, 1)} mm² — viel zu klein!`)],
        [`Der Fehler: Max hat π · ${p.d} : 4 gerechnet. Das d muss aber quadriert werden: π · ${p.d}² : 4.`, b(true)],
        [`Richtig: S = π · ${p.d} mm · ${p.d} mm : 4 = ${fmt(S, 1)} mm²`, b(true, `S = ${fmt(S, 1)} mm²`)],
        [`σ_z = F : S = ${N(p.F)} : ${fmt(S, 1)} mm² = ${fmt(p.F / S, 1)} N/mm²`, b(true, `σ_z = ${fmt(p.F / S, 1)} N/mm²`)],
        ['Merke für die Prüfung: Rechne die Kreisfläche immer kurz im Kopf nach. Faustregel: S ≈ 0,8 · d². Das hätte den Fehler sofort gezeigt.', b(true, `Faustregel: S ≈ 0,8 · ${p.d}² ≈ ${fmt(0.8 * p.d * p.d, 0)} mm²`)],
      );
    },
  }),

  // ================= Druck =================

  task({
    id: 'f7', karte: 'druck', stufe: 1, familie: 'rechnen', src: BUCH + ', Musterbeispiel Säule',
    title: 'Säule: Einheiten umrechnen und Druckspannung',
    gen: erst({ Scm: 138, FMN: 3.5 }, () => ({ Scm: pick([80, 100, 138, 160, 200]), FMN: pick([1.2, 2, 2.5, 3.5]) })),
    draw: (p) => B.saeule({ S: `S = ${p.Scm} cm²`, F: `F = ${fmt(p.FMN)} MN` }),
    text: (p) => `Eine Säule aus Baustahl mit S = ${p.Scm} cm² wird mit ${f('F = ' + fmt(p.FMN) + ' MN')} auf Druck belastet. Rechne a) S in mm² und b) F in N um. Berechne c) die Druckspannung σ_d.`,
    asks: (p) => [{ k: 'a) S', unit: 'mm²', v: p.Scm * 100 }, { k: 'b) F', unit: 'N', v: p.FMN * 1e6 }, { k: 'c) σ_d', unit: 'N/mm²', v: (p.FMN * 1e6) / (p.Scm * 100), d: 1 }],
    fehler: (p) => [
      { ask: 0, v: p.Scm * 10, msg: '1 cm = 10 mm, aber 1 cm² = 10 mm · 10 mm = 100 mm².' },
      { ask: 1, v: p.FMN * 1000, msg: 'M heisst Mega = Million. 1 MN = 1 000 000 N.' },
      { ask: 2, v: (p.FMN * 1e6) / p.Scm, msg: 'Du hast mit cm² gerechnet. Rechne S zuerst in mm² um.' },
    ],
    tipps: () => ['1 cm² = 100 mm², 1 MN = 1 000 000 N.', 'Erst umrechnen, dann rechnen.', 'σ_d = F : S'],
    loesung: (p) => [
      `a) ${eq('S = ' + p.Scm + ' cm² · 100 = ' + fmt(p.Scm * 100) + ' mm²')}`,
      `b) ${eq(f('F') + ' = ' + fmt(p.FMN) + ' MN · 1 000 000 = ' + N(p.FMN * 1e6))}`,
      `c) ${eq('σ_d = ' + f('F') + ' : S = ' + N(p.FMN * 1e6) + ' : ' + fmt(p.Scm * 100) + ' mm² = ' + fmt((p.FMN * 1e6) / (p.Scm * 100), 1) + ' N/mm²')}`,
    ],
    erklaerung: (p) => {
      const S = p.Scm * 100, F = p.FMN * 1e6;
      const b = (hv: boolean, e?: string) => () => B.saeule({ S: `S = ${p.Scm} cm²`, F: `F = ${fmt(p.FMN)} MN`, hervor: hv, ergebnis: e });
      return E(
        [gg(`S = ${p.Scm} cm², F = ${fmt(p.FMN)} MN`, 'S in mm², F in N, σ_d'), b(false)],
        ['Spannungen rechnet man immer in N und mm². Darum zuerst umrechnen.', b(false)],
        [`a) 1 cm² ist ein Quadrat von 10 mm × 10 mm = 100 mm². Also S = ${p.Scm} · 100 = ${fmt(S)} mm².`, b(true, `S = ${fmt(S)} mm²`)],
        [`b) Mega = Million: F = ${fmt(p.FMN)} · 1 000 000 = ${N(F)}.`, b(true, `F = ${N(F)}`)],
        [`c) σ_d = F : S = ${N(F)} : ${fmt(S)} mm² = ${fmt(F / S, 1)} N/mm²`, b(true, `σ_d = ${fmt(F / S, 1)} N/mm²`)],
        ['Kontrolle: Baustahl hält etwa 235 bis 355 N/mm². Der Wert liegt in einem sinnvollen Bereich.', b(true, `σ_d = ${fmt(F / S, 1)} N/mm²`)],
      );
    },
  }),

  task({
    id: 'f8', karte: 'druck', stufe: 2, familie: 'rechnen', src: BUCH + ', Druck Nr. 1',
    title: 'Schubstange aus Stahlrohr',
    gen: erst({ D: 60, s: 3, F: 56000, sdF: 210 }, () => ({ D: pick([40, 50, 60, 76]), s: pick([3, 4, 5]), F: pick([30000, 40000, 56000, 70000]), sdF: pick([210, 235, 275]) })),
    draw: (p) => B.stab({ d: `D = ${p.D} mm`, F: `F = ${N(p.F)}`, art: 'druck', werk: `σ_dF = ${p.sdF} N/mm²`, rohr: { s: `s = ${p.s} mm`, ri: (p.D - 2 * p.s) / p.D }, titel: 'Schubstange aus Rohr' }),
    text: (p) => `Eine Schubstange aus Stahlrohr ${l(p.D + ' × ' + p.s + ' mm')} wird mit ${f('F = ' + N(p.F))} auf Druck belastet. Quetschgrenze σ_dF = ${p.sdF} N/mm². Berechne a) den Querschnitt S, b) die Druckspannung σ_d und c) die Sicherheit ν.`,
    asks: (p) => {
      const S = (Math.PI / 4) * (p.D ** 2 - (p.D - 2 * p.s) ** 2), sg = p.F / S;
      return [{ k: 'a) S', unit: 'mm²', v: S, d: 1 }, { k: 'b) σ_d', unit: 'N/mm²', v: sg, d: 1 }, { k: 'c) ν', unit: '', v: p.sdF / sg }];
    },
    fehler: (p) => [
      { ask: 0, v: kreis(p.D), msg: 'Das ist ein voller Stab. Beim Rohr ziehst du die innere Fläche ab: S = π : 4 · (D² − d²).' },
      { ask: 0, v: (Math.PI / 4) * (p.D ** 2 - (p.D - p.s) ** 2), msg: 'Innendurchmesser falsch: Die Wand ist links und rechts. d = D − 2 · s.' },
    ],
    tipps: () => ['Rohr = grosser Kreis minus kleiner Kreis.', 'd = D − 2 · s, dann S = π : 4 · (D² − d²).', 'σ_d = F : S, ν = σ_dF : σ_d'],
    loesung: (p) => {
      const d = p.D - 2 * p.s, S = (Math.PI / 4) * (p.D ** 2 - d ** 2), sg = p.F / S;
      return [
        `${eq('d = D − 2 · s = ' + p.D + ' mm − 2 · ' + p.s + ' mm = ' + d + ' mm')}`,
        `a) ${eq('S = π : 4 · (D² − d²) = π : 4 · (' + p.D + '² − ' + d + '²) mm² = ' + fmt(S, 1) + ' mm²')}`,
        `b) ${eq('σ_d = ' + N(p.F) + ' : ' + fmt(S, 1) + ' mm² = ' + fmt(sg, 1) + ' N/mm²')}`,
        `c) ${eq('ν = σ_dF : σ_d = ' + p.sdF + ' : ' + fmt(sg, 1) + ' = ' + fmt(p.sdF / sg))}`,
      ];
    },
    erklaerung: (p) => {
      const d = p.D - 2 * p.s, S = (Math.PI / 4) * (p.D ** 2 - d ** 2), sg = p.F / S;
      const b = (hv: boolean, e?: string) => () => B.stab({ d: `D = ${p.D} mm`, F: `F = ${N(p.F)}`, art: 'druck', werk: `σ_dF = ${p.sdF} N/mm²`, rohr: { s: `s = ${p.s} mm`, ri: d / p.D }, titel: 'Schubstange aus Rohr', hervor: hv, ergebnis: e });
      return E(
        [gg(`Rohr D = ${p.D} mm, s = ${p.s} mm, F = ${N(p.F)}, σ_dF = ${p.sdF} N/mm²`, 'S, σ_d, ν'), b(false)],
        ['Beim Rohr trägt nur der Ring (orange). Das Loch in der Mitte trägt nichts.', b(true)],
        [`Innendurchmesser: Die Wand ist zweimal da, links und rechts. d = ${p.D} − 2 · ${p.s} = ${d} mm.`, b(true, `d = ${d} mm`)],
        [`a) Ring = grosser Kreis minus kleiner Kreis: S = π : 4 · (${p.D}² − ${d}²) = π : 4 · ${p.D ** 2 - d ** 2} = ${fmt(S, 1)} mm²`, b(true, `S = ${fmt(S, 1)} mm²`)],
        [`b) σ_d = F : S = ${N(p.F)} : ${fmt(S, 1)} mm² = ${fmt(sg, 1)} N/mm²`, b(true, `σ_d = ${fmt(sg, 1)} N/mm²`)],
        [`c) ν = σ_dF : σ_d = ${p.sdF} : ${fmt(sg, 1)} = ${fmt(p.sdF / sg)}. Bei zähem Stahl ist die Quetschgrenze gleich R_e.`, b(true, `ν = ${fmt(p.sdF / sg)}`)],
      );
    },
  }),

  task({
    id: 'f9', karte: 'druck', stufe: 2, familie: 'rechnen', src: QN + ', Nr. 3',
    title: 'Gewindespindel: zulässige Druckkraft',
    gen: erst({ d: 27, sz: 135 }, () => ({ d: pick([20, 24, 27, 30, 36]), sz: pick([100, 118, 135, 150]) })),
    draw: (p) => B.spindel({ d: `d = ${p.d} mm`, F: 'F_zul = ?' }),
    text: (p) => `Die Spindel einer Presse hat den Kerndurchmesser ${l('d = ' + p.d + ' mm')}. Zulässig ist σ_d zul = ${p.sz} N/mm². Berechne a) den Kernquerschnitt S und b) die zulässige Druckkraft ${f('F_zul')}.`,
    asks: (p) => [{ k: 'a) S', unit: 'mm²', v: kreis(p.d), d: 1 }, { k: 'b) F_zul', unit: 'N', v: p.sz * kreis(p.d) }],
    fehler: (p) => [
      { ask: 0, v: (Math.PI * p.d) / 4, msg: 'Das Quadrat fehlt. S = π · d² : 4. (Genau dieser Fehler kam im QN vor.)' },
      { ask: 1, v: p.sz * ((Math.PI * p.d) / 4), msg: 'Die Fläche ist zu klein, weil d nicht quadriert wurde. S = π · d² : 4.' },
    ],
    tipps: () => [KREIS_TIPP, 'σ_d zul = F_zul : S. Umstellen nach F_zul.', 'F_zul = σ_d zul · S'],
    loesung: (p) => {
      const S = kreis(p.d);
      return [
        `a) ${eq('S = π · (' + p.d + ' mm)² : 4 = ' + fmt(S, 1) + ' mm²')}`,
        `b) ${eq(f('F_zul') + ' = σ_d zul · S = ' + p.sz + ' N/mm² · ' + fmt(S, 1) + ' mm² = ' + f(N(p.sz * S)))}`,
      ];
    },
    erklaerung: (p) => {
      const S = kreis(p.d);
      const b = (hv: boolean, e?: string, F = 'F_zul = ?') => () => B.spindel({ d: `d = ${p.d} mm`, F, hervor: hv, ergebnis: e });
      return E(
        [gg(`d = ${p.d} mm, σ_d zul = ${p.sz} N/mm²`, 'S, F_zul'), b(false)],
        ['Die Spindel drückt. Tragen muss der Kernquerschnitt (orange), also der Kreis innerhalb der Gewindegänge.', b(true)],
        [`a) S = π · d² : 4 = π · ${p.d} mm · ${p.d} mm : 4 = π · ${p.d * p.d} mm² : 4 = ${fmt(S, 1)} mm²`, b(true, `S = ${fmt(S, 1)} mm²`)],
        [`Kopf-Kontrolle: 0,8 · ${p.d}² ≈ ${fmt(0.8 * p.d * p.d, 0)} mm². Passt. (Im QN stand hier fälschlich ${fmt((Math.PI * 27) / 4, 2)} mm² für d = 27 mm.)`, b(true, `S = ${fmt(S, 1)} mm²`)],
        ['b) Umstellen: σ_d zul = F_zul : S. Beide Seiten mal S: <b>F_zul = σ_d zul · S</b>.', b(true)],
        [`Einsetzen: F_zul = ${p.sz} N/mm² · ${fmt(S, 1)} mm² = ${N(p.sz * S)} = ${fmt((p.sz * S) / 1000, 1)} kN`, b(true, `F_zul = ${fmt((p.sz * S) / 1000, 1)} kN`, `F_zul = ${fmt((p.sz * S) / 1000, 1)} kN`)],
        ['Kontrolle mit Gefühl: Eine Spindel mit fast 3 cm Durchmesser trägt sicher viele Tonnen. Ein Resultat von nur 3 kN wäre unplausibel.', b(true, `F_zul = ${N(p.sz * S)}`, `F_zul = ${fmt((p.sz * S) / 1000, 1)} kN`)],
      );
    },
  }),

  task({
    id: 'f10', karte: 'druck', stufe: 2, familie: 'rechnen', src: BUCH + ', spröde Werkstoffe',
    title: 'Gusseisen auf Druck: zulässige Kraft',
    gen: () => ({ Rm: pick([150, 200, 250, 300]), nu: pick([2, 2.5, 3]), S: pick([1200, 2000, 2500, 3600]) }),
    draw: (p) => B.guss({ S: `S = ${fmt(p.S)} mm²`, F: 'F_zul = ?' }),
    text: (p) => `Ein Lagerbock aus Gusseisen mit Lamellengraphit (R_m = ${p.Rm} N/mm²) hat den kleinsten Querschnitt S = ${fmt(p.S)} mm². Sicherheit ν = ${fmt(p.nu)}. Für spröde Werkstoffe gilt σ_d zul = 2,5 · R_m : ν. Berechne a) σ_d zul und b) die zulässige Druckkraft ${f('F_zul')}.`,
    asks: (p) => {
      const sz = (2.5 * p.Rm) / p.nu;
      return [{ k: 'a) σ_d zul', unit: 'N/mm²', v: sz, d: 1 }, { k: 'b) F_zul', unit: 'N', v: sz * p.S }];
    },
    fehler: (p) => [{ ask: 0, v: p.Rm / p.nu, msg: 'Spröde Werkstoffe halten auf Druck etwa 2,5-mal mehr als auf Zug. Faktor 2,5 nicht vergessen.' }],
    tipps: () => ['Gusseisen ist spröde. Auf Druck hält es viel mehr als auf Zug.', 'σ_d zul = 2,5 · R_m : ν', 'F_zul = σ_d zul · S'],
    loesung: (p) => {
      const sz = (2.5 * p.Rm) / p.nu;
      return [`a) ${eq('σ_d zul = 2,5 · R_m : ν = 2,5 · ' + p.Rm + ' N/mm² : ' + fmt(p.nu) + ' = ' + fmt(sz, 1) + ' N/mm²')}`, `b) ${eq(f('F_zul') + ' = ' + fmt(sz, 1) + ' N/mm² · ' + fmt(p.S) + ' mm² = ' + f(N(sz * p.S)))}`];
    },
    erklaerung: (p) => {
      const sz = (2.5 * p.Rm) / p.nu;
      const b = (hv: boolean, e?: string) => () => B.guss({ S: `S = ${fmt(p.S)} mm²`, F: 'F_zul = ?', hervor: hv, ergebnis: e });
      return E(
        [gg(`R_m = ${p.Rm} N/mm², ν = ${fmt(p.nu)}, S = ${fmt(p.S)} mm²`, 'σ_d zul, F_zul'), b(false)],
        ['Gusseisen ist spröde: Auf Zug bricht es früh, auf Druck hält es etwa 2,5-mal mehr. Darum gilt die Druckfestigkeit σ_dB ≈ 2,5 · R_m.', b(false)],
        [`a) σ_d zul = 2,5 · R_m : ν = 2,5 · ${p.Rm} : ${fmt(p.nu)} = ${fmt(sz, 1)} N/mm²`, b(true, `σ_d zul = ${fmt(sz, 1)} N/mm²`)],
        [`b) Die Kraft verteilt sich auf den kleinsten Querschnitt (orange). F_zul = σ_d zul · S = ${fmt(sz, 1)} · ${fmt(p.S)} = ${N(sz * p.S)}`, b(true, `F_zul = ${fmt((sz * p.S) / 1000, 1)} kN`)],
        ['Kontrolle: Bei zähem Stahl rechnest du mit R_e : ν, ohne 2,5. Der Faktor gilt nur für spröde Werkstoffe auf Druck.', b(true, `F_zul = ${N(sz * p.S)}`)],
      );
    },
  }),

  task({
    id: 'f11', karte: 'druck', stufe: 2, familie: 'kette', src: BUCH + ', Druck Nr. 4',
    title: 'Presse auf Gummipuffern',
    gen: erst({ n: 4, d: 100, F: 30000, sz: 3 }, () => ({ n: pick([4, 6]), d: pick([80, 100, 120]), F: pick([20000, 30000, 40000]), sz: pick([2, 3, 4]) })),
    draw: (p) => B.puffer({ n: p.n, d: `d = ${p.d} mm`, F: `F_G = ${N(p.F)}` }),
    text: (p) => `Eine Presse mit ${f('F_G = ' + N(p.F))} steht auf ${p.n} Gummi-Metall-Puffern mit ${l('d = ' + p.d + ' mm')}. Zulässig sind σ_d zul = ${p.sz} N/mm². Berechne a) die Kraft pro Puffer, b) die Druckspannung σ_d in einem Puffer und c) die Sicherheit ν.`,
    asks: (p) => {
      const F1 = p.F / p.n, sg = F1 / kreis(p.d);
      return [{ k: 'a) F_1', unit: 'N', v: F1 }, { k: 'b) σ_d', unit: 'N/mm²', v: sg, d: 3 }, { k: 'c) ν', unit: '', v: p.sz / sg }];
    },
    fehler: (p) => [{ ask: 1, v: p.F / kreis(p.d), msg: `Die Last verteilt sich auf ${p.n} Puffer. Teile F_G zuerst durch ${p.n}.` }],
    tipps: () => ['Die Last verteilt sich gleichmässig auf alle Puffer.', 'F_1 = F_G : n, dann σ_d = F_1 : S.', 'ν = σ_d zul : σ_d'],
    loesung: (p) => {
      const F1 = p.F / p.n, S = kreis(p.d), sg = F1 / S;
      return [
        `a) ${eq('F_1 = ' + f('F_G') + ' : n = ' + N(p.F) + ' : ' + p.n + ' = ' + N(F1))}`,
        `b) ${eq('S = π · (' + p.d + ' mm)² : 4 = ' + fmt(S) + ' mm²')}, ${eq('σ_d = ' + N(F1) + ' : ' + fmt(S) + ' mm² = ' + fmt(sg, 3) + ' N/mm²')}`,
        `c) ${eq('ν = ' + p.sz + ' : ' + fmt(sg, 3) + ' = ' + fmt(p.sz / sg))}`,
      ];
    },
    erklaerung: (p) => {
      const F1 = p.F / p.n, S = kreis(p.d), sg = F1 / S;
      const b = (hv: boolean, e?: string) => () => B.puffer({ n: p.n, d: `d = ${p.d} mm`, F: `F_G = ${N(p.F)}`, hervor: hv, ergebnis: e });
      return E(
        [gg(`F_G = ${N(p.F)}, ${p.n} Puffer, d = ${p.d} mm, σ_d zul = ${p.sz} N/mm²`, 'F_1, σ_d, ν'), b(false)],
        [`a) Die Presse steht auf ${p.n} Puffern. Jeder trägt gleich viel: F_1 = ${N(p.F)} : ${p.n} = ${N(F1)}.`, b(true, `F_1 = ${N(F1)}`)],
        [`b) Fläche eines Puffers: S = π · ${p.d}² : 4 = ${fmt(S)} mm²`, b(true, `S = ${fmt(S)} mm²`)],
        [`σ_d = F_1 : S = ${N(F1)} : ${fmt(S)} mm² = ${fmt(sg, 3)} N/mm²`, b(true, `σ_d = ${fmt(sg, 3)} N/mm²`)],
        [`c) ν = σ_d zul : σ_d = ${p.sz} : ${fmt(sg, 3)} = ${fmt(p.sz / sg)}`, b(true, `ν = ${fmt(p.sz / sg)}`)],
        ['Kontrolle: Gummi hält viel weniger als Stahl. Darum ist σ_d zul hier nur wenige N/mm². Die Puffer sind trotzdem sicher, weil ihre Fläche gross ist.', b(true, `σ_d = ${fmt(sg, 3)} N/mm², ν = ${fmt(p.sz / sg)}`)],
      );
    },
  }),

  task({
    id: 'f12', karte: 'druck', stufe: 1, familie: 'schaetzen', src: KREATIV,
    title: 'Kreisfläche im Kopf schätzen',
    gen: () => ({ d: pick([20, 27, 30, 40]), p1: pos() }),
    draw: (p) => B.spindel({ d: `d = ${p.d} mm`, F: 'F' }),
    text: (p) => `Schätze ohne Taschenrechner: Wie gross ist der Querschnitt einer Spindel mit ${l('d = ' + p.d + ' mm')}?`,
    asks: (p) => {
      const r = (x: number) => (x >= 100 ? Math.round(x / 10) * 10 : Math.round(x));
      return [wahl('S etwa', [`etwa ${fmt(r(kreis(p.d)))} mm²`, `etwa ${fmt(r((Math.PI * p.d) / 4))} mm²`, `etwa ${fmt(r(Math.PI * p.d * p.d))} mm²`, `etwa ${fmt(r(Math.PI * p.d))} mm²`], [
        '', 'Das ist π · d : 4. Das Quadrat fehlt.', 'Das ist π · d². «: 4» fehlt.', 'Das ist π · d, der Umfang in mm, keine Fläche.',
      ], p.p1)];
    },
    tipps: () => ['Faustregel: S ≈ 0,8 · d².', `d² zuerst im Kopf.`, 'Dann etwas weniger als d² nehmen (80 %).'],
    loesung: (p) => [`S = π · d² : 4 ≈ 0,8 · d² = 0,8 · ${p.d * p.d} mm² ≈ ${fmt(0.8 * p.d * p.d, 0)} mm². Genau: ${fmt(kreis(p.d), 1)} mm².`],
    erklaerung: (p) => {
      const b = (hv: boolean, e?: string) => () => B.spindel({ d: `d = ${p.d} mm`, F: 'F', hervor: hv, ergebnis: e });
      return E(
        [gg(`d = ${p.d} mm`, 'Kreisfläche S, geschätzt'), b(false)],
        [`Stell dir ein Quadrat um den Kreis vor: ${p.d} mm × ${p.d} mm = ${p.d * p.d} mm².`, b(true, `Quadrat: ${p.d * p.d} mm²`)],
        ['Der Kreis füllt das Quadrat zu knapp 80 % (genau π : 4 = 0,785).', b(true)],
        [`Also: S ≈ 0,8 · ${p.d * p.d} mm² ≈ ${fmt(0.8 * p.d * p.d, 0)} mm². Genau: ${fmt(kreis(p.d), 1)} mm².`, b(true, `S ≈ ${fmt(kreis(p.d), 0)} mm²`)],
        ['Mit diesem Trick prüfst du an der Prüfung jede Kreisfläche in 5 Sekunden.', b(true, 'S ≈ 0,8 · d²')],
      );
    },
  }),

  // ================= Flächenpressung =================

  task({
    id: 'f13', karte: 'flaeche', stufe: 1, familie: 'rechnen', src: QN,
    title: 'Flächenpressung unter einem Maschinenfuss',
    gen: () => ({ a: pick([120, 150, 200, 250]), b: pick([80, 100, 120]), F: pick([12000, 20000, 30000, 45000]) }),
    draw: (p) => B.auflage({ a: `a = ${p.a} mm`, b: `b = ${p.b} mm`, F: `F = ${N(p.F)}` }),
    text: (p) => `Ein Maschinenfuss mit der Auflagefläche ${l(p.a + ' mm × ' + p.b + ' mm')} drückt mit ${f('F = ' + N(p.F))} auf einen Betonsockel. Berechne a) die Fläche A, b) die Flächenpressung p in N/mm² und c) in N/cm².`,
    asks: (p) => {
      const A = p.a * p.b, pp = p.F / A;
      return [{ k: 'a) A', unit: 'mm²', v: A }, { k: 'b) p', unit: 'N/mm²', v: pp, d: 3 }, { k: 'c) p', unit: 'N/cm²', v: pp * 100, d: 1 }];
    },
    fehler: (p) => [{ ask: 2, v: p.F / (p.a * p.b) / 100, msg: '1 cm² = 100 mm². Auf einen cm² drückt also 100-mal mehr als auf einen mm². p in N/cm² = p in N/mm² · 100.' }],
    tipps: () => ['Flächenpressung = Kraft pro Berührungsfläche.', 'A = a · b, p = F : A.', '1 N/mm² = 100 N/cm².'],
    loesung: (p) => {
      const A = p.a * p.b, pp = p.F / A;
      return [
        `a) ${eq('A = a · b = ' + p.a + ' mm · ' + p.b + ' mm = ' + fmt(A) + ' mm²')}`,
        `b) ${eq('p = ' + f('F') + ' : A = ' + N(p.F) + ' : ' + fmt(A) + ' mm² = ' + fmt(pp, 3) + ' N/mm²')}`,
        `c) ${eq('p = ' + fmt(pp, 3) + ' N/mm² · 100 = ' + fmt(pp * 100, 1) + ' N/cm²')}`,
      ];
    },
    erklaerung: (p) => {
      const A = p.a * p.b, pp = p.F / A;
      const b = (hv: boolean, e?: string) => () => B.auflage({ a: `a = ${p.a} mm`, b: `b = ${p.b} mm`, F: `F = ${N(p.F)}`, hervor: hv, ergebnis: e });
      return E(
        [gg(`a = ${p.a} mm, b = ${p.b} mm, F = ${N(p.F)}`, 'A, p in N/mm² und N/cm²'), b(false)],
        ['Flächenpressung entsteht, wo zwei Teile aufeinander drücken. Es zählt nur die Berührungsfläche (orange).', b(true)],
        [`a) A = a · b = ${p.a} mm · ${p.b} mm = ${fmt(A)} mm²`, b(true, `A = ${fmt(A)} mm²`)],
        [`b) p = F : A = ${N(p.F)} : ${fmt(A)} mm² = ${fmt(pp, 3)} N/mm²`, b(true, `p = ${fmt(pp, 3)} N/mm²`)],
        [`c) Ein cm² hat 100 mm². Auf einen cm² drückt also 100-mal mehr: ${fmt(pp, 3)} · 100 = ${fmt(pp * 100, 1)} N/cm²`, b(true, `p = ${fmt(pp * 100, 1)} N/cm²`)],
        ['Kontrolle: Der Wert in N/cm² ist immer 100-mal grösser als in N/mm². Im QN war p in N/cm² gefragt. Lies die Einheit in der Frage genau.', b(true, `p = ${fmt(pp, 3)} N/mm² = ${fmt(pp * 100, 1)} N/cm²`)],
      );
    },
  }),

  task({
    id: 'f14', karte: 'flaeche', stufe: 2, familie: 'umgekehrt', src: QN + ', Stirnzapfen',
    title: 'Stirnzapfen: Wie lang muss das Lager sein?',
    gen: () => ({ F: pick([6000, 8000, 12000, 16000]), d: pick([30, 40, 50]), pz: pick([4, 5, 8, 10]) }),
    draw: (p) => B.zapfen({ d: `d = ${p.d} mm`, l: 'l = ?', F: `F = ${N(p.F)}` }),
    text: (p) => `Ein Stirnzapfen mit ${l('d = ' + p.d + ' mm')} wird mit ${f('F = ' + N(p.F))} belastet. Die Lagerschale erlaubt p_zul = ${p.pz} N/mm². Wie lang muss das Lager ${l('l')} mindestens sein? Hinweis: Tragende Fläche ist die projizierte Fläche A = d · l.`,
    asks: (p) => [{ k: 'l_min', unit: 'mm', v: p.F / (p.pz * p.d), d: 1 }],
    fehler: (p) => [{ ask: 0, v: p.F / (p.pz * kreis(p.d)), msg: 'Beim Lager zählt nicht die Kreisfläche, sondern die projizierte Fläche A = d · l (Rechteck).' }],
    tipps: () => ['Projizierte Fläche: Schatten des Zapfens, ein Rechteck d × l.', 'p = F : (d · l)', 'l = F : (p_zul · d)'],
    loesung: (p) => [`${eq(l('l') + ' = ' + f('F') + ' : (p_zul · d) = ' + N(p.F) + ' : (' + p.pz + ' N/mm² · ' + p.d + ' mm) = ' + l(fmt(p.F / (p.pz * p.d), 1) + ' mm'))}`],
    erklaerung: (p) => {
      const L = p.F / (p.pz * p.d);
      const b = (hv: boolean, e?: string, ll = 'l = ?') => () => B.zapfen({ d: `d = ${p.d} mm`, l: ll, F: `F = ${N(p.F)}`, hervor: hv, ergebnis: e });
      return E(
        [gg(`d = ${p.d} mm, F = ${N(p.F)}, p_zul = ${p.pz} N/mm²`, 'Lagerlänge l'), b(false)],
        ['Der runde Zapfen drückt auf die Lagerschale. Man rechnet mit seinem «Schatten» von oben: ein Rechteck d × l. Das ist die projizierte Fläche.', b(true)],
        ['Formel: p = F : A mit A = d · l. Also p = F : (d · l).', b(true)],
        ['Umstellen nach l: Beide Seiten mal (d · l), dann durch (p · d): <b>l = F : (p_zul · d)</b>.', b(true)],
        [`Einsetzen: l = ${N(p.F)} : (${p.pz} N/mm² · ${p.d} mm) = ${N(p.F)} : ${p.pz * p.d} N/mm = ${fmt(L, 1)} mm`, b(true, `l_min = ${fmt(L, 1)} mm`, `l = ${fmt(L, 1)} mm`)],
        [`Kontrolle: A = ${p.d} · ${fmt(L, 1)} = ${fmt(p.d * L)} mm², p = ${N(p.F)} : ${fmt(p.d * L)} mm² = ${p.pz} N/mm². Stimmt.`, b(true, `l_min = ${fmt(L, 1)} mm`, `l = ${fmt(L, 1)} mm`)],
      );
    },
  }),

  task({
    id: 'f15', karte: 'flaeche', stufe: 3, familie: 'kette', src: QN + ', Prismenführung',
    title: 'Prismenführung: Pressung auf den Flanken',
    gen: () => ({ al: pick([60, 90, 120]), F: pick([4000, 6000, 9000]), b: pick([20, 25, 30]), L: pick([200, 300, 400]) }),
    draw: (p) => B.prisma({ alpha: p.al, F: `F = ${N(p.F)}`, b: `Flanke ${p.b} mm breit, ${p.L} mm lang` }),
    text: (p) => `Ein Schlitten drückt mit ${f('F = ' + N(p.F))} senkrecht in eine Prismenführung mit dem Winkel α = ${p.al}°. Jede Flanke ist ${l(p.b + ' mm')} breit und ${l(p.L + ' mm')} lang. Berechne a) die Normalkraft F_N auf eine Flanke (F_N = F : (2 · sin(α : 2))), b) die Fläche einer Flanke und c) die Flächenpressung p.`,
    asks: (p) => {
      const FN = p.F / (2 * Math.sin(((p.al / 2) * Math.PI) / 180)), A = p.b * p.L;
      return [{ k: 'a) F_N', unit: 'N', v: FN }, { k: 'b) A', unit: 'mm²', v: A }, { k: 'c) p', unit: 'N/mm²', v: FN / A, d: 3 }];
    },
    fehler: (p) => [{ ask: 0, v: p.F / 2, msg: 'Die Flanken sind schräg. Die Normalkraft ist grösser als F : 2, weil nur ein Teil von ihr nach oben wirkt.' }],
    tipps: () => ['Zwei Flanken tragen. Die Kraft steht senkrecht auf der schrägen Flanke.', 'F_N = F : (2 · sin(α : 2)), A = b · l.', 'p = F_N : A'],
    loesung: (p) => {
      const s = Math.sin(((p.al / 2) * Math.PI) / 180), FN = p.F / (2 * s), A = p.b * p.L;
      return [
        `a) ${eq('F_N = ' + f('F') + ' : (2 · sin ' + p.al / 2 + '°) = ' + N(p.F) + ' : (2 · ' + fmt(s, 3) + ') = ' + f(N(FN)))}`,
        `b) ${eq('A = b · l = ' + p.b + ' mm · ' + p.L + ' mm = ' + fmt(A) + ' mm²')}`,
        `c) ${eq('p = F_N : A = ' + N(FN) + ' : ' + fmt(A) + ' mm² = ' + fmt(FN / A, 3) + ' N/mm²')}`,
      ];
    },
    erklaerung: (p) => {
      const s = Math.sin(((p.al / 2) * Math.PI) / 180), FN = p.F / (2 * s), A = p.b * p.L;
      const b = (st: number, hv: boolean, e?: string) => () => B.prisma({ alpha: p.al, F: `F = ${N(p.F)}`, b: `Flanke ${p.b} mm breit, ${p.L} mm lang`, stufe: st, hervor: hv, ergebnis: e });
      return E(
        [gg(`F = ${N(p.F)}, α = ${p.al}°, Flanke ${p.b} mm × ${p.L} mm`, 'F_N, A, p'), b(0, false)],
        ['Der Schlitten liegt auf zwei schrägen Flanken. Die Flanken drücken senkrecht zu ihrer Fläche zurück: die Normalkräfte F_N.', b(1, false)],
        [`Nur der senkrechte Teil von F_N trägt die Last. Darum ist F_N grösser als F : 2. Es gilt F_N = F : (2 · sin(α : 2)), mit sin ${p.al / 2}° = ${fmt(s, 3)}.`, b(1, false)],
        [`a) F_N = ${N(p.F)} : (2 · ${fmt(s, 3)}) = ${N(FN)}`, b(1, false, `F_N = ${N(FN)}`)],
        [`b) Eine Flanke ist ein Rechteck: A = ${p.b} mm · ${p.L} mm = ${fmt(A)} mm²`, b(1, true, `A = ${fmt(A)} mm²`)],
        [`c) p = F_N : A = ${N(FN)} : ${fmt(A)} mm² = ${fmt(FN / A, 3)} N/mm²`, b(1, true, `p = ${fmt(FN / A, 3)} N/mm²`)],
        [`Kontrolle: Je spitzer das Prisma (kleines α), desto grösser F_N. Bei α = 180° (flach) wäre F_N genau F : 2.`, b(1, true, `p = ${fmt(FN / A, 3)} N/mm² = ${fmt((FN / A) * 100, 1)} N/cm²`)],
      );
    },
  }),

  task({
    id: 'f16', karte: 'flaeche', stufe: 1, familie: 'waswaere', src: KREATIV,
    title: 'Was wäre, wenn der Fuss breiter ist?',
    gen: () => ({ k: pick([2, 3, 4]), p1: pos() }),
    draw: () => B.auflage({ a: 'a', b: 'b', F: 'F' }),
    text: (p) => `Ein Maschinenfuss drückt mit gleicher Kraft F auf den Boden. Man ersetzt ihn durch einen Fuss mit ${p.k}-mal grösserer Auflagefläche. Was passiert mit der Flächenpressung p?`,
    asks: (p) => [wahl('p', [`wird ${p.k}-mal kleiner`, `wird ${p.k}-mal grösser`, 'bleibt gleich, weil F gleich bleibt', `wird ${p.k * p.k}-mal kleiner`], [
      '', 'Mehr Fläche verteilt die Kraft besser. p wird kleiner.', 'p hängt auch von A ab: p = F : A.', 'Die Fläche ist schon gegeben. Sie geht nicht im Quadrat ein.',
    ], p.p1)],
    tipps: () => ['p = F : A', 'A steht unten im Bruch.', 'Grössere Fläche, kleinere Pressung.'],
    loesung: (p) => [`p = F : A. Wird A ${p.k}-mal grösser, wird p ${p.k}-mal kleiner. Darum stellt man schwere Maschinen auf breite Füsse.`],
    erklaerung: (p) => E(
      [gg(`gleiche Kraft, Fläche × ${p.k}`, 'Änderung der Flächenpressung'), () => B.auflage({ a: 'a', b: 'b', F: 'F' })],
      ['Formel: p = F : A. F bleibt gleich. A steht unten im Bruch.', () => B.auflage({ a: 'a', b: 'b', F: 'F', hervor: true })],
      [`Wird die Fläche ${p.k}-mal grösser, verteilt sich dieselbe Kraft auf ${p.k}-mal mehr mm². Jeder mm² bekommt ${p.k}-mal weniger.`, () => B.auflage({ a: `${p.k} · a`, b: 'b', F: 'F', hervor: true })],
      [`Also wird p ${p.k}-mal kleiner.`, () => B.auflage({ a: `${p.k} · a`, b: 'b', F: 'F', hervor: true, ergebnis: `p_neu = p : ${p.k}` })],
      ['Alltag: Mit Schneeschuhen sinkst du nicht ein. Gleiches Gewicht, viel mehr Fläche.', () => B.auflage({ a: `${p.k} · a`, b: 'b', F: 'F', hervor: true, ergebnis: `p_neu = p : ${p.k}` })],
    ),
  }),

  task({
    id: 'f17', karte: 'flaeche', stufe: 1, familie: 'begruenden', src: KREATIV,
    title: 'Warum eine Unterlegscheibe?',
    gen: () => ({ p1: pos() }),
    draw: () => B.scheibe(),
    text: () => 'Eine Schraube soll ein Brett aus weichem Holz festhalten. Warum legt man eine grosse Unterlegscheibe unter den Kopf?',
    asks: (p) => [wahl('Grund', [
      'grössere Auflagefläche, kleinere Flächenpressung',
      'grössere Auflagefläche, grössere Flächenpressung',
      'gleiche Fläche, aber kleinere Schraubenkraft',
      'damit die Schraube auf Abscherung hält',
    ], [
      '', 'p = F : A. Mehr Fläche gibt weniger Pressung, nicht mehr.', 'Die Schraubenkraft bleibt gleich. Die Scheibe verteilt sie nur.', 'Abscherung spielt hier keine Rolle. Es geht um das Eindrücken ins Holz.',
    ], p.p1)],
    tipps: () => ['Was drückt sich ins Holz ein?', 'p = F : A', 'Die Scheibe vergrössert A.'],
    loesung: () => ['Die Scheibe vergrössert die Auflagefläche. Bei gleicher Kraft sinkt die Flächenpressung. Der Kopf drückt sich nicht ins weiche Holz.'],
    erklaerung: () => E(
      [gg('Schraube auf weichem Holz, ohne und mit Scheibe', 'Grund für die Scheibe'), () => B.scheibe()],
      ['Die Schraubenkraft F ist in beiden Fällen gleich gross.', () => B.scheibe()],
      ['Orange: die Fläche, auf die gedrückt wird. Ohne Scheibe nur der kleine Kopf, mit Scheibe eine viel grössere Fläche.', () => B.scheibe({ hervor: true })],
      ['p = F : A. Mehr Fläche gibt weniger Pressung. Das weiche Holz wird nicht eingedrückt.', () => B.scheibe({ hervor: true, ergebnis: 'mehr Fläche → weniger Flächenpressung' })],
    ),
  }),

  // ================= Abscherung =================

  task({
    id: 'f18', karte: 'scher', stufe: 1, familie: 'rechnen', src: KREATIV,
    title: 'Bolzen einschnittig: Scherspannung',
    gen: () => ({ d: pick([8, 10, 12, 16]), F: pick([4000, 6000, 8000, 12000]) }),
    draw: (p) => B.bolzen({ schnitte: 1, d: `d = ${p.d} mm`, F: `F = ${N(p.F)}` }),
    text: (p) => `Zwei Laschen sind mit einem Bolzen ${l('d = ' + p.d + ' mm')} verbunden (einschnittig). Sie werden mit ${f('F = ' + N(p.F))} auseinandergezogen. Berechne a) die Scherfläche S und b) die Scherspannung τ_a.`,
    asks: (p) => [{ k: 'a) S', unit: 'mm²', v: kreis(p.d), d: 1 }, { k: 'b) τ_a', unit: 'N/mm²', v: p.F / kreis(p.d), d: 1 }],
    fehler: (p) => [{ ask: 1, v: p.F / (2 * kreis(p.d)), msg: 'Einschnittig heisst: nur eine Scherfläche. Teile nicht durch 2 · S.' }],
    tipps: () => ['Der Bolzen wird an der Trennfuge der Laschen abgeschert.', 'Eine Scherfläche: S = π · d² : 4.', 'τ_a = F : S'],
    loesung: (p) => {
      const S = kreis(p.d);
      return [`a) ${eq('S = π · (' + p.d + ' mm)² : 4 = ' + fmt(S, 1) + ' mm²')}`, `b) ${eq('τ_a = ' + f('F') + ' : S = ' + N(p.F) + ' : ' + fmt(S, 1) + ' mm² = ' + fmt(p.F / S, 1) + ' N/mm²')}`];
    },
    erklaerung: (p) => {
      const S = kreis(p.d);
      const b = (z: boolean, e?: string) => () => B.bolzen({ schnitte: 1, d: `d = ${p.d} mm`, F: `F = ${N(p.F)}`, zeigeSchnitte: z, ergebnis: e });
      return E(
        [gg(`d = ${p.d} mm, F = ${N(p.F)}, einschnittig`, 'S, τ_a'), b(false)],
        ['Die obere Lasche zieht nach links, die untere nach rechts. Wie eine Schere wollen sie den Bolzen an der Trennfuge abschneiden.', b(true)],
        ['Es gibt nur eine Trennfuge, also eine Scherfläche (orange). Sie ist ein Kreis mit dem Bolzendurchmesser.', b(true)],
        [`a) S = π · ${p.d}² : 4 = ${fmt(S, 1)} mm²`, b(true, `S = ${fmt(S, 1)} mm²`)],
        [`b) Scherspannung τ_a (tau) = Kraft pro Scherfläche: τ_a = ${N(p.F)} : ${fmt(S, 1)} mm² = ${fmt(p.F / S, 1)} N/mm²`, b(true, `τ_a = ${fmt(p.F / S, 1)} N/mm²`)],
        ['Kontrolle: Bei Abscherung schreibt man τ statt σ, weil die Kraft parallel zur Fläche wirkt, nicht senkrecht.', b(true, `τ_a = ${fmt(p.F / S, 1)} N/mm²`)],
      );
    },
  }),

  task({
    id: 'f19', karte: 'scher', stufe: 2, familie: 'umgekehrt', src: KREATIV,
    title: 'Gabelkopf: Bolzendurchmesser gesucht',
    gen: () => ({ F: pick([10000, 16000, 20000, 30000]), tz: pick([60, 80, 100]) }),
    draw: (p) => B.bolzen({ schnitte: 2, d: 'd = ?', F: `F = ${N(p.F)}` }),
    text: (p) => `Ein Gabelkopf überträgt ${f('F = ' + N(p.F))} mit einem Bolzen (zweischnittig). Zulässig sind τ_a zul = ${p.tz} N/mm². Wie gross muss der Bolzendurchmesser ${l('d')} mindestens sein?`,
    asks: (p) => [{ k: 'd_min', unit: 'mm', v: Math.sqrt((4 * (p.F / (2 * p.tz))) / Math.PI), d: 2 }],
    fehler: (p) => [{ ask: 0, v: Math.sqrt((4 * (p.F / p.tz)) / Math.PI), msg: 'Beim Gabelkopf wird der Bolzen an zwei Stellen abgeschert. Die Kraft verteilt sich auf 2 · S.' }],
    tipps: () => ['Zweischnittig: zwei Scherflächen tragen.', 'S_ges = F : τ_a zul, eine Fläche S = S_ges : 2.', 'd = √(4 · S : π)'],
    loesung: (p) => {
      const Sg = p.F / p.tz, S = Sg / 2, d = Math.sqrt((4 * S) / Math.PI);
      return [
        `${eq('S_ges = ' + f('F') + ' : τ_a zul = ' + N(p.F) + ' : ' + p.tz + ' N/mm² = ' + fmt(Sg, 1) + ' mm²')}`,
        `${eq('S = S_ges : 2 = ' + fmt(S, 1) + ' mm²')}`,
        `${eq(l('d') + ' = √(4 · S : π) = ' + l(fmt(d, 2) + ' mm'))} → gewählt ${Math.ceil(d)} mm`,
      ];
    },
    erklaerung: (p) => {
      const Sg = p.F / p.tz, S = Sg / 2, d = Math.sqrt((4 * S) / Math.PI);
      const b = (z: boolean, e?: string, dd = 'd = ?') => () => B.bolzen({ schnitte: 2, d: dd, F: `F = ${N(p.F)}`, zeigeSchnitte: z, ergebnis: e });
      return E(
        [gg(`F = ${N(p.F)}, τ_a zul = ${p.tz} N/mm², zweischnittig`, 'Durchmesser d'), b(false)],
        ['Die Gabel hat zwei Arme. Der Bolzen müsste an zwei Stellen gleichzeitig abreissen (orange). Darum tragen zwei Scherflächen.', b(true)],
        [`Nötige Fläche insgesamt, umgestellt aus τ = F : S: S_ges = F : τ_a zul = ${N(p.F)} : ${p.tz} N/mm² = ${fmt(Sg, 1)} mm²`, b(true, `S_ges = ${fmt(Sg, 1)} mm²`)],
        [`Eine Scherfläche: S = ${fmt(Sg, 1)} : 2 = ${fmt(S, 1)} mm²`, b(true, `S = ${fmt(S, 1)} mm²`)],
        [`Durchmesser: d = √(4 · ${fmt(S, 1)} : π) = ${fmt(d, 2)} mm`, b(true, `d_min = ${fmt(d, 2)} mm`, `d = ${fmt(d, 2)} mm`)],
        [`Kontrolle: Einschnittig bräuchte es d = ${fmt(Math.sqrt((4 * Sg) / Math.PI), 2)} mm. Zweischnittig reicht der kleinere Bolzen. Gewählt: ${Math.ceil(d)} mm.`, b(true, `d_min = ${fmt(d, 2)} mm → ${Math.ceil(d)} mm`, `d = ${Math.ceil(d)} mm`)],
      );
    },
  }),

  task({
    id: 'f20', karte: 'scher', stufe: 1, familie: 'bild', src: KREATIV,
    title: 'Ein- oder zweischnittig?',
    gen: () => ({ n: pick([1, 2] as const), p1: pos() }),
    draw: (p) => B.bolzen({ schnitte: p.n, d: 'd', F: 'F' }),
    text: () => 'Schau das Bild an. An wie vielen Stellen wird der Bolzen abgeschert?',
    asks: (p) => {
      const o = ['1 Scherfläche (einschnittig)', '2 Scherflächen (zweischnittig)', '3 Scherflächen (dreischnittig)', 'keine, der Bolzen wird auf Zug belastet'];
      const w = ['Zwischen zwei Platten liegt genau eine Trennfuge.', 'Bei einer Gabel liegt die mittlere Platte zwischen zwei Armen: zwei Trennfugen.', 'Drei Trennfugen gäbe es nur mit vier Platten.', 'Die Kräfte wirken quer zum Bolzen. Das ist Abscherung, nicht Zug.'];
      const a = p.n - 1;
      return [{ kind: 'choice' as const, k: 'Scherflächen', opts: o, a, why: w.map((x, i) => (i === a ? undefined : x)) }];
    },
    tipps: () => ['Zähle die Trennfugen zwischen den Platten, durch die der Bolzen geht.', 'Jede Trennfuge ist eine Scherfläche.', 'Gabel = zwei Trennfugen.'],
    loesung: (p) => [p.n === 1 ? 'Einschnittig: zwei Laschen, eine Trennfuge, eine Scherfläche.' : 'Zweischnittig: Gabel mit mittlerer Platte, zwei Trennfugen, zwei Scherflächen.'],
    erklaerung: (p) => E(
      [gg('Bolzenverbindung im Bild', 'Anzahl Scherflächen'), () => B.bolzen({ schnitte: p.n, d: 'd', F: 'F' })],
      ['Folge den Kräften: Welche Platte zieht nach links, welche nach rechts?', () => B.bolzen({ schnitte: p.n, d: 'd', F: 'F' })],
      ['Wo eine nach links und eine nach rechts gezogene Platte aufeinanderliegen, ist eine Trennfuge. Dort wird der Bolzen geschert.', () => B.bolzen({ schnitte: p.n, d: 'd', F: 'F', zeigeSchnitte: true })],
      [p.n === 1 ? 'Hier gibt es eine Trennfuge: einschnittig, S = π · d² : 4.' : 'Hier gibt es zwei Trennfugen: zweischnittig, S = 2 · π · d² : 4.', () => B.bolzen({ schnitte: p.n, d: 'd', F: 'F', zeigeSchnitte: true, ergebnis: p.n === 1 ? 'einschnittig: 1 Scherfläche' : 'zweischnittig: 2 Scherflächen' })],
    ),
  }),

  task({
    id: 'f21', karte: 'zug', stufe: 2, familie: 'fehler', src: KREATIV,
    title: 'Fehler finden: kN und N vermischt',
    gen: () => ({ FkN: pick([20, 30, 40, 60]), d: pick([16, 20, 24]), p1: pos() }),
    draw: (p) => B.stab({ d: `d = ${p.d} mm`, F: `F = ${p.FkN} kN`, art: 'zug' }),
    text: (p) => `Mia rechnet: «S = π · ${p.d}² : 4 = ${fmt(kreis(p.d), 1)} mm², σ_z = ${p.FkN} : ${fmt(kreis(p.d), 1)} = ${fmt(p.FkN / kreis(p.d), 3)} N/mm²». Die Kraft ist ${f('F = ' + p.FkN + ' kN')}. a) Was ist falsch? b) Wie gross ist σ_z richtig?`,
    asks: (p) => [
      wahl('a) Fehler', ['Sie hat kN eingesetzt, aber N/mm² hingeschrieben', 'Die Fläche ist falsch berechnet', 'Sie hätte mit dem Radius rechnen müssen', 'Sie hätte S durch F teilen müssen'], [
        '', 'Die Fläche stimmt: π · d² : 4.', 'Mit d und «: 4» ist die Formel richtig.', 'σ = F : S, nicht S : F.',
      ], p.p1),
      { k: 'b) σ_z', unit: 'N/mm²', v: (p.FkN * 1000) / kreis(p.d), d: 1 },
    ],
    fehler: (p) => [{ ask: 1, v: p.FkN / kreis(p.d), msg: 'Das ist Mias Wert in kN/mm². Rechne F in N um: mal 1000.' }],
    tipps: () => ['Prüfe die Einheiten in jedem Schritt.', 'N : mm² = N/mm². Was gibt kN : mm²?', 'F = ... kN · 1000 = ... N'],
    loesung: (p) => [`a) ${p.FkN} kN : mm² ergibt kN/mm², nicht N/mm². Zuerst F in N umrechnen.`, `b) ${eq('σ_z = ' + N(p.FkN * 1000) + ' : ' + fmt(kreis(p.d), 1) + ' mm² = ' + fmt((p.FkN * 1000) / kreis(p.d), 1) + ' N/mm²')}`],
    erklaerung: (p) => {
      const S = kreis(p.d), sg = (p.FkN * 1000) / S;
      const b = (hv: boolean, e?: string) => () => B.stab({ d: `d = ${p.d} mm`, F: `F = ${p.FkN} kN`, art: 'zug', hervor: hv, ergebnis: e });
      return E(
        [gg(`Mias Rechnung, F = ${p.FkN} kN, d = ${p.d} mm`, 'Fehler und richtiges σ_z'), b(false)],
        [`Plausibel? ${fmt(p.FkN / S, 3)} N/mm² ist winzig. Stahl hält Hunderte N/mm². Da stimmt etwas nicht.`, b(true, `Mia: ${fmt(p.FkN / S, 3)} N/mm² — viel zu klein!`)],
        [`Prüfe die Einheiten: ${p.FkN} kN : mm² gibt kN/mm². Mia schreibt aber N/mm². Ein kN sind 1000 N.`, b(true)],
        [`Richtig: F = ${p.FkN} kN · 1000 = ${N(p.FkN * 1000)}`, b(true, `F = ${N(p.FkN * 1000)}`)],
        [`σ_z = ${N(p.FkN * 1000)} : ${fmt(S, 1)} mm² = ${fmt(sg, 1)} N/mm²`, b(true, `σ_z = ${fmt(sg, 1)} N/mm²`)],
        ['Merke: Vor dem Rechnen alles in N und mm² umrechnen. Dann kommt immer N/mm² heraus.', b(true, `σ_z = ${fmt(sg, 1)} N/mm²`)],
      );
    },
  }),

  task({
    id: 'f22', karte: 'scher', stufe: 3, familie: 'kette', src: KREATIV,
    title: 'Zugstange mit Gabelkopf: Was hält weniger?',
    gen: bis(() => ({ F: pick([12000, 16000, 20000]), d1: pick([12, 14, 16]), d2: pick([10, 12, 14]), sz: pick([140, 160]), tz: pick([80, 100]), p1: pos() }), (p) => {
      const a = p.F / kreis(p.d1) / p.sz, b = p.F / (2 * kreis(p.d2)) / p.tz;
      return Math.abs(a - b) > 0.12 && a < 1.3 && b < 1.3;
    }),
    draw: (p) => B.bolzen({ schnitte: 2, d: `Bolzen d_2 = ${p.d2} mm`, F: `F = ${N(p.F)}`, titel: `Zugstange d_1 = ${p.d1} mm mit Gabelkopf` }),
    text: (p) => `Eine Zugstange ${l('d_1 = ' + p.d1 + ' mm')} ist mit einem Gabelkopf und einem Bolzen ${l('d_2 = ' + p.d2 + ' mm')} (zweischnittig) befestigt. ${f('F = ' + N(p.F))}. Zulässig: σ_z zul = ${p.sz} N/mm², τ_a zul = ${p.tz} N/mm². Berechne a) σ_z in der Stange, b) τ_a im Bolzen. c) Welches Teil ist stärker ausgelastet?`,
    asks: (p) => {
      const sg = p.F / kreis(p.d1), ta = p.F / (2 * kreis(p.d2));
      const st = sg / p.sz > ta / p.tz;
      return [
        { k: 'a) σ_z', unit: 'N/mm²', v: sg, d: 1 },
        { k: 'b) τ_a', unit: 'N/mm²', v: ta, d: 1 },
        wahl('c) stärker ausgelastet', [st ? 'die Zugstange' : 'der Bolzen', st ? 'der Bolzen' : 'die Zugstange', 'beide genau gleich', 'man kann es nicht vergleichen'], [
          '', 'Vergleiche vorhandene und zulässige Spannung als Verhältnis.', 'Die Verhältnisse sind verschieden.', 'Doch: Teile jeweils vorhanden durch zulässig.',
        ], p.p1),
      ];
    },
    fehler: (p) => [{ ask: 1, v: p.F / kreis(p.d2), msg: 'Der Bolzen ist zweischnittig. Teile durch 2 · S.' }],
    tipps: () => ['Zwei Teile, zwei Rechnungen: Stange auf Zug, Bolzen auf Abscherung.', 'σ_z = F : S_1, τ_a = F : (2 · S_2).', 'Auslastung = vorhanden : zulässig. Der grössere Wert ist kritischer.'],
    loesung: (p) => {
      const S1 = kreis(p.d1), S2 = kreis(p.d2), sg = p.F / S1, ta = p.F / (2 * S2);
      return [
        `a) ${eq('σ_z = ' + N(p.F) + ' : ' + fmt(S1, 1) + ' mm² = ' + fmt(sg, 1) + ' N/mm²')}`,
        `b) ${eq('τ_a = ' + N(p.F) + ' : (2 · ' + fmt(S2, 1) + ' mm²) = ' + fmt(ta, 1) + ' N/mm²')}`,
        `c) Stange: ${fmt(sg, 1)} : ${p.sz} = ${fmt((sg / p.sz) * 100, 0)} %. Bolzen: ${fmt(ta, 1)} : ${p.tz} = ${fmt((ta / p.tz) * 100, 0)} %. ${sg / p.sz > ta / p.tz ? 'Die Stange' : 'Der Bolzen'} ist stärker ausgelastet.`,
      ];
    },
    erklaerung: (p) => {
      const S1 = kreis(p.d1), S2 = kreis(p.d2), sg = p.F / S1, ta = p.F / (2 * S2);
      const b = (z: boolean, e?: string) => () => B.bolzen({ schnitte: 2, d: `Bolzen d_2 = ${p.d2} mm`, F: `F = ${N(p.F)}`, titel: `Zugstange d_1 = ${p.d1} mm mit Gabelkopf`, zeigeSchnitte: z, ergebnis: e });
      const kr = sg / p.sz > ta / p.tz ? 'die Zugstange' : 'der Bolzen';
      return E(
        [gg(`F = ${N(p.F)}, d_1 = ${p.d1} mm, d_2 = ${p.d2} mm, σ_z zul = ${p.sz}, τ_a zul = ${p.tz} N/mm²`, 'σ_z, τ_a, kritisches Teil'), b(false)],
        ['Die gleiche Kraft geht durch zwei Teile: zuerst durch die Stange (Zug), dann durch den Bolzen (Abscherung). Jedes Teil prüfst du einzeln.', b(false)],
        [`a) Stange: S_1 = π · ${p.d1}² : 4 = ${fmt(S1, 1)} mm². σ_z = ${N(p.F)} : ${fmt(S1, 1)} = ${fmt(sg, 1)} N/mm²`, b(false, `σ_z = ${fmt(sg, 1)} N/mm²`)],
        [`b) Bolzen, zweischnittig: S_2 = π · ${p.d2}² : 4 = ${fmt(S2, 1)} mm², zweimal. τ_a = ${N(p.F)} : (2 · ${fmt(S2, 1)}) = ${fmt(ta, 1)} N/mm²`, b(true, `τ_a = ${fmt(ta, 1)} N/mm²`)],
        [`c) Die Zahlen direkt vergleichen geht nicht, weil die Grenzen verschieden sind. Rechne die Auslastung: Stange ${fmt((sg / p.sz) * 100, 0)} %, Bolzen ${fmt((ta / p.tz) * 100, 0)} %.`, b(true, `Stange ${fmt((sg / p.sz) * 100, 0)} % · Bolzen ${fmt((ta / p.tz) * 100, 0)} %`)],
        [`Stärker ausgelastet ist ${kr}. ${Math.max(sg / p.sz, ta / p.tz) > 1 ? 'Über 100 %: Dieses Teil ist zu schwach und muss grösser werden.' : 'Beide liegen unter 100 %. Die Verbindung hält.'}`, b(true, `kritisch: ${kr}`)],
      );
    },
  }),
];
