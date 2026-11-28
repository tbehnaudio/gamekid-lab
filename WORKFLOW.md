# Working together on Mockingbird Lab

The shared copy lives on GitHub (private repo). Each of us keeps our own clone
on our own machine, OUTSIDE iCloud Drive. `main` is the known-good version.
Nobody edits `main` directly.

## One-time setup (each person)

    git clone https://github.com/<owner>/gamekid-lab.git
    cd gamekid-lab
    git config user.name  "Your Name"
    git config user.email "you@example.com"

To play the game: open `index.html` in a browser. No build step.

## Every work session

1. Get the latest:

       git checkout main
       git pull

2. Read `WORKING_ON.md`. Add your line (name, branch, files). 
3. Make your own branch:

       git checkout -b yourname/short-topic

4. Edit, then test in the browser. Bump the version in `src/core.js`
   (`G.VERSION`) and `index.html` only when we agree on a release, not per branch.
5. Save a checkpoint (do this often):

       git add -A
       git commit -m "Short description of what changed"

6. Send your branch up:

       git push -u origin yourname/short-topic

7. On GitHub, open a Pull Request into `main`. The other person looks at it,
   clicks Merge. GitHub combines edits to different parts of a file by itself.
8. After it merges: `git checkout main && git pull`, delete your line in
   `WORKING_ON.md`, and start the next branch fresh.

## If two edits collide

GitHub will say "This branch has conflicts." Don't panic: nothing is lost.
On your machine:

    git checkout yourname/short-topic
    git pull origin main

Git marks the clashing lines with `<<<<<<<` and `>>>>>>>`. Keep the version you
want (or both), delete the markers, then:

    git add -A
    git commit -m "Resolve merge"
    git push

Or ask Claude to do the merge with you.

## Habits that keep merges easy

- Small branches, merged quickly.
- Don't reformat or reorder code you aren't changing.
- Reference art, audio exports and notes can live in a shared iCloud folder;
  only commit files the game actually loads.
- Never put the repo folder itself inside iCloud Drive.
