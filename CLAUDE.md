# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Subhash's Journal: a static, blog-style photo journal of life events. Pages are plain HTML and JS that open straight from disk (`file://`), with no server, bundler or npm. Python 3 is used only for the build script. There is no test suite or linter.

## Commands

```bash
python3 build_journal.py             # rebuild journal.json + journal.js after ANY change to an event.json
python3 build_journal.py --organize  # also move misplaced event folders to all-events/<yyyy>/<yyyy>-<mm>-<slug>/
python3 build_journal.py --watch     # rebuild on change
```

Sync to the GitHub working copy (Step 2 of the standard workflow, below) with `sync-github.sh`. The GitHub copy gets the **Google Drive version** of the events: `all-events-g/` (empty `images/`/`videos/`) is copied there as `all-events/`, there is **no `all-events-g/`** in it, and its `journal.js` is the Drive data with `all-events-g/` paths renamed to `all-events/` (so its main page, jigsaw and slideshow show Drive pictures). Everything else is mirrored as is.

```bash
python3 build_journal.py && python3 all-events-g/build_g.py   # make both copies current first
./sync-github.sh --dry-run   # look at what would change and be deleted
./sync-github.sh             # sync; ends with IN SYNC (GitHub all-events = Drive copy, no all-events-g, no media)
```

Never commit or push in either folder unless asked.

## Architecture

- **Single source of truth: each event's `event.json`.** `build_journal.py` scans `all-events/`, creates missing `event.json` files, appends newly added media without overwriting what's written, and writes:
  - `journal.json`
  - `journal.js` (`window.JOURNAL = …`), which every page loads with a `<script>` tag. This is what makes `file://` work, since pages never `fetch`.
  - The build prefixes media paths with the event folder (e.g. `all-events/2026/…/images/photo-01.jpg`). Code matching a media file must therefore use `endsWith("/" + file)`.
  - Events are sorted newest first, with dates in `date_range.start` and `date_range.end`.
- **Folder placement:** an event lives at `all-events/<yyyy>/<yyyy>-<mm>-<slug>/`, where year and month come from `date_start`. Inside are `event.json`, `images/`, `videos/` and, optionally, a designed `index.html`.
- **Shared pages that read `window.JOURNAL`:**
  - `index.html`: the master page, with cards, timeline, search and the random 3×3 jigsaw from `assets/jigsaw.js`.
  - `slideshow.html`: a slideshow of random media from every event.
  - `event.html?e=<id>`: a generic gallery for events without their own page.
  - `assets/journal-common.js`: helpers for those three pages (`esc`, `url`, `formatRange`).
  - `assets/autoscroll.js`: the right-click "Scroll through" mode (timeline entries and feed titles). **Every event page (each designed `index.html`, each extra section page, and `event.html`) must load it** with `<script src="../../../assets/autoscroll.js"></script>` before `</body>`. It does nothing unless the URL has `?autoscroll=<seconds>`. It visits every child page of a multi-page event (each section's overview, then its stops), then the next event; after the last page it returns to the top of `index.html` (which loads it too and keeps `autoscroll`/`dir` in its URL) and loops.
  - `assets/home-button.js`: the round house button fixed at the top right of every event page, linking to `index.html#ev-<id>`. **Every event page must load it too**, with `<script src="../../../assets/home-button.js"></script>` right after the autoscroll tag. It skips pages that draw their own `.homeb` (Europe) and hides while a lightbox is open. A page whose fixed header has text at the top right needs room for it (see the `.bar{padding-right:68px}` rule on the Mt. Wilson and Maya Rao pages).
- **Designed event pages** (`all-events/<yyyy>/<event>/index.html`) load `../../../journal.js` and `../../../assets/event-kit.js`.
  - `EventKit.init()` finds the page's event from its folder name and returns `K`. `K` provides `e`, `chapters` (each with `.items`), `order`, `src()`, `esc()`, `ratio()`, `paras`, `prev`, `next`, `home` and `chipLinks()`.
  - `EventKit.lightbox(K, {accent, font, titleFont, bg, radius})` opens any element with `data-k="<index in K.order>"`.
  - `EventKit.reveal()` animates `.reveal` elements as they scroll into view.
  - All captions and text come from `event.json`, so edit the JSON and rebuild rather than editing the HTML. Optional fields used by these pages: `hero`, `chapters [{id,title,time,text}]`, per-media `chapter`, `time`, `w`, `h`, `poster`, `location`, and `closing`. A multi-page event (e.g. `2024/2024-04-europe`) adds `sections [{id,title,page,…}]`, and its chapters carry a `section`; each section has its own HTML page in the event folder, and each chapter in it is a sub-page at `<page>.html#<chapter id>` (optional chapter `cover` sets its overview card photo). A section with `"one_page": true` shows all its chapters on its one page instead, and autoscroll visits it once. **Multi-day events get one page per day (a `one_page` section); split a day into sub-pages only if it has more than 100 pictures. Leave out pictures taken outside the event's region.**
- **`journal-config.yaml`** (root): `main_page_media: local | gdrive` sets where `index.html` (cover photos, photo strips, jigsaw) loads pictures from. With `gdrive` the build reads `gdrive_map` (default `all-events-g/drive-map.json`, written by `all-events-g/build_g.py`) and puts `media_source` and a `drive` map ({local path: Drive URL}) in `journal.js`; the page's `murl()` (in `assets/journal-common.js`) uses it and falls back to the local file. Event pages always use local files. Rebuild after changing it.
- **Master-page card options:** `cover` and `cover_focus` (a CSS object-position) control the card image. `"collage": false` on a photo keeps it out of the jigsaw and the slideshow.
- **Profile:** `profile/profile.json` and `profile/subhash.jpg` hold the title, tagline, photo and the optional fixed jigsaw (`collage_source: "profile"`).

## Adding an event (standard workflow)

`NEW_EVENT_PROMPT.md` is the request template the user fills in, and it lists the default behaviours. Every new event has two steps, and each reply must end by reporting Success or Failure for both:

1. **Create the event:**
   - Media go in as `images/photo-NN.jpg` (long side 2000 px max, EXIF stripped) and `videos/video-NN.mp4`.
   - **Every video over 25 MB is split into parts under 25 MB, and every part is kept.** Each part is its own `media` entry (`video-NN-1.mp4`, `video-NN-2.mp4`, …, titled "… (part 1 of 3)") with its own poster. Pages chain the parts using the regex `/-\d+-\d+\.mp4$/` so they play back to back.
   - **Caption people from the face index:** run the matcher on the new event's photos and video posters (command below). Look at each match before naming anyone. Name "strong" matches (0.50 or higher) when the face really is that person. Treat "possible" matches (0.40–0.50) as guesses and list them at the end. Describe anyone unmatched.
   - Leave out 1–3 s Live Photo clips.
   - Write `event.json` and the designed `index.html`.
   - Add a row to the style table in `README.md`.
   - Run `python3 build_journal.py`.
2. **Sync** to the GitHub folder (commands above): dry run first, and check its deletions before the real sync.

Conventions for designed pages:
- **Every page has its own visual concept and its own Google Fonts pair, unused by any other page.** Check what's taken with `grep -oh "family=[A-Za-z+]*" all-events/*/*/index.html | sort -u`.
- Explain the concept in an HTML comment at the top of the page, and describe it in the README style table.
- Media use a two-per-row layout (`rowsOf`); a lone tall photo gets `.row.solo`. Only one video plays at a time.
- Before reporting, check the page in headless Chrome at 1400 px and 390 px wide: no broken images, and `document.documentElement.scrollWidth` no wider than the viewport.
- Set `cover_focus` so the master-page card shows faces.
- **Location and occasion extras (standing rule):** every designed page adds, for each place or occasion, a short guide: what it's known for, 2–4 fun facts or bits of history, and a local speciality. Pair it with one picture from the web: a city coat of arms, flag, landmark photo or occasion emblem.
  - Take pictures only from Wikimedia Commons (or another source with a free license). Check the license (public domain or CC) and show the credit, license and a link to the source on the page.
  - Avoid trademarked commercial logos and copyrighted art.
  - Save web pictures in the event's `web/` folder, never in `images/`, so the build doesn't add them as event media.
  - Keep the facts accurate and list anything uncertain as a guess in the reply.
  - Example: chapter `about {tag, known_for, facts[], try, web{img,label,license,source,wiki}}` in `2024/2024-04-europe`, shown as the "Station guide" panel.

## People, names and privacy

- **Naming:** name a person only after the user has said who they are; otherwise describe them. List any guesses (names, places, dates) at the end of the reply.
- **Privacy:** never publish family photos as artifacts. Don't show the exact home location, and blur house numbers.
- **Matching a new event against the face index:**

  ```bash
  O="/Users/subhashgowda/Documents/Claude/journal-face-index"; T="$O/tools"
  run(){ /opt/anaconda3/bin/python -I -c "import sys,runpy;sys.path.insert(0,'$T/lib');sys.argv=['match_faces.py']+sys.argv[1:];runpy.run_path('$T/match_faces.py',run_name='__main__')" "$@"; }
  run match "$O" "<event folder>"   # prints file, strong/possible, name, score, face box; also writes $O/last-match.json
  run refs  "$O" "<journal root>"   # rebuild named-faces.npz after names in face-index.json change
  ```

  When the user names someone new, add them to `face-index.json` (or a new group) and rerun `refs`.
- **Face index:** a face index of recurring people lives outside this repo, at `../journal-face-index/`, so it isn't synced:
  - `face-index.json` maps face groups to names, with each photo appearance and face box.
  - `tools/` holds the build and render scripts and the OpenCV YuNet and SFace models.
  - Confirmed names from it are applied to captions in each `event.json`.
