# Tools for moving code between files safely

Used for SURVIVE's clean-up (December 2026). They read the code the way a browser does (a real scope analysis), so a local
variable that happens to share a name is never touched. Needs once: `npm i espree eslint-scope estraverse` in this folder.

- `split.js`: move a run of lines out of a big file into a file of its own. `--dry` only reports.
- `box.js`: put named `let` variables into one object, so other files can read and set them.
- `move.js`: move named functions from `crew.js` to `crew_paint.js`.
- `free.js`, `range.js`: report what a function, or a run of lines, reads and writes outside itself.

Always run a few tests by hand before a full sweep.
