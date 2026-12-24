// Bild-Erklärung Karte «Normung und Normen»: zg1–zg6.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, line, mittellinie, txt } from '../../../core/draw/svg';
import { E, type Bild } from '../../../core/schritte';
import { ROT, TON, TONRAND, bild, kante, kasten, marke, massW, mitte, paar, tabelle, wort, type S } from './erklaerung-bilder';

/** Abkürzung in Buchstaben zerlegt. */
const kuerzel = (k: string, w: string[]): Bild => bild(190, `${k} ausgeschrieben`, (s) => [...k].forEach((c, i) => {
  kasten(s, 14 + i * 208, 20, 196, 150, TON, { stroke: TONRAND, rx: 8 });
  mitte(s, 112 + i * 208, 88, c, { 'font-size': 60, 'font-weight': 700 }); mitte(s, 112 + i * 208, 142, w[i], { 'font-size': 20 });
}));
/** Wer normt was: Ebenen × Gebiete. an: gelbe Felder [Zeile, Spalte], leer: Felder mit «?». */
const wer = (an: [number, number][] = [], leer: [number, number][] = [], spalte = -1): Bild => bild(262, 'Normenorganisationen', (s) => {
  const N = [['ISO', 'IEC', 'ITU'], ['CEN', 'CENELEC', 'ETSI'], ['SNV', 'Electrosuisse', 'asut']], hat = (a: [number, number][], i: number, j: number) => a.some(([x, y]) => x === i && y === j);
  ['allgemein', 'Elektrotechnik', 'Telekom'].forEach((t, j) => mitte(s, 212 + j * 168, 30, t, { fill: C.GRAU, 'font-weight': 700 }));
  ['weltweit', 'Europa', 'Schweiz'].forEach((t, i) => {
    txt(s, 12, 88 + i * 74, t, { 'font-size': 18, fill: C.GRAU, 'font-weight': 700 });
    N[i].forEach((n, j) => {
      const a = hat(an, i, j), q = hat(leer, i, j);
      kasten(s, 132 + j * 168, 48 + i * 74, 160, 62, a ? TON : j === spalte ? '#eef4fa' : '#fff', { stroke: a ? TONRAND : C.GRAU, rx: 6 });
      mitte(s, 212 + j * 168, 87 + i * 74, q ? '?' : n, { 'font-size': 21, 'font-weight': a || q ? 700 : 400, ...(q ? { fill: C.L } : {}) });
    });
  });
});
const schraube = (s: S, x: number, y: number, k: number, lg: number) => {
  kante(s, `M${x - k},${y} H${x + k} V${y + k} H${x - k} Z`); kante(s, `M${x - k / 2},${y + k} H${x + k / 2} V${y + k + lg} H${x - k / 2} Z`);
};
const ordnung = paar(
  { t: 'ohne Norm', gut: false, z: (s) => { [[50, 16, 60], [116, 24, 84], [186, 20, 40], [254, 27, 70]].forEach(([x, k, h]) => schraube(s, x, 14, k, h)); } },
  { t: 'mit Norm', gut: true, z: (s) => { [50, 118, 186, 254].forEach((x) => schraube(s, x, 14, 20, 70)); } }, 140);

/** Vier Bereiche mit Nutzen. */
const BER = ['E', 'I', 'F', 'V'];
const BNAME: Record<string, [string, string, string]> = {
  E: ['Entwicklung', 'nutzt genormte Teile', 'in der Entwicklung'], I: ['Austausch', 'Firmen verstehen sich', 'im Informations- und Warenaustausch'],
  F: ['Fertigung', 'genau genug, richtige Güte', 'in der Fertigung'], V: ['Verwaltung', 'Büro, Formulare, Abläufe', 'in der Verwaltung'],
};
const bereiche = (an: string[] = []): Bild => bild(210, 'Vier Bereiche der Normung im Betrieb', (s) => BER.forEach((b, i) => {
  const x = 12 + (i % 2) * 312, y = 12 + Math.floor(i / 2) * 98, a = an.includes(b);
  kasten(s, x, y, 304, 88, a ? TON : '#fff', { rx: 8, stroke: a ? TONRAND : C.GRAU });
  mitte(s, x + 152, y + 38, BNAME[b][0], { 'font-size': 22, 'font-weight': 700 }); mitte(s, x + 152, y + 68, BNAME[b][1], { fill: C.GRAU });
}));
/** Stichwort zu jedem Fall aus aufgaben.ts, erkannt an einem Wort daraus. */
const STICH: [string, string, string][] = [
  ['Passfeder', 'eine genormte Passfeder statt einer eigenen', 'Die Werkstatt spart hier auch, aber der Entscheid fällt beim Konstruieren'],
  ['Normteile ein', 'Normteile einbauen und Erfahrung nutzen', 'Eingebaut wird zwar in der Montage. Die Wahl des Teils trifft aber das Konstruktionsteam'],
  ['Italien', 'eine fremde Firma versteht die Zeichnung', 'Es geht nicht um das Herstellen, sondern um die Verständigung zwischen zwei Firmen'],
  ['Japan', 'Ware aus einem anderen Land passt', 'Es geht nicht um das Schneiden des Gewindes, sondern um Ware, die man über Grenzen tauscht'],
  ['Toleranz', 'nur so genau fertigen wie nötig', 'Die Toleranz steht auf der Zeichnung. Den Nutzen hat aber die Werkstatt beim Herstellen'],
  ['Prüfbedingungen', 'Werkstoff und Prüfung sichern die Güte', 'Es geht nicht um Papier im Büro, sondern um die Güte der gefertigten Teile'],
  ['Formulare', 'gleiche Formulare in der ganzen Firma', 'Formulare enthalten zwar Informationen. Sie bleiben aber im Büro der eigenen Firma'],
  ['Bestellung', 'ein fester Ablauf im Büro', 'Eine Bestellung geht zwar nach aussen. Geregelt ist hier aber der Ablauf im eigenen Büro'],
];
const stich = (fall: string) => STICH.find(([w]) => fall.includes(w))!;

const kette = (n: number): Bild => bild(210, 'Weg einer Norm: ISO, EN, SN', (s) => [['ISO', 'weltweit'], ['EN', 'Europa'], ['SN', 'Schweiz']].forEach(([a, b], i) => {
  const x = 14 + i * 214, da = i < n;
  kasten(s, x, 50, 184, 108, da ? TON : '#fff', { rx: 8, stroke: da ? TONRAND : C.GRAU });
  mitte(s, x + 92, 104, a, { 'font-size': 38, 'font-weight': 700 }); mitte(s, x + 92, 138, b, { fill: C.GRAU, 'font-size': 20 });
  if (i < 2) { line(s, x + 187, 104, x + 206, 104, { 'stroke-width': 3 }); s.append(el('path', { d: `M${x + 212},104 l-12,-7 v14 z`, fill: C.INK })); }
}));
const SNX = (an: number[]) => tabelle('SN, SNR, SNG', ['Kürzel', 'legt etwas fest?', 'gilt'], [['SN (Norm)', 'ja', 'bis zur Überarbeitung'], ['SNR (Regel)', 'ja', 'beschränkte Zeit'], ['SNG (Guideline)', 'nein, erklärt nur', '–']], [24, 210, 420], an, 46);
const ce: Bild = paar(
  { t: 'EU-Binnenmarkt', gut: true, z: (s) => { kasten(s, 60, 14, 184, 84, '#eef2f7'); mitte(s, 152, 70, 'CE', { 'font-size': 42, 'font-weight': 700 }); mitte(s, 152, 124, 'Zeichen verlangt'); } },
  { t: 'Schweiz', z: (s) => { kasten(s, 60, 14, 184, 84, '#eef2f7'); mitte(s, 152, 64, 'ohne CE', { 'font-size': 24 }); mitte(s, 152, 124, 'grundsätzlich nicht verlangt', { 'font-size': 18 }); } }, 140);

// ---------- Grundanforderungen (zg6): links der Fall, rechts richtig ----------
/** Welle mit Fase von der Seite, mit Kante an der Fase. */
const welle = (s: S, lang?: string, fase?: string) => {
  kante(s, 'M50,60 H222 L236,74 V106 L222,120 H50 Z'); line(s, 222, 60, 222, 120, { 'stroke-width': 2.6 }); mittellinie(s, 36, 90, 250, 90);
  if (lang) massW(s, 50, 236, 26, lang, 60, 74); if (fase) massW(s, 50, 222, 160, fase, 120);
};
const strichBox = (s: S, x: number, y: number, w: number, z: string[]) => z.forEach((t, i) => wort(s, x + w / 2, y + i * 24, t, { 'text-anchor': 'middle' }));
const AF: Record<string, { name: string; frage: string; regel: string; gut: string; nicht: string; b: [(s: S) => void, (s: S) => void] }> = {
  eindeutig: {
    name: 'eindeutig und klar', frage: 'Das Mass steht da. Trotzdem messen zwei Personen verschieden', regel: 'Für jede Anforderung darf es nur eine einzige Deutung geben',
    gut: 'Die Masshilfslinien zeigen klar, von wo bis wo das Mass gilt', nicht: '«vollständig» passt nicht: Es fehlt kein Mass. Es ist nur nicht klar, bis wohin es geht',
    b: [(s) => { welle(s, '60 ?', '60 ?'); }, (s) => welle(s, '60')],
  },
  vollstaendig: {
    name: 'vollständig', frage: 'Ein nötiges Mass fehlt ganz', regel: 'Alles zum Herstellen und Prüfen muss auf der Zeichnung oder in der Dokumentation stehen',
    gut: 'Mit der Länge kann die Werkstatt das Teil herstellen und prüfen', nicht: '«eindeutig und klar» passt nicht: Dort steht eine Angabe, man kann sie aber verschieden verstehen. Hier steht gar keine',
    b: [(s) => { welle(s); mitte(s, 145, 40, 'Länge?', { fill: ROT, 'font-weight': 700 }); }, (s) => welle(s, '60')],
  },
  sprache: {
    name: 'sprachunabhängig', frage: 'Ein Satz ersetzt die Zeichnung', regel: 'Text gehört ins Schriftfeld oder dorthin, wo man etwas nicht zeichnen kann',
    gut: 'Die gezeichnete Nut versteht jeder, egal in welcher Sprache', nicht: '«vollständig» passt nicht: Die Angabe ist da, aber als Text statt als Zeichnung',
    b: [(s) => { kante(s, 'M40,20 H264 V70 H40 Z'); strichBox(s, 0, 104, 304, ['«In der Mitte ist eine Nut,', 'etwa 10 breit und tief …»']); }, (s) => { kante(s, 'M40,50 H126 V84 H178 V50 H264 V130 H40 Z'); massW(s, 126, 178, 26, '10', 50); }],
  },
  interpretierbar: {
    name: 'interpretierbar', frage: 'Die Zeichnung ist von 2015, die benutzte Norm von 2024', regel: 'Es gilt die Ausgabe der Norm, die beim Erstellen der Zeichnung die neueste war',
    gut: 'Zeichnung und Normausgabe gehören zur gleichen Zeit', nicht: '«rückverfolgbar» passt nicht: Dort geht es um Änderungen an der Zeichnung, nicht um die Ausgabe der Norm',
    b: [(s) => zeit(s, 'Norm 2024', 236), (s) => zeit(s, 'Norm, Stand 2015', 76)],
  },
  rueck: {
    name: 'rückverfolgbar', frage: 'Ein Mass wurde geändert, aber niemand sieht das', regel: 'Freigabe und jede Änderung müssen eindeutig dokumentiert sein',
    gut: 'Der Eintrag zeigt, was geändert wurde und wann', nicht: '«eindeutig und klar» passt nicht: Das neue Mass selbst ist klar. Es fehlt die Spur der Änderung',
    b: [(s) => aend(s, ''), (s) => aend(s, 'B: 60 → 62, mit Datum')],
  },
};
function zeit(s: S, norm: string, x: number) {
  line(s, 20, 90, 290, 90, { 'stroke-width': 2.5 }); for (const [q, t] of [[76, '2015'], [236, '2024']] as const) { line(s, q, 82, q, 98, { 'stroke-width': 2.5 }); mitte(s, q, 122, t); }
  mitte(s, 76, 66, 'Zeichnung', { 'font-weight': 700 }); mitte(s, x === 76 ? 90 : x, x === 76 ? 40 : 66, norm, { fill: C.L, 'font-weight': 700 });
}
function aend(s: S, t: string) {
  kante(s, 'M50,60 H250 V94 H50 Z'); massW(s, 50, 250, 30, '62', 60); kasten(s, 30, 116, 244, 34, t ? TON : '#fff', { 'stroke-width': 1.2 }); mitte(s, 152, 139, t || 'Änderungen: leer', { 'font-size': 18, ...(t ? {} : { fill: ROT }) });
}
const nurFall = (a: string): Bild => bild(190, 'Was ist passiert?', (s) => { const g = el('g', { transform: 'translate(168,10)', 'data-mid': s.getAttribute('data-mid')! }) as unknown as S; s.append(g); AF[a].b[0](g); });
const ANFORD = (an: string[]) => tabelle('Grundanforderungen', ['Anforderung', 'heisst'], [
  ['eindeutig und klar', 'nur eine Deutung'], ['vollständig', 'nichts fehlt'], ['sprachunabhängig', 'zeichnen statt beschreiben'], ['interpretierbar', 'Normausgabe der Zeichnungszeit'], ['rückverfolgbar', 'Änderungen sind dokumentiert'],
], [24, 270], an.map((x) => Object.keys(AF).indexOf(x)));

export const NORMUNG: SchrittMap = {
  zg1: () => E([
    ['Zerlege jedes Kürzel in seine Buchstaben. Frag zuerst: Ist die Stelle deutsch, international oder schweizerisch?', kuerzel('DIN', ['?', '?', '?'])],
    ['a) D = Deutsches, I = Institut, N = Normung. Also: <b>Deutsches Institut für Normung</b>. Das I steht nicht für «Informationszentrum». Und «Normteile» wäre zu eng: Das DIN normt alles Mögliche.', kuerzel('DIN', ['Deutsches', 'Institut', '(für) Normung'])],
    ['b) Weltweit arbeitet die ISO: <b>Internationale Organisation für Normung</b>. Englisch heisst sie International Organization for Standardization. Im Kürzel sind O und S vertauscht.', kuerzel('ISO', ['International', 'Standardization', 'Organization'])],
    ['c) S = Schweizerische, N = Normen, V = Vereinigung. Also: <b>Schweizerische Normen-Vereinigung</b>. Das V verleitet zu «Verband» oder «Verwaltung». Die SNV ist aber eine Vereinigung mit Mitgliedern, kein Amt.', kuerzel('SNV', ['Schweizerische', 'Normen', 'Vereinigung'])],
    ['Kontrolle: Vergleiche die Art der Stelle. DIN ist ein <b>Institut</b>, ISO eine <b>Organisation</b>, SNV eine <b>Vereinigung</b>. Kein Wort kommt doppelt vor.',
      tabelle('Drei Normenstellen', ['Kürzel', 'Art', 'Gebiet'], [['DIN', 'Institut', 'Deutschland'], ['ISO', 'Organisation', 'weltweit'], ['SNV', 'Vereinigung', 'Schweiz']], [24, 170, 400], [0, 1, 2], 46)],
  ]),
  zg2: () => E([
    ['Stell bei jeder Frage zwei Dinge fest: Welche Ebene (Welt, Europa, Schweiz)? Welches Gebiet (allgemein, Elektrotechnik, Telekom)?', wer([], [[1, 0], [2, 0], [0, 1]])],
    ['a) Europäische Normen sind die Zeile «Europa». Maschinenbau gehört zu «allgemein». Dort steht <b>CEN</b>. CENELEC ist auch europäisch, macht aber die Elektrotechnik.', wer([[1, 0]], [[2, 0], [0, 1]])],
    ['b) ISO und CEN stehen in der Spalte «allgemein». Geh dort in die Zeile «Schweiz»: <b>SNV</b>. Electrosuisse steht eine Spalte weiter und betreut IEC und CENELEC.', wer([[2, 0]], [[0, 1]], 0)],
    ['c) Weltweit und Elektrotechnik: oberste Zeile, mittlere Spalte. Das ist die <b>IEC</b>. Die ISO arbeitet auch weltweit, überlässt die Elektrotechnik aber der IEC.', wer([[0, 1]])],
    ['Merke die Spalten: Jede Schweizer Stelle betreut genau die zwei Organisationen über ihr. «ELEC» im Namen verrät die Elektrotechnik.', wer([[0, 1], [1, 1], [2, 1]], [], 1)],
  ]),
  zg3: (p) => {
    const z = [...p.ja, p.nein[0]] as string[];
    const liste = (n: number): Bild => bild(26 + 4 * 46, 'Ziel oder kein Ziel?', (s) => z.forEach((t, i) => {
      const y = 14 + i * 46; kasten(s, 12, y, 616, 40, n > i && i === 3 ? TON : '#fff', { rx: 6, 'stroke-width': 1.2 }); txt(s, 62, y + 26, t, { 'font-size': 19 }); if (n > i) marke(s, 36, y + 20, i < 3); else mitte(s, 36, y + 27, '?', { fill: C.L, 'font-weight': 700 });
    }));
    return E([
      ['Stell dir vor, jede Firma baut eigene Schrauben. Bei jeder Maschine sucht man wieder eine neue Lösung. Was ändert eine Norm daran?', ordnung],
      ['a) Man löst die Aufgabe einmal gut. Alle benutzen das Ergebnis immer wieder: <b>Einmalige Lösung für einen Vorgang, der sich wiederholt</b>.', bild(170, 'Einmal lösen, oft benutzen', (s) => {
        kasten(s, 20, 50, 190, 70, TON, { rx: 8, stroke: TONRAND }); mitte(s, 115, 92, '1 Lösung', { 'font-size': 22, 'font-weight': 700 });
        for (let i = 0; i < 4; i++) { const y = 24 + i * 38; line(s, 210, 85, 330, y, { 'stroke-width': 1.6 }); kasten(s, 330, y - 15, 280, 30, '#fff', { rx: 5, 'stroke-width': 1.2 }); mitte(s, 470, y + 6, `Anwendung ${i + 1}`); }
      })],
      ['a) «Für immer unverändert» stimmt nicht: Normen werden überarbeitet. Ein «Gesetz des Staates» sind sie auch nicht. Gesetze können aber auf Normen verweisen.', bild(150, 'Eine Norm wird überarbeitet', (s) => ['Ausgabe 1', 'Ausgabe 2', 'Ausgabe 3'].forEach((t, i) => {
        kasten(s, 20 + i * 210, 34, 170, 70, i === 2 ? TON : '#f3f5f7', { rx: 6 }); mitte(s, 105 + i * 210, 76, t, { 'font-weight': i === 2 ? 700 : 400, 'font-size': 20 }); if (i < 2) mitte(s, 210 + i * 210, 78, '→', { 'font-size': 26 }); else mitte(s, 525, 132, 'gilt jetzt', { fill: C.GRAU });
      }))],
      ['b) Gesucht ist die Aussage, die <b>nicht</b> passt. Prüfe jede: Macht sie etwas einheitlicher, einfacher oder sicherer? Diese drei tun das.', liste(3)],
      [`b) Übrig bleibt <b>«${p.nein[0]}»</b>. ${p.nein[1]}`, liste(4)],
    ]);
  },
  zg4: (p) => {
    const t = (k: string, b: string, fall: string): [string, Bild][] => [
      [`${k}) Das Stichwort im Fall ist: ${stich(fall)[1]}. Den Nutzen hat der gelbe Bereich. Antwort: <b>${BNAME[b][2]}</b>.`, bereiche([b])],
    ];
    return E([
      ['Frag bei jedem Fall: Wer hat hier den Nutzen? Das Konstruktionsbüro, zwei Firmen miteinander, die Werkstatt oder das Büro?', bereiche()],
      ...t('a', p.a, p.fa),
      [`a) Vorsicht: ${stich(p.fa)[2]}.`, tabelle('Fall a', ['Frage', 'Antwort'], [['Stichwort', stich(p.fa)[1]], ['Bereich', BNAME[p.a][0]]], [24, 160], [1], 50)],
      ...t('b', p.b, p.fb),
      [`b) Vorsicht: ${stich(p.fb)[2]}.`, tabelle('Fall b', ['Frage', 'Antwort'], [['Stichwort', stich(p.fb)[1]], ['Bereich', BNAME[p.b][0]]], [24, 160], [1], 50)],
    ]);
  },
  zg5: () => E([
    ['Lies «SN EN ISO» von hinten nach vorne. Hinten steht, woher die Norm kommt. Davor steht, wer sie übernommen hat.', kette(0)],
    ['a) Die ISO hat die Norm weltweit gemacht. Europa übernimmt sie als EN, die Schweiz als SN. Antwort: <b>ISO-Norm, als EN und als SN übernommen</b>. Umgekehrt («Schweizer Norm, später von ISO übernommen») läuft der Weg nicht.', kette(3)],
    ['b) Zwei Merkmale sind verlangt: Die Publikation legt etwas fest (normativ). Und sie gilt nur beschränkte Zeit. Vergleiche die drei Schweizer Publikationen.', SNX([])],
    ['b) Nur eine Zeile erfüllt beides: die <b>Schweizer Regel (SNR)</b>. Die SN ist auch normativ, aber nicht befristet. Die SNG erklärt nur und legt nichts fest.', SNX([1])],
    ['c) Das CE-Zeichen ist wie ein Reisepass für den EU-Binnenmarkt. Die Schweiz ist nicht in der EU. Antwort: <b>Nein, grundsätzlich nicht</b>. Mit genormten Teilen hat das Zeichen nichts zu tun.', ce],
  ]),
  zg6: (p) => {
    const a = AF[p.a];
    return E([
      ['Lies den Fall und frag: Was genau geht schief? Gibt es zwei Deutungen, fehlt etwas, ist zu viel Text, stimmt die Norm nicht oder fehlt eine Spur?', nurFall(p.a)],
      [`Das Problem: ${a.frage}.`, paar({ t: 'der Fall', gut: false, z: a.b[0] }, { t: 'was wäre richtig?', z: (s) => mitte(s, 152, 100, '?', { 'font-size': 60, fill: C.L, 'font-weight': 700 }) }, 172)],
      [`Die Regel dazu: ${a.regel}. Verletzt ist also <b>«${a.name}»</b>.`, ANFORD([p.a])],
      [`So wäre es richtig: ${a.gut}.`, paar({ t: 'der Fall', gut: false, z: a.b[0] }, { t: 'richtig', gut: true, z: a.b[1] }, 172)],
      [`${a.nicht}.`, ANFORD([p.a, /«([^»]+)»/.exec(a.nicht)![1] === 'vollständig' ? 'vollstaendig' : /«([^»]+)»/.exec(a.nicht)![1] === 'rückverfolgbar' ? 'rueck' : 'eindeutig'])],
    ]);
  },
};
