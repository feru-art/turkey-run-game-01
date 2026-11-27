// Tiny WebAudio synth: gobbles, stings and jingles, no audio files.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (!context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      context = new AudioCtor();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freqStart, freqEnd, seconds, type, gainPeak, delay = 0) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), start + seconds);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  }

  return {
    unlock() {
      ensureContext();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    gobble() {
      tone(620, 300, 0.12, 'square', 0.08);
      tone(520, 260, 0.1, 'square', 0.06, 0.09);
    },
    dashWhoosh() {
      tone(240, 720, 0.16, 'sawtooth', 0.05);
    },
    spottedSting() {
      tone(880, 880, 0.09, 'square', 0.1);
      tone(1174, 1174, 0.14, 'square', 0.1, 0.1);
    },
    hurtThud() {
      tone(160, 60, 0.22, 'triangle', 0.16);
    },
    gateOpen() {
      tone(523, 523, 0.12, 'triangle', 0.1);
      tone(659, 659, 0.12, 'triangle', 0.1, 0.11);
      tone(784, 784, 0.2, 'triangle', 0.12, 0.22);
    },
    escapedJingle() {
      [523, 659, 784, 1046].forEach((freq, index) => {
        tone(freq, freq, 0.22, 'triangle', 0.11, index * 0.13);
      });
    },
    caughtJingle() {
      [392, 330, 262, 196].forEach((freq, index) => {
        tone(freq, freq * 0.94, 0.24, 'triangle', 0.11, index * 0.15);
      });
    },
  };
}
