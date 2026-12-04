# 002 Tabellenbild Vergüten: Schrift grösser
Status: offen

**Ziel:** Das Bild `tabelle` ist am Handy kaum lesbar (Schrift etwa 6 px nach dem Verkleinern). Schrift so vergrössern, dass sie am Handy gut lesbar ist.

**Datei:** `app/src/faecher/werkstoff/bilder.ts`, Funktion `tabelle` (ab etwa Zeile 309). Sonst keine Datei ändern.

**Regel:**
- Alle Texte in dieser Funktion: `font-size` mindestens 15.
- Spaltenköpfe kürzen, damit sie passen. Bedeutung muss gleich bleiben.
- Bei Bedarf viewBox oder Zeilenhöhen anpassen, damit nichts überlappt.
- Werte und Hervorhebung (`hervor`) nicht ändern.

**Nicht ändern:** andere Funktionen, Aufgaben, Zahlen.

**Fertig, wenn:**
- `cd app && npm test` ist grün.
- Im Browser (Werkstoff → Vergüten, Aufgaben v8 und v10) bei 390 px Breite: keine Überlappung, nichts über dem Rand.
- Screenshot bei 390 px Breite im Pull Request.
