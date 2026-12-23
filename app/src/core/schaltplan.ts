// Schaltplan verbinden: Netze vergleichen, Punkte zählen und Leitungen automatisch rechtwinklig führen.
// Ein Netz = alle Anschlüsse, die leitend verbunden sind. Darum ist die Reihenfolge der Leitungen egal.
import type { Ask, Klemme, Leitung, SchaltplanAsk } from './types';
import type { Teil, Urteil } from './pruefen';

type Pt = [number, number];
export const isSchaltplan = (a: Ask): a is SchaltplanAsk => a.kind === 'schaltplan';

// ---------- Netze ----------

/** Netznummer pro Anschluss (union-find). */
export function netze(ids: string[], leitungen: Leitung[]): Map<string, string> {
  const v = new Map(ids.map((i) => [i, i]));
  const w = (i: string): string => { let x = i; while (v.get(x) !== x) x = v.get(x) ?? (v.set(x, x), x); return x; };
  for (const [a, b] of leitungen) v.set(w(a), w(b));
  return new Map([...v.keys()].map((i) => [i, w(i)]));
}
const gruppen = (n: Map<string, string>): string[][] => {
  const g = new Map<string, string[]>();
  n.forEach((k, i) => g.set(k, [...(g.get(k) ?? []), i]));
  return [...g.values()];
};
const verschieden = (ids: string[], n: Map<string, string>) => new Set(ids.map((i) => n.get(i))).size;

/** Netze der Musterlösung, die noch zu verbinden sind, mit der Anzahl nötiger Leitungen. */
export function sollNetze(a: SchaltplanAsk): { ids: string[]; max: number; warum?: string }[] {
  const ids = a.klemmen.map((k) => k.id), fest = netze(ids, a.fest ?? []);
  return gruppen(netze(ids, [...(a.fest ?? []), ...a.soll]))
    .map((g) => ({ ids: g, max: verschieden(g, fest) - 1, warum: a.soll.map((l, i) => (g.includes(l[0]) ? a.warum?.[i] : '')).filter(Boolean).join(' ') }))
    .filter((g) => g.max > 0);
}
export const schaltplanPunkte = (a: SchaltplanAsk) => a.punkte ?? sollNetze(a).reduce((s, g) => s + g.max, 0) + (a.plaetze?.length ?? 0);

const kurz = (a: SchaltplanAsk, id: string) => a.klemmen.find((k) => k.id === id)?.name ?? id;

export function pruefeSchaltplan(leitungen: Leitung[], wahl: Record<string, string>, a: SchaltplanAsk): Urteil {
  const plaetze = a.plaetze ?? [];
  if (!leitungen.length && !plaetze.some((p) => wahl[p.id])) return { ok: false, leer: true, msg: 'Verbinde zuerst zwei Anschlüsse: beide nacheinander im Bild antippen.' };
  const ids = a.klemmen.map((k) => k.id), alle = [...(a.fest ?? []), ...leitungen];
  const ist = netze(ids, alle), soll = netze(ids, [...(a.fest ?? []), ...a.soll]);
  const teile: Teil[] = [], msg: string[] = [];
  let platzOk = true;
  for (const p of plaetze) {
    const w = wahl[p.id], ok = !!w && p.richtig.includes(w);
    teile.push({ name: p.name, p: ok ? 1 : 0, max: 1, warum: p.warum });
    if (ok) continue;
    platzOk = false;
    msg.push(w ? `<b>${p.name}</b>: ${p.optionen.find((o) => o.id === w)?.msg ?? 'Dieses Bauteil passt nicht.'}` : `<b>${p.name}</b>: Das Bauteil fehlt noch.`);
  }
  let fehlt = 0;
  for (const g of sollNetze(a)) {
    const p = Math.max(0, g.max + 1 - verschieden(g.ids, ist));
    fehlt += g.max - p;
    teile.push({ name: g.ids.map((i) => kurz(a, i)).join(' ↔ '), p, max: g.max, warum: g.warum || undefined });
  }
  // Zu viel: ein Netz verbindet Anschlüsse, die in der Lösung getrennt sind
  const zuviel = gruppen(ist).reduce((s, g) => s + verschieden(g, soll) - 1, 0);
  if (zuviel) teile.push({ name: zuviel === 1 ? '1 Leitung zu viel' : `${zuviel} Leitungen zu viel`, p: -0.5 * zuviel, max: 0 });

  if (!plaetze.every((p) => wahl[p.id])) {
    if (fehlt) msg.push(fehlt === 1 ? 'Eine Leitung fehlt noch.' : `${fehlt} Leitungen fehlen noch.`);
    return { ok: false, msg: msg.join('<br>'), teile };
  }
  const gleich = !fehlt && !zuviel;
  if (a.probe) {
    const pr = a.probe(alle, wahl);
    // Jedes Bauteil der Musterlösung muss angeschlossen sein, sonst fehlt etwas, auch wenn der Ablauf stimmt
    const lose = sollNetze(a).flatMap((g) => g.ids).filter((i) => { const n = ist.get(i); return !ids.some((j) => j !== i && ist.get(j) === n); });
    // Anderer Plan, der funktioniert: volle Punkte, kein Vergleich mit der Musterlösung (sonst stünde überall ✗)
    const voll = schaltplanPunkte(a);
    if (pr.ok && platzOk && !lose.length) return gleich ? { ok: true, teile } : { ok: true, teile: [{ name: 'Probelauf bestanden', p: voll, max: voll }], msg: 'Richtig. Dein Plan ist anders als die Musterlösung, er funktioniert aber genauso.' };
    pr.zeilen.filter((z) => !z.ok).slice(0, 3).forEach((z) => msg.push(`Probelauf: ${z.text}`));
    if (lose.length) msg.push(`Noch nicht angeschlossen: ${[...new Set(lose.map((i) => kurz(a, i)))].slice(0, 4).join(', ')}.`);
  } else {
    if (gleich && platzOk) return { ok: true, teile };
    if (fehlt) msg.push(fehlt === 1 ? 'Eine Leitung fehlt noch.' : `${fehlt} Leitungen fehlen noch.`);
    if (zuviel) msg.push(zuviel === 1 ? 'Eine Leitung gehört nicht dorthin.' : `${zuviel} Leitungen gehören nicht dorthin.`);
  }
  return { ok: false, msg: msg.join('<br>') || 'Der Plan funktioniert noch nicht.', teile };
}

// ---------- Leitungen führen ----------

export interface Strecke { x1: number; y1: number; x2: number; y2: number; /** Index der Leitung */ i: number }
export interface Fuehrung { strecken: Strecke[]; punkte: { x: number; y: number; i: number }[]; /** Leitungen, die keinen freien Weg fanden */ schlecht: number[] }

const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1]; // rechts, unten, links, oben
const RI = { r: 0, u: 1, l: 2, o: 3 } as const;
const RASTER = 10;
const cache = new Map<string, Fuehrung>();

/** Rechtwinklige Wege für alle Leitungen: um Bauteile herum, gleiche Netze gemeinsam, fremde Netze nur gekreuzt. */
export function fuehre(a: Pick<SchaltplanAsk, 'klemmen' | 'sperr' | 'weich'>, leitungen: Leitung[]): Fuehrung {
  const key = JSON.stringify([a.klemmen.map((k) => [k.id, k.x, k.y, k.x2, k.ri]), a.sperr, a.weich, leitungen]);
  const alt = cache.get(key);
  if (alt) return alt;
  const f = rechne(a, leitungen);
  if (cache.size > 400) cache.clear();
  cache.set(key, f);
  return f;
}

function rechne(a: Pick<SchaltplanAsk, 'klemmen' | 'sperr' | 'weich'>, leitungen: Leitung[]): Fuehrung {
  const { klemmen, sperr, weich = [] } = a;
  const kl = new Map(klemmen.map((k) => [k.id, k]));
  const netz = netze(klemmen.map((k) => k.id), leitungen);
  // Raster: alle 10 Einheiten, dazu genau die Koordinaten der Anschlüsse
  const achse = (fix: number[], von: number, bis: number) => {
    const f = [...new Set(fix)];
    const out = [...f];
    for (let v = von; v <= bis; v += RASTER) if (f.every((x) => Math.abs(x - v) >= 7)) out.push(v);
    return out.sort((x, y) => x - y);
  };
  const alleX = [...klemmen.flatMap((k) => (k.x2 === undefined ? [k.x] : [])), ...sperr.flatMap((r) => [r[0], r[0] + r[2]])];
  const alleY = [...klemmen.map((k) => k.y), ...sperr.flatMap((r) => [r[1], r[1] + r[3]])];
  const xs = achse(klemmen.filter((k) => k.x2 === undefined).map((k) => k.x), Math.max(6, Math.min(...alleX) - 40), Math.min(634, Math.max(...alleX) + 40));
  const ys = achse(klemmen.map((k) => k.y), Math.min(...alleY) - 30, Math.max(...alleY) + 30);
  const NX = xs.length, NY = ys.length, id = (i: number, j: number) => j * NX + i;
  const drin = (r: number[], x: number, y: number, e = 0) => x > r[0] - e && x < r[0] + r[2] + e && y > r[1] - e && y < r[1] + r[3] + e;
  // Kosten und Sperren pro Kante (nach rechts 0, nach unten 1)
  const kosten = [new Float64Array(NX * NY), new Float64Array(NX * NY)];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) for (const o of [0, 1]) {
    const x2 = i + (o ? 0 : 1), y2 = j + (o ? 1 : 0);
    if (x2 >= NX || y2 >= NY) { kosten[o][id(i, j)] = Infinity; continue; }
    const mx = (xs[i] + xs[x2]) / 2, my = (ys[j] + ys[y2]) / 2, len = xs[x2] - xs[i] + ys[y2] - ys[j];
    const zu = sperr.some((r) => drin(r, mx, my, 3) || drin(r, xs[i], ys[j]) || drin(r, xs[x2], ys[y2]));
    kosten[o][id(i, j)] = zu ? Infinity : len * (weich.some((r) => drin(r, mx, my, 2)) ? 6 : 1);
  }
  const kante: (string | undefined)[][] = [new Array(NX * NY), new Array(NX * NY)]; // Netz auf der Kante
  const besitzer: number[][] = [new Array(NX * NY), new Array(NX * NY)];
  const knoten = new Map<number, Map<string, number>>(); // Knoten → Netz → Richtungsmaske
  const merke = (n: number, net: string, maske: number) => {
    const m = knoten.get(n) ?? new Map<string, number>();
    m.set(net, (m.get(net) ?? 0) | maske); knoten.set(n, m);
  };
  const xi = new Map(xs.map((x, i) => [x, i])), yi = new Map(ys.map((y, j) => [y, j]));
  const gegen = (d: number) => (d + 2) % 4;
  // Anschlüsse und Schienen belegen
  for (const k of klemmen) {
    const j = yi.get(k.y)!, net = netz.get(k.id)!;
    if (k.x2 === undefined) merke(id(xi.get(k.x)!, j), net, 1 << gegen(RI[k.ri]));
    else {
      const auf = xs.map((x, i) => ({ x, i })).filter((q) => q.x >= k.x && q.x <= k.x2!);
      auf.forEach(({ i }, n) => {
        merke(id(i, j), net, 0b101); // läuft waagrecht durch
        if (n < auf.length - 1) kante[0][id(i, j)] = net;
      });
    }
  }
  const strecken: Strecke[] = [], schlecht: number[] = [];

  leitungen.forEach(([von, nach], nr) => {
    let A = kl.get(von)!, B = kl.get(nach)!;
    if (!A || !B || von === nach) return;
    if (A.x2 !== undefined && B.x2 === undefined) [A, B] = [B, A];
    const net = netz.get(A.id)!;
    const ja = yi.get(A.y)!, jb = yi.get(B.y)!;
    const starts = A.x2 === undefined ? [xi.get(A.x)!] : xs.map((x, i) => ({ x, i })).filter((q) => q.x >= A.x && q.x <= A.x2!).map((q) => q.i);
    const ziel = new Set(B.x2 === undefined ? [id(xi.get(B.x)!, jb)] : xs.map((x, i) => ({ x, i })).filter((q) => q.x >= B.x && q.x <= B.x2!).map((q) => id(q.i, jb)));
    const rein = gegen(RI[B.ri]), raus = RI[A.ri];
    const dist = new Map<number, number>(), vor = new Map<number, number>();
    const heap: [number, number][] = [];
    const push = (f: number, s: number) => { heap.push([f, s]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const r = heap[0], l = heap.pop()!; if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return r; };
    const h = (i: number, j: number) => 0.14 * (Math.abs(ys[j] - B.y) + (B.x2 === undefined ? Math.abs(xs[i] - B.x) : 0));
    for (const i of starts) { const s = id(i, ja) * 5 + 4; dist.set(s, 0); push(h(i, ja), s); } // Richtung 4 = noch keine
    let ende = -1;
    while (heap.length) {
      const [, s] = pop();
      const n = Math.floor(s / 5), dir = s % 5, i = n % NX, j = Math.floor(n / NX), g = dist.get(s)!;
      if (dir < 4 && ziel.has(n) && dir === rein) { ende = s; break; }
      const fremd = [...(knoten.get(n) ?? [])].filter(([x]) => x !== net);
      for (let d = 0; d < 4; d++) {
        if (dir === 4 ? d !== raus : d === gegen(dir)) continue;
        if (dir < 4 && d !== dir && fremd.length) continue; // auf fremder Leitung nur geradeaus kreuzen
        const ni = i + DX[d], nj = j + DY[d];
        if (ni < 0 || nj < 0 || ni >= NX || nj >= NY) continue;
        const o = d % 2, e = d < 2 ? id(i, j) : id(ni, nj);
        let c = kosten[o][e];
        if (!isFinite(c)) continue;
        const da = kante[o][e];
        if (da !== undefined && da !== net) continue;
        const m = id(ni, nj), quer = d % 2 ? 0b101 : 0b1010;
        const fr = [...(knoten.get(m) ?? [])].filter(([x]) => x !== net);
        if (fr.some(([, maske]) => maske !== quer)) continue; // nur senkrecht über eine gerade Leitung
        if (da === net) c *= 0.15;
        else {
          // Abstand zu parallelen Leitungen
          for (const v of [-1, 1]) {
            const pi = i + (o ? v : 0), pj = j + (o ? 0 : v), qi = ni + (o ? v : 0), qj = nj + (o ? 0 : v);
            if (pi < 0 || pj < 0 || pi >= NX || pj >= NY) continue;
            const pe = d < 2 ? id(pi, pj) : id(qi, qj);
            if (kante[o][pe] !== undefined) c += 14;
          }
        }
        if (dir < 4 && d !== dir) c += 22;
        if (fr.length) c += 16;
        const t = m * 5 + d, gn = g + c;
        if (gn < (dist.get(t) ?? Infinity)) { dist.set(t, gn); vor.set(t, s); push(gn + h(ni, nj), t); }
      }
    }
    if (ende < 0) {
      schlecht.push(nr);
      const x1 = A.x2 === undefined ? A.x : Math.max(A.x, Math.min(A.x2, B.x)), x2 = B.x2 === undefined ? B.x : Math.max(B.x, Math.min(B.x2, x1));
      const my = (A.y + B.y) / 2;
      strecken.push({ x1, y1: A.y, x2: x1, y2: my, i: nr }, { x1, y1: my, x2, y2: my, i: nr }, { x1: x2, y1: my, x2, y2: B.y, i: nr });
      return;
    }
    for (let s = ende; vor.has(s); s = vor.get(s)!) {
      const t = Math.floor(s / 5), d = s % 5, f = Math.floor(vor.get(s)! / 5), o = d % 2, e = d < 2 ? f : t;
      merke(f, net, 1 << d); merke(t, net, 1 << gegen(d));
      if (kante[o][e] === undefined) { kante[o][e] = net; besitzer[o][e] = nr; }
    }
  });
  // Kanten zu Strecken zusammenfassen (jede Kante nur einmal, sonst werden Strichlinien voll)
  const eck = (n: number): Pt => [xs[n % NX], ys[Math.floor(n / NX)]];
  for (const o of [0, 1]) {
    const aussen = o ? NX : NY, innen = o ? NY : NX;
    for (let p = 0; p < aussen; p++) {
      let start = -1, wer = -1;
      for (let q = 0; q <= innen; q++) {
        const n = o ? id(p, q) : id(q, p), b = q < innen ? besitzer[o][n] ?? -1 : -1;
        if (b === wer) continue;
        if (wer >= 0) { const [x1, y1] = eck(o ? id(p, start) : id(start, p)), [x2, y2] = eck(o ? id(p, q) : id(q, p)); strecken.push({ x1, y1, x2, y2, i: wer }); }
        start = q; wer = b;
      }
    }
  }
  // Abzweige: drei oder vier Richtungen im gleichen Netz
  const punkte: Fuehrung['punkte'] = [];
  knoten.forEach((m, n) => m.forEach((maske, net) => {
    if ([0, 1, 2, 3].filter((d) => maske & (1 << d)).length < 3) return;
    const [x, y] = eck(n), i = Math.max(...leitungen.map(([v], k) => (netz.get(v) === net && strecken.some((s) => s.i === k && ((s.x1 === x && s.y1 <= y && s.y2 >= y && s.x2 === x) || (s.y1 === y && s.y2 === y && s.x1 <= x && s.x2 >= x))) ? k : -1)));
    if (i >= 0) punkte.push({ x, y, i });
  }));
  return { strecken, punkte, schlecht };
}

/** Strichart einer Leitung: Steuerleitung gestrichelt, Versorgung und Arbeitsleitung voll. */
export function gestrichelt(a: Pick<SchaltplanAsk, 'klemmen'>, l: Leitung): boolean {
  const k = l.map((i) => a.klemmen.find((x) => x.id === i));
  return k.some((x) => x?.art === 'steuer') && !k.some((x) => x?.art === 'druck');
}

/** Nächster Anschluss beim Antippen. */
export function trefferKlemme(klemmen: Klemme[], x: number, y: number, r = 30, gewaehlt?: string | null): Klemme | null {
  const weg = (k: Klemme) => Math.hypot((k.x2 === undefined ? k.x : Math.max(k.x, Math.min(k.x2, x))) - x, k.y - y) + (k.x2 === undefined ? 0 : 4);
  const naechste = (l: Klemme[], max: number) => l.reduce<[Klemme | null, number]>((b, k) => (weg(k) < b[1] ? [k, weg(k)] : b), [null, max])[0];
  const best = naechste(klemmen, r);
  // Knapp neben dem gewählten Anschluss: Gemeint ist meistens der Nachbar. Genau darauf: Auswahl aufheben.
  if (best && best.id === gewaehlt && weg(best) > 8) return naechste(klemmen.filter((k) => k !== best), Math.min(r, 2.2 * weg(best))) ?? best;
  return best;
}
