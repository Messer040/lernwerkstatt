// Kleine DOM-Helfer.
export function h<K extends keyof HTMLElementTagNameMap>(
  t: K,
  a: Record<string, string> = {},
  ...k: (Node | string | null | undefined | false)[]
): HTMLElementTagNameMap[K] {
  const e = document.createElement(t);
  for (const i in a) {
    if (i === 'html') e.innerHTML = a[i];
    else e.setAttribute(i, a[i]);
  }
  for (const c of k) if (c) e.append(c);
  return e;
}

export const html = (s: string) => {
  const t = document.createElement('template');
  t.innerHTML = s;
  return t.content;
};

// Formelzeichen mit Index tiefstellen: «F_A» → F<sub>A</sub>, «P_zu» → P<sub>zu</sub>.
// Nur in Textknoten, nicht in Bildern (SVG), Eingabefeldern oder Code.
const INDEX = /(^|[^A-Za-z0-9_])([A-Za-zηΔωαβγδελνμσρτφϑθϕπ]{1,2})_(p0,2|[A-Za-z0-9äöüε]{1,10}(?:,(?:[a-zäöü]{2,9}|[A-Z]))?)(?![A-Za-z0-9_])/g;
const SPERRE = new Set(['SVG', 'svg', 'INPUT', 'TEXTAREA', 'CODE', 'PRE', 'SCRIPT', 'STYLE', 'SUB']);

export function tiefstellen<T extends Node>(root: T): T {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      for (let p = n.parentElement; p && p !== root.parentElement; p = p.parentElement) if (SPERRE.has(p.tagName)) return NodeFilter.FILTER_REJECT;
      return n.nodeValue && n.nodeValue.includes('_') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    },
  });
  const knoten: Text[] = [];
  while (w.nextNode()) knoten.push(w.currentNode as Text);
  for (const t of knoten) {
    const s = t.nodeValue!;
    INDEX.lastIndex = 0;
    if (!INDEX.test(s)) continue;
    INDEX.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let pos = 0;
    for (const m of s.matchAll(INDEX)) {
      const start = m.index! + m[1].length;
      frag.append(s.slice(pos, start) + m[2]);
      const sub = document.createElement('sub');
      sub.textContent = m[3];
      frag.append(sub);
      pos = m.index! + m[0].length;
    }
    frag.append(s.slice(pos));
    t.replaceWith(frag);
  }
  return root;
}
