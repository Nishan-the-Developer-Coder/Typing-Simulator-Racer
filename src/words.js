export const DEFAULT_PASSAGE =
  'Touch typing builds muscle memory so you can type faster with fewer errors. The visual simulator demonstrates how much time you save over a year.';

export const COMMON_WORDS = [
  'the', 'be', 'of', 'and', 'a', 'to', 'in', 'he', 'have', 'it',
  'that', 'for', 'they', 'with', 'as', 'not', 'on', 'she', 'at', 'by',
  'this', 'we', 'you', 'do', 'but', 'from', 'or', 'which', 'one', 'would',
  'all', 'will', 'there', 'say', 'who', 'make', 'when', 'can', 'more', 'if',
  'no', 'man', 'out', 'other', 'so', 'what', 'time', 'up', 'go', 'about',
  'than', 'into', 'could', 'state', 'only', 'new', 'year', 'some', 'take', 'come',
  'these', 'know', 'see', 'use', 'get', 'like', 'then', 'first', 'any', 'work',
  'now', 'may', 'such', 'give', 'over', 'think', 'most', 'even', 'find', 'day',
  'also', 'after', 'way', 'many', 'must', 'look', 'before', 'great', 'back', 'through',
  'long', 'where', 'much', 'should', 'well', 'people', 'down', 'own', 'just', 'because',
  'good', 'each', 'those', 'feel', 'seem', 'how', 'high', 'too', 'place', 'little',
  'world', 'very', 'still', 'hand', 'old', 'life', 'tell', 'write', 'become', 'here',
  'show', 'house', 'both', 'between', 'need', 'mean', 'call', 'develop', 'under', 'last',
  'right', 'move', 'thing', 'school', 'never', 'same', 'another', 'begin', 'while', 'number',
  'part', 'turn', 'real', 'leave', 'might', 'want', 'point', 'form', 'child', 'few',
  'small', 'since', 'ask', 'late', 'home', 'large', 'person', 'end', 'open', 'follow',
  'during', 'present', 'without', 'again', 'hold', 'govern', 'around', 'head', 'word', 'play',
  'run', 'keep', 'next', 'sound', 'build', 'focus', 'speed', 'rhythm', 'clear', 'calm',
  'light', 'sharp', 'frame', 'craft', 'scale', 'track', 'flow', 'quick', 'smooth', 'steady',
  'enter', 'shift', 'space', 'type', 'press', 'letter', 'line', 'page', 'note', 'plan',
  'story', 'voice', 'power', 'quiet', 'bright', 'early', 'river', 'stone', 'cloud', 'forest',
  'bridge', 'market', 'garden', 'window', 'mirror', 'coffee', 'silver', 'copper', 'travel', 'simple',
  'modern', 'detail', 'signal', 'motion', 'memory', 'habit', 'skill', 'learn', 'teach', 'share',
  'create', 'design', 'system', 'stream', 'screen', 'button', 'cursor', 'typing', 'sprint',
  'minute', 'second', 'record', 'target', 'result', 'better', 'faster', 'clean', 'direct', 'honest',
  'strong', 'gentle', 'active', 'ready', 'begin', 'finish', 'repeat', 'moment', 'change', 'future'
];

export const BUILTIN_CATEGORIES = [
  {
    id: 'default',
    label: 'Default',
    description: 'Balanced prose passages and common words.',
    passages: [
      DEFAULT_PASSAGE,
      'Focus comes from rhythm rather than rushing. When your fingers find the home row without hesitation, accuracy rises naturally and speed follows close behind.',
      'Consistent daily practice trains your hands to move smoothly between frequent letter pairs. Slow down for unfamiliar words and keep every keystroke relaxed.',
    ],
  },
  {
    id: 'quotes',
    label: 'Quotes',
    description: 'Short, memorable lines on focus, craft, and learning.',
    passages: [
      'Simplicity is about subtracting the obvious and adding the meaningful. Good craft rarely announces itself; it simply feels effortless in the hands.',
      'We are what we repeatedly do. Excellence, then, is not an act, but a steady habit built one deliberate repetition at a time.',
      'Do not wait for inspiration to begin. Action creates momentum, and momentum sharpens both attention and judgment along the way.',
      'The details are not the details. They make the design, whether you are writing a clear paragraph or polishing a small interaction.',
    ],
  },
  {
    id: 'tech',
    label: 'Tech',
    description: 'Software engineering, web systems, and code snippets.',
    passages: [
      'const wpm = Math.round((correct / 5) / elapsed); function reset() { return state.items.filter(x => x.ok).map(x => x.id); }',
      'Distributed systems trade strict consistency for lower latency during network partitions. Caching hot reads at the edge trims response times from hundreds of milliseconds down to single digits.',
      'Clean APIs keep error handling predictable, avoid hidden global state, and document every boundary with clear input validation and typed responses.',
      'git checkout -b feat/ghost-replay && npm run build -- --mode production; verify bundle size, check zero warnings, then open a pull request.',
    ],
  },
  {
    id: 'numbers',
    label: 'Numbers',
    description: 'Dates, percentages, versions, and numerical sequences.',
    passages: [
      'In 2026, sprint targets climbed from 60 to 145 WPM with 98.4% accuracy across 15s, 20s, and 60s trials totaling 3,600 keystrokes.',
      'Invoice #48219 was dated 2026-11-04 for $1,284.50, reflecting a 12.5% discount on 18 units shipped to suite 402 before 17:30.',
      'Release v2.14.8 listens on port 3000 with a 250ms timeout, 64MB memory ceiling, and 99.95% uptime across 4 regions: 10.0.1.24 through 10.0.4.88.',
    ],
  },
  {
    id: 'punctuation',
    label: 'Punctuation',
    description: 'Dialogue, dashes, semicolons, quotes, and brackets.',
    passages: [
      '"Wait," she said, checking the log; "did we really save 1.4 seconds—or is the timer drifting?" Everyone leaned in, eyes narrowed.',
      'Keys to remember: posture (shoulders loose), rhythm (steady, not frantic), and eyes ahead! Never guess; trust what your fingers already know.',
      'Options [a, b, c] map cleanly to { fast: true, safe: true }; however, edge-cases—empty strings, extra spaces, trailing marks—still need checks.',
    ],
  },
  {
    id: 'code-js',
    label: 'JavaScript',
    isCode: true,
    description: 'Syntax-accurate JS functions, arrows, brackets, and indentation.',
    passages: [
      `export function debounce(fn, delay = 150) {\n  let timerId = null;\n  return (...args) => {\n    clearTimeout(timerId);\n    timerId = setTimeout(() => fn(...args), delay);\n  };\n}`,
      `const scores = items\n  .filter((item) => item.accuracy >= 95)\n  .map(({ id, wpm }) => ({ id, wpm: Math.round(wpm) }))\n  .sort((a, b) => b.wpm - a.wpm);`,
      `async function fetchJson(url) {\n  const res = await fetch(url);\n  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);\n  return await res.json();\n}`,
    ],
  },
  {
    id: 'code-py',
    label: 'Python',
    isCode: true,
    description: 'Clean Python functions, comprehensions, dicts, and indentation.',
    passages: [
      `def calculate_wpm(correct_chars: int, elapsed_sec: float) -> int:\n    if elapsed_sec <= 0:\n        return 0\n    minutes = elapsed_sec / 60.0\n    return round((correct_chars / 5.0) / minutes)`,
      `def group_by_key(rows, key):\n    buckets = {}\n    for row in rows:\n        bucket = buckets.setdefault(row[key], [])\n        bucket.append(row)\n    return buckets`,
      `squares = {n: n * n for n in range(1, 8) if n % 2 == 1}\nfor num, value in squares.items():\n    print(f"{num}^2 = {value}")`,
    ],
  },
  {
    id: 'code-html',
    label: 'HTML / CSS',
    isCode: true,
    description: 'Semantic markup, tags, attributes, CSS variables, and rules.',
    passages: [
      `<section class="card">\n  <h2 class="card-title">Sprint Stats</h2>\n  <p class="card-body">Track speed and rhythm.</p>\n  <button type="button" data-action="retry">Retry</button>\n</section>`,
      `:root {\n  --surface: #1a1e26;\n  --accent: #f5b041;\n}\n.btn-primary {\n  display: inline-flex;\n  gap: 8px;\n  padding: 10px 18px;\n  border-radius: 6px;\n}`,
      `<nav aria-label="Primary">\n  <a href="#practice" class="active">Practice</a>\n  <a href="#stats">Stats</a>\n  <a href="#library">Library</a>\n</nav>`,
    ],
  },
];

export const THEME_OPTIONS = [
  { id: 'default', label: 'Default', swatch: '#f5b041', bg: '#13161c' },
  { id: 'oled', label: 'OLED Pitch Black', swatch: '#60a5fa', bg: '#000000' },
  { id: 'dracula', label: 'Dracula', swatch: '#bd93f9', bg: '#282a36' },
  { id: 'nord', label: 'Nord', swatch: '#88c0d0', bg: '#2e3440' },
  { id: 'high-contrast', label: 'High Contrast', swatch: '#ffff00', bg: '#000000' },
];

export function getCategoryById(id) {
  return BUILTIN_CATEGORIES.find((cat) => cat.id === id) || BUILTIN_CATEGORIES[0];
}

export function pickCategoryPassage(categoryId, previousText = '') {
  const category = getCategoryById(categoryId);
  if (category.passages.length === 1) return category.passages[0];
  const candidates = category.passages.filter((p) => p !== previousText);
  const pool = candidates.length > 0 ? candidates : category.passages;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function generateSprintWords(count = 60, previousLastWord = '') {
  const words = [];
  let prev = previousLastWord;
  for (let i = 0; i < count; i++) {
    let pick = COMMON_WORDS[Math.floor(Math.random() * COMMON_WORDS.length)];
    let guard = 0;
    while (pick === prev && guard < 5) {
      pick = COMMON_WORDS[Math.floor(Math.random() * COMMON_WORDS.length)];
      guard++;
    }
    words.push(pick);
    prev = pick;
  }
  return words.join(' ');
}

export function buildRepeatedCustomText(customText, minLength = 420) {
  const clean = customText.replace(/\s+/g, ' ').trim();
  if (!clean) return generateSprintWords(75);
  let out = clean;
  while (out.length < minLength) {
    out += ' ' + clean;
  }
  return out;
}
