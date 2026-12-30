export const PACER_BOTS = [
  {
    id: 'metronome',
    label: 'Metronome',
    short: 'Metronome',
    description: 'Steady constant cadence at your target WPM.',
  },
  {
    id: 'human',
    label: 'Human',
    short: 'Human',
    description: 'Quick word bursts with natural pauses at punctuation.',
  },
  {
    id: 'rival',
    label: 'Rival',
    short: 'Rival',
    description: 'Rubber-bands to stay close—surges when you pull ahead.',
  },
  {
    id: 'off',
    label: 'Off',
    short: 'Off',
    description: 'Hide the target pace marker during races.',
  },
];

export function getPacerBotMeta(id) {
  return PACER_BOTS.find((b) => b.id === id) || PACER_BOTS[0];
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export class PacerBotEngine {
  constructor(botId = 'metronome', targetWpm = 80) {
    this.reset(botId, targetWpm);
  }

  reset(botId = this.botId, targetWpm = this.targetWpm) {
    this.botId = PACER_BOTS.some((b) => b.id === botId) ? botId : 'metronome';
    this.targetWpm = Math.max(10, Math.min(500, targetWpm || 80));
    this.pos = 0;
    this.lastCharIdx = -1;
    this.pauseRemaining = 0;
    this.burstRemaining = 0.9 + Math.random() * 0.7;
    this.burstMult = 1.2;
    this.rivalMult = 1.0;
    this.phase = Math.random() * Math.PI * 2;
    this.currentInstantWpm = this.botId === 'off' ? 0 : this.targetWpm;
    this.lastStateLabel = '';
  }

  setTargetWpm(wpm) {
    this.targetWpm = Math.max(10, Math.min(500, wpm || 80));
  }

  /**
   * Advances the bot by dtSec and returns its new fractional character index.
   */
  step(dtSec, { elapsedSec, targetText, userCorrectChars }) {
    if (this.botId === 'off') {
      this.currentInstantWpm = 0;
      this.lastStateLabel = '';
      return 0;
    }

    const dt = clamp(dtSec, 0, 0.1);
    const maxPos = targetText.length;
    const baseCps = (this.targetWpm * 5) / 60;

    if (this.pos >= maxPos) {
      this.pos = maxPos;
      this.currentInstantWpm = 0;
      this.lastStateLabel = 'Finished';
      return this.pos;
    }

    if (this.botId === 'metronome') {
      this.pos = Math.min(maxPos, this.pos + baseCps * dt);
      this.currentInstantWpm = this.targetWpm;
      this.lastStateLabel = 'Steady';
      return this.pos;
    }

    if (this.botId === 'human') {
      // Natural pause handling at spaces / punctuation
      if (this.pauseRemaining > 0) {
        this.pauseRemaining = Math.max(0, this.pauseRemaining - dt);
        this.currentInstantWpm = 0;
        this.lastStateLabel = 'Pause';
        return this.pos;
      }

      this.burstRemaining -= dt;
      if (this.burstRemaining <= 0) {
        // Alternate slightly between brisk word bursts and steadier recovery
        this.burstMult = 1.12 + Math.random() * 0.34;
        this.burstRemaining = 0.55 + Math.random() * 1.15;
      }

      const cps = baseCps * this.burstMult;
      this.pos = Math.min(maxPos, this.pos + cps * dt);
      this.currentInstantWpm = Math.round((cps * 60) / 5);
      this.lastStateLabel = this.burstMult > 1.28 ? 'Burst' : 'Typing';

      const charIdx = Math.floor(this.pos);
      if (charIdx > this.lastCharIdx && charIdx < maxPos) {
        this.lastCharIdx = charIdx;
        const prevChar = charIdx > 0 ? targetText[charIdx - 1] : '';
        // Scale pause durations gently relative to target WPM so 180 WPM pauses stay crisp
        const tempoScale = clamp(80 / this.targetWpm, 0.32, 1.5);
        if (/[.!?]/.test(prevChar)) {
          this.pauseRemaining = (0.19 + Math.random() * 0.17) * tempoScale;
        } else if (/[,;:—\-)]/.test(prevChar)) {
          this.pauseRemaining = (0.11 + Math.random() * 0.1) * tempoScale;
        } else if (prevChar === ' ' && Math.random() < 0.34) {
          this.pauseRemaining = (0.045 + Math.random() * 0.085) * tempoScale;
        }
      }
      return this.pos;
    }

    if (this.botId === 'rival') {
      const gapChars = userCorrectChars - this.pos;
      const gapRatio = clamp(gapChars / 18, -1, 1);
      // Slight gentle wave so the rival feels alive even when tied
      const wave = Math.sin(elapsedSec * 1.7 + this.phase) * 0.04;
      const desiredMult = clamp(1 + gapRatio * 0.36 + wave, 0.65, 1.4);

      const lerpAlpha = clamp(dt * 2.8, 0, 1);
      this.rivalMult += (desiredMult - this.rivalMult) * lerpAlpha;

      const cps = baseCps * this.rivalMult;
      this.pos = Math.min(maxPos, this.pos + cps * dt);
      this.currentInstantWpm = Math.round((cps * 60) / 5);

      if (this.rivalMult >= 1.12) this.lastStateLabel = 'Surging';
      else if (this.rivalMult <= 0.88) this.lastStateLabel = 'Easing';
      else this.lastStateLabel = 'Matched';
      return this.pos;
    }

    return this.pos;
  }
}
