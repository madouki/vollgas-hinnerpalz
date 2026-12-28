# Tests für Vollgas Westpfalz

Spielt das Spiel in einem echten Browser durch und meldet Ausnahmen, fehlende Dateien und kaputte Abläufe.

```
cd tests
npm install
npx playwright install chromium   # nur beim ersten Mal
npm test
```

- `spiel.spec.js`: Start, Steuerung, alle Aufträge, alle Straßenrennen bis ins Ziel, Parcours und Drohnen, alle Orte, freies Spiel, Spielstand, Grafikstufen
- `handy.spec.js`: Knöpfe und Stick in vier Bildgrößen und fünf Lagen, mit Bildschirmfotos in `test-results/`

Die Tests halten die Bildschleife an, stellen die Spielzeit selbst (`__spiel.dbg.sim`) und nutzen festen Zufall. Aufträge werden Schritt für Schritt übersprungen, nicht von Hand gespielt. Bildrate und Klang werden nicht geprüft.

three.js kommt aus dem npm-Paket statt von jsDelivr. Wechselt das Spiel die Version, muss `package.json` hier mitziehen; der Test sagt dann Bescheid.
