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

  // Hlasitosť, ktorá rýchlo doznie – spoločná pre tóny aj šum.
  function fadingGain(start, duration, volume) {
    const gain = audio.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    gain.connect(audio.destination);
    return gain;
  }

  function tone(freq, duration, { type = 'square', volume = 0.04, slide = 0, delay = 0 } = {}) {
    if (!audio || muted) return;
    const start = audio.currentTime + delay;
    const osc = audio.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slide) osc.frequency.linearRampToValueAtTime(freq + slide, start + duration);
    osc.connect(fadingGain(start, duration, volume));
    osc.start(start);
    osc.stop(start + duration);
  }

  // Biely šum je plynulý (šuch), praskavý má riedke ostré lupnutia (chrum).
  const NOISE_TEXTURES = {
    white: () => Math.random() * 2 - 1,
    crackle: () => (Math.random() < 0.25 ? Math.random() * 2 - 1 : 0),
  };
  const noiseBuffers = {};

  function noiseBuffer(texture) {
    if (!noiseBuffers[texture]) {
      const buffer = audio.createBuffer(1, audio.sampleRate * 0.3, audio.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = NOISE_TEXTURES[texture]();
      noiseBuffers[texture] = buffer;
    }
    return noiseBuffers[texture];
  }

  // Krátky prefiltrovaný šum – chrumnutie, šuchnutie.
  function noise(duration, { freq = 2000, volume = 0.12, delay = 0, texture = 'white' } = {}) {
    if (!audio || muted) return;
    const start = audio.currentTime + delay;
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    source.buffer = noiseBuffer(texture);
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = 0.8;
    source.connect(filter).connect(fadingGain(start, duration, volume));
    source.start(start, Math.random() * 0.2); // iný kúsok šumu → každý hryz znie trochu inak
    source.stop(start + duration);
  }

  // Chrumkavé žuvanie: tri rýchle hryzy, každý trochu inak vysoký.
  function munch() {
    [[0, 750], [0.12, 950], [0.24, 650]].forEach(([delay, freq]) => {
      noise(0.08, { freq, delay, volume: 0.35, texture: 'crackle' });
      tone(freq / 6, 0.05, { volume: 0.05, slide: -40, delay });
    });
  }

  const SOUNDS = {
    coin: () => { tone(988, 0.08); tone(1319, 0.16, { delay: 0.07 }); },
    water: () => tone(700, 0.18, { type: 'sine', volume: 0.06, slide: -350 }),
    pop: () => tone(520, 0.09, { type: 'triangle', volume: 0.08, slide: 260 }),
    buy: () => { tone(660, 0.07); tone(880, 0.07, { delay: 0.06 }); tone(1175, 0.12, { delay: 0.12 }); },
    pet: () => { tone(784, 0.1, { type: 'triangle', volume: 0.07 }); tone(1047, 0.14, { type: 'triangle', volume: 0.07, delay: 0.09 }); },
    munch,
    fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, { type: 'triangle', volume: 0.07, delay: i * 0.1 })),
    nope: () => tone(220, 0.14, { type: 'triangle', volume: 0.06, slide: -60 }),
  };

  return {
    unlock,
    play: (name) => SOUNDS[name]?.(),
    setMuted: (value) => { muted = value; },
    isMuted: () => muted,
  };
})();
