"""Weekly check of every link on the site. Broken links are listed in the run summary and sent
to the team's private Discord channel (secret DISCORD_WEBHOOK_TEAM)."""
import glob, json, os, re, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor

FILES = glob.glob("*.html") + ["assets/js/site.js", "data/partners.json"] + glob.glob("data/news/*.json") + glob.glob("data/events/*.json") + glob.glob("data/articles/*.md") + glob.glob("data/maps/*.json")
URL = re.compile(r"https?://[\w-]+\.[^\s\"'<>()`\\\]]+")
SKIP = ("fonts.googleapis.com", "fonts.gstatic.com", "www.w3.org", "sitemaps.org", "schema.org", "discord.com/api", "gc.zgo.at", "search.yahoo.com", "goatcounter.com")
BLOCKY = ("instagram.com", "tiktok.com", "twitter.com", "x.com", "facebook.com")   # often refuse robots

found, local = {}, {}
for f in FILES:
    try:
        text = open(f, encoding="utf-8").read()
    except Exception:
        continue
    for u in URL.findall(text):
        u = u.rstrip(".,;:!?*")
        if "${" in u or any(s in u for s in SKIP):
            continue
        found.setdefault(u, set()).add(f)
    for p in re.findall(r"[\"'(]((?:assets/images|data)/[\w\-./]+\.(?:jpg|jpeg|png|webp|svg|gif|md|json))", text):
        local.setdefault(p, set()).add(f)


def check(u):
    req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (Osu_News link checker; +https://osu-news.com)", "Accept": "*/*"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return u, r.status
    except urllib.error.HTTPError as e:
        return u, e.code
    except Exception as e:
        return u, str(e)[:80]


with ThreadPoolExecutor(8) as ex:
    results = list(ex.map(check, sorted(found)))

broken, unsure = [], []
for u, st in results:
    if isinstance(st, int) and st < 400:
        continue
    blocky = any(b in u for b in BLOCKY)
    (unsure if blocky or st in (401, 403, 429) else broken).append((u, st))
missing = [p for p in sorted(local) if not os.path.exists(p) and not p.startswith("assets/images/pfp_staff/")]  # team photos fall back to initials

lines = [f"Checked {len(results)} links and {len(local)} site files."]
if broken:
    lines.append(f"\n**❌ Broken links ({len(broken)})**")
    lines += [f"- {u} → `{st}` (in {', '.join(sorted(found[u]))})" for u, st in broken]
if missing:
    lines.append(f"\n**❌ Missing files ({len(missing)})**")
    lines += [f"- `{p}` (used in {', '.join(sorted(local[p]))})" for p in missing]
if unsure:
    lines.append(f"\n**⚠️ Could not check, the site refuses robots ({len(unsure)})**: check them by hand")
    lines += [f"- {u} → `{st}`" for u, st in unsure]
if not broken and not missing:
    lines.append("\n✅ No broken link.")
report = "\n".join(lines)
print(report)
if os.environ.get("GITHUB_STEP_SUMMARY"):
    open(os.environ["GITHUB_STEP_SUMMARY"], "a").write("## Link check\n" + report + "\n")
hook = os.environ.get("DISCORD_WEBHOOK_TEAM")
if hook and (broken or missing):
    body = {"content": ("🔗 **Weekly link check**\n" + report)[:1990], "allowed_mentions": {"parse": []}, "flags": 4}
    req = urllib.request.Request(hook, data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "User-Agent": "DiscordBot (https://osu-news.com, 1.0)"})
    try:
        urllib.request.urlopen(req, timeout=20)
    except Exception as e:
        print("Discord error", e)
