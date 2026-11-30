"""Weekly newsletter (Buttondown): every Monday after the episode, emails the week's summary to the subscribers.

Content, all generated from the site: the new episode (YouTube), the news and articles of the last 7 days,
the map of the week and the upcoming events.
PHASE=prepare  builds the email, saves data/newsletter.json (date of the last send) -> committed by the workflow
PHASE=send     sends it (so a re-run can never send the same week twice)
MODE=test      creates a DRAFT in Buttondown instead of sending (nothing is saved)
Secret: BUTTONDOWN_API_KEY.
"""
import datetime, glob, json, os, re, sys, urllib.request, xml.etree.ElementTree as ET

SITE = "https://osu-news.com"
CHANNEL = os.environ.get("CHANNEL_ID", "UC4izmRi5D5MACagvP1NrY4g")
STATE = "data/newsletter.json"
OUT = "/tmp/newsletter.json"
today = datetime.datetime.now(datetime.timezone.utc).date()
week_ago = today - datetime.timedelta(days=7)
test = os.environ.get("MODE") == "test"


def absolute(p):
    return p if not p or p.startswith("http") else f"{SITE}/{p.lstrip('/')}"


def front(text):
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n?(.*)$", text, re.S)
    meta = {}
    for line in (m.group(1) if m else "").splitlines():
        if ":" in line:
            k, v = line.split(":", 1); meta[k.strip()] = v.strip()
    return meta


def files(folder):
    try:
        names = json.load(open(f"data/{folder}/index.json"))
    except Exception:
        names = []
    return [f"data/{folder}/{n}" for n in names if os.path.exists(f"data/{folder}/{n}")]


def day(s):
    try: return datetime.date.fromisoformat(str(s)[:10])
    except Exception: return None


def send():
    key = os.environ.get("BUTTONDOWN_API_KEY")
    if not key:
        print("BUTTONDOWN_API_KEY not set: nothing sent"); return
    if not os.path.exists(OUT):
        print("nothing to send this week"); return
    mail = json.load(open(OUT))
    body = {"subject": mail["subject"], "body": mail["body"], "status": "draft" if test else "about_to_send"}
    req = urllib.request.Request("https://api.buttondown.com/v1/emails", data=json.dumps(body).encode(), headers={
        "Authorization": "Token " + key, "Content-Type": "application/json", "X-API-Version": "2026-04-01",
        "X-Buttondown-Live-Dangerously": "true", "User-Agent": "Osu_News newsletter (https://osu-news.com)"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            print("Buttondown:", r.status, "draft created" if test else "email sent")
    except urllib.error.HTTPError as ex:
        sys.exit(f"Buttondown error {ex.code}: {ex.read().decode()[:500]}")


if os.environ.get("PHASE") == "send":
    send(); sys.exit(0)

state = json.load(open(STATE)) if os.path.exists(STATE) else {}
if not test and state.get("last") == today.isoformat():
    print("already sent today"); sys.exit(0)

parts = []
# 1. episode
video = None
try:
    xml = urllib.request.urlopen(urllib.request.Request(f"https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL}", headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read()
    ns = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}
    e = ET.fromstring(xml).find("a:entry", ns)
    if e is not None and day(e.find("a:published", ns).text) and day(e.find("a:published", ns).text) > week_ago:
        vid = e.find("yt:videoId", ns).text
        video = {"title": e.find("a:title", ns).text, "url": f"https://www.youtube.com/watch?v={vid}", "thumb": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg"}
except Exception as ex:
    print("YouTube feed unavailable:", ex)
if video:
    parts.append(f"## 📺 This week's episode\n\n[![{video['title']}]({video['thumb']})]({video['url']})\n\n**[{video['title']}]({video['url']})**")

# 2. news of the week
news = []
for p in files("news"):
    try: n = json.load(open(p, encoding="utf-8"))
    except Exception: continue
    d = day(n.get("date"))
    if d and week_ago < d <= today:
        news.append((d, n, os.path.basename(p)[:-5]))
news.sort(key=lambda x: x[0], reverse=True)
if news:
    parts.append("## 📰 The news of the week\n\n" + "\n\n".join(f"**{n['title']}**  \n{n.get('text', '')} [Read more]({n['link'] if n.get('link', '').startswith('http') else SITE + '/n/' + nid})" for _, n, nid in news))

# 3. articles
arts = []
for p in files("articles"):
    m = front(open(p, encoding="utf-8").read())
    d = day(m.get("date"))
    if d and week_ago < d <= today:
        arts.append((d, m, os.path.basename(p)[:-3]))
if arts:
    parts.append("## ✍️ New articles\n\n" + "\n".join(f"- **[{m.get('title', aid)}]({SITE}/p/{aid})**: {m.get('summary', '')}" for _, m, aid in sorted(arts, key=lambda x: x[0], reverse=True)))

# 4. map of the week (this week's Monday)
monday = today - datetime.timedelta(days=today.weekday())
mp = f"data/maps/{monday.isoformat()}.json"
if os.path.exists(mp):
    m = json.load(open(mp, encoding="utf-8"))
    if m.get("title"):
        parts.append(f"## 🎵 Map of the week\n\n**{m.get('artist', '')} - {m['title']}** [{m.get('difficulty', '')}] · {m.get('stars', '')}★, mapped by {m.get('mapper', '')}  \n[Play it on osu!]({m['link']}) · [All maps of the week]({SITE}/maps)")

# 5. upcoming events (next 14 days, or ongoing)
evs = []
for p in files("events"):
    try: e = json.load(open(p, encoding="utf-8"))
    except Exception: continue
    s, en = day(e.get("start") or e.get("date")), day(e.get("end")) or day(e.get("start") or e.get("date"))
    if s and en and en >= today and s <= today + datetime.timedelta(days=14):
        evs.append((s, en, e, os.path.basename(p)[:-5]))
if evs:
    parts.append("## 📅 Events\n\n" + "\n".join(f"- **[{e['title']}]({SITE}/e/{eid})**: {'ongoing, until ' + en.strftime('%d %B') if s <= today else 'from ' + s.strftime('%d %B')}" for s, en, e, eid in sorted(evs, key=lambda x: x[0])))

if not (video or news or arts):
    print("nothing new this week: no newsletter"); sys.exit(0)

parts.append(f"---\n\nSee everything on **[osu-news.com]({SITE})** · [Discord](https://discord.gg/7Cp25stnEK) · [YouTube](https://www.youtube.com/@Osu_News)  \nSaw something in the community? [Send us a news]({SITE}/submit).")
subject = f"Osu_News · the week of {monday.strftime('%d %B %Y').lstrip('0')}" + (f": {news[0][1]['title']}" if news else "")
json.dump({"subject": subject[:150], "body": "\n\n".join(parts)}, open(OUT, "w"), ensure_ascii=False)
print("prepared:", subject)
if not test:
    json.dump({"last": today.isoformat()}, open(STATE, "w")); open(STATE, "a").write("\n")
