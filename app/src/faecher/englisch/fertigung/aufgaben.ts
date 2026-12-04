// Englisch: Production engineering (Fertigungstechnik).
// Niveau nach der Übungsseite «Test unit for Production engineering» (Elias, 02.12.2026).
// Eigene Aufgaben, kein Buchtext. Alles mit Zufall: Wort, Ablenker, Reihenfolge.
import { task, type Task } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';

export type Gruppe = 'verfahren' | 'halbzeug' | 'drehen' | 'daten' | 'fragen';
export interface Vok { en: string; de: string; g: Gruppe }
/** Englischer Originalsatz kursiv (keine Datenfarbe). */
const en = (t: string) => `<i>${t}</i>`;
const V = (g: Gruppe, en: string, de: string): Vok => ({ en, de, g });

export const VOKABELN: Vok[] = [
  // Fertigungsverfahren
  V('verfahren', 'casting', 'Giessen'),
  V('verfahren', 'forging', 'Schmieden'),
  V('verfahren', 'injection moulding', 'Spritzgiessen'),
  V('verfahren', 'milling', 'Fräsen'),
  V('verfahren', 'turning', 'Drehen'),
  V('verfahren', 'drilling', 'Bohren'),
  V('verfahren', 'grinding', 'Schleifen'),
  V('verfahren', 'sawing', 'Sägen'),
  V('verfahren', 'bending', 'Biegen'),
  V('verfahren', 'deep drawing', 'Tiefziehen'),
  V('verfahren', 'punching', 'Stanzen'),
  V('verfahren', 'thread rolling', 'Gewindewalzen'),
  V('verfahren', 'cold forming', 'Kaltumformen'),
  V('verfahren', 'welding', 'Schweissen'),
  // Halbzeuge
  V('halbzeug', 'semi-finished product', 'Halbzeug'),
  V('halbzeug', 'round bar', 'Rundstab'),
  V('halbzeug', 'flat bar', 'Flachstab'),
  V('halbzeug', 'square bar', 'Vierkantstab'),
  V('halbzeug', 'hexagon bar', 'Sechskantstab'),
  V('halbzeug', 'steel sheet', 'Stahlblech'),
  V('halbzeug', 'tube', 'Rohr'),
  V('halbzeug', 'wire', 'Draht'),
  V('halbzeug', 'granules', 'Granulat'),
  // Drehen
  V('drehen', 'lathe', 'Drehmaschine'),
  V('drehen', 'three-jaw chuck', 'Dreibackenfutter'),
  V('drehen', 'turning tool', 'Drehmeissel'),
  V('drehen', 'facing', 'Plandrehen'),
  V('drehen', 'longitudinal turning', 'Längsdrehen'),
  V('drehen', 'parting off', 'Abstechen'),
  V('drehen', 'internal turning', 'Innendrehen'),
  V('drehen', 'chamfer', 'Fase'),
  V('drehen', 'tailstock', 'Reitstock'),
  V('drehen', 'roughing', 'Schruppen'),
  V('drehen', 'finishing', 'Schlichten'),
  // Werkstoff, Schnittdaten, Teile
  V('daten', 'cutting velocity', 'Schnittgeschwindigkeit'),
  V('daten', 'feed', 'Vorschub'),
  V('daten', 'depth of cut', 'Schnitttiefe'),
  V('daten', 'spindle speed', 'Drehzahl'),
  V('daten', 'twist drill', 'Spiralbohrer'),
  V('daten', 'tensile strength', 'Zugfestigkeit'),
  V('daten', 'quenched and tempered steel', 'Vergütungsstahl'),
  V('daten', 'free cutting steel', 'Automatenstahl'),
  V('daten', 'unalloyed steel', 'unlegierter Stahl'),
  V('daten', 'working plan', 'Arbeitsplan'),
  V('daten', 'working process', 'Arbeitsgang'),
  V('daten', 'developed length', 'gestreckte Länge'),
  V('daten', 'bent component', 'Biegeteil'),
  V('daten', 'machine bench vice', 'Maschinenschraubstock'),
  V('daten', 'socket screw', 'Zylinderschraube mit Innensechskant'),
  V('daten', 'workpiece', 'Werkstück'),
  // Aufgabenstellung
  V('fragen', 'Determine …', 'Bestimme …'),
  V('fragen', 'Calculate …', 'Berechne …'),
  V('fragen', 'Match … to …', 'Ordne … zu'),
  V('fragen', 'Project a working plan …', 'Erstelle einen Arbeitsplan …'),
  V('fragen', 'Use your handbook.', 'Verwende dein Tabellenbuch.'),
  V('fragen', 'What … made of?', 'Woraus besteht …?'),
  V('fragen', 'By which … produced?', 'Mit welchem Verfahren wird … hergestellt?'),
  V('fragen', 'in the picture right hand', 'im Bild rechts'),
  V('fragen', 'shown beside', 'daneben abgebildet'),
];

const gruppe = (g: Gruppe) => VOKABELN.filter((x) => x.g === g);
/** Wort und drei Ablenker aus derselben Gruppe. */
const ziehen = (g: Gruppe) => {
  const alle = gruppe(g);
  const w = pick(alle);
  const rest = alle.filter((x) => x !== w);
  const d: Vok[] = [];
  while (d.length < 3) { const x = pick(rest); if (!d.includes(x)) d.push(x); }
  return { w, d, o: mische(5) };
};
type PV = ReturnType<typeof ziehen>;

const NAME: Record<Gruppe, string> = {
  verfahren: 'Fertigungsverfahren',
  halbzeug: 'Halbzeug',
  drehen: 'Drehen',
  daten: 'Werkstoff und Schnittdaten',
  fragen: 'Aufgabenstellung',
};

/** Vokabel EN → DE oder DE → EN als Aufgabe. */
function vokabel(id: string, g: Gruppe, karte: string, richtung: 'ende' | 'deen'): Task<PV> {
  const ende = richtung === 'ende';
  return task<PV>({
    id, karte, stufe: 1, familie: ende ? 'rechnen' : 'umgekehrt', src: 'Kreativ · Wortschatz nach Test unit S. 45',
    title: `${NAME[g]}: ${ende ? 'Englisch → Deutsch' : 'Deutsch → Englisch'}`,
    gen: () => ziehen(g),
    text: (p) => ende
      ? `Was heisst ${en('«' + p.w.en + '»')} auf Deutsch?`
      : `Wie heisst ${en('«' + p.w.de + '»')} auf Englisch?`,
    asks: (p) => [ende
      ? wahl('Deutsch', p.o, p.w.de, p.d.map((x) => [x.de, `«${x.de}» heisst auf Englisch «${x.en}».`]))
      : wahl('Englisch', p.o, p.w.en, p.d.map((x) => [x.en, `«${x.en}» heisst «${x.de}».`]))],
    tipps: (p) => [
      'Denk an ein Wort, das ähnlich klingt, oder an die Werkstatt.',
      `Das Wort gehört zum Thema ${NAME[g]}.`,
      ende ? `«${p.w.en}» = ${p.w.de}.` : `${p.w.de} = «${p.w.en}».`,
    ],
    loesung: (p) => [`${eq(p.w.en + ' = ' + p.w.de)}`],
  });
}

// ---- Teile der Übungsseite: Verfahren und Halbzeug ----
const TEILE = [
  { en: 'the plastic handle', v: 'injection moulding', h: 'granules', vw: 'Kunststoffgriffe spritzt man aus Granulat in eine Form.' },
  { en: 'the vice body (steel)', v: 'milling', h: 'flat bar', vw: 'Ein kantiger Grundkörper wird aus einem Flachstab gefräst.' },
  { en: 'the socket screws', v: 'cold forming', h: 'wire', vw: 'Schrauben werden aus Draht kalt gestaucht, das Gewinde wird gewalzt.' },
  { en: 'a shaft', v: 'turning', h: 'round bar', vw: 'Wellen sind rund. Man dreht sie aus einem Rundstab.' },
  { en: 'the bent component', v: 'bending', h: 'steel sheet', vw: 'Ein Biegeteil biegt man aus einem Blechstreifen.' },
];
const VERF_ALLE = ['injection moulding', 'milling', 'cold forming', 'turning', 'bending', 'forging', 'casting', 'grinding'];
const HZ_ALLE = ['granules', 'flat bar', 'wire', 'round bar', 'steel sheet', 'tube', 'square bar'];
const DE = (en: string) => VOKABELN.find((x) => x.en === en)?.de ?? en;
const drei = (alle: string[], ohne: string) => {
  const r: string[] = [];
  while (r.length < 3) { const x = pick(alle.filter((y) => y !== ohne && !r.includes(y))); r.push(x); }
  return r;
};

const DREHE: B.Dreh[] = ['facing', 'longitudinal', 'parting', 'internal'];
const reihe = (): B.Dreh[] => mische(4).map((i) => DREHE[i]);

export const AUFGABEN: Task[] = [
  // ---------- Wortschatz ----------
  vokabel('e1', 'verfahren', 'wortschatz', 'ende'),
  vokabel('e2', 'verfahren', 'wortschatz', 'deen'),
  vokabel('e3', 'halbzeug', 'wortschatz', 'ende'),
  vokabel('e4', 'halbzeug', 'wortschatz', 'deen'),
  vokabel('e5', 'drehen', 'drehen', 'ende'),
  vokabel('e6', 'drehen', 'drehen', 'deen'),
  vokabel('e7', 'daten', 'daten', 'ende'),
  vokabel('e8', 'daten', 'daten', 'deen'),
  vokabel('e9', 'fragen', 'fragen', 'ende'),

  // ---------- Aufgabenstellung verstehen ----------
  task({
    id: 'e10', karte: 'fragen', stufe: 2, familie: 'begruenden', src: 'Kreativ · Aufgabenstellung, nach Test unit S. 45',
    title: 'What do you have to do?',
    gen: () => ({ i: pick([0, 1, 2, 3]), o: mische(5) }),
    text: (p) => {
      const S = [
        '«Match the named turning techniques to the letter of the picture plate.»',
        '«Determine the twist drill type and the drilling data by using your handbook.»',
        '«Project a working plan for the turning workpiece with the following schema.»',
        '«Calculate the developed length of the bent component.»',
      ];
      return `Lies die Aufgabe: ${en(S[p.i])} Was musst du tun?`;
    },
    asks: (p) => {
      const R = [
        'Jedem Drehverfahren den Buchstaben des passenden Bildes geben.',
        'Bohrertyp und Bohrdaten im Tabellenbuch nachschlagen.',
        'Die Arbeitsgänge mit Schnittdaten und Werkzeugen in eine Tabelle schreiben.',
        'Die Länge des Blechstreifens vor dem Biegen berechnen.',
      ];
      const W = [
        'Die Drehverfahren selbst skizzieren und benennen.',
        'Die Bohrdaten aus dem Kopf schätzen und begründen.',
        'Das Werkstück mit allen Massen neu zeichnen.',
        'Die Länge des fertigen Teils mit dem Massstab messen.',
      ];
      const f = R.filter((_, k) => k !== p.i).slice(0, 2).map((x): [string, string] => [x, 'Das verlangt eine andere Aufgabe auf der Seite.']);
      return [wahl('Auftrag', p.o, R[p.i], [...f, [W[p.i], 'Das steht nicht in der Aufgabe. Lies das Verb am Anfang genau.']])];
    },
    tipps: () => [
      'Das wichtigste Wort ist das Verb am Anfang.',
      'Match = zuordnen, Determine = bestimmen, Project = erstellen, Calculate = berechnen.',
      'Übersetze den Satz Wort für Wort und lies dann nochmals.',
    ],
    loesung: (p) => [
      ['«Match … to the letter» = Ordne … dem Buchstaben zu.', '«Determine … by using your handbook» = Bestimme … mit dem Tabellenbuch.', '«Project a working plan» = Erstelle einen Arbeitsplan.', '«Calculate the developed length» = Berechne die gestreckte Länge.'][p.i],
    ],
  }),

  // ---------- Verfahren und Halbzeug ----------
  task({
    id: 'e11', karte: 'wortschatz', stufe: 2, familie: 'begruenden', src: 'nach Test unit S. 45, Nr. 1',
    title: 'By which manufacturing technique?',
    gen: () => { const t = pick(TEILE); return { t, o: mische(5), f: drei(VERF_ALLE, t.v) }; },
    text: (p) => `${en('By which manufacturing technique could ' + p.t.en + ' be produced?')}`,
    asks: (p) => [wahl('Technique', p.o, p.t.v, p.f.map((x) => [x, `«${x}» = ${DE(x)}. Das passt hier nicht am besten.`]))],
    tipps: (p) => [
      'Überlege zuerst: Aus welchem Werkstoff ist das Teil, und welche Form hat es?',
      `Übersetze: ${p.t.en}.`,
      p.t.vw,
    ],
    loesung: (p) => [`${eq(p.t.v + ' = ' + DE(p.t.v))}`, p.t.vw],
  }),
  task({
    id: 'e12', karte: 'wortschatz', stufe: 2, familie: 'begruenden', src: 'nach Test unit S. 45, Nr. 2',
    title: 'What semi-finished product?',
    gen: () => { const t = pick(TEILE); return { t, o: mische(5), f: drei(HZ_ALLE, t.h) }; },
    text: (p) => `${en('What semi-finished product is ' + p.t.en + ' made of?')}`,
    asks: (p) => [wahl('Semi-finished product', p.o, p.t.h, p.f.map((x) => [x, `«${x}» = ${DE(x)}. Daraus macht man dieses Teil nicht.`]))],
    tipps: (p) => [
      'Semi-finished product = Halbzeug, also das Rohmaterial vom Lager.',
      `Übersetze: ${p.t.en}.`,
      p.t.vw,
    ],
    loesung: (p) => [`${eq(p.t.h + ' = ' + DE(p.t.h))}`, p.t.vw],
  }),

  // ---------- Drehverfahren mit Bild ----------
  task({
    id: 'e13', karte: 'drehen', stufe: 1, familie: 'bild', src: 'Kreativ · Bild deuten',
    title: 'Which turning technique is shown?',
    gen: () => ({ a: pick(DREHE), o: mische(5) }),
    draw: (p) => B.drehen(p.a),
    text: () => `Look at the picture. ${en('Which turning technique is shown?')} Der orange Pfeil zeigt den Vorschub.`,
    asks: (p) => [wahl('Technique', p.o, B.DREH[p.a].en, DREHE.filter((x) => x !== p.a).map((x) => [B.DREH[x].en, `${B.DREH[x].en} = ${B.DREH[x].de}. ${x === 'facing' ? 'Dabei fährt der Meissel quer über die Stirnfläche.' : x === 'longitudinal' ? 'Dabei fährt der Meissel aussen entlang der Achse.' : x === 'parting' ? 'Dabei sticht ein schmaler Meissel bis zur Mitte ein.' : 'Dabei arbeitet der Meissel in der Bohrung.'}`]))],
    tipps: () => [
      'Schau, wohin der orange Pfeil zeigt: quer zur Achse oder entlang der Achse?',
      'Arbeitet der Meissel aussen, an der Stirnfläche oder in der Bohrung?',
      'Quer an der Stirn = facing. Aussen entlang = longitudinal turning. Schmal bis zur Mitte = parting off. Innen = internal turning.',
    ],
    loesung: (p) => [`${eq(B.DREH[p.a].en + ' = ' + B.DREH[p.a].de)}`],
  }),
  task({
    id: 'e14', karte: 'drehen', stufe: 2, familie: 'bild', src: 'nach Test unit S. 45, Nr. 5',
    title: 'Match the turning techniques to the letters',
    gen: () => ({ r: reihe() }),
    draw: (p) => B.tafel(p.r),
    text: () => `${en('Match the named turning techniques to the letter of the picture plate.')} Ordne jedem Verfahren den Buchstaben zu.`,
    asks: (p) => DREHE.map((a, i) => ({
      kind: 'choice' as const,
      k: `${i + 1} ${B.DREH[a].en}`,
      opts: ['a', 'b', 'c', 'd'],
      a: p.r.indexOf(a),
      why: p.r.map((x) => (x === a ? undefined : `Bild ${'abcd'[p.r.indexOf(x)]} zeigt ${B.DREH[x].en} (${B.DREH[x].de}).`)),
    })),
    tipps: () => [
      'Übersetze zuerst die vier Namen: Facing, Longitudinal turning, Parting off, Internal turning.',
      'Achte auf den Meissel: an der Stirn, aussen entlang, schmal bis zur Mitte oder in der Bohrung.',
      'Facing = Plandrehen, Longitudinal turning = Längsdrehen, Parting off = Abstechen, Internal turning = Innendrehen.',
    ],
    loesung: (p) => DREHE.map((a, i) => `${i + 1} ${B.DREH[a].en} (${B.DREH[a].de}) → ${'abcd'[p.r.indexOf(a)]}`),
  }),

  // ---------- Rechnen auf Englisch ----------
  task({
    id: 'e15', karte: 'daten', stufe: 2, familie: 'rechnen', src: 'Kreativ · nach Test unit S. 45, Nr. 3 und 6',
    title: 'Calculate the spindle speed',
    gen: () => ({ vc: pick([25, 30, 40, 120, 180, 200]), d: pick([10, 20, 30, 40, 50]) }),
    text: (p) => `${en('A workpiece with a diameter d = ' + p.d + ' mm is turned at a cutting velocity v_c = ' + p.vc + ' m/min. Calculate the spindle speed n.')}`,
    asks: (p) => [{ k: 'n', unit: '1/min', v: (p.vc * 1000) / (Math.PI * p.d) }],
    fehler: (p) => [
      { ask: 0, v: p.vc / (Math.PI * p.d), msg: 'Du hast den Faktor 1000 vergessen. v_c ist in m/min, d in mm.' },
      { ask: 0, v: (p.vc * 1000) / (Math.PI * p.d / 2), msg: 'Du hast mit dem Radius gerechnet. In die Formel gehört der Durchmesser d.' },
    ],
    tipps: () => [
      'Spindle speed = Drehzahl n, cutting velocity = Schnittgeschwindigkeit v_c.',
      'n = v_c · 1000 : (π · d). Die 1000 macht aus m mm.',
      'Setze v_c in m/min und d in mm ein.',
    ],
    loesung: (p) => [
      `${eq(v('n') + ' = v_c · 1000 : (π · d) = ' + p.vc + ' · 1000 : (π · ' + p.d + ') = ' + v(fmt((p.vc * 1000) / (Math.PI * p.d), 0) + ' 1/min'))}`,
      'Englisch: «The spindle speed is … revolutions per minute (rpm).»',
    ],
  }),
  task({
    id: 'e16', karte: 'daten', stufe: 2, familie: 'rechnen', src: 'Kreativ · nach Test unit S. 45, Nr. 4',
    title: 'Calculate the developed length',
    gen: () => {
      const s = pick([2, 3]);
      return { a: pick([30, 40, 50]), b: pick([60, 80, 100]), c: pick([30, 40, 50]), s, vv: s === 2 ? 4.5 : 6.5 };
    },
    text: (p) => `${en('A U-shaped bent component is made of steel sheet, thickness s = ' + p.s + ' mm. It has two 90° bends. The outside dimensions are a = ' + p.a + ' mm, b = ' + p.b + ' mm and c = ' + p.c + ' mm. The compensation value is v = ' + fmt(p.vv, 1) + ' mm per bend. Calculate the developed length L.')}`,
    asks: (p) => [{ k: 'L', unit: 'mm', v: p.a + p.b + p.c - 2 * p.vv }],
    fehler: (p) => [
      { ask: 0, v: p.a + p.b + p.c, msg: 'Du hast v vergessen. «Compensation value» = Ausgleichswert, er wird pro Biegestelle abgezogen.' },
      { ask: 0, v: p.a + p.b + p.c - p.vv, msg: '«Two 90° bends» = zwei Biegestellen. Du musst v zweimal abziehen.' },
    ],
    tipps: () => [
      'Developed length = gestreckte Länge. Bend = Biegestelle. Compensation value = Ausgleichswert.',
      'Zähle die Aussenmasse zusammen.',
      'L = a + b + c − 2 · v.',
    ],
    loesung: (p) => [`${eq(l('L') + ' = ' + p.a + ' + ' + p.b + ' + ' + p.c + ' − 2 · ' + fmt(p.vv, 1) + ' = ' + l(fmt(p.a + p.b + p.c - 2 * p.vv, 1) + ' mm'))}`],
  }),

  // ---------- Arbeitsplan ----------
  task({
    id: 'e17', karte: 'daten', stufe: 3, familie: 'kette', src: 'Kreativ · nach Test unit S. 45, Nr. 6',
    title: 'Working plan: the right order',
    gen: () => ({ o: mische(5) }),
    text: () => `Ein Ring wird aus einem Rundstab gedreht. ${en('Which order of the working processes is correct?')}`,
    asks: (p) => [wahl('Order', p.o,
      'sawing → facing → drilling → internal turning → longitudinal turning → parting off',
      [
        ['facing → sawing → drilling → internal turning → longitudinal turning → parting off', 'Zuerst muss das Rohteil abgesägt werden, sonst kannst du nicht spannen.'],
        ['sawing → parting off → facing → drilling → internal turning → longitudinal turning', 'Abstechen kommt am Schluss. Danach ist das Teil frei und nicht mehr gespannt.'],
        ['sawing → facing → internal turning → drilling → longitudinal turning → parting off', 'Innendrehen geht erst, wenn schon eine Bohrung da ist.'],
      ])],
    tipps: () => [
      'Was muss zuerst passieren, damit du das Teil spannen kannst?',
      'Innendrehen braucht eine Bohrung. Abstechen trennt das fertige Teil ab.',
      'Sägen, Plandrehen, Bohren, Innendrehen, Längsdrehen, Abstechen.',
    ],
    loesung: () => [
      '1 sawing (Sägen), 2 facing (Plandrehen), 3 drilling (Bohren), 4 internal turning (Innendrehen), 5 longitudinal turning (Längsdrehen), 6 parting off (Abstechen).',
      'In der Tabelle «working plan» steht pro Zeile: No., working process, cutting data (v_c, f, a_p, n), tools.',
    ],
  }),
];
