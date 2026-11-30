"""Map of the week: fills maps/*.json from the osu! API v2 and announces the map on Discord.

A moderator only adds {"date", "link", "note"} from the admin panel. This script:
1. completes every file still marked "pending" with the beatmap details (osu! API v2, client credentials);
2. posts the map on Discord (once), when its episode is released (Monday, release hour GMT).
Secrets: OSU_CLIENT_ID, OSU_CLIENT_SECRET, DISCORD_WEBHOOK_MAPS.
"""
import datetime, glob, json, os, re, sys, urllib.request

SITE = "https://osu-news.com"
UA = {"User-Agent": "Osu_News map of the week (https://osu-news.com)"}
RELEASE_HOUR = int(os.environ.get("RELEASE_HOUR_GMT", "16"))
MODES = {"osu": "osu!", "taiko": "osu!taiko", "fruits": "osu!catch", "mania": "osu!mania"}


def http(url, data=None, headers=None):
    body = json.dumps(data).encode() if data is not None else None
    h = {**UA, "Accept": "application/json", **({"Content-Type": "application/json"} if body else {}), **(headers or {})}
    with urllib.request.urlopen(urllib.request.Request(url, data=body, headers=h), timeout=30) as r:
        raw = r.read()
        return json.loads(raw) if raw else None


_token = None
def osu(path):
    global _token
    if _token is None:
        cid, sec = os.environ.get("OSU_CLIENT_ID"), os.environ.get("OSU_CLIENT_SECRET")
        if not cid or not sec:
            sys.exit("Missing OSU_CLIENT_ID / OSU_CLIENT_SECRET secrets.")
        _token = http("https://osu.ppy.sh/oauth/token", {"client_id": int(cid), "client_secret": sec, "grant_type": "client_credentials", "scope": "public"})["access_token"]
    return http("https://osu.ppy.sh/api/v2/" + path, headers={"Authorization": "Bearer " + _token})


def parse(link):
    """Returns (beatmap_id, beatmapset_id) from any usual osu! link."""
    m = re.search(r"#\w+/(\d+)", link) or re.search(r"/(?:beatmaps|b)/(\d+)", link)
    if m:
        return int(m.group(1)), None
    m = re.search(r"/(?:beatmapsets|s)/(\d+)", link)
    if m:
        return None, int(m.group(1))
    raise ValueError("not an osu! beatmap link: " + link)


def fill(data):
    bid, sid = parse(data["link"])
    if bid:
        b = osu(f"beatmaps/{bid}")
        s = b["beatmapset"]
    else:
        s = osu(f"beatmapsets/{sid}")
        b = max(s.get("beatmaps") or [], key=lambda x: x.get("difficulty_rating", 0))  # no difficulty in the link: hardest one
    owners = [o.get("username") for o in (b.get("owners") or []) if o.get("username")]
    covers = s.get("covers") or {}
    data.update({
        "title": s.get("title", ""), "artist": s.get("artist", ""),
        "mapper": ", ".join(owners) if owners else s.get("creator", ""),
        "difficulty": b.get("version", ""), "stars": round(float(b.get("difficulty_rating", 0)), 2),
        "mode": MODES.get(b.get("mode"), b.get("mode", "")),
        "image": covers.get("cover@2x") or covers.get("cover") or f"https://assets.ppy.sh/beatmaps/{s['id']}/covers/cover.jpg",
        "background": f"https://assets.ppy.sh/beatmaps/{s['id']}/covers/raw.jpg",  # full background; the site falls back to "image" if missing
        "link": f"https://osu.ppy.sh/beatmapsets/{s['id']}#{b.get('mode', 'osu')}/{b['id']}",
    })
    data.pop("pending", None)
    data.pop("error", None)


def announce(data):
    hook = os.environ.get("DISCORD_WEBHOOK_MAPS")
    if not hook:
        print("DISCORD_WEBHOOK_MAPS not set, no Discord message")
        return True
    desc = f"**{data['artist']} - {data['title']}** [{data['difficulty']}]\nMapped by **{data['mapper']}** · ★ {data['stars']} · {data['mode']}"
    if data.get("note"):
        desc += "\n\n" + data["note"]
    desc += f"\n\n[View on osu!]({data['link']}) · [All maps]({SITE}/maps)"
    embed = {"title": "Map of the week · " + datetime.date.fromisoformat(data["date"]).strftime("%d %B %Y"), "url": data["link"],
             "description": desc[:4000], "color": 0xFF66AA, "image": {"url": data["image"]}, "footer": {"text": "Osu_News"}}
    try:
        http(hook, {"embeds": [embed]}, {"User-Agent": "DiscordBot (https://osu-news.com, 1.0)"})
        return True
    except Exception as e:
        print("Discord error:", e)
        return False


now = datetime.datetime.now(datetime.timezone.utc)
PHASE = os.environ.get("PHASE", "prepare")

if PHASE == "announce":
    # 2nd step, only after the "announced" marks were saved in the repository: no duplicate message possible
    todo = json.load(open("/tmp/to_announce.json")) if os.path.exists("/tmp/to_announce.json") else []
    for path in todo:
        data = json.load(open(path, encoding="utf-8"))
        print("announced" if announce(data) else "could not announce", path)
    sys.exit(0)

changed, to_announce = False, []
for path in sorted(glob.glob("maps/*.json")):
    if path.endswith("index.json"):
        continue
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    if data.get("pending") or not data.get("title"):
        try:
            fill(data)
            changed = True
            print("filled", path, "->", data["artist"], "-", data["title"])
        except Exception as e:
            data["error"] = str(e)[:200]
            changed = True
            print("could not fill", path, e)
    try:
        day = datetime.date.fromisoformat(data["date"])
    except Exception:
        day = None
    # announce once, when its episode is out (Monday at the release hour), or later that week if it was added late
    release = datetime.datetime.combine(day, datetime.time(RELEASE_HOUR), datetime.timezone.utc) if day else None
    if release and not data.get("pending") and not data.get("error") and data.get("title") and not data.get("announced") \
            and release <= now < release + datetime.timedelta(days=7):
        data["announced"] = True  # saved to the repo BEFORE the Discord message is sent
        to_announce.append(path)
        changed = True
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")

with open("/tmp/to_announce.json", "w") as f:
    json.dump(to_announce, f)
with open(os.environ.get("GITHUB_OUTPUT", os.devnull), "a") as f:
    f.write(f"changed={'true' if changed else 'false'}\n")
print("to announce:", to_announce)