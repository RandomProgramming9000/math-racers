# Math racers

A math racing game for grades 1 to 5. Solve problems with a finger or stylus to win races, earn puzzle pieces and unlock racers.

It is plain HTML, CSS and JavaScript with no build step. Progress is saved in the player's browser and is never sent anywhere by this version.

## Run it on this computer

    python -m http.server 8123 --bind 127.0.0.1

Then open http://localhost:8123.

## Host it on GitHub Pages

In the repository, open Settings, then Pages. Under "Build and deployment", choose "Deploy from a branch", then `main` and `/ (root)`.

## Files

| File | What it holds |
|---|---|
| `problems.js` | Add, subtract and sequences, plus shared problem code |
| `multiply.js`, `divide.js`, `fractions.js` | The other exercises (`fractions.js` includes decimals) |
| `art.js` | Racers, tracks and puzzle pictures |
| `game.js` | Races, answers, the scratch pad and saved progress |
| `puzzles.js`, `adults.js` | The puzzle gallery and the page for grown-ups |
| `app.js`, `sw.js`, `manifest.webmanifest` | Install and offline support |

When you add a file, also add it to `FILES` in `sw.js` so it works offline.
