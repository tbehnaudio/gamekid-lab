/* story_music.js - STORY (Dawn Treader). Bright, rolling sea music; a gentler tune for the deck and a hushed one on islands. */
(function () {
  'use strict';
  const G = window.G;
  G.audio.addTracks({
    title: { tonic: 2, bpm: 96, beats: 3, style: 'waltz', lead: 'flute', harmony: 'reed', vol: 1,
      chords: ['D', 'D', 'G', 'A', 'D', 'Bm', 'G', 'A', 'D', 'G', 'A', 'D', 'Bm', 'G', 'A', 'D'],
      mel: ['D5:2 F#5:1', 'A5:2 F#5:1', 'B5:2 G5:1', 'E5:2 C#5:1', 'D5:1 F#5:1 A5:1', 'D6:2 B5:1', 'B5:2 D6:1', 'A5:3',
            'F#5:2 A5:1', 'G5:2 B5:1', 'A5:2 E5:1', 'F#5:3', 'D6:2 B5:1', 'B5:2 G5:1', 'E5:2 A5:1', 'D5:3'] },
    deck: { tonic: 2, bpm: 80, beats: 4, style: 'parlor', lead: 'flute', harmony: null, vol: 0.9,
      chords: ['D', 'G', 'D', 'A', 'D', 'G', 'A', 'D'],
      mel: ['F#5:2 A5:2', 'G5:2 B5:2', 'A5:2 F#5:2', 'E5:2 C#5:2', 'D5:2 F#5:2', 'B4:2 D5:2', 'E5:2 A4:2', 'D5:4'] },
    sea: { tonic: 2, bpm: 112, beats: 4, style: 'twobeat', lead: 'flute', harmony: 'reed', vol: 0.9,
      chords: ['D', 'D', 'G', 'A', 'D', 'Bm', 'G', 'A'],
      mel: ['D5:1 F#5:1 A5:2', 'A5:1 F#5:1 D5:2', 'B5:1 G5:1 D5:2', 'C#6:2 A5:2', 'D6:1 A5:1 F#5:2', 'D6:1 B5:1 F#5:2', 'B5:1 D6:1 G5:2', 'A5:3 r:1'] },
    isle: { tonic: 7, bpm: 66, beats: 4, style: 'sparse', lead: 'flute', harmony: null, vol: 0.85,
      chords: ['G', 'Em', 'C', 'D', 'G', 'Em', 'D', 'G'],
      mel: ['B4:2 D5:2', 'G5:2 E5:2', 'E5:2 G5:2', 'F#5:3 D5:1', 'D5:2 G5:2', 'B5:2 G5:2', 'A5:2 F#5:2', 'G5:4'] },
    battle: { tonic: 2, bpm: 150, beats: 4, style: 'gallop', lead: 'reed', harmony: null, vol: 0.9,
      chords: ['Dm', 'Dm', 'Gm', 'A'], mel: ['D5:1 F5:1 A5:1 F5:1', 'D5:2 A5:2', 'G5:1 Bb5:1 D6:1 Bb5:1', 'A5:1 C#6:1 E6:2'] }
  });
})();
