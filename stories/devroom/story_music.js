/* story_music.js - STORY (Dev Room). One lazy, warm tune for the clubhouse. */
(function () {
  'use strict';
  const G = window.G;
  const club = { tonic: 5, bpm: 84, beats: 4, style: 'parlor', lead: 'flute', harmony: null, vol: 0.75,
    chords: ['F', 'Dm', 'Bb', 'C7', 'F', 'Am', 'Bb', 'C7'],
    mel: ['A4:2 C5:1 A4:1', 'D5:2 F5:2', 'D5:2 Bb4:1 D5:1', 'C5:3 r:1',
          'A4:2 C5:1 F5:1', 'E5:2 C5:2', 'D5:2 C5:1 Bb4:1', 'C5:3 r:1'] };
  G.audio.addTracks({ title: club, club, battle: Object.assign({}, club) });
})();
