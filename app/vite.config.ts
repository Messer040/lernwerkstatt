import { defineConfig } from 'vitest/config';

// Build landet in ../neu, damit GitHub Pages es direkt vom main-Branch ausliefert.
export default defineConfig({
  base: './',
  build: { outDir: '../neu', emptyOutDir: true },
  // testTimeout 30 s statt 5 s: Laufen mehrere Chats gleichzeitig (Speicher fast voll, Last 12 auf 4 Kernen),
  // brauchte ein 40-ms-Test über 5 s und war «einmal rot, einzeln grün» (Q2, 12.12.: f40, nt15, la45, f37).
  // Die Prüfungen selbst bleiben gleich; Endlosschleifen fallen weiterhin auf.
  test: { environment: 'jsdom', include: ['tests/**/*.test.ts'], testTimeout: 30000 },
});
