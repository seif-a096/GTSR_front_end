let sharedCtx: AudioContext | null = null;

function getSharedAudioContext(): AudioContext | null {
  try {
    if (sharedCtx && sharedCtx.state !== 'closed') {
      return sharedCtx;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    sharedCtx = new AudioCtx();
    return sharedCtx;
  } catch {
    return null;
  }
}

export async function unlockLampAudio(): Promise<boolean> {
  const ctx = getSharedAudioContext();
  if (!ctx) {
    return false;
  }
  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    return ctx.state === 'running';
  } catch {
    return false;
  }
}

function triggerMechanicalTuck(
  ctx: AudioContext,
  startTime: number,
  gainAmount: number,
  bodyFreq: number,
  snapFreq: number,
): void {
  // Short 6ms percussive excitation impulse (noise + micro-click)
  const impulseDur = 0.014;
  const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * impulseDur));
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    const env = Math.exp(-i / (bufferSize * 0.18));
    data[i] = (Math.random() * 2 - 1) * env;
  }

  // Layer A: Switch housing "tuck" body resonance (dry percussive thud, no synth pitch slide)
  const bodySource = ctx.createBufferSource();
  bodySource.buffer = noiseBuffer;

  const bodyFilter = ctx.createBiquadFilter();
  bodyFilter.type = 'bandpass';
  bodyFilter.frequency.setValueAtTime(bodyFreq, startTime);
  bodyFilter.Q.setValueAtTime(5.2, startTime);

  const bodyGain = ctx.createGain();
  bodyGain.gain.setValueAtTime(gainAmount * 1.35, startTime);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.028);

  bodySource.connect(bodyFilter);
  bodyFilter.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  bodySource.start(startTime);

  // Layer B: Sharp internal contact snap
  const snapSource = ctx.createBufferSource();
  snapSource.buffer = noiseBuffer;

  const snapFilter = ctx.createBiquadFilter();
  snapFilter.type = 'bandpass';
  snapFilter.frequency.setValueAtTime(snapFreq, startTime);
  snapFilter.Q.setValueAtTime(1.8, startTime);

  const snapGain = ctx.createGain();
  snapGain.gain.setValueAtTime(gainAmount * 0.75, startTime);
  snapGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.016);

  snapSource.connect(snapFilter);
  snapFilter.connect(snapGain);
  snapGain.connect(ctx.destination);
  snapSource.start(startTime);
}

function scheduleTuckTuck(
  ctx: AudioContext,
  nextTheme: 'dark' | 'light',
): void {
  const now = ctx.currentTime;
  const isTurningOn = nextTheme === 'light';

  // First "tuck" (pulling chain engages spring)
  triggerMechanicalTuck(
    ctx,
    now,
    0.55,
    isTurningOn ? 920 : 840,
    isTurningOn ? 3100 : 2800,
  );

  // Second "TUCK" ~56ms later (rotary cam snaps to contact)
  triggerMechanicalTuck(
    ctx,
    now + 0.056,
    0.95,
    isTurningOn ? 760 : 660,
    isTurningOn ? 2750 : 2350,
  );
}

export function playLampClickSound(nextTheme: 'dark' | 'light'): void {
  const ctx = getSharedAudioContext();
  if (!ctx) {
    return;
  }

  try {
    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          scheduleTuckTuck(ctx, nextTheme);
        })
        .catch(() => {});
      return;
    }

    scheduleTuckTuck(ctx, nextTheme);
  } catch {
    // Ignore audio errors
  }
}
