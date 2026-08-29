// Procedural WebAudio sound effects for interactive book opening, closing, page turns, and clasps

let bookAudioCtx: AudioContext | null = null;

function getBookAudioCtx(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    if (!bookAudioCtx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        bookAudioCtx = new AudioCtx();
      }
    }
    if (bookAudioCtx && bookAudioCtx.state === 'suspended') {
      bookAudioCtx.resume().catch(() => {});
    }
    return bookAudioCtx;
  } catch (err) {
    console.warn('Book Audio Context init warning:', err);
    return null;
  }
}

/**
 * Sound of antique leather cover opening with brass clasp release
 */
export function playBookOpenSound(volume = 0.3) {
  const ctx = getBookAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  // 1. Clasp click (metallic snap)
  const clickOsc = ctx.createOscillator();
  const clickGain = ctx.createGain();
  clickOsc.type = 'triangle';
  clickOsc.frequency.setValueAtTime(1800, now);
  clickOsc.frequency.exponentialRampToValueAtTime(320, now + 0.06);

  clickGain.gain.setValueAtTime(volume * 0.5, now);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

  clickOsc.connect(clickGain);
  clickGain.connect(ctx.destination);
  clickOsc.start(now);
  clickOsc.stop(now + 0.08);

  // 2. Leather hinge creak / rustle (filtered white noise + low resonant tone)
  const bufferSize = ctx.sampleRate * 0.4;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1;
  }

  const whiteNoise = ctx.createBufferSource();
  whiteNoise.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(600, now + 0.05);
  filter.frequency.exponentialRampToValueAtTime(1200, now + 0.35);
  filter.Q.value = 3.0;

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.linearRampToValueAtTime(volume * 0.4, now + 0.1);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

  whiteNoise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);

  whiteNoise.start(now + 0.04);
  whiteNoise.stop(now + 0.4);
}

/**
 * Sound of heavy leather cover closing with brass latch locking
 */
export function playBookCloseSound(volume = 0.35) {
  const ctx = getBookAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  // 1. Soft heavy thud of cover closing
  const thudOsc = ctx.createOscillator();
  const thudGain = ctx.createGain();
  thudOsc.type = 'sine';
  thudOsc.frequency.setValueAtTime(140, now);
  thudOsc.frequency.exponentialRampToValueAtTime(45, now + 0.15);

  thudGain.gain.setValueAtTime(volume * 0.8, now);
  thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

  thudOsc.connect(thudGain);
  thudGain.connect(ctx.destination);
  thudOsc.start(now);
  thudOsc.stop(now + 0.2);

  // 2. Brass clasp latch click
  const latchOsc = ctx.createOscillator();
  const latchGain = ctx.createGain();
  latchOsc.type = 'square';
  latchOsc.frequency.setValueAtTime(1200, now + 0.08);
  latchOsc.frequency.exponentialRampToValueAtTime(400, now + 0.14);

  latchGain.gain.setValueAtTime(volume * 0.3, now + 0.08);
  latchGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

  latchOsc.connect(latchGain);
  latchGain.connect(ctx.destination);
  latchOsc.start(now + 0.08);
  latchOsc.stop(now + 0.16);
}

/**
 * Sound of crisp parchment / vellum page turning
 */
export function playPageTurnSound(volume = 0.28) {
  const ctx = getBookAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  const bufferSize = ctx.sampleRate * 0.3;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    output[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
  }

  const whiteNoise = ctx.createBufferSource();
  whiteNoise.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1200, now);
  filter.frequency.exponentialRampToValueAtTime(3200, now + 0.15);
  filter.frequency.exponentialRampToValueAtTime(800, now + 0.28);
  filter.Q.value = 1.8;

  const gainNode = ctx.createGain();
  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.linearRampToValueAtTime(volume, now + 0.06);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.29);

  whiteNoise.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(ctx.destination);

  whiteNoise.start(now);
  whiteNoise.stop(now + 0.3);
}

/**
 * Sound of silk ribbon bookmark movement
 */
export function playBookmarkRibbonSound(volume = 0.2) {
  const ctx = getBookAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(480, now);
  osc.frequency.linearRampToValueAtTime(720, now + 0.1);
  osc.frequency.linearRampToValueAtTime(360, now + 0.2);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume * 0.4, now + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.22);
}
