# Art guide: how we draw

Started 2026-11-30 from a research pass Tom asked for. It is a set of working rules, not law.
Tyler: change anything here you disagree with. Tom marks which examples look right on the style sheet
(`survivor_style.html`); the picked ones get listed at the bottom and become the examples to copy.

Everything is still drawn in code, in the 16 colors (`src/palette.js`).

**New 2026-12-01 (Tom, for Tyler too):** round things have a method now. Rules 11 to 14 below, and the builder
`G.LIB.round`. Worth a pass through any story's wells, barrels, pots and stumps.

## The rules

1. **Shape first.** A thing must be known by its outline alone, at game size. A palm, a tree fern and a
   pandanus are three different outlines, not three green balls. Look up the real thing before drawing it.
2. **One light, from the top left.** The same in both views. Top and left of a thing are lit; bottom and
   right are in shade. Never shade inward from the outline all round ("pillow shading").
3. **Three tones a surface.** A light, a middle and a dark, and ink. For leaves: mint, emerald, teal.
   For dry thatch and wood: butter, amber, walnut. The engine has the dark partner of each color (`G.SHADE`).
4. **Clusters, not specks.** Light and shade go on in groups of two or more dots that mean something
   (a leaf, a lump, a shadow under a lobe). A lone dot is noise, unless it is a point on purpose (a flower, an eye).
5. **Big leafy things are built from lobes.** Draw a crown as a few round lumps, back ones first. Each lump
   gets its light cluster high on the left and its shade low on the right (`mass()` in
   `stories/survivor/story_art.js` does this). Keep the lumps close in size, or the odd one draws the eye.
6. **No stripes that follow the outline** ("banding"), and no see-through checker shading on walls.
   A wall or roof is made of something: use a material (`G.MATERIALS` in `src/gfx.js`).
7. **Ink outline all round** is the lab's look today (`src/template_props.js` says the same). The style sheet
   shows two other ways so we can choose with our eyes.
8. **Mind the ground color.** Grass is mint, so a mint highlight on the edge of a plant disappears. Keep
   highlights inside the shape.
9. **Tiles that repeat must not show a seam or a grid.** Vary the sizes a little and wrap the drawing round the edges.
10. **Roofs hang over walls.** A roof is wider than the walls under it, the wall just under the eaves is in
    shadow, and thatch ends in ragged leaf tips, not a ruled line.
11. **Things that stand are drawn in three-quarter view** (Tom, 2026-12-01): from the front and a little above, so a
    thing shows its **top and its front** and may stand taller than its tile. It is not iso: the game still plays
    top-down on squares. Tom's sketch of a well is the model: a flat ring on top round a dark hole, and courses of
    stone that curve round the front. The well, hearth and ovens in Noah are the first done this way
    (`noahtall` in `stories/noah/story_art.js`).
12. **A round thing is built, not hand-dotted.** Use `G.LIB.round` (`src/tile_library.js`): it wraps any material
    round the front, makes the top an oval, narrows the stones toward the edges, lights the left and shades the
    right. Then add only what is that thing's own (a rope and bucket, a stoke hole, embers). Small round things
    want a small material: `cobble` and `clay` were added for them (`src/gfx.js`). It needs room: below about
    twelve dots wide it turns a thing into a thin tube, so the smallest things (a store jar seven dots wide) are
    still set by hand, to the same rules. If a shape cannot be built
    this way, add the shape to the library, do not draw round a problem in one story.
13. **The top is lighter than the side, and needs no line between them.** On a small thing an ink line there eats
    the top. Ink goes round the outside only.
14. **Nobody stands still right behind a tall thing.** Its top would cover their legs and they would seem to sit on
    it. Walking behind one is right, and is what gives the depth. People who stand and work go in front or beside.

## The must-look check

Before a picture is called done:

1. Look at it at game size and at six times, on the ground it will stand on.
2. Look at it in **both** views, top-down and iso.
3. Put it beside the thing it could be confused with.
4. Add it to the style sheet if it is new.

## Where the rules came from

- Leaf clusters, layering light, middle and dark, keeping clusters alike:
  [Slynyrd, Pixelblog 44](https://slynyrd.com/blog/2023/5/22/pixelblog-44-top-down-trees),
  [Pixelblog 15](https://www.slynyrd.com/blog/2019/3/7/pixelblog-15-plant-life),
  [Pixelblog 2](https://raymond-schlitter.squarespace.com/blog/2018/2/15/pixelblog-2-texture).
- Leaves as a solid, not flat card: [OpenGameArt, "A world of tiles"](https://opengameart.org/content/chapter-8-a-world-of-tiles).
- Pillow shading, banding, lone dots, outlines: general pixel-art teaching, looked up by web search on
  2026-11-30 (the links were not kept).

## A worked example

The Survivor island: its plants are drawn from the real plants of Fiji and its huts from the Fijian bure.
What each should look like, and where that was checked, is in `stories/survivor/DESIGN.md`,
"Art pass: real shapes".

## Picked examples

None yet. Tom's picks from the style sheet go here.
