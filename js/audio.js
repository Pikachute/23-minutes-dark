/* audio.js: all music and sound is synthesised live, so there are no audio files. */
const Sound = (() => {
  let ac, master, mus, fx, rainG, verb, timer = 0, mood = '', step = 0, vols = { music: .6, fx: .7 };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const MOODS = { // chords (midi), tempo in seconds per step, pluck chance, brightness, rain level
    title: { c: [[38, 53, 57, 62], [34, 53, 58, 62], [41, 53, 57, 60], [36, 52, 55, 60]], s: .62, p: .42, b: 900, r: .5 }, quiet: { c: [[41, 57, 60, 64], [38, 57, 60, 65], [34, 53, 57, 62], [36, 55, 58, 64]], s: .7, p: .34, b: 1000, r: .16 },
    tense: { c: [[36, 51, 55, 60], [36, 51, 56, 60], [35, 50, 53, 59], [36, 51, 55, 58]], s: .5, p: .3, b: 700, r: .12, tick: 1 }, warm: { c: [[41, 57, 60, 64], [43, 58, 62, 65], [36, 55, 60, 64], [38, 57, 60, 65]], s: .56, p: .5, b: 1500, r: .05 },
    rain: { c: [[38, 53, 57, 60], [38, 53, 58, 62], [36, 52, 57, 60], [34, 53, 57, 62]], s: .74, p: .24, b: 800, r: 1 }, court: { c: [[38, 57, 62, 65], [34, 58, 62, 65], [43, 55, 58, 62], [45, 57, 61, 64]], s: .5, p: .4, b: 1100, r: .04, pulse: 1 },
    dark: { c: [[33, 45, 52, 57], [33, 45, 53, 57], [32, 44, 51, 56], [33, 45, 52, 58]], s: .85, p: .14, b: 420, r: .8, tick: 1 }, reveal: { c: [[38, 57, 62, 65], [41, 57, 60, 65], [34, 58, 62, 65], [45, 57, 61, 64]], s: .27, p: .8, b: 2000, r: .1, pulse: 1 },
  };
  function init() {
    if (ac) { ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ac.createDynamicsCompressor(); master.connect(ac.destination); mus = ac.createGain(); fx = ac.createGain(); mus.gain.value = vols.music; fx.gain.value = vols.fx; mus.connect(master); fx.connect(master);
    verb = ac.createConvolver(); const L = ac.sampleRate * 2.6, b = ac.createBuffer(2, L, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / L) ** 2.8; } verb.buffer = b; const vg = ac.createGain(); vg.gain.value = .5; verb.connect(vg); vg.connect(mus);
    const n = noise(4); n.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .35; rainG = ac.createGain(); rainG.gain.value = 0; n.connect(f); f.connect(rainG); rainG.connect(fx); n.start(); if (mood) { const m = mood; mood = ''; music(m); }
  }
  function noise(sec) { const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; }
  function tone(f, t, len, vol, type = 'sine', out = fx, att = .005, cut) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + len); let e = o; if (cut) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = cut; o.connect(q); e = q; } e.connect(g); g.connect(out); if (out === mus) g.connect(verb); o.start(t); o.stop(t + len + .05); return o; }
  function burst(t, len, vol, f, q = 1, type = 'lowpass') { const n = noise(len), b = ac.createBiquadFilter(), g = ac.createGain(); b.type = type; b.frequency.setValueAtTime(f, t); b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); n.connect(b); b.connect(g); g.connect(fx); n.start(t); return b; }
  function music(m) {
    if (m === mood) return; mood = m; if (!ac) return; clearTimeout(timer); step = 0; const M = MOODS[m]; if (!M) { rainG.gain.linearRampToValueAtTime(0, ac.currentTime + 1); return; }
    rainG.gain.cancelScheduledValues(ac.currentTime); rainG.gain.setTargetAtTime(M.r * .11, ac.currentTime, .8);
    const run = () => {
      if (document.hidden) { timer = setTimeout(run, 500); return; } const t = ac.currentTime + .06, ch = M.c[Math.floor(step / 16) % M.c.length], k = step % 16;
      if (k === 0) { const len = M.s * 17; for (const n of ch) for (const d of [-.06, .06]) tone(hz(n + d), t, len, n < 48 ? .07 : .026, n < 48 ? 'triangle' : 'sawtooth', mus, len * .3, M.b * (n < 48 ? .5 : .62)); }
      if (Math.random() < M.p && k % 2 === 0) { const n = ch[1 + Math.floor(Math.random() * 3)] + (Math.random() < .55 ? 12 : 24); tone(hz(n), t, 2.4, .062, 'sine', mus); tone(hz(n) * 2.01, t, .7, .012, 'sine', mus); }
      if (M.pulse && k % 4 === 0) tone(hz(ch[0]), t, .5, .11, 'triangle', mus, .01, 500); if (M.tick && k % 2 === 0) burst(t, .03, .035, k % 4 ? 2600 : 3300, 9, 'bandpass'); step++; timer = setTimeout(run, M.s * 1000);
    }; run();
  }
  const pitch = { ines: 300, amadi: 235, greta: 340, daniel: 215, clara: 325, julian: 175, otis: 125, crane: 200, judge: 225, harrow: 135 };
  const S = {
    blip: w => { if (!pitch[w]) return; const t = ac.currentTime; tone(pitch[w] * (1 + Math.random() * .16), t, .055, .035, 'triangle', fx, .004, 1500); },
    click: () => tone(720, ac.currentTime, .05, .05, 'triangle'), page: () => { burst(ac.currentTime, .22, .16, 2600, .6, 'bandpass').frequency.linearRampToValueAtTime(5200, ac.currentTime + .2); },
    gain: () => [62, 65, 69, 74].forEach((n, i) => tone(hz(n + 12), ac.currentTime + i * .075, .9, .09, 'sine')), note: () => [69, 74].forEach((n, i) => tone(hz(n), ac.currentTime + i * .09, .6, .08, 'sine')),
    good: () => [57, 62, 66, 69].forEach((n, i) => tone(hz(n), ac.currentTime + i * .06, .8, .09, 'triangle')), bad: () => { tone(98, ac.currentTime, .6, .24, 'sawtooth', fx, .01, 500); tone(104, ac.currentTime, .6, .2, 'sawtooth', fx, .01, 500); },
    gavel: () => [0, .34].forEach(d => { const t = ac.currentTime + d; burst(t, .1, .8, 1400); tone(170, t, .16, .5, 'triangle'); tone(320, t, .07, .25, 'square', fx, .002, 900); }),
    shout: () => { const t = ac.currentTime; burst(t, .5, .5, 900); tone(73, t, 1, .5, 'sawtooth', fx, .005, 700); [50, 57, 62].forEach(n => tone(hz(n), t, .9, .14, 'sawtooth', fx, .005, 1800)); },
    thunder: () => { const t = ac.currentTime + .25 + Math.random() * .7; const b = burst(t, 3.6, .55, 420); b.frequency.exponentialRampToValueAtTime(60, t + 3.2); burst(t, .4, .22, 1500); }, phone: () => { for (let k = 0; k < 2; k++) for (let i = 0; i < 14; i++) { const t = ac.currentTime + k * 1.1 + i * .045; tone(i % 2 ? 1180 : 960, t, .06, .045, 'square', fx, .002, 3200); } },
    power: () => { const t = ac.currentTime, o = tone(120, t, 1.3, .3, 'sawtooth', fx, .01, 600); o.frequency.exponentialRampToValueAtTime(26, t + 1.1); burst(t, .05, .6, 3000); }, day: () => { const t = ac.currentTime; tone(65, t, 3.4, .4, 'triangle'); tone(130.8, t, 3, .1, 'sine'); tone(196, t, 2.6, .05, 'sine'); }, step: () => burst(ac.currentTime, .1, .16, 380),
  };
  const play = (n, a) => { if (ac && ac.state === 'running' && S[n]) { try { S[n](a); } catch (e) { /* sound is optional */ } } };
  const vol = (k, v) => { vols[k] = v; if (ac) (k === 'music' ? mus : fx).gain.setTargetAtTime(v, ac.currentTime, .1); };
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); }); // silent when the phone is locked or on another app
  return { init, music, play, vol, vols };
})();
