// Aufgaben zum Kapitel «Kunststoffe und Verbundwerkstoffe»
// nach FK S. 369–370, 384–396 (Wiederholungsfragen), TB S. 124, 192–202, NA S. 365–370 und eigene Aufgaben.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { buch, pos, wahl } from '../daten';
import * as B from './bilder';
import { koerper } from '../ne-metalle/bilder';
import {
  ALPHA, BRENN, DURO, E, ELAST, FASER, FORM, GEFUELLT, GRUPPE, GRUPPEN, KD_KRAEFTE, KD_TAB, KD_TIEFEN, KERAMIK, KERAMIK_SCHRITTE, KERAMIK_WERTE, MATERIAL, MIT_KENN,
  PROBE, RHO_TB194, THERMO, VARTEN, VERBUND, VERFAHREN, VERFAHREN_NAMEN, V_ARTEN, dehnung, fuellMasse, gefuelltName, kugeldruck, laengenaenderung, masse, rhoVerbund,
  sorte, spannung, vQuader, type Gruppe, type Sorte, type VArt,
} from './daten';

const andere = <T>(a: readonly T[], x: T, n: number) => mischen([...a].filter((y) => y !== x)).slice(0, n);
const idx = (n: number) => Math.floor(Math.random() * n);
const GN = (g: Gruppe) => GRUPPE[g].name;
/** Namen aller Sorten für die Legende der Kurzzeichen. */
const NAMEN: Record<string, string> = Object.fromEntries([...THERMO, ...DURO, ...ELAST].map((s) => [s.kz, s.name]));
Object.assign(NAMEN, { PVC: 'Polyvinylchlorid', PE: 'Polyethylen', PS: 'Polystyrol' });
const rhoT = (s: Sorte) => (s.rho[0] === s.rho[1] ? fmt(s.rho[0], 2) : `${fmt(s.rho[0], 2)} … ${fmt(s.rho[1], 2)}`);
const vz = (x: number) => (x < 0 ? `−${fmt(-x)}` : x > 0 ? `+${fmt(x)}` : '0');
const tT = (s: Sorte) => `${vz(s.t![0])} … ${vz(s.t![1])} °C`;
const h2 = (x: number) => x.toFixed(2).replace('.', ',');
const sigT = (s: Sorte) => (s.sig![0] === s.sig![1] ? `${s.sig![0]}` : `${s.sig![0]} … ${s.sig![1]}`);

// ---------------------------------------------------------------- Pools
/** Kurzzeichen → Name, Antworten aus nahen Verwandten (Poly…). */
const KZ_POOL = ['PE-HD', 'PP', 'PVC-U', 'PS', 'PC', 'PMMA', 'PA 6', 'POM', 'PTFE', 'ABS', 'PET', 'EP', 'UP', 'PF', 'MF', 'NBR', 'SBR', 'EPDM', 'FKM'];
const KURZNAME: Record<string, string> = {
  'PE-HD': 'Polyethylen', PP: 'Polypropylen', 'PVC-U': 'Polyvinylchlorid', PS: 'Polystyrol', PC: 'Polycarbonat', PMMA: 'Polymethylmethacrylat', 'PA 6': 'Polyamid',
  POM: 'Polyoxymethylen', PTFE: 'Polytetrafluorethylen', ABS: 'Acrylnitril-Butadien-Styrol', PET: 'Polyethylenterephthalat', EP: 'Epoxidharz', UP: 'Ungesättigter Polyester',
  PF: 'Phenol-Formaldehyd', MF: 'Melamin-Formaldehyd', NBR: 'Acrylnitril-Butadien-Kautschuk', SBR: 'Styrol-Butadien-Kautschuk', EPDM: 'Ethylen-Propylen-Kautschuk', FKM: 'Fluor-Kautschuk',
};
const KZ_OHNE = (k: string) => k.replace('-HD', '').replace('-U', '').replace(' 6', '');
/** Gruppe der Verwandten: Poly-Thermoplaste, Harze, Kautschuke. */
const FAM = (k: string) => (['EP', 'UP', 'PF', 'MF'].includes(k) ? 'harz' : ['NBR', 'SBR', 'EPDM', 'FKM'].includes(k) ? 'gummi' : 'poly');

/** Eigenschaft → Sorte (FK S. 387–390, TB S. 197). */
const EIG: [string, string][] = [
  ['PTFE', 'fast allen Chemikalien gegenüber beständig, gleitet sehr gut, von −200 bis +260 °C einsetzbar'],
  ['PC', 'glasklar, schlagzäh und unzerbrechlich, halb so schwer wie Fensterglas'],
  ['PMMA', 'glasklar, lichtecht, kratzfest, aber eher spröde (Acrylglas)'],
  ['PA 6', 'milchig weiss, zäh, abriebfest, sehr gute Gleiteigenschaften, nimmt Wasser auf'],
  ['POM', 'sehr fest und formbeständig, federt gut (Schnappverbindungen)'],
  ['PE-HD', 'wachsartige Oberfläche, bruchsicher auch bei Frost, billiger Massenkunststoff'],
  ['PVC-P', 'weich und lederartig, weil Weichmacher zugesetzt sind'],
  ['PS', 'hart, spröde und kerbempfindlich, aufgeschäumt als Dämmplatte'],
];

/** Bauteil → Werkstoff, Begründung (FK S. 387–390, TB S. 195–199). */
const WAHL: Record<B.Teil, [string, string]> = {
  zahnrad: ['POM', 'fest, abriebfest, gleitet ohne Öl'],
  rohr: ['PVC-U', 'Hart-PVC: hart, chemikalienbeständig'],
  tank: ['PE-HD', 'beständig gegen Benzin, bruchsicher bei Frost'],
  brille: ['PC', 'glasklar und unzerbrechlich'],
  leuchte: ['PMMA', 'glasklar, lichtecht und kratzfest'],
  gleitband: ['PTFE', 'sehr kleine Reibung, beständig'],
  oring: ['NBR', 'öl- und benzinbeständiger Gummi'],
  reifen: ['SBR', 'abriebfester Gummi für Pkw-Reifen'],
  schlauch: ['PVC-P', 'Weich-PVC: biegsam durch Weichmacher'],
  griff: ['PF', 'Duroplast: wird bei Wärme nicht weich'],
  haube: ['GFK', 'glasfaserverstärkt: leicht und fest'],
  rotor: ['CFK', 'kohlenstofffaserverstärkt: sehr steif und leicht'],
  platte: ['Al₂O₃-Keramik', 'Oxidkeramik: sehr hart, warmfest'],
  kuehlschlauch: ['EPDM', 'wetter- und heisswasserbeständiger Gummi'],
  wdr: ['FKM', 'Fluor-Kautschuk: bis rund 190 °C beständig'],
  gehaeuse: ['ABS', 'sehr schlagzäh, gut zu spritzen'],
  helm: ['PC', 'schlagzäh, unzerbrechlich, klar'],
  kabel: ['PVC-P', 'weich, isoliert gut'],
};
/** Nahe Verwandte pro Teil (falsche Antworten). */
const WAHL_FALSCH: Record<B.Teil, string[]> = {
  zahnrad: ['PVC-P', 'PS', 'PE-LD'], rohr: ['PVC-P', 'PMMA', 'PS'], tank: ['PS', 'PMMA', 'PVC-P'], brille: ['PS', 'PVC-U', 'PE-HD'], leuchte: ['PS', 'PE-HD', 'PVC-P'],
  gleitband: ['PVC-U', 'PS', 'PMMA'], oring: ['EPDM', 'NR', 'SBR'], reifen: ['NBR', 'FKM', 'EPDM'], schlauch: ['PVC-U', 'PS', 'PMMA'], griff: ['PE-HD', 'PP', 'PS'],
  haube: ['PE-LD', 'PVC-P', 'PS'], rotor: ['PE-HD', 'PVC-U', 'PS'], platte: ['PTFE', 'GFK', 'POM'], kuehlschlauch: ['NR', 'SBR', 'PVC-P'], wdr: ['NBR', 'EPDM', 'SBR'],
  gehaeuse: ['PS', 'PE-LD', 'PVC-P'], helm: ['PS', 'PMMA', 'PE-LD'], kabel: ['PVC-U', 'PS', 'PMMA'],
};
const TEILE = Object.keys(WAHL) as B.Teil[];

/** Falscher Werkstoff auf dem Schild (FK, TB S. 196–199). */
const FALSCH: { t: B.Teil; w: string; r: string; f: string[] }[] = [
  { t: 'oring', w: 'EPDM', r: 'EPDM ist gegen Öl und Benzin nicht beständig', f: ['EPDM ist für Dichtungen zu hart', 'EPDM verträgt keine 80 °C', 'EPDM ist ein Thermoplast'] },
  { t: 'brille', w: 'PS', r: 'PS ist spröde und splittert beim Schlag', f: ['PS ist nicht durchsichtig', 'PS ist schwerer als Glas', 'PS ist ein Duroplast'] },
  { t: 'griff', w: 'PE-HD', r: 'PE-HD wird schon über 80 °C weich', f: ['PE-HD leitet Wärme sehr gut', 'PE-HD ist zu schwer für Griffe', 'PE-HD lässt sich nicht formen'] },
  { t: 'zahnrad', w: 'PVC-P', r: 'Weich-PVC ist viel zu weich für Zähne', f: ['Weich-PVC ist zu schwer', 'Weich-PVC lässt sich nicht spritzen', 'Weich-PVC ist ein Elastomer'] },
  { t: 'wdr', w: 'NBR', r: 'NBR hält nur bis etwa 110 °C', f: ['NBR ist gegen Öl nicht beständig', 'NBR ist für Dichtringe zu hart', 'NBR ist ein Duroplast'] },
  { t: 'kuehlschlauch', w: 'SBR', r: 'SBR hält nur bis etwa 80 °C', f: ['SBR ist nicht wasserdicht', 'SBR ist für Schläuche zu hart', 'SBR ist ein Thermoplast'] },
];
const FALSCH_BESSER: Record<string, string> = { oring: 'NBR', brille: 'PC', griff: 'PF', zahnrad: 'POM', wdr: 'FKM', kuehlschlauch: 'EPDM' };

/** Aussagen zu den Gruppen (FK S. 386, TB S. 192): [Aussage, stimmt?, Erklärung]. */
const AUSSAGEN: [string, boolean, string][] = [
  ['Thermoplaste lassen sich schweissen und warm umformen.', true, ''],
  ['Duroplaste werden beim Erwärmen weich und lassen sich schweissen.', false, 'Duroplaste bleiben hart und zersetzen sich, ohne weich zu werden.'],
  ['Elastomere lassen sich mehrere hundert Prozent elastisch dehnen.', true, ''],
  ['Elastomere bestehen aus engmaschig vernetzten Molekülen.', false, 'Elastomere sind weitmaschig vernetzt. Eng vernetzt sind Duroplaste.'],
  ['Thermoplaste bestehen aus fadenförmigen, unvernetzten Molekülen.', true, ''],
  ['Thermoplaste sind nicht recycelbar.', false, 'Thermoplaste sind gut recycelbar: einschmelzen und neu formen.'],
  ['Duroplaste nennt man auch aushärtbare Kunststoffe oder Harze.', true, ''],
  ['Elastomere lassen sich gut schweissen, weil sie elastisch sind.', false, 'Elastomere sind vernetzt und werden nicht flüssig: nicht schweissbar.'],
];

export const AUFGABEN: Task[] = [
  // ============================================================ Gruppen
  task({
    id: 'ks1', karte: 'gruppen', stufe: 1, familie: 'begruenden', src: 'nach FK S. 384',
    title: 'Was sind Kunststoffe?',
    gen: () => ({ p: pos() }),
    draw: () => B.molekuele('amorph'),
    text: () => 'Welche Beschreibung der Kunststoffe stimmt?',
    asks: (p) => [wahl('Kunststoffe', [
      'synthetisch hergestellte, organische Werkstoffe, meist aus Erdöl',
      'natürlich gewachsene, organische Werkstoffe, meist aus Holz',
      'synthetisch hergestellte, metallische Werkstoffe aus Erzen',
      'gebrannte, anorganische Werkstoffe, meist aus Pulver',
    ], ['', 'Holz ist ein Naturstoff. Kunststoffe entstehen durch chemische Umwandlung (Synthese).', 'Kunststoffe sind nicht metallisch. Sie bestehen aus Kohlenstoffverbindungen.', 'Das beschreibt keramische Werkstoffe.'], p.p)],
    tipps: () => ['Woraus und wie werden Kunststoffe gemacht?', 'Rohstoff Erdöl oder Erdgas, Herstellung durch Synthese.', 'Organisch heisst: aus Kohlenstoffverbindungen.'],
    loesung: () => ['Kunststoffe (Plaste) sind <b>synthetisch erzeugte, organische Werkstoffe</b>.', 'Rohstoff: Erdöl oder Erdgas. Aus Monomeren (Einzelmolekülen) entstehen Makromoleküle, die Polymere.'],
  }),

  task({
    id: 'ks2', karte: 'gruppen', stufe: 1, familie: 'bild', src: 'nach FK S. 386, TB S. 192',
    title: 'Bild deuten: Welche Gruppe hat diesen Aufbau?',
    gen: () => ({ a: pick(['amorph', 'teilkrist', 'duro', 'elast'] as B.Struktur[]), p: pos() }),
    draw: (p) => B.molekuele(p.a, { frage: true }),
    text: () => 'Das Bild zeigt die Makromoleküle eines Kunststoffs. Zu welcher Gruppe gehört er?',
    asks: (p) => {
      const g = B.STRUKTUR_GRUPPE[p.a];
      const o = GRUPPEN.filter((x) => x !== g);
      const why: Record<Gruppe, string> = { T: 'Thermoplaste haben keine Vernetzungsstellen.', D: 'Duroplaste sind an sehr vielen Stellen eng vernetzt.', E: 'Elastomere sind nur an wenigen Stellen weitmaschig vernetzt.' };
      return [wahl('Gruppe', [GN(g), ...o.map(GN)], ['', ...o.map((x) => why[x])], p.p)];
    },
    tipps: () => ['Achte auf die grünen Punkte (Vernetzungsstellen).', 'Keine Punkte: Thermoplast. Wenige: Elastomer. Sehr viele: Duroplast.', 'Geordnete parallele Fäden ohne Punkte: teilkristalliner Thermoplast.'],
    loesung: (p) => [`${B.STRUKTUR_NAME[p.a]}: <b>${GN(B.STRUKTUR_GRUPPE[p.a])}</b>.`, 'Thermoplast: fadenförmig, unvernetzt. Duroplast: engmaschig vernetzt. Elastomer: weitmaschig vernetzt.'],
    loesungsbild: (p) => B.molekuele(p.a),
  }),

  task({
    id: 'ks3', karte: 'gruppen', stufe: 1, familie: 'begruenden', src: 'nach FK S. 386, TB S. 192',
    title: 'Verhalten bei Wärme: Welche Gruppe?',
    gen: () => ({ g: pick(GRUPPEN), p: pos() }),
    text: (p) => `Ein Kunststoff-Teil wird im Ofen langsam erwärmt. Beobachtung: Es ${GRUPPE[p.g].waerme}. Zu welcher Gruppe gehört der Kunststoff?`,
    asks: (p) => { const o = GRUPPEN.filter((x) => x !== p.g); return [wahl('Gruppe', [GN(p.g), ...o.map(GN)], ['', ...o.map((x) => `Ein ${GN(x)} ${GRUPPE[x].waerme}.`)], p.p)]; },
    tipps: () => ['thermo = Wärme, durus = hart, elastisch = federnd.', 'Wird weich: Thermoplast. Bleibt hart: Duroplast. Bleibt gummielastisch: Elastomer.', 'Alle drei zersetzen sich bei zu hoher Temperatur.'],
    loesung: (p) => [`Es ${GRUPPE[p.g].waerme}: <b>${GN(p.g)}</b>.`, `Grund: ${GRUPPE[p.g].aufbau}.`],
    loesungsbild: (p) => B.waerme(p.g),
  }),

  task({
    id: 'ks4', karte: 'gruppen', stufe: 2, familie: 'begruenden', src: 'nach FK S. 391, Nr. 4',
    title: 'Warum lassen sich nur Thermoplaste schweissen?',
    gen: () => ({ p: pos() }),
    draw: () => B.molekuele('duro'),
    text: () => 'Warum sind Thermoplaste schweissbar, Duroplaste und Elastomere aber nicht?',
    asks: (p) => [wahl('Grund', [
      'Fadenmoleküle ohne Vernetzung gleiten bei Wärme aneinander vorbei',
      'Fadenmoleküle ohne Vernetzung leiten die Wärme besonders gut',
      'Vernetzte Moleküle schmelzen schon bei tiefer Temperatur',
      'Vernetzte Moleküle sind leichter und schwimmen im Schweissbad',
    ], ['', 'Kunststoffe dämmen Wärme. Entscheidend ist, ob die Moleküle verschiebbar sind.', 'Umgekehrt: Vernetzte Moleküle schmelzen gar nicht, sie zersetzen sich.', 'Mit der Dichte hat das nichts zu tun.'], p.p)],
    tipps: () => ['Schweissen heisst: Stoff wird flüssig und fliesst zusammen.', 'Was hält die Moleküle bei Duroplasten fest?', 'Vernetzungsstellen lassen kein Verschieben zu. Ohne Vernetzung wird der Kunststoff weich und flüssig.'],
    loesung: () => ['Thermoplaste haben <b>keine Vernetzungsstellen</b>: Beim Erwärmen werden sie plastisch und flüssig und fliessen zusammen.', 'Duroplaste (eng) und Elastomere (weit) sind vernetzt: Sie werden nicht flüssig, sondern zersetzen sich.'],
  }),

  task({
    id: 'ks5', karte: 'gruppen', stufe: 2, familie: 'begruenden', src: 'nach FK S. 385',
    title: 'Polymerisation, Polykondensation oder Polyaddition?',
    gen: () => ({ i: idx(3), p: pos() }),
    text: (p) => [
      'Moleküle einer einzigen Monomerart reihen sich aneinander, die Doppelbindung wird aufgehoben. Beispiel: Polyethylen aus Ethylen. Wie heisst die Reaktion?',
      'Moleküle verbinden sich zu Makromolekülen. Dabei wird ein kleiner Stoff abgespalten, z. B. Wasser. Beispiel: Polyesterharz. Wie heisst die Reaktion?',
      'Verschiedene Monomere verbinden sich ohne Abspaltung eines Nebenprodukts. Beispiel: Polyurethan. Wie heisst die Reaktion?',
    ][p.i],
    asks: (p) => {
      const N = ['Polymerisation', 'Polykondensation', 'Polyaddition'];
      const W = ['Aneinanderreihen einer Monomerart, ohne Abspaltung.', 'Mit Abspaltung von Wasser oder Ammoniak.', 'Verschiedene Monomere, ohne Abspaltung.'];
      const o = [0, 1, 2].filter((x) => x !== p.i);
      return [wahl('Reaktion', [N[p.i], ...o.map((x) => N[x]), 'Vulkanisation'], ['', ...o.map((x) => `${N[x]}: ${W[x]}`), 'Vulkanisation vernetzt Kautschuk zu Gummi, sie baut keine Makromoleküle auf.'], p.p)];
    },
    tipps: () => ['Achte auf zwei Dinge: eine oder mehrere Monomerarten? Wird etwas abgespalten?', 'Kondensation: Es entsteht Wasser (wie Kondenswasser).', 'Addition: Teile werden nur zusammengezählt, nichts geht weg.'],
    loesung: (p) => [`<b>${['Polymerisation', 'Polykondensation', 'Polyaddition'][p.i]}</b>.`, 'Polymerisation: eine Monomerart, Doppelbindung aufgehoben, fadenförmig. Polykondensation: mit Abspaltung (H₂O, NH₃). Polyaddition: ohne Abspaltung.'],
  }),

  task({
    id: 'ks6', karte: 'gruppen', stufe: 2, familie: 'bild', src: 'nach TB S. 192',
    title: 'Bild deuten: Temperaturverhalten',
    gen: () => ({ g: pick(GRUPPEN), p: pos() }),
    draw: (p) => B.waerme(p.g, { frage: true }),
    text: () => 'Das Schaubild zeigt die Zugfestigkeit R_m eines Kunststoffs über der Temperatur. Welche Gruppe ist es?',
    asks: (p) => { const o = GRUPPEN.filter((x) => x !== p.g); return [wahl('Gruppe', [GN(p.g), ...o.map(GN)], ['', ...o.map((x) => `Ein ${GN(x)} ${GRUPPE[x].waerme}.`)], p.p)]; },
    tipps: () => ['Lies die Zonen über der Kurve von links nach rechts.', 'Gibt es eine Zone «flüssig»? Gibt es «gummielastisch»?', 'Nur Thermoplaste werden flüssig. Duroplaste bleiben bis zur Zersetzung hart.'],
    loesung: (p) => [`Zonen: ${p.g === 'T' ? 'hart → weich, plastisch → flüssig → zersetzt' : p.g === 'D' ? 'hart bis zur Zersetzung' : 'spröd-hart (in der Kälte) → gummielastisch → zersetzt'}: <b>${GN(p.g)}</b>.`],
  }),

  task({
    id: 'ks7', karte: 'gruppen', stufe: 3, familie: 'fehler', src: 'nach FK S. 386, TB S. 192',
    title: 'Fehler finden: Welche Aussage ist falsch?',
    gen: () => {
      const f = pick(AUSSAGEN.filter((a) => !a[1]));
      const r = mischen(AUSSAGEN.filter((a) => a[1])).slice(0, 3);
      return { f: AUSSAGEN.indexOf(f), r: r.map((x) => AUSSAGEN.indexOf(x)), p: pos() };
    },
    text: () => 'Ein Lernender hat vier Sätze über die Kunststoffgruppen geschrieben. Welcher Satz ist <b>falsch</b>?',
    asks: (p) => [wahl('falscher Satz', [AUSSAGEN[p.f][0], ...p.r.map((i) => AUSSAGEN[i][0])], ['', ...p.r.map(() => 'Dieser Satz stimmt.')], p.p)],
    tipps: () => ['Prüfe jeden Satz mit dem Aufbau: unvernetzt, eng vernetzt, weit vernetzt.', 'Nur Thermoplaste werden flüssig: schweissbar, umformbar, recycelbar.', 'Duroplaste bleiben hart, Elastomere bleiben gummielastisch.'],
    loesung: (p) => [`Falsch: «${AUSSAGEN[p.f][0]}»`, AUSSAGEN[p.f][2]],
  }),

  task({
    id: 'ks8', karte: 'gruppen', stufe: 1, familie: 'umgekehrt', src: 'nach TB S. 192',
    title: 'Bearbeitung und Recycling: Welche Gruppe?',
    gen: () => ({ g: pick(GRUPPEN), w: pick(['bearb', 'recycling', 'verarb'] as const), p: pos() }),
    text: (p) => `Im Tabellenbuch steht bei einer Kunststoffgruppe: «${GRUPPE[p.g][p.w]}». Welche Gruppe ist gemeint?`,
    asks: (p) => {
      // «nicht recycelbar» gilt für Duroplaste und Elastomere: Hinweis «evtl. als Füllstoff» unterscheidet sie
      const o = GRUPPEN.filter((x) => x !== p.g);
      return [wahl('Gruppe', [GN(p.g), ...o.map(GN)], ['', ...o.map((x) => `Bei ${GRUPPE[x].mehr}: ${GRUPPE[x][p.w]}.`)], p.p)];
    },
    tipps: () => ['Thermoplaste werden flüssig: schweissen, spritzen, recyceln.', 'Duroplaste: Pressen und Giessen, Reste höchstens als Füllstoff.', 'Elastomere: gummielastisch, nicht recycelbar.'],
    loesung: (p) => [`«${GRUPPE[p.g][p.w]}»: <b>${GRUPPE[p.g].mehr}</b>.`, 'TB S. 192: Thermoplaste warm umformbar, schweissbar, gut recycelbar. Duroplaste und Elastomere: nicht umformbar, nicht schweissbar.'],
  }),

  // ============================================================ Kurzzeichen
  task({
    id: 'ks9', karte: 'kurzzeichen', stufe: 1, familie: 'begruenden', src: 'nach TB S. 193, FK S. 391 Nr. 5',
    title: 'Was bedeutet das Kurzzeichen?',
    gen: () => ({ k: pick(KZ_POOL), p: pos() }),
    text: (p) => `Was bedeutet das Kurzzeichen <b>${KZ_OHNE(p.k)}</b>?`,
    asks: (p) => {
      const L = KURZNAME[p.k].length, nah = (x: string) => KURZNAME[x].length <= L * 1.55 && L <= KURZNAME[x].length * 1.55;
      const o = andere(KZ_POOL.filter((x) => FAM(x) === FAM(p.k) && nah(x)), p.k, 3);
      return [wahl('Bedeutung', [KURZNAME[p.k], ...o.map((x) => KURZNAME[x])], ['', ...o.map((x) => `Das ist ${KZ_OHNE(x)}.`)], p.p)];
    },
    tipps: () => ['P steht meist für Poly… (viele Moleküle).', 'Der Rest ist das Monomer: E Ethylen, P Propylen, S Styrol, A Amid, C Carbonat.', 'Harze: EP Epoxid, UP ungesättigter Polyester. Gummi: …R (rubber).'],
    loesung: (p) => [`${KZ_OHNE(p.k)} = <b>${KURZNAME[p.k]}</b>.`, `Gruppe: ${GN(sorte(p.k).gruppe)}.`],
  }),

  task({
    id: 'ks10', karte: 'kurzzeichen', stufe: 1, familie: 'umgekehrt', src: 'nach TB S. 193',
    title: 'Umgekehrt: Wie lautet das Kurzzeichen?',
    gen: () => ({ k: pick(KZ_POOL.filter((x) => FAM(x) !== 'gummi')), p: pos() }),
    text: (p) => `Wie lautet das Kurzzeichen für <b>${KURZNAME[p.k]}</b>?`,
    asks: (p) => {
      const o = andere(KZ_POOL.filter((x) => FAM(x) === FAM(p.k)), p.k, 3);
      return [wahl('Kurzzeichen', [KZ_OHNE(p.k), ...o.map(KZ_OHNE)], ['', ...o.map((x) => `${KZ_OHNE(x)} heisst ${KURZNAME[x]}.`)], p.p)];
    },
    tipps: () => ['Poly… → P am Anfang.', 'Nimm die Anfangsbuchstaben der Wortteile.', 'Polymethylmethacrylat → P-M-MA, Polyoxymethylen → P-OM.'],
    loesung: (p) => [`${KURZNAME[p.k]} = <b>${KZ_OHNE(p.k)}</b> (TB S. 193).`],
  }),

  task({
    id: 'ks11', karte: 'kurzzeichen', stufe: 2, familie: 'bild', src: 'nach TB S. 193, 196',
    title: 'Kennbuchstaben: PVC-U, PE-HD, PS-E …',
    gen: () => ({ i: idx(MIT_KENN.length), p: pos() }),
    draw: (p) => { const K = MIT_KENN[p.i]; const segs = B.kurzSegs(K.k, NAMEN); return B.kurz(K.k, NAMEN, { frage: segs.map((_, j) => j).slice(2) }); },
    text: (p) => `Was bedeutet <b>${MIT_KENN[p.i].k}</b>?`,
    asks: (p) => { const o = andere(MIT_KENN.map((_, j) => j), p.i, 3); return [wahl('Bedeutung', [MIT_KENN[p.i].heisst, ...o.map((j) => MIT_KENN[j].heisst)], ['', ...o.map((j) => `Das wäre ${MIT_KENN[j].k}.`)], p.p)]; },
    tipps: () => ['Die Buchstaben nach dem Bindestrich sind Kennbuchstaben für Eigenschaften.', 'U weichmacherfrei, P weichmacherhaltig, H hoch, L niedrig, D Dichte.', 'E verschäumt, I schlagzäh, X vernetzt.'],
    loesung: (p) => [`${MIT_KENN[p.i].k}: <b>${MIT_KENN[p.i].heisst}</b>.`, `Kennbuchstaben (TB S. 193): ${MIT_KENN[p.i].zusatz.split('').map((c) => `${c} = ${({ U: 'weichmacherfrei', P: 'weichmacherhaltig', H: 'hoch', D: 'Dichte', L: 'niedrig', E: 'verschäumt', I: 'schlagzäh', X: 'vernetzt' } as Record<string, string>)[c]}`).join(', ')}.`, ...(MIT_KENN[p.i].zusatz === 'HD' ? [`Schreibweise nach Normen-Auszug S. 367: ${MIT_KENN[p.i].k}. Das Tabellenbuch schreibt auch «${MIT_KENN[p.i].k.replace('-', ' ')}».`] : [])],
    loesungsbild: (p) => B.kurz(MIT_KENN[p.i].k, NAMEN),
  }),

  task({
    id: 'ks12', karte: 'kurzzeichen', stufe: 2, familie: 'bild', src: 'nach TB S. 193, NA S. 367–368',
    title: 'Gefüllter Kunststoff: PA 66-GF30 lesen',
    gen: () => ({ i: idx(GEFUELLT.length), was: pick([2, 3, 4]), p: pos() }),
    draw: (p) => B.kurz(gefuelltName(GEFUELLT[p.i]), NAMEN, { frage: p.was }),
    text: (p) => {
      const n = gefuelltName(GEFUELLT[p.i]);
      return `Was bedeutet beim Kurzzeichen <b>${n}</b> ${p.was === 2 ? `der Buchstabe «${GEFUELLT[p.i].mat}»` : p.was === 3 ? `der Buchstabe «${GEFUELLT[p.i].form}»` : `die Zahl «${GEFUELLT[p.i].anteil}»`}?`;
    },
    asks: (p) => {
      const G = GEFUELLT[p.i];
      if (p.was === 2) { const o = andere(Object.keys(MATERIAL), G.mat, 3); return [wahl('Bedeutung', [`Material: ${MATERIAL[G.mat]}`, ...o.map((x) => `Material: ${MATERIAL[x]}`)], ['', ...o.map((x) => `${MATERIAL[x]} hätte den Buchstaben ${x}.`)], p.p)]; }
      if (p.was === 3) { const o = andere(Object.keys(FORM), G.form, 3); return [wahl('Bedeutung', [`Form: ${FORM[G.form]}`, ...o.map((x) => `Form: ${FORM[x]}`)], ['', ...o.map((x) => `${FORM[x]} hätte den Buchstaben ${x}.`)], p.p)]; }
      return [wahl('Bedeutung', [`${G.anteil} % Massenanteil Füllstoff`, `${G.anteil} % Volumenanteil Füllstoff`, `${G.anteil} N/mm² Zugfestigkeit`, `${G.anteil} °C höhere Gebrauchstemperatur`],
        ['', 'Der Normen-Auszug gibt Füllstoffe als Massenanteil (Massenprozent) an.', 'Festigkeiten stehen nicht im Kurzzeichen.', 'Temperaturen stehen nicht im Kurzzeichen.'], p.p)];
    },
    tipps: () => ['Erster Buchstabe nach dem Bindestrich: Material. Zweiter: Form.', 'G Glas, C Kohlenstoff, T Talk, M Mineral, Q Silikat · F Fasern, D Pulver, B Kugeln.', 'Die Zahl ist der Massenanteil in % (NA S. 368).'],
    loesung: (p) => { const G = GEFUELLT[p.i]; return [`${gefuelltName(G)}: Basis ${G.basis}, ${MATERIAL[G.mat]} (${G.mat}) als ${FORM[G.form]} (${G.form}), Massenanteil ${G.anteil} %.`, 'Schreibweise NA: PA 66-GF30. Das Tabellenbuch schreibt auch «PA 66 GF 30».']; },
    loesungsbild: (p) => B.kurz(gefuelltName(GEFUELLT[p.i]), NAMEN),
  }),

  task({
    id: 'ks13', karte: 'kurzzeichen', stufe: 2, familie: 'rechnen', src: 'eigene Aufgabe, Kurzzeichen NA S. 367–368',
    title: 'Wie viel Glas steckt im Zahnrad?',
    gen: buch({ g: 0, m: 80 }, () => ({ g: idx(GEFUELLT.length), m: rng(20, 400, 5) })),
    draw: () => B.teil('zahnrad', { werkstoff: 'PA 66-GF30' }),
    text: (p) => { const G = GEFUELLT[p.g]; return `Ein Teil aus <b>${gefuelltName(G)}</b> wiegt ${fmt(p.m)} g. Wie viele Gramm Füllstoff (${MATERIAL[G.mat]} als ${FORM[G.form]}) enthält es?`; },
    asks: (p) => [{ k: 'm_Füllstoff', unit: 'g', v: fuellMasse(p.m, GEFUELLT[p.g].anteil), d: 1 }],
    fehler: (p) => [{ ask: 0, v: p.m - fuellMasse(p.m, GEFUELLT[p.g].anteil), msg: 'Das ist die Masse des Kunststoffs. Gefragt ist der Füllstoff.' }],
    tipps: () => ['Die Zahl im Kurzzeichen ist der Massenanteil in %.', 'm_Füllstoff = m_Teil · Anteil : 100 %.', 'Kopfrechnen: 30 % = 3 · 10 %.'],
    loesung: (p) => { const G = GEFUELLT[p.g]; return ['Formel ohne Zahlen: m_Füllstoff = m_Teil · Anteil : 100 %', `m = ${fmt(p.m)} g · ${G.anteil} % : 100 % = <b>${fmt(fuellMasse(p.m, G.anteil), 1)} g</b>`]; },
  }),

  task({
    id: 'ks14', karte: 'kurzzeichen', stufe: 3, familie: 'fehler', src: 'nach TB S. 193, NA S. 367',
    title: 'Fehler finden: Kurzzeichen falsch erklärt',
    gen: () => ({ f: idx(4), p: pos() }),
    draw: () => B.kurz('PA 66-GF30', NAMEN, { frage: [0, 2, 3, 4] }),
    text: () => 'Ein Lernender erklärt «PA 66-GF30» in vier Teilen. Welcher Teil ist <b>falsch</b>?',
    asks: (p) => {
      const R = ['PA 66: Polyamid 66, ein Thermoplast', 'G: der Füllstoff ist aus Glas', 'F: der Füllstoff liegt als Fasern vor', '30: der Massenanteil beträgt 30 %'];
      const F = ['PA 66: Polyamid 66, ein Duroplast', 'G: der Füllstoff ist aus Graphit', 'F: der Füllstoff liegt als Folie vor', '30: der Volumenanteil beträgt 30 %'];
      const W = ['Polyamide sind Thermoplaste (TB S. 193).', 'G heisst Glas. Kohlenstoff wäre C.', 'F heisst Fasern (TB S. 193).', 'Füllstoffe werden als Massenanteil angegeben (NA S. 368).'];
      const o = [0, 1, 2, 3].filter((x) => x !== p.f);
      return [wahl('falscher Teil', [F[p.f], ...o.map((x) => R[x])], [W[p.f], ...o.map(() => 'Dieser Teil stimmt.')], p.p)];
    },
    tipps: () => ['Gehe Baustein für Baustein durch.', 'PA = Polyamid (Thermoplast). G = Glas, F = Fasern.', 'Die Zahl ist ein Massenanteil.'],
    loesung: (p) => [['Falsch: Polyamide sind Thermoplaste, keine Duroplaste.', 'Falsch: G heisst Glas (Kohlenstoff wäre C).', 'Falsch: F heisst Fasern.', 'Falsch: Die Zahl ist ein Massenanteil, kein Volumenanteil.'][p.f], 'Richtig: Polyamid 66 mit 30 % Glasfasern (Massenanteil).'],
  }),

  task({
    id: 'ks15', karte: 'kurzzeichen', stufe: 1, familie: 'begruenden', src: 'nach TB S. 193, 195, 199',
    title: 'Thermoplast, Duroplast oder Elastomer?',
    gen: () => ({ k: pick(KZ_POOL), p: pos() }),
    text: (p) => `Zu welcher Gruppe gehört <b>${KZ_OHNE(p.k)}</b> (${KURZNAME[p.k]})?`,
    asks: (p) => { const g = sorte(p.k).gruppe; const o = GRUPPEN.filter((x) => x !== g); return [wahl('Gruppe', [GN(g), ...o.map(GN)], ['', ...o.map((x) => `${GRUPPE[x].mehr} sind z. B. ${x === 'T' ? 'PE, PP, PVC, PA' : x === 'D' ? 'EP, UP, PF, MF' : 'NBR, SBR, EPDM, FKM'}.`)], p.p % 3)]; },
    tipps: () => ['Harze (…harz, Formaldehyd) sind Duroplaste.', 'Kautschuk-Kurzzeichen enden auf R (rubber) oder M.', 'Die meisten Poly…-Kunststoffe sind Thermoplaste.'],
    loesung: (p) => [`${KZ_OHNE(p.k)}: <b>${GN(sorte(p.k).gruppe)}</b> (TB S. 193, Spalte «Art»).`],
  }),

  // ============================================================ Sorten
  task({
    id: 'ks16', karte: 'sorten', stufe: 1, familie: 'begruenden', src: 'nach FK S. 387–388, TB S. 197',
    title: 'Welcher Kunststoff passt zur Beschreibung?',
    gen: () => ({ i: idx(EIG.length), p: pos() }),
    text: (p) => `Ein Thermoplast ist ${EIG[p.i][1]}. Welcher ist es?`,
    asks: (p) => { const o = andere(EIG.map((_, j) => j), p.i, 3); return [wahl('Kunststoff', [EIG[p.i][0], ...o.map((j) => EIG[j][0])], ['', ...o.map((j) => `${EIG[j][0]}: ${EIG[j][1]}.`)], p.p)]; },
    tipps: () => ['Glasklar: PC (zäh) oder PMMA (kratzfest, spröder).', 'Gleitet ohne Öl: PA, POM, PTFE. Wachsartig: PE, PTFE.', 'Weichmacher: PVC-P.'],
    loesung: (p) => [`<b>${EIG[p.i][0]}</b> (${NAMEN[EIG[p.i][0]]}).`],
  }),

  task({
    id: 'ks17', karte: 'sorten', stufe: 1, familie: 'bild', src: 'nach FK S. 387–390, TB S. 195–199',
    title: 'Werkstoff fürs Bauteil wählen',
    gen: () => ({ t: pick(TEILE.filter((x) => !['haube', 'rotor', 'platte'].includes(x))), p: pos() }),
    draw: (p) => B.teil(p.t),
    text: (p) => `Welcher Werkstoff passt am besten für «${B.TEIL[p.t]}»?`,
    asks: (p) => { const f = WAHL_FALSCH[p.t]; return [wahl('Werkstoff', [WAHL[p.t][0], ...f], ['', ...f.map((x) => `${x} passt hier schlechter.`)], p.p)]; },
    tipps: () => ['Was muss das Teil aushalten: Öl, Wärme, Schlag, Reibung?', 'Lies die Notizen neben dem Bauteil.', 'Gummi mit Öl: NBR. Glasklar und zäh: PC. Heiss und hart: Duroplast.'],
    loesung: (p) => [`<b>${WAHL[p.t][0]}</b>: ${WAHL[p.t][1]}.`],
    loesungsbild: (p) => B.teil(p.t, { werkstoff: WAHL[p.t][0] }),
  }),

  task({
    id: 'ks18', karte: 'sorten', stufe: 2, familie: 'bild', src: 'nach TB S. 199',
    title: 'Elastomer aus der Tabelle wählen',
    gen: () => ({ i: idx(4), p: pos() }),
    draw: () => B.tabelle('Elastomere (Auszug TB S. 199)', ['Kurz', 'Temperatur °C', 'Öl'], [['NBR', '−20 … +110', 'beständig'], ['EPDM', '−50 … +120', 'unbeständig'], ['FKM', '−10 … +190', 'beständig'], ['SBR', '−30 … +80', 'wenig']], { breiten: [130, 250, 200] }),
    text: (p) => ['Eine Dichtung läuft in Hydrauliköl bei 90 °C. Welches Elastomer wählst du?', 'Ein Kühlwasserschlauch im Motorraum muss Frost bis −40 °C und Wasser mit 110 °C aushalten. Welches Elastomer passt?', 'Ein Wellendichtring sitzt in heissem Getriebeöl mit 170 °C. Welches Elastomer passt?', 'Ein Pkw-Reifen soll abriebfest und billig sein, Öl ist kein Thema. Welches Elastomer ist der gebräuchlichste Gummi dafür?'][p.i],
    asks: (p) => {
      const K = ['NBR', 'EPDM', 'FKM', 'SBR'];
      const W: Record<string, string> = { NBR: 'NBR hält nur bis 110 °C.', EPDM: 'EPDM ist gegen Öl unbeständig.', FKM: 'FKM ist teuer und nicht nötig.', SBR: 'SBR ist wenig ölbeständig und nur bis 80 °C.' };
      const o = K.filter((x) => x !== K[p.i]);
      const why = o.map((x) => (p.i === 2 && x === 'NBR' ? 'NBR hält nur bis 110 °C.' : p.i === 1 && x === 'NBR' ? 'NBR verträgt nur bis −20 °C.' : p.i === 1 && x === 'FKM' ? 'FKM verträgt nur bis −10 °C.' : W[x]));
      return [wahl('Elastomer', [K[p.i], ...o], ['', ...why], p.p)];
    },
    tipps: () => ['Prüfe zuerst: Öl ja oder nein?', 'Dann den Temperaturbereich mit der Tabelle vergleichen.', 'Beide Grenzen (kalt und warm) müssen passen.'],
    loesung: (p) => [`<b>${['NBR', 'EPDM', 'FKM', 'SBR'][p.i]}</b>: ${['öl- und benzinbeständig, bis +110 °C', 'wetterbeständig, −50 … +120 °C, Öl ist hier kein Thema', 'beste Wärmebeständigkeit bis +190 °C, ölbeständig', 'gebräuchlichster Gummi, abriebfest (FK S. 390)'][p.i]}.`],
  }),

  task({
    id: 'ks19', karte: 'sorten', stufe: 2, familie: 'begruenden', src: 'nach FK S. 389, Nr. 7',
    title: 'Warum heissen Duroplaste auch Harze?',
    gen: () => ({ p: pos() }),
    text: () => 'Duroplaste nennt man auch «aushärtbare Kunststoffe» oder «Harze». Warum?',
    asks: (p) => [wahl('Grund', [
      'Das flüssige Vorprodukt vernetzt mit Härter oder Hitze zum festen Formteil',
      'Das flüssige Vorprodukt erstarrt beim Abkühlen wie eine Metallschmelze',
      'Das feste Formteil wird nachträglich wie Stahl gehärtet und angelassen',
      'Das feste Formteil wird aus dem Harz von Nadelbäumen gewonnen',
    ], ['', 'Abkühlen allein reicht nicht. Es braucht eine chemische Vernetzung.', 'Härten wie bei Stahl gibt es bei Kunststoffen nicht.', 'Kunststoffe sind synthetisch. «Harz» kommt vom harzartigen Aussehen.'], p.p)],
    tipps: () => ['Wie kommen UP- und EP-Harz zum Anwender?', 'Als Flüssigkeit, mit einem Härter.', 'Danach engmaschig vernetzt: Aushärten. Das Vorprodukt sieht aus wie Harz.'],
    loesung: () => ['Das flüssige Vorprodukt (unvernetzt) wird durch <b>Härter oder Druck und Hitze engmaschig vernetzt</b>: Aushärten.', 'Weil die Vorprodukte harzartig aussehen, heissen Duroplaste auch Harze (UP, EP).'],
  }),

  task({
    id: 'ks20', karte: 'sorten', stufe: 2, familie: 'begruenden', src: 'nach FK S. 388 Nr. 8, TB S. 201',
    title: 'Was sind Polymerblends?',
    gen: () => ({ p: pos() }),
    text: () => 'Was versteht man unter einem Polymerblend, z. B. PC + ABS?',
    asks: (p) => [wahl('Polymerblend', [
      'eine Mischung aus mehreren Thermoplasten mit kombinierten Eigenschaften',
      'ein Thermoplast, der mit Glasfasern zu einem Verbund verstärkt ist',
      'ein Duroplast, der aus zwei flüssigen Komponenten ausgehärtet wird',
      'ein Elastomer, das durch Zusatz von Russ abriebfester gemacht wird',
    ], ['', 'Mit Fasern verstärkt ist ein Faserverbund (z. B. PA 66-GF30).', 'Das beschreibt ein Harz mit Härter, z. B. EP.', 'Russ ist ein Füllstoff im Reifengummi.'], p.p)],
    tipps: () => ['blend (englisch) = Mischung.', 'Gemischt werden Kunststoffe, keine Fasern.', 'Beispiel: PC + ABS für Armaturenbretter.'],
    loesung: () => ['Polymerblends sind <b>Mischungen aus mehreren Kunststoffen</b> (Thermoplasten). Sie verbinden die Eigenschaften der Einzelstoffe.', 'Beispiele (TB S. 201): PC + ABS (schlagzäh, wärmeformbeständig), PC + PET (Motorradhelme).'],
  }),

  task({
    id: 'ks21', karte: 'sorten', stufe: 2, familie: 'begruenden', src: 'nach TB S. 194',
    title: 'Brennprobe: Welcher Kunststoff?',
    gen: () => ({ i: idx(BRENN.length), p: pos() }),
    text: (p) => `Brennprobe an einem unbekannten Kunststoff: ${BRENN[p.i][1]}. Welcher Kunststoff ist es?`,
    asks: (p) => { const o = andere(BRENN.map((_, j) => j), p.i, 3); return [wahl('Kunststoff', [BRENN[p.i][0], ...o.map((j) => BRENN[j][0])], ['', ...o.map((j) => `${BRENN[j][0]}: ${BRENN[j][1]}.`)], p.p)]; },
    tipps: () => ['Achte auf den Geruch: Salzsäure (Chlor), Kerze, Horn, Phenol, Formaldehyd.', 'PVC enthält Chlor → Salzsäure. PA riecht wie verbranntes Horn (Haare).', 'PTFE brennt nicht.'],
    loesung: (p) => [`<b>${BRENN[p.i][0]}</b> (TB S. 194, Unterscheidungsmerkmale).`, 'Warnung: Brennproben nur mit kleinen Proben, im Freien oder unter dem Abzug. Die Dämpfe sind giftig.'],
  }),

  task({
    id: 'ks22', karte: 'sorten', stufe: 1, familie: 'schaetzen', src: 'nach TB S. 194 (Schwebeprobe)',
    title: 'Kopfrechnen: Schwimmt der Kunststoff im Wasser?',
    gen: () => ({ k: pick(['PE', 'PP', 'PS', 'PVC-U', 'POM', 'PTFE', 'PA', 'PMMA']), p: pos() }),
    draw: () => B.schwebe(1.0, '?'),
    text: (p) => `Ein Stück ${p.k} (ρ = ${fmt(RHO_TB194[p.k], 2)} g/cm³) wird in Wasser (ρ = 1,00 g/cm³) gelegt. Was passiert?`,
    asks: (p) => {
      const schw = RHO_TB194[p.k] < 1;
      const o = schw ? ['Es schwimmt oben', 'Es sinkt zu Boden', 'Es löst sich auf'] : ['Es sinkt zu Boden', 'Es schwimmt oben', 'Es löst sich auf'];
      return [wahl('Ergebnis', o, ['', schw ? 'ρ kleiner als Wasser: Es schwimmt.' : 'ρ grösser als Wasser: Es sinkt.', 'Kunststoffe lösen sich in Wasser nicht auf.'], p.p % 3)];
    },
    tipps: () => ['Vergleiche die Dichte mit 1,00 g/cm³.', 'Kleiner als Wasser: schwimmt. Grösser: sinkt.', 'Nur PE und PP sind leichter als Wasser.'],
    loesung: (p) => [`${fmt(RHO_TB194[p.k], 2)} ${RHO_TB194[p.k] < 1 ? '<' : '>'} 1,00 g/cm³: <b>${RHO_TB194[p.k] < 1 ? 'Es schwimmt oben' : 'Es sinkt zu Boden'}</b>.`, 'So trennt man beim Recycling PE und PP von den schwereren Kunststoffen.'],
    loesungsbild: (p) => B.schwebe(1.0, RHO_TB194[p.k] < 1 ? 'oben' : 'unten'),
  }),

  // ============================================================ Kennwerte
  task({
    id: 'ks23', karte: 'kennwerte', stufe: 1, familie: 'rechnen', src: 'nach FK S. 384, Dichte TB S. 194',
    title: 'Masse einer Kunststoffplatte',
    gen: buch({ k: 'POM', l: 500, b: 300, h: 20 }, () => ({ k: pick(['POM', 'PE', 'PP', 'PA', 'PMMA', 'PVC-U', 'PTFE', 'PC']), l: rng(200, 1000, 50), b: rng(100, 500, 50), h: pick([5, 8, 10, 12, 15, 20, 25, 30]) })),
    draw: (p) => koerper({ form: 'platte', l: p.l, b: p.b, h: p.h, werkstoff: p.k, fill: '#efe7d2' }),
    text: (p) => `Eine Platte aus ${p.k} (ρ = ${fmt(RHO_TB194[p.k], 2)} g/cm³) misst ${p.l} mm × ${p.b} mm × ${p.h} mm. Berechne die Masse in kg.`,
    asks: (p) => [{ k: 'm', unit: 'kg', v: masse(RHO_TB194[p.k], vQuader(p.l, p.b, p.h)) / 1000, d: 3 }],
    fehler: (p) => { const r = masse(RHO_TB194[p.k], vQuader(p.l, p.b, p.h)) / 1000; return [{ ask: 0, v: r * 1000, msg: 'Das sind Gramm. 1 kg = 1000 g.' }, { ask: 0, v: (r * 7.85) / RHO_TB194[p.k], msg: 'Das wäre die Masse in Stahl (7,85 g/cm³).' }]; },
    tipps: () => ['m = ρ · V.', 'Masse in cm: V in cm³, ρ in g/cm³ → m in g.', 'Am Schluss durch 1000 teilen: kg.'],
    loesung: (p) => { const V = vQuader(p.l, p.b, p.h); return [eq('m = ρ · V'), `V = ${fmt(p.l / 10, 1)} cm · ${fmt(p.b / 10, 1)} cm · ${fmt(p.h / 10, 1)} cm = ${fmt(V, 1)} cm³`, `m = ${fmt(RHO_TB194[p.k], 2)} g/cm³ · ${fmt(V, 1)} cm³ = ${fmt(masse(RHO_TB194[p.k], V), 0)} g = <b>${fmt(masse(RHO_TB194[p.k], V) / 1000, 3)} kg</b>`]; },
  }),

  task({
    id: 'ks24', karte: 'kennwerte', stufe: 2, familie: 'umgekehrt', src: 'eigene Aufgabe, Dichte TB S. 194, Stahl 7,85',
    title: 'Zahnrad aus Kunststoff statt Stahl',
    gen: buch({ k: 'PA', m: 1.2 }, () => ({ k: pick(['PA', 'POM', 'PC']), m: rng(0.2, 3, 0.1) })),
    draw: (p) => B.teil('zahnrad', { werkstoff: p.k }),
    text: (p) => `Ein Zahnrad aus Stahl (ρ = 7,85 kg/dm³) wiegt ${fmt(p.m, 1)} kg. Das gleiche Zahnrad wird aus ${p.k} (ρ = ${fmt(RHO_TB194[p.k], 2)} kg/dm³) gespritzt. a) Wie schwer ist es? b) Wie viel Prozent der Stahlmasse ist das?`,
    asks: (p) => [{ k: 'a) m_K', unit: 'kg', v: (p.m * RHO_TB194[p.k]) / 7.85, d: 3 }, { k: 'b) Anteil', unit: '%', v: (RHO_TB194[p.k] / 7.85) * 100, d: 1 }],
    fehler: (p) => [{ ask: 0, v: (p.m * 7.85) / RHO_TB194[p.k], msg: 'Umgekehrt: Kunststoff ist leichter, also mal ρ_K : ρ_St.' }],
    tipps: () => ['Gleiches Volumen: Die Massen verhalten sich wie die Dichten.', 'm_K = m_St · ρ_K : ρ_St.', 'Anteil = ρ_K : ρ_St · 100 %.'],
    loesung: (p) => [eq('m_K = m_St · ρ_K : ρ_St'), `a) m_K = ${fmt(p.m, 1)} kg · ${fmt(RHO_TB194[p.k], 2)} : 7,85 = <b>${fmt((p.m * RHO_TB194[p.k]) / 7.85, 3)} kg</b>`, `b) ${fmt(RHO_TB194[p.k], 2)} : 7,85 · 100 % = <b>${fmt((RHO_TB194[p.k] / 7.85) * 100, 1)} %</b>`, 'Kunststoffe haben nur 0,9 … 1,4 kg/dm³ (FK S. 384). Aber Achtung: Die Festigkeit ist viel kleiner.'],
  }),

  task({
    id: 'ks25', karte: 'kennwerte', stufe: 2, familie: 'bild', src: 'nach TB S. 196',
    title: 'Gebrauchstemperatur aus der Tabelle',
    gen: () => {
      const T = pick([90, 100, 105]);
      const pool = ['PVC-U', 'PS', 'PE-HD', 'PA 6', 'PA 66', 'PP', 'POM', 'PC'].map(sorte);
      const ok = pool.filter((s) => s.t![1] >= T);
      const zu = pool.filter((s) => s.t![1] < T);
      const r = pick(ok);
      const f = mischen(zu).slice(0, 3);
      return { T, r: r.kz, f: f.map((s) => s.kz), p: pos() };
    },
    draw: (p) => B.tabelle('Gebrauchstemperatur (TB S. 196)', ['Kurz', 'Gebrauchstemperatur'], mischen([p.r, ...p.f]).map((k) => [k, tT(sorte(k))]), { breiten: [220, 360] }),
    text: (p) => `Ein Teil wird dauernd ${p.T} °C warm. Welcher Thermoplast aus der Tabelle hält das aus?`,
    asks: (p) => [wahl('Thermoplast', [p.r, ...p.f], ['', ...p.f.map((k) => `${k} nur bis +${sorte(k).t![1]} °C.`)], p.p)],
    tipps: () => ['Lies bei jedem Kunststoff die obere Grenze.', 'Die obere Grenze muss mindestens so hoch sein wie die Betriebstemperatur.', 'Nur einer erreicht die Temperatur.'],
    loesung: (p) => [`<b>${p.r}</b>: bis +${sorte(p.r).t![1]} °C ≥ ${p.T} °C.`, `Die anderen: ${p.f.map((k) => `${k} bis +${sorte(k).t![1]} °C`).join(', ')}.`],
  }),

  task({
    id: 'ks26', karte: 'kennwerte', stufe: 2, familie: 'kette', src: 'nach TB S. 197, 202',
    title: 'Zugversuch: Streckspannung und Kunststoff',
    gen: () => {
      const k = pick(['PC', 'PS', 'ABS', 'PA 6', 'PA 66', 'PP', 'PET']);
      const s = sorte(k);
      return { k, Fy: s.sig![0] * 40 + pick([-20, -10, 0, 10, 20]), p: pos() };
    },
    draw: (p) => B.zugprobe({ ...PROBE['1A'], F: `F_y = ${fmt(p.Fy)} N` }),
    text: (p) => `Eine Zugprobe Typ 1A (b = 10 mm, h = 4 mm) erreicht die Streckspannungskraft F_y = ${fmt(p.Fy)} N. a) Berechne die Streckspannung σ_y. b) Welcher Kunststoff ist es (Streckspannungen TB S. 197: PC 65, PS 50, ABS 37, PA 6 45, PA 66 55, PP 30, PET 90 N/mm²)?`,
    asks: (p) => {
      const o = andere(['PC', 'PS', 'ABS', 'PA 6', 'PA 66', 'PP', 'PET'], p.k, 3);
      return [{ k: 'a) σ_y', unit: 'N/mm²', v: spannung(p.Fy, 40), d: 1 }, wahl('b) Kunststoff', [p.k, ...o], ['', ...o.map((x) => `${x} hat ${sorte(x).sig![0]} N/mm².`)], p.p)];
    },
    fehler: (p) => [{ ask: 0, v: p.Fy / 10, msg: 'S₀ = b · h = 10 mm · 4 mm = 40 mm², nicht nur die Breite.' }],
    tipps: () => ['σ_y = F_y : S₀.', 'S₀ = b · h = 10 mm · 4 mm.', 'Vergleiche σ_y mit den Tabellenwerten und nimm den nächsten.'],
    loesung: (p) => [eq('σ_y = F_y : S₀'), 'S₀ = 10 mm · 4 mm = 40 mm²', `σ_y = ${fmt(p.Fy)} N : 40 mm² = <b>${fmt(spannung(p.Fy, 40), 1)} N/mm²</b>`, `b) Am nächsten: <b>${p.k}</b> mit ${sorte(p.k).sig![0]} N/mm².`],
  }),

  task({
    id: 'ks27', karte: 'kennwerte', stufe: 2, familie: 'rechnen', src: 'nach TB S. 202',
    title: 'Streckdehnung im Zugversuch',
    gen: buch({ L0: 75, dL: 3 }, () => ({ L0: pick([75, 50]), dL: rng(1, 9, 0.5) })),
    draw: (p) => B.zugprobe({ L0: p.L0, b: 10, h: 4, F: `ΔL_Fy = ${fmt(p.dL, 1)} mm` }),
    text: (p) => `Bei einer Zugprobe (Messlänge L₀ = ${p.L0} mm) beträgt die Längenänderung bei der Streckspannungskraft ΔL_Fy = ${fmt(p.dL, 1)} mm. Berechne die Streckdehnung ε_y.`,
    asks: (p) => [{ k: 'ε_y', unit: '%', v: dehnung(p.dL, p.L0), d: 2 }],
    fehler: (p) => [{ ask: 0, v: p.dL / p.L0, msg: 'Noch mit 100 % multiplizieren.' }],
    tipps: () => ['ε_y = ΔL_Fy : L₀ · 100 %.', 'Beide Längen in mm.', 'Ergebnis in %.'],
    loesung: (p) => ['Formel ohne Zahlen: ε_y = ΔL_Fy : L₀ · 100 %', `ε_y = ${fmt(p.dL, 1)} mm : ${p.L0} mm · 100 % = <b>${fmt(dehnung(p.dL, p.L0), 2)} %</b>`],
  }),

  task({
    id: 'ks28', karte: 'kennwerte', stufe: 2, familie: 'rechnen', src: 'nach TB S. 124 (α PS), RB S. 131 (α Stahl), NA S. 365',
    title: 'Wärmedehnung: Kunststoff gegen Stahl',
    gen: buch({ l: 1000, dt: 40 }, () => ({ l: rng(200, 2000, 100), dt: rng(20, 60, 5) })),
    text: (p) => `Eine Leiste aus Polystyrol (α = 0,000 07 1/K) und eine aus Stahl (α = 0,000 0119 1/K) sind je ${p.l} mm lang. Beide werden um Δt = ${p.dt} K wärmer. a) Δl der PS-Leiste? b) Δl der Stahlleiste? c) Wie viel mal grösser ist Δl beim Kunststoff?`,
    asks: (p) => {
      const a = laengenaenderung(ALPHA.PS, p.l, p.dt), b = laengenaenderung(ALPHA.Stahl, p.l, p.dt);
      return [{ k: 'a) Δl_PS', unit: 'mm', v: a, d: 3 }, { k: 'b) Δl_St', unit: 'mm', v: b, d: 3 }, { k: 'c) Faktor', unit: '', v: a / b, d: 1 }];
    },
    fehler: (p) => [{ ask: 0, v: laengenaenderung(ALPHA.PS, p.l / 1000, p.dt), msg: 'Die Länge bleibt in mm, dann ist Δl auch in mm.' }],
    tipps: () => ['Δl = α · l · Δt (TB S. 51).', 'Für beide Werkstoffe gleich rechnen.', 'Faktor = Δl_PS : Δl_St = α_PS : α_St.'],
    loesung: (p) => {
      const a = laengenaenderung(ALPHA.PS, p.l, p.dt), b = laengenaenderung(ALPHA.Stahl, p.l, p.dt);
      return [eq('Δl = α · l · Δt'), `a) Δl_PS = 0,000 07 1/K · ${p.l} mm · ${p.dt} K = <b>${fmt(a, 3)} mm</b>`, `b) Δl_St = 0,000 0119 1/K · ${p.l} mm · ${p.dt} K = <b>${fmt(b, 3)} mm</b>`, `c) ${fmt(a, 3)} : ${fmt(b, 3)} = <b>${fmt(a / b, 1)}</b>`, 'Kunststoffe haben eine grosse Wärmedehnung (NA S. 365). Bei Passungen und langen Teilen Spiel vorsehen.'];
    },
  }),

  task({
    id: 'ks29', karte: 'kennwerte', stufe: 1, familie: 'schaetzen', src: 'nach FK S. 391',
    title: 'Kopfrechnen: Wie steif ist Kunststoff?',
    gen: () => ({ e: pick([700, 1000, 1500, 2100, 3000, 3500]) }),
    text: (p) => `Stahl hat den E-Modul 210'000 N/mm², ein Kunststoff ${fmt(p.e)} N/mm². Wie viel mal weniger steif ist der Kunststoff? (Kopfrechnen)`,
    asks: (p) => [{ k: 'Faktor', unit: '', v: E.Stahl / p.e, d: 0 }],
    fehler: (p) => [{ ask: 0, v: p.e / E.Stahl, msg: 'Umgekehrt geteilt: 210 000 durch den Kunststoffwert.' }],
    tipps: () => ['Teile den grossen durch den kleinen Wert.', 'Kürze Nullen: 210 000 : 3000 = 210 : 3.', 'Bei gleicher Spannung dehnt sich der Kunststoff um diesen Faktor mehr.'],
    loesung: (p) => ['Formel ohne Zahlen: Faktor = E_Stahl : E_Kunststoff', `210'000 : ${fmt(p.e)} = <b>${fmt(E.Stahl / p.e, 0)}</b>`, 'Unverstärkte Kunststoffe (E = 500 … 3500 N/mm²) eignen sich nicht für hoch belastete Bauteile (FK S. 391).'],
  }),

  task({
    id: 'ks30', karte: 'kennwerte', stufe: 2, familie: 'bild', src: 'nach TB S. 202 (Kugeldruckhärte)',
    title: 'Kugeldruckhärte aus der Tabelle',
    gen: buch({ F: 132, h: 0.28 }, () => ({ F: pick(KD_KRAEFTE), h: pick(KD_TIEFEN) })),
    draw: (p) => {
      const j = KD_TIEFEN.indexOf(p.h), c0 = Math.max(0, Math.min(KD_TIEFEN.length - 4, j - 1));
      const cols = KD_TIEFEN.slice(c0, c0 + 4);
      return B.tabelle('Kugeldruckhärte H in N/mm² (TB S. 202)', ['F_m in N', ...cols.map((x) => `h = ${h2(x)}`)], KD_KRAEFTE.map((F) => [String(F), ...cols.map((h) => String(kugeldruck(F, h)))]), { breiten: [120, 115, 115, 115, 115], frage: [KD_KRAEFTE.indexOf(p.F), j - c0 + 1] });
    },
    text: (p) => `Beim Kugeleindruckversuch an einer Kunststoffplatte wirkt die Prüfkraft F_m = ${p.F} N. Die Eindrucktiefe ist h = ${h2(p.h)} mm. Wie gross ist die Kugeldruckhärte H? (Tabelle TB S. 202)`,
    asks: (p) => [{ k: 'H', unit: 'N/mm²', v: kugeldruck(p.F, p.h), d: 0, exakt: true }],
    fehler: (p) => {
      const j = KD_TIEFEN.indexOf(p.h), nb = KD_TAB[p.F][j === 0 ? 1 : j - 1];
      return nb !== kugeldruck(p.F, p.h) ? [{ ask: 0, v: nb, msg: 'Falsche Spalte: Lies genau bei der gemessenen Eindrucktiefe.' }] : [];
    },
    tipps: () => ['Zeile = Prüfkraft F_m, Spalte = Eindrucktiefe h.', 'Im Schnittpunkt steht H in N/mm².', 'Je tiefer der Eindruck, desto weicher der Kunststoff.'],
    loesung: (p) => ['Formel ohne Zahlen: H aus der Tabelle (Zeile F_m, Spalte h)', `Zeile ${p.F} N, Spalte h = ${h2(p.h)} mm: <b>H = ${kugeldruck(p.F, p.h)} N/mm²</b>`, `Angabe: Kugeldruckhärte ISO 2039-1 H ${p.F}: H = ${kugeldruck(p.F, p.h)} N/mm². Buchbeispiel TB: H 132 heisst F_m = 132 N, H = 30 N/mm² (in der Tabelle bei h = 0,28 mm).`],
  }),

  task({
    id: 'ks31', karte: 'kennwerte', stufe: 1, familie: 'begruenden', src: 'nach TB S. 202 (Shore)',
    title: 'Shore A oder Shore D?',
    gen: () => ({ f: pick([0, 1]), w: 0, p: pos() }),
    text: (p) => (p.f === 0
      ? 'Eine Gummidichtung wird mit Shore A geprüft und zeigt 96 Shore A. Was machst du?'
      : 'Ein weicher Kunststoff wird mit Shore D geprüft und zeigt 14 Shore D. Was machst du?'),
    asks: (p) => {
      const R = p.f === 0 ? 'Neu mit dem Verfahren Shore D prüfen' : 'Neu mit dem Verfahren Shore A prüfen';
      const F = p.f === 0 ? 'Neu mit dem Verfahren Shore A prüfen' : 'Neu mit dem Verfahren Shore D prüfen';
      return [wahl('Vorgehen', [R, F, 'Wert so stehen lassen und notieren'], ['', 'Das gleiche Verfahren gibt keinen besseren Wert.', 'Der Wert liegt ausserhalb des sinnvollen Bereichs.'], p.p % 3)];
    },
    tipps: () => ['Shore A: weiche Stoffe, Shore D: härtere Stoffe.', 'TB S. 202: Shore D, wenn Shore A über 90 ist.', 'Shore A, wenn Shore D unter 20 ist.'],
    loesung: (p) => [p.f === 0 ? 'Über 90 Shore A: <b>mit Shore D prüfen</b> (spitzerer Eindringkörper, grössere Kraft).' : 'Unter 20 Shore D: <b>mit Shore A prüfen</b>.', 'Angabe z. B. «85 Shore A»: Härtewert 85, Verfahren Shore A.'],
  }),

  task({
    id: 'ks32', karte: 'kennwerte', stufe: 2, familie: 'begruenden', src: 'nach FK S. 391, Nr. 11',
    title: 'Formbeständigkeit bei Wärme: welche Kennwerte?',
    gen: () => ({ i: idx(2), p: pos() }),
    text: (p) => (p.i === 0
      ? 'Mit welchem Kennwert beurteilt man, ob ein Kunststoff <b>kurzzeitig</b> eine erhöhte Temperatur aushält?'
      : 'Mit welchem Kennwert beurteilt man, ob ein Kunststoff <b>dauernd</b> bei erhöhter Temperatur eingesetzt werden kann?'),
    asks: (p) => {
      const N = ['Vicat-Erweichungstemperatur', 'Dauergebrauchstemperatur'];
      return [wahl('Kennwert', [N[p.i], N[1 - p.i], 'Zersetzungstemperatur', 'Schmelztemperatur'], ['', p.i === 0 ? 'Die Dauergebrauchstemperatur gilt für den langen Einsatz.' : 'Die Vicat-Temperatur gilt nur für den kurzzeitigen Einsatz.', 'Bei der Zersetzungstemperatur ist der Kunststoff schon zerstört.', 'Nur Thermoplaste schmelzen. Formstabil ist er lange vorher nicht mehr.'], p.p)];
    },
    tipps: () => ['FK S. 391: zwei Temperaturen.', 'Eine für kurze Zeit, eine für lange Zeit.', 'Vicat = kurzzeitig, Dauergebrauchstemperatur = langandauernd.'],
    loesung: (p) => [p.i === 0 ? '<b>Vicat-Erweichungstemperatur</b> (kurzzeitig). Beispiel: PVC rund 70 °C, PA bis etwa 200 °C.' : '<b>Dauergebrauchstemperatur</b>. Beispiel: PA dauernd nur rund 130 °C.'],
  }),

  // ============================================================ Verbund
  task({
    id: 'ks33', karte: 'verbund', stufe: 1, familie: 'begruenden', src: 'nach FK S. 392, Nr. 1',
    title: 'Was ist ein Verbundwerkstoff?',
    gen: () => ({ p: pos() }),
    draw: () => B.fasern('ud'),
    text: () => 'Welche Beschreibung eines Verbundwerkstoffs stimmt?',
    asks: (p) => [wahl('Verbundwerkstoff', [
      'mehrere Einzelstoffe, die unverändert und in grösseren Teilchen vorliegen',
      'mehrere Einzelstoffe, die gelöst und äusserst fein verteilt vorliegen',
      'ein einziger Stoff, der durch Wärmebehandlung härter gemacht wurde',
      'ein einziger Stoff, der aus Pulver gepresst und gesintert wurde',
    ], ['', 'Gelöst und fein verteilt: Das ist eine Legierung, kein Verbund.', 'Das ist eine Wärmebehandlung, kein Verbund.', 'Das ist ein Sinterwerkstoff (kann aber Teil eines Verbunds sein).'], p.p)],
    tipps: () => ['Im Verbund kann man die Einzelstoffe noch erkennen.', 'Bei Legierungen sind die Elemente gelöst.', 'Ziel: gute Eigenschaften vereinen, schlechte überdecken.'],
    loesung: () => ['Ein Verbundwerkstoff besteht aus <b>mehreren Einzelstoffen</b>, die <b>unverändert</b> und in grösseren Teilchen vorliegen.', 'Beispiel GFK: Glasfaser (fest, spröde) + Kunststoff (zäh) = fest und zäh.'],
  }),

  task({
    id: 'ks34', karte: 'verbund', stufe: 1, familie: 'begruenden', src: 'nach FK S. 392–396',
    title: 'Welche Verbundart ist das?',
    gen: () => { const a = pick(V_ARTEN); return { a, b: pick(VARTEN[a].bsp), p: pos() }; },
    text: (p) => `Zu welcher Verbundwerkstoffart gehört: <b>${p.b}</b>?`,
    asks: (p) => { const o = andere(V_ARTEN, p.a, 3) as VArt[]; return [wahl('Art', [VARTEN[p.a].name, ...o.map((x) => VARTEN[x].name)], ['', ...o.map((x) => `${VARTEN[x].name}: z. B. ${VARTEN[x].bsp[0]}.`)], p.p)]; },
    tipps: () => ['Wie liegen die Stoffe vor: als Fasern, Körner, Poren, Schichten oder Bauteile?', 'Hartmetall: WC-Körner in Cobalt. Bimetall: zwei Bleche aufeinander.', 'Stossfänger: mehrere Bauteile aus verschiedenen Werkstoffen.'],
    loesung: (p) => [`${p.b}: <b>${VARTEN[p.a].name}</b>.`, 'Arten (FK S. 392): faserverstärkt, teilchenverstärkt, Durchdringungs-, Schicht-, Strukturverbund.'],
  }),

  task({
    id: 'ks35', karte: 'verbund', stufe: 2, familie: 'bild', src: 'nach FK S. 393, TB S. 201',
    title: 'Bild deuten: Wo ist der Verbund fest?',
    gen: () => ({ a: pick(['ud', 'gewebe', 'matte'] as B.Anordnung[]), p: pos() }),
    draw: (p) => B.fasern(p.a, { kraft: true }),
    text: (p) => `Die Fasern im Bild liegen so: ${B.ANORDNUNG[p.a]}. Was gilt für die Festigkeit?`,
    asks: (p) => {
      const R: Record<B.Anordnung, string> = { ud: 'sehr fest längs der Fasern, schwach quer dazu', gewebe: 'fest in zwei Richtungen, schwächer schräg dazu', matte: 'etwa gleich fest in allen Richtungen der Ebene' };
      const o = (['ud', 'gewebe', 'matte'] as B.Anordnung[]).filter((x) => x !== p.a);
      return [wahl('Festigkeit', [R[p.a], ...o.map((x) => R[x]), 'gleich wie reiner Kunststoff ohne Fasern'], ['', ...o.map((x) => `Das gilt für ${B.ANORDNUNG[x].toLowerCase()}.`), 'Die Fasern übertragen ihre hohe Festigkeit auf den Verbund.'], p.p)];
    },
    tipps: () => ['Die Fasern tragen nur in ihrer eigenen Richtung (FK S. 393).', 'Eine Richtung: anisotrop. Alle Richtungen: annähernd isotrop.', 'Bauteile mit Last in einer Richtung bekommen Fasern in dieser Richtung.'],
    loesung: (p) => [{ ud: 'Alle Fasern längs: <b>sehr fest längs, schwach quer</b>. Für Zugstäbe, Blattfedern.', gewebe: 'Fasern 0° und 90°: <b>fest in zwei Richtungen</b>.', matte: 'Wirre Fasern: <b>in allen Richtungen ähnlich fest</b>, aber weniger fest als längs ausgerichtete Fasern.' }[p.a]],
  }),

  task({
    id: 'ks36', karte: 'verbund', stufe: 3, familie: 'kette', src: 'eigene Aufgabe, Dichten TB S. 195, 201; Vergleich FK S. 393',
    title: 'Dichte eines Faserverbunds berechnen',
    gen: buch<{ f: 'GF' | 'CF'; phi: number; rm: number }>({ f: 'GF', phi: 50, rm: 1.2 }, () => ({ f: pick(['GF', 'CF'] as const), phi: rng(30, 65, 5), rm: pick([1.15, 1.2, 1.25]) })),
    draw: (p) => B.fasern('ud'),
    text: (p) => { const rf = p.f === 'GF' ? 2.52 : 1.8; return `Ein Laminat besteht zu ${p.phi} % (Volumen) aus ${FASER[p.f].name}n (ρ_F = ${fmt(rf, 2)} kg/dm³) und zum Rest aus Epoxidharz (ρ_M = ${fmt(p.rm, 2)} kg/dm³). Betrachte 1 dm³ Laminat. a) Masse der Fasern? b) Masse des Harzes? c) Dichte des Laminats?`; },
    asks: (p) => {
      const rf = p.f === 'GF' ? 2.52 : 1.8, phi = p.phi / 100;
      return [{ k: 'a) m_F', unit: 'kg', v: phi * rf, d: 3 }, { k: 'b) m_M', unit: 'kg', v: (1 - phi) * p.rm, d: 3 }, { k: 'c) ρ', unit: 'kg/dm³', v: rhoVerbund(phi, rf, p.rm), d: 2 }];
    },
    fehler: (p) => [{ ask: 2, v: ((p.f === 'GF' ? 2.52 : 1.8) + p.rm) / 2, msg: 'Nicht einfach den Mittelwert nehmen: Die Anteile sind verschieden gross.' }].filter((fe) => Math.abs(fe.v / rhoVerbund(p.phi / 100, p.f === 'GF' ? 2.52 : 1.8, p.rm) - 1) > 0.03),
    tipps: () => ['In 1 dm³ Laminat stecken φ · 1 dm³ Fasern und der Rest Harz.', 'm = ρ · V für jeden Teil.', 'ρ = (m_F + m_M) : 1 dm³.'],
    loesung: (p) => {
      const rf = p.f === 'GF' ? 2.52 : 1.8, phi = p.phi / 100;
      return [eq('m = ρ · V'), `a) m_F = ${fmt(rf, 2)} kg/dm³ · ${fmt(phi, 2)} dm³ = <b>${fmt(phi * rf, 3)} kg</b>`, `b) m_M = ${fmt(p.rm, 2)} kg/dm³ · ${fmt(1 - phi, 2)} dm³ = <b>${fmt((1 - phi) * p.rm, 3)} kg</b>`,
        `c) ρ = (${fmt(phi * rf, 3)} + ${fmt((1 - phi) * p.rm, 3)}) kg : 1 dm³ = <b>${fmt(rhoVerbund(phi, rf, p.rm), 2)} kg/dm³</b>`, `Kontrolle FK S. 393: ${p.f === 'GF' ? 'GFK rund 2,0' : 'CFK rund 1,5'} kg/dm³.`];
    },
  }),

  task({
    id: 'ks37', karte: 'verbund', stufe: 2, familie: 'rechnen', src: 'nach FK S. 393, Tabellen 1 und 2',
    title: 'Leichtbau: Stahlteil durch CFK ersetzen',
    gen: buch<{ w: 'CFK' | 'GFK'; m: number }>({ w: 'CFK', m: 12 }, () => ({ w: pick(['CFK', 'GFK'] as const), m: rng(2, 40, 0.5) })),
    draw: (p) => B.vergleich('rho', { frage: p.w }),
    text: (p) => `Ein Teil aus Vergütungsstahl (ρ = 7,8 kg/dm³) wiegt ${fmt(p.m, 1)} kg. Es wird gleich gross aus ${p.w} (ρ = ${fmt(VERBUND[p.w].rho, 1)} kg/dm³) gebaut. a) Masse aus ${p.w}? b) Ersparnis in %?`,
    asks: (p) => { const r = VERBUND[p.w].rho; return [{ k: `a) m_${p.w}`, unit: 'kg', v: (p.m * r) / 7.8, d: 2 }, { k: 'b) Ersparnis', unit: '%', v: (1 - r / 7.8) * 100, d: 1 }]; },
    fehler: (p) => [{ ask: 1, v: (VERBUND[p.w].rho / 7.8) * 100, msg: 'Das ist der Anteil, der bleibt. Ersparnis = 100 % minus diesen Anteil.' }],
    tipps: () => ['Gleiches Volumen: Massen wie die Dichten.', 'm_neu = m_St · ρ_neu : ρ_St.', 'Ersparnis = (1 − ρ_neu : ρ_St) · 100 %.'],
    loesung: (p) => { const r = VERBUND[p.w].rho; return [eq('m_neu = m_St · ρ_neu : ρ_St'), `a) ${fmt(p.m, 1)} kg · ${fmt(r, 1)} : 7,8 = <b>${fmt((p.m * r) / 7.8, 2)} kg</b>`, `b) (1 − ${fmt(r, 1)} : 7,8) · 100 % = <b>${fmt((1 - r / 7.8) * 100, 1)} %</b>`, 'FK S. 393: GFK und CFK haben nur 20 bis 25 % der Dichte von Stahl.']; },
  }),

  task({
    id: 'ks38', karte: 'verbund', stufe: 3, familie: 'kette', knobel: true, src: 'eigene Aufgabe, Werte FK S. 393',
    title: 'Zugstange: Stahl, Aluminium oder CFK?',
    gen: buch<{ F: number; l: number; w: 'CFK' | 'Al' | 'GFK' }>({ F: 60, l: 1000, w: 'CFK' }, () => ({ F: rng(20, 150, 10), l: rng(500, 2000, 100), w: pick(['CFK', 'Al', 'GFK'] as const) })),
    draw: (p) => B.vergleich('rm', { reihe: ['Stahl', p.w] }),
    text: (p) => `Eine Zugstange (Länge ${p.l} mm) muss F = ${p.F} kN tragen, mit Sicherheit 2 (zulässig ist R_m : 2). Vergleiche Vergütungsstahl (R_m = 1500 N/mm², ρ = 7,8 kg/dm³) mit ${VERBUND[p.w].name} (R_m = ${VERBUND[p.w].rm} N/mm², ρ = ${fmt(VERBUND[p.w].rho, 1)} kg/dm³). a) Nötiger Querschnitt aus Stahl? b) aus ${VERBUND[p.w].name}? c) Masse der Stahlstange? d) Masse der ${VERBUND[p.w].name}-Stange?`,
    asks: (p) => {
      const As = (p.F * 1000) / (1500 / 2), Aw = (p.F * 1000) / (VERBUND[p.w].rm / 2);
      return [{ k: 'a) A_St', unit: 'mm²', v: As, d: 1 }, { k: 'b) A', unit: 'mm²', v: Aw, d: 1 }, { k: 'c) m_St', unit: 'kg', v: (As * p.l * 7.8) / 1e6, d: 3 }, { k: 'd) m', unit: 'kg', v: (Aw * p.l * VERBUND[p.w].rho) / 1e6, d: 3 }];
    },
    fehler: (p) => [{ ask: 0, v: (p.F * 1000) / 1500, msg: 'Sicherheit vergessen: σ_zul = R_m : 2.' }],
    tipps: () => ['σ_zul = R_m : 2, dann A = F : σ_zul.', 'Volumen V = A · l, in mm³. 1 dm³ = 1 000 000 mm³.', 'm = ρ · V.'],
    loesung: (p) => {
      const As = (p.F * 1000) / 750, Aw = (p.F * 1000) / (VERBUND[p.w].rm / 2);
      return [eq('A = F : σ_zul'), `a) A_St = ${fmt(p.F * 1000)} N : 750 N/mm² = <b>${fmt(As, 1)} mm²</b>`, `b) A = ${fmt(p.F * 1000)} N : ${fmt(VERBUND[p.w].rm / 2)} N/mm² = <b>${fmt(Aw, 1)} mm²</b>`, eq('m = ρ · A · l'),
        `c) m_St = 7,8 kg/dm³ · ${fmt(As * p.l / 1e6, 4)} dm³ = <b>${fmt((As * p.l * 7.8) / 1e6, 3)} kg</b>`, `d) m = ${fmt(VERBUND[p.w].rho, 1)} kg/dm³ · ${fmt(Aw * p.l / 1e6, 4)} dm³ = <b>${fmt((Aw * p.l * VERBUND[p.w].rho) / 1e6, 3)} kg</b>`,
        p.w === 'Al' ? 'Aluminium braucht dreimal mehr Querschnitt und wird darum etwa gleich schwer wie Stahl.' : `${VERBUND[p.w].name} ist bei gleicher Tragkraft viel leichter: Leichtbau.`];
    },
  }),

  task({
    id: 'ks39', karte: 'verbund', stufe: 2, familie: 'begruenden', src: 'nach FK S. 394',
    title: 'Herstellverfahren für Faserverbund wählen',
    gen: () => ({ i: idx(VERFAHREN.length), p: pos() }),
    text: (p) => `Welches Herstellverfahren passt für: <b>${VERFAHREN[p.i][0]}</b>?`,
    asks: (p) => { const r = VERFAHREN[p.i][1]; const o = andere(VERFAHREN_NAMEN, r, 3); return [wahl('Verfahren', [r, ...o], ['', ...o.map((x) => `${x} passt für ${VERFAHREN.find((v) => v[1] === x)?.[0] ?? 'mittelgrosse Teile und Vorlaminate'}.`)], p.p)]; },
    tipps: () => ['Grösse, Form und Stückzahl entscheiden (FK S. 394).', 'Rund (Rohr, Tank): Wickeln. Sehr gross: Laminieren.', 'Klein, viele Stück, Kurzfasern: Spritzgiessen.'],
    loesung: (p) => [`<b>${VERFAHREN[p.i][1]}</b>.`, 'Spritzgiessen: Kurzfasern, kleine Teile. Warm-Formpressen: mittelgross, grosse Serie. Laminieren: sehr gross. Nasswickeln: rotationssymmetrisch.'],
  }),

  task({
    id: 'ks40', karte: 'verbund', stufe: 1, familie: 'begruenden', src: 'nach FK S. 392–393, Nr. 2 und 3',
    title: 'GFK und CFK',
    gen: () => ({ i: idx(4), p: pos() }),
    text: (p) => ['Was bedeutet der Kurzname CFK?', 'Was bedeutet der Kurzname GFK?', 'Wie heisst im Verbund der Stoff, der den Körper zusammenhält?', 'Wie heisst im Verbund der Stoff, der die Festigkeit erhöht?'][p.i],
    asks: (p) => {
      const sets = [
        ['Kohlenstofffaser-verstärkter Kunststoff', 'Glasfaser-verstärkter Kunststoff', 'Keramikfaser-verstärkter Kunststoff', 'Kohlenstoff-gefüllter Kautschuk'],
        ['Glasfaser-verstärkter Kunststoff', 'Kohlenstofffaser-verstärkter Kunststoff', 'Graphit-gefüllter Kunststoff', 'Glaskugel-gefüllter Kautschuk'],
        ['Matrix (Bindung)', 'Verstärkungsmaterial', 'Füllstoffteilchen', 'Weichmacherzusatz'],
        ['Verstärkungsmaterial', 'Matrix (Bindung)', 'Weichmacherzusatz', 'Härter (Vernetzer)'],
      ];
      const why = [
        ['', 'Das wäre GFK.', 'Keramikfasern stecken nicht im Kurznamen.', 'Gefüllter Kautschuk ist ein Elastomer, kein CFK.'],
        ['', 'Das wäre CFK.', 'Graphit ist kein Glas.', 'Gefüllter Kautschuk ist ein Elastomer, kein GFK.'],
        ['', 'Das Verstärkungsmaterial erhöht die Festigkeit.', 'Füllstoffe sind feine Teilchen in Pressmassen.', 'Weichmacher machen PVC weich.'],
        ['', 'Die Matrix hält den Körper zusammen.', 'Weichmacher machen PVC weich.', 'Der Härter vernetzt das Harz.'],
      ][p.i];
      return [wahl('Antwort', sets[p.i], why, p.p)];
    },
    tipps: () => ['G = Glas, C = Carbon (Kohlenstoff), F = Faser, K = Kunststoff.', 'Die Fasern verstärken.', 'Das Harz (Matrix) hält alles zusammen.'],
    loesung: (p) => [['CFK = <b>Kohlenstofffaser-verstärkter Kunststoff</b> (auch «Carbon»).', 'GFK = <b>Glasfaser-verstärkter Kunststoff</b>.', 'Zusammenhalt: <b>Matrix</b> oder Bindung (z. B. UP- oder EP-Harz).', 'Festigkeit: <b>Verstärkungsmaterial</b> (z. B. Glas- oder Kohlenstofffasern).'][p.i], 'GFK bis 1000 N/mm², ρ rund 2,0. CFK bis 1500 N/mm², ρ rund 1,5, viel steifer (FK S. 393).'],
  }),

  task({
    id: 'ks41', karte: 'verbund', stufe: 2, familie: 'bild', src: 'nach FK S. 396, α TB S. 124',
    title: 'Bimetall: Wohin biegt es sich?',
    gen: () => ({ oben: pick([true, false]), p: pos() }),
    draw: (p) => B.bimetall(p.oben ? 'Messing (α gross)' : 'Stahl (α klein)', p.oben ? 'Stahl (α klein)' : 'Messing (α gross)', { frage: true }),
    text: (p) => `Ein Bimetallstreifen ist links eingespannt. Oben liegt ${p.oben ? 'Messing' : 'Stahl'}, unten ${p.oben ? 'Stahl' : 'Messing'}. Messing dehnt sich bei Wärme stärker aus als Stahl. Wohin biegt sich der Streifen beim Erwärmen?`,
    asks: (p) => {
      const R = p.oben ? 'nach unten, zum Stahl hin' : 'nach oben, zum Stahl hin';
      const F = p.oben ? 'nach oben, zum Messing hin' : 'nach unten, zum Messing hin';
      return [wahl('Richtung', [R, F, 'gar nicht, er wird nur länger'], ['', 'Das Messing wird länger und liegt aussen im Bogen.', 'Die Bleche sind verschweisst: Die verschiedene Dehnung biegt den Streifen.'], p.p % 3)];
    },
    tipps: () => ['Der Stoff, der sich mehr dehnt, liegt aussen im Bogen.', 'FK S. 396: Biegt sich zur Seite mit der kleineren Wärmeausdehnung.', 'Stahl dehnt sich weniger: Er liegt innen.'],
    loesung: (p) => [`Der Streifen biegt sich <b>${p.oben ? 'nach unten' : 'nach oben'}</b>, zur Seite des Stahls (kleinere Wärmeausdehnung).`, 'Verwendung: Thermometer (Bimetall-Spirale), Thermoschalter.'],
    loesungsbild: (p) => B.bimetall(p.oben ? 'Messing (α gross)' : 'Stahl (α klein)', p.oben ? 'Stahl (α klein)' : 'Messing (α gross)', { nachOben: !p.oben }),
  }),

  task({
    id: 'ks42', karte: 'verbund', stufe: 2, familie: 'bild', src: 'nach FK S. 396',
    title: 'Stossfänger: Welcher Teil macht was?',
    gen: () => ({ i: idx(3), p: pos() }),
    draw: (p) => B.stossfaenger({ frage: p.i }),
    text: (p) => `Ein Pkw-Stossfänger ist ein Strukturverbund. Welcher Teil ${['bleibt bei kleinen Stössen formstabil und elastisch, ohne Beulen', 'nimmt bei mittleren Stössen die Energie durch bleibende Verformung auf', 'leitet bei schweren Stössen die Kräfte an den Stossabsorber weiter'][p.i]}?`,
    asks: (p) => { const N = ['Aussenschale aus PP mit Fasern', 'Schaumstoffkern aus PUR', 'Kern aus Stahlblech']; const o = [0, 1, 2].filter((x) => x !== p.i); return [wahl('Teil', [N[p.i], ...o.map((x) => N[x])], ['', ...o.map((x) => ['Die Schale verhindert Beulen bei kleinen Stössen.', 'Der Schaum schluckt Energie bei mittleren Stössen.', 'Der Stahlkern leitet grosse Kräfte weiter.'][x])], p.p % 3)]; },
    tipps: () => ['Jeder Werkstoff hat eine eigene Aufgabe.', 'Elastisch: Kunststoffschale. Weich und zerdrückbar: Schaum.', 'Fest und steif: Stahl.'],
    loesung: (p) => [`<b>${['Aussenschale (faserverstärktes Polypropylen)', 'Schaumstoffkern (Polyurethan)', 'Stahlblechkern'][p.i]}</b>.`],
    loesungsbild: () => B.stossfaenger(),
  }),

  task({
    id: 'ks43', karte: 'verbund', stufe: 3, familie: 'bild', src: 'nach FK S. 393, eigenes Laminat',
    title: 'Schichtaufbau: Welcher Winkel fehlt?',
    gen: () => ({ f: pick([1, 2]), p: pos() }),
    draw: (p) => B.schichten([0, 45, -45, 90, 90, -45, 45, 0], { frage: p.f }),
    text: () => 'Ein Laminat ist symmetrisch aufgebaut: Die untere Hälfte ist das Spiegelbild der oberen, damit es sich beim Aushärten nicht verzieht. Welcher Faserwinkel gehört in die Lage mit dem «?»',
    asks: (p) => { const r = [0, 45, -45, 90][p.f]; const o = [0, 45, -45, 90].filter((x) => x !== r); return [wahl('Winkel', [`${r}°`, ...o.map((x) => `${x}°`)], ['', ...o.map(() => 'Vergleiche mit der gespiegelten Lage unten.')], p.p)]; },
    tipps: () => ['Spiegel in der Mitte, zwischen Lage 4 und 5.', 'Lage 2 gehört zu Lage 7, Lage 3 zu Lage 6.', 'Lies den Winkel der Partnerlage ab.'],
    loesung: (p) => [`Partnerlage ${9 - (p.f + 1)} hat ${[0, 45, -45, 90][p.f]}°: <b>${[0, 45, -45, 90][p.f]}°</b>.`, 'Lagen in mehreren Richtungen machen das Bauteil in allen Richtungen fest (FK S. 393: allseitig belastet → Fasern in allen Richtungen).'],
    loesungsbild: () => B.schichten([0, 45, -45, 90, 90, -45, 45, 0]),
  }),

  // ============================================================ Keramik
  task({
    id: 'ks44', karte: 'keramik', stufe: 1, familie: 'begruenden', src: 'nach FK S. 369, Nr. 1',
    title: 'Eigenschaften keramischer Werkstoffe',
    gen: () => ({ p: pos() }),
    draw: () => B.teil('platte', { werkstoff: 'Al₂O₃-Keramik' }),
    text: () => 'Welche Eigenschaft hat Keramik <b>nicht</b>?',
    asks: (p) => [wahl('nicht', [
      'gut verformbar und unempfindlich gegen Schlag',
      'sehr hart und druckfest, verschleissfest',
      'temperaturbeständig bis etwa 1500 °C',
      'kleine Dichte von etwa 2 bis 4 kg/dm³',
    ], ['', 'Das stimmt für Keramik.', 'Das stimmt für Keramik.', 'Das stimmt für Keramik.'], p.p)],
    tipps: () => ['Denke an eine Kaffeetasse aus Porzellan.', 'Keramik ist hart, aber spröde.', 'Sie baut keine Spannungsspitzen ab und verträgt keine grossen Zugkräfte.'],
    loesung: () => ['Keramik ist <b>nicht verformbar und schlagempfindlich</b>.', 'Günstig: hart, druckfest, verschleissfest, bis 1500 °C, korrosionsbeständig, leicht (2 … 4 kg/dm³), meist elektrisch isolierend.'],
  }),

  task({
    id: 'ks45', karte: 'keramik', stufe: 1, familie: 'bild', src: 'nach FK S. 369',
    title: 'Herstellung von Keramik: Welcher Schritt fehlt?',
    gen: () => ({ f: idx(4), p: pos() }),
    draw: (p) => B.ablauf('Herstellung keramischer Bauteile', KERAMIK_SCHRITTE, ['Pulver + Wasser', 'Pressen, Spritzgiessen', '1400 … 2500 °C', 'Schleifen'], { frage: p.f }),
    text: () => 'Welcher Schritt fehlt im Ablauf?',
    asks: (p) => { const o = andere(KERAMIK_SCHRITTE.filter((_, j) => j !== p.f), '', 2); return [wahl('Schritt', [KERAMIK_SCHRITTE[p.f], ...o, 'Härten und Anlassen'], ['', ...o.map(() => 'Dieser Schritt steht schon im Ablauf.'), 'Härten und Anlassen ist eine Wärmebehandlung von Stahl.'], p.p)]; },
    tipps: () => ['Vom Pulver zum fertigen Teil.', 'Zuerst mischen, dann formen.', 'Dann brennen (die Körner sintern zusammen), zum Schluss schleifen.'],
    loesung: (p) => [`Schritt ${p.f + 1}: <b>${KERAMIK_SCHRITTE[p.f]}</b>.`, `Brennen bei ${fmt(KERAMIK_WERTE.brennVon)} … ${fmt(KERAMIK_WERTE.brennBis)} °C: Die Pulverteilchen sintern zum Bauteil.`],
    loesungsbild: () => B.ablauf('Herstellung keramischer Bauteile', KERAMIK_SCHRITTE, ['Pulver + Wasser', 'Pressen, Spritzgiessen', '1400 … 2500 °C', 'Schleifen']),
  }),

  task({
    id: 'ks46', karte: 'keramik', stufe: 2, familie: 'begruenden', src: 'nach FK S. 370, Nr. 2',
    title: 'Keramiksorte und Verwendung',
    gen: () => ({ i: idx(KERAMIK.length), p: pos() }),
    text: (p) => `Wofür verwendet man ${KERAMIK[p.i].stoff} (${KERAMIK[p.i].name}) typisch?`,
    asks: (p) => { const o = andere(KERAMIK.map((_, j) => j), p.i, 3); return [wahl('Verwendung', [KERAMIK[p.i].verw, ...o.map((j) => KERAMIK[j].verw)], ['', ...o.map((j) => `Das ist ${KERAMIK[j].stoff}.`)], p.p)]; },
    tipps: () => ['Porzellan isoliert elektrisch sehr gut.', 'Al₂O₃ ist sehr hart: Schneidplatten. Si₃N₄ ist zäher: Wälzlagerkugeln.', 'SiC: beständig gegen Säuren und Metallschmelzen.'],
    loesung: (p) => [`${KERAMIK[p.i].stoff}: <b>${KERAMIK[p.i].verw}</b>.`],
  }),

  task({
    id: 'ks47', karte: 'keramik', stufe: 2, familie: 'waswaere', src: 'nach FK S. 370, Nr. 3',
    title: 'Warum eine Keramikschicht auf Stahl?',
    gen: () => ({ p: pos() }),
    text: () => 'Eine Walze aus Stahl bekommt eine Schicht aus Aluminiumoxid und Titandioxid (Plasmaspritzen). Warum nicht gleich die ganze Walze aus Keramik?',
    asks: (p) => [wahl('Grund', [
      'Der Stahl bleibt fest und zäh, die Schicht macht die Oberfläche hart',
      'Die Schicht macht den Stahl zäh, der Kern bleibt hart und spröde',
      'Die Schicht leitet den Strom, der Stahl isoliert die Walze elektrisch',
      'Die Schicht macht die Walze leichter, der Stahl macht sie billiger',
    ], ['', 'Umgekehrt: Keramik ist spröde, Stahl ist zäh.', 'Keramik isoliert elektrisch, Stahl leitet.', 'Die dünne Schicht ändert die Masse kaum.'], p.p)],
    tipps: () => ['Was kann Keramik gut, was schlecht?', 'Keramik: hart, verschleissfest, aber schlagempfindlich.', 'Stahl: zäh und fest. Beides vereinen.'],
    loesung: () => ['Der <b>Stahlkern ist fest und zäh</b>, die <b>Keramikschicht hart, verschleissfest, chemikalienbeständig und isolierend</b>.', 'Eine Walze ganz aus Keramik könnte bei Schlag oder Biegung brechen.'],
  }),

  task({
    id: 'ks48', karte: 'keramik', stufe: 3, familie: 'rechnen', src: 'α nach TB S. 124 (Porzellan, Stahl RB S. 131)',
    title: 'Keramik und Stahl verbunden: Dehnung vergleichen',
    gen: buch({ l: 200, dt: 300 }, () => ({ l: rng(50, 400, 10), dt: rng(100, 500, 50) })),
    text: (p) => `Ein Isolierteil aus Porzellan (α = 0,000 004 1/K) ist mit einem Stahlbolzen (α = 0,000 0119 1/K) verbunden, beide ${p.l} mm lang. Sie werden um ${p.dt} K erwärmt. Wie viel mm dehnt sich der Stahl mehr als das Porzellan?`,
    asks: (p) => [{ k: 'Δl_St − Δl_Po', unit: 'mm', v: laengenaenderung(ALPHA.Stahl - ALPHA.Porzellan, p.l, p.dt), d: 3 }],
    fehler: (p) => [{ ask: 0, v: laengenaenderung(ALPHA.Stahl, p.l, p.dt), msg: 'Das ist nur die Dehnung des Stahls. Ziehe die des Porzellans ab.' }],
    tipps: () => ['Δl = α · l · Δt für beide.', 'Dann die Differenz bilden.', 'Kurz: (α_St − α_Po) · l · Δt.'],
    loesung: (p) => [eq('Δl = α · l · Δt'), `Δl_St = 0,000 0119 · ${p.l} · ${p.dt} = ${fmt(laengenaenderung(ALPHA.Stahl, p.l, p.dt), 3)} mm`, `Δl_Po = 0,000 004 · ${p.l} · ${p.dt} = ${fmt(laengenaenderung(ALPHA.Porzellan, p.l, p.dt), 3)} mm`, `Differenz: <b>${fmt(laengenaenderung(ALPHA.Stahl - ALPHA.Porzellan, p.l, p.dt), 3)} mm</b>`, 'Keramik kann den Unterschied nicht durch Verformen ausgleichen: Spiel vorsehen, sonst springt sie.'],
  }),

  // ============================================================ Werkstoff wählen
  task({
    id: 'ks49', karte: 'wahl', stufe: 3, familie: 'fehler',
    title: 'Fehler finden: falscher Werkstoff auf dem Schild',
    gen: () => ({ i: idx(FALSCH.length), p: pos() }),
    draw: (p) => B.teil(FALSCH[p.i].t, { werkstoff: FALSCH[p.i].w }),
    text: (p) => `Für «${B.TEIL[FALSCH[p.i].t]}» steht auf der Zeichnung ${FALSCH[p.i].w}. Die Lehrperson sagt: «Falscher Werkstoff.» Warum?`,
    asks: (p) => { const F = FALSCH[p.i]; return [wahl('Grund', [F.r, ...F.f], ['', ...F.f.map(() => 'Das stimmt nicht für diesen Werkstoff (TB S. 195–199).')], p.p)]; },
    tipps: () => ['Was muss das Teil aushalten: Öl, Wärme, Schlag?', 'Lies die Tabelle im TB: Gebrauchstemperatur, Beständigkeit.', 'Vergleiche mit den Notizen neben dem Bauteil.'],
    loesung: (p) => [`${FALSCH[p.i].w}: ${FALSCH[p.i].r}.`, `Besser: <b>${FALSCH_BESSER[FALSCH[p.i].t]}</b>.`],
    loesungsbild: (p) => B.teil(FALSCH[p.i].t, { werkstoff: FALSCH_BESSER[FALSCH[p.i].t] }),
  }),

  task({
    id: 'ks50', karte: 'wahl', stufe: 2, familie: 'bild', src: 'nach FK S. 369–370, 393',
    title: 'Verbund oder Keramik fürs Bauteil?',
    gen: () => ({ t: pick(['haube', 'rotor', 'platte'] as B.Teil[]), p: pos() }),
    draw: (p) => B.teil(p.t),
    text: (p) => `Welcher Werkstoff passt für «${B.TEIL[p.t]}»?`,
    asks: (p) => { const LANG: Record<string, string> = { GFK: 'GFK (Glasfaser)', CFK: 'CFK (Kohlenstofffaser)', 'Al₂O₃-Keramik': 'Keramik (Al₂O₃)', 'PE-HD': 'PE-HD (Polyethylen)' }; const r = WAHL[p.t][0]; const o = ['GFK', 'CFK', 'Al₂O₃-Keramik', 'PE-HD'].filter((x) => x !== r); return [wahl('Werkstoff', [LANG[r], ...o.map((x) => LANG[x])], ['', ...o.map((x) => ({ GFK: 'GFK: normal belastet, günstig, aber weniger steif.', CFK: 'CFK: sehr steif, aber teuer.', 'Al₂O₃-Keramik': 'Keramik ist spröde und für grosse, biegebelastete Teile ungeeignet.', 'PE-HD': 'PE-HD ist zu weich und zu wenig fest.' } as Record<string, string>)[x])], p.p)]; },
    tipps: () => ['Normal belastete, grosse Teile: GFK (günstig).', 'Hoch belastet und sehr steif: CFK.', 'Sehr hart und heiss: Keramik.'],
    loesung: (p) => [`<b>${WAHL[p.t][0]}</b>: ${WAHL[p.t][1]}.`],
    loesungsbild: (p) => B.teil(p.t, { werkstoff: WAHL[p.t][0] }),
  }),

  task({
    id: 'ks51', karte: 'wahl', stufe: 3, familie: 'umgekehrt', src: 'nach TB S. 196–197',
    title: 'Umgekehrt: Welche Anforderung erfüllt der Kunststoff?',
    gen: () => ({ k: pick(['PTFE', 'POM', 'PC', 'PE-HD', 'PVC-U']), p: pos() }),
    draw: (p) => B.tabelle(`${p.k} (TB S. 196–197)`, ['Grösse', 'Wert'], [['Dichte g/cm³', rhoT(sorte(p.k))], ['Gebrauchstemp.', tT(sorte(p.k))], [sorte(p.k).sigArt === 'Zugfestigkeit' ? 'Zugfestigk. N/mm²' : 'Streckspg. N/mm²', sigT(sorte(p.k))]], { breiten: [300, 280] }),
    text: (p) => `Welche Anforderung erfüllt ${p.k} laut Tabelle?`,
    asks: (p) => {
      const A: Record<string, [string, string[]]> = {
        PTFE: ['dauernd bei 200 °C einsetzbar', ['Streckspannung über 60 N/mm²', 'leichter als Wasser', 'tiefer als −250 °C einsetzbar']],
        POM: ['Streckspannung mindestens 65 N/mm²', ['dauernd bei 200 °C einsetzbar', 'leichter als Wasser', 'tiefer als −100 °C einsetzbar']],
        PC: ['tiefer als −80 °C einsetzbar', ['dauernd bei 200 °C einsetzbar', 'leichter als Wasser', 'Streckspannung über 80 N/mm²']],
        'PE-HD': ['leichter als Wasser', ['dauernd bei 100 °C einsetzbar', 'Streckspannung über 50 N/mm²', 'schwerer als PVC-U']],
        'PVC-U': ['schwerer als Wasser', ['dauernd bei 100 °C einsetzbar', 'tiefer als −40 °C einsetzbar', 'Streckspannung über 80 N/mm²']],
      };
      const [r, f] = A[p.k];
      return [wahl('Anforderung', [r, ...f], ['', ...f.map(() => 'Das zeigt die Tabelle nicht.')], p.p)];
    },
    tipps: () => ['Prüfe jede Antwort mit der Tabelle.', 'Wasser hat 1,00 g/cm³.', 'Temperaturbereich: untere und obere Grenze.'],
    loesung: (p) => [`${p.k}: Dichte ${rhoT(sorte(p.k))} g/cm³, ${tT(sorte(p.k))}, ${sigT(sorte(p.k))} N/mm².`, 'Hinweis PTFE: Die Fachkunde nennt −150 … +280 °C, das Tabellenbuch −200 … +260 °C.'],
  }),
];

/** Für Tests. */
export const _intern = { WAHL, WAHL_FALSCH, FALSCH, FALSCH_BESSER, EIG, KURZNAME, KZ_POOL, AUSSAGEN };
