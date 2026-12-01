# Korea & Japan 2027

Das Reisejournal zeigt den Tagesplan und das aktuelle Wetter am ersten Halt des gewählten Reisetags. Die Fünf-Tage-Vorschau bezieht sich auf heute am Zielort.

## Lokale Einrichtung (macOS/Linux)

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
nodeenv --python-virtualenv .venv --node=24 --isolate-npm
source .venv/bin/activate
npm ci
```

In einem neuen Terminal im Repo starten:

```bash
source .venv/bin/activate
npm run dev
```

Die im Terminal angezeigte Adresse im Browser öffnen. `npm run build` prüft die Typen und erstellt den Produktions-Build. Für Live-Wetterdaten braucht der Browser Internetzugriff. Kosten-Dashboard, KI und Cloud-Synchronisation sind in diesem Einstiegspunkt noch nicht eingebunden.
