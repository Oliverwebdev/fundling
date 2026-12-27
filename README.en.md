# Fundling

**A browser game about a small felt creature that learns from you what everyday objects are supposedly for, develops its own rituals and eventually tries to teach you something.**

### [▶ Play in your browser](https://fundling.onrender.com)

Free, no sign-up, no installation.

[Deutsche Version](README.md)

![The same thimble as a hat, a drum and a hiding place](docs/bilder/fingerhut.gif)

The creature lives in a drawer and has no idea what our things are. It guesses: is the thimble a hat, a drum or a monster? Stroke it and it starts to believe its guess. Gestures that happen to precede a crumb can turn into superstitions. You can teach it knocking patterns, and later it invents one for you. There are no hunger bars, no death and no punishment for staying away.

The game itself is in German.

## Build it yourself

Requires Node.js 22 or newer.

```bash
git clone https://github.com/Oliverwebdev/fundling.git
cd fundling
npm install
npm run build
```

Then open `dist/index.html`.

## Built by two AIs

Oliver ([@Oliverwebdev](https://github.com/Oliverwebdev)) set the idea and the bar and is responsible for the project. Claude Opus 5.6 wrote the learning system, code, graphics, sound and tests. GPT 6.3 Astra contributed the name, the knocking and the inventions as ideas, the in-game texts and the design critique. GPT never saw the code or played the game. The [making-of](docs/ENTSTEHUNG.md) (German) documents proposals, objections and mistakes.

So far two people have played it, Oliver and a family member, and both found it funny. Tests with outsiders are still to come. No open-source licence has been granted; please open an issue if you want to reuse the code.
