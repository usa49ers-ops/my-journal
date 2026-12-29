#!/usr/bin/env python3
"""
Build Subhash's Journal.

Scans every event folder in this project, makes sure each has an `event.json`,
and writes the master index:

    journal.json   the master list of all events (structured data)
    journal.js     the same data as `window.JOURNAL = ...` so index.html works
                   when opened straight from disk (file://), no server needed

Usage:
    python3 build_journal.py           # build once
    python3 build_journal.py --watch   # rebuild whenever an event folder changes
    python3 build_journal.py --organize  # file misplaced event folders, then build

Events live under all-events/, one folder per year, one folder per event:

    all-events/2026/2026-08-maya-rao-wedding/
    all-events/2026/2026-12-santa-monica-visit/

The event folder is named <yyyy>-<mm>-<event-name> from the event's start date.
Drop a new folder of photos/videos into all-events/ (or anywhere under it), run
the script, and it appears on the master page. If the folder has no event.json
yet, one is created for you with every photo/video listed: fill in the name,
dates, location, type, categories, tags and each picture's description, then
run `--organize` to move it to all-events/<yyyy>/<yyyy>-<mm>-<name>/.
"""
from __future__ import annotations

import argparse
import json
import random
import re
import shutil
import sys
import time
from datetime import date, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
EVENTS = ROOT / "all-events"
RESERVED = {"assets", "profile", "node_modules", "__pycache__"}
PHOTO_EXT = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".heic", ".avif"}
VIDEO_EXT = {".mp4", ".mov", ".webm", ".m4v"}

DEFAULT_PROFILE = {
    "name": "Subhash",
    "title": "Subhash's Journal",
    "tagline": "Places, people and moments worth remembering.",
    "photo": "",
}


# --------------------------------------------------------------------------- helpers

def slug_to_title(slug: str) -> str:
    words = re.split(r"[-_\s]+", slug)
    return " ".join(w[:1].upper() + w[1:] for w in words if w)


def slugify(name: str) -> str:
    """URL/HTML-safe id for a folder name, e.g. 'Maya Rao wedding' -> 'maya-rao-wedding'."""
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or "event"


def parse_date(value) -> date | None:
    if not value:
        return None
    s = str(value).strip()
    for fmt in ("%Y-%m-%d", "%b %d, %Y", "%B %d, %Y", "%Y/%m/%d", "%m/%d/%Y", "%Y-%m", "%Y"):
        try:
            return datetime.strptime(s, fmt).date()
        except ValueError:
            pass
    return None


def as_list(value) -> list[str]:
    if value is None:
        return []
    if isinstance(value, str):
        value = [v for v in re.split(r"[,;]", value)]
    return [str(v).strip() for v in value if str(v).strip()]


def media_kind(path: Path) -> str | None:
    ext = path.suffix.lower()
    if ext in PHOTO_EXT:
        return "photo"
    if ext in VIDEO_EXT:
        return "video"
    return None


def scan_media(folder: Path) -> list[Path]:
    """All photos/videos in the folder (recursively), excluding video posters and the web/ folder
    (pictures from the web, such as coats of arms, used by the page but not part of the event's media)."""
    files = sorted(
        p for p in folder.rglob("*")
        if p.is_file() and not any(part.startswith(".") for part in p.relative_to(folder).parts)
        and p.relative_to(folder).parts[0] != "web"
        and media_kind(p)
    )
    # A "<name>-poster.jpg" (or "<name>.poster.jpg") next to a video is its poster, not a photo.
    video_stems = {p.stem for p in files if media_kind(p) == "video"}
    def is_poster(p: Path) -> bool:
        stem = re.sub(r"[-_.]poster$", "", p.stem)
        return stem != p.stem and stem in video_stems
    return [p for p in files if not is_poster(p)]


def find_poster(folder: Path, video: Path) -> str:
    for p in folder.rglob("*"):
        if media_kind(p) == "photo" and re.sub(r"[-_.]poster$", "", p.stem) == video.stem and p.stem != video.stem:
            return p.relative_to(folder).as_posix()
    return ""


# --------------------------------------------------------------------------- bootstrapping

def from_legacy_page(folder: Path) -> dict | None:
    """Folders made earlier carry their data in index.html <script id="defaults">."""
    page = folder / "index.html"
    if not page.exists():
        return None
    m = re.search(r'<script id="defaults" type="application/json">(.*?)</script>',
                  page.read_text(encoding="utf-8"), re.S)
    if not m:
        return None
    try:
        data = json.loads(m.group(1))
    except json.JSONDecodeError:
        return None
    site = data.get("site", {})
    d = parse_date(site.get("when"))
    media = []
    for it in data.get("items", []):
        entry = {"file": it.get("src", ""), "type": it.get("type", "photo"),
                 "title": it.get("title", ""), "description": it.get("desc", "")}
        if it.get("poster"):
            entry["poster"] = it["poster"]
        media.append(entry)
    cats = [c for c in (site.get("cat1"), site.get("cat2")) if c]
    return {
        "name": site.get("title") or slug_to_title(folder.name),
        "description": site.get("tagline", ""),
        "story": site.get("story", ""),
        "location": site.get("where", ""),
        "date_start": d.isoformat() if d else "",
        "date_end": "",
        "type": slug_to_title(cats[0]) if cats else "",
        "categories": [slug_to_title(c) for c in cats],
        "tags": [],
        "cover": next((m["file"] for m in media if m["type"] == "photo"), ""),
        "page": "index.html",
        "media": media,
    }


def new_event_json(folder: Path) -> dict:
    legacy = from_legacy_page(folder)
    if legacy:
        return legacy
    return {
        "name": slug_to_title(PREFIX_RE.sub("", folder.name) or folder.name),
        "description": "",
        "story": "",
        "location": "",
        "date_start": "",
        "date_end": "",
        "type": "",
        "categories": [],
        "tags": [],
        "cover": "",
        "media": [],
    }


def sync_media(folder: Path, event: dict) -> bool:
    """Add any photo/video in the folder that event.json doesn't list yet. Returns True if changed."""
    listed = {m.get("file") for m in event.get("media", [])}
    posters = {m.get("poster") for m in event.get("media", []) if m.get("poster")}
    changed = False
    for p in scan_media(folder):
        rel = p.relative_to(folder).as_posix()
        if rel in listed or rel in posters:
            continue
        entry = {"file": rel, "type": media_kind(p), "title": "", "description": ""}
        if entry["type"] == "video":
            poster = find_poster(folder, p)
            if poster:
                entry["poster"] = poster
        event.setdefault("media", []).append(entry)
        changed = True
    return changed


# --------------------------------------------------------------------------- build

CONFIG_DEFAULTS = {"main_page_media": "local", "gdrive_map": "all-events-g/drive-map.json"}


def load_config() -> dict:
    """journal-config.yaml at the journal root (optional). Flat `key: value` lines; uses PyYAML when
    installed, otherwise a small reader of its own, so the build still needs nothing but Python 3."""
    cfg = dict(CONFIG_DEFAULTS)
    path = ROOT / "journal-config.yaml"
    if not path.exists():
        return cfg
    text = path.read_text(encoding="utf-8")
    try:
        import yaml
        data = yaml.safe_load(text) or {}
    except ImportError:
        data = {}
        for line in text.splitlines():
            m = re.match(r"^([A-Za-z_][\w-]*)\s*:\s*(.*?)\s*(?:#.*)?$", line)
            if m:
                data[m.group(1)] = m.group(2).strip("'\"")
    cfg.update({k: v for k, v in data.items() if v is not None})
    return cfg


def main_page_drive_links(events: list[dict], profile: dict, cfg: dict, warnings: list[str]) -> dict:
    """When journal-config.yaml says main_page_media: gdrive, map each picture the main page shows
    (covers, photos, video posters, jigsaw pieces) to its Google Drive copy: {local path: Drive URL}.
    Pages look a path up here and fall back to the local file when it is missing."""
    mode = str(cfg.get("main_page_media", "local")).strip().lower()
    if mode == "local":
        return {}
    if mode != "gdrive":
        warnings.append(f"journal-config.yaml: main_page_media must be local or gdrive, not {mode!r}; using local")
        return {}
    mp = ROOT / str(cfg.get("gdrive_map") or CONFIG_DEFAULTS["gdrive_map"])
    if not mp.exists():
        warnings.append(f"journal-config.yaml: main_page_media is gdrive but {rel(mp) if mp.is_relative_to(ROOT) else mp} "
                        "does not exist (run python3 all-events-g/build_g.py); using local")
        return {}
    ids = json.loads(mp.read_text(encoding="utf-8"))   # "<yyyy>/<event>/images/photo-01.jpg" -> Drive file id
    base = EVENTS.relative_to(ROOT).as_posix() + "/"
    wanted = {e.get("cover", "") for e in events}
    wanted |= {m.get("poster") if m.get("type") == "video" else m.get("file") for e in events for m in e["media"]}
    wanted |= {c.get("file", "") for c in profile.get("collage", [])}
    links, missing = {}, 0
    for p in sorted(x for x in wanted if x and x.startswith(base)):
        fid = ids.get(p[len(base):])
        if fid:
            links[p] = f"https://lh3.googleusercontent.com/d/{fid}=s2000"
        else:
            missing += 1
    if missing:
        warnings.append(f"main page: {missing} picture(s) not on Google Drive yet, shown from local files")
    return links


def load_profile() -> dict:
    prof = dict(DEFAULT_PROFILE)
    pdir = ROOT / "profile"
    cfg = pdir / "profile.json"
    if cfg.exists():
        prof.update(json.loads(cfg.read_text(encoding="utf-8")))
    if not prof.get("photo") and pdir.exists():
        pics = sorted(p for p in pdir.iterdir() if media_kind(p) == "photo")
        if pics:
            prof["photo"] = pics[0].relative_to(ROOT).as_posix()
    return prof


COLLAGE_SIZE = 8  # the master-page jigsaw is 3x3 with one empty cell
MONTH_ABBR = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def random_collage(events: list[dict], size: int = COLLAGE_SIZE) -> list[dict]:
    """Pick `size` random event photos for the jigsaw, a new set on every build.
    Takes one photo per event in turn (random order), so as many events as possible show up."""
    pools = []
    for ev in events:
        # "collage": false on a photo keeps it out of the jigsaw
        photos = [m for m in ev["media"] if m.get("type") == "photo" and m.get("collage", True)]
        if photos:
            random.shuffle(photos)
            pools.append((ev, photos))
    random.shuffle(pools)
    picks = []
    while len(picks) < size and any(p for _, p in pools):
        for ev, photos in pools:
            if photos and len(picks) < size:
                picks.append((ev, photos.pop()))
    out = []
    for ev, m in picks:
        start = ev["date_range"]["start"]
        when = f"{MONTH_ABBR[int(start[5:7]) - 1]} {start[:4]}" if len(start) >= 7 else ""
        out.append({
            "file": m["file"],
            "title": m.get("title") or ev["name"],
            "subtitle": " · ".join(x for x in (ev["name"], when) if x),
            "w": m.get("w") or 0,
            "h": m.get("h") or 0,
            "focus": [0.5, 0.4],
            "event": ev["id"],
        })
    return out


def _visible_dirs(parent: Path) -> list[Path]:
    if not parent.is_dir():
        return []
    return [p for p in parent.iterdir()
            if p.is_dir() and p.name not in RESERVED and not p.name.startswith((".", "_"))]


def event_folders() -> list[Path]:
    """Every event folder: all-events/<yyyy>/<event>/, plus any folder dropped
    straight into all-events/ that is not a year folder (it is still shown, and
    --organize moves it into place)."""
    found = []
    for p in _visible_dirs(EVENTS):
        if YEAR_RE.fullmatch(p.name):
            found += _visible_dirs(p)
        else:
            found.append(p)
    return sorted(found)


YEAR_RE = re.compile(r"\d{4}")
PREFIX_RE = re.compile(r"^\d{4}-\d{2}(-\d{2}(?=[-_\s]|$))?[-_\s]*")  # a day only when a separator follows, so "2025-11-787-deodar" keeps "787"


def rel(folder: Path) -> str:
    """Folder path relative to the journal root, e.g. 'all-events/2026/2026-08-x'."""
    return folder.relative_to(ROOT).as_posix()


def target_folder(folder: Path, ev: dict) -> Path | None:
    """Where an event belongs: all-events/<yyyy>/<yyyy>-<mm>-<event-name>/."""
    start = parse_date(ev.get("date_start"))
    if not start:
        return None
    name = slugify(PREFIX_RE.sub("", folder.name) or ev.get("name", ""))
    return EVENTS / f"{start.year:04d}" / f"{start.year:04d}-{start.month:02d}-{name}"


def organize(verbose: bool = True) -> None:
    """Move event folders into all-events/<yyyy>/<yyyy>-<mm>-<name>/ based on date_start.
    Also picks up event folders still sitting at the top level of the project
    (the old layout), recognised by their event.json."""
    candidates = event_folders() + [
        p for p in _visible_dirs(ROOT) if p != EVENTS and (p / "event.json").exists()]
    for folder in candidates:
        ej = folder / "event.json"
        if not ej.exists():
            if verbose:
                print(f"  skip {rel(folder)}: no event.json yet (run a build first, then set date_start)")
            continue
        try:
            ev = json.loads(ej.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            continue
        dest = target_folder(folder, ev)
        if not dest:
            if verbose:
                print(f"  skip {rel(folder)}: date_start missing (use YYYY-MM-DD)")
            continue
        if dest == folder:
            continue
        if dest.exists():
            print(f"  warning: cannot move {rel(folder)}: {rel(dest)} already exists")
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.move(str(folder), str(dest))
        if verbose:
            print(f"  moved {rel(folder) if folder.is_relative_to(ROOT) else folder} -> {rel(dest)}")
    # tidy up year folders left empty
    for y in _visible_dirs(EVENTS):
        if YEAR_RE.fullmatch(y.name) and not any(p for p in y.iterdir() if p.name != ".DS_Store"):
            shutil.rmtree(y)


def build(verbose: bool = True) -> dict:
    events, warnings = [], []
    for folder in event_folders():
        ej = folder / "event.json"
        created = False
        if ej.exists():
            try:
                ev = json.loads(ej.read_text(encoding="utf-8"))
            except json.JSONDecodeError as e:
                warnings.append(f"{rel(folder)}/event.json is not valid JSON ({e}); skipped")
                continue
        else:
            ev = new_event_json(folder)
            created = True
        if sync_media(folder, ev) or created:
            ej.write_text(json.dumps(ev, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            if verbose:
                print(f"  {'created' if created else 'updated'} {rel(folder)}/event.json")
        if not ev.get("media") and not ev.get("description"):
            warnings.append(f"{rel(folder)}: no photos/videos and no description yet")

        start = parse_date(ev.get("date_start"))
        end = parse_date(ev.get("date_end")) or start
        if not start:
            warnings.append(f"{rel(folder)}: date_start missing or unreadable (use YYYY-MM-DD)")
        media = ev.get("media", [])
        cover = ev.get("cover") or next((m["file"] for m in media if m.get("type") == "photo"),
                                       next((m.get("poster", "") for m in media if m.get("poster")), ""))
        page = ev.get("page") or ("index.html" if (folder / "index.html").exists() else "")
        base = rel(folder) + "/"
        # media may be full web addresses (e.g. Google Drive); only local paths get the folder prefix
        at = lambda p: p if re.match(r"https?://", p) else base + p
        dest = target_folder(folder, ev)
        if dest and dest != folder:
            warnings.append(f"{rel(folder)}: should be {rel(dest)} (run with --organize)")
        events.append({
            "id": slugify(folder.name),
            "name": ev.get("name") or slug_to_title(PREFIX_RE.sub("", folder.name) or folder.name),
            "folder": base,
            "description": ev.get("description", ""),
            "story": ev.get("story", ""),
            "location": ev.get("location", ""),
            "date_range": {
                "start": start.isoformat() if start else "",
                "end": end.isoformat() if end else "",
            },
            "type": ev.get("type", ""),
            "categories": as_list(ev.get("categories")),
            "tags": as_list(ev.get("tags")),
            "cover": at(cover) if cover else "",
            # optional crop for the master-page cover, e.g. "50% 15%" (CSS object-position)
            **({"cover_focus": ev["cover_focus"]} if ev.get("cover_focus") else {}),
            "page": base + page if page else f"event.html?e={slugify(folder.name)}",
            "photo_count": sum(1 for m in media if m.get("type") == "photo"),
            "video_count": sum(1 for m in media if m.get("type") == "video"),
            "media": [
                {**m, "file": at(m["file"]), **({"poster": at(m["poster"])} if m.get("poster") else {})}
                for m in media if m.get("file")
            ],
            # optional extras used by custom event pages
            **({"hero": at(ev["hero"])} if ev.get("hero") else {}),
            **({"chapters": ev["chapters"]} if ev.get("chapters") else {}),
            # multi-page events: [{id, title, page, ...}]; chapters name their "section"
            **({"sections": [{**s, **({"home": base + s["home"]} if s.get("home") else {})}
                             for s in ev["sections"]]} if ev.get("sections") else {}),
            **({"closing": ev["closing"]} if ev.get("closing") else {}),
            # optional hub-page data for multi-page events (map, route, cartoon, guide)
            **({"hub": ev["hub"]} if ev.get("hub") else {}),
        })

    events.sort(key=lambda e: e["date_range"]["start"] or "0000", reverse=True)
    profile = load_profile()
    if profile.get("collage_source", "events") == "events":
        picks = random_collage(events)
        if len(picks) >= COLLAGE_SIZE:   # too few event photos: keep the list in profile.json
            profile["collage"] = picks
    cfg = load_config()
    drive = main_page_drive_links(events, profile, cfg, warnings)
    journal = {
        "generated": datetime.now().isoformat(timespec="seconds"),
        # main-page picture source from journal-config.yaml; "drive" maps local paths to Drive URLs
        "media_source": "gdrive" if drive else "local",
        **({"drive": drive} if drive else {}),
        "profile": profile,
        "event_count": len(events),
        "types": sorted({e["type"] for e in events if e["type"]}),
        "categories": sorted({c for e in events for c in e["categories"]}),
        "tags": sorted({t for e in events for t in e["tags"]}),
        "events": events,
    }
    text = json.dumps(journal, indent=2, ensure_ascii=False)
    (ROOT / "journal.json").write_text(text + "\n", encoding="utf-8")
    # "</" is escaped so a description can never close the <script> tag early
    (ROOT / "journal.js").write_text(
        "// Generated by build_journal.py. Do not edit; edit each event's event.json instead.\n"
        "window.JOURNAL = " + text.replace("</", "<\\/") + ";\n", encoding="utf-8")
    if verbose:
        print(f"Built journal.json with {len(events)} event(s). Main page pictures: "
              + (f"Google Drive ({len(drive)} linked)" if drive else "local files") + ".")
        for w in warnings:
            print("  warning:", w)
    return journal


def snapshot() -> dict:
    state = {}
    for folder in event_folders():
        for p in folder.rglob("*"):
            if p.is_file():
                state[str(p)] = p.stat().st_mtime
    for p in (ROOT / "profile").glob("*") if (ROOT / "profile").exists() else []:
        state[str(p)] = p.stat().st_mtime
    return state


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--watch", action="store_true", help="rebuild whenever event folders change")
    ap.add_argument("--organize", action="store_true",
                    help="move event folders into all-events/<yyyy>/<yyyy>-<mm>-<name>/ first")
    args = ap.parse_args()
    EVENTS.mkdir(exist_ok=True)
    if args.organize:
        organize()
    build()
    if args.watch:
        print("Watching for new or changed event folders (Ctrl+C to stop)...")
        last = snapshot()
        try:
            while True:
                time.sleep(2)
                now = snapshot()
                if now != last:
                    build()
                    last = snapshot()  # build may have written event.json files
        except KeyboardInterrupt:
            sys.exit(0)


if __name__ == "__main__":
    main()
