"""calendar.ics: the subscription feed of the calendar page (osu-news.com/calendar.ics).
Same dates as calendar.html: tournament play days and sign-up deadlines (from each event's "## Schedule" table),
contests, Osu News episodes, the Project Loved vote deadline and data/calendar-extra.json. No secret needed."""
import datetime as dt, glob, json, re
from _osu import load

SITE = "https://osu-news.com"
MON = {m: i for i, m in enumerate(["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"], 1)}
FIRST_EPISODE = dt.datetime(2026, 12, 14, 16, 0, tzinfo=dt.timezone.utc)
DATE_RE = re.compile(r"(\d{1,2})(?:\s*([A-Za-z]{3,9}))?\s*(?:[–\-]|to)\s*(\d{1,2})\s+([A-Za-z]{3,9})\.?(?:\s+(\d{4}))?|(\d{1,2})\s+([A-Za-z]{3,9})\.?(?:\s+(\d{4}))?")


def dates(txt, ydef):
    out = []
    for m in DATE_RE.finditer(re.sub(r"\([^)]*\)", " ", txt)):
        try:
            if m.group(1):
                mb = MON.get(m.group(4)[:3].lower()); ma = MON.get((m.group(2) or m.group(4))[:3].lower())
                if not mb or not ma:
                    continue
                yb = int(m.group(5) or ydef); ya = yb - 1 if ma > mb else yb
                out.append((dt.date(ya, ma, int(m.group(1))), dt.date(yb, mb, int(m.group(3)))))
            else:
                mo = MON.get(m.group(7)[:3].lower())
                if not mo:
                    continue
                d = dt.date(int(m.group(8) or ydef), mo, int(m.group(6))); out.append((d, d))
        except ValueError:
            continue
    return out


def schedule(details):
    i = re.search(r"^#{1,3}\s*schedule\b", details or "", re.I | re.M)
    rows = []
    if not i:
        return rows
    for row in details[i.start():].split("\n")[1:]:
        if re.match(r"^#{1,3}\s", row):
            break
        c = [x.strip() for x in row.split("|") if x.strip()]
        if len(c) < 2 or re.fullmatch(r"-+", c[1]) or c[1].lower() == "date":
            continue
        rows.append((c[0].replace("**", ""), " ".join(c[1:])))
    return rows


def short(t):
    return re.sub(r"\s+\d{4}$", "", t or "")


def items():
    out = []
    for f in sorted(glob.glob("data/events/*.json")):
        if f.endswith("index.json"):
            continue
        e = load(f, {}); eid = f.split("/")[-1][:-5]
        start = e.get("start") or e.get("date") or ""
        if not start:
            continue
        cats = [c if isinstance(c, str) else c.get("name", "") for c in e.get("categories", [])] + ([e["type"]] if e.get("type") else [])
        contest = any(re.search(r"contest|art|fanart|mapping", c, re.I) for c in cats) and not any(re.search("tournament", c, re.I) for c in cats)
        link = f"{SITE}/event?id={eid}"; used = False
        for stage, cell in schedule(e.get("details", "")):
            ds = dates(cell, int(start[:4]))
            if not ds:
                continue
            used = True
            if re.search(r"regist|sign.?up|applica", stage, re.I):
                out.append((ds[-1][1], None, f"{short(e.get('title'))}: {stage} close", link)); continue
            if re.search(r"screening|mappool|recruit", stage, re.I):
                continue
            for a, b in ds:
                if a <= b and (b - a).days <= 14:
                    out.append((a, b if b > a else None, f"{short(e.get('title'))}: {stage}", link))
        if not used or contest:
            end = e.get("end") if e.get("end", "") > start else None
            if end:   # long events: first and last day only
                out.append((dt.date.fromisoformat(start), None, f"{e.get('title', '')} starts", link))
                out.append((dt.date.fromisoformat(end), None, f"{e.get('title', '')} {'closes' if contest else 'ends'}", link))
            else:
                out.append((dt.date.fromisoformat(start), None, e.get("title", ""), link))
    now = dt.datetime.now(dt.timezone.utc)
    t, n = FIRST_EPISODE, 1
    extra = {x["date"]: x for x in (load("data/calendar-extra.json", []) or []) if isinstance(x, dict) and x.get("kind") == "episode"}
    while t < now + dt.timedelta(days=120):
        title = extra.get(t.date().isoformat(), {}).get("title") or f"Osu News #{n} + Map of the Week"
        out.append((t, None, title, f"{SITE}/episodes")); t += dt.timedelta(days=7); n += 1
    lv = load("data/loved/current.json", {}) or {}
    if lv.get("ends"):
        out.append((dt.datetime.fromisoformat(lv["ends"].replace("Z", "+00:00")), None, f"{lv.get('title', 'Project Loved')}: voting closes", f"{SITE}/loved"))
    for x in load("data/calendar-extra.json", []) or []:
        if isinstance(x, dict) and x.get("kind") != "episode" and re.fullmatch(r"\d{4}-\d{2}-\d{2}", x.get("date", "")) and x.get("title"):
            out.append((dt.date.fromisoformat(x["date"]), dt.date.fromisoformat(x["end"]) if x.get("end") else None, x["title"], x.get("url") or SITE + "/calendar"))
    return out


def esc(s):
    return str(s).replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace("\n", "\\n")


def fold(line):
    b = line.encode("utf-8"); parts = []
    while len(b) > 74:
        cut = 74
        while (b[cut] & 0xC0) == 0x80:
            cut -= 1
        parts.append(b[:cut].decode()); b = b[cut:]
    parts.append(b.decode())
    return "\r\n ".join(parts)


def main():
    stamp = dt.datetime.now(dt.timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Osu_News//Calendar//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
         "X-WR-CALNAME:osu! calendar (Osu_News)", "X-WR-CALDESC:osu! tournaments, contests, Project Loved votes and Osu News episodes. osu-news.com/calendar",
         "REFRESH-INTERVAL;VALUE=DURATION:P1D", "X-PUBLISHED-TTL:P1D"]
    seen = set()
    for a, b, title, link in items():
        uid = re.sub(r"[^a-z0-9]+", "-", f"{a}-{title}".lower()).strip("-")[:90] + "@osu-news.com"
        if uid in seen:
            continue
        seen.add(uid)
        L += ["BEGIN:VEVENT", "UID:" + uid, "DTSTAMP:" + stamp]
        if isinstance(a, dt.datetime):
            L += ["DTSTART:" + a.strftime("%Y%m%dT%H%M%SZ"), "DTEND:" + (a + dt.timedelta(minutes=30)).strftime("%Y%m%dT%H%M%SZ")]
        else:
            L += ["DTSTART;VALUE=DATE:" + a.strftime("%Y%m%d"), "DTEND;VALUE=DATE:" + ((b or a) + dt.timedelta(days=1)).strftime("%Y%m%d")]
        L += [fold("SUMMARY:" + esc(title)), fold("URL:" + link), fold("DESCRIPTION:" + esc(f"{title} - {link}")), "END:VEVENT"]
    L.append("END:VCALENDAR")
    txt = "\r\n".join(L) + "\r\n"
    try:
        old = open("calendar.ics", encoding="utf-8", newline="").read()
        if re.sub(r"DTSTAMP:\S+", "", old) == re.sub(r"DTSTAMP:\S+", "", txt):
            return False
    except FileNotFoundError:
        pass
    open("calendar.ics", "w", encoding="utf-8", newline="").write(txt)
    return True


if __name__ == "__main__":
    print("changed" if main() else "no change")
