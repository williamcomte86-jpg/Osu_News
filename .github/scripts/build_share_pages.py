"""Share pages: one tiny page per article (p/), event (e/) and news (n/) with its own title, text and image,
so a link pasted on Discord, X... shows a proper preview. Visitors are sent straight to the real page."""
import glob, json, os
from html import escape

SITE = "https://osu-news.com"


def front(text):
    parts = text.replace("\r", "").split("---\n", 2)
    head = parts[1] if text.startswith("---") and len(parts) > 2 else ""
    return {k.strip(): v.strip() for k, _, v in (l.partition(":") for l in head.split("\n")) if k.strip()}


def absolute(p):
    return p if not p or p.startswith("http") else f"{SITE}/{p.lstrip('/')}"


def index(folder):
    try:
        return json.load(open(f"data/{folder}/index.json", encoding="utf-8"))
    except Exception:
        return []


def page(title, desc, image, target, kind):
    t, d, img, url = escape(title), escape((desc or "")[:300]), escape(absolute(image or "assets/images/og-image.png")), escape(target)
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{t} | Osu_News</title><meta name="description" content="{d}"><meta name="robots" content="noindex,follow">
<link rel="canonical" href="{url}"><link rel="icon" href="/assets/images/logo.svg" type="image/svg+xml">
<meta property="og:site_name" content="Osu_News"><meta property="og:type" content="{kind}"><meta property="og:title" content="{t}">
<meta property="og:description" content="{d}"><meta property="og:image" content="{img}"><meta property="og:url" content="{url}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{t}"><meta name="twitter:description" content="{d}"><meta name="twitter:image" content="{img}">
<meta name="theme-color" content="#ff66aa"><meta http-equiv="refresh" content="0; url={url}">
<script>location.replace({json.dumps(target)})</script></head>
<body style="font-family:sans-serif;background:#1d1229;color:#fbeef6"><p><a style="color:#ff8cc0" href="{url}">{t}</a></p></body></html>
"""


events = {}
for name in index("events"):
    try:
        e = json.load(open(f"data/events/{name}", encoding="utf-8")); events[name[:-5]] = e
    except Exception:
        pass
pages = {}
for eid, e in events.items():
    pages[f"e/{eid}.html"] = page(e.get("title", ""), e.get("description", ""), e.get("image"), f"{SITE}/event?id={eid}", "article")
for name in index("articles"):
    try:
        a = front(open(f"data/articles/{name}", encoding="utf-8").read()); aid = name[:-3]
        img = a.get("cover") or (events.get(a.get("event", "")) or {}).get("image")
        pages[f"p/{aid}.html"] = page(a.get("title", ""), a.get("summary", ""), img, f"{SITE}/article?id={aid}", "article")
    except Exception as ex:
        print("skip", name, ex)
for name in index("news"):
    try:
        n = json.load(open(f"data/news/{name}", encoding="utf-8")); nid = name[:-5]
        img = n.get("image") or (events.get(n.get("event", "")) or {}).get("image")
        pages[f"n/{nid}.html"] = page(n.get("title", ""), n.get("text", ""), img, f"{SITE}/news#{nid}", "article")
    except Exception as ex:
        print("skip", name, ex)

changed = 0
for path, html in pages.items():
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if not os.path.exists(path) or open(path, encoding="utf-8").read() != html:
        open(path, "w", encoding="utf-8").write(html); changed += 1
for path in glob.glob("p/*.html") + glob.glob("e/*.html") + glob.glob("n/*.html"):
    if path not in pages:
        os.remove(path); changed += 1          # deleted post: its share page goes too
print(f"{len(pages)} share pages, {changed} changed")
