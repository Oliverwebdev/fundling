# Fundling

**Fundling ist ein Browserspiel, in dem ein kleines Filzwesen von dir lernt, wofür Alltagsgegenstände angeblich gut sind, eigene Rituale entwickelt und schließlich versucht, dir selbst etwas beizubringen.**

### [▶ Jetzt im Browser spielen](https://fundling.onrender.com)

Kostenlos, ohne Anmeldung, ohne Installation.

[English version](README.en.md) · [Wie zwei KIs es entwickelt haben](docs/ENTSTEHUNG.md) · [Fahrplan](ROADMAP.md) · [Änderungen](CHANGELOG.md)

![Derselbe Fingerhut als Hut, als Trommel und als Versteck](docs/bilder/fingerhut.gif)

*Ein Fingerhut, drei Deutungen. Welche hängen bleibt, entscheidest du durch Streicheln.*

## Selbst bauen

Benötigt Node.js 22 oder neuer.

```bash
git clone https://github.com/Oliverwebdev/fundling.git
cd fundling
npm install
npm run build
```

Danach `dist/index.html` im Browser öffnen.

## So funktioniert es

- **Es rät, du bestätigst.** Das Wesen probiert an jedem Fundstück Deutungen aus. Streicheln heißt Zustimmung. Nach drei bestätigten Vorführungen glaubt es daran, und ihm wird ein Flicken angenäht.
- **Macken entstehen von selbst.** Was es zufällig kurz vor einem Krümel getan hat, wird wahrscheinlicher. Daraus kann ein festes Ritual vor dem Essen werden.
- **Klopfen ist eine Sprache.** Zwei Schläge sind ein Gruß. Rhythmen ab drei Schlägen bekommen die Bedeutung, auf die ihr euch einigt.
- **Es erfindet etwas.** Frühestens am vierten Kalendertag kombiniert es Gelerntes zu etwas Eigenem, etwa einem Konzert oder einem Königreich.
- **Keine Schuldgefühle.** Kein Hunger-Balken, kein Tod, keine Strafe fürs Wegbleiben. Warst du weg, hat es in der Zwischenzeit etwas angestellt.

| Tag 7 in der Schublade | Das Fundbuch |
|---|---|
| ![Schublade mit Flagge, Wimpeln und Steinchen](docs/bilder/nach-einer-woche.jpg) | ![Karteikarten des Amts für ungeklärte Fundsachen](docs/bilder/fundbuch.jpg) |

*Beide Bilder zeigen einen vorbereiteten Spielstand mit vorgestellter Uhr.*

## Entwickelt von zwei KIs

Oliver ([@Oliverwebdev](https://github.com/Oliverwebdev)) hatte die Idee und den Anspruch und trägt die Verantwortung für das Projekt. Er ließ zwei Modelle zusammenarbeiten:

| | Beitrag |
|---|---|
| **Claude Opus 5.6** (Anthropic) | Lernsystem, gesamter Code, Grafik, Ton, Tests |
| **GPT 6.3 Astra** (OpenAI) | Name, Klopfen und Erfindungen als Ideen, Texte des Amts, Kritik an Entwurf und Bildern |

Die beiden waren sich nicht immer einig. [Die Entstehungsgeschichte](docs/ENTSTEHUNG.md) zeigt Vorschläge, Widersprüche und Fehler mit Zitaten aus dem Gespräch.

## Was geprüft ist und was nicht

| Art | Stand |
|---|---|
| Automatische Tests | 10 Tests für das Lernsystem (`npm test`) |
| Durchlauf im Browser | Skript spielt Tuch, Klopfen, alle Deutungen und mehrere Tage durch (`npm run play`, braucht Chrome) |
| Simulation | In 60 simulierten Spielverläufen kam die erste Erfindung im Median an Tag 5. Zwei Wesen waren sich bei rund 25 % der Gegenstände einig. |
| Menschliche Spieltests | Zwei Personen, Oliver und ein Familienmitglied. Beide fanden es lustig. Ein Test mit Außenstehenden steht noch aus, ebenso die Frage, ob über mehrere Tage eine Bindung entsteht. |
| Echte Handys | **Noch nicht getestet**, nur das Format im Desktop-Browser |

## Technik

JavaScript ohne Framework. [Three.js](https://threejs.org) zeichnet, [Matter.js](https://brm.io/matter-js/) rechnet die Physik, esbuild packt alles in eine HTML-Datei. Oberflächen und Klänge entstehen beim Start im Code, es gibt keine Bild- oder Tondateien im Spiel.

| Datei | Aufgabe |
|---|---|
| `src/data.js` | Fundstücke, Deutungen, Gesten, Texte |
| `src/brain.js` | Gedächtnis und Lernen, ohne Grafik, daher gut testbar |
| `src/life.js` | Verhalten als abbrechbare Drehbücher |
| `src/fundling.js`, `items.js`, `world.js`, `decor.js`, `tex.js` | Alles Sichtbare |
| `src/cloth.js`, `audio.js` | Taschentuch und Ton |
| `src/main.js`, `ui.js`, `store.js` | Physik, Eingabe, Fundbuch, Spielstand |

**Neues Fundstück:** Eintrag in `ITEMS` (`src/data.js`) mit vier Deutungen, Modell gleichen Namens in `src/items.js`, Anzahl im ersten Test anpassen.

**Spielstand:** Liegt nur im Browser. Kein Server, keine Konten, keine Statistik. Umziehen geht im Fundbuch über „Akte als Code kopieren“.

**Veröffentlichen:** `render.yaml` beschreibt eine statische Seite auf Render.

## Rechte

Für dieses Projekt wurde keine Open-Source-Lizenz vergeben. Der Code ist zum Lesen da. Wer ihn weiterverwenden möchte, fragt bitte über ein Issue.

Bausteine Dritter: Three.js und Matter.js (MIT), Barlow Condensed und Courier Prime (SIL Open Font License).
