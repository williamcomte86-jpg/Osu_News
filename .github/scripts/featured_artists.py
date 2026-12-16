"""Featured Artists page: reads the public osu! Featured Artist listing and writes data/artists/artists.json.

- osu.ppy.sh/beatmaps/artists      -> every artist (name, picture, number of tracks, label, "new" flag)
- osu.ppy.sh/beatmaps/artists/<id> -> genres, albums, links (Spotify, YouTube...), short bio
Artist pages are cached in artists.json and only read again when something changed, so a normal week
reads a handful of pages. When new artists appear, a news is added to data/news/.
No key or secret is needed: these pages are public.
"""
import datetime as dt
import html
import json
import os
import re
import sys
import time
import urllib.request

BASE = os.environ.get("OSU_WEB_BASE", "https://osu.ppy.sh").rstrip("/")  # override only for tests
OUT = "data/artists/artists.json"
NEWS_DIR = "data/news"
SITE = "https://osu-news.com"
DELAY = float(os.environ.get("FA_DELAY", "0.8"))          # pause between two artist pages (be polite)
REFRESH_DAYS = 45                                          # re-read an unchanged artist page after this
MAX_REFRESH = int(os.environ.get("FA_MAX_REFRESH", "60"))  # at most this many "old" pages per run
TODAY = dt.datetime.now(dt.timezone.utc).date().isoformat()


def get(path):
    req = urllib.request.Request(BASE + path, headers={
        "User-Agent": "Osu_News Featured Artists page (+https://osu-news.com)",
        "Accept": "text/html,application/xhtml+xml",
        "Accept-Language": "en",
    })
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read().decode("utf-8", "replace")
        except Exception as e:  # noqa: BLE001
            if attempt == 2:
                raise
            print(f"  retry {path}: {e}")
            time.sleep(5 * (attempt + 1))


def text(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()


LABELS = {"renraku.global": "Renraku", "monstercat.com": "Monstercat"}


def label_name(url):
    host = re.sub(r"^https?://(www\.)?", "", url or "").split("/")[0].lower()
    return LABELS.get(host, host)


def parse_index(page):
    out = []
    for box in page.split('class="artist__box"')[1:]:
        m = re.search(r'href="[^"]*/beatmaps/artists/(\d+)"\s+class="artist__name">(.*?)</a>', box, re.S)
        if not m:
            continue
        aid = int(m.group(1))
        cover = re.search(r"background-image:\s*url\(([^)'\"]+)\)", box)
        count = re.search(r'artist__track-count">\s*([\d,.\s]+)', box)
        lab = re.search(r'artist__label-overlay[^"]*"\s+href="([^"]+)"\s+style="background-image:\s*url\(\'([^\']+)\'', box)
        a = {
            "id": aid,
            "name": text(m.group(2)),
            "cover": cover.group(1).strip() if cover else f"https://assets.ppy.sh/artists/{aid}/cover.jpg",
            "tracks": int(re.sub(r"\D", "", count.group(1)) or 0) if count else 0,
            "osu_new": "artist__portrait--new" in box,
        }
        if lab:
            url = lab.group(1)
            if "/beatmaps/artists/" not in url:  # some overlays point to another artist page, not a label
                a["label"] = {"name": label_name(url), "url": url, "icon": lab.group(2).split("?")[0]}
        out.append(a)
    return out


def parse_artist(page, aid):
    d = {}
    j = re.search(r'<script id="json-artist-%d" type="application/json">(.*?)</script>' % aid, page, re.S)
    if j:
        try:
            info = json.loads(j.group(1))
            d["header"] = info.get("header_url")
        except ValueError:
            pass
    links = {}
    for kind, url in re.findall(r"artist-link-button--([a-z0-9_-]+)['\"]\s+href=['\"]([^'\"]+)['\"]", page):
        if kind != "osu" and url.startswith("http"):
            links.setdefault(kind, html.unescape(url))
    d["links"] = links
    tracks = []
    albums = 0
    for sid, body in re.findall(r'<script id="((?:album|singles)-json-[^"]*)" type="application/json">(.*?)</script>', page, re.S):
        try:
            lst = json.loads(body)
        except ValueError:
            continue
        if sid.startswith("album") and lst:
            albums += 1
        tracks += lst if isinstance(lst, list) else []
    genres = {}
    for t in tracks:
        g = (t.get("genre") or "").strip()
        if g:
            genres[g] = genres.get(g, 0) + 1
    d["genres"] = [g for g, _ in sorted(genres.items(), key=lambda x: (-x[1], x[0]))][:3]
    d["albums"] = albums
    dates = sorted(t["updated_at"][:10] for t in tracks if t.get("updated_at"))
    if dates:
        d["first_track"], d["last_track"] = dates[0], dates[-1]
    d["exclusive"] = sum(1 for t in tracks if t.get("exclusive"))
    desc = re.search(r'artist__description">(.*?)</div>\s*</div>', page, re.S)
    if desc:
        paras = [text(p) for p in re.findall(r"<p[^>]*>(.*?)</p>", desc.group(1), re.S)]
        first = next((p for p in paras if len(p) > 30), "")
        if len(first) > 280:
            first = first[:277].rsplit(" ", 1)[0] + "…"
        d["bio"] = first
    if tracks:
        d["tracks_seen"] = len(tracks)
    return d


def main():
    old = {}
    old_doc = None
    if os.path.exists(OUT):
        try:
            old_doc = json.load(open(OUT, encoding="utf-8"))
            old = {a["id"]: a for a in old_doc.get("artists", [])}
        except (ValueError, KeyError):
            old = {}
    seeded = len(old) >= 100  # first run: nobody counts as "just arrived"

    try:
        idx = parse_index(get("/beatmaps/artists"))
    except Exception as e:  # noqa: BLE001
        print(f"::warning::Could not read the Featured Artist listing ({e}). Keeping the previous data.")
        return 0
    if len(idx) < 100:
        print(f"::warning::Only {len(idx)} artists found: the osu! page may have changed. Keeping the previous data.")
        return 0
    print(f"{len(idx)} artists on osu!")

    refreshed = 0
    arrivals = []
    artists = []
    for a in idx:
        prev = old.get(a["id"], {})
        rec = {k: v for k, v in prev.items()}
        rec.update(a)
        if not prev:
            rec["first_seen"] = TODAY if seeded else None
            if seeded:
                arrivals.append(rec)
        need = (not prev.get("checked") or prev.get("tracks") != a["tracks"] or a["osu_new"]
                or prev.get("osu_new") != a["osu_new"])
        stale = prev.get("checked") and (dt.date.fromisoformat(TODAY) - dt.date.fromisoformat(prev["checked"])).days > REFRESH_DAYS
        if need or (stale and refreshed < MAX_REFRESH):
            try:
                rec.update(parse_artist(get(f"/beatmaps/artists/{a['id']}"), a["id"]))
                rec["checked"] = TODAY
                if not need:
                    refreshed += 1
            except Exception as e:  # noqa: BLE001
                print(f"  skipped artist {a['id']} ({a['name']}): {e}")
            time.sleep(DELAY)
        # when osu! flags an artist as new, its oldest track date is a good guess of the day it was added
        if not rec.get("added"):
            if rec.get("first_seen"):
                rec["added"] = rec["first_seen"]
            elif a["osu_new"] and rec.get("first_track"):
                rec["added"] = rec["first_track"]
        artists.append(rec)

    artists.sort(key=lambda x: x["name"].lower())
    doc = {
        "date": TODAY,
        "count": len(artists),
        "tracks": sum(a.get("tracks", 0) for a in artists),
        "artists": artists,
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, separators=(",", ":"))
    print(f"Saved {OUT}: {doc['count']} artists, {doc['tracks']} tracks, {len(arrivals)} new")

    if arrivals:
        write_news(arrivals)
    return 0


def write_news(new):
    new = sorted(new, key=lambda x: -x.get("tracks", 0))
    names = [a["name"] for a in new]
    total = sum(a.get("tracks", 0) for a in new)
    if len(names) == 1:
        title = f"New Featured Artist on osu!: {names[0]}"
        who = names[0]
    else:
        who = ", ".join(names[:4]) + (f" and {len(names) - 4} more" if len(names) > 4 else "")
        title = f"{len(names)} new Featured Artists on osu!"
        if len(names) <= 3:
            who = ", ".join(names[:-1]) + " and " + names[-1]
            title = f"New Featured Artists on osu!: {who}"
    genres = []
    for a in new:
        for g in a.get("genres", []):
            if g not in genres:
                genres.append(g)
    g = f" ({', '.join(genres[:3])})" if genres else ""
    tr = f"{total} licensed track{'s' if total != 1 else ''}"
    txt = (f"{who} {'has' if len(names) == 1 else 'have'} joined the osu! Featured Artist library with {tr}{g}. "
           f"Every song is free to map and to use in your videos. Listen and find your next map on our Featured Artists page.")
    first = new[0]
    item = {
        "date": TODAY,
        "title": title,
        "text": txt,
        "link": f"{SITE}/artists#a{first['id']}",
        "image": first.get("header") or first.get("cover"),
    }
    name = f"{TODAY}-new-featured-artist-{first['id']}.json"
    os.makedirs(NEWS_DIR, exist_ok=True)
    with open(os.path.join(NEWS_DIR, name), "w", encoding="utf-8") as f:
        json.dump(item, f, ensure_ascii=False, indent=2)
    ip = os.path.join(NEWS_DIR, "index.json")
    lst = json.load(open(ip, encoding="utf-8")) if os.path.exists(ip) else []
    if name not in lst:
        lst.append(name)
        with open(ip, "w", encoding="utf-8") as f:
            json.dump(lst, f, ensure_ascii=False)
    print(f"News added: {name}")


if __name__ == "__main__":
    sys.exit(main())
