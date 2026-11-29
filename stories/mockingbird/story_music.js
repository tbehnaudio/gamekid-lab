/* story_music.js - STORY (Mockingbird). The music scores, written as bars of chords + melody in the
   harmonic language of 1930s country and western-swing radio: I-IV-V, secondary dominants (V7/V,
   V7/ii), the minor iv "sentimental" chord, boom-chick and waltz bass, and turnarounds.
   The engine plays 'title' on the title screen and 'battle' in fights; maps and enemies name the rest.
   tonic = pitch class of the home major scale (C=0 ... B=11), used for the harmony line. */
(function () {
  'use strict';
  const G = window.G;

  G.audio.addTracks({
    /* waltz, G major: AA' (statement + answer), B (bridge, climbing sequence), A'' (return) */
    title: { tonic: 7, bpm: 92, beats: 3, style: 'waltz', lead: 'flute', harmony: [16, 32], vol: 1,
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
    town: { tonic: 0, bpm: 108, beats: 4, style: 'twobeat', lead: 'flute', harmony: [16, 32], vol: 1,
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
    house: { tonic: 2, bpm: 74, beats: 3, style: 'parlor', lead: 'flute', harmony: [8, 16], vol: 0.85,
      chords: ['D', 'G', 'D', 'A7', 'D', 'Bm', 'E7', 'A7', 'D', 'D/F#', 'G', 'Gm', 'D', 'A7', 'D', 'A7',
               'Bm', 'G', 'D', 'D/F#', 'G', 'Em', 'A7', 'D'],
      mel: ['F#4:2 A4:1', 'B4:2 A4:1', 'A4:2 F#4:1', 'E4:3',
            'F#4:1 A4:1 D5:1', 'D5:2 B4:1', 'E5:2 B4:1', 'A4:2 C#5:1',
            'F#4:2 A4:1', 'D5:2 A4:1', 'B4:2 D5:1', 'Bb4:2 G4:1',
            'A4:1 F#4:1 A4:1', 'C#5:2 A4:1', 'D5:3', 'E5:1.5 D5:.5 C#5:1',
            'F#5:2 D5:1', 'B4:1 D5:1 G5:1', 'A4:2 D5:1', 'F#5:2 E5:1',
            'D5:2 B4:1', 'G4:1 B4:1 E5:1', 'C#5:2 E5:1', 'D5:3'] },

    /* chase music for scraps: A minor gallop, major bridge, E7 to bring it back round */
    battle: { tonic: 0, bpm: 144, beats: 4, style: 'gallop', lead: 'reed', harmony: null, vol: 0.9,
      chords: ['Am', 'Am', 'E7', 'Am', 'Dm', 'Am', 'E7', 'Am', 'Am', 'G', 'C', 'E7', 'Dm', 'Am', 'E7', 'E7',
               'C', 'C', 'G', 'G', 'F', 'F', 'E7', 'E7'],
      mel: ['A4:.5 C5:.5 E5:1 A5:1 E5:1', 'C5:.5 E5:.5 A5:1 G5:.5 E5:.5 C5:1', 'B4:.5 G#4:.5 B4:1 E5:1 D5:1', 'C5:1 A4:1 A4:2',
            'D5:.5 F5:.5 A5:1 F5:1 D5:1', 'E5:.5 A5:.5 C6:1 A5:1 E5:1', 'G#5:1 B5:1 E5:.5 D5:.5 B4:1', 'A4:1 C5:1 A4:2',
            'A4:.5 C5:.5 E5:1 A5:1 E5:1', 'B4:.5 D5:.5 G5:1 D5:1 B4:1', 'C5:.5 E5:.5 G5:1 C6:1 G5:1', 'B4:1 G#4:1 E5:2',
            'F5:1 D5:1 A4:1 D5:1', 'C5:1 E5:1 A5:2', 'G#5:1 E5:1 D5:1 B4:1', 'E5:3 r:1',
            'G5:.5 E5:.5 G5:.5 E5:.5 C6:2', 'E5:1 G5:1 E5:2', 'D5:.5 G5:.5 B5:1 G5:1 D5:1', 'G5:2 B4:2',
            'A5:.5 F5:.5 C5:1 F5:1 A5:1', 'C6:2 A5:2', 'B5:1 G#5:1 E5:1 B4:1', 'E5:2 G#4:2'] },

    /* the dread: slow E minor, long notes, B7 pulling at the ear */
    dread: { tonic: 4, bpm: 64, beats: 4, style: 'sparse', lead: 'flute', harmony: null, vol: 0.9,
      chords: ['Em', 'Em', 'C', 'B7', 'Em', 'Am', 'B7', 'Em', 'Em', 'Em/G', 'Am', 'Em', 'C', 'D', 'B7', 'B7'],
      mel: ['B4:2 E5:2', 'G5:2 F#5:1 E5:1', 'E5:2 C5:2', 'D#5:2 F#5:2',
            'E5:2 B4:2', 'C5:2 A4:2', 'F#5:2 D#5:2', 'E5:4',
            'B4:1 E5:1 G5:2', 'F#5:1 E5:1 B4:2', 'A5:2 E5:2', 'G5:2 E5:2',
            'G5:2 E5:2', 'A5:2 F#5:2', 'D#5:2 F#5:1 A5:1', 'F#5:3 r:1'] }
  });
})();
