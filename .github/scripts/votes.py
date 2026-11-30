"""Community vote for the map of the week, as a Discord poll.

votes/<monday>.json is created from the admin panel: {"week", "candidates": [{"link"}], "days", "pending": true}.
1. fills each candidate with the osu! API v2 (title, artist, mapper, difficulty, stars, cover);
2. posts the poll on Discord (webhook of the map-of-the-week channel), once;
3. reads the vote counts from Discord until the poll is closed, so the site can show them.
Secrets: OSU_CLIENT_ID, OSU_CLIENT_SECRET, DISCORD_WEBHOOK_MAPS.
"""
import datetime, glob, json, os, re, sys, urllib.request

SITE = "https://osu-news.com"
UA = "Osu_News votes (https://osu-news.com)"
MODES = {"osu": "osu!", "taiko": "osu!taiko", "fruits": "osu!catch", "mania": "osu!mania"}
HOOK = os.environ.get("DISCORD_WEBHOOK_MAPS", "")


def http(url, data=None, headers=None, method=None):
    body = json.dumps(data).encode() if data is not None else None
    h = {"User-Agent": UA, "Accept": "application/json", **({"Content-Type": "application/json"} if body else {}), **(headers or {})}
    with urllib.request.urlopen(urllib.request.Request(url, data=body, headers=h, method=method), timeout=30) as r:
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


def details(link):
    m = re.search(r"#\w+/(\d+)", link) or re.search(r"/(?:beatmaps|b)/(\d+)", link)
    if m:
        b = osu(f"beatmaps/{m.group(1)}"); s = b["beatmapset"]
    else:
        m = re.search(r"/(?:beatmapsets|s)/(\d+)", link)
        if not m:
            raise ValueError("not an osu! beatmap link: " + link)
        s = osu(f"beatmapsets/{m.group(1)}")
        b = max(s.get("beatmaps") or [], key=lambda x: x.get("difficulty_rating", 0))
    owners = [o.get("username") for o in (b.get("owners") or []) if o.get("username")]
    covers = s.get("covers") or {}
    return {"link": f"https://osu.ppy.sh/beatmapsets/{s['id']}#{b.get('mode', 'osu')}/{b['id']}", "title": s.get("title", ""), "artist": s.get("artist", ""),
            "mapper": ", ".join(owners) if owners else s.get("creator", ""), "difficulty": b.get("version", ""),
            "stars": round(float(b.get("difficulty_rating", 0)), 2), "mode": MODES.get(b.get("mode"), b.get("mode", "")),
            "image": covers.get("cover@2x") or covers.get("cover") or ""}


def short(c):
    t = f"{c['artist']} - {c['title']}"
    return t if len(t) <= 55 else t[:54] + "…"   # Discord: 55 characters max per answer


def post_poll(v):
    week = datetime.date.fromisoformat(v["week"]).strftime("%d %B %Y")
    lines = [f"**{i}.** [{c['artist']} - {c['title']}]({c['link']}) [{c['difficulty']}] · mapped by {c['mapper']} · ★ {c['stars']}" for i, c in enumerate(v["candidates"], 1)]
    content = f"🗳️ **Vote for the map of the week!** The winner will be presented in the episode of {week}.\n\n" + "\n".join(lines)
    if v.get("note"):
        content += "\n\n" + v["note"]
    payload = {"content": content[:1990], "allowed_mentions": {"parse": []},
               "poll": {"question": {"text": (v.get("question") or f"Map of the week · episode of {week}")[:300]},
                        "answers": [{"poll_media": {"text": short(c)}} for c in v["candidates"]],
                        "duration": max(1, min(int(v.get("days", 3)) * 24, 768)), "allow_multiselect": False}}
    msg = http(HOOK + ("&" if "?" in HOOK else "?") + "wait=true", payload, {"User-Agent": "DiscordBot (https://osu-news.com, 1.0)"})
    v["discord"] = {"message_id": msg["id"], "channel_id": msg.get("channel_id")}
    exp = (msg.get("poll") or {}).get("expiry")
    v["ends_at"] = exp or (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=int(v.get("days", 3)))).isoformat()


def update_results(v):
    msg = http(f"{HOOK.split('?')[0]}/messages/{v['discord']['message_id']}", headers={"User-Agent": "DiscordBot (https://osu-news.com, 1.0)"})
    poll = msg.get("poll") or {}
    res = poll.get("results") or {}
    counts = {a.get("id"): a.get("count", 0) for a in res.get("answer_counts") or []}
    answers = poll.get("answers") or []
    for i, c in enumerate(v["candidates"]):
        aid = answers[i].get("answer_id") if i < len(answers) else i + 1
        c["votes"] = counts.get(aid, 0)
    v["total_votes"] = sum(c["votes"] for c in v["candidates"])
    v["closed"] = bool(res.get("is_finalized"))
    if v["closed"] and v["total_votes"]:
        best = max(c["votes"] for c in v["candidates"])
        v["winner"] = [i for i, c in enumerate(v["candidates"]) if c["votes"] == best][0]


now = datetime.datetime.now(datetime.timezone.utc)
changed = False
for path in sorted(glob.glob("data/votes/*.json")):
    if path.endswith("index.json"):
        continue
    with open(path, encoding="utf-8") as f:
        v = json.load(f)
    before = json.dumps(v, sort_keys=True)
    try:
        if v.get("pending"):
            v["candidates"] = [details(c["link"]) for c in v["candidates"]]
            v.pop("pending", None); v.pop("error", None)
            print("filled", path)
        if not HOOK:
            print("DISCORD_WEBHOOK_MAPS not set")
        elif not v.get("discord") and not v.get("error"):
            post_poll(v)
            print("poll posted", path)
        elif v.get("discord") and not v.get("closed") and now < datetime.datetime.fromisoformat(v.get("ends_at", now.isoformat()).replace("Z", "+00:00")) + datetime.timedelta(days=2):
            update_results(v)
            print("results", path, [c.get("votes") for c in v["candidates"]], "closed" if v.get("closed") else "open")
    except Exception as e:
        v["error"] = str(e)[:300]
        print("error", path, e)
    if json.dumps(v, sort_keys=True) != before:
        changed = True
        with open(path, "w", encoding="utf-8") as f:
            json.dump(v, f, indent=2, ensure_ascii=False)
            f.write("\n")

with open(os.environ.get("GITHUB_OUTPUT", os.devnull), "a") as f:
    f.write(f"changed={'true' if changed else 'false'}\n")
