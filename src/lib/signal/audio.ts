/**
 * Buzzer sound for the hero and the Signal Lab, using Web Audio.
 * The AudioContext is created only inside a user gesture (the first
 * "Sound on" click) and never on page load. Nothing ever autoplays.
 *
 * The tone is switched on and off by the engine's `buzzerOn` output, which
 * mirrors setBuzzerCue() in the firmware: 300 ms on / 300 ms off at 1200 Hz,
 * then 125 ms on / 125 ms off at 1800 Hz in the urgent window.
 */

const RAMP_S = 0.005; // attack and release, so the tone starts and stops without a click
const GAIN = 0.05;

type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext;
};

let context: AudioContext | null = null;

/** Call from a click handler. Creates or resumes the shared AudioContext. */
export function unlockAudio(): boolean {
  if (!context) {
    const Ctor =
      window.AudioContext ??
      (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!Ctor) return false;
    context = new Ctor();
  }
  if (context.state === "suspended") void context.resume();
  return true;
}

export type Tone = { start: (hz: number) => void; stop: () => void };

/**
 * One buzzer voice. `start` begins (or retunes) a square-wave tone; `stop`
 * fades it out. Both do nothing until audio has been unlocked.
 */
export function createTone(): Tone {
  let voice: { osc: OscillatorNode; gain: GainNode } | null = null;

  return {
    start(hz) {
      if (!context || context.state !== "running") return;
      const t = context.currentTime;
      if (voice) {
        voice.osc.frequency.setValueAtTime(hz, t);
        return;
      }
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = "square";
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(GAIN, t + RAMP_S);
      osc.connect(gain).connect(context.destination);
      osc.start(t);
      voice = { osc, gain };
    },
    stop() {
      if (!voice || !context) return;
      const t = context.currentTime;
      voice.gain.gain.cancelScheduledValues(t);
      voice.gain.gain.setValueAtTime(voice.gain.gain.value, t);
      voice.gain.gain.linearRampToValueAtTime(0, t + RAMP_S);
      voice.osc.stop(t + RAMP_S * 2);
      voice = null;
    },
  };
}
