# Squirrel Noir: the plan

**Look:** the shared 16 colors draw everything, then the story's **color filter** turns the frame into a high-contrast black-and-white
film (`G.story.defaultFilter` in `story_hooks.js`, adjustable in the Dev Room's Story Editor; the engine applies it to the finished frame). Rain, lamplight and shadows are drawn
in normal colors and filtered with everything else.

**Setting:** Oakridge, a city built along the branches of one enormous oak. "Main Street" is the thick lower branch. The whole town
survives the winter on one shared stash, the Grand Cache, kept in the hollow heart of the tree.

**You:** Sadie Burrow, private eye, one trench coat, one fedora, one tail that has seen better decades. She asks questions for a living.

**The system:** nobody tells you the truth up front. You talk to each squirrel with an approach, **SWEET**, **TOUGH** or **STRAIGHT**.
Each squirrel has a soft spot and a sore spot. The right approach earns a true clue and **affinity**; the wrong one earns a lie and a grudge.
Affinity carries through the whole story and decides who helps you, who sells you out, and how the last chapter ends.

## The ten chapters
1. **The Widow Who Wasn't.** Violet Hazel, a torch singer, hires Sadie to find her husband, Cornelius Pine, who vanished with the Grand Cache's ledger. Main Street squirrels are all cagey. Twist: Violet already knew where he was last seen.
2. **The Hollow Log.** The club. Old Chestnut the bartender lies for a living. A body turns up behind the bandstand. Twist: it is not Cornelius. It is a chipmunk, which is a very unusual thing to find in Oakridge.
3. **Chipmunk in the Rain.** Detective Hickory frames Sadie for the chipmunk. She finds a key with a bluejay's seal in the dead chipmunk's cheek. Twist: the cops have been protecting the jay.
4. **The Jay's Bargain.** Boss Azure, a bluejay, offers Sadie a job and a warning. Twist: the Grand Cache was never stolen. It was sold, to someone outside the tree.
5. **Filbert's Ledger.** The pawnbroker has the ledger, and a second ledger under it. Twist: the second ledger carries a signature Sadie knows: her old partner Pip, who died six winters ago.
6. **The Partner Who Died Twice.** Pip is alive, and has been working for the jay the whole time. Sadie's tail scar finally explains itself. Twist: Pip did not betray her for money. He did it to keep her out of the deal.
7. **Rain Check.** Violet is not Violet. Cornelius Pine was never a husband. He was a name Boss Azure invented to launder the sale. Twist: Violet is the jay's daughter, and she hired Sadie because she wanted to be caught.
8. **Hickory, Dickory, Dock.** Detective Hickory has been playing every side, and has loved Sadie for years. The clock tower scene. Twist: Hickory sells out the jay and Sadie in the same breath.
9. **Nuts to You.** The Grand Cache holds up the inside of the tree. Taking it out is why the oak has been creaking for a month. Twist: the buyers are the termites, and the deal is nearly done.
10. **The Last Branch.** Everyone is in one place: Sadie, Violet, Pip, Hickory, Azure, the termites. Who helps and who runs depends on affinity. Four endings, from "the tree stands and Sadie is alone" to "the tree stands and she is not."

## Chapter 0 (built)
A proof of concept for the filter and the tone. Sadie finds an unsigned note: "Cornelius Pine is not missing. Ask on Main." She walks the branch in the rain, and talks to Old Chestnut, Filbert, Violet and Detective Hickory. Each gives a true clue or a lie depending on the approach. A walk back to the office ends the chapter with a verdict: COLD TRAIL, WARM LEAD or HOT TIP.
