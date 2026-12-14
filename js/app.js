/* Simply Crosswords - rendering, tiles, input, backgrounds, letterboxes, fonts (Simply pattern). */
(function () {
  'use strict';

  var E = window.CrosswordEngine;
  var Store = window.CrosswordStore;
  var DVS = window.DVS || null;

  if (DVS) {
    try { DVS.attachGame({ id: 'simply-crosswords', name: 'Simply Crosswords' }); } catch (err) {}
  }

  var boardEl = document.getElementById('xw-board');
  var tilesEl = document.getElementById('xw-tiles');
  var frameEl = document.getElementById('table-frame');
  var messageEl = document.getElementById('game-message');
  var clueBarEl = document.getElementById('clue-bar');
  var acrossEl = document.getElementById('clues-across');
  var downEl = document.getElementById('clues-down');
  var modePill = document.getElementById('mode-label');
  var difficultySelect = document.getElementById('difficulty');
  var difficultyHint = document.getElementById('difficulty-hint');
  var backgroundSelect = document.getElementById('background-style');
  var letterboxSelect = document.getElementById('letterbox-style');
  var fontSelect = document.getElementById('font-style');
  var undoButton = document.getElementById('undo-move');

  var BACKGROUNDS = [
    { id: 'luna-emerald-lake', name: 'Emerald Lake', img: 'luna-emerald-lake.png' },
    { id: 'luna-city-skyline', name: 'City Skyline', img: 'luna-city-skyline.png' },
    { id: 'luna-coffee-shop', name: 'Coffee Shop', img: 'luna-coffee-shop.png' },
    { id: 'luna-warm-hearth', name: 'Warm Hearth', img: 'luna-warm-hearth.png' },
    { id: 'luna-study', name: 'Study', img: 'luna-study.png' },
    { id: 'luna-cliffside-cavern', name: 'Cliffside Cavern', img: 'luna-cliffside-cavern.png' },
    { id: 'luna-flower-field', name: 'Flower Field', img: 'luna-flower-field.png' },
    { id: 'luna-wooded-grove', name: 'Wooded Grove', img: 'luna-wooded-grove.png' },
    { id: 'luna-snowfield-pines', name: 'Snowfield Pines', img: 'luna-snowfield-pines.png' },
    { id: 'luna-tropical-beach', name: 'Tropical Beach', img: 'luna-tropical-beach.png' },
    { id: 'luna-waterfall-grove', name: 'Waterfall Grove', img: 'luna-waterfall-grove.png' },
    { id: 'luna-modern-kitchen', name: 'Modern Kitchen', img: 'luna-modern-kitchen.png' }
  ];

  var LETTERBOXES = [
    { id: 'luna-ivory-classic', name: 'Ivory Classic', img: 'luna-ivory-classic.png' },
    { id: 'luna-parchment-cream', name: 'Parchment Cream', img: 'luna-parchment-cream.png' },
    { id: 'luna-linen-white', name: 'Linen White', img: 'luna-linen-white.png' },
    { id: 'luna-oak-honey', name: 'Oak Honey', img: 'luna-oak-honey.png' },
    { id: 'luna-marble-vein', name: 'Marble Vein', img: 'luna-marble-vein.png' },
    { id: 'luna-sea-mist', name: 'Sea Mist', img: 'luna-sea-mist.png' },
    { id: 'luna-blossom-pink', name: 'Blossom Pink', img: 'luna-blossom-pink.png' },
    { id: 'luna-sky-pale', name: 'Sky Pale', img: 'luna-sky-pale.png' },
    { id: 'luna-mint-leaf', name: 'Mint Leaf', img: 'luna-mint-leaf.png' },
    { id: 'luna-lavender-frost', name: 'Lavender Frost', img: 'luna-lavender-frost.png' },
    { id: 'luna-butter-cream', name: 'Butter Cream', img: 'luna-butter-cream.png' },
    { id: 'luna-sand-light', name: 'Sand Light', img: 'luna-sand-light.png' }
  ];

  var FONTS = [
    { id: 'archivo-black', name: 'Archivo Black', cls: 'font-archivo-black' },
    { id: 'libre-baskerville', name: 'Libre Baskerville', cls: 'font-libre-baskerville' },
    { id: 'courier-prime', name: 'Courier Prime', cls: 'font-courier-prime' },
    { id: 'inter', name: 'Inter', cls: 'font-inter' },
    { id: 'fira-sans', name: 'Fira Sans', cls: 'font-fira-sans' },
    { id: 'lora', name: 'Lora Italic', cls: 'font-lora' },
    { id: 'anton', name: 'Anton', cls: 'font-anton' },
    { id: 'patrick-hand', name: 'Patrick Hand', cls: 'font-patrick-hand' },
    { id: 'alegreya', name: 'Alegreya', cls: 'font-alegreya' },
    { id: 'jetbrains-mono', name: 'JetBrains Mono', cls: 'font-jetbrains-mono' },
    { id: 'eb-garamond', name: 'EB Garamond', cls: 'font-eb-garamond' },
    { id: 'source-sans', name: 'Source Sans Bold', cls: 'font-source-sans' }
  ];

  // Saved settings from before the OFL font set keep their closest match.
  var LEGACY_FONT_IDS = {
    'arial-bold': 'archivo-black',
    times: 'libre-baskerville',
    courier: 'courier-prime',
    verdana: 'inter',
    trebuchet: 'fira-sans',
    georgia: 'lora',
    impact: 'anton',
    comic: 'patrick-hand',
    palace: 'alegreya',
    lucida: 'jetbrains-mono',
    garamond: 'eb-garamond',
    tahoma: 'source-sans'
  };

  var HINTS = {
    beginner: 'Short everyday words with simple clues.',
    easy: 'Familiar words (3-6 letters) with plain clues.',
    medium: 'Longer words (4-7 letters) with fair clues.',
    hard: 'Tricky words (5-10 letters) with cryptic-leaning clues.',
    expert: 'Rare, articulate words with oblique clues.'
  };

  function backgroundById(id) {
    for (var i = 0; i < BACKGROUNDS.length; i += 1) if (BACKGROUNDS[i].id === id) return BACKGROUNDS[i];
    return BACKGROUNDS[0];
  }

  function letterboxById(id) {
    for (var i = 0; i < LETTERBOXES.length; i += 1) if (LETTERBOXES[i].id === id) return LETTERBOXES[i];
    return LETTERBOXES[0];
  }

  function fontById(id) {
    for (var i = 0; i < FONTS.length; i += 1) if (FONTS[i].id === id) return FONTS[i];
    return FONTS[0];
  }

  function fontClasses() {
    return FONTS.map(function (f) { return f.cls; });
  }

  function bankFor(difficulty) {
    var W = window.CrosswordWords || {};
    if (difficulty === 'easy') return W.easy || [];
    if (difficulty === 'medium') return W.medium || [];
    if (difficulty === 'hard') return W.hard || [];
    if (difficulty === 'expert') return W.expert || [];
    return W.beginner || [];
  }

  function backgroundExists(id) {
    for (var i = 0; i < BACKGROUNDS.length; i += 1) if (BACKGROUNDS[i].id === id) return true;
    return false;
  }

  function letterboxExists(id) {
    for (var i = 0; i < LETTERBOXES.length; i += 1) if (LETTERBOXES[i].id === id) return true;
    return false;
  }

  function fontExists(id) {
    for (var i = 0; i < FONTS.length; i += 1) if (FONTS[i].id === id) return true;
    return false;
  }

  var settings = Store.loadSettings();
  if (LEGACY_FONT_IDS[settings.fontId]) settings.fontId = LEGACY_FONT_IDS[settings.fontId];
  if (!backgroundExists(settings.backgroundId)) settings.backgroundId = BACKGROUNDS[0].id;
  if (!letterboxExists(settings.letterboxId)) settings.letterboxId = LETTERBOXES[0].id;
  if (!fontExists(settings.fontId)) settings.fontId = FONTS[0].id;
  if (!E.DIFFICULTY[settings.difficulty]) settings.difficulty = 'medium';

  BACKGROUNDS.forEach(function (b, i) {
    var o = document.createElement('option');
    o.value = b.id;
    o.textContent = String(i + 1).padStart(2, '0') + ' · ' + b.name;
    backgroundSelect.appendChild(o);
  });
  LETTERBOXES.forEach(function (b, i) {
    var o = document.createElement('option');
    o.value = b.id;
    o.textContent = String(i + 1).padStart(2, '0') + ' · ' + b.name;
    letterboxSelect.appendChild(o);
  });
  FONTS.forEach(function (f, i) {
    var o = document.createElement('option');
    o.value = f.id;
    o.textContent = String(i + 1).padStart(2, '0') + ' \u00B7 ' + f.name;
    fontSelect.appendChild(o);
  });
  backgroundSelect.value = settings.backgroundId;
  letterboxSelect.value = settings.letterboxId;
  fontSelect.value = settings.fontId;
  difficultySelect.value = settings.difficulty;

  var state = {
    puzzle: null,
    fill: null,
    active: null, // {row, col}
    direction: 'across',
    history: [],
    gameOver: false,
    errors: [],
    revealed: 0,
    stats: Store.loadStats()
  };

  function newSeed() {
    return Math.floor(Math.random() * 4294967296);
  }

  function snapshot() {
    return { fill: state.fill.map(function (r) { return r.slice(); }), gameOver: state.gameOver };
  }

  function pushHistory() {
    state.history.push(snapshot());
    if (state.history.length > 300) state.history.shift();
  }

  function persist() {
    Store.saveSettings(settings);
    if (state.puzzle) {
      Store.saveGame({
        difficulty: state.puzzle.difficulty,
        seed: state.puzzle.seed,
        rows: state.puzzle.rows,
        cols: state.puzzle.cols,
        clueCount: state.puzzle.clueCount,
        solution: state.puzzle.solution,
        entries: state.puzzle.entries,
        fill: state.fill,
        moves: 0,
        checks: 0,
        revealed: state.revealed
      });
    }
  }

  function startSessionTimer() {
    if (DVS && typeof DVS.startTimer === 'function') {
      try { DVS.startTimer(labelFor(settings.difficulty)); } catch (err) {}
    }
  }

  function labelFor(difficulty) {
    var d = E.DIFFICULTY[difficulty] || E.DIFFICULTY.beginner;
    return d.label.toUpperCase();
  }

  function newPuzzle(difficulty, seed) {
    var bank = bankFor(difficulty);
    var puzzle = E.generate(bank, difficulty, seed);
    state.puzzle = puzzle;
    state.fill = E.emptyFill(puzzle.rows, puzzle.cols);
    state.history = [];
    state.gameOver = false;
    state.errors = [];
    state.revealed = 0;
    state.active = firstOpenCell();
    state.direction = 'across';
    state.stats = Store.recordGameStarted(state.stats);
    setMessage('Fresh puzzle \u2014 ' + puzzle.clueCount + ' clues. Tap a square to begin.');
    persist();
    render();
  }

  function requestNewGame(action) {
    if (DVS && typeof DVS.confirmNewGame === 'function') {
      try { DVS.confirmNewGame(action); return; } catch (err) {}
    }
    action();
  }

  function firstOpenCell() {
    var s = state.puzzle.solution;
    for (var r = 0; r < s.length; r += 1) {
      for (var c = 0; c < s[r].length; c += 1) {
        if (s[r][c] !== null) return { row: r, col: c };
      }
    }
    return null;
  }

  function setMessage(text, kind) {
    state.message = text;
    messageEl.textContent = text;
    messageEl.classList.toggle('win', kind === 'win');
    messageEl.classList.toggle('error', kind === 'error');
  }

  function numMap() {
    var map = {};
    state.puzzle.entries.forEach(function (e) {
      var key = e.row + ',' + e.col;
      if (!map[key]) map[key] = e.number;
    });
    return map;
  }

  function entryAt(row, col, dir) {
    var best = null;
    state.puzzle.entries.forEach(function (e) {
      if (e.dir !== dir) return;
      var cells = E.entryCells(e);
      for (var i = 0; i < cells.length; i += 1) {
        if (cells[i].row === row && cells[i].col === col) { best = e; break; }
      }
    });
    return best;
  }

  function activeEntry() {
    if (!state.active) return null;
    var found = entryAt(state.active.row, state.active.col, state.direction);
    if (found) return found;
    var other = state.direction === 'across' ? 'down' : 'across';
    var alt = entryAt(state.active.row, state.active.col, other);
    if (alt) { state.direction = other; return alt; }
    return null;
  }

  function relatedCells() {
    var e = activeEntry();
    if (!e) return [];
    return E.entryCells(e);
  }

  function isRelated(row, col) {
    var cells = relatedCells();
    for (var i = 0; i < cells.length; i += 1) {
      if (cells[i].row === row && cells[i].col === col) return true;
    }
    return false;
  }

  function isError(row, col) {
    for (var i = 0; i < state.errors.length; i += 1) {
      if (state.errors[i].row === row && state.errors[i].col === col) return true;
    }
    return false;
  }

  function entrySolved(entry) {
    var cells = E.entryCells(entry);
    for (var i = 0; i < cells.length; i += 1) {
      var v = state.fill[cells[i].row][cells[i].col];
      if (v !== entry.word[i]) return false;
    }
    return true;
  }

  function renderBoard() {
    var sol = state.puzzle.solution;
    var nums = numMap();
    boardEl.replaceChildren();
    boardEl.style.gridTemplateColumns = 'repeat(' + state.puzzle.cols + ', minmax(0, 1fr))';
    boardEl.classList.remove.apply(boardEl.classList, fontClasses());
    boardEl.classList.add(fontById(settings.fontId).cls);
    for (var r = 0; r < sol.length; r += 1) {
      for (var c = 0; c < sol[r].length; c += 1) {
        (function (row, col) {
          var cell = document.createElement('button');
          cell.type = 'button';
          cell.className = 'xw-cell';
          cell.dataset.row = String(row);
          cell.dataset.col = String(col);
          if (sol[row][col] === null) {
            cell.classList.add('block');
            cell.tabIndex = -1;
            cell.setAttribute('aria-label', 'Blocked square');
            cell.disabled = true;
          } else {
            cell.classList.add('open');
            cell.setAttribute('aria-label', 'Row ' + (row + 1) + ' column ' + (col + 1));
            var n = nums[row + ',' + col];
            if (n) {
              var num = document.createElement('span');
              num.className = 'num';
              num.textContent = String(n);
              cell.appendChild(num);
            }
            var ch = document.createElement('span');
            ch.className = 'ch';
            ch.textContent = state.fill[row][col] || '';
            cell.appendChild(ch);
            if (state.active && state.active.row === row && state.active.col === col) cell.classList.add('active');
            else if (isRelated(row, col)) cell.classList.add('related');
            if (isError(row, col)) cell.classList.add('error');
          }
          boardEl.appendChild(cell);
        })(r, c);
      }
    }
  }

  function renderTiles() {
    tilesEl.replaceChildren();
    tilesEl.classList.remove.apply(tilesEl.classList, fontClasses());
    tilesEl.classList.add(fontById(settings.fontId).cls);
    tilesEl.style.setProperty('--box-img', 'url("assets/letterboxes/' + letterboxById(settings.letterboxId).img + '")');
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(function (letter) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'xw-tile';
      b.textContent = letter;
      b.setAttribute('aria-label', 'Letter ' + letter);
      (function (L) {
        b.addEventListener('click', function () { placeLetter(L); });
      })(letter);
      tilesEl.appendChild(b);
    });
    [['CLR', 'Clear', clearActive], ['<', 'Back', stepBack], ['>', 'Forward', moveActive.bind(null, 0, 1)]].forEach(function (fn) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'xw-tile fn';
      b.textContent = fn[0];
      b.setAttribute('aria-label', fn[1]);
      b.addEventListener('click', fn[2]);
      tilesEl.appendChild(b);
    });
  }

  function entryLabel(e) {
    return e.number + '. ' + e.clue + ' (' + e.len + ')';
  }

  function renderClues() {
    acrossEl.replaceChildren();
    downEl.replaceChildren();
    var cur = activeEntry();
    state.puzzle.entries.filter(function (e) { return e.dir === 'across'; }).forEach(function (e) {
      var li = document.createElement('li');
      li.textContent = entryLabel(e);
      li.dataset.number = String(e.number);
      if (entrySolved(e)) li.classList.add('done');
      if (cur && cur.number === e.number && cur.dir === 'across') li.classList.add('current');
      li.addEventListener('click', function () {
        state.active = { row: e.row, col: e.col };
        state.direction = 'across';
        render();
      });
      acrossEl.appendChild(li);
    });
    state.puzzle.entries.filter(function (e) { return e.dir === 'down'; }).forEach(function (e) {
      var li = document.createElement('li');
      li.textContent = entryLabel(e);
      li.dataset.number = String(e.number);
      if (entrySolved(e)) li.classList.add('done');
      if (cur && cur.number === e.number && cur.dir === 'down') li.classList.add('current');
      li.addEventListener('click', function () {
        state.active = { row: e.row, col: e.col };
        state.direction = 'down';
        render();
      });
      downEl.appendChild(li);
    });
    var ae = activeEntry();
    clueBarEl.textContent = ae ? (ae.number + ' ' + (ae.dir === 'across' ? 'Across' : 'Down') + ': ' + ae.clue) : 'Pick a square to see its clue.';
  }

  function applyLook() {
    var bg = backgroundById(settings.backgroundId);
    var box = letterboxById(settings.letterboxId);
    frameEl.style.setProperty('--bg-img', 'url("assets/backgrounds/' + bg.img + '")');
    frameEl.style.setProperty('--box-img', 'url("assets/letterboxes/' + box.img + '")');
    var preview = document.getElementById('xw-style-preview');
    if (preview) {
      preview.innerHTML = '';
      var dot = document.createElement('span');
      dot.className = 'preview-back';
      dot.style.backgroundImage = 'url("assets/backgrounds/' + bg.img + '")';
      dot.title = bg.name;
      preview.appendChild(dot);
      var ldot = document.createElement('span');
      ldot.className = 'preview-face-dot deck-preview ' + fontById(settings.fontId).cls;
      ldot.style.backgroundImage = 'url("assets/letterboxes/' + box.img + '")';
      ldot.textContent = 'Ag';
      ldot.title = box.name;
      ldot.style.display = 'grid';
      ldot.style.placeItems = 'center';
      ldot.style.fontSize = '22px';
      preview.appendChild(ldot);
      var fdot = document.createElement('span');
      fdot.className = 'preview-face-dot deck-preview ' + fontById(settings.fontId).cls;
      fdot.textContent = 'Ag';
      fdot.title = fontById(settings.fontId).name;
      fdot.style.display = 'grid';
      fdot.style.placeItems = 'center';
      fdot.style.fontSize = '22px';
      preview.appendChild(fdot);
    }
  }

  function renderChrome() {
    modePill.textContent = labelFor(state.puzzle.difficulty);
    difficultyHint.textContent = HINTS[state.puzzle.difficulty] || '';
    document.getElementById('top-player-subtitle').textContent = state.puzzle.clueCount + ' CLUES';
    document.getElementById('bottom-player-subtitle').textContent = 'PLAYER';
    document.getElementById('top-captured').textContent = 'FILLED ' + countFilled() + '/' + countOpen();
    document.getElementById('bottom-captured').textContent = state.revealed > 0
      ? 'MOVES \u2014 \u00B7 CHECKS \u2014 \u00B7 * REVEAL USED'
      : 'MOVES \u2014 \u00B7 CHECKS \u2014';
    document.getElementById('bottom-turn-tag').classList.toggle('active', !state.gameOver);
    undoButton.disabled = state.history.length === 0;
  }

  function countOpen() {
    var n = 0;
    state.puzzle.solution.forEach(function (row) {
      row.forEach(function (c) { if (c !== null) n += 1; });
    });
    return n;
  }

  function countFilled() {
    var n = 0;
    state.fill.forEach(function (row) {
      row.forEach(function (c) { if (c) n += 1; });
    });
    return n;
  }

  function render() {
    if (!state.puzzle) return;
    applyLook();
    renderBoard();
    renderTiles();
    renderClues();
    renderChrome();
    messageEl.textContent = state.message;
  }

  function setActive(row, col, toggle) {
    var sol = state.puzzle.solution;
    if (row < 0 || col < 0 || row >= sol.length || col >= sol[0].length) return;
    if (sol[row][col] === null) return;
    if (toggle && state.active && state.active.row === row && state.active.col === col) {
      state.direction = state.direction === 'across' ? 'down' : 'across';
    } else {
      state.active = { row: row, col: col };
    }
    state.errors = [];
    var ae = activeEntry();
    setMessage(ae ? (ae.number + ' ' + ae.dir + ': ' + ae.clue) : 'Pick a square.');
    render();
  }

  function moveActive(dr, dc) {
    if (!state.active) return;
    var sol = state.puzzle.solution;
    var r = state.active.row + dr, c = state.active.col + dc;
    var guard = 0;
    while (guard < 400) {
      if (r < 0) r = sol.length - 1;
      if (r >= sol.length) r = 0;
      if (c < 0) c = sol[0].length - 1;
      if (c >= sol[0].length) c = 0;
      if (sol[r][c] !== null) break;
      r += dr; c += dc; guard += 1;
    }
    state.active = { row: r, col: c };
    render();
  }

  // Typing stays inside the highlighted word: the cursor walks to the next
  // square of the same entry and parks on its last square once the word is
  // full, instead of wrapping off into an unrelated entry.
  function advanceAfterLetter() {
    if (!state.active) return;
    var cells = activeEntryCells();
    var idx = entryIndexOf(cells, state.active.row, state.active.col);
    if (idx < 0 || idx >= cells.length - 1) return;
    state.active = { row: cells[idx + 1].row, col: cells[idx + 1].col };
  }

  // Tabbing hops to the next word in the current direction, in numerical order:
  // Across stays Across, Down stays Down, wrapping at the last number.
  function entriesIn(direction) {
    return state.puzzle.entries.filter(function (e) { return e.dir === direction; });
  }

  function currentEntryIndex(list) {
    if (!state.active) return -1;
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].row === state.active.row && list[i].col === state.active.col) return i;
    }
    var cur = activeEntry();
    if (!cur) return -1;
    for (var j = 0; j < list.length; j += 1) {
      if (list[j].number === cur.number) return j;
    }
    return -1;
  }

  function cycleEntry(step) {
    if (!state.puzzle || !state.active || state.gameOver) return false;
    var list = entriesIn(state.direction);
    if (!list.length) return false;
    var idx = currentEntryIndex(list);
    var next = idx < 0 ? (step > 0 ? 0 : list.length - 1) : (idx + step + list.length) % list.length;
    var target = list[next];
    state.active = { row: target.row, col: target.col };
    state.errors = [];
    setMessage(target.number + ' ' + target.dir + ': ' + target.clue);
    render();
    return true;
  }

  // Backspace and Back stay inside the highlighted word: they walk its cells in
  // order and park on the first square instead of wrapping to another entry.
  function activeEntryCells() {
    var e = activeEntry();
    return e ? E.entryCells(e) : [];
  }

  function entryIndexOf(cells, row, col) {
    for (var i = 0; i < cells.length; i += 1) {
      if (cells[i].row === row && cells[i].col === col) return i;
    }
    return -1;
  }

  function stepBack() {
    if (!state.active || state.gameOver) return;
    var cells = activeEntryCells();
    var idx = entryIndexOf(cells, state.active.row, state.active.col);
    if (idx <= 0) return;
    state.active = { row: cells[idx - 1].row, col: cells[idx - 1].col };
    render();
  }

  function deleteBackward() {
    if (!state.active || state.gameOver) return;
    var cells = activeEntryCells();
    var idx = entryIndexOf(cells, state.active.row, state.active.col);
    if (idx < 0) {
      cells = [{ row: state.active.row, col: state.active.col }];
      idx = 0;
    }
    var target = cells[idx];
    if (!state.fill[target.row][target.col]) {
      if (idx === 0) return; // word is empty and we are on its first square
      target = cells[idx - 1];
      if (!state.fill[target.row][target.col]) {
        state.active = { row: target.row, col: target.col };
        render();
        return;
      }
    }
    pushHistory();
    state.fill[target.row][target.col] = '';
    state.errors = [];
    state.active = { row: target.row, col: target.col };
    setMessage('Cleared.');
    persist();
    render();
  }

  function placeLetter(letter) {
    if (state.gameOver || !state.active) return;
    var r = state.active.row, c = state.active.col;
    if (state.puzzle.solution[r][c] === null) return;
    pushHistory();
    state.fill[r][c] = letter;
    state.errors = [];
    setMessage('Placed ' + letter + '.');
    persist();
    advanceAfterLetter();
    finishIfWon();
    render();
  }

  function clearActive() {
    if (state.gameOver || !state.active) return;
    var r = state.active.row, c = state.active.col;
    if (!state.fill[r][c]) return;
    pushHistory();
    state.fill[r][c] = '';
    state.errors = [];
    setMessage('Cleared.');
    persist();
    render();
  }

  function finishIfWon() {
    var res = E.checkPuzzle(state.puzzle.solution, state.fill);
    if (res.solved) {
      var assisted = state.revealed > 0;
      state.gameOver = true;
      state.stats = Store.recordGameWon(state.stats, 0, assisted);
      if (DVS && typeof DVS.completeGame === 'function') {
        try {
          DVS.completeGame({
            won: true,
            moves: 1,
            mode: labelFor(state.puzzle.difficulty),
            assisted: assisted
          });
        } catch (err) {}
      }
      Store.clearGame();
      var solvedText = assisted
        ? 'Solved \u2014 with ' + revealLabel() + '. Recorded with an asterisk.'
        : 'Solved! Every word is correct. Start a new puzzle.';
      setMessage(solvedText, 'win');
      if (DVS && typeof DVS.showEndBanner === 'function') {
        try {
          DVS.showEndBanner({
            title: 'Solved! Every word is correct.',
            detail: assisted ? revealLabel() + ' \u2014 recorded with an asterisk.' : '',
            tone: 'win'
          });
        } catch (err) {}
      }
      return true;
    }
    return false;
  }

  function revealLabel() {
    return state.revealed === 1 ? '1 Reveal Word used' : state.revealed + ' Reveal Words used';
  }

  function focusEntry(e) {
    state.active = { row: e.row, col: e.col };
    state.direction = e.dir;
    render();
  }

  // Tab is reserved for word-hopping only while the player is working in the
  // game board; elsewhere on the page it keeps its normal focus behavior.
  function gameHasFocus(target) {
    var el = document.activeElement || target || null;
    if (!el || el === document.body || el === document.documentElement) return true;
    if (!el.closest) return false;
    if (el.closest('.control-panel, .rules-dialog, .topbar, .dvs-ed-drawer')) return false;
    return !!el.closest('.play-area');
  }

  // ---- wiring ----
  boardEl.addEventListener('click', function (ev) {
    var cell = ev.target.closest ? ev.target.closest('.xw-cell[data-row]') : null;
    if (!cell || cell.classList.contains('block')) return;
    var r = Number(cell.dataset.row), c = Number(cell.dataset.col);
    setActive(r, c, true);
  });

  document.addEventListener('xw-exit-edit', function () {
    if (!state.puzzle) return;
    render();
    setMessage('Back to the puzzle.');
  });

  document.addEventListener('keydown', function (ev) {
    if (!state.puzzle || state.gameOver) return;
    if (document.body.classList.contains('dvs-editing')) return;
    var tag = (ev.target && ev.target.tagName) || '';
    if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (/^[a-zA-Z]$/.test(ev.key)) {
      placeLetter(ev.key.toUpperCase());
      ev.preventDefault();
    } else if (ev.key === 'Backspace' || ev.key === 'Delete') {
      deleteBackward();
      ev.preventDefault();
    } else if (ev.key === 'Tab') {
      if (!gameHasFocus(ev.target)) return;
      cycleEntry(ev.shiftKey ? -1 : 1);
      ev.preventDefault();
    } else if (ev.key === 'ArrowUp') { moveActive(-1, 0); ev.preventDefault(); }
    else if (ev.key === 'ArrowDown') { moveActive(1, 0); ev.preventDefault(); }
    else if (ev.key === 'ArrowLeft') { moveActive(0, -1); ev.preventDefault(); }
    else if (ev.key === 'ArrowRight') { moveActive(0, 1); ev.preventDefault(); }
    else if (ev.key === ' ') {
      state.direction = state.direction === 'across' ? 'down' : 'across';
      render();
      ev.preventDefault();
    }
  });

  document.getElementById('new-game').addEventListener('click', function () {
    requestNewGame(function () {
      newPuzzle(difficultySelect.value, newSeed());
      startSessionTimer();
    });
  });

  difficultySelect.addEventListener('change', function () {
    settings.difficulty = difficultySelect.value;
    requestNewGame(function () {
      newPuzzle(settings.difficulty, newSeed());
      startSessionTimer();
    });
  });

  backgroundSelect.addEventListener('change', function () {
    settings.backgroundId = backgroundSelect.value;
    persist();
    render();
  });

  letterboxSelect.addEventListener('change', function () {
    settings.letterboxId = letterboxSelect.value;
    persist();
    render();
  });

  fontSelect.addEventListener('change', function () {
    settings.fontId = fontSelect.value;
    persist();
    render();
  });

  undoButton.addEventListener('click', function () {
    if (!state.history.length) return;
    var last = state.history.pop();
    state.fill = last.fill.map(function (r) { return r.slice(); });
    state.gameOver = last.gameOver;
    state.errors = [];
    setMessage('Undone.');
    persist();
    render();
  });

  document.getElementById('check-puzzle').addEventListener('click', function () {
    var res = E.checkPuzzle(state.puzzle.solution, state.fill);
    state.errors = res.errors;
    if (res.solved) { finishIfWon(); render(); return; }
    if (!res.errors.length) setMessage('No wrong letters yet (' + res.correct + '/' + res.total + ').', '');
    else setMessage(res.errors.length + ' wrong letter' + (res.errors.length === 1 ? '' : 's') + ' marked.', 'error');
    render();
  });

  document.getElementById('shuffle-clues').addEventListener('click', function () {
    E.shuffleClues(state.puzzle.entries, bankFor(state.puzzle.difficulty), Math.random);
    setMessage('Clues reshuffled.');
    persist();
    render();
  });

  document.getElementById('reveal-word').addEventListener('click', function () {
    var ae = activeEntry();
    if (!ae) return;
    pushHistory();
    E.entryCells(ae).forEach(function (cell, i) {
      state.fill[cell.row][cell.col] = ae.word[i];
    });
    state.errors = [];
    state.revealed += 1;
    setMessage('Revealed ' + ae.number + ' ' + ae.dir + '. This puzzle will be recorded with an asterisk.');
    persist();
    finishIfWon();
    render();
  });

  document.getElementById('clear-errors').addEventListener('click', function () {
    if (!state.errors.length) { setMessage('No marked errors to clear.'); render(); return; }
    pushHistory();
    state.errors.forEach(function (cell) { state.fill[cell.row][cell.col] = ''; });
    state.errors = [];
    setMessage('Errors cleared.');
    persist();
    render();
  });

  // ---- shared editor bridge (DVS Hub editing drawer) ----
  function editorCell(target) {
    var cellEl = target && target.closest ? target.closest('.xw-cell[data-row]') : null;
    if (!cellEl || !state.puzzle) return null;
    var row = Number(cellEl.dataset.row), col = Number(cellEl.dataset.col);
    if (!Number.isInteger(row) || !Number.isInteger(col)) return null;
    var sol = state.puzzle.solution;
    if (!sol[row] || typeof sol[row][col] !== 'string') return null;
    return { row: row, col: col };
  }

  var editorBridge = {
    key: 'crosswords',
    kind: 'crosswords',
    stampAt: function (target, letter) {
      var cell = editorCell(target);
      if (!cell) return;
      var ch = String((letter && letter.letter) || letter || '').toUpperCase();
      if (!/^[A-Z]$/.test(ch)) return;
      pushHistory();
      state.fill[cell.row][cell.col] = ch;
      state.errors = [];
      persist();
      render();
    },
    eraseAt: function (target) {
      var cell = editorCell(target);
      if (!cell) return;
      pushHistory();
      state.fill[cell.row][cell.col] = '';
      state.errors = [];
      persist();
      render();
    },
    clearEdit: function () {
      if (!state.puzzle) return;
      pushHistory();
      state.fill = E.emptyFill(state.puzzle.rows, state.puzzle.cols);
      state.errors = [];
      persist();
      render();
      setMessage('Blank grid \u2014 stamp letters from the tray.');
    },
    newGame: function () {
      if (!state.puzzle) return;
      pushHistory();
      state.fill = state.puzzle.solution.map(function (row) {
        return row.map(function (ch) { return ch === null ? '' : ch; });
      });
      state.errors = [];
      persist();
      render();
      setMessage('Demo grid \u2014 every answer is shown for editing.');
    },
    setMessage: setMessage,
    exportEdit: function () {
      if (!state.puzzle) return null;
      return {
        difficulty: state.puzzle.difficulty,
        seed: state.puzzle.seed,
        rows: state.puzzle.rows,
        cols: state.puzzle.cols,
        fill: state.fill.map(function (row) { return row.slice(); })
      };
    },
    importEdit: function (saved) {
      if (!state.puzzle || !saved || !Array.isArray(saved.fill)) return;
      if (saved.difficulty !== state.puzzle.difficulty || saved.seed !== state.puzzle.seed) return;
      if (saved.fill.length !== state.puzzle.rows) return;
      for (var r = 0; r < state.puzzle.rows; r += 1) {
        if (!Array.isArray(saved.fill[r]) || saved.fill[r].length !== state.puzzle.cols) return;
      }
      state.fill = saved.fill.map(function (row) { return row.slice(); });
      state.errors = [];
      state.revealed = typeof saved.revealed === 'number' && saved.revealed > 0 ? saved.revealed : 0;
      persist();
      render();
      setMessage('Saved edit restored.');
    }
  };
  window.__EditorGames = window.__EditorGames || {};
  window.__EditorGames.crosswords = editorBridge;

  // ---- boot ----
  function boot() {
    var saved = Store.loadGame();
    if (saved && saved.solution && saved.entries && saved.fill && E.DIFFICULTY[saved.difficulty]) {
      state.puzzle = saved;
      state.fill = saved.fill;
      state.revealed = typeof saved.revealed === 'number' && saved.revealed > 0 ? saved.revealed : 0;
      state.active = firstOpenCell();
      state.direction = 'across';
      setMessage('Welcome back — puzzle restored.');
      if (DVS && typeof DVS.resumeTimer === 'function') {
        try { DVS.resumeTimer(labelFor(saved.difficulty)); } catch (err) {}
      }
    } else {
      newPuzzle(settings.difficulty, newSeed());
      startSessionTimer();
      return;
    }
    render();
  }

  boot();
})();
