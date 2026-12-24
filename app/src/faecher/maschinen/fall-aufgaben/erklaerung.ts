// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Jede Aufgabe ist eine Kette: Der Wert aus einem Teil geht in den nächsten. Alle Werte aus rechnen.ts. Bilder: erklaerung-bilder.ts.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { tabelle } from '../../zeichnung/passungen/bilder';
import { ring } from '../../zeichnung/passungen/erklaerung-bilder';
import { PASSFEDERN } from '../welle-nabe/rechnen';
import { TAB, type TabGewinde } from '../schrauben/rechnen';
import * as B from './bilder';
import { biege, federOben, federSchnitt, fuge, hebel, kette, stufen, umfang, vorne } from './erklaerung-bilder';
import { MOTOREN, antriebK, getriebeK, kupplungK, lager62, windeK } from './rechnen';

const R = { resultat: true };
const ganz = (x: number) => fmt(x, 0);

export const SCHRITTE: SchrittMap = {
  // ---------- Fall 1: Förderband ----------
  fa1: (p) => {
    const k = antriebK(p), F = k.f, Ms = fmt(k.M, 1), Nmm = ganz(k.M * 1000), Fs = ganz(k.Fu), i = PASSFEDERN.indexOf(F), kz = String(p.d / 5).padStart(2, '0'), pv = k.Fu / ((k.l - F.b) * k.htr);
    const b: Bild = () => B.antrieb({ d: `⌀${p.d}` });
    const zeilen: Bild = () => tabelle('Passfedern (Auszug)', [['Welle über … bis', 'b × h', 't_1'], ...PASSFEDERN.slice(i - 1, i + 2).map((z) => [`${z.von} … ${z.bis}`, `${z.b} × ${z.h}`, fmt(z.t1)])], [240, 180, 120], 2);
    const schnitt = federSchnitt({ b: `b = ${F.b}`, h: `${F.h}`, t1: `t_1 = ${fmt(F.t1)}`, htr: `${fmt(k.htr)}`, anteil: F.t1 / F.h, gelb: true });
    return E([
      [gegGes(`${v(`P = ${fmt(p.P)} kW`)}, ${v(`n = ${p.n} 1/min`)}, ${l(`⌀${p.d}`)}, R_e = ${p.Re} N/mm², v = ${fmt(p.v)}, Passfeder Form A`, `a) ${m('M')}, b) ${f('F_u')}, c) b × h, d) p_zul, e) ${l('l_tr')}, f) ${l('l')}, g) Lager, h) Toleranz`), () => B.antrieb({ P: `P = ${fmt(p.P)} kW`, n: `n = ${p.n} 1/min`, d: `⌀${p.d}` })],
      [`a) Der Motor liefert Leistung. Für die Passfeder brauchst du das Drehmoment: ${eq(`${m('M')} = 9550 · P : n = 9550 · ${fmt(p.P)} : ${p.n} = ${m(`${Ms} N·m`)}`)}. P bleibt in kW.`, mitZeilen(hebe(b, 'M'), [`M = ${Ms} N·m`], R)],
      ['b) Schau in Richtung der Welle. Die Passfeder sitzt aussen am Umfang. Dort drückt F_u. Der Hebelarm ist der Radius, also d : 2.', vorne({ art: 'feder', F: 'F_u = ?', r: 'Hebelarm d : 2', d: `d = ${p.d} mm`, M: `M = ${Ms} N·m` })],
      [`b) Der Durchmesser ist in mm. Also auch M in N·mm: ${eq(`${f('F_u')} = 2 · ${Nmm} N·mm : ${p.d} mm = ${f(`${Fs} N`)}`)}.`, mitZeilen(vorne({ art: 'feder', F: `F_u = ${Fs} N`, r: `Hebelarm ${fmt(p.d / 2)} mm`, d: `d = ${p.d} mm`, M: `M = ${Ms} N·m` }), [`F_u = ${Fs} N`], R)],
      [`c) Suche in der Tabelle die Welle ⌀${p.d}. «Über ${F.von} bis ${F.bis}» passt: <b>${F.b} × ${F.h}</b>. Zuerst steht die Breite. Aus der gleichen Zeile: ${l(`t_1 = ${fmt(F.t1)} mm`)}.`, zeilen],
      [`d) Die Nabe darf nicht zerdrückt werden. Die Sicherheit macht die erlaubte Pressung kleiner: ${eq(`p_zul = ${p.Re} : ${fmt(p.v)} = ${fmt(k.pz, 1)} N/mm²`)}.`, mitZeilen(ring(b, 358, 137, 58, 30), [`p_zul = ${fmt(k.pz, 1)} N/mm²`], R)],
      [`e) Nur der gelbe Teil drückt gegen die Nabe. Der Rest steckt in der Welle: ${eq(`${l('h_tr')} = ${F.h} − ${fmt(F.t1)} = ${fmt(k.htr)} mm`)}.`, schnitt],
      [`e) Kraft durch Pressung gibt die Fläche. Durch die Höhe geteilt bleibt die Länge: ${eq(`${l('l_tr')} = ${Fs} : (${fmt(k.pz, 1)} · ${fmt(k.htr)}) = ${l(`${fmt(k.ltr, 1)} mm`)}`)}.`, mitZeilen(federOben({ ltr: `l_tr = ${fmt(k.ltr, 1)}`, l: 'l = ?' }), [`l_tr = ${fmt(k.ltr, 1)} mm`], R)],
      [`f) Form A ist an beiden Enden rund. Die Rundungen zählen nicht mit. Zusammen sind sie b lang: ${eq(`${fmt(k.ltr, 1)} + ${F.b} = ${fmt(k.lMin, 1)} mm`)}. Aufrunden auf die nächste Länge${k.l === F.lMin && k.lMin < F.lMin ? `, die es für diese Passfeder gibt (ab ${F.lMin} mm)` : ' aus der Tabelle'}: ${eq(l(`l = ${k.l} mm`))}.`, mitZeilen(federOben({ ltr: `mind. ${fmt(k.ltr, 1)}`, l: `l = ${k.l}` }), [`l = ${k.l} mm`], R)],
      [`g) In der Reihe 62 sind die letzten zwei Ziffern die Kennzahl. Mal 5 gibt die Bohrung: ${eq(`${kz} · 5 = ${p.d} mm`)}. Also <b>${k.lager}</b>. Das Lager ${lager62(p.d + 5)} hätte ${p.d + 5} mm.`, ring(ring(b, 237, 165, 34, 72), 503, 165, 34, 72)],
      ['h) Die Welle dreht, der Kettenzug zeigt immer gleich. Jede Stelle des Innenrings kommt einmal unter die Last. Das ist Umfangslast.', umfang('Jede Stelle kommt unter die Last')],
      [`h) Mit Spiel würde der Ring auf der Welle wandern. g6 und f7 geben Spiel. Er braucht einen festen Sitz: <b>⌀${p.d} k6</b>.`, umfang('Umfangslast: fester Sitz')],
      [`Kontrolle mit der gewählten Länge: ${eq(`p = ${Fs} : ((${k.l} − ${F.b}) · ${fmt(k.htr)}) = ${fmt(pv, 1)} N/mm²`)}. Das ist weniger als ${fmt(k.pz, 1)} N/mm². Die Passfeder hält. Die Nabe muss mindestens ${k.l} mm lang sein.`, mitZeilen(schnitt, [`${fmt(pv, 1)} N/mm² < ${fmt(k.pz, 1)} N/mm²`])],
    ]);
  },

  // ---------- Fall 2: Seilwinde ----------
  fa2: (p) => {
    const k = windeK(p), d = fmt(p.dT / 1000, 3), I = fmt(k.i, 2), G = ganz(k.FG), MT = fmt(k.MT, 1), M1 = fmt(k.MM, 1), n1 = ganz(k.nM), nT = fmt(k.nT, 1), PM = fmt(k.PM, 2), j = MOTOREN.indexOf(k.motor);
    const T: Record<string, string> = { z1: `z_1 = ${p.z1}`, z2: `z_2 = ${p.z2}`, dT: `⌀${p.dT}`, m: `${p.m} kg`, v: 'v', eta: `η = ${fmt(p.eta)}` };
    const b: Bild = () => B.winde(T), mo = MOTOREN.slice(Math.max(0, j - 2), j + 3);
    const treppe = (gelb?: number) => stufen({ titel: 'Normleistungen', werte: mo.map((x) => [fmt(x), x]), bedarf: k.PM, text: `nötig: ${PM} kW`, gelb, einheit: 'Normleistung in kW', zahl: (x) => (x >= k.PM ? 'reicht' : 'zu klein') });
    return E([
      [gegGes(`m = ${p.m} kg, ${v(`v = ${p.v} m/min`)}, ${l(`d_T = ${p.dT} mm`)}, z_1 = ${p.z1}, z_2 = ${p.z2}, η = ${fmt(p.eta)}`, `a) ${f('F_G')}, b) ${m('M_T')}, c) i, d) ${m('M_1')}, e) ${v('n_T')}, f) ${v('n_1')}, g) P_1, h) Normmotor`), b],
      ['Die Last ist bekannt, der Motor ist gesucht. Gehe also rückwärts: Last, Seil, Trommel, grosses Rad, Ritzel, Motor.', kette(['Last F_G', 'Trommel M_T', 'Ritzel M_1', 'Motor P_1'])],
      [`a) Am Seil zieht das Gewicht der Last: ${eq(`${f('F_G')} = ${p.m} kg · 9,81 m/s² = ${f(`${G} N`)}`)}.`, mitZeilen(hebe(b, T.m), [`F_G = ${G} N`], R)],
      [`b) Das Seil zieht am Rand der Trommel. Der Hebelarm ist der Radius. Für N·m rechnest du in Metern: ${eq(`${m('M_T')} = ${G} N · ${d} m : 2 = ${m(`${MT} N·m`)}`)}.`, mitZeilen(vorne({ art: 'trommel', F: `F_G = ${G} N`, r: `Hebelarm d_T : 2 = ${fmt(p.dT / 2)} mm`, d: `d_T = ${p.dT} mm`, M: 'M_T = ?' }), [`M_T = ${MT} N·m`], R)],
      [`c) Das Ritzel treibt, das Rad wird getrieben. Getrieben durch treibend: ${eq(`i = ${p.z2} : ${p.z1} = ${I}`)}. Das Ritzel dreht also ${I}-mal so schnell.`, mitZeilen(hebe(b, T.z1, T.z2), [`i = ${I}`], R)],
      [`d) Das Ritzel braucht i-mal weniger Moment. Der Verlust kommt dazu, darum durch η: ${eq(`${m('M_1')} = ${MT} : (${I} · ${fmt(p.eta)}) ${k.z.MM} ${m(`${M1} N·m`)}`)}.`, mitZeilen(ring(b, 393, 80, 44, 44), [`M_1 = ${M1} N·m`], R)],
      [`e) Bei einer Umdrehung läuft ein Umfang Seil auf: ${eq(`π · ${d} m = ${fmt(Math.PI * p.dT / 1000, 3)} m`)}. In einer Minute sind es ${p.v} m: ${eq(`${v('n_T')} = ${p.v} : (π · ${d}) = ${v(`${nT} 1/min`)}`)}.`, mitZeilen(ring(b, 261, 196, 92, 66), [`n_T = ${nT} 1/min`], R)],
      [`f) Das kleine Ritzel dreht schneller als das grosse Rad. Also mal i: ${eq(`${v('n_1')} = ${nT} · ${I} ${k.z.nM} ${v(`${n1} 1/min`)}`)}.`, mitZeilen(ring(ring(b, 393, 80, 44, 44), 393, 196, 44, 112), [`n_1 = ${n1} 1/min`], R)],
      [`g) Leistung ist Moment mal Drehung pro Sekunde: ${eq(`P_1 = ${M1} · 2 · π · ${n1} : 60 ≈ ${fmt(k.PM * 1000, 0)} W = ${PM} kW`)}. Rechne mit den genauen Werten weiter.`, mitZeilen(ring(b, 59, 80, 58, 46), [`P_1 = ${PM} kW`], R)],
      [`h) Einen Motor mit genau ${PM} kW gibt es nicht. Alles unter der Linie ist zu schwach. Nimm die erste Stufe darüber: <b>${fmt(k.motor)} kW</b>. Noch grösser wäre nur teurer.`, treppe(mo.indexOf(k.motor))],
      [`Kontrolle auf einem anderen Weg, ohne Trommel und Zähne: ${eq(`F_G · v : η = ${G} N · ${fmt(p.v / 60, 3)} m/s : ${fmt(p.eta)} ≈ ${PM} kW`)}. Das Getriebe tauscht nur Moment gegen Drehzahl.`, mitZeilen(hebe(b, T.m, 'v', T.eta), [`Last heben: ${fmt(k.P2, 2)} kW, Motor: ${PM} kW`])],
    ]);
  },

  // ---------- Fall 3: Getriebewelle ----------
  fa3: (p) => {
    const k = getriebeK(p), q = p.a / p.l, naeherA = q < 0.5, Ms = fmt(k.M, 1), Fu = ganz(k.Fu), Fn = ganz(k.Fn), FA = ganz(k.FA), FB = ganz(k.FB), Mb = fmt(k.Mb, 1), re = p.l - p.a;
    const b: Bild = () => B.getriebeWelle({ a: p.a, l: p.l, aT: `${p.a}`, lT: `${p.l}`, d: '⌀d', frage: true });
    const h = (o: { FA?: string; FB?: string; dreh?: boolean; rest?: string }) => hebel({ q, Fn: `F_n = ${Fn} N`, FA: o.FA ?? 'F_A', FB: o.FB ?? 'F_B', a: `a = ${p.a}`, l: `l = ${p.l}`, dreh: o.dreh, rest: o.rest });
    const bm = (t: string) => biege({ q, Mb: t, FA, FB, a: `${p.a}`, rest: `${re}` });
    return E([
      [gegGes(`${v(`P = ${fmt(p.P)} kW`)}, ${v(`n = ${p.n} 1/min`)}, Modul ${l(`${fmt(p.mod)} mm`)}, z = ${p.z}, ${l(`l = ${p.l} mm`)}, ${l(`a = ${p.a} mm`)}, 20°`, `a) ${m('M')}, b) ${l('d')}, c) ${f('F_u')}, d) ${f('F_n')}, e) ${f('F_B')}, f) ${f('F_A')}, g) ${m('M_b')}, h) Lager`), b],
      [`a) Zuerst das Drehmoment: ${eq(`${m('M')} = 9550 · P : n = 9550 · ${fmt(p.P)} : ${p.n} = ${m(`${Ms} N·m`)}`)}. Das Rad gibt es an das nächste Rad weiter.`, mitZeilen(b, [`M = ${Ms} N·m`], R)],
      [`b) Die Zähne greifen am Teilkreis ineinander. Pro Zahn kommt ein Modul Durchmesser dazu: ${eq(`${l('d')} = ${fmt(p.mod)} · ${p.z} = ${l(`${fmt(k.d)} mm`)}`)}.`, mitZeilen(hebe(b, '⌀d'), [`d = ${fmt(k.d)} mm`], R)],
      [`c) F_u schiebt den Zahn am Teilkreis. Hebelarm ist der Radius. Mit M in N·mm: ${eq(`${f('F_u')} = 2 · ${ganz(k.M * 1000)} : ${fmt(k.d)} = ${f(`${Fu} N`)}`)}.`, mitZeilen(vorne({ art: 'rad', F: `F_u = ${Fu} N`, r: `Hebelarm ${fmt(k.d / 2)} mm`, d: `d = ${fmt(k.d)} mm`, M: `M = ${Ms} N·m` }), [`F_u = ${Fu} N`], R)],
      [`d) Die Zahnflanke steht 20° schräg. Die ganze Kraft F_n ist darum etwas grösser als F_u. Also teilen: ${eq(`${f('F_n')} = ${Fu} : cos 20° ${k.z.Fn} ${f(`${Fn} N`)}`)}.`, mitZeilen(hebe(b, 'F_n'), [`F_n = ${Fn} N`], R)],
      ['e) Jetzt zählt nur noch die Welle als Balken. Wähle A als Drehpunkt. Dann hat F_A keinen Hebelarm und fällt weg.', h({ dreh: true })],
      [`e) ΣM↻ = ΣM↺: ${eq(`${f('F_B')} · ${p.l} = ${Fn} · ${p.a}`)}. Teile durch ${p.l}: ${eq(`${f('F_B')} = ${Fn} · ${p.a} : ${p.l} ${k.z.FB} ${f(`${FB} N`)}`)}.`, mitZeilen(h({ dreh: true, FB: `${FB} N` }), [`F_B = ${FB} N`], R)],
      [`f) Beide Lager zusammen tragen genau F_n. ↑F = ↓F: ${eq(`${f('F_A')} = ${Fn} − ${FB} ${k.z.FA} ${f(`${FA} N`)}`)}.${k.z.FA === '≈' ? ' Gerechnet mit den genauen Werten.' : ''}`, mitZeilen(h({ FA: `${FA} N`, FB: `${FB} N` }), [`F_A = ${FA} N`], R)],
      [`g) An den Lagern ist das Biegemoment 0. Es wächst bis zum Rad. Dort gilt: ${eq(`${m('M_b')} = ${FA} N · ${fmt(p.a / 1000, 3)} m ${k.z.Mb} ${m(`${Mb} N·m`)}`)}.`, mitZeilen(bm('M_b'), [`M_b = ${Mb} N·m`], R)],
      [`h) Das Rad sitzt näher bei ${naeherA ? 'A' : 'B'}. ${ganz(Math.max(k.FA, k.FB))} N sind mehr als ${ganz(Math.min(k.FA, k.FB))} N. Stärker belastet ist <b>Lager ${naeherA ? 'A' : 'B'}</b>. Gleich wären sie nur mit dem Rad in der Mitte.`, ring(b, naeherA ? 110 : 530, 196, 40, 66)],
      [`Kontrolle von der anderen Seite: ${eq(`F_B · (l − a) = ${FB} N · ${fmt(re / 1000, 3)} m ${k.z.MbB} ${fmt((k.FB * re) / 1000, 1)} N·m`)}. Von links und rechts kommt das gleiche Biegemoment heraus.`, bm(`${Mb} N·m`)],
    ]);
  },

  // ---------- Fall 4: Scheibenkupplung ----------
  fa4: (p) => {
    const k = kupplungK(p), g = k.g!, Ms = fmt(k.M, 1), FQ = ganz(k.FQ), ges = ganz(k.FVges), je = ganz(k.FVje), G: TabGewinde[] = [8, 10, 12, 16], i = G.indexOf(g), kl = G[i - 1];
    const MR = (p.mu * k.FV * p.zS * p.DL) / 2000;
    const b: Bild = () => B.scheibenkupplung({ DL: `⌀${p.DL}`, zS: p.zS });
    const lk = (F: string) => vorne({ art: 'loch', n: p.zS, F, r: `Hebelarm ${fmt(p.DL / 2)} mm`, d: `D_L = ${p.DL} mm`, M: `M = ${Ms} N·m` });
    const zeile: Bild = () => tabelle('Schrauben 8.8, μ_G = 0,12', [['Gewinde', 'F_V in N', 'M_A in N·m'], ...G.map((x) => [`M${x}`, ganz(TAB[x]['8.8'].FV), fmt(TAB[x]['8.8'].MA)])], [160, 200, 200], i + 1);
    return E([
      [gegGes(`${v(`P = ${fmt(p.P)} kW`)}, ${v(`n = ${p.n} 1/min`)}, ${l(`D_L = ${p.DL} mm`)}, ${p.zS} Schrauben 8.8, μ = ${fmt(p.mu)}, ν = ${fmt(p.nu)}`, `a) ${m('M')}, b) ${f('F_Q')}, c) ${f('F_V erf')}, d) je Schraube, e) Gewinde, f) ${m('M_A')}, g) Übertragung`), b],
      [`a) Vom Motor zum Drehmoment: ${eq(`${m('M')} = 9550 · P : n = 9550 · ${fmt(p.P)} : ${p.n} = ${m(`${Ms} N·m`)}`)}. Dieses Moment muss durch die Reibfläche.`, mitZeilen(hebe(b, 'M'), [`M = ${Ms} N·m`], R)],
      ['b) Schau von vorne auf den Flansch. Die Schrauben pressen am Lochkreis. Dort wirkt auch die Reibung. Hebelarm ist der halbe Lochkreis.', lk('F_Q = ?')],
      [`b) Mit M in N·mm: ${eq(`${f('F_Q')} = 2 · ${ganz(k.M * 1000)} N·mm : ${p.DL} mm = ${f(`${FQ} N`)}`)}. Das ist die Kraft für alle Schrauben zusammen.`, mitZeilen(lk(`F_Q = ${FQ} N`), [`F_Q = ${FQ} N`], R)],
      [`c) Von der Klemmkraft wird nur der Teil μ zu Reibung. Bei μ = ${fmt(p.mu)} musst du also ${fmt(1 / p.mu, 1)}-mal so stark pressen, wie die Reibung halten soll.`, fuge({ FV: 'F_V', FR: 'Reibung', satz: `Reibung = ${fmt(p.mu)} · F_V` })],
      [`c) Die Sicherheit ν kommt dazu: ${eq(`${f('F_V erf')} = ${fmt(p.nu)} · ${FQ} : ${fmt(p.mu)} ${k.z.FVges} ${f(`${ges} N`)}`)}.`, mitZeilen(fuge({ FV: 'F_V', FR: 'Reibung', satz: `nötig: ${fmt(p.nu)} · ${FQ} N Reibung` }), [`F_V erf = ${ges} N`], R)],
      [`d) ${p.zS} Schrauben teilen sich diese Kraft: ${eq(`${ges} : ${p.zS} ${k.z.FVje} ${f(`${je} N`)}`)} je Schraube.`, mitZeilen(lk(`${p.zS} Schrauben`), [`F_V je Schraube = ${je} N`], R)],
      [`e) ${kl ? `M${kl} hält nur ${ganz(TAB[kl]['8.8'].FV)} N, das ist zu wenig. ` : 'Beginne beim kleinsten Gewinde. '}M${g} hält ${ganz(k.FV)} N, das reicht. Kleinstes passendes Gewinde: <b>M${g}</b>.`, stufen({ titel: 'Vorspannkraft der Gewinde', werte: G.map((x) => [`M${x}`, TAB[x]['8.8'].FV]), bedarf: k.FVje, text: `nötig: ${je} N`, gelb: i, einheit: 'zulässige Vorspannkraft in N, Klasse 8.8', zahl: ganz })],
      [`f) Bleibe in der gleichen Zeile wie F_V. Dort steht auch das Anziehdrehmoment: ${eq(`${m('M_A')} = ${m(`${fmt(k.MA)} N·m`)}`)}.`, mitZeilen(zeile, [`M_A = ${fmt(k.MA)} N·m`], R)],
      ['g) Die Schrauben haben Spiel in den Bohrungen. Seitlich berühren sie nichts. Also: <b>Reibung in der Trennfuge, Schrauben nur auf Zug</b>.', fuge({ FV: 'F_V', FR: 'Reibung', satz: 'Spiel rund um die Schraube' })],
      ['g) Auf Abscherung rechnet man bei Passschrauben. Die sitzen ohne Spiel in der Bohrung.', ring(ring(b, 320, 108, 74, 24), 320, 284, 74, 24)],
      [`Kontrolle mit M${g}: Die Reibung hält ${eq(`${fmt(p.mu)} · ${ganz(k.FV)} N · ${p.zS} · ${fmt(p.DL / 2000, 3)} m = ${fmt(MR, 1)} N·m`)}. Das ist ${fmt(MR / k.M, 1)}-mal so viel wie M. Verlangt war ${fmt(p.nu)}. Die Kupplung rutscht nicht.`, mitZeilen(lk('Reibung hält'), [`${fmt(MR, 1)} N·m > ${fmt(p.nu)} · ${Ms} N·m`])],
    ]);
  },
};
