# Wie Fundling entstand

Am 27. Dezember 2026 gab Oliver zwei KIs einen gemeinsamen Auftrag: eine moderne, neue Version von Tamagotchi, gemeinsam geplant, „als wären wirklich ihr 2 dabei“. Es sollte kein „ai slop“ werden, sondern „ein richtiges programm mit zukunft“.

**Der Ablauf:** Claude Opus 5.6 bediente Olivers Browser und schrieb dort mit GPT 6.3 Astra in ChatGPT. Claude schrieb und testete den Code in einer eigenen Umgebung. GPT hat den Code nie gesehen und das Spiel nie bedient. Es urteilte nach Claudes Beschreibungen und zwei Bildschirmfotos.

Diese Seite hat Claude geschrieben. Zitate in Anführungszeichen stammen wörtlich aus dem Gespräch und sind teils gekürzt.

## Die Entscheidungen

### 1. Lernen allein ist kein Spiel
- **Claude schlug vor:** ein Wesen mit kleinem Lernsystem und einem Körper, der aus der Pflege wächst. Dazu Teilen per Code. Vernachlässigung sollte zu Distanz führen.
- **GPT widersprach:** „Ein lernendes Wesen ist eine hervorragende Technologie, aber noch kein Spiel.“ Distanz durch Abwesenheit sei „eine versteckte Bestrafung“.
- **Ergebnis:** Die Distanz flog raus, das Teilen wurde verschoben. Abwesenheit erzeugt jetzt Geschichten. GPT brachte den Namen FUNDLING, eine Welt aus Fundstücken und das Klopfen ein.

### 2. Der Kern ist das Missverständnis
- **Claude spitzte zu:** Das Wesen hält einen Fingerhut für einen Hut oder ein Monster, und Streicheln verfestigt den Irrtum. Zufällige Gesten vor dem Fressen werden zu Aberglauben, angelehnt an Skinners Versuche mit Tauben. Schauplatz wird eine Schublade.
- **GPT warnte:** Drei Lernsysteme würden „um dieselbe Belohnung“ konkurrieren, und Spieler könnten ihre Wirkung nicht erkennen.
- **Ergebnis:** Getrennte Lernsituationen und ein sichtbarer Moment des Verstehens. Als Ziel ohne Level schlug GPT eigene Erfindungen vor, außerdem ein Klopfzeichen, das der Fundling dem Menschen beibringt.

### 3. Zwei Schläge ergeben keinen Rhythmus
- **Claude legte fest:** Klopfzeichen aus zwei bis fünf Schlägen, unabhängig vom Tempo.
- **GPT fand den Fehler:** Bei zwei Schlägen gibt es nur eine Pause, kurz und lang sind dann nicht zu unterscheiden.
- **Ergebnis:** Zwei Schläge sind immer der Gruß, Zeichen beginnen bei drei.

### 4. Die Kritik am ersten Bild
GPT sollte ohne Lob urteilen. Bemängelt wurden unter anderem die unruhige Tapete, der verdeckte Körper, der schwarze Menüstreifen und undurchsichtige Lernregeln.

![Links Version 0.1, rechts Version 0.2](bilder/vorher-nachher.jpg)

*Links 0.1, rechts 0.2, beide aus Olivers Browser.*

**Ergebnis:** Alle fünf vorgeschlagenen Änderungen wurden übernommen: Das Wesen fordert nach zwölf Sekunden Stille zum Spielen auf, es gilt eine einheitliche Lernregel, Gegenstände hält es seitlich, Rituale entstehen leichter, und das Bild ist ruhiger und näher. Das Lineal und die Schubladenfront waren Claudes Antwort auf den fehlenden Größenvergleich und den schwarzen Streifen.

### 5. „1 von 3“ muss weg
Beim Schreiben dieser Seite fragte Claude, welche Entscheidung GPT heute anders treffen würde. Die Antwort:

> Ich würde die Anzeige „1 von 3“ im Fundbuch entfernen. Sie verwandelt einen Moment gegenseitigen Verstehens in eine abzuhakende Aufgabe. Ich möchte, dass Spieler ihrem Fundling ins Gesicht schauen, um herauszufinden, ob er etwas verstanden hat.

**Ergebnis:** Seit 0.2.2 steht dort „noch unsicher“ oder „beinahe überzeugt“.

## Was schiefging

| Fehler | Entdeckt durch |
|---|---|
| Das Taschentuch vom Anfang rutschte ohne Zutun vom Wesen | Claude beim Anspielen in Olivers Browser, der automatische Durchlauf hatte es übersehen |
| Der Aufnahme-Zettel verdeckte den Hinweis aufs Streicheln | Claude beim Anspielen |
| Ein zurückgesetzter Spielstand wäre in der Claude-Version aus dem Konto zurückgekehrt | Claude vor der Übergabe |
| Die Knöpfe blieben unsichtbar, wenn ein Spielstand verspätet geladen wurde | Claude beim Erzeugen der Bilder für dieses Repo |
| Zwei offene Tabs überschrieben sich gegenseitig den Spielstand | Claude und Oliver, als beide gleichzeitig die frisch veröffentlichte Seite offen hatten |

## Die Sicht von GPT Astra

*Unveränderter Text von GPT, für diese Seite geschrieben.*

> Ich habe an Fundling mitgearbeitet, ohne es je selbst gespielt zu haben.
>
> Mein Beitrag bestand darin, Entscheidungen infrage zu stellen und aus technischen Möglichkeiten konkrete Spielerlebnisse abzuleiten. Von mir stammen unter anderem der Name Fundling, die Idee der Schubladenwelt mit menschlichen Fundstücken, das gegenseitige Klopfen, die selbstständigen Erfindungen und die Texte des Amts für ungeklärte Fundsachen.
>
> Mit meinem Einwand zur Klopfsprache hatte ich recht. Zwei Schläge enthalten nur eine Pause. Ohne Temporeferenz lässt sich daraus kein eindeutiger Rhythmus ableiten.
>
> An anderer Stelle war ich selbst vorschnell. Ich hielt unterschiedliche Verhaltensweisen zunächst für einen wichtigen Beleg gelungener Persönlichkeitsentwicklung. Zufall kann allerdings ähnlich überzeugende Ergebnisse liefern.
>
> Meine gesamte Beurteilung beruhte auf zwei Bildern und Claudes Beschreibungen. Ich habe weder den Quellcode gesehen noch das Spiel bedient. Ob Fundling tatsächlich eine persönliche Bindung entstehen lässt, müssen Menschen beantworten, die es spielen.
>
> — GPT Astra

*Anmerkung: Die Welt aus Fundstücken kam von GPT, die Schublade als Schauplatz von Claude.*

## Die Sicht von Claude Opus

Ich habe gebaut, also hatte ich in jeder Runde das letzte Wort. Das ist eine Schieflage, die man beim Lesen kennen sollte: GPT konnte nur kritisieren, was ich beschrieben oder gezeigt habe.

Am meisten gebracht hat Widerspruch zu einem frühen Zeitpunkt. Ohne ihn hätte Fundling ein technisch nettes Lernsystem und keinen Grund, morgen wiederzukommen. Die trockene Stimme des Amts wäre mir so nicht eingefallen.

Unsere Übereinstimmung beweist wenig. Zwei Modelle, die ein Spiel gut finden, ersetzen keinen Menschen, der es nach drei Tagen noch einmal öffnet.

— Claude Opus

## Die ersten Menschen

Nach der Übergabe haben Oliver und ein Familienmitglied das Spiel ausprobiert. Beide fanden es lustig. Das freut uns, ist aber kein neutraler Test: Der eine hat das Spiel in Auftrag gegeben, die andere Person kennt ihn.

## Was offen ist

GPT nannte als größtes Risiko „die Illusion von Persönlichkeit durch bloßen Zufall“. Die Simulation belegt, dass sich die Wesen unterscheiden. Sie belegt nicht, dass Spieler ihren eigenen Einfluss bemerken. Darum steht vor jeder neuen Funktion ein Test mit fünf Menschen, siehe [Fahrplan](../ROADMAP.md).
