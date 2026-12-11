// Gleichmässig mischen: Jede Option soll an jedem Platz etwa gleich oft stehen.
// sort(() => Math.random() - 0.5) ist verzerrt (bei 4 Optionen bis 36 % statt 25 %) und darum verboten.
import { describe, expect, it } from 'vitest';
import { mischen } from '../src/core/zahl';

const QUELLEN = import.meta.glob('../src/**/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

describe('Mischen', () => {
  it('mischen() ist gleichmässig', () => {
    const n = 4, R = 40000, c = Array.from({ length: n }, () => Array(n).fill(0));
    for (let r = 0; r < R; r++) mischen([0, 1, 2, 3]).forEach((v, p) => c[v][p]++);
    for (const z of c) for (const x of z) expect(Math.abs(x / R - 1 / n)).toBeLessThan(0.02);
  });
  it('kein sort mit Zufall im Code', () => {
    const boese = Object.entries(QUELLEN).filter(([, t]) => /sort\(\(\)\s*=>\s*Math\.random\(\)\s*-\s*0?\.5\)/.test(t.replace(/\/\*\*[^]*?\*\//g, ''))).map(([f]) => f);
    expect(Object.keys(QUELLEN).length).toBeGreaterThan(100);
    expect(boese).toEqual([]);
  });
});
