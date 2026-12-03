# Korea & Japan 2027 – V2

Front-End-Development (SED502), Einsendeaufgabe 2 (ESA 2): Weiterentwicklung der Webanwendung aus ESA 1.

# 1. Projektbeschreibung und Motivation

Mit „Korea & Japan 2027” entwickeln wir eine interaktive Webanwendung, die uns bei der Organisation einer Gruppenreise nach Südkorea und Japan vom 17. bis 31. August 2027 unterstützt.
Die Idee ist eine Erweiterung des Sommerprojekts, das aus meinem Sommerurlaub mit Freunden in Korea und Japan entstanden ist. Beim Organisieren solcher Gruppenreisen fallen zahlreiche Aufgaben an, 
darunter die Planung und Koordination von Unterkünften, Sehenswürdigkeiten, Transportmöglichkeiten, Tagesprogrammen sowie die Verwaltung gemeinsamer Ausgaben.Mithilfe des Projekts sollen diese Informationen nicht mehr auf verschiedene Anwendungen und Dokumente verteilt werden, 
sondern in einer zentralen Plattform gebündelt werden. Dadurch sollen die Planung, der Informationsaustausch und die Zusammenarbeit innerhalb der Reisegruppe effizienter und übersichtlicher gestaltet werden.
Dies ermöglicht einen übersichtlichen und gemeinsamen Zugriff für alle Reisenden. Als Basis nutzten wir meine im Rahmen von ESA 1 entwickelte Reiselösung. Für ESA 2 erweitern wir diese um eine React-basierte Architektur, eine externe Wetter-API und einen KI-gestützten Reiseassistenten.

Projektlinks

GitHub-Repository: https://github.com/dzarosa/korea_japan_2027V2

Vorgängerversion (ESA 1): https://github.com/dzarosa/korea_japan_2027

GitHub Pages: https://dzarosa.github.io/korea_japan_2027V2/

## Hineweis: KI-Reiseassistent/KI-Briefing ersichtlich erst nach der Anmeldung [Reiter Kosten Abrechnung] (Logindaten in Zusäzliche Informationen)

# 2. Funktionsumfang
## 2.1 Reiseplanung

Die Reiseplanung ist der zentrale Bestandteil unserer Anwendung. Die Reisende können einzelne Tage auswählen und sich über geplante Aktivitäten, Unterkünfte und Sehenswürdigkeiten informieren.
Eine interaktive Karte erleichtert die Orientierung und zeigt die geplanten Reiseziele. Bereits besuchte Orte können zusätzlich von Admin markiert werden.
Die wichtigsten Funktionen sind:

    - Tagesprogramme mit Hotels, Aktivitäten und Sehenswürdigkeiten,
    - Interaktive Kartendarstellung mit Leaflet und OpenStreetMap.
    - Übersicht über Reiseziele und geplante Routen.
    - Verwaltung des Besuchsstatus einzelner Sehenswürdigkeiten.
    - Externe Navigation über Google Maps und Kakao Maps.

## 2.3 KI-Reiseassistent

Die Integration eines KI-gestützten Reiseassistenten auf Basis der Google Gemini API stellte eine wesentliche Erweiterung gegenüber ESA 1 dar.
Statt lediglich eine allgemeine Chat-Anwendung zu programmieren, haben wir die KI direkt mit unserem Reiseplan und unserer Kostenverwaltung verknüpft. 
Somit können die generierten Antworten individuell auf die jeweilige Reisesituation abgestimmt werden.

Für den täglichen Überblick können folgende Themenschwerpunkte ausgewählt werden:

    - Essen und Cafés
    - Transport und Logistik
    – Budget-Tipps
    – Wetter und Packliste.

Die Benutzer können einen Reisetag auswählen und auf Basis der gewünschten Themen ein individuelles Tagesbriefing erstellen lassen. Dabei berücksichtigt die KI die vorhandenen Reiseinformationen sowie den aktuellen Kostenstand.
Zusätzlich bietet die Anwendung einen kontextbezogenen Reise-Chat. Die Antworten werden per Streaming angezeigt. Laufende Anfragen können abgebrochen und die generierten Briefings können kopiert oder lokal gespeichert werden.
Aktuelle Wetterdaten werden separat über OpenMeteo abgerufen und angezeigt. Sie werden jedoch nicht automatisch in den KI-Prompt übernommen.

# 3. Weiterentwicklung gegenüber ESA 1

Bei der ersten Version der Anwendung kam hauptsächlich HTML, CSS und TypeScript zum Einsatz. Aufgrund des zunehmenden Funktionsumfangs war es sinnvoll, die Benutzeroberfläche und die Anwendungslogik stärker zu trennen.
Für ESA 2 verwenden wir deshalb das React-Framework mit TypeScript. React ermöglicht es uns, einzelne Bereiche der Anwendung in wiederverwendbare Komponenten aufzuteilen und Änderungen des Anwendungszustands direkt in der Benutzeroberfläche darzustellen.
Eine besondere Herausforderung bei dieser Änderung besteht darin, die vorhandene Reise- und Kostenlogik in die neue Architektur zu integrieren, ohne das ursprüngliche Design der Anwendung grundlegend zu verändern.

| Bereich              | Master (Original)                   | V2 (Neu)                                              |
| -------------------- | ----------------------------------- | ----------------------------------------------------- |
| **Framework**        | Vanilla TypeScript                  | **React 18** + React Router                           |
| **Einstieg**         | `src/web.ts`                        | `src/main.tsx` + `src/web.tsx`                        |
| **Routing**          | Kein Client-Router                  | **HashRouter** mit mehreren Routen                    |
| **State-Management** | Globale Funktionen / `localStorage` | **React Contexts** (Kosten, Sitzung, Besucht, Karte)  |
| **Wetter**           | Nicht vorhanden                     | **Open-Meteo** (aktuell + 5-Tage-Vorschau)            |
| **KI-Feature**       | Nicht vorhanden                     | **Google Gemini** (Briefings + Chat mit Streaming)    |
| **Kosten**           | Vorhanden (`costs.ts`)              | Übernommen und in React-Komponenten überführt         |
| **Sync**             | Google Apps Script (manuell)        | Übernommen + automatische Synchronisation beim Laden  |
| **Dependencies**     | Nur Leaflet                         | + React, React-DOM, React-Router                      |
| **Vite Base**        | `/korea_japan_2027/`                | `/korea_japan_2027V2/`                                |
| **Deployment**       | Manuell / gh-pages                  | **GitHub Actions** Workflow                           |
| **Dateistruktur**    | 9 Dateien in `src/`                 | Modularisiert (35+ Dateien, eigene Ordner)            |

# 4. Verwendete Technologien und Schnittstellen

Bei der Technologieauswahl spielen die Anforderungen der Lehrveranstaltung, die Wiederverwendbarkeit einzelner Funktionen und eine möglichst einfache Bereitstellung eine entscheidende Rolle.

| Technologie / API                          | Verwendung                                                          |
| ------------------------------------------ | ------------------------------------------------------------------- |
| React 18.3                                 | Komponenten, Hooks, Context und UI                                  |
| TypeScript 5.9                             | Typisierte Props, Datenmodelle, Integrationslogik                   |
| Vite 7                                     | Entwicklungsserver und Produktionsbuild                             |
| React Router DOM 6                         | Navigation mit HashRouter                                           |
| HTML5 / CSS3                               | Seitenstruktur und Gestaltung                                       |
| Leaflet 1.9 / OpenStreetMap                 | Interaktive Kartendarstellung                                      |
| [Open-Meteo](https://open-meteo.com/)        | Öffentliche Wetter-REST-API ohne API-Schlüssel                    |
| [Google Gemini API](https://ai.google.dev/) | Generative KI und Streaming                                        |
| Google Apps Script                         | Optionale Synchronisation von Kostendaten                           |
| Google Maps / Kakao Maps                   | Externe Navigation                                                  |
| localStorage                               | Lokale Speicherung von Kosten, Sitzung, Besuchsstatus und Briefings |
| GitHub Actions / GitHub Pages              | Automatisierter Build und statisches Hosting                        |

## 4.1 Open-Meteo-REST-API

Um Wetterinformationen zu erhalten, nutzen wir Open-Meteo. Die Schnittstelle eignet sich für unsere Anwendung, da sie ortsbasierte Wetterdaten bereitstellt und für die verwendete öffentliche Schnittstelle kein API-Schlüssel erforderlich ist.
Bei der Wetterabfrage werden die Koordinaten des ersten Reiseziels des ausgewählten Tages verwendet. Anschließend werden unter anderem die aktuelle Temperatur, die gefühlte Temperatur, die Windgeschwindigkeit sowie eine Fünf-Tage-Vorschau angezeigt.
Die Wetterdaten gelten zum aktuellen Zeitpunkt am jeweiligen Zielort und beziehen sich nicht auf den Reisezeitraum im August 2027.

## 4.2 Google Gemini API

Diese API bietet uns die Möglichkeit, vorhandene Reiseinformationen mit generativer KI zu kombinieren.
Die Integration erfolgt über HTTP-Anfragen. Mithilfe von Streaming müssen Benutzer nicht auf die komplette Generierung einer Antwort warten, sondern können den Text bereits während des Generierungsprozesses lesen.

# 5. Projektstruktur und Architektur

Für eine bessere Trennung von Benutzeroberfläche, Zustandsverwaltung, Datenmodellen und externen Schnittstellen haben wir die Anwendung in verschiedene Bereiche unterteilt.

```text
korea_japan_2027V2/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── vite.config.ts
├── tsconfig*.json
└── src/
    ├── main.tsx
    ├── web.tsx
    ├── design.css
    ├── types.ts
    ├── daten/
    │   └── route.ts
    ├── typen/
    │   └── ki.ts
    ├── pages/
    │   ├── Reiseplan.tsx
    │   ├── KostenSeite.tsx
    │   └── KISeite.tsx
    ├── komponenten/
    │   ├── Kopf.tsx
    │   ├── Footer.tsx
    │   ├── Navigation.tsx
    │   ├── Karte.tsx
    │   ├── KartefuerWetter.tsx
    │   ├── Reisedetails.tsx
    │   ├── kosten/
    │   └── ki/
    ├── funcandreacts/
    │   ├── useWetter.ts
    │   ├── useKi.ts
    │   ├── briefings.ts
    │   ├── BesuchtKontext.tsx
    │   ├── KartenKontext.tsx
    │   ├── KostenKontext.tsx
    │   └── SitzungKontex.tsx
    └── integrationen/
        ├── wetter.ts
        ├── ki.ts
        ├── prompts.ts
        ├── shared.ts
        ├── imp_export.ts
        └── synchro.ts

```
### Beschreibung der Projektstruktur

| Verzeichnis / Datei | Beschreibung |
| --- | --- |
| `.github/workflows/` | Automatisierter Build und Deployment über GitHub Actions |
| `.env.example` | Konfigurationsvorlage für Umgebungsvariablen |
| `.gitignore` | Ausschluss lokaler und nicht benötigter Dateien aus der Versionsverwaltung |
| `index.html` | HTML-Grundstruktur der Webanwendung |
| `package.json` | Projektkonfiguration, Abhängigkeiten und npm-Skripte |
| `package-lock.json` | Festgelegte Versionen der Projektabhängigkeiten |
| `vite.config.ts` | Konfiguration des Entwicklungsservers und Produktionsbuilds |
| `tsconfig*.json` | TypeScript-Konfiguration |
| `src/` | Quellcode der Anwendung |
| `main.tsx` | Einstiegspunkt der React-Anwendung |
| `web.tsx` | Hauptkomponente und Routing der Anwendung |
| `design.css` | Zentrale Gestaltung und Layout der Benutzeroberfläche |
| `types.ts` | Gemeinsame TypeScript-Datenmodelle |
| `daten/` | Reiseinformationen, Tagesprogramme und geografische Daten |
| `typen/` | Spezifische Typdefinitionen für die KI-Integration |
| `pages/` | Hauptansichten für Reiseplanung, Kostenverwaltung und KI-Briefing |
| `komponenten/` | Wiederverwendbare React-Komponenten |
| `komponenten/kosten/` | Komponenten der Reisekostenverwaltung |
| `komponenten/ki/` | Komponenten des KI-Reiseassistenten |
| `funcandreacts/` | Custom Hooks, React Contexts und Zustandsverwaltung |
| `integrationen/` | API-Kommunikation, Datenverarbeitung und Synchronisation |

Die Ordner pages/ und funcandreacts/ entsprechen funktional den empfohlenen Ordnern seiten/ und hooks/ aus Modul 04. Die tatsächlichen Dateinamen werden hier bewusst beibehalten.
Außerdem werden in „funcandreacts” Custom Hooks und Context Provider gesammelt. Dadurch können mehrere Komponenten auf gemeinsame Anwendungszustände zugreifen, ohne dass dieselbe Logik mehrfach implementiert werden muss.
Die Kommunikation mit externen Diensten sowie die Import-, Export- und Synchronisationsfunktionen befinden sich im Ordner Integrationen.
Diese Strukturierung erleichtert die Wartung und ermöglicht die unabhängige Weiterentwicklung einzelner Funktionen unabhängig von der Benutzeroberfläche.

# 6. Installation und lokaler Start
Voraussetzungen:

    - Git
    - Node.js, empfohlen Version 24
    - npm
    - Internetverbindung für externe Schnittstellen
    - Gültiger Gemini-API-Schlüssel für die KI-Funktionen

## 6.1 Repository klonen

git clone https://github.com/dzarosa/korea_japan_2027V2.git

cd korea_japan_2027V2

##  6.2 Abhängigkeiten installieren

npm install

Alternativ können die in der Lockdatei festgelegten Paketversionen installiert werden:

npm ci

## 6.3 Gemini API konfigurieren

Für die lokale KI-Integration wird eine .env-Datei im Hauptverzeichnis des Projekts benötigt.
Die Datei .env.example dient als Konfigurationsvorlage und darf keine gültigen API-Schlüssel enthalten.
Unter Windows PowerShell:

Copy-Item .env.example .env

Unter Linux oder macOS:

cp .env.example .env

Anschließend werden der persönliche API-Schlüssel und die verfügbare Modell-ID eingetragen:

VITE_GEMINI_API_KEY=DEIN_API_SCHLUESSEL
VITE_GEMINI_MODEL=DEIN_GEMINI_MODELL

API-Schlüssel und verfügbare Modelle können über Google AI Studio verwaltet werden:

https://aistudio.google.com/

Nach einer Änderung der Umgebungsvariablen muss der Entwicklungsserver neu gestartet werden.
Die Reiseplanung, Kartenansicht und Wetterinformationen können auch ohne Gemini-API-Schlüssel verwendet werden. Lediglich die KI-Funktionen benötigen eine gültige API-Konfiguration.
Die Sicherheitsgrenzen dieser clientseitigen Konfiguration werden in Abschnitt 10 beschrieben.

## 6.4 Entwicklungsserver starten

npm run dev

Die Anwendung kann anschließend über die im Terminal angezeigte Adresse aufgerufen werden. Der Entwicklungsserver verwendet standardmäßig Port 3000.

## 6.5 Produktionsbuild erstellen

npm run build

Dabei wird zunächst der TypeScript-Code überprüft und anschließend der Produktionsbuild mit Vite erstellt.
Die generierten Dateien befinden sich im Verzeichnis dist.

## 6.6 Produktionsbuild lokal überprüfen

npm run preview

Damit kann die erstellte Produktionsversion vor der Veröffentlichung lokal aufgerufen werden.

# 7. Umsetzung der Inhalte aus den Modulen 03, 04 und 05

In ESA 2 werden die in den bisherigen Modulen behandelten Programmierkonzepte im Rahmen einer zusammenhängenden Anwendung verbunden.

Modul 03: Asynchrone Programmierung

Asynchrone Programmierung ist insbesondere bei der Kommunikation mit Open-Meteo und Gemini erforderlich.
Die externen Daten werden mit „fetch()” und „async/await” abgerufen. Dadurch bleibt die Benutzeroberfläche während laufender Anfragen nutzbar.
Da externe Schnittstellen nicht stets erreichbar sind, berücksichtigen wir unterschiedliche Anfragezustände:

    - Zustand
    - Verhalten der Anwendung
    - Loading

 Während der Anfrage wird ein Ladezustand angezeigt.

    - Success: Darstellung der erfolgreich geladenen Wetterdaten.
    - Error: Es wird eine Fehlermeldung angezeigt und die Möglichkeit eines erneuten Ladeversuchs geboten.

Für den Abbruch laufender KI-Anfragen verwenden wir den AbortController.

Modul 04: React mit TypeScript

React dient als Basis der neuen Anwendungen. Mit useState werden lokale Zustände innerhalb einzelner Komponenten verwaltet, während useEffect unter anderem bei der Aktualisierung externer Daten zum Einsatz kommt.
React Context wird zur Verwaltung gemeinsam genutzter Informationen, beispielsweise Kostendaten, Kartenstatus oder Benutzersitzungen, verwendet. Auf diese Weise wird vermieden, dass diese Daten durch mehrere Komponentenebenen weitergegeben werden müssen.
Custom Hooks fassen wiederverwendbare Funktionen für Wetterabfragen, KI-Kommunikation und die Verwaltung gespeicherter Briefings zusammen.
Weitere Konzepte wie useMemo, useCallback, typisierte Props und unveränderliche State-Updates ergänzen die Architektur.

Modul 05: Integration einer LLM-API

Beim Einbinden der Gemini-API werden hauptsächlich die Dateien ki.ts und prompts.ts sowie der Custom Hook useKI verwendet.
In der Datei prompts.ts wird die Aufgabenstellung sowie der Kontext für die KI definiert. Neben dem ausgewählten Reisetag können auch Informationen aus der Kostenverwaltung einbezogen werden.
Die Antworten werden über den Streaming-Endpunkt „streamGenerateContent?alt=sse” empfangen und mithilfe von ReadableStream und TextDecoder verarbeitet.
Der Custom Hook verwaltet unter anderem den Nachrichtenverlauf, den Streaming-Status, auftretende Fehler sowie den Abbruch laufender Anfragen.
Der KI-Reiseassistent verbindet somit alle drei Module: asynchrone Kommunikation, React-Zustandsverwaltung und die Integration eines Large Language Models.

# 8. Gruppenarbeit

Zur gemeinsamen Projektentwicklung wurde GitHub verwendet. Mithilfe dieses Tools konnten wir Änderungen am Quellcode nachvollziehbar dokumentieren, einzelne Entwicklungsstände vergleichen und Erweiterungen schrittweise in das Projekt integrieren.
Die Entwicklung umfasste insbesondere die folgenden Arbeitsbereiche:

| Teammitglied                      | Aufgabe                                                     |
| --------------------------------- | ----------------------------------------------------------- |
| Dariusz Zarosa                    | Migration der bestehenden Anwendung zu React und TypeScript |
| Dariusz Zarosa & Benjamin Tropper | Weiterentwicklung der Reiseplanung und Kartendarstellung    |
| Benjamin Tropper                  | Integration der Wetter-REST-API                             |
| Dariusz Zarosa                    | Umsetzung der Kostenverwaltung                              |
| Dariusz Zarosa                    | Integration des KI-Reiseassistenten                         |
| Dariusz Zarosa                    | Konfiguration der Build- und Deployment-Prozesse            |
| Dariusz Zarosa & Benjamin Tropper | Projektdokumentation                                        |

# 9. Dokumentation des KI-Einsatzes

In unserem Projekt machen wir einen Unterschied zwischen künstlicher Intelligenz als Bestandteil unserer Anwendung und KI als unterstützendes Werkzeug während der Projektarbeit.

## 9.1 KI innerhalb der Anwendung

| Werkzeug          | Zweck                                     | Ergebnis                                                                      |
| ----------------- | ----------------------------------------- | ----------------------------------------------------------------------------- |
| Google Gemini API | Tagesbriefings und kontextbezogene Fragen | Gestreamte Reiseempfehlungen auf Basis der übergebenen Reise- und Kostendaten |

## 9.2 KI als Hilfsmittel bei der Entwicklung

Während der Entwicklung wurde Copilot (da er bereits in Visual Studio vorhanden ist) als unterstützendes Werkzeug zur Fehleranalyse, zur Codeoptimierung und zur Verbesserung der Anwendungsstruktur eingesetzt.

| Werkzeug | Einsatz | Ergebnis |
| --- | --- | --- |
| Copilot | Fehleranalyse und Fehlerbehebung in TypeScript-Dateien (`.ts` und `.tsx`) | Identifikation und Korrektur von Syntax-, Typisierungs- und Implementierungsfehlern |
| Copilot | Ergänzung und Anpassung einzelner Elemente in `design.css` | Verbesserung der Benutzeroberfläche, des Layouts und der visuellen Konsistenz |
| Copilot | Aufteilung einer bestehenden Datei in zwei separate Komponenten (`AdminDashboard` und `BenutzerDashboard`) | Verbesserte Modularität, Übersichtlichkeit und Wartbarkeit des Quellcodes |

Die KI wurde ausschließlich als unterstützendes Hilfsmittel eingesetzt. Die von Copilot vorgeschlagenen Änderungen wurden überprüft, eigenständig bewertet, bei Bedarf angepasst und anschließend in die Anwendung integriert.

# 10 Deployment über GitHub Pages

Zur Bereitstellung der Anwendung wird GitHub Pages in Verbindung mit GitHub Actions verwendet.
Der Deployment-Prozess ist in der Datei deploy.yml definiert.

.github/workflows/deploy.yml.

Der Workflow kann automatisch durch Änderungen am Branch „main” oder manuell über GitHub Actions gestartet werden. Als Entwicklungs- und Build-Umgebung verwendet der Workflow Node.js 24.
In den GitHub-Repository-Einstellungen wird unter „Settings” → „Pages” → „Build and deployment” GitHub Actions als Bereitstellungsquelle festgelegt.
Für die korrekte Darstellung der Anwendung im Repository wird folgende Vite-Konfiguration verwendet:

base: '/korea_japan_2027V2/'

Der Workflow sieht die Konfiguration des Gemini-Modells über eine Repository-Variable und die des API-Schlüssels über ein Actions Secret vor. In einem öffentlich zugänglichen Frontend-Build darf jedoch kein vertraulicher API-Schlüssel eingebettet werden.
Die Anwendung ist unter folgende Adresse abrufbar:

https://dzarosa.github.io/korea_japan_2027V2/.

# Zusäzliche Informationen

1. Die Applikation ist abhängig von externen Diensten. Temporäre API-Ausfälle, eingeschränkter Zugriff, geänderte Modelle oder überschrittene Kontingente können die Verfügbarkeit einzelner Funktionen beeinträchtigen.
Vor allem bei KI-Anfragen kann es vorkommen, dass ein Modell vorübergehend nicht erreichbar ist.
Zur Steigerung der Ausfallsicherheit könnte die Anwendung bei temporären Fehlern der Gemini-API automatisch ein alternatives Modell wählen und fehlgeschlagene Anfragen mit zunehmender Verzögerung (Exponential Backoff) wiederholen. 
Dies könnte eine sinnvolle zukünftige Erweiterung sein.

2. Ein neuer lighthouse-Accesibility-Report ist erstellt worden mit eine Score von 96/100
   
3. User Administrator password admin / User Test password test - falls die Überprüfung stattfinden soll.
   
4. Anmeldung erfolgt über Kosten Abrechnung.
