// Simulation für Pneumatik- und Stromlaufpläne: spielt einen Plan mit den gezeichneten Leitungen durch.
// Regeln: Signale (Relais, Ventile) schalten sofort, danach bewegt sich der Zylinder einen halben Hub.
// Steuerluft bleibt eingesperrt, bis sie entweichen kann. Druck auf beiden Kolbenseiten: Der Zylinder fährt aus (grössere Fläche).
// In der Mitte ist keine Endlage betätigt. Zeitrelais laufen ab, wenn sonst nichts mehr passiert.
import { netze } from '../../../core/schaltplan';
import type { Leitung, Probelauf } from '../../../core/types';
import { AUFBAU } from '../pneumatik/symbole';
import type { Teil } from './teile';

/** Ein Schritt im Probelauf. */
export interface Schritt {
  /** drücken und halten */
  druecke?: string[];
  /** loslassen */
  los?: string[];
  /** kurz drücken: loslassen, sobald der Zylinder unterwegs ist */
  tippe?: string[];
  /** Zustand am Schluss: Zylinder 0 = eingefahren, 1 = ausgefahren; Magnet, Relais, Leuchte 0 = aus, 1 = ein */
  dann?: Record<string, 0 | 1>;
  /** wie dann, aber unmittelbar bevor in diesem Schritt das erste Zeitrelais abläuft (Zylinder sind fertig gefahren) */
  vorZeit?: Record<string, 0 | 1>;
  /** true: Schritt endet, solange die Zeitrelais noch laufen. So kann der nächste Schritt die Zeit abbrechen (z. B. vorzeitiges AUS). */
  zeitLaeuft?: boolean;
  /** Weg des Zylinders über die Endlagen, z. B. [0, 1, 0] = aus und selbständig zurück. 'dauernd' = pendelt */
  weg?: Record<string, number[] | 'dauernd'>;
  /** Der Zylinder fährt gedrosselt: '+' ausfahren, '-' einfahren. ab = Abluft, zu = Zuluft */
  gedrosselt?: Record<string, { '+'?: 'ab' | 'zu'; '-'?: 'ab' | 'zu' }>;
}
/** Ein Fall startet immer in der Grundstellung (ausser `start`). */
export interface Fall { name?: string; start?: Record<string, 0 | 1>; schritte: Schritt[] }

export interface Zustand {
  gedrueckt: Set<string>;
  zyl: Map<string, number>;
  ventil: Map<string, 0 | 1>;
  relais: Set<string>;
  /** Zeitrelais, deren Zeit abgelaufen ist */
  zeit: Set<string>;
  last: Set<string>;
  /** Anschlüsse unter Druck bzw. an 24 V */
  druck: Set<string>;
  entlueftet: Set<string>;
}
export interface Lauf {
  weg: Map<string, number[]>; dauernd: boolean; drossel: Map<string, { '+'?: string; '-'?: string }>; stoerung?: string;
  /** Zylinder, die losfuhren und vor der anderen Endlage wieder umkehrten (Signal zu kurz) */
  zuckt: Set<string>;
  /** Zustand unmittelbar vor dem Ablauf des ersten Zeitrelais: Lage der Zylinder, eingeschaltete Relais und Verbraucher */
  vorZeit?: { zyl: Map<string, number>; an: Set<string> };
}

const nach = <T,>(x: Map<string, T[]>, k: string, v: T) => { const a = x.get(k); if (a) a.push(v); else x.set(k, [v]); };

export class Anlage {
  z: Zustand;
  private netz: Map<string, string>;
  private im = new Map<string, string[]>(); // Netz → Anschlüsse
  /** Steueranschlüsse, in denen Druck steht (auch eingesperrter) */
  private steuer = new Set<string>();
  /** Leitung zwischen einem elektrischen und einem pneumatischen Anschluss */
  private gemischt: boolean;
  constructor(private teile: Teil[], leitungen: Leitung[], start: Record<string, 0 | 1> = {}) {
    this.netz = netze([], leitungen);
    this.netz.forEach((n, k) => nach(this.im, n, k));
    this.z = { gedrueckt: new Set(), zyl: new Map(), ventil: new Map(), relais: new Set(), zeit: new Set(), last: new Set(), druck: new Set(), entlueftet: new Set() };
    for (const t of teile) {
      if (t.t === 'zyl') this.z.zyl.set(t.n, start[t.n] ?? 0);
      if (t.t === 'ventil') {
        if (AUFBAU[t.art].boxen.length > 2) throw new Error(`${t.n}: Die Simulation kennt nur Ventile mit zwei Stellungen, nicht ${t.art}.`);
        this.z.ventil.set(t.id ?? t.n, start[t.n] ?? 0);
      }
    }
    const strom = new Set(teile.flatMap((t) => (t.t === 'kontakt' || t.t === 'last' ? [t.id ?? t.n] : [])));
    const elektrisch = (k: string) => k === '+' || k === '-' || strom.has(k.slice(0, k.lastIndexOf('.')));
    this.gemischt = leitungen.some(([a, b]) => elektrisch(a) !== elektrisch(b));
  }

  /** Ist das Signal mit diesem Namen betätigt? (Taster, Endlage, Relais) */
  private an(n: string): boolean {
    if (this.z.gedrueckt.has(n)) return true;
    for (const t of this.teile) if (t.t === 'zyl' && t.bg) { const i = t.bg.indexOf(n); if (i >= 0) return this.z.zyl.get(t.n) === i; }
    return this.z.relais.has(n);
  }
  /** Offene Wege: Anschluss → [Ziel, Drosselrichtung] */
  private wege(): Map<string, { b: string; dr?: boolean }[]> {
    const w = new Map<string, { b: string; dr?: boolean }[]>();
    const beide = (a: string, b: string) => { nach(w, a, { b }); nach(w, b, { b: a }); };
    for (const t of this.teile) {
      const id = 'id' in t && t.id ? t.id : 'n' in t ? t.n : '';
      if (t.t === 'kontakt') { const zu = t.art === 's' ? this.an(t.n) : !this.an(t.n); if (zu) beide(`${id}.o`, `${id}.u`); }
      else if (t.t === 'ventil') {
        const a = AUFBAU[t.art], st = this.z.ventil.get(id) ?? 0;
        for (const i of a.boxen[st ? 0 : a.ruhe]) if ('a' in i) beide(`${id}.${i.a[0]}`, `${id}.${i.a[1]}`);
      } else if (t.t === 'drossel') {
        // Rückschlagventil: in einer Richtung frei, in der anderen nur durch die Drossel
        const frei = t.um ? ['o', 'u'] : ['u', 'o'];
        nach(w, `${id}.${frei[0]}`, { b: `${id}.${frei[1]}` });
        nach(w, `${id}.${frei[1]}`, { b: `${id}.${frei[0]}`, dr: true });
      }
    }
    return w;
  }
  private flut(von: string[], w: Map<string, { b: string; dr?: boolean }[]>, ohneDrossel = false, luft = true): Set<string> {
    const s = new Set<string>(), offen = [...von];
    const kh = luft ? this.teile.filter((t) => t.t === 'kh') : [];
    for (;;) {
      while (offen.length) {
        const k = offen.pop()!;
        if (s.has(k)) continue;
        s.add(k);
        const n = this.netz.get(k);
        if (n) for (const x of this.im.get(n)!) if (!s.has(x)) offen.push(x);
        for (const { b, dr } of w.get(k) ?? []) if (!(dr && ohneDrossel) && !s.has(b)) offen.push(b);
      }
      for (const t of kh) {
        const id = t.id ?? t.n, l = s.has(`${id}.l`), r = s.has(`${id}.r`);
        if ((t.art === 'oder' ? l || r : l && r) && !s.has(`${id}.a`)) offen.push(`${id}.a`);
      }
      if (!offen.length) return s;
    }
  }

  /** Signale einschwingen lassen. Gibt eine Störung zurück (Kurzschluss, Luftverlust, Flattern). */
  private signale(): string | undefined {
    const z = this.z;
    if (this.gemischt) return 'Luft- und Stromleitung sind verbunden.';
    for (let r = 0; r < 60; r++) {
      const w = this.wege();
      const plus = this.flut(['+'], w, false, false), minus = this.flut(['-'], w, false, false);
      if (plus.has('-')) return 'Kurzschluss: 24 V und 0 V sind direkt verbunden.';
      const last = new Set<string>();
      for (const t of this.teile) if (t.t === 'last') {
        const id = t.id ?? t.n, o = `${id}.o`, u = `${id}.u`;
        if ((plus.has(o) && minus.has(u)) || (plus.has(u) && minus.has(o))) last.add(t.n);
      }
      // Relais: normal sofort, Zeitrelais erst nach Ablauf
      const relais = new Set<string>();
      for (const t of this.teile) if (t.t === 'last' && (t.art === 'relais' || t.art === 'zeit')) {
        if (t.art === 'relais') { if (last.has(t.n)) relais.add(t.n); }
        else if (t.rueck ? last.has(t.n) || (z.relais.has(t.n) && !z.zeit.has(t.n)) : last.has(t.n) && (z.zeit.has(t.n) || z.relais.has(t.n))) relais.add(t.n);
        if (t.art === 'zeit' && last.has(t.n) === !!t.rueck) z.zeit.delete(t.n);
      }
      const luft = this.flut(['P'], w);
      const ent = this.entlueftung(w);
      const steht = (k: string) => { if (luft.has(k)) this.steuer.add(k); else if (ent.has(k)) this.steuer.delete(k); return this.steuer.has(k); };
      const ventil = new Map(z.ventil);
      let leck: string | undefined;
      // Druck von hinten auf den Ausgang: Wechsel- und Zweidruckventil lassen ihn zum drucklosen Eingang hinaus
      for (const t of this.teile) if (t.t === 'kh') {
        const id = t.id ?? t.n, ein = [`${id}.l`, `${id}.r`], leer = ein.filter((k) => !luft.has(k));
        if (luft.has(`${id}.a`) && (t.art === 'und' || leer.length === 2) && leer.some((k) => ent.has(k))) leck ??= `Luftverlust: Druckluft strömt rückwärts durch ${t.n} ins Freie.`;
      }
      for (const t of this.teile) if (t.t === 'ventil') {
        const id = t.id ?? t.n;
        if ([3, 5, 7].some((k) => luft.has(`${id}.${k}`))) leck ??= `Luftverlust: Druckluft strömt über ${t.n} direkt ins Freie.`;
        const sig = (s: typeof t.rechts, seite: 'L' | 'R') => s === 'pneu' ? steht(`${id}.${seite}`) : s === 'magnet' ? last.has(seite === 'L' ? t.mb![0] : t.mb![1]!) : s === 'feder' || !s ? false : this.an(t.n);
        const L = sig(t.links, 'L'), R = sig(t.rechts, 'R');
        if (t.rechts === 'feder' || !t.rechts) ventil.set(id, L ? 1 : 0);
        else if (L && !R) ventil.set(id, 1);
        else if (R && !L) ventil.set(id, 0);
      }
      const gleich = [...ventil].every(([k, v]) => z.ventil.get(k) === v) && relais.size === z.relais.size && [...relais].every((x) => z.relais.has(x));
      // Schwingt alles im Gleichtakt (gegenseitige Verriegelung, beide zugleich gedrückt)? In Wirklichkeit ist eines schneller: nur das erste schalten.
      if (!gleich && r > 30) {
        const neu = [...relais].find((x) => !z.relais.has(x)), v = [...ventil].find(([k, x]) => z.ventil.get(k) !== x);
        if (neu) { relais.clear(); z.relais.forEach((x) => relais.add(x)); relais.add(neu); } else if (v && relais.size === z.relais.size) { ventil.clear(); z.ventil.forEach((x, k) => ventil.set(k, x)); ventil.set(...v); }
      }
      z.ventil = ventil; z.relais = relais; z.last = last;
      z.druck = new Set([...luft, ...plus]); z.entlueftet = ent;
      if (gleich) return leck; // ein Leck nur während des Umschaltens zählt nicht
    }
    return 'Die Schaltung flattert: Ein Signal schaltet sich dauernd selbst ein und aus.';
  }
  private entlueftung(w: Map<string, { b: string; dr?: boolean }[]>, ohneDrossel = false): Set<string> {
    // Rückwärts von den Entlüftungen: Drosselrichtung umgekehrt lesen
    const um = new Map<string, { b: string; dr?: boolean }[]>();
    w.forEach((v, a) => v.forEach(({ b, dr }) => nach(um, b, { b: a, dr })));
    for (const t of this.teile) if (t.t === 'kh') { const id = t.id ?? t.n; nach(um, `${id}.l`, { b: `${id}.a` }); nach(um, `${id}.r`, { b: `${id}.a` }); }
    const frei = this.teile.flatMap((t) => (t.t === 'ventil' ? [3, 5, 7].map((k) => `${t.id ?? t.n}.${k}`) : []));
    return this.flut(frei, um, ohneDrossel, false);
  }

  /** Bewegungsrichtung eines Zylinders: 1 aus, −1 ein, 0 steht. */
  private richtung(t: Extract<Teil, { t: 'zyl' }>): -1 | 0 | 1 {
    const { druck, entlueftet } = this.z, A = `${t.n}.A`, B = `${t.n}.B`;
    if (t.ew) return druck.has(A) ? 1 : entlueftet.has(A) ? -1 : 0;
    const a = druck.has(A), b = druck.has(B);
    if (a && (b || entlueftet.has(B))) return 1; // beide unter Druck: grössere Fläche auf der Kolbenseite
    if (b && !a && entlueftet.has(A)) return -1;
    return 0;
  }

  /** Läuft, bis nichts mehr passiert. loslassen: Tasten, die nach dem ersten halben Hub losgelassen werden. vorZeit: anhalten, solange die Zeitrelais noch laufen (für Bilder). */
  laufe(loslassen: string[] = [], vorZeit = false): Lauf {
    const zyl = this.teile.filter((t) => t.t === 'zyl');
    const l: Lauf = { weg: new Map(zyl.map((t) => [t.n, [this.z.zyl.get(t.n)!]])), dauernd: false, drossel: new Map(zyl.map((t) => [t.n, {}])), zuckt: new Set() };
    let los = loslassen;
    for (let r = 0; r < 60; r++) {
      const st = this.signale();
      if (st) return { ...l, stoerung: st };
      let bewegt = false;
      const ziel = zyl.map((t) => [t, this.richtung(t)] as const);
      const w = this.wege();
      for (const [t, d] of ziel) {
        const x = this.z.zyl.get(t.n)!, neu = Math.max(0, Math.min(1, x + d / 2));
        if (neu === x) continue;
        bewegt = true;
        const [voll, leer] = d > 0 ? ['A', 'B'] : ['B', 'A'];
        const ab = (!t.ew || d < 0) && !this.z.druck.has(`${t.n}.${leer}`), zu = !t.ew || d > 0;
        const art = ab && !this.entlueftung(w, true).has(`${t.n}.${leer}`) ? 'ab' : zu && !this.flut(['P'], w, true).has(`${t.n}.${voll}`) ? 'zu' : undefined;
        if (art) l.drossel.get(t.n)![d > 0 ? '+' : '-'] = art;
        this.z.zyl.set(t.n, neu);
        const weg = l.weg.get(t.n)!;
        if (x === 0.5 && weg[weg.length - 1] === neu) l.zuckt.add(t.n);
        if (neu !== 0.5 && weg[weg.length - 1] !== neu) weg.push(neu);
        if (weg.length > 6) { l.dauernd = true; return l; }
      }
      if (los.length) { los.forEach((n) => this.z.gedrueckt.delete(n)); los = []; continue; }
      if (bewegt) continue;
      // Ruhe: laufende Zeiten ablaufen lassen
      const warten = this.teile.find((t) => t.t === 'last' && t.art === 'zeit' && !this.z.zeit.has(t.n) && (t.rueck ? this.z.relais.has(t.n) && !this.z.last.has(t.n) : this.z.last.has(t.n) && !this.z.relais.has(t.n)));
      if (!warten || warten.t !== 'last' || vorZeit) return l;
      l.vorZeit ??= { zyl: new Map(this.z.zyl), an: new Set([...this.z.last, ...this.z.relais]) };
      this.z.zeit.add(warten.n);
    }
    return { ...l, dauernd: true };
  }
  schritt(s: Schritt, vorZeit = false): Lauf {
    [...(s.druecke ?? []), ...(s.tippe ?? [])].forEach((n) => this.z.gedrueckt.add(n));
    s.los?.forEach((n) => this.z.gedrueckt.delete(n));
    return this.laufe(s.tippe, vorZeit);
  }
}

const liste = (x: string[]) => (x.length < 2 ? x.join('') : `${x.slice(0, -1).join(', ')} und ${x[x.length - 1]}`);
const lageVon = (n: string, x: number, zyl: boolean) => `${n} ist ${zyl ? (x === 1 ? 'ausgefahren' : x === 0 ? 'eingefahren' : 'in der Mitte') : x ? 'ein' : 'aus'}`;
const wegText = (w: number[] | 'dauernd') => (w === 'dauernd' ? 'pendelt dauernd hin und her' : w.length < 2 ? `bleibt ${w[0] === 1 ? 'ausgefahren' : w[0] === 0 ? 'eingefahren' : 'in der Mitte stehen'}` : `fährt ${w.slice(1).map((x) => (x ? 'aus' : 'ein')).join(', dann ')}`);
const gruppe = (x: string[] | undefined, taste: string, sensor: string) => {
  const b = (x ?? []).filter((n) => /^–B/.test(n)), t = (x ?? []).filter((n) => !/^–B/.test(n));
  return [t.length ? `${liste(t)} ${taste}` : '', b.length ? `${liste(b)} ${sensor}` : ''];
};
/** Rastende Schalter und Motorschutzrelais drückt man nicht wie einen Taster: eigene Wörter im Probelauf. */
const tun = (s: Schritt, teile: Teil[] = []) => {
  const art = (b: string) => new Set(teile.flatMap((t) => (t.t === 'kontakt' && t.bet === b ? [t.n] : [])));
  const rast = art('schalter'), thermo = art('thermo');
  const ohne = (x?: string[]) => x?.filter((n) => !rast.has(n) && !thermo.has(n));
  const teil = (x: string[] | undefined, m: Set<string>, wort: string) => { const n = (x ?? []).filter((y) => m.has(y)); return n.length ? `${liste(n)} ${wort}` : ''; };
  return [
    ...gruppe(ohne(s.druecke), 'gedrückt', 'betätigt'), teil(s.druecke, rast, 'eingeschaltet'), teil(s.druecke, thermo, 'ausgelöst'),
    ...gruppe(ohne(s.tippe), 'kurz gedrückt', 'kurz betätigt'), teil(s.tippe, rast, 'kurz eingeschaltet'), teil(s.tippe, thermo, 'kurz ausgelöst'),
    ...gruppe(ohne(s.los), 'losgelassen', 'nicht mehr betätigt'), teil(s.los, rast, 'ausgeschaltet'), teil(s.los, thermo, 'zurückgestellt'),
  ].filter(Boolean).join(', ') || 'Grundstellung';
};

/** Lage der Zylinder und Leuchten (ein = 1) nach dem Einschalten, pro Fall. */
export const grundstellung = (teile: Teil[], leitungen: Leitung[], faelle: Fall[]): Record<string, number>[] => faelle.map((f) => {
  const a = new Anlage(teile, leitungen, f.start), l = a.laufe();
  return l.stoerung ? {} : l.dauernd ? { '': -1 } : { ...Object.fromEntries(a.z.zyl), ...Object.fromEntries(teile.flatMap((t) => (t.t === 'last' && t.art === 'leuchte' ? [[t.n, a.z.last.has(t.n) ? 1 : 0]] : []))) };
});
/** Kurzschluss oder Luftverlust beim Halten und Loslassen: jede Taste einzeln, dann alle zusammen. Ein Eintrag pro Versuch. */
export const stoerungen = (teile: Teil[], leitungen: Leitung[], faelle: Fall[]): { text: string; st?: string }[] => {
  const tasten = [...new Set(faelle.flatMap((f) => f.schritte.flatMap((s) => [...(s.druecke ?? []), ...(s.tippe ?? [])])))];
  return [...tasten.map((n) => [n]), tasten].map((d) => {
    const a = new Anlage(teile, leitungen);
    a.laufe();
    const halt = a.schritt({ druecke: d }).stoerung;
    return halt ? { text: tun({ druecke: d }, teile), st: halt } : { text: tun({ los: d }, teile), st: a.schritt({ los: d }).stoerung };
  });
};
/** Spielt alle Fälle durch und beschreibt jeden Schritt in einem Satz. ruhe: Grundstellung der Musterlösung, sie muss auch stimmen. */
export function probelauf(teile: Teil[], leitungen: Leitung[], faelle: Fall[], ruhe?: Record<string, number>[]): Probelauf {
  const zeilen: Probelauf['zeilen'] = [];
  const ist = ruhe && grundstellung(teile, leitungen, faelle);
  for (const [i, f] of faelle.entries()) {
    const a = new Anlage(teile, leitungen, f.start);
    const vor = a.laufe(), kopf = f.name ? `${f.name}: ` : '';
    if (vor.stoerung) { zeilen.push({ text: `${kopf}Grundstellung. ${vor.stoerung}`, ok: false }); continue; }
    const n = ruhe && ist && Object.keys(ruhe[i]).find((x) => x && ruhe[i][x] !== ist[i][x]);
    if (n) {
      zeilen.push({ text: `${kopf}Grundstellung → Soll: ${lageVon(n, ruhe[i][n], a.z.zyl.has(n))}. Ist: ${vor.dauernd ? 'Es bewegt sich dauernd etwas, ohne dass du drückst' : lageVon(n, ist[i][n], a.z.zyl.has(n))}.`, ok: false });
      continue;
    }
    for (const s of f.schritte) {
      const l = a.schritt(s, s.zeitLaeuft), soll: string[] = [];
      if (l.stoerung) { zeilen.push({ text: `${kopf}${tun(s, teile)}. ${l.stoerung}`, ok: false }); break; }
      let ok = true;
      // Pendelt dieser Zylinder zwischen beiden Endlagen? (Ein anderer kann gleichzeitig stehen.)
      const pendelt = (n: string) => l.dauernd && l.weg.get(n)!.length > 3, irgendeiner = [...a.z.zyl.keys()].some(pendelt);
      const pruefe = (gut: boolean, gutText: string, istText: string) => { ok &&= gut; soll.push(gut ? gutText : `Soll: ${gutText}. Ist: ${istText}`); };
      for (const [n, w] of Object.entries(s.weg ?? {})) {
        const ist = pendelt(n) ? 'dauernd' : [...l.weg.get(n)!], zuckt = l.zuckt.has(n), steht = !zuckt && ist !== 'dauernd' && a.z.zyl.get(n) === 0.5;
        pruefe(!zuckt && !steht && JSON.stringify(ist) === JSON.stringify(w), `${n} ${wegText(w)}`, zuckt ? `${n} fährt los und kehrt vor der Endlage um` : steht ? `${n} bleibt unterwegs stehen` : `${n} ${wegText(ist)}`);
      }
      for (const [n, v] of Object.entries(s.vorZeit ?? {})) {
        const vz = l.vorZeit, zyl = a.z.zyl.has(n), x = !vz ? -1 : zyl ? vz.zyl.get(n)! : vz.an.has(n) ? 1 : 0;
        pruefe(x === v, `vor Ablauf der Zeit: ${lageVon(n, v, zyl)}`, vz ? lageVon(n, x, zyl) : 'kein Zeitrelais läuft');
      }
      for (const [n, v] of Object.entries(s.dann ?? {})) {
        if (a.z.zyl.has(n)) { const x = pendelt(n) || (l.dauernd && l.zuckt.has(n)) ? -1 : a.z.zyl.get(n); pruefe(x === v, `${n} ist ${v ? 'ausgefahren' : 'eingefahren'}`, x === -1 ? `${n} pendelt dauernd` : `${n} ist ${x === 1 ? 'ausgefahren' : x === 0 ? 'eingefahren' : 'in der Mitte'}`); }
        else { const x = a.z.last.has(n) || a.z.relais.has(n) ? 1 : 0, blinkt = l.dauernd && !irgendeiner; pruefe(!blinkt && x === v, `${n} ist ${v ? 'ein' : 'aus'}`, blinkt ? 'es schaltet dauernd ein und aus' : `${n} ist ${x ? 'ein' : 'aus'}`); }
      }
      for (const [n, g] of Object.entries(s.gedrosselt ?? {})) for (const r of ['+', '-'] as const) if (g[r]) {
        const ist = l.drossel.get(n)?.[r];
        pruefe(ist === g[r], `${n} ${r === '+' ? 'fährt langsam aus' : 'fährt langsam ein'} (${g[r] === 'ab' ? 'Abluft' : 'Zuluft'} gedrosselt)`, ist ? `die ${ist === 'ab' ? 'Abluft' : 'Zuluft'} ist gedrosselt` : 'er fährt ungedrosselt');
      }
      zeilen.push({ text: `${kopf}${tun(s, teile)}${s.zeitLaeuft ? ' (Zeit noch nicht abgelaufen)' : ''} → ${soll.join('; ')}.`, ok });
      if (!ok) break; // Folgeschritte wären auch falsch
    }
  }
  // Gleiche Störung in mehreren Fällen nur einmal melden
  return { ok: zeilen.every((z) => z.ok), zeilen: zeilen.filter((z, i) => z.ok || zeilen.findIndex((x) => x.text === z.text) === i) };
}
