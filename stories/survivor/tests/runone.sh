#!/bin/bash
# run one test, add its line (PASS / FAIL(n) / CRASH / TIMEOUT) to the results file $R
f=$1; S=/home/claude/shots; R=${R:-$S/runall.txt}
cd /home/claude/tools
case $f in bot_cook_test.py|crab_test.py|tile_hunt_test.py|journey_dig_test.py|bot_build_test.py|bot_basket_test.py) T=${T:-300};; bot_bigfire_test.py) T=${T:-480};; esac   # the pot wants two canteens: two walks to the well a batch (2026-12-10)
out=$(timeout ${T:-150} python3 $f 2>&1); rc=$?; echo "$out" > $S/out_$f.txt
fl=$(echo "$out" | grep -c '^FAIL  '); tb=$(echo "$out" | grep -c Traceback)
st=PASS; [ $fl -gt 0 ] && st="FAIL($fl)"; [ $tb -gt 0 ] && st=CRASH; [ $rc -eq 124 ] && st=TIMEOUT
echo "$st $f" >> $R
