import { COMMON_WORDS } from './words.js';

export const QWERTY_ROWS = [
  [
    { key: 'q', label: 'Q' },
    { key: 'w', label: 'W' },
    { key: 'e', label: 'E' },
    { key: 'r', label: 'R' },
    { key: 't', label: 'T' },
    { key: 'y', label: 'Y' },
    { key: 'u', label: 'U' },
    { key: 'i', label: 'I' },
    { key: 'o', label: 'O' },
    { key: 'p', label: 'P' },
  ],
  [
    { key: 'a', label: 'A' },
    { key: 's', label: 'S' },
    { key: 'd', label: 'D' },
    { key: 'f', label: 'F' },
    { key: 'g', label: 'G' },
    { key: 'h', label: 'H' },
    { key: 'j', label: 'J' },
    { key: 'k', label: 'K' },
    { key: 'l', label: 'L' },
    { key: ';', label: ';' },
  ],
  [
    { key: 'z', label: 'Z' },
    { key: 'x', label: 'X' },
    { key: 'c', label: 'C' },
    { key: 'v', label: 'V' },
    { key: 'b', label: 'B' },
    { key: 'n', label: 'N' },
    { key: 'm', label: 'M' },
    { key: ',', label: ',' },
    { key: '.', label: '.' },
  ],
  [{ key: ' ', label: 'Space', wide: true }],
];

// Supplemental words containing less-common letters so drills always stay rich
const EXTRA_DRILL_WORDS = {
  j: ['just', 'jump', 'join', 'judge', 'journal', 'enjoy', 'major', 'object', 'project', 'adjust'],
  k: ['keep', 'kind', 'know', 'key', 'keyboard', 'quick', 'track', 'spark', 'speak', 'broken'],
  q: ['quick', 'quiet', 'quite', 'query', 'equal', 'square', 'request', 'quality', 'require', 'quote'],
  v: ['very', 'view', 'voice', 'value', 'even', 'over', 'never', 'river', 'silver', 'active'],
  x: ['next', 'text', 'exact', 'index', 'fixed', 'extra', 'relax', 'pixel', 'export', 'syntax'],
  z: ['zero', 'zone', 'size', 'jazz', 'freeze', 'breeze', 'puzzle', 'horizon', 'organize', 'analyze'],
  b: ['build', 'back', 'both', 'bright', 'bridge', 'habit', 'number', 'become', 'balance', 'button'],
  p: ['pace', 'page', 'plan', 'press', 'point', 'power', 'copper', 'simple', 'sprint', 'repeat'],
  w: ['way', 'well', 'word', 'work', 'write', 'world', 'window', 'swift', 'shadow', 'answer'],
  y: ['year', 'your', 'only', 'very', 'rhythm', 'typing', 'steady', 'memory', 'system', 'energy'],
  ';': ['fast;', 'flow;', 'next;', 'done;', 'calm;', 'plan;'],
  ',': ['calm,', 'quick,', 'steady,', 'clear,', 'focus,', 'clean,'],
  '.': ['done.', 'flow.', 'calm.', 'sharp.', 'clear.', 'next.'],
};

export function normalizeStatKey(ch) {
  if (!ch || typeof ch !== 'string') return '';
  if (ch === ' ') return ' ';
  return ch.toLowerCase();
}

export function getKeyMetrics(entry) {
  if (!entry) return null;
  const attempts = (entry.hits || 0) + (entry.misses || 0);
  if (attempts === 0) return null;
  const errorRate = (entry.misses || 0) / attempts;
  const avgMs = entry.latencyCount > 0 ? entry.totalMs / entry.latencyCount : 0;
  return {
    attempts,
    hits: entry.hits || 0,
    misses: entry.misses || 0,
    errorRate,
    accuracyPct: Math.round((1 - errorRate) * 100),
    avgMs: Math.round(avgMs),
  };
}

/**
 * Ranks weakest keys combining error frequency and average keystroke latency.
 */
export function getWeakestKeys(keyStats, limit = 5) {
  const scored = [];
  for (const [k, raw] of Object.entries(keyStats || {})) {
    if (!k || (k === ' ' && limit <= 5)) continue;
    // Focus drills primarily on letter/punctuation keys that actually exist
    if (!/^[a-z0-9,.;:'"\-?!]$/.test(k)) continue;
    const m = getKeyMetrics(raw);
    if (!m || m.attempts < 1) continue;

    // Prioritize missed keys first, then slower-than-baseline latency
    const latencyPenalty = m.avgMs > 130 ? (m.avgMs - 130) / 14 : 0;
    const score = m.errorRate * 100 + latencyPenalty;
    if (score > 0.5 || m.misses > 0) {
      scored.push({ key: k, score, ...m });
    }
  }

  scored.sort((a, b) => b.score - a.score || b.misses - a.misses || b.avgMs - a.avgMs);
  return scored.slice(0, limit);
}

/**
 * Builds a natural typing drill paragraph emphasizing the given weak keys.
 */
export function generateWeakKeyDrill(weakKeys, wordCount = 34) {
  const keys = (weakKeys || [])
    .map((item) => (typeof item === 'string' ? item : item.key))
    .filter(Boolean);

  if (keys.length === 0) {
    return 'Steady accuracy builds effortless speed. Keep practicing your rhythm and return here once you have completed a race to target specific keys.';
  }

  const candidateSet = new Set();
  for (const k of keys) {
    const extras = EXTRA_DRILL_WORDS[k];
    if (extras) {
      extras.forEach((w) => candidateSet.add(w));
    }
    for (const w of COMMON_WORDS) {
      if (w.toLowerCase().includes(k)) {
        candidateSet.add(w);
      }
    }
  }

  const pool = Array.from(candidateSet);
  // Rank words by how many weak keys they hit so drills stay laser-focused
  const weighted = [];
  for (const w of pool) {
    let hits = 0;
    const lower = w.toLowerCase();
    for (const k of keys) {
      if (lower.includes(k)) hits++;
    }
    const copies = Math.min(4, Math.max(1, hits));
    for (let i = 0; i < copies; i++) weighted.push(w);
  }

  if (weighted.length === 0) {
    return COMMON_WORDS.slice(0, wordCount).join(' ');
  }

  const chosen = [];
  let prev = '';
  for (let i = 0; i < wordCount; i++) {
    let pick = weighted[Math.floor(Math.random() * weighted.length)];
    let guard = 0;
    while (pick === prev && guard < 6) {
      pick = weighted[Math.floor(Math.random() * weighted.length)];
      guard++;
    }
    chosen.push(pick);
    prev = pick;
  }

  // Capitalize first word gently for a pleasant paragraph cadence
  const sentence = chosen.join(' ');
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}

/**
 * Returns subtle visual heat classification ('none' | 'fast' | 'mid' | 'slow' | 'error').
 */
function classifyKeyHeat(metrics, viewMode, minMs, maxMs) {
  if (!metrics) return { level: 'none', intensity: 0 };

  if (viewMode === 'errors') {
    if (metrics.misses === 0) return { level: 'fast', intensity: 0.35 };
    const ratio = Math.min(1, metrics.errorRate * 2.4);
    if (ratio >= 0.45) return { level: 'error', intensity: Math.max(0.45, ratio) };
    return { level: 'mid', intensity: Math.max(0.35, ratio) };
  }

  if (viewMode === 'speed') {
    if (metrics.avgMs <= 0) return { level: 'none', intensity: 0 };
    const span = Math.max(80, maxMs - minMs);
    const norm = Math.min(1, Math.max(0, (metrics.avgMs - minMs) / span));
    if (norm <= 0.35) return { level: 'fast', intensity: 0.38 };
    if (norm <= 0.7) return { level: 'mid', intensity: 0.35 + (norm - 0.35) * 0.9 };
    return { level: 'slow', intensity: 0.45 + (norm - 0.7) * 1.1 };
  }

  // Combined mode: errors dominate visually, then latency
  if (metrics.errorRate >= 0.2 || metrics.misses >= 2) {
    return { level: 'error', intensity: Math.min(1, 0.42 + metrics.errorRate) };
  }
  if (metrics.misses === 1 || (metrics.avgMs > 0 && metrics.avgMs >= minMs + (maxMs - minMs) * 0.65 && maxMs - minMs > 60)) {
    return { level: 'mid', intensity: 0.55 };
  }
  return { level: 'fast', intensity: 0.42 };
}

export function renderKeyboardHeatmap(container, keyStats, viewMode = 'combined') {
  if (!container) return;

  const avgList = [];
  for (const row of QWERTY_ROWS) {
    for (const def of row) {
      const m = getKeyMetrics(keyStats[def.key]);
      if (m && m.avgMs > 0) avgList.push(m.avgMs);
    }
  }
  const minMs = avgList.length > 0 ? Math.min(...avgList) : 90;
  const maxMs = avgList.length > 0 ? Math.max(...avgList) : 280;

  container.innerHTML = QWERTY_ROWS.map((row, rowIdx) => {
    const keysHtml = row
      .map((def) => {
        const m = getKeyMetrics(keyStats[def.key]);
        const { level, intensity } = classifyKeyHeat(m, viewMode, minMs, maxMs);
        const classes = ['hm-key', `hm-${level}`];
        if (def.wide) classes.push('hm-wide');

        let sub = '';
        if (m) {
          if (viewMode === 'errors') {
            sub = m.misses > 0 ? `${Math.round(m.errorRate * 100)}%` : '0%';
          } else if (viewMode === 'speed') {
            sub = m.avgMs > 0 ? `${m.avgMs}` : '—';
          } else {
            sub = m.misses > 0 ? `${m.misses}×` : m.avgMs > 0 ? `${m.avgMs}` : '';
          }
        }

        const title = m
          ? `${def.label === ' ' ? 'Space' : def.label}: ${m.avgMs}ms avg · ${m.accuracyPct}% acc (${m.hits} ok, ${m.misses} miss)`
          : `${def.label}: not typed`;

        const alphaStyle = level === 'none' ? '' : ` style="--heat-alpha: ${intensity.toFixed(2)}"`;
        return `
          <div class="${classes.join(' ')}" title="${title}" aria-label="${title}"${alphaStyle}>
            <span class="hm-key-label">${def.label}</span>
            ${sub ? `<span class="hm-key-sub">${sub}</span>` : ''}
          </div>
        `;
      })
      .join('');

    return `<div class="hm-row hm-row-${rowIdx}">${keysHtml}</div>`;
  }).join('');
}
