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
  'create', 'design', 'system', 'stream', 'window', 'screen', 'button', 'cursor', 'typing', 'sprint',
  'minute', 'second', 'record', 'target', 'result', 'better', 'faster', 'clean', 'direct', 'honest',
  'strong', 'gentle', 'active', 'ready', 'begin', 'finish', 'repeat', 'moment', 'change', 'future'
];

export const PASSAGE_PRESETS = {
  default: {
    label: 'Default Passage',
    text: DEFAULT_PASSAGE,
  },
  prose: {
    label: 'Practice Prose',
    text: 'Focus comes from rhythm rather than rushing. When your fingers find the home row without hesitation, accuracy rises naturally and speed follows close behind. Keep your shoulders relaxed, look ahead by two words, and let every keystroke land evenly.',
  },
  code: {
    label: 'Code Snippets',
    text: 'const wpm = Math.round((correct / 5) / elapsed); function reset() { return state.items.filter(x => x.ok).map(x => x.id); }',
  },
  numbers: {
    label: 'Numbers & Punctuation',
    text: 'In 2026, sprint targets climbed from 60 to 145 WPM (98.4% accuracy); 15s, 20s, and 60s runs track progress across 3,600 keystrokes.',
  },
};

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
