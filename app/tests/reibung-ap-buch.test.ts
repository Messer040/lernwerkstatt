// P61–P65: r16 mit den Buchwerten gegen das Lösungsbuch Arbeitsbuch Physik 2018 (41/5).
import { expect, it } from 'vitest';
import { reibung } from '../src/faecher/physik/reibung';
import { probeWerte } from '../src/core/erst';

it('r16 41/5 (Lösungsbuch): 4,2 kN beidseitig, μ = 0,35 → 6,0 kN pro Seite; Moment und % selbst gerechnet', () => {
  const t = reibung.aufgaben.find((x) => x.id === 'r16')!;
  const a = t.asks(probeWerte(t)) as { v: number }[];
  expect(a[0].v).toBeCloseTo(6, 6);
  expect(a[1].v).toBeCloseTo(4200 * 0.12, 6);
  expect(a[2].v).toBeCloseTo(42.857, 2);
});
