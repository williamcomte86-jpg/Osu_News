"""Discord reminders for events (webhook of the announcements channel):
- the day an event starts: "starts today";
- the day before it ends: "last day tomorrow" (for a contest: last chance to submit).
Each reminder is sent once: the event file keeps "reminded": {"start": true, "end": true}.
Secret: DISCORD_WEBHOOK_ANNOUNCEMENTS.
"""
import datetime, glob, json, os, sys, urllib.request
sys.path.insert(0, os.path.dirname(__file__)); import push

SITE = "https://osu-news.com"
HOOK = os.environ.get("DISCORD_WEBHOOK_ANNOUNCEMENTS", "")
today = datetime.datetime.now(datetime.timezone.utc).date()


def post(payload):
    req = urllib.request.Request(HOOK, data=json.dumps(payload).encode(), headers={"Content-Type": "application/json", "User-Agent": "DiscordBot (https://osu-news.com, 1.0)"})
    urllib.request.urlopen(req, timeout=20)


def absolute(p):
    return p if not p or p.startswith("http") else f"{SITE}/{p.lstrip('/')}"


def is_contest(e):
    names = " ".join([e.get("type", "")] + [c if isinstance(c, str) else c.get("name", "") for c in e.get("categories") or []]).lower()
    return any(w in names for w in ("contest", "drawing", "fanart", "art", "mapping"))


if os.environ.get("PHASE") == "post":   # 2nd step, after the "reminded" marks were saved: no duplicate possible
    for item in json.load(open("/tmp/reminders.json")):
        try:
            post(item["payload"]); print("posted", item["path"])
        except Exception as ex:
            print("Discord error", item["path"], ex)
        if item.get("push"):
            push.send(*item["push"])
    raise SystemExit(0)

changed = []
for path in sorted(glob.glob("data/events/*.json")):
    if path.endswith("index.json"):
        continue
    with open(path, encoding="utf-8") as f:
        e = json.load(f)
    eid = os.path.basename(path)[:-5]
    try:
        start = datetime.date.fromisoformat(e.get("start") or e.get("date"))
        end = datetime.date.fromisoformat(e["end"]) if e.get("end") else start
    except Exception:
        continue
    rem = e.get("reminded") or {}
    msg = None
    if start == today and not rem.get("start"):
        kind = "start"
        msg = f"🏁 **{e['title']}** starts today!" + (f" ({e['time']} GMT)" if e.get("time") else "")
    elif end > start and end - today == datetime.timedelta(days=1) and not rem.get("end"):
        kind = "end"
        msg = f"⏰ **Last day tomorrow** for **{e['title']}**!" + (" Don't forget to submit your entry." if is_contest(e) else "")
    if not msg:
        continue
    if not HOOK:
        print("DISCORD_WEBHOOK_ANNOUNCEMENTS not set"); break
    embed = {"title": e["title"], "url": f"{SITE}/event?id={eid}", "description": (e.get("description") or "")[:500], "color": 0xFF66AA, "footer": {"text": "Osu_News · Events"}}
    if e.get("image"):
        embed["image"] = {"url": absolute(e["image"])}
    rem[kind] = True
    e["reminded"] = rem
    with open(path, "w", encoding="utf-8") as f:    # saved first: the workflow commits it before posting
        json.dump(e, f, indent=2, ensure_ascii=False); f.write("\n")
    note = ("Starts today" + (f" at {e['time']} GMT" if e.get("time") else "")) if kind == "start" else ("Last day tomorrow" + (": send your entry!" if is_contest(e) else ""))
    changed.append({"path": path, "payload": {"content": msg, "embeds": [embed], "allowed_mentions": {"parse": []}},
                    "push": [e["title"], note, f"{SITE}/event?id={eid}", absolute(e["image"]) if e.get("image") else None]})
    print("reminder", kind, path)

json.dump(changed, open("/tmp/reminders.json", "w"))
with open(os.environ.get("GITHUB_OUTPUT", os.devnull), "a") as f:
    f.write(f"changed={'true' if changed else 'false'}\n")
