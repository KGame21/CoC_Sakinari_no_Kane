// 効果音と環境音。耳に刺さらないよう、全体を低域通過フィルタに通し、高い音は使わない。
(function () {
  const SK = (globalThis.SK = globalThis.SK || {});
  let ctx, bus, drone, vol = 0.5;
  const start = () => {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100;
    bus = ctx.createGain(); bus.gain.value = vol * 0.6;
    bus.connect(lp).connect(ctx.destination);
    drone = ctx.createGain(); drone.gain.value = 0;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260;
    [[55, 0.5], [82.6, 0.3], [110.4, 0.16]].forEach(([hz, a], i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
      o.type = i ? 'sine' : 'triangle'; o.frequency.value = hz; g.gain.value = a;
      l.frequency.value = 0.04 + i * 0.023; lg.gain.value = a * 0.5; l.connect(lg).connect(g.gain);
      o.connect(g).connect(f); o.start(); l.start();
    });
    f.connect(drone).connect(bus);
    drone.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 6);
    return true;
  };
  const tone = (hz, t, len, a) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(bus); o.start(t); o.stop(t + len); };
  SK.audio = {
    start,
    volume(v) { vol = v; if (bus) bus.gain.value = v * 0.6; },
    bell() { if (vol && start()) [[62, 7, 0.3], [124, 6, 0.24], [149, 5, 0.14], [187, 4, 0.1], [249, 3, 0.08]].forEach(([h, l, a]) => tone(h, ctx.currentTime, l, a)); },
    dice(n = 5) {
      if (!vol || !start()) return;
      for (let i = 0; i < n; i++) {
        const t = ctx.currentTime + i * 0.12 + Math.random() * 0.05, b = ctx.createBuffer(1, 1200, ctx.sampleRate), d = b.getChannelData(0);
        for (let j = 0; j < d.length; j++) d[j] = (Math.random() * 2 - 1) * Math.exp(-j / 170);
        const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        f.type = 'bandpass'; f.frequency.value = 420 + Math.random() * 260; g.gain.value = 0.5 * (1 - i / (n + 2));
        s.buffer = b; s.connect(f).connect(g).connect(bus); s.start(t);
      }
    },
    tension(res) { if (drone) drone.gain.linearRampToValueAtTime(0.14 + Math.min(10, res) * 0.012, ctx.currentTime + 4); },
  };
})();
