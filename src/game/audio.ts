let ac: AudioContext | null = null;
let compasso = 0;

export function unlockAudio() {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
    if (!ac) ac = new AudioCtx();
    if (ac.state === 'suspended') {
      ac.resume().catch(() => {});
    }
  } catch {
    // Web Audio not available
  }
}

function nota(
  f: number,
  dur: number,
  tipo: OscillatorType = 'sine',
  vol = 0.12,
  quando = 0,
  fim = f
) {
  if (!ac) return;
  try {
    const t = ac.currentTime + quando;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, fim), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  } catch {
    // ignore oscillator errors
  }
}

export type SoundId =
  | 'toque'
  | 'invoca'
  | 'golpe'
  | 'magia'
  | 'morre'
  | 'armadilha'
  | 'campo'
  | 'vitoria'
  | 'derrota';

const SONS: Record<SoundId, () => void> = {
  toque: () => nota(440, 0.065, 'triangle', 0.07, 0, 520),
  invoca: () => {
    nota(90, 0.55, 'sawtooth', 0.09, 0, 360);
    nota(660, 0.4, 'sine', 0.08, 0.18, 990);
  },
  golpe: () => {
    nota(160, 0.24, 'square', 0.13, 0, 38);
    nota(1180, 0.07, 'sawtooth', 0.05, 0, 90);
  },
  magia: () => [392, 523, 622, 932].forEach((f, i) => nota(f, 0.28, 'sine', 0.085, i * 0.065)),
  morre: () => nota(290, 0.48, 'sawtooth', 0.075, 0, 40),
  armadilha: () => {
    nota(880, 0.12, 'square', 0.09);
    nota(220, 0.4, 'sawtooth', 0.11, 0.1, 55);
  },
  campo: () => [98, 147, 196, 294].forEach((f, i) => nota(f, 1.1, 'sine', 0.09, i * 0.11)),
  vitoria: () => [392, 523, 659, 784].forEach((f, i) => nota(f, 0.42, 'triangle', 0.12, i * 0.13)),
  derrota: () => [294, 233, 175].forEach((f, i) => nota(f, 0.55, 'triangle', 0.11, i * 0.22)),
};

export function tocarSom(enabled: boolean, id: SoundId) {
  if (!enabled) return;
  unlockAudio();
  SONS[id]?.();
}

export function startMusicLoop(getState: () => {music: boolean; inDuel: boolean}) {
  const interval = window.setInterval(() => {
    const {music, inDuel} = getState();
    if (!ac || !music || document.hidden) return;
    const seq = inDuel
      ? [
          [110, 165, 220, 262],
          [98, 147, 196, 233],
          [87, 131, 175, 208],
          [82, 123, 165, 247],
        ]
      : [
          [147, 220, 294, 349],
          [131, 196, 262, 311],
        ];
    const a = seq[compasso++ % seq.length];
    a.forEach((f, i) => nota(f * 2, 0.85, 'sine', 0.028, i * 0.45));
    nota(a[0] / 2, 1.75, 'sawtooth', 0.022);
  }, 1900);
  return () => window.clearInterval(interval);
}
