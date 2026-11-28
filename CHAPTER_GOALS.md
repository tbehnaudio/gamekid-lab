# Scout's Goals: One Per Chapter

You play as Scout. Each chapter gets **one goal**, derived from what that chapter is about in the novel. Only **Chapter 1 is built** in this demo. The rest are a design roadmap.

The right-hand column suggests a play style to test in each chapter, since this project is a lab for trying different ways to play (not just battles). Chapters 16 to 21 contain the trial and deal with a serious subject. They probably want quieter, non-combat play (dialogue, observation, choices) rather than scraps.

Story beats were checked against published chapter summaries. All in-game text is original wording, not passages from the book.

| Ch | Goal (what Scout is trying to do) | Play style to test |
|----|-----------------------------------|--------------------|
| 1 | **BUILT.** Take Dill's dare: let Jem work up his nerve over three days, then stand with him at the Radley gate while he touches the house. | Exploration + simple scraps + boss "dread" battle |
| 2 | Get through the first day of first grade: deal with Miss Caroline and explain why Walter Cunningham won't take her quarter. | Dialogue "duel": pick explanations, avoid trouble |
| 3 | Settle things with Atticus: after Walter's visit for lunch and the Burris Ewell scene, strike a deal to keep going to school while reading continues at home. | Conversation tree with a bargaining outcome |
| 4 | Explore the Radley oak's knothole, find the small treasures, and keep the Boo Radley game going without Atticus catching on. | Collecting + stealth-lite |
| 5 | Spend the day with Miss Maudie, and stop Jem and Dill from delivering a note to Boo on a fishing pole before Atticus finds out. | Hub exploration + timed interruption |
| 6 | On Dill's last night, creep through the Radley yard to peek in the window and get away when the shotgun fires. | Stealth/escape sequence |
| 7 | Follow the trail of gifts in the knothole, leave a thank-you note, and find the hole filled in. | Item-discovery puzzle |
| 8 | In the winter snow, help when Miss Maudie's house burns, and work out who put a blanket around you. | Rescue-run mini-game + mystery clue |
| 9 | Defend Atticus's name against Cecil Jacobs and, later, cousin Francis at Finch's Landing, and overhear what Atticus thinks about the coming trial. | Conflict choice: fight or hold back |
| 10 | Help raise the alarm about the rabid dog and watch Atticus take the shot. | Timed run + spectator cutscene |
| 11 | See out the month of reading to Mrs. Dubose as Jem's punishment. | Repeating sessions with a rising tension meter |
| 12 | Go with Calpurnia to her church and learn about the Robinson family and the accusation against Tom. | Observation and listening |
| 13 | Survive Aunt Alexandra's arrival and her lessons about family. | Social "etiquette" challenges |
| 14 | Find the stowaway under your bed (Dill), and keep the peace in the house. | Hide-and-keep-secret puzzle |
| 15 | Stand with Atticus at the jail one night and help turn the mob away by talking to Mr. Cunningham. | Tense dialogue encounter |
| 16 | Find your seat for the trial in the courthouse balcony and take in the crowd. | Environment exploration, no combat |
| 17 | Follow the testimony of the sheriff and Bob Ewell, and notice the detail about which hand he writes with. | Observation / clue spotting |
| 18 | Listen to Mayella Ewell's testimony and Atticus's questions. | Observation, choose what to notice |
| 19 | Hear Tom Robinson's account, then take Dill outside when he cannot stay. | Listening + comfort choice |
| 20 | Learn Mr. Dolphus Raymond's secret, then hear Atticus's closing words. | Conversation + cutscene |
| 21 | Wait out the verdict, and stand with the balcony as Atticus leaves. | Waiting scene, choices |
| 22 | Help Jem through the aftermath; hear what Miss Maudie says about small steps forward. | Comforting dialogue |
| 23 | Ask Atticus about Bob Ewell's threat and about juries, and hear Jem's idea about why Boo stays inside. | Conversation tree |
| 24 | Get through the Missionary Society tea and the news about Tom, and carry yourself the way Aunt Alexandra and Miss Maudie do. | Social endurance scene |
| 25 | On a September night, spare the roly-poly bug. | Quiet interlude, small choice |
| 26 | Notice the contradiction between Miss Gates's lesson in class and her words after the trial. | Reflection puzzle: connect two memories |
| 27 | Get into your pork costume and to the pageant with Jem, while trouble with Bob Ewell gathers. | Costume/navigation, foreshadowing |
| 28 | Walk home through the dark after the pageant, and survive the attack. | Chase/escape + last "boss" sequence |
| 29 | Tell Atticus and the sheriff what you saw, and recognize the man who carried Jem home. | Memory/recognition scene |
| 30 | Help Atticus understand why Boo's part in the night should be protected. | Persuasion dialogue with a final choice |
| 31 | Walk Boo Radley home, and see the street from his porch. | Closing walk, no combat |

## Notes for the lab

- **Dread / courage as a mechanic** works well for chapters 1, 6, 15, 28.
- **Listening/observing** (journal clues instead of fights) suits chapters 16 to 21 and 26.
- **Journal entries** are the main way the player learns the story. Every chapter should unlock a handful.
- The battle rules live in `src/rules.js` and are pure data, so new play styles can be prototyped by adding a new rules module without touching the engine.
