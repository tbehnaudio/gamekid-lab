# SURVIVE tests

Playwright scripts (Python) that play the real pages at phone size (390 by 844). 100 of them.

- **Set up a fresh workspace:** `bash stories/survivor/tests/setup.sh`
- **Run some:** `cd /home/claude/tools && ./runall.sh brain_test.py bots_test.py` then read `/home/claude/shots/runall.txt`.
  Each test's own output is `/home/claude/shots/out_<name>.txt`.
- **Run all:** `./runall.sh` with no names. About 45 to 50 minutes. Run it in the background and wait for `DONE`.
  Do not edit the served repo files while it runs (use a git worktree).
- A test has 150 seconds (`runall.sh`). PASS, FAIL(n), CRASH or TIMEOUT a line.
- Keys: A is `z`, B is `x`, A2 is `q`, backpack is `Escape`.
- Tests start a season with `CREWVIEW.fillAll()` then `#begin`. `CREWVIEW` (end of `crew.js`) holds the hooks tests use.
- The server is `python3 -m http.server 8811` in the repo (`srv.sh`). `lab.py` serves the repo to tests that use `Lab`.
- When a rule changes, the test changes with it in the same branch. A test is fixed, never deleted, unless the thing it tested is gone.
- Known to wobble: `bots_test.py` (who finds a grub is chance). Run it again before believing a single failure.
