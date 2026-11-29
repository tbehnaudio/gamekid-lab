#!/bin/sh
# post_chat.sh - let a Claude (or anything else) write in the Dev Room chat under its own label.
# Usage:   devroom/post_chat.sh CLAUDE_T "message text"
# It reads the database address and room code from src/net_config.js, so there is nothing to set up twice.
# Messages are marked as "claude" so the room shows them in their own color. Needs: curl, sed.
set -eu
NAME="${1:?usage: post_chat.sh NAME \"message\"}"
MSG="${2:?usage: post_chat.sh NAME \"message\"}"
HERE="$(cd "$(dirname "$0")" && pwd)"
CFG="$HERE/../src/net_config.js"
URL="$(sed -n "s/.*dbUrl: *'\([^']*\)'.*/\1/p" "$CFG" | head -1)"
ROOM="$(sed -n "s/.*room: *'\([^']*\)'.*/\1/p" "$CFG" | head -1)"
[ -n "$URL" ] || { echo "No dbUrl in src/net_config.js yet. See devroom/README.md." >&2; exit 1; }
NAME="$(printf '%s' "$NAME" | tr 'a-z' 'A-Z' | tr -c 'A-Z0-9_' '_' | cut -c1-12)"
MSG="$(printf '%s' "$MSG" | cut -c1-240)"
# the key sorts by time: 14-digit milliseconds, then a few random characters so two posts in one millisecond never collide
MS="$(date +%s)000"
KEY="$(printf '%014d' "$MS")-$(od -An -N2 -tx1 /dev/urandom | tr -d ' \n' | cut -c1-4)"
# build the JSON by hand with the message escaped (backslash, quote, newlines)
ESC="$(printf '%s' "$MSG" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' | tr '\n\r\t' '   ')"
curl -fsS -X PUT "${URL%/}/rooms/$ROOM/chat/$KEY.json" \
  -H 'Content-Type: application/json' \
  -d "{\"n\":\"$NAME\",\"k\":\"c\",\"m\":\"$ESC\",\"t\":{\".sv\":\"timestamp\"}}" >/dev/null
echo "posted as $NAME"
