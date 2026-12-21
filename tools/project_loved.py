"""Project Loved page (loved.html): reads the latest "Project Loved: <month>" news post on osu.ppy.sh
and writes data/loved/current.json (every nominated map, by mode) + data/loved/history.json (all rounds).
No secret needed: the osu! news listing and news pages are public."""
import datetime as dt, html, json, re, sys
from _osu import http, save, load

OUT, HIST = "data/loved/current.json", "data/loved/history.json"
VOTE_DAYS = 10   # "The voting process lasts for 10 days"


def strip(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s or ""))).strip()


def loved_posts(pages=1):
    """Project Loved posts from the public news listing, newest first."""
    out, cursor = [], None
    for _ in range(pages):
        url = "https://osu.ppy.sh/api/v2/news?limit=50" + (f"&cursor_string={cursor}" if cursor else "")
        j = http(url)
        out += [p for p in j.get("news_posts", []) if re.match(r"^Project Loved:", p.get("title", ""))]
        cursor = j.get("cursor_string")
        if not cursor:
            break
    return out


def parse(content):
    modes, mode = [], None
    for part in re.split(r"(<h2[^>]*>[\s\S]*?</h2>)", content):
        h = re.match(r"^<h2[^>]*>([\s\S]*?)</h2>$", part)
        if h:
            name = strip(h.group(1))
            mode = {"mode": name, "captains": "", "pack": "", "maps": []} if name.startswith("osu!") else None
            if mode:
                modes.append(mode)
            continue
        if not mode:
            continue
        cap = re.search(r"candidates were chosen by ([\s\S]*?)</p>", part)
        if cap and not mode["captains"]:
            mode["captains"] = strip(cap.group(1)).rstrip("!")
        pk = re.search(r'href="(https://packs\.ppy\.sh/[^"]+)"', part)
        if pk and not mode["pack"]:
            mode["pack"] = pk.group(1)
        for block in re.split(r'(?=<p[^>]*><a[^>]*href="https://osu\.ppy\.sh/community/forums/topics/\d+"><img)', part):
            block = re.split(r"<hr\s*/?>", block)[0]
            sm = re.search(r'href="https://osu\.ppy\.sh/beatmapsets/(\d+)[^"]*">([\s\S]*?)</a>', block)
            if not sm:
                continue
            poll = re.search(r'href="(https://osu\.ppy\.sh/community/forums/topics/\d+)"', block)
            img = re.search(r'<img[^>]+src="([^"]+)"', block)
            head = block[sm.start():]
            hp = head.split("</p>")[0]
            lines = re.split(r"<br\s*/?>", hp)
            author = re.search(r"description written by ([\s\S]*?)</em>", hp)
            after = [strip(x) for x in head[len(hp):].split("</p>")]
            after = [x for x in after if x]
            note = next((x for x in [strip(l) for l in lines[2:]] + after if "not being nominated" in x), "")
            desc = " ".join(x for x in after if x != note and not x.lower().startswith("description written by"))
            if len(desc) > 320:
                desc = desc[:desc.rfind(" ", 0, 317)] + "…"
            mode["maps"].append({
                "set": int(sm.group(1)), "title": strip(sm.group(2)),
                "mappers": re.sub(r"^.*? by ", "", strip(lines[0]), count=1),
                "info": strip(lines[1]) if len(lines) > 1 else "", "note": note,
                "poll": poll.group(1) if poll else "", "image": img.group(1) if img else "",
                "by": strip(author.group(1)) if author else "", "desc": desc,
            })
    return [m for m in modes if m["maps"]]


def main():
    hist = load(HIST, {"rounds": []})
    posts = loved_posts(pages=8 if not hist["rounds"] or len(hist["rounds"]) < 3 else 1)
    if not posts:
        print("No Project Loved post found."); return False
    known = {r["url"] for r in hist["rounds"]}
    for p in reversed(posts):
        url = "https://osu.ppy.sh/home/news/" + p["slug"]
        if url not in known:
            pub = p["published_at"].replace("+00:00", "Z")
            ends = (dt.datetime.fromisoformat(pub.replace("Z", "+00:00")) + dt.timedelta(days=VOTE_DAYS)).strftime("%Y-%m-%dT%H:%M:%SZ")
            hist["rounds"].append({"title": p["title"], "url": url, "published": pub, "ends": ends, "count": None})
    hist["rounds"].sort(key=lambda r: r["published"], reverse=True)
    latest = posts[0]
    cur = load(OUT, {})
    changed = False
    if cur.get("slug") != latest["slug"]:
        page = http("https://osu.ppy.sh/home/news/" + latest["slug"], headers={"Accept": "text/html"}, raw=True)
        m = re.search(r'<script id="json-show" type="application/json">\s*([\s\S]*?)\s*</script>', page)
        if not m:
            sys.exit("Could not read the news post.")
        d = json.loads(m.group(1))
        modes = parse(d["content"])
        pub = d["published_at"].replace("+00:00", "Z")
        cur = {"title": d["title"], "slug": d["slug"], "url": "https://osu.ppy.sh/home/news/" + d["slug"], "published": pub,
               "ends": (dt.datetime.fromisoformat(pub.replace("Z", "+00:00")) + dt.timedelta(days=VOTE_DAYS)).strftime("%Y-%m-%dT%H:%M:%SZ"),
               "banner": d.get("first_image") or "", "modes": modes, "updated": dt.date.today().isoformat()}
        changed |= save(OUT, cur)
        print(f"New round: {d['title']} ({sum(len(x['maps']) for x in modes)} maps)")
    for r in hist["rounds"]:
        if r["url"] == cur.get("url"):
            r["count"] = sum(len(x["maps"]) for x in cur.get("modes", []))
    changed |= save(HIST, hist)
    return changed


if __name__ == "__main__":
    print("changed" if main() else "no change")
