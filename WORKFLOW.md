# Working together on gamekid-lab

The shared copy lives on GitHub (private repo `tbehnaudio/gamekid-lab`). Each of us keeps our
own clone on our own machine, OUTSIDE iCloud Drive, and uses GitHub Desktop for everything
below. `main` is the known-good version. Nobody edits `main` directly.

Button and menu names below are the ones GitHub Desktop shows. Bold = something you click.

**GitHub enforces the "never edit `main`" rule.** The repo has a ruleset called "Protect main": nobody
can push straight to `main`, every change needs a pull request with 1 approval from the other person,
and `main` can't be deleted or force-pushed. The repo owner (Tyler) can bypass the approval, for pull
requests only, if Tom isn't around.

## One-time setup (each person)

1. Open GitHub Desktop and sign in to GitHub.com (**GitHub Desktop > Settings > Accounts**).
2. **File > Clone Repository...**, pick the **GitHub.com** tab, choose `tbehnaudio/gamekid-lab`,
   choose a local path that is NOT inside iCloud Drive, then click **Clone**.
3. Check your name and email under **GitHub Desktop > Settings > Git**.

To play the game: open `index.html` in a browser. No build step.

## Every work session

1. Make sure **Current Repository** (top left) says `gamekid-lab`.
2. Set **Current Branch** to `main`, then click **Fetch origin**. If the button turns into
   **Pull origin**, click it to get the latest.
3. Read `WORKING_ON.md`. Add your line (name, branch, files).
4. Click **Current Branch**, then **New Branch**. Name it `yourname/short-topic`
   (for example `tyler/rumor-tweaks`), base it on `main`, and click **Create Branch**.
5. Edit your files, then test in the browser. Bump the version in `src/core.js`
   (`G.VERSION`) and `index.html` only when we agree on a release, not per branch.
6. Save a checkpoint (do this often): the changed files show in the left list, type a short
   **Summary** (required), then click **Commit to yourname/short-topic**.
   The blue button must name YOUR branch. If it says **Commit to main**, stop and make a branch first.
7. Send your branch up: click **Publish branch** the first time, **Push origin** after that.
8. Click **Create Pull Request** (the banner after publishing, or **Branch > Create Pull Request**).
   GitHub opens in your browser. Click **Create pull request** there to confirm.
9. The other person reviews it: on the pull request page, click **Files changed**, then **Review changes**,
   choose **Approve**, and click **Submit review**. Then **Merge pull request** and **Confirm merge**.
   GitHub combines edits to different parts of a file by itself. Then click **Delete branch** on the page.
   (Tyler only, when Tom isn't available: tick **Merge without waiting for requirements to be met**.)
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

## Habits that keep merges easy

- Small branches, merged quickly.
- Don't reformat or reorder code you aren't changing.
- Reference art, audio exports and notes can live in a shared iCloud folder;
  only commit files the game actually loads.
- Never put the repo folder itself inside iCloud Drive.
