# Bildstil «Blueprint»

Gespeichert am 03.12.2026 auf Wunsch von Elias. Vorbild: die Erklär-Animationen im YouTube-Kanal New Mind (z. B. «The Art of the Seal», Videos zur Längenmessung). Übernommen wird nur der **Stil**, keine Bilder. Originale Standbilder (privat): `unterlagen/bilder/2026-12-03-zylinder-dichtungen/` und `unterlagen/bilder/2026-12-03-video-messtechnik/`.

Code: `app/src/core/draw/blueprint.ts`. Beispiele: `faecher/zeichnung/messtechnik.ts` (`messschraube`, `interferometer`, `endmassLicht`, `luftmessung`).

## Wann verwenden
- Für Bilder, die ein **Gerät oder einen Ablauf erklären** (Messgeräte, Dichtungen, Zylinder, Licht, Strömung). Gut für «Nachschlagen» und für Bild-Erklärungen.
- **Nicht** für technische Zeichnungen nach Norm (Schnitte mit Schraffur, Bemassung, GPS-Rahmen). Dort bleibt der weisse Zeichnungsstil (`blatt()`).
- Rechenaufgaben mit Kräfte-, Längen-, Momentpfeilen: weiter `blatt()`, weil die Bild-Erklärung (`core/draw/schichten.ts`) die festen Farben C.F, C.L, C.M, C.V erkennt.

## Merkmale
| Teil | Aussehen | Baustein |
| --- | --- | --- |
| Hintergrund | dunkles Blau, Mitte oben heller (Scheinwerfer), feine Papier-Struktur, dünner Innenrahmen | `bpBlatt(h, titel)` |
| Stahl, Stangen, Rohre | dunkle Verläufe, hell in der Mitte (wirkt rund), keine schwarzen Umrisse | `metall(s, x, y, w, h)` |
| Platten, Deckel | dunkel, unten eine helle Lichtkante | `metall(..., 'platte')` |
| Gestelle, Bügel | warmes Gussgrau | `metall(..., 'guss')`, `url(s, 'gussV')` |
| Gehäuse, Skalen, Messflächen | mattes Silber, leicht gerundet | `metall(..., 'silber')` |
| Halter, Spiegelfassung, Rändel | Messing | `metall(..., 'messing')` |
| Öl / Wasser / Luft / Gas | Fläche mit Wolken-Struktur: gelbbraun / hellblau / hellgrau / blauviolett | `medium(s, x, y, w, h, art)` |
| Dichtung (O-Ring) | grün, glänzend, Glanzpunkt oben links, in schwarzer Nut | `oring(s, cx, cy, r, nut)` |
| Licht, Laser | leuchtende Linie mit weichem Schein, weisser Kern | `strahl(s, punkte, farbe)`, `glanz(s, x, y)` |
| Schrift | weiss, fett, GROSSBUCHSTABEN, gesperrt, technische Schrift | `titel(s, x, y, text)` |
| Formelzeichen, Einheiten | **nie gross**: Δs, λ, mm, µm bleiben klein, kursiv | `titel(..., { roh: 1 })` |
| Masse | dünne Pfeile weiss oder Längen-Blau (BP.L), gestrichelte Hilfslinien | `mass()`, `hilfslinie()` |

### Variante «Raster-Blueprint flach» (gesehen 03.12., Schiffstechnik-Video, Katalog K0029–K0039)
| Teil | Aussehen | Baustein |
| --- | --- | --- |
| Hintergrund | kräftiges Blau mit feinem weissem Raster (gross und klein), ohne Scheinwerfer | noch keiner |
| Flächen | flache Vektorflächen, kaum Verläufe; Rumpf dunkelrot, Messing gelb | – |
| Hervorheben | Bauteil gelbgrün umrandet (Leuchtrand) oder hellgrün gefüllt; Umgebung ausgegraut | – |
| Lager | dunkle Schraffur schräg (wie Schnitt) | – |
| Lupe | Kreis mit dickem schwarzem Rand, Hintergrund unscharf | – |
| Medien | Wasser blau, Öl violett oder rosa (je Kreislauf eine Farbe) | – |

### Andere Stile im Bildkatalog (nur als Vorlage, nicht nachbauen)
- 3D-Realistik (Game-Engine, Beton, Himmel, Bäume): K0040–K0042. Gut für Lage und Grössen von Anlagen.
- Hochglanz-Halbschnitt mit Farbflächen (Gehäuse blau, Schnittkante orange): K0043. Wirkt KI-erzeugt, Details vor Verwendung prüfen.
- 3D-Render mit transparenten Teilen und unscharfem Hintergrund: K0044.

## Farben (Auszug aus `BP`)
- Grund `#1d3d66`, Rand `#0b1830`, Text weiss, Nebentext `#b9cbe3`.
- Medien: Öl `#b8953f`, Wasser `#6fa6d6`, Luft `#c9d3df`, Gas `#5a6aa8`. O-Ring-Verlauf `#c8f0d4 → #2c6a45`.
- Strahlen: rot `#ff6b5b`, gelb `#ffe08a`, grün `#7ef0a0`, blau `#7fb0ff`.
- Feste Lernwerkstatt-Farben auf Dunkel: Kraft `BP.F` (helles Magenta), Länge `BP.L` (helles Blau), Geschwindigkeit/Energie `BP.V` (helles Orange).

## Regeln
1. Ein Bild = ein Gedanke. Wenig Text, grosse Teile. Am Handy (390 px) prüfen: Schrift mindestens 13 px im SVG.
2. Bewegung oder Ablauf mit Pfeilen in Weiss zeigen, Kräfte magenta.
3. Keine Logos, keine Kanal-Namen, keine Video-Texte ins Bild.
4. Filter für Leuchten nutzen `filterUnits="userSpaceOnUse"` (sonst verschwinden waagrechte und senkrechte Linien).
5. Neue Bilder in diesem Stil hier in der Liste unten eintragen.

## Bilder in diesem Stil
- `faecher/zeichnung/messtechnik.ts`: `messschraube({wert, zeigeWert})` Bügelmessschraube 0–15 mm mit Hülse und Trommel (ablesbar, `ablesen(wert)`), `interferometer({N, ds})`, `endmassLicht({L})`, `luftmessung({spalt})`, `messschraube({kraft: true})` (Ratsche, Bügel federt), `messuhrVergleich({stapel, abw, frage})` (Endmasse, Zifferblatt 0,01 mm, Zahnstange/Ritzel), `schaltTaster()` (Ruhe/angetastet).
- `faecher/zeichnung/messen/bilder.ts` (05.12.): `messschieber({wert, teile: 20|50})` Hauptteilung und Nonius massstäblich, gelbe Marke an der Deckungsstelle; `endmassKombi({ziel, werte})` Stapel und 46-teiliger Satz; `summenTaster({A, B})` zwei induktive Taster an einer Platte.
- `faecher/maschinen/zylinder.ts`: `dichtungRadialAxial()` Einsatz in Bohrung, 2 O-Ringe radial, Ring in der Stirnfläche axial, Druck von unten.
- `faecher/elektro/sicherheit/bilder.ts` (11.12.): `lsSchalter({hervor})` Leitungsschutzschalter geöffnet (Kontakt, Spule, Bimetall, Stromweg gelb), `fiSchalter({Izu, Irueck, fehler})` Ringkern mit L und N, Wicklung, Auslöser, Prüftaste T.
- `faecher/werkstoff/grundlagen/bilder.ts` (12.12.): `hochofen({frage})` Hochofen im Schnitt (Schichten Erz/Koks, Glut, Heissluft, Abstich Roheisen und Schlacke, Gichtgas), `konverter(schritt)` Sauerstoffaufblas-Verfahren in 4 Schritten (Beschicken, Blasen mit O₂-Lanze, Stahl abstechen, Schlacke abgiessen).
