// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, nurBis, tausche } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';

export const SCHRITTE: SchrittMap = {
  d1: (p) => {
    const lm = fmt(p.l / 1000, 3), M = fmt((p.F * p.l) / 1000);
    const b = () => B.schluessel(p, 'M');
    const fertig = tausche(b, ['M = ?', `M = ${M} N·m`]);
    return E([
      [gegGes(`${f(`F = ${p.F} N`)}, ${l(`l = ${p.l} mm`)}`, `${m('Drehmoment M')} in N·m`), nurBis(b, 'bauteil')],
      [`Der ${l('Hebelarm l')} geht vom Drehpunkt D bis zur Kraft. Er steht rechtwinklig zur Kraft. Darum darfst du ihn direkt einsetzen.`, hebe(nurBis(b, 'kraft'), `l = ${p.l} mm`)],
      [`Einheit anpassen: Das Resultat soll in N·m sein. Also ${l(`l = ${p.l} mm : 1000 = ${lm} m`)}.`, mitZeilen(b, [`l = ${p.l} mm : 1000 = ${lm} m`])],
      [`Einsetzen: ${eq(`${m('M')} = ${f(`${p.F} N`)} · ${l(`${lm} m`)}`)}`, mitZeilen(b, [`M = F · l = ${p.F} N · ${lm} m`])],
      [`Resultat: ${eq(m(`M = ${M} N·m`))}`, mitZeilen(fertig, [`M = ${p.F} N · ${lm} m`, `M = ${M} N·m`], { resultat: true })],
      [`Kontrolle rückwärts: ${M} N·m : ${lm} m = ${p.F} N. Das ist wieder die Kraft F. Die Einheit N · m stimmt auch.`, fertig],
    ]);
  },
};
