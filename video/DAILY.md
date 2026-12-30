# Daily videos

Two narrated vertical videos (1080x1920, 35 to 45 seconds) and one short text post every day, for Shashank Malviya's
personal LinkedIn, Instagram, YouTube Shorts and Threads. A scheduled task follows this file each morning.
Edit this file to change what the daily run does.

## What to make

1. **Building a startup, Day N.** Day 365 was 30 Dec 2026, so N = 365 + days since then. `tag` is `Day N`,
   `series` is `Building a startup`, `accent` is `cyan`, the outro's `next` is `Day N+1 tomorrow`.
   One real story from building the marketplace, taken from the recent git history of the marketplace
   repository named in the task prompt (`git log` with full messages; read only, change nothing there).
   Prefer the last few days; an older story is fine if it has not been used. One story per video.
2. **React Native + Expo.** `series` is `React Native + Expo`, `accent` is `violet`, `tag` is a short label for
   the topic (for example `SDK 59`). One current topic: a release, a beta, a new API, a performance technique.
   Search the web for what is new; take facts only from official sources (expo.dev changelog, reactnative.dev
   blog, release notes) and keep the source links in the report.
3. **Thought of the day.** Text only, 300 to 500 characters, saved as `<date>-thought.txt`. A plain observation
   about engineering, leading teams or shipping products, with a closing question.

## Rules that always apply

- **Never signal a job search.** No "open to work", "looking for a role", "hire me" or anything like it.
- **The marketplace stays unnamed.** Say "a booking marketplace" or "the product". Never write the product's,
  company's, a client's, a customer's or a person's name, or the trade it serves (the task prompt lists the
  words). No secrets, hostnames, keys or internal URLs.
- **Only real facts.** Every number and claim comes from a commit message or an official source. If a detail is
  not there, leave it out. Do not invent quotes, metrics or opinions that are presented as fact.
- **Nothing is published by the run.** It does not post, upload, message, commit or push. The files wait for
  Shashank to review.
- **No repeats.** Read the existing files in `video/posts/` first and pick a story and topic not used before.
- Plain words on screen, at most about 12 words per line. First line of each caption is a statement or a
  number, never a question; the question goes last. No hashtag walls (0 to 2). No em-dash chains.

## How to make a video

A post is `video/posts/<YYYY-MM-DD>-startup.json` or `-expo.json`. Copy the shape of the newest existing ones.
Fields and beat kinds are typed in `video/src/daily/types.ts`:

- `hook` (a number that counts up, a label, one line), `text` (kicker and lines), `servers` (two 3D servers
  taking requests; `split` or `shared`), `phone` (a turning 3D phone with up to three chips), `list` (up to four
  numbered items), `outro` (closing line and `next`).
- Start with `hook`, end with `outro`, 5 or 6 beats, 4 to 7 seconds each.
- `caption` is the post text for the platforms (600 to 1,100 characters), not drawn in the video.
- Every beat has a `say` line: the narration, written for the ear. Spell out what a voice would stumble on
  ("S D K fifty-nine", "zero point eight nine", "four twenty-nine"). One or two short sentences per beat, about
  75 to 95 words for the whole video, so it lands near 35 to 45 seconds. Beats stretch to fit their line.
- The author's name is drawn as a small watermark in the bottom right of every screen (`watermark` overrides
  the text). Do not remove it.

If a story needs a picture the kit lacks, add a new beat kind in `types.ts`, `Daily.tsx` and `Stage3D.tsx`
without changing how existing kinds look, and run `npx tsc` in `video/`.

Render: `sh video/daily.sh video/posts/<file>.json` writes `video/out/daily/<name>.mp4` and `<name>.txt`.
It first generates the narration offline (`vo/make.py`, Kokoro voice `am_michael`; needs `~/.cache/kokoro`).
If the voice step fails, say so in the report rather than shipping a silent video without mention.

Check before finishing: render two or three still frames per video
(`npx remotion still Daily <out.jpg> --frame=<n> --props=<post file> --gl=angle --scale=0.4
--browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --chrome-mode=chrome-for-testing`,
run inside `video/`, output to a temp folder) and look at them: no text cut off, nothing overlapping, nothing
below the bottom 400 px or above the top 250 px.

Copy the two `.mp4`, their `.txt` captions and the thought file to `~/Downloads/daily-videos/`.

## Report

End with: the two video paths, the thought of the day in full, both captions, the sources used, and anything
that could not be checked or that Shashank should look at before posting.
