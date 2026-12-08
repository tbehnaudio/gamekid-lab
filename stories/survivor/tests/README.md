# SURVIVE tests

Playwright scripts (Python) that play the real pages at phone size (390 by 844). 105 of them.

- **Set up a fresh workspace:** `bash stories/survivor/tests/setup.sh`
- **Run some:** `cd /home/claude/tools && ./runall.sh brain_test.py bots_test.py` then read `/home/claude/shots/runall.txt`.
  Each test's own output is `/home/claude/shots/out_<name>.txt`.
- **Run all:** `./runfast.sh` with no names: two at a time, about 36 minutes (measured 2026-12-08; one at a time with `./runall.sh` took 68). Anything that does not pass is run again by itself. Run it in the background and wait for `DONE`. `N=3 ./runfast.sh` for three at a time (not measured).
- **By what they cover:** `python3 tags.py` lists the tags (events, bots, catalog, world, moves, items); `TAG=events ./runfast.sh` runs those.
- **Quick set:** `./quick.sh` after an edit to `catalog.js` or a number: the catalogue check, the dialogue check, `catalog_test.py`, `views_match_test.py`. About a minute.
  Do not edit the served repo files while it runs (use a git worktree).
- A test has 150 seconds (`runone.sh`, `runall.sh`). PASS, FAIL(n), CRASH or TIMEOUT a line.
- Keys: A is `z`, B is `x`, A2 is `q`, backpack is `Escape`.
- Tests start a season with `CREWVIEW.fillAll()` then `#begin`. `CREWVIEW` (end of `crew.js`) holds the hooks tests use.
- The server is `python3 -m http.server 8811` in the repo (`srv.sh`). `lab.py` serves the repo to tests that use `Lab`.
- When a rule changes, the test changes with it in the same branch. A test is fixed, never deleted, unless the thing it tested is gone.
- Known to wobble: `bots_test.py` (who finds a grub is chance). Run it again before believing a single failure.
