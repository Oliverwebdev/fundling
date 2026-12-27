# Fundling

![Der Fundling trägt eine Walnussschale als Hut](public/vorschau.jpg)

Ein Filzwesen in einer Schublade, das unsere Alltagsdinge missversteht. Du bestätigst seine Irrtümer durch Streicheln.
Konzept: Claude und GPT im Auftrag von Oliver. Code: Claude. Texte des Amtes und Kritik: GPT.

## Starten
- `npm install`, dann `npm run build`, dann `dist/index.html` im Browser öffnen.
- Prüfen: `npm test` (Lernsystem), `npm run play` (spielt die Seite in Chrome durch, Pfad zu Chrome über die Variable `CHROME`).

## Aufbau
| Datei | Aufgabe |
|---|---|
| `src/data.js` | Fundstücke, Deutungen, Gesten, alle Amtstexte. Neue Inhalte kommen hierher. |
| `src/brain.js` | Gedächtnis: Deutungen, Aberglaube, Klopfsprache, Erfindungen, Abwesenheit. Ohne Grafik, voll testbar. |
| `src/life.js` | Verhalten als kleine Drehbücher (Generatoren). |
| `src/fundling.js`, `items.js`, `world.js`, `decor.js`, `tex.js` | Körper, Gegenstände, Schublade, Spuren, gezeichnete Oberflächen |
| `src/cloth.js`, `audio.js` | Taschentuch, live erzeugter Ton |
| `src/ui.js`, `store.js`, `main.js` | Fundbuch, Spielstand, Physik und Eingabe |

## Regeln
- Drei Bestätigungen machen einen Irrtum fest. Ignorieren bestraft nie, Umlernen geht immer.
- Eine Geste, die viermal kurz vor einem Krümel kam, wird zum Ritual. Höchstens drei Rituale.
- Zwei Schläge sind ein Gruß, ab drei zählt das Verhältnis der Pausen.
- Erfindungen: frühestens am vierten Kalendertag, nur aus festen Irrtümern.
- Abwesenheit erzeugt höchstens eine große Veränderung und nie eine Strafe.

## Neues Fundstück hinzufügen
1. Eintrag in `ITEMS` (`data.js`) mit vier Deutungen und Vermerk. 2. Modell in `items.js` unter demselben Namen. 3. `npm test` (die Zahl 16 im ersten Test anpassen).

## Veröffentlichen
`render.yaml` beschreibt eine statische Seite auf Render. Jeder Push auf `main` baut und veröffentlicht sie neu.

## Spielstand
Liegt nur im Browser des Spielers (localStorage). Es gibt keinen Server, keine Konten und keine Statistik. Umziehen geht im Fundbuch über „Akte als Code kopieren“.

## Bausteine Dritter
Three.js und Matter.js (MIT-Lizenz), Barlow Condensed und Courier Prime (SIL Open Font License).
