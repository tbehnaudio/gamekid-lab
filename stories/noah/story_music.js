/* story_music.js - STORY (Noah's Ark). Original scores, written as bars of chords + melody.
   Plain, slow, pastoral tunes. The engine asks for 'title' and 'battle'; maps name the rest.
   tonic = pitch class of the home major scale (C=0 ... B=11). */
(function () {
  'use strict';
  const G = window.G;

  /* a quiet minor-key tune over a slow three-beat bass: A minor, eight bars */
  const title = { tonic: 0, bpm: 78, beats: 3, style: 'parlor', lead: 'flute', harmony: null, vol: 0.9,
    chords: ['Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'Am'],
    mel: ['A4:2 C5:1', 'A4:2 F4:1', 'G4:1 C5:1 E5:1', 'D5:2 B4:1',
          'C5:2 A4:1', 'A4:1 C5:1 F5:1', 'E5:2 D5:1', 'A4:3'] };

  G.audio.addTracks({
    title,
    /* the homestead: an easy waltz in G, morning light */
    home: { tonic: 7, bpm: 88, beats: 3, style: 'waltz', lead: 'flute', harmony: null, vol: 0.85,
      chords: ['G', 'C', 'G', 'D7', 'Em', 'C', 'D7', 'G'],
      mel: ['B4:2 D5:1', 'E5:2 C5:1', 'D5:1 B4:1 G4:1', 'A4:3',
            'G4:1 B4:1 E5:1', 'E5:2 C5:1', 'D5:1 C5:1 A4:1', 'G4:3'] },
    /* no encounters yet; the engine expects a track by this name */
    battle: Object.assign({}, title)
  });
})();
