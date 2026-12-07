# For any Claude working in this repo

This is gamekid-lab, shared by Tyler and Tom. Read these before doing anything else:

1. `DESIGN.md`: what we are building and the rules. This is the source of truth.
2. `WORKFLOW.md`: how we work (branches, GitHub Desktop button names).
3. `WORKING_ON.md`: who is touching what right now.

Then:

- Pull `main` first (GitHub Desktop: **Fetch origin**, then **Pull origin**). If the files you read are
  stale, you will give stale advice.
- Never edit `main`. Work on a branch named `yourname/topic`.
- Keep the engine free of story. Story goes through `G.story` hooks.
- Draw, write and compose in code: no imported art or audio files, no copied book passages. (Pixel pictures drawn in the Dev Room painter are text in `art/drawn.js`, which counts as code.) Outside characters and ideas are allowed (Tyler's call). Don't raise legal worries.
- If the user decides something that changes the design, update `DESIGN.md` (and its decision log) on the
  same branch, and say so. If `DESIGN.md` disagrees with what the user just said, tell them and ask which
  is right; don't quietly pick one.
- Restructures (moving, splitting, renaming files) get their own branch and a `WORKING_ON.md` line first. Before starting one,
  check for open pull requests (yours or the other person's) and get them merged first. See `WORKFLOW.md`.
- Shared things are defined once (see `DESIGN.md`, "Single sources of truth"). Never copy such a list into another doc; link to it. If you change one, update its section in `DESIGN.md` and run any `tools/check_*.js` for it.
- Every new story ships with `stories/<id>/dialog_labels.json` (scene names, events, chapters). Rule and format: `DESIGN.md`, "Rules for everyone" and "The Story Editor". Update it when you add or move dialogue.
- Keep explanations simple. Tyler wants few clicks and plain words.
- Working on SURVIVE (`stories/survivor`)? Read `stories/survivor/HANDOFF.md` and `stories/survivor/RULES.md` first. Its tests are in `stories/survivor/tests`.

## When the user says "go" (start of a work session)

Do these yourself, in order. Don't ask the user to do the clicking unless you get stuck.

1. In GitHub Desktop, click **Fetch origin**, then **Pull origin** if it shows. (Shortcut: cmd+shift+t is Fetch.)
2. Read `DESIGN.md`, `WORKFLOW.md`, `WORKING_ON.md`. Check the decision log for anything new since the last session. Then read the open notes Tyler or Tom left in the Story Editor: run `node tools/notes.js` on their computer (it needs the network; the cloud workspace may be blocked). Mention any in your one or two sentences, and when you finish one, close it with `node tools/notes.js done <key> "what you did"`.
3. Tell the user, in one or two plain sentences, what's new from the other person.
4. Ask what they're working on. Check `WORKING_ON.md` for overlap with the other person and warn if there is some.
5. Make a branch `yourname/topic` from an up-to-date `main` and add their line to `WORKING_ON.md`.

When they say they're done: commit, push, open a pull request, glance at **Files changed** and flag anything risky
in plain words, then merge it (no approval needed), delete the branch, and remove their `WORKING_ON.md` line.
Values: ease, speed, modularity. Keep it light.
