// Bilder auf den Inhalt zuschneiden, damit sie am Handy ohne Wischen gross genug sind.
// Die Zeichnungen haben ein Blatt von 640 px Breite. Oft nutzt das Bauteil nur 300–500 px davon.
// einpassen() setzt die viewBox auf den Inhalt plus Rand. Braucht ein Bild, das im Dokument steht.

/** Rand um den Inhalt in Bildeinheiten. Deckt auch Pfeilspitzen (Marker) ab, die nicht im Rahmen zählen. */
const RAND = 14;

/** Rechenzeilen der Bild-Erklärung (core/schritte.ts, mitZeilen) mittig direkt unter den übrigen Inhalt rücken. */
export function zeilenRuecken(svg: SVGSVGElement) {
  const g = svg.querySelector<SVGGElement>('g[data-zeilen]');
  if (!g || g.dataset.gerueckt) return;
  g.dataset.gerueckt = '1';
  g.remove();
  const r = inhaltRahmen(svg);
  svg.append(g);
  if (!r) return;
  const [x, , w] = svg.dataset.blatt ? [0, 0, Number(svg.dataset.blatt.split(' ')[0])] : (svg.getAttribute('viewBox') ?? '0 0 640 0').split(/\s+/).map(Number);
  // Mittig unter dem Inhalt, aber nie über den Blattrand hinaus
  const b = g.getBBox();
  const dx = Math.max(x + 4 - b.x, Math.min(x + w - 4 - b.x - b.width, (r[0] + r[2]) / 2 - (x + w / 2)));
  g.setAttribute('transform', `translate(${round(b.width > w - 8 ? 0 : dx)} ${round(r[3] + 6 - Number(g.dataset.zeilen))})`);
}

/** Rahmen des Inhalts in Bildeinheiten [x0, y0, x1, y1] oder null, wenn nichts messbar ist. */
export function inhaltRahmen(svg: SVGSVGElement): [number, number, number, number] | null {
  const ctm = svg.getScreenCTM?.();
  if (!ctm) return null;
  const inv = ctm.inverse();
  zeilenRuecken(svg);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const c of Array.from(svg.children)) {
    if (!(c instanceof SVGGraphicsElement) || c.tagName === 'defs') continue;
    if (c.tagName === 'rect' && c.getAttribute('width') === '640') continue; // Blatt-Hintergrund
    const r = c.getBoundingClientRect();
    if (!r.width && !r.height) continue;
    const a = new DOMPoint(r.left, r.top).matrixTransform(inv);
    const b = new DOMPoint(r.right, r.bottom).matrixTransform(inv);
    x0 = Math.min(x0, a.x, b.x); y0 = Math.min(y0, a.y, b.y);
    x1 = Math.max(x1, a.x, b.x); y1 = Math.max(y1, a.y, b.y);
  }
  return isFinite(x0) ? [x0, y0, x1, y1] : null;
}

/**
 * Schneidet das Bild auf den Inhalt zu. Mit `begrenzen` wird das Bild am grossen Bildschirm
 * höchstens etwas grösser als gezeichnet (sonst wirken kleine Bauteile riesig).
 */
export function einpassen(svg: SVGSVGElement, o: { rand?: number; begrenzen?: boolean } = {}, neu = false): boolean {
  if (svg.dataset.eingepasst && !neu) return true;
  const box = inhaltRahmen(svg);
  if (!box) return false;
  // Alte Zeichnungen in mm (core/draw/alt.ts) tragen data-massstab = Bildschirm-px pro Einheit beim 640er-Blatt.
  const k = Number(svg.dataset.massstab ?? 1);
  const r = o.rand ?? RAND / k;
  const w = box[2] - box[0] + 2 * r;
  const h = box[3] - box[1] + 2 * r;
  svg.setAttribute('viewBox', `${round(box[0] - r)} ${round(box[1] - r)} ${round(w)} ${round(h)}`);
  if (o.begrenzen) svg.style.maxWidth = `${Math.round(w * 1.15 * k)}px`;
  svg.dataset.eingepasst = '1';
  if (!neu) nachSchrift(svg, o);
  return true;
}

// Beim ersten Seitenaufruf ist die Schrift «Geist Variable» oft noch nicht geladen. Der Text misst dann
// anders, und der Ausschnitt kann Text am Rand knapp abschneiden. Darum nach dem Laden einmal neu einpassen.
const offen = new Map<SVGSVGElement, { rand?: number; begrenzen?: boolean }>();
function nachSchrift(svg: SVGSVGElement, o: { rand?: number; begrenzen?: boolean }) {
  const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
  if (!fonts || fonts.status === 'loaded') return;
  if (!offen.size) {
    fonts.ready.then(() => {
      for (const [s, opt] of offen) if (s.isConnected) einpassen(s, opt, true);
      offen.clear();
    });
  }
  offen.set(svg, o);
}

const round = (v: number) => Math.round(v * 10) / 10;
