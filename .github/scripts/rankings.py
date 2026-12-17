"""Weekly osu! rankings for the site (rankings page) and a summary for the team (episode prep).

Writes data/rankings/<YYYY-MM-DD>.json and data/rankings/index.json:
- top 50 performance ranking (osu! standard), global and per country, with the change since last week;
- biggest climbers of the global top 200;
- top plays of the week (best scores set in the last 7 days by the global top 50).
PHASE=post (2nd step, after the files were saved): posts the summary on the team Discord channel.
Secrets: OSU_CLIENT_ID, OSU_CLIENT_SECRET, DISCORD_WEBHOOK_TEAM (optional).
"""
import datetime, json, os, sys, time, urllib.request

SITE = "https://osu-news.com"
DIR = "data/rankings"
UA = {"User-Agent": "Osu_News rankings (https://osu-news.com)"}
COUNTRIES = [c.strip().upper() for c in os.environ.get("COUNTRIES", "US,FR,DE,JP,KR,PL,GB,CA,BR,AU,RU,CN").split(",") if c.strip()]
KEEP = 26  # weeks of history kept in the repository
SUMMARY = "/tmp/rankings_summary.json"


def http(url, data=None, headers=None):
    body = json.dumps(data).encode() if data is not None else None
    h = {**UA, "Accept": "application/json", **({"Content-Type": "application/json"} if body else {}), **(headers or {})}
    with urllib.request.urlopen(urllib.request.Request(url, data=body, headers=h), timeout=30) as r:
        raw = r.read()
        return json.loads(raw) if raw else None


if os.environ.get("PHASE") == "post":
    hook = os.environ.get("DISCORD_WEBHOOK_TEAM")
    if not hook or not os.path.exists(SUMMARY):
        print("nothing to post (no DISCORD_WEBHOOK_TEAM secret or no summary)"); sys.exit(0)
    try:
        http(hook, json.load(open(SUMMARY)), {"User-Agent": "DiscordBot (https://osu-news.com, 1.0)"}); print("summary posted")
    except Exception as ex:
        print("Discord error:", ex)
    sys.exit(0)

_token = None
def osu(path):
    global _token
    if _token is None:
        cid, sec = os.environ.get("OSU_CLIENT_ID"), os.environ.get("OSU_CLIENT_SECRET")
        if not cid or not sec:
            sys.exit("Missing OSU_CLIENT_ID / OSU_CLIENT_SECRET secrets.")
        _token = http("https://osu.ppy.sh/oauth/token", {"client_id": int(cid), "client_secret": sec, "grant_type": "client_credentials", "scope": "public"})["access_token"]
    time.sleep(1)  # stay far below the API rate limit
    return http("https://osu.ppy.sh/api/v2/" + path, headers={"Authorization": "Bearer " + _token})


def ranking(country=None, pages=1):
    out = []
    for page in range(1, pages + 1):
        q = f"rankings/osu/performance?cursor[page]={page}" + (f"&country={country}" if country else "")
        out += osu(q).get("ranking") or []
    return out


def entry(i, s):
    u = s.get("user") or {}
    return {"r": i + 1, "id": u.get("id"), "name": u.get("username", "?"), "cc": u.get("country_code", ""), "g": s.get("global_rank"),
            "pp": round(float(s.get("pp") or 0), 1), "acc": round(float(s.get("hit_accuracy") or 0), 2), "pc": s.get("play_count")}


today = datetime.datetime.now(datetime.timezone.utc).date()
os.makedirs(DIR, exist_ok=True)
ix_path = f"{DIR}/index.json"
index = json.load(open(ix_path)) if os.path.exists(ix_path) else []
name = f"{today.isoformat()}.json"
prev = None
for n in reversed(index):
    if n != name and os.path.exists(f"{DIR}/{n}"):
        prev = json.load(open(f"{DIR}/{n}")); break

g200 = [entry(i, s) for i, s in enumerate(ranking(pages=4))]
lists = {"global": g200[:50]}
for c in COUNTRIES:
    try:
        lists[c] = [entry(i, s) for i, s in enumerate(ranking(c)[:50])]
    except Exception as ex:
        print("country", c, "failed:", ex)

# change since last week
if prev:
    for k, lst in lists.items():
        before = {p["id"]: p["r"] for p in (prev.get("lists") or {}).get(k, [])}
        for p in lst:
            if p["id"] in before: p["d"] = before[p["id"]] - p["r"]
            else: p["new"] = True
climbers = []
if prev and prev.get("g200"):
    before = {i: (r, pp) for i, r, pp in prev["g200"]}
    for p in g200:
        if p["id"] in before and before[p["id"]][0] > p["r"]:
            climbers.append({"id": p["id"], "name": p["name"], "cc": p["cc"], "from": before[p["id"]][0], "to": p["r"], "gain": round(p["pp"] - before[p["id"]][1], 1)})
    climbers.sort(key=lambda c: (c["from"] - c["to"], c["gain"]), reverse=True)
    climbers = climbers[:8]

# top plays of the week
since = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=7)
plays = []
for p in g200[:50]:
    try:
        scores = osu(f"users/{p['id']}/scores/best?mode=osu&limit=20") or []
    except Exception as ex:
        print("scores failed for", p["name"], ex); continue
    for s in scores:
        when = s.get("ended_at") or s.get("created_at")
        try:
            t = datetime.datetime.fromisoformat(when.replace("Z", "+00:00"))
        except Exception:
            continue
        if t < since or not s.get("pp"):
            continue
        st, bm, bs = s.get("statistics") or {}, s.get("beatmap") or {}, s.get("beatmapset") or {}
        mods = [m if isinstance(m, str) else m.get("acronym", "") for m in s.get("mods") or []]
        mods = [m for m in mods if m and m != "CL"]  # "classic" is added automatically by lazer
        plays.append({"name": p["name"], "cc": p["cc"], "uid": p["id"], "pp": round(float(s["pp"]), 1), "acc": round(float(s.get("accuracy") or 0) * 100, 2),
                      "mods": mods, "miss": st.get("count_miss", st.get("miss", 0)) or 0, "fc": bool(s.get("perfect") or s.get("legacy_perfect") or s.get("is_perfect_combo")),
                      "title": bs.get("title", ""), "artist": bs.get("artist", ""), "version": bm.get("version", ""),
                      "url": bm.get("url") or f"https://osu.ppy.sh/b/{bm.get('id', '')}", "date": when,
                      "sid": bs.get("id") or bm.get("beatmapset_id"), "stars": round(float(bm.get("difficulty_rating") or 0), 2)})
plays.sort(key=lambda x: x["pp"], reverse=True)
plays = plays[:10]

data = {"date": today.isoformat(), "previous": prev["date"] if prev else None, "lists": lists, "climbers": climbers, "plays": plays,
        "g200": [[p["id"], p["r"], p["pp"]] for p in g200]}
with open(f"{DIR}/{name}", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, separators=(",", ":")); f.write("\n")
index = [n for n in index if n != name] + [name]
for old in index[:-KEEP]:
    try: os.remove(f"{DIR}/{old}")
    except FileNotFoundError: pass
index = index[-KEEP:]
json.dump(index, open(ix_path, "w"), indent=2); open(ix_path, "a").write("\n")
print("saved", name, {k: len(v) for k, v in lists.items()}, len(climbers), "climbers", len(plays), "plays")

# summary for the team (posted in the next step)
lines = []
if prev:
    for k, lst in lists.items():
        old1 = ((prev.get("lists") or {}).get(k) or [{}])[0].get("id")
        if lst and old1 and lst[0]["id"] != old1:
            lines.append(f"👑 New #1 {'worldwide' if k == 'global' else 'in ' + k}: **{lst[0]['name']}** ({round(lst[0]['pp'])}pp)")
fields = []
if lines: fields.append({"name": "Changes at the top", "value": "\n".join(lines)[:1000]})
if climbers: fields.append({"name": "Biggest climbers (top 200)", "value": "\n".join(f"▲{c['from'] - c['to']} **{c['name']}** ({c['cc']}) #{c['from']} → #{c['to']}, +{round(c['gain'])}pp" for c in climbers[:5])})
if plays: fields.append({"name": "Top plays of the week", "value": "\n".join(f"**{round(s['pp'])}pp** {s['name']} · {s['title']} [{s['version']}] {'+' + ''.join(s['mods']) if s['mods'] else 'NM'} · {s['acc']}%{' FC' if s['fc'] else ' · ' + str(s['miss']) + ' miss'}" for s in plays[:5])[:1000]})
top = lists["global"][:3]
desc = "Global top 3: " + " · ".join(f"#{p['r']} {p['name']} ({round(p['pp'])}pp)" for p in top)
json.dump({"content": "📊 **Weekly rankings are ready** (for the episode)", "embeds": [{"title": "osu! rankings of the week", "url": f"{SITE}/rankings", "description": desc, "color": 0xFF66AA, "fields": fields, "footer": {"text": "Osu_News · Rankings"}}], "allowed_mentions": {"parse": []}}, open(SUMMARY, "w"))
