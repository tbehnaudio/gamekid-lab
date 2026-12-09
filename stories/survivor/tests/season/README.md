# The test season

Computer players only, a whole season on a fast clock, to see whether the economy's numbers hold (Tom, 2026-12-08).

- `run.py [days]` plays it and writes `out/data.json` and a picture of the first camp after every game day. About 3 to 4 minutes a game day.
- `make.py` turns that into the page (`page.html` is its shell).
- The game's side is two hooks in `crew.js`: `CREWVIEW.simRun(ms)` and `CREWVIEW.simStock(tribe)`.
- The paths inside are the cloud workspace's (`/home/claude/season_run`); change them to run it elsewhere.
- It is not one of the `*_test.py` tests and is not run by `runfast.sh`.
