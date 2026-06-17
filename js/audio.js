/* =================================================================
   All sound is synthesized in the browser with the Web Audio API,
   so there are NO audio files to download. Works offline.
   ================================================================= */

const SFX = (() => {
  let ctx = null;

  function ensure() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  // a single beep/tone
  function tone(freq, dur, type = "square", vol = 0.18, when = 0) {
    const c = ensure();
    const t = c.currentTime + when;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  return {
    unlock() { ensure(); tone(660, 0.08); },

    click() { tone(520, 0.06, "square", 0.12); },

    correct() {
      tone(523, 0.1, "square", 0.16, 0);
      tone(659, 0.1, "square", 0.16, 0.1);
      tone(784, 0.18, "square", 0.16, 0.2);
    },

    // shattered glass: bright noise burst + descending shards
    glass() {
      const c = ensure();
      const t = c.currentTime;
      // noise burst
      const buf = c.createBuffer(1, c.sampleRate * 0.4, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2);
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      const hp = c.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 2000;
      const g = c.createGain();
      g.gain.setValueAtTime(0.35, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
      src.connect(hp).connect(g).connect(c.destination);
      src.start(t);
      // a few tinkly shards
      [1800, 2300, 1500, 2800].forEach((f, i) =>
        tone(f, 0.18, "triangle", 0.1, 0.05 + i * 0.04)
      );
    },

    match() {
      tone(659, 0.09, "sine", 0.18, 0);
      tone(880, 0.14, "sine", 0.18, 0.09);
    },

    flip() { tone(420, 0.05, "triangle", 0.1); },

    catch() { tone(740, 0.07, "sine", 0.16); tone(988, 0.1, "sine", 0.14, 0.06); },

    levelClear() {
      const notes = [523, 587, 659, 784, 1046];
      notes.forEach((n, i) => tone(n, 0.16, "square", 0.16, i * 0.12));
    },

    finale() {
      const seq = [523, 659, 784, 1046, 784, 1046, 1318];
      seq.forEach((n, i) => tone(n, 0.22, "square", 0.15, i * 0.18));
    },

    firework() { tone(200 + Math.random() * 400, 0.25, "triangle", 0.12); },
  };
})();
