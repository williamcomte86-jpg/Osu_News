"""Announces new YouTube videos in the Discord announcements channel."""
import os, sys, json, urllib.request, xml.etree.ElementTree as ET
sys.path.insert(0, os.path.dirname(__file__)); import push
CH, WH = os.environ["CHANNEL_ID"], os.environ.get("WH_ANN")
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}
def post(payload):
    if not WH: print("no webhook configured"); return
    req = urllib.request.Request(WH, data=json.dumps(payload).encode(), headers={"Content-Type": "application/json", "User-Agent": "DiscordBot (https://osu-news.com, 1.0)"})
    try: urllib.request.urlopen(req, timeout=20)
    except Exception as e: print("webhook error:", e)
try:
    xml = urllib.request.urlopen(urllib.request.Request(f"https://www.youtube.com/feeds/videos.xml?channel_id={CH}", headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read()
except Exception as e:
    print("feed unavailable:", e); raise SystemExit(0)
# Shorts are marked as seen but never announced: only full episodes go to Discord and to phones
entries, shorts = [], set()
for e in ET.fromstring(xml).findall("a:entry", NS):
    i, t = e.find("yt:videoId", NS).text, e.find("a:title", NS).text
    link = e.find("a:link", NS)
    if link is not None and "/shorts/" in (link.get("href") or ""): shorts.add(i)
    entries.append((i, t))
ids = [i for i, _ in entries]
os.makedirs("state", exist_ok=True); path = "state/seen.json"
seen = json.load(open(path)) if os.path.exists(path) else None
if seen is None:
    json.dump(ids, open(path, "w")); print("first run, recorded", len(ids), "videos without posting"); raise SystemExit(0)
for i, t in [(i, t) for i, t in reversed(entries) if i not in seen and i not in shorts][:5]:
    post({"content": f"📺 **New video on YouTube!**\n{t}\nhttps://www.youtube.com/watch?v={i}"})
    push.send("New Osu_News episode", t, f"https://www.youtube.com/watch?v={i}", f"https://i.ytimg.com/vi/{i}/hqdefault.jpg")
json.dump(list(dict.fromkeys(ids + seen))[:50], open(path, "w"))
