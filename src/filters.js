/* filters.js - ENGINE. Color filters, and the per-story setting (made in the Dev Room's Story Editor) that picks one.
   A filter is a look laid over the finished frame: every story keeps the same 16 colors.
   A filter is { shadow, light, contrast }: the frame goes to gray, then dark = shadow color, light = light color.
   contrast 0 = gentle, 1 = harsh. The Story Editor writes the choice; the game reads it at draw time.
   A story picks its own starting look with  G.story.defaultFilter = 'noir'  (no value = original colors). */
(function () {
  'use strict';
  const G = window.G = window.G || {};

  G.FILTERS = {
    none:  { label: 'ORIGINAL COLORS' },
    noir:  { label: 'SOFT NOIR',     shadow: '#16161c', light: '#f1efe8', contrast: 0.15 },
    hard:  { label: 'HARD NOIR',     shadow: '#000000', light: '#ffffff', contrast: 0.55 },
    sepia: { label: 'SEPIA',         shadow: '#2b1a0e', light: '#f3e2c0', contrast: 0.2 },
    green: { label: 'GREEN SCREEN',  shadow: '#0b2a12', light: '#b6f5a0', contrast: 0.3 },
    cyan:  { label: 'CYANOTYPE',     shadow: '#0a1a3a', light: '#e0f0ff', contrast: 0.2 }
  };

  const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  /* spec -> { name, pixel(r,g,b) -> [r,g,b] }, or null for original colors */
  G.makeFilter = function (spec) {
    if (!spec || !spec.shadow) return null;
    const lo = hex(spec.shadow), hi = hex(spec.light), c = Math.max(0, Math.min(1, spec.contrast || 0));
    return {
      name: [spec.shadow, spec.light, c].join('|'),
      pixel(r, g, b) {
        const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const t = Math.max(0, Math.min(1, (l - 0.12) / 0.85));            // stretch the palette's range to 0..1
        const v = (1 - c) * t + c * (t * t * (3 - 2 * t));                // S-curve for contrast
        return [0, 1, 2].map(i => Math.round(lo[i] + (hi[i] - lo[i]) * v));
      }
    };
  };

  /* A filter setting as saved by the Story Editor: 'noir' (a name from G.FILTERS) or 'custom:#shadow,#light,contrast'. -> a spec, or null (original colors) */
  G.filterSpec = function (v) {
    const m = /^custom:(#[0-9a-f]{6}),(#[0-9a-f]{6}),([0-9.]+)$/.exec(v || '');
    return m ? { shadow: m[1], light: m[2], contrast: +m[3] } : (G.FILTERS[v] || null);
  };
  /* what the game draws with right now: the story's setting from the Story Editor (story/<id>/filter in art/drawn.js; 'none' means
     original colors), else the story's own default in code (G.story.defaultFilter). There is no per-phone setting any more. */
  G.activeFilter = function () {
    const S = G.story || {}, v = G.DRAWN && G.DRAWN['story/' + S.id + '/filter'];
    return G.makeFilter(v ? G.filterSpec(v) : S.defaultFilter ? G.FILTERS[S.defaultFilter] : null);
  };
})();
