# The real set: research notes (Survivor in Fiji)

Tom asked (2026-12-01) for the game to follow the show's real set, and for the blanks in his set map to be
filled from research: articles, archives, fan surveys, cast and crew accounts, rumours. This file is where
that goes. Tom's own map is the starting point: https://claude.ai/artifact/EX7G4Gjqz9hkWK52RL6iMB

**How to read it.** Every line says where it came from and how far to trust it:

- **Official**: a government notice or the show itself.
- **Reported**: a named journalist or cast or crew member who was there.
- **Fan-located**: a fan or wiki worked it out from footage, satellite pictures or a visit.
- **Rumour**: said, not shown.

Everything here is in my own words. Nothing is copied from the sources. Pass 1 was done on 2026-12-01.

## 1. What pass 1 did not reach (so nobody thinks it was covered)

- **Posts by cast and crew on social media** (X, Instagram, TikTok, Reddit threads). The search tool did not
  surface them. This is the biggest gap, and where the best camp-by-camp detail is likely to be.
- **Podcast episodes** as audio. Only what was written about them.
- **Satellite pictures** themselves. Only what articles say they show.
- One of Tom's sources (Surviving Tribal) would not load; a copy of the same article on Yahoo was used.

## 2. Checking Tom's map: the island outlines

Measured from the outlines in Tom's page and compared with published figures.

| Island | Tom's outline | Published | Verdict |
|---|---|---|---|
| Mana, centre | 17°40'29"S 177°06'25"E | 17°40'23"S 177°06'28"E (Wikipedia) | About 200 m apart. Good |
| Mana, area | 1.59 sq km | 1.75 (Wikipedia), 1.27 (a list of Fiji's islands) | Sources disagree. Fix the outline from a shoreline source, not from a number |
| Monuriki, size | 0.97 km by 0.74 km | 1.15 km by 0.6 km (Wikipedia) | **Too short and too fat, by about 15%.** Fix first: a camp sits on it |
| Monuriki, centre | 17°36'38"S 177°02'07"E | 17°36'32"S 177°02'02"E | About 230 m apart |
| Monu, north to south | 1.38 km | 1.37 km (Wikipedia) | Good |
| Monu, area | 0.88 sq km | 0.755 (list) | A little large |
| Tavua, area | 2.09 sq km | 1.942 (list) | A little large |
| Tavua, centre | 17°37'03"S 177°05'31"E | 17°37'04"S 177°05'12"E (Wikipedia) | About 560 m east of the published point. Check |
| Yadua, area | 0.09 sq km | 0.132 (list) | Small. Tom's map already calls its shape approximate |

### Redrawn from satellite pictures (2026-12-01)

Tom asked for the outlines to be made as accurate as reasonably possible, with the reef and the lie of the
land, from real data. The six set islands were looked at in satellite pictures (Esri World Imagery, through
the browser on Tom's Mac; 3 to 6 m to a dot) and their shores traced. The outlines are in
`set_outlines.json` (longitude, latitude), and Tom's set map now uses them.

| Island | Traced | Published | How it was traced | Good to about |
|---|---|---|---|---|
| Monuriki | 0.42 sq km, 1.14 km by 0.60 km | 0.4 sq km, 1.15 by 0.6 km | by colour (plants, then beach and rock beside them) | 10 m |
| Yadua | 0.11 sq km | 0.132 | by colour | 10 m |
| Monu | 0.76 sq km, 1.17 km north to south | 0.755 sq km, 1.37 km | by colour | 20 m. The published length counts the rocks off the north tip |
| Yanuya | 0.94 sq km | 1.65 | by colour | 20 m. The published area does not fit the picture; its Wikipedia page also has the wrong position |
| Mana | 1.19 sq km, 2.6 km long | 1.27 or 1.75 | by eye, 49 points | 30 m |
| Tavua | 1.80 sq km | 1.94 | by eye, 45 points | 30 m |

- **Reef flats** (the shallow shelf round an island) are traced for Monuriki, Mana, Tavua and Monu. Mana's
  runs off the edge of the picture to the west and south, so its outer edge there is a straight cut.
- The colour rules could not tell Mana's and Tavua's pale reef from their beaches, which is why those two
  were done by eye.
- Positions were checked against a second map (Esri's topographic map): Tavua's and Mana's centres agree
  to within about 50 m. The Wikipedia point for Tavua is just a rough one.

**What the pictures show that was not in the map before**
- **Mana is a long curved island**, north-west to south-east, with a lagoon on its south side. The old
  outline was a block.
- **Mana's airstrip runs north-west to south-east** across the west lobe, not west to east.
- **Mana's east end is mostly open grass fields**, with a few small pale rectangles in them. That fits the
  challenge field. The village is on the south shore of the middle; a jetty stands just west of it.
- The spots on Tom's map for Tribal Council (the south-east tip), the earlier Tribal point (the east
  beach), the challenge fields, the challenge beach and the reef all land in sensible places on the real
  shape. None had to move.
- **Tavua's two east beaches are closer than the map said**: a curved beach facing north-east and a long
  one facing south-east, with the east point between them. About 600 m centre to centre, not 1.1 km. The
  north-east camp was sitting on the rocky headland north of its beach; it is moved onto the beach.
- **Tavua has a settlement on its west shore**: forty or more buildings in rows. Not identified. It is on
  the side the no-boat notice leaves open.
- **Tavua's interior is not all jungle**: large open grassy slopes with a ridge down the middle, forest
  mostly in the south and west.
- **Monu** is heart-shaped with one long beach down its east side and a short one on the south.

**Not done yet**
- Heights. Published peaks: Monuriki 178 m (south-east), Yanuya 104 m, Mana 70 m. Ridges can be read off a
  shaded-relief map island by island; that is the next pass.
- Depths beyond the reef flat. The pictures show reef flat, lagoon and deep water; there are no numbers.
- Sharper pictures. The picture server refused anything finer than about 3 m to a dot.

### Cross-checked against OpenStreetMap (2026-12-01)

Tom asked for a second source on the real beach footprint and on what is water. OpenStreetMap has all six
islands mapped by hand from sharper pictures than ours: shoreline, beaches, reef, bare rock, buildings,
tracks, the runway. Its data was read through the browser on Tom's Mac.

| Island | Our trace | OpenStreetMap shoreline | Difference in area |
|---|---|---|---|
| Monuriki | 0.42 sq km, 1.14 by 0.60 km | 0.426 sq km, 1.19 by 0.65 km (191 points) | 1% |
| Mana | 1.19 sq km, 2.56 by 1.32 km | 1.209 sq km, 2.57 by 1.37 km (264 points) | 2% |
| Tavua | 1.80 sq km, 1.70 by 1.86 km | 1.872 sq km, 1.79 by 1.95 km (440 points) | 4% |
| Monu | 0.76 sq km, 1.09 by 1.17 km | 0.725 sq km, 1.09 by 1.31 km (183 points) | 5% |
| Yanuya | 0.94 sq km | 0.968 sq km (501 points) | 3% |
| Yadua | 0.11 sq km | 0.124 sq km (119 points) | 11% (a tiny island: about 30 m of shore) |

The centres agree to within about 10 m on Monuriki, Mana and Tavua. **Two traces made separately agree, so
the shapes are right.** OpenStreetMap's are finer (three to ten times as many points), so they should
become the game's shorelines, with our own trace as the check. Using them means crediting
"OpenStreetMap contributors" where the map is shown.

**What is beach, and what is water**
- OpenStreetMap's shoreline is the high-water line. Sand above it is beach and is land. The reef flat is
  below it and is water, even though much of it shows dry in a picture taken at low tide.
- **Beaches, as mapped:** Monuriki has ten patches of beach, about 4.7 hectares in all. Mana has seven,
  about 7 hectares, three of them named: **Sunset Beach** (the west lobe's south-west shore), **North
  Beach** and **South Beach**. Monu has eleven patches, about 5 hectares. Yanuya has two small ones.
  **Tavua and Yadua have no beach mapped at all**, though the pictures plainly show sand on both; that is a
  gap in OpenStreetMap, and our own trace of the sand is the only source there.
- **Reef, as mapped:** round Mana about 4.6 sq km (nearly four times the island); round Monuriki 0.6 sq km;
  round Monu 0.4 sq km. None is mapped round Tavua, where the pictures show a wide flat to the west and
  south-west.
- **Bare rock** is mapped at six places each on Monuriki and Monu: the headlands and the islets.
- For the game this gives three kinds of shore water: **reef flat** (ankle to waist, walkable at low tide),
  **lagoon** inside it (Mana's south side), and **deep water** beyond the reef edge.

**Other things OpenStreetMap has that the game can use**
- On Monuriki: a "hike trail" over the island, a "beach track" along the east point, and a shelter at the
  east point. That shelter is the visitors' landing, which confirms that the east sand point is the film's
  beach and the tourists' beach, and so that the camp is on the other, south-west, beach.
- On Mana: the runway, a helipad, seven piers, about 850 buildings with the resort's huts named one by one,
  the school, the church, two backpacker resorts on the south shore, sports pitches, tracks and footpaths.
- A grassland and three scrub areas are mapped; these help with the lie of the land.

## 3. Checking Tom's map: the no-boat line

- **Official, 2026:** ships keep at least 1 nautical mile off Tavua (east), Yanuya (west), Monuriki, Monu,
  Yadua and Mana, 15 April to 3 July, all day. This matches Tom's map. (Fiji Times, 2026 notice)
- **Official, 2024:** the distance was 1.5 nautical miles, 11 May to 25 July, and it named Monu's east side
  and Tavua's north-east to south-east side. **So the distance changes by year.** (Fiji Times, 2024 notice)

## 4. Blanks filled

### Edge of Extinction was on Yadua
- **Fan-located, two sources agree:** the Edge of Extinction beach, in both seasons that had one (38 and
  40), was on Yadua (Nautanivono), the privately leased islet east of Tavua. (Survivor Wiki, "Edge of
  Extinction (twist)"; Wikipedia, "Nautanivono")
- Tom's map left the Edge of Extinction out as too weak and has Yadua as a marooning and challenge beach.
  Both can be true in different years. Worth adding to the map as fan-located.

### Which tribes lived where
- **Reported/fan-located, Survivor 50:** Kalo on Tavua's south-east shore, Cila on Tavua's north-east beach,
  thick jungle between them; Vatu on Monuriki. (Atlas of Wonders) This agrees with Tom's map.
- That article puts Vatu on the side of Monuriki opposite the film's beach. Settled below: the camp side
  is the long south-west beach.
- **Reported:** in season 38 the Manu tribe lived on Monuriki. (Wikipedia, "Survivor: Edge of Extinction")
- **Fan-located, 2019:** the west beach of Monuriki was home to Lairo (season 39) and to tribes before it;
  the east beach is where tribes are filmed walking with torches, and was the season 33 marooning.
  (Purple Rock Podcast)
- Tribe names taken from the real islands: Tavua, Mana (season 34); Malolo, Yanuya (season 36).

### Monuriki, settled from a satellite picture (2026-12-01)
Looked at a satellite picture of the island (Esri World Imagery, about 3 m to a dot, date not given).
- **Seen:** the island is long from west to east: about 1.15 km to the tip of the sand point, and about
  0.6 km from north to south. That matches the published size. **Tom's outline (0.97 km by 0.74 km) is the
  wrong shape: it should be longer west to east and thinner.**
- **Seen:** there are two real beaches. A **long beach on the south-west shore**, about 600 m, facing a wide
  reef flat. And a **sand point at the east end** with water on both sides and a small rock islet just
  off it. There are small pockets of sand on the north and west. The north shore is mostly rock.
- **Worked out, not seen:** the east sand point is the film's beach and where tours land. A travel writer
  describes the visitors' beach as having two sides, one rough and one calm, which only the point has.
  A visitor's review says the show was filming "on the other side" while tourists were on the film beach.
- **So:** camps are on the long south-west beach; the marooning and the torch walk are at the east point.
  Three sources agree with this (Tom's map, the fan's boat survey, the Survivor 50 location guide), and the
  picture shows the two beaches they describe. Call it **fan-located, good**. The picture is not sharp
  enough to show a shelter or a path, so the exact spot on the beach is still a best guess.
- "West beach" in older notes means this south-west beach.

### Ghost Island and Island of the Idols
- **Rumour:** Ghost Island was on Monu. **A fan's opinion:** Island of the Idols was most likely on Monu
  too, perhaps its north-east beach. He could not land to look. (Purple Rock Podcast)
- Still weak. Tom was right to leave them off. Keep as rumour.

### Exile
- **Reported, Survivor 50:** there was an Exile; a player came back from it to the Monuriki camp on day 2.
  Where it was is not said. (Parade, via Yahoo) **Open.**

### Mana
- **Reported:** the challenge areas and Tribal Council are at the east end of Mana. The resort runs buggy
  tours of the sites out of season; access is shut roughly April to July. (Fiji Pocket Guide)
- **Fan-located, 2019, from a local guide:** Tribal Council was built at one tip of the island one year and
  the other point the next. Many beach challenges were on one beach beside a field with two dug-out
  hollows. Butterfly Reef, off the north-east, took many shallow-water challenges. Guard huts stand around
  the closed side. Everything is taken down after each shoot, and villagers reuse the materials.
  (Purple Rock Podcast) This agrees with Tom's map.

## 5. How a day and a night really run (for the schedule, the pacing and the cut scenes)

### The day
- **Reported, the host:** his day starts about 6 am and ends about 10:30 pm, when Tribal Council is over. A
  challenge is filmed in the morning, or rehearsed with stand-ins. By about 1 pm it is lunch. The afternoon
  goes on approving idols, notes and hiding places. A season is 26 days. (Business Insider, via AOL)
- **Reported, a three-time player:** tribes go to sleep soon after dark and wake at sunrise. After a Tribal
  Council they are lucky to be settled by midnight, so they are worse off at the next day's challenge.
  (Insider, via Yahoo)

### Getting anywhere
- **Reported, Survivor 50:** each camp is a fair boat ride from the others. A boat fetches each tribe for
  every challenge, journey and Tribal Council. Nobody may talk on the way, because no camera is running.
  (People, via Yahoo)
- **Reported, a three-time player (not only Fiji):** the trip to a challenge feels like an hour at least.
  The walk in is filmed more than once. The crew call "lockdown", which means silence. (EntertainmentNow)

### A challenge
- **Reported, Survivor 50:** before a challenge the host walks each tribe through the course and takes
  questions. The first immunity challenge took about 30 to 40 minutes. Nothing is done twice.
  (People, via Yahoo)

### A Tribal Council night
- **Reported:** Tribal Council is on a different island from the camps. Two to three hours pass between
  picking up torches at camp and sitting down. (Surviving Tribal, via Yahoo)
- **Reported, a three-time player:** the tribe walks about 100 yards down its beach for the camera, several
  times. The trip to the set takes well over half an hour. There are medical checks and microphones, in
  silence, and then a wait for full darkness. Seats are assigned from a drawing. The voting booth is about
  20 yards from the seats. Counting the votes takes about 15 minutes. (Insider, via Yahoo)
- **Reported, Survivor 50:** the talk at the first Tribal Council lasted just under an hour before the
  vote. (People, via Yahoo)
- The ride home is about 30 minutes, again in silence. (Surviving Tribal, via Yahoo)

### What this means for the game *(Claude's notes, nothing decided)*
- The real order of a Tribal night is a ready-made cut scene: torches, the walk down the beach, the boat,
  the wait for dark, assigned seats, the walk to the booth, the count, the snuff, the boat home.
- Real lengths are far too long for a weekend game. Keep the order and the places; shrink the time.
- "After Tribal you sleep late and are tired tomorrow" is a real rule the game could use.
- A challenge has a walk-through first. That is a natural place to teach the controls.

## 6. A camp

- **Reported, Survivor 50:** a camp has nothing built in. The crew's rest and kit area is down a path the
  tribe may not take. The tribe is given medical supplies, things to wash with, sunscreen, bug spray and a
  guide to the plants and animals. (People, via Yahoo)
- **Reported, older seasons:** how far a tribe may walk is limited, so that nobody meets the crew, another
  tribe or a challenge being built. (Fame10; Reality Blurred on camera camps)
- This agrees with the camp layout in Tom's map. Nobody has published a distance.

## 7. The sets

- **Reported:** the Survivor 50 Tribal Council set was a white temple with stone pieces, a tall obelisk in
  the middle as the voting booth, and fifty phoenix marks. The season 49 set was a shipwreck about 75 feet
  long. So the set is rebuilt to a new idea every season. (Parade and People, via Yahoo)
- **Reported:** catering makes about 100,000 meals a year for the crew and sends them out to the beaches.
  (Business Insider, via AOL)

## 8. Next for pass 2

1. Monuriki: done (see section 4). Redraw its outline to the picture.
2. Outlines: done for six islands (section 2). Zones: blocked out (section 9). Next: heights.
3. Cast and crew posts on social media, and Reddit's location threads: camp by camp, season by season.
4. Where Exile, the journey islands and the Sanctuary were in the last few seasons.
5. The Tavua centre point, which sits about 560 m from the published one.

## 9. The zones, blocked out (2026-12-01, redone after passes 2 and 3)

Every set and arena has a patch of ground: `set_zones.json` (44 zones, longitude and latitude). Each one
carries what it is, how sure we are that it is there (`trust`), how its outline was drawn (`edge`), why, its
sources, and what it is for in the game. This table is a reading copy; the file is the one to change.

Trust, strongest first: **official** (Fiji's maritime authority closes that island or side for the shoot),
**seen** (the thing itself shows in a satellite picture), **mapped** (on OpenStreetMap, or a Google Maps pin), **reported** (press), **fan-located**, **worked out**,
**best guess**, **not checked**.

| Island | Zone | Kind | Trust | Size | Sq m | Edge |
|---|---|---|---|---|---|---|
| Tavua | North-east beach camp | camp | official | 531 x 474 m | 73,544 | 1,613 m |
| Tavua | North-east beach camp: camera camp | crew | best guess + our call | 186 x 173 m | 15,568 | 549 m |
| Tavua | North-east beach camp: boat landing | landing | mapped | 93 x 135 m | 2,726 | 336 m |
| Tavua | South-east beach camp | camp | official + our call | 348 x 487 m | 55,037 | 1,247 m |
| Tavua | South-east beach camp: camera camp | crew | best guess + our call | 195 x 228 m | 25,590 | 646 m |
| Tavua | South-east beach camp: boat landing | landing | mapped | 96 x 65 m | 1,862 | 240 m |
| Tavua | South beach camp | camp | mapped + our call | 623 x 338 m | 69,437 | 1,527 m |
| Tavua | South beach: clearing in the forest | crew | seen + our call | 76 x 76 m | 4,084 | 233 m |
| Tavua | The bush between the camps | wild | reported + our call | 430 x 372 m | 109,671 | 1,337 m |
| Tavua | West shore settlement | local | mapped | 285 x 409 m | 103,711 | 1,295 m |
| Monuriki | South-west beach camp | camp | fan-located | 545 x 369 m | 80,825 | 1,529 m |
| Monuriki | South-west beach camp: camera camp | crew | best guess + our call | 228 x 195 m | 32,848 | 671 m |
| Monuriki | South-west beach camp: boat landing | landing | best guess + our call | 40 x 40 m | 1,131 | 122 m |
| Monuriki | East sand point | marooning | fan-located | 349 x 309 m | 41,417 | 1,274 m |
| Monu | Long east beach | twist | official + our call | 177 x 708 m | 55,950 | 1,516 m |
| Monu | South-west beach camp | camp | mapped + our call | 270 x 449 m | 39,449 | 1,102 m |
| Monu | North-east beach | twist | fan-located + our call | 213 x 199 m | 14,862 | 615 m |
| Yanuya | West beach | twist | official + our call | 956 x 713 m | 131,899 | 2,516 m |
| Yadua | Yadua (Nautanivono) | twist | official + our call | 355 x 513 m | 124,316 | 1,478 m |
| Yadua | Yadua: the sand triangle | marooning | seen + our call | 190 x 152 m | 16,445 | 652 m |
| Mana | The sandbank east of Mana | twist | worked out + our call | 128 x 140 m | 6,699 | 424 m |
| Mana | The closed east side | closed | reported + our call | 994 x 1326 m | 476,587 | 3,856 m |
| Mana | Tribal Council (west end) | tribal | seen + our call | 110 x 110 m | 9,261 | 343 m |
| Mana | The oval (south-east end) | tribal | seen + our call | 47 x 69 m | 2,389 | 183 m |
| Mana | Challenge pad A | arena | seen | 58 x 80 m | 2,409 | 212 m |
| Mana | Challenge pad B | arena | seen | 29 x 64 m | 1,550 | 174 m |
| Mana | Challenge pad C | arena | seen | 64 x 61 m | 2,000 | 180 m |
| Mana | Challenge field | arena | seen | 342 x 334 m | 81,896 | 1,090 m |
| Mana | Cross Viewpoint hill | wild | seen | 329 x 232 m | 68,199 | 1,051 m |
| Mana | Challenge beach | arena | mapped | 358 x 321 m | 59,314 | 1,183 m |
| Mana | Butterfly Reef | arena | fan-located + our call | 399 x 399 m | 124,858 | 1,255 m |
| Mana | North point set | arena | mapped | 120 x 120 m | 10,738 | 372 m |
| Mana | North pier | landing | mapped | 110 x 156 m | 3,209 | 390 m |
| Mana | Challenge beach pier | landing | mapped | 67 x 106 m | 2,021 | 258 m |
| Mana | Resort: base camp | base | reported | 679 x 413 m | 225,621 | 2,205 m |
| Mana | Village | local | mapped | 424 x 215 m | 44,984 | 1,139 m |
| Mana | Airstrip: production yard | base | seen | 433 x 479 m | 27,046 | 1,302 m |
| Mana | Beach challenge (north shore, west end) | arena | mapped | 130 x 88 m | 7,279 | 352 m |
| Mana | The Sanctuary | reward | mapped | 90 x 85 m | 5,603 | 274 m |
| Mana | Mountain challenge view | arena | mapped | 100 x 100 m | 7,654 | 312 m |
| Mana | Helipad | landing | mapped | 44 x 44 m | 1,369 | 135 m |
| Mana | Gate or guard hut | guard | worked out | 28 x 28 m | 554 | 86 m |
| Mana | Gate or guard hut | guard | worked out | 28 x 28 m | 554 | 86 m |
| Mana | Gate or guard hut | guard | worked out | 28 x 28 m | 554 | 86 m |

How the outlines were drawn:
- **Shorelines:** Mana, Tavua, Yadua and Monu now use OpenStreetMap's shoreline (thinned to 3 m). Monuriki
  and Yanuya use the satellite trace, which already agreed with the map to 1 to 3%. All six are in
  `set_outlines.json`, with the mapped beaches. Credit line the game must carry: (c) OpenStreetMap contributors.
- **Camps:** the real beach, end to end, plus 95 m of ground behind it. The beach is solid; the 95 m is
  a working number, because nobody has published how far a tribe may walk.
  - Tavua north-east: the curved beach is 472 m long. Tavua south-east: the beach is 720 m, but only 378 m of
    it has woods behind, and the pin and the pier are there, so that stretch is the camp. The two beaches are
    about 300 m apart round the east point. Tavua south: 485 m round the pin, on a beach about 880 m long.
  - Monu south-west: about 355 m of beach, steep forest behind, so only 70 m deep.
  - Monuriki south-west: the mapped beach is 436 m by 227 m (13,700 sq m of sand), between two mapped rock points.
- **Camera camps:** a guess, behind each camp.
- **Boat landings:** the mapped piers, drawn as they are (Tavua north-east 142 m, Tavua south-east 94 m,
  Mana challenge beach 103 m, Mana north 169 m). Monuriki has none on the map.
- **Tribal Council:** see section 11. West end: the set and its walkways cover about 70 m by 85 m in the
  picture. South-east end: a round clearing about 55 m across.
- **Challenge pads:** three built rectangles of about 35 m by 65 m, seen at Mana's south-east end.
- **Twist beaches:** the mapped or seen beach plus 35 to 75 m behind.

Where the evidence runs out we made a call (section 12). Those zones say so in the table and in the file.

## 10. Pass 2: every site checked again (2026-12-01)

### The strongest new source: Fiji's maritime notices
Each year the Maritime Safety Authority of Fiji closes the water round the islands the show is using, and
the Fiji Times prints the list. This is the government naming the set.
- **2023** (15 April to 30 June): Monuriki, Monu, Yanuya, Tavua and Nautanivono (Yadua), Mana, and "Nuku".
  Keep 1.5 nautical miles off.
- **2024** (11 May to 25 July): Monuriki; Monu, east side; Tavua, north-east to south-east side; Yadua; Mana.
  1.5 nautical miles. (The printed list runs the sides together; this is the natural reading.)
- **2025** (15 April to 3 July): parts of Monuriki, Tavua, Yadua and Mana. 1 nautical mile.
- **2026** (15 April to 3 July): Monuriki, Monu, Tavua (east), Yadua, Yanuya (west), Mana. 1 nautical mile.

What that settles:
- **Tavua: the camps are on the east side, north-east to south-east.** Official. This is exactly the two
  beaches on Tom's map.
- **Monu's east side is in use.** Official. So the long east beach is a real site, not just a rumour. What it
  is used for each year is still not said.
- **Yanuya's west side is in use (2026).** New. It is a 950 m beach facing Monu. Added as a zone.
- **Yadua is used every year.**
- **"Nuku"** (2023) is most likely the sandbank 1.6 km east of Mana: a travel guide lists "Mana Island
  Sandbank" as a filming place, and the map has a 128 m by 140 m sandbank there. Worked out, not stated.
- The no-boat line on Tom's map: 1 nautical mile is right for 2025 and 2026; it was 1.5 in 2023 and 2024.

### Site by site
| Site | Before | Now | What changed |
|---|---|---|---|
| Tavua, north-east camp | fan-located | **official** | Maritime notices name the side. Survivor 50: Cila. Beach measured: 472 m. Pier mapped. |
| Tavua, south-east camp | fan-located | **official** | Same. Survivor 50: Kalo. Beach measured: 720 m. Pier mapped. |
| Monuriki, south-west camp | fan-located | fan-located, firmer | Beach now from the map (436 m by 227 m), with the rock points at each end. |
| Monuriki, east point | fan-located | fan-located, firmer | Beach from the map (305 m by 246 m). A reporter says Survivor 50's first scene and challenge were shot at this island. |
| Mana, Tribal Council | fan-located | see section 11 | Two sites now: a set seen at the west end, and a round clearing at the south-east end. |
| Mana, challenge field | fan-located | fan-located, firmer | The mapped path from the village ends in it. Visitors describe mown arenas with a platform. |
| Mana, challenge beach | fan-located | fan-located, firmer | Beach, scrub behind it and the pier are all on the map. |
| Mana, closed side | reported | reported, firmer | A visitor met a padlocked gate and barbed wire. Mapped grassland starts within about 100 m of Tom's line. |
| Mana, base camp | reported | reported, firmer | Three press reports call Mana "base camp". |
| Mana, airstrip | mapped | reported as a production yard | Seen full of production vehicles; old challenge platforms beside it. |
| Monu, east beach | rumour | **official** (in use) | 2024 notice. Survivor 50 played a game on Monu, on the side facing Yanuya. |
| Monu, north-east beach | not on the list | fan-located | A fan's best guess for Island of the Idols. Mapped beach, 126 m by 134 m. |
| Yanuya, west beach | not on the list | **official** (in use) | 2023 and 2026 notices. Use unknown. |
| Yadua | fan-located | **official** (in use) | Every notice. But see the conflict below. |
| Sandbank | not on the list | worked out | "Nuku" in 2023. |
| Butterfly Reef | fan-located | no change | One source still. |
| Endurance stations, Sanctuary | not checked | not checked | Looked again; found nothing. They rest on Tom's map alone. |
| Camera camps, Monuriki landing | best guess | no change | Nothing published. |

### Tribal Council: a wrong turn, put right in section 11
This pass worked out the Tribal Council pin from distances printed on hotel listings and put it at the
south-east end. **That was wrong.** The listings disagree with each other, and when the map itself opened
(section 11) the "Survivor Tribal Council" pin turned out to be at the west end of Mana. Use section 11.

### Conflicts left open
- **Edge of Extinction:** fan sources say Yadua. A reporter on the Survivor 50 set calls Monuriki "the set of
  Edge of Extinction". Not settled. The zone stays on Yadua, marked.
- **Survivor 50's landing beach:** one guide says a white triangle of sand on Yadua (and wrongly puts Yadua
  25 miles north). A reporter says the first scene was at Monuriki. Both islands have a sand point. Not settled.
- **Where on Mana the other sets are:** a tour firm says ten challenge sites, most on the east. A forum post
  says most filming is at the north end. We have five places marked.

### Sizes nobody has published
The Tribal Council clearing, each arena, the fence line, and how far a tribe may walk. The zone sizes for
those are ours.

## 11. Pass 3: Google Maps opened (2026-12-01)

With Tom's OK the location guide's map links were opened on his Mac, and so was Google Maps itself. Two new
kinds of evidence: **pins** that people have added to Google Maps, and **Google's satellite picture**, which
is far sharper than the one used before (about 0.4 m to a dot close in) and shows built things.
A pin is only as good as whoever added it. Where the picture shows something at the pin, trust it more.

### The pins
| Pin on Google Maps | Where | What the picture shows there | Our zone |
|---|---|---|---|
| Survivor Tribal Council (25 reviews) and Survivor Tribal Set | Mana, west end, 177.0948 E 17.6723 S | A structure in the trees with curved boardwalks up from the beach, just north of the chapel | **New: Tribal Council (west end)** |
| Survivor Challenge | Mana, south-east end, 177.1171 E 17.6787 S | A round bare clearing about 55 m across by the east beach | Round clearing. The location guide calls this the Survivor 50 Tribal Council |
| Survivor Mamanuca Challenge Arena (12 reviews) | Mana, south shore of the east end, 177.1146 E 17.6794 S | A built rectangle, the challenge beach, a dock with boats | Challenge beach and pad C |
| Survivor Sanctuary | Mana, north beach at the top of the airstrip, 177.0978 E 17.6707 S | Beach and trees | **Sanctuary moved here** from the south-west tip |
| Survivor Beach Challenge | Mana, north beach, west end, 177.0967 E 17.6704 S | Beach | Replaces "endurance stations" |
| Survivor Mountain Challenge View | Mana, south-west hill, 177.0974 E 17.6752 S | Hill | New zone. This is where Tom's map had the Sanctuary |
| Survivor Camp Area | Tavua, south-east beach, 177.0972 E 17.6224 S | The only woods on that shore, and a pier line in the water | South-east camp: confirmed, and tightened to the wooded 378 m |
| Survivor Camp Area 3 | Tavua, **south** beach, 177.0903 E 17.6237 S | Thick forest behind a long beach; a cut clearing 58 m by 44 m in the forest 130 m back | **New: South beach camp**, and the clearing |
| Survivor Camp Area 2 | Monu, south-west beach, 177.0389 E 17.5979 S | 355 m of beach under steep forest | **New: Monu south-west camp** |
| Mana Island Helipad | Mana, east shore | | New zone |

### The location guide's own pins (Survivor 50)
- **Cila camp:** 177.0968 E 17.6166 S. That is the foot of the mapped pier on Tavua's north-east beach. Our
  zone was already there.
- **Kalo camp:** the guide links "Survivor Camp Area 3", on Tavua's **south** beach, though its words say
  "south-eastern shore". So Kalo was on the south beach or the south-east beach. Both are now zones. The
  maritime notices name the north-east to south-east side, which favours the south-east beach; the pin and
  the "dense jungle" favour the south beach. **Open.**
- **Vatu camp:** 177.0300 E 17.6106 S. The west corner of Monuriki's south-west beach. Inside our zone.
- **Day-four game on Monu:** 177.0461 E 17.5946 S. The middle of the long east beach. Inside our zone.
- **Landing beach on Yadua:** 177.1269 E 17.6284 S. This is the Yadua east of Tavua, so the guide's "25 miles
  north" is a slip.
- **Tribal Council:** the guide links "Survivor Challenge", the round clearing at Mana's south-east end.

### What the sharper picture settles
- **Tribal Council has a set standing at Mana's west end**, by the chapel, about 70 m by 85 m with its
  walkways. A visitor who followed the Google pin found the clearing "near the church". This is the best-
  evidenced Tribal Council site. The south-east clearing is a second site (or another year's).
- **The airstrip is the production yard.** Its south half is lined with sheds, tents and containers.
- **Mana's south-east end has three built pads** of about 35 m by 65 m, and a dock with boats on the
  challenge beach.
- **The "challenge field" is a grassy hill** (Cross Viewpoint) with tracks. No hollows show. It stays as a
  zone, marked as doubtful.
- **Tavua's north-east beach** runs 485 m in this picture (472 m on the map), with the pier line in the middle.

### Still open after three passes
- Which Tavua beach Kalo was on (south or south-east).
- Which Tribal Council site is this year's; whether the two are used in turn.
- Edge of Extinction: Yadua or Monuriki.
- Camera camps (except the Tavua south clearing, which may be one), the fence line, how far a tribe may walk.
- Exile and the journey islands. Yanuya's west beach and the sandbank are candidates with no source.
- Not yet looked at in the sharp picture: Monuriki's east point, Monu's east beach, Yadua, Yanuya's west beach.

## 12. The calls we made (2026-12-01)

Tom: the first map was only a first pass, so keep fixing it; fill the blanks with creative liberty; the
boundaries will need best guesses. So every open item now has an answer. Each is marked `call` in
`set_zones.json`, so nobody later mistakes a choice for a fact. Change any of them freely.

### Fixed on evidence
- **The challenge field.** The first map put it on the hill, which the close picture shows is a grassy slope
  with a lookout track. The real field is the flat mown ground at Mana's south-east end, about 330 m by
  335 m, ringed by trees. The three built pads (33 by 73 m, 25 by 62 m, 50 by 40 m) and the oval (40 by
  62 m) sit in it, and a trail runs in from the west. The hill stays on the map as Cross Viewpoint hill.
- **Yadua's opening beach.** The close picture shows a white triangle of sand, about 200 m by 145 m, at the
  islet's south-west corner. That matches the location guide's words and its pin.
- **Monuriki's east point** is also a white triangle of sand, with two tour shelters. No change to its zone.
- **North point on Mana** stays. This research found nothing for it, but the first map cites a published
  coordinate and a sailor who hiked to a ring-shaped clearing there. Marked as not rechecked.
- **The set map itself is updated** (the artifact): Tribal Council at the west end, the oval, the challenge
  field, the Sanctuary, the north beach challenge, the mountain view, Tavua's south camp, Monu's south-west
  camp, and the four mapped shorelines. Not yet looked at on a screen after the change.

### Chosen
| Zone | The call |
|---|---|
| Tavua: North-east beach camp: camera camp | Our call. Put in the woods behind the pier. |
| Tavua: South-east beach camp | Our call: the third tribe's beach when Tavua holds two tribes on its east side, and the merge camp. |
| Tavua: South-east beach camp: camera camp | Our call. Put in the woods behind the pier. |
| Tavua: South beach camp | Our call: Kalo's beach in Survivor 50. The pin and the thick forest fit; the guide's words ("south-east") fit the next beach round. |
| Tavua: South beach: clearing in the forest | Our call: the camera camp for the south beach. |
| Tavua: The bush between the camps | Our call on the shape. |
| Monuriki: South-west beach camp: camera camp | Our call. Put on the flat ground behind the west corner. |
| Monuriki: South-west beach camp: boat landing | Our call. The east end of the beach, where the reef flat is narrowest. |
| Monu: Long east beach | Our call: the one-off challenge beach away from Mana. |
| Monu: South-west beach camp | Our call: a spare camp, used after a swap. |
| Monu: North-east beach | Our call: the twist island (Island of the Idols, or a shrine to find). |
| Yanuya: West beach | Our call: Exile. It is officially closed for the shoot, nobody says what for, and it is out of sight of every camp. |
| Yadua: Yadua (Nautanivono) | Our call: Edge of Extinction is here. Two fan sources against one press line; a bare rock with one beach suits it. |
| Yadua: Yadua: the sand triangle | Our call: the season's opening beach. The location guide's pin and its "white triangle" both match this sand. |
| Mana: The sandbank east of Mana | Our call: where a journey ends. Players from each tribe meet on the sand with nothing around them. |
| Mana: The closed east side | Our call on the line: straight across the island's neck, through the two points where mapped paths cross it. |
| Mana: Tribal Council (west end) | Our call: this is THE Tribal Council. It is the only site where a set is seen standing. |
| Mana: The oval (south-east end) | Our call: the final Tribal Council, and the fire-making ring. (A location guide says Survivor 50 held Tribal here.) |
| Mana: Butterfly Reef | Our call on the size. One source names it. |

### The rules we chose
- **How far a tribe may walk:** the whole beach between its two ends, and 95 m into the trees.
- **The closed line on Mana:** straight across the neck, with a gate where each mapped path crosses it.
- **No-boat line:** 1 nautical mile (real, 2025 and 2026).

### What is still honestly unknown
- Where on each camp beach the shelter stood: place it by eye when the camp is built
- Which real beach Exile and the journeys use: we chose (see call)
- The real fence line on Mana and the real walking limit: we chose

## 13. Final best guess, boundaries, and game scale (2026-12-01)

Tom: look at the last open ends, call this our best guess, finalize the zones, block them off with
boundaries, then scale it for an open-world 8-bit game ("8-bit GTA on a Survivor island").

### Last open ends
- **Monu's east beach** in Google's close picture: about 610 m of plain beach under grassy hills. Nothing built.
- **Yanuya's west beach:** about 1 km of beach with open grass behind. Nothing built.
- Neither changes a zone. With that, every site has been looked at in the sharpest picture we can get.

### Final
`set_zones.json` is now marked **final best guess**: 44 zones. Nothing in it is waiting on more research.
What is evidence and what is our call is recorded on each zone, so it can be reopened if a better source turns up.

### Boundaries
Every zone now carries a `boundary`: what marks its edge in the game.
| Kind | Its edge in the game |
|---|---|
| Camp | Rocky point or headland at each end of the beach. Thick bush behind. An OFF LIMITS sign on the crew path. Sea in front. |
| Camera camp | Hidden in bush. OFF LIMITS sign. Players cannot enter. |
| Boat landing | The pier or the boat mark. Stepping on it calls the boat. |
| Tribal Council | A walled set. One way in, from its landing. Open only on a Tribal night. |
| Arena | Rope line and flags. Open only when a challenge is on. |
| Sanctuary | A fenced garden. Open only to reward winners. |
| Twist beaches | Sea all round, or headlands at each end. Reached only by boat. |
| Resort, village | Fenced. Not in play. |
| Mana's closed side | A fence from shore to shore with gates and guard huts (`mana_fence` in the file). |
| The whole set | The no-boat line, 1 nautical mile off every island in use (`no_boat_line` in the file). The edge of the world. |

### Scale: one tile is one metre *(Claude's proposal; Tom to confirm)*
Why this number:
- The hero is one tile wide. A person is about half a metre to a metre wide. So one tile to a metre is the
  natural reading, and it is what top-down city games of that style used.
- It makes the biggest island (Mana, 2,572 tiles) almost exactly the size of the test island we already
  have (about 2,950 tiles), which Tom has walked and liked. The engine is already proven at that size.
- Real sizes then need no sums: a 142 m pier is 142 tiles, a 33 by 73 m pad is 33 by 73 tiles.
- The screen shows 10 by 9 tiles, so about 10 m by 9 m of ground. A camp beach is about 47 screens long.
- The hero walks at about 6.15 tiles a second and runs at about 10.25. That is four times a real walking pace, so
  distance still costs time, but a quarter of what it would on the real island.

Other choices looked at: 2 m to a tile halves every walk but makes a shelter one and a half tiles and a pad
16 tiles wide, too small to play in. Half a metre to a tile makes Mana a 14-minute walk.

All of it in tiles is in `set_world.json` (the whole world is 12,520 by 12,608 tiles; x runs east, y runs
south). It holds each island's outline, each zone's outline, the fence and the no-boat line.

| Island | Tiles | Walk across | Run across | Walk round the shore |
|---|---|---|---|---|
| Mana | 2,572 x 1,371 | 6:58 | 4:11 | 20 min |
| Tavua | 1,793 x 1,948 | 5:17 | 3:10 | 18 min |
| Monuriki | 1,139 x 591 | 3:05 | 1:51 | 8 min |
| Monu | 1,094 x 1,307 | 3:33 | 2:08 | 11 min |
| Yanuya | 2,032 x 1,957 | 5:30 | 3:18 | 19 min |
| Yadua | 356 x 513 | 1:23 | 0:50 | 4 min |

| Zone | Tiles | Walk across |
|---|---|---|
| North-east beach camp (Tavua) | 531 x 474 | 1:26 |
| South-east beach camp (Tavua) | 348 x 487 | 1:19 |
| South beach camp (Tavua) | 623 x 338 | 1:41 |
| South-west beach camp (Monuriki) | 544 x 369 | 1:28 |
| South-west beach camp (Monu) | 270 x 449 | 1:13 |
| Tribal Council (west end) (Mana) | 109 x 110 | 0:18 |
| The oval (south-east end) (Mana) | 47 x 69 | 0:11 |
| Challenge field (Mana) | 341 x 334 | 0:55 |
| Challenge pad A (Mana) | 58 x 80 | 0:13 |
| Challenge beach (Mana) | 358 x 321 | 0:58 |
| The Sanctuary (Mana) | 89 x 85 | 0:14 |
| Yadua: the sand triangle (Yadua) | 190 x 151 | 0:31 |
| The sandbank east of Mana (Mana) | 128 x 140 | 0:23 |

Boat trips, centre to centre, in tiles: Mana to Tavua 6,509; Mana to Monuriki 10,487; Tavua to Monuriki
6,157; Tavua to Yadua 3,915; Monu to Monuriki 1,681.

*(Claude's notes, nothing decided)*
- **The sea is most of the world.** At this scale Mana to Tavua is 6.5 km of water. A boat the player
  drives at, say, 40 tiles a second makes that under three minutes. Or the sea can be squeezed (islands
  true size, gaps halved), or crossed in a cut scene. This is the next choice.
- The world is worked out, not stored, so its size costs nothing. Only the sets need hand-made rooms.
- Build order that fits: one camp first (Tavua north-east: beach, pier, bush, camera camp), then Mana's
  south-east end, then boats.

## 14. Heights (2026-12-01)

Tom asked for the land heights of all six islands and the sandbank, and the sea floor near shore where any
data exists. The result is `set_heights.json`: a grid of heights in metres, one number for every 12 m square,
on the same origin and scale as `set_world.json`. There is a picture of each island in the archive
(`pictures/heights/`), with a contour line every 10 m.

### Where the numbers come from
- **SRTM** (NASA's radar survey from the Space Shuttle, a height about every 30 m). Read two ways: through the
  open Mapzen terrain tiles (the full grid), and through the OpenTopoData service (spot checks). The two agree
  to about 1 m, as they should: it is the same survey.
- **ASTER** (a separate satellite survey, also about every 30 m), through OpenTopoData. This is the real second
  source. Checked at 8 points on every island, 48 in all.
- **Published peaks** (Wikipedia): Monuriki 178 m "in the south-east", Yanuya 104 m, Mana 70 m. Nothing published
  was found for Tavua, Monu or Yadua.
- **OpenStreetMap:** no peaks with heights. It has lookouts: three on Mana (one exactly on our highest point), one
  on Monuriki.
- **The sea:** GEBCO 2020 and ETOPO1, two world sea-floor models, at 81 points across the set.

### How far to trust it
| Island | Our peak | SRTM | ASTER | Published | Gap between the two surveys | Mean height | Steep (25° or more) | Cliff (40° or more) |
|---|---|---|---|---|---|---|---|---|
| Mana | 70 m | 51 m | 37 m | 70 | 8.1 m | 11.4 m | 3.1% | 0.1% |
| Tavua | 144 m | 143 m | 125 m | none found | 8.0 m | 46.1 m | 24.9% | 0.1% |
| Yanuya | 104 m | 95 m | 94 m | 104 | 5.0 m | 25.9 m | 25.2% | 5.8% |
| Monuriki | 178 m | 139 m | 133 m | 178 | 12.6 m | 57.9 m | 69.2% | 23.0% |
| Monu | 197 m | 200 m | 199 m | none found | 9.1 m | 70.7 m | 53.5% | 11.4% |
| Yadua | 61 m | 60 m | 45 m | none found | 7.8 m | 25.9 m | 30.3% | 2.1% |

- **Shape of the hills: good.** Two independent surveys put the ridges and peaks in the same places.
- **Any one height: good to about 10 m.** That is the typical gap between the two surveys. Both measure the
  top of the trees, not the ground, so forest reads a few metres high.
- **Sharp tops read low.** A 30 m survey rounds off a crag. Monuriki's model peak is 142 m against a published
  178 m; Mana's is 52 m against 70 m. **Our call:** where a published peak is higher, the top of the island is
  lifted to it and the lower slopes are left alone. Monu, Tavua and Yadua have no published figure, so their
  tops are probably a little low too.
- **Cliffs are under-counted** for the same reason. The red patches in the pictures are where the model shows
  40° or steeper. Real sea cliffs (Monuriki's north shore, Yanuya's north shore) are sharper than this shows.
- **The shore is pinned to sea level by us.** The surveys smear land into the sea. A beach is set at 1.5 to 3 m.
- **Monuriki's published peak is "in the south-east"; the model's top is nearer the middle.** Not settled.
- **The sandbank:** no data. Our call: about a metre out of the water.

### What the heights say about the zones
| Zone | Lowest to highest | Mean | Mean slope |
|---|---|---|---|
| Tavua: North-east beach camp | 2 to 43 m | 7 m | 9° |
| Tavua: North-east beach camp: camera camp | 3 to 7 m | 4 m | 2° |
| Tavua: North-east beach camp: boat landing | 2 to 2 m | 2 m | 6° |
| Tavua: South-east beach camp | 2 to 36 m | 8 m | 12° |
| Tavua: South-east beach camp: camera camp | 15 to 78 m | 50 m | 22° |
| Tavua: South-east beach camp: boat landing | 2 to 2 m | 2 m | 5° |
| Tavua: South beach camp | 2 to 33 m | 9 m | 10° |
| Tavua: South beach: clearing in the forest | 37 to 66 m | 51 m | 23° |
| Tavua: The bush between the camps | 6 to 121 m | 65 m | 21° |
| Tavua: West shore settlement | 2 to 7 m | 3 m | 1° |
| Monuriki: South-west beach camp | 2 to 70 m | 24 m | 24° |
| Monuriki: South-west beach camp: camera camp | 47 to 163 m | 109 m | 38° |
| Monuriki: South-west beach camp: boat landing | 13 to 30 m | 22 m | 32° |
| Monuriki: East sand point | 2 to 41 m | 8 m | 13° |
| Monu: Long east beach | 2 to 65 m | 23 m | 31° |
| Monu: South-west beach camp | 2 to 59 m | 20 m | 29° |
| Monu: North-east beach | 2 to 36 m | 13 m | 23° |
| Yanuya: West beach | 2 to 43 m | 11 m | 12° |
| Yadua: Yadua (Nautanivono) | 2 to 61 m | 26 m | 21° |
| Yadua: Yadua: the sand triangle | 2 to 9 m | 3 m | 12° |
| Mana: The sandbank east of Mana | 0 to 1 m | 1 m | 0° |
| Mana: Tribal Council (west end) | 2 to 9 m | 7 m | 4° |
| Mana: The oval (south-east end) | 3 to 5 m | 4 m | 2° |
| Mana: Challenge pad A | 4 to 7 m | 6 m | 4° |
| Mana: Challenge pad B | 4 to 6 m | 5 m | 3° |
| Mana: Challenge pad C | 2 to 5 m | 4 m | 4° |
| Mana: Challenge field | 2 to 21 m | 7 m | 4° |
| Mana: Cross Viewpoint hill | 10 to 70 m | 40 m | 20° |
| Mana: Challenge beach | 2 to 28 m | 8 m | 10° |
| Mana: Butterfly Reef | 0 to 0 m | 0 m | 0° |
| Mana: North point set | 2 to 26 m | 14 m | 13° |
| Mana: North pier | 2 to 2 m | 2 m | 4° |
| Mana: Challenge beach pier | 2 to 2 m | 2 m | 10° |
| Mana: Resort: base camp | 2 to 32 m | 9 m | 5° |
| Mana: Village | 2 to 19 m | 6 m | 5° |
| Mana: Airstrip: production yard | 4 to 8 m | 6 m | 2° |
| Mana: Beach challenge (north shore, west end) | 2 to 6 m | 3 m | 5° |
| Mana: The Sanctuary | 2 to 8 m | 4 m | 6° |
| Mana: Mountain challenge view | 13 to 23 m | 20 m | 10° |
| Mana: Helipad | 2 to 11 m | 5 m | 16° |

Worth knowing:
- **Mana is nearly flat** (mean 11.4 m) except Cross Viewpoint hill. That is why the challenges are there.
- **Monuriki and Monu are steep all over** (69.2% and 53.5% steep). Their camps are a strip of beach under a wall of hill.
- **Tavua** has a spine of hills to about 144 m with the three camp beaches round its foot. The bush between
  the north-east and south-east camps climbs to about 120 m: a real wall.
- **Our guessed camera camp on Monuriki sits on a steep hillside.** It should move down to the flat behind the
  beach when that camp is built. The Tavua south clearing is at about 50 m up, on a slope: more likely a
  lookout or a relay than a camp.

### The sea
- GEBCO puts the floor between the islands at about 40 m (deepest 88 m); ETOPO1 says about 19 m (deepest 62 m).
  They disagree by tens of metres and neither can see a reef. Treat as rough: **a shallow shelf, 20 to 90 m.**
- Nothing open gives depths on the reef flats or in the lagoons. **Our call:** reef flat half a metre, lagoon
  1 to 4 m, a drop to about 10 m at the reef edge, then the shelf. The reef flat shapes are the traced ones in
  `set_outlines.json`.

### Not done
- No nautical chart was read (the charts for these waters are not open data). That is the one source that
  would give real depths.
- No photos or visitor accounts were used for cliffs. The pictures in the archive show them, but nobody has
  measured one.

## 15. Trails: what is real and what we made up (2026-12-01)

Real trails are base truth, in `set_trails.json`. Made-up trails are in `set_handmade.json`. The game draws both;
`set_game.json` marks each one `real: true` or `false`.

### Real

| Island | What OpenStreetMap holds (read 2026-12-01) | Seen in our close pictures |
|---|---|---|
| Mana | 33 roads, tracks and footpaths, 10.1 km in all. Nearly all on the resort and village side, west of the fence. Three paths (791 m) run on east of the fence, into the closed side toward the hill. | A worn trail running east to the oval set (`g_mana_se_436.jpg`). The track up the hill to the Cross Viewpoint (`g_mana_hill_436.jpg`). Both placed by eye, good to about 15 m. |
| Tavua | 2 paths along the north-west shore (504 m) and 4 village lanes on the west side. Nothing near any camp. | None. The camps are under trees. |
| Yanuya | 1 track, 475 m. | Not looked for. |
| Monuriki | 1 path named "hike trail", 358 m, toward the east point. A second, "Beach track" (456 m, a closed loop at the east point), came back with only one corner and is **not drawn**. | Not looked for. |
| Monu | **None mapped.** | Not looked for. |
| Yadua | **None mapped.** | Not looked for. |

Also mapped: four viewpoints on Mana (Lookout Point, Tuilawa Lookout, the Cross Viewpoint and one unnamed) and
one on Monuriki. One of Mana's mapped footways (99 m, south shore) runs out over the water: it is a jetty.

Trust: `mapped` for OpenStreetMap, `seen` for the two from pictures. A mapped path is a volunteer's drawing, not a
survey. Paths under forest are the least likely to be mapped, so "none mapped" does not mean none exist.

### Made up (our call, all 16)

| Island | Trail | Why |
|---|---|---|
| Tavua | North-east camp to its camera camp | The crew must walk in; no path is mapped |
| Tavua | North-east camp up to a lookout (switchback) | A view and an idol spot behind the camp |
| Tavua | South-east camp to its camera camp | As above |
| Tavua | South camp to the forest clearing | The clearing is seen; the path is not |
| Tavua | The bush to the top of the island (switchback) | A way to the summit |
| Monuriki | Camp beach to the real hike trail | Joins the two |
| Monuriki | Camp to the camera camp (switchback) | Our guess for that camp is on a steep hillside |
| Monuriki | Hike trail on to the top (switchback) | A way to the summit |
| Monu | South-west camp to the long beach (switchback) | Crosses an island with no paths |
| Monu | Long beach to the north-east beach | Along the shore |
| Monu | South-west camp to the top (switchback) | The steepest island on the set |
| Yadua | The sand triangle to the top (spiral) | A spiral up the one hill |
| Yanuya | Exile beach to the real track | Joins the two |
| Mana | Tribal Council set to the nearest real track | Joins the two |
| Mana | The seen oval trail on west to the challenge pier | The picture shows only part of it |
| Mana | End of a real track up to the mountain challenge view (switchback) | Joins the two |

### Not done
- No satellite picture was searched for trails on Tavua, Monu, Monuriki, Yanuya or Yadua beyond what was already
  in the archive. A pass with close pictures of each camp might find real crew paths to replace ours.
- Monuriki's "Beach track" should be read again.

## 16. What grows where (2026-12-01)

Tom: "use the topography and the zoning of the types of plants and the actual trails ... Do as much research as you
can on the actual plant placement and topography."

### What the plants are (from papers, not from our pictures)
- **These islands were dry forest.** Before people, tropical dry forest covered the Mamanuca and Yasawa groups and
  the dry western side of the two big islands. Burning turned large parts of it into savanna long before Europeans
  came. (Gillespie, UCLA, "Tropical dry forests of the Pacific: Fiji".)
- **The open slopes are talasiga**, "sunburnt land": grass and reed country kept open by fire. (WWF ecoregion
  "Fiji tropical dry forests"; Keppel.)
- **What is left of the forest sits on steep ground**, out of reach of fire, and much of the rest is thicket of the
  introduced tree Leucaena. Gillespie describes exactly this on the neighbouring Yasawa islands: grassland and
  Leucaena over most of an island, native forest in fragments on steep slopes.
- **Monuriki** (40.4 ha, nobody lives there): pandanus, coconut and coastal-forest trees. Goats grazed it for about
  fifty years and it burned often; goats and rats were removed in 2011. It holds crested iguanas and the largest
  wedge-tailed shearwater colony in Fiji. The remains of a coconut plantation are still there. (Fisher et al. 2019,
  USGS/IUCN; International Iguana Foundation report 2023-24; Wikipedia "Monuriki".)
- **Monu**: dry forest fragments, studied by the same UCLA survey.
- **The beach edge** is coastal strand: coconut, pandanus and shore scrub in a narrow belt. (Franklin et al.,
  Micronesica; Wikipedia "Monuriki".)

### Where they are (from our own reading of satellite pictures)
`set_cover.json`, made by `tools/survivor_set/cover.py`: one letter for every 6 metre square of every island.
Forest, scrub, green grass, dry grass, bare rock, sand, built. It is BASE TRUTH, like the shorelines.

| Island | Forest | Scrub | Green grass | Dry grass | Rock | Sand | Built |
|---|---|---|---|---|---|---|---|
| Monuriki | 41% | 33% | 1% | 9% | 5% | 6% | 6% |
| Mana | 25% | 15% | 4% | 23% | 1% | 9% | 23% |
| Tavua | 37% | 16% | 5% | 31% | 2% | 3% | 6% |
| Monu | 35% | 29% | 16% | 7% | 6% | 3% | 4% |
| Yanuya | 21% | 12% | 0% | 34% | 7% | 7% | 19% |
| Yadua | 12% | 6% | 3% | 42% | 17% | 9% | 10% |

It agrees with the papers: Tavua and Yanuya are mostly open burnt grass with forest on the steeper western and
southern ground; Monu and Monuriki are mostly wooded with bare rock on the heights.

### How far to trust it
- Read from **colour alone**, at 3 to 5 metres a dot, from one picture of each island. Good for the SHAPE of woods
  against open ground. It cannot tell a native dry forest tree from Leucaena or a coconut palm.
- **Shade reads as forest.** A steep slope facing away from the sun is darker, so some "forest" on Yanuya's
  north-west end and Yadua may be shaded grass.
- "Built" is found by how speckled the picture is. It is right for Mana's resort and the villages; elsewhere a few
  specks of it are broken rock or surf.
- The cut between forest, scrub and grass is worked out per island from its own picture, because each was taken
  in different light. So "scrub" on one island is not exactly "scrub" on another.
- No ground survey, no vegetation map from the National Trust of Fiji (one exists for Monuriki; we have not seen it).

### Second pass, deeper (2026-12-01, later)
Island by island, what the papers and the people who work there say:
- **Monu** (67 ha, nobody lives there): fire and goats have pushed the forest back to **steep slopes on volcanic
  rock at the base of the island**. The UCLA team surveyed a 5 ha piece at 40 m: 19 kinds of tree, only two found
  nowhere but Fiji. Goats eat the undergrowth, so little grows back. (Gillespie, UCLA.)
- **Monuriki** (40.4 ha, peak 177 to 178 m in the south-east): rough ground, with escarpments, cliff faces and
  ridges. A 2012 plant survey found six kinds of cover and names three, most common first: dry forest and
  woodland; **casuarina woodland and savanna**; coastal lowland and shore forest. About 121 kinds of plant, 95
  native. Coconut groves fringe the beaches (broken by Cyclone Winston, 2016). The big shearwater colony is in the
  soft ground behind the south-west beach. The lower forest is behind Rogua Beach; the slopes above hold more kinds
  of dry forest tree. Named trees: vao (*Neisosperma*), hibiscus, *Diospyros*, vesi wai (*Pongamia*), false
  sandalwood (*Vavaea*). (National Trust of Fiji / CEPF 2013; Fisher et al. 2019; Iguana Foundation 2024.)
- **Broken dry forest turns into casuarina savanna**: a lightly wooded grassland on worn soil, with casuarina the
  main tree. (WWF ecoregion.) So the tree drawn in our scrub is the casuarina, not a forest tree.
- **Where forest survives, in general**: steep slopes, rocky gullies and ground fire cannot reach. Elsewhere
  grassland and the introduced Leucaena. (Gillespie, on Naviti and Vatia.)
- **Mana**: highest point 70 m; the resort describes "rolling soft grass hills". About 300 acres (121 ha): our
  shoreline gives 122 ha.
- **Yanuya** (peak 104 m) and **Tavua**: each has a fishing village. In 2024 the villages began planting vesi and
  teak on the foothills. So new young woods there will not show in our picture yet. (Tokoriki resort, 2024.)
- **All of them** carry "dry littoral forest" by the Mamanuca Environment Society's list.
- Still not seen: Keppel 2004, the plant report on Monuriki, and the 2013 Monuriki plant map. Those would name
  what stands where; we only know the kinds.

### The full-size study (does our reading agree with the papers?)
`tools/survivor_set/cover_study.py` lays our cover over the real heights, at real size (1 tile = 1 m). The maps
and `study.json` are in the set archive (`cover/`).

| Island | Land | Steeper than 25 degrees | Forest on the steep ground | Forest on the gentle ground |
|---|---|---|---|---|
| Monuriki | 42.0 ha | 69% | 49% | 8% |
| Monu | 73.1 ha | 53% | 47% | 14% |
| Tavua | 188.5 ha | 24% | 35% | 33% |
| Yanuya | 95.4 ha | 24% | 32% | 17% |
| Yadua | 12.6 ha | 30% | 16% | 4% |
| Mana | 122.2 ha | 3% | 14% | 24% |

- **It agrees for the steep, empty islands.** On Monu and Monuriki forest is three to six times as common on steep
  ground as on gentle ground: just what Gillespie says of Monu.
- **Tavua and Mana do not show it**, and should not be expected to: people live there, and the woods on the flat
  are village and resort trees.
- **A warning:** a steep slope is also a shaded slope, and shade reads as forest. Some of that agreement is the
  picture's own bias. It cannot be told apart without a second picture taken in different light.
- **Areas:** Monuriki 42.0 ha against 40.4 published; Monu 73.1 against 67; Mana 122 against the resort's 121.
  Wikipedia's areas for Mana (175 ha) and Yanuya (165 ha) do not match our shorelines or the resort's figure; we
  keep our shorelines.
- **Peaks:** Monu's top is 197 m in our height data; one map site gives 162 m for the island (it may be the height
  at its label, not the top). Not settled.

### The slope
Bare rock faces come from the height data (`set_heights.json`): open ground steeper than 33 degrees is drawn as
rock. The hills themselves are still not drawn as height in the top-down game (see DESIGN.md, "Hills in top-down").

## 17. Camp building on the show's Fiji seasons (2026-12-01, first pass)

Tom: a deep dive into what cast and fans have said about construction, **Fiji seasons only**, so the game can have a
system for farming, crafting and gathering stone. This is a FIRST PASS: six searches of news, interviews and recaps.
Social media posts and podcasts were mostly out of reach. Seasons 33 to 50 are all in the Mamanuca Islands; season
14 was also Fiji but on another coast (Macuata).

### What a tribe starts with (new era, seasons 41 on)
- **One pot, one machete, one flint. Nothing else. No rice.** And they are earned: the first challenge's winner
  gets them; the others do a "sweat or savvy" task at camp. A tribe has failed to earn them at all (season 45).
  A tribe that loses the first immunity challenge gives up its flint until it wins it back (season 41).
- **The pot is cast iron, with a lid.** Season 43's winner describes browning chopped coconut on the lid ("coconut
  popcorn") and boiling seawater in the pot with coconut and beach snails. (Outside, on Mike Gabler.)
- **Later a tribe can win building help.** Season 48: first place in the opening immunity challenge won "a large
  shelter-building kit", second place "a smaller toolkit". (Collider; the Survivor wiki.)
- **Water comes from a well the production installs at each beach.** In the new era the cast drink it straight; in
  earlier Fiji seasons they were told to boil it. (Reality Blurred.)

### What they build, and from what
- **Shelter: bamboo and palm fronds, cut with the machete.** (A fan write-up of the show; Tom's own watching.)
- **A raised bamboo bed, to get off the ground.** Season 39's runner-up: they first built "a bamboo mattress" to
  keep clear of rats and crabs, found it too uncomfortable, and ended up sleeping in the dirt. And the roof never
  kept the rain out: there was always some coming through. (Columbia Magazine, on Dean Kowalski.)
- **Palm fronds are the roof.** In season 14 the fronds for the roof came already knitted together, with poles to
  set in the ground, and the tribe built a shelter with a floor and a roof, a kitchen and an outhouse from plans.
  That season is the odd one out: materials were handed over. (ARCCA Digest, on Sylvia Kwan; Reality TV World.)
- **Camps start empty.** A reporter at the season 50 camps: "there's really nothing there", and the cast build
  from what they find. (People.)
- **Not found:** anyone describing a stone fire pit, how fronds are woven, or where the bamboo comes from.

### What they eat (it decides what is worth gathering)
- **Coconut, fish, crab, snails, sea cucumber, and cassava**, which is poisonous unless prepared properly. (Season
  48's winner, Kyle Fraser, on Instagram, reported by Surviving Tribal.) Tom's "yucca" is cassava.
- Papaya also turns up (another country's Survivor, filmed in Fiji).

### What this gives the game
| Thing | Real on the show's Fiji seasons? | Got how |
|---|---|---|
| Bamboo | Yes: frame, raised bed | machete |
| Palm fronds | Yes: roof, bedding | machete, or by hand from the ground |
| Coconut | Yes: the main food | shake a palm; opened with the machete |
| Fish, crab, snails | Yes | fishing; by hand on the shore |
| Cassava | Yes, and it must be cooked | dug up; needs the pot and a fire |
| Firewood | Yes (fire is the centre of camp) | by hand; machete for big pieces |
| Stone | Not found in what we read. A fire pit ringed with stones is Tom's idea and a fair one | by hand |
| Well | Yes: installed for them | already there |

## 18. Malolo: where the jury stays (2026-12-03)

Tom: the jury goes "wherever we find out that they go in the actual show"; then "do the whole island", with every bit
of processing the other islands had, and "slightly repositioned to fit within our cluster".

### Where Ponderosa is (reported)
- **It moves.** "Ponderosa" is production's name for where players stay before and after the game, not one place.
- **Seasons 41 and 42: the Malolo Island Resort** (Reality Blurred, 2022).
- **Seasons 43 to 46: the Anchorage Beach Resort**, on the west coast of Viti Levu, later the Love Island USA villa;
  three former players confirmed it. Seasons 47 and 48 used somewhere else (Reality Blurred, July 2025).
- **Now: the Malolo Island Resort again** (Reality Blurred, January 2026). This is the one the game uses. Our call.
- The resort fills the **west tip of Malolo**: the mapped hotel, two pools, a row of beach bures and a 46 m jetty.

### The island (as for the others)
| | Malolo | Source |
|---|---|---|
| Shore | OpenStreetMap, 10.2 sq km, 4.7 km by 3.7 km | OpenStreetMap, read 2026-12-03 |
| Reef flat | every mapped reef within 1.2 km, the half nearer Malolo than Malolo Lailai (they share one reef) | OpenStreetMap |
| Trails | 59 mapped roads, tracks and paths, 26 km | OpenStreetMap |
| Heights | peak 199 m (SRTM), 213 m (ASTER); a hiking page says "almost 200 m"; no published figure, so not lifted | Mapzen tiles, OpenTopoData |
| Plant cover | forest 29%, scrub 22%, green grass 4%, dry grass 33%, rock or red earth 9%, built 3% | our reading of Esri's picture of 26 February 2026 (today's has cloud) |
| People | two villages (Yaro, Solevu) and five resorts | Wikipedia, OpenStreetMap |

- The cover agrees with the rest of the group: burnt grass on the open slopes, forest in the gullies.
- Sand reads as 0%: the mapped shore runs at the high-water line and the beaches lie outside it, as on Mana.
- How the data was read (through the browser on Tom's Mac): `tools/survivor_set/browser_fetch.md`.

### In the game (OUR CALL, in set_scale.json)
- **Size 0.4** (like Yanuya: big, and only the resort is in play), hills 0.7.
- **Pulled in to 0.85** of its spaced-out distance, so it lies about 2,000 tiles of sea from Mana, like Tavua and Yadua.
- Zones: **Ponderosa** (a new kind, "jury"), the **Ponderosa jetty**, and **the rest of Malolo** (closed: not in play).
- The base map's no-boat line still rings only the six filming islands: the notices do not name Malolo.

## 19. Set pieces: what stands on each set (2026-12-03, first pass)

Tom: "populating all of our key areas with the proper set pieces, based on a very deep research of imagery, social
media posts, satellite imagery ... put buildings and everything that we need ... specific types of challenge courses
we would leave out." Also decided: torches are items the host can move; the rest of a set is fixed furniture.

### Tribal Council (what every season's set has, whatever its theme)
- **A new set every season**, built to a theme by the art department (a shipwreck in 49, a white temple in 50, a
  Japanese village in 46). So there is no one real layout to copy: the game's set is our own design, built from the
  parts every set shares. *Reported* (Survivor Wiki; Entertainment Now; Parade).
- **The ritual pieces:** a fire pit the players dip their torches in on their first visit; a seat for each player
  with their torch behind it; the host's podium; a jury's seats; a voting booth away from the seats, with a pedestal
  holding the parchment, the pen and the urn; the snuffer. *Reported* (Survivor Wiki, Australian Survivor Wiki,
  Entertainment Now on season 49's booth and podium).
- **The booth is raised** out of sight of the seats since David vs. Goliath (season 37): the host says it was lifted
  so players cannot see what happens while someone votes. *Reported* (Hollywood Reporter, 2018).
- **Seats:** stumps in some seasons, stone in others (Rachel LaMont, season 47: "my seat at tribal ... was like made
  of stone"). Players sit close enough to lean over to each other (Parade, season 50). *Reported.*
- **Where it is on Mana:** Google's close picture of the west-end site (0.36 m a dot) shows the set hidden under the
  trees, about 22 m across, reached by a curved boardwalk of about 55 m from the beach, with the chapel 70 m south.
  *Seen.* One location guide calls the set "pagoda-style" in "a round jungle clearing near the sea". *Reported.*
- **Getting there:** the tribes come by boat (People, season 50; Insider, season 39). *Reported.*

### Camps
- What a tribe has at camp: tree mail, where news of challenges, Tribal and the merge arrives, and a well of
  untreated water. *Reported* (Survivor Wiki, "Camp").
- New era: the tribe starts with a pot, a machete and a flint, and no food (seasons 41 on). *Reported* (TV Fanatic,
  season 41; True Dork Times, seasons 45 and 48).
- After the merge, one camp, new buffs, and a new tribe flag the tribe paints. *Reported* (Wikipedia, Survivor franchise).
- Already in the design: the well, tree mail, the shelter and fire, a med box, a boat landing, an OFF LIMITS sign.

### Challenges (no courses)
- Every challenge has the **starting mats** the tribes stand on and the **host's mat**; the host also uses a podium
  about three feet high (Parade, season 50; TV Line, season 50). *Reported.*
- **The sit-out bench**, for players sitting out when tribes are uneven (an advantage was once hidden under it,
  season 41). *Reported* (CBS News; TV Fanatic).
- Courses themselves are built and taken down for each challenge, and local villagers reuse the materials. *Reported*
  (Unanswered, a local's account). Left out, as Tom said.

### Not found yet (next pass)
- Close pictures of a camp's well and tree mail box in the new era; the Sanctuary's furniture; the marooning set-up.
- Cast and crew posts on Instagram and TikTok (the search tool does not reach them well).

### OUR CALL: the pieces the game will place (a proposal for Tom)
1. **Tribal Council (Mana, west end):** the boardwalk in from the beach; the dipping fire at the entrance and the
   line past which players are walked to their seats; two curved rows of stumps, a torch holder behind each; the fire
   pit in front of them; the host's podium and table with the urn; the jury's bench to one side; the voting booth up a
   few steps, out of sight, with its pedestal. A theme of our own (carved posts, woven screens, firelight).
2. **The Oval (final Tribal and fire-making):** two fire-making stations (a post, a rope, a pit each), the finalists'
   seats, the jury's bench.
3. **Each camp:** well, tree mail post, flag pole with the tribe's flag, fire pit, med box, OFF LIMITS sign, and each
   player's torch kept at camp (an item).
4. **Challenge places:** the host's podium and mat, a starting mat for each tribe, the sit-out bench, and a table for
   the reward on show.
5. **The Sanctuary:** a feast table under a thatched shelter.
6. **Ponderosa and the real buildings** (the resort on Mana, the villages, Ponderosa's bures and pools): their
   mapped footprints, drawn as plain buildings.

## 20. Torches: where they live and how they are lit (2026-12-03)

Tom asked for a deeper look before deciding (he leans toward torches left at Tribal, behind the seats, with the dip as an animation).

What the show does:
- **The first Tribal:** each torch is already waiting behind its player's seat. The host tells them to take it, walk to the fire in the middle, and dip it ("fire represents life"). This happens once, at a tribe's first Tribal.
- **After that:** the classic rule is that players **take their torches home and bring them to every Tribal**. Torches are lit only at Tribal and put out at camp, and they show up unlit in the background of camp scenes. So Tom's first memory (carried to camp, carried back) is right.
- **The walk in:** the famous shot is the tribe marching single file at sunset, torches in hand. In real life it is filmed a few times over, and players ride most of the way (vans in older seasons, **boats in the modern seasons**). The walk is the bit the camera keeps.
- **A snuffed torch stays at Tribal,** in the background at later Tribals, as a reminder of who is gone.

What this means for us (Claude's suggestion, Tom to decide):
- First Tribal: torches waiting behind the seats, and the dip plays **as a short animation** (Tom's lean). It is one moment and does not need a button.
- Between Tribals: either (a) **the show's way**, where the torch goes home in the player's backpack and they walk in carrying it (we already have the walk), or (b) **Tom's lean**, where torches stay in their holders behind the seats. (b) is simpler and nothing can be lost or stolen; (a) is closer to the show and gives the torch walk.
- Either way, snuffed torches stay on the set as set dressing.

## 21. Tribal Council: the average modern layout (2026-12-03)

Tom: copy the structure (where things go), not one season's theme, averaged over the modern seasons.

Fan favourites: no solid fan poll of Tribal sets turned up. Press and fan sites single out the big themed builds: Ghost Island (a bridge to a giant skull booth, called one of the best hand-crafted sets), China (a three-storey temple), Game Changers (a lighthouse booth), Island of the Idols (a village of huts built round a hidden viewing booth), and lately 49 (a shipwreck) and 50 (a phoenix temple). The theme changes every season; the structure barely moves.

The structure, averaged:
1. **The way in**: a path into the set; the tribe walks in single file.
2. **The seats**: assigned stools or benches in a curve, in rows, facing the host. A **torch holder behind every seat**.
3. **The fire**: one big fire in the middle, between the seats and the host, for the dip.
4. **The host's place**: across the fire, facing the players, with the **urn** set down there when he brings it back.
5. **The jury bench**: off to one side, facing in; already seated when the tribe arrives (modern seasons).
6. **The voting booth**: about 20 yards away, out of sight of the seats; in modern seasons **raised up** (stairs, a bridge, a platform) so nobody can see who is voting. Parchment, pen, the urn.
7. **The snuff spot**: a place by the host where the voted-out player stands; then a **way out** at the back of the set.
8. **Dressing**: lots of fire (torches and braziers), a big backdrop, and the snuffed torches of players already gone.

## 22. Rewards: the kinds, and what is usually in each (2026-12-04)

Tom asked for the categories of reward and an average list of what comes in each. The show has no official names for the
kinds; these are the groupings recaps and the fan wiki use. Before the merge the whole winning tribe shares a reward; early
ones improve camp life, later ones are meals. In the modern seasons most are tied to the immunity challenge (first place
gets more, second gets less, last gets nothing and loses its flint).

| Kind | Usually in it | When |
|---|---|---|
| **Starting supplies** | pot, machete, flint | the very first challenge; the losers must earn theirs |
| **Fire** | flint (matches in old seasons) | the first reward of a season; in modern seasons a tribe that loses immunity hands its flint back |
| **Fishing gear** | spear, mask or goggles, line and hooks, tackle box, net; sometimes a boat or raft. First place gets the full kit, second a smaller one (lines and hooks) | early, about the second challenge |
| **Shelter** | a tarp (a big one for first, a small one for second); rope, tools, nails | early to middle |
| **Comfort** | blankets, pillows, hammock, chairs, tarp; in older seasons towels, toothbrushes, toothpaste, shampoo, a mattress | middle |
| **Camp food** | live chickens (hens and a rooster), fruit, a bag of rice or beans, spices, canned food, coffee and pastries, a cooked fish | middle |
| **A choice** | pick one: comfort, fishing gear, or a food treat; the second tribe takes what is left | middle |
| **A feast or a trip** | a big meal away from camp (pizza, burgers, steak, barbecue), a picnic, a night somewhere with a bed and a shower; the winner often picks who comes | after the merge |
| **The auction** | players get money and bid on food, comforts, or an advantage; some items are covered | once, after the merge |
| **Letters and loved ones** | letters from home, a visit | late |
| **An advantage** | an edge in the next immunity challenge, or a clue | after the merge |

For our catalogue: Comfort (blanket, pillow, tarp) and Gear (pot, flint, machete, fishing spear) already match. Missing if we
want the full average set: hammock, chair, rope, fishing line and hooks, net, mask, rice, beans, fruit, spices, a hen and a rooster.

## 23. Torches on the show (2026-12-04)

Tom: "We should match the show wherever possible." Looked up before building anything more on torches.

| Question | What the show does | How sure | The game today |
|---|---|---|---|
| When do players get a torch? | At their **first** Tribal Council. The host tells them a torch is behind each of them, to take it and dip it in the fire. | Fan wiki, with the host's own line; a reporter on set saw the same | A torch appears just inside the way in. **Differs: on the show it is behind each seat.** |
| Do they dip every time? | The dip and the speech are a first-Tribal ritual. | Fan wiki; recaps call it lighting "for the first time" | They dip every time |
| Is the torch always lit? | **No.** It is lit inside the Tribal Council grounds and is out while at camp. | Fan wiki | Out in the backpack, lit at the fire. **Close to the show.** |
| Where is it kept between Tribals? | Players carry their torches to every Tribal; torches are seen standing about camp. | Fan wiki; a three-time player describes the walk in with torches | Carried home. Matches |
| What happens to a snuffed torch? | It **stays at Tribal, in the background**, for the Tribals after. | Fan wiki | Carried out. **Differs** |
| Who snuffs it? | The host, with a snuffer; the player brings the torch to him. | Fan wiki; forum check of the first episode | Matches |
| A quitter | From 2023 the host says a quitter's torch is **not** snuffed. | The host, quoted in the press | Not built |
| A returning-to-the-game twist (Redemption Island) | The voted-out player takes the torch along. | Fan wiki | Not built |
| Can one player end up with another's torch? | It happened once by mistake (Survivor 49) and production gave it back. | The host, quoted in the press | Owner only. In the show's spirit |
| A swap, the merge, the jury | **Not found.** | | |

**What this means for Tom's choices on the call**
- **A snuffed torch standing on the set as a record: the show does this.**
- **Torches "work like stumps": the show does this too.** At the first Tribal the torch is waiting behind each player's seat.
- **"Once lit, it stays lit, even in the backpack": the show does not do this.** On the show the flame is lit at Tribal and out at camp. Tom confirmed always-lit before this was looked up, so it goes back to him.

## Sources

- OpenStreetMap (shorelines, beaches, reef, rock, buildings, tracks; read 2026-12-01). Data is by OpenStreetMap contributors and must be credited where used.

- Esri World Imagery (satellite picture of Monuriki, looked at 2026-12-01)
- 24 Hours Layover, visiting Monuriki: https://24hourslayover.com/monuriki-island-fiji-tom-hanks-castaway-movie/
- Tripadvisor, visitor reviews of Monuriki: https://www.tripadvisor.ca/Attraction_Review-g294332-d11997132-Reviews-Monuriki-Mamanuca_Islands.html

- Fiji Times, 2026 exclusion notice: https://www.fijitimes.com.fj/msaf-declares-marine-exclusion-zone-in-mamanuca-for-survivor-filming/
- Fiji Times, 2024 exclusion notice: https://www.fijitimes.com.fj/exclusion-zones-declared-for-us-survivor-series/
- Purple Rock Podcast, a fan's trip round the islands (2019): https://www.purplerockpodcast.com/searching-for-giant-rob-sandra-heads-a-trip-to-the-survivor-islands/
- Atlas of Wonders, Survivor 50 locations: https://www.atlasofwonders.com/2026/03/where-was-survivor-filmed.html
- Survivor Wiki, "Edge of Extinction (twist)": https://survivor.fandom.com/wiki/Edge_of_Extinction_(twist)
- Wikipedia: Nautanivono, Mana Island (Fiji), Monuriki, Monu Island, Tavua Island, Survivor: Edge of Extinction, List of islands of Fiji
- Fiji Pocket Guide, Survivor locations: https://fijipocketguide.com/6-survivor-locations-in-fiji-you-cant-miss/
- People, eight things learned on set (Survivor 50), via Yahoo: https://ca.news.yahoo.com/8-behind-scenes-secrets-survivor-160000846.html
- Parade, at the Survivor 50 premiere, via Yahoo: https://www.yahoo.com/entertainment/tv/articles/survivor-50-premiere-fiji-cameras-040500765.html
- Business Insider, the host's day, via AOL: https://www.aol.com/articles/im-survivor-host-jeff-probst-164705396.html
- Insider, a three-time player on Tribal Council, via Yahoo: https://www.yahoo.com/entertainment/played-survivor-3-times-8-204350404.html
- Surviving Tribal, the unseen rules of Tribal Council, via Yahoo: https://www.yahoo.com/entertainment/tv/articles/unseen-rules-tribal-council-long-161400348.html
- EntertainmentNow, a player on getting to challenges: https://entertainmentnow.com/survivor/andrea-boehlke-explains-challenge-distance-time/
- Reality Blurred, camera camps: https://www.realityblurred.com/realitytv/podcast/survivor-camera-camps-andy-dehnarts-reality-blurred-episode-204/
- Fame10, behind the scenes: https://www.fame10.com/entertainment/survivor-15-behind-the-scenes-secrets/
- Fiji Times, maritime notice 2023: https://www.fijitimes.com.fj/msaf-grants-exclusion-zones-for-survivor/
- Fiji Times, maritime notice 2024: https://www.fijitimes.com.fj/exclusion-zones-declared-for-us-survivor-series/
- Fiji Times, maritime notice 2025: https://www.fijitimes.com.fj/exclusion-zones-declared-for-filming-of-survivor-series/
- Fiji Times, maritime notice 2026: https://www.fijitimes.com.fj/msaf-declares-marine-exclusion-zone-in-mamanuca-for-survivor-filming/
- Dan Liebke, Survivor Holiday at Mana Island Resort, day 2: https://newsletter.danliebke.com/p/survivor-holiday-mana-island-resort-67f
- Dan Liebke, Survivor Holiday, day 5: https://newsletter.danliebke.com/p/survivor-holiday-mana-island-resort-bc5
- Tripadvisor, Mana Island forum, seeing the set: https://www.tripadvisor.com/ShowTopic-g308257-i10203-k15457211-Are_tourists_allowed_to_see_parts_of_the_Survivor_set-Mana_Island_Mamanuca_Islands.html
- Trip.com, hotel pages with distances to the Google pins: https://sa.trip.com/hotels/mana-island-survivor-tribal-council/hotels-c5295m30464417
- TV Insider, on the Survivor 50 set: https://www.tvinsider.com/1244790/survivor-50-cast-challenge-on-set-preview
- Vuda Water Taxi, the Survivor island: https://vudawatertaxi.com.fj/fiji-island-where-survivor-is-filmed/
- Daily Dot, the set on Google Maps: https://www.dailydot.com/news/survivor-set-challenges-fiji-google-maps/
- Survivor Castaways, the Mamanuca guide: https://survivorcastaways.com/features/survivor-filming-locations/
- TVLine, the Dream Team: https://www.tvline.com/2165273/survivor-50-dream-team-challenge-testing-producing-john-kirhoffer/
- OpenStreetMap (shorelines, beaches, piers, paths): https://www.openstreetmap.org/ (c) OpenStreetMap contributors
- Google Maps, place pins and satellite picture (looked at 2026-12-01): https://www.google.com/maps/search/Survivor/@-17.645,177.085,13z
- Mapzen terrain tiles (open data on AWS; SRTM for this area): https://registry.opendata.aws/terrain-tiles/
- OpenTopoData (SRTM 30 m, ASTER 30 m, GEBCO 2020, ETOPO1): https://www.opentopodata.org/
- Wikipedia, Monuriki (178 m) and Yanuya (104 m): https://en.wikipedia.org/wiki/Monuriki , https://en.wikipedia.org/wiki/Yanuya
- Gillespie, T. W., UCLA: "Tropical Dry Forests of the Pacific: Fiji" (sscnet.ucla.edu/geog/tdfpacific/fiji.html) and "Islands of Fiji" study sites (read 2026-12-01)
- WWF ecoregion OC0201, Fiji tropical dry forests (ecoregions.worldwildlife.org, read 2026-12-01)
- Fisher, R. N. et al. 2019, "Community-based conservation and recovery of native species on Monuriki Island, Fiji" (USGS / IUCN, read 2026-12-01)
- International Iguana Foundation, 2023-24 Fijian Crested Iguana Report (read 2026-12-01)
- Wikipedia, "Monuriki" (read 2026-12-01)
- Esri World Imagery (satellite pictures of all six islands, looked at 2026-12-01): the plant cover in set_cover.json is our own reading of them
- National Trust of Fiji, "Restoring the Native Vegetation of Monuriki Island", CEPF final report, 2013 (read 2026-12-01)
- Mamanuca Environment Society, "Forest Ecosystems" (mesfiji.org, read 2026-12-01)
- Tokoriki Island Resort, "Yanuya Food Forest and Island Reforestation Project", 2024 (read 2026-12-01)
- Wikipedia: "Yanuya", "Monu Island", "Mana Island (Fiji)" (read 2026-12-01); Mapcarta, "Monu Island" (read 2026-12-01)
- Camp building, read 2026-12-01: CBS News and Parade/Yahoo recaps of the season 41 to 47 premieres; Collider on season 48; Columbia Magazine, "How to Survive on Survivor" (Dean Kowalski, season 39); Outside, on Mike Gabler (season 43); Surviving Tribal, on Kyle Fraser (season 48); Reality Blurred, "Do Survivor contestants get water?"; People, behind the scenes of season 50; ARCCA Digest, on Sylvia Kwan (season 14)
- Reality Blurred on Ponderosa: 2022 (Survivor 42): https://www.realityblurred.com/realitytv/2022/05/survivor-ponderosa-jury-videos/ ; July 2025 (the Love Island villa): https://www.realityblurred.com/realitytv/2025/07/love-island-usa-villa-survivor-ponderosa/ ; January 2026: https://www.realityblurred.com/realitytv/2026/01/survivor-ponderosa-pre-gaming-jury-deliberations/
- Wikipedia, "Malolo": https://en.wikipedia.org/wiki/Malolo ; Gigaplaces, hiking Malolo ("almost 200 m"): https://www.gigaplaces.com/en/article-hike-through-hinterland-of-malolo/
- Esri World Imagery Wayback, release of 2026-02-26 (Malolo's picture): https://livingatlas.arcgis.com/wayback/
- Set pieces (read 2026-12-03): Survivor Wiki, "Tribal Council" and "Camp"; Australian Survivor Wiki, "Tribal Council"; Entertainment Now, the host's tour of the season 49 set; Parade/AOL, at the season 50 premiere; Hollywood Reporter, the David vs. Goliath set (2018); Surviving Tribal, Rachel LaMont on seats; CBS News and TV Fanatic, season 41 episode 8 (the sit-out bench); TV Line, a season 50 challenge; TV Fanatic, season 41 premiere; True Dork Times, seasons 45 and 48; Unanswered, "Where Survivor is filmed"; Atlas of Wonders, Survivor 50 locations; Google Maps close picture of the west Tribal site (archive: g_tc_west_218.jpg)
- Torches: Survivor Wiki, "Torch" (https://survivor.fandom.com/wiki/File:MvGX_Torches.jpg) and "Tribal Council" (https://survivor.fandom.com/wiki/File:Amazon_Tribal_Council.png); People's set visit, Survivor 50 (https://www.aol.com/lifestyle/8-behind-scenes-secrets-survivor-160000653.html); Screen Rant on the walk being filmed several times (https://screenrant.com/issurvivor-reality-tv-fakest-things-according-cast-crew/); Hollywood Reporter, Edge of Extinction first Tribal (https://www.hollywoodreporter.com/live-feed/survivor-edge-extinction-season-premiere-tribal-council-explained-1187872).
- Tribal layout: Hollywood Reporter on the raised booth (David vs. Goliath) and the Island of the Idols set; Surviving Tribal on Ghost Island and Winners at War; TV Guide on China; Survivor Wiki "Tribal Council"; Yahoo/Insider, a three-time player on the booth being about 20 yards away; EW on the jury being seated before the tribe arrives (new era).
- Rewards: Survivor Wiki, "Reward Challenge" (recurring tribal rewards); Reality TV World's show summary; True Dork Times calendars (Survivor 41; Australian Survivor 2016 and 2018) for first and second place kits and the comfort list; TV Insider on Survivor 44's tarps; the survivoR data set's episode summaries (Borneo); AOL on the flint rule.
- Torches: Survivor Wiki, "Torch" and "Tribal Council"; The Hollywood Reporter's set visit to Edge of Extinction (first Tribal); a three-time player's account in Insider, carried by Yahoo; Entertainment Weekly, carried by Yahoo, on quitters' torches; TV Insider on the Survivor 49 torch mix-up; a Straight Dope forum thread checking who snuffs.

## 24. Prizes: what the show can give, and how it is handed over (2026-12-04)

Tom, on the Challenge event's prize picker: "The only things that really would need to be in there are reward items and
also the advantages that are in the game that are legal to give"; "do a research pass and find out per the actual legal
rules what are the items that they are allowed to give". And on the two boxes (handed over at the challenge, waiting at
camp): which prizes go where on the show.

**The show's rule book is not published.** A nine-page contestant rule book leaked in 2010 and is described in the press,
but the rules here come from the host's own statements in interviews and on his podcast, and from what episodes show.
Each line says which.

### The rules found

| Rule | Where it comes from | How sure |
|---|---|---|
| **Food rewards are eaten where they are served, within a set time.** Players may not carry food back to camp. | The host, quoted | Sure |
| **Unless it was said before the challenge** that the prize goes to camp. Some prizes are given to be eaten at camp. | A write-up of the host's answer | Fairly sure |
| **A reward at camp is timed too:** it is finished within the time, and then it ends. | The same write-up | Fairly sure |
| **Nothing may be stolen from another player:** not an idol, not an advantage, not their things. A player may look in a bag and use what they learn. | The host, quoted, twice | Sure |
| **An idol or advantage can be given to another player** by its owner. | Season 43, on screen: two players handed theirs to allies before Tribal | Sure. *(One article says US idols cannot be passed on. The episode and two other write-ups say they can.)* |
| **Everything freezes when the host starts reading the votes.** Nothing can be played or passed after that. | A write-up of the host's ruling in Season 43 | Fairly sure |
| **A voted-out player cannot pass anything on.** Unplayed idols and advantages go back to production and lose their power. | The same | Fairly sure |
| **A winner can give a reward away** to another player. | Season 40 (a meal given to another player); the fan wiki notes winners giving up prizes in San Juan del Sur | Sure |
| **Individual immunity can be given to another player.** | General descriptions of the format; Season 16 on screen | Sure |
| **Players can bargain with the host** over a reward. | Season 50 premiere (a try to swap a fishing kit for a tarp, cut from the episode, described by the host); Season 47 (a deal for rice) | Sure it happens; not a right |
| **The winner of a trip often picks who comes.** | Fan wiki | Sure |
| **Advantages can be prizes:** bought at the auction (a challenge advantage, an idol clue, an extra vote), or won. | Fan wiki | Sure |

### Carried away, waiting at camp, or a trip

No stated rule was found. These are examples, and they agree with each other.

| How | What | Example |
|---|---|---|
| **Handed over at the challenge** | Immunity (the idol, the necklace). Flint. Fishing gear. Tarps. Small things. A clue or an advantage. | Season 44: first place took a large tarp, second a smaller one, and the losing tribe gave up its flint there. Season 50: a tribe had its fishing kit in hand and tried to trade it on the spot. |
| **Waiting at camp** | Food meant for camp. Bigger comforts. | Season 42: sandwiches and chips "waiting back at camp". |
| **A trip (neither box)** | A feast, a picnic, a night away. The winners go, eat there, and come back with nothing. | The host's rule on food, above. |
| **At camp for a while, then gone** | A meal brought to camp. | The host's time limit, above. |

### The prize list for the picker

Each with the box it starts in. The host can move any prize to the other box.

| Prize | Starts in | In our catalogue |
|---|---|---|
| Immunity | Handed over | (the event itself) |
| Flint | Handed over | yes |
| Pot, machete | Handed over | yes |
| Fishing spear | Handed over | yes |
| Fishing line and hooks, net, mask | Handed over | no |
| Tarp | Handed over | yes |
| Blanket, pillow | Handed over | yes |
| Hammock, chair | Waiting at camp | no (hammock is reward only: Tom, 4 Dec) |
| Rope, tools | Handed over | no |
| A sack of rice, a sack of beans | Waiting at camp | no (rice and the sack come with the containers) |
| Fruit, coconuts | Waiting at camp | coconut yes |
| Live chickens | Waiting at camp | no |
| Spices | Waiting at camp | no |
| A meal at camp (timed) | Waiting at camp, then taken away | no |
| A feast or a trip | A trip: neither box | no |
| Letters from home | Handed over | no |
| An idol | Handed over | yes (if idols are on in Rules) |
| An advantage, an idol clue (a note) | Handed over | yes (if advantages are on in Rules) |

**Not prizes** (Tom, 4 Dec): furniture, containers and structures that players build.

### Where this differs from what Tom has decided

- **Stealing.** SETTLED 4 Dec (Tom: "then we got to change that"): idols and advantages cannot be stolen, as on the show. Before that: on 2 December Tom decided idols can be stolen. On the show nothing may be stolen from another player. Tom's
  "owned items" (canteen, buff, torch, journal: only the owner can hold them) already match the show for those four. It is
  his call whether idols and advantages join them.
- **Loose food from a feast.** Not built, so nothing differs yet. If a feast is built, it is a trip, not an item.

### Sources

- wegotthiscovered.com, "Are Survivor castaways allowed to bring food earned at reward challenges back to camp?" (the host on food rewards)
- wegotthiscovered.com, "Can Survivor castaways steal hidden immunity idols and advantages from one another?" (the host, to People and on his podcast)
- cheatsheet.com, "Survivor: can voted-out castaways transfer idols to another player?" (Season 43)
- cheatsheet.com, "Survivor: 15 rules the contestants must follow" (the leaked rule book: no stealing)
- survivor.fandom.com, "Reward Challenge" (kinds of reward, picking companions, giving up prizes)
- tvinsider.com, Survivor 44 episode 4 recap (tarps for first and second, flint lost)
- tvinsider.com, Survivor 42 episode 7 recap (food waiting back at camp)
- aol.com / Parade, interview with the host on the Survivor 50 premiere (the fishing kit and the tarp)
- yahoo.com / Entertainment Weekly, Survivor 47 recap (the rice deal)
- cheatsheet.com, Survivor 40: a reward given to another player
- realitytvworld.com, the format (immunity can be assigned to someone else)

## 25. The plant check (2026-12-08)

Tom, by voice: "Is there any other plant life that we're missing in Fiji that we should have? ... run another check about
the landscape and plant life and location of it, and then do another plant sweep"; "accuracy is important to me."

This pass found the paper section 16 said we had not seen: the plant survey of Monuriki, inside the 2013 weed study.
It names what stands where, belt by belt. Monuriki is one of our own islands, so this is the best single source we have.

### The belts, from the sea inward (Monuriki, 2013 survey)
1. **The top of the beach, on open sand: creepers and grasses.** Beach morning glory (wa vulavula), beach bean
   (rautolu), beach bunchgrass, beach dodder.
2. **The beach's edge, sheltered: shrubs and small trees.** Screw pine (vadra), coconut (niu), beach heliotrope (evo),
   dredre (the beach naupaka), drala, wiriwiri (the portia tree), buevu, vesi. The survey calls screw pine
   "occasional to common" here.
3. **Open dunes: beach acacia (tagia)**, nearly on its own.
4. **Behind the beach, on the flat: coastal forest.** Mostly vao and coconut palms (the palms were planted for
   copra). Also tivi (the beach almond), vau (beach hibiscus), fig trees (baka).
5. **The slopes: dry forest.** Marasa, tura, madora and others; vines, and the air yam.
6. **Bare tops, cliffs, headlands and islets: casuarina (nokonoko)**, with little under it.
7. **Weeds where people have been**: lantana, mile-a-minute, giant taro.

### What each is used for (Thaman, "Batiri kei Baravi", the ethnobotany of Pacific coastal plants)
- Coconut: the most uses of any plant, about 125. Food, drink, fuel, thatch, cord from the husk.
- Screw pine: leaves for mats and baskets; cord; some fruit eaten.
- Beach hibiscus (vau): the bark's fibre is THE cord and net plant; light wood for floats and paddles; firewood.
- Dilo: canoe hulls, bailers, oil. Beach almond (tivi): the nuts are eaten.
- Fish-poison tree (vutu): fish poison. Noni: medicine and dye; the fruit was eaten in hard times.
- Casuarina: firewood and building timber. Beach morning glory: its leaves caulk canoes.

### Against the game today
| Plant | In the game | Where the survey puts it | Note |
|---|---|---|---|
| Coconut palm | yes | beach edge, flat behind it | right |
| Screw pine | yes | beach edge, sheltered | right; 12 a camp now give leaves |
| Beach hibiscus (vau) | yes (bush) | lower slopes, flat behind the beach | right; in life it gives cord |
| Vao | yes (small tree) | the main tree of the flat behind the beach | right |
| Casuarina | yes | tops, cliffs, headlands | **on the sand it is a stand-in** (see below) |
| Mangrove, reed, Leucaena, tree fern | yes | (section 16) | unchanged |
| Beach morning glory | **no** | open sand, top of the beach | scenery: a creeper with a purple flower; walk over it |
| Dredre (beach naupaka) | **no** | beach edge | scenery: a low rounded shrub |
| Beach heliotrope (evo) | **no** | beach edge | scenery: a small silver-leaved tree |
| Beach acacia (tagia) | **no** | open dunes | scenery: our dunes have screw pine instead |
| Beach almond (tivi) | **no** | flat behind the beach | could give nuts (food) |
| Fig (baka), dry-forest trees | partly (one forest tree) | slopes | scenery |
| Air yam, wild yam | **no** | forest vines | could give food |
| Breadfruit, banana, papaya, taro | **no** | not in the Monuriki survey (nobody lives there) | village plants: right for Tavua, Yanuya, Mana, not for a wild camp |

### What this says about what we built today
- The **spare palms and screw pines on a camp's ground became casuarinas** (2026-12-08, so camps start equal). On
  the slopes and headlands that is right. **On the beach sand it is not what the survey shows**: there the
  stand-ins should be beach heliotrope and dredre, with beach morning glory on the open sand. The plant sweep
  should swap them.
- Our **dunes** carry screw pine; the survey says beach acacia.
- Screw pine giving weaving leaves, and the torch staying a coconut frond, both agree with the sources.

### Claude's proposal for the plant sweep (nothing decided)
1. Scenery, three new drawings: beach morning glory (on sand, walked over), dredre (a low shrub), beach
   heliotrope (a small tree). They take the casuarinas' places on the sand.
2. Beach acacia on the dunes, in place of the screw pines there.
3. Things that give something, for the economy sweep to price: vau gives cord (bark); beach almond gives nuts;
   air yam gives a yam. Each with the same count at every camp.
4. Village food plants (breadfruit, banana, papaya, taro) only where a village is, if ever.

### How far to trust it
- The belt list is one island's survey (Monuriki, 2012 to 2013). Tavua, Monu and the rest are assumed alike: same
  group, same dry coast. No survey of them was found.
- Fijian names differ by village; the ones here are the survey's.
- The 2013 plant MAP of Monuriki (where each belt lies on the ground) was still not found. We know the belts, not
  their outlines.

### Sources for this section
- Thaman and Niukula, "Monuriki Island Weed Control: Feasibility Study Report" (draft, 2013), Pacific Invasives
  Initiative: the flora and vegetation section.
- R. R. Thaman, "Batiri kei Baravi: the ethnobotany of Pacific island coastal plants", Atoll Research Bulletin 361
  (1992).
- International Iguana Foundation, 2025 Fijian crested iguana report (food plants replanted on Monuriki).
- Gillespie, UCLA, "Tropical dry forests of the Pacific: Fiji" (Monu and Yadua Taba).

## The coast pass (2026-12-11)

Tom, 2026-12-11: "the deep water looked like it was kind of close, so I was wondering if the reefs or the shallow area, maybe they extended
out a little further than what we originally think". Research only: nothing in the game was changed. Tools: `tools/survivor_set/coast/`.

### What the game does today
- The sea round every island is made by one rule in `world.js` (`ground0`): wet sand, about three tiles of lagoon with coral patches, a line of breakers, then deep water. The same width everywhere.
- Measured tile by tile at Tavua's south camp: sand, 1 wet sand, 3 lagoon, 1 breaker, deep. **Deep water starts 5 tiles from the sand**, about 8 to 10 m of the real island.
- Shallow water is 6 to 15 percent of an island's land area in the game.
- The reef flats traced on 1 December (`set_outlines.json`, "reef") were never read by `build_game.py` or `world.js`.
- FOUND: about 4 tiles in every 1,000 of open sea, far from any land, are lagoon or coral (the shore rule's randomness alone can lift open water over its line). Coral blocks a boat. To repair when the coast is built.

### What is really there
Read off the pictures in Tom's set archive: Esri World Imagery by colour where the sun does not glare; the closer Google pictures where they reach (Tavua's three camps, Yadua, Yanuya's west beach, Mana); the trace of 1 December where neither can see. Good to about 50 m.

| Island | Land, sq km | Reef flat, sq km | Lagoon, sq km |
|---|---|---|---|
| Mana | 1.22 | 3.34 | 0.53 |
| Tavua | 1.88 | 0.96 | 0.00 |
| Monuriki | 0.42 | 0.94 | 0.00 |
| Monu | 0.73 | 0.78 | 0.00 |
| Yanuya | 0.95 | 1.79 | 0.00 |
| Yadua | 0.13 | 0.22 | 0.00 |

- **Mana:** a wide reef flat to the south and west, up to 1 km out, with a true lagoon inside it off South Beach (boats anchor in it and come in through a pass at the south-east). The north shore is the other way round: reef "a few feet from the shore", then deep.
- **Tavua:** a wide flat off the west and south-west (the village side). The east side, where two of the three camps are, has a narrow fringe and deep water close in.
- **Monuriki:** a big flat off the south and west, where the camp beach is; narrow off the north cliffs.
- **Monu:** a flat all round, widest off the west and north-west.
- **Yanuya:** a fringe along the west beach, a big platform off the south tip.
- **Yadua:** a platform to the west and south-west, running off the picture; narrow on the east.
- Sources beside the pictures: visitor and resort accounts of Mana (reef close in off North Beach; a pass into the lagoon; the outer reef "dropping off steeply"); a study of the Mamanuca reef platforms putting reef depths between 0.15 and 8 m. No chart of depths was found: depths stay our call (reef flat half a metre, lagoon 1 to 4 m, a drop at the reef edge).

### From each camp and beach to deep water
Tiles are game tiles at each island's own size. "Real, m" is on the real island.

| Island | Place | Now, tiles | Now as real m | Real, m | Real reef in game tiles |
|---|---|---|---|---|---|
| Mana | Challenge beach | 4 | 8 | 618 | 309 |
| Mana | North point set | 4 | 8 | 110 | 55 |
| Mana | Beach challenge (north shore, west end) | 3 | 6 | 107 | 54 |
| Tavua | North-east beach camp | 4 | 8 | 65 | 32 |
| Tavua | South-east beach camp | 4 | 8 | 36 | 18 |
| Tavua | South beach camp | 4 | 8 | 185 | 93 |
| Monuriki | South-west beach camp | 4 | 7 | 201 | 130 |
| Monuriki | East sand point | 4 | 7 | 99 | 64 |
| Monu | Long east beach | 4 | 7 | 142 | 85 |
| Monu | South-west beach camp | 4 | 7 | 209 | 126 |
| Monu | North-east beach | 4 | 7 | 132 | 79 |
| Yanuya | West beach | 4 | 11 | 120 | 48 |
| Yadua | Yadua (Nautanivono) | 4 | 4 | 89 | 89 |
| Yadua | Yadua: the sand triangle | 4 | 4 | 143 | 143 |

- Mana's challenge beach is 309 tiles from the open sea but 65 from its lagoon.

### Weak spots (said plainly)
- Straight edges in the result are the edge of a picture, not the edge of a reef: Mana's west, Monuriki's west, Yadua's south-west, Yanuya's south. The reef goes on past them.
- Yanuya's east side and Monu's east beach probably read too wide (bright water). Yadua rests on one picture.
- OUR CALL: only Mana is given a lagoon. Dark patches inside the other reefs (rock platform, seagrass) are kept as reef flat.
- The 1 December trace of Mana took in a block of deep water south-west of the breaker line; it was left out here.
