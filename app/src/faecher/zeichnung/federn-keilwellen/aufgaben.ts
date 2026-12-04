// Kapitel «Federn und Keilwellen darstellen» nach Tabellenbuch S. 126 (DIN ISO 2162-1, DIN EN ISO 6413).
// Heilige Bibliothek: Benennungen und Symbole genau wie im Buch. Neu 04.12.2026 (PLAN A5).
import { task, type Task } from '../../../core/types';
import { pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { FEDER_MERK, FEDER_NAME, PROFIL_NAME, druckfederArt, federGross, federTafel, keilQuerschnitt, symbolBild, welleProfil, type Feder, type Profil } from './bilder';

const S126 = 'Tabellenbuch S. 126';
const reihen = (n = 3) => [...Array(n)].map(() => mische(5));

const NAH: Record<Feder, Feder[]> = {
  druckRund: ['druckQuadr', 'zug', 'dreh'],
  druckQuadr: ['druckRund', 'zug', 'dreh'],
  zug: ['druckRund', 'dreh', 'druckQuadr'],
  dreh: ['zug', 'druckRund', 'druckQuadr'],
  teller: ['paketGleich', 'paketWechsel', 'druckRund'],
  paketGleich: ['paketWechsel', 'teller', 'druckQuadr'],
  paketWechsel: ['paketGleich', 'teller', 'zug'],
};
const ALLE_F: Feder[] = ['druckRund', 'druckQuadr', 'zug', 'dreh', 'teller', 'paketGleich', 'paketWechsel'];
const fWhy = (f: Feder) => `Das wäre die ${FEDER_NAME[f]}: ${FEDER_MERK[f]}.`;

/** Keilwellen mit geraden Flanken (ISO 14, leichte Reihe): N × d × D in mm. */
const KEIL: [number, number, number][] = [[6, 23, 26], [6, 26, 30], [6, 28, 32], [8, 32, 36], [8, 36, 40], [8, 42, 46], [8, 46, 50]];

export const AUFGABEN: Task[] = [
  // ================= Karte federn =================
  task({
    id: 'fk1', karte: 'federn', stufe: 1, familie: 'bild', src: S126,
    title: 'Federsinnbild lesen',
    gen: () => ({ f: pick(ALLE_F), o: reihen() }),
    draw: (p) => federGross(p.f),
    text: () => 'Das Bild zeigt das Sinnbild einer Feder. Wie heisst die Feder im Tabellenbuch?',
    asks: (p) => [wahl('Benennung', p.o[0], FEDER_NAME[p.f], NAH[p.f].map((x) => [FEDER_NAME[x], fWhy(x)] as [string, string]))],
    tipps: () => ['Zickzack = Schraubenfeder. Flacher Kegel = Tellerfeder.', 'Ösen an den Enden = Zugfeder. Kreis mit Schenkel = Drehfeder.', 'Druckfeder: Zeichen ⌀ = runder Draht, □ = quadratischer Draht.'],
    loesung: (p) => [`${FEDER_NAME[p.f]}.`, `Erkennen: ${FEDER_MERK[p.f]}.`],
  }),
  task({
    id: 'fk2', karte: 'federn', stufe: 2, familie: 'umgekehrt', src: S126,
    title: 'Das richtige Federsinnbild wählen',
    gen: () => {
      const f = pick(ALLE_F);
      const vier = [f, ...NAH[f]];
      return { f, ord: mische(4).map((i) => vier[i]) };
    },
    draw: (p) => federTafel(p.ord),
    text: (p) => `Welches Sinnbild zeigt die «${FEDER_NAME[p.f]}»?`,
    asks: (p) => [{ kind: 'choice', k: 'Sinnbild', opts: ['A', 'B', 'C', 'D'], a: p.ord.indexOf(p.f), why: p.ord.map((x) => (x === p.f ? undefined : fWhy(x))) }],
    tipps: () => ['Was macht die Feder: drücken, ziehen, verdrehen?', 'Ösen = Zugfeder, Kreis mit Schenkel = Drehfeder.', 'Tellerfederpaket: gleichsinnig = gleich herum, wechselsinnig = > < > <.'],
    loesung: (p) => [`${'ABCD'[p.ord.indexOf(p.f)]}: ${FEDER_MERK[p.f]}.`],
  }),
  task({
    id: 'fk3', karte: 'federn', stufe: 1, familie: 'bild', src: S126,
    title: 'Ansicht, Schnitt oder Sinnbild?',
    gen: () => ({ art: pick(['ansicht', 'schnitt', 'sinnbild'] as const), o: reihen() }),
    draw: (p) => druckfederArt(p.art),
    text: () => 'Eine Schrauben-Druckfeder kann man auf drei Arten zeichnen. Welche Art zeigt das Bild?',
    asks: (p) => {
      const N = { ansicht: 'Darstellung in der Ansicht', schnitt: 'Darstellung im Schnitt', sinnbild: 'Sinnbild' };
      const W = { ansicht: 'Ansicht: Die Windungen sind als ganze Bänder sichtbar.', schnitt: 'Schnitt: Man sieht die geschnittenen Drahtquerschnitte links und rechts.', sinnbild: 'Sinnbild: nur eine Zickzacklinie.' };
      return [wahl('Darstellung', p.o[0], N[p.art], (['ansicht', 'schnitt', 'sinnbild'] as const).filter((x) => x !== p.art).map((x) => [N[x], W[x]] as [string, string]))];
    },
    tipps: () => ['Siehst du ganze Windungen, Drahtquerschnitte oder nur eine Linie?', 'Im Schnitt erscheinen die Drähte als kleine Kreise.', 'Das Sinnbild ist eine Zickzacklinie.'],
    loesung: (p) => [{ ansicht: 'Ansicht: Windungen als Bänder.', schnitt: 'Schnitt: Drahtquerschnitte links und rechts, durch Linien verbunden.', sinnbild: 'Sinnbild: Zickzacklinie, Hinweis ⌀ für runden Draht.' }[p.art]],
  }),
  task({
    id: 'fk4', karte: 'federn', stufe: 1, familie: 'begruenden', src: S126,
    title: 'Was sagt das Zeichen am Sinnbild?',
    gen: () => ({ f: pick(['druckRund', 'druckQuadr'] as Feder[]), o: reihen() }),
    draw: (p) => federGross(p.f),
    text: (p) => `Am Sinnbild der Druckfeder steht das Zeichen ${p.f === 'druckRund' ? '⌀' : '□'}. Was sagt es?`,
    asks: (p) => {
      const r = p.f === 'druckRund';
      return [wahl('Bedeutung', p.o[0], r ? 'Der Draht hat einen runden Querschnitt.' : 'Der Draht hat einen quadratischen Querschnitt.', [
        [r ? 'Der Draht hat einen quadratischen Querschnitt.' : 'Der Draht hat einen runden Querschnitt.', r ? 'Quadratischer Draht: Zeichen □.' : 'Runder Draht: Zeichen ⌀.'],
        ['Die Feder hat geschliffene, flache Enden.', 'Die Enden haben kein eigenes Zeichen im Sinnbild.'],
        ['Die Feder ist zylindrisch, nicht kegelig.', 'Das Zeichen zeigt auf den Draht, nicht auf die Form der Feder.'],
      ])];
    },
    tipps: () => ['Worauf zeigt die Hinweislinie: auf die Feder oder auf den Draht?', '⌀ kennst du vom Durchmesser.', 'Im Buch: Druckfeder (runder Draht) und (quadr. Draht).'],
    loesung: (p) => [p.f === 'druckRund' ? '⌀ = runder Draht.' : '□ = quadratischer Draht.'],
  }),
  task({
    id: 'fk5', karte: 'federn', stufe: 3, familie: 'waswaere',
    title: 'Tellerfedern schichten',
    gen: () => ({ art: pick(['paketGleich', 'paketWechsel'] as Feder[]), o: reihen() }),
    draw: (p) => federGross(p.art),
    text: (p) => `Vier gleiche Tellerfedern sind ${p.art === 'paketGleich' ? 'gleichsinnig' : 'wechselsinnig'} geschichtet. Was gilt im Vergleich zu einer einzelnen Tellerfeder?`,
    asks: (p) => {
      const g = p.art === 'paketGleich';
      return [wahl('Wirkung', p.o[0], g ? 'etwa 4-fache Kraft, gleicher Federweg' : 'etwa 4-facher Federweg, gleiche Kraft', [
        [g ? 'etwa 4-facher Federweg, gleiche Kraft' : 'etwa 4-fache Kraft, gleicher Federweg', g ? 'Das gilt für wechselsinnig (hintereinander).' : 'Das gilt für gleichsinnig (ineinander).'],
        ['etwa 4-fache Kraft und 4-facher Federweg', 'Man gewinnt entweder Kraft oder Weg, nicht beides.'],
        ['gleiche Kraft, gleicher Federweg', 'Mehr Teller ändern immer Kraft oder Weg.'],
      ])];
    },
    tipps: () => ['Gleichsinnig: Die Teller liegen ineinander und tragen gemeinsam (parallel).', 'Wechselsinnig: Die Teller liegen hintereinander, jeder federt seinen Weg (in Reihe).', 'Parallel: Kräfte addieren sich. In Reihe: Wege addieren sich.'],
    loesung: (p) => [p.art === 'paketGleich' ? 'Gleichsinnig = parallel: Kraft ≈ 4 · F, Weg wie ein Teller.' : 'Wechselsinnig = in Reihe: Weg ≈ 4 · s, Kraft wie ein Teller.', 'Man kann beides kombinieren: Pakete gleichsinnig, diese wechselsinnig.'],
  }),
  task({
    id: 'fk6', karte: 'federn', stufe: 2, familie: 'kette',
    title: 'Welche Feder passt zur Aufgabe?',
    gen: () => {
      const F: [string, Feder][] = [
        ['Ein Garagentor soll beim Öffnen von einer Feder nach oben gezogen werden.', 'zug'],
        ['Eine Wäscheklammer drückt ihre Schenkel durch Verdrehen zusammen.', 'dreh'],
        ['Ein Ventil wird von einer Feder auf den Sitz gedrückt.', 'druckRund'],
        ['Eine Schraubverbindung braucht sehr grosse Kraft bei sehr kleinem Federweg und wenig Platz.', 'teller'],
      ];
      const [t, f] = pick(F);
      return { t, f, o: reihen() };
    },
    draw: (p) => federTafel(['druckRund', 'zug', 'dreh', 'teller']),
    text: (p) => `${p.t} Welche Feder wählst du?`,
    asks: (p) => {
      const opt: Feder[] = ['druckRund', 'zug', 'dreh', 'teller'];
      const N: Record<string, string> = { druckRund: 'Schrauben-Druckfeder', zug: 'Schrauben-Zugfeder', dreh: 'Schrauben-Drehfeder', teller: 'Tellerfeder' };
      const W: Record<string, string> = { druckRund: 'Die Druckfeder drückt.', zug: 'Die Zugfeder zieht (Ösen).', dreh: 'Die Drehfeder erzeugt ein Drehmoment (Schenkel).', teller: 'Die Tellerfeder: grosse Kraft, kleiner Weg.' };
      return [wahl('Feder', p.o[0], N[p.f], opt.filter((x) => x !== p.f).map((x) => [N[x], W[x]] as [string, string]))];
    },
    tipps: () => ['Was soll die Feder tun: drücken, ziehen oder verdrehen?', 'Sehr grosse Kraft auf kleinem Raum: Tellerfeder.', 'Im Bild: A Druckfeder, B Zugfeder, C Drehfeder, D Tellerfeder.'],
    loesung: (p) => [`${{ druckRund: 'Schrauben-Druckfeder', zug: 'Schrauben-Zugfeder', dreh: 'Schrauben-Drehfeder', teller: 'Tellerfeder' }[p.f as 'zug' | 'dreh' | 'druckRund' | 'teller']}.`],
  }),

  // ================= Karte keilwellen =================
  task({
    id: 'fk7', karte: 'keilwellen', stufe: 1, familie: 'bild', src: S126,
    title: 'Profilsymbol lesen',
    gen: () => ({ a: pick(['keil', 'zahn'] as Profil[]), o: reihen() }),
    draw: (p) => symbolBild(p.a),
    text: () => 'Dieses Symbol steht an der Hinweislinie einer Welle. Welches Profil hat die Welle?',
    asks: (p) => [wahl('Profil', p.o[0], PROFIL_NAME[p.a], [
      [PROFIL_NAME[p.a === 'keil' ? 'zahn' : 'keil'], p.a === 'keil' ? 'Evolventen- oder Kerbverzahnung: Symbol mit schrägen Flanken (Trapez).' : 'Gerade Flanken: Symbol mit senkrechten Flanken (Rechteck).'],
      ['Passfederverbindung mit Nut in der Welle', 'Für die Passfeder gibt es kein solches Symbol. Die Nut wird gezeichnet.'],
    ])],
    tipps: () => ['Schau die Flanken des Symbols an.', 'Senkrechte Flanken = gerade Flanken.', 'Schräge Flanken = Evolventenflanken oder Kerbverzahnung.'],
    loesung: (p) => [p.a === 'keil' ? 'Rechteck mit senkrechten Flanken = gerade Flanken: Keilwelle oder Keilnabe.' : 'Trapez mit schrägen Flanken = Zahnwelle oder Zahnnabe mit Evolventenflanken oder Kerbverzahnung.'],
  }),
  task({
    id: 'fk8', karte: 'keilwellen', stufe: 2, familie: 'bild', src: S126,
    title: 'Keilwelle oder Zahnwelle?',
    gen: () => ({ a: pick(['keil', 'zahn'] as Profil[]), o: reihen() }),
    draw: (p) => welleProfil(p.a, { hinweis: false }),
    text: () => 'Das Symbol an der Hinweislinie fehlt. Woran erkennst du trotzdem das Profil? Welches Profil ist gezeichnet?',
    asks: (p) => [wahl('Profil', p.o[0], PROFIL_NAME[p.a], [
      [PROFIL_NAME[p.a === 'keil' ? 'zahn' : 'keil'], p.a === 'keil' ? 'Eine Zahnwelle hätte den Teilkreis als schmale Strichpunktlinie.' : 'Die schmale Strichpunktlinie ist der Teilkreis: Den hat nur die Zahnwelle.'],
      ['Gewindewelle mit Aussengewinde', 'Beim Gewinde fehlt in der Seitenansicht ein Viertel des schmalen Kreises.'],
    ])],
    tipps: () => ['Vergleiche die Linien in der Seitenansicht.', 'Breit: Aussen-Ø. Schmal voll: Fusskreis.', 'Strichpunktkreis = Teilkreis: nur bei Evolventen- und Kerbverzahnung.'],
    loesung: (p) => [p.a === 'zahn' ? 'Teilkreis als schmale Strichpunktlinie (Ansicht und Seitenansicht): Zahnwelle.' : 'Nur Aussenkreis (breit) und Fusskreis (schmal), kein Teilkreis: Keilwelle mit geraden Flanken.'],
  }),
  task({
    id: 'fk9', karte: 'keilwellen', stufe: 2, familie: 'rechnen', src: `${S126} (Werte aus der leichten Reihe ISO 14)`,
    title: 'Keilwellen-Bezeichnung lesen',
    gen: () => ({ k: pick(KEIL) }),
    draw: (p) => keilQuerschnitt(p.k[0], p.k[1], p.k[2]),
    text: (p) => `Bezeichnung: <b>Keilwelle ISO 14 – ${p.k[0]} × ${p.k[1]} f7 × ${p.k[2]}</b>. Aufbau: Anzahl Keile × Innen-Ø d mit Toleranzklasse × Aussen-Ø D.`,
    asks: (p) => [
      { k: 'a) Anzahl Keile N', unit: '', v: p.k[0], tol: 0 },
      { k: 'b) Innen-Ø d', unit: 'mm', v: p.k[1] },
      { k: 'c) Aussen-Ø D', unit: 'mm', v: p.k[2] },
      { k: 'd) Keilhöhe h = (D − d) : 2', unit: 'mm', v: (p.k[2] - p.k[1]) / 2, d: 1 },
    ],
    fehler: (p) => [{ ask: 3, v: p.k[2] - p.k[1], msg: 'D − d ist der Unterschied der Durchmesser. Die Keilhöhe ist die Hälfte davon (Radius).' }],
    tipps: () => ['Reihenfolge: N × d × D.', 'f7 gehört zum Innen-Ø d (Zentrierung).', 'Keilhöhe: Unterschied der Radien = (D − d) : 2.'],
    loesung: (p) => [`N = ${p.k[0]} Keile, d = ${p.k[1]} mm (Toleranzklasse f7), D = ${p.k[2]} mm.`, `h = (${p.k[2]} mm − ${p.k[1]} mm) : 2 = ${String((p.k[2] - p.k[1]) / 2).replace('.', ',')} mm`],
  }),
  task({
    id: 'fk10', karte: 'keilwellen', stufe: 3, familie: 'fehler', src: S126,
    title: 'Fehler finden: Keilwellen zeichnen',
    gen: () => {
      const F = [
        { f: 'Bei der Keilwelle mit geraden Flanken zeichnet man den Teilkreis als Strichpunktlinie.', w: 'Den Teilkreis gibt es nur bei Evolventen- und Kerbverzahnung.' },
        { f: 'Das Symbol mit senkrechten Flanken steht für die Kerbverzahnung.', w: 'Senkrechte Flanken = gerade Flanken (Keilwelle). Kerbverzahnung: schräge Flanken.' },
        { f: 'Den Fusskreis der Welle zeichnet man als breite Volllinie.', w: 'In der Ansicht ist der Fusskreis schmal. Breit ist nur der Aussen-Ø.' },
      ];
      const R = [
        'Das Profil wird mit einem Symbol an einer Hinweislinie angegeben.',
        'Der Aussen-Ø der Welle ist eine breite Volllinie.',
        'Bei der Zahnwelle ist der Teilkreis eine schmale Strichpunktlinie.',
        'Keilwellen und Zahnwellen werden vereinfacht dargestellt, ohne jeden Zahn.',
      ];
      const i = Math.floor(Math.random() * F.length);
      return { ...F[i], r: mische(R.length).slice(0, 3).map((k) => R[k]), o: reihen() };
    },
    draw: () => welleProfil('zahn'),
    text: () => 'Jonas schreibt Regeln für das Zeichnen von Keil- und Zahnwellen auf. Eine Regel ist falsch. Welche?',
    asks: (p) => [wahl('Falsche Regel', p.o[0], p.f, p.r.map((t) => [t, 'Diese Regel stimmt.'] as [string, string]))],
    tipps: () => ['Welche Linie ist breit, welche schmal?', 'Wann gibt es einen Teilkreis?', 'Welches Symbol hat senkrechte Flanken?'],
    loesung: (p) => [`Falsch: «${p.f}»`, p.w],
  }),
  task({
    id: 'fk11', karte: 'keilwellen', stufe: 1, familie: 'begruenden',
    title: 'Wozu eine Keilwelle?',
    gen: () => ({ o: reihen() }),
    draw: () => welleProfil('keil'),
    text: () => 'Im Schaltgetriebe sitzt ein Schaltrad auf einer Keilwelle. Warum nimmt man hier keine Passfeder?',
    asks: (p) => [wahl('Grund', p.o[0], 'Das Rad soll axial verschieben und trotzdem grosse Drehmomente übertragen.', [
      ['Das Rad soll sich frei auf der Welle drehen können.', 'Dann bräuchte man ein Lager, keine Keilwelle. Die Keile übertragen das Drehmoment.'],
      ['Die Keilwelle hält das Rad axial fest, ohne Sicherungsring.', 'Die Keilwelle sichert nicht axial. Das Rad kann verschieben.'],
      ['Die Keilwelle ist billiger als jede Passfeder.', 'Keilwellen sind teurer. Man nimmt sie wegen der Funktion.'],
    ])],
    tipps: () => ['Was muss ein Schaltrad beim Schalten tun?', 'Viele Keile tragen gemeinsam: grosses Drehmoment.', 'Formschluss in Drehrichtung, frei in Achsrichtung.'],
    loesung: () => ['Keilwelle: formschlüssig, viele Mitnehmer, grosses Drehmoment.', 'Die Nabe kann längs der Welle verschieben (Schaltrad, Gelenkwelle).'],
  }),
];
