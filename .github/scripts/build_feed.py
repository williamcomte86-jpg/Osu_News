"""Builds feed.xml (RSS 2.0) from news/ and articles/. Run by the RSS workflow and after scheduled posts."""
import datetime, email.utils, json, os, re
from xml.sax.saxutils import escape

SITE = "https://osu-news.com"


def front(text):
    parts = text.replace("\r", "").split("---\n", 2)
    head = parts[1] if text.startswith("---") and len(parts) > 2 else ""
    return {k.strip(): v.strip() for k, _, v in (l.partition(":") for l in head.split("\n")) if k.strip()}


def absolute(p):
    return p if not p or p.startswith("http") else f"{SITE}/{p.lstrip('/')}"


def rfc822(day):
    try:
        d = datetime.datetime.combine(datetime.date.fromisoformat(day[:10]), datetime.time(12), datetime.timezone.utc)
    except Exception:
        d = datetime.datetime.now(datetime.timezone.utc)
    return d, email.utils.format_datetime(d)


def index(folder):
    try:
        return json.load(open(f"data/{folder}/index.json", encoding="utf-8"))
    except Exception:
        return []


# an item linked to an event without its own image uses the event's image (same rule as the site)
EVENT_IMG = {}
for name in index("events"):
    try:
        EVENT_IMG[name.rsplit(".", 1)[0]] = json.load(open(f"data/events/{name}", encoding="utf-8")).get("image")
    except Exception:
        pass

items = []
for name in index("news"):
    try:
        n = json.load(open(f"data/news/{name}", encoding="utf-8"))
        stem = name.rsplit(".", 1)[0]
        d, pub = rfc822(n.get("date", ""))
        link = n["link"] if str(n.get("link", "")).startswith(SITE) else f"{SITE}/news#{stem}"
        items.append((d, f"news-{stem}", n.get("title", ""), link, n.get("text", ""), pub, n.get("image") or EVENT_IMG.get(n.get("event", "")), "News"))
    except Exception as e:
        print("skip news", name, e)
for name in index("articles"):
    try:
        a = front(open(f"data/articles/{name}", encoding="utf-8").read())
        stem = name.rsplit(".", 1)[0]
        d, pub = rfc822(a.get("date", ""))
        items.append((d, f"article-{stem}", a.get("title", ""), f"{SITE}/article?id={stem}", a.get("summary", ""), pub, a.get("cover") or EVENT_IMG.get(a.get("event", "")), "Article"))
    except Exception as e:
        print("skip article", name, e)

items.sort(key=lambda x: x[0], reverse=True)
out = ['<?xml version="1.0" encoding="UTF-8"?>',
       '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">',
       '<channel>',
       '<title>Osu_News</title>',
       f'<link>{SITE}/</link>',
       '<description>osu! news every week: game updates, tournaments, records and the community.</description>',
       '<language>en</language>',
       f'<atom:link href="{SITE}/feed.xml" rel="self" type="application/rss+xml"/>',
       f'<image><url>{SITE}/assets/images/og-image.png</url><title>Osu_News</title><link>{SITE}/</link></image>']
if items:
    out.append(f"<lastBuildDate>{items[0][5]}</lastBuildDate>")
for d, gid, title, link, desc, pub, img, cat in items[:40]:
    out.append("<item>")
    out.append(f"<title>{escape(title)}</title><link>{escape(link)}</link><guid isPermaLink=\"false\">{escape(gid)}</guid>")
    text = escape(re.sub(r"\s+", " ", desc or ""))
    out.append(f"<pubDate>{pub}</pubDate><category>{cat}</category><description>{text}</description>")
    if img:
        u = escape(absolute(img))
        kind = "image/png" if u.lower().endswith(".png") else "image/svg+xml" if u.lower().endswith(".svg") else "image/jpeg"
        out.append(f'<enclosure url="{u}" length="0" type="{kind}"/><media:content url="{u}" medium="image" type="{kind}"/><media:thumbnail url="{u}"/>')
    out.append("</item>")
out += ["</channel>", "</rss>", ""]
new = "\n".join(out)
old = open("feed.xml", encoding="utf-8").read() if os.path.exists("feed.xml") else ""
# lastBuildDate only changes when items change, so the file is rewritten only when needed
if new != old:
    open("feed.xml", "w", encoding="utf-8").write(new)
    print("feed.xml updated,", len(items), "items")
else:
    print("feed.xml unchanged")
