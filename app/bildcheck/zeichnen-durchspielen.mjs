// Zeichnet jede Musterlösung des Zeichen-Trainers am simulierten Handy nach (Zeigerereignisse) und prüft «Alles richtig».
// Aufruf: node bildcheck/zeichnen-durchspielen.mjs [--ids zts1,ztl1] [--screens ordner] [--breite 390]
import { createServer } from 'vite';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const req = createRequire(import.meta.url);
let pw; try { pw = req('playwright'); } catch { pw = req('/opt/node22/lib/node_modules/playwright'); }
const arg = (n, s) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? s : process.argv[i + 1]; };
const nur = arg('ids', '')?.split(',').filter(Boolean), ordner = arg('screens', ''), breite = Number(arg('breite', '390'));
if (ordner) mkdirSync(ordner, { recursive: true });
const server = await createServer({ server: { port: 0 }, logLevel: 'error' });
await server.listen();
const url = server.resolvedUrls.local[0];
const b = await pw.chromium.launch();
const ctx = await b.newContext({ viewport: { width: breite, height: 844 }, hasTouch: true, isMobile: true });
const p = await ctx.newPage();
p.setDefaultTimeout(120000);
const fehler = [];
p.on('pageerror', (e) => fehler.push(`JS-Fehler: ${e}`));
await p.goto(`${url}#/zeichnung/zeichen-trainer`);
const ids = await p.evaluate(async () => (await import('/src/faecher/zeichnung/zeichen-trainer/aufgabe.ts')).ALLE.map((z) => [z.id, z.varianten.length]));
let n = 0;
for (const [id, varianten] of ids) {
  if (nur.length && !nur.includes(id)) continue;
  await p.evaluate((h) => { location.hash = h; }, `#/zeichnung/zeichen-trainer/a/${id}`);
  await p.waitForFunction((i) => document.querySelector('.aufgabe')?.dataset.id === i && document.querySelector('.zt-blatt')?.getScreenCTM(), id);
  const gesehen = new Set();
  for (let lauf = 0; lauf < varianten * 6 && gesehen.size < varianten; lauf++) {
    const r = await p.evaluate(async (id) => {
      const { ALLE } = await import('/src/faecher/zeichnung/zeichen-trainer/aufgabe.ts'), Z = await import('/src/core/zeichnen.ts');
      const karte = document.querySelector('.aufgabe'), svg = karte.querySelector('.zt-blatt'), z = ALLE.find((x) => x.id === id);
      const text = [...karte.querySelectorAll('.zt-daten li')].map((l) => l.textContent).join('|'), aufg = karte.querySelector('.text').textContent;
      const nackt = (s) => { const d = document.createElement('p'); d.innerHTML = s; return d.textContent.replace(/_/g, ''); };
      const v = z.varianten.findIndex((q) => z.blatt(q).daten.map((d) => d.join(' ')).join('|') === text && nackt(z.text(q)) === aufg);
      if (v < 0) return { v, text: 'Variante nicht erkannt' };
      const a = z.blatt(z.varianten[v]), m = Z.musterZeichnung(a);
      const knopf = (t) => { const k = [...karte.querySelectorAll('.zeichnen .option')].find((x) => x.textContent === t); if (!k) throw new Error(`Knopf ${t} fehlt`); return k; };
      const druecke = (t) => { const k = knopf(t); if (k.getAttribute('aria-pressed') !== 'true') k.click(); };
      const tipp = (x, y) => {
        const c = svg.getScreenCTM(), q = new DOMPoint(x, y).matrixTransform(c);
        for (const t of ['pointerdown', 'pointerup']) svg.dispatchEvent(new PointerEvent(t, { pointerId: 7, pointerType: 'touch', clientX: q.x, clientY: q.y, bubbles: true, cancelable: true }));
      };
// Radieren wie ein Mensch: dort tippen, wo keine andere Linie nahe ist
      const punkte = (l) => Array.from({ length: 19 }, (_, n) => { const t = (n + 1) / 20, w = 2 * Math.PI * t; return 'k' in l ? [l.x + l.r * Math.cos(w), l.y + l.r * Math.sin(w)] : [l.x1 + (l.x2 - l.x1) * t, l.y1 + (l.y2 - l.y1) * t]; });
      const frei = (i, weg) => punkte(a.geg[i]).map((q) => [Math.min(...a.geg.map((l, j) => (j === i || 'p' in l || weg.includes(j) ? 99 : Z.abstand(l, ...q)))), q]).sort((u, v) => v[0] - u[0])[0][1];
      if (m.weg.length) { druecke('Radieren'); m.weg.forEach((i, n) => tipp(...frei(i, m.weg.slice(0, n)))); }
      const rest = m.weg.length;
      for (const l of m.linien) {
        if ('k' in l) { druecke(l.drei ? '¾-Kreis' : 'Kreis'); if (!l.drei) druecke({ b: 'breit', s: 'schmal', v: 'verdeckt', m: 'Mitte' }[l.a]); tipp(l.x, l.y); tipp(l.x + l.r, l.y); }
        else { druecke('Linie'); druecke({ b: 'breit', s: 'schmal', v: 'verdeckt', m: 'Mitte' }[l.a]); tipp(l.x1, l.y1); tipp(l.x2, l.y2); }
      }
      if (m.e.length) { druecke('Runden'); for (const [x, y, R] of m.e) { druecke(`R${String(R).replace('.', ',')}`); tipp(x, y); } }
      if (m.h.length) { druecke('Schraffur'); for (const h of m.h) { druecke(h.d === 1 ? '╱ rechts' : '╲ links'); tipp(h.x, h.y); } }
      karte.querySelector('.knopf.haupt').click();
      const zeile = svg.closest('.antwort');
      return { v, rest, ok: zeile.classList.contains('ok'), text: zeile.querySelector('.zt-meld').textContent + ' ' + zeile.querySelector('.meldung').textContent.slice(0, 200), breit: document.documentElement.scrollWidth };
    }, id).catch((e) => ({ v: -2, text: String(e).slice(0, 300) }));
    if (r.v < 0) { fehler.push(`${id}: ${r.text}`); break; }
    if (!gesehen.has(r.v)) {
      gesehen.add(r.v); n++;
      if (!r.ok) fehler.push(`${id} Variante ${r.v + 1}: ${r.text}`);
      if (r.breit > breite) fehler.push(`${id}: Seite ragt seitlich hinaus (${r.breit} px)`);
      if (ordner) await p.locator('.zeichnen').screenshot({ path: `${ordner}/${id}-${r.v + 1}.png` });
    }
    await p.getByRole('button', { name: 'Neue Zahlen' }).click();
  }
  if (gesehen.size < varianten) fehler.push(`${id}: nur ${gesehen.size} von ${varianten} Varianten gesehen`);
}
await b.close(); await server.close();
console.log(`${n} Zeichnungen nachgezeichnet (${breite} px).`, fehler.length ? `\n${fehler.join('\n')}` : 'Alle richtig.');
process.exit(fehler.length ? 1 : 0);
