#!/bin/bash
# run every *_test.py, one line each: name, PASS/FAIL, failing checks
cd /home/claude/tools; : > /home/claude/shots/runall.txt
for f in ${@:-*_test.py}; do
  curl -s -o /dev/null http://localhost:8811/survivor.html || { ./srv.sh >/dev/null 2>&1; sleep 1; }
  out=$(timeout 150 python3 $f 2>&1); rc=$?; echo "$out" > /home/claude/shots/out_$f.txt
  fl=$(echo "$out" | grep -c '^FAIL  '); tb=$(echo "$out" | grep -c Traceback)
  st=PASS; [ $fl -gt 0 ] && st="FAIL($fl)"; [ $tb -gt 0 ] && st=CRASH; [ $rc -eq 124 ] && st=TIMEOUT
  echo "$st $f" >> /home/claude/shots/runall.txt
done
echo DONE >> /home/claude/shots/runall.txt
