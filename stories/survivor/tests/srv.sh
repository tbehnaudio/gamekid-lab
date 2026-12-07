#!/bin/bash
# make sure the test server is up on 8811
if ! curl -s -o /dev/null --max-time 2 http://localhost:8811/survivor.html; then
  cd /home/claude/gamekid-lab && setsid nohup python3 -m http.server 8811 >/tmp/http.log 2>&1 < /dev/null & disown
  sleep 1
fi
