#!/bin/bash
# every *_test.py, N at a time (default 2, this workspace has two cores). Anything that does not pass is run
# again by itself, so a test that only failed because the machine was busy does not count.
# Use: bash runfast.sh            all tests
#      N=3 bash runfast.sh        three at a time
#      bash runfast.sh a_test.py b_test.py
#      TAG=events bash runfast.sh  only the tests that cover events (python3 tags.py lists the tags)
S=/home/claude/shots; export R=$S/runall.txt; cd /home/claude/tools; : > $R; t0=$(date +%s)
./srv.sh >/dev/null 2>&1
if [ -n "$TAG" ]; then set -- $(python3 tags.py $TAG); [ $# -gt 0 ] || { echo "no tests for $TAG"; exit 1; }; fi
ls ${@:-*_test.py} | xargs -P ${N:-2} -n 1 ./runone.sh
again=$(grep -v '^PASS' $R | awk '{print $2}')
if [ -n "$again" ]; then
  grep '^PASS' $R > $R.tmp; mv $R.tmp $R
  for f in $again; do ./srv.sh >/dev/null 2>&1; ./runone.sh $f; sed -i "\$s/\$/ (alone)/" $R; done
fi
echo "DONE $(( ($(date +%s) - t0) / 60 )) min, $(grep -c '^PASS' $R) pass, $(grep -vc '^PASS\|^DONE' $R) not" >> $R
