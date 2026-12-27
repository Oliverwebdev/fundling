// Inhalte: Fundstücke, Deutungen, Gesten, Texte des Amtes. Neue Inhalte kommen hierher, nicht in die Logik.
export const MEANINGS = {
  hut:      { name: 'Hut',      sus: 'Offenbar kommt {X} als Kopfbedeckung infrage.', firm: 'Inzwischen gehört {X} zur täglichen Garderobe.' },
  bett:     { name: 'Bett',     sus: 'Möglicherweise eignet sich {X} für eine kurze Mittagsruhe.', firm: 'Fortan gilt {X} als ordnungsgemäße Schlafstätte.' },
  trommel:  { name: 'Trommel',  sus: 'Bei näherer Untersuchung erzeugt {X} erhebliche Geräusche.', firm: 'Mittlerweile unterliegt {X} den örtlichen Ruhezeiten.' },
  freund:   { name: 'Freund',   sus: 'Anscheinend wird {X} gelegentlich ins Gespräch einbezogen.', firm: 'Seit {TAG} zählt {X} zum engsten Bekanntenkreis.' },
  snack:    { name: 'Snack',    sus: 'Offenbar steht {X} unter dem Verdacht der Essbarkeit.', firm: 'Trotz wiederholter Prüfungen bleibt {X} auf dem Speiseplan.' },
  versteck: { name: 'Versteck', sus: 'Möglicherweise bietet {X} ausreichenden Schutz vor neugierigen Blicken.', firm: 'Bei unangekündigtem Besuch dient {X} als bevorzugter Rückzugsort.' },
  thron:    { name: 'Thron',    sus: 'Neuerdings verleiht {X} dem Sitzenden eine gewisse Würde.', firm: 'Kraft eigener Ernennung ist {X} nunmehr königliches Mobiliar.' },
  ball:     { name: 'Ball',     sus: 'Bei entsprechender Behandlung bewegt sich {X} recht unterhaltsam.', firm: 'Mittlerweile gehört {X} zum Bestand der örtlichen Sportgeräte.' },
  schatz:   { name: 'Schatz',   sus: 'Aus bislang ungeklärten Gründen wird {X} besonders sorgfältig bewacht.', firm: 'Eine Herausgabe ist ausgeschlossen. Dafür ist {X} inzwischen zu wertvoll.' },
  monster:  { name: 'Monster',  sus: 'Offenbar verhält sich {X} in unbeobachteten Momenten verdächtig.', firm: 'Bis auf Weiteres steht {X} unter ständiger Beobachtung.' },
};

// w/h/d in Zentimetern der Schublade; shape bestimmt den Physikkörper
export const ITEMS = {
  fingerhut:  { name: 'Fingerhut', art: 'der', m: ['hut','trommel','versteck','thron'], w: 3.2, h: 3.4, shape: 'box', snd: 'metal', col: 0xc9ccd0, note: 'Eine Verwendung im Schneiderhandwerk konnte bislang nicht beobachtet werden.' },
  loeffel:    { name: 'Teelöffel', art: 'der', m: ['freund','bett','trommel','schatz'], w: 11, h: 1.1, shape: 'box', snd: 'metal', col: 0xd4d6d8, note: 'Das Besteck führt offenbar ein eigenständiges Sozialleben.' },
  korken:     { name: 'Korken', art: 'der', m: ['ball','thron','snack','freund'], w: 2.8, h: 3.8, shape: 'box', snd: 'soft', col: 0xc49a6c, note: 'Die ursprüngliche Flasche bleibt verschwunden.' },
  schachtel:  { name: 'Streichholzschachtel', art: 'die', m: ['bett','versteck','trommel','schatz'], w: 8.6, h: 2.6, shape: 'box', snd: 'paper', col: 0xd9a520, note: 'Die Wohnfläche wird als ausreichend betrachtet.' },
  walnuss:    { name: 'Walnussschale', art: 'die', m: ['hut','bett','versteck','thron'], w: 4.8, h: 2.3, shape: 'box', snd: 'wood', col: 0xa87440, note: 'Die zweite Hälfte ist Gegenstand laufender Ermittlungen.' },
  murmel:     { name: 'Glasmurmel', art: 'die', m: ['ball','schatz','monster','freund'], w: 3.2, h: 3.2, shape: 'circle', snd: 'glass', col: 0x3f9d8f, note: 'Blickkontakt mit dem eigenen Spiegelbild führte zu Unstimmigkeiten.' },
  kronkorken: { name: 'Kronkorken', art: 'der', m: ['hut','thron','trommel','schatz'], w: 3.6, h: 0.9, shape: 'box', snd: 'metal', col: 0xb8322a, note: 'Ein Anspruch auf die Krone wurde angemeldet.' },
  knopf:      { name: 'Holzknopf', art: 'der', m: ['ball','freund','schatz','snack'], w: 3.8, h: 3.8, shape: 'circle', snd: 'wood', col: 0x8a5a33, note: 'Vier Löcher. Der Zweck bleibt umstritten.' },
  teebeutel:  { name: 'Teebeutel', art: 'der', m: ['bett','freund','monster','schatz'], w: 4.4, h: 4.6, shape: 'box', snd: 'soft', col: 0xe4d9bf, note: 'Die Aufforderung zum Aufguss wurde mehrfach ignoriert.' },
  klammer:    { name: 'Wäscheklammer', art: 'die', m: ['monster','freund','thron','schatz'], w: 7.4, h: 1.9, shape: 'box', snd: 'wood', col: 0xcfa36b, note: 'Der Gegenstand verfügt über ein ausgesprochen kräftiges Gebiss.' },
  spule:      { name: 'Zwirnspule', art: 'die', m: ['trommel','thron','ball','monster'], w: 3.4, h: 3.9, shape: 'box', snd: 'wood', col: 0x2d6fa3, note: 'Der abgewickelte Faden wurde nicht ordnungsgemäß zurückgeführt.' },
  foermchen:  { name: 'Papierförmchen', art: 'das', m: ['hut','bett','versteck','monster'], w: 5, h: 2, shape: 'box', snd: 'paper', col: 0xe8e2d6, note: 'Vom ursprünglichen Gebäck fehlt jede Spur.' },
  radiergummi:{ name: 'Radiergummi', art: 'der', m: ['snack','bett','thron','schatz'], w: 5.2, h: 1.8, shape: 'box', snd: 'soft', col: 0xd4574e, note: 'Mehrere Bissspuren erschweren die Rückgabe.' },
  glocke:     { name: 'kleine Glocke', art: 'die', m: ['hut','trommel','monster','freund'], w: 3.2, h: 3, shape: 'box', snd: 'bell', col: 0xd2a13a, note: 'Beschwerden wegen Ruhestörung liegen bereits vor.' },
  eichel:     { name: 'Eichel', art: 'die', m: ['freund','ball','snack','schatz'], w: 2.5, h: 3.3, shape: 'box', snd: 'wood', col: 0x9a7a3c, note: 'Die zuständige Eiche wurde bislang nicht ermittelt.' },
  eierbecher: { name: 'Eierbecher', art: 'der', m: ['thron','versteck','trommel','hut'], w: 4.4, h: 4.6, shape: 'box', snd: 'glass', col: 0xf0ece2, note: 'Eine zweckmäßige Nutzung scheitert am fehlenden Ei.' },
};

export const GESTURES = {
  drehung:    { name: 'Doppeldrehung', txt: 'Vor jeder Mahlzeit sind zwei vollständige Umdrehungen erforderlich. Eine genügt offenbar nicht.' },
  nase:       { name: 'Nasentippen', txt: 'Die Nase wird vor dem Essen auf Vollständigkeit geprüft.' },
  boden:      { name: 'Bodenprüfung', txt: 'Die Tragfähigkeit des Fußbodens wird vor jeder Mahlzeit dreifach kontrolliert.' },
  rueckwaerts:{ name: 'Rückwärtsgang', txt: 'Der Zugang zur Mahlzeit erfolgt grundsätzlich über einen kleinen Umweg.' },
  verbeugung: { name: 'Verbeugung', txt: 'Der Mahlzeit wird vor Beginn der gebührende Respekt erwiesen.' },
  einbein:    { name: 'Einbeinstand', txt: 'Gegessen wird erst nach erfolgreicher Feststellung des Gleichgewichts.' },
  schuetteln: { name: 'Filzschütteln', txt: 'Vor dem Essen werden sämtliche Körperfasern neu ausgerichtet.' },
  kontrolle:  { name: 'Kontrollblick', txt: 'Links, rechts, oben. Erst dann erscheint die Nahrungsaufnahme vertretbar.' },
};

export const REPLIES = {
  kommt:    { name: 'Kommt her', txt: 'Auf dieses Zeichen hin wird die persönliche Anwesenheit unverzüglich hergestellt.' },
  dreht:    { name: 'Dreht sich', txt: 'Das Zeichen veranlasst eine vollständige Drehung. Der Zweck ist beiden bekannt.' },
  huepft:   { name: 'Hüpft', txt: 'Die vereinbarte Antwort erfolgt unter kurzzeitiger Aufgabe des Bodenkontakts.' },
  versteckt:{ name: 'Versteckt sich', txt: 'Nach Eingang des Signals ist der Empfänger vorübergehend nicht auffindbar.' },
  klopft:   { name: 'Klopft zurück', txt: 'Der Eingang der Nachricht wird auf demselben Dienstweg bestätigt.' },
  liegt:    { name: 'Legt sich hin', txt: 'Dieses Zeichen beendet sämtliche laufenden Tätigkeiten zugunsten der Waagerechten.' },
};

export const INVENTIONS = {
  konzert:     { name: 'Konzert', title: 'Die erste öffentliche Aufführung', txt: ['Mehrere Haushaltsgegenstände wurden eigenständig zu einem Orchester zusammengestellt.', 'Für die Vorstellung wurde eigens ein Platz freigehalten. Offenbar für Sie.'], need: ['trommel', ['freund', 'schatz', 'ball']] },
  koenigreich: { name: 'Königreich', title: 'Die vorläufige Staatsgründung', txt: ['Die Schublade wurde heute Morgen eigenmächtig zum souveränen Hoheitsgebiet erklärt.', 'Ihre Einreise ist offenbar jederzeit und ohne weitere Formalitäten gestattet.'], need: ['thron', ['hut', 'schatz']] },
  falle:       { name: 'Monsterfalle', title: 'Die Angelegenheit mit dem Ungeheuer', txt: ['Eine selbst entwickelte Fangvorrichtung wurde an strategisch günstiger Stelle errichtet.', 'Für den Fall einer Gefangennahme liegt eine kleine Decke bereit.'], need: ['monster', ['versteck', 'snack']] },
  gast:        { name: 'Gästezimmer', title: 'Die Erweiterung des Wohnraums', txt: ['Ein zweiter Schlafplatz wurde ohne vorherigen Antrag vollständig eingerichtet.', 'Bei der Abnahme stellte sich heraus, dass es der bequemere ist.'], need: ['bett', ['freund']] },
};

export const RETURNS = [
  'Der regelmäßige Betrieb wurde während Ihrer Abwesenheit in Eigenregie fortgeführt.',
  'Einiges steht inzwischen woanders. Dafür gibt es sicherlich gute Gründe.',
  'Die Zwischenzeit wurde für mehrere kleinere, bislang ungeklärte Vorhaben genutzt.',
  'Bei Ihrer Rückkehr wurde eine deutliche Beschleunigung der Schritte festgestellt.',
  'Mindestens eine Entdeckung wurde zur gemeinsamen Begutachtung aufgehoben.',
  'Ihr Platz ist übrigens noch frei.',
];
export const INTAKE = [
  'Vorgefunden in einer Schublade, unter einem Stofftaschentuch. Herkunft ungeklärt.',
  'Auf die Frage nach seinem Namen erfolgte ein vorsichtiges Klopfen.',
  'Die Zuständigkeit geht bis auf Weiteres an Sie über.',
];
export const cap = s => s[0].toUpperCase() + s.slice(1);
export const withArt = id => `${ITEMS[id].art} ${ITEMS[id].name}`;
export const WEEKDAYS = ['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
export const fill = (t, id, ts = Date.now()) => t.replace('{X}', withArt(id)).replace('{TAG}', WEEKDAYS[new Date(ts).getDay()]);
