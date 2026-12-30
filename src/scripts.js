import {
  DEFAULT_PASSAGE,
  PASSAGE_PRESETS,
  generateSprintWords,
  buildRepeatedCustomText,
} from './words.js';

const STORAGE_KEYS = {
  sessions: 'typeracer_sessions_v1',
  prefs: 'typeracer_prefs_v1',
};

const MAX_SESSIONS = 100;

// --- DOM References ---
const navLinks = Array.from(document.querySelectorAll('.nav-link'));
const views = {
  practice: document.getElementById('view-practice'),
  stats: document.getElementById('view-stats'),
  custom: document.getElementById('view-custom'),
};
const brandLink = document.getElementById('brand-link');
const fullscreenBtn = document.getElementById('fullscreen-btn');
const fullscreenLabel = document.getElementById('fullscreen-label');
const footerNote = document.getElementById('footer-note');

const modeButtons = Array.from(document.querySelectorAll('[data-mode]'));
const durationButtons = Array.from(document.querySelectorAll('[data-duration]'));
const wpmInput = document.getElementById('wpm-input');

const arenaPanel = document.getElementById('arena-panel');
const hudTime = document.getElementById('hud-time');
const hudTimeLabel = document.getElementById('hud-time-label');
const hudWpm = document.getElementById('hud-wpm');
const hudAcc = document.getElementById('hud-acc');
const hudBest = document.getElementById('hud-best');
const hudLegend = document.getElementById('hud-legend');

const typingStage = document.getElementById('typing-stage');
const typingInput = document.getElementById('typing-input');
const textViewport = document.getElementById('text-viewport');
const textInner = document.getElementById('text-inner');
const wordsContainer = document.getElementById('words-container');
const caretEl = document.getElementById('caret');
const pacerEl = document.getElementById('pacer');
const progressFill = document.getElementById('progress-fill');
const restartBtn = document.getElementById('restart-btn');
const tabHint = document.getElementById('tab-hint');

const resultsPanel = document.getElementById('results-panel');
const resultsMeta = document.getElementById('results-meta');
const resultsPb = document.getElementById('results-pb');
const resWpm = document.getElementById('res-wpm');
const resAcc = document.getElementById('res-acc');
const resRaw = document.getElementById('res-raw');
const resChars = document.getElementById('res-chars');
const resTime = document.getElementById('res-time');
const resPace = document.getElementById('res-pace');
const resKeys = document.getElementById('res-keys');
const resultChart = document.getElementById('result-chart');
const resultChartWrap = document.getElementById('result-chart-wrap');
const chartTooltip = document.getElementById('chart-tooltip');
const resRestartBtn = document.getElementById('res-restart-btn');
const resNextBtn = document.getElementById('res-next-btn');
const resStatsBtn = document.getElementById('res-stats-btn');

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

const customTextEl = document.getElementById('custom-text');
const loopCustomEl = document.getElementById('loop-custom');
const presetButtons = Array.from(document.querySelectorAll('[data-preset]'));
const clearCustomBtn = document.getElementById('clear-custom-btn');
const applyCustomBtn = document.getElementById('apply-custom-btn');

// --- Persistence ---
function loadPrefs() {
  const defaults = {
    mode: 'racer',
    duration: '60',
    targetWpm: 80,
    customText: '',
    loopCustom: true,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.prefs);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      mode: parsed.mode === 'simulator' ? 'simulator' : 'racer',
      duration: ['15', '20', '60', 'passage'].includes(String(parsed.duration))
        ? String(parsed.duration)
        : '60',
      targetWpm: clampWpm(parsed.targetWpm),
      customText: typeof parsed.customText === 'string' ? parsed.customText : '',
      loopCustom: parsed.loopCustom !== false,
    };
  } catch {
    return defaults;
  }
}

function savePrefs() {
  try {
    localStorage.setItem(
      STORAGE_KEYS.prefs,
      JSON.stringify({
        mode: state.mode,
        duration: state.duration,
        targetWpm: state.targetWpm,
        customText: state.customText,
        loopCustom: state.loopCustom,
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

function loadSessions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.sessions);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSessions() {
  try {
    localStorage.setItem(STORAGE_KEYS.sessions, JSON.stringify(state.sessions));
  } catch {
    // Ignore storage quota errors
  }
}

function clampWpm(val) {
  const n = parseInt(val, 10);
  if (Number.isNaN(n)) return 80;
  return Math.min(500, Math.max(10, n));
}

// --- Application State ---
const initialPrefs = loadPrefs();
const state = {
  view: 'practice',
  mode: initialPrefs.mode,
  duration: initialPrefs.duration, // '15' | '20' | '60' | 'passage'
  targetWpm: initialPrefs.targetWpm,
  customText: initialPrefs.customText,
  loopCustom: initialPrefs.loopCustom,
  historyFilter: 'all',
  sessions: loadSessions(),

  targetText: '',
  typed: '',
  charSpans: [],
  started: false,
  finished: false,
  startTime: 0,
  rafId: null,
  hudTimerId: null,
  simRestartTimeout: null,
  lastSampleSec: 0,
  samples: [],
  totalKeystrokes: 0,
  correctKeystrokes: 0,
  lastChartPoints: [],
  tabPending: false,
  tabTimerId: null,
  isFocused: true,
  footerNoteTimer: null,
  scrollOffsetY: 0,
};

// --- Helpers ---
function showFooterNote(msg) {
  footerNote.textContent = msg;
  clearTimeout(state.footerNoteTimer);
  if (msg) {
    state.footerNoteTimer = setTimeout(() => {
      footerNote.textContent = '';
    }, 3000);
  }
}

function isTimedMode() {
  return state.duration !== 'passage';
}

function getDurationSeconds() {
  return isTimedMode() ? parseInt(state.duration, 10) : 0;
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

function getElapsedSeconds() {
  if (!state.started) return 0;
  return Math.max(0, (performance.now() - state.startTime) / 1000);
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
  return { wpm, raw, accuracy, correct, incorrect, typed };
}

// --- Text Building ---
function createInitialText() {
  const custom = state.customText.replace(/\s+/g, ' ').trim();
  if (isTimedMode()) {
    if (custom && state.loopCustom) {
      return buildRepeatedCustomText(custom, Math.max(450, getDurationSeconds() * 14));
    }
    if (custom && !state.loopCustom) {
      return custom;
    }
    const wordCount = state.duration === '60' ? 160 : 80;
    return generateSprintWords(wordCount);
  }
  return custom || DEFAULT_PASSAGE;
}

function appendWordsToDom(textSegment, startsWithSpace = false) {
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

  const custom = state.customText.replace(/\s+/g, ' ').trim();
  let extra = '';
  if (custom) {
    if (!state.loopCustom) return;
    extra = custom;
  } else {
    const lastSpace = state.targetText.lastIndexOf(' ');
    const lastWord = lastSpace >= 0 ? state.targetText.slice(lastSpace + 1) : '';
    extra = generateSprintWords(45, lastWord);
  }

  state.targetText += ' ' + extra;
  appendWordsToDom(extra, true);
}

// --- Smooth Gliding Caret & Pacer Geometry ---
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

  // If a space wrapped & collapsed at the end of a line, anchor to end of previous glyph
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
  const caretHeight = Math.max(22, Math.round(geo.height * 0.92));
  const yCenterOffset = (geo.height - caretHeight) / 2;

  caretEl.style.height = `${caretHeight}px`;
  caretEl.style.transform = `translate3d(${geo.x - 1}px, ${geo.y + yCenterOffset}px, 0)`;

  // Keep active line smoothly scrolled inside viewport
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
  if (state.mode !== 'racer' || state.charSpans.length === 0) {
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
    // Interpolate smoothly along the same line
    if (Math.abs(g2.y - g1.y) < g1.height * 0.5) {
      x = g1.x + (g2.x - g1.x) * frac;
      width = Math.max(10, g1.width + (g2.width - g1.width) * frac);
    }
  }

  pacerEl.style.width = `${width}px`;
  pacerEl.style.transform = `translate3d(${x}px, ${y + height - 2}px, 0)`;
}

// --- Rendering Characters ---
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
  } else {
    const metrics = calculateMetrics(getElapsedSeconds());
    hudWpm.textContent = String(metrics.wpm);
    hudAcc.textContent = `${metrics.accuracy}%`;
  }

  const best = getBestForDuration(state.duration);
  hudBest.textContent = best ? `${best.wpm}` : '—';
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
  if (state.hudTimerId !== null) {
    clearInterval(state.hudTimerId);
    state.hudTimerId = null;
  }
  if (state.simRestartTimeout !== null) {
    clearTimeout(state.simRestartTimeout);
    state.simRestartTimeout = null;
  }
}

function recordSampleIfNeeded(elapsedSec) {
  const sec = Math.floor(elapsedSec);
  if (sec <= state.lastSampleSec) return;
  const metrics = calculateMetrics(elapsedSec);
  for (let s = state.lastSampleSec + 1; s <= sec; s++) {
    state.samples.push({
      sec: s,
      wpm: metrics.wpm,
      raw: metrics.raw,
    });
  }
  state.lastSampleSec = sec;
}

function startRacerLoop() {
  stopLoops();
  caretEl.classList.remove('idle');

  const tick = () => {
    if (state.finished || state.mode !== 'racer') return;
    const elapsed = getElapsedSeconds();
    const pacePos = (elapsed * state.targetWpm * 5) / 60;
    updatePacerPosition(pacePos);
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

    // Update smooth caret directly to the gliding position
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

    caretEl.style.height = `${caretHeight}px`;
    caretEl.style.transform = `translate3d(${x - 1}px, ${y + yOffset}px, 0)`;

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

  state.started = false;
  state.finished = false;
  state.typed = '';
  state.startTime = 0;
  state.lastSampleSec = 0;
  state.samples = [];
  state.totalKeystrokes = 0;
  state.correctKeystrokes = 0;
  state.scrollOffsetY = 0;

  typingInput.value = '';
  textInner.style.transform = 'translate3d(0, 0, 0)';
  progressFill.style.transform = 'scaleX(0)';

  if (generateNew || !state.targetText) {
    state.targetText = createInitialText();
  }

  // Re-render spans
  wordsContainer.innerHTML = '';
  state.charSpans = [];
  appendWordsToDom(state.targetText, false);

  textViewport.classList.toggle('is-passage', !isTimedMode());
  hudLegend.classList.toggle('hidden', state.mode === 'simulator');
  arenaPanel.classList.remove('hidden');
  resultsPanel.classList.add('hidden');

  updateHud();
  caretEl.classList.remove('hidden-caret');

  if (state.mode === 'simulator') {
    typingStage.classList.remove('is-unfocused');
    pacerEl.classList.add('hidden-pacer');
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
    });
    if (focusInput && state.view === 'practice') {
      focusTypingInput();
    }
  }
}

function finishTest() {
  if (state.finished) return;
  state.finished = true;
  stopLoops();

  const elapsedSec = isTimedMode()
    ? getDurationSeconds()
    : Math.max(0.1, getElapsedSeconds());
  const metrics = calculateMetrics(elapsedSec);

  // Ensure final sample point is captured
  const finalSec = Math.max(1, Math.round(elapsedSec * 10) / 10);
  if (
    state.samples.length === 0 ||
    Math.abs(state.samples[state.samples.length - 1].sec - finalSec) > 0.2
  ) {
    state.samples.push({
      sec: finalSec,
      wpm: metrics.wpm,
      raw: metrics.raw,
    });
  }

  const prevBest = getBestForDuration(state.duration);
  const isNewPb =
    metrics.wpm > 0 &&
    (!prevBest || metrics.wpm > prevBest.wpm || (metrics.wpm === prevBest.wpm && metrics.accuracy > prevBest.accuracy));

  const session = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    mode: state.mode,
    durationKey: state.duration,
    elapsedSec: Math.round(elapsedSec * 10) / 10,
    targetWpm: state.targetWpm,
    wpm: metrics.wpm,
    raw: metrics.raw,
    accuracy: metrics.accuracy,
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

  // Populate Results UI
  arenaPanel.classList.add('hidden');
  resultsPanel.classList.remove('hidden');

  const modeLabel = state.duration === 'passage' ? 'Passage' : `${state.duration}s sprint`;
  resultsMeta.textContent = `Racer · ${modeLabel}`;
  resultsPb.classList.toggle('hidden', !isNewPb);

  resWpm.textContent = String(metrics.wpm);
  resAcc.textContent = `${metrics.accuracy}%`;
  resRaw.textContent = String(metrics.raw);
  resChars.textContent = `${metrics.correct} / ${metrics.incorrect} / ${metrics.typed}`;
  resTime.textContent = `${session.elapsedSec}s`;
  resPace.textContent = `${state.targetWpm} wpm`;
  resKeys.textContent = String(state.totalKeystrokes);

  renderResultChart(state.samples, state.targetWpm);
  updateHud();
}

// --- SVG Results Chart ---
function renderResultChart(samples, targetWpm) {
  const width = 600;
  const height = 180;
  const padLeft = 38;
  const padRight = 14;
  const padTop = 16;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const data = samples.length >= 2 ? samples : [{ sec: 0, wpm: 0, raw: 0 }, ...(samples.length ? samples : [{ sec: 1, wpm: 0, raw: 0 }])];
  const maxSec = Math.max(1, data[data.length - 1].sec);
  const maxWpm = Math.max(
    40,
    targetWpm,
    ...data.map((d) => Math.max(d.wpm, d.raw))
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

  const areaPath = `${wpmLine} L ${xScale(data[data.length - 1].sec).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${xScale(data[0].sec).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const gridLines = [0, 0.5, 1]
    .map((t) => {
      const y = yScale(yMax * t);
      const val = Math.round(yMax * t);
      return `
        <line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${width - padRight}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
        <text x="${padLeft - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#667085" font-size="11" font-family="JetBrains Mono, monospace">${val}</text>
      `;
    })
    .join('');

  const xTicks = 4;
  const xLabels = Array.from({ length: xTicks + 1 }, (_, i) => {
    const s = (maxSec / xTicks) * i;
    const x = xScale(s);
    return `<text x="${x.toFixed(1)}" y="${height - 6}" text-anchor="middle" fill="#667085" font-size="11" font-family="JetBrains Mono, monospace">${Math.round(s)}s</text>`;
  }).join('');

  const paceY = yScale(targetWpm);
  const paceLine = `<line x1="${padLeft}" y1="${paceY.toFixed(1)}" x2="${width - padRight}" y2="${paceY.toFixed(1)}" stroke="#56a8f5" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.7" />`;

  const dots = data
    .map((d, i) => {
      const cx = xScale(d.sec);
      const cy = yScale(d.wpm);
      return `<circle class="chart-dot" data-idx="${i}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.5" fill="#f5b041" stroke="#13161c" stroke-width="1.5" />`;
    })
    .join('');

  resultChart.innerHTML = `
    <defs>
      <linearGradient id="wpmAreaGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f5b041" stop-opacity="0.28" />
        <stop offset="100%" stop-color="#f5b041" stop-opacity="0.01" />
      </linearGradient>
    </defs>
    ${gridLines}
    ${paceLine}
    <path d="${areaPath}" fill="url(#wpmAreaGrad)" />
    <path d="${rawLine}" fill="none" stroke="#98a2b3" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.55" />
    <path d="${wpmLine}" fill="none" stroke="#f5b041" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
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
  chartTooltip.textContent = `${Math.round(closest.sec)}s · ${closest.wpm} wpm (raw ${closest.raw})`;
  chartTooltip.style.left = `${closest.xPct * 100}%`;
  chartTooltip.style.top = `${closest.yPct * 100}%`;
  chartTooltip.classList.remove('hidden');
});

resultChart.addEventListener('pointerleave', () => {
  chartTooltip.classList.add('hidden');
});

// --- Input & Word Deletion ---
function applyTypedMutation(newTyped, { keystrokeChar = null } = {}) {
  if (state.finished || state.mode !== 'racer') return;

  const clamped = newTyped.slice(0, state.targetText.length);
  if (keystrokeChar !== null && clamped.length > state.typed.length) {
    const idx = clamped.length - 1;
    state.totalKeystrokes++;
    if (clamped[idx] === state.targetText[idx]) {
      state.correctKeystrokes++;
    }
  }

  state.typed = clamped;
  typingInput.value = clamped;

  if (!state.started && state.typed.length > 0) {
    state.started = true;
    state.startTime = performance.now();
    startRacerLoop();
  }

  syncCharClasses();
  maybeExtendSprintText();
  updateCaretPosition(state.typed.length);
  updateHud();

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
  // Skip any trailing spaces first
  while (i > 0 && state.typed[i - 1] === ' ') {
    i--;
  }
  // Then delete back to the previous space or start
  while (i > 0 && state.typed[i - 1] !== ' ') {
    i--;
  }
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
  // Delay slightly so clicking restart or nav buttons doesn't flash blur
  setTimeout(() => {
    const active = document.activeElement;
    if (active !== typingInput && active !== restartBtn) {
      setFocusVisual(false);
    }
  }, 60);
});

// Fallback for mobile / IME / paste input
typingInput.addEventListener('input', () => {
  if (state.mode !== 'racer' || state.finished) return;
  const val = typingInput.value;
  if (val === state.typed) return;
  if (val.length > state.typed.length) {
    const added = val.slice(state.typed.length);
    for (let i = 0; i < added.length; i++) {
      applyTypedMutation(state.typed + added[i], { keystrokeChar: added[i] });
    }
  } else {
    applyTypedMutation(val);
  }
});

document.addEventListener('keydown', (e) => {
  // Alt + F toggles fullscreen anywhere
  if (e.altKey && (e.key === 'f' || e.key === 'F')) {
    e.preventDefault();
    toggleFullscreen();
    return;
  }

  // Escape closes overlay panels or resets current sprint
  if (e.key === 'Escape') {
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

  // Ignore typing shortcuts when editing inputs outside the typing arena
  const active = document.activeElement;
  const isEditingField =
    active === customTextEl ||
    active === wpmInput;

  if (isEditingField) {
    if (e.key === 'Enter' && active === wpmInput) {
      e.preventDefault();
      wpmInput.blur();
      focusTypingInput();
    }
    return;
  }

  // Only handle practice shortcuts in practice view
  if (state.view !== 'practice') return;

  // Results screen: Enter restarts immediately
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

  // Tab arms quick restart
  if (e.key === 'Tab') {
    e.preventDefault();
    activateTabRestartHint();
    return;
  }

  // Enter executes restart when Tab is pending or restart button focused
  if (e.key === 'Enter' && (state.tabPending || active === restartBtn)) {
    e.preventDefault();
    resetTest({ generateNew: isTimedMode(), focusInput: true });
    return;
  }

  // Racer typing capture
  if (state.mode !== 'racer') return;
  if (e.ctrlKey && e.key !== 'Backspace' && e.key.length === 1) return;
  if (e.metaKey && e.key !== 'Backspace' && e.key.length === 1) return;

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
    customTextEl.value = state.customText;
    loopCustomEl.checked = state.loopCustom;
    customTextEl.focus();
  } else {
    if (state.mode === 'simulator') {
      resetTest({ generateNew: false, focusInput: false });
    } else if (!state.finished) {
      requestAnimationFrame(() => {
        updateCaretPosition(state.typed.length);
        updatePacerPosition(
          state.started ? (getElapsedSeconds() * state.targetWpm * 5) / 60 : 0
        );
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

  // Personal Best cards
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

  // Overall averages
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

  // Filtered table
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
            <td>${formatDurationLabel(s.durationKey)}</td>
            <td class="cell-wpm">${s.wpm}</td>
            <td class="cell-mono">${s.raw}</td>
            <td class="cell-mono">${s.accuracy}%</td>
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
  saveSessions();
  renderStatsView();
  updateHud();
});

// --- Toolbar Controls ---
function syncToolbarUi() {
  modeButtons.forEach((b) => b.classList.toggle('active', b.dataset.mode === state.mode));
  durationButtons.forEach((b) =>
    b.classList.toggle('active', b.dataset.duration === state.duration)
  );
  wpmInput.value = String(state.targetWpm);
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

wpmInput.addEventListener('change', () => {
  state.targetWpm = clampWpm(wpmInput.value);
  wpmInput.value = String(state.targetWpm);
  savePrefs();
  if (state.mode === 'simulator') {
    resetTest({ generateNew: false, focusInput: false });
  }
});

wpmInput.addEventListener('input', () => {
  const val = parseInt(wpmInput.value, 10);
  if (!Number.isNaN(val) && val >= 10 && val <= 500) {
    state.targetWpm = val;
    savePrefs();
  }
});

restartBtn.addEventListener('click', () => {
  resetTest({ generateNew: false, focusInput: true });
});

resRestartBtn.addEventListener('click', () => {
  resetTest({ generateNew: false, focusInput: true });
});

resNextBtn.addEventListener('click', () => {
  resetTest({ generateNew: true, focusInput: true });
});

resStatsBtn.addEventListener('click', () => {
  switchView('stats');
});

// --- Custom Text Controls ---
presetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const preset = PASSAGE_PRESETS[btn.dataset.preset];
    if (!preset) return;
    customTextEl.value = preset.text;
    customTextEl.focus();
  });
});

clearCustomBtn.addEventListener('click', () => {
  customTextEl.value = '';
  customTextEl.focus();
});

applyCustomBtn.addEventListener('click', () => {
  state.customText = customTextEl.value;
  state.loopCustom = loopCustomEl.checked;
  savePrefs();
  switchView('practice');
  resetTest({ generateNew: true, focusInput: true });
});

// --- Window Resize & Font Load Repositioning ---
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
    }
  });
}

// --- Boot ---
syncToolbarUi();
customTextEl.value = state.customText;
loopCustomEl.checked = state.loopCustom;
resetTest({ generateNew: true, focusInput: true });
