/* story_music.js - STORY (Squirrel Noir). Slow minor-key club music, sparse and smoky. */
(function () {
  'use strict';
  const G = window.G;
  G.audio.addTracks({
    title: { tonic: 9, bpm: 72, beats: 4, style: 'sparse', lead: 'reed', harmony: null, vol: 1,
      chords: ['Am', 'Am', 'Dm', 'Dm', 'F', 'E7', 'Am', 'E7', 'Am', 'Dm', 'F', 'E7', 'Dm', 'E7', 'Am', 'Am'],
      mel: ['E5:2 A4:2', 'C5:3 B4:1', 'D5:2 F5:2', 'A5:3 G5:1', 'A5:2 C6:2', 'B5:2 G#5:2', 'A5:4', 'E5:2 G#5:2',
            'A5:2 C6:2', 'F5:2 D5:2', 'A5:2 F5:2', 'G#5:2 B5:2', 'F5:2 A5:2', 'E5:2 B4:2', 'A4:3 C5:1', 'A4:4'] },
    office: { tonic: 9, bpm: 60, beats: 4, style: 'sparse', lead: 'flute', harmony: null, vol: 0.9,
      chords: ['Am', 'F', 'Dm', 'E7', 'Am', 'F', 'E7', 'E7'],
      mel: ['C5:2 E5:2', 'A4:2 C5:2', 'D5:2 F5:2', 'B4:2 G#4:2', 'E5:3 C5:1', 'F5:2 A4:2', 'G#4:2 B4:2', 'E5:4'] },
    street: { tonic: 9, bpm: 84, beats: 4, style: 'parlor', lead: 'reed', harmony: null, vol: 0.9,
      chords: ['Am', 'Am', 'F', 'E7', 'Dm', 'Am', 'E7', 'Am'],
      mel: ['A4:1 C5:1 E5:2', 'D5:1 C5:1 A4:2', 'F5:2 C5:1 A4:1', 'G#4:1 B4:1 E5:2', 'F5:2 D5:2', 'E5:1 C5:1 A4:2', 'B4:2 G#4:2', 'A4:3 r:1'] },
    battle: { tonic: 9, bpm: 150, beats: 4, style: 'gallop', lead: 'reed', harmony: null, vol: 0.9,
      chords: ['Am', 'Am', 'Dm', 'E7'], mel: ['A4:1 C5:1 E5:1 C5:1', 'A4:2 E5:2', 'D5:1 F5:1 A5:1 F5:1', 'E5:1 G5:1 B5:2'] }
  });
})();
