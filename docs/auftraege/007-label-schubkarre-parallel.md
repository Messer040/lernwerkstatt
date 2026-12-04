# 007 Zwei Beschriftungen verschieben
Status: offen

**Ziel:** Zwei kleine Überlappungen in Bildern beheben.

1. **Schubkarre** (Physik, Drehmoment; `grep -rn "schubkarre" app/src/faecher/physik/drehmoment/bilder.ts`): Label `F_G` liegt auf der Kiste. Rechts neben den Pfeil ausserhalb der Kiste setzen.
2. **Parallelschaltung p20** (`app/src/faecher/elektro/parallelschaltung/bilder.ts`, Funktion `parallel`): «12 V / 0,1 A» steht knapp über «E1». Wert etwas nach links oder Name nach rechts.

**Regel:** Nur Koordinaten von Text ändern. Keine Werte, Farben, Formen.

**Fertig, wenn:** `npm test` grün. Screenshots vorher/nachher bei 390 px.
