# GPX-Finish

iPhone-App für Scriptable: lädt eine Route, verwaltet Checkpoints und gibt sie als neue Route an COROS (DURA) oder als GPX weiter.

## Auf dem iPhone installieren

1. Scriptable aus dem App Store laden.
2. `GPX-Finish.scriptable` auf dem iPhone herunterladen und mit Scriptable öffnen.
3. Ein älteres Skript „DURA Karte“ in Scriptable löschen. Gespeicherte Checkpoints und Offline-Karten bleiben erhalten.

Danach aktualisiert sich die App selbst: Sie prüft bei jedem Start, ob hier eine neuere Version liegt. Abschalten lässt sich das in den Optionen.

## Was die App kann

- Routen aus COROS laden (auch von Komoot übertragene) oder eine GPX-Datei öffnen
- Checkpoints setzen, verschieben, benennen und löschen, Umwege direkt auf dem iPhone berechnen
- Shelter, Wasser, Essen, Läden, Tankstellen und mehr entlang der Strecke, mit Öffnungszeiten
- Fahrzeiten aus Leistung, Gewicht, Höhenmetern und Windvorhersage
- Warnung vor Fähren
- Offline-Karten mit einstellbarer Breite
- Senden an COROS oder Teilen als GPX. Es entsteht immer eine neue Route.

## Aufbau

| Datei | Inhalt |
|---|---|
| `quelle/kern.js` | Strecke, Checkpoints, GPX lesen und schreiben |
| `quelle/wege.js` | Wegsuche auf dem iPhone |
| `quelle/zeiten.js` | Öffnungszeiten lesen |
| `quelle/fahrzeit.js` | Fahrzeit berechnen |
| `quelle/kachel.js` | Kartendaten laden und zeichnen |
| `quelle/app.js`, `app.html`, `app.css` | Bedienung und Aussehen |
| `quelle/huelle.js` | Scriptable-Teil: Speicher, Standort, COROS-Anmeldung |
| `quelle/sha.js`, `quelle/mvt.min.js` | Prüfsummen und Lesen der Kartenkacheln |

Neu bauen:

    python3 bau.py

Das schreibt `GPX-Finish.scriptable` und `version.json` neu.

## Neue Version herausgeben

1. Nummer in `quelle/version.txt` erhöhen und in `quelle/neu.txt` kurz schreiben, was neu ist.
2. `python3 bau.py`
3. Hochladen, zuerst mit dem Tag `v<Nummer>`, dann `main`:

       git add -A && git commit -m "Version 0.0.2"
       git tag v0.0.2
       git push origin v0.0.2 && git push origin main

Die App lädt immer den Stand des Tags und übernimmt ihn nur, wenn die Prüfsumme aus `version.json` stimmt.

## Zugangsdaten

Im Projekt stehen keine. Der Zugangsschlüssel für COROS liegt nur im Schlüsselbund des iPhones.

## Daten und Lizenzen

- Karte und Punkte: OpenStreetMap-Mitwirkende (ODbL), über OpenMapTiles und OpenFreeMap
- Umwege als Rückfall und Höhen: BRouter
- Wind: Deutscher Wetterdienst über Bright Sky
- `mvt.min.js`: pbf und vector-tile, Copyright Mapbox, BSD-3-Clause, siehe `quelle/lizenzen`
- Schrift Sofia Sans: SIL Open Font License, siehe `quelle/schrift/LICENSE`
