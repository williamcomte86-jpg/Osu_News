"""Guess the map (guess.html): keeps data/guess/pool.json.
 - "maps": the most played ranked osu! maps (id -> artist, title, creator, year)
 - "schedule": the answer of each day, from "start" (day 1 = start). Days already in the list never change;
   the script only adds new days so there are always 60 days ahead.
Secrets: OSU_CLIENT_ID, OSU_CLIENT_SECRET."""
import datetime as dt, random, re
from _osu import osu, save, load

OUT = "data/guess/pool.json"
POOL_SIZE = 500
AHEAD = 60


def most_played():
    """Tries the API "plays" sort; if the API ignores it, reads every ranked osu! map and sorts here."""
    got, cursor = [], None
    for _ in range(12):
        j = osu("beatmapsets/search?m=0&s=ranked&sort=plays_desc" + (f"&cursor_string={cursor}" if cursor else ""))
        got += j.get("beatmapsets", [])
        cursor = j.get("cursor_string")
        if not cursor:
            break
    plays = [s.get("play_count", 0) for s in got]
    if plays and plays == sorted(plays, reverse=True):
        return got[:POOL_SIZE]
    print("The API did not sort by plays: reading all ranked maps (slow, once a month).")
    got, cursor = [], None
    for _ in range(2000):
        j = osu("beatmapsets/search?m=0&s=ranked" + (f"&cursor_string={cursor}" if cursor else ""))
        got += j.get("beatmapsets", [])
        cursor = j.get("cursor_string")
        if not cursor:
            break
    return sorted(got, key=lambda s: s.get("play_count", 0), reverse=True)[:POOL_SIZE]


def main():
    data = load(OUT, {"start": "", "maps": {}, "schedule": []})
    today = dt.datetime.now(dt.timezone.utc).date()
    if not data["start"]:
        data["start"] = today.isoformat()
    day = (today - dt.date.fromisoformat(data["start"])).days
    refresh = not data["maps"] or today.day <= 7 and today.weekday() == 0   # first Monday of the month
    if refresh:
        key = lambda t: re.sub(r"[^a-z0-9]+", " ", re.sub(r"\(.*?\)|\[.*?\]|~.*?~|-tv.*", "", t.lower())).strip()
        seen = {key(m[1]) for m in data["maps"].values()}
        for s in most_played():   # one map per song: the same song mapped twice would have two right answers
            if key(s.get("title", "")) in seen:
                continue
            seen.add(key(s.get("title", "")))
            data["maps"][str(s["id"])] = [s.get("artist", ""), s.get("title", ""), s.get("creator", ""), (s.get("ranked_date") or "")[:4]]
    used = set(data["schedule"])
    left = [int(k) for k in data["maps"] if int(k) not in used] or [int(k) for k in data["maps"]]
    rnd = random.Random(len(data["schedule"]) * 7919 + 17)
    while len(data["schedule"]) < day + AHEAD and left:
        data["schedule"].append(left.pop(rnd.randrange(len(left))))
        if not left:
            left = [int(k) for k in data["maps"] if int(k) not in set(data["schedule"][-200:])]
    return save(OUT, data)


if __name__ == "__main__":
    print("changed" if main() else "no change")
