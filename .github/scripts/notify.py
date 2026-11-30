"""Posts new news / articles / announcements to Discord (webhooks are stored as GitHub secrets)."""
import os, json, subprocess, time, urllib.request
SITE = "https://osu-news.com"
WH = {"news": os.environ.get("WH_NEWS"), "articles": os.environ.get("WH_ARTICLES"), "ann": os.environ.get("WH_ANN")}

def post(url, payload):
    if not url:
        print("no webhook configured, skipping"); return
    req = urllib.request.Request(url, data=json.dumps(payload).encode(), headers={"Content-Type": "application/json", "User-Agent": "DiscordBot (https://osu-news.com, 1.0)"})
    try: urllib.request.urlopen(req, timeout=20); print("posted")
    except Exception as e: print("webhook error:", e)

def absolute(p): return p if not p or p.startswith("http") else f"{SITE}/{p.lstrip('/')}"
def embed(title, desc, url, image=None):
    e = {"title": title[:256], "description": desc[:2000], "url": url, "color": 0xFF66AA, "footer": {"text": "Osu_News"}}
    if image: e["image"] = {"url": absolute(image)}
    return {"embeds": [e]}
def front(text):
    parts = text.replace("\r", "").split("---\n", 2)
    head = parts[1] if text.startswith("---") and len(parts) > 2 else ""
    return {k.strip(): v.strip() for k, _, v in (l.partition(":") for l in head.split("\n")) if k.strip()}

before, after = os.environ.get("BEFORE", ""), os.environ.get("AFTER", "HEAD")
if not before or set(before) == {"0"}: before = "HEAD~1"
files = subprocess.check_output(["git", "diff", "-M", "--name-only", "--diff-filter=A", before, after], text=True).split()
todo = [f for f in files if (f.startswith("data/news/") and f.endswith(".json")) or (f.startswith("data/articles/") and f.endswith(".md")) or (f.startswith("data/announcements/") and f.endswith(".json"))]
todo = [f for f in todo if not f.endswith("index.json")]
print("new files:", todo)
if todo and not os.environ.get("NO_SLEEP"): time.sleep(150)  # let GitHub Pages publish first (links and images)
for f in todo:
    stem = os.path.splitext(os.path.basename(f))[0]
    try:
        if f.startswith("data/news/"):
            n = json.load(open(f)); desc = n.get("text", "") + (f"\n\n[Source]({n['link']})" if n.get("link") else "")
            url = f"{SITE}/event?id={n['event']}" if n.get("event") else f"{SITE}/news#{stem}"
            post(WH["news"], embed(n["title"], desc, url, n.get("image")))
        elif f.startswith("data/articles/"):
            a = front(open(f, encoding="utf-8").read())
            post(WH["articles"], embed(a["title"], a.get("summary", ""), f"{SITE}/article?id={stem}", a.get("cover")))
        else:
            j = json.load(open(f))
            post(WH["ann"], {"content": f"📢 **{j['platform']}** · {j['title']}\n" + (j.get("message", "") + "\n" if j.get("message") else "") + j["url"]})
    except Exception as e: print("failed for", f, e)
