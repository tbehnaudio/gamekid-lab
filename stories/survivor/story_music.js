/* story_music.js - STORY (Survivor test island). Two original tunes, written as bars of chords + melody.
   tonic = pitch class of the home major scale (C=0 ... B=11). */
(function () {
  'use strict';
  const G = window.G;

  /* the title: slow and wide, B minor over long low notes */
  const title = { tonic: 2, bpm: 72, beats: 4, style: 'sparse', lead: 'soft', harmony: null, vol: 0.9,
    chords: ['Bm', 'G', 'D', 'A', 'Bm', 'G', 'A7', 'D'],
    mel: ['B4:2 D5:2', 'B4:3 r:1', 'A4:2 F#4:2', 'E4:3 r:1', 'F#4:2 B4:2', 'D5:2 B4:2', 'C#5:2 E5:2', 'D5:4'] };

  G.audio.addTracks({
    title,
    /* the island by day: an easy two-beat in D */
    island: { tonic: 2, bpm: 104, beats: 4, style: 'twobeat', lead: 'flute', harmony: [4, 8], vol: 0.8,
      chords: ['D', 'G', 'D', 'A7', 'Bm', 'G', 'A7', 'D'],
      mel: ['F#4:1 A4:1 D5:2', 'B4:1 D5:1 G5:2', 'F#5:1 D5:1 A4:2', 'E5:2 C#5:2',
            'D5:1 F#5:1 B5:2', 'G5:1 E5:1 B4:2', 'A4:1 C#5:1 E5:1 G5:1', 'D5:4'] },
    /* no fights here; the engine expects a track by this name */
    battle: Object.assign({}, title)
  });
})();
