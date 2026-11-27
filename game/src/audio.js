// Synthesised sound for Gobble Dash: no audio files, every effect is built
// from WebAudio oscillators, so the game stays fully offline and file-light.

export function createSound() {
  let context = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;

  // A cheerful little autumn jig, one note per step, looped while running.
  const MELODY = [523, 659, 784, 659, 587, 659, 698, 880, 784, 659, 587, 523, 0, 587, 659, 0];

  function ensureContext() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freq, duration, type, volume, when = 0, slideTo = 0) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function gobble() {
    // Two quick descending clucks, the turkey's signature sound.
    tone(320, 0.09, 'square', 0.12, 0, 180);
    tone(260, 0.09, 'square', 0.12, 0.11, 150);
    tone(300, 0.12, 'square', 0.10, 0.24, 170);
  }

  function jump() { tone(280, 0.16, 'sine', 0.14, 0, 620); }
  function pickup() { tone(880, 0.08, 'triangle', 0.14); tone(1318, 0.12, 'triangle', 0.12, 0.07); }
  function thud() { tone(140, 0.22, 'sawtooth', 0.18, 0, 60); }
  function spotted() {
    tone(196, 0.14, 'square', 0.16);
    tone(233, 0.14, 'square', 0.16, 0.13);
    tone(294, 0.2, 'square', 0.16, 0.26);
  }
  function hide() { tone(520, 0.2, 'sine', 0.1, 0, 240); }
  function dash() { tone(500, 0.18, 'sawtooth', 0.1, 0, 980); }
  function stageClear() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'triangle', 0.14, i * 0.11));
  }
  function escaped() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.22, 'triangle', 0.15, i * 0.13));
  }
  function caught() {
    [392, 370, 349, 311].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.14, i * 0.18));
  }

  function startMusic() {
    if (musicTimer) return;
    musicTimer = setInterval(() => {
      if (muted) return;
      const note = MELODY[musicStep % MELODY.length];
      if (note) tone(note, 0.16, 'triangle', 0.045);
      musicStep++;
    }, 170);
  }

  function stopMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  }

  return {
    unlock() { ensureContext(); },
    gobble, jump, pickup, thud, spotted, hide, dash, stageClear, escaped, caught,
    startMusic, stopMusic,
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
  };
}
