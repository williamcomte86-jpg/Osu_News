"""Small helpers shared by the tools/ scripts (run by .github/workflows/site-extras.yml)."""
import json, os, sys, time, urllib.request

UA = {"User-Agent": "Osu_News site (https://osu-news.com)"}


def http(url, data=None, headers=None, raw=False):
    body = json.dumps(data).encode() if data is not None else None
    h = {**UA, "Accept": "application/json", **({"Content-Type": "application/json"} if body else {}), **(headers or {})}
    for attempt in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, data=body, headers=h), timeout=40) as r:
                b = r.read()
                return b.decode("utf-8", "replace") if raw else (json.loads(b) if b else None)
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504) and attempt < 3:
                time.sleep(5 * (attempt + 1)); continue
            raise
        except Exception:
            if attempt < 3:
                time.sleep(5 * (attempt + 1)); continue
            raise


_token = None
def osu(path):
    """osu! API v2 with the OSU_CLIENT_ID / OSU_CLIENT_SECRET secrets (client credentials)."""
    global _token
    if _token is None:
        cid, sec = os.environ.get("OSU_CLIENT_ID"), os.environ.get("OSU_CLIENT_SECRET")
        if not cid or not sec:
            sys.exit("Missing OSU_CLIENT_ID / OSU_CLIENT_SECRET secrets.")
        _token = http("https://osu.ppy.sh/oauth/token", {"client_id": int(cid), "client_secret": sec, "grant_type": "client_credentials", "scope": "public"})["access_token"]
    return http("https://osu.ppy.sh/api/v2/" + path, headers={"Authorization": "Bearer " + _token})


def save(path, obj):
    """Writes JSON only when the content changed. Returns True if the file changed."""
    txt = json.dumps(obj, ensure_ascii=False, indent=1) + "\n"
    try:
        if open(path, encoding="utf-8").read() == txt:
            return False
    except FileNotFoundError:
        pass
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, "w", encoding="utf-8").write(txt)
    return True


def load(path, default=None):
    try:
        return json.load(open(path, encoding="utf-8"))
    except (FileNotFoundError, ValueError):
        return default
