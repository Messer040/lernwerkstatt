// Aufgaben zum Kapitel Korrosion und Schadensanalyse
// (nach Buch S. 508–515, Wiederholungsfragen 1–5, und eigene Aufgaben).
import { task, type Task } from '../../../core/types';
import { eq, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { buch, pos, wahl } from '../daten';
import * as B from './bilder';
import { anode, ARTEN, ART_LISTE, BESTAENDIG, katode, MEDIEN, metall, paar, spannung, STUFE_NAME, type Art, type Stufe } from './daten';
import { mischen } from '../../../core/zahl';

const SRC = 'nach Buch Wiederholung';
const V = (x: number) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${fmt(Math.abs(x), 2)} V`;
const name = (sym: string) => `${metall(sym).name} (${sym})`;
/** n verschiedene Elemente aus a ohne x */
const andere = <T>(a: readonly T[], x: T, n: number) => mischen([...a].filter((y) => y !== x)).slice(0, n);

/** Kandidaten für «unbekanntes Metall»: ohne Cr (zu nah bei Zn) und Pb (zu nah bei Sn) */
const K8 = ['Mg', 'Al', 'Zn', 'Fe', 'Ni', 'Sn'];

export const AUFGABEN: Task[] = [
  // ============================================================ Ursachen
  task({
    id: 'k1', karte: 'ursachen', stufe: 1, familie: 'begruenden', src: `${SRC} 1`,
    title: 'Was geschieht bei der Sauerstoffkorrosion?',
    gen: () => ({ p: pos() }),
    draw: () => B.tropfen(),
    text: () => 'Auf einem blanken Stahlteil liegt ein Wassertropfen. Was geschieht?',
    asks: (p) => [wahl('Vorgang', [
      'In der Mitte geht Eisen in Lösung. Am Rand bildet sich mit Luftsauerstoff Rost.',
      'Am Rand geht Eisen in Lösung. In der Mitte bildet sich mit Luftsauerstoff Rost.',
      'Das Wasser löst den Stahl überall gleichmässig auf. Sauerstoff spielt keine Rolle.',
      'Der Sauerstoff im Tropfen verbrennt das Eisen. Dabei wird Wärme frei.',
    ], [
      '',
      'Vertauscht. Am Rand kommt viel Sauerstoff hin: Dort ist die Katode. Die Mitte ist die Anode.',
      'Ohne Sauerstoff aus der Luft gäbe es keinen Rost. Der Angriff ist auch nicht gleichmässig.',
      'Das ist Verzundern bei hoher Temperatur. Hier läuft ein elektrochemischer Vorgang mit Wasser.',
    ], p.p)],
    tipps: () => ['Wo kommt am meisten Sauerstoff an den Stahl?', 'Am Rand ist der Tropfen dünn: viel Sauerstoff, dort ist die Katode.', 'Mitte = Anode, Fe²⁺ geht in Lösung. Rand: Fe(OH)₃, daraus Rost FeO(OH), als Ring.'],
    loesung: () => ['Mitte des Tropfens = Lokalanode: Eisen geht als Fe²⁺ in Lösung.', 'Rand = Lokalkatode: Mit Sauerstoff und Wasser entstehen OH⁻-Ionen.', 'Fe²⁺ und OH⁻ bilden Eisenhydroxid, daraus Rost FeO(OH). Er liegt ringförmig am Rand.'],
  }),

  task({
    id: 'k2', karte: 'ursachen', stufe: 1, familie: 'bild',
    title: 'Bild deuten: Mitte des Tropfens',
    gen: () => ({ p: pos() }),
    draw: () => B.tropfen({ frage: true }),
    text: () => 'Welche Rolle hat die Stelle mit dem Fragezeichen?',
    asks: (p) => [wahl('Rolle', ['Lokalanode', 'Lokalkatode', 'Elektrolyt', 'Schutzschicht'], [
      '', 'Die Katode liegt am Rand, wo viel Sauerstoff hinkommt.', 'Der Elektrolyt ist das Wasser im Tropfen, nicht der Stahl.', 'Hier wird nichts geschützt. Hier löst sich Eisen auf.',
    ], p.p)],
    tipps: () => ['Wo entstehen im Bild die Fe²⁺-Ionen?', 'Anode = dort, wo sich das Metall auflöst.', 'In der Mitte geht Eisen in Lösung.'],
    loesung: () => ['Mitte = Lokalanode. Dort geht Eisen in Lösung.', 'Rand = Lokalkatode. Dort entsteht der Rost.'],
  }),

  task({
    id: 'k3', karte: 'ursachen', stufe: 1, familie: 'begruenden',
    title: 'Wie viel Wasser braucht es?',
    gen: () => ({ p: pos() }),
    text: () => 'Elektrochemische Korrosion braucht einen Elektrolyten. Was genügt dafür schon?',
    asks: (p) => [wahl('Elektrolyt', [
      'ein hauchdünner Feuchtigkeitsfilm oder ein Handschweissfleck',
      'erst ein Wasserbad, in dem das Teil ganz eingetaucht ist',
      'nur salziges Wasser, reines Wasser löst nie etwas aus',
      'nur eine Säure, normale Luftfeuchtigkeit genügt nicht',
    ], [
      '', 'Viel weniger genügt. Schon ein Film aus Luftfeuchtigkeit wirkt.', 'Salz beschleunigt, ist aber nicht nötig.', 'Luftfeuchtigkeit genügt, Säure ist nicht nötig.',
    ], p.p)],
    tipps: () => ['Denk an Werkstücke, die man mit blossen Händen angefasst hat.', 'Ein Fingerabdruck enthält Feuchtigkeit und Salz.', 'Ein dünner Film genügt.'],
    loesung: () => ['Schon ein dünner Feuchtigkeitsfilm, Wasser in einem Spalt oder ein Handschweissfleck reicht als Elektrolyt.'],
  }),

  task({
    id: 'k4', karte: 'ursachen', stufe: 2, familie: 'waswaere',
    title: 'Was wäre wenn: trockener Raum',
    gen: () => ({ p: pos() }),
    text: () => 'Ein blankes Stahlteil liegt monatelang in einem trockenen, geheizten Lager. Ein gleiches Teil liegt draussen unter einem Vordach. Was gilt?',
    asks: (p) => [wahl('Aussage', [
      'Drinnen rostet es kaum, weil der Elektrolyt fehlt.',
      'Drinnen rostet es stärker, weil die Wärme den Rost beschleunigt.',
      'Beide rosten gleich, weil überall Sauerstoff ist.',
      'Draussen rostet es kaum, weil das Dach den Sauerstoff abhält.',
    ], [
      '', 'Wärme allein ohne Feuchtigkeit reicht nicht. Verzundern braucht viel höhere Temperaturen.', 'Sauerstoff allein genügt nicht, es braucht auch einen Elektrolyten.', 'Das Dach hält Regen ab, nicht die Luft. Feuchtigkeit kommt trotzdem hin.',
    ], p.p)],
    tipps: () => ['Was braucht elektrochemische Korrosion alles?', 'Metall, Sauerstoff und einen Elektrolyten.', 'Im trockenen Raum fehlt der Elektrolyt.'],
    loesung: () => ['Elektrochemische Korrosion braucht einen Elektrolyten (Feuchtigkeit).', 'Im trockenen Raum fehlt er. Unlegierter Stahl ist dort praktisch beständig.'],
  }),

  task({
    id: 'k5', karte: 'ursachen', stufe: 1, familie: 'begruenden',
    title: 'Hochtemperaturkorrosion',
    gen: () => ({ p: pos() }),
    text: () => 'Wann tritt Hochtemperaturkorrosion (Verzunderung) auf?',
    asks: (p) => [wahl('Fall', [
      'beim Schmieden, Glühen und Härten von Werkstücken',
      'bei Teilen, die bei Raumtemperatur im Regen stehen',
      'bei nichtrostenden Stählen in Meerwasser',
      'bei Schraubenverbindungen mit Feuchtigkeit im Spalt',
    ], [
      '', 'Das ist elektrochemische Korrosion mit Feuchtigkeit.', 'Das ist typisch für Lochfrass.', 'Das ist Spaltkorrosion.',
    ], p.p)],
    tipps: () => ['Der Name sagt es: hohe Temperatur.', 'Der Werkstoff reagiert direkt mit dem Gas, ohne Feuchtigkeit.', 'Glühendes Eisen + Sauerstoff → Zunder (Fe₂O₃).'],
    loesung: () => ['Bei hoher Temperatur reagiert das Metall direkt mit dem Gas, z. B. Sauerstoff.', 'Beispiel: Schmiedeteile verzundern. 4 Fe + 3 O₂ → 2 Fe₂O₃.'],
  }),

  // ============================================================ Galvanisches Element
  task({
    id: 'k6', karte: 'element', stufe: 2, familie: 'rechnen', src: 'nach Buch Beispiel S. 509',
    title: 'Spannung im galvanischen Element',
    gen: buch<{ a: string; b: string }>({ a: 'Zn', b: 'Cu' }, () => { const [a, b] = paar(); return { a, b }; }),
    draw: (p) => B.element(p.a, p.b, { U: 0 }),
    text: (p) => `Ein galvanisches Element hat Elektroden aus ${name(p.a)} und ${name(p.b)}. Normalpotenziale: ${p.a} ${v(V(metall(p.a).e))}, ${p.b} ${v(V(metall(p.b).e))}. Welche Spannung U zeigt das Messgerät?`,
    asks: (p) => [{ k: 'U', unit: 'V', v: spannung(p.a, p.b), tol: 0.02 }],
    fehler: (p) => {
      const ea = metall(p.a).e, eb = metall(p.b).e, u = spannung(p.a, p.b);
      const f = Math.round(Math.abs(ea + eb) * 100) / 100;
      return Math.abs(f - u) > 0.1 && f > 0 ? [{ ask: 0, v: f, msg: 'Vorzeichen beachten: Minus mal Minus gibt Plus. U = E_edel − E_unedel.' }] : [];
    },
    tipps: () => ['Die Spannung ist der Abstand der beiden Potenziale auf der Zahlengeraden.', 'Rechne: edleres Potenzial minus unedleres Potenzial.', 'Bei einem negativen Wert: − (−0,76 V) = + 0,76 V.'],
    loesung: (p) => {
      const k = katode(p.a, p.b), a = anode(p.a, p.b);
      return [eq(`U = E_${k} − E_${a} = ${V(metall(k).e)} − (${V(metall(a).e)}) = ${fmt(spannung(p.a, p.b), 2)} V`), `${name(a)} ist unedler. Es ist die Anode und löst sich auf.`];
    },
    loesungsbild: (p) => B.element(p.a, p.b, { rollen: true, U: spannung(p.a, p.b) }),
  }),

  task({
    id: 'k7', karte: 'element', stufe: 1, familie: 'bild', src: `${SRC} 2`,
    title: 'Welches Metall löst sich auf?',
    gen: () => { const [a, b] = paar(); return { a, b, p: pos() }; },
    draw: (p) => B.element(p.a, p.b),
    text: (p) => `Im galvanischen Element stehen ${name(p.a)} und ${name(p.b)} im Elektrolyten. Welche Elektrode löst sich auf? Nimm die Spannungsreihe zu Hilfe.`,
    asks: (p) => {
      const an = anode(p.a, p.b), ka = katode(p.a, p.b);
      return [wahl('Elektrode', [
        `${metall(an).name}: Es ist unedler und wird zur Anode.`,
        `${metall(ka).name}: Es ist edler und wird zur Anode.`,
        'Beide lösen sich gleich schnell auf.',
        'Keine, Metall löst sich im Elektrolyten nie auf.',
      ], [
        '', `${metall(ka).name} ist das edlere Metall. Es wird zur Katode und bleibt erhalten.`, 'Nur das unedlere Metall gibt Ionen ab.', 'Doch, das unedlere Metall gibt Ionen in den Elektrolyten ab.',
      ], p.p)];
    },
    tipps: () => ['Suche beide Metalle in der Spannungsreihe.', 'Weiter links = unedler = negativeres Potenzial.', 'Das unedlere Metall ist die Anode und löst sich auf.'],
    loesung: (p) => [`${name(anode(p.a, p.b))}: ${V(metall(anode(p.a, p.b)).e)}, ${name(katode(p.a, p.b))}: ${V(metall(katode(p.a, p.b)).e)}.`, `${metall(anode(p.a, p.b)).name} ist unedler → Anode → geht als Ionen in Lösung.`, `${metall(katode(p.a, p.b)).name} ist die Katode. Dort entsteht Wasserstoff.`],
    loesungsbild: (p) => B.element(p.a, p.b, { rollen: true }),
  }),

  task({
    id: 'k8', karte: 'element', stufe: 3, familie: 'umgekehrt',
    title: 'Unbekanntes Metall bestimmen',
    gen: () => {
      for (;;) {
        const x = pick(K8);
        if (metall(x).e < -0.1) return { x, k: pick(['Cu', 'Ag']) };
      }
    },
    draw: (p) => B.spannungsreihe({ hervor: [p.k] }),
    text: (p) => `Ein Element besteht aus ${name(p.k)} (${v(V(metall(p.k).e))}) und einem unbekannten, unedleren Metall. Das Messgerät zeigt ${v(`U = ${fmt(spannung(p.k, p.x), 2)} V`)}. a) Welches Normalpotenzial E hat das unbekannte Metall? Es ist negativ: Gib den Betrag |E| an. b) Welches Metall ist es?`,
    asks: (p) => {
      const rest = andere(K8, p.x, 3);
      return [
        { k: 'a) |E|', unit: 'V', v: -metall(p.x).e, tol: 0.03 },
        wahl('b) Metall', [p.x, ...rest].map(name), ['', ...rest.map((s) => `${metall(s).name} hat ${V(metall(s).e)}.`)], Math.floor(Math.random() * 4)),
      ];
    },
    fehler: (p) => {
      const f = Math.abs(Math.round((metall(p.k).e + spannung(p.k, p.x)) * 100) / 100);
      return f > 0 && Math.abs(f + metall(p.x).e) > 0.1 ? [{ ask: 0, v: f, msg: 'Das unbekannte Metall ist unedler. Sein Potenzial liegt unter dem anderen: E = E_edel − U.' }] : [];
    },
    tipps: () => ['U = E_edel − E_unedel. Stelle nach E_unedel um.', 'E_unedel = E_edel − U.', 'Dann den Wert in der Spannungsreihe suchen.'],
    loesung: (p) => [eq(`E = E_${p.k} − U = ${V(metall(p.k).e)} − ${fmt(spannung(p.k, p.x), 2)} V = ${V(metall(p.x).e)}`), `Das ist ${name(p.x)}.`],
    loesungsbild: (p) => B.spannungsreihe({ hervor: [p.k, p.x] }),
  }),

  task({
    id: 'k9', karte: 'element', stufe: 2, familie: 'schaetzen',
    title: 'Grösste Spannung ohne Rechnen',
    gen: () => {
      for (;;) {
        const ps = [paar(), paar(), paar(), paar()];
        const us = ps.map(([a, b]) => spannung(a, b));
        const max = Math.max(...us);
        if (us.filter((u) => Math.abs(u - max) < 0.2).length === 1 && new Set(ps.map((x) => x.slice().sort().join())).size === 4) return { ps, us };
      }
    },
    draw: (p) => B.spannungsreihe({ hervor: [...new Set(p.ps.flat())], ohneWerte: true }),
    text: () => 'Welches Metallpaar gibt im galvanischen Element die grösste Spannung? Schau nur auf die Lage in der Spannungsreihe.',
    asks: (p) => {
      const i = p.us.indexOf(Math.max(...p.us));
      const order = [i, ...[0, 1, 2, 3].filter((k) => k !== i)];
      return [wahl('Paar', order.map((k) => `${p.ps[k][0]} und ${p.ps[k][1]}`), order.map((k) => (k === i ? '' : `Abstand nur ${fmt(p.us[k], 2)} V.`)), Math.floor(Math.random() * 4))];
    },
    tipps: () => ['Spannung = Abstand der beiden Metalle auf der Geraden.', 'Je weiter auseinander, desto grösser die Spannung.', 'Suche das Paar mit dem weitesten Abstand.'],
    loesung: (p) => p.ps.map(([a, b], k) => `${a}/${b}: ${fmt(p.us[k], 2)} V`),
  }),

  task({
    id: 'k10', karte: 'element', stufe: 2, familie: 'fehler',
    title: 'Fehler finden: Vorzeichen',
    gen: () => ({ p: pos() }),
    draw: () => B.element('Zn', 'Cu', { U: 0 }),
    text: () => 'Lea rechnet für Zink und Kupfer: «U = 0,34 V − 0,76 V = −0,42 V». Was ist falsch?',
    asks: (p) => [wahl('Fehler', [
      'Zink hat −0,76 V. Minus minus gibt plus: U = 0,34 V + 0,76 V = 1,10 V.',
      'Sie muss die Potenziale multiplizieren: U = 0,34 · 0,76 = 0,26 V.',
      'Die Rechnung stimmt. Negative Spannung heisst, Kupfer löst sich auf.',
      'Sie muss das Potenzial von Wasserstoff noch dazu zählen.',
    ], [
      '', 'Spannungen werden nicht multipliziert. U ist eine Differenz.', 'Eine negative Spannung zeigt hier einen Rechenfehler. Zink löst sich auf, nicht Kupfer.', 'Wasserstoff ist nur der Nullpunkt der Reihe (0 V).',
    ], p.p)],
    tipps: () => ['Welches Vorzeichen hat das Potenzial von Zink?', 'Zink steht links von 0, also −0,76 V.', '0,34 V − (−0,76 V) = 1,10 V.'],
    loesung: () => [eq('U = E_Cu − E_Zn = 0,34 V − (−0,76 V) = 1,10 V')],
  }),

  task({
    id: 'k11', karte: 'element', stufe: 2, familie: 'begruenden',
    title: 'Passivierung: Chrom auf Stahl',
    gen: () => ({ p: pos() }),
    text: () => 'Eine verchromte Stahlwelle wird an einer Stelle durchgekratzt. Nach der Spannungsreihe ist Chrom (−0,74 V) unedler als Eisen (−0,44 V). Trotzdem rostet der Stahl an der Kratzstelle, das Chrom bleibt. Warum?',
    asks: (p) => [wahl('Grund', [
      'Chrom bildet an der Oberfläche eine dichte Oxidschicht. Es verhält sich dadurch edel.',
      'Chrom ist in Wirklichkeit edler als Gold. Die Spannungsreihe gilt für Chrom nicht.',
      'Die Kratzstelle ist zu klein für ein Korrosionselement. Darum rostet nur der Stahl.',
      'Stahl ist immer unedler als jede Beschichtung. Darum löst er sich zuerst auf.',
    ], [
      '', 'Das Normalpotenzial stimmt. Die Schutzschicht verändert nur das Verhalten in der Praxis.', 'Gerade an kleinen Stellen ist der Angriff stark, wie beim Lochfrass.', 'Falsch: Zink auf Stahl ist unedler und schützt den Stahl.',
    ], p.p)],
    tipps: () => ['Was bildet sich auf Chrom an der Luft?', 'Fachwort: Passivierung.', 'Die Chromoxidschicht macht Chrom praktisch edel. Der Stahl wird zur Anode.'],
    loesung: () => ['Chrom passiviert: Es bildet eine dichte Chromoxidschicht.', 'Damit wirkt Chrom edler als Stahl. Der Stahl an der Kratzstelle ist die Anode und rostet.', 'Auch nichtrostender Stahl (z. B. X5CrNi18-10) ist so beständig.'],
  }),

  task({
    id: 'k12', karte: 'element', stufe: 2, familie: 'waswaere',
    title: 'Stahlschraube in fremdem Blech',
    gen: () => ({ x: pick(['Cu', 'Al', 'Zn', 'Ni', 'Mg']), p: pos() }),
    draw: (p) => B.spannungsreihe({ hervor: ['Fe', p.x] }),
    text: (p) => `Eine Stahlschraube (Fe) sitzt in einem Blech aus ${name(p.x)}. Es kommt Regenwasser dazu. Welches Teil korrodiert stärker?`,
    asks: (p) => {
      const blechLoest = metall(p.x).e < metall('Fe').e;
      const opts = blechLoest
        ? [`das Blech aus ${metall(p.x).name}, weil es unedler ist`, 'die Stahlschraube, weil sie unedler ist', 'keines, weil sich die Teile berühren', 'beide gleich stark, weil beide nass sind']
        : ['die Stahlschraube, weil sie unedler ist', `das Blech aus ${metall(p.x).name}, weil es unedler ist`, 'keines, weil sich die Teile berühren', 'beide gleich stark, weil beide nass sind'];
      return [wahl('Teil', opts, [
        '', blechLoest ? `Eisen (−0,44 V) ist edler als ${metall(p.x).name} (${V(metall(p.x).e)}).` : `${metall(p.x).name} (${V(metall(p.x).e)}) ist edler als Eisen (−0,44 V).`,
        'Gerade weil sich die Teile berühren, entsteht ein Korrosionselement.', 'Im Korrosionselement löst sich nur das unedlere Metall auf.',
      ], p.p)];
    },
    tipps: () => ['Zwei Metalle + Feuchtigkeit = Korrosionselement.', 'Vergleiche die beiden Potenziale.', 'Das unedlere Teil ist die Anode.'],
    loesung: (p) => {
      const an = anode('Fe', p.x);
      return [`Fe: −0,44 V, ${p.x}: ${V(metall(p.x).e)}.`, `${an === 'Fe' ? 'Die Stahlschraube' : `Das Blech aus ${metall(p.x).name}`} ist unedler und korrodiert (Kontaktkorrosion).`, 'Abhilfe: gleiche Werkstoffe oder eine Isolierscheibe aus Kunststoff.'];
    },
  }),

  // ============================================================ Korrosionsarten
  task({
    id: 'k13', karte: 'arten', stufe: 1, familie: 'bild', src: `${SRC} 3`,
    title: 'Korrosionsart erkennen',
    gen: () => ({ a: pick(ART_LISTE), p: pos() }),
    draw: (p) => B.korrArt(p.a, { frage: true }),
    text: () => 'Welche Korrosionsart zeigt das Bild?',
    asks: (p) => {
      const rest = andere(ART_LISTE, p.a, 3);
      return [wahl('Art', [p.a, ...rest].map((a) => ARTEN[a].name), ['', ...rest.map((a) => `${ARTEN[a].name}: ${ARTEN[a].merkmal}`)], p.p)];
    },
    tipps: () => ['Wo genau sitzt der Rost?', 'Gleichmässig, in Mulden, in Löchern, im Spalt, an der Berührstelle, im Gefüge?', 'Vergleiche mit den Merkmalen auf der Formelkarte.'],
    loesung: (p) => [`${ARTEN[p.a].name}: ${ARTEN[p.a].merkmal}`],
    loesungsbild: (p) => B.korrArt(p.a),
  }),

  task({
    id: 'k14', karte: 'arten', stufe: 2, familie: 'umgekehrt',
    title: 'Beschreibung → Korrosionsart',
    gen: () => ({ a: pick(ART_LISTE), p: pos() }),
    text: (p) => `Ein Schadensbericht sagt: «${ARTEN[p.a].merkmal}» Welche Korrosionsart ist das?`,
    asks: (p) => {
      const rest = andere(ART_LISTE, p.a, 3);
      return [wahl('Art', [p.a, ...rest].map((a) => ARTEN[a].name), ['', ...rest.map((a) => ARTEN[a].merkmal)], p.p)];
    },
    tipps: () => ['Achte auf das Schlüsselwort: Spalt, Korngrenze, zwei Metalle, Spiegel, Loch …', 'Interkristallin = zwischen den Körnern, transkristallin = durch die Körner.', 'Kontakt = zwei verschiedene Metalle.'],
    loesung: (p) => [`${ARTEN[p.a].name}.`],
    loesungsbild: (p) => B.korrArt(p.a),
  }),

  task({
    id: 'k15', karte: 'arten', stufe: 2, familie: 'begruenden',
    title: 'Lochfrass: wo typisch?',
    gen: () => ({ p: pos() }),
    draw: () => B.korrArt('loch'),
    text: () => 'Wo tritt Lochfrass typisch auf?',
    asks: (p) => [wahl('Fall', [
      'bei nichtrostendem Stahl in chloridhaltigem Wasser, z. B. Meerwasser',
      'bei unlegiertem Stahl in trockener Raumluft, z. B. im Büro',
      'bei glühenden Schmiedeteilen an der Luft, z. B. in der Esse',
      'bei Stahlteilen in Schmieröl mit Inhibitoren, z. B. im Getriebe',
    ], [
      '', 'Trockene Raumluft: Unlegierter Stahl ist dort praktisch beständig.', 'Das ist Verzunderung (Hochtemperaturkorrosion).', 'Inhibitoren und Öl schützen vor Korrosion.',
    ], p.p)],
    tipps: () => ['Lochfrass trifft vor allem Metalle mit einer Schutzschicht.', 'Chlorid-Ionen durchbrechen diese Schicht an einzelnen Stellen.', 'Typisch: nichtrostender Stahl + Chlorid.'],
    loesung: () => ['Typisch bei nichtrostendem Stahl mit Chlorid-Ionen (Meerwasser, gechlortes Wasser).', 'Auch Aluminium und Kupfer können Lochfrass bekommen. Der Name beschreibt das Schadensbild, nicht den Werkstoff.', 'Gefährlich bei Rohren und Behältern unter Druck: Sie werden plötzlich undicht.'],
  }),

  task({
    id: 'k16', karte: 'arten', stufe: 2, familie: 'begruenden',
    title: 'Warum ist selektive Korrosion gefährlich?',
    gen: () => ({ a: pick(['inter', 'trans'] as Art[]), p: pos() }),
    draw: (p) => B.korrArt(p.a),
    text: () => 'Interkristalline und transkristalline Korrosion gelten als besonders gefährlich. Warum?',
    asks: (p) => [wahl('Grund', [
      'Sie läuft im Gefüge und ist von blossem Auge kaum zu erkennen.',
      'Sie trägt die ganze Oberfläche schnell und gleichmässig ab.',
      'Sie tritt nur bei sehr hohen Temperaturen auf.',
      'Sie entsteht nur, wenn zwei Metalle sich berühren.',
    ], [
      '', 'Das wäre Flächenkorrosion. Die ist gut sichtbar und berechenbar.', 'Sie läuft bei normalen Temperaturen mit einem Elektrolyten.', 'Das ist Kontaktkorrosion.',
    ], p.p)],
    tipps: () => ['Wie gross sind die Körner im Gefüge?', 'Der Angriff passiert im Korngrössenbereich.', 'Man sieht ihn nicht, bis das Teil bricht.'],
    loesung: () => ['Der Angriff läuft entlang der Korngrenzen oder durch die Körner.', 'Er ist von blossem Auge kaum sichtbar. Das Bauteil kann plötzlich brechen.'],
  }),

  task({
    id: 'k17', karte: 'arten', stufe: 2, familie: 'begruenden',
    title: 'Spaltkorrosion: Ursache',
    gen: () => ({ p: pos() }),
    draw: () => B.korrArt('spalt'),
    text: () => 'Zwei Bleche sind mit Punkten zusammengeschweisst. Im Spalt dazwischen beginnt Korrosion. Was ist die Ursache?',
    asks: (p) => [wahl('Ursache', [
      'Im Spalt fehlt Sauerstoff. Die ungleiche Sauerstoffkonzentration bildet ein Korrosionselement.',
      'Im Spalt ist mehr Sauerstoff als aussen. Darum rostet es dort schneller.',
      'Die Schweisspunkte sind aus einem edleren Werkstoff. Das gibt Kontaktkorrosion.',
      'Im Spalt ist es wärmer als aussen. Das gibt Hochtemperaturkorrosion.',
    ], [
      '', 'Umgekehrt: Im engen Spalt kommt wenig Sauerstoff hin.', 'Gleiche Bleche, gleicher Zusatz: kein Kontakt zweier verschiedener Metalle nötig.', 'So hohe Temperaturen gibt es im Spalt nicht.',
    ], p.p)],
    tipps: () => ['Wie kommt Luft in einen engen Spalt?', 'Wenig Sauerstoff im Spalt, viel aussen.', 'Unterschiedliche Sauerstoffkonzentration → Korrosionselement, der Spalt ist die Anode.'],
    loesung: () => ['Im Spalt ist der Luftzutritt behindert. Dort ist weniger Sauerstoff als aussen.', 'Diese Unterschiede bilden ein Korrosionselement.', 'Abhilfe: durchgehend schweissen statt punktschweissen, Spalte vermeiden.'],
  }),

  task({
    id: 'k18', karte: 'arten', stufe: 3, familie: 'kette',
    title: 'Gleitlager mit Kühlwasser',
    gen: () => ({ p: pos() }),
    draw: () => B.korrArt('kontakt'),
    text: () => 'Ein Gehäuse aus Grauguss hat eine Laufbuchse aus Cr-legiertem Guss. Durch einen Kanal fliesst Kühlwasser. Am Gehäuse neben der Buchse wird Material abgetragen. Welche Korrosionsart, und welches Teil ist die Anode?',
    asks: (p) => [wahl('Art und Anode', [
      'Kontaktkorrosion, das Graugussgehäuse ist die Anode',
      'Kontaktkorrosion, die Cr-Gussbuchse ist die Anode',
      'Belüftungskorrosion, das Kühlwasser ist die Anode',
      'Flächenkorrosion, beide Teile sind gleich stark Anode',
    ], [
      '', 'Die Cr-Buchse passiviert und verhält sich edler.', 'Das Wasser ist der Elektrolyt, nicht die Anode.', 'Der Abtrag ist örtlich neben der Buchse, nicht gleichmässig.',
    ], p.p)],
    tipps: () => ['Zwei verschiedene Werkstoffe + Kühlwasser.', 'Welcher ist edler? Chrom passiviert.', 'Das unedlere Gehäuse wird abgetragen.'],
    loesung: () => ['Zwei verschiedene Werkstoffe und Kühlwasser als Elektrolyt → Kontaktkorrosion.', 'Die Cr-Buchse ist durch Passivierung edler. Das Graugussgehäuse ist die Anode.'],
  }),

  // ============================================================ Korrosionsschutz
  task({
    id: 'k19', karte: 'schutz', stufe: 1, familie: 'bild',
    title: 'Tabelle: Werkstoff in der Umgebung',
    gen: () => ({ w: pick([0, 1, 2, 3]), m: pick([0, 1, 2, 3]) }),
    draw: (p) => B.bestaendigkeit(),
    text: (p) => `Wie beständig ist ${BESTAENDIG[p.w].kurz} in ${MEDIEN[p.m]}? Lies in der Tabelle ab.`,
    asks: (p) => {
      const st = BESTAENDIG[p.w].s[p.m];
      const rest = ([3, 2, 1, 0] as Stufe[]).filter((x) => x !== st);
      return [wahl('Beständigkeit', [st, ...rest].map((x) => STUFE_NAME[x]), ['', ...rest.map(() => 'Zähle die gefüllten Viertel im markierten Feld.')], Math.floor(Math.random() * 4))];
    },
    tipps: () => ['Zeile = Werkstoff, Spalte = Umgebung.', 'Voller Kreis = praktisch beständig, leerer Kreis = unbrauchbar.', 'Halb gefüllt = ziemlich beständig, ein Viertel = unbeständig.'],
    loesung: (p) => [`${BESTAENDIG[p.w].name} in ${MEDIEN[p.m]}: ${STUFE_NAME[BESTAENDIG[p.w].s[p.m]]}.`],
    loesungsbild: (p) => B.bestaendigkeit({ hervor: [p.w, p.m] }),
  }),

  task({
    id: 'k20', karte: 'schutz', stufe: 2, familie: 'umgekehrt',
    title: 'Werkstoff für die Meeresküste',
    gen: () => ({ p: pos() }),
    draw: () => B.bestaendigkeit(),
    text: () => 'Ein Geländer an der Meeresküste soll ohne Anstrich lange halten. Welcher Werkstoff passt nach der Tabelle am besten?',
    asks: (p) => [wahl('Werkstoff', ['nichtrostender Stahl', 'unlegierter Stahl', 'Aluminium ohne Schutz', 'Kupfer'], [
      '', 'In Meeratmosphäre unbrauchbar ohne Schutz.', 'Nur ziemlich beständig. Bei Meerwasser je nach Legierung schlechter. Für ein Geländer zudem weich.', 'Ziemlich beständig, aber teuer und weich für ein Geländer.',
    ], p.p)],
    tipps: () => ['Spalte «Meer-Atmosphäre».', 'Unlegierter Stahl fällt weg.', 'Nichtrostender Stahl ist fest und beständig.'],
    loesung: () => ['Meeratmosphäre: unlegierter Stahl unbrauchbar, die anderen ziemlich beständig.', 'Für ein festes Geländer passt nichtrostender Stahl.', 'Achtung Lochfrass: Bei viel Salz eine Sorte mit Molybdän wählen (z. B. X5CrNiMo17-12-2).'],
    loesungsbild: () => B.bestaendigkeit({ hervor: [1, 3] }),
  }),

  task({
    id: 'k21', karte: 'schutz', stufe: 2, familie: 'begruenden',
    title: 'Stahlschraube in Aluminium',
    gen: () => ({ p: pos() }),
    text: () => 'Ein Aluminiumprofil wird mit einer Stahlschraube an einen Stahlträger geschraubt. Wie verhinderst du Kontaktkorrosion konstruktiv?',
    asks: (p) => [wahl('Massnahme', [
      'Isolierscheibe und Hülse aus Kunststoff zwischen Stahl und Aluminium',
      'eine Unterlegscheibe aus Kupfer zwischen Stahl und Aluminium',
      'die Schraube besonders fest anziehen, damit kein Spalt bleibt',
      'die Schraube vor dem Einbau einfetten, sonst nichts ändern',
    ], [
      '', 'Kupfer ist noch edler. Das Aluminium würde noch stärker angegriffen.', 'Die Metalle berühren sich trotzdem. Feuchtigkeit kommt an den Rand.', 'Fett hilft kurz, trennt die Metalle aber nicht dauerhaft.',
    ], p.p)],
    tipps: () => ['Kontaktkorrosion braucht zwei Metalle, die sich berühren.', 'Was trennt die Metalle elektrisch?', 'Kunststoff leitet nicht.'],
    loesung: () => ['Isolierzwischenschichten aus Kunststoff trennen die Metalle elektrisch.', 'Oder gleiche Werkstoffe in der Baugruppe verwenden.'],
  }),

  task({
    id: 'k22', karte: 'schutz', stufe: 2, familie: 'fehler',
    title: 'Fehler finden: korrosionsschutzgerecht?',
    gen: () => ({ p: pos() }),
    text: () => 'Ein Konstrukteur listet Massnahmen für ein Stahlgestell auf, das im Freien steht. Welche Massnahme ist NICHT korrosionsschutzgerecht?',
    asks: (p) => [wahl('falsche Massnahme', [
      'Bleche überlappend mit Schweisspunkten verbinden',
      'Geschlossene Rohrprofile statt offener Profile verwenden',
      'Spalte durch durchgehende Schweissnähte vermeiden',
      'Oberflächen glatt schleifen statt rau lassen',
    ], [
      '', 'Das ist richtig: In geschlossenen Profilen sammelt sich kein Wasser.', 'Das ist richtig: keine Spalte, keine Spaltkorrosion.', 'Das ist richtig: Glatte Flächen halten weniger Feuchtigkeit und Schmutz.',
    ], p.p)],
    tipps: () => ['Wo kann sich Wasser halten?', 'Zwischen überlappenden Blechen bleibt ein Spalt.', 'Spalt → Spaltkorrosion.'],
    loesung: () => ['Überlappende, punktgeschweisste Bleche haben einen Spalt. Dort entsteht Spaltkorrosion.', 'Besser: durchgehend schweissen oder Stumpfstoss.'],
  }),

  task({
    id: 'k23', karte: 'schutz', stufe: 1, familie: 'begruenden', src: `${SRC} 4`,
    title: 'Schutz während der spanenden Fertigung',
    gen: () => ({ p: pos() }),
    text: () => 'Wodurch wird Korrosion während der spanenden Fertigung vermieden?',
    asks: (p) => [wahl('Massnahme', [
      'Inhibitoren im Kühlschmierstoff, danach Korrosionsschutzöl',
      'Phosphatieren jedes Werkstücks zwischen zwei Schnitten',
      'Feuerverzinken des Rohteils vor dem ersten Schnitt',
      'Abschrecken der Werkstücke in Wasser nach jedem Schnitt',
    ], [
      '', 'Viel zu aufwendig zwischen zwei Arbeitsgängen.', 'Die Zinkschicht würde beim Spanen wieder entfernt.', 'Wasser fördert gerade die Korrosion.',
    ], p.p)],
    tipps: () => ['Was ist beim Spanen schon im Spiel?', 'Dem Kühlschmierstoff kann man etwas beimischen.', 'Inhibitoren bilden einen unsichtbaren Schutzfilm.'],
    loesung: () => ['Dem Kühlschmierstoff sind Inhibitoren beigemischt. Sie bilden einen dünnen, unsichtbaren Schutzfilm.', 'Nach der Fertigung: Wasser entfernen, Teil in Korrosionsschutzöl tauchen.', 'Für das Lager: dünne Lackschicht (Klarlack) oder Spezialpapier.'],
  }),

  task({
    id: 'k24', karte: 'schutz', stufe: 2, familie: 'begruenden', src: `${SRC} 5`,
    title: 'Vorbehandlung vor dem Anstrich',
    gen: () => ({ p: pos() }),
    text: () => 'Wie wird die Stahloberfläche vor dem Auftrag eines Korrosionsschutzanstrichs behandelt?',
    asks: (p) => [wahl('Vorbehandlung', [
      'entrosten (strahlen, schleifen), entfetten (waschen), phosphatieren',
      'nur abwischen, damit der Lack auf dem Rost gut haftet',
      'einölen, damit der Lack gleichmässig verläuft',
      'erwärmen auf Härtetemperatur und abschrecken',
    ], [
      '', 'Lack auf Rost haftet schlecht. Der Rost wächst darunter weiter.', 'Auf Öl haftet der Lack nicht.', 'Härten ist keine Vorbehandlung für Lack.',
    ], p.p)],
    tipps: () => ['Die Haltbarkeit hängt von der Vorbehandlung ab.', 'Die Fläche muss fettfrei und ohne Rost sein.', 'Phosphatieren gibt Haftgrund und Unterrostungsschutz.'],
    loesung: () => ['Rost entfernen: strahlen oder schleifen.', 'Fett entfernen: waschen in einer Waschlage.', 'Phosphatieren: besserer Halt und Schutz gegen Unterrosten.'],
  }),

  task({
    id: 'k25', karte: 'schutz', stufe: 2, familie: 'bild',
    title: 'Opferanode wählen',
    gen: () => ({ p: pos() }),
    draw: () => B.kathodisch('opfer', { frage: true }),
    text: () => 'Ein erdverlegter Stahltank soll mit einer Opferanode geschützt werden. Welcher Werkstoff eignet sich für die Anode?',
    asks: (p) => [wahl('Werkstoff', ['Magnesium', 'Kupfer', 'Nickel', 'Zinn'], [
      '', 'Kupfer ist edler als Eisen. Dann würde der Tank zur Anode und rosten.', 'Nickel (−0,25 V) ist edler als Eisen (−0,44 V).', 'Zinn (−0,14 V) ist edler als Eisen.',
    ], p.p)],
    tipps: () => ['Die Opferanode muss sich statt dem Tank auflösen.', 'Sie muss also unedler als Eisen sein.', 'In der Spannungsreihe links von Fe.'],
    loesung: () => ['Magnesium (−2,37 V) ist viel unedler als Eisen (−0,44 V).', 'Es wird zur Anode und löst sich auf. Der Tank ist Katode und geschützt.', 'Die Opferanode muss man von Zeit zu Zeit ersetzen.'],
    loesungsbild: () => B.kathodisch('opfer'),
  }),

  task({
    id: 'k26', karte: 'schutz', stufe: 2, familie: 'bild',
    title: 'Fremdstrom: an welchen Pol?',
    gen: () => ({ p: pos() }),
    draw: () => B.kathodisch('fremd'),
    text: () => 'Beim Schutz mit Fremdstrom wird der Stahltank an eine Gleichstromquelle angeschlossen. An welchen Pol kommt der Tank?',
    asks: (p) => [wahl('Pol', [
      'an den Minuspol, damit er Katode ist',
      'an den Pluspol, damit er Katode ist',
      'an den Minuspol, damit er Anode ist',
      'an den Pluspol, damit er Anode ist',
    ], [
      '', 'Am Pluspol wäre der Tank Anode und würde sich auflösen.', 'Am Minuspol ist er Katode, nicht Anode.', 'Als Anode würde der Tank zerstört.',
    ], p.p)],
    tipps: () => ['Was soll mit dem Tank passieren: geschützt oder aufgelöst?', 'Geschützt = Katode.', 'Katode liegt am Minuspol.'],
    loesung: () => ['Tank am Minuspol = Katode = geschützt.', 'Grafitanoden am Pluspol. Sie lösen sich kaum auf.'],
  }),

  task({
    id: 'k27', karte: 'schutz', stufe: 3, familie: 'waswaere',
    title: 'Kratzer in verzinktem und verzinntem Blech',
    gen: () => ({ x: pick(['Zn', 'Sn']), p: pos() }),
    draw: (p) => B.spannungsreihe({ hervor: ['Fe', p.x] }),
    text: (p) => `Ein Stahlblech ist ${p.x === 'Zn' ? 'verzinkt' : 'verzinnt'}. Ein Kratzer geht bis auf den Stahl. Feuchtigkeit kommt dazu. Was passiert an der Kratzstelle?`,
    asks: (p) => {
      const zn = p.x === 'Zn';
      return [wahl('Folge', zn
        ? ['Das Zink löst sich auf. Der Stahl bleibt geschützt.', 'Der Stahl rostet stark. Das Zink bleibt erhalten.', 'Nichts. Kratzer sind bei Überzügen egal.']
        : ['Der Stahl rostet stark. Das Zinn bleibt erhalten.', 'Das Zinn löst sich auf. Der Stahl bleibt geschützt.', 'Nichts. Kratzer sind bei Überzügen egal.'], [
        '', zn ? 'Zink (−0,76 V) ist unedler als Eisen. Es wirkt wie eine Opferanode.' : 'Zinn (−0,14 V) ist edler als Eisen (−0,44 V). Es schützt nicht katodisch.',
        'Am Kratzer entsteht ein Korrosionselement aus zwei Metallen.',
      ], p.p)];
    },
    tipps: () => ['Vergleiche die Potenziale von Fe und vom Überzug.', 'Das unedlere Metall ist Anode.', 'Unedler Überzug = Opferanode. Edler Überzug = Stahl wird Anode.'],
    loesung: (p) => p.x === 'Zn'
      ? ['Zink ist unedler als Eisen und wird zur Anode.', 'Das Zink opfert sich. Der Stahl am Kratzer bleibt geschützt (katodischer Schutz).']
      : ['Zinn ist edler als Eisen. Der Stahl wird zur Anode.', 'Am Kratzer rostet der Stahl sogar schneller als ohne Überzug (kleine Anode, grosse Katode).'],
  }),

  task({
    id: 'k28', karte: 'schutz', stufe: 1, familie: 'begruenden',
    title: 'Eloxieren von Aluminium',
    gen: () => ({ p: pos() }),
    text: () => 'Eine Aluminiumfelge wird eloxiert (anodisch oxidiert). Was passiert dabei?',
    asks: (p) => [wahl('Vorgang', [
      'Das Al-Teil ist Anode im Elektrolysebad. Es wächst eine harte Al₂O₃-Schicht.',
      'Das Al-Teil ist Katode im Elektrolysebad. Es scheidet sich Chrom darauf ab.',
      'Das Al-Teil wird in flüssiges Zink getaucht. Es entsteht eine Zinkschicht.',
      'Das Al-Teil wird mit Lack bespritzt. Es entsteht eine Kunststoffschicht.',
    ], [
      '', 'Das wäre galvanisches Verchromen. Beim Eloxieren ist das Teil Anode.', 'Das ist Feuerverzinken von Stahl.', 'Das ist ein Anstrich, keine Oxidation.',
    ], p.p)],
    tipps: () => ['Eloxal = elektrolytisch oxidiertes Aluminium.', 'Das Teil hängt als Anode im Bad.', 'Es bildet sich Aluminiumoxid.'],
    loesung: () => ['Das Al-Teil ist Anode in einer Elektrolyse.', 'Es entsteht eine harte, fest haftende Oxidschicht Al₂O₃ (Eloxal), etwa 20 µm.', 'Die Schicht ist durchsichtig. Der Metallglanz bleibt.'],
  }),

  // ============================================================ Schadensanalyse
  task({
    id: 'k29', karte: 'schaden', stufe: 1, familie: 'begruenden',
    title: 'Wozu eine Schadensanalyse?',
    gen: () => ({ p: pos() }),
    text: () => 'Eine Getriebewelle ist gebrochen. Die neue Welle ist schon eingebaut. Warum macht man trotzdem eine Schadensanalyse?',
    asks: (p) => [wahl('Zweck', [
      'Man findet die Ursache und vermeidet den gleichen Schaden in Zukunft.',
      'Man bestimmt nur, wer den Schaden bezahlen muss.',
      'Man prüft, ob die neue Welle richtig eingebaut ist.',
      'Man braucht sie nur bei Unfällen mit verletzten Personen.',
    ], [
      '', 'Die Kostenfrage kann folgen. Ziel ist aber die Ursache.', 'Das ist eine Montagekontrolle, keine Schadensanalyse.', 'Sie lohnt sich bei jedem Schaden, auch wegen der Ausfallzeiten.',
    ], p.p)],
    tipps: () => ['Was passiert, wenn man nur ersetzt?', 'Die neue Welle bricht vielleicht wieder.', 'Ursache finden → Schaden vermeiden.'],
    loesung: () => ['Die Schadensanalyse ermittelt die Ursache.', 'So kann man gleiche Schäden in Zukunft vermeiden.'],
  }),

  task({
    id: 'k30', karte: 'schaden', stufe: 2, familie: 'umgekehrt',
    title: 'Schadensbild → Ursache',
    gen: () => ({ i: pick([0, 1, 2, 3, 4, 5]), p: pos() }),
    text: (p) => `Bei der Untersuchung findet man: ${SCHADEN[p.i][0]}. Was ist die wahrscheinliche Ursache?`,
    asks: (p) => {
      const rest = mischen([0, 1, 2, 3, 4, 5].filter((k) => k !== p.i)).slice(0, 3);
      return [wahl('Ursache', [p.i, ...rest].map((k) => SCHADEN[k][1]), ['', ...rest.map((k) => `Passt zu: ${SCHADEN[k][0]}.`)], p.p)];
    },
    tipps: () => ['Bruch, Korrosion, Gefüge, Oberfläche: Was ist sichtbar?', 'Denke an Belastung, Medium, Temperatur, Schmierung.', 'Jedes Schadensbild hat eine typische Ursache.'],
    loesung: (p) => [`${SCHADEN[p.i][0]} → ${SCHADEN[p.i][1]}.`, `Vermeiden: ${SCHADEN[p.i][2]}.`],
  }),

  task({
    id: 'k31', karte: 'schaden', stufe: 2, familie: 'begruenden',
    title: 'Wer vermeidet den Schaden?',
    gen: () => ({ p: pos() }),
    text: () => 'Eine Maschine hat einen Festfress-Schaden im Lager. Die Analyse zeigt: Es wurde zu selten geschmiert. Wer muss was ändern?',
    asks: (p) => [wahl('Massnahme', [
      'der Betreiber: Wartung und Schmierung verbessern',
      'der Hersteller: einen anderen Werkstoff wählen',
      'der Hersteller: die Bauteilform ändern',
      'der Betreiber: die Maschine schneller laufen lassen',
    ], [
      '', 'Der Werkstoff war nicht die Ursache.', 'Die Form war nicht die Ursache.', 'Mehr Drehzahl verschlimmert den Schaden.',
    ], p.p)],
    tipps: () => ['Wer ist für das Schmieren zuständig?', 'Hersteller: Konstruktion, Werkstoff. Betreiber: Wartung, Belastung.', 'Fehlende Schmierung = Wartung.'],
    loesung: () => ['Fehlende Schmierung ist ein Wartungsfehler.', 'Der Betreiber muss die Schmierintervalle verkürzen und die Wartung verbessern.'],
  }),
];

/** Schadensbild, Ursache, Vermeidung (eigene Kurzform nach Buchtabelle S. 515) */
const SCHADEN: [string, string, string][] = [
  ['ein glatter Bruch mit Rastlinien (Dauerbruch)', 'zu hohe Wechselbelastung durch Schwingungen', 'Form verbessern, stärker auslegen, besseren Werkstoff'],
  ['ein verformter, zäher Gewaltbruch', 'Überlastung durch zu hohe Kräfte', 'Überlastschutz, Bauteil stärker dimensionieren'],
  ['tiefe Löcher an der Oberfläche (Lochfrass)', 'korrosives Medium', 'Kontakt mit dem Medium vermeiden, beständigeren Werkstoff wählen'],
  ['ein grobkörniges Gefüge im Schliffbild', 'örtliche Überhitzung', 'Überhitzung vermeiden, hitzebeständigen Werkstoff wählen'],
  ['kleine Grübchen auf der Lauffläche', 'Wälz- oder Stossverschleiss', 'Schmierung verbessern, Randschicht härten'],
  ['Riefen und Furchen auf einer Gleitfläche', 'Gleitverschleiss', 'Schmierintervalle verkürzen, Reibflächen abdichten'],
];
