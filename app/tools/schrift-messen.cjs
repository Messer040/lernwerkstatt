const { chromium } = require('playwright');
// Misst die kleinste Schrift in jedem Aufgabenbild bei 390 px Handybreite.
// 1. Build bereitstellen: python3 -m http.server 8765 --directory neu
// 2. Liste der Aufgaben mit Bild als JSON (["physik/umfang/a/u12", ...]) nach liste.json legen.
//    Zum Beispiel mit einem kurzen vitest-Test (danach wieder löschen):
//    FAECHER.flatMap((f) => f.kapitel.flatMap((k) => k.aufgaben.filter((a) => a.draw).map((a) => `${f.id}/${k.id}/a/${a.id}`)))
// 3. node app/tools/schrift-messen.cjs liste.json ergebnis.json
// Ergebnis pro Bild: min und med = Schrift in Bildschirm-Pixeln, unter9 = Anzahl Texte unter 9 px.
const liste = require(require('path').resolve(process.argv[2] || 'liste.json'));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto('http://localhost:8765/');
  const out = [];
  for (const r of liste) {
    await p.evaluate((r) => { location.hash = '#/' + r; }, r);
    await p.waitForTimeout(200);
    const m = await p.evaluate(() => {
      const e = document.querySelector("figure.blatt .bild svg")?.dataset.eingepasst;
      const svg = document.querySelector('figure.blatt .bild svg');
      if (!svg) return null;
      const fs = [];
      svg.querySelectorAll('text').forEach((t) => {
        if (!t.textContent.trim()) return;
        const ctm = t.getScreenCTM(); if (!ctm) return;
        const px = parseFloat(getComputedStyle(t).fontSize) * Math.hypot(ctm.a, ctm.b);
        if (px > 0) fs.push(px);
      });
      fs.sort((a, b) => a - b);
      return { e, min: fs[0], med: fs[Math.floor(fs.length / 2)], n: fs.length, unter9: fs.filter((x) => x < 9).length, w: svg.getBoundingClientRect().width };
    });
    if (m) out.push({ r, ...m });
  }
  require('fs').writeFileSync(process.argv[3] || 'ergebnis.json', JSON.stringify(out));
  await b.close();
})();
