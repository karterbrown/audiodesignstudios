/* =============================================================================
   AUDIO DESIGN STUDIOS - REDESIGN PREVIEW
   One audio engine drives every visual on the page:
   - every <audio>/<video> is routed through Web Audio so it can be analysed
   - only one player plays at a time
   - a single animation loop analyses the sound once per frame and hands the
     result to each on-screen visualizer
   ============================================================================= */
(() => {
  'use strict';

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ACCENT = '224, 92, 58';
  const GOLD = '217, 164, 65';

  const fmt = (s) => {
    if (!isFinite(s)) return '0:00';
    s = Math.max(0, Math.floor(s));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  };

  // ===========================================================================
  // CONTENT - edit titles, roles and clients here
  // ===========================================================================
  const reel = (n, file, title, tags) => ({
    id: 'reel' + n, cat: ['reel'], client: 'Sound design reel', title, tags,
    src: `../Video/${file}720.mp4`, poster: `../Video/${file}.webp`
  });

  const WORK = [
    { id: 'plant', cat: ['animation', 'brand'], client: 'Zhou Nutrition', title: 'Plant Complete: animated spot',
      tags: ['Original score', 'Full sound design', 'Mix'],
      src: '../Video/PlantComplete Animation v18.mp4', poster: '../Video/plant-poster.webp' },
    { id: 'short', cat: ['animation'], client: 'Film & animation', title: 'Animated short',
      tags: ['Sound design', 'Atmospheres'], youtube: '_mK2sGMgdHc',
      poster: 'https://i.ytimg.com/vi/_mK2sGMgdHc/hqdefault.jpg' },
    { id: 'lucid1', cat: ['brand'], client: 'Lucid', title: 'High-energy brand spot',
      tags: ['Sound design', 'Mix'],
      src: '../Video/Lucid Ad KGB MIX V0010 MOV 10.mp4', poster: '../Video/lucid-ad-1-poster.webp' },
    { id: 'lucid2', cat: ['brand'], client: 'Lucid', title: 'Brand spot, quick turnaround',
      tags: ['Sound design', 'Mix'],
      src: '../Video/Lucid Ad 2 0 Preview MSTR V004.mp4', poster: '../Video/lucid-ad-2-poster.webp' },
    reel('01', '01_EnvironmentAmbience', 'Narrative atmosphere & sonic world-building', ['Atmospheres', 'World-building']),
    reel('04', '04_BuildImpact', 'Build & cinematic impact', ['Impacts', 'Risers']),
    reel('07', '07_SuspenseFoley', 'Suspense & Foley detail', ['Foley', 'Suspense']),
    reel('02', '02_DialogBackground', 'Dialogue clarity & background design', ['Dialogue', 'Backgrounds']),
    reel('03', '03_MotionPacing', 'Motion & editorial pacing', ['SFX', 'Pacing']),
    reel('05', '05_SFXMusic', 'SFX & music integration', ['SFX', 'Music']),
    reel('06', '06_ImmersionStory', 'Immersion & narrative story', ['Immersive design']),
    reel('08', '08_TransitionSoundDesign', 'Transitions & sound design', ['Transitions', 'SFX']),
    reel('09', '09_MixMaster', 'Full mix & master', ['Mix', 'Master']),
    { id: 'doc', cat: ['reel'], client: 'Documentary', title: 'Interview & documentary dialogue',
      tags: ['Dialogue edit', 'Mix'], youtube: 'x4aMF8nVuao',
      poster: 'https://i.ytimg.com/vi/x4aMF8nVuao/hqdefault.jpg' }
  ];

  const PLAYLISTS = {
    score: {
      label: 'Daughter of the Plains',
      tracks: [
        { title: 'Daughter of the Plains (Main Score)', src: '../daughteroftheplains/01daughteroftheplainsscore.mp3' },
        { title: 'BIG', src: '../daughteroftheplains/02big.mp3' },
        { title: 'Alison\u2019s Theme', src: '../daughteroftheplains/03alisonstheme.mp3' },
        { title: 'Like a Child', src: '../daughteroftheplains/04likeachild.mp3' },
        { title: 'Daughter of the Plains (Motif)', src: '../daughteroftheplains/05daughteroftheplainsmotif.mp3' }
      ]
    },
    listen: {
      label: 'Original music',
      tracks: [
        { title: 'Ocean \u00C9tude (Chopin, Op. 25 No. 12)', src: '../allworks/Chopin_Etude_Opus_25_No. 12_C Minor_FullMix.mp3' },
        { title: 'Hopeful', src: '../allworks/hopeful.mp3' },
        { title: 'Retrowave Pop Demo', src: '../allworks/Retrowave Synth Demo 2_03022026.mp3' },
        { title: 'Those Who Save Lives', src: '../allworks/thosewhosavelives.mp3' },
        { title: 'Neon Wasteland', src: '../allworks/NeonWasteland_FullMix.mp3' },
        { title: 'Interstellar Worlds Align', src: '../allworks/Interstellar Worlds Align.mp3' },
        { title: 'Perfume Trap (Instrumental)', src: '../allworks/Perfume Trap_INST_02252026.mp3' },
        { title: 'One Step Closer', src: '../allworks/onestepcloser.mp3' },
        { title: 'Buried Trials', src: '../allworks/BuriedTrials_FullMix.mp3' },
        { title: 'Chime and Glimmer', src: '../allworks/chimeandglimmer.mp3' },
        { title: 'Cavalry March', src: '../allworks/cavalrymarch.mp3' },
        { title: 'Slave to Spiritual Death', src: '../allworks/slavetospiritualdeath.mp3' }
      ]
    }
  };

  const AB_TRACKS = [
    { title: 'Particle Ladder', dry: '../highlights/Particle Ladder-KB-01-28-26_RAW.mp3', mix: '../highlights/Particle Ladder-KB-01-28-26_FullMix.mp3' },
    { title: 'Chopin: \u00C9tude Op. 25 No. 12', dry: '../allworks/Chopin_Etude_Opus_25_No. 12_C Minor_Unmixed.mp3', mix: '../allworks/Chopin_Etude_Opus_25_No. 12_C Minor_FullMix.mp3' },
    { title: 'Fortunate Supportive Thoughts', dry: '../highlights/FortunateSupportiveThoughts_Dry.mp3', mix: '../highlights/FortunateSupportiveThoughts_FullMix.mp3' },
    { title: 'Reggae Lights', dry: '../highlights/ReggaeLights_Dry.mp3', mix: '../highlights/ReggaeLights_FullMix.mp3' },
    { title: 'Hysteria (drum cover)', dry: '../highlights/B_hysteriadrum.mp3', mix: '../highlights/A_hysteriadrum.mp3' },
    { title: 'Near Wild Heaven (R.E.M. cover)', dry: '../highlights/B_NearWildHeaven_12072025.mp3', mix: '../highlights/A_NearWildHeaven_12072025.mp3' },
    { title: 'We\u2019re In This Together (NIN drum cover)', dry: '../highlights/B_wereinthistogetherdrum.mp3', mix: '../highlights/A_wereinthistogetherdrum.mp3' }
  ];

  // ===========================================================================
  // AUDIO ENGINE
  // ===========================================================================
  const Engine = {
    ctx: null,
    master: null,      // analyser that hears everything
    out: null,         // master bus -> speakers
    nodes: new Map(),  // media element -> { analyser, gain }
    groups: new Map(), // media element -> player group name
    current: null,     // element that most recently started playing
    listeners: [],

    ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.out = this.ctx.createGain();
        this.master = this.ctx.createAnalyser();
        this.master.fftSize = 2048;
        this.master.smoothingTimeConstant = 0.78;
        this.out.connect(this.master);
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },

    // Route a media element through Web Audio (possible only once per element)
    wire(el) {
      if (this.nodes.has(el)) return this.nodes.get(el);
      if (!this.ensure()) return null;
      const source = this.ctx.createMediaElementSource(el);
      const analyser = this.ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.8;
      const gain = this.ctx.createGain();
      source.connect(analyser);   // analyser sits before the gain, so a muted
      analyser.connect(gain);     // A/B side can still be measured
      gain.connect(this.out);
      const n = { analyser, gain };
      this.nodes.set(el, n);
      return n;
    },

    // Make an element part of the "one player at a time" system
    register(el, group) {
      this.groups.set(el, group);
      el.addEventListener('play', () => {
        this.wire(el);
        this.ensure();
        this.current = el;
        for (const [other, g] of this.groups) {
          if (g !== group && !other.paused) other.pause();
        }
        this.emit();
      });
      ['pause', 'ended'].forEach((ev) => el.addEventListener(ev, () => this.emit()));
    },

    playing() {
      for (const el of this.groups.keys()) if (!el.paused) return true;
      return false;
    },

    pauseAll() { for (const el of this.groups.keys()) if (!el.paused) el.pause(); },

    onChange(fn) { this.listeners.push(fn); },
    emit() { this.listeners.forEach((fn) => fn()); }
  };

  // Browsers only allow audio after a user gesture: unlock on the first one
  const TOUCH = matchMedia('(hover: none)').matches;
  if (TOUCH && $('#heroHint')) $('#heroHint').textContent = 'Tap the strings to play them. \u{1F3A7} Headphones recommended.';
  let soundUnlocked = false;
  const unlock = () => {
    if (soundUnlocked) return;
    if (!Engine.ensure()) return;
    soundUnlocked = true;
    const hint = $('#heroHint');
    if (hint) hint.textContent = TOUCH ? 'Sound on. Tap the strings, or press play.' : 'Sound on. Sweep across the strings, or press play.';
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) =>
    document.addEventListener(ev, unlock, { capture: true, passive: true }));

  // ===========================================================================
  // ANALYSIS - computed once per frame, shared by every visual
  // ===========================================================================
  const A = {
    freq: new Uint8Array(1024),
    wave: new Float32Array(2048),
    level: 0,        // smoothed 0..1 loudness
    waveGain: 1,     // auto-gain so quiet passages still move the visuals
    bass: 0, mid: 0, high: 0,
    peakHz: 0, db: -Infinity,
    live: false      // is there any sound right now?
  };

  const binHz = () => (Engine.ctx ? Engine.ctx.sampleRate / 2048 : 23.4);
  const bandAvg = (lo, hi) => {
    const b = binHz();
    const i0 = Math.max(1, Math.floor(lo / b)), i1 = Math.min(A.freq.length - 1, Math.ceil(hi / b));
    let s = 0;
    for (let i = i0; i <= i1; i++) s += A.freq[i];
    return s / ((i1 - i0 + 1) * 255);
  };

  function analyse() {
    if (!Engine.master) return;
    Engine.master.getByteFrequencyData(A.freq);
    Engine.master.getFloatTimeDomainData(A.wave);
    let sum = 0;
    for (let i = 0; i < A.wave.length; i++) sum += A.wave[i] * A.wave[i];
    const rms = Math.sqrt(sum / A.wave.length);
    let peak = 0;
    for (let i = 0; i < A.wave.length; i += 4) { const a = Math.abs(A.wave[i]); if (a > peak) peak = a; }
    const targetGain = peak > 0.003 ? Math.min(12, 0.5 / peak) : A.waveGain;
    A.waveGain += (targetGain - A.waveGain) * 0.05;
    A.db = 20 * Math.log10(rms || 1e-9);
    const target = Math.min(1, rms * 4);
    A.level += (target - A.level) * (target > A.level ? 0.35 : 0.08);
    const ease = (cur, v) => cur + (v - cur) * 0.25;
    A.bass = ease(A.bass, bandAvg(30, 200));
    A.mid = ease(A.mid, bandAvg(200, 2000));
    A.high = ease(A.high, bandAvg(2000, 12000));
    let pk = 0, pi = 0;
    for (let i = 2; i < 500; i++) if (A.freq[i] > pk) { pk = A.freq[i]; pi = i; }
    A.peakHz = pk > 40 ? pi * binHz() : 0;
    A.live = rms > 0.002;
  }

  // Log-spaced frequency lookup: position 0..1 -> 0..1 magnitude
  const magAt = (pos, lo = 40, hi = 14000, data = A.freq) => {
    const hz = lo * Math.pow(hi / lo, pos);
    const i = Math.min(data.length - 1, Math.round(hz / binHz()));
    return data[i] / 255;
  };

  // ===========================================================================
  // VISUALIZER FRAMEWORK - canvases draw only while they are on screen
  // ===========================================================================
  const vizzes = [];
  const DPR = Math.min(2, window.devicePixelRatio || 1);

  function addViz(canvas, draw, opts = {}) {
    if (!canvas) return null;
    const v = { canvas, ctx: canvas.getContext('2d'), w: 0, h: 0, visible: false, draw, onResize: opts.onResize };
    const size = () => {
      const r = canvas.getBoundingClientRect();
      v.w = Math.max(1, Math.round(r.width));
      v.h = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(v.w * DPR);
      canvas.height = Math.round(v.h * DPR);
      v.ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      if (v.onResize) v.onResize(v);
    };
    new ResizeObserver(size).observe(canvas);
    new IntersectionObserver(([e]) => { v.visible = e.isIntersecting; }, { rootMargin: '100px' }).observe(canvas);
    size();
    vizzes.push(v);
    return v;
  }

  let last = performance.now();
  function frame(t) {
    const dt = Math.min(50, t - last);
    last = t;
    analyse();
    for (const v of vizzes) if (v.visible) v.draw(v, t, dt);
    tick(t);
    requestAnimationFrame(frame);
  }

  // ===========================================================================
  // HERO - pluckable strings tuned to a D minor 9 chord
  // ===========================================================================
  const NOTES = [146.83, 220.0, 293.66, 349.23, 440.0, 523.25, 659.25]; // D3 A3 D4 F4 A4 C5 E5
  const strings = NOTES.map((f, i) => ({ f, i, plucks: [], glow: 0, lastPluck: 0 }));
  const hero = $('.hero');
  const stringY = (v, i) => v.h * (0.9 - (i / (NOTES.length - 1)) * 0.62);

  let reverb = null;
  function makeReverb(ctx) {
    const len = Math.floor(ctx.sampleRate * 2.6);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    const conv = ctx.createConvolver();
    conv.buffer = ir;
    const wet = ctx.createGain();
    wet.gain.value = 0.45;
    conv.connect(wet);
    wet.connect(Engine.out);
    return conv;
  }

  // A soft, plucked-string voice: two detuned oscillators through a closing filter
  function pluckSound(s, xNorm, vel) {
    if (!soundUnlocked || Engine.playing()) return; // never play over music
    const ctx = Engine.ensure();
    if (!ctx) return;
    if (!reverb) reverb = makeReverb(ctx);
    const t = ctx.currentTime;
    const amp = 0.05 + vel * 0.09;

    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
    o1.type = 'triangle'; o1.frequency.value = s.f;
    o2.type = 'sawtooth'; o2.frequency.value = s.f * 1.004;
    const o2g = ctx.createGain(); o2g.gain.value = 0.25;

    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass'; filt.Q.value = 3;
    filt.frequency.setValueAtTime(5200, t);
    filt.frequency.exponentialRampToValueAtTime(380, t + 0.9);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(amp, t + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);

    let tail = env;
    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = (xNorm - 0.5) * 1.4;
      env.connect(pan);
      tail = pan;
    }
    o1.connect(filt); o2.connect(o2g); o2g.connect(filt); filt.connect(env);
    tail.connect(Engine.out);
    tail.connect(reverb);
    o1.start(t); o2.start(t); o1.stop(t + 2.5); o2.stop(t + 2.5);
  }

  function pluck(s, x, vel, w) {
    const now = performance.now();
    if (now - s.lastPluck < 70) return;
    s.lastPluck = now;
    s.plucks.push({ x, t0: now, amp: 10 + vel * 26 });
    if (s.plucks.length > 6) s.plucks.shift();
    s.glow = 1;
    pluckSound(s, x / w, vel);
  }

  let heroViz = null;
  let prevPt = null;
  if (hero) {
    hero.addEventListener('pointermove', (e) => {
      if (!heroViz) return;
      const r = heroViz.canvas.getBoundingClientRect();
      const pt = { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() };
      if (prevPt) {
        const speed = Math.min(1, Math.hypot(pt.x - prevPt.x, pt.y - prevPt.y) / Math.max(1, pt.t - prevPt.t) / 2.5);
        strings.forEach((s, i) => {
          const sy = stringY(heroViz, i);
          if ((prevPt.y - sy) * (pt.y - sy) < 0) pluck(s, pt.x, 0.3 + speed * 0.7, heroViz.w);
        });
      }
      prevPt = pt;
    });
    hero.addEventListener('pointerleave', () => { prevPt = null; });
    hero.addEventListener('pointerdown', (e) => {
      if (!heroViz || e.target.closest('a, button')) return;
      const r = heroViz.canvas.getBoundingClientRect();
      const y = e.clientY - r.top;
      let best = null, bd = 40;
      strings.forEach((s, i) => { const d = Math.abs(stringY(heroViz, i) - y); if (d < bd) { bd = d; best = s; } });
      if (best) pluck(best, e.clientX - r.left, 0.7, heroViz.w);
    });
  }

  heroViz = addViz($('#heroCanvas'), (v, t) => {
    const { ctx, w, h } = v;
    ctx.clearRect(0, 0, w, h);

    // Glow that breathes with the low end
    const gx = w * 0.72, gy = h * 0.55, gr = Math.max(w, h) * (0.35 + A.bass * 0.25);
    const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
    g.addColorStop(0, `rgba(${ACCENT}, ${0.10 + A.level * 0.25})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const now = performance.now();
    const N = A.wave.length;
    const step = w > 900 ? 5 : 4;
    const idleAmp = REDUCED ? 1.5 : 5;
    ctx.globalCompositeOperation = 'lighter';

    strings.forEach((s, i) => {
      const base = stringY(v, i);
      s.plucks = s.plucks.filter((p) => now - p.t0 < 2600);
      s.glow *= 0.94;
      // each string listens to its own slice of the spectrum
      const band = magAt(i / (NOTES.length - 1) * 0.85 + 0.05);
      const energy = Math.min(1, s.glow + band * band * 1.4);
      const offset = (i * 211) % N;

      ctx.beginPath();
      for (let x = 0; x <= w + step; x += step) {
        let y = base + Math.sin(x * 0.0042 + t * 0.00055 * (1 + i * 0.13) + i * 1.7) * idleAmp;
        if (A.live) y += A.wave[(offset + Math.floor((x / w) * (N - 1) * 0.5)) % N] * A.waveGain * h * (0.05 + i * 0.008);
        for (const p of s.plucks) {
          const age = (now - p.t0) / 1000;
          const spread = 40 + age * 420;
          const d = x - p.x;
          y += p.amp * Math.exp(-age * 2.4) * Math.exp(-(d * d) / (2 * spread * spread)) * Math.sin(age * (22 + i * 3));
        }
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(${ACCENT}, ${0.06 + energy * 0.18})`;
      ctx.lineWidth = 6 + energy * 8;
      ctx.stroke();
      ctx.strokeStyle = `rgba(${i % 3 === 1 ? GOLD : ACCENT}, ${0.35 + energy * 0.6})`;
      ctx.lineWidth = 1.1 + energy * 1.4;
      ctx.stroke();
    });
    ctx.globalCompositeOperation = 'source-over';
  });

  // Live readout in the hero corner
  const readHz = $('#readoutHz'), readDb = $('#readoutDb');
  let readoutAt = 0;
  function tick(t) {
    if (t - readoutAt > 120 && readHz) {
      readoutAt = t;
      readHz.textContent = A.peakHz ? (A.peakHz >= 1000 ? (A.peakHz / 1000).toFixed(2) + ' kHz' : Math.round(A.peakHz) + ' Hz') : '-- Hz';
      readDb.textContent = A.live ? A.db.toFixed(1) + ' dB' : '-\u221E dB';
    }
    syncAB();
    updateStageGlow();
    updateDeckProgress();
  }

  // ===========================================================================
  // MUSIC - one <audio> element shared by the score and listen playlists
  // ===========================================================================
  const music = new Audio();
  music.preload = 'none';
  Engine.register(music, 'music');
  const Music = { list: null, index: -1 };

  function playMusic(listId, index) {
    const list = PLAYLISTS[listId];
    if (!list || !list.tracks[index]) return;
    Engine.ensure();
    Engine.wire(music);
    if (Music.list === listId && Music.index === index) {
      music.paused ? music.play().catch(() => {}) : music.pause();
      return;
    }
    Music.list = listId;
    Music.index = index;
    const tr = list.tracks[index];
    music.src = tr.src;
    music.dataset.title = tr.title;
    music.dataset.context = list.label;
    music.play().catch(() => {});
    updateMusicUI();
    setMediaSession(tr.title, list.label);
  }
  const nextMusic = () => {
    if (!Music.list) return;
    const n = PLAYLISTS[Music.list].tracks.length;
    playMusic(Music.list, (Music.index + 1) % n);
  };
  music.addEventListener('ended', nextMusic);

  function updateMusicUI() {
    $$('[data-list]').forEach((el) => {
      const cur = el.dataset.list === Music.list && Number(el.dataset.index) === Music.index;
      el.classList.toggle('is-current', cur);
      el.classList.toggle('is-paused', cur && music.paused);
      el.setAttribute('aria-current', cur ? 'true' : 'false');
    });
    const scorePlaying = Music.list === 'score' && !music.paused;
    const heroBtn = $('#heroPlay');
    if (heroBtn) heroBtn.querySelector('.btn-icon').innerHTML = scorePlaying ? '&#10074;&#10074;' : '&#9654;';
    const orb = $('#orbPlay');
    if (orb) {
      const on = Music.list === 'listen' && !music.paused;
      orb.classList.toggle('is-playing', on);
      orb.setAttribute('aria-label', on ? 'Pause' : 'Play');
      $('#orbTitle').textContent = Music.list === 'listen' ? PLAYLISTS.listen.tracks[Music.index].title : 'Pick a track';
    }
  }
  ['play', 'pause'].forEach((ev) => music.addEventListener(ev, updateMusicUI));

  // Build a playlist (score cues or listen tracks), with lazily loaded durations
  function buildList(container, listId, cls) {
    if (!container) return;
    PLAYLISTS[listId].tracks.forEach((tr, i) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = cls;
      b.dataset.list = listId;
      b.dataset.index = i;
      b.innerHTML = `<span class="${cls}-num">${String(i + 1).padStart(2, '0')}</span>` +
        `<span class="${cls}-title"></span><span class="${cls}-time">&ndash;:&ndash;&ndash;</span>`;
      b.querySelector(`.${cls}-title`).textContent = tr.title;
      b.addEventListener('click', () => playMusic(listId, i));
      li.appendChild(b);
      container.appendChild(li);
    });
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      PLAYLISTS[listId].tracks.forEach((tr, i) => {
        const probe = new Audio();
        probe.preload = 'metadata';
        probe.addEventListener('loadedmetadata', () => {
          const el = container.querySelector(`[data-index="${i}"] .${cls}-time`);
          if (el) el.textContent = fmt(probe.duration);
          probe.removeAttribute('src');
          probe.load();
        }, { once: true });
        probe.src = tr.src;
      });
    }, { rootMargin: '200px' });
    io.observe(container);
  }
  buildList($('#cueList'), 'score', 'cue');
  buildList($('#trackList'), 'listen', 'track');

  $('#heroPlay')?.addEventListener('click', () => playMusic('score', Music.list === 'score' ? Music.index : 0));
  $('#orbPlay')?.addEventListener('click', () => playMusic('listen', Music.list === 'listen' ? Music.index : 0));

  // ===========================================================================
  // 01 WORK - reactive stage + filterable grid
  // ===========================================================================
  const video = $('#stageVideo');
  const frameEl = $('#stageFrame');
  const stage = $('#stage');
  let workIndex = 0;
  if (video) Engine.register(video, 'video');

  function loadWork(i, autoplay) {
    const item = WORK[i];
    if (!item || !video) return;
    workIndex = i;
    $('#stageClient').textContent = item.client;
    $('#stageTitle').textContent = item.title;
    $('#stageTags').innerHTML = item.tags.map((t) => `<li>${t}</li>`).join('');
    $$('.work-card').forEach((c) => c.classList.toggle('is-active', Number(c.dataset.index) === i));

    if (item.youtube) {
      Engine.pauseAll();
      video.pause();
      video.hidden = true;
      frameEl.hidden = false;
      frameEl.src = `https://www.youtube-nocookie.com/embed/${item.youtube}?rel=0&playsinline=1${autoplay ? '&autoplay=1' : ''}`;
    } else {
      frameEl.hidden = true;
      frameEl.src = 'about:blank';
      video.hidden = false;
      video.poster = item.poster;
      video.src = item.src;
      video.dataset.title = item.title;
      video.dataset.context = item.client;
      if (autoplay) {
        Engine.ensure();
        Engine.wire(video);
        video.play().catch(() => {});
      }
    }
  }

  // Stop an embedded YouTube clip when anything else starts
  Engine.onChange(() => {
    if (frameEl && !frameEl.hidden && Engine.playing()) {
      frameEl.src = 'about:blank';
      loadWork(WORK.findIndex((w) => !w.youtube), false);
    }
  });

  const grid = $('#workGrid');
  if (grid) {
    WORK.forEach((item, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'work-card';
      b.dataset.index = i;
      b.dataset.cat = item.cat.join(' ');
      b.innerHTML = `<img class="work-thumb" alt="" loading="lazy">` +
        `<span class="work-card-play">${item.youtube ? 'YouTube' : '&#9654; Play'}</span>` +
        `<span class="work-card-body"><span class="work-card-client"></span><span class="work-card-title"></span></span>`;
      b.querySelector('img').src = item.poster;
      b.querySelector('.work-card-client').textContent = item.client;
      b.querySelector('.work-card-title').textContent = item.title;
      b.addEventListener('click', () => {
        loadWork(i, true);
        stage.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
      });
      grid.appendChild(b);
    });
  }

  $$('.filters .chip').forEach((chip) => chip.addEventListener('click', () => {
    $$('.filters .chip').forEach((c) => c.classList.toggle('is-on', c === chip));
    const f = chip.dataset.filter;
    $$('.work-card').forEach((c) => { c.hidden = f !== 'all' && !c.dataset.cat.split(' ').includes(f); });
  }));

  loadWork(0, false);

  // Mirrored spectrum under the picture
  addViz($('#stageViz'), (v) => {
    const { ctx, w, h } = v;
    ctx.clearRect(0, 0, w, h);
    const bars = Math.min(96, Math.floor(w / 9));
    const bw = w / bars;
    const mid = h / 2;
    const active = Engine.current === video && !video.paused;
    for (let i = 0; i < bars; i++) {
      // low frequencies in the centre, highs toward the edges
      const pos = Math.abs(i - (bars - 1) / 2) / (bars / 2);
      const m = active ? magAt(pos * 0.95) : 0;
      const idle = 0.04 + 0.02 * Math.sin(i * 0.5 + performance.now() * 0.002);
      const bh = Math.max(1.5, (active ? m * m : idle) * mid * 0.95);
      ctx.fillStyle = `rgba(${ACCENT}, ${0.25 + (active ? m : 0) * 0.75})`;
      ctx.fillRect(i * bw + bw * 0.2, mid - bh, bw * 0.6, bh * 2);
    }
  });

  let stageLevel = -1;
  function updateStageGlow() {
    if (!stage) return;
    const lv = Engine.current === video && !video.paused ? A.level : 0;
    if (Math.abs(lv - stageLevel) > 0.01) {
      stageLevel = lv;
      stage.style.setProperty('--level', lv.toFixed(3));
    }
  }

  // ===========================================================================
  // 02 SCORE - a field of wheat that sways with the music
  // ===========================================================================
  let stalks = [];
  const pollen = [];
  addViz($('#fieldCanvas'), (v, t) => {
    const { ctx, w, h } = v;
    ctx.clearRect(0, 0, w, h);
    const scoreOn = Music.list === 'score' && !music.paused;
    const wind = t * 0.0005;
    const gust = REDUCED ? 0.4 : 1;

    for (const s of stalks) {
      const m = scoreOn ? magAt(s.pos * 0.8 + 0.02) : 0;
      s.e += (m - s.e) * 0.12;
      const sway = (Math.sin(wind * s.speed + s.phase + s.x * 0.003) * 0.6 + Math.sin(wind * 2.3 + s.x * 0.011) * 0.25) * gust;
      const bend = sway * (10 + s.z * 18) + s.e * s.dir * (14 + s.z * 30) * (0.5 + A.level);
      const hgt = s.h * (0.82 + s.e * 0.3);
      const tipX = s.x + bend, tipY = h - hgt;
      ctx.beginPath();
      ctx.moveTo(s.x, h);
      ctx.quadraticCurveTo(s.x + bend * 0.15, h - hgt * 0.55, tipX, tipY);
      ctx.strokeStyle = `rgba(${GOLD}, ${0.12 + s.z * 0.35 + s.e * 0.5})`;
      ctx.lineWidth = 0.6 + s.z * 1.1;
      ctx.stroke();
      // grain head
      ctx.beginPath();
      ctx.ellipse(tipX, tipY + 4, 1.2 + s.z * 1.4, 4 + s.z * 4, bend * 0.02, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.e > 0.45 ? '255, 214, 140' : GOLD}, ${0.2 + s.z * 0.4 + s.e * 0.6})`;
      ctx.fill();
      // highs release drifting pollen from the tips
      if (scoreOn && !REDUCED && s.e > 0.55 && Math.random() < 0.012 && pollen.length < 140) {
        pollen.push({ x: tipX, y: tipY, vx: (Math.random() - 0.3) * 0.4, vy: -0.25 - Math.random() * 0.5, life: 1 });
      }
    }
    for (let i = pollen.length - 1; i >= 0; i--) {
      const p = pollen[i];
      p.x += p.vx; p.y += p.vy; p.life -= 0.006;
      if (p.life <= 0) { pollen.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(255, 220, 160, ${p.life * 0.7})`;
      ctx.fillRect(p.x, p.y, 1.6, 1.6);
    }
  }, {
    onResize(v) {
      const count = Math.floor(v.w / 4.5);
      stalks = Array.from({ length: count }, () => {
        const z = Math.random(); // depth: 0 far, 1 near
        const x = Math.random() * v.w;
        return { x, z, pos: x / v.w, h: v.h * (0.35 + z * 0.6) * (0.85 + Math.random() * 0.15),
          phase: Math.random() * 6.28, speed: 0.8 + Math.random() * 0.5, dir: Math.random() < 0.5 ? -1 : 1, e: 0 };
      }).sort((a, b) => a.z - b.z);
    }
  });

  // ===========================================================================
  // 03 MIX - raw and mixed play in sync; switch which one you hear
  // ===========================================================================
  const dry = new Audio(), wet = new Audio();
  dry.preload = wet.preload = 'none';
  Engine.register(dry, 'ab');
  Engine.register(wet, 'ab');
  let abIndex = 0, abMode = 'mix';
  const abPlayBtn = $('#abPlay');

  function setABMode(mode) {
    abMode = mode;
    $$('.ab-switch button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    const ctx = Engine.ctx;
    [[dry, mode === 'dry'], [wet, mode === 'mix']].forEach(([el, on]) => {
      const n = Engine.nodes.get(el);
      if (n && ctx) n.gain.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.012);
    });
    wet.dataset.title = dry.dataset.title = AB_TRACKS[abIndex].title + (mode === 'mix' ? ' \u00B7 mixed' : ' \u00B7 raw');
    Engine.emit();
  }

  function loadAB(i, autoplay) {
    abIndex = i;
    const tr = AB_TRACKS[i];
    const wasPlaying = !wet.paused;
    dry.src = tr.dry;
    wet.src = tr.mix;
    dry.dataset.context = wet.dataset.context = 'Raw vs. mixed';
    $('#abTrack').textContent = tr.title;
    $$('#abTracks .chip').forEach((c, k) => c.classList.toggle('is-on', k === i));
    setABMode(abMode);
    if (autoplay || wasPlaying) playAB();
  }

  function playAB() {
    Engine.ensure();
    Engine.wire(dry);
    Engine.wire(wet);
    setABMode(abMode);
    dry.currentTime = wet.currentTime;
    wet.play().catch(() => {});
    dry.play().catch(() => {});
    setMediaSession(AB_TRACKS[abIndex].title, 'Raw vs. mixed');
  }
  const pauseAB = () => { wet.pause(); dry.pause(); };
  const toggleAB = () => (wet.paused ? playAB() : pauseAB());

  // keep the two files locked together
  function syncAB() {
    if (wet.paused || dry.paused) return;
    if (Math.abs(dry.currentTime - wet.currentTime) > 0.06) dry.currentTime = wet.currentTime;
  }
  wet.addEventListener('ended', () => { dry.pause(); loadAB((abIndex + 1) % AB_TRACKS.length, true); });
  ['play', 'pause'].forEach((ev) => wet.addEventListener(ev, () => {
    const on = !wet.paused;
    abPlayBtn.classList.toggle('is-playing', on);
    abPlayBtn.setAttribute('aria-label', on ? 'Pause' : 'Play');
  }));
  // if something else pauses one side, pause the other too
  dry.addEventListener('pause', () => { if (!wet.paused) wet.pause(); });
  wet.addEventListener('pause', () => { if (!dry.paused) dry.pause(); });

  abPlayBtn?.addEventListener('click', toggleAB);
  $$('.ab-switch button').forEach((b) => b.addEventListener('click', () => setABMode(b.dataset.mode)));
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'm' || e.key === 'M') setABMode(abMode === 'mix' ? 'dry' : 'mix');
  });

  const abTracksEl = $('#abTracks');
  AB_TRACKS.forEach((tr, i) => {
    const c = document.createElement('button');
    c.type = 'button';
    c.className = 'chip';
    c.textContent = tr.title;
    c.addEventListener('click', () => loadAB(i, true));
    abTracksEl?.appendChild(c);
  });
  loadAB(0, false);

  $('#abBar')?.addEventListener('click', (e) => {
    if (!isFinite(wet.duration)) return;
    const r = e.currentTarget.getBoundingClientRect();
    wet.currentTime = dry.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * wet.duration;
  });

  // Overlaid spectra: raw in grey, mix in orange
  const specDry = new Float32Array(1024), specWet = new Float32Array(1024);
  const smDry = new Float32Array(160).fill(-120), smWet = new Float32Array(160).fill(-120);
  const GRID_HZ = [50, 100, 200, 500, 1000, 2000, 5000, 10000];
  const LO = 30, HI = 16000, DBMIN = -100, DBMAX = -15;

  addViz($('#abCanvas'), (v) => {
    const { ctx, w, h } = v;
    ctx.clearRect(0, 0, w, h);
    const padB = 24;
    const plotH = h - padB;
    const xOf = (hz) => (Math.log(hz / LO) / Math.log(HI / LO)) * w;
    const yOf = (db) => plotH - ((Math.max(DBMIN, Math.min(DBMAX, db)) - DBMIN) / (DBMAX - DBMIN)) * (plotH - 40);

    ctx.font = `10px 'JetBrains Mono', monospace`;
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    GRID_HZ.forEach((hz) => {
      const x = Math.round(xOf(hz)) + 0.5;
      ctx.beginPath(); ctx.moveTo(x, 30); ctx.lineTo(x, plotH); ctx.stroke();
      ctx.fillText(hz >= 1000 ? hz / 1000 + 'k' : String(hz), x + 4, h - 8);
    });

    const nd = Engine.nodes.get(dry), nw = Engine.nodes.get(wet);
    const on = !wet.paused && nd && nw;
    if (!on) {
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.font = `13px 'JetBrains Mono', monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('Press play to compare', w / 2, plotH / 2 + 10);
      ctx.textAlign = 'left';
    }
    if (on) { nd.analyser.getFloatFrequencyData(specDry); nw.analyser.getFloatFrequencyData(specWet); }

    const pts = smDry.length;
    const b = binHz();
    for (let k = 0; k < pts; k++) {
      const hz = LO * Math.pow(HI / LO, k / (pts - 1));
      const fi = Math.min(1022, hz / b), i0 = Math.floor(fi), fr = fi - i0;
      const lerp = (arr) => arr[i0] + (arr[i0 + 1] - arr[i0]) * fr;
      const td = on ? lerp(specDry) : -120, tw = on ? lerp(specWet) : -120;
      smDry[k] += ((isFinite(td) ? td : -120) - smDry[k]) * 0.25;
      smWet[k] += ((isFinite(tw) ? tw : -120) - smWet[k]) * 0.25;
    }
    const drawCurve = (arr, stroke, fill, lw) => {
      ctx.beginPath();
      ctx.moveTo(0, plotH);
      for (let k = 0; k < pts; k++) ctx.lineTo((k / (pts - 1)) * w, yOf(arr[k]));
      ctx.lineTo(w, plotH);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.beginPath();
      for (let k = 0; k < pts; k++) {
        const x = (k / (pts - 1)) * w, y = yOf(arr[k]);
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    };
    const dryHeard = abMode === 'dry';
    const gWet = ctx.createLinearGradient(0, 30, 0, plotH);
    gWet.addColorStop(0, `rgba(${ACCENT}, ${dryHeard ? 0.12 : 0.35})`);
    gWet.addColorStop(1, `rgba(${ACCENT}, 0)`);
    drawCurve(smDry, `rgba(190, 186, 180, ${dryHeard ? 0.95 : 0.5})`, `rgba(150, 146, 140, ${dryHeard ? 0.22 : 0.1})`, dryHeard ? 2 : 1.2);
    drawCurve(smWet, `rgba(${ACCENT}, ${dryHeard ? 0.5 : 1})`, gWet, dryHeard ? 1.2 : 2);
  });

  // ===========================================================================
  // 04 LISTEN - radial spectrum
  // ===========================================================================
  addViz($('#orbCanvas'), (v, t) => {
    const { ctx, w, h } = v;
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;
    const r0 = Math.min(w, h) * 0.24;
    const on = Music.list === 'listen' && !music.paused;
    const bars = 120;
    const rot = REDUCED ? 0 : t * 0.00008;

    const g = ctx.createRadialGradient(cx, cy, r0 * 0.4, cx, cy, r0 * 2.2);
    g.addColorStop(0, `rgba(${ACCENT}, ${0.08 + (on ? A.bass * 0.35 : 0)})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < bars; i++) {
      const a = (i / bars) * Math.PI * 2 + rot;
      // mirror the spectrum so the ring is symmetrical
      const pos = i < bars / 2 ? i / (bars / 2) : (bars - i) / (bars / 2);
      const m = on ? magAt(pos * 0.9) : 0.05 + 0.03 * Math.sin(i * 0.35 + t * 0.0015);
      const len = 4 + m * m * r0 * 1.1;
      const inner = r0 + (on ? A.bass * 10 : 0);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * (inner + len), cy + Math.sin(a) * (inner + len));
      ctx.strokeStyle = `rgba(${pos > 0.55 ? GOLD : ACCENT}, ${0.25 + m * 0.75})`;
      ctx.lineWidth = Math.max(1.5, (Math.PI * 2 * r0) / bars * 0.55);
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, r0 - 8, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,255,255,${0.08 + (on ? A.level * 0.3 : 0)})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  // ===========================================================================
  // NOW-PLAYING DECK
  // ===========================================================================
  const deck = $('#deck');
  const deckToggle = $('#deckToggle');
  const deckFill = $('#deckBar .bar-fill');
  const deckTime = $('#deckTime');

  const groupOf = (el) => Engine.groups.get(el);
  const deckSource = () => (groupOf(Engine.current) === 'ab' ? wet : Engine.current);

  Engine.onChange(() => {
    const el = Engine.current;
    if (!el || !deck) return;
    deck.hidden = false;
    $('#deckTitle').textContent = el.dataset.title || '';
    $('#deckContext').textContent = el.dataset.context || '';
    const on = !deckSource().paused;
    deckToggle.classList.toggle('is-playing', on);
    deckToggle.setAttribute('aria-label', on ? 'Pause' : 'Play');
  });

  deckToggle?.addEventListener('click', () => {
    const el = Engine.current;
    if (!el) return;
    const g = groupOf(el);
    if (g === 'ab') return toggleAB();
    if (el.paused) { Engine.ensure(); el.play().catch(() => {}); } else el.pause();
  });
  $('#deckNext')?.addEventListener('click', () => {
    const g = groupOf(Engine.current);
    if (g === 'music') nextMusic();
    else if (g === 'ab') loadAB((abIndex + 1) % AB_TRACKS.length, true);
    else if (g === 'video') {
      let n = workIndex;
      do { n = (n + 1) % WORK.length; } while (WORK[n].youtube);
      loadWork(n, true);
    }
  });
  $('#deckBar')?.addEventListener('click', (e) => {
    const el = deckSource();
    if (!el || !isFinite(el.duration)) return;
    const r = e.currentTarget.getBoundingClientRect();
    const tt = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * el.duration;
    el.currentTime = tt;
    if (el === wet) dry.currentTime = tt;
  });

  const abFill = $('#abBar .bar-fill');
  function updateDeckProgress() {
    const el = deckSource();
    if (el && deckFill) {
      const p = isFinite(el.duration) && el.duration ? el.currentTime / el.duration : 0;
      deckFill.style.width = (p * 100).toFixed(2) + '%';
      deckTime.textContent = fmt(el.currentTime);
    }
    if (abFill) abFill.style.width = (isFinite(wet.duration) && wet.duration ? (wet.currentTime / wet.duration) * 100 : 0).toFixed(2) + '%';
  }

  addViz($('#deckViz'), (v) => {
    const { ctx, w, h } = v;
    ctx.clearRect(0, 0, w, h);
    const bars = 12, bw = w / bars;
    for (let i = 0; i < bars; i++) {
      const m = Engine.playing() ? magAt(i / bars * 0.9) : 0.05;
      const bh = Math.max(2, m * m * h);
      ctx.fillStyle = `rgba(${ACCENT}, ${0.4 + m * 0.6})`;
      ctx.fillRect(i * bw + 1, (h - bh) / 2, bw - 2, bh);
    }
  });

  // Lock-screen / headphone controls
  function setMediaSession(title, album) {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title, artist: 'Audio Design Studios', album });
      navigator.mediaSession.setActionHandler('nexttrack', () => $('#deckNext').click());
    } catch (e) { /* not supported */ }
  }

  // ===========================================================================
  // PAGE CHROME - sticky header, reveal-on-scroll, lazy about video, year
  // ===========================================================================
  const nav = $('#nav');
  const onScroll = () => nav?.classList.toggle('is-solid', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const reveal = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); reveal.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  $$('.section-head, .stage, .service, .score-inner, .ab, .listen-grid, .about-copy, .about-media, .contact-copy, .contact-form')
    .forEach((el) => { el.classList.add('reveal'); reveal.observe(el); });

  const aboutVideo = $('#aboutVideo');
  if (aboutVideo) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!aboutVideo.src) aboutVideo.src = aboutVideo.dataset.src;
        aboutVideo.play().catch(() => {});
      } else aboutVideo.pause();
    }, { rootMargin: '200px' }).observe(aboutVideo);
  }

  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  requestAnimationFrame(frame);
})();
