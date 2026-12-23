// Bild-Erklärung zum Paket «Zahnräder und Schneckentrieb» (docs/BILD_ERKLAERUNG.md).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { C, blatt, el, ref, txt } from '../../../core/draw/svg';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { abmass, grenzmasse } from '../zeichnungen-lesen/daten';
import * as B from './raeder-bilder';
import { AB_NAME, AB_WARUM, KEGEL_MARKE, RAEDER_TASKS, RAD_MARKE, blaetter, haerteProbe, haerteZeilen, vertauscht } from './raeder';

const bild = (id: string, p: unknown): Bild => () => RAEDER_TASKS.find((t) => t.id === id)!.draw!(p);
const lsg = (id: string, p: unknown): Bild => () => RAEDER_TASKS.find((t) => t.id === id)!.loesungsbild!(p);
const g3 = (x: number) => `${fmt(x, 3)}°`;

/** Rechtwinkliges Dreieck. a = waagrecht, b = senkrecht, c = lange Seite, w = Winkel unten links. */
const dreieck = (titel: string, a: string, b: string, c: string, w: string): Bild => {
  return () => {
    const s = blatt(270, titel), x = 130, y = 212, X = 500, Y = 70;
    s.append(el('polygon', { points: `${x},${y} ${X},${y} ${X},${Y}`, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }));
    s.append(el('path', { d: `M${X - 16},${y} v-16 h16`, fill: 'none', stroke: C.INK, 'stroke-width': 1.2 }));
    s.append(el('path', { d: `M${x + 96},${y} A96,96 0 0 0 ${x + 89.6},${y - 34.4}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.2, 'marker-end': ref(s, 'D') }));
    txt(s, 30, 34, titel, { 'font-size': 20, 'font-weight': 700 });
    const t = (tx: number, ty: number, v: string, anker = 'middle') => txt(s, tx, ty, v, { 'font-size': 20, 'text-anchor': anker, fill: C.L });
    t((x + X) / 2, y + 28, a); t(X + 10, (y + Y) / 2 + 6, b, 'start'); t((x + X) / 2 - 20, (y + Y) / 2 - 16, c, 'end'); t(x + 106, y - 10, w, 'start');
    return s;
  };
};

export const RAEDER_SCHRITTE: SchrittMap = {
  mzr1: (p: { v: B.KegelV; m: B.KegelMarke[] }) => E([
    ['Das Kegelrad ist im Vollschnitt gezeichnet. Die Achse liegt waagrecht, die Kegelspitze liegt rechts. Schau zuerst, was schraffiert ist.', () => B.kegelrad(p.v, { masse: false })],
    ...p.m.map((n, i): [string, Bild] => [`Stelle ${i + 1}: ${KEGEL_MARKE[n][1]} Das ist: <b>${KEGEL_MARKE[n][0]}</b>.`, () => B.kegelrad(p.v, { masse: false, marken: p.m.slice(0, i + 1), hervor: [n] })]),
    ['Kontrolle: Zahn und Nut sind beide weiss. Der Zahn liegt aussen am Kegel, die Nut innen an der Bohrung.', bild('mzr1', p)],
  ], { falle: 'Die weisse Fläche am Zahn ist kein Loch. Zähne werden längs nur nicht schraffiert.' }),

  mzr2: (p: { v: B.KegelV }) => { const w = B.kegelMasse(p.v), b = bild('mzr2', p), th = w.delta - w.deltaF; return E([
    [gegGes(`m = ${fmt(p.v.m)} mm, z_1 = ${p.v.z1}, δ = ${fmt(w.delta, 4)}°, h_f = ${fmt(w.hf)} mm`, 'a) d, b) R, c) δ<sub>f</sub>'), b],
    [`a) Der äussere Modul ist der genormte Modul. Darum rechnest du d wie beim Stirnrad: ${eq(`d = ${fmt(p.v.m)} mm · ${p.v.z1} = <b>${fmt(w.d)} mm</b>`)}`, tausche(b, ['?', `${fmt(w.d)}`])],
    ['b) Such das Dreieck: Kegelspitze, Achse, Teilkreis aussen. Senkrecht steht der halbe Teilkreis. R ist die lange Seite.', () => B.kegelrad(p.v, { masse: false, zeig: ['R', 'delta'] })],
    [`Gegenseite durch lange Seite ist der Sinus: ${eq('sin δ = (d : 2) : R')}. Umgestellt: ${eq('R = d : (2 · sin δ)')}`, dreieck('Teilkegel', 'Achse', `d : 2 = ${fmt(w.d / 2)}`, 'R', 'δ')],
    [`Einsetzen: ${eq(`R = ${fmt(w.d)} mm : (2 · sin ${fmt(w.delta, 4)}°) = <b>${fmt(w.R, 2)} mm</b>`)}`, mitZeilen(dreieck('Teilkegel', 'Achse', `d : 2 = ${fmt(w.d / 2)}`, 'R', 'δ'), [`R = ${fmt(w.R, 2)} mm`], { resultat: true })],
    [`c) Der Zahnfuss liegt um h_f tiefer. Von der Spitze aus ist das ein kleiner Winkel ϑ<sub>f</sub>: ${eq(`tan ϑ<sub>f</sub> = ${fmt(w.hf)} mm : ${fmt(w.R, 2)} mm`)}, also ϑ<sub>f</sub> = ${fmt(th, 2)}°.`, dreieck('Zahnfuss', `R = ${fmt(w.R, 2)}`, `h_f = ${fmt(w.hf)}`, '', 'ϑ')],
    [`Die Fusslinie (orange) ist flacher als die Teilkegellinie. Zieh ab: ${eq(`δ<sub>f</sub> = ${fmt(w.delta, 2)}° − ${fmt(th, 2)}° = <b>${fmt(w.deltaF, 2)}°</b>`)}`, () => B.kegelrad(p.v, { masse: false, zeig: ['fuss', 'delta'] })],
    [`Kontrolle rückwärts: 2 · R · sin δ muss wieder d geben: 2 · ${fmt(w.R, 2)} mm · sin ${fmt(w.delta, 2)}° ≈ ${fmt(w.d)} mm.`, lsg('mzr2', p)],
  ]); },

  mzr3: (p: { v: B.KegelV }) => { const w = B.kegelMasse(p.v), b = bild('mzr3', p), f = vertauscht(p.v); return E([
    [gegGes(`m = ${fmt(p.v.m)} mm, z_1 = ${p.v.z1}, δ = ${fmt(w.delta, 2)}°, drei Durchmesser im Bild`, 'das falsche Mass und sein richtiger Wert'), b],
    [`a) Rechne zuerst den Teilkreis. Er ist dein Massstab: ${eq(`d = ${fmt(p.v.m)} mm · ${p.v.z1} = <b>${fmt(w.d)} mm</b>`)}`, mitZeilen(b, [`d = ${fmt(w.d)} mm`])],
    [`b) Der Zahnkopf steht aussen über den Teilkreis vor. Der Kopfkreis muss also grösser sein als ${fmt(w.d)} mm. Im Bild steht ${l(`⌀${f}`)}. Das kann nicht stimmen.`, hebe(b, `⌀${f}`)],
    [`Der Zahnkopf steht schräg zur Achse. Nur der Anteil ${eq('m · cos δ')} macht den Durchmesser grösser, und zwar auf beiden Seiten.`, () => B.kegelrad(p.v, { masse: false, zeig: ['delta'], hervor: ['zahn'] })],
    [`c) Einsetzen: ${eq(`d_a = ${fmt(w.d)} mm + 2 · ${fmt(p.v.m)} mm · cos ${fmt(w.delta, 2)}° = <b>${fmt(w.da, 2)} mm</b>`)}`, tausche(b, [`⌀${f}`, `⌀${fmt(w.da, 2)}`])],
    [`Kontrolle: Vertausche die ersten zwei Ziffern von ${f}. Das gibt ${fmt(w.da, 2)}. d) Sofort sichtbar war: Kopfkreis kleiner als Teilkreis.`, hebe(lsg('mzr3', p), `⌀${fmt(w.da, 2)}`)],
  ], { test: 'Reihenfolge der Durchmesser: Fusskreis < Teilkreis < Kopfkreis. Damit findest du Tippfehler ohne lange Rechnung.' }); },

  mzr4: (p: { v: B.KegelV; f: B.KegelFehler[] }) => {
    const T: Record<B.KegelFehler, string> = {
      zahn: 'Zahn: Er ist schraffiert. Zähne schneidet man längs nicht, wie Rippen. Die Schraffur endet an der Fusslinie.',
      teilkegel: 'Linie zur Kegelspitze: Sie ist breit und voll. Der Teilkegel ist nur gedacht. Richtig ist eine schmale Strichpunktlinie.',
      kante: 'Bohrung links: Dort ist es leer. Durch die offene Bohrung siehst du aber die Kanten von Stirnfläche und Fase. Es braucht breite Volllinien.',
      dia: `Mass ${p.v.dN}: Ein rundes Teil von der Seite braucht das Zeichen ⌀.`,
    };
    return E([
      ['Geh planmässig vor: 1. Schraffur, 2. Linienarten, 3. Kanten, 4. Masse. So übersiehst du nichts.', () => B.kegelrad(p.v, { fehler: p.f })],
      ...p.f.map((x, i): [string, Bild] => [`Fehler ${i + 1}. ${T[x]}`, () => B.kegelrad(p.v, { fehler: p.f.slice(i + 1) })]),
      ['Jetzt stimmt alles: Zahn frei, Teilkegel Strichpunkt, Kanten in der Bohrung, ⌀ vor jedem Durchmesser.', () => B.kegelrad(p.v)],
    ]);
  },

  mzr5: (p: { v: B.NutV }) => { const v = p.v, b = bild('mzr5', p), t = fmt(B.nutTed(v), 1), gm = grenzmasse(v.b, 'P9'), [u, o] = abmass(v.b, 'P9'), r: Bild = () => B.nabe(v, { ted: t }); return E([
    [gegGes(`d = ${v.d} mm, t_2 = ${fmt(v.t2)} mm mit +${fmt(v.tol)}/0, Nut ${v.b} P9`, 'a) Mass Achse bis Nutgrund, b) und c) Grenzmasse der Breite'), b],
    [`Setz das Mass aus Stücken zusammen: halbe Bohrung ${fmt(v.d / 2)} mm und Nuttiefe ${fmt(v.t2)} mm. Das ist die kleinste erlaubte Tiefe.`, mitZeilen(b, [`kleinste Tiefe = ${fmt(v.d / 2 + v.t2)} mm`])],
    [`Die Tiefe darf ${fmt(v.tol)} mm grösser sein. Die Mitte liegt um die halbe Toleranz höher: ${fmt(v.tol / 2)} mm.`, mitZeilen(b, [`kleinste Tiefe = ${fmt(v.d / 2 + v.t2)} mm`, `grösste Tiefe = ${fmt(v.d / 2 + v.t2 + v.tol)} mm`])],
    [`a) ${eq(`x = ${fmt(v.d / 2)} mm + ${fmt(v.t2)} mm + ${fmt(v.tol / 2)} mm = <b>${t} mm</b>`)}`, r],
    [`b) P9 hat zwei negative Abmasse. Die Nut ist schmaler als ${v.b} mm. ${eq(`${v.b} mm − ${fmt(-o / 1000, 3)} mm = <b>${fmt(gm.go, 3)} mm</b>`)}`, mitZeilen(hebe(r, `${v.b} P9`), [`grösste Breite = ${fmt(gm.go, 3)} mm`])],
    [`c) ${eq(`${v.b} mm − ${fmt(-u / 1000, 3)} mm = <b>${fmt(gm.gu, 3)} mm</b>`)}`, mitZeilen(hebe(r, `${v.b} P9`), [`grösste Breite = ${fmt(gm.go, 3)} mm`, `kleinste Breite = ${fmt(gm.gu, 3)} mm`])],
    [`d) Das Rechteck heisst: theoretisch genau. Die gelbe Zone zeigt die Profiltoleranz ${fmt(v.tol, 1)} (übertrieben): halb nach innen, halb nach aussen.`, lsg('mzr5', p)],
    ['e) Die Passfeder hat die Breite h9. Sie ist also fast so breit wie das Nennmass. In der schmaleren Nut P9 sitzt sie seitlich fest.', hebe(lsg('mzr5', p), `${v.b} P9`)],
  ], { falle: 'Das Mass geht von der Achse aus, nicht von der Gegenseite der Bohrung.' }); },

  mzr6: (p: { v: B.KegelV; nhd: number; t: number; hv: number; f: number }) => { const q = haerteProbe(p), b = bild('mzr6', p), max = fmt(p.nhd + p.t, 1), min = fmt(p.nhd - p.t, 1); return E([
    [gegGes(`≥ ${p.hv} HV10, NHD = ${fmt(p.nhd, 1)} ±${fmt(p.t, 1)} mm. Gemessen: ${q.hv} HV10 und ${fmt(q.tiefe, 2)} mm`, 'Bedeutung der Linie, grösste Tiefe, Urteil'), () => B.kegelrad(p.v, { masse: false })],
    ['a) Ausserhalb der Kontur läuft eine breite Strichpunktlinie. Sie heisst: Dieser Bereich <b>muss</b> nitriert sein. Strichlinie hiesse «darf», Punktlinie «darf nicht».', b],
    ['b) Folge der Linie: Nabe aussen, Rücken, Zahn, rechte Stirnseite. Bohrung und linke Stirnfläche haben keine Linie. Dort ist keine harte Schicht verlangt.', () => B.kegelrad(p.v, { masse: false, haerte: haerteZeilen(p), marken: ['fase'] })],
    [`c) NHD ist die Tiefe der harten Schicht. Grösste Tiefe: ${eq(`${fmt(p.nhd, 1)} mm + ${fmt(p.t, 1)} mm = <b>${max} mm</b>`)}`, mitZeilen(b, [`erlaubt: ${min} bis ${max} mm`])],
    [`d) Härte: ${q.hv} HV10 gegen mindestens ${p.hv} HV10. ${q.hv >= p.hv ? 'Das reicht.' : 'Das ist zu wenig.'}`, mitZeilen(b, [`erlaubt: ${min} bis ${max} mm`, `${q.hv} HV10 ${q.hv >= p.hv ? '≥' : '<'} ${p.hv} HV10`])],
    [`Tiefe: ${fmt(q.tiefe, 2)} mm ${p.f >= 2 ? `liegt nicht zwischen ${min} und ${max} mm.` : `liegt zwischen ${min} und ${max} mm.`} ${p.f === 0 ? 'Beides stimmt: <b>gut</b>.' : 'Ein Wert passt nicht: <b>Ausschuss</b>.'}`, mitZeilen(b, [`${q.hv} HV10 ${q.hv >= p.hv ? '≥' : '<'} ${p.hv} HV10`, `${fmt(q.tiefe, 2)} mm: ${p.f >= 2 ? 'ausserhalb' : 'innerhalb'}`, p.f === 0 ? 'gut' : 'Ausschuss'], { resultat: true })],
  ], { falle: 'Die Härtelinie ist breit und liegt neben der Kontur. Die schmale Strichpunktlinie im Teil ist die Achse oder der Teilkegel.' }); },

  mzr7: (p: { v: B.PlanetV }) => { const w = B.planetWinkel(p.v), b = bild('mzr7', p), v = p.v; return E([
    [gegGes(`z = ${v.z} Zähne, zweimal ${v.n} Teilungen zwischen den Bohrungen`, 'a) Teilung τ, b) α, c) β'), b],
    [`a) Eine Teilung (gelb) reicht von Lücke zu Lücke. Der Kreis hat ${v.z} davon: ${eq(`τ = 360° : ${v.z} = <b>${g3(w.t)}</b>`)}`, () => B.planetQuer(v, { a: 'α', c: 'β', teilung: true })],
    [`b) Bis zur nächsten Bohrung sind es ${v.n} Teilungen: ${eq(`α = ${v.n} · 360° : ${v.z} = <b>${g3(w.a)}</b>`)}`, () => B.planetQuer(v, { c: 'β', teilung: true })],
    [`c) Für β bleibt der Rest des Kreises: ${eq(`β = 360° − 2 · ${v.n} · 360° : ${v.z} = <b>${g3(w.c)}</b>`)}`, () => B.planetQuer(v)],
    [`Kontrolle über die Teilungen: Es bleiben ${v.z} − 2 · ${v.n} = ${w.nc} Teilungen. Das sind ${w.nc} · 360° : ${v.z} = ${g3(w.c)}. Stimmt.`, mitZeilen(() => B.planetQuer(v), [`${v.n} + ${v.n} + ${w.nc} = ${v.z} Teilungen`], { resultat: true })],
    [`d) 120° wären ${v.z} : 3 = ${fmt(v.z / 3, 2)} Teilungen. Das ist keine ganze Zahl. Die Bohrung läge nicht mitten in einer Lücke.`, () => B.planetQuer(v, { bereich: true })],
  ], { falle: 'Nicht mit dem gerundeten τ weiterrechnen. Sonst stimmt die dritte Stelle nicht.' }); },

  mzr8: (p: { v: B.PlanetV }) => { const b = bild('mzr8', p); return E([
    ['Such zuerst die Angabe: 3× ⌀4 und ein Rahmen mit Position. Die Pfeile stehen am Mass der Bohrung. Toleriert sind also die Achsen.', b],
    ['a) CZ heisst kombinierte Toleranzzone. Die drei Zonen (orange) sind über die genauen Winkel verbunden, wie Löcher in einer Schablone.', () => B.planetQuer(p.v, { rahmen: true, bereich: true })],
    ['b) A ist die grosse Bohrung, B eine Stirnfläche. Damit ist die Lage zur Achse und der Abstand zur Fläche klar. Den Winkel zueinander sichert nur CZ.', hebe(b, '⌀0,2 CZ')],
    ['c) Neben dem Bezug C steht «3×». Alle drei Bohrungen gemeinsam sind der Bezug, nicht nur die oberste.', hebe(b, 'C', '3×')],
    ['d) Die Winkel im Rechteck sind theoretisch genau. Sie legen fest, wo die Mitte jeder Zone liegt. Die Abweichung begrenzt ⌀0,2.', hebe(b, `${fmt(B.planetWinkel(p.v).c, 3)}°`)],
  ], { test: 'CZ = Zonen verbunden. SZ = Zonen getrennt. CT steht am Mass und macht aus mehreren Zylindern ein Grössenmass.' }); },

  mzr9: () => E([
    ['Links läuft die Schnittebene längs durch das Rad, rechts quer. Vergleiche die drei Zähne 1, 2 und 3.', () => B.planetLaengs({ nr: true })],
    ['a) Unten (2) ist der Zahn frei und die Fusslinie breit. Das ist die Regel: Zähne wie Rippen längs nicht schneiden.', () => B.planetLaengs({ hell: 'unten' })],
    ['b) Oben (1) ist alles schraffiert. So sieht der Kranz wie ein voller Ring aus. Die Zahnlücken sind nicht zu erkennen.', () => B.planetLaengs({ hell: 'oben' })],
    ['c) CAD schneidet zuerst alles. Wer das stehen lässt, spart Arbeit oder kann einfacher bemassen. Es bleibt eine Ausnahme.', () => B.planetLaengs({ nr: true, hell: 'oben' })],
    ['d) Im Querschnitt (3) ist der Zahn quer getroffen. Dort gehört die Schraffur hin. Sie zeigt die Zahnform.', () => B.planetLaengs({ hell: 'quer' })],
  ]),

  mzr10: (p: { v: B.SchneckeV; m: B.RadMarke[] }) => E([
    ['Ein Halbschnitt: Die Mittellinie trennt zwei Hälften. Oben ist schraffiert, also Schnitt. Unten siehst du die Ansicht von aussen.', () => B.schneckenrad(p.v, { ohneMasse: true })],
    ...p.m.map((n, i): [string, Bild] => [`Stelle ${i + 1}: ${RAD_MARKE[n][1]} Das ist: <b>${RAD_MARKE[n][0]}</b>.`, () => B.schneckenrad(p.v, { ohneMasse: true, marken: p.m.slice(0, i + 1), hell: n })]),
    ['So steht es auf dem Blatt mit Massen: Kopfkreis in der Mitte (h9), grösster Durchmesser aussen, Radius der Kopfkehle als Hilfsmass in Klammern.', () => B.schneckenrad(p.v)],
  ]),

  mzr11: (p: { v: B.SchneckeV }) => { const v = p.v, t = B.trieb(v), b = bild('mzr11', p), pd = fmt((v.m * v.z1) / v.dm, 4), rad = (o: Parameters<typeof B.schneckenrad>[1]): Bild => () => B.schneckenrad(v, { ohneMasse: true, ...o }); return E([
    [gegGes(`m_t = ${fmt(v.m)} mm, z_1 = ${v.z1}, z_2 = ${v.z2}, d_m = ${v.dm} mm`, 'a) d, b) β = γ_m, c) m_n, d) a'), b],
    ['Ordne die Grössen im Bild zu: Oben liegt die Schnecke mit d_m, unten das Rad mit d. Der Achsabstand a verbindet beide Mitten.', rad({ dm: `d_m = ${v.dm}`, d: 'd = ?', a: 'a = ?' })],
    [`a) Das Rad rechnest du wie ein Stirnrad: ${eq(`d = ${fmt(v.m)} mm · ${v.z2} = <b>${fmt(t.d)} mm</b>`)}`, rad({ dm: `d_m = ${v.dm}`, d: `d = ${fmt(t.d)}`, a: 'a = ?' })],
    [`b) Wickle einen Gang ab. Pro Umdrehung steigt er um π · m · z_1, der Umfang ist π · d_m. π steht oben und unten und fällt weg.`, dreieck('Ein Gang, abgewickelt', 'π · d_m', 'π · m · z_1', 'Gang', 'γ_m')],
    [`${eq(`tan γ_m = ${fmt(v.m)} mm · ${v.z1} : ${v.dm} mm = ${pd}`)}, also ${eq(`γ_m = β = <b>${g3(t.gamma)}</b>`)}`, mitZeilen(dreieck('Ein Gang, abgewickelt', 'π · d_m', 'π · m · z_1', 'Gang', 'γ_m'), [`γ_m = ${g3(t.gamma)}`], { resultat: true })],
    [`c) Der Normalmodul gilt senkrecht zum Zahn. Er ist etwas kleiner: ${eq(`m_n = ${fmt(v.m)} mm · cos ${g3(t.gamma)} = <b>${fmt(t.mn, 3)} mm</b>`)}`, dreieck('Modul am schrägen Zahn', 'm_n', '', `m_t = ${fmt(v.m)}`, 'β')],
    [`d) Von Mitte zu Mitte liegen zwei halbe Durchmesser: ${eq(`a = (${v.dm} mm + ${fmt(t.d)} mm) : 2 = <b>${fmt(t.a, 1)} mm</b>`)}`, lsg('mzr11', p)],
    [`Kontrolle: ${fmt(v.dm / 2)} mm + ${fmt(t.d / 2)} mm = ${fmt(t.a)} mm. Dieses Mass muss auf beiden Blättern gleich stehen.`, mitZeilen(lsg('mzr11', p), [`a = ${fmt(v.dm / 2)} + ${fmt(t.d / 2)} = ${fmt(t.a)} mm`], { resultat: true })],
  ]); },

  mzr12: (p: { v: B.SchneckeV; f: 'modul' | 'winkel' | 'richtung' | 'a' }) => {
    const t = B.trieb(p.v), b = bild('mzr12', p), kopf = ['Grösse', 'Zeichen', 'Schneckenwelle', 'Schneckenrad'], T = (richtig: boolean, hell: number[]): Bild => () => B.daten('Daten von zwei Blättern', blaetter(p, richtig), { kopf, hell });
    const zeile = { modul: 0, winkel: 3, richtung: 4, a: 6 }[p.f], [, , , falsch] = blaetter(p)[zeile], gut = blaetter(p, true)[zeile][3];
    return E([
      [gegGes('zwei Blätter mit Verzahnungsdaten, das Blatt der Schneckenwelle stimmt', 'die falsche Zeile beim Schneckenrad und der Achsabstand'), b],
      ['Was darf verschieden sein? Zähnezahl und Durchmesser. Jedes Teil hat hier seinen eigenen Wert.', T(false, [1, 2])],
      ['Was muss zusammenpassen? Modul, Winkel, Richtung, Zahnhöhe und Achsabstand. Vergleiche diese Zeilen.', T(false, [0, 3, 4, 5, 6])],
      [`b) Achsabstand nachrechnen: ${eq(`a = (${p.v.dm} mm + ${fmt(t.d)} mm) : 2 = <b>${fmt(t.a, 1)} mm</b>`)}`, mitZeilen(T(false, [2, 6]), [`a = ${fmt(t.a, 1)} mm`], { resultat: true })],
      [`a) Falsch ist ${AB_NAME[p.f]}. Dort steht ${falsch} statt ${gut}. ${AB_WARUM[p.f]}`, T(false, [zeile])],
      ['c) Berichtigt passen beide Blätter zusammen. Merke: bei 90° zwischen den Achsen β = γ_m und gleiche Richtung.', T(true, [zeile])],
    ]);
  },

  mzr13: (p: { v: B.WelleV }) => { const v = p.v, W = B.wellenSummen(v), [a, b1, c, d, e] = v.l, da = v.dm + 2 * v.m, w = (f: [string, string, string], hell?: number, k = '⌀?'): Bild => () => B.schneckenwelle(v, { f, da: k, hell }); return E([
    [gegGes(`Gruppen ${W.links}, ${W.mitte} und total ${W.total} mm, m_x = ${v.m} mm, d_m = ${v.dm} mm`, 'u, v, w und der Kopfkreis'), bild('mzr13', p)],
    [`a) u und ${b1} geben zusammen die Gruppe ${W.links}: ${eq(`u = ${W.links} mm − ${b1} mm = <b>${a} mm</b>`)}`, w([`(${a})`, '(v)', '(w)'], 0)],
    [`b) v und ${d} geben zusammen die Gruppe ${W.mitte}: ${eq(`v = ${W.mitte} mm − ${d} mm = <b>${c} mm</b>`)}`, w([`(${a})`, `(${c})`, '(w)'], 1)],
    [`c) w ist der Rest der ganzen Welle: ${eq(`w = ${W.total} mm − ${W.links} mm − ${W.mitte} mm = <b>${e} mm</b>`)}`, w([`(${a})`, `(${c})`, `(${e})`], 2)],
    [`d) Der Zahnkopf steht auf beiden Seiten um m vor: ${eq(`d_a = ${v.dm} mm + 2 · ${v.m} mm = <b>${da} mm</b>`)}`, w([`(${a})`, `(${c})`, `(${e})`], undefined, `⌀${da} h9`)],
    [`Kontrolle: ${a} + ${b1} + ${c} + ${d} + ${e} = ${W.total} mm. Stimmt.`, mitZeilen(() => B.schneckenwelle(v), [`${a} + ${b1} + ${c} + ${d} + ${e} = ${W.total} mm`], { resultat: true })],
  ], { falle: 'Klammermasse nie zum Fertigen nehmen. Sie sind nicht toleriert.' }); },

  mzr14: (p: { v: B.SchneckeV }) => { const v = p.v, t = B.trieb(v), b = bild('mzr14', p), D = (a: string, r: string): Bild => dreieck('Ein Gang, abgewickelt', a, r, 'Gang', `γ_m = ${fmt(t.gamma, 2)}°`); return E([
    [gegGes(`m_x = ${fmt(v.m)} mm, γ_m = ${fmt(t.gamma, 4)}°, p_z = ${fmt(t.pz, 3)} mm, z_2 = ${v.z2}`, 'a) z_1, b) d_m, c) i'), b],
    [`a) Von Zahn zu Zahn ist es eine Teilung: ${eq(`π · ${fmt(v.m)} mm = ${fmt(Math.PI * v.m, 3)} mm`)}. Bei einer Umdrehung rückt die Schnecke um p_z vor.`, mitZeilen(b, [`eine Teilung = ${fmt(Math.PI * v.m, 3)} mm`])],
    [`Wie oft passt die Teilung hinein? ${eq(`z_1 = ${fmt(t.pz, 3)} mm : ${fmt(Math.PI * v.m, 3)} mm = <b>${v.z1}</b>`)}`, tausche(b, ['?', String(v.z1)])],
    ['b) Wickle den Gang ab. Senkrecht steht p_z, waagrecht der Umfang π · d_m. Der Winkel liegt dazwischen, also Tangens.', D('π · d_m = ?', `p_z = ${fmt(t.pz, 2)}`)],
    [`Umstellen: zuerst der Umfang, dann durch π. ${eq(`π · d_m = ${fmt(t.pz, 3)} mm : tan ${fmt(t.gamma, 4)}° = ${fmt(Math.PI * v.dm, 2)} mm`)}, also ${eq(`d_m = <b>${fmt(v.dm, 1)} mm</b>`)}`, D(`π · d_m = ${fmt(Math.PI * v.dm, 2)}`, `p_z = ${fmt(t.pz, 2)}`)],
    [`c) Pro Umdrehung dreht die Schnecke das Rad um z_1 Zähne: ${eq(`i = ${v.z2} : ${v.z1} = <b>${fmt(v.z2 / v.z1, 1)}</b>`)}`, tausche(b, ['?', String(v.z1)], ['?', fmt(v.dm)], ['?', fmt(v.z2 / v.z1)])],
    [`Kontrolle: tan γ_m = m_x · z_1 : d_m = ${fmt(v.m)} · ${v.z1} : ${v.dm} = ${fmt((v.m * v.z1) / v.dm, 4)}. Das gibt wieder ${fmt(t.gamma, 4)}°.`, mitZeilen(tausche(b, ['?', String(v.z1)], ['?', fmt(v.dm)], ['?', fmt(v.z2 / v.z1)]), [`tan γ_m = ${fmt((v.m * v.z1) / v.dm, 4)}`], { resultat: true })],
  ]); },
};
