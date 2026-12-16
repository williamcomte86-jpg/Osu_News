"""osu! World Cup rosters for the rankings page: rank, pp and avatar of every player, refreshed every week.

Reads data/owc/<year>.json (teams and player names, edited by hand) and writes data/rankings/owc-<year>.json:
{"date", "previous", "teams": [{"cc", "players": [{"name", "id", "avatar", "rank", "crank", "pp", "prev"}]}]}
"prev" is the global rank of the previous update, used for the green/red arrows on the site.
Player ids are kept in data/rankings/owc-ids.json so that names are only looked up once.
Secrets: OSU_CLIENT_ID, OSU_CLIENT_SECRET. Optional: OWC_YEAR (default: newest data/owc file).
"""
import datetime, glob, json, os, sys, time, urllib.error, urllib.parse, urllib.request

UA = {"User-Agent": "Osu_News rankings (https://osu-news.com)"}
OUT_DIR = "data/rankings"
IDS = f"{OUT_DIR}/owc-ids.json"
API = os.environ.get("OSU_API_BASE", "https://osu.ppy.sh")  # changed only for tests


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
        _token = http(API + "/oauth/token", {"client_id": int(cid), "client_secret": sec, "grant_type": "client_credentials", "scope": "public"})["access_token"]
    for attempt in range(4):
        time.sleep(0 if os.environ.get("OSU_API_BASE") else 1)  # stay far below the API rate limit
        try:
            return http(API + "/api/v2/" + path, headers={"Authorization": "Bearer " + _token})
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            if e.code in (429, 500, 502, 503) and attempt < 3:
                time.sleep(10 * (attempt + 1)); continue
            raise


files = sorted(f for f in glob.glob("data/owc/*.json") if os.path.basename(f)[:4].isdigit())  # data/owc/2026.json, not index.json
if not files:
    sys.exit("No data/owc/<year>.json file.")
src = f"data/owc/{os.environ['OWC_YEAR']}.json" if os.environ.get("OWC_YEAR") else files[-1]
year = os.path.basename(src)[:-5]
cfg = json.load(open(src, encoding="utf-8"))
mode = cfg.get("mode", "osu")
os.makedirs(OUT_DIR, exist_ok=True)
ids = json.load(open(IDS, encoding="utf-8")) if os.path.exists(IDS) else {}
out_path = f"{OUT_DIR}/owc-{year}.json"
prev = json.load(open(out_path, encoding="utf-8")) if os.path.exists(out_path) else None
prev_rank = {}
today = datetime.datetime.now(datetime.timezone.utc).date().isoformat()
if prev:
    same_day = prev.get("date") == today  # run twice the same day: keep comparing with the previous week
    for t in prev.get("teams", []):
        for p in t.get("players", []):
            if p.get("id"):
                prev_rank[p["id"]] = p.get("prev") if same_day else p.get("rank")

# 1) names -> ids (only once per name)
names = [(t["cc"], n) for t in cfg["teams"] for n in t["players"]]
missing = [(cc, n) for cc, n in names if n.lower() not in ids]
print(f"{len(names)} players, {len(missing)} names to look up")
for cc, n in missing:
    try:
        u = osu(f"users/{urllib.parse.quote(n, safe='')}/{mode}?key=username")
    except Exception as ex:
        print("lookup failed", n, ex); continue
    if u and u.get("id"):
        ids[n.lower()] = u["id"]
        if u.get("country_code") and u["country_code"] != cc:
            print(f"note: {n} plays for {cc} but the profile says {u['country_code']}")
    else:
        print("not found:", n)
json.dump(ids, open(IDS, "w", encoding="utf-8"), ensure_ascii=False, indent=1, sort_keys=True)

# 2) stats of every known player, 50 per request
stats = {}
known = sorted({ids[n.lower()] for _, n in names if n.lower() in ids})
for i in range(0, len(known), 50):
    q = "&".join(f"ids[]={x}" for x in known[i:i + 50])
    try:
        r = osu(f"users?{q}") or {}
    except Exception as ex:
        print("batch failed", ex); continue
    for u in r.get("users", []):
        st = ((u.get("statistics_rulesets") or {}).get(mode)) or {}
        stats[u["id"]] = {"name": u.get("username"), "avatar": u.get("avatar_url"), "rank": st.get("global_rank"),
                          "crank": st.get("country_rank"), "pp": round(float(st.get("pp") or 0), 1) if st.get("pp") is not None else None}

teams = []
for t in cfg["teams"]:
    ps = []
    for n in t["players"]:
        uid = ids.get(n.lower())
        s = stats.get(uid, {})
        ps.append({"name": s.get("name") or n, "listed": n, "id": uid, "avatar": s.get("avatar"), "rank": s.get("rank"), "crank": s.get("crank"),
                   "pp": s.get("pp"), "prev": prev_rank.get(uid)})
    teams.append({"cc": t["cc"], "players": ps})
data = {"date": today, "previous": (prev.get("previous") if prev.get("date") == today else prev.get("date")) if prev else None, "year": year, "teams": teams}
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, separators=(",", ":")); f.write("\n")
print("saved", out_path, len(stats), "players with stats")
