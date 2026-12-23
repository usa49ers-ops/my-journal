# Subhash's Journal

A blog-style journal of events. Each event is a folder of photos and videos under `all-events/`;
a master page lists them all, newest first, with a date timeline on the left and search by
text, event type and category.

```
index.html              master page (open it in a browser, no server needed)
slideshow.html          full-screen slideshow of random photos and videos from every event
event.html              gallery page for any event folder without its own index.html
journal.json            master list of all events (generated)
journal.js              the same data for the browser (generated)
build_journal.py        scans event folders and regenerates the two files above
assets/                 shared CSS and JS
profile/                Subhash's picture + profile.json (title, tagline)
all-events/
  2026/                 one folder per year (yyyy)
    2026-08-maya-rao-wedding/     one folder per event: yyyy-mm-event-name
      event.json        the event's details and a description for every photo/video
      index.html        optional designed page
      images/ videos/ … the media (any sub-folders work)
```

The year and month in the folder name come from the event's `date_start`.

## Subhash's picture and the jigsaw
- `profile/subhash.jpg` is the small round photo next to "Hi, I'm Subhash".
- The puzzle on the master page is a 3×3 jigsaw: 8 photos fill it row by row and the
  bottom-right piece is left open as the "Next chapter".
- **Every build picks 8 new random photos from the events** (one per event in turn, so as many
  events as possible show up). Hovering a piece shows its title and event; clicking it opens the
  photo with an "Open event →" link.
- To go back to a fixed set, add `"collage_source": "profile"` to `profile/profile.json`. Then the
  `collage` list there is used (photos in `profile/collage/`). That list is also the fallback when
  the events have fewer than 8 photos. Each entry has `file`, `title`, `subtitle` (shown on hover),
  `w`/`h` (pixel size) and `focus` `[x, y]`, the point (0 to 1 across and down) to keep inside the
  piece, e.g. `[0.5, 0.3]` for a face near the top.
- Change the title or tagline in `profile/profile.json` too. Run the build script after any change.

## Slideshow
The "Slideshow" button on the master page opens `slideshow.html`. It shows random photos and videos from
all events with their title, description, occasion, place and date. Everything plays once before anything
repeats. New events are included automatically after a build.
- Keys: ← → previous/next, space pause, F full screen, M sound, Esc back to the journal.
- Photos stay 8 seconds (`SECONDS` near the top of the script); videos play to their end.
- `"collage": false` on a photo keeps it out of the slideshow as well as the jigsaw.
- `"location"` on a photo or video (optional) overrides the event's location, for events in more than one place.

## Home button

Every event page has a round house button at the top right that goes back to the journal's main page, landing on that event's card. It comes from `assets/home-button.js` (the Europe pages draw their own in the yellow strip) and hides while a photo is open full screen.

## Scroll through
Right-click an event in the master page's timeline, or an event's title in the feed, and choose **Scroll through**. Its page opens in a new tab and scrolls by itself, one screen every 4 seconds by default (change it in the menu or on the page). At the bottom it moves on to the next stop of a multi-page event, then to the next event in date order (newer by default, or earlier). A small panel on the page can pause, change the speed, skip, switch direction or stop. Keys: Space pauses, + and − change the speed, N skips, Esc stops. Videos never play while it scrolls (pause the scrolling to watch one), and it waits while the lightbox is open. After the last event it starts again from the other end of the journal, so it keeps going until you stop it. The last speed and direction are remembered. This is `assets/autoscroll.js`: every event page loads it, and it does nothing without `?autoscroll=<seconds>` in the URL.

## Add an event
1. Create a folder in `all-events/<yyyy>/`, e.g. `all-events/2026/2026-12-goa-trip/`, and copy the
   photos and videos into it. (A folder dropped straight into `all-events/`, e.g. `all-events/goa trip/`,
   works too; step 4 files it into place.)
2. Run `python3 build_journal.py`. It creates `event.json` in that folder, listing every photo and video.
3. Fill in `event.json`:

```json
{
  "name": "Goa Trip",
  "description": "One line shown on the master page.",
  "story": "Optional longer story. Blank lines separate paragraphs.",
  "location": "Goa, India",
  "date_start": "2026-12-20",
  "date_end": "2026-12-24",
  "type": "Trip",
  "categories": ["Travel", "Family", "Beach"],
  "tags": ["goa", "christmas", "seafood"],
  "cover": "images/beach.jpg",
  "media": [
    { "file": "images/beach.jpg", "type": "photo", "title": "First morning", "description": "Calangute at sunrise." },
    { "file": "videos/boat.mp4", "type": "video", "title": "Boat ride", "description": "…", "poster": "images/boat-poster.jpg" }
  ]
}
```

4. Run `python3 build_journal.py --organize` and reload `index.html`. `--organize` moves any event
   folder that is not yet in the right place to `all-events/<yyyy>/<yyyy>-<mm>-<event-name>/`, based on
   `date_start` (so changing an event's date and re-running it moves the folder too). A plain build
   prints a warning for misplaced folders but leaves them where they are.

Notes
- Dates are `YYYY-MM-DD`. Leave `date_end` empty for a one-day event.
- `cover` is optional; the first photo is used if it is empty.
- `"collage": false` on a photo in `media` keeps it out of the random jigsaw on the master page and out of the slideshow.
- `cover_focus` is optional: which part of the cover to show on the master-page card, as a CSS position such as `"50% 5%"` (top) or `"50% 80%"` (bottom). Handy for tall portrait covers.
- Order of `media` is the order on the event page.
- New photos added to a folder later are appended to its `event.json` on the next build;
  nothing you wrote is overwritten.
- A folder with its own `index.html` (like `2026-11-subhash-58th-birthday/`) links to that page;
  other folders open in `event.html`.
- Inside `all-events/`, folders starting with `.` or `_` are ignored.

## Custom event pages (example: `all-events/2026/2026-08-maya-rao-wedding/`)
An event folder can have its own designed `index.html`. The wedding page reads everything from
its `event.json` through `../../../journal.js`, so to change a caption, edit `event.json` and rebuild.
It uses these optional `event.json` fields, which are also copied into `journal.json`:
- `hero`: the full-screen opening photo (the master page still uses `cover`)
- `chapters`: `[{ "id", "title", "time", "text" }]`, the sections of the day
- per photo/video: `chapter` (a chapter id), `time` (e.g. "5:08 PM"), and `w`/`h` (pixel size, for the photo grid)
- `closing`: the line shown at the end of the page

Each designed event has its own look, matched to the event:

| Event | Style |
|---|---|
| `2026-08-maya-rao-wedding` | elegant wedding album: full-screen photo, chapters, photo rows |
| `2026-11-subhash-58th-birthday` | sunset evening party: framed photo, badge, detail cards, filterable gallery, light/dark |
| `2026-12-santa-monica-visit` | same family as the birthday page, in pier-at-dusk pinks, with hearts |
| `2026-09-hike-to-mt-wilson` | trail log: contour lines, elevation profile, waypoints with each photo's live clip |
| `2026-09-camping-with-vijay-and-prasadee` | campfire scrapbook: kraft paper, taped prints, handwriting, campfire |
| `2025-12-new-year-2026` | carnival, two midnights: flat carnival colors, light-wall rings, Carnival arch with marquee bulbs, one bold color per chapter, confetti at midnight |
| `2026-06-hike-with-the-intuit-data-team` | sandstone layers and ocean blue: title in the sky, a group photo you can "query" (hats, sunglasses) with rings on the matching people |
| `2026-04-mexico-city` | Mexican fiesta: papel picado strips, talavera tiles, a lotería table where every chapter is a card (pick one, drop a bean), sunrise sky for the balloon ride, Casa Azul cobalt, trajinera arch |
| `2026-02-camping-with-inder-family-at-guajome` | one night outdoors: sunset sky opening, dark firelit middle with a live campfire ("Add a log"), misty morning ending |
| `2026-01-thaipusam-in-the-bay-area` | temple walk: title in the sky above the temple, walk-sign orange, footprints from Danville to Concord, garland-framed shrine, vel markers |
| `2026-01-nareshs-granddaughters-naming-ceremony` | backyard celebration: marigold garland, turquoise tie-dye dots, colors from the outfits, a dhol you can play, three plates for three courses, cherry-pajama guitar corner |
| `2026-02-final-goodbye-to-our-snowy` | quiet remembrance: portrait, the family's words, the last day in order, the garden, slow falling snow |
| `2026-05-nehas-high-school-graduation` | high school yearbook: yearbook cover with varsity patch and senior portrait, senior superlatives, road trip + Pitzer pennant, signed yearbook page, photos uncropped as yearbook candids, "Next to graduate" with Neil and Mocha |
| `2026-05-mochas-entry-into-our-life` | puppy scrapbook: paw-print trail, swinging dog tag, Gotcha Day bone badge, pup profile with joy/trouble meters, road-trip route, sticker photos, "pup cam" for split videos |
| `2026-06-vishnu-graduation` | commencement day: sunny sky with confetti, arch photo frame, keepsake diploma, final-walk path, framed photos, caps tossed in the footer; "(part N of M)" videos play back to back |
| `2026-10-lcpo-offsite` | conference by the sea: swinging lanyard badge, agenda, US ↔ UK map, sessions as slides with inline video, sticky-note takeaways |
| `2026-11-diwali-dance-at-intuit` | the dance from above: ten twirling skirts circling on the blue sports court, gym-floor practice with a workout card, "Clack the sticks" flips three photos taken a second apart, group photo on Diwali drapes |
| `2026-11-yosemite-national-park` | vintage park poster: poster + park pass, trail map, wooden trail signs, falling leaves; "(part N of M)" videos play back to back |
| `2017-06-karthik-and-christine-wedding` | silk and zari: woven maroon silk, gold temple borders, each part of the three days a saree panel (sangeet purple, bay blue, sunset rust, kumkum red, turmeric, peacock blue), "Threads of the day" where each saree color is a thread you pull to open its photo |
| `2017-10-diwali-at-rajeshs-home` | retro firecracker-box label: hot pink sunburst, ornate double border, "Deepavali Special" ribbon and small print, "Light the fuse" bursts sparks, eleven clay lamps that light up (one per photo), a dark patch to write on with a sparkler |
| `2019-12-road-trip-to-southern-national-parks` | no-destination road trip in park stickers: a film-strip section up top with the 5-minute trip film in two parts, a sticker-covered roof box under a desert dusk (drag the stickers; the real Saguaro sticker is the newest), a road of green highway signs with a car that drives as you scroll, highway-sign chapter headers, die-cut sticker photos with peeling corners, "(part N of M)" videos that play back to back, Texas chapters (spray-paint splatter for Paint the Rock Mountain, a sunset gradient, a night-sky A-frame camp, a cold blue morning, the Willie Nelson bus), Big Bend chapters (a Chisos dusk gradient, canyon-stripe Window Trail, slickrock pour-off, a parking-lot stripe for the Victor surprise, a starry night for the Rio Grande night trail), Dec 26–27 chapters (sunrise gradients, hot-spring steam, a boulder pattern for Balanced Rock with a coyote video in parts and a dirt-road clip, canyon walls for Santa Elena, cashew dots for the uppama breakfast, a map grid for "where next?"), New Mexico chapters (a warm diner glow, a sky-to-cave gradient for the natural entrance, a dark cavern for the Big Room), Guadalupe and White Sands chapters (frosty blues and falling snow for the –25°F climb, a summit-sky gradient, sand ripples and a dune sky for White Sands), a farm-row pattern for the drive back and a string of Christmas lights for "Home, sweet home" with Snowy, and a sticker book with six stickers earned (Saguaro, Chiricahua, Big Bend, Carlsbad Caverns, Guadalupe Mountains, White Sands) and the rest "where next?" |
| `2020-01-visit-to-coronado-with-aunt-and-uncle` | vintage "Greetings from Coronado" large-letter postcard: each block letter of CORONADO (Righteous) is filled with a different photo, a Pacifico script "Greetings from", a perforated Snowy stamp (click: "Woof!" and paw prints) with a round Jan 1, 2020 postmark, a skyline-and-bay strip where the Coronado ferry crosses as you scroll, chapters that open with a handwritten postcard back, and white postcard-bordered photos |
| `2020-01-snowy-all-over` | Snowy's mood board: a sky-blue hero with drifting clouds and round photos of Snowy floating "all over" the Chewy title, a fixed mood meter dial (seven colored moods) whose needle follows the chapter in view, a security yard-sign card ("Protected, monitored 24/7 by Snowy", press "Test the alarm" for a flashing siren and "WOOF WOOF!"), bone-shaped dog ID tags as chapter headers in a color per mood, white rounded cards on a cream paw-print background, Quicksand body text, and a paw-print trail at the end |
| `2020-02-being-a-mentor-for-tye` | the pitch deck: a 16:9 title slide (Sora and IBM Plex Sans) with a laser-pointer dot that follows the mouse, an agenda slide beside an executive summary, an interactive SWOT slide (click a quadrant to open it), numbered slide headers per chapter, a "financial projections" slide whose hockey-stick confidence chart draws itself, an "exit strategy" slide with waving Stanford and Brown pennants, an acknowledgements card for program leader Sandeep Verma, a Q&A closing slide, and a deck progress bar with the slide number along the bottom |
| `2020-02-big-game-championship-run-at-mission-bay` | game-day football: a stadium scoreboard hero with bulb lights (Home: Cubic, 2 runners, date, pace, scrolling marquee) in Graduate and Barlow Condensed, the page as a mowed football field with yard numbers down both sidelines and a football riding the sideline as you scroll, referee-striped "play" cards for chapter headers, and a Cubic end zone with goalposts where "Kick it" sends the ball through: "It's good!" |
| `2020-05-the-ultimate-jigsaw-showdown` | Puzzle Mania: a green puzzle-mat hero where the finished coral reef is cut into real interlocking jigsaw pieces that fly in and snap together while a counter runs to 1000 / 1000, Lilita One headlines and Rubik text, each puzzle a chapter opening with its own puzzle-box lid (level number, piece-count starburst, finished picture), a fixed quest tracker of five jigsaw pieces that fill in as you scroll, a "Missing Piece" game on the Zion canyon (pick which of three pieces fits the hole), and a faint jigsaw-cut board background |
| `1991-01-life-at-alpha-systems` | Early-90s office: a beige CRT monitor whose green phosphor screen boots (memory test, C:\> prompt) and types the title in VT323, the machine-room print taped beside it, the story on green-bar fanfold printer paper with tractor-feed holes, a blue DOS-style STAFF.DBF directory (founders, co-workers with Kalyani starred, Mysore Paper Mills, banking and Indore panels, Atul ♥ Nisha) with a job queue and F-key bar, 5.25-inch floppy disk chapter labels, photos taped to a desk mat, a fixed WORK / FUN status bar that fills to 100% at the end, and a C:\ALPHA> prompt that answers DIR, WHO, MENTOR, KALYANI, INDORE and EXIT; body in Atkinson Hyperlegible |
| `2024-04-europe` | Spoorboekje, a Dutch railway timetable in NS yellow and blue, over five pages: the hub (`index.html`) is a split-flap departure board with one departure per part (A Month in Hilversum, Exploring Europe, Life in Amersfoort, Vishnu in Netherlands and Italy), each with its own page (`hilversum.html`, `trip.html`, `amersfoort.html`, `italy.html`) and a sticky route strip linking them as stations on a line; on a part's page the home above De Vlaamse Frietboetiek gets a ticket-style feature, the story has a big drop cap, and each place (Hilversum, Utrecht, Haarzuilens, the Keukenhof tulip garden, Amsterdam, bike rides around Hilversum, Utrecht again, The Hague and Scheveningen, in and around Hilversum, Rotterdam, Maastricht and the Three-Country Point, Gouda, King's Night in Hilversum, King's Day in Amsterdam, and two days in Brussels; then, in Exploring Europe, Warrington's Walton Hall Gardens, Birmingham and the Balaji Temple, and Shrewsbury) is a stop. A part's page opens on an overview: the story, then its stops as numbered station cards (a chapter's optional `cover` picks the card photo). Each stop is its own sub-page (`hilversum.html#gouda`) with a sticky stop navigator, previous and next stop cards, and left/right arrow keys to walk the line. Red Hat Display signage, Literata text; shared `europe.css` and `europe.js`, with parts in `sections` and cities as `chapters` carrying a `section` in event.json Each stop has a blue "Station guide" panel (what the place is known for, facts, a local speciality, a Wikimedia Commons coat of arms or photo with credit); overview cards carry a yellow "known for" tag; Hilversum shows the apartment address and NS / Museumkaart pass tickets. Exploring Europe (trip.html) is restyled as a travel scrapbook by scrap.css (Special Elite + Patrick Hand): kraft header with a torn edge, polaroids with washi tape, a lined index-card station guide and ticket-stub navigation; stops: Warrington, North Wales (Betws-y-Coed and Llandudno), Birmingham, Shrewsbury and three Liverpool stops. The Liverpool stops have a Beatles theme: a black-LP header, a jukebox tracklist of Beatles songs with notes, and a CSS-drawn crate of eight Beatles albums (original drawings, not the real covers). Five Berlin stops (Sachsenhausen, old friends and family, the Wall / Jewish Museum / Topography of Terror, Berlin by night, the Spree and Futurium) use a sombre theme: concrete-grey pages, a stelae header, photos drained of colour (fully grey at the memorial stops) and a candle-lit remembrance panel of figures (chapter.memorial). Two Saxon Switzerland stops (Bad Schandau, Rathen and the Bastei; the Uttewalder Grund gorges) and the Elbe train stop use a forest and national park theme (`forest` / `forest-train`): moss-green pages, a pine-forest header with sandstone towers, Amatic SC trail-sign labels, and a railway track under the train stop's header. Two Dresden stops use a historical, majestic theme (`dresden`): a blackened-sandstone header with a gold balustrade, a gilt cartouche title with a crown, gilded photo frames, IM Fell English SC + EB Garamond, and an "Eight centuries of Dresden" history frieze of cobalt-and-white porcelain tiles (chapter.history). Four Prague stops (the Dancing House, Letná and the Old Town; Charles Bridge and the Lennon Wall at sunset; Prague Castle and the Royal Garden; Petřín Hill and Wenceslas Square) use a golden-city theme (`prague`): a starry night-blue header with the Old Town astronomical clock dial and a skyline of Gothic spires (inline SVGs), a parchment title with a red wax seal, wax seals on the photos, Grenze Gotisch + Alegreya, souvenir stickers and an "A thousand years of Prague" timeline. Four Vienna stops (the Stadtpark and Karlsplatz; the Opera, Hofburg and St. Stephen's; Schönbrunn and the Gloriette; an evening concert and the Danube Canal) use an opera-house theme (`vienna`): a header dressed as the State Opera stage with red velvet curtains, valance and gold fringe, a playbill title, photos framed like opera boxes, Bodoni Moda + Libre Caslon Text, round souvenir stickers with icons drawn for the page (chapter.stickers), and a "Two thousand years of Vienna" timeline styled as a programme. Three Budapest stops (Pest, the Basilica and Liberty Square; Buda Castle and the Fishermen's Bastion; the Parliament and the Shoes on the Danube Bank at night) use a Danube-at-night theme (`budapest`): a starry header with the Parliament drawn in gold over the river, a band of Zsolnay-style diamond roof tiles, tile-pattern frames on the title and photos, Yeseva One + Spectral, souvenir stickers and a "Two thousand years of Budapest" timeline. The three Salzburg stops (Mozart's city and the Salzach; Hallstatt and the lakes of the Salzkammergut; the Sound of Music tour to Leopoldskron, the gazebo and Mondsee) use a Sound of Music theme (`soundofmusic`): a sky header with a musical stave and sun, snow-capped Alps over rolling green hills, gingham-taped frames, Lobster Two + Crimson Pro, souvenir stickers (note, edelweiss, gazebo, swan), a "Salzburg through the ages" timeline and a "Songs from the film" songbook. The four Swiss stops (the train from Salzburg over the Arlberg to Zurich; Zurich with Deepak and Devika, the vineyards and a double rainbow; Zurich by night; Schloss Heidegg and the Baldeggersee) use a Swiss cheese theme (`swisscheese`): a butter-yellow Emmentaler header with round holes and an orange rind under a Swiss-red band of white crosses, red-and-white tape, Sniglet + Cabin, stickers (cheese, Swiss cross, chocolate, cowbell, Highland cow, rainbow), a "Zurich through the ages" timeline and a Swiss cheese board on a wooden board. Three more Swiss stops in the same theme (Into Uri: Lucerne, Altdorf and the Schächental; the hike to the Stäubifall at Alp Äsch; William Tell's Altdorf and home to Gelfingen) add stickers (Brown Swiss cow, cowbell, film, sheep, crossbow, apple), "A Swiss mountain picnic" board and an "Uri and the birth of Switzerland" timeline. The two Lucerne stops (the lake, the Museum of Transport and the Red Bull "Can You Make It?" checkpoint; the old town, the Lion and the Chapel Bridge) use a Swiss pocket knife theme (`swissknife`): a glossy red handle with rivets and a plain white Swiss cross (no brand), steel tools fanning out along the bottom, the title on a brushed-steel plate, steel photo frames and clips, Russo One + Barlow, stickers (knife, checkpoint flag, lion, rowing), an "Opening the Swiss Army knife" board and a "Lucerne through the ages" timeline. The three GoldenPass Express stops (Montreux's jazz bronzes, Freddie Mercury and Lake Geneva; the climb over the hills to Château-d'Œx; the Simmental, Lake Thun and Interlaken) use a Swiss Alps railway-poster theme (`swissalps`): a deep blue sky over layered snowy peaks and green pastures, a gold rail line with a little panoramic train and a sun badge (no railway logo), Big Shoulders Display + Source Sans 3, white postcard frames with a gold rule, stickers (sax, microphone, balloon, gauge change, mountain), a dark blue "station by station" departure board and timelines for Montreux, the GoldenPass line and Interlaken. The three Interlaken stops (the train up to Grindelwald and the hike under the Eiger; the buttercup meadow and the Marmorbruch inn on the old marble quarry; wildflowers, the Black Lütschine and the Yash Chopra statue in Interlaken) use a Yash Chopra romance theme (`yashchopra`), evoked rather than copied since film stills are copyrighted: a 90s Hindi-film poster header with a rose-to-saffron sunset, a pink chiffon scarf, a snowy peak and a buttercup meadow, a film-reel heart badge, gold Abril Fatface titles with Kaushan Script and Lato, film-strip photo frames, stickers (heart, clapperboard, mandolin, mountain dog), a cinema-marquee "Yash Chopra in Switzerland" board and timelines for Grindelwald, the marble quarry and Yash Chopra. The three Paris stops (On Our Way to Paris: the Grands Boulevards, the Musée Grévin and the covered passages; the Seine, the Latin Quarter and Notre-Dame under repair; the Champs-Élysées and the Arc de Triomphe) use a Paris romance theme (`parisromance`): a lavender-to-blush dusk over zinc rooftops with the Eiffel Tower and the Arc in silhouette, café lights and a striped café awning, a love-lock badge, Italiana + Parisienne + Libre Baskerville, airmail-postcard photo frames, stickers (arch, croissant, love lock), a café chalkboard "Songs of Paris" and timelines for the Grands Boulevards, Notre-Dame and the Arc. The "Paris, city of love" stops (paris4–paris9, theme `parislove`): a midnight-blue header with the Eiffel Tower lit gold, twinkling stars (still for reduced motion), floating hearts and a love-letter badge, Prata + Great Vibes + Cardo, love-letter photo cards sealed with a red heart, stickers (palette, sparkle), and a red velvet "Paris in love" board. "Life in Amersfoort" (amersfoort.html) is a museum visit (museum.css on top of scrap.css): photos in gilt frames on a mat under a brass picture light, wall-label captions, admission-ticket links, with the look set by chapter.theme: `sunflowers` (Amersfoort: Van Gogh chrome yellow and cobalt, a vase of sunflowers; DM Serif Display + Vollkorn + Reenie Beanie), `goldenage` (Amsterdam and the Rijksmuseum: chiaroscuro over canal-house gables; IM Fell DW Pica + Sorts Mill Goudy), `starrynight` (the Van Gogh Museum: swirling night sky, haloed stars, a cypress; Della Respira + Gentium Book Plus + Nanum Pen Script) and `destijl` (the Mondriaan House: black grid lines and red, yellow and blue blocks; Bebas Neue + Public Sans). The Waterloo stops (wat1: the Panorama, the Lion's Mound and the Memorial museum; wat2: the walk to Hougoumont farm) use a battlefield theme (`waterloo`): a smoky gunpowder sky over a ridge with charging and falling cavalry, the Lion's Mound, a line of grave crosses and red and blue soldiers, Gilda Display + Old Standard TT + Stardos Stencil, dark wood frames, stickers (cannon, horse, sabre, cross, eagle), a Hundred Days timeline, a "fallen of 18 June 1815" memorial and a gallery of public-domain Waterloo paintings (chapter.prints, rendered by prints()); wat3 (a Brussels evening) uses `goldenage`. The windmill-city stops (wm1: the Zaanse Schans clocks, mills and the Julianabrug drawbridge; wm2: Monet and the meadows; wm3: the Molenmuseum and the mill line along the Zaan) use a windmill theme (`windmill`): a blue sky with clouds over a horizon of mill silhouettes and green Zaan houses with white gables, a big smock mill whose sails turn (still for reduced motion), Zaan-green frames, Bree Serif + Kumbh Sans + Coming Soon, stickers (windmill, clock, sheep, bike, palette, cow, cheese, clog), a Zaan timeline and a gallery of public-domain windmill paintings by Monet, Ruisdael and Mondrian. "Vishnu in Netherlands and Italy" (italy.html, body.scrap.walk, walk.css over scrap.css) is Vishnu walking with Mom and Dad: a sunny trail header with the three of them hand in hand (an SVG drawn for the page) and footprints behind them, the title on a wooden signpost, trail-card photos with footprint badges, a trail-map station guide, "The Daily Walk" newspaper clipping of that day's headlines (chapter.news, rendered by news()), and a corkboard of public-domain Daumier museum cartoons (chapter.prints); Grandstander + Albert Sans + Gaegu; stops vis1–vis6 and vgr1–vgr3 use `familywalk` (Museumplein, Moco and the Rijksmuseum; the Stedelijk; then June 15 in Gouda and Rotterdam: vgr1 clogs, cheese and the Stadhuis carillon, vgr2 the Oude Haven, the Cube Houses and the Maritime Museum, vgr3 Depot Boijmans, the Rotjekoor choir festival and the Markthal, with anchor and umbrella stickers; the IJ ferry and the Eye Filmmuseum; the canals and the Anne Frank House; Amersfoort; the Van Gogh Museum), and vis7 (Venice by moonlight) uses `venicenight`: a starry sky, a canal and the family crossing an arched bridge. |
| `2020-12-kollur-and-kodachadri-hill` | a misty Western Ghats pilgrim trail: five layers of blue-green ridges that drift apart as you scroll under a saffron sun, an Eczar title with a "Sarvajna Peetha" pin on the peak, a "Day 0" card whose health bar climbs from 12% to "recovered" for the sick drive from Mysore, a fixed altitude gauge where a jeep climbs a zigzag road from Kollur to the Peetha as you scroll (a strip at the bottom on smaller screens) with "Shankar's breath-o-meter" draining to "Out of breath!" and ending "Flat out under a tree. Zzz", a cinema ticket stub for the flower vendor from Aravindante Athidhikal, a "Sit for a minute" guided breathing circle at the Peetha, Indian road milestone stones as chapter headers, a Goa signpost at the end, and Lexend body text |
| `2020-12-goa-with-friends` | Goa beach shack at New Year: a sunset-sky hero with a glowing sun, swaying palm silhouettes and rolling SVG waves, a wooden shack signboard (Luckiest Guy) swinging on two ropes, "The crew" as a washing line of striped beach towels (Raju's carries a "headed home early" tag), a chalkboard "Today's specials" menu (Gochi Hand) listing the chapters, blue-and-white Portuguese azulejo street plaques as chapter headers, "Pat" buttons on the dogs that burst hearts and count the dogs patted, a New Year's Eve countdown clock that runs to midnight and sets off canvas fireworks, a green NH 66 highway sign pointing to Mangalore with a little car driving the road, and Poppins body text |
| `2026-11-thanksgiving` | the Thanksgiving table: cranberry gingham, a taped place card, a pie whose nine slices are the photos (lift one to open it), a menu card for the evening, courses on butter-cream linen, maple leaves drifting down the edges |
| `2024-09-half-dome-hike-with-lawyers` | lawyer's case file: yellow legal pad, story on numbered pleading paper, time sheet with altitudes, photos as exhibits, cables you pull yourself up, Foreigner setlist, sealed envelope (the last story paragraph) |
| `2025-11-787-deodar-housewarming` | the front door on puja day: cream stucco, terracotta roof, mango-leaf toran, 787 plaque, a navy door you open to step in, a kolam that draws itself, a stove you light so the milk boils over, the puja in front of the slatted wall |
| `2025-12-isha-samyama-program` | quiet and minimal: breathing circle, day line with the silent days, saffron accents |

All of them except the birthday page read their text and photos from `event.json` (through
`../../../journal.js`) and share `assets/event-kit.js`, which finds the event, formats dates and
provides the photo viewer. To give a new event a designed page, copy whichever of these suits it
into the new folder (it must sit at `all-events/<yyyy>/<event>/`) and adjust the look; it finds
its own event automatically from the folder name. Without an `index.html`, an event opens in
the plain `event.html` gallery.

## Keep it updating automatically
```
python3 build_journal.py --watch
```
rebuilds the journal every time an event folder changes. Reload the browser to see it.

## Publishing
The whole project is static files. Upload the folder to GitHub Pages or any web host as-is.
