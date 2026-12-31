# Vollgas Hinnerpalz

Ein humorvolles Open-World-Spiel in der fiktiven Region Hinnerpalz mit der Stadt Kaisersleise. Dabbes, ein Aushilfs-Roboter mit dem Vermerk „Rückläufer, Fehler: lacht“, lernt schaffe, rettet eine Worschtbud und kegelt Protz-O-Mate um.

**Spielen:** https://madouki.github.io/vollgas-hinnerpalz/

Elf Aufträge, sieben Straßenrennen (eins davon der Almdorf-Galopp aus Zipflhosn Karts), Flugtaxi mit Zeppelin-Finale, Fallschirmsprung und 34 Wahrzeichen zum Abstempeln und 16 Wahrzeichen-Aufgaben. Läuft direkt im Browser, ohne Installation. Am besten mit Tastatur und Maus, Touch geht auch.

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
| V | Fotomodus |
| R | Musik wechseln |

## Lokal starten

```
python3 -m http.server
```

Dann `http://localhost:8000` öffnen.

## Quellen und Lizenzen

- **Stadtplan:** © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), Lizenz ODbL 1.0. `stadt.json` ist daraus abgeleitet, stark verändert (Straßen verbogen, gestrichen, ergänzt und umbenannt) und steht ebenfalls unter der ODbL.
- **3D-Bibliothek:** [three.js](https://threejs.org), MIT-Lizenz, wird über jsDelivr geladen.
- **Schriften:** Barlow und Barlow Condensed (The Barlow Project Authors), SIL Open Font License 1.1, siehe `schrift/OFL.txt`.
- **Musik:** eigene Kompositionen. Klänge aus MuseScore General (MIT) sowie Swirly Drums, Meatbass und Black And Green Guitars von Karoryfer Samples (CC0), außerdem Growlybass und Weresax (Karoryfer, CC0), Virtuosity Drums (Versilian Studios, CC0) und VSCO 2 Community Edition (CC0).
- **Straßenrequisiten:** City Kit Roads von Kenney und City Builder Bits von Kay Lousberg (beide CC0).
- **Stimmen:** künstlich erzeugt mit Supertonic 3 (Supertone Inc.; Code MIT, Modell OpenRAIL-M).

Die Ortsnamen der Spielwelt sind erfunden. Straßen, Läden und Bauwerke sind frei erfunden oder frei nachempfunden, der Stadtplan entspricht keiner wirklichen Stadt. Es besteht keine Verbindung zu einer Stadtverwaltung, einem Verein oder einer Marke.

Code, Figuren, Texte und Musik: alle Rechte vorbehalten, soweit oben nichts anderes steht. Figuren und Handlung sind frei erfunden.
