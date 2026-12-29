# Vollgas Westhain

Ein humorvolles Open-World-Spiel in der fiktiven Region Westhain mit der Stadt Falkenlaut. Dabbes, ein Aushilfs-Roboter mit dem Vermerk „Rückläufer, Fehler: lacht“, lernt schaffe, rettet eine Worschtbud und kegelt Protz-O-Mate um.

**Spielen:** https://madouki.github.io/vollgas-westpfalz/

Zehn Aufträge, fünf Straßenrennen, Flugtaxi mit Zeppelin-Finale, Fallschirmsprung und 34 Wahrzeichen zum Abstempeln und 16 Wahrzeichen-Aufgaben. Läuft direkt im Browser, ohne Installation. Am besten mit Tastatur und Maus, Touch geht auch.

## Steuerung

| Taste | Wirkung |
| --- | --- |
| W A S D | Laufen, lenken, Gas und Bremse |
| E | Ein- und aussteigen, Auftrag annehmen |
| Umschalt | Rennen, im Auto Turbo |
| Leertaste | Springen und Doppelsprung, im Auto driften |
| Q | Lewwerknepp werfen, in der Rakete springen, im Rennen Fundstück einsetzen |
| B | Autoruf |
| M | Karte |
| R | Musik wechseln |

## Lokal starten

```
python3 -m http.server
```

Dann `http://localhost:8000` öffnen.

## Quellen und Lizenzen

- **Stadtplan:** © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), Lizenz ODbL 1.0. `stadt.json` ist daraus abgeleitet und steht ebenfalls unter der ODbL.
- **3D-Bibliothek:** [three.js](https://threejs.org), MIT-Lizenz, wird über jsDelivr geladen.
- **Musik:** eigene Kompositionen. Klänge aus MuseScore General (MIT) sowie Swirly Drums, Meatbass und Black And Green Guitars von Karoryfer Samples (CC0), außerdem Growlybass und Weresax (Karoryfer, CC0), Virtuosity Drums (Versilian Studios, CC0) und VSCO 2 Community Edition (CC0).
- **Straßenrequisiten:** City Kit Roads von Kenney und City Builder Bits von Kay Lousberg (beide CC0).
- **Stimmen:** künstlich erzeugt mit Supertonic 3 (Supertone Inc.; Code MIT, Modell OpenRAIL-M).

Die Ortsnamen der Spielwelt sind erfunden. Der Stadtplan basiert weiterhin auf OpenStreetMap-Daten für Kaiserslautern. Die Geometrie wurde für das Spiel verkleinert und ergänzt. Es besteht keine Verbindung zur Stadtverwaltung.

Code, Figuren, Texte und Musik: alle Rechte vorbehalten, soweit oben nichts anderes steht. Figuren und Handlung sind frei erfunden.
