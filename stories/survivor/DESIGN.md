# Survivor-style online reality game: the concept (Tom)

**Status: concept only.** Nothing here is built. Tom is talking the idea through; this page keeps it on
record. Tom's own points are written plainly. Anything marked *(Claude's note)* is a suggestion he has
not confirmed.

## What it is

A game management system for an **online reality game** in the style of Survivor, built on our 8-bit
world. You and your friends run a whole season in it: the cast plays inside the game, and the production
crew runs the show from inside it too.

Tom has played several of these games and works production crew on others. Today they are run on a
patchwork: Discord or Facebook for chat, Zoom for tribal councils and some challenges, Facebook Live to
submit a challenge, puzzle websites, Messenger for the vote. It works, but tools like Discord can scare
off someone who just wants to play. This puts it all in one friendly place.

It must stay **faithful to how the show works at its core**, and also fit how an ordinary online
reality game group already plays (the flavor of cups, ping-pong balls and going live should survive).

It is about **story**. The production crew's job is to put on a show.

## Two sides

- **Cast:** drop in, run your avatar around, talk, make alliances, compete, vote.
- **Production:** run the season with very simple controls, see everything, do the reveals, record it
  and go live for the fans.

## One round

Camp life, then tree mail, then the challenge, then the scramble, then tribal council, then the vote
reveal. Then the next round.

## The parts

**Season**
- Cast, tribes, buffs, swaps, the merge, the jury, the schedule.

**Places (set pieces)**
- Open maps, not one endless world: a big camp map, the jungle around it, the challenge field, tribal
  council, the journey.
- Each place should give the feeling of the show. The challenge field gets the wide shot from above
  with everything laid out in the middle. Tribal council has the torches.

**People**
- Everyone has an 8-bit avatar.
- Buffs are worn on the body: around the head, or around the chest.

**The backpack**
- A **storage container, not a menu.** It holds your items: your idol if you have one, your buff, your
  canteen.
- It is a thing in the world that you must keep track of, as on the show. Leave it somewhere and
  someone might go in it.
- So whatever else a player needs to reach (chats, their own information) must live somewhere other
  than the backpack. *(Claude's note: where is not decided.)*

**Talk**
- **Confessional:** your private chat with production. Ask questions, be given your advantages, keep
  track of everything. Tree mail clues are solved by sending the answer here.
- **Alliance chats:** players make their own, name them, and can be in several at once.
- **Rule:** a production person is in every chat room, because it is all about the story.
- **Voice:** some kind of voice communication is needed.

**Secrets and items**
- Hidden immunity idols. In our world they are hidden out in the jungle and you go and search for them
  with your avatar. (Today they are sometimes hidden inside a post.)
- Tree mail, which may hold something random that turns out to be a clue.
- Advantages, given through the confessional.

**Challenges**
- This is where 8-bit shines: side-scrolling platformers and obstacle courses with a strength part, an
  endurance part and a puzzle part, like the show.
- Kinds: endurance, skill, strength, brain (puzzles).
- **Do not design the challenges now.** They are invented season by season. What is wanted now is the
  plumbing that lets a challenge be plugged in.
- Keep room for the real-world kind too (stack cups, toss ping-pong balls, balance on one foot),
  submitted for production to review.

**Tribal council**
- Each player privately gets a parchment. They can write on it, type on it, or put a sticker or a
  little drawing on it, like the show.
- Production reads the votes in an order that builds suspense, so the last vote read is the one that
  decides it. The order depends on the count and how the vote split: a suspense algorithm.
- Idols get played here.

**Production control room**
- A back door with a very simple screen and very simple choices.
- Run each step of the round, hide the idols, score challenges, do the reveals in the host's role.

**Record and broadcast**
- Production crews are used to going live and posting to their page. Give them simple capture, save and
  go live, so tribal council and challenges can be posted for fans.

## Discord (Tom's question, 2026-11-30): not decided

Tom asked whether the game could be tied into Discord, so a player has the Discord app on their phone,
the game as a shortcut on the home screen, and Discord carries the voice and the text.

It is possible, two ways *(Claude's notes)*:
- **Beside Discord.** The game is its own page. Players sign in with their Discord account. A bot in the
  season's Discord server makes the channels (tribe chat, alliance chats with production in each,
  confessionals) and sets who can see them. Voice and text stay in Discord; the game links to them.
- **Inside Discord.** The same web game also runs inside Discord as an "Activity", started from a voice
  channel, so voice is already on.

What Discord would give us: accounts, voice, text, and private channels with real permissions.
What stays ours: the world, the backpack, idols, votes, challenges, the control room.
The tension: Tom said Discord can scare off people who just want to play, and both ways need a Discord
account.

## What we already have to build on

Avatars and looks, maps, items that can be held, the online room, chat, shared games (Connect Four,
the jukebox), and screen capture. Smooth movement and things in the world you can use are being built
for the lab anyway.

## The hard new parts *(Claude's notes)*

- **Real secrets.** The online room today is open: anyone with the room code can read everything in
  it. Votes, idols, private chats and a searched backpack need a server that enforces who sees what.
- **Slow play.** A round runs over days and across time zones. It cannot only work when everyone is
  online at once.
- **Voice.** Plug in an existing voice service rather than build one.
- **A story log:** who did what and when, for the narrative, the edit and the jury.

## Where to start *(Claude's suggestion, not confirmed)*

Tribal council: the parchment, the vote and the suspense reveal. It is the heart of the show and it
works as a piece by itself.

## Decision log

- 2026-11-30: Tom laid out the concept. Concept only; nothing to build yet.
- 2026-11-30: The backpack is a storage container you carry and must keep track of, not the player's
  menu (Tom, correcting Claude's first summary).
