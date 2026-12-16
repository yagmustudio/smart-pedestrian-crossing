/**
 * Buzzer sound for the hero and the Signal Lab, using Web Audio.
 * The AudioContext is created only inside a user gesture (the first
 * "Sound on" click) and never on page load. Nothing ever autoplays.
 */

const BEEP_S = 0.09;
const RAMP_S = 0.005; // attack and release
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

/** One short beep at `hz`. Does nothing until audio has been unlocked. */
export function beep(hz: number): void {
  if (!context || context.state !== "running") return;
  const t = context.currentTime;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = "square";
  osc.frequency.value = hz;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(GAIN, t + RAMP_S);
  gain.gain.setValueAtTime(GAIN, t + BEEP_S - RAMP_S);
  gain.gain.linearRampToValueAtTime(0, t + BEEP_S);
  osc.connect(gain).connect(context.destination);
  osc.start(t);
  osc.stop(t + BEEP_S + RAMP_S);
}
