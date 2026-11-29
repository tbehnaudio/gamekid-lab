# Wimpy Kid: the plan

You play Greg, a middle-schooler who writes a **journal** ("not a diary"). Everything here is original writing: the setting and
characters are borrowed, the scenes and words are ours. The score to chase is **POPULARITY** (the engine's PATIENCE/HP slot),
with a second quiet score, **FRIENDSHIP** with Rowley. Every chapter has a few ways to gain or lose both, and ends on a card.

Shared pieces across chapters: the Heffley house, the street, Rowley's house, the school. Each chapter adds a map or a new use of an old one.

| # | Title | Where | Idea | Ends when |
|---|-------|-------|------|-----------|
| 1 | The Journal | house, street, school | Wake up, get dressed, handle Mom, Rodrick and Rowley, find a seat at lunch | You sit down at a lunch table |
| 2 | The Cheese Touch | schoolyard, cafeteria | A rumor about a moldy slice of cheese. Pass it, dodge it, or end up holding it | Recess ends and someone is "it" |
| 3 | Rodrick Rules | basement, upstairs | Rodrick's band is practicing. Earn a favor, avoid a trap, keep a secret | Mom comes home |
| 4 | The Gym Unit | gym, locker room | A wrestling unit. Pick a partner, a strategy, and a way not to get squashed | Class bell |
| 5 | The Haunted Street | neighborhood at night | Halloween. Candy math, a scare, a stranger's front door | You get home with a bag |
| 6 | The Talent Show | school auditorium | Sign up an act (or sabotage someone's). Backstage chaos | Curtain call |
| 7 | The Big Snow | street, snowy yard | A snow day, a fort, and a falling-out with Rowley | The thaw |
| 8 | Last Day | school, street, house | Wrap-up: popularity, friendship, one last choice about Rowley | The bus pulls away |

## Mechanics (kept the same each chapter)
- `G.S.flags.pop` and `G.S.flags.friend` are the two scores, saved with the game.
- A chapter is one `G.scenes.chapterN` plus its maps, people and a goal line in `G.goalText`.
- The journal collects notes the way Mockingbird's does: `G.unlock(id)`.
- No battles. Choices are menus with `G.ask`, spoken in Greg's voice.

## Chapter 1: The Journal (built)
Maps: Greg's bedroom and kitchen (`house`), the street (`street`), the school (`school`: lockers and cafeteria).
Scores: start at POP 1, FRIEND 1.
- Mom nudges you to write in your journal; Greg insists it is not a diary.
- Hair gel on the desk: +1 POP (once).
- Rodrick: ask for advice (+1 POP, once) or ask about his band (nothing, a joke).
- Manny: wants to play; be kind (FRIEND +0) or shoo him (+0), flavor only.
- Rowley at his gate: walk with him (FRIEND +1, POP -0) or run ahead (POP +1, FRIEND -1).
- Fregley on the sidewalk: say hi (POP -1) or dodge (nothing).
- School: lunch tables. **Cool table** needs POP 4 (else Bryce waves you off). **Nerd table** (Chirag) always works. **Rowley's table** always works, and FRIEND +1.
- The card shows POP, FRIEND and a one-line verdict.
