#!/bin/bash
# Make this folder usable from a fresh workspace. The tests expect three fixed places:
#   /home/claude/gamekid-lab  the repo        /home/claude/tools  this folder        /home/claude/shots  their output
# Run once:  bash stories/survivor/tests/setup.sh     (from the repo's top folder)
set -e
REPO="$(cd "$(dirname "$0")/../../.." && pwd)"
mkdir -p /home/claude/shots
[ -e /home/claude/gamekid-lab ] || ln -s "$REPO" /home/claude/gamekid-lab
[ -e /home/claude/tools ] || ln -s "$REPO/stories/survivor/tests" /home/claude/tools
python3 -c "import playwright" 2>/dev/null || pip install --break-system-packages playwright
[ -x /usr/bin/google-chrome ] || echo "NOTE: the tests launch /usr/bin/google-chrome. Install Chrome, or change executable_path in lab.py and the tests."
bash "$REPO/stories/survivor/tests/srv.sh"
echo "ready: cd /home/claude/tools && ./runall.sh brain_test.py   (results in /home/claude/shots/runall.txt)"
