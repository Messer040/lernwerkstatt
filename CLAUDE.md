# Arbeitsregeln für Claude in diesem Repo

Elias lernt Konstrukteur EFZ (Schweiz). Antworten in einfachem, klarem Deutsch, kurze Sätze, Schweizer ss, Warnungen mit «Warnung:». Er arbeitet oft am Handy.

## Zuerst lesen
- **Schnellstart (Elias 22.12.):** Schreibt Elias «LW S1» (S2, S3 …) oder «LW nächstes», sofort `docs/START.md` befolgen. Nicht nachfragen, nicht neu planen.
- **`docs/LAUFEND.md`** = wer gerade wo arbeitet (zuerst lesen, siehe «Mehrere Chats»).
- **`docs/PLAN.md`** = aktuelle Reihenfolge (was kommt als Nächstes). Fragt Elias «was kommt dran?» oder «weiter», dort den nächsten offenen Punkt nehmen. Nach jedem Punkt Status nachführen.

## Projekt
- **Neu (Hauptweg ab jetzt):** `app/` = Vite + TypeScript, Build nach `neu/`. Aufbau und Aufgabenformat: `docs/ARCHITEKTUR.md`. Neue Kapitel nur noch hier. **Kapitel umziehen: `docs/UMZUG.md` befolgen.** Nach Änderungen: `cd app && npm test && npm run build`, `neu/` mit committen. Nichts speichern, keine Freischaltung, freie Themenwahl.
- **Alt = Archiv (seit 03.12.2026 alles umgezogen):** Startseite `index.html` leitet auf `neu/` weiter. Alte Trainer nicht mehr ausbauen, nur noch als Archiv online:
  - `physik/index.html`: Physik-Trainer. Aufgabe = {id, lvl, src, title, gen(), draw(p), text(p), asks(p)=[{k,unit,v}], hints(p), sol(p), solDraw?}. Tabs in TOPICS, Pools in SETS, Abschnitte secs.<key>. Kapiteltest: addKapTest().
  - `zeichnung/src/index.html`: Zeichnungstechnik-Trainer. Aufgabe = {id, kap, type, title, text, draw(), questions:[{q,opts,a}|{q,num:1,a,tol}]} oder entry. Kapitel in KAPS. Nach Änderungen `python3 zeichnung/src/build.py` ausführen.
- Stand und Buchdaten: `docs/STAND_*.md`. Nach jedem Paket ergänzen.
- **Bisherige Prüfungen:** Themen in `docs/LEHRPLAN.md` («Bisherige Prüfungen»), Noten und Schwächen privat in `unterlagen/pruefungen/UEBERSICHT.md` (Repo lernwerkstatt-unterlagen). Vor jedem Probetest und bei «was soll ich lernen» dort nachsehen. Aufgaben im Stil der Prüfungen bauen (QN: 2 P pro Aufgabe, geg/ges/lös).
- **Planung:** `docs/LEHRPLAN.md` = Semesterplan der Schule (BBZ BL) und Abdeckung im Tool. Vor jedem neuen Kapitel lesen. Nach jedem Kapitel die Tabelle «Abdeckung» nachführen.

## Rezept pro Kapitel (nicht nachfragen)
1. Formelkarte. 2. Aufgaben nach Buch (eigene Werte erlaubt, Annahmen in den Aufgabentext). 3. 4–6 kreative Aufgaben: neue Situation, umgekehrt gefragt, kombiniert, Fehler finden, Kopfrechnen. 4. Eigene Varianten. 5. Kapiteltest läuft automatisch mit.
6. **Machine-World- und TopDesign-Kapitel: Karte «Probeklausur (30 P)»** (Elias 13.12.: Der Lehrer macht die Klausuren kapitelweise aus diesen Büchern). Buchinhalt abfragen (Definitionen, Aufzählungen, Wissenswert, Buchaufgaben), Muster `faecher/maschinen/getriebearten/klausur.ts`.
- **Die Bücher zählen (Elias 11.12.):** Fachkunde, Rechenbuch, Tabellenbuch Metall und Normen-Auszug sind die Basis für Begriffe, Formelzeichen und Darstellung. Bei Unklarheit zuerst im Buch-PDF nachsehen (`unterlagen/pdf/`, Seiten mit `pdftocairo -cropbox` als Bild), erst dann Elias fragen. Widersprechen sich zwei Bücher, beide Schreibweisen zeigen, **gerechnet und abgefragt wird nach dem Tabellenbuch Metall** (Elias 12.12.: «bei so Fragen immer Tabellenbuch»). Ausnahme: Der Lehrer verlangt in Klausur oder Unterricht etwas anderes. **Alle Zahlenwerte zu Werkstoffen und Stoffen (Dichte, spez. Widerstand ρ, Leitwert, α, Festigkeit, Temperaturen usw.) immer aus dem Tabellenbuch Metall nehmen** (Elias 12.12.). Steht ein Wert nur in einer Buchaufgabe (RB/FK), bleibt er dort und wird als Buchwert gekennzeichnet. **Für Normen, Begriffe, Bezeichnungen, Darstellung und Schreibweisen ist der Normen-Auszug die Referenz** (Elias 12.12.: «der Normenauszug ist die Referenz», «immer nach Normenauszug»). Reihenfolge bei Widerspruch: Lehrer/Unterricht → Normen-Auszug (Normen, Begriffe) bzw. Tabellenbuch (Zahlenwerte) → übrige Bücher. Elias' gedruckte TB- und NA-Ausgaben haben andere Seitenzahlen als die PDFs; für Prüfungen gilt das gedruckte Buch.
- **Veraltetes im Buch auf heutigen Stand bringen (Elias 22.12.: «das muss schon vernünftig aktuell sein»):** Ist Technik im Buch überholt (z. B. CAD, Dateiformate, Hardware), lehrt und fragt die App den heutigen Stand. Der Buchbegriff bleibt als «im Buch» gekennzeichnet, weil er an der Prüfung kommen kann. Heutigen Stand an verlässlichen Quellen prüfen. Normen, Begriffe und Zahlenwerte weiterhin nach Normen-Auszug und Tabellenbuch.
- **Arbeitsbuch Physik 2018 = Vorlage für Physik-Aufgaben (Elias 21.12.: «entspricht meinem Niveau»).** Gilt für Physik und physiknahe Aufgaben (Elektro, Festigkeit, Grössen). Vor neuen Physik-Aufgaben privat `unterlagen/buecher/arbeitsbuch-physik/INHALT.md` (passender Abschnitt) und `STIL.md` (Aufbau, Stufen, gepaarte Aufgaben, Auswahlfragen) lesen. Niveau, Aufgabenlogik und Darstellung wie dort; **Basis bleibt immer Normen-Auszug und Tabellenbuch** (Stoffwerte, Begriffe, Formelzeichen, Normen). Bilder des Arbeitsbuchs im Bildkatalog als Referenz (Serien `arbeitsbuch-physik-*`). Quelle im Code: `src: 'nach Arbeitsbuch Physik 47/3'` (Seite/Aufgabe). Nie Buchtext ins öffentliche Repo.
- **Automatiker-Lehrgang (Swissmem) = Vorlage für Elektro-Schemas (Elias 23.12.).** Vor neuen Aufgaben zu Schaltplänen, Messen, Gleichrichtern, Relais- und Schützsteuerungen, Störungssuche: privat `unterlagen/buecher/automatiker-lehrgang/INHALT.md` und Bildkatalog (Serien `automatiker-*`) ansehen. Der SPS-/Programmierteil ist abgelegt, aber noch nicht wichtig: nichts daraus bauen, bis Elias es sagt. Eigene Bilder und Texte, nie Buchinhalt ins öffentliche Repo.
- **Abwechslung (Elias 21.12.):** Aufgaben eines Themas bewusst verschieden gestalten (Text, Bild mit Werten, Tabelle, Diagramm, Skizze selbst machen; vorwärts, umgekehrt, Fehler finden, abschätzen; andere Einheiten, überflüssige oder fehlende Angaben aus dem TB). Elias soll das Prinzip lernen, nicht ein Muster. Die Prüfungsform des Lehrers ist nicht bekannt.
- **Wellen und Drehteile in der Ansicht: an jedem Absatz eine breite Volllinie über den ganzen grösseren ⌀** (Elias 21.12., Fehler kam mehrmals vor). Nie nur den Umriss als Polygon zeichnen. In der Zeichnungstechnik `d.welle()`, sonst eine `line()` pro Absatz. Der Bild-Check meldet fehlende Kanten («absatzkante»). Einzelheiten: `docs/ZEICHENNORM.md`.
- Immer ein Bauteilbild zeichnen, eigene Motive. Feste Farben: Kräfte magenta, Resultierende violett, Längen blau, Momente grün, Energie/Geschwindigkeit orange.
- Alle Resultate im Code rechnen und an Buchbeispielen prüfen.
- **Bücher als Referenz für Bilder (Elias 21.12.):** Die Bücher sind die Referenz-Bibliothek. Vor jedem neuen Bauteilbild im privaten Bildkatalog (Repo lernwerkstatt-unterlagen) passende Referenzen suchen: `python3 katalog/werkzeug/suche.py <wörter>` (z. B. `passfeder welle`, `lager getriebe`). 1–3 Treffer ansehen (Bild und Seitenbild). Dann ein **eigenes Motiv** zeichnen, aber Darstellung, Proportionen und Normdetails wie in der Referenz (Schnitt und Schraffur, Lagersymbol, Mittellinien, Bemassung, Kraftpfeile). Im Code-Kommentar die Katalog-IDs nennen (z. B. «Referenz: K0213, K0062»). Nie Buchbilder ins öffentliche Repo kopieren und nicht 1:1 nachzeichnen.
- **Zweiter Bildstil «Blueprint»** (Wunsch Elias 03.12.): dunkelblau, Metall-Verläufe, leuchtende Strahlen, grüne O-Ringe. Für Erklärbilder von Geräten und Abläufen (Messgeräte, Dichtungen, Licht, Strömung). Regeln und Bausteine: `docs/STIL_BLUEPRINT.md`, Code `app/src/core/draw/blueprint.ts`. Normzeichnungen und Rechenbilder mit Kraftpfeilen bleiben im weissen Stil.

## Heilige Bibliothek (Elias 04.12.)
- Die Tabellenbuch-Auszüge in `unterlagen/bilder/2026-12-04-tabellenbuch/` (privates Repo, mit `INHALT.md` und `ausschnitte/`) sind die Unterlagen, mit denen Elias benotet und kontrolliert wird. Gilt auch für spätere Auszüge, die er so bezeichnet.
- Für diese Themen gilt **Buchtreue**: Begriffe, Symbole, Darstellung und Bezeichnungen genau wie dort (Ausnahme zur Regel «Buchtreue ist unwichtig» oben). Vor jeder Aufgabe zu Schweissen, Gewinde, Schrauben, Zahnrädern, Wälzlagern, Sicherungsringen, Federn, Keilwellen, Dichtungen, Kleben/Falzen die passende Seite ansehen.
- **Normen-Auszug geht vor (Elias 12.12.):** Widersprechen sich Tabellenbuch und Normen-Auszug (SNV/Swissmem), gilt **immer der Normen-Auszug**. Beispiel: Masspfeil-Länge = Schrifthöhe h (Normen-Auszug), nicht 10 × Linienbreite (Tabellenbuch). Liste der Regeln: `docs/ZEICHENNORM.md`.
- **Ausnahmen vom Normen-Auszug bei Namen (Elias 22.12.):** ⌭ heisst im Tool **«Zylindrizität»** (NA: Zylinderform, nur als «auch»). «Toleranzrahmen» bleibt stehen, wo es steht, nicht in «Toleranzindikator» umbenennen. Nicht mehr ändern, nicht mehr fragen.
- **Nächste Prüfungen (Elias 12.12.): TP-Probelauf 09.04.2027, Teilprüfung 21./22.06.2027** (Zeichnungstechnik 1+2, Gestaltungstechnik, Konstruktionsmethodik; Stoff TopDesign und Machine World Kap. 1–4). Prüfungsnahe Punkte dafür haben Vorrang.

- **Zeichnungsbeispiele im Normen-Auszug 2022, Kap. 8 (Elias 23.12.): ebenfalls heilig.** Bei Fragen zu Zeichnungen verweist der Lehrer auf diese Seiten. Privat in `unterlagen/pdf/normen-auszug-2022-kap8/` (`INHALT.md` zuerst lesen, dort auch ein Fehler im Buch), Katalog-Serie `2026-12-23-normen-auszug-2022-kap8`. Vor jeder Aufgabe und jedem Bild zu Werkzeichnung, Gruppenzeichnung, Stückliste, Schriftfeld, Guss-, Dreh-, Blech- oder Schweissteil die passende Seite ansehen und Darstellung und Schreibweise übernehmen. Eigene Motive, nichts 1:1.
- **Elias benutzt die Ausgabe 2022 des Normen-Auszugs.** Der ganze Buchtext im privaten Repo ist die Ausgabe 2018. Bei Unterschied gilt 2022 (Beispiel: Freistich ISO 18388 statt DIN 509).

## Buchpakete (Elias 04.12.)
- Auf «Lernwerkstatt: Buchpakete» oder «nächstes Buchpaket»: `docs/BUECHER.md` befolgen. Selbständig arbeiten, nicht nachfragen, nach jedem Paket das nächste nehmen.
- Buchtext liegt privat in `unterlagen/buecher/` (Repo lernwerkstatt-unterlagen). Nie Buchtext ins öffentliche Repo kopieren.

## Mehrere Chats gleichzeitig (Elias 04.12., ausgebaut 11.12.)
Elias arbeitet manchmal mit mehreren Chats parallel und muss Chats manchmal vorzeitig beenden. Ziel: Man weiss immer, wer wo arbeitet. Nichts wird doppelt gemacht. Nichts bleibt halb fertig liegen.
**Die Tafel `docs/LAUFEND.md` zeigt, wer wo arbeitet.** Zeit immer Schweizer Zeit: `TZ=Europe/Zurich date "+%d.%m. %H:%M"`.
1. **Start:** `git pull --rebase origin main`, dann `docs/LAUFEND.md` lesen, dann `docs/PLAN.md` (oder `docs/BUECHER.md` bei Buchpaketen).
2. **Verwaistes zuerst:** Steht in LAUFEND.md eine Zeile, deren Zwischenstand älter als **2 Stunden** ist, übernimmt der Chat diesen Punkt zuerst. Er schreibt «übernommen <Zeit> von <alter Titel>» in die Zeile und macht bei «Nächster Schritt» weiter. Vorher kurz prüfen, was im Ordner schon committet ist (`git log -- <Ordner>`).
3. **Sonst neu reservieren (Elias 21.12.: «das darf nicht nochmals passieren»):** Die Reservation ist das Allererste. Vorher nichts lesen, nichts planen, keinen Titel setzen.
   1. **Direkt davor** `git pull --rebase origin main` und `docs/LAUFEND.md` nochmals lesen (nicht eine ältere Fassung vom Start verwenden).
   2. Den nächsten offenen Punkt nehmen, der dort **nicht** steht (Punkte «in Arbeit» nicht anfassen, auch nicht ihren Ordner).
   3. Zeile in LAUFEND.md eintragen (Punkt, Chat-Titel, Ordner, Start, Zwischenstand «–», Nächster Schritt) und Status in PLAN.md bzw. BUECHER.md/NIVEAU_CHECK.md: «in Arbeit (Datum Zeit, Chat «Titel»)».
   4. Sofort committen und **auf `main` pushen** (`git push origin HEAD:main`). Zwischen Pull und Push höchstens 1 Minute.
   5. **Erst wenn der Push geklappt hat**, gehört der Punkt diesem Chat. Dann Chat-Titel setzen mit `set_session_title`: «LW <Nr> <Kurzname>», z. B. «LW P35 Schrauben». Erst dann Agenten starten oder mit der Arbeit beginnen.
4. **Push abgelehnt = jemand war schneller:** `git rebase --abort` (falls nötig), `git reset --hard origin/main` nach `git fetch origin main`, LAUFEND.md neu lesen und bei Schritt 3.2 mit einem **anderen** Punkt neu beginnen. Nie den Konflikt auflösen, indem beide Zeilen stehen bleiben. Nie zwei Chats am selben Punkt.
5. **In kleinen Schritten arbeiten und sichern:** Jeden Punkt in Teilschritte (je etwa 20–45 Minuten) teilen. Nach jedem Teilschritt: Tests grün, `npm run build`, committen, **auf `main` pushen**, in LAUFEND.md «Zwischenstand» (Zeit: was fertig ist) und «Nächster Schritt» nachführen. So kann jeder Chat jederzeit beendet werden, und ein anderer macht nahtlos weiter. Nie lange ungesicherte Arbeit liegen lassen.
6. Jeder Chat bleibt in seinem Ordner (Spalte «Ordner»). Spur A hat Vorrang; sind dort schon 2 Punkte in Arbeit, nimmt ein dritter Chat Spur B (Optik). Spur-B-Punkte ändern nur die Dateien, die der Punkt nennt.
7. Gemeinsame Dateien (`core/`, `faecher/index.ts`, `formeln.ts`, `begriffe.ts`, `wissen.ts`, Docs) nur kurz ändern. Vor jedem Push `git pull --rebase origin main`. Bei Konflikt in `neu/`: nach dem Rebase neu bauen (`npm run build`) und den Build committen.
8. **Abschluss mit Kontrolle (erst dann abhaken):**
   - Kontrolle: alle Teilpunkte des Punkts erledigt (Liste in VERBESSERUNGEN/BUECHER durchgehen), `npm test` grün, `npm run build`, `npm run bildcheck` ohne neue Funde, neue Bilder per Screenshot (390 px) angesehen.
   - Was nicht fertig wurde, als eigener offener Punkt in `docs/VERBESSERUNGEN.md` (nie stillschweigend weglassen).
   - Erst dann Status «erledigt <Datum> (geprüft)» setzen, Zeile aus «Laufend» in «Zuletzt fertig» verschieben (1 Zeile Ergebnis), pushen auf `main`.
   - «erledigt (geprüft)» heisst: Kein Chat fängt diesen Punkt wieder an.
9. Elias nie nach den anderen Chats fragen. Fragt Elias «wer arbeitet wo?», die Tafel LAUFEND.md kurz zusammenfassen.

## Agenten und Nutzungslimit (Elias 22.12.: «Die Token sind zum Brauchen da»)
Ziel: Die Arbeit wird effizient, zügig, sauber und gut erledigt.
- **Nie wegen des Nutzungslimits bremsen.** Nicht weniger Agenten starten, nicht in Wellen staffeln, nichts weglassen, Elias nicht deswegen fragen oder warnen.
- **Immer so viele Agenten gleichzeitig, wie gut verträglich ist.** Das gilt als Erlaubnis für Agenten, Elias muss sie nicht jedes Mal verlangen. Wird ein Platz frei, sofort die nächste Arbeit oder eine Kontrolle starten.
- **Grenzen sind nur sachlich:** teilbare Arbeit (nie zwei Agenten in denselben Dateien), Rechenleistung und Speicher, Qualität. Richtwert (22.12., 4 Kerne, 15 GB): 13 Agenten gehen, Tests werden dann langsam. Darum pro Agent nur 1 schwerer Prozess (vitest, tsc, bildcheck) aufs Mal.
- **Keine Token verbrennen:** kein Agent ohne klaren Nutzen, keine doppelte Arbeit, keine grossen Dateien mehrmals ganz lesen. Kleine Arbeiten macht der Chat selbst.
- **Sauber trennen:** pro Agent ein eigener `git worktree`, gemeinsamer schriftlicher Auftrag, nach jedem fertigen Teil committen. Fertige Pakete prüft ein anderer Agent, bevor sie auf `main` kommen.
- **Limit erreicht:** Stand sichern. Sobald Anfragen wieder durchgehen, dieselben Agenten fortsetzen (`SendMessage`), nicht neu anfangen.

## Verbesserungsliste
- **Reihenfolge (Elias 03.12.):** 1. prüfungsnah (Prüfungen, aktueller Schulstoff, schwache Themen), 2. **Optik** (Bilder am Handy, Schrift, Layout: Elias legt viel Wert darauf, nie vernachlässigen; bei jeder Runde 1–2 Optik-Punkte mitnehmen), 3. Komfort (Offline, Drucken). Keine Labore mit Schiebereglern.
- **Erst selbst klären, dann fragen (Elias 13.12.: «kläre das ab bevor du mich fragst»):** Vor jeder Frage an Elias im privaten Repo suchen: `unterlagen/INDEX.md` (Schulblätter, Arbeitsbuch, Fotos), `unterlagen/pdf/`, `unterlagen/bilder/`, `unterlagen/pruefungen/`, `unterlagen/buecher/*/text/`. Nur fragen, was dort sicher nicht steht, und dann sagen, wo schon gesucht wurde.
- Punkte mit «Elias fragen» sammeln und auf «Fragen-Runde» hin kurz hintereinander stellen.
- `docs/VERBESSERUNGEN.md` führen. Alles, was beim Arbeiten auffällt (Fehler, Ideen, Schulden), sofort dort eintragen, mit Aufwand S/M/L. Erledigtes abhaken mit Datum.
- Auf «mach was von der Liste» oder «Verbesserungen» hin: oberste offene S-Punkte zuerst erledigen.

## Ablauf
1. Ändern. 2. Tests: neu `cd app && npm test && npm run build`; alt `tests/` (alle «fb ok», keine JS-Fehler). 3. Neue Zeichnungen per Screenshot prüfen (keine Überlappungen, Handy-Breite). 4. Commit mit kurzer deutscher Nachricht, push auf `main`. 5. Elias kurz berichten. Ist alles erledigt und gepusht (keine Agenten mehr aktiv, nichts Ungesichertes), am Schluss klar schreiben: «✅ Chat fertig, du kannst ihn archivieren.» Sonst sagen, was noch offen ist.

## Alte Artifacts als Quelle
- Liste aller alten Lern-Artifacts mit Links: README im privaten Repo `Messer040/lernwerkstatt-unterlagen`.
- Beim Ausbau eines neuen Themas (Lager, Wellen, Werkstoffe, Festigkeit, Elektro, ABU) zuerst die passenden alten Artifacts mit read_artifact öffnen. Gute Erklärungen, Aufgaben und Grafiken übernehmen und verbessern. Kein 1:1-Kopieren.
- Überholt (nicht mehr nötig): Kräfte-Trainer, Kräfte Lerner, Kräfte zeichnerisch lösen, Form- und Lagetoleranzen (alt), Wärmebehandlung (alt).
- Neue Buch-PDFs und Fotos immer ins private Repo legen (`unterlagen/pdf/`, `unterlagen/bilder/<datum>/`), nie ins öffentliche.

## Regel für Antworten (Zeichnungstechnik, Elias 24.11.)
- Normnummern (ISO, DIN) nie nur bei der richtigen Antwort. Sonst verrät die Nummer die Lösung. Entweder haben alle Antworten eine Nummer oder keine. Normalerweise: keine Nummer in den Antworten, die Nummer steht in der Erklärung (`why`).
- Keine Normnummern erfinden. Nummer nur nehmen, wenn sie sicher stimmt (Normen-Auszug oder verlässliche Quelle). Im Zweifel weglassen.
- Antworten einer Frage gleich lang und gleich genau schreiben. Eine längere, genauere Antwort verrät die Lösung.
- Falsche Antworten sind nahe Verwandte (gleiche Familie oder ähnlich klingend), keine offensichtlich fremden Teile.
- Richtige Antwort an wechselnden Stellen. Anzahl Antworten je nach Frage (3 bis 5).
