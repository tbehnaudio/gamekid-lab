/* story_music.js - STORY (Wimpy Kid). Original tunes in C and G major. 'title' and 'battle' are the two the
   engine always asks for; maps name the rest. */
(function () {
  'use strict';
  const G = window.G;
  G.audio.addTracks({
    title: { tonic: 0, bpm: 120, beats: 4, style: 'twobeat', lead: 'flute', harmony: [8, 16], vol: 1,
      chords: ['C', 'C', 'F', 'G7', 'C', 'Am', 'F', 'G7', 'F', 'F', 'C', 'C', 'D7', 'D7', 'G7', 'G7'],
      mel: ['E5:1 E5:1 G5:1 E5:1', 'C5:2 E5:2', 'F5:1 F5:1 A5:1 F5:1', 'D5:2 B4:2', 'E5:1 G5:1 C6:1 G5:1', 'A5:2 E5:2', 'F5:1 A5:1 C6:1 A5:1', 'G5:3 r:1',
            'A5:1 F5:1 C5:2', 'A4:2 C5:2', 'G5:1 E5:1 C5:2', 'E5:2 G5:2', 'F#5:1 D5:1 A4:2', 'C5:2 F#5:2', 'B4:1 D5:1 G5:2', 'G5:3 r:1'] },
    house: { tonic: 0, bpm: 100, beats: 4, style: 'parlor', lead: 'flute', harmony: null, vol: 0.9,
      chords: ['C', 'Am', 'F', 'G7', 'C', 'Am', 'Dm', 'G7'],
      mel: ['E5:2 G5:2', 'C5:2 A4:2', 'A4:2 C5:2', 'B4:2 D5:2', 'E5:2 G5:1 E5:1', 'A5:2 E5:2', 'F5:2 D5:2', 'G5:3 r:1'] },
    town: { tonic: 7, bpm: 116, beats: 4, style: 'twobeat', lead: 'flute', harmony: null, vol: 1,
      chords: ['G', 'G', 'C', 'D7', 'G', 'Em', 'C', 'D7'],
      mel: ['D5:1 G5:1 B5:1 G5:1', 'D5:2 B4:2', 'E5:1 G5:1 C6:1 G5:1', 'F#5:2 A5:2', 'B5:1 G5:1 D5:2', 'E5:2 G5:2', 'C6:1 A5:1 E5:2', 'D5:3 r:1'] },
    school: { tonic: 5, bpm: 132, beats: 4, style: 'gallop', lead: 'flute', harmony: null, vol: 0.9,
      chords: ['F', 'F', 'Bb', 'C7'.replace('7', ''), 'F', 'Dm', 'Bb', 'C'],
      mel: ['A5:1 C6:1 A5:1 F5:1', 'F5:2 A5:2', 'D6:1 Bb5:1 F5:2', 'E5:2 G5:2', 'C6:1 A5:1 F5:2', 'D5:2 F5:2', 'Bb5:1 D6:1 F6:2', 'C6:3 r:1'] },
    battle: { tonic: 9, bpm: 150, beats: 4, style: 'gallop', lead: 'reed', harmony: null, vol: 0.9,
      chords: ['Am', 'Am', 'Dm', 'E7'], mel: ['A4:1 C5:1 E5:1 C5:1', 'A4:2 E5:2', 'D5:1 F5:1 A5:1 F5:1', 'E5:1 G5:1 B5:2'] }
  });
})();
