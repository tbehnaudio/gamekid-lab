# SURVIVE: the economy sweep (2026-12-08)

Tom, 2026-12-08: "Then proceed to do the economy sweep". Earlier: "make sure that all our ratios lead to a game that is balanced,
and that can be a sweep that you run" (2026-12-07). This page is what the sweep found. **Nothing was changed.** Every number
below comes from `catalog.js`, worked out by `node tools/survivor_sweep.js` (run it again after any change). Numbers and
recommendations marked (C) are Claude's. A tribe is six.

## 1. Where points come from, a tribe a day

| Source | Points a day | Needs someone playing? |
|---|---|---|
| Food, ordinary (2 cooked fish meals each) | 160 | yes |
| Food, raw only (2 coconuts each) | 63 | yes |
| Food, grinder (5 cooked meals each) | 246 | yes |
| Fire, held high all day | 72 | only to carry 24 sticks |
| Water, never thirsty | 43 at most | yes |
| Chair, logged off in it all day | 21 at most | no |
| Sleep, on a mat all night | 15 | no |
| Camp, one of every build | 7, once, not a day | built once |

- Food is the game: more than half of an ordinary day. That matches "eat about twice a day".
- Cooking matters: the same two meals are worth 2.5 times as much cooked.
- A grinder earns 1.5 times an ordinary player on food (246 against 160). The log's figure was 1.6.
- About 108 a day comes with nobody playing (fire 72, chair 21, sleep 15).

## 2. What one meal is worth

| Food | Points | Lasts | 2 a day | 5 a day |
|---|---|---|---|---|
| Coconut, or grub or fish raw | 5.2 | 7.3 h | 10.5 | 19.9 |
| Cassava or rice, cooked | 9.1 | 9.9 h | 18.1 | 30.4 |
| Fish, grub or snail, cooked | 13.3 | 12 h | 26.6 | 41 |
| Egg, cooked | 17.9 | 13.8 h | 34 | 50.5 |
| Chicken, cooked | 22.7 | 15.4 h | 42 | 60.6 |

These match the sums logged on 2026-12-02 (5.2, 9.1, 13.3, 17.9, 22.7), so the model is the game's.

## 3. What a camp gives against what a tribe uses

| Thing | Day one | Each day after | Used for | Finding |
|---|---|---|---|---|
| Coconuts | 72 | 0 | food | The only thing that runs out. |
| Grubs | 6 | 6 | food | Half the tribe's two meals a day. |
| Fish | no limit | no limit | food | Needs the spear. With it, food never runs out. |
| Firewood | 80 | 240 | the fire: 24 a day | Ten times what the fire needs. |
| Bamboo | 30 | 60 | builds: 45 for one of each, 75 with a chair each | Everything is built in under a day. |
| Fronds | 72 | 12 | trail torches, 1 each | Almost nothing uses them. |
| Pine leaves | 36 | 6 | mats: 18 for the tribe | Plenty. |

## 4. Findings

1. **Coconuts.** At two meals a day each, with the six grubs found, 72 coconuts last 12 days. Without turning rocks, 6 days. A
   three-day season never feels it. Scarcity only bites in a season of a week or more.
2. **The spear switches scarcity off.** Fish never run out. If the host hands out a spear, coconuts stop mattering.
3. **Wood is nearly free.** A fire held high all day pays 72 points for 24 sticks, four trips. The camp gives 240 sticks a day.
4. **Building is over on day one.** One of everything is 45 bamboo; the camp gives 30 at once and 60 a day. After that bamboo
   has no use until the shelter (72), the raft (36) and the bench (12) can be built.
5. **Building hardly moves the score.** A whole camp is 7 points, once. An ordinary day is about 290.
6. **Fronds and leaves have little to do.** Only the trail torch uses a frond now (the mat moved to leaves this morning).
7. **The chair outearns the mat.** Day is 14 hours and night 10, at the same 0.25 an hour: 3.5 a day each in a chair, 2.5 on a mat.
8. **Pieces for a point:** trail torch 2, firewood rack 2, chair 6, torch stand 6, table 12. The table costs twice the torch
   stand for the same 2 points. (Allowed, by "these numbers can be tweaked to tune for flavor"; said because it breaks the pattern.)
9. **Camps are not equal outside their bounds.** Within 60 tiles of its beach Tavua South-East has 31 bamboo stands; the other
   four camps have 5. The extra 26 stand outside the camp's bounds, where the evening-out does not reach. Firewood trees within
   60 tiles run from 226 (Tavua South-East) to 1,064 (Tavua South). This goes against "camps start equal" (2026-12-08, 03:44).

## 5. The palms (Tom's worry: "so few palms ... and then we have hundreds of other plants")

All three keep the season's coconuts at 72.

| Option | Palms a camp | Coconuts | Fronds, day one | Fronds a day |
|---|---|---|---|---|
| Now: 3 fronds, 3 coconuts | 24 | 72 | 72 | 12 |
| 3 fronds, 2 coconuts | 36 | 72 | 108 | 18 |
| 2 fronds, 1 coconut | 72 | 72 | 144 | 36 |

- There is room: every camp has 660 or more free tiles of sand and grass in the palms' band (C: counted in a square round the
  beach, not only inside the bounds; to be checked exactly when it is built).
- More palms means more fronds. That is harmless today (nothing uses them) and helps once the shelter needs 24.
- 72 palms of one coconut is the most walking a coconut, and a palm dies after two fronds.

## 6. Recommendations (C), for Tom to decide

1. **Palms: 36 a camp, 2 coconuts, 3 fronds.** It keeps the three fronds Tom likes, adds half again as many palms, and changes
   no totals. 72 is the choice if the island should look fuller still.
2. **Leave build costs alone until the shelter, raft and bench exist.** They add 120 bamboo, two days of a camp's supply. That
   is the real fix for "building is over on day one". Raising today's costs first would be tuning twice.
3. **Make wood cost something.** Either 1 stick a tree, or sticks back after 24 hours in place of 8. Either still leaves three
   times what the fire needs.
4. **Even out bamboo within 60 tiles of the beach,** not only inside the bounds. It is a rule already; this makes the world follow it.
5. **Decide on the spear.** If it is a reward, coconut scarcity is the early game and fish the prize. If every tribe starts with
   one, the palms' numbers hardly matter.
6. **The chair:** leave it, or cap it at the mat's 2.5 a day. Small either way.
