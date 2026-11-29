/* story_music.js - STORY (Chili Cook-Off). Three scores in C major.
   'hall' is the party music heard everywhere; the piano in the hall lets the player rewrite it
   (see story_piano.js: the committed version is saved in G.S.music and rebuilt over this default).
   'title' and 'battle' are the two the engine always asks for. 'tense' plays while the judges taste. */
(function () {
  'use strict';
  const G = window.G;

  /* the default hall song, in the same plain shape the piano edits: 8 bars, 4 quarter-note slots each */
  G.HALL_DEFAULT = {
    bpm: 112, style: 'twobeat', rev: 0,
    chords: ['C', 'Am', 'F', 'G7', 'C', 'F', 'G7', 'C'],
    mel: [['E5', 'G5', 'E5', 'C5'], ['A4', 'C5', 'E5', 'C5'], ['C5', 'F5', 'A5', 'F5'], ['D5', 'F5', 'D5', 'B4'],
          ['E5', 'G5', 'C6', 'G5'], ['A5', 'F5', 'C5', 'A4'], ['B4', 'D5', 'F5', 'D5'], ['C5', 'E5', 'C5', 'r']]
  };
  G.songToTrack = function (m) {
    return { tonic: 0, bpm: m.bpm, beats: 4, style: m.style, lead: 'flute', harmony: null, vol: 1,
      chords: m.chords.slice(), mel: m.mel.map(bar => bar.map(n => (n || 'r') + ':1').join(' ')) };
  };

  G.audio.addTracks({
    hall: G.songToTrack(G.HALL_DEFAULT),

    /* title: a slow parlor hymn, original */
    title: { tonic: 0, bpm: 76, beats: 4, style: 'parlor', lead: 'flute', harmony: [4, 8], vol: 1,
      chords: ['C', 'F', 'C/E', 'G', 'Am', 'F', 'G7', 'C', 'F', 'C', 'G', 'Am', 'Dm', 'G7', 'C', 'C'],
      mel: ['G4:2 C5:1 E5:1', 'F5:2 E5:1 C5:1', 'E5:2 D5:1 C5:1', 'D5:3 B4:1', 'C5:2 E5:1 A5:1', 'A5:2 F5:1 C5:1',
            'B4:1 D5:1 F5:1 D5:1', 'C5:4', 'A4:2 C5:1 F5:1', 'E5:2 G5:2', 'D5:2 B4:2', 'C5:2 E5:2',
            'F5:2 D5:2', 'D5:1 F5:1 B4:2', 'E5:2 D5:1 C5:1', 'C5:3 r:1'] },

    /* the engine asks for this in a fight; the story has none */
    battle: { tonic: 9, bpm: 150, beats: 4, style: 'gallop', lead: 'reed', harmony: null, vol: 0.9,
      chords: ['Am', 'Am', 'Dm', 'E7'],
      mel: ['A4:1 C5:1 E5:1 C5:1', 'A4:2 E5:2', 'D5:1 F5:1 A5:1 F5:1', 'E5:1 G#5:1 B5:2'.replace('G#5', 'G5')] },

    /* judging: a sparse minor waiting-room tune */
    tense: { tonic: 9, bpm: 66, beats: 4, style: 'sparse', lead: 'flute', harmony: null, vol: 0.9,
      chords: ['Am', 'F', 'Dm', 'E7', 'Am', 'F', 'E7', 'E7'],
      mel: ['E5:2 A4:2', 'C5:2 F5:2', 'D5:2 A4:2', 'B4:2 G5:2', 'A4:2 C5:2', 'A5:2 F5:2', 'E5:2 B4:2', 'B4:4'] }
  });
})();
