/* connect4.js - STORY (Dev Room). Connect Four at the table on the rug: two people, live, any number watching.
   The whole game is one small record in the shared room (room.games.c4):
     { a: 'TYLER', b: 'TOM', board: 42 characters ('.', 'a' or 'b'; 6 rows of 7, top row first), turn: 'a'|'b', win: ''|'a'|'b'|'d', n: moves, first: 'a'|'b' }
   Only the person whose turn it is writes a move, so the two never overwrite each other. */
(function () {
  'use strict';
  const G = window.G;
  const C = G.C;
  const COLS = 7, ROWS = 6, ID = 'c4';

  /* ---- the rules, kept free of screens so they can be tested alone ---- */
  const L = G.connect4 = {
    COLS, ROWS,
    fresh(first, a, b) { return { a: a || '', b: b || '', board: '.'.repeat(COLS * ROWS), turn: first || 'a', win: '', n: 0, first: first || 'a' }; },
    at(board, c, r) { return board[r * COLS + c]; },
    open(board, c) { for (let r = ROWS - 1; r >= 0; r--) if (L.at(board, c, r) === '.') return r; return -1; },
    drop(board, c, who) { const r = L.open(board, c); if (r < 0) return null; const i = r * COLS + c; return { board: board.slice(0, i) + who + board.slice(i + 1), r }; },
    /* the four cells of a winning line, or null */
    line(board) {
      const D = [[1, 0], [0, 1], [1, 1], [1, -1]];
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const w = L.at(board, c, r); if (w === '.') continue;
        for (const [dx, dy] of D) {
          const cells = [];
          for (let k = 0; k < 4; k++) { const x = c + dx * k, y = r + dy * k; if (x < 0 || x >= COLS || y < 0 || y >= ROWS || L.at(board, x, y) !== w) break; cells.push([x, y]); }
          if (cells.length === 4) return { who: w, cells };
        }
      }
      return null;
    },
    full(board) { return board.indexOf('.') < 0; },
    /* the new state after `who` drops in column c, or null if it is not allowed */
    move(st, c, who) {
      if (!st || st.win || st.turn !== who) return null;
      const d = L.drop(st.board, c, who); if (!d) return null;
      const ln = L.line(d.board);
      return Object.assign({}, st, { board: d.board, n: st.n + 1, turn: who === 'a' ? 'b' : 'a', win: ln ? ln.who : L.full(d.board) ? 'd' : '' });
    }
  };

  const room = () => G.dev.room;
  const state = () => { const g = room().games[ID]; return g && typeof g.board === 'string' && g.board.length === COLS * ROWS ? g : null; };
  const seatOf = (st, me) => st ? (st.a === me ? 'a' : st.b === me ? 'b' : '') : '';
  const nameOf = (st, w) => (st && st[w]) || '?';
  const seatFree = (st, w) => !st || !st[w] || (!room().online(st[w]));   // an empty seat, or one whose owner has left the room

  let ui = null;                                                         // the open screen: { col }

  async function table() {
    const me = G.dev.name; let st = state();
    const mine = seatOf(st, me);
    const items = [];
    if (mine) items.push('PLAY'); else { if (seatFree(st, 'a') || seatFree(st, 'b')) items.push('SIT DOWN'); }
    items.push('WATCH');
    if (st && (st.win || mine || (seatFree(st, 'a') && seatFree(st, 'b')))) items.push('NEW GAME');
    items.push('BACK');
    const head = !st ? 'An empty Connect Four board.' : 'Connect Four. ' + (st.a || 'empty') + ' (red) vs ' + (st.b || 'empty') + ' (yellow).' + (st.win ? ' Finished.' : '');
    await G.say(head);
    const i = await G.ask(items, { x: 60, y: 54, w: 84 });
    const pick = items[i];
    if (pick === 'SIT DOWN') {
      st = state() || L.fresh('a');
      const w = seatFree(st, 'a') ? 'a' : 'b';
      await room().putGame(ID, Object.assign({}, st, { [w]: me }));
      G.toast('YOU ARE ' + (w === 'a' ? 'RED' : 'YELLOW'));
      await play();
    } else if (pick === 'PLAY' || pick === 'WATCH') await play();
    else if (pick === 'NEW GAME') {
      const old = state(), first = old ? (old.first === 'a' ? 'b' : 'a') : 'a';
      await room().putGame(ID, L.fresh(first, old ? old.a : me, old ? old.b : ''));
      await play();
    }
  }

  /* the board screen: left/right pick a column, A drops, B leaves (you keep your seat) */
  async function play() {
    ui = { col: 3, last: '' };
    G.input.clear();
    while (true) {
      await G.frame();
      const b = G.input.pop(), st = state(), me = G.dev.name, mine = seatOf(st, me);
      if (st) {                                                             // a small tick when the other side moves
        const key = st.n + ':' + st.win;
        if (ui.last && key !== ui.last) G.audio.sfx('select');
        ui.last = key;
      }
      if (b === 'left') ui.col = (ui.col + COLS - 1) % COLS;
      else if (b === 'right') ui.col = (ui.col + 1) % COLS;
      else if (b === 'a' && st && mine) {
        const nx = L.move(st, ui.col, mine);
        if (nx) { G.audio.tone(330 + ui.col * 40, 0.35, 'flute'); await room().putGame(ID, nx).catch(() => {}); }
        else G.audio.sfx('bump');
      }
      else if (b === 'b') break;
    }
    ui = null;
  }

  G.overlays.push(function drawBoard() {
    if (!ui || G.state.scene !== 'world') return;
    const st = state(), me = G.dev.name, mine = seatOf(st, me), R = room();
    G.rect(0, 0, 160, 144, C.IN);
    G.textCenter('CONNECT FOUR', 3, C.BT, 1);
    const who = w => st && st[w] ? st[w] + (st[w] === me ? ' (YOU)' : R.online(st[w]) ? '' : ' (AWAY)') : 'EMPTY SEAT';
    G.rect(4, 13, 6, 6, C.RB); G.text(who('a'), 12, 12, st && st.turn === 'a' && !st.win ? C.CR : C.PW);
    G.rect(4, 22, 6, 6, C.BT); G.text(who('b'), 12, 21, st && st.turn === 'b' && !st.win ? C.CR : C.PW);
    const X = 24, Y = 36, CW = 16, CH = 14;
    G.rect(X - 3, Y - 3, COLS * CW + 6, ROWS * CH + 6, C.SA);
    const ln = st ? L.line(st.board) : null, hit = new Set(ln ? ln.cells.map(c => c[0] + ',' + c[1]) : []);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const v = st ? L.at(st.board, c, r) : '.', cx = X + c * CW + 8, cy = Y + r * CH + 7;
      G.disc(cx, cy, 6, v === 'a' ? C.RB : v === 'b' ? C.BT : C.IN);
      if (hit.has(c + ',' + r) && ((G.tick >> 3) & 1)) G.disc(cx, cy, 3, C.CR);
    }
    if (st && !st.win) {                                                        // your cursor and a ghost chip
      const x = X + ui.col * CW + 8, myturn = mine && st.turn === mine;
      G.disc(x, Y - 10, 5, myturn ? (mine === 'a' ? C.RB : C.BT) : C.PW);
      if (myturn) G.rect(x - 1, Y - 5, 2, 3, C.CR);
    }
    let msg;
    if (!st) msg = 'NO GAME. LEAVE AND SIT DOWN.';
    else if (st.win === 'd') msg = 'A DRAW. FULL BOARD.';
    else if (st.win) msg = (st[st.win] === me ? 'YOU WIN!' : nameOf(st, st.win) + ' WINS.');
    else if (!st.a || !st.b) msg = 'WAITING FOR A SECOND PLAYER';
    else if (!mine) msg = 'WATCHING. ' + nameOf(st, st.turn) + ' TO MOVE';
    else if (st.turn === mine) msg = 'YOUR TURN: LEFT/RIGHT, {A} DROPS';
    else msg = 'WAITING FOR ' + nameOf(st, st.turn);
    G.textCenter(msg, 124, st && st.win ? C.MT : C.CR, 1);
    G.textCenter('{B} = LEAVE (KEEPS YOUR SEAT)', 134, C.PW, 1);
  });

  G.NPC_DEFS.push({ id: 'c4table', map: 'club', x: 10, y: 6, dir: 'down', style: 'c4table', talk: table });
})();
