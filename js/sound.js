// Jemné 8-bitové zvuky cez WebAudio. Zapnú sa až po prvom kliknutí/klávese.
Comfy.Sound = (() => {
  let audio = null;
  let muted = false;

  function unlock() {
    if (!audio) {
      try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { audio = null; }
    }
    if (audio && audio.state === 'suspended') audio.resume().catch(() => {});
  }

  function tone(freq, duration, { type = 'square', volume = 0.04, slide = 0, delay = 0 } = {}) {
    if (!audio || muted) return;
    const start = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slide) osc.frequency.linearRampToValueAtTime(freq + slide, start + duration);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + duration);
  }

  const SOUNDS = {
    coin: () => { tone(988, 0.08); tone(1319, 0.16, { delay: 0.07 }); },
    water: () => tone(700, 0.18, { type: 'sine', volume: 0.06, slide: -350 }),
    pop: () => tone(520, 0.09, { type: 'triangle', volume: 0.08, slide: 260 }),
    buy: () => { tone(660, 0.07); tone(880, 0.07, { delay: 0.06 }); tone(1175, 0.12, { delay: 0.12 }); },
    pet: () => { tone(784, 0.1, { type: 'triangle', volume: 0.07 }); tone(1047, 0.14, { type: 'triangle', volume: 0.07, delay: 0.09 }); },
    munch: () => { tone(220, 0.05, { volume: 0.05 }); tone(260, 0.05, { volume: 0.05, delay: 0.08 }); },
    nope: () => tone(220, 0.14, { type: 'triangle', volume: 0.06, slide: -60 }),
  };

  return {
    unlock,
    play: (name) => SOUNDS[name]?.(),
    setMuted: (value) => { muted = value; },
    isMuted: () => muted,
  };
})();
