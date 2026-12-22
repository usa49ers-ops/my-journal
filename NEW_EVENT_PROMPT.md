# Standard prompt: create a new journal event

Copy the block below, fill in the `< >` parts, delete any line you don't need, and paste it to Claude.

---

```text
Create a new event in Subhash's Journal.

EVENT
- Name: <event name, e.g. "Vishnu Graduation">
- Dates: <start date> to <end date>   (one day: just the date)
- Location: <city, state>   (more places: <list them in order>)
- People: <who was there; note anyone who should NOT be named>
- Type / categories: <e.g. Graduation · Family, Celebration>   (or "you choose")

STORY
<a few sentences in my own words: what we did, what it felt like, any highlights,
who hosted or helped, special phrases to keep exactly, e.g. "a bundle of joy and trouble :)">

MEDIA
- Use photos and videos from: <full path to zip, e.g. /Users/subhashgowda/Downloads/Photos-1-001 (3).zip>
  (more than one zip: list each path)
- Selection: <use all good ones | pick a few good ones>
- Who's who in the photos (if you know): <e.g. "the lady in the teal top is Anitha">

PAGE DESIGN
- Style: <theme, e.g. "national park / forest", "pet friendly", "conference by the sea">
  (or "you choose"; it must look different from the other event pages)
- Main-page card cover: <photo to use, or "you choose"; show the top / middle / bottom of it>

STEPS (always run both)
- Step 1: Create the event: media, event.json, designed page, README style row, rebuild the journal.
- Step 2: Sync the whole journal to /Users/subhashgowda/Documents/GitHub/subhash journal
  (dry-run first, no deletions, verify the two folders match). Don't commit or push.
- At the end, report Success or Failure for Step 1 and Step 2, and list anything you guessed
  (names, places, dates) so I can correct it.
```

---

## What Claude does by default (no need to repeat these in the prompt)

- **Dates and places:** reads the photo dates and GPS to order the day, build the chapters and check places.
- **Video splitting:** splits any video over 25 MB into parts under 25 MB, played back to back on the page.
- **Known faces:** checks every photo and video poster against the face index (`../journal-face-index/`) and names people it recognises in the captions. Weak matches are listed as guesses for you to confirm.
- **Live Photos:** leaves out the short (2–3 s) Live Photo clips that only repeat a still photo, and says so.
- **People:** names someone only when you have told it who they are. Strangers are described, not named.
- **Unclear photos:** leaves out photos that don't fit the event (for example another day, or only a different pet) and says which ones.
- **Tall cover photos:** sets `cover_focus` so the main-page card shows faces, not the middle of the photo.
- **Location and occasion extras:** adds fun facts, a little history and local specialities for each place or occasion, plus a freely licensed picture from the web (a city coat of arms, flag, landmark or emblem from Wikimedia Commons) with its credit and a "Read more" link.
- **Checking the page:** takes screenshots at desktop and phone width and fixes layout problems before reporting.

## Follow-up prompts that work well

- "In event `<folder>`, change all `<old>` to `<new>`."
- "The lady in the `<time>` photo is `<name>`" or "is a stranger, don't name her".
- "For this card, show the top part of the picture." (attach a screenshot of the card)
- "Remove `<photo/video>` from `<event>`."

## Filled-in example

```text
Create a new event in Subhash's Journal.

EVENT
- Name: Mocha's Entry into Our Life
- Dates: May 31, 2026
- Location: Berkeley, CA, then Pleasanton, then drove home to San Diego
- People: Anitha and I picked her up; Neha and Neil pampered her
- Type / categories: you choose

STORY
The moment we picked her up, we knew she is a bundle of joy and trouble :)
Mocha the cutie dog is from Napa Valley. We drove from the Bay Area to San Diego.

MEDIA
- Use photos and videos from: /Users/subhashgowda/Downloads/Photos-1-001 (2).zip
- Selection: use all good ones
- Who's who: the lady in the teal top is Anitha; the lady at 12:56 PM is a stranger

PAGE DESIGN
- Style: pet friendly
- Main-page card cover: you choose; show the top of it

STEPS (always run both)
- Step 1: Create the event.
- Step 2: Sync to /Users/subhashgowda/Documents/GitHub/subhash journal. Don't commit or push.
- Report Success or Failure for both steps and list anything you guessed.
```
