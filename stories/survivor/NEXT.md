# SURVIVE: what we do next

Written 4 December 2026 from Tom's voice call. Parts marked DONE are built and live; the rest is not.
Tom's instruction at the end of the call: after the call, look this over and then do it.
Give this whole page to Claude at the start of the next work session.

---

## How to work

- Read `DESIGN.md`, `WORKFLOW.md`, `WORKING_ON.md` and `stories/survivor/STATUS.md` first.
- One thing at a time, in the order below. Show a screenshot at phone size after each.
- Log every decision in `stories/survivor/DESIGN.md` in Tom's words.
- Where this page says **CHECK**, look at how the game works today and report before building.
- Where this page says **RESEARCH**, do a deep dive and report before building.
- Where this page says **ASK TOM**, the answer is not decided. Ask, do not guess.

## Three rules for the whole host page

1. **Controls stay still, only lists scroll.** Buttons, labels and messages sit in a fixed margin. This applies to every panel.
2. **Looks match what it does.** Grey only ever means "cannot press". A button that works always looks live. A status never looks like a button.
3. **No dead stops.** Finishing a step lands you in the next step's controls, never on a screen with one button.

---

## Part 1. Bugs found in Tom's Tribal run (do these first)

1. ~~DONE 4 Dec~~ **Flicker.** The Events panel flickers when sending a voter, on the read screen, and on every "Read the next vote". Update only what changed.
2. ~~DONE 4 Dec~~ **"Everyone has voted"** is a status but is drawn like a button.
3. ~~DONE 4 Dec~~ **"Tally the votes"** works but is drawn grey.
4. ~~DONE 4 Dec~~ **"Read the next vote"** is still a live button after the last vote. It should go away or turn grey, and the trail should move on to the torch step.
5. ~~DONE 4 Dec~~ **Read-the-votes screen:** the result message and buttons scroll with the list. Put them in the fixed margin.
6. ~~DONE 4 Dec~~ **"Done talking"** leads to a blank screen with one "Open vote" button. It should open the vote controls directly.
7. ~~DONE 4 Dec~~ **Wrong-button risk** after everyone has voted: two buttons sit close together. Space them, label them clearly, and make "Back a step" easy to see.
8. (NOT REPRODUCED: he stayed put in every run tried, six players, snap and by boat, with and without the host's own body in the game. Ask Tom for the exact steps if it happens again.) **The host vanishes** on the Host side when "Bring your torch" starts.
9. ~~DONE 4 Dec~~ **Snuff shows nothing** on the Host side: no smoke, no "the tribe has spoken". Only the button changed. Fix 8 and 12 first, then check this again.
10. ~~DONE 4 Dec~~ **"Let them roam"** reset the Tribal event but nobody moved: everyone stayed on their stumps and the voted-out player stayed on the walkway. Pretend players must stand up when released, and the trail must not reset until the set is empty.
11. ~~DONE 4 Dec~~ **The voted-out player went home with the tribe** when Move was used. Once voted out, they are off the tribe's list.
12. ~~DONE 4 Dec~~ **Pretend players skip the torch.** They walk in and sit with a flame without carrying a real torch, and the voted-out one walks to the rocks empty-handed. They must do the full routine: pick up a torch, dip it, place it behind a stump, sit; and carry it to the snuff. This matters because Tom tests with pretend players and wants tests that are accurate.
13. ~~DONE 4 Dec~~ **Tribe buttons act on everyone.** Release and roam are shown per tribe, but pressing one acts on all tribes. Each must act only on its own tribe.
14. ~~DONE 4 Dec~~ **The map shows water while pieces move off screen.** When groups travel, fit every moving piece and where it is going, centred on the middle of them, inside the part of the map the panel does not cover. Test with several tribes leaving different islands at once.
15. ~~DONE 4 Dec~~ **The opening beach is cluttered.** Remove the rock in the host's walk-in path, the tree in front of his spot, and the rock on his left. Check the Yadua beach for the same problem.

## Part 2. Host page changes

1. ~~DONE 4 Dec~~ **Tribe columns.** The header shows only the tribe name. Take out the beach name and island name. Release and roam live only in the header.
2. **Reading the votes, redesigned.** (DONE 4 Dec on the host's side; the players' close-up of the host at the podium is still to draw.)
   - The host sees every vote laid out, already in suspense order (the deciding vote as late as possible).
   - The host taps a vote to read it. Each tap plays the reveal on the players' screens: the parchment, with a close-up side view of the host at the podium and the jar on it.
   - The vote that seals it is marked as the boot, so the host knows to stop there.
   - Unread votes stay hidden from players for good.
   - Show a tally the host can see: each name with its count, and "votes read: 7 of 18".
   - Test with all 18 players.
3. **Voting.** Releasing each player to vote and sending the next one felt good. Keep it, and use it as the model for other events. Fix its scrolling under rule 1.
4. ~~DONE 4 Dec~~ **Talk in Events.** Remove the typing box; it is voice only. "Open the group call" stays as a placeholder until Discord is connected. Preset phrases are parked.
5. **Last confessional.** After "It's time for you to go", add a step for the voted-out player: last confessional, then removed from the game (or to the Ponderosa once there is a jury). After that come "send them home" or "let them roam" for the tribe. **A player voted out before the jury sees just the logo** when they open the game afterwards (Tom: "They just see the logo"), the same screen as the queue. No spectator view: they follow the season on the host's Facebook page, where the host posts updates ("They can go on Facebook and follow the Facebook page").
6. **Jurors stay in the game.** They live at the Ponderosa, the little resort on Malolo, and are free to explore it (Tom: "because they're in the jury, they get to be in the little resort. And we're gonna let them explore"). As decided earlier: they talk only to each other and the host, and walk in to Tribal after the tribe sits.

## Part 3. Events, rethought

This reopens the rule from earlier on 4 December that all moving is done with Move. Tom is changing it on purpose.

- **Events are named show moments** with a set place and their own animation: everyone to the challenge, a tribe to Tribal, a Journey.
- **Each event offers only the places that fit.** Challenge shows only challenge spots. Tribal shows only the two Tribal sites. Journey shows only journey spots.
- **Bringing the jury is part of the Tribal event** once there is a jury (Tom: "that would probably be part of the events. Is bringing the jury as well"): a step that brings the jurors by boat from the Ponderosa and walks them in after the tribe sits. Skipped while there is no jury.
- **The end of the Tribal event is steps the host presses in order:** send everyone to their camps, and send the jury back to the Ponderosa (Tom: "it would just be an order in the events, like send everyone to their camps and send the jury back"). **RESEARCH:** the order it happens on the show (who leaves Tribal first: the tribe or the jury).
- **A Journey:** press it, pick who goes, and the boat collects them from where they are and takes them there.
- **An event may also place items** when that truly happens every time.
- **Move stays** the full tool: anyone, anywhere, any time.
- First, list every event with its steps on one page, so Tom can cut and reorder.
- **RESEARCH:** where the journey location is on the real set.
- **Challenge sends everybody by default.** Choosing only some tribes is another option, not the default.
- **Tribal starts with nobody picked.** The host selects the tribe he wants and sends them.
- Challenges have not been tested by Tom yet.

## Part 4. The catalogue, and what tribes start with

This replaces the "Tribes start with" tick list as it works today.

1. **One catalogue, in sections.**
   - **Items:** tools, food, comfort, and game items (torches, buffs, idols).
   - **Structures:** shelters, furniture, fire.
   - **Containers:** sack, crate.
2. **"Tribes start with" is one picker over the whole catalogue.** Nothing is ticked by default. The usual starting items are machete, pot, flint and rice.
3. **CHECK:** how the fire pit and the shelter are classed in the game today, and whether canteens exist. (The fire pit is already a placeable camp thing.)
4. **Chair:** players can build one (6 bamboo), and the host can also place one.
5. **Hammock:** same bonus as a chair or a mat, and it works both day and night.
6. **Rice:** a plain food. One portion equals a fish. Cooked in the pot over the fire.
7. **Containers** are built on the hiding-place system (bushes and sand mounds already hold things). So there are two kinds: hiding places and containers. The sack is the first container, and it holds the rice.
8. **A player can carry a container.** A container does not fit in a backpack, but what is inside it can. Make "fits in a backpack" a switch on each item, like the smart-item switches, so this can be changed later with one tap.
9. **How containers work.** The model is the shulker box in Minecraft (Tom: "Like the shulker boxes in Minecraft").
   - A container has a fixed number of slots. Like things stack in one slot.
   - The contents stay inside when the container is picked up and carried.
   - A container cannot go inside another container. A backpack is a container too (Tom: "a backpack is another container, basically"), which is why a sack does not go in a backpack.
   - **A sack is one slot and holds 18.** It holds one kind of thing at a time ("A sack of beans can only hold beans. But you can take the beans out and put rice in"). An empty sack takes whatever is put in first.
   - **A crate has four slots.**
   - The shelf is dropped for now.
   - A sack of rice given through "Tribes start with" comes full, with 18 portions. The host can give less.
   - Store each container's size as a number on it, so it can be changed later.
   - **CHECK:** whether the backpack can be moved onto this same container system without changing how it works for players today.
10. **The starting gear comes in a crate** (Tom: "Maybe the crate is where the gear that we give them at the beginning goes"). What is ticked in "Tribes start with" is found in a crate at camp, not lying on the ground as it does today. **The sack of rice stands next to the crate**, since a container does not go inside a container. A crate has four slots, so **more things ticked means more crates** (Tom: "If you add more items, it would just add more crates"). **When crates are placed automatically, they never touch:** always at least one block between them (and between a crate and the sack).
11. **Loose rice on the ground disappears.** Take rice out of the sack and put it on the ground, and it is gone. It has to live in a sack, a backpack or the pot. Build this as a switch on the item, "needs a container", so beans or spices could use it later. Not a rice-only rule.
12. **What players can build at camp.** Being buildable is its own switch, separate from the section a thing is in. A container is something that can hold different things; the firewood rack holds only wood, so it is furniture.
   - **Already decided on 3 December:** shelter (about 72 bamboo for a tribe of six, plus 24 green fronds), chair (6 bamboo), raft (36 bamboo), mat (3 green fronds), and the **basket** (3 brown fronds, food storage, shared by the tribe; it held 10 food then, now nine, see below).
   - **New on this call:** bench, table, and a **firewood rack**.
   - **The firewood rack is the cheapest thing to build** (Tom: "basically just going to be like two pieces of bamboo on the ground that you stack firewood on"). Claude's number: 2 bamboo. **It is furniture, not a container** (Tom: "I don't think it would be a container because you wouldn't be able to put rice in it. You wouldn't be able to put other things in it"): a piece of furniture whose one job is to have firewood stacked on it. Throwing "is not like super precise", so wood needs a proper place to go. **CHECK:** how firewood and feeding the fire work today.
   - **The basket is already a buildable container.** It must go onto the same container system as the sack and the crate. Both stay: **a sack holds more than a basket** (Tom: "a sack, I would think, can hold more than a basket"). Sack: one slot, 18 of one kind, given by the host. Basket: built by players, holds less but mixes kinds: **maybe three slots** (Tom: "that's the trade off. A basket can hold multiple slots, maybe three slots"). **The basket holds nine** (Tom: "nine"), which replaces the 10 from 3 December. Three slots of three, confirmed by Tom. **OPEN, RESEARCH FIRST** (Tom: "this needs to be put in the prompt as an open question for research"): a container has two numbers, how many slots and how much fits in each slot. Is "how much fits" counted in things or in portions? If a big fish counts as three fish, one big fish would fill a basket slot, and a basket would hold only three big fish. **CHECK** how fish sizes and food values work in the game today, look at how other games count this (Minecraft stacks by item), and bring Tom options with a recommendation before building any container.
   - **The sack and the crate are not buildable.** The host gives them.
   - **No:** cooking tripod (cooking needs only the pot and the fire); drying line (parked: nothing gets wet in rain yet).
   - **The fish trap is an item, not a structure** (Tom: "a fish trap is part of equipment. It's an item"): Items, tools.
   - **ASK TOM:** what the bench and table cost and what they do; and the storage rack, yes or no.

## Part 4b. Settings, rethought (Tom, typed, 4 December)

"The settings UI needs to have way better look and feel. Better item filter for adding. Etc."

1. **Look and feel:** the Settings page needs a proper pass, not just fixes.
2. **A better way to pick items** for "Tribes start with": a filter, not one long list of tick boxes. (Part 4 already turns it into a picker over the catalogue's sections.)
3. **"Print it again"** "is kind of doing nothing. What was the point of it?" It lays the season's days out again from the settings above it. **ASK TOM:** take it out, or make plain what it does?
4. **Categories must be clean:** "You have challenges in a round on the same category as length. That basically makes no sense."
5. **Take the list of games out of Settings:** "It's too long, too many items. Maybe even for now, we leave it as a category, but just take all the games out. Because it might be easier just to bring everyone to the challenge area and just start whatever game you want from a big list of games."
6. **Challenges are chosen in the event, not planned in the schedule:** "I think we probably should kind of not look at this as a setting ... It could be part of the event. Like, select the prize ... if it's immunity in a challenge, you know, you're selecting the prizes versus the planning ahead, baking it into the schedule. That doesn't seem like it's very flexible, so I think we need to rethink that." So the Challenge event is where the host picks the game, whether it is for reward, immunity or both, and the prizes. *(Claude's flag: the schedule today is built from "Challenges in a round" and the games list, and the schedule check runs on it. Taking them out means deciding what the schedule still does. ASK TOM before cutting.)*

## Part 5. Wells and water

- A well at each camp, as a fixed set piece like the Tribal sites, a short walk away so it works as a place to talk in private.
- **RESEARCH:** where wells usually sit on the show. A best guess is fine if it is far enough and fits.
- Players fill their canteen at the well.
- **OPEN:** what the water is for. Belly, cooking, or something else. Decide later.

## Part 6. Art

**The rule that comes first: never copy.** Study other games closely (gradients, colours, shades, textures, directions, angles, style), then draw everything fresh, and only for Survivor and the jungle. No tracing, no copying.

1. **The target look is close to stein.world:** chunky characters, clean outlines, bright readable tiles. Zezenia Online is more detail than Tom wants.
2. **This moves the game from 8-bit toward 16-bit:** more colours and finer shading per block. Tom has agreed to that.
3. **CHECK first, before any redraw:** what the engine allows for art. Does it cap colours per picture, fix the block size, or use one shared palette? Report back.
4. **The engine may grow to support this.** Tom and Tyler have agreed changes can go straight through. The check that stays: Tyler's seven stories must look and play the same afterwards.
5. **Settle early, because changing them later means redoing a lot:** block size and view angle; character proportions and frames per animation; how many squares each thing takes up.
6. **Several passes, refining as we go.** More detail, less stand-in.
7. **Lean into 45-degree angles** in the art and in the animations. Already done: the Tribal wall's slanted corners, and the sword swing.
8. **Smoother edges: test on the Mana airstrip first.** Then the shoreline and the roads. Show Tom the test before applying it everywhere.
9. **Walking:** characters the computer walks (pretend players, bots, auto-walks) may walk diagonally, as players already can with the thumbstick.
10. **Parked until after the art pass:** whether characters get four more diagonal-facing pictures.
11. **Still to do from before:** the east Tribal site gets its own look, and each set faces the way it really faces.

## Part 7. The east Tribal site

- It stays on what was Challenge pad B for now.
- **RESEARCH:** a deep dive on where the south-east Tribal set really stood. Tom's map came from Reddit, and pins are added by visitors. Cross-check satellite pictures, location guides and photos.
- If it turns out to be wrong, move the set and give pad B back to challenges.

## Part 8. Day and night

This changes this morning's decision back.

- **Default: the island's own clock**, with two full day-and-night cycles every real day.
- **The real clock** (in a time zone the host picks) stays as a setting.
- The host can still change the time of day on the fly, and can switch the cycle off and run it by hand.

## Later, not now

- Discord sign-in and getting the game online. The group-call controls and passing the mic come with it.
- Preset phrases for the host.
- Diagonal-facing character pictures.
- What water does.
- A drying line, if rain ever makes things wet.

## Questions still waiting on Tom

1. Containers: is a slot counted in things or in portions? (Research first, then ask.)
2. Bench and table: what they cost and what they do.
3. Storage rack: yes or no?
5. "Print it again": take it out, or make plain what it does?
6. If challenges are chosen in the event, what does the schedule still do?
4. Firewood rack at 2 bamboo: right?
