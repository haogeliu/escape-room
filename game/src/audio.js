// Synthesised WebAudio sounds: clicks, a padlock clunk, dial ticks, the
// keypad beeps and the door creak. No audio files, nothing fetched.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0, slideTo = null) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.05, when = 0, lowpass = 900) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export function playSound(name) {
  if (muted) return;
  switch (name) {
    case 'click': tone(620, 0.05, 'triangle', 0.05); break;
    case 'pickup': tone(880, 0.09, 'sine', 0.07); tone(1318, 0.14, 'sine', 0.06, 0.07); break;
    case 'drawer': noiseBurst(0.28, 0.06, 0, 500); tone(140, 0.2, 'sawtooth', 0.015, 0, 90); break;
    case 'screw': tone(300, 0.08, 'square', 0.02); tone(260, 0.08, 'square', 0.02, 0.12); tone(220, 0.1, 'square', 0.02, 0.24); break;
    case 'clunk': tone(95, 0.22, 'sine', 0.16, 0, 55); noiseBurst(0.08, 0.08, 0, 1400); break;
    case 'unlock':
      tone(523, 0.12, 'triangle', 0.08); tone(784, 0.12, 'triangle', 0.08, 0.1);
      tone(1046, 0.22, 'triangle', 0.09, 0.2); noiseBurst(0.06, 0.05, 0, 2000);
      break;
    case 'beep': tone(1175, 0.07, 'square', 0.03); break;
    case 'denied': tone(196, 0.18, 'square', 0.05); tone(165, 0.24, 'square', 0.05, 0.16); break;
    case 'tick': tone(1500, 0.03, 'square', 0.025); noiseBurst(0.03, 0.03, 0, 3000); break;
    case 'creak': tone(180, 0.9, 'sawtooth', 0.02, 0, 320); noiseBurst(0.7, 0.025, 0.05, 700); break;
    case 'bell': tone(1568, 0.7, 'sine', 0.06); tone(2093, 0.5, 'sine', 0.03, 0.02); break;
    case 'cat': tone(520, 0.16, 'sine', 0.05, 0, 760); tone(700, 0.2, 'sine', 0.04, 0.18, 480); break;
    default: break;
  }
}
