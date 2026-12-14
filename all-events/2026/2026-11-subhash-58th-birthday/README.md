# Subhash's 58th Birthday · San Diego · Nov 25, 2026

A single-page photo/video blog. No build step, no dependencies.

```
index.html      all HTML + CSS + JS in one file
images/         14 photos (web-sized JPG) + 2 video posters
videos/         2 clips (H.264/AAC MP4, plays in every browser)
.nojekyll       tells GitHub Pages to serve files as-is
```

## Publish on GitHub Pages
1. Create a repo and upload everything in this folder (keep the folder structure).
2. Repo > Settings > Pages > Deploy from branch > `main` / root > Save.
3. Your site appears at `https://<user>.github.io/<repo>/`.

Any other web host works too: upload the folder as-is.

## Editing the text
- Open the page and click **Edit text**. Every dashed text (title, tagline, where / when / event,
  categories, story, and each photo's title, description and details) is editable.
- Edits save automatically in *your* browser. To publish them for everyone:
  click **Export** > upload the downloaded `content.json` next to `index.html`.
  The page loads it automatically.
- **Apply event info to all** copies Where / When / Event / Category 1 / Category 2 to every item.
- You can also edit the defaults directly in the `<script id="defaults">` block in `index.html`.

## Adding more photos/videos
Copy the file into `images/` or `videos/` and add an entry to the `items` list in `index.html`
(see the existing ones: id, type, src, poster for video, w, h, title, desc).
