"""Mapping hub (mapping.html): maps ranked, loved or qualified... in the last 7 days, all modes.
Writes data/mapping/week.json. Secrets: OSU_CLIENT_ID, OSU_CLIENT_SECRET (same as the map of the week)."""
import datetime as dt
from _osu import osu, save

OUT = "data/mapping/week.json"
MODES = {0: "osu", 1: "taiko", 2: "fruits", 3: "mania"}


def main():
    since = dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=7)
    sets = {}
    for m in MODES:
        cursor = None
        for _ in range(6):
            j = osu(f"beatmapsets/search?m={m}&s=ranked" + (f"&cursor_string={cursor}" if cursor else ""))
            stop = False
            for s in j.get("beatmapsets", []):
                rd = s.get("ranked_date")
                if not rd or dt.datetime.fromisoformat(rd.replace("Z", "+00:00")) < since:
                    stop = True; continue
                bms = s.get("beatmaps") or []
                stars = [b.get("difficulty_rating", 0) for b in bms] or [0]
                sets[s["id"]] = {
                    "id": s["id"], "artist": s.get("artist", ""), "title": s.get("title", ""), "creator": s.get("creator", ""),
                    "modes": sorted({b.get("mode") for b in bms if b.get("mode")}), "diffs": len(bms),
                    "stars": [round(min(stars), 2), round(max(stars), 2)], "bpm": round(s.get("bpm") or 0),
                    "length": max([b.get("total_length", 0) for b in bms] or [0]), "ranked": rd[:10], "status": s.get("status", "ranked"),
                    "favourites": s.get("favourite_count", 0), "plays": s.get("play_count", 0),
                    "fa": bool(s.get("track_id")), "storyboard": bool(s.get("storyboard")), "video": bool(s.get("video")),
                }
            cursor = j.get("cursor_string")
            if stop or not cursor:
                break
    maps = sorted(sets.values(), key=lambda x: x["ranked"], reverse=True)
    return save(OUT, {"updated": dt.date.today().isoformat(), "since": since.date().isoformat(), "maps": maps})


if __name__ == "__main__":
    print("changed" if main() else "no change")
