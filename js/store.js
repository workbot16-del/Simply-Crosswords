/* Simply Crosswords - settings, saved game, and stats persistence. */
(function (root) {
  'use strict';

  var SETTINGS_KEY = 'simply-crosswords-settings-v1';
  var GAME_KEY = 'simply-crosswords-game-v1';
  var STATS_KEY = 'simply-crosswords-stats-v1';

  var DEFAULT_SETTINGS = {
    backgroundId: 'luna-emerald-lake',
    letterboxId: 'luna-ivory-classic',
    fontId: 'archivo-black',
    difficulty: 'medium'
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function safeParse(raw, fallback) {
    try {
      if (!raw) return clone(fallback);
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return clone(fallback);
      return parsed;
    } catch (err) {
      return clone(fallback);
    }
  }

  function storageAvailable() {
    try {
      return typeof window !== 'undefined' && !!window.localStorage;
    } catch (err) {
      return false;
    }
  }

  function loadSettings() {
    var settings = clone(DEFAULT_SETTINGS);
    if (!storageAvailable()) return settings;
    var parsed = safeParse(window.localStorage.getItem(SETTINGS_KEY), {});
    if (parsed.backgroundId && typeof parsed.backgroundId === 'string') settings.backgroundId = parsed.backgroundId;
    if (parsed.letterboxId && typeof parsed.letterboxId === 'string') settings.letterboxId = parsed.letterboxId;
    if (parsed.fontId && typeof parsed.fontId === 'string') settings.fontId = parsed.fontId;
    settings.difficulty = DEFAULT_SETTINGS.difficulty;
    return settings;
  }

  function saveSettings(settings) {
    if (!storageAvailable()) return;
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({
        backgroundId: settings.backgroundId,
        letterboxId: settings.letterboxId,
        fontId: settings.fontId,
        difficulty: settings.difficulty
      }));
    } catch (err) { /* private-mode safe */ }
  }

  function saveGame(state) {
    if (!storageAvailable()) return;
    try {
      window.localStorage.setItem(GAME_KEY, JSON.stringify(state));
    } catch (err) { /* quota safe */ }
  }

  function normalizeGame(parsed) {
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.difficulty !== 'string') return null;
    if (typeof parsed.seed !== 'number') return null;
    if (!parsed.solution || !Array.isArray(parsed.solution) || !Array.isArray(parsed.solution[0])) return null;
    if (!parsed.entries || !Array.isArray(parsed.entries)) return null;
    if (!parsed.fill || !Array.isArray(parsed.fill) || !Array.isArray(parsed.fill[0])) return null;
    // Older saves did not include grid dimensions; derive them from the solution
    // so a restored puzzle keeps its full-size board.
    parsed.rows = parsed.solution.length;
    parsed.cols = parsed.solution[0].length;
    if (parsed.fill.length !== parsed.rows) return null;
    for (var r = 0; r < parsed.rows; r += 1) {
      if (!Array.isArray(parsed.fill[r]) || parsed.fill[r].length !== parsed.cols) return null;
    }
    if (typeof parsed.clueCount !== 'number' || !(parsed.clueCount >= 0)) parsed.clueCount = parsed.entries.length;
    if (typeof parsed.moves !== 'number' || !(parsed.moves >= 0)) parsed.moves = 0;
    else parsed.moves = Math.floor(parsed.moves);
    if (typeof parsed.checks !== 'number' || !(parsed.checks >= 0)) parsed.checks = 0;
    else parsed.checks = Math.floor(parsed.checks);
    if (typeof parsed.revealed !== 'number' || !(parsed.revealed >= 0)) parsed.revealed = 0;
    else parsed.revealed = Math.floor(parsed.revealed);
    return parsed;
  }

  function loadGame() {
    if (!storageAvailable()) return null;
    var raw = null;
    try {
      raw = window.localStorage.getItem(GAME_KEY);
    } catch (err) {
      return null;
    }
    if (!raw) return null;
    return normalizeGame(safeParse(raw, null));
  }

  function clearGame() {
    if (!storageAvailable()) return;
    try {
      window.localStorage.removeItem(GAME_KEY);
    } catch (err) { /* ignore */ }
  }

  function defaultStats() {
    return { gamesStarted: 0, gamesWon: 0, gamesWonAssisted: 0, fewestChecks: null, updatedAt: null };
  }

  function sanitizeStats(parsed) {
    var stats = defaultStats();
    if (!parsed || typeof parsed !== 'object') return stats;
    if (typeof parsed.gamesStarted === 'number' && parsed.gamesStarted >= 0) stats.gamesStarted = Math.floor(parsed.gamesStarted);
    if (typeof parsed.gamesWon === 'number' && parsed.gamesWon >= 0) stats.gamesWon = Math.floor(parsed.gamesWon);
    if (typeof parsed.gamesWonAssisted === 'number' && parsed.gamesWonAssisted >= 0) stats.gamesWonAssisted = Math.floor(parsed.gamesWonAssisted);
    if (typeof parsed.fewestChecks === 'number' && parsed.fewestChecks > 0) stats.fewestChecks = Math.floor(parsed.fewestChecks);
    if (typeof parsed.updatedAt === 'string' || parsed.updatedAt === null) stats.updatedAt = parsed.updatedAt || null;
    return stats;
  }

  function loadStats() {
    if (!storageAvailable()) return defaultStats();
    var raw = null;
    try {
      raw = window.localStorage.getItem(STATS_KEY);
    } catch (err) {
      return defaultStats();
    }
    return sanitizeStats(safeParse(raw, defaultStats()));
  }

  function saveStats(stats) {
    if (!storageAvailable()) return;
    try {
      window.localStorage.setItem(STATS_KEY, JSON.stringify(sanitizeStats(stats)));
    } catch (err) { /* ignore */ }
  }

  function recordGameStarted(stats) {
    var next = sanitizeStats(stats);
    next.gamesStarted += 1;
    next.updatedAt = new Date().toISOString();
    saveStats(next);
    return next;
  }

  function recordGameWon(stats, checks, assisted) {
    var next = sanitizeStats(stats);
    next.gamesWon += 1;
    if (assisted) next.gamesWonAssisted += 1;
    if (typeof checks === 'number' && checks >= 0) {
      if (next.fewestChecks === null || checks < next.fewestChecks) next.fewestChecks = Math.floor(checks);
    }
    next.updatedAt = new Date().toISOString();
    saveStats(next);
    return next;
  }

  root.CrosswordStore = Object.freeze({
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    loadSettings: loadSettings,
    saveSettings: saveSettings,
    saveGame: saveGame,
    loadGame: loadGame,
    clearGame: clearGame,
    loadStats: loadStats,
    saveStats: saveStats,
    sanitizeStats: sanitizeStats,
    recordGameStarted: recordGameStarted,
    recordGameWon: recordGameWon
  });
}(typeof window !== 'undefined' ? window : globalThis));
