// ============================================================================
// Web Audio API Portal & Vatican Sound Engine
// Synthesizes dynamic dimensional portal warps, crystalline chimes, 
// Gregorian cathedral ambient resonance, and archival tactile acoustics.
// ============================================================================

let audioCtx: AudioContext | null = null;
let ambientGregorianNodes: { oscs: OscillatorNode[]; gain: GainNode } | null = null;

export function getPortalAudioContext(): AudioContext | null {
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch (e) {
    console.warn('Web Audio API not initialized:', e);
    return null;
  }
}

/**
 * Toggle ancient Vatican cathedral / monastic ambient drone soundscape
 */
export function toggleVaticanAtmosphereSound(enable: boolean, volume = 0.15) {
  const ctx = getPortalAudioContext();
  if (!ctx) return;

  if (!enable) {
    if (ambientGregorianNodes) {
      try {
        const now = ctx.currentTime;
        ambientGregorianNodes.gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
        setTimeout(() => {
          ambientGregorianNodes?.oscs.forEach((osc) => {
            try {
              osc.stop();
              osc.disconnect();
            } catch (e) {}
          });
          ambientGregorianNodes = null;
        }, 1600);
      } catch (e) {}
    }
    return;
  }

  // If already active, don't duplicate
  if (ambientGregorianNodes) return;

  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.linearRampToValueAtTime(volume, now + 2.0);

  // Sacred harmonic frequencies (Root D2 = 73.4Hz, 110Hz A2, 146.8Hz D3, 220Hz A3, 293.6Hz D4, 440Hz A4)
  const freqs = [73.4, 110.0, 146.8, 220.0, 293.66, 440.0];
  const oscs: OscillatorNode[] = [];

  // Lowpass cathedral acoustic chamber filter
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(450, now);
  filter.Q.setValueAtTime(2.5, now);

  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    const subGain = ctx.createGain();

    osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(f, now);

    // Subtle pitch drift for natural monastic vocal / pipe organ chorale feel
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.15 + idx * 0.05, now);
    lfoGain.gain.setValueAtTime(0.8, now);
    lfo.connect(osc.frequency);
    lfo.start(now);

    subGain.gain.setValueAtTime(0.08 / (idx + 1), now);
    osc.connect(subGain);
    subGain.connect(filter);

    osc.start(now);
    oscs.push(osc);
    oscs.push(lfo);
  });

  filter.connect(masterGain);
  masterGain.connect(ctx.destination);

  ambientGregorianNodes = { oscs, gain: masterGain };
}

/**
 * Play a rich, multi-layered dimensional portal warp sound
 */
export function playPortalWarpSound(type: 'warp' | 'teleport' | 'activate' | 'chime' | 'parchment' | 'seal' = 'warp') {
  const ctx = getPortalAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (type === 'warp' || type === 'teleport') {
    // 1. Sub-bass dimensional sweep
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(55, now);
    subOsc.frequency.exponentialRampToValueAtTime(165, now + 0.35);
    subOsc.frequency.exponentialRampToValueAtTime(40, now + 0.75);

    subGain.gain.setValueAtTime(0.01, now);
    subGain.gain.linearRampToValueAtTime(0.18, now + 0.12);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    subOsc.connect(subGain);
    subGain.connect(ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 0.85);

    // 2. Resonant High Harmonic Swirl
    const harmonics = [432, 648, 864, 1296];
    harmonics.forEach((freq, idx) => {
      const harmOsc = ctx.createOscillator();
      const harmGain = ctx.createGain();
      const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

      harmOsc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      harmOsc.frequency.setValueAtTime(freq, now + idx * 0.04);
      harmOsc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 0.4);
      harmOsc.frequency.exponentialRampToValueAtTime(freq * 0.9, now + 0.7);

      harmGain.gain.setValueAtTime(0.001, now + idx * 0.04);
      harmGain.gain.linearRampToValueAtTime(0.06 / (idx + 1), now + idx * 0.04 + 0.1);
      harmGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);

      if (panner) {
        panner.pan.setValueAtTime(idx % 2 === 0 ? -0.4 : 0.4, now);
        panner.pan.linearRampToValueAtTime(idx % 2 === 0 ? 0.4 : -0.4, now + 0.6);
        harmOsc.connect(harmGain);
        harmGain.connect(panner);
        panner.connect(ctx.destination);
      } else {
        harmOsc.connect(harmGain);
        harmGain.connect(ctx.destination);
      }

      harmOsc.start(now + idx * 0.04);
      harmOsc.stop(now + 0.8);
    });

    // 3. Shimmer Filter / White Noise Warp Swoosh
    const bufferSize = ctx.sampleRate * 0.5;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(3200, now + 0.3);
    filter.frequency.exponentialRampToValueAtTime(400, now + 0.6);
    filter.Q.setValueAtTime(4, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(0.05, now + 0.2);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    whiteNoise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    whiteNoise.start(now);
    whiteNoise.stop(now + 0.7);
  } else if (type === 'activate' || type === 'chime') {
    // Elegant crystalline button chime
    const notes = [528, 792, 1056];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);

      gain.gain.setValueAtTime(0.001, now + idx * 0.05);
      gain.gain.linearRampToValueAtTime(0.08 / (idx + 1), now + idx * 0.05 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.05 + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.45);
    });
  } else if (type === 'parchment') {
    // Ancient vellum paper rustle
    const bufferSize = ctx.sampleRate * 0.18;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.4));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.setValueAtTime(1.8, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  } else if (type === 'seal') {
    // Heavy wax seal stamp thud
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.25);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  } else if (type === 'chime') {
    // Elegant crystalline button chime
    const notes = [528, 792, 1056];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);

      gain.gain.setValueAtTime(0.001, now + idx * 0.05);
      gain.gain.linearRampToValueAtTime(0.08 / (idx + 1), now + idx * 0.05 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.05 + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.45);
    });
  }
}

/**
 * Play wooden rolling ladder sliding along brass rail sound
 */
export function playLadderSlideSound() {
  const ctx = getPortalAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  
  // 1. Brass wheel friction resonance
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(240, now);
  osc.frequency.linearRampToValueAtTime(320, now + 0.15);
  osc.frequency.linearRampToValueAtTime(220, now + 0.35);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.06, now + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.4);

  // 2. Oak wood rolling rumble
  const bufferSize = ctx.sampleRate * 0.25;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    output[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(350, now);
  filter.Q.setValueAtTime(3, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.04, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
}

/**
 * Play wooden ladder rung step / climb sound
 */
export function playLadderClimbSound() {
  const ctx = getPortalAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  // Wood thump creak
  osc.type = 'sine';
  osc.frequency.setValueAtTime(160, now);
  osc.frequency.exponentialRampToValueAtTime(75, now + 0.12);

  gain.gain.setValueAtTime(0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.15);
}

/**
 * Play tactile book pulling from wooden bookshelf sound
 */
export function playBookPullSound() {
  const ctx = getPortalAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  
  // Leather and wood friction rustle
  const bufferSize = ctx.sampleRate * 0.22;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    output[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(950, now);
  filter.frequency.exponentialRampToValueAtTime(450, now + 0.2);
  filter.Q.setValueAtTime(2.2, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}

/**
 * Play tactile micro-portal button click sound
 */
export function playPortalButtonClickSound() {
  const ctx = getPortalAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, now);
  osc.frequency.exponentialRampToValueAtTime(1320, now + 0.08);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.04, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.13);
}

/**
 * Play ancient brass lantern ignite / flint strike / extinguish sound
 */
export function playLanternToggleSound(isOn: boolean) {
  const ctx = getPortalAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (isOn) {
    // 1. Flint strike spark click
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(1800, now);
    clickOsc.frequency.exponentialRampToValueAtTime(3200, now + 0.03);
    clickGain.gain.setValueAtTime(0.08, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    clickOsc.connect(clickGain);
    clickGain.connect(ctx.destination);
    clickOsc.start(now);
    clickOsc.stop(now + 0.05);

    // 2. Warm oil flame ignition whoosh
    const bufferSize = ctx.sampleRate * 0.35;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, now);
    filter.frequency.exponentialRampToValueAtTime(950, now + 0.08);
    filter.frequency.exponentialRampToValueAtTime(400, now + 0.32);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  } else {
    // Soft lantern shutter click / breath puff
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.12);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }
}

