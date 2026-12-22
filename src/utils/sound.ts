let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/** Generate a short burst of shaped white noise for realistic transient foley. */
function makeNoiseBuffer(ctx: AudioContext, duration: number, decayFactor: number): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const t = i / len;
    const attack = t < 0.015 ? t / 0.015 : 1;
    data[i] = (Math.random() * 2 - 1) * attack * Math.exp(-t * decayFactor);
  }
  return buffer;
}

/** Subtle, realistic porcelain/ice hairline crack snap. */
export function playCrackSound(step: number, muted: boolean): void {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const intensity = 0.72 + step * 0.14;

  // Primary crisp ceramic snap transient
  const snap = ctx.createBufferSource();
  snap.buffer = makeNoiseBuffer(ctx, 0.032 + step * 0.008, 7.5);

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(2800 + step * 350, now);
  bp.Q.setValueAtTime(2.6, now);

  const snapGain = ctx.createGain();
  snapGain.gain.setValueAtTime(0.28 * intensity, now);
  snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

  snap.connect(bp);
  bp.connect(snapGain);
  snapGain.connect(ctx.destination);
  snap.start(now);

  // Subtle secondary hairline stress fissure(s) as cracks widen
  const subCount = Math.min(3, step);
  for (let i = 0; i < subCount; i++) {
    const delay = 0.018 + i * (0.018 + Math.random() * 0.016);
    const tick = ctx.createBufferSource();
    tick.buffer = makeNoiseBuffer(ctx, 0.022, 10);

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(4200 + Math.random() * 2400, now + delay);
    hp.Q.setValueAtTime(4.0, now + delay);

    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0.14 * intensity, now + delay);
    tg.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.028);

    tick.connect(hp);
    hp.connect(tg);
    tg.connect(ctx.destination);
    tick.start(now + delay);
  }

  // Faint natural hollow glass body tap (no cartoonish pitch slide)
  const body = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  body.type = 'sine';
  const freq = 920 + step * 110;
  body.frequency.setValueAtTime(freq, now);
  bodyGain.gain.setValueAtTime(0.045 * intensity, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
  body.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  body.start(now);
  body.stop(now + 0.06);
}

/** Realistic layered glass/ornament shatter foley with natural cascading shard clinks. */
export function playShatterSound(muted: boolean): void {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // 1. Crisp initial fracture impulse
  const impact = ctx.createBufferSource();
  impact.buffer = makeNoiseBuffer(ctx, 0.14, 9);

  const impactHp = ctx.createBiquadFilter();
  impactHp.type = 'highpass';
  impactHp.frequency.setValueAtTime(1900, now);

  const impactGain = ctx.createGain();
  impactGain.gain.setValueAtTime(0.42, now);
  impactGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

  impact.connect(impactHp);
  impactHp.connect(impactGain);
  impactGain.connect(ctx.destination);
  impact.start(now);

  // 2. Dense body of shattering crystalline fragments
  const spray = ctx.createBufferSource();
  const sprayLen = Math.floor(ctx.sampleRate * 0.48);
  const sprayBuf = ctx.createBuffer(1, sprayLen, ctx.sampleRate);
  const sData = sprayBuf.getChannelData(0);
  for (let i = 0; i < sprayLen; i++) {
    const t = i / sprayLen;
    // Irregular spiky impulses sound like actual breaking glass edges
    const gate = Math.random() > 0.84 ? 1.55 : 0.25;
    sData[i] = (Math.random() * 2 - 1) * gate * Math.exp(-t * 4.8);
  }
  spray.buffer = sprayBuf;

  const sprayBp = ctx.createBiquadFilter();
  sprayBp.type = 'bandpass';
  sprayBp.frequency.setValueAtTime(4100, now);
  sprayBp.Q.setValueAtTime(0.75, now);

  const sprayGain = ctx.createGain();
  sprayGain.gain.setValueAtTime(0.32, now);
  sprayGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

  spray.connect(sprayBp);
  sprayBp.connect(sprayGain);
  sprayGain.connect(ctx.destination);
  spray.start(now);

  // 3. Soft low woody/surface thud so the break feels physically grounded
  const thud = ctx.createOscillator();
  const thudGain = ctx.createGain();
  thud.type = 'sine';
  thud.frequency.setValueAtTime(125, now);
  thud.frequency.exponentialRampToValueAtTime(52, now + 0.085);
  thudGain.gain.setValueAtTime(0.18, now);
  thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
  thud.connect(thudGain);
  thudGain.connect(ctx.destination);
  thud.start(now);
  thud.stop(now + 0.11);

  // 4. Natural scattering glass-shard clinks (inharmonic high partials, random bounces)
  for (let i = 0; i < 16; i++) {
    const start = now + 0.03 + Math.pow(Math.random(), 1.35) * 0.62;
    const baseFreq = 2600 + Math.random() * 4400;
    const dur = 0.04 + Math.random() * 0.095;
    const amp = (0.045 + Math.random() * 0.045) * (1 - (start - now) * 0.85);
    if (amp <= 0.004) continue;

    // Pair of slightly detuned sines creates authentic thin-glass ring
    [1, 1.39 + Math.random() * 0.25].forEach((ratio, pIdx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * ratio, start);
      g.gain.setValueAtTime(pIdx === 0 ? amp : amp * 0.45, start);
      g.gain.exponentialRampToValueAtTime(0.0008, start + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.015);
    });

    // Tiny micro-clack transient accompanying each landing shard
    const clack = ctx.createBufferSource();
    clack.buffer = makeNoiseBuffer(ctx, 0.014, 12);
    const clackBp = ctx.createBiquadFilter();
    clackBp.type = 'bandpass';
    clackBp.frequency.setValueAtTime(baseFreq, start);
    clackBp.Q.setValueAtTime(3.2, start);
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(amp * 1.4, start);
    cg.gain.exponentialRampToValueAtTime(0.001, start + 0.018);
    clack.connect(clackBp);
    clackBp.connect(cg);
    cg.connect(ctx.destination);
    clack.start(start);
  }
}

/** Realistic dual-click mechanical instant camera shutter sound. */
export function playPolaroidClickSound(muted: boolean): void {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  [0, 0.024].forEach((offset, idx) => {
    const src = ctx.createBufferSource();
    src.buffer = makeNoiseBuffer(ctx, 0.018, 12);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(idx === 0 ? 2200 : 1650, now + offset);
    bp.Q.setValueAtTime(2.0, now + offset);

    const g = ctx.createGain();
    g.gain.setValueAtTime(idx === 0 ? 0.2 : 0.12, now + offset);
    g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.022);

    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start(now + offset);
  });
}

/** Quiet, crisp paper rustle when removing a photo from a frame. */
export function playPhotoDeleteSound(muted: boolean): void {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = makeNoiseBuffer(ctx, 0.095, 5.5);

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(1400, now);
  bp.frequency.linearRampToValueAtTime(780, now + 0.09);
  bp.Q.setValueAtTime(1.1, now);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.11, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  src.connect(bp);
  bp.connect(g);
  g.connect(ctx.destination);
  src.start(now);
}

/** Soft single glass clink for poking shards. */
export function playShardPokeSound(muted: boolean): void {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const freq = 2400 + Math.random() * 1400;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.055, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

/** Warm, gentle winter celesta chord when the heart is repaired. */
export function playHealSound(muted: boolean): void {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 987.77];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const t = now + i * 0.085;
    osc.frequency.setValueAtTime(freq, t);
    lp.type = 'lowpass';
    lp.frequency.value = 1800;
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.065, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.55);
    osc.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.58);
  });
}

/** Soft warm two-note bell tap when apologizing. */
export function playApologizeSound(muted: boolean): void {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  [440, 587.33].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const t = now + i * 0.09;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.06, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.38);
  });
}

/** Light natural wooden/ceramic tap when offering a snack. */
export function playSnackSound(muted: boolean): void {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  [587.33, 783.99].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const t = now + i * 0.075;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.055, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.28);
  });
}
