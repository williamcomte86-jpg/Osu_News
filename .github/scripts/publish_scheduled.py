"""Publishes the scheduled drafts (drafts/*.json with a past "publish_at"): file + index, then the draft is removed."""
import datetime, glob, json, os

now = datetime.datetime.now(datetime.timezone.utc)
done = []
for path in sorted(glob.glob("data/drafts/*.json")):
    try:
        d = json.load(open(path, encoding="utf-8"))
        when = d.get("publish_at")
        if not when:
            continue
        if datetime.datetime.fromisoformat(when.replace("Z", "+00:00")) > now:
            continue
        folder, name, body = d["dir"], d["file"]["name"], d["file"]["body"]
        target = f"{folder}/{name}"
        if os.path.exists(target):
            print("already exists, not published:", target)
            continue
        open(target, "w", encoding="utf-8").write(body)
        ix_path = f"{folder}/index.json"
        ix = json.load(open(ix_path, encoding="utf-8")) if os.path.exists(ix_path) else []
        if name not in ix:
            ix.append(name)
        open(ix_path, "w", encoding="utf-8").write(json.dumps(ix, indent=2) + "\n")
        os.remove(path)
        done.append(target)
        print("published", target)
    except Exception as e:
        print("failed", path, e)

with open(os.environ.get("GITHUB_OUTPUT", os.devnull), "a") as f:
    f.write(f"published={'true' if done else 'false'}\n")
