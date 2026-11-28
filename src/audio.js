/* audio.js - soft reed-organ sound effects and a small band sequencer.
   Voices are additive "organ stops" run through a low-pass filter, so everything stays warm.
   Music is written as bars of chords + melody (see TRACKS) in the harmonic language of
   1930s country and western-swing radio: I-IV-V, secondary dominants (V7/V, V7/ii), the
   minor iv "sentimental" chord, boom-chick and waltz bass, and turnarounds. */
(function () {
  'use strict';
  const G = window.G = window.G || {};

  G.audio = (function () {
    let ac = null, master = null, tone_lp = null, noiseBuf = null, muted = false, pending = null;
    let sched = null, musicBus = null, curName = null;
    const waves = {};
    try { muted = localStorage.getItem('mockingbird-muted') === '1'; } catch (e) { /* ignore */ }
    const mtof = n => 440 * Math.pow(2, (n - 69) / 12);

    /* ---------- note + chord helpers ---------- */
    const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    function noteNum(s) {
      const m = /^([A-G])([#b]?)(\d)$/.exec(s);
      if (!m) throw new Error('bad note ' + s);
      return 12 * (parseInt(m[3], 10) + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    }
    function pcOf(name) {                          // 'F#' / 'Bb' / 'G' -> pitch class
      const m = /^([A-G])([#b]?)$/.exec(name);
      return (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
    }
    function parseChord(c) {
      const m = /^([A-G][#b]?)(m|7|dim)?(?:\/([A-G][#b]?))?$/.exec(c);
      if (!m) throw new Error('bad chord ' + c);
      const root = pcOf(m[1]), q = m[2] || '';
      const iv = q === 'm' ? [0, 3, 7] : q === '7' ? [0, 4, 7, 10] : q === 'dim' ? [0, 3, 6] : [0, 4, 7];
      return { root, iv, bass: m[3] ? pcOf(m[3]) : root };
    }
    const inRange = (pc, lo) => { let n = lo; while (n % 12 !== pc) n++; return n; };   // first note >= lo with this pitch class

    function parseBar(str) {
      return str.trim().split(/\s+/).map(tok => {
        const [n, d] = tok.split(':');
        return { n: n === 'r' ? null : noteNum(n), d: parseFloat(d) };
      });
    }

    /* ---------- music scores ---------- */
    const TRACKS = {
      /* waltz, G major: AA' (statement + answer), B (bridge, climbing sequence), A'' (return) */
      title: { bpm: 92, beats: 3, style: 'waltz', lead: 'flute', harmony: [16, 32], vol: 1,
        chords: ['G', 'G', 'C', 'G', 'G', 'Em', 'A7', 'D7', 'G', 'G/B', 'C', 'Cm', 'G', 'D7', 'G', 'D7',
                 'C', 'C', 'G', 'G', 'A7', 'A7', 'D7', 'D7', 'C', 'Cm', 'G', 'Em', 'A7', 'D7', 'G', 'G'],
        mel: ['G4:2 B4:1', 'D5:2 B4:1', 'E5:1.5 D5:.5 C5:1', 'B4:3',
              'B4:1 D5:1 G5:1', 'E5:2 D5:.5 B4:.5', 'C#5:1.5 B4:.5 A4:1', 'A4:1 C5:1 D5:1',
              'G4:2 B4:1', 'D5:2 B4:1', 'E5:1.5 D5:.5 C5:1', 'Eb5:2 C5:1',
              'B4:1 G4:1 D5:1', 'C5:1.5 B4:.5 A4:1', 'G4:3', 'r:1 A4:1 D5:1',
              'E5:1 G5:1 E5:1', 'C5:2 E5:1', 'B4:1 D5:1 G5:1', 'G5:2 D5:1',
              'E5:1 A5:1 E5:1', 'C#5:2 E5:1', 'F#5:1.5 E5:.5 D5:1', 'A4:2 C5:1',
              'C5:1 E5:1 G5:1', 'Eb5:2 D5:1', 'B4:2 D5:1', 'E5:1.5 D5:.5 B4:1',
              'C#5:1 E5:1 A4:1', 'D5:2 C5:1', 'B4:1 D5:1 G5:1', 'G4:3'] },

      /* street music: two-beat boom-chick with a walking bass at phrase ends, C major, circle-of-fifths bridge */
      town: { bpm: 108, beats: 4, style: 'twobeat', lead: 'flute', harmony: [16, 32], vol: 1,
        chords: ['C', 'C', 'F', 'C', 'C', 'E7', 'A7', 'D7', 'C', 'C/E', 'F', 'Fm', 'C', 'G7', 'C', 'G7',
                 'F', 'F', 'C', 'C', 'D7', 'D7', 'G7', 'G7', 'F', 'Fm', 'C', 'A7', 'D7', 'G7', 'C', 'C'],
        mel: ['E5:1 G5:1 E5:.5 D5:.5 C5:1', 'D5:1 E5:1 C5:2', 'F5:1 A5:1 F5:.5 E5:.5 D5:1', 'E5:1.5 D5:.5 C5:2',
              'G4:1 C5:1 E5:1 G5:1', 'B4:1 G#4:1 B4:1 E5:1', 'C#5:1 E5:1 A5:.5 G5:.5 E5:1', 'D5:1 F#5:1 A4:1 C5:1',
              'E5:1 G5:1 E5:.5 D5:.5 C5:1', 'D5:1 E5:1 G5:2', 'A5:1 F5:1 C5:1 A4:1', 'Ab4:1 C5:1 F5:2',
              'G5:1 E5:1 C5:1 E5:1', 'D5:1 F5:1 B4:2', 'C5:2 E5:1 G5:1', 'G5:1.5 F5:.5 D5:1 B4:1',
              'A5:1 A5:.5 G5:.5 F5:1 A5:1', 'A5:2 F5:2', 'G5:1 E5:1 G5:2', 'E5:2 C5:2',
              'F#5:1 A5:1 F#5:.5 E5:.5 D5:1', 'A4:1 D5:1 F#5:2', 'G5:1 F5:1 D5:1 B4:1', 'D5:2 G4:2',
              'F5:1 A5:1 C6:1 A5:1', 'Ab5:1 F5:1 C5:2', 'G5:2 E5:2', 'E5:1 C#5:1 A4:1 C#5:1',
              'D5:1 F#5:1 A5:1 F#5:1', 'G5:1 F5:1 D5:1 B4:1', 'C5:1 E5:1 G5:1 E5:1', 'C5:3 r:1'] },

      /* parlor waltz for the house: slow, sparse, plagal Gm colour in the middle */
      house: { bpm: 74, beats: 3, style: 'parlor', lead: 'flute', harmony: [8, 16], vol: 0.85,
        chords: ['D', 'G', 'D', 'A7', 'D', 'Bm', 'E7', 'A7', 'D', 'D/F#', 'G', 'Gm', 'D', 'A7', 'D', 'A7',
                 'Bm', 'G', 'D', 'D/F#', 'G', 'Em', 'A7', 'D'],
        mel: ['F#4:2 A4:1', 'B4:2 A4:1', 'A4:2 F#4:1', 'E4:3',
              'F#4:1 A4:1 D5:1', 'D5:2 B4:1', 'E5:2 B4:1', 'A4:2 C#5:1',
              'F#4:2 A4:1', 'D5:2 A4:1', 'B4:2 D5:1', 'Bb4:2 G4:1',
              'A4:1 F#4:1 A4:1', 'C#5:2 A4:1', 'D5:3', 'E5:1.5 D5:.5 C#5:1',
              'F#5:2 D5:1', 'B4:1 D5:1 G5:1', 'A4:2 D5:1', 'F#5:2 E5:1',
              'D5:2 B4:1', 'G4:1 B4:1 E5:1', 'C#5:2 E5:1', 'D5:3'] },

      /* chase music for scraps: A minor gallop, major bridge, E7 to bring it back round */
      battle: { bpm: 144, beats: 4, style: 'gallop', lead: 'reed', harmony: null, vol: 0.9,
        chords: ['Am', 'Am', 'E7', 'Am', 'Dm', 'Am', 'E7', 'Am', 'Am', 'G', 'C', 'E7', 'Dm', 'Am', 'E7', 'E7',
                 'C', 'C', 'G', 'G', 'F', 'F', 'E7', 'E7'],
        mel: ['A4:.5 C5:.5 E5:1 A5:1 E5:1', 'C5:.5 E5:.5 A5:1 G5:.5 E5:.5 C5:1', 'B4:.5 G#4:.5 B4:1 E5:1 D5:1', 'C5:1 A4:1 A4:2',
              'D5:.5 F5:.5 A5:1 F5:1 D5:1', 'E5:.5 A5:.5 C6:1 A5:1 E5:1', 'G#5:1 B5:1 E5:.5 D5:.5 B4:1', 'A4:1 C5:1 A4:2',
              'A4:.5 C5:.5 E5:1 A5:1 E5:1', 'B4:.5 D5:.5 G5:1 D5:1 B4:1', 'C5:.5 E5:.5 G5:1 C6:1 G5:1', 'B4:1 G#4:1 E5:2',
              'F5:1 D5:1 A4:1 D5:1', 'C5:1 E5:1 A5:2', 'G#5:1 E5:1 D5:1 B4:1', 'E5:3 r:1',
              'G5:.5 E5:.5 G5:.5 E5:.5 C6:2', 'E5:1 G5:1 E5:2', 'D5:.5 G5:.5 B5:1 G5:1 D5:1', 'G5:2 B4:2',
              'A5:.5 F5:.5 C5:1 F5:1 A5:1', 'C6:2 A5:2', 'B5:1 G#5:1 E5:1 B4:1', 'E5:2 G#4:2'] },

      /* the dread: slow E minor, long notes, B7 pulling at the ear */
      dread: { bpm: 64, beats: 4, style: 'sparse', lead: 'flute', harmony: null, vol: 0.9,
        chords: ['Em', 'Em', 'C', 'B7', 'Em', 'Am', 'B7', 'Em', 'Em', 'Em/G', 'Am', 'Em', 'C', 'D', 'B7', 'B7'],
        mel: ['B4:2 E5:2', 'G5:2 F#5:1 E5:1', 'E5:2 C5:2', 'D#5:2 F#5:2',
              'E5:2 B4:2', 'C5:2 A4:2', 'F#5:2 D#5:2', 'E5:4',
              'B4:1 E5:1 G5:2', 'F#5:1 E5:1 B4:2', 'A5:2 E5:2', 'G5:2 E5:2',
              'G5:2 E5:2', 'A5:2 F#5:2', 'D#5:2 F#5:1 A5:1', 'F#5:3 r:1'] }
    };

    /* ---------- score -> timed events (in beats) ---------- */
    function build(track) {
      const ev = [], B = track.beats, n = track.chords.length;
      const key = track.key;
      for (let bar = 0; bar < n; bar++) {
        const t0 = bar * B, ch = parseChord(track.chords[bar]), next = parseChord(track.chords[(bar + 1) % n]);
        const sec2 = track.harmony && bar >= track.harmony[0] && bar < track.harmony[1];
        // melody
        let t = t0;
        parseBar(track.mel[bar]).forEach(x => {
          if (x.n != null) {
            ev.push({ t, d: x.d * 0.92, f: x.n, v: track.lead, vol: 0.05 * track.vol });
            if (sec2 && x.d >= 1) ev.push({ t, d: x.d * 0.92, f: thirdBelow(x.n, track), v: 'reed', vol: 0.02 * track.vol });
          }
          t += x.d;
        });
        // accompaniment
        const bassHi = inRange(ch.bass, 40), bassFifth = inRange((ch.root + 7) % 12, 40);
        const root = bassHi > 50 ? bassHi - 12 : bassHi;
        const fifth = bassFifth > 52 ? bassFifth - 12 : bassFifth;
        const chordNotes = ch.iv.map(i => inRange((ch.root + i) % 12, 55)).map(x => x > 67 ? x - 12 : x);
        const stab = (tt, d, vol) => chordNotes.forEach(c => ev.push({ t: tt, d, f: c, v: 'reed', vol: vol * track.vol }));
        const bas = (tt, d, f, vol) => ev.push({ t: tt, d, f, v: 'bass', vol: vol * track.vol });
        const st = track.style;
        if (st === 'waltz') {
          bas(t0, 1.4, root, 0.06); stab(t0 + 1, 0.8, 0.014); stab(t0 + 2, 0.8, 0.014);
        } else if (st === 'parlor') {
          bas(t0, 2.4, root, 0.05); stab(t0 + 1, 1.8, 0.011);
        } else if (st === 'twobeat') {
          const nr = inRange(next.root, 40), nroot = nr > 50 ? nr - 12 : nr;
          if (bar % 4 === 3) {                                // walking bass into the next phrase
            const third = root + (ch.iv[1] || 4);
            bas(t0, 0.9, root, 0.06); bas(t0 + 1, 0.9, third, 0.05); bas(t0 + 2, 0.9, fifth, 0.05); bas(t0 + 3, 0.9, nroot - 1, 0.05);
            stab(t0 + 1.5, 0.4, 0.011); stab(t0 + 3.5, 0.4, 0.011);
          } else {
            bas(t0, 1.2, root, 0.06); stab(t0 + 1, 0.7, 0.014); bas(t0 + 2, 1.2, fifth, 0.055); stab(t0 + 3, 0.7, 0.014);
          }
        } else if (st === 'gallop') {
          for (let k = 0; k < 8; k++) {
            if (k % 2 === 0) bas(t0 + k * 0.5, 0.45, k % 4 === 0 ? root : fifth, 0.052);
            else stab(t0 + k * 0.5, 0.3, 0.011);
          }
        } else if (st === 'sparse') {
          bas(t0, 2.8, root, 0.05); bas(t0 + 2, 1.8, fifth, 0.04);
          chordNotes.forEach(c => ev.push({ t: t0, d: 3.8, f: c, v: 'pad', vol: 0.011 * track.vol }));
        }
      }
      ev.sort((a, b) => a.t - b.t);
      return { ev, len: n * B };
    }
    const MAJ = [0, 2, 4, 5, 7, 9, 11];
    function thirdBelow(m, track) {                     // diatonic third below in the track's home major scale
      const tonic = { title: 7, town: 0, house: 2, battle: 0, dread: 4 }[track.name];
      const rel = ((m - tonic) % 12 + 12) % 12;
      for (const down of [3, 4]) {                      // minor or major third, whichever stays in the scale
        const c = ((rel - down) % 12 + 12) % 12;
        if (MAJ.includes(c)) return m - down;
      }
      return m - 4;
    }
    Object.keys(TRACKS).forEach(k => { TRACKS[k].name = k; });

    /* ---------- audio graph ---------- */
    function organWave(imag) {
      const real = new Float32Array(imag.length), im = Float32Array.from(imag);
      return ac.createPeriodicWave(real, im);
    }
    function init() {
      if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ac = new AC();
        master = ac.createGain(); master.gain.value = muted ? 0 : 0.55;
        tone_lp = ac.createBiquadFilter(); tone_lp.type = 'lowpass'; tone_lp.frequency.value = 2100; tone_lp.Q.value = 0.4;
        master.connect(tone_lp); tone_lp.connect(ac.destination);
        waves.flute = organWave([0, 1, 0.14, 0.04, 0.01]);
        waves.reed = organWave([0, 1, 0.55, 0.3, 0.14, 0.07]);
        waves.bass = organWave([0, 1, 0.22, 0.05]);
        waves.pad = organWave([0, 1, 0.3, 0.12]);
        waves.soft = organWave([0, 1, 0.08]);
        const nb = ac.sampleRate * 1.5, buf = ac.createBuffer(1, nb, ac.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < nb; i++) d[i] = Math.random() * 2 - 1;
        noiseBuf = buf;
        if (pending) { const p = pending; pending = null; music(p); }
      } catch (e) { ac = null; }
    }
    const ATT = { flute: 0.03, reed: 0.04, bass: 0.02, pad: 0.35, soft: 0.012 };
    const REL = { flute: 0.12, reed: 0.1, bass: 0.1, pad: 0.5, soft: 0.1 };

    /* one organ note. 'dest' defaults to the master bus; 'lfo' adds a gentle tremulant. */
    function note(freq, dur, voice, vol, when, dest, lfo) {
      if (!ac || muted) return;
      const t = (when == null ? ac.currentTime : when);
      const o = ac.createOscillator(), g = ac.createGain();
      o.setPeriodicWave(waves[voice] || waves.soft);
      o.frequency.setValueAtTime(freq, t);
      const a = ATT[voice] || 0.02, r = REL[voice] || 0.1;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + a);
      g.gain.setValueAtTime(vol * 0.85, t + Math.max(a, dur * 0.6));
      g.gain.linearRampToValueAtTime(0.0001, t + dur + r);
      if (lfo) lfo.connect(o.detune);
      o.connect(g); g.connect(dest || master);
      o.start(t); o.stop(t + dur + r + 0.05);
    }
    function glide(f0, f1, dur, voice, vol, when) {
      if (!ac || muted) return;
      const t = (when == null ? ac.currentTime : when);
      const o = ac.createOscillator(), g = ac.createGain();
      o.setPeriodicWave(waves[voice] || waves.soft);
      o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.03);
      g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.08);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.15);
    }
    function noise(dur, when, type, freq, q, vol, att) {
      if (!ac || muted || !noiseBuf) return;
      const t = (when == null ? ac.currentTime : when);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + (att || 0.01));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(master);
      s.start(t, Math.random() * 0.9); s.stop(t + dur + 0.02);
    }

    /* ---------- sound effects: soft organ stops, no sharp edges ---------- */
    let blipStep = 0;
    const BLIPS = [330, 392, 440, 392, 349, 392];
    const SFX = {
      blip()   { note(BLIPS[blipStep++ % BLIPS.length], 0.05, 'soft', 0.011); },
      select() { note(392, 0.09, 'flute', 0.03); note(523, 0.14, 'flute', 0.03, ac && ac.currentTime + 0.07); },
      move()   { note(330, 0.04, 'soft', 0.016); },
      back()   { note(392, 0.07, 'soft', 0.026); note(294, 0.1, 'soft', 0.024, ac && ac.currentTime + 0.06); },
      bump()   { note(98, 0.1, 'bass', 0.07); },
      hit()    { noise(0.12, null, 'lowpass', 700, 0.6, 0.12, 0.004); note(130, 0.14, 'bass', 0.09); },
      hurt()   { glide(240, 120, 0.24, 'reed', 0.04); noise(0.1, null, 'lowpass', 500, 0.5, 0.06, 0.004); },
      miss()   { noise(0.16, null, 'bandpass', 900, 0.7, 0.05, 0.05); },
      heal()   { [392, 494, 587, 784].forEach((f, i) => note(f, 0.22, 'flute', 0.032, ac && ac.currentTime + i * 0.11)); },
      level()  { [392, 494, 587, 784, 988].forEach((f, i) => note(f, 0.45, 'flute', 0.03, ac && ac.currentTime + i * 0.12)); note(196, 1.0, 'bass', 0.05); },
      encounter() { [220, 262, 311].forEach((f, i) => note(f, 0.5, 'reed', 0.04, ac && ac.currentTime + i * 0.13)); noise(0.5, null, 'bandpass', 600, 0.6, 0.04, 0.2); },
      door()   { note(196, 0.12, 'bass', 0.06); note(147, 0.22, 'bass', 0.06, ac && ac.currentTime + 0.1); },
      rustle() { for (let i = 0; i < 7; i++) noise(0.09, ac && ac.currentTime + i * 0.07 + Math.random() * 0.03, 'bandpass', 1500 + Math.random() * 900, 0.8, 0.05, 0.02); },
      crunch() {                                           // stepping through dry leaves and stalks
        if (!ac) return;
        const t0 = ac.currentTime;
        for (let i = 0; i < 13; i++) {
          const d = i * 0.1 + Math.random() * 0.06, grow = 0.4 + i / 20;
          noise(0.08, t0 + d, 'bandpass', 900 + Math.random() * 1100, 0.9, 0.11 * grow, 0.006);
          if (i % 3 === 0) note(70 + Math.random() * 20, 0.08, 'bass', 0.04 * grow, t0 + d);
        }
      },
      slap()   { noise(0.1, null, 'lowpass', 1100, 0.7, 0.14, 0.003); note(110, 0.14, 'bass', 0.1); },
      win()    { [392, 494, 587, 494, 587, 784].forEach((f, i) => note(f, 0.3, 'flute', 0.034, ac && ac.currentTime + i * 0.14)); },
      lose()   { [330, 294, 247, 196].forEach((f, i) => note(f, 0.5, 'reed', 0.04, ac && ac.currentTime + i * 0.28)); },
      page()   { note(587, 0.05, 'soft', 0.018); },
      shutter(){ glide(180, 110, 0.3, 'reed', 0.035); noise(0.3, null, 'bandpass', 400, 1.2, 0.04, 0.1); }
    };
    function sfx(name) { if (!ac) init(); const f = SFX[name]; if (f && ac) f(); }

    /* ---------- the band ---------- */
    function schedule() {
      if (!ac || !sched) return;
      const s = sched, spb = 60 / s.track.bpm;
      while (true) {
        const e = s.ev[s.i];
        const when = s.start + (e.t * spb);
        if (when > ac.currentTime + 0.35) break;
        if (when >= ac.currentTime - 0.05) note(mtof(e.f), Math.max(0.05, e.d * spb), e.v, e.vol, Math.max(when, ac.currentTime), s.bus, e.v === 'flute' ? s.lfo : null);
        s.i++;
        if (s.i >= s.ev.length) { s.i = 0; s.start += s.len * spb; }
      }
    }
    function stop(fade) {
      if (sched) {
        clearInterval(sched.timer);
        const bus = sched.bus, lfo = sched.lfoOsc;
        if (ac && bus) {
          bus.gain.cancelScheduledValues(ac.currentTime);
          bus.gain.setValueAtTime(bus.gain.value, ac.currentTime);
          bus.gain.linearRampToValueAtTime(0.0001, ac.currentTime + (fade == null ? 0.25 : fade));
          setTimeout(() => { try { lfo.stop(); bus.disconnect(); } catch (e) { /* ignore */ } }, 600);
        }
        sched = null;
      }
      curName = null; G.audio.current = null;
    }
    function music(name) {
      if (curName === name && sched) return;
      if (!ac) { pending = name; G.audio.current = name; curName = name; return; }
      stop();
      const track = TRACKS[name]; if (!track) return;
      const built = build(track);
      const bus = ac.createGain(); bus.gain.value = 1; bus.connect(master);
      const lfo = ac.createOscillator(), lg = ac.createGain();            // slow tremulant on the flute stop
      lfo.frequency.value = 5.2; lg.gain.value = 5; lfo.connect(lg); lfo.start();
      sched = { track, ev: built.ev, len: built.len, i: 0, start: ac.currentTime + 0.12, bus, lfo: lg, lfoOsc: lfo };
      sched.timer = setInterval(schedule, 60);
      curName = name; G.audio.current = name;
    }
    function setMuted(v) {
      muted = !!v;
      try { localStorage.setItem('mockingbird-muted', muted ? '1' : '0'); } catch (e) { /* ignore */ }
      if (master) master.gain.value = muted ? 0 : 0.55;
    }
    return { init, sfx, music, stop, setMuted, isMuted: () => muted, current: null, _tracks: TRACKS, _build: build };
  })();
})();
