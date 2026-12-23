// Bild-Check: öffnet die Galerie (#/galerie) in Chromium und prüft jedes Bauteilbild.
//   1. Überlappende Beschriftungen (zwei Texte decken sich)
//   2. Schrift am Handy (390 px breit) zu klein
//   3. Inhalt ausserhalb des Blatts (ausserhalb 640 × h)
//   4. Abgesetzte Welle ohne Absatzkante (Umriss-Polygon symmetrisch zur Mittellinie, ⌀ im Bild,
//      aber an einem Absatz keine durchgehende Volllinie). Wellen mit d.welle() zeichnen.
// Aufruf: cd app && npm run bildcheck            (Startwerte 1,2,3)
//         npm run bildcheck -- --seeds 1,2,3,4,5 --screens <ordner>   (zusätzlich Screenshots 390/1440 px)
//         npm run bildcheck -- --kapitel fraesen,bohren   (nur diese Kapitel, schneller; «Behoben» nur für diese Kapitel)
//         npm run bildcheck -- --fach fertigung          (nur dieses Fach)
//         npm run bildcheck -- --alle                     (bekannte Funde auch zeigen)
//         npm run bildcheck -- --ausnahmen-neu   (schreibt alle heutigen Funde als Ausnahmen, nur bewusst benutzen)
//         npm run bildcheck -- --schritte --kapitel dreh [--ids d1,d2]   (Schrittbilder der Bild-Erklärung statt Aufgabenbilder)
//         npm run bildcheck -- --zufall --seeds 1,2,3,4,5   (ohne Buchwerte: erst() liefert sofort Zufallswerte)
// Screenshots: je Bild ein PNG (<ordner>/<breite>/<kapitel>_<id>.png), nur für den ersten Startwert.
//   Ohne --kapitel/--fach sind das über 2000 Bilder je Breite; besser mit Filter.
// Bekannte Funde stehen in bildcheck/ausnahmen.json. Nur neue Funde lassen den Check scheitern.
// Braucht Playwright mit Chromium (in der Cloud-Umgebung vorhanden, lokal: npm i -D playwright && npx playwright install chromium).
import { createRequire } from 'node:module';
import { readFileSync, realpathSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createServer } from 'vite';

const HIER = dirname(fileURLToPath(import.meta.url));
const APP = join(HIER, '..');
const AUSNAHMEN = join(HIER, 'ausnahmen.json');

/** Grenzwerte. Begründung in docs/ZEICHENNORM.md, Abschnitt «Bild-Check». */
export const GRENZEN = {
  /** Kleinste Schriftgrösse am Handy in CSS-Pixeln (Schriftgrad, nicht Versalhöhe). */
  schriftMinPx: 9,
  /** Zwei Texte überlappen, wenn die Schnittfläche mehr als diesen Anteil der kleineren Fläche deckt. */
  ueberlappAnteil: 0.12,
  /** Anteil der Texthöhe, der oben und unten als Leerraum gilt (Zeilenhöhe minus Schrift). */
  zeilenRand: 0.15,
  /** Toleranz am Blattrand in Bildeinheiten. */
  randTol: 1,
};

const arg = (n, d) => {
  const i = process.argv.indexOf(n);
  return i > 0 ? process.argv[i + 1] : d;
};
const seeds = String(arg('--seeds', '1,2,3')).split(',').map(Number);
const screens = arg('--screens', '');
const schritte = process.argv.includes('--schritte');
const zufall = process.argv.includes('--zufall');
const nurIds = String(arg('--ids', '')).trim();
const neuSchreiben = process.argv.includes('--ausnahmen-neu');
const nurKapitel = String(arg('--kapitel', '')).split(',').map((s) => s.trim()).filter(Boolean);
const nurFach = String(arg('--fach', '')).trim();
const gefiltert = nurKapitel.length > 0 || !!nurFach;
if (gefiltert && neuSchreiben) {
  console.error('--ausnahmen-neu geht nur ohne --kapitel/--fach (sonst würden fremde Ausnahmen gelöscht).');
  process.exit(2);
}
if (zufall && neuSchreiben) {
  console.error('--ausnahmen-neu geht nicht mit --zufall (sonst würden Ausnahmen der Buchwerte gelöscht).');
  process.exit(2);
}
/** Wartezeit für das Aufbauen der Galerie. Ganze Galerie unter Last (parallele Chats) braucht über 30 s. */
const WARTEN = 240000;

let chromium;
try {
  chromium = createRequire(import.meta.url)('playwright').chromium;
} catch {
  console.error('Playwright fehlt. Lokal: npm i -D playwright && npx playwright install chromium');
  process.exit(2);
}

/** Läuft im Browser: misst alle Bilder der Galerie. */
function messen(g) {
  const funde = [];
  const schnitt = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  for (const fig of document.querySelectorAll('figure.galerie-bild')) {
    const bild = fig.dataset.bild;
    const svg = fig.querySelector('svg');
    if (!svg) continue;
    const ctm = svg.getScreenCTM();
    const inv = ctm.inverse();
    const skala = ctm.a;
    const texte = [...svg.querySelectorAll('text')].filter((t) => t.textContent.trim());
    // 2. Schrift zu klein (nur am Handy gemessen)
    if (g.handy) {
      let klein = null;
      for (const t of texte) {
        const fs = parseFloat(getComputedStyle(t).fontSize) * skala;
        if (fs < g.schriftMinPx && (!klein || fs < klein.fs)) klein = { fs, t: t.textContent.trim().slice(0, 30) };
      }
      if (klein) funde.push({ bild, typ: 'schrift', text: `«${klein.t}» nur ${klein.fs.toFixed(1)} px (min. ${g.schriftMinPx} px)` });
    }
    // 1. Überlappende Beschriftungen
    // Kern der Zeile: Der Rahmen eines Texts enthält Leerraum über und unter der Schrift (Zeilenhöhe).
    // Ohne diesen Rand gelten zweizeilige Texte und gestapelte Abmasse nicht als Überlappung.
    // Senkrecht gedrehter Text (z. B. Masszahl an senkrechter Masslinie): Leerraum liegt links und rechts.
    const kern = (t) => {
      const r = t.getBoundingClientRect(), m = t.getCTM();
      if (m && Math.abs(m.b) > Math.abs(m.a)) {
        const d = r.width * g.zeilenRand;
        return { left: r.left + d, right: r.right - d, top: r.top, bottom: r.bottom, width: r.width - 2 * d, height: r.height };
      }
      const d = r.height * g.zeilenRand;
      return { left: r.left, right: r.right, top: r.top + d, bottom: r.bottom - d, width: r.width, height: r.height - 2 * d };
    };
    const boxen = texte.map((t) => ({ r: kern(t), t: t.textContent.trim().slice(0, 24) }));
    for (let i = 0; i < boxen.length; i++)
      for (let j = i + 1; j < boxen.length; j++) {
        const a = boxen[i].r, b = boxen[j].r;
        const kl = Math.min(a.width * a.height, b.width * b.height);
        if (kl > 0 && schnitt(a, b) > g.ueberlappAnteil * kl)
          funde.push({ bild, typ: 'ueberlappung', text: `«${boxen[i].t}» deckt «${boxen[j].t}»` });
      }
    // 3. Inhalt ausserhalb des Blatts
    const [bw, bh] = (svg.dataset.blatt ?? '').split(' ').map(Number);
    if (bw && bh) {
      const raus = [];
      for (const c of svg.querySelectorAll('line,rect,circle,ellipse,polygon,polyline,path,text')) {
        if (c.closest('defs,marker,pattern')) continue;
        const r = c.getBoundingClientRect();
        if (!r.width && !r.height) continue;
        const p = new DOMPoint(r.left, r.top).matrixTransform(inv), q = new DOMPoint(r.right, r.bottom).matrixTransform(inv);
        const x0 = Math.min(p.x, q.x), y0 = Math.min(p.y, q.y), x1 = Math.max(p.x, q.x), y1 = Math.max(p.y, q.y);
        const t = g.randTol;
        if (x0 < -t || y0 < -t || x1 > bw + t || y1 > bh + t)
          raus.push(`${c.tagName}${c.tagName === 'text' ? ` «${c.textContent.trim().slice(0, 20)}»` : ''} [${x0.toFixed(0)},${y0.toFixed(0)} – ${x1.toFixed(0)},${y1.toFixed(0)}]`);
      }
      if (raus.length) funde.push({ bild, typ: 'ausserhalb', text: `Blatt ${bw}×${bh}: ${raus.slice(0, 3).join('; ')}${raus.length > 3 ? ` (+${raus.length - 3})` : ''}` });
    }
  }
  // 4. Abgesetzte Welle ohne Absatzkante (Fehler kam mehrmals vor, Elias 21.12.)
  //    Ein Drehteil in der Ansicht braucht an jedem Absatz eine Körperkante über den ganzen grösseren ⌀.
  for (const fig of document.querySelectorAll('figure.galerie-bild')) {
    const svg = fig.querySelector('svg');
    // Zeichnungs-Baukasten: In Fehlerbildern und beim Kantenergänzen fehlt die Kante absichtlich (nicht im Lösungsbild)
    if (!svg || svg.dataset.absicht || !/[⌀Øø]/.test(svg.textContent)) continue;
    const inRoot = (e, x, y) => {
      const m = e.getCTM(), r = svg.getCTM();
      const q = new DOMPoint(x, y).matrixTransform(m ?? new DOMMatrix());
      return r ? q.matrixTransform(r.inverse()) : q;
    };
    const linien = [...svg.querySelectorAll('line')].filter((l) => !l.closest('defs,marker,pattern')).map((l) => {
      const a = inRoot(l, +l.getAttribute('x1'), +l.getAttribute('y1')), b = inRoot(l, +l.getAttribute('x2'), +l.getAttribute('y2'));
      const da = l.getAttribute('stroke-dasharray');
      return { x1: a.x, y1: a.y, x2: b.x, y2: b.y, strich: !!da && da !== 'none' };
    });
    for (const poly of svg.querySelectorAll('polygon')) {
      if (poly.closest('defs,marker,pattern')) continue;
      const roh = (poly.getAttribute('points') ?? '').trim().split(/[\s,]+/).map(Number);
      if (roh.length < 16 || roh.some(isNaN)) continue;
      const pts = [];
      for (let i = 0; i < roh.length; i += 2) { const q = inRoot(poly, roh[i], roh[i + 1]); pts.push([q.x, q.y]); }
      const tol = 1.5;
      if (!pts.every((a, i) => { const b = pts[(i + 1) % pts.length]; return Math.abs(a[0] - b[0]) < tol || Math.abs(a[1] - b[1]) < tol; })) continue;
      for (const quer of [false, true]) {
        // quer = Achse senkrecht: Koordinaten tauschen
        const P = quer ? pts.map(([x, y]) => [y, x]) : pts;
        const L = quer ? linien.map((l) => ({ ...l, x1: l.y1, y1: l.x1, x2: l.y2, y2: l.x2 })) : linien;
        const ys = P.map((q) => q[1]), xs = P.map((q) => q[0]);
        const c = (Math.min(...ys) + Math.max(...ys)) / 2;
        if (!P.every(([x, y]) => P.some(([u, v]) => Math.abs(u - x) < tol && Math.abs(v - (2 * c - y)) < tol))) continue;
        const xMin = Math.min(...xs), xMax = Math.max(...xs);
        const mittellinie = L.some((l) => l.strich && Math.abs(l.y1 - c) < 3 && Math.abs(l.y2 - c) < 3 && Math.min(l.x1, l.x2) <= xMin + 4 && Math.max(l.x1, l.x2) >= xMax - 4);
        if (!mittellinie) continue;
        const stufen = [...new Set(xs.map((x) => Math.round(x)))].filter((x) => x > xMin + tol && x < xMax - tol);
        const fehlt = stufen.filter((x) => {
          const yy = P.filter(([u]) => Math.abs(u - x) < tol).map(([, v]) => v);
          const lo = Math.min(...yy), hi = Math.max(...yy);
          return !L.some((l) => !l.strich && Math.abs(l.x1 - x) < tol && Math.abs(l.x2 - x) < tol && Math.min(l.y1, l.y2) <= lo + 3 && Math.max(l.y1, l.y2) >= hi - 3);
        });
        if (fehlt.length) funde.push({ bild: fig.dataset.bild, typ: 'absatzkante', text: `Welle: ${fehlt.length} Absatz ohne Kante (bei ${quer ? 'y' : 'x'} = ${fehlt.join(', ')}); mit d.welle() zeichnen` });
      }
    }
  }
  for (const p of document.querySelectorAll('.galerie-fehler')) funde.push({ bild: p.dataset.bild, typ: 'fehler', text: p.textContent });
  return { funde, bilder: document.querySelectorAll('figure.galerie-bild').length };
}

// Eigener Zwischenspeicher und kein Neuladen: So stören sich parallele Läufe und Agenten, die gerade speichern, nicht.
const CACHE = mkdtempSync(join(tmpdir(), 'bildcheck-'));
process.on('exit', () => rmSync(CACHE, { recursive: true, force: true }));
const server = await createServer({ root: APP, logLevel: 'error', cacheDir: CACHE, server: { port: 0, strictPort: false, hmr: false, watch: null, fs: { allow: [APP, realpathSync(join(APP, 'node_modules'))] } } }); // allow: node_modules darf im Worktree ein Link sein
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch();
const alle = new Map();
let anzahlBilder = 0;
try {
  for (const [breite, handy] of [[390, true], [1440, false]]) {
    const page = await browser.newPage({ viewport: { width: breite, height: 900 }, deviceScaleFactor: 1 });
    const jsFehler = [];
    page.on('pageerror', (e) => jsFehler.push(String(e)));
    page.setDefaultTimeout(WARTEN);
    // Ohne Filter Fach für Fach prüfen: Die ganze Galerie (fast 3000 Bilder) auf einer Seite
    // braucht so viel Speicher, dass Chromium abstürzt («Page crashed»), wenn parallele Chats laufen.
    let teile = nurKapitel.length ? nurKapitel.map((k) => ({ fach: nurFach, kap: k })) : [{ fach: nurFach, kap: '' }];
    // Schrift zuerst laden: einpassen() schneidet auf den Inhalt zu. Läuft es, bevor Geist geladen ist,
    // misst es Texte in der Ersatzschrift, der Ausschnitt (und damit die Schriftgrösse am Handy) wird
    // leicht anders. Das gab je nach Seite und Reihenfolge widersprüchliche Funde um 9,0 px (Q2, 12.12.).
    await page.goto(url);
    await page.evaluate(async () => {
      for (const w of ['400', '600', '700']) await document.fonts.load(`${w} 16px "Geist Variable"`);
      await document.fonts.ready;
    });
    if (!gefiltert) {
      const ids = await page.evaluate(async () => (await import('/src/faecher/index.ts')).FAECHER.map((f) => f.id));
      teile = ids.map((fach) => ({ fach, kap: '' }));
    }
    for (const seed of seeds) {
      for (const { fach, kap } of teile) {
        const filter = `${schritte ? '&schritte=1' : ''}${zufall ? '&zufall=1' : ''}${nurIds ? `&ids=${encodeURIComponent(nurIds)}` : ''}${fach ? `&fach=${encodeURIComponent(fach)}` : ''}${kap ? `&kapitel=${encodeURIComponent(kap)}` : ''}`;
        await page.goto(`${url}#/galerie?seed=${seed}${filter}`);
        await page.waitForSelector('section.galerie', { timeout: WARTEN });
        const leer = await page.evaluate(() => !document.querySelector('figure.galerie-bild svg'));
        if (leer) {
          if (seed === seeds[0] && handy) console.log(`  Hinweis: keine Bilder für ${kap || fach} (ID richtig?)`);
          continue;
        }
        // einpassen() läuft über die Lupe: warten, bis alle Bilder zugeschnitten sind
        // Nur das Bild selbst: Wurzelzeichen im Schritttext sind auch svg, werden aber nie zugeschnitten (sonst 4 min Wartezeit).
        await page.waitForFunction(() => [...document.querySelectorAll('figure.galerie-bild .bild > svg')].every((s) => s.dataset.eingepasst), null, { timeout: WARTEN }).catch(() => {});
        const r = await page.evaluate(messen, { ...GRENZEN, handy });
        if (seed === seeds[0] && handy) anzahlBilder += r.bilder;
        for (const f of r.funde) {
          const k = `${f.bild}|${f.typ}`;
          if (!alle.has(k)) alle.set(k, { ...f, seed, breite });
        }
        if (screens && seed === seeds[0]) {
          // Je Bild ein Screenshot: Ein ganzseitiges Bild der Galerie ist zu gross für Chromium («Unable to capture screenshot»).
          const ordner = join(screens, String(breite));
          mkdirSync(ordner, { recursive: true });
          for (const fig of await page.$$('figure.galerie-bild')) {
            const name = String(await fig.getAttribute('data-bild')).replace(/[^\w.-]+/g, '_');
            await fig.screenshot({ path: join(ordner, `${name}.png`) });
          }
        }
      }
    }
    for (const e of jsFehler) alle.set(`js|${e}`, { bild: 'js', typ: 'js-fehler', text: e, breite });
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}

const ausnahmen = (() => {
  try {
    return JSON.parse(readFileSync(AUSNAHMEN, 'utf8'));
  } catch {
    return {};
  }
})();

if (neuSchreiben) {
  const neu = {};
  for (const [k, f] of [...alle].sort()) neu[k] = ausnahmen[k] ?? f.text;
  writeFileSync(AUSNAHMEN, JSON.stringify(neu, null, 2) + '\n');
  console.log(`${Object.keys(neu).length} Ausnahmen geschrieben: ${AUSNAHMEN}`);
}

const neu = [...alle].filter(([k]) => !(k in ausnahmen));
// Mit Filter nur Ausnahmen der geprüften Kapitel als «behoben» melden (Schlüssel: <kapitel>/<id>|typ).
// Mit --fach allein ist die Kapitelliste unbekannt: dann keine «Behoben»-Meldung.
const geprueft = (k) => (schritte || nurIds || zufall ? false : !gefiltert ? true : nurKapitel.some((kap) => k.startsWith(`${kap}/`)));
const erledigt = Object.keys(ausnahmen).filter((k) => geprueft(k) && !alle.has(k));
const zaehle = (typ) => [...alle.values()].filter((f) => f.typ === typ).length;
console.log(`Bild-Check: ${anzahlBilder} Bilder, Startwerte ${seeds.join(',')}${zufall ? ' ohne Buchwerte' : ''}${gefiltert ? ` (nur ${[nurFach, ...nurKapitel].filter(Boolean).join(', ')})` : ''}`);
console.log(`  Überlappung ${zaehle('ueberlappung')} · Schrift ${zaehle('schrift')} · ausserhalb ${zaehle('ausserhalb')} · Absatzkante ${zaehle('absatzkante')} · Fehler ${zaehle('fehler') + zaehle('js-fehler')}`);
console.log(`  davon bekannt (ausnahmen.json): ${alle.size - neu.length}, neu: ${neu.length}`);
if (erledigt.length) console.log(`  Behoben, bitte aus ausnahmen.json löschen: ${erledigt.length}\n    ${erledigt.join('\n    ')}`);
if (process.argv.includes('--alle')) for (const [k, f] of alle) if (k in ausnahmen) console.log(`  bekannt ${f.typ.padEnd(12)} ${f.bild}  ${f.text}  (Startwert ${f.seed}, ${f.breite} px)`);
for (const [, f] of neu) console.log(`  NEU ${f.typ.padEnd(12)} ${f.bild}  ${f.text}  (Startwert ${f.seed}, ${f.breite} px)`);
process.exit(neu.length && !neuSchreiben ? 1 : 0);
