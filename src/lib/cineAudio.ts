// Lightweight browser audio synthesizer for the motion-comic preview.
// Produces a moody synth drone with side-chain ducking under optional
// SpeechSynthesis dialogue so the player works offline with zero media assets.

export interface AudioController {
  stop: () => void;
}

const DIALOGUE_LINE =
  "Whoever wiped the sector nine archive left no residue. They took the genesis kernels.";

export function startSceneAudio(options?: {
  line?: string;
  withVoice?: boolean;
}): AudioController {
  const line = options?.line ?? DIALOGUE_LINE;
  const withVoice = options?.withVoice ?? true;

  let ctx: AudioContext | null = null;
  let pulseTimer: number | null = null;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (AudioCtx) {
      ctx = new AudioCtx();
      const now = ctx.currentTime;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, now);
      master.gain.exponentialRampToValueAtTime(0.18, now + 0.6);
      master.connect(ctx.destination);

      // Lowpass filter for warm cinematic pad
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(340, now);
      filter.connect(master);

      // Sub-bass & minor fifth drone (D1 + A1 + F2)
      const freqs = [36.71, 55.0, 110.0, 174.61];
      const oscs = freqs.map((f, i) => {
        const osc = ctx!.createOscillator();
        osc.type = i < 2 ? "sawtooth" : "triangle";
        osc.frequency.setValueAtTime(f, now);
        const g = ctx!.createGain();
        g.gain.value = i === 0 ? 0.35 : 0.16;
        osc.connect(g);
        g.connect(filter);
        osc.start(now);
        return osc;
      });

      // Subtle side-chain ducking envelope simulating score ducked under dialogue
      const duckGain = () => {
        if (!ctx || ctx.state === "closed") return;
        const t = ctx.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setTargetAtTime(0.07, t, 0.15);
      };
      const restoreGain = () => {
        if (!ctx || ctx.state === "closed") return;
        const t = ctx.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setTargetAtTime(0.18, t, 0.35);
      };

      // Gentle filter swell
      pulseTimer = window.setInterval(() => {
        if (!ctx || ctx.state === "closed") return;
        const t = ctx.currentTime;
        filter.frequency.cancelScheduledValues(t);
        filter.frequency.setValueAtTime(320, t);
        filter.frequency.linearRampToValueAtTime(520, t + 1.2);
        filter.frequency.linearRampToValueAtTime(300, t + 2.4);
      }, 2500);

      if (withVoice && typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(line);
          utterance.rate = 0.92;
          utterance.pitch = 0.9;
          utterance.volume = 0.85;
          utterance.onstart = duckGain;
          utterance.onend = restoreGain;
          utterance.onerror = restoreGain;
          window.speechSynthesis.speak(utterance);
        } catch {
          // SpeechSynthesis may be blocked or unsupported
        }
      }

      return {
        stop: () => {
          if (pulseTimer !== null) {
            window.clearInterval(pulseTimer);
            pulseTimer = null;
          }
          if (typeof window !== "undefined" && "speechSynthesis" in window) {
            try {
              window.speechSynthesis.cancel();
            } catch {
              // ignore
            }
          }
          oscs.forEach((osc) => {
            try {
              osc.stop();
            } catch {
              // ignore
            }
          });
          if (ctx && ctx.state !== "closed") {
            ctx.close().catch(() => {});
          }
          ctx = null;
        },
      };
    }
  } catch {
    // Web Audio unavailable
  }

  return {
    stop: () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    },
  };
}
