// Zeichnungs-Baukasten: Prüfen und Punkte. Masse setzen, Fehler antippen, Kanten ergänzen.
// Punkte: Jedes Element zählt. Zu viel Gesetztes gibt einen halben Punkt Abzug, aber nie weniger als 0.
import type { Ask, FehlerbildAsk, Kante, KantenArt, KantenAsk, MasseAsk, MassOrt, SchaltplanAsk, TippStelle } from './types';
import { isSchaltplan, schaltplanPunkte } from './schaltplan';
import { isZeichnen, type ZeichnenAsk } from './zeichnen';
import type { Teil, Urteil } from './pruefen';

export const ABZUG = 0.5;

export const isMasse = (a: Ask): a is MasseAsk => a.kind === 'masse';
export const isFehlerbild = (a: Ask): a is FehlerbildAsk => a.kind === 'fehlerbild';
export const isKanten = (a: Ask): a is KantenAsk => a.kind === 'kanten';
export const isBaukasten = (a: Ask): a is MasseAsk | FehlerbildAsk | KantenAsk | SchaltplanAsk | ZeichnenAsk => isMasse(a) || isFehlerbild(a) || isKanten(a) || isSchaltplan(a) || isZeichnen(a);

/** Volle Punktzahl einer Teilfrage. Ausser im Baukasten immer 1 P. */
export function maxPunkte(a: Ask): number {
  if (isMasse(a)) return a.punkte ?? a.masse.length;
  if (isFehlerbild(a)) return a.punkte ?? a.stellen.filter((s) => s.fehler).length * (a.gruende ? 2 : 1);
  if (isKanten(a)) return a.punkteTotal ?? a.soll.length;
  if (isSchaltplan(a)) return schaltplanPunkte(a);
  if (isZeichnen(a)) return a.punkte ?? a.sol.length;
  return 1;
}
export const maxAlle = (asks: Ask[]) => asks.reduce((s, a) => s + maxPunkte(a), 0);

/** Erreichte Punkte einer Teilfrage: Anteil der Punkteliste, auf halbe Punkte abgerundet. */
export function punkteVon(u: Urteil, a: Ask): number {
  const max = maxPunkte(a);
  if (u.ok) return max;
  if (!u.teile?.length) return 0;
  const voll = u.teile.reduce((s, t) => s + t.max, 0), ist = u.teile.reduce((s, t) => s + t.p, 0);
  if (voll <= 0) return 0;
  // Nicht alles richtig: nie die volle Punktzahl
  return Math.max(0, Math.min(max - 0.5, Math.floor((ist / voll) * max * 2 + 1e-9) / 2));
}

const falsch = (teile: Teil[], msg: string[]): Urteil => ({ ok: false, msg: msg.join('<br>'), teile });

// ---------- Masse setzen ----------

export const tippPunkt = (o: MassOrt): [number, number] =>
  o.tipp ?? (o.lage.art === 'h' ? [(o.lage.x1 + o.lage.x2) / 2, o.lage.y] : o.lage.art === 'v' ? [o.lage.x, (o.lage.y1 + o.lage.y2) / 2] : [o.lage.x, o.lage.y]);

/** Lösung: Mass-id → Ort-id (oder null, wenn das Mass nicht hineingehört). Jeder Ort höchstens einmal. */
export function masseLoesung(a: MasseAsk): Record<string, string | null> {
  const w: Record<string, string | null> = {};
  const belegt = new Set<string>();
  // Masse mit wenig Auswahl zuerst, mit Zurückgehen, falls ein Ort schon weg ist
  const reihe = [...a.masse].sort((x, y) => x.richtig.length - y.richtig.length);
  const setze = (i: number): boolean => {
    if (i === reihe.length) return true;
    const m = reihe[i];
    if (!m.richtig.length) { w[m.id] = null; return setze(i + 1); }
    for (const o of m.richtig) {
      if (belegt.has(o)) continue;
      belegt.add(o); w[m.id] = o;
      if (setze(i + 1)) return true;
      belegt.delete(o);
    }
    return false;
  };
  if (!setze(0)) throw new Error('Masse setzen: keine Lösung ohne doppelt belegten Ort');
  return w;
}

export function pruefeMasse(wahl: Record<string, string | null>, a: MasseAsk): Urteil {
  if (a.masse.every((m) => !wahl[m.id])) return { ok: false, leer: true, msg: 'Wähle zuerst ein Mass und tippe dann den Ort im Bild an.' };
  const msg: string[] = [];
  let offen = 0;
  const teile = a.masse.map((m): Teil => {
    const o = wahl[m.id] ?? null;
    const ok = m.richtig.length ? !!o && m.richtig.includes(o) : !o;
    if (!ok) {
      if (!o) offen++;
      else msg.push(`<b>${m.label}</b>: ${m.msg?.[o] ?? (m.richtig.length ? a.orte.find((x) => x.id === o)?.msg : m.warum) ?? 'Dieser Ort passt nicht.'}`);
    }
    return { name: `Mass ${m.label}${m.name ? ` (${m.name})` : ''}`, p: ok ? 1 : 0, max: 1, warum: m.warum };
  });
  if (offen) msg.push(offen === 1 ? 'Ein Mass fehlt noch in der Zeichnung.' : `${offen} Masse fehlen noch in der Zeichnung.`);
  return msg.length ? falsch(teile, msg) : { ok: true, teile };
}

// ---------- Fehler antippen ----------

/** Abstand des Punkts (x, y) von der Stelle (Punkt oder Strecke). */
export function abstandStelle(s: { x: number; y: number; x2?: number; y2?: number; auch?: TippStelle['auch'] }, x: number, y: number): number {
  if (s.auch?.length) return Math.min(abstandStelle({ ...s, auch: undefined }, x, y), ...s.auch.map(([a, b, c, d]) => abstandStelle({ x: a, y: b, x2: c, y2: d }, x, y)));
  const dx = (s.x2 ?? s.x) - s.x, dy = (s.y2 ?? s.y) - s.y, l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((x - s.x) * dx + (y - s.y) * dy) / l)) : 0;
  return Math.hypot(x - s.x - t * dx, y - s.y - t * dy);
}

export const FANG = 26;
/** Nächste Stelle beim Antippen, oder null, wenn nichts in der Nähe ist. */
export function trefferStelle(stellen: TippStelle[], x: number, y: number): TippStelle | null {
  let best: TippStelle | null = null, d = Infinity;
  for (const s of stellen) {
    const e = abstandStelle(s, x, y);
    if (e <= (s.r ?? FANG) && e < d) { best = s; d = e; }
  }
  return best;
}

/** wahl: Stellen-id → gewählter Grund (null = noch kein Grund). */
export function pruefeFehlerbild(wahl: Record<string, number | null>, a: FehlerbildAsk): Urteil {
  const ids = Object.keys(wahl);
  if (!ids.length) return { ok: false, leer: true, msg: 'Tippe zuerst eine Stelle in der Zeichnung an.' };
  const fehler = a.stellen.filter((s) => s.fehler);
  const msg: string[] = [], teile: Teil[] = [];
  let offen = 0;
  for (const s of fehler) {
    const da = s.id in wahl;
    if (!da) offen++;
    teile.push({ name: `Fehler: ${s.name}`, p: da ? 1 : 0, max: 1, warum: s.msg });
    if (a.gruende) {
      const g = da ? wahl[s.id] : null, ok = da && g === s.grund;
      teile.push({ name: `Grund: ${s.name}`, p: ok ? 1 : 0, max: 1, warum: a.gruende[s.grund!] });
      if (da && g === null) msg.push(`<b>${s.name}</b>: Der Grund fehlt noch.`);
      else if (da && !ok) msg.push(`<b>${s.name}</b>: Hier steckt ein Fehler, aber der Grund stimmt nicht.`);
    }
  }
  for (const s of a.stellen.filter((x) => !x.fehler && x.id in wahl)) {
    msg.push(`<b>${s.name}</b>: Hier ist kein Fehler. ${s.msg}`);
    teile.push({ name: `Kein Fehler: ${s.name}`, p: -ABZUG, max: 0, warum: s.msg });
  }
  if (offen) msg.push(offen === 1 ? 'Ein Fehler fehlt noch.' : `${offen} Fehler fehlen noch.`);
  return msg.length ? falsch(teile, msg) : { ok: true, teile };
}

// ---------- Kanten ergänzen ----------

export interface Strich { von: [number, number]; bis: [number, number]; art: KantenArt; kreis?: boolean }

const EPS = 0.6;
const schl = (p: [number, number]) => `${Math.round(p[0] * 2) / 2},${Math.round(p[1] * 2) / 2}`;

/**
 * Zerlegt einen Strich in Elementarstücke zwischen benachbarten Punkten. So ist es egal,
 * ob eine Kante in einem Zug oder in mehreren Stücken gezeichnet wird.
 */
export function stuecke(l: { von: [number, number]; bis: [number, number]; kreis?: boolean }, punkte: [number, number][]): string[] {
  if (l.kreis) return [`K${schl(l.von)}r${Math.round(Math.hypot(l.bis[0] - l.von[0], l.bis[1] - l.von[1]))}`];
  const [ax, ay] = l.von, dx = l.bis[0] - ax, dy = l.bis[1] - ay, len = Math.hypot(dx, dy);
  if (len < EPS) return [];
  const auf = [l.von, l.bis, ...punkte]
    .map((p) => ({ p, t: ((p[0] - ax) * dx + (p[1] - ay) * dy) / len, q: Math.abs((p[0] - ax) * dy - (p[1] - ay) * dx) / len }))
    .filter((e) => e.q < EPS && e.t > -EPS && e.t < len + EPS)
    .sort((a, b) => a.t - b.t);
  const out: string[] = [];
  for (let i = 1; i < auf.length; i++) if (auf[i].t - auf[i - 1].t > EPS) out.push([schl(auf[i - 1].p), schl(auf[i].p)].sort().join('–'));
  return out;
}

export const sollStrich = (k: Kante): Strich => ({ von: k.von, bis: k.bis, art: k.art ?? 'breit', kreis: k.kreis });

/** Bewertet jeden gezeichneten Strich (fürs Einfärben): richtig, falsche Linienart, zu viel. */
export function bewerteStriche(ist: Strich[], a: KantenAsk): ('ok' | 'art' | 'zuviel')[] {
  const punkte = kantenPunkte(a);
  const soll = new Map<string, KantenArt>();
  a.soll.forEach((k) => stuecke(k, punkte).forEach((s) => soll.set(s, k.art ?? 'breit')));
  const da = new Set((a.vorhanden ?? []).flatMap(([x1, y1, x2, y2]) => stuecke({ von: [x1, y1], bis: [x2, y2] }, punkte)));
  return ist.map((l) => {
    const st = stuecke(l, punkte);
    if (st.some((s) => !soll.has(s) && !da.has(s))) return 'zuviel';
    return st.some((s) => soll.has(s) && soll.get(s) !== l.art) ? 'art' : 'ok';
  });
}

/** Alle Punkte, an denen Striche geteilt werden (auch Enden vorhandener Linien). */
const kantenPunkte = (a: KantenAsk): [number, number][] => [
  ...a.punkte,
  ...(a.vorhanden ?? []).flatMap(([x1, y1, x2, y2]): [number, number][] => [[x1, y1], [x2, y2]]),
];

export function pruefeKanten(ist: Strich[], a: KantenAsk): Urteil {
  if (!ist.length) return { ok: false, leer: true, msg: 'Zeichne zuerst eine Linie: zwei Punkte im Bild antippen.' };
  const punkte = kantenPunkte(a);
  const da = new Map<string, Set<KantenArt>>();
  ist.forEach((l) => stuecke(l, punkte).forEach((s) => da.set(s, (da.get(s) ?? new Set()).add(l.art))));
  const msg: string[] = [];
  let offen = 0, art = 0, halb = 0;
  const teile = a.soll.map((k): Teil => {
    const st = stuecke(k, punkte), will = k.art ?? 'breit';
    const n = st.filter((s) => da.has(s)).length, gut = st.filter((s) => { const x = da.get(s); return x?.size === 1 && x.has(will); }).length;
    let p = 0;
    if (gut === st.length) p = 1;
    else if (n === st.length) { p = 0.5; art++; }
    else if (n) { halb++; } else offen++;
    return { name: k.name, p, max: 1, warum: k.warum };
  });
  const zuviel = bewerteStriche(ist, a).filter((x) => x === 'zuviel').length;
  if (zuviel) {
    msg.push(zuviel === 1 ? 'Eine Linie gehört nicht dorthin.' : `${zuviel} Linien gehören nicht dorthin.`);
    teile.push({ name: zuviel === 1 ? '1 Linie zu viel' : `${zuviel} Linien zu viel`, p: -ABZUG * zuviel, max: 0 });
  }
  if (art) msg.push(art === 1 ? 'Eine Kante liegt richtig, hat aber die falsche Linienart.' : `${art} Kanten liegen richtig, haben aber die falsche Linienart.`);
  if (halb) msg.push(halb === 1 ? 'Eine Kante ist noch nicht ganz gezeichnet. Sie geht weiter.' : `${halb} Kanten sind noch nicht ganz gezeichnet.`);
  if (offen) msg.push(offen === 1 ? 'Eine Kante fehlt noch.' : `${offen} Kanten fehlen noch.`);
  return msg.length ? falsch(teile, msg) : { ok: true, teile };
}
