"""Every Monday: a summary of the week's visits (GoatCounter) in the team's private Discord channel.
Secrets: GOATCOUNTER_TOKEN (API key, read statistics), DISCORD_WEBHOOK_TEAM. The site code is read from site.js."""
import datetime, json, os, re, sys, time, urllib.error, urllib.request

code = re.search(r'goatcounter:\s*"([^"]*)"', open("assets/js/site.js", encoding="utf-8").read())
code = code and code.group(1)
token, hook = os.environ.get("GOATCOUNTER_TOKEN"), os.environ.get("DISCORD_WEBHOOK_TEAM")
if not code or not token or not hook:
    sys.exit("Missing goatcounter code in site.js, GOATCOUNTER_TOKEN or DISCORD_WEBHOOK_TEAM.")
base = f"https://{code}.goatcounter.com/api/v0/"


def gc(path, **q):
    url = base + path + "?" + "&".join(f"{k}={v}" for k, v in q.items())
    for _ in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"Authorization": "Bearer " + token, "Accept": "application/json"}), timeout=30) as r:
                time.sleep(1)
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise
            time.sleep(int(e.headers.get("X-Rate-Limit-Reset") or 5) + 1)
    raise RuntimeError("GoatCounter rate limit")


iso = lambda d: d.strftime("%Y-%m-%dT%H:00:00Z")
now = datetime.datetime.now(datetime.timezone.utc).replace(minute=0, second=0, microsecond=0)
week, prev = now - datetime.timedelta(days=7), now - datetime.timedelta(days=14)
cur = gc("stats/total", start=iso(week), end=iso(now))
old = gc("stats/total", start=iso(prev), end=iso(week))
hits = gc("stats/hits", start=iso(week), end=iso(now), limit=50).get("hits") or []
pages = [h for h in hits if not h.get("event")][:5]
clicks = [h for h in hits if h.get("event")][:5]
v, p = cur.get("total", 0), old.get("total", 0)
trend = "" if not p else (f" ({'+' if v >= p else ''}{round((v - p) * 100 / p)} % vs last week)")
fmt = lambda rows: "\n".join(f"{i}. `{h['path']}` · {h.get('count', 0)}" for i, h in enumerate(rows, 1)) or "No data yet."
embed = {"title": "📊 Osu_News · weekly stats", "url": f"https://{code}.goatcounter.com", "color": 0x66CCFF,
         "description": f"**{v}** page views this week{trend}\n**{cur.get('total_events', 0)}** link clicks",
         "fields": [{"name": "Top pages", "value": fmt(pages)[:1000]}, {"name": "Most clicked links", "value": fmt(clicks)[:1000]}],
         "footer": {"text": f"{week:%d %b} - {now:%d %b %Y}"}}
req = urllib.request.Request(hook, data=json.dumps({"embeds": [embed]}).encode(), headers={"Content-Type": "application/json", "User-Agent": "DiscordBot (https://osu-news.com, 1.0)"})
urllib.request.urlopen(req, timeout=20)
print("posted:", embed["description"])
