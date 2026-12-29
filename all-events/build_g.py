#!/usr/bin/env python3
"""
Build all-events-g: a copy of all-events whose photos and videos are served from Google Drive.

    python3 all-events-g/build_g.py              # refresh the copy from all-events, relink to Drive, build journal-g.js
    python3 all-events-g/build_g.py --no-crawl   # same, reusing drive-map.json instead of listing Drive again

all-events stays the master: add and edit events there as usual, run build_journal.py, then run this.
Steps:
  1. Copy all-events/ into all-events-g/, leaving every images/ and videos/ folder empty.
  2. List the shared Drive folder (same <yyyy>/<event>/images|videos layout) into drive-map.json.
  3. In each copied event.json (and in pages that list their media in the HTML), point every
     images/... and videos/... path to its Drive file:
       photos and posters  https://lh3.googleusercontent.com/d/<id>=s2000#/images/photo-01.jpg
       videos              https://drive.google.com/file/d/<id>/preview#/videos/video-01.mp4
     The #/<path> ending is ignored by Google but keeps the file name, so pages that look media up
     with endsWith("/" + file) still find it.
  4. Point each page at all-events-g/journal-g.js (instead of journal.js) and load drive-video.js,
     which plays Drive videos in Drive's own player (Drive refuses <video> requests from other sites).
  5. Run build_journal.py's build over all-events-g, writing journal-g.js / journal-g.json here
     (the master-page jigsaw picks its photos from these, so it shows Drive pictures too).
  6. Make the master page and slideshow for this copy, all-events-g/index.html and slideshow.html,
     from the journal's own index.html and slideshow.html: they read journal-g.js, and
     journal-common-g.js (a copy of assets/journal-common.js whose url() adds "../", because
     journal-g.js paths start at the journal root while these pages sit one folder down).
A file not (yet) on Drive keeps its local path and is served from the original all-events folder;
the build lists those files so they can be uploaded and this script run again.
"""
from __future__ import annotations

import argparse, html, json, re, subprocess, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

G = Path(__file__).resolve().parent            # all-events-g/
ROOT = G.parent                                 # journal root
SRC = ROOT / "all-events"
DRIVE_FOLDER = "19xPHYyfQsUAv8Uwmft0xbBlrSJe6iQdz"
OWN = ["build_g.py", "drive-video.js", "journal-g.js", "journal-g.json", "drive-map.json", "README.md",
       "index.html", "slideshow.html", "journal-common-g.js"]
MEDIA_RE = re.compile(r"^(images|videos)/[^#?]+$")


# ----------------------------------------------------------------- 1. copy
def copy_tree() -> None:
    cmd = ["rsync", "-a", "--delete", "--exclude=.DS_Store", "--exclude=images/*", "--exclude=videos/*"]
    cmd += [f"--exclude=/{n}" for n in OWN]
    subprocess.run(cmd + [f"{SRC}/", f"{G}/"], check=True)
    # media copied by an earlier run (before the excludes) would linger: empty the folders
    for d in list(G.glob("*/*/images")) + list(G.glob("*/*/videos")):
        for f in d.iterdir():
            if f.is_file():
                f.unlink()


# ----------------------------------------------------------------- 2. list Drive
def ls(fid: str) -> list[tuple[str, str, bool]]:
    page = urllib.request.urlopen(f"https://drive.google.com/embeddedfolderview?id={fid}", timeout=60).read().decode()
    return [(html.unescape(m.group(2)), m.group(1), f"folders/{m.group(1)}" in page)
            for m in re.finditer(r'<div class="flip-entry" id="entry-([\w-]+)".*?flip-entry-title">([^<]*)<', page, re.S)]


def crawl() -> dict[str, str]:
    found: dict[str, str] = {}

    def walk(job):
        fid, path, depth = job
        nxt = []
        for name, i, is_folder in ls(fid):
            p = f"{path}/{name}" if path else name
            if is_folder:
                if depth < 3:
                    nxt.append((i, p, depth + 1))
            else:
                found[p] = i
        return nxt

    todo = [(DRIVE_FOLDER, "", 0)]
    with ThreadPoolExecutor(8) as ex:
        while todo:
            todo = [j for r in ex.map(walk, todo) for j in r]
    return dict(sorted(found.items()))


def drive_url(rel_in_event: str, fid: str) -> str:
    if rel_in_event.lower().endswith((".mp4", ".mov", ".m4v", ".webm")):
        return f"https://drive.google.com/file/d/{fid}/preview#/{rel_in_event}"
    return f"https://lh3.googleusercontent.com/d/{fid}=s2000#/{rel_in_event}"


# ----------------------------------------------------------------- 3 + 4. relink
def relink(dmap: dict[str, str]) -> list[str]:
    missing: list[str] = []
    for ej in sorted(G.glob("*/*/event.json")):
        ev_dir = ej.parent
        key = ev_dir.relative_to(G).as_posix()          # <yyyy>/<event>

        def conv(v):
            if isinstance(v, dict):
                return {k: conv(x) for k, x in v.items()}
            if isinstance(v, list):
                return [conv(x) for x in v]
            if isinstance(v, str) and MEDIA_RE.match(v):
                fid = dmap.get(f"{key}/{v}")
                if fid:
                    return drive_url(v, fid)
                if f"{key}/{v}" not in missing:
                    missing.append(f"{key}/{v}")
            return v

        ev = json.loads(ej.read_text(encoding="utf-8"))
        ej.write_text(json.dumps(conv(ev), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

        for page in ev_dir.glob("*.html"):
            t = page.read_text(encoding="utf-8")
            if "journal.js" in t:
                t = t.replace('<script src="../../../journal.js"></script>',
                              '<script src="../../drive-video.js"></script>\n<script src="../../journal-g.js"></script>')
            else:
                # a page that lists its own media in the HTML: relink each quoted path
                def lit(m):
                    fid = dmap.get(f"{key}/{m.group(2)}")
                    if fid:
                        return f"{m.group(1)}{drive_url(m.group(2), fid)}{m.group(3)}"
                    if f"{key}/{m.group(2)}" not in missing:
                        missing.append(f"{key}/{m.group(2)}")
                    return f"{m.group(1)}../../../all-events/{key}/{m.group(2)}{m.group(3)}"   # not on Drive yet
                t = re.sub(r'(["\'])((?:images|videos)/[^"\'#?]+)(["\'])', lit, t)
                if "drive-video.js" not in t:
                    t = t.replace("</head>", '<script src="../../drive-video.js"></script>\n</head>', 1)
            # pages with their own path helper: let full web addresses through
            t = t.replace('const src = p => ROOT + String(p || "").split("/").map(encodeURIComponent).join("/");',
                          'const src = p => /^https?:\\/\\//i.test(p || "") ? p : ROOT + String(p || "").split("/").map(encodeURIComponent).join("/");')
            page.write_text(t, encoding="utf-8")
    return missing


# ----------------------------------------------------------------- 5. build
def build(missing: list[str]) -> None:
    sys.path.insert(0, str(ROOT))
    import build_journal as b
    b.EVENTS = G
    orig = Path.write_text

    def write_text(self, data, *a, **k):
        if self == b.ROOT / "journal.json" or self == b.ROOT / "journal.js":
            # files not on Drive yet: serve them from the original all-events folder
            for p in missing:
                data = data.replace(f'"all-events-g/{p}"', f'"all-events/{p}"')
            if self.suffix == ".js":
                data = data.replace("Generated by build_journal.py", "Generated by all-events-g/build_g.py")
            self = G / (self.stem + "-g" + self.suffix)
        return orig(self, data, *a, **k)

    Path.write_text = write_text
    try:
        b.build(verbose=False)
    finally:
        Path.write_text = orig


# ----------------------------------------------------------------- 6. master page + slideshow
def master_pages() -> None:
    common = (ROOT / "assets" / "journal-common.js").read_text(encoding="utf-8")
    old = r'const url = (p) => /^https?:\/\//i.test(p || "") ? p : String(p || "").split("/").map(encodeURIComponent).join("/");'
    assert old in common, "assets/journal-common.js url() changed: update build_g.py"
    common = common.replace(old, '// journal-g.js paths start at the journal root; these pages sit in all-events-g/, so local paths get "../"\n'
        'const url = (p) => /^(https?:)?\\/\\//i.test(p || "") ? p : !p ? "" : "../" + String(p).split("/").map(encodeURIComponent).join("/");')
    (G / "journal-common-g.js").write_text("// Generated by all-events-g/build_g.py from assets/journal-common.js. Do not edit.\n" + common, encoding="utf-8")
    for name in ("index.html", "slideshow.html"):
        t = (ROOT / name).read_text(encoding="utf-8")
        for a, b in [('src="journal.js"', 'src="journal-g.js"'),
                     ('src="assets/journal-common.js"', 'src="journal-common-g.js"'),
                     ('href="assets/', 'href="../assets/'), ('src="assets/', 'src="../assets/'),
                     ("new URL(e.page, location.href)", "new URL(url(e.page), location.href)"),
                     ("location.href = e.page;", "location.href = url(e.page);")]:
            t = t.replace(a, b)
        t = t.replace("<head>", "<head>\n<!-- Generated by all-events-g/build_g.py from ../" + name +
                      ": the Google Drive copy of the journal (all-events-g). Do not edit. -->", 1)
        (G / name).write_text(t, encoding="utf-8")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--no-crawl", action="store_true", help="reuse drive-map.json instead of listing Drive")
    args = ap.parse_args()
    copy_tree()
    mp = G / "drive-map.json"
    if args.no_crawl and mp.exists():
        dmap = json.loads(mp.read_text())
    else:
        dmap = crawl()
        mp.write_text(json.dumps(dmap, indent=0) + "\n")
    missing = relink(dmap)
    build(missing)
    master_pages()
    n = len(json.loads((G / "journal-g.json").read_text())["events"])
    print(f"Built all-events-g/journal-g.js with {n} event(s); {len(dmap)} files listed on Drive.")
    if missing:
        print(f"  {len(missing)} media file(s) not on Drive yet, served from all-events instead:")
        for p in missing:
            print("   ", p)


if __name__ == "__main__":
    main()
