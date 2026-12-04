# 008 Genauere Bildtitel (für Screenreader)
Status: offen

**Ziel:** `blatt(h, titel)` bekommt oft einen allgemeinen Titel. Pro Aufgabe einen genaueren Titel setzen, z. B. «Hebel mit zwei Kräften» statt «Bild».

**Umfang:** Nur **ein Kapitel pro Pull Request**. Anfangen mit `app/src/faecher/physik/drehmoment/`.

**Regel:**
- Titel beschreibt, was man sieht (Bauteil, Kräfte), nicht die Lösung. Keine Zahlenwerte, die die Lösung verraten.
- Kurz, höchstens etwa 6 Wörter, Deutsch, ss statt ß.
- Nur den Titeltext ändern.

**Fertig, wenn:** `npm test` grün. Liste im Pull Request: Aufgabe → neuer Titel.
