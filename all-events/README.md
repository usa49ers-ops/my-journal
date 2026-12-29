# all-events-g

A copy of `../all-events` whose photos and videos are served from Google Drive
(shared folder `19xPHYyfQsUAv8Uwmft0xbBlrSJe6iQdz`, same `<yyyy>/<event>/images|videos` layout).
Every `images/` and `videos/` folder here is empty on purpose.

`all-events` stays the master. After adding or changing an event there (and running
`python3 build_journal.py`), refresh this copy with:

    python3 all-events-g/build_g.py              # copy, relist Drive, relink, build journal-g.js
    python3 all-events-g/build_g.py --no-crawl   # reuse drive-map.json

Open **`all-events-g/index.html`**: the master page (cards, timeline, jigsaw) for this copy, with its own
`slideshow.html`. Both are generated from the journal's `index.html` / `slideshow.html` and read `journal-g.js`
through `journal-common-g.js` (local paths get `../`).
Event pages here load `journal-g.js` and `drive-video.js` (Drive videos play in Drive's own player).
The house button and "back" links always lead to the journal's main page, `../index.html`.
Media not yet on Drive are served from `../all-events`; the script lists them.
Do not edit files here by hand: the next run overwrites them.
