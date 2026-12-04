/* survivor_sw.js - STORY (Survivor). SURVIVE WITH NO INTERNET (Tom, 2026-12-04: "take everything, wrap it up, so I can put
   it on my iPhone and play it fully from my phone without any internet"; "I'm going to be going somewhere without internet.
   So I need to solve that").

   This is the piece that keeps a whole copy of the game on the phone. It runs beside the page, in the browser.
   - When a Survivor page is first opened with internet, it reads the two pages (the host page and the game), finds every
     script they list, and stores the lot.
   - After that, every one of those files is asked of the site first, so an update still arrives the moment there is a
     line. If the site does not answer (no internet, or a line too slow to wait for), the stored copy is used.
   - Nothing is listed here by hand: the list is read off the pages, so a new script is picked up by itself.

   ONLY SURVIVOR. It answers for the files Survivor's own pages load, and for nothing else. The other stories' pages are
   never stored and are handed straight on to the site, as if this file were not there. (Some engine files are shared with
   them: for those the site is still asked first, so with a line they get exactly what they got before.) */
const STORE = 'survive-offline-v1';
const PAGES = ['survivor_crew.html', 'survivor.html'];                       // the host page (where Tom starts) and the game it frames
const EXTRA = ['icon.svg', 'survivor.webmanifest'];
const WAIT = 2500;                                                           // how long to wait on a slow line before using the stored copy
/* IT MUST NEVER SIT AND SPIN (Tom, 2026-12-04: "every time we open the game, it looks for the latest. So it's just going to
   spin"). With no line at all a phone says so at once, and the stored copy is used straight away. The trap is a line that is
   there but dead (one bar, a hotel's sign-in page): there each file would wait its turn. So the first file that gets no
   answer marks the line as down, and for the next half minute every file comes straight from the store, with no waiting. */
let downUntil = 0; const DOWN = 30000;
const base = new URL('./', self.location).href, clean = u => { const q = new URL(u, base); return q.origin + q.pathname; };
const listed = html => { const out = [], re = /<script[^>]*\ssrc="([^"'+]+\.js)"/g; let m; while ((m = re.exec(html))) out.push(m[1]); return out; };

async function gather() {                                                    // read the pages, store them and everything they list
  const c = await caches.open(STORE), want = new Set(EXTRA.map(clean));
  for (const p of PAGES) {
    const r = await fetch(new URL(p, base), { cache: 'no-store' }); if (!r.ok) throw new Error(p + ' ' + r.status);
    listed(await r.clone().text()).forEach(s => want.add(clean(s))); await c.put(clean(p), r);
  }
  await Promise.all([...want].map(async u => { try { const r = await fetch(u, { cache: 'no-store' }); if (r.ok) await c.put(u, r); } catch (e) { /* one file missing does not stop the rest */ } }));
  return want.size + PAGES.length;
}
self.addEventListener('install', e => { e.waitUntil(gather().then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('survive-offline-') === 0 && k !== STORE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });

self.addEventListener('fetch', e => {
  const rq = e.request; if (rq.method !== 'GET') return;                      // the "is there an update" question is a HEAD: it goes to the site, and offline it simply gets no answer
  const u = new URL(rq.url); if (u.origin !== self.location.origin) return;
  const key = u.origin + u.pathname;
  e.respondWith((async () => {
    const c = await caches.open(STORE), kept = await c.match(key);
    if (!kept) return fetch(rq);                                              // not one of Survivor's files: straight on to the site
    if (Date.now() < downUntil || self.navigator.onLine === false) return kept;   // no line, or it has just failed: the stored copy, at once
    const fresh = fetch(rq).then(r => { if (r && r.ok) { downUntil = 0; c.put(key, r.clone()); } return r; });
    try { const r = await Promise.race([fresh, new Promise((ok, no) => setTimeout(() => no(new Error('slow')), WAIT))]); if (r && r.ok) return r; } catch (err) { downUntil = Date.now() + DOWN; fresh.catch(() => {}); }
    return kept;
  })());
});
self.addEventListener('message', e => {                                       // the page asks: is the whole game stored? (Settings shows the answer)
  if (!e.data || e.data.ask !== 'stored') return;
  caches.open(STORE).then(c => c.keys()).then(ks => { if (e.source) e.source.postMessage({ stored: ks.length }); });
});
