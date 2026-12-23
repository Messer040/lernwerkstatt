// Bild-Erklärung Karte «Eintragen und Regeln»: ob7, ob8, ob9, ob11, ob17, ob18, ob24, ob25, ob26, ob29.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, tausche } from '../../../core/schritte';
import { l } from '../../../core/text';
import { feld, massS, massW, nr, paar, ring, schraffur, strich } from '../bemassung/erklaerung-bilder';
import * as B from './bilder';
import { C, absaetze, achse, antworten, bild, el, gruppe, hinweis, kante, klammer, linie, mittig, orange, profilBlock, raReihe, rillen, sym, wort, type Bild, type S } from './erklaerung-bilder';

// ---------- kleine Teile (Feld 304 × 170) ----------
const gewinde = (s: S) => {
  const h = schraffur(s);
  kante(s, 'M24,50 H112 V150 H24 Z', h); kante(s, 'M192,50 H280 V150 H192 Z', h);
  linie(s, 112, 50, 192, 50, 2.6); linie(s, 112, 150, 192, 150, 2.6); linie(s, 101, 50, 101, 150); linie(s, 203, 50, 203, 150);
  achse(s, 152, 40, 152, 160); massW(s, 101, 203, 30, 'M8', 50);
};
const senkung = (s: S) => {
  const h = schraffur(s);
  kante(s, 'M24,40 H90 V96 H116 V150 H24 Z', h); kante(s, 'M280,40 H214 V96 H188 V150 H280 Z', h);
  linie(s, 90, 40, 214, 40, 2.6); linie(s, 90, 96, 214, 96, 2.6); linie(s, 116, 150, 188, 150, 2.6);
  achse(s, 152, 26, 152, 162);
};
const lagersitz = (mitSymbol: boolean) => (s: S) => {
  absaetze(s, 104, [86, 210, 284], [32, 50]);
  massS(s, 72, 136, 46, '⌀30 k6', 86);
  if (mitSymbol) sym(s, 120, 72, 'Ra 0,8', { k: 3.6, fs: 18 });
};
const lesbar = (gut: boolean) => (s: S) => {
  kante(s, 'M100,70 H230 V140 H100 Z');
  if (gut) { sym(s, 150, 70, 'Ra 3,2', { k: 3.6, fs: 18 }); sym(s, 100, 125, 'Ra 3,2', { k: 3.6, fs: 18, dreh: -90 }); }
  else { sym(s, 190, 140, 'Ra 3,2', { k: 2.9, fs: 18, dreh: 180 }); sym(s, 230, 80, 'Ra 3,2', { k: 3.6, fs: 18, dreh: 90 }); }
};
const kopfhoch = (s: S) => { kante(s, 'M20,20 H284 V60 H20 Z'); hinweis(s, 110, 60, 140, 130, 260); sym(s, 166, 130, 'Ra 3,2', { k: 4 }); };
const kopfueber = (s: S) => { kante(s, 'M20,20 H284 V60 H20 Z'); sym(s, 190, 60, 'Ra 3,2', { k: 4, dreh: 180 }); };
const sitzRau = (a: number) => (s: S) => {
  const h = schraffur(s);
  kante(s, 'M30,24 H274 V60 H30 Z', h); mittig(s, 152, 18, 'Lagerring');
  profilBlock(s, 30, 274, 64 + a, a, a > 8 ? 30.5 : 12.2, 150); mittig(s, 152, 136, 'Welle', { fill: C.INK });
};
const dicht = (m: 'C' | 'R') => (s: S) => { rillen(s, 110, 80, m, 140, 140); if (m === 'R') { orange(s, 122, 80, 262, 80, 4); wort(s, 196, 66, 'Öl läuft aus', { fill: C.V }); } else { orange(s, 114, 80, 146, 80, 4); wort(s, 192, 76, 'jede Rille'); wort(s, 192, 98, 'sperrt ab'); } };

/** Sammelangabe mit frei wählbarem Inhalt der Klammer. */
const sammel = (ra: string, inKl: ((s: S, x: number) => void)[], h = 110): Bild => bild(h, 'Sammelangabe', (s) => {
  sym(s, 60, 84, ra, { k: 5, fs: 22 });
  klammer(s, 226, 92, 74, true); inKl.forEach((z, i) => z(s, 250 + i * 150)); klammer(s, 226 + inKl.length * 150 + (inKl.length > 1 ? 10 : 0), 92, 74, false);
});
const klSym = (ra: string) => (s: S, x: number) => sym(s, x, 84, ra, { k: 5, fs: 22 });
const klKreis = (s: S, x: number) => B.symbol(s, x + 20, 84, { art: 'spanlos', k: 5 });

/** Zeichnungsblatt mit Schriftfeld. */
const blattSchriftfeld: Bild = bild(270, 'Zeichnungsblatt mit Schriftfeld', (s) => {
  s.append(el('rect', { x: 40, y: 10, width: 560, height: 250, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
  absaetze(s, 90, [110, 220, 330, 420], [22, 38, 26]);
  s.append(el('rect', { x: 360, y: 200, width: 240, height: 60, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 1.6 })); mittig(s, 480, 237, 'Schriftfeld', { fill: C.INK });
  sym(s, 120, 238, 'Ra 6,3'); klammer(s, 250, 244, 60, true); B.symbol(s, 270, 238, { k: 4.4 }); klammer(s, 306, 244, 60, false);
  s.append(el('rect', { x: 100, y: 176, width: 226, height: 76, fill: 'none', stroke: '#e0b400', 'stroke-width': 4, rx: 6 }));
});

/** Gussteil: fertige Kontur, darüber und darunter die Zugabe. */
const roh = (h: number, z: number, H: string, stufe: 0 | 1 | 2): Bild => bild(270, 'Fertigteil mit Bearbeitungszugabe', (s) => {
  const lage = (y: number) => { s.append(el('rect', { x: 120, y, width: 280, height: 30, fill: '#f8d9c4', stroke: C.V, 'stroke-width': 1.4, 'stroke-dasharray': '7 4' })); mittig(s, 260, y + 21, `Zugabe ${z}`, { fill: C.V }); };
  if (stufe > 0) lage(40);
  if (stufe > 1) lage(190);
  kante(s, 'M120,70 H400 V190 H120 Z'); mittig(s, 260, 136, 'fertig', { fill: C.INK });
  massS(s, 70, 190, 460, String(h), 400);
  if (stufe > 1) massS(s, 40, 220, 530, H, 400);
});

/** 7 Flächen des Bolzens (stufenbolzen in bilder.ts: y = 170). */
const F7: [number, number, number, number][] = [[90, 140, 90, 200], [90, 140, 200, 140], [200, 108, 200, 232], [200, 108, 340, 108], [340, 108, 340, 232], [340, 130, 450, 130], [450, 130, 450, 210]];

export const REGELN: SchrittMap = {
  ob7: (p) => {
    const a = antworten('ob7', p);
    return E([
      ['Teile die Flächen in zwei Gruppen. Auf Funktionsflächen sitzt, gleitet oder dichtet etwas. Dort ist die Rauheit wichtig. Bei allen anderen reicht die Sammelangabe.', paar({ t: 'Gewinde', z: gewinde }, { t: 'Lagersitz', z: lagersitz(false) }, 170)],
      [`a) Die Rauheit im Gewinde kommt vom Gewindebohrer. Man bestimmt sie nicht einzeln. Darum: ${a[0]}. Gewinde stehen im Normen-Auszug auf der Liste «ohne Symbol».`, bild(180, 'Gewinde M8 im Schnitt', (s) => gruppe(s, 160, 5, gewinde))],
      [`b) In der Senkung liegt nur der Schraubenkopf auf. Dafür genügt die normale Rauheit. Also auch hier: ${a[1]}.`, bild(180, 'Senkung für eine Zylinderschraube', (s) => gruppe(s, 160, 5, senkung))],
      [`c) Auf ⌀30 k6 sitzt ein Lager fest. Raue Spitzen werden beim Fügen flach gedrückt, dann sitzt es lose. Diese Fläche hat eine Funktion: ${a[2]}.`, bild(180, 'Lagersitz mit Oberflächensymbol', (s) => gruppe(s, 160, 5, lagersitz(true)))],
      [`d) Symbole liest man wie Masszahlen: ${a[3]}. Du schaust von vorn auf das Blatt oder von seiner rechten Seite her. Von oben oder von links musst du nie lesen.`, paar({ t: 'unten, rechts', gut: true, z: lesbar(true) }, { t: 'oben, links', gut: false, z: lesbar(false) }, 180)],
    ]);
  },
  ob8: () => {
    const b: Bild = () => B.bolzen();
    return E([
      ['Es gibt zwei Orte mit Angaben: am Teil und bei der Sammelangabe. Eine Fläche hat entweder ihr eigenes Symbol, oder es gilt die Sammelangabe.', ring(ring(b, 536, 32, 60, 30), 440, 228, 124, 36)],
      ['a) Such die Gewinde M12. Dort steht kein Symbol, und das ist richtig so. Gewinde bekommen ohne besondere Anforderung keines. Die Aussage ist <b>falsch</b>.', hebe(feld(b, [50, 96, 90, 68], [340, 96, 90, 68]), 'M12')],
      ['b) Eine Fase bricht nur die scharfe Kante. Auf ihr sitzt nichts. Ohne besondere Anforderung braucht sie kein Symbol. Die Aussage ist <b>wahr</b>.', bild(200, 'Bolzenende mit Fase', (s) => {
        kante(s, 'M120,50 H420 L450,80 V140 L420,170 H120 Z'); linie(s, 420, 50, 420, 170, 2.6); linie(s, 240, 66, 436, 66); linie(s, 240, 154, 436, 154); linie(s, 240, 50, 240, 170, 2.6);
        achse(s, 104, 110, 470, 110); s.append(el('path', { d: 'M420,50 L450,80 M450,140 L420,170', stroke: '#e0b400', 'stroke-width': 8, opacity: 0.8 })); wort(s, 470, 62, 'Fase');
      })],
      ['c) Der Mantel zwischen den Gewinden hat kein eigenes Symbol. Also gilt für ihn Ra 12,5. Das gleiche gilt für alle anderen Flächen ohne Symbol. Die Aussage ist <b>wahr</b>.', strich(hebe(b, /12,5/), [140, 96, 340, 96], [140, 164, 340, 164])],
      ['d) Ein einzelner Ra-Wert ist eine Obergrenze. Alles links davon ist erlaubt. Ra 3,2 ist feiner als Ra 6,3. Die Aussage ist <b>wahr</b>.', raReihe(0.025, 6.3, 'erlaubt bei Ra 6,3', 3.2, 'Ra 3,2')],
      ['Kontrolle der Sammelangabe: In der Klammer steht Ra 6,3. Am Teil kommt genau dieses eine Symbol vor. Klammer und Zeichnung passen zusammen.', hebe(b, /6,3/)],
    ]);
  },
  ob9: (p) => {
    const a = antworten('ob9', p);
    return E([
      ['Frag bei jeder Fläche: Was muss sie können? Je mehr sie leisten muss, desto feiner. Jede Stufe feiner kostet aber mehr Zeit.', raReihe(0.025, 50, 'alle Ra-Stufen')],
      ['a) Auf dem Lagersitz sitzt der Ring fest. Bei hohen Spitzen berühren sich nur wenige Punkte. Sie drücken sich flach, dann wird die Passung lose.', paar({ t: 'zu rau', gut: false, z: sitzRau(20) }, { t: 'fein', gut: true, z: sitzRau(3) }, 160)],
      [`a) Darum gehört der Lagersitz auf die feine Seite: ${a[0]}. Ra 6,3 bis 12,5 wäre rund 16-mal rauer.`, raReihe(0.4, 0.8, 'Lagersitz')],
      [`b) Die Sichtfläche des Rahmens berührt nichts. Gesägt ist gut genug: ${a[1]}. Ra 1,6 bis 3,2 wäre schön, aber unnötig teuer.`, raReihe(12.5, 25, 'gesägt, ohne Funktion')],
      ['c) Eine Dichtfläche muss mittelfein sein. Wichtiger ist die Richtung der Rillen. Rillen wie Speichen (R) sind kleine Kanäle nach aussen.', paar({ t: 'Rillen R', gut: false, z: dicht('R') }, { t: 'Rillen C', gut: true, z: dicht('C') }, 165)],
      [`c) Kreisförmige Rillen (C) sperren den Weg ab. Also ${a[2]}. Ra 25 bis 50 wäre auch mit C zu grob, die Dichtung füllt so tiefe Täler nicht.`, raReihe(1.6, 3.2, 'Dichtfläche, Rillen C')],
    ]);
  },
  ob11: (p) => {
    const b: Bild = () => B.halter(), a = antworten('ob11', p), q = (i: number) => a[i - 1].replace(/<\/?b>/g, '');
    const plattes = (o: (s: S) => void) => (s: S) => { kante(s, 'M20,46 H284 V158 H20 Z'); achse(s, 8, 102, 296, 102); o(s); };
    return E([
      ['Lies zuerst den Text. Roh bleiben Ober- und Unterseite. Der Zapfen wird bearbeitet. Die Bohrung wird nur gebohrt. Dann prüfst du jede Nummer: Fläche, Spitze, Leserichtung, Art.', b],
      [`<b>Nummer 1:</b> Der Zapfen ⌀20 h6 wird gedreht und geschliffen, also Querstrich. Die Spitze zeigt von aussen auf seine Verlängerung. Du liest es von unten. Es ist <b>${q(1)}</b>.`, nr(b, 1)],
      [`<b>Nummer 2:</b> Die Spitze steht auf der Mittellinie. Eine Mittellinie ist keine Fläche. Dort kann man nichts bearbeiten. Regel: <b>${q(2)}</b>.`, paar({ t: 'Mittellinie', gut: false, z: plattes((s) => sym(s, 100, 102, 'Ra 3,2', { k: 3.8 })) }, { t: 'Fläche', gut: true, z: plattes((s) => sym(s, 100, 46, 'Ra 3,2', { k: 3.8 })) }, 160)],
      [`<b>Nummer 3:</b> Die Bohrung wird nur gebohrt. Der Bohrer bestimmt die Rauheit. Regel: <b>${q(3)}</b>.`, ring(nr(b, 3), 356, 144, 28)],
      [`<b>Nummer 4:</b> Die Oberseite bleibt roh. Der Kreis verbietet Materialabtrag. Die Spitze zeigt von aussen auf die Fläche. Es ist <b>${q(4)}</b>.`, strich(nr(b, 4), [148, 64, 468, 64])],
      [`<b>Nummer 5:</b> Die Schrift steht auf dem Kopf. Unten am Teil hilft eine Hinweislinie mit Pfeil. So bleibt das Symbol aufrecht. Regel: <b>${q(5)}</b>.`, paar({ t: 'auf dem Kopf', gut: false, z: kopfueber }, { t: 'Hinweislinie', gut: true, z: kopfhoch }, 160)],
      [`<b>Nummer 6:</b> Die Unterseite bleibt roh, das Symbol hat aber einen Querstrich. Regel: <b>${q(6)}</b>. Zusätzlich liegt das Symbol im Material, die Spitze zeigt von innen.`, strich(nr(b, 6), [148, 224, 468, 224])],
      [`<b>Nummer 7:</b> In der Klammer stehen alle Symbole, die am Teil abweichen. Richtig eingetragen sind 1 (Ra 0,8) und 4 (Kreis). Der Kreis fehlt: <b>${q(7)}</b>. So wäre es richtig.`, sammel('Ra 3,2', [klSym('Ra 0,8'), klKreis])],
    ]);
  },
  ob17: (p) => {
    const h = p.h as number, z = p.z as number, H = h + 2 * z, a = antworten('ob17', p), b: Bild = () => B.gussteil(h, String(z));
    return E([
      [gegGes(`fertige Höhe ${h}; Zugabe ${z} an Ober- und Unterseite`, 'a) Höhe des Rohteils, b) Einheit, c) wann angeben'), b],
      [`Such die Zahl links vom Dreieck: ${z}. So viel Material steht vor dem Bearbeiten noch auf der Fläche. Das Symbol kommt zweimal vor, oben und unten.`, hebe(b, String(z))],
      ['Das Rohteil ist grösser als das fertige Teil. Oben kommt eine Schicht dazu. Unten kommt noch eine dazu. Darum steht in der Formel 2 mal die Zugabe.', roh(h, z, '?', 2)],
      [`a) Einsetzen: ${l(`${h} + 2 · ${z}`)} = ${h} + ${2 * z} = <b>${H} mm</b>.`, mitZeilen(tausche(roh(h, z, '?', 2), ['?', String(H)]), [`Rohmass = ${h} + 2 · ${z} = ${H} mm`], { resultat: true })],
      [`Kontrolle rückwärts: Du fräst oben ${z} weg und unten ${z}. ${H} − ${z} − ${z} = ${h} mm. Das ist die fertige Höhe.`, roh(h, z, '', 0)],
      [`b) Die Zugabe ist eine Länge wie jedes andere Mass: ${a[1]}. ${z} µm wären dünner als die Rauheit der Gusshaut. Das gibt keinen Sinn.`, hebe(b, String(z), String(h))],
      [`c) Meist plant die Werkstatt die Zugabe selbst. In dieser Zeichnung steht aber Rohteil und Fertigteil zusammen. Darum gibt man sie an, ${a[2]}.`, paar({ t: 'Stufe 1: Guss', z: (s) => { kante(s, 'M50,24 H254 V146 H50 Z', '#e3e6ea'); mittig(s, 152, 92, String(H), { fill: C.L }); } }, { t: 'Stufe 2: gefräst', z: (s) => { s.append(el('rect', { x: 50, y: 24, width: 204, height: 122, fill: 'none', stroke: C.V, 'stroke-dasharray': '7 4' })); kante(s, 'M50,44 H254 V126 H50 Z'); mittig(s, 152, 92, String(h), { fill: C.L }); } }, 160)],
    ]);
  },
  ob18: (p) => {
    const a = antworten('ob18', p);
    const ansichten = (zwei: boolean) => (s: S) => { absaetze(s, 100, [20, 84, 160], [20, 34]); s.append(el('circle', { cx: 222, cy: 100, r: 34, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.6 })); achse(s, 178, 100, 266, 100); achse(s, 222, 54, 222, 146); sym(s, 98, 66, 'Ra 0,8', { k: 3 }); if (zwei) sym(s, 222, 66, 'Ra 0,8', { k: 2.2, fs: 18 }); };
    return E([
      ['Denk an die Regeln für Masse. Ein Mass zeigt klar auf sein Element, steht nur einmal und ist von unten oder rechts lesbar. Symbole folgen den gleichen Regeln.', bild(190, 'Welle mit mehreren bearbeiteten Flächen', (s) => { absaetze(s, 100, [80, 220, 400, 540], [30, 56, 38]); massS(s, 70, 130, 46, '⌀20', 80); })],
      [`a) Masslinie und Toleranzrahmen gehören eindeutig zu einer Fläche. Dort darf das Symbol auch sitzen: ${a[0]}. Eine Mittellinie gehört zu keiner Fläche, darum nie dorthin.`, () => B.anMassUndRahmen('⌀20 H7', 'Ra 0,8', 'Ra 3,2')],
      [`b) Steht die Angabe zweimal da, vergisst man beim Ändern leicht eine. Darum: ${a[1]}.`, paar({ t: 'zweimal', gut: false, z: ansichten(true) }, { t: 'einmal', gut: true, z: ansichten(false) }, 160)],
      [`c) Eine lange Angabe viermal braucht viel Platz. Erlaubt ist eine Abkürzung: ${a[2]}. Nur «Ra …» ohne Symbol reicht nie, man wüsste nicht, ob Material weg muss.`, bild(240, 'Abgekürzte Angabe mit Erklärung', (s) => {
        kante(s, 'M70,60 H230 V90 H370 V60 H530 V130 H70 Z');
        const kurz = (x: number, y: number) => B.symbol(s, x, y, { art: 'spanend', ra: 'x', k: 4.4, fs: 21, w: 6 });
        kurz(130, 60); kurz(285, 90); kurz(430, 60); kurz(130, 210); wort(s, 192, 200, '=', { fill: C.INK });
        B.symbol(s, 240, 210, { art: 'spanend', verf: 'geschliffen', ra: 'Ra 0,8', k: 4.4, fs: 19, w: 24 });
      })],
      [`d) Die Chromschicht verändert die Oberfläche. Wichtig ist, was am Schluss aussen ist. Darum gilt Ra 0,8 ${a[3]}, wenn nichts anderes steht.`, bild(200, 'Schicht auf dem Grundwerkstoff', (s) => {
        kante(s, 'M120,110 H480 V180 H120 Z', schraffur(s)); s.append(el('rect', { x: 120, y: 88, width: 360, height: 22, fill: '#a9cbee', stroke: C.INK, 'stroke-width': 1.6 }));
        sym(s, 200, 88, 'Ra 0,8'); wort(s, 494, 106, 'Chrom'); wort(s, 494, 150, 'Stahl');
      })],
      [`e) Die Sammelangabe gilt für das ganze Teil. Sie steht deshalb nicht an einer Fläche, sondern ${a[4]}. Dort sucht man allgemeine Angaben zuerst.`, blattSchriftfeld],
    ]);
  },
  ob24: (p) => {
    const ra = p.ra as [string, string, string], a = antworten('ob24', p), b: Bild = () => B.stufenbolzen(ra), z = ra[2].slice(3);
    return E([
      ['Lies in zwei Schritten. Erstens: Welche Flächen haben ein eigenes Symbol? Zweitens: Was steht beim Schriftfeld für alle anderen?', b],
      [`a) Schau auf Fläche A, den dicken Mantel. Kein Symbol berührt sie. Also gilt die Angabe beim Schriftfeld: Ra <b>${z} µm</b>.`, hebe(strich(nr(b, 'A'), [200, 108, 340, 108], [200, 232, 340, 232]), new RegExp(z))],
      ['b) Zähle alle Flächen: 3 Mantelflächen, 2 ebene Schultern an den Absätzen, 2 Stirnflächen. Das sind 3 + 2 + 2 = 7. Oben und unten ist derselbe Mantel, nur einmal zählen.', strich(b, ...F7)],
      [`b) Zwei davon haben ein eigenes Symbol: der rechte Mantel (${ra[0]}) und die rechte Stirnfläche (${ra[1]}). Es bleiben 7 − 2 = <b>5 Flächen</b>.`, mitZeilen(() => B.stufenbolzen(ra, true), ['7 − 2 = 5 Flächen'], { resultat: true })],
      ['Kontrolle: Zähle die blauen Nummern im Bild. 1 Stirnfläche, 2 Mantel, 3 Schulter, 4 Mantel, 5 Schulter. Das sind auch 5.', nr(() => B.stufenbolzen(ra, true), 1, 2, 3, 4, 5)],
      [`c) Das leere Zeichen in der Klammer ist ein Hinweis: ${a[2]}. «Achtung, schau in die Zeichnung.» Es ist keine Angabe für eine Fläche, also auch kein «Verfahren frei».`, ring(b, 372, 318, 46, 40)],
      [`d) Statt des leeren Zeichens darfst du die Ausnahmen selbst hinschreiben: ${a[3]}. ${ra[2]} gehört nicht hinein. Das ist die Regel und steht schon vor der Klammer.`, sammel(ra[2], [klSym(ra[0]), klSym(ra[1])])],
    ]);
  },
  ob25: (p) => {
    const w = p.w as [string, string, string], a = antworten('ob25', p), b: Bild = () => B.abgekuerzt(...w), wert = (t: string) => new RegExp(`${t.slice(0, 2)}\\s+${t.slice(3)}$`);
    return E([
      ['Der Buchstabe am Symbol ist nur ein Platzhalter. Was er bedeutet, steht unten in der Erklärung. Du liest also immer hin und her: Fläche, Buchstabe, Erklärung.', feld(b, [30, 276, 580, 90])],
      [`a) Am Nutgrund steht y. In der Erklärung ist y = ${w[1]}. Der Nutgrund braucht höchstens ${a[0]}. ${w[0]} gehört zu x, also zu den zwei Flächen oben.`, hebe(strich(b, [230, 134, 370, 134]), 'y', wert(w[1]))],
      [`b) An der linken Seite steht gar nichts. Ohne eigenes Symbol gilt die Sammelangabe ganz unten: ${a[1]}.`, hebe(strich(b, [70, 90, 70, 200]), wert(w[2]))],
      [`c) Mach eine Kontrolle wie mit einer Checkliste: x ist erklärt, y ist erklärt. Für z an der Unterseite fehlt die Zeile. Der Fehler: ${a[2]}.`, hebe(ring(b, 360, 244, 40, 34), 'z')],
      ['Dass x zweimal vorkommt, ist kein Fehler. Genau dafür ist die Abkürzung da: einmal erklären, mehrmals benutzen.', hebe(b, 'x')],
      [`d) Vergleiche den Platz. Links steht alles, rechts nur ein Buchstabe. Wann lohnt sich die Abkürzung? Antwort: ${a[3]}. Für viele einfache Flächen gibt es schon die Sammelangabe.`, paar({ t: 'lang', z: (s) => { kante(s, 'M20,120 H284 V150 H20 Z'); B.symbol(s, 70, 120, { art: 'spanend', verf: 'geschliffen', ra: w[0], rille: '=', k: 6, fs: 20, w: 19 }); } }, { t: 'kurz', z: (s) => { kante(s, 'M20,120 H284 V150 H20 Z'); B.symbol(s, 130, 120, { art: 'spanend', ra: 'x', k: 6, fs: 22, w: 6 }); } }, 160)],
    ]);
  },
  ob26: () => {
    const b: Bild = () => B.zapfenFehler();
    const ecke = (gut: boolean) => (s: S) => { kante(s, 'M20,10 H150 V142 H20 Z'); achse(s, 8, 112, 166, 112); if (gut) { hinweis(s, 150, 84, 176, 44, 290); sym(s, 192, 44, 'Ra 3,2', { k: 3, fs: 18 }); } else B.symbol(s, 150, 98, { art: 'spanend', ra: 'Ra 3,2', k: 3, fs: 18, w: 20, dreh: -90 }); };
    return E([
      ['Stell bei jeder Nummer drei Fragen. Ist ein Symbol da? Zeigt die Spitze von aussen auf die Fläche? Ist die Fläche noch nicht angegeben?', b],
      ['<b>Nummer 1:</b> Symbol da, Spitze von aussen, Fläche neu. Zudem ist ⌀25 h6 an dieser Stelle bemasst. Also <b>richtig, bleibt so</b>.', strich(nr(b, 1), [150, 150, 330, 150])],
      ['<b>Nummer 2:</b> Der Pfeil zeigt unten auf den Zapfen. Oben und unten ist es aber derselbe runde Mantel. Er hat mit Nummer 1 schon sein Symbol: <b>Fläche schon angegeben</b>.', strich(nr(b, 1, 2), [150, 150, 330, 150], [150, 230, 330, 230])],
      ['<b>Nummer 3:</b> Hier steht nur «Ra 6,3». Es fehlt das Symbol. Niemand weiss, ob Material weg muss oder nicht. Das ist ein <b>Ra-Wert ohne Symbol</b>.', paar({ t: 'nur der Wert', gut: false, z: (s) => { kante(s, 'M40,110 H264 V150 H40 Z'); wort(s, 120, 98, 'Ra 6,3', { fill: C.INK }); } }, { t: 'mit Symbol', gut: true, z: (s) => { kante(s, 'M40,110 H264 V150 H40 Z'); sym(s, 120, 110, 'Ra 6,3', { k: 5, fs: 20 }); } }, 160)],
      ['<b>Nummer 4:</b> Das Dreieck liegt im Material. Bearbeitet wird aber von aussen. Also: <b>Spitze zeigt von innen</b>. Rechts siehst du es richtig, mit einer Hinweislinie.', paar({ t: 'von innen', gut: false, z: ecke(false) }, { t: 'von aussen', gut: true, z: ecke(true) }, 150)],
      ['<b>Nummer 5:</b> Der Pfeil kommt von aussen auf den rechten Mantel. Das Symbol steht aufrecht. Die Fläche hat sonst keines. Also <b>richtig, bleibt so</b>.', strich(nr(b, 5), [390, 244, 500, 244])],
      ['Kontrolle: Welche Flächen haben nach der Korrektur ein Symbol? Zapfen, Bund, rechte Stirnfläche, rechter Mantel. Jede genau einmal. Die übrigen haben Ra 12,5.', strich(b, [150, 150, 330, 150], [330, 114, 390, 114], [390, 136, 500, 136], [500, 136, 500, 244])],
    ]);
  },
  ob29: (p) => {
    const w = p.w as string[], a = antworten('ob29', p), b: Bild = () => B.anMassUndRahmen(w[0], w[1], w[2]), wert = (t: string) => new RegExp(`Ra\\s+${t.slice(3)}$`);
    return E([
      ['Kein Symbol berührt hier direkt eine Fläche. Frag darum: Zu welchem Mass oder Rahmen gehört das Symbol? Und welche Fläche meint dieses Mass oder dieser Rahmen?', b],
      [`a) Dieses Symbol sitzt auf der Masslinie von ${w[0]}. Das Mass gehört zur Bohrung. Also gilt es für ihre Wand: ${a[0]}.`, hebe(strich(b, [230, 160, 230, 240], [310, 160, 310, 240]), wert(w[1]), w[0])],
      [`b) Das andere Symbol sitzt auf dem Toleranzrahmen. Folge der Linie bis zum Pfeil. Er trifft die Oberseite: ${a[1]}.`, hebe(strich(b, [90, 160, 230, 160], [310, 160, 550, 160]), wert(w[2]))],
      [`c) Folge beiden Linien nochmals: Keine führt zur Unterseite. Sie hat kein eigenes Symbol. Dann gilt die Sammelangabe aus dem Text: ${a[2]}.`, strich(b, [90, 240, 230, 240], [310, 240, 550, 240])],
      [`d) Hier ist klar, welche Fläche gemeint ist. Genau das ist die Bedingung: Das Symbol darf so stehen, ${a[3]}. Wie fein die Fläche ist, spielt keine Rolle.`, () => B.anMassUndRahmen(w[0], w[1], w[2], true)],
    ]);
  },
};
