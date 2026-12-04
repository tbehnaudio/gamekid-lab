# SURVIVE: where things stand

A one-page summary, written from a full sweep of the notes, the code and the tests on 2026-12-04.
`DESIGN.md` is still the source of truth: it has every decision in Tom's words. This page only says, in short,
what is built, what is decided but not built, and what is still open. If the two disagree, `DESIGN.md` wins:
fix this page.

## The biggest gap

**The game is not online yet.** The host's page and the players' games talk to each other only inside one
browser on one device. Real players on their own phones cannot join until the server work is done
(sign in with Discord, one true copy of the game on the server). Everything below works for one person
testing as host and player.

## Built and live

- **The set:** the show's real islands in Fiji, with Malolo and the Ponderosa; boats, landings, trails.
- **The host's page:** the map, Tribes, Items, Talk, Events, Settings; Roam (the host's own body); Move.
- **Begin and the queue:** Begin leaves the map empty; players see only the logo until they are let in.
- **The opening:** an event; two film shots, the boats run in, the half circle, the host walks in from the side.
- **Events as step trails:** green dots, locked steps, Back a step (after the snuff it brings the player back in).
  Challenge is "Who won".
- **Tribal Council:** the set (fire, 20 stumps with torch holders, host's stand, urn, jury benches, booth).
  Players walk in, light their torch, put it in a holder, sit, and are held. Vote from the stump, Tally,
  Read the votes, then Bring your torch, Snuff the torch, It's time for you to go. Send home.
- **Two Tribal Council sites** on Mana: the west end, and Tribal Council East by the east beach. Move a tribe to either.
- **Tribes start with:** one line in Rules; tick anything in the catalogue and Begin puts it at every camp.
- **Stumps match who was sent:** send six and six stumps stand; a second tribe adds its own.
- **Torches:** one a player in the whole world. They appear at the set the first time a tribe is sent to Tribal; players
  (pretend ones too) pick one up, light it, put it behind a stump, and carry it home after. A lit one goes out in the backpack.
  The host can bring a forgotten one, or put one out by hand.
- **Camp life:** backpack, hands, mats, fire, food and the belly, fishing, the tribe score for the host.

## Decided, not built (in rough order of what unlocks what)

1. **The server:** Discord sign-in, avatars saved to an account, one true game for everyone.
   (Its section in Supabase exists. Next: Tom makes the Discord app.)
2. **After the snuff:** before the jury, a last confessional at Tribal in the dark, then out of the game;
   on the jury, off to the Ponderosa, free to roam there, talking only to other jurors and the host.
3. **The jury at Tribal:** a step, Bring in the jury, after the tribe sits; skipped when there is no jury.
   Jury votes read on the spot at the end.
4. **Idols:** the host fires the prompt, after the votes are in and before they are read.
5. **The necklace:** a smart item nobody can steal; worn at Tribal; the host can move it until Vote starts;
   taken back as the first step of the next Challenge.
6. **Swap and merge:** the swap on one beach (drop your buffs, pick a wrapped buff, unwrap together); the merge
   as a setting (classic, or earn the merge).
7. **Fire-making** at the final four (a simple stand-in first). The host sets who is taken, like a dungeon master.
8. **Score reveal and the journal;** score duration as a setting.
9. **Confessionals** from anywhere, with a background the player picks.
10. **Set pieces:** camps next, then the challenge areas.
11. **Camp building, chairs, pillows, palm fronds, fish rules** (the long voice calls of 2026-12-02 and 03).
12. **The journal** with private notes; **crew logins**; a Survivor-themed **avatar builder**; **buffs as real items**;
    **tie votes**; the **first-person voting booth**.
13. **Bots,** last (they can fill empty seats; hidden values decide their votes).

## Open questions for Tom

- What a second tribe at a double Tribal does while the first votes.

## Known rough edges (found in the sweep)

- About 20 of the older test scripts no longer match the game (old buttons, old start-up); they need
  rewriting or retiring. The newer ones (opening, queue, Tribal, snuff, Events, Move, trips) pass.
- 17 old branches are still on GitHub (the tool cannot delete them from here).
- `DESIGN.md` is 2,900 lines, and its log has entries that later ones replaced. The replaced torch and
  Tribal entries are now marked. A full tidy is a job of its own.
