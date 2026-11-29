# Working together on gamekid-lab

The shared copy lives on GitHub (private repo `tbehnaudio/gamekid-lab`). Each of us keeps our
own clone on our own machine, OUTSIDE iCloud Drive, and uses GitHub Desktop for everything
below. `main` is the known-good version. Nobody edits `main` directly.

Button and menu names below are the ones GitHub Desktop shows. Bold = something you click.

**GitHub enforces the "never edit `main`" rule.** The repo has a ruleset called "Protect main": nobody
can push straight to `main`, every change goes through a pull request, and `main` can't be deleted or
force-pushed. No approval is needed: you can merge your own pull request. Ease and speed come first.

## One-time setup (each person)

1. Open GitHub Desktop and sign in to GitHub.com (**GitHub Desktop > Settings > Accounts**).
2. **File > Clone Repository...**, pick the **GitHub.com** tab, choose `tbehnaudio/gamekid-lab`,
   choose a local path that is NOT inside iCloud Drive, then click **Clone**.
3. Check your name and email under **GitHub Desktop > Settings > Git**.

To play: open `index.html` in a browser and pick a story, or open the story's own page
(for example `mockingbird.html`). No build step.

## Every work session

1. Make sure **Current Repository** (top left) says `gamekid-lab`.
2. Set **Current Branch** to `main`, then click **Fetch origin**. If the button turns into
   **Pull origin**, click it to get the latest.
3. Read `WORKING_ON.md`. Add your line (name, branch, files).
4. Click **Current Branch**, then **New Branch**. Name it `yourname/short-topic`
   (for example `tyler/rumor-tweaks`), base it on `main`, and click **Create Branch**.
5. Edit your files, then test in the browser. Bump the version in `src/core.js`
   (`G.VERSION`) and the story's page (for example `mockingbird.html`) only when we agree on a release, not per branch.
6. Save a checkpoint (do this often): the changed files show in the left list, type a short
   **Summary** (required), then click **Commit to yourname/short-topic**.
   The blue button must name YOUR branch. If it says **Commit to main**, stop and make a branch first.
7. Send your branch up: click **Publish branch** the first time, **Push origin** after that.
8. Click **Create Pull Request** (the banner after publishing, or **Branch > Create Pull Request**).
   GitHub opens in your browser. Click **Create pull request** there to confirm.
9. On the pull request page, glance at **Files changed** (or ask your Claude to), then click
   **Merge pull request** and **Confirm merge**. You can merge your own; no waiting for the other person.
   GitHub combines edits to different parts of a file by itself. Then click **Delete branch** on the page.
10. After it merges: back in GitHub Desktop, set **Current Branch** to `main`, click **Fetch origin**
    and **Pull origin**, delete your line in `WORKING_ON.md` (on your next branch), and start the next
    branch fresh.

## If two edits collide

GitHub will say "This branch has conflicts." Nothing is lost. In GitHub Desktop:

1. Set **Current Branch** to your branch.
2. Choose **Branch > Update from main**.
3. If Desktop lists conflicted files, click **Open in** your editor (or **Resolve conflicts**).
   Conflicts are marked with `<<<<<<<`, `=======` and `>>>>>>>`. Keep the version you want
   (or both) and delete the markers. Save the file.
4. When every file shows as resolved, click **Continue merge** (or **Commit merge**), then **Push origin**.

Or ask Claude to sort it out with you.

## Restructures (moving, splitting or renaming files)

These are the one thing that makes merges painful, so they get special handling:
1. Put it on its own branch. Don't mix it with new features.
2. Before you start, add a line to `WORKING_ON.md` saying it's a restructure, and tell the other person.
3. Everyone merges their open pull requests first. Then the restructure goes in quickly.
4. Once it's merged, everyone clicks **Fetch origin** and **Branch > Update from main**.
5. In the same branch, update the file paths in `DESIGN.md` and `README.md`.

## Habits that keep merges easy

- Small branches, merged quickly.
- Don't reformat or reorder code you aren't changing.
- Reference art, audio exports and notes can live in a shared iCloud folder;
  only commit files the game actually loads.
- Never put the repo folder itself inside iCloud Drive.
