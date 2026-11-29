/* story_piano.js - STORY (Chili Cook-Off). The piano in the corner of the hall: edit the music that is
   playing, then COMMIT it. The committed song is saved with the game (G.S.music) and plays in every room.
   The editor works on a draft, so nothing changes until you commit (or LISTEN to hear the draft).
   A song is 8 bars: one chord and four quarter-note slots per bar (see G.HALL_DEFAULT in story_music.js). */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story;
  const O = G.OBJECTS;
  const { CR, LV, IN, RB, BT, AM, SK, PE } = G.C;

  const NOTES = ['r', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'];
  const CHORDS = ['C', 'Dm', 'Em', 'F', 'G', 'G7', 'Am', 'E7', 'A7', 'D7', 'Fm'];
  const FEELS = [['twobeat', 'BOOM-CHICK'], ['parlor', 'PARLOR'], ['gallop', 'GALLOP'], ['sparse', 'SPARSE']];
  const TEMPOS = [84, 96, 112, 126, 144];
  const clone = x => JSON.parse(JSON.stringify(x));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  /* ---------------- save data ---------------- */
  const validSong = m => m && Array.isArray(m.chords) && m.chords.length === 8 && Array.isArray(m.mel) && m.mel.length === 8 &&
    m.mel.every(b => Array.isArray(b) && b.length === 4 && b.every(n => NOTES.includes(n))) && m.chords.every(c => CHORDS.includes(c)) &&
    FEELS.some(f => f[0] === m.style) && m.bpm > 40 && m.bpm < 220;
  const baseNew = S.newSave;
  S.newSave = function () { const s = baseNew(); s.music = clone(G.HALL_DEFAULT); return s; };
  const baseLoad = S.loadSave;
  S.loadSave = function (raw) { const s = baseLoad(raw); s.music = validSong(raw.music) ? Object.assign(clone(raw.music), { rev: raw.music.rev | 0 }) : clone(G.HALL_DEFAULT); return s; };

  function applyMusic() { G.audio.addTracks({ hall: G.songToTrack(G.S.music) }); }
  const baseApply = S.applyFlags;
  S.applyFlags = function () { baseApply(); applyMusic(); };
  function replayHall() { G.audio.stop(0.05); G.audio.music('hall'); }

  /* ---------------- the editor screen ---------------- */
  let draft = null, cur = null;                       // cur = { row: 0 chord / 1 notes, bar, beat, edit }
  const X0 = 8, BW = 18, NY = 94;                     // grid left edge, bar width, y of the bottom note row

  function drawEditor() {
    const m = G.S.music, dirty = !same(draft, m);
    G.rect(0, 0, 160, 144, PE); G.rect(0, 0, 160, 12, IN); G.rect(0, 140, 160, 4, IN);
    G.text('PIANO  COMMIT #' + m.rev + (dirty ? ' *' : ''), 4, 3, CR);
    for (let bar = 0; bar < 8; bar++) {
      const x = X0 + bar * BW;
      G.rect(x, 16, BW - 1, 11, IN); G.rect(x + 1, 17, BW - 3, 9, CR); G.text(draft.chords[bar], x + 2, 19, IN);
      if (cur.row === 0 && cur.bar === bar) G.rect(x - 1, 15, BW + 1, 13, RB), G.rect(x, 16, BW - 1, 11, IN), G.rect(x + 1, 17, BW - 3, 9, BT), G.text(draft.chords[bar], x + 2, 19, IN);
      G.rect(x - 1, 31, 1, 68, LV);
      for (let beat = 0; beat < 4; beat++) {
        const bx = x + beat * 4 + 1, n = NOTES.indexOf(draft.mel[bar][beat]);
        if (cur.row === 1 && cur.bar === bar && cur.beat === beat) G.rect(bx - 1, 31, 4, 68, cur.edit ? AM : BT);
        if (n === 0) G.rect(bx, NY + 3, 2, 1, IN); else G.rect(bx, NY - n * 4, 2, 3, IN);
      }
    }
    G.rect(X0 - 1, 31, 1, 68, LV); G.rect(X0 + 8 * BW - 1, 31, 1, 68, LV);
    const note = draft.mel[cur.bar][cur.beat];
    G.text(cur.row === 0 ? 'BAR ' + (cur.bar + 1) + '  CHORD ' + draft.chords[cur.bar] : 'BAR ' + (cur.bar + 1) + '  BEAT ' + (cur.beat + 1) + '  ' + (note === 'r' ? 'REST' : note), 8, 104, IN);
    G.text(cur.edit ? 'UP/DOWN: PITCH  A: DONE' : 'A: EDIT   B: MENU', 8, 116, IN);
    G.text('BPM ' + draft.bpm + '  ' + FEELS.find(f => f[0] === draft.style)[1], 8, 128, IN);
  }

  function commit() {
    draft.rev = G.S.music.rev + 1;
    G.S.music = clone(draft);
    applyMusic(); replayHall(); G.audio.sfx('win'); G.autosave();
  }

  async function menu() {
    while (true) {
      const feel = FEELS.find(f => f[0] === draft.style)[1];
      const i = await G.ask(['LISTEN', 'TEMPO ' + draft.bpm, 'FEEL ' + feel, 'COMMIT', 'UNDO ALL', 'LEAVE'], { x: 70, y: 36, w: 86, rows: 6 });
      if (i < 0) return false;
      if (i === 0) { G.audio.addTracks({ draft: G.songToTrack(draft) }); G.audio.stop(0.05); G.audio.music('draft'); }
      else if (i === 1) draft.bpm = TEMPOS[(TEMPOS.indexOf(draft.bpm) + 1) % TEMPOS.length] || TEMPOS[0];
      else if (i === 2) draft.style = FEELS[(FEELS.findIndex(f => f[0] === draft.style) + 1) % FEELS.length][0];
      else if (i === 3) { commit(); await G.say('COMMIT #' + G.S.music.rev + '. The whole hall now plays your song.'); }
      else if (i === 4) draft = clone(G.S.music);
      else if (i === 5) {
        if (!same(draft, G.S.music)) {
          const k = await G.ask(['COMMIT', 'DISCARD', 'KEEP EDITING'], { x: 70, y: 36, w: 86, rows: 3 });
          if (k < 0 || k === 2) continue;
          if (k === 0) commit();
        }
        return true;
      }
    }
  }

  async function openPiano() {
    G.unlock('piano');
    draft = clone(G.S.music); cur = { row: 1, bar: 0, beat: 0, edit: false };
    await G.say('The old upright piano. Nobody has played it since the roof first leaked. Agnes sits, and her fingers remember.');
    G.overlays.push(drawEditor);
    try {
      G.input.clear();
      let done = false;
      while (!done) {
        await G.frame();
        const b = G.input.pop();
        if (!b) continue;
        const mel = cur.row === 1;
        if (b === 'left' || b === 'right') {
          const d = b === 'right' ? 1 : -1;
          if (mel) { const k = (cur.bar * 4 + cur.beat + d + 32) % 32; cur.bar = k >> 2; cur.beat = k & 3; } else cur.bar = (cur.bar + d + 8) % 8;
          G.audio.sfx('move');
        } else if (b === 'up' || b === 'down') {
          if (cur.edit) {
            const n = NOTES.indexOf(draft.mel[cur.bar][cur.beat]), d = b === 'up' ? 1 : -1;
            draft.mel[cur.bar][cur.beat] = NOTES[(n + d + NOTES.length) % NOTES.length]; G.audio.sfx('move');
          } else cur.row = b === 'up' ? 0 : 1;
        } else if (b === 'a') {
          if (mel) { cur.edit = !cur.edit; G.audio.sfx('select'); }
          else {
            const k = await G.ask(CHORDS, { x: 100, y: 30, w: 56, rows: 7, idx: Math.max(0, CHORDS.indexOf(draft.chords[cur.bar])) });
            if (k >= 0) draft.chords[cur.bar] = CHORDS[k];
          }
        } else if (b === 'b' || b === 'start') {
          if (cur.edit) cur.edit = false; else done = await menu();
        }
      }
    } finally {
      G.overlays.splice(G.overlays.indexOf(drawEditor), 1);
      if (G.audio.current !== 'hall') replayHall();
    }
  }
  O['hall:1,1'] = O['hall:2,1'] = openPiano;
})();
