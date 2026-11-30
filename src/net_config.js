/* net_config.js - where the Dev Room lives. Edit these two lines after setting up your free Firebase database
   (steps are in devroom/README.md). Leave dbUrl empty to try the room alone in demo mode.
     dbUrl: the address Firebase shows for your Realtime Database, e.g. https://my-room-default-rtdb.firebaseio.com
     room:  a private code both of you use. Make it long and odd; anyone who knows it can read and write the room. */
(function () {
  'use strict';
  const G = window.G = window.G || {};
  G.NET = { dbUrl: 'https://gamekid-f5173-default-rtdb.firebaseio.com', room: 'walrus-lantern-3a1f6ecd' };
})();
