<picture>
  <source media="(prefers-color-scheme: dark)" srcset="logo/schriftzug-dunkel.svg">
  <img src="logo/schriftzug.svg" alt="GPX-Finish" width="480">
</picture>

# GPX-Finish

Web-App für iPhone, Android und PC, dazu eine Fassung für Scriptable: lädt eine Route, verwaltet Checkpoints und gibt sie als neue Route an COROS (DURA) oder als GPX weiter.

## Web-App

**https://hansi478.github.io/GPX-Finish/**

- **iPhone:** Seite öffnen, auf Teilen und dann auf „Zum Home-Bildschirm“ tippen. Erst danach COROS verbinden, das Symbol hat einen eigenen Speicher.
- **Android:** Seite öffnen und installieren. GPX-Dateien lassen sich danach direkt an GPX-Finish teilen.
- **PC:** Seite öffnen. In den Optionen gibt es „Desktop-App erstellen“.

Touren, Optionen und der COROS-Zugang bleiben im Browser auf dem Gerät. In den Optionen lassen sie sich in einer verschlüsselten Datei sichern und auf einem anderen Gerät oder in Scriptable wiederherstellen. Mit einer verbundenen Dropbox sichert die Web-App von selbst in einen eigenen Ordner. Mit einem Kennwort ist die Sicherung dort verschlüsselt und kann auf Wunsch auch die Zugänge zu COROS und Dropbox enthalten. Jeder Nutzer verbindet seine eigene Dropbox. Touren lassen sich darüber als Link teilen, der sich ohne Anmeldung im Browser öffnet. Wer den Link öffnet, kann Änderungen zurückgeben, übernommen wird nur, was der Absender auswählt. Auf Wunsch melden sich die Geräte, wenn sich eine geteilte Tour ändert. Unter „Wer fährt mit?“ sagen alle Eingeladenen zu oder ab.

Teilen geht auch ohne Dropbox: Dann liegt die Tour verschlüsselt bei Cloudflare und wird nach 365 Tagen gelöscht. Das gilt für Touren bis 350 km und fünf neue Links am Tag.

Bei geteilten Touren kann jeder seinen Standort senden: einmal, alle 5 Minuten, solange die App offen ist, oder mit der kostenlosen App OwnTracks auch bei gesperrtem Handy. Bei Cloudflare liegt je Person nur der letzte Punkt, verschlüsselt und höchstens 24 Stunden. Ein Tipp auf den Pfeil in der Karte zeigt den eigenen Standort und fragt, ob er geteilt werden soll.

Auf der Startseite liest eine Kamera den QR-Code einer geteilten Tour und öffnet sie direkt in der App. Ausgewertet wird das Bild nur auf dem Gerät.

**[Handbuch als PDF](Handbuch.pdf)** mit allen Funktionen und Bildern. In der App steht es unter Optionen, Allgemein.

## Auf dem iPhone mit Scriptable installieren

1. Scriptable aus dem App Store laden.
2. `GPX-Finish.scriptable` auf dem iPhone herunterladen und mit Scriptable öffnen.
3. Ein älteres Skript dieser App in Scriptable löschen. Gespeicherte Checkpoints und Offline-Karten bleiben erhalten.

Danach aktualisiert sich die App selbst: Sie prüft bei jedem Start, ob hier eine neuere Version liegt. Abschalten lässt sich das in den Optionen.

## Logo auf den Home-Bildschirm

- **Symbol:** In den Optionen „Logo in Fotos sichern“ antippen. In „Kurzbefehle“ einen Kurzbefehl anlegen, der GPX-Finish in Scriptable ausführt, und bei „Zum Home-Bildschirm“ das Foto als Symbol wählen.
- **Widget:** Ein kleines Scriptable-Widget hinzufügen und dort das Skript GPX-Finish wählen. Antippen öffnet die App.

## Was die App kann

- Routen aus COROS laden (auch von Komoot übertragene), eine GPX-Datei öffnen oder GPX-Text und GPX-Links aus der Zwischenablage übernehmen
- Routen nach Name, Datum oder Kilometern suchen und sortieren
- Checkpoints setzen, verschieben, benennen und löschen, Umwege direkt auf dem iPhone berechnen
- Route ändern: Linie auf einen anderen Weg ziehen oder einen Ort als Zwischenstopp antippen, geteilte Änderungen einzeln annehmen oder ablehnen
- Protokoll aller Änderungen an einer Tour, auch von wem ein Vorschlag kam, mit Zurück und Wiederholen
- Lässt ein neuer Weg einen Checkpoint aus, nennt die App ihn und fragt vorher
- Bereich unter der Karte einklappen und mehr Karte sehen
- Shelter, Wasser, Essen, Läden, Tankstellen und mehr entlang der Strecke, mit Öffnungszeiten
- Fahrzeiten aus Leistung, Gewicht, Griffposition (cwA), Untergrund, Höhenmetern und Windvorhersage, die Leistung je Tour per Schieberegler
- Fahrzeiten an das eigene Tempo anpassen: aus Radfahrten in COROS oder FIT-Dateien von Garmin, Wahoo und anderen, ausgewertet auf dem Gerät
- Höchsttempo je Rad und Untergrund einstellbar
- Wind, Regen, Sonne und Temperatur entlang der Strecke zur jeweiligen Ankunftszeit, einzeln einblendbar
- Karte, Satellit oder Höhen: Luftbilder in Deutschland und vielen Ländern Europas, Höhenlinien mit Zahlen und Gipfeln
- Beschaffenheit der Strecke: Asphalt, Pflaster, Kopfsteinpflaster, Schotter, Feld- und Waldweg, Pfad und eingestufte Singletrails, insgesamt und je Abschnitt
- Warnung vor Fähren
- Offline-Karten mit einstellbarer Breite
- Bescheid bei Änderungen an geteilten Touren von selbst, auch bei verschickten GPX-Dateien
- Links zu Touren und Änderungen als QR-Code, auf dem Gerät erzeugt
- Unterwegs geschaffte Checkpoints zusammengeklappt, wichtige Strecken oben angepinnt
- Jede geteilte Tour nur einmal auf der Startseite, eigene Vorschläge mit „offen“ oder „abgelehnt“
- Aktualisieren durch Ziehen nach unten auf jeder Seite
- Links aus WhatsApp und Mail auf dem iPhone per Meldung in der abgelegten App öffnen
- Drei Darstellungen: wie das System (Voreinstellung, dunkel mit heller Karte), immer hell und Nacht (auch die Karte dunkel)
- Übersicht mit Zu- und Absagen, Vorschlägen und dem Link jeder geteilten Tour
- Kurze Führung durch die Neuerungen nach einem Update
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
| `quelle/web.js`, `quelle/sw.js`, `quelle/manifest.webmanifest` | Web-App: Speicher, COROS-Anmeldung, Offline-Start, Updates |
| `quelle/bote/vermittler.js`, `quelle/bote.txt` | Cloudflare Worker, der verschlüsselte Benachrichtigungen an Apple, Google, Microsoft und Mozilla weitergibt, und seine Adresse |
| `quelle/sha.js`, `quelle/mvt.min.js` | Prüfsummen und Lesen der Kartenkacheln |
| `quelle/qr.min.js` | QR-Codes lesen, nur in der Web-App |

Neu bauen:

    python3 bau.py

Das schreibt `GPX-Finish.scriptable` und die Web-App (`index.html`, `sw.js`, `manifest.webmanifest`) neu.

## Neue Version herausgeben

1. Nummer in `quelle/version.txt` erhöhen und in `quelle/neu.txt` kurz schreiben, was neu ist.
2. `python3 freigeben.py`

Das baut die App, lädt sie hoch und trägt den Speicherstand mit Prüfsumme in `version.json` ein. Die App lädt genau diesen Stand und übernimmt ihn nur, wenn die Prüfsumme stimmt.

## Zugangsdaten

Im Projekt stehen keine. Der Zugangsschlüssel für COROS liegt nur auf deinem Gerät: bei Scriptable im Schlüsselbund, bei der Web-App im Speicher des Browsers.

## Daten und Lizenzen

- Karte und Punkte: OpenStreetMap-Mitwirkende (ODbL), über OpenMapTiles und OpenFreeMap. Öffnungszeiten über Nominatim und Overpass (private.coffee)
- Belag: OpenStreetMap-Mitwirkende (ODbL), über VersaTiles
- Satellitenbilder und Höhen: Mapterhorn, enthält Copernicus-Sentinel-Daten
- Luftbilder: Vermessungsämter der deutschen Länder, AGEA (Italien), PNOA scne.es (Spanien), GURS (Slowenien), Maanmittauslaitos über Kapsi (Finnland), GUGiK (Polen), geodata.gov.md (Moldau), übriges Europa über [VersaTiles](https://versatiles.org/sources/)
- Ländergrenzen: Natural Earth, gemeinfrei
- Umwege als Rückfall und Höhen: BRouter
- Wetter: Deutscher Wetterdienst über Bright Sky
- `mvt.min.js`: pbf und vector-tile, Copyright Mapbox, BSD-3-Clause, siehe `quelle/lizenzen`
- `qr.min.js`: jsQR 1.4.0 von Cosmo Wolfe, Apache-2.0, verkleinert, sonst unverändert, siehe `quelle/lizenzen`
- Schrift Sofia Sans: SIL Open Font License, siehe `quelle/schrift/LICENSE`
