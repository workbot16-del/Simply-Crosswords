/* Simply Crosswords - editor adapter (mirrors the game-solitaire.js adapter surface). */
(function () {
  var editSel = null;
  var editScope = 'single';

  try {
    if (typeof window !== 'undefined' && window.__Editor) {
      window.__Editor._selFor = window.__Editor._selFor || {};
      window.__Editor._selFor['crosswords'] = function () { return editSel; };
      window.__Editor._sel = function () {
        try {
          var a = window.__Editor && window.__Editor.active;
          var m = (window.__Editor && window.__Editor._selFor) || {};
          if (a && m[a]) return m[a]();
        } catch (errSelA) {}
        return editSel;
      };
    }
  } catch (err2) {}

  var E = (typeof window !== 'undefined' && window.CrosswordEngine) ? window.CrosswordEngine : null;

  var BACKGROUNDS = [
    { id: 'luna-library-nook', name: '01 · Library Nook' },
    { id: 'luna-sunrise-desk', name: '02 · Sunrise Desk' },
    { id: 'luna-ocean-calm', name: '03 · Ocean Calm' },
    { id: 'luna-forest-morning', name: '04 · Forest Morning' },
    { id: 'luna-lavender-garden', name: '05 · Lavender Garden' },
    { id: 'luna-charcoal-study', name: '06 · Charcoal Study' },
    { id: 'luna-emerald-cafe', name: '07 · Emerald Cafe' },
    { id: 'luna-royal-night', name: '08 · Royal Night' },
    { id: 'luna-desert-parchment', name: '09 · Desert Parchment' },
    { id: 'luna-cherry-garden', name: '10 · Cherry Garden' },
    { id: 'luna-arctic-window', name: '11 · Arctic Window' },
    { id: 'luna-ember-fireplace', name: '12 · Ember Fireplace' }
  ];
  var FONTS = [
    { id: 'arial-bold', name: '01 \u00B7 Arial Bold' },
    { id: 'times', name: '02 \u00B7 Times New Roman' },
    { id: 'courier', name: '03 \u00B7 Courier' },
    { id: 'verdana', name: '04 \u00B7 Verdana' },
    { id: 'trebuchet', name: '05 \u00B7 Trebuchet' },
    { id: 'georgia', name: '06 \u00B7 Georgia Italic' },
    { id: 'impact', name: '07 \u00B7 Impact' },
    { id: 'comic', name: '08 \u00B7 Comic Sans' },
    { id: 'palace', name: '09 \u00B7 Palatino' },
    { id: 'lucida', name: '10 \u00B7 Lucida Console' },
    { id: 'garamond', name: '11 \u00B7 Garamond' },
    { id: 'tahoma', name: '12 \u00B7 Tahoma Bold' }
  ];
  var PALETTES = [
    { id: 'luna-ivory-classic', name: '01 · Ivory Classic' },
    { id: 'luna-parchment-cream', name: '02 · Parchment Cream' },
    { id: 'luna-linen-white', name: '03 · Linen White' },
    { id: 'luna-oak-honey', name: '04 · Oak Honey' },
    { id: 'luna-marble-vein', name: '05 · Marble Vein' },
    { id: 'luna-sea-mist', name: '06 · Sea Mist' },
    { id: 'luna-blossom-pink', name: '07 · Blossom Pink' },
    { id: 'luna-sky-pale', name: '08 · Sky Pale' },
    { id: 'luna-mint-leaf', name: '09 · Mint Leaf' },
    { id: 'luna-lavender-frost', name: '10 · Lavender Frost' },
    { id: 'luna-butter-cream', name: '11 · Butter Cream' },
    { id: 'luna-sand-light', name: '12 · Sand Light' }
  ];

  var boardElement = null;
  var messageElement = null;
  var boardSelect = null;
  var styleSelect = null;
  var colorsSelect = null;

  function byId(list, id) {
    for (var i = 0; i < list.length; i += 1) if (list[i].id === id) return list[i];
    return list[0];
  }
  function boardById(id) { return byId(BACKGROUNDS, id); }
  function styleById(id) { return byId(FONTS, id); }
  function fontById(id) { return byId(FONTS, id); }
  function paletteById(id) { return byId(PALETTES, id); }

  var LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var state = null;

  function defaultDifficulty() {
    return 'beginner';
  }

  function bankFor(difficulty) {
    var W = (typeof window !== 'undefined' && window.CrosswordWords) ? window.CrosswordWords : {};
    if (difficulty === 'easy') return W.easy || [];
    if (difficulty === 'medium') return W.medium || [];
    if (difficulty === 'hard') return W.hard || [];
    if (difficulty === 'expert') return W.expert || [];
    return W.beginner || [];
  }

  function fallbackPuzzle() {
    var rows = 9, cols = 9;
    var sol = [];
    for (var r = 0; r < rows; r += 1) {
      var row = [];
      for (var c = 0; c < cols; c += 1) row.push(null);
      sol.push(row);
    }
    var demo = 'CROSSWORD';
    for (var i = 0; i < demo.length; i += 1) sol[2][i] = demo[i];
    var demo2 = 'WORDS';
    for (var j = 0; j < demo2.length; j += 1) sol[2 + j][2] = demo2[j];
    var numbered = E ? E.numberEntries(sol, function () { return ''; }) : { entries: [] };
    return { difficulty: defaultDifficulty(), seed: 1, rows: rows, cols: cols, solution: sol, entries: numbered.entries, clueCount: numbered.entries.length };
  }

  function freshPuzzle() {
    try {
      if (E) {
        var p = E.generate(bankFor(defaultDifficulty()), defaultDifficulty(), Math.floor(Math.random() * 4294967296));
        if (p && p.entries && p.entries.length) return p;
      }
    } catch (err) {}
    return fallbackPuzzle();
  }

  function blankCells() {
    var out = [];
    for (var r = 0; r < 9; r += 1) {
      var row = [];
      for (var c = 0; c < 9; c += 1) row.push(-1);
      out.push(row);
    }
    return out;
  }

  state = {
    cells: blankCells(),
    puzzle: freshPuzzle(),
    selected: null,
    mode: 'ai',
    gameOver: false,
    history: [],
    message: 'Editing \u2014 tap a cell, stamp a letter from the tray.',
    boardId: BACKGROUNDS[0].id,
    styleId: FONTS[0].id,
    colorsId: PALETTES[0].id,
    playerSide: 'w',
    side: 'w',
    aiTimer: null
  };

  function fillTheme() {
    boardSelect = document.getElementById('board-style');
    styleSelect = document.getElementById('piece-style-select');
    colorsSelect = document.getElementById('piece-colors');
    messageElement = document.getElementById('game-message');
    function fill(sel, list, current) {
      if (!sel) return;
      sel.replaceChildren();
      list.forEach(function (item) {
        var o = document.createElement('option');
        o.value = item.id;
        o.textContent = item.name;
        sel.appendChild(o);
      });
      sel.value = current;
    }
    fill(boardSelect, BACKGROUNDS, state.boardId);
    fill(styleSelect, FONTS, state.styleId);
    fill(colorsSelect, PALETTES, state.colorsId);
  }

  function setMessage(text, kind) {
    state.message = text;
    var m = messageElement || document.getElementById('game-message');
    if (m) {
      m.textContent = text;
      m.classList.toggle('error', kind === 'error');
      m.classList.toggle('win', kind === 'win');
    }
  }

  function pieceImg(letter) {
    return '<span class="glyph">' + String(letter || 'A') + '</span>';
  }

  function blankTo(cells) {
    for (var r = 0; r < cells.length; r += 1) {
      for (var c = 0; c < cells[r].length; c += 1) cells[r][c] = -1;
    }
    return cells;
  }

  function exportEdit() {
    return {
      cells: state.cells.map(function (r) { return r.slice(); }),
      boardId: state.boardId, styleId: state.styleId, colorsId: state.colorsId
    };
  }

  function importEdit(saved) {
    if (saved && saved.cells) {
      state.cells = saved.cells.map(function (r) { return r.slice(); });
      state.selected = null;
      state.gameOver = false;
      state.history = [];
    }
    if (saved && saved.boardId) {
      state.boardId = saved.boardId;
      state.styleId = saved.styleId || state.styleId;
      state.colorsId = saved.colorsId || state.colorsId;
      if (boardSelect) boardSelect.value = state.boardId;
      if (styleSelect) styleSelect.value = state.styleId;
      if (colorsSelect) colorsSelect.value = state.colorsId;
    }
    render();
  }

  function clearEdit() {
    blankTo(state.cells);
    state.selected = null;
    state.gameOver = false;
    state.history = [];
    state.message = 'Blank grid \u2014 stamp letters from the tray, then Test.';
    setMessage(state.message);
    render();
  }

  function stampCells(cells, letter) {
    cells.forEach(function (cell) {
      if (cell.r >= 0 && cell.r < state.cells.length && cell.c >= 0 && cell.c < state.cells[0].length) {
        state.cells[cell.r][cell.c] = letter;
      }
    });
  }

  function stampAt(target, letter) {
    var cellEl = target.closest ? target.closest('.xw-cell[data-row]') : null;
    if (cellEl) {
      var r = Number(cellEl.dataset.row), c = Number(cellEl.dataset.col);
      state.cells[r][c] = letter.letter || letter;
      editSel = { kind: 'sq', row: r, col: c };
    } else {
      return;
    }
    setMessage('Editing \u2014 stamped ' + (letter.letter || letter) + '.');
    render();
  }

  function eraseAt(target) {
    var cellEl = target.closest ? target.closest('.xw-cell[data-row]') : null;
    if (cellEl) {
      var r = Number(cellEl.dataset.row), c = Number(cellEl.dataset.col);
      state.cells[r][c] = -1;
      editSel = null;
      setMessage('Editing \u2014 cell cleared.');
      render();
    }
  }

  function editAt(row, col) {
    if (!state || state.mode !== 'edit') return;
    editSel = { kind: 'sq', row: row, col: col };
    state.selected = row * 9 + col;
    state.message = 'Selected \u2014 pick a letter from the tray to stamp.';
    setMessage(state.message);
    render();
  }

  function movePieceTo(fromRow, fromCol, toRow, toCol) {
    if (!state || state.mode !== 'edit') return false;
    if (fromRow === toRow && fromCol === toCol) return false;
    var a = state.cells[fromRow] ? state.cells[fromRow][fromCol] : -1;
    var b = state.cells[toRow] ? state.cells[toRow][toCol] : -1;
    state.cells[fromRow][fromCol] = (b === undefined ? -1 : b);
    state.cells[toRow][toCol] = (a === undefined ? -1 : a);
    editSel = { kind: 'sq', row: toRow, col: toCol };
    state.message = 'Moved \u2014 letter sits in the tile slot.';
    setMessage(state.message);
    render();
    return true;
  }

  function paintChrome() {
    var pill = document.getElementById('mode-label');
    if (pill) pill.textContent = state.mode === 'edit' ? 'EDIT MODE' : 'SIMPLY CROSSWORDS';
    var top = document.getElementById('top-player-name');
    var bottom = document.getElementById('bottom-player-name');
    if (top) top.textContent = state.mode === 'edit' ? 'Grid' : 'Clues';
    if (bottom) bottom.textContent = 'You';
    var subB = document.getElementById('bottom-player-subtitle');
    if (subB) subB.textContent = 'PLAYER';
    var tray = document.getElementById('bottom-captured');
    if (tray) tray.textContent = 'LETTERS A-Z \u00B7 EDITABLE GRID';
  }

  function render() {
    boardElement = document.getElementById('board');
    if (!boardElement) return;
    boardElement.innerHTML = '';
    boardElement.className = 'board xw-ed-board';
    var grid = document.createElement('div');
    grid.className = 'xw-board';
    grid.style.gridTemplateColumns = 'repeat(9, minmax(0, 1fr))';
    for (var r = 0; r < 9; r += 1) {
      for (var c = 0; c < 9; c += 1) {
        (function (row, col) {
          var cell = document.createElement('button');
          cell.type = 'button';
          cell.className = 'xw-cell ' + (state.cells[row][col] === -1 ? 'block' : 'open');
          cell.dataset.row = String(row);
          cell.dataset.col = String(col);
          if (state.cells[row][col] !== -1) {
            var ch = document.createElement('span');
            ch.className = 'ch';
            ch.textContent = state.cells[row][col];
            cell.appendChild(ch);
          }
          if (editSel && editSel.row === row && editSel.col === col) cell.classList.add('active');
          cell.addEventListener('click', function () {
            if (state.mode === 'edit') editAt(row, col);
          });
          grid.appendChild(cell);
        })(r, c);
      }
    }
    boardElement.appendChild(grid);
    paintChrome();
    var m = messageElement || document.getElementById('game-message');
    if (m) m.textContent = state.message;
  }

  function newGame() {
    state.puzzle = freshPuzzle();
    state.selected = null;
    state.gameOver = false;
    state.history = [];
    setMessage('Fresh crossword ready \u2014 switch to Test to play it.');
    render();
  }

  var RULES = [
    ['Goal.', 'Fill every white square so each Across and Down entry is a real word.'],
    ['Tiles.', 'Tap a square, then tap a letter tile or type A-Z. Arrows move; Backspace clears.'],
    ['Editor.', 'In Edit mode, stamp letters A-Z from the tray, drag to move them, erase to clear.']
  ];

  var api = {
    key: 'crosswords',
    title: 'Simply Crosswords',
    E: E,
    AI: null,
    state: state,
    kind: 'crosswords',
    boot: function () { fillTheme(); render(); },
    render: render,
    newGame: newGame,
    setMessage: setMessage,
    pieceImg: pieceImg,
    styleById: styleById,
    fontById: fontById,
    paletteById: paletteById,
    boardById: boardById,
    opposite: function () { return 'w'; },
    colorName: function () { return 'You'; },
    exportEdit: exportEdit,
    importEdit: importEdit,
    clearEdit: clearEdit,
    blankTo: blankTo,
    stampAt: stampAt,
    eraseAt: eraseAt,
    stampCells: stampCells,
    undo: function () {
      if (!state.history.length) return false;
      state.history.pop();
      render();
      return true;
    },
    snapshot: function () { return { cells: state.cells.map(function (r) { return r.slice(); }) }; },
    restore: function (snap) { if (snap && snap.cells) { state.cells = snap.cells.map(function (r) { return r.slice(); }); render(); } },
    setEditSelection: function (fn) {
      editSel = fn && fn.kind === 'sq' ? { kind: 'cell', col: fn.col, index: fn.row * 9 + fn.col } : fn;
      render();
    },
    editAt: editAt,
    movePieceTo: movePieceTo,
    nudgeSel: function () { return false; },
    setScope: function (sc) { editScope = sc; },
    getScope: function () { return editScope; },
    boardKind: function () { return 'cells'; },
    rulesHint: function () { return 'Fill every white square so each clue reads as a real word.'; },
    rulesList: function () { return RULES.slice(); },
    startTestFromEdit: function (startSide) {
      void startSide;
      state.mode = 'ai';
      state.selected = null;
      state.gameOver = false;
      state.history = [];
      setMessage('Test grid — solve it like a normal puzzle.');
      render();
      return 'player';
    },
    newTestGame: function (startSide) {
      void startSide;
      state.mode = 'ai';
      newGame();
      return 'player';
    },
    flipPerspective: function () { return false; }
  };

  try {
    var __baseRender = render;
    render = function () {
      try {
        if (window.__Editor && window.__Editor.active && window.__Editor.active !== 'crosswords') return;
      } catch (e) {}
      __baseRender();
    };
    api.render = render;
  } catch (errWrap) {}

  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('DOMContentLoaded', function () {
      fillTheme();
      render();
    });
  }
  fillTheme();
  render();

  window.__EditorGames = window.__EditorGames || {};
  window.__EditorGames.crosswords = api;
})();
