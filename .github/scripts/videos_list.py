"""Episodes page and home page: list of the channel's YouTube videos, from the public YouTube feed (no key needed).
Writes data/videos/videos.json: [{id, title, published, views, short}], newest first.
The feed only gives the 15 latest videos, so older ones are kept from the previous file."""
import json, os, urllib.request, xml.etree.ElementTree as ET

CH = os.environ.get("CHANNEL_ID", "UC4izmRi5D5MACagvP1NrY4g")
OUT = "data/videos/videos.json"
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015", "media": "http://search.yahoo.com/mrss/"}

try:
    xml = urllib.request.urlopen(urllib.request.Request(f"https://www.youtube.com/feeds/videos.xml?channel_id={CH}", headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read()
    root = ET.fromstring(xml)
except Exception as e:  # noqa: BLE001
    print("::warning::YouTube feed unavailable:", e); raise SystemExit(0)

old = {}
if os.path.exists(OUT):
    try:
        old = {v["id"]: v for v in json.load(open(OUT, encoding="utf-8"))}
    except (ValueError, KeyError):
        old = {}
for e in root.findall("a:entry", NS):
    vid = e.find("yt:videoId", NS).text
    link = e.find("a:link", NS)
    stats = e.find("media:group/media:community/media:statistics", NS)
    old[vid] = {
        "id": vid,
        "title": e.find("a:title", NS).text,
        "published": e.find("a:published", NS).text[:19] + "Z",
        "views": int(stats.get("views", 0)) if stats is not None else old.get(vid, {}).get("views", 0),
        "short": "/shorts/" in ((link.get("href") if link is not None else "") or ""),
    }
videos = sorted(old.values(), key=lambda v: v["published"], reverse=True)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w", encoding="utf-8") as f:
    json.dump(videos, f, ensure_ascii=False, indent=1)
print(f"{len(videos)} videos ({sum(not v['short'] for v in videos)} episodes, {sum(v['short'] for v in videos)} shorts)")
