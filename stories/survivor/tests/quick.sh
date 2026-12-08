#!/bin/bash
# the quick set: after an edit to catalog.js or a number. About a minute.
cd /home/claude/gamekid-lab && node tools/check_survivor_catalog.js && node tools/check_survivor_events.js && node tools/check_dialogue.js stories/survivor | tail -1 \
  && cd /home/claude/tools && ./srv.sh >/dev/null 2>&1 && R=/home/claude/shots/quick.txt && : > $R \
  && for f in catalog_test.py views_match_test.py events_data_test.py; do R=$R ./runone.sh $f; done; cat $R
