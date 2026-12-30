import {
  DEFAULT_PASSAGE,
  BUILTIN_CATEGORIES,
  THEME_OPTIONS,
  getCategoryById,
  pickCategoryPassage,
  generateSprintWords,
  buildRepeatedCustomText,
} from './words.js';
import {
  PACER_BOTS,
  getPacerBotMeta,
  PacerBotEngine,
} from './pacer.js';
import { triggerConfettiBurst } from './confetti.js';
import {
  normalizeStatKey,
  getWeakestKeys,
  generateWeakKeyDrill,
  renderKeyboardHeatmap,
} from './heatmap.js';
import {
  encodeShareUrl,
  decodeShareParams,
  copyTextToClipboard,
} from './share.js';

const STORAGE_KEYS = {
  sessions: 'typeracer_sessions_v1',
  prefs: 'typeracer_prefs_v1',
  ghosts: 'typeracer_ghosts_v1',
  savedTexts: 'typeracer_custom_texts_v1',
  keyStats: 'typeracer_keystats_v1',
};

const MAX_SESSIONS = 100;
const MAX_GHOST_EVENTS = 2500;

// --- DOM References ---
const appShell = document.getElementById('app-shell');
const navLinks = Array.from(document.querySelectorAll('.nav-link'));
const views = {
  practice: document.getElementById('view-practice'),
  stats: document.getElementById('view-stats'),
  custom: document.getElementById('view-custom'),
  settings: document.getElementById('view-settings'),
};
const brandLink = document.getElementById('brand-link');
const fullscreenBtn = document.getElementById('fullscreen-btn');
const fullscreenLabel = document.getElementById('fullscreen-label');
const footerNote = document.getElementById('footer-note');

const modeButtons = Array.from(document.querySelectorAll('[data-mode]'));
const durationButtons = Array.from(document.querySelectorAll('[data-duration]'));
const wpmInput = document.getElementById('wpm-input');
const zenToggle = document.getElementById('zen-toggle');
const ghostToggle = document.getElementById('ghost-toggle');
const suddenToggle = document.getElementById('sudden-toggle');

const racerOptionsDivider = document.getElementById('racer-options-divider');
const racerOptionsPicker = document.getElementById('racer-options-picker');
const racerOptionsBtn = document.getElementById('racer-options-btn');
const racerOptionsMenu = document.getElementById('racer-options-menu');
const optionsActiveCount = document.getElementById('options-active-count');
const openSettingsFromOptions = document.getElementById('open-settings-from-options');
const botMenu = document.getElementById('bot-menu');

const settingsThemeGrid = document.getElementById('settings-theme-grid');
const settingsFontBtns = Array.from(document.querySelectorAll('[data-font-size]'));
const settingsCaretBtns = Array.from(document.querySelectorAll('[data-caret-style]'));
const settingsWpmInput = document.getElementById('settings-wpm-input');
const settingsBotGrid = document.getElementById('settings-bot-grid');
const setZenBtn = document.getElementById('set-zen');
const setGhostBtn = document.getElementById('set-ghost');
const setSuddenBtn = document.getElementById('set-sudden');
const setLoopBtn = document.getElementById('set-loop');
const setHudConsBtn = document.getElementById('set-hud-cons');
const setHeatmapBtn = document.getElementById('set-heatmap');
const setReduceMotionBtn = document.getElementById('set-reduce-motion');
const exportDataBtn = document.getElementById('export-data-btn');
const resetPrefsBtn = document.getElementById('reset-prefs-btn');
const resetPrefsConfirm = document.getElementById('reset-prefs-confirm');
const resetPrefsYes = document.getElementById('reset-prefs-yes');
const resetPrefsNo = document.getElementById('reset-prefs-no');
const settingsFeedback = document.getElementById('settings-feedback');
const heatmapSection = document.getElementById('heatmap-section');

const arenaPanel = document.getElementById('arena-panel');
const hudTime = document.getElementById('hud-time');
const hudTimeLabel = document.getElementById('hud-time-label');
const hudWpm = document.getElementById('hud-wpm');
const hudAcc = document.getElementById('hud-acc');
const hudConsWrap = document.getElementById('hud-cons-wrap');
const hudCons = document.getElementById('hud-cons');
const hudBest = document.getElementById('hud-best');
const hudStreakWrap = document.getElementById('hud-streak-wrap');
const hudStreak = document.getElementById('hud-streak');
const activeSourceLabel = document.getElementById('active-source-label');
const hudLegend = document.getElementById('hud-legend');
const legendPacerWrap = document.getElementById('legend-pacer-wrap');
const legendPacerLabel = document.getElementById('legend-pacer-label');
const legendGhostWrap = document.getElementById('legend-ghost-wrap');
const legendGhostLabel = document.getElementById('legend-ghost-label');

const typingStage = document.getElementById('typing-stage');
const typingInput = document.getElementById('typing-input');
const textViewport = document.getElementById('text-viewport');
const textInner = document.getElementById('text-inner');
const wordsContainer = document.getElementById('words-container');
const caretEl = document.getElementById('caret');
const ghostEl = document.getElementById('ghost');
const pacerEl = document.getElementById('pacer');
const progressFill = document.getElementById('progress-fill');
const restartBtn = document.getElementById('restart-btn');
const nextTextBtn = document.getElementById('next-text-btn');
const tabHint = document.getElementById('tab-hint');

const resultsPanel = document.getElementById('results-panel');
const resultsMeta = document.getElementById('results-meta');
const resultsSuddenNote = document.getElementById('results-sudden-note');
const resultsBotOutcome = document.getElementById('results-bot-outcome');
const resultsGhostNote = document.getElementById('results-ghost-note');
const resultsPb = document.getElementById('results-pb');
const resWpm = document.getElementById('res-wpm');
const resAcc = document.getElementById('res-acc');
const resRaw = document.getElementById('res-raw');
const resChars = document.getElementById('res-chars');
const resTime = document.getElementById('res-time');
const resPace = document.getElementById('res-pace');
const resCons = document.getElementById('res-cons');
const resStreak = document.getElementById('res-streak');
const resKeys = document.getElementById('res-keys');
const resultChart = document.getElementById('result-chart');
const resultChartWrap = document.getElementById('result-chart-wrap');
const chartTooltip = document.getElementById('chart-tooltip');
const resRestartBtn = document.getElementById('res-restart-btn');
const resNextBtn = document.getElementById('res-next-btn');
const resDrillBtn = document.getElementById('res-drill-btn');
const resShareBtn = document.getElementById('res-share-btn');
const resStatsBtn = document.getElementById('res-stats-btn');
const heatmapSummary = document.getElementById('heatmap-summary');
const keyboardHeatmap = document.getElementById('keyboard-heatmap');
const heatmapModeBtns = Array.from(document.querySelectorAll('[data-heatmap-mode]'));
const libraryDrillBtn = document.getElementById('library-drill-btn');

const pbGrid = document.getElementById('pb-grid');
const statTotalSessions = document.getElementById('stat-total-sessions');
const statAvgWpm = document.getElementById('stat-avg-wpm');
const statAvgAcc = document.getElementById('stat-avg-acc');
const statTotalTime = document.getElementById('stat-total-time');
const historyFilterBtns = Array.from(document.querySelectorAll('[data-history-filter]'));
const historyTbody = document.getElementById('history-tbody');
const historyEmpty = document.getElementById('history-empty');
const clearStatsBtn = document.getElementById('clear-stats-btn');
const clearConfirm = document.getElementById('clear-confirm');
const clearConfirmYes = document.getElementById('clear-confirm-yes');
const clearConfirmNo = document.getElementById('clear-confirm-no');

const categoryGrid = document.getElementById('category-grid');
const savedCount = document.getElementById('saved-count');
const savedList = document.getElementById('saved-list');
const savedEmpty = document.getElementById('saved-empty');
const editorHeading = document.getElementById('editor-heading');
const cancelEditBtn = document.getElementById('cancel-edit-btn');
const customNameEl = document.getElementById('custom-name');
const customTextEl = document.getElementById('custom-text');
const loopCustomEl = document.getElementById('loop-custom');
const editorShareBtn = document.getElementById('editor-share-btn');
const saveCustomBtn = document.getElementById('save-custom-btn');
const applyCustomBtn = document.getElementById('apply-custom-btn');
const editorFeedback = document.getElementById('editor-feedback');

// --- Persistence Helpers ---
function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function clampWpm(val) {
  const n = parseInt(val, 10);
  if (Number.isNaN(n)) return 80;
  return Math.min(500, Math.max(10, n));
}

function isValidTheme(id) {
  return THEME_OPTIONS.some((t) => t.id === id);
}

function isValidBot(id) {
  return PACER_BOTS.some((b) => b.id === id);
}

const FONT_SCALES = { compact: 0.88, normal: 1, large: 1.15 };

function getDefaultPrefs() {
  return {
    mode: 'racer',
    duration: '60',
    targetWpm: 80,
    pacerBot: 'metronome',
    theme: 'default',
    fontSize: 'normal',
    caretStyle: 'line',
    zenMode: true,
    ghostMode: true,
    suddenDeath: false,
    loopCustom: true,
    showHudConsistency: true,
    showHeatmap: true,
    reduceMotion: false,
    activeSource: { type: 'builtin', id: 'default' },
    adHocText: '',
  };
}

function loadPrefs() {
  const defaults = getDefaultPrefs();
  const parsed = readJson(STORAGE_KEYS.prefs, null);
  if (!parsed || typeof parsed !== 'object') return defaults;

  const activeSource =
    parsed.activeSource &&
    ['builtin', 'saved', 'adhoc'].includes(parsed.activeSource.type)
      ? parsed.activeSource
      : defaults.activeSource;

  return {
    mode: parsed.mode === 'simulator' ? 'simulator' : 'racer',
    duration: ['15', '20', '60', 'passage'].includes(String(parsed.duration))
      ? String(parsed.duration)
      : '60',
    targetWpm: clampWpm(parsed.targetWpm),
    pacerBot: isValidBot(parsed.pacerBot) ? parsed.pacerBot : 'metronome',
    theme: isValidTheme(parsed.theme) ? parsed.theme : 'default',
    fontSize: ['compact', 'normal', 'large'].includes(parsed.fontSize) ? parsed.fontSize : 'normal',
    caretStyle: ['line', 'block', 'underline'].includes(parsed.caretStyle) ? parsed.caretStyle : 'line',
    zenMode: parsed.zenMode !== false,
    ghostMode: parsed.ghostMode !== false,
    suddenDeath: parsed.suddenDeath === true,
    loopCustom: parsed.loopCustom !== false,
    showHudConsistency: parsed.showHudConsistency !== false,
    showHeatmap: parsed.showHeatmap !== false,
    reduceMotion: parsed.reduceMotion === true,
    activeSource,
    adHocText: typeof parsed.adHocText === 'string' ? parsed.adHocText : '',
  };
}

function savePrefs() {
  writeJson(STORAGE_KEYS.prefs, {
    mode: state.mode,
    duration: state.duration,
    targetWpm: state.targetWpm,
    pacerBot: state.pacerBot,
    theme: state.theme,
    fontSize: state.fontSize,
    caretStyle: state.caretStyle,
    zenMode: state.zenMode,
    ghostMode: state.ghostMode,
    suddenDeath: state.suddenDeath,
    loopCustom: state.loopCustom,
    showHudConsistency: state.showHudConsistency,
    showHeatmap: state.showHeatmap,
    reduceMotion: state.reduceMotion,
    activeSource: state.activeSource,
    adHocText: state.adHocText,
  });
}

function loadSessions() {
  const data = readJson(STORAGE_KEYS.sessions, []);
  return Array.isArray(data) ? data : [];
}

function saveSessions() {
  writeJson(STORAGE_KEYS.sessions, state.sessions);
}

function loadGhosts() {
  const data = readJson(STORAGE_KEYS.ghosts, {});
  return data && typeof data === 'object' ? data : {};
}

function saveGhosts() {
  writeJson(STORAGE_KEYS.ghosts, state.ghosts);
}

function loadSavedTexts() {
  const data = readJson(STORAGE_KEYS.savedTexts, []);
  return Array.isArray(data) ? data : [];
}

function saveSavedTexts() {
  writeJson(STORAGE_KEYS.savedTexts, state.savedTexts);
}

function loadAllKeyStats() {
  const data = readJson(STORAGE_KEYS.keyStats, {});
  return data && typeof data === 'object' ? data : {};
}

function saveAllKeyStats() {
  writeJson(STORAGE_KEYS.keyStats, state.allKeyStats);
}

// --- Application State ---
const initialPrefs = loadPrefs();
const state = {
  view: 'practice',
  mode: initialPrefs.mode,
  duration: initialPrefs.duration,
  targetWpm: initialPrefs.targetWpm,
  pacerBot: initialPrefs.pacerBot,
  theme: initialPrefs.theme,
  fontSize: initialPrefs.fontSize,
  caretStyle: initialPrefs.caretStyle,
  zenMode: initialPrefs.zenMode,
  ghostMode: initialPrefs.ghostMode,
  suddenDeath: initialPrefs.suddenDeath,
  loopCustom: initialPrefs.loopCustom,
  showHudConsistency: initialPrefs.showHudConsistency,
  showHeatmap: initialPrefs.showHeatmap,
  reduceMotion: initialPrefs.reduceMotion,
  activeSource: initialPrefs.activeSource,
  adHocText: initialPrefs.adHocText,
  settingsFeedbackTimer: null,
  sharedTitle: '',
  isCodeMode: false,

  historyFilter: 'all',
  sessions: loadSessions(),
  ghosts: loadGhosts(),
  savedTexts: loadSavedTexts(),
  allKeyStats: loadAllKeyStats(),
  runKeyStats: {},
  lastKeystrokeAt: 0,
  intervals: [],
  heatmapMode: 'combined',
  editingTextId: null,

  targetText: '',
  typed: '',
  charSpans: [],
  started: false,
  finished: false,
  suddenDeathFailed: false,
  startTime: 0,
  lastFrameTime: 0,
  rafId: null,
  simRestartTimeout: null,
  lastSampleSec: 0,
  samples: [],
  keystrokeLog: [],
  totalKeystrokes: 0,
  correctKeystrokes: 0,
  currentStreak: 0,
  bestStreak: 0,
  lastChartPoints: [],
  tabPending: false,
  tabTimerId: null,
  isFocused: true,
  footerNoteTimer: null,
  editorFeedbackTimer: null,
  scrollOffsetY: 0,
};

const pacerEngine = new PacerBotEngine(state.pacerBot, state.targetWpm);

// If the saved active source was deleted, fall back cleanly
function validateActiveSource() {
  if (state.activeSource.type === 'saved') {
    const exists = state.savedTexts.some((t) => t.id === state.activeSource.id);
    if (!exists) {
      state.activeSource = { type: 'builtin', id: 'default' };
    }
  } else if (state.activeSource.type === 'builtin') {
    const exists = BUILTIN_CATEGORIES.some((c) => c.id === state.activeSource.id);
    if (!exists) {
      state.activeSource = { type: 'builtin', id: 'default' };
    }
  } else if (state.activeSource.type === 'adhoc' && !state.adHocText.trim()) {
    state.activeSource = { type: 'builtin', id: 'default' };
  }
}

validateActiveSource();

// --- Theme System ---
function getThemeVar(name, fallback) {
  const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return val || fallback;
}

function applyTheme(themeId) {
  const safeId = isValidTheme(themeId) ? themeId : 'default';
  state.theme = safeId;
  document.documentElement.setAttribute('data-theme', safeId);

  Array.from(settingsThemeGrid.querySelectorAll('.settings-theme-card')).forEach((btn) => {
    const isAct = btn.dataset.themeId === safeId;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-checked', String(isAct));
  });

  savePrefs();

  // Re-tint the SVG chart if results screen is currently open
  if (state.finished && state.view === 'practice') {
    renderResultChart(state.samples, state.targetWpm);
  }
}

function applyWorkspaceAppearance() {
  const scale = FONT_SCALES[state.fontSize] || 1;
  document.documentElement.style.setProperty('--typing-scale', String(scale));
  document.documentElement.setAttribute('data-reduce-motion', String(state.reduceMotion));

  caretEl.classList.toggle('style-block', state.caretStyle === 'block');
  caretEl.classList.toggle('style-underline', state.caretStyle === 'underline');
  if (heatmapSection) {
    heatmapSection.classList.toggle('hidden', !state.showHeatmap);
  }

  if (state.view === 'practice' && !state.finished) {
    requestAnimationFrame(() => {
      updateCaretPosition(state.mode === 'simulator' ? Math.floor(getSimulatorIndex()) : state.typed.length);
      if (state.mode === 'racer') {
        updatePacerPosition(state.started ? pacerEngine.pos : 0);
        updateGhostPosition(getElapsedMs());
      }
    });
  }
}

function renderSettingsThemeGrid() {
  settingsThemeGrid.innerHTML = THEME_OPTIONS.map(
    (t) => `
      <button type="button" class="settings-theme-card${t.id === state.theme ? ' active' : ''}" role="radio" aria-checked="${t.id === state.theme}" data-theme-id="${t.id}">
        <span class="theme-preview" aria-hidden="true">
          <span class="theme-preview-bg" style="background:${t.bg}"></span>
          <span class="theme-preview-accent" style="background:${t.swatch}"></span>
        </span>
        <span>${t.label}</span>
      </button>
    `
  ).join('');

  Array.from(settingsThemeGrid.querySelectorAll('.settings-theme-card')).forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.themeId);
    });
  });
}

function showSettingsFeedback(msg) {
  if (!settingsFeedback) return;
  settingsFeedback.textContent = msg;
  clearTimeout(state.settingsFeedbackTimer);
  if (msg) {
    state.settingsFeedbackTimer = setTimeout(() => {
      settingsFeedback.textContent = '';
    }, 3000);
  }
}

function openOptionsMenu() {
  racerOptionsMenu.classList.remove('hidden');
  racerOptionsBtn.setAttribute('aria-expanded', 'true');
}

function closeOptionsMenu() {
  racerOptionsMenu.classList.add('hidden');
  racerOptionsBtn.setAttribute('aria-expanded', 'false');
}

racerOptionsBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpen = !racerOptionsMenu.classList.contains('hidden');
  if (isOpen) closeOptionsMenu();
  else openOptionsMenu();
});

openSettingsFromOptions.addEventListener('click', () => {
  closeOptionsMenu();
  switchView('settings');
});

document.addEventListener('click', (e) => {
  if (!racerOptionsPicker.contains(e.target)) {
    closeOptionsMenu();
  }
});

// --- Zen Mode ---
function setZenActive(active) {
  const shouldZen = Boolean(
    active && state.zenMode && state.mode === 'racer' && state.view === 'practice' && !state.finished
  );
  appShell.classList.toggle('zen-active', shouldZen);
}

// --- Feedback Helpers ---
function showFooterNote(msg) {
  footerNote.textContent = msg;
  clearTimeout(state.footerNoteTimer);
  if (msg) {
    state.footerNoteTimer = setTimeout(() => {
      footerNote.textContent = '';
    }, 3000);
  }
}

function showEditorFeedback(msg) {
  editorFeedback.textContent = msg;
  clearTimeout(state.editorFeedbackTimer);
  if (msg) {
    state.editorFeedbackTimer = setTimeout(() => {
      editorFeedback.textContent = '';
    }, 2800);
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      case "'": return '&#39;';
      default: return ch;
    }
  });
}

// --- Mode, Source & Ghost Key Helpers ---
function isTimedMode() {
  return state.duration !== 'passage';
}

function getDurationSeconds() {
  return isTimedMode() ? parseInt(state.duration, 10) : 0;
}

function normalizeCustomTextInput(raw) {
  const normalized = String(raw || '').replace(/\r\n?/g, '\n');
  if (normalized.includes('\n')) {
    return normalized.replace(/^\n+|\s+$/g, '');
  }
  return normalized.replace(/\s+/g, ' ').trim();
}

function getActiveSourceInfo() {
  if (state.activeSource.type === 'saved') {
    const saved = state.savedTexts.find((t) => t.id === state.activeSource.id);
    if (saved) {
      return {
        key: `saved:${saved.id}`,
        label: saved.name,
        text: saved.text,
        isCode: saved.text.includes('\n'),
      };
    }
  }
  if (state.activeSource.type === 'adhoc' && state.adHocText.trim()) {
    const clean = normalizeCustomTextInput(state.adHocText);
    return {
      key: 'adhoc',
      label: state.sharedTitle || 'Custom Text',
      text: clean,
      isCode: clean.includes('\n'),
    };
  }
  const cat = getCategoryById(state.activeSource.id);
  return {
    key: `builtin:${cat.id}`,
    label: cat.label,
    category: cat,
    isCode: Boolean(cat.isCode),
  };
}

function getRunGhostKey() {
  const src = getActiveSourceInfo();
  if (isTimedMode()) {
    return `${state.duration}:${src.key}`;
  }
  return `passage:${src.key}`;
}

function getActiveGhost() {
  if (!state.ghostMode || state.mode !== 'racer') return null;
  const g = state.ghosts[getRunGhostKey()];
  if (!g || !Array.isArray(g.events) || g.events.length === 0) return null;
  return g;
}

function getBestForDuration(durationKey) {
  let best = null;
  for (const s of state.sessions) {
    if (String(s.durationKey) !== String(durationKey)) continue;
    if (!best || s.wpm > best.wpm || (s.wpm === best.wpm && s.accuracy > best.accuracy)) {
      best = s;
    }
  }
  return best;
}

function formatDateShort(ts) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}

function formatDurationLabel(durationKey) {
  return durationKey === 'passage' ? 'Passage' : `${durationKey}s`;
}

function formatTimeTotal(seconds) {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${rem}s`;
  return `${rem}s`;
}

function countWords(text) {
  const clean = text.trim();
  return clean ? clean.split(/\s+/).length : 0;
}

// --- Metrics ---
function getCurrentCounts() {
  let correct = 0;
  let incorrect = 0;
  const len = Math.min(state.typed.length, state.targetText.length);
  for (let i = 0; i < len; i++) {
    if (state.typed[i] === state.targetText[i]) {
      correct++;
    } else {
      incorrect++;
    }
  }
  return { correct, incorrect, typed: len };
}

function getElapsedMs() {
  if (!state.started) return 0;
  return Math.max(0, performance.now() - state.startTime);
}

function getElapsedSeconds() {
  return getElapsedMs() / 1000;
}

function computeConsistencyPct(intervals) {
  if (!Array.isArray(intervals) || intervals.length < 3) return null;
  let sum = 0;
  for (let i = 0; i < intervals.length; i++) {
    sum += intervals[i];
  }
  const mean = sum / intervals.length;
  if (mean <= 0) return null;
  let varianceSum = 0;
  for (let i = 0; i < intervals.length; i++) {
    const diff = intervals[i] - mean;
    varianceSum += diff * diff;
  }
  const stddev = Math.sqrt(varianceSum / intervals.length);
  const cv = stddev / mean;
  return Math.max(0, Math.min(100, Math.round((1 - Math.min(1, cv)) * 100)));
}

function calculateMetrics(elapsedSec) {
  const { correct, incorrect, typed } = getCurrentCounts();
  const minutes = elapsedSec / 60;
  const wpm = minutes > 0.005 ? Math.max(0, Math.round(correct / 5 / minutes)) : 0;
  const raw = minutes > 0.005 ? Math.max(0, Math.round(typed / 5 / minutes)) : 0;
  const accuracy =
    state.totalKeystrokes > 0
      ? Math.min(100, Math.round((state.correctKeystrokes / state.totalKeystrokes) * 100))
      : 100;
  const consistency = computeConsistencyPct(state.intervals);
  return { wpm, raw, accuracy, consistency, correct, incorrect, typed };
}

// --- Text Building ---
function buildRepeatedCodeText(snippet, minLength) {
  const clean = normalizeCustomTextInput(snippet);
  if (!clean) return '';
  let out = clean;
  while (out.length < minLength) {
    out += '\n\n' + clean;
  }
  return out;
}

function buildCategorySprintText(category, minLength) {
  const passages = [...category.passages];
  // Shuffle copy
  for (let i = passages.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [passages[i], passages[j]] = [passages[j], passages[i]];
  }
  if (category.isCode) {
    let out = passages.join('\n\n');
    while (out.length < minLength) {
      out += '\n\n' + pickCategoryPassage(category.id);
    }
    return out;
  }
  let out = passages.join(' ');
  while (out.length < minLength) {
    out += ' ' + pickCategoryPassage(category.id);
  }
  return out.replace(/\s+/g, ' ').trim();
}

function createInitialText() {
  const info = getActiveSourceInfo();
  state.isCodeMode = Boolean(info.isCode || (info.text && info.text.includes('\n')));

  if (info.text) {
    if (state.isCodeMode) {
      const cleanCode = normalizeCustomTextInput(info.text);
      if (isTimedMode() && state.loopCustom) {
        return buildRepeatedCodeText(cleanCode, Math.max(450, getDurationSeconds() * 14));
      }
      return cleanCode;
    }
    const clean = info.text.replace(/\s+/g, ' ').trim();
    if (isTimedMode() && state.loopCustom) {
      return buildRepeatedCustomText(clean, Math.max(450, getDurationSeconds() * 14));
    }
    return clean;
  }

  const cat = info.category || getCategoryById('default');
  if (isTimedMode()) {
    if (cat.id === 'default') {
      const wordCount = state.duration === '60' ? 160 : 80;
      return generateSprintWords(wordCount);
    }
    return buildCategorySprintText(cat, Math.max(450, getDurationSeconds() * 14));
  }

  return pickCategoryPassage(cat.id, state.targetText) || DEFAULT_PASSAGE;
}

function appendCodeSegmentToDom(textSegment) {
  const lines = textSegment.split('\n');
  lines.forEach((line, lineIdx) => {
    let inLeadingIndent = true;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      const span = document.createElement('span');
      if (ch === ' ') {
        span.className = inLeadingIndent ? 'char space indent-dot' : 'char space';
        span.textContent = ' ';
      } else {
        inLeadingIndent = false;
        span.className = 'char';
        span.textContent = ch;
      }
      wordsContainer.appendChild(span);
      state.charSpans.push(span);
    }

    if (lineIdx < lines.length - 1) {
      const nlSpan = document.createElement('span');
      nlSpan.className = 'char newline';
      nlSpan.textContent = '↵';
      wordsContainer.appendChild(nlSpan);
      state.charSpans.push(nlSpan);
      wordsContainer.appendChild(document.createElement('br'));
    }
  });
}

function appendWordsToDom(textSegment, startsWithSpace = false) {
  if (state.isCodeMode || textSegment.includes('\n')) {
    appendCodeSegmentToDom(startsWithSpace ? ' ' + textSegment : textSegment);
    return;
  }

  if (startsWithSpace && state.charSpans.length > 0) {
    const spaceSpan = document.createElement('span');
    spaceSpan.className = 'char space';
    spaceSpan.textContent = ' ';
    wordsContainer.appendChild(spaceSpan);
    state.charSpans.push(spaceSpan);
  }

  const words = textSegment.split(' ');
  words.forEach((word, wIdx) => {
    if (word.length > 0) {
      const wordEl = document.createElement('span');
      wordEl.className = 'word';
      for (let i = 0; i < word.length; i++) {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = word[i];
        wordEl.appendChild(span);
        state.charSpans.push(span);
      }
      wordsContainer.appendChild(wordEl);
    }

    if (wIdx < words.length - 1) {
      const spaceSpan = document.createElement('span');
      spaceSpan.className = 'char space';
      spaceSpan.textContent = ' ';
      wordsContainer.appendChild(spaceSpan);
      state.charSpans.push(spaceSpan);
    }
  });
}

function maybeExtendSprintText() {
  if (!isTimedMode() || state.finished) return;
  const remaining = state.targetText.length - state.typed.length;
  if (remaining > 120) return;

  const info = getActiveSourceInfo();
  let extra = '';
  let sep = state.isCodeMode ? '\n\n' : ' ';
  if (info.text) {
    if (!state.loopCustom) return;
    extra = state.isCodeMode
      ? normalizeCustomTextInput(info.text)
      : info.text.replace(/\s+/g, ' ').trim();
  } else if (info.category && info.category.id !== 'default') {
    extra = pickCategoryPassage(info.category.id);
  } else {
    const lastSpace = state.targetText.lastIndexOf(' ');
    const lastWord = lastSpace >= 0 ? state.targetText.slice(lastSpace + 1) : '';
    extra = generateSprintWords(45, lastWord);
    sep = ' ';
  }

  if (state.isCodeMode) {
    state.targetText += sep + extra;
    appendCodeSegmentToDom(sep + extra);
  } else {
    state.targetText += ' ' + extra;
    appendWordsToDom(extra, true);
  }
}

// --- Smooth Gliding Caret, Ghost & Pacer Geometry ---
function getCharGeometry(index) {
  const spans = state.charSpans;
  if (spans.length === 0) {
    return { x: 0, y: 0, width: 14, height: 34 };
  }

  const innerRect = textInner.getBoundingClientRect();
  if (index >= spans.length) {
    const last = spans[spans.length - 1];
    const r = last.getBoundingClientRect();
    return {
      x: r.right - innerRect.left,
      y: r.top - innerRect.top,
      width: r.width || 14,
      height: r.height || 34,
    };
  }

  const clampedIdx = Math.max(0, index);
  const span = spans[clampedIdx];
  const rect = span.getBoundingClientRect();

  if (span.classList.contains('space') && rect.width === 0 && clampedIdx > 0) {
    const prevRect = spans[clampedIdx - 1].getBoundingClientRect();
    return {
      x: prevRect.right - innerRect.left,
      y: prevRect.top - innerRect.top,
      width: 12,
      height: prevRect.height || 34,
    };
  }

  return {
    x: rect.left - innerRect.left,
    y: rect.top - innerRect.top,
    width: rect.width || 14,
    height: rect.height || 34,
  };
}

function getLineHeightPx() {
  const computed = window.getComputedStyle(textInner);
  const lh = parseFloat(computed.lineHeight);
  if (!Number.isNaN(lh) && lh > 0) return lh;
  const fs = parseFloat(computed.fontSize) || 28;
  return fs * 1.75;
}

function updateCaretPosition(cursorIndex = state.typed.length) {
  if (state.charSpans.length === 0) return;

  const geo = getCharGeometry(cursorIndex);
  if (state.caretStyle === 'underline') {
    caretEl.style.height = '3px';
    caretEl.style.transform = `translate3d(${geo.x}px, ${geo.y + geo.height - 3}px, 0)`;
  } else {
    const caretHeight = Math.max(22, Math.round(geo.height * 0.92));
    const yCenterOffset = (geo.height - caretHeight) / 2;
    caretEl.style.height = `${caretHeight}px`;
    caretEl.style.transform = `translate3d(${state.caretStyle === 'block' ? geo.x : geo.x - 1}px, ${geo.y + yCenterOffset}px, 0)`;
  }

  const lineHeight = getLineHeightPx();
  const maxScrollLines = isTimedMode() ? 1 : 2;
  const scrollThreshold = lineHeight * maxScrollLines;
  const targetScroll =
    geo.y > scrollThreshold ? Math.max(0, geo.y - lineHeight * 0.95) : 0;

  if (Math.abs(targetScroll - state.scrollOffsetY) > 2) {
    state.scrollOffsetY = targetScroll;
    textInner.style.transform = `translate3d(0, ${-targetScroll}px, 0)`;
  }
}

function updatePacerPosition(fractionalIndex) {
  if (state.mode !== 'racer' || state.pacerBot === 'off' || state.charSpans.length === 0) {
    pacerEl.classList.add('hidden-pacer');
    return;
  }

  pacerEl.classList.remove('hidden-pacer');
  const maxIdx = state.charSpans.length;
  const clamped = Math.max(0, Math.min(maxIdx, fractionalIndex));
  const floorIdx = Math.floor(clamped);
  const frac = clamped - floorIdx;

  const g1 = getCharGeometry(floorIdx);
  let x = g1.x;
  let y = g1.y;
  let width = Math.max(10, g1.width);
  let height = g1.height;

  if (floorIdx + 1 < maxIdx && frac > 0) {
    const g2 = getCharGeometry(floorIdx + 1);
    if (Math.abs(g2.y - g1.y) < g1.height * 0.5) {
      x = g1.x + (g2.x - g1.x) * frac;
      width = Math.max(10, g1.width + (g2.width - g1.width) * frac);
    }
  }

  pacerEl.style.width = `${width}px`;
  pacerEl.style.transform = `translate3d(${x}px, ${y + height - 2}px, 0)`;
}

function getGhostFractionalIndex(ghost, elapsedMs) {
  const events = ghost.events;
  if (!events || events.length === 0) return 0;
  if (elapsedMs <= 0) return 0;
  const last = events[events.length - 1];
  if (elapsedMs >= last.t) return last.idx;

  // Binary search for surrounding keyframes
  let lo = 0;
  let hi = events.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (events[mid].t <= elapsedMs) lo = mid;
    else hi = mid;
  }
  const a = events[lo];
  const b = events[hi];
  const span = b.t - a.t;
  if (span <= 0) return b.idx;
  const ratio = (elapsedMs - a.t) / span;
  return a.idx + (b.idx - a.idx) * ratio;
}

function updateGhostPosition(elapsedMs) {
  const ghost = getActiveGhost();
  if (!ghost || !state.started || state.charSpans.length === 0) {
    ghostEl.classList.add('hidden-ghost');
    return;
  }

  ghostEl.classList.remove('hidden-ghost');
  const exactIdx = getGhostFractionalIndex(ghost, elapsedMs);
  const clamped = Math.max(0, Math.min(state.charSpans.length, exactIdx));
  const floorIdx = Math.floor(clamped);
  const frac = clamped - floorIdx;

  const g1 = getCharGeometry(floorIdx);
  let x = g1.x;
  let y = g1.y;
  const height = Math.max(22, Math.round(g1.height * 0.92));
  const yOffset = (g1.height - height) / 2;

  if (floorIdx + 1 < state.charSpans.length && frac > 0) {
    const g2 = getCharGeometry(floorIdx + 1);
    if (Math.abs(g2.y - g1.y) < g1.height * 0.5) {
      x = g1.x + (g2.x - g1.x) * frac;
    }
  }

  ghostEl.style.height = `${height}px`;
  ghostEl.style.transform = `translate3d(${x - 1}px, ${y + yOffset}px, 0)`;
}

// --- Sync Characters & HUD ---
function syncCharClasses() {
  const len = state.charSpans.length;
  const typedLen = state.typed.length;
  for (let i = 0; i < len; i++) {
    const span = state.charSpans[i];
    if (i >= typedLen) {
      span.classList.remove('user-correct', 'user-incorrect', 'completed');
    } else if (state.typed[i] === state.targetText[i]) {
      span.classList.add('user-correct');
      span.classList.remove('user-incorrect', 'completed');
    } else {
      span.classList.add('user-incorrect');
      span.classList.remove('user-correct', 'completed');
    }
  }
}

function updateHud() {
  if (isTimedMode()) {
    const total = getDurationSeconds();
    const remaining = state.started ? Math.max(0, total - getElapsedSeconds()) : total;
    hudTime.textContent = remaining < 10 && state.started ? remaining.toFixed(1) : Math.ceil(remaining);
    hudTimeLabel.textContent = 'sec';
    progressFill.style.transform = `scaleX(${Math.min(1, (total - remaining) / total)})`;
  } else {
    const elapsed = getElapsedSeconds();
    hudTime.textContent = state.started ? `${elapsed.toFixed(1)}` : '0.0';
    hudTimeLabel.textContent = 'sec';
    const pct =
      state.targetText.length > 0
        ? Math.min(1, (state.mode === 'simulator' ? getSimulatorIndex() : state.typed.length) / state.targetText.length)
        : 0;
    progressFill.style.transform = `scaleX(${pct})`;
  }

  if (state.mode === 'simulator') {
    hudWpm.textContent = state.started ? String(state.targetWpm) : '0';
    hudAcc.textContent = '100%';
    hudConsWrap.classList.add('hidden');
  } else {
    const metrics = calculateMetrics(getElapsedSeconds());
    hudWpm.textContent = String(metrics.wpm);
    hudAcc.textContent = `${metrics.accuracy}%`;
    if (state.showHudConsistency && state.started && metrics.consistency !== null) {
      hudConsWrap.classList.remove('hidden');
      hudCons.textContent = `${metrics.consistency}%`;
    } else {
      hudConsWrap.classList.add('hidden');
    }
  }

  const best = getBestForDuration(state.duration);
  hudBest.textContent = best ? `${best.wpm}` : '—';

  if (state.mode === 'racer' && state.currentStreak >= 2) {
    hudStreakWrap.classList.remove('hidden');
    hudStreakWrap.classList.toggle('is-hot', state.currentStreak >= 10);
    hudStreak.textContent = `${state.currentStreak}×`;
  } else {
    hudStreakWrap.classList.add('hidden');
    hudStreakWrap.classList.remove('is-hot');
  }

  const info = getActiveSourceInfo();
  activeSourceLabel.textContent = info.label;

  const botMeta = getPacerBotMeta(state.pacerBot);
  if (state.pacerBot === 'off') {
    legendPacerWrap.classList.add('hidden');
  } else {
    legendPacerWrap.classList.remove('hidden');
    legendPacerLabel.textContent =
      state.started && pacerEngine.lastStateLabel && state.pacerBot !== 'metronome'
        ? `${botMeta.short} · ${pacerEngine.lastStateLabel}`
        : botMeta.short;
  }

  const ghost = getActiveGhost();
  if (ghost) {
    legendGhostWrap.classList.remove('hidden');
    legendGhostLabel.textContent = `PB Ghost (${ghost.wpm})`;
  } else {
    legendGhostWrap.classList.add('hidden');
  }
}

function getSimulatorIndex() {
  if (!state.started) return 0;
  return (getElapsedSeconds() * state.targetWpm * 5) / 60;
}

// --- Animation Loops ---
function stopLoops() {
  if (state.rafId !== null) {
    cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }
  if (state.simRestartTimeout !== null) {
    clearTimeout(state.simRestartTimeout);
    state.simRestartTimeout = null;
  }
}

function getBotAverageWpm(elapsedSec) {
  if (elapsedSec <= 0.05 || state.pacerBot === 'off') return 0;
  return Math.max(0, Math.round(pacerEngine.pos / 5 / (elapsedSec / 60)));
}

function recordSampleIfNeeded(elapsedSec) {
  const sec = Math.floor(elapsedSec);
  if (sec <= state.lastSampleSec) return;
  const metrics = calculateMetrics(elapsedSec);
  const botWpm = getBotAverageWpm(elapsedSec);
  for (let s = state.lastSampleSec + 1; s <= sec; s++) {
    state.samples.push({ sec: s, wpm: metrics.wpm, raw: metrics.raw, botWpm });
  }
  state.lastSampleSec = sec;
}

function recordGhostEvent(idx) {
  if (state.mode !== 'racer' || state.finished) return;
  if (state.keystrokeLog.length >= MAX_GHOST_EVENTS) return;
  const t = Math.round(getElapsedMs());
  const prev = state.keystrokeLog[state.keystrokeLog.length - 1];
  if (prev && prev.t === t) {
    prev.idx = idx;
  } else {
    state.keystrokeLog.push({ t, idx });
  }
}

function startRacerLoop() {
  stopLoops();
  caretEl.classList.remove('idle');
  state.lastFrameTime = performance.now();

  const tick = (now) => {
    if (state.finished || state.mode !== 'racer') return;
    const dtSec = Math.max(0, (now - state.lastFrameTime) / 1000);
    state.lastFrameTime = now;

    const elapsedMs = getElapsedMs();
    const elapsed = elapsedMs / 1000;
    const { correct } = getCurrentCounts();

    const pacePos = pacerEngine.step(dtSec, {
      elapsedSec: elapsed,
      targetText: state.targetText,
      userCorrectChars: correct,
    });

    updatePacerPosition(pacePos);
    updateGhostPosition(elapsedMs);
    recordSampleIfNeeded(elapsed);
    updateHud();

    if (isTimedMode() && elapsed >= getDurationSeconds()) {
      finishTest();
      return;
    }

    state.rafId = requestAnimationFrame(tick);
  };

  state.rafId = requestAnimationFrame(tick);
}

function startSimulatorLoop() {
  stopLoops();
  state.started = true;
  state.startTime = performance.now();
  caretEl.classList.remove('idle');
  pacerEl.classList.add('hidden-pacer');
  ghostEl.classList.add('hidden-ghost');

  let prevWholeIdx = 0;

  const tick = () => {
    if (state.finished || state.mode !== 'simulator' || state.view !== 'practice') return;
    const elapsed = getElapsedSeconds();
    const exactIdx = (elapsed * state.targetWpm * 5) / 60;
    const wholeIdx = Math.min(state.charSpans.length, Math.floor(exactIdx));

    for (let i = prevWholeIdx; i < wholeIdx; i++) {
      state.charSpans[i].classList.add('completed');
    }
    prevWholeIdx = wholeIdx;

    const g1 = getCharGeometry(wholeIdx);
    const frac = exactIdx - wholeIdx;
    let x = g1.x;
    let y = g1.y;
    const caretHeight = Math.max(22, Math.round(g1.height * 0.92));
    const yOffset = (g1.height - caretHeight) / 2;

    if (wholeIdx + 1 < state.charSpans.length && frac > 0) {
      const g2 = getCharGeometry(wholeIdx + 1);
      if (Math.abs(g2.y - g1.y) < g1.height * 0.5) {
        x = g1.x + (g2.x - g1.x) * frac;
      }
    }

    if (state.caretStyle === 'underline') {
      caretEl.style.height = '3px';
      caretEl.style.transform = `translate3d(${x}px, ${y + g1.height - 3}px, 0)`;
    } else {
      caretEl.style.height = `${caretHeight}px`;
      caretEl.style.transform = `translate3d(${state.caretStyle === 'block' ? x : x - 1}px, ${y + yOffset}px, 0)`;
    }

    const lineHeight = getLineHeightPx();
    const scrollThreshold = lineHeight * (isTimedMode() ? 1 : 2);
    const targetScroll = y > scrollThreshold ? Math.max(0, y - lineHeight * 0.95) : 0;
    if (Math.abs(targetScroll - state.scrollOffsetY) > 2) {
      state.scrollOffsetY = targetScroll;
      textInner.style.transform = `translate3d(0, ${-targetScroll}px, 0)`;
    }

    updateHud();

    if (isTimedMode() && elapsed >= getDurationSeconds()) {
      hudTime.textContent = '0';
      progressFill.style.transform = 'scaleX(1)';
      state.simRestartTimeout = setTimeout(() => {
        if (state.mode === 'simulator' && state.view === 'practice') {
          resetTest({ generateNew: true });
        }
      }, 1500);
      return;
    }

    if (wholeIdx >= state.charSpans.length) {
      state.simRestartTimeout = setTimeout(() => {
        if (state.mode === 'simulator' && state.view === 'practice') {
          resetTest({ generateNew: false });
        }
      }, 1500);
      return;
    }

    state.rafId = requestAnimationFrame(tick);
  };

  state.rafId = requestAnimationFrame(tick);
}

// --- Test Lifecycle ---
function resetTest({ generateNew = false, focusInput = true } = {}) {
  stopLoops();
  clearTabPending();
  setZenActive(false);

  state.started = false;
  state.finished = false;
  state.suddenDeathFailed = false;
  state.typed = '';
  state.startTime = 0;
  state.lastFrameTime = 0;
  state.lastSampleSec = 0;
  state.samples = [];
  state.keystrokeLog = [];
  state.totalKeystrokes = 0;
  state.correctKeystrokes = 0;
  state.runKeyStats = {};
  state.lastKeystrokeAt = 0;
  state.intervals = [];
  state.currentStreak = 0;
  state.bestStreak = 0;
  state.scrollOffsetY = 0;
  pacerEngine.reset(state.pacerBot, state.targetWpm);

  typingInput.value = '';
  textInner.style.transform = 'translate3d(0, 0, 0)';
  progressFill.style.transform = 'scaleX(0)';

  if (generateNew || !state.targetText) {
    state.targetText = createInitialText();
  }

  wordsContainer.innerHTML = '';
  state.charSpans = [];
  appendWordsToDom(state.targetText, false);

  textInner.classList.toggle('is-code', state.isCodeMode);
  textViewport.classList.toggle('is-code', state.isCodeMode);
  textViewport.classList.toggle('is-passage', !isTimedMode());
  hudLegend.classList.toggle('hidden', state.mode === 'simulator');
  arenaPanel.classList.remove('hidden');
  resultsPanel.classList.add('hidden');

  updateHud();
  caretEl.classList.remove('hidden-caret');

  if (state.mode === 'simulator') {
    typingStage.classList.remove('is-unfocused');
    pacerEl.classList.add('hidden-pacer');
    ghostEl.classList.add('hidden-ghost');
    requestAnimationFrame(() => {
      updateCaretPosition(0);
      if (state.view === 'practice') {
        startSimulatorLoop();
      }
    });
  } else {
    caretEl.classList.add('idle');
    requestAnimationFrame(() => {
      updateCaretPosition(0);
      updatePacerPosition(0);
      updateGhostPosition(0);
    });
    if (focusInput && state.view === 'practice') {
      focusTypingInput();
    }
  }
}

function finishTest({ suddenDeathFailed = false } = {}) {
  if (state.finished) return;
  state.finished = true;
  state.suddenDeathFailed = Boolean(suddenDeathFailed);
  stopLoops();
  setZenActive(false); // Smoothly restore menus on completion!

  const elapsedMs =
    isTimedMode() && !suddenDeathFailed
      ? getDurationSeconds() * 1000
      : Math.max(100, getElapsedMs());
  const elapsedSec = elapsedMs / 1000;
  const metrics = calculateMetrics(elapsedSec);
  const srcInfo = getActiveSourceInfo();

  const finalSec = Math.max(1, Math.round(elapsedSec * 10) / 10);
  const botFinalWpm = getBotAverageWpm(elapsedSec);
  if (
    state.samples.length === 0 ||
    Math.abs(state.samples[state.samples.length - 1].sec - finalSec) > 0.2
  ) {
    state.samples.push({ sec: finalSec, wpm: metrics.wpm, raw: metrics.raw, botWpm: botFinalWpm });
  }

  // Push final ghost event
  if (state.keystrokeLog.length > 0) {
    const lastEvt = state.keystrokeLog[state.keystrokeLog.length - 1];
    if (Math.round(elapsedMs) > lastEvt.t) {
      state.keystrokeLog.push({ t: Math.round(elapsedMs), idx: state.typed.length });
    }
  }

  const prevBest = getBestForDuration(state.duration);
  const isNewPb =
    !suddenDeathFailed &&
    metrics.wpm > 0 &&
    (!prevBest || metrics.wpm > prevBest.wpm || (metrics.wpm === prevBest.wpm && metrics.accuracy > prevBest.accuracy));

  // Save PB ghost replay keyed by duration + source
  const ghostKey = getRunGhostKey();
  const prevGhost = state.ghosts[ghostKey];
  let ghostSaved = false;
  if (
    !suddenDeathFailed &&
    metrics.wpm > 0 &&
    state.keystrokeLog.length >= 2 &&
    (!prevGhost || metrics.wpm > prevGhost.wpm || (metrics.wpm === prevGhost.wpm && metrics.accuracy > prevGhost.accuracy))
  ) {
    state.ghosts[ghostKey] = {
      wpm: metrics.wpm,
      accuracy: metrics.accuracy,
      elapsedMs: Math.round(elapsedMs),
      events: state.keystrokeLog,
      timestamp: Date.now(),
    };
    saveGhosts();
    ghostSaved = true;
  }

  const session = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    mode: state.mode,
    durationKey: state.duration,
    categoryLabel: srcInfo.label,
    elapsedSec: Math.round(elapsedSec * 10) / 10,
    targetWpm: state.targetWpm,
    wpm: metrics.wpm,
    raw: metrics.raw,
    accuracy: metrics.accuracy,
    consistency: metrics.consistency,
    suddenDeathFailed: Boolean(suddenDeathFailed),
    correct: metrics.correct,
    incorrect: metrics.incorrect,
    typed: metrics.typed,
    keystrokes: state.totalKeystrokes,
  };

  state.sessions.unshift(session);
  if (state.sessions.length > MAX_SESSIONS) {
    state.sessions = state.sessions.slice(0, MAX_SESSIONS);
  }
  saveSessions();

  arenaPanel.classList.add('hidden');
  resultsPanel.classList.remove('hidden');

  const botMeta = getPacerBotMeta(state.pacerBot);
  const modeLabel = state.duration === 'passage' ? 'Passage' : `${state.duration}s sprint`;
  const suddenLabel = state.suddenDeath ? ' · Sudden Death' : '';
  resultsMeta.textContent =
    state.pacerBot === 'off'
      ? `Racer · ${modeLabel} · ${srcInfo.label}${suddenLabel}`
      : `Racer · ${modeLabel} · ${srcInfo.label}${suddenLabel} · vs ${botMeta.label}`;

  if (state.pacerBot !== 'off') {
    const diffChars = Math.round(metrics.correct - pacerEngine.pos);
    resultsBotOutcome.classList.remove('hidden');
    if (diffChars > 2) {
      resultsBotOutcome.textContent = `Beat ${botMeta.short} (+${diffChars} chars)`;
    } else if (diffChars < -2) {
      resultsBotOutcome.textContent = `Behind ${botMeta.short} (${diffChars} chars)`;
    } else {
      resultsBotOutcome.textContent = `Photo finish vs ${botMeta.short}`;
    }
  } else {
    resultsBotOutcome.classList.add('hidden');
  }

  resultsSuddenNote.classList.toggle('hidden', !suddenDeathFailed);
  resultsPb.classList.toggle('hidden', !isNewPb);
  resultsGhostNote.classList.toggle('hidden', !ghostSaved);

  resWpm.textContent = String(metrics.wpm);
  resAcc.textContent = `${metrics.accuracy}%`;
  resRaw.textContent = String(metrics.raw);
  resChars.textContent = `${metrics.correct} / ${metrics.incorrect} / ${metrics.typed}`;
  resTime.textContent = `${session.elapsedSec}s`;
  resPace.textContent =
    state.pacerBot === 'off'
      ? `${state.targetWpm} wpm`
      : `${botMeta.short} (${botFinalWpm} wpm)`;
  resCons.textContent = metrics.consistency === null ? '—' : `${metrics.consistency}%`;
  resStreak.textContent = `${state.bestStreak} ${state.bestStreak === 1 ? 'word' : 'words'}`;
  resKeys.textContent = String(state.totalKeystrokes);

  if (isNewPb && !state.reduceMotion) {
    triggerConfettiBurst({
      colors: [
        getThemeVar('--accent', '#f5b041'),
        getThemeVar('--pacer', '#56a8f5'),
        getThemeVar('--ghost', '#4fd1a5'),
        getThemeVar('--text-primary', '#eef1f6'),
      ],
    });
  }

  saveAllKeyStats();
  renderResultChart(state.samples, state.targetWpm);
  if (heatmapSection) {
    heatmapSection.classList.toggle('hidden', !state.showHeatmap);
  }
  if (state.showHeatmap) {
    renderPostRaceHeatmap();
  }
  updateHud();
}

function renderPostRaceHeatmap() {
  renderKeyboardHeatmap(keyboardHeatmap, state.runKeyStats, state.heatmapMode);
  const weak = getWeakestKeys(state.runKeyStats, 5);
  if (weak.length === 0) {
    heatmapSummary.textContent = 'Clean run — hover any key to inspect speed and accuracy.';
  } else {
    const labelList = weak.map((w) => (w.key === ' ' ? 'Space' : w.key.toUpperCase())).join(', ');
    heatmapSummary.textContent = `Weakest keys this run: ${labelList}`;
  }
}

function startWeakKeyDrill() {
  // Prefer weakest keys from the just-completed run, else fall back to cumulative history
  let weak = getWeakestKeys(state.runKeyStats, 5);
  if (weak.length === 0) {
    weak = getWeakestKeys(state.allKeyStats, 5);
  }
  const drillText = generateWeakKeyDrill(weak, 34);
  state.adHocText = drillText;
  state.sharedTitle = '';
  state.activeSource = { type: 'adhoc', id: 'adhoc' };
  savePrefs();
  switchView('practice');
  resetTest({ generateNew: true, focusInput: true });
  if (weak.length > 0) {
    const labelList = weak.map((w) => w.key.toUpperCase()).join(', ');
    showFooterNote(`Targeted drill focusing on: ${labelList}`);
  } else {
    showFooterNote('Complete a race first to customize drills for your weakest keys.');
  }
}

// --- SVG Results Chart (Theme-Aware) ---
function renderResultChart(samples, targetWpm) {
  const wrapRect = resultChartWrap.getBoundingClientRect();
  const width = Math.max(320, Math.round(wrapRect.width || 600));
  const height = Math.max(160, Math.round(wrapRect.height || 185));
  resultChart.setAttribute('viewBox', `0 0 ${width} ${height}`);
  resultChart.setAttribute('preserveAspectRatio', 'xMidYMid meet');

  const accent = getThemeVar('--accent', '#f5b041');
  const pacer = getThemeVar('--pacer', '#56a8f5');
  const muted = getThemeVar('--text-muted', '#667085');
  const secondary = getThemeVar('--text-secondary', '#98a2b3');
  const border = getThemeVar('--border', 'rgba(255,255,255,0.08)');
  const bg = getThemeVar('--bg', '#13161c');

  const padLeft = 38;
  const padRight = 14;
  const padTop = 16;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const data =
    samples.length >= 2
      ? samples
      : [{ sec: 0, wpm: 0, raw: 0 }, ...(samples.length ? samples : [{ sec: 1, wpm: 0, raw: 0 }])];
  const maxSec = Math.max(1, data[data.length - 1].sec);
  const maxWpm = Math.max(
    40,
    targetWpm,
    ...data.map((d) => Math.max(d.wpm, d.raw, d.botWpm || 0))
  );
  const yMax = Math.ceil(maxWpm / 20) * 20;

  const xScale = (s) => padLeft + (s / maxSec) * plotW;
  const yScale = (v) => padTop + plotH - (v / yMax) * plotH;

  const wpmLine = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(d.sec).toFixed(1)} ${yScale(d.wpm).toFixed(1)}`)
    .join(' ');
  const rawLine = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(d.sec).toFixed(1)} ${yScale(d.raw).toFixed(1)}`)
    .join(' ');

  const hasBotCurve =
    state.pacerBot !== 'off' && data.some((d) => typeof d.botWpm === 'number' && d.botWpm > 0);
  const botLine = hasBotCurve
    ? data
        .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(d.sec).toFixed(1)} ${yScale(d.botWpm || 0).toFixed(1)}`)
        .join(' ')
    : '';

  const areaPath = `${wpmLine} L ${xScale(data[data.length - 1].sec).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${xScale(data[0].sec).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const gridLines = [0, 0.5, 1]
    .map((t) => {
      const y = yScale(yMax * t);
      const val = Math.round(yMax * t);
      return `
        <line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${width - padRight}" y2="${y.toFixed(1)}" stroke="${border}" stroke-width="1" />
        <text x="${padLeft - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="${muted}" font-size="11" font-family="JetBrains Mono, monospace">${val}</text>
      `;
    })
    .join('');

  const xTicks = 4;
  const xLabels = Array.from({ length: xTicks + 1 }, (_, i) => {
    const s = (maxSec / xTicks) * i;
    const x = xScale(s);
    return `<text x="${x.toFixed(1)}" y="${height - 6}" text-anchor="middle" fill="${muted}" font-size="11" font-family="JetBrains Mono, monospace">${Math.round(s)}s</text>`;
  }).join('');

  const paceY = yScale(targetWpm);
  const paceOverlay = hasBotCurve
    ? `<path d="${botLine}" fill="none" stroke="${pacer}" stroke-width="1.8" stroke-dasharray="5 5" opacity="0.82" />`
    : `<line x1="${padLeft}" y1="${paceY.toFixed(1)}" x2="${width - padRight}" y2="${paceY.toFixed(1)}" stroke="${pacer}" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.72" />`;

  const dots = data
    .map((d) => {
      const cx = xScale(d.sec);
      const cy = yScale(d.wpm);
      return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.5" fill="${accent}" stroke="${bg}" stroke-width="1.5" />`;
    })
    .join('');

  resultChart.innerHTML = `
    <defs>
      <linearGradient id="wpmAreaGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.28" />
        <stop offset="100%" stop-color="${accent}" stop-opacity="0.01" />
      </linearGradient>
    </defs>
    ${gridLines}
    ${paceOverlay}
    <path d="${areaPath}" fill="url(#wpmAreaGrad)" />
    <path d="${rawLine}" fill="none" stroke="${secondary}" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.55" />
    <path d="${wpmLine}" fill="none" stroke="${accent}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
    ${dots}
    ${xLabels}
  `;

  state.lastChartPoints = data.map((d) => ({
    ...d,
    xPct: xScale(d.sec) / width,
    yPct: yScale(d.wpm) / height,
  }));
}

resultChart.addEventListener('pointermove', (e) => {
  if (state.lastChartPoints.length === 0) return;
  const rect = resultChartWrap.getBoundingClientRect();
  const relX = (e.clientX - rect.left) / rect.width;
  let closest = state.lastChartPoints[0];
  let bestDist = Infinity;
  for (const pt of state.lastChartPoints) {
    const dist = Math.abs(pt.xPct - relX);
    if (dist < bestDist) {
      bestDist = dist;
      closest = pt;
    }
  }
  const botBit =
    state.pacerBot !== 'off' && typeof closest.botWpm === 'number'
      ? ` · bot ${closest.botWpm}`
      : '';
  chartTooltip.textContent = `${Math.round(closest.sec)}s · ${closest.wpm} wpm (raw ${closest.raw})${botBit}`;
  chartTooltip.style.left = `${closest.xPct * 100}%`;
  chartTooltip.style.top = `${closest.yPct * 100}%`;
  chartTooltip.classList.remove('hidden');
});

resultChart.addEventListener('pointerleave', () => {
  chartTooltip.classList.add('hidden');
});

function computeErrorFreeWordStreak() {
  const target = state.targetText;
  const typed = state.typed;
  const tLen = typed.length;
  if (tLen === 0) return 0;

  let streak = 0;
  let wordStart = 0;

  for (let i = 0; i <= tLen; i++) {
    const targetCh = i < target.length ? target[i] : '';
    const isDelimAtTarget = targetCh === ' ' || targetCh === '\n';
    const isEndOfText = i === target.length && tLen === target.length;

    if (isDelimAtTarget && i < tLen) {
      // Completed word [wordStart, i) followed by typed char at i
      const wordOk =
        i > wordStart &&
        typed[i] === targetCh &&
        target.slice(wordStart, i) === typed.slice(wordStart, i);
      if (wordOk) {
        streak++;
      } else {
        streak = 0;
      }
      wordStart = i + 1;
    } else if (isEndOfText) {
      const wordOk =
        i > wordStart &&
        target.slice(wordStart, i) === typed.slice(wordStart, i);
      if (wordOk) {
        streak++;
      } else {
        streak = 0;
      }
    }
  }

  return streak;
}

function updateStreakFromTyping() {
  const nextStreak = computeErrorFreeWordStreak();
  const increased = nextStreak > state.currentStreak;
  state.currentStreak = nextStreak;
  if (nextStreak > state.bestStreak) {
    state.bestStreak = nextStreak;
  }
  if (increased && nextStreak >= 2) {
    hudStreakWrap.classList.remove('streak-pop');
    // Restart subtle pop animation
    void hudStreakWrap.offsetWidth;
    hudStreakWrap.classList.add('streak-pop');
  }
}

function recordKeyStat(bucket, key, isCorrect, latencyMs) {
  if (!key) return;
  if (!bucket[key]) {
    bucket[key] = { hits: 0, misses: 0, totalMs: 0, latencyCount: 0 };
  }
  if (isCorrect) {
    bucket[key].hits++;
  } else {
    bucket[key].misses++;
  }
  if (latencyMs > 0) {
    bucket[key].totalMs += latencyMs;
    bucket[key].latencyCount++;
  }
}

// --- Input & Word Deletion ---
function applyTypedMutation(newTyped, { keystrokeChar = null } = {}) {
  if (state.finished || state.mode !== 'racer') return;

  const clamped = newTyped.slice(0, state.targetText.length);
  let suddenFail = false;

  if (keystrokeChar !== null && clamped.length > state.typed.length) {
    const idx = clamped.length - 1;
    const isCorrect = clamped[idx] === state.targetText[idx];
    const now = performance.now();
    const rawLatency = state.lastKeystrokeAt > 0 ? now - state.lastKeystrokeAt : 0;
    const latencyMs = rawLatency >= 20 && rawLatency <= 2000 ? rawLatency : 0;
    state.lastKeystrokeAt = now;

    if (latencyMs > 0) {
      state.intervals.push(latencyMs);
    }

    state.totalKeystrokes++;
    if (isCorrect) {
      state.correctKeystrokes++;
    } else if (state.suddenDeath) {
      suddenFail = true;
    }

    const targetKey = normalizeStatKey(state.targetText[idx]);
    recordKeyStat(state.runKeyStats, targetKey, isCorrect, latencyMs);
    recordKeyStat(state.allKeyStats, targetKey, isCorrect, latencyMs);
  }

  state.typed = clamped;
  typingInput.value = clamped;

  if (!state.started && state.typed.length > 0) {
    state.started = true;
    state.startTime = performance.now();
    state.keystrokeLog = [{ t: 0, idx: 0 }];
    setZenActive(true);
    startRacerLoop();
  }

  if (state.started) {
    recordGhostEvent(state.typed.length);
    setZenActive(true);
  }

  updateStreakFromTyping();
  syncCharClasses();
  maybeExtendSprintText();
  updateCaretPosition(state.typed.length);
  updateHud();

  if (suddenFail) {
    finishTest({ suddenDeathFailed: true });
    return;
  }

  if (!isTimedMode() && state.typed.length >= state.targetText.length) {
    finishTest();
  }
}

function deleteSingleChar() {
  if (state.typed.length === 0) return;
  applyTypedMutation(state.typed.slice(0, -1));
}

function deletePreviousWord() {
  if (state.typed.length === 0) return;
  let i = state.typed.length;
  while (i > 0 && (state.typed[i - 1] === ' ' || state.typed[i - 1] === '\n')) i--;
  while (i > 0 && state.typed[i - 1] !== ' ' && state.typed[i - 1] !== '\n') i--;
  applyTypedMutation(state.typed.slice(0, i));
}

function focusTypingInput() {
  if (state.mode !== 'racer' || state.view !== 'practice' || state.finished) return;
  typingInput.focus({ preventScroll: true });
  setFocusVisual(true);
}

function setFocusVisual(focused) {
  state.isFocused = focused;
  typingStage.classList.toggle('is-unfocused', !focused && state.mode === 'racer' && !state.finished);
}

// --- Tab + Enter Restart Coordination ---
function activateTabRestartHint() {
  setZenActive(false);
  state.tabPending = true;
  restartBtn.classList.add('tab-active');
  restartBtn.focus({ preventScroll: true });
  tabHint.textContent = 'Press Enter to restart';
  clearTimeout(state.tabTimerId);
  state.tabTimerId = setTimeout(clearTabPending, 3500);
}

function clearTabPending() {
  state.tabPending = false;
  restartBtn.classList.remove('tab-active');
  tabHint.textContent = '';
  clearTimeout(state.tabTimerId);
  state.tabTimerId = null;
}

// --- Keyboard Handling ---
typingStage.addEventListener('click', () => {
  clearTabPending();
  focusTypingInput();
});

typingInput.addEventListener('focus', () => {
  setFocusVisual(true);
});

typingInput.addEventListener('blur', () => {
  setTimeout(() => {
    const active = document.activeElement;
    if (active !== typingInput && active !== restartBtn) {
      setFocusVisual(false);
    }
  }, 60);
});

typingInput.addEventListener('input', () => {
  if (state.mode !== 'racer' || state.finished) return;
  const val = typingInput.value;
  if (val === state.typed) return;
  if (val.length > state.typed.length) {
    const added = val.slice(state.typed.length);
    for (let i = 0; i < added.length; i++) {
      if (state.finished) break;
      applyTypedMutation(state.typed + added[i], { keystrokeChar: added[i] });
    }
  } else {
    applyTypedMutation(val);
  }
});

document.addEventListener('keydown', (e) => {
  if (e.altKey && (e.key === 'f' || e.key === 'F')) {
    e.preventDefault();
    toggleFullscreen();
    return;
  }

  if (e.key === 'Escape') {
    if (iosInstallModal && !iosInstallModal.classList.contains('hidden')) {
      e.preventDefault();
      iosInstallModal.classList.add('hidden');
      return;
    }
    if (!racerOptionsMenu.classList.contains('hidden')) {
      e.preventDefault();
      closeOptionsMenu();
      return;
    }
    if (state.view !== 'practice') {
      e.preventDefault();
      switchView('practice');
      return;
    }
    if (state.tabPending) {
      e.preventDefault();
      clearTabPending();
      focusTypingInput();
      return;
    }
    if (state.started || state.finished) {
      e.preventDefault();
      resetTest({ generateNew: false, focusInput: true });
      return;
    }
  }

  const active = document.activeElement;
  const isEditingField =
    active === customTextEl ||
    active === customNameEl ||
    active === wpmInput ||
    active === settingsWpmInput;

  if (isEditingField) {
    if (e.key === 'Enter' && active === wpmInput) {
      e.preventDefault();
      wpmInput.blur();
      focusTypingInput();
    } else if (e.key === 'Enter' && active === settingsWpmInput) {
      e.preventDefault();
      settingsWpmInput.blur();
    }
    return;
  }

  if (state.view !== 'practice') return;

  if (state.finished) {
    if (e.key === 'Enter') {
      e.preventDefault();
      resetTest({ generateNew: isTimedMode(), focusInput: true });
    } else if (e.key === 'Tab') {
      e.preventDefault();
      resRestartBtn.focus();
      state.tabPending = true;
    }
    return;
  }

  if (e.key === 'Tab') {
    e.preventDefault();
    activateTabRestartHint();
    return;
  }

  if (e.key === 'Enter' && (state.tabPending || active === restartBtn)) {
    e.preventDefault();
    resetTest({ generateNew: isTimedMode(), focusInput: true });
    return;
  }

  if (state.mode !== 'racer') return;
  if (e.ctrlKey && e.key !== 'Backspace' && e.key.length === 1) return;
  if (e.metaKey && e.key !== 'Backspace' && e.key.length === 1) return;

  if (e.key === 'Enter' && state.isCodeMode) {
    e.preventDefault();
    clearTabPending();
    focusTypingInput();
    applyTypedMutation(state.typed + '\n', { keystrokeChar: '\n' });
    return;
  }

  if (e.key === 'Backspace') {
    e.preventDefault();
    clearTabPending();
    focusTypingInput();
    if (e.ctrlKey || e.metaKey || e.altKey) {
      deletePreviousWord();
    } else {
      deleteSingleChar();
    }
    return;
  }

  if (e.key.length === 1 && !e.altKey) {
    e.preventDefault();
    clearTabPending();
    focusTypingInput();
    applyTypedMutation(state.typed + e.key, { keystrokeChar: e.key });
  }
});

// --- Fullscreen Toggle ---
async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch {
    showFooterNote('Fullscreen is restricted by the browser frame.');
  }
}

function updateFullscreenButton() {
  const isFs = Boolean(document.fullscreenElement);
  fullscreenBtn.classList.toggle('is-fullscreen', isFs);
  fullscreenLabel.textContent = isFs ? 'Exit Fullscreen' : 'Fullscreen';
}

document.addEventListener('fullscreenchange', updateFullscreenButton);
fullscreenBtn.addEventListener('click', toggleFullscreen);

// --- View Switching ---
function switchView(viewName) {
  state.view = viewName;
  clearTabPending();
  closeOptionsMenu();
  setZenActive(false);

  navLinks.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });
  Object.entries(views).forEach(([key, el]) => {
    el.classList.toggle('active', key === viewName);
  });

  if (viewName === 'stats') {
    stopLoops();
    renderStatsView();
  } else if (viewName === 'custom') {
    stopLoops();
    loopCustomEl.checked = state.loopCustom;
    renderTextLibrary();
  } else if (viewName === 'settings') {
    stopLoops();
    resetPrefsConfirm.classList.add('hidden');
    resetPrefsBtn.classList.remove('hidden');
    syncSettingsUi();
  } else {
    if (state.mode === 'simulator') {
      resetTest({ generateNew: false, focusInput: false });
    } else if (!state.finished) {
      requestAnimationFrame(() => {
        updateCaretPosition(state.typed.length);
        updatePacerPosition(
          state.started ? (getElapsedSeconds() * state.targetWpm * 5) / 60 : 0
        );
        updateGhostPosition(getElapsedMs());
      });
      focusTypingInput();
    }
  }
}

navLinks.forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});

brandLink.addEventListener('click', (e) => {
  e.preventDefault();
  switchView('practice');
});

// --- Stats View Rendering ---
function renderStatsView() {
  clearConfirm.classList.add('hidden');
  clearStatsBtn.classList.remove('hidden');

  const durations = ['15', '20', '60', 'passage'];
  pbGrid.innerHTML = durations
    .map((key) => {
      const best = getBestForDuration(key);
      const label = key === 'passage' ? 'Passage' : `${key}s sprint`;
      if (!best) {
        return `
          <div class="pb-card">
            <div class="pb-card-mode">${label}</div>
            <div class="pb-card-wpm">—</div>
            <div class="pb-card-meta">No runs yet</div>
          </div>
        `;
      }
      return `
        <div class="pb-card">
          <div class="pb-card-mode">${label}</div>
          <div class="pb-card-wpm has-pb">${best.wpm}</div>
          <div class="pb-card-meta">${best.accuracy}% acc · raw ${best.raw}</div>
        </div>
      `;
    })
    .join('');

  const totalSessions = state.sessions.length;
  statTotalSessions.textContent = String(totalSessions);
  if (totalSessions > 0) {
    const avgWpm = Math.round(
      state.sessions.reduce((sum, s) => sum + s.wpm, 0) / totalSessions
    );
    const avgAcc = Math.round(
      state.sessions.reduce((sum, s) => sum + s.accuracy, 0) / totalSessions
    );
    const totalSec = state.sessions.reduce((sum, s) => sum + (s.elapsedSec || 0), 0);
    statAvgWpm.textContent = `${avgWpm}`;
    statAvgAcc.textContent = `${avgAcc}%`;
    statTotalTime.textContent = formatTimeTotal(totalSec);
  } else {
    statAvgWpm.textContent = '0';
    statAvgAcc.textContent = '0%';
    statTotalTime.textContent = '0s';
  }

  const filtered =
    state.historyFilter === 'all'
      ? state.sessions
      : state.sessions.filter((s) => String(s.durationKey) === state.historyFilter);

  if (filtered.length === 0) {
    historyTbody.innerHTML = '';
    historyEmpty.classList.remove('hidden');
  } else {
    historyEmpty.classList.add('hidden');
    historyTbody.innerHTML = filtered
      .slice(0, 50)
      .map(
        (s) => `
          <tr>
            <td>${formatDurationLabel(s.durationKey)}${s.suddenDeathFailed ? ' · SD' : ''}</td>
            <td>${escapeHtml(s.categoryLabel || 'Default')}</td>
            <td class="cell-wpm">${s.wpm}</td>
            <td class="cell-mono">${s.raw}</td>
            <td class="cell-mono">${s.accuracy}%</td>
            <td class="cell-mono">${typeof s.consistency === 'number' ? `${s.consistency}%` : '—'}</td>
            <td class="cell-mono">${s.correct} / ${s.incorrect}</td>
            <td>${s.elapsedSec}s</td>
            <td>${formatDateShort(s.timestamp)}</td>
          </tr>
        `
      )
      .join('');
  }
}

historyFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.historyFilter = btn.dataset.historyFilter;
    historyFilterBtns.forEach((b) =>
      b.classList.toggle('active', b.dataset.historyFilter === state.historyFilter)
    );
    renderStatsView();
  });
});

clearStatsBtn.addEventListener('click', () => {
  clearStatsBtn.classList.add('hidden');
  clearConfirm.classList.remove('hidden');
});

clearConfirmNo.addEventListener('click', () => {
  clearConfirm.classList.add('hidden');
  clearStatsBtn.classList.remove('hidden');
});

clearConfirmYes.addEventListener('click', () => {
  state.sessions = [];
  state.ghosts = {};
  state.allKeyStats = {};
  saveSessions();
  saveGhosts();
  saveAllKeyStats();
  renderStatsView();
  updateHud();
});

// --- Text Library & Saved Custom Texts ---
function resetEditorForm() {
  state.editingTextId = null;
  editorHeading.textContent = 'Add Custom Text';
  cancelEditBtn.classList.add('hidden');
  saveCustomBtn.textContent = 'Save to Library';
  customNameEl.value = '';
  customTextEl.value = '';
}

function renderTextLibrary() {
  // Built-in categories
  categoryGrid.innerHTML = BUILTIN_CATEGORIES.map((cat) => {
    const isActive =
      state.activeSource.type === 'builtin' && state.activeSource.id === cat.id;
    const countLabel =
      cat.id === 'default'
        ? `${cat.passages.length} passages + word sprint`
        : `${cat.passages.length} passages`;
    return `
      <button type="button" class="category-card${isActive ? ' active' : ''}" data-category-id="${cat.id}">
        <span class="category-card-title">${escapeHtml(cat.label)}</span>
        <span class="category-card-desc">${escapeHtml(cat.description)}</span>
        <span class="category-card-meta">${countLabel}</span>
      </button>
    `;
  }).join('');

  Array.from(categoryGrid.querySelectorAll('[data-category-id]')).forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = getCategoryById(btn.dataset.categoryId);
      state.activeSource = { type: 'builtin', id: cat.id };
      state.sharedTitle = '';
      if (cat.isCode && state.duration !== 'passage') {
        state.duration = 'passage';
        syncToolbarUi();
      }
      savePrefs();
      switchView('practice');
      resetTest({ generateNew: true, focusInput: true });
    });
  });

  // Saved custom texts
  savedCount.textContent = `${state.savedTexts.length} saved`;
  if (state.savedTexts.length === 0) {
    savedList.innerHTML = '';
    savedEmpty.classList.remove('hidden');
    return;
  }

  savedEmpty.classList.add('hidden');
  savedList.innerHTML = state.savedTexts
    .map((item) => {
      const isActive =
        state.activeSource.type === 'saved' && state.activeSource.id === item.id;
      const wc = countWords(item.text);
      return `
        <div class="saved-item${isActive ? ' active' : ''}">
          <div class="saved-item-main">
            <div class="saved-item-title">${escapeHtml(item.name)}</div>
            <div class="saved-item-preview">${escapeHtml(item.text)}</div>
            <div class="saved-item-meta">${wc} words · ${item.text.length} chars</div>
          </div>
          <div class="saved-item-actions">
            <button type="button" class="btn-secondary" data-use-id="${item.id}">Use</button>
            <button type="button" class="btn-text" data-share-id="${item.id}">Share</button>
            <button type="button" class="btn-text" data-edit-id="${item.id}">Edit</button>
            <button type="button" class="btn-text-danger" data-delete-id="${item.id}">Delete</button>
          </div>
        </div>
      `;
    })
    .join('');

  Array.from(savedList.querySelectorAll('[data-use-id]')).forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeSource = { type: 'saved', id: btn.dataset.useId };
      state.sharedTitle = '';
      state.loopCustom = loopCustomEl.checked;
      const saved = state.savedTexts.find((t) => t.id === btn.dataset.useId);
      if (saved && saved.text.includes('\n') && state.duration !== 'passage') {
        state.duration = 'passage';
        syncToolbarUi();
      }
      savePrefs();
      switchView('practice');
      resetTest({ generateNew: true, focusInput: true });
    });
  });

  Array.from(savedList.querySelectorAll('[data-share-id]')).forEach((btn) => {
    btn.addEventListener('click', async () => {
      const item = state.savedTexts.find((t) => t.id === btn.dataset.shareId);
      if (!item) return;
      const url = encodeShareUrl({
        text: item.text,
        title: item.name,
        duration: state.duration,
        isCode: item.text.includes('\n'),
      });
      const copied = await copyTextToClipboard(url);
      showEditorFeedback(
        copied
          ? `Share link copied for "${item.name}".`
          : 'Could not copy automatically. Please check browser clipboard permissions.'
      );
    });
  });

  Array.from(savedList.querySelectorAll('[data-edit-id]')).forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = state.savedTexts.find((t) => t.id === btn.dataset.editId);
      if (!item) return;
      state.editingTextId = item.id;
      editorHeading.textContent = `Edit "${item.name}"`;
      cancelEditBtn.classList.remove('hidden');
      saveCustomBtn.textContent = 'Update Text';
      customNameEl.value = item.name;
      customTextEl.value = item.text;
      customTextEl.focus();
    });
  });

  Array.from(savedList.querySelectorAll('[data-delete-id]')).forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.deleteId;
      state.savedTexts = state.savedTexts.filter((t) => t.id !== id);
      saveSavedTexts();
      if (state.activeSource.type === 'saved' && state.activeSource.id === id) {
        state.activeSource = { type: 'builtin', id: 'default' };
        savePrefs();
      }
      if (state.editingTextId === id) {
        resetEditorForm();
      }
      renderTextLibrary();
      updateHud();
    });
  });
}

function upsertCustomTextFromEditor() {
  const text = normalizeCustomTextInput(customTextEl.value);
  if (!text) {
    showEditorFeedback('Please enter or paste some text first.');
    customTextEl.focus();
    return null;
  }

  let name = customNameEl.value.trim();
  if (!name) {
    name = text.replace(/\n+/g, ' ').split(/\s+/).slice(0, 4).join(' ');
    if (name.length > 36) name = name.slice(0, 36).trim();
  }

  if (state.editingTextId) {
    const idx = state.savedTexts.findIndex((t) => t.id === state.editingTextId);
    if (idx >= 0) {
      state.savedTexts[idx] = {
        ...state.savedTexts[idx],
        name,
        text,
        updatedAt: Date.now(),
      };
      saveSavedTexts();
      return state.savedTexts[idx];
    }
  }

  const newItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    text,
    updatedAt: Date.now(),
  };
  state.savedTexts.unshift(newItem);
  saveSavedTexts();
  return newItem;
}

editorShareBtn.addEventListener('click', async () => {
  const text = normalizeCustomTextInput(customTextEl.value);
  if (!text) {
    showEditorFeedback('Enter or paste text above to generate a shareable link.');
    customTextEl.focus();
    return;
  }
  const url = encodeShareUrl({
    text,
    title: customNameEl.value.trim(),
    duration: state.duration,
    isCode: text.includes('\n'),
  });
  const copied = await copyTextToClipboard(url);
  showEditorFeedback(
    copied
      ? 'Share link copied to clipboard.'
      : 'Could not copy link automatically. Check clipboard permissions.'
  );
});

saveCustomBtn.addEventListener('click', () => {
  const item = upsertCustomTextFromEditor();
  if (!item) return;
  const wasEdit = Boolean(state.editingTextId);
  resetEditorForm();
  renderTextLibrary();
  showEditorFeedback(wasEdit ? `Updated "${item.name}".` : `Saved "${item.name}" to your library.`);
});

cancelEditBtn.addEventListener('click', () => {
  resetEditorForm();
});

applyCustomBtn.addEventListener('click', () => {
  const text = normalizeCustomTextInput(customTextEl.value);
  state.loopCustom = loopCustomEl.checked;
  if (!text) {
    savePrefs();
    switchView('practice');
    resetTest({ generateNew: true, focusInput: true });
    return;
  }

  state.sharedTitle = '';
  if (text.includes('\n') && state.duration !== 'passage') {
    state.duration = 'passage';
    syncToolbarUi();
  }

  // If the user gave it a name or is editing an existing item, save it too
  if (customNameEl.value.trim() || state.editingTextId) {
    const saved = upsertCustomTextFromEditor();
    if (saved) {
      state.activeSource = { type: 'saved', id: saved.id };
      resetEditorForm();
    }
  } else {
    state.adHocText = text;
    state.activeSource = { type: 'adhoc', id: 'adhoc' };
  }

  savePrefs();
  switchView('practice');
  resetTest({ generateNew: true, focusInput: true });
});

loopCustomEl.addEventListener('change', () => {
  state.loopCustom = loopCustomEl.checked;
  savePrefs();
  syncSettingsUi();
});

// --- Toolbar Controls ---
function syncToolbarUi() {
  modeButtons.forEach((b) => b.classList.toggle('active', b.dataset.mode === state.mode));
  durationButtons.forEach((b) =>
    b.classList.toggle('active', b.dataset.duration === state.duration)
  );
  wpmInput.value = String(state.targetWpm);
  zenToggle.classList.toggle('active', state.zenMode);
  zenToggle.setAttribute('aria-pressed', String(state.zenMode));
  ghostToggle.classList.toggle('active', state.ghostMode);
  ghostToggle.setAttribute('aria-pressed', String(state.ghostMode));
  const isRacer = state.mode === 'racer';
  racerOptionsDivider.classList.toggle('is-hidden-for-mode', !isRacer);
  racerOptionsPicker.classList.toggle('is-hidden-for-mode', !isRacer);
  if (!isRacer) {
    closeOptionsMenu();
  }

  suddenToggle.classList.toggle('active', state.suddenDeath);
  suddenToggle.setAttribute('aria-pressed', String(state.suddenDeath));

  const activeCount =
    (state.zenMode ? 1 : 0) +
    (state.ghostMode ? 1 : 0) +
    (state.suddenDeath ? 1 : 0);
  if (state.suddenDeath) {
    optionsActiveCount.textContent = 'SD';
    optionsActiveCount.classList.remove('hidden');
  } else if (activeCount > 0) {
    optionsActiveCount.textContent = String(activeCount);
    optionsActiveCount.classList.remove('hidden');
  } else {
    optionsActiveCount.classList.add('hidden');
  }

  syncSettingsUi();
}

function setSwitchEl(el, checked) {
  if (!el) return;
  el.setAttribute('aria-checked', String(Boolean(checked)));
}

function syncSettingsUi() {
  settingsWpmInput.value = String(state.targetWpm);
  settingsFontBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.fontSize === state.fontSize);
  });
  settingsCaretBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.caretStyle === state.caretStyle);
  });
  Array.from(settingsThemeGrid.querySelectorAll('.settings-theme-card')).forEach((btn) => {
    const isAct = btn.dataset.themeId === state.theme;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-checked', String(isAct));
  });
  Array.from(settingsBotGrid.querySelectorAll('.settings-bot-card')).forEach((btn) => {
    const isAct = btn.dataset.botId === state.pacerBot;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-checked', String(isAct));
  });
  setSwitchEl(setZenBtn, state.zenMode);
  setSwitchEl(setGhostBtn, state.ghostMode);
  setSwitchEl(setSuddenBtn, state.suddenDeath);
  setSwitchEl(setLoopBtn, state.loopCustom);
  setSwitchEl(setHudConsBtn, state.showHudConsistency);
  setSwitchEl(setHeatmapBtn, state.showHeatmap);
  setSwitchEl(setReduceMotionBtn, state.reduceMotion);
}

modeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.mode = btn.dataset.mode;
    savePrefs();
    syncToolbarUi();
    resetTest({ generateNew: false, focusInput: true });
  });
});

durationButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.duration = btn.dataset.duration;
    savePrefs();
    syncToolbarUi();
    resetTest({ generateNew: true, focusInput: true });
  });
});

function toggleZenMode(fromToolbar = false) {
  state.zenMode = !state.zenMode;
  savePrefs();
  syncToolbarUi();
  if (!state.zenMode) {
    setZenActive(false);
  } else if (state.started && state.mode === 'racer' && !state.finished) {
    setZenActive(true);
  }
  if (fromToolbar) focusTypingInput();
}

function toggleGhostMode(fromToolbar = false) {
  state.ghostMode = !state.ghostMode;
  savePrefs();
  syncToolbarUi();
  updateHud();
  updateGhostPosition(getElapsedMs());
  if (fromToolbar) focusTypingInput();
}

function toggleSuddenDeath(fromToolbar = false) {
  state.suddenDeath = !state.suddenDeath;
  savePrefs();
  syncToolbarUi();
  if (fromToolbar) {
    showFooterNote(
      state.suddenDeath
        ? 'Sudden Death enabled — one mistyped character ends the run.'
        : 'Sudden Death turned off.'
    );
    focusTypingInput();
  }
}

zenToggle.addEventListener('click', () => toggleZenMode(true));
ghostToggle.addEventListener('click', () => toggleGhostMode(true));
suddenToggle.addEventListener('click', () => toggleSuddenDeath(true));

setZenBtn.addEventListener('click', () => toggleZenMode(false));
setGhostBtn.addEventListener('click', () => toggleGhostMode(false));
setSuddenBtn.addEventListener('click', () => toggleSuddenDeath(false));
setLoopBtn.addEventListener('click', () => {
  state.loopCustom = !state.loopCustom;
  loopCustomEl.checked = state.loopCustom;
  savePrefs();
  syncSettingsUi();
});
setHudConsBtn.addEventListener('click', () => {
  state.showHudConsistency = !state.showHudConsistency;
  savePrefs();
  syncSettingsUi();
  updateHud();
});
setHeatmapBtn.addEventListener('click', () => {
  state.showHeatmap = !state.showHeatmap;
  savePrefs();
  applyWorkspaceAppearance();
  syncSettingsUi();
});
setReduceMotionBtn.addEventListener('click', () => {
  state.reduceMotion = !state.reduceMotion;
  savePrefs();
  applyWorkspaceAppearance();
  syncSettingsUi();
});

settingsFontBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.fontSize = btn.dataset.fontSize;
    savePrefs();
    applyWorkspaceAppearance();
    syncSettingsUi();
  });
});

settingsCaretBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.caretStyle = btn.dataset.caretStyle;
    savePrefs();
    applyWorkspaceAppearance();
    syncSettingsUi();
  });
});

settingsWpmInput.addEventListener('change', () => {
  state.targetWpm = clampWpm(settingsWpmInput.value);
  wpmInput.value = String(state.targetWpm);
  settingsWpmInput.value = String(state.targetWpm);
  pacerEngine.setTargetWpm(state.targetWpm);
  savePrefs();
});

settingsWpmInput.addEventListener('input', () => {
  const val = parseInt(settingsWpmInput.value, 10);
  if (!Number.isNaN(val) && val >= 10 && val <= 500) {
    state.targetWpm = val;
    wpmInput.value = String(val);
    pacerEngine.setTargetWpm(val);
    savePrefs();
  }
});

exportDataBtn.addEventListener('click', () => {
  const payload = {
    exportedAt: new Date().toISOString(),
    preferences: readJson(STORAGE_KEYS.prefs, {}),
    sessions: state.sessions,
    savedTexts: state.savedTexts,
    keyStats: state.allKeyStats,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `typeracer-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showSettingsFeedback('Exported local workspace backup as JSON.');
});

resetPrefsBtn.addEventListener('click', () => {
  resetPrefsBtn.classList.add('hidden');
  resetPrefsConfirm.classList.remove('hidden');
});

resetPrefsNo.addEventListener('click', () => {
  resetPrefsConfirm.classList.add('hidden');
  resetPrefsBtn.classList.remove('hidden');
});

resetPrefsYes.addEventListener('click', () => {
  const defaults = getDefaultPrefs();
  state.mode = defaults.mode;
  state.duration = defaults.duration;
  state.targetWpm = defaults.targetWpm;
  state.pacerBot = defaults.pacerBot;
  state.theme = defaults.theme;
  state.fontSize = defaults.fontSize;
  state.caretStyle = defaults.caretStyle;
  state.zenMode = defaults.zenMode;
  state.ghostMode = defaults.ghostMode;
  state.suddenDeath = defaults.suddenDeath;
  state.loopCustom = defaults.loopCustom;
  state.showHudConsistency = defaults.showHudConsistency;
  state.showHeatmap = defaults.showHeatmap;
  state.reduceMotion = defaults.reduceMotion;
  loopCustomEl.checked = state.loopCustom;

  applyTheme(state.theme);
  applyPacerBot(state.pacerBot);
  applyWorkspaceAppearance();
  syncToolbarUi();
  savePrefs();
  resetPrefsConfirm.classList.add('hidden');
  resetPrefsBtn.classList.remove('hidden');
  showSettingsFeedback('Workspace preferences restored to defaults.');
});

// --- AI Pacer Bot Picker (inside Racer Options & Settings) ---
function applyPacerBot(botId) {
  const safeId = isValidBot(botId) ? botId : 'metronome';
  state.pacerBot = safeId;
  pacerEngine.reset(safeId, state.targetWpm);
  savePrefs();

  Array.from(botMenu.querySelectorAll('.bot-option')).forEach((btn) => {
    const isAct = btn.dataset.botId === safeId;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-checked', String(isAct));
  });
  Array.from(settingsBotGrid.querySelectorAll('.settings-bot-card')).forEach((btn) => {
    const isAct = btn.dataset.botId === safeId;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-checked', String(isAct));
  });

  if (state.mode === 'racer') {
    updatePacerPosition(state.started ? pacerEngine.pos : 0);
  }
  updateHud();
}

function renderBotMenu() {
  botMenu.innerHTML = PACER_BOTS.map(
    (b) => `
      <button type="button" class="bot-option${b.id === state.pacerBot ? ' active' : ''}" role="radio" aria-checked="${b.id === state.pacerBot}" data-bot-id="${b.id}">
        <span class="bot-option-title">${b.label}</span>
        <span class="bot-option-desc">${b.description}</span>
      </button>
    `
  ).join('');

  Array.from(botMenu.querySelectorAll('.bot-option')).forEach((btn) => {
    btn.addEventListener('click', () => {
      applyPacerBot(btn.dataset.botId);
    });
  });

  settingsBotGrid.innerHTML = PACER_BOTS.map(
    (b) => `
      <button type="button" class="settings-bot-card${b.id === state.pacerBot ? ' active' : ''}" role="radio" aria-checked="${b.id === state.pacerBot}" data-bot-id="${b.id}">
        <span class="bot-option-title">${b.label}</span>
        <span class="bot-option-desc">${b.description}</span>
      </button>
    `
  ).join('');

  Array.from(settingsBotGrid.querySelectorAll('.settings-bot-card')).forEach((btn) => {
    btn.addEventListener('click', () => {
      applyPacerBot(btn.dataset.botId);
    });
  });
}

wpmInput.addEventListener('change', () => {
  state.targetWpm = clampWpm(wpmInput.value);
  wpmInput.value = String(state.targetWpm);
  settingsWpmInput.value = String(state.targetWpm);
  pacerEngine.setTargetWpm(state.targetWpm);
  savePrefs();
  if (state.mode === 'simulator') {
    resetTest({ generateNew: false, focusInput: false });
  }
});

wpmInput.addEventListener('input', () => {
  const val = parseInt(wpmInput.value, 10);
  if (!Number.isNaN(val) && val >= 10 && val <= 500) {
    state.targetWpm = val;
    settingsWpmInput.value = String(val);
    pacerEngine.setTargetWpm(val);
    savePrefs();
  }
});

restartBtn.addEventListener('click', () => {
  resetTest({ generateNew: false, focusInput: true });
});

nextTextBtn.addEventListener('click', () => {
  resetTest({ generateNew: true, focusInput: true });
});

resRestartBtn.addEventListener('click', () => {
  resetTest({ generateNew: false, focusInput: true });
});

resNextBtn.addEventListener('click', () => {
  resetTest({ generateNew: true, focusInput: true });
});

resDrillBtn.addEventListener('click', startWeakKeyDrill);
libraryDrillBtn.addEventListener('click', startWeakKeyDrill);

resShareBtn.addEventListener('click', async () => {
  const srcInfo = getActiveSourceInfo();
  const shareText = srcInfo.text || state.targetText;
  const url = encodeShareUrl({
    text: shareText,
    title: srcInfo.label,
    duration: state.duration,
    isCode: state.isCodeMode,
  });
  const copied = await copyTextToClipboard(url);
  showFooterNote(
    copied
      ? 'Share link copied to clipboard.'
      : 'Could not copy link automatically. Check clipboard permissions.'
  );
});

heatmapModeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.heatmapMode = btn.dataset.heatmapMode;
    heatmapModeBtns.forEach((b) =>
      b.classList.toggle('active', b.dataset.heatmapMode === state.heatmapMode)
    );
    renderKeyboardHeatmap(keyboardHeatmap, state.runKeyStats, state.heatmapMode);
  });
});

resStatsBtn.addEventListener('click', () => {
  switchView('stats');
});

// --- Resize & Font Load Repositioning ---
let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (state.view === 'practice') {
      if (state.finished) {
        renderResultChart(state.samples, state.targetWpm);
      } else {
        updateCaretPosition(
          state.mode === 'simulator' ? Math.floor(getSimulatorIndex()) : state.typed.length
        );
        if (state.mode === 'racer') {
          updatePacerPosition(
            state.started ? (getElapsedSeconds() * state.targetWpm * 5) / 60 : 0
          );
          updateGhostPosition(getElapsedMs());
        }
      }
    }
  }, 80);
});

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    if (state.view === 'practice' && !state.finished) {
      updateCaretPosition(state.typed.length);
      updatePacerPosition(0);
      updateGhostPosition(0);
    }
  });
}

// --- PWA Install Prompt, Offline Status & Service Worker ---
const installBtn = document.getElementById('install-btn');
const iosInstallModal = document.getElementById('ios-install-modal');
const iosInstallClose = document.getElementById('ios-install-close');
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
let deferredInstallPrompt = null;

function isStandalonePwa() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function isIosDevice() {
  return /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase());
}

function syncInstallButtonVisibility() {
  if (!installBtn) return;
  if (isStandalonePwa()) {
    installBtn.classList.add('hidden');
    return;
  }
  if (deferredInstallPrompt || isIosDevice()) {
    installBtn.classList.remove('hidden');
  } else {
    installBtn.classList.add('hidden');
  }
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  syncInstallButtonVisibility();
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  syncInstallButtonVisibility();
  showFooterNote('TypeRacer installed for offline use.');
});

if (installBtn) {
  installBtn.addEventListener('click', async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try {
        const { outcome } = await deferredInstallPrompt.userChoice;
        if (outcome === 'accepted') {
          deferredInstallPrompt = null;
        }
      } catch {
        // Ignore cancelled prompt
      }
      syncInstallButtonVisibility();
      return;
    }
    if (isIosDevice() && iosInstallModal) {
      iosInstallModal.classList.remove('hidden');
    }
  });
}

if (iosInstallClose && iosInstallModal) {
  iosInstallClose.addEventListener('click', () => {
    iosInstallModal.classList.add('hidden');
  });
  iosInstallModal.addEventListener('click', (e) => {
    if (e.target === iosInstallModal) {
      iosInstallModal.classList.add('hidden');
    }
  });
}

function updateOnlineNotice() {
  if (!navigator.onLine) {
    footerNote.textContent = 'Offline mode — running from cached files.';
  } else if (footerNote.textContent.startsWith('Offline mode')) {
    footerNote.textContent = '';
  }
}

window.addEventListener('online', updateOnlineNotice);
window.addEventListener('offline', updateOnlineNotice);

function syncThemeColorMeta() {
  if (!themeColorMeta) return;
  const bg = getThemeVar('--bg', '#13161c');
  themeColorMeta.setAttribute('content', bg);
}

// Keep browser toolbar theme-color matched when switching themes
const themeObserver = new MutationObserver(syncThemeColorMeta);
themeObserver.observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['data-theme'],
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js', { scope: './' })
      .catch(() => {
        // Silently skip in restricted preview environments
      });
  });
}

// --- Boot ---
const sharedPayload = decodeShareParams(window.location.search);
if (sharedPayload) {
  state.adHocText = sharedPayload.text;
  state.sharedTitle = sharedPayload.title || 'Shared Passage';
  state.activeSource = { type: 'adhoc', id: 'adhoc' };
  if (sharedPayload.duration) {
    state.duration = sharedPayload.duration;
  } else if (sharedPayload.isCode) {
    state.duration = 'passage';
  }
  savePrefs();
}

renderSettingsThemeGrid();
applyTheme(state.theme);
renderBotMenu();
applyPacerBot(state.pacerBot);
applyWorkspaceAppearance();
syncThemeColorMeta();
syncToolbarUi();
syncInstallButtonVisibility();
updateOnlineNotice();
loopCustomEl.checked = state.loopCustom;
resetTest({ generateNew: true, focusInput: true });

if (sharedPayload) {
  showFooterNote(`Loaded shared passage: "${state.sharedTitle}"`);
}
