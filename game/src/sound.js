// Sound only: tiny WebAudio chimes made from oscillators, no audio files and no
// network. The context is created lazily on the first gesture; in screenshot
// mode it is never created at all.
export function createSound() {
  let context = null;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(frequency, seconds, type, gainValue, delay = 0) {
    const audio = ensure();
    if (!audio) return;
    try {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, audio.currentTime + delay);
      gain.gain.linearRampToValueAtTime(gainValue, audio.currentTime + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + delay + seconds);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(audio.currentTime + delay);
      oscillator.stop(audio.currentTime + delay + seconds + 0.05);
    } catch {
      // Sound is garnish: a failure never stops the game.
    }
  }

  return {
    pick() { tone(660, 0.12, 'sine', 0.08); },
    talk() { tone(440, 0.1, 'triangle', 0.06); tone(520, 0.1, 'triangle', 0.05, 0.09); },
    unlock() { tone(180, 0.18, 'square', 0.07); tone(320, 0.22, 'square', 0.06, 0.12); },
    light() {
      tone(392, 0.5, 'sine', 0.09);
      tone(523, 0.6, 'sine', 0.08, 0.12);
      tone(659, 0.8, 'sine', 0.08, 0.24);
      tone(784, 1.0, 'sine', 0.06, 0.36);
    },
  };
}
