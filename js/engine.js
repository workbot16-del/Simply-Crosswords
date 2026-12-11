/* Simply Crosswords - crossword generator and rules helpers (no dependencies). */
(function (root) {
  'use strict';

  var DIFFICULTY = {
    beginner: { minLen: 2, maxLen: 5, words: 6, rows: 9, cols: 9, label: 'Beginner' },
    easy: { minLen: 3, maxLen: 6, words: 8, rows: 11, cols: 11, label: 'Easy' },
    medium: { minLen: 4, maxLen: 7, words: 10, rows: 13, cols: 13, label: 'Medium' },
    hard: { minLen: 5, maxLen: 10, words: 12, rows: 15, cols: 15, label: 'Hard' },
    expert: { minLen: 4, maxLen: 14, words: 12, rows: 15, cols: 15, label: 'Expert' }
  };

  function mulberry32(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffled(arr, rng) {
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i -= 1) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  function filterBank(bank, minLen, maxLen) {
    return bank.filter(function (e) {
      var n = e.w.length;
      return n >= minLen && n <= maxLen;
    });
  }

  function pickClue(entry, rng) {
    if (!entry.c || !entry.c.length) return '';
    if (entry.c.length === 1) return entry.c[0];
    return entry.c[Math.floor(rng() * entry.c.length)];
  }

  function emptyGrid(rows, cols) {
    var g = [];
    for (var r = 0; r < rows; r += 1) {
      var row = [];
      for (var c = 0; c < cols; c += 1) row.push(null);
      g.push(row);
    }
    return g;
  }

  function inBounds(rows, cols, r, c) {
    return r >= 0 && r < rows && c >= 0 && c < cols;
  }

  // Can `word` sit at (row,col) going `dir` on grid g? Crossings must match,
  // new cells must have empty orthogonal neighbours (no accidental touching).
  function canPlace(g, word, row, col, dir) {
    var rows = g.length, cols = g[0].length;
    var len = word.length;
    if (dir === 'across') {
      if (col < 0 || row < 0 || row >= rows || col + len > cols) return false;
      if (inBounds(rows, cols, row, col - 1) && g[row][col - 1] !== null) return false;
      if (inBounds(rows, cols, row, col + len) && g[row][col + len] !== null) return false;
      var crossings = 0;
      for (var k = 0; k < len; k += 1) {
        var cell = g[row][col + k];
        if (cell !== null && cell !== word[k]) return false;
        if (cell === null) {
          if (inBounds(rows, cols, row - 1, col + k) && g[row - 1][col + k] !== null) return false;
          if (inBounds(rows, cols, row + 1, col + k) && g[row + 1][col + k] !== null) return false;
        } else { crossings += 1; }
      }
      return true;
    }
    if (row < 0 || col < 0 || col >= cols || row + len > rows) return false;
    if (inBounds(rows, cols, row - 1, col) && g[row - 1][col] !== null) return false;
    if (inBounds(rows, cols, row + len, col) && g[row + len][col] !== null) return false;
    var cross = 0;
    for (var i = 0; i < len; i += 1) {
      var cc = g[row + i][col];
      if (cc !== null && cc !== word[i]) return false;
      if (cc === null) {
        if (inBounds(rows, cols, row + i, col - 1) && g[row + i][col - 1] !== null) return false;
        if (inBounds(rows, cols, row + i, col + 1) && g[row + i][col + 1] !== null) return false;
      } else { cross += 1; }
    }
    return true;
  }

  function doPlace(g, word, row, col, dir) {
    for (var k = 0; k < word.length; k += 1) {
      if (dir === 'across') g[row][col + k] = word[k];
      else g[row + k][col] = word[k];
    }
  }

  function crossingsFor(g, word, placed) {
    var spots = [];
    for (var p = 0; p < placed.length; p += 1) {
      var q = placed[p];
      for (var i = 0; i < word.length; i += 1) {
        for (var j = 0; j < q.word.length; j += 1) {
          if (word[i] !== q.word[j]) continue;
          var dir = q.dir === 'across' ? 'down' : 'across';
          var row, col;
          if (q.dir === 'across') { row = q.row - i; col = q.col + j; }
          else { row = q.row + j; col = q.col - i; }
          if (canPlace(g, word, row, col, dir)) spots.push({ row: row, col: col, dir: dir });
        }
      }
    }
    return spots;
  }

  function attemptLayout(words, rows, cols, rng) {
    var g = emptyGrid(rows, cols);
    var placed = [];
    if (!words.length) return { grid: g, placed: placed };
    var first = words[0];
    var dir = rng() < 0.5 ? 'across' : 'down';
    var sr = Math.floor(rows / 2), sc = Math.floor((cols - first.length) / 2);
    if (dir === 'down') { sr = Math.floor((rows - first.length) / 2); sc = Math.floor(cols / 2); }
    if (!canPlace(g, first, sr, sc, dir)) {
      sr = Math.max(0, Math.floor((rows - first.length) / 2));
      sc = Math.max(0, Math.floor((cols - first.length) / 2));
      dir = 'across';
    }
    if (canPlace(g, first, sr, sc, dir)) {
      doPlace(g, first, sr, sc, dir);
      placed.push({ word: first, row: sr, col: sc, dir: dir });
    }
    for (var w = 1; w < words.length; w += 1) {
      var spots = crossingsFor(g, words[w], placed);
      if (!spots.length) continue;
      var pick = spots[Math.floor(rng() * spots.length)];
      doPlace(g, words[w], pick.row, pick.col, pick.dir);
      placed.push({ word: words[w], row: pick.row, col: pick.col, dir: pick.dir });
    }
    return { grid: g, placed: placed };
  }

  // Standard numbering: scan rows; a letter cell starting an across/down run gets the next number.
  function numberEntries(grid, clueFor) {
    var rows = grid.length, cols = grid[0].length;
    var num = 1;
    var numAt = {};
    var entries = [];
    function startsAcross(r, c) {
      if (grid[r][c] === null) return false;
      if (c > 0 && grid[r][c - 1] !== null) return false;
      return c + 1 < cols && grid[r][c + 1] !== null;
    }
    function startsDown(r, c) {
      if (grid[r][c] === null) return false;
      if (r > 0 && grid[r - 1][c] !== null) return false;
      return r + 1 < rows && grid[r + 1][c] !== null;
    }
    function readWord(r, c, dir) {
      var s = '';
      if (dir === 'across') { while (c < cols && grid[r][c] !== null) { s += grid[r][c]; c += 1; } }
      else { while (r < rows && grid[r][c] !== null) { s += grid[r][c]; r += 1; } }
      return s;
    }
    for (var r = 0; r < rows; r += 1) {
      for (var c = 0; c < cols; c += 1) {
        if (grid[r][c] === null) continue;
        var a = startsAcross(r, c), d = startsDown(r, c);
        if (!a && !d) continue;
        numAt[r + ',' + c] = num;
        if (a) entries.push({ number: num, dir: 'across', row: r, col: c, word: readWord(r, c, 'across') });
        if (d) entries.push({ number: num, dir: 'down', row: r, col: c, word: readWord(r, c, 'down') });
        num += 1;
      }
    }
    entries.forEach(function (e) {
      e.len = e.word.length;
      e.clue = clueFor ? clueFor(e.word) : '';
    });
    return { entries: entries, numAt: numAt };
  }

  function generate(bank, difficultyId, seed) {
    var diff = DIFFICULTY[difficultyId] || DIFFICULTY.beginner;
    var seedUsed = (typeof seed === 'number') ? seed : Math.floor(Math.random() * 4294967296);
    var rng = mulberry32(seedUsed);
    var pool = shuffled(filterBank(bank, diff.minLen, diff.maxLen), rng);
    if (!pool.length) pool = shuffled(bank.slice(), rng);
    var want = Math.min(diff.words, pool.length);
    var best = null;
    for (var round = 0; round < 24; round += 1) {
      var order = shuffled(pool.slice(0, Math.min(pool.length, want + 6)), rng).slice(0, want);
      var lay = attemptLayout(order.map(function (e) { return e.w; }), diff.rows, diff.cols, rng);
      if (!best || lay.placed.length > best.placed.length) best = lay;
      if (best.placed.length >= want) break;
    }
    var clueMap = {};
    pool.forEach(function (e) { clueMap[e.w] = e; });
    best.placed.forEach(function (p) {
      var entry = clueMap[p.word];
      p.clue = entry ? pickClue(entry, rng) : '';
    });
    var numbered = numberEntries(best.grid, function (w) {
      var e = clueMap[w];
      return e ? pickClue(e, rng) : '';
    });
    // Keep only entries whose word was in our placed set (numbering may merge).
    return {
      difficulty: difficultyId,
      seed: seedUsed,
      rows: diff.rows,
      cols: diff.cols,
      solution: best.grid,
      entries: numbered.entries,
      clueCount: numbered.entries.length
    };
  }

  function emptyFill(rows, cols) {
    var f = [];
    for (var r = 0; r < rows; r += 1) {
      var row = [];
      for (var c = 0; c < cols; c += 1) row.push('');
      f.push(row);
    }
    return f;
  }

  function checkPuzzle(solution, fill) {
    var total = 0, correct = 0, errors = [];
    for (var r = 0; r < solution.length; r += 1) {
      for (var c = 0; c < solution[r].length; c += 1) {
        if (solution[r][c] === null) continue;
        total += 1;
        var v = (fill[r] && fill[r][c]) || '';
        if (v === solution[r][c]) correct += 1;
        else if (v !== '') errors.push({ row: r, col: c });
      }
    }
    return { total: total, correct: correct, errors: errors, solved: total > 0 && correct === total };
  }

  function entryCells(entry) {
    var cells = [];
    for (var k = 0; k < entry.word.length; k += 1) {
      cells.push(entry.dir === 'across'
        ? { row: entry.row, col: entry.col + k }
        : { row: entry.row + k, col: entry.col });
    }
    return cells;
  }


  function shuffleClues(entries, bank, rng) {
    var rand = (typeof rng === 'function') ? rng : Math.random;
    var byWord = {};
    bank.forEach(function (e) { byWord[e.w] = e; });
    entries.forEach(function (en) {
      var b = byWord[en.word];
      if (b) en.clue = pickClue(b, rand);
    });
    return entries;
  }

  root.CrosswordEngine = Object.freeze({
    DIFFICULTY: DIFFICULTY,
    mulberry32: mulberry32,
    shuffled: shuffled,
    filterBank: filterBank,
    pickClue: pickClue,
    generate: generate,
    numberEntries: numberEntries,
    emptyFill: emptyFill,
    checkPuzzle: checkPuzzle,
    shuffleClues: shuffleClues,
    entryCells: entryCells,
    canPlace: canPlace
  });
}(typeof window !== 'undefined' ? window : globalThis));
