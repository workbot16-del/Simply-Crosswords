# Simply Crosswords

A self-contained crossword puzzle game built with plain HTML, CSS, and JavaScript. No build step, package installation, server, or external game engine is required: open [`index.html`](index.html) in a modern browser.

## Play

- Pick **Beginner (2-5 letters)**, **Easy (3-6)**, **Medium (4-7)**, **Hard (5-10)**, or **Expert (rare words)** under Choose Your Game. Changing difficulty starts a fresh random puzzle.
- Every puzzle is generated fresh: the **puzzle format randomizer** lays words out in new across/down arrangements, and the **clue randomizer** picks one of each word's clue variants. Use **Shuffle clues** to re-roll every clue for the same grid.
- **Tiles:** tap a square to select it, then tap a letter tile or type A-Z. Typing stays inside the highlighted word; Backspace deletes within it and stops on its first square; arrows move, space toggles Across/Down. **Tab** jumps to the next word in the same direction (Across stays Across, Down stays Down) and wraps at the end. Click any clue to jump to it; the clue bar always shows the active clue.
- Under **Letters**, use **Check puzzle** to mark wrong letters, **Reveal word** to fill the active entry, and **Clear errors** to wipe mistakes. **New puzzle** deals an endless replacement.
- **Asterisk rule:** a puzzle that needed **Reveal word** still records its time, but the Hall of Fame entry carries an asterisk (`00:11*`) and a footnote, and the in-game strip adds `* REVEAL USED`. The asterisk counts every reveal in that puzzle and survives a reload, because the count is saved with the puzzle.
- A built-in timer starts with each deal via the shared DVS record book.
- Under **Customize**, pick one of 12 unique **Backgrounds**, one of 12 **Letterboxes** (Luna letter-tile designs used for the grid and tiles), and one of 12 **Fonts** (Archivo Black, Libre Baskerville, Courier Prime, Inter, Fira Sans, Lora, Anton, Patrick Hand, Alegreya, JetBrains Mono, EB Garamond, Source Sans) independently. The fonts are bundled with the game under the SIL Open Font License — see [`assets/fonts/README.md`](assets/fonts/README.md).
- Your settings and current puzzle persist in `localStorage` (`simply-crosswords-settings-v1`, `simply-crosswords-game-v1`); win stats persist in `simply-crosswords-stats-v1`.

## Simply Editor support

- Open `../Simply Editor/index.html`, choose **Simply Crosswords** in the game picker, and stamp letters A-Z onto the 9x9 grid, drag tiles to rearrange them, or nudge them 1px. Press Test Mode to play the grid, Save All to persist it.
- The standalone game also ships the shared editor drawer (`../DVS Hub/shared/editors/crosswords.js`), so Edit Mode / Game Mode work directly in `index.html` too. In the game, **Edit Mode** opens the editing drawer and **Game Mode** (or the drawer's close button) returns to play; the drawer stays hidden and inert while you are playing.

## Project layout

```text
index.html            Game interface and controls
css/fonts.css         Embedded OFL font faces (generated from assets/fonts)
styles.css            Crossword grid, tiles, clues, backgrounds, letterboxes, fonts
js/words-beginner.js  Beginner bank (2-5 letters, plain clues)
js/words-easy.js      Easy bank (3-6 letters, plain clues)
js/words-medium.js    Medium bank (4-7 letters, fair clues)
js/words-hard.js      Hard bank (5-10 letters, trickier clues)
js/words-expert.js    Expert bank (rare/articulate words, oblique clues)
js/engine.js          Crossword generator + check/solve helpers (CrosswordEngine)
js/store.js           Settings, saved-game, and stats persistence (CrosswordStore)
js/app.js             Rendering, tiles, input, Backgrounds/Letterboxes/Fonts (Simply pattern)
js/game-crosswords.js Standalone Simply Editor adapter (stamps A-Z tiles)
assets/backgrounds/   12 Luna backgrounds + legacy generated backgrounds
assets/letterboxes/   12 Luna letterbox tile designs
assets/fonts/         12 bundled OFL fonts, licences, and family notes
tests/                Dependency-free engine tests
tools/                Background generator + maintenance scripts
```

## Verify

With Node.js installed, run the focused checks from this folder:

```powershell
node --test tests\crosswords.test.js
node --check js\engine.js
node --check js\store.js
node --check js\app.js
node --check js\game-crosswords.js
```

The game itself has no runtime dependency on Node.js. The project is intentionally independent; it contains no copied Unity assets or project dependencies.
