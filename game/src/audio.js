// Lullock's sound: everything is made here, in code, with the Web Audio API —
// no audio files, no network. A soft two-note pad hums underneath the session,
// a chime rings when a piece settles, and a low tone swells with each breath.
// The master gain follows the session's progress: as pieces settle, the pad is
// turned down smoothly, so the session quiets the way the scene dims.

import { HUSH } from './config.js';

/** The pad's two notes, a soft fifth apart, low enough to sit under everything. */
const PAD_NOTES = [196.0, 294.66];
/** The chime's two notes, a gentle major third. */
const CHIME_NOTES = [659.25, 830.61];
/** The tone that swells while the player breathes in. */
const BREATH_NOTE = 329.63;

export function createAudio() {
  let context = null;
  let master = null;
  let padGain = null;
  let breathGain = null;
  let started = false;
  let muted = false;
  let gain = HUSH.from;
  let targetGain = HUSH.from;

  /** Build the audio graph on the first user gesture (browsers require one). */
  function ensure() {
    if (context) {
      if (context.state === 'suspended') void context.resume();
      return true;
    }
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return false;
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = muted ? 0 : gain;
    master.connect(context.destination);
    padGain = context.createGain();
    padGain.gain.value = 0.5;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 720;
    filter.connect(padGain);
    padGain.connect(master);
    for (const [index, frequency] of PAD_NOTES.entries()) {
      const voice = context.createOscillator();
      voice.type = index === 0 ? 'sine' : 'triangle';
      voice.frequency.value = frequency;
      voice.detune.value = index === 0 ? -4 : 5;
      voice.connect(filter);
      voice.start();
      // A slow swell, so the pad breathes on its own: one voice up, one down.
      const lfo = context.createOscillator();
      lfo.frequency.value = 0.05 + index * 0.03;
      const lfoGain = context.createGain();
      lfoGain.gain.value = 0.12;
      lfo.connect(lfoGain);
      lfoGain.connect(padGain.gain);
      lfo.start();
    }
    breathGain = context.createGain();
    breathGain.gain.value = 0;
    const breathVoice = context.createOscillator();
    breathVoice.type = 'sine';
    breathVoice.frequency.value = BREATH_NOTE;
    breathVoice.connect(breathGain);
    breathVoice.start();
    return true;
  }

  return {
    /** Call from any pointer or key gesture; safe to call more than once. */
    unlock() {
      if (!started) started = ensure();
      else if (context && context.state === 'suspended') void context.resume();
    },
    /** The session's progress, 0 to 1: the pad is turned down as pieces settle. */
    setProgress(progress) {
      targetGain = HUSH.from + (HUSH.to - HUSH.from) * progress;
    },
    /** The chime for a settled piece: two soft notes, fading slowly away. */
    chime() {
      if (!context || !master) return;
      const now = context.currentTime;
      for (const [index, frequency] of CHIME_NOTES.entries()) {
        const voice = context.createOscillator();
        voice.type = 'sine';
        voice.frequency.value = frequency;
        const noteGain = context.createGain();
        noteGain.gain.setValueAtTime(0, now);
        noteGain.gain.linearRampToValueAtTime(0.16, now + 0.03 + index * 0.05);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
        voice.connect(noteGain);
        noteGain.connect(master);
        voice.start(now);
        voice.stop(now + 2.5);
      }
    },
    /** The breathing tone follows the breath circle: 0 at rest, 1 at full inhale. */
    setBreath(level) {
      if (!context || !breathGain) return;
      breathGain.gain.setTargetAtTime(level * 0.1, context.currentTime, 0.4);
    },
    toggleMuted() {
      muted = !muted;
      if (master && context) master.gain.setTargetAtTime(muted ? 0 : gain, context.currentTime, 0.1);
      return muted;
    },
    isMuted() {
      return muted;
    },
    /** Ease the master gain toward its target; called every frame. */
    update(dt) {
      if (!context || !master) return;
      gain += (targetGain - gain) * Math.min(1, HUSH.smooth * dt);
      if (!muted) master.gain.setTargetAtTime(gain, context.currentTime, 0.2);
    },
  };
}
