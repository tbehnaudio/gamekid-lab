# Noah's Ark: design notes

Tom's story. The first of a series of Bible-story games built on the gamekid-lab engine.
The shared rules for the whole lab are in the top-level `DESIGN.md`. This file holds what is
particular to Tom's Bible series and to Noah.

## Purpose of the Bible series

Small classic-handheld-style games of Bible stories that you play through to learn the story.
Immersive and accurate, but personal, simple and unique.

## Rules for every Bible story

- **Accurate.** The play follows the source text directly. Every chapter goal and mechanic points at
  the verses it comes from. For Noah that is Genesis 6 to 9.
- **Not a reading of the text.** The dialogue and interactions represent the text in our own words.
- **Quotes are rare.** A direct scripture quote appears only at the most important moments, for
  emphasis. Quotes come from the ESV or the NIV, are kept short, and each is labelled. *The Message*
  is only a casual check on meaning and is never quoted.
- **Notice.** Any build that quotes the ESV or NIV shows the publishers' copyright notices. Keep the
  notice small and out of the way but readable: a CREDITS entry in the pause menu. Both publishers
  allow short quotation with their notice; see their permissions pages for the exact wording. The ESV
  may not be quoted in anything released under a Creative Commons license.
- **Meaningful.** Before writing a story's dialogue, research how it is preached and taught, drawing
  mainly on Catholic and Baptist traditions, to find the context, the meaning and which moments
  matter most. Note where the two differ. Sermons are for understanding only and are never quoted.
  The notes and their sources live in the story's folder (`RESEARCH.md`).
- **Learn by doing.** The story is played out through tasks, challenges, quests and adventures the
  character has to do, and by meeting and talking with the characters.
- **More than text.** Items, events and things in the world carry the story too.
- **It is a game adaptation.** The aim is a fun, big-picture, open story that unfolds through play. So
  characters can talk and think aloud even where the text records no words, as long as what they say
  represents the text.

### A verse in the corner (experiment, 2026-11-30)

- A line of dialogue may show a small reference in the corner of its box: the scripture that line grew
  out of.
- Best: Noah's own story. Next: another place in the Bible where the same thing happens (wickedness and
  its trouble, fear, a stolen flock, a seized field). Context is the point, so the closer to the story
  the better.
- A good line, a funny line or a line that fits the moment needs no scripture behind it. Do not force one.
- The game still does not quote. The reference is an invitation to look it up.
- Every reference, with what the verse says and where it is used, is listed in `RESEARCH.md`, section 9.

## Noah's Ark

- You play Noah. In Genesis he never speaks during the flood story, but this is an adaptation: he has
  dialogue, and a stream of consciousness that works as the narrator (first person, in the narrator
  box).
- The chapter plan is in `CHAPTER_GOALS.md`. Build chapters 1 and 2 first; keep the rest of the plan for later.
- Every chapter needs a good fun part of its own.
- Family life is a strength: Noah with his wife, his sons and their wives. Lean on it.
- Chapter 1 quietly teaches what the later chapters use, and foreshadows them:
  - **Animals:** a ewe is loose. Walk at her and she moves away, so you steer her home or corner her.
    The same handling comes back when the creatures go into the ark.
  - **Building:** the pen gate is broken. Fetch rails and fit them one at a time, and watch it go up.
    A first taste of building the ark.
  - **Keeping things:** small things found around the land go in the bag and stay there (an olive
    leaf, a dove's feather, a river stone, a lump of pitch). Each points ahead.
- Sprites: Noah's people use the engine's person template (`src/templates.js`): beards,
  head coverings, sashes, hems, sandals. The ewe is the engine's shared sheep (`G.animalStyle('sheep')`).
- Keep it simple. Don't overthink or overdo it. Only include what makes sense for Noah's real character
  as the text gives it; if something has to be forced to fit, leave it out.

## Open questions (not decided yet)

- A test for invented quests, suggested by Claude and not yet confirmed by Tom: a quest may fill in
  *how* something happened, but never changes *what* happened.
- Where the game ends: at the rainbow covenant (Genesis 9:17), or including the vineyard episode
  (9:18 to 29). See `RESEARCH.md`.

## Decision log

- 2026-11-28: Bible series started with Noah's Ark. Purpose and rules above set by Tom.
- 2026-11-28: Quote sources: ESV and NIV, rarely and labelled. *The Message* for context checks only.
- 2026-11-28: Research draws mainly on Catholic and Baptist traditions. Sermons are context only.
- 2026-11-28: The scripture notice goes somewhere small: a CREDITS entry in the pause menu.
- 2026-11-28: You play Noah, and he has dialogue and an inner voice. It is a game adaptation: fun,
  big-picture and open, unfolding the story through play.
- 2026-11-28: Chapter plan approved as a direction. Start with chapters 1 and 2 only. Each chapter should have a fun part.
- 2026-11-28: Chapter 1 stays as first built (water, the sons, the first sheaf, the altar). Rule added: don't overdo it, and don't force anything that doesn't fit Noah's real character.
- 2026-11-28: Chapter 1 gains three mechanics that foreshadow the rest: catching a loose ewe (animals), mending the gate rail by rail (building), and keepsakes you find and keep (collecting). Sprites redrawn with more detail.
- 2026-11-29: Title screen redrawn: a flat horizon and a wooden ark. Dialogue tightened; every sentence now fits one box. Characters face forward or sideways.
- 2026-11-29: Wanted next for Noah: start chapter 2; make catching the ewe more fun and the building more satisfying; show carried things with an icon (wood, water) and in Noah's hands.
- 2026-11-29: Carried things now show as icons in the corner, and in the hands of whoever holds them (Noah's jar, rails and grain; Shem's grain; Japheth's rail).
- 2026-11-30: Experiment: a scripture reference in the corner of the speech box for the lines that have one (Tom). 55 lines in Chapter 1 now carry one, drawn from 45 different verses: 21 from Genesis 4 to 9 and Hebrews 11, and 24 from elsewhere in the Bible. Three new lines (Noah on his name, and Shem's wife on the valley) and two journal notes ("The name Noah", "The verse in the corner"). Lines with no scripture behind them are left without one.
- 2026-11-30: People here are drawn with a rounder head and a neck (Tom): `S.boxLook` in `story_hooks.js`; the switches are in the shared person template.
- 2026-11-30: The men wear a straight, angular robe; the women keep the full one (Tom). `robe` and `robed` in `data.js`.
- 2026-12-01: Chapter 2 begun with the method (Tom): research first (`RESEARCH.md`, section 10: what Genesis 6:14-16 and 6:22 say, and how they are taught), then a build plan (`CHAPTER_GOALS.md`, "Chapter 2 build plan"), waiting for Tom's yes before any of it is built.
- 2026-12-01: Chapter 2 has onlookers who question and scoff, lightly (Tom). This is tradition, not Genesis, so scoffing lines carry no verse reference (`RESEARCH.md`, 10b). Fun comes first in the chapter: every job is hands-on, and a dull job gets cut or merged.
- 2026-12-01: **Chapter 2, first slice, is playable** (Tom said go). After the altar, Noah's wife starts it: he tells the family the plan, and the way east opens to the building ground. The first job is measuring (Gen 6:15): walk the cord out from Japheth's stake, one step is 10 cubits, and a stake only goes in when the count is exact and the cord is square (300, 50, 300, then it closes at 50). The cord is drawn on screen with a knot every 50 cubits. Two people pass on the road. Chapter 2 lives in its own file, `ch2.js`, loaded after `data.js`; it adds to the maps, people, journal and goals rather than editing Chapter 1. No engine changes.
- 2026-12-01: **Filling gaps** (Tom). Where Genesis is silent, the game may fill in from expert sources and reputable teaching (archaeology, ancient building and farming, the two traditions) rather than leave a hole. Every fill-in is marked as one in `RESEARCH.md` (text / taught / filled in), carries no verse reference, and never contradicts the text. When unsure, err toward the text. Fun still has to be there: the story should unfold in the player's imagination in an accurate way.
- 2026-12-01: **How the building chapters should play** (Tom). Lots of small hands-on jobs, Game Boy simple, in the spirit of building up a homestead (Minecraft and Animal Crossing as a feel, not as a feature list). Fairly frictionless: no job may bog the story down or turn into a grind. Keep small surprises coming: a bit of story, a little event, or a hiccup just when a job looks done, overcome quickly. Story, accuracy and fun first; more content can be filled in later.
- 2026-12-01: **Two kinds of animals** (Tom agreed). Work animals (oxen) are Noah's own and may be fetched and penned. The animals of the ark come to Noah, as the text says (Gen 6:20); the fun there is the chaos after they arrive. Clean animals are shown "by sevens", seven of each (`RESEARCH.md`, 10e).
- 2026-12-01: **Chapter 2, slice 2: the wood.** Shem hands over a dull axe; the whetstone sharpens it in three strokes (a sharp axe fells a tree in two blows, a dull one in four, so sharpening saves time but never blocks). A felled trunk is too heavy, which sends Noah to Ham for the pair of oxen; they follow him, stop once to graze, and are yoked to a drag sled, after which each trunk goes to the stack on its own. Six trunks ends the job. The whetstone, oxen and sled are marked fill-ins (`RESEARCH.md`, 10d) and a journal page, "Filling the gaps", says so to the player. The ox is drawn in `story_art.js`. No engine changes.
- 2026-12-01: **The trough** (Tom's idea; replaces the oxen stopping to graze). An animal stays where it has a place. Shem tells Noah the trick: the oxen will walk back to their trough by the river, so build one by the grove first. Noah does it himself with the wood: three cuts hollow the first fallen trunk, it is set on the grass, and he fills it. Only then will Ham hand the oxen over. The player is told the rule before it can cost a wasted walk (Tom: wandering animals must not become annoying). The same rule is meant to carry into the ark's rooms later.
- 2026-12-01: **Ideas to consider, not decided** (Tom): stable animals in the ark as it is built, so the player explores the ark while building it; let the player arrange or customise the ark; make each "nest" suit its animal (a perch for a bird, a scratching post for a big cat); use the map as a herding maze, where obstacles turn a fleeing animal. See `CHAPTER_GOALS.md`.
- 2026-12-01: **New ideas get checked** (Tom). Before building a mechanic Tom floats, check it against the text and against what is already decided here, and say plainly if it conflicts, with a version that works. Example: the ark's animals board only when God says (Gen 7:1-9), so any animal kept during the build is Noah's own.
- 2026-12-01: **A few animals may come early** (Tom), as a tease. They wait outside and never board before the Lord says. The main rush comes in chapter 3.
- 2026-12-01: **The homestead** (Tom). While Noah builds, the homestead grows and works for you: you do a job by hand a few times, then the family keeps it going; building more (a second oven) makes it faster. Clash of Clans is added as a feel, for that part only. **The game is free and has no squeeze:** no timers while away, no coins, no shop, no waiting. Upgrades stay small; the ark itself is never upgraded. The food stores (Gen 6:21) are the chapter's progress bar. See `CHAPTER_GOALS.md`, "The homestead and Noah's wife".
- 2026-12-01: **You play Noah's wife too** (Tom). She stays unnamed, as in Genesis. She comes in when Noah's goats hop his new stone pen and get into her grain; she sets thorns on the wall, then takes on the food (Gen 6:21): grind, knead, bake, store. A hearth whose embers always glow relights any fire (no ember upkeep). Swap between them by talking. Noah and his wife are a quippy, happy old couple. Pens are low stone walls with thorn brush on top and one gap (fill-in). Lines in `QUIPS.md`.
- 2026-12-01: One sharpening now lasts five trees (10 sharp blows), up from three (Tom). Sharp still fells in 2 blows, dull in 4.
- 2026-12-01: **The homestead, first slice, is playable** (Tom said do the plan). New file `homestead.js`, loaded after `ch2.js`; it adds to the home map, people, goals and journal and edits nothing in Chapter 1. Once the ark is measured, Noah's wife asks for a goat pen: stones from the field heap, two sides by hand, then Ham's wife carries and Noah stacks the third. The three goats follow him in and hop straight out. The game cuts to the hearth and **you are Noah's wife**: she shoos them back, lays two armfuls of thorn brush on the wall, and it holds. Noah tells her Gen 6:21; she takes the food on. Her loop is grind, knead, bake, store. The oven is a small timing game (flames, glow, ash): every bake makes bread, and only a fire left to go right out needs a new light from the hearth. After two loads her daughters-in-law take over and the jars fill as you play (one load every 80 steps, as either of them), up to 8 of 12 for now. Swap by having one talk to the other. She does not go to the building ground. Things on the land that were written in Noah's voice say her own few words, or nothing, when you are her. No engine changes. Fill-ins: `RESEARCH.md`, 10f.
- 2026-12-01: **The sheep pen is stone, and the goat pen joins it** (Tom). The Chapter 1 pen was drawn as a rail fence; it is now a fold of field stones, and only its gate is wood: the gate you mend. The goat pen is built onto its west wall, so Noah stacks three sides, not four, and the south side can be reached from outside. Research found folds were divided, with the goats' part walled higher (`RESEARCH.md`, 10f), which is what her thorns do.
- 2026-12-01: **Pen walls are thin and joined** (Tom). A wall is six dots thick and is drawn from the sides it joins, so both pens read as one unbroken line with proper corners and a T where the goat pen meets the sheep pen. Thorn brush runs along the top of the same line, barbs out both sides, with no seam between tiles. Each shape is its own map character (`G.noahWall` in `story_art.js`); `dress()` in `homestead.js` picks it.
- 2026-12-01: **You can walk into Noah's tent, and the kitchen is there** (Tom). Research (`RESEARCH.md`, 10g): tents of the region are split by a curtain, the women's side is kitchen and storeroom, and the baking fire is outside. So the kitchen yard south of the path is gone: grain, grinding stone, kneading trough and four jars are on her side of the tent; hearth and oven stand by the door. The goats now get into the tent. Noah's wife stands beside the door, not in it. The inside is its own map, `tent`, built in `homestead.js`.
- 2026-12-01: **The store tent** (Tom). Four jars is all her side holds. When they are full she patches the old tent cloth (her job, with goat hair), and Noah comes home to set the poles; she asks him for a table while he is there. The other eight loads go in the store tent. This replaces the stopgap where the stores simply stopped at 8 of 12. Tom's list of ways to bring Noah home is in `CHAPTER_GOALS.md`.
- 2026-12-01: **Chapter 2, the ark begins to rise** (Tom said do it). New file `ark.js`, loaded after `ch2.js`. Shem starts it once the timber is stacked. The bottom is six sections of 50 cubits, laid from the west end: Noah pegs the first two by hand (a small timing game: press when the mallet is over the peg; a miss only glances off), then his sons lay one section for every 30 steps he walks, on the ground or at home. He walks the finished bottom with the cord: it runs out at 300 and the planks run one plank on, so he trims it ("Not a cubit more than I was told"). Then four corner posts, then the player chooses where along the south side the door goes (Gen 6:16 says only "in its side"), and the sides go up as high as the lower deck, with the gap left open. Fill-ins and sources: `RESEARCH.md`, 10h.
- 2026-12-01: **The bottom is the lower deck's floor.** Gen 6:16 lists lower, second and third decks, so the game counts bottom plus sides as the lower deck. Two more decks are raised above it, next.
- 2026-12-01: **The pattern from the homestead is used for the ark too:** a job by hand a few times, then the family keeps it going, and Noah's own part is keeping it to the plan.
- 2026-12-01: **Her table** (Tom). She had said "after the ark". Noah brings home the ark's short ends, so the table is made of the ark: he pegs it by her tent door and it stands on her side of the tent. This uses up the "table" way of bringing Noah home.
- 2026-12-01: **A second oven** (Tom's plan: build more and it goes faster). Japheth's wife asks; as Noah's wife you dig clay at the stream bank, shape the oven beside the first, and fire it empty with a light from the hearth. With two ovens the family stores a load every 45 steps, not 80. Fill-ins: `RESEARCH.md`, 10i.
- 2026-12-01: **A test: the well in three-quarter view** (Tom). The well is drawn like the people: from the front and a little above, top and front face, 24 dots high on a 16-dot tile, and you can walk behind it. Only the well for now (`noahtall` in `story_art.js`). If Tom likes it, other props follow, and pen walls facing the player get a short stone face.
- 2026-12-01: The ark's tiles have names, not single letters (`aF` the bottom, `aN` a side, `aP` a corner post, `aG` the door gap): Noah's map had used up nearly every letter.
- 2026-12-01: **Chapters stay as they are** (Tom). Claude suggested splitting Chapter 2 into two parts because it now holds about ten jobs; Tom said to leave it for now.
- 2026-12-01: **The oxen wander once, and that is the lesson** (Tom; changes the trough entry above). The order is now: the trunk will not move, so Noah fetches the oxen from Ham; they drag the first trunk; while he fells the next tree they walk back to the river. He goes and fetches them, and only then does Ham tell him the secret: an ox walks to where its feed is. Back at the grove Shem holds them while Noah hollows that trunk into a trough and fills it. After that they never stray. Tom's rule, made exact: an animal wandering off is how the game teaches something, once. It is never a thing that keeps happening, and there will always be a way to keep an animal near.
- 2026-12-01: **Driving the oxen back, and where the grain comes from** (Tom). After Ham tells the secret, the oxen have just fed and will not follow. Ham runs home to the field for grain, and Noah drives the pair east: walk at them and they trot away from you, about five tiles a go (the ewe's rule from Chapter 1, and a first taste of the herding in Chapter 3). They will not run back west of where they started. At the grove Shem holds the yoke, Ham arrives with a basket of barley, Noah hollows the trunk, and one press at the trough has Ham pour it in. So the first trip the oxen follow, the second they are driven, and the feed is fetched by a son, on screen, not out of nowhere. Tom first said Shem fetches it; Shem is at the far end of the ground then, so Ham does. Feed is "barley and chopped straw" (1 Kings 4:28 as the basis; a fill-in for Noah).
- 2026-12-01: **Oxen follow grain, and are not pushed** (Tom; replaces the entry above about driving them and Ham fetching grain). An ox is too big to push. Ham hands Noah barley with the oxen the first time, and they follow it only while it is in his hand. At the grove he puts it away and takes up the axe, so nothing holds them, and while he fells the next tree they walk back to the river. He fetches them; Ham tells the secret (they followed the grain, not him; an ox stays where its feed is); he leads them east again with the grain; Shem holds the yoke while he hollows the trunk; and the grain he has carried all along goes into the trough. No loose ends: where the grain comes from, why they wandered, and why the trough works are all the same fact. Pushing an animal is kept for Chapter 3, for animals that are not Noah's.
- 2026-12-01: Noah **walks eight ways**, with Survivor's movement (`S.diagonal`, `S.interactiveAt` in `story_hooks.js`). Picking up stays as it was: walk onto a keepsake to keep it, and what he holds is what he carries. No hand and leg buttons for now. Animals that follow him (oxen, goats) take slanted steps so they keep up; the loose ewe still only bolts when he is straight beside her, so coming at her corner-on does not startle her.
- 2026-12-01: **Walking on a slant, Noah stops and faces anything he can use** (Tom: "the mechanic needs to work with stuff"). The first version only knew people and a few fixed spots (the well, the altar), so he slid past trees, the whetstone, the trough, the ovens, the jars and the ark's posts. Now it asks the engine the same question the A button asks (`G.objectAt`), so everything usable is covered, including things added later. Walls are the one exception: pen walls and the ark's sides have words when looked at, but he slides along them.
- 2026-12-01: **Keepsakes are items you see and pick up** (Tom). Before, a keepsake was a faint glint, and walking over it stopped you with its line, which read as a surprise stop. Now each lies on the ground as itself (the leaf, the feather, the stone, the lump of pitch, drawn the size they are in the hand, with a glint beside it). It blocks the square like any thing; face it and press A to keep it. Each is an object, so the Map Table can move it, and picking up goes by the thing you face, not by where it was first put. The line and its verse are unchanged.
- 2026-12-01: **The clay bank is ground, not a thing** (Tom). It is a three-tile stretch of the stream's own bank, drawn as a cut face of banded clay with no outline between tiles. Noah's wife can dig from it whenever her hands are free, as often as she likes; clay she has no use for goes back into the bank. Only the second oven uses clay so far.
- 2026-12-01: **Three-quarter props, after the well test** (Tom liked the well). "Three-quarter" is the word for it: seen from the front and a little above, so a thing shows its top and its front and stands taller than its tile. It is not iso, and the game still plays top-down on a square grid. Done this way now: the well, the hearth (a ring of stones, embers, a thread of smoke), and the ovens (a clay dome open at the top with a stoke hole at the foot; the mouth glows and flames show while it bakes). They are things standing on the ground, not tiles, so you can walk behind them and the Map Table can move them.
- 2026-12-01: **Tents look like the herders' tents of the region** (Tom: more historically accurate). Long, low and dark: goat-hair cloth in sewn strips over a row of poles, the roof sagging between them, the front open with the flap tied back. Each tent is one picture over its six tiles. Before, a tent was a pale striped box. Inside, the walls are the same dark cloth. `RESEARCH.md`, 10g.
- 2026-12-01: The well, the hearth and the ovens are now built with the shared round-shape builder (`G.LIB.round`), after Tom's sketch: a ring of stone round a dark hole on top, courses curving round the front. Japheth's wife stands in front of the ovens, because a person standing still behind a tall thing looks as if she sits on it (`ART.md`, 14).
- 2026-12-01: **Every round thing in Noah checked against the new method** (Tom). Rebuilt with the builder: the well, the hearth, the ovens, the tree stump. Redrawn by hand to the same rules, because they are too small for the builder: the store jars and the baskets (an oval mouth, light on the left). Left as they are, with the reason: the grinding stone (a flat saddle stone, not round), the kneading trough, the stake and the tent poles (too thin to show a top), the pitch seep (a flat pool). Not yet possible: a round thing lying on its side (the felled trunk, the oxen's trough, the log stack); the builder only stands things upright. Tom's well stays one square: he does not want it big. Things inside the tent now stand on its mats, not on a patch of bare earth.
- 2026-12-01: **The morning's tasks wait for their turn** (Tom: "we have a bit of a narrative we are telling here"). Chapter 1 runs in order: his wife, the water, then she sends him to his sons, and the loose ewe and the broken gate are theirs to tell him about. Before she has sent him: the sons only point him back to her or to the water, and it does not count as visiting them; the ewe does not move when he walks at her; the gate cannot be mended. Come at the ewe or the gate early and Noah notices and wonders ("How did she get out?") but leaves it. Once sent, the first time he comes at the ewe he says so once, and then she moves off as before. Free at any time: looking at things, talking to the daughters-in-law, finding keepsakes. Chapter 2 was already in order (measure, wood, ark), with the homestead running alongside on purpose.
- 2026-12-01: **A rule for every line that turns the player away** (Tom, on "Mother was asking for you": "exactly what I mean. Guide you to your goal"). When something is not ready yet, never just refuse. Whoever is there says, in their own voice, where Noah should be instead. A line that blocks must also point.
