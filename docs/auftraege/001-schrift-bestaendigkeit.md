# 001 Tabellenbild Korrosion: Schrift grösser
Status: offen

**Ziel:** Das Bild `bestaendigkeit` ist am Handy kaum lesbar (Schrift etwa 6 px nach dem Verkleinern). Schrift so vergrössern, dass sie am Handy gut lesbar ist.

**Datei:** `app/src/faecher/werkstoff/korrosion/bilder.ts`, Funktion `bestaendigkeit` (ab etwa Zeile 273). Sonst keine Datei ändern.

**Regel:**
- Alle Texte in dieser Funktion: `font-size` mindestens 15.
- Spaltenköpfe kürzen, damit sie trotzdem passen (z. B. «Beständigkeit» → «Best.»). Bedeutung muss gleich bleiben.
- Bei Bedarf die Breite des SVG (viewBox) oder Zeilenhöhen anpassen, damit nichts überlappt.
- Farben, Werte und Reihenfolge nicht ändern.

**Nicht ändern:** andere Funktionen, Aufgaben, Zahlen.

**Fertig, wenn:**
- `cd app && npm test` ist grün.
- Im Browser (`npm run dev`, Werkstoff → Korrosion, Aufgaben k19 und k20) bei 390 px Breite: keine Texte überlappen, nichts ragt über den Rand.
- Screenshot bei 390 px Breite im Pull Request.
