#!/bin/bash
# make sure the test server is up on 8811
if ! curl -s -o /dev/null --max-time 2 http://localhost:8811/survivor.html; then
  # The redirects sit outside the group so nothing holds the caller's output open (setup.sh used to hang here).
  ( cd /home/claude/gamekid-lab && exec setsid nohup python3 -m http.server 8811 ) >/tmp/http.log 2>&1 < /dev/null &
  disown
  sleep 1
fi
