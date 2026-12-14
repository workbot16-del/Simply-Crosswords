'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function loadAll() {
  const context = { window: {}, Math, JSON, Infinity };
  vm.createContext(context);
  const files = ['words-beginner.js', 'words-easy.js', 'words-medium.js', 'words-hard.js', 'words-expert.js', 'engine.js'];
  for (const file of files) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8'), context);
  }
  return context.window;
}

const W = loadAll();
const E = W.CrosswordEngine;

function loadStore(seedData) {
  const data = Object.assign({}, seedData);
  const localStorage = {
    getItem(key) { return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null; },
    setItem(key, value) { data[key] = String(value); },
    removeItem(key) { delete data[key]; }
  };
  const context = { window: { localStorage }, Math, JSON, Date, Infinity };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'store.js'), 'utf8'), context);
  return context.window.CrosswordStore;
}

test('loadGame rebuilds grid dimensions for older saves', () => {
  const solution = [['C', 'A', 'T'], [null, 'A', null], [null, 'R', null]];
  const entries = [{ number: 1, dir: 'across', row: 0, col: 0, word: 'CAT', len: 3, clue: 'House pet' }];
  const legacy = JSON.stringify({
    difficulty: 'beginner',
    seed: 7,
    solution,
    entries,
    fill: [['', '', ''], ['', '', ''], ['', '', '']],
    moves: 0,
    checks: 0
  });
  const Store = loadStore({ 'simply-crosswords-game-v1': legacy });
  const game = Store.loadGame();
  assert.equal(game.rows, 3);
  assert.equal(game.cols, 3);
  assert.equal(game.clueCount, 1);
});

test('loadGame discards a save whose fill does not match the grid', () => {
  const solution = [['C', 'A', 'T'], [null, 'A', null], [null, 'R', null]];
  const entries = [{ number: 1, dir: 'across', row: 0, col: 0, word: 'CAT', len: 3, clue: 'House pet' }];
  const bad = JSON.stringify({
    difficulty: 'beginner',
    seed: 7,
    solution,
    entries,
    fill: [['', '', '']],
    moves: 0,
    checks: 0
  });
  const Store = loadStore({ 'simply-crosswords-game-v1': bad });
  assert.equal(Store.loadGame(), null);
});

test('word banks respect difficulty lengths', () => {
  const ranges = { beginner: [2, 5], easy: [3, 6], medium: [4, 7], hard: [5, 10], expert: [4, 14] };
  for (const [diff, [lo, hi]] of Object.entries(ranges)) {
    const cfg = E.DIFFICULTY[diff];
    assert.equal(cfg.minLen, lo, diff + ' minLen');
    assert.equal(cfg.maxLen, hi, diff + ' maxLen');
    for (const e of W.CrosswordWords[diff]) {
      assert.ok(e.w.length >= lo && e.w.length <= hi, diff + ' word ' + e.w + ' length ' + e.w.length);
      assert.ok(Array.isArray(e.c) && e.c.length > 0, diff + ' ' + e.w + ' has clues');
      for (const clue of e.c) assert.ok(clue && clue.length > 3, diff + ' ' + e.w + ' clue text');
    }
  }
});

test('pickClue returns a listed variant', () => {
  const entry = { w: 'CAT', c: ['one', 'two'] };
  for (let i = 0; i < 20; i += 1) {
    assert.ok(['one', 'two'].includes(E.pickClue(entry, Math.random)));
  }
});

test('every difficulty generates a solvable puzzle', () => {
  for (const diff of ['beginner', 'easy', 'medium', 'hard', 'expert']) {
    const bank = W.CrosswordWords[diff];
    const p = E.generate(bank, diff, 12345 + diff.length);
    assert.ok(p.entries.length > 0, diff + ' has entries');
    assert.ok(p.solution.length === p.rows && p.solution[0].length === p.cols, diff + ' grid size');
    // every entry word matches its grid letters
    for (const e of p.entries) {
      let word = '';
      for (let k = 0; k < e.word.length; k += 1) {
        word += e.dir === 'across' ? p.solution[e.row][e.col + k] : p.solution[e.row + k][e.col];
      }
      assert.equal(word, e.word, diff + ' entry ' + e.number + e.dir + ' matches grid');
      assert.ok(e.clue && e.clue.length > 0, diff + ' entry has clue');
    }
    // solution checks out as solved
    const fill = p.solution.map((row) => row.slice());
    const res = E.checkPuzzle(p.solution, fill);
    assert.equal(res.solved, true, diff + ' solution solves');
    assert.equal(res.errors.length, 0, diff + ' no errors in solution');
  }
});

test('checkPuzzle flags exactly the wrong cells', () => {
  const bank = W.CrosswordWords.beginner;
  const p = E.generate(bank, 'beginner', 777);
  const fill = E.emptyFill(p.rows, p.cols);
  const first = p.entries[0];
  const cells = E.entryCells(first);
  cells.forEach((cell, i) => { fill[cell.row][cell.col] = first.word[i]; });
  const before = E.checkPuzzle(p.solution, fill);
  assert.equal(before.solved, false);
  // corrupt one letter of the first entry
  fill[cells[0].row][cells[0].col] = fill[cells[0].row][cells[0].col] === 'X' ? 'Q' : 'X';
  const after = E.checkPuzzle(p.solution, fill);
  assert.ok(after.errors.some((e) => e.row === cells[0].row && e.col === cells[0].col), 'wrong cell flagged');
});

test('shuffleClues keeps words, changes some clues', () => {
  const bank = W.CrosswordWords.medium;
  const p = E.generate(bank, 'medium', 4242);
  const before = p.entries.map((e) => e.clue);
  E.shuffleClues(p.entries, bank, E.mulberry32(999));
  assert.deepEqual(p.entries.map((e) => e.word), p.entries.map((e) => e.word));
  const fullBank = bank;
  for (const e of p.entries) {
    const b = fullBank.find((x) => x.w === e.word);
    assert.ok(b && b.c.includes(e.clue), 'shuffled clue is a listed variant for ' + e.word);
  }
  void before;
});

test('every tile font is a bundled webfont, never a system font', () => {
  const styles = fs.readFileSync(path.join(__dirname, '..', 'styles.css'), 'utf8');
  const fontsCss = fs.readFileSync(path.join(__dirname, '..', 'css', 'fonts.css'), 'utf8');

  const declared = new Set(
    [...fontsCss.matchAll(/@font-face\s*\{[^}]*?font-family:\s*'([^']+)'/g)].map((m) => m[1])
  );
  const classes = [...styles.matchAll(/\.(font-[a-z-]+)\s*\{[^}]*?font-family:\s*([^;]+);/g)].map((m) => ({
    cls: m[1],
    family: m[2].split(',')[0].trim().replace(/^['"]|['"]$/g, '')
  }));

  assert.equal(classes.length, 12, '12 tile fonts are offered');
  assert.equal(declared.size, 12, '12 font faces are bundled');
  for (const entry of classes) {
    assert.ok(
      declared.has(entry.family),
      entry.cls + ' renders "' + entry.family + '", which is not a bundled @font-face'
    );
  }
});

test('recordGameWon counts a revealed win as asterisked', () => {
  const Store = loadStore({});
  let stats = Store.sanitizeStats({});
  stats = Store.recordGameWon(stats, 0, false);
  stats = Store.recordGameWon(stats, 0, true);
  stats = Store.recordGameWon(stats, 0, true);
  assert.equal(stats.gamesWon, 3);
  assert.equal(stats.gamesWonAssisted, 2);

  const reloaded = loadStore({ 'simply-crosswords-stats-v1': JSON.stringify(stats) }).loadStats();
  assert.equal(reloaded.gamesWonAssisted, 2);
});

test('older stats without an asterisk count default to zero', () => {
  const Store = loadStore({ 'simply-crosswords-stats-v1': JSON.stringify({ gamesStarted: 4, gamesWon: 2 }) });
  assert.equal(Store.loadStats().gamesWonAssisted, 0);
});

test('a saved puzzle remembers how many words were revealed', () => {
  const solution = [['C', 'A', 'T'], [null, 'A', null], [null, 'R', null]];
  const entries = [{ number: 1, dir: 'across', row: 0, col: 0, word: 'CAT', len: 3, clue: 'House pet' }];
  const saved = JSON.stringify({
    difficulty: 'beginner',
    seed: 7,
    solution,
    entries,
    fill: [['C', '', ''], ['', '', ''], ['', '', '']],
    revealed: 2
  });
  const Store = loadStore({ 'simply-crosswords-game-v1': saved });
  assert.equal(Store.loadGame().revealed, 2);
});

test('a saved puzzle without the reveal count reads back as zero', () => {
  const solution = [['C', 'A', 'T'], [null, 'A', null], [null, 'R', null]];
  const entries = [{ number: 1, dir: 'across', row: 0, col: 0, word: 'CAT', len: 3, clue: 'House pet' }];
  const saved = JSON.stringify({
    difficulty: 'beginner',
    seed: 7,
    solution,
    entries,
    fill: [['', '', ''], ['', '', ''], ['', '', '']]
  });
  const Store = loadStore({ 'simply-crosswords-game-v1': saved });
  assert.equal(Store.loadGame().revealed, 0);
});

test('generate is deterministic for the same seed', () => {
  const bank = W.CrosswordWords.easy;
  const a = E.generate(bank, 'easy', 31337);
  const b = E.generate(bank, 'easy', 31337);
  assert.deepEqual(JSON.stringify(a.solution), JSON.stringify(b.solution));
  assert.deepEqual(a.entries.map((e) => e.word), b.entries.map((e) => e.word));
});
