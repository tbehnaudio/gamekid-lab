#!/usr/bin/env node
/* check_dialogue.js - finds dialogue sentences that are too long to fit in one dialogue box.
   The dialogue box holds 3 lines of 24 characters. The engine never breaks a page in the middle of a
   sentence if the sentence fits, so the rule for writers is: every sentence must fit in one box.

   Usage:  node tools/check_dialogue.js stories/noah        (add --all to print every line with its size)
   It reads the text passed to say(...) / G.say(...) and the text: fields of pocket items and keepsakes. */
'use strict';
const fs = require('fs'), path = require('path');
const COLS = 24, ROWS = 3;
function wrap(text) {
  const lines = []; let cur = '';
  text.split(/\s+/).filter(Boolean).forEach(w => {
    if (!cur) cur = w; else if ((cur + ' ' + w).length <= COLS) cur += ' ' + w; else { lines.push(cur); cur = w; }
  });
  if (cur) lines.push(cur);
  return lines;
}
const dir = process.argv[2], all = process.argv.includes('--all');
if (!dir) { console.error('usage: node tools/check_dialogue.js stories/<name> [--all]'); process.exit(2); }
let bad = 0, total = 0;
fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => {
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  const re = /(?:\bsay\(\s*(?:\w+\s*\?\s*)?|text:\s*|\[\s*|',\s*|:\s*)'((?:[^'\\\n]|\\.)*)'/g;
  let m;
  while ((m = re.exec(src))) {
    const text = m[1].replace(/\\'/g, "'");
    if (text.length < 12 || !/\s/.test(text) || /^[a-z_]+:/.test(text)) continue;        // not prose
    if (/\\n\(|^[A-G][#b]?\d:/.test(text) || /^[A-Z' ]+$/.test(text)) continue;               // journal panels, music notes, name tags
    const lineNo = src.slice(0, m.index).split('\n').length;
    if (/title:|JOURNAL|goalText|return '/.test(src.split('\n')[lineNo - 1]) && !/say\(/.test(src.split('\n')[lineNo - 1])) continue;   // menu panels, not dialogue boxes
    text.split(/(?<=[.!?])\s+/).forEach(s => {
      const n = wrap(s).length; total++;
      if (n > ROWS) { bad++; console.log('TOO LONG (' + n + ' lines)  ' + f + ':' + lineNo + '  ' + s); }
      else if (all) console.log(n + '  ' + f + ':' + lineNo + '  ' + s);
    });
  }
});
console.log(bad ? bad + ' of ' + total + ' sentences do not fit in one box.' : 'OK: all ' + total + ' sentences fit in one box.');
process.exit(bad ? 1 : 0);
