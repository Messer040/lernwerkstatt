// Bild-Erklärung Übersetzung, Karte «Schnecke, Kegelrad, Kette, Zahnstange» (u32–u35, u39–u41, u43, u44, u49, u52–u54).
import type { SchrittMap } from '../../../core/erklaerung';
import { C } from '../../../core/draw/svg';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { getriebe } from '../getriebearten/bilder';
import { MW_UEBERSETZUNG } from '../getriebearten/mw/aufgaben';
import { vorschub } from '../getriebearten/mw/bilder';
import { bloecke } from '../zahnrad/rb/bilder';
import { ARBEITSBUCH } from './arbeitsbuch';
import { velo, winkelschleifer } from './arbeitsbuch-bilder';
import { AUFGABEN } from './aufgaben';
import { zahnstange } from './rb/bilder';
import { abrollen, balken, blockHell, gl, kette, rahmen, rpm, schnecke, wort, zeig } from './erklaerung-bilder';

const PI = Math.PI;
const res = (b: Bild, ...t: string[]) => mitZeilen(b, t, { resultat: true });
const gang = (g: number) => (g === 1 ? 'einen Zahn' : `${g} Zähne`);
/** Bereiche im Vorschubgetriebe: Schnecke, Schneckenrad mit Ritzel, Zahnstange. */
const SCHN: [number, number, number, number] = [118, 56, 72, 250], RAD: [number, number, number, number] = [224, 134, 92, 92], STG: [number, number, number, number] = [304, 30, 94, 340];

export const ANDERE: SchrittMap = {
  u32: (p) => {
    const i = p.z2 / p.g, n2 = p.n1 / i, t = { z1: `z_1 = ${p.g}`, z2: `z_2 = ${p.z2}`, n1: rpm(p.n1), n2: 'n_2 = ?' }, w = (360 * p.g) / p.z2;
    return E([
      [gegGes(`Schnecke z_1 = ${p.g} (${p.g}-gängig), Schneckenrad z_2 = ${p.z2}, ${v('n_1 = ' + rpm(p.n1))}`, `i und ${v('n_2')}`), schnecke(t)],
      [`Eine Schnecke hat keine Zähne zum Zählen, sondern Gänge. Dreht sie einmal, schiebt jeder Gang das Rad um einen Zahn weiter. Hier also um ${gang(p.g)} (gelb).`, schnecke({ ...t, zahn: w })],
      [`a) Das Rad hat ${p.z2} Zähne. Bis es einmal herum ist, dreht die Schnecke ${p.z2} : ${p.g} Mal: ${eq(`i = ${p.z2} : ${p.g} = <b>${fmt(i)}</b>`)}`, res(schnecke({ ...t, hell: 'rad' }), `i = ${p.z2} : ${p.g} = ${fmt(i)}`)],
      [`b) Das Schneckenrad ist entsprechend langsamer: ${eq(`${v('n_2')} = ${fmt(p.n1)} : ${fmt(i)} ${gl(p.n1 / zeig(i), n2)} ${v(rpm(n2))}`)}`, res(schnecke({ ...t, n2: rpm(n2) }), `n_2 = ${fmt(p.n1)} : ${fmt(i)} ${gl(p.n1 / zeig(i), n2)} ${rpm(n2)}`)],
      [`Kontrolle mit Zähnen pro Minute: Die Schnecke schiebt ${fmt(p.n1)} · ${p.g} = ${fmt(p.n1 * p.g)} Zähne. Das Rad braucht ${fmt(n2)} · ${p.z2} ${gl(zeig(n2) * p.z2, p.n1 * p.g)} ${fmt(zeig(n2) * p.z2)} Zähne. Das ist gleich viel.`, balken('Drehzahl', [['Schnecke', p.n1, rpm(p.n1), C.V], ['Schneckenrad', n2, rpm(n2), C.V]])],
    ]);
  },

  u33: (p) => {
    const i = p.n1 / p.n2, t = { z1: `z_1 = ${p.g}`, z2: 'z_2 = ?', n1: rpm(p.n1), n2: rpm(p.n2, 1) };
    return E([
      [gegGes(`${v('n_1 = ' + rpm(p.n1))}, ${v('n_2 = ' + rpm(p.n2, 1))}, ${p.g}-gängige Schnecke (z_1 = ${p.g})`, 'Zähnezahl z_2'), schnecke(t)],
      ['Beide Drehzahlen sind bekannt. Sie sagen dir, wie oft die Schnecke drehen muss, bis das Rad einmal herum ist. Das ist i.', balken('Drehzahl', [['Schnecke', p.n1, rpm(p.n1), C.V], ['Schneckenrad', p.n2, rpm(p.n2, 1), C.V]])],
      [`${eq(`i = ${v('n_1 : n_2')} = ${fmt(p.n1)} : ${fmt(p.n2, 1)} = <b>${fmt(i)}</b>`)}. Ins Langsame, also grösser als 1.`, mitZeilen(schnecke(t), [`i = ${fmt(p.n1)} : ${fmt(p.n2, 1)} = ${fmt(i)}`])],
      [`Jede dieser ${fmt(i)} Umdrehungen schiebt ${gang(p.g)} weiter. Zusammen ist das Rad einmal herum: ${eq(`z_2 = ${fmt(i)} · ${p.g} = <b>${p.z2}</b>`)}`, res(schnecke({ ...t, z2: `z_2 = ${p.z2}`, zahn: (360 * p.g) / p.z2 }), `z_2 = ${fmt(i)} · ${p.g} = ${p.z2}`)],
      [`Kontrolle mit Zähnen pro Minute: Schnecke ${fmt(p.n1)} · ${p.g} = ${fmt(p.n1 * p.g)}, Rad ${fmt(p.n2, 1)} · ${p.z2} = ${fmt(p.n2 * p.z2)}. Gleich viele. ${p.g > 1 ? `Mit z_2 = ${fmt(i)} wäre das Rad doppelt so schnell. Die Gangzahl darf nicht fehlen.` : 'Bei einer eingängigen Schnecke ist z_2 gleich gross wie i.'}`, schnecke({ ...t, z2: `z_2 = ${p.z2}`, hell: 'rad' })],
    ]);
  },

  u34: (p) => {
    const w = (k: number) => wort(AUFGABEN, 'u34', p, k);
    return E([
      ['Achte bei jedem Getriebe zuerst auf die zwei Wellen. Verlängere sie in Gedanken: Treffen sie sich, laufen sie nebeneinander oder gehen sie aneinander vorbei?', () => getriebe('kegel')],
      [`a) Beim Kegelradpaar treffen sich die Mittellinien in einem Punkt. Richtig ist: ${w(0)}. «Die Wellen kreuzen sich mit Abstand» passt zur Schnecke, nicht zum Kegelrad.`, () => getriebe('kegel')],
      ['Zum Vergleich das Stirnradpaar: Hier liegen die Wellen parallel. Sie treffen sich nie.', () => getriebe('stirn')],
      [`b) Die Schnecke schiebt das Rad pro Umdrehung nur um einen oder wenige Zähne weiter. Darum: ${w(1)}. «Sehr hoher Wirkungsgrad, über 98 %» stimmt nicht. Die Schnecke <b>gleitet</b> und reibt dabei.`, schnecke({ zahn: 12, z1: 'z_1 = 1' })],
      [`c) Drückt eine Last auf das Rad, klemmt die Reibung an der flachen Schnecke. Also: ${w(2)}. Es bremst sich aber nicht selbst. Treibt die Schnecke, läuft es normal.`, schnecke({ hell: 'rad', n2: 'Last drückt' })],
    ]);
  },

  u35: (p) => {
    const i = p.z2 / p.z1, n2 = p.n1 / i, t1 = ['Tretkurbel', `z_1 = ${p.z1}`, `n_1 = ${p.n1} /min`], I = fmt(i, 3), b = (n: string, teil = false): Bild => kette(p.z1, p.z2, { t1, t2: ['Hinterrad', `z_2 = ${p.z2}`, n], teil });
    return E([
      [gegGes(`vorne z_1 = ${p.z1}, hinten z_2 = ${p.z2}, ${v(`n_1 = ${p.n1} /min`)}`, `i und ${v('n_2')}`), b('n_2 = ?')],
      ['Du trittst vorne. Also treibt das grosse Kettenrad. Das kleine Ritzel hinten wird getrieben. Die Kette nimmt an beiden Rädern gleich viele Zähne mit.', b('n_2 = ?', true)],
      [`a) Getrieben durch treibend: ${eq(`i = ${p.z2} : ${p.z1} = <b>${I}</b>`)}. Kleiner als 1 heisst: ins Schnelle.`, res(b('n_2 = ?'), `i = ${p.z2} : ${p.z1} = ${I}`)],
      [`b) ${eq(`${v('n_2')} = ${v('n_1')} : i = ${p.n1} · ${p.z1} : ${p.z2} = ${v(rpm(n2))}`)}. Teilen durch eine Zahl unter 1 macht grösser.`, res(b(`n_2 = ${rpm(n2)}`), `n_2 = ${p.n1} · ${p.z1} : ${p.z2} = ${rpm(n2)}`)],
      [`Kontrolle: Eine Kurbelumdrehung zieht ${p.z1} Zähne Kette. Das Ritzel dreht dabei ${p.z1} : ${p.z2} = ${fmt(p.z1 / p.z2)} Mal. ${p.n1} · ${fmt(p.z1 / p.z2)} ${gl(p.n1 * zeig(p.z1 / p.z2), n2)} ${rpm(p.n1 * zeig(p.z1 / p.z2))}. Passt.`, balken('Drehzahl', [['Tretkurbel', p.n1, rpm(p.n1), C.V], ['Hinterrad', n2, rpm(n2), C.V]])],
    ]);
  },

  u39: (p) => {
    const w = (k: number) => wort(MW_UEBERSETZUNG, 'u39', p, k);
    return E([
      ['Überlege, was die Schnecke besonders gut kann. Eine Umdrehung der Schnecke schiebt das Rad nur um einen Zahn weiter (gelb). Das Rad dreht also sehr langsam.', schnecke({ z1: 'z_1 = 1', zahn: 12 })],
      ['Ein Beispiel mit Zahlen: Bei z_1 = 1 und z_2 = 40 wird aus 1440 /min nur noch 36 /min. Dafür steigt das Drehmoment stark. Das passt zu langsamen, kräftigen Bewegungen.', balken('Drehzahl (Beispiel i = 40)', [['Schnecke', 1440, '1440 /min', C.V], ['Schneckenrad', 36, '36 /min', C.V]])],
      [`a) Suche den Einsatz mit langsamer Bewegung: ${w(0)}. «Antrieb einer Schleifspindel» ist das Gegenteil. Sie muss sehr schnell drehen.`, schnecke({ n1: 'schnell', n2: 'langsam, kräftig' })],
      [`b) Ein Stirnradpaar brauchte dafür ein riesiges Rad oder mehrere Stufen. Hier reicht eine Stufe: ${w(1)}.`, schnecke({ z1: 'z_1 = 1', z2: 'z_2 = 40', hell: 'rad' })],
      [`c) Die Last will das Rad zurückdrehen. Die flache Schnecke lässt das nicht zu: ${w(2)}. «Reibung hebt die Last schneller» ist falsch. Reibung hält nur. Beim Heben kostet sie Leistung.`, schnecke({ hell: 'schnecke', n2: 'Last drückt' })],
    ]);
  },

  u40: (p) => {
    const n2 = (p.n1 * p.z1) / p.z2, d = p.m * p.z3, U = PI * d, vf = U * n2, b: Bild = () => vorschub(p), rv = PI * d * zeig(n2, 3);
    return E([
      [gegGes(`z_1 = ${p.z1}, ${v(`n_1 = ${rpm(p.n1)}`)}, z_2 = ${p.z2}, z_3 = ${p.z3}, ${l(`m = ${fmt(p.m)} mm`)}`, `${v('n_2')}, ${l('d_3')}, ${v('v_f')}`), b],
      ['Folge der Bewegung: Die Schnecke dreht das Schneckenrad. Das Ritzel sitzt auf derselben Welle und dreht gleich schnell. Es schiebt die Zahnstange der Bohrspindel nach unten.', rahmen(b, SCHN, STG)],
      [`a) Pro Umdrehung schiebt die Schnecke ${gang(p.z1)} weiter: ${eq(`${v('n_2')} = ${p.n1} · ${p.z1} : ${p.z2} = ${v(rpm(n2, 3))}`)}`, res(rahmen(b, SCHN), `n_2 = ${p.n1} · ${p.z1} : ${p.z2} = ${rpm(n2, 3)}`)],
      [`b) Für den Vorschub zählt das kleine Ritzel, nicht das grosse Schneckenrad: ${eq(`${l('d_3')} = ${fmt(p.m)} · ${p.z3} = ${l(fmt(d) + ' mm')}`)}`, res(rahmen(b, RAD), `d_3 = ${fmt(p.m)} · ${p.z3} = ${fmt(d)} mm`)],
      [`Das Ritzel rollt auf der Zahnstange ab. Eine Umdrehung schiebt um den Umfang: ${eq(`π · ${fmt(d)} = ${l(fmt(U) + ' mm')}`)}`, abrollen(1, { u: `Umfang = ${fmt(U)} mm`, a: '1 Umdrehung des Ritzels' })],
      [`c) In einer Minute macht es aber nur ${fmt(n2, 3)} Umdrehungen: ${eq(`${v('v_f')} = π · ${fmt(d)} · ${fmt(n2, 3)} ${gl(rv, vf, 1)} ${v(fmt(vf, 1) + ' mm/min')}`)}`, res(rahmen(b, STG), `v_f = π · ${fmt(d)} · ${fmt(n2, 3)} ${gl(rv, vf, 1)} ${fmt(vf, 1)} mm/min`)],
      [`Kontrolle mit <b>einer</b> Umdrehung der Schnecke: Das Rad rückt ${p.z1} von ${p.z2} Zähnen weiter. Weg: ${fmt(U)} · ${p.z1} : ${p.z2} ${gl((zeig(U) * p.z1) / p.z2, (U * p.z1) / p.z2, 3)} ${fmt((U * p.z1) / p.z2, 3)} mm. Mal ${p.n1} Umdrehungen gibt ${fmt(zeig((U * p.z1) / p.z2, 3) * p.n1, 1)} mm/min. Passt.`, abrollen(p.z1 / p.z2, { u: `Umfang = ${fmt(U)} mm`, a: '1 Umdrehung der Schnecke' })],
    ]);
  },

  u41: (p) => {
    const vf = p.h / p.t, d = p.m * p.z3, U = PI * d, n2 = vf / U, n1 = (n2 * p.z2) / p.z1, b: Bild = () => vorschub(p), z1 = zeig(n1), k2 = (z1 * p.z1) / p.z2;
    return E([
      [gegGes(`${l(`h = ${p.h} mm`)}, t = ${fmt(p.t)} min, z_1 = ${p.z1}, z_2 = ${p.z2}, z_3 = ${p.z3}, ${l(`m = ${p.m} mm`)}`, `${v('v_f')}, ${v('n_2')}, ${v('n_1')}`), b],
      ['Du kennst nur, was am Bohrer passieren soll. Rechne darum rückwärts: vom Bohrer zum Ritzel, vom Ritzel zur Schnecke.', rahmen(b, STG)],
      [`a) Weg durch Zeit: ${eq(`${v('v_f')} = ${p.h} mm : ${fmt(p.t)} min = ${v(fmt(vf) + ' mm/min')}`)}`, res(rahmen(b, STG), `v_f = ${p.h} : ${fmt(p.t)} = ${fmt(vf)} mm/min`)],
      [`Eine Umdrehung des Ritzels schiebt um seinen Umfang: ${eq(`π · ${p.m} mm · ${p.z3} = ${l(fmt(U) + ' mm')}`)}`, abrollen(1, { u: `Umfang = ${fmt(U)} mm`, a: '1 Umdrehung des Ritzels' })],
      [`b) Wie oft passt der Umfang in ${fmt(vf)} mm? ${eq(`${v('n_2')} = ${fmt(vf)} : (π · ${p.m} · ${p.z3}) ${gl(zeig(vf) / U, n2, 3)} ${v(rpm(n2, 3))}`)}`, res(rahmen(b, RAD), `n_2 = ${fmt(vf)} : (π · ${p.m} · ${p.z3}) ${gl(zeig(vf) / U, n2, 3)} ${rpm(n2, 3)}`)],
      [`c) Die Schnecke schiebt pro Umdrehung nur ${gang(p.z1)}. Sie muss viel öfter drehen: ${eq(`${v('n_1')} = ${fmt(n2, 3)} · ${p.z2} : ${p.z1} ${gl((zeig(n2, 3) * p.z2) / p.z1, n1)} ${v(rpm(n1))}`)}`, res(rahmen(b, SCHN), `n_1 = ${fmt(n2, 3)} · ${p.z2} : ${p.z1} ${gl((zeig(n2, 3) * p.z2) / p.z1, n1)} ${rpm(n1)}`)],
      [`Kontrolle vorwärts: Ritzel ${fmt(n1)} · ${p.z1} : ${p.z2} = ${rpm(k2, 3)}. In ${fmt(p.t)} min fährt der Bohrer ${fmt(k2, 3)} · ${fmt(U)} · ${fmt(p.t)} = ${fmt(zeig(k2, 3) * zeig(U) * p.t, 1)} mm. Verlangt waren ${p.h} mm (Rest ist Rundung).`, balken('Drehzahl', [['Schnecke', n1, rpm(n1), C.V], ['Ritzel', n2, rpm(n2, 3), C.V]])],
    ]);
  },

  u43: (p) => {
    const d = p.m * p.z, t = PI * p.m, U = PI * d, s = (U * p.al) / 360, vf = U * p.n, rs = (p.z * zeig(t) * p.al) / 360, b = (o: { s?: string; vf?: string } = {}): Bild => () => zahnstange({ z: p.z, al: p.al, m: `m = ${fmt(p.m)} mm`, n: `n = ${p.n}/min`, s: o.s ?? 's = ?', al_t: `α = ${p.al}°`, vf: o.vf ?? 'v_f = ?' });
    return E([
      [gegGes(`z = ${p.z}, ${l(`m = ${fmt(p.m)} mm`)}, ${v(`n = ${rpm(p.n)}`)}, α = ${p.al}°`, `${l('d')}, ${l('p')}, ${l('s')} und ${v('v_f')}`), b()],
      [`a) Modul mal Zähnezahl: ${eq(`${l('d')} = ${fmt(p.m)} mm · ${p.z} = ${l(fmt(d, 1) + ' mm')}`)}`, res(b(), `d = ${fmt(p.m)} · ${p.z} = ${fmt(d, 1)} mm`)],
      [`b) Die Teilung ist der Abstand von Zahn zu Zahn, am Rad und an der Stange gleich: ${eq(`${l('p')} = π · ${fmt(p.m)} mm = ${l(fmt(t) + ' mm')}`)}`, res(b(), `p = π · ${fmt(p.m)} = ${fmt(t)} mm`)],
      [`Denke zuerst an eine <b>ganze</b> Umdrehung. Dann schieben alle ${p.z} Zähne: ${eq(`${p.z} · ${fmt(t)} ≈ ${l(fmt(U) + ' mm')}`)}. Das ist der Umfang.`, abrollen(1, { u: `Umfang = ${fmt(U)} mm`, a: '360°' })],
      [`c) Du drehst aber nur ${p.al}° von 360°. Nimm vom ganzen Weg diesen Anteil: ${eq(`${l('s')} = ${p.z} · ${fmt(t)} · ${p.al}° : 360° ${gl(rs, s)} ${l(fmt(s) + ' mm')}`)}`, mitZeilen(abrollen(p.al / 360, { u: `Umfang = ${fmt(U)} mm`, s: `s = ${fmt(s)} mm`, a: `${p.al}°` }), [`s = ${p.z} · ${fmt(t)} · ${p.al} : 360 ${gl(rs, s)} ${fmt(s)} mm`], { resultat: true })],
      [`d) Pro Minute sind es ${p.n} ganze Umdrehungen. α spielt hier keine Rolle: ${eq(`${v('v_f')} = π · ${fmt(d, 1)} mm · ${p.n} /min = ${v(fmt(vf) + ' mm/min')}`)}`, res(b({ s: `s = ${fmt(s)} mm`, vf: `v_f = ${fmt(vf)} mm/min` }), `v_f = π · ${fmt(d, 1)} · ${p.n} = ${fmt(vf)} mm/min`)],
      [`Kontrolle: ${p.al}° sind ${fmt(360 / p.al)}-mal in einer Umdrehung. ${fmt(360 / p.al)} · ${fmt(s)} mm = ${fmt(zeig(360 / p.al) * zeig(s))} mm. Das muss etwa der Umfang ${fmt(U)} mm sein. Mal ${p.n} gibt wieder v_f.`, balken('Weg der Zahnstange', [[`bei ${p.al}°`, s, `${fmt(s)} mm`, C.L], ['bei 360°', U, `${fmt(U)} mm`, C.L]])],
    ]);
  },

  u44: (p) => {
    const d = p.m * p.z, U = PI * d, n = p.vf / U, s = p.vf * p.t, al = (s / U) * 360, ra = (zeig(s) / zeig(U)) * 360, b = (o: { s?: string; a?: string } = {}): Bild => () => zahnstange({ z: p.z, al, m: `m = ${fmt(p.m)} mm`, s: o.s ?? 's = ?', al_t: o.a ?? 'α = ?', vf: `v_f = ${p.vf} mm/min` });
    const nd = zeig(n, 3) * p.t;
    return E([
      [gegGes(`${v(`v_f = ${p.vf} mm/min`)}, z = ${p.z}, ${l(`m = ${fmt(p.m)} mm`)}, t = ${fmt(p.t)} min`, `${l('d')}, ${v('n')}, ${l('s')} und α`), b()],
      [`a) ${eq(`${l('d')} = ${fmt(p.m)} mm · ${p.z} = ${l(fmt(d) + ' mm')}`)}`, res(b(), `d = ${fmt(p.m)} · ${p.z} = ${fmt(d)} mm`)],
      [`Der Teilkreis rollt auf der Zahnstange ab. Eine Umdrehung schiebt sie um den Umfang: ${eq(`π · ${fmt(d)} = ${l(fmt(U) + ' mm')}`)}. Diese Zahl brauchst du zweimal.`, abrollen(1, { u: `Umfang = ${fmt(U)} mm`, a: '1 Umdrehung' })],
      [`b) In einer Minute sind ${p.vf} mm verlangt. Teile durch den Umfang: ${eq(`${v('n')} = ${p.vf} : (π · ${fmt(d)}) = ${v(rpm(n, 3))}`)}`, res(b(), `n = ${p.vf} : (π · ${fmt(d)}) = ${rpm(n, 3)}`)],
      [`c) Geschwindigkeit mal Zeit: ${eq(`${l('s')} = ${p.vf} mm/min · ${fmt(p.t)} min = ${l(fmt(s) + ' mm')}`)}`, res(b({ s: `s = ${fmt(s)} mm` }), `s = ${p.vf} · ${fmt(p.t)} = ${fmt(s)} mm`)],
      [`d) Vergleiche den Weg mit dem Umfang. ${s > U ? 'Er ist länger, das Ritzel dreht also mehr als einmal herum.' : 'Er ist kürzer, also reicht ein Teil einer Umdrehung.'} ${eq(`α = ${fmt(s)} : ${fmt(U)} · 360° ${gl(ra, al, 1)} <b>${fmt(al, 1)}°</b>`)}`, mitZeilen(abrollen(s / U, { u: `Umfang = ${fmt(U)} mm`, ...(s > U ? {} : { s: `s = ${fmt(s)} mm` }), a: `s : Umfang = ${fmt(s / U)} Umdrehungen` }), [`α = ${fmt(s)} : ${fmt(U)} · 360 ${gl(ra, al, 1)} ${fmt(al, 1)}°`], { resultat: true })],
      [`Kontrolle über die Drehzahl: In ${fmt(p.t)} min macht das Ritzel ${fmt(n, 3)} · ${fmt(p.t)} = ${fmt(nd, 3)} Umdrehungen. Mal 360° gibt ${fmt(zeig(nd, 3) * 360, 1)}°. Das passt zu ${fmt(al, 1)}° (Rest ist Rundung).`, b({ s: `s = ${fmt(s)} mm`, a: `α = ${fmt(al, 1)}°` })],
    ]);
  },

  u49: (p) => {
    const i1 = p.z2 / p.z1, i = i1 * p.iS, n = p.na / i, vf = n * p.P, I = fmt(i, 3), b = (ab: string): Bild => () => bloecke({ teile: ['Motor', 'Zahn-\nriemen', 'Schnecken-\ntrieb', 'Trapez-\nspindel'], unter: ['', `${p.z1} / ${p.z2}`, `i_2 = ${p.iS} : 1`, `Tr 20 × ${p.P}`], an: `n_a = ${p.na}/min`, ab }), q = b('v_f = ?');
    const x = i / p.P;
    return E([
      [gegGes(`${v('n_a = ' + rpm(p.na))}, Riemen z_1 = ${p.z1}, z_2 = ${p.z2}, Schnecke i_2 = ${p.iS}, ${l(`P = ${p.P} mm`)}`, `i, ${v('n_e')} und ${v('v_f')}`), q],
      ['Lies die Kette von links nach rechts. Riemen und Schnecke machen die Drehung langsamer. Erst die Spindel macht daraus einen geraden Weg.', blockHell(q, 1, 2)],
      [`Der Zahnriemen zählt wie ein Zahnradpaar: ${eq(`i_1 = ${p.z2} : ${p.z1} = ${fmt(i1, 4)}`)}`, mitZeilen(blockHell(q, 1), [`i_1 = ${p.z2} : ${p.z1} = ${fmt(i1, 4)}`])],
      [`a) Zwei Stufen hintereinander, also malnehmen: ${eq(`i = ${fmt(i1, 4)} · ${p.iS} ${gl(zeig(i1, 4) * p.iS, i, 3)} <b>${I}</b>`)}`, res(blockHell(q, 1, 2), `i = ${fmt(i1, 4)} · ${p.iS} ${gl(zeig(i1, 4) * p.iS, i, 3)} ${I}`)],
      [`b) ${eq(`${v('n_e')} = ${v('n_a')} : i = ${p.na} : ${I} ${gl(p.na / zeig(i, 3), n, 2)} ${v(rpm(n, 2))}`)}. So schnell dreht die Spindel.`, res(blockHell(q, 3), `n_e = ${p.na} : ${I} ${gl(p.na / zeig(i, 3), n, 2)} ${rpm(n, 2)}`)],
      [`c) Die 20 bei Tr 20 × ${p.P} ist der Durchmesser. Für den Weg zählt nur die Steigung: ${p.P} mm pro Umdrehung. ${eq(`${v('v_f')} = ${fmt(n, 2)} · ${p.P} ${gl(zeig(n, 2) * p.P, vf)} ${v(fmt(vf) + ' mm/min')}`)}`, res(blockHell(b(`v_f = ${fmt(vf)} mm/min`), 3), `v_f = ${fmt(n, 2)} · ${p.P} ${gl(zeig(n, 2) * p.P, vf)} ${fmt(vf)} mm/min`)],
      [`Kontrolle von hinten: Für 1 mm Hub braucht die Spindel 1 : ${p.P} Umdrehung, der Motor also ${I} : ${p.P} = ${fmt(x, 3)} Umdrehungen. ${p.na} : ${fmt(x, 3)} ${gl(p.na / zeig(x, 3), vf)} ${fmt(p.na / zeig(x, 3))} mm pro Minute. Passt.`, balken('Drehzahl', [['Motor', p.na, rpm(p.na), C.V], ['Schneckenwelle', p.na / i1, rpm(p.na / i1), C.V], ['Spindel', n, rpm(n), C.V]])],
    ]);
  },

  u52: (p) => {
    const U = (PI * p.d) / 1000, n2 = (p.v * 60) / U, i = p.z2 / p.z1, n1 = n2 * i, vg = (p.v * p.gross) / p.d, b = (o: { n1?: string; n2?: string } = {}): Bild => () => winkelschleifer(p, { d: `d = ${p.d}`, n1: o.n1 ?? 'n_1 = ?', n2: o.n2 ?? 'n_2', v: `v ≤ ${p.v} m/s` });
    const TEL: [number, number, number, number] = [330, 306, 220, 40], PAAR: [number, number, number, number] = [318, 52, 226, 104], k = (PI * p.gross * zeig(n2, 0)) / 60000, u0 = zeig(n2, 0);
    return E([
      [gegGes(`${l(`d = ${p.d} mm`)}, höchstens ${v(`v = ${p.v} m/s`)}, z_1 = ${p.z1}, z_2 = ${p.z2}, neuer Teller ${l(`${p.gross} mm`)}`, `${v('n_2')}, i, ${v('n_1')} und das neue ${v('v')}`), b()],
      ['Die Grenze liegt am Rand des Tellers. Beginne dort und rechne rückwärts zum Motor. Alle Werte sind Obergrenzen.', rahmen(b(), TEL)],
      [`Pro Umdrehung legt ein Punkt am Rand den Umfang zurück: ${eq(`π · ${fmt(p.d / 1000, 3)} m = ${l(fmt(U, 3) + ' m')}`)}. Erlaubt sind ${p.v} m pro Sekunde, also ${p.v} · 60 = ${p.v * 60} m pro Minute.`, abrollen(1, { u: `Umfang = ${fmt(U, 3)} m`, a: '1 Umdrehung des Tellers' })],
      [`a) Wie oft passt der Umfang hinein? ${eq(`${v('n_2')} = ${p.v} · 60 : (π · ${fmt(p.d / 1000, 3)}) = ${v(rpm(n2, 0))}`)}`, res(rahmen(b({ n2: `n_2 = ${fmt(n2, 0)}` }), TEL), `n_2 = ${p.v} · 60 : (π · ${fmt(p.d / 1000, 3)}) = ${rpm(n2, 0)}`)],
      [`b) Das kleine Ritzel am Motor treibt das grosse Tellerrad: ${eq(`i = ${p.z2} : ${p.z1} = <b>${fmt(i, 2)}</b>`)}. Ins Langsame.`, res(rahmen(b(), PAAR), `i = ${p.z2} : ${p.z1} = ${fmt(i, 2)}`)],
      [`c) Der Motor dreht schneller als der Teller, also malnehmen: ${eq(`${v('n_1')} = ${fmt(n2, 0)} · ${p.z2} : ${p.z1} ${gl((u0 * p.z2) / p.z1, n1, 0)} ${v(rpm(n1, 0))}`)}`, res(b({ n1: `n_1 = ${fmt(n1, 0)}`, n2: `n_2 = ${fmt(n2, 0)}` }), `n_1 = ${fmt(n2, 0)} · ${p.z2} : ${p.z1} ${gl((u0 * p.z2) / p.z1, n1, 0)} ${rpm(n1, 0)}`)],
      [`d) Gleiche Drehzahl, aber längerer Umfang. v wächst wie der Durchmesser: ${eq(`${v('v')} = ${p.v} · ${p.gross} : ${p.d} = ${v(fmt(vg, 1) + ' m/s')}`)}. Das ist verboten. Der Teller kann zerspringen.`, balken('Geschwindigkeit am Rand', [[`d = ${p.d} mm (Grenze)`, p.v, `${p.v} m/s`, C.V], [`d = ${p.gross} mm`, vg, `${fmt(vg, 1)} m/s`, '#c0392b']])],
      [`Kontrolle zu d) ohne Abkürzung: ${eq(`π · ${fmt(p.gross / 1000, 3)} m · ${fmt(n2, 0)} : 60 = ${v(fmt(k, 1) + ' m/s')}`)}. Gleiches Resultat. Damit ist auch n_2 geprüft.`, mitZeilen(abrollen(1, { u: `Umfang = ${fmt((PI * p.gross) / 1000, 3)} m`, a: `Teller mit d = ${p.gross} mm` }), [`v = π · ${fmt(p.gross / 1000, 3)} · ${fmt(n2, 0)} : 60 = ${fmt(k, 1)} m/s`])],
    ]);
  },

  u53: (p) => {
    const n1 = 60 / p.t, i = p.z2 / p.z1, n2 = n1 / i, D = p.d / 1000, U = PI * D, mm = U * n2, kmh = (mm * 60) / 1000, s = U / i, I = fmt(i, 3), b = (o: { n1?: string[]; v?: string } = {}): Bild => () => velo(p, { d: `d = ${p.d}`, n1: o.n1 ?? ['1 Umdr.', `in ${fmt(p.t)} s`], v: o.v ?? 'v = ?' });
    const ke = (n: string, teil = false): Bild => kette(p.z1, p.z2, { t1: ['Tretkurbel', `z_1 = ${p.z1}`, `n_1 = ${fmt(n1, 1)} /min`], t2: ['Hinterrad', `z_2 = ${p.z2}`, n], teil });
    const rs = zeig(U) / zeig(i, 3), k = (zeig(s, 2) * zeig(n1, 1) * 60) / 1000;
    return E([
      [gegGes(`im Bild: z_1 = ${p.z1}, z_2 = ${p.z2}, ${l(`d = ${p.d} mm`)}, 1 Kurbelumdrehung in ${fmt(p.t)} s`, `${v('n_1')}, i, ${v('n_2')}, ${v('v')} und Weg pro Kurbelumdrehung`), b()],
      [`a) Eine Minute hat 60 s. Wie oft passen ${fmt(p.t)} s hinein? ${eq(`${v('n_1')} = 60 : ${fmt(p.t)} = ${v(rpm(n1, 1))}`)}`, res(b({ n1: ['n_1 =', rpm(n1, 1)] }), `n_1 = 60 : ${fmt(p.t)} = ${rpm(n1, 1)}`)],
      [`b) Vorne treibt, hinten wird getrieben: ${eq(`i = ${p.z2} : ${p.z1} = <b>${I}</b>`)}. Kleiner als 1, es geht ins Schnelle.`, res(ke('n_2 = ?', true), `i = ${p.z2} : ${p.z1} = ${I}`)],
      [`c) ${eq(`${v('n_2')} = ${fmt(n1, 1)} : ${I} ${gl(zeig(n1, 1) / zeig(i, 3), n2, 1)} ${v(rpm(n2, 1))}`)}. Das Ritzel und das Hinterrad drehen zusammen.`, res(ke(`n_2 = ${rpm(n2, 1)}`), `n_2 = ${fmt(n1, 1)} : ${I} ${gl(zeig(n1, 1) / zeig(i, 3), n2, 1)} ${rpm(n2, 1)}`)],
      [`Jetzt vom Drehen zum Fahren: Das Rad rollt pro Umdrehung um seinen Umfang weiter. ${eq(`π · ${fmt(D)} m = ${l(fmt(U) + ' m')}`)}`, abrollen(1, { u: `Umfang = ${fmt(U)} m`, a: '1 Umdrehung des Hinterrads' })],
      [`d) ${eq(`π · ${fmt(D)} m · ${fmt(n2, 1)} /min ${gl(PI * D * zeig(n2, 1), mm, 1)} ${v(fmt(mm, 1) + ' m/min')}`)}. In km/h: mal 60 Minuten, durch 1000 m: ${eq(`${v('v')} = ${v(fmt(kmh, 1) + ' km/h')}`)}`, res(b({ v: `${fmt(kmh, 1)} km/h` }), `v = ${fmt(mm, 1)} · 60 : 1000 = ${fmt(kmh, 1)} km/h`)],
      [`e) Eine Kurbelumdrehung dreht das Hinterrad 1 : ${I} ${gl(1 / zeig(i, 3), 1 / i)} ${fmt(1 / i)} Mal. ${eq(`Weg = ${fmt(U)} m : ${I} ${gl(rs, s, 2)} ${l(fmt(s, 2) + ' m')}`)}`, balken('Weg', [['1 Umdrehung Hinterrad', U, `${fmt(U)} m`, C.L], ['1 Umdrehung Kurbel', s, `${fmt(s, 2)} m`, C.L]])],
      [`Kontrolle: Weg pro Tritt mal Tritte pro Stunde muss wieder v geben. ${fmt(s, 2)} m · ${fmt(n1, 1)} · 60 : 1000 = ${fmt(k, 1)} km/h. Das passt zu d) mit ${fmt(kmh, 1)} km/h.`, b({ n1: ['n_1 =', rpm(n1, 1)], v: `${fmt(kmh, 1)} km/h` })],
    ]);
  },

  u54: (p) => {
    const D = p.d / 1000, U = PI * D, mm = (p.v * 1000) / 60, n2 = mm / U, ib = p.g / p.a, is = p.k / p.b, nb = n2 * ib, ns = n2 * is, NB = rpm(nb, 1), NS = rpm(ns, 1), N2 = rpm(n2, 1);
    const g = (a: number, c: number, x = '', y = ''): Bild => kette(a, c, { t1: ['Tretkurbel', `z_1 = ${a}`, ...(x ? [`n_1 = ${x}`] : [])], t2: ['Hinterrad', `z_2 = ${c}`, ...(y ? [`n_2 = ${y}`] : [])] });
    const sb = U / ib;
    return E([
      [gegGes(`vorne ${p.a} oder ${p.b} Zähne, hinten ${p.k} bis ${p.g} Zähne, ${l(`d = ${p.d} mm`)}, ${v(`v = ${p.v} km/h`)}`, `Räder im Berggang, ${v('n_2')}, i, ${v('n_1')} in beiden Gängen`), balken('Zähnezahlen zur Auswahl', [['vorne klein', p.a, String(p.a), C.L], ['vorne gross', p.b, String(p.b), C.L], ['hinten klein', p.k, String(p.k), C.L], ['hinten gross', p.g, String(p.g), C.L]])],
      ['Leicht treten heisst: Eine Kurbelumdrehung bringt dich nur ein kurzes Stück weiter. Die Kurbel soll wenig Kette ziehen, das Hinterrad viel Kette brauchen.', g(p.a, p.g)],
      [`a) Vorne wenig Zähne, hinten viele: ${wort(ARBEITSBUCH, 'u54', p)}. «vorne ${p.b}, hinten ${p.k}» ist genau das Gegenteil, der grösste Schnellgang.`, g(p.b, p.k)],
      [`Das Hinterrad dreht in beiden Gängen gleich, denn v ist gleich. Zuerst umrechnen: ${eq(`${v('v')} = ${p.v} · 1000 : 60 = ${v(fmt(mm, 0) + ' m/min')}`)}. Umfang: ${eq(`π · ${fmt(D)} m = ${l(fmt(U, 3) + ' m')}`)}`, abrollen(1, { u: `Umfang = ${fmt(U, 3)} m`, a: '1 Umdrehung des Hinterrads' })],
      [`b) ${eq(`${v('n_2')} = ${fmt(mm, 0)} : ${fmt(U, 3)} ${gl(zeig(mm, 0) / zeig(U, 3), n2, 1)} ${v(N2)}`)}`, mitZeilen(abrollen(1, { u: `Umfang = ${fmt(U, 3)} m`, a: `${fmt(n2, 1)} Umdrehungen pro Minute` }), [`n_2 = ${fmt(mm, 0)} : ${fmt(U, 3)} ${gl(zeig(mm, 0) / zeig(U, 3), n2, 1)} ${N2}`], { resultat: true })],
      [`c) Berggang, getrieben durch treibend: ${eq(`i = ${p.g} : ${p.a} = <b>${fmt(ib, 3)}</b>`)}`, res(g(p.a, p.g, '', N2), `i = ${p.g} : ${p.a} = ${fmt(ib, 3)}`)],
      [`d) Du suchst jetzt das treibende Rad. Aus ${eq(`i = ${v('n_1 : n_2')}`)} folgt malnehmen: ${eq(`${v('n_1')} = ${fmt(n2, 1)} · ${fmt(ib, 3)} ${gl(zeig(n2, 1) * zeig(ib, 3), nb, 1)} ${v(NB)}`)}`, res(g(p.a, p.g, NB, N2), `n_1 = ${fmt(n2, 1)} · ${fmt(ib, 3)} ${gl(zeig(n2, 1) * zeig(ib, 3), nb, 1)} ${NB}`)],
      [`e) Schnellgang: ${eq(`i = ${p.k} : ${p.b} = ${fmt(is, 3)}`)}, ${eq(`${v('n_1')} = ${fmt(n2, 1)} · ${fmt(is, 3)} ${gl(zeig(n2, 1) * zeig(is, 3), ns, 1)} ${v(NS)}`)}`, res(g(p.b, p.k, NS, N2), `n_1 = ${fmt(n2, 1)} · ${fmt(is, 3)} ${gl(zeig(n2, 1) * zeig(is, 3), ns, 1)} ${NS}`)],
      [`Kontrolle am Berggang: Pro Kurbelumdrehung fährst du ${fmt(U, 3)} : ${fmt(ib, 3)} ${gl(zeig(U, 3) / zeig(ib, 3), sb)} ${fmt(sb)} m. Mal ${fmt(nb, 1)} gibt ${fmt(zeig(sb) * zeig(nb, 1), 0)} m/min. Das sind etwa die ${fmt(mm, 0)} m/min von oben.`, balken('So schnell trittst du', [['Berggang', nb, NB, C.V], ['Schnellgang', ns, NS, C.V]])],
    ]);
  },
};
