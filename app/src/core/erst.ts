// Buchwerte beim ersten Aufruf, danach Zufallswerte.
// Vorschaubilder und Punktezählung dürfen den ersten Aufruf nicht verbrauchen.
// Darum hat der Generator eine Funktion `vorschau`, die die Buchwerte liefert, ohne zu zählen.

let nurZufall = false;

/** Führt `f` ohne Buchwerte aus: `erst()` liefert sofort Zufallswerte und zählt nicht. Für den Bild-Check. */
export function ohneErst<T>(f: () => T): T {
  const alt = nurZufall;
  nurZufall = true;
  try {
    return f();
  } finally {
    nurZufall = alt;
  }
}

export type ErstGen<P> = (() => P) & { vorschau: () => P };

/** Beim ersten echten Aufruf die Buchwerte `b`, danach `zufall()`. */
export function erst<P>(b: P, zufall: () => P): ErstGen<P> {
  let e = true;
  const gen = (() => {
    if (nurZufall) return zufall();
    if (e) {
      e = false;
      return b;
    }
    return zufall();
  }) as ErstGen<P>;
  gen.vorschau = () => (e && !nurZufall ? b : zufall());
  return gen;
}

/** Werte für Vorschau oder Zählung, ohne den ersten Aufruf zu verbrauchen. */
export function probeWerte<P>(t: { gen(): P }): P {
  const g = t.gen as Partial<ErstGen<P>>;
  return typeof g.vorschau === 'function' ? g.vorschau() : t.gen();
}
